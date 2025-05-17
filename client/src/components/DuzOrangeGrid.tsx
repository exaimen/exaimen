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
  const [buildingInProgress, setBuildingInProgress] = useState<{row: number, col: number, type: string, progress: number} | null>(null);
  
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
  
  // 3D bina çizim fonksiyonu
  const drawIsometric3DBuilding = (
    ctx: CanvasRenderingContext2D, 
    centerX: number, 
    centerY: number, 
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
    
    // Gölge - 3D efekt için
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + cellSize/4, cellSize/2 * progress, cellSize/4 * progress, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Modele göre çizim
    switch(buildingType.modelId) {
      case 1: // Mağara Sığınağı
        // Taban (3D dikdörtgen)
        ctx.fillStyle = '#a0522d'; // Kahverengi taban
        ctx.beginPath();
        ctx.moveTo(centerX - width/2, centerY);
        ctx.lineTo(centerX, centerY + depth/2);
        ctx.lineTo(centerX + width/2, centerY);
        ctx.lineTo(centerX, centerY - depth/2);
        ctx.closePath();
        ctx.fill();
        
        // Çatı (üçgen)
        ctx.fillStyle = '#8b4513'; // Koyu kahverengi çatı
        ctx.beginPath();
        ctx.moveTo(centerX - width/2, centerY);
        ctx.lineTo(centerX, centerY - height);
        ctx.lineTo(centerX + width/2, centerY);
        ctx.closePath();
        ctx.fill();
        
        // Yan duvarlar
        ctx.fillStyle = '#b8860b'; // Koyu sarı yan duvarlar
        ctx.beginPath();
        ctx.moveTo(centerX - width/2, centerY);
        ctx.lineTo(centerX, centerY - height/2);
        ctx.lineTo(centerX, centerY - height/2);
        ctx.lineTo(centerX, centerY - depth/2);
        ctx.closePath();
        ctx.fill();
        
        // İnşaat durumu
        if (!isCompleted) {
          // İnşaat iskele çizgisi - yarı saydam
          ctx.strokeStyle = 'rgba(255,255,255,0.6)';
          ctx.setLineDash([5, 3]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(centerX - width/2, centerY);
          ctx.lineTo(centerX, centerY - height);
          ctx.lineTo(centerX + width/2, centerY);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        break;
        
      case 2: // Toplaşık Şömine
        // Çukur - daire
        ctx.fillStyle = '#3d2f2f'; // Koyu toprak rengi
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, width/2 * progress, depth/4 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Taşlar - çember şeklinde
        const stoneCount = 8;
        const stoneRadius = width/6 * progress;
        ctx.fillStyle = '#696969'; // Gri taşlar
        for (let i = 0; i < stoneCount; i++) {
          const angle = (i / stoneCount) * Math.PI * 2;
          const stoneX = centerX + Math.cos(angle) * (width/2 - stoneRadius/2) * progress;
          const stoneY = centerY + Math.sin(angle) * (depth/4 - stoneRadius/4) * progress;
          
          ctx.beginPath();
          ctx.ellipse(stoneX, stoneY, stoneRadius, stoneRadius/2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // Ateş - sadece tamamlanmışsa
        if (isCompleted) {
          // Ateş tabanı
          ctx.fillStyle = '#ff4500'; // Turuncu kırmızı
          ctx.beginPath();
          ctx.ellipse(centerX, centerY, width/3 * progress, depth/6 * progress, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // Ateş alevi
          const flameHeight = height/2 * progress;
          const gradient = ctx.createLinearGradient(centerX, centerY, centerX, centerY - flameHeight);
          gradient.addColorStop(0, '#ff4500');
          gradient.addColorStop(0.6, '#ffa500');
          gradient.addColorStop(1, '#ffff00');
          
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.moveTo(centerX - width/4, centerY);
          ctx.quadraticCurveTo(centerX, centerY - flameHeight, centerX + width/4, centerY);
          ctx.closePath();
          ctx.fill();
        } else {
          // İnşaat durumu - çukur açma işaretleri
          ctx.strokeStyle = 'rgba(255,255,255,0.5)';
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 2]);
          ctx.beginPath();
          ctx.ellipse(centerX, centerY, width/2 * progress, depth/4 * progress, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        break;
        
      case 3: // Silo
        // Taban - geniş oval
        ctx.fillStyle = '#8b4513'; // Kahverengi toprak
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, width/2 * progress, depth/3 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Silo silindir
        ctx.fillStyle = '#deb887'; // Açık kahverengi
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, width/3 * progress, width/3 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Silo kapak
        ctx.fillStyle = '#a0522d'; // Koyu kahverengi kapak
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, width/3 * progress, width/10 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        if (!isCompleted) {
          // İnşaat durumu
          ctx.strokeStyle = 'rgba(255,255,255,0.5)';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 2]);
          ctx.beginPath();
          ctx.ellipse(centerX, centerY, width/3 * progress, width/3 * progress, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        break;
        
      case 4: // İlk Yerleşim
        // Taban
        ctx.fillStyle = '#cd853f'; // Kahverengi taban
        ctx.beginPath();
        ctx.moveTo(centerX - width/2, centerY);
        ctx.lineTo(centerX, centerY + depth/2);
        ctx.lineTo(centerX + width/2, centerY);
        ctx.lineTo(centerX, centerY - depth/2);
        ctx.closePath();
        ctx.fill();
        
        // Yan duvarlar
        ctx.fillStyle = '#d2b48c'; // Açık kahverengi yan duvarlar 
        ctx.beginPath();
        ctx.moveTo(centerX - width/2, centerY);
        ctx.lineTo(centerX, centerY + depth/2);
        ctx.lineTo(centerX, centerY + depth/2 - height/2);
        ctx.lineTo(centerX - width/2, centerY - height/2);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(centerX + width/2, centerY);
        ctx.lineTo(centerX, centerY + depth/2);
        ctx.lineTo(centerX, centerY + depth/2 - height/2);
        ctx.lineTo(centerX + width/2, centerY - height/2);
        ctx.closePath();
        ctx.fill();
        
        // Çatı
        ctx.fillStyle = '#bc8f8f'; // Çatı
        ctx.beginPath();
        ctx.moveTo(centerX - width/2, centerY - height/2);
        ctx.lineTo(centerX, centerY + depth/2 - height/2);
        ctx.lineTo(centerX + width/2, centerY - height/2);
        ctx.lineTo(centerX, centerY - depth/2 - height/2);
        ctx.closePath();
        ctx.fill();
        
        // Kapı
        ctx.fillStyle = '#4b3621'; // Koyu kahverengi kapı
        ctx.beginPath();
        ctx.rect(centerX - width/8, centerY - height/8, width/4, height/4);
        ctx.fill();
        
        if (!isCompleted) {
          // İnşaat durumu
          ctx.strokeStyle = 'rgba(255,255,255,0.5)';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 2]);
          
          // İskelet çizgiler
          ctx.beginPath();
          ctx.moveTo(centerX - width/2, centerY);
          ctx.lineTo(centerX - width/2, centerY - height/2);
          ctx.lineTo(centerX, centerY - depth/2 - height/2);
          ctx.lineTo(centerX + width/2, centerY - height/2);
          ctx.lineTo(centerX + width/2, centerY);
          ctx.stroke();
          
          ctx.setLineDash([]);
        }
        break;
        
      case 5: // Öğretim Salonları
        // Taban
        ctx.fillStyle = '#8b4513'; // Kahverengi taban
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, width/2 * progress, depth/3 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Ana merkez bina
        ctx.fillStyle = '#d2b48c'; // Açık kahverengi bina
        ctx.beginPath();
        ctx.rect(centerX - width/4, centerY - height/2 * progress, width/2, height/2 * progress);
        ctx.fill();
        
        // Çatı
        ctx.fillStyle = '#a0522d'; // Koyu kahverengi çatı
        ctx.beginPath();
        ctx.moveTo(centerX - width/4, centerY - height/2 * progress);
        ctx.lineTo(centerX, centerY - height * progress);
        ctx.lineTo(centerX + width/4, centerY - height/2 * progress);
        ctx.closePath();
        ctx.fill();
        
        // Sütunlar
        ctx.fillStyle = '#f5deb3'; // Bej sütunlar
        ctx.beginPath();
        ctx.rect(centerX - width/4 - width/8, centerY - height/4 * progress, width/10, height/4 * progress);
        ctx.fill();
        
        ctx.beginPath();
        ctx.rect(centerX + width/4, centerY - height/4 * progress, width/10, height/4 * progress);
        ctx.fill();
        
        if (!isCompleted) {
          // İnşaat durumu
          ctx.strokeStyle = 'rgba(255,255,255,0.5)';
          ctx.lineWidth = 1;
          ctx.setLineDash([5, 3]);
          
          // İskelet çizgiler
          ctx.beginPath();
          ctx.moveTo(centerX - width/4, centerY - height/2 * progress);
          ctx.lineTo(centerX, centerY - height * progress);
          ctx.lineTo(centerX + width/4, centerY - height/2 * progress);
          ctx.stroke();
          
          ctx.setLineDash([]);
        }
        break;
        
      case 6: // Kabile Topluluğu
        // Taban
        ctx.fillStyle = '#b8860b'; // Kahverengi taban
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, width/2 * progress, depth/3 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Çadırlar
        const tentPositions = [
          {x: centerX - width/4, y: centerY},
          {x: centerX + width/4, y: centerY},
          {x: centerX, y: centerY - depth/4}
        ];
        
        for (const pos of tentPositions) {
          // Çadır tabanı
          ctx.fillStyle = '#cd853f'; // Kahverengi taban
          ctx.beginPath();
          ctx.ellipse(pos.x, pos.y, width/6 * progress, depth/8 * progress, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // Çadır yapısı
          ctx.fillStyle = '#d2b48c'; // Açık kahverengi çadır
          ctx.beginPath();
          ctx.moveTo(pos.x - width/6, pos.y);
          ctx.lineTo(pos.x, pos.y - height/3 * progress);
          ctx.lineTo(pos.x + width/6, pos.y);
          ctx.closePath();
          ctx.fill();
        }
        
        // Merkez ateş
        ctx.fillStyle = '#ff4500'; // Turuncu kırmızı ateş
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, width/8 * progress, depth/16 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        if (!isCompleted) {
          // İnşaat durumu
          ctx.strokeStyle = 'rgba(255,255,255,0.5)';
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 2]);
          
          for (const pos of tentPositions) {
            ctx.beginPath();
            ctx.moveTo(pos.x - width/6, pos.y);
            ctx.lineTo(pos.x, pos.y - height/3 * progress);
            ctx.lineTo(pos.x + width/6, pos.y);
            ctx.stroke();
          }
          
          ctx.setLineDash([]);
        }
        break;
        
      case 7: // Yönetim Odası
        // Taban
        ctx.fillStyle = '#a0522d'; // Kahverengi taban
        ctx.beginPath();
        ctx.moveTo(centerX - width/2, centerY);
        ctx.lineTo(centerX, centerY + depth/2);
        ctx.lineTo(centerX + width/2, centerY);
        ctx.lineTo(centerX, centerY - depth/2);
        ctx.closePath();
        ctx.fill();
        
        // Bina gövdesi
        ctx.fillStyle = '#cd853f'; // Açık kahverengi bina
        ctx.beginPath();
        ctx.moveTo(centerX - width/2, centerY);
        ctx.lineTo(centerX, centerY + depth/2);
        ctx.lineTo(centerX, centerY + depth/2 - height * progress);
        ctx.lineTo(centerX - width/2, centerY - height * progress);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(centerX + width/2, centerY);
        ctx.lineTo(centerX, centerY + depth/2);
        ctx.lineTo(centerX, centerY + depth/2 - height * progress);
        ctx.lineTo(centerX + width/2, centerY - height * progress);
        ctx.closePath();
        ctx.fill();
        
        // Çatı
        ctx.fillStyle = '#8b4513'; // Koyu kahverengi çatı
        ctx.beginPath();
        ctx.moveTo(centerX - width/2, centerY - height * progress);
        ctx.lineTo(centerX, centerY + depth/2 - height * progress);
        ctx.lineTo(centerX + width/2, centerY - height * progress);
        ctx.lineTo(centerX, centerY - depth/2 - height * progress);
        ctx.closePath();
        ctx.fill();
        
        // Pencereler
        ctx.fillStyle = '#f0e68c'; // Sarımsı pencereler
        ctx.beginPath();
        ctx.rect(centerX - width/3, centerY - height/2 * progress, width/6, height/6);
        ctx.fill();
        
        ctx.beginPath();
        ctx.rect(centerX + width/6, centerY - height/2 * progress, width/6, height/6);
        ctx.fill();
        
        if (!isCompleted) {
          // İnşaat durumu
          ctx.strokeStyle = 'rgba(255,255,255,0.5)';
          ctx.lineWidth = 1;
          ctx.setLineDash([5, 3]);
          
          // İskelet çizgiler
          ctx.beginPath();
          ctx.moveTo(centerX - width/2, centerY);
          ctx.lineTo(centerX - width/2, centerY - height * progress);
          ctx.lineTo(centerX, centerY - depth/2 - height * progress);
          ctx.lineTo(centerX + width/2, centerY - height * progress);
          ctx.lineTo(centerX + width/2, centerY);
          ctx.stroke();
          
          ctx.setLineDash([]);
        }
        break;
        
      default:
        // Varsayılan basit kare
        ctx.fillStyle = '#a0522d'; // Kahverengi
        ctx.fillRect(centerX - width/4, centerY - height/2 * progress, width/2, height/2 * progress);
    }
    
    // İnşaat ilerleme durumu
    if (!isCompleted) {
      // İnşaat tamamlanma yüzdesi
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(progress * 100)}%`, centerX, centerY + cellSize/2);
    }
    
    ctx.restore();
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
    
    // İzometrik ızgara çiz - ÖNCELİKLE GRİD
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
    
    // İnşa edilmiş yapılar katmanı - GRİDİN ÜZERİNE
    for (const building of activeBuildings) {
      const { centerX, centerY } = getIsoPosition(building.row, building.col);
      const buildingType = buildingTypes.find(b => b.id === building.type) || buildingTypes[0];
      
      // 3D bina çizimi
      drawIsometric3DBuilding(
        ctx, 
        centerX, 
        centerY, 
        buildingType, 
        1.0, // Tam tamamlanmış
        building.isCompleted 
      );
    }
    
    // İnşaat halindeki yapı (varsa) - EN ÜSTTE
    if (buildingInProgress) {
      const { centerX, centerY } = getIsoPosition(buildingInProgress.row, buildingInProgress.col);
      const buildingType = buildingTypes.find(b => b.id === buildingInProgress.type) || buildingTypes[0];
      
      // İnşaat görselleştirmesi - kademeli yükselen yapı
      drawIsometric3DBuilding(
        ctx, 
        centerX, 
        centerY, 
        buildingType, 
        buildingInProgress.progress,
        false // Tamamlanmamış
      );
    }
    
    // Seçim modundaysa, vurgulama
    if (selectionMode && hoveredCell) {
      const { centerX, centerY } = getIsoPosition(hoveredCell.row, hoveredCell.col);
      const isOccupied = activeBuildings.some(b => b.row === hoveredCell.row && b.col === hoveredCell.col);
      
      if (!isOccupied) {
        // İnşaat nişanı göster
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
    
    // Bina bilgi paneli - üzerinde hover varsa
    if (hoveredBuilding) {
      const building = activeBuildings.find(
        b => b.row === hoveredBuilding.row && b.col === hoveredBuilding.col
      );
      
      if (building) {
        const buildingType = buildingTypes.find(b => b.id === building.type);
        if (buildingType) {
          const { centerX, centerY } = getIsoPosition(hoveredBuilding.row, hoveredBuilding.col);
          
          // Bilgi paneli arka plan
          const panelWidth = 160;
          const panelHeight = 100;
          const panelX = Math.min(canvas.width - panelWidth - 10, Math.max(10, centerX - panelWidth/2));
          const panelY = Math.min(canvas.height - panelHeight - 10, Math.max(10, centerY - panelHeight - 20));
          
          // Panel arkaplanı
          ctx.fillStyle = 'rgba(0,0,0,0.7)';
          ctx.beginPath();
          ctx.roundRect(panelX, panelY, panelWidth, panelHeight, 8);
          ctx.fill();
          
          // Border
          ctx.strokeStyle = ages[0].color;
          ctx.lineWidth = 2;
          ctx.stroke();
          
          // İçerik
          ctx.textAlign = 'left';
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 12px Arial';
          ctx.fillText(buildingType.name, panelX + 10, panelY + 20);
          
          // Açıklama
          ctx.font = '10px Arial';
          ctx.fillText(buildingType.description, panelX + 10, panelY + 40);
          
          // Özellikler
          ctx.fillStyle = '#ccc';
          ctx.fillText(`Özellikler: ${buildingType.features.join(', ')}`, panelX + 10, panelY + 60);
          
          // XP ve Değerler
          ctx.fillStyle = '#8aff8a';
          ctx.fillText(`+${buildingType.xp} XP`, panelX + 10, panelY + 80);
          
          // Tamamlanma durumu
          if (building.isCompleted) {
            ctx.fillStyle = '#6bf442';
            ctx.beginPath();
            ctx.arc(panelX + panelWidth - 15, panelY + 15, 6, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.strokeStyle = '#ccc';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(panelX + panelWidth - 15, panelY + 15, 6, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }
    }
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
  
  // Dairesel süre seçici
  const renderTimeSelector = () => {
    const maxTime = 180; // 180 dakika maksimum
    const percentage = Math.min(1, sessionTime / maxTime);
    const arcAngle = percentage * 2 * Math.PI;
    const radius = 40;
    
    return (
      <div className="absolute top-4 right-4 w-24 h-24 bg-gray-800 bg-opacity-60 rounded-full flex items-center justify-center">
        <svg width="96" height="96" viewBox="0 0 96 96">
          {/* Arka plan */}
          <circle cx="48" cy="48" r={radius} fill="transparent" stroke="#444" strokeWidth="6" />
          
          {/* İlerleme */}
          <path
            d={`M 48,48 L 48,8 A 40,40 0 ${arcAngle > Math.PI ? 1 : 0},1 ${
              48 + radius * Math.sin(arcAngle)
            },${48 - radius * Math.cos(arcAngle)} Z`}
            fill="rgba(255,183,77,0.8)"
          />
          
          {/* İç daire */}
          <circle cx="48" cy="48" r="30" fill="#333" />
          
          {/* Zaman metni */}
          <text x="48" y="44" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">
            {sessionTime}
          </text>
          <text x="48" y="60" textAnchor="middle" fill="#ccc" fontSize="12">
            dakika
          </text>
        </svg>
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
      <div className="flex-1 flex items-center justify-center relative">
        {/* Süre seçici */}
        {renderTimeSelector()}
        
        <canvas
          ref={canvasRef}
          width={650}
          height={500}
          className="max-w-full h-auto border border-amber-900 rounded-lg"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={handleCanvasClick}
        />
        
        {/* İnşaat ilerleme durumu - alt kısımda */}
        {buildingProgress > 0 && buildingProgress < 1 && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-gray-800 bg-opacity-80 py-2 px-4 rounded-md">
            <div className="text-white text-sm mb-1">İnşaat İlerlemesi</div>
            <div className="w-48 h-3 bg-gray-600 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full bg-blue-500" 
                style={{width: `${Math.min(100, buildingProgress * 100)}%`}}
              ></div>
            </div>
            <div className="text-gray-300 text-xs mt-1 text-center">
              {Math.round(buildingProgress * 100)}% Tamamlandı
            </div>
          </div>
        )}
      </div>
      
      {/* Alt kısım - yapı seçimi */}
      <div className="flex-1 flex items-center justify-center px-4">
        {renderBuildingTypes()}
      </div>
    </div>
  );
}