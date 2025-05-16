import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import marsLandscapeImage from "../assets/mars-surface.png";

interface Props {
  sessionTime: number;
  isCompleted: boolean;
}

const FocusCityBuilder: React.FC<Props> = ({ sessionTime, isCompleted }) => {
  const [grid, setGrid] = useState<Array<Array<number>>>([]);
  const gridSize = 20;
  
  useEffect(() => {
    // Her bir kareye zaman değeri atama
    const newGrid = Array(gridSize).fill(0).map(() => 
      Array(gridSize).fill(0).map(() => 0)
    );
    
    // Odaklanma süresine bağlı olarak kare sayısını hesapla
    const completedSquares = Math.min(
      gridSize * gridSize,
      Math.floor(sessionTime / 60) // Her 1 dakika için 1 kare
    );
    
    // Kareleri doldur
    let filledSquares = 0;
    for (let row = 0; row < gridSize && filledSquares < completedSquares; row++) {
      for (let col = 0; col < gridSize && filledSquares < completedSquares; col++) {
        newGrid[row][col] = 1;
        filledSquares++;
      }
    }
    
    setGrid(newGrid);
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
            
            {/* Grid overlay - Mars yüzeyinde sadece kareler */}
            <div 
              className="absolute inset-0 flex items-center justify-center"
              style={{ perspective: '800px' }}
            >
              <div className="relative w-[90%] max-w-4xl" style={{transform: 'perspective(800px) rotateX(20deg)'}}>
                <div className="grid grid-cols-20 gap-0.5">
                  {grid.map((row, rowIndex) => 
                    row.map((cell, colIndex) => (
                      <div 
                        key={`${rowIndex}-${colIndex}`}
                        className={`
                          aspect-square border transition-all duration-300
                          ${cell === 1 ? 'border-white/30 bg-white/5 hover:bg-white/20' : 'border-white/20 hover:border-white/40'}
                          cursor-pointer
                        `}
                        onClick={() => console.log(`Kare tıklandı: ${rowIndex}-${colIndex}`)}
                      />
                    ))
                  )}
                </div>
              </div>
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
