import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  sessionTime: number;
  isCompleted: boolean;
}

// Tarih çağları ve dönemler
const AGES = [
  {
    id: "ancient",
    name: "İlk Çağ",
    color: "#8B5A2B",
    periods: [
      { id: "stone", name: "Taş Devri", color: "#8B5A2B", groundColor: "#A0522D", skyColor: "#87CEEB" },
      { id: "copper", name: "Bakır Çağı", color: "#B87333", groundColor: "#CD853F", skyColor: "#87CEFA" },
      { id: "bronze", name: "Tunç Çağı", color: "#CD7F32", groundColor: "#DEB887", skyColor: "#6495ED" },
      { id: "iron", name: "Demir Çağı", color: "#708090", groundColor: "#D2B48C", skyColor: "#4682B4" },
      { id: "classic", name: "Klasik Dönem", color: "#FFD700", groundColor: "#F5DEB3", skyColor: "#1E90FF" }
    ]
  },
  {
    id: "medieval",
    name: "Orta Çağ",
    color: "#4B0082",
    periods: [
      { id: "early", name: "Erken Orta Çağ", color: "#483D8B", groundColor: "#8FBC8F", skyColor: "#4169E1" },
      { id: "high", name: "Yüksek Orta Çağ", color: "#6A5ACD", groundColor: "#3CB371", skyColor: "#0000CD" },
      { id: "late", name: "Geç Orta Çağ", color: "#7B68EE", groundColor: "#2E8B57", skyColor: "#000080" }
    ]
  },
  {
    id: "modern",
    name: "Yeni Çağ",
    color: "#008080",
    periods: [
      { id: "renaissance", name: "Rönesans", color: "#40E0D0", groundColor: "#66CDAA", skyColor: "#4682B4" },
      { id: "industrial", name: "Sanayi Devrimi", color: "#20B2AA", groundColor: "#2F4F4F", skyColor: "#708090" }
    ]
  }
];

// Grid boyutları ve ayarları
const GRID_SIZE = 33; // 33x33 = 1,089 kare (~1269 kareye yakın)
const TILE_SIZE = 24; // CSS piksel olarak kare boyutu
const PERSPECTIVE = 0.7; // İzometrik perspektif seviyesi

// İzometrik karo sistemi için koordinat hesaplayıcı
const calculateIsometricPosition = (row: number, col: number, height: number = 0) => {
  // İzometrik dönüşüm için formül
  const x = (col - row) * TILE_SIZE * 0.866; // Cos(30 degrees) = 0.866
  const y = (col + row) * TILE_SIZE * 0.5 - height * TILE_SIZE * 0.8; // Sin(30 degrees) = 0.5
  
  return { x, y };
};

// Aktif kare sayısına göre binaları yerleştir
const getBuildingForLevel = (level: number) => {
  if (level < 5) return null; // 5 kareden az ise bina yok
  
  if (level < 10) return { type: 'cave', name: 'Mağara', height: 1 };
  if (level < 20) return { type: 'hut', name: 'Kulübe', height: 1 };
  if (level < 35) return { type: 'tent', name: 'Çadır', height: 1 };
  if (level < 55) return { type: 'house', name: 'Ev', height: 2 };
  if (level < 80) return { type: 'workshop', name: 'Atölye', height: 2 };
  if (level < 120) return { type: 'temple', name: 'Tapınak', height: 3 };
  if (level < 180) return { type: 'palace', name: 'Saray', height: 4 };
  if (level < 250) return { type: 'tower', name: 'Kule', height: 5 };
  if (level < 350) return { type: 'castle', name: 'Kale', height: 6 };
  if (level < 500) return { type: 'city', name: 'Şehir', height: 8 };
  return { type: 'metropolis', name: 'Metropol', height: 10 };
};

// Farklı arazi yapıları için tipler
const TERRAIN_TYPES = [
  'plain', 'hill', 'mountain', 'water', 'forest',
  'desert', 'cave', 'swamp', 'grass', 'rock'
];

