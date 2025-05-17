import React, { useState, useEffect, useRef } from 'react';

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
  },
  {
    id: 'gather-1',
    name: 'Toplayıcı Alanı',
    age: 0,
    period: 1,
    cost: 20,
    buildTime: 20,
    xp: 12,
    modelId: 3,
    features: ['toplayıcılık', 'yiyecek'],
    description: 'Doğal besinlerin toplandığı çalışma alanı',
    unlockXP: 100
  },
  {
    id: 'hunt-1',
    name: 'Av Alanı',
    age: 0,
    period: 1,
    cost: 25,
    buildTime: 25,
    xp: 15,
    modelId: 4,
    features: ['avcılık', 'protein', 'güç'],
    description: 'Avlanma eğitimi ve toplama alanı',
    unlockXP: 120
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
      case 1: // İlkel Kulübe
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
        
      case 2: // Ateş Çukuru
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
        
      case 3: // Toplayıcı Alanı
        // Taban - geniş oval toprak alan
        ctx.fillStyle = '#8b4513'; // Kahverengi toprak
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, width/2 * progress, depth/3 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Bitki ve yiyecekler
        if (isCompleted) {
          // 3 farklı bitki
          const plantPositions = [
            {x: centerX - width/3, y: centerY},
            {x: centerX, y: centerY - depth/4},
            {x: centerX + width/3, y: centerY}
          ];
          
          // Bitkiler
          ctx.fillStyle = '#228b22'; // Koyu yeşil
          for (const pos of plantPositions) {
            // Gövde
            ctx.beginPath();
            ctx.rect(pos.x - 1, pos.y - height/3 * progress, 2, height/3 * progress);
            ctx.fill();
            
            // Yapraklar
            ctx.beginPath();
            ctx.ellipse(pos.x, pos.y - height/3 * progress, width/8 * progress, height/6 * progress, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          
          // Toplanan meyveler - sepet
          ctx.fillStyle = '#deb887'; // Açık kahverengi sepet
          ctx.beginPath();
          ctx.ellipse(centerX, centerY, width/4 * progress, depth/6 * progress, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // Meyveler
          ctx.fillStyle = '#ff6347'; // Kırmızımsı meyveler
          ctx.beginPath();
          ctx.arc(centerX, centerY - 2, 3 * progress, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.fillStyle = '#ffd700'; // Sarı meyveler
          ctx.beginPath();
          ctx.arc(centerX - 4, centerY, 2 * progress, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // İnşaat durumu
          ctx.strokeStyle = 'rgba(255,255,255,0.5)';
          ctx.lineWidth = 1;
          ctx.setLineDash([5, 3]);
          ctx.beginPath();
          ctx.ellipse(centerX, centerY, width/2 * progress, depth/3 * progress, 0, 0, Math.PI * 2);
          ctx.stroke();
          
          // Kazma işaretleri
          for (let i = 0; i < 3; i++) {
            const x = centerX - width/4 + (i * width/4);
            ctx.beginPath();
            ctx.moveTo(x, centerY - depth/6);
            ctx.lineTo(x, centerY + depth/6);
            ctx.stroke();
          }
          ctx.setLineDash([]);
        }
        break;
        
      case 4: // Av Alanı
        // Taban - düzleştirilmiş alan
        ctx.fillStyle = '#a9a9a9'; // Gri toprak
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, width/2 * progress, depth/3 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        if (isCompleted) {
          // Hedef tahtası
          ctx.fillStyle = '#8b4513'; // Kahverengi tahta
          ctx.beginPath();
          ctx.rect(centerX - width/6, centerY - height/2 * progress, width/3, height/2 * progress);
          ctx.fill();
          
          // Hedef çemberleri
          ctx.fillStyle = '#f5f5dc'; // Bej dış çember
          ctx.beginPath();
          ctx.arc(centerX, centerY - height/4 * progress, width/8 * progress, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.fillStyle = '#b22222'; // Kırmızı iç çember
          ctx.beginPath();
          ctx.arc(centerX, centerY - height/4 * progress, width/16 * progress, 0, Math.PI * 2);
          ctx.fill();
          
          // Mızrak veya ok
          ctx.strokeStyle = '#8b4513'; // Kahverengi sap
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(centerX - width/3, centerY);
          ctx.lineTo(centerX, centerY - height/4 * progress);
          ctx.stroke();
          
          // Mızrak ucu
          ctx.fillStyle = '#a9a9a9'; // Gri uç
          ctx.beginPath();
          ctx.moveTo(centerX, centerY - height/4 * progress);
          ctx.lineTo(centerX + 3, centerY - height/4 * progress - 4);
          ctx.lineTo(centerX - 3, centerY - height/4 * progress - 4);
          ctx.closePath();
          ctx.fill();
        } else {
          // İnşaat durumu - alan hazırlama
          ctx.strokeStyle = 'rgba(255,255,255,0.6)';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 2]);
          
          // Hedef tahtası planı
          ctx.strokeRect(centerX - width/6, centerY - height/2 * progress, width/3, height/2 * progress);
          
          // Hedef planı
          ctx.beginPath();
          ctx.arc(centerX, centerY - height/4 * progress, width/8 * progress, 0, Math.PI * 2);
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
      // Bina seçim modundaysa ve bir bina tipi seçildiyse
      if (selectionMode) {
        onSelectBuilding(cell.row, cell.col, "hut-1");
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
    
    // İnşaat halindeki yapı (varsa)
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
  
  // Süre seçimi dairesel arayüzü - canvas üzerinde çizim yerine bileşen olarak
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
      <div className="flex-1 flex items-center justify-center relative">
        {/* Süre seçici */}
        {renderTimeSelector()}
        
        {/* Canvas */}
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
    </div>
  );
}