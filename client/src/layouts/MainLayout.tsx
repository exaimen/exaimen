import React, { ReactNode, useEffect } from "react";
import Header from "@/components/Header";
import MobileNavigation from "@/components/MobileNavigation";
import DesktopNavigation from "@/components/DesktopNavigation";
import { useLocation } from "wouter";
import { useAppContext } from "@/context/AppContext";
import { useLanguage } from "@/context/LanguageContext";
import { HomeButton } from "@/components/HomeButton";

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [location, setLocation] = useLocation();
  const { selectedTab, setSelectedTab } = useAppContext();
  const { t } = useLanguage(); // Dil çevirisi için

  // Sync location with tab state
  const pathToTabMap: Record<string, string> = {
    "/": "my-flashcards",
    "/dashboard": "my-flashcards", // Dashboard da Flashcard sayfasına yönlendirir
    "/explore": "explore",
    "/focus": "focus",
    "/mood": "mood",
    "/profile": "profile",
  };
  
  // Use useEffect to avoid render-time state updates
  useEffect(() => {
    if (pathToTabMap[location] && pathToTabMap[location] !== selectedTab) {
      setSelectedTab(pathToTabMap[location]);
    }
  }, [location, selectedTab, pathToTabMap]);

  const handleTabClick = (path: string, tab: string) => {
    setSelectedTab(tab);
    setLocation(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900">
      {/* Header sadece desktop'ta görünsün */}
      <div className="hidden md:block">
        <Header />
      </div>
      <main className="flex-1 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 bg-white dark:bg-gray-900">
          {/* DesktopNavigation sadece desktop'ta görünsün */}
          <div className="hidden md:block">
            <DesktopNavigation />
          </div>
          {children}
        </div>
      </main>
      {/* MobileNavigation sadece mobilde görünsün */}
      <MobileNavigation />
    </div>
  );
}

interface TabButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
}

function TabButton({ label, isActive, onClick }: TabButtonProps) {
  return (
    <button 
      className={`px-3 py-4 text-sm font-medium whitespace-nowrap focus:outline-none cursor-pointer relative ${
        isActive 
          ? "text-primary border-b-2 border-primary" 
          : "text-muted-foreground hover:text-foreground"
      }`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
