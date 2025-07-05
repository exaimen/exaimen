import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAppContext } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { useWebSocket } from "@/context/WebSocketContext";
import { 
  Loader2, 
  UserCheck, 
  UserPlus, 
  Menu, 
  Globe, 
  Settings, 
  LogOut, 
  Heart, 
  Bookmark,
  User,
  Languages,
  Trash2,
  ChevronRight,
  Building,
  Bell,
  X
} from "lucide-react";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal
} from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Link, useLocation } from "wouter";

interface ProfileHeaderProps {
  userId: number;
  isCurrentUser?: boolean;
}

export default function ProfileHeader({ userId, isCurrentUser = false }: ProfileHeaderProps) {
  const { toast } = useToast();
  const { currentUser } = useAppContext();
  const { currentLanguage, t } = useLanguage();
  const [, navigate] = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const { addListener, removeListener } = useWebSocket();
  const queryClient = useQueryClient();
  

  

  
  // Dil seçenekleri - LanguageContext'ten import etmek daha iyi
  const availableLanguages = [
    { code: "tr", name: "Türkçe", flag: "🇹🇷" },
    { code: "en", name: "English", flag: "🇬🇧" },
    { code: "es", name: "Español", flag: "🇪🇸" },
    { code: "ru", name: "Русский", flag: "🇷🇺" },
    { code: "az", name: "Azərbaycan", flag: "🇦🇿" },
    { code: "ar", name: "العربية", flag: "🇸🇦" },
    { code: "fa", name: "فارسی", flag: "🇮🇷" },
    { code: "zh", name: "中文", flag: "🇨🇳" },
    { code: "ja", name: "日本語", flag: "🇯🇵" },
    { code: "ko", name: "한국어", flag: "🇰🇷" }
  ];
  
  // Kullanıcının seçtiği ülkeleri getir
  const { data: userCountries = [], isLoading: isLoadingUserCountries } = useQuery({
    queryKey: [`/api/user-countries/${userId}`],
    enabled: !!userId,
  });
  
  // Fetch user data
  const { data: user, isLoading: isLoadingUser } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
  });
  
  // Fetch followers count
  const { data: followers = [], isLoading: isLoadingFollowers } = useQuery({
    queryKey: [`/api/followers/${userId}`],
    enabled: !!userId,
    staleTime: 0, // Always refetch
    gcTime: 0, // Don't cache
  });
  
  // Fetch following count
  const { data: following = [], isLoading: isLoadingFollowing } = useQuery({
    queryKey: [`/api/following/${userId}`],
    enabled: !!userId,
  });
  
  // Check if current user is following this profile
  const { data: followStatus, isLoading: isCheckingFollow } = useQuery({
    queryKey: [`/api/is-following/${userId}`, currentUser?.id],
    queryFn: async () => {
      const response = await fetch(`/api/is-following/${userId}?userId=${currentUser?.id}`);
      if (!response.ok) throw new Error('Failed to check follow status');
      return response.json();
    },
    enabled: !!userId && !!currentUser && !isCurrentUser,
    staleTime: 0, // Always refetch
    gcTime: 0, // Don't cache
  });

  // Fetch shared topics count
  const { data: sharedTopics = [] } = useQuery({
    queryKey: [`/api/shared-topics`, userId],
    queryFn: async () => {
      const response = await fetch(`/api/shared-topics?userId=${userId}`);
      if (!response.ok) throw new Error('Failed to fetch shared topics');
      return response.json();
    },
    enabled: !!userId
  });
  
  // Follow/Unfollow toggle mutation - tek endpoint kullanır
  const followMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("Oturum açmanız gerekiyor");
      
      const response = await apiRequest("POST", "/api/follow", {
        followerId: currentUser.id,
        followedId: userId
      });
      
      return await response.json();
    },
    onSuccess: async (data) => {
      // Her zaman fresh data için invalidate et
      await queryClient.invalidateQueries({ queryKey: [`/api/is-following/${userId}`] });
      await queryClient.invalidateQueries({ queryKey: [`/api/followers/${userId}`] });
      await queryClient.invalidateQueries({ queryKey: [`/api/following/${currentUser?.id}`] });
      
      // Anında refetch
      await queryClient.refetchQueries({ queryKey: [`/api/is-following/${userId}`] });
      await queryClient.refetchQueries({ queryKey: [`/api/followers/${userId}`] });
      
      const action = data.following ? "takip etmeye başladınız" : "takip etmeyi bıraktınız";
      toast({
        title: "Başarılı!",
        description: `${user?.displayName || user?.username} kullanıcısını ${action}.`,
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

  // Get user's notifications - only for current user
  const { data: notifications = [], refetch: refetchNotifications } = useQuery({
    queryKey: ['/api/notifications', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return [];
      const response = await fetch(`/api/notifications/${currentUser.id}`);
      return await response.json();
    },
    enabled: !!currentUser?.id && isCurrentUser,
    refetchInterval: 5000, // Refetch every 5 seconds for real-time updates
  });

  // Listen for real-time notification events
  useEffect(() => {
    if (!isCurrentUser || !currentUser?.id || !addListener || !removeListener) return;

    const handleNotificationReceived = (data: any) => {
      console.log('📢 REAL-TIME NOTIFICATION RECEIVED:', data);
      // Check if this notification is for the current user
      if (data.payload?.userId === currentUser.id) {
        console.log('✅ Notification is for current user, invalidating cache...');
        // Invalidate notifications cache to refetch
        queryClient.invalidateQueries({ 
          queryKey: ['/api/notifications', currentUser.id] 
        });
        // Also trigger immediate refetch
        refetchNotifications();
      } else {
        console.log('❌ Notification not for current user:', data.payload?.userId, 'vs', currentUser.id);
      }
    };

    console.log('🔧 ProfileHeader: Adding WebSocket listener for notification_received');
    addListener('notification_received', handleNotificationReceived);

    return () => {
      console.log('🔧 ProfileHeader: Removing WebSocket listener');
      removeListener('notification_received', handleNotificationReceived);
    };
  }, [isCurrentUser, currentUser?.id, addListener, removeListener]);

  // Listen for follow notifications to update follower count
  useEffect(() => {
    if (!addListener || !removeListener || !currentUser) return;

    const handleFollowNotification = (data: any) => {
      console.log('👥 FOLLOW NOTIFICATION RECEIVED:', data);
      
      // Check if this is a follow notification for the profile being viewed
      if (data.payload?.notification?.type === 'follow' && 
          data.payload?.userId === userId) {
        console.log('✅ Follow notification for this profile, updating follower count...');
        
        // Invalidate and refetch follower data immediately
        queryClient.invalidateQueries({ queryKey: [`/api/followers/${userId}`] });
        queryClient.refetchQueries({ queryKey: [`/api/followers/${userId}`] });
      }
    };

    console.log('🔧 ProfileHeader: Adding follow notification listener for userId:', userId);
    addListener('notification_received', handleFollowNotification);

    return () => {
      console.log('🔧 ProfileHeader: Removing follow notification listener');
      removeListener('notification_received', handleFollowNotification);
    };
  }, [userId, addListener, removeListener, queryClient]);

  // Count unread notifications
  const unreadCount = Array.isArray(notifications) 
    ? notifications.filter((n: any) => !n.read).length 
    : 0;
    
  // Mark notification as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: number) => {
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to mark as read');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/notifications/${currentUser?.id}`] });
    },
  });
  
  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      // Önce localStorage'ı temizle
      localStorage.clear();
      console.log("ProfileHeader: localStorage tamamen temizlendi");
      
      // Tüm çerezleri temizle
      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
      console.log("ProfileHeader: Tüm çerezler temizlendi");
      
      // Sunucuya çıkış isteği gönder
      const response = await apiRequest("POST", "/api/logout", {});
      return await response.json();
    },
    onSuccess: (data) => {
      // Tüm önbelleği temizle
      queryClient.clear();
      console.log("ProfileHeader: Query önbelleği temizlendi");
      
      // Sunucudan gelen URL varsa kullan, yoksa ana sayfaya yönlendir
      const redirectUrl = data?.redirectUrl || "/";
      console.log(`ProfileHeader: Şu sayfaya yönlendiriliyorsunuz: ${redirectUrl}`);
      
      toast({
        title: "Başarılı!",
        description: "Başarıyla çıkış yaptınız.",
        duration: 2000,
      });
      
      // Ana sayfaya yönlendir (kullanıcı isteğine göre)
      console.log("Çıkış sonrası yeni yönlendirme: Ana Sayfa (/)");
      
      // Sayfayı tamamen yeniden yükle ve ana sayfaya yönlendir
      window.location.href = "/";
    },
    onError: (error: Error) => {
      toast({
        title: "Çıkış yapılırken hata oluştu",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Hesap silme mutation
  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("Oturum açmanız gerekiyor");
      
      // Önce localStorage'dan verileri temizle
      localStorage.clear();
      console.log("Hesap silme: localStorage tamamen temizlendi");
      
      // Tüm çerezleri temizle
      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
      console.log("Hesap silme: Tüm çerezler temizlendi");
      
      const response = await apiRequest("DELETE", `/api/users/${currentUser.id}`, {});
      return await response.json();
    },
    onSuccess: (data) => {
      // Tüm verileri sıfırla
      queryClient.clear();
      
      toast({
        title: "Hesabınız silindi",
        description: "Hesabınız başarıyla silindi.",
      });
      
      // Kullanıcıyı ana sayfaya yönlendir (kullanıcı isteğine göre)
      console.log("Hesap silme sonrası yönlendirme: /");
      window.location.href = "/";
    },
    onError: (error: Error) => {
      toast({
        title: "Hesap silinirken hata oluştu",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Dil değiştirme fonksiyonu - sadece bir kez tanımla
  const { setLanguage } = useLanguage();
  
  const handleLanguageChange = (langCode: string) => {
    setLanguage(langCode);
    toast({
      title: "Dil değiştirildi",
      description: `Dil ${langCode} olarak değiştirildi.`,
    });
  };
  
  const isLoading = isLoadingUser || isLoadingFollowers || isLoadingFollowing || isCheckingFollow;
  
  // Optimistic follow status - cache'den direk oku
  const isFollowing = followStatus?.isFollowing;
  
  const handleFollowAction = () => {
    // Anında cache güncelle (optimistic update)
    const currentStatus = followStatus?.isFollowing;
    queryClient.setQueryData([`/api/is-following/${userId}`, currentUser?.id], { isFollowing: !currentStatus });
    
    // Mutation başlat
    followMutation.mutate();
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="w-full bg-white rounded-lg shadow-sm p-3 sm:p-4 md:p-6 mb-4 sm:mb-6">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 sm:gap-4 md:gap-6">
        <div className="relative flex-shrink-0">
          <Avatar className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 border-2 border-primary/20">
            <AvatarImage src={user?.avatarUrl || ""} alt={user?.displayName || user?.username} />
            <AvatarFallback className="text-sm sm:text-lg md:text-xl">
              {user?.displayName?.[0] || user?.username?.[0] || "U"}
            </AvatarFallback>
          </Avatar>
          
          {/* Notification button - positioned to the right side of avatar for current user */}
          {isCurrentUser && (
            <div className="absolute top-0 -right-16">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowNotifications(!showNotifications)}
                className="h-8 px-3 rounded-full bg-white shadow-md hover:shadow-lg border-2 flex items-center gap-1"
              >
                <Bell className="h-4 w-4" />
                <span className="text-xs font-medium">Bildirim</span>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Button>
            </div>
          )}
        </div>
        
        {/* Notifications Panel - positioned below avatar for current user */}
        {isCurrentUser && showNotifications && (
          <div className="absolute top-full left-0 mt-2 w-full max-w-md bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-50">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900">Bildirimler</h3>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowNotifications(false)}
                className="h-6 w-6 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="max-h-64 overflow-y-auto space-y-2">
              {notifications.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">Henüz bildiriminiz yok</p>
              ) : (
                notifications.slice(0, 10).map((notification: any) => (
                  <div 
                    key={notification.id}
                    className={`p-3 rounded-lg border ${notification.read ? 'bg-gray-50' : 'bg-blue-50 border-blue-200'} hover:bg-gray-100 transition-colors cursor-pointer`}
                    onClick={() => {
                      if (!notification.read) {
                        markAsReadMutation.mutate(notification.id);
                      }
                    }}
                  >
                    <div className="flex items-start gap-2">
                      <div className="flex-shrink-0">
                        {notification.type === 'like' && <Heart className="h-4 w-4 text-red-500 mt-0.5" />}
                        {notification.type === 'save' && <Bookmark className="h-4 w-4 text-blue-500 mt-0.5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 break-words">{notification.message}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(notification.createdAt).toLocaleDateString('tr-TR', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2"></div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
            
            {notifications.length > 10 && (
              <div className="pt-2 border-t border-gray-200 mt-3">
                <p className="text-xs text-gray-500 text-center">
                  {notifications.length - 10} daha bildirim var
                </p>
              </div>
            )}
          </div>
        )}
        
        <div className="flex-1 text-center sm:text-left min-w-0">
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold truncate">{user?.displayName || user?.username}</h1>
          {user?.displayName && user?.username && (
            <p className="text-gray-500 text-sm sm:text-base truncate">@{user.username}</p>
          )}
          
          <div className="flex flex-wrap justify-center sm:justify-start gap-3 sm:gap-4 md:gap-6 mt-2 sm:mt-4">
            <div className="text-center sm:text-left">
              <span className="font-semibold text-sm sm:text-base">{(followers as any[]).length}</span>{" "}
              <span className="text-gray-500 text-xs sm:text-sm">{t('profile.followers')}</span>
            </div>
            <div className="text-center sm:text-left">
              <span className="font-semibold text-sm sm:text-base">{(following as any[]).length}</span>{" "}
              <span className="text-gray-500 text-xs sm:text-sm">{t('profile.following')}</span>
            </div>
            <div className="text-center sm:text-left">
              <span className="font-semibold text-sm sm:text-base">{sharedTopics.length}</span>{" "}
              <span className="text-gray-500 text-xs sm:text-sm">Gönderi</span>
            </div>
          </div>
          
          {/* Seçilmiş ülkeler gösterimi */}
          {userCountries.length > 0 && (
            <div className="flex flex-wrap gap-1 sm:gap-2 mt-2 sm:mt-4 justify-center sm:justify-start">
              {userCountries.map((country: any) => (
                <div key={country.countryId} className="flex items-center gap-1 bg-secondary/20 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm">
                  <span className="text-xs sm:text-sm">{country.flagUrl}</span> 
                  <span className="truncate max-w-20 sm:max-w-none">{country.name}</span>
                  {country.isPrimary && (
                    <span className="ml-1 bg-primary/20 text-primary text-xs px-1 sm:px-1.5 py-0.5 rounded-full">Ana</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="w-full sm:w-auto flex flex-col sm:flex-row gap-2 sm:gap-2 md:gap-2 mt-2 sm:mt-0">
          {!isCurrentUser ? (
            <>
              <Button
                onClick={handleFollowAction}
                variant={isFollowing ? "outline" : "default"}
                disabled={followMutation.isPending}
                className="flex-1 sm:flex-none text-sm sm:text-base px-3 sm:px-4 py-2"
                size="sm"
              >
                {followMutation.isPending ? (
                  <Loader2 className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                ) : isFollowing ? (
                  <UserCheck className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                ) : (
                  <UserPlus className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                )}
                <span className="truncate">{isFollowing ? t('profile.following.button') : t('profile.follow')}</span>
              </Button>
              
              <Button 
                variant="outline" 
                onClick={() => navigate(`/city?userId=${userId}`)}
                className="flex-1 sm:flex-none text-sm sm:text-base px-3 sm:px-4 py-2"
                size="sm"
              >
                <Building className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                <span className="truncate">Şehri Ziyaret Et</span>
              </Button>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="px-3 py-2">
                  <Menu className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">{t('profile.settings')}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>{t('profile.settings')}</DropdownMenuLabel>
                
                <DropdownMenuSeparator />
                
                <DropdownMenuItem asChild>
                  <Link to="/settings/profile" className="w-full flex items-center cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profil Düzenle</span>
                  </Link>
                </DropdownMenuItem>
                
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <Languages className="mr-2 h-4 w-4" />
                    <span>{t('profile.language')}</span>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent className="max-h-80 overflow-y-auto">
                      {availableLanguages.map((lang) => (
                        <DropdownMenuItem key={lang.code} onClick={() => handleLanguageChange(lang.code)}>
                          <span className="mr-2">{lang.flag}</span>
                          <span>{lang.name}</span>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
                
                <DropdownMenuItem asChild>
                  <Link to="/settings/countries" className="w-full flex items-center cursor-pointer">
                    <Globe className="mr-2 h-4 w-4" />
                    <span>Ülke Ayarları</span>
                  </Link>
                </DropdownMenuItem>
                
                <DropdownMenuItem asChild>
                  <Link to="/liked" className="w-full flex items-center cursor-pointer">
                    <Heart className="mr-2 h-4 w-4" />
                    <span>Beğendiklerim</span>
                  </Link>
                </DropdownMenuItem>
                
                <DropdownMenuItem asChild>
                  <Link to="/saved" className="w-full flex items-center cursor-pointer">
                    <Bookmark className="mr-2 h-4 w-4" />
                    <span>Kaydedilenler</span>
                  </Link>
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                
                <DropdownMenuItem className="text-red-500" onClick={() => logoutMutation.mutate()}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Çıkış Yap</span>
                </DropdownMenuItem>
                
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <DropdownMenuItem className="text-red-600" onSelect={(e) => e.preventDefault()}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      <span>Hesabı Sil</span>
                    </DropdownMenuItem>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Hesabınızı silmek istediğinize emin misiniz?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Bu işlem geri alınamaz. Hesabınız ve tüm verileriniz kalıcı olarak silinecektir.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>İptal</AlertDialogCancel>
                      <AlertDialogAction 
                        className="bg-red-600 hover:bg-red-700" 
                        onClick={() => deleteAccountMutation.mutate()}
                      >
                        {deleteAccountMutation.isPending ? 
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 
                          "Hesabı Sil"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
      
      {/* Notifications Modal */}
      {showNotifications && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowNotifications(false)}>
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-lg font-semibold">Bildirimler</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowNotifications(false)}
                className="hover:bg-gray-100 rounded-full p-2"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="overflow-y-auto max-h-96">
              {notifications.length === 0 ? (
                <div className="text-center py-8">
                  <Bell className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Henüz bildirim yok</p>
                  <p className="text-sm text-gray-400 mt-1">Yeni bildirimler burada görünecek</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {notifications.map((notification: any) => (
                    <div
                      key={notification.id}
                      className={`p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer ${
                        !notification.read ? 'bg-blue-50/50' : ''
                      }`}
                      onClick={() => {
                        // Mark as read when clicked
                        if (!notification.read) {
                          markAsReadMutation.mutate(notification.id);
                        }
                      }}
                    >
                      <div className="flex items-start space-x-3">
                        <img
                          src={notification.fromUser?.avatarUrl || '/default-avatar.png'}
                          alt={notification.fromUser?.displayName}
                          className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">
                            <span className="font-medium text-gray-900">
                              {notification.fromUser?.displayName || notification.fromUser?.username}
                            </span>{' '}
                            <span className="text-gray-700">{notification.message}</span>
                          </p>
                          <div className="flex items-center justify-between mt-1">
                            <p className="text-xs text-gray-500">
                              {new Date(notification.createdAt).toLocaleDateString('tr-TR', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}