import { Home, ArrowLeftCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAppContext } from "@/context/AppContext";

interface HomeButtonProps {
  size?: "sm" | "default" | "lg";
  showText?: boolean;
}

export function HomeButton({ size = "default", showText = false }: HomeButtonProps) {
  const { resetParentStack } = useAppContext();

  const handleGoHome = () => {
    // LocalStorage ile ana konulara yönlendirme isteği ekle
    localStorage.setItem("navigate_to_home", "true");
    
    // Doğrudan ana sayfa yönlendirmesi
    window.location.replace("/dashboard");
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button 
            variant="ghost" 
            onClick={handleGoHome}
            size={size}
            className="gap-2 hover:bg-primary/10"
          >
            <Home className="h-5 w-5" />
            {showText && <span>Ana Sayfa</span>}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Ana Konulara Dön</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function BackToTopicsButton({ size = "default" }: { size?: "sm" | "default" | "lg" }) {
  const { resetParentStack } = useAppContext();

  const handleGoHome = () => {
    // LocalStorage ile ana konulara yönlendirme isteği ekle
    localStorage.setItem("navigate_to_home", "true");
    
    // Doğrudan ana sayfa yönlendirmesi
    window.location.replace("/dashboard");
  };

  return (
    <Button 
      variant="outline" 
      onClick={handleGoHome}
      size={size}
      className="gap-2"
    >
      <ArrowLeftCircle className="h-4 w-4" />
      <span>Ana Konulara Dön</span>
    </Button>
  );
}