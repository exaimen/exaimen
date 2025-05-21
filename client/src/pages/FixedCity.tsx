import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Coins, Store, Home, X, ZoomIn, ZoomOut } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import IsometricGrid from "@/components/IsometricGrid";

// Era tanımları
const ERAS = [
  { id: 'primitive', name: 'İlkel Çağ', minXP: 0 },
  { id: 'ancient', name: 'Antik Çağ', minXP: 1000 },
  { id: 'medieval', name: 'Orta Çağ', minXP: 3000 },
  { id: 'renaissance', name: 'Rönesans', minXP: 7000 },
  { id: 'industrial', name: 'Endüstri Çağı', minXP: 15000 },
  { id: 'modern', name: 'Modern Çağ', minXP: 30000 },
  { id: 'cyber', name: 'Siber Çağ', minXP: 60000 },
  { id: 'galactic', name: 'Galaktik Çağ', minXP: 120000 },
];

// Bina tipleri
const BUILDINGS = {
  primitive: [
    { id: 'campfire', name: 'Kamp Ateşi', cost: 100, baseProduction: 2, description: 'İlkel çağın temel yapısı, ısınma ve pişirme sağlar.' },
    { id: 'hut', name: 'Kulübe', cost: 250, baseProduction: 5, description: 'Basit bir barınak, kabilenizin yaşam alanı.' },
    { id: 'totem', name: 'Totem', cost: 500, baseProduction: 8, description: 'Kutsal bir sembol, kabilenize güç verir.' },
  ],
  ancient: [
    { id: 'house', name: 'Ev', cost: 800, baseProduction: 12, description: 'Gelişmiş bir barınak, daha fazla konfor sağlar.' },
    { id: 'farm', name: 'Çiftlik', cost: 1200, baseProduction: 18, description: 'Tarım alanı, daha fazla yiyecek üretimi.' },
    { id: 'temple', name: 'Tapınak', cost: 2000, baseProduction: 25, description: 'Dini bir yapı, toplumu bir arada tutar.' },
  ],
  medieval: [
    { id: 'workshop', name: 'Atölye', cost: 3000, baseProduction: 35, description: 'Zanaatkarların çalıştığı yer, daha iyi aletler üretir.' },
    { id: 'market', name: 'Pazar', cost: 4500, baseProduction: 50, description: 'Alışveriş merkezi, ticaret geliştirir.' },
    { id: 'castle', name: 'Kale', cost: 8000, baseProduction: 80, description: 'Güçlü savunma yapısı, şehrinizi korur.' },
  ],
};

