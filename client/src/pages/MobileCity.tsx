import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from "@/context/AppContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Coins,
  Store,
  X,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Move
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

// Era tanımları
const ERAS = [
  { id: 'primitive', name: 'İlkel Çağ', minXP: 0, description: 'İnsanlığın ilk adımları. Ateş ve basit aletler bu dönemin önemli buluşlarıdır.' },
  { id: 'ancient', name: 'Antik Çağ', minXP: 1000, description: 'Büyük medeniyetlerin ilk ortaya çıktığı dönem. Mimari ve tarım gelişiyor.' },
  { id: 'medieval', name: 'Orta Çağ', minXP: 3000, description: 'Şövalyelerin ve kalelerin dönemi. Feodal toplum yapısı hüküm sürüyor.' },
  { id: 'renaissance', name: 'Rönesans', minXP: 7000, description: 'Sanat ve bilimin yükselişi. İnsanlık yeni fikirlerle aydınlanıyor.' },
  { id: 'industrial', name: 'Endüstri Çağı', minXP: 15000, description: 'Buhar gücü ve fabrikaların devri. Şehirler büyüyor ve değişiyor.' },
  { id: 'modern', name: 'Modern Çağ', minXP: 30000, description: 'Teknolojinin hayatın her alanına girdiği dönem. Bilgi çağı başlıyor.' },
  { id: 'cyber', name: 'Siber Çağ', minXP: 60000, description: 'Dijital dünyanın fiziksel dünyayla bütünleştiği gelecek.' },
  { id: 'galactic', name: 'Galaktik Çağ', minXP: 120000, description: 'İnsanlığın yıldızlara yayıldığı uzak gelecek. Sınırsız keşif zamanı.' },
];

// Bina tipleri
const BUILDINGS = {
  primitive: [
    { id: 'campfire', name: 'Kamp Ateşi', cost: 100, baseProduction: 2, description: 'İlkel insanların etrafında toplandığı ilk ışık kaynağı.' },
    { id: 'hut', name: 'Kulübe', cost: 250, baseProduction: 5, description: 'Basit ama etkili bir barınak. İlk insan yerleşimlerinin temel yapısı.' },
    { id: 'totem', name: 'Totem', cost: 500, baseProduction: 8, description: 'Toplumun inançlarını ve kültürünü temsil eden kutsal bir işaret.' },
  ],
  ancient: [
    { id: 'house', name: 'Ev', cost: 800, baseProduction: 12, description: 'Dayanıklı malzemelerden yapılmış, ailelere sıcak bir yuva sunan yapı.' },
    { id: 'farm', name: 'Çiftlik', cost: 1200, baseProduction: 18, description: 'Medeniyetin temelini oluşturan tarımsal üretim alanı.' },
    { id: 'temple', name: 'Tapınak', cost: 2000, baseProduction: 25, description: 'Antik tanrılara adanmış, toplumun manevi merkezini oluşturan yapı.' },
  ],
  medieval: [
    { id: 'workshop', name: 'Atölye', cost: 3000, baseProduction: 35, description: 'Zanaatkarların hünerlerini sergilediği üretim merkezi.' },
    { id: 'market', name: 'Pazar', cost: 4500, baseProduction: 50, description: 'Ticareti canlandıran, toplumun ekonomik kalbi.' },
    { id: 'castle', name: 'Kale', cost: 8000, baseProduction: 80, description: 'Hem savunma hem de yönetim merkezi olan görkemli yapı.' },
  ],
  // Diğer çağlar için benzer şekilde tanımlar...
};

