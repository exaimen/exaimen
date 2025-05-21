import React from 'react';
import campfireImage from "../assets/campfire.jpg";

interface CampfireAssetProps {
  row: number;
  col: number;
}

/**
 * Kamp ateşi varlığı - izometrik grid için özel bileşen
 * Grid sistemi içinde doğru konumlandırma için row ve col alır
 */
const CampfireAsset: React.FC<CampfireAssetProps> = ({ row, col }) => {
  // İzometrik grid hesaplamaları
  const tileSize = 45;
  const offsetX = tileSize / 2;
  const offsetY = tileSize / 4;
  const isoX = (col - row) * offsetX;
  const isoY = (col + row) * offsetY;
  const zIndex = row * 10 + col;

  return (
    <div 
      style={{
        position: 'absolute',
        width: `${tileSize}px`,
        height: `${tileSize}px`,
        left: `${isoX}px`,
        top: `${isoY}px`,
        backgroundColor: '#8B4513', // Zemin rengi
        transform: 'rotateX(60deg) rotateZ(45deg)',
        transformStyle: 'preserve-3d',
        zIndex: zIndex,
        boxShadow: 'none',
        overflow: 'hidden'
      }}
    >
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
            transform: 'rotateX(-60deg) rotateZ(-45deg) translateY(-5px)',
            imageRendering: 'pixelated',
            pointerEvents: 'none'
          }}
        />
      </div>
    </div>
  );
};

export default CampfireAsset;