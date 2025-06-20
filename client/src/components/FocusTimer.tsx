import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Clock, FastForward, Pause, Play, RotateCcw, Volume2, Building, Home, LandPlot } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface FocusTimerProps {
  isActive: boolean;
}

export default function FocusTimer({ isActive }: FocusTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(25 * 60); // 25 minutes in seconds
  const [timerDuration, setTimerDuration] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [buildings, setBuildings] = useState<string[]>([]);
  const [volume, setVolume] = useState(50);
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [isDragging, setIsDragging] = useState(false);
  const [startY, setStartY] = useState(0);
  const { toast } = useToast();

  // Set isRunning based on parent component control
  useEffect(() => {
    setIsRunning(isActive);
  }, [isActive]);

  // Random building types for the city
  const buildingTypes = [
    'home', 'office', 'skyscraper', 'tower', 'apartment', 'store', 'mall'
  ];
  
  // Add a building when session completes
  const addBuilding = () => {
    const newBuilding = buildingTypes[Math.floor(Math.random() * buildingTypes.length)];
    setBuildings(prev => [...prev, newBuilding]);
  };
  
  // Timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => prev - 1);
      }, 1000);
    } else if (isRunning && timeRemaining === 0) {
      // Timer completed
      const audio = new Audio('/notification.mp3');
      audio.volume = volume / 100;
      audio.play().catch(e => console.log('Audio play error:', e));
      
      if (!isBreak) {
        // Completed a focus session
        setCompletedSessions(prev => prev + 1);
        recordFocusSession();
        addBuilding(); // Add building to the city
        
        toast({
          title: "Focus session completed!",
          description: "You added a new building to your city! Time for a short break.",
        });
        
        // Start a break
        setIsBreak(true);
        setTimeRemaining(5 * 60); // 5 minute break
      } else {
        // Completed a break
        toast({
          title: "Break completed!",
          description: "Ready to build more in your city?",
        });
        
        // Back to focus mode
        setIsBreak(false);
        setTimeRemaining(timerDuration);
        setIsRunning(false);
      }
    }
    
    return () => clearInterval(interval);
  }, [isRunning, timeRemaining, isBreak, volume, timerDuration, toast]);

  const toggleTimer = () => {
    setIsRunning(prev => !prev);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeRemaining(timerDuration);
    setIsBreak(false);
  };

  const skipTimer = () => {
    if (isBreak) {
      // Skip break
      setIsBreak(false);
      setTimeRemaining(timerDuration);
      setIsRunning(false);
    } else {
      // Skip to break
      setIsBreak(true);
      setTimeRemaining(5 * 60);
      setIsRunning(false);
    }
  };

  const handleDurationChange = (value: number[]) => {
    const minutes = value[0];
    setTimerDuration(minutes * 60);
    setSelectedMinutes(minutes); // Dakika değerini güncelle
    if (!isRunning && !isBreak) {
      setTimeRemaining(minutes * 60);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0]);
  };

  const recordFocusSession = async () => {
    try {
      const userId = parseInt(localStorage.getItem('userId') || '16');
      await apiRequest("POST", "/api/focus-sessions", {
        userId: userId,
        duration: timerDuration / 60, // Convert to minutes
        completedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Failed to record focus session:", error);
    }
  };

  // Format time as mm:ss
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Dokunmatik ekran olayı başlangıcı
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isRunning || isBreak || !e) return; // Zamanlayıcı çalışırken etkileşime izin verme
    
    // Sayfanın kaydırılmasını engelle - TypeScript hatası düzeltildi
    e.preventDefault?.();
    
    // Başlangıç Y pozisyonunu kaydet
    if (e.touches && e.touches.length > 0) {
      setStartY(e.touches[0].clientY);
      setIsDragging(true);
    }
  };
  
  // Dokunmatik ekran kaydırma olayı
  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging || isRunning || isBreak || !e) return;
    
    // Sayfanın kaydırılmasını engelle - TypeScript hatası düzeltildi
    e.preventDefault?.();
    
    if (e.touches && e.touches.length > 0) {
      // Kaydırma miktarını hesapla (negatif = aşağı, pozitif = yukarı)
      const deltaY = startY - e.touches[0].clientY;
      
      // Her 20 piksel için 5 dakika değişim
      if (Math.abs(deltaY) > 20) {
        // Yeni dakika değerini hesapla
        const minuteChange = Math.floor(deltaY / 20) * 5;
        const newMinutes = Math.max(5, Math.min(180, selectedMinutes + minuteChange));
        
        // Başlangıç pozisyonunu güncelle
        setStartY(e.touches[0].clientY);
        
        // Dakika değerini güncelle
        setSelectedMinutes(newMinutes);
        handleDurationChange([newMinutes]);
      }
    }
  };
  
  // Dokunmatik ekran olayı sonu
  const handleTouchEnd = () => {
    setIsDragging(false);
  };
  
  // Fare basma olayı
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isRunning || isBreak) return;
    
    setStartY(e.clientY);
    setIsDragging(true);
  };
  
  // Fare hareket olayı
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || isRunning || isBreak) return;
    
    // Kaydırma miktarını hesapla
    const deltaY = startY - e.clientY;
    
    // Her 20 piksel için 5 dakika değişim
    if (Math.abs(deltaY) > 20) {
      // Yeni dakika değerini hesapla
      const minuteChange = Math.floor(deltaY / 20) * 5;
      const newMinutes = Math.max(5, Math.min(180, selectedMinutes + minuteChange));
      
      // Başlangıç pozisyonunu güncelle
      setStartY(e.clientY);
      
      // Dakika değerini güncelle
      setSelectedMinutes(newMinutes);
      handleDurationChange([newMinutes]);
    }
  };
  
  // Fare bırakma olayı
  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Calculate progress percentage
  const progress = isBreak 
    ? ((5 * 60 - timeRemaining) / (5 * 60)) * 100 
    : ((timerDuration - timeRemaining) / timerDuration) * 100;

  // Render buildings in the city
  const renderCity = () => {
    if (buildings.length === 0) {
      return (
        <div className="w-full h-40 flex items-center justify-center bg-gray-100 rounded-lg">
          <p className="text-gray-500">Odaklanma sürenizi başlatın</p>
        </div>
      );
    }
    
    return (
      <div className="w-full min-h-[200px] bg-gradient-to-b from-sky-100 to-sky-50 rounded-lg p-4 relative">
        {/* Sky background */}
        <div className="absolute inset-0 bg-gradient-to-b from-sky-200 to-blue-100 rounded-lg"></div>
        
        {/* Ground with buildings */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-b from-gray-300 to-gray-400 rounded-b-lg flex items-end justify-center p-2 overflow-hidden">
          {buildings.map((type, index) => {
            // Different building styles
            const height = 20 + Math.random() * 60;
            const width = 20 + Math.random() * 30;
            
            return (
              <div 
                key={index} 
                className="relative mx-1"
                style={{ height: `${height}px`, width: `${width}px` }}
              >
                {type === 'home' && (
                  <div className="absolute bottom-0 w-full bg-red-400 rounded-t-lg">
                    <div className="absolute -top-4 left-0 right-0 h-4 bg-red-600 transform rotate-45 origin-bottom-left"></div>
                  </div>
                )}
                {type === 'office' && (
                  <div className="absolute bottom-0 w-full bg-blue-500 rounded-t-sm">
                    <div className="grid grid-cols-2 gap-1 p-1">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="bg-blue-100 h-2 w-2"></div>
                      ))}
                    </div>
                  </div>
                )}
                {type === 'skyscraper' && (
                  <div className="absolute bottom-0 w-full bg-gray-600 rounded-t-sm">
                    <div className="absolute top-1/4 left-0 right-0 h-1/2 bg-gray-500"></div>
                  </div>
                )}
                {(type !== 'home' && type !== 'office' && type !== 'skyscraper') && (
                  <div className="absolute bottom-0 w-full bg-purple-500 rounded-t-lg"></div>
                )}
              </div>
            );
          })}
        </div>
        
        {/* Building count */}
        <div className="absolute top-2 right-2 bg-white/80 px-2 py-1 rounded text-xs font-medium">
          <Building className="inline-block h-3 w-3 mr-1" />
          {buildings.length} buildings
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              {isBreak 
                ? <Home className="mr-2 h-5 w-5 text-emerald-500" /> 
                : <Building className="mr-2 h-5 w-5 text-indigo-500" />
              }
              {isBreak ? "Mola Zamanı" : "Odaklanma Zamanı"}
            </span>
            <span className="text-sm font-normal bg-indigo-100 px-2 py-1 rounded-full">
              Sessions: {completedSessions}
            </span>
          </CardTitle>
          <CardDescription>
            Focus to build more structures in your city. Each completed session adds a new building!
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col items-center w-full">
              <div className="w-full max-w-[500px] mx-auto px-8 py-12 bg-amber-50 rounded-xl shadow-lg">
                {/* Kaydırılabilir Saat Seçici - Tam Boyut */}
                <div 
                  className="relative overflow-hidden h-96 w-full flex flex-col touch-manipulation"
                  onTouchStart={(e) => handleTouchStart(e)}
                  onTouchMove={(e) => handleTouchMove(e)}
                  onTouchEnd={() => handleTouchEnd()}
                  onMouseDown={(e) => handleMouseDown(e)}
                  onMouseMove={(e) => handleMouseMove(e)}
                  onMouseUp={() => handleMouseUp()}
                  onMouseLeave={() => handleMouseUp()}
                >
                  {/* İlerleme göstergesi - sadece zamanlayıcı çalışırken */}
                  {isRunning && (
                    <div 
                      className="absolute bottom-0 left-0 h-1 bg-green-500 z-10 transition-all"
                      style={{ 
                        width: `${progress}%`,
                      }}
                    ></div>
                  )}
                  
                  {/* Seçim göstergesi - ortada sabit bir satır */}
                  <div className="absolute left-0 right-0 top-1/2 transform -translate-y-1/2 border-2 border-amber-500 z-10"></div>
                  
                  {/* Dakika değerleri listesi - kaydırılabilir - TAM BOYUT */}
                  <div 
                    className="absolute inset-0 flex flex-col items-center justify-center transition-transform"
                    style={{ 
                      transform: isRunning 
                        ? 'translateY(0)' 
                        : `translateY(${(25 - selectedMinutes) * 60}px)` // Daha büyük aralık
                    }}
                  >
                    {/* Dakika değerleri - 5'ten 180'e */}
                    {Array.from({ length: 36 }, (_, i) => 5 * (i + 1)).map((minutes) => (
                      <div 
                        key={minutes}
                        className={`flex items-center justify-center h-16 mb-2 transition-all ${
                          (isRunning ? timerDuration/60 : selectedMinutes) === minutes 
                            ? 'text-6xl font-bold text-gray-800' // Daha büyük font
                            : Math.abs((isRunning ? timerDuration/60 : selectedMinutes) - minutes) <= 2
                              ? 'text-4xl font-medium text-gray-600' // Daha büyük font
                              : 'text-2xl text-gray-400' // Daha büyük font
                        }`}
                      >
                        {minutes}:00
                      </div>
                    ))}
                  </div>
                  
                  {/* Mevcut zaman - zamanlayıcı çalışıyorsa */}
                  {isRunning && (
                    <div className="absolute inset-0 flex items-center justify-center bg-amber-50 bg-opacity-80 z-20">
                      <div className="text-5xl font-bold text-gray-800">
                        {formatTime(timeRemaining)}
                      </div>
                    </div>
                  )}
                  
                  {/* Zamanlayıcı durumu */}
                  <div className="absolute bottom-2 left-0 right-0 text-center text-sm font-medium text-gray-600">
                    {isRunning 
                      ? (isBreak ? "Mola Zamanı" : "İnşa Ediliyor") 
                      : "Dakikayı seçmek için kaydırın"}
                  </div>
                </div>
              </div>
              
              {!isRunning && !isBreak && (
                <div className="w-full space-y-4 mt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Süre: <span className="font-bold text-orange-500">{timerDuration / 60}</span> dakika</span>
                    <span className="text-sm font-medium">Yerleştirilecek Bina: <span className="font-bold text-orange-500">{Math.ceil((timerDuration / 60) / 60)}</span></span>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-sm font-medium flex items-center">
                      <Volume2 className="mr-2 h-4 w-4" />
                      Ses
                    </span>
                  </div>
                  <Slider
                    defaultValue={[volume]}
                    min={0}
                    max={100}
                    step={10}
                    onValueChange={handleVolumeChange}
                  />
                </div>
              )}
            </div>
            
            <div className="flex flex-col">
              <h3 className="text-sm font-medium mb-2">Şehir Durumu</h3>
              {renderCity()}
              
              <div className="mt-4 flex justify-center space-x-3">
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={resetTimer}
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
                <Button
                  className={isRunning 
                    ? "bg-red-500 hover:bg-red-600" 
                    : "bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"}
                  onClick={toggleTimer}
                >
                  {isRunning 
                    ? <><Pause className="mr-2 h-4 w-4" /> Pause</> 
                    : <><Play className="mr-2 h-4 w-4" /> Başlat</>
                  }
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={skipTimer}
                >
                  <FastForward className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}