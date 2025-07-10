import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWebSocket } from '@/context/WebSocketContext';
import CityTile from '@/components/CityTile';
import { useAppContext } from '@/context/AppContext';
import MainLayout from '@/layouts/MainLayout';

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

// Bina türleri
const BUILDINGS = {
  primitive: [
    { id: 'campfire', name: 'Ateş', type: 'campfire', cost: 10, era: 'primitive', description: 'İlkel ateş yapısı' },
    { id: 'hut', name: 'Kulübe', type: 'hut', cost: 25, era: 'primitive', description: 'Basit barınak' },
    { id: 'totem', name: 'Totem', type: 'totem', cost: 15, era: 'primitive', description: 'Ruhsal totem' }
  ],
  ancient: [
    { id: 'temple', name: 'Tapınak', type: 'temple', cost: 100, era: 'ancient', description: 'Antik tapınak' },
    { id: 'pyramid', name: 'Piramit', type: 'pyramid', cost: 200, era: 'ancient', description: 'Büyük piramit' }
  ],
  medieval: [
    { id: 'castle', name: 'Kale', type: 'castle', cost: 300, era: 'medieval', description: 'Ortaçağ kalesi' },
    { id: 'church', name: 'Kilise', type: 'church', cost: 150, era: 'medieval', description: 'Gotik kilise' }
  ]
};

const GRID_SIZE = 10;

