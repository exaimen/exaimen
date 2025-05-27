import React, { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import FocusTimer from "@/components/FocusTimer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Play, Pause, Trophy, Coins } from "lucide-react";
import MobileNavigation from "@/components/MobileNavigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function FocusMode() {
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [selectedDuration, setSelectedDuration] = useState(3600); // Varsayılan 60 dakika
  const [customDuration, setCustomDuration] = useState(60); // Dakika cinsinden
  const [showRewards, setShowRewards] = useState(false);
  const [earnedCoins, setEarnedCoins] = useState(0);
  const [earnedXP, setEarnedXP] = useState(0);
  const { toast } = useToast();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Ödül hesaplama fonksiyonu
  const calculateRewards = (durationInMinutes: number) => {
    if (durationInMinutes >= 5 && durationInMinutes < 30) {
      return { coins: 15, xp: 15 };
    } else if (durationInMinutes >= 30 && durationInMinutes < 60) {
      return { coins: 30, xp: 30 };
    } else if (durationInMinutes >= 120 && durationInMinutes < 180) {
      return { coins: 60, xp: 60 };
    } else if (durationInMinutes >= 180) {
      return { coins: 120, xp: 120 };
    }
    return { coins: 0, xp: 0 };
  };

  // Focus session kaydetme
  const saveFocusSession = useMutation({
    mutationFn: async (sessionData: { duration: number, coins: number, xp: number }) => {
      return await fetch('/api/focus-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          duration: sessionData.duration,
          earnedCoins: sessionData.coins,
          earnedXP: sessionData.xp,
          userId: 16 // Geçici hardcoded user ID
        })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/focus-sessions'] });
    }
  });

  // Tik-tak ses çalma fonksiyonu
  const playTickSound = () => {
    if (typeof window !== 'undefined') {
      try {
        const context = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = context.createOscillator();
        const gainNode = context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(context.destination);
        
        oscillator.frequency.setValueAtTime(800, context.currentTime);
        gainNode.gain.setValueAtTime(0.1, context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.1);
        
        oscillator.start(context.currentTime);
        oscillator.stop(context.currentTime + 0.1);
      } catch (e) {
        // Ses çalınamazsa sessizce devam et
      }
    }
  };

  // Özel süre seçimini güncelleme
  const updateCustomDuration = (minutes: number) => {
    const limitedMinutes = Math.min(Math.max(minutes, 5), 180);
    setCustomDuration(limitedMinutes);
    setSelectedDuration(limitedMinutes * 60);
  };

  // Hazır süre seçimini güncelleme
  const updateDuration = (hours: number) => {
    const seconds = hours * 60 * 60;
    setSelectedDuration(seconds);
    setCustomDuration(hours * 60);
  };

  // Özel süreyi uygula
  const applyCustomDuration = () => {
    const seconds = customDuration * 60;
    setSelectedDuration(seconds);
    
    toast({
      title: `${customDuration} dakikalık odaklanma süresi seçildi`,
      description: "Başlamak için BAŞLAT butonuna tıklayın.",
    });
  };

  // Timer başlat/durdur
  const handleToggleTimer = () => {
    if (!isTimerActive) {
      // Timer başlat - GERİYE SAYIM
      setTimerSeconds(selectedDuration); // Seçilen süreyi başlangıç olarak ayarla
      setIsTimerActive(true);
      
      intervalRef.current = setInterval(() => {
        setTimerSeconds(prev => {
          // Geriye sayım - 1 saniye azalt
          const newSeconds = prev - 1;
          
          // Her saniye tik-tak sesi çal
          playTickSound();
          
          // Süre dolmuşsa
          if (newSeconds <= 0) {
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
            }
            setIsTimerActive(false);
            
            // Ödülleri hesapla
            const completedMinutes = Math.floor(selectedDuration / 60);
            const rewards = calculateRewards(completedMinutes);
            setEarnedCoins(rewards.coins);
            setEarnedXP(rewards.xp);
            
            // Focus session kaydet
            saveFocusSession.mutate({
              duration: selectedDuration,
              coins: rewards.coins,
              xp: rewards.xp
            });
            
            // Ödül popup'ı göster
            setShowRewards(true);
            
            return 0;
          }
          
          return newSeconds;
        });
      }, 1000);
      
      toast({
        title: "Odaklanma süresi başladı!",
        description: "Timer geriye doğru sayıyor. Odaklanın!",
      });
    } else {
      // Timer durdur
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      setIsTimerActive(false);
      
      toast({
        title: "Timer duraklatıldı",
        description: "İstediğiniz zaman devam edebilirsiniz.",
      });
    }
  };

  // Timer sıfırla
  const resetTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setIsTimerActive(false);
    setTimerSeconds(0);
  };

  // Ödül popup'ını kapat
  const closeRewards = () => {
    setShowRewards(false);
    resetTimer();
  };

  // Timer görünümü için kalan süreyi formatla
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  // Progress yüzdesi hesapla (geriye sayım için)
  const progressPercentage = selectedDuration > 0 
    ? ((selectedDuration - timerSeconds) / selectedDuration) * 100 
    : 0;

  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-16 border-b flex items-center px-4">
        <h2 className="text-2xl font-bold">Odaklan</h2>
      </div>
      
      <main className="flex-1">
        <div className="container mx-auto p-4">
          {/* Screenshot'taki tam düzen */}
          <div className="flex flex-col items-center justify-center space-y-6 mb-8">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent text-4xl font-bold text-center">
              Şehrinizi İnşa Edin
            </div>
            
            {/* Butonlar - Screenshot'taki gibi yan yana */}
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <Button 
                onClick={() => updateDuration(1)}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-medium"
                disabled={isTimerActive}
              >
                1 Saat
              </Button>
              <Button 
                onClick={() => updateDuration(2)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium"
                disabled={isTimerActive}
              >
                2 Saat
              </Button>
              <Button 
                onClick={() => updateDuration(3)}
                className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg font-medium"
                disabled={isTimerActive}
              >
                3 Saat
              </Button>
              
              {/* Özel süre - Screenshot'taki gibi */}
              <Input
                type="number"
                value={customDuration}
                onChange={(e) => setCustomDuration(parseInt(e.target.value) || 5)}
                min={5}
                max={180}
                className="w-16 text-center border-gray-300"
                disabled={isTimerActive}
              />
              <span className="text-gray-600 font-medium">dk</span>
              <Button 
                onClick={applyCustomDuration}
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium"
                disabled={isTimerActive}
              >
                Özel Süre
              </Button>
            </div>
          </div>

          {/* Timer Card - Screenshot'taki gibi */}
          <div className="max-w-2xl mx-auto">
            <Card className="p-8 shadow-lg">
              {/* Timer başlığı */}
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-800">Odak Zamanlayıcı</h2>
              </div>
              
              {/* Timer dairesi - Screenshot'taki gibi */}
              <div className="flex justify-center mb-8">
                <div className="relative w-80 h-80">
                  {/* Arka plan daire - kremsi */}
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-yellow-100 to-orange-100 border-4 border-orange-200"></div>
                  
                  {/* Progress ring - turuncu */}
                  <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      stroke="#f97316"
                      strokeWidth="4"
                      fill="none"
                      strokeDasharray={`${progressPercentage * 2.64} 264`}
                      strokeLinecap="round"
                      className="transition-all duration-1000"
                    />
                  </svg>
                  
                  {/* Küçük noktalar - screenshot'taki gibi */}
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-orange-400 rounded-full"></div>
                  <div className="absolute right-12 top-1/2 transform -translate-y-1/2 w-2 h-2 bg-orange-300 rounded-full"></div>
                  <div className="absolute bottom-16 left-12 w-2 h-2 bg-orange-300 rounded-full"></div>
                  <div className="absolute bottom-20 right-20 w-2 h-2 bg-orange-300 rounded-full"></div>
                  
                  {/* Büyük turuncu top - sağ tarafta */}
                  <div className="absolute right-8 top-1/2 transform -translate-y-1/2 w-6 h-6 bg-orange-500 rounded-full shadow-lg"></div>
                  
                  {/* Merkez metni */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-6xl font-bold text-gray-700">
                      {isTimerActive ? Math.ceil(timerSeconds / 60) : customDuration}
                    </div>
                    <div className="text-lg text-gray-500 mt-2">
                      dakika
                    </div>
                  </div>
                </div>
              </div>

              {/* Başlat/Durdur Butonu */}
              <div className="flex justify-center space-x-4">
                <Button
                  onClick={handleToggleTimer}
                  className={`px-8 py-3 text-lg font-semibold ${
                    isTimerActive 
                      ? "bg-red-500 hover:bg-red-600" 
                      : "bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
                  }`}
                  size="lg"
                >
                  {isTimerActive ? (
                    <>
                      <Pause className="mr-2 h-5 w-5" /> Durdur
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-5 w-5" /> Başlat
                    </>
                  )}
                </Button>
                
                {timerSeconds > 0 && !isTimerActive && (
                  <Button
                    onClick={resetTimer}
                    variant="outline"
                    size="lg"
                    className="px-6 py-3"
                  >
                    Sıfırla
                  </Button>
                )}
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Ödül Popup'ı */}
      <Dialog open={showRewards} onOpenChange={setShowRewards}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-center space-x-2">
              <Trophy className="h-6 w-6 text-yellow-500" />
              <span>Tebrikler!</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="text-center space-y-4">
            <p className="text-lg">Odaklanma sürenizi başarıyla tamamladınız!</p>
            
            <div className="flex justify-center space-x-8">
              <div className="flex flex-col items-center">
                <Coins className="h-8 w-8 text-yellow-500 mb-2" />
                <span className="text-2xl font-bold text-yellow-600">{earnedCoins}</span>
                <span className="text-sm text-gray-500">Coin</span>
              </div>
              
              <div className="flex flex-col items-center">
                <Trophy className="h-8 w-8 text-blue-500 mb-2" />
                <span className="text-2xl font-bold text-blue-600">{earnedXP}</span>
                <span className="text-sm text-gray-500">XP</span>
              </div>
            </div>
            
            <Button onClick={closeRewards} className="w-full mt-6">
              Tamam
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <MobileNavigation />
    </div>
  );
}