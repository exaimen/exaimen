import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import PostCard from "@/components/social/PostCard";
import { useAppContext } from "@/context/AppContext";
import { type Post } from "@shared/schema";
import { Loader2, Search, Heart, MessageCircle, Share2, ChevronLeft, ChevronRight, Plus, ChevronDown, ChevronUp, BookOpen, Play, Eye, Bookmark } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import ExploreFlashcardReview from "@/components/ExploreFlashcardReview";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useWebSocket } from "@/context/WebSocketContext";

// Featured Post Interface for Carousel
interface FeaturedPost extends Post {
  featured?: boolean;
  user?: any; // Temporary fix for user data
}

export default function Explore() {
  const { currentUser } = useAppContext();
  const [, navigate] = useLocation();
  const webSocket = useWebSocket();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentCarouselIndex, setCurrentCarouselIndex] = useState(0);
  const [animationTrigger, setAnimationTrigger] = useState(0);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [shareTitle, setShareTitle] = useState("");
  const [shareDescription, setShareDescription] = useState("");
  const [shareCardCount, setShareCardCount] = useState("all");
  const [customCardCount, setCustomCardCount] = useState("");
  const [includeSubtopics, setIncludeSubtopics] = useState(true);
  const [shareImageUrl, setShareImageUrl] = useState("");
  const [showMyShares, setShowMyShares] = useState(false);
  const [expandedTopics, setExpandedTopics] = useState<Set<number>>(new Set());
  const [expandedMainTopics, setExpandedMainTopics] = useState<Set<number>>(new Set());
  const [selectedSharedTopic, setSelectedSharedTopic] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  
  // Study mode states - Keşfet sayfası için çalışma sistemi (algoritmaları bozmadan)
  const [isStudyMode, setIsStudyMode] = useState(false);
  const [studyCards, setStudyCards] = useState<any[]>([]);
  const [currentStudyIndex, setCurrentStudyIndex] = useState(0);
  const [studySessionMode, setStudySessionMode] = useState(true);
  const [cardStates, setCardStates] = useState<{[key: number]: {hardCount: number, mediumCount: number, easyCount: number, currentRepeats: number, maxRepeats: number}}>({});
  const [hardCardsInSession, setHardCardsInSession] = useState<any[]>([]);
  const [cardTimers, setCardTimers] = useState<{[key: number]: {time: number, difficulty: string}}>({});
  const [studyTopicName, setStudyTopicName] = useState("");
  
  // Pagination state for grid when it fills up
  const [showAllPosts, setShowAllPosts] = useState(false);
  
  // Optimistic updates for like/save actions
  const [optimisticUpdates, setOptimisticUpdates] = useState<{[key: string]: {liked?: boolean, saved?: boolean, likeCount?: number}}>({});

  // WebSocket listener for like/save real-time updates + shared topics cache refresh
  useEffect(() => {
    if (!webSocket?.addListener || !webSocket?.removeListener) return;

    const handleLikeSaveUpdate = (data: any) => {
      console.log('🔄 LIKE/SAVE REAL-TIME UPDATE:', data);
      
      // CAROUSEL ISOLATION FIX: Don't call fetchSharedTopics, use optimistic updates instead
      // Invalidate shared topics to refetch like/save counts WITHOUT refetching everything
      queryClient.invalidateQueries({ queryKey: ['/api/shared-topics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      
      // Also invalidate status queries for immediate UI updates
      if (data.payload?.topicId) {
        queryClient.invalidateQueries({ 
          queryKey: [`/api/shared-topics/${data.payload.topicId}/status`] 
        });
      }
      
      // Update local state optimistically without full refetch (CAROUSEL PROTECTION)
      if (data.payload?.topicId) {
        setSharedTopics(prev => 
          prev.map(topic => 
            topic.id === data.payload.topicId 
              ? { 
                  ...topic, 
                  userLiked: data.payload.liked ?? topic.userLiked,
                  userSaved: data.payload.saved ?? topic.userSaved,
                  likeCount: data.payload.likeCount ?? topic.likeCount
                } 
              : topic
          )
        );
      }
    };

    // SHARED TOPICS CACHE YENİLEME - AI kart oluşturulduktan sonra 10+ kart kontrolü
    const handleSharedTopicsUpdate = (data: any) => {
      console.log('🔄 SHARED TOPICS CACHE REFRESH:', data);
      
      // AI kart oluşturulduktan sonra shared topics'leri yenile
      // Böylece 10+ kart şartını karşılayan konular aktif hale gelir
      queryClient.invalidateQueries({ queryKey: ['/api/shared-topics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      
      console.log('✅ Shared topics cache yenilendi - 10+ kart şartı kontrol edilecek');
    };

    // STUDY COUNT REAL-TIME UPDATE - Grid cards için WebSocket listener
    const handleStudyUpdate = (data: any) => {
      console.log('👁️ STUDY COUNT REAL-TIME UPDATE (GRID):', data);
      
      // CAROUSEL ISOLATION FIX: Don't call fetchSharedTopics, use optimistic updates
      // Update local state optimistically without full refetch (CAROUSEL PROTECTION)
      if (data.payload?.topicId) {
        setSharedTopics(prev => 
          prev.map(topic => 
            topic.id === data.payload.topicId 
              ? { 
                  ...topic, 
                  studyCount: data.payload.studyCount ?? topic.studyCount
                } 
              : topic
          )
        );
      }
      
      // Light cache invalidation without full component rerender
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/shared-topics'] });
      
      console.log('✅ Grid study count optimistically updated - carousel preserved');
    };

    console.log('🔧 Explore: Adding WebSocket listeners for real-time updates');
    webSocket.addListener('like_update', handleLikeSaveUpdate);
    webSocket.addListener('save_update', handleLikeSaveUpdate);
    webSocket.addListener('shared_topics_update', handleSharedTopicsUpdate);
    webSocket.addListener('study_update', handleStudyUpdate);

    return () => {
      console.log('🔧 Explore: Removing WebSocket listeners');
      webSocket.removeListener('like_update', handleLikeSaveUpdate);
      webSocket.removeListener('save_update', handleLikeSaveUpdate);
      webSocket.removeListener('shared_topics_update', handleSharedTopicsUpdate);
      webSocket.removeListener('study_update', handleStudyUpdate);
    };
  }, [webSocket, queryClient]);

  // Toggle topic expansion
  const toggleTopicExpansion = (topicId: number) => {
    setExpandedTopics(prev => {
      const newSet = new Set(prev);
      if (newSet.has(topicId)) {
        newSet.delete(topicId);
      } else {
        newSet.add(topicId);
      }
      return newSet;
    });
  };

  // Keşfet sayfası için çalışma başlatma - İSTATİSTİK TUTMAZ
  const handleStartStudyFromSharedTopic = async (sharedTopic: any) => {
    console.log(`🎯 KEŞFET: "${sharedTopic.title}" konusundan çalışma başlatılıyor (istatistik tutulmayacak)...`);
    console.log('🔍 KEŞFET: Shared topic data:', sharedTopic);
    
    // Get the actual shared topic ID (handle different formats) - OUTSIDE TRY-CATCH
    let sharedTopicId = sharedTopic.id;
    
    // If it's a generated post ID like "shared-8-0", extract the shared topic ID  
    if (typeof sharedTopicId === 'string' && sharedTopicId.startsWith('shared-')) {
      const parts = sharedTopicId.split('-');
      sharedTopicId = parseInt(parts[1]); // Get the shared topic ID
    }
    
    // If we have contentReferenceId, use that instead (it's the actual shared topic ID)
    if (sharedTopic.contentReferenceId) {
      sharedTopicId = sharedTopic.contentReferenceId;
    }
    
    console.log(`🆔 KEŞFET: Using shared topic ID: ${sharedTopicId}`);
    console.log(`🔍 DEBUG: currentUser =`, currentUser);
    console.log(`🔍 DEBUG: sharedTopicId = ${sharedTopicId}, type = ${typeof sharedTopicId}`);
    console.log(`🔍 DEBUG: studyMutation =`, studyMutation);
    
    // Track study session start - MUST BE OUTSIDE TRY-CATCH TO ALWAYS RUN
    if (currentUser && typeof sharedTopicId === 'number') {
      console.log(`📊 STUDY TRACKING: User ${currentUser.id} starting shared topic ${sharedTopicId}`);
      console.log(`🔥 STUDY TRACKING: Calling studyMutation.mutate() - Bu çalışma sayısı artırılmalı!`);
      console.log(`🔥 STUDY TRACKING: studyMutation.isPending = ${studyMutation.isPending}`);
      studyMutation.mutate(sharedTopicId);
      console.log(`✅ STUDY TRACKING: studyMutation.mutate() CALLED!`);
    } else {
      console.log(`❌ STUDY TRACKING: Cannot track study - missing user or topicId`);
      console.log(`❌ STUDY TRACKING DEBUG: currentUser = ${currentUser}, sharedTopicId = ${sharedTopicId}, type = ${typeof sharedTopicId}`);
    }
    
    try {
      
      // Paylaşılan konuya ait kartları al
      const response = await fetch(`/api/shared-topics/${sharedTopicId}/flashcards`);
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }
      
      const cards = await response.json();
      
      console.log(`📊 KEŞFET: API Response:`, cards);
      
      if (!cards || !Array.isArray(cards) || cards.length === 0) {
        toast({
          title: "Hata", 
          description: "Bu konuda çalışılacak kart bulunamadı.",
          variant: "destructive",
        });
        return;
      }
      
      console.log(`📊 KEŞFET: ${sharedTopic.title} konusundan ${cards.length} kart bulundu`);
      
      // Çalışma durumunu başlat - İSTATİSTİK YOK
      setStudyCards(cards);
      setCurrentStudyIndex(0);
      setStudySessionMode(true);
      setCardStates({}); // Kart durumlarını sıfırla
      setStudyTopicName(sharedTopic.title);
      setIsStudyMode(true);
      
      console.log(`✅ KEŞFET: ${sharedTopic.title} konusundan çalışma başlatıldı - İSTATİSTİK TUTULMAYACAK`);
      console.log(`🎮 KEŞFET: Study mode aktif, ${cards.length} kart yüklendi`);
      console.log(`🎯 KEŞFET: İlk kart:`, cards[0]);
      
    } catch (error) {
      console.error("Keşfet çalışma hatası:", error);
      toast({
        title: "Hata",
        description: "Kartlar yüklenirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  // Keşfet çalışma modunda kart değerlendirme - SPACED REPETITION ALGORİTMASI
  const handleStudyCardReview = (cardId: number, difficulty: string) => {
    console.log(`🎯 KEŞFET ÇALIŞMA: Kart ${cardId} - ${difficulty} (İSTATİSTİK TUTULMAYACAK)`);
    
    // Mevcut kart durumunu al
    const currentState = cardStates[cardId] || {
      hardCount: 0,
      mediumCount: 0,
      easyCount: 0
    };
    
    // Yeni durumu hesapla (sayıları artır)
    const updatedState = {
      hardCount: currentState.hardCount + (difficulty === 'hard' ? 1 : 0),
      mediumCount: currentState.mediumCount + (difficulty === 'medium' ? 1 : 0),
      easyCount: currentState.easyCount + (difficulty === 'easy' ? 1 : 0)
    };
    
    // Kart durumunu güncelle
    setCardStates(prev => ({
      ...prev,
      [cardId]: updatedState
    }));
    
    console.log(`📊 KEŞFET: Kart ${cardId} durumu - Hard:${updatedState.hardCount}, Medium:${updatedState.mediumCount}, Easy:${updatedState.easyCount}`);
    
    // ZOR veya ORTA seçildiyse kartı hemen tekrar getir
    if (difficulty === 'hard' || difficulty === 'medium') {
      const currentCard = studyCards[currentStudyIndex];
      if (currentCard) {
        setStudyCards(prev => {
          const newCards = [...prev];
          // Kartı mevcut pozisyondan sonraki ilk pozisyona ekle
          newCards.splice(currentStudyIndex + 1, 0, currentCard);
          return newCards;
        });
        console.log(`🔄 KEŞFET: Kart ${cardId} (${difficulty}) hemen tekrar getirildi`);
      }
    }
    
    // Sonraki karta geç
    handleNextStudyCard();
  };

  // Spaced Repetition Algorithm - ZOR/ORTA kartlar hemen tekrar gelir
  const checkSessionCompletion = () => {
    const currentCard = studyCards[currentStudyIndex];
    if (!currentCard) return false;
    
    const state = cardStates[currentCard.id] || {
      hardCount: 0,
      mediumCount: 0,
      easyCount: 0
    };
    
    // Session bitirme koşulları: En az 2 KOLAY ve hiç ZOR/ORTA kalmamış
    const hasEnoughEasy = state.easyCount >= 2;
    const hasNoHardOrMedium = state.hardCount === 0 && state.mediumCount === 0;
    
    return hasEnoughEasy && hasNoHardOrMedium;
  };

  // Sonraki çalışma kartına geç
  const handleNextStudyCard = () => {
    if (currentStudyIndex < studyCards.length - 1) {
      setCurrentStudyIndex(currentStudyIndex + 1);
    } else {
      // Çalışma tamamlandı
      handleExitStudyMode();
    }
  };

  // Çalışma modundan çık
  const handleExitStudyMode = () => {
    console.log('🚪 KEŞFET: Çalışma modu sonlandırılıyor');
    setIsStudyMode(false);
    setStudyCards([]);
    setCurrentStudyIndex(0);
    setCardStates({});
    setStudyTopicName("");
    
    // Detay modalını tekrar aç
    setIsDetailModalOpen(true);
    
    console.log('✅ KEŞFET: Çalışma modu temizlendi - hiç istatistik kaydedilmedi');
    console.log('🔙 KEŞFET: Detay modalı açılıyor');
  };
  const { toast } = useToast();
  const [previousCarouselIndex, setPreviousCarouselIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const autoSlideInterval = useRef<NodeJS.Timeout | null>(null);

  // Get all posts for the social media feed - show shadow content
  const { 
    data: allPosts = [], 
    isLoading: isLoadingPosts 
  } = useQuery({
    queryKey: ["/api/posts"],
  });

  // STATE - Direct shared topics state (React Query problemi çözümü)
  const [sharedTopics, setSharedTopics] = useState<any[]>([]);
  const [isLoadingSharedTopics, setIsLoadingSharedTopics] = useState(false);

  // DIRECT FETCH - Shared topics'i doğrudan fetch et (cache sorununu çözmek için)
  const fetchSharedTopics = useCallback(async () => {
    setIsLoadingSharedTopics(true);
    try {
      console.log('🔍 SHARED TOPICS FETCH - Tüm kullanıcılardan paylaşımlar getiriliyor');
      
      // FORCE CACHE BYPASS - Her seferinde farklı timestamp ile
      const timestamp = Date.now() + Math.random();
      const response = await fetch(`/api/shared-topics?_t=${timestamp}&_r=${Math.random()}`, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate, max-age=0',
          'Pragma': 'no-cache',
          'Expires': '0',
          'If-Modified-Since': 'Thu, 01 Jan 1970 00:00:00 GMT'
        }
      });
      const topics = await response.json();
      console.log('📋 SHARED TOPICS FETCH SONUCU:', topics.length, 'paylaşım bulundu');
      console.log('🔍 RAW API RESPONSE FIRST TOPIC:', topics[0]);
      
      // DEBUG: Study count verisini kontrol et
      topics.forEach((topic: any) => {
        console.log(`🔍 INITIAL TOPIC DEBUG: ${topic.title} - studyCount: ${topic.studyCount}, likeCount: ${topic.likeCount}`);
      });
      
      // Get user's like/save status for each topic
      if (currentUser?.id) {
        const topicsWithStatus = await Promise.all(
          topics.map(async (topic: any) => {
            try {
              const statusResponse = await fetch(`/api/shared-topics/${topic.id}/status/${currentUser.id}?_t=${timestamp}`, {
                cache: 'no-cache',
                headers: {
                  'Cache-Control': 'no-cache, no-store, must-revalidate',
                  'Pragma': 'no-cache'
                }
              });
              const status = await statusResponse.json();
              const result = { ...topic, userLiked: status.liked, userSaved: status.saved };
              console.log(`🔍 TRANSFORMATION DEBUG: ${topic.title} - Before: studyCount=${topic.studyCount}, After: studyCount=${result.studyCount}`);
              return result;
            } catch (error) {
              return { ...topic, userLiked: false, userSaved: false };
            }
          })
        );
        setSharedTopics(topicsWithStatus);
      } else {
        setSharedTopics(topics.map((topic: any) => ({ ...topic, userLiked: false, userSaved: false })));
      }
    } catch (error) {
      console.error('Shared topics fetch error:', error);
      setSharedTopics([]);
    } finally {
      setIsLoadingSharedTopics(false);
    }
  }, [currentUser?.id]);

  // Effect - Sayfa yüklendiğinde ve kullanıcı değiştiğinde shared topics'i fetch et
  useEffect(() => {
    console.log('🚀 USEEFFECT FETCH SHARED TOPICS:', currentUser ? 'User found' : 'No user');
    if (currentUser) {
      console.log('📡 CALLING fetchSharedTopics()...');
      fetchSharedTopics();
    }
  }, [currentUser, fetchSharedTopics]);

  // WebSocket listener for shared topic creation - Cross-user real-time updates
  useEffect(() => {
    const handleSharedTopicCreated = (data: any) => {
      console.log('🔥 EXPLORE PAGE: Yeni shared topic oluşturuldu, light cache invalidation!', data);
      // CAROUSEL ISOLATION FIX: Don't call fetchSharedTopics, use light cache invalidation
      queryClient.invalidateQueries({ queryKey: ['/api/shared-topics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
    };

    const handleStudyUpdateSecondary = (data: any) => {
      console.log('📚 EXPLORE PAGE: Study update received, light cache invalidation!', data);
      // CAROUSEL ISOLATION FIX: Don't call fetchSharedTopics, use light cache invalidation
      queryClient.invalidateQueries({ queryKey: ['/api/shared-topics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
    };

    webSocket.addListener('shared_topic_created', handleSharedTopicCreated);
    webSocket.addListener('study_update', handleStudyUpdateSecondary);

    return () => {
      webSocket.removeListener('shared_topic_created', handleSharedTopicCreated);
      webSocket.removeListener('study_update', handleStudyUpdateSecondary);
    };
  }, [webSocket, queryClient]);

  // Get user's topics for sharing (hierarchical structure)
  const { data: shareableTopics = [] } = useQuery({
    queryKey: ['/api/topics-with-counts', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return [];
      const response = await fetch(`/api/topics-with-counts?userId=${currentUser.id}`);
      const topics = await response.json();
      
      // Create hierarchical structure - organize main topics with their subtopics
      const mainTopics = topics.filter((topic: any) => !topic.parentId);
      const subTopics = topics.filter((topic: any) => topic.parentId);
      
      return mainTopics.map((mainTopic: any) => ({
        ...mainTopic,
        canShare: mainTopic.totalCardCount >= 5,
        level: 0,
        isMainTopic: true,
        subtopics: subTopics
          .filter((sub: any) => sub.parentId === mainTopic.id)
          .map((subTopic: any) => ({
            ...subTopic,
            canShare: subTopic.totalCardCount >= 5,
            level: 1,
            isMainTopic: false
          }))
      }));
    },
    enabled: !!currentUser?.id && isShareDialogOpen
  });

  // Get user's shared topics
  const { data: mySharedTopics = [] } = useQuery({
    queryKey: ['/api/my-shared-topics', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return [];
      const response = await fetch(`/api/my-shared-topics?userId=${currentUser.id}`);
      return await response.json();
    },
    enabled: !!currentUser?.id && isShareDialogOpen && showMyShares
  });

  // Share topic mutation
  const shareTopicMutation = useMutation({
    mutationFn: async (data: { topicId: number; title: string; description: string; cardCount: string; includeSubtopics: boolean; imageUrl: string | null }) => {
      const response = await apiRequest("POST", "/api/shared-topics", {
        topicId: data.topicId,
        title: data.title,
        description: data.description,
        cardCount: data.cardCount === "all" ? null : parseInt(data.cardCount),
        includeSubtopics: data.includeSubtopics,
        imageUrl: data.imageUrl,
        userId: currentUser?.id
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
      setIsShareDialogOpen(false);
      setSelectedTopicId(null);
      setShareTitle("");
      setShareDescription("");
      setShareCardCount("all");
      setCustomCardCount("");
      setIncludeSubtopics(true);
      setShareImageUrl("");
      // Refresh posts and shared topics to show the new shared topic
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/shared-topics'] });
    },
    onError: () => {
      toast({
        title: "Hata!",
        description: "Konu paylaşılırken bir hata oluştu.",
        variant: "destructive"
      });
    }
  });

  // Handle topic selection and auto-fill title
  const handleTopicSelect = (topicId: string) => {
    const topic = shareableTopics.find((t: any) => t.id.toString() === topicId);
    setSelectedTopicId(parseInt(topicId));
    if (topic) {
      setShareTitle(topic.name);
    }
  };

  // Delete shared topic mutation
  const deleteSharedTopicMutation = useMutation({
    mutationFn: async (sharedTopicId: number) => {
      const response = await apiRequest("DELETE", `/api/shared-topics/${sharedTopicId}?userId=${currentUser?.id}`);
      if (!response.ok) {
        throw new Error("Failed to delete shared topic");
      }
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Paylaşım silindi!",
        description: "Konunuz artık paylaşımda değil.",
      });
      // Refresh shared topics list
      queryClient.invalidateQueries({ queryKey: ['/api/my-shared-topics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
    },
    onError: () => {
      toast({
        title: "Hata!",
        description: "Paylaşım silinirken bir hata oluştu.",
        variant: "destructive"
      });
    }
  });

  // Handle delete shared topic
  const handleDeleteSharedTopic = (sharedTopicId: number) => {
    if (confirm("Bu paylaşımı silmek istediğinizden emin misiniz?")) {
      deleteSharedTopicMutation.mutate(sharedTopicId);
    }
  };

  // Like mutation with optimistic update for instant feedback
  const likeMutation = useMutation({
    mutationFn: async (sharedTopicId: number) => {
      console.log('LIKE MUTATION STARTED - Topic ID:', sharedTopicId, 'User ID:', currentUser?.id);
      
      if (!currentUser?.id) {
        console.error('No user ID available for like');
        throw new Error('Kullanıcı girişi gerekli');
      }
      
      const response = await fetch(`/api/shared-topics/${sharedTopicId}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUser.id })
      });
      
      if (!response.ok) {
        const errorData = await response.text();
        console.error('Like request failed:', response.status, errorData);
        throw new Error(`Beğeni işlemi başarısız: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('Like response received:', result);
      return result;
    },
    onMutate: async (sharedTopicId: number) => {
      // Cancel outgoing refetches (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: ['/api/shared-topics'] });
      
      // Snapshot the previous value
      const previousSharedTopics = queryClient.getQueryData(['/api/shared-topics']);
      
      // Optimistically update to the new value
      queryClient.setQueryData(['/api/shared-topics'], (old: any) => {
        if (!old) return old;
        return old.map((topic: any) => 
          topic.id === sharedTopicId 
            ? { 
                ...topic, 
                userLiked: !topic.userLiked, 
                likeCount: topic.userLiked ? (topic.likeCount || 0) - 1 : (topic.likeCount || 0) + 1 
              }
            : topic
        );
      });
      
      // Return a context object with the snapshotted value
      return { previousSharedTopics };
    },
    onError: (err, sharedTopicId, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousSharedTopics) {
        queryClient.setQueryData(['/api/shared-topics'], context.previousSharedTopics);
      }
      console.error('Like mutation error:', err);
      toast({
        title: "Hata!",
        description: "Beğeni işlemi başarısız oldu.",
        variant: "destructive"
      });
    },
    onSettled: () => {
      // Always refetch after error or success to sync with server
      queryClient.invalidateQueries({ queryKey: ['/api/shared-topics'] });
    }
  });

  const saveMutation = useMutation({
    mutationFn: async (sharedTopicId: number) => {
      console.log('Saving topic:', sharedTopicId, 'by user:', currentUser?.id);
      const response = await fetch(`/api/shared-topics/${sharedTopicId}/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUser?.id })
      });
      
      if (!response.ok) {
        const errorData = await response.text();
        console.error('Save request failed:', response.status, errorData);
        throw new Error(`Failed to save/unsave: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('Save response:', result);
      return result;
    },
    onMutate: async (sharedTopicId: number) => {
      // Cancel outgoing refetches (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: ['/api/shared-topics'] });
      
      // Snapshot the previous value
      const previousSharedTopics = queryClient.getQueryData(['/api/shared-topics']);
      
      // Optimistically update to the new value
      queryClient.setQueryData(['/api/shared-topics'], (old: any) => {
        if (!old) return old;
        return old.map((topic: any) => 
          topic.id === sharedTopicId 
            ? { 
                ...topic, 
                userSaved: !topic.userSaved, 
                saveCount: topic.userSaved ? (topic.saveCount || 0) - 1 : (topic.saveCount || 0) + 1 
              }
            : topic
        );
      });
      
      // Return a context object with the snapshotted value
      return { previousSharedTopics };
    },
    onError: (err, sharedTopicId, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousSharedTopics) {
        queryClient.setQueryData(['/api/shared-topics'], context.previousSharedTopics);
      }
      console.error('Save mutation error:', err);
      toast({
        title: "Hata!",
        description: "Kaydetme işlemi başarısız oldu.",
        variant: "destructive"
      });
    },
    onSettled: () => {
      // Always refetch after error or success to sync with server
      queryClient.invalidateQueries({ queryKey: ['/api/shared-topics'] });
    }
  });

  const viewMutation = useMutation({
    mutationFn: async (sharedTopicId: number) => {
      const response = await fetch(`/api/shared-topics/${sharedTopicId}/view`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUser?.id })
      });
      
      if (!response.ok) {
        console.warn('View tracking failed, but not critical');
        return;
      }
      
      return response.json();
    }
  });

  // Handle like/save actions with validation
  const handleLikeSharedTopic = (sharedTopicId: string | number) => {
    if (!currentUser) {
      console.warn('User not logged in, cannot like');
      toast({
        title: "Giriş Gerekli",
        description: "Beğenmek için giriş yapmanız gerekiyor.",
        variant: "destructive"
      });
      return;
    }
    
    // Handle shared-X format and extract numeric ID
    let numericId: number;
    if (typeof sharedTopicId === 'string' && sharedTopicId.startsWith('shared-')) {
      numericId = parseInt(sharedTopicId.replace('shared-', ''));
    } else {
      numericId = typeof sharedTopicId === 'string' ? parseInt(sharedTopicId) : sharedTopicId;
    }
    
    console.log('Handling like for topic:', sharedTopicId, '-> numeric ID:', numericId);
    
    if (isNaN(numericId)) {
      console.error('Invalid topic ID for like:', sharedTopicId);
      return;
    }
    
    // Optimistic update - anında UI güncellemesi
    const topicKey = `shared-${numericId}`;
    const currentTopic = sharedTopics.find(t => t.id === numericId);
    const currentLiked = optimisticUpdates[topicKey]?.liked ?? currentTopic?.userLiked ?? false;
    const currentLikeCount = optimisticUpdates[topicKey]?.likeCount ?? currentTopic?.likeCount ?? 0;
    
    setOptimisticUpdates(prev => ({
      ...prev,
      [topicKey]: {
        ...prev[topicKey],
        liked: !currentLiked,
        likeCount: currentLiked ? currentLikeCount - 1 : currentLikeCount + 1
      }
    }));
    
    likeMutation.mutate(numericId);
  };

  const handleSaveSharedTopic = (sharedTopicId: string | number) => {
    if (!currentUser) {
      console.warn('User not logged in, cannot save');
      toast({
        title: "Giriş Gerekli",
        description: "Kaydetmek için giriş yapmanız gerekiyor.",
        variant: "destructive"
      });
      return;
    }
    
    // Handle shared-X format and extract numeric ID
    let numericId: number;
    if (typeof sharedTopicId === 'string' && sharedTopicId.startsWith('shared-')) {
      numericId = parseInt(sharedTopicId.replace('shared-', ''));
    } else {
      numericId = typeof sharedTopicId === 'string' ? parseInt(sharedTopicId) : sharedTopicId;
    }
    
    console.log('Handling save for topic:', sharedTopicId, '-> numeric ID:', numericId);
    
    if (isNaN(numericId)) {
      console.error('Invalid topic ID for save:', sharedTopicId);
      return;
    }
    
    // Optimistic update - anında UI güncellemesi
    const topicKey = `shared-${numericId}`;
    const currentTopic = sharedTopics.find(t => t.id === numericId);
    const currentSaved = optimisticUpdates[topicKey]?.saved ?? currentTopic?.userSaved ?? false;
    
    setOptimisticUpdates(prev => ({
      ...prev,
      [topicKey]: {
        ...prev[topicKey],
        saved: !currentSaved
      }
    }));
    
    saveMutation.mutate(numericId);
  };

  const handleViewSharedTopic = (sharedTopicId: number) => {
    if (!currentUser) return;
    viewMutation.mutate(sharedTopicId);
  };

  // Study tracking mutation - when user starts studying a shared topic
  const studyMutation = useMutation({
    mutationFn: async (sharedTopicId: number) => {
      console.log(`🚀 STUDY MUTATION: Starting API call for topic ${sharedTopicId}, user ${currentUser?.id}`);
      
      const response = await fetch(`/api/shared-topics/${sharedTopicId}/study`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: currentUser?.id })
      });
      
      console.log(`📡 STUDY MUTATION: API response status: ${response.status} ${response.statusText}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ STUDY MUTATION: API error - ${response.status}: ${errorText}`);
        throw new Error(`Failed to track study session: ${response.status}`);
      }
      
      const result = await response.json();
      console.log(`✅ STUDY MUTATION: API success response:`, result);
      return result;
    },
    onSuccess: (data) => {
      console.log('✅ STUDY MUTATION: onSuccess triggered, data:', data);
      console.log('🔄 STUDY MUTATION: Invalidating shared topics cache to refresh counts');
      // Invalidate shared topics to refresh study counts
      queryClient.invalidateQueries({ queryKey: ['/api/shared-topics'] });
    },
    onError: (error) => {
      console.error('❌ STUDY MUTATION: onError triggered:', error);
    }
  });

  // Handle share submit
  const handleShareSubmit = () => {
    if (!selectedTopicId || !shareTitle.trim() || !shareDescription.trim()) {
      toast({
        title: "Eksik bilgi!",
        description: "Lütfen tüm alanları doldurun.",
        variant: "destructive"
      });
      return;
    }

    const finalCardCount = shareCardCount === "custom" ? customCardCount : shareCardCount;
    
    shareTopicMutation.mutate({
      topicId: selectedTopicId,
      title: shareTitle.trim(),
      description: shareDescription.trim(),
      cardCount: finalCardCount,
      includeSubtopics: includeSubtopics,
      imageUrl: shareImageUrl.trim() || null
    });
  };

  // Convert shared topics to post format for display
  const sharedTopicPosts = useMemo(() => {
    console.log('🔄 SHARED TOPIC POSTS CONVERSION - Gelen sharedTopics:', sharedTopics.length, 'adet');
    console.log('🔍 FIRST SHARED TOPIC RAW DATA:', sharedTopics[0]);
    const convertedPosts = sharedTopics.map((sharedTopic: any) => ({
      id: `shared-${sharedTopic.id}`,
      userId: sharedTopic.user.id,
      type: "shared_topic",
      title: sharedTopic.title,
      content: sharedTopic.description,
      userLiked: sharedTopic.userLiked,
      userSaved: sharedTopic.userSaved,
      imageUrl: sharedTopic.imageUrl,
      contentReferenceId: sharedTopic.topicId,
      contentReferenceType: "shared_topic",
      likeCount: sharedTopic.likeCount || 0,
      studyCount: sharedTopic.studyCount || 0,
      commentCount: 0,
      createdAt: sharedTopic.createdAt,
      updatedAt: sharedTopic.createdAt,
      user: sharedTopic.user,
      topicName: sharedTopic.topicName,
      topicColor: sharedTopic.topicColor,
      cardCount: sharedTopic.cardCount
    }));
    console.log('🔄 CONVERTED POSTS - Ola paylaşımları:', convertedPosts.filter(p => p.user.username === 'Ola'));
    return convertedPosts;
  }, [sharedTopics]);

  // Combine all posts (prioritize shared topics over duplicate posts)
  const combinedPosts = useMemo(() => {
    const nonTopicSharePosts = (allPosts as Post[]).filter(post => post.type !== "topic_share");
    return [...nonTopicSharePosts, ...sharedTopicPosts];
  }, [allPosts, sharedTopicPosts]);

  // Featured posts for carousel (first 10 from shared topics only)
  const featuredPosts = useMemo(() => {
    console.log('🎠 CAROUSEL FEATURED POSTS - sharedTopicPosts:', sharedTopicPosts.length, 'adet');
    console.log('🎠 CAROUSEL FEATURED POSTS - İlk 10 post:', sharedTopicPosts.slice(0, 10));
    return sharedTopicPosts.slice(0, 10).map(post => ({
      ...post,
      featured: true
    }));
  }, [sharedTopicPosts]);

  // Regular posts for grid (remaining posts + minimal duplication)
  const regularPosts = useMemo(() => {
    const originalPosts = combinedPosts.slice(3);
    // Light duplication to create some scrollable content
    const duplicatedPosts = [];
    for (let i = 0; i < 2; i++) { // Reduced from 20 to 2
      duplicatedPosts.push(...originalPosts.map(post => ({
        ...post,
        id: typeof post.id === 'string' ? `${post.id}-${i}` : post.id + (i * 1000), // Ensure unique IDs
        title: `${post.title}${i > 0 ? ` (${i + 1})` : ''}`
      })));
    }
    return duplicatedPosts;
  }, [combinedPosts]);

  // Filter posts based on search - Enhanced search across all shared topics
  const filteredPosts = useMemo(() => {
    console.log(`🎯 FILTERED POSTS DEBUG: sharedTopicPosts.length = ${sharedTopicPosts.length}`);
    console.log(`🎯 FILTERED POSTS DEBUG: searchQuery = "${searchQuery}"`);
    console.log(`🎯 FILTERED POSTS DEBUG: showAllPosts = ${showAllPosts}`);
    
    let postsToShow;
    
    if (searchQuery) {
      // Search in all shared topics when searching
      const searchTerm = searchQuery.toLowerCase();
      postsToShow = sharedTopicPosts.filter(post => 
        post.content?.toLowerCase().includes(searchTerm) ||
        post.title?.toLowerCase().includes(searchTerm) ||
        (post as any).topicName?.toLowerCase().includes(searchTerm) ||
        (post as any).user?.username?.toLowerCase().includes(searchTerm) ||
        (post as any).user?.displayName?.toLowerCase().includes(searchTerm)
      );
      console.log(`🔍 ARAMA SONUCU: "${searchQuery}" için ${postsToShow.length} sonuç bulundu`);
    } else {
      // Normal mode: use shared topics directly (not regularPosts with duplication)
      postsToShow = sharedTopicPosts;
      console.log(`🎯 NORMAL MODE: ${postsToShow.length} post gösterilecek`);
    }
    
    // Grid pagination: Show first 16 posts or all if showAllPosts is true
    const maxGridPosts = 16;
    if (!showAllPosts && postsToShow.length > maxGridPosts) {
      console.log(`🎯 PAGINATION: ${postsToShow.length} posttan ilk ${maxGridPosts} gösterilecek`);
      return postsToShow.slice(0, maxGridPosts);
    }
    
    console.log(`🎯 FINAL FILTERED POSTS: ${postsToShow.length} post döndürülüyor`);
    return postsToShow;
  }, [sharedTopicPosts, searchQuery, showAllPosts]);

  // Manual carousel navigation
  const goToSlide = (index: number) => {
    setPreviousCarouselIndex(currentCarouselIndex);
    setCurrentCarouselIndex(index);
    setAnimationTrigger(prev => prev + 1);
  };

  const nextSlide = useCallback(() => {
    const cardCount = Math.min(featuredPosts.length, 10); // Limit to 10 cards
    setCurrentCarouselIndex(prev => {
      setPreviousCarouselIndex(prev);
      return prev === cardCount - 1 ? 0 : prev + 1;
    });
    setAnimationTrigger(prev => prev + 1);
  }, [featuredPosts.length]);

  // Auto-slide carousel every 5 seconds - works with 10 cards
  // ISOLATION FIX: Remove fetchSharedTopics dependency to prevent carousel disruption
  useEffect(() => {
    if (featuredPosts.length === 0) return;

    // Clear any existing interval first
    if (autoSlideInterval.current) {
      clearInterval(autoSlideInterval.current);
    }

    autoSlideInterval.current = setInterval(() => {
      nextSlide(); // Use nextSlide function for consistent direction
    }, 5000);

    return () => {
      if (autoSlideInterval.current) {
        clearInterval(autoSlideInterval.current);
        autoSlideInterval.current = null;
      }
    };
  }, [featuredPosts.length, nextSlide]);

  const prevSlide = () => {
    const cardCount = Math.min(featuredPosts.length, 10);
    setCurrentCarouselIndex(prev => {
      setPreviousCarouselIndex(prev);
      return prev === 0 ? cardCount - 1 : prev - 1;
    });
    setAnimationTrigger(prev => prev + 1);
  };

  // Render feed with simple grid - Show all posts for debugging
  const renderFeed = () => {
    const feed = [];
    
    // Carousel at top
    feed.push(
      <div key="featured-carousel" className="w-full mb-8">
        <FeaturedCarousel posts={featuredPosts} />
      </div>
    );
    
    console.log('🎬 RENDER FEED DEBUG: filteredPosts.length =', filteredPosts.length);
    console.log('🎬 RENDER FEED DEBUG: First 10 posts:', filteredPosts.slice(0, 10).map(p => ({
      id: p.id,
      username: (p as any).user?.username,
      title: p.title
    })));
    
    // Simple 2x2 grid for all posts  
    for (let i = 0; i < filteredPosts.length; i += 2) {
      const rowPosts = filteredPosts.slice(i, i + 2);
      if (rowPosts.length > 0) {
        feed.push(
          <div key={`grid-row-${i}`} className="grid grid-cols-2 gap-4 mb-6">
            {rowPosts.map((post, index) => (
              <div key={`post-${i + index}`} className="w-full">
                <SimplePostCard post={post} />
              </div>
            ))}
          </div>
        );
      }
    }
    
    return feed;
  };

  // Simple Post Card for Grid Layout - Real shared topics with detail button
  const SimplePostCard = ({ post }: { post: Post }) => {
    const isSharedTopic = post.type === "topic_share" || post.id?.toString().startsWith('shared-');
    
    console.log('🎪 SIMPLE POST CARD RENDER:', {
      postId: post.id,
      postType: post.type,
      isSharedTopic,
      username: (post as any).user?.username,
      title: post.title
    });
    
    if (!isSharedTopic) {
      // Regular post - show as placeholder
      return (
        <div className="bg-gray-100 rounded-lg border border-gray-300 overflow-hidden min-h-[160px] flex flex-col opacity-50">
          <div className="h-24 bg-gradient-to-r from-gray-300 to-gray-400 flex items-center justify-center relative">
            {/* Interaction buttons overlay for placeholder */}
            <div className="absolute bottom-2 right-2 flex space-x-1">
              <button 
                className="p-1 rounded-full bg-white/60 text-gray-400 cursor-not-allowed"
                disabled
              >
                <Heart className="w-3 h-3" />
              </button>
              <button 
                className="p-1 rounded-full bg-white/60 text-gray-400 cursor-not-allowed"
                disabled
              >
                <Bookmark className="w-3 h-3" />
              </button>
            </div>
            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center opacity-60">
              <BookOpen className="w-6 h-6 text-gray-500" />
            </div>
          </div>
          <div className="p-3 flex-1 flex flex-col">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-6 h-6 bg-gray-300 rounded-full"></div>
              <div className="h-3 bg-gray-300 rounded flex-1"></div>
            </div>
            <div className="h-4 bg-gray-300 rounded mb-2"></div>
            <div className="h-3 bg-gray-300 rounded mb-1"></div>
            <div className="h-3 bg-gray-300 rounded w-3/4"></div>
            <div className="flex items-center justify-between mt-auto pt-2">
              <div className="flex items-center space-x-3">
                <div className="h-3 w-8 bg-gray-300 rounded"></div>
                <div className="h-3 w-8 bg-gray-300 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Shared topic - show real data
    return (
      <div 
        className="bg-white rounded-lg border border-gray-200 overflow-hidden min-h-[160px] flex flex-col shadow-sm hover:shadow-md transition-shadow cursor-pointer"
        onClick={() => {
          setSelectedSharedTopic(post);
          setIsDetailModalOpen(true);
          handleViewSharedTopic((post as any).id);
        }}
      >
        {/* Cover image with topic color background */}
        <div 
          className="h-24 relative flex items-center justify-center"
          style={{ 
            background: post.imageUrl 
              ? `url(${post.imageUrl}) center/cover` 
              : `linear-gradient(135deg, ${(post as any).topicColor || '#10B981'}, ${(post as any).topicColor || '#10B981'}dd)`
          }}
        >
          {/* User profile icon - top left */}
          <div 
            className="absolute top-2 left-2 z-10"
            onClick={(e) => {
              e.stopPropagation();
              if ((post as any).user?.username) {
                navigate(`/profile/${(post as any).user.id}`);
              }
            }}
          >
            <img
              src={(post as any).user?.avatarUrl || '/default-avatar.png'}
              alt={(post as any).user?.displayName || (post as any).user?.username}
              className="w-6 h-6 rounded-full border border-white shadow-sm cursor-pointer hover:ring-2 hover:ring-white"
            />
          </div>

          {/* Interaction buttons overlay - top right */}
          <div className="absolute top-2 right-2 flex space-x-1 z-10">
            <button 
              className={`p-1.5 rounded-full backdrop-blur-sm transition-all duration-150 hover:scale-110 ${
                (optimisticUpdates[`shared-${(post as any).id?.toString().replace('shared-', '')}`]?.liked ?? (post as any).userLiked)
                  ? 'bg-red-500 text-white shadow-lg' 
                  : 'bg-white/90 text-gray-700 hover:bg-red-500 hover:text-white'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                const topicId = (post as any).id || (post as any).sharedTopicId;
                console.log('Like button clicked for post:', topicId);
                handleLikeSharedTopic(topicId);
              }}
            >
              <Heart className={`w-3.5 h-3.5 transition-all duration-150 ${(optimisticUpdates[`shared-${(post as any).id?.toString().replace('shared-', '')}`]?.liked ?? (post as any).userLiked) ? 'fill-current text-white' : ''}`} />
            </button>

            <button 
              className={`p-1.5 rounded-full backdrop-blur-sm transition-all duration-150 hover:scale-110 ${
                (optimisticUpdates[`shared-${(post as any).id?.toString().replace('shared-', '')}`]?.saved ?? (post as any).userSaved)
                  ? 'bg-gray-800 text-white shadow-lg' 
                  : 'bg-white/90 text-gray-700 hover:bg-gray-800 hover:text-white'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                const topicId = (post as any).id || (post as any).sharedTopicId;
                console.log('Save button clicked for post:', topicId);
                handleSaveSharedTopic(topicId);
              }}
            >
              <Bookmark className={`w-3.5 h-3.5 transition-all duration-150 ${(optimisticUpdates[`shared-${(post as any).id?.toString().replace('shared-', '')}`]?.saved ?? (post as any).userSaved) ? 'fill-current text-white' : ''}`} />
            </button>
          </div>
        </div>
        
        <div className="p-3 flex-1 flex flex-col">
          {/* Topic name and stats */}
          <div className="flex flex-col space-y-2">
            <h3 className="text-sm font-semibold text-gray-900 line-clamp-1">
              {(post as any).topicName || post.title}
            </h3>
            
            {/* Stats row */}
            <div className="flex justify-between items-center text-xs text-gray-500">
              <span>{(() => {
                console.log(`🃏 GRID cardCount for ${(post as any).title}: ${(post as any).cardCount}`);
                return (post as any).cardCount || 0;
              })()} kart</span>
              <div className="flex space-x-3">
                <span className="flex items-center">
                  <Heart className="w-3 h-3 mr-1" />
                  {(optimisticUpdates[`shared-${(post as any).id?.toString().replace('shared-', '')}`]?.likeCount) ?? ((post as any).likeCount || 0)}
                </span>
                <span className="flex items-center">
                  <Eye className="w-3 h-3 mr-1" />
                  {(() => {
                    console.log(`🎪 GRID studyCount for ${(post as any).title}: ${(post as any).studyCount}`);
                    return (post as any).studyCount || 0;
                  })()}
                </span>
              </div>
            </div>

            {/* User info */}
            <div className="text-xs text-gray-400">
              @{(post as any).user?.username}
            </div>
          </div>
        </div>
      </div>
    );
  };



  // Featured Carousel Component - Real data version  
  const FeaturedCarousel = ({ posts }: { posts: FeaturedPost[] }) => {
    // Use real posts data, limit to 10 cards
    const carouselPosts = posts.length > 0 ? posts.slice(0, 10) : Array(10).fill(null).map((_, i) => ({ id: `shadow-${i}` }));

    return (
      <div 
        className="relative w-full h-80 flex items-center justify-center overflow-hidden carousel-3d-container px-0 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 md:opacity-100 opacity-90 md:border-t md:border-b md:border-gray-200"
        style={{ 
          perspective: '1200px',
          marginLeft: 'calc(-50vw + 50%)',
          marginRight: 'calc(-50vw + 50%)',
          width: '100vw',
          paddingLeft: '2rem',
          paddingRight: '2rem'
        }}
      >
        <div className="relative flex items-center justify-center w-full">
          {carouselPosts.map((post, index) => {
            const position = (index - currentCarouselIndex + carouselPosts.length) % carouselPosts.length;
            
            // Only show center and adjacent cards for 3D effect
            if (position !== 0 && position !== 1 && position !== carouselPosts.length - 1) {
              return null; // Hide cards that are not center, right, or left
            }
            
            // Normalize position for 3D positioning (0=center, 1=right, 2=left)  
            let normalizedPosition = position;
            if (position === carouselPosts.length - 1) {
              normalizedPosition = 2; // Last card becomes left position
            }
            let cardClass = "";
            let zIndex = 0;
            let translateX = "";
            let scale = "";
            let rotateY = "";

            if (normalizedPosition === 0) { // Center card
              cardClass = "z-30";
              zIndex = 30;
              translateX = "translate-x-0";
              scale = "scale-110";
              rotateY = "rotateY(0deg)";
            } else if (normalizedPosition === 1) { // Right card
              cardClass = "z-10";
              zIndex = 10;
              translateX = "translate-x-0";
              scale = "scale-105";
              rotateY = "rotateY(-5deg)";
            } else { // Left card (normalizedPosition === 2)
              cardClass = "z-10";
              zIndex = 10;
              translateX = "-translate-x-0";
              scale = "scale-105";
              rotateY = "rotateY(5deg)";
            }

            const previousPosition = (index - previousCarouselIndex + carouselPosts.length) % carouselPosts.length;
            let normalizedPreviousPosition = previousPosition;
            if (previousPosition === carouselPosts.length - 1) {
              normalizedPreviousPosition = 2; // Last card becomes left position
            }
            
            // Determine animation class
            let animationClass = '';
            if (normalizedPosition === 0 && normalizedPreviousPosition === 1) {
              animationClass = 'animate-slideFromRight'; // Coming from right to center
            } else if (normalizedPosition === 0 && normalizedPreviousPosition === 2) {
              animationClass = 'animate-slideFromLeft'; // Coming from left to center
            } else if (normalizedPosition === 1 && normalizedPreviousPosition === 0) {
              animationClass = 'animate-slideToRight'; // Going from center to right
            } else if (normalizedPosition === 1 && normalizedPreviousPosition === 2) {
              animationClass = 'animate-slideLeftToRight'; // Going from left to right
            } else if (normalizedPosition === 2 && normalizedPreviousPosition === 0) {
              animationClass = 'animate-slideToLeft'; // Going from center to left
            } else if (normalizedPosition === 2 && normalizedPreviousPosition === 1) {
              animationClass = 'animate-slideRightToLeft'; // Going from right to left
            }

            return (
              <div
                key={`featured-3d-${post.id}-${index}-${currentCarouselIndex}-${animationTrigger}`}
                className={`absolute transform ${cardClass} ${translateX} ${scale} ${animationClass}`}
                style={{
                  transform: `translateX(${normalizedPosition === 0 ? '0' : normalizedPosition === 1 ? '120px' : '-120px'}) 
                             translateY(${normalizedPosition === 0 ? '0' : '0px'})
                             scale(${normalizedPosition === 0 ? '1.1' : '0.85'}) 
                             ${normalizedPosition === 0 ? 'rotateY(0deg)' : normalizedPosition === 1 ? 'rotateY(-35deg)' : 'rotateY(35deg)'}
                             ${normalizedPosition === 0 ? 'rotateX(0deg)' : 'rotateX(5deg)'}`,
                  zIndex: normalizedPosition === 0 ? 30 : 10,
                  filter: normalizedPosition === 0 ? 'brightness(1.1) blur(0px)' : 'brightness(1.0) blur(0.5px)',
                  opacity: normalizedPosition === 0 ? 1 : 0.9,
                  transition: animationClass ? 'none' : 'transform 1.2s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 1.2s ease, filter 1.2s ease'
                }}
              >
                <div 
                  className={`w-48 h-56 bg-white rounded-xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.4)] overflow-hidden cursor-pointer ${normalizedPosition === 0 ? 'carousel-card-center shadow-[0_35px_60px_-12px_rgba(0,0,0,0.5)]' : ''}`}
                  onClick={() => {
                    if (post.id && !post.id.toString().startsWith('shadow')) {
                      setSelectedSharedTopic(post);
                      setIsDetailModalOpen(true);
                    }
                  }}
                >
                  {/* Image section */}
                  <div 
                    className="h-36 relative overflow-hidden flex items-center justify-center"
                    style={{ 
                      background: post.imageUrl 
                        ? `url(${post.imageUrl}) center/cover` 
                        : `linear-gradient(135deg, ${(post as any).topicColor || '#10B981'}, ${(post as any).topicColor || '#10B981'}dd)`
                    }}
                  >
                    {/* Real content or fallback */}
                    {post.id && !post.id.toString().startsWith('shadow') ? (
                      <>
                        {/* User profile icon */}
                        <div className="absolute top-2 left-2">
                          <img
                            src={(post as any).user?.avatarUrl || '/default-avatar.png'}
                            alt={(post as any).user?.displayName}
                            className="w-6 h-6 rounded-full border border-white shadow-sm"
                          />
                        </div>
                        
                        {/* Interaction overlay with like/save buttons */}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                          <div className="flex items-center justify-between text-white text-xs">
                            <div className="flex items-center space-x-3">
                              <span className="flex items-center">
                                <Heart className="w-3 h-3 mr-1" />
                                {(post as any).likeCount || 0}
                              </span>
                              <span className="flex items-center">
                                <Eye className="w-3 h-3 mr-1" />
                                {(() => {
                                  console.log(`🎪 FRONTEND studyCount for ${(post as any).title}: ${(post as any).studyCount}`);
                                  return (post as any).studyCount || 0;
                                })()}
                              </span>
                              <span className="flex items-center">
                                <BookOpen className="w-3 h-3 mr-1" />
                                {(() => {
                                  console.log(`🃏 CAROUSEL cardCount for ${(post as any).title}: ${(post as any).cardCount}`);
                                  return (post as any).cardCount || 0;
                                })()}
                              </span>
                            </div>
                            
                            {/* Interaction buttons */}
                            <div className="flex items-center space-x-1">
                              <button 
                                className={`p-1 rounded-full backdrop-blur-sm transition-all duration-150 hover:scale-110 ${
                                  (optimisticUpdates[`shared-${(post as any).id?.toString().replace('shared-', '')}`]?.liked ?? (post as any).userLiked)
                                    ? 'bg-red-500 text-white shadow-lg' 
                                    : 'bg-white/90 text-gray-700 hover:bg-red-500 hover:text-white'
                                }`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const topicId = (post as any).id || (post as any).sharedTopicId;
                                  console.log('Carousel like button clicked for post:', topicId);
                                  handleLikeSharedTopic(topicId);
                                }}
                              >
                                <Heart className={`w-3 h-3 transition-all duration-150 ${(optimisticUpdates[`shared-${(post as any).id?.toString().replace('shared-', '')}`]?.liked ?? (post as any).userLiked) ? 'fill-current text-white' : ''}`} />
                              </button>
                              <button 
                                className={`p-1 rounded-full backdrop-blur-sm transition-all duration-150 hover:scale-110 ${
                                  (optimisticUpdates[`shared-${(post as any).id?.toString().replace('shared-', '')}`]?.saved ?? (post as any).userSaved)
                                    ? 'bg-gray-800 text-white shadow-lg' 
                                    : 'bg-white/90 text-gray-700 hover:bg-gray-800 hover:text-white'
                                }`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const topicId = (post as any).id || (post as any).sharedTopicId;
                                  console.log('Carousel save button clicked for post:', topicId);
                                  handleSaveSharedTopic(topicId);
                                }}
                              >
                                <Bookmark className={`w-3 h-3 transition-all duration-150 ${(optimisticUpdates[`shared-${(post as any).id?.toString().replace('shared-', '')}`]?.saved ?? (post as any).userSaved) ? 'fill-current text-white' : ''}`} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      /* Fallback placeholder */
                      <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center opacity-60">
                        <BookOpen className="w-6 h-6 text-gray-500" />
                      </div>
                    )}
                  </div>
                  
                  {/* Content section */}
                  <div className="p-4">
                    {post.id && !post.id.toString().startsWith('shadow') ? (
                      <>
                        <h3 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-1">
                          {post.title}
                        </h3>
                        <p className="text-xs text-gray-600 line-clamp-2">
                          {post.content || (post as any).description}
                        </p>
                      </>
                    ) : (
                      /* Placeholder content */
                      <>
                        <div className="h-4 bg-gray-300 rounded mb-2"></div>
                        <div className="h-3 bg-gray-300 rounded mb-1"></div>
                        <div className="h-3 bg-gray-300 rounded w-3/4"></div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Navigation dots */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {carouselPosts.slice(0, 5).map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full bg-gray-400 opacity-40`}
            />
          ))}
        </div>
      </div>
    );
  };

  if (isLoadingPosts) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="animate-fadeIn max-w-6xl mx-auto px-4 py-6 min-h-screen overflow-y-auto pb-12">
      {/* Header with Share Button and Search */}
      <div className="flex justify-between items-center mb-6">
        <Button
          onClick={() => setIsShareDialogOpen(true)}
          className="w-40 h-10 bg-gradient-to-r from-purple-600 via-blue-600 to-purple-700 hover:from-purple-700 hover:via-blue-700 hover:to-purple-800 text-white px-4 py-2 text-sm font-medium shadow-md rounded-lg border border-purple-400/20"
        >
          <Plus className="h-4 w-4 mr-2" />
          Paylaş
        </Button>
        <div className="relative">
          <Input
            type="text"
            placeholder="Ara..."
            className="w-40 pl-9 text-sm h-10 border-purple-300 focus:border-purple-500 focus:ring-purple-500 cursor-pointer"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClick={() => navigate('/search')}
            readOnly
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-purple-400" />
          </div>
        </div>
      </div>



      {/* Feed Content */}
      <div className="space-y-6 mb-8">
        {filteredPosts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 mb-4">
              {searchQuery ? 'Arama kriterlerine uygun paylaşım bulunamadı.' : 'Henüz paylaşım bulunmuyor.'}
            </div>
            {searchQuery && (
              <Button 
                variant="outline" 
                onClick={() => setSearchQuery("")}
                className="mt-2"
              >
                Tüm paylaşımları göster
              </Button>
            )}
          </div>
        ) : (
          <>
            {renderFeed()}
            
            {/* Show More Button when grid is full and there are more posts */}
            {!searchQuery && !showAllPosts && sharedTopicPosts.length > 16 && (
              <div className="text-center mt-8">
                <Button
                  onClick={() => navigate('/search')}
                  variant="outline"
                  className="w-48 h-12 border-purple-300 text-purple-600 hover:bg-purple-50 hover:border-purple-400"
                >
                  Daha Fazla Keşfet
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Share Topic Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle>Konu Paylaş</DialogTitle>
            <DialogDescription>
              Konunuzu Keşfet sayfasında paylaşın ve diğer kullanıcılarla öğrenme deneyiminizi genişletin
            </DialogDescription>
          </DialogHeader>

          {/* Tabs for New Share and My Shares */}
          <div className="flex border-b border-gray-200 mb-4 flex-shrink-0">
            <button
              onClick={() => setShowMyShares(false)}
              className={`px-4 py-2 text-sm font-medium ${
                !showMyShares
                  ? 'border-b-2 border-purple-500 text-purple-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Yeni Paylaşım
            </button>
            <button
              onClick={() => setShowMyShares(true)}
              className={`px-4 py-2 text-sm font-medium ${
                showMyShares
                  ? 'border-b-2 border-purple-500 text-purple-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Paylaşımlarım
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            <div className="space-y-4 pb-4">
            {!showMyShares ? (
              /* New Share Form */
              <>
                {/* Topic Selection */}
            <div>
              <Label htmlFor="topic">Paylaşılacak Konu (En az 5 kartlı konular)</Label>
              <div className="flex items-center gap-2 mt-1">
                <Select 
                  value={selectedTopicId?.toString() || ""}
                  onValueChange={(value) => {
                    const topicId = parseInt(value);
                    setSelectedTopicId(topicId);
                    
                    // Find selected topic from both main topics and subtopics
                    let selectedTopic = null;
                    
                    // First check main topics
                    selectedTopic = shareableTopics.find((mainTopic: any) => mainTopic.id === topicId);
                    
                    // If not found, check subtopics
                    if (!selectedTopic) {
                      for (const mainTopic of shareableTopics) {
                        if (mainTopic.subtopics) {
                          selectedTopic = mainTopic.subtopics.find((subTopic: any) => subTopic.id === topicId);
                          if (selectedTopic) break;
                        }
                      }
                    }
                    
                    if (selectedTopic) {
                      setShareTitle(selectedTopic.name);
                    }
                  }}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Konu seçin..." />
                  </SelectTrigger>
                  <SelectContent>
                    {shareableTopics.length === 0 ? (
                      <SelectItem value="none" disabled>
                        Paylaşılabilir konu bulunamadı (en az 5 kart gerekli)
                      </SelectItem>
                    ) : (
                      shareableTopics.map((mainTopic: any) => [
                        // Main Topic
                        <div key={mainTopic.id} className="relative">
                          <SelectItem 
                            value={mainTopic.id.toString()}
                            disabled={!mainTopic.canShare}
                          >
                            <div className="flex items-center w-full pr-8">
                              <div 
                                className="h-3 w-3 rounded-sm flex-shrink-0 mr-2"
                                style={{ backgroundColor: mainTopic.color }}
                              />
                              <span className={`font-medium flex-1 ${mainTopic.canShare ? "" : "text-gray-400"}`}>
                                {mainTopic.name} ({mainTopic.totalCardCount} kart)
                              </span>
                            </div>
                          </SelectItem>
                          {mainTopic.subtopics?.length > 0 && (
                            <div
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setExpandedMainTopics(prev => {
                                  const newSet = new Set(prev);
                                  if (newSet.has(mainTopic.id)) {
                                    newSet.delete(mainTopic.id);
                                  } else {
                                    newSet.add(mainTopic.id);
                                  }
                                  return newSet;
                                });
                              }}
                              className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded cursor-pointer select-none z-10"
                            >
                              {expandedMainTopics.has(mainTopic.id) ? 
                                <ChevronUp className="h-3 w-3" /> : 
                                <ChevronDown className="h-3 w-3" />
                              }
                            </div>
                          )}
                        </div>,
                        // Subtopics (only show if this specific main topic is expanded)
                        ...(expandedMainTopics.has(mainTopic.id) ? (mainTopic.subtopics || []).map((subTopic: any) => (
                          <SelectItem 
                            key={subTopic.id} 
                            value={subTopic.id.toString()}
                            disabled={!subTopic.canShare}
                            className="pl-6"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-gray-400 text-xs">└─</span>
                              <div 
                                className="h-3 w-3 rounded-sm flex-shrink-0"
                                style={{ backgroundColor: subTopic.color }}
                              />
                              <span className={`text-sm ${subTopic.canShare ? "" : "text-gray-400"}`}>
                                {subTopic.name} ({subTopic.totalCardCount} kart)
                              </span>
                            </div>
                          </SelectItem>
                        )) : [])
                      ]).flat()
                    )}
                  </SelectContent>
                </Select>

              </div>
            </div>

            {/* Share Title */}
            <div>
              <Label htmlFor="shareTitle">Paylaşım Başlığı</Label>
              <Input
                id="shareTitle"
                value={shareTitle}
                onChange={(e) => setShareTitle(e.target.value)}
                placeholder="Konunuz için özel bir başlık..."
                className="mt-1"
              />
            </div>

            {/* Share Description */}
            <div>
              <Label htmlFor="shareDescription">Açıklama</Label>
              <Textarea
                id="shareDescription"
                value={shareDescription}
                onChange={(e) => setShareDescription(e.target.value)}
                placeholder="Bu konu hakkında açıklama yazın..."
                className="mt-1"
                rows={3}
              />
            </div>

            {/* Share Image Upload */}
            <div>
              <Label htmlFor="shareImageFile">Resim Ekle (İsteğe bağlı)</Label>
              <Input
                id="shareImageFile"
                type="file"
                accept="image/*"
                className="mt-1"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    // Create a data URL for preview
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      setShareImageUrl(event.target?.result as string);
                    };
                    reader.readAsDataURL(file);
                  } else {
                    setShareImageUrl("");
                  }
                }}
              />
              <p className="text-xs text-gray-500 mt-1">
                Paylaşımınızla birlikte gösterilecek resmi seçin (JPG, PNG, GIF)
              </p>
              {shareImageUrl && (
                <div className="mt-2">
                  <img 
                    src={shareImageUrl} 
                    alt="Önizleme" 
                    className="w-20 h-20 object-cover rounded border"
                  />
                </div>
              )}
            </div>

            {/* Include Subtopics Option */}
            {selectedTopicId && shareableTopics.find((mainTopic: any) => mainTopic.id === selectedTopicId)?.subtopics?.length > 0 && (
              <div>
                <Label htmlFor="includeSubtopics">Alt Konu Seçenekleri</Label>
                <div className="flex items-center space-x-2 mt-2">
                  <input
                    type="checkbox"
                    id="includeSubtopics"
                    checked={includeSubtopics}
                    onChange={(e) => setIncludeSubtopics(e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="includeSubtopics" className="text-sm text-gray-700">
                    Alt konulardaki kartları da dahil et
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {includeSubtopics 
                    ? "Ana konu ve tüm alt konulardaki kartlar paylaşılacak"
                    : "Sadece ana konudaki kartlar paylaşılacak"
                  }
                </p>
              </div>
            )}

            {/* Card Count Selection */}
            <div>
              <Label htmlFor="cardCount">Paylaşılacak Kart Sayısı</Label>
              <Select value={shareCardCount} onValueChange={setShareCardCount}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm kartlar</SelectItem>
                  <SelectItem value="10">İlk 10 kart</SelectItem>
                  <SelectItem value="20">İlk 20 kart</SelectItem>
                  <SelectItem value="30">İlk 30 kart</SelectItem>
                  <SelectItem value="custom">Özel sayı gir</SelectItem>
                </SelectContent>
              </Select>
              {shareCardCount === "custom" && (
                <div className="mt-2">
                  <input
                    type="number"
                    placeholder="Kart sayısını girin"
                    value={customCardCount}
                    onChange={(e) => setCustomCardCount(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                  />
                </div>
              )}
            </div>

            {/* Selected Topic Preview */}
            {selectedTopicId && (
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <div 
                  className="h-8 w-8 rounded-md flex items-center justify-center"
                  style={{ 
                    backgroundColor: shareableTopics.find((t: any) => t.id === selectedTopicId)?.color || '#6B7280'
                  }}
                >
                  <i className="ri-folder-fill text-white"></i>
                </div>
                <div>
                  <p className="font-medium text-sm">
                    {shareableTopics.find((t: any) => t.id === selectedTopicId)?.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {shareableTopics.find((t: any) => t.id === selectedTopicId)?.totalCardCount} kart
                  </p>
                </div>
              </div>
            )}
            
              </>
            ) : (
              /* My Shares List */
              <>
                <div className="max-h-96 overflow-y-auto">
                  {mySharedTopics.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <p>Henüz paylaştığınız konu bulunmuyor.</p>
                      <Button
                        variant="link"
                        onClick={() => setShowMyShares(false)}
                        className="mt-2 text-purple-600"
                      >
                        İlk konunuzu paylaşın
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {mySharedTopics.map((sharedTopic: any) => (
                        <div key={sharedTopic.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <div 
                                  className="h-6 w-6 rounded flex items-center justify-center"
                                  style={{ backgroundColor: sharedTopic.topicColor }}
                                >
                                  <i className="ri-folder-fill text-white text-xs"></i>
                                </div>
                                <h4 className="font-medium text-sm">{sharedTopic.title}</h4>
                              </div>
                              <p className="text-xs text-gray-600 mb-2">{sharedTopic.description}</p>
                              <div className="flex gap-4 text-xs text-gray-500">
                                <span>💝 {sharedTopic.likeCount} beğeni</span>
                                <span>📥 {sharedTopic.downloadCount} indirme</span>
                                <span>📅 {new Date(sharedTopic.createdAt).toLocaleDateString('tr-TR')}</span>
                              </div>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteSharedTopic(sharedTopic.id)}
                              disabled={deleteSharedTopicMutation.isPending}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              Sil
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
            </div>
          </div>
          
          {/* Fixed Bottom Button Section */}
          <div className="flex-shrink-0 border-t border-gray-200 pt-4 mt-4">
            {!showMyShares ? (
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setIsShareDialogOpen(false)}
                  disabled={shareTopicMutation.isPending}
                >
                  İptal
                </Button>
                <Button
                  onClick={handleShareSubmit}
                  disabled={shareTopicMutation.isPending || !selectedTopicId || !shareTitle.trim() || !shareDescription.trim()}
                  className="min-w-[80px]"
                >
                  {shareTopicMutation.isPending ? 'Paylaşılıyor...' : 'Paylaş'}
                </Button>
              </div>
            ) : (
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  onClick={() => setIsShareDialogOpen(false)}
                >
                  Kapat
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Shared Topic Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] p-0 overflow-hidden">
          {selectedSharedTopic && (
            <>
              {/* Full background with topic cover/color - extends to dialog header */}
              <div 
                className="relative min-h-[300px] flex flex-col"
                style={{ 
                  background: selectedSharedTopic.imageUrl 
                    ? `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.7)), url(${selectedSharedTopic.imageUrl}) center/cover` 
                    : `linear-gradient(135deg, ${(selectedSharedTopic as any).topicColor || '#10B981'}, ${(selectedSharedTopic as any).topicColor || '#10B981'}dd)`
                }}
              >
                {/* Detay header - now part of background */}
                <div className="p-6 pb-0">
                  <h2 className="text-white text-xl font-bold">Detay</h2>
                </div>

                {/* User profile section - with follow button */}
                <div className="flex items-center justify-between px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <img
                      src={(selectedSharedTopic as any).user?.avatarUrl || '/default-avatar.png'}
                      alt={(selectedSharedTopic as any).user?.displayName || (selectedSharedTopic as any).user?.username}
                      className="w-12 h-12 rounded-full border-2 border-white shadow-lg cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => {
                        if ((selectedSharedTopic as any).user?.username) {
                          setIsDetailModalOpen(false);
                          navigate(`/profile/${(selectedSharedTopic as any).user.id}`);
                        }
                      }}
                    />
                    <div className="text-white">
                      <h3 className="font-semibold text-lg">
                        {(selectedSharedTopic as any).user?.displayName || (selectedSharedTopic as any).user?.username}
                      </h3>
                      <p className="text-white/80 text-sm">
                        @{(selectedSharedTopic as any).user?.username}
                      </p>
                    </div>
                  </div>
                  
                  {/* Follow button */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                  >
                    Takip Et
                  </Button>
                </div>
                
                {/* Topic info section */}
                <div className="px-6 pb-6 mt-auto">
                  {/* Topic name */}
                  <h2 className="text-white text-2xl font-bold mb-2">
                    {(selectedSharedTopic as any).topicName || selectedSharedTopic.title}
                  </h2>
                  
                  {/* Card count and interaction buttons */}
                  <div className="flex items-center justify-between">
                    <div className="text-white/90 text-sm">
                      {(selectedSharedTopic as any).cardCount} kart paylaşıldı
                    </div>
                    
                    {/* Like and Save buttons */}
                    <div className="flex items-center space-x-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`text-white hover:bg-white/20 p-2 transition-all duration-150 ${(selectedSharedTopic as any)?.userLiked ? 'bg-red-500/30' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          console.log('Detail modal like clicked for topic:', selectedSharedTopic?.id);
                          const topicId = (selectedSharedTopic as any)?.id || (selectedSharedTopic as any)?.sharedTopicId;
                          handleLikeSharedTopic(topicId);
                        }}
                      >
                        <Heart className={`w-5 h-5 transition-all duration-150 ${(selectedSharedTopic as any)?.userLiked ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`text-white hover:bg-white/20 p-2 transition-all duration-150 ${(selectedSharedTopic as any)?.userSaved ? 'bg-white/30' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          console.log('Detail modal save clicked for topic:', selectedSharedTopic?.id);
                          const topicId = (selectedSharedTopic as any)?.id || (selectedSharedTopic as any)?.sharedTopicId;
                          handleSaveSharedTopic(topicId);
                        }}
                      >
                        <Bookmark className={`w-5 h-5 transition-all duration-150 ${(selectedSharedTopic as any)?.userSaved ? 'fill-white text-white' : 'text-white'}`} />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* White content area - description and action buttons */}
              <div className="p-6 bg-white">
                {/* Description */}
                <div className="mb-6">
                  <p className="text-gray-700 leading-relaxed">
                    {selectedSharedTopic.content}
                  </p>
                </div>
                
                {/* Action buttons */}
                <div className="flex space-x-3">
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700 relative z-50 pointer-events-auto"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('🚀🚀🚀 DETAIL MODAL: Bu Konuyu Çalış button clicked!!! 🚀🚀🚀');
                      console.log('🚀🚀🚀 DETAIL MODAL: selectedSharedTopic:', selectedSharedTopic);
                      console.log('🚀🚀🚀 DETAIL MODAL: handleStartStudyFromSharedTopic fonksiyonu:', handleStartStudyFromSharedTopic);
                      try {
                        console.log('🚀🚀🚀 DETAIL MODAL: handleStartStudyFromSharedTopic ÇAĞRILIYOR...');
                        handleStartStudyFromSharedTopic(selectedSharedTopic);
                        console.log('🚀🚀🚀 DETAIL MODAL: handleStartStudyFromSharedTopic ÇAĞRILDI!');
                      } catch (error) {
                        console.error('🚀🚀🚀 DETAIL MODAL: handleStartStudyFromSharedTopic HATA:', error);
                      }
                      setIsDetailModalOpen(false);
                    }}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Bu Konuyu Çalış
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => setIsDetailModalOpen(false)}
                  >
                    Kapat
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Study Mode Modal - İstatistik tutmayan çalışma */}
      {isStudyMode && studyCards && studyCards.length > 0 && currentStudyIndex < studyCards.length && (
        <ExploreFlashcardReview
          flashcard={{
            ...studyCards[currentStudyIndex],
            currentIndex: currentStudyIndex,
            totalCards: studyCards.length,
            topicName: studyTopicName
          }}
          onNextCard={handleNextStudyCard}
          onDifficultySelect={handleStudyCardReview}
          onExitSession={handleExitStudyMode}
        />
      )}
    </div>
  );
}