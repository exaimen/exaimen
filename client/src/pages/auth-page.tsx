import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, Mail, Lock, Key, User, AlertCircle } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { SiApple } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import CountrySelector from "@/components/CountrySelector";
import { ThemeToggle } from "@/components/ThemeToggle";

const loginSchema = z.object({
  username: z.string().min(3, "Kullanıcı adı en az 3 karakter olmalıdır"),
  password: z.string().min(4, "Şifre en az 4 karakter olmalıdır"),
  rememberMe: z.boolean().optional().default(false)
});

const registerSchema = z.object({
  username: z.string().min(3, "Kullanıcı adı en az 3 karakter olmalıdır"),
  email: z.string().email("Geçerli bir e-posta adresi giriniz"),
  displayName: z.string().min(3, "Görünen ad en az 3 karakter olmalıdır"),
  password: z.string().min(6, "Şifre en az 6 karakter olmalıdır"),
  passwordConfirm: z.string(),
  avatarUrl: z.string().optional(),
  provider: z.string().optional().default("local"),
  providerId: z.string().optional().nullable(),
}).refine(data => data.password === data.passwordConfirm, {
  message: "Şifreler eşleşmiyor",
  path: ["passwordConfirm"],
});

const resetPasswordSchema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi girin"),
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;
type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<string>("login");
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
  const [selectedCountries, setSelectedCountries] = useState<{value: string, label: string, flag: string}[]>([]);
  const { loginMutation, registerMutation, resetPasswordMutation, socialLogin, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // React Hook Form for login
  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      rememberMe: false,
    },
  });
  
  // React Hook Form for password reset
  const resetPasswordForm = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  // React Hook Form for registration
  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      displayName: "",
      password: "",
      passwordConfirm: "",
      avatarUrl: "",
      provider: "local",
      providerId: null,
    },
  });

  // Redirect to dashboard using useEffect if authenticated
  // Kullanıcı giriş yapmışsa dashboard'a yönlendir
  useEffect(() => {
    if (isAuthenticated) {
      console.log("Auth page: User is authenticated, redirecting to dashboard...");
      window.location.href = "/dashboard";
    }
  }, [isAuthenticated]);

  // Basit login işlemi, oturum durumu useAuth hook tarafından yönetilecek
  const onLoginSubmit = (data: LoginFormData) => {
    console.log("Login submit with data:", data);
    loginMutation.mutate(data);
  };

  // Basit kayıt işlemi, oturum durumu useAuth hook tarafından yönetilecek
  const onRegisterSubmit = (data: RegisterFormData) => {
    console.log("Register submit with data:", data);
    console.log("Selected countries:", selectedCountries);
    
    // Create the registration data including passwordConfirm
    const registrationData = {
      ...data,
      // Default avatar if not provided
      avatarUrl: data.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.username}`,
      // Ülke seçimlerini ekle - ileride apiye gönderilecek
      selectedCountries
    };
    
    registerMutation.mutate(registrationData);
    
    // Kayıt işlemi tamamlandıktan sonra ülke verilerini kaydetmek için API çağrısı
    // EKLEME: Kullanıcı oluşturulduktan sonra ülke-kullanıcı ilişkisini kaydetme
    // /api/user-countries endpointi oluşturulacak
  };
  
  // Bu satır ve aşağısında yapılan değişiklikler kaldırıldı

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        duration: 0.5,
        when: "beforeChildren",
        staggerChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { duration: 0.5 }
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Theme toggle in top right corner */}
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      <main className="flex flex-1 items-center justify-center p-4 md:p-8">
        <motion.div 
          className="grid w-full max-w-6xl gap-6 lg:grid-cols-2"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Left side: Auth Forms */}
          <motion.div variants={itemVariants} className="flex items-center">
            <Card className="w-full">
              <CardHeader>
                <CardTitle>exaimen</CardTitle>
                <CardDescription>
                  {activeTab === "login" 
                    ? "Hesabınıza giriş yapın ve öğrenmeye devam edin." 
                    : "Hemen ücretsiz üye olun ve öğrenmeye başlayın."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="login" onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-2 mb-4">
                    <TabsTrigger value="login">Giriş Yap</TabsTrigger>
                    <TabsTrigger value="register">Kayıt Ol</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="login">
                    <Form {...loginForm}>
                      <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                        <FormField
                          control={loginForm.control}
                          name="username"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Kullanıcı Adı</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <User className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                  <Input className="pl-9" placeholder="kullaniciadi" {...field} />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={loginForm.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <div className="flex items-center justify-between">
                                <FormLabel>Şifre</FormLabel>
                                <Dialog open={resetPasswordOpen} onOpenChange={setResetPasswordOpen}>
                                  <DialogTrigger asChild>
                                    <Button variant="link" className="p-0 h-auto text-xs">Şifremi Unuttum</Button>
                                  </DialogTrigger>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>Şifre Sıfırlama</DialogTitle>
                                      <DialogDescription>
                                        E-posta adresinizi girin, size şifre sıfırlama bağlantısı göndereceğiz.
                                      </DialogDescription>
                                    </DialogHeader>
                                    <Form {...resetPasswordForm}>
                                      <form 
                                        onSubmit={resetPasswordForm.handleSubmit((data) => {
                                          resetPasswordMutation.mutate(data);
                                          setResetPasswordOpen(false);
                                          resetPasswordForm.reset();
                                        })} 
                                        className="space-y-4"
                                      >
                                        <FormField
                                          control={resetPasswordForm.control}
                                          name="email"
                                          render={({ field }) => (
                                            <FormItem>
                                              <FormLabel>E-posta Adresi</FormLabel>
                                              <FormControl>
                                                <div className="relative">
                                                  <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                                  <Input className="pl-9" placeholder="ornek@email.com" {...field} />
                                                </div>
                                              </FormControl>
                                              <FormMessage />
                                            </FormItem>
                                          )}
                                        />
                                        <Button 
                                          type="submit" 
                                          className="w-full"
                                          disabled={resetPasswordMutation.isPending}
                                        >
                                          {resetPasswordMutation.isPending ? (
                                            <>
                                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                              İşleniyor...
                                            </>
                                          ) : (
                                            "Sıfırlama Bağlantısı Gönder"
                                          )}
                                        </Button>
                                      </form>
                                    </Form>
                                  </DialogContent>
                                </Dialog>
                              </div>
                              <FormControl>
                                <div className="relative">
                                  <Lock className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                  <Input className="pl-9" type="password" placeholder="••••••" {...field} />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={loginForm.control}
                          name="rememberMe"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md p-4 bg-muted/40">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                              <div className="space-y-1 leading-none">
                                <FormLabel className="text-sm font-normal">
                                  Beni hatırla
                                </FormLabel>
                                <FormDescription className="text-xs">
                                  30 gün boyunca oturumunuz açık kalır
                                </FormDescription>
                              </div>
                            </FormItem>
                          )}
                        />
                        
                        <Button 
                          type="submit" 
                          className="w-full"
                          disabled={loginMutation.isPending}
                        >
                          {loginMutation.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Giriş Yapılıyor...
                            </>
                          ) : (
                            "Giriş Yap"
                          )}
                        </Button>
                        
                        <div className="relative my-4">
                          <div className="absolute inset-0 flex items-center">
                            <Separator className="w-full" />
                          </div>
                          <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                              Veya şununla devam et
                            </span>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => socialLogin("Google")}
                            className="flex items-center justify-center gap-2"
                          >
                            <FcGoogle className="h-5 w-5" />
                            <span>Google</span>
                          </Button>
                          <Button 
                            type="button" 
                            variant="outline"
                            onClick={() => socialLogin("Apple")}
                            className="flex items-center justify-center gap-2"
                          >
                            <SiApple className="h-5 w-5" />
                            <span>Apple</span>
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </TabsContent>
                  
                  <TabsContent value="register">
                    <Form {...registerForm}>
                      <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                        <FormField
                          control={registerForm.control}
                          name="username"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Kullanıcı Adı</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <User className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                  <Input className="pl-9" placeholder="kullaniciadi" {...field} />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={registerForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>E-posta Adresi</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                  <Input className="pl-9" type="email" placeholder="ornek@email.com" {...field} />
                                </div>
                              </FormControl>
                              <FormDescription className="text-xs">
                                Şifre sıfırlama için gereklidir
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={registerForm.control}
                          name="displayName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Görünen Ad</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <User className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                  <Input className="pl-9" placeholder="Ad Soyad" {...field} />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={registerForm.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Şifre</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Lock className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                  <Input className="pl-9" type="password" placeholder="••••••" {...field} />
                                </div>
                              </FormControl>
                              <FormDescription className="text-xs">
                                En az 6 karakter uzunluğunda olmalıdır
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={registerForm.control}
                          name="passwordConfirm"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Şifre Tekrar</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Key className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                  <Input className="pl-9" type="password" placeholder="••••••" {...field} />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormItem>
                          <FormLabel>Eğitim Sistemi Ülkeleri</FormLabel>
                          <FormDescription>
                            Görüntülemek istediğiniz ülkelerin eğitim sistemlerini seçin. Birden fazla ülke seçebilirsiniz.
                          </FormDescription>
                          <CountrySelector 
                            onSelect={setSelectedCountries}
                            maxSelections={5}
                            placeholder="Ülke seçin"
                          />
                        </FormItem>
                        
                        <Button 
                          type="submit" 
                          className="w-full"
                          disabled={registerMutation.isPending}
                        >
                          {registerMutation.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Kayıt Yapılıyor...
                            </>
                          ) : (
                            "Kayıt Ol"
                          )}
                        </Button>
                        
                        <div className="relative my-4">
                          <div className="absolute inset-0 flex items-center">
                            <Separator className="w-full" />
                          </div>
                          <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                              Veya şununla kayıt ol
                            </span>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => socialLogin("Google")}
                            className="flex items-center justify-center gap-2"
                          >
                            <FcGoogle className="h-5 w-5" />
                            <span>Google</span>
                          </Button>
                          <Button 
                            type="button" 
                            variant="outline"
                            onClick={() => socialLogin("Apple")}
                            className="flex items-center justify-center gap-2"
                          >
                            <SiApple className="h-5 w-5" />
                            <span>Apple</span>
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </motion.div>

          {/* Right side: Hero Image and text */}
          <motion.div 
            variants={itemVariants}
            className="hidden flex-col justify-center space-y-6 rounded-2xl bg-gradient-to-b from-primary/20 to-muted/30 p-10 lg:flex"
          >
            <div className="space-y-2">
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl/tight">
                Öğrenmenin Yeni Yolu
              </h1>
              <p className="text-muted-foreground md:text-lg/relaxed lg:text-base/relaxed xl:text-lg/relaxed">
                Akıllı flashcardlar, kişiselleştirilmiş tekrar zamanlamaları ve detaylı istatistiklerle
                öğrenmeyi daha etkili ve keyifli hale getirin.
              </p>
            </div>
            
            <div className="grid gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-primary"
                  >
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
                <div>Akıllı tekrarlama sistemi</div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-primary"
                  >
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
                <div>Sınırsız düzeyde konu organizasyonu</div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-primary"
                  >
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
                <div>Sosyal öğrenme özellikleri</div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-primary"
                  >
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
                <div>Detaylı ilerleme analitikleri</div>
              </div>
            </div>
            
            <div className="flex items-center justify-center p-4">
              <div className="w-full max-w-sm rounded-xl bg-gradient-to-b from-primary/40 via-primary/20 to-muted p-8 shadow-lg">
                <div className="flex flex-col items-center justify-center space-y-2 text-center">
                  <div className="rounded-full bg-white p-2">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-6 w-6 text-primary"
                    >
                      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path>
                      <path d="m9 12 2 2 4-4"></path>
                    </svg>
                  </div>
                  <div className="text-xl font-medium">Hemen Ücretsiz Deneyin</div>
                  <div className="text-sm text-muted-foreground">
                    Tüm özelliklere 30 gün boyunca ücretsiz erişim.
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}