import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Language = {
  code: string;
  name: string;
  flag: string;
  nativeName: string;
};

export const languages: Language[] = [
  { code: "tr", name: "Turkish", flag: "🇹🇷", nativeName: "Türkçe" },
  { code: "en", name: "English", flag: "🇬🇧", nativeName: "English" },
  { code: "es", name: "Spanish", flag: "🇪🇸", nativeName: "Español" },
  { code: "ru", name: "Russian", flag: "🇷🇺", nativeName: "Русский" },
  { code: "az", name: "Azerbaijani", flag: "🇦🇿", nativeName: "Azərbaycan" },
  { code: "ar", name: "Arabic", flag: "🇸🇦", nativeName: "العربية" },
  { code: "fa", name: "Persian", flag: "🇮🇷", nativeName: "فارسی" },
  { code: "zh", name: "Chinese", flag: "🇨🇳", nativeName: "中文" },
  { code: "ja", name: "Japanese", flag: "🇯🇵", nativeName: "日本語" },
  { code: "ko", name: "Korean", flag: "🇰🇷", nativeName: "한국어" }
];

// TR dili için çeviriler
export const translations: Record<string, Record<string, string>> = {
  tr: {
    // Genel
    "app.name": "exaimen",
    "app.slogan": "Dünyanın ilk sosyal öğrenme platformu",
    
    // Navigasyon
    "nav.home": "Ana Sayfa",
    "nav.topics": "Konular",
    "nav.flashcards": "Kartlar",
    "nav.notes": "Notlar",
    "nav.focus": "Odaklan",
    "nav.explore": "Keşfet",
    "nav.profile": "Profil",
    "nav.stats": "İstatistikler",
    
    // Profil
    "profile.followers": "Takipçi",
    "profile.following": "Takip Edilen",
    "profile.posts": "Gönderiler",
    "profile.follow": "Takip Et",
    "profile.following.button": "Takip Ediliyor",
    "profile.edit": "Profil Düzenle",
    "profile.settings": "Kullanıcı Ayarları",
    "profile.language": "Dil Değiştir",
    "profile.countries": "Ülke Ayarları",
    "profile.likes": "Beğendiklerim",
    "profile.saved": "Kaydedilenler",
    "profile.logout": "Çıkış Yap",
    "profile.delete": "Hesabı Sil",
    "profile.generate.avatar": "Random Avatar Oluştur",
    "profile.avatar.url": "Profil Resmi URL'si",
    "profile.password.change": "Şifre (Değiştirmek istemiyorsanız boş bırakın)",
    "profile.new.password": "Yeni Şifre",
    "profile.update.success": "Profil bilgileriniz güncellendi.",
    
    // Formlar
    "form.save": "Kaydet",
    "form.cancel": "İptal",
    "form.delete": "Sil",
    "form.create": "Oluştur",
    "form.edit": "Düzenle",
    "form.search": "Ara",
    
    // Bildirimler
    "toast.success": "Başarılı!",
    "toast.error": "Hata",
    "toast.warning": "Uyarı",
    "toast.info": "Bilgi",
    
    // Genel
    "common.save": "Kaydet",
    "common.saving": "Kaydediliyor...",
    "common.success": "Başarılı!",
    "common.error": "Hata",
    "common.select.language": "Uygulamanın dilini seçin",
    "auth.login.required": "Oturum açmanız gerekiyor",
    
    // Paylaşım
    "post.create": "Paylaş",
    "post.placeholder": "Ne düşünüyorsun? Konularını veya kartlarını paylaşabilirsin...",
    "post.add.image": "Resim Ekle",
    "post.sharing": "Paylaşılıyor...",
    
    // Kartlar
    "card.question": "Soru",
    "card.answer": "Cevap",
    "card.show.answer": "Cevabı Göster",
    "card.next": "Sonraki",
    "card.easy": "Kolay",
    "card.medium": "Orta",
    "card.hard": "Zor",
    
    // Konular
    "topic.new": "Yeni Konu",
    "topic.subtopic": "Alt Konu",
    "topic.edit": "Konuyu Düzenle",
    "topic.delete": "Konuyu Sil",
    
    // Giriş/Kayıt
    "auth.login": "Giriş Yap",
    "auth.register": "Kaydol",
    "auth.logout": "Çıkış Yap",
    "auth.username": "Kullanıcı Adı",
    "auth.password": "Şifre",
    "auth.email": "E-posta",
    "auth.name": "Ad Soyad",
    
    // Ülke ayarları
    "country.title": "Ülke Ayarları",
    "country.description": "Takip etmek istediğiniz ülkelerdeki eğitim içeriklerini seçin.",
    "country.primary": "Ana Ülke",
    
    // Onay kutuları
    "confirm.delete.title": "Silmek istediğinize emin misiniz?",
    "confirm.delete.description": "Bu işlem geri alınamaz.",
    "confirm.logout.title": "Çıkış yapmak istediğinize emin misiniz?",
    "confirm.delete.account.title": "Hesabınızı silmek istediğinize emin misiniz?",
    "confirm.delete.account.description": "Bu işlem geri alınamaz. Hesabınız ve tüm verileriniz kalıcı olarak silinecektir."
  },
  
  // İngilizce çeviriler
  en: {
    // General
    "app.name": "exaimen",
    "app.slogan": "World's first social learning platform",
    
    // Navigation
    "nav.home": "Home",
    "nav.topics": "Topics",
    "nav.flashcards": "Flashcards",
    "nav.notes": "Notes",
    "nav.focus": "Focus",
    "nav.explore": "Explore",
    "nav.profile": "Profile",
    "nav.stats": "Statistics",
    
    // Profile
    "profile.followers": "Followers",
    "profile.following": "Following",
    "profile.posts": "Posts",
    "profile.follow": "Follow",
    "profile.following.button": "Following",
    "profile.edit": "Edit Profile",
    "profile.settings": "User Settings",
    "profile.language": "Change Language",
    "profile.countries": "Country Settings",
    "profile.likes": "Likes",
    "profile.saved": "Saved",
    "profile.logout": "Log Out",
    "profile.delete": "Delete Account",
    "profile.generate.avatar": "Generate Random Avatar",
    "profile.avatar.url": "Profile Picture URL",
    "profile.password.change": "Password (Leave empty if you don't want to change)",
    "profile.new.password": "New Password",
    "profile.update.success": "Your profile has been updated successfully.",
    
    // Forms
    "form.save": "Save",
    "form.cancel": "Cancel",
    "form.delete": "Delete",
    "form.create": "Create",
    "form.edit": "Edit",
    "form.search": "Search",
    
    // Notifications
    "toast.success": "Success!",
    "toast.error": "Error",
    "toast.warning": "Warning",
    "toast.info": "Info",
    
    // Common
    "common.save": "Save",
    "common.saving": "Saving...",
    "common.success": "Success!",
    "common.error": "Error",
    "common.select.language": "Select the language for the application",
    "auth.login.required": "You must be logged in",
    
    // Sharing
    "post.create": "Post",
    "post.placeholder": "What's on your mind? Share your topics or flashcards...",
    "post.add.image": "Add Image",
    "post.sharing": "Posting...",
    
    // Flashcards
    "card.question": "Question",
    "card.answer": "Answer",
    "card.show.answer": "Show Answer",
    "card.next": "Next",
    "card.easy": "Easy",
    "card.medium": "Medium",
    "card.hard": "Hard",
    
    // Topics
    "topic.new": "New Topic",
    "topic.subtopic": "Subtopic",
    "topic.edit": "Edit Topic",
    "topic.delete": "Delete Topic",
    
    // Auth
    "auth.login": "Log In",
    "auth.register": "Register",
    "auth.logout": "Log Out",
    "auth.username": "Username",
    "auth.password": "Password",
    "auth.email": "Email",
    "auth.name": "Full Name",
    
    // Country settings
    "country.title": "Country Settings",
    "country.description": "Select educational content from countries you want to follow.",
    "country.primary": "Primary Country",
    
    // Confirmations
    "confirm.delete.title": "Are you sure you want to delete?",
    "confirm.delete.description": "This action cannot be undone.",
    "confirm.logout.title": "Are you sure you want to log out?",
    "confirm.delete.account.title": "Are you sure you want to delete your account?",
    "confirm.delete.account.description": "This action cannot be undone. Your account and all your data will be permanently deleted."
  }
};

