import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Building, Clock, Home, Trees, Factory, LandPlot, Castle, Landmark, MousePointer } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

// Çağlar ve gerekli XP
const ERAS = [
  { id: "village", name: "Kənd dövrü", requiredXP: 0, color: "amber" },
  { id: "medieval", name: "Orta əsrlər", requiredXP: 200, color: "emerald" },
  { id: "industrial", name: "Sənaye", requiredXP: 500, color: "slate" },
  { id: "modern", name: "Müasir", requiredXP: 1000, color: "blue" },
  { id: "futuristic", name: "Futuristik", requiredXP: 2000, color: "violet" },
  { id: "space", name: "Kosmik", requiredXP: 4000, color: "indigo" }
];

// Bina türleri
const BUILDINGS = {
  village: [
    { id: "hut", name: "Daxma", width: 1, height: 1, time: 5, cost: 10, xp: 15, icon: Home, color: "bg-amber-700" },
    { id: "farm", name: "Ferma", width: 2, height: 1, time: 10, cost: 25, xp: 30, icon: Trees, color: "bg-green-600" },
    { id: "well", name: "Quyu", width: 1, height: 1, time: 8, cost: 15, xp: 20, icon: LandPlot, color: "bg-blue-500" }
  ],
  medieval: [
    { id: "house", name: "Ev", width: 1, height: 1, time: 10, cost: 30, xp: 35, icon: Home, color: "bg-red-700" },
    { id: "tower", name: "Qala", width: 1, height: 2, time: 15, cost: 50, xp: 60, icon: Castle, color: "bg-stone-700" },
    { id: "market", name: "Bazar", width: 2, height: 1, time: 12, cost: 40, xp: 45, icon: LandPlot, color: "bg-amber-600" }
  ],
  industrial: [
    { id: "factory", name: "Fabrik", width: 2, height: 2, time: 20, cost: 60, xp: 75, icon: Factory, color: "bg-gray-700" },
    { id: "warehouse", name: "Anbar", width: 2, height: 1, time: 15, cost: 45, xp: 50, icon: LandPlot, color: "bg-stone-600" },
    { id: "apartment", name: "Mənzil", width: 1, height: 2, time: 18, cost: 55, xp: 65, icon: Landmark, color: "bg-red-600" }
  ],
  modern: [
    { id: "office", name: "Ofis", width: 1, height: 3, time: 25, cost: 80, xp: 90, icon: Landmark, color: "bg-blue-600" },
    { id: "mall", name: "Ticarət mərkəzi", width: 3, height: 2, time: 35, cost: 100, xp: 120, icon: LandPlot, color: "bg-pink-600" },
    { id: "park", name: "Park", width: 2, height: 2, time: 20, cost: 65, xp: 75, icon: Trees, color: "bg-green-500" }
  ],
  futuristic: [
    { id: "skyscraper", name: "Göydələn", width: 1, height: 4, time: 40, cost: 120, xp: 150, icon: Landmark, color: "bg-indigo-600" },
    { id: "dome", name: "Günbəz", width: 2, height: 2, time: 30, cost: 100, xp: 130, icon: Building, color: "bg-cyan-600" },
    { id: "lab", name: "Laboratoriya", width: 2, height: 1, time: 25, cost: 85, xp: 100, icon: Factory, color: "bg-purple-500" }
  ],
  space: [
    { id: "station", name: "Kosmik stansiya", width: 3, height: 3, time: 50, cost: 150, xp: 200, icon: Building, color: "bg-indigo-800" },
    { id: "colony", name: "Koloniya", width: 2, height: 2, time: 35, cost: 120, xp: 170, icon: Home, color: "bg-violet-700" },
    { id: "satellite", name: "Peyk", width: 1, height: 1, time: 20, cost: 70, xp: 90, icon: LandPlot, color: "bg-sky-500" }
  ]
};

interface Position {
  x: number;
  y: number;
}

interface GridCell {
  x: number;
  y: number;
  occupied: boolean;
  buildingId?: string;
}

