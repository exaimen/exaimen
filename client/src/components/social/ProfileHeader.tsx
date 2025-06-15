import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAppContext } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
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
  Building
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
  const { language } = useLanguage();
  const [, navigate] = useLocation();
  
  // Dil çeviri fonksiyonu
  const getTranslation = (key: string) => {
    const translations: Record<string, Record<string, string>> = {
      tr: {
        followers: "Takipçi",
        following: "Takip Edilen", 
        posts: "Gönderiler",
        primary: "Ana",
        follow: "Takip Et",
        following_user: "Takip Ediliyor",
        visit_city: "Şehri Ziyaret Et",
        menu: "Menü",
        user_settings: "Kullanıcı Ayarları",
        edit_profile: "Profil Düzenle",
        change_language: "Dil Değiştir",
        country_settings: "Ülke Ayarları",
        liked_posts: "Beğendiklerim",
        saved_posts: "Kaydedilenler",
        logout: "Çıkış Yap",
        delete_account: "Hesabı Sil"
      },
      en: {
        followers: "Followers",
        following: "Following",
        posts: "Posts", 
        primary: "Primary",
        follow: "Follow",
        following_user: "Following",
        visit_city: "Visit City",
        menu: "Menu",
        user_settings: "User Settings",
        edit_profile: "Edit Profile",
        change_language: "Change Language",
        country_settings: "Country Settings",
        liked_posts: "Liked Posts",
        saved_posts: "Saved Posts",
        logout: "Logout",
        delete_account: "Delete Account"
      },
      es: {
        followers: "Seguidores",
        following: "Siguiendo",
        posts: "Publicaciones",
        primary: "Principal",
        follow: "Seguir",
        following_user: "Siguiendo",
        visit_city: "Visitar Ciudad",
        menu: "Menú",
        user_settings: "Configuración de Usuario",
        edit_profile: "Editar Perfil",
        change_language: "Cambiar Idioma",
        country_settings: "Configuración de País",
        liked_posts: "Publicaciones Gustadas",
        saved_posts: "Publicaciones Guardadas",
        logout: "Cerrar Sesión",
        delete_account: "Eliminar Cuenta"
      },
      ru: {
        followers: "Подписчики",
        following: "Подписки",
        posts: "Посты",
        primary: "Основной",
        follow: "Подписаться",
        following_user: "Подписан",
        visit_city: "Посетить Город",
        menu: "Меню",
        user_settings: "Настройки Пользователя",
        edit_profile: "Редактировать Профиль",
        change_language: "Изменить Язык",
        country_settings: "Настройки Страны",
        liked_posts: "Понравившиеся",
        saved_posts: "Сохраненные",
        logout: "Выйти",
        delete_account: "Удалить Аккаунт"
      },
      az: {
        followers: "İzləyicilər",
        following: "İzlənilənlər",
        posts: "Paylaşımlar",
        primary: "Əsas",
        follow: "İzlə",
        following_user: "İzlənilir",
        visit_city: "Şəhəri Ziyarət Et",
        menu: "Menyu",
        user_settings: "İstifadəçi Ayarları",
        edit_profile: "Profili Redaktə Et",
        change_language: "Dili Dəyiş",
        country_settings: "Ölkə Ayarları",
        liked_posts: "Bəyənilənlər",
        saved_posts: "Saxlanılanlar",
        logout: "Çıxış",
        delete_account: "Hesabı Sil"
      },
      ar: {
        followers: "المتابعون",
        following: "يتابع",
        posts: "المنشورات",
        primary: "أساسي",
        follow: "متابعة",
        following_user: "يتابع",
        visit_city: "زيارة المدينة",
        menu: "القائمة",
        user_settings: "إعدادات المستخدم",
        edit_profile: "تعديل الملف الشخصي",
        change_language: "تغيير اللغة",
        country_settings: "إعدادات البلد",
        liked_posts: "المنشورات المُعجب بها",
        saved_posts: "المنشورات المحفوظة",
        logout: "تسجيل الخروج",
        delete_account: "حذف الحساب"
      },
      fa: {
        followers: "دنبال‌کنندگان",
        following: "دنبال‌شده",
        posts: "پست‌ها",
        primary: "اصلی",
        follow: "دنبال کردن",
        following_user: "دنبال می‌کند",
        visit_city: "بازدید از شهر",
        menu: "منو",
        user_settings: "تنظیمات کاربر",
        edit_profile: "ویرایش پروفایل",
        change_language: "تغییر زبان",
        country_settings: "تنظیمات کشور",
        liked_posts: "پست‌های پسندیده",
        saved_posts: "پست‌های ذخیره‌شده",
        logout: "خروج",
        delete_account: "حذف حساب"
      },
      zh: {
        followers: "关注者",
        following: "正在关注",
        posts: "帖子",
        primary: "主要",
        follow: "关注",
        following_user: "正在关注",
        visit_city: "访问城市",
        menu: "菜单",
        user_settings: "用户设置",
        edit_profile: "编辑资料",
        change_language: "更改语言",
        country_settings: "国家设置",
        liked_posts: "喜欢的帖子",
        saved_posts: "保存的帖子",
        logout: "退出",
        delete_account: "删除账户"
      },
      ja: {
        followers: "フォロワー",
        following: "フォロー中",
        posts: "投稿",
        primary: "プライマリ",
        follow: "フォロー",
        following_user: "フォロー中",
        visit_city: "都市を訪問",
        menu: "メニュー",
        user_settings: "ユーザー設定",
        edit_profile: "プロフィール編集",
        change_language: "言語変更",
        country_settings: "国の設定",
        liked_posts: "いいねした投稿",
        saved_posts: "保存した投稿",
        logout: "ログアウト",
        delete_account: "アカウント削除"
      },
      ko: {
        followers: "팔로워",
        following: "팔로잉",
        posts: "게시물",
        primary: "기본",
        follow: "팔로우",
        following_user: "팔로우 중",
        visit_city: "도시 방문",
        menu: "메뉴",
        user_settings: "사용자 설정",
        edit_profile: "프로필 편집",
        change_language: "언어 변경",
        country_settings: "국가 설정",
        liked_posts: "좋아요한 게시물",
        saved_posts: "저장된 게시물",
        logout: "로그아웃",
        delete_account: "계정 삭제"
      }
    };
    
    return translations[language]?.[key] || translations.tr[key] || key;
  };
  
  // Dil seçenekleri
  const languages = [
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
  });
  
  // Fetch following count
  const { data: following = [], isLoading: isLoadingFollowing } = useQuery({
    queryKey: [`/api/following/${userId}`],
    enabled: !!userId,
  });
  
  // Check if current user is following this profile
  const { data: followStatus, isLoading: isCheckingFollow } = useQuery({
    queryKey: [`/api/is-following/${userId}`],
    enabled: !!userId && !!currentUser && !isCurrentUser,
  });
  
  // Follow user mutation
  const followMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("Oturum açmanız gerekiyor");
      
      const response = await apiRequest("POST", "/api/follow", {
        followerId: currentUser.id,
        followedId: userId
      });
      
      return await response.json();
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: [`/api/followers/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/is-following/${userId}`] });
      
      toast({
        title: "Başarılı!",
        description: `${user?.displayName || user?.username} kullanıcısını takip etmeye başladınız.`,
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
  
  // Unfollow user mutation
  const unfollowMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("Oturum açmanız gerekiyor");
      
      const response = await apiRequest("DELETE", `/api/unfollow/${userId}`, {});
      
      return await response.json();
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: [`/api/followers/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/is-following/${userId}`] });
      
      toast({
        title: "Başarılı!",
        description: `${user?.displayName || user?.username} kullanıcısını takip etmeyi bıraktınız.`,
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
  
  // Dil değiştirme fonksiyonu için LanguageContext'i kullanalım
  const { setLanguage } = useLanguage();
  
  const handleLanguageChange = (langCode: string) => {
    // Dil değişimini LanguageContext üzerinden yapıyoruz
    setLanguage(langCode);
    
    toast({
      title: "Dil değiştirildi",
      description: `Dil ${langCode} olarak değiştirildi.`,
    });
  };
  
  const isLoading = isLoadingUser || isLoadingFollowers || isLoadingFollowing || isCheckingFollow;
  const isFollowing = followStatus?.isFollowing;
  
  const handleFollowAction = () => {
    if (isFollowing) {
      unfollowMutation.mutate();
    } else {
      followMutation.mutate();
    }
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
        <Avatar className="h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 border-2 border-primary/20 flex-shrink-0">
          <AvatarImage src={user?.avatarUrl || ""} alt={user?.displayName || user?.username} />
          <AvatarFallback className="text-sm sm:text-lg md:text-xl">
            {user?.displayName?.[0] || user?.username?.[0] || "U"}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1 text-center sm:text-left min-w-0">
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold truncate">{user?.displayName || user?.username}</h1>
          {user?.displayName && user?.username && (
            <p className="text-gray-500 text-sm sm:text-base truncate">@{user.username}</p>
          )}
          
          <div className="flex flex-wrap justify-center sm:justify-start gap-3 sm:gap-4 md:gap-6 mt-2 sm:mt-4">
            <div className="text-center sm:text-left">
              <span className="font-semibold text-sm sm:text-base">{(followers as any[]).length}</span>{" "}
              <span className="text-gray-500 text-xs sm:text-sm">{getTranslation('followers')}</span>
            </div>
            <div className="text-center sm:text-left">
              <span className="font-semibold text-sm sm:text-base">{(following as any[]).length}</span>{" "}
              <span className="text-gray-500 text-xs sm:text-sm">{getTranslation('following')}</span>
            </div>
            <div className="text-center sm:text-left">
              <span className="font-semibold text-sm sm:text-base">0</span>{" "}
              <span className="text-gray-500 text-xs sm:text-sm">{getTranslation('posts')}</span>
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
                disabled={followMutation.isPending || unfollowMutation.isPending}
                className="flex-1 sm:flex-none text-sm sm:text-base px-3 sm:px-4 py-2"
                size="sm"
              >
                {followMutation.isPending || unfollowMutation.isPending ? (
                  <Loader2 className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                ) : isFollowing ? (
                  <UserCheck className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                ) : (
                  <UserPlus className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                )}
                <span className="truncate">{isFollowing ? getTranslation('following_user') : getTranslation('follow')}</span>
              </Button>
              
              <Button 
                variant="outline" 
                onClick={() => navigate(`/city?userId=${userId}`)}
                className="flex-1 sm:flex-none text-sm sm:text-base px-3 sm:px-4 py-2"
                size="sm"
              >
                <Building className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                <span className="truncate">{getTranslation('visit_city')}</span>
              </Button>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="px-3 py-2">
                  <Menu className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">{getTranslation('menu')}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>{getTranslation('user_settings')}</DropdownMenuLabel>
                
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
                    <span>Dil Değiştir</span>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent className="max-h-80 overflow-y-auto">
                      {languages.map((lang) => (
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
    </div>
  );
}