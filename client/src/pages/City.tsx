import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWebSocket } from '@/context/WebSocketContext';
import { ArrowLeft, Coins } from 'lucide-react';
import { useLocation } from 'wouter';

// Era tanımlamaları
const ERAS = [
  { id: 'primitive', name: 'İlkel Çağ', minXP: 0, maxXP: 100 },
  { id: 'ancient', name: 'Antik Çağ', minXP: 100, maxXP: 500 },
  { id: 'medieval', name: 'Orta Çağ', minXP: 500, maxXP: 1500 },
  { id: 'renaissance', name: 'Rönesans', minXP: 1500, maxXP: 3000 },
  { id: 'industrial', name: 'Endüstri Çağı', minXP: 3000, maxXP: 6000 },
  { id: 'modern', name: 'Modern Çağ', minXP: 6000, maxXP: 12000 },
  { id: 'cyber', name: 'Siber Çağ', minXP: 12000, maxXP: 25000 },
  { id: 'galactic', name: 'Galaktik Çağ', minXP: 25000, maxXP: Infinity }
];

// Bina türleri - 2D Sprite Style
const BUILDINGS = {
  primitive: [
    { id: 'campfire', name: 'Ateş', type: 'campfire', cost: 10, era: 'primitive', description: 'İlkel ateş yapısı', sprite: '🔥' },
    { id: 'hut', name: 'Kulübe', type: 'hut', cost: 25, era: 'primitive', description: 'Basit barınak', sprite: '🏠' },
    { id: 'totem', name: 'Totem', type: 'totem', cost: 15, era: 'primitive', description: 'Ruhani totem', sprite: '🗿' }
  ],
  ancient: [
    { id: 'temple', name: 'Tapınak', type: 'temple', cost: 100, era: 'ancient', description: 'Antik tapınak', sprite: '🏛️' },
    { id: 'pyramid', name: 'Piramit', type: 'pyramid', cost: 200, era: 'ancient', description: 'Büyük piramit', sprite: '🔺' }
  ],
  medieval: [
    { id: 'castle', name: 'Kale', type: 'castle', cost: 300, era: 'medieval', description: 'Ortaçağ kalesi', sprite: '🏰' },
    { id: 'church', name: 'Kilise', type: 'church', cost: 150, era: 'medieval', description: 'Gotik kilise', sprite: '⛪' }
  ]
};

// Təbii maneələr
const NATURAL_OBSTACLES = [
  { type: 'tree', sprite: '🌲', name: 'Ağac' },
  { type: 'mountain', sprite: '⛰️', name: 'Dağ' },
  { type: 'cave', sprite: '🕳️', name: 'Mağara' },
  { type: 'rock', sprite: '🪨', name: 'Qaya' },
  { type: 'water', sprite: '💧', name: 'Su' }
];

const GRID_SIZE = 25;
const TILE_SIZE = 60;
const VIEWPORT_WIDTH = 900;
const VIEWPORT_HEIGHT = 700;

