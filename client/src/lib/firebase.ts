// Firebase Configuration
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult } from "firebase/auth";
import { useEffect } from "react";

// Firebase konfigürasyonu
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.appspot.com`,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Firebase uygulamasını başlat
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// DEV MODU: Test ortamında ise, Firebase'i emanet modunda çalıştır
// Bu, Firebase konsolunda yapılandırma gerektirmeden kimlik doğrulama işlemlerini test etmenizi sağlar
if (import.meta.env.DEV) {
  console.log("DEV MODU: Firebase Authentication test modunda çalışıyor");
  
  // localStorage'da test kullanıcısı oluştur
  const createMockUser = () => {
    return {
      uid: 'mock-uid-123456',
      email: 'test@example.com',
      displayName: 'Test Kullanıcı',
      photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=test-user',
      providerId: 'google.com',
    };
  };
  
  // Mock auth işlemi
  (window as any).mockGoogleSignIn = () => {
    const mockUser = createMockUser();
    // LocalStorage'a kullanıcı bilgilerini kaydet (gerçek Firebase'de olduğu gibi)
    localStorage.setItem('mockFirebaseUser', JSON.stringify(mockUser));
    return { user: mockUser };
  };
}

// Google için provider oluştur ve yapılandır
export const googleProvider = new GoogleAuthProvider();
// Ek kimlik bilgileri ve kapsamlar ekle
googleProvider.addScope('email'); // E-posta izni iste
googleProvider.addScope('profile'); // Profil bilgisi izni iste
googleProvider.setCustomParameters({
  // Google'ın hesap seçiciyi her zaman göstermesini sağla
  prompt: 'select_account',
  // Firebase konsolunda yetkili alanlar listesinde bu alanın eklendiğinden emin olun
  login_hint: 'Lütfen bir Google hesabı seçin'
});

// Kullanıcı giriş işlemleri
export async function signInWithGoogle(redirect = false) {
  try {
    // Firebase yapılandırmasını kontrol et
    const currentDomain = window.location.origin;
    console.log("Mevcut uygulama domainimiz:", currentDomain);
    
    // Dinamik olarak geri dönüş URL'sini belirle
    const redirectUrl = `${currentDomain}/auth-callback`;
    console.log("Geri dönüş URL'si:", redirectUrl);
    
    // Auth provider'a özel parametreler ekle - her sefer yeni belirle
    googleProvider.setCustomParameters({
      // Login hint, google'a kullanıcı seçmesi gerektiğini belirtir
      login_hint: 'Lütfen bir Google hesabı seçin',
      // Her seferinde hesap seçiciyi göster (popup ve redirect için)
      prompt: 'select_account',
      // Redirect sonrası dönülecek URL
      redirect_uri: redirectUrl
    });
    
    if (redirect) {
      // Yönlendirme ile giriş yap (mobil için daha iyi)
      console.log("Redirect ile giriş yapılıyor...");
      await signInWithRedirect(auth, googleProvider);
      // signInWithRedirect aslında bir Promise<void> döndürür
      return null;
    } else {
      // Popup ile giriş yap (masaüstü için daha iyi)
      console.log("Popup ile giriş yapılıyor...");
      const result = await signInWithPopup(auth, googleProvider);
      console.log("Popup sonucu alındı:", result);
      return result;
    }
  } catch (error) {
    console.error("Google girişi hatası:", error);
    throw error;
  }
}

// Yönlendirmeden sonra sonucu kontrol etmek için
export async function getAuthRedirectResult() {
  try {
    const result = await getRedirectResult(auth);
    return result;
  } catch (error) {
    console.error("Yönlendirme sonucu hatası:", error);
    throw error;
  }
}

// Çıkış yap
export function signOut() {
  return auth.signOut();
}

// Kullanıcı durumunu dinlemek için hook
export function useFirebaseAuth(callback: (user: any) => void) {
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      callback(user);
    });
    
    // Cleanup function
    return () => unsubscribe();
  }, [callback]);
}