export default function MobileCity() {
  // Temel durum ve bağlam
  const { currentUser } = useAppContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [location, navigate] = useLocation();
  
  // URL parametrelerini al
  const params = new URLSearchParams(location.split('?')[1]);
  const visitUserId = params.get('userId');
  const readOnly = !!visitUserId && visitUserId !== currentUser?.id?.toString();
  
  // Oyun durumu
  const [grid, setGrid] = useState(Array(10).fill(null).map(() => Array(10).fill(null)));
  const [coins, setCoins] = useState(1000);
  const [xp, setXp] = useState(0);
  const [currentEra, setCurrentEra] = useState(ERAS[0]);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [showShop, setShowShop] = useState(false);
  const [showEraInfo, setShowEraInfo] = useState(false);
  
  // Harita gezinme ve zoom durumu
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  const mapRef = useRef(null);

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
    mutationFn: async (cityData) => {
      const response = await fetch('/api/city', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cityData),
      });
      return await response.json();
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
  
  // XP'ye göre mevcut çağı belirle
  const getCurrentEra = (experience: number) => {
    return ERAS.reduce((current, era) => {
      if (experience >= era.minXP) {
        return era;
      }
      return current;
    }, ERAS[0]);
  };
  
  // Şehir verilerini yükle
  useEffect(() => {
    if (cityData) {
      setCoins(cityData.coins || 1000);
      setXp(cityData.xp || 0);
      
      // XP'ye göre mevcut çağı belirle
      const userEra = getCurrentEra(cityData.xp || 0);
      setCurrentEra(userEra);
      
      // Grid verilerini yükle
      if (cityData.grid && Array.isArray(cityData.grid)) {
        setGrid(cityData.grid);
      }
    }
  }, [cityData]);
  
  // Sonraki çağ bilgilerini hesapla
  const getNextEraInfo = () => {
    const currentEraIndex = ERAS.findIndex(era => era.id === currentEra.id);
    if (currentEraIndex === ERAS.length - 1) {
      // Son çağdaysak
      return { name: "Max Seviye", remaining: 0, percentage: 100 };
    }
    
    const nextEra = ERAS[currentEraIndex + 1];
    const remaining = nextEra.minXP - xp;
    const totalNeeded = nextEra.minXP - currentEra.minXP;
    const completed = xp - currentEra.minXP;
    const percentage = (completed / totalNeeded) * 100;
    
    return {
      name: nextEra.name,
      remaining,
      percentage
    };
  };
  
  const nextEraInfo = getNextEraInfo();
  
  // Çağa göre arka plan sınıfını al
  const getEraClass = () => {
    return `city-era-${currentEra.id}`;
  };
  
  // Çağa özel ikonları tanımla
  const getEraIcon = () => {
    switch(currentEra.id) {
      case 'primitive': return "🔥"; // Ateş - ilkel çağ
      case 'ancient': return "🏛️"; // Tapınak - antik çağ
      case 'medieval': return "🏰"; // Kale - orta çağ
      case 'renaissance': return "🎭"; // Sanat - rönesans
      case 'industrial': return "🏭"; // Fabrika - endüstri çağı
      case 'modern': return "🏙️"; // Şehir - modern çağ
      case 'cyber': return "💻"; // Bilgisayar - siber çağ
      case 'galactic': return "🚀"; // Roket - galaktik çağ
      default: return "🔥";
    }
  };
  
  // Karoyu tıklama (bina yerleştirme)
  const handleTileClick = (row: number, col: number) => {
    if (readOnly) return; // Ziyaretçi modunda değişiklik yapılamaz
    if (!selectedBuilding) return; // Bina seçili değilse bir şey yapma
    
    // Seçili karede bina yoksa ve coin yeterliyse bina yerleştir
    if (!grid[row][col] && coins >= selectedBuilding.cost) {
      const newGrid = [...grid];
      newGrid[row][col] = {
        type: selectedBuilding.id,
        level: 1,
        era: currentEra.id,
      };
      
      setGrid(newGrid);
      setCoins(coins - selectedBuilding.cost);
      
      // Şehri kaydet
      saveCityMutation.mutate({
        grid: newGrid,
        coins: coins - selectedBuilding.cost,
        xp,
        era: currentEra.id,
      });
      
      // Bina seçimini temizle ve mağazayı kapat
      setSelectedBuilding(null);
      setShowShop(false);
      
      toast({
        title: "Bina inşa edildi!",
        description: `${selectedBuilding.name} başarıyla inşa edildi.`,
      });
    } else if (grid[row][col]) {
      // Mevcut binayı yükselt
      const building = grid[row][col];
      const buildingType = BUILDINGS[building.era]?.find(b => b.id === building.type);
      
      if (buildingType) {
        const upgradeCost = Math.round(buildingType.cost * building.level * 0.8);
        
        if (coins >= upgradeCost) {
          const newGrid = [...grid];
          newGrid[row][col] = {
            ...building,
            level: building.level + 1,
          };
          
          setGrid(newGrid);
          setCoins(coins - upgradeCost);
          
          // Şehri kaydet
          saveCityMutation.mutate({
            grid: newGrid,
            coins: coins - upgradeCost,
            xp,
            era: currentEra.id,
          });
          
          toast({
            title: "Bina yükseltildi!",
            description: `${buildingType.name} seviye ${building.level + 1}'e yükseltildi.`,
          });
        } else {
          toast({
            title: "Yetersiz para!",
            description: `Bu binayı yükseltmek için ${upgradeCost - coins} altın daha gerekiyor.`,
            variant: "destructive",
          });
        }
      }
    } else if (coins < selectedBuilding.cost) {
      toast({
        title: "Yetersiz para!",
        description: `Bu binayı inşa etmek için ${selectedBuilding.cost - coins} altın daha gerekiyor.`,
        variant: "destructive",
      });
    }
  };
  
  // Bina seçme 
  const handleSelectBuilding = (building) => {
    if (readOnly) return;
    setSelectedBuilding(building);
    setShowShop(false);
  };
  
  // Bina render fonksiyonu
  const renderBuilding = (building: any) => {
    if (!building) return null;
    
    // Bina seviyesine göre yükseklik
    const getHeight = () => {
      const baseHeight = 50; // px - daha büyük binalar için
      return baseHeight + (building.level - 1) * 8;
    };
    
    // Farklı bina tipleri için farklı renkler
    const getColor = () => {
      switch (building.era) {
        case 'primitive': return '#8B4513'; // Kahverengi
        case 'ancient': return '#DAA520'; // Altın
        case 'medieval': return '#696969'; // Gri
        case 'renaissance': return '#800020'; // Bordo
        case 'industrial': return '#708090'; // Çelik grisi
        case 'modern': return '#A9A9A9'; // Koyu gri
        case 'cyber': return '#4682B4'; // Çelik mavi
        case 'galactic': return '#9370DB'; // Mor
        default: return '#8B4513';
      }
    };
    
    // 2.5D İzometrik bina gösterimi
    return (
      <div
        style={{
          width: '100%',
          height: `${getHeight()}px`,
          backgroundColor: getColor(),
          position: 'relative',
          bottom: 0,
          transformStyle: 'preserve-3d',
          transform: 'translateZ(10px)',
          boxShadow: '2px 4px 8px rgba(0, 0, 0, 0.3)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: '10px',
          color: 'white',
          fontWeight: 'bold',
          borderRadius: '2px',
          clipPath: 'polygon(0% 20%, 50% 0%, 100% 20%, 100% 100%, 0% 100%)',
        }}
      >
        {building.level > 1 && <span>{building.level}</span>}
        
        {/* Bina çatısı */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '20%',
          backgroundColor: 'rgba(0,0,0,0.2)',
          clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)',
          zIndex: 10,
        }} />
        
        {/* Bina sağ duvarı */}
        <div style={{
          position: 'absolute',
          top: '20%',
          right: 0,
          width: '20%',
          height: '80%',
          backgroundColor: 'rgba(0,0,0,0.1)',
          zIndex: 5,
        }} />
      </div>
    );
  };
  
  // Harita gezinme kontrolleri
  const handleMapDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (e.type === 'touchstart') {
      setIsDragging(true);
      const touch = e.touches[0];
      setDragStart({ x: touch.clientX, y: touch.clientY });
    } else {
      setIsDragging(true);
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMapDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    
    if (e.type === 'touchmove') {
      const touch = e.touches[0];
      setOffset({
        x: offset.x + (touch.clientX - dragStart.x) / zoom,
        y: offset.y + (touch.clientY - dragStart.y) / zoom
      });
      setDragStart({ x: touch.clientX, y: touch.clientY });
    } else {
      setOffset({
        x: offset.x + (e.clientX - dragStart.x) / zoom,
        y: offset.y + (e.clientY - dragStart.y) / zoom
      });
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMapDragEnd = () => {
    setIsDragging(false);
  };
  
  // Haritada yön tuşları ile hareket etme
  const handleMove = (direction) => {
    const moveAmount = 50 / zoom;
    switch(direction) {
      case 'up':
        setOffset({ ...offset, y: offset.y + moveAmount });
        break;
      case 'down':
        setOffset({ ...offset, y: offset.y - moveAmount });
        break;
      case 'left':
        setOffset({ ...offset, x: offset.x + moveAmount });
        break;
      case 'right':
        setOffset({ ...offset, x: offset.x - moveAmount });
        break;
    }
  };
  
  // Zoom kontrolleri
  const handleZoomIn = () => {
    if (zoom < 1.5) {
      setZoom(prev => prev + 0.1);
    }
  };
  
  const handleZoomOut = () => {
    if (zoom > 0.5) {
      setZoom(prev => prev - 0.1);
    }
  };

  // Yükleniyor durumu
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Şehir yükleniyor...</p>
      </div>
    );
  }
  
  return (
    <div className={`city-fullscreen-container ${getEraClass()}`}>
      {/* Minimalist üst bar */}
      <div className="city-header">
        <Button 
          className="back-button"
          onClick={() => navigate('/')}
          title="Uygulamaya Dön"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        
        {/* Sağ üstte çağ bilgisi ve XP barı */}
        <div 
          className="era-badge" 
          onClick={() => !readOnly && setShowEraInfo(true)}
          title={`${currentEra.name} - Sonraki çağa: ${nextEraInfo.remaining.toLocaleString()} XP`}
        >
          <div className="era-icon">
            {getEraIcon()}
          </div>
          
          <div className="flex flex-col">
            <div className="flex items-center">
              <span className="text-sm font-bold mr-2">{currentEra.name}</span>
              <Coins className="h-3 w-3 mr-1" />
              <span className="text-xs font-medium">{coins.toLocaleString()}</span>
            </div>
            
            <div className="w-28 h-2 bg-gray-200 rounded-full mt-1">
              <div 
                className="h-full bg-primary rounded-full" 
                style={{ width: `${Math.min(nextEraInfo.percentage, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Kare harita alanı - Mobil ve PC'de aynı boyut oranlarıyla */}
      <div 
        className="city-map-container"
        ref={mapRef}
        onMouseDown={handleMapDragStart}
        onMouseMove={handleMapDragMove}
        onMouseUp={handleMapDragEnd}
        onMouseLeave={handleMapDragEnd}
        onTouchStart={handleMapDragStart}
        onTouchMove={handleMapDragMove}
        onTouchEnd={handleMapDragEnd}
        style={{
          cursor: isDragging ? 'grabbing' : 'grab'
        }}
      >
        <div 
          className="grid-container isometric-transform"
          style={{ 
            transform: `rotateX(60deg) rotateZ(45deg) scale(${zoom}) translate(${offset.x}px, ${offset.y}px)`,
            transition: 'none',
            transformOrigin: 'center'
          }}
        >
          {grid.map((row, rowIndex) => (
            <div key={rowIndex} className="grid-row flex">
              {row.map((cell, colIndex) => (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className="grid-tile"
                  style={{
                    width: '35px',
                    height: '35px',
                    backgroundColor: cell ? undefined : '#a5d6a7', // Temel zemin rengi
                    border: '1px solid rgba(0,0,0,0.1)',
                    position: 'relative',
                  }}
                  onClick={() => handleTileClick(rowIndex, colIndex)}
                >
                  {cell && renderBuilding(cell)}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      
      {/* Harita kontrol butonları */}
      <div className="map-controls">
        <div className="direction-controls">
          <Button variant="outline" size="icon" onClick={() => handleMove('up')} className="control-button top-button">
            <ChevronUp className="h-4 w-4" />
          </Button>
          <div className="horizontal-controls">
            <Button variant="outline" size="icon" onClick={() => handleMove('left')} className="control-button left-button">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => handleMove('right')} className="control-button right-button">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <Button variant="outline" size="icon" onClick={() => handleMove('down')} className="control-button bottom-button">
            <ChevronDown className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="zoom-controls">
          <Button variant="outline" size="icon" onClick={handleZoomIn} className="control-button">
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={handleZoomOut} className="control-button">
            <ZoomOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      {/* Mağaza butonu - sadece kendi şehrimizde */}
      {!readOnly && (
        <Button 
          className="shop-button" 
          onClick={() => setShowShop(true)}
          size="icon"
        >
          <Store className="h-6 w-6" />
        </Button>
      )}
      
      {/* Mağaza paneli */}
      {showShop && (
        <div className="shop-panel">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold">Bina Mağazası</h3>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setShowShop(false)}
              className="h-6 w-6"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {BUILDINGS[currentEra.id]?.map((building) => (
              <div 
                key={building.id}
                className={`p-2 border rounded-lg flex items-center space-x-2 cursor-pointer hover:bg-gray-100 ${coins < building.cost ? 'opacity-50' : ''}`}
                onClick={() => coins >= building.cost ? handleSelectBuilding(building) : null}
              >
                <div className="w-10 h-10 bg-primary rounded-md flex items-center justify-center text-white">
                  {building.id.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="font-medium">{building.name}</div>
                  <div className="text-xs text-muted-foreground">{building.description}</div>
                </div>
                <div className="flex items-center text-amber-600 font-medium">
                  <Coins className="h-3 w-3 mr-1" />
                  {building.cost}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Çağ bilgi diyaloğu */}
      <Dialog open={showEraInfo} onOpenChange={setShowEraInfo}>
        <DialogContent>
          <DialogTitle>{currentEra.name}</DialogTitle>
          <DialogDescription>{currentEra.description}</DialogDescription>
          
          <div className="mt-4">
            <h4 className="font-medium mb-2">İlerleme</h4>
            <div className="w-full h-2 bg-gray-200 rounded-full">
              <div 
                className="h-full bg-primary rounded-full" 
                style={{ width: `${Math.min(nextEraInfo.percentage, 100)}%` }}
              ></div>
            </div>
            <div className="text-sm mt-1">
              {nextEraInfo.remaining > 0 ? (
                <span>Sonraki çağa: {nextEraInfo.remaining.toLocaleString()} XP</span>
              ) : (
                <span>Son çağa ulaştınız!</span>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Ziyaretçi modu bildirimi - sadece ziyaretçiler için göster */}
      {readOnly && (
        <div className="visitor-badge">
          <div className="flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
            <span className="text-xs">Ziyaretçi Modu</span>
          </div>
        </div>
      )}
    </div>
  );
}