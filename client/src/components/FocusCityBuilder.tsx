import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Building, Clock, Home } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

// Çağlar (Eras) tanımlaması
const ERAS = [
  { 
    id: "village", 
    name: "Kənd dövrü", 
    requiredXP: 0,
    background: "bg-gradient-to-b from-amber-100 to-amber-200",
    ground: "bg-gradient-to-b from-amber-700 to-amber-800"
  },
  { 
    id: "medieval", 
    name: "Orta əsrlər", 
    requiredXP: 200,
    background: "bg-gradient-to-b from-emerald-100 to-emerald-200",
    ground: "bg-gradient-to-b from-emerald-800 to-emerald-900"
  },
  { 
    id: "industrial", 
    name: "Sənaye", 
    requiredXP: 500,
    background: "bg-gradient-to-b from-gray-300 to-gray-400",
    ground: "bg-gradient-to-b from-gray-700 to-gray-800"
  },
  { 
    id: "modern", 
    name: "Müasir", 
    requiredXP: 1000,
    background: "bg-gradient-to-b from-blue-200 to-blue-300",
    ground: "bg-gradient-to-b from-blue-700 to-blue-800"
  },
  { 
    id: "futuristic", 
    name: "Futuristik", 
    requiredXP: 2000,
    background: "bg-gradient-to-b from-purple-200 to-purple-300",
    ground: "bg-gradient-to-b from-purple-800 to-purple-900"
  },
  { 
    id: "space", 
    name: "Kosmik", 
    requiredXP: 4000,
    background: "bg-gradient-to-b from-indigo-400 to-indigo-600",
    ground: "bg-gradient-to-b from-indigo-900 to-black"
  }
];

// Bina türleri ve özellikleri
const BUILDING_TYPES = {
  village: [
    { id: "hut", name: "Daxma", width: 1, height: 1, buildTime: 5, xpValue: 10, color: "bg-amber-600" },
    { id: "farm", name: "Ferma", width: 2, height: 1, buildTime: 10, xpValue: 20, color: "bg-green-700" },
    { id: "well", name: "Quyu", width: 1, height: 1, buildTime: 15, xpValue: 30, color: "bg-blue-500" }
  ],
  medieval: [
    { id: "house", name: "Ev", width: 1, height: 1, buildTime: 10, xpValue: 20, color: "bg-red-700" },
    { id: "tower", name: "Qala", width: 1, height: 2, buildTime: 20, xpValue: 40, color: "bg-gray-700" },
    { id: "market", name: "Bazar", width: 2, height: 1, buildTime: 15, xpValue: 30, color: "bg-yellow-600" }
  ],
  industrial: [
    { id: "factory", name: "Fabrik", width: 2, height: 2, buildTime: 20, xpValue: 50, color: "bg-gray-800" },
    { id: "warehouse", name: "Anbar", width: 2, height: 1, buildTime: 15, xpValue: 40, color: "bg-stone-700" },
    { id: "apartment", name: "Mənzil", width: 1, height: 2, buildTime: 25, xpValue: 60, color: "bg-red-500" }
  ],
  modern: [
    { id: "office", name: "Ofis", width: 1, height: 3, buildTime: 30, xpValue: 70, color: "bg-blue-600" },
    { id: "mall", name: "Ticarət mərkəzi", width: 3, height: 2, buildTime: 40, xpValue: 90, color: "bg-pink-600" },
    { id: "park", name: "Park", width: 2, height: 2, buildTime: 20, xpValue: 60, color: "bg-green-500" }
  ],
  futuristic: [
    { id: "tower", name: "Göydələn", width: 1, height: 4, buildTime: 50, xpValue: 100, color: "bg-indigo-600" },
    { id: "dome", name: "Günbəz", width: 2, height: 2, buildTime: 40, xpValue: 90, color: "bg-cyan-600" },
    { id: "lab", name: "Laboratoriya", width: 2, height: 1, buildTime: 30, xpValue: 80, color: "bg-purple-500" }
  ],
  space: [
    { id: "station", name: "Kosmik stansiya", width: 3, height: 3, buildTime: 60, xpValue: 150, color: "bg-indigo-800" },
    { id: "colony", name: "Koloniya", width: 2, height: 2, buildTime: 45, xpValue: 120, color: "bg-violet-700" },
    { id: "satellite", name: "Peyk", width: 1, height: 1, buildTime: 30, xpValue: 80, color: "bg-sky-500" }
  ]
};

