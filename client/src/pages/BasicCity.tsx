import React, { useState, useEffect, useRef, TouchEvent } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Coins, Store, Home, X, ZoomIn, ZoomOut } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import IsometricAsset from "@/components/IsometricAsset";
import MobileNavigation from "@/components/MobileNavigation";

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

// Resim içe aktarımları
import campfireImage from "../assets/campfire.jpg";
import pixelCampfireTexture from "../assets/pixel_campfire_texture.svg";

// Bina tip tanımları için arayüz
interface BuildingType {
  id: string;
  name: string;
  cost: number;
  baseProduction: number;
  description: string;
  image?: string;
}

// Bina tipleri
const BUILDINGS: {[key: string]: BuildingType[]} = {
  primitive: [
    { id: 'campfire', name: 'Kamp Ateşi', cost: 100, baseProduction: 2, description: 'İlkel çağın temel yapısı, ısınma ve pişirme sağlar.', image: campfireImage },
    { id: 'campfire_new', name: 'Gelişmiş Ateş', cost: 10, baseProduction: 3, description: 'Daha gelişmiş bir kamp ateşi, daha fazla ısı ve ışık sağlar.', image: pixelCampfireTexture },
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

export default function BasicCity() {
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
  
  // Yakınlaştırma/uzaklaştırma durumları
  const [scale, setScale] = useState(1);
  const [touchStartDistance, setTouchStartDistance] = useState<number | null>(null);
  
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
      const response = await fetch(`/api/city?userId=${currentUser?.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cityData),
      });
      
      if (!response.ok) {
        const error = await response.json();
        console.error("Şehir kayıt hatası:", error);
        throw new Error(error.message || "Şehir kaydedilirken bir hata oluştu");
      }
      
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/city'] });
    },
    onError: (error) => {
      console.error("Kayıt hatası:", error);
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
        const tileSize = 60;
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
        
        // Şehri kaydet (Kullanıcı kimliği ile)
        saveCityMutation.mutate({
          grid: newGrid,
          coins: newCoins,
          xp: newXp,
          era: eraInfo.currentEra.id,
          userId: currentUser?.id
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
      
      // Şehri kaydet (Kullanıcı kimliği ile)
      saveCityMutation.mutate({
        grid: newGrid,
        coins: newCoins,
        xp: newXp,
        era: eraInfo.currentEra.id,
        userId: currentUser?.id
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
    
    if ('touches' in e) {
      if (e.touches.length === 1) {
        // Tek parmak kaydırma
        const newX = e.touches[0].clientX - dragStart.x;
        const newY = e.touches[0].clientY - dragStart.y;
        setMapOffset({ x: newX, y: newY });
      } else if (e.touches.length === 2 && touchStartDistance === null) {
        // İki parmak hareketi başlangıcı - mesafeyi kaydediyoruz
        const distance = getDistance(
          e.touches[0].clientX, e.touches[0].clientY,
          e.touches[1].clientX, e.touches[1].clientY
        );
        setTouchStartDistance(distance);
      } else if (e.touches.length === 2 && touchStartDistance !== null) {
        // İki parmakla yakınlaştırma/uzaklaştırma
        const currentDistance = getDistance(
          e.touches[0].clientX, e.touches[0].clientY,
          e.touches[1].clientX, e.touches[1].clientY
        );
        
        // Yakınlaştırma oranını hesapla
        const ratio = currentDistance / touchStartDistance;
        
        // Sınırlar içinde yeni ölçek (0.5x - 2.0x)
        const newScale = Math.min(Math.max(scale * ratio, 0.5), 2.0);
        
        // Ölçeği güncelle ve başlangıç mesafesini yenile
        setScale(newScale);
        setTouchStartDistance(currentDistance);
        
        // Varsayılan davranışları engelle
        e.preventDefault();
      }
    } else if ('clientX' in e) {
      // Mouse event
      const newX = e.clientX - dragStart.x;
      const newY = e.clientY - dragStart.y;
      setMapOffset({ x: newX, y: newY });
    }
  };
  
  const handleMapInteractionEnd = () => {
    setDragStart(null);
    setTouchStartDistance(null);
  };
  
  // İki dokunma noktası arasındaki mesafeyi hesapla
  const getDistance = (x1: number, y1: number, x2: number, y2: number): number => {
    return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
  };
  
  // Karo render fonksiyonu - Klasik 2.5D izometrik görünüm
  const renderTile = (row: number, col: number) => {
    const building = grid[row][col];
    const tileSize = 45; // Kare boyutu (45px)
    const isEven = (row + col) % 2 === 0;
    
    // İzometrik projeksiyon sabitleri
    const offsetX = tileSize / 2;
    const offsetY = tileSize / 4;
    
    // Standart izometrik karo pozisyonu hesaplaması
    const isoX = (col - row) * offsetX;
    const isoY = (col + row) * offsetY;
    
    // Sıralama için z-index (en uzaktakiler en altta)
    const zIndex = row * 10 + col;
    
    // Karo stili - tamamen düz kahverengi görünüm, izler olmadan
    const tileStyle: React.CSSProperties = {
      width: `${tileSize}px`,
      height: `${tileSize}px`,
      left: `${isoX}px`,
      top: `${isoY}px`,
      backgroundColor: '#8B4513', // Tek ton kahverengi
      cursor: readOnly ? (building ? 'pointer' : 'default') : 'pointer',
      zIndex: zIndex, // Yukarıda tanımlanan z-index değerini kullan
      boxShadow: 'none', // Gölge olmadan
    };
    
    // Bina tipine göre görsel oluştur
    const renderBuilding = () => {
      if (!building) return null;
      
      // Seviyeye göre yükseklik
      const height = 20 + (building.level - 1) * 5;
      
      // Bina tipine göre temel renk
      let color = '#8B4513'; // varsayılan
      
      // Genel bina stili - yüksek z-index ile binaları karelerden önde göster
      const buildingBaseStyle: React.CSSProperties = {
        position: 'absolute',
        transformStyle: 'preserve-3d',
        zIndex: 100, // Çok yüksek z-index değeri
        pointerEvents: 'none' // Altındaki karelere tıklamayı engelleme
      };
      
      switch (building.type) {
        case 'campfire':
          // Tam 3D izometrik kamp ateşi
          return (
            <div 
              style={{
                position: 'absolute',
                width: '45px',  // Tam kare boyutu
                height: '45px',
                top: '0',
                left: '0',
                zIndex: 200,
                pointerEvents: 'none'
              }}
            >
              {/* 3D Ateş - Odunlar */}
              <div style={{
                position: 'absolute',
                width: '60%',
                height: '20%',
                bottom: '5%',
                left: '20%',
                backgroundColor: '#653000',
                transform: 'rotateX(60deg) rotateZ(45deg)',
                transformStyle: 'preserve-3d',
                zIndex: 1
              }}></div>
              
              <div style={{
                position: 'absolute',
                width: '60%',
                height: '20%',
                bottom: '5%',
                left: '20%',
                backgroundColor: '#4A2200',
                transform: 'rotateX(60deg) rotateZ(-45deg)',
                transformStyle: 'preserve-3d',
                zIndex: 2
              }}></div>
              
              {/* 3D Ateş - Alev */}
              <div style={{
                position: 'absolute',
                width: '50%',
                height: '50%',
                bottom: '15%',
                left: '25%',
                backgroundColor: '#FF5722',
                borderRadius: '50% 50% 10% 10%',
                transform: 'rotateX(60deg) rotateZ(45deg) translateZ(5px)',
                transformStyle: 'preserve-3d',
                boxShadow: '0 0 10px #FF9800',
                animation: 'flame-flicker 0.5s alternate infinite',
                zIndex: 3
              }}></div>
              
              {/* 3D Ateş - İç alev */}
              <div style={{
                position: 'absolute',
                width: '30%',
                height: '40%',
                bottom: '20%',
                left: '35%',
                backgroundColor: '#FFEB3B',
                borderRadius: '50% 50% 20% 20%',
                transform: 'rotateX(60deg) rotateZ(45deg) translateZ(8px)',
                transformStyle: 'preserve-3d',
                boxShadow: '0 0 15px #FF9800',
                animation: 'flame-flicker 0.3s alternate infinite',
                zIndex: 4
              }}></div>
              
              {/* Gölge */}
              <div style={{
                position: 'absolute',
                width: '70%',
                height: '15%',
                bottom: '0',
                left: '15%',
                backgroundColor: 'rgba(0,0,0,0.25)',
                borderRadius: '50%',
                filter: 'blur(2px)',
                transform: 'rotateX(60deg)',
                zIndex: 0
              }}></div>
            </div>
          );
          
        case 'campfire_new':
          // Geliştirilmiş piksel kamp ateşi - sprite animasyonu
          return (
            <div 
              style={{
                position: 'absolute',
                width: '45px',  // Tam kare boyutu
                height: '45px',
                top: '0',
                left: '0',
                zIndex: 200,
                pointerEvents: 'none',
                overflow: 'visible'
              }}
            >
              {/* Yanık zemin - daha koyu ve belirgin */}
              <div style={{
                position: 'absolute',
                bottom: '0',
                left: '15%',
                width: '70%',
                height: '7px',
                background: 'radial-gradient(ellipse at center, #4A1500 0%, #2A0A00 70%, transparent 100%)',
                transform: 'rotateX(60deg)',
                borderRadius: '50%',
                filter: 'blur(1px)',
                zIndex: 1
              }}></div>
              
              {/* Odun yığını - daha belirgin */}
              <div style={{
                position: 'absolute',
                width: '60%',
                height: '15%',
                bottom: '5%',
                left: '20%',
                backgroundColor: '#8B4513',
                transform: 'rotateX(60deg) rotateZ(45deg)',
                transformStyle: 'preserve-3d',
                zIndex: 2
              }}></div>
              
              <div style={{
                position: 'absolute',
                width: '60%',
                height: '15%',
                bottom: '5%',
                left: '20%',
                backgroundColor: '#5D2906',
                transform: 'rotateX(60deg) rotateZ(-45deg)',
                transformStyle: 'preserve-3d',
                zIndex: 3
              }}></div>
              
              {/* Piksel ateş animasyonu */}
              <div 
                className="pixel-fire"
                style={{
                  width: '100%',
                  height: '100%',
                  bottom: '10%', 
                  left: '0%',
                  background: `linear-gradient(to right, 
                    rgba(0,0,0,0) 0%, 
                    rgba(0,0,0,0) 5%, 
                    #FF5722 5.1%, #FF9800 10%, #FFEB3B 15%, rgba(0,0,0,0) 20%,
                    rgba(0,0,0,0) 25%, 
                    #FF5722 25.1%, #FF9800 30%, #FFEB3B 35%, rgba(0,0,0,0) 40%,
                    rgba(0,0,0,0) 50%, 
                    #FF5722 50.1%, #FF9800 55%, #FFEB3B 60%, rgba(0,0,0,0) 65%,
                    rgba(0,0,0,0) 75%, 
                    #FF5722 75.1%, #FF9800 80%, #FFEB3B 85%, rgba(0,0,0,0) 90%
                  )`,
                  boxShadow: '0 0 20px 5px rgba(255,152,0,0.3)',
                }}
              ></div>
              
              {/* Kıvılcımlar - Çok daha fazla kıvılcım */}
              {Array.from({ length: 5 }).map((_, index) => (
                <div 
                  key={`spark-${index}`}
                  style={{
                    position: 'absolute',
                    width: `${Math.max(1, Math.random() * 3)}px`,
                    height: `${Math.max(1, Math.random() * 3)}px`,
                    bottom: `${50 + Math.random() * 30}%`,
                    left: `${30 + Math.random() * 40}%`,
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    boxShadow: '0 0 4px 1px rgba(255,255,255,0.8)',
                    transform: 'rotateX(60deg) translateZ(15px)',
                    animation: `spark-float ${1.5 + Math.random()}s infinite ease-out ${Math.random()}s`,
                    zIndex: 7
                  }}
                ></div>
              ))}
              
              {/* Işık yayılım efekti - Daha büyük ve daha belirgin */}
              <div style={{
                position: 'absolute',
                width: '160%',
                height: '160%',
                top: '-30%',
                left: '-30%',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,193,7,0.2) 0%, rgba(255,87,34,0.08) 50%, transparent 70%)',
                animation: 'light-pulse 2s alternate infinite',
                pointerEvents: 'none',
                zIndex: 0
              }}></div>
              
              {/* Ana gölge - Daha belirgin */}
              <div style={{
                position: 'absolute',
                width: '90%',
                height: '25%',
                bottom: '-3%',
                left: '5%',
                backgroundColor: 'rgba(0,0,0,0.5)',
                borderRadius: '50%',
                filter: 'blur(3px)',
                transform: 'rotateX(60deg)',
                zIndex: 0
              }}></div>
            </div>
          );
        
        case 'hut':
          return (
            <>
              <div style={{ 
                ...buildingBaseStyle,
                bottom: '20%',
                left: '20%',
                width: '60%', 
                height: `${height}px`,
                backgroundColor: '#8B5A2B',
                transform: 'translateZ(10px)'
              }} />
              <div style={{ 
                ...buildingBaseStyle,
                bottom: `calc(20% + ${height}px)`,
                left: '15%',
                width: '70%', 
                height: `${height/2}px`,
                backgroundColor: '#654321',
                clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)',
                transform: 'translateZ(15px)'
              }} />
            </>
          );
          
        case 'totem':
          return (
            <div style={{ 
              ...buildingBaseStyle,
              bottom: '30%',
              left: '35%',
              width: '30%', 
              height: `${height * 2}px`,
              backgroundColor: '#A0522D',
              transform: 'translateZ(10px)'
            }} />
          );
          
        default:
          return (
            <div style={{ 
              ...buildingBaseStyle,
              bottom: '25%',
              left: '25%',
              width: '50%', 
              height: `${height}px`,
              backgroundColor: color,
              transform: 'translateZ(10px)'
            }} />
          );
      }
    };
    
    return (
      <div
        key={`tile-${row}-${col}`}
        className="isometric-tile"
        style={tileStyle}
        onClick={() => handleTileClick(row, col)}
      >
        {renderBuilding()}
        
        {/* Bina seviyesi göstergesi kaldırıldı */}
      </div>
    );
  };
  
  // Yükleniyor durumu
  if (isLoading) {
    return (
      <div className="city-fullscreen-container era-primitive">
        <div className="flex justify-center items-center h-full">
          <div className="bg-black bg-opacity-50 text-white p-4 rounded-lg">
            Şehir yükleniyor...
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`city-fullscreen-container ${getEraClass()}`}>
      {/* Geri butonu */}
      <Button 
        className="back-button-minimal"
        onClick={() => navigate('/')}
        title="Uygulamaya Dön"
      >
        <ArrowLeft className="h-4 w-4" />
      </Button>
      
      {/* Sağ üstte çağ bilgisi ve XP barı - Minimal tasarım */}
      <div 
        className="era-badge-minimal"
        title={`${currentEra.name} - Sonraki çağa: ${nextEraInfo.remaining.toLocaleString()} XP`}
      >
        <div className="era-icon-minimal">
          {getEraIcon()}
        </div>
        
        <div className="flex flex-col">
          <div className="flex items-center">
            <span className="text-sm font-bold mr-2 text-white">{currentEra.name}</span>
            <Coins className="h-3 w-3 mr-1 text-amber-300" />
            <span className="text-xs font-medium text-amber-200">{coins.toLocaleString()}</span>
          </div>
          
          <div className="w-20 h-1.5 bg-white/20 rounded-full mt-1">
            <div 
              className="h-full bg-amber-400 rounded-full" 
              style={{ width: `${Math.min(nextEraInfo.percentage, 100)}%` }}
            ></div>
          </div>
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
      >
        <div 
          className="isometric-map"
          style={{ 
            transform: `translate(${mapOffset.x}px, ${mapOffset.y}px) scale(${scale})`,
            transformOrigin: 'center center'
          }}
        >
          {grid.map((row, rowIndex) => 
            row.map((_, colIndex) => renderTile(rowIndex, colIndex))
          )}
        </div>
      </div>
      
      {/* Mağaza butonu */}
      {!readOnly && (
        <Button 
          className="shop-button"
          onClick={() => setShowShop(true)}
          title="Mağazayı Aç"
        >
          <Store className="h-5 w-5" />
        </Button>
      )}
      
      {/* Mağaza paneli */}
      <Dialog open={showShop} onOpenChange={setShowShop}>
        <DialogContent className="sm:max-w-md">
          <DialogTitle>Bina Mağazası</DialogTitle>
          <DialogDescription>
            Şehriniz için bina satın alın ve geliştirin.
          </DialogDescription>
          
          <div className="grid grid-cols-1 gap-3 py-4">
            {BUILDINGS[currentEra.id as keyof typeof BUILDINGS]?.map((building) => (
              <Button
                key={building.id}
                variant="outline"
                className="justify-between h-auto py-3"
                onClick={() => {
                  setSelectedBuilding(building);
                  setShowShop(false);
                }}
                disabled={coins < building.cost}
              >
                <div className="flex items-center">
                  <div className="w-10 h-10 mr-3 flex items-center justify-center bg-primary/10 rounded-lg overflow-hidden">
                    {building.id === 'campfire' && (
                      <div style={{
                        width: '35px',
                        height: '35px',
                        position: 'relative',
                        margin: 'auto',
                        transform: 'scale(0.8)'
                      }}>
                        {/* 3D Ateş - Odunlar */}
                        <div style={{
                          position: 'absolute',
                          width: '60%',
                          height: '20%',
                          bottom: '5%',
                          left: '20%',
                          backgroundColor: '#653000',
                          transform: 'rotateX(60deg) rotateZ(45deg)',
                          transformStyle: 'preserve-3d',
                          zIndex: 1
                        }}></div>
                        
                        <div style={{
                          position: 'absolute',
                          width: '60%',
                          height: '20%',
                          bottom: '5%',
                          left: '20%',
                          backgroundColor: '#4A2200',
                          transform: 'rotateX(60deg) rotateZ(-45deg)',
                          transformStyle: 'preserve-3d',
                          zIndex: 2
                        }}></div>
                        
                        {/* 3D Ateş - Alev */}
                        <div style={{
                          position: 'absolute',
                          width: '50%',
                          height: '50%',
                          bottom: '15%',
                          left: '25%',
                          backgroundColor: '#FF5722',
                          borderRadius: '50% 50% 10% 10%',
                          transform: 'rotateX(60deg) rotateZ(45deg) translateZ(5px)',
                          transformStyle: 'preserve-3d',
                          boxShadow: '0 0 10px #FF9800',
                          animation: 'flame-flicker 0.5s alternate infinite',
                          zIndex: 3
                        }}></div>
                        
                        {/* 3D Ateş - İç alev */}
                        <div style={{
                          position: 'absolute',
                          width: '30%',
                          height: '40%',
                          bottom: '20%',
                          left: '35%',
                          backgroundColor: '#FFEB3B',
                          borderRadius: '50% 50% 20% 20%',
                          transform: 'rotateX(60deg) rotateZ(45deg) translateZ(8px)',
                          transformStyle: 'preserve-3d',
                          boxShadow: '0 0 15px #FF9800',
                          animation: 'flame-flicker 0.3s alternate infinite',
                          zIndex: 4
                        }}></div>
                        
                        {/* Gölge */}
                        <div style={{
                          position: 'absolute',
                          width: '70%',
                          height: '15%',
                          bottom: '0',
                          left: '15%',
                          backgroundColor: 'rgba(0,0,0,0.25)',
                          borderRadius: '50%',
                          filter: 'blur(1px)',
                          zIndex: 0
                        }}></div>
                      </div>
                    )}
                    {building.id === 'campfire_new' && (
                      <div style={{
                        width: '35px',
                        height: '35px',
                        position: 'relative',
                        margin: 'auto',
                        transform: 'scale(0.8)'
                      }}>
                        {/* Yanık zemin - daha koyu ve belirgin */}
                        <div style={{
                          position: 'absolute',
                          bottom: '0',
                          left: '15%',
                          width: '70%',
                          height: '7px',
                          background: 'radial-gradient(ellipse at center, #4A1500 0%, #2A0A00 70%, transparent 100%)',
                          transform: 'rotateX(60deg)',
                          borderRadius: '50%',
                          filter: 'blur(1px)',
                          zIndex: 1
                        }}></div>
                        
                        {/* Odun yığını - daha belirgin */}
                        <div style={{
                          position: 'absolute',
                          width: '60%',
                          height: '15%',
                          bottom: '5%',
                          left: '20%',
                          backgroundColor: '#8B4513',
                          transform: 'rotateX(60deg) rotateZ(45deg)',
                          transformStyle: 'preserve-3d',
                          zIndex: 2
                        }}></div>
                        
                        <div style={{
                          position: 'absolute',
                          width: '60%',
                          height: '15%',
                          bottom: '5%',
                          left: '20%',
                          backgroundColor: '#5D2906',
                          transform: 'rotateX(60deg) rotateZ(-45deg)',
                          transformStyle: 'preserve-3d',
                          zIndex: 3
                        }}></div>
                        
                        {/* Büyük Alev 1 */}
                        <div style={{
                          position: 'absolute',
                          width: '60%',
                          height: '65%',
                          bottom: '15%',
                          left: '20%',
                          background: 'linear-gradient(to top, #FF5722 0%, #FF9800 60%, rgba(255,193,7,0.7) 100%)',
                          borderRadius: '50% 50% 10% 10%',
                          boxShadow: '0 0 15px 5px rgba(255,152,0,0.5)',
                          transform: 'rotateX(60deg) rotateZ(45deg) translateZ(4px)',
                          transformStyle: 'preserve-3d',
                          animation: 'flame-flicker 0.6s alternate infinite ease-in-out',
                          zIndex: 4
                        }}></div>
                        
                        {/* Büyük Alev 2 - biraz offset */}
                        <div style={{
                          position: 'absolute',
                          width: '50%',
                          height: '60%',
                          bottom: '15%',
                          left: '27%',
                          background: 'linear-gradient(to top, #FF9800 0%, #FFEB3B 70%, rgba(255,255,255,0.8) 100%)',
                          borderRadius: '50% 50% 20% 20%',
                          boxShadow: '0 0 20px 10px rgba(255,152,0,0.3)',
                          transform: 'rotateX(60deg) rotateZ(35deg) translateZ(8px)',
                          transformStyle: 'preserve-3d',
                          animation: 'flame-flicker 0.4s alternate infinite ease-in-out',
                          filter: 'blur(1px)',
                          zIndex: 5
                        }}></div>
                        
                        {/* İç Alev - daha parlak ve küçük */}
                        <div style={{
                          position: 'absolute',
                          width: '30%',
                          height: '45%',
                          bottom: '20%',
                          left: '35%',
                          background: 'linear-gradient(to top, #FFC107 0%, #FFEB3B 50%, white 100%)',
                          borderRadius: '50% 50% 25% 25%',
                          boxShadow: '0 0 20px 10px rgba(255,255,255,0.3)',
                          transform: 'rotateX(60deg) rotateZ(45deg) translateZ(12px)',
                          transformStyle: 'preserve-3d',
                          animation: 'flame-flicker 0.3s alternate infinite ease-in-out',
                          filter: 'blur(1px)',
                          zIndex: 6
                        }}></div>
                        
                        {/* Küçük kıvılcımlar */}
                        <div style={{
                          position: 'absolute',
                          width: '3px',
                          height: '3px',
                          bottom: '60%',
                          left: '40%',
                          backgroundColor: 'white',
                          borderRadius: '50%',
                          boxShadow: '0 0 6px 2px rgba(255,255,255,0.8)',
                          transform: 'rotateX(60deg) translateZ(14px)',
                          animation: 'spark-float 3s infinite ease-out',
                          zIndex: 7
                        }}></div>
                        
                        {/* Işık yayılım efekti */}
                        <div style={{
                          position: 'absolute',
                          width: '140%',
                          height: '140%',
                          top: '-20%',
                          left: '-20%',
                          borderRadius: '50%',
                          background: 'radial-gradient(circle, rgba(255,193,7,0.15) 0%, rgba(255,87,34,0.05) 50%, transparent 70%)',
                          animation: 'light-pulse 2s alternate infinite',
                          pointerEvents: 'none',
                          zIndex: 0
                        }}></div>
                      </div>
                    )}
                    {building.id === 'hut' && '🏠'}
                    {building.id === 'totem' && '🗿'}
                    {building.id === 'house' && '🏡'}
                    {building.id === 'farm' && '🌾'}
                    {building.id === 'temple' && '🏛️'}
                    {building.id === 'workshop' && '🔨'}
                    {building.id === 'market' && '🛒'}
                    {building.id === 'castle' && '🏰'}
                  </div>
                  <div className="text-left">
                    <div className="font-medium">{building.name}</div>
                    <div className="text-xs text-muted-foreground">{building.description}</div>
                  </div>
                </div>
                <div className="flex items-center text-amber-600">
                  <Coins className="h-3.5 w-3.5 mr-1" />
                  <span>{building.cost}</span>
                </div>
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Bina bilgileri paneli */}
      <Dialog open={showBuildingInfo} onOpenChange={setShowBuildingInfo}>
        <DialogContent className="sm:max-w-md">
          {selectedTile && grid[selectedTile.row][selectedTile.col] && (
            <>
              <DialogTitle>Bina Bilgileri</DialogTitle>
              
              <div className="py-4">
                {(() => {
                  const building = grid[selectedTile.row][selectedTile.col];
                  const buildingType = BUILDINGS[building.era as keyof typeof BUILDINGS]?.find(b => b.id === building.type);
                  
                  if (!buildingType) return <p>Bilinmeyen bina tipi</p>;
                  
                  return (
                    <div className="space-y-4">
                      <div className="flex items-center">
                        <div className="w-12 h-12 mr-4 flex items-center justify-center bg-primary/10 rounded-lg text-2xl">
                          {building.type === 'campfire' && (
                            <div style={{
                              width: '40px',
                              height: '40px',
                              position: 'relative',
                              margin: 'auto',
                              transform: 'scale(0.8)'
                            }}>
                              {/* 3D Ateş - Odunlar */}
                              <div style={{
                                position: 'absolute',
                                width: '60%',
                                height: '20%',
                                bottom: '5%',
                                left: '20%',
                                backgroundColor: '#653000',
                                transform: 'rotateX(60deg) rotateZ(45deg)',
                                transformStyle: 'preserve-3d',
                                zIndex: 1
                              }}></div>
                              
                              <div style={{
                                position: 'absolute',
                                width: '60%',
                                height: '20%',
                                bottom: '5%',
                                left: '20%',
                                backgroundColor: '#4A2200',
                                transform: 'rotateX(60deg) rotateZ(-45deg)',
                                transformStyle: 'preserve-3d',
                                zIndex: 2
                              }}></div>
                              
                              {/* 3D Ateş - Alev */}
                              <div style={{
                                position: 'absolute',
                                width: '50%',
                                height: '50%',
                                bottom: '15%',
                                left: '25%',
                                backgroundColor: '#FF5722',
                                borderRadius: '50% 50% 10% 10%',
                                transform: 'rotateX(60deg) rotateZ(45deg) translateZ(5px)',
                                transformStyle: 'preserve-3d',
                                boxShadow: '0 0 10px #FF9800',
                                animation: 'flame-flicker 0.5s alternate infinite',
                                zIndex: 3
                              }}></div>
                              
                              {/* 3D Ateş - İç alev */}
                              <div style={{
                                position: 'absolute',
                                width: '30%',
                                height: '40%',
                                bottom: '20%',
                                left: '35%',
                                backgroundColor: '#FFEB3B',
                                borderRadius: '50% 50% 20% 20%',
                                transform: 'rotateX(60deg) rotateZ(45deg) translateZ(8px)',
                                transformStyle: 'preserve-3d',
                                boxShadow: '0 0 15px #FF9800',
                                animation: 'flame-flicker 0.3s alternate infinite',
                                zIndex: 4
                              }}></div>
                              
                              {/* Gölge */}
                              <div style={{
                                position: 'absolute',
                                width: '70%',
                                height: '15%',
                                bottom: '0',
                                left: '15%',
                                backgroundColor: 'rgba(0,0,0,0.25)',
                                borderRadius: '50%',
                                filter: 'blur(1px)',
                                zIndex: 0
                              }}></div>
                            </div>
                          )}
                          {building.type === 'campfire_new' && (
                            <div style={{
                              width: '40px',
                              height: '40px',
                              position: 'relative',
                              margin: 'auto',
                              transform: 'scale(0.8)'
                            }}>
                              {/* SVG texture kullanarak gelişmiş 3D görünüm */}
                              <div style={{
                                position: 'absolute',
                                width: '100%',
                                height: '100%',
                                backgroundImage: `url(${pixelCampfireTexture})`,
                                backgroundSize: 'cover',
                                transform: 'rotateX(60deg) rotateZ(45deg) translateZ(2px)',
                                transformStyle: 'preserve-3d',
                                borderRadius: '5%',
                                animation: 'fire-pulse 1.5s alternate infinite',
                                zIndex: 3
                              }}></div>
                              
                              {/* Işık efekti */}
                              <div style={{
                                position: 'absolute',
                                width: '120%',
                                height: '120%',
                                top: '-10%',
                                left: '-10%',
                                borderRadius: '50%',
                                background: 'radial-gradient(circle, rgba(255,193,7,0.2) 0%, transparent 70%)',
                                animation: 'light-pulse 2s alternate infinite',
                                zIndex: 2
                              }}></div>
                              
                              {/* Gölge */}
                              <div style={{
                                position: 'absolute',
                                width: '70%',
                                height: '15%',
                                bottom: '0',
                                left: '15%',
                                backgroundColor: 'rgba(0,0,0,0.3)',
                                borderRadius: '50%',
                                filter: 'blur(2px)',
                                transform: 'rotateX(60deg)',
                                zIndex: 0
                              }}></div>
                            </div>
                          )}
                          {building.type === 'hut' && '🏠'}
                          {building.type === 'totem' && '🗿'}
                          {building.type === 'house' && '🏡'}
                          {building.type === 'farm' && '🌾'}
                          {building.type === 'temple' && '🏛️'}
                          {building.type === 'workshop' && '🔨'}
                          {building.type === 'market' && '🛒'}
                          {building.type === 'castle' && '🏰'}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold">{buildingType.name}</h3>
                          <p className="text-sm text-muted-foreground">{buildingType.description}</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="bg-muted p-2 rounded-md">
                          <div className="text-muted-foreground">Seviye</div>
                          <div className="font-medium">{building.level}</div>
                        </div>
                        <div className="bg-muted p-2 rounded-md">
                          <div className="text-muted-foreground">Üretim</div>
                          <div className="font-medium">
                            {buildingType.baseProduction * building.level}
                            <span className="text-xs text-muted-foreground"> / gün</span>
                          </div>
                        </div>
                        <div className="bg-muted p-2 rounded-md">
                          <div className="text-muted-foreground">Çağ</div>
                          <div className="font-medium">{
                            building.era === 'primitive' ? 'İlkel Çağ' :
                            building.era === 'ancient' ? 'Antik Çağ' :
                            building.era === 'medieval' ? 'Orta Çağ' :
                            building.era
                          }</div>
                        </div>
                        {!readOnly && (
                          <div className="bg-muted p-2 rounded-md">
                            <div className="text-muted-foreground">Yükseltme Maliyeti</div>
                            <div className="font-medium flex items-center">
                              <Coins className="h-3.5 w-3.5 mr-1 text-amber-600" />
                              <span>{Math.round(buildingType.cost * building.level * 0.8)}</span>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {!readOnly && (
                        <Button 
                          className="w-full" 
                          onClick={handleUpgradeBuilding}
                          disabled={coins < Math.round(buildingType.cost * building.level * 0.8)}
                        >
                          Binayı Yükselt
                        </Button>
                      )}
                    </div>
                  );
                })()}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Mağazadan seçilen bina bilgisi */}
      {selectedBuilding && (
        <div className="fixed bottom-20 left-0 right-0 mx-auto w-64 bg-black bg-opacity-70 text-white p-3 rounded-md text-center z-30">
          <p className="font-bold">{selectedBuilding.name} seçildi</p>
          <p className="text-xs">Yerleştirmek için haritaya tıklayın</p>
          <Button 
            variant="ghost" 
            size="sm" 
            className="mt-2 text-white hover:text-red-300" 
            onClick={() => setSelectedBuilding(null)}
          >
            <X className="h-4 w-4 mr-1" /> İptal
          </Button>
        </div>
      )}
      
      {/* Mobil navigasyon */}
      <MobileNavigation />
    </div>
  );
}