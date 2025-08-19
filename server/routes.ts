import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db, sqlite } from "./db";
import { 
  insertFlashcardSchema, 
  insertUserSchema, 
  insertTopicSchema,
  insertFocusSessionSchema,
  insertMoodEntrySchema,
  insertNoteSchema,
  insertPostSchema,
  insertCommentSchema,
  insertFollowSchema,
  insertInteractionSchema,
  insertSharedTopicSchema,
  comments,
  users,
  sharedTopics,
  sharedTopicLikes,
  sharedTopicSaves,
  sharedTopicViews,
  sharedTopicStudies,
  notifications,
  topics,
  posts,
  follows,
  type InsertUser
} from "@shared/schema";
import { z } from "zod";
import { WebSocketServer } from 'ws';
import WebSocket from 'ws';
import { sql, eq, desc, and } from "drizzle-orm";
import { setupAuth } from "./auth";
import passport from "passport";
import { generateVerificationToken, sendVerificationEmail, verifyEmailToken, initializeEmailService } from "./email";
import { countryList } from "./countryData";
import { generateFlashcardsFromContent } from "./ai";
import { getCityData, updateCityData } from "./routes/city";
// Dynamic imports inside handler to avoid type resolution issues at compile time

// Schema for flashcard review updates
const reviewSchema = z.object({
  difficulty: z.enum(['easy', 'medium', 'hard']),
  sessionMode: z.boolean().optional().default(false)
});

// Memory cache for topics-with-counts (5 second cache)
const topicCountsCache = new Map<string, { data: any, timestamp: number }>();
const CACHE_DURATION = 5000; // 5 seconds

// Basic idempotency guard for focus session completion to avoid accidental double rewards
const recentFocusCompletions = new Map<number, number>();

function getCachedTopicCounts(userId: number) {
  const key = `user_${userId}`;
  const cached = topicCountsCache.get(key);
  
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  
  return null;
}

function setCachedTopicCounts(userId: number, data: any) {
  const key = `user_${userId}`;
  topicCountsCache.set(key, { data, timestamp: Date.now() });
}

