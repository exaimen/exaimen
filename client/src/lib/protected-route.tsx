import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect, Route } from "wouter";
import MainLayout from "../layouts/MainLayout";
import { useEffect, useState } from "react";

interface ProtectedRouteProps {
  path: string;
  component: React.ComponentType;
}

export function ProtectedRoute({
  path,
  component: Component,
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user, isVerified } = useAuth();
  const [isLocalStorageChecked, setIsLocalStorageChecked] = useState(false);
  const [hasLocalStorageUser, setHasLocalStorageUser] = useState(false);
  
  // LocalStorage'da kullanıcı kaydı varsa, oturum açık olarak kabul et
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('exaimen_user');
      if (storedUser) {
        setHasLocalStorageUser(true);
        console.log("LocalStorage'dan kullanıcı verisi bulundu");
      } else {
        console.log("LocalStorage'da kullanıcı verisi bulunamadı");
      }
    } catch (error) {
      console.error("LocalStorage kontrolü sırasında hata:", error);
    } finally {
      setIsLocalStorageChecked(true);
    }
  }, []);

  // API ve LocalStorage kontrolleri tamamlanana kadar yükleniyor göster
  if (isLoading || !isLocalStorageChecked) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-border" />
        </div>
      </Route>
    );
  }

  // Kullanıcı oturum açmamış mı kontrolü - localStorage varsa bypass et
  if (!isAuthenticated && !hasLocalStorageUser) {
    // ACİL YÖNLENDİRME KULLAN - window.location.replace
    console.log("Protected Route: Kullanıcı giriş yapmamış, ACİL YÖNLENDİRME: /auth");
    window.location.replace("/auth");
    return null;
  }
  
  // LocalStorage varsa authentication bypass - geçici test için
  if (hasLocalStorageUser) {
    console.log("Protected Route: LocalStorage kullanıcısı tespit edildi, erişim izni veriliyor");
  }
  
  // Kullanıcı doğrulama sayfasında mı kontrol et
  const isVerificationPage = window.location.pathname.includes('verify-email');
  
  // Eğer kullanıcı oturum açmışsa ve doğrulanmamışsa ve şu an doğrulama sayfasında değilse
  // TypeScript error fix: user değişkeni doğrudan erişilebilir olmalı
  const userData = user;
  if (userData && userData.provider === 'local' && !userData.verified && !isVerificationPage) {
    // Eğer zaten verify-email sayfasındaysa yönlendirme yapma
    if (window.location.pathname === '/verify-email') {
      return (
        <Route path={path}>
          <MainLayout>
            <Component />
          </MainLayout>
        </Route>
      );
    }
    
    console.log("Protected Route: Kullanıcı doğrulanmamış, ACİL YÖNLENDİRME: /verify-email");
    window.location.replace(`/verify-email?email=${encodeURIComponent(userData.email)}`);
    return null;
  }

  // Wrap protected routes with MainLayout
  return (
    <Route path={path}>
      <MainLayout>
        <Component />
      </MainLayout>
    </Route>
  );
}

export function PublicOnlyRoute({
  path,
  component: Component,
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const [isLocalStorageChecked, setIsLocalStorageChecked] = useState(false);
  const [hasLocalStorageUser, setHasLocalStorageUser] = useState(false);
  
  // LocalStorage'da kullanıcı kaydı varsa, oturum açık olarak kabul et
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('exaimen_user');
      if (storedUser) {
        setHasLocalStorageUser(true);
        console.log("PublicOnlyRoute: LocalStorage'da kullanıcı verisi bulundu");
      } else {
        console.log("PublicOnlyRoute: LocalStorage'da kullanıcı verisi bulunamadı");
      }
    } catch (error) {
      console.error("LocalStorage kontrolü sırasında hata:", error);
    } finally {
      setIsLocalStorageChecked(true);
    }
  }, []);
  
  // API ve LocalStorage kontrolleri tamamlanana kadar yükleniyor göster
  if (isLoading || !isLocalStorageChecked) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-border" />
        </div>
      </Route>
    );
  }

  // Eğer API'den isAuthenticated true VEYA localStorage'da kullanıcı varsa, dashboard'a yönlendir
  if (isAuthenticated || hasLocalStorageUser) {
    // ACİL YÖNLENDİRME KULLAN - window.location.replace
    console.log("PublicOnlyRoute: Kullanıcı zaten giriş yapmış, ACİL YÖNLENDİRME: /dashboard");
    window.location.replace("/dashboard");
    return null;
  }

  return (
    <Route path={path}>
      <Component />
    </Route>
  );
}