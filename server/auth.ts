import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { generateVerificationToken, sendVerificationEmail } from "./email";
import { User as SelectUser } from "@shared/schema";
import { sqlite } from "./db";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

// Use MemoryStore for now, can be replaced with SQLite session store later
const sessionStore = new session.MemoryStore();

export function setupAuth(app: Express) {
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "exaimen-development-secret",
    resave: true,
    saveUninitialized: true,
    store: sessionStore,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
      secure: false, // Geliştirme ortamında HTTPS olmadığı için false
      httpOnly: false, // JavaScript ile erişilebilmesi için false
      sameSite: 'lax' // CORS sorunlarını önlemek için lax
    }
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) {
          return done(null, false, { message: "Kullanıcı adı veya şifre hatalı" });
        }
        
        const isPasswordValid = await comparePasswords(password, user.password);
        if (!isPasswordValid) {
          return done(null, false, { message: "Kullanıcı adı veya şifre hatalı" });
        }
        
        // E-posta doğrulaması kontrol edilebilir (isteğe bağlı)
        // Şimdilik doğrulama olmasa da giriş yapabilsin diye yorum satırı olarak bırakıyorum
        // if (!user.verified) {
        //   return done(null, false, { message: "Lütfen önce e-posta adresinizi doğrulayın" });
        // }
        
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  app.post("/api/register", async (req, res, next) => {
    // Set content type to ensure JSON response
    res.setHeader('Content-Type', 'application/json');
    
    try {
      console.log("Register request body:", req.body);
      
      const { username, email, password, displayName, avatarUrl } = req.body;
      
      if (!username || !password || !email) {
        return res.status(400).json({ 
          message: "Kullanıcı adı, e-posta ve şifre gereklidir", 
          success: false 
        });
      }
      
      // Check if username already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ 
          message: "Bu kullanıcı adı zaten kullanılıyor", 
          success: false 
        });
      }
      
      // Check if email already exists
      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ 
          message: "Bu e-posta adresi zaten kullanılıyor", 
          success: false 
        });
      }

      // Hash the password before storing
      const hashedPassword = await hashPassword(password);
      
      // Doğrulama token'ı oluştur
      const verificationToken = generateVerificationToken();
      
      // Token için geçerlilik süresi belirle (24 saat)
      const tokenExpires = new Date();
      tokenExpires.setHours(tokenExpires.getHours() + 24);
      
      // Create the user
      const user = await storage.createUser({
        username,
        email,
        password: hashedPassword,
        displayName: displayName || username,
        avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        provider: "local",
        providerId: null,
        verificationToken: verificationToken,
        verificationTokenExpires: tokenExpires,
        verified: false,
      });
      
      // E-posta doğrulama e-postası gönder
      await sendVerificationEmail(email, verificationToken, user.id);

      // Log the user in
      req.login(user, (err) => {
        if (err) {
          console.error("Login error after registration:", err);
          return res.status(500).json({ 
            message: "Kullanıcı oluşturuldu ancak oturum açılamadı", 
            success: false 
          });
        }
        
        // Don't return the password
        const { password, ...userWithoutPassword } = user;
        
        // URL'yi kayıt cevabında ekle, kullanıcıyı doğrulama mesajı sayfasına yönlendir
        const responseData = {
          ...userWithoutPassword,
          success: true,
          redirectUrl: "/verify-email?registered=true&email=" + encodeURIComponent(email)
        };
        
        console.log("Register response:", responseData);
        
        res.status(201).json(responseData);
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ 
        message: "Kayıt sırasında bir hata oluştu", 
        success: false,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });

  app.post("/api/login", (req, res, next) => {
    // Set content type to ensure JSON response
    res.setHeader('Content-Type', 'application/json');
    
    console.log("Login request body:", req.body);
    
    passport.authenticate("local", (err: Error | null, user: Express.User | false, info: { message: string } | undefined) => {
      if (err) {
        console.error("Login authentication error:", err);
        return res.status(500).json({ 
          message: "Giriş sırasında bir hata oluştu", 
          success: false,
          error: err.message 
        });
      }
      
      if (!user) {
        return res.status(401).json({ 
          message: info?.message || "Giriş başarısız", 
          success: false 
        });
      }
      
      // E-posta doğrulaması kontrolü
      if (!user.verified && user.provider === "local") {
        return res.status(403).json({
          message: "Lütfen hesabınızı doğrulamak için e-posta adresinize gönderilen bağlantıya tıklayın.",
          needsVerification: true,
          email: user.email,
          success: false
        });
      }
      
      req.login(user, (err) => {
        if (err) {
          console.error("Login session error:", err);
          return res.status(500).json({ 
            message: "Oturum başlatılamadı", 
            success: false,
            error: err.message 
          });
        }
        
        // Don't return the password
        const { password, ...userWithoutPassword } = user as any; // Type assertion needed here
        
        // URL'yi giriş cevabında ekle, client tarafı bunu kullanarak yönlendirme yapabilir
        const responseData = {
          ...userWithoutPassword,
          success: true,
          redirectUrl: "/dashboard"
        };
        
        console.log("Login response:", responseData);
        
        res.status(200).json(responseData);
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    // Set content type to ensure JSON response
    res.setHeader('Content-Type', 'application/json');
    
    // Session'ı temizle
    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          console.error("Session destroy error:", err);
          return res.status(500).json({ 
            message: "Oturum kapatılırken bir hata oluştu", 
            success: false,
            error: err instanceof Error ? err.message : String(err)
          });
        }
        
        // Çerezleri temizle
        res.clearCookie('connect.sid');
        
        // Başarılı yanıt döndür 
        res.status(200).json({ 
          message: "Başarıyla çıkış yapıldı",
          success: true,
          redirectUrl: "/"  // Ana sayfaya yönlendir
        });
      });
    } else {
      // Session yoksa da yine de başarılı yanıt döndür
      res.status(200).json({ 
        message: "Başarıyla çıkış yapıldı",
        success: true,
        redirectUrl: "/"  // Ana sayfaya yönlendir
      });
    }
  });

  app.get("/api/user", (req, res) => {
    // Set content type to ensure JSON response
    res.setHeader('Content-Type', 'application/json');
    
    if (!req.isAuthenticated()) {
      return res.status(401).json({ 
        message: "Yetkilendirme gerekli", 
        success: false 
      });
    }
    
    // Don't return the password
    const { password, ...userWithoutPassword } = req.user as SelectUser;
    res.json({
      ...userWithoutPassword,
      success: true
    });
  });
  
  // Social login endpoint
  app.post("/api/social-login", async (req, res, next) => {
    // Set content type to ensure JSON response
    res.setHeader('Content-Type', 'application/json');
    
    try {
      const { provider, providerId, email, username, displayName, avatarUrl } = req.body;
      
      if (!provider || !providerId || !email) {
        return res.status(400).json({ 
          message: "Provider, providerId ve email gereklidir", 
          success: false 
        });
      }
      
      // First check if we have a user with this providerId
      let user = await storage.getUserByProviderId(provider, providerId);
      
      // If not, check if we have a user with this email
      if (!user) {
        user = await storage.getUserByEmail(email);
        
        // If we have a user with this email but different provider, reject
        if (user && user.provider !== provider) {
          return res.status(400).json({ 
            message: `Bu e-posta adresi zaten ${user.provider} hesabıyla ilişkilendirilmiş`, 
            success: false 
          });
        }
      }
      
      // Create a new user if we don't have one
      if (!user) {
        // Generate a unique username if not provided
        let finalUsername = username;
        if (!finalUsername) {
          // Extract the first part of the email
          const emailParts = email.split('@');
          finalUsername = emailParts[0];
          
          // Check if username exists and add random numbers if it does
          let userExists = await storage.getUserByUsername(finalUsername);
          if (userExists) {
            finalUsername = `${finalUsername}${Math.floor(Math.random() * 10000)}`;
          }
        }
        
        // Create the user
        user = await storage.createUser({
          username: finalUsername,
          email,
          // Use a secure random password they'll never need
          password: await hashPassword(randomBytes(32).toString('hex')),
          displayName: displayName || finalUsername,
          avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${finalUsername}`,
          provider,
          providerId,
        });
      }
      
      // Log the user in
      req.login(user, (err) => {
        if (err) {
          console.error("Login error after social login:", err);
          return res.status(500).json({ 
            message: "Sosyal giriş başarılı ancak oturum açılamadı", 
            success: false 
          });
        }
        
        // Don't return the password
        const { password, ...userWithoutPassword } = user;
        
        // URL'yi sosyal giriş cevabında ekle, client tarafı bunu kullanarak yönlendirme yapabilir
        const responseData = {
          ...userWithoutPassword,
          success: true,
          redirectUrl: "/dashboard"
        };
        
        console.log("Social login response:", responseData);
        
        res.status(200).json(responseData);
      });
    } catch (error) {
      console.error("Social login error:", error);
      res.status(500).json({ 
        message: "Sosyal giriş sırasında bir hata oluştu", 
        success: false,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });
  
  // Password reset request
  app.post("/api/reset-password-request", async (req, res) => {
    // Set content type to ensure JSON response
    res.setHeader('Content-Type', 'application/json');
    
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ 
          message: "E-posta adresi gereklidir", 
          success: false 
        });
      }
      
      // Check if a user with this email exists
      const user = await storage.getUserByEmail(email);
      
      // For security, always return success even if user doesn't exist
      // This prevents email enumeration attacks
      if (!user) {
        return res.status(200).json({ 
          message: "Eğer bu e-posta adresi sistemimizde kayıtlıysa, şifre sıfırlama bağlantısı gönderilecektir.", 
          success: true 
        });
      }
      
      // In a real app, generate a token and send an email
      // For now, we'll just simulate success
      res.status(200).json({ 
        message: "Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.", 
        success: true 
      });
    } catch (error) {
      console.error("Password reset request error:", error);
      res.status(500).json({ 
        message: "Şifre sıfırlama isteği sırasında bir hata oluştu", 
        success: false,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Email verification endpoint
  app.post("/api/verify-email", async (req, res) => {
    // Set content type to ensure JSON response
    res.setHeader('Content-Type', 'application/json');
    
    try {
      const { token } = req.body;
      
      if (!token) {
        return res.status(400).json({ 
          message: "Doğrulama token'ı gereklidir", 
          success: false 
        });
      }
      
      // Import the verifyEmailToken function
      const { verifyEmailToken } = await import('./email');
      
      // Verify the token
      const result = await verifyEmailToken(token);
      
      if (result.success) {
        res.status(200).json({ 
          message: "E-posta adresiniz başarıyla doğrulandı! Artık giriş yapabilirsiniz.", 
          success: true,
          userId: result.userId
        });
      } else if (result.alreadyVerified) {
        res.status(400).json({ 
          message: "Bu e-posta adresi zaten doğrulanmış. Giriş yapabilirsiniz.", 
          success: false,
          alreadyVerified: true
        });
      } else {
        res.status(400).json({ 
          message: "Geçersiz veya süresi dolmuş doğrulama token'ı", 
          success: false 
        });
      }
    } catch (error) {
      console.error("Email verification error:", error);
      res.status(500).json({ 
        message: "E-posta doğrulama sırasında bir hata oluştu", 
        success: false,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Resend verification email endpoint
  app.post("/api/resend-verification", async (req, res) => {
    // Set content type to ensure JSON response
    res.setHeader('Content-Type', 'application/json');
    
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ 
          message: "E-posta adresi gereklidir", 
          success: false 
        });
      }
      
      // Check if user exists and is not verified
      const user = await storage.getUserByEmail(email);
      
      if (!user) {
        return res.status(400).json({ 
          message: "Bu e-posta adresi ile kayıtlı kullanıcı bulunamadı", 
          success: false 
        });
      }
      
      if (user.verified) {
        return res.status(400).json({ 
          message: "Bu e-posta adresi zaten doğrulanmış", 
          success: false 
        });
      }
      
      // Generate new verification token
      const { generateVerificationToken, sendVerificationEmail } = await import('./email');
      const newToken = generateVerificationToken();
      
      // Send new verification email
      const result = await sendVerificationEmail(email, newToken, user.id);
      
      if (result.success) {
        res.status(200).json({ 
          message: "Yeni doğrulama e-postası gönderildi", 
          success: true,
          previewUrl: result.previewUrl
        });
      } else {
        res.status(500).json({ 
          message: "Doğrulama e-postası gönderilemedi", 
          success: false 
        });
      }
    } catch (error) {
      console.error("Resend verification error:", error);
      res.status(500).json({ 
        message: "Doğrulama e-postası yeniden gönderilirken bir hata oluştu", 
        success: false,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Development verification endpoint for testing
  app.post("/api/dev-verification", async (req, res) => {
    // Set content type to ensure JSON response
    res.setHeader('Content-Type', 'application/json');
    
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ 
          message: "E-posta adresi gereklidir", 
          success: false 
        });
      }
      
      // Check if user exists
      const user = await storage.getUserByEmail(email);
      
      if (!user) {
        return res.status(400).json({ 
          message: "Bu e-posta adresi ile kayıtlı kullanıcı bulunamadı", 
          success: false 
        });
      }
      
      // Generate verification token
      const { generateVerificationToken } = await import('./email');
      const token = generateVerificationToken();
      
      // Update user's verification token
      await storage.updateUserVerificationToken(user.id, token, new Date(Date.now() + 24 * 60 * 60 * 1000));
      
      res.status(200).json({ 
        message: "Test doğrulama token'ı oluşturuldu", 
        success: true,
        token: token
      });
    } catch (error) {
      console.error("Dev verification error:", error);
      res.status(500).json({ 
        message: "Test doğrulama token'ı oluşturulamadı", 
        success: false,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });
}