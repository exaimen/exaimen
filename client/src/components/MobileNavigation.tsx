import { useAppContext } from "@/context/AppContext";
import { useLocation } from "wouter";
import { useTranslation } from "@/hooks/useTranslation";

export default function MobileNavigation() {
  const { selectedTab, setSelectedTab } = useAppContext();
  const [_, setLocation] = useLocation();
  const { t } = useTranslation();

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
    <div className="block md:hidden bg-white border-t border-gray-200 fixed bottom-0 left-0 right-0 z-10">
      <nav className="flex justify-between">
        <button 
          className={`flex-1 py-3 flex flex-col items-center justify-center text-xs font-medium ${
            selectedTab === "my-flashcards"
              ? "text-primary border-t-2 border-primary"
              : "text-gray-500 hover:text-gray-900"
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
              : "text-gray-500 hover:text-gray-900"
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
              : "text-gray-500 hover:text-gray-900"
          }`}
          onClick={() => handleTabChange("focus", "/focus")}
        >
          <i className="ri-timer-line text-xl mb-1"></i>
          <span>{t("nav.focus")}</span>
        </button>
        <button 
          className={`flex-1 py-3 flex flex-col items-center justify-center text-xs font-medium ${
            selectedTab === "stats"
              ? "text-primary border-t-2 border-primary"
              : "text-gray-500 hover:text-gray-900"
          }`}
          onClick={() => handleTabChange("stats", "/statistics")}
        >
          <i className="ri-bar-chart-line text-xl mb-1"></i>
          <span>{t("nav.stats")}</span>
        </button>
        <button 
          className={`flex-1 py-3 flex flex-col items-center justify-center text-xs font-medium ${
            selectedTab === "profile"
              ? "text-primary border-t-2 border-primary"
              : "text-gray-500 hover:text-gray-900"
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
