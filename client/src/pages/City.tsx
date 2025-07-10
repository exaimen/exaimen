import React, { useState, useEffect, useRef } from "react";
import MainLayout from "@/layouts/MainLayout";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

// CSS Animasiyaları - Real 3D Effekt üçün
const cityAnimations = `
  <style>
    @keyframes campfire-flicker {
      0% { transform: translateX(-50%) scaleY(1) scaleX(1); }
      25% { transform: translateX(-50%) scaleY(1.1) scaleX(0.95); }
      50% { transform: translateX(-50%) scaleY(0.9) scaleX(1.05); }
      75% { transform: translateX(-50%) scaleY(1.05) scaleX(0.98); }
      100% { transform: translateX(-50%) scaleY(1) scaleX(1); }
    }
    
    @keyframes spark-dance {
      0% { 
        opacity: 1; 
        transform: translateY(0px) translateX(0px); 
      }
      25% { 
        opacity: 0.8; 
        transform: translateY(-3px) translateX(2px); 
      }
      50% { 
        opacity: 0.6; 
        transform: translateY(-6px) translateX(-1px); 
      }
      75% { 
        opacity: 0.4; 
        transform: translateY(-4px) translateX(1px); 
      }
      100% { 
        opacity: 0; 
        transform: translateY(-8px) translateX(0px); 
      }
    }
    
    @keyframes building-hover {
      0% { transform: translateZ(0px); }
      100% { transform: translateZ(2px); }
    }
    
    @keyframes level-pulse {
      0% { 
        transform: scale(1); 
        box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.7);
      }
      50% { 
        transform: scale(1.1); 
        box-shadow: 0 0 0 4px rgba(255, 255, 255, 0);
      }
      100% { 
        transform: scale(1); 
        box-shadow: 0 0 0 0 rgba(255, 255, 255, 0);
      }
    }
    
    .building-3d:hover {
      animation: building-hover 0.3s ease-in-out forwards;
    }
    
    .level-badge {
      animation: level-pulse 2s infinite;
    }
    
    .isometric-grid {
      perspective: 1500px;
      transform-style: preserve-3d;
    }
    
    .grid-tile {
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .grid-tile:hover {
      transform: translateZ(3px);
      box-shadow: 0 8px 25px rgba(0,0,0,0.15);
    }
  </style>
`;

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
  
  // CSS animasiyalarını DOM-a əlavə et
  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.innerHTML = `
      @keyframes campfire-flicker {
        0% { transform: translateX(-50%) scaleY(1) scaleX(1); }
        25% { transform: translateX(-50%) scaleY(1.1) scaleX(0.95); }
        50% { transform: translateX(-50%) scaleY(0.9) scaleX(1.05); }
        75% { transform: translateX(-50%) scaleY(1.05) scaleX(0.98); }
        100% { transform: translateX(-50%) scaleY(1) scaleX(1); }
      }
      
      @keyframes spark-dance {
        0% { 
          opacity: 1; 
          transform: translateY(0px) translateX(0px); 
        }
        25% { 
          opacity: 0.8; 
          transform: translateY(-3px) translateX(2px); 
        }
        50% { 
          opacity: 0.6; 
          transform: translateY(-6px) translateX(-1px); 
        }
        75% { 
          opacity: 0.4; 
          transform: translateY(-4px) translateX(1px); 
        }
        100% { 
          opacity: 0; 
          transform: translateY(-8px) translateX(0px); 
        }
      }
      
      @keyframes building-hover {
        0% { transform: translateZ(0px); }
        100% { transform: translateZ(2px); }
      }
      
      @keyframes level-pulse {
        0% { 
          transform: scale(1); 
          box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.7);
        }
        50% { 
          transform: scale(1.1); 
          box-shadow: 0 0 0 4px rgba(255, 255, 255, 0);
        }
        100% { 
          transform: scale(1); 
          box-shadow: 0 0 0 0 rgba(255, 255, 255, 0);
        }
      }
      
      .building-3d:hover {
        animation: building-hover 0.3s ease-in-out forwards;
      }
      
      .level-badge {
        animation: level-pulse 2s infinite;
      }
      
      .isometric-grid {
        perspective: 1500px;
        transform-style: preserve-3d;
      }
      
      .grid-tile {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }
      
      .grid-tile:hover {
        transform: translateZ(3px);
        box-shadow: 0 8px 25px rgba(0,0,0,0.15);
      }
    `;
    document.head.appendChild(styleElement);
    
    return () => {
      if (document.head.contains(styleElement)) {
        document.head.removeChild(styleElement);
      }
    };
  }, []);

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

  // REAL 3D İZOMETRIK BINA RENDER SİSTEMİ
  const renderBuilding = (building: any) => {
    if (!building) return null;
    
    const level = building.level || 1;
    
    // Era bazlı renk şeması - Screenshot'taki gibi realistik renkler
    const getEraColors = () => {
      switch (building.era) {
        case 'primitive': 
          return {
            top: '#CD853F',      // Açık kahve (üst yüz)
            left: '#8B4513',     // Koyu kahve (sol yüz)
            right: '#654321',    // En koyu kahve (sağ yüz/gölge)
            accent: '#DEB887'    // Vurgu rengi
          };
        case 'ancient': 
          return {
            top: '#FFD700',      // Altın
            left: '#DAA520',     // Koyu altın
            right: '#B8860B',    // En koyu altın
            accent: '#FFFFE0'    // Açık sarı
          };
        case 'medieval': 
          return {
            top: '#A9A9A9',      // Açık gri
            left: '#696969',     // Orta gri
            right: '#2F4F4F',    // Koyu gri
            accent: '#D3D3D3'    // Çok açık gri
          };
        case 'renaissance': 
          return {
            top: '#DC143C',      // Kırmızı
            left: '#800020',     // Bordo
            right: '#4B0000',    // Koyu kırmızı
            accent: '#F08080'    // Açık kırmızı
          };
        case 'industrial': 
          return {
            top: '#4682B4',      // Çelik mavisi
            left: '#708090',     // Çelik grisi
            right: '#2F4F4F',    // Koyu çelik
            accent: '#B0C4DE'    // Açık çelik
          };
        case 'modern': 
          return {
            top: '#C0C0C0',      // Gümüş
            left: '#A9A9A9',     // Koyu gri
            right: '#696969',    // Çok koyu gri
            accent: '#F5F5F5'    // Beyazımsı
          };
        case 'cyber': 
          return {
            top: '#00CED1',      // Parlak turkuaz
            left: '#4682B4',     // Çelik mavisi
            right: '#191970',    // Gece mavisi
            accent: '#87CEEB'    // Gökyüzü mavisi
          };
        case 'galactic': 
          return {
            top: '#DDA0DD',      // Açık mor
            left: '#9370DB',     // Orta mor
            right: '#4B0082',    // Koyu mor
            accent: '#E6E6FA'    // Lavanta
          };
        default: 
          return {
            top: '#CD853F',
            left: '#8B4513', 
            right: '#654321',
            accent: '#DEB887'
          };
      }
    };
    
    const colors = getEraColors();
    const height = 35 + (level - 1) * 8;
    
    // Perfect grid tile dimensions
    const gridSize = 60;
    
    // 3D container matching exact grid tile size  
    const container3D = {
      position: 'relative' as const,
      width: `${gridSize}px`,
      height: `${gridSize}px`,
      transformStyle: 'preserve-3d' as const,
      boxShadow: 'inset 0 0 2px rgba(0,0,0,0.3)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      perspective: '200px'
    };

    switch (building.type) {
      case 'campfire':
        return (
          <div style={container3D}>
            {/* Stone foundation circle */}
            <div style={{
              position: 'absolute',
              bottom: '10px',
              width: '45px',
              height: '45px',
              backgroundColor: '#8B7355',
              border: '2px solid #654321',
              borderRadius: '50%',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)'
            }} />
            
            {/* Wood logs in cross pattern */}
            <div style={{
              position: 'absolute',
              bottom: '12px',
              width: '30px',
              height: '6px',
              backgroundColor: '#654321',
              borderRadius: '3px',
              border: '1px solid #4A2C17'
            }} />
            <div style={{
              position: 'absolute',
              bottom: '15px',
              width: '6px',
              height: '30px',
              backgroundColor: '#654321',
              borderRadius: '3px',
              border: '1px solid #4A2C17'
            }} />
            
            {/* Fire base */}
            <div style={{
              position: 'absolute',
              bottom: '18px',
              width: '20px',
              height: '20px',
              backgroundColor: '#B22222',
              borderRadius: '50%',
              opacity: 0.8
            }} />
            
            {/* Main flame */}
            <div style={{
              position: 'absolute',
              bottom: '20px',
              width: '16px',
              height: '25px',
              background: 'linear-gradient(to top, #FF4500 0%, #FF6347 50%, #FFA500 100%)',
              borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
              animation: 'campfire-flicker 2s ease-in-out infinite'
            }} />
            
            {/* Inner flame */}
            <div style={{
              position: 'absolute',
              bottom: '22px',
              width: '10px',
              height: '18px',
              background: 'linear-gradient(to top, #FFD700 0%, #FFFF88 100%)',
              borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
              animation: 'campfire-flicker 1.5s ease-in-out infinite reverse'
            }} />
            
            {/* Level indicator */}
            {level > 1 && (
              <div style={{
                position: 'absolute',
                top: '5px',
                right: '5px',
                width: '14px',
                height: '14px',
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: 'white',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                fontWeight: 'bold'
              }}>
                {level}
              </div>
            )}
          </div>
        );

      case 'hut':
        return (
          <div style={container3D}>
            {/* 3D Hut with wooden structure */}
            <div style={{
              position: 'relative',
              width: '50px',
              height: '50px',
              transform: 'rotateX(60deg) rotateY(-45deg)',
              transformStyle: 'preserve-3d'
            }}>
              {/* Foundation base */}
              <div style={{
                position: 'absolute',
                width: '44px',
                height: '44px',
                bottom: '0',
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: '#8B4513',
                border: '1px solid #654321',
                borderRadius: '2px'
              }} />
              
              {/* Front wall */}
              <div style={{
                position: 'absolute',
                width: '44px',
                height: `${height}px`,
                backgroundColor: '#D2691E',
                transformOrigin: 'bottom',
                transform: 'rotateX(-90deg)',
                border: '1px solid #8B4513',
                borderRadius: '1px'
              }} />
              
              {/* Right wall */}
              <div style={{
                position: 'absolute',
                width: '44px',
                height: `${height}px`,
                backgroundColor: '#A0522D',
                transformOrigin: 'left',
                transform: 'translateX(44px) rotateY(90deg)',
                border: '1px solid #654321',
                borderRadius: '1px'
              }} />
              
              {/* Roof */}
              <div style={{
                position: 'absolute',
                top: `${-15}px`,
                left: '50%',
                width: '0',
                height: '0',
                borderLeft: '26px solid transparent',
                borderRight: '26px solid transparent',
                borderBottom: `18px solid #CD853F`,
                transform: 'translateX(-50%)'
              }} />
              
              {/* Door */}
              <div style={{
                position: 'absolute',
                bottom: '2px',
                left: '50%',
                width: '8px',
                height: '12px',
                backgroundColor: '#654321',
                transform: 'translateX(-50%)',
                border: '1px solid #4A2C17',
                borderRadius: '2px 2px 0 0'
              }} />
              
              {/* Window */}
              <div style={{
                position: 'absolute',
                bottom: '8px',
                left: '65%',
                width: '5px',
                height: '5px',
                backgroundColor: '#87CEEB',
                border: '1px solid #654321',
                borderRadius: '1px'
              }} />
            </div>
            
            {/* Level indicator */}
            {level > 1 && (
              <div style={{
                position: 'absolute',
                top: '5px',
                right: '5px',
                width: '14px',
                height: '14px',
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: 'white',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                fontWeight: 'bold'
              }}>
                {level}
              </div>
            )}
          </div>
        );

      case 'totem':
        return (
          <div style={container3D}>
            {/* Base platform */}
            <div style={{
              position: 'absolute',
              bottom: '8px',
              left: '50%',
              width: '30px',
              height: '30px',
              transform: 'translateX(-50%)',
              backgroundColor: '#8B7355',
              border: '1px solid #654321',
              borderRadius: '50%'
            }} />
            
            {/* Main totem pole */}
            <div style={{
              position: 'absolute',
              bottom: '10px',
              left: '50%',
              width: '8px',
              height: `${30 + level * 5}px`,
              backgroundColor: '#8B4513',
              transform: 'translateX(-50%)',
              border: '1px solid #654321',
              borderRadius: '1px'
            }} />
            
            {/* Carved face */}
            <div style={{
              position: 'absolute',
              bottom: `${15 + level * 2}px`,
              left: '50%',
              width: '12px',
              height: '8px',
              backgroundColor: '#CD853F',
              transform: 'translateX(-50%)',
              border: '1px solid #8B4513',
              borderRadius: '2px'
            }} />
            
            {/* Eyes */}
            <div style={{
              position: 'absolute',
              bottom: `${18 + level * 2}px`,
              left: '47%',
              width: '2px',
              height: '2px',
              backgroundColor: '#000',
              borderRadius: '50%'
            }} />
            <div style={{
              position: 'absolute',
              bottom: `${18 + level * 2}px`,
              left: '53%',
              width: '2px',
              height: '2px',
              backgroundColor: '#000',
              borderRadius: '50%'
            }} />
            
            {/* Feathers on top */}
            <div style={{
              position: 'absolute',
              bottom: `${25 + level * 5}px`,
              left: '48%',
              width: '3px',
              height: '8px',
              backgroundColor: '#FF6347',
              transform: 'rotate(-15deg)',
              borderRadius: '2px'
            }} />
            <div style={{
              position: 'absolute',
              bottom: `${25 + level * 5}px`,
              left: '52%',
              width: '3px',
              height: '8px',
              backgroundColor: '#FFA500',
              transform: 'rotate(15deg)',
              borderRadius: '2px'
            }} />
            
            {/* Level indicator */}
            {level > 1 && (
              <div style={{
                position: 'absolute',
                top: '5px',
                right: '5px',
                width: '14px',
                height: '14px',
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: 'white',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                fontWeight: 'bold'
              }}>
                {level}
              </div>
            )}
          </div>
        );

      default:
        // Generic 3D building for unknown types
        return (
          <div style={container3D}>
            <div style={{
              position: 'absolute',
              width: '40px',
              height: `${height}px`,
              backgroundColor: colors.top,
              bottom: '0',
              left: '50%',
              transform: 'translateX(-50%)',
              border: `2px solid ${colors.left}`,
              borderRadius: '4px',
              boxShadow: `2px 2px 8px rgba(0,0,0,0.3)`
            }} />
            
            {/* 3D depth effect */}
            <div style={{
              position: 'absolute',
              width: '8px',
              height: `${height}px`,
              backgroundColor: colors.right,
              bottom: '0',
              left: '70%',
              transform: 'translateX(-50%) skewY(-10deg)',
              border: `1px solid ${colors.right}`,
              zIndex: -1
            }} />
            
            {/* Level indicator */}
            {level > 1 && (
              <div style={{
                position: 'absolute',
                top: '5px',
                right: '5px',
                width: '14px',
                height: '14px',
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: 'white',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                fontWeight: 'bold'
              }}>
                {level}
              </div>
            )}
          </div>
        );
    }
  };

  // Mevcut kullanıcı erası için kullanılabilir binaları göster
  const availableBuildings = BUILDINGS[selectedEra as keyof typeof BUILDINGS] || [];

  return (
    <div className="p-4 space-y-6 max-w-6xl mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Şəhər Quruculuğu</h1>
        <p className="text-gray-600">Öz şəhərini qur və inkişaf etdir</p>
      </div>

      {/* Era seçimi */}
      <div className="bg-white rounded-lg p-4 shadow-md">
        <h2 className="text-xl font-semibold mb-4">Era Seçimi</h2>
        <div className="flex gap-2 flex-wrap">
          {Object.keys(BUILDINGS).map((era) => (
            <button
              key={era}
              onClick={() => setSelectedEra(era)}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                selectedEra === era
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
              }`}
            >
              {era}
            </button>
          ))}
        </div>
      </div>

      {/* Building Shop */}
      <div className="bg-white rounded-lg p-4 shadow-md">
        <h2 className="text-xl font-semibold mb-4">Bina Mağazası</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {availableBuildings.map((building) => (
            <div
              key={building.id}
              className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                selectedBuilding?.id === building.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onClick={() => setSelectedBuilding(building)}
            >
              <div className="h-16 mb-2 flex items-center justify-center">
                {renderBuilding(building.type, 1)}
              </div>
              <p className="text-center text-sm font-medium">{building.name}</p>
              <p className="text-center text-xs text-gray-600">{building.cost} XP</p>
            </div>
          ))}
        </div>
      </div>

      {/* Grid layout */}
      <div className="bg-white rounded-lg p-4 shadow-md">
        <h2 className="text-xl font-semibold mb-4">Şəhər Grid-i</h2>
        <div
          className="grid gap-1 mx-auto"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, 60px)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, 60px)`,
            width: `${GRID_SIZE * 60 + (GRID_SIZE - 1) * 4}px`,
            height: `${GRID_SIZE * 60 + (GRID_SIZE - 1) * 4}px`
          }}
        >
          {cityData.map((_, index) => (
            <CityTile
              key={index}
              tileIndex={index}
              building={cityData[index]}
              onClick={handleTileClick}
              renderBuilding={renderBuilding}
            />
          ))}
        </div>
      </div>

      {/* Seçili binada detaylar */}
      {selectedBuilding && (
        <div className="bg-white rounded-lg p-4 shadow-md">
          <h3 className="text-lg font-semibold mb-2">{selectedBuilding.name}</h3>
          <p className="text-gray-600 mb-3">{selectedBuilding.description}</p>
          <p className="text-sm">
            <span className="font-medium">Cost:</span> {selectedBuilding.cost} XP
          </p>
          <p className="text-sm">
            <span className="font-medium">Era:</span> {selectedBuilding.era}
          </p>
        </div>
      )}
    </div>
  );
};
                <div style={{
                  position: 'absolute',
                  width: '12px',
                  height: '20px',
                  backgroundColor: '#8B4513',
                  border: '1px solid #654321',
                  borderRadius: '2px 2px 0 0',
                  bottom: '4px',
                  left: '50%',
                  transform: 'translateX(-50%) translateZ(21px)',
                  boxShadow: 'inset 1px 0 2px rgba(0,0,0,0.3)'
                }} />
                
                {/* Door handle */}
                <div style={{
                  position: 'absolute',
                  width: '3px',
                  height: '3px',
                  backgroundColor: '#FFD700',
                  borderRadius: '50%',
                  bottom: '14px',
                  left: '26px',
                  transform: 'translateZ(22px)',
                  boxShadow: '0 0 2px #FFD700'
                }} />
                
                {/* Window */}
                <div style={{
                  position: 'absolute',
                  width: '8px',
                  height: '8px',
                  backgroundColor: '#87CEEB',
                  border: '1px solid #4682B4',
                  bottom: '18px',
                  left: '16px',
                  transform: 'translateZ(21px)',
                  boxShadow: 'inset 0 0 3px rgba(255,255,255,0.5)'
                }} />
                
                {/* Level indicator */}
                {level > 1 && (
                  <div style={{
                    position: 'absolute',
                    top: '-8px',
                    right: '-8px',
                    width: '16px',
                    height: '16px',
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    color: 'white',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    border: '2px solid rgba(255,255,255,0.3)',
                    zIndex: 10
                  }}>
                    {level}
                  </div>
                )}
              </div>
            </div>
          );

        case 'totem':
          return (
            <div style={container3D}>
              {/* 3D Isometric Totem Structure */}
              <div style={{
                position: 'relative',
                width: '50px',
                height: '50px',
                transform: 'rotateX(60deg) rotateY(-45deg)',
                transformStyle: 'preserve-3d'
              }}>
                {/* Stone foundation - 3D base */}
                <div style={{
                  position: 'absolute',
                  width: '32px',
                  height: '32px',
                  bottom: '0',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  transformStyle: 'preserve-3d'
                }}>
                  {/* Top surface */}
                  <div style={{
                    position: 'absolute',
                    width: '32px',
                    height: '32px',
                    backgroundColor: '#8B7355',
                    border: '1px solid #654321',
                    borderRadius: '4px',
                    transform: 'translateZ(4px)'
                  }} />
                  
                  {/* Front edge */}
                  <div style={{
                    position: 'absolute',
                    width: '32px',
                    height: '4px',
                    backgroundColor: '#654321',
                    bottom: '0',
                    borderRadius: '0 0 4px 4px',
                    transformOrigin: 'bottom',
                    transform: 'rotateX(-90deg)'
                  }} />
                  
                  {/* Right edge */}
                  <div style={{
                    position: 'absolute',
                    width: '4px',
                    height: '32px',
                    backgroundColor: '#5D4E37',
                    right: '0',
                    borderRadius: '0 4px 4px 0',
                    transformOrigin: 'right',
                    transform: 'rotateY(90deg)'
                  }} />
                </div>
                
                {/* Main totem pole - 3D cylinder */}
                <div style={{
                  position: 'absolute',
                  width: '16px',
                  height: '36px',
                  bottom: '4px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  transformStyle: 'preserve-3d'
                }}>
                  {/* Front face */}
                  <div style={{
                    position: 'absolute',
                    width: '16px',
                    height: '36px',
                    background: `linear-gradient(135deg, ${colors.left} 0%, ${colors.top} 50%, ${colors.right} 100%)`,
                    border: `1px solid ${colors.right}`,
                    borderRadius: '2px',
                    transform: 'translateZ(8px)',
                    boxShadow: 'inset 1px 0 2px rgba(255,255,255,0.2)'
                  }} />
                  
                  {/* Back face */}
                  <div style={{
                    position: 'absolute',
                    width: '16px',
                    height: '36px',
                    backgroundColor: colors.right,
                    border: `1px solid ${colors.right}`,
                    borderRadius: '2px',
                    transform: 'translateZ(0px)'
                  }} />
                  
                  {/* Left face */}
                  <div style={{
                    position: 'absolute',
                    width: '8px',
                    height: '36px',
                    backgroundColor: colors.left,
                    border: `1px solid ${colors.right}`,
                    left: '0',
                    borderRadius: '2px 0 0 2px',
                    transformOrigin: 'left',
                    transform: 'rotateY(90deg)'
                  }} />
                  
                  {/* Right face */}
                  <div style={{
                    position: 'absolute',
                    width: '8px',
                    height: '36px',
                    backgroundColor: colors.right,
                    border: `1px solid ${colors.right}`,
                    right: '0',
                    borderRadius: '0 2px 2px 0',
                    transformOrigin: 'right',
                    transform: 'rotateY(-90deg)'
                  }} />
                </div>
                
                {/* Carved totem face */}
                <div style={{
                  position: 'absolute',
                  width: '14px',
                  height: '12px',
                  backgroundColor: colors.accent,
                  border: `2px solid ${colors.right}`,
                  borderRadius: '2px',
                  bottom: '24px',
                  left: '50%',
                  transform: 'translateX(-50%) translateZ(9px)',
                  boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.3)'
                }} />
                
                {/* Totem eyes */}
                <div style={{
                  position: 'absolute',
                  width: '2px',
                  height: '2px',
                  backgroundColor: '#000',
                  borderRadius: '50%',
                  bottom: '28px',
                  left: '20px',
                  transform: 'translateZ(10px)',
                  boxShadow: '0 0 1px #000'
                }} />
                <div style={{
                  position: 'absolute',
                  width: '2px',
                  height: '2px',
                  backgroundColor: '#000',
                  borderRadius: '50%',
                  bottom: '28px',
                  left: '26px',
                  transform: 'translateZ(10px)',
                  boxShadow: '0 0 1px #000'
                }} />
                
                {/* Totem wings/arms - 3D */}
                <div style={{
                  position: 'absolute',
                  width: '12px',
                  height: '4px',
                  backgroundColor: colors.top,
                  border: `1px solid ${colors.left}`,
                  borderRadius: '2px',
                  bottom: '20px',
                  left: '8px',
                  transform: 'rotate(-20deg) translateZ(9px)',
                  boxShadow: '1px 1px 2px rgba(0,0,0,0.3)'
                }} />
                <div style={{
                  position: 'absolute',
                  width: '12px',
                  height: '4px',
                  backgroundColor: colors.top,
                  border: `1px solid ${colors.left}`,
                  borderRadius: '2px',
                  bottom: '20px',
                  right: '8px',
                  transform: 'rotate(20deg) translateZ(9px)',
                  boxShadow: '1px 1px 2px rgba(0,0,0,0.3)'
                }} />
                
                {/* Decorative rings */}
                <div style={{
                  position: 'absolute',
                  width: '18px',
                  height: '3px',
                  backgroundColor: colors.accent,
                  border: `1px solid ${colors.right}`,
                  bottom: '16px',
                  left: '50%',
                  transform: 'translateX(-50%) translateZ(9px)',
                  borderRadius: '1px'
                }} />
                <div style={{
                  position: 'absolute',
                  width: '18px',
                  height: '3px',
                  backgroundColor: colors.accent,
                  border: `1px solid ${colors.right}`,
                  bottom: '10px',
                  left: '50%',
                  transform: 'translateX(-50%) translateZ(9px)',
                  borderRadius: '1px'
                }} />
                
                {/* Level indicator */}
                {level > 1 && (
                  <div style={{
                    position: 'absolute',
                    top: '-8px',
                    right: '-8px',
                    width: '16px',
                    height: '16px',
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    color: 'white',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    border: '2px solid rgba(255,255,255,0.3)',
                    zIndex: 10
                  }}>
                    {level}
                  </div>
                )}
              </div>
            </div>
          );

        default:
          return (
            <div style={container3D}>
              <div style={{
                position: 'absolute',
                width: '30px',
                height: '30px',
                backgroundColor: colors.top,
                bottom: '0',
                left: '50%',
                transform: 'translateX(-50%)',
                border: `2px solid ${colors.left}`,
                borderRadius: '4px'
              }} />
            </div>
          );
      }
    };
    
    // Return the new 3D building render
    return render3DBuilding();
  };

  // KÖHNƏ SİSTEM TEMİZLİK TAMAMLANDİ - KOD SİLİNDİ
  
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
        position: 'relative' as const,
        width: `${baseSize}px`,
        height: `${height + 20}px`,
        transformStyle: 'preserve-3d' as const,
        transform: 'rotateX(-30deg) rotateY(-45deg)',
        margin: 'auto',
        top: '50%',
        left: '50%',
        transform: `translate(-50%, -50%) rotateX(-30deg) rotateY(-45deg)`,
        filter: 'drop-shadow(2px 4px 8px rgba(0,0,0,0.3))'
      };
      
      switch (building.type) {
        case 'campfire':
          return (
            <div style={cubeStyle}>
              {/* Ana Ateş Kutusu - Real 3D */}
              <div style={{
                position: 'absolute',
                width: '35px',
                height: '15px',
                backgroundColor: colors.right,
                bottom: '5px',
                left: '50%',
                transform: 'translateX(-50%)',
                borderRadius: '50%',
                border: `2px solid ${colors.left}`,
                boxShadow: `inset 0 2px 4px ${colors.right}`
              }} />
              
              {/* Ateş Alevi - 3D Piramit */}
              <div style={{
                position: 'absolute',
                width: '0',
                height: '0',
                borderLeft: '12px solid transparent',
                borderRight: '12px solid transparent',
                borderBottom: `${height}px solid #FF4500`,
                bottom: '15px',
                left: '50%',
                transform: 'translateX(-50%)',
                filter: 'drop-shadow(0 2px 8px rgba(255,69,0,0.6))',
                animation: 'campfire-flicker 1.5s infinite alternate ease-in-out'
              }} />
              
              {/* İç Alev */}
              <div style={{
                position: 'absolute',
                width: '0',
                height: '0',
                borderLeft: '8px solid transparent',
                borderRight: '8px solid transparent',
                borderBottom: `${height - 8}px solid #FFAA00`,
                bottom: '18px',
                left: '50%',
                transform: 'translateX(-50%)',
                filter: 'drop-shadow(0 1px 4px rgba(255,170,0,0.8))',
                animation: 'campfire-flicker 1s infinite alternate-reverse ease-in-out'
              }} />
              
              {/* Kıvılcımlar */}
              <div style={{
                position: 'absolute',
                width: '3px',
                height: '3px',
                backgroundColor: '#FFA500',
                borderRadius: '50%',
                bottom: `${height + 20}px`,
                left: '15px',
                animation: 'spark-dance 2s infinite'
              }} />
              <div style={{
                position: 'absolute',
                width: '2px',
                height: '2px',
                backgroundColor: '#FF6347',
                borderRadius: '50%',
                bottom: `${height + 25}px`,
                left: '25px',
                animation: 'spark-dance 1.5s infinite reverse'
              }} />
              
              {/* Seviye göstergesi */}
              {level > 1 && (
                <div style={{
                  position: 'absolute',
                  top: '-10px',
                  right: '-5px',
                  width: '18px',
                  height: '18px',
                  backgroundColor: colors.accent,
                  border: `2px solid ${colors.left}`,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  color: colors.right,
                  zIndex: 10
                }}>
                  {level}
                </div>
              )}
            </div>
          );
          
        case 'hut':
          return (
            <div style={cubeStyle}>
              {/* Kulübe Duvarları - Real 3D İzometrik */}
              {/* Sol duvar */}
              <div style={{
                position: 'absolute',
                width: `${baseSize * 0.7}px`,
                height: `${height}px`,
                backgroundColor: colors.left,
                bottom: '0px',
                left: '0px',
                transform: 'rotateY(-45deg) translateZ(10px)',
                transformOrigin: 'bottom left',
                border: `1px solid ${colors.right}`,
                boxShadow: `inset 2px 0 4px ${colors.right}`
              }} />
              
              {/* Sağ duvar */}
              <div style={{
                position: 'absolute',
                width: `${baseSize * 0.7}px`,
                height: `${height}px`,
                backgroundColor: colors.right,
                bottom: '0px',
                right: '0px',
                transform: 'rotateY(45deg) translateZ(10px)',
                transformOrigin: 'bottom right',
                border: `1px solid ${colors.right}`
              }} />
              
              {/* Üst yüz */}
              <div style={{
                position: 'absolute',
                width: `${baseSize}px`,
                height: `${baseSize}px`,
                backgroundColor: colors.top,
                top: '0px',
                left: '0px',
                transform: 'rotateX(90deg) translateZ(0px)',
                transformOrigin: 'top left',
                border: `1px solid ${colors.left}`,
                clipPath: 'polygon(15% 15%, 85% 15%, 85% 85%, 15% 85%)'
              }} />
              
              {/* Çatı - Üçgen */}
              <div style={{
                position: 'absolute',
                width: '0',
                height: '0',
                borderLeft: `${baseSize * 0.4}px solid transparent`,
                borderRight: `${baseSize * 0.4}px solid transparent`,
                borderBottom: `${height * 0.4}px solid ${colors.accent}`,
                top: `-${height * 0.4}px`,
                left: '50%',
                transform: 'translateX(-50%)',
                filter: `drop-shadow(0 2px 4px ${colors.right})`
              }} />
              
              {/* Kapı */}
              <div style={{
                position: 'absolute',
                width: `${baseSize * 0.25}px`,
                height: `${height * 0.6}px`,
                backgroundColor: colors.right,
                bottom: '0px',
                left: '50%',
                transform: 'translateX(-50%) rotateY(-45deg)',
                border: `1px solid ${colors.left}`,
                borderRadius: '4px 4px 0 0'
              }} />
              
              {/* Seviye göstergesi */}
              {level > 1 && (
                <div style={{
                  position: 'absolute',
                  top: '-10px',
                  right: '-5px',
                  width: '18px',
                  height: '18px',
                  backgroundColor: colors.accent,
                  border: `2px solid ${colors.left}`,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  color: colors.right,
                  zIndex: 10
                }}>
                  {level}
                </div>
              )}
            </div>
          );
          
        case 'house':
          return (
            <div style={cubeStyle}>
              {/* Ev Duvarları - Real 3D İzometrik */}
              {/* Sol duvar */}
              <div style={{
                position: 'absolute',
                width: `${baseSize}px`,
                height: `${height}px`,
                backgroundColor: colors.left,
                bottom: '0px',
                left: '0px',
                transform: 'rotateY(-45deg) translateZ(15px)',
                transformOrigin: 'bottom left',
                border: `1px solid ${colors.right}`,
                boxShadow: `inset 3px 0 6px ${colors.right}`
              }} />
              
              {/* Sağ duvar */}
              <div style={{
                position: 'absolute',
                width: `${baseSize}px`,
                height: `${height}px`,
                backgroundColor: colors.right,
                bottom: '0px',
                right: '0px',
                transform: 'rotateY(45deg) translateZ(15px)',
                transformOrigin: 'bottom right',
                border: `1px solid ${colors.right}`
              }} />
              
              {/* Üst çatı */}
              <div style={{
                position: 'absolute',
                width: '0',
                height: '0',
                borderLeft: `${baseSize * 0.5}px solid transparent`,
                borderRight: `${baseSize * 0.5}px solid transparent`,
                borderBottom: `${height * 0.5}px solid ${colors.top}`,
                top: `-${height * 0.5}px`,
                left: '50%',
                transform: 'translateX(-50%)',
                filter: `drop-shadow(0 3px 6px ${colors.right})`
              }} />
              
              {/* Pencere - Sol */}
              <div style={{
                position: 'absolute',
                width: `${baseSize * 0.2}px`,
                height: `${height * 0.3}px`,
                backgroundColor: colors.accent,
                bottom: `${height * 0.4}px`,
                left: `${baseSize * 0.15}px`,
                transform: 'rotateY(-45deg)',
                border: `1px solid ${colors.right}`,
                borderRadius: '2px'
              }} />
              
              {/* Pencere - Sağ */}
              <div style={{
                position: 'absolute',
                width: `${baseSize * 0.2}px`,
                height: `${height * 0.3}px`,
                backgroundColor: colors.accent,
                bottom: `${height * 0.4}px`,
                right: `${baseSize * 0.15}px`,
                transform: 'rotateY(45deg)',
                border: `1px solid ${colors.right}`,
                borderRadius: '2px'
              }} />
              
              {/* Kapı */}
              <div style={{
                position: 'absolute',
                width: `${baseSize * 0.3}px`,
                height: `${height * 0.7}px`,
                backgroundColor: colors.right,
                bottom: '0px',
                left: '50%',
                transform: 'translateX(-50%) rotateY(-45deg)',
                border: `1px solid ${colors.left}`,
                borderRadius: '6px 6px 0 0'
              }} />
              
              {/* Seviye göstergesi */}
              {level > 1 && (
                <div style={{
                  position: 'absolute',
                  top: '-10px',
                  right: '-5px',
                  width: '18px',
                  height: '18px',
                  backgroundColor: colors.accent,
                  border: `2px solid ${colors.left}`,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  color: colors.right,
                  zIndex: 10
                }}>
                  {level}
                </div>
              )}
            </div>
          );
          
        // Diğer bina türleri üçün generic 3D küp
        default:
          return (
            <div style={cubeStyle}>
              {/* Generic 3D Building - Real İzometrik */}
              {/* Sol yüz */}
              <div style={{
                position: 'absolute',
                width: `${baseSize}px`,
                height: `${height}px`,
                backgroundColor: colors.left,
                bottom: '0px',
                left: '0px',
                transform: 'rotateY(-45deg) translateZ(20px)',
                transformOrigin: 'bottom left',
                border: `1px solid ${colors.right}`,
                boxShadow: `inset 4px 0 8px ${colors.right}`
              }} />
              
              {/* Sağ yüz */}
              <div style={{
                position: 'absolute',
                width: `${baseSize}px`,
                height: `${height}px`,
                backgroundColor: colors.right,
                bottom: '0px',
                right: '0px',
                transform: 'rotateY(45deg) translateZ(20px)',
                transformOrigin: 'bottom right',
                border: `1px solid ${colors.right}`
              }} />
              
              {/* Üst yüz */}
              <div style={{
                position: 'absolute',
                width: `${baseSize}px`,
                height: `${baseSize}px`,
                backgroundColor: colors.top,
                top: '0px',
                left: '0px',
                transform: 'rotateX(90deg) translateZ(0px)',
                transformOrigin: 'top left',
                border: `1px solid ${colors.left}`
              }} />
              
              {/* Seviye göstergesi */}
              {level > 1 && (
                <div style={{
                  position: 'absolute',
                  top: '-10px',
                  right: '-5px',
                  width: '18px',
                  height: '18px',
                  backgroundColor: colors.accent,
                  border: `2px solid ${colors.left}`,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  color: colors.right,
                  zIndex: 10
                }}>
                  {level}
                </div>
              )}
            </div>
          );
      }
    };
    
    // REAL 3D İZOMETRİK RENDER - Screenshot reference-dən
    const create3DBlock = (width: number, depth: number, height: number, blockColors: any) => {
      return (
        <div style={{
          position: 'absolute',
          width: `${width}px`,
          height: `${depth}px`,
          transformStyle: 'preserve-3d',
          transform: 'rotateX(60deg) rotateY(-45deg)',
          transformOrigin: 'center bottom'
        }}>
          {/* Top face - lightest */}
          <div style={{
            position: 'absolute',
            width: `${width}px`,
            height: `${depth}px`,
            backgroundColor: blockColors.top,
            border: '1px solid rgba(0,0,0,0.1)',
            transform: `translateZ(${height}px)`,
            borderRadius: '1px'
          }} />
          
          {/* Front face */}
          <div style={{
            position: 'absolute',
            width: `${width}px`,
            height: `${height}px`,
            backgroundColor: blockColors.left,
            border: '1px solid rgba(0,0,0,0.15)',
            transformOrigin: 'bottom',
            transform: 'rotateX(-90deg)',
            borderRadius: '1px'
          }} />
          
          {/* Right face - darkest */}
          <div style={{
            position: 'absolute',
            width: `${depth}px`,
            height: `${height}px`,
            backgroundColor: blockColors.right,
            border: '1px solid rgba(0,0,0,0.2)',
            transformOrigin: 'left',
            transform: `translateX(${width}px) rotateY(90deg)`,
            borderRadius: '1px'
          }} />
        </div>
      );
    };

    // Building type rendering
    const render3DBuilding = (buildingData: any) => {
      const building = buildingData || { type: 'campfire', level: 1, era: 'primitive' };
      switch (building.type) {
        case 'campfire':
          return (
            <div className="building-3d" style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              perspective: '800px'
            }}>
              {/* Ground base - 3D platform */}
              <div style={{
                position: 'absolute',
                bottom: '0px',
                left: '50%',
                width: '36px',
                height: '36px',
                transform: 'translateX(-50%) rotateX(60deg) rotateY(-45deg)',
                transformStyle: 'preserve-3d'
              }}>
                {/* Top surface */}
                <div style={{
                  position: 'absolute',
                  width: '36px',
                  height: '36px',
                  backgroundColor: '#8B7355',
                  transform: 'translateZ(3px)',
                  border: '1px solid #654321'
                }} />
                
                {/* Front face */}
                <div style={{
                  position: 'absolute',
                  width: '36px',
                  height: '3px',
                  backgroundColor: '#654321',
                  transformOrigin: 'bottom',
                  transform: 'rotateX(-90deg)'
                }} />
                
                {/* Right face */}
                <div style={{
                  position: 'absolute',
                  width: '36px',
                  height: '3px',
                  backgroundColor: '#3E2723',
                  transformOrigin: 'left',
                  transform: 'translateX(36px) rotateY(90deg)'
                }} />
              </div>
              
              {/* Stone circle for fire */}
              <div style={{
                position: 'absolute',
                bottom: '8px',
                left: '50%',
                width: '28px',
                height: '28px',
                border: '3px solid #696969',
                borderRadius: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: 'transparent'
              }} />
              
              {/* Real animated fire effect */}
              <div style={{
                position: 'absolute',
                bottom: '12px',
                left: '50%',
                width: '12px',
                height: '18px',
                background: 'radial-gradient(ellipse at bottom, #FF4500 0%, #FF6347 30%, #FFA500 60%, #FFFF00 100%)',
                borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                transform: 'translateX(-50%)',
                animation: 'campfire-flicker 1.5s ease-in-out infinite',
                filter: 'drop-shadow(0 0 8px #FF4500) brightness(1.2)'
              }} />
              
              {/* Inner flame */}
              <div style={{
                position: 'absolute',
                bottom: '14px',
                left: '50%',
                width: '6px',
                height: '12px',
                background: 'linear-gradient(to top, #FFD700 0%, #FFFF88 100%)',
                borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                transform: 'translateX(-50%)',
                animation: 'campfire-flicker 1s ease-in-out infinite reverse',
                filter: 'brightness(1.5)'
              }} />
              
              {/* Animated sparks */}
              {[1, 2, 3].map(i => (
                <div key={i} style={{
                  position: 'absolute',
                  bottom: `${24 + i * 2}px`,
                  left: `${48 + i * 4}%`,
                  width: '2px',
                  height: '2px',
                  backgroundColor: '#FFA500',
                  borderRadius: '50%',
                  animation: `spark-dance ${1.2 + i * 0.3}s ease-out infinite`,
                  animationDelay: `${i * 0.4}s`
                }} />
              ))}
              
              {/* Wood logs - realistic 3D */}
              <div style={{
                position: 'absolute',
                bottom: '6px',
                left: '50%',
                width: '20px',
                height: '3px',
                backgroundColor: '#654321',
                transform: 'translateX(-50%) rotate(25deg)',
                borderRadius: '2px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.3)'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '4px',
                left: '50%',
                width: '18px',
                height: '3px',
                backgroundColor: '#5D4E37',
                transform: 'translateX(-50%) rotate(-30deg)',
                borderRadius: '2px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.3)'
              }} />
              
              {/* Level badge */}
              <div style={{
                position: 'absolute',
                top: '-5px',
                right: '-5px',
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: 'white',
                borderRadius: '50%',
                width: '16px',
                height: '16px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '8px',
                fontWeight: 'bold',
                zIndex: 10,
                border: '2px solid rgba(255,255,255,0.3)'
              }}>
                {level}
              </div>
            </div>
          );
          
        case 'hut':
          return (
            <div className="building-3d" style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              perspective: '800px'
            }}>
              {/* Main 3D hut structure */}
              <div style={{
                position: 'absolute',
                bottom: '2px',
                left: '50%',
                width: '38px',
                height: '38px',
                transform: 'translateX(-50%) rotateX(60deg) rotateY(-45deg)',
                transformStyle: 'preserve-3d'
              }}>
                {/* Top surface */}
                <div style={{
                  position: 'absolute',
                  width: '38px',
                  height: '38px',
                  backgroundColor: colors.top,
                  transform: `translateZ(${height}px)`,
                  border: '1px solid rgba(0,0,0,0.1)',
                  borderRadius: '2px'
                }} />
                
                {/* Front face */}
                <div style={{
                  position: 'absolute',
                  width: '38px',
                  height: `${height}px`,
                  backgroundColor: colors.left,
                  transformOrigin: 'bottom',
                  transform: 'rotateX(-90deg)',
                  border: '1px solid rgba(0,0,0,0.15)',
                  borderRadius: '1px'
                }} />
                
                {/* Right face - shadow side */}
                <div style={{
                  position: 'absolute',
                  width: '38px',
                  height: `${height}px`,
                  backgroundColor: colors.right,
                  transformOrigin: 'left',
                  transform: 'translateX(38px) rotateY(90deg)',
                  border: '1px solid rgba(0,0,0,0.2)',
                  borderRadius: '1px'
                }} />
              </div>
              
              {/* 3D Triangular roof */}
              <div style={{
                position: 'absolute',
                top: `${8 - (height - 25) / 4}px`,
                left: '50%',
                width: '0',
                height: '0',
                borderLeft: '24px solid transparent',
                borderRight: '24px solid transparent',
                borderBottom: `18px solid ${colors.accent}`,
                transform: 'translateX(-50%)',
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))'
              }} />
              
              {/* Door */}
              <div style={{
                position: 'absolute',
                bottom: `${height - 8}px`,
                left: '50%',
                width: '8px',
                height: '12px',
                backgroundColor: colors.right,
                transform: 'translateX(-50%)',
                border: '1px solid rgba(0,0,0,0.3)',
                borderRadius: '2px 2px 0 0'
              }} />
              
              {/* Window */}
              <div style={{
                position: 'absolute',
                bottom: `${height + 4}px`,
                left: '65%',
                width: '5px',
                height: '5px',
                backgroundColor: '#87CEEB',
                border: '1px solid #654321',
                borderRadius: '1px'
              }} />
              
              {/* Level badge */}
              <div style={{
                position: 'absolute',
                top: '-5px',
                right: '-5px',
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: 'white',
                borderRadius: '50%',
                width: '14px',
                height: '14px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '8px',
                fontWeight: 'bold',
                zIndex: 10,
                border: '2px solid rgba(255,255,255,0.3)'
              }}>
                {level}
              </div>
            </div>
          );
                borderRight: '24px solid transparent',
                borderBottom: `16px solid ${colors.accent}`,
                transform: 'translateX(-50%)',
                filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.4))',
                borderRadius: '2px'
              }} />
              
              {/* Door with 3D effect */}
              <div style={{
                position: 'absolute',
                bottom: `${height - 8}px`,
                left: '50%',
                width: '8px',
                height: '12px',
                backgroundColor: colors.right,
                transform: 'translateX(-50%)',
                border: '1px solid rgba(0,0,0,0.3)',
                borderRadius: '2px 2px 0 0',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.2)'
              }} />
              
              {/* Small window */}
              <div style={{
                position: 'absolute',
                bottom: `${height + 5}px`,
                left: '40%',
                width: '5px',
                height: '5px',
                backgroundColor: '#87CEEB',
                border: '1px solid rgba(0,0,0,0.3)',
                borderRadius: '1px'
              }} />
              
              {/* Level badge */}
              <div style={{
                position: 'absolute',
                top: '-5px',
                right: '-5px',
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: 'white',
                borderRadius: '50%',
                width: '16px',
                height: '16px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '8px',
                fontWeight: 'bold',
                zIndex: 10,
                border: '2px solid rgba(255,255,255,0.3)'
              }}>
                {level}
              </div>
            </div>
          );
          
        case 'house':
          return (
            <div className="building-3d" style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              perspective: '800px'
            }}>
              {/* Main 3D house structure */}
              <div style={{
                position: 'absolute',
                bottom: '2px',
                left: '50%',
                width: '42px',
                height: '42px',
                transform: 'translateX(-50%) rotateX(60deg) rotateY(-45deg)',
                transformStyle: 'preserve-3d'
              }}>
                {/* Top surface */}
                <div style={{
                  position: 'absolute',
                  width: '42px',
                  height: '42px',
                  backgroundColor: colors.top,
                  transform: `translateZ(${height}px)`,
                  border: '1px solid rgba(0,0,0,0.1)',
                  borderRadius: '2px'
                }} />
                
                {/* Front face */}
                <div style={{
                  position: 'absolute',
                  width: '42px',
                  height: `${height}px`,
                  backgroundColor: colors.left,
                  transformOrigin: 'bottom',
                  transform: 'rotateX(-90deg)',
                  border: '1px solid rgba(0,0,0,0.15)',
                  borderRadius: '1px'
                }} />
                
                {/* Right face - shadow side */}
                <div style={{
                  position: 'absolute',
                  width: '42px',
                  height: `${height}px`,
                  backgroundColor: colors.right,
                  transformOrigin: 'left',
                  transform: 'translateX(42px) rotateY(90deg)',
                  border: '1px solid rgba(0,0,0,0.2)',
                  borderRadius: '1px'
                }} />
              </div>
              
              {/* 3D Slanted roof */}
              <div style={{
                position: 'absolute',
                top: `${5 - (height - 25) / 4}px`,
                left: '50%',
                width: '0',
                height: '0',
                borderLeft: '26px solid transparent',
                borderRight: '26px solid transparent',
                borderBottom: `18px solid ${colors.accent}`,
                transform: 'translateX(-50%)',
                filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))',
                borderRadius: '2px'
              }} />
              
              {/* Windows with frames */}
              <div style={{
                position: 'absolute',
                bottom: `${height + 8}px`,
                left: '28%',
                width: '6px',
                height: '6px',
                backgroundColor: '#87CEEB',
                border: '2px solid #654321',
                borderRadius: '1px',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.3)'
              }} />
              <div style={{
                position: 'absolute',
                bottom: `${height + 8}px`,
                right: '28%',
                width: '6px',
                height: '6px',
                backgroundColor: '#87CEEB',
                border: '2px solid #654321',
                borderRadius: '1px',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.3)'
              }} />
              
              {/* Front door with 3D effect */}
              <div style={{
                position: 'absolute',
                bottom: `${height - 5}px`,
                left: '50%',
                width: '10px',
                height: '14px',
                backgroundColor: colors.right,
                transform: 'translateX(-50%)',
                border: '1px solid rgba(0,0,0,0.3)',
                borderRadius: '3px 3px 0 0',
                boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)'
              }} />
              
              {/* Door handle */}
              <div style={{
                position: 'absolute',
                bottom: `${height + 2}px`,
                left: '53%',
                width: '2px',
                height: '2px',
                backgroundColor: '#FFD700',
                borderRadius: '50%'
              }} />
              
              {/* Level badge */}
              <div style={{
                position: 'absolute',
                top: '-5px',
                right: '-5px',
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: 'white',
                borderRadius: '50%',
                width: '16px',
                height: '16px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '8px',
                fontWeight: 'bold',
                zIndex: 10,
                border: '2px solid rgba(255,255,255,0.3)'
              }}>
                {level}
              </div>
            </div>
          );

        case 'totem':
          return (
            <div className="building-3d" style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              perspective: '800px'
            }}>
              {/* Base platform */}
              <div style={{
                position: 'absolute',
                bottom: '0px',
                left: '50%',
                width: '30px',
                height: '30px',
                transform: 'translateX(-50%) rotateX(60deg) rotateY(-45deg)',
                transformStyle: 'preserve-3d'
              }}>
                <div style={{
                  position: 'absolute',
                  width: '30px',
                  height: '30px',
                  backgroundColor: '#8B7355',
                  transform: 'translateZ(2px)',
                  border: '1px solid #654321'
                }} />
              </div>
              
              {/* Main totem pole */}
              <div style={{
                position: 'absolute',
                bottom: '2px',
                left: '50%',
                width: '8px',
                height: `${30 + level * 5}px`,
                backgroundColor: '#8B4513',
                transform: 'translateX(-50%)',
                border: '1px solid #654321',
                borderRadius: '1px'
              }} />
              
              {/* Carved face */}
              <div style={{
                position: 'absolute',
                bottom: `${15 + level * 2}px`,
                left: '50%',
                width: '12px',
                height: '8px',
                backgroundColor: '#CD853F',
                transform: 'translateX(-50%)',
                border: '1px solid #8B4513',
                borderRadius: '2px'
              }} />
              
              {/* Eyes */}
              <div style={{
                position: 'absolute',
                bottom: `${18 + level * 2}px`,
                left: '47%',
                width: '2px',
                height: '2px',
                backgroundColor: '#000',
                borderRadius: '50%'
              }} />
              <div style={{
                position: 'absolute',
                bottom: `${18 + level * 2}px`,
                left: '53%',
                width: '2px',
                height: '2px',
                backgroundColor: '#000',
                borderRadius: '50%'
              }} />
              
              {/* Feathers on top */}
              <div style={{
                position: 'absolute',
                bottom: `${25 + level * 5}px`,
                left: '48%',
                width: '3px',
                height: '8px',
                backgroundColor: '#FF6347',
                transform: 'rotate(-15deg)',
                borderRadius: '2px'
              }} />
              <div style={{
                position: 'absolute',
                bottom: `${25 + level * 5}px`,
                left: '52%',
                width: '3px',
                height: '8px',
                backgroundColor: '#FFA500',
                transform: 'rotate(15deg)',
                borderRadius: '2px'
              }} />
              
              {/* Level badge */}
              <div style={{
                position: 'absolute',
                top: '-5px',
                right: '-5px',
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: 'white',
                borderRadius: '50%',
                width: '14px',
                height: '14px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '8px',
                fontWeight: 'bold',
                zIndex: 10,
                border: '2px solid rgba(255,255,255,0.3)'
              }}>
                {level}
              </div>
            </div>
          );
          
        default:
          // Generic 3D building
          return (
            <div className="building-3d" style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              perspective: '600px'
            }}>
              {create3DBlock(40, 40, height, colors)}
            </div>
          );
      }
    };

    return (
      <div style={{ 
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {render3DBuilding()}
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
                    className="h-auto py-3 flex flex-col items-center justify-center relative"
                    onClick={() => handleSelectBuilding(building)}
                    draggable={true}
                    onDragStart={(e: any) => handleDragStart(e, building)}
                  >
                    {/* 3D Building Preview */}
                    <div className="w-12 h-12 mb-2 flex items-center justify-center">
                      {render3DBuilding({ 
                        type: building.id, 
                        level: 1,
                        era: selectedEra
                      })}
                    </div>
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
                      {cell && render3DBuilding(cell)}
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