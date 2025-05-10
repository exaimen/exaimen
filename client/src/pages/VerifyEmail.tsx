import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Loader2, 
  ArrowLeft,
  Mail
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useLanguage } from "@/context/LanguageContext";
import { useQueryClient } from "@tanstack/react-query";

export default function VerifyEmail() {
  const [token, setToken] = useState<string | null>(null);
  const [verificationStatus, setVerificationStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isLoadingDevToken, setIsLoadingDevToken] = useState<boolean>(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  const [userEmail, setUserEmail] = useState<string>("");
  const [isNewRegistration, setIsNewRegistration] = useState<boolean>(false);
  
  // URL'den parametreleri al
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const tokenParam = searchParams.get("token");
    const successParam = searchParams.get("success");
    const errorParam = searchParams.get("error");
    const registeredParam = searchParams.get("registered");
    const emailParam = searchParams.get("email");
    
    // E-posta parametresi varsa kaydet
    if (emailParam) {
      setUserEmail(emailParam);
    }
    
    // Yeni kayıt durumunu kontrol et
    if (registeredParam === "true") {
      setIsNewRegistration(true);
      
      // Yeni kayıt mesajını göster, ancak token doğrulaması yapma
      setVerificationStatus("loading");
      setErrorMessage("");
      
      toast({
        title: "Kayıt Başarılı!",
        description: "Lütfen e-posta kutunuzu kontrol edin ve hesabınızı doğrulayın.",
      });
      
      return;
    }
    
    // Başarı parametresi varsa, doğrulama zaten başarılı
    if (successParam === "true") {
      setVerificationStatus("success");
      
      // Kullanıcı bilgilerini yeniden getir
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      
      toast({
        title: "Başarılı!",
        description: "E-posta adresiniz başarıyla doğrulandı.",
      });
      
      return;
    }
    
    // Hata parametresi varsa, doğrulama başarısız
    if (errorParam) {
      setVerificationStatus("error");
      
      if (errorParam === "verification_failed") {
        setErrorMessage("Doğrulama işlemi başarısız oldu. Token geçersiz veya süresi dolmuş olabilir.");
      } else {
        setErrorMessage("Doğrulama sırasında bir hata oluştu.");
      }
      
      toast({
        title: "Hata",
        description: "E-posta doğrulanamadı.",
        variant: "destructive",
      });
      
      return;
    }
    
    // Token parametresi varsa, doğrulamayı yap
    if (tokenParam) {
      setToken(tokenParam);
      verifyToken(tokenParam);
    } else if (!registeredParam) {
      // Eğer kayıt sayfasından yönlendirilmediyse ve token yoksa hata göster
      setVerificationStatus("error");
      setErrorMessage("Doğrulama token'ı bulunamadı.");
    }
  }, []);

  // Token'ı doğrula
  const verifyToken = async (token: string) => {
    try {
      // Doğrulama isteği gönder
      const response = await fetch(`/api/verify-email?token=${token}`, {
        method: "GET",
        credentials: "include",
      });

      // API'den yanıt başarılı mı kontrol et
      if (response.ok || response.redirected) {
        setVerificationStatus("success");
        
        // Kullanıcı bilgilerini yeniden getir
        queryClient.invalidateQueries({ queryKey: ["/api/user"] });
        
        // LocalStorage'daki kullanıcı bilgilerini güncelle (sayfayı yenilemeye gerek kalmaması için)
        try {
          const storedUserData = localStorage.getItem('exaimen_user');
          if (storedUserData) {
            const userData = JSON.parse(storedUserData);
            userData.verified = true; // Kullanıcıyı verified olarak işaretle
            localStorage.setItem('exaimen_user', JSON.stringify(userData));
            console.log('LocalStorage kullanıcı verisi güncellendi: verified=true');
          }
        } catch (error) {
          console.error('LocalStorage güncelleme hatası:', error);
        }
        
        toast({
          title: "Başarılı!",
          description: "E-posta adresiniz başarıyla doğrulandı. Ana sayfaya yönlendiriliyorsunuz...",
        });
        
        // Biraz bekledikten sonra ana sayfaya yönlendir
        setTimeout(() => {
          window.location.href = "/"; // ACİL YÖNLENDİRME ile çalıştır
        }, 3000);
      } else {
        // Yanıt JSON formatında mı kontrol et
        const contentType = response.headers.get("content-type");
        
        if (contentType && contentType.includes("application/json")) {
          const data = await response.json();
          setVerificationStatus("error");
          setErrorMessage(data.message || "Doğrulama işlemi başarısız oldu.");
        } else {
          setVerificationStatus("error");
          setErrorMessage("Doğrulama sırasında beklenmeyen bir hata oluştu.");
        }
        
        toast({
          title: "Hata",
          description: "E-posta doğrulama işlemi başarısız oldu.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Token doğrulama hatası:", error);
      setVerificationStatus("error");
      setErrorMessage("Bir sorun oluştu. Lütfen daha sonra tekrar deneyin.");
      
      toast({
        title: "Hata",
        description: "E-posta doğrulama işlemi sırasında bir hata oluştu.",
        variant: "destructive",
      });
    }
  };
  
  // Geliştirme modu - doğrulama token'ını al ve kullan
  const handleDevVerification = async () => {
    try {
      setIsLoadingDevToken(true);
      console.log("Geliştirme doğrulama token'ı alınıyor...");
      
      // Geliştirme API'sinden token al
      const response = await fetch("/api/dev/verification-token");
      
      console.log("Dev token yanıt:", response.status, response.statusText);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Dev token yanıt içeriği:", errorText);
        throw new Error(`Token alınamadı: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log("Dev token data:", data);
      
      if (!data.token) {
        throw new Error("Token bilgisi alınamadı");
      }
      
      // Doğrulama URL'sini kullan
      toast({
        title: "Token Alındı",
        description: "Doğrulama işlemi başlatılıyor...",
      });
      
      // Doğrulama sayfasına yönlendir
      const verifyUrl = `/api/verify-email?token=${data.token}`;
      console.log("Doğrulama URL'si:", verifyUrl);
      
      // 1 saniye bekle ve yönlendir
      setTimeout(() => {
        window.location.href = verifyUrl;
      }, 1000);
    } catch (error) {
      console.error("Dev verification error:", error);
      toast({
        title: "Hata",
        description: "Doğrulama token'ı alınamadı veya doğrulama başarısız oldu.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingDevToken(false);
    }
  };

  return (
    <div className="container max-w-md py-12">
      <Card className="w-full">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl flex justify-center items-center gap-2">
            {verificationStatus === "loading" && (
              <>
                <Shield className="h-6 w-6 text-primary" />
                E-posta Doğrulama
              </>
            )}
            {verificationStatus === "success" && (
              <>
                <ShieldCheck className="h-6 w-6 text-green-600" />
                E-posta Doğrulandı
              </>
            )}
            {verificationStatus === "error" && (
              <>
                <ShieldAlert className="h-6 w-6 text-red-600" />
                Doğrulama Hatası
              </>
            )}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="text-center">
          {isNewRegistration && (
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
                <Mail className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-medium">Kayıt İşlemi Başarılı</h3>
              <p>Hesabınız oluşturuldu ve e-posta adresinize bir doğrulama bağlantısı gönderildi.</p>
              
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <p className="font-medium text-blue-800">Lütfen şu adrese gönderilen e-postayı kontrol edin:</p>
                <p className="mt-1 font-bold text-blue-900">{userEmail}</p>
                <p className="mt-3 text-sm text-blue-700">E-postadaki doğrulama bağlantısına tıkladıktan sonra hesabınıza erişebileceksiniz.</p>
              </div>
              
              <div className="text-sm text-muted-foreground mt-4">
                <p>E-postayı bulamıyor musunuz?</p>
                <ul className="list-disc pl-5 text-left mt-2">
                  <li>Spam veya Önemsiz klasörünü kontrol edin</li>
                  <li>Birkaç dakika bekleyin, e-posta birazdan gelebilir</li>
                  <li>Doğru e-posta adresini girdiğinizden emin olun</li>
                </ul>
              </div>
            </div>
          )}
          
          {!isNewRegistration && verificationStatus === "loading" && (
            <div className="flex flex-col items-center justify-center gap-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p>E-posta adresiniz doğrulanıyor, lütfen bekleyin...</p>
            </div>
          )}
          
          {verificationStatus === "success" && (
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-medium">Tebrikler!</h3>
              <p>E-posta adresiniz başarıyla doğrulandı. Şimdi platformumuzun tüm özelliklerini kullanabilirsiniz.</p>
              <p className="text-sm text-muted-foreground">Birazdan otomatik olarak ana sayfaya yönlendirileceksiniz...</p>
            </div>
          )}
          
          {!isNewRegistration && verificationStatus === "error" && (
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-medium">E-posta Doğrulanamadı</h3>
              <p>E-posta adresinizi doğrularken bir sorun oluştu:</p>
              <p className="text-sm font-medium text-red-600">{errorMessage}</p>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>Olası nedenler:</p>
                <ul className="list-disc pl-5 text-left">
                  <li>Doğrulama bağlantısının süresi dolmuş olabilir (24 saat)</li>
                  <li>Doğrulama bağlantısı zaten kullanılmış olabilir</li>
                  <li>Doğrulama bağlantısı geçersiz veya bozuk olabilir</li>
                </ul>
              </div>
            </div>
          )}
        </CardContent>
        
        <CardFooter className="flex flex-col justify-center gap-3">
          <div className="flex justify-center gap-3">
            <Button 
              variant="default" 
              onClick={async () => {
                try {
                  // Önce sunucuda oturumu kapatalım
                  await fetch('/api/logout', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include'
                  });
                  
                  // Sonra localStorage'ı temizleyelim
                  localStorage.removeItem('exaimen_user');
                  
                  // Başarılı mesaj gösterelim
                  toast({
                    title: "Oturum kapatıldı",
                    description: "Ana sayfaya yönlendiriliyorsunuz...",
                  });
                  
                  // Biraz bekleyip ana sayfaya yönlendirelim
                  setTimeout(() => {
                    window.location.href = "/";
                  }, 500);
                } catch (error) {
                  console.error("Oturum kapatma hatası:", error);
                  // Hata olsa bile ana sayfaya yönlendir
                  window.location.href = "/";
                }
              }}
            >
              Ana Sayfaya Dön
            </Button>
            
            {verificationStatus === "error" && (
              <Button 
                variant="outline" 
                onClick={() => {
                // Profil ayarları sayfasına yönlendir (ama önce oturumu kapatma)
                window.location.href = "/profile/settings";
              }}
              >
                Profil Ayarlarına Git
              </Button>
            )}
          </div>
          
          {/* Geliştirme modu - doğrulama token alma butonu */}
          {isNewRegistration && process.env.NODE_ENV !== "production" && (
            <div className="mt-4 p-3 border border-yellow-200 bg-yellow-50 rounded-md">
              <div className="flex flex-col gap-2">
                <h3 className="text-sm font-medium text-yellow-800">Geliştirme Modu Doğrulama</h3>
                <p className="text-xs text-yellow-700">
                  Gerçek e-posta alınamadığı durumlar için, kayıt olduğunuz hesabın doğrulama bağlantısını almak için butona tıklayın:
                </p>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="bg-yellow-100 hover:bg-yellow-200 border-yellow-300 text-yellow-900"
                  onClick={handleDevVerification}
                  disabled={isLoadingDevToken}
                >
                  {isLoadingDevToken ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      İşleniyor...
                    </>
                  ) : (
                    "Token Al ve Doğrula"
                  )}
                </Button>
              </div>
            </div>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}