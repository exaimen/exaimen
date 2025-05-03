import { 
  users, topics, flashcards, focusSessions,
  type User, type InsertUser,
  type Topic, type InsertTopic,
  type Flashcard, type InsertFlashcard,
  type FocusSession, type InsertFocusSession
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Topic operations
  getTopics(): Promise<Topic[]>;
  getTopic(id: number): Promise<Topic | undefined>;
  getTopicByName(name: string): Promise<Topic | undefined>;
  createTopic(topic: InsertTopic): Promise<Topic>;
  
  // Flashcard operations
  getFlashcards(userId: number): Promise<Flashcard[]>;
  getFlashcardsByTopic(topicId: number): Promise<Flashcard[]>;
  getPublicFlashcards(): Promise<Flashcard[]>;
  getFlashcard(id: number): Promise<Flashcard | undefined>;
  createFlashcard(flashcard: InsertFlashcard): Promise<Flashcard>;
  updateFlashcard(id: number, flashcard: Partial<Flashcard>): Promise<Flashcard | undefined>;
  deleteFlashcard(id: number): Promise<boolean>;
  
  // Focus session operations
  getFocusSessions(userId: number): Promise<FocusSession[]>;
  createFocusSession(session: InsertFocusSession): Promise<FocusSession>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private topics: Map<number, Topic>;
  private flashcards: Map<number, Flashcard>;
  private focusSessions: Map<number, FocusSession>;
  private userId: number;
  private topicId: number;
  private flashcardId: number;
  private focusSessionId: number;

  constructor() {
    this.users = new Map();
    this.topics = new Map();
    this.flashcards = new Map();
    this.focusSessions = new Map();
    
    this.userId = 1;
    this.topicId = 1;
    this.flashcardId = 1;
    this.focusSessionId = 1;
    
    // Initialize with default topics
    this.initializeDefaultTopics();
  }

  private initializeDefaultTopics() {
    const defaultTopics: InsertTopic[] = [
      { name: "Mathematics", color: "#4F46E5" },
      { name: "Physics", color: "#10B981" },
      { name: "Computer Science", color: "#3B82F6" },
      { name: "History", color: "#F97316" },
      { name: "Biology", color: "#EC4899" },
      { name: "Chemistry", color: "#8B5CF6" }
    ];
    
    defaultTopics.forEach(topic => {
      this.createTopic(topic);
    });
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Topic operations
  async getTopics(): Promise<Topic[]> {
    return Array.from(this.topics.values());
  }

  async getTopic(id: number): Promise<Topic | undefined> {
    return this.topics.get(id);
  }

  async getTopicByName(name: string): Promise<Topic | undefined> {
    return Array.from(this.topics.values()).find(
      (topic) => topic.name === name
    );
  }

  async createTopic(insertTopic: InsertTopic): Promise<Topic> {
    const id = this.topicId++;
    const topic: Topic = { ...insertTopic, id };
    this.topics.set(id, topic);
    return topic;
  }

  // Flashcard operations
  async getFlashcards(userId: number): Promise<Flashcard[]> {
    return Array.from(this.flashcards.values()).filter(
      (flashcard) => flashcard.userId === userId
    );
  }

  async getFlashcardsByTopic(topicId: number): Promise<Flashcard[]> {
    return Array.from(this.flashcards.values()).filter(
      (flashcard) => flashcard.topicId === topicId
    );
  }

  async getPublicFlashcards(): Promise<Flashcard[]> {
    return Array.from(this.flashcards.values()).filter(
      (flashcard) => flashcard.isPublic
    );
  }

  async getFlashcard(id: number): Promise<Flashcard | undefined> {
    return this.flashcards.get(id);
  }

  async createFlashcard(insertFlashcard: InsertFlashcard): Promise<Flashcard> {
    const id = this.flashcardId++;
    const flashcard: Flashcard = { ...insertFlashcard, id, likes: 0, saves: 0 };
    this.flashcards.set(id, flashcard);
    return flashcard;
  }

  async updateFlashcard(id: number, updates: Partial<Flashcard>): Promise<Flashcard | undefined> {
    const flashcard = this.flashcards.get(id);
    if (!flashcard) return undefined;

    const updatedFlashcard = { ...flashcard, ...updates };
    this.flashcards.set(id, updatedFlashcard);
    return updatedFlashcard;
  }

  async deleteFlashcard(id: number): Promise<boolean> {
    return this.flashcards.delete(id);
  }

  // Focus session operations
  async getFocusSessions(userId: number): Promise<FocusSession[]> {
    return Array.from(this.focusSessions.values()).filter(
      (session) => session.userId === userId
    );
  }

  async createFocusSession(insertSession: InsertFocusSession): Promise<FocusSession> {
    const id = this.focusSessionId++;
    const session: FocusSession = { ...insertSession, id };
    this.focusSessions.set(id, session);
    return session;
  }
}

export const storage = new MemStorage();
