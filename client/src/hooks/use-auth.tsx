import { createContext, ReactNode, useContext } from "react";
import {
  useQuery,
  useMutation,
  UseMutationResult,
} from "@tanstack/react-query";
import { User, insertUserSchema } from "@shared/schema";
import { getQueryFn, apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  loginMutation: UseMutationResult<User, Error, LoginData>;
  logoutMutation: UseMutationResult<void, Error, void>;
  registerMutation: UseMutationResult<User, Error, RegisterDataInput>;
  isAuthenticated: boolean;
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
  const {
    data: user,
    error,
    isLoading,
  } = useQuery<User | null, Error>({
    queryKey: ["/api/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
    initialData: null,
  });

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
    onSuccess: (user: User) => {
      queryClient.setQueryData(["/api/user"], user);
      toast({
        title: "Giriş başarılı",
        description: "Hoşgeldiniz! Panele yönlendiriliyorsunuz.",
        duration: 3000, // 3 saniye sonra otomatik kapanır
      });
      // Anasayfaya yönlendir
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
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
    onSuccess: (user: User) => {
      queryClient.setQueryData(["/api/user"], user);
      toast({
        title: "Kayıt başarılı",
        description: "Hesabınız oluşturuldu ve giriş yapıldı.",
        duration: 3000, // 3 saniye sonra otomatik kapanır
      });
      // Anasayfaya yönlendir
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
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
      await apiRequest("POST", "/api/logout");
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/user"], null);
      toast({
        title: "Çıkış yapıldı",
        description: "Başarıyla çıkış yaptınız.",
        duration: 3000, // 3 saniye sonra otomatik kapanır
      });
      // Giriş sayfasına yönlendir
      setTimeout(() => {
        window.location.href = "/auth";
      }, 500);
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

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        error,
        loginMutation,
        logoutMutation,
        registerMutation,
        isAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}