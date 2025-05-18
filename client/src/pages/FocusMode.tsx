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
  const [selectedDuration, setSelectedDuration] = useState(300); // Varsayılan 5 dakika (5*60 = 300 saniye)
  const [customDuration, setCustomDuration] = useState(5); // Dakika cinsinden özel süre - 5 dakika ile başla
  const [selectedBuildings, setSelectedBuildings] = useState<{row: number, col: number, type: string}[]>([]);
  const [selectionMode, setSelectionMode] = useState(false); // Bina seçim modu
  const [availableBuildingCount, setAvailableBuildingCount] = useState(1); // Kaç bina seçebilir
  const [ownedBuildings, setOwnedBuildings] = useState<string[]>([]); // Satın alınmış bina tipleri
  const { toast } = useToast();
  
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

  // Özel süre seçimini güncelleme
  const updateCustomDuration = (minutes: number) => {
    // Dakikayı güncelle (5-180 dakika arasında)
    const limitedMinutes = Math.min(Math.max(minutes, 5), 180);
    setCustomDuration(limitedMinutes);
    
    // Dakikayı saniyeye çevir
    const seconds = limitedMinutes * 60;
    setSelectedDuration(seconds);
    
    // Seçilebilecek bina sayısını güncelle
    // Her 60 dakika için 1 bina (yukarı yuvarlama)
    const buildingCount = Math.ceil(limitedMinutes / 60);
    setAvailableBuildingCount(buildingCount);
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
  
  // Özel süreyi uygula
  const applyCustomDuration = () => {
    // Dakikayı saniyeye çevir
    const seconds = customDuration * 60;
    setSelectedDuration(seconds);
    
    toast({
      title: `${customDuration} dakikalık odaklanma süresi seçildi`,
      description: `${availableBuildingCount} bina yerleştirebilirsiniz.`,
    });
    
    // Bina seçim modunu aktif et
    setSelectionMode(true);
    setSelectedBuildings([]);
  };
  
  // Hazır süre seçimini güncelleme
  const updateDuration = (hours: number) => {
    // Saati saniyeye çevir
    const seconds = hours * 60 * 60;
    setSelectedDuration(seconds);
    // Dakika değerini de güncelle
    setCustomDuration(hours * 60);
    
    // Seçilebilecek bina sayısını güncelle
    // 1 saat - 1 bina, 2 saat - 2 bina, 3 saat - 3 bina
    setAvailableBuildingCount(hours);
    
    toast({
      title: `${hours} saatlik odaklanma süresi seçildi`,
      description: `${hours} bina yerleştirebilirsiniz.`,
    });
    
    // Bina seçim modunu aktif et
    setSelectionMode(true);
    setSelectedBuildings([]);
  };
  
  // Binayı seç
  const selectBuilding = (row: number, col: number, type: string) => {
    if (!selectionMode) return;
    
    // Eğer tüm binalar seçildiyse
    if (selectedBuildings.length >= availableBuildingCount) {
      toast({
        title: "Maksimum bina sayısına ulaştınız",
        description: `${availableBuildingCount} binadan fazlasını seçemezsiniz.`,
        variant: "destructive"
      });
      return;
    }
    
    // Binanın daha önce seçilip seçilmediğini kontrol et
    const alreadySelected = selectedBuildings.some(b => b.row === row && b.col === col);
    if (alreadySelected) {
      toast({
        title: "Bu konum zaten seçilmiş",
        description: "Lütfen başka bir konum seçin.",
        variant: "destructive"
      });
      return;
    }
    
    // Binayı ekle
    setSelectedBuildings(prev => [...prev, { row, col, type }]);
    
    toast({
      title: "Bina konumu seçildi",
      description: `${selectedBuildings.length + 1}/${availableBuildingCount} bina seçildi.`,
    });
    
    // Tüm binalar seçildiyse, inşaata başlama uyarısı göster
    if (selectedBuildings.length + 1 >= availableBuildingCount) {
      toast({
        title: "Tüm binalar seçildi",
        description: "İnşaata başlamak için 'İnşaya Başlayın' butonuna tıklayın.",
      });
    }
  };
  
  // İnşaat/Odaklanma sürecini başlatma veya durdurma
  const handleToggleTimer = () => {
    // Eğer seçim modundaysa ve hiç bina seçilmediyse
    if (selectionMode && selectedBuildings.length === 0) {
      toast({
        title: "Lütfen önce bina konumlarını seçin",
        description: `${availableBuildingCount} bina konumu seçmelisiniz.`,
        variant: "destructive"
      });
      return;
    }
    
    // Eğer seçim modundaysa ve yeterli bina seçilmediyse
    if (selectionMode && selectedBuildings.length < availableBuildingCount) {
      toast({
        title: "Tüm bina konumlarını seçmediniz",
        description: `${selectedBuildings.length}/${availableBuildingCount} bina seçtiniz. Devam etmek istiyor musunuz?`,
      });
      // Kullanıcının onayı alındı kabul edelim
    }
    
    setIsTimerActive(!isTimerActive);
    
    if (!isTimerActive) {
      // Seçim modunu kapat
      setSelectionMode(false);
      
      // Zamanlayıcıyı başlat
      const interval = setInterval(() => {
        setTimerSeconds(prev => {
          // Eğer süre dolmuşsa timer'ı durdur
          if (prev + 1 >= selectedDuration) {
            clearInterval((window as any).focusInterval);
            setIsTimerActive(false);
            
            toast({
              title: "Odaklanma süresi tamamlandı!",
              description: "Tüm binalarınız başarıyla inşa edildi.",
            });
            
            return selectedDuration;
          }
          return prev + 1;
        });
      }, 1000);
      
      // Interval'i window objesi üzerinde saklayalım ki daha sonra temizleyebilelim
      (window as any).focusInterval = interval;
      
      toast({
        title: "İnşaat ve odaklanma süresi başladı",
        description: "Odaklanın ve binalarınızın yavaşça inşa edildiğini izleyin!",
      });
    } else {
      // Zamanlayıcı durdurulduğunda interval'i temizle
      if ((window as any).focusInterval) {
        clearInterval((window as any).focusInterval);
      }
      
      // Tamamlanma oranını hesapla
      const completionRate = (timerSeconds / selectedDuration) * 100;
      
      toast({
        title: "İnşaat duraklatıldı",
        description: `Şu ana kadar: ${Math.floor(timerSeconds / 60)} dakika ${timerSeconds % 60} saniye (${completionRate.toFixed(1)}% tamamlandı)`,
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
      <div className="h-16 border-b flex items-center px-4">
        <h2 className="text-2xl font-bold">Odaklan</h2>
      </div>
      <main className="flex-1">
        <div className="container mx-auto p-4">
          <div className="container max-w-6xl mx-auto px-4 py-8">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6">
              <h1 className="text-3xl font-bold text-gradient mb-4 sm:mb-0">Şehrinizi İnşa Edin</h1>
              
              {isTimerActive || selectionMode ? (
                <Button 
                  onClick={handleToggleTimer}
                  className={`w-full sm:w-auto ${isTimerActive ? "bg-red-500 hover:bg-red-600" : "bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"}`}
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
              ) : (
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                  <div className="space-x-2 flex">
                    <Button 
                      onClick={() => updateDuration(1)}
                      className="bg-green-500 hover:bg-green-600"
                    >
                      1 Saat
                    </Button>
                    <Button 
                      onClick={() => updateDuration(2)}
                      className="bg-blue-500 hover:bg-blue-600"
                    >
                      2 Saat
                    </Button>
                    <Button 
                      onClick={() => updateDuration(3)}
                      className="bg-purple-500 hover:bg-purple-600"
                    >
                      3 Saat
                    </Button>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input 
                      type="number" 
                      value={customDuration}
                      min={5}
                      max={180}
                      className="w-20 h-10 border border-gray-300 rounded px-2"
                      onChange={(e) => updateCustomDuration(parseInt(e.target.value) || 5)}
                    />
                    <span className="text-sm text-gray-600">dk</span>
                    <Button 
                      onClick={applyCustomDuration}
                      className="bg-amber-500 hover:bg-amber-600"
                    >
                      Özel Süre
                    </Button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Sol kolon - Zamanlayıcı */}
              <div className="lg:w-1/3 mb-6 lg:mb-0">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-center">
                      <h3 className="text-xl font-bold mb-4">Odak Zamanlayıcı</h3>
                      
                      {/* Kaydırılabilir Saat Seçici - Tamamen Yeniden Tasarlanmış */}
                      <div className="w-full max-w-[500px] mx-auto py-8 px-6 bg-[#F9F9F9] rounded-xl shadow-lg mb-6">
                        <div 
                          className="relative overflow-hidden h-80 w-full flex flex-col touch-manipulation"
                          onTouchStart={(e) => {
                            if (isTimerActive) return;
                            e.preventDefault?.();
                            const touch = e.touches[0];
                            if (touch) {
                              setLastPosition({ x: touch.clientX, y: touch.clientY });
                              setIsDragging(true);
                            }
                          }}
                          onTouchMove={(e) => {
                            if (!isDragging || isTimerActive) return;
                            e.preventDefault?.();
                            const touch = e.touches[0];
                            if (touch && lastPosition) {
                              const deltaY = lastPosition.y - touch.clientY;
                              if (Math.abs(deltaY) > 10) { // Daha hassas kaydırma
                                const minuteChange = Math.floor(deltaY / 10) * 5;
                                const newMinutes = Math.max(5, Math.min(180, customDuration + minuteChange));
                                setLastPosition({ x: touch.clientX, y: touch.clientY });
                                updateCustomDuration(newMinutes);
                              }
                            }
                          }}
                          onTouchEnd={() => setIsDragging(false)}
                          onMouseDown={(e) => {
                            if (isTimerActive) return;
                            setLastPosition({ x: e.clientX, y: e.clientY });
                            setIsDragging(true);
                          }}
                          onMouseMove={(e) => {
                            if (!isDragging || isTimerActive) return;
                            if (lastPosition) {
                              const deltaY = lastPosition.y - e.clientY;
                              if (Math.abs(deltaY) > 10) { // Daha hassas kaydırma
                                const minuteChange = Math.floor(deltaY / 10) * 5;
                                const newMinutes = Math.max(5, Math.min(180, customDuration + minuteChange));
                                setLastPosition({ x: e.clientX, y: e.clientY });
                                updateCustomDuration(newMinutes);
                              }
                            }
                          }}
                          onMouseUp={() => setIsDragging(false)}
                          onMouseLeave={() => setIsDragging(false)}
                        >
                          {/* Merkez seçim vurgusu - orta seçimin arkaplanı */}
                          <div className="pointer-events-none absolute left-0 right-0 top-1/2 transform -translate-y-1/2 h-16 border-t-2 border-b-2 border-amber-500 bg-amber-100 bg-opacity-50 z-10 rounded-lg"></div>
                          
                          {/* Seçim okları - tam olarak istenen tasarım */}
                          <div className="pointer-events-none absolute left-4 right-4 top-1/2 transform -translate-y-1/2 flex justify-between items-center z-20">
                            <div className="text-amber-500 text-2xl">►</div>
                            <div className="text-amber-500 text-2xl">◄</div>
                          </div>
                          
                          {/* Dakika değerleri listesi - kaydırılabilir */}
                          <div 
                            className="absolute inset-0 flex flex-col items-center justify-center transition-transform ease-out duration-300"
                            style={{ 
                              transform: isTimerActive 
                                ? 'translateY(0)' 
                                : `translateY(${(25 - customDuration) * 16}px)` // Tam olarak uygun kaydırma miktarı
                            }}
                          >
                            {/* Dakika değerleri - 5'ten 180'e */}
                            {Array.from({ length: 36 }, (_, i) => 5 * (i + 1)).map((minutes) => {
                              // Seçili dakika ile arasındaki fark
                              const diff = Math.abs((isTimerActive ? Math.floor(timerSeconds / 60) : customDuration) - minutes);
                              
                              // Görünürlük ve boyut ayarları - tam olarak istenen tasarım
                              let styles = '';
                              if (diff === 0) {
                                // Tam seçili olan (merkez)
                                styles = 'scale-110 font-bold text-[32px] text-gray-800';
                              } else if (diff <= 1) {
                                // Komşu dakikalar (hemen üst ve alt)
                                styles = 'text-[20px] font-medium text-gray-600 opacity-70';
                              } else if (diff <= 2) {
                                // Biraz daha uzak dakikalar
                                styles = 'text-[18px] font-normal text-gray-500 opacity-50';
                              } else if (diff <= 4) {
                                // Daha uzak dakikalar
                                styles = 'text-[16px] font-normal text-gray-400 opacity-40';
                              } else {
                                // Çok uzak dakikalar
                                styles = 'text-[14px] font-normal text-gray-300 opacity-30';
                              }
                              
                              return (
                                <div 
                                  key={minutes}
                                  className={`flex items-center justify-center h-16 transition-all duration-300 ${styles}`}
                                >
                                  {minutes}:00
                                </div>
                              );
                            })}
                          </div>
                          
                          {/* Görsel geri bildirim - kaydırma sırasında efekt */}
                          {isDragging && !isTimerActive && (
                            <div className="absolute inset-0 pointer-events-none bg-amber-100 bg-opacity-10 z-5"></div>
                          )}
                          
                          {/* Mevcut zaman - zamanlayıcı çalışıyorsa */}
                          {isTimerActive && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F9F9F9] bg-opacity-95 z-20">
                              <div className="relative">
                                <div className="absolute -top-8 left-0 right-0 h-1 bg-amber-500 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-green-500 transition-all duration-1000 ease-linear" 
                                    style={{ width: `${(timerSeconds / selectedDuration) * 100}%` }}
                                  ></div>
                                </div>
                                <div className="text-[40px] font-bold text-amber-600 animate-pulse">
                                  {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')}
                                </div>
                              </div>
                              <div className="text-sm text-gray-500 mt-2">kalan süre</div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Durum bildirimi */}
                      <div className="border-t border-gray-200 my-4 pt-4">
                        <h4 className="font-medium mb-2">Durum</h4>
                        {!selectionMode && !isTimerActive ? (
                          <p className="text-sm bg-yellow-100 text-yellow-800 p-2 rounded">
                            Lütfen inşa etmek istediğiniz süreyi seçin
                          </p>
                        ) : selectionMode ? (
                          <p className="text-sm bg-blue-100 text-blue-800 p-2 rounded">
                            Lütfen grid üzerinde {availableBuildingCount} bina konumunu seçin.
                            <br />Seçilen: {selectedBuildings.length}/{availableBuildingCount}
                          </p>
                        ) : isTimerActive ? (
                          <p className="text-sm bg-green-100 text-green-800 p-2 rounded">
                            İnşaat devam ediyor...
                            <br />Tamamlanma: {((timerSeconds / selectedDuration) * 100).toFixed(1)}%
                          </p>
                        ) : null}
                      </div>
                      
                      {/* Ödüller bilgisi */}
                      <div className="text-sm text-muted-foreground mt-4 text-left">
                        <h4 className="font-medium mb-2">Ödüller</h4>
                        <p className={`flex items-center ${selectedDuration >= 3600 ? 'text-green-600 font-medium' : ''}`}>
                          ✓ 1 saat = 1 bina (15 coin)
                        </p>
                        <p className={`flex items-center ${selectedDuration >= 7200 ? 'text-green-600 font-medium' : ''}`}>
                          ✓ 2 saat = 2 bina (35 coin)
                        </p>
                        <p className={`flex items-center ${selectedDuration >= 10800 ? 'text-green-600 font-medium' : ''}`}>
                          ✓ 3 saat = 3 bina + VIP bina (50 coin)
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Sağ kolon - İzometrik grid */}
              <div className="lg:w-2/3">
                <Card>
                  <CardContent className="p-0 overflow-hidden">
                    <DuzOrangeGrid 
                      sessionTime={timerSeconds} 
                      isCompleted={false}
                      selectedBuildings={selectedBuildings}
                      selectionMode={selectionMode}
                      onSelectBuilding={selectBuilding}
                      buildingProgress={timerSeconds / selectedDuration}
                    />
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </main>
      <MobileNavigation />
    </div>
  );
}