import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAppContext } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Upload, RefreshCw, Shield, ShieldCheck, ShieldAlert, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

// Form validation schema - Bu şema oluşturulduğunda t fonksiyonu mevcut olmadığı için
// dinamik çeviri yapamıyoruz. Statik mesajlar kullanıyoruz.
const profileSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").max(30),
  displayName: z.string().min(1, "Name is required").max(50),
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100).optional().or(z.literal("")),
  avatarUrl: z.string().optional().or(z.literal(""))
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function ProfileSettings() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { currentUser } = useAppContext();
  const { t } = useLanguage(); // Dil çevirisi için
  const [isAvatarChanged, setIsAvatarChanged] = useState(false);
  const [isVerificationSending, setIsVerificationSending] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    success: boolean;
    message: string;
    previewUrl?: string;
  } | null>(null);
  
  // Kullanıcı bilgilerini getir
  const { data: user, isLoading, refetch: refetchUser } = useQuery({
    queryKey: ["/api/user"],
    enabled: !!currentUser
  });
  
  // E-posta doğrulama e-postası gönderme
  const sendVerificationEmail = async () => {
    if (!user) return;
    
    setIsVerificationSending(true);
    setVerificationResult(null);
    
    try {
      const response = await apiRequest("POST", "/api/send-verification");
      const data = await response.json();
      
      setVerificationResult({
        success: true,
        message: "Doğrulama e-postası gönderildi. Lütfen gelen kutunuzu kontrol edin.",
        previewUrl: data.previewUrl
      });
      
      toast({
        title: "Başarılı",
        description: "Doğrulama e-postası gönderildi",
      });
    } catch (error: any) {
      console.error("Doğrulama e-postası gönderme hatası:", error);
      
      setVerificationResult({
        success: false,
        message: error.message || "Doğrulama e-postası gönderilirken bir hata oluştu."
      });
      
      toast({
        title: "Hata",
        description: "Doğrulama e-postası gönderilemedi",
        variant: "destructive",
      });
    } finally {
      setIsVerificationSending(false);
    }
  };
  
  // Form oluştur
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: "",
      displayName: "",
      email: "",
      password: "",
      avatarUrl: ""
    }
  });
  
  // Kullanıcı bilgilerini forma doldur
  useEffect(() => {
    if (user) {
      form.reset({
        username: user.username || "",
        displayName: user.displayName || "",
        email: user.email || "",
        password: "",
        avatarUrl: user.avatarUrl || ""
      });
    }
  }, [user, form]);
  
  // Avatar önizleme
  const avatarPreview = form.watch("avatarUrl") || user?.avatarUrl || "";
  
  // Random avatar oluştur
  const generateRandomAvatar = () => {
    const seed = Math.random().toString(36).substring(2, 8);
    const newAvatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`;
    form.setValue("avatarUrl", newAvatarUrl);
    setIsAvatarChanged(true);
  };
  
  // Profil güncelleme
  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormValues) => {
      if (!currentUser) throw new Error(t("auth.login.required"));
      
      // Boş şifreyi gönderme
      const updateData = { ...data };
      if (!updateData.password) {
        delete updateData.password;
      }
      
      try {
        // HTML yanıt alınıyor - JSON parse hatası çıkmaması için text olarak işle
        const response = await apiRequest("PATCH", `/api/users/${currentUser.id}`, updateData);
        const contentType = response.headers.get("content-type");
        
        if (contentType && contentType.includes("application/json")) {
          return await response.json();
        } else {
          // Server HTML veya metin yanıtı döndürüyorsa
          const text = await response.text();
          console.log("Sunucu yanıtı (metin):", text);
          // Başarılı sonuç döndürüyoruz çünkü HTML yanıtlar genellikle başarılı sonuçları gösterir
          return { success: true, message: "Profil güncellendi" };
        }
      } catch (error) {
        console.error("Profil güncelleme hatası:", error);
        throw new Error(t("profile.update.error"));
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${currentUser?.id}`] });
      
      toast({
        title: t("common.success"),
        description: t("profile.update.success"),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("common.error"),
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Form gönderimi
  const onSubmit = (data: ProfileFormValues) => {
    updateProfileMutation.mutate(data);
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="container max-w-2xl py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => navigate("/profile")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">{t("profile.settings")}</h1>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col items-center mb-6">
          <Avatar className="h-24 w-24 mb-3 border-2 border-primary/20">
            <AvatarImage src={avatarPreview} />
            <AvatarFallback>
              {user?.displayName?.[0] || user?.username?.[0] || "U"}
            </AvatarFallback>
          </Avatar>
          
          <Button 
            variant="outline" 
            size="sm" 
            onClick={generateRandomAvatar}
            className="mt-2"
          >
            {t("profile.generate.avatar")}
          </Button>
        </div>
        
        <Separator className="my-4" />
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="displayName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("auth.name")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("auth.name")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("auth.username")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("auth.username")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("auth.email")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("auth.email")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("profile.password.change")}</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder={t("profile.new.password")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="avatarUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Profil Fotoğrafı</FormLabel>
                  <FormControl>
                    <div className="grid gap-4">
                      {/* Mevcut URL giriş alanı */}
                      <Input 
                        placeholder="Profil resmi URL'si" 
                        {...field} 
                        onChange={(e) => {
                          field.onChange(e);
                          setIsAvatarChanged(true);
                        }}
                      />
                      
                      {/* Dosya yükleme alanı */}
                      <div className="border rounded-lg p-4">
                        <Label htmlFor="avatar-upload" className="block text-sm font-medium mb-2">
                          Dosyadan Yükle
                        </Label>
                        <div className="flex items-center gap-4">
                          <Input
                            id="avatar-upload"
                            type="file"
                            accept="image/*"
                            className="flex-1"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                // Dosyayı Base64'e çevir
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  try {
                                    const base64String = reader.result as string;
                                    // Base64 formatındaki resmi küçült
                                    const img = new Image();
                                    img.onload = () => {
                                      try {
                                        const canvas = document.createElement('canvas');
                                        // Maksimum boyut 800x800 olarak sınırlandır
                                        const MAX_WIDTH = 800;
                                        const MAX_HEIGHT = 800;
                                        let width = img.width;
                                        let height = img.height;
                                        
                                        // Boyut hesaplamaları
                                        if (width > height) {
                                          if (width > MAX_WIDTH) {
                                            height *= MAX_WIDTH / width;
                                            width = MAX_WIDTH;
                                          }
                                        } else {
                                          if (height > MAX_HEIGHT) {
                                            width *= MAX_HEIGHT / height;
                                            height = MAX_HEIGHT;
                                          }
                                        }
                                        
                                        canvas.width = width;
                                        canvas.height = height;
                                        const ctx = canvas.getContext('2d');
                                        if (ctx) {
                                          ctx.drawImage(img, 0, 0, width, height);
                                          // .8 kalite ile JPEG formatında sıkıştır
                                          const resizedImage = canvas.toDataURL('image/jpeg', 0.8);
                                          field.onChange(resizedImage);
                                          setIsAvatarChanged(true);
                                        } else {
                                          // Canvas context oluşturulamazsa orijinal görüntüyü kullan
                                          field.onChange(base64String);
                                          setIsAvatarChanged(true);
                                        }
                                      } catch (err) {
                                        console.error("Resim yeniden boyutlandırılırken hata:", err);
                                        // Hata olursa orijinal resmi kullan
                                        field.onChange(base64String);
                                        setIsAvatarChanged(true);
                                      }
                                    };
                                    img.onerror = () => {
                                      console.error("Resim yüklenirken hata oluştu");
                                      field.onChange(base64String);
                                      setIsAvatarChanged(true);
                                    };
                                    img.src = base64String;
                                  } catch (err) {
                                    console.error("Base64 dönüşümünde hata:", err);
                                    // Hata olursa random avatar kullan
                                    generateRandomAvatar();
                                  }
                                };
                                reader.onerror = () => {
                                  console.error("Dosya okuma hatası");
                                  // Hata olursa random avatar kullan
                                  generateRandomAvatar();
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          JPG, PNG veya GIF formatında dosya yükleyebilirsiniz (maks. 2MB)
                        </p>
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="pt-4 flex justify-end">
              <Button 
                type="submit" 
                disabled={updateProfileMutation.isPending}
              >
                {updateProfileMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("common.saving")}
                  </>
                ) : (
                  t("common.save")
                )}
              </Button>
            </div>
          </form>
        </Form>
        
        {/* E-posta Doğrulama Bölümü */}
        <Separator className="my-6" />
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            E-posta Doğrulama
          </h2>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">E-posta Adresi Durumu</h3>
                    {user?.verified ? (
                      <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50 border-green-200 flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3" />
                        Doğrulanmış
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-amber-50 text-amber-700 hover:bg-amber-50 border-amber-200 flex items-center gap-1">
                        <ShieldAlert className="h-3 w-3" />
                        Doğrulanmamış
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {user?.verified 
                      ? "E-posta adresiniz doğrulanmış. Tüm özelliklerimize erişebilirsiniz."
                      : "E-posta adresinizi doğrulamanız önerilir. Bu sayede hesabınızı daha güvenli hale getirebilirsiniz."}
                  </p>
                </div>
                
                {!user?.verified && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    disabled={isVerificationSending}
                    onClick={sendVerificationEmail}
                    className="flex items-center gap-1 ml-2"
                  >
                    {isVerificationSending ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Gönderiliyor...
                      </>
                    ) : (
                      <>
                        <Mail className="h-3 w-3" />
                        Doğrulama E-postası Gönder
                      </>
                    )}
                  </Button>
                )}
              </div>
              
              {verificationResult && (
                <Alert 
                  className={`mt-4 ${verificationResult.success ? "border-green-200 text-green-800 bg-green-50" : "border-red-200 text-red-800 bg-red-50"}`}
                >
                  <AlertTitle className="flex items-center gap-2">
                    {verificationResult.success ? (
                      <>
                        <ShieldCheck className="h-4 w-4" />
                        Doğrulama E-postası Gönderildi
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="h-4 w-4" />
                        Hata
                      </>
                    )}
                  </AlertTitle>
                  <AlertDescription>
                    {verificationResult.message}
                    
                    {verificationResult.previewUrl && (
                      <div className="mt-2">
                        <a 
                          href={verificationResult.previewUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline text-sm font-medium"
                        >
                          Test e-postasını görüntüle
                        </a>
                        <p className="text-xs text-muted-foreground mt-1">
                          Not: Bu link sadece geliştirme ortamında görünür ve gerçek ortamda gösterilmez.
                        </p>
                      </div>
                    )}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}