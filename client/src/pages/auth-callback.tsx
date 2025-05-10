import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Loader2 } from "lucide-react";

export default function AuthCallback() {
  const [error, setError] = useState<string | null>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    async function handleRedirect() {
      try {
        // Firebase auth redirect sonucunu kontrol et
        const { getAuthRedirectResult } = await import("../lib/firebase");
        const result = await getAuthRedirectResult();
        
        // Sonuç varsa kullanıcı bilgilerini API'ye gönder
        if (result && result.user) {
          console.log("Firebase yönlendirme sonucu: Kullanıcı oturum açtı");
          
          const user = result.user;
          const socialUserData = {
            provider: "google", // Sonuçtan provider bilgisi alınabilir
            providerId: user.uid,
            email: user.email || "",
            displayName: user.displayName || "",
            avatarUrl: user.photoURL || ""
          };
          
          // API isteği gönder
          const response = await fetch("/api/social-login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(socialUserData),
            credentials: "include"
          });
          
          const data = await response.json();
          
          if (data.success) {
            console.log("Sosyal giriş başarılı, oturum açıldı");
            // Kullanıcı verilerini localStorage'a kaydet
            localStorage.setItem('exaimen_user', JSON.stringify(data));
            
            // Dashboard'a yönlendir
            setLocation("/dashboard");
          } else {
            setError(data.message || "Sosyal giriş işlemi sırasında bir hata oluştu");
          }
        } else {
          // Kullanıcı giriş yapmadıysa veya hata olmuşsa login sayfasına yönlendir
          console.log("Firebase yönlendirme sonucu: Kullanıcı oturum açmadı");
          setLocation("/auth");
        }
      } catch (error: any) {
        console.error("Yönlendirme işlemi sırasında hata:", error);
        setError(error.message || "Yönlendirme işlemi sırasında bir hata oluştu");
        
        // Hata durumunda 3 saniye sonra login sayfasına yönlendir
        setTimeout(() => {
          setLocation("/auth");
        }, 3000);
      }
    }
    
    handleRedirect();
  }, [setLocation]);
  
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      {error ? (
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-red-500">Giriş Hatası</h1>
          <p className="text-gray-700">{error}</p>
          <p className="text-sm text-gray-500">Giriş sayfasına yönlendiriliyorsunuz...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <h1 className="text-xl font-medium">Giriş İşlemi Tamamlanıyor</h1>
          <p className="text-gray-500">Lütfen bekleyin, yönlendiriliyorsunuz...</p>
        </div>
      )}
    </div>
  );
}