export default function City() {
  const [, navigate] = useLocation();
  const [selectedEra, setSelectedEra] = useState('primitive');
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [scrollX, setScrollX] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showShop, setShowShop] = useState(false);
  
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

  // Random təbii maneələr yaradır - cluster şəklində
  const generateNaturalObstacles = () => {
    const obstacles = [];
    const totalTiles = GRID_SIZE * GRID_SIZE;
    const clusterCount = Math.floor(totalTiles * 0.05); // 5% cluster merkezi
    
    for (let i = 0; i < clusterCount; i++) {
      const centerRow = Math.floor(Math.random() * GRID_SIZE);
      const centerCol = Math.floor(Math.random() * GRID_SIZE);
      const clusterType = NATURAL_OBSTACLES[Math.floor(Math.random() * NATURAL_OBSTACLES.length)];
      
      // 5-6 grid ətrafında yayılma
      for (let offsetRow = -2; offsetRow <= 2; offsetRow++) {
        for (let offsetCol = -2; offsetCol <= 2; offsetCol++) {
          const newRow = centerRow + offsetRow;
          const newCol = centerCol + offsetCol;
          
          if (newRow >= 0 && newRow < GRID_SIZE && newCol >= 0 && newCol < GRID_SIZE) {
            const index = newRow * GRID_SIZE + newCol;
            // Random yayılma (70% ehtimal)
            if (Math.random() < 0.7) {
              obstacles[index] = clusterType;
            }
          }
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

  // Tile tıklama - bina yerleştirme
  const handleTileClick = (index: number) => {
    // Təbii maneə varsa, bina qurula bilməz
    if (naturalObstacles[index]) {
      alert(`Bu yerdə ${naturalObstacles[index].name} var - bina qurula bilməz!`);
      return;
    }
    
    if (selectedBuilding) {
      console.log(`Bina yerleştirildi: ${selectedBuilding.name} at index ${index}`);
      // TODO: API çağırısı burada olacaq
    }
  };

  // 2D Sprite render - sadə
  const renderSprite = (item: any) => {
    if (!item) return null;
    
    return (
      <div className="w-full h-full flex items-center justify-center text-2xl">
        {item.sprite}
      </div>
    );
  };

  // Mevcut era üçün binalar
  const availableBuildings = BUILDINGS[selectedEra as keyof typeof BUILDINGS] || [];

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
    <div className="h-screen bg-gradient-to-b from-sky-200 to-green-200 flex flex-col">
      {/* Header - Sadələşdirilmiş */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-white/20 p-4 flex justify-between items-center">
        <Button 
          variant="outline" 
          onClick={() => navigate('/dashboard')}
          className="p-2"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        
        {/* Mini xəritə indikatoru */}
        <div className="flex items-center gap-2">
          <div className="text-xs text-green-600">🗺️</div>
          <div className="flex items-center gap-1">
            <Coins className="h-4 w-4 text-yellow-600" />
            <span className="font-semibold">2500</span>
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
                    className={`absolute border border-green-300/30 cursor-pointer transition-all
                      ${obstacle ? 'bg-green-400/40' : 'bg-green-100/60 hover:bg-green-200/80'}
                      ${selectedBuilding && !obstacle ? 'hover:ring-2 hover:ring-blue-400' : ''}
                    `}
                    style={{
                      left: col * TILE_SIZE,
                      top: row * TILE_SIZE,
                      width: TILE_SIZE,
                      height: TILE_SIZE
                    }}
                    onClick={() => handleTileClick(index)}
                  >
                    {/* Təbii maneə */}
                    {obstacle && renderSprite(obstacle)}
                    
                    {/* Bina */}
                    {building && renderSprite(building)}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Yan mağaza paneli */}
        {showShop && (
          <div className="w-80 bg-white border-l border-gray-200 p-4 overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Bina Mağazası</h3>
            
            {/* Era seçimi */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Era seç:</label>
              <select 
                value={selectedEra}
                onChange={(e) => setSelectedEra(e.target.value)}
                className="w-full p-2 border rounded"
              >
                {Object.keys(BUILDINGS).map((era) => (
                  <option key={era} value={era}>{era}</option>
                ))}
              </select>
            </div>

            {/* Binalar */}
            <div className="space-y-2">
              {availableBuildings.map((building) => (
                <div
                  key={building.id}
                  className={`p-3 border rounded cursor-pointer transition-colors ${
                    selectedBuilding?.id === building.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  onClick={() => setSelectedBuilding(building)}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">{building.sprite}</div>
                    <div className="flex-1">
                      <h4 className="font-medium">{building.name}</h4>
                      <p className="text-sm text-gray-600">{building.description}</p>
                      <p className="text-sm text-green-600 font-medium">{building.cost} XP</p>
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
            ? `Seçildi: ${selectedBuilding.name} - Yeşil sahədə yerləşdir` 
            : 'Mağazadan bina seç və yeşil sahədə yerləşdir'}
        </p>
      </div>
    </div>
  );
}