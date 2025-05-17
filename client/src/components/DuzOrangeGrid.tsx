import React, { useState, useEffect, useRef } from 'react';

// Props tipi
interface Props {
  sessionTime: number;
  isCompleted: boolean;
  selectedBuildings?: {row: number, col: number, type: string}[];
  selectionMode?: boolean;
  onSelectBuilding?: (row: number, col: number, type: string) => void;
  buildingProgress?: number;
}

// Çağların tanımları
const ages = [
  {
    id: 0,
    name: "İLK ÇAĞ",
    subtitle: "İNSANLIĞIN DOĞUŞU",
    color: "#d35f33", // Turuncu tema
    unlockXP: 0,
    description: "İnsanlığın ilk adımları ve medeniyet başlangıcı.",
    periods: [
      {
        id: 0,
        name: "İlk İnsanlar",
        unlockXP: 0
      },
      {
        id: 1,
        name: "Avcı-Toplayıcılar", 
        unlockXP: 100
      },
      {
        id: 2,
        name: "Tarım Devrimi",
        unlockXP: 250
      }
    ]
  }
];

// Bina tipleri - ekran görüntüsüne göre
const buildingTypes = [
  {
    id: 'hut-1',
    name: 'Mağara Sığınağı',
    age: 0,
    period: 0,
    cost: 10,
    buildTime: 10,
    xp: 5,
    modelId: 1,
    features: ['barınma', 'basit'],
    description: 'İlk insanların yaşam alanı',
    unlockXP: 0
  },
  {
    id: 'fire-1',
    name: 'Toplaşık Şömine',
    age: 0,
    period: 0,
    cost: 15,
    buildTime: 15,
    xp: 8,
    modelId: 2,
    features: ['ateş', 'ısınma', 'pişirme'],
    description: 'İnsanlığın ilk teknolojik buluşu',
    unlockXP: 10
  },
  {
    id: 'gather-1',
    name: 'Silo', 
    age: 0,
    period: 1,
    cost: 20,
    buildTime: 20,
    xp: 12,
    modelId: 3,
    features: ['depolama', 'yiyecek'],
    description: 'Besinlerin saklandığı yapı',
    unlockXP: 100
  },
  {
    id: 'hunt-1',
    name: 'İlk Yerleşim',
    age: 0,
    period: 1,
    cost: 25,
    buildTime: 25,
    xp: 15,
    modelId: 4,
    features: ['topluluk', 'yerleşim'],
    description: 'Yerleşik hayata geçiş',
    unlockXP: 120
  },
  {
    id: 'hut-2',
    name: 'Öğr. Salonları',
    age: 0,
    period: 2,
    cost: 30,
    buildTime: 30,
    xp: 20,
    modelId: 5,
    features: ['eğitim', 'kültür'],
    description: 'Toplu öğrenme alanları',
    unlockXP: 200
  },
  {
    id: 'fire-2',
    name: 'Kabile Topluluğu',
    age: 0,
    period: 2,
    cost: 35,
    buildTime: 35,
    xp: 25,
    modelId: 6,
    features: ['yönetim', 'topluluk'],
    description: 'İlk organize topluluk',
    unlockXP: 220
  },
  {
    id: 'hunt-2',
    name: 'Yönetim Odası',
    age: 0,
    period: 3,
    cost: 40,
    buildTime: 40,
    xp: 30,
    modelId: 7,
    features: ['karar', 'toplantı'],
    description: 'İlk yönetim merkezi',
    unlockXP: 300
  }
];

