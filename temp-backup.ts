import { 
  users, topics, flashcards, focusSessions, moodEntries,
  countries, userCountries, notes, posts, comments, follows, interactions,
  type User, type InsertUser,
  type Topic, type InsertTopic,
  type Flashcard, type InsertFlashcard,
  type FocusSession, type InsertFocusSession,
  type MoodEntry, type InsertMoodEntry,
  type Country, type InsertCountry,
  type UserCountry, type InsertUserCountry,
  type Note, type InsertNote,
  type Post, type InsertPost,
  type Comment, type InsertComment,
  type Follow, type InsertFollow,
  type Interaction, type InsertInteraction
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, isNull, sql, inArray } from "drizzle-orm";
import { addDays } from "date-fns";
import { sessionScheduler } from "./anki-scheduler.js";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByProviderId(provider: string, providerId: string): Promise<User | undefined>;
  getUserByExternalProvider(provider: string, providerId: string): Promise<User | undefined>;
  getUserByVerificationToken(token: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, userData: Partial<User>): Promise<User | undefined>;
  updateUserExternalProvider(userId: number, provider: string, providerId: string): Promise<User | undefined>;
  updateUserVerificationToken(userId: number, token: string, expiresAt: Date): Promise<boolean>;
  updateUserVerificationStatus(userId: number, verified: boolean): Promise<boolean>;
  clearUserVerificationToken(userId: number): Promise<boolean>;
  
  // Topic operations
  getTopics(): Promise<Topic[]>;
  getTopicsByUser(userId: number): Promise<Topic[]>; 
  getTopicsByParent(parentId: number | null): Promise<Topic[]>;
  getTopic(id: number): Promise<Topic | undefined>;
  getTopicByName(name: string): Promise<Topic | undefined>;
  createTopic(topic: InsertTopic): Promise<Topic>;
  updateTopic(id: number, topic: Partial<Topic>): Promise<Topic | undefined>;
  deleteTopic(id: number): Promise<boolean>;
  
  // Flashcard operations
  getFlashcards(userId: number): Promise<Flashcard[]>;
  getFlashcardsDueForReview(userId: number): Promise<Flashcard[]>;
  getFlashcardsByTopic(topicId: number): Promise<Flashcard[]>;
  getPublicFlashcards(): Promise<Flashcard[]>;
  getFlashcard(id: number): Promise<Flashcard | undefined>;
  createFlashcard(flashcard: InsertFlashcard): Promise<Flashcard>;
  updateFlashcard(id: number, flashcard: Partial<Flashcard>): Promise<Flashcard | undefined>;
  updateFlashcardReviewStatus(id: number, difficulty: string, sessionMode?: boolean): Promise<Flashcard | undefined>;
  getDifficultyStats(userId: number): Promise<{easy: number, medium: number, hard: number}>;
  deleteFlashcard(id: number): Promise<boolean>;
  
  // Focus session operations
  getFocusSessions(userId: number): Promise<FocusSession[]>;
  createFocusSession(session: InsertFocusSession): Promise<FocusSession>;
  
  // Mood tracking operations
  getMoodEntries(userId: number): Promise<MoodEntry[]>;
  getMoodEntriesByDateRange(userId: number, startDate: Date, endDate: Date): Promise<MoodEntry[]>;
  getMoodEntryByDate(userId: number, date: Date): Promise<MoodEntry | undefined>;
  createMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry>;
  updateMoodEntry(id: number, entry: Partial<MoodEntry>): Promise<MoodEntry | undefined>;
  deleteMoodEntry(id: number): Promise<boolean>;
  
  // Note operations
  getNotes(userId: number): Promise<Note[]>;
  getNotesByTopic(topicId: number): Promise<Note[]>;
  getPublicNotes(): Promise<Note[]>;
  getNote(id: number): Promise<Note | undefined>;
  createNote(note: InsertNote): Promise<Note>;
  updateNote(id: number, note: Partial<Note>): Promise<Note | undefined>;
  deleteNote(id: number): Promise<boolean>;
  
  // Social media operations
  getPosts(userId?: number): Promise<Post[]>;
  getPostsByUser(userId: number): Promise<Post[]>;
  getPost(id: number): Promise<Post | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: number, post: Partial<Post>): Promise<Post | undefined>;
  deletePost(id: number): Promise<boolean>;
  getComments(postId: number): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  deleteComment(id: number): Promise<boolean>;
  getFollowers(userId: number): Promise<User[]>;
  getFollowing(userId: number): Promise<User[]>;
  followUser(followerId: number, followedId: number): Promise<Follow>;
  unfollowUser(followerId: number, followedId: number): Promise<boolean>;
  isFollowing(followerId: number, followedId: number): Promise<boolean>;
  likeContent(userId: number, contentType: string, contentId: number): Promise<Interaction>;
  unlikeContent(userId: number, contentType: string, contentId: number): Promise<boolean>;
  isLiked(userId: number, contentType: string, contentId: number): Promise<boolean>;
  
  // Country operations
  getCountries(): Promise<Country[]>;
  getCountryByCode(code: string): Promise<Country | undefined>;
  
  // Geliştirme amaçlı araçlar (sadece test ortamında)
  getUsersForDev(): Promise<User[]>;
  getCountry(id: number): Promise<Country | undefined>;
  createCountry(country: InsertCountry): Promise<Country>;
  
  // User-Country operations
  getUserCountries(userId: number): Promise<(UserCountry & { country: Country })[]>;
  getUserPrimaryCountry(userId: number): Promise<(UserCountry & { country: Country }) | undefined>;
  createUserCountry(userCountry: InsertUserCountry): Promise<UserCountry>;
  clearUserCountries(userId: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async updateFlashcardReviewStatus(id: number, difficulty: string, sessionMode: boolean = false): Promise<Flashcard | undefined> {
    // Get the current flashcard
    const currentCard = await this.getFlashcard(id);
    if (!currentCard) return undefined;
    
    let nextReviewDateObj: Date;
    let streak = currentCard.streak || 0;
    let hardCount = currentCard.hardCount || 0;
    let mediumCount = currentCard.mediumCount || 0;
    let easyCount = currentCard.easyCount || 0;
    const today = new Date();
    
    console.log(`🎯 Card ${id} review: ${difficulty}, sessionMode: ${sessionMode}`);
    console.log(`📊 Current counts: hard=${hardCount}, easy=${easyCount}`);
    
    if (sessionMode) {
      // ANKI-INSPIRED SESSION ALGORITHM
      const isHard = difficulty === 'hard';
      const isEasy = difficulty === 'easy';
      
      if (isHard) {
        hardCount++;
        console.log(`🔴 Card ${id} marked HARD - new hardCount: ${hardCount}`);
        
        // Process hard answer with Anki session scheduler
        const result = sessionScheduler.processAnswer(id, true, hardCount, easyCount);
        
        // Always keep in session after hard
        nextReviewDateObj = addDays(today, 0);
      } else if (isEasy) {
        easyCount++;
        console.log(`✅ Card ${id} marked EASY - new easyCount: ${easyCount}`);
        
        // Process easy answer with Anki session scheduler
        const result = sessionScheduler.processAnswer(id, false, hardCount, easyCount);
        
        if (result.shouldRemoveFromSession) {
          // Card completed in session - move to normal schedule
          if (hardCount >= 3) {
            console.log(`🎯 Card ${id} completed: 3+ hard, 2+ easy - moving to normal schedule`);
            nextReviewDateObj = addDays(today, 4);
          } else if (hardCount >= 1) {
            console.log(`🎯 Card ${id} completed: 1-2 hard, 1+ easy - moving to normal schedule`);
            nextReviewDateObj = addDays(today, 3);
          } else {
            console.log(`🎯 Card ${id} completed: no hard, easy - moving to normal schedule`);
            nextReviewDateObj = addDays(today, 2);
          }
          streak++;
        } else {
          // Keep in session
          nextReviewDateObj = addDays(today, 0);
        }
      } else {
        console.log(`⚠️ Invalid difficulty in session mode: ${difficulty}`);
        nextReviewDateObj = addDays(today, 0);
      }
    } else {
      // Normal mode - Enhanced SM2 algorithm
      switch (difficulty) {
        case 'easy':
          streak++;
          easyCount++;
          if (streak === 1) {
            nextReviewDateObj = addDays(today, 1);
          } else if (streak === 2) {
            nextReviewDateObj = addDays(today, 6);
          } else {
            const interval = Math.round(Math.max(1, streak * 2.5));
            nextReviewDateObj = addDays(today, interval);
          }
          break;
        case 'medium':
          streak = Math.max(1, streak);
          mediumCount++;
          const mediumInterval = Math.round(Math.max(1, streak * 1.3));
          nextReviewDateObj = addDays(today, mediumInterval);
          break;
        case 'hard':
          streak = 0;
          hardCount++;
          nextReviewDateObj = addDays(today, 1);
          break;
        default:
          nextReviewDateObj = addDays(today, 1);
      }
    }

    // Update the flashcard in the database
    const result = await db.update(flashcards)
      .set({
        difficulty,
        nextReviewDate: nextReviewDateObj.toISOString(),
        streak,
        reviewCount: (currentCard.reviewCount || 0) + 1,
        lastReviewed: today.toISOString(),
        hardCount,
        mediumCount,
        easyCount
      })
      .where(eq(flashcards.id, id))
      .returning();

    return result.length > 0 ? result[0] : undefined;
  }

  // Placeholder implementation - will be filled with actual methods
  async getUser(id: number): Promise<User | undefined> {
    throw new Error("Method not implemented.");
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    throw new Error("Method not implemented.");
  }
  
  // ... rest of interface methods will be implemented
}

export const storage = new DatabaseStorage();