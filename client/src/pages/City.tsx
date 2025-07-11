import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWebSocket } from '@/context/WebSocketContext';
import { useAppContext } from '@/context/AppContext';
import { ArrowLeft, Coins } from 'lucide-react';
import { useLocation } from 'wouter';

// Era tanımlamaları - 6 çağ sistemi
const ERAS = [
  { id: 'primitive', name: 'İlkel Çağ', minXP: 0, maxXP: 100, bg: 'from-amber-800 to-yellow-700' },
  { id: 'ancient', name: 'Antik Çağ', minXP: 100, maxXP: 500, bg: 'from-stone-600 to-gray-500' },
  { id: 'medieval', name: 'Orta Çağ', minXP: 500, maxXP: 1500, bg: 'from-green-700 to-emerald-600' },
  { id: 'industrial', name: 'Sanayi Çağı', minXP: 1500, maxXP: 4000, bg: 'from-gray-600 to-slate-700' },
  { id: 'modern', name: 'Modern Çağ', minXP: 4000, maxXP: 10000, bg: 'from-blue-600 to-cyan-500' },
  { id: 'galactic', name: 'Galaktik Çağ', minXP: 10000, maxXP: Infinity, bg: 'from-purple-800 to-indigo-900' }
];

// Bina türleri - Çağlara görə
const BUILDINGS = {
  primitive: [
    { id: 'campfire', name: 'Ateş', cost: 10, description: 'İlkel ateş yapısı', sprite: '🔥' },
    { id: 'hut', name: 'Kulübe', cost: 25, description: 'Basit barınak', sprite: '🏠' },
    { id: 'totem', name: 'Totem', cost: 15, description: 'Ruhani totem', sprite: '🗿' }
  ],
  ancient: [
    { id: 'temple', name: 'Tapınak', cost: 100, description: 'Antik tapınak', sprite: '🏛️' },
    { id: 'pyramid', name: 'Piramit', cost: 200, description: 'Büyük piramit', sprite: '🔺' },
    { id: 'colosseum', name: 'Kolezyum', cost: 150, description: 'Gladyatör arenası', sprite: '🏟️' }
  ],
  medieval: [
    { id: 'castle', name: 'Kale', cost: 300, description: 'Ortaçağ kalesi', sprite: '🏰' },
    { id: 'church', name: 'Kilise', cost: 150, description: 'Gotik kilise', sprite: '⛪' },
    { id: 'windmill', name: 'Dəyirman', cost: 120, description: 'Küləkli dəyirman', sprite: '🌾' }
  ],
  industrial: [
    { id: 'factory', name: 'Fabrik', cost: 500, description: 'Buxar fabriki', sprite: '🏭' },
    { id: 'train', name: 'Dəmiryol', cost: 400, description: 'Dəmir yolu', sprite: '🚂' },
    { id: 'bridge', name: 'Körpü', cost: 300, description: 'Dəmir körpü', sprite: '🌉' }
  ],
  modern: [
    { id: 'skyscraper', name: 'Göydələn', cost: 800, description: 'Modern bina', sprite: '🏢' },
    { id: 'hospital', name: 'Xəstəxana', cost: 600, description: 'Müasir hospital', sprite: '🏥' },
    { id: 'school', name: 'Məktəb', cost: 500, description: 'Təhsil mərkəzi', sprite: '🏫' }
  ],
  galactic: [
    { id: 'spaceship', name: 'Kosmik gəmi', cost: 1500, description: 'UFO bazası', sprite: '🛸' },
    { id: 'satellite', name: 'Peyk', cost: 1200, description: 'Kosmik peyk', sprite: '📡' },
    { id: 'portal', name: 'Portal', cost: 2000, description: 'Ulduzlararası portal', sprite: '🌌' }
  ]
};

// Təbii maneələr - silmə qiyməti ilə
const NATURAL_OBSTACLES = [
  { type: 'tree', sprite: '🌳', name: 'Ağac', removeCost: 30 },
  { type: 'forest', sprite: '🌲', name: 'Meşə', removeCost: 150 },
  { type: 'mountain', sprite: '🏔️', name: 'Dağ', removeCost: 100 },
  { type: 'rock', sprite: '🗿', name: 'Qaya', removeCost: 50 },
  { type: 'water', sprite: '💧', name: 'Göl', removeCost: 60 }
];

