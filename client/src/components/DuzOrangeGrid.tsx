import React, { useState, useEffect, useRef } from 'react';
import { kenarKontrol } from './KenarKontrol';

// Çağların tanımları
const ages = [
  {
    id: 0,
    name: "İLK ÇAĞ",
    subtitle: "İNSANLIĞIN DOĞUŞU",
    color: "#d35f33", // Turuncu tema
    unlockXP: 0,
    description: "İnsanlığın ilk adımları ve medeniyet başlangıcı. İlkel aletler ve mağara sanatı döneminden ilk şehir devletlerine ve piramitlere uzanan süreç.",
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
      },
      {
        id: 3,
        name: "İlk Yerleşimler",
        unlockXP: 500
      }
    ]
  },
  {
    id: 1,
    name: "ORTA ÇAĞ", 
    subtitle: "KARANLIK ZAMANLAR",
    color: "#4a6741", // Koyu yeşil tema
    unlockXP: 1000,
    description: "Feodalizm, şövalyelik ve kalelerin yükselişi. Karanlık çağlardan Rönesans'ın şafağına.",
    periods: [
      {
        id: 0,
        name: "Erken Orta Çağ",
        unlockXP: 1000
      },
      {
        id: 1,
        name: "Yüksek Orta Çağ", 
        unlockXP: 1500
      },
      {
        id: 2,
        name: "Geç Orta Çağ",
        unlockXP: 2000
      }
    ]
  }
];

// Bina tipleri
const buildingTypes = [
  {
    id: 'hut-1',
    name: 'İlkel Kulübe',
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
    name: 'Ateş Çukuru',
    age: 0,
    period: 0,
    cost: 15,
    buildTime: 15,
    xp: 8,
    modelId: 2,
    features: ['ateş', 'ısınma', 'pişirme'],
    description: 'İnsanlığın ilk teknolojik buluşu',
    unlockXP: 10
  }
];