// Her bir binanın görsel temsili için component
const BuildingComponent = ({ building, position }) => {
  const heightClass = `h-${building.height * 6}`;
  const widthClass = `w-${building.width * 6}`;

  return (
    <div 
      className={`absolute ${building.color} rounded-sm shadow-md`}
      style={{
        left: `${position.x * 6}px`,
        bottom: `${position.y * 6}px`,
        width: `${building.width * 24}px`,
        height: `${building.height * 24}px`,
        transition: 'all 0.3s ease'
      }}
    >
      <div className="absolute inset-0 flex items-center justify-center text-xs text-white font-bold opacity-0 hover:opacity-100 transition-opacity">
        {building.name}
      </div>
      
      {/* Pencereler için görsel detaylar */}
      {building.id === "tower" && (
        <div className="absolute top-1/4 w-full grid grid-cols-2 gap-1 p-1">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-yellow-200 h-1 w-1 rounded-sm"></div>
          ))}
        </div>
      )}
      
      {building.id === "house" && (
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-0 h-0 
                      border-l-8 border-r-8 border-b-8 
                      border-l-transparent border-r-transparent border-b-red-900"></div>
      )}
    </div>
  );
};

// Fokus City Builder ana komponenti
const FocusCityBuilder = ({ focusSessions, totalMinutes }) => {
  const [currentEra, setCurrentEra] = useState(ERAS[0]);
  const [xp, setXp] = useState(0);
  const [virtualMoney, setVirtualMoney] = useState(100);
  const [grid, setGrid] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [selectedBuildingType, setSelectedBuildingType] = useState(null);
  const [isBuilding, setIsBuilding] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [gridSize, setGridSize] = useState({ width: 12, height: 8 });
  const { toast } = useToast();

  // İlk yükleme
  useEffect(() => {
    // Mevcut XP ve seviyeyi hesapla
    const calculatedXP = totalMinutes * 10;
    setXp(calculatedXP);
    
    // Çağı (Era) belirle
    const era = ERAS.slice().reverse().find(era => calculatedXP >= era.requiredXP) || ERAS[0];
    setCurrentEra(era);
    
    // Grid oluştur (boş)
    initializeGrid();
    
    // Tamamlanan odaklanma süreleri kadar bina ekle (eski kayıtlar için)
    const existingBuildings = [];
    let availablePositions = getAvailablePositions();
    
    for (let i = 0; i < Math.min(focusSessions?.length || 0, 10); i++) {
      if (availablePositions.length === 0) break;
      
      const buildingTypeIndex = Math.floor(Math.random() * BUILDING_TYPES[era.id].length);
      const buildingType = BUILDING_TYPES[era.id][buildingTypeIndex];
      const positionIndex = Math.floor(Math.random() * availablePositions.length);
      const position = availablePositions[positionIndex];
      
      existingBuildings.push({
        id: `building-${i}`,
        type: buildingType,
        position: { x: position.x, y: position.y },
        completed: true
      });
      
      // Bu binanın kapladığı pozisyonları güncelle
      availablePositions = availablePositions.filter(pos => 
        pos.x < position.x || 
        pos.x >= position.x + buildingType.width || 
        pos.y < position.y || 
        pos.y >= position.y + buildingType.height
      );
    }
    
    setBuildings(existingBuildings);
    
    // Virtual para hesapla
    setVirtualMoney(calculatedXP * 2);
  }, [focusSessions, totalMinutes]);

  // Boş grid oluştur
  const initializeGrid = () => {
    const newGrid = [];
    // 300 piksellik bir alan için 15x20 grid (her hücre 20x20 piksel)
    const height = 15;
    const width = 20;
    
    setGridSize({ width, height });
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        newGrid.push({ x, y, occupied: false });
      }
    }
    setGrid(newGrid);
  };

  // Kullanılabilir pozisyonları bul
  const getAvailablePositions = () => {
    const occupiedCells = buildings.flatMap(building => {
      const cells = [];
      for (let y = building.position.y; y < building.position.y + building.type.height; y++) {
        for (let x = building.position.x; x < building.position.x + building.type.width; x++) {
          cells.push({ x, y });
        }
      }
      return cells;
    });

    return grid.filter(cell => 
      !occupiedCells.some(occupied => 
        occupied.x === cell.x && occupied.y === cell.y
      )
    );
  };

  // Yeni bina ekleme
  const startBuilding = (buildingType) => {
    if (isBuilding) return;
    
    if (virtualMoney < buildingType.xpValue) {
      toast({
        title: "Yeterli para yok",
        description: `Bu binayı inşa etmek için ${buildingType.xpValue - virtualMoney} daha para kazanmanız gerekiyor.`,
        variant: "destructive"
      });
      return;
    }
    
    setSelectedBuildingType(buildingType);
    
    // Kullanılabilir pozisyonları bul
    const availablePositions = getAvailablePositions();
    
    // Bina için yeterli alan var mı kontrol et
    const validPositions = availablePositions.filter(pos => {
      let canPlace = true;
      for (let y = pos.y; y < pos.y + buildingType.height && canPlace; y++) {
        for (let x = pos.x; x < pos.x + buildingType.width && canPlace; x++) {
          if (
            x >= gridSize.width || 
            y >= gridSize.height || 
            !availablePositions.some(cell => cell.x === x && cell.y === y)
          ) {
            canPlace = false;
          }
        }
      }
      return canPlace;
    });
    
    if (validPositions.length === 0) {
      toast({
        title: "Yer yok",
        description: "Bu boyuttaki bina için şehrinizde uygun yer kalmadı.",
        variant: "destructive"
      });
      return;
    }
    
    // Rastgele bir pozisyon seç
    const position = validPositions[Math.floor(Math.random() * validPositions.length)];
    
    // Binayı ekle (inşaat aşamasında)
    const newBuilding = {
      id: `building-${Date.now()}`,
      type: buildingType,
      position,
      completed: false
    };
    
    setBuildings([...buildings, newBuilding]);
    setTimeLeft(buildingType.buildTime * 60); // Saniye cinsinden
    setIsBuilding(true);
    setVirtualMoney(money => money - buildingType.xpValue);
    
    toast({
      title: "İnşaat başladı",
      description: `${buildingType.name} inşaatı ${buildingType.buildTime} dakika içinde tamamlanacak.`
    });
  };

  // İnşaat sayacı
  useEffect(() => {
    if (!isBuilding || timeLeft <= 0) return;
    
    const timer = setInterval(() => {
      setTimeLeft(time => {
        if (time <= 1) {
          clearInterval(timer);
          completeBuilding();
          return 0;
        }
        return time - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [isBuilding, timeLeft]);

  // Binayı tamamla
  const completeBuilding = () => {
    setBuildings(buildings.map(building => 
      !building.completed ? { ...building, completed: true } : building
    ));
    
    setIsBuilding(false);
    setSelectedBuildingType(null);
    
    // XP ekle
    const earnedXP = buildings.find(b => !b.completed)?.type.xpValue || 0;
    const newXP = xp + earnedXP;
    setXp(newXP);
    
    // Yeni çağa geçiş kontrolü
    const newEra = ERAS.slice().reverse().find(era => newXP >= era.requiredXP) || ERAS[0];
    if (newEra.id !== currentEra.id) {
      setCurrentEra(newEra);
      toast({
        title: "Yeni çağ!",
        description: `Tebrikler! ${newEra.name} çağına geçtiniz. Yeni binalar açıldı!`,
        variant: "default"
      });
    } else {
      toast({
        title: "Bina tamamlandı",
        description: `Yeni binanız inşa edildi ve ${earnedXP} XP kazandınız!`,
        variant: "default"
      });
    }
    
    // Sunucuya kaydet
    saveCityProgress();
  };

  // Odaklanma tamamlandığında
  const onFocusComplete = (minutes) => {
    // Yeni para ekle
    const earnedMoney = minutes * 5;
    setVirtualMoney(money => money + earnedMoney);
    
    toast({
      title: "Odaklanma tamamlandı",
      description: `${minutes} dakikalık odaklanma ile ${earnedMoney} para kazandınız.`,
      variant: "default"
    });
    
    // Yeni bina inşa et seçeneği göster
    if (!isBuilding) {
      toast({
        title: "Yeni bina inşa edebilirsiniz",
        description: "Şehrinize yeni bir bina eklemek için binalar listesinden seçim yapın.",
        variant: "default"
      });
    }
  };

  // İlerlemeyi sunucuya kaydet
  const saveCityProgress = async () => {
    try {
      await apiRequest("POST", "/api/focus-sessions/city", {
        userId: 1,
        xp,
        era: currentEra.id,
        buildings: buildings,
        virtualMoney
      });
    } catch (error) {
      console.error("Şehir ilerlemesi kaydedilemedi:", error);
    }
  };

  // Zaman formatı
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="w-full shadow-lg border-t-4 border-t-indigo-500">
      <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg md:text-xl font-bold">
            <Building className="inline-block mr-2 h-5 w-5 text-indigo-600" /> 
            Şəhəriniz - {currentEra.name}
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
          Her odaklanma seansı şehrinizi geliştirmenize yardımcı olur. Her çağda yeni binalar açılır.
        </CardDescription>
        
        {/* Çağ ilerlemesi */}
        <div className="mt-2">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>{currentEra.name}</span>
            {ERAS.indexOf(currentEra) < ERAS.length - 1 && (
              <span>{ERAS[ERAS.indexOf(currentEra) + 1].name}</span>
            )}
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
              style={{ 
                width: `${Math.min(100, ((xp - currentEra.requiredXP) / 
                  ((ERAS[ERAS.indexOf(currentEra) + 1]?.requiredXP || xp * 2) - 
                    currentEra.requiredXP)) * 100)}%`
              }}
            ></div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-4">
        <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
          {/* Sol kolon: Binalar listesi */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-medium mb-2">Kullanılabilir Binalar</h3>
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
              {BUILDING_TYPES[currentEra.id].map((building) => (
                <div 
                  key={building.id}
                  className={`p-2 border rounded-md cursor-pointer transition-all ${
                    virtualMoney >= building.xpValue 
                      ? 'hover:bg-indigo-50 hover:border-indigo-200' 
                      : 'opacity-50 cursor-not-allowed'
                  }`}
                  onClick={() => virtualMoney >= building.xpValue && startBuilding(building)}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{building.name}</span>
                    <span className="text-yellow-600 font-mono">{building.xpValue} 💰</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>{building.width}x{building.height} blok</span>
                    <span>{building.buildTime} dəq</span>
                  </div>
                  <div className="flex mt-2 gap-1">
                    <div className={`${building.color} w-5 h-5 rounded-sm`}></div>
                    <div className="flex-1 h-1 self-center bg-gray-200 rounded-full">
                      <div className="h-full bg-indigo-500 rounded-full" style={{width: `${(building.xpValue/100) * 100}%`}}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* İnşaat durumu */}
            {isBuilding && (
              <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md">
                <h4 className="font-medium flex items-center">
                  <Clock className="h-4 w-4 mr-2 text-amber-500" />
                  İnşaat Sürüyor
                </h4>
                <div className="mt-2">
                  <div className="text-xs text-gray-500 mb-1 flex justify-between">
                    <span>{selectedBuildingType?.name} inşa ediliyor</span>
                    <span>{formatTime(timeLeft)}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-amber-500 transition-all"
                      style={{ 
                        width: `${(1 - timeLeft / (selectedBuildingType?.buildTime * 60)) * 100}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Sağ kolon: Şehir görünümü */}
          <div className="lg:col-span-5">
            <div 
              className={`relative w-full h-[400px] rounded-lg overflow-hidden ${currentEra.background}`}
            >
              <div 
                className={`absolute bottom-0 left-0 right-0 h-24 ${currentEra.ground}`}
              ></div>
              
              {/* Binalar */}
              <div className="absolute inset-0">
                {buildings.map((building) => (
                  <BuildingComponent 
                    key={building.id} 
                    building={building.type} 
                    position={building.position}
                  />
                ))}
              </div>
              
              {/* İnşaat animasyonu */}
              {isBuilding && buildings.find(b => !b.completed) && (
                <div 
                  className="absolute w-8 h-12 animate-bounce"
                  style={{
                    left: `${buildings.find(b => !b.completed).position.x * 24 + 8}px`,
                    bottom: `${buildings.find(b => !b.completed).position.y * 24 + 40}px`,
                  }}
                >
                  <div className="h-8 w-1 mx-auto bg-yellow-500"></div>
                  <div className="h-4 w-8 bg-yellow-500 rounded-sm"></div>
                </div>
              )}
              
              {/* İstatistikler */}
              <div className="absolute top-2 right-2 bg-white/80 px-2 py-1 rounded text-xs font-medium">
                <Building className="inline-block h-3 w-3 mr-1" />
                {buildings.filter(b => b.completed).length} bina
              </div>
              
              {!buildings.length && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-white/80 p-4 rounded-lg text-center max-w-xs">
                    <Home className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                    <p className="text-gray-700">Odaklanma seanslarını tamamlayarak veya binaların listesinden seçim yaparak şehrinize binalar ekleyin.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FocusCityBuilder;