import React, { useState, useEffect, useRef } from "react";
import MainLayout from "@/layouts/MainLayout";
import { useLocation } from "wouter";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Building, 
  Plus, 
  ZoomIn, 
  ZoomOut, 
  Info, 
  X,
  ArrowUp,
  ArrowLeft,
  Coins,
  AlertCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from "@/context/AppContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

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
    { id: 'campfire', name: 'Kamp Ateşi', cost: 100, baseProduction: 2 },
    { id: 'hut', name: 'Kulübe', cost: 250, baseProduction: 5 },
    { id: 'totem', name: 'Totem', cost: 500, baseProduction: 8 },
  ],
  ancient: [
    { id: 'house', name: 'Ev', cost: 800, baseProduction: 12 },
    { id: 'farm', name: 'Çiftlik', cost: 1200, baseProduction: 18 },
    { id: 'temple', name: 'Tapınak', cost: 2000, baseProduction: 25 },
  ],
  medieval: [
    { id: 'workshop', name: 'Atölye', cost: 3000, baseProduction: 35 },
    { id: 'market', name: 'Pazar', cost: 4500, baseProduction: 50 },
    { id: 'castle', name: 'Kale', cost: 8000, baseProduction: 80 },
  ],
  renaissance: [
    { id: 'theater', name: 'Tiyatro', cost: 12000, baseProduction: 120 },
    { id: 'bank', name: 'Banka', cost: 18000, baseProduction: 180 },
    { id: 'university', name: 'Üniversite', cost: 25000, baseProduction: 250 },
  ],
  industrial: [
    { id: 'factory', name: 'Fabrika', cost: 40000, baseProduction: 400 },
    { id: 'trainStation', name: 'Tren İstasyonu', cost: 60000, baseProduction: 600 },
    { id: 'powerPlant', name: 'Elektrik Santrali', cost: 90000, baseProduction: 900 },
  ],
  modern: [
    { id: 'skyscraper', name: 'Gökdelen', cost: 150000, baseProduction: 1500 },
    { id: 'airport', name: 'Havaalanı', cost: 220000, baseProduction: 2200 },
    { id: 'spaceCenter', name: 'Uzay Merkezi', cost: 350000, baseProduction: 3500 },
  ],
  cyber: [
    { id: 'virtualHub', name: 'Sanal Merkez', cost: 500000, baseProduction: 5000 },
    { id: 'aiLab', name: 'YZ Laboratuvarı', cost: 750000, baseProduction: 7500 },
    { id: 'quantumCenter', name: 'Kuantum Merkezi', cost: 1200000, baseProduction: 12000 },
  ],
  galactic: [
    { id: 'spacePort', name: 'Uzay Limanı', cost: 2000000, baseProduction: 20000 },
    { id: 'dysonSphere', name: 'Dyson Küresi', cost: 5000000, baseProduction: 50000 },
    { id: 'wormholeGate', name: 'Solucan Deliği Geçidi', cost: 10000000, baseProduction: 100000 },
  ],
};

