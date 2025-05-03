import { ReactNode } from "react";
import Header from "@/components/Header";
import MobileNavigation from "@/components/MobileNavigation";
import { useLocation } from "wouter";
import { useAppContext } from "@/context/AppContext";

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [location] = useLocation();
  const { selectedTab, setSelectedTab } = useAppContext();

  // Sync location with tab state
  const pathToTabMap: Record<string, string> = {
    "/": "my-flashcards",
    "/explore": "explore",
    "/focus": "focus",
    "/profile": "profile",
  };
  
  if (pathToTabMap[location] && pathToTabMap[location] !== selectedTab) {
    setSelectedTab(pathToTabMap[location]);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="border-b border-gray-200 mb-6">
            <nav className="flex space-x-8">
              <TabButton 
                label="My Flashcards" 
                isActive={selectedTab === "my-flashcards"} 
                onClick={() => {
                  setSelectedTab("my-flashcards");
                  window.location.href = "/";
                }} 
              />
              <TabButton 
                label="Explore" 
                isActive={selectedTab === "explore"} 
                onClick={() => {
                  setSelectedTab("explore");
                  window.location.href = "/explore";
                }} 
              />
              <TabButton 
                label="Focus Mode" 
                isActive={selectedTab === "focus"} 
                onClick={() => {
                  setSelectedTab("focus");
                  window.location.href = "/focus";
                }} 
              />
              <TabButton 
                label="Profile" 
                isActive={selectedTab === "profile"} 
                onClick={() => {
                  setSelectedTab("profile");
                  window.location.href = "/profile";
                }} 
              />
            </nav>
          </div>
          {children}
        </div>
      </main>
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
      className={`px-1 py-4 text-sm font-medium whitespace-nowrap focus:outline-none ${
        isActive 
          ? "tab-active text-primary-500" 
          : "text-gray-500 hover:text-gray-700"
      }`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