// Grid oluşturma fonksiyonu
const generateGrid = (size: number, activeCellCount: number) => {
  const grid = [];
  
  // Özel şekillerde dağlar, mağaralar vs. oluşturmak için rastgele değerler
  const mountainPeaks = [];
  const waterSources = [];
  const forestCenters = [];
  const caveMouths = [];
  
  // Rastgele doğal oluşumlar yerleştir
  for (let i = 0; i < 3; i++) {
    mountainPeaks.push({
      row: Math.floor(Math.random() * size * 0.8) + Math.floor(size * 0.1),
      col: Math.floor(Math.random() * size * 0.8) + Math.floor(size * 0.1),
      height: Math.floor(Math.random() * 5) + 3
    });
  }
  
  for (let i = 0; i < 2; i++) {
    waterSources.push({
      row: Math.floor(Math.random() * size * 0.8) + Math.floor(size * 0.1),
      col: Math.floor(Math.random() * size * 0.8) + Math.floor(size * 0.1),
      radius: Math.floor(Math.random() * 4) + 2
    });
  }
  
  for (let i = 0; i < 4; i++) {
    forestCenters.push({
      row: Math.floor(Math.random() * size * 0.8) + Math.floor(size * 0.1),
      col: Math.floor(Math.random() * size * 0.8) + Math.floor(size * 0.1),
      radius: Math.floor(Math.random() * 3) + 2
    });
  }
  
  for (let i = 0; i < 2; i++) {
    caveMouths.push({
      row: Math.floor(Math.random() * size * 0.8) + Math.floor(size * 0.1),
      col: Math.floor(Math.random() * size * 0.8) + Math.floor(size * 0.1)
    });
  }
  
  // Grid kareleri oluştur
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const index = row * size + col;
      
      // Arazi tipini belirle
      let terrainType = 'plain';
      let terrainHeight = 0;
      
      // Dağlar
      mountainPeaks.forEach(peak => {
        const distance = Math.sqrt(Math.pow(row - peak.row, 2) + Math.pow(col - peak.col, 2));
        if (distance < peak.height) {
          terrainType = 'mountain';
          terrainHeight = Math.max(terrainHeight, peak.height - distance);
        } else if (distance < peak.height + 2) {
          terrainType = 'hill';
          terrainHeight = Math.max(terrainHeight, (peak.height + 2 - distance) / 2);
        }
      });
      
      // Su kaynakları
      waterSources.forEach(source => {
        const distance = Math.sqrt(Math.pow(row - source.row, 2) + Math.pow(col - source.col, 2));
        if (distance < source.radius) {
          terrainType = 'water';
        } else if (distance < source.radius + 1 && terrainType !== 'mountain') {
          if (terrainType !== 'hill') terrainType = 'grass';
        }
      });
      
      // Ormanlar
      forestCenters.forEach(forest => {
        const distance = Math.sqrt(Math.pow(row - forest.row, 2) + Math.pow(col - forest.col, 2));
        if (distance < forest.radius && terrainType !== 'water' && terrainType !== 'mountain') {
          terrainType = 'forest';
        }
      });
      
      // Mağaralar
      caveMouths.forEach(cave => {
        if (row === cave.row && col === cave.col) {
          terrainType = 'cave';
        }
      });
      
      // Aktif kare sayısına göre binaları yerleştir
      const isActive = index < activeCellCount;
      const building = isActive ? getBuildingForLevel(activeCellCount) : null;
      
      // Grid karesini oluştur
      grid.push({
        row,
        col,
        index,
        active: isActive,
        terrainType,
        terrainHeight,
        building: isActive && index % 7 === 0 ? building : null
      });
    }
  }
  
  return grid;
};

