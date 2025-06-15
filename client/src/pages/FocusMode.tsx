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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <main className="container mx-auto px-4 py-8 min-h-screen pb-20 lg:pb-8">
        <div className="max-w-md mx-auto lg:max-w-6xl">
          <div className="grid lg:grid-cols-12 gap-8">
          
          {/* ANA İÇERİK - SOL TARAF */}
          <div className="lg:col-span-8">
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Odaklanma Modu</h1>
              <p className="text-lg text-gray-600">
                Çalışma sürenizi seçin ve odaklanın. Süre boyunca ekranınız kilitlenecek.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* SÜRE SEÇİMİ KARTLARI */}
              <Card className="cursor-pointer transition-all hover:shadow-lg border-2" 
                    onClick={() => {
                      setSelectedDuration(3600);
                      setCustomDuration(60);
                    }}
                    style={{ borderColor: selectedDuration === 3600 ? '#10B981' : '#E5E7EB' }}>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">60</div>
                  <div className="text-lg font-medium text-gray-900 mb-1">Dakika</div>
                  <div className="text-sm text-gray-600">Kısa odaklanma</div>
                  <div className="mt-3 text-xs text-green-600 font-medium">
                    +30 Coin & 30 XP
                  </div>
                </CardContent>
              </Card>
              
              <Card className="cursor-pointer transition-all hover:shadow-lg border-2" 
                    onClick={() => {
                      setSelectedDuration(7200);
                      setCustomDuration(120);
                    }}
                    style={{ borderColor: selectedDuration === 7200 ? '#3B82F6' : '#E5E7EB' }}>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">120</div>
                  <div className="text-lg font-medium text-gray-900 mb-1">Dakika</div>
                  <div className="text-sm text-gray-600">Orta odaklanma</div>
                  <div className="mt-3 text-xs text-blue-600 font-medium">
                    +60 Coin & 60 XP
                  </div>
                </CardContent>
              </Card>
              
              <Card className="cursor-pointer transition-all hover:shadow-lg border-2" 
                    onClick={() => {
                      setSelectedDuration(10800);
                      setCustomDuration(180);
                    }}
                    style={{ borderColor: selectedDuration === 10800 ? '#8B5CF6' : '#E5E7EB' }}>
                <CardContent className="p-6 text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-2">180</div>
                  <div className="text-lg font-medium text-gray-900 mb-1">Dakika</div>
                  <div className="text-sm text-gray-600">Uzun odaklanma</div>
                  <div className="mt-3 text-xs text-purple-600 font-medium">
                    +120 Coin & 120 XP
                  </div>
                </CardContent>
              </Card>
              
              {/* ÖZEL SÜRE KARTI */}
              <Card className="border-2 border-gray-200">
                <CardContent className="p-6">
                  <div className="text-lg font-medium text-gray-900 mb-3">Özel Süre</div>
                  <div className="flex items-center gap-2 mb-3">
                    <input 
                      type="number" 
                      min="5" 
                      max="180" 
                      value={customDuration}
                      onChange={(e) => updateCustomDuration(parseInt(e.target.value) || 5)}
                      className="w-20 px-2 py-1 border rounded text-center"
                    />
                    <span className="text-gray-600">dakika</span>
                  </div>
                  <Button 
                    onClick={() => setSelectedDuration(customDuration * 60)}
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                  >
                    Ayarla
                  </Button>
                </CardContent>
              </Card>
            </div>
            
            {/* TİMER KONTROLLARI */}
            <Card className="bg-white shadow-xl">
              <CardContent className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-900">Timer</h3>
                  
                  <div className="flex gap-2 items-center">
                    {/* Ses Butonu */}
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
                    
                    {/* Renk Seçici */}
                    <div className="relative" ref={menuRef}>
                      <Button
                        onClick={() => setShowColorMenu(!showColorMenu)}
                        variant="ghost"
                        size="sm"
                        className="p-2"
                      >
                        <Menu className="h-5 w-5 text-gray-600" />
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
                </div>
                
                {/* TİMER DISPLAY */}
                <div className="text-center mb-8">
                  <div 
                    className="w-48 h-48 mx-auto rounded-full flex items-center justify-center mb-6 relative"
                    style={{ 
                      background: `linear-gradient(135deg, ${timerColor}20, ${timerColor}40)`,
                      border: `4px solid ${timerColor}60`
                    }}
                  >
                    <div className="text-center">
                      <div className="text-4xl font-bold text-gray-800 mb-1">
                        {isTimerActive 
                          ? `${Math.floor(timerSeconds / 60)}:${(timerSeconds % 60).toString().padStart(2, '0')}`
                          : `${Math.floor(selectedDuration / 60)}:00`
                        }
                      </div>
                      <div className="text-sm text-gray-600">
                        {isTimerActive ? 'Kalan Süre' : 'Seçilen Süre'}
                      </div>
                    </div>
                    
                    {/* İlk 30 saniye için geri sayım */}
                    {graceSecondsLeft !== null && graceSecondsLeft > 0 && (
                      <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-medium">
                        Cezasız çıkış: {graceSecondsLeft}s
                      </div>
                    )}
                  </div>
                  
                  {/* Süre Bilgisi */}
                  <div className="text-center mb-6">
                    <p className="text-lg font-medium text-gray-700">
                      Seçilen Süre: {Math.floor(selectedDuration / 60)} dakika
                    </p>
                    {isTimerActive && (
                      <p className="text-2xl font-bold text-blue-600 mt-2">
                        Kalan: {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')}
                      </p>
                    )}
                  </div>
                </div>
                
                {/* BAŞLAT/DURDUR BUTONLARI */}
                <div className="flex gap-4">
                  {!isTimerActive ? (
                    <Button 
                      onClick={handleStartFocus}
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white py-4 text-lg font-medium"
                      size="lg"
                    >
                      <Play className="mr-2 h-5 w-5" />
                      Başlat
                    </Button>
                  ) : (
                    <Button 
                      onClick={handleStopFocus}
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white py-4 text-lg font-medium"
                      size="lg"
                    >
                      <Pause className="mr-2 h-5 w-5" />
                      Durdur
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* SAĞ SIDEBAR - BİLGİLER VE İSTATİSTİKLER */}
          <div className="lg:col-span-4">
            
            {/* ÖDÜLLER */}
            <Card className="mb-6 bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-yellow-700">
                  <Trophy className="h-5 w-5" />
                  Ödüller
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">5-30 dakika</span>
                    <div className="flex gap-2 text-sm">
                      <span className="text-yellow-600 font-bold">+15 Coin</span>
                      <span className="text-blue-600 font-bold">+15 XP</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">30-60 dakika</span>
                    <div className="flex gap-2 text-sm">
                      <span className="text-yellow-600 font-bold">+30 Coin</span>
                      <span className="text-blue-600 font-bold">+30 XP</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">2-3 saat</span>
                    <div className="flex gap-2 text-sm">
                      <span className="text-yellow-600 font-bold">+60 Coin</span>
                      <span className="text-blue-600 font-bold">+60 XP</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">3+ saat</span>
                    <div className="flex gap-2 text-sm">
                      <span className="text-yellow-600 font-bold">+120 Coin</span>
                      <span className="text-blue-600 font-bold">+120 XP</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* KURALLAR */}
            <Card className="mb-6 bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-blue-700">Kurallar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-gray-700">
                  <p className="flex items-center">
                    ✅ Timer başladığında ekran kilitlenir
                  </p>
                  <p className="flex items-center">
                    ✅ İlk 30 saniye cezasız çıkış hakkı
                  </p>
                  <p className="flex items-center">
                    ⚠️ Erken çıkışta negatif puan alırsınız
                  </p>
                  <p className="flex items-center">
                    🏆 Tamamladığınızda ödül kazanırsınız
                  </p>
                </div>
              </CardContent>
            </Card>
            
            {/* TİPLER */}
            <Card className="mb-6 bg-green-50 border-green-200">
              <CardHeader>
                <CardTitle className="text-green-700">İpuçları</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-gray-700">
                  <p>📱 Telefonunuzu uzakta tutun</p>
                  <p>🌊 Beyaz gürültü dinleyin</p>
                  <p>💧 Su içmeyi unutmayın</p>
                  <p>🧘 Derin nefes alın</p>
                  <p>🎯 Net bir hedef belirleyin</p>
                </div>
              </CardContent>
            </Card>
          </div>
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