import React from 'react';

interface IsometricGridProps {
  grid: Array<Array<any>>;
  onTileClick: (row: number, col: number) => void;
  readOnly?: boolean;
  offsetX?: number;
  offsetY?: number;
  zoomLevel?: number;
}

/**
 * Tamamen yeniden yazılmış isometrik ızgara bileşeni
 * Tüm kareler aynı boyutta ve tutarlı bir görünümde olacak şekilde tasarlandı
 */
export const IsometricGrid: React.FC<IsometricGridProps> = ({ 
  grid, 
  onTileClick, 
  readOnly = false,
  offsetX = 0,
  offsetY = 0,
  zoomLevel = 1
}) => {
  
  // Bina render etme fonksiyonu
  const renderBuilding = (building: any) => {
    if (!building) return null;
    
    // Seviyeye göre yükseklik
    const height = 20 + (building.level - 1) * 5;
    
    // Bina tipine göre render et
    switch (building.type) {
      case 'campfire':
        return (
          <div style={{ 
            position: 'absolute', 
            bottom: '50%',
            left: '25%',
            width: '50%', 
            height: `${height}px`,
            backgroundColor: '#FF4500',
            clipPath: 'polygon(50% 0%, 20% 100%, 80% 100%)',
            transformStyle: 'preserve-3d',
            transform: 'translateZ(5px)',
            zIndex: 10,
            boxShadow: '0 0 5px rgba(255, 69, 0, 0.7)'
          }} />
        );
      
      case 'hut':
        return (
          <>
            <div style={{ 
              position: 'absolute', 
              bottom: '20%',
              left: '20%',
              width: '60%', 
              height: `${height}px`,
              backgroundColor: '#8B5A2B',
              transformStyle: 'preserve-3d',
              transform: 'translateZ(2px)',
              zIndex: 10
            }} />
            <div style={{ 
              position: 'absolute', 
              bottom: `calc(20% + ${height}px)`,
              left: '15%',
              width: '70%', 
              height: `${height/2}px`,
              backgroundColor: '#654321',
              clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)',
              transformStyle: 'preserve-3d',
              transform: 'translateZ(3px)',
              zIndex: 11
            }} />
          </>
        );
        
      case 'totem':
        return (
          <div style={{ 
            position: 'absolute', 
            bottom: '20%',
            left: '40%',
            width: '20%', 
            height: `${height * 1.5}px`,
            backgroundColor: '#A0522D',
            transformStyle: 'preserve-3d',
            transform: 'translateZ(2px)',
            zIndex: 10
          }} />
        );
        
      default:
        return (
          <div style={{ 
            position: 'absolute', 
            bottom: '20%',
            left: '20%',
            width: '60%', 
            height: `${height}px`,
            backgroundColor: '#8B4513',
            transformStyle: 'preserve-3d',
            transform: 'translateZ(2px)',
            zIndex: 10
          }} />
        );
    }
  };
  
  // Tüm kareleri render etme fonksiyonu
  const renderAllTiles = () => {
    const tiles = [];
    const tileSize = 40; // Sabit ve daha küçük karo boyutu
    
    // 10x10 grid için tüm kareleri oluştur
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        const building = grid[row][col];
        const isEven = (row + col) % 2 === 0;
        
        // İsometrik pozisyon hesaplama (tam sayılar)
        const isoX = (col - row) * 20; // Sabit ofset
        const isoY = (col + row) * 10; // Sabit ofset
        
        tiles.push(
          <div 
            key={`tile-${row}-${col}`}
            style={{
              position: 'absolute',
              width: `${tileSize}px`,
              height: `${tileSize}px`,
              left: `${isoX}px`,
              top: `${isoY}px`,
              backgroundColor: isEven ? '#9c7e47' : '#8d734f',
              cursor: readOnly ? (building ? 'pointer' : 'default') : 'pointer',
              zIndex: row + col,
              border: '1px solid rgba(0,0,0,0.4)',
              boxShadow: '0 0 1px rgba(0,0,0,0.3)',
              transformStyle: 'preserve-3d',
              transform: 'rotateX(60deg) rotateZ(45deg)',
            }}
            onClick={() => onTileClick(row, col)}
          >
            {building && renderBuilding(building)}
          </div>
        );
      }
    }
    
    return tiles;
  };
  
  return (
    <div
      style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: `translate(-50%, -50%) scale(${zoomLevel}) translate(${offsetX}px, ${offsetY}px)`,
        transformStyle: 'preserve-3d',
        willChange: 'transform',
      }}
    >
      {renderAllTiles()}
    </div>
  );
};

export default IsometricGrid;