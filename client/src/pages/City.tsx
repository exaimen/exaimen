import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWebSocket } from '@/context/WebSocketContext';
import { ArrowLeft, Coins } from 'lucide-react';
import { useLocation } from 'wouter';

// Era tanımlamaları - 6 çağ sistemi
const ERAS = [
  { id: 'primitive', name: 'İlkel', minXP: 0, maxXP: 100, bg: 'from-amber-800 to-yellow-700' },
  { id: 'ancient', name: 'Antik', minXP: 100, maxXP: 500, bg: 'from-stone-600 to-gray-500' },
  { id: 'medieval', name: 'Orta', minXP: 500, maxXP: 1500, bg: 'from-green-700 to-emerald-600' },
  { id: 'industrial', name: 'Sanayi', minXP: 1500, maxXP: 4000, bg: 'from-gray-600 to-slate-700' },
  { id: 'modern', name: 'Modern', minXP: 4000, maxXP: 10000, bg: 'from-blue-600 to-cyan-500' },
  { id: 'galactic', name: 'Galaktik', minXP: 10000, maxXP: Infinity, bg: 'from-purple-800 to-indigo-900' }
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
  { type: 'tree', sprite: '🌲', name: 'Ağac', removeCost: 30 },
  { type: 'mountain', sprite: '⛰️', name: 'Dağ', removeCost: 100 },
  { type: 'cave', sprite: '🕳️', name: 'Mağara', removeCost: 80 },
  { type: 'rock', sprite: '🪨', name: 'Qaya', removeCost: 50 },
  { type: 'water', sprite: '🌊', name: 'Su', removeCost: 60 }
];

const GRID_SIZE = 25;
const TILE_SIZE = 60;
const VIEWPORT_WIDTH = 900;
const VIEWPORT_HEIGHT = 700;

