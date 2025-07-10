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

// 3D Floating Island Obstacle sistemi
const NATURAL_OBSTACLES = [
  { type: 'water_island', sprite: '🏝️', name: 'Su Adası', removeCost: 120 },
  { type: 'forest_island', sprite: '🌳', name: 'Meşə Adası', removeCost: 100 },
  { type: 'desert_island', sprite: '🏜️', name: 'Səhra Adası', removeCost: 140 },
  { type: 'volcano_island', sprite: '🌋', name: 'Vulkan Adası', removeCost: 200 },
  { type: 'crystal_island', sprite: '💎', name: 'Kristal Adası', removeCost: 180 }
];

const GRID_SIZE = 12;
const TILE_SIZE = 40;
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
  
  // 3D Floating Island Cluster sistemi
  const generateNaturalObstacles = () => {
    const obstacles = [];
    
    // 1. SU ADASI CLUSTER (3x3 = büyük floating water island)
    const waterIslandStartRow = 4;
    const waterIslandStartCol = 3;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const newRow = waterIslandStartRow + row;
        const newCol = waterIslandStartCol + col;
        if (newRow >= 0 && newRow < GRID_SIZE && newCol >= 0 && newCol < GRID_SIZE) {
          const index = newRow * GRID_SIZE + newCol;
          obstacles[index] = { type: 'water_island', sprite: '🏝️', name: 'Su Adası', removeCost: 120 };
        }
      }
    }
    
    // 2. MEŞƏ ADASI (2x2 - forest island)
    const forestIslandStartRow = 7;
    const forestIslandStartCol = 9;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const newRow = forestIslandStartRow + row;
        const newCol = forestIslandStartCol + col;
        if (newRow >= 0 && newRow < GRID_SIZE && newCol >= 0 && newCol < GRID_SIZE) {
          const index = newRow * GRID_SIZE + newCol;
          obstacles[index] = { type: 'forest_island', sprite: '🌳', name: 'Meşə Adası', removeCost: 100 };
        }
      }
    }
    
    // 3. SƏHRA ADASI (2x2 - compact desert island)
    const desertIslandStartRow = 2;
    const desertIslandStartCol = 9;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const newRow = desertIslandStartRow + row;
        const newCol = desertIslandStartCol + col;
        if (newRow >= 0 && newRow < GRID_SIZE && newCol >= 0 && newCol < GRID_SIZE) {
          const index = newRow * GRID_SIZE + newCol;
          obstacles[index] = { type: 'desert_island', sprite: '🏜️', name: 'Səhra Adası', removeCost: 140 };
        }
      }
    }
    
    // 4. VULKAN ADASI (2x2 - powerful volcano island)
    const volcanoIslandStartRow = 9;
    const volcanoIslandStartCol = 4;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const newRow = volcanoIslandStartRow + row;
        const newCol = volcanoIslandStartCol + col;
        if (newRow >= 0 && newRow < GRID_SIZE && newCol >= 0 && newCol < GRID_SIZE) {
          const index = newRow * GRID_SIZE + newCol;
          obstacles[index] = { type: 'volcano_island', sprite: '🌋', name: 'Vulkan Adası', removeCost: 200 };
        }
      }
    }
    
    // 5. KRISTAL ADASI (L shaped - 3 tiles)
    const crystalPositions = [
      {row: 5, col: 1}, {row: 5, col: 2}, {row: 6, col: 1}
    ];
    crystalPositions.forEach(pos => {
      if (pos.row >= 0 && pos.row < GRID_SIZE && pos.col >= 0 && pos.col < GRID_SIZE) {
        const index = pos.row * GRID_SIZE + pos.col;
        obstacles[index] = { type: 'crystal_island', sprite: '💎', name: 'Kristal Adası', removeCost: 180 };
      }
    });
    
    // 6. RANDOM FLOATING ISLANDS (8% sahə - daha az çünki böyüklər var)
    const totalTiles = GRID_SIZE * GRID_SIZE;
    const randomCount = Math.floor(totalTiles * 0.08);
    const islandTypes = [
      { type: 'water_island', sprite: '🏝️', name: 'Su Adası', removeCost: 120 },
      { type: 'forest_island', sprite: '🌳', name: 'Meşə Adası', removeCost: 100 },
      { type: 'crystal_island', sprite: '💎', name: 'Kristal Adası', removeCost: 180 }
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
        const randomIsland = islandTypes[Math.floor(Math.random() * islandTypes.length)];
        obstacles[randomIndex] = randomIsland;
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
    
    // Genişletilmiş sınırlar - daha geniş hareket alanı
    setScrollX(Math.max(-800, Math.min(800, newScrollX)));
    setScrollY(Math.max(-800, Math.min(800, newScrollY)));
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
    
    // Genişletilmiş sınırlar - daha geniş hareket alanı  
    setScrollX(Math.max(-800, Math.min(800, newScrollX)));
    setScrollY(Math.max(-800, Math.min(800, newScrollY)));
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

  // 3D Floating Island Sprite render sistemi
  const renderSprite = (item: any) => {
    if (!item) return null;
    
    const islandConfig = {
      water_island: { 
        height: '150%', 
        shadow: 'ellipse(50px 20px at center bottom)', 
        color: '#20B2AA',
        bgGradient: 'radial-gradient(ellipse at center bottom, rgba(32,178,170,0.4) 0%, rgba(70,130,180,0.2) 70%, transparent 90%)',
        glowColor: '#40E0D0'
      },
      forest_island: { 
        height: '140%', 
        shadow: 'ellipse(45px 18px at center bottom)', 
        color: '#228B22',
        bgGradient: 'radial-gradient(ellipse at center bottom, rgba(34,139,34,0.5) 0%, rgba(0,100,0,0.3) 70%, transparent 90%)',
        glowColor: '#32CD32'
      },
      desert_island: { 
        height: '130%', 
        shadow: 'ellipse(40px 16px at center bottom)', 
        color: '#DAA520',
        bgGradient: 'radial-gradient(ellipse at center bottom, rgba(218,165,32,0.4) 0%, rgba(255,140,0,0.2) 70%, transparent 90%)',
        glowColor: '#FFD700'
      },
      volcano_island: { 
        height: '160%', 
        shadow: 'ellipse(55px 22px at center bottom)', 
        color: '#DC143C',
        bgGradient: 'radial-gradient(ellipse at center bottom, rgba(220,20,60,0.6) 0%, rgba(255,69,0,0.4) 70%, transparent 90%)',
        glowColor: '#FF4500'
      },
      crystal_island: { 
        height: '145%', 
        shadow: 'ellipse(48px 19px at center bottom)', 
        color: '#9370DB',
        bgGradient: 'radial-gradient(ellipse at center bottom, rgba(147,112,219,0.5) 0%, rgba(138,43,226,0.3) 70%, transparent 90%)',
        glowColor: '#DDA0DD'
      }
    };
    
    const config = islandConfig[item.type] || islandConfig.water_island;
    
    return (
      <div className="relative w-full h-full transform-gpu">
        {/* Floating shadow - uzaq kölgə */}
        <div 
          className="absolute bottom-0 left-1/2 transform -translate-x-1/2"
          style={{
            width: '120%',
            height: '25px',
            background: config.bgGradient,
            clipPath: config.shadow,
            opacity: 0.7,
            zIndex: 0
          }}
        />
        
        {/* Deep floating shadow */}
        <div 
          className="absolute text-5xl"
          style={{ 
            color: 'rgba(0,0,0,0.3)',
            transform: 'translate(6px, 8px) scale(1.2)',
            filter: 'blur(3px)',
            zIndex: 1
          }}
        >
          {item.sprite}
        </div>
        
        {/* Mid floating shadow */}
        <div 
          className="absolute text-5xl"
          style={{ 
            color: 'rgba(0,0,0,0.15)',
            transform: 'translate(3px, 4px) scale(1.1)',
            filter: 'blur(1.5px)',
            zIndex: 2
          }}
        >
          {item.sprite}
        </div>
        
        {/* Əsas floating island sprite */}
        <div 
          className="relative text-5xl font-bold select-none"
          style={{ 
            height: config.height,
            color: config.color,
            transform: 'translateZ(15px) scale(1.3)',
            textShadow: `
              4px 4px 8px rgba(0,0,0,0.7),
              -3px -3px 6px rgba(255,255,255,0.5),
              0 0 20px ${config.glowColor}60,
              0 0 40px ${config.glowColor}30
            `,
            filter: `
              drop-shadow(0 12px 24px rgba(0,0,0,0.5))
              drop-shadow(0 6px 12px rgba(0,0,0,0.3))
              contrast(1.3) saturate(1.4) brightness(1.1)
            `,
            zIndex: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {item.sprite}
        </div>
        
        {/* Magical floating glow */}
        <div 
          className="absolute text-5xl opacity-40 pointer-events-none"
          style={{ 
            color: config.glowColor,
            transform: 'translate(-2px, -4px) scale(0.9)',
            filter: 'blur(2px)',
            zIndex: 4,
            clipPath: 'ellipse(50% 70% at 40% 20%)'
          }}
        >
          {item.sprite}
        </div>
        
        {/* Floating island ambient energy */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at center, ${config.glowColor}20 0%, ${config.color}10 50%, transparent 80%)`,
            borderRadius: '50%',
            zIndex: 5,
            transform: 'scale(1.8)'
          }}
        />
        
        {/* Magic particles effect */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `conic-gradient(from 0deg, transparent, ${config.glowColor}15, transparent, ${config.glowColor}10, transparent)`,
            borderRadius: '50%',
            zIndex: 6,
            transform: 'scale(2)'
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
            onWheel={(e) => {
              e.preventDefault();
              const delta = e.deltaY;
              const scrollSpeed = 30;
              
              if (e.shiftKey) {
                // Horizontal scroll with Shift key
                setScrollX(prev => Math.max(-800, Math.min(800, prev - delta * scrollSpeed / 100)));
              } else {
                // Vertical scroll
                setScrollY(prev => Math.max(-800, Math.min(800, prev - delta * scrollSpeed / 100)));
              }
            }}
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
                transform: `translate(${scrollX + 300}px, ${scrollY + 200}px) rotateX(50deg) rotateY(0deg) rotateZ(35deg) scale(0.6)`,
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
                    className={`absolute border-2 cursor-pointer transition-all duration-300 transform-gpu
                      ${obstacle ? 'border-amber-600 bg-amber-600/90 hover:bg-red-400/90 hover:border-red-500' : 'border-amber-400 bg-amber-50/95 hover:bg-amber-100/95 hover:border-amber-500'}
                      ${selectedBuilding && !obstacle ? 'hover:ring-4 hover:ring-blue-400 hover:ring-opacity-80' : ''}
                      ${removingObstacle === index ? 'animate-pulse bg-red-500/90 border-red-600' : ''}
                    `}
                    style={{
                      left: col * TILE_SIZE,
                      top: row * TILE_SIZE,
                      width: TILE_SIZE,
                      height: TILE_SIZE,
                      transform: `translateZ(${obstacle || building ? '20px' : '5px'})`,
                      boxShadow: `
                        inset 3px 3px 10px rgba(255,255,255,0.6),
                        inset -3px -3px 10px rgba(0,0,0,0.2),
                        0 ${obstacle || building ? '40px' : '15px'} ${obstacle || building ? '60px' : '30px'} rgba(0,0,0,0.4),
                        0 ${obstacle || building ? '20px' : '8px'} ${obstacle || building ? '30px' : '15px'} rgba(0,0,0,0.3),
                        0 0 20px rgba(245,193,123,0.3)
                      `,
                      borderRadius: '6px',
                      background: obstacle || building 
                        ? `linear-gradient(145deg, 
                            rgba(245,193,123,1) 0%, 
                            rgba(219,154,86,0.9) 50%, 
                            rgba(184,134,67,0.8) 100%)`
                        : `linear-gradient(145deg, 
                            rgba(252,231,201,1) 0%, 
                            rgba(245,193,123,0.9) 50%, 
                            rgba(235,183,113,0.8) 100%)`,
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