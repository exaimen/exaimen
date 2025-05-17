import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import FocusTimer from "@/components/FocusTimer";
import DuzOrangeGrid from "@/components/DuzOrangeGrid";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Building, CircleX, RefreshCw, Play, Pause } from "lucide-react";
import { FocusSession } from "@shared/schema";
import Header from "@/components/Header";
import DesktopNavigation from "@/components/DesktopNavigation";
import MobileNavigation from "@/components/MobileNavigation";

export default function FocusMode() {
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const { toast } = useToast();
  
  // Get focus sessions history - varsayılan değer ile
  const { data: focusSessions = [], isLoading, error } = useQuery({
    queryKey: ["/api/focus-sessions"],
    // Focus sessions hata veriyorsa varsayılan boş dizi kullan
    queryFn: async () => {
      try {
        // Geçici olarak hardcoded user ID kullan
        const response = await fetch("/api/focus-sessions?userId=1");
        if (!response.ok) {
          console.log("Focus sessions için boş dizi kullanılıyor");
          return [];
        }
        return await response.json() as FocusSession[];
      } catch (err) {
        console.warn("Focus sessions fetch error:", err);
        return [];
      }
    }
  });

  const handleToggleTimer = () => {
    setIsTimerActive(!isTimerActive);
    
    // Test için - zamanlayıcı başlatıldığında timerSeconds'i artır
    if (!isTimerActive) {
      // Zamanlayıcı başlatıldığında timerSeconds'i artır
      const interval = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
      
      // Interval'i window objesi üzerinde saklayalım ki daha sonra temizleyebilelim
      (window as any).focusInterval = interval;
      
      toast({
        title: "Odak süresi başladı",
        description: "Şehrinizi inşa etmeye başlayın!",
      });
    } else {
      // Zamanlayıcı durdurulduğunda interval'i temizle
      if ((window as any).focusInterval) {
        clearInterval((window as any).focusInterval);
      }
      
      toast({
        title: "Odak süresi duraklatıldı",
        description: `Şu ana kadar: ${Math.floor(timerSeconds / 60)} dakika ${timerSeconds % 60} saniye`,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="h-16 border-b flex items-center px-4">
          <h2 className="text-2xl font-bold">Odaklan</h2>
        </div>
        <main className="flex-1">
          <div className="container mx-auto p-4">
            <div className="flex flex-col items-center justify-center min-h-[500px]">
              <div className="animate-spin h-12 w-12 border-4 border-primary rounded-full border-t-transparent"></div>
              <p className="mt-4 text-muted-foreground">Loading your focus history...</p>
            </div>
          </div>
        </main>
        <MobileNavigation />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="h-16 border-b flex items-center px-4">
          <h2 className="text-2xl font-bold">Odaklan</h2>
        </div>
        <main className="flex-1">
          <div className="container mx-auto p-4">
            <div className="text-center p-8">
              <CircleX className="mx-auto h-12 w-12 text-destructive" />
              <h2 className="mt-4 text-2xl font-bold">Error loading focus sessions</h2>
              <p className="mt-2 text-muted-foreground">
                There was a problem loading your focus history. Please try again.
              </p>
              <Button 
                className="mt-4" 
                onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/focus-sessions"] })}
              >
                <RefreshCw className="mr-2 h-4 w-4" /> Try Again
              </Button>
            </div>
          </div>
        </main>
        <MobileNavigation />
      </div>
    );
  }
  
  // Geçici olarak test için sabit değerler kullan
  const totalSessions = 5; // örnek oturum sayısı
  const totalMinutes = 3600; // 1 saat = 3600 saniye
  
  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-16 border-b flex items-center px-4">
        <h2 className="text-2xl font-bold">Odaklan</h2>
      </div>
      <main className="flex-1">
        <div className="container mx-auto p-4">
          <div className="container max-w-6xl mx-auto px-4 py-8">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6">
              <h1 className="text-3xl font-bold text-gradient mb-4 sm:mb-0">Şehrinizi İnşa Edin</h1>
              <Button 
                onClick={handleToggleTimer}
                className={`w-full sm:w-auto ${isTimerActive ? "bg-red-500 hover:bg-red-600" : "bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"}`}
              >
                {isTimerActive ? (
                  <>
                    <Pause className="mr-2 h-4 w-4" /> Duraklatın
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" /> İnşaya Başlayın
                  </>
                )}
              </Button>
            </div>
            
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Sol kolon - Zamanlayıcı */}
              <div className="lg:w-1/3 mb-6 lg:mb-0">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-center">
                      <h3 className="text-xl font-bold mb-2">Odak Zamanlayıcı</h3>
                      <div className="text-4xl font-bold mb-4">
                        {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')}
                      </div>
                      
                      <div className="text-sm text-muted-foreground mb-4">
                        <p>✓ 1 saat = 1 bina (15 coin)</p>
                        <p>✓ 2 saat = 2 bina (35 coin)</p>
                        <p>✓ 3 saat = 3 bina + VIP bina (50 coin)</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Sağ kolon - İzometrik grid */}
              <div className="lg:w-2/3">
                <Card>
                  <CardContent className="p-0 overflow-hidden">
                    <DuzOrangeGrid 
                      sessionTime={timerSeconds} 
                      isCompleted={false}
                    />
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </main>
      <MobileNavigation />
    </div>
  );
}