export default function City() {
  console.log("🏙️ City component mounted - şehir səhifəsi yükləndi");
  
  const [selectedEra, setSelectedEra] = useState('primitive');
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const queryClient = useQueryClient();
  const { sendMessage } = useWebSocket();
  const { user } = useAppContext();

  // Şehir verilerini yükle
  const { data: cityData = Array(GRID_SIZE * GRID_SIZE).fill(null), isLoading, error } = useQuery({
    queryKey: ['/api/city', user?.id],
    queryFn: async () => {
      console.log("🏙️ City API request: /api/city", { userId: user?.id });
      const response = await fetch(`/api/city?userId=${user?.id}`);
      const data = await response.json();
      console.log("🏙️ City API response:", data);
      return data.grid.flat();
    },
    enabled: !!user?.id
  });

  // 3D bina render fonksiyonu
  const renderBuilding = (type: string, level: number = 1) => {
    const height = 20 + (level - 1) * 8;
    const colors = {
      top: '#D4C5A9',
      left: '#B8A082',
      right: '#9D8A6B',
      accent: '#8B4513'
    };

    const container3D = {
      position: 'relative' as const,
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transformStyle: 'preserve-3d' as const
    };

    switch (type) {
      case 'campfire':
        return (
          <div style={container3D}>
            {/* Stone foundation circle */}
            <div style={{
              position: 'absolute',
              bottom: '10px',
              width: '45px',
              height: '45px',
              backgroundColor: '#8B7355',
              border: '2px solid #654321',
              borderRadius: '50%',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)'
            }} />
            
            {/* Wood logs in cross pattern */}
            <div style={{
              position: 'absolute',
              bottom: '12px',
              width: '30px',
              height: '6px',
              backgroundColor: '#654321',
              borderRadius: '3px',
              border: '1px solid #4A2C17'
            }} />
            <div style={{
              position: 'absolute',
              bottom: '15px',
              width: '6px',
              height: '30px',
              backgroundColor: '#654321',
              borderRadius: '3px',
              border: '1px solid #4A2C17',
              transform: 'rotate(90deg)'
            }} />
            
            {/* Fire base */}
            <div style={{
              position: 'absolute',
              bottom: '18px',
              width: '20px',
              height: '20px',
              backgroundColor: '#B22222',
              borderRadius: '50%',
              opacity: 0.8
            }} />
            
            {/* Main flame */}
            <div style={{
              position: 'absolute',
              bottom: '20px',
              width: '16px',
              height: '25px',
              background: 'linear-gradient(to top, #FF4500 0%, #FF6347 50%, #FFA500 100%)',
              borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
              animation: 'campfire-flicker 2s ease-in-out infinite'
            }} />
            
            {/* Inner flame */}
            <div style={{
              position: 'absolute',
              bottom: '22px',
              width: '10px',
              height: '18px',
              background: 'linear-gradient(to top, #FFD700 0%, #FFFF88 100%)',
              borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
              animation: 'campfire-flicker 1.5s ease-in-out infinite reverse'
            }} />

            {/* Level indicator */}
            {level > 1 && (
              <div style={{
                position: 'absolute',
                top: '5px',
                right: '5px',
                width: '14px',
                height: '14px',
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: 'white',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                fontWeight: 'bold'
              }}>
                {level}
              </div>
            )}
          </div>
        );

      case 'hut':
        return (
          <div style={container3D}>
            {/* Main walls */}
            <div style={{
              position: 'absolute',
              width: '40px',
              height: '25px',
              backgroundColor: colors.left,
              bottom: '10px',
              left: '50%',
              transform: 'translateX(-50%)',
              border: `2px solid ${colors.right}`,
              borderRadius: '4px',
              boxShadow: '2px 2px 8px rgba(0,0,0,0.3)'
            }} />
            
            {/* 3D depth effect */}
            <div style={{
              position: 'absolute',
              width: '8px',
              height: '25px',
              backgroundColor: colors.right,
              bottom: '10px',
              left: '70%',
              transform: 'translateX(-50%) skewY(-10deg)',
              border: `1px solid ${colors.right}`,
              zIndex: -1
            }} />

            {/* Triangular roof */}
            <div style={{
              position: 'absolute',
              width: '0',
              height: '0',
              borderLeft: '25px solid transparent',
              borderRight: '25px solid transparent',
              borderBottom: `20px solid ${colors.accent}`,
              bottom: '35px',
              left: '50%',
              transform: 'translateX(-50%)',
              filter: `drop-shadow(2px 2px 4px ${colors.right})`
            }} />

            {/* Door */}
            <div style={{
              position: 'absolute',
              width: '8px',
              height: '15px',
              backgroundColor: '#8B4513',
              border: '1px solid #654321',
              borderRadius: '2px 2px 0 0',
              bottom: '10px',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 2
            }} />

            {/* Window */}
            <div style={{
              position: 'absolute',
              width: '6px',
              height: '6px',
              backgroundColor: '#87CEEB',
              border: '1px solid #4682B4',
              bottom: '20px',
              left: '35%',
              borderRadius: '1px',
              zIndex: 2
            }} />

            {/* Level indicator */}
            {level > 1 && (
              <div style={{
                position: 'absolute',
                top: '5px',
                right: '5px',
                width: '14px',
                height: '14px',
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: 'white',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                fontWeight: 'bold'
              }}>
                {level}
              </div>
            )}
          </div>
        );

      case 'totem':
        return (
          <div style={container3D}>
            {/* Base */}
            <div style={{
              position: 'absolute',
              width: '25px',
              height: '25px',
              backgroundColor: '#8B7355',
              border: '2px solid #654321',
              borderRadius: '4px',
              bottom: '5px',
              left: '50%',
              transform: 'translateX(-50%)',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.3)'
            }} />

            {/* Main pole */}
            <div style={{
              position: 'absolute',
              width: '12px',
              height: `${height + 10}px`,
              background: `linear-gradient(135deg, ${colors.left} 0%, ${colors.top} 50%, ${colors.right} 100%)`,
              border: `1px solid ${colors.right}`,
              borderRadius: '2px',
              bottom: '25px',
              left: '50%',
              transform: 'translateX(-50%)',
              boxShadow: '2px 2px 6px rgba(0,0,0,0.3)'
            }} />

            {/* Totem face */}
            <div style={{
              position: 'absolute',
              width: '10px',
              height: '8px',
              backgroundColor: colors.accent,
              border: `1px solid ${colors.right}`,
              borderRadius: '2px',
              bottom: `${height + 15}px`,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 2
            }} />

            {/* Eyes */}
            <div style={{
              position: 'absolute',
              width: '2px',
              height: '2px',
              backgroundColor: '#000',
              borderRadius: '50%',
              bottom: `${height + 17}px`,
              left: '47%'
            }} />
            <div style={{
              position: 'absolute',
              width: '2px',
              height: '2px',
              backgroundColor: '#000',
              borderRadius: '50%',
              bottom: `${height + 17}px`,
              left: '53%'
            }} />

            {/* Wings */}
            <div style={{
              position: 'absolute',
              width: '8px',
              height: '3px',
              backgroundColor: colors.top,
              border: `1px solid ${colors.left}`,
              borderRadius: '2px',
              bottom: `${height + 10}px`,
              left: '35%',
              transform: 'rotate(-20deg)'
            }} />
            <div style={{
              position: 'absolute',
              width: '8px',
              height: '3px',
              backgroundColor: colors.top,
              border: `1px solid ${colors.left}`,
              borderRadius: '2px',
              bottom: `${height + 10}px`,
              right: '35%',
              transform: 'rotate(20deg)'
            }} />

            {/* Level indicator */}
            {level > 1 && (
              <div style={{
                position: 'absolute',
                top: '5px',
                right: '5px',
                width: '14px',
                height: '14px',
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: 'white',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                fontWeight: 'bold'
              }}>
                {level}
              </div>
            )}
          </div>
        );

      default:
        return (
          <div style={container3D}>
            <div style={{
              position: 'absolute',
              width: '40px',
              height: `${height}px`,
              backgroundColor: colors.top,
              bottom: '0',
              left: '50%',
              transform: 'translateX(-50%)',
              border: `2px solid ${colors.left}`,
              borderRadius: '4px',
              boxShadow: `2px 2px 8px rgba(0,0,0,0.3)`
            }} />
            
            {/* 3D depth effect */}
            <div style={{
              position: 'absolute',
              width: '8px',
              height: `${height}px`,
              backgroundColor: colors.right,
              bottom: '0',
              left: '70%',
              transform: 'translateX(-50%) skewY(-10deg)',
              border: `1px solid ${colors.right}`,
              zIndex: -1
            }} />
            
            {/* Level indicator */}
            {level > 1 && (
              <div style={{
                position: 'absolute',
                top: '5px',
                right: '5px',
                width: '14px',
                height: '14px',
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: 'white',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                fontWeight: 'bold'
              }}>
                {level}
              </div>
            )}
          </div>
        );
    }
  };

  // Tile tıklama handler
  const handleTileClick = (index: number) => {
    if (selectedBuilding) {
      // Bina yerleştir
      console.log(`Bina yerleştirildi: ${selectedBuilding.name} at index ${index}`);
    }
  };

  // Mevcut kullanıcı erası için kullanılabilir binaları göster
  const availableBuildings = BUILDINGS[selectedEra as keyof typeof BUILDINGS] || [];

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex justify-center items-center min-h-[80vh]">
          <div className="flex flex-col items-center">
            <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full"></div>
            <p className="mt-4 text-lg">Şehriniz yükleniyor...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="flex justify-center items-center min-h-[80vh]">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle className="text-destructive">Hata!</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Şehir verileri yüklenirken bir hata oluştu. Lütfen tekrar deneyin.</p>
              <Button 
                className="mt-4" 
                onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/city', user?.id] })}
              >
                Tekrar Dene
              </Button>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-4 space-y-6 max-w-6xl mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Şəhər Quruculuğu</h1>
        <p className="text-gray-600">Öz şəhərini qur və inkişaf etdir</p>
      </div>

      {/* Era seçimi */}
      <div className="bg-white rounded-lg p-4 shadow-md">
        <h2 className="text-xl font-semibold mb-4">Era Seçimi</h2>
        <div className="flex gap-2 flex-wrap">
          {Object.keys(BUILDINGS).map((era) => (
            <button
              key={era}
              onClick={() => setSelectedEra(era)}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                selectedEra === era
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
              }`}
            >
              {era}
            </button>
          ))}
        </div>
      </div>

      {/* Building Shop */}
      <div className="bg-white rounded-lg p-4 shadow-md">
        <h2 className="text-xl font-semibold mb-4">Bina Mağazası</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {availableBuildings.map((building) => (
            <div
              key={building.id}
              className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                selectedBuilding?.id === building.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onClick={() => setSelectedBuilding(building)}
            >
              <div className="h-16 mb-2 flex items-center justify-center">
                {renderBuilding(building.type, 1)}
              </div>
              <p className="text-center text-sm font-medium">{building.name}</p>
              <p className="text-center text-xs text-gray-600">{building.cost} XP</p>
            </div>
          ))}
        </div>
      </div>

      {/* Grid layout */}
      <div className="bg-white rounded-lg p-4 shadow-md">
        <h2 className="text-xl font-semibold mb-4">Şəhər Grid-i</h2>
        <div
          className="grid gap-1 mx-auto"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, 60px)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, 60px)`,
            width: `${GRID_SIZE * 60 + (GRID_SIZE - 1) * 4}px`,
            height: `${GRID_SIZE * 60 + (GRID_SIZE - 1) * 4}px`
          }}
        >
          {cityData.map((_, index) => (
            <CityTile
              key={index}
              tileIndex={index}
              building={cityData[index]}
              onClick={handleTileClick}
              renderBuilding={renderBuilding}
            />
          ))}
        </div>
      </div>

      {/* Seçili binada detaylar */}
      {selectedBuilding && (
        <div className="bg-white rounded-lg p-4 shadow-md">
          <h3 className="text-lg font-semibold mb-2">{selectedBuilding.name}</h3>
          <p className="text-gray-600 mb-3">{selectedBuilding.description}</p>
          <p className="text-sm">
            <span className="font-medium">Cost:</span> {selectedBuilding.cost} XP
          </p>
          <p className="text-sm">
            <span className="font-medium">Era:</span> {selectedBuilding.era}
          </p>
        </div>
      )}
      </div>
    </MainLayout>
  );
}