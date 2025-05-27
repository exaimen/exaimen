import React, { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import FocusTimer from "@/components/FocusTimer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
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
          <div className="container max-w-6xl mx-auto px-4 py-8">
            {/* Üst kısım - screenshot'taki gibi */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6">
              <h1 className="text-3xl font-bold text-gradient mb-4 sm:mb-0">Şehrinizi İnşa Edin</h1>
              
              {/* Süre seçimi butonları - Screenshot'taki gibi */}
              <div className="flex flex-wrap items-center gap-2">
                <Button 
                  onClick={() => updateDuration(1)}
                  className="bg-green-500 hover:bg-green-600 text-white"
                  disabled={isTimerActive}
                >
                  1 Saat
                </Button>
                <Button 
                  onClick={() => updateDuration(2)}
                  className="bg-blue-500 hover:bg-blue-600 text-white"
                  disabled={isTimerActive}
                >
                  2 Saat
                </Button>
                <Button 
                  onClick={() => updateDuration(3)}
                  className="bg-purple-500 hover:bg-purple-600 text-white"
                  disabled={isTimerActive}
                >
                  3 Saat
                </Button>
                
                {/* Özel süre girişi - Screenshot'taki gibi */}
                <Input
                  type="number"
                  value={customDuration}
                  onChange={(e) => setCustomDuration(parseInt(e.target.value) || 5)}
                  min={5}
                  max={180}
                  className="w-16 text-center"
                  disabled={isTimerActive}
                />
                <span className="text-sm text-muted-foreground">dk</span>
                <Button 
                  onClick={applyCustomDuration}
                  className="bg-orange-500 hover:bg-orange-600 text-white"
                  disabled={isTimerActive}
                >
                  Özel Süre
                </Button>
              </div>
            </div>

            {/* Timer Dairesi - Screenshot'taki gibi */}
            <div className="flex flex-col items-center mb-8">
              <h2 className="text-2xl font-bold mb-6">Odak Zamanlayıcı</h2>
              
              <div className="relative w-64 h-64">
                {/* Timer Dairesi */}
                <div className="absolute inset-0 rounded-full border-8 border-gray-200 bg-gradient-to-br from-yellow-50 to-orange-50"></div>
                
                {/* Progress Ring */}
                <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-orange-400"
                    strokeDasharray={`${progressPercentage * 2.51} 251`}
                    strokeLinecap="round"
                  />
                </svg>
                
                {/* Timer metni - merkezde */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-4xl font-bold text-gray-700">
                    {isTimerActive ? formatTime(timerSeconds) : customDuration}
                  </div>
                  <div className="text-sm text-gray-500">
                    {isTimerActive ? "Kalan Süre" : "dakika"}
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