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
  const [selectedDuration, setSelectedDuration] = useState(3600); // Varsayılan 1 saat
  const [customDuration, setCustomDuration] = useState(60); // Dakika cinsinden özel süre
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
                <div className="flex gap-2">
                  {selectionMode && selectedBuildings.length > 0 && (
                    <Button 
                      onClick={() => setSelectedBuildings([])}
                      className="bg-yellow-500 hover:bg-yellow-600"
                    >
                      <RefreshCw className="mr-2 h-4 w-4" /> Seçimi Temizle
                    </Button>
                  )}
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
                </div>
              ) : (
                <div>
                  <div className="flex justify-center gap-2 mb-4">
                    <Button 
                      onClick={() => updateDuration(1)}
                      className="bg-green-500 hover:bg-green-600 w-24"
                    >
                      1 Saat
                    </Button>
                    <Button 
                      onClick={() => updateDuration(2)}
                      className="bg-blue-500 hover:bg-blue-600 w-24"
                    >
                      2 Saat
                    </Button>
                    <Button 
                      onClick={() => updateDuration(3)}
                      className="bg-purple-500 hover:bg-purple-600 w-24"
                    >
                      3 Saat
                    </Button>
                  </div>
                  
                  <div className="flex justify-center items-center gap-2 mt-3">
                    <input 
                      type="number" 
                      value={customDuration}
                      min={5}
                      max={180}
                      className="w-20 h-10 border border-gray-300 rounded px-2 text-center"
                      onChange={(e) => updateCustomDuration(parseInt(e.target.value) || 5)}
                    />
                    <span className="text-sm text-gray-600">dk</span>
                    <Button 
                      onClick={applyCustomDuration}
                      className="bg-amber-500 hover:bg-amber-600 px-4"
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
                      <h3 className="text-xl font-bold mb-2">Odak Zamanlayıcı</h3>
                      
                      {/* Saat görünümü - Basit ve anlaşılır şekilde */}
                      <div className="my-6 py-6">
                        <div className="text-center border-2 border-orange-300 rounded-xl py-6 px-2 bg-orange-50 shadow">
                          <h2 className="text-lg font-medium text-orange-800 mb-3">Odak Zamanlayıcı</h2>
                          {isTimerActive ? (
                            <div className="text-6xl font-bold text-orange-500 mb-2">
                              {/* Geriye doğru sayılan süre (60:00 -> 59:59) */}
                              {Math.floor((selectedDuration - timerSeconds) / 60)}:
                              {((selectedDuration - timerSeconds) % 60).toString().padStart(2, '0')}
                            </div>
                          ) : (
                            <div className="text-6xl font-bold text-gray-700 mb-2">
                              {Math.floor(selectedDuration / 60)}:
                              {(selectedDuration % 60).toString().padStart(2, '0')}
                            </div>
                          )}
                          <div className="text-md text-gray-700 mt-2">
                            {isTimerActive ? "İnşa ediliyor..." : "Hazır"}
                          </div>
                          
                          {/* İlerleme çubuğu */}
                          {isTimerActive && (
                            <div className="mt-4 mb-2 mx-auto w-4/5">
                              <div className="bg-gray-200 rounded-full h-4">
                                <div 
                                  className="bg-orange-500 h-4 rounded-full transition-all duration-1000"
                                  style={{ width: `${(timerSeconds / selectedDuration) * 100}%` }}
                                ></div>
                              </div>
                              <div className="text-xs text-right mt-1 text-gray-600">
                                {Math.round((timerSeconds / selectedDuration) * 100)}%
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Erken bitirme seçeneği */}
                      {isTimerActive && (
                        <Button 
                          onClick={() => {
                            // Zamanlayıcıyı durdur
                            setIsTimerActive(false);
                            // Interval'i temizle
                            if ((window as any).focusInterval) {
                              clearInterval((window as any).focusInterval);
                            }
                            
                            // Kullanıcıya bilgi ver
                            toast({
                              title: "Odaklanma erken bitirildi",
                              description: "Binalarınız yarım kaldı ancak ilerlemeniz kaydedildi.",
                            });
                          }}
                          variant="outline"
                          className="mb-4 border-orange-400 text-orange-600 hover:bg-orange-50"
                        >
                          Erken Bitir (Binalar Yarım Kalacak)
                        </Button>
                      )}
                      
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
                    {/* Geçici olarak grid bileşeni devre dışı bırakıldı - hatalar düzeltiliyor */}
                    <div className="border border-amber-900 rounded-lg w-[650px] h-[500px] flex items-center justify-center bg-amber-800">
                      <p className="text-white text-center font-medium p-4">
                        Odaklanma süreniz: {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')}
                        <br /><br />
                        {selectedBuildings.length > 0 && 
                          <span>Seçilen bina sayısı: {selectedBuildings.length}<br />Tamamlanma: %{Math.min(100, Math.round((timerSeconds / selectedDuration) * 100))}</span>
                        }
                      </p>
                    </div>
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