import React, { useState, useEffect } from 'react';

interface Props {
  sessionTime: number;
  isCompleted: boolean;
}

/**
 * Basit izometrik grid
 * Sadece düz kızıl toprak üzerinde piksellerle etkileşim
 */
export default function SimpleIsoGrid({ sessionTime, isCompleted }: Props) {
  // Temel değerler
  const gridWidth = 24;
  const gridHeight = 25;
  const totalPixels = gridWidth * gridHeight; // 600 piksel
  
  // Renkler
  const groundColor = "#B7410E"; // Kızıl toprak rengi
  const groundLightColor = "#E25822"; // Açık kızıl toprak rengi
  const gridLineColor = "#9A3B0B"; // Grid çizgileri
  const highlightColor = "#FFAA33"; // Fare üzerindeyken vurgulama rengi
  
  // Hover izleme
  const [hoverPos, setHoverPos] = useState<{row: number, col: number} | null>(null);
  
  // Aktif piksel sayısı - zaman ilerledikçe
  const [activePixelCount, setActivePixelCount] = useState(0);
  
  // Her 10 saniyede bir aktif piksel sayısını güncelle
  useEffect(() => {
    const activeCount = Math.min(totalPixels, Math.floor(sessionTime / 6));
    setActivePixelCount(activeCount);
  }, [sessionTime]);
  
  // Fare olayları
  const handleMouseMove = (row: number, col: number) => {
    setHoverPos({ row, col });
  };
  
  const handleMouseLeave = () => {
    setHoverPos(null);
  };
  
  // Izometrik grid içeriğini oluştur
  const renderIsoGrid = () => {
    const rows = [];
    let pixelCount = 0;
    
    for (let row = 0; row < gridHeight; row++) {
      const cols = [];
      
      for (let col = 0; col < gridWidth; col++) {
        // Piksel indeksi
        const pixelIndex = row * gridWidth + col;
        // Aktif mi?
        const isActive = pixelIndex < activePixelCount;
        // Fare üzerinde mi?
        const isHovered = hoverPos && hoverPos.row === row && hoverPos.col === col;
        // Rengi belirle
        const bgColor = isHovered ? highlightColor : (isActive ? groundLightColor : groundColor);
        
        // Piksel stili
        const style = {
          backgroundColor: bgColor,
          transform: `translate(${(col - row) * 16}px, ${(col + row) * 8}px)`,
          border: `1px solid ${gridLineColor}`,
          width: '32px', 
          height: '16px',
          position: 'absolute' as 'absolute',
          transformOrigin: 'center center',
          zIndex: row + col,
          boxShadow: isHovered ? '0 0 5px rgba(255, 170, 51, 0.7)' : 'none'
        };
        
        cols.push(
          <div
            key={`pixel-${row}-${col}`}
            className="iso-pixel"
            style={style}
            onMouseEnter={() => handleMouseMove(row, col)}
          />
        );
        
        pixelCount++;
      }
      
      rows.push(cols);
    }
    
    return rows;
  };
  
  return (
    <div 
      className="iso-grid-container relative w-full h-[600px] bg-[#B7410E] overflow-hidden"
      onMouseLeave={handleMouseLeave}
    >
      {/* Merkez offset ile izometrik grid */}
      <div 
        className="iso-grid absolute"
        style={{ 
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)'
        }}
      >
        {renderIsoGrid()}
      </div>
      
      {/* Bilgi metni */}
      <div className="absolute top-4 left-4 text-white text-sm font-mono">
        <div>Aktif Pikseller: {activePixelCount}/600</div>
        <div>Dönem: İnsanlığın Doğuşu</div>
        {hoverPos && (
          <div>Piksel: ({hoverPos.col}, {hoverPos.row})</div>
        )}
      </div>
    </div>
  );
}