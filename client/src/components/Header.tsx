import { useAppContext } from "@/context/AppContext";
import { Bell, MoreVertical } from "lucide-react";
import { Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export default function Header() {
  const { currentUser } = useAppContext();
  
  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-3xl exaimen-logo text-gradient">exaimen</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button className="p-1 rounded-full text-gray-500 hover:text-primary focus:outline-none">
              <Bell className="h-5 w-5" />
            </button>
            
            {/* 3-dot menu with Statistics */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="text-gray-500 hover:text-primary">
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href="/todo" className="flex items-center cursor-pointer">
                    <i className="ri-todo-line mr-2"></i>
                    Yapılacaklar
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/statistics" className="flex items-center cursor-pointer">
                    <i className="ri-bar-chart-line mr-2"></i>
                    İstatistikler
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="flex items-center cursor-pointer">
                    <i className="ri-user-line mr-2"></i>
                    Profil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings/profile" className="flex items-center cursor-pointer">
                    <i className="ri-settings-line mr-2"></i>
                    Ayarlar
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <button className="ml-2 flex items-center">
              <img 
                className="h-8 w-8 rounded-full object-cover"
                src={currentUser?.avatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=anonymous"} 
                alt="User avatar"
              />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
