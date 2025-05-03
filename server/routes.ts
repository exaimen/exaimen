import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertFlashcardSchema, 
  insertUserSchema, 
  insertTopicSchema,
  insertFocusSessionSchema,
  type InsertUser
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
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
  app.get("/api/topics", async (_req: Request, res: Response) => {
    try {
      const topics = await storage.getTopics();
      res.json(topics);
    } catch (error) {
      res.status(500).json({ message: "Failed to get topics" });
    }
  });

  app.post("/api/topics", async (req: Request, res: Response) => {
    try {
      const topicData = insertTopicSchema.parse(req.body);
      
      // Check if topic already exists
      const existingTopic = await storage.getTopicByName(topicData.name);
      if (existingTopic) {
        return res.status(400).json({ message: "Topic already exists" });
      }
      
      const topic = await storage.createTopic(topicData);
      res.status(201).json(topic);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid topic data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create topic" });
    }
  });

  // Flashcards
  app.get("/api/flashcards", async (req: Request, res: Response) => {
    try {
      const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
      const topicId = req.query.topicId ? parseInt(req.query.topicId as string) : undefined;
      const publicOnly = req.query.public === 'true';
      
      let flashcards;
      
      if (publicOnly) {
        flashcards = await storage.getPublicFlashcards();
      } else if (userId) {
        flashcards = await storage.getFlashcards(userId);
      } else if (topicId) {
        flashcards = await storage.getFlashcardsByTopic(topicId);
      } else {
        return res.status(400).json({ message: "Missing filter parameters" });
      }
      
      res.json(flashcards);
    } catch (error) {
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
        return res.status(400).json({ message: "Topic not found" });
      }
      
      // Validate user exists
      const user = await storage.getUser(flashcardData.userId);
      if (!user) {
        return res.status(400).json({ message: "User not found" });
      }
      
      const flashcard = await storage.createFlashcard(flashcardData);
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
      res.json(updatedFlashcard);
    } catch (error) {
      res.status(500).json({ message: "Failed to update flashcard" });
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
  
  // Initialize demo user for testing
  const initializeDefaultUser = async () => {
    try {
      const existingUser = await storage.getUserByUsername("demo");
      if (!existingUser) {
        const demoUser: InsertUser = {
          username: "demo",
          password: "password",
          displayName: "Demo User",
          avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=demo"
        };
        await storage.createUser(demoUser);
      }
    } catch (error) {
      console.error("Failed to create demo user:", error);
    }
  };

  initializeDefaultUser();

  const httpServer = createServer(app);
  return httpServer;
}