function clearTopicCountsCache(userId?: number) {
  if (userId) {
    topicCountsCache.delete(`user_${userId}`);
  } else {
    topicCountsCache.clear();
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // E-posta servisini başlat
  await initializeEmailService();
  // Ensure auxiliary tables exist for shared topics interactions (safety for non-migrated DBs)
  try {
    sqlite.prepare(`CREATE TABLE IF NOT EXISTS shared_topic_likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      shared_topic_id INTEGER NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s','now')*1000)
    )`).run();
    sqlite.prepare(`CREATE TABLE IF NOT EXISTS shared_topic_saves (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      shared_topic_id INTEGER NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s','now')*1000)
    )`).run();
    sqlite.prepare(`CREATE TABLE IF NOT EXISTS shared_topic_views (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      shared_topic_id INTEGER NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s','now')*1000)
    )`).run();
    sqlite.prepare(`CREATE TABLE IF NOT EXISTS shared_topic_studies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      shared_topic_id INTEGER NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s','now')*1000)
    )`).run();

    // Ensure follows table exists (safe, non-destructive)
    sqlite.prepare(`CREATE TABLE IF NOT EXISTS follows (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      follower_id INTEGER NOT NULL,
      followed_id INTEGER NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s','now')*1000)
    )`).run();

    // Ensure notifications table exists (safe, non-destructive)
    sqlite.prepare(`CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      from_user_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id INTEGER NOT NULL,
      message TEXT NOT NULL,
      read INTEGER DEFAULT 0 NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s','now')*1000)
    )`).run();
  } catch (e) {
    console.warn('Shared topic aux tables ensure failed (may already exist):', e);
  }
  
  // Set up authentication routes (/api/register, /api/login, /api/logout, /api/user)
  setupAuth(app);
  
  // Önceki middleware kaldırıldı, doğrulama kontrolü client tarafında yapılacak
  
  // Sosyal giriş API uç noktası
  app.post("/api/social-login", async (req: Request, res: Response) => {
    try {
      const { provider, providerId, email, displayName = "", avatarUrl = "" } = req.body;
      
      if (!provider || !providerId || !email) {
        return res.status(400).json({ 
          success: false, 
          message: "Geçersiz sosyal giriş bilgileri" 
        });
      }
      
      // Email ve providerId ile kullanıcı kontrolü
      let user = await storage.getUserByExternalProvider(provider, providerId);
      
      // Kullanıcı yoksa yeni oluştur
      if (!user) {
        // Önce email ile kontrol et, varsa providerId eklemek için güncelle
        const existingUser = await storage.getUserByEmail(email);
        
        if (existingUser) {
          // Varolan kullanıcıya sosyal provider bilgilerini ekle
          user = await storage.updateUserExternalProvider(existingUser.id, provider, providerId);
        } else {
          // Yeni kullanıcı oluştur
          const username = email.split('@')[0] + '_' + Math.floor(Math.random() * 1000);
          
          const newUser: InsertUser = {
            username,
            email,
            displayName: displayName || username,
            password: "", // Sosyal girişte şifre yok
            avatarUrl: avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
            provider,
            providerId,
            verified: true, // Sosyal girişte e-posta zaten doğrulanmış kabul ediliyor
          };
          
          user = await storage.createUser(newUser);
        }
      }
      
      // Kullanıcı yoksa hata döndür
      if (!user) {
        return res.status(500).json({ 
          success: false, 
          message: "Kullanıcı oluşturulamadı veya güncellenemedi" 
        });
      }
      
      // Kullanıcı oturumunu oluştur
      req.login(user, (err) => {
        if (err) {
          console.error("Session creation error:", err);
          return res.status(500).json({ 
            success: false, 
            message: "Oturum oluşturulurken hata oluştu" 
          });
        }
        
        // Başarılı yanıt
        return res.status(200).json({
          success: true,
          message: "Sosyal giriş başarılı",
          ...user,
          redirectUrl: "/dashboard"
        });
      });
    } catch (error: any) {
      console.error("Social login error:", error);
      res.status(500).json({ 
        success: false, 
        message: error.message || "Sosyal giriş işlemi sırasında bir hata oluştu" 
      });
    }
  });
  
  // E-posta doğrulama endpointleri
  app.post("/api/send-verification", async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const user = req.user;
      
      // Kullanıcı zaten doğrulanmış mı kontrol et
      if (user.verified) {
        return res.status(400).json({ message: "E-posta zaten doğrulanmış" });
      }
      
      // Doğrulama token'ı oluştur
      const token = generateVerificationToken();
      
      // E-posta gönder
      const result = await sendVerificationEmail(user.email, token, user.id);
      
      if (result.success) {
        res.status(200).json({ 
          message: "Doğrulama e-postası gönderildi",
          previewUrl: result.previewUrl // Sadece geliştirme ortamında
        });
      } else {
        res.status(500).json({ message: "E-posta gönderilemedi" });
      }
    } catch (error) {
      console.error("E-posta doğrulama hatası:", error);
      res.status(500).json({ message: "E-posta doğrulama işlemi başarısız oldu" });
    }
  });
  
  app.get("/api/verify-email", async (req: Request, res: Response) => {
    try {
      const token = req.query.token as string;
      
      if (!token) {
        return res.status(400).json({ success: false, message: "Token gerekli" });
      }
      
      // Token'ı doğrula
      const result = await verifyEmailToken(token);
      
      if (result.success && result.userId) {
        // Kullanıcının verified alanını veritabanında güncelle
        await db.update(users)
          .set({ verified: true, verificationToken: null, verificationTokenExpires: null })
          .where(eq(users.id, result.userId))
          .execute();
          
        // Eğer kullanıcı oturum açıksa session'daki kullanıcıyı da güncelle
        if (req.isAuthenticated() && req.user && req.user.id === result.userId) {
          req.user.verified = true;
        }
          
        return res.json({ success: true });
      } else {
        return res.status(400).json({ 
          success: false, 
          message: "Geçersiz veya süresi dolmuş token." 
        });
      }
    } catch (error) {
      console.error("E-posta doğrulama hatası:", error);
      return res.status(500).json({ 
        success: false, 
        message: "Doğrulama sırasında bir hata oluştu." 
      });
    }
  });
  
  // SADECE GELİŞTİRME ORTAMI: Test amaçlı e-posta ile kullanıcının doğrulama token'ını getir
  if (process.env.NODE_ENV !== 'production') {
    app.get("/api/dev/verification-token", async (req: Request, res: Response) => {
      try {
        const { email } = req.query;
        let targetUser;
        
        // E-posta belirtilmişse o kullanıcıyı al, yoksa son kaydolan kullanıcıyı al
        if (email && typeof email === 'string') {
          targetUser = await db.select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);
          
          targetUser = targetUser?.[0];
          
          if (!targetUser) {
            return res.status(404).json({ message: `${email} e-posta adresi ile kullanıcı bulunamadı` });
          }
        } else {
          // Son eklenen kullanıcıları getir
          const allUsers = await storage.getUsersForDev();
          
          if (!allUsers || allUsers.length === 0) {
            return res.status(404).json({ message: "Kullanıcı bulunamadı" });
          }
          
          // Son kullanıcıyı al
          targetUser = allUsers[allUsers.length - 1];
        }
        
        if (!targetUser.verificationToken) {
          // Kullanıcının verificationToken'ı yoksa yeni bir token oluştur ve kaydet
          const newToken = generateVerificationToken();
          
          await db.update(users)
            .set({ 
              verificationToken: newToken, 
              verificationTokenExpires: new Date(Date.now() + 24 * 60 * 60 * 1000) 
            })
            .where(eq(users.id, targetUser.id))
            .execute();
            
          targetUser.verificationToken = newToken;
          console.log(`${targetUser.email} için yeni token oluşturuldu: ${newToken}`);
        }
        
        // Doğrulama link bilgilerini gönder
        const frontendUrl = process.env.APP_URL || 'http://localhost:5000';
        const verifyUrl = `${frontendUrl}/verify-email?token=${targetUser.verificationToken}`;
        
        console.log(`Doğrulama URL'si oluşturuldu: ${verifyUrl}`);
        
        res.status(200).json({ 
          user: {
            id: targetUser.id,
            username: targetUser.username,
            email: targetUser.email,
            verified: targetUser.verified
          },
          token: targetUser.verificationToken,
          verifyUrl: verifyUrl
        });
      } catch (error) {
        console.error("Token alınırken hata:", error);
        res.status(500).json({ message: "Geliştirme token'ı alınamadı" });
      }
    });
  }
  
  // Kullanıcı-ülke ilişkisi için API endpoint'leri
  app.post("/api/user-countries", async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        console.log("POST /api/user-countries: Unauthorized - User not authenticated");
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      console.log("POST /api/user-countries: Gelen veri:", req.body);
      const { userId, countries } = req.body;
      
      // Gelen verileri kontrol et
      if (!userId || !countries || !Array.isArray(countries)) {
        console.log("POST /api/user-countries: Geçersiz istek verisi", { userId, countries });
        return res.status(400).json({ message: "Geçersiz istek verisi" });
      }
      
      console.log("POST /api/user-countries: Auth Kullanıcı:", req.user?.id, "İstek UserId:", userId);
      
      // Şimdilik "req.user?.id !== userId" kontrolünü kaldırıyoruz
      /* 
      if (req.user?.id !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      */
      
      // Önce mevcut ülke ilişkilerini temizle
      await storage.clearUserCountries(userId);
      console.log(`POST /api/user-countries: ${userId} ID'li kullanıcının mevcut ülke ilişkileri temizlendi`);
      
      // Ülke kayıtlarını kontrol et veya oluştur, ardından kullanıcı-ülke ilişkilerini oluştur
      const userCountries = [];
      
      console.log("POST /api/user-countries: İşlenecek ülkeler:", countries);
      
      for (const country of countries) {
        console.log("POST /api/user-countries: İşleniyor:", country);
        
        // Ülke varsa kullan, yoksa oluştur
        let countryRecord = await storage.getCountryByCode(country.value);
        
        if (!countryRecord) {
          console.log(`POST /api/user-countries: ${country.value} kodlu ülke bulunamadı, oluşturuluyor`);
          countryRecord = await storage.createCountry({
            code: country.value,
            name: country.label,
            flagUrl: country.flag
          });
          console.log(`POST /api/user-countries: Yeni ülke oluşturuldu:`, countryRecord);
        } else {
          console.log(`POST /api/user-countries: ${country.value} kodlu ülke bulundu:`, countryRecord);
        }
        
        // Kullanıcı-ülke ilişkisini oluştur
        const isPrimary = countries.indexOf(country) === 0; // İlk ülke ana ülke olsun
        
        console.log(`POST /api/user-countries: Kullanıcı-ülke ilişkisi oluşturuluyor:`, {
          userId,
          countryId: countryRecord.id,
          isPrimary
        });
        
        const userCountry = await storage.createUserCountry({
          userId,
          countryId: countryRecord.id,
          isPrimary
        });
        
        userCountries.push(userCountry);
      }
      
      console.log(`POST /api/user-countries: ${userCountries.length} kullanıcı-ülke ilişkisi oluşturuldu`);
      res.status(200).json(userCountries);
    } catch (error) {
      console.error("Kullanıcı ülke kaydı oluşturma hatası:", error);
      res.status(500).json({ message: "Ülke kaydı oluşturulurken bir hata oluştu" });
    }
  });
  
  app.get("/api/user-countries/:userId", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Geçersiz kullanıcı ID" });
      }
      
      // Oturum kontrolü yap
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      // Geçici olarak kendi verileri kontrolünü yorum satırı yapıyoruz
      // if (req.user?.id !== userId) {
      //   return res.status(403).json({ message: "Forbidden" });
      // }
      
      const userCountries = await storage.getUserCountries(userId);
      res.status(200).json(userCountries);
    } catch (error) {
      console.error("Kullanıcı ülke verileri getirme hatası:", error);
      res.status(500).json({ message: "Kullanıcı ülke verileri alınırken bir hata oluştu" });
    }
  });
  // Users
  app.post("/api/users", async (req: Request, res: Response) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if username already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      const user = await storage.createUser(userData);
      // Don't return password in response
      const { password, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid user data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  app.get("/api/users/:id", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.id);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Don't return password in response
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });
  
  // Coin harcama endpoint'i
  app.post("/api/users/spend-coins", async (req: Request, res: Response) => {
    try {
      const { userId, amount, reason, featureId, giveXpReward = false } = req.body;
      
      if (!userId || typeof amount !== 'number' || amount < 0) {
        return res.status(400).json({ message: "Geçersiz parametreler" });
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "Kullanıcı bulunamadı" });
      }
      
      // Para yeterli mi kontrol et (0 coin özellikler için özel durum)
      if (amount > 0 && user.coins < amount) {
        return res.status(400).json({ message: "Yetersiz bakiye" });
      }
      
      // Coin değerini kontrol et ve güvenli hesaplama yap
      const currentCoins = user.coins || 0;
      const newCoinAmount = currentCoins - amount;
      
      // XP reward sistemi - kart açılanda XP verilir
      let xpReward = 0;
      let newXp = user.xp || 0;
      
      if (giveXpReward) {
        // YENİ SİSTEM: XP mükafatı = coin bahası 
        // Sadəcə "Yiyecek Toplama" 10 XP, bütün digər kartlar coin bahası = XP mükafatı
        // Rönesans kartları üçün +100 XP bonus
        if (reason && reason.includes('Yiyecek Toplama')) {
          xpReward = 10; // Yiyecek toplama kart üçün 10 XP (xüsusi)
          console.log(`🥕 Food gathering XP reward: ${xpReward} XP for ${reason}`);
        } else if (amount > 0) {
          // Rönesans kartları üçün +100 XP bonus kontrol
          const isRenaissanceFeature = featureId && (
            featureId.includes('humanism') || featureId.includes('medici') || 
            featureId.includes('perspective') || featureId.includes('classical') || 
            featureId.includes('florence') || featureId.includes('leonardo') || 
            featureId.includes('michelangelo') || featureId.includes('printing_revolution') || 
            featureId.includes('scientific_method') || featureId.includes('banking_system') ||
            featureId.includes('northern_renaissance') || featureId.includes('reformation') || 
            featureId.includes('explorers') || featureId.includes('shakespeare') || 
            featureId.includes('music_polyphony') || featureId.includes('diplomatic') || 
            featureId.includes('machiavelli') || featureId.includes('anatomical') || 
            featureId.includes('architectural_innovation') || featureId.includes('venetian') ||
            featureId.includes('counter_reformation') || featureId.includes('global_trade') || 
            featureId.includes('scientific_revolution') || featureId.includes('baroque') || 
            featureId.includes('modern_state')
          );
          
          if (isRenaissanceFeature) {
            xpReward = amount + 100; // Rönesans kartları: coin bahası + 100 XP bonus
            console.log(`🎨 Renaissance XP reward: ${xpReward} XP (${amount} + 100 bonus) for ${reason}`);
          } else {
            xpReward = amount; // Normal kartlar: XP mükafatı = coin bahası
            console.log(`💰 Normal XP reward: ${xpReward} XP for ${amount} coins spent`);
          }
        } else {
          xpReward = 5; // Pulsuz kartlar üçün minimum 5 XP  
          console.log(`🆓 Free feature XP reward: ${xpReward} XP for ${reason}`);
        }
        newXp = (user.xp || 0) + xpReward;
        
        // XP mükafatını userUnlockedFeatures cədvəlində PARALEL saxlayırıq - gecikme yoxdur
        // Əgər frontend-dən featureId gəlirsə, onu istifadə et
        let finalFeatureId = featureId || 'unknown';
        
        // Əgər frontend-dən featureId gəlməyibsə, reason əsasında təyin et
        if (!finalFeatureId || finalFeatureId === 'unknown') {
            if (reason && reason.includes('Yiyecek Toplama')) {
              finalFeatureId = 'gathering';
            } else if (reason && reason.includes('Mağara Barınağı')) {
              finalFeatureId = 'cave';
            } else if (reason && reason.includes('Ateş Yakmak')) {
              finalFeatureId = 'fire';
            } else if (reason && reason.includes('İlkel Aletlər')) {
              finalFeatureId = 'primitive_tools';
            } else if (reason && reason.includes('Avcılık')) {
              finalFeatureId = 'hunting';
            } else if (reason && reason.includes('Taş alətlərin inkişafı')) {
              finalFeatureId = 'stone_tools';
            } else if (reason && reason.includes('Toplayıcı qruplar')) {
              finalFeatureId = 'gatherer_groups';
            } else if (reason && reason.includes('İlkin giyim tipleri')) {
              finalFeatureId = 'primitive_clothing';
            } else if (reason && reason.includes('Dil')) {
              finalFeatureId = 'language';
            } else if (reason && reason.includes('Ateş İstehsalı')) {
              finalFeatureId = 'fire_making';
            } else if (reason && reason.includes('Qəbilə strukturu')) {
              finalFeatureId = 'tribal_structure';
            } else if (reason && reason.includes('İlkel Sanat')) {
              finalFeatureId = 'primitive_art';
            } else if (reason && reason.includes('Ov tələləri')) {
              finalFeatureId = 'hunting_traps';
            } else if (reason && reason.includes('Sığınacaqlar')) {
              finalFeatureId = 'shelters';
            } else if (reason && reason.includes('İlkel Müzik')) {
              finalFeatureId = 'primitive_music';
            } else if (reason && reason.includes('İlkel Ticaret')) {
              finalFeatureId = 'primitive_trade';
            } else if (reason && reason.includes('İş bölgüsü')) {
              finalFeatureId = 'division_of_labor';
            } else if (reason && reason.includes('İlkel evcilleştirmə')) {
              finalFeatureId = 'domestication';
            } else if (reason && reason.includes('Çakmaktaşlı silahlar')) {
              finalFeatureId = 'flint_weapons';
            } else if (reason && reason.includes('Mülkiyyət')) {
              finalFeatureId = 'property';
            } else if (reason && reason.includes('Adaptasyon')) {
              finalFeatureId = 'adaptation';
            } else if (reason && reason.includes('İlkel Zanaat')) {
              finalFeatureId = 'primitive_crafts';
            } else if (reason && reason.includes('Efsanelerin Doğuşu')) {
              finalFeatureId = 'legends_birth';
            } else if (reason && reason.includes('Koordinasiyalı Avcılık')) {
              finalFeatureId = 'coordinated_hunting';
            } else if (reason && reason.includes('Liderlik')) {
              finalFeatureId = 'leadership';
            } else if (reason && reason.includes('İbtidai inanclar')) {
              finalFeatureId = 'primitive_beliefs';
            }
        }
        
        // PARALEL DATABASE YAZMA - ana response'u geciktirməsin
        storage.createUserUnlockedFeature({
          userId: userId,
          featureId: finalFeatureId,
          xpReward: xpReward,
          unlockedAt: new Date()
        } as any).then(() => {
          console.log(`💾 Saved XP reward: ${xpReward} XP for feature ${finalFeatureId} in database`);
        }).catch((dbError) => {
          console.error('Error saving XP reward to database:', dbError);
        });
      }
      
      console.log(`💰 COIN SPENDING DEBUG: user.coins=${user.coins}, currentCoins=${currentCoins}, amount=${amount}, newCoinAmount=${newCoinAmount}, xpReward=${xpReward}, newXp=${newXp}`);
      
      const updateData: any = { coins: newCoinAmount };
      if (giveXpReward) {
        updateData.xp = newXp;
      }
      
      const updatedUser = await storage.updateUser(userId, updateData);
      
      if (!updatedUser) {
        return res.status(500).json({ message: "Kullanıcı güncellemesi başarısız" });
      }
      
      console.log(`💰 User ${userId} spent ${amount} coins${xpReward > 0 ? ` and earned ${xpReward} XP` : ''} for: ${reason || 'Unknown reason'}`);
      
      // WebSocket broadcast for real-time updates
      (wss as any).broadcast({ 
        type: 'user_updated', 
        payload: {
          id: updatedUser.id,
          coins: updatedUser.coins,
          xp: updatedUser.xp
        }
      });
      
      // Şifreyi çıkar ve yanıt ver
      const { password, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Coin harcama hatası:", error);
      res.status(500).json({ message: "Coin harcama işlemi başarısız" });
    }
  });

  // User unlocked features endpoint
  app.get("/api/users/:userId/unlocked-features", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      const features = await storage.getUserUnlockedFeatures(userId);
      
      // Database field adlarını frontend üçün camelCase-ə çevir
      const mappedFeatures = features.map(feature => ({
        id: feature.id,
        userId: feature.userId,
        featureId: (feature as any).featureId || (feature as any).feature_id,
        xpReward: (feature as any).xpReward || (feature as any).xp_reward,
        unlockedAt: feature.unlockedAt
      }));
      
      res.json(mappedFeatures);
    } catch (error) {
      console.error("Error fetching unlocked features:", error);
      res.status(500).json({ message: "Failed to get unlocked features" });
    }
  });

  // Civilization selection endpoint
  app.put("/api/users/:id/civilization", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.id);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      const { selectedCivilization } = req.body;
      
      // Mədəniyyət seçimini doğrula
      const validCivilizations = ['egypt', 'rome', 'china'];
      if (!selectedCivilization || !validCivilizations.includes(selectedCivilization)) {
        return res.status(400).json({ 
          message: "Valid civilization selections: egypt, rome, china",
          received: selectedCivilization 
        });
      }
      
      // İstifadəçi varlığını yoxla
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Mədəniyyət seçimini saxla
      const updatedUser = await storage.updateUser(userId, { 
        selectedCivilization: selectedCivilization 
      });
      
      if (!updatedUser) {
        return res.status(500).json({ message: "Failed to update civilization" });
      }
      
      console.log(`🏛️ User ${userId} selected civilization: ${selectedCivilization}`);
      
      // WebSocket broadcast
      (wss as any).broadcast({ 
        type: 'civilization_selected', 
        payload: {
          userId: updatedUser.id,
          selectedCivilization: selectedCivilization
        }
      });
      
      // Şifreyi çıkar ve yanıt ver
      const { password, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Civilization selection error:", error);
      res.status(500).json({ message: "Failed to select civilization" });
    }
  });

  app.patch("/api/users/:id", async (req: Request, res: Response) => {
    try {
      // Oturum kontrolü yap
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Oturum açmanız gerekiyor" });
      }
      
      const userId = parseInt(req.params.id);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Geçersiz kullanıcı ID" });
      }
      
      // Kendi profilini güncelleyebilir
      if (req.user.id !== userId) {
        return res.status(403).json({ message: "Bu kullanıcıyı güncelleme yetkiniz yok" });
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "Kullanıcı bulunamadı" });
      }
      
      // Güvenlik kontrolü - şifre, e-posta gibi hassas bilgilerin bu endpoint üzerinden değiştirilmesi engelleniyor
      const { password, email, verificationToken, verificationTokenExpires, verified, ...allowedUpdates } = req.body;
      
      // Profil bilgilerini güncelle
      const updatedUser = await storage.updateUser(userId, allowedUpdates);
      
      if (!updatedUser) {
        return res.status(500).json({ message: "Kullanıcı güncellenirken bir hata oluştu" });
      }
      
      // WebSocket ile bildirim gönder
      (wss as any).broadcast({ 
        type: 'user_updated', 
        payload: {
          id: updatedUser.id,
          username: updatedUser.username,
          displayName: updatedUser.displayName,
          avatarUrl: updatedUser.avatarUrl
        }
      });
      
      // HTML olarak yanıt ver (JSON yanıtıyla ilgili sorun yaşandığı için)
      res.send(`<!DOCTYPE html><html><body><pre>Kullanıcı başarıyla güncellendi</pre></body></html>`);
    } catch (error) {
      console.error("Kullanıcı güncelleme hatası:", error);
      res.status(500).json({ message: "Kullanıcı güncellenirken bir hata oluştu" });
    }
  });

  // Topics
  app.get("/api/topics", async (req: Request, res: Response) => {
    try {
      const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
      const parentId = req.query.parentId 
        ? req.query.parentId === 'null' 
          ? null 
          : parseInt(req.query.parentId as string)
        : undefined;
      
      let topics;
      
      if (userId) {
        topics = await storage.getTopicsByUser(userId);
      } else if (parentId !== undefined) {
        topics = await storage.getTopicsByParent(parentId);
      } else {
        topics = await storage.getTopics();
      }
      
      res.json(topics);
    } catch (error) {
      res.status(500).json({ message: "Failed to get topics" });
    }
  });

  // Topics with today card counts
  app.get("/api/topics-with-counts", async (req: Request, res: Response) => {
    try {
      const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
      
      if (!userId) {
        return res.status(400).json({ message: "userId is required" });
      }
      
      // Check cache first
      const cached = getCachedTopicCounts(userId);
      if (cached) {
        // Set short cache headers for cached data
        res.setHeader('Cache-Control', 'public, max-age=5');
        return res.json(cached);
      }
      
      // Set cache control headers for fresh data
      res.setHeader('Cache-Control', 'public, max-age=5');
      
      const topicsWithCounts = await storage.getTopicsWithTodayCards(userId);
      
      // Cache the result
      setCachedTopicCounts(userId, topicsWithCounts);
      
      res.json(topicsWithCounts);
    } catch (error) {
      console.error("Error getting topics with counts:", error);
      res.status(500).json({ message: "Failed to get topics with counts" });
    }
  });

  app.get("/api/topics/:id", async (req: Request, res: Response) => {
    try {
      const topicId = parseInt(req.params.id);
      if (isNaN(topicId)) {
        return res.status(400).json({ message: "Invalid topic ID" });
      }
      
      const topic = await storage.getTopic(topicId);
      if (!topic) {
        return res.status(404).json({ message: "Topic not found" });
      }
      
      res.json(topic);
    } catch (error) {
      res.status(500).json({ message: "Failed to get topic" });
    }
  });

  app.post("/api/topics", async (req: Request, res: Response) => {
    try {
      const topicData = insertTopicSchema.parse(req.body);
      
      // If has parent, validate parent exists and build the full path
      if (topicData.parentId) {
        const parentTopic = await storage.getTopic(topicData.parentId);
        if (!parentTopic) {
          return res.status(400).json({ message: "Parent topic not found" });
        }
        
        // Build the full path (e.g., "History/Ancient")
        topicData.path = parentTopic.path 
          ? `${parentTopic.path}/${topicData.name}` 
          : topicData.name;
      } else {
        // Root topic, path is just the name
        topicData.path = topicData.name;
      }

      // Create the topic
      const topic = await storage.createTopic(topicData);
      
      // WebSocket ile bildirim gönder
      (wss as any).broadcast({ 
        type: 'topic_created', 
        payload: topic 
      });
      
      res.status(201).json(topic);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid topic data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create topic" });
    }
  });

  app.patch("/api/topics/:id", async (req: Request, res: Response) => {
    try {
      const topicId = parseInt(req.params.id);
      if (isNaN(topicId)) {
        return res.status(400).json({ message: "Invalid topic ID" });
      }
      
      const topic = await storage.getTopic(topicId);
      if (!topic) {
        return res.status(404).json({ message: "Topic not found" });
      }
      
      // Only allow updating color and name
      const updates = {
        name: req.body.name,
        color: req.body.color,
      };
      
      const updatedTopic = await storage.updateTopic(topicId, updates);
      res.json(updatedTopic);
    } catch (error) {
      res.status(500).json({ message: "Failed to update topic" });
    }
  });

  app.delete("/api/topics/:id", async (req: Request, res: Response) => {
    try {
      const topicId = parseInt(req.params.id);
      if (isNaN(topicId)) {
        return res.status(400).json({ message: "Invalid topic ID" });
      }
      
      // Get topic to be deleted
      const topicToDelete = await storage.getTopic(topicId);
      if (!topicToDelete) {
        return res.status(404).json({ message: "Topic not found" });
      }
      
      // Konuyu ve tüm alt konuları içeren flashcardlar ile birlikte sil
      const result = await storage.deleteTopic(topicId);
      
      if (result) {
        console.log(`Topic ${topicId} and all its children deleted successfully`);
        
        // WebSocket ile bildirim gönder
        (wss as any).broadcast({ 
          type: 'topic_deleted', 
          payload: { 
            id: topicId,
            forceRefresh: true 
          } 
        });
        
        res.status(200).json({ success: true, message: "Topic deletion complete" });
      } else {
        console.error(`Failed to delete topic ${topicId}`);
        res.status(500).json({ success: false, message: "Failed to delete topic" });
      }
    } catch (error) {
      console.error("Error deleting topic:", error);
      res.status(500).json({ message: "Failed to delete topic" });
    }
  });

  // Flashcards
  app.get("/api/flashcards", async (req: Request, res: Response) => {
    try {
      console.log("=== FLASHCARDS API DEBUG ===");
      console.log("Request query:", req.query);
      console.log("Is authenticated:", req.isAuthenticated());
      console.log("User session:", req.user);
      
      // Get user ID from query or from authenticated session
      let userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
      console.log("Initial userId from query:", userId);
      
      // Geçici fix: userId varsa direkt kullan, yoksa authentication kontrol et
      if (userId !== undefined) {
        console.log(`Using provided userId: ${userId}`);
      } else if (req.isAuthenticated()) {
        userId = req.user.id;
        console.log(`Using authenticated user ID: ${userId}`);
      } else {
        console.log("No userId provided and not authenticated, returning empty array");
        return res.json([]);
      }
      
      console.log("Final userId being used:", userId);
      
      const topicId = req.query.topicId ? parseInt(req.query.topicId as string) : undefined;
      const publicOnly = req.query.public === 'true';
      const dueOnly = req.query.due === 'true';
      
      console.log(`Flashcard request params: userId=${userId}, topicId=${topicId}, public=${publicOnly}, due=${dueOnly}`);
      
      let flashcards;
      
      if (dueOnly) {
        flashcards = await storage.getFlashcardsDueForReview(userId);
        // Eğer topicId belirtilmişse, sadece o konuya ait kartları filtrele
        if (topicId && !isNaN(topicId)) {
          flashcards = flashcards.filter(card => card.topicId === topicId);
        }
      } else if (publicOnly) {
        flashcards = await storage.getPublicFlashcards();
      } else if (topicId) {
        // includeChildTopics parametresi ile alt konuların kartlarını da getirip getirmeyeceğimizi belirleriz
        const includeChildTopics = req.query.includeChildTopics === 'true';
        console.log(`Getting flashcards for topic ${topicId}, includeChildTopics=${includeChildTopics}`);
        flashcards = await storage.getFlashcardsByTopic(topicId, includeChildTopics);
        
        // Filter flashcards by user ID for security
        if (!publicOnly) {
          flashcards = flashcards.filter(card => {
            // Only return cards owned by the requesting user
            return card.userId === userId;
          });
        }
      } else {
        // Get all flashcards for the user by default
        console.log(`Getting all flashcards for userId: ${userId}`);
        flashcards = await storage.getFlashcards(userId);
        console.log(`Found ${flashcards?.length || 0} flashcards for user ${userId}`);
      }
      
      // Return empty array instead of null/undefined
      console.log(`API returning ${flashcards?.length || 0} flashcards for user ${userId}`);
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.json(flashcards || []);
    } catch (error) {
      console.error("Error fetching flashcards:", error);
      res.status(500).json({ message: "Failed to get flashcards" });
    }
  });

  app.get("/api/flashcards/:id", async (req: Request, res: Response) => {
    try {
      const flashcardId = parseInt(req.params.id);
      if (isNaN(flashcardId)) {
        return res.status(400).json({ message: "Invalid flashcard ID" });
      }
      
      const flashcard = await storage.getFlashcard(flashcardId);
      if (!flashcard) {
        return res.status(404).json({ message: "Flashcard not found" });
      }
      
      res.json(flashcard);
    } catch (error) {
      res.status(500).json({ message: "Failed to get flashcard" });
    }
  });

  app.post("/api/flashcards", async (req: Request, res: Response) => {
    try {
      console.log("=== FLASHCARD CREATION DEBUG ===");
      console.log("Request body:", req.body);
      
      const flashcardData = insertFlashcardSchema.parse(req.body);
      console.log("Parsed flashcard data:", flashcardData);
      
      // Validate topic exists
      const topic = await storage.getTopic(flashcardData.topicId);
      console.log("Topic validation result:", topic);
      
      if (!topic) {
        console.log(`Topic not found with ID: ${flashcardData.topicId}`);
        
        // Get all available topics (for debugging)
        const allTopics = await storage.getTopics();
        console.log("Available topics:", allTopics);
        
        // Create topic if it doesn't exist (fallback mechanism)
        if (allTopics.length > 0) {
          // If topicId doesn't exist but we have topics, reassign to first topic
          flashcardData.topicId = allTopics[0].id;
          console.log(`Reassigning to topic ID: ${flashcardData.topicId}`);
        } else {
          return res.status(400).json({ message: "Topic not found" });
        }
      }
      
      // Validate user exists
      const user = await storage.getUser(flashcardData.userId);
      console.log("User validation result:", user);
      
      if (!user) {
        return res.status(400).json({ message: "User not found" });
      }
      
      console.log("About to create flashcard with data:", flashcardData);
      const flashcard = await storage.createFlashcard(flashcardData);
      console.log("Flashcard created successfully:", flashcard);
      
      // Clear cache for this user
      clearTopicCountsCache(flashcard.userId);
      
      // Broadcast the new flashcard to all connected clients
      (wss as any).broadcast({ 
        type: 'flashcard_created', 
        payload: flashcard 
      });
      
      res.status(201).json(flashcard);
    } catch (error) {
      console.error("=== FLASHCARD CREATION ERROR ===");
      console.error("Error type:", error instanceof Error ? error.constructor.name : typeof error);
      console.error("Error message:", error instanceof Error ? error.message : String(error));
      console.error("Error stack:", error instanceof Error ? error.stack : 'No stack trace');
      
      if (error instanceof z.ZodError) {
        console.error("Zod validation error:", error.errors);
        return res.status(400).json({ message: "Invalid flashcard data", errors: error.errors });
      }
      
      console.error("Unknown error occurred:", error);
      res.status(500).json({ message: "Failed to create flashcard" });
    }
  });

  app.patch("/api/flashcards/:id", async (req: Request, res: Response) => {
    try {
      const flashcardId = parseInt(req.params.id);
      if (isNaN(flashcardId)) {
        return res.status(400).json({ message: "Invalid flashcard ID" });
      }
      
      const flashcard = await storage.getFlashcard(flashcardId);
      if (!flashcard) {
        return res.status(404).json({ message: "Flashcard not found" });
      }
      
      const updatedFlashcard = await storage.updateFlashcard(flashcardId, req.body);
      if (!updatedFlashcard) {
        return res.status(404).json({ message: "Flashcard not found or not updated" });
      }
      
      // Clear cache for this user  
      clearTopicCountsCache(updatedFlashcard.userId);
      
      // Broadcast the updated flashcard
      (wss as any).broadcast({ 
        type: 'flashcard_updated', 
        payload: updatedFlashcard 
      });
      
      res.json(updatedFlashcard);
    } catch (error) {
      res.status(500).json({ message: "Failed to update flashcard" });
    }
  });

  // Endpoint for reviewing flashcards (spaced repetition)
  app.post("/api/flashcards/:id/review", async (req: Request, res: Response) => {
    try {
      const flashcardId = parseInt(req.params.id);
      if (isNaN(flashcardId)) {
        return res.status(400).json({ message: "Invalid flashcard ID" });
      }
      
      const flashcard = await storage.getFlashcard(flashcardId);
      if (!flashcard) {
        return res.status(404).json({ message: "Flashcard not found" });
      }
      
      // Validate the review data
      const reviewData = reviewSchema.parse(req.body);
      
      // Update the flashcard with the new review status
      const updatedFlashcard = await storage.updateFlashcardReviewStatus(
        flashcardId, 
        reviewData.difficulty,
        reviewData.sessionMode
      );
      
      // İstatistikleri güncelle
      const userId = flashcard.userId;
      const difficultyStats = await storage.getDifficultyStats(userId);
      
      // Clear cache for this user - review changes card counts
      clearTopicCountsCache(userId);
      
      // 5. Real-time WebSocket Updates: Check if topic has no more due cards
      const topicId = flashcard.topicId;
      const remainingDueCards = await storage.getFlashcardsByTopicDue(topicId, userId);
      const isTopicComplete = remainingDueCards.length === 0;

      // Broadcast the flashcard review update with updated stats + session info
      (wss as any).broadcast({ 
        type: 'flashcard_reviewed', 
        payload: {
          flashcard: updatedFlashcard,
          stats: difficultyStats,
          // 5. Session metadata for real-time topic count updates
          sessionInfo: {
            topicId: topicId,
            isTopicComplete: isTopicComplete,
            remainingCards: remainingDueCards.length
          }
        }
      });
      
      // İstatistikleri yanıta dahil et
      res.json({
        flashcard: updatedFlashcard,
        stats: difficultyStats
      });
    } catch (error) {
      console.error("Error updating flashcard review status:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid review data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update flashcard review status" });
    }
  });

  // Session completion endpoint - recalculate all cards with normal mode algorithm
  app.post("/api/flashcards/session-complete", async (req: Request, res: Response) => {
    try {
      const { cardIds, userId } = req.body;
      
      if (!cardIds || !Array.isArray(cardIds) || cardIds.length === 0) {
        return res.status(400).json({ message: "Valid cardIds array is required" });
      }
      
      if (!userId || typeof userId !== 'number') {
        return res.status(400).json({ message: "Valid userId is required" });
      }
      
      console.log(`🔄 Session completed - recalculating ${cardIds.length} cards with normal mode algorithm`);
      
      // Reset last session counts and apply spaced repetition based on last session
      const updatedCards = [];
      for (const cardId of cardIds) {
        const card = await storage.getFlashcard(cardId);
        if (card && card.userId === userId) {
          // Apply spaced repetition using last session counts 
          const lastSessionHardCount = card.lastSessionHardCount || 0;
          const lastSessionMediumCount = card.lastSessionMediumCount || 0;
          const lastSessionEasyCount = card.lastSessionEasyCount || 0;
          
          // Calculate spaced repetition interval based on last session
          let finalDifficulty = 'easy'; // default
          let inactiveDays = 4; // default for easy
          
          if (lastSessionHardCount > 0) {
            finalDifficulty = 'hard';
            inactiveDays = 1;
          } else if (lastSessionMediumCount > 0) {
            finalDifficulty = 'medium';
            inactiveDays = 2;
          } else if (lastSessionEasyCount > 0) {
            finalDifficulty = 'easy';
            inactiveDays = 4;
          }
          
          console.log(`🔄 Card ${cardId}: lastSession(h=${lastSessionHardCount}, m=${lastSessionMediumCount}, e=${lastSessionEasyCount}) → ${finalDifficulty} → ${inactiveDays} days`);
          
          // Update card with spaced repetition interval and reset last session counts
          const today = new Date();
          const nextReviewDate = new Date(today);
          nextReviewDate.setDate(today.getDate() + inactiveDays);
          
          const recalculatedCard = await storage.updateFlashcard(cardId, {
            difficulty: finalDifficulty,
            nextReviewDate: nextReviewDate,
            lastSessionHardCount: 0, // Reset for next session
            lastSessionMediumCount: 0, // Reset for next session
            lastSessionEasyCount: 0 // Reset for next session
          });
          
          if (recalculatedCard) {
            updatedCards.push(recalculatedCard);
          }
        }
      }
      
      console.log(`✅ Session recalculation complete - ${updatedCards.length} cards updated with normal mode`);
      
      // Clear cache for this user - session completion affects card counts  
      clearTopicCountsCache(userId);
      
      // Broadcast session completion
      (wss as any).broadcast({ 
        type: 'session_completed', 
        payload: {
          userId,
          updatedCards,
          message: 'Session completed with normal mode recalculation'
        }
      });
      
      res.json({
        success: true,
        updatedCards,
        message: `${updatedCards.length} cards recalculated with normal mode algorithm`
      });
    } catch (error) {
      console.error("Error in session completion:", error);
      res.status(500).json({ message: "Failed to complete session recalculation" });
    }
  });

  app.delete("/api/flashcards/:id", async (req: Request, res: Response) => {
    try {
      const flashcardId = parseInt(req.params.id);
      if (isNaN(flashcardId)) {
        return res.status(400).json({ message: "Invalid flashcard ID" });
      }
      
      // Get flashcard before deleting to access userId for cache invalidation
      const flashcard = await storage.getFlashcard(flashcardId);
      
      const success = await storage.deleteFlashcard(flashcardId);
      if (!success) {
        return res.status(404).json({ message: "Flashcard not found" });
      }
      
      // Clear cache for this user if we have the user info
      if (flashcard) {
        clearTopicCountsCache(flashcard.userId);
      }
      
      // Broadcast flashcard deletion
      (wss as any).broadcast({ 
        type: 'flashcard_deleted', 
        payload: { id: flashcardId }
      });
      
      res.status(204).end();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete flashcard" });
    }
  });

  // Focus Sessions
  app.get("/api/focus-sessions", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.query.userId as string);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      const sessions = await storage.getFocusSessions(userId);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to get focus sessions" });
    }
  });

  app.post("/api/focus-sessions", async (req: Request, res: Response) => {
    try {
      // Normalize incoming payload to satisfy schema/DB types
      const raw = req.body || {};
      const normalized = {
        userId: Number(raw.userId),
        duration: Number(raw.duration),
        completedAt: typeof raw.completedAt === 'string'
          ? new Date(raw.completedAt).getTime()
          : (typeof raw.completedAt === 'number' ? raw.completedAt : Date.now()),
        flashcardIds: Array.isArray(raw.flashcardIds)
          ? Buffer.from(JSON.stringify(raw.flashcardIds))
          : (raw.flashcardIds ?? null)
      };

      const sessionData = insertFocusSessionSchema.parse(normalized);
      
      // Validate user exists
      const user = await storage.getUser(sessionData.userId);
      if (!user) {
        return res.status(400).json({ message: "User not found" });
      }
      
      const session = await storage.createFocusSession(sessionData);
      res.status(201).json(session);
    } catch (error) {
      console.error("Create focus session error:", { body: req.body, error });
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid session data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create focus session" });
    }
  });

  // Focus session completion with rewards
  app.post("/api/focus-sessions/complete", async (req: Request, res: Response) => {
    try {
      // Read params safely (support body or query)
      const userId = Number((req.body && req.body.userId) ?? req.query.userId);
      const duration = Number(req.body?.duration);
      
      if (!userId || typeof duration !== 'number' || duration < 0) {
        return res.status(400).json({ message: "Geçersiz parametreler" });
      }

      // Idempotency: prevent double-complete within 10 seconds
      const nowTs = Date.now();
      const lastTs = recentFocusCompletions.get(userId) || 0;
      if (nowTs - lastTs < 10000) {
        return res.status(429).json({ message: "Çox tez-tez tamamlanma tələbi (idempotency)" });
      }
      recentFocusCompletions.set(userId, nowTs);
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "Kullanıcı bulunamadı" });
      }
      
      // Calculate rewards based on duration - SADECE COINS, XP YOX
      let coins = 0;
      if (duration >= 5 && duration < 35) {
        coins = 10;
      } else if (duration >= 35 && duration < 65) {
        coins = 20;
      } else if (duration >= 65 && duration < 125) {
        coins = 40;
      } else if (duration >= 125 && duration < 155) {
        coins = 60;
      } else if (duration >= 155 && duration < 180) {
        coins = 80;
      }
      
      // Update user's coins ONLY - XP kartlar açılanda qazanılacaq
      const currentCoins = user.coins || 0;
      const newCoins = currentCoins + coins;
      
      const updatedUser = await storage.updateUser(userId, { 
        coins: newCoins
      });
      
      if (!updatedUser) {
        return res.status(500).json({ message: "Kullanıcı güncelleme başarısız" });
      }
      
      console.log(`🎯 Focus session completed: User ${userId} earned ${coins} coins for ${duration} minutes`);
      
      // Broadcast focus session completion via WebSocket - City real-time sync
      (wss as any).broadcast({ 
        type: 'focus_session_completed', 
        userId: updatedUser.id,
        duration: duration,
        coinsEarned: coins,
        updatedUser: {
          id: updatedUser.id,
          coins: updatedUser.coins,
          xp: updatedUser.xp
        }
      });
      
      // Create focus session record - only expected columns (no extra keys)
      const sessionData = {
        userId,
        duration,
        completedAt: Date.now(),
        flashcardIds: null
      } as any;
      await storage.createFocusSession(sessionData);
      
      // Return success with rewards
      const { password, ...userWithoutPassword } = updatedUser;
      res.json({
        success: true,
        rewards: { coins },
        user: userWithoutPassword,
        message: `${duration} dakika odaklanma tamamlandı! ${coins} coin kazandınız.`
      });
      
    } catch (error) {
      console.error("Focus session completion error:", { body: req.body, error });
      res.status(500).json({ message: "Odaklanma oturumu tamamlama başarısız" });
    }
  });
  
  // Mood Entries
  app.get("/api/mood-entries", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.query.userId as string);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      // Get date range if provided
      let entries;
      if (req.query.startDate && req.query.endDate) {
        const startDate = new Date(req.query.startDate as string);
        const endDate = new Date(req.query.endDate as string);
        
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
          return res.status(400).json({ message: "Invalid date format" });
        }
        
        entries = await storage.getMoodEntriesByDateRange(userId, startDate, endDate);
      } else {
        entries = await storage.getMoodEntries(userId);
      }
      
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to get mood entries" });
    }
  });
  
  app.get("/api/mood-entries/:date", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.query.userId as string);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      const date = new Date(req.params.date);
      if (isNaN(date.getTime())) {
        return res.status(400).json({ message: "Invalid date format" });
      }
      
      const entry = await storage.getMoodEntryByDate(userId, date);
      if (!entry) {
        return res.status(404).json({ message: "Mood entry not found for this date" });
      }
      
      res.json(entry);
    } catch (error) {
      res.status(500).json({ message: "Failed to get mood entry" });
    }
  });
  
  app.post("/api/mood-entries", async (req: Request, res: Response) => {
    try {
      const entryData = insertMoodEntrySchema.parse(req.body);
      
      // Validate user exists
      const user = await storage.getUser(entryData.userId);
      if (!user) {
        return res.status(400).json({ message: "User not found" });
      }
      
      // Check if entry for this date already exists
      const existingEntry = await storage.getMoodEntryByDate(
        entryData.userId, 
        new Date(entryData.date)
      );
      
      if (existingEntry) {
        return res.status(400).json({ 
          message: "A mood entry already exists for this date. Use PATCH to update it."
        });
      }
      
      const entry = await storage.createMoodEntry(entryData);
      res.status(201).json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid mood entry data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create mood entry" });
    }
  });
  
  app.patch("/api/mood-entries/:id", async (req: Request, res: Response) => {
    try {
      const entryId = parseInt(req.params.id);
      if (isNaN(entryId)) {
        return res.status(400).json({ message: "Invalid entry ID" });
      }
      
      // Find the entry first
      const entry = await storage.getMoodEntries(req.body.userId)
        .then(entries => entries.find(e => e.id === entryId));
      
      if (!entry) {
        return res.status(404).json({ message: "Mood entry not found" });
      }
      
      // Only allow updating certain fields
      const updates = {
        mood: req.body.mood,
        emoji: req.body.emoji,
        notes: req.body.notes,
        studyDuration: req.body.studyDuration
      };
      
      const updatedEntry = await storage.updateMoodEntry(entryId, updates);
      res.json(updatedEntry);
    } catch (error) {
      res.status(500).json({ message: "Failed to update mood entry" });
    }
  });
  
  app.delete("/api/mood-entries/:id", async (req: Request, res: Response) => {
    try {
      const entryId = parseInt(req.params.id);
      if (isNaN(entryId)) {
        return res.status(400).json({ message: "Invalid entry ID" });
      }
      
      const success = await storage.deleteMoodEntry(entryId);
      if (!success) {
        return res.status(404).json({ message: "Mood entry not found" });
      }
      
      res.status(204).end();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete mood entry" });
    }
  });
  
  // Zorluk istatistikleri için endpoint - konu bazlı
  app.get("/api/stats/difficulty", async (req: Request, res: Response) => {
    try {
      const userId = req.query.userId ? parseInt(req.query.userId as string) : null;
      const topicId = req.query.topicId ? parseInt(req.query.topicId as string) : null;
      
      console.log(`📊 Stats request: userId=${userId}, topicId=${topicId}`);
      
      if (!userId || isNaN(userId)) {
        return res.status(400).json({ message: "Valid user ID is required" });
      }
      
      let stats;
      if (topicId && !isNaN(topicId)) {
        // Belirli konu için gerçek yanıt sayıları (alt konuları da dahil et)
        const topicCards = await storage.getFlashcardsByTopic(topicId, true);
        
        stats = {
          easy: topicCards.reduce((sum, card) => sum + (card.easyCount || 0), 0),
          medium: topicCards.reduce((sum, card) => sum + (card.mediumCount || 0), 0),
          hard: topicCards.reduce((sum, card) => sum + (card.hardCount || 0), 0)
        };
      } else {
        // Genel gerçek yanıt sayıları
        stats = await storage.getDifficultyStats(userId);
      }
      
      console.log(`📊 Calculated stats for user ${userId}:`, stats);
      
      // Cache kontrolü - gerçek zamanlı için no-cache
      res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.set('Pragma', 'no-cache');
      res.set('Expires', '0');
      
      res.json(stats);
    } catch (error) {
      console.error("Error fetching difficulty stats:", error);
      res.status(500).json({ message: "Failed to get difficulty statistics" });
    }
  });
  
  // Yapay zeka ile not içeriğinden flashcard oluşturma endpoint'i
  app.post("/api/flashcards/generate", async (req: Request, res: Response) => {
    try {
      const { content, count, topicId, userId } = req.body;
      
      console.log("AI flashcard generate isteği:", { content: content?.substring(0, 50), count, topicId, userId });
      
      // Parametreleri kontrol et
      if (!content || typeof content !== 'string') {
        return res.status(400).json({ message: "Not içeriği gerekli ve metin olmalıdır" });
      }
      
      if (!userId || isNaN(parseInt(userId))) {
        console.error("Geçersiz userId:", userId);
        return res.status(400).json({ message: "Geçerli bir kullanıcı ID'si gereklidir" });
      }
      
      if (!topicId || isNaN(parseInt(topicId))) {
        console.error("Geçersiz topicId:", topicId);
        return res.status(400).json({ message: "Geçerli bir konu ID'si gereklidir" });
      }
      
      // İçerik çok kısa ise hata döndür
      if (content.length < 50) {
        return res.status(400).json({ message: "Not içeriği çok kısa, en az 50 karakter olmalıdır" });
      }
      
      // Yapay zeka ile kartları oluştur
      let parsedCount: number | null = null;
      if (typeof count !== 'undefined') {
        const n = parseInt(count);
        if (!isNaN(n)) {
          // 1..200 aralığına kısıtla
          parsedCount = Math.max(1, Math.min(200, n));
        }
      }
      const generatedFlashcards = await generateFlashcardsFromContent(content, parsedCount);
      
      if (!generatedFlashcards || generatedFlashcards.length === 0) {
        return res.status(500).json({ message: "Flashcard'lar oluşturulamadı" });
      }
      
      // Oluşturulan flashcard'ları veritabanına kaydet
      const savedFlashcards = [];
      
      for (const card of generatedFlashcards) {
        const flashcardData = insertFlashcardSchema.parse({
          question: card.question,
          answer: card.answer,
          topicId: parseInt(topicId),
          userId: parseInt(userId),
          difficulty: "new",
          nextReviewDate: new Date(),
          isPublic: false
        });
        
        const savedCard = await storage.createFlashcard(flashcardData);
        savedFlashcards.push(savedCard);
      }
      
      // WebSocket ile değişiklik bildirimi gönder (mobil uyumluluk için güçlendirildi)
      (wss as any).broadcast({ 
        type: 'flashcards',
        action: 'create',
        data: savedFlashcards.map(card => ({ id: card.id })),
        topicId: parseInt(topicId),
        userId: parseInt(userId),
        isFinalSync: true,
        timestamp: new Date().toISOString()
      });
      
      // SHARED TOPICS CACHE YENİLEME - AI kart oluşturulduktan sonra
      // Keşfet sayfasındaki shared topics'lerin 10+ kart şartını kontrol etmesi için
      (wss as any).broadcast({
        type: 'shared_topics_update',
        action: 'refresh_cache',
        topicId: parseInt(topicId),
        userId: parseInt(userId),
        timestamp: new Date().toISOString()
      });
      
      res.status(201).json(savedFlashcards);
    } catch (error) {
      console.error("AI flashcard oluşturma hatası:", error);
      res.status(500).json({ 
        message: "Flashcard'lar oluşturulurken hata oluştu", 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // PDF/DOCX dosyasından flashcard oluşturma (max 10MB)
  app.post('/api/flashcards/generate-from-file', async (req: Request, res: Response) => {
    try {
      const { default: multer } = await import('multer');
      const upload = multer({
        storage: multer.memoryStorage(),
        limits: { fileSize: 10 * 1024 * 1024 },
        fileFilter: (_req: any, file: any, cb: any) => {
          const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
          if (allowed.includes(file.mimetype)) return cb(null, true);
          cb(new Error('Yalnızca PDF veya DOCX kabul edilir'));
        }
      });

      await new Promise<void>((resolve, reject) => {
        (upload.single('file') as any)(req as any, res as any, (err: any) => {
          if (err) reject(err); else resolve();
        });
      });

      const { topicId, userId, count } = req.body as any;
      if (!(req as any).file) {
        return res.status(400).json({ message: 'Dosya gerekli' });
      }
      if (!userId || isNaN(parseInt(userId))) {
        return res.status(400).json({ message: 'Geçerli bir kullanıcı ID gereklidir' });
      }
      if (!topicId || isNaN(parseInt(topicId))) {
        return res.status(400).json({ message: 'Geçerli bir konu ID gereklidir' });
      }

      let textContent = '';
      const file: any = (req as any).file;
      if (file.mimetype === 'application/pdf') {
        const { default: pdfParse } = await import('pdf-parse');
        const parsed = await (pdfParse as any)(file.buffer);
        textContent = parsed.text || '';
      } else {
        const { default: mammoth } = await import('mammoth');
        const result = await (mammoth as any).extractRawText({ buffer: file.buffer });
        textContent = result.value || '';
      }

      textContent = (textContent || '').replace(/\s+/g, ' ').trim();
      if (textContent.length < 50) {
        return res.status(400).json({ message: 'Dosyadan yeterli metin çıkarılamadı (>= 50 karakter olmalı)' });
      }

      // Count opsiyonel: auto mode (null) ya da 1..200
      let parsedCount: number | null = null;
      if (typeof count !== 'undefined' && count !== null && String(count).trim() !== '') {
        const n = parseInt(count);
        if (!isNaN(n)) parsedCount = Math.max(1, Math.min(200, n));
      }

      const generatedFlashcards = await generateFlashcardsFromContent(textContent, parsedCount);
      if (!generatedFlashcards || generatedFlashcards.length === 0) {
        return res.status(500).json({ message: "Flashcard'lar oluşturulamadı" });
      }

      const savedFlashcards = [] as any[];
      for (const card of generatedFlashcards) {
        const flashcardData = insertFlashcardSchema.parse({
          question: card.question,
          answer: card.answer,
          topicId: parseInt(topicId),
          userId: parseInt(userId),
          difficulty: 'new',
          nextReviewDate: new Date(),
          isPublic: false,
        } as any);
        const savedCard = await storage.createFlashcard(flashcardData);
        savedFlashcards.push(savedCard);
      }

      (wss as any).broadcast({ 
        type: 'flashcards',
        action: 'create',
        data: savedFlashcards.map(c => ({ id: c.id })),
        topicId: parseInt(topicId),
        userId: parseInt(userId),
        isFinalSync: true,
        timestamp: new Date().toISOString()
      });

      res.status(201).json(savedFlashcards);
    } catch (error) {
      console.error('generate-from-file error:', error);
      res.status(500).json({ message: 'Dosyadan flashcard oluşturulurken hata oluştu', error: String(error) });
    }
  });

  // City game - mədəniyyət seçimi endpoint (Enhanced with currentAge support)
  app.put("/api/users/:id/civilization", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.id);
      const { selectedCivilization, currentAge } = req.body;
      
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      if (!selectedCivilization || !['egypt', 'rome', 'china'].includes(selectedCivilization)) {
        return res.status(400).json({ message: "Valid civilization selection required" });
      }
      
      // Update data - civilization və age birlikdə
      const updateData: any = { selectedCivilization };
      if (currentAge) {
        updateData.currentAge = currentAge;
      }
      
      // Update user's selected civilization and age
      const updatedUser = await storage.updateUser(userId, updateData);
      
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // WebSocket bildirimi gönder
      (wss as any).broadcast({
        type: 'civilization_selected',
        message: `Mədəniyyət seçildi: ${selectedCivilization}${currentAge ? ` - Çağ: ${currentAge}` : ''}`,
        data: {
          userId,
          selectedCivilization,
          currentAge: currentAge || 'primitive'
        }
      });
      
      res.json(updatedUser);
    } catch (error) {
      console.error("Error selecting civilization:", error);
      res.status(500).json({ message: "Failed to select civilization" });
    }
  });
  
  // Initialize database
  const initializeDb = async () => {
    try {
      // Create demo user if it doesn't exist
      const existingUser = await storage.getUserByUsername("demo");
      if (!existingUser) {
        const demoUser: InsertUser = {
          username: "demo",
          email: "demo@exaimen.com",
          password: "demo",
          displayName: "Demo User",
          avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=demo",
          provider: "local",
          providerId: null
        };
        const user = await storage.createUser(demoUser);
        
        // Initialize default data for this user
        await (storage as any).initializeDefaultData(user.id);
      } else {
        // Initialize default data for existing user
        await (storage as any).initializeDefaultData(existingUser.id);
      }
    } catch (error) {
      console.error("Failed to initialize database:", error);
    }
  };

  // Initialize the database
  initializeDb();

  const httpServer = createServer(app);
  
  // Setup WebSocket server for real-time updates
  const wss = new WebSocketServer({ 
    server: httpServer, 
    path: '/ws',
    clientTracking: true
  });
  
  // Değişiklik izleme durumunu tutacak olan değişkenler
  let pendingChanges = false;
  let changesBatchTimer: NodeJS.Timeout | null = null;
  
  // Handle WebSocket connections
  wss.on('connection', (ws: WebSocket & { isAlive?: boolean }) => {
    console.log('Client connected to WebSocket');
    
    // Bağlantı kontrolü için isAlive değişkeni
    ws.isAlive = true;
    
    // Handle WebSocket errors
    ws.on('error', (error) => {
      console.error('WebSocket client error:', error);
    });
    
    // Ping-pong için pong olayını dinle
    ws.on('pong', () => {
      ws.isAlive = true;
    });
    
    try {
      // Send initial message
      ws.send(JSON.stringify({ 
        type: 'connection', 
        message: 'Connected to server',
        timestamp: new Date().toISOString()
      }));
      
      // Eğer bekleyen değişiklikler varsa, hemen bildir
      if (pendingChanges) {
        ws.send(JSON.stringify({
          type: 'data_change',
          message: 'Veri yenileniyor...',
          timestamp: new Date().toISOString()
        }));
      }
    } catch (err) {
      console.error('Error sending initial message:', err);
    }
    
    // Handle messages from clients
    ws.on('message', (message) => {
      try {
        const msgStr = message.toString();
        
        // Eğer mesaj JSON formatında ise parse et
        try {
          const msgData = JSON.parse(msgStr);
          
          // Eğer client yenileme istiyorsa, hemen yanıt ver
          if (msgData.type === 'refresh_requested') {
            ws.send(JSON.stringify({
              type: 'refresh_confirmed',
              timestamp: new Date().toISOString()
            }));
            
            // Bekleyen değişiklikleri hemen bildir
            triggerBatchedBroadcast();
          }
        } catch (e) {
          // JSON parse hatası - normal mesaj olarak işle
          console.log('Received (not JSON):', msgStr);
        }
      } catch (err) {
        console.error('Error processing message:', err);
      }
    });
    
    // Handle client disconnection
    ws.on('close', () => {
      console.log('Client disconnected');
    });
  });
  
  // Bağlantı durumunu kontrol et - her 30 saniyede bir ping gönder
  const pingInterval = setInterval(() => {
    wss.clients.forEach((ws: WebSocket & { isAlive?: boolean }) => {
      if (ws.isAlive === false) {
        // Yanıt vermeyen bağlantıyı kapat
        return ws.terminate();
      }
      
      ws.isAlive = false;
      try {
        ws.ping();
      } catch (e) {
        // Ping hatası - bağlantıyı kapat
        ws.terminate();
      }
    });
  }, 30000);
  
  // Server kapanırken intervali temizle
  wss.on('close', () => {
    clearInterval(pingInterval);
    if (changesBatchTimer) {
      clearTimeout(changesBatchTimer);
    }
  });
  
  // Handle server-level WebSocket errors
  wss.on('error', (error) => {
    console.error('WebSocket server error:', error);
  });
  
  // Toplu bildirim gönderimi için fonksiyon - iyileştirilmiş ping zamanları
  const triggerBatchedBroadcast = () => {
    if (!pendingChanges) {
      pendingChanges = true;
      
      // Birden fazla değişikliği toplu halde göndermek için bekle
      if (changesBatchTimer) clearTimeout(changesBatchTimer);
      
      // Değişiklik bildirimini hemen gönder (ping/gecikme süresini azaltmak için)
      sendBroadcast({ 
        type: 'data_change_start',
        message: 'Veri yenileniyor...',
        priority: 'high'
      });
      
      // Ardından biraz bekleyip tam veri değişikliğini bildir
      changesBatchTimer = setTimeout(() => {
        if (pendingChanges) {
          // Ana toplu bildirim gönder
          (wss as any).broadcast({ 
            type: 'data_change',
            message: 'Veri yenileme tamamlandı',
            priority: 'high'
          });
          pendingChanges = false;
        }
      }, 50); // 150ms -> 50ms çok daha hızlı
    }
  };
  
  // Broadcast fonksiyonu (internal)
  const sendBroadcast = (data: any) => {
    try {
      const dataString = JSON.stringify({
        ...data,
        timestamp: new Date().toISOString()
      });
      
      let activeClients = 0;
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          try {
            client.send(dataString);
            activeClients++;
          } catch (err) {
            console.error('Error sending to client:', err);
          }
        }
      });
      console.log(`Broadcast message sent to ${activeClients} clients`);
    } catch (error) {
      console.error('Error broadcasting message:', error);
    }
  };
  
  // Add broadcast function to WebSocketServer with better error handling
  (wss as any).broadcast = (data: any) => {
    // Send message immediately to all clients
    sendBroadcast(data);
    
    // Hızlı yeniden yükleme için - ikinci bir broadcast gönder (100ms sonra)
    setTimeout(() => {
      sendBroadcast(data);
    }, 100); // 200ms -> 100ms daha hızlı

    // Üçüncü bir broadcast gönder (bazı bağlantılar yavaş olabilir)
    setTimeout(() => {
      sendBroadcast({
        ...data,
        isFinalSync: true
      });
    }, 250); 
  };
  
  // Ülke listesi ile ilgili endpointler
  // Tüm ülkeleri getir
  app.get("/api/countries", async (req: Request, res: Response) => {
    try {
      const countries = await storage.getCountries();
      res.status(200).json(countries);
    } catch (error) {
      console.error("Error fetching countries:", error);
      res.status(500).json({ message: "Failed to get countries" });
    }
  });

  // Ülke listesini toplu olarak yükle (geçici olarak herkese açık)
  app.post("/api/countries/seed", async (req: Request, res: Response) => {
    try {
      console.log("Seeding countries...");
      let addedCount = 0;
      let updatedCount = 0;
      
      // Ülkeleri ekle veya güncelle
      for (const country of countryList) {
        // Önce ülkenin var olup olmadığını kontrol et
        const existingCountry = await storage.getCountryByCode(country.code);
        
        if (!existingCountry) {
          // Yeni ülke ekle
          await storage.createCountry(country);
          addedCount++;
        } else {
          // Mevcut ülkeyi güncelle (bayrak URL'si vb.)
          await storage.updateCountry(country.code, {
            name: country.name,
            flagUrl: country.flagUrl
          });
          updatedCount++;
        }
      }
      
      // Kullanıcıya sonucu bildir
      res.status(200).json({ 
        message: "Ülke listesi yüklendi", 
        stats: {
          added: addedCount,
          updated: updatedCount,
          total: countryList.length
        }
      });
    } catch (error) {
      console.error("Error seeding countries:", error);
      res.status(500).json({ message: "Failed to seed countries" });
    }
  });
  
  // Notlar (Notes)
  app.get("/api/notes", async (req: Request, res: Response) => {
    try {
      // Get user ID from query or from authenticated session
      let userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
      
      // If user is authenticated, ensure they can only access their own notes
      if (req.isAuthenticated()) {
        // If a userId query param was provided but doesn't match the authenticated user's ID,
        // only allow if the authenticated user is requesting public notes
        if (userId !== undefined && userId !== req.user.id) {
          console.log(`Authenticated user ${req.user.id} attempted to access notes for user ${userId}`);
          
          // Only allow accessing notes for a different user if explicitly noted as public
          if (req.query.public !== 'true') {
            userId = req.user.id; // Force to use the authenticated user's ID
            console.log(`Overriding requested userId to authenticated user: ${userId}`);
          }
        } else if (userId === undefined) {
          // If no userId was provided but user is authenticated, use their ID
          userId = req.user.id;
          console.log(`Using authenticated user ID for notes: ${userId}`);
        }
      } else if (userId === undefined) {
        // For demo purposes, if no userId is provided and not authenticated, use userId 1 (the demo user)
        userId = 1;
      }
      
      const topicId = req.query.topicId ? parseInt(req.query.topicId as string) : undefined;
      const publicOnly = req.query.public === 'true';
      const includeChildTopics = req.query.includeChildTopics === 'true';
      
      console.log(`Notes request params: userId=${userId}, topicId=${topicId}, public=${publicOnly}, includeChildTopics=${includeChildTopics}`);
      
      let notes;
      
      if (publicOnly) {
        notes = await storage.getPublicNotes();
      } else if (topicId) {
        notes = await storage.getNotesByTopic(topicId, includeChildTopics);
        
        // Filter notes by user ID for security
        if (!publicOnly) {
          notes = notes.filter(note => {
            // Only allow own notes or public notes 
            return note.userId === userId || (note.isPublic && publicOnly);
          });
        }
      } else if (userId) {
        // Kullanıcının kendi notlarını getir
        notes = await storage.getNotes(userId);
        
        // If not the authenticated user, filter to only include public notes
        if (req.isAuthenticated() && req.user.id !== userId) {
          notes = notes.filter(note => note.isPublic);
        }
      } else {
        return res.status(400).json({ message: "Kullanıcı ID veya konu ID gerekli" });
      }
      
      console.log(`Returning ${notes.length} notes for user ${userId}${topicId ? ` and topic ${topicId}` : ''}`);
      res.json(notes || []);
    } catch (error) {
      console.error("Notları getirme hatası:", error);
      res.status(500).json({ message: "Notlar alınırken bir hata oluştu" });
    }
  });
  
  app.get("/api/notes/:id", async (req: Request, res: Response) => {
    try {
      const noteId = parseInt(req.params.id);
      if (isNaN(noteId)) {
        return res.status(400).json({ message: "Geçersiz not ID" });
      }
      
      const note = await storage.getNote(noteId);
      if (!note) {
        return res.status(404).json({ message: "Not bulunamadı" });
      }
      
      // Gizli notları sadece sahibi görebilir
      if (!note.isPublic && (!req.user || req.user.id !== note.userId)) {
        return res.status(403).json({ message: "Bu notu görüntüleme yetkiniz yok" });
      }
      
      res.json(note);
    } catch (error) {
      console.error("Not getirme hatası:", error);
      res.status(500).json({ message: "Not alınırken bir hata oluştu" });
    }
  });
  
  app.post("/api/notes", async (req: Request, res: Response) => {
    try {
      // Get user ID from query params if not authenticated through session
      let userId = req.body.userId;
      
      // Check if user is authenticated
      if (req.isAuthenticated()) {
        console.log("User is authenticated via session, userId:", req.user.id);
        
        // Always use the authenticated user's ID to prevent using other users' identities
        userId = req.user.id;
        
        // Update the request body with the authenticated user's ID
        req.body.userId = userId;
      } else {
        console.log("User is not authenticated via session, using userId from body:", userId);
        
        // If the client is sending a userId but not authenticated through session,
        // check if there's a valid user token in the request (from our localStorage enhancement)
        if (!userId) {
          return res.status(401).json({ 
            message: "Oturum açmanız gerekiyor",
            success: false 
          });
        }
      }
      
      // Parse and validate note data
      const noteData = insertNoteSchema.parse(req.body);
      
      // Konu varsa kontrol et
      if (noteData.topicId) {
        const topic = await storage.getTopic(noteData.topicId);
        if (!topic) {
          return res.status(400).json({ 
            message: "Belirtilen konu bulunamadı",
            success: false 
          });
        }
      }
      
      console.log("Creating note for user:", noteData.userId);
      const note = await storage.createNote(noteData);
      
      // WebSocket ile bildirim gönder
      (wss as any).broadcast({ 
        type: 'note_created', 
        payload: note 
      });
      
      res.status(201).json({
        ...note,
        success: true,
        message: "Not başarıyla oluşturuldu"
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Geçersiz not verileri", 
          errors: error.errors,
          success: false 
        });
      }
      console.error("Not oluşturma hatası:", error);
      res.status(500).json({ 
        message: "Not oluşturulurken bir hata oluştu",
        success: false 
      });
    }
  });
  
  app.patch("/api/notes/:id", async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Oturum açmanız gerekiyor" });
      }
      
      const noteId = parseInt(req.params.id);
      if (isNaN(noteId)) {
        return res.status(400).json({ message: "Geçersiz not ID" });
      }
      
      const note = await storage.getNote(noteId);
      if (!note) {
        return res.status(404).json({ message: "Not bulunamadı" });
      }
      
      // Sadece not sahibi düzenleyebilir
      if (note.userId !== req.user.id) {
        return res.status(403).json({ message: "Bu notu düzenleme yetkiniz yok" });
      }
      
      const updatedNote = await storage.updateNote(noteId, req.body);
      
      // WebSocket ile bildirim gönder
      (wss as any).broadcast({ 
        type: 'note_updated', 
        payload: updatedNote 
      });
      
      res.json(updatedNote);
    } catch (error) {
      console.error("Not güncelleme hatası:", error);
      res.status(500).json({ message: "Not güncellenirken bir hata oluştu" });
    }
  });
  
  app.delete("/api/notes/:id", async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Oturum açmanız gerekiyor" });
      }
      
      const noteId = parseInt(req.params.id);
      if (isNaN(noteId)) {
        return res.status(400).json({ message: "Geçersiz not ID" });
      }
      
      const note = await storage.getNote(noteId);
      if (!note) {
        return res.status(404).json({ message: "Not bulunamadı" });
      }
      
      // Sadece not sahibi silebilir
      if (note.userId !== req.user.id) {
        return res.status(403).json({ message: "Bu notu silme yetkiniz yok" });
      }
      
      await storage.deleteNote(noteId);
      
      // WebSocket ile bildirim gönder
      (wss as any).broadcast({ 
        type: 'note_deleted', 
        payload: { id: noteId } 
      });
      
      res.status(200).json({ success: true, message: "Not başarıyla silindi" });
    } catch (error) {
      console.error("Not silme hatası:", error);
      res.status(500).json({ message: "Not silinirken bir hata oluştu" });
    }
  });
  
  // Sosyal Medya: Gönderiler (Posts)
  app.get("/api/posts", async (req: Request, res: Response) => {
    try {
      const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
      
      let posts;
      // Profil sayfasından bir kullanıcıya ait gönderiler isteniyorsa
      if (userId) {
        console.log(`GET /api/posts: Kullanıcı ID=${userId} için gönderiler getiriliyor`);
        // Bu durumda sadece belirtilen kullanıcının gönderilerini getir
        posts = await storage.getPostsByUser(userId);
      } else if (req.isAuthenticated()) {
        // Kullanıcı giriş yapmışsa ve spesifik bir kullanıcı belirtilmemişse,
        // ana sayfada gösterilecek gönderileri getir (kendi ve takip ettikleri)
        console.log(`GET /api/posts: Oturum açmış kullanıcı (ID=${req.user.id}) için genel gönderiler getiriliyor`);
        posts = await storage.getPosts(req.user.id);
      } else {
        // Kullanıcı giriş yapmamışsa, yalnızca popüler gönderileri getir
        console.log(`GET /api/posts: Giriş yapmamış kullanıcı için popüler gönderiler getiriliyor`);
        posts = await storage.getPosts(undefined);
      }
      
      // Gönderi sahiplerinin kullanıcı bilgilerini ekle
      const postsWithUsers = await Promise.all(posts.map(async (post) => {
        const user = await storage.getUser(post.userId);
        return {
          ...post,
          user: user ? {
            id: user.id,
            username: user.username,
            displayName: user.displayName,
            avatarUrl: user.avatarUrl
          } : null
        };
      }));
      
      console.log(`GET /api/posts: ${postsWithUsers.length} gönderi başarıyla getirildi`);
      res.json(postsWithUsers || []);
    } catch (error) {
      console.error("Gönderileri getirme hatası:", error);
      res.status(500).json({ message: "Gönderiler alınırken bir hata oluştu" });
    }
  });
  
  app.get("/api/posts/user/:userId", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Geçersiz kullanıcı ID" });
      }
      
      const posts = await storage.getPostsByUser(userId);
      
      res.json(posts || []);
    } catch (error) {
      console.error("Kullanıcı gönderilerini getirme hatası:", error);
      res.status(500).json({ message: "Kullanıcı gönderileri alınırken bir hata oluştu" });
    }
  });
  
  // Şehir API endpointleri
  app.get("/api/city", async (req: Request, res: Response) => {
    await getCityData(req, res);
  });
  
  app.post("/api/city", async (req: Request, res: Response) => {
    await updateCityData(req, res);
  });
  
  app.get("/api/posts/:id", async (req: Request, res: Response) => {
    try {
      const postId = parseInt(req.params.id);
      if (isNaN(postId)) {
        return res.status(400).json({ message: "Geçersiz gönderi ID" });
      }
      
      const post = await storage.getPost(postId);
      if (!post) {
        return res.status(404).json({ message: "Gönderi bulunamadı" });
      }
      
      res.json(post);
    } catch (error) {
      console.error("Gönderi getirme hatası:", error);
      res.status(500).json({ message: "Gönderi alınırken bir hata oluştu" });
    }
  });
  
  app.post("/api/posts", async (req: Request, res: Response) => {
    try {
      // URL'den userId al veya session'dan
      const userIdFromQuery = req.query.userId ? parseInt(req.query.userId as string) : null;
      const userIdFromSession = req.user?.id;
      
      if (!req.isAuthenticated() && !userIdFromQuery) {
        return res.status(401).json({ message: "Oturum açmanız gerekiyor" });
      }
      
      // Base64 görsellerin boyutu çok büyük olabilir, bu yüzden standart gövde ayrıştırma limitlerini aşabilir
      // Görsel işleme ve doğrulama
      let postData;
      
      try {
        postData = insertPostSchema.parse(req.body);
      } catch (err) {
        if (err instanceof z.ZodError) {
          return res.status(400).json({ message: "Geçersiz gönderi verileri", errors: err.errors });
        }
        throw err;
      }
      
      // Kullanıcı ID'sini belirle
      const effectiveUserId = userIdFromQuery || userIdFromSession;
      
      // Kullanıcı sadece kendi adına gönderi paylaşabilir
      if (postData.userId !== effectiveUserId) {
        return res.status(403).json({ message: "Başka bir kullanıcı adına gönderi paylaşamazsınız" });
      }
      
      // Base64 görsel işleme
      if (postData.imageUrl && postData.imageUrl.startsWith('data:image')) {
        try {
          console.log("Base64 resim algılandı, işleniyor...");
          // Şu anda görsel doğrudan imageUrl'de saklanıyor (production'da URL olarak saklanacak)
        } catch (err) {
          console.error("Görsel işlenirken hata:", err);
          return res.status(400).json({ message: "Görsel işlenirken bir hata oluştu" });
        }
      }
      
      // Gönderiyi oluştur
      const post = await storage.createPost(postData);
      
      // WebSocket mesajında kullanıcı bilgilerini ekle
      const postWithUser = {
        ...post,
        user: req.user
      };
      
      // WebSocket ile bildirim gönder (kullanıcı bilgisi dahil)
      (wss as any).broadcast({ 
        type: 'post_created', 
        payload: postWithUser 
      });
      
      res.status(201).json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Geçersiz gönderi verileri", errors: error.errors });
      }
      console.error("Gönderi oluşturma hatası:", error);
      res.status(500).json({ message: "Gönderi oluşturulurken bir hata oluştu" });
    }
  });
  
  app.patch("/api/posts/:id", async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Oturum açmanız gerekiyor" });
      }
      
      const postId = parseInt(req.params.id);
      if (isNaN(postId)) {
        return res.status(400).json({ message: "Geçersiz gönderi ID" });
      }
      
      const post = await storage.getPost(postId);
      if (!post) {
        return res.status(404).json({ message: "Gönderi bulunamadı" });
      }
      
      // Sadece gönderi sahibi düzenleyebilir
      if (post.userId !== req.user.id) {
        return res.status(403).json({ message: "Bu gönderiyi düzenleme yetkiniz yok" });
      }
      
      const updatedPost = await storage.updatePost(postId, req.body);
      
      // WebSocket ile bildirim gönder
      (wss as any).broadcast({ 
        type: 'post_updated', 
        payload: updatedPost 
      });
      
      res.json(updatedPost);
    } catch (error) {
      console.error("Gönderi güncelleme hatası:", error);
      res.status(500).json({ message: "Gönderi güncellenirken bir hata oluştu" });
    }
  });
  
  app.delete("/api/posts/:id", async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Oturum açmanız gerekiyor" });
      }
      
      const postId = parseInt(req.params.id);
      if (isNaN(postId)) {
        return res.status(400).json({ message: "Geçersiz gönderi ID" });
      }
      
      const post = await storage.getPost(postId);
      if (!post) {
        return res.status(404).json({ message: "Gönderi bulunamadı" });
      }
      
      // Sadece gönderi sahibi silebilir
      if (post.userId !== req.user.id) {
        return res.status(403).json({ message: "Bu gönderiyi silme yetkiniz yok" });
      }
      
      await storage.deletePost(postId);
      
      // WebSocket ile bildirim gönder
      (wss as any).broadcast({ 
        type: 'post_deleted', 
        payload: { id: postId } 
      });
      
      res.status(200).json({ success: true, message: "Gönderi başarıyla silindi" });
    } catch (error) {
      console.error("Gönderi silme hatası:", error);
      res.status(500).json({ message: "Gönderi silinirken bir hata oluştu" });
    }
  });
  
  // Sosyal Medya: Yorumlar (Comments)
  app.get("/api/comments/:postId", async (req: Request, res: Response) => {
    try {
      const postId = parseInt(req.params.postId);
      if (isNaN(postId)) {
        return res.status(400).json({ message: "Geçersiz gönderi ID" });
      }
      
      const comments = await storage.getComments(postId);
      
      // Yorum yazarlarının bilgilerini ekle
      const commentsWithUsers = await Promise.all(comments.map(async (comment) => {
        const user = await storage.getUser(comment.userId);
        return {
          ...comment,
          user: user ? {
            id: user.id,
            username: user.username,
            displayName: user.displayName,
            avatarUrl: user.avatarUrl
          } : null
        };
      }));
      
      res.json(commentsWithUsers || []);
    } catch (error) {
      console.error("Yorumları getirme hatası:", error);
      res.status(500).json({ message: "Yorumlar alınırken bir hata oluştu" });
    }
  });
  
  app.post("/api/comments", async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Oturum açmanız gerekiyor" });
      }
      
      const commentData = insertCommentSchema.parse(req.body);
      
      // Kullanıcı sadece kendi adına yorum yapabilir
      if (commentData.userId !== req.user.id) {
        return res.status(403).json({ message: "Başka bir kullanıcı adına yorum yapamazsınız" });
      }
      
      // Gönderi var mı kontrol et
      const post = await storage.getPost(commentData.postId);
      if (!post) {
        return res.status(404).json({ message: "Yorum yapılacak gönderi bulunamadı" });
      }
      
      const comment = await storage.createComment(commentData);
      
      // WebSocket ile bildirim gönder
      (wss as any).broadcast({ 
        type: 'comment_created', 
        payload: { comment, postId: commentData.postId } 
      });
      
      res.status(201).json(comment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Geçersiz yorum verileri", errors: error.errors });
      }
      console.error("Yorum oluşturma hatası:", error);
      res.status(500).json({ message: "Yorum oluşturulurken bir hata oluştu" });
    }
  });
  
  app.delete("/api/comments/:id", async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Oturum açmanız gerekiyor" });
      }
      
      const commentId = parseInt(req.params.id);
      if (isNaN(commentId)) {
        return res.status(400).json({ message: "Geçersiz yorum ID" });
      }
      
      // Yorum bilgilerini getir
      const comments = await storage.getComments(commentId);
      if (!comments || comments.length === 0) {
        return res.status(404).json({ message: "Yorum bulunamadı" });
      }
      
      const comment = comments[0];
      
      // Sadece yorum sahibi silebilir
      if (comment.userId !== req.user.id) {
        return res.status(403).json({ message: "Bu yorumu silme yetkiniz yok" });
      }
      
      const postId = comment.postId;
      
      // Yorumu sil
      await storage.deleteComment(commentId);
      
      // WebSocket ile bildirim gönder
      (wss as any).broadcast({ 
        type: 'comment_deleted', 
        payload: { id: commentId, postId } 
      });
      
      res.status(200).json({ success: true, message: "Yorum başarıyla silindi" });
    } catch (error) {
      console.error("Yorum silme hatası:", error);
      res.status(500).json({ message: "Yorum silinirken bir hata oluştu" });
    }
  });
  
  // Sosyal Medya: Takip İşlemleri (Follow)
  app.get("/api/followers/:userId", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Geçersiz kullanıcı ID" });
      }
      
      const followers = await storage.getFollowers(userId);
      
      res.json(followers || []);
    } catch (error) {
      console.error("Takipçileri getirme hatası:", error);
      res.status(500).json({ message: "Takipçiler alınırken bir hata oluştu" });
    }
  });
  
  app.get("/api/following/:userId", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Geçersiz kullanıcı ID" });
      }
      
      const following = await storage.getFollowing(userId);
      
      res.json(following || []);
    } catch (error) {
      console.error("Takip edilenleri getirme hatası:", error);
      res.status(500).json({ message: "Takip edilenler alınırken bir hata oluştu" });
    }
  });
  
  app.post("/api/follow", async (req: Request, res: Response) => {
    try {
      const { followerId, followedId } = req.body;
      
      console.log('Follow isteği:', { followerId, followedId });
      
      if (!followerId || !followedId) {
        return res.status(400).json({ message: "Eksik parametreler" });
      }
      
      // Kendini takip edemez
      if (followerId === followedId) {
        return res.status(400).json({ message: "Kendinizi takip edemezsiniz" });
      }
      
      // Takip edilecek kullanıcı var mı kontrol et
      const followedUser = await storage.getUser(followedId);
      if (!followedUser) {
        return res.status(404).json({ message: "Takip edilecek kullanıcı bulunamadı" });
      }
      
      // Mevcut takip durumunu kontrol et (Drizzle + raw SQL fallback)
      let existingFollow: any = null;
      try {
        existingFollow = await db.query.follows.findFirst({
          where: and(
            eq(follows.followerId, followerId),
            eq(follows.followedId, followedId)
          )
        });
      } catch (drizzleCheckError) {
        console.warn('Drizzle follow check failed, falling back to raw SQL:', drizzleCheckError);
        try {
          const row = sqlite.prepare('SELECT id FROM follows WHERE follower_id = ? AND followed_id = ? LIMIT 1').get(followerId, followedId);
          existingFollow = row || null;
        } catch (rawCheckError) {
          console.error('Raw SQL follow check also failed:', rawCheckError);
        }
      }
      
      if (existingFollow) {
        // Takip kaldır (Drizzle + raw SQL fallback)
        try {
          await db.delete(follows)
            .where(and(
              eq(follows.followerId, followerId),
              eq(follows.followedId, followedId)
            ));
        } catch (drizzleDeleteError) {
          console.warn('Drizzle unfollow delete failed, falling back to raw SQL:', drizzleDeleteError);
          try {
            sqlite.prepare('DELETE FROM follows WHERE follower_id = ? AND followed_id = ?').run(followerId, followedId);
          } catch (rawDeleteError) {
            console.error('Raw SQL unfollow delete also failed:', rawDeleteError);
          }
        }
        
        console.log(`Takip kaldırıldı: ${followerId} -> ${followedId}`);
        res.json({ following: false, message: "Takip bırakıldı" });
      } else {
        // Takip et (Drizzle + raw SQL fallback)
        let follow: any = null;
        try {
          follow = await storage.followUser(followerId, followedId);
        } catch (drizzleInsertError) {
          console.warn('Drizzle follow insert failed, falling back to raw SQL:', drizzleInsertError);
          try {
            const result = sqlite.prepare('INSERT INTO follows (follower_id, followed_id, created_at) VALUES (?, ?, strftime(\'%s\',\'now\')*1000)').run(followerId, followedId);
            follow = { id: result.lastInsertRowid, followerId, followedId };
          } catch (rawInsertError) {
            console.error('Raw SQL follow insert also failed:', rawInsertError);
            throw rawInsertError;
          }
        }
        
        // Takip edilen kullanıcıya bildirim oluştur (hata izolesi)
        const followerUser = await storage.getUser(followerId);
        if (followerUser) {
          try {
            const notification = await db.insert(notifications).values({
              userId: followedId,
              fromUserId: followerId,
              type: 'follow',
              entityType: 'user',
              entityId: followerId,
              message: `${followerUser.displayName || followerUser.username} sizi takip etmeye başladı`,
              read: false
            }).returning();

            console.log('✅ Takip bildirimi oluşturuldu:', notification[0]);

            // WebSocket ile bildirim gönder (hata izolesi)
            try {
              (wss as any).broadcast({ 
                type: 'notification_received', 
                payload: { 
                  userId: followedId,
                  notification: notification[0],
                  fromUser: followerUser
                } 
              });
            } catch (broadcastError) {
              console.warn('Bildirim yayını başarısız (kritik değil):', broadcastError);
            }
          } catch (notificationError) {
            console.warn('Bildirim oluşturma başarısız (kritik değil):', notificationError);
          }
        }
        
        console.log(`Takip edildi: ${followerId} -> ${followedId}`);
        res.status(201).json({ following: true, message: "Takip edildi" });
      }
    } catch (error) {
      console.error("Takip etme hatası:", error);
      res.status(500).json({ message: "Takip işlemi sırasında bir hata oluştu" });
    }
  });
  
  app.delete("/api/unfollow/:followedId", async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Oturum açmanız gerekiyor" });
      }
      
      const followerId = req.user.id;
      const followedId = parseInt(req.params.followedId);
      
      if (isNaN(followedId)) {
        return res.status(400).json({ message: "Geçersiz kullanıcı ID" });
      }
      
      await storage.unfollowUser(followerId, followedId);
      
      // WebSocket ile bildirim gönder
      (wss as any).broadcast({ 
        type: 'user_unfollowed', 
        payload: { 
          followerId,
          followedId
        } 
      });
      
      res.status(200).json({ success: true, message: "Takibi bırakma işlemi başarılı" });
    } catch (error) {
      console.error("Takipten çıkma hatası:", error);
      res.status(500).json({ message: "Takibi bırakma işlemi sırasında bir hata oluştu" });
    }
  });
  
  app.get("/api/is-following/:followedId", async (req: Request, res: Response) => {
    try {
      // Query parameter'dan userId al (like diğer endpoint'ler gibi)
      const userIdFromQuery = parseInt(req.query.userId as string);
      
      let followerId: number;
      
      if (userIdFromQuery && !isNaN(userIdFromQuery)) {
        followerId = userIdFromQuery;
      } else if (req.isAuthenticated() && req.user) {
        followerId = req.user.id;
      } else {
        return res.status(401).json({ message: "Oturum açmanız gerekiyor" });
      }
      
      const followedId = parseInt(req.params.followedId);
      
      if (isNaN(followedId)) {
        return res.status(400).json({ message: "Geçersiz kullanıcı ID" });
      }
      
      const isFollowing = await storage.isFollowing(followerId, followedId);
      
      res.json({ isFollowing });
    } catch (error) {
      console.error("Takip durumu kontrolü hatası:", error);
      res.status(500).json({ message: "Takip durumu kontrol edilirken bir hata oluştu" });
    }
  });
  
  // Sosyal Medya: Beğeni İşlemleri (Like)
  app.post("/api/like", async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Oturum açmanız gerekiyor" });
      }
      
      const { contentType, contentId } = req.body;
      const userId = req.user.id;
      
      // İçerik türü ve ID'si kontrol et
      if (!contentType || !contentId) {
        return res.status(400).json({ message: "İçerik türü ve ID'si gerekli" });
      }
      
      // İçeriğin var olduğunu kontrol et
      let contentExists = false;
      
      if (contentType === "post") {
        const post = await storage.getPost(contentId);
        contentExists = !!post;
      } else if (contentType === "comment") {
        const comments = await storage.getComments(contentId);
        contentExists = comments && comments.length > 0;
      }
      
      if (!contentExists) {
        return res.status(404).json({ message: "Beğenilecek içerik bulunamadı" });
      }
      
      const like = await storage.likeContent(userId, contentType, contentId);
      
      // WebSocket ile bildirim gönder
      (wss as any).broadcast({ 
        type: 'content_liked', 
        payload: { 
          userId,
          contentType,
          contentId
        } 
      });
      
      res.status(201).json(like);
    } catch (error) {
      console.error("İçerik beğenme hatası:", error);
      res.status(500).json({ message: "İçerik beğenilirken bir hata oluştu" });
    }
  });
  
  app.delete("/api/unlike", async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Oturum açmanız gerekiyor" });
      }
      
      const { contentType, contentId } = req.body;
      const userId = req.user.id;
      
      // İçerik türü ve ID'si kontrol et
      if (!contentType || !contentId) {
        return res.status(400).json({ message: "İçerik türü ve ID'si gerekli" });
      }
      
      await storage.unlikeContent(userId, contentType, contentId);
      
      // WebSocket ile bildirim gönder
      (wss as any).broadcast({ 
        type: 'content_unliked', 
        payload: { 
          userId,
          contentType,
          contentId
        } 
      });
      
      res.status(200).json({ success: true, message: "Beğeni kaldırıldı" });
    } catch (error) {
      console.error("Beğeni kaldırma hatası:", error);
      res.status(500).json({ message: "Beğeni kaldırılırken bir hata oluştu" });
    }
  });
  
  app.get("/api/is-liked", async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Oturum açmanız gerekiyor" });
      }
      
      const userId = req.user.id;
      const contentType = req.query.contentType as string;
      const contentId = parseInt(req.query.contentId as string);
      
      if (!contentType || isNaN(contentId)) {
        return res.status(400).json({ message: "Geçerli içerik türü ve ID'si gerekli" });
      }
      
      const isLiked = await storage.isLiked(userId, contentType, contentId);
      
      res.json({ isLiked });
    } catch (error) {
      console.error("Beğeni durumu kontrolü hatası:", error);
      res.status(500).json({ message: "Beğeni durumu kontrol edilirken bir hata oluştu" });
    }
  });
  
  // Sosyal Medya: Öne Çıkan Kullanıcılar
  app.get("/api/users/featured", async (req: Request, res: Response) => {
    try {
      // Varsayılan olarak en aktif 10 kullanıcıyı getir
      const limit = parseInt(req.query.limit as string) || 10;
      
      // Aktif kullanıcı sayısı az olabilir, bu yüzden tüm kullanıcıları getirelim
      // Kullanıcıları ID'sine göre getir
      let featuredUsers = [];
      const allUsers = await db.select().from(users).limit(limit);
      
      // Kullanıcıların takipçi ve kart sayılarını ekle
      const usersWithStats = await Promise.all(allUsers.map(async (user) => {
        // Her kullanıcı için bazı istatistikler ekleyebiliriz
        // Örneğin: kart sayısı, takipçi sayısı, vb.
        const followers = await storage.getFollowers(user.id);
        const flashcards = await storage.getFlashcards(user.id);
        
        // Parola gibi hassas bilgileri çıkar
        const { password, verificationToken, verificationTokenExpires, ...safeUser } = user;
        
        return {
          ...safeUser,
          followerCount: followers.length,
          flashcardCount: flashcards.length
        };
      }));
      
      res.json(usersWithStats);
    } catch (error) {
      console.error("Öne çıkan kullanıcıları getirme hatası:", error);
      res.status(500).json({ message: "Kullanıcılar getirilirken bir hata oluştu" });
    }
  });
  
  // Sosyal Medya: Halka Açık Notlar
  app.get("/api/notes/public", async (req: Request, res: Response) => {
    try {
      const publicNotes = await storage.getPublicNotes();
      
      // Not yazarlarının bilgilerini getir
      const notesWithUsers = await Promise.all(publicNotes.map(async (note) => {
        const user = await storage.getUser(note.userId);
        return {
          ...note,
          user: user ? {
            id: user.id,
            username: user.username,
            displayName: user.displayName,
            avatarUrl: user.avatarUrl
          } : null
        };
      }));
      
      res.json(notesWithUsers);
    } catch (error) {
      console.error("Halka açık notları getirme hatası:", error);
      res.status(500).json({ message: "Notlar getirilirken bir hata oluştu" });
    }
  });

  // Shared Topics: Create a shared topic
  app.post("/api/shared-topics", async (req: Request, res: Response) => {
    try {
      const { topicId: rawTopicId, title, description, cardCount, includeSubtopics, imageUrl, userId: rawUserId } = req.body;
      const topicId = typeof rawTopicId === 'string' ? parseInt(rawTopicId, 10) : rawTopicId;
      const userId = typeof rawUserId === 'string' ? parseInt(rawUserId, 10) : rawUserId;
      
      if (!topicId || !title || !description || !userId) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      // Verify topic exists and belongs to user
      const topic = await storage.getTopic(topicId);
      if (!topic || topic.userId !== userId) {
        return res.status(404).json({ message: "Topic not found or access denied" });
      }

      // Idempotency: If a shared topic already exists for this user+topic, return/activate it instead of failing
      const existingShared = await db
        .select()
        .from(sharedTopics)
        .where(and(eq(sharedTopics.userId, userId), eq(sharedTopics.topicId, topicId)))
        .limit(1);

      if (existingShared.length > 0) {
        const current = existingShared[0] as any;
        if (current.isActive) {
          return res.json(current);
        }
        const reactivated = await db
          .update(sharedTopics)
          .set({ isActive: true, updatedAt: new Date() })
          .where(eq(sharedTopics.id, current.id))
          .returning();
        return res.json(reactivated[0]);
      }

      let createdSharedTopic: any | null = null;
      try {
        // Create shared topic
        const sharedTopic = await db.insert(sharedTopics).values({
          userId,
          topicId,
          title,
          description,
          cardCount: cardCount || null,
          includeSubtopics: includeSubtopics !== false,
          imageUrl: imageUrl || null
        }).returning();
        createdSharedTopic = sharedTopic[0];
      } catch (e) {
        // If insert fails (e.g., duplicate), return existing record instead of 500
        const existing = await db
          .select()
          .from(sharedTopics)
          .where(and(eq(sharedTopics.userId, userId), eq(sharedTopics.topicId, topicId)))
          .limit(1);
        if (existing.length > 0) {
          return res.json(existing[0] as any);
        }
        throw e;
      }

      // Create a post for this shared topic (best-effort; don't fail sharing if post creation fails)
      try {
        await storage.createPost({
          userId,
          type: "topic_share",
          title: "Konu Paylaşımı",
          content: `"${title}" konusunu paylaşıyorum! 📚`
        });
      } catch (postError) {
        console.warn('Post creation failed, continuing share:', postError);
      }

      // WebSocket broadcast for real-time updates (guarded)
      if (wss && typeof (wss as any).broadcast === 'function') {
        (wss as any).broadcast({ 
          type: 'shared_topic_created', 
          payload: { 
            sharedTopic: createdSharedTopic,
            forceRefresh: true 
          } 
        });
      }

      res.json(createdSharedTopic);
    } catch (error) {
      console.error("Share topic error:", error);
      res.status(500).json({ message: "Failed to share topic" });
    }
  });

  // Shared Topics: Get all shared topics
  app.get("/api/shared-topics", async (req: Request, res: Response) => {
    try {
      const requestedUserId = req.query.userId ? parseInt(req.query.userId as string) : null;
      
      let query = `
        SELECT 
          st.id,
          st.title,
          st.description,
          st.card_count          AS "cardCount",         -- legacy stored count (may be null/0)
          st.topic_id            AS "topicId",           -- needed to compute real count
          st.include_subtopics   AS "includeSubtopics",  -- compute with/without subtopics
          st.image_url           AS "imageUrl",
          st.likes               AS "likeCount",
          st.saves               AS "saveCount",
          st.study_count         AS "studyCount",
          st.download_count      AS "downloadCount",
          st.created_at          AS "createdAt",
          t.name                 AS "topicName",
          t.color                AS "topicColor",
          u.id                   AS "userId",
          u.username,
          u.display_name         AS "displayName",
          u.avatar_url           AS "avatarUrl"
        FROM shared_topics st
        INNER JOIN topics t ON st.topic_id = t.id
        INNER JOIN users u ON st.user_id = u.id
        WHERE st.is_active = true
      `;
      
      if (requestedUserId) {
        console.log(`🔍 SHARED TOPICS API - Sadece ${requestedUserId} kullanıcısının paylaşımları getiriliyor (Profile sayfası)`);
        query += ` AND st.user_id = ${requestedUserId}`;
      } else {
        console.log('🔍 SHARED TOPICS API - Tüm kullanıcılardan paylaşımlar getiriliyor (Keşfet sayfası)');
      }
      
      query += ` ORDER BY st.created_at DESC`;

      const result = sqlite.prepare(query).all();

      // DEBUG: Raw result'a baxaq
      console.log('🔍 RAW SQL RESULT - First topic row:', result[0]);

      // Compute REAL card count per shared topic without changing other systems
      const sharedTopicsWithUsers = await Promise.all(result.map(async (row: any) => {
        let realCardCount = row.cardCount || 0;
        try {
          // Treat NULL as true to include subtopics by default; only 0 means false
          const includeChildren = row.includeSubtopics === 0 ? false : true;
          // Use existing storage to count cards for the topic (optionally including subtopics)
          const cards = await storage.getFlashcardsByTopic(row.topicId, includeChildren);
          realCardCount = Array.isArray(cards) ? cards.length : 0;
        } catch (e) {
          // Fall back silently to legacy value if any issue occurs
          realCardCount = row.cardCount || 0;
        }

        console.log(`🔍 TOPIC ${row.id} - computed cardCount: ${realCardCount}`);
        return {
          id: row.id,
          title: row.title,
          description: row.description,
          cardCount: realCardCount,
          imageUrl: row.imageUrl,
          likeCount: row.likeCount,
          saveCount: row.saveCount,
          studyCount: row.studyCount,
          downloadCount: row.downloadCount,
          createdAt: row.createdAt,
          topicName: row.topicName,
          topicColor: row.topicColor,
          user: {
            id: row.userId,
            username: row.username,
            displayName: row.displayName,
            avatarUrl: row.avatarUrl
          }
        };
      }));

      console.log(`📊 SHARED TOPICS SONUÇ: ${sharedTopicsWithUsers.length} paylaşım bulundu`);
      sharedTopicsWithUsers.forEach(topic => {
        console.log(`   - ${topic.title} (${topic.user.username}) - ID: ${topic.id} - Likes: ${topic.likeCount} - Studies: ${topic.studyCount}`);
      });

      res.json(sharedTopicsWithUsers);
    } catch (error) {
      console.error("Get shared topics error:", error);
      res.status(500).json({ message: "Failed to get shared topics" });
    }
  });

  // Shared Topics: Get user's shared topics (with real-time counts from like/save tables)
  app.get("/api/my-shared-topics", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.query.userId as string);
      
      if (!userId) {
        return res.status(401).json({ message: "User authentication required" });
      }

      const rows = sqlite.prepare(
        `SELECT 
            st.id,
            st.title,
            st.description,
            st.card_count   AS cardCount,
            st.image_url    AS imageUrl,
            /* compute real-time counts from junction tables */
            (SELECT COUNT(*) FROM shared_topic_likes l WHERE l.shared_topic_id = st.id) AS likeCount,
            (SELECT COUNT(*) FROM shared_topic_saves s WHERE s.shared_topic_id = st.id) AS saveCount,
            (SELECT COUNT(*) FROM shared_topic_studies ss WHERE ss.shared_topic_id = st.id) AS studyCount,
            CASE 
              WHEN st.created_at IS NULL THEN (strftime('%s','now')*1000)
              WHEN st.created_at < 1000000000000 THEN st.created_at * 1000
              ELSE st.created_at
            END            AS createdAt,
            t.name          AS topicName,
            t.color         AS topicColor
         FROM shared_topics st
         INNER JOIN topics t ON st.topic_id = t.id
         WHERE st.user_id = ? AND st.is_active = 1
         ORDER BY st.created_at DESC`
      ).all(userId);

      res.json(rows);
    } catch (error) {
      console.error("Get user shared topics error:", error);
      res.status(500).json({ message: "Failed to get user shared topics" });
    }
  });

  // Shared Topics: Delete a shared topic
  app.delete("/api/shared-topics/:id", async (req: Request, res: Response) => {
    try {
      const sharedTopicId = parseInt(req.params.id);
      const userId = parseInt(req.query.userId as string);
      
      if (!userId) {
        return res.status(401).json({ message: "User authentication required" });
      }

      // Check if shared topic exists and belongs to user
      const existingTopic = await db
        .select()
        .from(sharedTopics)
        .where(eq(sharedTopics.id, sharedTopicId))
        .limit(1);

      if (existingTopic.length === 0) {
        return res.status(404).json({ message: "Shared topic not found" });
      }

      if (existingTopic[0].userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Delete the shared topic
      await db
        .update(sharedTopics)
        .set({ isActive: false })
        .where(eq(sharedTopics.id, sharedTopicId));

      // WebSocket broadcast for real-time updates
      (wss as any).broadcast({ 
        type: 'shared_topic_deleted', 
        payload: { 
          sharedTopicId,
          forceRefresh: true 
        } 
      });

      res.json({ message: "Shared topic deleted successfully" });
    } catch (error) {
      console.error("Delete shared topic error:", error);
      res.status(500).json({ message: "Failed to delete shared topic" });
    }
  });

  // Shared Topics: Get flashcards for a shared topic (for study mode)
  app.get("/api/shared-topics/:id/flashcards", async (req: Request, res: Response) => {
    try {
      const sharedTopicId = parseInt(req.params.id);
      
      if (isNaN(sharedTopicId)) {
        console.log(`❌ Invalid shared topic ID: ${req.params.id}`);
        return res.status(400).json({ message: "Invalid shared topic ID" });
      }

      console.log(`🔍 Looking for shared topic with ID: ${sharedTopicId}`);

      // Get shared topic info
      const sharedTopic = await db
        .select()
        .from(sharedTopics)
        .where(and(eq(sharedTopics.id, sharedTopicId), eq(sharedTopics.isActive, true)))
        .limit(1);

      if (sharedTopic.length === 0) {
        console.log(`❌ Shared topic not found: ${sharedTopicId}`);
        return res.status(404).json({ message: "Shared topic not found" });
      }

      const topic = sharedTopic[0];
      console.log(`✅ Found shared topic: ${topic.title} (topicId: ${topic.topicId})`);
      
      // Get flashcards directly using topic ID
      const flashcards = await storage.getFlashcardsByTopic(
        topic.topicId, 
        topic.includeSubtopics || true
      );

      // Apply card count limit if specified
      let limitedFlashcards = flashcards;
      if (topic.cardCount && topic.cardCount > 0) {
        limitedFlashcards = flashcards.slice(0, topic.cardCount);
      }

      console.log(`📊 SHARED TOPIC API: ${limitedFlashcards.length} kart döndürülüyor (topic: ${topic.topicId})`);
      
      res.json(limitedFlashcards);
    } catch (error) {
      console.error("Get shared topic flashcards error:", error);
      res.status(500).json({ message: "Failed to get shared topic flashcards" });
    }
  });

  // Shared Topics: Update a shared topic
  app.put("/api/shared-topics/:id", async (req: Request, res: Response) => {
    try {
      const sharedTopicId = parseInt(req.params.id);
      const { title, description, imageUrl } = req.body;
      
      if (isNaN(sharedTopicId)) {
        return res.status(400).json({ message: "Invalid shared topic ID" });
      }

      // Check if shared topic exists
      const existingTopic = await db
        .select()
        .from(sharedTopics)
        .where(eq(sharedTopics.id, sharedTopicId))
        .limit(1);

      if (existingTopic.length === 0) {
        return res.status(404).json({ message: "Shared topic not found" });
      }

      // Update the shared topic
      const updatedTopic = await db
        .update(sharedTopics)
        .set({ 
          title: title || existingTopic[0].title,
          description: description || existingTopic[0].description,
          imageUrl: imageUrl || existingTopic[0].imageUrl
        })
        .where(eq(sharedTopics.id, sharedTopicId))
        .returning();

      // WebSocket broadcast for real-time updates
      (wss as any).broadcast({ 
        type: 'shared_topic_updated', 
        payload: { 
          sharedTopic: updatedTopic[0],
          forceRefresh: true 
        } 
      });

      res.json({ message: "Shared topic updated successfully" });
    } catch (error) {
      console.error("Update shared topic error:", error);
      res.status(500).json({ message: "Failed to update shared topic" });
    }
  });

// Like endpoint - basit ve çalışan versiyonu
app.post('/api/shared-topics/:id/like', async (req, res) => {
  try {
    // Normalize shared topic id (handle values like "shared-24")
    let rawId = req.params.id as string;
    if (typeof rawId === 'string' && rawId.startsWith('shared-')) {
      rawId = rawId.replace('shared-', '');
    }
    const topicId = parseInt(rawId);
    const { userId } = req.body;
    
    console.log('Like isteği:', { topicId, userId, topicIdType: typeof topicId });
    console.log('Raw params:', req.params);
    
    if (!userId || !topicId || Number.isNaN(topicId)) {
      return res.status(400).json({ error: 'Eksik veriler' });
    }

    // Mevcut beğeniyi kontrol et (better-sqlite3)
    const likeCheckStmt = sqlite.prepare(
      'SELECT id FROM shared_topic_likes WHERE user_id = ? AND shared_topic_id = ? LIMIT 1'
    );
    const likeRow: any = likeCheckStmt.get(userId, topicId);
    const hasLike = !!likeRow;
    console.log('Mevcut beğeni:', hasLike);

    if (hasLike) {
      // Beğeniyi kaldır
      sqlite.prepare('DELETE FROM shared_topic_likes WHERE user_id = ? AND shared_topic_id = ?')
        .run(userId, topicId);
      
      // Sayıyı azalt (GREATEST yerine CASE istifadə et)
      sqlite.prepare('UPDATE shared_topics SET likes = CASE WHEN likes - 1 < 0 THEN 0 ELSE likes - 1 END WHERE id = ?')
        .run(topicId);
      
      console.log('Beğeni kaldırıldı');
      
      // WebSocket broadcast for like removal + force cache refresh
      if (wss && typeof (wss as any).broadcast === 'function') {
        (wss as any).broadcast({ 
          type: 'like_update', 
          payload: { 
            topicId: topicId,
            action: 'removed',
            userId: userId,
            forceRefresh: true
          } 
        });
      }
      
      return res.json({ liked: false });
    } else {
      // Beğeni ekle
      sqlite.prepare('INSERT INTO shared_topic_likes (user_id, shared_topic_id) VALUES (?, ?)')
        .run(userId, topicId);
      
      // Sayıyı artır
      sqlite.prepare('UPDATE shared_topics SET likes = likes + 1 WHERE id = ?')
        .run(topicId);
      
      // Try to create notification (don't let this fail the main operation)
      try {
        const sharedTopicRow: any = sqlite.prepare(
          'SELECT st.user_id as owner_id, st.title, liker.username as liker_username FROM shared_topics st JOIN users liker ON liker.id = ? WHERE st.id = ? LIMIT 1'
        ).get(userId, topicId);
        
        if (sharedTopicRow) {
          const row = sharedTopicRow;
          const ownerId = row.owner_id;
          const topicTitle = row.title;
          const likerUsername = row.liker_username;
          
          // Only create notification if it's not the owner liking their own content
          if (ownerId !== userId) {
            // Create notification  
            const notificationMessage = `${likerUsername} "${topicTitle}" konunuzu beğendi`;
            
            console.log('🔍 NOTIFICATION DEBUG:', {
              ownerId, userId, topicId,
              ownerIdType: typeof ownerId,
              userIdType: typeof userId,
              topicIdType: typeof topicId,
              likerUsername, topicTitle
            });
            
            await db.insert(notifications).values({
              userId: ownerId,
              fromUserId: userId,
              type: 'like' as const,
              entityType: 'shared_topic' as const, 
              entityId: topicId,
              message: notificationMessage,
              read: false
            });
            
            // WebSocket broadcast for real-time notification
            if (wss && typeof (wss as any).broadcast === 'function') {
              (wss as any).broadcast({ 
                type: 'notification_received', 
                payload: { 
                  userId: ownerId,
                  message: `${likerUsername} "${topicTitle}" konunuzu beğendi`,
                  type: 'like'
                } 
              });
            }
          }
        }
      } catch (notificationError) {
        console.log('Bildirim oluşturulamadı (kritik değil):', notificationError);
      }
      
      console.log('Beğeni eklendi');
      
      // WebSocket broadcast for like addition
      if (wss && typeof (wss as any).broadcast === 'function') {
        (wss as any).broadcast({ 
          type: 'like_update', 
          payload: { 
            topicId: topicId,
            action: 'added',
            userId: userId
          } 
        });
      }
      
      return res.json({ liked: true });
    }
  } catch (error) {
    console.error('Like hatası:', error);
    return res.status(500).json({ error: 'Beğeni işlemi başarısız' });
  }
});

// Save endpoint - basit ve çalışan versiyonu
app.post('/api/shared-topics/:id/save', async (req, res) => {
  try {
    // Normalize shared topic id (handle values like "shared-24")
    let rawId = req.params.id as string;
    if (typeof rawId === 'string' && rawId.startsWith('shared-')) {
      rawId = rawId.replace('shared-', '');
    }
    const topicId = parseInt(rawId);
    const { userId } = req.body;
    
    console.log('Save isteği:', { topicId, userId });
    
    if (!userId || !topicId || Number.isNaN(topicId)) {
      return res.status(400).json({ error: 'Eksik veriler' });
    }

    // Mevcut kayıtı kontrol et (better-sqlite3)
    const saveCheckStmt = sqlite.prepare(
      'SELECT id FROM shared_topic_saves WHERE user_id = ? AND shared_topic_id = ? LIMIT 1'
    );
    const saveRow: any = saveCheckStmt.get(userId, topicId);
    const hasSave = !!saveRow;
    console.log('Mevcut kayıt:', hasSave);

    if (hasSave) {
      // Kayıtı kaldır
      sqlite.prepare('DELETE FROM shared_topic_saves WHERE user_id = ? AND shared_topic_id = ?')
        .run(userId, topicId);
      
      // Sayıyı azalt (GREATEST yerine CASE)
      sqlite.prepare('UPDATE shared_topics SET saves = CASE WHEN saves - 1 < 0 THEN 0 ELSE saves - 1 END WHERE id = ?')
        .run(topicId);
      
      console.log('Kayıt kaldırıldı');
      
      // WebSocket broadcast for save removal
      if (wss && typeof (wss as any).broadcast === 'function') {
        (wss as any).broadcast({ 
          type: 'save_update', 
          payload: { 
            topicId: topicId,
            action: 'removed',
            userId: userId
          } 
        });
      }
      
      return res.json({ saved: false });
    } else {
      // Kayıt ekle
      sqlite.prepare('INSERT INTO shared_topic_saves (user_id, shared_topic_id) VALUES (?, ?)')
        .run(userId, topicId);
      
      // Sayıyı artır
      sqlite.prepare('UPDATE shared_topics SET saves = saves + 1 WHERE id = ?')
        .run(topicId);
      
      // Try to create notification (don't let this fail the main operation)
      try {
        const sharedTopicSaveRow: any = sqlite.prepare(
          'SELECT st.user_id as owner_id, st.title, saver.username as saver_username FROM shared_topics st JOIN users saver ON saver.id = ? WHERE st.id = ? LIMIT 1'
        ).get(userId, topicId);
        
        if (sharedTopicSaveRow) {
          const row = sharedTopicSaveRow;
          const ownerId = row.owner_id;
          const topicTitle = row.title;
          const saverUsername = row.saver_username;
          
          // Only create notification if it's not the owner saving their own content
          if (ownerId !== userId) {
            // Create notification
            const notificationMessage = `${saverUsername} "${topicTitle}" konunuzu kaydetti`;
            await db.insert(notifications).values({
              userId: ownerId,
              fromUserId: userId,
              type: 'save' as const,
              entityType: 'shared_topic' as const,
              entityId: topicId,
              message: notificationMessage,
              read: false
            });
            
            // WebSocket broadcast for real-time notification
            if (wss && typeof (wss as any).broadcast === 'function') {
              (wss as any).broadcast({ 
                type: 'notification_received', 
                payload: { 
                  userId: ownerId,
                  message: `${saverUsername} "${topicTitle}" konunuzu kaydetti`,
                  type: 'save'
                } 
              });
            }
          }
        }
      } catch (notificationError) {
        console.log('Bildirim oluşturulamadı (kritik değil):', notificationError);
      }
      
      console.log('Kayıt eklendi');
      
      // WebSocket broadcast for save addition
      if (wss && typeof (wss as any).broadcast === 'function') {
        (wss as any).broadcast({ 
          type: 'save_update', 
          payload: { 
            topicId: topicId,
            action: 'added',
            userId: userId
          } 
        });
      }
      
      return res.json({ saved: true });
    }
  } catch (error) {
    console.error('Save hatası:', error);
    return res.status(500).json({ error: 'Kayıt işlemi başarısız' });
  }
});

  app.post('/api/shared-topics/:id/view', async (req, res) => {
  try {
    // Normalize id like "shared-24"
    let rawId = req.params.id as string;
    if (typeof rawId === 'string' && rawId.startsWith('shared-')) {
      rawId = rawId.replace('shared-', '');
    }
    const sharedTopicId = parseInt(rawId);
    const userId = parseInt(req.body.userId);
    if (isNaN(sharedTopicId)) {
      return res.status(400).json({ error: 'Invalid shared topic ID' });
    }
    if (!userId) {
      return res.status(401).json({ error: 'User authentication required' });
    }

    // Ensure views table exists (safety)
    sqlite.prepare(`CREATE TABLE IF NOT EXISTS shared_topic_views (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      shared_topic_id INTEGER NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s','now')*1000)
    )`).run();

    // Unique view per user
    const row: any = sqlite.prepare(
      'SELECT id FROM shared_topic_views WHERE user_id = ? AND shared_topic_id = ? LIMIT 1'
    ).get(userId, sharedTopicId);

    if (!row) {
      sqlite.prepare('INSERT INTO shared_topic_views (user_id, shared_topic_id) VALUES (?, ?)').run(userId, sharedTopicId);
      sqlite.prepare('UPDATE shared_topics SET views = COALESCE(views,0) + 1 WHERE id = ?').run(sharedTopicId);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('View error:', error);
    res.status(500).json({ error: 'Failed to record view' });
  }
});

// Study tracking endpoint - when user starts studying a shared topic
  app.post('/api/shared-topics/:id/study', async (req, res) => {
  try {
    const sharedTopicId = parseInt(req.params.id);
    const userId = parseInt(req.body.userId);
    
    if (!userId) {
      return res.status(401).json({ error: 'User authentication required' });
    }
    
    console.log(`📚 STUDY TRACKING: User ${userId} started studying shared topic ${sharedTopicId}`);
    
    // Ensure studies table exists (safety)
    sqlite.prepare(`CREATE TABLE IF NOT EXISTS shared_topic_studies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      shared_topic_id INTEGER NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s','now')*1000)
    )`).run();

    // Add study record for each session (allowing multiple studies by same user)
    sqlite.prepare('INSERT INTO shared_topic_studies (user_id, shared_topic_id) VALUES (?, ?)')
      .run(userId, sharedTopicId);

    // Increase study count (support both study_count and studies for backward DBs)
    const cols: any[] = sqlite.prepare("PRAGMA table_info(shared_topics)").all();
    const hasStudyCount = cols.some((c: any) => c.name === 'study_count');
    const hasStudies = cols.some((c: any) => c.name === 'studies');
    if (hasStudyCount) {
      sqlite.prepare('UPDATE shared_topics SET study_count = COALESCE(study_count,0) + 1 WHERE id = ?').run(sharedTopicId);
    } else if (hasStudies) {
      sqlite.prepare('UPDATE shared_topics SET studies = COALESCE(studies,0) + 1 WHERE id = ?').run(sharedTopicId);
    }
    
    console.log(`✅ STUDY TRACKING: Study count increased for shared topic ${sharedTopicId} (user ${userId})`);
    
    // WebSocket broadcast for real-time study count update
    if (wss && typeof (wss as any).broadcast === 'function') {
      (wss as any).broadcast({ 
        type: 'study_update', 
        payload: { 
          topicId: sharedTopicId,
          action: 'studied',
          userId: userId
        } 
      });
    }
    
    res.json({ success: true, studied: true });
  } catch (error) {
    console.error('Study tracking error:', error);
    res.status(500).json({ error: 'Failed to track study session' });
  }
});

// Get user's liked topics - UPDATED WITH RAW SQL
app.get('/api/user-likes/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    console.log('Getting liked topics for user:', userId);
    
    const likedTopics = sqlite.prepare(
      `SELECT 
        st.id,
        st.title,
        st.description,
        st.image_url as imageUrl,
        st.topic_id as topicId,
        st.likes,
        st.saves,
        st.views,
        (
          SELECT COUNT(*) 
          FROM flashcards f 
          INNER JOIN topics t ON f.topic_id = t.id 
          WHERE t.id = st.topic_id OR t.parent_id = st.topic_id
        ) as cardCount,
        u.username,
        u.display_name as displayName,
        u.avatar_url as avatarUrl
      FROM shared_topics st
      INNER JOIN shared_topic_likes stl ON st.id = stl.shared_topic_id
      INNER JOIN users u ON st.user_id = u.id
      WHERE stl.user_id = ?
      ORDER BY stl.created_at DESC`
    ).all(userId);
    
    console.log('Found liked topics:', likedTopics.length);
    res.json(likedTopics);
  } catch (error) {
    console.error('User likes hatası:', error);
    res.status(500).json({ error: 'Beğenilen konular getirilemedi' });
  }
});

