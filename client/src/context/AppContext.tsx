import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { type User, type Topic } from "@shared/schema";
import { useWebSocket } from "./WebSocketContext";

interface AppContextType {
  currentUser: User | null;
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

  // Fetch topics with today's card counts
  const { data: topicsData, refetch: refetchTopicsData } = useQuery<(Topic & { todayCardCount: number; totalCardCount: number })[]>({
    queryKey: [`/api/topics-with-counts?userId=${currentUser?.id}`],
    enabled: !!currentUser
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
  
  // Refresh topics when parentTopicStack changes for FlashcardForm auto-selection
  // Only refresh if data doesn't exist or is stale
  useEffect(() => {
    if (currentUser && parentTopicStack.length > 0 && !topicsData) {
      refetchTopicsData();
    }
  }, [parentTopicStack, currentUser, refetchTopicsData, topicsData]);
  
  // WebSocket mesajlarını dinle ve kullanıcı verilerini güncelle
  useEffect(() => {
    if (lastMessage && lastMessage.type === 'user_updated') {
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
  }, [lastMessage, currentUser]);
  
  // Diğer bileşenlerden kullanıcı verilerini güncellemek için kullanılacak fonksiyon
  const updateUserData = useCallback((userData: Partial<User>) => {
    setCurrentUser(prevUser => {
      if (!prevUser) return null;
      
      const newUser = { ...prevUser, ...userData };
      // localStorage'ı güncelle
      localStorage.setItem('exaimen_user', JSON.stringify(newUser));
      console.log("AppContext: updateUserData ile localStorage güncellendi");
      
      return newUser;
    });
  }, []);

  // Oturum açıldığında kullanıcı verilerini localStorage'dan almak ve güncel tutmak
  useEffect(() => {
    // Kullanıcı verilerini localStorage'dan al
    const loadUserFromLocalStorage = () => {
      try {
        const userData = localStorage.getItem('exaimen_user');
        if (userData) {
          console.log("AppContext: localStorage'dan kullanıcı verileri yüklendi");
          return JSON.parse(userData);
        }
        return null;
      } catch (error) {
        console.error("AppContext: localStorage'dan kullanıcı verileri yüklenirken hata oluştu:", error);
        return null;
      }
    };

    // Önce localStorage kontrolü
    const localUser = loadUserFromLocalStorage();
    if (localUser) {
      console.log("AppContext: localStorage'dan kullanıcı verileri ayarlandı:", localUser.username || localUser.email);
      setCurrentUser(localUser);
    }

    // Sunucudan en güncel kullanıcı verilerini al
    const fetchCurrentUser = async () => {
      try {
        // localStorage'da kullanıcı yoksa kullanıcı ID'si 1'i kullan (Demo kullanıcı)
        // localStorage'da kullanıcı varsa o kullanıcının ID'sini kullan
        const userId = localUser?.id || (localUser ? null : 1);
        
        if (!userId) {
          console.log("AppContext: Kullanıcı ID'si bulunamadı, istek gönderilmiyor");
          return;
        }

        console.log(`AppContext: Kullanıcı bilgileri için sunucuya istek gönderiliyor, ID: ${userId}`);
        const response = await apiRequest("GET", `/api/users/${userId}`);
        
        if (response.status === 200) {
          const userData = await response.json();
          console.log("AppContext: Sunucudan kullanıcı verileri alındı:", userData.username || userData.email);
          setCurrentUser(userData);
          
          // Eğer localStorage'daki kullanıcı ile sunucudan gelen kullanıcı aynı ise, localStorage'ı güncelle
          if (localUser?.id === userData.id) {
            localStorage.setItem('exaimen_user', JSON.stringify(userData));
            console.log("AppContext: localStorage kullanıcı verileri güncellendi");
          }
        } else {
          console.error(`AppContext: Kullanıcı verileri alınamadı, HTTP durum kodu: ${response.status}`);
        }
      } catch (error) {
        console.error("AppContext: Sunucudan kullanıcı verileri alınırken hata oluştu:", error);
      }
    };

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
