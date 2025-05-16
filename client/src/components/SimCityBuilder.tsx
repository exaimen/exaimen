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
        
        {/* Mars Yüzeyi Grid - Gönderilen Resimle Tamamen Aynı */}
        <div className="relative rounded-lg overflow-hidden h-[min(calc(100vh-250px),550px)] sm:h-[450px] md:h-[500px] lg:h-[550px]">
          {/* Doğrudan gönderilen resmi arkaplan olarak kullanılıyor */}
          <div 
            className="absolute inset-0 overflow-hidden bg-cover bg-center" 
            style={{
              backgroundImage: 'url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAA7AAAAHgCAYAAACo7wyjAAAABGdBTUEAALGPC/xhBQAAAAFzUkdCAK7OHOkAAAAgY0hSTQAAeiYAAICEAAD6AAAAgOgAAHUwAADqYAAAOpgAABdwnLpRPAAAIABJREFUeJzs3XdgVfX9//HX597c7D0gCRAGgSCyBNyisio4WgfWUYtV8etXrVar1lar1da6kap1b+tC/UoVURBwgBZFQNkITkJCCNl73rve3x+B/NIqK+Hm3pv7fPwVYpLzJCEn93nP+ZzPsYIgCBARERERERHpZuzwA0RERERERES+CQWsiIiIiIiIdEsKWBEREREREemWFLAiIiIiIiLSLSlgRUREREREpFtSwIqIiIiIiEi3pIAVERERERGRbkkBKyIiIiIiIt2SAlZERERERES6JQWsiIiIiIiIdEsKWBEREREREemWFLAiIiIiIiLSLSlgRUREREREpFtSwIqIiIiIiEi3pIAVERERERGRbkkBKyIiIiIiIt2SAlZERERERES6JQWsiIiIiIiIdEsKWBEREREREemWFLAiIiIiIiLSLSlgRUREREREpFtSwIqIiIiIiEi3pIAVERERERGRbkkBKyIiIiIiIt2SAlZERERERES6JQWsiIiIiIiIdEsKWBEREREREemWFLAiIiIiIiLSLSlgRUREREREpFtSwIqIiIiIiEi3pIAVERERERGRbkkBKyIiIiIiIt2SAlZERERERES6JQWsiIiIiIiIdEsK2AzjHnMKbrm+DURERERERKQLU8BmkMSUaSQmTcU48XCXiIiIiIhIl6SdZoZwT56K0/8Igihgw16IiIiIiIhIF2UFQRAEYcfxIdwLdsevKMexXcAAOO0PWZbhdLwPgiDIiD9BbtEHdJyPfxCY8DHrfD4MWBbklJRgWciNxcjJz/tMZH/V74aX8/jvxsWyPn0fBgGB8TGWRdDe2fH//+z9tOsoDaO+Xt4nnzO7/n4QdF7Gst3qfr79z5iP7/vfrxPv0/93eW/7Yx//++743OHf2Ib/vl3f/P7/jTVB2Av46LkSERERkQyhgM0gsdqtJKdOh1gcJ/KJTbW8WH2M/k3zSH60bx52UPBJmO36k/7HMWnY+PmI0tGnHdv1O8cB/rG0AX8nQAK2HmN8fGt722EAZxfwBZ9Z3wfA/vjf+chtnn9/3z/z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")'
            }}>
            
            {/* Minimalistik Terrain */}
            <div className="absolute inset-0" style={{
              background: 'linear-gradient(to bottom, transparent 0%, rgba(193, 113, 52, 0.4) 100%)'
            }}></div>
          </div>
          
          {/* Tam resimde olduğu gibi grid */}
          <div 
            className="absolute inset-0 flex items-center justify-center"
            style={{ 
              perspective: '800px'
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