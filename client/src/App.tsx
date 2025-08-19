import React from "react";
import { Switch, Route, Redirect } from "wouter";
import NotFound from "@/pages/not-found";
import MainLayout from "./layouts/MainLayout";
import MyFlashcards from "./pages/MyFlashcards";
import Explore from "./pages/Explore";
import Search from "./pages/Search";
import FocusMode from "./pages/FocusMode";
import IsoGridTest from "./pages/iso-grid";
import Profile from "./pages/Profile";
import ProfileSettings from "./pages/ProfileSettings";
import CountrySettings from "./pages/CountrySettings";
import LikedTopics from "./pages/LikedTopics";
import SavedTopics from "./pages/SavedTopics";
import MoodTracker from "./pages/MoodTracker";
import Statistics from "./pages/Statistics";
import TodoList from "./pages/TodoList";
import LandingPage from "./pages/landing-page";
import AuthPage from "./pages/auth-page";
import AuthTest from "./pages/auth-test";
import VerifyEmail from "./pages/VerifyEmail";
import City from "./pages/City";
import NewCity from "./pages/NewCity";
import SimpleCity from "./pages/SimpleCity";
import BasicCity from "./pages/BasicCity";
import MobileCity from "./pages/MobileCity";
import { AppProvider } from "./context/AppContext";
import { WebSocketProvider } from "./context/WebSocketContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ThemeProvider } from "./context/ThemeContext";
import { FocusSessionProvider } from "./context/FocusSessionContext";
import { ProtectedRoute, PublicOnlyRoute } from "./lib/protected-route";
import { AuthProvider, useAuth } from "./hooks/use-auth";
import { Loader2 } from "lucide-react";

// Home component to conditionally render content based on auth status
function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();
  
  console.log("Home component: auth state", { isAuthenticated, isLoading, user });
  
  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-border" />
      </div>
    );
  }
  
  // Redirect authenticated users directly to dashboard
  if (isAuthenticated) {
    console.log("Home: User is authenticated, ACİL YÖNLENDİRME: /dashboard");
    window.location.replace("/dashboard");
    return null;
  }
  
  // Show landing page for non-authenticated users
  return <LandingPage />;
}

function Router() {
  // Use simple routing with explicit auth state handling
  return (
    <Switch>
      {/* Protected routes that require authentication */}
      <ProtectedRoute path="/dashboard" component={MyFlashcards} />
      <ProtectedRoute path="/my-flashcards" component={MyFlashcards} />
      <ProtectedRoute path="/explore" component={Explore} />
      <ProtectedRoute path="/search" component={Search} />
      <ProtectedRoute path="/focus" component={FocusMode} />
      <Route path="/city" component={City} />
      <Route path="/test" component={IsoGridTest} />
      <ProtectedRoute path="/profile" component={Profile} />
      <ProtectedRoute path="/profile/:userId" component={Profile} />
      <ProtectedRoute path="/liked" component={LikedTopics} />
      <ProtectedRoute path="/saved" component={SavedTopics} />
      <ProtectedRoute path="/mood" component={MoodTracker} />
      <ProtectedRoute path="/statistics" component={Statistics} />
      <ProtectedRoute path="/todos" component={TodoList} />
      <ProtectedRoute path="/settings/profile" component={ProfileSettings} />
      <ProtectedRoute path="/settings/countries" component={CountrySettings} />
      <ProtectedRoute path="/liked" component={() => <Redirect to="/profile" />} />
      <ProtectedRoute path="/saved" component={() => <Redirect to="/profile" />} />
      
      {/* Public routes */}
      <PublicOnlyRoute path="/auth" component={AuthPage} />
      <Route path="/auth-callback">
        <React.Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
          {React.createElement(React.lazy(() => import("./pages/auth-callback")))}
        </React.Suspense>
      </Route>
      <Route path="/auth-test" component={AuthTest} />
      <Route path="/verify-email" component={VerifyEmail} />
      
      {/* Root path - directly checks auth state and redirects as needed */}
      <Route path="/">
        {() => {
          const { isAuthenticated, isLoading } = useAuth();
          console.log("Route / mounted with auth state:", { isAuthenticated, isLoading });
          
          if (isLoading) {
            return (
              <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-border" />
              </div>
            );
          }
          
          if (isAuthenticated) {
            console.log("/ route ACİL YÖNLENDİRME: /dashboard");
            window.location.replace("/dashboard");
            return null;
          }
          
          return <LandingPage />;
        }}
      </Route>
      
      {/* 404 route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Firebase yönlendirme sonuçlarını kontrol et
  React.useEffect(() => {
    async function checkRedirectResult() {
      try {
        const { getAuthRedirectResult } = await import("./lib/firebase");
        const result = await getAuthRedirectResult();
        
        // Firebase yönlendirme sonucunda kullanıcı varsa
        if (result && result.user) {
          console.log("Firebase yönlendirme sonucu alındı", result.user);
          
          // useAuth hookunu doğrudan kullanamadığımız için
          // sosyal giriş için gerekli bilgileri backend'e gönderme işlemi
          const user = result.user;
          const socialUserData = {
            provider: "google", // Sonuçtan providerID alınabilir
            providerId: user.uid,
            email: user.email || "",
            displayName: user.displayName || "",
            avatarUrl: user.photoURL || ""
          };
          
          // API isteği gönder
          fetch("/api/social-login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(socialUserData),
            credentials: "include"
          })
          .then(response => response.json())
          .then(data => {
            if (data.success) {
              console.log("Sosyal giriş başarılı, oturum açıldı");
              // Kullanıcı verilerini localStorage'a kaydet
              localStorage.setItem('exaimen_user', JSON.stringify(data));
              
              // Yönlendirme
              console.log("ACİL YÖNLENDİRME: /dashboard");
              window.location.replace("/dashboard");
            } else {
              console.error("Sosyal giriş başarısız:", data.message);
            }
          })
          .catch(error => {
            console.error("Sosyal giriş API hatası:", error);
          });
        }
      } catch (error) {
        console.error("Firebase yönlendirme sonucu kontrol edilirken hata:", error);
      }
    }
    
    checkRedirectResult();
  }, []);
  
  return (
    <ThemeProvider defaultTheme="light" storageKey="exaimen-ui-theme">
      <AuthProvider>
        <LanguageProvider>
          <AppProvider>
            <WebSocketProvider>
              <FocusSessionProvider>
                <Router />
              </FocusSessionProvider>
            </WebSocketProvider>
          </AppProvider>
        </LanguageProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