// Props tipi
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
  // Canvas referansı
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Izgara boyutları - piksel sayısı 144 olarak ayarlandı (12x12)
  const gridSize = 12; // Izgara boyutu (12x12)
  const gridWidth = gridSize; // 14 -> 12
  const gridHeight = gridSize; // 14 -> 12
  const totalCells = gridWidth * gridHeight; // 196 (14x14) -> 144 (12x12)
  
  // Piksel ölçüleri - çok daha büyük piksel boyutu
  const cellSize = 56; // 48 -> 56 olarak daha da büyütüldü
  
  // Vurgulanmış hücre - tam doğrulukta tespit
  const [hoveredCell, setHoveredCell] = useState<{row: number, col: number} | null>(null);
  
  // Fare üzerinde olan bina bilgisi
  const [hoveredBuilding, setHoveredBuilding] = useState<{row: number, col: number, type: string} | null>(null);
  
  // Aktif hücre sayısı
  const [activeCount, setActiveCount] = useState(0);
  
  // Seçilen yapı tipi (null = yapı seçilmedi)
  const [selectedBuildingType, setSelectedBuildingType] = useState<string | null>(null);
  
  // Oyun ilerleme durumu
  const [currentXP, setCurrentXP] = useState(0);
  const [money, setMoney] = useState(500);
  
  // İnşa edilmiş yapılar
  const [activeBuildings, setActiveBuildings] = useState<{row: number, col: number, type: string, isCompleted?: boolean}[]>([]);
  const [buildingInProgress, setBuildingInProgress] = useState<{row: number, col: number, type: string, progress: number} | null>(null);

  // Renkler
  const baseColor = '#f87c58';     // Turuncu grid rengi (ekran görüntüsüne uygun)
  const bgColor = '#d35f33';       // Koyu turuncu arka plan (ekran görüntüsüne uygun)
  const highlightColor = '#ffdb58'; // Sarı vurgulama
  const gridLineColor = '#a0522d'; // Grid çizgileri
  
  // Session ilerledikçe aktif hücre sayısını güncelle
  useEffect(() => {
    // Bina yoksa, tüm grid aktif olsun (144/144)
    if (activeBuildings.length === 0 && selectedBuildings.length === 0) {
      setActiveCount(totalCells);
      return;
    }
    
    // Normal hesaplama - seçilen ve mevcut binalar piksellerden çıkarılır
    const usedCells = activeBuildings.length + selectedBuildings.length; // Kullanılan piksel sayısı
    // Zamanın ilerlemesine bağlı bir hesaplama yapmıyoruz, sadece kullanılan pikselleri çıkarıyoruz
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
        // İzometrik pozisyon hesaplama - en optimal konuma yerleştirildi
        const centerX = canvas.width / 2 + (col - row) * cellSize / 2.1; // Optimal uzaklaştırma için 2.1 oranı
        const centerY = canvas.height / 2 - 120 + (col + row) * cellSize / 4.2; // -100 -> -120 ile tam istenen yüksekliğe alındı
        
        // Eşkenar dörtgen köşeleri
        const points = [
          {x: centerX, y: centerY - cellSize/4},               // üst
          {x: centerX + cellSize/2, y: centerY},               // sağ
          {x: centerX, y: centerY + cellSize/4},               // alt
          {x: centerX - cellSize/2, y: centerY}                // sol
        ];
        
        // Noktanın eşkenar dörtgen içinde olup olmadığını kontrol et - çok daha doğru tespit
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
  
  // İzometrik 3D bina çizim fonksiyonu
  const drawIsometric3DBuilding = (
    ctx: CanvasRenderingContext2D, 
    x: number, 
    y: number, 
    buildingType: typeof buildingTypes[0],
    progress: number = 1, 
    isCompleted: boolean = true
  ) => {
    // Bina yüksekliği - tipe göre değişken
    const height = cellSize * 0.8 * progress; // Yükseklik ilerledikçe artar
    
    // Bina boyutları - tipe göre değişken ölçüler
    const width = cellSize * 0.7 * progress;
    const depth = cellSize * 0.6 * progress;
    
    ctx.save();
    
    // Bina çizimi burada...
    // Bu fonksiyon daha detaylı bir bina görselleştirmesi yapacak

    ctx.restore();
  };
  
  // Canvas tıklama olayını işle
  const handleCanvasClick = (e: React.MouseEvent) => {
    const cell = getCellFromPosition(e.clientX, e.clientY);
    
    if (cell) {
      // Izgara sınırları içinde olduğunu kontrol et
      if (!kenarKontrol(cell.row, cell.col, gridHeight, gridWidth)) {
        return; // Izgara dışındaki tıklamaları işleme
      }
      
      // Bina seçim modundaysa ve bir bina tipi seçildiyse
      if (selectionMode && selectedBuildingType) {
        onSelectBuilding(cell.row, cell.col, selectedBuildingType);
        return;
      }
      
      // Normal modda, binaya tıklanmışsa ve silme modu aktifse
      const existingBuilding = activeBuildings.find(b => b.row === cell.row && b.col === cell.col);
      if (existingBuilding) {
        // Silme işlemi veya bilgi gösterme yapılabilir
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
  }, [hoveredCell, hoveredBuilding, activeBuildings, buildingInProgress, activeCount, selectedBuildingType]);
  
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
      // Izgara sınırları içinde olduğundan emin olmak için kontroller ekle
      if (!kenarKontrol(building.row, building.col, gridHeight, gridWidth)) {
        continue; // Izgara dışındaki binaları çizme
      }
      
      const { centerX, centerY } = getIsoPosition(building.row, building.col);
      const buildingType = buildingTypes.find(b => b.id === building.type);
      
      if (buildingType) {
        // Yapı gölgesi
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(centerX, centerY + cellSize/4, cellSize/2, cellSize/4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Basit yapı çizimi
        ctx.fillStyle = '#a0522d'; // Kahverengi
        ctx.fillRect(centerX - cellSize/4, centerY - cellSize/2, cellSize/2, cellSize/2);
      }
    }
    
    // İnşaat halindeki yapı (varsa)
    if (buildingInProgress) {
      // Izgara sınırları içinde olduğundan emin olmak için kontroller ekle
      if (!kenarKontrol(buildingInProgress.row, buildingInProgress.col, gridHeight, gridWidth)) {
        // Sınırların dışındaysa işlemi atla
      } else {
        const { centerX, centerY } = getIsoPosition(buildingInProgress.row, buildingInProgress.col);
        
        // İnşaat görselleştirmesi
        ctx.fillStyle = 'rgba(160,82,45,0.7)'; // Yarı saydam kahverengi
        ctx.fillRect(
          centerX - cellSize/4 * buildingInProgress.progress, 
          centerY - cellSize/2 * buildingInProgress.progress, 
          cellSize/2 * buildingInProgress.progress, 
          cellSize/2 * buildingInProgress.progress
        );
      }
    }
    
    // İzometrik ızgara çiz
    for (let row = 0; row < gridHeight; row++) {
      for (let col = 0; col < gridWidth; col++) {
        const index = row * gridWidth + col;
        const isActive = index < activeCount;
        const isHovered = hoveredCell && hoveredCell.row === row && hoveredCell.col === col;
        const isOccupied = activeBuildings.some(b => b.row === row && b.col === col);
        const isInProgress = buildingInProgress && buildingInProgress.row === row && buildingInProgress.col === col;
        
        // İzometrik pozisyon
        const { centerX, centerY } = getIsoPosition(row, col);
        
        // Eğer hücrede yapı yoksa ve aktif ise çiz
        if (!isOccupied && !isInProgress) {
          ctx.fillStyle = isHovered ? (selectedBuildingType ? 'rgba(255,240,170,0.8)' : highlightColor) : baseColor;
          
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
          if (selectedBuildingType && isHovered) {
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
  
  return (
    <div className="flex flex-col md:flex-row gap-4 mt-4">
      {/* Durum bilgisi */}
      <div className="md:w-1/3 space-y-4">
        <div className="p-4 bg-white border rounded-lg shadow-sm">
          <h3 className="font-bold text-gray-800 mb-2">İlerleme</h3>
          
          {/* İlerleme çubukları */}
          <div className="mt-1 text-xs">
            <div className="flex justify-between mb-1">
              <span>Deneyim Puanı</span>
              <span>{currentXP}/1000</span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full bg-green-600" 
                style={{width: `${Math.min(100, (currentXP / 1000) * 100)}%`}}
              ></div>
            </div>
          </div>
          
          <div className="mt-1 text-xs">
            <div className="flex justify-between mb-1">
              <span>Altın</span>
              <span>{money}/1000</span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full bg-yellow-500" 
                style={{width: `${Math.min(100, (money / 1000) * 100)}%`}}
              ></div>
            </div>
          </div>
          
          {/* Aktif hücre sayısı */}
          <div className="mt-2 text-sm text-gray-500">
            Kullanılabilir Alan: {activeCount}/{totalCells}
          </div>
        </div>
        
        {/* Çağ bilgisi */}
        <div className="p-4 bg-white border rounded-lg shadow-sm">
          <h3 className="font-bold text-gray-800 mb-2">Aktif Dönem</h3>
          <div className="text-lg font-semibold" style={{color: ages[0].color}}>
            {ages[0].name}
          </div>
          <div className="text-sm text-gray-600">
            {ages[0].subtitle}
          </div>
          <div className="mt-2 text-xs text-gray-500">
            {ages[0].description}
          </div>
          
          {/* Dönemler listesi */}
          <div className="mt-3">
            <h4 className="text-sm font-semibold mb-1">Dönemler</h4>
            {ages[0].periods.map(period => (
              <div 
                key={period.id} 
                className={`text-xs p-1 my-1 rounded ${
                  currentXP >= period.unlockXP 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                {period.name}
                {currentXP < period.unlockXP && (
                  <span className="float-right">{period.unlockXP} XP</span>
                )}
              </div>
            ))}
          </div>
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
    </div>
  );
}