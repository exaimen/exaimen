import React, { useState, useEffect, useRef } from 'react';

interface Props {
  sessionTime: number;
  isCompleted: boolean;
}

export default function DuzOrangeGrid({ sessionTime, isCompleted }: Props) {
  // Canvas referansı
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Izgaranın boyutları
  const gridWidth = 24;
  const gridHeight = 24;
  const totalCells = gridWidth * gridHeight;
  
  // Piksel ölçüleri - daha büyük, tam merkeze yakınlaştırılmış
  const cellSize = 22;
  
  // Vurgulanmış hücre - tam doğrulukta tespit
  const [hoveredCell, setHoveredCell] = useState<{row: number, col: number} | null>(null);
  
  // Aktif hücre sayısı
  const [activeCount, setActiveCount] = useState(0);
  
  // Seçilen yapı tipi (null = yapı seçilmedi)
  const [selectedBuildingType, setSelectedBuildingType] = useState<string | null>(null);

  // Renkler
  const baseColor = '#f87c58';     // Turuncu grid rengi (ekran görüntüsüne uygun)
  const bgColor = '#d35f33';       // Koyu turuncu arka plan (ekran görüntüsüne uygun)
  const highlightColor = '#ffdb58'; // Sarı vurgulama
  const gridLineColor = '#a0522d'; // Grid çizgileri
  
  // Session ilerledikçe aktif hücre sayısını güncelle
  useEffect(() => {
    setActiveCount(Math.min(totalCells, Math.floor(sessionTime / 6)));
  }, [sessionTime, totalCells]);
  
  // Fare pozisyonundan hücre koordinatlarını hesapla - TAM DOĞRU VE KESİN TESPİT
  const getCellFromPosition = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    
    const rect = canvas.getBoundingClientRect();
    
    // Canvas içindeki koordinatlar
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    
    // İzometrik ızgarada tam kesin nokta hesaplama
    // Her kare için pozisyonu hesapla ve sadece tam içinde mi kontrol et - çok daha hassas tespit
    for (let row = 0; row < gridHeight; row++) {
      for (let col = 0; col < gridWidth; col++) {
        // İzometrik pozisyon hesaplama - daha yukarı taşınmış
        const centerX = canvas.width / 2 + (col - row) * cellSize / 2;
        const centerY = canvas.height / 2 - 100 + (col + row) * cellSize / 4;
        
        // Kare köşeleri (eşkenar dörtgen) - TAM SINIRLAR
        const corners = [
          { x: centerX, y: centerY - cellSize/4 },             // üst
          { x: centerX + cellSize/2, y: centerY },             // sağ
          { x: centerX, y: centerY + cellSize/4 },             // alt
          { x: centerX - cellSize/2, y: centerY }              // sol
        ];
        
        // Noktanın tam olarak kare içinde olup olmadığını kontrol et - kesin eşleşme
        if (isPointInPolygon(x, y, corners)) {
          return { row, col };
        }
      }
    }
    
    // Hiçbir kare ile eşleşme bulunamadı - fare hiçbir karenin üzerinde değil
    return null;
  };
  
  // Bir noktanın çokgen içinde olup olmadığını kontrol et - TAM HİTBOX
  const isPointInPolygon = (x: number, y: number, corners: {x: number, y: number}[]) => {
    // Ray-Casting algoritması - çok daha doğru tespit
    let inside = false;
    
    // Her kenar için kontrol et
    for (let i = 0, j = corners.length - 1; i < corners.length; j = i++) {
      // Yatay çizgi kesiyor mu kontrolü
      const intersect = ((corners[i].y > y) !== (corners[j].y > y))
          && (x < (corners[j].x - corners[i].x) * (y - corners[i].y) / (corners[j].y - corners[i].y) + corners[i].x);
      
      // Kesişme varsa durum değişir
      if (intersect) inside = !inside;
    }
    
    return inside;
  };
  
  // Canvas'a ızgara çiz 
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
    
    // İzometrik ızgara çiz
    for (let row = 0; row < gridHeight; row++) {
      for (let col = 0; col < gridWidth; col++) {
        const index = row * gridWidth + col;
        const isActive = index < activeCount;
        const isHovered = hoveredCell && hoveredCell.row === row && hoveredCell.col === col;
        
        // İzometrik pozisyon - daha yukarı taşınmış merkez
        const centerX = canvas.width / 2 + (col - row) * cellSize / 2;
        const centerY = canvas.height / 2 - 100 + (col + row) * cellSize / 4;
        
        // Renk belirle
        ctx.fillStyle = isHovered ? highlightColor : baseColor;
        
        // Karenin köşeleri (eşkenar dörtgen)
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - cellSize/4);              // üst
        ctx.lineTo(centerX + cellSize/2, centerY);              // sağ
        ctx.lineTo(centerX, centerY + cellSize/4);              // alt
        ctx.lineTo(centerX - cellSize/2, centerY);              // sol
        ctx.closePath();
        
        // Karenin içini doldur
        ctx.fill();
        
        // Kare kenarlıkları
        ctx.strokeStyle = gridLineColor;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    
    // Bilgi metni
    ctx.fillStyle = 'white';
    ctx.font = '12px sans-serif';
    ctx.fillText(`Aktif Hücreler: ${activeCount}/${totalCells}`, 10, 20);
    ctx.fillText(`Dönem: İnsanlığın Doğuşu`, 10, 40);
  };
  
  // Fare hareketlerini işle
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cell = getCellFromPosition(e.clientX, e.clientY);
    setHoveredCell(cell);
  };
  
  // Fareden çıkışı işle
  const handleMouseLeave = () => {
    setHoveredCell(null);
  };
  
  // Her render'da grid'i çiz
  useEffect(() => {
    drawGrid();
  }, [activeCount, hoveredCell]);
  
  // Canvas oluştuğunda ilk çizimi yap
  useEffect(() => {
    drawGrid();
  }, []);
  
  // Yapı seçim panelini temizle
  const handleClearSelection = () => {
    setSelectedBuildingType(null);
  };
  
  // Geri dönüş işlemi
  const handleGoBack = () => {
    setSelectedBuildingType(null);
  };
  
  // Yapı tiplerini tanımla
  const buildingTypes = [
    { id: 'building1', name: 'Ev', icon: '🏠' },
    { id: 'building2', name: 'Okul', icon: '🏫' },
    { id: 'building3', name: 'Hastane', icon: '🏥' },
    { id: 'building4', name: 'Fabrika', icon: '🏭' },
    { id: 'building5', name: 'Tapınak', icon: '🏛️' }
  ];

  return (
    <div className="w-full min-h-[600px] flex flex-col">
      {/* Yapı seçme paneli */}
      <div className="bg-white p-4 mb-4 rounded-lg shadow">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-bold">Yapı Seçimi</h3>
          <div>
            <button 
              onClick={handleGoBack} 
              className="px-2 py-1 bg-gray-200 rounded mr-2"
            >
              GERİ
            </button>
            <button 
              onClick={handleClearSelection} 
              className="px-2 py-1 bg-red-100 rounded"
            >
              Temizle
            </button>
          </div>
        </div>
        
        <div className="flex space-x-4">
          {buildingTypes.map(building => (
            <button
              key={building.id}
              onClick={() => setSelectedBuildingType(building.id)}
              className={`p-2 rounded border ${selectedBuildingType === building.id ? 'bg-blue-100 border-blue-500' : 'bg-gray-50 border-gray-300'}`}
            >
              <div className="text-2xl mb-1">{building.icon}</div>
              <div className="text-sm">{building.name}</div>
            </button>
          ))}
        </div>
        
        {selectedBuildingType && (
          <div className="mt-2 text-sm text-gray-600">
            Seçilen yapı: {buildingTypes.find(b => b.id === selectedBuildingType)?.name}
          </div>
        )}
      </div>
      
      {/* Grid - Bu kısma hiç dokunmuyoruz */}
      <div className="flex-1 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={650}
          height={500}
          className="max-w-full h-auto border border-amber-900 rounded-lg"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        />
      </div>
    </div>
  );
}