interface BuildingType {
  id: string;
  name: string;
  width: number;
  height: number;
  time: number;
  cost: number;
  xp: number;
  icon: React.ComponentType<any>;
  color: string;
}

interface CityBuilding {
  id: string;
  type: BuildingType;
  position: Position;
  placementTime: Date;
  completed: boolean;
  constructionEndTime?: Date;
}

interface SimCityBuilderProps {
  focusSessions: any[];
  totalMinutes: number;
}

const SimCityBuilder: React.FC<SimCityBuilderProps> = ({ focusSessions, totalMinutes }) => {
  // Durum değişkenleri
  const [currentEra, setCurrentEra] = useState(ERAS[0]);
  const [gridSize, setGridSize] = useState({ width: 20, height: 15 }); // Toplam 300 kare olacak şekilde ayarlandı
  const [grid, setGrid] = useState<GridCell[]>([]);
  const [buildings, setBuildings] = useState<CityBuilding[]>([]);
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingType | null>(null);
  const [isPlacingBuilding, setIsPlacingBuilding] = useState(false);
  const [hoveredCell, setHoveredCell] = useState<Position | null>(null);
  const [canPlaceAtCurrentPosition, setCanPlaceAtCurrentPosition] = useState(false);
  const [xp, setXp] = useState(0);
  const [virtualMoney, setVirtualMoney] = useState(100);
  const [constructionInProgress, setConstructionInProgress] = useState(false);
  const [constructionTimeLeft, setConstructionTimeLeft] = useState(0);
  const [hoveredBuilding, setHoveredBuilding] = useState<CityBuilding | null>(null);
  
  const { toast } = useToast();
  const gridRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Grid oluşturma
  useEffect(() => {
    initializeGrid();
    
    // Başlangıç XP ve para hesaplama
    const earnedXp = (totalMinutes || 0) * 5;
    setXp(earnedXp);
    setVirtualMoney(earnedXp * 2);
    
    // Çağ belirleme
    const era = getEraForXP(earnedXp);
    setCurrentEra(era);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [totalMinutes]);

  // Grid oluşturma fonksiyonu
  const initializeGrid = () => {
    const cells: GridCell[] = [];
    for (let y = 0; y < gridSize.height; y++) {
      for (let x = 0; x < gridSize.width; x++) {
        cells.push({ x, y, occupied: false });
      }
    }
    setGrid(cells);
  };

  // XP'ye göre çağ belirleme
  const getEraForXP = (experience: number) => {
    return [...ERAS].reverse().find(era => experience >= era.requiredXP) || ERAS[0];
  };

  // Bina seçimi
  const selectBuilding = (building: BuildingType) => {
    if (constructionInProgress) {
      toast({
        title: "İnşaat devam ediyor",
        description: "Şu anda başka bir inşaat sürmekte. Lütfen önce onu tamamlayın.",
        variant: "destructive"
      });
      return;
    }
    
    if (virtualMoney < building.cost) {
      toast({
        title: "Yetersiz para",
        description: `Bu bina için yeterli paranız yok. ${building.cost - virtualMoney} daha paraya ihtiyacınız var.`,
        variant: "destructive"
      });
      return;
    }
    
    setSelectedBuilding(building);
    setIsPlacingBuilding(true);
    
    toast({
      title: "Bina yerleştirme modu",
      description: "Binayı yerleştirmek istediğiniz yere tıklayın.",
    });
  };

  // Hücre üzerine gelme (hover) olayı
  const handleCellHover = (x: number, y: number) => {
    if (!isPlacingBuilding || !selectedBuilding) return;
    
    setHoveredCell({ x, y });
    const canPlace = checkIfBuildingCanBePlaced(selectedBuilding, { x, y });
    setCanPlaceAtCurrentPosition(canPlace);
  };

  // Hücre dışına çıkma olayı
  const handleCellLeave = () => {
    setHoveredCell(null);
  };

  // Bina üzerine gelme
  const handleBuildingHover = (building: CityBuilding) => {
    setHoveredBuilding(building);
  };

  // Bina dışına çıkma
  const handleBuildingLeave = () => {
    setHoveredBuilding(null);
  };

  // Bina yerleştirmek için tıklama
  const handleCellClick = (x: number, y: number) => {
    if (!isPlacingBuilding || !selectedBuilding) return;
    
    if (!checkIfBuildingCanBePlaced(selectedBuilding, { x, y })) {
      toast({
        title: "Buraya yerleştirilemez",
        description: "Bu alan inşaat için uygun değil veya başka bir bina ile çakışıyor.",
        variant: "destructive"
      });
      return;
    }
    
    // Binayı yerleştir
    placeBuilding(selectedBuilding, { x, y });
    
    setIsPlacingBuilding(false);
    setSelectedBuilding(null);
    setHoveredCell(null);
  };

  // Binanın yerleştirilebilirliğini kontrol etme
  const checkIfBuildingCanBePlaced = (building: BuildingType, position: Position): boolean => {
    // Grid dışına taşmayı kontrol et
    if (position.x + building.width > gridSize.width || 
        position.y + building.height > gridSize.height) {
      return false;
    }
    
    // Diğer binalar ile çakışmayı kontrol et
    for (let y = position.y; y < position.y + building.height; y++) {
      for (let x = position.x; x < position.x + building.width; x++) {
        const cell = grid.find(c => c.x === x && c.y === y);
        if (cell && cell.occupied) {
          return false;
        }
      }
    }
    
    return true;
  };

  // Binayı yerleştirme
  const placeBuilding = (building: BuildingType, position: Position) => {
    // Para ve grid güncelleme
    setVirtualMoney(prev => prev - building.cost);
    
    // Gridi güncelle
    const newGrid = [...grid];
    for (let y = position.y; y < position.y + building.height; y++) {
      for (let x = position.x; x < position.x + building.width; x++) {
        const cellIndex = newGrid.findIndex(c => c.x === x && c.y === y);
        if (cellIndex !== -1) {
          newGrid[cellIndex].occupied = true;
        }
      }
    }
    setGrid(newGrid);
    
    // Yeni binayı ekle
    const buildingId = `building-${Date.now()}`;
    const now = new Date();
    const newBuilding: CityBuilding = {
      id: buildingId,
      type: building,
      position,
      placementTime: now,
      completed: false,
      constructionEndTime: new Date(now.getTime() + building.time * 60 * 1000) // dakika cinsinden süre
    };
    
    setBuildings(prev => [...prev, newBuilding]);
    
    // İnşaat başlat
    startConstruction(building.time);
    
    toast({
      title: "İnşaat başladı",
      description: `${building.name} inşaatı başladı ve ${building.time} dakika içinde tamamlanacak.`,
    });
  };

  // İnşaat sayacını başlatma
  const startConstruction = (minutes: number) => {
    setConstructionInProgress(true);
    setConstructionTimeLeft(minutes * 60); // saniye cinsinden
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    timerRef.current = setInterval(() => {
      setConstructionTimeLeft(prev => {
        if (prev <= 1) {
          completeConstruction();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // İnşaatı tamamlama
  const completeConstruction = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    const incompleteBuilding = buildings.find(b => !b.completed);
    if (!incompleteBuilding) return;
    
    // Binayı tamamla
    setBuildings(buildings.map(building => 
      building.id === incompleteBuilding.id ? { ...building, completed: true } : building
    ));
    
    // XP ekle
    const earnedXp = incompleteBuilding.type.xp;
    const newXp = xp + earnedXp;
    setXp(newXp);
    
    // Çağ kontrolü
    const newEra = getEraForXP(newXp);
    if (newEra.id !== currentEra.id) {
      setCurrentEra(newEra);
      toast({
        title: "Yeni Çağ!",
        description: `Tebrikler! ${newEra.name} çağına geçtiniz. Yeni binalar açıldı!`,
      });
    } else {
      toast({
        title: "Bina tamamlandı",
        description: `${incompleteBuilding.type.name} inşaatı tamamlandı ve ${earnedXp} XP kazandınız!`,
      });
    }
    
    setConstructionInProgress(false);
    
    // Sunucuya kaydet
    saveCityProgress();
  };

  // İlerlemeleri sunucuya kaydetme
  const saveCityProgress = async () => {
    try {
      await apiRequest("POST", "/api/focus-sessions/city", {
        userId: 1, // Varsayılan kullanıcı
        xp,
        era: currentEra.id,
        buildings: buildings.map(b => ({
          id: b.id,
          typeId: b.type.id,
          position: b.position,
          completed: b.completed
        })),
        virtualMoney
      });
    } catch (error) {
      console.error("Şehir ilerlemesi kaydedilemedi:", error);
    }
  };

  // Zaman formatlama
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Tarih farkını formatla
  const formatTimeDifference = (now: Date, past: Date) => {
    const diffInMinutes = Math.floor((now.getTime() - past.getTime()) / (60 * 1000));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes} dakika`;
    } else if (diffInMinutes < 24 * 60) {
      return `${Math.floor(diffInMinutes / 60)} saat`;
    } else {
      return `${Math.floor(diffInMinutes / (24 * 60))} gün`;
    }
  };

  // Çağ ilerlemesi yüzdesi
  const getEraProgressPercentage = () => {
    const currentEraIndex = ERAS.findIndex(era => era.id === currentEra.id);
    const nextEra = ERAS[currentEraIndex + 1];
    
    if (!nextEra) return 100; // Son çağdaysa %100
    
    const currentEraXP = currentEra.requiredXP;
    const nextEraXP = nextEra.requiredXP;
    const progress = ((xp - currentEraXP) / (nextEraXP - currentEraXP)) * 100;
    
    return Math.min(100, Math.max(0, progress));
  };

  // Grid hücresi render
  const renderGridCell = (x: number, y: number) => {
    const isHovered = hoveredCell && hoveredCell.x === x && hoveredCell.y === y;
    const cell = grid.find(c => c.x === x && c.y === y);
    
    // Hücre üzerinde eğer bina yerleştirme modu aktif ve bu hücre hovered ise
    // ve eğer seçili bina varsa, binanın kapladığı hücreleri göster
    let isPartOfHoveredBuilding = false;
    let canPlaceHere = true;
    
    if (isPlacingBuilding && selectedBuilding && hoveredCell) {
      if (x >= hoveredCell.x && x < hoveredCell.x + selectedBuilding.width &&
          y >= hoveredCell.y && y < hoveredCell.y + selectedBuilding.height) {
        isPartOfHoveredBuilding = true;
        
        // Bu hücreye yerleştirilebilir mi?
        if (cell && cell.occupied) {
          canPlaceHere = false;
        }
        
        // Grid dışına taşıyor mu?
        if (hoveredCell.x + selectedBuilding.width > gridSize.width ||
            hoveredCell.y + selectedBuilding.height > gridSize.height) {
          canPlaceHere = false;
        }
      }
    }

    // Her hücre için benzersiz ve belirleyici bir ID
    const cellId = `cell-${x}-${y}`;
    
    // Tam olarak resimdeki gibi hücre boyutları
    const cellSize = 32; // Resimdeki gibi büyük ve net hücre boyutu 
    const cellSpacing = 33; // Birbirine yakın kareler, resimle tamamen aynı

    return (
      <div
        key={cellId}
        id={cellId}
        data-x={x}
        data-y={y}
        data-occupied={cell?.occupied ? 'true' : 'false'}
        className={`border transition-colors ${
          cell?.occupied ? 'bg-transparent' : ''
        } ${
          isPartOfHoveredBuilding 
            ? canPlaceHere 
              ? 'bg-green-500/40 border-green-600'
              : 'bg-red-500/40 border-red-600'
            : 'border-amber-900'
        } hover:bg-amber-700/30`}
        style={{
          width: `${cellSize}px`,
          height: `${cellSize}px`,
          position: 'absolute',
          left: `${x * cellSpacing}px`,
          top: `${y * cellSpacing}px`,
          borderWidth: '1px',
          boxShadow: isPartOfHoveredBuilding ? '0 0 5px rgba(0, 0, 0, 0.3)' : 'none',
          transform: `translateZ(${cell?.occupied ? 5 : 0}px)`, // 3D efekti
          zIndex: cell?.occupied ? 10 : 1,
        }}
        onMouseEnter={() => handleCellHover(x, y)}
        onMouseLeave={handleCellLeave}
        onClick={() => handleCellClick(x, y)}
      />
    );
  };

  // Grid render - Profesyonel Responsive tasarım
  const renderGrid = () => {
    const cells = [];
    
    // 20x15 = 300 kare (tam istediğiniz gibi)
    const gridWidth = 20;
    const gridHeight = 15;
    
    // Gridi oluştur
    for (let y = 0; y < gridHeight; y++) {
      for (let x = 0; x < gridWidth; x++) {
        cells.push(renderGridCell(x, y));
      }
    }
    
    return (
      <div className="select-none relative flex items-center justify-center" style={{ 
        width: '100%', 
        height: '100%',
        maxWidth: '700px',
        maxHeight: '500px',
        margin: '0 auto',
        overflow: 'visible' // Kaydırma çubuklarını kaldır
      }}>
        {cells}
      </div>
    );
  };

  // Binaları render et - Responsive 3D tasarım
  const renderBuildings = () => {
    // Responsive hücre boyutlarını kullan
    const cellSpacing = 30; // Hücre aralığı (grid cell ile aynı olmalı)
    
    return buildings.map(building => {
      // İnşaat tamamlanmadıysa animasyon göster
      const isConstructing = !building.completed;
      
      return (
        <div
          key={building.id}
          className={`absolute transition-all duration-300 ${building.type.color} ${
            isConstructing ? 'opacity-60' : ''
          }`}
          style={{
            left: `${building.position.x * cellSpacing}px`,
            top: `${building.position.y * cellSpacing}px`,
            width: `${building.type.width * cellSpacing}px`,
            height: `${building.type.height * cellSpacing}px`,
            zIndex: 20,
            boxShadow: '0 5px 15px rgba(0,0,0,0.3)',
            transform: 'translateZ(10px)',
            borderRadius: '2px'
          }}
          onMouseEnter={() => handleBuildingHover(building)}
          onMouseLeave={handleBuildingLeave}
        >
          {/* Bina içeriği */}
          <div className="w-full h-full flex items-center justify-center">
            {!isConstructing && (
              <building.type.icon className="h-4 w-4 text-white" />
            )}
          </div>
          
          {/* İnşaat animasyonu */}
          {isConstructing && (
            <>
              <div className="absolute inset-0 bg-grid-pattern bg-opacity-30"></div>
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
                <div className="w-1 h-6 bg-yellow-500 animate-bounce"></div>
                <div className="w-4 h-2 bg-yellow-500 mx-auto -mt-2"></div>
              </div>
            </>
          )}
        </div>
      );
    });
  };

  return (
    <Card className="w-full shadow-lg border-t-4 border-t-indigo-500">
      <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg md:text-xl font-bold">
            <Building className="inline-block mr-2 h-5 w-5 text-indigo-600" /> 
            {currentEra.name}
          </CardTitle>
          <div className="flex gap-2 text-sm">
            <span className="px-2 py-1 bg-yellow-100 rounded-full flex items-center">
              <span className="font-mono font-bold text-yellow-800">{virtualMoney}</span>
              <span className="ml-1 text-yellow-600">💰</span>
            </span>
            <span className="px-2 py-1 bg-blue-100 rounded-full flex items-center">
              <span className="font-mono font-bold text-blue-800">{xp}</span>
              <span className="ml-1 text-blue-600">✨</span>
            </span>
          </div>
        </div>
        <CardDescription>
          {ERAS.indexOf(currentEra) < ERAS.length - 1 && (
            <>Sonraki çağa geçmek için gereken XP: <span className="font-semibold">{ERAS[ERAS.indexOf(currentEra) + 1].requiredXP - xp}</span></>
          )}
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
              style={{ width: `${getEraProgressPercentage()}%` }}
            ></div>
          </div>
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-4">
        {/* Üst Bölüm: Bina seçimi */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-medium text-sm">İnşa Edilebilir Binalar</h3>
            {ERAS.indexOf(currentEra) < ERAS.length - 1 && (
              <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">
                Sonraki çağ: {ERAS[ERAS.indexOf(currentEra) + 1].requiredXP - xp} XP gerekli
              </span>
            )}
          </div>
          
          <div className="flex gap-2 overflow-x-auto py-2 pb-3">
            {BUILDINGS[currentEra.id].map(building => (
              <div 
                key={building.id}
                className={`flex-shrink-0 p-2 border rounded-md cursor-pointer transition-all w-28 ${
                  virtualMoney >= building.cost && !constructionInProgress
                    ? 'hover:bg-indigo-50 hover:border-indigo-200 hover:shadow-md' 
                    : 'opacity-50 cursor-not-allowed'
                } ${selectedBuilding?.id === building.id ? 'bg-indigo-50 border-indigo-300 shadow-md' : 'bg-white'}`}
                onClick={() => selectBuilding(building)}
              >
                <div className="flex flex-col items-center mb-1">
                  <div className={`w-10 h-10 ${building.color} rounded-md flex items-center justify-center mb-1`}>
                    <building.icon className="h-5 w-5 text-white" />
                  </div>
                  <span className="font-medium text-sm text-center">{building.name}</span>
                </div>
                <div className="text-xs text-gray-600 flex justify-between">
                  <span className="flex items-center">{building.cost}<span className="text-yellow-600 ml-0.5">💰</span></span>
                  <span className="flex items-center">+{building.xp}<span className="text-blue-500 ml-0.5">✨</span></span>
                </div>
                <div className="text-xs text-gray-500 mt-0.5 text-center">
                  {building.time} dəq | {building.width}x{building.height}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Mars Yüzeyi Benzeri İzometrik Grid - Gönderilen Resme Göre */}
        <div className="relative rounded-lg overflow-hidden h-[min(calc(100vh-250px),550px)] sm:h-[450px] md:h-[500px] lg:h-[550px]">
          {/* Tam Olarak Resimde Olduğu Gibi Mars Yüzeyi */}
          <div className="absolute inset-0 overflow-hidden" style={{
            background: '#d1813d' // Tam olarak resimdeki renk
          }}>
            {/* Ufuk Çizgisi Dağları - Resimde Olduğu Gibi */}
            <div className="absolute top-0 left-0 right-0 h-[15%]" style={{
              background: 'linear-gradient(to bottom, #e8a66b, transparent)',
              opacity: 0.9
            }}>
              {/* İnce Uzak Dağlar - Basit ve Resme Benzer */}
              <div className="absolute bottom-0 left-0 right-0 h-full" style={{
                background: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 1200 60\' preserveAspectRatio=\'none\'%3E%3Cpath d=\'M0,60 L0,40 L20,43 L40,38 L60,42 L80,36 L100,40 L120,35 L140,39 L160,33 L180,38 L200,35 L220,40 L240,36 L260,42 L280,38 L300,41 L320,37 L340,40 L360,36 L380,39 L400,35 L420,40 L440,38 L460,41 L480,36 L500,39 L520,37 L540,42 L560,38 L580,36 L600,40 L620,37 L640,42 L660,38 L680,35 L700,39 L720,36 L740,41 L760,38 L780,43 L800,39 L820,35 L840,38 L860,42 L880,39 L900,36 L920,39 L940,42 L960,37 L980,40 L1000,35 L1020,38 L1040,41 L1060,37 L1080,39 L1100,35 L1120,40 L1140,37 L1160,41 L1180,38 L1200,43 L1200,60 Z\' fill=\'%23c06a2f\' /%3E%3C/svg%3E") repeat-x center bottom',
                backgroundSize: '100% 100%'
              }}></div>
            </div>
            
            {/* Resimdeki Küçük Kayalıklar - Minimal ve Uyumlu */}
            <div className="absolute inset-0" style={{
              backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'800\' height=\'600\' viewBox=\'0 0 800 600\'%3E%3Cpath d=\'M50,500 C55,495 58,490 60,495 C65,505 61,510 65,515 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3Cpath d=\'M150,450 C155,445 158,440 160,445 C165,455 161,460 165,465 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3Cpath d=\'M250,510 C255,505 258,500 260,505 C265,515 261,520 265,525 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3Cpath d=\'M350,460 C355,455 358,450 360,455 C365,465 361,470 365,475 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3Cpath d=\'M450,480 C455,475 458,470 460,475 C465,485 461,490 465,495 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3Cpath d=\'M550,520 C555,515 558,510 560,515 C565,525 561,530 565,535 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3Cpath d=\'M650,470 C655,465 658,460 660,465 C665,475 661,480 665,485 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3Cpath d=\'M750,490 C755,485 758,480 760,485 C765,495 761,500 765,505 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3Cpath d=\'M100,550 C105,545 108,540 110,545 C115,555 111,560 115,565 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3Cpath d=\'M200,530 C205,525 208,520 210,525 C215,535 211,540 215,545 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3Cpath d=\'M300,560 C305,555 308,550 310,555 C315,565 311,570 315,575 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3Cpath d=\'M400,540 C405,535 408,530 410,535 C415,545 411,550 415,555 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3Cpath d=\'M500,570 C505,565 508,560 510,565 C515,575 511,580 515,585 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3Cpath d=\'M600,520 C605,515 608,510 610,515 C615,525 611,530 615,535 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3Cpath d=\'M700,550 C705,545 708,540 710,545 C715,555 711,560 715,565 Z\' fill=\'%23c06a2f\' opacity=\'0.3\'/%3E%3C/svg%3E")',
              backgroundSize: 'cover',
              opacity: 0.5
            }}></div>
            
            {/* Tozlu Yüzey Dokusu */}
            <div className="absolute inset-0" style={{ 
              backgroundImage: `radial-gradient(circle at 50% 50%, #d1813d 0%, #c2753c 70%, #b86a35 100%)`,
              opacity: 0.8
            }}></div>
          </div>
          
          {/* Mars Yüzeyi İzometrik Grid */}
          <div 
            className="absolute inset-0 overflow-hidden"
            style={{ 
              perspective: '1500px',
              transformStyle: 'preserve-3d'
            }}
          >
            {/* Resimde olduğu gibi düz grid */}
            <div 
              ref={gridRef}
              className="absolute inset-0 flex items-center justify-center"
              style={{ 
                transform: 'perspective(1500px) rotateX(45deg) translateY(50px)',
                transformOrigin: 'center center',
                transformStyle: 'preserve-3d',
                padding: '20px'
              }}
            >
              {renderGrid()}
              {renderBuildings()}
            </div>
          </div>
          
          {/* Durum bilgisi */}
          {isPlacingBuilding && (
            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-white px-3 py-1 rounded-full shadow-md text-sm">
              <span className="text-indigo-600 font-medium flex items-center">
                <MousePointer className="h-4 w-4 mr-1 text-indigo-500" />
                {selectedBuilding?.name} yerleştiriliyor - İstediğiniz hücreye tıklayın
              </span>
            </div>
          )}
          
          {constructionInProgress && (
            <div className="absolute top-2 right-2 bg-amber-100 px-2 py-1 rounded text-xs font-medium">
              <Clock className="inline-block h-3 w-3 mr-1 text-amber-600" />
              {buildings.find(b => !b.completed)?.type.name} inşa ediliyor: {formatTime(constructionTimeLeft)}
            </div>
          )}
        </div>
        
        <div className="text-xs text-gray-500 text-center mt-2">
          {isPlacingBuilding 
            ? 'Binayı yerleştirmek için grid üzerinde bir yere tıklayın' 
            : 'Yeni bir bina eklemek için yukarıdaki listeden bir bina seçin'}
        </div>
      </CardContent>
    </Card>
  );
};

export default SimCityBuilder;