const FocusCityBuilder: React.FC<Props> = ({ sessionTime, isCompleted }) => {
  const [currentAgeIndex, setCurrentAgeIndex] = useState(0);
  const [currentPeriodIndex, setCurrentPeriodIndex] = useState(0);
  const [grid, setGrid] = useState([]);
  const containerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [viewOffset, setViewOffset] = useState({ x: 0, y: 0 });
  const [hoveredCell, setHoveredCell] = useState(null);
  
  // Geçerli çağ ve dönem
  const currentAge = AGES[currentAgeIndex];
  const currentPeriod = currentAge.periods[currentPeriodIndex];
  
  // Odaklanma süresine bağlı olarak aktif kare sayısını ve gridi hesapla
  useEffect(() => {
    const activeCellCount = Math.min(
      GRID_SIZE * GRID_SIZE,
      Math.floor(sessionTime / 15) // Her 15 saniye için 1 kare
    );
    
    const newGrid = generateGrid(GRID_SIZE, activeCellCount);
    setGrid(newGrid);
  }, [sessionTime, currentPeriodIndex]);
  
  // Çağ/Dönem Değiştirme İşlevleri
  const nextPeriod = () => {
    if (currentPeriodIndex < currentAge.periods.length - 1) {
      setCurrentPeriodIndex(currentPeriodIndex + 1);
    } else if (currentAgeIndex < AGES.length - 1) {
      setCurrentAgeIndex(currentAgeIndex + 1);
      setCurrentPeriodIndex(0);
    }
  };
  
  const prevPeriod = () => {
    if (currentPeriodIndex > 0) {
      setCurrentPeriodIndex(currentPeriodIndex - 1);
    } else if (currentAgeIndex > 0) {
      setCurrentAgeIndex(currentAgeIndex - 1);
      setCurrentPeriodIndex(AGES[currentAgeIndex - 1].periods.length - 1);
    }
  };
  
  // Karolara tıklama ve hover işlevleri
  const handleCellClick = (cell) => {
    console.log(`Tıklanan hücre: Satır ${cell.row}, Sütun ${cell.col}, Arazi: ${cell.terrainType}`);
  };
  
  // Sürükleme İşlevleri
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };
  
  const handleMouseMove = (e) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;
    
    setViewOffset({
      x: viewOffset.x + deltaX,
      y: viewOffset.y + deltaY
    });
    
    setDragStart({ x: e.clientX, y: e.clientY });
  };
  
  const handleMouseUp = () => {
    setIsDragging(false);
  };
  
  // İzometrik karo renkleri ve stilleri
  const getTileStyle = (cell) => {
    const isometric = calculateIsometricPosition(cell.row, cell.col, cell.terrainHeight);
    
    // Her arazi tipi için farklı renkler
    const colors = {
      plain: { top: '#d6c4a5', left: '#c6b496', right: '#b6a486' },
      hill: { top: '#b5a589', left: '#a59579', right: '#958569' },
      mountain: { top: '#949484', left: '#848474', right: '#747464' },
      water: { top: '#64b0db', left: '#5ca0cc', right: '#5490bc' },
      forest: { top: '#618c5d', left: '#517c4d', right: '#416c3d' },
      desert: { top: '#dbd5a9', left: '#cbc599', right: '#bbb589' },
      cave: { top: '#604a38', left: '#503a28', right: '#402a18' },
      swamp: { top: '#556652', left: '#455642', right: '#354632' },
      grass: { top: '#7ABD6E', left: '#6AAD5E', right: '#5A9D4E' },
      rock: { top: '#808080', left: '#707070', right: '#606060' }
    };
    
    // Aktif hücreler için renk değişimi
    const tileColor = colors[cell.terrainType] || colors.plain;
    
    // Aktif hücreler için daha parlak renkler
    const getActiveColor = (color) => {
      if (!cell.active) return color;
      
      // Rengi HEX'ten RGB'ye dönüştür
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);
      
      // Rengi daha parlak yap
      const brighterR = Math.min(255, r + 30);
      const brighterG = Math.min(255, g + 30);
      const brighterB = Math.min(255, b + 30);
      
      return `rgb(${brighterR}, ${brighterG}, ${brighterB})`;
    };
    
    return {
      left: `calc(50% + ${isometric.x + viewOffset.x}px)`,
      top: `calc(50% + ${isometric.y + viewOffset.y}px)`,
      width: `${TILE_SIZE * 2}px`,
      height: `${TILE_SIZE}px`,
      transform: 'translate(-50%, -50%)',
      backgroundColor: getActiveColor(tileColor.top),
      cursor: 'pointer',
      position: 'absolute',
      zIndex: Math.floor(cell.row + cell.col),
      boxShadow: 'rgba(0, 0, 0, 0.2) 0px 2px 4px',
      transition: 'all 0.2s ease-in-out'
    };
  };
  
  // İzometrik binaları render et
  const renderBuilding = (cell) => {
    if (!cell.building) return null;
    
    const { building } = cell;
    const isometric = calculateIsometricPosition(cell.row, cell.col, cell.terrainHeight);
    
    // Bina yüksekliği
    const height = building.height * TILE_SIZE;
    
    // Bina stilleri
    const buildingColors = {
      cave: { wall: '#5D4037', roof: '#3E2723' },
      hut: { wall: '#8D6E63', roof: '#6D4C41' },
      tent: { wall: '#A1887F', roof: '#8D6E63' },
      house: { wall: '#BCAAA4', roof: '#A1887F' },
      workshop: { wall: '#6D4C41', roof: '#5D4037' },
      temple: { wall: '#FFD54F', roof: '#FFC107' },
      palace: { wall: '#FFECB3', roof: '#FFD54F' },
      tower: { wall: '#78909C', roof: '#546E7A' },
      castle: { wall: '#90A4AE', roof: '#78909C' },
      city: { wall: '#B0BEC5', roof: '#90A4AE' },
      metropolis: { wall: '#CFD8DC', roof: '#B0BEC5' }
    };
    
    const colors = buildingColors[building.type] || buildingColors.house;
    
    return (
      <div style={{
        position: 'absolute',
        left: `calc(50% + ${isometric.x + viewOffset.x}px)`,
        top: `calc(50% + ${isometric.y + viewOffset.y - height}px)`,
        width: `${TILE_SIZE * 2}px`,
        height: `${height}px`,
        transform: 'translate(-50%, 0)',
        backgroundColor: colors.wall,
        zIndex: Math.floor(cell.row + cell.col + 500),
        boxShadow: 'rgba(0, 0, 0, 0.3) 0px 2px 8px',
        clipPath: 'polygon(0% 20%, 50% 0%, 100% 20%, 100% 100%, 0% 100%)'
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '20%',
          backgroundColor: colors.roof,
          clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)'
        }}></div>
        
        {/* Pencereler */}
        {building.height > 1 && (
          <>
            <div style={{
              position: 'absolute',
              top: '40%',
              left: '20%',
              width: '15%',
              height: '15%',
              backgroundColor: '#FFD54F',
              opacity: 0.8
            }}></div>
            <div style={{
              position: 'absolute',
              top: '40%',
              right: '20%',
              width: '15%',
              height: '15%',
              backgroundColor: '#FFD54F',
              opacity: 0.8
            }}></div>
            {building.height > 2 && (
              <>
                <div style={{
                  position: 'absolute',
                  top: '65%',
                  left: '20%',
                  width: '15%',
                  height: '15%',
                  backgroundColor: '#FFD54F',
                  opacity: 0.8
                }}></div>
                <div style={{
                  position: 'absolute',
                  top: '65%',
                  right: '20%',
                  width: '15%',
                  height: '15%',
                  backgroundColor: '#FFD54F',
                  opacity: 0.8
                }}></div>
              </>
            )}
          </>
        )}
      </div>
    );
  };
  
  return (
    <Card className="mt-4 border-none shadow-none overflow-hidden">
      <CardContent className="p-0">
        <div className="flex flex-col space-y-2">
          {/* Çağ ve Dönem Seçicisi */}
          <div className="flex items-center justify-between px-4 py-2">
            <Button 
              size="sm" 
              variant="outline"
              onClick={prevPeriod}
              disabled={currentAgeIndex === 0 && currentPeriodIndex === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-1" /> Önceki Dönem
            </Button>
            
            <div className="text-center">
              <h2 className="text-xl font-bold">{currentAge.name} - {currentPeriod.name}</h2>
              <p className="text-sm text-muted-foreground">
                Tamamlanan Süre: {Math.floor(sessionTime / 60)} dakika {sessionTime % 60} saniye
              </p>
            </div>
            
            <Button 
              size="sm" 
              variant="outline"
              onClick={nextPeriod}
              disabled={
                currentAgeIndex === AGES.length - 1 && 
                currentPeriodIndex === AGES[currentAgeIndex].periods.length - 1
              }
            >
              Sonraki Dönem <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
          
          {/* İzometrik Grid Alanı */}
          <div
            ref={containerRef}
            className="relative rounded-lg overflow-hidden h-[min(calc(100vh-250px),600px)] cursor-grab"
            style={{
              backgroundColor: currentPeriod.skyColor,
              backgroundImage: 'linear-gradient(to bottom, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 100%)'
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {/* Gezintiye kaydırılabilir bir izometrik grid */}
            <div 
              className="absolute inset-0"
              style={{ 
                transform: isDragging ? 'scale(1.01)' : 'scale(1)',
                transition: 'transform 0.2s ease-out'
              }}
            >
              {/* Arazi karoları */}
              {grid.map((cell) => (
                <div
                  key={cell.index}
                  style={getTileStyle(cell)}
                  onClick={() => handleCellClick(cell)}
                  onMouseEnter={() => setHoveredCell(cell)}
                  onMouseLeave={() => setHoveredCell(null)}
                  className={`${cell.active ? 'border border-white/20' : ''}`}
                >
                  {/* Arazi özellikleri arka planda */}
                  {cell.terrainType === 'forest' && (
                    <div 
                      style={{
                        position: 'absolute',
                        top: '-100%',
                        left: '40%',
                        width: '20%',
                        height: '120%',
                        backgroundColor: '#2E7D32',
                        clipPath: 'polygon(50% 0%, 20% 100%, 80% 100%)'
                      }}
                    ></div>
                  )}
                  
                  {cell.terrainType === 'mountain' && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '-80%',
                        left: '25%',
                        width: '50%',
                        height: '100%',
                        backgroundColor: '#9E9E9E',
                        clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)'
                      }}
                    ></div>
                  )}
                  
                  {cell.terrainType === 'cave' && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '30%',
                        left: '30%',
                        width: '40%',
                        height: '40%',
                        backgroundColor: 'black',
                        borderRadius: '50%'
                      }}
                    ></div>
                  )}
                </div>
              ))}
              
              {/* Binaları render et */}
              {grid.filter(cell => cell.building).map((cell) => renderBuilding(cell))}
              
              {/* Tamamlandı göstergesi */}
              {isCompleted && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-black/30 backdrop-blur-sm p-4 rounded-md text-white text-xl font-bold animate-bounce">
                    Tamamlandı! 🎉
                  </div>
                </div>
              )}
            </div>
            
            {/* Bilgi kutusu - Öğeye hover yaptığında */}
            {hoveredCell && (
              <div
                className="absolute bg-black/70 text-white p-2 rounded-md text-sm"
                style={{
                  left: '10px',
                  bottom: '10px',
                  zIndex: 9999
                }}
              >
                <div>Satır: {hoveredCell.row}, Sütun: {hoveredCell.col}</div>
                <div>Arazi: {hoveredCell.terrainType.charAt(0).toUpperCase() + hoveredCell.terrainType.slice(1)}</div>
                {hoveredCell.building && (
                  <div>Bina: {hoveredCell.building.name}</div>
                )}
              </div>
            )}
            
            {/* Yardımcı bilgi */}
            <div className="absolute bottom-2 right-2 bg-black/50 text-white p-1 rounded text-xs">
              Sürükle: Haritada Gezin | Tıkla: Detaylar | {Math.floor(sessionTime / 60)} dk. süreyle ({Math.floor(sessionTime / 15)} hücre) inşa edildi
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FocusCityBuilder;
