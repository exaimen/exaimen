import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
  const queryClient = useQueryClient();
  const webSocket = useWebSocket();
  const { toast } = useToast();

  // WebSocket listener - real-time updates
  useEffect(() => {
    const handleLikeUpdate = (data: any) => {
      console.log('🔍 SEARCH: Like update received:', data);
      queryClient.invalidateQueries({ queryKey: ['search-topics'] });
      queryClient.invalidateQueries({ queryKey: ['search-like-status'] });
    };

    const handleSaveUpdate = (data: any) => {
      console.log('🔍 SEARCH: Save update received:', data);
      queryClient.invalidateQueries({ queryKey: ['search-topics'] });
      queryClient.invalidateQueries({ queryKey: ['search-like-status'] });
    };

    const handleStudyUpdate = (data: any) => {
      console.log('🔍 SEARCH: Study update received:', data);
      queryClient.invalidateQueries({ queryKey: ['search-topics'] });
    };

    // Add event listeners
    webSocket.addListener('like_update', handleLikeUpdate);
    webSocket.addListener('save_update', handleSaveUpdate);
    webSocket.addListener('study_count_update', handleStudyUpdate);

    return () => {
      // Remove event listeners
      webSocket.removeListener('like_update', handleLikeUpdate);
      webSocket.removeListener('save_update', handleSaveUpdate);
      webSocket.removeListener('study_count_update', handleStudyUpdate);
    };
  }, [webSocket, queryClient]);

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
      queryClient.invalidateQueries({ queryKey: ['search-like-status'] });
    }
  });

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
      queryClient.invalidateQueries({ queryKey: ['search-like-status'] });
    }
  });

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

  const handleLike = async (e: React.MouseEvent, topicId: number) => {
    e.stopPropagation();
    if (!currentUser) return;
    
    try {
      await likeMutation.mutateAsync(topicId);
    } catch (error) {
      console.error('Like error:', error);
      toast({
        title: "Hata",
        description: "Beğeni işlemi sırasında bir hata oluştu",
        variant: "destructive",
      });
    }
  };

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

  // WebSocket real-time updates - Explore səhifəsi kimi
  useEffect(() => {
    if (!webSocket) return;

    const handleLikeSaveUpdate = (data: any) => {
      console.log('🔄 SEARCH: Like/Save real-time update:', data);
      
      // Search queries cache yenile
      queryClient.invalidateQueries({ queryKey: ['/api/search/topics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/is-liked'] });
      
      console.log('✅ Search cache yenilendi');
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
              {/* Render topics in 2x2 grid format like Explore page */}
              {Array.from({ length: Math.ceil(topicsData.length / 2) }, (_, rowIndex) => {
                const rowStart = rowIndex * 2;
                const rowTopics = topicsData.slice(rowStart, rowStart + 2);
                
                return (
                  <div key={`topic-row-${rowIndex}`} className="grid grid-cols-2 gap-4">
                    {rowTopics.map((topic: any) => (
                      <div 
                        key={topic.id} 
                        className={`${
                          theme === 'dark' 
                            ? 'bg-gray-800 border-gray-700' 
                            : 'bg-white border-gray-200'
                        } rounded-lg border overflow-hidden min-h-[160px] flex flex-col shadow-sm hover:shadow-md transition-shadow cursor-pointer`}
                        onClick={() => handleCardClick(topic)}
                      >
                        {/* Cover image with topic color background */}
                        <div 
                          className="h-24 relative flex items-center justify-center"
                          style={{ 
                            background: topic.imageUrl 
                              ? `url(${topic.imageUrl}) center/cover` 
                              : `linear-gradient(135deg, ${(topic as any).topicColor || '#10B981'}, ${(topic as any).topicColor || '#10B981'}dd)`
                          }}
                        >
                          {/* User profile icon - top left */}
                          <div 
                            className="absolute top-2 left-2 z-10"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/profile/${topic.user.id}`);
                            }}
                          >
                            <img
                              src={topic.user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${topic.user.username}`}
                              alt={topic.user.displayName}
                              className="w-6 h-6 rounded-full border-2 border-white/80 hover:border-white transition-colors cursor-pointer"
                            />
                          </div>



                          {/* Action buttons - bottom right */}
                          <div className="absolute bottom-2 right-2 flex space-x-1">
                            <button 
                              className="p-1 rounded-full bg-white/60 hover:bg-white/80 transition-colors"
                              onClick={(e) => handleLike(e, topic.id)}
                            >
                              <Heart className={`w-3 h-3 ${likeStatusData?.[topic.id]?.liked ? 'text-red-500 fill-red-500' : 'text-red-500'}`} />
                            </button>
                            <button 
                              className="p-1 rounded-full bg-white/60 hover:bg-white/80 transition-colors"
                              onClick={(e) => handleSave(e, topic.id)}
                            >
                              <Bookmark className={`w-3 h-3 ${likeStatusData?.[topic.id]?.saved ? 'text-blue-500 fill-blue-500' : 'text-blue-500'}`} />
                            </button>
                          </div>
                        </div>

                        {/* Content area */}
                        <div className="p-3 flex-1 flex flex-col">
                          {/* User info */}
                          <div className="flex items-center space-x-2 mb-2">
                            <span className={`text-xs font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                              @{topic.user.username}
                            </span>
                            <span className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>·</span>
                            <span className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                              {new Date(topic.createdAt).toLocaleDateString('tr-TR', {
                                day: 'numeric',
                                month: 'short'
                              })}
                            </span>
                          </div>

                          {/* Title and description */}
                          <h3 className={`font-semibold text-sm mb-1 line-clamp-1 ${theme === 'dark' ? 'text-gray-100' : 'text-gray-900'}`}>
                            {topic.title}
                          </h3>
                          <p className={`text-xs mb-3 line-clamp-2 flex-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {topic.description}
                          </p>

                          {/* Stats */}
                          <div className={`flex items-center justify-between text-xs mt-auto ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                            <div className="flex items-center space-x-3">
                              <span className="flex items-center space-x-1">
                                <Heart className="w-3 h-3" />
                                <span>{topic.likeCount || 0}</span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <Eye className="w-3 h-3" />
                                <span>{topic.studyCount || 0}</span>
                              </span>
                            </div>
                            <span className="text-xs font-medium">
                              {topic.cardCount || 0} kart
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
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

      {/* Detail Modal - Keşfet ilə eyni */}
      {selectedSharedTopic && (
        <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            {/* Cover image */}
            <div 
              className="h-48 w-full rounded-lg mb-4 flex items-center justify-center relative"
              style={{ 
                background: selectedSharedTopic.imageUrl 
                  ? `url(${selectedSharedTopic.imageUrl}) center/cover` 
                  : `linear-gradient(135deg, ${selectedSharedTopic.topicColor || '#10B981'}, ${selectedSharedTopic.topicColor || '#10B981'}dd)`
              }}
            >
              <div className="absolute inset-0 bg-black/20 rounded-lg"></div>
              <div className="relative text-white text-center">
                <h2 className="text-2xl font-bold mb-2">{selectedSharedTopic.title}</h2>
                <p className="text-sm opacity-90">@{selectedSharedTopic.user.username}</p>
              </div>
            </div>

            {/* Content */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div 
                  className="cursor-pointer"
                  onClick={() => navigate(`/profile/${selectedSharedTopic.user.id}`)}
                >
                  <img
                    src={selectedSharedTopic.user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedSharedTopic.user.username}`}
                    alt={selectedSharedTopic.user.displayName}
                    className="w-10 h-10 rounded-full"
                  />
                </div>
                <div>
                  <h3 className="font-semibold">{selectedSharedTopic.user.displayName}</h3>
                  <p className="text-sm text-gray-500">@{selectedSharedTopic.user.username}</p>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Açıklama</h4>
                <p className="text-gray-700 dark:text-gray-300">{selectedSharedTopic.description}</p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 py-4 border-t border-gray-200 dark:border-gray-700">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{selectedSharedTopic.cardCount || 0}</div>
                  <div className="text-sm text-gray-500">Kart</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{selectedSharedTopic.studyCount || 0}</div>
                  <div className="text-sm text-gray-500">Çalışma</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{selectedSharedTopic.likes || 0}</div>
                  <div className="text-sm text-gray-500">Beğeni</div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex space-x-3">
                <Button 
                  onClick={() => handleStartStudy(selectedSharedTopic.topicId, selectedSharedTopic.title)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={!selectedSharedTopic.cardCount || selectedSharedTopic.cardCount === 0}
                >
                  <Play className="w-4 h-4 mr-2" />
                  Bu Konudan Çalış
                </Button>
                <Button 
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLike(e, selectedSharedTopic.id);
                  }}
                  className="px-4"
                >
                  <Heart className={`w-4 h-4 ${likeStatusData?.[selectedSharedTopic.id]?.liked ? 'text-red-500 fill-red-500' : 'text-gray-600'}`} />
                </Button>
                <Button 
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSave(e, selectedSharedTopic.id);
                  }}
                  className="px-4"
                >
                  <Bookmark className={`w-4 h-4 ${likeStatusData?.[selectedSharedTopic.id]?.saved ? 'text-blue-500 fill-blue-500' : 'text-gray-600'}`} />
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Study Mode */}
      {isStudyMode && studyCards.length > 0 && (
        <ExploreFlashcardReview
          cards={studyCards}
          currentIndex={currentStudyIndex}
          onReview={handleExploreReview}
          onExit={() => setIsStudyMode(false)}
          topicName={studyTopicName}
        />
      )}
    </div>
  );
}