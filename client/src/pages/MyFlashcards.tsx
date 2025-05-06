import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { useWebSocket } from "@/context/WebSocketContext";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import Flashcard from "@/components/Flashcard";
import FlashcardForm from "@/components/FlashcardForm";
import FlashcardReview from "@/components/FlashcardReview";
import CompactFlashcard from "@/components/CompactFlashcard";

import { useAppContext } from "@/context/AppContext";
import { type Flashcard as FlashcardType, type Topic } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import TodoList from "@/components/TodoList";

export default function MyFlashcards() {
  const queryClient = useQueryClient();
  const { 
    currentUser, 
    topics,
    activeTopics,
    parentTopicStack,
    addToParentStack,
    removeFromParentStack,
    resetParentStack,
    studyMode,
    setStudyMode
  } = useAppContext();
  
  // localStorage'dan ana sayfaya gitme yönergesi var mı kontrol et
  useEffect(() => {
    const shouldNavigateHome = localStorage.getItem("navigate_to_home");
    if (shouldNavigateHome === "true") {
      // Ana sayfaya git
      resetParentStack();
      // İşlem tamamlandı, localStorage'dan temizle
      localStorage.removeItem("navigate_to_home");
    }
  }, [resetParentStack]);

  // State for flashcard operations
  const [isFlashcardFormOpen, setIsFlashcardFormOpen] = useState(false);
  const [selectedFlashcard, setSelectedFlashcard] = useState<FlashcardType | undefined>(undefined);
  
  // State for topic operations
  const [isTopicFormOpen, setIsTopicFormOpen] = useState(false);
  const [newTopicName, setNewTopicName] = useState("");
  const [newTopicColor, setNewTopicColor] = useState("#4F46E5");
  const [isDeleteTopicDialogOpen, setIsDeleteTopicDialogOpen] = useState(false);
  const [topicToDelete, setTopicToDelete] = useState<Topic | null>(null);
  
  // State for practice mode
  const [practiceParentTopicStack, setPracticeParentTopicStack] = useState<number[]>([]);
  const [doubleClickTimeout, setDoubleClickTimeout] = useState<NodeJS.Timeout | null>(null);
  const [isCustomStudyOpen, setIsCustomStudyOpen] = useState(false);
  const [selectedStudyTopic, setSelectedStudyTopic] = useState<Topic | null>(null);
  
  // State for random study
  const [isRandomStudyOpen, setIsRandomStudyOpen] = useState(false);
  const [randomStudyTopic, setRandomStudyTopic] = useState<number | null>(null);
  const [randomStudyCount, setRandomStudyCount] = useState(10);
  const [randomFlashcards, setRandomFlashcards] = useState<FlashcardType[]>([]);
  const [currentRandomIndex, setCurrentRandomIndex] = useState(0);
  const [isRandomStudyActive, setIsRandomStudyActive] = useState(false);
  
  // Real-time updates with polling
  const { forceRefresh } = useWebSocket();

  // Fetch user's flashcards
  const { data: flashcards = [], isLoading: isFlashcardsLoading } = useQuery<FlashcardType[]>({
    queryKey: ["/api/flashcards", { userId: currentUser?.id }],
    enabled: !!currentUser,
    // Use normal fetch behavior, no polling
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true
  });
  
  // Fetch difficulty statistics
  const { data: difficultyStats = { easy: 0, medium: 0, hard: 0 }, isLoading: isStatsLoading } = useQuery<{easy: number, medium: number, hard: number}>({
    queryKey: ["/api/stats/difficulty", { userId: currentUser?.id }],
    enabled: !!currentUser,
    refetchOnWindowFocus: true,
    refetchOnMount: true
  });

  // Get current parent name for breadcrumb
  const getCurrentParentName = (): string => {
    if (parentTopicStack.length === 0) return "Ana Konular";
    
    const parentId = parentTopicStack[parentTopicStack.length - 1];
    const parent = topics.find(t => t.id === parentId);
    return parent?.name || "Konu";
  };
  
  // Get current parent ID
  const currentParentId = parentTopicStack.length === 0 ? null : parentTopicStack[parentTopicStack.length - 1];
  
  // Filter flashcards by current parent or selected topic
  const filteredFlashcards = flashcards.filter((flashcard) => {
    // If we're at the root level, show flashcards with topicId matching any of the root topics
    if (parentTopicStack.length === 0) {
      const rootTopicIds = topics
        .filter(topic => topic.parentId === null)
        .map(topic => topic.id);
      return rootTopicIds.includes(flashcard.topicId);
    }
    
    // Alt konulardaki not kartlarını gösterme problemi çözüldü
    // Sadece şu anki konuya ait kartları göster - alt konuların kartlarını değil
    return flashcard.topicId === currentParentId;
  });
  
  // Create new topic
  const createTopicMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("User not logged in");
      
      // Calculate the path based on parent topic
      let path = newTopicName;
      if (currentParentId) {
        const parentTopic = topics.find(t => t.id === currentParentId);
        if (parentTopic) {
          path = `${parentTopic.path}/${newTopicName}`;
        }
      }
      
      const response = await apiRequest("POST", "/api/topics", {
        name: newTopicName,
        color: newTopicColor,
        userId: currentUser.id,
        parentId: currentParentId,
        path: path
      });
      
      if (!response.ok) {
        throw new Error("Failed to create topic");
      }
      
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/topics"] });
      setIsTopicFormOpen(false);
      setNewTopicName("");
    }
  });
  
  // Delete topic
  const deleteTopicMutation = useMutation({
    mutationFn: async (topicId: number) => {
      const response = await apiRequest("DELETE", `/api/topics/${topicId}`);
      if (!response.ok) {
        throw new Error("Failed to delete topic");
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/topics"] });
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
      setIsDeleteTopicDialogOpen(false);
      setTopicToDelete(null);
    }
  });
  
  // Delete flashcard
  const deleteFlashcardMutation = useMutation({
    mutationFn: async (flashcardId: number) => {
      const response = await apiRequest("DELETE", `/api/flashcards/${flashcardId}`);
      if (!response.ok) {
        throw new Error("Failed to delete flashcard");
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
    }
  });
  
  // Open topic folder
  const handleOpenTopic = (topic: Topic) => {
    addToParentStack(topic.id);
  };
  
  // Go back to parent folder
  const handleNavigateBack = () => {
    removeFromParentStack();
  };
  
  // Go to home folder
  const handleNavigateHome = () => {
    resetParentStack();
  };
  
  // Create new flashcard
  const handleCreateFlashcard = () => {
    setSelectedFlashcard(undefined);
    setIsFlashcardFormOpen(true);
  };
  
  // Edit flashcard
  const handleEditCard = (flashcard: FlashcardType) => {
    setSelectedFlashcard(flashcard);
    setIsFlashcardFormOpen(true);
  };
  
  // Delete flashcard
  const handleDeleteCard = (flashcardId: number) => {
    if (confirm("Bu flash kartı silmek istediğinizden emin misiniz?")) {
      deleteFlashcardMutation.mutate(flashcardId);
    }
  };
  
  // Create new topic
  const handleCreateTopic = () => {
    setIsTopicFormOpen(true);
  };
  
  // Submit new topic
  const handleSubmitTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTopicName.trim()) {
      createTopicMutation.mutate();
    }
  };
  
  // Delete topic
  const handleDeleteTopic = (topic: Topic) => {
    setTopicToDelete(topic);
    setIsDeleteTopicDialogOpen(true);
  };
  
  // Confirm delete topic
  const confirmDeleteTopic = () => {
    if (topicToDelete) {
      deleteTopicMutation.mutate(topicToDelete.id);
      // Dialog'u hemen kapat - kullanıcının sil butonuna basmasına gerek kalmasın
      setIsDeleteTopicDialogOpen(false);
    }
  };
  
  // Start random study
  const handleStartRandomStudy = () => {
    setIsRandomStudyOpen(true);
  };
  
  // Submit random study
  const handleSubmitRandomStudy = () => {
    let topicSpecificFlashcards: FlashcardType[] = [];
    
    if (randomStudyTopic) {
      // Get flashcards for the specific topic
      topicSpecificFlashcards = flashcards.filter(card => card.topicId === randomStudyTopic);
    } else {
      // Get all flashcards
      topicSpecificFlashcards = [...flashcards];
    }
    
    // Shuffle array
    const shuffled = [...topicSpecificFlashcards].sort(() => 0.5 - Math.random());
    
    // Get subset
    const count = Math.min(randomStudyCount, shuffled.length);
    const selected = shuffled.slice(0, count);
    
    if (selected.length > 0) {
      setRandomFlashcards(selected);
      setCurrentRandomIndex(0);
      setIsRandomStudyOpen(false);
      setIsRandomStudyActive(true);
    } else {
      // No cards to study
      alert("Çalışmak için kart bulunamadı. Lütfen önce birkaç kart ekleyin.");
      setIsRandomStudyOpen(false);
    }
  };
  
  // Kart zorluklarını takip etmek için state'ler
  const [cardDifficultyHistory, setCardDifficultyHistory] = useState<{[key: number]: string[]}>({});
  const [completedCards, setCompletedCards] = useState<number[]>([]);
  
  // Kart değerlendirme geçmişini güncelle
  const updateCardDifficultyHistory = (cardId: number, difficulty: string) => {
    setCardDifficultyHistory(prev => {
      const history = prev[cardId] || [];
      const newHistory = [...history, difficulty];
      
      // En son 3 değerlendirmeyi tut
      const limitedHistory = newHistory.slice(-3);
      
      return {
        ...prev,
        [cardId]: limitedHistory
      };
    });
    
    // Kolay işaretlenen ve tutarlı olan kartları "tamam" olarak işaretle
    checkAndMarkCardComplete(cardId, difficulty);
  };
  
  // Kartın "tamam" olarak işaretlenip işaretlenmeyeceğini kontrol et
  const checkAndMarkCardComplete = (cardId: number, currentDifficulty: string) => {
    // Mevcut kart geçmişi
    const history = cardDifficultyHistory[cardId] || [];
    
    // Kart ilk kez değerlendiriliyorsa ve kolay seçildiyse, hemen tamamlandı say
    if (history.length === 0 && currentDifficulty === "easy") {
      setCompletedCards(prev => [...prev, cardId]);
      return;
    }
    
    // Eğer son 3 değerlendirme art arda orta/zor ise ve şimdi kolay seçildiyse,
    // doğrulama için bir kez daha göster
    if (currentDifficulty === "easy" && history.length >= 3) {
      // Son 3 değerlendirmeyi kontrol et
      const lastThree = history.slice(-3);
      const nonEasyCount = lastThree.filter(d => d !== "easy").length;
      
      // Eğer son 3 değerlendirme hiç kolay içermiyorsa (hepsi orta/zor)
      if (nonEasyCount === 3) {
        // Kolay seçildiğinde doğrulama için bir sonraki turda tekrar göster
        // (yani şimdi tamamlandı olarak işaretleme)
        return;
      }
    }
    
    // Diğer durumlarda eğer kolay seçildiyse, kartı tamamlandı say
    if (currentDifficulty === "easy") {
      setCompletedCards(prev => [...prev, cardId]);
    }
  };
  
  // Next random card
  const handleNextRandomCard = () => {
    if (currentRandomIndex < randomFlashcards.length - 1) {
      setCurrentRandomIndex(currentRandomIndex + 1);
    } else {
      // Çalışma seansı normalde bitmeli, ancak zorluk nedeniyle tekrar edilecek kartlar var mı diye kontrol et
      
      // Tüm kartlar tamamlandı mı?
      const allCardsCompleted = randomFlashcards.every(card => 
        completedCards.includes(card.id)
      );
      
      if (allCardsCompleted) {
        // Gerçekten çalışma sona erdi
        setIsRandomStudyActive(false);
        
        // Zorluk istatistiklerini sıfırla
        queryClient.invalidateQueries({ queryKey: ["/api/stats/difficulty"] });
        
        // Tamamlandı mesajı göster
        toast({
          title: "Çalışma Tamamlandı",
          description: "Tebrikler! Tüm kartları öğrendiniz ve çalışma seansınız başarıyla tamamlandı."
        });
      } else {
        // Hala öğrenilmemiş kartlar var, onları tekrar göster
        
        // Tamamlanmamış kartları filtrele
        const remainingCards = randomFlashcards.filter(card => 
          !completedCards.includes(card.id)
        );
        
        // Sıralama: Önce zor, sonra orta, en son kolay kartlar
        const sortedRemainingCards = [...remainingCards].sort((a, b) => {
          const aHistory = cardDifficultyHistory[a.id] || [];
          const bHistory = cardDifficultyHistory[b.id] || [];
          
          const aLastDifficulty = aHistory.length > 0 ? aHistory[aHistory.length - 1] : "medium";
          const bLastDifficulty = bHistory.length > 0 ? bHistory[bHistory.length - 1] : "medium";
          
          // Zorluk sıralaması: hard > medium > easy
          const difficultyOrder = { hard: 3, medium: 2, easy: 1 };
          
          return difficultyOrder[aLastDifficulty as keyof typeof difficultyOrder] - 
                 difficultyOrder[bLastDifficulty as keyof typeof difficultyOrder];
        });
        
        // Tekrar çalışılacak kartları ayarla ve ilk karttan başla
        setRandomFlashcards(sortedRemainingCards);
        setCurrentRandomIndex(0);
        
        // Kullanıcıya bildir
        // Kullanıcıya bildirim göndermeyi tamamen kaldırdık
        console.log(`Çalışmaya devam: ${sortedRemainingCards.length} adet öğrenilmemiş kart.`);
      }
    }
  };
  
  // Flashcard değerlendirme işleyicisi
  const handleFlashcardReview = (cardId: number, difficulty: string) => {
    // Kart değerlendirme geçmişini güncelle
    updateCardDifficultyHistory(cardId, difficulty);
  };
  
  // Get topic name by ID
  const getTopicNameById = (topicId: number): string => {
    const topic = topics.find(t => t.id === topicId);
    return topic ? topic.name : "Unknown Topic";
  };
  
  // Handle click on study topic (for double-click functionality)
  const handleStudyTopicClick = (topic: Topic) => {
    if (doubleClickTimeout) {
      // Double click detected
      clearTimeout(doubleClickTimeout);
      setDoubleClickTimeout(null);
      
      // Open subtopics
      handleOpenStudyTopic(topic);
    } else {
      // First click, set timeout for potential second click
      const timeout = setTimeout(() => {
        // Single click action: select topic for study
        setSelectedStudyTopic(topic);
        setDoubleClickTimeout(null);
      }, 250);
      
      setDoubleClickTimeout(timeout);
    }
  };
  
  // Open study topic folder (double-click)
  const handleOpenStudyTopic = (topic: Topic) => {
    // Check if there are actually subtopics
    const hasSubtopics = topics.some(t => t.parentId === topic.id);
    
    if (hasSubtopics) {
      setPracticeParentTopicStack([...practiceParentTopicStack, topic.id]);
    } else {
      // If no subtopics, start study with this topic
      startStudyWithTopic(topic);
    }
  };
  
  // Navigate back in practice mode
  const handleNavigateBackInPractice = () => {
    if (practiceParentTopicStack.length > 0) {
      setPracticeParentTopicStack(practiceParentTopicStack.slice(0, -1));
    }
  };
  
  // Reset practice navigation
  const handleResetPracticeNavigation = () => {
    setPracticeParentTopicStack([]);
  };
  
  // Get practice current parent ID
  const getPracticeCurrentParentId = (): number | null => {
    return practiceParentTopicStack.length === 0 
      ? null 
      : practiceParentTopicStack[practiceParentTopicStack.length - 1];
  };
  
  // Get active topics for practice
  const getActivePracticeTopics = (): Topic[] => {
    const currentParentId = getPracticeCurrentParentId();
    return topics.filter(topic => topic.parentId === currentParentId);
  };
  
  // Çalışma sekmesi için kart filtresi - alt konuları da içerir
  const getFilteredFlashcardsForPractice = (): FlashcardType[] => {
    const currentPracticeTopicId = getPracticeCurrentParentId();
    
    if (!currentPracticeTopicId) {
      // Ana konuları görüntülerken, hepsine ait kartları göstermeyelim
      return [];
    }
    
    // Önce geçerli konuya ait tüm alt konuları (recursively) bulalım
    const getAllChildTopicIds = (parentId: number): number[] => {
      const directChildren = topics.filter(t => t.parentId === parentId).map(t => t.id);
      const allChildren = [...directChildren];
      
      directChildren.forEach(childId => {
        allChildren.push(...getAllChildTopicIds(childId));
      });
      
      return allChildren;
    };
    
    // Geçerli konunun ve tüm alt konularının ID'leri
    const relevantTopicIds = [currentPracticeTopicId, ...getAllChildTopicIds(currentPracticeTopicId)];
    
    // Bu konulara ait tüm flashcardları filtrele
    return flashcards.filter(card => relevantTopicIds.includes(card.topicId));
  };
  
  // Start study with a specific topic
  const startStudyWithTopic = (topic: Topic) => {
    // Get flashcards for this topic (including from child topics)
    const topicFlashcards = flashcards.filter(card => {
      // Get all child topics recursively
      const childTopicIds = getAllChildTopicIds(topic.id);
      // Include the current topic and all child topics
      return card.topicId === topic.id || childTopicIds.includes(card.topicId);
    });
    
    if (topicFlashcards.length === 0) {
      alert("Bu konuda çalışılacak kart bulunamadı. Lütfen önce birkaç kart ekleyin.");
      return;
    }
    
    // Sort by review date, prioritizing cards that need review
    const sortedCards = [...topicFlashcards].sort((a, b) => {
      if (!a.nextReviewDate) return 1;
      if (!b.nextReviewDate) return -1;
      return new Date(a.nextReviewDate).getTime() - new Date(b.nextReviewDate).getTime();
    });
    
    // Take the first 20 cards that need review the most
    const cardsToStudy = sortedCards.slice(0, 20);
    
    setRandomFlashcards(cardsToStudy);
    setCurrentRandomIndex(0);
    setIsRandomStudyActive(true);
  };
  
  // Helper function to get all child topic IDs recursively
  const getAllChildTopicIds = (topicId: number): number[] => {
    const directChildren = topics.filter(t => t.parentId === topicId);
    
    if (directChildren.length === 0) {
      return [];
    }
    
    const directChildrenIds = directChildren.map(t => t.id);
    let allChildrenIds = [...directChildrenIds];
    
    // Recursively get IDs of all descendants
    for (const childId of directChildrenIds) {
      const grandchildrenIds = getAllChildTopicIds(childId);
      allChildrenIds = [...allChildrenIds, ...grandchildrenIds];
    }
    
    return allChildrenIds;
  };
  
  // Start custom study
  const handleStartCustomStudy = (topic: Topic) => {
    setSelectedStudyTopic(topic);
    setIsCustomStudyOpen(true);
  };
  
  return (
    <div className="animate-fadeIn">
      <Tabs defaultValue="notes" onValueChange={(value) => {
          setStudyMode(value as "notes" | "practice");
          
          // Sekmeler arası geçişte konu hiyerarşisini senkronize et
          if (value === "practice") {
            // Notlar sekmesindeki konu yolunu practice sekmesine aktar, ancak
            // İstediği gibi çalışması için: Fizik -> Tesla -> Edison not eklenmişse,
            // Çalışma kısmında Fizik -> Tesla'ya götür (bir üst klasöre)
            console.log("Notlar -> Çalışma geçişi: Konu yolu aktarılıyor", parentTopicStack);
            
            if (parentTopicStack.length > 0) {
              // Eğer en az bir konu varsa, bir üst klasöre git (son elemanı at)
              const practiceStack = [...parentTopicStack];
              
              // Notun eklendiği konunun bir üst klasörüne git
              // Ancak kök klasörde değilse (en az 2 seviye varsa)
              if (practiceStack.length >= 2) {
                practiceStack.pop(); // Son elemanı at (bir üst klasöre git)
              }
              
              console.log("Çalışma sekmesine geçiş için oluşturulan konu yolu:", practiceStack);
              setPracticeParentTopicStack(practiceStack);
            } else {
              // Hiç konu seçilmemişse, boş stack ile devam et
              setPracticeParentTopicStack([]);
            }
            
            // Alt konulardaki notların çalışma modunda görünmesi için
            // Konuya ait notları belirle ve göster - gerekirse üst konuyu al
            const parentTopicId = parentTopicStack.length >= 2 
              ? parentTopicStack[parentTopicStack.length - 2] // Bir üst klasörün ID'si
              : (parentTopicStack.length === 1 ? parentTopicStack[0] : null);
            
            const parentTopic = parentTopicId 
              ? topics.find(t => t.id === parentTopicId) 
              : null;
            
            if (parentTopic) {
              console.log("Çalışma konusu olarak ayarlandı:", parentTopic.name);
            }
          } else {
            // Çalışma sekmesinden Notlar sekmesine geçiş
            if (practiceParentTopicStack.length > 0) {
              resetParentStack();
              for (const topicId of practiceParentTopicStack) {
                addToParentStack(topicId);
              }
            }
          }
        }}>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-heading font-bold text-gray-900">Flashcardlarım</h1>
          <TabsList>
            <TabsTrigger value="notes">Notlarım</TabsTrigger>
            <TabsTrigger value="practice">Çalışma</TabsTrigger>
          </TabsList>
        </div>
        
        <TabsContent value="notes" className="space-y-4">
          {/* Breadcrumb navigation - Tekrarsız ve iyileştirilmiş */}
          <div className="flex items-center text-sm mb-4 flex-wrap">
            <Button 
              variant="ghost" 
              className="h-8 px-2 text-gray-500 hover:text-gray-900"
              onClick={handleNavigateHome}
            >
              Ana Konular
            </Button>
            
            {/* Konuları benzersiz şekilde göster (tekrar etmesin) */}
            {Array.from(new Set(parentTopicStack)).map((topicId, index) => {
              // Eğer bu konu, konu hiyerarşisinde daha sonra tekrar geliyorsa, atlayalım
              const lastIndexOfTopic = parentTopicStack.lastIndexOf(topicId);
              // Eğer bu, konunun son görünümü değilse atlayalım
              if (lastIndexOfTopic !== parentTopicStack.indexOf(topicId, index)) {
                return null; // Tekrarlanan konuyu atlayalım
              }
              
              return (
                <div key={`breadcrumb-notes-${topicId}-${index}`} className="flex items-center">
                  <span className="mx-1 text-gray-400">/</span>
                  <Button
                    variant="ghost"
                    className="h-8 px-2 text-gray-500 hover:text-gray-900"
                    onClick={() => {
                      // Bu konuma git (sonraki klasörleri kaldır)
                      const topicIndex = parentTopicStack.indexOf(topicId);
                      resetParentStack();
                      // Sadece bu konuma kadar olanları ekle
                      for (let i = 0; i <= topicIndex; i++) {
                        addToParentStack(parentTopicStack[i]);
                      }
                    }}
                  >
                    {getTopicNameById(topicId)}
                  </Button>
                </div>
              );
            })}
          </div>
          
          {/* Action buttons */}
          <div className="flex gap-2 mb-6">
            <Button onClick={handleCreateTopic}>
              <i className="ri-folder-add-line mr-1"></i> Yeni Konu
            </Button>
            <Button onClick={handleCreateFlashcard} variant="outline">
              <i className="ri-add-line mr-1"></i> Yeni Kart
            </Button>
          </div>
          
          {/* Topics grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
            {activeTopics.map((topic) => (
              <div 
                key={topic.id}
                className="group relative bg-white p-4 rounded-lg border border-gray-200 shadow-sm hover:shadow transition-all cursor-pointer"
              >
                <div 
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-gray-500 hover:text-red-500"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteTopic(topic);
                    }}
                  >
                    <i className="ri-delete-bin-line"></i>
                  </Button>
                </div>
                <div 
                  className="flex items-center gap-2"
                  onClick={() => handleOpenTopic(topic)}
                >
                  <div 
                    className="h-10 w-10 rounded-md flex items-center justify-center"
                    style={{ backgroundColor: `${topic.color}` }}
                  >
                    <i className="ri-folder-fill text-white text-xl"></i>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{topic.name}</h3>
                    <p className="text-sm text-gray-500">
                      {flashcards.filter(f => f.topicId === topic.id).length} not kartı • {topics.filter(t => t.parentId === topic.id).length} alt konu
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Separator className="my-6" />
          
          {/* Ana sayfa'da sadece Yapılacaklar Listesi ve Konu Klasörleri */}
          <div className="grid grid-cols-1 gap-6">
            {/* Sadece Ana Sayfa'da Yapılacaklar Listesini Göster */}
            {parentTopicStack.length === 0 ? (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Sol taraf - Yapılacaklar Listesi */}
                  <div className="lg:col-span-2">
                    <TodoList />
                  </div>
                  
                  {/* Sağ taraf - İstatistikler ve İpuçları */}
                  <div className="lg:col-span-1">
                    <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg p-5 border border-blue-100 h-full">
                      <h3 className="font-semibold text-blue-700 mb-3 flex items-center text-lg">
                        <i className="ri-information-line mr-2"></i>
                        Verimli Çalışma İpuçları
                      </h3>
                      
                      <div className="space-y-4">
                        <div className="bg-white/70 p-3 rounded-md">
                          <div className="flex items-center space-x-2 text-blue-800 font-medium mb-1">
                            <i className="ri-calendar-check-line"></i>
                            <span>Günlük Plan Yapın</span>
                          </div>
                          <p className="text-sm text-blue-700">
                            Her gün için yapılacaklar listenizi oluşturun ve öğrenme hedeflerinizi belirleyin.
                          </p>
                        </div>

                        <div className="bg-white/70 p-3 rounded-md">
                          <div className="flex items-center space-x-2 text-blue-800 font-medium mb-1">
                            <i className="ri-time-line"></i>
                            <span>Pomodoro Tekniği</span>
                          </div>
                          <p className="text-sm text-blue-700">
                            25 dakika çalışma, 5 dakika mola vererek odaklanma sürenizi artırın.
                          </p>
                        </div>
                        
                        <div className="bg-white/70 p-3 rounded-md">
                          <div className="flex items-center space-x-2 text-blue-800 font-medium mb-1">
                            <i className="ri-refresh-line"></i>
                            <span>Düzenli Tekrar</span>
                          </div>
                          <p className="text-sm text-blue-700">
                            Öğrendiklerinizi hatırlamak için düzenli tekrar yapın ve kartlarınızı gözden geçirin.
                          </p>
                        </div>
                        
                        <Button variant="link" className="text-blue-600 pl-0 font-medium" size="sm">
                          <i className="ri-arrow-right-line mr-1"></i>
                          Daha Fazla İpucu
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {isFlashcardsLoading ? (
                  [1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="h-20 rounded-lg bg-gray-100 animate-pulse" />
                  ))
                ) : filteredFlashcards.length > 0 ? (
                  filteredFlashcards.map((flashcard: FlashcardType) => (
                    <div key={flashcard.id} className="relative group">
                      <CompactFlashcard 
                        flashcard={flashcard} 
                        onClick={() => handleEditCard(flashcard)}
                      />
                      <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6 bg-white/90 hover:bg-white rounded-full shadow-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditCard(flashcard);
                          }}
                        >
                          <i className="ri-pencil-line text-xs"></i>
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6 bg-white/90 hover:bg-red-50 rounded-full shadow-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCard(flashcard.id);
                          }}
                        >
                          <i className="ri-delete-bin-line text-xs text-red-500"></i>
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex justify-center col-span-full">
                    <Button onClick={handleCreateFlashcard} size="lg" className="mt-6">
                      <i className="ri-add-line mr-1"></i> Yeni Kart Oluştur
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </TabsContent>
        
        <TabsContent value="practice" className="space-y-4">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Çalışmaya Başla</h2>
            <p className="text-gray-600 mb-4">
              Kartlarını gözden geçir, bilgini test et ve öğrenme sürecini hızlandır.
            </p>
            <div className="flex gap-2">
              <Button onClick={handleStartRandomStudy} variant="default">
                <i className="ri-shuffle-line mr-1"></i> Rastgele Çalış
              </Button>
            </div>
          </div>
          
          {/* Practice mode breadcrumb - İyileştirilmiş tam yolu gösteren breadcrumb */}
          <div className="flex items-center text-sm mb-4 flex-wrap">
            <Button 
              variant="ghost" 
              className="h-8 px-2 text-gray-500 hover:text-gray-900"
              onClick={handleResetPracticeNavigation}
            >
              Ana Konular
            </Button>
            
            {/* Konuları benzersiz şekilde göster (tekrar etmesin) */}
            {Array.from(new Set(practiceParentTopicStack)).map((topicId, index) => {
              // Eğer bu konu, konu hiyerarşisinde daha sonra tekrar geliyorsa, atlayalım
              const lastIndexOfTopic = practiceParentTopicStack.lastIndexOf(topicId);
              // Eğer bu, konunun son görünümü değilse atlayalım
              if (lastIndexOfTopic !== practiceParentTopicStack.indexOf(topicId, index)) {
                return null; // Tekrarlanan konuyu atlayalım
              }
              
              return (
                <div key={`breadcrumb-practice-${topicId}-${index}`} className="flex items-center">
                  <span className="mx-1 text-gray-400">/</span>
                  <Button
                    variant="ghost"
                    className="h-8 px-2 text-gray-500 hover:text-gray-900"
                    onClick={() => {
                      // Bu konuma git (sonraki klasörleri kaldır)
                      const topicIndex = practiceParentTopicStack.indexOf(topicId);
                      setPracticeParentTopicStack(practiceParentTopicStack.slice(0, topicIndex + 1));
                    }}
                  >
                    {getTopicNameById(topicId)}
                  </Button>
                </div>
              );
            })}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {getActivePracticeTopics().map((topic) => (
              <ContextMenu key={topic.id}>
                <ContextMenuTrigger>
                  <div 
                    className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all cursor-pointer"
                    onClick={() => handleStudyTopicClick(topic)}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div 
                        className="h-10 w-10 rounded-md flex items-center justify-center"
                        style={{ backgroundColor: topic.color }}
                      >
                        <i className="ri-folder-fill text-white text-xl"></i>
                      </div>
                      <div>
                        <h3 className="font-medium text-lg">{topic.name}</h3>
                        <p className="text-xs text-gray-500">
                          {topics.filter(t => t.parentId === topic.id).length > 0 ? 
                            "Alt konuları görmek için çift tıklayın" : 
                            "Bu konudan çalışmak için tıklayın"}
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Toplam Kart:</span>
                        <span className="font-medium">
                          {flashcards.filter(f => 
                            topics.filter(t => t.parentId === topic.id || t.id === topic.id)
                              .map(t => t.id)
                              .includes(f.topicId)
                          ).length}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Not Sayısı:</span>
                        <span className="font-medium">
                          {flashcards.filter(f => f.topicId === topic.id).length}
                        </span>
                      </div>
                    </div>
                    
                    <Button 
                      onClick={(e) => {
                        e.stopPropagation();
                        startStudyWithTopic(topic);
                      }}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      Bu Konudan Çalış
                    </Button>
                  </div>
                </ContextMenuTrigger>
                <ContextMenuContent>
                  <ContextMenuItem onClick={() => startStudyWithTopic(topic)}>
                    <i className="ri-book-open-line mr-2"></i> Konudan Çalış
                  </ContextMenuItem>
                  <ContextMenuItem onClick={() => handleStartCustomStudy(topic)}>
                    <i className="ri-settings-line mr-2"></i> Özel Çalışma
                  </ContextMenuItem>
                  {topics.filter(t => t.parentId === topic.id).length > 0 && (
                    <ContextMenuItem onClick={() => handleOpenStudyTopic(topic)}>
                      <i className="ri-folder-open-line mr-2"></i> Alt Konuları Göster
                    </ContextMenuItem>
                  )}
                  <ContextMenuItem onClick={() => {
                    setRandomStudyTopic(topic.id);
                    setRandomStudyCount(10);
                    handleStartRandomStudy();
                  }}>
                    <i className="ri-shuffle-line mr-2"></i> Rastgele Çalış
                  </ContextMenuItem>
                </ContextMenuContent>
              </ContextMenu>
            ))}
          </div>
          
          {/* Çalışma sekmesindeki alt konuların kartları */}
          {practiceParentTopicStack.length > 0 && (
            <>
              <Separator className="my-6" />
              <h2 className="text-xl font-semibold mb-4">Bu Konuya Ait Kartlar</h2>
              
              {isFlashcardsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="h-20 rounded-lg bg-gray-100 animate-pulse" />
                  ))}
                </div>
              ) : getFilteredFlashcardsForPractice().length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {getFilteredFlashcardsForPractice().map((flashcard: FlashcardType) => (
                    <CompactFlashcard 
                      key={flashcard.id} 
                      flashcard={flashcard}
                      onClick={() => {
                        // Tek karta geçip çalışma başlatma
                        setRandomFlashcards([flashcard]);
                        setCurrentRandomIndex(0);
                        setIsRandomStudyActive(true);
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 bg-gray-50 rounded-lg">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Not kartı bulunamadı</h3>
                  <p className="text-gray-500 mb-6">
                    Bu konuya ait henüz not kartı eklenmemiş.
                  </p>
                </div>
              )}
            </>
          )}
          
          {getActivePracticeTopics().length === 0 && (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Bu kategoride içerik bulunamadı</h3>
              <p className="text-gray-500">
                Görüntülemek için ana konulardan birini seçin.
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>
      
      {/* New Topic Dialog */}
      <Dialog open={isTopicFormOpen} onOpenChange={setIsTopicFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yeni Konu Oluştur</DialogTitle>
            <DialogDescription>
              {currentParentId 
                ? `"${getCurrentParentName()}" altında yeni bir konu oluşturun.` 
                : "Ana klasörde yeni bir konu oluşturun."}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmitTopic} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="topic-name">Konu Adı</Label>
              <Input 
                id="topic-name"
                placeholder="Konu adını girin" 
                value={newTopicName}
                onChange={(e) => setNewTopicName(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="topic-color">Renk</Label>
              <div className="flex gap-2">
                {["#4F46E5", "#10B981", "#F97316", "#8B5CF6", "#EC4899", "#EF4444"].map(color => (
                  <div
                    key={color}
                    className={`h-8 w-8 rounded-full cursor-pointer transition-all ${
                      newTopicColor === color ? "ring-2 ring-offset-2 ring-gray-400" : ""
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setNewTopicColor(color)}
                  />
                ))}
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsTopicFormOpen(false)}
              >
                İptal
              </Button>
              <Button 
                type="submit" 
                disabled={!newTopicName.trim() || createTopicMutation.isPending}
              >
                {createTopicMutation.isPending ? "Oluşturuluyor..." : "Oluştur"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* Delete Topic Dialog */}
      <Dialog open={isDeleteTopicDialogOpen} onOpenChange={setIsDeleteTopicDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Konuyu Sil</DialogTitle>
            <DialogDescription>
              Bu işlem {topicToDelete?.name} konusunu ve içindeki tüm alt konuları silecektir. Bu işlem geri alınamaz.
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsDeleteTopicDialogOpen(false)}
            >
              İptal
            </Button>
            <Button 
              type="button" 
              variant="destructive"
              onClick={confirmDeleteTopic}
              disabled={deleteTopicMutation.isPending}
            >
              {deleteTopicMutation.isPending ? "Siliniyor..." : "Sil"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Random Study Setup Dialog */}
      <Dialog open={isRandomStudyOpen} onOpenChange={setIsRandomStudyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rastgele Çalışma</DialogTitle>
            <DialogDescription>
              Rastgele kartlarla çalışmak için ayarları yapın.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="study-topic">Konu</Label>
              <Select value={randomStudyTopic?.toString() || "all"} onValueChange={(value) => setRandomStudyTopic(value === "all" ? null : parseInt(value))}>
                <SelectTrigger>
                  <SelectValue placeholder="Tüm konular" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm konular</SelectItem>
                  {topics.filter(t => t.parentId === null).map((topic) => (
                    <SelectItem key={topic.id} value={topic.id.toString()}>
                      {topic.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="study-count">Kart Sayısı</Label>
              <div className="flex gap-2">
                <Select 
                  value={
                    randomStudyCount === 5 || randomStudyCount === 10 || 
                    randomStudyCount === 20 || randomStudyCount === 50 
                      ? randomStudyCount.toString() 
                      : "custom"
                  } 
                  onValueChange={(value) => {
                    if (value === "custom") {
                      // Custom seçildiğinde mevcut değeri koru, sadece UI değişecek
                      return;
                    }
                    setRandomStudyCount(parseInt(value));
                  }}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="10 kart" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 kart</SelectItem>
                    <SelectItem value="10">10 kart</SelectItem>
                    <SelectItem value="20">20 kart</SelectItem>
                    <SelectItem value="50">50 kart</SelectItem>
                    <SelectItem value="custom">Özel sayı...</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min="1"
                  max="500"
                  className="w-24"
                  value={randomStudyCount.toString()}
                  onChange={(e) => {
                    let value = parseInt(e.target.value);
                    if (!isNaN(value) && value > 0) {
                      // Mevcut kart sayısından fazla olan bir değer girilirse, maksimum mevcut kart sayısını kullan
                      const availableCardsCount = randomStudyTopic 
                        ? flashcards.filter(card => card.topicId === randomStudyTopic).length 
                        : flashcards.length;
                      
                      // Maksimum mevcut kart sayısını kontrol et
                      if (value > availableCardsCount) {
                        value = availableCardsCount;
                      }
                      
                      setRandomStudyCount(value);
                    }
                  }}
                />
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsRandomStudyOpen(false)}
            >
              İptal
            </Button>
            <Button 
              type="button" 
              onClick={handleSubmitRandomStudy}
            >
              Başla
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Custom Study Dialog */}
      <Dialog open={isCustomStudyOpen} onOpenChange={setIsCustomStudyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Özel Çalışma</DialogTitle>
            <DialogDescription>
              {selectedStudyTopic ? `"${selectedStudyTopic.name}" konusundan çalışmak için seçenekleri belirleyin.` : "Çalışmak için seçenekleri belirleyin."}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid gap-2">
              <Button
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 px-4"
                onClick={() => {
                  if (selectedStudyTopic) {
                    setRandomStudyTopic(selectedStudyTopic.id);
                    setRandomStudyCount(20);
                    setIsCustomStudyOpen(false);
                    handleSubmitRandomStudy();
                  }
                }}
              >
                <div className="flex flex-col items-start">
                  <span className="font-medium">Yeni kartları artır</span>
                  <span className="text-sm text-gray-500">Bugün çalışacağınız yeni kart limitini artırın</span>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 px-4"
                onClick={() => {
                  if (selectedStudyTopic) {
                    setRandomStudyTopic(selectedStudyTopic.id);
                    setRandomStudyCount(10);
                    setIsCustomStudyOpen(false);
                    handleSubmitRandomStudy();
                  }
                }}
              >
                <div className="flex flex-col items-start">
                  <span className="font-medium">Tekrar kartlarını artır</span>
                  <span className="text-sm text-gray-500">Bugün tekrar edeceğiniz kart limitini artırın</span>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 px-4"
                onClick={() => {
                  if (selectedStudyTopic) {
                    setRandomStudyTopic(selectedStudyTopic.id);
                    setRandomStudyCount(30);
                    setIsCustomStudyOpen(false);
                    handleSubmitRandomStudy();
                  }
                }}
              >
                <div className="flex flex-col items-start">
                  <span className="font-medium">Unutulan kartları tekrar et</span>
                  <span className="text-sm text-gray-500">Unuttuğunuz kartları tekrar çalışın</span>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 px-4"
                onClick={() => {
                  if (selectedStudyTopic) {
                    setRandomStudyTopic(selectedStudyTopic.id);
                    setRandomStudyCount(15);
                    setIsCustomStudyOpen(false);
                    handleSubmitRandomStudy();
                  }
                }}
              >
                <div className="flex flex-col items-start">
                  <span className="font-medium">Önceden çalış</span>
                  <span className="text-sm text-gray-500">Yaklaşan kartları şimdiden çalışın</span>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 px-4"
                onClick={() => {
                  if (selectedStudyTopic) {
                    setRandomStudyTopic(selectedStudyTopic.id);
                    setRandomStudyCount(5);
                    setIsCustomStudyOpen(false);
                    handleSubmitRandomStudy();
                  }
                }}
              >
                <div className="flex flex-col items-start">
                  <span className="font-medium">Yeni kartları önizle</span>
                  <span className="text-sm text-gray-500">Henüz çalışmadığınız kartları görüntüleyin</span>
                </div>
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start text-left h-auto py-3 px-4"
                onClick={() => {
                  if (selectedStudyTopic) {
                    setRandomStudyTopic(selectedStudyTopic.id);
                    setRandomStudyCount(50);
                    setIsCustomStudyOpen(false);
                    handleSubmitRandomStudy();
                  }
                }}
              >
                <div className="flex flex-col items-start">
                  <span className="font-medium">Tüm kartları rastgele çalış</span>
                  <span className="text-sm text-gray-500">Kartları rastgele sırayla çalışın (cram modu)</span>
                </div>
              </Button>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsCustomStudyOpen(false)}
            >
              İptal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Random Study Mode */}
      {isRandomStudyActive && randomFlashcards.length > 0 && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-3xl w-full max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-start p-4 border-b">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-lg">SM2 Tekrar Çalışması</h3>
                  <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded-full">
                    Oturum Modu
                  </span>
                </div>
                
                <div className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                  <span className="font-medium">Kart {currentRandomIndex + 1}/{randomFlashcards.length}</span>
                  <span className="mx-1">•</span>
                  <Badge variant="outline">
                    {getTopicNameById(randomFlashcards[currentRandomIndex].topicId)}
                  </Badge>
                </div>
                
                {/* SM2 İstatistikleri */}
                <div className="mt-2 grid grid-cols-3 gap-2">
                  <div className="bg-gray-100 rounded p-2 text-center">
                    <p className="text-xs text-gray-500">Toplam Kart</p>
                    <p className="font-bold text-lg">{randomFlashcards.length}</p>
                  </div>
                  <div className="bg-gray-100 rounded p-2 text-center">
                    <p className="text-xs text-gray-500">Çalışılan</p>
                    <p className="font-bold text-lg">{Object.keys(cardDifficultyHistory).length}</p>
                  </div>
                  <div className="bg-gray-100 rounded p-2 text-center">
                    <p className="text-xs text-gray-500">Kalan</p>
                    <p className="font-bold text-lg">{randomFlashcards.length - completedCards.length}</p>
                  </div>
                </div>
                
                <div className="mt-2 text-xs text-gray-500 flex flex-col gap-1">
                  <p className="font-medium text-sm text-gray-700">SM2 Spaced Repetition</p>
                  <div className="flex items-center gap-1">
                    <i className="ri-information-line text-blue-500"></i>
                    <span>Kolay → İlk seferde doğru → Tamamlandı</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <i className="ri-error-warning-line text-yellow-500"></i>
                    <span>Orta → 1-2 kez yanlış → Kısa sürede tekrar</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <i className="ri-error-warning-line text-red-500"></i>
                    <span>3 kez üst üste zor/orta → Kolay demek yetmez, doğrulama gerekir</span>
                  </div>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => setIsRandomStudyActive(false)}
              >
                <i className="ri-close-line text-lg"></i>
              </Button>
            </div>
            
            <div className="flex-1 overflow-auto p-4">
              <div className="max-w-xl mx-auto">
                <FlashcardReview
                  flashcard={randomFlashcards[currentRandomIndex]}
                  onNextCard={handleNextRandomCard}
                  sessionMode={true}
                  onDifficultySelect={handleFlashcardReview}
                  difficultyHistory={cardDifficultyHistory}
                />
              </div>
            </div>
            
            {/* We now hide the bottom button since FlashcardReview component has its own buttons */}
          </div>
        </div>
      )}
      
      {/* Flashcard Form */}
      <FlashcardForm 
        isOpen={isFlashcardFormOpen} 
        onClose={() => setIsFlashcardFormOpen(false)}
        flashcard={selectedFlashcard}
      />
    </div>
  );
}
