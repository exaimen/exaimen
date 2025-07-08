import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { Search as SearchIcon, ArrowLeft, User, BookOpen, Eye, Heart, Bookmark } from "lucide-react";
import { useTheme } from "next-themes";

export default function Search() {
  const { currentUser } = useAppContext();
  const [, navigate] = useLocation();
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState<'topics' | 'users'>('topics');
  const [debouncedQuery, setDebouncedQuery] = useState("");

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

        {/* Topics Results */}
        {searchType === 'topics' && topicsData && topicsData.length > 0 && (
          <div className="space-y-4">
            <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Konular ({topicsData.length})
            </h2>
            <div className="grid gap-4">
              {topicsData.map((topic: any) => (
                <div
                  key={topic.id}
                  className={`${
                    theme === 'dark' 
                      ? 'bg-gray-800 border-gray-700 hover:bg-gray-750' 
                      : 'bg-white border-gray-200 hover:bg-gray-50'
                  } border rounded-lg p-4 cursor-pointer transition-colors`}
                  onClick={() => handleTopicClick(topic)}
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <BookOpen className="h-5 w-5 text-white" />
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <h3 className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {topic.title}
                        </h3>
                        <span className={`text-xs px-2 py-1 rounded ${
                          theme === 'dark' 
                            ? 'bg-gray-700 text-gray-300' 
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {topic.cardCount} kart
                        </span>
                      </div>
                      
                      <p className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {topic.description}
                      </p>
                      
                      <div className="flex items-center space-x-4 mt-2">
                        <div className={`text-xs flex items-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                          <User className="h-3 w-3 mr-1" />
                          {topic.user?.displayName || topic.user?.username}
                        </div>
                        <div className={`text-xs flex items-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                          <Heart className="h-3 w-3 mr-1" />
                          {topic.likeCount || 0}
                        </div>
                        <div className={`text-xs flex items-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                          <Eye className="h-3 w-3 mr-1" />
                          {topic.studyCount || 0}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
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