import React from 'react';
import campfireImage from "../assets/campfire.jpg";

interface CampfireAssetProps {
  row: number;
  col: number;
}

/**
 * İzometrik grid sistemi içinde kamp ateşi varlığı bileşeni
 */
const CampfireAsset: React.FC<CampfireAssetProps> = ({ row, col }) => {
  // İzometrik grid hesaplamaları
  const tileSize = 45;
  const offsetX = tileSize / 2;
  const offsetY = tileSize / 4;
  
  // Karenin konumlanması
  const isoX = (col - row) * offsetX;
  const isoY = (col + row) * offsetY;
  
  // Z-index hesaplama (uzaktaki kareler altta)
  const zIndex = row * 10 + col;
  
  return (
    <div 
      className="isometric-tile"
      style={{
        position: 'absolute',
        width: `${tileSize}px`,
        height: `${tileSize}px`,
        left: `${isoX}px`,
        top: `${isoY}px`,
        transform: 'rotateX(60deg) rotateZ(45deg)',
        backgroundColor: '#8B4513', // Toprak rengi
        transformStyle: 'preserve-3d',
        zIndex: zIndex
      }}
    >
      {/* Kamp ateşi görselinin izometrik dönüşüm ile gösterimi */}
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
    </div>
  );
};

export default CampfireAsset;