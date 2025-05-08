import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertFlashcardSchema, 
  insertUserSchema, 
  insertTopicSchema,
  insertFocusSessionSchema,
  insertMoodEntrySchema,
  type InsertUser
} from "@shared/schema";
import { z } from "zod";
import { WebSocketServer } from 'ws';
import WebSocket from 'ws';
import { setupAuth } from "./auth";
import { generateVerificationToken, sendVerificationEmail, verifyEmailToken, initializeEmailService } from "./email";
import { countryList } from "./countryData";

// Schema for flashcard review updates
const reviewSchema = z.object({
  difficulty: z.enum(['easy', 'medium', 'hard']),
  sessionMode: z.boolean().optional().default(false)
});

export async function registerRoutes(app: Express): Promise<Server> {
  // E-posta servisini başlat
  await initializeEmailService();
  
  // Set up authentication routes (/api/register, /api/login, /api/logout, /api/user)
  setupAuth(app);
  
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
        return res.status(400).json({ message: "Token gerekli" });
      }
      
      // Token'ı doğrula
      const result = await verifyEmailToken(token);
      
      if (result.success) {
        // Başarıyla doğrulandı - ana sayfaya yönlendir
        res.redirect('/?verified=true');
      } else {
        // Doğrulama hatası - hata sayfasına yönlendir
        res.redirect('/auth?error=verification_failed');
      }
    } catch (error) {
      console.error("E-posta doğrulama hatası:", error);
      res.status(500).json({ message: "E-posta doğrulama işlemi başarısız oldu" });
    }
  });
  
  // Kullanıcı-ülke ilişkisi için API endpoint'leri
  app.post("/api/user-countries", async (req: Request, res: Response) => {
    try {
      if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
      
      const { userId, countries } = req.body;
      
      if (req.user?.id !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      // Önce mevcut ülke ilişkilerini temizle
      await storage.clearUserCountries(userId);
      
      // Ülke kayıtlarını kontrol et veya oluştur, ardından kullanıcı-ülke ilişkilerini oluştur
      const userCountries = [];
      
      for (const country of countries) {
        // Ülke varsa kullan, yoksa oluştur
        let countryRecord = await storage.getCountryByCode(country.value);
        
        if (!countryRecord) {
          countryRecord = await storage.createCountry({
            code: country.value,
            name: country.label,
            flagUrl: country.flag
          });
        }
        
        // Kullanıcı-ülke ilişkisini oluştur
        const isPrimary = countries.indexOf(country) === 0; // İlk ülke ana ülke olsun
        
        const userCountry = await storage.createUserCountry({
          userId,
          countryId: countryRecord.id,
          isPrimary
        });
        
        userCountries.push(userCountry);
      }
      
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
      
      // Eğer kendi verileri değilse erişimi reddet
      if (req.user?.id !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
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
      
      // ÖNEMLİ: Önce hemen yanıt ver ve WebSocket'e bildirim gönder
      // Bu, UI'da gecikmeyi önleyecek
      (wss as any).broadcast({ 
        type: 'topic_deleted', 
        payload: { 
          id: topicId,
          forceRefresh: true 
        } 
      });
      
      // Silme işleminin başladığını bildir
      res.status(200).json({ success: true, message: "Topic deletion initiated" });
      
      // Arka planda silme işlemine devam et
      setTimeout(async () => {
        try {
          // Silme işlemlerini async olarak gerçekleştir
          // Bu satırı çıkardık çünkü artık getAllChildTopics metodumuzu kullanıyoruz
          // ve storage.deleteTopic içinde tüm alt konular otomatik olarak bulunuyor.
          
          // Konuyu ve tüm alt konuları içeren flashcardlar ile birlikte sil
          // Geliştirilmiş storage.deleteTopic metodu şimdi tüm alt konuları ve flashcardları otomatik siliyor
          const result = await storage.deleteTopic(topicId);
          
          if (result) {
            console.log(`Topic ${topicId} and all its children deleted successfully`);
          } else {
            console.error(`Failed to delete topic ${topicId}`);
          }
          
          // İstatistik verilerini yenile
          await storage.getDifficultyStats(1);
        } catch (error) {
          console.error("Background topic deletion error:", error);
        }
      }, 0);
    } catch (error) {
      console.error("Error deleting topic:", error);
      res.status(500).json({ message: "Failed to delete topic" });
    }
  });

  // Flashcards
  app.get("/api/flashcards", async (req: Request, res: Response) => {
    try {
      // For demo purposes, if no userId is provided, use userId 1 (the demo user)
      const userId = req.query.userId ? parseInt(req.query.userId as string) : 1;
      const topicId = req.query.topicId ? parseInt(req.query.topicId as string) : undefined;
      const publicOnly = req.query.public === 'true';
      const dueOnly = req.query.due === 'true';
      
      console.log(`Flashcard request params: userId=${userId}, topicId=${topicId}, public=${publicOnly}, due=${dueOnly}`);
      
      let flashcards;
      
      if (dueOnly) {
        flashcards = await storage.getFlashcardsDueForReview(userId);
      } else if (publicOnly) {
        flashcards = await storage.getPublicFlashcards();
      } else if (topicId) {
        // includeChildTopics parametresi ile alt konuların kartlarını da getirip getirmeyeceğimizi belirleriz
        const includeChildTopics = req.query.includeChildTopics === 'true';
        console.log(`Getting flashcards for topic ${topicId}, includeChildTopics=${includeChildTopics}`);
        flashcards = await storage.getFlashcardsByTopic(topicId, includeChildTopics);
      } else {
        // Get all flashcards for the user by default
        flashcards = await storage.getFlashcards(userId);
      }
      
      // Return empty array instead of null/undefined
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
      const flashcardData = insertFlashcardSchema.parse(req.body);
      
      // Validate topic exists
      const topic = await storage.getTopic(flashcardData.topicId);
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
      if (!user) {
        return res.status(400).json({ message: "User not found" });
      }
      
      const flashcard = await storage.createFlashcard(flashcardData);
      
      // Broadcast the new flashcard to all connected clients
      (wss as any).broadcast({ 
        type: 'flashcard_created', 
        payload: flashcard 
      });
      
      res.status(201).json(flashcard);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid flashcard data", errors: error.errors });
      }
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
      
      // Broadcast the flashcard review update with updated stats
      (wss as any).broadcast({ 
        type: 'flashcard_reviewed', 
        payload: {
          flashcard: updatedFlashcard,
          stats: difficultyStats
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

  app.delete("/api/flashcards/:id", async (req: Request, res: Response) => {
    try {
      const flashcardId = parseInt(req.params.id);
      if (isNaN(flashcardId)) {
        return res.status(400).json({ message: "Invalid flashcard ID" });
      }
      
      const success = await storage.deleteFlashcard(flashcardId);
      if (!success) {
        return res.status(404).json({ message: "Flashcard not found" });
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
      const sessionData = insertFocusSessionSchema.parse(req.body);
      
      // Validate user exists
      const user = await storage.getUser(sessionData.userId);
      if (!user) {
        return res.status(400).json({ message: "User not found" });
      }
      
      const session = await storage.createFocusSession(sessionData);
      res.status(201).json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid session data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create focus session" });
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
  
  // Zorluk istatistikleri için endpoint
  app.get("/api/stats/difficulty", async (req: Request, res: Response) => {
    try {
      const userId = req.query.userId ? parseInt(req.query.userId as string) : 1;
      if (isNaN(userId)) {
        return res.status(400).json({ message: "Invalid user ID" });
      }
      
      const stats = await storage.getDifficultyStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching difficulty stats:", error);
      res.status(500).json({ message: "Failed to get difficulty statistics" });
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

  return httpServer;
}
