import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Play, Pause, RotateCcw, Trophy, Coins } from "lucide-react";
import MobileNavigation from "@/components/MobileNavigation";
import { queryClient } from "@/lib/queryClient";

export default function FocusMode() {
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [showReward, setShowReward] = useState(false);
  const [earnedCoins, setEarnedCoins] = useState(0);
  const [earnedXP, setEarnedXP] = useState(0);
  const { toast } = useToast();
  
  // Ses için ref
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // Sürükleme durumu
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartAngle, setDragStartAngle] = useState(0);
  const [lastPosition, setLastPosition] = useState<{x: number, y: number} | null>(null);
  
  // Tik tak sesi oluştur
  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.volume = 0.3;
    // Basit tik tak sesi için oscillator kullanacağız
  }, []);
  
  // Tik tak sesi çal
  const playTickSound = () => {
    try {
      // Web Audio API ile basit tik sesi
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
      // Ses çalmazsa sessizce devam et
    }
  };
  
  // Timer mantığı
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isActive && !isPaused && remainingSeconds > 0) {
      interval = setInterval(() => {
        setRemainingSeconds(prev => {
          if (prev <= 1) {
            // Timer tamamlandı
            setIsActive(false);
            calculateReward(selectedMinutes);
            return 0;
          }
          
          // Her dakika tik sesi çal
          if (prev % 60 === 0) {
            playTickSound();
          }
          
          return prev - 1;
        });
      }, 1000);
    } else if (interval) {
      clearInterval(interval);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, isPaused, remainingSeconds, selectedMinutes]);
  
  // Ödül hesaplama
  const calculateReward = (minutes: number) => {
    let coins = 0;
    let xp = 0;
    
    if (minutes >= 5 && minutes <= 30) {
      coins = 15;
      xp = 15;
    } else if (minutes > 30 && minutes <= 60) {
      coins = 30;
      xp = 30;
    } else if (minutes > 60 && minutes <= 180) {
      coins = 60;
      xp = 60;
    } else if (minutes > 180) {
      coins = 120;
      xp = 120;
    }
    
    setEarnedCoins(coins);
    setEarnedXP(xp);
    setShowReward(true);
    
    // Focus session kaydet
    saveFocusSession(minutes, coins, xp);
  };
  
  // Focus session kaydetme
  const saveFocusSession = async (minutes: number, coins: number, xp: number) => {
    try {
      const response = await fetch('/api/focus-sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: 16, // Kullanıcı ID'si
          duration: minutes * 60, // Saniye cinsinden
          completed: true,
          coinsEarned: coins,
          xpEarned: xp
        }),
      });
      
      if (response.ok) {
        // Cache'i yenile
        queryClient.invalidateQueries({ queryKey: ['/api/focus-sessions'] });
      }
    } catch (error) {
      console.error('Focus session kaydetme hatası:', error);
    }
  };
  
  // Timer başlat
  const startTimer = () => {
    if (remainingSeconds === 0) {
      setRemainingSeconds(selectedMinutes * 60);
    }
    setIsActive(true);
    setIsPaused(false);
    
    toast({
      title: "Odaklanma başladı!",
      description: `${selectedMinutes} dakikalık odaklanma seansı başladı.`,
    });
  };
  
  // Timer duraklat/devam ettir
  const togglePause = () => {
    setIsPaused(!isPaused);
  };
  
  // Timer sıfırla
  const resetTimer = () => {
    setIsActive(false);
    setIsPaused(false);
    setRemainingSeconds(0);
  };
  
  // Süre seçimi
  const selectDuration = (minutes: number) => {
    if (!isActive) {
      const limitedMinutes = Math.min(Math.max(minutes, 5), 300);
      setSelectedMinutes(limitedMinutes);
      setRemainingSeconds(0);
    }
  };
  
  // Tutacak sürükleme başlatma
  const handleTimerHandleMouseDown = (e: React.MouseEvent) => {
    if (isActive) return; // Timer aktifken süre değiştirilemez
    
    e.stopPropagation();
    e.preventDefault();
    
    setIsDragging(true);
    
    const timerEl = e.currentTarget.closest('.timer-container');
    if (!timerEl) return;
    
    const rect = timerEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;
    
    let startAngle = Math.atan2(dy, dx);
    if (startAngle < 0) startAngle += 2 * Math.PI;
    
    setDragStartAngle(startAngle);
    setLastPosition({ x: e.clientX, y: e.clientY });
    
    document.addEventListener("mousemove", handleGlobalMouseMove);
    document.addEventListener("mouseup", handleGlobalMouseUp);
  };
  
  // Global fare hareketi
  const handleGlobalMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    
    const timerEl = document.querySelector(".timer-container");
    if (!timerEl) return;
    
    const rect = timerEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;
    
    let angle = Math.atan2(dy, dx);
    if (angle < 0) angle += 2 * Math.PI;
    
    // Açıyı dakikaya çevir (5-300 arası)
    const normalizedAngle = (angle + Math.PI / 2) % (2 * Math.PI);
    const targetMinutes = Math.round(5 + (normalizedAngle / (2 * Math.PI)) * 295);
    const limitedMinutes = Math.min(Math.max(targetMinutes, 5), 300);
    
    setSelectedMinutes(limitedMinutes);
    setLastPosition({ x: e.clientX, y: e.clientY });
  };
  
  // Global fare bırakma
  const handleGlobalMouseUp = () => {
    setIsDragging(false);
    document.removeEventListener("mousemove", handleGlobalMouseMove);
    document.removeEventListener("mouseup", handleGlobalMouseUp);
  };
  
  // Temizlik
  useEffect(() => {
    return () => {
      document.removeEventListener("mousemove", handleGlobalMouseMove);
      document.removeEventListener("mouseup", handleGlobalMouseUp);
    };
  }, []);
  
  // Zaman formatı
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // Ödül popup'ını kapat
  const closeReward = () => {
    setShowReward(false);
  };
  
  const displayTime = remainingSeconds > 0 ? remainingSeconds : selectedMinutes * 60;
  const progressPercentage = remainingSeconds > 0 
    ? (remainingSeconds / (selectedMinutes * 60)) * 100 
    : 100;
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 pb-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Odak Zamanlayıcı</h1>
          <p className="text-gray-600">Odaklan, üret ve ödüllerini kazan!</p>
        </div>
        
        {/* Ana Timer */}
        <div className="flex flex-col items-center mb-8">
          <Card className="w-full max-w-md">
            <CardContent className="p-8 text-center">
              {/* Dairesel Tutacaklı Timer */}
              <div className="relative w-64 h-64 mx-auto mb-6 timer-container">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Arka plan daire */}
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    stroke="#e5e7eb"
                    strokeWidth="4"
                    fill="none"
                  />
                  {/* Progress daire */}
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    stroke="#3b82f6"
                    strokeWidth="4"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 45}`}
                    strokeDashoffset={`${2 * Math.PI * 45 * (1 - progressPercentage / 100)}`}
                    className="transition-all duration-300"
                  />
                  
                  {/* Tutacak - Süre ayarı için */}
                  {!isActive && (
                    <g>
                      {/* Tutacak çizgisi */}
                      <line
                        x1="50"
                        y1="5"
                        x2="50"
                        y2="15"
                        stroke="#10b981"
                        strokeWidth="3"
                        strokeLinecap="round"
                        transform={`rotate(${((selectedMinutes - 5) / 295) * 360} 50 50)`}
                      />
                      {/* Tutacak noktası */}
                      <circle
                        cx="50"
                        cy="5"
                        r="6"
                        fill="#10b981"
                        stroke="#ffffff"
                        strokeWidth="2"
                        className="cursor-pointer hover:scale-110 transition-transform"
                        transform={`rotate(${((selectedMinutes - 5) / 295) * 360} 50 50)`}
                        onMouseDown={handleTimerHandleMouseDown}
                        style={{ transformOrigin: '50px 50px' }}
                      />
                    </g>
                  )}
                </svg>
                
                {/* Zaman gösterimi */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-4xl font-bold text-gray-800">
                    {formatTime(displayTime)}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {selectedMinutes} dakika
                  </div>
                  {!isActive && (
                    <div className="text-xs text-gray-500 mt-1">
                      Tutacağı sürükleyerek ayarlayın
                    </div>
                  )}
                </div>
              </div>
              
              {/* Kontrol Butonları */}
              <div className="flex justify-center gap-4">
                {!isActive ? (
                  <Button 
                    onClick={startTimer}
                    className="bg-green-500 hover:bg-green-600 text-white px-8 py-3"
                    size="lg"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    Başlat
                  </Button>
                ) : (
                  <>
                    <Button 
                      onClick={togglePause}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-3"
                      size="lg"
                    >
                      {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                    </Button>
                    <Button 
                      onClick={resetTimer}
                      variant="outline"
                      className="px-6 py-3"
                      size="lg"
                    >
                      <RotateCcw className="w-5 h-5" />
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Süre Seçimi */}
        {!isActive && (
          <Card className="w-full max-w-4xl mx-auto">
            <CardHeader>
              <CardTitle className="text-center">Odaklanma Süresi Seç</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[5, 15, 25, 30, 45, 60, 90, 120, 180].map((minutes) => (
                  <Button
                    key={minutes}
                    onClick={() => selectDuration(minutes)}
                    variant={selectedMinutes === minutes ? "default" : "outline"}
                    className="h-16 text-lg font-semibold"
                  >
                    {minutes} dk
                  </Button>
                ))}
              </div>
              
              {/* Özel süre girişi */}
              <div className="mt-6 flex items-center justify-center gap-4">
                <label className="text-sm font-medium">Özel süre:</label>
                <input
                  type="number"
                  min="5"
                  max="300"
                  value={selectedMinutes}
                  onChange={(e) => selectDuration(Number(e.target.value))}
                  className="w-20 px-3 py-2 border border-gray-300 rounded-md text-center"
                />
                <span className="text-sm text-gray-600">dakika</span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Ödül Popup */}
      {showReward && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardContent className="p-8 text-center">
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Tebrikler! 🎉
              </h2>
              <p className="text-gray-600 mb-6">
                {selectedMinutes} dakikalık odaklanma seansını tamamladın!
              </p>
              
              <div className="flex justify-center gap-8 mb-6">
                <div className="text-center">
                  <Coins className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-yellow-600">+{earnedCoins}</div>
                  <div className="text-sm text-gray-600">Coin</div>
                </div>
                <div className="text-center">
                  <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-white font-bold text-sm">XP</span>
                  </div>
                  <div className="text-2xl font-bold text-purple-600">+{earnedXP}</div>
                  <div className="text-sm text-gray-600">Deneyim</div>
                </div>
              </div>
              
              <Button 
                onClick={closeReward}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white"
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