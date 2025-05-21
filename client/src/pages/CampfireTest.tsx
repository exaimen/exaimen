import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import campfireImage from '../assets/campfire.jpg';

export default function CampfireTest() {
  const [location, navigate] = useLocation();
  
  // Grid boyutları
  const gridSize = 10;
  const tileSize = 45;
  
  // İzometrik grid için hesaplamalar
  const offsetX = tileSize / 2;
  const offsetY = tileSize / 4;
  
  // Test için görsel
  const [campsitePosition, setCampsitePosition] = useState({ row: 5, col: 5 });
  
  // Kareye tıklandığında
  const handleTileClick = (row: number, col: number) => {
    setCampsitePosition({ row, col });
  };
  
  // Her bir kare için render fonksiyonu
  const renderTile = (row: number, col: number) => {
    const isCampsite = row === campsitePosition.row && col === campsitePosition.col;
    
    // İzometrik konumlandırma
    const isoX = (col - row) * offsetX;
    const isoY = (col + row) * offsetY;
    
    // z-index hesaplama
    const zIndex = row * 10 + col;
    
    return (
      <div
        key={`${row}-${col}`}
        style={{
          position: 'absolute',
          width: `${tileSize}px`,
          height: `${tileSize}px`,
          left: `${isoX}px`,
          top: `${isoY}px`,
          backgroundColor: '#8B4513',
          transform: 'rotateX(60deg) rotateZ(45deg)',
          transformStyle: 'preserve-3d',
          cursor: 'pointer',
          zIndex: zIndex
        }}
        onClick={() => handleTileClick(row, col)}
      >
        {isCampsite && (
          <div
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              transformStyle: 'preserve-3d'
            }}
          >
            <img
              src={campfireImage}
              alt="Kamp Ateşi"
              style={{
                width: '80%',
                height: '80%',
                objectFit: 'contain',
                transform: 'rotateX(-60deg) rotateZ(-45deg) translateY(-2px)',
                imageRendering: 'pixelated'
              }}
            />
          </div>
        )}
      </div>
    );
  };
  
  // Tüm ızgara kareleri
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
    <div className="relative flex flex-col items-center justify-start min-h-screen bg-sky-500 p-4">
      <div className="absolute top-4 left-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => navigate("/")}
          className="bg-white hover:bg-gray-100"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
      </div>
      
      <h1 className="text-2xl font-bold text-white mt-4 mb-6">Kamp Ateşi Test</h1>
      
      <div className="relative" style={{ 
        width: '80%', 
        height: '500px',
        maxWidth: '600px',
        overflow: 'hidden'
      }}>
        <div className="absolute" style={{ 
          left: '50%', 
          top: '50%', 
          transform: 'translate(-50%, -50%)'
        }}>
          {renderGrid()}
        </div>
      </div>
      
      <div className="mt-4 text-white">
        <p>Karelere tıklayarak kamp ateşini konumlandırabilirsiniz.</p>
        <p className="mt-2">Pozisyon: Satır {campsitePosition.row}, Sütun {campsitePosition.col}</p>
      </div>
    </div>
  );
}