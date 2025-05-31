import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BackToTopicsButton } from "@/components/HomeButton";
import { useAppContext } from "@/context/AppContext";

export default function Statistics() {
  const { currentUser, topics } = useAppContext();

  // Fetch difficulty statistics
  const { data: difficultyStats = { easy: 0, medium: 0, hard: 0 }, isLoading: isStatsLoading } = useQuery<{easy: number, medium: number, hard: number}>({
    queryKey: ["/api/stats/difficulty", { userId: currentUser?.id }],
    enabled: !!currentUser,
    refetchOnWindowFocus: true,
    refetchOnMount: true
  });

  // Calculate total cards from topics
  const totalCards = topics.reduce((sum, topic) => sum + (topic.totalCardCount || 0), 0);
  const todayCards = topics.reduce((sum, topic) => sum + (topic.todayCardCount || 0), 0);

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">İstatistikler</h1>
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

        {/* Topics with Today's Cards */}
        <Card className="md:col-span-2 lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg">Bugün Çalışılacak Kartları Olan Konular</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topics
                .filter(topic => (topic.todayCardCount || 0) > 0)
                .sort((a, b) => (b.todayCardCount || 0) - (a.todayCardCount || 0))
                .map(topic => (
                  <div key={topic.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="h-6 w-6 rounded-sm flex items-center justify-center"
                        style={{ backgroundColor: topic.color }}
                      >
                        <i className="ri-folder-fill text-white text-sm"></i>
                      </div>
                      <span className="font-medium">{topic.name}</span>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-500">
                        Toplam: {topic.totalCardCount || 0}
                      </span>
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        Bugün: {topic.todayCardCount || 0}
                      </Badge>
                    </div>
                  </div>
                ))}
              {topics.filter(topic => (topic.todayCardCount || 0) > 0).length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <i className="ri-calendar-check-line text-4xl mb-2"></i>
                  <p>Bugün çalışılacak kart bulunamadı</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}