import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { Search as SearchIcon, ArrowLeft, User, BookOpen, Eye, Heart, Bookmark } from "lucide-react";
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
  const queryClient = useQueryClient();
  const webSocket = useWebSocket();
  const { toast } = useToast();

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

  // Search topics query
  const { data: topicsData, isLoading: isLoadingTopics } = useQuery({
    queryKey: ['search-topics', debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery.trim() || searchType !== 'topics') return [];
      
      const response = await fetch(`/api/search/topics?q=${encodeURIComponent(debouncedQuery)}`);
      if (!response.ok) throw new Error('Failed to search topics');
      return response.json();
    },
    enabled: searchType === 'topics' && debouncedQuery.trim().length > 0,
  });

  // Search users query  
  const { data: usersData, isLoading: isLoadingUsers } = useQuery({
    queryKey: ['search-users', debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery.trim() || searchType !== 'users') return [];
      
      const query = debouncedQuery.startsWith('@') ? debouncedQuery.slice(1) : debouncedQuery;
      const response = await fetch(`/api/search/users?q=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error('Failed to search users');
      return response.json();
    },
    enabled: searchType === 'users' && debouncedQuery.trim().length > 0,
  });

  // Like/save mutations - Explore səhifəsi ilə eyni API endpoint-ləri
  const likeMutation = useMutation({
    mutationFn: async (sharedTopicId: number) => {
      console.log('Liking topic:', sharedTopicId, 'by user:', currentUser?.id);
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
        console.error('Like request failed:', response.status, errorData);
        throw new Error(`Failed to like/unlike: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('Like response:', result);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/search/topics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/is-liked'] });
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/search/topics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/is-liked'] });
    }
  });

  // Check like/save status for each topic - Explore səhifəsi kimi credentials ilə
  const { data: likeStatusData } = useQuery({
    queryKey: ['/api/is-liked', debouncedQuery],
    queryFn: async () => {
      if (!currentUser || !topicsData || topicsData.length === 0) return {};
      
      const statusPromises = topicsData.map(async (topic: any) => {
        const [likeRes, saveRes] = await Promise.all([
          fetch(`/api/is-liked?sharedTopicId=${topic.id}`, {
            credentials: 'include'
          }).then(r => r.ok ? r.json() : { isLiked: false }),
          fetch(`/api/is-liked?sharedTopicId=${topic.id}&action=save`, {
            credentials: 'include'
          }).then(r => r.ok ? r.json() : { isLiked: false })
        ]);
        return {
          [topic.id]: {
            isLiked: likeRes.isLiked,
            isSaved: saveRes.isLiked
          }
        };
      });
      
      const statusResults = await Promise.all(statusPromises);
      return Object.assign({}, ...statusResults);
    },
    enabled: !!currentUser && !!topicsData && topicsData.length > 0,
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
                        onClick={() => handleTopicClick(topic)}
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
                              <Heart className={`w-3 h-3 ${likeStatusData?.[topic.id]?.isLiked ? 'text-red-500 fill-red-500' : 'text-red-500'}`} />
                            </button>
                            <button 
                              className="p-1 rounded-full bg-white/60 hover:bg-white/80 transition-colors"
                              onClick={(e) => handleSave(e, topic.id)}
                            >
                              <Bookmark className={`w-3 h-3 ${likeStatusData?.[topic.id]?.isSaved ? 'text-blue-500 fill-blue-500' : 'text-blue-500'}`} />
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
    </div>
  );
}