// Grid sistemi konfiqurasiyası
const GRID_SIZE = 20; // 20x20 grid
const TILE_SIZE = 60; // Hər tile 60px
// Viewport ölçüləri dinamik olaraq hesablanacaq

export default function City() {
  const [, navigate] = useLocation();
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [scrollX, setScrollX] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showShop, setShowShop] = useState(false);
  
  // Şəhər səhifəsinə giriş logu
  useEffect(() => {
    console.log('🏙️ CITY PAGE ACCESSED - Şəhər səhifəsinə giriş edildi');
    console.log('📍 Current location: /city');
    console.log('⚡ City component mounted successfully');
  }, []);
  const [currentXP, setCurrentXP] = useState(50); // İlkel çağdan başla
  const [removingObstacle, setRemovingObstacle] = useState(null);
  const [placingBuilding, setPlacingBuilding] = useState(null);
  
  const viewportRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { sendMessage } = useWebSocket();

  // Context-dən user bilgilərini al
  const { currentUser } = useAppContext();
  
  // Şəhər verilərini yüklə
  const { data: cityResponse, isLoading, error } = useQuery({
    queryKey: ['/api/city', currentUser?.id],
    queryFn: async () => {
      console.log('🔄 CITY DATA FETCH - Şəhər verileri API sorğusu başladı');
      console.log('👤 Current User ID:', currentUser?.id);
      const response = await fetch(`/api/city?userId=${currentUser?.id}`);
      if (!response.ok) {
        console.error('❌ CITY DATA ERROR - API xətası:', response.status);
        throw new Error('Şəhər məlumatları alınamadı');
      }
      const data = await response.json();
      console.log('✅ CITY DATA SUCCESS - Şəhər verileri uğurla alındı');
      console.log('📊 Grid Data:', data.grid ? 'Mövcud' : 'Yox');
      return data;
    },
    enabled: !!currentUser?.id
  });

  // Grid data işlə
  const gridData = cityResponse?.grid || [];
  const flatGrid = Array.isArray(gridData[0]) ? gridData.flat() : Array(GRID_SIZE * GRID_SIZE).fill(null);

  // Random təbii maneələr yaradır - cluster şəklində
  const generateNaturalObstacles = () => {
    const obstacles = [];
    const totalTiles = GRID_SIZE * GRID_SIZE;
    const targetObstacles = 40; // Tam olaraq 40 maneə
    const clusterCount = 8; // 8 cluster, hər cluster ~5 maneə
    
    // Mərkəz 4x4 sahəni təyin et (grid mərkəzi)
    const centerStart = Math.floor(GRID_SIZE / 2) - 2;
    const centerEnd = centerStart + 4;
    
    // İlk olaraq su göl sahəsini təyin et - ayrı mərhələ
    let waterPlaced = false;
    
    // Su üçün uyğun yer tap - 3x4 sahə (3 sıra, 4 sütun)
    for (let attempt = 0; attempt < 50 && !waterPlaced; attempt++) {
      const waterStartRow = Math.floor(Math.random() * (GRID_SIZE - 3));
      const waterStartCol = Math.floor(Math.random() * (GRID_SIZE - 4));
      
      // Mərkəz 4x4 sahə ilə üst-üstə düşməsini yoxla
      let canPlaceWater = true;
      for (let checkRow = waterStartRow; checkRow < waterStartRow + 3; checkRow++) {
        for (let checkCol = waterStartCol; checkCol < waterStartCol + 4; checkCol++) {
          if (checkRow >= centerStart && checkRow < centerEnd && 
              checkCol >= centerStart && checkCol < centerEnd) {
            canPlaceWater = false;
            break;
          }
        }
        if (!canPlaceWater) break;
      }
      
      if (canPlaceWater) {
        // Su sahəsini yerləşdir
        for (let waterRow = 0; waterRow < 3; waterRow++) {
          for (let waterCol = 0; waterCol < 4; waterCol++) {
            const row = waterStartRow + waterRow;
            const col = waterStartCol + waterCol;
            const index = row * GRID_SIZE + col;
            obstacles[index] = { 
              ...NATURAL_OBSTACLES.find(obs => obs.type === 'water'),
              waterPosition: { row: waterRow, col: waterCol }
            };
          }
        }
        waterPlaced = true;
      }
    }
    
    // İndi digər maneələri yerləşdir
    for (let i = 0; i < clusterCount - 1; i++) {
      let centerRow, centerCol;
      
      // Mərkəz 4x4 sahədən və su sahəsindən uzaq yer seç
      do {
        centerRow = Math.floor(Math.random() * GRID_SIZE);
        centerCol = Math.floor(Math.random() * GRID_SIZE);
      } while ((centerRow >= centerStart && centerRow < centerEnd && 
               centerCol >= centerStart && centerCol < centerEnd) ||
               obstacles[centerRow * GRID_SIZE + centerCol]); // Su sahəsindən uzaq
      // Normal maneələr - su və digər elementlər
      const clusterSize = Math.floor(Math.random() * 3) + 3;
      
      for (let j = 0; j < clusterSize; j++) {
        const offsetRow = Math.floor(Math.random() * 3) - 1;
        const offsetCol = Math.floor(Math.random() * 3) - 1;
        const row = Math.max(0, Math.min(GRID_SIZE - 1, centerRow + offsetRow));
        const col = Math.max(0, Math.min(GRID_SIZE - 1, centerCol + offsetCol));
        
        // Mərkəz 4x4 sahəni və mövcud maneələri yoxla
        if ((row >= centerStart && row < centerEnd && 
            col >= centerStart && col < centerEnd) ||
            obstacles[row * GRID_SIZE + col]) {
          continue;
        }
        
        const index = row * GRID_SIZE + col;
        
        // Su hariç digər maneələr - meşə daxil
        const nonWaterObstacles = NATURAL_OBSTACLES.filter(obs => obs.type !== 'water');
        const randomObstacle = nonWaterObstacles[Math.floor(Math.random() * nonWaterObstacles.length)];
        
        // Meşə üçün 4x4 alan yoxla - gerçəkçi orman
        if (randomObstacle.type === 'forest') {
          let canPlaceForest = true;
          for (let fRow = 0; fRow < 4; fRow++) {
            for (let fCol = 0; fCol < 4; fCol++) {
              const forestRow = row + fRow;
              const forestCol = col + fCol;
              if (forestRow >= GRID_SIZE || forestCol >= GRID_SIZE || 
                  obstacles[forestRow * GRID_SIZE + forestCol]) {
                canPlaceForest = false;
                break;
              }
            }
            if (!canPlaceForest) break;
          }
          
          if (canPlaceForest) {
            // 4x4 böyük orman sahəsini yerləşdir
            for (let fRow = 0; fRow < 4; fRow++) {
              for (let fCol = 0; fCol < 4; fCol++) {
                const forestIndex = (row + fRow) * GRID_SIZE + (col + fCol);
                obstacles[forestIndex] = { 
                  ...randomObstacle,
                  forestPosition: { row: fRow, col: fCol }
                };
              }
            }
          }
        } else {
          obstacles[index] = randomObstacle;
        }
      }
    }
    
    return obstacles;
  };

  const [naturalObstacles] = useState(() => generateNaturalObstacles());

  // Scroll handler - Mouse
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - scrollX, y: e.clientY - scrollY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const newScrollX = e.clientX - dragStart.x;
    const newScrollY = e.clientY - dragStart.y;
    
    // Dynamic viewport size və düzgün scroll boundaries
    const viewportWidth = viewportRef.current?.clientWidth || 800;
    const viewportHeight = viewportRef.current?.clientHeight || 600;
    const maxScrollX = Math.max(0, (GRID_SIZE * TILE_SIZE) - viewportWidth);
    const maxScrollY = Math.max(0, (GRID_SIZE * TILE_SIZE) - viewportHeight);
    
    setScrollX(Math.max(-maxScrollX, Math.min(0, newScrollX)));
    setScrollY(Math.max(-maxScrollY, Math.min(0, newScrollY)));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({ x: touch.clientX - scrollX, y: touch.clientY - scrollY });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    
    const touch = e.touches[0];
    const newScrollX = touch.clientX - dragStart.x;
    const newScrollY = touch.clientY - dragStart.y;
    
    // Dynamic viewport size və düzgün scroll boundaries  
    const viewportWidth = viewportRef.current?.clientWidth || 800;
    const viewportHeight = viewportRef.current?.clientHeight || 600;
    const maxScrollX = Math.max(0, (GRID_SIZE * TILE_SIZE) - viewportWidth);
    const maxScrollY = Math.max(0, (GRID_SIZE * TILE_SIZE) - viewportHeight);
    
    setScrollX(Math.max(-maxScrollX, Math.min(0, newScrollX)));
    setScrollY(Math.max(-maxScrollY, Math.min(0, newScrollY)));
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Tile tıklama - bina yerleştirme və ya maneə silmə
  const handleTileClick = (index: number, event: React.MouseEvent) => {
    const obstacle = naturalObstacles[index];
    
    // Əgər maneə varsa və Ctrl basılıbsa, silməyə çalış
    if (obstacle && event.ctrlKey) {
      handleRemoveObstacle(index, obstacle);
      return;
    }
    
    // Təbii maneə varsa, bina qurula bilməz
    if (obstacle) {
      alert(`Bu yerdə ${obstacle.name} var - bina qurula bilməz! Ctrl+Click ilə silin (${obstacle.removeCost} XP)`);
      return;
    }
    
    if (selectedBuilding) {
      if (currentXP >= selectedBuilding.cost) {
        setPlacingBuilding(index);
        
        // Animasiya üçün gözləyiş
        setTimeout(() => {
          console.log(`Bina yerleştirildi: ${selectedBuilding.name} at index ${index}`);
          setCurrentXP(prev => prev - selectedBuilding.cost);
          
          // Grid-ə bina əlavə et (flatGrid dəyişkənini dəyişdirmək lazımdır)
          flatGrid[index] = selectedBuilding;
          
          setPlacingBuilding(null);
          // TODO: API çağırısı burada olacaq
        }, 800);
      } else {
        alert(`Bu bina üçün ${selectedBuilding.cost} XP lazımdır!`);
      }
    }
  };

  // Mevcut çağı hesabla
  const getCurrentEra = () => {
    return ERAS.find(era => currentXP >= era.minXP && currentXP < era.maxXP) || ERAS[0];
  };

  const currentEra = getCurrentEra();
  const availableBuildings = BUILDINGS[currentEra.id as keyof typeof BUILDINGS] || [];

  // İlerleme çubuğu hesaplama
  const getProgressPercentage = () => {
    const era = currentEra;
    const progress = ((currentXP - era.minXP) / (era.maxXP - era.minXP)) * 100;
    return Math.min(progress, 100);
  };

  // 2D Sprite render - su üçün xüsusi dizayn
  const renderSprite = (item: any) => {
    if (!item) return null;
    
    // Su elementi üçün vahid 3x4 göl görüntüsü - CSS gradient ilə
    if (item.type === 'water' && item.waterPosition) {
      // 3x4 göl (3 sıra, 4 sütun) - üst sol küncü (0,0) olaraq hesabla
      const isTopLeft = item.waterPosition.row === 0 && item.waterPosition.col === 0;
      
      if (isTopLeft) {
        // Yalnız üst sol küncdə tam göl göstər
        return (
          <div 
            className="absolute z-10 pointer-events-none"
            style={{
              top: 0,
              left: 0,
              width: '240px', // 4 tile × 60px
              height: '180px', // 3 tile × 60px
              background: 'radial-gradient(circle at 30% 30%, rgba(0,160,255,0.4), rgba(0,160,255,0.6))',
              borderRadius: '50% 40% 50% 60% / 60% 40% 60% 50%',
              boxShadow: 'inset 0 0 10px rgba(255,255,255,0.5), 0 0 15px rgba(0,0,255,0.2)'
            }}
          />
        );
      } else {
        // Digər su tile-ları şəffaf - göl üstündə
        return null;
      }
    }
    
    // Dağ elementi üçün SVG dizayn
    if (item.type === 'mountain') {
      return (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg width="50" height="50" viewBox="0 0 50 50" className="drop-shadow-lg">
            {/* Dağ zirvələri */}
            <path d="M10 40 L20 15 L30 25 L40 10 L45 40 Z" fill="#8B7355" />
            <path d="M10 40 L18 18 L25 28 L35 12 L45 40 Z" fill="#A0846D" />
            {/* Qar zirvələri */}
            <path d="M18 18 L22 10 L26 18 Z" fill="#FFFFFF" />
            <path d="M33 12 L38 5 L43 12 Z" fill="#FFFFFF" />
            {/* Kölgə */}
            <ellipse cx="25" cy="45" rx="8" ry="3" fill="rgba(0,0,0,0.2)" />
          </svg>
        </div>
      );
    }
    
    // Qaya elementi üçün SVG dizayn  
    if (item.type === 'rock') {
      return (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg width="46" height="46" viewBox="0 0 46 46" className="drop-shadow-md">
            {/* Qaya forması */}
            <path d="M8 35 L12 20 L20 18 L28 22 L35 15 L38 25 L32 35 Z" fill="#696969" />
            <path d="M10 33 L14 22 L22 20 L30 24 L33 18 L36 28 L30 33 Z" fill="#808080" />
            {/* Tekstura xətləri */}
            <line x1="15" y1="25" x2="18" y2="30" stroke="#555" strokeWidth="1" />
            <line x1="25" y1="22" x2="28" y2="28" stroke="#555" strokeWidth="1" />
            {/* Kölgə */}
            <ellipse cx="23" cy="42" rx="7" ry="2" fill="rgba(0,0,0,0.3)" />
          </svg>
        </div>
      );
    }
    
    // 🌲 Tək ağac dizaynı - sizin yeni kodunuzla
    if (item.type === 'tree') {
      return (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="tree" />
        </div>
      );
    }
    
    // 🌳 Böyük Orman - 4x4 sahə, şəkildəki kimi çoxlu ağac bulud
    if (item.type === 'forest') {
      // Yalnız sol üst tile-da (0,0 position) tam orman render et
      const forestPosition = item.forestPosition || { row: 0, col: 0 };
      if (forestPosition.row === 0 && forestPosition.col === 0) {
        return (
          <div className="absolute inset-0">
            <div className="forest" style={{ 
              width: '240px', // 4 tile × 60px
              height: '240px' // 4 tile × 60px  
            }} />
          </div>
        );
      } else {
        // Digər forest tile-ları şəffaf
        return null;
      }
    }
    
    return (
      <div className="w-full h-full flex items-center justify-center text-2xl">
        {item.sprite}
      </div>
    );
  };

  // Maneə silmə funksiyası
  const handleRemoveObstacle = async (index: number, obstacle: any) => {
    if (currentXP < obstacle.removeCost) {
      alert(`Bu maneəni silmək üçün ${obstacle.removeCost} XP lazımdır!`);
      return;
    }
    
    setRemovingObstacle(index);
    
    // Animasiya üçün gözləyiş
    setTimeout(() => {
      naturalObstacles[index] = null;
      setCurrentXP(prev => prev - obstacle.removeCost);
      setRemovingObstacle(null);
    }, 500);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-green-100">
        <div className="flex flex-col items-center">
          <div className="animate-spin h-12 w-12 border-4 border-green-600 border-t-transparent rounded-full"></div>
          <p className="mt-4 text-lg text-green-800">Şəhər yüklənir...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-red-100">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle className="text-red-600">Xəta!</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Şəhər məlumatları yüklənərkən xəta baş verdi.</p>
            <Button 
              className="mt-4" 
              onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/city'] })}
            >
              Yenidən cəhd et
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={`h-screen bg-gradient-to-b ${currentEra.bg} flex flex-col`}>
      {/* Header - Kiçik UI sağ üst köşədə */}
      <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-start">
        <Button 
          variant="outline" 
          onClick={() => {
            console.log('🏠 ANA SƏHİFƏYƏ DÖNÜŞ - Ana səhifəyə dönülür');
            navigate('/');
          }}
          className="bg-white/80 backdrop-blur-sm"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Ana Səhifə
        </Button>
        
        {/* Sağ üst kiçik UI */}
        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-2 space-y-1">
          <div className="text-xs font-bold text-white text-center">
            {currentEra.name}
          </div>
          
          <div className="flex items-center space-x-2 text-xs">
            <Coins className="w-3 h-3 text-yellow-400" />
            <span className="text-white font-medium">{Math.floor(currentXP)}</span>
            
            <div className="w-12 bg-gray-700 rounded-full h-1">
              <div 
                className="bg-gradient-to-r from-yellow-400 to-yellow-600 h-1 rounded-full transition-all duration-500"
                style={{ 
                  width: `${Math.min(100, (currentXP - currentEra.minXP) / (currentEra.maxXP - currentEra.minXP) * 100)}%` 
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Ana oyun sahəsi */}
        <div className="flex-1 relative overflow-hidden">
          {/* Scroll edilə bilən viewport */}
          <div
            ref={viewportRef}
            className="w-full h-full cursor-grab active:cursor-grabbing select-none"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ touchAction: 'none' }}
          >
            {/* Grid container */}
            <div
              className="relative"
              style={{
                width: GRID_SIZE * TILE_SIZE,
                height: GRID_SIZE * TILE_SIZE,
                transform: `translate(${scrollX}px, ${scrollY}px)`,
                transition: isDragging ? 'none' : 'transform 0.1s ease'
              }}
            >
              {/* Grid tiles */}
              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
                const row = Math.floor(index / GRID_SIZE);
                const col = index % GRID_SIZE;
                const building = flatGrid[index];
                const obstacle = naturalObstacles[index];
                
                return (
                  <div
                    key={index}
                    className={`absolute city-terrain-tile cursor-pointer
                      ${selectedBuilding && !obstacle ? 'hover:ring-2 hover:ring-blue-400' : ''}
                      ${removingObstacle === index ? 'animate-pulse bg-red-500/80' : ''}
                      ${obstacle ? 'bg-amber-600/50' : ''}
                    `}
                    style={{
                      left: col * TILE_SIZE,
                      top: row * TILE_SIZE,
                      width: TILE_SIZE,
                      height: TILE_SIZE
                    }}
                    onClick={(e) => handleTileClick(index, e)}
                  >
                    {/* Təbii maneə */}
                    {obstacle && renderSprite(obstacle)}
                    
                    {/* Bina */}
                    {building && renderSprite(building)}
                    
                    {/* Silmə animasiyası */}
                    {removingObstacle === index && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-4xl animate-bounce">💥</div>
                      </div>
                    )}
                    
                    {/* Bina yerləşdirmə animasiyası */}
                    {placingBuilding === index && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-4xl animate-pulse">
                          {selectedBuilding?.sprite || '🏗️'}
                        </div>
                        <div className="absolute inset-0 bg-green-400/50 animate-ping rounded"></div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Yan mağaza paneli */}
        {showShop && (
          <div className="w-80 bg-white border-l border-gray-200 p-4 overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">{currentEra.name} Çağı</h3>
            
            {/* Çağ məlumatı */}
            <div className="mb-4 p-3 bg-gray-50 rounded">
              <p className="text-sm text-gray-600">
                Mevcut çağ: <span className="font-semibold">{currentEra.name}</span>
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Növbəti çağ üçün {currentEra.maxXP === Infinity ? 'maksimum səviyyə' : `${currentEra.maxXP} XP`} lazımdır
              </p>
            </div>

            {/* Binalar */}
            <div className="space-y-2">
              {availableBuildings.map((building) => (
                <div
                  key={building.id}
                  className={`p-3 border rounded cursor-pointer transition-colors ${
                    selectedBuilding?.id === building.id
                      ? 'border-blue-500 bg-blue-50'
                      : currentXP >= building.cost 
                        ? 'border-gray-300 hover:border-gray-400'
                        : 'border-red-300 bg-red-50 opacity-60 cursor-not-allowed'
                  }`}
                  onClick={() => currentXP >= building.cost && setSelectedBuilding(building)}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">{building.sprite}</div>
                    <div className="flex-1">
                      <h4 className="font-medium">{building.name}</h4>
                      <p className="text-sm text-gray-600">{building.description}</p>
                      <p className={`text-sm font-medium ${currentXP >= building.cost ? 'text-green-600' : 'text-red-600'}`}>
                        {building.cost} XP
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Sabit mağaza butonu - sağ aşağı */}
        <Button 
          onClick={() => setShowShop(!showShop)}
          className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-green-600 hover:bg-green-700 text-white shadow-lg z-50"
        >
          {showShop ? '✕' : '🏪'}
        </Button>
      </div>

      {/* Alt bilgi */}
      <div className="bg-white/80 backdrop-blur-sm border-t border-white/20 p-2 text-center">
        <p className="text-sm text-gray-600">
          {selectedBuilding 
            ? `Seçildi: ${selectedBuilding.name} (${selectedBuilding.cost} XP)` 
            : 'Mağazadan bina seç • Ctrl+Click ilə maneələri silin'}
        </p>
      </div>
    </div>
  );
}