export default function City() {
  const [, navigate] = useLocation();
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [scrollX, setScrollX] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showShop, setShowShop] = useState(false);
  const [currentXP, setCurrentXP] = useState(50); // İlkel çağdan başla
  const [removingObstacle, setRemovingObstacle] = useState(null);
  
  // Obstacle qrupları yaradır - cluster + random
  const generateNaturalObstacles = () => {
    const obstacles = [];
    
    // 1. BÖYÜK MAĞARA CLUSTER (4x4 = 16 grid bütün mağara)
    const caveStartRow = 8;
    const caveStartCol = 6;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const newRow = caveStartRow + row;
        const newCol = caveStartCol + col;
        if (newRow >= 0 && newRow < GRID_SIZE && newCol >= 0 && newCol < GRID_SIZE) {
          const index = newRow * GRID_SIZE + newCol;
          obstacles[index] = { type: 'cave', sprite: '🕳️', name: 'Mağara', removeCost: 80 };
        }
      }
    }
    
    // 2. AĞAC QRUPU (3x3 kompakt)
    const treeStartRow = 15;
    const treeStartCol = 18;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const newRow = treeStartRow + row;
        const newCol = treeStartCol + col;
        if (newRow >= 0 && newRow < GRID_SIZE && newCol >= 0 && newCol < GRID_SIZE && Math.random() < 0.8) {
          const index = newRow * GRID_SIZE + newCol;
          obstacles[index] = { type: 'tree', sprite: '🌲', name: 'Ağac', removeCost: 30 };
        }
      }
    }
    
    // 3. SU HÖVZƏSI (2x2)
    const waterStartRow = 4;
    const waterStartCol = 20;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const newRow = waterStartRow + row;
        const newCol = waterStartCol + col;
        if (newRow >= 0 && newRow < GRID_SIZE && newCol >= 0 && newCol < GRID_SIZE) {
          const index = newRow * GRID_SIZE + newCol;
          obstacles[index] = { type: 'water', sprite: '🌊', name: 'Su', removeCost: 60 };
        }
      }
    }
    
    // 4. DAĞ CLUSTER (3x3)
    const mountainStartRow = 20;
    const mountainStartCol = 10;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const newRow = mountainStartRow + row;
        const newCol = mountainStartCol + col;
        if (newRow >= 0 && newRow < GRID_SIZE && newCol >= 0 && newCol < GRID_SIZE && Math.random() < 0.8) {
          const index = newRow * GRID_SIZE + newCol;
          obstacles[index] = { type: 'mountain', sprite: '⛰️', name: 'Dağ', removeCost: 100 };
        }
      }
    }
    
    // 5. QAYA CLUSTER (2x2)
    const rockStartRow = 12;
    const rockStartCol = 3;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const newRow = rockStartRow + row;
        const newCol = rockStartCol + col;
        if (newRow >= 0 && newRow < GRID_SIZE && newCol >= 0 && newCol < GRID_SIZE) {
          const index = newRow * GRID_SIZE + newCol;
          obstacles[index] = { type: 'rock', sprite: '🪨', name: 'Qaya', removeCost: 50 };
        }
      }
    }
    
    // 6. RANDOM TƏK OBSTACLES (10% sahə)
    const totalTiles = GRID_SIZE * GRID_SIZE;
    const randomCount = Math.floor(totalTiles * 0.1);
    const obstacleTypes = [
      { type: 'tree', sprite: '🌲', name: 'Ağac', removeCost: 30 },
      { type: 'water', sprite: '🌊', name: 'Su', removeCost: 60 },
      { type: 'rock', sprite: '🪨', name: 'Qaya', removeCost: 50 },
      { type: 'mountain', sprite: '⛰️', name: 'Dağ', removeCost: 100 }
    ];
    
    for (let i = 0; i < randomCount; i++) {
      let randomIndex;
      let attempts = 0;
      // Boş yer tap
      do {
        randomIndex = Math.floor(Math.random() * totalTiles);
        attempts++;
      } while (obstacles[randomIndex] && attempts < 50);
      
      if (!obstacles[randomIndex]) {
        const randomObstacle = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
        obstacles[randomIndex] = randomObstacle;
      }
    }
    
    return obstacles;
  };
  
  const [naturalObstacles, setNaturalObstacles] = useState(() => generateNaturalObstacles());
  
  const viewportRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { sendMessage } = useWebSocket();

  // Şəhər verilərini yüklə
  const { data: cityResponse, isLoading, error } = useQuery({
    queryKey: ['/api/city'],
    queryFn: async () => {
      const response = await fetch('/api/city');
      return response.json();
    }
  });

  // Grid data işlə
  const gridData = cityResponse?.grid || [];
  const flatGrid = Array.isArray(gridData[0]) ? gridData.flat() : Array(GRID_SIZE * GRID_SIZE).fill(null);



  // Scroll handler - Mouse
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - scrollX, y: e.clientY - scrollY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const newScrollX = e.clientX - dragStart.x;
    const newScrollY = e.clientY - dragStart.y;
    
    // Sınırları hesabla
    const maxScrollX = (GRID_SIZE * TILE_SIZE) - VIEWPORT_WIDTH;
    const maxScrollY = (GRID_SIZE * TILE_SIZE) - VIEWPORT_HEIGHT;
    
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
    
    const maxScrollX = (GRID_SIZE * TILE_SIZE) - VIEWPORT_WIDTH;
    const maxScrollY = (GRID_SIZE * TILE_SIZE) - VIEWPORT_HEIGHT;
    
    setScrollX(Math.max(-maxScrollX, Math.min(0, newScrollX)));
    setScrollY(Math.max(-maxScrollY, Math.min(0, newScrollY)));
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Tile tıklama - bina yerleştirme və ya maneə silmə
  const handleTileClick = (index: number, event: React.MouseEvent) => {
    const obstacle = naturalObstacles[index];
    
    // Əgər maneə varsa, silinmə və ya bina qurulmasını soruş
    if (obstacle) {
      const confirmRemove = confirm(`${obstacle.name} - silmək istəyirsiniz? (${obstacle.removeCost} XP)`);
      if (confirmRemove) {
        handleRemoveObstacle(index, obstacle);
      }
      return;
    }
    
    // Boş sahəyə bina qur
    if (selectedBuilding) {
      if (currentXP >= selectedBuilding.cost) {
        console.log(`Bina yerleştirildi: ${selectedBuilding.name} at index ${index}`);
        setCurrentXP(prev => prev - selectedBuilding.cost);
        // TODO: API çağırısı burada olacaq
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

  // Realistik 3D Sprite render - gölgə və depth ilə
  const renderSprite = (item: any) => {
    if (!item) return null;
    
    const spriteConfig = {
      tree: { 
        height: '120%', 
        shadow: 'ellipse(30px 8px at center bottom)', 
        color: '#228B22',
        bgGradient: 'radial-gradient(ellipse at center bottom, rgba(34,139,34,0.3) 0%, transparent 70%)'
      },
      cave: { 
        height: '80%', 
        shadow: 'ellipse(40px 12px at center bottom)', 
        color: '#2F1B14',
        bgGradient: 'radial-gradient(ellipse at center bottom, rgba(47,27,20,0.6) 0%, transparent 70%)'
      },
      mountain: { 
        height: '140%', 
        shadow: 'ellipse(45px 15px at center bottom)', 
        color: '#696969',
        bgGradient: 'radial-gradient(ellipse at center bottom, rgba(105,105,105,0.4) 0%, transparent 70%)'
      },
      rock: { 
        height: '90%', 
        shadow: 'ellipse(25px 6px at center bottom)', 
        color: '#A0522D',
        bgGradient: 'radial-gradient(ellipse at center bottom, rgba(160,82,45,0.4) 0%, transparent 70%)'
      },
      water: { 
        height: '60%', 
        shadow: 'ellipse(35px 5px at center bottom)', 
        color: '#4682B4',
        bgGradient: 'radial-gradient(ellipse at center bottom, rgba(70,130,180,0.5) 0%, transparent 80%)'
      }
    };
    
    const config = spriteConfig[item.type] || spriteConfig.tree;
    
    return (
      <div className="relative w-full h-full transform-gpu">
        {/* Yerə düşən gölgə - əsas */}
        <div 
          className="absolute bottom-0 left-1/2 transform -translate-x-1/2"
          style={{
            width: '100%',
            height: '20px',
            background: config.bgGradient,
            clipPath: config.shadow,
            opacity: 0.6,
            zIndex: 0
          }}
        />
        
        {/* Arxa gölgə katı */}
        <div 
          className="absolute text-4xl"
          style={{ 
            color: 'rgba(0,0,0,0.4)',
            transform: 'translate(4px, 4px) scale(1.1)',
            filter: 'blur(2px)',
            zIndex: 1
          }}
        >
          {item.sprite}
        </div>
        
        {/* Orta gölgə katı */}
        <div 
          className="absolute text-4xl"
          style={{ 
            color: 'rgba(0,0,0,0.2)',
            transform: 'translate(2px, 2px) scale(1.05)',
            filter: 'blur(1px)',
            zIndex: 2
          }}
        >
          {item.sprite}
        </div>
        
        {/* Əsas sprite - rəngli və həcimli */}
        <div 
          className="relative text-4xl font-bold select-none"
          style={{ 
            height: config.height,
            color: config.color,
            transform: 'translateZ(10px) scale(1.2)',
            textShadow: `
              3px 3px 6px rgba(0,0,0,0.6),
              -2px -2px 4px rgba(255,255,255,0.4),
              0 0 12px ${config.color}40
            `,
            filter: `
              drop-shadow(0 8px 16px rgba(0,0,0,0.4))
              drop-shadow(0 2px 4px rgba(0,0,0,0.2))
              contrast(1.2) saturate(1.3)
            `,
            zIndex: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {item.sprite}
        </div>
        
        {/* Işıq refleksi effekti */}
        <div 
          className="absolute text-4xl opacity-30 pointer-events-none"
          style={{ 
            color: '#FFFFFF',
            transform: 'translate(-3px, -3px) scale(0.8)',
            filter: 'blur(1px)',
            zIndex: 4,
            clipPath: 'ellipse(40% 60% at 30% 30%)'
          }}
        >
          {item.sprite}
        </div>
        
        {/* Ambient parıltı */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at center, ${config.color}15 0%, transparent 70%)`,
            borderRadius: '50%',
            zIndex: 5,
            transform: 'scale(1.5)',
            animation: 'pulse 3s ease-in-out infinite'
          }}
        />
      </div>
    );
  };

  // Maneə silmə funksiyası - tək grid
  const handleRemoveObstacle = async (index: number, obstacle: any) => {
    if (currentXP < obstacle.removeCost) {
      alert(`Bu maneəni silmək üçün ${obstacle.removeCost} XP lazımdır!`);
      return;
    }
    
    setRemovingObstacle(index);
    
    // Animasiya üçün gözləyiş
    setTimeout(() => {
      // Yalnız tək grid silinir, cluster-in qalan hissəsi qalır
      const newObstacles = [...naturalObstacles];
      newObstacles[index] = null;
      setNaturalObstacles(newObstacles);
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
      {/* Header - İlerleme çubuğu ilə */}
      <div className="bg-white/90 backdrop-blur-sm border-b border-white/20 p-4">
        <div className="flex justify-between items-center mb-3">
          <Button 
            variant="outline" 
            onClick={() => navigate('/dashboard')}
            className="p-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          
          <div className="flex items-center gap-1">
            <Coins className="h-4 w-4 text-yellow-600" />
            <span className="font-semibold">{currentXP}</span>
          </div>
        </div>
        
        {/* Çağ ilerleme çubuğu */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700">{currentEra.name}</span>
          <div className="flex-1 bg-gray-200 rounded-full h-2">
            <div 
              className="bg-green-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${getProgressPercentage()}%` }}
            />
          </div>
          <span className="text-xs text-gray-500">
            {currentXP}/{currentEra.maxXP === Infinity ? '∞' : currentEra.maxXP}
          </span>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* İzometrik Oyun Sahəsi */}
        <div className="flex-1 relative overflow-hidden bg-gradient-to-br from-amber-50 to-amber-200">
          {/* İzometrik Viewport */}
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
            style={{ 
              touchAction: 'none',
              perspective: '1200px',
              perspectiveOrigin: 'center center'
            }}
          >
            {/* İzometrik Grid Container */}
            <div
              className="relative transform-gpu"
              style={{
                width: GRID_SIZE * TILE_SIZE,
                height: GRID_SIZE * TILE_SIZE,
                transform: `translate(${scrollX + 200}px, ${scrollY + 100}px) rotateX(50deg) rotateY(0deg) rotateZ(35deg) scale(0.9)`,
                transition: isDragging ? 'none' : 'transform 0.1s ease',
                transformStyle: 'preserve-3d',
                transformOrigin: 'center center',
                filter: 'contrast(1.1) saturate(1.2)'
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
                    className={`absolute border border-amber-300/60 cursor-pointer transition-all duration-300 transform-gpu
                      ${obstacle ? 'bg-amber-600/80 hover:bg-red-400/90' : 'bg-amber-100/90 hover:bg-amber-200/95'}
                      ${selectedBuilding && !obstacle ? 'hover:ring-2 hover:ring-blue-400 hover:ring-opacity-80' : ''}
                      ${removingObstacle === index ? 'animate-pulse bg-red-500/90' : ''}
                    `}
                    style={{
                      left: col * TILE_SIZE,
                      top: row * TILE_SIZE,
                      width: TILE_SIZE,
                      height: TILE_SIZE,
                      transform: `translateZ(${obstacle || building ? '15px' : '2px'})`,
                      boxShadow: `
                        inset 2px 2px 8px rgba(255,255,255,0.4),
                        inset -2px -2px 8px rgba(0,0,0,0.15),
                        0 ${obstacle || building ? '30px' : '10px'} ${obstacle || building ? '50px' : '20px'} rgba(0,0,0,0.3),
                        0 ${obstacle || building ? '15px' : '5px'} ${obstacle || building ? '25px' : '10px'} rgba(0,0,0,0.2)
                      `,
                      borderRadius: '4px',
                      background: obstacle || building 
                        ? `linear-gradient(145deg, 
                            rgba(245,193,123,0.95) 0%, 
                            rgba(219,154,86,0.85) 50%, 
                            rgba(184,134,67,0.75) 100%)`
                        : `linear-gradient(145deg, 
                            rgba(252,231,201,0.95) 0%, 
                            rgba(245,193,123,0.85) 50%, 
                            rgba(235,183,113,0.75) 100%)`,
                      overflow: 'visible'
                    }}
                    onClick={(e) => handleTileClick(index, e)}
                  >
                    {/* Təbii maneə */}
                    {obstacle && (
                      <div 
                        className="absolute inset-0 flex items-center justify-center"
                        style={{ 
                          transform: 'rotateX(-50deg) rotateZ(-35deg)',
                          transformOrigin: 'center center',
                          transformStyle: 'preserve-3d'
                        }}
                      >
                        {renderSprite(obstacle)}
                      </div>
                    )}
                    
                    {/* Bina */}
                    {building && (
                      <div 
                        className="absolute inset-0 flex items-center justify-center"
                        style={{ 
                          transform: 'rotateX(-50deg) rotateZ(-35deg)',
                          transformOrigin: 'center center',
                          transformStyle: 'preserve-3d'
                        }}
                      >
                        {renderSprite(building)}
                      </div>
                    )}
                    
                    {/* Silmə animasiyası */}
                    {removingObstacle === index && (
                      <div 
                        className="absolute inset-0 flex items-center justify-center z-50"
                        style={{ 
                          transform: 'rotateX(-50deg) rotateZ(-35deg) scale(1.5)',
                          transformOrigin: 'center center'
                        }}
                      >
                        <div className="text-5xl animate-bounce filter drop-shadow-lg">💥</div>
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
            : 'Mağazadan bina seç • Maneələrə click edərək silin'}
        </p>
      </div>
    </div>
  );
}