// Şehir oyun sayfası
export default function City() {
  const { currentUser } = useAppContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // URL parametrelerini al
  const [location, navigate] = useLocation();
  const params = new URLSearchParams(location.split('?')[1]);
  
  // Ziyaret edilen kullanıcı kimliğini al (varsa)
  const visitUserId = params.get('userId');
  
  // Ziyaretçi/okuma modu mu?
  const readOnly = !!visitUserId && visitUserId !== currentUser?.id?.toString();
  
  // Şehir verileri
  const [grid, setGrid] = useState(Array(20).fill(null).map(() => Array(20).fill(null)));
  const [zoom, setZoom] = useState(1);
  const [coins, setCoins] = useState(1000); // Başlangıç para miktarı
  const [xp, setXp] = useState(0); // Başlangıç XP miktarı
  const [selectedEra, setSelectedEra] = useState('primitive');
  const [currentEra, setCurrentEra] = useState(ERAS[0]);
  const [selectedBuilding, setSelectedBuilding] = useState<any>(null);
  const [showBuildingInfo, setShowBuildingInfo] = useState(false);
  const [selectedTile, setSelectedTile] = useState<{row: number, col: number} | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedBuilding, setDraggedBuilding] = useState<any>(null);
  
  const gridRef = useRef<HTMLDivElement>(null);
  
  // Şehir verilerini al
  const { data: cityData, isLoading, error } = useQuery({
    queryKey: ['/api/city', visitUserId || currentUser?.id],
    queryFn: async () => {
      try {
        // Kullanıcının veya ziyaret edilen kullanıcının şehir verilerini getir
        const userId = visitUserId || currentUser?.id;
        const response = await fetch(`/api/city?userId=${userId}`);
        
        if (!response.ok) {
          throw new Error("Şehir verileri yüklenemedi");
        }
        
        return await response.json();
      } catch (err) {
        console.error("Şehir verileri yüklenirken hata oluştu:", err);
        // Hata durumunda varsayılan boş şehir verisi
        return {
          grid: Array(20).fill(null).map(() => Array(20).fill(null)),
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
      // return await fetch('/api/city', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify(cityData),
      // }).then(res => res.json());
      
      // Mock başarılı cevap
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/city'] });
      toast({
        title: "Şehir kaydedildi",
        description: "Şehriniz başarıyla kaydedildi.",
      });
    },
    onError: () => {
      toast({
        title: "Hata!",
        description: "Şehriniz kaydedilirken bir hata oluştu.",
        variant: "destructive",
      });
    }
  });
  
  // Kullanıcı seviyesine göre mevcut çağı belirle
  useEffect(() => {
    if (cityData) {
      setCoins(cityData.coins || 1000);
      setXp(cityData.xp || 0);
      
      // XP'ye göre mevcut çağı belirle
      const userEra = ERAS.reduce((current, era) => {
        if (cityData.xp >= era.minXP) {
          return era;
        }
        return current;
      }, ERAS[0]);
      
      setCurrentEra(userEra);
      setSelectedEra(userEra.id);
      
      // Grid verilerini yükle
      if (cityData.grid && Array.isArray(cityData.grid)) {
        setGrid(cityData.grid);
      }
    }
  }, [cityData]);
  
  // Yakınlaştırma/uzaklaştırma işlemleri
  const handleZoomIn = () => {
    if (zoom < 2) {
      setZoom(zoom + 0.2);
    }
  };
  
  const handleZoomOut = () => {
    if (zoom > 0.6) {
      setZoom(zoom - 0.2);
    }
  };
  
  // Bina seçme ve sürükleme başlatma
  const handleSelectBuilding = (building: any) => {
    if (readOnly) {
      toast({
        title: "Ziyaretçi Modu",
        description: "Ziyaretçi olarak başka kullanıcıların şehirlerinde değişiklik yapamazsınız.",
      });
      return;
    }
    
    setSelectedBuilding(building);
    setDraggedBuilding(building); // Sürükleme için hazırla
    setShowBuildingInfo(false);
  };
  
  // Karoyu tıklama veya sürükleme bırakma
  const handleTileClick = (row: number, col: number) => {
    // Ziyaretçi modunda sadece görüntüleme yapılabilir
    if (readOnly && !grid[row][col]) {
      return;
    }
    
    setSelectedTile({ row, col });
    
    // Eğer karada bina varsa, bina bilgilerini göster
    if (grid[row][col]) {
      setShowBuildingInfo(true);
    } else if (selectedBuilding) {
      // Bina inşa et
      if (coins >= selectedBuilding.cost) {
        const newGrid = [...grid];
        newGrid[row][col] = {
          type: selectedBuilding.id,
          level: 1,
          era: selectedEra,
        };
        
        setGrid(newGrid);
        setCoins(coins - selectedBuilding.cost);
        toast({
          title: "Bina inşa edildi!",
          description: `${selectedBuilding.name} başarıyla inşa edildi.`,
        });
        
        // Şehri kaydet
        saveCityMutation.mutate({
          grid: newGrid,
          coins: coins - selectedBuilding.cost,
          xp,
          era: currentEra.id,
        });
        
        // Bina seçimini temizle
        setSelectedBuilding(null);
        setDraggedBuilding(null);
      } else {
        toast({
          title: "Yetersiz para!",
          description: `Bu binayı inşa etmek için ${selectedBuilding.cost - coins} altın daha gerekiyor.`,
          variant: "destructive",
        });
      }
    }
  };
  
  // Sürükleme işlemleri
  const handleDragStart = (e: React.DragEvent<HTMLElement>, building: any) => {
    if (readOnly) return;
    
    e.dataTransfer.setData("building", JSON.stringify(building));
    setDraggedBuilding(building);
    setIsDragging(true);
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); // Sürüklemeyi kabul etmek için
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>, row: number, col: number) => {
    e.preventDefault();
    
    if (readOnly) return;
    
    try {
      const buildingData = JSON.parse(e.dataTransfer.getData("building"));
      setSelectedBuilding(buildingData);
      handleTileClick(row, col); // Varolan tıklama mantığını kullan
    } catch (err) {
      console.error("Sürükleme verisi işlenirken hata:", err);
    }
    
    setIsDragging(false);
    setDraggedBuilding(null);
  };
  
  // Bina yükseltme
  const handleUpgradeBuilding = () => {
    if (!selectedTile) return;
    
    const { row, col } = selectedTile;
    const building = grid[row][col];
    if (!building) return;
    
    // Yükseltme maliyetini hesapla (seviye * temel maliyet * 0.8)
    const buildingType = BUILDINGS[building.era as keyof typeof BUILDINGS].find(b => b.id === building.type);
    if (!buildingType) return;
    
    const upgradeCost = Math.round(buildingType.cost * building.level * 0.8);
    
    if (coins >= upgradeCost) {
      const newGrid = [...grid];
      newGrid[row][col] = {
        ...building,
        level: building.level + 1,
      };
      
      setGrid(newGrid);
      setCoins(coins - upgradeCost);
      toast({
        title: "Bina yükseltildi!",
        description: `${buildingType.name} seviye ${building.level + 1}'e yükseltildi.`,
      });
      
      // Şehri kaydet
      saveCityMutation.mutate({
        grid: newGrid,
        coins: coins - upgradeCost,
        xp,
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

  // Bina render fonksiyonu - gelişmiş görsel efektler ve isometrik görünüm
  const renderBuilding = (building: any) => {
    if (!building) return null;
    
    // Bina türüne göre görseller
    const getColor = () => {
      switch (building.era) {
        case 'primitive': return '#8B4513'; // Brown
        case 'ancient': return '#DAA520'; // GoldenRod
        case 'medieval': return '#696969'; // DimGray
        case 'renaissance': return '#800020'; // Burgundy
        case 'industrial': return '#708090'; // SlateGray
        case 'modern': return '#A9A9A9'; // DarkGray
        case 'cyber': return '#4682B4'; // SteelBlue
        case 'galactic': return '#9370DB'; // MediumPurple
        default: return '#8B4513';
      }
    };
    
    const getHeight = () => {
      // Bina seviyesine göre yükseklik artar
      const baseHeight = 30; // px
      return baseHeight + (building.level - 1) * 5;
    };
    
    // İzometrik efekt için transform değeri
    const isometricTransform = 'rotateX(60deg) rotateZ(45deg)';
    
    // Farklı bina tipleri için farklı şekiller
    const getBuildingShape = () => {
      switch (building.type) {
        case 'campfire':
          return (
            <div style={{ 
              position: 'relative',
              width: '100%',
              height: '100%',
              transformStyle: 'preserve-3d',
              transform: isometricTransform
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: '25%', 
                width: '50%',
                height: '30%',
                backgroundColor: '#654321',
                borderRadius: '50%',
                boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '25%',
                left: '35%',
                width: '30%',
                height: '40%',
                backgroundColor: '#FF4500',
                clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
                filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))'
              }} />
            </div>
          );
        
        case 'hut':
          return (
            <div style={{ 
              position: 'relative',
              width: '100%',
              height: '100%',
              transformStyle: 'preserve-3d',
              transform: isometricTransform
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: '15%',
                width: '70%',
                height: '60%',
                backgroundColor: '#8B5A2B',
                boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '60%',
                left: '10%',
                width: '80%',
                height: '40%',
                backgroundColor: '#654321',
                clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)',
                filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))'
              }} />
            </div>
          );
          
        case 'house':
          return (
            <div style={{ 
              position: 'relative',
              width: '100%',
              height: '100%',
              transformStyle: 'preserve-3d',
              transform: isometricTransform
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: '10%',
                width: '80%',
                height: '70%',
                backgroundColor: '#DAA520',
                boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '70%',
                left: '5%',
                width: '90%',
                height: '30%',
                backgroundColor: '#8B4513',
                clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)',
                filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '25%',
                left: '40%',
                width: '20%',
                height: '25%',
                backgroundColor: '#654321'
              }} />
            </div>
          );
          
        case 'temple':
          return (
            <div style={{ 
              position: 'relative',
              width: '100%',
              height: '100%',
              transformStyle: 'preserve-3d',
              transform: isometricTransform
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: '10%',
                width: '80%',
                height: '20%',
                backgroundColor: '#DAA520',
                boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '20%',
                left: '20%',
                width: '60%',
                height: '60%',
                backgroundColor: '#F5DEB3',
                boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '80%',
                left: '15%',
                width: '70%',
                height: '20%',
                backgroundColor: '#DAA520',
                clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)',
                filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))'
              }} />
            </div>
          );
          
        case 'castle':
          return (
            <div style={{ 
              position: 'relative',
              width: '100%',
              height: '100%',
              transformStyle: 'preserve-3d',
              transform: isometricTransform
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: '5%',
                width: '90%',
                height: '70%',
                backgroundColor: '#696969',
                boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
              }} />
              {/* Sol kule */}
              <div style={{
                position: 'absolute',
                bottom: '70%',
                left: '10%',
                width: '15%',
                height: '40%',
                backgroundColor: '#696969',
                boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
              }} />
              {/* Sağ kule */}
              <div style={{
                position: 'absolute',
                bottom: '70%',
                left: '75%',
                width: '15%',
                height: '40%',
                backgroundColor: '#696969',
                boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
              }} />
            </div>
          );
          
        default:
          // Varsayılan bina şekli - isometrik kare yapı ve çatı
          return (
            <div style={{ 
              position: 'relative',
              width: '100%',
              height: '100%',
              transformStyle: 'preserve-3d',
              transform: isometricTransform
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: '10%',
                width: '80%',
                height: getHeight(),
                backgroundColor: getColor(),
                boxShadow: '0 5px 15px rgba(0,0,0,0.4)'
              }} />
              <div style={{
                position: 'absolute',
                bottom: getHeight(),
                left: '5%',
                width: '90%',
                height: '20px',
                backgroundColor: getColor(),
                filter: 'brightness(120%) drop-shadow(0 4px 6px rgba(0,0,0,0.3))',
                clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)'
              }} />
            </div>
          );
      }
    };
    
    return (
      <div 
        className="building"
        style={{ 
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          perspective: '1000px'
        }}
      >
        {getBuildingShape()}
        <div className="level-badge" style={{
          position: 'absolute',
          top: '5px',
          right: '5px',
          backgroundColor: 'rgba(0,0,0,0.7)',
          color: 'white',
          borderRadius: '50%',
          width: '20px',
          height: '20px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: '10px',
          fontWeight: 'bold',
          boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
        }}>
          {building.level}
        </div>
      </div>
    );
  };
  
  // Mevcut kullanıcı erası için kullanılabilir binaları göster
  const availableBuildings = BUILDINGS[selectedEra as keyof typeof BUILDINGS] || [];
  
  // Bir sonraki eraya ne kadar XP gerektiğini hesapla
  const calculateNextEraXP = () => {
    const currentEraIndex = ERAS.findIndex(era => era.id === currentEra.id);
    
    if (currentEraIndex < ERAS.length - 1) {
      const nextEra = ERAS[currentEraIndex + 1];
      return {
        era: nextEra,
        remaining: nextEra.minXP - xp,
        percentage: (xp / nextEra.minXP) * 100
      };
    }
    
    return {
      era: currentEra,
      remaining: 0,
      percentage: 100
    };
  };
  
  const nextEraInfo = calculateNextEraXP();
  
  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex justify-center items-center min-h-[80vh]">
          <div className="flex flex-col items-center">
            <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full"></div>
            <p className="mt-4 text-lg">Şehriniz yükleniyor...</p>
          </div>
        </div>
      </MainLayout>
    );
  }
  
  if (error) {
    return (
      <MainLayout>
        <div className="flex justify-center items-center min-h-[80vh]">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle className="text-destructive">Hata!</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Şehir verileri yüklenirken bir hata oluştu. Lütfen tekrar deneyin.</p>
              <Button 
                className="mt-4" 
                onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/city'] })}
              >
                Tekrar Dene
              </Button>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }
  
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
  
  // Çağ bilgilerini görüntülemek için dialog state
  const [showEraInfo, setShowEraInfo] = useState(false);
  
  // Mağaza paneli için state
  const [showShop, setShowShop] = useState(false);
  
  return (
    <div className={`city-fullscreen-container ${getEraClass()}`}>
      <div className="city-game-container">
        {/* Minimalist üst bar */}
        <div className="city-header">
          <Button 
            variant="outline" 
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
        
        {/* Ziyaretçi modu bildirimi - sadece ziyaretçiler için göster */}
        {readOnly && (
          <div className="absolute top-14 left-0 right-0 flex justify-center">
            <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full flex items-center">
              <AlertCircle className="h-3 w-3 mr-1" />
              <span className="text-xs">Ziyaretçi Modu</span>
            </div>
          </div>
        )}
        
        {/* Çağ seçimi - Sadece kendi şehrinizde gösterilir */}
        {!readOnly && (
          <Card className="mb-6">
            <CardHeader className="py-3">
              <CardTitle className="text-sm">Çağ Seçimi</CardTitle>
            </CardHeader>
            <CardContent className="py-0">
              <div className="flex overflow-x-auto pb-2">
                {ERAS.map((era, index) => (
                  <Button
                    key={era.id}
                    size="sm"
                    variant={selectedEra === era.id ? "secondary" : "ghost"}
                    className={`mr-2 whitespace-nowrap ${xp < era.minXP ? 'opacity-40 cursor-not-allowed' : ''}`}
                    onClick={() => xp >= era.minXP && setSelectedEra(era.id)}
                    disabled={xp < era.minXP}
                  >
                    {era.name}
                    {xp < era.minXP && (
                      <span className="ml-1 text-xs">
                        ({era.minXP.toLocaleString()} XP)
                      </span>
                    )}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Bina seçimleri - Sadece kendi şehrinizde gösterilir */}
        {!readOnly ? (
          <Card className="mb-6">
            <CardHeader className="py-3">
              <CardTitle className="text-sm">Bina Seçimi</CardTitle>
            </CardHeader>
            <CardContent className="py-2">
              <div className="grid grid-cols-3 gap-2">
                {availableBuildings.map((building) => (
                  <Button
                    key={building.id}
                    variant={selectedBuilding?.id === building.id ? "secondary" : "outline"}
                    className="h-auto py-2 flex flex-col items-center justify-center"
                    onClick={() => handleSelectBuilding(building)}
                    draggable={true}
                    onDragStart={(e: any) => handleDragStart(e, building)}
                  >
                    <span className="text-xs font-medium mb-1">{building.name}</span>
                    <span className="text-[10px] text-muted-foreground flex items-center">
                      <Coins className="h-3 w-3 mr-1" /> 
                      {building.cost.toLocaleString()}
                    </span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : (
          // Ziyaretçi modu bilgi kartı
          <Card className="mb-6 bg-blue-50 border-blue-200">
            <CardContent className="py-4">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                <div>
                  <h3 className="font-medium text-blue-800">Ziyaretçi Modu Aktif</h3>
                  <p className="text-sm text-blue-700 mt-1">
                    Başka bir kullanıcının şehrini ziyaret ediyorsunuz. Bu modda sadece şehri görüntüleyebilirsiniz.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Şehir grid alanı - İzometrik görünüm */}
        <div className="flex-1 overflow-hidden relative rounded-lg bg-gradient-to-b from-sky-100 to-emerald-50 border border-sky-200">
          {/* Zoom kontrolleri */}
          <div className="absolute top-4 right-4 z-10 bg-white bg-opacity-90 rounded shadow-md p-1">
            <Button size="sm" variant="ghost" onClick={handleZoomIn} className="h-8 w-8 p-0">
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={handleZoomOut} className="h-8 w-8 p-0">
              <ZoomOut className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Grid alanı - kaydırılabilir */}
          <div 
            className="w-full h-full overflow-auto relative"
            style={{ padding: '60px' }}
          >
            <div 
              ref={gridRef}
              className="grid-container relative mx-auto"
              style={{ 
                transform: `scale(${zoom})`,
                transformOrigin: 'center center',
                transition: 'transform 0.3s ease',
                width: 'fit-content'
              }}
            >
              <div 
                className="grid isometric-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(20, 60px)`,
                  gridTemplateRows: `repeat(20, 60px)`,
                  gap: '4px',
                  transformStyle: 'preserve-3d',
                  transform: 'rotateX(60deg) rotateZ(45deg)'
                }}
              >
                {grid.map((row, rowIndex) => (
                  row.map((cell, colIndex) => (
                    <div
                      key={`${rowIndex}-${colIndex}`}
                      className={`
                        grid-tile relative bg-amber-50 cursor-pointer
                        hover:bg-amber-100 transition-colors
                        ${selectedTile && selectedTile.row === rowIndex && selectedTile.col === colIndex ? 'ring-2 ring-primary' : ''}
                        ${isDragging ? 'drop-target' : ''}
                      `}
                      style={{ 
                        width: '60px', 
                        height: '60px',
                        position: 'relative',
                        boxShadow: 'inset 0 0 2px rgba(0,0,0,0.3)',
                        transformStyle: 'preserve-3d',
                        transition: 'all 0.2s'
                      }}
                      onClick={() => handleTileClick(rowIndex, colIndex)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, rowIndex, colIndex)}
                    >
                      {/* Karo içeriği - varsa bina göster */}
                      {cell && renderBuilding(cell)}
                    </div>
                  ))
                ))}
              </div>
            </div>
          </div>
          
          {/* Bina bilgi ekranı */}
          {showBuildingInfo && selectedTile && grid[selectedTile.row][selectedTile.col] && (
            <div className="absolute bottom-0 left-0 right-0 bg-white p-4 border-t border-gray-200 z-20">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium mb-1">
                    {(() => {
                      const building = grid[selectedTile.row][selectedTile.col];
                      if (!building) return 'Bina';
                      
                      const buildingInfo = BUILDINGS[building.era as keyof typeof BUILDINGS]?.find(b => b.id === building.type);
                      return buildingInfo?.name || 'Bina';
                    })()}
                  </h3>
                  
                  <div className="text-sm text-muted-foreground mb-1">
                    Seviye: {grid[selectedTile.row][selectedTile.col]?.level || 1}
                  </div>
                  
                  <div className="text-sm">
                    {(() => {
                      const building = grid[selectedTile.row][selectedTile.col];
                      if (!building) return '';
                      
                      const buildingInfo = BUILDINGS[building.era as keyof typeof BUILDINGS]?.find(b => b.id === building.type);
                      if (!buildingInfo) return '';
                      
                      const production = buildingInfo.baseProduction * (building.level || 1);
                      return `Üretim: ${production} / dakika`;
                    })()}
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center"
                    onClick={handleUpgradeBuilding}
                  >
                    <ArrowUp className="h-4 w-4 mr-1" />
                    Yükselt
                    <span className="ml-1 text-xs">
                      ({(() => {
                        const building = grid[selectedTile.row][selectedTile.col];
                        if (!building) return 0;
                        
                        const buildingInfo = BUILDINGS[building.era as keyof typeof BUILDINGS]?.find(b => b.id === building.type);
                        if (!buildingInfo) return 0;
                        
                        return Math.round(buildingInfo.cost * building.level * 0.8).toLocaleString();
                      })()})
                    </span>
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowBuildingInfo(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}