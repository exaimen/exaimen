import { createContext, ReactNode, useContext, useState, useEffect } from "react";
import {
  useQuery,
  useMutation,
  UseMutationResult,
} from "@tanstack/react-query";
import { User, insertUserSchema } from "@shared/schema";
import { getQueryFn, apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { useLocation } from "wouter";

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  loginMutation: UseMutationResult<User, Error, LoginData>;
  logoutMutation: UseMutationResult<void, Error, void>;
  registerMutation: UseMutationResult<User, Error, RegisterDataInput>;
  resetPasswordMutation: UseMutationResult<void, Error, {email: string}>;
  socialLogin: (provider: string) => void;
  isAuthenticated: boolean;
  isVerified: boolean; // Kullanıcının e-posta doğrulaması yapılmış mı?
};

const loginSchema = z.object({
  username: z.string().min(3, "Kullanıcı adı en az 3 karakter olmalıdır"),
  password: z.string().min(4, "Şifre en az 4 karakter olmalıdır"),
});

const registerSchema = insertUserSchema.extend({
  password: z.string().min(6, "Şifre en az 6 karakter olmalıdır"),
  passwordConfirm: z.string(),
}).refine(data => data.password === data.passwordConfirm, {
  message: "Şifreler eşleşmiyor",
  path: ["passwordConfirm"],
});

