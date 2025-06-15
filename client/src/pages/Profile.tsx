import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppContext } from "@/context/AppContext";
import { type FocusSession, type Post } from "@shared/schema";
import ProfileHeader from "@/components/social/ProfileHeader";
import PostCreate from "@/components/social/PostCreate";
import PostCard from "@/components/social/PostCard";
import { useLocation } from "wouter";

export default function Profile() {
  const { currentUser } = useAppContext();
  const [activeTab, setActiveTab] = useState("posts");
  const [location] = useLocation();
  
  // URL'den user id parametresini al
  const urlParts = location.split('/');
  const userId = urlParts.length > 2 ? parseInt(urlParts[2]) : currentUser?.id;
  const isCurrentUser = userId === currentUser?.id;
  
  // Kullanıcının odak seanslarını getir
  const { data: focusSessions = [] } = useQuery({
    queryKey: ["/api/focus-sessions", { userId }],
    enabled: !!userId,
  });
  
  // Kullanıcının paylaşımlarını getir
  const { data: posts = [], isLoading: isLoadingPosts } = useQuery({
    queryKey: ["/api/posts", { userId }],
    enabled: !!userId,
  });
  
  // Toplam çalışma süresini hesapla (dakika cinsinden)
  const totalStudyTime = (focusSessions as FocusSession[]).reduce(
    (total, session) => total + session.duration,
    0
  );
  
  // Süreyi formatla (dakikaları saat ve dakika cinsine çevir)
  const formatStudyTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}s ${mins}dk` : `${mins}dk`;
  };
  
  return (
    <div className="animate-fadeIn px-2 sm:px-4 md:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Profil başlık kısmı */}
      <ProfileHeader userId={userId} isCurrentUser={isCurrentUser} />
      
      {/* Sekmeler */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-4 sm:mb-6">
        <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto sm:max-w-none sm:w-auto">
          <TabsTrigger value="posts" className="px-2 sm:px-4 text-xs sm:text-sm">Paylaşımlar</TabsTrigger>
          <TabsTrigger value="topics" className="px-2 sm:px-4 text-xs sm:text-sm">Konular</TabsTrigger>
          <TabsTrigger value="stats" className="px-2 sm:px-4 text-xs sm:text-sm">İstatistikler</TabsTrigger>
        </TabsList>
        
        {/* Paylaşımlar Sekmesi */}
        <TabsContent value="posts" className="mt-3 sm:mt-6">
          {/* Post oluşturma alanı (sadece kendi profilinde göster) */}
          {isCurrentUser && <PostCreate />}
          
          {/* Paylaşımlar listesi */}
          <div className="space-y-3 sm:space-y-6">
            {isLoadingPosts ? (
              <p className="text-center py-6 sm:py-8 text-gray-500 text-sm sm:text-base">Paylaşımlar yükleniyor...</p>
            ) : posts.length > 0 ? (
              (posts as Post[]).map((post) => (
                <PostCard key={post.id} post={post} />
              ))
            ) : (
              <p className="text-center py-6 sm:py-8 text-gray-500 text-sm sm:text-base px-4">
                {isCurrentUser 
                  ? "Henüz paylaşım yapmadınız. İlk paylaşımınızı oluşturun!"
                  : "Bu kullanıcı henüz paylaşım yapmamış."}
              </p>
            )}
          </div>
        </TabsContent>
        
        {/* Konular Sekmesi */}
        <TabsContent value="topics" className="mt-3 sm:mt-6">
          <Card className="shadow-sm">
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="text-lg sm:text-xl">Paylaşılan Konular</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-gray-500 text-sm sm:text-base leading-relaxed">
                {isCurrentUser 
                  ? "Henüz konu paylaşmadınız. Konularınızı paylaşarak diğer kullanıcılarla öğrenme serüveninize ortak olun!"
                  : "Bu kullanıcı henüz konu paylaşmamış."}
              </p>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* İstatistikler Sekmesi */}
        <TabsContent value="stats" className="mt-3 sm:mt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8">
            <Card className="shadow-sm">
              <CardHeader className="pb-2 sm:pb-3">
                <CardTitle className="text-xs sm:text-sm font-medium text-gray-500">Toplam Çalışma Süresi</CardTitle>
              </CardHeader>
              <CardContent className="pt-1 sm:pt-2">
                <div className="text-lg sm:text-xl md:text-2xl font-bold">{formatStudyTime(totalStudyTime)}</div>
              </CardContent>
            </Card>
            
            <Card className="shadow-sm">
              <CardHeader className="pb-2 sm:pb-3">
                <CardTitle className="text-xs sm:text-sm font-medium text-gray-500">Odak Seansları</CardTitle>
              </CardHeader>
              <CardContent className="pt-1 sm:pt-2">
                <div className="text-lg sm:text-xl md:text-2xl font-bold">{focusSessions.length}</div>
              </CardContent>
            </Card>
            
            <Card className="shadow-sm sm:col-span-2 lg:col-span-1">
              <CardHeader className="pb-2 sm:pb-3">
                <CardTitle className="text-xs sm:text-sm font-medium text-gray-500">Oluşturulan Kartlar</CardTitle>
              </CardHeader>
              <CardContent className="pt-1 sm:pt-2">
                <div className="text-lg sm:text-xl md:text-2xl font-bold">12</div>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
            <Card className="shadow-sm">
              <CardHeader className="pb-3 sm:pb-4">
                <CardTitle className="text-base sm:text-lg">Son Aktivite</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {(focusSessions as FocusSession[]).length > 0 ? (
                  <div className="space-y-3 sm:space-y-4">
                    {(focusSessions as FocusSession[]).slice(0, 5).map((session, index) => (
                      <div key={index} className="flex justify-between items-start border-b border-gray-100 pb-2 sm:pb-3 last:border-0">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm sm:text-base">Odak Seansı</p>
                          <p className="text-xs sm:text-sm text-gray-500">
                            {new Date(session.completedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right ml-2">
                          <p className="font-medium text-secondary-600 text-sm sm:text-base">{session.duration} dk</p>
                          <p className="text-xs sm:text-sm text-gray-500">
                            {(session.flashcardIds as number[]).length} kart
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm sm:text-base">Henüz kaydedilmiş aktivite yok.</p>
                )}
              </CardContent>
            </Card>
            
            {isCurrentUser && (
              <Card className="shadow-sm">
                <CardHeader className="pb-3 sm:pb-4">
                  <CardTitle className="text-base sm:text-lg">Hesap Ayarları</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3 sm:space-y-4">
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-gray-500">Kullanıcı Adı</p>
                      <p className="font-medium text-sm sm:text-base truncate">{currentUser?.username || 'Yükleniyor...'}</p>
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-gray-500">Görünen Ad</p>
                      <p className="font-medium text-sm sm:text-base truncate">{currentUser?.displayName || 'Yükleniyor...'}</p>
                    </div>
                    <div className="pt-1 sm:pt-2">
                      <button className="text-xs sm:text-sm text-primary-600 hover:text-primary-800 font-medium">
                        Şifre Değiştir
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
