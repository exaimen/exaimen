import { useAppContext } from "@/context/AppContext";
import { useLocation } from "wouter";
import { useLanguage } from "@/context/LanguageContext";

export default function DesktopNavigation() {
  const { selectedTab, setSelectedTab } = useAppContext();
  const [_, setLocation] = useLocation();
  const { t } = useLanguage();

  const handleTabChange = (tab: string, path: string) => {
    setSelectedTab(tab);
    setLocation(path);
  };
  
  // Flashcards sayfasına tıklandığında ana konular sayfasına gitsin - NAVIGATION FIX
  const navigateToFlashcards = () => {
    console.log('🏠 DesktopNavigation: Ana konular sayfasına dönülür');
    setSelectedTab("my-flashcards");
    setLocation("/");
    // window.location.href silindi - login page redirect edir
  };

  return (
    <div className="block border-b border-gray-200 mb-6">
      <nav className="flex justify-center pb-1">
        <div className="flex space-x-8">
          <button 
            className={`px-3 py-4 text-sm font-medium ${
              selectedTab === "my-flashcards"
                ? "text-primary border-b-2 border-primary -mb-[1px]"
                : "text-gray-500 hover:text-gray-800"
            }`}
            onClick={navigateToFlashcards}
          >
            {t("nav.flashcards")}
          </button>
          <button 
            className={`px-3 py-4 text-sm font-medium ${
              selectedTab === "explore"
                ? "text-primary border-b-2 border-primary -mb-[1px]"
                : "text-gray-500 hover:text-gray-800"
            }`}
            onClick={() => handleTabChange("explore", "/explore")}
          >
            {t("nav.explore")}
          </button>
          <button 
            className={`px-3 py-4 text-sm font-medium ${
              selectedTab === "focus"
                ? "text-primary border-b-2 border-primary -mb-[1px]"
                : "text-gray-500 hover:text-gray-800"
            }`}
            onClick={() => handleTabChange("focus", "/focus")}
          >
            {t("nav.focus")}
          </button>
          <button 
            className={`px-3 py-4 text-sm font-medium ${
              selectedTab === "city"
                ? "text-primary border-b-2 border-primary -mb-[1px]"
                : "text-gray-500 hover:text-gray-800"
            }`}
            onClick={() => handleTabChange("city", "/city")}
          >
{t("nav.city")}
          </button>
          <button 
            className={`px-3 py-4 text-sm font-medium ${
              selectedTab === "profile"
                ? "text-primary border-b-2 border-primary -mb-[1px]"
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