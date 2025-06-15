import React, { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CircleX, RefreshCw, Play, Pause, Trophy, Volume2, VolumeX, Menu } from "lucide-react";
import { FocusSession } from "@shared/schema";
import MobileNavigation from "@/components/MobileNavigation";
import { useLocation } from "wouter";
import { useAppContext } from "@/context/AppContext";

export default function FocusMode() {
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [selectedDuration, setSelectedDuration] = useState(3600); // 60 dakika
  const [customDuration, setCustomDuration] = useState(60);
  const [completedSession, setCompletedSession] = useState<null | { coins: number, xp: number, duration: number, isFailure?: boolean }>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [timerColor, setTimerColor] = useState("#F59E0B");
  const [showColorMenu, setShowColorMenu] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [graceSecondsLeft, setGraceSecondsLeft] = useState<number | null>(null);
  
  const { toast } = useToast();
  const menuRef = useRef<HTMLDivElement>(null);
  const [_, setLocation] = useLocation();
  const { setSelectedTab } = useAppContext();

  // Global ses durumu
  (window as any).focusSoundEnabled = soundEnabled;

  useEffect(() => {
    setSelectedTab("focus");
  }, [setSelectedTab]);
  
  const { data: focusSessions = [], isLoading, error } = useQuery({
    queryKey: ["/api/focus-sessions"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/focus-sessions?userId=1");
        if (!response.ok) {
          return [];
        }
        return await response.json() as FocusSession[];
      } catch (err) {
        return [];
      }
    }
  });

  const calculateRewards = (durationMinutes: number) => {
    if (durationMinutes >= 5 && durationMinutes < 30) {
      return { coins: 15, xp: 15 };
    } else if (durationMinutes >= 30 && durationMinutes < 60) {
      return { coins: 30, xp: 30 };
    } else if (durationMinutes >= 120 && durationMinutes < 180) {
      return { coins: 60, xp: 60 };
    } else if (durationMinutes >= 180) {
      return { coins: 120, xp: 120 };
    }
    return { coins: 0, xp: 0 };
  };

  const updateCustomDuration = (minutes: number) => {
    const limitedMinutes = Math.min(Math.max(minutes, 5), 180);
    setCustomDuration(limitedMinutes);
    const seconds = limitedMinutes * 60;
    setSelectedDuration(seconds);
  };

  // Menü dışına tıklama algılaması
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowColorMenu(false);
      }
    };

    if (showColorMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showColorMenu]);

  const handleStartFocus = () => {
    setTimerSeconds(selectedDuration);
    setIsTimerActive(true);
    setSessionStartTime(Date.now());
    setGraceSecondsLeft(30);

    const interval = setInterval(() => {
      setTimerSeconds(prev => {
        const newTime = prev - 1;
        
        if ((window as any).focusSoundEnabled && newTime > 0) {
          try {
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            if (newTime % 2 === 0) {
              oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
              oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.2);
              oscillator.type = 'triangle';
            } else {
              oscillator.frequency.setValueAtTime(750, audioContext.currentTime);
              oscillator.frequency.exponentialRampToValueAtTime(180, audioContext.currentTime + 0.18);
              oscillator.type = 'triangle';
            }
            gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.005, audioContext.currentTime + 0.25);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.25);
          } catch (e) {
            // Ses çalamazsa sessiz devam et
          }
        }
        
        if (newTime <= 0) {
          clearInterval((window as any).focusInterval);
          setIsTimerActive(false);
          
          const completedMinutes = Math.floor(selectedDuration / 60);
          const rewards = calculateRewards(completedMinutes);
          
          try {
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(523, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.2);
            oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.4);
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.8);
          } catch (e) {
            // Ses çalamazsa sessiz devam et
          }

          setCompletedSession({
            coins: rewards.coins,
            xp: rewards.xp,
            duration: completedMinutes
          });
          
          return 0;
        }
        return newTime;
      });
      
      setGraceSecondsLeft(prev => {
        if (prev && prev > 0) {
          return prev - 1;
        } else if (prev === 1) {
          return 0;
        }
        return prev;
      });
    }, 1000);
    
    (window as any).focusInterval = interval;
    
    toast({
      title: "Odaklanma başladı!",
      description: `${Math.floor(selectedDuration / 60)} dakika odaklanın.`,
    });
  };

  const handleStopFocus = () => {
    if ((window as any).focusInterval) {
      clearInterval((window as any).focusInterval);
    }
    setIsTimerActive(false);
    
    if (sessionStartTime) {
      const elapsedTime = (Date.now() - sessionStartTime) / 1000;
      
      if (elapsedTime <= 30) {
        setTimerSeconds(0);
        setSessionStartTime(null);
        
        toast({
          title: "Odaklanma durduruldu",
          description: "İlk 30 saniye içinde durdurdunuz, ceza yok!",
        });
      } else {
        const totalMinutes = Math.floor(selectedDuration / 60);
        const completedMinutes = Math.floor((selectedDuration - timerSeconds) / 60);
        const rewards = calculateRewards(totalMinutes);
        const penaltyRewards = {
          coins: -rewards.coins,
          xp: -rewards.xp
        };
        
        try {
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.5);
          gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
          
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.5);
        } catch (e) {
          // Ses çalamazsa sessiz devam et
        }
        
        setCompletedSession({
          coins: penaltyRewards.coins,
          xp: penaltyRewards.xp,
          duration: completedMinutes,
          isFailure: true
        });
        
        setTimerSeconds(0);
        setSessionStartTime(null);
        setGraceSecondsLeft(null);
      }
    } else {
      setTimerSeconds(0);
      setGraceSecondsLeft(null);
      toast({
        title: "Odaklanma durduruldu",
        description: "İstediğiniz zaman tekrar başlayabilirsiniz.",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <main className="flex-1 pb-20">
          <div className="flex flex-col items-center justify-center min-h-[500px]">
            <div className="animate-spin h-12 w-12 border-4 border-primary rounded-full border-t-transparent"></div>
            <p className="mt-4 text-muted-foreground">Yükleniyor...</p>
          </div>
        </main>
        <MobileNavigation />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <main className="flex-1 pb-20">
          <div className="text-center p-8">
            <CircleX className="mx-auto h-12 w-12 text-destructive" />
            <h2 className="mt-4 text-2xl font-bold">Hata</h2>
            <p className="mt-2 text-muted-foreground">
              Bir sorun oluştu. Lütfen tekrar deneyin.
            </p>
            <Button 
              className="mt-4" 
              onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/focus-sessions"] })}
            >
              <RefreshCw className="mr-2 h-4 w-4" /> Tekrar Dene
            </Button>
          </div>
        </main>
        <MobileNavigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <main className="flex-1 pb-20">
        <div className="w-full max-w-md mx-auto px-4 py-6">
          {/* Başlık */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Odaklan</h1>
            <p className="text-sm text-gray-600 mt-1">Çalışma sürenizi seçin ve odaklanın</p>
          </div>

          {/* Süre Seçim Butonları */}
          <div className="flex flex-col items-center gap-4 mb-6">
            <div className="flex justify-center items-center gap-2 w-full">
              <Button 
                onClick={() => {
                  setSelectedDuration(3600);
                  setCustomDuration(60);
                }}
                className={`flex-1 py-3 text-sm font-medium text-white transition-all ${
                  selectedDuration === 3600 
                    ? 'bg-green-500 shadow-lg' 
                    : 'bg-green-400 hover:bg-green-500'
                }`}
              >
                1 Saat
              </Button>
              <Button 
                onClick={() => {
                  setSelectedDuration(7200);
                  setCustomDuration(120);
                }}
                className={`flex-1 py-3 text-sm font-medium text-white transition-all ${
                  selectedDuration === 7200 
                    ? 'bg-blue-500 shadow-lg' 
                    : 'bg-blue-400 hover:bg-blue-500'
                }`}
              >
                2 Saat
              </Button>
              <Button 
                onClick={() => {
                  setSelectedDuration(10800);
                  setCustomDuration(180);
                }}
                className={`flex-1 py-3 text-sm font-medium text-white transition-all ${
                  selectedDuration === 10800 
                    ? 'bg-purple-500 shadow-lg' 
                    : 'bg-purple-400 hover:bg-purple-500'
                }`}
              >
                3 Saat
              </Button>
            </div>
            
            {/* Ayarlar Menüsü */}
            <div className="relative" ref={menuRef}>
              <Button
                onClick={() => setShowColorMenu(!showColorMenu)}
                variant="ghost"
                size="sm"
                className="px-3 py-2 bg-white border rounded-lg shadow-sm"
              >
                <Menu className="h-4 w-4 text-gray-600" />
              </Button>
                
              {/* Renk Seçici Dropdown */}
              {showColorMenu && (
                <div className="absolute right-0 top-12 bg-white rounded-lg shadow-lg border p-4 min-w-[200px] z-30">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Timer Rengi</h4>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { color: "#F59E0B", name: "Amber" },
                      { color: "#10B981", name: "Yeşil" },
                      { color: "#3B82F6", name: "Mavi" },
                      { color: "#8B5CF6", name: "Mor" },
                      { color: "#EF4444", name: "Kırmızı" },
                      { color: "#F97316", name: "Turuncu" },
                      { color: "#06B6D4", name: "Cyan" },
                      { color: "#84CC16", name: "Lime" }
                    ].map((colorOption) => (
                      <button
                        key={colorOption.color}
                        onClick={() => {
                          setTimerColor(colorOption.color);
                          setShowColorMenu(false);
                        }}
                        className={`w-8 h-8 rounded-full border-2 transition-all ${
                          timerColor === colorOption.color 
                            ? 'border-gray-800 scale-110 shadow-lg' 
                            : 'border-gray-300 hover:border-gray-500'
                        }`}
                        style={{ backgroundColor: colorOption.color }}
                        title={colorOption.name}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Timer Container */}
          <div className="w-full">
            <Card className="bg-white shadow-lg">
              <CardContent className="p-6">
                {/* Ses Kontrolü */}
                <div className="flex justify-end mb-4">
                  <Button
                    onClick={() => {
                      const newSoundState = !soundEnabled;
                      setSoundEnabled(newSoundState);
                      (window as any).focusSoundEnabled = newSoundState;
                    }}
                    variant="ghost"
                    size="sm"
                    className="p-2"
                  >
                    {soundEnabled ? (
                      <Volume2 className="h-5 w-5 text-amber-600" />
                    ) : (
                      <VolumeX className="h-5 w-5 text-gray-400" />
                    )}
                  </Button>
                </div>

                {/* Timer Gösterimi */}
                <div className="text-center mb-6">
                  <div 
                    className="w-48 h-48 mx-auto rounded-full flex items-center justify-center mb-4"
                    style={{ 
                      background: `linear-gradient(135deg, ${timerColor}20, ${timerColor}40)`,
                      border: `3px solid ${timerColor}60`
                    }}
                  >
                    <div className="text-center">
                      <div className="text-3xl font-bold text-gray-800">
                        {isTimerActive 
                          ? `${Math.floor(timerSeconds / 60)}:${(timerSeconds % 60).toString().padStart(2, '0')}`
                          : `${Math.floor(selectedDuration / 60)}:00`
                        }
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {isTimerActive ? 'Kalan Süre' : 'Seçilen Süre'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ödül Bilgisi */}
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-lg mb-6">
                  <h3 className="text-sm font-medium text-gray-700 mb-2 text-center">🏆 Ödüller</h3>
                  <div className="text-xs text-gray-600 space-y-1">
                    <p>🏆 30-60 dk: 30 Coin & 30 XP</p>
                    <p>🏆 2-3 saat: 60 Coin & 60 XP</p>
                    <p>🏆 3+ saat: 120 Coin & 120 XP</p>
                  </div>
                </div>

                {/* Başlat/Durdur Butonları */}
                <div className="flex gap-3">
                  {!isTimerActive ? (
                    <Button 
                      onClick={handleStartFocus}
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 font-medium"
                    >
                      <Play className="mr-2 h-5 w-5" />
                      Başlat
                    </Button>
                  ) : (
                    <Button 
                      onClick={handleStopFocus}
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 font-medium"
                    >
                      <Pause className="mr-2 h-5 w-5" />
                      Durdur
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      
      {/* Ödül Popup'ı */}
      {completedSession && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md mx-4 bg-white">
            <CardHeader className="text-center">
              <CardTitle className={`text-2xl flex items-center justify-center gap-2 ${completedSession.isFailure ? 'text-red-600' : 'text-green-600'}`}>
                {completedSession.isFailure ? (
                  <>
                    <CircleX className="h-8 w-8 text-red-500" />
                    Başarısız!
                  </>
                ) : (
                  <>
                    <Trophy className="h-8 w-8 text-yellow-500" />
                    Tebrikler!
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div>
                <p className="text-lg font-semibold">
                  {completedSession.isFailure ? 'Odaklanma Başarısız' : 'Odaklanma Tamamlandı!'}
                </p>
                <p className="text-gray-600">
                  Süre: {completedSession.duration} dakika
                </p>
              </div>
              <div className="flex justify-center gap-6">
                <div className="text-center">
                  <div className={`text-2xl font-bold ${completedSession.isFailure ? 'text-red-500' : 'text-yellow-500'}`}>
                    {completedSession.coins > 0 ? '+' : ''}{completedSession.coins}
                  </div>
                  <div className="text-sm text-gray-600">Coin</div>
                </div>
                <div className="text-center">
                  <div className={`text-2xl font-bold ${completedSession.isFailure ? 'text-red-500' : 'text-blue-500'}`}>
                    {completedSession.xp > 0 ? '+' : ''}{completedSession.xp}
                  </div>
                  <div className="text-sm text-gray-600">XP</div>
                </div>
              </div>
              <Button 
                onClick={() => setCompletedSession(null)}
                className="w-full bg-green-500 hover:bg-green-600"
              >
                Tamam
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
      
      <MobileNavigation />
    </div>
  );
}