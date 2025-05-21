import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Coins, Store } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import campfireImage from '../assets/campfire.jpg';

export default function SimpleCityTest() {
  const [location, navigate] = useLocation();
  const { currentUser } = useAppContext();
  
  // Oyun durumu
  const [coins, setCoins] = useState(1000);
  const [selectedTile, setSelectedTile] = useState<{row: number, col: number} | null>(null);
  const [buildingPositions, setBuildingPositions] = useState<{[key: string]: {row: number, col: number}}>({
    campfire1: { row: 3, col: 3 },
    campfire2: { row: 5, col: 6 }
  });
  
  // Grid boyutları
  const gridSize = 10;
  const tileSize = 45;
  
  // İzometrik grid için hesaplamalar
  const offsetX = tileSize / 2;
  const offsetY = tileSize / 4;
  
  // Kareye tıklandığında
  const handleTileClick = (row: number, col: number) => {
    // Tıklanan kare seçili mi kontrolü
    if (selectedTile?.row === row && selectedTile?.col === col) {
      setSelectedTile(null);
      return;
    }
    
    setSelectedTile({ row, col });
    
    // Eğer para yeterliyse ve seçili kare boşsa yeni bina ekle
    if (coins >= 100) {
      // Belirlenen pozisyonda zaten bina var mı kontrol et
      const tileOccupied = Object.values(buildingPositions).some(
        pos => pos.row === row && pos.col === col
      );
      
      if (!tileOccupied) {
        // Yeni bir kamp ateşi ekle
        const newBuildingKey = `campfire${Date.now()}`;
        setBuildingPositions(prev => ({
          ...prev,
          [newBuildingKey]: { row, col }
        }));
        
        // Maliyeti düş
        setCoins(prev => prev - 100);
      }
    }
  };
  
  // İzometrik pozisyon hesaplama
  const calculatePosition = (row: number, col: number) => {
    return {
      left: (col - row) * offsetX,
      top: (col + row) * offsetY,
      zIndex: row * 10 + col
    };
  };
  
  // Her bir kare için render fonksiyonu
  const renderTile = (row: number, col: number) => {
    const { left, top, zIndex } = calculatePosition(row, col);
    const isSelected = selectedTile?.row === row && selectedTile?.col === col;
    
    // Bu pozisyonda bina var mı kontrol et
    const buildingAtPosition = Object.entries(buildingPositions).find(
      ([_, pos]) => pos.row === row && pos.col === col
    );
    
    return (
      <div
        key={`${row}-${col}`}
        className={`tile ${isSelected ? 'selected' : ''}`}
        style={{
          position: 'absolute',
          width: `${tileSize}px`,
          height: `${tileSize}px`,
          left: `${left}px`,
          top: `${top}px`,
          backgroundColor: '#8B4513', // Toprak rengi
          transform: 'rotateX(60deg) rotateZ(45deg)',
          transformStyle: 'preserve-3d',
          cursor: 'pointer',
          zIndex: zIndex,
          border: isSelected ? '1px solid yellow' : 'none',
          boxShadow: isSelected ? '0 0 8px rgba(255, 255, 0, 0.8)' : 'none'
        }}
        onClick={() => handleTileClick(row, col)}
      >
        {buildingAtPosition && (
          <div style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            transformStyle: 'preserve-3d'
          }}>
            <img 
              src={campfireImage}
              alt="Kamp Ateşi"
              style={{
                width: '80%',
                height: '80%',
                objectFit: 'contain',
                transform: 'rotateX(-60deg) rotateZ(-45deg)',
                imageRendering: 'pixelated',
                pointerEvents: 'none'
              }}
            />
          </div>
        )}
      </div>
    );
  };
  
  // Tüm grid karelerini render et
  const renderGrid = () => {
    const tiles = [];
    
    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        tiles.push(renderTile(row, col));
      }
    }
    
    return tiles;
  };
  
  return (
    <div className="relative flex flex-col items-center justify-start min-h-screen bg-sky-500 p-4 overflow-hidden">
      {/* Üst menü */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center bg-transparent z-10">
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate('/')}
            className="bg-white/80 hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex items-center space-x-2 bg-white/80 px-3 py-2 rounded-lg">
          <Coins className="h-5 w-5 text-yellow-500" />
          <span className="font-bold">{coins}</span>
        </div>
      </div>
      
      {/* Oyun alanı */}
      <div className="relative w-full max-w-4xl h-[70vh] mt-16 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
          {renderGrid()}
        </div>
      </div>
      
      {/* Store butonu */}
      <div className="absolute bottom-4 right-4">
        <Button 
          className="bg-white/80 hover:bg-white text-primary flex items-center gap-2"
          onClick={() => {}}
        >
          <Store className="h-5 w-5" />
          <span>Mağaza</span>
        </Button>
      </div>
    </div>
  );
}