import React, { useState, useEffect, useRef } from 'react';

// Bina grupları ve diğer sabit veriler dosyanın en üst kısmında tanımlanmalı
const ages = [
  {
    id: 0,
    name: "İLK ÇAĞ",
    subtitle: "İNSANLIĞIN DOĞUŞU",
    color: "#d35f33", // Turuncu tema
    unlockXP: 0,
    description: "İnsanlığın ilk adımları ve medeniyet başlangıcı. İlkel aletler ve mağara sanatı döneminden ilk şehir devletlerine ve piramitlere uzanan süreç.",
    periods: [
      { id: 0, name: "İlk İnsanlar", unlockXP: 0 },
      { id: 1, name: "Avcı-Toplayıcılar", unlockXP: 100 },
      { id: 2, name: "Tarım Devrimi", unlockXP: 250 },
      { id: 3, name: "İlk Yerleşimler", unlockXP: 500 }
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

// Props tanımı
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
  
  // Izgara boyutları
  const gridSize = 12;
  const gridWidth = gridSize;
  const gridHeight = gridSize;
  const totalCells = gridWidth * gridHeight;
  
  // Piksel ölçüleri
  const cellSize = 56;
  
  // State tanımları
  const [hoveredCell, setHoveredCell] = useState<{row: number, col: number} | null>(null);
  const [hoveredBuilding, setHoveredBuilding] = useState<{row: number, col: number, type: string} | null>(null);
  const [activeCount, setActiveCount] = useState(0);
  const [selectedBuildingType, setSelectedBuildingType] = useState<string | null>(null);
  const [currentXP, setCurrentXP] = useState(0);
  const [money, setMoney] = useState(500);
  const [activeBuildings, setActiveBuildings] = useState<{row: number, col: number, type: string, isCompleted?: boolean}[]>([]);
  const [buildingInProgress, setBuildingInProgress] = useState<{row: number, col: number, type: string, progress: number} | null>(null);

  // Renkler
  const baseColor = '#f87c58';
  const bgColor = '#d35f33';
  const highlightColor = '#ffdb58';
  const gridLineColor = '#a0522d';
  
  // Session ilerledikçe aktif hücre sayısını güncelle
  useEffect(() => {
    if (activeBuildings.length === 0 && selectedBuildings.length === 0) {
      setActiveCount(totalCells);
      return;
    }
    
    const usedCells = activeBuildings.length + selectedBuildings.length;
    setActiveCount(Math.max(0, totalCells - usedCells));
  }, [totalCells, activeBuildings.length, selectedBuildings.length]);
  
  // Bina inşaat ilerlemesini güncelle
  useEffect(() => {
    if (selectedBuildings.length > 0 && buildingProgress > 0) {
      const updatedBuildings = [...activeBuildings];
      
      selectedBuildings.forEach(selected => {
        const existingIdx = updatedBuildings.findIndex(
          b => b.row === selected.row && b.col === selected.col
        );
        if (existingIdx !== -1) {
          updatedBuildings.splice(existingIdx, 1);
        }
      });
      
      selectedBuildings.forEach(selected => {
        updatedBuildings.push({
          row: selected.row,
          col: selected.col,
          type: selected.type,
          isCompleted: buildingProgress >= 1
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
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    
    for (let row = 0; row < gridHeight; row++) {
      for (let col = 0; col < gridWidth; col++) {
        const centerX = canvas.width / 2 + (col - row) * cellSize / 2.1;
        const centerY = canvas.height / 2 - 120 + (col + row) * cellSize / 4.2;
        
        const points = [
          {x: centerX, y: centerY - cellSize/4},
          {x: centerX + cellSize/2, y: centerY},
          {x: centerX, y: centerY + cellSize/4},
          {x: centerX - cellSize/2, y: centerY}
        ];
        
        if (isPointInPolygon(x, y, points)) {
          return {row, col};
        }
      }
    }
    
    return null;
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
  
  // Fare hareketini izle
  const handleMouseMove = (e: React.MouseEvent) => {
    // Hover durumdaki hücre
    const cell = getCellFromPosition(e.clientX, e.clientY);
    setHoveredCell(cell);
    
    // Hover durumdaki bina
    if (cell) {
      const building = activeBuildings.find(b => b.row === cell.row && b.col === cell.col);
      if (building) {
        setHoveredBuilding({ row: cell.row, col: cell.col, type: building.type });
      } else {
        setHoveredBuilding(null);
      }
    } else {
      setHoveredBuilding(null);
    }
  };
  
  // Fare dışarı çıktığında sıfırla
  const handleMouseLeave = () => {
    setHoveredCell(null);
    setHoveredBuilding(null);
  };
  
  // Canvas tıklama olayını işle
  const handleCanvasClick = (e: React.MouseEvent) => {
    const cell = getCellFromPosition(e.clientX, e.clientY);
    
    if (cell) {
      // Bina seçim modundaysa ve bir bina tipi seçildiyse
      if (selectionMode && selectedBuildingType) {
        // ÖNEMLI: Izgara sınırları dışında kalan bina yerleştirmelerini engelleme
        if (cell.row < 0 || cell.row >= gridHeight || 
            cell.col < 0 || cell.col >= gridWidth) {
          console.warn("Bu konuma bina yerleştirilemez - ızgara sınırları dışında!");
          return;
        }
        
        onSelectBuilding(cell.row, cell.col, selectedBuildingType);
        return;
      }
    }
  };
  
  // Canvas'ı güncelleyen ana fonksiyon
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Canvas'ı temizle
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Arkaplan
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // İzometrik pozisyon hesaplama
    const getIsoPosition = (row: number, col: number) => {
      const centerX = canvas.width / 2 + (col - row) * cellSize / 2.1;
      const centerY = canvas.height / 2 - 120 + (col + row) * cellSize / 4.2;
      return { centerX, centerY };
    };
    
    // İnşa edilmiş yapılar katmanı (grid'in altına çiz)
    for (const building of activeBuildings) {
      // Izgara sınırları içinde olduğundan emin olmak için kontroller ekle
      if (building.row < 0 || building.row >= gridHeight || 
          building.col < 0 || building.col >= gridWidth) {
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
        
        // Yapı çizimi (basitleştirilmiş)
        ctx.fillStyle = 'brown';
        ctx.fillRect(centerX - cellSize/4, centerY - cellSize/2, cellSize/2, cellSize/2);
      }
    }
    
    // İnşaat halindeki yapı (varsa)
    if (buildingInProgress) {
      // Izgara sınırları içinde olduğundan emin olmak için kontroller ekle
      if (buildingInProgress.row < 0 || buildingInProgress.row >= gridHeight || 
          buildingInProgress.col < 0 || buildingInProgress.col >= gridWidth) {
        // Sınırların dışındaysa işlemi atla
      } else {
        const { centerX, centerY } = getIsoPosition(buildingInProgress.row, buildingInProgress.col);
        
        // İnşaat çizimi (basitleştirilmiş)
        ctx.fillStyle = 'rgba(165,42,42,0.7)';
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
          ctx.fillStyle = isHovered ? highlightColor : baseColor;
          
          // Karenin köşeleri (eşkenar dörtgen)
          ctx.beginPath();
          ctx.moveTo(centerX, centerY - cellSize/4);
          ctx.lineTo(centerX + cellSize/2, centerY);
          ctx.lineTo(centerX, centerY + cellSize/4);
          ctx.lineTo(centerX - cellSize/2, centerY);
          ctx.closePath();
          
          // Eğer hücre aktif değilse hafif saydam çiz
          if (!isActive) {
            ctx.globalAlpha = 0.4;
          }
          
          ctx.fill();
          ctx.globalAlpha = 1.0;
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
    
  }, [hoveredCell, hoveredBuilding, activeBuildings, buildingInProgress, activeCount, selectedBuildingType]);
  
  return (
    <div className="flex flex-col md:flex-row gap-4 mt-4">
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