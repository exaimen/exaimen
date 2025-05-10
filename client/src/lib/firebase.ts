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

// Google için provider oluştur
export const googleProvider = new GoogleAuthProvider();

// Kullanıcı giriş işlemleri
export async function signInWithGoogle(redirect = false) {
  try {
    if (redirect) {
      // Yönlendirme ile giriş yap (mobil için daha iyi)
      return await signInWithRedirect(auth, googleProvider);
    } else {
      // Popup ile giriş yap (masaüstü için daha iyi)
      const result = await signInWithPopup(auth, googleProvider);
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