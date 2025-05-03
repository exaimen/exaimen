import React, { ReactNode, useEffect } from "react";
import Header from "@/components/Header";
import MobileNavigation from "@/components/MobileNavigation";
import { useLocation } from "wouter";
import { useAppContext } from "@/context/AppContext";

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [location, setLocation] = useLocation();
  const { selectedTab, setSelectedTab } = useAppContext();

  // Sync location with tab state
  const pathToTabMap: Record<string, string> = {
    "/": "my-flashcards",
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
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="border-b border-gray-200 mb-6">
            <nav className="tab-navigation flex space-x-8 justify-center">
              <TabButton 
                label="My Flashcards" 
                isActive={selectedTab === "my-flashcards"} 
                onClick={() => handleTabClick("/", "my-flashcards")} 
              />
              <TabButton 
                label="Explore" 
                isActive={selectedTab === "explore"}
                onClick={() => handleTabClick("/explore", "explore")} 
              />
              <TabButton 
                label="Focus Mode" 
                isActive={selectedTab === "focus"}
                onClick={() => handleTabClick("/focus", "focus")} 
              />
              <TabButton 
                label="Mood Tracker" 
                isActive={selectedTab === "mood"}
                onClick={() => handleTabClick("/mood", "mood")} 
              />
              <TabButton 
                label="Profile" 
                isActive={selectedTab === "profile"}
                onClick={() => handleTabClick("/profile", "profile")} 
              />
            </nav>
          </div>
          {children}
        </div>
      </main>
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
