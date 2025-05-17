import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";

/**
 * Basit izometrik grid test sayfası
 * 600 etkileşimli piksel içeren sade izometrik görünüm
 */
export default function IsoGridTest() {
  // Aktif piksel sayacı
  const [activePixels, setActivePixels] = useState<number>(0);
  // Vurgulanan piksel indeksi
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);

  // Grid boyutları - 24x25 = 600 piksel
  const GRID_WIDTH = 24;
  const GRID_HEIGHT = 25;
  
  // Zeminin kızıl toprak renkleri
  const colors = {
    base: "#E25822",       // Ana kızıl toprak rengi
    light: "#F47443",     // Açık vurgu
    dark: "#B7410E",      // Koyu gölge
    highlight: "#FFAA33", // Vurgulanan piksel
    grid: "#CC4422"       // Grid çizgileri
  };

  // İzometrik grid 
  const createIsometricGrid = () => {
    const grid = [];
    let count = 0;
    
    // 24x25 = 600 piksel
    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (let x = 0; x < GRID_WIDTH; x++) {
        // Her piksel için özellikler
        const isEven = (x + y) % 2 === 0;
        const elevation = Math.random() > 0.85 ? Math.floor(Math.random() * 3) + 1 : 0;
        const isNaturalFeature = Math.random() > 0.95;
        const featureType = isNaturalFeature ? 
          ['skull', 'rock', 'pit', 'waterfall'][Math.floor(Math.random() * 4)] : null;
        
        grid.push({
          id: count++,
          x,
          y,
          // Piksel koordinatları
          xPos: (x - y) * 16,
          yPos: (x + y) * 8,
          // Görsel özellikler
          elevation,
          color: isEven ? colors.base : colors.dark,
          featureType
        });
      }
    }
    
    return grid;
  };
  
  const [grid, setGrid] = useState(createIsometricGrid());
  
  // Sayfaya ilk girişte aktif piksel sayısını ayarla
  useEffect(() => {
    setActivePixels(grid.length); // Tüm pikseller aktif (600)
  }, [grid]);
  
  // Piksel üzerine gelindiğinde
  const handlePixelHover = (index: number) => {
    setHighlightedIndex(index);
  };
  
  // Piksel üzerinden ayrıldığında
  const handlePixelLeave = () => {
    setHighlightedIndex(null);
  };
  
  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <h1 className="text-3xl font-bold mb-4">İzometrik Grid - İnsanlığın Doğuşu</h1>
      
      <Card className="p-4 bg-white shadow-lg rounded-lg mb-4">
        <div className="mb-2">Aktif Pikseller: {activePixels} / 600</div>
        
        {/* İzometrik grid container */}
        <div 
          className="iso-grid-container relative w-full h-[600px] overflow-hidden bg-[#FFAA33]"
          style={{ backgroundColor: colors.base }}
        >
          {/* Grid çizgileri */}
          <svg 
            width="100%" 
            height="100%" 
            className="absolute top-0 left-0 pointer-events-none"
            style={{ opacity: 0.3 }}
          >
            {/* Yatay grid çizgileri */}
            {Array.from({ length: GRID_HEIGHT + 1 }).map((_, i) => (
              <line
                key={`h-${i}`}
                x1="0"
                y1={i * (600 / GRID_HEIGHT)}
                x2="100%"
                y2={i * (600 / GRID_HEIGHT)}
                stroke={colors.grid}
                strokeWidth="1"
              />
            ))}
            
            {/* Dikey grid çizgileri */}
            {Array.from({ length: GRID_WIDTH + 1 }).map((_, i) => (
              <line
                key={`v-${i}`}
                x1={i * (100 / GRID_WIDTH) + "%"}
                y1="0"
                x2={i * (100 / GRID_WIDTH) + "%"}
                y2="100%"
                stroke={colors.grid}
                strokeWidth="1"
              />
            ))}
          </svg>
          
          {/* İzometrik grid piksel konteynerı - merkeze hizalanmış */}
          <div className="absolute" style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
            {/* İzometrik görünümlü pikseller */}
            {grid.map((pixel, index) => {
              // Piksel doğal özelliği varsa özel stilini belirle
              let specialStyle = {};
              let featureContent = null;
              
              if (pixel.featureType === 'skull') {
                specialStyle = { 
                  backgroundColor: '#D2B48C',
                  border: '1px solid #8B4513'
                };
                featureContent = (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-[8px] text-[#382218]">☠</div>
                  </div>
                );
              } else if (pixel.featureType === 'rock') {
                specialStyle = { 
                  backgroundColor: '#A0522D',
                  border: '1px solid #8B4513'
                };
              } else if (pixel.featureType === 'pit') {
                specialStyle = { 
                  backgroundColor: '#1C110C',
                  border: '1px solid #000000'
                };
              } else if (pixel.featureType === 'waterfall') {
                specialStyle = { 
                  backgroundColor: '#4682B4',
                  border: '1px solid #27506B'
                };
              }
              
              return (
                <div
                  key={pixel.id}
                  className="absolute cursor-pointer transition-all duration-200"
                  style={{
                    width: '32px',
                    height: '16px',
                    left: pixel.xPos,
                    top: pixel.yPos - (pixel.elevation * 5),
                    backgroundColor: highlightedIndex === index ? colors.highlight : pixel.color,
                    transform: 'rotateX(60deg) rotateZ(45deg)',
                    transformOrigin: 'center center',
                    boxShadow: pixel.elevation > 0 ? `0 ${pixel.elevation * 2}px 0 rgba(0,0,0,0.2)` : 'none',
                    border: '1px solid ' + colors.grid,
                    zIndex: pixel.y + pixel.x,
                    ...specialStyle
                  }}
                  onMouseEnter={() => handlePixelHover(index)}
                  onMouseLeave={handlePixelLeave}
                >
                  {featureContent}
                </div>
              );
            })}
          </div>
        </div>
      </Card>
      
      <Card className="p-4 bg-white shadow-lg rounded-lg">
        <h2 className="text-xl font-bold mb-2">Doğal Unsurlar Açıklamaları</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center">
            <div className="w-4 h-4 mr-2" style={{ backgroundColor: '#D2B48C', border: '1px solid #8B4513' }}></div>
            <span>Hayvan Kafatası</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 mr-2" style={{ backgroundColor: '#A0522D', border: '1px solid #8B4513' }}></div>
            <span>Kayalık Tepeler</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 mr-2" style={{ backgroundColor: '#1C110C', border: '1px solid #000000' }}></div>
            <span>Mağara/Çukur</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 mr-2" style={{ backgroundColor: '#4682B4', border: '1px solid #27506B' }}></div>
            <span>Şelale/Su Birikintisi</span>
          </div>
        </div>
      </Card>
    </div>
  );
}