import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BackToTopicsButton } from "@/components/HomeButton";
import { useAppContext } from "@/context/AppContext";
import { useWebSocket } from "@/context/WebSocketContext";
import { useEffect } from "react";
import { useSearch } from "wouter";

export default function Statistics() {
  const { currentUser, topics } = useAppContext();
  const { lastMessage } = useWebSocket();
  const search = useSearch();
  
  // Parse URL parameters to get selected topic
  const urlParams = new URLSearchParams(search);
  const selectedTopicId = urlParams.get('topic') ? parseInt(urlParams.get('topic')!) : null;
  const selectedTopic = selectedTopicId ? topics.find(t => t.id === selectedTopicId) : null;

  // Fetch difficulty statistics
  const { data: difficultyStats = { easy: 0, medium: 0, hard: 0 }, isLoading: isStatsLoading, refetch: refetchStats } = useQuery<{easy: number, medium: number, hard: number}>({
    queryKey: ["/api/stats/difficulty", currentUser?.id, selectedTopicId],
    queryFn: async () => {
      if (!currentUser?.id || currentUser.id <= 0) {
        throw new Error('No valid user ID');
      }
      
      const url = selectedTopicId 
        ? `/api/stats/difficulty?userId=${currentUser.id}&topicId=${selectedTopicId}`
        : `/api/stats/difficulty?userId=${currentUser.id}`;
      
      console.log('📊 Stats request URL:', url);
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch stats');
      const result = await response.json();
      console.log('📊 Stats response:', result);
      return result;
    },
    enabled: !!currentUser?.id, // Kullanıcı varsa otomatik çalıştır
    retry: 1,
    refetchOnWindowFocus: false,
    staleTime: 30000 // 30 saniye cache
  });

  // WebSocket dinleyicisi - kart çalışıldığında istatistikleri güncelle
  useEffect(() => {
    if (lastMessage?.type === 'flashcard_reviewed' && currentUser?.id) {
      refetchStats();
    }
  }, [lastMessage, refetchStats, currentUser?.id]);

  // Helper function to get total cards including child topics
  const getTotalCardsWithChildren = (topicId: number): number => {
    const topic = topics.find(t => t.id === topicId);
    if (!topic) return 0;
    
    // Direct cards in this topic
    let totalCards = topic.totalCardCount || 0;
    
    // Add cards from child topics recursively
    const childTopics = topics.filter(t => t.parentId === topicId);
    for (const child of childTopics) {
      totalCards += getTotalCardsWithChildren(child.id);
    }
    
    return totalCards;
  };

  // Helper function to get today's cards including child topics
  const getTodayCardsWithChildren = (topicId: number): number => {
    const topic = topics.find(t => t.id === topicId);
    if (!topic) return 0;
    
    // Direct cards in this topic
    let todayCards = topic.todayCardCount || 0;
    
    // Add cards from child topics recursively
    const childTopics = topics.filter(t => t.parentId === topicId);
    for (const child of childTopics) {
      todayCards += getTodayCardsWithChildren(child.id);
    }
    
    return todayCards;
  };

  // Calculate total cards from topics
  const totalCards = topics.reduce((sum, topic) => sum + (topic.totalCardCount || 0), 0);
  const todayCards = topics.reduce((sum, topic) => sum + (topic.todayCardCount || 0), 0);

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">İstatistikler</h1>
          {selectedTopic && (
            <p className="text-sm text-gray-500 mt-1">
              <span 
                className="inline-block w-3 h-3 rounded-sm mr-2" 
                style={{ backgroundColor: selectedTopic.color }}
              ></span>
              {selectedTopic.name} konusu için detaylı istatistikler
            </p>
          )}
        </div>
        <BackToTopicsButton />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Total Cards Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Kartlar</CardTitle>
            <i className="ri-file-text-line text-xl text-gray-500"></i>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCards}</div>
            <p className="text-xs text-muted-foreground">Tüm konulardaki toplam kart sayısı</p>
          </CardContent>
        </Card>

        {/* Today's Cards */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bugün Çalışılacak</CardTitle>
            <i className="ri-calendar-check-line text-xl text-blue-500"></i>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{todayCards}</div>
            <p className="text-xs text-muted-foreground">Bugün tekrar edilmesi gereken kartlar</p>
          </CardContent>
        </Card>

        {/* Total Topics */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Konular</CardTitle>
            <i className="ri-folder-line text-xl text-gray-500"></i>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{topics.length}</div>
            <p className="text-xs text-muted-foreground">Oluşturulmuş konu sayısı</p>
          </CardContent>
        </Card>

        {/* Difficulty Distribution */}
        <Card className="md:col-span-2 lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg">Zorluk Dağılımı</CardTitle>
          </CardHeader>
          <CardContent>
            {isStatsLoading ? (
              <div className="flex space-x-4">
                <div className="h-8 w-20 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-8 w-20 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-8 w-20 bg-gray-200 rounded animate-pulse"></div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    Kolay
                  </Badge>
                  <span className="text-lg font-semibold">{difficultyStats.easy}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                    Orta
                  </Badge>
                  <span className="text-lg font-semibold">{difficultyStats.medium}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                    Zor
                  </Badge>
                  <span className="text-lg font-semibold">{difficultyStats.hard}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Topic-specific or All Topics Statistics */}
        <Card className="md:col-span-2 lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg">
              {selectedTopic ? `${selectedTopic.name} - Detaylı İstatistikler` : 'Tüm Konular - Detaylı İstatistikler'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(selectedTopic ? [selectedTopic] : topics)
                .sort((a, b) => (b.todayCardCount || 0) - (a.todayCardCount || 0))
                .map(topic => (
                  <div key={topic.id} className="p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="h-6 w-6 rounded-sm flex items-center justify-center"
                          style={{ backgroundColor: topic.color }}
                        >
                          <i className="ri-folder-fill text-white text-sm"></i>
                        </div>
                        <span className="font-medium text-lg">{topic.name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {(topic.todayCardCount || 0) > 0 ? (
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            Bugün: {topic.todayCardCount || 0}
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-gray-100 text-gray-500 border-gray-200">
                            Bugün: 0
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div className="bg-white p-2 rounded border">
                        <div className="font-medium text-gray-700">Toplam Kart</div>
                        <div className="text-xl font-bold text-gray-900">
                          {topic.parentId === null ? getTotalCardsWithChildren(topic.id) : (topic.totalCardCount || 0)}
                        </div>
                        {topic.parentId === null && getTotalCardsWithChildren(topic.id) !== (topic.totalCardCount || 0) && (
                          <div className="text-xs text-gray-500">
                            (Alt konularla birlikte)
                          </div>
                        )}
                      </div>
                      <div className="bg-white p-2 rounded border">
                        <div className="font-medium text-blue-700">Bugün Çalışılacak</div>
                        <div className="text-xl font-bold text-blue-600">
                          {topic.parentId === null ? getTodayCardsWithChildren(topic.id) : (topic.todayCardCount || 0)}
                        </div>
                        {topic.parentId === null && getTodayCardsWithChildren(topic.id) !== (topic.todayCardCount || 0) && (
                          <div className="text-xs text-blue-500">
                            (Alt konularla birlikte)
                          </div>
                        )}
                      </div>
                      <div className="bg-white p-2 rounded border">
                        <div className="font-medium text-green-700">Alt Konular</div>
                        <div className="text-xl font-bold text-green-600">
                          {topics.filter(t => t.parentId === topic.id).length}
                        </div>
                      </div>
                      <div className="bg-white p-2 rounded border">
                        <div className="font-medium text-purple-700">Konu Yolu</div>
                        <div className="text-sm text-purple-600 truncate">
                          {topic.path || topic.name}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              {topics.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <i className="ri-folder-line text-4xl mb-2"></i>
                  <p>Henüz konu oluşturulmamış</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}