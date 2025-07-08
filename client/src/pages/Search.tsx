import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient, useQueries } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { Search as SearchIcon, ArrowLeft, User, BookOpen, Eye, Heart, Bookmark, Play } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import ExploreFlashcardReview from "@/components/ExploreFlashcardReview";
import { useTheme } from "next-themes";
import { apiRequest } from "@/lib/queryClient";
import { useWebSocket } from "@/context/WebSocketContext";
import { useToast } from "@/hooks/use-toast";

export default function Search() {
  const { currentUser } = useAppContext();
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState<'topics' | 'users'>('topics');
  const [debouncedQuery, setDebouncedQuery] = useState("");
  
  // Modal states - Keşfet səhifəsi ilə eyni
  const [selectedSharedTopic, setSelectedSharedTopic] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  
  // Study mode states - Keşfet çalışma sistemi
  const [isStudyMode, setIsStudyMode] = useState(false);
  const [studyCards, setStudyCards] = useState<any[]>([]);
  const [currentStudyIndex, setCurrentStudyIndex] = useState(0);
  const [cardStates, setCardStates] = useState<any>({});
  const [studyTopicName, setStudyTopicName] = useState("");
  const [optimisticUpdates, setOptimisticUpdates] = useState<Record<string, any>>({});
  const queryClient = useQueryClient();
  const webSocket = useWebSocket();
  const { toast } = useToast();

  // WebSocket real-time updates - Search səhifəsi üçün
  useEffect(() => {
    if (!webSocket) return;

    const handleLikeSaveUpdate = (data: any) => {
      console.log('🔄 SEARCH: Like/Save real-time update:', data);
      
      // Optimistic updates local state-i yenilə
      if (data.topicId) {
        setOptimisticUpdates(prev => ({
          ...prev,
          [`shared-${data.topicId}`]: {
            ...prev[`shared-${data.topicId}`],
            liked: data.type === 'like_update' ? data.liked : prev[`shared-${data.topicId}`]?.liked,
            saved: data.type === 'save_update' ? data.saved : prev[`shared-${data.topicId}`]?.saved,
            likeCount: data.type === 'like_update' ? data.likeCount : prev[`shared-${data.topicId}`]?.likeCount
          }
        }));
      }
      
      // Search topics cache yenilə
      queryClient.invalidateQueries({ queryKey: ['/api/search/topics'] });
    };

    console.log('🔧 Search: Adding WebSocket listeners for real-time updates');
    webSocket.addListener('like_update', handleLikeSaveUpdate);
    webSocket.addListener('save_update', handleLikeSaveUpdate);

    return () => {
      console.log('🔧 Search: Removing WebSocket listeners');
      webSocket.removeListener('like_update', handleLikeSaveUpdate);
      webSocket.removeListener('save_update', handleLikeSaveUpdate);
    };
  }, [webSocket, queryClient]);

  // Study count tracking
  const studyMutation = useMutation({
    mutationFn: async (sharedTopicId: number) => {
      const response = await fetch(`/api/shared-topics/${sharedTopicId}/study`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUser?.id })
      });
      if (!response.ok) throw new Error('Failed to track study');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['search-topics'] });
      queryClient.invalidateQueries({ queryKey: ['search-topic-status'] });
    }
  });

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Auto-detect search type based on @ prefix
  useEffect(() => {
    if (searchQuery.startsWith('@')) {
      setSearchType('users');
    } else {
      setSearchType('topics');
    }
  }, [searchQuery]);

  // Search topics query - Real shared topics API kullan
  const { data: topicsData, isLoading: isLoadingTopics } = useQuery({
    queryKey: ['search-topics', debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery.trim() || searchType !== 'topics') return [];
      
      try {
        const response = await fetch(`/api/search/topics?q=${encodeURIComponent(debouncedQuery)}`);
        if (!response.ok) return [];
        return response.json();
      } catch (error) {
        console.error('Search topics error:', error);
        return [];
      }
    },
    enabled: searchType === 'topics' && debouncedQuery.trim().length > 0,
  });

  // Search users query  
  const { data: usersData, isLoading: isLoadingUsers } = useQuery({
    queryKey: ['search-users', debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery.trim() || searchType !== 'users') return [];
      
      try {
        const query = debouncedQuery.startsWith('@') ? debouncedQuery.slice(1) : debouncedQuery;
        const response = await fetch(`/api/search/users?q=${encodeURIComponent(query)}`);
        if (!response.ok) return [];
        return response.json();
      } catch (error) {
        console.error('Search users error:', error);
        return [];
      }
    },
    enabled: searchType === 'users' && debouncedQuery.trim().length > 0,
  });

  // Status queries for each shared topic
  const statusQueries = useQueries({
    queries: (topicsData || []).map((topic: any) => ({
      queryKey: ['search-topic-status', topic.id, currentUser?.id],
      queryFn: async () => {
        if (!currentUser?.id) return { liked: false, saved: false };
        
        try {
          const response = await fetch(`/api/shared-topics/${topic.id}/status/${currentUser.id}`);
          if (!response.ok) return { liked: false, saved: false };
          return response.json();
        } catch (error) {
          console.error('Status fetch error:', error);
          return { liked: false, saved: false };
        }
      },
      enabled: !!currentUser?.id && !!topic.id,
      staleTime: 0,
      gcTime: 0
    }))
  });

  // View tracking mutation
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
        throw new Error('Failed to track view');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['search-topics'] });
    }
  });

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async (sharedTopicId: number) => {
      console.log('🔍 SEARCH: Saving topic:', sharedTopicId, 'by user:', currentUser?.id);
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
        console.error('🔍 SEARCH: Save request failed:', response.status, errorData);
        throw new Error(`Failed to save/unsave: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('🔍 SEARCH: Save response:', result);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['search-topics'] });
      queryClient.invalidateQueries({ queryKey: ['search-topic-status'] });
    }
  });

  // Like/save mutations - Real shared topics API üçün düzgün query keys
  const likeMutation = useMutation({
    mutationFn: async (sharedTopicId: number) => {
      console.log('🔍 SEARCH: Liking topic:', sharedTopicId, 'by user:', currentUser?.id);
      const response = await fetch(`/api/shared-topics/${sharedTopicId}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ userId: currentUser?.id })
      });
      
      if (!response.ok) {
        const errorData = await response.text();
        console.error('🔍 SEARCH: Like request failed:', response.status, errorData);
        throw new Error(`Failed to like/unlike: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('🔍 SEARCH: Like response:', result);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['search-topics'] });
      queryClient.invalidateQueries({ queryKey: ['search-topic-status'] });
    }
  });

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
    const currentTopic = topicsData?.find(t => t.id === numericId);
    const currentLiked = optimisticUpdates[topicKey]?.liked ?? currentTopic?.liked ?? false;
    
    setOptimisticUpdates(prev => ({
      ...prev,
      [topicKey]: {
        ...prev[topicKey],
        liked: !currentLiked,
        likeCount: (currentTopic?.likes || 0) + (!currentLiked ? 1 : -1)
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
    const currentTopic = topicsData?.find(t => t.id === numericId);
    const currentSaved = optimisticUpdates[topicKey]?.saved ?? currentTopic?.saved ?? false;
    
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

  // Like status query for real shared topics
  const { data: likeStatusData } = useQuery({
    queryKey: ['search-like-status', currentUser?.id, topicsData?.length],
    queryFn: async () => {
      if (!currentUser?.id || !topicsData?.length) return {};
      
      try {
        const statusPromises = topicsData.map((topic: any) =>
          fetch(`/api/shared-topics/${topic.id}/status/${currentUser.id}`)
            .then(res => res.ok ? res.json() : { liked: false, saved: false })
            .then(status => ({ [topic.id]: status }))
            .catch(() => ({ [topic.id]: { liked: false, saved: false } }))
        );
        
        const results = await Promise.all(statusPromises);
        return results.reduce((acc, curr) => ({ ...acc, ...curr }), {});
      } catch (error) {
        console.error('Like status error:', error);
        return {};
      }
    },
    enabled: !!currentUser?.id && !!topicsData?.length,
  });

  // Spaced Repetition Algorithm - Keşfet ilə eyni
  const handleExploreReview = async (cardId: number, difficulty: 'easy' | 'medium' | 'hard') => {
    console.log(`🔍 SEARCH: Review card ${cardId} with difficulty: ${difficulty}`);
    const currentCard = studyCards[currentStudyIndex];
    
    if (!currentCard) {
      console.log('❌ SEARCH: No current card found');
      return;
    }

    // Update card state
    setCardStates(prev => {
      const current = prev[cardId] || { easyCount: 0, mediumCount: 0, hardCount: 0 };
      
      switch (difficulty) {
        case 'easy':
          current.easyCount++;
          break;
        case 'medium':
          current.mediumCount++;
          break;
        case 'hard':
          current.hardCount++;
          break;
      }
      
      return { ...prev, [cardId]: current };
    });

    // Spaced repetition logic - ZOR/ORTA kartlar hemen tekrar gelir
    if (difficulty === 'hard' || difficulty === 'medium') {
      console.log(`🔄 SEARCH: ${difficulty} card will repeat immediately`);
      
      // Check if card is already completed
      const state = cardStates[cardId] || { easyCount: 0, mediumCount: 0, hardCount: 0 };
      const isCompleted = state.easyCount >= 2 && state.hardCount === 0 && state.mediumCount === 0;
      
      if (!isCompleted) {
        // Add card to next position in queue
        setStudyCards(prev => {
          const newCards = [...prev];
          newCards.splice(currentStudyIndex + 1, 0, currentCard);
          return newCards;
        });
        console.log(`🔄 SEARCH: Card ${cardId} (${difficulty}) added to immediate repeat`);
      }
    }
    
    // Move to next card
    handleNextStudyCard();
  };

  const handleNextStudyCard = () => {
    if (currentStudyIndex < studyCards.length - 1) {
      setCurrentStudyIndex(currentStudyIndex + 1);
    } else {
      console.log('🎉 SEARCH: Study session completed');
      handleStudyCompletion();
    }
  };

  // Study completion handler - track study count like Explore
  const handleStudyCompletion = async () => {
    if (selectedSharedTopic) {
      try {
        console.log('📊 SEARCH: Recording study completion for topic:', selectedSharedTopic.topicId);
        
        // Record study completion
        const response = await fetch('/api/shared-topics/study', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            topicId: selectedSharedTopic.topicId,
            userId: currentUser?.id,
          }),
        });
        
        if (response.ok) {
          console.log('✅ SEARCH: Study recorded successfully');
          
          // Invalidate cache for fresh data
          queryClient.invalidateQueries({ queryKey: ['/api/search'] });
          queryClient.invalidateQueries({ queryKey: ['/api/shared-topics/like-status'] });
          
          // Update selected topic study count optimistically
          setSelectedSharedTopic(prev => ({
            ...prev,
            studyCount: (prev.studyCount || 0) + 1
          }));
        } else {
          console.error('❌ SEARCH: Failed to record study');
        }
      } catch (error) {
        console.error('❌ SEARCH: Study recording error:', error);
      }
    }
    
    // Reset study mode
    setIsStudyMode(false);
    setStudyCards([]);
    setCurrentStudyIndex(0);
    setCardStates({});
    setStudyTopicName("");
    
    // Return to detail modal
    setIsDetailModalOpen(true);
  };

  const handleSave = async (e: React.MouseEvent, topicId: number) => {
    e.stopPropagation();
    if (!currentUser) return;
    
    try {
      await saveMutation.mutateAsync(topicId);
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: "Hata",
        description: "Kaydetme işlemi sırasında bir hata oluştu",
        variant: "destructive",
      });
    }
  };

  // Card click handler - modal açır
  const handleCardClick = (topic: any) => {
    console.log('🔍 SEARCH: Card clicked, opening modal for topic:', topic.title);
    setSelectedSharedTopic(topic);
    setIsDetailModalOpen(true);
  };

  // Study mode başlatma - Keşfet sistemi ilə eyni
  const handleStartStudy = async (topicId: number, topicName: string) => {
    console.log('📚 SEARCH: Starting study for topic:', topicName);
    
    try {
      // Study cards fetch et
      const response = await fetch(`/api/flashcards?userId=${currentUser?.id}&topicId=${topicId}&includeChildTopics=true`);
      const cards = await response.json();
      
      if (cards.length === 0) {
        toast({
          title: "Bilgi",
          description: "Bu konuda henüz kart bulunmuyor.",
          variant: "default",
        });
        return;
      }
      
      setStudyCards(cards);
      setCurrentStudyIndex(0);
      setCardStates({});
      setStudyTopicName(topicName);
      setIsStudyMode(true);
      setIsDetailModalOpen(false);
    } catch (error) {
      console.error('Study start error:', error);
      toast({
        title: "Hata",
        description: "Çalışma başlatılırken bir hata oluştu",
        variant: "destructive",
      });
    }
  };



  const handleTopicClick = (topic: any) => {
    // Navigate to topic detail or trigger study mode
    console.log('Topic clicked:', topic);
    navigate('/explore'); // For now, go back to explore
  };

  const handleUserClick = (user: any) => {
    // Navigate to user profile
    console.log('User clicked:', user);
    navigate(`/profile/${user.id}`);
  };

  // Simple Post Card for Grid Layout - same as Explore page
  const SimplePostCard = ({ post }: { post: any }) => {
    const isSharedTopic = post.type === "topic_share" || post.id?.toString().startsWith('shared-');
    
    // Find status for this topic
    const topicIndex = (topicsData || []).findIndex((topic: any) => topic.id === post.id);
    const topicStatus = topicIndex >= 0 ? statusQueries[topicIndex]?.data : { liked: false, saved: false };
    
    // Use optimistic updates if available, otherwise use status data
    const isLiked = optimisticUpdates[`shared-${post.id}`]?.liked ?? topicStatus?.liked ?? false;
    const isSaved = optimisticUpdates[`shared-${post.id}`]?.saved ?? topicStatus?.saved ?? false;
    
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
                isLiked 
                  ? 'bg-red-500 text-white shadow-lg' 
                  : 'bg-white/90 text-gray-700 hover:bg-red-500 hover:text-white'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                const topicId = (post as any).id || (post as any).sharedTopicId;
                console.log('🔍 SEARCH: Like button clicked for post:', topicId);
                handleLikeSharedTopic(topicId);
              }}
            >
              <Heart className={`w-3.5 h-3.5 transition-all duration-150 ${isLiked ? 'fill-current text-white' : ''}`} />
            </button>

            <button 
              className={`p-1.5 rounded-full backdrop-blur-sm transition-all duration-150 hover:scale-110 ${
                isSaved
                  ? 'bg-gray-800 text-white shadow-lg' 
                  : 'bg-white/90 text-gray-700 hover:bg-gray-800 hover:text-white'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                const topicId = (post as any).id || (post as any).sharedTopicId;
                console.log('🔍 SEARCH: Save button clicked for post:', topicId);
                handleSaveSharedTopic(topicId);
              }}
            >
              <Bookmark className={`w-3.5 h-3.5 transition-all duration-150 ${isSaved ? 'fill-current text-white' : ''}`} />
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
              <span>{(post as any).cardCount || 0} kart</span>
              <div className="flex space-x-3">
                <span className="flex items-center">
                  <Heart className="w-3 h-3 mr-1" />
                  {(optimisticUpdates[`shared-${(post as any).id?.toString().replace('shared-', '')}`]?.likeCount) ?? ((post as any).likeCount || 0)}
                </span>
                <span className="flex items-center">
                  <Eye className="w-3 h-3 mr-1" />
                  {(post as any).studyCount || 0}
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

  const isLoading = isLoadingTopics || isLoadingUsers;
  const hasResults = (topicsData && topicsData.length > 0) || (usersData && usersData.length > 0);

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b sticky top-0 z-50`}>
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/explore')}
              className={`${theme === 'dark' ? 'text-gray-300 hover:text-white hover:bg-gray-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            
            <div className="flex-1 relative">
              <Input
                type="text"
                placeholder="Konular için ara... (@kullanıcı adı ile kullanıcı ara)"
                className={`w-full pl-10 pr-4 py-2 text-sm ${
                  theme === 'dark' 
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500' 
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                } focus:ring-blue-500 focus:ring-1`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <SearchIcon className={`h-4 w-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search Results */}
      <div className="max-w-2xl mx-auto px-4 py-6">
        {!searchQuery.trim() && (
          <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            <SearchIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">Keşfetmeye başla</p>
            <p className="text-sm">
              Konular için arama yap veya <span className="font-mono">@kullanıcı_adı</span> ile kullanıcı ara
            </p>
          </div>
        )}

        {searchQuery.trim() && !isLoading && !hasResults && (
          <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            <SearchIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">Sonuç bulunamadı</p>
            <p className="text-sm">
              "{searchQuery}" için {searchType === 'topics' ? 'konu' : 'kullanıcı'} bulunamadı
            </p>
          </div>
        )}

        {isLoading && (
          <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p>Aranıyor...</p>
          </div>
        )}

        {/* Topics Results - 2x2 Grid Layout like Explore */}
        {searchType === 'topics' && topicsData && topicsData.length > 0 && (
          <div className="space-y-6">
            <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Konular ({topicsData.length})
            </h2>
            <div className="space-y-6">
              {(() => {
                const feed = [];
                
                // Simple 2x2 grid for all posts - same as Explore page
                for (let i = 0; i < topicsData.length; i += 2) {
                  const rowPosts = topicsData.slice(i, i + 2);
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
              })()}
            </div>
          </div>
        )}

        {/* Users Results */}
        {searchType === 'users' && usersData && usersData.length > 0 && (
          <div className="space-y-4">
            <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Kullanıcılar ({usersData.length})
            </h2>
            <div className="grid gap-4">
              {usersData.map((user: any) => (
                <div
                  key={user.id}
                  className={`${
                    theme === 'dark' 
                      ? 'bg-gray-800 border-gray-700 hover:bg-gray-750' 
                      : 'bg-white border-gray-200 hover:bg-gray-50'
                  } border rounded-lg p-4 cursor-pointer transition-colors`}
                  onClick={() => handleUserClick(user)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <img
                        src={user.avatarUrl || '/default-avatar.png'}
                        alt={user.displayName || user.username}
                        className="w-10 h-10 rounded-full"
                      />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <h3 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {user.displayName || user.username}
                        </h3>
                      </div>
                      
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        @{user.username}
                      </p>
                      
                      <div className="flex items-center space-x-4 mt-2">
                        <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                          {user.followersCount || 0} takipçi
                        </div>
                        <div className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                          {user.sharedTopicsCount || 0} paylaşım
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Shared Topic Detail Modal - Keşfet ilə eyni */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] p-0 overflow-hidden">
          {selectedSharedTopic && (
            (() => {
              // Find status for selected topic
              const selectedTopicIndex = (topicsData || []).findIndex((topic: any) => topic.id === selectedSharedTopic.id);
              const selectedTopicStatus = selectedTopicIndex >= 0 ? statusQueries[selectedTopicIndex]?.data : { liked: false, saved: false };
              
              // Use optimistic updates if available, otherwise use status data
              const modalIsLiked = optimisticUpdates[`shared-${selectedSharedTopic.id}`]?.liked ?? selectedTopicStatus?.liked ?? false;
              const modalIsSaved = optimisticUpdates[`shared-${selectedSharedTopic.id}`]?.saved ?? selectedTopicStatus?.saved ?? false;
              
              return (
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
                        className={`text-white hover:bg-white/20 p-2 transition-all duration-150 ${modalIsLiked ? 'bg-red-500/30' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          console.log('🔍 SEARCH MODAL: Like clicked for topic:', selectedSharedTopic?.id);
                          const topicId = (selectedSharedTopic as any)?.id || (selectedSharedTopic as any)?.sharedTopicId;
                          handleLikeSharedTopic(topicId);
                        }}
                      >
                        <Heart className={`w-5 h-5 transition-all duration-150 ${modalIsLiked ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`text-white hover:bg-white/20 p-2 transition-all duration-150 ${modalIsSaved ? 'bg-white/30' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          console.log('🔍 SEARCH MODAL: Save clicked for topic:', selectedSharedTopic?.id);
                          const topicId = (selectedSharedTopic as any)?.id || (selectedSharedTopic as any)?.sharedTopicId;
                          handleSaveSharedTopic(topicId);
                        }}
                      >
                        <Bookmark className={`w-5 h-5 transition-all duration-150 ${modalIsSaved ? 'fill-white text-white' : 'text-white'}`} />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* White content area - description and action buttons */}
              <div className="p-6 bg-white">
                {/* Stats and Description */}
                <div className="mb-6">
                  {/* Stats row */}
                  <div className="flex justify-between items-center mb-4 p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">{(selectedSharedTopic as any).cardCount || 0} kart</span>
                    <div className="flex space-x-4 text-sm text-gray-600">
                      <span className="flex items-center">
                        <Heart className="w-4 h-4 mr-1" />
                        {(selectedSharedTopic as any).likeCount || 0}
                      </span>
                      <span className="flex items-center">
                        <Bookmark className="w-4 h-4 mr-1" />
                        {(selectedSharedTopic as any).saveCount || 0}
                      </span>
                      <span className="flex items-center">
                        <Eye className="w-4 h-4 mr-1" />
                        {(selectedSharedTopic as any).studyCount || 0}
                      </span>
                    </div>
                  </div>
                  
                  {/* Description */}
                  <p className="text-gray-700 leading-relaxed">
                    {selectedSharedTopic.description || 'Bu konunun açıklaması mevcut değil.'}
                  </p>
                </div>
                
                {/* Action buttons */}
                <div className="flex space-x-3">
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700 relative z-50 pointer-events-auto"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('🚀🚀🚀 SEARCH MODAL: Bu Konuyu Çalış button clicked!!! 🚀🚀🚀');
                      console.log('🚀🚀🚀 SEARCH MODAL: selectedSharedTopic:', selectedSharedTopic);
                      console.log('🚀🚀🚀 SEARCH MODAL: handleStartStudyFromSharedTopic fonksiyonu:', handleStartStudyFromSharedTopic);
                      try {
                        console.log('🚀🚀🚀 SEARCH MODAL: handleStartStudyFromSharedTopic ÇAĞRILIYOR...');
                        handleStartStudyFromSharedTopic(selectedSharedTopic);
                        console.log('🚀🚀🚀 SEARCH MODAL: handleStartStudyFromSharedTopic ÇAĞRILDI!');
                      } catch (error) {
                        console.error('🚀🚀🚀 SEARCH MODAL: handleStartStudyFromSharedTopic HATA:', error);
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
              );
            })()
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