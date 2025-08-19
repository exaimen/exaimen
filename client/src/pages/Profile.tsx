import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppContext } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import ProfileHeader from "@/components/social/ProfileHeader";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Bookmark, Users, MoreVertical, Edit, Trash2, Bell, Globe, Settings } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { tr } from "date-fns/locale";
import { useEffect } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useWebSocket } from "@/context/WebSocketContext";
import { useQueryClient } from "@tanstack/react-query";

export default function Profile() {
  const { currentUser } = useAppContext();
  const { currentLanguage, t } = useLanguage();
  const [location] = useLocation();
  const webSocket = useWebSocket();
  const queryClientHook = useQueryClient();
  const [selectedSharedTopic, setSelectedSharedTopic] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<any>(null);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    imageUrl: ''
  });
  const [showNotifications, setShowNotifications] = useState(false);
  const [activeTab, setActiveTab] = useState('posts');
  const { toast } = useToast();
  const [, navigate] = useLocation();
  
  // URL'den user id parametresini al
  const urlParts = location.split('/');
  const userId = urlParts.length > 2 ? parseInt(urlParts[2]) : currentUser?.id;
  const isCurrentUser = userId === currentUser?.id;

  // Authentication check
  useEffect(() => {
    if (!currentUser) {
      console.log('🔒 PROFILE: Kullanıcı giriş yapmamış, login sayfasına yönlendiriliyor');
      navigate('/login');
      return;
    }
  }, [currentUser, navigate]);

  // Debug logging
  console.log('🔍 PROFILE DEBUG:', {
    location,
    urlParts,
    userId,
    currentUser: currentUser?.id,
    isCurrentUser
  });

  // Get user's liked topics
  const { data: likedTopics = [], error: likedTopicsError } = useQuery({
    queryKey: ['/api/user-likes', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return [];
      try {
        const response = await fetch(`/api/user-likes/${currentUser.id}`);
        if (!response.ok) {
          console.error('Liked topics fetch error:', response.status, response.statusText);
          return [];
        }
        return await response.json();
      } catch (error) {
        console.error('Liked topics fetch error:', error);
        return [];
      }
    },
    enabled: !!currentUser?.id && activeTab === 'likes'
  });

  // Get user's saved topics
  const { data: savedTopics = [], error: savedTopicsError } = useQuery({
    queryKey: ['/api/user-saves', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return [];
      try {
        const response = await fetch(`/api/user-saves/${currentUser.id}`);
        if (!response.ok) {
          console.error('Saved topics fetch error:', response.status, response.statusText);
          return [];
        }
        return await response.json();
      } catch (error) {
        console.error('Saved topics fetch error:', error);
        return [];
      }
    },
    enabled: !!currentUser?.id && activeTab === 'saves'
  });

  // Get user's notifications
  const { data: notifications = [], error: notificationsError } = useQuery({
    queryKey: ['/api/notifications', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return [];
      try {
        const response = await fetch(`/api/notifications/${currentUser.id}`);
        if (!response.ok) {
          console.error('Notifications fetch error:', response.status, response.statusText);
          return [];
        }
        return await response.json();
      } catch (error) {
        console.error('Notifications fetch error:', error);
        return [];
      }
    },
    enabled: !!currentUser?.id && showNotifications
  });

  // Count unread notifications
  const unreadCount = Array.isArray(notifications) && notifications.length > 0
    ? notifications.filter((n: any) => n && typeof n === 'object' && 'read' in n && !n.read).length 
    : 0;

  // Shared topics verilerini çek
  const { data: sharedTopics = [], isLoading: isLoadingSharedTopics, error: sharedTopicsError } = useQuery({
    queryKey: ['/api/shared-topics', userId],
    queryFn: async () => {
      try {
        const response = await fetch(`/api/shared-topics?userId=${userId}`);
        if (!response.ok) {
          console.error('Shared topics fetch error:', response.status, response.statusText);
          return [];
        }
        return response.json();
      } catch (error) {
        console.error('Shared topics fetch error:', error);
        return [];
      }
    },
    enabled: !!userId
  });

  // Debug: Shared topics loading state
  console.log('🔍 SHARED TOPICS DEBUG:', {
    userId,
    sharedTopics: sharedTopics?.length || 0,
    isLoadingSharedTopics
  });

  // Debug: Notifications state
  console.log('🔍 NOTIFICATIONS DEBUG:', {
    notifications,
    notificationsType: typeof notifications,
    isArray: Array.isArray(notifications),
    hasFilter: notifications?.filter,
    unreadCount
  });

  // WebSocket listener for like/save real-time updates
  useEffect(() => {
    if (!webSocket?.addListener || !webSocket?.removeListener) return;

    const handleLikeSaveUpdate = (data: any) => {
      console.log('🔄 PROFILE LIKE/SAVE REAL-TIME UPDATE:', data);
      
      // Invalidate shared topics to refetch like/save counts
      queryClientHook.invalidateQueries({ queryKey: ['/api/shared-topics', userId] });
      
      // Also invalidate status queries for immediate UI updates
      if (data.payload?.topicId) {
        queryClientHook.invalidateQueries({ 
          queryKey: [`/api/shared-topics/${data.payload.topicId}/status`] 
        });
      }
    };

    console.log('🔧 Profile: Adding like/save WebSocket listeners');
    webSocket.addListener('like_update', handleLikeSaveUpdate);
    webSocket.addListener('save_update', handleLikeSaveUpdate);

    return () => {
      console.log('🔧 Profile: Removing like/save WebSocket listeners');
      webSocket.removeListener('like_update', handleLikeSaveUpdate);
      webSocket.removeListener('save_update', handleLikeSaveUpdate);
    };
  }, [webSocket, queryClientHook, userId]);

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (topicId: number) => {
      const response = await fetch(`/api/shared-topics/${topicId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete topic');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shared-topics', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      toast({
        title: "Başarılı!",
        description: "Konu başarıyla silindi.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Hata",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: any }) => {
      const response = await fetch(`/api/shared-topics/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update topic');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/shared-topics', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      setIsEditModalOpen(false);
      toast({
        title: "Başarılı!",
        description: "Konu başarıyla güncellendi.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Hata",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleEdit = (topic: any) => {
    setEditingTopic(topic);
    setEditForm({
      title: topic.title,
      description: topic.description,
      imageUrl: topic.imageUrl || ''
    });
    setIsEditModalOpen(true);
  };

  const handleDelete = (topicId: number) => {
    if (confirm('Bu konuyu silmek istediğinizden emin misiniz?')) {
      deleteMutation.mutate(topicId);
    }
  };

  const handleUpdate = () => {
    if (!editingTopic) return;
    updateMutation.mutate({
      id: editingTopic.id,
      data: editForm
    });
  };
  
  // Dil çeviri fonksiyonu
  const getTranslation = (key: string) => {
    const translations: Record<string, Record<string, string>> = {
      tr: {
        sharedTopics: "Paylaşılan Konular",
        userTopics: "Kullanıcının Konuları",
        noTopicsShared: "Henüz konu paylaşmadınız. Konularınızı paylaşarak diğer kullanıcılarla öğrenme serüveninize ortak olun!",
        noUserTopics: "Bu kullanıcı henüz konu paylaşmamış."
      },
      en: {
        sharedTopics: "Shared Topics",
        userTopics: "User's Topics",
        noTopicsShared: "You haven't shared any topics yet. Share your topics to join your learning journey with other users!",
        noUserTopics: "This user hasn't shared any topics yet."
      },
      es: {
        sharedTopics: "Temas Compartidos",
        userTopics: "Temas del Usuario",
        noTopicsShared: "Aún no has compartido ningún tema. ¡Comparte tus temas para unirte a tu viaje de aprendizaje con otros usuarios!",
        noUserTopics: "Este usuario aún no ha compartido ningún tema."
      },
      ru: {
        sharedTopics: "Общие темы",
        userTopics: "Темы пользователя",
        noTopicsShared: "Вы еще не поделились ни одной темой. Поделитесь своими темами, чтобы присоединиться к своему учебному путешествию с другими пользователями!",
        noUserTopics: "Этот пользователь еще не поделился ни одной темой."
      },
      az: {
        sharedTopics: "Paylaşılan Mövzular",
        userTopics: "İstifadəçinin Mövzuları",
        noTopicsShared: "Hələ heç bir mövzu paylaşmamısınız. Digər istifadəçilərlə öyrənmə səyahətinizə qoşulmaq üçün mövzularınızı paylaşın!",
        noUserTopics: "Bu istifadəçi hələ heç bir mövzu paylaşmayıb."
      },
      ar: {
        sharedTopics: "المواضيع المشتركة",
        userTopics: "مواضيع المستخدم",
        noTopicsShared: "لم تشارك أي مواضيع بعد. شارك مواضيعك للانضمام إلى رحلة التعلم الخاصة بك مع المستخدمين الآخرين!",
        noUserTopics: "لم يشارك هذا المستخدم أي مواضيع بعد."
      },
      fa: {
        sharedTopics: "موضوعات اشتراکی",
        userTopics: "موضوعات کاربر",
        noTopicsShared: "هنوز هیچ موضوعی به اشتراک نگذاشته‌اید. موضوعات خود را به اشتراک بگذارید تا در سفر یادگیری خود با سایر کاربران شرکت کنید!",
        noUserTopics: "این کاربر هنوز هیچ موضوعی به اشتراک نگذاشته است."
      },
      zh: {
        sharedTopics: "共享主题",
        userTopics: "用户主题",
        noTopicsShared: "您还没有分享任何主题。分享您的主题，与其他用户一起加入您的学习之旅！",
        noUserTopics: "此用户尚未分享任何主题。"
      },
      ja: {
        sharedTopics: "共有トピック",
        userTopics: "ユーザーのトピック",
        noTopicsShared: "まだトピックを共有していません。他のユーザーと学習の旅に参加するために、あなたのトピックを共有してください！",
        noUserTopics: "このユーザーはまだトピックを共有していません。"
      },
      ko: {
        sharedTopics: "공유된 주제",
        userTopics: "사용자의 주제",
        noTopicsShared: "아직 주제를 공유하지 않았습니다. 다른 사용자들과 학습 여정에 참여하기 위해 주제를 공유하세요!",
        noUserTopics: "이 사용자는 아직 주제를 공유하지 않았습니다."
      }
    };
    
    return translations[currentLanguage.code]?.[key] || translations.tr[key] || key;
  };

  return (
    <div className="animate-fadeIn px-2 sm:px-4 md:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Debug info */}
      <div className="bg-yellow-100 border border-yellow-300 p-2 mb-4 rounded text-xs">
        <strong>DEBUG:</strong> userId: {userId}, currentUser: {currentUser?.id}, isCurrentUser: {isCurrentUser ? 'true' : 'false'}
      </div>
      
      {/* Error display */}
      {(sharedTopicsError || notificationsError || likedTopicsError || savedTopicsError) && (
        <div className="bg-red-100 border border-red-300 p-3 mb-4 rounded text-sm">
          <strong className="text-red-800">API Hataları:</strong>
          <ul className="mt-2 text-red-700">
            {sharedTopicsError && <li>Paylaşılan konular yüklenemedi</li>}
            {notificationsError && <li>Bildirimler yüklenemedi</li>}
            {likedTopicsError && <li>Beğenilen konular yüklenemedi</li>}
            {savedTopicsError && <li>Kaydedilen konular yüklenemedi</li>}
          </ul>
        </div>
      )}
      
      {/* Loading state */}
      {!userId && !currentUser?.id ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Profil yükleniyor...</p>
        </div>
      ) : (
        <>
          {/* Profil başlık kısmı */}
          <ProfileHeader userId={userId || currentUser?.id || 0} isCurrentUser={isCurrentUser} />
          
          {/* Konular Başlığı */}
          <div className="mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-center">{getTranslation('sharedTopics')}</h2>
          </div>
          
          {/* Konular Bölümü */}
          <Card className="shadow-sm">
            <CardContent className="p-6">
              {isLoadingSharedTopics ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </div>
              ) : sharedTopics.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {sharedTopics.map((sharedTopic: any) => (
                    <div
                      key={sharedTopic.id}
                      className="relative bg-white rounded-lg border border-gray-200 overflow-hidden min-h-[160px] flex flex-col shadow-sm hover:shadow-md transition-shadow"
                    >
                      {/* Cover image with topic color background */}
                      <div 
                        className="h-24 relative flex items-center justify-center cursor-pointer"
                        style={{ 
                          background: sharedTopic.imageUrl 
                            ? `url(${sharedTopic.imageUrl}) center/cover` 
                            : `linear-gradient(135deg, ${sharedTopic.topicColor || '#3B82F6'} 0%, ${sharedTopic.topicColor || '#1D4ED8'} 100%)`
                        }}
                        onClick={() => {
                          setSelectedSharedTopic(sharedTopic);
                          setIsDetailModalOpen(true);
                        }}
                      >
                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                          <h3 className="text-white font-semibold text-center px-2">
                            {sharedTopic.topicName}
                          </h3>
                        </div>
                      </div>
                      
                      {/* Content */}
                      <div className="p-3 flex-1 flex flex-col">
                        <h4 className="font-medium text-gray-900 mb-2 line-clamp-2">
                          {sharedTopic.title}
                        </h4>
                        <p className="text-sm text-gray-600 line-clamp-2 flex-1">
                          {sharedTopic.description}
                        </p>
                      </div>
                      
                      {/* Footer */}
                      <div className="px-3 pb-3 flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm text-gray-500 whitespace-nowrap">
                          <span className="flex items-center gap-1">
                            <Heart className="w-4 h-4" />
                            <span>{sharedTopic.likeCount || 0}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                            <span>{sharedTopic.studyCount || 0}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <Bookmark className="w-4 h-4" />
                            <span>{sharedTopic.saveCount || 0}</span>
                          </span>
                        </div>
                        
                        {isCurrentUser && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(sharedTopic)}>
                                <Edit className="mr-2 h-4 w-4" />
                                <Trash2 className="mr-2 h-4 w-4" />
                                Sil
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-gray-500 mb-4">
                    <Bookmark className="h-12 w-12 mx-auto text-gray-300" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {isCurrentUser ? getTranslation('noTopicsShared') : getTranslation('noUserTopics')}
                  </h3>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          {selectedSharedTopic && (
            <>
              {/* Header with cover image */}
              <div className="relative h-48 rounded-t-lg overflow-hidden">
                <div 
                  className="w-full h-full relative"
                  style={{ 
                    background: selectedSharedTopic.imageUrl 
                      ? `url(${selectedSharedTopic.imageUrl}) center/cover` 
                      : `linear-gradient(135deg, ${selectedSharedTopic.topicColor || '#3B82F6'} 0%, ${selectedSharedTopic.topicColor || '#1D4ED8'} 100%)`
                  }}
                >
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <div className="text-center text-white">
                      <h2 className="text-2xl font-bold mb-2">{selectedSharedTopic.title}</h2>
                      <p className="text-lg opacity-90">{selectedSharedTopic.topicName}</p>
                    </div>
                  </div>
                </div>

                {/* Interaction buttons (match Explore modal style: like, study, save counts) */}
                <div className="flex items-center space-x-6 px-6 pb-4">
                  <div className="flex items-center space-x-1 text-white/90">
                    <Heart className="w-4 h-4" />
                    <span className="text-sm">{selectedSharedTopic.likeCount || 0}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-white/90">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    <span className="text-sm">{selectedSharedTopic.studyCount || 0}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-white/90">
                    <Bookmark className="w-4 h-4" />
                    <span className="text-sm">{selectedSharedTopic.saveCount || 0}</span>
                  </div>
                </div>
              </div>
              
              {/* White content area */}
              <div className="p-6 bg-white">
                {/* Description */}
                <div className="mb-6">
                  <p className="text-gray-700 leading-relaxed">
                    {selectedSharedTopic.description}
                  </p>
                </div>
                
                {/* Action buttons */}
                <div className="flex space-x-3">
                  <Button
                    className="flex-1"
                    onClick={() => {
                      console.log('Start studying topic:', selectedSharedTopic.topicId);
                      setIsDetailModalOpen(false);
                    }}
                  >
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

      {/* Edit Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Konuyu Düzenle</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Konu Adı</label>
              <Input
                value={editForm.title}
                onChange={(e) => setEditForm(prev => ({...prev, title: e.target.value}))}
                placeholder="Konu adını girin"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Açıklama</label>
              <Textarea
                value={editForm.description}
                onChange={(e) => setEditForm(prev => ({...prev, description: e.target.value}))}
                placeholder="Açıklama girin"
                rows={3}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Kapak Fotoğrafı URL</label>
              <Input
                value={editForm.imageUrl}
                onChange={(e) => setEditForm(prev => ({...prev, imageUrl: e.target.value}))}
                placeholder="Fotoğraf URL'si (opsiyonel)"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleUpdate} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Güncelleniyor...' : 'Güncelle'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}