type LoginData = z.infer<typeof loginSchema>;
type RegisterData = z.infer<typeof registerSchema>;
type RegisterDataInput = Omit<RegisterData, 'passwordConfirm'> & { passwordConfirm?: string };

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [redirectingToVerify, setRedirectingToVerify] = useState<boolean>(false);
  
  // LocalStorage'den başlangıç kullanıcı verisini yükle
  const [localStorageUser, setLocalStorageUser] = useState<User | null>(() => {
    try {
      const storedUser = localStorage.getItem('exaimen_user');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
      console.error("LocalStorage'den kullanıcı yüklenirken hata:", error);
      return null;
    }
  });

  const {
    data: user,
    error,
    isLoading,
    refetch
  } = useQuery<User | null, Error>({
    queryKey: ["/api/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
    initialData: localStorageUser,
  });
  
  // Kullanıcı verisi değiştiğinde localStorage'ı güncelle ve doğrulama kontrolü yap
  useEffect(() => {
    if (user) {
      // Doğrulanmamış local hesap kontrolü
      if (!user.verified && user.provider === 'local' && !redirectingToVerify && window.location.pathname !== '/verify-email') {
        setRedirectingToVerify(true);
        toast({
          title: "Doğrulanmamış Hesap",
          description: "Lütfen e-posta adresinizi doğrulayın. Doğrulama sayfasına yönlendiriliyorsunuz.",
          variant: "destructive",
          duration: 5000,
        });
        
        // Doğrulama sayfasına yönlendir
        setTimeout(() => {
          window.location.href = `/verify-email?email=${encodeURIComponent(user.email)}`;
        }, 1500);
        return;
      }
      
      localStorage.setItem('exaimen_user', JSON.stringify(user));
      console.log("Kullanıcı bilgileri localStorage'a kaydedildi:", user.username);
    } else {
      localStorage.removeItem('exaimen_user');
      console.log("LocalStorage'dan kullanıcı bilgileri temizlendi");
    }
  }, [user, redirectingToVerify, toast]);

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginData) => {
      const res = await apiRequest("POST", "/api/login", credentials);
      
      // Handle potential HTML responses or invalid JSON
      try {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          return await res.json();
        }
        // If not JSON, throw a more user-friendly error
        throw new Error("Sunucu yanıtı geçersiz");
      } catch (error) {
        throw new Error("Giriş işlemi başarısız");
      }
    },
    onSuccess: (response: any) => {
      console.log("Login success response:", response);
      
      // Başarı kontrolü - sunucu tarafında verification check sonucu
      if (!response.success) {
        // E-posta doğrulaması gerekiyorsa
        if (response.needsVerification) {
          toast({
            title: "Doğrulama gerekli",
            description: "Lütfen hesabınızı doğrulamak için e-posta adresinize gönderilen bağlantıya tıklayın.",
            variant: "destructive",
            duration: 5000,
          });
          
          // Verify email sayfasına yönlendir
          window.location.replace(`/verify-email?email=${encodeURIComponent(response.email)}`);
          return;
        }
        
        // Diğer başarısız durumlar
        toast({
          title: "Giriş başarısız",
          description: response.message || "Giriş sırasında bir hata oluştu.",
          variant: "destructive",
          duration: 5000,
        });
        return;
      }
      
      // Başarılı giriş - normal akış
      // Extract user data
      const { redirectUrl, ...userData } = response;
      
      // Update user data in cache
      queryClient.setQueryData(["/api/user"], userData);
      
      // Kullanıcı verilerini localStorage'a kaydet
      localStorage.setItem('exaimen_user', JSON.stringify(userData));
      console.log("Kullanıcı bilgileri localStorage'a kaydedildi:", userData.username);
      
      toast({
        title: "Giriş başarılı",
        description: "Hoşgeldiniz! Panele yönlendiriliyorsunuz.",
        duration: 3000,
      });
      
      // DOĞRUDAN YÖNLENDİRME - ANINDA VE KESİN
      console.log("ACİL YÖNLENDİRME: /dashboard");
      window.location.replace("/dashboard");
    },
    onError: (error: Error) => {
      toast({
        title: "Giriş başarısız",
        description: error.message || "Kullanıcı adı veya şifre hatalı.",
        variant: "destructive",
        duration: 5000, // 5 saniye sonra otomatik kapanır
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (credentials: RegisterDataInput) => {
      // Destructure to remove passwordConfirm before sending
      const { passwordConfirm, ...userData } = credentials;
      const res = await apiRequest("POST", "/api/register", userData);
      
      // Handle potential HTML responses or invalid JSON
      try {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          return await res.json();
        }
        // If not JSON, throw a more user-friendly error
        throw new Error("Sunucu yanıtı geçersiz");
      } catch (error) {
        throw new Error("Kayıt işlemi başarısız");
      }
    },
    onSuccess: (response: any) => {
      console.log("Register success response:", response);
      
      // Extract user data without redirectUrl
      const { redirectUrl, ...userData } = response;
      
      // Update user data in cache to trigger auth state updates
      queryClient.setQueryData(["/api/user"], userData);
      
      // Kullanıcı verilerini localStorage'a kaydet
      localStorage.setItem('exaimen_user', JSON.stringify(userData));
      console.log("Yeni kaydolan kullanıcı bilgileri localStorage'a kaydedildi:", userData.username);
      
      toast({
        title: "Kayıt başarılı",
        description: "Hesabınız oluşturuldu ve giriş yapıldı.",
        duration: 3000,
      });
      
      // Sunucudan gelen yönlendirme URL'sine git (VerifyEmail sayfası veya Dashboard)
      console.log("YÖNLENDİRME: " + (redirectUrl || "/dashboard"));
      window.location.replace(redirectUrl || "/dashboard");
    },
    onError: (error: Error) => {
      toast({
        title: "Kayıt başarısız",
        description: error.message || "Kayıt sırasında bir hata oluştu.",
        variant: "destructive",
        duration: 5000, // 5 saniye sonra otomatik kapanır
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      try {
        // Önce API isteği gönder
        const response = await apiRequest("POST", "/api/logout");
        
        // Yanıtı ayrıştırmaya çalış
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            return await response.json();
          }
          
          // JSON olmayan yanıt durumunda varsayılan değerleri döndür
          return {
            success: true,
            message: "Çıkış başarılı",
            redirectUrl: "/"
          };
        } catch (error) {
          console.error("Logout response parse error:", error);
          // JSON parse hatası durumunda varsayılan değerleri döndür
          return {
            success: true,
            message: "Çıkış başarılı",
            redirectUrl: "/"
          };
        }
      } catch (error) {
        console.error("Logout API error:", error);
        // API isteği başarısız olsa bile çıkış işlemini client tarafında tamamla
        return {
          success: true,
          message: "Çıkış başarılı (offline)",
          redirectUrl: "/"
        };
      }
    },
    onSuccess: (data) => {
      // Clear the user from React Query cache
      queryClient.setQueryData(["/api/user"], null);
      
      // LocalStorage'dan tüm kullanıcı verisini temizle
      localStorage.clear();
      console.log("LocalStorage tamamen temizlendi");
      
      toast({
        title: "Çıkış yapıldı",
        description: "Başarıyla çıkış yaptınız.",
        duration: 3000,
      });
      
      // Sunucudan gelen redirectUrl'i kullan (varsa), yoksa ana sayfaya yönlendir
      const redirectUrl = data?.redirectUrl || "/";
      
      // Tüm çerezleri temizle
      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
      
      console.log(`Yönlendiriliyor: ${redirectUrl}`);
      
      // Ana sayfaya yönlendir - kullanıcının istediği gibi
      window.location.href = redirectUrl;
    },
    onError: (error: Error) => {
      toast({
        title: "Çıkış yapılamadı",
        description: error.message,
        variant: "destructive",
        duration: 5000, // 5 saniye sonra otomatik kapanır
      });
    },
  });

  // Şifre sıfırlama mutasyonu
  const resetPasswordMutation = useMutation({
    mutationFn: async ({ email }: { email: string }) => {
      const res = await apiRequest("POST", "/api/reset-password-request", { email });
      const data = await res.json();
      
      if (!data.success) {
        throw new Error(data.message || "İstek başarısız oldu");
      }
    },
    onSuccess: () => {
      toast({
        title: "Şifre sıfırlama isteği gönderildi",
        description: "E-posta adresinize şifre sıfırlama bağlantısı gönderildi.",
        duration: 5000,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Şifre sıfırlama başarısız",
        description: error.message || "İstek sırasında bir hata oluştu.",
        variant: "destructive",
        duration: 5000,
      });
    },
  });

  // Sosyal giriş mutasyonu
  const socialLoginMutation = useMutation({
    mutationFn: async (socialData: { 
      provider: string; 
      providerId: string;
      email: string;
      displayName?: string;
      avatarUrl?: string;
    }) => {
      const res = await apiRequest("POST", "/api/social-login", socialData);
      const data = await res.json();
      
      if (!data.success) {
        throw new Error(data.message || "Sosyal giriş başarısız oldu");
      }
      
      return data;
    },
    onSuccess: (response: any) => {
      console.log("Social login success response:", response);
      
      // Extract user data without redirectUrl
      const { redirectUrl, ...userData } = response;
      
      // Update user data in cache to trigger auth state updates
      queryClient.setQueryData(["/api/user"], userData);
      
      // Kullanıcı verilerini localStorage'a kaydet
      localStorage.setItem('exaimen_user', JSON.stringify(userData));
      console.log("Sosyal giriş yapan kullanıcı bilgileri localStorage'a kaydedildi:", userData.email);
      
      toast({
        title: "Giriş başarılı",
        description: "Sosyal hesabınızla giriş yaptınız.",
        duration: 3000,
      });
      
      // DOĞRUDAN YÖNLENDİRME - ANINDA VE KESİN
      console.log("ACİL YÖNLENDİRME: /dashboard");
      window.location.replace("/dashboard");
    },
    onError: (error: Error) => {
      toast({
        title: "Sosyal giriş başarısız",
        description: error.message || "Giriş sırasında bir hata oluştu.",
        variant: "destructive",
        duration: 5000,
      });
    },
  });
  
  // Sosyal giriş fonksiyonu (Google ve Apple için)
  const socialLogin = async (provider: string) => {
    // Apple ile giriş henüz aktif değil, bilgilendirme göster
    if (provider.toLowerCase() === "apple") {
      toast({
        title: "Apple Giriş Desteği",
        description: "Apple ile giriş şu anda yapılandırılıyor ve yakında aktif olacak.",
        variant: "default"
      });
      return;
    }

    toast({
      title: "Sosyal giriş",
      description: `${provider} ile giriş bağlantısı kurulmaya çalışılıyor...`,
      duration: 3000,
    });
    
    try {
      // Cihaz türüne göre popup veya redirect kullan
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      
      // Hangi sosyal giriş yöntemini kullanacağımızı kontrol et
      if (provider.toLowerCase() === "google") {
        try {
          // Seçilen sağlayıcı için Firebase entegrasyonu kullanıyoruz
          console.log(`${provider} girişi için Firebase entegrasyonu kullanılıyor`);
          
          // Provider'a göre uygun fonksiyonu import et
          const { 
            signInWithGoogle,  
            signInWithApple,
            signInWithProvider 
          } = await import("../lib/firebase");
          
          // Firebase yönteminin çalışmadan önce kontrolleri yapma
          console.log("Firebase yapılandırması:", {
            apiKeyDefined: !!import.meta.env.VITE_FIREBASE_API_KEY,
            projectIdDefined: !!import.meta.env.VITE_FIREBASE_PROJECT_ID,
            appIdDefined: !!import.meta.env.VITE_FIREBASE_APP_ID
          });
          
          // Provider'a göre uygun giriş fonksiyonunu çağır
          console.log(`${provider} ile giriş denemesi başlatılıyor, Mobil mi?`, isMobile);
          
          let result;
          if (provider.toLowerCase() === "google") {
            result = await signInWithGoogle(isMobile);
          } else if (provider.toLowerCase() === "apple") {
            result = await signInWithApple(isMobile);
          }
          
          console.log(`${provider} ile giriş başarılı!`, result);
          
          // Firebase sonucundan kullanıcı bilgilerini al
          if (result && result.user) {
            const user = result.user;
            console.log("Google giriş kullanıcı bilgileri:", {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName
            });
            
            // Kullanıcı bilgilerini API'ye gönder
            const socialUserData = {
              provider: "google",
              providerId: user.uid,
              email: user.email || "",
              displayName: user.displayName || "",
              avatarUrl: user.photoURL || ""
            };
            
            // Sosyal giriş mutasyonunu çağır
            socialLoginMutation.mutate(socialUserData);
          } else {
            console.warn("Firebase giriş sonucu oluşturuldu ama kullanıcı bilgisi yok!");
            toast({
              title: "Giriş hatası",
              description: "Google kullanıcı bilgileri alınamadı. Lütfen tekrar deneyin.",
              variant: "destructive",
              duration: 5000,
            });
          }
        } catch (firebaseError: any) {
          console.error("Google girişi hatası:", firebaseError);
          
          let errorMessage = "Google ile giriş yapılırken bir hata oluştu.";
          
          // Firebase hata kodlarını kontrol et ve daha açıklayıcı mesajlar göster
          if (firebaseError.code === "auth/configuration-not-found") {
            errorMessage = "Google giriş yapılandırması bulunamadı. Firebase konsolunda Google giriş sağlayıcısını etkinleştirmeniz ve projenize bu alan adını eklemeniz gerekiyor.";
          } else if (firebaseError.code === "auth/popup-blocked") {
            errorMessage = "Popup penceresi tarayıcınız tarafından engellendi. Lütfen popup izinlerini kontrol edin.";
          } else if (firebaseError.code === "auth/popup-closed-by-user") {
            errorMessage = "Giriş penceresi kapatıldı. Giriş yapmak için işlemi tamamlamanız gerekiyor.";
          } else if (firebaseError.code === "auth/cancelled-popup-request") {
            errorMessage = "Önceki bir popup isteği iptal edildi.";
          } else if (firebaseError.code === "auth/network-request-failed") {
            errorMessage = "Ağ hatası nedeniyle giriş başarısız oldu. Lütfen internet bağlantınızı kontrol edin.";
          }
          
          toast({
            title: "Google giriş hatası",
            description: errorMessage,
            variant: "destructive",
            duration: 7000,
          });
          
          throw firebaseError;
        }
      } 
      else if (provider.toLowerCase() === "apple") {
        // Apple için ileride eklenecek
        toast({
          title: "Bilgi",
          description: "Apple ile giriş özelliği henüz geliştirilme aşamasındadır.",
          duration: 3000,
        });
      }
    } catch (error: any) {
      console.error(`${provider} ile giriş hatası:`, error);
      toast({
        title: "Sosyal giriş başarısız",
        description: error.message || `${provider} ile giriş yapılırken bir hata oluştu.`,
        variant: "destructive",
        duration: 5000,
      });
    }
  };

  // Kullanıcı oturum açık mı ve doğrulama durumu
  const isAuthenticated = !!user;
  // Kullanıcı e-posta onayı yapılmış mı veya sosyal hesapla mı giriş yapmış
  const isVerified = !!user && (user.verified || user.provider !== 'local');

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        error,
        loginMutation,
        logoutMutation,
        registerMutation,
        resetPasswordMutation,
        socialLogin,
        isAuthenticated,
        isVerified,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    console.error("useAuth called outside AuthProvider");
    // Return default values instead of throwing to prevent app crash
    return {
      user: null,
      isLoading: false,
      error: null,
      loginMutation: {} as any,
      logoutMutation: {} as any,
      registerMutation: {} as any,
      resetPasswordMutation: {} as any,
      socialLogin: () => {},
      isAuthenticated: false,
      isVerified: false,
    };
  }
  return context;
}