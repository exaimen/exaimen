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
    
    // Profesyonel grid hücre boyutları
    const cellSize = 25; // Daha kompakt hücre boyutu
    const cellSpacing = 27; // Hücreler arası mesafe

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
            : 'border-amber-800'
        } hover:bg-yellow-500/20`}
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
    
    // Grid boyutunu artırabilirsiniz - 300+ kare için
    const gridWidth = 25; // daha fazla kare için genişlik: 25 x 15 = 375 kare
    const gridHeight = 15;
    
    // Gridi oluştur
    for (let y = 0; y < gridHeight; y++) {
      for (let x = 0; x < gridWidth; x++) {
        cells.push(renderGridCell(x, y));
      }
    }
    
    return (
      <div className="select-none relative" style={{ 
        width: '100%', 
        height: '100%',
        maxWidth: '1000px', // Daha büyük grid için
        maxHeight: '750px',
        margin: '0 auto',
        overflow: 'auto'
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
        
        {/* Şehir 3D Görünüm - Profesyonel Responsive */}
        <div className="relative rounded-lg overflow-hidden h-[min(calc(100vh-250px),550px)] sm:h-[450px] md:h-[500px] lg:h-[550px]">
          {/* Fotogerçekçi Gökyüzü ve Arka Plan */}
          <div className="absolute inset-0 bg-gradient-to-b from-sky-700 via-blue-400 to-blue-200 overflow-hidden">
            {/* Güneş - Gerçekçi */}
            <div className="absolute top-[6%] right-[15%] w-[9%] h-[9%] min-w-10 min-h-10 rounded-full" 
              style={{ 
                background: 'radial-gradient(circle, rgba(255,236,173,1) 0%, rgba(255,195,77,1) 40%, rgba(240,135,34,0) 70%)',
                boxShadow: '0 0 50px rgba(255, 195, 77, 0.8)'
              }}>
            </div>
            
            {/* Gerçekçi Bulutlar - SVG */}
            <div className="absolute top-[7%] w-full h-[30%]" style={{
              background: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'700\' height=\'200\' viewBox=\'0 0 700 200\' preserveAspectRatio=\'none\'%3E%3Cpath d=\'M100,100 C120,70 150,90 170,80 C200,65 220,90 240,85 C280,75 300,110 330,100 C350,95 370,80 400,90 C440,105 460,75 480,85 C520,100 540,80 580,90\' stroke=\'%23ffffff\' stroke-width=\'30\' fill=\'%23ffffff\' opacity=\'0.8\' /%3E%3Cpath d=\'M50,130 C70,100 100,120 120,110 C150,95 170,120 190,115 C230,105 250,140 280,130 C300,125 320,110 350,120 C390,135 410,105 430,115 C470,130 490,110 530,120\' stroke=\'%23ffffff\' stroke-width=\'30\' fill=\'%23ffffff\' opacity=\'0.6\' /%3E%3C/svg%3E") repeat-x 0 0',
              backgroundSize: 'cover',
              opacity: 0.9
            }}></div>
            
            {/* Gerçekçi Dağ Manzarası - SVG */}
            <div className="absolute bottom-[30%] left-0 right-0 h-[40%]">
              {/* Uzak Dağlar */}
              <div className="absolute bottom-0 left-0 right-0 h-full" style={{
                background: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'1000\' height=\'300\' viewBox=\'0 0 1000 300\' preserveAspectRatio=\'none\'%3E%3Cpath d=\'M0,300 L0,180 L80,220 L150,150 L200,190 L250,120 L300,180 L380,110 L450,190 L480,140 L520,170 L580,100 L650,180 L700,120 L780,200 L830,150 L900,220 L970,140 L1000,190 L1000,300 Z\' fill=\'%23404040\' /%3E%3Cpath d=\'M0,300 L0,200 L50,240 L100,180 L150,220 L200,150 L250,210 L320,140 L400,220 L450,160 L520,210 L580,130 L620,190 L680,140 L750,220 L800,170 L850,240 L920,160 L1000,210 L1000,300 Z\' fill=\'%23505050\' /%3E%3Cpath d=\'M0,300 L0,220 L40,250 L80,200 L130,240 L180,190 L220,230 L280,180 L320,240 L380,190 L450,240 L500,190 L550,230 L600,180 L660,240 L720,190 L780,250 L840,200 L900,250 L970,190 L1000,230 L1000,300 Z\' fill=\'%23606060\' /%3E%3C/svg%3E") no-repeat center bottom',
                backgroundSize: 'cover'
              }}></div>
            </div>
          </div>
          
          {/* Profesyonel 3D izometrik toprak zemin */}
          <div 
            className="absolute bottom-0 left-0 right-0 h-[70%] overflow-hidden"
            style={{ 
              background: 'linear-gradient(to bottom, #bf6e3a, #8a3413)',
              boxShadow: 'inset 0 20px 60px rgba(0,0,0,0.4)',
              perspectiveOrigin: 'center bottom',
              perspective: '1500px'
            }}
          >
            {/* Gerçekçi Kuru Otlar */}
            <div className="absolute top-0 left-0 right-0 h-[15%]" style={{ 
              background: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'800\' height=\'100\' viewBox=\'0 0 800 100\' preserveAspectRatio=\'none\'%3E%3Cpath d=\'M10,0 C10,40 5,70 15,100 M30,0 C25,30 35,60 30,100 M50,0 C45,40 55,70 45,100 M70,0 C80,30 65,60 75,100 M90,0 C85,40 95,70 85,100 M110,0 C115,30 105,60 115,100 M130,0 C125,40 135,70 125,100 M150,0 C160,30 145,60 155,100 M170,0 C165,40 175,70 165,100 M190,0 C195,30 185,60 195,100 M210,0 C205,40 215,70 205,100 M230,0 C240,30 225,60 235,100 M250,0 C245,40 255,70 245,100 M270,0 C275,30 265,60 275,100 M290,0 C285,40 295,70 285,100 M310,0 C320,30 305,60 315,100 M330,0 C325,40 335,70 325,100 M350,0 C355,30 345,60 355,100 M370,0 C365,40 375,70 365,100 M390,0 C400,30 385,60 395,100 M410,0 C405,40 415,70 405,100 M430,0 C435,30 425,60 435,100 M450,0 C445,40 455,70 445,100 M470,0 C480,30 465,60 475,100 M490,0 C485,40 495,70 485,100 M510,0 C515,30 505,60 515,100 M530,0 C525,40 535,70 525,100 M550,0 C560,30 545,60 555,100 M570,0 C565,40 575,70 565,100 M590,0 C595,30 585,60 595,100 M610,0 C605,40 615,70 605,100 M630,0 C640,30 625,60 635,100 M650,0 C645,40 655,70 645,100 M670,0 C675,30 665,60 675,100 M690,0 C685,40 695,70 685,100 M710,0 C720,30 705,60 715,100 M730,0 C725,40 735,70 725,100 M750,0 C755,30 745,60 755,100 M770,0 C765,40 775,70 765,100 M790,0 C800,30 785,60 795,100\' stroke=\'%23ad6e42\' stroke-width=\'1\' fill=\'none\' stroke-opacity=\'0.8\'/%3E%3Cpath d=\'M0,100 L800,100 L800,75 C750,80 700,70 650,75 C600,80 550,70 500,75 C450,80 400,70 350,75 C300,80 250,70 200,75 C150,80 100,70 50,75 C25,77 0,74 0,76 Z\' fill=\'%238a3f17\' fill-opacity=\'0.6\'/%3E%3C/svg%3E") repeat-x bottom left',
              backgroundSize: 'cover',
              opacity: 0.9
            }}></div>
            
            {/* Izgara grid - Profesyonel İzometrik 3D görünüm */}
            <div 
              ref={gridRef}
              className="relative w-full h-full"
              style={{ 
                transform: 'perspective(2000px) rotateX(55deg) rotateZ(-10deg)',
                transformOrigin: 'center bottom',
                transformStyle: 'preserve-3d'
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