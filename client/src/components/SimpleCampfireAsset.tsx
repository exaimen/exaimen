import React from 'react';
import campfireImage from "../assets/campfire.jpg";

interface SimpleCampfireAssetProps {
  row: number;
  col: number;
}

// Kamp ateşi görselini grid sistemi içinde gösterecek basit bileşen
const SimpleCampfireAsset: React.FC<SimpleCampfireAssetProps> = ({ row, col }) => {
  // İzometrik grid için hesaplamalar
  const tileSize = 45;
  const offsetX = tileSize / 2;
  const offsetY = tileSize / 4;
  
  // Kare konumu
  const left = (col - row) * offsetX;
  const top = (col + row) * offsetY;
  
  // Görsel gösterimi için z-indeks
  const zIndex = row * 10 + col;
  
  return (
    <div style={{
      position: 'absolute',
      width: `${tileSize}px`,
      height: `${tileSize}px`,
      left: `${left}px`,
      top: `${top}px`,
      transform: 'rotateX(60deg) rotateZ(45deg)',
      backgroundColor: '#8B4513',
      cursor: 'pointer',
      zIndex: zIndex
    }}>
      <div style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <img 
          src={campfireImage}
          alt="Kamp Ateşi"
          style={{
            width: '80%',
            height: '80%',
            objectFit: 'contain',
            transform: 'rotateX(-60deg) rotateZ(-45deg)',
            imageRendering: 'pixelated'
          }}
        />
      </div>
    </div>
  );
};

export default SimpleCampfireAsset;