// Diğer diller için çeviriler burada eklenebilir
// Şimdilik sadece Türkçe ve İngilizce ekledim, diğerleri istendiğinde eklenebilir

type LanguageContextType = {
  currentLanguage: Language;
  setLanguage: (code: string) => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [currentLanguage, setCurrentLanguage] = useState<Language>(languages[0]); // Default TR
  
  // Sayfa yüklendiğinde localStorage'dan dil ayarını al
  useEffect(() => {
    const savedLanguage = localStorage.getItem("language");
    if (savedLanguage) {
      const lang = languages.find(l => l.code === savedLanguage);
      if (lang) {
        setCurrentLanguage(lang);
      }
    }
  }, []);
  
  // Dili değiştirme fonksiyonu
  const setLanguage = (code: string) => {
    const lang = languages.find(l => l.code === code);
    if (lang) {
      setCurrentLanguage(lang);
      localStorage.setItem("language", code);
      // Diğer bileşenlerin değişikliği farketmesi için burada bir event tetikleyebiliriz
      document.dispatchEvent(new Event('languageChanged'));
    }
  };
  
  // Çeviri fonksiyonu
  const t = (key: string): string => {
    const languageTranslations = translations[currentLanguage.code] || translations.tr;
    return languageTranslations[key] || key;
  };
  
  return (
    <LanguageContext.Provider value={{ currentLanguage, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

// Hook
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}