export default function DuzOrangeGrid({ 
  sessionTime, 
  isCompleted, 
  selectedBuildings = [], 
  selectionMode = false,
  onSelectBuilding = () => {},
  buildingProgress = 0
}: Props) {
  // Canvas referansı
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Izgara boyutları - piksel sayısı 144 olarak ayarlandı (12x12)
  const gridSize = 12; 
  const gridWidth = gridSize; 
  const gridHeight = gridSize; 
  const totalCells = gridWidth * gridHeight;
  
  // Piksel ölçüleri
  const cellSize = 56;
  
  // Vurgulanmış hücre
  const [hoveredCell, setHoveredCell] = useState<{row: number, col: number} | null>(null);
  
  // Fare üzerinde olan bina bilgisi
  const [hoveredBuilding, setHoveredBuilding] = useState<{row: number, col: number, type: string} | null>(null);
  
  // Aktif hücre sayısı
  const [activeCount, setActiveCount] = useState(144);
  
  // Oyun ilerleme durumu
  const [currentXP, setCurrentXP] = useState(0);
  const [money, setMoney] = useState(500);
  
  // İnşa edilmiş yapılar
  const [activeBuildings, setActiveBuildings] = useState<{row: number, col: number, type: string, isCompleted?: boolean}[]>([]);
  
  // Renkler
  const baseColor = '#f87c58';     // Turuncu grid rengi
  const bgColor = '#d35f33';       // Koyu turuncu arka plan
  const highlightColor = '#ffdb58'; // Sarı vurgulama
  const gridLineColor = '#a0522d'; // Grid çizgileri
  
  // Session ilerledikçe aktif hücre sayısını güncelle
  useEffect(() => {
    // Kullanılan piksel sayısı
    const usedCells = activeBuildings.length + selectedBuildings.length; 
    setActiveCount(Math.max(0, totalCells - usedCells));
  }, [totalCells, activeBuildings.length, selectedBuildings.length]);
  
  // Bina inşaat ilerlemesini güncelle
  useEffect(() => {
    if (selectedBuildings.length > 0 && buildingProgress > 0) {
      // Seçilen binaları tamamlanma oranıyla activeBuildings'e ekle
      const updatedBuildings = [...activeBuildings];
      
      // Önceki seçilen binaları kaldır
      selectedBuildings.forEach(selected => {
        const existingIdx = updatedBuildings.findIndex(
          b => b.row === selected.row && b.col === selected.col
        );
        if (existingIdx !== -1) {
          updatedBuildings.splice(existingIdx, 1);
        }
      });
      
      // Yeni durumu ekle
      selectedBuildings.forEach(selected => {
        updatedBuildings.push({
          row: selected.row,
          col: selected.col,
          type: selected.type,
          isCompleted: buildingProgress >= 1 // Eğer ilerleme %100'e ulaştıysa
        });
      });
      
      setActiveBuildings(updatedBuildings);
    }
  }, [buildingProgress, selectedBuildings]);
  
  // Fare pozisyonundan hücre koordinatlarını hesapla
  const getCellFromPosition = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    
    const rect = canvas.getBoundingClientRect();
    
    // Canvas içindeki koordinatlar
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    
    // İzometrik ızgarada tam kesin nokta hesaplama
    for (let row = 0; row < gridHeight; row++) {
      for (let col = 0; col < gridWidth; col++) {
        // İzometrik pozisyon hesaplama
        const centerX = canvas.width / 2 + (col - row) * cellSize / 2.1;
        const centerY = canvas.height / 2 - 120 + (col + row) * cellSize / 4.2;
        
        // Eşkenar dörtgen köşeleri
        const points = [
          {x: centerX, y: centerY - cellSize/4},               // üst
          {x: centerX + cellSize/2, y: centerY},               // sağ
          {x: centerX, y: centerY + cellSize/4},               // alt
          {x: centerX - cellSize/2, y: centerY}                // sol
        ];
        
        // Noktanın eşkenar dörtgen içinde olup olmadığını kontrol et
        if (isPointInPolygon(x, y, points)) {
          return {row, col};
        }
      }
    }
    
    return null;
  };
  
  // Bir bina üzerinde mi kontrol et
  const getBuildingFromPosition = (clientX: number, clientY: number) => {
    const cell = getCellFromPosition(clientX, clientY);
    if (!cell) return null;
    
    // Yapıyı bul
    const building = activeBuildings.find(b => b.row === cell.row && b.col === cell.col);
    if (building) {
      return { row: cell.row, col: cell.col, type: building.type };
    }
    
    return null;
  };
  
  // Fare hareketini izle
  const handleMouseMove = (e: React.MouseEvent) => {
    // Hover durumdaki hücre
    const cell = getCellFromPosition(e.clientX, e.clientY);
    setHoveredCell(cell);
    
    // Hover durumdaki bina
    const building = getBuildingFromPosition(e.clientX, e.clientY);
    setHoveredBuilding(building);
  };
  
  // Fare dışarı çıktığında sıfırla
  const handleMouseLeave = () => {
    setHoveredCell(null);
    setHoveredBuilding(null);
  };
  
  // Bir noktanın eşkenar dörtgen içinde olup olmadığını kontrol et
  const isPointInPolygon = (x: number, y: number, points: {x: number, y: number}[]) => {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const xi = points[i].x, yi = points[i].y;
      const xj = points[j].x, yj = points[j].y;
      
      const intersect = ((yi > y) !== (yj > y))
          && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    
    return inside;
  };
  
  // Canvas tıklama olayını işle
  const handleCanvasClick = (e: React.MouseEvent) => {
    const cell = getCellFromPosition(e.clientX, e.clientY);
    
    if (cell) {
      // Bina seçim modundaysa
      if (selectionMode) {
        onSelectBuilding(cell.row, cell.col, "hut-1");
        return;
      }
    }
  };
  
  // Canvas'ı güncelleyen ana fonksiyon
  useEffect(() => {
    drawGrid();
    
    // Her 100ms'de bir canvas'ı güncelle (animasyonlar için)
    const interval = setInterval(() => {
      drawGrid();
    }, 100);
    
    // Temizlik
    return () => clearInterval(interval);
  }, [hoveredCell, hoveredBuilding, activeBuildings, activeCount]);
  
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
    
    // İzometrik pozisyon hesaplama fonksiyonu
    const getIsoPosition = (row: number, col: number) => {
      const centerX = canvas.width / 2 + (col - row) * cellSize / 2.1;
      const centerY = canvas.height / 2 - 120 + (col + row) * cellSize / 4.2;
      return { centerX, centerY };
    };
    
    // İnşa edilmiş yapılar katmanı (grid'in altına çiz)
    for (const building of activeBuildings) {
      const { centerX, centerY } = getIsoPosition(building.row, building.col);
      
      // Yapı gölgesi
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath();
      ctx.ellipse(centerX, centerY + cellSize/4, cellSize/2, cellSize/4, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Basit yapı çizimi
      ctx.fillStyle = '#a0522d'; // Kahverengi
      ctx.fillRect(centerX - cellSize/4, centerY - cellSize/2, cellSize/2, cellSize/2);
    }
    
    // İzometrik ızgara çiz
    for (let row = 0; row < gridHeight; row++) {
      for (let col = 0; col < gridWidth; col++) {
        const index = row * gridWidth + col;
        const isActive = index < activeCount;
        const isHovered = hoveredCell && hoveredCell.row === row && hoveredCell.col === col;
        const isOccupied = activeBuildings.some(b => b.row === row && b.col === col);
        
        // İzometrik pozisyon
        const { centerX, centerY } = getIsoPosition(row, col);
        
        // Eğer hücrede yapı yoksa ve aktif ise çiz
        if (!isOccupied) {
          ctx.fillStyle = isHovered ? highlightColor : baseColor;
          
          // Karenin köşeleri (eşkenar dörtgen)
          ctx.beginPath();
          ctx.moveTo(centerX, centerY - cellSize/4);              // üst
          ctx.lineTo(centerX + cellSize/2, centerY);              // sağ
          ctx.lineTo(centerX, centerY + cellSize/4);              // alt
          ctx.lineTo(centerX - cellSize/2, centerY);              // sol
          ctx.closePath();
          
          // Eğer hücre aktif değilse hafif saydam çiz
          if (!isActive) {
            ctx.globalAlpha = 0.4;
          }
          
          ctx.fill();
          ctx.globalAlpha = 1.0;
          
          // Bina seçiliyse ve fare hücre üzerindeyse, inşaat nişanı göster
          if (selectionMode && isHovered) {
            // + işareti
            ctx.strokeStyle = 'rgba(50,180,50,0.8)';
            ctx.lineWidth = 2;
            
            const markSize = 10;
            
            // Yatay çizgi
            ctx.beginPath();
            ctx.moveTo(centerX - markSize, centerY);
            ctx.lineTo(centerX + markSize, centerY);
            ctx.stroke();
            
            // Dikey çizgi
            ctx.beginPath();
            ctx.moveTo(centerX, centerY - markSize);
            ctx.lineTo(centerX, centerY + markSize);
            ctx.stroke();
          }
        }
        
        // Grid çizgileri
        ctx.strokeStyle = gridLineColor;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - cellSize/4);
        ctx.lineTo(centerX + cellSize/2, centerY);
        ctx.lineTo(centerX, centerY + cellSize/4);
        ctx.lineTo(centerX - cellSize/2, centerY);
        ctx.closePath();
        ctx.stroke();
      }
    }
    
    // Çağ bilgisi - tam ortada, grid üzerinde
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Arkaplan gradienti (oval)
    const gradient = ctx.createRadialGradient(
      canvas.width/2, 50, 10,
      canvas.width/2, 50, 150
    );
    gradient.addColorStop(0, 'rgba(255,255,255,0.9)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(canvas.width/2, 50, 150, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Çağ adı
    ctx.font = 'bold 16px Arial';
    ctx.fillStyle = ages[0].color;
    ctx.fillText(ages[0].name, canvas.width/2, 40);
    
    // Çağ alt başlığı
    ctx.font = '12px Arial';
    ctx.fillStyle = '#333';
    ctx.fillText(ages[0].subtitle, canvas.width/2, 60);
    
    ctx.restore();
  };
  
  // Bina tiplerini göster - ekran görüntüsüne göre
  const renderBuildingTypes = () => {
    return (
      <div className="flex flex-col w-full">
        <div className="text-lg font-semibold mb-4">Yapılar</div>
        <div className="flex justify-between space-x-2 overflow-x-auto pb-2">
          {buildingTypes.slice(0, 7).map((building, index) => (
            <div 
              key={building.id}
              className={`flex flex-col items-center justify-center min-w-24 p-2 bg-amber-50 border-2 ${index % 2 === 0 ? 'border-amber-200' : 'border-amber-500'} rounded-md hover:bg-amber-100 cursor-pointer`}
            >
              <div className="h-16 w-16 bg-amber-300 rounded-md mb-2 flex items-center justify-center">
                <div className="h-10 w-10" style={{backgroundColor: ["#cd853f", "#e9967a", "#f4a460", "#daa520", "#b8860b", "#bc8f8f", "#d2b48c"][index % 7]}}></div>
              </div>
              <div className="text-xs text-center font-medium">{building.name}</div>
              <div className="text-xs text-center text-gray-500">{index+1}sn</div>
            </div>
          ))}
        </div>
        
        <div className="flex justify-between mt-3 mb-1">
          <div className="text-sm text-gray-600">
            <span className="text-amber-600 font-medium">Aktif Hücreler:</span> {activeCount}/{totalCells}
          </div>
          <div className="text-sm">
            <span className="font-medium">0/500 XP</span>
          </div>
          <div className="text-sm">
            <span className="text-yellow-600 font-medium">500 Para</span>
          </div>
          <div className="text-sm">
            <span className="text-gray-600 font-medium">GERİ</span>
          </div>
        </div>
      </div>
    );
  };
  
  return (
    <div className="flex flex-col gap-4 mt-4">
      {/* Üst kısım - başlık */}
      <div className="flex justify-center items-center mb-4 mt-2">
        <div className="bg-white/80 p-3 rounded-xl shadow-md text-center">
          <h2 className="text-xl font-bold text-amber-800">{ages[0].name} {ages[0].subtitle}</h2>
          <p className="text-xs text-gray-600">Sürekaç: Arno Tayizekar</p>
        </div>
      </div>
      
      {/* Grid */}
      <div className="flex-1 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={650}
          height={500}
          className="max-w-full h-auto border border-amber-900 rounded-lg"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={handleCanvasClick}
        />
      </div>
      
      {/* Alt kısım - yapı seçimi ve bilgiler */}
      <div className="flex-1 flex items-center justify-center px-4">
        {renderBuildingTypes()}
      </div>
      
      {/* Session bilgisi */}
      <div className="absolute top-4 right-4 bg-black/60 text-white rounded-lg px-3 py-2 text-sm">
        <div>Aktif Hücreler: {activeCount}/{totalCells}</div>
        <div>Dönem: İLK ÇAĞ İNSANLIĞIN DOĞUŞU</div>
      </div>
    </div>
  );
}