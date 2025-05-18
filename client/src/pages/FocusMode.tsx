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
  
  // Tutacağın pozisyonu için kullanılacak global açı değişkeni
  const [clockwiseAngle, setClockwiseAngle] = useState(0); // Tutacağın pozisyonu için - saat 12'de başlar
  
  // Zamanlayıcı üzerinde fare hareketi - sürükleme sırasında
  const handleTimerDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    
    // Sadece sürükleme modunda ise güncelle
    // Bu sayede sadece bilinçli sürükleme işlemi yapılırken değişiklik olur
    const rect = e.currentTarget.getBoundingClientRect();
    updateTimerFromMousePosition(e.clientX, e.clientY, rect);
    
    // GERÇEK ZAMANLI GÜNCELLEME
    // dakika değerini gerçek zamanlı uygula
    setSelectedDuration(customDuration * 60);
    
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
    
    // SAAT 12 POZİSYONU BAŞLANGIÇ NOKTASI (SIFIR DAKİKA) OLACAK
    
    // Normalize edilmiş açı - 0-360 derece çevrimi 
    // Saat 12'de = 0 derece (0 dakika)
    // Tam daire etrafında 0-360 derece = 0-180 dakika
    
    // Açıyı saat 12 başlangıç noktasına göre yeniden hesapla (-90 derece ofset)
    const newClockwiseAngle = (angle - (Math.PI/2) + 2 * Math.PI) % (2 * Math.PI);
    
    // State'i güncelle - tutacak konumu için
    setClockwiseAngle(newClockwiseAngle);
    
    // Açıyı dakikaya dönüştür (0-360 derece → 0-180 dakika)
    // Her 1 derece = 0.5 dakika
    // Formül: (açı / 360) * 180 = açı * 0.5
    const rawMinutes = newClockwiseAngle * (180 / (2 * Math.PI));
    
    // Hedef dakika - tam sayı olarak yuvarlama (0-180 aralığında)
    // Minimum değer kontrolü: 5 dakikadan az olamaz
    let targetMinutes = Math.max(5, Math.round(rawMinutes));
    
    // Dakika değerini tam olarak 5-180 aralığında tut
    targetMinutes = Math.max(5, Math.min(180, Math.round(targetMinutes)));
    
    // Saat 12 pozisyonundaki sınırlar için özel ayırıcı
    // Saat 12'de tam sınır geçişi ayırıcı
    const nearTopPosition = newClockwiseAngle < 0.1 || newClockwiseAngle > (2 * Math.PI - 0.1);
    if (nearTopPosition) {
      // Saat 12 pozisyonunda dakikayı 5'e sabitle
      targetMinutes = 5;
    }
    
    // Saat 6 pozisyonunda sınır kontrol
    const nearBottomPosition = Math.abs(newClockwiseAngle - Math.PI) < 0.1;
    if (nearBottomPosition) {
      // Saat 6 pozisyonunda dakikayı 180'e sabitle
      targetMinutes = 180;
    }
    
    // Her durumda dakikayı güncelle - gerçek zamanlı etkileşim için
    // "değişmişse" kontrolünü kaldırdık, böylece her fare hareketi anında yansıyacak
    setCustomDuration(targetMinutes);
    // Dakika değerini gerçek zamanlı olarak güncelle
    setSelectedDuration(targetMinutes * 60);
    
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
    
    // TUTACAK İÇİN İLK TIKLANDIĞINDA, İLK POZİSYONDAN BAŞLAYARAK BAŞLANGIÇ GÜNCELLEMESİ YAPALIM
    // Bu sayede sürüklemeye daha başlandığında halka ve değer görünecek
    updateTimerFromMousePosition(e.clientX, e.clientY, rect);
    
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
  
  // İnşaat/Odaklanma sürecini başlatma veya devam ettirme
  const startFocusSession = () => {
    // Eğer seçim modu aktifse ve tüm binalar seçilmediyse
    if (selectionMode && selectedBuildings.length < availableBuildingCount) {
      toast({
        title: "Tüm binaları seçmelisiniz",
        description: `Lütfen ${availableBuildingCount - selectedBuildings.length} bina daha seçin.`,
        variant: "destructive"
      });
      return;
    }
    
    setSelectionMode(false);
    setIsTimerActive(true);
    
    // Zamanlayıcıyı başlat
    toast({
      title: "İnşaat başladı",
      description: `${Math.floor(selectedDuration / 60)} dakika içinde odaklanmanız gerekiyor.`,
    });
  };
  
  // Odaklanma sürecini sıfırlama
  const resetFocusSession = () => {
    // Zamanı sıfırla
    setTimerSeconds(0);
    setIsTimerActive(false);
    setSelectionMode(false);
    setSelectedBuildings([]);
    
    toast({
      title: "İnşaat iptal edildi",
      description: "Tüm ilerleme sıfırlandı.",
    });
  };
  
  // Odaklanma sürecini duraklatma
  const pauseFocusSession = () => {
    setIsTimerActive(false);
    
    // Tamamlanma oranını hesapla
    const completionRate = (timerSeconds / selectedDuration) * 100;
    
    toast({
      title: "İnşaat duraklatıldı",
      description: `Şu ana kadar: ${Math.floor(timerSeconds / 60)} dakika ${timerSeconds % 60} saniye (${completionRate.toFixed(1)}% tamamlandı)`,
    });
  };

  // Yükleme durumu kontrolü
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
            <div className="flex flex-col items-center justify-center min-h-[500px]">
              <div className="text-red-500 mb-4">
                <CircleX className="h-12 w-12 mx-auto" />
              </div>
              <p className="text-xl font-bold mb-2">Veriler yüklenemedi</p>
              <p className="text-muted-foreground mb-4">Lütfen daha sonra tekrar deneyin.</p>
              <Button 
                onClick={() => queryClient.invalidateQueries({queryKey: ["/api/focus-sessions"]})}
                variant="outline"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Yeniden Dene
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
              <div>
                <h2 className="text-2xl font-bold">İnşa Et ve Odaklan</h2>
                <p className="text-muted-foreground">Odaklanarak şehrini büyüt. Her odaklanma süresi bir bina inşa eder.</p>
              </div>
              
              <div className="flex items-center space-x-2 mt-4 sm:mt-0">
                <p className="text-sm text-muted-foreground">
                  Toplam odaklanma: <span className="font-semibold">{totalSessions} seans</span> / <span className="font-semibold">{Math.floor(totalMinutes / 60)} dakika</span>
                </p>
              </div>
            </div>
          
            {/* Ana içerik alanı */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Sol kolon - Zamanlayıcı ve kontroller */}
              <div className="flex flex-col">
                <div className="bg-white rounded-lg p-6 shadow-sm mb-6">
                  <h3 className="text-lg font-semibold mb-4">Odaklanma Zamanı</h3>
                  
                  {/* Dairesel timer - Profesyonel SVG ile tam konumlandırılmış */}
                  <div 
                        className="relative mx-auto w-64 h-64 mb-6 timer-dial" 
                        style={{ pointerEvents: 'none' }} // Daire üzerindeki TÜM tıklama olaylarını devre dışı bırak
                      >
                        {/* SVG ile tam profesyonel zamanlayıcı - Geliştirilmiş Versiyon */}
                        <svg className="w-full h-full" viewBox="0 0 100 100">
                          {/* Tam renkli gradient tanımlamaları */}
                          <defs>
                            <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#10b981" /> {/* yeşil */}
                              <stop offset="25%" stopColor="#3b82f6" /> {/* mavi */}
                              <stop offset="50%" stopColor="#8b5cf6" /> {/* mor */}
                              <stop offset="75%" stopColor="#ec4899" /> {/* pembe */}
                              <stop offset="100%" stopColor="#f59e0b" /> {/* turuncu */}
                            </linearGradient>
                          </defs>
                          
                          {/* Dış çember - ana çerçeve (hafif gri kenarlı) */}
                          <circle 
                            cx="50" 
                            cy="50" 
                            r="46" 
                            fill="#FEF9E7" 
                            stroke="#E2E8F0" 
                            strokeWidth="2"
                          />
                          
                          {/* Renkli ilerleme göstergesi - tam daire etrafında, 
                              Sadece seçilen zaman için göster, 0 dakikadan başlar */}
                          <circle 
                            cx="50" 
                            cy="50" 
                            r="46" 
                            fill="none"
                            stroke="url(#timerGradient)" 
                            strokeWidth="3"
                            strokeDasharray={`${(customDuration/180) * Math.PI * 92} ${Math.PI * 92}`} 
                            strokeLinecap="round"
                            transform="rotate(-90, 50, 50)" // Saat 12'den başla
                            style={{ 
                              transition: "stroke-dasharray 0.3s ease-out"
                            }} 
                          />
                          
                          {/* Aktif timer çalışırken ilerleme göstergesi */}
                          {isTimerActive && (
                            <circle
                              cx="50"
                              cy="50"
                              r="46"
                              fill="none"
                              stroke="#10b981" 
                              strokeWidth="4"
                              strokeDasharray={`${(timerSeconds / selectedDuration) * Math.PI * 92} ${Math.PI * 92}`}
                              strokeLinecap="round"
                              transform="rotate(-90, 50, 50)" // Saat 12'den başla
                              style={{ 
                                transition: "stroke-dasharray 0.2s linear" 
                              }}
                            />
                          )}

                          {/* Merkez beyaz alan - büyük boyutlu dakika gösterimi için */}
                          <circle 
                            cx="50" 
                            cy="50" 
                            r="35" 
                            fill="white" 
                            style={{ filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.05))' }}
                          />
                          
                          {/* Zaman işaretleri - her 15 dakika (30 derece) bir işaret */}
                          {[...Array(12)].map((_, i) => {
                            // 0 indeksi = 12 hizası (0 dakika)
                            const angle = (i * 30) * (Math.PI / 180) - (Math.PI/2); // -90 derece ofset
                            const x1 = 50 + 46 * Math.cos(angle);
                            const y1 = 50 + 46 * Math.sin(angle);
                            const x2 = 50 + 41 * Math.cos(angle);
                            const y2 = 50 + 41 * Math.sin(angle);
                            
                            // Her işaretin dakika değeri (i=0→0dk, i=6→90dk, i=11→165dk)
                            const minuteValue = i * 15;
                            
                            return (
                              <g key={i}>
                                <line 
                                  x1={x1}
                                  y1={y1}
                                  x2={x2}
                                  y2={y2}
                                  stroke={i === 0 ? "#10b981" : "#94a3b8"}
                                  strokeWidth={i % 3 === 0 ? "2" : "1"}
                                  opacity={i % 3 === 0 ? "1" : "0.7"}
                                />
                                {/* 30 dakika aralıklarla sayıları göster */}
                                {i % 2 === 0 && i > 0 && (
                                  <text
                                    x={50 + 38 * Math.cos(angle)}
                                    y={50 + 38 * Math.sin(angle)}
                                    fill="#64748b"
                                    fontSize="8"
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                  >
                                    {minuteValue}
                                  </text>
                                )}
                              </g>
                            );
                          })}
                          
                          {/* Renkli tutacak - dairenin tam kenarında */}
                          <circle 
                            cx={50 + Math.cos(clockwiseAngle) * 46} 
                            cy={50 + Math.sin(clockwiseAngle) * 46} 
                            r="7"
                            fill="url(#timerGradient)" 
                            stroke="white"
                            strokeWidth="2.5"
                            style={{ 
                              cursor: 'grab',
                              pointerEvents: 'auto', // Sadece tutacağa tıklanabilir
                              filter: 'drop-shadow(0 2px 3px rgba(0, 0, 0, 0.2))'
                            }}
                            onMouseDown={handleTimerHandleMouseDown}
                          />
                        </svg>
                        
                        {/* Merkezdeki dakika gösterimi - overlay text */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <p className="text-5xl font-bold">{Math.round(customDuration)}</p>
                          <p className="text-sm text-muted-foreground">dakika</p>
                        </div>
                      </div>
                      
                      {/* Durum bildirimi */}
                      {selectionMode ? (
                        <div className="text-center p-3 bg-orange-100 rounded-md mb-4">
                          <p className="text-sm text-orange-700">
                            Lütfen grid üzerinde {availableBuildingCount} bina konumunu seçin.
                            <br />Seçilen: {selectedBuildings.length}/{availableBuildingCount}
                          </p>
                        </div>
                      ) : isTimerActive ? (
                        <div className="text-center p-3 bg-blue-100 rounded-md mb-4">
                          <p className="text-sm text-blue-700">
                            İnşaat sürüyor: {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')} / {Math.floor(selectedDuration / 60)}:00
                            <br />Tamamlanma: {((timerSeconds / selectedDuration) * 100).toFixed(1)}%
                          </p>
                        </div>
                      ) : null}
                      
                      {/* Ödüller bilgisi */}
                      <div className="mt-4 border p-3 rounded-md bg-gray-50 space-y-2 mb-6">
                        <h4 className="text-sm font-medium mb-2">Kazanılacak Ödüller:</h4>
                        <p className={`flex items-center ${selectedDuration >= 3600 ? 'text-green-600 font-medium' : ''}`}>
                          <Building className={`h-4 w-4 mr-1 ${selectedDuration >= 3600 ? 'text-green-600' : 'text-gray-400'}`} /> 
                          1 saat = 1 bina
                        </p>
                        <p className={`flex items-center ${selectedDuration >= 7200 ? 'text-green-600 font-medium' : ''}`}>
                          <Building className={`h-4 w-4 mr-1 ${selectedDuration >= 7200 ? 'text-green-600' : 'text-gray-400'}`} /> 
                          2 saat = 2 bina
                        </p>
                        <p className={`flex items-center ${selectedDuration >= 10800 ? 'text-green-600 font-medium' : ''}`}>
                          <Building className={`h-4 w-4 mr-1 ${selectedDuration >= 10800 ? 'text-green-600' : 'text-gray-400'}`} /> 
                          3 saat = 3 bina
                        </p>
                      </div>
                  
                  <div className="flex space-x-2 justify-center mb-4">
                    {!isTimerActive && !selectionMode && (
                      <Button onClick={applyCustomDuration}>Süreyi Seç</Button>
                    )}
                    {selectionMode && (
                      <Button onClick={startFocusSession}>İnşaya Başlayın</Button>
                    )}
                    {isTimerActive ? (
                      <Button variant="outline" onClick={pauseFocusSession}>
                        <Pause className="mr-2 h-4 w-4" />
                        Duraklat
                      </Button>
                    ) : (
                      <Button variant="destructive" onClick={resetFocusSession}>
                        <CircleX className="mr-2 h-4 w-4" />
                        Vazgeç
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Sağ kolon - İzometrik grid */}
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-lg font-semibold mb-4">İnşaat Alanı</h3>
                  <DuzOrangeGrid 
                      sessionTime={timerSeconds} 
                      isCompleted={false}
                      selectedBuildings={selectedBuildings}
                      selectionMode={selectionMode}
                      onSelectBuilding={selectBuilding}
                      buildingProgress={timerSeconds / selectedDuration}
                  />
              </div>
            </div>
          </div>
        </div>
      </main>
      <MobileNavigation />
    </div>
  );
}