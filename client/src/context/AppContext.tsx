import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { type User, type Topic } from "@shared/schema";
import { useWebSocket } from "./WebSocketContext";

interface AppContextType {
  currentUser: User | null;
  user: User | null; // Alias for currentUser
  setUser: (user: User | null) => void; // Alias for setCurrentUser
  selectedTab: string;
  setSelectedTab: (tab: string) => void;
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  topics: (Topic & { todayCardCount: number; totalCardCount: number })[];
  selectedTopicId: number | null;
  setSelectedTopicId: (id: number | null) => void;
  activeTopics: (Topic & { todayCardCount: number; totalCardCount: number })[];
  setActiveTopics: (topics: (Topic & { todayCardCount: number; totalCardCount: number })[]) => void;
  parentTopicStack: number[];
  addToParentStack: (id: number) => void;
  removeFromParentStack: () => void;
  resetParentStack: () => void;
  studyMode: "notes" | "practice";
  setStudyMode: (mode: "notes" | "practice") => void;
  updateUserData: (userData: Partial<User>) => void;
  refreshTopics: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Custom hook to access context
function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}

// Provider component
function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedTab, setSelectedTab] = useState("my-flashcards");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [topics, setTopics] = useState<(Topic & { todayCardCount: number; totalCardCount: number })[]>([]);
  const [activeTopics, setActiveTopics] = useState<(Topic & { todayCardCount: number; totalCardCount: number })[]>([]);
  const [parentTopicStack, setParentTopicStack] = useState<number[]>([]);
  const [studyMode, setStudyMode] = useState<"notes" | "practice">("notes");
  
  // WebSocket bağlantısına abone ol
  const { lastMessage } = useWebSocket();

  // Add parent topic ID to stack
  const addToParentStack = (id: number) => {
    setParentTopicStack([...parentTopicStack, id]);
  };

  // Remove the last parent topic ID from stack
  const removeFromParentStack = () => {
    setParentTopicStack(parentTopicStack.slice(0, -1));
  };

  // Reset parent topic stack
  const resetParentStack = () => {
    setParentTopicStack([]);
  };

  // Fetch topics with today's card counts - NO CACHE to fix count display issues
  const { data: topicsData, refetch: refetchTopicsData } = useQuery<(Topic & { todayCardCount: number; totalCardCount: number })[]>({
    queryKey: [`/api/topics-with-counts?userId=${currentUser?.id}`],
    enabled: !!currentUser,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    staleTime: 0, // Always consider data stale
    gcTime: 0 // Don't cache results
  });

  // Set topics when data is loaded
  useEffect(() => {
    if (topicsData) {
      setTopics(topicsData);
      
      // Set active topics based on current parentTopicStack
      if (parentTopicStack.length === 0) {
        const rootTopics = topicsData.filter(topic => topic.parentId === null);
        setActiveTopics(rootTopics);
      } else {
        const currentParentId = parentTopicStack[parentTopicStack.length - 1];
        const childTopics = topicsData.filter(topic => topic.parentId === currentParentId);
        setActiveTopics(childTopics);
      }
    }
  }, [topicsData, parentTopicStack]);
  
  // WebSocket mesajlarını dinle ve kullanıcı verilerini güncelle
  useEffect(() => {
    if (lastMessage) {
      // Kullanıcı güncellemesi
      if (lastMessage.type === 'user_updated') {
        const updatedUserData = lastMessage.payload;
        
        // Eğer güncellenen kullanıcı mevcut kullanıcı ise güncelle
        if (currentUser && updatedUserData.id === currentUser.id) {
          console.log("AppContext: WebSocket üzerinden kullanıcı verisi güncellendi", updatedUserData);
          
          // Mevcut kullanıcı verilerini güncelle (tüm objeyi değiştirmeden)
          setCurrentUser(prevUser => {
            if (!prevUser) return null;
            const newUser = { ...prevUser, ...updatedUserData };
            
            // Ayrıca localStorage'ı da güncelle
            localStorage.setItem('exaimen_user', JSON.stringify(newUser));
            console.log("AppContext: localStorage kullanıcı verileri WebSocket sonrası güncellendi");
            
            return newUser;
          });
        }
      }
      
      // Session completion - IMMEDIATE topic count reset
      if (lastMessage.type === 'session_completed') {
        console.log('🔄 SESSION COMPLETED WebSocket - resetting topic counts immediately');
        
        const { updatedCards } = lastMessage.payload;
        
        // IMMEDIATE TOPIC COUNT RESET - Session bitəndə kart sayıları 0 olsun
        if (updatedCards && Array.isArray(updatedCards)) {
          const affectedTopics = new Set();
          updatedCards.forEach(card => {
            if (card && card.topicId) {
              affectedTopics.add(card.topicId);
            }
          });
          
          console.log(`📉 AppContext SESSION RESET: Found ${affectedTopics.size} affected topics`);
          
          // Dispatch topic count reset for all affected topics
          affectedTopics.forEach(topicId => {
            console.log(`📉 AppContext: Setting topic ${topicId} to 0 active cards`);
            window.dispatchEvent(new CustomEvent('topic-count-reset', { 
              detail: { topicId, count: 0 } 
            }));
          });
        }
        
        // Bu WebSocket mesajı session completion'ı temsil ediyor
        // Frontend topic count'larını anında sıfırla
        window.dispatchEvent(new CustomEvent('session-completion-reset'));
      }

      // Data change - topic counts refetch et
      if (lastMessage.type === 'data_change' || lastMessage.type === 'flashcard_created' || lastMessage.type === 'flashcard_reviewed') {
        console.log("🔄 TOPIC COUNT REFETCH: WebSocket data change detected");
        refetchTopicsData();
      }
    }
  }, [lastMessage, currentUser, refetchTopicsData]);
  
  // Versioned user data update - cache problems həll edilir
  const updateUserData = useCallback((userData: Partial<User>) => {
    setCurrentUser(prevUser => {
      if (!prevUser) return null;
      
      const newUser = { ...prevUser, ...userData };
      
      // Versioned localStorage güncellməsi
      const versionedUserData = { ...newUser, _cacheVersion: CACHE_VERSION };
      localStorage.setItem('exaimen_user', JSON.stringify(versionedUserData));
      console.log("AppContext: updateUserData ile versioned localStorage güncellendi");
      
      return newUser;
    });
  }, []);

  // Cache version için constant - dəyişdikdə bütün cache sıfırlanacaq
  const CACHE_VERSION = 'v2.0.1'; // Card açılması cache problemi həll edildi
  
  // Versioned localStorage idarəetməsi - cache invalidation problemi həll edilir
  useEffect(() => {
    // Cache version check - əgər köhnə versiya varsa təmizlə
    const checkCacheVersion = () => {
      const storedVersion = localStorage.getItem('exaimen_cache_version');
      if (storedVersion !== CACHE_VERSION) {
        console.log(`🔄 AppContext: Cache version outdated (${storedVersion} → ${CACHE_VERSION}), clearing all cache`);
        
        // Köhnə cache-ni təmizlə
        ['exaimen_user', 'city_unlocked_features', 'exaimen_cache_version'].forEach(key => {
          localStorage.removeItem(key);
        });
        
        // Yeni versiyonu qeyd et
        localStorage.setItem('exaimen_cache_version', CACHE_VERSION);
        return true; // Cache təmizləndi
      }
      return false; // Cache hələ de aktual
    };

    const cacheCleared = checkCacheVersion();
    
    // Kullanıcı verilerini versioned localStorage'dan al
    const loadUserFromLocalStorage = () => {
      try {
        if (cacheCleared) return null; // Cache təmizləndisə server data al
        
        const userData = localStorage.getItem('exaimen_user');
        if (userData) {
          const parsedUser = JSON.parse(userData);
          console.log("AppContext: Versioned localStorage'dan kullanıcı verileri yüklendi");
          return parsedUser;
        }
        return null;
      } catch (error) {
        console.error("AppContext: localStorage'dan kullanıcı verileri yüklenirken hata oluştu:", error);
        return null;
      }
    };

    // Önce localStorage kontrolü (versioned)
    const localUser = loadUserFromLocalStorage();
    if (localUser && !cacheCleared) {
      console.log("AppContext: Versioned cache'dən kullanıcı verileri ayarlandı:", localUser.username || localUser.email);
      setCurrentUser(localUser);
    }

    // Sunucudan en güncel kullanıcı verilerini al (həmişə)
    const fetchCurrentUser = async () => {
      try {
        // localStorage'da kullanıcı varsa o kullanıcının ID'sini kullan
        const userId = localUser?.id;
        
        if (!userId) {
          console.log("AppContext: Kullanıcı ID'si bulunamadı, istek gönderilmiyor");
          return;
        }

        console.log(`AppContext: Kullanıcı bilgileri için sunucuya istek gönderiliyor, ID: ${userId}`);
        const response = await apiRequest("GET", `/api/users/${userId}?t=${Date.now()}`); // Cache bypass
        
        if (response.status === 200) {
          const userData = await response.json();
          console.log("AppContext: Sunucudan fresh kullanıcı verileri alındı:", userData.username || userData.email);
          setCurrentUser(userData);
          
          // Fresh data-nı versioned localStorage'a kaydet
          const versionedUserData = { ...userData, _cacheVersion: CACHE_VERSION };
          localStorage.setItem('exaimen_user', JSON.stringify(versionedUserData));
          console.log("AppContext: Fresh data versioned localStorage'a kaydedildi");
        } else {
          console.error(`AppContext: Kullanıcı verileri alınamadı, HTTP durum kodu: ${response.status}`);
        }
      } catch (error) {
        console.error("AppContext: Sunucudan kullanıcı verileri alınırken hata oluştu:", error);
      }
    };

    // Həmişə fresh data al
    fetchCurrentUser();
  }, []);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const refreshTopics = useCallback(() => {
    console.log('🔄 AppContext: Topics refetch tetikleniyor...');
    refetchTopicsData();
  }, [refetchTopicsData]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        user: currentUser, // Alias for backward compatibility
        setUser: setCurrentUser, // Alias for backward compatibility
        selectedTab,
        setSelectedTab,
        isModalOpen,
        openModal,
        closeModal,
        topics,
        selectedTopicId,
        setSelectedTopicId,
        activeTopics,
        setActiveTopics,
        parentTopicStack,
        addToParentStack,
        removeFromParentStack,
        resetParentStack,
        studyMode,
        setStudyMode,
        updateUserData,
        refreshTopics,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export { AppProvider, useAppContext };
