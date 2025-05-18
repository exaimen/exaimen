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
    if (!isRunning && !isBreak) {
      setTimeRemaining(minutes * 60);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0]);
  };

  const recordFocusSession = async () => {
    try {
      await apiRequest("POST", "/api/focus-sessions", {
        userId: 1, // Default user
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

  // Dokunma olayı pozisyonunu almak için yardımcı fonksiyon - Mobil uyumluluk için geliştirme
  const getTouchPosition = (e: any): {clientX: number, clientY: number} => {
    // Eğer dokunmatik olay ise ve en az bir dokunma varsa
    if (e.touches && e.touches.length > 0) {
      // Dokunmatik cihazlarda daha iyi çalışması için özel düzenleme
      e.preventDefault(); // Sayfanın sürüklenmesini engeller
      e.stopPropagation(); // Olayın üst elementlere ulaşmasını engeller
      return {
        clientX: e.touches[0].clientX,
        clientY: e.touches[0].clientY
      };
    }
    // Fare olayı ise
    return {
      clientX: e.clientX || 0,
      clientY: e.clientY || 0
    };
  };

  // Hem dokunmatik hem fare için ortak sürükleme işleyicisi - Mobil dokunmatik için iyileştirildi
  const handleDragEvent = (e: any) => {
    // Dokunmatik cihazlarda doğrudan çalışması için
    e.preventDefault(); // Varsayılan eylemi engelle (kaydırma gibi)
    if (isRunning || isBreak) return; // Zamanı çalışırken veya mola sırasında değiştirmeye izin verme
    
    const pos = getTouchPosition(e);
    
    const timerCircle = e.currentTarget;
    const rect = timerCircle.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Pozisyonu merkeze göre hesapla
    const x = pos.clientX - centerX;
    const y = pos.clientY - centerY;
    
    // Açıyı hesapla (radyan cinsinden)
    let angle = Math.atan2(y, x);
    
    // Açıyı 0-360 derece aralığına dönüştür
    if (angle < 0) angle += 2 * Math.PI;
    
    // 12 pozisyonunda kilit alanı (saat 11:45-12:15 arası)
    // Yukarıdaki 0 açısının çevresinde küçük bir kilit alanı tanımla
    // Yaklaşık -15° ile +15° arası (0.08π ile -0.08π arası radyan)
    const lockAngleStart = -0.08 * Math.PI;
    const lockAngleEnd = 0.08 * Math.PI;
    
    // Açıyı 0-1 aralığına normalize et (0 = üst, 0.25 = sağ, 0.5 = alt, 0.75 = sol)
    const normalizedAngle = angle / (2 * Math.PI);
    
    // Kilit alanında ise işlem yapma
    if ((angle >= 0 && angle <= lockAngleEnd) || (angle >= (2 * Math.PI + lockAngleStart) && angle <= 2 * Math.PI)) {
      return;
    }
    
    // Saat yönünde açıya göre dakika hesapla
    let minutes;
    
    // Sol taraf (saat 9-12 arası) - 5 dakika minimum sınır
    if (angle > Math.PI * 1.5 && angle < 2 * Math.PI + lockAngleStart) {
      // Sol taraf sınırı - 5 dakika minimum
      minutes = Math.max(5, Math.round(5 + ((angle - Math.PI * 1.5) / (0.5 * Math.PI - lockAngleStart)) * 85));
    } 
    // Sağ taraf (saat 12-3 arası) - 180 dakika maksimum sınır
    else if (angle > lockAngleEnd && angle < Math.PI * 0.5) {
      // Sağ taraf sınırı - 180 dakika maksimum
      minutes = Math.min(180, Math.round(90 + ((angle - lockAngleEnd) / (0.5 * Math.PI - lockAngleEnd)) * 90));
    }
    // Alt yarım daire (saat 3-9 arası)
    else {
      // Alt tarafta açıya göre 5-180 dakika arasında değer hesapla
      minutes = Math.round(90 - 85 * Math.cos(angle - Math.PI * 0.5));
    }
    
    // Süreyi güncelle (geçerli bir değer olduğundan emin ol)
    if (minutes >= 5 && minutes <= 180) {
      handleDurationChange([minutes]);
    }
  };
  
  // Fare için sürükleme işleyicisi - geriye uyumluluk için
  const handleCircularDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    handleDragEvent(e);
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
              <div 
                className="relative flex items-center justify-center w-full max-w-[250px] h-[250px] mx-auto cursor-pointer"
                onClick={!isRunning && !isBreak ? handleCircularDrag : undefined}
                onMouseMove={!isRunning && !isBreak ? handleCircularDrag : undefined}
                onTouchStart={!isRunning && !isBreak ? handleDragEvent : undefined}
                onTouchMove={!isRunning && !isBreak ? handleDragEvent : undefined}
              >
                {/* Arka plan daire ve çerçeve */}
                <div className="absolute inset-0 rounded-full bg-amber-100 border-4 border-lime-500"></div>
                
                {/* İlerleme dairesi */}
                <div 
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: `conic-gradient(
                      var(--primary-color) ${progress}%, 
                      var(--muted) ${progress}%
                    )`,
                    "--primary-color": isBreak ? "#10B981" : "rgba(76, 175, 80, 0.3)",
                    "--muted": "transparent"
                  } as React.CSSProperties}
                />
                
                {/* 12 saatte kilit eklentisi - küçük bir ayırıcı kısım */}
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-8 bg-gray-700 rounded-sm z-10"></div>
                
                {/* 5 dakika sınır göstergesi - sol tarafta */}
                <div className="absolute top-1/2 left-0 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-red-500 rounded-full z-10"></div>
                
                {/* 180 dakika sınır göstergesi - sağ tarafta */}
                <div className="absolute top-1/2 right-0 transform translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-red-500 rounded-full z-10"></div>
                
                {/* Odak merkezi - düz renk arka plan */}
                <div className="absolute inset-8 rounded-full bg-amber-50 flex flex-col items-center justify-center shadow-sm">
                  {/* Zamanlayıcı veya süre seçimi */}
                  {isRunning ? (
                    // İlerleme durumunda dakika ve saniye gösterimi
                    <div className="text-5xl font-bold text-gray-800">{formatTime(timeRemaining)}</div>
                  ) : (
                    // Süre seçimi durumunda dakika gösterimi
                    <div className="text-6xl font-bold text-gray-800">{timerDuration / 60}</div>
                  )}
                  
                  <div className="text-sm mt-2 text-gray-600 font-medium">
                    {isRunning 
                      ? (isBreak ? "Mola" : "İnşa Ediliyor") 
                      : "Dakika"}
                  </div>
                </div>
                
                {/* Dairesel kontrol noktası */}
                {!isRunning && !isBreak && (
                  <div 
                    className="absolute w-8 h-8 md:w-7 md:h-7 bg-lime-500 rounded-full shadow-md transform -translate-x-1/2 -translate-y-1/2 cursor-grab touch-manipulation"
                    style={{
                      // Responsive ölçüler için sabit değerler kullan
                      left: `calc(50% + ${Math.cos(-Math.PI/2 + (timerDuration/60/180) * Math.PI * 2) * 100}px)`, 
                      top: `calc(50% + ${Math.sin(-Math.PI/2 + (timerDuration/60/180) * Math.PI * 2) * 100}px)`,
                    }}
                  />
                )}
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