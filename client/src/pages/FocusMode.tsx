import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import FocusTimer from "@/components/FocusTimer";
import DuzOrangeGrid from "@/components/DuzOrangeGrid";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Building, CircleX, RefreshCw, Play, Pause } from "lucide-react";
import { FocusSession } from "@shared/schema";
import MobileNavigation from "@/components/MobileNavigation";

export default function FocusMode() {
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [selectedDuration, setSelectedDuration] = useState(3600); // Default 1 hour
  const [customDuration, setCustomDuration] = useState(60); // Minutes
  const [selectedBuildings, setSelectedBuildings] = useState<{row: number, col: number, type: string}[]>([]);
  const [selectionMode, setSelectionMode] = useState(false); // Building selection mode
  const [availableBuildingCount, setAvailableBuildingCount] = useState(1); // How many buildings can be selected
  const [buildingProgress, setBuildingProgress] = useState(0); // Progress 0-1 (0% - 100%)
  const { toast } = useToast();
  
  // Get focus sessions history
  const { data: focusSessions = [], isLoading, error } = useQuery({
    queryKey: ["/api/focus-sessions"],
    queryFn: async () => {
      try {
        // Temporary use hardcoded user ID
        const response = await fetch("/api/focus-sessions?userId=1");
        if (!response.ok) {
          return [];
        }
        return await response.json() as FocusSession[];
      } catch (err) {
        console.warn("Focus sessions fetch error:", err);
        return [];
      }
    }
  });

  // Update custom duration
  const updateCustomDuration = (minutes: number) => {
    // Limit minutes (5-180 range)
    const limitedMinutes = Math.min(Math.max(minutes, 5), 180);
    setCustomDuration(limitedMinutes);
    
    // Convert minutes to seconds
    const seconds = limitedMinutes * 60;
    setSelectedDuration(seconds);
    
    // Update available building count
    // 1 building per 60 minutes (round up)
    const buildingCount = Math.ceil(limitedMinutes / 60);
    setAvailableBuildingCount(buildingCount);
  };
  
  // Apply custom duration
  const applyCustomDuration = () => {
    // Convert minutes to seconds
    const seconds = customDuration * 60;
    setSelectedDuration(seconds);
    
    toast({
      title: `${customDuration} dakikalık odaklanma süresi seçildi`,
      description: `${availableBuildingCount} bina yerleştirebilirsiniz.`,
    });
    
    // Activate building selection mode
    setSelectionMode(true);
    setSelectedBuildings([]);
  };
  
  // Update preset duration
  const updateDuration = (hours: number) => {
    // Convert hours to seconds
    const seconds = hours * 60 * 60;
    setSelectedDuration(seconds);
    // Update minutes value
    setCustomDuration(hours * 60);
    
    // Update available building count
    // 1 hour - 1 building, 2 hours - 2 buildings, 3 hours - 3 buildings
    setAvailableBuildingCount(hours);
    
    toast({
      title: `${hours} saatlik odaklanma süresi seçildi`,
      description: `${hours} bina yerleştirebilirsiniz.`,
    });
    
    // Activate building selection mode
    setSelectionMode(true);
    setSelectedBuildings([]);
  };
  
  // Select building
  const selectBuilding = (row: number, col: number, type: string) => {
    if (!selectionMode) return;
    
    // If all buildings are selected
    if (selectedBuildings.length >= availableBuildingCount) {
      toast({
        title: "Maksimum bina sayısına ulaştınız",
        description: `${availableBuildingCount} binadan fazlasını seçemezsiniz.`,
        variant: "destructive"
      });
      return;
    }
    
    // Check if building is already selected
    const alreadySelected = selectedBuildings.some(b => b.row === row && b.col === col);
    if (alreadySelected) {
      toast({
        title: "Bu konum zaten seçilmiş",
        description: "Lütfen başka bir konum seçin.",
        variant: "destructive"
      });
      return;
    }
    
    // Add building
    setSelectedBuildings(prev => [...prev, { row, col, type }]);
    
    toast({
      title: "Bina konumu seçildi",
      description: `${selectedBuildings.length + 1}/${availableBuildingCount} bina seçildi.`,
    });
    
    // If all buildings are selected, show construction start notice
    if (selectedBuildings.length + 1 >= availableBuildingCount) {
      toast({
        title: "Tüm binalar seçildi",
        description: "İnşaata başlamak için 'İnşaya Başlayın' butonuna tıklayın.",
      });
    }
  };
  
  // Start or stop the construction/focus process
  const handleToggleTimer = () => {
    // If in selection mode and no buildings selected
    if (selectionMode && selectedBuildings.length === 0) {
      toast({
        title: "Lütfen önce bina konumlarını seçin",
        description: `${availableBuildingCount} bina konumu seçmelisiniz.`,
        variant: "destructive"
      });
      return;
    }
    
    // If in selection mode and not enough buildings selected
    if (selectionMode && selectedBuildings.length < availableBuildingCount) {
      toast({
        title: "Tüm bina konumlarını seçmediniz",
        description: `${selectedBuildings.length}/${availableBuildingCount} bina seçtiniz. Devam etmek istiyor musunuz?`,
      });
      // Assume user confirmation
    }
    
    setIsTimerActive(!isTimerActive);
    
    if (!isTimerActive) {
      // Close selection mode
      setSelectionMode(false);
      
      // Reset progress
      setBuildingProgress(0);
      
      // Start timer
      const interval = setInterval(() => {
        setTimerSeconds(prev => {
          const newSeconds = prev + 1;
          // Update building progress
          setBuildingProgress(newSeconds / selectedDuration);
          
          // If time is up, stop timer
          if (newSeconds >= selectedDuration) {
            clearInterval((window as any).focusInterval);
            setIsTimerActive(false);
            
            toast({
              title: "Odaklanma süresi tamamlandı!",
              description: "Tüm binalarınız başarıyla inşa edildi.",
            });
            
            return selectedDuration;
          }
          return newSeconds;
        });
      }, 1000);
      
      // Store interval in window object so we can clear it later
      (window as any).focusInterval = interval;
      
      toast({
        title: "İnşaat ve odaklanma süresi başladı",
        description: "Odaklanın ve binalarınızın yavaşça inşa edildiğini izleyin!",
      });
    } else {
      // When timer is stopped, clear interval
      if ((window as any).focusInterval) {
        clearInterval((window as any).focusInterval);
      }
      
      // Calculate completion rate
      const completionRate = (timerSeconds / selectedDuration) * 100;
      
      toast({
        title: "İnşaat duraklatıldı",
        description: `Şu ana kadar: ${Math.floor(timerSeconds / 60)} dakika ${timerSeconds % 60} saniye (${completionRate.toFixed(1)}% tamamlandı)`,
      });
    }
  };

  // Loading state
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

  // Error state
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

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="h-16 border-b flex items-center px-4">
        <h2 className="text-2xl font-bold">Odaklan</h2>
      </div>
      
      {/* Main content */}
      <main className="flex-1 bg-orange-50">
        <div className="container mx-auto p-4">
          {/* City builder section */}
          <div className="mt-2 mb-8">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Left column - Timer and controls */}
              <div className="md:w-1/3">
                {/* Timer card */}
                <Card className="mb-4 shadow-md">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xl text-center text-orange-800">Odak Zamanlayıcı</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {/* Timer display */}
                    <div className="text-center py-6">
                      <div className="text-5xl font-bold text-orange-600 mb-2">
                        {isTimerActive ? (
                          // Display remaining time (mm:ss)
                          <>
                            {Math.floor((selectedDuration - timerSeconds) / 60)}:
                            {((selectedDuration - timerSeconds) % 60).toString().padStart(2, '0')}
                          </>
                        ) : (
                          // Display total time (mm:ss)
                          <>
                            {Math.floor(selectedDuration / 60)}:
                            {(selectedDuration % 60).toString().padStart(2, '0')}
                          </>
                        )}
                      </div>
                      
                      {/* Status text */}
                      <div className="text-sm text-gray-500 mb-4">
                        {isTimerActive ? "İnşaat devam ediyor..." : "Hazır"}
                      </div>
                      
                      {/* Progress bar */}
                      {(isTimerActive || timerSeconds > 0) && (
                        <div className="w-full bg-gray-200 rounded-full h-2.5 my-3">
                          <div 
                            className="bg-orange-500 h-2.5 rounded-full transition-all duration-1000"
                            style={{ width: `${(timerSeconds / selectedDuration) * 100}%` }}
                          ></div>
                        </div>
                      )}
                      
                      {/* Duration controls - only show when not active */}
                      {!isTimerActive && timerSeconds === 0 && (
                        <div className="mt-6">
                          <div className="grid grid-cols-3 gap-2 mb-4">
                            <Button 
                              onClick={() => updateDuration(1)}
                              className="bg-orange-500 hover:bg-orange-600"
                            >
                              1 Saat
                            </Button>
                            <Button 
                              onClick={() => updateDuration(2)}
                              className="bg-orange-500 hover:bg-orange-600"
                            >
                              2 Saat
                            </Button>
                            <Button 
                              onClick={() => updateDuration(3)}
                              className="bg-orange-500 hover:bg-orange-600"
                            >
                              3 Saat
                            </Button>
                          </div>
                          
                          <div className="flex items-center gap-2 mt-4">
                            <input 
                              type="number" 
                              min={5}
                              max={180}
                              value={customDuration}
                              onChange={(e) => updateCustomDuration(parseInt(e.target.value) || 5)}
                              className="w-20 h-10 border border-gray-300 rounded px-2 text-center"
                            />
                            <span className="text-sm">Dakika</span>
                            <Button 
                              onClick={applyCustomDuration}
                              className="ml-2 bg-orange-500 hover:bg-orange-600"
                            >
                              Özel Süre
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
                
                {/* Action buttons */}
                {(selectionMode || isTimerActive) && (
                  <Card className="mb-4 shadow-md">
                    <CardContent className="pt-6 pb-5">
                      <div className="flex flex-col gap-3">
                        {selectionMode && selectedBuildings.length > 0 && (
                          <Button 
                            onClick={() => setSelectedBuildings([])}
                            className="bg-gray-500 hover:bg-gray-600"
                          >
                            <RefreshCw className="mr-2 h-4 w-4" /> Seçimi Temizle
                          </Button>
                        )}
                        
                        <Button 
                          onClick={handleToggleTimer}
                          className={isTimerActive ? "bg-red-500 hover:bg-red-600" : "bg-green-500 hover:bg-green-600"}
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
                    </CardContent>
                  </Card>
                )}
                
                {/* Instructions */}
                <Card className="shadow-md">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg text-orange-800">Nasıl Çalışır?</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="list-decimal list-inside text-sm space-y-2 mb-3 text-gray-700">
                      <li>Çalışmak istediğiniz süreyi seçin</li>
                      <li>İnşa etmek istediğiniz binaların konumlarını belirleyin</li>
                      <li>İnşaya başlayın ve odaklanın</li>
                      <li>Zamanlayıcı sona erdiğinde binalarınız tamamlanacak</li>
                    </ol>
                    <p className="text-xs text-gray-500 mt-2">Not: İnşaatı duraklatabilirsiniz, ancak odaklanmanız bozulacaktır!</p>
                  </CardContent>
                </Card>
              </div>
              
              {/* Right column - City grid */}
              <div className="md:w-2/3">
                <Card className="shadow-lg overflow-hidden">
                  <CardContent className="p-0 pb-0">
                    <div className="bg-orange-200 py-2 px-4 border-b border-orange-300">
                      <h3 className="text-lg font-bold text-orange-800">
                        {selectionMode 
                          ? `Bina Seçimi (${selectedBuildings.length}/${availableBuildingCount})` 
                          : isTimerActive 
                            ? "İnşaat Devam Ediyor" 
                            : "Şehir Planını Görüntüleyin"}
                      </h3>
                      {selectionMode && (
                        <p className="text-sm text-orange-700">Binaları yerleştirmek için ızgarada hücreleri tıklayın</p>
                      )}
                    </div>
                    <div className="min-h-[500px] grid-bg">
                      {/* City grid component */}
                      <DuzOrangeGrid 
                        sessionTime={Math.ceil(selectedDuration / 60)} // Convert to minutes
                        isCompleted={false}
                        selectedBuildings={selectedBuildings}
                        selectionMode={selectionMode}
                        onSelectBuilding={selectBuilding}
                        buildingProgress={buildingProgress}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Mobile navigation */}
      <MobileNavigation />
    </div>
  );
}