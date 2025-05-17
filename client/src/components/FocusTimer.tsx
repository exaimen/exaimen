import React, { useState, useEffect } from "react";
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
  
  // Timer countdown - zamanı geriye doğru say
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        // Zamanı geriye doğru say (60:00 -> 59:59)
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

  // Handle circular timer drag event
  const handleCircularDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isRunning || isBreak) return; // Zamanı çalışırken veya mola sırasında değiştirmeye izin verme
    
    const timerCircle = e.currentTarget;
    const rect = timerCircle.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Fare pozisyonunu merkeze göre hesapla
    const x = e.clientX - centerX;
    const y = e.clientY - centerY;
    
    // Açıyı hesapla (radyan cinsinden)
    let angle = Math.atan2(y, x);
    
    // Açıyı 0-360 derece aralığına dönüştür
    if (angle < 0) angle += 2 * Math.PI;
    
    // Açıyı 0-1 aralığına normalize et (0 = üst, 0.25 = sağ, 0.5 = alt, 0.75 = sol)
    const normalizedAngle = angle / (2 * Math.PI);
    
    // Açıyı 5-180 dakika aralığına dönüştür
    const minutes = Math.round(5 + normalizedAngle * 175);
    
    // Süreyi güncelle
    handleDurationChange([minutes]);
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
      <Card className="mb-4">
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
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex flex-col items-center">
              <div 
                className="relative flex items-center justify-center w-72 h-72 mb-4 cursor-pointer"
                onClick={!isRunning && !isBreak ? handleCircularDrag : undefined}
                onMouseMove={!isRunning && !isBreak ? handleCircularDrag : undefined}
              >
                {/* Arka plan daire */}
                <div className="absolute inset-0 rounded-full bg-gray-100 shadow-md"></div>
                
                {/* Çember saat çerçevesi */}
                <div className="absolute inset-0 rounded-full border-8 border-orange-400 opacity-50"></div>
                
                {/* İlerleme dairesi */}
                <div 
                  className="absolute inset-0 rounded-full shadow-inner"
                  style={{
                    background: `conic-gradient(
                      var(--primary-color) ${progress}%, 
                      var(--muted) ${progress}%
                    )`,
                    transform: 'rotate(-90deg)',
                    "--primary-color": isBreak ? "#10B981" : "#FF5722"
                  } as React.CSSProperties}
                />
                
                {/* İç daire */}
                <div className="absolute inset-6 bg-white rounded-full flex flex-col items-center justify-center shadow-lg">
                  {/* Zaman göstergesi */}
                  <div className="text-6xl font-bold text-orange-500">{formatTime(timeRemaining)}</div>
                  <div className="text-sm mt-3 text-gray-600 font-medium">
                    {isRunning 
                      ? (isBreak ? "Mola yapılıyor..." : "İnşa ediliyor...") 
                      : "Süreyi ayarlamak için daireyi çevirip sürükleyin"}
                  </div>
                </div>
                
                {/* Dakika işaretleri ve sayılar */}
                {!isRunning && !isBreak && [...Array(12)].map((_, i) => {
                  const angle = (i * 30) * (Math.PI / 180); // 30 derece aralıklarla
                  const innerRadius = 112; // İç çember yarıçapı
                  const outerRadius = 145; // Dış çember yarıçapı
                  
                  // Çizgi başlangıç ve bitiş koordinatları
                  const x1 = Math.cos(angle - Math.PI/2) * innerRadius + 144;
                  const y1 = Math.sin(angle - Math.PI/2) * innerRadius + 144;
                  const x2 = Math.cos(angle - Math.PI/2) * outerRadius + 144;
                  const y2 = Math.sin(angle - Math.PI/2) * outerRadius + 144;
                  
                  // Dakika değeri - 5 dakikadan başlayarak 180 dakikaya kadar
                  const minutes = Math.floor(5 + (i / 11) * 175);
                  
                  return (
                    <React.Fragment key={i}>
                      {/* Çizgi işaretçisi */}
                      <div 
                        className="absolute bg-orange-500"
                        style={{
                          width: i % 3 === 0 ? '3px' : '2px',
                          height: i % 3 === 0 ? '12px' : '8px',
                          left: `${x2}px`,
                          top: `${y2}px`,
                          transform: `translate(-50%, -50%) rotate(${angle}rad)`,
                        }}
                      />
                      
                      {/* Ana sayılar (30dk aralıklarla) */}
                      {i % 3 === 0 && (
                        <div 
                          className="absolute flex items-center justify-center"
                          style={{
                            left: `${Math.cos(angle - Math.PI/2) * 165 + 144}px`,
                            top: `${Math.sin(angle - Math.PI/2) * 165 + 144}px`,
                            transform: 'translate(-50%, -50%)',
                            width: '28px',
                            height: '28px',
                          }}
                        >
                          <span className="text-sm font-bold text-orange-600">{minutes}</span>
                        </div>
                      )}
                      
                      {/* Küçük çizgiler */}
                      {i % 3 !== 0 && [...Array(4)].map((_, j) => {
                        const subAngle = angle + ((j + 1) * (Math.PI / 180) * 7.5);
                        const subX1 = Math.cos(subAngle - Math.PI/2) * (innerRadius + 5) + 144;
                        const subY1 = Math.sin(subAngle - Math.PI/2) * (innerRadius + 5) + 144;
                        const subX2 = Math.cos(subAngle - Math.PI/2) * (innerRadius + 12) + 144;
                        const subY2 = Math.sin(subAngle - Math.PI/2) * (innerRadius + 12) + 144;
                        
                        return (
                          <div 
                            key={`sub-${i}-${j}`}
                            className="absolute bg-orange-300"
                            style={{
                              width: '1px',
                              height: '5px',
                              left: `${subX2}px`,
                              top: `${subY2}px`,
                              transform: `translate(-50%, -50%) rotate(${subAngle}rad)`,
                            }}
                          />
                        );
                      })}
                    </React.Fragment>
                  );
                })}
                
                {/* Hareketli ibre */}
                {isRunning && (
                  <div 
                    className="absolute h-[130px] w-1 bg-red-500 rounded-t-full origin-bottom"
                    style={{
                      left: '50%',
                      bottom: '50%',
                      transform: `translateX(-50%) rotate(${progress * 3.6}deg)`,
                      transformOrigin: 'bottom center',
                      boxShadow: '0 0 5px rgba(0,0,0,0.3)'
                    }}
                  >
                    <div className="absolute -left-[3px] top-1 w-[7px] h-[7px] rounded-full bg-red-500"></div>
                  </div>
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