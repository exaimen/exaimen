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
  
  // Perspektif açıyla grid oluşturma
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      // Arka kısımlar için perspektif açıyı daha belirgin yap
      const perspectiveShiftX = (row / GRID_ROWS) * 3; // Üst sıralarda daha küçük
      
      coordinates.push({
        row,
        col,
        // Perspektif açıyı hesapla - uzakta olanlar daha küçük ve yukarıda görünmeli
        topPercent: 40 + (row * (50 / GRID_ROWS)), // Yükseklik konumu
        leftPercent: 15 + perspectiveShiftX + (col * (70 / GRID_COLS)), // Yatay konum
        widthPercent: 7 - (row * 0.5), // Uzaktakiler daha küçük
        heightPercent: 6 - (row * 0.5), // Uzaktakiler daha küçük
        active: false
      });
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
  
  return (
    <Card className="mt-4 border-none shadow-none overflow-hidden">
      <CardContent className="p-0">
        <div className="relative">
          {/* Mars Yüzeyi Görüntüsü - Tam olarak istenen resim */}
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
                  className={`
                    absolute cursor-pointer transition-all duration-200
                    ${cell.active ? 'hover:ring-2 hover:ring-white/40' : 'hover:ring-1 hover:ring-white/20'}
                  `}
                  style={{
                    top: `${cell.topPercent}%`,
                    left: `${cell.leftPercent}%`,
                    width: `${cell.widthPercent}%`,
                    height: `${cell.heightPercent}%`,
                    zIndex: 10
                  }}
                  onClick={() => console.log(`Mars yüzeyinde kare tıklandı: Satır ${cell.row}, Sütun ${cell.col}`)}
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
