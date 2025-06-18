import { 
  users, topics, flashcards, focusSessions, moodEntries,
  countries, userCountries, notes, posts, comments, follows, interactions,
  sharedTopics, sharedTopicInteractions,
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
  type Interaction, type InsertInteraction,
  type SharedTopic, type InsertSharedTopic,
  type SharedTopicInteraction, type InsertSharedTopicInteraction
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, isNull, sql, inArray } from "drizzle-orm";
import { addDays } from "date-fns";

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
  
  // Shared Topic operations
  getSharedTopics(): Promise<(SharedTopic & { user: User, topic: Topic })[]>;
  getSharedTopicsByUser(userId: number): Promise<(SharedTopic & { topic: Topic })[]>;
  getSharedTopic(id: number): Promise<(SharedTopic & { user: User, topic: Topic }) | undefined>;
  createSharedTopic(sharedTopic: InsertSharedTopic): Promise<SharedTopic>;
  updateSharedTopic(id: number, data: Partial<SharedTopic>): Promise<SharedTopic | undefined>;
  deleteSharedTopic(id: number): Promise<boolean>;
  incrementSharedTopicStudyCount(id: number): Promise<boolean>;
  
  // Shared Topic Interaction operations
  createSharedTopicInteraction(interaction: InsertSharedTopicInteraction): Promise<SharedTopicInteraction>;
  getSharedTopicInteraction(userId: number, sharedTopicId: number, type: string): Promise<SharedTopicInteraction | undefined>;
  deleteSharedTopicInteraction(userId: number, sharedTopicId: number, type: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select({
      id: users.id,
      username: users.username,
      email: users.email,
      password: users.password,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      provider: users.provider,
      providerId: users.providerId,
      verified: users.verified,
      verificationToken: users.verificationToken,
      verificationTokenExpires: users.verificationTokenExpires,
      createdAt: users.createdAt
    }).from(users).where(eq(users.id, id));
    return result.length > 0 ? result[0] : undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select({
      id: users.id,
      username: users.username,
      email: users.email,
      password: users.password,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      provider: users.provider,
      providerId: users.providerId,
      verified: users.verified,
      verificationToken: users.verificationToken,
      verificationTokenExpires: users.verificationTokenExpires,
      createdAt: users.createdAt
    }).from(users).where(eq(users.username, username));
    return result.length > 0 ? result[0] : undefined;
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select({
      id: users.id,
      username: users.username,
      email: users.email,
      password: users.password,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      provider: users.provider,
      providerId: users.providerId,
      verified: users.verified,
      verificationToken: users.verificationToken,
      verificationTokenExpires: users.verificationTokenExpires,
      createdAt: users.createdAt
    }).from(users).where(eq(users.email, email));
    return result.length > 0 ? result[0] : undefined;
  }
  
  async getUserByProviderId(provider: string, providerId: string): Promise<User | undefined> {
    const result = await db.select({
      id: users.id,
      username: users.username,
      email: users.email,
      password: users.password,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      provider: users.provider,
      providerId: users.providerId,
      verified: users.verified,
      verificationToken: users.verificationToken,
      verificationTokenExpires: users.verificationTokenExpires,
      createdAt: users.createdAt
    }).from(users).where(
      and(
        eq(users.provider, provider),
        eq(users.providerId, providerId)
      )
    );
    return result.length > 0 ? result[0] : undefined;
  }
  
  // External provider (sosyal giriş) ile kullanıcı sorgulama
  async getUserByExternalProvider(provider: string, providerId: string): Promise<User | undefined> {
    return this.getUserByProviderId(provider, providerId);
  }
  
  // Kullanıcıya sosyal giriş bilgisi ekleme/güncelleme
  async updateUserExternalProvider(userId: number, provider: string, providerId: string): Promise<User | undefined> {
    try {
      const result = await db.update(users)
        .set({ 
          provider: provider,
          providerId: providerId,
          verified: true // Sosyal giriş kullanıcıları otomatik olarak doğrulanmış sayılır
        })
        .where(eq(users.id, userId))
        .returning();
      
      return result.length > 0 ? result[0] : undefined;
    } catch (error) {
      console.error("Error updating user external provider:", error);
      return undefined;
    }
  }
  
  async getUserByVerificationToken(token: string): Promise<User | undefined> {
    const result = await db.select({
      id: users.id,
      username: users.username,
      email: users.email,
      password: users.password,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      provider: users.provider,
      providerId: users.providerId,
      verified: users.verified,
      verificationToken: users.verificationToken,
      verificationTokenExpires: users.verificationTokenExpires,
      createdAt: users.createdAt
    }).from(users).where(eq(users.verificationToken, token));
    return result.length > 0 ? result[0] : undefined;
  }

  // Yeni kullanıcılar için varsayılan konuları oluştur
  async createDefaultTopics(userId: number): Promise<void> {
    console.log(`Kullanıcı ID=${userId} için varsayılan ana konular oluşturuluyor`);
    
    // Varsayılan ana konular ve renkler
    const defaultTopics = [
      { name: "Fizik", color: "#10B981" }, // Yeşil
      { name: "Biyoloji", color: "#F97316" }, // Turuncu
      { name: "Tarih", color: "#EF4444" }, // Kırmızı
      { name: "Bilgisayar Bilimi", color: "#3B82F6" }, // Mavi
      { name: "Matematik", color: "#8B5CF6" }, // Mor
      { name: "Kimya", color: "#EC4899" }, // Pembe
    ];
    
    try {
      for (const topic of defaultTopics) {
        // Her varsayılan konuyu oluştur
        await this.createTopic({
          name: topic.name,
          color: topic.color,
          userId: userId,
          parentId: null,
          path: topic.name,
        });
        
        console.log(`"${topic.name}" konusu ${userId} kullanıcısı için oluşturuldu`);
      }
      console.log(`Tüm varsayılan konular ${userId} kullanıcısı için başarıyla oluşturuldu`);
    } catch (error) {
      console.error(`Varsayılan konuları oluştururken hata:`, error);
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    const newUser = result[0];
    
    // Yeni kullanıcıya varsayılan konuları ekle
    await this.createDefaultTopics(newUser.id);
    
    return newUser;
  }
  
  async updateUser(id: number, userData: Partial<User>): Promise<User | undefined> {
    try {
      // Password alanını gizle, güncelleme için özel bir endpoint kullanılmalı
      const { password, ...updatableFields } = userData;
      
      const result = await db.update(users)
        .set(updatableFields)
        .where(eq(users.id, id))
        .returning();
      
      return result.length > 0 ? result[0] : undefined;
    } catch (error) {
      console.error("Error updating user:", error);
      return undefined;
    }
  }
  
  async updateUserVerificationToken(userId: number, token: string, expiresAt: Date): Promise<boolean> {
    try {
      await db.update(users)
        .set({ 
          verificationToken: token,
          verificationTokenExpires: expiresAt
        })
        .where(eq(users.id, userId));
      return true;
    } catch (error) {
      console.error("Error updating verification token:", error);
      return false;
    }
  }
  
  async updateUserVerificationStatus(userId: number, verified: boolean): Promise<boolean> {
    try {
      await db.update(users)
        .set({ verified })
        .where(eq(users.id, userId));
      return true;
    } catch (error) {
      console.error("Error updating verification status:", error);
      return false;
    }
  }
  
  async clearUserVerificationToken(userId: number): Promise<boolean> {
    try {
      await db.update(users)
        .set({ 
          verificationToken: null,
          verificationTokenExpires: null
        })
        .where(eq(users.id, userId));
      return true;
    } catch (error) {
      console.error("Error clearing verification token:", error);
      return false;
    }
  }
  
  // Geliştirme ortamı için tüm kullanıcıları getir
  async getUsersForDev(): Promise<User[]> {
    if (process.env.NODE_ENV === 'production') {
      console.warn("getUsersForDev çağrısı production ortamında yapıldı!");
      return [];
    }
    
    try {
      // En son kaydolan kullanıcıları önce getir (ID'ye göre sıralı)
      return await db.select().from(users).orderBy(users.id);
    } catch (error) {
      console.error("Error getting users for dev:", error);
      return [];
    }
  }

  // Topic operations
  async getTopics(): Promise<Topic[]> {
    return await db.select().from(topics);
  }

  async getTopicsByUser(userId: number): Promise<Topic[]> {
    return await db.select().from(topics).where(eq(topics.userId, userId));
  }

  // Bugün çalışılacak kartları konu bazında say
  async getTopicsWithTodayCards(userId: number): Promise<(Topic & { todayCardCount: number; totalCardCount: number })[]> {
    const topics = await this.getTopicsByUser(userId);
    const today = new Date();
    
    const topicsWithCounts = await Promise.all(
      topics.map(async (topic) => {
        // Bu konudaki TÜM kartları al (alt konular dahil)
        const allTopicCards = await this.getFlashcardsByTopic(topic.id, true);
        
        // Bugün çalışılacak kartları filtrele - spaced repetition bazlı
        const todayCards = allTopicCards.filter(card => {
          // Eğer hiç çalışılmamışsa aktif
          if (!card.lastReviewed) return true;
          
          // Spaced repetition algoritması - completed kartları pasif yap
          const hardCount = card.hardCount || 0;
          const mediumCount = card.mediumCount || 0;
          const easyCount = card.easyCount || 0;
          const totalHardMedium = hardCount + mediumCount;
          
          // BU KODU HİÇ DEĞIŞTIRME! Tamamlanma algoritması değil, nextReviewDate kullan
          // completed algoritması kaldırıldı - sadece nextReviewDate kontrolü yap
          
          // Tamamlanmamış kartlar - nextReviewDate kontrolü
          if (card.nextReviewDate) {
            const now = new Date();
            const nextReview = new Date(card.nextReviewDate);
            // Eğer review tarihi gelmemişse pasif
            return now >= nextReview;
          }
          
          // NextReviewDate yoksa aktif (yeni kartlar)
          return true;
        });
        
        console.log(`📊 TOPIC ${topic.id} (${topic.name}): ${todayCards.length}/${allTopicCards.length} aktif kart`);
        
        return {
          ...topic,
          todayCardCount: todayCards.length,
          totalCardCount: allTopicCards.length
        };
      })
    );
    
    return topicsWithCounts;
  }

  async getTopicsByParent(parentId: number | null): Promise<Topic[]> {
    if (parentId === null) {
      return await db.select().from(topics).where(isNull(topics.parentId));
    } else {
      return await db.select().from(topics).where(eq(topics.parentId, parentId));
    }
  }

  async getTopic(id: number): Promise<Topic | undefined> {
    const result = await db.select().from(topics).where(eq(topics.id, id));
    return result.length > 0 ? result[0] : undefined;
  }

  async getTopicByName(name: string): Promise<Topic | undefined> {
    const result = await db.select().from(topics).where(eq(topics.name, name));
    return result.length > 0 ? result[0] : undefined;
  }

  async createTopic(insertTopic: InsertTopic): Promise<Topic> {
    const result = await db.insert(topics).values(insertTopic).returning();
    return result[0];
  }

  async updateTopic(id: number, updates: Partial<Topic>): Promise<Topic | undefined> {
    const result = await db.update(topics)
      .set(updates)
      .where(eq(topics.id, id))
      .returning();
    return result.length > 0 ? result[0] : undefined;
  }

  async deleteTopic(id: number): Promise<boolean> {
    try {
      // Öncelikle tüm alt konuları bulalım
      const childTopics = await this.getAllChildTopics(id);
      
      // Ana konuyu ve tüm alt konuların ID'lerini bir dizide toplayalım
      const topicIdsToDelete = [id, ...childTopics.map(topic => topic.id)];
      
      // Her bir konu için, o konuya ait flashcardları silelim
      for (const topicId of topicIdsToDelete) {
        const topicFlashcards = await this.getFlashcardsByTopic(topicId);
        for (const flashcard of topicFlashcards) {
          await this.deleteFlashcard(flashcard.id);
        }
        
        // Şimdi konuyu silelim
        await db.delete(topics).where(eq(topics.id, topicId));
      }
      
      return true;
    } catch (error) {
      console.error("Error deleting topic hierarchy:", error);
      return false;
    }
  }

  // Flashcard operations
  async getFlashcards(userId: number): Promise<Flashcard[]> {
    return await db.select().from(flashcards)
      .where(eq(flashcards.userId, userId))
      .orderBy(desc(flashcards.createdAt));
  }

  async getFlashcardsDueForReview(userId: number): Promise<Flashcard[]> {
    const today = new Date();
    
    // Tüm kartları al
    const allCards = await db.select().from(flashcards)
      .where(eq(flashcards.userId, userId));
    
    const dueCards: typeof allCards = [];
    
    for (const card of allCards) {
      const nextReviewDate = new Date(card.nextReviewDate || 0);
      const isTimeUp = nextReviewDate <= today;
      
      // ZOR kartlar: Bugün çalışılmışsa HEMEN getir
      if (card.difficulty === 'hard') {
        const lastReviewedToday = card.lastReviewed && 
          new Date(card.lastReviewed).toDateString() === today.toDateString();
        
        // Bugün çalışıldıysa VEYA süresi geldiyse getir
        if (lastReviewedToday || isTimeUp) {
          dueCards.push(card);
        }
      }
      // ORTA kartlar: Bugün çalışılmışsa HEMEN getir  
      else if (card.difficulty === 'medium') {
        const lastReviewedToday = card.lastReviewed && 
          new Date(card.lastReviewed).toDateString() === today.toDateString();
        
        // Bugün çalışıldıysa VEYA süresi geldiyse getir
        if (lastReviewedToday || isTimeUp) {
          dueCards.push(card);
        }
      }
      // KOLAY kartlar: İlk defa kolay verilen kartlar 4 gün beklemeli
      else if (card.difficulty === 'easy') {
        // KOLAY kartlar HİÇBİR ZAMAN bugün tekrar sorulmamalı
        // Sadece nextReviewDate gelmiş olanlar sorulmalı
        if (isTimeUp) {
          dueCards.push(card);
        }
      }
      // YENİ kartlar: Sadece süresi gelmiş olanlar
      else if (isTimeUp) {
        dueCards.push(card);
      }
      // HİÇBİR KATEGORİYE GİRMEYEN KARTLAR: nextReviewDate kontrolü
      else if (card.difficulty === null || card.difficulty === undefined) {
        if (isTimeUp) {
          dueCards.push(card);
        }
      }
    }
    
    console.log(`📊 Tekrar için bulunan kartlar: ${dueCards.length} adet`);
    console.log(`📊 Zor kartlar: ${dueCards.filter(c => c.difficulty === 'hard').length}`);
    console.log(`📊 Orta kartlar: ${dueCards.filter(c => c.difficulty === 'medium').length}`);
    console.log(`📊 Kolay kartlar: ${dueCards.filter(c => c.difficulty === 'easy').length}`);
    console.log(`📊 Yeni kartlar: ${dueCards.filter(c => !c.difficulty || c.difficulty === 'new').length}`);
    
    // Öncelik sıralaması: Zor > Orta > Yeni > Kolay
    return dueCards.sort((a, b) => {
      const getPriority = (card: typeof a) => {
        if (card.difficulty === 'hard') return 4;
        if (card.difficulty === 'medium') return 3;
        if (card.difficulty === 'new') return 2;
        return 1; // easy
      };
      
      const priorityDiff = getPriority(b) - getPriority(a);
      if (priorityDiff !== 0) return priorityDiff;
      
      // Aynı öncelikte ise tarihe göre sırala
      const aDate = new Date(a.nextReviewDate || 0);
      const bDate = new Date(b.nextReviewDate || 0);
      return aDate.getTime() - bDate.getTime();
    });
  }

  async getFlashcardsByTopic(topicId: number, includeChildTopics: boolean = false): Promise<Flashcard[]> {
    // Get flashcards directly in this topic only
    const directFlashcards = await db.select().from(flashcards)
      .where(eq(flashcards.topicId, topicId));

    // If we don't need child topics' flashcards, return just the direct ones
    if (!includeChildTopics) {
      return directFlashcards.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    
    // Otherwise, find all child topics (recursively)
    const childTopics = await this.getAllChildTopics(topicId);
    
    // If no child topics, just return the direct flashcards
    if (childTopics.length === 0) {
      return directFlashcards;
    }
    
    // Get flashcards from all child topics
    const childTopicIds = childTopics.map(t => t.id);
    
    // Process child topic flashcards if there are any
    let childFlashcards: Flashcard[] = [];
    if (childTopicIds.length > 0) {
      // Use a safer approach with multiple queries if needed
      for (const childId of childTopicIds) {
        const childCards = await db.select().from(flashcards)
          .where(eq(flashcards.topicId, childId));
        childFlashcards = [...childFlashcards, ...childCards];
      }
    }
    
    // Combine and sort all flashcards
    return [...directFlashcards, ...childFlashcards]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  
  // Helper function to get all child topics recursively
  async getAllChildTopics(parentId: number): Promise<Topic[]> {
    const directChildren = await this.getTopicsByParent(parentId);
    
    if (directChildren.length === 0) {
      return [];
    }
    
    // Recursively get all descendants
    let allChildren = [...directChildren];
    
    for (const child of directChildren) {
      const grandchildren = await this.getAllChildTopics(child.id);
      allChildren = [...allChildren, ...grandchildren];
    }
    
    return allChildren;
  }

  async getPublicFlashcards(): Promise<Flashcard[]> {
    return await db.select().from(flashcards)
      .where(eq(flashcards.isPublic, true))
      .orderBy(desc(flashcards.createdAt));
  }

  async getFlashcard(id: number): Promise<Flashcard | undefined> {
    const result = await db.select().from(flashcards).where(eq(flashcards.id, id));
    return result.length > 0 ? result[0] : undefined;
  }

  async createFlashcard(insertFlashcard: InsertFlashcard): Promise<Flashcard> {
    // Use current date for review date
    const today = new Date();
    
    const result = await db.insert(flashcards).values({
      ...insertFlashcard,
      difficulty: 'new',
      nextReviewDate: today, // Start reviewing today
    }).returning();
    return result[0];
  }

  async updateFlashcard(id: number, updates: Partial<Flashcard>): Promise<Flashcard | undefined> {
    const result = await db.update(flashcards)
      .set(updates)
      .where(eq(flashcards.id, id))
      .returning();
    return result.length > 0 ? result[0] : undefined;
  }

  // YENİ ALGORİTMA - ZOR kartlar daha hızlı tekrar
  private calculateInactiveDaysFromCounts(hardCount: number, mediumCount: number, easyCount: number): number {
    let inactiveDays = 0;

    // ÖNCELİK: SADECE ZOR VEYA ZOR+KOLAY kombinasyonları → 1 gün
    if (hardCount > 0 && mediumCount === 0) {
      // Sadece ZOR veya ZOR+KOLAY kombinasyonları → 1 gün pasif
      inactiveDays = 1;
    }
    else if (easyCount > 0 && mediumCount === 0 && hardCount === 0) {
      // Sadece kolay seçildiyse → 4 gün pasif
      inactiveDays = 4;
    }
    else if (hardCount >= 3) {
      // 3+ zor (ORTA da varsa) → 2 gün pasif
      inactiveDays = 2;
    }
    else if (
      (mediumCount >= 2 && hardCount >= 1) ||
      (hardCount >= 2 && mediumCount >= 1)
    ) {
      // En az 2 orta + 1 zor veya 2 zor + 1 orta → 2 gün pasif
      inactiveDays = 2;
    }
    else if (mediumCount >= 3) {
      // 3+ orta → 2 gün pasif
      inactiveDays = 2;
    }
    else if (
      (mediumCount === 1 && hardCount === 1) ||
      (mediumCount + hardCount >= 1 && mediumCount + hardCount <= 2)
    ) {
      // 1 orta + 1 zor veya toplamda 1–2 orta/zor → 2 gün pasif
      inactiveDays = 2;
    }
    
    return inactiveDays;
  }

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
    
    if (sessionMode) {
      // OTURUM MODU - Kullanıcının yeni algoritması
      switch (difficulty) {
        case 'easy':
          easyCount++;
          
          // Session mode'da sayaçları koru, sadece next review date ayarla
          nextReviewDateObj = addDays(today, 4);
          streak++;
          break;
          
        case 'medium':
          mediumCount++;
          // Orta: 10 dakika sonra (veya diğer kartlar bitince)
          nextReviewDateObj = new Date(today.getTime() + 10 * 60 * 1000);
          break;
          
        case 'hard':
          hardCount++;
          // Zor: 5 dakika sonra (veya diğer kartlar bitince)
          nextReviewDateObj = new Date(today.getTime() + 5 * 60 * 1000);
          streak = 0;
          break;
          
        default:
          nextReviewDateObj = new Date(today.getTime() + 5 * 60 * 1000);
      }
    } else {
      // OTURUM SONRASI ZAMANLAMA - Kullanıcının tam istekleri
      switch (difficulty) {
        case 'easy':
          easyCount++;
          
          // Frontend algoritmasını uygula
          const inactiveDays = this.calculateInactiveDaysFromCounts(hardCount, mediumCount, easyCount);
          nextReviewDateObj = addDays(today, inactiveDays);
          streak++;
          break;
          
        case 'medium':
          mediumCount++;
          
          // Frontend algoritmasını uygula
          const inactiveDaysMedium = this.calculateInactiveDaysFromCounts(hardCount, mediumCount, easyCount);
          nextReviewDateObj = addDays(today, inactiveDaysMedium);
          break;
          
        case 'hard':
          hardCount++;
          
          // Frontend algoritmasını uygula
          const inactiveDaysHard = this.calculateInactiveDaysFromCounts(hardCount, mediumCount, easyCount);
          nextReviewDateObj = addDays(today, inactiveDaysHard);
          streak = 0;
          break;
          
        default:
          nextReviewDateObj = addDays(today, 1);
      }
    }
    
    // Get Date objects for database
    const nextReviewDate = nextReviewDateObj;
    const lastReviewed = today;
    
    // Update the flashcard
    const updates: Partial<Flashcard> = {
      difficulty,
      nextReviewDate,
      streak,
      hardCount,
      mediumCount,
      easyCount,
      lastReviewed,
      reviewCount: (currentCard.reviewCount || 0) + 1
    };
    
    return this.updateFlashcard(id, updates);
  }

  async deleteFlashcard(id: number): Promise<boolean> {
    const result = await db.delete(flashcards).where(eq(flashcards.id, id)).returning();
    return result.length > 0;
  }

  // Focus session operations
  async getFocusSessions(userId: number): Promise<FocusSession[]> {
    return await db.select().from(focusSessions)
      .where(eq(focusSessions.userId, userId))
      .orderBy(desc(focusSessions.completedAt));
  }

  async createFocusSession(insertSession: InsertFocusSession): Promise<FocusSession> {
    const result = await db.insert(focusSessions).values(insertSession).returning();
    return result[0];
  }
  
  // Mood tracking operations
  async getMoodEntries(userId: number): Promise<MoodEntry[]> {
    return await db.select().from(moodEntries)
      .where(eq(moodEntries.userId, userId))
      .orderBy(desc(moodEntries.date));
  }
  
  async getMoodEntriesByDateRange(userId: number, startDate: Date, endDate: Date): Promise<MoodEntry[]> {
    return await db.select().from(moodEntries)
      .where(and(
        eq(moodEntries.userId, userId),
        sql`${moodEntries.date} >= ${startDate}`,
        sql`${moodEntries.date} <= ${endDate}`
      ))
      .orderBy(asc(moodEntries.date));
  }
  
  async getMoodEntryByDate(userId: number, date: Date): Promise<MoodEntry | undefined> {
    // Format date to YYYY-MM-DD to ensure exact date match
    const formattedDate = date.toISOString().split('T')[0];
    
    const result = await db.select().from(moodEntries)
      .where(and(
        eq(moodEntries.userId, userId),
        sql`${moodEntries.date} = ${formattedDate}`
      ));
    return result.length > 0 ? result[0] : undefined;
  }
  
  async createMoodEntry(insertMoodEntry: InsertMoodEntry): Promise<MoodEntry> {
    const result = await db.insert(moodEntries).values(insertMoodEntry).returning();
    return result[0];
  }
  
  async updateMoodEntry(id: number, updates: Partial<MoodEntry>): Promise<MoodEntry | undefined> {
    const result = await db.update(moodEntries)
      .set(updates)
      .where(eq(moodEntries.id, id))
      .returning();
    return result.length > 0 ? result[0] : undefined;
  }
  
  async deleteMoodEntry(id: number): Promise<boolean> {
    const result = await db.delete(moodEntries).where(eq(moodEntries.id, id)).returning();
    return result.length > 0;
  }
  
  // Zorluk istatistiklerini hesapla - GERÇEK CEVAP SAYILARI
  async getDifficultyStats(userId: number): Promise<{easy: number, medium: number, hard: number}> {
    // Kullanıcının TÜM kartlarını getir
    const allCards = await this.getFlashcards(userId);
    
    // Her zorluk seviyesindeki TOPLAM CEVAP SAYISINI hesapla
    const stats = {
      easy: 0,
      medium: 0, 
      hard: 0
    };
    
    // Her kartın gerçek cevap sayılarını topla
    for (const card of allCards) {
      stats.easy += card.easyCount || 0;    // Kolay cevap sayısı
      stats.medium += card.mediumCount || 0; // Orta cevap sayısı  
      stats.hard += card.hardCount || 0;     // Zor cevap sayısı
    }
    
    console.log(`📊 GERÇEK İstatistikler - Easy: ${stats.easy}, Medium: ${stats.medium}, Hard: ${stats.hard}`);
    return stats;
  }

  // Initialize default data
  async initializeDefaultData(userId: number): Promise<void> {
    // Check if we already have topics
    const existingTopics = await this.getTopics();
    if (existingTopics.length === 0) {
      const defaultTopics: InsertTopic[] = [
        { name: "Matematik", color: "#4F46E5", userId, parentId: null, path: "Matematik" },
        { name: "Fizik", color: "#10B981", userId, parentId: null, path: "Fizik" },
        { name: "Bilgisayar Bilimi", color: "#3B82F6", userId, parentId: null, path: "Bilgisayar Bilimi" },
        { name: "Tarih", color: "#F97316", userId, parentId: null, path: "Tarih" },
        { name: "Biyoloji", color: "#EC4899", userId, parentId: null, path: "Biyoloji" },
        { name: "Kimya", color: "#8B5CF6", userId, parentId: null, path: "Kimya" }
      ];
      
      for (const topic of defaultTopics) {
        await this.createTopic(topic);
      }
    }

    // Check if we have a demo user
    const demoUser = await this.getUserByUsername("demo");
    if (!demoUser) {
      await this.createUser({
        username: "demo",
        email: "demo@exaimen.com",
        password: "demo", // This is just for demo, in production use proper password hashing
        displayName: "Demo User",
        avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=demo",
        provider: "local",
        providerId: null
      });
    }
  }
  
  // Country operations
  async getCountries(): Promise<Country[]> {
    return await db.select().from(countries);
  }
  
  async getCountryByCode(code: string): Promise<Country | undefined> {
    const result = await db.select().from(countries).where(eq(countries.code, code));
    return result.length > 0 ? result[0] : undefined;
  }
  
  async getCountry(id: number): Promise<Country | undefined> {
    const result = await db.select().from(countries).where(eq(countries.id, id));
    return result.length > 0 ? result[0] : undefined;
  }
  
  async createCountry(insertCountry: InsertCountry): Promise<Country> {
    const result = await db.insert(countries).values(insertCountry).returning();
    return result[0];
  }
  
  async updateCountry(code: string, updates: Partial<Country>): Promise<Country | undefined> {
    const result = await db.update(countries)
      .set(updates)
      .where(eq(countries.code, code))
      .returning();
    return result.length > 0 ? result[0] : undefined;
  }
  
  // User-Country operations
  async getUserCountries(userId: number): Promise<(UserCountry & { country: Country })[]> {
    // Join userCountries ve countries tablolarını birleştirerek kullanıcının seçtiği ülkeleri getir
    const result = await db.select({
      id: userCountries.id,
      userId: userCountries.userId,
      countryId: userCountries.countryId,
      isPrimary: userCountries.isPrimary,
      createdAt: userCountries.createdAt,
      country: {
        id: countries.id,
        code: countries.code,
        name: countries.name,
        flagUrl: countries.flagUrl,
        createdAt: countries.createdAt
      }
    })
    .from(userCountries)
    .innerJoin(countries, eq(userCountries.countryId, countries.id))
    .where(eq(userCountries.userId, userId));
    
    return result as unknown as (UserCountry & { country: Country })[];
  }
  
  async getUserPrimaryCountry(userId: number): Promise<(UserCountry & { country: Country }) | undefined> {
    const result = await db.select({
      id: userCountries.id,
      userId: userCountries.userId,
      countryId: userCountries.countryId,
      isPrimary: userCountries.isPrimary,
      createdAt: userCountries.createdAt,
      country: {
        id: countries.id,
        code: countries.code,
        name: countries.name,
        flagUrl: countries.flagUrl,
        createdAt: countries.createdAt
      }
    })
    .from(userCountries)
    .innerJoin(countries, eq(userCountries.countryId, countries.id))
    .where(and(
      eq(userCountries.userId, userId),
      eq(userCountries.isPrimary, true)
    ));
    
    return result.length > 0 ? result[0] as unknown as (UserCountry & { country: Country }) : undefined;
  }
  
  async createUserCountry(insertUserCountry: InsertUserCountry): Promise<UserCountry> {
    const result = await db.insert(userCountries).values(insertUserCountry).returning();
    return result[0];
  }
  
  async clearUserCountries(userId: number): Promise<boolean> {
    try {
      await db.delete(userCountries).where(eq(userCountries.userId, userId));
      return true;
    } catch (error) {
      console.error("Error clearing user countries:", error);
      return false;
    }
  }
  
  // Not işlemleri
  async getNotes(userId: number): Promise<Note[]> {
    return await db.select().from(notes)
      .where(eq(notes.userId, userId))
      .orderBy(desc(notes.createdAt));
  }
  
  async getNotesByTopic(topicId: number, includeChildTopics: boolean = false): Promise<Note[]> {
    // Get notes directly in this topic only
    const directNotes = await db.select().from(notes)
      .where(eq(notes.topicId, topicId))
      .orderBy(desc(notes.createdAt));

    // If we don't need child topics' notes, return just the direct ones
    if (!includeChildTopics) {
      return directNotes;
    }
    
    // Otherwise, find all child topics (recursively)
    const childTopics = await this.getAllChildTopics(topicId);
    
    // If no child topics, just return the direct notes
    if (childTopics.length === 0) {
      return directNotes;
    }
    
    // Get notes from all child topics
    const childTopicIds = childTopics.map(t => t.id);
    
    // Process child topic notes if there are any
    let childNotes: Note[] = [];
    if (childTopicIds.length > 0) {
      // Get notes for each child topic
      for (const childId of childTopicIds) {
        const childTopicNotes = await db.select().from(notes)
          .where(eq(notes.topicId, childId));
        childNotes = [...childNotes, ...childTopicNotes];
      }
    }
    
    // Combine direct notes and child notes, sort by creation date (newest first)
    const allNotes = [...directNotes, ...childNotes];
    return allNotes.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
  
  async getPublicNotes(): Promise<Note[]> {
    return await db.select().from(notes)
      .where(eq(notes.isPublic, true))
      .orderBy(desc(notes.createdAt));
  }
  
  async getNote(id: number): Promise<Note | undefined> {
    const result = await db.select().from(notes).where(eq(notes.id, id));
    return result.length > 0 ? result[0] : undefined;
  }
  
  async createNote(insertNote: InsertNote): Promise<Note> {
    const result = await db.insert(notes).values(insertNote).returning();
    return result[0];
  }
  
  async updateNote(id: number, noteUpdates: Partial<Note>): Promise<Note | undefined> {
    const result = await db.update(notes)
      .set({
        ...noteUpdates,
        updatedAt: new Date(),
      })
      .where(eq(notes.id, id))
      .returning();
    return result.length > 0 ? result[0] : undefined;
  }
  
  async deleteNote(id: number): Promise<boolean> {
    await db.delete(notes).where(eq(notes.id, id));
    return true;
  }
  
  // Sosyal medya işlemleri
  async getPosts(userId?: number): Promise<Post[]> {
    if (userId) {
      // Belirli bir kullanıcının paylaşımlarını ve takip ettiği kullanıcıların paylaşımlarını getir
      const followedUserIds = await this.getFollowingIds(userId);
      const userIds = [userId, ...followedUserIds];
      
      return await db.select().from(posts)
        .where(inArray(posts.userId, userIds))
        .orderBy(desc(posts.createdAt));
    } else {
      // Tüm paylaşımları getir (genel keşfet akışı için)
      return await db.select().from(posts)
        .orderBy(desc(posts.createdAt));
    }
  }
  
  async getPostsByUser(userId: number): Promise<Post[]> {
    return await db.select().from(posts)
      .where(eq(posts.userId, userId))
      .orderBy(desc(posts.createdAt));
  }
  
  async getPost(id: number): Promise<Post | undefined> {
    const result = await db.select().from(posts).where(eq(posts.id, id));
    return result.length > 0 ? result[0] : undefined;
  }
  
  async createPost(insertPost: InsertPost): Promise<Post> {
    const result = await db.insert(posts).values(insertPost).returning();
    return result[0];
  }
  
  async updatePost(id: number, postUpdates: Partial<Post>): Promise<Post | undefined> {
    const result = await db.update(posts)
      .set({
        ...postUpdates,
        updatedAt: new Date(),
      })
      .where(eq(posts.id, id))
      .returning();
    return result.length > 0 ? result[0] : undefined;
  }
  
  async deletePost(id: number): Promise<boolean> {
    // Önce bu posta ait tüm yorumları sil
    await db.delete(comments).where(eq(comments.postId, id));
    
    // Sonra postu sil
    await db.delete(posts).where(eq(posts.id, id));
    return true;
  }
  
  async getComments(postId: number): Promise<Comment[]> {
    return await db.select().from(comments)
      .where(eq(comments.postId, postId))
      .orderBy(asc(comments.createdAt)); // Yorumları kronolojik sırayla getir
  }
  
  async createComment(insertComment: InsertComment): Promise<Comment> {
    const result = await db.insert(comments).values(insertComment).returning();
    
    // Yorum sayısını güncelle
    await db.update(posts)
      .set({
        commentCount: sql`${posts.commentCount} + 1`
      })
      .where(eq(posts.id, insertComment.postId));
    
    return result[0];
  }
  
  async deleteComment(id: number): Promise<boolean> {
    // Önce yorumu bul
    const comment = await db.select().from(comments).where(eq(comments.id, id));
    if (comment.length === 0) return false;
    
    // Yorumu sil
    await db.delete(comments).where(eq(comments.id, id));
    
    // Yorum sayısını güncelle
    await db.update(posts)
      .set({
        commentCount: sql`${posts.commentCount} - 1`
      })
      .where(eq(posts.id, comment[0].postId));
    
    return true;
  }
  
  // Takipçileri ve takip edilenleri getir
  async getFollowers(userId: number): Promise<User[]> {
    // Takip eden kullanıcı ID'lerini al
    const followerIds = await db.select({
      followerId: follows.followerId
    })
    .from(follows)
    .where(eq(follows.followedId, userId));
    
    if (followerIds.length === 0) {
      return [];
    }
    
    // Bu ID'lere sahip kullanıcıları getir
    const result = await db.select()
      .from(users)
      .where(inArray(users.id, followerIds.map(f => f.followerId)));
    
    return result;
  }
  
  async getFollowing(userId: number): Promise<User[]> {
    // Takip edilen kullanıcı ID'lerini al
    const followingIds = await this.getFollowingIds(userId);
    
    if (followingIds.length === 0) {
      return [];
    }
    
    // Bu ID'lere sahip kullanıcıları getir
    const result = await db.select()
      .from(users)
      .where(inArray(users.id, followingIds));
    
    return result;
  }
  
  // Takip edilen kullanıcıların ID'lerini getir (iç işlev)
  private async getFollowingIds(userId: number): Promise<number[]> {
    const result = await db.select({
      followedId: follows.followedId
    })
    .from(follows)
    .where(eq(follows.followerId, userId));
    
    return result.map(r => r.followedId);
  }
  
  async followUser(followerId: number, followedId: number): Promise<Follow> {
    // Takip ilişkisi zaten varsa tekrar ekleme
    const existingFollow = await db.select()
      .from(follows)
      .where(
        and(
          eq(follows.followerId, followerId),
          eq(follows.followedId, followedId)
        )
      );
    
    if (existingFollow.length > 0) {
      return existingFollow[0];
    }
    
    const result = await db.insert(follows)
      .values({
        followerId,
        followedId
      })
      .returning();
    
    return result[0];
  }
  
  async unfollowUser(followerId: number, followedId: number): Promise<boolean> {
    await db.delete(follows)
      .where(
        and(
          eq(follows.followerId, followerId),
          eq(follows.followedId, followedId)
        )
      );
    
    return true;
  }
  
  async isFollowing(followerId: number, followedId: number): Promise<boolean> {
    const result = await db.select()
      .from(follows)
      .where(
        and(
          eq(follows.followerId, followerId),
          eq(follows.followedId, followedId)
        )
      );
    
    return result.length > 0;
  }
  
  // Beğeni işlemleri
  async likeContent(userId: number, contentType: string, contentId: number): Promise<Interaction> {
    // Beğeni zaten varsa tekrar ekleme
    const existingLike = await db.select()
      .from(interactions)
      .where(
        and(
          eq(interactions.userId, userId),
          eq(interactions.type, "like"),
          eq(interactions.contentType, contentType),
          eq(interactions.contentId, contentId)
        )
      );
    
    if (existingLike.length > 0) {
      return existingLike[0];
    }
    
    const result = await db.insert(interactions)
      .values({
        userId,
        type: "like",
        contentType,
        contentId
      })
      .returning();
    
    // Eğer içerik bir post ise beğeni sayısını güncelle
    if (contentType === "post") {
      await db.update(posts)
        .set({
          likeCount: sql`${posts.likeCount} + 1`
        })
        .where(eq(posts.id, contentId));
    } else if (contentType === "comment") {
      await db.update(comments)
        .set({
          likeCount: sql`${comments.likeCount} + 1`
        })
        .where(eq(comments.id, contentId));
    }
    
    return result[0];
  }
  
  async unlikeContent(userId: number, contentType: string, contentId: number): Promise<boolean> {
    await db.delete(interactions)
      .where(
        and(
          eq(interactions.userId, userId),
          eq(interactions.type, "like"),
          eq(interactions.contentType, contentType),
          eq(interactions.contentId, contentId)
        )
      );
    
    // Eğer içerik bir post ise beğeni sayısını güncelle
    if (contentType === "post") {
      await db.update(posts)
        .set({
          likeCount: sql`GREATEST(${posts.likeCount} - 1, 0)`
        })
        .where(eq(posts.id, contentId));
    } else if (contentType === "comment") {
      await db.update(comments)
        .set({
          likeCount: sql`GREATEST(${comments.likeCount} - 1, 0)`
        })
        .where(eq(comments.id, contentId));
    }
    
    return true;
  }
  
  async isLiked(userId: number, contentType: string, contentId: number): Promise<boolean> {
    const result = await db.select()
      .from(interactions)
      .where(
        and(
          eq(interactions.userId, userId),
          eq(interactions.type, "like"),
          eq(interactions.contentType, contentType),
          eq(interactions.contentId, contentId)
        )
      );
    
    return result.length > 0;
  }

  // Shared Topic operations
  async getSharedTopics(): Promise<(SharedTopic & { user: User, topic: Topic })[]> {
    const result = await db.select({
      id: sharedTopics.id,
      userId: sharedTopics.userId,
      topicId: sharedTopics.topicId,
      title: sharedTopics.title,
      description: sharedTopics.description,
      coverImageUrl: sharedTopics.coverImageUrl,
      cardCount: sharedTopics.cardCount,
      studyCount: sharedTopics.studyCount,
      likeCount: sharedTopics.likeCount,
      saveCount: sharedTopics.saveCount,
      isActive: sharedTopics.isActive,
      createdAt: sharedTopics.createdAt,
      updatedAt: sharedTopics.updatedAt,
      user: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
        email: users.email,
        password: users.password,
        provider: users.provider,
        providerId: users.providerId,
        verified: users.verified,
        verificationToken: users.verificationToken,
        verificationTokenExpires: users.verificationTokenExpires,
        createdAt: users.createdAt
      },
      topic: {
        id: topics.id,
        name: topics.name,
        color: topics.color,
        userId: topics.userId,
        parentId: topics.parentId,
        path: topics.path
      }
    })
    .from(sharedTopics)
    .innerJoin(users, eq(sharedTopics.userId, users.id))
    .innerJoin(topics, eq(sharedTopics.topicId, topics.id))
    .where(eq(sharedTopics.isActive, true))
    .orderBy(desc(sharedTopics.createdAt));

    return result;
  }

  async getSharedTopicsByUser(userId: number): Promise<(SharedTopic & { topic: Topic })[]> {
    const result = await db.select({
      id: sharedTopics.id,
      userId: sharedTopics.userId,
      topicId: sharedTopics.topicId,
      title: sharedTopics.title,
      description: sharedTopics.description,
      coverImageUrl: sharedTopics.coverImageUrl,
      cardCount: sharedTopics.cardCount,
      studyCount: sharedTopics.studyCount,
      likeCount: sharedTopics.likeCount,
      saveCount: sharedTopics.saveCount,
      isActive: sharedTopics.isActive,
      createdAt: sharedTopics.createdAt,
      updatedAt: sharedTopics.updatedAt,
      topic: {
        id: topics.id,
        name: topics.name,
        color: topics.color,
        userId: topics.userId,
        parentId: topics.parentId,
        path: topics.path
      }
    })
    .from(sharedTopics)
    .innerJoin(topics, eq(sharedTopics.topicId, topics.id))
    .where(and(eq(sharedTopics.userId, userId), eq(sharedTopics.isActive, true)))
    .orderBy(desc(sharedTopics.createdAt));

    return result;
  }

  async getSharedTopic(id: number): Promise<(SharedTopic & { user: User, topic: Topic }) | undefined> {
    const result = await db.select({
      id: sharedTopics.id,
      userId: sharedTopics.userId,
      topicId: sharedTopics.topicId,
      title: sharedTopics.title,
      description: sharedTopics.description,
      coverImageUrl: sharedTopics.coverImageUrl,
      cardCount: sharedTopics.cardCount,
      studyCount: sharedTopics.studyCount,
      likeCount: sharedTopics.likeCount,
      saveCount: sharedTopics.saveCount,
      isActive: sharedTopics.isActive,
      createdAt: sharedTopics.createdAt,
      updatedAt: sharedTopics.updatedAt,
      user: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
        email: users.email,
        password: users.password,
        provider: users.provider,
        providerId: users.providerId,
        verified: users.verified,
        verificationToken: users.verificationToken,
        verificationTokenExpires: users.verificationTokenExpires,
        createdAt: users.createdAt
      },
      topic: {
        id: topics.id,
        name: topics.name,
        color: topics.color,
        userId: topics.userId,
        parentId: topics.parentId,
        path: topics.path
      }
    })
    .from(sharedTopics)
    .innerJoin(users, eq(sharedTopics.userId, users.id))
    .innerJoin(topics, eq(sharedTopics.topicId, topics.id))
    .where(eq(sharedTopics.id, id))
    .limit(1);

    return result.length > 0 ? result[0] : undefined;
  }

  async createSharedTopic(sharedTopic: InsertSharedTopic): Promise<SharedTopic> {
    const result = await db.insert(sharedTopics)
      .values(sharedTopic)
      .returning();
    return result[0];
  }

  async updateSharedTopic(id: number, data: Partial<SharedTopic>): Promise<SharedTopic | undefined> {
    const result = await db.update(sharedTopics)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(sharedTopics.id, id))
      .returning();
    return result.length > 0 ? result[0] : undefined;
  }

  async deleteSharedTopic(id: number): Promise<boolean> {
    await db.update(sharedTopics)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(sharedTopics.id, id));
    return true;
  }

  async incrementSharedTopicStudyCount(id: number): Promise<boolean> {
    await db.update(sharedTopics)
      .set({ 
        studyCount: sql`${sharedTopics.studyCount} + 1`,
        updatedAt: new Date()
      })
      .where(eq(sharedTopics.id, id));
    return true;
  }

  // Shared Topic Interaction operations
  async createSharedTopicInteraction(interaction: InsertSharedTopicInteraction): Promise<SharedTopicInteraction> {
    const result = await db.insert(sharedTopicInteractions)
      .values(interaction)
      .returning();
    return result[0];
  }

  async getSharedTopicInteraction(userId: number, sharedTopicId: number, type: string): Promise<SharedTopicInteraction | undefined> {
    const result = await db.select()
      .from(sharedTopicInteractions)
      .where(
        and(
          eq(sharedTopicInteractions.userId, userId),
          eq(sharedTopicInteractions.sharedTopicId, sharedTopicId),
          eq(sharedTopicInteractions.type, type)
        )
      )
      .limit(1);

    return result.length > 0 ? result[0] : undefined;
  }

  async deleteSharedTopicInteraction(userId: number, sharedTopicId: number, type: string): Promise<boolean> {
    await db.delete(sharedTopicInteractions)
      .where(
        and(
          eq(sharedTopicInteractions.userId, userId),
          eq(sharedTopicInteractions.sharedTopicId, sharedTopicId),
          eq(sharedTopicInteractions.type, type)
        )
      );
    return true;
  }
}

export const storage = new DatabaseStorage();
