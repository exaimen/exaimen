import React, { useState } from 'react';

interface Props {
  sessionTime: number;
  isCompleted: boolean;
  selectedBuildings?: {row: number, col: number, type: string}[];
  selectionMode?: boolean;
  onSelectBuilding?: (row: number, col: number, type: string) => void;
  buildingProgress?: number;
}

export default function DuzOrangeGrid({ 
  sessionTime, 
  isCompleted,
  selectedBuildings = [], 
  selectionMode = false,
  onSelectBuilding = () => {},
  buildingProgress = 0
}: Props) {
  // Izgara boyutları - resme birebir uygun
  const gridWidth = 24;
  const gridHeight = 24;
  const totalCells = gridWidth * gridHeight;
  
  // Hover takibi
  const [hoveredCell, setHoveredCell] = useState<{x: number, y: number} | null>(null);
  
  // Renkler - birebir resme uygun
  const backgroundColor = '#B7410E'; // Koyu turuncu arka plan
  const gridColor = '#E25822';       // Turuncu grid rengi
  const highlightColor = '#FFDB58';  // Sarı vurgulama rengi
  const gridLineColor = '#A0522D';   // Grid çizgi rengi
  
  // Aktif kare sayısı (ilerlemeye göre)
  const activeCellCount = Math.min(totalCells, Math.floor(sessionTime / 6));
  
  // Grid oluştur
  const renderGrid = () => {
    const rows = [];
    
    for (let y = 0; y < gridHeight; y++) {
      const cols = [];
      
      for (let x = 0; x < gridWidth; x++) {
        const cellIndex = y * gridWidth + x;
        const isActive = cellIndex < activeCellCount;
        const isHovered = hoveredCell && hoveredCell.x === x && hoveredCell.y === y;
        
        cols.push(
          <div
            key={`cell-${x}-${y}`}
            className="grid-cell"
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: isHovered ? highlightColor : gridColor,
              border: `1px solid ${gridLineColor}`
            }}
            onMouseEnter={() => setHoveredCell({x, y})}
            onMouseLeave={() => setHoveredCell(null)}
          />
        );
      }
      
      rows.push(
        <div key={`row-${y}`} className="grid-row" style={{ display: 'flex' }}>
          {cols}
        </div>
      );
    }
    
    return rows;
  };
  
  return (
    <div className="flex flex-col items-center justify-center w-full h-full">
      {/* Tam olarak resme uygun düz turuncu grid */}
      <div 
        className="relative w-full h-[600px] overflow-hidden"
        style={{ backgroundColor }}
      >
        <div 
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
          style={{
            width: '80%',
            height: '80%',
            transform: 'perspective(800px) rotateX(60deg)',
            transformStyle: 'preserve-3d'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {renderGrid()}
          </div>
        </div>
        
        {/* Bilgi metni */}
        <div className="absolute top-4 left-4 text-white text-sm font-mono">
          <div>Aktif Kareler: {activeCellCount}/{totalCells}</div>
          <div>Dönem: İnsanlığın Doğuşu</div>
          {hoveredCell && (
            <div>Kare: ({hoveredCell.x}, {hoveredCell.y})</div>
          )}
        </div>
      </div>
    </div>
  );
}