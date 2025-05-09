import { useAppContext } from "@/context/AppContext";
import { useLocation } from "wouter";
import { useTranslation } from "@/hooks/useTranslation";

export default function DesktopNavigation() {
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
    <div className="hidden sm:block sm:mb-6">
      <nav className="flex justify-center border-b border-gray-200 pb-1">
        <div className="flex space-x-6">
          <button 
            className={`px-4 py-2 text-sm font-medium ${
              selectedTab === "my-flashcards"
                ? "text-primary border-b-2 border-primary -mb-[9px]"
                : "text-gray-500 hover:text-gray-800"
            }`}
            onClick={navigateToFlashcards}
          >
            {t("nav.flashcards")}
          </button>
          <button 
            className={`px-4 py-2 text-sm font-medium ${
              selectedTab === "explore"
                ? "text-primary border-b-2 border-primary -mb-[9px]"
                : "text-gray-500 hover:text-gray-800"
            }`}
            onClick={() => handleTabChange("explore", "/explore")}
          >
            {t("nav.explore")}
          </button>
          <button 
            className={`px-4 py-2 text-sm font-medium ${
              selectedTab === "focus"
                ? "text-primary border-b-2 border-primary -mb-[9px]"
                : "text-gray-500 hover:text-gray-800"
            }`}
            onClick={() => handleTabChange("focus", "/focus")}
          >
            {t("nav.focus")}
          </button>
          <button 
            className={`px-4 py-2 text-sm font-medium ${
              selectedTab === "stats"
                ? "text-primary border-b-2 border-primary -mb-[9px]"
                : "text-gray-500 hover:text-gray-800"
            }`}
            onClick={() => handleTabChange("stats", "/statistics")}
          >
            {t("nav.stats")}
          </button>
          <button 
            className={`px-4 py-2 text-sm font-medium ${
              selectedTab === "profile"
                ? "text-primary border-b-2 border-primary -mb-[9px]"
                : "text-gray-500 hover:text-gray-800"
            }`}
            onClick={() => handleTabChange("profile", "/profile")}
          >
            {t("nav.profile")}
          </button>
        </div>
      </nav>
    </div>
  );
}