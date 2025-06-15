import { useAppContext } from "@/context/AppContext";
import { useLocation } from "wouter";
import { useLanguage } from "@/context/LanguageContext";

export default function MobileNavigation() {
  const { selectedTab, setSelectedTab } = useAppContext();
  const [_, setLocation] = useLocation();
  const { t } = useLanguage();

  const handleTabChange = (tab: string, path: string) => {
    setSelectedTab(tab);
    setLocation(path);
  };
  
  // Flashcards sayfasına tıklandığında ana konular sayfasına gitsin
  const navigateToFlashcards = () => {
    setSelectedTab("my-flashcards");
    setLocation("/");
    
    // Daha güçlü bir yönlendirme yaklaşımı - zaman damgası ile
    const timestamp = new Date().getTime();
    localStorage.setItem("navigate_to_home", timestamp.toString());
    
    // Kullanıcı deneyimini iyileştirmek için kısa bir gecikme sonrası sayfayı yeniden yükleyelim
    // Bu sayfanın tamamen yeniden yüklenmesini sağlar ve context'in sıfırlanmasına yardımcı olur
    setTimeout(() => {
      window.location.href = "/";
    }, 100);
  };

  return (
    <div className="md:hidden bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 fixed bottom-0 left-0 right-0 z-10">
      <nav className="flex justify-between">
        <button 
          className={`flex-1 py-3 flex flex-col items-center justify-center text-xs font-medium ${
            selectedTab === "my-flashcards"
              ? "text-primary border-t-2 border-primary"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
          }`}
          onClick={navigateToFlashcards}
        >
          <i className="ri-file-list-line text-xl mb-1"></i>
          <span>{t("nav.flashcards")}</span>
        </button>
        <button 
          className={`flex-1 py-3 flex flex-col items-center justify-center text-xs font-medium ${
            selectedTab === "explore"
              ? "text-primary border-t-2 border-primary"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
          }`}
          onClick={() => handleTabChange("explore", "/explore")}
        >
          <i className="ri-compass-line text-xl mb-1"></i>
          <span>{t("nav.explore")}</span>
        </button>
        <button 
          className={`flex-1 py-3 flex flex-col items-center justify-center text-xs font-medium ${
            selectedTab === "focus"
              ? "text-primary border-t-2 border-primary"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
          }`}
          onClick={() => handleTabChange("focus", "/focus")}
        >
          <i className="ri-timer-line text-xl mb-1"></i>
          <span>{t("nav.focus")}</span>
        </button>
        <button 
          className={`flex-1 py-3 flex flex-col items-center justify-center text-xs font-medium ${
            selectedTab === "city"
              ? "text-primary border-t-2 border-primary"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
          }`}
          onClick={() => handleTabChange("city", "/city")}
        >
          <i className="ri-building-line text-xl mb-1"></i>
          <span>{t("nav.city")}</span>
        </button>
        <button 
          className={`flex-1 py-3 flex flex-col items-center justify-center text-xs font-medium ${
            selectedTab === "profile"
              ? "text-primary border-t-2 border-primary"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
          }`}
          onClick={() => handleTabChange("profile", "/profile")}
        >
          <i className="ri-user-line text-xl mb-1"></i>
          <span>{t("nav.profile")}</span>
        </button>
      </nav>
    </div>
  );
}
