import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  Loader2, 
  ArrowLeft,
  Mail,
  CheckCircle,
  XCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/context/LanguageContext";
import { useQueryClient } from "@tanstack/react-query";

export default function VerifyEmail() {
  const [token, setToken] = useState<string | null>(null);
  const [verificationStatus, setVerificationStatus] = useState<"loading" | "success" | "error" | "already-verified">("loading");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isResending, setIsResending] = useState<boolean>(false);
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
    const registeredParam = searchParams.get("registered");
    const emailParam = searchParams.get("email");
    
    // E-posta parametresi varsa kaydet
    if (emailParam) {
      setUserEmail(emailParam);
    }
    
    // Yeni kayıt durumunu kontrol et
    if (registeredParam === "true") {
      setIsNewRegistration(true);
      setVerificationStatus("loading");
      setErrorMessage("");
      
      toast({
        title: "Kayıt Başarılı!",
        description: "Lütfen e-posta kutunuzu kontrol edin ve hesabınızı doğrulayın.",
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
      setErrorMessage("Geçersiz doğrulama bağlantısı.");
    }
  }, []);

  // Token'ı doğrula
  const verifyToken = async (token: string) => {
    try {
      setVerificationStatus("loading");
      setErrorMessage("");
      
      console.log('🔍 Verifying token:', token);
      
      const response = await fetch("/api/verify-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token }),
      });
      
      const data = await response.json();
      console.log('🔍 Verification response:', data);
      
      if (data.success) {
        setVerificationStatus("success");
        
        // Kullanıcı bilgilerini yeniden getir
        queryClient.invalidateQueries({ queryKey: ["/api/user"] });
        
        toast({
          title: "Başarılı!",
          description: "E-posta adresiniz başarıyla doğrulandı. Artık giriş yapabilirsiniz.",
        });
        
        // 3 saniye sonra dashboard'a yönlendir
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 3000);
      } else if (data.alreadyVerified) {
        setVerificationStatus("already-verified");
        setErrorMessage("Bu e-posta adresi zaten doğrulanmış. Giriş yapabilirsiniz.");
        
        toast({
          title: "Bilgi",
          description: "Bu e-posta adresi zaten doğrulanmış. Giriş yapabilirsiniz.",
        });
        
        // 3 saniye sonra dashboard'a yönlendir
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 3000);
      } else {
        setVerificationStatus("error");
        setErrorMessage(data.message || "Doğrulama başarısız");
        
        toast({
          title: "Hata",
          description: data.message || "E-posta doğrulanamadı.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Token doğrulama hatası:", error);
      setVerificationStatus("error");
      setErrorMessage("Doğrulama sırasında bir hata oluştu. Lütfen tekrar deneyin.");
      
      toast({
        title: "Hata",
        description: "Doğrulama sırasında bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  // E-posta doğrulama e-postasını yeniden gönder
  const resendVerification = async () => {
    if (!userEmail) {
      toast({
        title: "Hata",
        description: "E-posta adresi bulunamadı.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setIsResending(true);
      
      const response = await fetch("/api/resend-verification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: userEmail }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Başarılı!",
          description: "Yeni doğrulama e-postası gönderildi. Lütfen e-posta kutunuzu kontrol edin.",
        });
        
        // Geliştirme ortamında preview URL'i göster
        if (data.previewUrl) {
          console.log("E-posta önizleme URL'i:", data.previewUrl);
          toast({
            title: "Test E-postası",
            description: `Test e-postası önizleme: ${data.previewUrl}`,
          });
        }
      } else {
        toast({
          title: "Hata",
          description: data.message || "Doğrulama e-postası gönderilemedi.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Resend verification error:", error);
      toast({
        title: "Hata",
        description: "Doğrulama e-postası yeniden gönderilemedi.",
        variant: "destructive",
      });
    } finally {
      setIsResending(false);
    }
  };

  // Geliştirici test doğrulaması
  const handleDevVerification = async () => {
    if (!userEmail) {
      toast({
        title: "Hata",
        description: "E-posta adresi bulunamadı.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      console.log('🔍 Test doğrulaması başlatılıyor...', userEmail);
      
      const response = await fetch("/api/dev-verification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: userEmail }),
      });
      
      console.log('🔍 Test doğrulaması response:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('🔍 Test doğrulaması error response:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const data = await response.json();
      console.log('🔍 Test doğrulaması data:', data);
      
      if (data.success && data.token) {
        toast({
          title: "Test Doğrulaması Başarılı!",
          description: "Test token'ı oluşturuldu. Doğrulama işlemi başlatılıyor...",
        });
        
        // Doğrulama sayfasına yönlendir
        const verifyUrl = `/verify-email?token=${data.token}`;
        console.log("🔍 Doğrulama URL'si:", verifyUrl);
        
        // 2 saniye bekle ve yönlendir
        setTimeout(() => {
          window.location.href = verifyUrl;
        }, 2000);
      } else {
        throw new Error(data.message || "Token oluşturulamadı");
      }
    } catch (error) {
      console.error("❌ Test doğrulaması hatası:", error);
      toast({
        title: "Test Doğrulaması Başarısız",
        description: error instanceof Error ? error.message : "Bilinmeyen hata oluştu",
        variant: "destructive",
      });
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
            {verificationStatus === "already-verified" && (
              <>
                <ShieldCheck className="h-6 w-6 text-blue-600" />
                Zaten Doğrulanmış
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
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-medium">Tebrikler!</h3>
              <p>E-posta adresiniz başarıyla doğrulandı. Şimdi platformumuzun tüm özelliklerini kullanabilirsiniz.</p>
              <p className="text-sm text-muted-foreground">Birazdan otomatik olarak ana sayfaya yönlendirileceksiniz...</p>
            </div>
          )}
          
          {verificationStatus === "already-verified" && (
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-medium">Zaten Doğrulanmış</h3>
              <p>Bu e-posta adresi zaten doğrulanmış. Giriş yapabilirsiniz.</p>
              <p className="text-sm text-muted-foreground">Birazdan otomatik olarak ana sayfaya yönlendirileceksiniz...</p>
            </div>
          )}
          
          {!isNewRegistration && verificationStatus === "error" && (
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                <XCircle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-medium">E-posta Doğrulanamadı</h3>
              <p>E-posta adresinizi doğrularken bir sorun oluştu:</p>
              <p className="text-sm font-medium text-red-600">{errorMessage}</p>
              <div className="text-sm text-muted-foreground space-y-2">
                <p><strong>Olası nedenler:</strong></p>
                <ul className="list-disc pl-5 text-left">
                  <li>Doğrulama bağlantısının süresi dolmuş olabilir (24 saat)</li>
                  <li>Doğrulama bağlantısı zaten kullanılmış olabilir</li>
                  <li>Doğrulama bağlantısı geçersiz veya bozuk olabilir</li>
                </ul>
              </div>
            </div>
          )}
          
          {/* Action Buttons */}
          <div className="flex flex-col gap-3 mt-6">
            {(isNewRegistration || verificationStatus === "error") && userEmail && (
              <Button 
                onClick={resendVerification} 
                disabled={isResending}
                className="flex items-center gap-2"
              >
                {isResending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="h-4 w-4" />
                )}
                {isResending ? "Gönderiliyor..." : "Yeniden Gönder"}
              </Button>
            )}
            
            <Button 
              variant="outline" 
              onClick={() => window.location.href = "/"}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Ana Sayfaya Dön
            </Button>
          </div>
          
          {/* Developer Note */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h4 className="font-medium text-yellow-800 mb-2">Geliştirici Notu:</h4>
              <p className="text-sm text-yellow-700 mb-3">
                Test ortamında e-posta gönderimi simüle edilir.
              </p>
              <Button 
                onClick={handleDevVerification}
                variant="outline"
                size="sm"
                className="w-full"
              >
                Test Doğrulaması Yap
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}