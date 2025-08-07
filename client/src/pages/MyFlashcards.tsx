import { useState, useRef, useEffect, useMemo, useReducer, useCallback } from "react";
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
import CompactFlashcard from "@/components/CompactFlashcard";
import AIFlashcardGenerator from "@/components/AIFlashcardGenerator";

import { useAppContext } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { type Flashcard as FlashcardType, type Topic } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";


export default function MyFlashcards() {
  const queryClient = useQueryClient();
  const { t } = useLanguage();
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
  
  // Event deduplication for WebSocket events
  const processedEventsRef = useRef<Set<number>>(new Set());
  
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
  
  // Flag to prevent WebSocket from overriding immediate local updates
  const [isImmediateUpdateActive, setIsImmediateUpdateActive] = useState(false);
  
  // Local topic counts state - bypasses React Query cache
  // Use reducer for guaranteed state updates
  type TopicCountAction = 
    | { type: 'UPDATE'; payload: {[key: number]: {total: number, due: number}} }
    | { type: 'UPDATE_SINGLE_TOPIC'; payload: { topicId: number; change: number } }
    | { type: 'SET_TOPIC_TO_ZERO'; payload: { topicId: number } };
    
  const topicCountsReducer = (state: {[key: number]: {total: number, due: number}}, action: TopicCountAction) => {
    if (action.type === 'UPDATE') {
      return {...action.payload};
    } else if (action.type === 'UPDATE_SINGLE_TOPIC') {
      const { topicId, change } = action.payload;
      const currentCount = state[topicId] || { total: 0, due: 0 };
      return {
        ...state,
        [topicId]: {
          ...currentCount,
          due: Math.max(0, currentCount.due + change) // Negatif sayıları önle
        }
      };
    } else if (action.type === 'SET_TOPIC_TO_ZERO') {
      const { topicId } = action.payload;
      const currentCount = state[topicId] || { total: 0, due: 0 };
      return {
        ...state,
        [topicId]: {
          ...currentCount,
          due: 0 // Aktif kart sayısını sıfırla
        }
      };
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

  // Kart tekrar edilmeli mi kontrolü - YENİ MƏNTYIQ
  const shouldRepeat = (cardId: number) => {
    const state = cardStates[cardId];
    if (!state) return false;
    
    // ZOR və ya ORTA varsa, ən azı 1 KOLAY lazımdır
    const hardMediumTotal = state.hardCount + state.mediumCount;
    if (hardMediumTotal > 0) {
      return state.easyCount < 1; // 1 KOLAY kifayətdir
    }
    
    // Heç ZOR/ORTA yoxdursa, 1 KOLAY kifayətdir  
    return state.easyCount < 1;
  };

  // FIXED: useRef ile real-time state referansları
  const sessionModeRef = useRef(sessionMode);
  const isReviewModeRef = useRef(isReviewMode);
  const isRandomStudyActiveRef = useRef(isRandomStudyActive);
  const reviewCardsRef = useRef(reviewCards);
  const randomFlashcardsRef = useRef(randomFlashcards);
  const allFlashcardsRef = useRef<FlashcardType[]>([]);
  const currentCardIndexRef = useRef(currentCardIndex);
  
  // Ref'leri güncel tut
  useEffect(() => {
    sessionModeRef.current = sessionMode;
    isReviewModeRef.current = isReviewMode;
    isRandomStudyActiveRef.current = isRandomStudyActive;
    reviewCardsRef.current = reviewCards;
    randomFlashcardsRef.current = randomFlashcards;
    allFlashcardsRef.current = flashcards;
    currentCardIndexRef.current = currentCardIndex;
  });

  // YENİ ÇÖZÜM: BEKLEMEDE TUTMA SİSTEMİ - FLİP BUTTON İLE ÇAKIŞMA ÖNLENDİ
  const handleTimedRepeatCard = useCallback((cardId: number, delayMinutes: number) => {
    // Önceki timer varsa temizle
    if (timedRepeatCards[cardId]) {
      clearTimeout(timedRepeatCards[cardId]);
    }
    
    console.log(`⏰ Session timer başlatıldı: Kart ${cardId}, ${delayMinutes * 60} saniye sonra tekrar`);
    console.log(`🔍 Timer başlatma anı: sessionMode=${sessionModeRef.current}, isReviewMode=${isReviewModeRef.current}, isRandomStudyActive=${isRandomStudyActiveRef.current}`);
    
    // Timer başlat
    const timeoutId = setTimeout(() => {
      console.log(`🚨 TIMER CALLBACK ÇAĞIRILDI! Kart ${cardId} için timeout bitti`);
      console.log(`🔍 Timer bitişi anı: sessionMode=${sessionModeRef.current}, isReviewMode=${isReviewModeRef.current}, isRandomStudyActive=${isRandomStudyActiveRef.current}`);
      
      // Kartı bul - useRef-dən real-time data al
      const currentAllCards = allFlashcardsRef.current || flashcards || [];
      const card = currentAllCards.find(c => c.id === cardId);
      if (!card) {
        console.log(`❌ Kart ${cardId} artıq mövcud deyil (array length: ${currentAllCards.length})`);
        return;
      }
      console.log(`✅ Kart ${cardId} tapıldı timer callback-də`);
      
      // Oturum durumu ne olursa olsun timer'ı çalıştır - timer aktif ise kart geri gelmeli
      console.log(`🔥 ZORLA: Timer bitti, kartı oturum durumuna bakmadan geri ekliyoruz`);
      
      // Session varsa ona ekle, yoksa yeni session başlat
      if (sessionModeRef.current && (isReviewModeRef.current || isRandomStudyActiveRef.current)) {
        console.log(`🔄 Session timer bitti: Kart ${cardId} review listesine ekleniyor`);
        
        // Kartı direkt review cards-a ekle (CURRENT INDEX-DEN SONRA)
        if (isReviewModeRef.current) {
          setReviewCards(prev => {
            // DUPLICATE KONTROL: Kart artıq listədə varsa əlavə etmə
            const cardExists = prev.some(c => c.id === cardId);
            if (cardExists) {
              console.log(`⚠️ TIMER: Kart ${cardId} artıq review listəsində mövcuddur, duplicate əlavə edilmir`);
              return prev;
            }
            
            console.log(`🔥 TIMER: Kart ${cardId} indeksdən sonra əlavə edilir`);
            
            // Kartı current index + 1 pozisyonuna əlavə et (növbəti kart kimi)
            const newCards = [...prev];
            const insertIndex = Math.min(currentCardIndexRef.current + 1, newCards.length);
            newCards.splice(insertIndex, 0, card);
            
            console.log(`📍 Timer kart yerləşdirildi: indeks ${insertIndex}/${newCards.length}`);
            
            // Force re-render to show card immediately
            setTimeout(() => {
              console.log(`🔄 Timer: Force re-render after card ${cardId} addition`);
              setForceRenderKey((prev: number) => prev + 1);
            }, 10);
            
            return newCards;
          });
        } else if (isRandomStudyActiveRef.current) {
          setRandomFlashcards(prev => {
            // DUPLICATE KONTROL: Kart artıq listədə varsa əlavə etmə
            const cardExists = prev.some(c => c.id === cardId);
            if (cardExists) {
              console.log(`⚠️ TIMER: Kart ${cardId} artıq random listəsində mövcuddur, duplicate əlavə edilmir`);
              return prev;
            }
            
            console.log(`🔥 TIMER: Kart ${cardId} random listəsinə indeksdən sonra əlavə edilir`);
            
            // Kartı current index + 1 pozisyonuna əlavə et (növbəti kart kimi)
            const newCards = [...prev];
            const insertIndex = Math.min(currentCardIndexRef.current + 1, newCards.length);
            newCards.splice(insertIndex, 0, card);
            
            console.log(`📍 Timer kart random listəsində yerləşdirildi: indeks ${insertIndex}/${newCards.length}`);
            
            // Force re-render to show card immediately
            setTimeout(() => {
              console.log(`🔄 Timer: Force re-render after card ${cardId} addition`);
              setForceRenderKey((prev: number) => prev + 1);
            }, 10);
            
            return newCards;
          });
        }
      } else {
        console.log(`❌ Timer bitti amma session aktiv deyil: sessionMode=${sessionModeRef.current}, isReviewMode=${isReviewModeRef.current}, isRandomStudyActive=${isRandomStudyActiveRef.current}`);
        console.log(`🔥 SESSION YOX, YENISINI BAŞLADIRAM! Kart ${cardId} üçün mini-session`);
        
        // Eğer session yoksa, bu kartı göstermek için mini session başlat
        setSessionMode(true);
        setIsReviewMode(true);
        setReviewCards([card]);
        setCurrentCardIndex(0);
        setShowAnswer(false);
        
        console.log(`✅ Timer kartı üçün mini-session başladıldı: ${cardId}`);
      }
      
      // Timer'ı temizle
      setTimedRepeatCards(prev => {
        const newTimers = {...prev};
        delete newTimers[cardId];
        console.log(`🗑️ Timer ${cardId} silindi, qalan timer sayısı: ${Object.keys(newTimers).length}`);
        return newTimers;
      });
    }, delayMinutes * 60 * 1000);
    
    console.log(`✅ setTimeout oluşturuldu: timeoutId=${timeoutId}, delay=${delayMinutes * 60 * 1000}ms`);
    
    // Timer'ı sakla
    setTimedRepeatCards(prev => ({
      ...prev,
      [cardId]: timeoutId
    }));
  }, [timedRepeatCards]);

  // Track current card index changes
  useEffect(() => {
    // Silent tracking for debugging when needed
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
  
  // API request parameters configured
  
  const { data: flashcards = [], isLoading: isFlashcardsLoading } = useQuery<FlashcardType[]>({
    queryKey: ['/api/flashcards', currentUser?.id || 0, currentParentId || null],
    queryFn: () => fetch(`/api/flashcards?userId=${currentUser?.id}&topicId=${currentParentId}&includeChildTopics=false`).then(res => res.json()),
    enabled: !!currentUser,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false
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
    queryKey: ['/api/flashcards-all', currentUser?.id || 0],
    queryFn: () => fetch(`/api/flashcards?userId=${currentUser?.id}&topicId=null&includeChildTopics=false`).then(res => res.json()),
    enabled: !!currentUser,
    refetchOnWindowFocus: false,
    refetchOnMount: false
  });

  // Local topic state for instant UI updates
  const [localTopicsList, setLocalTopicsList] = useState<any[]>([]);
  
  // Force re-render key specifically for UI updates
  const [uiUpdateKey, setUiUpdateKey] = useState(0);

  // Topics with counts query - direkt refetch için
  const { data: topicsWithCounts = [], refetch: refetchTopicsWithCounts } = useQuery({
    queryKey: ['/api/topics-with-counts', currentUser?.id || 0],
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
    enabled: !!currentUser?.id,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchInterval: false,
    refetchOnReconnect: false
  });

  // Update local topic state and counts when query data changes
  useEffect(() => {
    if (topicsWithCounts.length > 0) {
      // Update local topics list for direct UI rendering
      setLocalTopicsList(topicsWithCounts);
      
      const counts: {[key: number]: {total: number, due: number}} = {};
      topicsWithCounts.forEach((topic: any) => {
        counts[topic.id] = {
          total: topic.totalCardCount || 0,
          due: topic.todayCardCount || 0
        };
      });
      
      // Session modunda sessizce güncelle, console log'ları gösterme
      if (!sessionMode) {
        console.log("📊 Loading backend topic counts:", counts);
      }
      
      dispatchTopicCounts({type: 'UPDATE', payload: counts});
      setForceRenderKey(prev => prev + 1);
      
      // Force complete re-render by updating component state
      setRefreshTrigger(prev => prev + 1);
    }
  }, [topicsWithCounts, sessionMode]);

  // Memoized active card count calculation that updates immediately
  const getActiveCardCount = useMemo(() => {
    return (topicId: number) => {
      const count = localTopicCounts[topicId]?.due || 0;
      return count;
    };
  }, [localTopicCounts, forceRenderKey]);

  // Force a complete component re-render when localTopicCounts changes
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  useEffect(() => {
    setRefreshTrigger(prev => prev + 1);
  }, [localTopicCounts]);

  // Listen for card completion events from WebSocket
  useEffect(() => {
    const handleCardCompleted = (event: CustomEvent) => {
      const { topicId, cardId } = event.detail;
      console.log(`📉 REAL-TIME UPDATE: Card ${cardId} completed, decrementing topic ${topicId} count`);
      
      dispatchTopicCounts({ 
        type: 'UPDATE_SINGLE_TOPIC', 
        payload: { topicId, change: -1 } 
      });
      
      setForceRenderKey(prev => prev + 1);
    };

    // Listen for topic creation events from WebSocket
    const handleTopicCreated = (event: CustomEvent) => {
      console.log('🆕 TOPIC CREATED EVENT RECEIVED:', event.detail);
      
      // EVENT DEDUPLICATION - prevent processing same event multiple times
      const eventKey = `create-${event.detail.id}-${Date.now()}`;
      if (processedEventsRef.current.has(event.detail.id)) {
        console.log('🛑 DUPLICATE EVENT DETECTED - already processed topic:', event.detail.id);
        return;
      }
      processedEventsRef.current.add(event.detail.id);
      
      // Clear processed events after 5 seconds to allow for legitimate updates
      setTimeout(() => {
        processedEventsRef.current.delete(event.detail.id);
      }, 5000);
      
      // INSTANT local state update - no API dependency
      const newTopic = {
        ...event.detail,
        todayCardCount: 0,
        totalCardCount: 0
      };
      
      setLocalTopicsList(prev => {
        // STRICT duplicate check - prevent any duplicate topics
        if (prev.find(t => t.id === newTopic.id)) {
          console.log('🛑 DUPLICATE TOPIC DETECTED - skipping:', newTopic.id);
          return prev;
        }
        // Add new topic to the beginning
        const newList = [newTopic, ...prev];
        console.log('LOCAL STATE UPDATED - Topic added:', newTopic.id, 'Total topics:', newList.length);
        return newList;
      });
      
      // INSTANT UI UPDATE - multiple triggers
      setUiUpdateKey(prev => prev + 1);
      setForceRenderKey(prev => prev + 1);
      setRefreshTrigger(prev => prev + 1);
      
      // FORCE REACT TO DETECT STATE CHANGE
      setTimeout(() => {
        setUiUpdateKey(prev => prev + 2);
        setForceRenderKey(prev => prev + 2);
        setRefreshTrigger(prev => prev + 2);
      }, 10);
      
      // CACHE MANIPULATION - direct queryClient update
      const cacheKey = `/api/topics-with-counts?userId=${currentUser?.id}`;
      queryClient.setQueryData([cacheKey], (oldData: any) => {
        if (!oldData) return [newTopic];
        // Prevent duplicate in cache as well
        if (oldData.find((t: any) => t.id === newTopic.id)) {
          console.log('🛑 DUPLICATE IN CACHE DETECTED - skipping cache update');
          return oldData;
        }
        return [newTopic, ...oldData];
      });
      
      // Force component re-render via DOM
      setTimeout(() => {
        const gridElement = document.querySelector('[data-topics-grid]');
        if (gridElement) {
          gridElement.setAttribute('key', `topics-${Date.now()}`);
        }
      }, 50);
    };

    // Listen for topic deletion events from WebSocket
    const handleTopicDeleted = (event: CustomEvent) => {
      console.log('🗑️ TOPIC DELETED EVENT RECEIVED:', event.detail);
      
      // INSTANT local state update - remove topic immediately
      setLocalTopicsList(prev => {
        const filteredList = prev.filter(topic => topic.id !== event.detail.id);
        console.log('LOCAL STATE UPDATED - Topic removed:', event.detail.id, 'Remaining topics:', filteredList.length);
        return filteredList;
      });
      
      // INSTANT UI UPDATE - multiple triggers
      setUiUpdateKey(prev => prev + 1);
      setForceRenderKey(prev => prev + 1);
      setRefreshTrigger(prev => prev + 1);
      
      // FORCE REACT TO DETECT STATE CHANGE
      setTimeout(() => {
        setUiUpdateKey(prev => prev + 2);
        setForceRenderKey(prev => prev + 2);
        setRefreshTrigger(prev => prev + 2);
      }, 10);
      
      // CACHE MANIPULATION - direct queryClient update
      const cacheKey = `/api/topics-with-counts?userId=${currentUser?.id}`;
      queryClient.setQueryData([cacheKey], (oldData: any) => {
        if (!oldData) return [];
        return oldData.filter((topic: any) => topic.id !== event.detail.id);
      });
      
      // Force component re-render via DOM
      setTimeout(() => {
        const gridElement = document.querySelector('[data-topics-grid]');
        if (gridElement) {
          gridElement.setAttribute('key', `topics-${Date.now()}`);
        }
      }, 50);
    };

    // Listen for flashcard creation events from WebSocket
    const handleFlashcardCreated = (event: CustomEvent) => {
      console.log('🆕 FLASHCARD CREATED EVENT RECEIVED:', event.detail);
      
      const { topicId, cardId, isNewCard } = event.detail;
      
      if (isNewCard && topicId) {
        console.log(`📈 REAL-TIME UPDATE: New card ${cardId} created, incrementing topic ${topicId} count`);
        
        // Update local topic counts immediately
        dispatchTopicCounts({ 
          type: 'UPDATE_SINGLE_TOPIC', 
          payload: { topicId, change: 1 } 
        });
        
        // Force UI re-render
        setUiUpdateKey(prev => prev + 1);
        setForceRenderKey(prev => prev + 1);
      }
    };

    window.addEventListener('cardCompleted', handleCardCompleted as EventListener);
    window.addEventListener('topicCreated', handleTopicCreated as EventListener);
    window.addEventListener('topicDeleted', handleTopicDeleted as EventListener);
    window.addEventListener('flashcardCreated', handleFlashcardCreated as EventListener);
    
    return () => {
      window.removeEventListener('cardCompleted', handleCardCompleted as EventListener);
      window.removeEventListener('topicCreated', handleTopicCreated as EventListener);
      window.removeEventListener('topicDeleted', handleTopicDeleted as EventListener);
      window.removeEventListener('flashcardCreated', handleFlashcardCreated as EventListener);
    };
  }, [refetchTopicsWithCounts]);
  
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
      // Çoklu cache invalidation ve immediate refetch
      queryClient.invalidateQueries({ queryKey: ["/api/topics"] });
      queryClient.invalidateQueries({ queryKey: ["/api/topics-with-counts"] });
      
      // Force immediate refetch
      refetchTopicsWithCounts();
      
      // Force component re-render
      setForceRenderKey(prev => prev + 1);
      setRefreshTrigger(prev => prev + 1);
      
      setIsTopicFormOpen(false);
      setNewTopicName("");
      
      toast({
        title: "Başarılı!",
        description: "Yeni konu oluşturuldu.",
      });
      
      // Delayed refetch for safety
      setTimeout(() => {
        refetchTopicsWithCounts();
        setForceRenderKey(prev => prev + 1);
      }, 100);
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
      // Çoklu cache invalidation ve immediate refetch
      queryClient.invalidateQueries({ queryKey: ["/api/topics"] });
      queryClient.invalidateQueries({ queryKey: ["/api/topics-with-counts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
      
      // Force immediate refetch
      refetchTopicsWithCounts();
      
      // Force component re-render
      setForceRenderKey(prev => prev + 1);
      setRefreshTrigger(prev => prev + 1);
      
      setIsDeleteTopicDialogOpen(false);
      setTopicToDelete(null);
      
      toast({
        title: t("toast.success"),
        description: t("topic.deleted"),
      });
      
      // Delayed refetch for safety
      setTimeout(() => {
        refetchTopicsWithCounts();
        setForceRenderKey(prev => prev + 1);
      }, 100);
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
        title: t("topic.shared"),
        description: t("topic.share.description"),
      });
      setIsShareTopicOpen(false);
      setTopicToShare(null);
      setShareContent("");
    },
    onError: () => {
      toast({
        title: t("toast.error"),
        description: t("topic.share.error"),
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
  const handleStartStudyForTopic = async (topic: Topic) => {
    console.log(`🎯 "${topic.name}" konusundan çalışma başlatılıyor...`);
    
    // KONUYA ÖZEL KARTLARI FETCH ET - Backend'den direkt konu filtreli veri al
    let topicCards: any[] = [];
    
    try {
      const response = await fetch(`/api/flashcards?userId=${currentUser?.id}&topicId=${topic.id}&includeChildTopics=true`);
      const freshCards = await response.json();
      
      console.log(`📥 Backend'den ${topic.name} konusu için ${freshCards.length} kart alındı`);
      
      // Sadece bu konuya ait aktif kartları filtrele
      topicCards = freshCards.filter((card: any) => {
        // Konuya ait olmayan kartları filtrele
        if (card.topicId !== topic.id) {
          // Alt konuları da kontrol et
          const isInSubtopic = (targetTopicId: number): boolean => {
            const childTopics = topics.filter(t => t.parentId === targetTopicId);
            return childTopics.some(child => 
              card.topicId === child.id || isInSubtopic(child.id)
            );
          };
          
          if (!isInSubtopic(topic.id)) {
            return false; // Bu konuya ait değil
          }
        }
        
        // Aktif kart kontrolü
        return isCardActive(card);
      });
      
      console.log(`📊 ${topic.name} konusundan ${topicCards.length} aktif kart filtrelendi`);
      
    } catch (error) {
      console.error("Fresh data fetch hatası:", error);
      
      // Fallback: Cache'deki kartları konuya özel filtrele
      topicCards = allFlashcards.filter(card => {
        // Direkt konu kontrolü
        if (card.topicId === topic.id && isCardActive(card)) return true;
        
        // Alt konu kontrolü
        const isInSubtopic = (targetTopicId: number): boolean => {
          const childTopics = topics.filter(t => t.parentId === targetTopicId);
          return childTopics.some(child => 
            (card.topicId === child.id && isCardActive(card)) || isInSubtopic(child.id)
          );
        };
        
        return isInSubtopic(topic.id);
      });
      
      console.log(`📊 Cache'den ${topic.name} konusu için ${topicCards.length} aktif kart bulundu`);
    }

    if (topicCards.length === 0) {
      toast({
        title: t("toast.error"),
        description: `${topic.name} konusunda çalışılacak aktif kart bulunamadı.`,
        variant: "destructive",
      });
      return;
    }

    // OTURUM AYARLARI
    setSessionStartTime(Date.now());
    setTimedRepeatCards({});
    setSessionMode(true);
    setCardStates({}); // Kart durumlarını sıfırla
    setHardCardsInSession([]); // Zor kartları sıfırla
    hardCardsRef.current = []; // Ref'i de sıfırla
    
    // SADECE BU KONUYA AİT KARTLARLA OTURUM BAŞLAT
    setReviewCards(topicCards);
    setCurrentCardIndex(0);
    setShowAnswer(false);
    setIsReviewMode(true);
    
    console.log(`✅ ${topic.name} konusundan oturum başlatıldı - ${topicCards.length} kart`);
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

  // Repeat card event listener
  useEffect(() => {
    const handleRepeatCard = (event: CustomEvent) => {
      const { card, difficulty } = event.detail;
      
      // Add hard card after current index for immediate review
      setRandomFlashcards(prev => {
        // Check if card already exists in list
        if (!prev.find(c => c.id === card.id)) {
          // Add after current index
          const currentCards = prev.slice(0, currentRandomIndex + 1);
          const remainingCards = prev.slice(currentRandomIndex + 1);
          const newList = [...currentCards, card, ...remainingCards];
          return newList;
        } else {
          return prev;
        }
      });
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

  // WebSocket listener for flashcard review updates - simplified for session management only
  useEffect(() => {
    const handleMessage = (data: any) => {
      if (data.type === 'flashcard_reviewed') {
        const { flashcard } = data.payload;
        
        // Only update local flashcard data, no topic count updates
        queryClient.setQueryData([`/api/flashcards`], (oldData: any) => {
          if (!oldData) return oldData;
          return oldData.map((card: any) => 
            card.id === flashcard.id ? flashcard : card
          );
        });
        
        // Session management: check if card should be removed from session using UPDATED data
        console.log(`🔍 Oturum kontrolü - Kart ${flashcard.id}: ${flashcard.hardCount || 0} zor, ${flashcard.mediumCount || 0} orta, ${flashcard.easyCount || 0} kolay`);
        
        // Güncellenmiş verilerle spaced repetition kontrolü
        const updatedHardCount = flashcard.hardCount || 0;
        const updatedMediumCount = flashcard.mediumCount || 0;
        const updatedEasyCount = flashcard.easyCount || 0;
        const totalHardMedium = updatedHardCount + updatedMediumCount;
        
        // Spaced repetition tamamlanma kuralları (güncellenmiş verilerle)
        let shouldRemoveFromSession = false;
        
        if (totalHardMedium === 0 && updatedEasyCount >= 1) {
          // Sadece kolay: 1 kolay yeterli
          shouldRemoveFromSession = true;
          console.log(`✅ Kart ${flashcard.id} tamamlandı: Sadece kolay (${updatedEasyCount} kolay)`);
        } else if (totalHardMedium >= 1 && totalHardMedium <= 2 && updatedEasyCount >= 1) {
          // 1-2 zor/orta: 1 kolay yeterli  
          shouldRemoveFromSession = true;
          console.log(`✅ Kart ${flashcard.id} tamamlandı: ${totalHardMedium} zor/orta + ${updatedEasyCount} kolay`);
        } else if (totalHardMedium >= 3 && updatedEasyCount >= 2) {
          // 3+ zor/orta: 2 kolay gerekli
          shouldRemoveFromSession = true;
          console.log(`✅ Kart ${flashcard.id} tamamlandı: ${totalHardMedium} zor/orta + ${updatedEasyCount} kolay`);
        } else {
          console.log(`🔄 Kart ${flashcard.id} devam ediyor: ${totalHardMedium} zor/orta + ${updatedEasyCount} kolay - yeterli değil`);
        }
        
        if (shouldRemoveFromSession) {
          setHardCardsInSession(prev => {
            const newList = prev.filter(c => c.id !== flashcard.id);
            setTimeout(() => {
              hardCardsRef.current = newList;
            }, 0);
            console.log(`🎯 Kart ${flashcard.id} oturum listesinden çıkarıldı`);
            return newList;
          });
          setCardTimers(prev => {
            const newTimers = {...prev};
            delete newTimers[flashcard.id];
            return newTimers;
          });
        }
      }
    };

    window.addEventListener('websocket-message', handleMessage);
    return () => window.removeEventListener('websocket-message', handleMessage);
  }, []);

  // Form kapatıldığında refresh event listener
  useEffect(() => {
    const handleFormClosed = () => {
      console.log('📊 Form kapatıldı, ana sayfa verileri yenileniyor');
      
      // Ana sayfa cache'ini tamamen temizle
      queryClient.removeQueries({ queryKey: ["/api/flashcards"] });
      queryClient.removeQueries({ queryKey: ["/api/topics-with-counts"] });
      
      // Fresh data çek
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ["/api/flashcards"] });
        queryClient.refetchQueries({ queryKey: ["/api/topics-with-counts"] });
      }, 200);
    };

    // Form kapatma event'ini dinle
    window.addEventListener('flashcard-form-closed', handleFormClosed);
    
    return () => {
      window.removeEventListener('flashcard-form-closed', handleFormClosed);
    };
  }, [queryClient]);

  // WebSocket listener using lastMessage hook - session management only  
  useEffect(() => {
    if (lastMessage && lastMessage.type === 'flashcard_reviewed' && lastMessage.payload) {
      const { flashcard } = lastMessage.payload;
      
      // Only update local flashcard data for session management
      queryClient.setQueryData([`/api/flashcards`], (oldData: any) => {
        if (!oldData) return oldData;
        return oldData.map((card: any) => 
          card.id === flashcard.id ? flashcard : card
        );
      });
      
      // Session management using UPDATED data (duplicate control for safety)
      console.log(`🔍 İkinci listener - Kart ${flashcard.id}: ${flashcard.hardCount || 0} zor, ${flashcard.mediumCount || 0} orta, ${flashcard.easyCount || 0} kolay`);
      
      // Güncellenmiş verilerle spaced repetition kontrolü
      const updatedHardCount = flashcard.hardCount || 0;
      const updatedMediumCount = flashcard.mediumCount || 0;
      const updatedEasyCount = flashcard.easyCount || 0;
      const totalHardMedium = updatedHardCount + updatedMediumCount;
      
      // Spaced repetition tamamlanma kuralları (güncellenmiş verilerle)
      let shouldRemoveFromSession = false;
      
      if (totalHardMedium === 0 && updatedEasyCount >= 1) {
        // Sadece kolay: 1 kolay yeterli
        shouldRemoveFromSession = true;
        console.log(`✅ İkinci listener - Kart ${flashcard.id} tamamlandı: Sadece kolay (${updatedEasyCount} kolay)`);
      } else if (totalHardMedium >= 1 && totalHardMedium <= 2 && updatedEasyCount >= 1) {
        // 1-2 zor/orta: 1 kolay yeterli  
        shouldRemoveFromSession = true;
        console.log(`✅ İkinci listener - Kart ${flashcard.id} tamamlandı: ${totalHardMedium} zor/orta + ${updatedEasyCount} kolay`);
      } else if (totalHardMedium >= 3 && updatedEasyCount >= 2) {
        // 3+ zor/orta: 2 kolay gerekli
        shouldRemoveFromSession = true;
        console.log(`✅ İkinci listener - Kart ${flashcard.id} tamamlandı: ${totalHardMedium} zor/orta + ${updatedEasyCount} kolay`);
      } else {
        console.log(`🔄 İkinci listener - Kart ${flashcard.id} devam ediyor: ${totalHardMedium} zor/orta + ${updatedEasyCount} kolay - yeterli değil`);
      }
      
      if (shouldRemoveFromSession) {
        setHardCardsInSession(prev => {
          const newList = prev.filter(c => c.id !== flashcard.id);
          setTimeout(() => {
            hardCardsRef.current = newList;
          }, 0);
          console.log(`🎯 İkinci listener - Kart ${flashcard.id} oturum listesinden çıkarıldı`);
          return newList;
        });
        setCardTimers(prev => {
          const newTimers = {...prev};
          delete newTimers[flashcard.id];
          return newTimers;
        });
      }
    }
  }, [lastMessage, queryClient]);

  // Navigation listener - ana sayfaya döndüğünde otomatik refresh
  useEffect(() => {
    const handleFocus = () => {
      // Sayfa focus olduğunda veya navigation sonrası fresh data çek
      queryClient.removeQueries({ queryKey: ["/api/flashcards"] });
      queryClient.removeQueries({ queryKey: ["/api/topics-with-counts"] });
      
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ["/api/flashcards"] });
        queryClient.refetchQueries({ queryKey: ["/api/topics-with-counts"] });
      }, 50);
    };

    // Component mount olduğunda da çalışsın
    handleFocus();

    // Window focus ve visibility change event'lerini dinle
    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [queryClient]);

  // Router navigation listener - sayfa içi navigation için
  useEffect(() => {
    let lastUrl = window.location.href;
    
    const checkForUrlChange = () => {
      const currentUrl = window.location.href;
      if (currentUrl !== lastUrl && currentUrl.includes('/dashboard')) {
        lastUrl = currentUrl;
        
        // Ana sayfaya navigation yapıldı, fresh data çek
        setTimeout(() => {
          queryClient.removeQueries({ queryKey: ["/api/flashcards"] });
          queryClient.removeQueries({ queryKey: ["/api/topics-with-counts"] });
          
          setTimeout(() => {
            queryClient.refetchQueries({ queryKey: ["/api/flashcards"] });
            queryClient.refetchQueries({ queryKey: ["/api/topics-with-counts"] });
          }, 100);
        }, 200);
      }
    };

    // Check for URL changes periodically
    const interval = setInterval(checkForUrlChange, 500);
    
    return () => clearInterval(interval);
  }, [queryClient]);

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
    
    // ANLIK AKTİF KART SAYISI GÜNCELLEMESİ
    const updateActiveCountsImmediately = (cardId: number, difficulty: string) => {
      const card = allFlashcards.find(c => c.id === cardId);
      if (!card) return;
      
      // Set flag to prevent WebSocket override
      setIsImmediateUpdateActive(true);
      
      // Kartın şu anki durumunu hesapla (bugün çalışılması gereken mi?)
      const now = new Date();
      const wasActive = !card.nextReviewDate || new Date(card.nextReviewDate) <= now;
      
      // Tüm kartlar çalışıldıktan sonra gelecek tekrar tarihine göre pasif olur
      // Easy: 4+ gün sonra (pasif)
      // Medium: 1-2 gün sonra (genelde pasif) 
      // Hard: Hemen tekrar (aktif kalır ama çok kısa süre)
      let willBeActive = false;
      
      // Oturum modunda çalışılan kartlar genelde sonraki güne ertelenir
      if (sessionMode) {
        // Oturum modunda bütün kartlar bitirildiğinde pasif olur
        willBeActive = false;
      } else {
        // Normal modda difficulty'ye göre tahmin
        if (difficulty === 'easy') {
          willBeActive = false;
        } else if (difficulty === 'medium') {
          willBeActive = false; // Medium da genelde yarın için ertelenir
        } else if (difficulty === 'hard') {
          willBeActive = true; // Hard kartlar hemen tekrar çıkar
        }
      }
      
      // Eğer durum değiştiyse, sayıları güncelle
      if (wasActive && !willBeActive) {
        // Aktif karttan pasif karta geçti - sayıyı azalt
        dispatchTopicCounts({
          type: 'UPDATE_SINGLE_TOPIC',
          payload: { topicId: card.topicId, change: -1 }
        });
        // Card became inactive - topic count decreased
      } else if (!wasActive && willBeActive) {
        // Pasif karttan aktif karta geçti - sayıyı artır
        dispatchTopicCounts({
          type: 'UPDATE_SINGLE_TOPIC', 
          payload: { topicId: card.topicId, change: 1 }
        });
        // Card became active - topic count increased
      } else {
        // No state change for this card
      }
      
      // Clear flag after 3 seconds
      setTimeout(() => {
        setIsImmediateUpdateActive(false);
        // Immediate update flag cleared
      }, 3000);
    };
    
    // Anlik güncellemeyi çağır
    updateActiveCountsImmediately(cardId, difficulty);
    
    // ZOR/ORTA KARTLAR İÇİN YENİ ZAMANLAR - HƏR ZAMAN AKTIV
    console.log(`🔍 TIMER KONTROL: sessionMode=${sessionMode}, difficulty=${difficulty}, cardId=${cardId}`);
    
    if (difficulty === "hard") {
      const delayMinutes = 0.5; // 30 saniye
      console.log(`🚨 ZOR KART ALGILANDI! Timer başladılır: ${cardId} için 30 saniyə (sessionMode=${sessionMode})`);
      handleTimedRepeatCard(cardId, delayMinutes);
    } else if (difficulty === "medium") {
      const delayMinutes = 1; // 1 dakika
      console.log(`🟡 ORTA KART ALGILANDI! Timer başladılır: ${cardId} için 60 saniyə (sessionMode=${sessionMode})`);
      handleTimedRepeatCard(cardId, delayMinutes);
    } else if (difficulty === "easy") {
      console.log(`🟢 KOLAY KART - heç timer başlamır`);
    }
    
    // Look in all possible arrays to find the card
    const currentCards = isReviewMode ? reviewCards : (isRandomStudyActive ? randomFlashcards : allFlashcards);
    let card = currentCards.find(c => c.id === cardId);
    
    // If not found, try all flashcards array as fallback
    if (!card) {
      card = allFlashcards.find(c => c.id === cardId);
      // Card found in allFlashcards fallback
    }
    
    if (!card) {
      // Card not found in any array
      return;
    }
    // Card found successfully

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
        if (!sessionMode) console.log(`🔴 Card ${cardId} hardCount: ${updatedState.hardCount}`);
        break;
      case 'medium':
        updatedState.mediumCount++;
        if (!sessionMode) console.log(`🟡 Card ${cardId} mediumCount: ${updatedState.mediumCount}`);
        break;
      case 'easy':
        updatedState.easyCount++;
        if (!sessionMode) console.log(`🟢 Card ${cardId} easyCount: ${updatedState.easyCount}`);
        break;
    }

    // shouldRepeat kontrolü - YENİ SPACED REPETITION KURALLARI
    const shouldRepeatCard = () => {
      const totalHardMedium = updatedState.hardCount + updatedState.mediumCount;
      
      // KURAL 1: Sadece kolay seçildiyse direkt çıkar
      if (totalHardMedium === 0 && updatedState.easyCount >= 1) {
        if (!sessionMode) console.log(`📝 Card ${cardId} - only easy answers, completed after 1 easy`);
        return false;
      }
      
      // KURAL 2: 1-2 zor/orta → 1 kolay yeterli
      if (totalHardMedium >= 1 && totalHardMedium <= 2 && updatedState.easyCount >= 1) {
        if (!sessionMode) console.log(`📝 Card ${cardId} - 1-2 hard/medium (${totalHardMedium}), 1 easy sufficient`);
        return false;
      }
      
      // KURAL 3: 3+ zor/orta → 2 kolay gerekli
      if (totalHardMedium >= 3 && updatedState.easyCount >= 2) {
        if (!sessionMode) console.log(`📝 Card ${cardId} - 3+ hard/medium (${totalHardMedium}), 2 easy sufficient`);
        return false;
      }
      
      // DEVAM: Henüz yeterli kolay almadı
      const neededEasy = totalHardMedium >= 3 ? 2 : (totalHardMedium >= 1 ? 1 : 1);
      if (!sessionMode) console.log(`📝 Card ${cardId} - hard/medium: ${totalHardMedium}, easy: ${updatedState.easyCount}, needs ${neededEasy - updatedState.easyCount} more easy`);
      return true;
    };

    // Tekrar kararı - doğru array'i kullan
    const currentCardsArray = isReviewMode ? reviewCards : (isRandomStudyActive ? randomFlashcards : allFlashcards);
    const currentIndexVar = isReviewMode ? currentCardIndex : currentRandomIndex;
    const alreadyQueued = currentCardsArray.slice(currentIndexVar + 1).some(c => c.id === cardId);
    if (!sessionMode) console.log(`📝 Card ${cardId} already in queue: ${alreadyQueued}`);
    
    if (shouldRepeatCard() && !alreadyQueued) {
      updatedState.currentRepeats++;
      if (!sessionMode) console.log(`🔄 Adding card ${cardId} to queue (repeat ${updatedState.currentRepeats}/${updatedState.maxRepeats})`);
      
      // Add to the correct array based on study mode - IMMEDIATE REPEAT for non-timer cards
      if (isReviewMode) {
        setReviewCards(prev => [...prev, card]);
        // Also add to hardCardsRef for compatibility with existing system
        hardCardsRef.current = [...hardCardsRef.current, card];
        if (!sessionMode) console.log(`🔄 Also added to hardCardsRef, total: ${hardCardsRef.current.length}`);
        
        // For non-timer cards (easy), add immediately to the queue
        if (difficulty === 'easy') {
          if (!sessionMode) console.log(`🔄 Easy card - adding to immediate repeat queue`);
        }
      } else if (isRandomStudyActive) {
        setRandomFlashcards(prev => [...prev, card]);
      }
    } else if (updatedState.easyCount >= 2) {
      if (!sessionMode) console.log(`✅ Card ${cardId} completed! (${updatedState.easyCount} easy answers)`);
    } else if (alreadyQueued) {
      if (!sessionMode) console.log(`⚠️ Card ${cardId} already in queue`);
    } else {
      if (!sessionMode) console.log(`⛔ Card ${cardId} no more repeats needed`);
    }

    // Kart durumunu güncelle
    setCardStates(prev => ({
      ...prev,
      [cardId]: updatedState
    }));

    if (!sessionMode) console.log(`📊 Card ${cardId} state:`, updatedState);
    
    // Check if session should end after card review - IMMEDIATE CHECK
    if (sessionMode && isReviewMode) {
      const remainingCards = reviewCards.length - (currentCardIndex + 1);
      const hardCardsCount = hardCardsInSession.length;
      
      console.log(`🔍 Session check: remainingCards=${remainingCards}, hardCards=${hardCardsCount}, currentIndex=${currentCardIndex}, totalCards=${reviewCards.length}`);
      
      // If this is the last card and no hard cards remain AND no pending timer cards, end session
      const pendingTimerCards = Object.keys(timedRepeatCards).length;
      const totalPendingCards = pendingCards.length;
      
      console.log(`🔍 Timer check: pendingTimerCards=${pendingTimerCards}, totalPendingCards=${totalPendingCards}`);
      
      // SPACED REPETITION KONTROLÜ - Oturum bitmeden önce yeterince kolay yapılmayan kartları kontrol et
      if (remainingCards <= 0) {
        // SON KARTA GELİNDİ - Spaced repetition kurallarını kontrol et
        console.log(`🏁 SON KARTA GELİNDİ - Spaced repetition kontrolü başlıyor`);
        
        // Her kartın spaced repetition durumunu kontrol et - SADECE GERÇEK SPACED REPETITION KURALLARI
        const checkAllCardsCompleted = () => {
          console.log(`🔍 SPACED REPETITION CHECK: reviewCards.length = ${reviewCards.length}`);
          
          // Manuel kontrol - gerçek spaced repetition kurallarına göre
          for (const card of reviewCards) {
            const cardState = cardStates[card.id] || { hardCount: 0, mediumCount: 0, easyCount: 0 };
            const hardMediumCount = cardState.hardCount + cardState.mediumCount;
            const easyCount = cardState.easyCount;
            const requiredEasyCount = hardMediumCount >= 3 ? 2 : 1;
            
            console.log(`🔍 Kart ${card.id} - Eski: h=${card.hardCount || 0}, e=${card.easyCount || 0} | Yeni: h=${cardState.hardCount}, e=${cardState.easyCount}`);
            console.log(`🔍 KONTROL: Kart ${card.id} - ${hardMediumCount} zor/orta, ${easyCount} kolay`);
            
            // KURAL: Zor/orta yapılan kartlar yeterli kolay puan alana kadar devam etmeli
            if (hardMediumCount >= 1 && easyCount < requiredEasyCount) {
              console.log(`⚠️ OTURUM DEVAM ETMELİ: Kart ${card.id} - ${hardMediumCount} zor/orta var, ${easyCount} kolay (${requiredEasyCount} gerekli) - YETERSİZ!`);
              return false; // Bu kart yeterince kolay yapılmamış
            }
          }
          
          console.log('✅ OTURUM BİTEBİLİR: Tüm kartlar yeterince kolay yapıldı');
          return true; // Tüm kartlar tamam
        };
        
        // SPACED REPETITION KONTROLÜ
        if (!checkAllCardsCompleted()) {
          // Oturum bitemez - eksik kartları tekrar kuyruğa ekle
          const incompleteCards = reviewCards.filter(card => {
            const cardState = cardStates[card.id] || { hardCount: 0, mediumCount: 0, easyCount: 0 };
            const hardMediumCount = cardState.hardCount + cardState.mediumCount;
            const easyCount = cardState.easyCount;
            const requiredEasyCount = hardMediumCount >= 3 ? 2 : 1;
            return hardMediumCount >= 1 && easyCount < requiredEasyCount;
          });
          
          console.log(`🔄 ${incompleteCards.length} kart yeterince kolay yapılmadı - tekrar kuyruğa ekleniyor`);
          incompleteCards.forEach(card => {
            const cardState = cardStates[card.id] || { hardCount: 0, mediumCount: 0, easyCount: 0 };
            console.log(`📝 Eksik kart ${card.id}: ${cardState.hardCount || 0} zor, ${cardState.mediumCount || 0} orta, ${cardState.easyCount || 0} kolay`);
          });
          
          // TEK KART FİX: Eğer incompleteCards boşsa ama checkAllCardsCompleted false dönüyorsa,
          // demek ki kartın state'i henüz güncellenmemiş - biraz bekle ve tekrar kontrol et
          if (incompleteCards.length === 0) {
            console.log(`⚠️ İncomplete cards list boş ama session tamamlanmamış - kartın state güncellenmesini bekliyoruz`);
            setTimeout(() => {
              // 500ms sonra tekrar kontrol et - recursive call problemi
              console.log("⚠️ Recursive call skip - waiting for state update");
            }, 500);
            return;
          }
          
          // Eksik kartları yeniden listeye ekle
          setReviewCards(incompleteCards);
          setCurrentCardIndex(0);
          setShowAnswer(false);
          return; // Oturum devam ediyor, burada çık
        }
        
        // Tüm kartlar spaced repetition kurallarına göre tamamlandı - oturumu bitir
        console.log(`✅ Session completed - no more cards to review`);
        
        // SESSION COMPLETION: Normal mode recalculation API çağırışı
        const sessionCardIds = reviewCards.map(card => card.id).filter(id => id);
        if (sessionCardIds.length > 0 && currentUser?.id) {
          console.log(`🔄 Session completion: Recalculating ${sessionCardIds.length} cards with normal mode algorithm`);
          apiRequest("POST", "/api/flashcards/session-complete", {
            cardIds: sessionCardIds,
            userId: currentUser.id
          }).then((response: any) => {
            console.log(`✅ Session completion successful: ${response.updatedCards?.length || 0} cards recalculated with normal mode`);
            // Invalidate queries to refresh data
            queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
            queryClient.invalidateQueries({ queryKey: ["/api/topics-with-counts"] });
          }).catch((error) => {
            console.error("❌ Session completion failed:", error);
          });
        }
        
        setIsReviewMode(false);
        setSessionMode(false);
        setSessionStartTime(null);
        setTimedRepeatCards({});
        setPendingCards([]);
        
        // Session completed - immediate UI update
        console.log("🔄 Session completed - immediate topic count update");
        
        // Find the topic ID for cards completed in this session
        const topicsAffected = new Set<number>();
        reviewCards.forEach(card => {
          if (card && card.topicId && typeof card.topicId === 'number') {
            topicsAffected.add(card.topicId);
          }
        });
        
        // Immediately update local topic counts to 0 for affected topics
        topicsAffected.forEach(topicId => {
          console.log(`📉 IMMEDIATE UPDATE: Setting topic ${topicId} active count to 0`);
          dispatchTopicCounts({ 
            type: 'SET_TOPIC_TO_ZERO', 
            payload: { topicId } 
          });
        });
        
        // Force component rerender for immediate visual feedback
        setForceRenderKey(prev => prev + 1);
        
        // Background cache refresh (non-blocking)
        setTimeout(() => {
          queryClient.invalidateQueries({ queryKey: ["/api/topics-with-counts"] });
          queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
        }, 100);
      } else {
        console.log(`🔄 Session continues - pending timers: ${pendingTimerCards}, remaining: ${remainingCards}`);
      }
    }
    
    // NORMAL MODE: Topic counts updated via WebSocket
    if (!sessionMode && !isReviewMode && !isRandomStudyActive) {
      console.log("🔄 Normal mode card review - topic counts updated via WebSocket");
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
    // Navigate to next card
    
    // ÖNEMLİ: Kullanıcı sonraki karta geçerken bekleme listesindeki kartları ekle
    if (pendingCards.length > 0) {
      // Adding pending cards to queue
      setRandomFlashcards(prev => {
        const newCards = [...prev];
        // Mevcut kartın hemen sonrasına ekle
        const insertPosition = currentRandomIndex + 1;
        newCards.splice(insertPosition, 0, ...pendingCards);
        // Cards added to position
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
      // Move to next card
    } else {
      // All cards completed - session end
      setIsRandomStudyActive(false);
      setSessionMode(false);
      setSessionStartTime(null);
      setTimedRepeatCards({});
      setPendingCards([]); // Oturum bitiminde bekleme listesini temizle
      
      // Topic counts will be updated via WebSocket real-time updates
    }
  };

  // Simple hard card functionality
  const addHardCard = (card: FlashcardType) => {
    setHardCardsInSession(prev => {
      if (prev.find(c => c.id === card.id)) return prev;
      // Hard card added to session
      return [...prev, card];
    });
  };

  // Duplicate function removed - using the main handleFlashcardReview function above
  
  // Oturum çıkış fonksiyonu - çalışılan kartların verilerini koruyarak oturumu bitirir
  const handleExitSession = () => {
    console.log('🚪 Oturum manuel olarak sonlandırılıyor - veriler korunuyor');
    
    // DOĞRU ÇÖZÜM: Çalışılan tüm kartları hesapla (random study mode için)
    if (isRandomStudyActive && randomFlashcards.length > 0 && currentRandomIndex >= 0) {
      const studiedCards = randomFlashcards.slice(0, currentRandomIndex + 1); // Şu ana kadar çalışılan kartlar
      console.log(`📝 Random study: ${studiedCards.length} kart çalışıldı, topic sayıları güncelleniyor`);
      
      // Tamamlanan kartları bul - YENİ MƏNTYIQ (Random mode)
      const completedCards = studiedCards.filter(card => {
        const cardState = cardStates[card.id] || { hardCount: 0, mediumCount: 0, easyCount: 0 };
        const hardMediumCount = cardState.hardCount + cardState.mediumCount;
        const easyCount = cardState.easyCount;
        
        // YENİ MƏNTYIQ: ZOR/ORTA varsa 1 KOLAY kifayətdir, yoxdursa 1 KOLAY kifayətdir
        return hardMediumCount > 0 ? easyCount >= 1 : easyCount >= 1;
      });
      
      console.log(`✅ ${completedCards.length} kart tamamlandı olarak işaretlenecek`);
      
      // Tamamlanan kartların topic'lerini bul ve sayıları güncelle
      const topicsAffected = new Set<number>();
      completedCards.forEach(card => {
        if (card.topicId) {
          topicsAffected.add(card.topicId);
        }
      });
      
      // Topic sayılarını hemen güncelle
      topicsAffected.forEach(topicId => {
        const completedCardsInTopic = completedCards.filter(card => card.topicId === topicId).length;
        console.log(`📉 MANUEL ÇIKIŞ: Topic ${topicId} sayısından ${completedCardsInTopic} kart düşülüyor`);
        
        for (let i = 0; i < completedCardsInTopic; i++) {
          dispatchTopicCounts({ 
            type: 'UPDATE_SINGLE_TOPIC', 
            payload: { topicId, change: -1 } 
          });
        }
      });
      
      // Force re-render
      setForceRenderKey(prev => prev + 1);
    }
    
    // Review mode için ayrı kontrol
    else if (isReviewMode && reviewCards.length > 0 && currentCardIndex >= 0) {
      const studiedCards = reviewCards.slice(0, currentCardIndex + 1); // Şu ana kadar çalışılan kartlar
      console.log(`📝 Review mode: ${studiedCards.length} kart çalışıldı, topic sayıları güncelleniyor`);
      
      // Tamamlanan kartları bul - YENİ MƏNTYIQ (Review mode)
      const completedCards = studiedCards.filter(card => {
        const cardState = cardStates[card.id] || { hardCount: 0, mediumCount: 0, easyCount: 0 };
        const hardMediumCount = cardState.hardCount + cardState.mediumCount;
        const easyCount = cardState.easyCount;
        
        // YENİ MƏNTYIQ: ZOR/ORTA varsa 1 KOLAY kifayətdir, yoxdursa 1 KOLAY kifayətdir
        return hardMediumCount > 0 ? easyCount >= 1 : easyCount >= 1;
      });
      
      console.log(`✅ ${completedCards.length} kart tamamlandı olarak işaretlenecek`);
      
      // Tamamlanan kartların topic'lerini bul ve sayıları güncelle
      const topicsAffected = new Set<number>();
      completedCards.forEach(card => {
        if (card.topicId) {
          topicsAffected.add(card.topicId);
        }
      });
      
      // Topic sayılarını hemen güncelle
      topicsAffected.forEach(topicId => {
        const completedCardsInTopic = completedCards.filter(card => card.topicId === topicId).length;
        console.log(`📉 MANUEL ÇIKIŞ: Topic ${topicId} sayısından ${completedCardsInTopic} kart düşülüyor`);
        
        for (let i = 0; i < completedCardsInTopic; i++) {
          dispatchTopicCounts({ 
            type: 'UPDATE_SINGLE_TOPIC', 
            payload: { topicId, change: -1 } 
          });
        }
      });
      
      // Force re-render
      setForceRenderKey(prev => prev + 1);
    }
    
    // Oturum modunu kapat
    setIsReviewMode(false);
    setSessionMode(false);
    setSessionStartTime(null);
    
    // TİMER TEMİZLİK: Aktif timerları durdur (MANUEL ÇIKIŞ)
    console.log(`🛑 MANUEL ÇIKIŞ: ${Object.keys(timedRepeatCards).length} aktif timer temizleniyor`);
    Object.values(timedRepeatCards).forEach(timerId => {
      clearTimeout(timerId);
      console.log(`🗑️ Timer temizlendi`);
    });
    
    // Timer state'leri temizle
    setTimedRepeatCards({});
    
    // Pending kartları temizle
    setPendingCards([]);
    
    // Random study'yi de kapat
    setIsRandomStudyActive(false);
    
    // Backend'i de güncelle
    queryClient.invalidateQueries({ queryKey: ['/api/topics-with-counts'] });
    
    console.log('✅ Oturum başarıyla sonlandırıldı - ana sayfaya dönülüyor');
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
  const handleOpenStudyTopic = async (topic: Topic) => {
    // Check if there are actually subtopics
    const hasSubtopics = topics.some(t => t.parentId === topic.id);
    
    if (hasSubtopics) {
      setPracticeParentTopicStack([...practiceParentTopicStack, topic.id]);
    } else {
      // If no subtopics, start study with this topic
      await startStudyWithTopic(topic);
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
  
  // Get active topics for practice - LOCAL STATE VERSION for instant updates
  const getActivePracticeTopics = (): Topic[] => {
    const currentParentId = getPracticeCurrentParentId();
    return localTopicsList.filter(topic => topic.parentId === currentParentId);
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
  const startStudyWithTopic = async (topic: Topic) => {
    // Fresh data fetch için önce cache'i temizle
    queryClient.removeQueries({ queryKey: ['/api/flashcards'] });
    
    let topicFlashcards: any[] = [];
    
    // Bu konuya ait güncel kartları fetch et
    try {
      const response = await fetch(`/api/flashcards?userId=${currentUser?.id}&topicId=${topic.id}&includeChildTopics=false`);
      const freshTopicCards = await response.json();
      
      // Aktif kartları filtrele
      topicFlashcards = freshTopicCards.filter((card: any) => {
        // Aktif kart kontrolü - yeni algoritma
        if (!isCardActive(card)) return false;
        return true;
      });
      
      console.log(`🔄 ${topic.name} konusu için ${topicFlashcards.length} güncel aktif kart bulundu`);
    } catch (error) {
      console.error("Fresh data fetch hatası:", error);
      // Fallback olarak mevcut cache'deki kartları kullan
      topicFlashcards = flashcards.filter(card => {
        if (card.topicId !== topic.id) return false;
        if (!isCardActive(card)) return false;
        return true;
      });
    }
    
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
              {t("nav.home")}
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
                      console.log("🎯 Breadcrumb tıklandı - topicId:", topicId, "index:", topicIndex);
                      console.log("🎯 Mevcut parentTopicStack:", parentTopicStack);
                      
                      // Stack'i bu konuma kadar kes
                      const newStack = parentTopicStack.slice(0, topicIndex + 1);
                      console.log("🎯 Yeni stack:", newStack);
                      
                      // Stack'i temizle ve yeniden oluştur
                      resetParentStack();
                      
                      // Yeni stack'i ekle
                      for (const id of newStack) {
                        addToParentStack(id);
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
                <i className="ri-folder-add-line mr-1"></i> {t("topic.create")}
              </Button>
              <Button onClick={handleCreateFlashcard} variant="outline">
                <i className="ri-add-line mr-1"></i> {t("card.create")}
              </Button>
              <Button 
                onClick={handleCreateWithAI} 
                variant="secondary"
                className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700"
              >
                <i className="ri-robot-line mr-1"></i> {t("card.createWithAI")}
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
                  <i className="ri-folder-add-line mr-1"></i> {t("topic.create")}
                </Button>
                <Button onClick={handleCreateFlashcard} variant="outline" className="flex-1">
                  <i className="ri-add-line mr-1"></i> {t("card.create")}
                </Button>
              </div>
              
              {/* Second row: AI ile Oluştur + Yenile */}
              <div className="flex gap-2">
                <Button 
                  onClick={handleCreateWithAI} 
                  variant="secondary"
                  className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700 flex-1"
                >
                  <i className="ri-robot-line mr-1"></i> {t("card.createWithAI")}
                </Button>

              </div>
            </div>
          </div>
          


          {/* Ana konular & Alt konular - Ana sayfa */}
          {parentTopicStack.length === 0 ? (
            // Ana konular - ana sayfada yatay görünüm
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4 dark:text-white">{t("topic.mainTopics")}</h3>
              <div className="flex flex-wrap gap-4 overflow-x-auto pb-4 md:gap-4 gap-2" data-topics-grid="notes-main">
                {activeTopics
                  .filter(topic => topic.userId === currentUser?.id && topic.parentId === null)
                  .map((topic) => (
                    <div 
                      key={`${topic.id}-${forceRenderKey}-${localTopicCounts[topic.id]?.due || 0}-${refreshTrigger}`}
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
                              {t("study.randomStudy")}
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={(e) => {
                                e.stopPropagation();
                                setStatsModalOpen(true);
                                setSelectedStatsTopic(topic);
                              }}
                            >
                              <i className="ri-bar-chart-line mr-2"></i>
                              {t("general.statistics")}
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
                            {getActiveCardCount(topic.id)} {t("card.card")} • {topics.filter(t => t.parentId === topic.id).length} {t("topic.subtopic")}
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
                        onClick={async (e) => {
                          e.stopPropagation();
                          await handleStartStudyForTopic(topic);
                        }}
                        disabled={getActiveCardCount(topic.id) === 0}
                        key={`study-btn-${topic.id}-${forceRenderKey}`}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = `${topic.color}30`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = `${topic.color}20`;
                        }}
                      >
                        {t("study.studyFromTopic")}
                      </Button>
                    </div>
                ))}
              </div>
            </div>
          ) : (
            // Alt konular - hiyerarşik görünüm - LOCAL STATE VERSION for instant updates
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8" key={`topics-grid-${uiUpdateKey}`} data-topics-grid="notes-sub">
              {localTopicsList
                .filter(topic => topic.userId === currentUser?.id && topic.parentId === currentParentId)
                .map((topic) => (
                  <div 
                    key={`${topic.id}-${forceRenderKey}-${localTopicCounts[topic.id]?.due || 0}-${refreshTrigger}-${uiUpdateKey}`}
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
                          <span id={`topic-count-${topic.id}`} key={`count-${topic.id}-${forceRenderKey}`}>{getActiveCardCount(topic.id)}</span> kart • {topics.filter(t => t.parentId === topic.id).length} alt konu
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
                      onClick={async (e) => {
                        e.stopPropagation();
                        await handleStartStudyForTopic(topic);
                      }}
                      disabled={getActiveCardCount(topic.id) === 0}
                      key={`study-btn-2-${topic.id}-${forceRenderKey}`}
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
                      <i className="ri-add-line mr-1"></i> {t("card.create")}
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
                      <i className="ri-add-line mr-1"></i> {t("card.create")}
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
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6" key={`practice-topics-${uiUpdateKey}`} data-topics-grid="practice">
            {getActivePracticeTopics().map((topic) => (
              <ContextMenu key={`practice-topic-${topic.id}-${uiUpdateKey}`}>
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
        onCreateAnother={() => {
          // Yeni kart oluşturma modunda kal - formu açık tut
          setSelectedFlashcard(undefined); // Formu temizle
          // isFlashcardFormOpen zaten true, bu yüzden form açık kalacak
        }}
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
              {t("form.cancel")}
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
              {t("card.start.study")}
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
                onExitSession={handleExitSession}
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
                  
                  // Session ending - her zaman kontrol yap
                  console.log(`🎯 OTURUM KONTROLÜ: currentCardIndex=${currentCardIndex}, reviewCards.length=${reviewCards.length}`);
                  
                  if (currentCardIndex < reviewCards.length - 1) {
                    console.log(`➡️ Sonraki karta geçiliyor: ${currentCardIndex + 1}`);
                    setCurrentCardIndex(currentCardIndex + 1);
                    setShowAnswer(false);
                  } else {
                    console.log(`🏁 SON KARTA GELİNDİ - Oturum bitiş kontrolü başlıyor`);
                    // Session ending - check completion criteria
                    
                    // SPACED REPETITION KURALI: Zor/orta kartlar yeterince kolay yapılana kadar devam
                    const checkAllCardsCompleted = () => {
                      console.log(`🔍 SPACED REPETITION CHECK: reviewCards.length = ${reviewCards.length}`);
                      
                      // Güncel flashcard verilerini kullan (WebSocket'ten gelen)
                      const updatedCards = reviewCards.map(card => {
                        const updatedCard = allFlashcards.find(fc => fc.id === card.id);
                        console.log(`🔍 Kart ${card.id} - Eski: h=${card.hardCount}, e=${card.easyCount} | Yeni: h=${updatedCard?.hardCount}, e=${updatedCard?.easyCount}`);
                        return updatedCard || card; // Güncel veri yoksa eski veriyi kullan
                      });
                      
                      // Tüm kartları kontrol et, hiçbiri eksik kolay yapılmamış olmalı
                      for (let card of updatedCards) {
                        const hardMediumCount = (card.hardCount || 0) + (card.mediumCount || 0);
                        const easyCount = card.easyCount || 0;
                        
                        console.log(`🔍 KONTROL: Kart ${card.id} - ${hardMediumCount} zor/orta, ${easyCount} kolay`);
                        
                        // YENİ SPACED REPETITION KURALLARI:
                        // 1-2 kez orta/zor → 1 kez kolay yeterli
                        // 3+ kez orta/zor → 2 kez kolay gerekli
                        const requiredEasyCount = hardMediumCount >= 3 ? 2 : 1;
                        
                        if (hardMediumCount >= 1 && easyCount < requiredEasyCount) {
                          console.log(`⚠️ OTURUM DEVAM ETMELİ: Kart ${card.id} - ${hardMediumCount} zor/orta var, ${easyCount} kolay (${requiredEasyCount} gerekli) - YETERSİZ!`);
                          return false; // Bu kart yeterince kolay yapılmamış
                        }
                      }
                      
                      console.log('✅ OTURUM BİTEBİLİR: Tüm kartlar yeterince kolay yapıldı');
                      return true; // Tüm kartlar tamam
                    };
                    
                    // ÖNCELİKLE SPACED REPETITION KONTROLÜ YAP
                    if (!checkAllCardsCompleted()) {
                      // Oturum bitemez - eksik kartları tekrar kuyruğa ekle
                      const incompleteCards = reviewCards.map(card => {
                        const updatedCard = allFlashcards.find(fc => fc.id === card.id);
                        return updatedCard || card;
                      }).filter(card => {
                        const hardMediumCount = (card.hardCount || 0) + (card.mediumCount || 0);
                        const easyCount = card.easyCount || 0;
                        const requiredEasyCount = hardMediumCount >= 3 ? 2 : 1;
                        return hardMediumCount >= 1 && easyCount < requiredEasyCount;
                      });
                      
                      console.log(`🔄 ${incompleteCards.length} kart yeterince kolay yapılmadı - tekrar kuyruğa ekleniyor`);
                      incompleteCards.forEach(card => {
                        console.log(`📝 Kart ${card.id}: ${card.hardCount || 0} zor, ${card.mediumCount || 0} orta, ${card.easyCount || 0} kolay`);
                      });
                      
                      // Eksik kartları yeniden listeye ekle
                      setReviewCards(incompleteCards);
                      setCurrentCardIndex(0);
                      setShowAnswer(false);
                    } else if (hardCardsRef.current.length > 0) {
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
                      
                      // SESSION COMPLETION: Normal mode recalculation API çağırışı
                      const sessionCardIds = reviewCards.map(card => card.id).filter(id => id);
                      if (sessionCardIds.length > 0 && currentUser?.id) {
                        console.log(`🔄 Session completion: Recalculating ${sessionCardIds.length} cards with normal mode algorithm`);
                        apiRequest("POST", "/api/flashcards/session-complete", {
                          cardIds: sessionCardIds,
                          userId: currentUser.id
                        }).then((response: any) => {
                          console.log(`✅ Session completion successful: ${response.updatedCards?.length || 0} cards recalculated with normal mode`);
                          // Invalidate queries to refresh data
                          queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
                          queryClient.invalidateQueries({ queryKey: ["/api/topics-with-counts"] });
                        }).catch((error) => {
                          console.error("❌ Session completion failed:", error);
                        });
                      }
                      
                      // ANLIK OTURUM BİTİŞİ - Tüm çalışılan kartları pasif yap
                      const handleSessionCompletion = () => {
                        setIsImmediateUpdateActive(true);
                        
                        // Çalışılan kartların topic'lerini bul ve sayıları sıfırla
                        const topicsToUpdate = new Set<number>();
                        reviewCards.forEach(card => {
                          topicsToUpdate.add(card.topicId);
                        });
                        
                        topicsToUpdate.forEach(topicId => {
                          // Bu topic'teki aktif kart sayısını sıfırla
                          dispatchTopicCounts({
                            type: 'SET_TOPIC_TO_ZERO',
                            payload: { topicId }
                          });
                          console.log(`📉 OTURUM BİTİŞİ: Topic ${topicId} aktif kart sayısı sıfırlandı`);
                        });
                        
                        // Flag'i 5 saniye sonra temizle
                        setTimeout(() => {
                          setIsImmediateUpdateActive(false);
                          console.log('🚩 Session completion update flag cleared');
                        }, 5000);
                      };
                      
                      handleSessionCompletion();
                      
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
