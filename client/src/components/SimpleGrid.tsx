import React, { useState, useEffect, useRef } from 'react';

interface SimpleGridProps {
  sessionTime: number;
  isCompleted: boolean;
}

export default function SimpleGrid({ sessionTime, isCompleted }: SimpleGridProps) {
  // Canvas referansı
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Temel ızgara boyutları
  const gridSize = 12; // 12x12
  const cellSize = 56;  // Piksel boyutu
  
  // Renkler
  const baseColor = '#f87c58';    // Turuncu grid rengi
  const bgColor = '#d35f33';      // Koyu turuncu arka plan
  const highlightColor = '#ffdb58'; // Sarı vurgulama
  
  // Aktif hücre sayısını yönet
  const [activeCount, setActiveCount] = useState(0);
  const [hoveredCell, setHoveredCell] = useState<{row: number, col: number} | null>(null);
  
  // Aktif hücre sayısını oturum süresine göre ayarla
  useEffect(() => {
    const calculatedCount = Math.min(gridSize * gridSize, Math.floor(sessionTime / 6));
    setActiveCount(Math.max(0, calculatedCount));
  }, [sessionTime, gridSize]);
  
  // Fareyi takip et
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Grid üzerindeki konumu hesapla
    const cellWidth = canvas.width / gridSize;
    const cellHeight = canvas.height / gridSize;
    
    const col = Math.floor(x / cellWidth);
    const row = Math.floor(y / cellHeight);
    
    if (col >= 0 && col < gridSize && row >= 0 && row < gridSize) {
      setHoveredCell({ row, col });
    } else {
      setHoveredCell(null);
    }
  };
  
  const handleMouseLeave = () => {
    setHoveredCell(null);
  };
  
  // Izgarayı çiz
  const drawGrid = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Canvas'ı temizle
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Arkaplan
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Hücre boyutları
    const cellWidth = canvas.width / gridSize;
    const cellHeight = canvas.height / gridSize;
    
    // Izgarayı çiz
    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        const index = row * gridSize + col;
        const isActive = index < activeCount;
        const isHovered = hoveredCell && hoveredCell.row === row && hoveredCell.col === col;
        
        // Hücre rengini belirle
        ctx.fillStyle = isHovered ? highlightColor : baseColor;
        
        // Sadece aktif hücreleri çiz
        if (isActive) {
          // Hücreyi çiz - biraz boşluk bırakarak
          ctx.fillRect(
            col * cellWidth + 2, 
            row * cellHeight + 2, 
            cellWidth - 4, 
            cellHeight - 4
          );
          
          // İnşa durumunu göster
          if (sessionTime > 60 * 60) { // 1 saat
            // Bina tamamlandı
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(col * cellWidth + cellWidth/2, row * cellHeight + 10);
            ctx.lineTo(col * cellWidth + cellWidth - 10, row * cellHeight + cellHeight/2);
            ctx.lineTo(col * cellWidth + cellWidth/2, row * cellHeight + cellHeight - 10);
            ctx.lineTo(col * cellWidth + 10, row * cellHeight + cellHeight/2);
            ctx.closePath();
            ctx.fill();
          } else if (sessionTime > 30 * 60) { // 30 dakika
            // Kısmen tamamlandı
            ctx.fillStyle = 'rgba(255,255,255,0.7)';
            ctx.beginPath();
            ctx.arc(
              col * cellWidth + cellWidth/2,
              row * cellHeight + cellHeight/2,
              cellWidth/4,
              0,
              Math.PI * 2
            );
            ctx.fill();
          } else if (sessionTime > 0) {
            // Yapım aşamasında
            ctx.strokeStyle = 'rgba(255,255,255,0.5)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(
              col * cellWidth + cellWidth/2,
              row * cellHeight + cellHeight/2,
              cellWidth/4,
              0,
              Math.PI * 2 * (sessionTime / (30 * 60))
            );
            ctx.stroke();
          }
        }
      }
    }
    
    // Grid çizgileri
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1;
    
    // Yatay çizgiler
    for (let i = 0; i <= gridSize; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * cellHeight);
      ctx.lineTo(canvas.width, i * cellHeight);
      ctx.stroke();
    }
    
    // Dikey çizgiler
    for (let i = 0; i <= gridSize; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellWidth, 0);
      ctx.lineTo(i * cellWidth, canvas.height);
      ctx.stroke();
    }
    
    // Bilgi paneli
    const labelWidth = 200;
    const labelHeight = 60;
    const labelX = 10;
    const labelY = 10;
    
    // Panel arka planı
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(labelX, labelY, labelWidth, labelHeight);
    
    // Panel içeriği
    ctx.fillStyle = 'white';
    ctx.font = 'bold 14px Arial';
    ctx.fillText(`Aktif Pikseller: ${activeCount}/${gridSize*gridSize}`, labelX + 10, labelY + 20);
    
    // Oturum süresi (dakika:saniye)
    const minutes = Math.floor(sessionTime / 60);
    const seconds = sessionTime % 60;
    ctx.fillText(
      `Oturum Süresi: ${minutes}:${seconds.toString().padStart(2, '0')}`, 
      labelX + 10, 
      labelY + 40
    );
  };
  
  // Grid'i düzenli olarak güncelle
  useEffect(() => {
    drawGrid();
  }, [activeCount, hoveredCell, sessionTime]);
  
  // İlk yükleme
  useEffect(() => {
    drawGrid();
    
    // Pencere boyutu değişince grid'i yeniden çiz
    const handleResize = () => {
      drawGrid();
    };
    
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);
  
  return (
    <div className="w-full flex flex-col items-center">
      <div className="relative overflow-hidden rounded-lg shadow-lg" style={{width: gridSize * cellSize, height: gridSize * cellSize}}>
        <canvas 
          ref={canvasRef} 
          width={gridSize * cellSize} 
          height={gridSize * cellSize}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="w-full h-full"
        />
      </div>
      <div className="mt-4 text-center text-sm text-gray-600">
        <p>{isCompleted ? "Oturum tamamlandı!" : "Odaklanma için piksel inşaatı devam ediyor..."}</p>
        <p className="mt-1 font-medium">
          {sessionTime >= 3600 ? "3 saat: 3 bina + VIP yapılar! (50 Coin)" : 
           sessionTime >= 7200 ? "2 saat: 2 bina inşaatı tamamlandı! (35 Coin)" : 
           sessionTime >= 3600 ? "1 saat: 1 bina inşaatı tamamlandı! (15 Coin)" : 
           "Hedef: En az 1 saat odaklanma ile ilk binanızı tamamlayın!"}
        </p>
      </div>
    </div>
  );
}