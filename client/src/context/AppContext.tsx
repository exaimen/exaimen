import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { type User, type Topic } from "@shared/schema";

interface AppContextType {
  currentUser: User | null;
  selectedTab: string;
  setSelectedTab: (tab: string) => void;
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  topics: Topic[];
  selectedTopicId: number | null;
  setSelectedTopicId: (id: number | null) => void;
  activeTopics: Topic[];
  setActiveTopics: (topics: Topic[]) => void;
  parentTopicStack: number[];
  addToParentStack: (id: number) => void;
  removeFromParentStack: () => void;
  resetParentStack: () => void;
  studyMode: "notes" | "practice";
  setStudyMode: (mode: "notes" | "practice") => void;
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
  const [topics, setTopics] = useState<Topic[]>([]);
  const [activeTopics, setActiveTopics] = useState<Topic[]>([]);
  const [parentTopicStack, setParentTopicStack] = useState<number[]>([]);
  const [studyMode, setStudyMode] = useState<"notes" | "practice">("notes");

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

  // Fetch topics
  const { data: topicsData } = useQuery<Topic[]>({
    queryKey: ["/api/topics"]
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

  // Initialize with demo user for testing
  useEffect(() => {
    const fetchDemoUser = async () => {
      try {
        const response = await apiRequest("GET", "/api/users/1");
        const userData = await response.json();
        setCurrentUser(userData);
      } catch (error) {
        console.error("Failed to fetch demo user:", error);
      }
    };

    fetchDemoUser();
  }, []);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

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
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export { AppProvider, useAppContext };
