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
    <div className="animate-fadeIn">
      {/* Profil başlık kısmı */}
      <ProfileHeader userId={userId} isCurrentUser={isCurrentUser} />
      
      {/* Sekmeler */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList className="grid grid-cols-3 w-full sm:w-auto">
          <TabsTrigger value="posts" className="px-2 sm:px-4">Paylaşımlar</TabsTrigger>
          <TabsTrigger value="topics" className="px-2 sm:px-4">Konular</TabsTrigger>
          <TabsTrigger value="stats" className="px-2 sm:px-4">İstatistikler</TabsTrigger>
        </TabsList>
        
        {/* Paylaşımlar Sekmesi */}
        <TabsContent value="posts" className="mt-6">
          {/* Post oluşturma alanı (sadece kendi profilinde göster) */}
          {isCurrentUser && <PostCreate />}
          
          {/* Paylaşımlar listesi */}
          <div className="space-y-6">
            {isLoadingPosts ? (
              <p className="text-center py-8 text-gray-500">Paylaşımlar yükleniyor...</p>
            ) : posts.length > 0 ? (
              (posts as Post[]).map((post) => (
                <PostCard key={post.id} post={post} />
              ))
            ) : (
              <p className="text-center py-8 text-gray-500">
                {isCurrentUser 
                  ? "Henüz paylaşım yapmadınız. İlk paylaşımınızı oluşturun!"
                  : "Bu kullanıcı henüz paylaşım yapmamış."}
              </p>
            )}
          </div>
        </TabsContent>
        
        {/* Konular Sekmesi */}
        <TabsContent value="topics" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Paylaşılan Konular</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500">
                {isCurrentUser 
                  ? "Henüz konu paylaşmadınız. Konularınızı paylaşarak diğer kullanıcılarla öğrenme serüveninize ortak olun!"
                  : "Bu kullanıcı henüz konu paylaşmamış."}
              </p>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* İstatistikler Sekmesi */}
        <TabsContent value="stats" className="mt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">Toplam Çalışma Süresi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatStudyTime(totalStudyTime)}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">Odak Seansları</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{focusSessions.length}</div>
              </CardContent>
            </Card>
            
            <Card className="sm:col-span-2 md:col-span-1">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">Oluşturulan Kartlar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12</div>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Son Aktivite</CardTitle>
              </CardHeader>
              <CardContent>
                {(focusSessions as FocusSession[]).length > 0 ? (
                  <div className="space-y-4">
                    {(focusSessions as FocusSession[]).slice(0, 5).map((session, index) => (
                      <div key={index} className="flex justify-between border-b border-gray-100 pb-2 last:border-0">
                        <div>
                          <p className="font-medium">Odak Seansı</p>
                          <p className="text-sm text-gray-500">
                            {new Date(session.completedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-secondary-600">{session.duration} dk</p>
                          <p className="text-sm text-gray-500">
                            {(session.flashcardIds as number[]).length} kart
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">Henüz kaydedilmiş aktivite yok.</p>
                )}
              </CardContent>
            </Card>
            
            {isCurrentUser && (
              <Card>
                <CardHeader>
                  <CardTitle>Hesap Ayarları</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Kullanıcı Adı</p>
                      <p className="font-medium">{currentUser?.username || 'Yükleniyor...'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Görünen Ad</p>
                      <p className="font-medium">{currentUser?.displayName || 'Yükleniyor...'}</p>
                    </div>
                    <div className="pt-2">
                      <button className="text-sm text-primary-600 hover:text-primary-800 font-medium">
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
