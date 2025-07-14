import React, { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import FocusTimer from "@/components/FocusTimer";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Building, CircleX, RefreshCw, Play, Pause, Trophy, Volume2, VolumeX, Menu } from "lucide-react";
import { FocusSession } from "@shared/schema";
import MobileNavigation from "@/components/MobileNavigation";
import { useLocation } from "wouter";
import { useAppContext } from "@/context/AppContext";
import { apiRequest } from "@/lib/queryClient";

export default function FocusMode() {
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [selectedDuration, setSelectedDuration] = useState(3600); // Varsayılan 60 dakika (60*60 = 3600 saniye)
  const [customDuration, setCustomDuration] = useState(60); // Dakika cinsinden özel süre - 60 dakika ile başla
  const [completedSession, setCompletedSession] = useState<null | { coins: number, xp: number, duration: number, isFailure?: boolean }>(null);
  const [soundEnabled, setSoundEnabled] = useState(true); // Ses açık/kapalı
  const [timerColor, setTimerColor] = useState("#F59E0B"); // Timer rengi - varsayılan amber
  const [showColorMenu, setShowColorMenu] = useState(false); // Renk menüsü açık/kapalı
  
  // Global ses durumu - closure sorununu çözer
  (window as any).focusSoundEnabled = soundEnabled;
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null); // Başlangıç zamanı
  const [graceSecondsLeft, setGraceSecondsLeft] = useState<number | null>(null); // 30 saniye geri sayım
  const { toast } = useToast();
  const menuRef = useRef<HTMLDivElement>(null);
  const [_, setLocation] = useLocation();
  const { setSelectedTab, currentUser, updateUserData } = useAppContext();

  // Focus sekmesinin seçili olduğunu garanti et
  useEffect(() => {
    setSelectedTab("focus");
  }, [setSelectedTab]);

  // Focus session completion handler - backend ile real-time sync
  const handleFocusCompletion = async (durationMinutes: number, rewards: { coins: number, xp: number }) => {
    if (!currentUser) return;
    
    try {
      console.log(`🎯 Focus tamamlandı: ${durationMinutes} dakika, ${rewards.coins} coin, ${rewards.xp} XP`);
      
      const response = await apiRequest("POST", "/api/focus-sessions/complete", {
        userId: currentUser.id,
        duration: durationMinutes,
        sessionType: "focus"
      });
      
      if (response.success) {
        // Local user data-nı güncelle (AppContext üzerinden)
        updateUserData({
          coins: response.user.coins,
          xp: response.user.xp
        });
        
        console.log(`💰 Kullanıcı coins güncellendi: ${response.user.coins}, XP: ${response.user.xp}`);
        
        toast({
          title: "Odaklanma Tamamlandı!",
          description: response.message,
        });
      }
    } catch (error) {
      console.error("Focus completion API error:", error);
      toast({
        title: "Hata",
        description: "Ödüller kaydedilirken bir sorun oluştu",
        variant: "destructive"
      });
    }
  };

  // Focus session failure handler - sadece kayıt, penalty yox 
  const handleFocusFailure = async (completedMinutes: number) => {
    if (!currentUser) return;
    
    try {
      console.log(`❌ Focus başarısız: ${completedMinutes} dakika tamamlandı`);
      
      // Failed session'ları sadece kayıt məqsədilə saxlayırıq
      await apiRequest("POST", "/api/focus-sessions", {
        userId: currentUser.id,
        duration: completedMinutes,
        completedAt: new Date().toISOString(),
        sessionType: "failed"
      });
      
      console.log("Failed focus session recorded");
    } catch (error) {
      console.error("Focus failure recording error:", error);
    }
  };
  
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

  // Ödül hesaplama sistemi - keçid səviyyələri dəqiqləşdirilmiş
  const calculateRewards = (durationMinutes: number) => {
    if (durationMinutes >= 5 && durationMinutes < 35) {
      return { coins: 10, xp: 10 };
    } else if (durationMinutes >= 35 && durationMinutes < 65) {
      return { coins: 20, xp: 20 };
    } else if (durationMinutes >= 65 && durationMinutes < 125) {
      return { coins: 40, xp: 40 };
    } else if (durationMinutes >= 125 && durationMinutes < 155) {
      return { coins: 60, xp: 60 };
    } else if (durationMinutes >= 155 && durationMinutes < 180) {
      return { coins: 80, xp: 80 };
    }
    return { coins: 0, xp: 0 };
  };

  // Özel süre seçimini güncelleme
  const updateCustomDuration = (minutes: number) => {
    // Dakikayı güncelle (5-180 dakika arasında)
    const limitedMinutes = Math.min(Math.max(minutes, 5), 180);
    setCustomDuration(limitedMinutes);
    
    // Dakikayı saniyeye çevir
    const seconds = limitedMinutes * 60;
    setSelectedDuration(seconds);
  };
  
  // Zamanlayıcı tıklama işlemi - dairesel zamanlayıcıya tıklandığında
  // Artık tıklamalara tepki vermeyecek, sadece sürükleme ile kontrol edilecek
  // Bu sürekli dalgalanma sorununu çözecek
  const handleTimerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Tüm tıklama olaylarını engelle - sadece sürükleme işlemleri aktif
    e.preventDefault();
    e.stopPropagation();
    
    // Tıklamalara tepki vermiyoruz, sadece tutacak sürükleme aktif
    // Bu şekilde tıklama tepkiselliği kapatılmış olacak
    // Kullanıcı sadece tutacağı kullanarak zamanlayıcıyı ayarlayabilecek
  };
  
  // Fare sürükleme durumu ve başlangıç değerleri
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartAngle, setDragStartAngle] = useState(0);
  const [lastAngle, setLastAngle] = useState(0);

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
  const [totalRotation, setTotalRotation] = useState(0);
  const [lastPosition, setLastPosition] = useState<{x: number, y: number} | null>(null);
  
  // Zamanlayıcı üzerinde fare hareketi - sürükleme sırasında
  const handleTimerDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    
    // Sadece sürükleme modunda ise güncelle
    // Bu sayede sadece bilinçli sürükleme işlemi yapılırken değişiklik olur
    const rect = e.currentTarget.getBoundingClientRect();
    updateTimerFromMousePosition(e.clientX, e.clientY, rect);
    
    // Her zaman last position'u güncelle ki mouse up olayında
    // elimizde son geçerli koordinatlar olsun
    setLastPosition({
      x: e.clientX,
      y: e.clientY
    });
  };
  
  // Fare pozisyonundan süreyi güncelle - sadece tek yönde ilerleyecek şekilde
  // Bu fonksiyon SADECE tutacak ile sürükleme başladığında çağrılmalı
  const updateTimerFromMousePosition = (clientX: number, clientY: number, rect: DOMRect) => {
    // ÖNEMLİ: Eğer sürükleme modu aktif değilse, kesinlikle hiçbir şey yapma
    // Bu, yeşil tutacak haricindeki alanlara tıklandığında halkayı hareket ettirmeyi engeller
    if (!isDragging) {
      return;
    }
    
    // Dairenin merkezi
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Fare pozisyonunun merkeze göre açısı
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    
    // Açıyı hesapla (radyan cinsinden) - tam olarak saat 12 pozisyonundan başlayacak şekilde
    let angle = Math.atan2(dy, dx);
    
    // Açıyı normalize et (0-2π)
    if (angle < 0) angle += 2 * Math.PI;
    
    // Daha optimum ve pürüssüz kontrol sistemi
    
    // Açıyı dakikaya dönüştür (0-360 derece -> 5-180 dakika)
    // Referans noktası: Saat 12 pozisyonu -90 derece (-π/2 veya 3π/2)
    // 0 derece açı = 48.75 dakika
    // 90 derece açı = 92.5 dakika
    // 180 derece açı = 136.25 dakika
    // 270 derece açı = 180 dakika (max)
    // -90 derece açı = 5 dakika (min)
    
    // Normalize edilmiş açı - 0-360 derece çevrimi - saat 12 (270 derece) referans noktası
    const normalizedAngle = (angle + 2 * Math.PI) % (2 * Math.PI);
    
    // Hedef dakika - açıya göre hesaplanan süre
    let targetMinutes = 5;
    
    // Açı 90 derece (saat 6) civarında mı?
    const isNear90Degrees = Math.abs(normalizedAngle - Math.PI/2) < 0.1;
    
    // Açı 270 derece (saat 12) civarında mı?
    const isNear270Degrees = Math.abs(normalizedAngle - 3 * Math.PI/2) < 0.1;
    
    // Tam saat 12 pozisyonu kontrolü (5 dakika) - daha yumuşak geçiş için
    if (isNear270Degrees || normalizedAngle > 1.5 * Math.PI && normalizedAngle <= 2 * Math.PI) {
      // 270-360 derece arası (saat 9-12) - minimum değere yaklaşıyor
      targetMinutes = 5; // minimum süre
    }
    // Tam saat 6 pozisyonu kontrolü (180 dakika) - daha yumuşak geçiş için
    else if (isNear90Degrees || (normalizedAngle >= 0 && normalizedAngle < 0.5 * Math.PI)) {
      // 0-90 derece arası (saat 3-6) - maksimum değere yaklaşıyor
      targetMinutes = 180; // maksimum süre
    }
    // Normal hareket aralığı - doğrusal interpolasyon
    else {
      // Açıya göre dakika hesapla - yumuşak geçişli
      if (normalizedAngle > 0.5 * Math.PI && normalizedAngle < 1.5 * Math.PI) {
        // 90-270 derece arası (saat 6-12, alt yarım daire)
        // 90 derece = 180 dakika, 270 derece = 5 dakika
        // Ters orantılı (açı arttıkça dakika düşüyor)
        const ratio = (normalizedAngle - 0.5 * Math.PI) / Math.PI;
        targetMinutes = 180 - (ratio * 175);
      } else {
        // 270-360 ve 0-90 derece arası işlendi, buraya düşmemeli
        targetMinutes = 5;
      }
    }
    
    // Dakika değerini doğru aralığa sınırla
    targetMinutes = Math.max(5, Math.min(180, Math.round(targetMinutes)));
    
    // Tutarlılık kontrolü - ani değişimleri önle
    if (Math.abs(targetMinutes - customDuration) > 50 && isDragging) {
      // Önceki değere yakın tut - ani sıçramayı engelle
      if (customDuration > 90) {
        targetMinutes = 180; // üst limite yakınsa
      } else {
        targetMinutes = 5; // alt limite yakınsa
      }
    }
    
    // Dakikayı güncelle (takılmayı önlemek için sadece gerçekten değişmişse)
    if (targetMinutes !== customDuration) {
      setCustomDuration(targetMinutes);
      // Dakika değerini gerçek zamanlı olarak güncelle
      setSelectedDuration(targetMinutes * 60);
    }
    
    // Son açıyı kaydet
    setLastAngle(angle);
    
    // Açı farkı hesapla - bu yön kontrolü için kullanılacak
    if (isDragging) {
      // Önceki açı ile şu anki açı arasındaki fark
      let angleDiff = angle - dragStartAngle;
      
      // Büyük atlamalar için düzeltme
      if (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
      if (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
      
      const currentMinutes = customDuration;
      
      // Saat 12 yönünden başlayarak normalize edilmiş açı (0-1 arasında)
      const normalizedCurrentAngle = ((totalRotation + Math.PI/2) % (2 * Math.PI)) / (2 * Math.PI);
      
      // Şu anki açı değerine göre dakika hesapla (5-180 arası)
      const currentAngleMinutes = Math.round(5 + normalizedCurrentAngle * 175);
      
      // ** ÖNEMLİ KISITLAMA: Sadece saat yönünün tersine 5->180 ** 
      // Açı değişimi pozitifse (saat yönünün tersine) ve 180'den küçükse
      // VEYA negatifse (saat yönünde) ve 5'ten büyükse izin ver
      
      // Önce yön kontrolü
      // 1. Sağdan sola hareket (saat yönünün tersine): zamanı artırmak için
      // 2. Soldan sağa hareket (saat yönünde): zamanı azaltmak için
      
      let minutesChange = 0;
      let allowMovement = false;
      
      // Saat yönünün tersine (zamanı artır) - 180'den küçükse
      if (angleDiff > 0 && currentMinutes < 180) {
        minutesChange = Math.abs(angleDiff) * (175 / (2 * Math.PI));
        allowMovement = true;
      } 
      // Saat yönünde (zamanı azalt) - 5'ten büyükse
      else if (angleDiff < 0 && currentMinutes > 5) {
        minutesChange = -Math.abs(angleDiff) * (175 / (2 * Math.PI));
        allowMovement = true;
      }
      
      if (allowMovement) {
        // Yeni dakika değeri
        let newMinutes = Math.round(currentMinutes + minutesChange);
        
        // 5-180 aralığında sınırla
        newMinutes = Math.min(Math.max(newMinutes, 5), 180);
        
        // Süreyi güncelle
        updateCustomDuration(newMinutes);
      }
      
      // Yeni başlangıç açısını kaydet
      setDragStartAngle(angle);
    }
    
    // Son açıyı kaydet (görsel için)
    setTotalRotation(angle);
  };
  
  // Zamanlayıcı tutacağı fare tuşuna basılması - sürükleme başlatma
  const handleTimerHandleMouseDown = (e: React.MouseEvent) => {
    // Olayın balonlanmasını engelle
    e.stopPropagation();
    e.preventDefault();
    
    // Sürükleme durumunu başlat - bu çok önemli
    setIsDragging(true);
    
    // Dairenin merkezi
    const timerEl = document.querySelector(".timer-dial");
    if (!timerEl || !(timerEl instanceof HTMLElement)) return;
    
    const rect = timerEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Fare pozisyonunun merkeze göre açısı
    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;
    
    // Başlangıç açısını hesapla
    let startAngle = Math.atan2(dy, dx);
    if (startAngle < 0) startAngle += 2 * Math.PI;
    
    // Başlangıç pozisyonunu kaydet - sürüklemeye başladığımız konum
    setLastPosition({
      x: e.clientX,
      y: e.clientY
    });
    
    // Açı başlangıcını kaydet
    setDragStartAngle(startAngle);
    
    // Fare hareketlerini ve bırakma olayını global olarak dinle
    document.addEventListener("mousemove", handleGlobalMouseMove);
    document.addEventListener("mouseup", handleGlobalMouseUp);
  };
  
  // Global fare hareketi (sürükleme sırasında) - basitleştirilmiş ve hata düzeltmeli
  const handleGlobalMouseMove = (e: MouseEvent) => {
    // SADECE tutacaktan başlayan sürükleme işlemi aktifse çalış
    if (!isDragging) return;
    
    // Zamanlayıcı dairesini bul
    const timerEl = document.querySelector(".timer-dial");
    if (!timerEl || !(timerEl instanceof HTMLElement)) return;
    
    // Son fareyi bırakma konumunu güncelle
    setLastPosition({
      x: e.clientX,
      y: e.clientY
    });
    
    // Doğrudan güncelle - basitleştirilmiş yaklaşım
    const rect = timerEl.getBoundingClientRect();
    
    // Anlık güncelleme - sürekli günceller
    updateTimerFromMousePosition(e.clientX, e.clientY, rect);
  };
  
  // Global fare bırakma olayı - sürükleme sonlandığında
  const handleGlobalMouseUp = () => {
    if (isDragging) {
      // Son pozisyonu sabitleme işlemi
      if (lastPosition) {
        // Timerı bul
        const timerEl = document.querySelector(".timer-dial");
        if (timerEl && timerEl instanceof HTMLElement) {
          const rect = timerEl.getBoundingClientRect();
          
          // Bıraktığımız son konumda kalsın diye son kez güncelleme
          updateTimerFromMousePosition(lastPosition.x, lastPosition.y, rect);
          
          // 180 dakikaya yakınsa 180'de sabitlenir
          if (customDuration > 160) {
            setCustomDuration(180);
          } 
          // 5 dakikaya yakınsa 5'te sabitlenir
          else if (customDuration < 20) {
            setCustomDuration(5);
          }
        }
      }
      
      // Olay dinleyicilerini kaldır
      document.removeEventListener("mousemove", handleGlobalMouseMove);
      document.removeEventListener("mouseup", handleGlobalMouseUp);
      
      // Sürükleme modunu en son kapat - çok önemli
      // Bu sayede diğer tüm hesaplamalar ve konum sabitlemeleri 
      // sürükleme modundayken yapılır
      setIsDragging(false);
    }
  };
  
  // Bileşen temizlendiğinde global olay dinleyicilerini kaldır
  useEffect(() => {
    return () => {
      document.removeEventListener("mousemove", handleGlobalMouseMove);
      document.removeEventListener("mouseup", handleGlobalMouseUp);
    };
  }, []);
  
  // TEMİZ ODAKLANMA SİSTEMİ - SADECE BAŞLAT BUTONU
  const handleStartFocus = () => {
    // Geri sayım moduna geç - selectedDuration'dan 0'a kadar
    setTimerSeconds(selectedDuration);
    setIsTimerActive(true);
    setSessionStartTime(Date.now()); // Başlangıç zamanını kaydet
    setGraceSecondsLeft(30); // 30 saniye grace period başlat
    
    // Geri sayım zamanlayıcısı (dakika başına tik tak sesi)
    const interval = setInterval(() => {
      setTimerSeconds(prev => {
        const newTime = prev - 1;
        
        // Her saniye TİK TAK sesi (SADECE ses açıksa)
        if ((window as any).focusSoundEnabled && newTime > 0) {
          // Gerçek tik tak sesi - daha net ve keskin
          try {
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // ESKİ DUVAR SAATİ SESİ - çok daha gerçekçi tik-tak
            if (newTime % 2 === 0) {
              // TİK sesi (daha derin, ahşap ses)
              oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
              oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.2);
              oscillator.type = 'triangle'; // Daha yumuşak, ahşap ton
            } else {
              // TAK sesi (hafifçe farklı)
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
        
        // Süre tamamlandıysa
        if (newTime <= 0) {
          clearInterval((window as any).focusInterval);
          setIsTimerActive(false);
          
          // Ödülü hesapla
          const completedMinutes = Math.floor(selectedDuration / 60);
          const rewards = calculateRewards(completedMinutes);
          
          // BAŞARI SESİ ÇALAR
          try {
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // Başarı sesi - yükselen tonlar
            oscillator.frequency.setValueAtTime(523, audioContext.currentTime); // C
            oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.2); // E
            oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.4); // G
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.8);
          } catch (e) {
            // Ses çalamazsa sessiz devam et
          }

          // Backend-ə focus session completion göndər və real-time coins/xp güncelle
          handleFocusCompletion(completedMinutes, rewards);
          
          // Ödül popup'ını göster
          setCompletedSession({
            coins: rewards.coins,
            xp: rewards.xp,
            duration: completedMinutes
          });
          
          return 0;
        }
        return newTime;
      });
      
      // Grace period sayacını güncelle
      setGraceSecondsLeft(prev => {
        if (prev && prev > 0) {
          return prev - 1;
        } else if (prev === 1) {
          return 0; // Grace period bitti
        }
        return prev;
      });
    }, 1000);
    
    // Interval'i kaydet
    (window as any).focusInterval = interval;
    
    toast({
      title: "Odaklanma başladı!",
      description: `${Math.floor(selectedDuration / 60)} dakika odaklanın.`,
    });
  };

  // Zamanlayıcıyı durdur - 30 saniye grace period sistemi
  const handleStopFocus = () => {
    if ((window as any).focusInterval) {
      clearInterval((window as any).focusInterval);
    }
    setIsTimerActive(false);
    
    // 30 saniye grace period kontrolü
    if (sessionStartTime) {
      const elapsedTime = (Date.now() - sessionStartTime) / 1000; // saniye
      
      if (elapsedTime <= 30) {
        // İlk 30 saniye - ceza yok
        setTimerSeconds(0);
        setSessionStartTime(null);
        
        toast({
          title: "Odaklanma durduruldu",
          description: "İlk 30 saniye içinde durdurdunuz, ceza yok!",
        });
      } else {
        // 30 saniye sonra - TAM CEZA (kaybetsin)
        const totalMinutes = Math.floor(selectedDuration / 60);
        const completedMinutes = Math.floor((selectedDuration - timerSeconds) / 60);
        const rewards = calculateRewards(totalMinutes);
        const penaltyRewards = {
          coins: -rewards.coins, // TAM kaybetsin
          xp: -rewards.xp // TAM kaybetsin
        };
        
        // BAŞARISIZLIK SESİ
        try {
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          // Başarısızlık sesi - düşen tonlar
          oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.5);
          gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
          
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.5);
        } catch (e) {
          // Ses çalamazsa sessiz devam et
        }
        
        // Backend-ə failed session göndər (sadəcə kayıt, penalty backend-də yox)
        handleFocusFailure(completedMinutes);
        
        // Başarısızlık popup'ı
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
      <main className="flex-1">
        <div className="container mx-auto p-2 sm:p-4">
          <div className="max-w-4xl mx-auto px-2 sm:px-4 py-4 sm:py-8">
            {/* SÜRE BUTONLARI */}
            <div className="flex flex-col items-center gap-4 sm:gap-6 mb-6 sm:mb-8">
              
              {/* RESİMDEKİ GİBİ ÜST BUTONLAR - RENKLİ VE HAMBURGER MENÜ */}
              <div className="flex flex-wrap justify-center items-center gap-2 sm:gap-4">
              
              <Button 
                onClick={() => {
                  setSelectedDuration(3600); // 1 saat
                  setCustomDuration(60);
                }}
                className={`px-3 sm:px-6 py-2 text-sm sm:text-base text-white ${selectedDuration === 3600 ? 'bg-green-500 hover:bg-green-600 shadow-lg scale-105' : 'bg-green-400 hover:bg-green-500'}`}
              >
                1 Saat
              </Button>
              <Button 
                onClick={() => {
                  setSelectedDuration(7200); // 2 saat
                  setCustomDuration(120);
                }}
                className={`px-3 sm:px-6 py-2 text-sm sm:text-base text-white ${selectedDuration === 7200 ? 'bg-blue-500 hover:bg-blue-600 shadow-lg scale-105' : 'bg-blue-400 hover:bg-blue-500'}`}
              >
                2 Saat
              </Button>
              <Button 
                onClick={() => {
                  setSelectedDuration(10800); // 3 saat
                  setCustomDuration(180);
                }}
                className={`px-3 sm:px-6 py-2 text-sm sm:text-base text-white ${selectedDuration === 10800 ? 'bg-purple-500 hover:bg-purple-600 shadow-lg scale-105' : 'bg-purple-400 hover:bg-purple-500'}`}
              >
                3 Saat
              </Button>
              
              {/* HAMBURGER MENÜ - SÜRE BUTONLARININ SAĞINDA */}
              <div className="relative ml-4" ref={menuRef}>
                <Button
                  onClick={() => setShowColorMenu(!showColorMenu)}
                  variant="ghost"
                  size="sm"
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <Menu className="h-6 w-6 text-gray-600" />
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
            
            <div className="flex flex-col gap-4 sm:gap-6 justify-center items-center">
              {/* Timer Bölümü - Tüm Ekrana Optimize */}
              <div className="w-full max-w-3xl">
                <Card>
                  <CardContent className="p-4 sm:p-6">
                    <div className="text-center">
                      
                      {/* Dairesel Saat Seçici */}
                      <div className="w-full max-w-[500px] mx-auto py-8 sm:py-12 px-4 sm:px-8 bg-[#F9F9F9] rounded-xl shadow-lg mb-6 sm:mb-8 relative overflow-hidden" style={{ touchAction: 'pan-y' }}>
                        {/* SES KONTROL BUTONU - TIMER'IN ÜZERİNDE */}
                        <Button
                          onClick={() => {
                            const newSoundState = !soundEnabled;
                            setSoundEnabled(newSoundState);
                            (window as any).focusSoundEnabled = newSoundState;
                          }}
                          variant="ghost"
                          size="sm"
                          className="absolute top-2 right-2 z-10 p-2"
                        >
                          {soundEnabled ? (
                            <Volume2 className="h-5 w-5 text-amber-600" />
                          ) : (
                            <VolumeX className="h-5 w-5 text-gray-400" />
                          )}
                        </Button>

                        {/* Timer Container - Tam Ortalanmış */}
                        <div className="flex items-center justify-center w-full -mt-2" style={{ touchAction: 'none' }}>
                          {/* Dış daire konteyner - MÜKEMMEL DAİRE */}
                          <div 
                            className="relative w-64 h-64 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-full shadow-lg border-2"
                            style={{ 
                              background: `linear-gradient(to bottom right, ${timerColor}10, ${timerColor}20)`,
                              borderColor: `${timerColor}40`,
                              aspectRatio: '1/1',
                              touchAction: 'none'
                            }}
                          onTouchStart={(e) => {
                            if (isTimerActive) return;
                            e.preventDefault?.();
                            const touch = e.touches[0];
                            if (touch) {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const centerX = rect.left + rect.width / 2;
                              const centerY = rect.top + rect.height / 2;
                              setLastPosition({ x: touch.clientX, y: touch.clientY });
                              setIsDragging(true);
                            }
                          }}
                          onTouchMove={(e) => {
                            if (!isDragging || isTimerActive) return;
                            e.preventDefault?.();
                            const touch = e.touches[0];
                            if (touch && lastPosition) {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const centerX = rect.left + rect.width / 2;
                              const centerY = rect.top + rect.height / 2;
                              
                              // Dönüş açısını hesapla
                              const prevAngle = Math.atan2(lastPosition.y - centerY, lastPosition.x - centerX);
                              const newAngle = Math.atan2(touch.clientY - centerY, touch.clientX - centerX);
                              let angleDiff = newAngle - prevAngle;
                              
                              // Açı farkını normalize et
                              if (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
                              if (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
                              
                              // Açıyı dakikaya çevir (radyan -> dakika) - Daha kontrollü akıcılık
                              const minuteChange = Math.round((angleDiff * 180 / Math.PI) / 10) * 5;
                              // Hareket eşiği - daha az akıcı ancak daha kontrollü
                              if (Math.abs(angleDiff) > 0.1 && minuteChange !== 0) {
                                const newMinutes = Math.max(5, Math.min(180, customDuration + minuteChange));
                                setLastPosition({ x: touch.clientX, y: touch.clientY });
                                // Gecikme olmadan anında güncelleme
                                updateCustomDuration(newMinutes);
                              }
                            }
                          }}
                          onTouchEnd={() => setIsDragging(false)}
                          onMouseDown={(e) => {
                            if (isTimerActive) return;
                            const rect = e.currentTarget.getBoundingClientRect();
                            const centerX = rect.left + rect.width / 2;
                            const centerY = rect.top + rect.height / 2;
                            setLastPosition({ x: e.clientX, y: e.clientY });
                            setIsDragging(true);
                          }}
                          onMouseMove={(e) => {
                            if (!isDragging || isTimerActive) return;
                            if (lastPosition) {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const centerX = rect.left + rect.width / 2;
                              const centerY = rect.top + rect.height / 2;
                              
                              // Dönüş açısını hesapla
                              const prevAngle = Math.atan2(lastPosition.y - centerY, lastPosition.x - centerX);
                              const newAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
                              let angleDiff = newAngle - prevAngle;
                              
                              // Açı farkını normalize et
                              if (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
                              if (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
                              
                              // Açıyı dakikaya çevir (radyan -> dakika) - Daha kontrollü akıcılık
                              const minuteChange = Math.round((angleDiff * 180 / Math.PI) / 10) * 5;
                              // Hareket eşiği - daha az akıcı ancak daha kontrollü
                              if (Math.abs(angleDiff) > 0.1 && minuteChange !== 0) {
                                const newMinutes = Math.max(5, Math.min(180, customDuration + minuteChange));
                                setLastPosition({ x: e.clientX, y: e.clientY });
                                // Gecikme olmadan anında güncelleme
                                updateCustomDuration(newMinutes);
                              }
                            }
                          }}
                          onMouseUp={() => setIsDragging(false)}
                          onMouseLeave={() => setIsDragging(false)}
                        >
                          {/* İlerleme halkası - kaydırma animasyonu */}
                          <div className="absolute inset-1 rounded-full overflow-hidden">
                            <svg className="w-full h-full" viewBox="0 0 100 100" style={{transform: 'rotate(-90deg)'}}>
                              <circle
                                cx="50"
                                cy="50"
                                r="45"
                                fill="none"
                                stroke={timerColor}
                                strokeWidth="3"
                                strokeDasharray={`${((customDuration - 5) / 175) * 283} 283`}
                                strokeDashoffset="0"
                                className="transition-all duration-300 ease-out"
                              />
                            </svg>
                          </div>
                          
                          {/* Merkez iç daire - sayı göstergesi */}
                          <div className="absolute inset-8 sm:inset-10 lg:inset-12 bg-white rounded-full shadow-inner flex flex-col items-center justify-center"
                            style={{ aspectRatio: '1/1' }}>
                            <div className="text-[28px] sm:text-[36px] lg:text-[44px] font-bold text-gray-800">
                              {isTimerActive 
                                ? `${Math.floor(timerSeconds / 60)}:${(timerSeconds % 60).toString().padStart(2, '0')}` 
                                : `${customDuration}`}
                            </div>
                            <div className="text-xs sm:text-sm lg:text-base text-gray-500">
                              {isTimerActive ? "kalan" : "dakika"}
                            </div>
                          </div>
                          
                          {/* Daire çevresindeki zaman işaretleri */}
                          {!isTimerActive && [30, 60, 90, 120, 150, 180].map((minute) => {
                            // Dakika işaretlerinin pozisyonlarını hesapla
                            const angle = ((minute - 5) / 175) * 2 * Math.PI;
                            const x = 50 + 45 * Math.cos(angle - Math.PI/2);
                            const y = 50 + 45 * Math.sin(angle - Math.PI/2);
                            
                            return (
                              <div 
                                key={minute}
                                className="absolute w-2 h-2 rounded-full"
                                style={{
                                  backgroundColor: timerColor,
                                  left: `${x}%`,
                                  top: `${y}%`,
                                  transform: 'translate(-50%, -50%)'
                                }}
                              />
                            );
                          })}
                          
                          {/* 12 pozisyonunda başlangıç işareti */}
                          <div 
                            className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full shadow"
                            style={{ backgroundColor: timerColor }}
                          ></div>
                          
                          {/* Gösterge - zamanın yerini işaretleyen çember */}
                          {!isTimerActive && (
                            <div 
                              className="absolute w-6 h-6 rounded-full border-2 border-white shadow-lg transition-all duration-300 ease-out"
                              style={{
                                backgroundColor: timerColor,
                                transform: `rotate(${((customDuration - 5) / 175) * 360}deg) translateY(-95px) rotate(-${((customDuration - 5) / 175) * 360}deg)`,
                                top: '50%',
                                left: '50%',
                                marginTop: '-3px',
                                marginLeft: '-3px'
                              }}
                            ></div>
                          )}
                          
                          {/* Görsel geri bildirim - kaydırma sırasında efekt */}
                          {isDragging && !isTimerActive && (
                            <div 
                              className="absolute inset-0 rounded-full bg-opacity-10 z-5"
                              style={{ backgroundColor: `${timerColor}20` }}
                            ></div>
                          )}
                          
                          {/* Zamanlayıcı çalışıyorsa animasyonlu ilerleme */}
                          {isTimerActive && (
                            <>
                              <div className="absolute inset-1 rounded-full overflow-hidden">
                                <svg className="w-full h-full" viewBox="0 0 100 100" style={{transform: 'rotate(-90deg)'}}>
                                  <circle
                                    cx="50"
                                    cy="50"
                                    r="45"
                                    fill="none"
                                    stroke={timerColor}
                                    strokeWidth="4"
                                    strokeDasharray="283"
                                    strokeDashoffset={283 - (timerSeconds / selectedDuration) * 283}
                                    className="transition-all duration-1000 ease-linear"
                                  />
                                </svg>
                              </div>
                              <div className="absolute inset-8 bg-white bg-opacity-90 rounded-full flex flex-col items-center justify-center">
                                <div 
                                  className="text-[36px] font-bold animate-pulse"
                                  style={{ color: timerColor }}
                                >
                                  {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')}
                                </div>
                                <div className="text-sm text-gray-500">kalan süre</div>
                              </div>
                            </>
                          )}
                          </div>
                        </div>
                      
                      {/* BAŞLAT BUTONU VE SES KONTROLÜ - TIMER'IN ALTINDA */}
                      <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6 mt-8">
                        {!isTimerActive ? (
                          <Button 
                            onClick={handleStartFocus}
                            className="w-full py-2 sm:py-3 text-base sm:text-lg text-white transition-all duration-200 hover:shadow-lg"
                            style={{ 
                              backgroundColor: timerColor,
                              filter: 'brightness(1)',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.filter = 'brightness(0.9)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.filter = 'brightness(1)';
                            }}
                          >
                            <Play className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> Başlat ({Math.floor(selectedDuration / 60)} dk)
                          </Button>
                        ) : (
                          <Button 
                            onClick={handleStopFocus}
                            className="w-full bg-red-500 hover:bg-red-600 py-2 sm:py-3 text-base sm:text-lg"
                          >
                            <Pause className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> Durdur
                          </Button>
                        )}

                      </div>
                      
                      {/* Başlat butonu ile çizgi arasında boşluk */}
                      <div className="mt-8"></div>
                      
                      {/* Durum bildirimi */}
                      <div className="border-t border-gray-200 my-1 sm:my-2 pt-3 sm:pt-4">
                        <h4 className="font-medium mb-2 text-sm sm:text-base">Durum</h4>
                        {!isTimerActive ? (
                          <p className="text-xs sm:text-sm bg-yellow-100 text-yellow-800 p-2 rounded">
                            Süreyi seçin ve Başlat butonuna tıklayın
                          </p>
                        ) : (
                          <p className="text-xs sm:text-sm bg-green-100 text-green-800 p-2 rounded">
                            Odaklanma devam ediyor...
                            <br />Kalan süre: {Math.floor(timerSeconds / 60)} dakika {timerSeconds % 60} saniye
                            {graceSecondsLeft !== null && graceSecondsLeft > 0 && (
                              <React.Fragment>
                                <br />
                                <span className="text-orange-600 font-medium">({graceSecondsLeft} saniye güvenli bölge)</span>
                              </React.Fragment>
                            )}
                          </p>
                        )}
                      </div>
                      
                      {/* Ödüller bilgisi */}
                      <div className="text-xs sm:text-sm text-muted-foreground mt-3 sm:mt-4 text-left">
                        <h4 className="font-medium mb-2 text-sm sm:text-base">Ödüller</h4>
                        <div className="space-y-1">
                          <p className="flex items-center">
                            🏆 5-34 dakika: 10 Coin & 10 XP
                          </p>
                          <p className="flex items-center">
                            🏆 35-64 dakika: 20 Coin & 20 XP
                          </p>
                          <p className="flex items-center">
                            🏆 65-124 dakika: 40 Coin & 40 XP
                          </p>
                          <p className="flex items-center">
                            🏆 125-154 dakika: 60 Coin & 60 XP
                          </p>
                          <p className="flex items-center">
                            🏆 155-180 dakika: 80 Coin & 80 XP
                          </p>
                        </div>
                      </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
            
            {/* ÖDÜL POPUP'I - Odaklanma tamamlandığında göster */}
            {completedSession && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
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
                    <CardDescription>
                      {completedSession.isFailure 
                        ? `${completedSession.duration} dakika odaklandınız ama erken bıraktınız.`
                        : `${completedSession.duration} dakika odaklanmayı tamamladınız!`
                      }
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <div className="flex justify-center gap-6 mb-6">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-yellow-600">
                          {completedSession.coins}
                        </div>
                        <div className="text-sm text-gray-600">Coin</div>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600">
                          {completedSession.xp}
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
          </div>
        </div>
      </main>
      <MobileNavigation />
    </div>
  );
}