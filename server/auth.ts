import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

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

const PostgresSessionStore = connectPg(session);

export function setupAuth(app: Express) {
  const sessionStore = new PostgresSessionStore({ 
    pool, 
    createTableIfMissing: true 
  });

  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "exaimen-development-secret",
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
      secure: process.env.NODE_ENV === "production",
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
      
      const { username, password, displayName, avatarUrl } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ 
          message: "Kullanıcı adı ve şifre gereklidir", 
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

      // Hash the password before storing
      const hashedPassword = await hashPassword(password);
      
      // Create the user
      const user = await storage.createUser({
        username,
        password: hashedPassword,
        displayName: displayName || username,
        avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
      });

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
        res.status(201).json({
          ...userWithoutPassword,
          success: true
        });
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
        res.status(200).json({
          ...userWithoutPassword,
          success: true
        });
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    // Set content type to ensure JSON response
    res.setHeader('Content-Type', 'application/json');
    
    req.logout((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ 
          message: "Çıkış yapılırken bir hata oluştu", 
          success: false,
          error: err.message 
        });
      }
      res.status(200).json({ 
        message: "Başarıyla çıkış yapıldı",
        success: true 
      });
    });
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
}