// Get user's saved topics - UPDATED WITH RAW SQL  
app.get('/api/user-saves/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    console.log('Getting saved topics for user:', userId);
    
    const savedTopics = sqlite.prepare(
      `SELECT 
        st.id,
        st.title,
        st.description,
        st.image_url as imageUrl,
        st.topic_id as topicId,
        st.likes,
        st.saves,
        st.views,
        (
          SELECT COUNT(*) 
          FROM flashcards f 
          INNER JOIN topics t ON f.topic_id = t.id 
          WHERE t.id = st.topic_id OR t.parent_id = st.topic_id
        ) as cardCount,
        u.username,
        u.display_name as displayName,
        u.avatar_url as avatarUrl
      FROM shared_topics st
      INNER JOIN shared_topic_saves sts ON st.id = sts.shared_topic_id
      INNER JOIN users u ON st.user_id = u.id
      WHERE sts.user_id = ?
      ORDER BY sts.created_at DESC`
    ).all(userId);
    
    console.log('Found saved topics:', savedTopics.length);
    res.json(savedTopics);
  } catch (error) {
    console.error('User saves hatası:', error);
    res.status(500).json({ error: 'Kaydedilen konular getirilemedi' });
  }
});

  // Get user's notifications
  app.get('/api/notifications/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    
    const userNotifications = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(50);
    
    res.json(userNotifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Failed to get notifications' });
  }
});

  // Mark notification as read
  app.put('/api/notifications/:id/read', async (req, res) => {
  try {
    const notificationId = parseInt(req.params.id);
    
    await db.update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, notificationId));
    
    res.json({ success: true });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ error: 'Failed to mark as read' });
  }
});

  // Get user's like/save status for shared topics
  app.get('/api/shared-topics/:id/status/:userId', async (req, res) => {
  try {
    const sharedTopicId = parseInt(req.params.id);
    const userId = parseInt(req.params.userId);
    
    const [likeRecord, saveRecord] = await Promise.all([
      db.query.sharedTopicLikes.findFirst({
        where: and(
          eq(sharedTopicLikes.userId, userId),
          eq(sharedTopicLikes.sharedTopicId, sharedTopicId)
        )
      }),
      db.query.sharedTopicSaves.findFirst({
        where: and(
          eq(sharedTopicSaves.userId, userId),
          eq(sharedTopicSaves.sharedTopicId, sharedTopicId)
        )
      })
    ]);
    
    res.json({
      liked: !!likeRecord,
      saved: !!saveRecord
    });
  } catch (error) {
    console.error('Get status error:', error);
    res.status(500).json({ error: 'Failed to get status' });
  }
});

  // Search API endpoints
  app.get('/api/search/topics', async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query || query.trim().length === 0) {
        return res.json([]);
      }

      const searchTerm = `%${query.trim().toLowerCase()}%`;
      
      // Search shared topics by title and description
      const searchResults = sqlite.prepare(
        `SELECT 
          st.id,
          st.title,
          st.description,
          st.image_url as imageUrl,
          st.card_count as cardCount,
          st.likes as likeCount,
          st.saves as saveCount,
          st.views as viewCount,
          st.created_at as createdAt,
          u.id as userId,
          u.username,
          u.display_name as displayName,
          u.avatar_url as avatarUrl,
          (SELECT COUNT(*) FROM shared_topic_studies sts WHERE sts.shared_topic_id = st.id) as studyCount,
          (SELECT color FROM topics t WHERE t.id = st.topic_id) as topicColor
        FROM shared_topics st
        JOIN users u ON st.user_id = u.id
        WHERE (LOWER(st.title) LIKE ? OR LOWER(st.description) LIKE ?)
        ORDER BY st.created_at DESC
        LIMIT 50`
      ).all(searchTerm, searchTerm);

      const topics = searchResults.map((row: any) => ({
        id: row.id,
        title: row.title,
        description: row.description,
        imageUrl: row.imageUrl,
        topicColor: row.topicColor,
        cardCount: row.cardCount,
        likeCount: row.likeCount,
        saveCount: row.saveCount,
        viewCount: row.viewCount,
        studyCount: row.studyCount,
        createdAt: row.createdAt,
        user: {
          id: row.userId,
          username: row.username,
          displayName: row.displayName,
          avatarUrl: row.avatarUrl
        }
      }));

      res.json(topics);
    } catch (error) {
      console.error('Search topics error:', error);
      res.status(500).json({ error: 'Failed to search topics' });
    }
  });

  app.get('/api/search/users', async (req, res) => {
    try {
      const query = req.query.q as string;
      console.log('🔍 USER SEARCH DEBUG: Received query:', query);
      
      if (!query || query.trim().length === 0) {
        return res.json([]);
      }

      const cleanQuery = query.trim().toLowerCase();
      console.log('🔍 USER SEARCH DEBUG: Clean query:', cleanQuery);
      
      // For partial matching, use LIKE with wildcards
      const searchTerm = `%${cleanQuery}%`;
      
      // Also try exact prefix matching for better results
      const prefixTerm = `${cleanQuery}%`;
      
      // Search users by username and display name with priority for prefix matches
      const searchResults = await sqlite.prepare(`
        SELECT 
          u.id,
          u.username,
          u.display_name as "displayName",
          u.avatar_url as "avatarUrl",
          u.created_at as "createdAt",
          (SELECT COUNT(*) FROM follows f WHERE f.followed_id = u.id) as "followersCount",
          (SELECT COUNT(*) FROM follows f WHERE f.follower_id = u.id) as "followingCount",
          (SELECT COUNT(*) FROM shared_topics st WHERE st.user_id = u.id) as "sharedTopicsCount",
          CASE 
            WHEN LOWER(u.username) LIKE ? THEN 1
            WHEN LOWER(u.display_name) LIKE ? THEN 2
            WHEN LOWER(u.username) LIKE ? THEN 3
            WHEN LOWER(u.display_name) LIKE ? THEN 4
            ELSE 5
          END as "searchPriority"
        FROM users u
        WHERE (LOWER(u.username) LIKE ? OR LOWER(u.display_name) LIKE ?)
        ORDER BY "searchPriority" ASC, u.created_at DESC
        LIMIT 50
      `).all(prefixTerm, prefixTerm, searchTerm, searchTerm, searchTerm, searchTerm);

      console.log('🔍 USER SEARCH DEBUG: Found users:', searchResults.length);
      searchResults.forEach((row: any) => {
        console.log(`🔍 USER SEARCH: ${row.username} (${row.displayName}) - Priority: ${row.searchPriority}`);
      });

      const users = searchResults.map((row: any) => ({
        id: row.id,
        username: row.username,
        displayName: row.displayName,
        avatarUrl: row.avatarUrl,
        bio: null, // Bio field doesn't exist in users table
        createdAt: row.createdAt,
        followersCount: row.followersCount,
        followingCount: row.followingCount,
        sharedTopicsCount: row.sharedTopicsCount
      }));

      res.json(users);
    } catch (error) {
      console.error('Search users error:', error);
      res.status(500).json({ error: 'Failed to search users' });
    }
  });

  // WebSocket test endpoint
  app.post('/test-websocket-broadcast', (req, res) => {
    console.log('🧪 TEST: WebSocket broadcast trigger');
    if (wss && typeof (wss as any).broadcast === 'function') {
      (wss as any).broadcast({ 
        type: 'notification_received', 
        payload: { 
          userId: 16,
          message: 'TEST WebSocket çalışıyor!',
          type: 'test'
        } 
      });
      console.log('✅ TEST: WebSocket broadcast sent');
      res.json({ success: true });
    } else {
      console.log('❌ TEST: WebSocket broadcast unavailable');
      res.json({ success: false, error: 'WebSocket not available' });
    }
  });

  return httpServer;
}