export default function FixedCity() {
  const { currentUser } = useAppContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [location, navigate] = useLocation();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  
  // Oyun durumu state'leri
  const [grid, setGrid] = useState<Array<Array<any>>>(Array(10).fill(null).map(() => Array(10).fill(null)));
  const [coins, setCoins] = useState(1000);
  const [xp, setXp] = useState(0);
  const [selectedTile, setSelectedTile] = useState<{ row: number; col: number } | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<any>(null);
  const [showShop, setShowShop] = useState(false);
  const [showBuildingInfo, setShowBuildingInfo] = useState(false);
  const [mapOffset, setMapOffset] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{x: number, y: number} | null>(null);
  const [currentEra, setCurrentEra] = useState(ERAS[0]);
  const [nextEraInfo, setNextEraInfo] = useState({ name: '', remaining: 0, percentage: 0 });
  const [zoomLevel, setZoomLevel] = useState(1);
  
  // URL parametrelerini al
  const params = new URLSearchParams(location.split('?')[1]);
  
  // Ziyaret edilen kullanıcı kimliğini al (varsa)
  const visitUserId = params.get('userId');
  
  // Ziyaretçi/okuma modu mu?
  const readOnly = !!visitUserId && visitUserId !== currentUser?.id?.toString();
  
  // Şehir verilerini al
  const { data: cityData, isLoading } = useQuery({
    queryKey: ['/api/city', visitUserId || currentUser?.id],
    queryFn: async () => {
      try {
        const userId = visitUserId || currentUser?.id;
        const response = await fetch(`/api/city?userId=${userId}`);
        
        if (!response.ok) {
          throw new Error("Şehir verileri yüklenemedi");
        }
        
        return await response.json();
      } catch (err) {
        console.error("Şehir verileri yüklenirken hata oluştu:", err);
        return {
          grid: Array(10).fill(null).map(() => Array(10).fill(null)),
          coins: 1000,
          xp: 0,
          era: 'primitive'
        };
      }
    },
    enabled: !!(visitUserId || currentUser?.id)
  });
  
  // Şehir verilerini kaydet
  const saveCityMutation = useMutation({
    mutationFn: async (cityData: any) => {
      return await fetch('/api/city', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cityData),
      }).then(res => res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/city'] });
    },
    onError: () => {
      toast({
        title: "Hata!",
        description: "Şehriniz kaydedilirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  });
  
  // Çağ değişikliklerini hesaplayan yardımcı fonksiyon
  const calculateEraProgress = (currentXP: number) => {
    // Mevcut çağı bul
    const userEra = ERAS.reduce((current, era, index) => {
      if (currentXP >= era.minXP) {
        return era;
      }
      return current;
    }, ERAS[0]);
    
    // Bir sonraki çağı bul
    const currentEraIndex = ERAS.findIndex(era => era.id === userEra.id);
    const nextEra = ERAS[currentEraIndex + 1] || ERAS[currentEraIndex];
    
    // Bir sonraki çağa kalan XP miktarını hesapla
    const remaining = Math.max(0, nextEra.minXP - currentXP);
    
    // Yüzde ilerleyişi hesapla
    let percentage = 0;
    if (currentEraIndex < ERAS.length - 1) {
      const eraXpSpan = nextEra.minXP - userEra.minXP;
      const userXpInEra = currentXP - userEra.minXP;
      percentage = Math.min(100, Math.floor((userXpInEra / eraXpSpan) * 100));
    } else {
      percentage = 100; // Son çağdaysa %100 tamamlanmış
    }
    
    return {
      currentEra: userEra,
      nextEra,
      remaining,
      percentage
    };
  };
  
  // CSS sınıfları için çağ bilgisine göre arkaplan rengi
  const getEraClass = () => {
    switch (currentEra.id) {
      case 'primitive': return 'era-primitive';
      case 'ancient': return 'era-ancient';
      case 'medieval': return 'era-medieval';
      case 'renaissance': return 'era-renaissance';
      case 'industrial': return 'era-industrial';
      case 'modern': return 'era-modern';
      case 'cyber': return 'era-cyber';
      case 'galactic': return 'era-galactic';
      default: return 'era-primitive';
    }
  };
  
  // Çağ göstergesi ikonu
  const getEraIcon = () => {
    switch (currentEra.id) {
      case 'primitive': return '🔥';
      case 'ancient': return '🏛️';
      case 'medieval': return '⚔️';
      case 'renaissance': return '🎭';
      case 'industrial': return '🏭';
      case 'modern': return '🏙️';
      case 'cyber': return '💻';
      case 'galactic': return '🚀';
      default: return '🔥';
    }
  };
  
  // Şehir verilerini yükle
  useEffect(() => {
    if (cityData) {
      // Grid verilerini yükle (grid boş ise veya 10x10'dan küçükse, yeniden oluştur)
      const gridData = cityData.grid && Array.isArray(cityData.grid) 
        ? cityData.grid.length === 10 && cityData.grid[0].length === 10 
          ? cityData.grid 
          : Array(10).fill(null).map(() => Array(10).fill(null))
        : Array(10).fill(null).map(() => Array(10).fill(null));
      
      setGrid(gridData);
      setCoins(cityData.coins || 1000);
      setXp(cityData.xp || 0);
      
      // Çağ ilerleyişini hesapla ve güncelle
      const eraInfo = calculateEraProgress(cityData.xp || 0);
      setCurrentEra(eraInfo.currentEra);
      setNextEraInfo({
        name: eraInfo.nextEra.name,
        remaining: eraInfo.remaining,
        percentage: eraInfo.percentage
      });
      
      // Haritayı merkeze konumlandır
      if (mapContainerRef.current) {
        const containerWidth = mapContainerRef.current.clientWidth;
        const containerHeight = mapContainerRef.current.clientHeight;
        const tileSize = 50;
        const gridCenter = 5 * (tileSize / 2); // 10x10 grid için merkez hesapla
        
        setMapOffset({
          x: containerWidth / 2 - gridCenter,
          y: containerHeight / 3 // Biraz yukarıda başlat
        });
      }
    }
  }, [cityData]);
  
  // Karoyu tıklama
  const handleTileClick = (row: number, col: number) => {
    // Ziyaretçi modunda binasız yerlere tıklanamaz
    if (readOnly && !grid[row][col]) {
      return;
    }
    
    // Seçilen karo bilgilerini sakla
    setSelectedTile({ row, col });
    
    // Eğer karoda bina varsa, bina bilgilerini göster
    if (grid[row][col]) {
      setShowBuildingInfo(true);
    } else if (selectedBuilding) {
      // Bina inşa et
      if (coins >= selectedBuilding.cost) {
        const newGrid = [...grid];
        newGrid[row][col] = {
          type: selectedBuilding.id,
          level: 1,
          era: currentEra.id,
        };
        
        // Grid, para ve xp güncellenmesi
        setGrid(newGrid);
        const newCoins = coins - selectedBuilding.cost;
        setCoins(newCoins);
        const newXp = xp + Math.round(selectedBuilding.cost * 0.2); // İnşaat XP'si
        setXp(newXp);
        
        // Çağ ilerleyişini güncelle
        const eraInfo = calculateEraProgress(newXp);
        setCurrentEra(eraInfo.currentEra);
        setNextEraInfo({
          name: eraInfo.nextEra.name,
          remaining: eraInfo.remaining,
          percentage: eraInfo.percentage
        });
        
        toast({
          title: "Bina inşa edildi!",
          description: `${selectedBuilding.name} başarıyla inşa edildi.`,
        });
        
        // Şehri kaydet
        saveCityMutation.mutate({
          grid: newGrid,
          coins: newCoins,
          xp: newXp,
          era: eraInfo.currentEra.id,
        });
        
        // Bina seçimini temizle
        setSelectedBuilding(null);
        setShowShop(false);
      } else {
        toast({
          title: "Yetersiz para!",
          description: `Bu binayı inşa etmek için ${selectedBuilding.cost - coins} altın daha gerekiyor.`,
          variant: "destructive",
        });
      }
    }
  };
  
  // Binayı yükselt
  const handleUpgradeBuilding = () => {
    if (!selectedTile || readOnly) return;
    
    const { row, col } = selectedTile;
    const building = grid[row][col];
    if (!building) return;
    
    // Bina tipini bul
    const buildingType = BUILDINGS[building.era as keyof typeof BUILDINGS]?.find(b => b.id === building.type);
    if (!buildingType) return;
    
    // Yükseltme maliyetini hesapla (seviye * temel maliyet * 0.8)
    const upgradeCost = Math.round(buildingType.cost * building.level * 0.8);
    
    if (coins >= upgradeCost) {
      const newGrid = [...grid];
      newGrid[row][col] = {
        ...building,
        level: building.level + 1,
      };
      
      // Grid, para ve xp güncellenmesi
      setGrid(newGrid);
      const newCoins = coins - upgradeCost;
      setCoins(newCoins);
      const newXp = xp + Math.round(upgradeCost * 0.2); // Yükseltme XP'si
      setXp(newXp);
      
      // Çağ ilerleyişini güncelle
      const eraInfo = calculateEraProgress(newXp);
      setCurrentEra(eraInfo.currentEra);
      setNextEraInfo({
        name: eraInfo.nextEra.name,
        remaining: eraInfo.remaining,
        percentage: eraInfo.percentage
      });
      
      toast({
        title: "Bina yükseltildi!",
        description: `${buildingType.name} seviye ${building.level + 1}'e yükseltildi.`,
      });
      
      // Şehri kaydet
      saveCityMutation.mutate({
        grid: newGrid,
        coins: newCoins,
        xp: newXp,
        era: eraInfo.currentEra.id,
      });
      
      setShowBuildingInfo(false);
    } else {
      toast({
        title: "Yetersiz para!",
        description: `Bu binayı yükseltmek için ${upgradeCost - coins} altın daha gerekiyor.`,
        variant: "destructive",
      });
    }
  };
  
  // Touch/Mouse sürükleme işlemleri için event handler'lar
  const handleMapInteractionStart = (e: React.MouseEvent | React.TouchEvent) => {
    if ('touches' in e && e.touches.length > 0) {
      // Touch event
      setDragStart({
        x: e.touches[0].clientX - mapOffset.x,
        y: e.touches[0].clientY - mapOffset.y
      });
    } else if ('clientX' in e) {
      // Mouse event
      setDragStart({
        x: e.clientX - mapOffset.x,
        y: e.clientY - mapOffset.y
      });
    }
  };
  
  const handleMapInteractionMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (dragStart === null) return;
    
    if ('touches' in e && e.touches.length > 0) {
      // Touch event
      const newX = e.touches[0].clientX - dragStart.x;
      const newY = e.touches[0].clientY - dragStart.y;
      setMapOffset({ x: newX, y: newY });
    } else if ('clientX' in e) {
      // Mouse event
      const newX = e.clientX - dragStart.x;
      const newY = e.clientY - dragStart.y;
      setMapOffset({ x: newX, y: newY });
    }
  };
  
  const handleMapInteractionEnd = () => {
    setDragStart(null);
  };
  
  // Yakınlaştırma/Uzaklaştırma işlemleri
  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.1, 2));
  };
  
  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.1, 0.5));
  };
  
  return (
    <div className={`city-page ${getEraClass()}`} style={{ overflow: 'hidden' }}>
      {/* Üst bilgi çubuğu */}
      <div className="city-header">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate("/dashboard")}
          className="back-button"
        >
          <ArrowLeft />
        </Button>
        
        <div className="city-info">
          <div className="city-coins">
            <Coins className="h-4 w-4 mr-1" />
            <span>{coins}</span>
          </div>
          
          <div className="city-era">
            <span className="era-icon">{getEraIcon()}</span>
            <span>{currentEra.name}</span>
          </div>
        </div>
      </div>
      
      {/* Era ilerleme çubuğu */}
      <div className="era-progress-container">
        <div className="era-progress-bar">
          <div 
            className="era-progress-fill" 
            style={{ width: `${nextEraInfo.percentage}%` }}
          ></div>
        </div>
        <div className="era-progress-info">
          <span>Sonraki Çağ: {nextEraInfo.name}</span>
          <span>Kalan XP: {nextEraInfo.remaining}</span>
        </div>
      </div>
      
      {/* İsometrik harita alanı */}
      <div 
        className="isometric-map-container"
        ref={mapContainerRef}
        onMouseDown={handleMapInteractionStart}
        onMouseMove={handleMapInteractionMove}
        onMouseUp={handleMapInteractionEnd}
        onMouseLeave={handleMapInteractionEnd}
        onTouchStart={handleMapInteractionStart}
        onTouchMove={handleMapInteractionMove}
        onTouchEnd={handleMapInteractionEnd}
        style={{
          backgroundColor: `var(--${getEraClass()}-bg, #8B4513)`,
          width: '100%',
          height: '100vh',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Tamamen yenilenen IsometricGrid bileşeni */}
        <IsometricGrid
          grid={grid}
          onTileClick={handleTileClick}
          readOnly={readOnly}
          offsetX={mapOffset.x}
          offsetY={mapOffset.y}
          zoomLevel={zoomLevel}
        />
      </div>
      
      {/* Mağaza butonu */}
      {!readOnly && (
        <Button 
          className="shop-button"
          onClick={() => setShowShop(true)}
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            padding: '15px',
            borderRadius: '50%',
            zIndex: 100
          }}
        >
          <Store className="h-6 w-6" />
        </Button>
      )}
      
      {/* Zoom butonları */}
      <div 
        className="zoom-controls"
        style={{
          position: 'fixed',
          bottom: '20px',
          left: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          zIndex: 100
        }}
      >
        <Button 
          variant="secondary" 
          size="icon" 
          onClick={handleZoomIn}
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button 
          variant="secondary" 
          size="icon" 
          onClick={handleZoomOut}
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
      </div>
      
      {/* Mağaza dialog */}
      <Dialog open={showShop} onOpenChange={setShowShop}>
        <DialogContent>
          <DialogTitle>Mağaza</DialogTitle>
          <DialogDescription>
            Bu çağda inşa edilebilecek binalar:
          </DialogDescription>
          
          <div className="building-list">
            {BUILDINGS[currentEra.id as keyof typeof BUILDINGS]?.map((building) => (
              <div 
                key={building.id} 
                className={`building-item ${coins < building.cost ? 'disabled' : ''}`}
                onClick={() => {
                  if (coins >= building.cost) {
                    setSelectedBuilding(building);
                    setShowShop(false);
                    toast({
                      title: "Bina seçildi",
                      description: "Şimdi inşa etmek istediğiniz kareyi seçin.",
                    });
                  } else {
                    toast({
                      title: "Yetersiz para!",
                      description: `Bu binayı inşa etmek için ${building.cost - coins} altın daha gerekiyor.`,
                      variant: "destructive",
                    });
                  }
                }}
                style={{
                  padding: '10px',
                  margin: '10px 0',
                  border: '1px solid #ccc',
                  borderRadius: '5px',
                  cursor: coins >= building.cost ? 'pointer' : 'not-allowed',
                  opacity: coins >= building.cost ? 1 : 0.5
                }}
              >
                <h3>{building.name}</h3>
                <p>{building.description}</p>
                <div className="building-cost">
                  <Coins className="h-4 w-4 mr-1" />
                  <span>{building.cost}</span>
                </div>
                <div className="building-production">
                  <span>Üretim: {building.baseProduction}/saat</span>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Bina bilgileri dialog */}
      <Dialog open={showBuildingInfo} onOpenChange={setShowBuildingInfo}>
        <DialogContent>
          {selectedTile && grid[selectedTile.row][selectedTile.col] && (
            <>
              <DialogTitle>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Bina Bilgileri</span>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => setShowBuildingInfo(false)}
                  >
                    <X />
                  </Button>
                </div>
              </DialogTitle>
              
              <div className="building-details">
                {(() => {
                  const building = grid[selectedTile.row][selectedTile.col];
                  const buildingType = BUILDINGS[building.era as keyof typeof BUILDINGS]?.find(b => b.id === building.type);
                  
                  if (!buildingType) return <p>Bina bilgileri yüklenemedi.</p>;
                  
                  const hourlyProduction = buildingType.baseProduction * building.level;
                  const upgradeCost = Math.round(buildingType.cost * building.level * 0.8);
                  
                  return (
                    <>
                      <h3>{buildingType.name}</h3>
                      <p>{buildingType.description}</p>
                      <div className="building-stats">
                        <p>Seviye: {building.level}</p>
                        <p>Saatlik Üretim: {hourlyProduction}</p>
                        <p>Çağ: {ERAS.find(era => era.id === building.era)?.name || 'Bilinmiyor'}</p>
                      </div>
                      
                      {!readOnly && (
                        <Button 
                          onClick={handleUpgradeBuilding}
                          disabled={coins < upgradeCost}
                          className="mt-4 w-full"
                        >
                          Yükselt ({upgradeCost} <Coins className="h-3 w-3 inline" />)
                        </Button>
                      )}
                    </>
                  );
                })()}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Bina inşaatı için bilgi gösterimi */}
      {selectedBuilding && (
        <div 
          className="building-placement-info"
          style={{
            position: 'fixed',
            top: '80px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '10px 20px',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            borderRadius: '5px',
            zIndex: 100
          }}
        >
          <p>{selectedBuilding.name} inşa etmek için bir kare seçin.</p>
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={() => setSelectedBuilding(null)}
            className="mt-2"
          >
            İptal
          </Button>
        </div>
      )}
    </div>
  );
}