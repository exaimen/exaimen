import { useState, useRef, useEffect, useMemo, useReducer } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { useWebSocket } from "@/context/WebSocketContext";
import { useAuth } from "@/hooks/use-auth";
import { BackToTopicsButton } from "@/components/HomeButton";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/ThemeToggle";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Flashcard from "@/components/Flashcard";
import FlashcardForm from "@/components/FlashcardForm";
import FlashcardReview from "@/components/FlashcardReview";
import RandomFlashcardReview from "@/components/RandomFlashcardReview";
import FlashcardReviewNew from "@/components/FlashcardReviewNew";
import CompactFlashcard from "@/components/CompactFlashcard";
import AIFlashcardGenerator from "@/components/AIFlashcardGenerator";

import { useAppContext } from "@/context/AppContext";
import { type Flashcard as FlashcardType, type Topic } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";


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
    setStudyMode,
    refreshTopics
  } = useAppContext();
  
  // Statistics Modal Component
  const StatsModal = () => {
    const { lastMessage } = useWebSocket();
    
    const { data: topicStats = { easy: 0, medium: 0, hard: 0 }, refetch: refetchTopicStats } = useQuery<{easy: number, medium: number, hard: number}>({
      queryKey: ["/api/stats/difficulty", currentUser?.id, selectedStatsTopic?.id],
      queryFn: async () => {
        if (!currentUser?.id || currentUser.id <= 0) {
          throw new Error('No valid user ID');
        }
        
        const url = selectedStatsTopic 
          ? `/api/stats/difficulty?userId=${currentUser.id}&topicId=${selectedStatsTopic.id}`
          : `/api/stats/difficulty?userId=${currentUser.id}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch stats');
        return response.json();
      },
      enabled: false, // Sadece manuel çağrı
      retry: false,
      refetchOnWindowFocus: false,
      refetchInterval: false,
      staleTime: Infinity
    });

    // Modal açıldığında istatistikleri yükle
    useEffect(() => {
      if (isStatsModalOpen && currentUser?.id && currentUser.id > 0) {
        console.log("📊 Modal açıldı, istatistikleri yükleniyor...");
        refetchTopicStats();
      }
    }, [isStatsModalOpen, currentUser?.id, refetchTopicStats]);

    // WebSocket dinleyicisi - kart çalışıldığında istatistikleri güncelle
    useEffect(() => {
      if (lastMessage?.type === 'flashcard_reviewed' && isStatsModalOpen && currentUser?.id && currentUser.id > 0) {
        refetchTopicStats();
      }
    }, [lastMessage, isStatsModalOpen, refetchTopicStats, currentUser?.id]);

    const totalCards = topicStats.easy + topicStats.medium + topicStats.hard;

    return (
      <Dialog open={isStatsModalOpen} onOpenChange={setStatsModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <i className="ri-bar-chart-line"></i>
              <span>İstatistikler</span>
            </DialogTitle>
            <DialogDescription>
              {selectedStatsTopic ? `${selectedStatsTopic.name} konusu için detaylı istatistikler` : 'Genel istatistikler'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {selectedStatsTopic && (
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div 
                  className="w-4 h-4 rounded-sm"
                  style={{ backgroundColor: selectedStatsTopic.color }}
                ></div>
                <span className="font-medium">{selectedStatsTopic.name}</span>
              </div>
            )}
            
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {topicStats.easy}
                </div>
                <div className="text-sm text-green-600 dark:text-green-400">Kolay</div>
              </div>
              <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                  {topicStats.medium}
                </div>
                <div className="text-sm text-yellow-600 dark:text-yellow-400">Orta</div>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {topicStats.hard}
                </div>
                <div className="text-sm text-red-600 dark:text-red-400">Zor</div>
              </div>
            </div>
            
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">
                  {totalCards}
                </div>
                <div className="text-sm text-blue-600">Toplam Kart</div>
              </div>
            </div>
            
            {totalCards === 0 && (
              <div className="text-center py-4 text-gray-500">
                <i className="ri-file-text-line text-2xl mb-2"></i>
                <p>Bu konuda henüz kart bulunmuyor</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  };
  
  // Random study session state (must be defined before useEffect)
  const [isRandomStudyActive, setIsRandomStudyActive] = useState(false);
  
  // BASİT ZOR KART SİSTEMİ
  const [hardCardsInSession, setHardCardsInSession] = useState<FlashcardType[]>([]);
  const hardCardsRef = useRef<FlashcardType[]>([]);
  
  // localStorage'dan ana sayfaya gitme yönergesi var mı kontrol et
  useEffect(() => {
    const shouldNavigateHome = localStorage.getItem("navigate_to_home");
    if (shouldNavigateHome === "true" && !isRandomStudyActive) {
      // Ana sayfaya git (ama sadece aktif çalışma oturumu yoksa)
      resetParentStack();
      // İşlem tamamlandı, localStorage'dan temizle
      localStorage.removeItem("navigate_to_home");
    }
  }, [resetParentStack, isRandomStudyActive]);

  // State for flashcard operations
  const [isFlashcardFormOpen, setIsFlashcardFormOpen] = useState(false);
  const [isAIFlashcardGeneratorOpen, setIsAIFlashcardGeneratorOpen] = useState(false);
  const [selectedFlashcard, setSelectedFlashcard] = useState<FlashcardType | undefined>(undefined);
  
  // Statistics modal state
  const [isStatsModalOpen, setStatsModalOpen] = useState(false);
  const [selectedStatsTopic, setSelectedStatsTopic] = useState<Topic | null>(null);
  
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
  
  // Force re-render key
  const [forceRenderKey, setForceRenderKey] = useState(0);
  
  // Prevent duplicate updates
  const [lastProcessedCard, setLastProcessedCard] = useState<number | null>(null);
  
  // Local topic counts state - bypasses React Query cache
  // Use reducer for guaranteed state updates
  const topicCountsReducer = (state: {[key: number]: {total: number, due: number}}, action: {type: 'UPDATE', payload: {[key: number]: {total: number, due: number}}}) => {
    if (action.type === 'UPDATE') {
      return {...action.payload};
    }
    return state;
  };
  const [localTopicCounts, dispatchTopicCounts] = useReducer(topicCountsReducer, {});
  
  // State for topic sharing
  const [isShareTopicOpen, setIsShareTopicOpen] = useState(false);
  const [topicToShare, setTopicToShare] = useState<Topic | null>(null);
  const [shareContent, setShareContent] = useState("");

  // State for review mode (SM2 study)
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [reviewCards, setReviewCards] = useState<FlashcardType[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  
  // Kart zorluklarını takip etmek için state'ler
  const [cardDifficultyHistory, setCardDifficultyHistory] = useState<{[key: number]: string[]}>({});
  
  // OTURUM ÖZEL TEKRAR SİSTEMİ - İKİ KUYRUK
  const [sessionReviewCards, setSessionReviewCards] = useState<FlashcardType[]>([]);
  const [sessionMode, setSessionMode] = useState(false);
  const [sessionDifficultyStats, setSessionDifficultyStats] = useState<{easy: number, medium: number, hard: number}>({easy: 0, medium: 0, hard: 0});
  const [cardTimers, setCardTimers] = useState<{[key: number]: {time: number, difficulty: string}}>({});
  
  // ZAMAN BAZLI TEKRAR SİSTEMİ
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [timedRepeatCards, setTimedRepeatCards] = useState<{[key: number]: NodeJS.Timeout}>({});
  // Bekleme listesindeki kartlar - 10 saniye geçmiş ama henüz eklenmemiş
  const [pendingCards, setPendingCards] = useState<FlashcardType[]>([]);
  
  // YENİ ALGORİTMA - Tam Uygulama
  const [cardStates, setCardStates] = useState<{
    [id: number]: {
      hardCount: number;
      mediumCount: number;
      easyCount: number;
      maxRepeats: number;
      currentRepeats: number;
    };
  }>({});

  // Kart tekrar edilmeli mi kontrolü
  const shouldRepeat = (cardId: number) => {
    const state = cardStates[cardId];
    if (!state) return false;
    
    if (state.easyCount >= 2) return false;
    if ((state.hardCount + state.mediumCount) > state.currentRepeats && state.currentRepeats < state.maxRepeats) {
      return true;
    }
    return false;
  };

  // YENİ ÇÖZÜM: BEKLEMEDE TUTMA SİSTEMİ
  const handleTimedRepeatCard = (cardId: number, delayMinutes: number) => {
    console.log(`⏰ Kart ${cardId} için ${delayMinutes * 60} saniyelik bekleme başlatıldı`);
    
    // Önceki timer varsa temizle
    if (timedRepeatCards[cardId]) {
      clearTimeout(timedRepeatCards[cardId]);
      console.log(`🔧 Önceki timer temizlendi: ${cardId}`);
    }
    
    // Kartı bul
    const card = allFlashcards.find(c => c.id === cardId);
    if (!card) {
      console.log(`❌ Kart ${cardId} bulunamadı!`);
      return;
    }
    
    const timeoutId = setTimeout(() => {
      console.log(`⚡ 10 SANİYE GEÇTİ: Kart ${cardId} bekleme listesine eklendi - henüz sıraya eklenmedi`);
      
      // Kartı bekleme listesine ekle - henüz sıraya ekleme
      setPendingCards(prev => {
        if (prev.find(c => c.id === cardId)) {
          return prev; // Zaten bekleme listesinde
        }
        console.log(`🔄 Kart ${cardId} bekleme listesine eklendi`);
        return [...prev, card];
      });
      
      // Timer'ı temizle
      setTimedRepeatCards(prev => {
        const newTimers = {...prev};
        delete newTimers[cardId];
        return newTimers;
      });
    }, delayMinutes * 60 * 1000);
    
    // Timer'ı sakla
    setTimedRepeatCards(prev => ({
      ...prev,
      [cardId]: timeoutId
    }));
  };

  // SORUN 1 ÇÖZÜMİ: currentCardIndex'i her değişimde logla
  useEffect(() => {
    console.log("🧠 CURRENT CARD INDEX CHANGED:", currentCardIndex);
  }, [currentCardIndex]);
  

  
  // Real-time updates with polling
  const { forceRefresh, lastMessage } = useWebSocket();

  // Get current parent ID
  const currentParentId = parentTopicStack.length === 0 ? null : parentTopicStack[parentTopicStack.length - 1];
  
  // Fetch user's flashcards based on current topic selection
  const requestParams = {
    userId: currentUser?.id,
    topicId: currentParentId, // Eğer bir konu seçilmişse, o konuya ait kartları getir
    includeChildTopics: false // Sadece seçili konuya ait kartları getir, alt konulara ait olanları getirme
  };
  
  // Debug için API parametrelerini göster
  console.log("API isteği parametreleri:", requestParams);
  
  const { data: flashcards = [], isLoading: isFlashcardsLoading } = useQuery<FlashcardType[]>({
    queryKey: [`/api/flashcards?userId=${currentUser?.id}&topicId=${currentParentId}&includeChildTopics=false`],
    enabled: !!currentUser,
    // Use normal fetch behavior, no polling
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true
  });
  
  // Fetch difficulty statistics - disabled to prevent constant API calls
  const { data: difficultyStats = { easy: 0, medium: 0, hard: 0 }, isLoading: isStatsLoading } = useQuery<{easy: number, medium: number, hard: number}>({
    queryKey: ["/api/stats/difficulty", { userId: currentUser?.id }],
    enabled: false, // Sadece modal açıldığında yüklenecek
    refetchOnWindowFocus: false,
    refetchOnMount: false
  });

  // Tüm kartları al (kart sayısı hesabı için)
  const { data: allFlashcards = [] } = useQuery<FlashcardType[]>({
    queryKey: [`/api/flashcards?userId=${currentUser?.id}&topicId=null&includeChildTopics=false`],
    enabled: !!currentUser,
    refetchOnWindowFocus: true,
    refetchOnMount: true
  });

  // Topics with counts query - direkt refetch için
  const { data: topicsWithCounts = [], refetch: refetchTopicsWithCounts } = useQuery({
    queryKey: ['/api/topics-with-counts', { userId: currentUser?.id, forceRenderKey }],
    queryFn: async () => {
      const params = new URLSearchParams({
        userId: String(currentUser?.id || 0)
      });
      const response = await fetch(`/api/topics-with-counts?${params}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to fetch topics with counts');
      return response.json();
    },
    enabled: !!currentUser?.id
  });

  // Update local topic counts when query data changes
  useEffect(() => {
    if (topicsWithCounts.length > 0) {
      const counts: {[key: number]: {total: number, due: number}} = {};
      topicsWithCounts.forEach((topic: any) => {
        counts[topic.id] = {
          total: topic.totalCardCount || 0,
          due: topic.todayCardCount || 0
        };
      });
      dispatchTopicCounts({type: 'UPDATE', payload: counts});
      console.log("📊 Local topic counts updated:", counts);
    }
  }, [topicsWithCounts]);

  // Memoized active card count calculation that updates immediately
  const getActiveCardCount = useMemo(() => {
    return (topicId: number) => {
      const count = localTopicCounts[topicId]?.due || 0;
      console.log(`🔍 Active card count for topic ${topicId}:`, count);
      return count;
    };
  }, [localTopicCounts, forceRenderKey]);

  // Force a complete component re-render when localTopicCounts changes
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  useEffect(() => {
    setRefreshTrigger(prev => prev + 1);
    console.log(`🔄 Component refresh triggered by localTopicCounts change`);
  }, [localTopicCounts]);
  
  // 🧠 Aktif/Pasif Kart Belirleme Algoritması
  const isCardActive = (card: FlashcardType): boolean => {
    // Eğer hiç çalışılmamışsa aktif
    if (!card.lastReviewed) return true;
    
    // Eğer nextReviewDate varsa, o tarihi kontrol et
    if (card.nextReviewDate) {
      const now = new Date();
      const nextReview = new Date(card.nextReviewDate);
      // Eğer next review tarihi henüz gelmemişse pasif
      return now >= nextReview;
    }
    
    // Fallback: Eski algoritma (nextReviewDate yoksa)
    const totalEasy = card.easyCount || 0;
    const totalMedium = card.mediumCount || 0;
    const totalHard = card.hardCount || 0;
    
    let inactiveDays = 0;

    if (totalHard >= 3) {
      inactiveDays = 1;
    }
    else if (totalEasy > 0 && totalMedium === 0 && totalHard === 0) {
      inactiveDays = 4;
    }
    else if (
      (totalMedium >= 2 && totalHard >= 1) ||
      (totalHard >= 2 && totalMedium >= 1)
    ) {
      inactiveDays = 2;
    }
    else if (totalMedium >= 3) {
      inactiveDays = 2;
    }
    else if (
      (totalMedium === 1 && totalHard === 1) ||
      (totalMedium + totalHard >= 1 && totalMedium + totalHard <= 2)
    ) {
      inactiveDays = 2;
    }
    
    const now = new Date();
    const lastReviewedDate = new Date(card.lastReviewed);
    const diffInDays = (now.getTime() - lastReviewedDate.getTime()) / (1000 * 60 * 60 * 24);

    return diffInDays >= inactiveDays;
  };

  // Rekursif olarak bir konuya ve alt konularına ait AKTİF kart sayısını hesapla
  const getActiveCardsInTopicAndSubtopics = (topicId: number): number => {
    // Bu konuya doğrudan ait aktif kartların sayısı
    const directCards = allFlashcards.filter(f => f.topicId === topicId && isCardActive(f)).length;
    
    // Alt konuları bul
    const childTopics = topics.filter(t => t.parentId === topicId);
    
    // Alt konulardaki aktif kartları rekursif olarak say
    const childCards = childTopics.reduce((total, childTopic) => {
      return total + getActiveCardsInTopicAndSubtopics(childTopic.id);
    }, 0);
    
    // Toplam aktif kartlar
    return directCards + childCards;
  };

  // Get current parent name for breadcrumb
  const getCurrentParentName = (): string => {
    if (parentTopicStack.length === 0) return "Ana Konular";
    
    const parentId = parentTopicStack[parentTopicStack.length - 1];
    const parent = topics.find(t => t.id === parentId);
    return parent?.name || "Konu";
  };
  
  // Backend filtreleme tam olarak çalışmıyor, client-side ek filtreleme yapalım
  const filteredFlashcards = flashcards.filter(card => {
    // Ana sayfa (Ana Konular) ise, HİÇ KART GÖSTERMEYELİM - sadece konular görünsün
    if (parentTopicStack.length === 0) {
      return false;
    }
    
    // Seçili konu varsa (örneğin Tesla'dayız), SADECE o konuya ait kartları göster
    // Farklı konulara ait kartları GÖSTERMEYELİM (örneğin İblis kartlarını Tesla içinde göstermeyelim)
    return card.topicId === currentParentId;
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
  
  // Share topic mutation
  const shareTopicMutation = useMutation({
    mutationFn: async (data: { content: string; contentReferenceId: number; contentReferenceType: string }) => {
      const response = await apiRequest("POST", "/api/posts", {
        content: data.content,
        contentReferenceId: data.contentReferenceId,
        contentReferenceType: data.contentReferenceType,
        userId: currentUser?.id,
        type: "topic_share",
        title: `${data.contentReferenceType === 'topic' ? 'Konu' : 'İçerik'} Paylaşımı`
      });
      if (!response.ok) {
        throw new Error("Failed to share topic");
      }
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Konu paylaşıldı!",
        description: "Konunuz Keşfet sayfasında görünecek.",
      });
      setIsShareTopicOpen(false);
      setTopicToShare(null);
      setShareContent("");
    },
    onError: () => {
      toast({
        title: "Hata!",
        description: "Konu paylaşılırken bir hata oluştu.",
        variant: "destructive"
      });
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
  
  // Create flashcards with AI
  const handleCreateWithAI = () => {
    setIsAIFlashcardGeneratorOpen(true);
  };

  // Start study for a specific topic
  const handleStartStudyForTopic = (topic: Topic) => {
    // Get all cards for this topic and its subtopics - sadece aktif kartları al
    const topicCards = allFlashcards.filter(card => {
      // Direct cards
      if (card.topicId === topic.id && isCardActive(card)) return true;
      
      // Cards from subtopics
      const isInSubtopic = (topicId: number): boolean => {
        const childTopics = topics.filter(t => t.parentId === topicId);
        return childTopics.some(child => 
          (card.topicId === child.id && isCardActive(card)) || isInSubtopic(child.id)
        );
      };
      
      return isInSubtopic(topic.id);
    });

    if (topicCards.length === 0) {
      toast({
        title: "Hata",
        description: "Bu konuda çalışılacak aktif kart bulunamadı.",
        variant: "destructive",
      });
      return;
    }

    // ZAMAN BAZLI TEKRAR SİSTEMİ: Oturum zamanını başlat
    setSessionStartTime(Date.now());
    setTimedRepeatCards({});
    setSessionMode(true);
    
    // Start review with all cards from this topic
    setReviewCards(topicCards);
    setCurrentCardIndex(0);
    setShowAnswer(false);
    setIsReviewMode(true);
  };

  // Handle random study from topic (with card count selection)
  const handleRandomStudyFromTopic = (topic: Topic) => {
    // Get all cards from this topic and its subtopics - TÜM kartları al (aktif/pasif bakmadan)
    const topicCards = allFlashcards.filter(card => {
      // Direct cards
      if (card.topicId === topic.id) return true;
      
      // Cards from subtopics
      const isInSubtopic = (topicId: number): boolean => {
        const childTopics = topics.filter(t => t.parentId === topicId);
        return childTopics.some(child => 
          card.topicId === child.id || isInSubtopic(child.id)
        );
      };
      
      return isInSubtopic(topic.id);
    });

    if (topicCards.length === 0) {
      toast({
        title: "Hata",
        description: "Bu konuda çalışılacak kart bulunamadı.",
        variant: "destructive",
      });
      return;
    }

    // Set topic for random study and open selection dialog
    setRandomStudyTopic(topic.id);
    setRandomStudyCount(Math.min(10, topicCards.length));
    setIsRandomStudyOpen(true);
  };

  // BASİT ÇÖZÜM - Repeat card event listener
  useEffect(() => {
    const handleRepeatCard = (event: CustomEvent) => {
      const { card, difficulty } = event.detail;
      console.log(`🎯 BASİT ÇÖZÜM - Zor kart listenin sonuna ekleniyor: ${card.id}`);
      
      // ZOR KARTI MEVCUT INDEX'TEN SONRA ÖNCE GETIRIR
      setRandomFlashcards(prev => {
        // Kart zaten listede var mı?
        if (!prev.find(c => c.id === card.id)) {
          // Mevcut index'ten sonra hemen ekle
          const currentCards = prev.slice(0, currentRandomIndex + 1);
          const remainingCards = prev.slice(currentRandomIndex + 1);
          const newList = [...currentCards, card, ...remainingCards];
          console.log(`✅ Zor kart ${card.id} sonraki sıraya eklendi! Index: ${currentRandomIndex + 1}, Toplam: ${newList.length}`);
          return newList;
        } else {
          console.log(`⚠️ Kart ${card.id} zaten listede var`);
          return prev;
        }
      });
      
      console.log(`🎯 Zor kart eklendi - Index değişmedi: ${currentRandomIndex}`);
    };

    window.addEventListener('repeat-card', handleRepeatCard as EventListener);
    return () => window.removeEventListener('repeat-card', handleRepeatCard as EventListener);
  }, []);

  // Timer effect to check for cards that need to be reshown
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      Object.entries(cardTimers).forEach(([cardIdStr, timer]) => {
        const cardId = parseInt(cardIdStr);
        const timePassed = now - timer.time;
        
        // Hard cards: 5 minutes (300000ms), Medium cards: 10 minutes (600000ms)
        const threshold = timer.difficulty === 'hard' ? 300000 : 600000;
        
        if (timePassed >= threshold) {
          // Find the card and add it back to current review if not already there
          const card = hardCardsInSession.find(c => c.id === cardId);
          if (card && currentCardIndex < reviewCards.length - 1) {
            // Insert the card right after current position
            setReviewCards(prev => {
              const newCards = [...prev];
              newCards.splice(currentCardIndex + 1, 0, card);
              return newCards;
            });
            
            // Remove from timers
            setCardTimers(prev => {
              const newTimers = {...prev};
              delete newTimers[cardId];
              return newTimers;
            });
            
            console.log(`⏰ Card ${cardId} (${timer.difficulty}) reshown after ${Math.round(timePassed/60000)} minutes`);
          }
        }
      });
    }, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, [cardTimers, hardCardsInSession, currentCardIndex, reviewCards]);

  // WebSocket listener for flashcard review updates
  useEffect(() => {
    const handleMessage = (data: any) => {
      if (data.type === 'flashcard_reviewed') {
        const { flashcard } = data.payload;
        
        // Update local topic counts immediately by refetching server data
        if (flashcard.topicId) {
          console.log(`🔄 LOCAL UPDATE: Refetching topic counts after card ${flashcard.id} review`);
          refetchTopicsWithCounts();
          
          // IMMEDIATE CALCULATION - Move from lastMessage handler to here
          console.log(`🚀 MOVING IMMEDIATE CALCULATION TO ACTIVE HANDLER for card ${flashcard.id}`);
          
          // Also invalidate flashcard cache for immediate active card count updates
          queryClient.invalidateQueries({ 
            queryKey: [`/api/flashcards`],
            exact: false 
          });
          
          // Update local flashcard data immediately with WebSocket data
          queryClient.setQueryData([`/api/flashcards`], (oldData: any) => {
            if (!oldData) return oldData;
            return oldData.map((card: any) => 
              card.id === flashcard.id ? flashcard : card
            );
          });
          
          // Force immediate component re-render with state change
          setTimeout(() => {
            console.log(`🔄 IMMEDIATE: Recalculating topic counts after card ${flashcard.id} review`);
            
            // Get fresh flashcard data from cache
            const freshFlashcards = queryClient.getQueryData(['/api/flashcards']) as any[];
            if (freshFlashcards && topicsWithCounts.length > 0) {
              const now = new Date();
              const counts: {[key: number]: {total: number, due: number}} = {};
              
              // Initialize all topics
              topicsWithCounts.forEach((topic: any) => {
                counts[topic.id] = { total: 0, due: 0 };
              });
              
              // Count cards per topic using fresh data
              freshFlashcards.forEach((card: any) => {
                if (counts[card.topicId] !== undefined) {
                  counts[card.topicId].total++;
                  
                  // Check if card is active (due today)
                  const isActive = card.difficulty === 'new' || 
                    (card.nextReviewDate && new Date(card.nextReviewDate) <= now);
                  
                  if (isActive) {
                    counts[card.topicId].due++;
                  }
                }
              });
              
              console.log(`📊 IMMEDIATE fresh counts:`, counts);
              
              // Force multiple state updates and complete component remount
              dispatchTopicCounts({type: 'UPDATE', payload: counts});
              setForceRenderKey(prev => prev + 1);
              setRefreshTrigger(prev => prev + 1);
              
              // IMMEDIATE Direct DOM manipulation
              console.log(`🔧 Attempting direct DOM updates for ${Object.keys(counts).length} topics`);
              Object.keys(counts).forEach(topicIdStr => {
                const topicId = parseInt(topicIdStr);
                const element = document.getElementById(`topic-count-${topicId}`);
                if (element) {
                  const oldValue = element.textContent;
                  element.textContent = counts[topicId].due.toString();
                  console.log(`🎯 Direct DOM update: topic ${topicId} changed from ${oldValue} to ${counts[topicId].due}`);
                } else {
                  console.log(`❌ Element topic-count-${topicId} not found in DOM`);
                }
              });
              
              // Force complete UI reconstruction
              setTimeout(() => {
                setForceRenderKey(prev => prev + 1);
                setRefreshTrigger(prev => prev + 1);
                console.log(`✅ FORCE complete UI reconstruction`);
              }, 20);
              
              console.log(`✅ IMMEDIATE update complete`);
            }
          }, 10);
        }
        
        // If this is a session mode easy rating, check if card should be removed
        if (flashcard.difficulty === 'easy') {
          const hardMediumCount = (flashcard.hardCount || 0) + (flashcard.mediumCount || 0);
          const easyCount = flashcard.easyCount || 0;
          
          console.log(`📊 WebSocket received card ${flashcard.id}: hardCount=${flashcard.hardCount}, mediumCount=${flashcard.mediumCount}, easyCount=${flashcard.easyCount}`);
          
          if (hardMediumCount >= 1 && easyCount >= 2) {
            // Card has hard/medium ratings and now has 2+ easy ratings - remove from session
            setHardCardsInSession(prev => {
              const newList = prev.filter(c => c.id !== flashcard.id);
              setTimeout(() => {
                hardCardsRef.current = newList;
              }, 0);
              return newList;
            });
            setCardTimers(prev => {
              const newTimers = {...prev};
              delete newTimers[flashcard.id];
              return newTimers;
            });
            console.log(`✅ Card ${flashcard.id} removed from session after 2 easy ratings (server data)`);
          }
        }
      }
    };

    // Add WebSocket message listener
    window.addEventListener('websocket-message', handleMessage);
    
    return () => {
      window.removeEventListener('websocket-message', handleMessage);
    };
  }, []);

  // WebSocket listener using lastMessage hook
  useEffect(() => {
    if (lastMessage) {
      // Handle flashcard reviewed
      if (lastMessage.type === 'flashcard_reviewed') {
        const { flashcard } = lastMessage.payload;
        
        // Update local topic counts and flashcard data immediately by refetching server data
        if (flashcard.topicId) {
          console.log(`🔄 LOCAL UPDATE: Refetching topic counts and flashcard data after card ${flashcard.id} review`);
          console.log(`🔍 DEBUGGING: This is the lastMessage WebSocket handler`);
          refetchTopicsWithCounts();
          
          // Also invalidate flashcard cache for immediate active card count updates
          queryClient.invalidateQueries({ 
            queryKey: [`/api/flashcards`],
            exact: false 
          });
          
          // Update local flashcard data immediately with WebSocket data
          queryClient.setQueryData([`/api/flashcards`], (oldData: any) => {
            if (!oldData) return oldData;
            return oldData.map((card: any) => 
              card.id === flashcard.id ? flashcard : card
            );
          });
          
          // Force immediate component re-render with state change
          console.log(`🚀 Starting immediate calculation for card ${flashcard.id}`);
          
          // IMMEDIATE DOM CALCULATION WITHOUT TIMEOUT
          console.log(`🔄 IMMEDIATE: Direct calculation for card ${flashcard.id} review (no timeout)`);
          
          // Get fresh flashcard data from cache immediately
          const freshFlashcards = queryClient.getQueryData(['/api/flashcards']) as any[];
          if (freshFlashcards && topicsWithCounts.length > 0) {
            const now = new Date();
            const counts: {[key: number]: {total: number, due: number}} = {};
            
            // Initialize all topics
            topicsWithCounts.forEach((topic: any) => {
              counts[topic.id] = { total: 0, due: 0 };
            });
            
            // Count cards per topic using fresh data
            freshFlashcards.forEach((card: any) => {
              if (counts[card.topicId] !== undefined) {
                counts[card.topicId].total++;
                
                // Check if card is active (due today)
                const isActive = card.difficulty === 'new' || 
                  (card.nextReviewDate && new Date(card.nextReviewDate) <= now);
                
                if (isActive) {
                  counts[card.topicId].due++;
                }
              }
            });
            
            console.log(`📊 IMMEDIATE (no timeout): Fresh counts calculated:`, counts);
            
            // IMMEDIATE Direct DOM manipulation without setTimeout
            console.log(`🔧 IMMEDIATE DOM: Direct update başlıyor for ${Object.keys(counts).length} topics`);
            Object.keys(counts).forEach(topicIdStr => {
              const topicId = parseInt(topicIdStr);
              const element = document.getElementById(`topic-count-${topicId}`);
              if (element) {
                const oldValue = element.textContent;
                element.textContent = counts[topicId].due.toString();
                console.log(`🎯 IMMEDIATE DOM: topic ${topicId} değişti ${oldValue} → ${counts[topicId].due}`);
              } else {
                console.log(`❌ IMMEDIATE: Element topic-count-${topicId} DOM'da bulunamadı`);
              }
            });
            
            // Force state updates
            dispatchTopicCounts({type: 'UPDATE', payload: counts});
            setForceRenderKey(prev => prev + 1);
            setRefreshTrigger(prev => prev + 1);
            
            console.log(`✅ IMMEDIATE: DOM update tamamlandı (timeout yok)`);
          } else {
            console.log(`⚠️ IMMEDIATE: Veriler henüz hazır değil - flashcards: ${!!freshFlashcards}, topics: ${!!topicsWithCounts}`);
          }
        }
      }
      
      // Update for cards added to hard cards in session
      if (data?.type === 'flashcard_reviewed' && data?.payload?.flashcard) {
        const flashcard = data.payload.flashcard;
        
        // If card reviewed as hard or medium, add to hard cards session
        if (flashcard.difficulty === 'hard' || flashcard.difficulty === 'medium') {
          console.log(`📊 WebSocket received card ${flashcard.id}: hardCount=${flashcard.hardCount}, mediumCount=${flashcard.mediumCount}, easyCount=${flashcard.easyCount}`);
        }
        
        setHardCardsInSession(prev => {
          const exists = prev.find(c => c.id === flashcard.id);
          if (!exists) {
            const newSession = [...prev, flashcard];
            hardCardsRef.current = newSession;
            return newSession;
          }
          return prev;
        });
        
        setCardTimers(prev => ({
          ...prev,
          [flashcard.id]: flashcard.nextReviewDate
        }));
      }
    }
  }, [lastMessage, lastProcessedCard]);

  // Handle incoming WebSocket messages for general updates
  useEffect(() => {
    if (lastMessage !== null) {
      try {
        const data = JSON.parse(lastMessage.data);
        console.log(`📡 WebSocket mesaj alındı:`, data.type, data);
        
        // Update last processed card reference
        if (data?.type === 'flashcard_reviewed' && data?.payload?.flashcard) {
          setLastProcessedCard(data.payload.flashcard.id);
        }
        
        // Handle live sync messages
        if (data.type === 'live_sync' && data.payload?.action === 'refetch_all') {
          console.log('🔄 Live sync tetiklendi: Tüm veriler yeniden çekiliyor');
          refetchTopicsWithCounts();
          queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
          
          setForceRenderKey(prev => prev + 1);
        }
        
        if (data.isFinalSync) {
          console.log(`📤 Final sync mesajı alındı:`, data.type);
          refreshTopics();
        }
      } catch (error) {
        console.error('WebSocket mesaj parse hatası:', error);
      }
    }
  }, [lastMessage, refreshTopics]);

  // Get filtered flashcards for current practice mode
  const getFilteredFlashcardsForPractice = () => {
    if (isReviewMode) return reviewCards;
    if (isRandomStudyActive) return randomFlashcards;
    return allFlashcards?.filter(c => {
      if (!practiceTopicId) return true;
      if (!includeChildTopics) return c.topicId === practiceTopicId;
      
      // Find all descendant topic IDs
      const getTopicWithChildren = (topicId: number): number[] => {
        const result = [topicId];
        allFlashcards?.forEach(fc => {
          if (fc.topicId && !result.includes(fc.topicId)) {
            result.push(fc.topicId);
          }
        });
        return result;
      };
      
      return getTopicWithChildren(practiceTopicId).includes(c.topicId);
    }) || [];
  };

  const calculateCardsInSessionForPractice = () => {
    if (isReviewMode) return cardStates;
    
    // For study mode, get cards for current topic
    if (practiceTopicId && !isReviewMode) {
      const topicCards = allFlashcards?.filter(c => {
        if (!includeChildTopics) return c.topicId === practiceTopicId;
        
        const getTopicWithChildren = (topicId: number): number[] => {
          const result = [topicId];
          return result;
        };
        
        return getTopicWithChildren(practiceTopicId).includes(c.topicId);
      }) || [];
      
      return topicCards.length;
    }
    
    return 0;
  };

  // Rest of useEffect and functions
  useEffect(() => {
    if (lastMessage !== null) {
      try {
        const data = JSON.parse(lastMessage.data);
        console.log('WebSocket mesaj alındı:', data);
        
        if (data.type === 'flashcard_created') {
          console.log('Yeni kart oluşturuldu!', data.payload);
          console.log('Veriler yenileniyor...');
          
          queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
          refetchTopicsWithCounts();
        }
        
        if (data.type === 'flashcard_reviewed') {
          const flashcard = data.payload.flashcard;
          
          // Mark for hard cards session tracking
          if (flashcard.difficulty === 'hard' || flashcard.difficulty === 'medium') {
            setHardCardsInSession(prev => {
              const exists = prev.find(c => c.id === flashcard.id);
              if (!exists) {
                return [...prev, flashcard];
              }
              return prev;
            });
          }
          
          // Update card timers
          setCardTimers(prev => ({
            ...prev,
            [flashcard.id]: flashcard.nextReviewDate
          }));
          
          // Update the flashcard in the current arrays
          if (isReviewMode) {
            setReviewCards(prev => prev.map(card => 
              card.id === flashcard.id ? flashcard : card
            ));
            // Update hardCardsRef immediately
            hardCardsRef.current = hardCardsRef.current || [];
            hardCardsRef.current.push(flashcard);
          } else if (isRandomStudyActive) {
            setRandomFlashcards(prev => prev.map(card => 
              card.id === flashcard.id ? flashcard : card
            ));
          }
          
          // Invalidate and refetch data after review
          queryClient.invalidateQueries({ 
            queryKey: ['/api/flashcards'],
            exact: false 
          });
          
          setCardStates(prev => ({
            ...prev,
            [flashcard.id]: flashcard
          }));
          
          refetchTopicsWithCounts();
        }
      } catch (error) {
        console.error('WebSocket mesaj parse hatası:', error);
      }
    }
  }, [lastMessage, queryClient, refetchTopicsWithCounts]);

  // Session completion check
  const checkSessionCompletion = () => {
    if (sessionMode && isReviewMode) {
      const currentCard = reviewCards[currentCardIndex];
      const hardCards = hardCardsInSession;
      
      if (currentCardIndex >= reviewCards.length - 1) {
        console.log('Session tamamlandı!');
        
        setIsReviewMode(false);
        setSessionMode(null);
        setSessionStartTime(null);
        setTimedRepeatCards([]);
        setPendingCards([]);
        
        // Final refetch after session completion
        refetchTopicsWithCounts();
        queryClient.invalidateQueries({ 
          queryKey: ['/api/flashcards'],
          exact: false 
        });
        
        // Final topic count refetch
        refetchTopicsWithCounts();
      }
    }
    
    // Check for random study mode completion
    if (sessionMode && isReviewMode === false && isRandomStudyActive) {
      console.log('Random çalışma modu kontrolü');
      
      // Final refetch after session
      refetchTopicsWithCounts();
    }
  };

  // Functions
  const handleEditCard = (flashcard: FlashcardType) => {
    setSelectedFlashcard(flashcard);
    setIsFlashcardFormOpen(true);
  };

  const handleDeleteCard = async (flashcardId: number) => {
    await deleteFlashcardMutation.mutateAsync(flashcardId);
  };

  const handleCreateTopic = () => {
    setIsTopicFormOpen(true);
  };

  const handleTopicCreated = async (data: { name: string; parentId?: number; color: string }) => {
    console.log('Yeni konu oluşturuluyor:', newTopicName);
    await createTopicMutation.mutateAsync(data);
  };

  const handleShareTopic = (topic: Topic) => {
    setTopicToShare(topic);
    setShareContent("");
    setIsShareTopicOpen(true);
  };

  const handleShareSubmit = async () => {
    if (topicToShare && shareContent.trim()) {
      await shareTopicMutation.mutateAsync({
        content: shareContent,
        topicId: topicToShare.id
      });
    }
  };

  const handleDeleteTopic = (topic: Topic) => {
    setTopicToDelete(topic);
    setIsDeleteTopicDialogOpen(true);
  };

  const confirmDeleteTopic = async () => {
    if (topicToDelete) {
      await deleteTopicMutation.mutateAsync(topicToDelete.id);
    }
    setIsDeleteTopicDialogOpen(false);
  };

  const handleRandomStudy = (topic: Topic) => {
    setIsRandomStudyOpen(true);
    setRandomStudyTopic(topic);
  };

  const handleRandomStudySubmit = () => {
    if (randomStudyTopic) {
      // Get cards for topic
      const topicCards = flashcards?.filter(card => card.topicId === randomStudyTopic.id) || [];
      
      // Filter only flashcards (not image cards)
      const flashcardsOnly = topicCards.filter(card => 
        card.question && card.answer && !card.hasMedia
      );
      
      if (flashcardsOnly.length === 0) {
        toast({
          title: "Hata",
          description: "Bu konuda çalışacak flashcard bulunamadı.",
          variant: "destructive"
        });
        return;
      }
      
      const count = Math.min(randomStudyCount, flashcardsOnly.length);
      const shuffled = [...flashcardsOnly].sort(() => Math.random() - 0.5);
      const selected = shuffled.slice(0, count);
      
      setRandomFlashcards(selected);
      setCurrentRandomIndex(0);
      setIsRandomStudyOpen(false);
      setIsRandomStudyActive(true);
    } else {
      setIsRandomStudyOpen(false);
    }
  };

  // Track difficulty history for session analytics
  const trackDifficultyChange = (cardId: number, difficulty: string) => {
    setCardDifficultyHistory(prev => ({
      ...prev,
      [cardId]: [
        ...(prev[cardId] || []),
        {
          difficulty,
          timestamp: new Date().toISOString(),
          sessionType: isReviewMode ? 'review' : 'study'
        }
      ]
    }));
  };

  // Get analytics for current session
  const getSessionAnalytics = () => {
    const allEntries = Object.values(cardDifficultyHistory).flat();
    const sessionEntries = allEntries.filter(entry => {
      if (!sessionStartTime) return false;
      return new Date(entry.timestamp) >= sessionStartTime;
    });
    
    return {
      totalCards: sessionEntries.length,
      easyCount: sessionEntries.filter(e => e.difficulty === 'easy').length,
      mediumCount: sessionEntries.filter(e => e.difficulty === 'medium').length,
      hardCount: sessionEntries.filter(e => e.difficulty === 'hard').length,
      sessionDuration: sessionStartTime ? 
        Math.round((Date.now() - sessionStartTime.getTime()) / 1000 / 60) : 0
    };
  };

  // Random study navigation
  const handleRandomNext = () => {
    if (currentRandomIndex < randomFlashcards.length - 1) {
      // Add current card to pending if it was marked as hard
      const currentCard = randomFlashcards[currentRandomIndex];
      if (pendingCards.some(c => c.id === currentCard.id)) {
        setRandomFlashcards(prev => [...prev, currentCard]);
      }
      
      setCurrentRandomIndex(currentRandomIndex + 1);
    } else {
      // Check if there are pending cards
      if (pendingCards.length > 0) {
        console.log('Zor kartlar tekrar ediliyor:', pendingCards.length);
        // Add pending cards back to the deck
        setPendingCards([]);
      } else {
        // Session completed
        setIsRandomStudyActive(false);
        setSessionMode(null);
        setSessionStartTime(null);
        setTimedRepeatCards([]);
        setPendingCards([]);
        
        // Final data refresh
        refetchTopicsWithCounts();
        queryClient.invalidateQueries({ queryKey: ['/api/flashcards'] });
        
        refetchTopicsWithCounts();
      }
    }
  };

  const addHardCard = (card: FlashcardType) => {
    setHardCardsInSession(prev => {
      const exists = prev.find(c => c.id === card.id);
      if (!exists) {
        return [...prev, card];
      }
      return prev;
    });
  };

  // Topic navigation functions
  const getTopicWithCounts = (topicId: number) => {
    return topics?.find(t => t.id === topicId);
  };

  const handleStudyTopicClick = (topic: Topic) => {
    // Prevent double click interference
    if (doubleClickTimeout) {
      clearTimeout(doubleClickTimeout);
      setDoubleClickTimeout(null);
      
      // Double click - start practice immediately
      handleOpenStudyTopic(topic);
      setSelectedStudyTopic(topic);
    } else {
      // Single click - set timeout for delayed action
      setDoubleClickTimeout(setTimeout(() => {
        handleOpenTopic(topic);
        setDoubleClickTimeout(null);
      }, 300));
    }
  };



  const handleBackToParentTopic = () => {
    if (practiceParentTopicStack.length > 0) {
      setPracticeParentTopicStack(practiceParentTopicStack.slice(0, -1));
    }
  };

  const handleBackToAllTopics = () => {
    setPracticeParentTopicStack([]);
  };

  const getCurrentTopicPath = () => {
    if (practiceParentTopicStack.length === 0) return "Tüm Konular";
    
    return practiceParentTopicStack[practiceParentTopicStack.length - 1].name;
  };

  // Get filtered topics based on current navigation
  const getFilteredTopics = () => {
    const allTopics = topics || [];
    
    if (practiceParentTopicStack.length === 0) {
      // Show top-level topics
      return allTopics.filter(topic => !topic.parentId);
    } else {
      // Show child topics of current parent
      const currentParent = practiceParentTopicStack[practiceParentTopicStack.length - 1];
      return allTopics.filter(topic => topic.parentId === currentParent.id);
    }
  };

  // Get active cards count for topic
  const getActiveCardsCount = (topicId: number) => {
    if (!flashcards) return 0;
    
    const topicFlashcards = flashcards.filter(card => card.topicId === topicId);
    return topicFlashcards.filter(card => isCardActive(card)).length;
  };

  // Get total cards count for topic  
  const getTotalCardsCount = (topicId: number) => {
    if (!flashcards) return 0;
    
    return flashcards.filter(card => card.topicId === topicId).length;
  };

  const isCardActive = (card: FlashcardType): boolean => {
    if (card.difficulty === 'new') return true;
    if (!card.nextReviewDate) return true;
    
    const nextReview = new Date(card.nextReviewDate);
    const now = new Date();
    
    return nextReview <= now;
  };

  const handleStartStudyForTopic = (topic: Topic) => {
    // Reset all study states
    setCardStates({});
    setHardCardsInSession([]);
    hardCardsRef.current = [];
    setCardDifficultyHistory({});
    
    // Set up study session
    setSessionStartTime(new Date());
    setTimedRepeatCards([]);
    setPendingCards([]);
    setSessionMode('study');
    
    setRandomFlashcards([]);
    setCurrentRandomIndex(0);
    setIsRandomStudyActive(false);
  };

  const getTopicWithActiveCards = () => {
    return topics?.find(t => getActiveCardsCount(t.id) > 0);
  };

  const getSubTopics = (parentId: number) => {
    return topics?.filter(t => t.parentId === parentId) || [];
  };

  const handleStartCustomStudy = (topic: Topic) => {
    setSelectedStudyTopic(topic);
    setIsCustomStudyOpen(true);
  };
              const now = new Date();
              const counts: {[key: number]: {total: number, due: number}} = {};
              
              // Initialize all topics
              topicsWithCounts.forEach((topic: any) => {
                counts[topic.id] = { total: 0, due: 0 };
              });
              
              // Count cards per topic using fresh data
              freshFlashcards.forEach((card: any) => {
                if (counts[card.topicId] !== undefined) {
                  counts[card.topicId].total++;
                  
                  // Check if card is active (due today)
                  const isActive = card.difficulty === 'new' || 
                    (card.nextReviewDate && new Date(card.nextReviewDate) <= now);
                  
                  if (isActive) {
                    counts[card.topicId].due++;
                  }
                }
              });
              
              console.log(`📊 IMMEDIATE fresh counts:`, counts);
              
              // Force multiple state updates and complete component remount
              dispatchTopicCounts({type: 'UPDATE', payload: counts});
              setForceRenderKey(prev => prev + 1);
              setRefreshTrigger(prev => prev + 1);
              
              // IMMEDIATE Direct DOM manipulation
              console.log(`🔧 Attempting direct DOM updates for ${Object.keys(counts).length} topics`);
              Object.keys(counts).forEach(topicIdStr => {
                const topicId = parseInt(topicIdStr);
                const element = document.getElementById(`topic-count-${topicId}`);
                if (element) {
                  const oldValue = element.textContent;
                  element.textContent = counts[topicId].due.toString();
                  console.log(`🎯 Direct DOM update: topic ${topicId} changed from ${oldValue} to ${counts[topicId].due}`);
                } else {
                  console.log(`❌ Element topic-count-${topicId} not found in DOM`);
                }
              });
              
              // Force complete UI reconstruction
              setTimeout(() => {
                setForceRenderKey(prev => prev + 1);
                setRefreshTrigger(prev => prev + 1);
                console.log(`✅ FORCE complete UI reconstruction`);
              }, 20);
              
              console.log(`✅ IMMEDIATE update complete`);
            }
          }, 10);
        }
        
        // If this is a session mode easy rating, check if card should be removed
        if (flashcard.difficulty === 'easy') {
          const hardMediumCount = (flashcard.hardCount || 0) + (flashcard.mediumCount || 0);
          const easyCount = flashcard.easyCount || 0;
          
          console.log(`📊 WebSocket received card ${flashcard.id}: hardCount=${flashcard.hardCount}, mediumCount=${flashcard.mediumCount}, easyCount=${flashcard.easyCount}`);
          
          if (hardMediumCount >= 1 && easyCount >= 2) {
            // Card has hard/medium ratings and now has 2+ easy ratings - remove from session
            setHardCardsInSession(prev => {
              const newList = prev.filter(c => c.id !== flashcard.id);
              setTimeout(() => {
                hardCardsRef.current = newList;
              }, 0);
              return newList;
            });
            setCardTimers(prev => {
              const newTimers = {...prev};
              delete newTimers[flashcard.id];
              return newTimers;
            });
            console.log(`✅ Card ${flashcard.id} removed from session after 2 easy ratings (server data)`);
          }
        }
      }
      
      // Handle new flashcard created - refresh topic counts
      if (lastMessage.type === 'flashcard_created' || 
          (lastMessage.type === 'flashcards' && lastMessage.action === 'create')) {
        
        const cardId = lastMessage.payload?.id;
        console.log('🎯 WebSocket flashcard mesajı yakalandı:', cardId, lastMessage.type);
        
        // Prevent duplicate processing for same card
        if (cardId && lastProcessedCard === cardId) {
          console.log('⏭️ Bu kart zaten işlendi, atlıyor...', cardId);
          return;
        }
        
        console.log('🔄 Yeni kart oluşturuldu, konu sayıları yenileniyor...', lastMessage);
        
        // Mark this card as processed
        if (cardId) {
          setLastProcessedCard(cardId);
        }
        
        // Hızlı güncelleme: Sadece topic counts'u invalidate et
        console.log('🔄 Hızlı güncelleme başlatılıyor...');
        
        setTimeout(() => {
          console.log('✅ Topic sayıları köklü güncelleniyor');
          // Cache'i tamamen temizle ve fresh data çek
          queryClient.removeQueries({ queryKey: ['/api/topics-with-counts'] });
          queryClient.clear();
          // Component'i zorla yeniden render et
          setForceRenderKey(prev => prev + 1);
        }, 200);
      }
      
      // Debug: Log all received WebSocket messages
      console.log('📡 WebSocket mesaj alındı:', lastMessage.type, lastMessage);
    }
  }, [lastMessage, queryClient, refreshTopics]);

  // YENİ ALGORİTMA - Kodbekod Uygulama
  const handleFlashcardReview = (cardId: number, difficulty: string) => {
    console.log(`🚀🚀🚀 MY ALGORITHM FUNCTION CALLED - Card: ${cardId}, Difficulty: ${difficulty}`);
    console.log(`📊 Current mode - isReviewMode: ${isReviewMode}, isRandomStudyActive: ${isRandomStudyActive}`);
    console.log(`📊 Current arrays - reviewCards: ${reviewCards.length}, randomFlashcards: ${randomFlashcards.length}`);
    
    // CRITICAL DEBUG: Her button click'inde difficulty'yi logla
    if (difficulty === "hard") {
      console.log(`🚨🚨🚨 ZOR BUTON ALGILAN DI! HARD DIFFICULTY DETECTED!`);
    } else if (difficulty === "medium") {
      console.log(`🟡🟡🟡 ORTA BUTON ALGILAN DI! MEDIUM DIFFICULTY DETECTED!`);
    } else if (difficulty === "easy") {
      console.log(`🟢🟢🟢 KOLAY BUTON ALGILAN DI! EASY DIFFICULTY DETECTED!`);
    }
    
    // ZOR/ORTA KARTLAR İÇİN YENİ ZAMANLAR
    if (sessionMode && sessionStartTime && difficulty === "hard") {
      const delayMinutes = 0.5; // 30 saniye
      console.log(`⏰ ZOR KART TESPIT EDİLDİ! ${difficulty.toUpperCase()} KART ${cardId}: 30 saniye sonra tekrar`);
      handleTimedRepeatCard(cardId, delayMinutes);
    } else if (sessionMode && sessionStartTime && difficulty === "medium") {
      const delayMinutes = 1; // 1 dakika
      console.log(`⏰ ORTA KART TESPIT EDİLDİ! ${difficulty.toUpperCase()} KART ${cardId}: 1 dakika sonra tekrar`);
      handleTimedRepeatCard(cardId, delayMinutes);
    } else if (sessionMode && difficulty === "easy") {
      console.log(`✅ KOLAY KART ${cardId}: Zaman bazlı sistemden çıkarılıyor`);
    }
    
    // Look in all possible arrays to find the card
    const currentCards = isReviewMode ? reviewCards : (isRandomStudyActive ? randomFlashcards : allFlashcards);
    let card = currentCards.find(c => c.id === cardId);
    
    // If not found, try all flashcards array as fallback
    if (!card) {
      card = allFlashcards.find(c => c.id === cardId);
      console.log(`🔍 Card ${cardId} found in allFlashcards: ${!!card}`);
    }
    
    if (!card) {
      console.log(`❌ Card ${cardId} not found anywhere`);
      console.log(`📋 Review mode: ${isReviewMode}, Available cards:`, currentCards.map(c => c.id));
      return;
    }
    console.log(`✅ Card ${cardId} found:`, card.question);

    // Kart durumunu al veya başlat
    const currentState = cardStates[cardId] || {
      hardCount: 0,
      mediumCount: 0,
      easyCount: 0,
      maxRepeats: 3,
      currentRepeats: 0
    };

    // Yanıtı işle ve güncel durumu hazırla
    const updatedState = { ...currentState };
    
    switch(difficulty) {
      case 'hard':
        updatedState.hardCount++;
        console.log(`🔴 Card ${cardId} hardCount: ${updatedState.hardCount}`);
        break;
      case 'medium':
        updatedState.mediumCount++;
        console.log(`🟡 Card ${cardId} mediumCount: ${updatedState.mediumCount}`);
        break;
      case 'easy':
        updatedState.easyCount++;
        console.log(`🟢 Card ${cardId} easyCount: ${updatedState.easyCount}`);
        break;
    }

    // shouldRepeat kontrolü - HER KART BAĞIMSIZ
    const shouldRepeatCard = () => {
      // Eğer 2 KOLAY aldıysa, artık tekrar etmesin
      if (updatedState.easyCount >= 2) {
        console.log(`📝 Card ${cardId} has ${updatedState.easyCount} easy answers - COMPLETED`);
        return false;
      }
      
      // ZOR veya ORTA aldıysa ve henüz 2 KOLAY almadıysa tekrar etmeli
      const hasHardOrMedium = updatedState.hardCount > 0 || updatedState.mediumCount > 0;
      if (hasHardOrMedium) {
        console.log(`📝 Card ${cardId} - hard: ${updatedState.hardCount}, medium: ${updatedState.mediumCount}, easy: ${updatedState.easyCount} - SHOULD REPEAT`);
        return true;
      }
      
      console.log(`📝 Card ${cardId} - no hard/medium yet - NO REPEAT NEEDED`);
      return false;
    };

    // Tekrar kararı - doğru array'i kullan
    const currentCardsArray = isReviewMode ? reviewCards : (isRandomStudyActive ? randomFlashcards : allFlashcards);
    const currentIndexVar = isReviewMode ? currentCardIndex : currentRandomIndex;
    const alreadyQueued = currentCardsArray.slice(currentIndexVar + 1).some(c => c.id === cardId);
    console.log(`📝 Card ${cardId} already in queue: ${alreadyQueued}`);
    
    if (shouldRepeatCard() && !alreadyQueued) {
      updatedState.currentRepeats++;
      console.log(`🔄 Adding card ${cardId} to queue (repeat ${updatedState.currentRepeats}/${updatedState.maxRepeats})`);
      
      // Add to the correct array based on study mode
      if (isReviewMode) {
        setReviewCards(prev => [...prev, card]);
        // Also add to hardCardsRef for compatibility with existing system
        hardCardsRef.current = [...hardCardsRef.current, card];
        console.log(`🔄 Also added to hardCardsRef, total: ${hardCardsRef.current.length}`);
      } else if (isRandomStudyActive) {
        setRandomFlashcards(prev => [...prev, card]);
      }
    } else if (updatedState.easyCount >= 2) {
      console.log(`✅ Card ${cardId} completed! (${updatedState.easyCount} easy answers)`);
    } else if (alreadyQueued) {
      console.log(`⚠️ Card ${cardId} already in queue`);
    } else {
      console.log(`⛔ Card ${cardId} no more repeats needed`);
    }

    // Kart durumunu güncelle
    setCardStates(prev => ({
      ...prev,
      [cardId]: updatedState
    }));

    console.log(`📊 Card ${cardId} state:`, updatedState);
    
    // Check if session should end after card review - IMMEDIATE CHECK
    if (sessionMode && isReviewMode) {
      const remainingCards = reviewCards.length - (currentCardIndex + 1);
      const hardCardsCount = hardCardsInSession.length;
      
      console.log(`🔍 Session check: remainingCards=${remainingCards}, hardCards=${hardCardsCount}, currentIndex=${currentCardIndex}, totalCards=${reviewCards.length}`);
      
      // If this is the last card and no hard cards remain, end session
      if (remainingCards <= 0 && hardCardsCount <= 0) {
        console.log(`✅ Session completed - no more cards to review`);
        setIsReviewMode(false);
        setSessionMode(false);
        setSessionStartTime(null);
        setTimedRepeatCards({});
        setPendingCards([]);
        
        // Automatically refresh topic counts when session completes - IMMEDIATE
        console.log("🔄 Session completed - refreshing topic counts and flashcard data");
        refetchTopicsWithCounts();
        
        // Also refresh flashcard data to update active card calculations
        queryClient.invalidateQueries({ 
          queryKey: [`/api/flashcards`],
          exact: false 
        });
        
        // Force immediate refresh for better UX
        setTimeout(() => {
          console.log("🔄 Session completed - forcing immediate refresh");
          refetchTopicsWithCounts();
          queryClient.invalidateQueries({ 
            queryKey: [`/api/flashcards`],
            exact: false 
          });
        }, 100);
      }
    }
    
    // NORMAL MODE: Also refresh topic counts after each card review
    if (!sessionMode && !isReviewMode && !isRandomStudyActive) {
      console.log("🔄 Normal mode card review - refreshing topic counts");
      setTimeout(() => {
        refetchTopicsWithCounts();
      }, 500);
    }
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
  
  // Share topic function
  const handleShareTopic = (topic: Topic) => {
    setTopicToShare(topic);
    setShareContent(`"${topic.name}" konusunu paylaşıyorum! 📚`);
    setIsShareTopicOpen(true);
  };
  
  // Submit topic share
  const handleSubmitShare = () => {
    if (topicToShare && shareContent.trim()) {
      shareTopicMutation.mutate({
        content: shareContent,
        contentReferenceId: topicToShare.id,
        contentReferenceType: "topic"
      });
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
  
  // YENİ ÇÖZÜM: SONRAKI KARTA GEÇERKEN BEKLEYENLERİ EKLE
  const handleNextRandomCard = () => {
    console.log(`🔍 Next Card - Index: ${currentRandomIndex}, Total: ${randomFlashcards.length}`);
    
    // ÖNEMLİ: Kullanıcı sonraki karta geçerken bekleme listesindeki kartları ekle
    if (pendingCards.length > 0) {
      console.log(`🔄 Bekleme listesindeki ${pendingCards.length} kart sıraya ekleniyor`);
      setRandomFlashcards(prev => {
        const newCards = [...prev];
        // Mevcut kartın hemen sonrasına ekle
        const insertPosition = currentRandomIndex + 1;
        newCards.splice(insertPosition, 0, ...pendingCards);
        console.log(`✅ Kartlar pozisyon ${insertPosition}'e eklendi`);
        return newCards;
      });
      
      // Bekleme listesini temizle
      setPendingCards([]);
    }
    
    if (isRandomStudyActive) {
      localStorage.removeItem("navigate_to_home");
    }
    
    if (currentRandomIndex < randomFlashcards.length - 1) {
      setCurrentRandomIndex(currentRandomIndex + 1);
      console.log(`➡️ Next card: ${currentRandomIndex + 1}`);
    } else {
      console.log(`✅ Tüm kartlar tamamlandı! Oturum sonu.`);
      setIsRandomStudyActive(false);
      setSessionMode(false);
      setSessionStartTime(null);
      setTimedRepeatCards({});
      setPendingCards([]); // Oturum bitiminde bekleme listesini temizle
      
      // Automatically refresh topic counts when session completes - IMMEDIATE
      console.log("🔄 Random study session completed - refreshing topic counts");
      refetchTopicsWithCounts();
      
      // Force immediate refresh for better UX
      setTimeout(() => {
        console.log("🔄 Random study session completed - forcing immediate refresh");
        refetchTopicsWithCounts();
      }, 100);
    }
  };

  // Simple hard card functionality
  const addHardCard = (card: FlashcardType) => {
    setHardCardsInSession(prev => {
      if (prev.find(c => c.id === card.id)) return prev;
      console.log(`✅ ZOR KART EKLENDİ: ${card.id}`);
      return [...prev, card];
    });
  };

  // Duplicate function removed - using the main handleFlashcardReview function above
  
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
  
  // Çalışma sekmesi için kart filtresi - "Notlarım" kısmındaki gibi sadece seçili konuya ait kartları gösterir
  const getFilteredFlashcardsForPractice = (): FlashcardType[] => {
    const currentPracticeTopicId = getPracticeCurrentParentId();
    
    if (!currentPracticeTopicId) {
      // Ana konuları görüntülerken, hiçbir kartı göstermeyelim
      return [];
    }
    
    // ÖNEMLİ DEĞİŞİKLİK: Artık sadece seçili konuya ait kartları gösteriyoruz (alt konuları değil)
    // Bu değişiklik, "Notlarım" kısmındaki gibi tam olarak sadece o konuya ait kartları gösterir
    // VE sadece aktif kartları göster
    return flashcards.filter(card => 
      card.topicId === currentPracticeTopicId && isCardActive(card)
    );
  };
  
  // YENİ ALGORİTMA - ChatGPT mantığı ile Start study with a specific topic
  const startStudyWithTopic = (topic: Topic) => {
    // Get flashcards for this topic ONLY (to match the UI filtering approach)
    const topicFlashcards = flashcards.filter(card => {
      // Only include cards from the exact topic (not from child topics)
      if (card.topicId !== topic.id) return false;
      
      // Aktif kart kontrolü - yeni algoritma
      if (!isCardActive(card)) return false;
      
      return true;
    });
    
    if (topicFlashcards.length === 0) {
      toast({
        title: "Hata",
        description: "Bu konuda çalışılacak aktif kart bulunamadı.",
        variant: "destructive",
      });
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
    
    console.log(`📚 ${topic.name} konusundan ${cardsToStudy.length} kart çalışmaya hazırlandı`);
    
    // YENİ ALGORİTMA: Kart durumlarını sıfırla
    setCardStates({});
    setHardCardsInSession([]);
    hardCardsRef.current = [];
    setCardDifficultyHistory({});
    
    // ZAMAN BAZLI TEKRAR SİSTEMİ: Oturum zamanını başlat
    setSessionStartTime(Date.now());
    setTimedRepeatCards({});
    setPendingCards([]); // Önceki konudan kalan pending kartları temizle
    setSessionMode(true);
    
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
    <div key={forceRenderKey} className="animate-fadeIn">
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
        {/* Header with logo */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-purple-600 dark:text-purple-400">exaimen</h1>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>
        
        <TabsContent value="notes" className="space-y-4">
          {/* Breadcrumb navigation - Tekrarsız ve iyileştirilmiş */}
          <div className="flex items-center text-sm mb-4 flex-wrap">
            <Button 
              variant="ghost" 
              className="h-8 px-2 text-gray-500 hover:text-gray-900"
              onClick={handleNavigateHome}
            >
              Ana Sayfa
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
          {/* Desktop layout */}
          <div className="hidden md:flex justify-between items-center mb-6">
            <div className="flex gap-2">
              <Button onClick={handleCreateTopic}>
                <i className="ri-folder-add-line mr-1"></i> Yeni Konu
              </Button>
              <Button onClick={handleCreateFlashcard} variant="outline">
                <i className="ri-add-line mr-1"></i> Yeni Kart
              </Button>
              <Button 
                onClick={handleCreateWithAI} 
                variant="secondary"
                className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700"
              >
                <i className="ri-robot-line mr-1"></i> AI ile Oluştur
              </Button>
            </div>
            
            {parentTopicStack.length > 0 && (
              <BackToTopicsButton size="sm" />
            )}
          </div>
          
          {/* Mobile layout */}
          <div className="block md:hidden mb-6">
            <div className="space-y-2">
              {/* First row: Yeni Konu + Yeni Kart */}
              <div className="flex gap-2">
                <Button onClick={handleCreateTopic} className="flex-1">
                  <i className="ri-folder-add-line mr-1"></i> Yeni Konu
                </Button>
                <Button onClick={handleCreateFlashcard} variant="outline" className="flex-1">
                  <i className="ri-add-line mr-1"></i> Yeni Kart
                </Button>
              </div>
              
              {/* Second row: AI ile Oluştur */}
              <Button 
                onClick={handleCreateWithAI} 
                variant="secondary"
                className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700 w-full"
              >
                <i className="ri-robot-line mr-1"></i> AI ile Oluştur
              </Button>
            </div>
          </div>
          


          {/* Ana konular & Alt konular - Ana sayfa */}
          {parentTopicStack.length === 0 ? (
            // Ana konular - ana sayfada yatay görünüm
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4 dark:text-white">Ana Konular</h3>
              <div className="flex flex-wrap gap-4 overflow-x-auto pb-4 md:gap-4 gap-2">
                {activeTopics
                  .filter(topic => topic.userId === currentUser?.id && topic.parentId === null)
                  .map((topic) => (
                    <div 
                      key={topic.id}
                      className="group relative bg-white dark:bg-gray-800 w-full md:min-w-[180px] md:max-w-[240px] p-4 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow transition-all cursor-pointer"
                    >
                      <div 
                        className="absolute top-2 right-2 flex gap-1"
                      >
                        {/* Üç nokta menü */}
                        <DropdownMenu modal={false}>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                              onClick={(e) => e.stopPropagation()}
                              title="Daha fazla seçenek"
                            >
                              <i className="ri-more-2-line"></i>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent 
                            align="end" 
                            side="bottom"
                            sideOffset={5}
                            onCloseAutoFocus={(e) => e.preventDefault()}
                          >

                            <DropdownMenuItem 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRandomStudyFromTopic(topic);
                              }}
                            >
                              <i className="ri-shuffle-line mr-2"></i>
                              Random Çalışma
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={(e) => {
                                e.stopPropagation();
                                setStatsModalOpen(true);
                                setSelectedStatsTopic(topic);
                              }}
                            >
                              <i className="ri-bar-chart-line mr-2"></i>
                              İstatistikler
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                        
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
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 dark:text-white">{topic.name}</h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {getActiveCardsInTopicAndSubtopics(topic.id)} kart • {topics.filter(t => t.parentId === topic.id).length} alt konu
                          </p>
                        </div>
                      </div>
                      
                      {/* Çalış butonu - konu kutusunun dışında altında */}
                      <Button 
                        size="sm"
                        variant="outline"
                        className="mt-1 w-full px-4 py-2 text-sm h-8 justify-center border"
                        style={{
                          backgroundColor: `${topic.color}20`,
                          borderColor: `${topic.color}40`,
                          color: topic.color,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartStudyForTopic(topic);
                        }}
                        disabled={getActiveCardCount(topic.id) === 0}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = `${topic.color}30`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = `${topic.color}20`;
                        }}
                      >
                        Bu Konudan Çalış
                      </Button>
                    </div>
                ))}
              </div>
            </div>
          ) : (
            // Alt konular - hiyerarşik görünüm
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
              {activeTopics
                .filter(topic => topic.userId === currentUser?.id)
                .map((topic) => (
                  <div 
                    key={`${topic.id}-${forceRenderKey}-${localTopicCounts[topic.id]?.due || 0}-${refreshTrigger}`}
                    className="group relative bg-white p-4 rounded-lg border border-gray-200 shadow-sm hover:shadow transition-all cursor-pointer"
                  >
                    <div 
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1"
                    >
                      {/* Üç nokta menü */}
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                            onClick={(e) => e.stopPropagation()}
                            title="Daha fazla seçenek"
                          >
                            <i className="ri-more-2-line"></i>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent 
                          align="end" 
                          side="bottom"
                          sideOffset={5}
                          onCloseAutoFocus={(e) => e.preventDefault()}
                        >
                          <DropdownMenuItem 
                            onClick={(e) => {
                              e.stopPropagation();
                              setStatsModalOpen(true);
                              setSelectedStatsTopic(topic);
                            }}
                          >
                            <i className="ri-bar-chart-line mr-2"></i>
                            İstatistikler
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleShareTopic(topic);
                            }}
                          >
                            <i className="ri-share-line mr-2"></i>
                            Konuyu Paylaş
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      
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
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{topic.name}</h3>
                        <p className="text-sm text-gray-500">
                          <span id={`topic-count-${topic.id}`}>{getActiveCardCount(topic.id)}</span> kart • {topics.filter(t => t.parentId === topic.id).length} alt konu
                        </p>
                      </div>
                    </div>
                    
                    {/* Çalış butonu - konu kutusunun dışında altında */}
                    <Button 
                      size="sm"
                      variant="outline"
                      className="mt-1 w-full px-4 py-2 text-sm h-8 justify-center border"
                      style={{
                        backgroundColor: `${topic.color}20`,
                        borderColor: `${topic.color}40`,
                        color: topic.color,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartStudyForTopic(topic);
                      }}
                      disabled={getActiveCardCount(topic.id) === 0}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = `${topic.color}30`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = `${topic.color}20`;
                      }}
                    >
                      Bu Konudan Çalış
                    </Button>
                  </div>
                ))}
            </div>
          )}

          {/* Ana sayfa'da konu klasörleri */}
          <div className="grid grid-cols-1 gap-3">
            {parentTopicStack.length === 0 ? (
              <>
                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-3">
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
              </>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-3">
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
          <div className="flex justify-between items-center text-sm mb-4 flex-wrap">
            <div className="flex items-center flex-wrap">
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
            
            {practiceParentTopicStack.length > 0 && (
              <BackToTopicsButton size="sm" />
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6">
            {getActivePracticeTopics().map((topic) => (
              <ContextMenu key={topic.id}>
                <ContextMenuTrigger>
                  <div 
                    className="bg-white dark:bg-gray-800 p-5 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all cursor-pointer"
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
                        <h3 className="font-medium text-lg dark:text-white">{topic.name}</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {topics.filter(t => t.parentId === topic.id).length > 0 ? 
                            "Alt konuları görmek için çift tıklayın" : 
                            "Bu konudan çalışmak için tıklayın"}
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Bugün Çalışılacak:</span>
                        <span className="font-medium text-blue-600 dark:text-blue-400">
                          {localTopicCounts[topic.id]?.due || (topic as any).todayCardCount || 0} kart
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Toplam Kart:</span>
                        <span className="font-medium dark:text-white">
                          {localTopicCounts[topic.id]?.total || (topic as any).totalCardCount || 0}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Alt Konular:</span>
                        <span className="font-medium dark:text-white">
                          {topics.filter(t => t.parentId === topic.id).length}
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
                  <ContextMenuItem asChild>
                    <Link to={`/statistics?topic=${topic.id}`} className="flex items-center w-full">
                      <i className="ri-bar-chart-line mr-2"></i>
                      İstatistikler
                    </Link>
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
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-3">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="h-20 rounded-lg bg-gray-100 animate-pulse" />
                  ))}
                </div>
              ) : getFilteredFlashcardsForPractice().length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-3">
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
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="w-full h-full flex flex-col">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setIsRandomStudyActive(false)}
              className="absolute top-2 right-2 text-white z-10 hover:bg-gray-800"
            >
              <i className="ri-close-line text-lg"></i>
            </Button>
            
            <div className="flex-1 overflow-hidden">
                <RandomFlashcardReview
                  flashcard={{
                    ...randomFlashcards[currentRandomIndex],
                    currentIndex: currentRandomIndex,
                    totalCards: randomFlashcards.length,
                    topicName: topics.find(t => t.id === randomFlashcards[currentRandomIndex].topicId)?.name || "Konu"
                  }}
                  onNextCard={handleNextRandomCard}
                />
            </div>
            
            {/* We now hide the bottom button since FlashcardReview component has its own buttons */}
          </div>
        </div>
      )}
      
      {/* Topic Share Dialog */}
      <Dialog open={isShareTopicOpen} onOpenChange={setIsShareTopicOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Konuyu Paylaş</DialogTitle>
            <DialogDescription>
              "{topicToShare?.name}" konusunu Keşfet sayfasında paylaşın
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="shareContent">Paylaşım Metni</Label>
              <Textarea
                id="shareContent"
                value={shareContent}
                onChange={(e) => setShareContent(e.target.value)}
                placeholder="Bu konu hakkında bir şeyler yazın..."
                className="mt-1"
                rows={3}
              />
            </div>
            
            {topicToShare && (
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <div 
                  className="h-8 w-8 rounded-md flex items-center justify-center"
                  style={{ backgroundColor: topicToShare.color }}
                >
                  <i className="ri-folder-fill text-white"></i>
                </div>
                <div>
                  <p className="font-medium text-sm">{topicToShare.name}</p>
                  <p className="text-xs text-gray-500">{topicToShare.path}</p>
                </div>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsShareTopicOpen(false)}
            >
              İptal
            </Button>
            <Button 
              onClick={handleSubmitShare}
              disabled={!shareContent.trim() || shareTopicMutation.isPending}
            >
              {shareTopicMutation.isPending ? "Paylaşılıyor..." : "Paylaş"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Flashcard Form */}
      <FlashcardForm 
        isOpen={isFlashcardFormOpen} 
        onClose={() => setIsFlashcardFormOpen(false)}
        flashcard={selectedFlashcard}
      />
      
      {/* AI ile Kart Oluşturucu */}
      <AIFlashcardGenerator
        isOpen={isAIFlashcardGeneratorOpen}
        onClose={() => setIsAIFlashcardGeneratorOpen(false)}
      />

      {/* Random Çalışma Sayı Seçimi */}
      <Dialog open={isRandomStudyOpen} onOpenChange={setIsRandomStudyOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Random Çalışma</DialogTitle>
            <DialogDescription>
              {randomStudyTopic && (() => {
                const topic = topics.find(t => t.id === randomStudyTopic);
                const totalCards = allFlashcards.filter(card => {
                  // TÜM kartları say (aktif/pasif bakmadan)
                  if (card.topicId === randomStudyTopic) return true;
                  const isInSubtopic = (topicId: number): boolean => {
                    const childTopics = topics.filter(t => t.parentId === topicId);
                    return childTopics.some(child => 
                      card.topicId === child.id || isInSubtopic(child.id)
                    );
                  };
                  return isInSubtopic(randomStudyTopic);
                }).length;
                
                return `${topic?.name} konusundan kaç kart çalışmak istiyorsun? (Toplam: ${totalCards} kart)`;
              })()}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Kart Sayısı</label>
              <Select value={randomStudyCount.toString()} onValueChange={(value) => setRandomStudyCount(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {randomStudyTopic && (() => {
                    const totalCards = allFlashcards.filter(card => {
                      if (card.topicId === randomStudyTopic) return true;
                      const isInSubtopic = (topicId: number): boolean => {
                        const childTopics = topics.filter(t => t.parentId === topicId);
                        return childTopics.some(child => 
                          card.topicId === child.id || isInSubtopic(child.id)
                        );
                      };
                      return isInSubtopic(randomStudyTopic);
                    }).length;
                    
                    const options = [];
                    for (let i = 5; i <= Math.min(totalCards, 50); i += 5) {
                      options.push(
                        <SelectItem key={i} value={i.toString()}>
                          {i} kart
                        </SelectItem>
                      );
                    }
                    if (totalCards > 0 && !options.find(opt => opt.key === totalCards.toString())) {
                      options.push(
                        <SelectItem key={totalCards} value={totalCards.toString()}>
                          Tümü ({totalCards} kart)
                        </SelectItem>
                      );
                    }
                    return options;
                  })()}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRandomStudyOpen(false)}>
              İptal
            </Button>
            <Button 
              onClick={() => {
                if (randomStudyTopic) {
                  // Get all cards from topic and subtopics - TÜM kartları al (aktif/pasif bakmadan)
                  const topicCards = allFlashcards.filter(card => {
                    if (card.topicId === randomStudyTopic) return true;
                    const isInSubtopic = (topicId: number): boolean => {
                      const childTopics = topics.filter(t => t.parentId === topicId);
                      return childTopics.some(child => 
                        card.topicId === child.id || isInSubtopic(child.id)
                      );
                    };
                    return isInSubtopic(randomStudyTopic);
                  });
                  
                  // Shuffle and take the selected count
                  const shuffledCards = [...topicCards].sort(() => Math.random() - 0.5);
                  const selectedCards = shuffledCards.slice(0, randomStudyCount);
                  
                  console.log("🎲 RANDOM ÇALIŞMA BAŞLATILIYOR!");
                  
                  // RANDOM ÇALIŞMA MODU - Normal review değil!
                  setRandomFlashcards(selectedCards);
                  setCurrentRandomIndex(0);
                  setIsRandomStudyActive(true);
                  setIsRandomStudyOpen(false);
                }
              }}
            >
              Çalışmaya Başla
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* SM2 Review Mode */}
      {isReviewMode && reviewCards.length > 0 && !isRandomStudyActive && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="w-full h-full flex flex-col">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setIsReviewMode(false)}
              className="absolute top-2 right-2 text-white z-10 hover:bg-gray-800"
            >
              <i className="ri-close-line text-lg"></i>
            </Button>
            
            <div className="flex-1 overflow-hidden">
              <FlashcardReview
                flashcard={{
                  ...reviewCards[currentCardIndex],
                  currentIndex: currentCardIndex,
                  totalCards: reviewCards.length,
                  topicName: topics.find(t => t.id === reviewCards[currentCardIndex].topicId)?.name || "Konu"
                }}
                sessionMode={sessionMode}
                randomMode={false}
                sessionStartTime={sessionStartTime}
                onTimedRepeatCard={handleTimedRepeatCard}
                onDifficultySelect={handleFlashcardReview}
                difficultyHistory={cardDifficultyHistory}
                onTopicCountRefresh={() => {
                  console.log("🔄 MyFlashcards: Force re-render triggered");
                  // Force component re-render by changing the query key
                  setForceRenderKey(prev => prev + 1);
                  console.log("✅ Component force re-rendered");
                }}
                onNextCard={() => {
                  // ÇÖZÜM: Bekleme listesindeki kartları sonraki karta geçerken ekle
                  if (pendingCards.length > 0) {
                    console.log(`🔄 Review mode: Bekleme listesindeki ${pendingCards.length} kart sıraya ekleniyor`);
                    setReviewCards(prev => {
                      const newCards = [...prev];
                      // Mevcut kartın hemen sonrasına ekle
                      const insertPosition = currentCardIndex + 1;
                      newCards.splice(insertPosition, 0, ...pendingCards);
                      console.log(`✅ Review mode: Kartlar pozisyon ${insertPosition}'e eklendi`);
                      return newCards;
                    });
                    
                    // Bekleme listesini temizle
                    setPendingCards([]);
                  }
                  
                  if (currentCardIndex < reviewCards.length - 1) {
                    setCurrentCardIndex(currentCardIndex + 1);
                    setShowAnswer(false);
                  } else {
                    // Session ended - check if there are hard cards to repeat
                    // Use ref for immediate access to current hard cards
                    if (hardCardsRef.current.length > 0) {
                      console.log(`📚 Session ended! ${hardCardsRef.current.length} hard cards to repeat`);
                      
                      // Replace reviewCards with hard cards
                      setReviewCards([...hardCardsRef.current]);
                      setCurrentCardIndex(0);
                      setShowAnswer(false);
                      
                      // Clear hard cards list since we're now reviewing them
                      setHardCardsInSession([]);
                      hardCardsRef.current = [];
                      
                      // No notification - silent transition
                    } else {
                      console.log(`✅ Session completed - no hard cards to repeat`);
                      setIsReviewMode(false);
                      setSessionMode(false);
                      setSessionStartTime(null);
                      setTimedRepeatCards({});
                      setPendingCards([]); // Oturum bitiminde bekleme listesini temizle
                      
                      // Automatically refresh topic counts when session completes - IMMEDIATE
                      console.log("🔄 Session completed - refreshing topic counts and flashcard data");
                      refetchTopicsWithCounts();
                      
                      // Also refresh flashcard data to update active card calculations
                      queryClient.invalidateQueries({ 
                        queryKey: [`/api/flashcards`],
                        exact: false 
                      });
                      
                      // Force immediate refresh for better UX
                      setTimeout(() => {
                        console.log("🔄 Session completed via FlashcardReview - forcing immediate refresh");
                        refetchTopicsWithCounts();
                        queryClient.invalidateQueries({ 
                          queryKey: [`/api/flashcards`],
                          exact: false 
                        });
                      }, 100);
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}
      
      {/* Statistics Modal */}
      <StatsModal />
    </div>
  );
}
