// Firebase Configuration
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  OAuthProvider,
  signInWithPopup, 
  signInWithRedirect, 
  getRedirectResult 
} from "firebase/auth";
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

// Firebase konfigürasyon gerçek mod
console.log("Firebase konfigürasyonu:", {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ? "Tanımlı" : "Eksik",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ? "Tanımlı" : "Eksik",
  appId: import.meta.env.VITE_FIREBASE_APP_ID ? "Tanımlı" : "Eksik",
});

// API anahtarlarını tam olarak göster (debug amaçlı)
console.log("Firebase API Anahtarı:", import.meta.env.VITE_FIREBASE_API_KEY);
console.log("Firebase Project ID:", import.meta.env.VITE_FIREBASE_PROJECT_ID);
console.log("Firebase App ID:", import.meta.env.VITE_FIREBASE_APP_ID);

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

// Apple için provider oluştur ve yapılandır
export const appleProvider = new OAuthProvider('apple.com');
// Ek kimlik bilgileri ve kapsamlar ekle
appleProvider.addScope('email'); // E-posta izni iste
appleProvider.addScope('name'); // Ad bilgisi izni iste
appleProvider.setCustomParameters({
  // Yönlendirme sonrası dönülecek URL formatını belirle
  locale: 'tr_TR'
});

// Sosyal giriş işlemleri için genel fonksiyon
export async function signInWithProvider(provider: string, redirect = false) {
  try {
    // Firebase yapılandırmasını kontrol et
    const currentDomain = window.location.origin;
    console.log(`Mevcut uygulama domainimiz (${provider} için):`, currentDomain);
    
    // Dinamik olarak geri dönüş URL'sini belirle
    const redirectUrl = `${currentDomain}/auth-callback`;
    console.log(`Geri dönüş URL'si (${provider} için):`, redirectUrl);
    
    // Provider'ı belirle
    let authProvider;
    
    if (provider.toLowerCase() === 'google') {
      authProvider = googleProvider;
      // Auth provider'a özel parametreler ekle - her sefer yeni belirle
      googleProvider.setCustomParameters({
        login_hint: 'Lütfen bir Google hesabı seçin',
        prompt: 'select_account',
        redirect_uri: redirectUrl
      });
    } else if (provider.toLowerCase() === 'apple') {
      authProvider = appleProvider;
      // Apple'a özel ayarlar
      appleProvider.setCustomParameters({
        locale: 'tr_TR',
        redirect_uri: redirectUrl
      });
    } else {
      throw new Error(`Desteklenmeyen giriş yöntemi: ${provider}`);
    }
    
    if (redirect) {
      // Yönlendirme ile giriş yap (mobil için daha iyi)
      console.log(`${provider} ile redirect giriş yapılıyor...`);
      await signInWithRedirect(auth, authProvider);
      // signInWithRedirect aslında bir Promise<void> döndürür
      return null;
    } else {
      // Popup ile giriş yap (masaüstü için daha iyi)
      console.log(`${provider} ile popup giriş yapılıyor...`);
      const result = await signInWithPopup(auth, authProvider);
      console.log(`${provider} popup sonucu alındı:`, result);
      return result;
    }
  } catch (error) {
    console.error(`${provider} girişi hatası:`, error);
    throw error;
  }
}

// Google girişi için kolaylık fonksiyonu
export async function signInWithGoogle(redirect = false) {
  return signInWithProvider('google', redirect);
}

// Apple girişi için kolaylık fonksiyonu
export async function signInWithApple(redirect = false) {
  return signInWithProvider('apple', redirect);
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