import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import marsLandscapeImage from "../assets/mars-surface.png";

interface Props {
  sessionTime: number;
  isCompleted: boolean;
}

// Mars yüzeyindeki orijinal grid konumları
const GRID_ROWS = 8;
const GRID_COLS = 10;

// Orijinal grid karelerinin konumlarını ayarlayacak fonksiyon
const generateGridCoordinates = () => {
  const coordinates = [];
  
  // Görseldeki grid koordinatlarını 2D dizide tanımla
  // Görselde 8 satır, 10 sütunluk kare var
  // Her kare için [top, left, width, height] değerleri (yüzde cinsinden)
  const gridPositions = [
    // Satır 1 (en üstteki satır)
    [28, 19, 6.5, 5], [28, 26.5, 6.5, 5], [28, 34, 6.5, 5], [28, 41.5, 6.5, 5], [28, 49, 6.5, 5], 
    [28, 56.5, 6.5, 5], [28, 64, 6.5, 5], [28, 71.5, 6.5, 5], [28, 79, 6.5, 5], [28, 86.5, 6.5, 5],
    
    // Satır 2
    [34, 19.5, 6.5, 5], [34, 27, 6.5, 5], [34, 34.5, 6.5, 5], [34, 42, 6.5, 5], [34, 49.5, 6.5, 5], 
    [34, 57, 6.5, 5], [34, 64.5, 6.5, 5], [34, 72, 6.5, 5], [34, 79.5, 6.5, 5], [34, 87, 6.5, 5],
    
    // Satır 3
    [40, 20, 6.5, 5], [40, 27.5, 6.5, 5], [40, 35, 6.5, 5], [40, 42.5, 6.5, 5], [40, 50, 6.5, 5], 
    [40, 57.5, 6.5, 5], [40, 65, 6.5, 5], [40, 72.5, 6.5, 5], [40, 80, 6.5, 5], [40, 87.5, 6.5, 5],
    
    // Satır 4
    [46, 20.5, 6.5, 5], [46, 28, 6.5, 5], [46, 35.5, 6.5, 5], [46, 43, 6.5, 5], [46, 50.5, 6.5, 5], 
    [46, 58, 6.5, 5], [46, 65.5, 6.5, 5], [46, 73, 6.5, 5], [46, 80.5, 6.5, 5], [46, 88, 6.5, 5],
    
    // Satır 5
    [52, 21, 6.5, 5], [52, 28.5, 6.5, 5], [52, 36, 6.5, 5], [52, 43.5, 6.5, 5], [52, 51, 6.5, 5], 
    [52, 58.5, 6.5, 5], [52, 66, 6.5, 5], [52, 73.5, 6.5, 5], [52, 81, 6.5, 5], [52, 88.5, 6.5, 5],
    
    // Satır 6
    [58, 21.5, 6.5, 5], [58, 29, 6.5, 5], [58, 36.5, 6.5, 5], [58, 44, 6.5, 5], [58, 51.5, 6.5, 5], 
    [58, 59, 6.5, 5], [58, 66.5, 6.5, 5], [58, 74, 6.5, 5], [58, 81.5, 6.5, 5], [58, 89, 6.5, 5],
    
    // Satır 7
    [64, 22, 6.5, 5], [64, 29.5, 6.5, 5], [64, 37, 6.5, 5], [64, 44.5, 6.5, 5], [64, 52, 6.5, 5], 
    [64, 59.5, 6.5, 5], [64, 67, 6.5, 5], [64, 74.5, 6.5, 5], [64, 82, 6.5, 5], [64, 89.5, 6.5, 5],
    
    // Satır 8 (en alttaki satır)
    [70, 22.5, 6.5, 5], [70, 30, 6.5, 5], [70, 37.5, 6.5, 5], [70, 45, 6.5, 5], [70, 52.5, 6.5, 5], 
    [70, 60, 6.5, 5], [70, 67.5, 6.5, 5], [70, 75, 6.5, 5], [70, 82.5, 6.5, 5], [70, 90, 6.5, 5]
  ];
  
  // Koordinat dizisini oluştur
  let index = 0;
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      // Görseldeki grid konumunu al
      const [top, left, width, height] = gridPositions[index];
      
      coordinates.push({
        row,
        col,
        topPercent: top,
        leftPercent: left,
        widthPercent: width,
        heightPercent: height,
        active: false
      });
      
      index++;
    }
  }
  
  return coordinates;
};

const FocusCityBuilder: React.FC<Props> = ({ sessionTime, isCompleted }) => {
  const [gridCells, setGridCells] = useState(generateGridCoordinates());
  
  useEffect(() => {
    // Odaklanma süresine bağlı olarak aktif kare sayısını hesapla
    const activeCellCount = Math.min(
      gridCells.length, 
      Math.floor(sessionTime / 60) // Her 1 dakika için 1 kare
    );
    
    // Belirli sayıda kareyi aktif hale getir
    const updatedCells = gridCells.map((cell, index) => ({
      ...cell,
      active: index < activeCellCount
    }));
    
    setGridCells(updatedCells);
  }, [sessionTime]);
  
  // Her karenin üzerine gelindiğinde tetiklenecek fonksiyon
  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>, isActive: boolean) => {
    if (isActive) {
      e.currentTarget.style.border = '1px solid rgba(255, 255, 255, 0.3)';
    }
  };
  
  // Her kareden çıkıldığında tetiklenecek fonksiyon
  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.border = 'none';
  };
  
  return (
    <Card className="mt-4 border-none shadow-none overflow-hidden">
      <CardContent className="p-0">
        <div className="relative">
          <div className="relative rounded-lg overflow-hidden h-[min(calc(100vh-250px),550px)] sm:h-[450px] md:h-[500px] lg:h-[550px]">
            {/* Mars yüzeyi resmi arkaplan olarak */}
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ 
                backgroundImage: `url(${marsLandscapeImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            />
            
            {/* Görselin üzerinde orijinal grid yerleşimi için görünmez overlay */}
            <div className="absolute inset-0">
              {gridCells.map((cell, index) => (
                <div
                  key={index}
                  className="absolute cursor-pointer transition-all duration-200"
                  style={{
                    top: `${cell.topPercent}%`,
                    left: `${cell.leftPercent}%`,
                    width: `${cell.widthPercent}%`,
                    height: `${cell.heightPercent}%`,
                    zIndex: 10
                  }}
                  onClick={() => console.log(`Mars yüzeyinde kare tıklandı: Satır ${cell.row}, Sütun ${cell.col}`)}
                  onMouseEnter={(e) => handleMouseEnter(e, cell.active)}
                  onMouseLeave={handleMouseLeave}
                />
              ))}
            </div>
            
            {/* Tamamlandı göstergesi */}
            {isCompleted && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-black/30 backdrop-blur-sm p-4 rounded-md text-white text-xl font-bold animate-bounce">
                  Tamamlandı! 🎉
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FocusCityBuilder;
