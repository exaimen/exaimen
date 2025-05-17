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
  
  // Oyun ilerleme durumu
  const [currentXP, setCurrentXP] = useState(0);
  const [money, setMoney] = useState(100);
  const [currentAge, setCurrentAge] = useState(0);
  const [currentPeriod, setCurrentPeriod] = useState(0);
  const [showVIP, setShowVIP] = useState(false);
  const [activeBuildings, setActiveBuildings] = useState<{row: number, col: number, type: string}[]>([]);
  const [buildingInProgress, setBuildingInProgress] = useState<{row: number, col: number, type: string, progress: number} | null>(null);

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
    
    // İzometrik pozisyon hesaplama fonksiyonu
    const getIsoPosition = (row: number, col: number) => {
      const centerX = canvas.width / 2 + (col - row) * cellSize / 2;
      const centerY = canvas.height / 2 - 100 + (col + row) * cellSize / 4;
      return { centerX, centerY };
    };
    
    // İnşa edilmiş yapılar katmanı (grid'in altına çiz)
    for (const building of activeBuildings) {
      const { centerX, centerY } = getIsoPosition(building.row, building.col);
      const buildingType = buildingTypes.find(b => b.id === building.type);
      
      if (buildingType) {
        // Yapı gölgesi
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(centerX, centerY + cellSize/4, cellSize/2, cellSize/4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // İzometrik 3D çizim - yapı tipine göre
        drawIsometric3DBuilding(ctx, centerX, centerY, buildingType.modelId, 1.0);
      }
    }
    
    // İnşaat halindeki yapı (varsa)
    if (buildingInProgress) {
      const { centerX, centerY } = getIsoPosition(buildingInProgress.row, buildingInProgress.col);
      const buildingType = buildingTypes.find(b => b.id === buildingInProgress.type);
      
      if (buildingType) {
        // Yapı gölgesi - inşaat durumuna göre opaklık
        ctx.fillStyle = `rgba(0,0,0,${0.1 * buildingInProgress.progress})`;
        ctx.beginPath();
        ctx.ellipse(centerX, centerY + cellSize/4, cellSize/2 * buildingInProgress.progress, cellSize/4 * buildingInProgress.progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // İnşaat animasyonu
        const progress = buildingInProgress.progress;
        drawIsometric3DBuilding(ctx, centerX, centerY, buildingType.modelId, progress);
        
        // İnşaat ilerleme göstergesi
        ctx.fillStyle = 'white';
        ctx.fillRect(centerX - 15, centerY - 25, 30, 4);
        ctx.fillStyle = 'lime';
        ctx.fillRect(centerX - 15, centerY - 25, 30 * progress, 4);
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
        
        // İzometrik pozisyon - daha yukarı taşınmış merkez
        const { centerX, centerY } = getIsoPosition(row, col);
        
        // Renk belirle - eğer hücrede yapı yoksa ve aktif ise çiz
        if (!isOccupied && !isInProgress) {
          ctx.fillStyle = isHovered ? (selectedBuildingType ? 'rgba(255,240,170,0.8)' : highlightColor) : baseColor;
          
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
        } else if (isHovered && selectedBuildingType) {
          // Seçili yapı varsa ve üzerine gelinen hücrede yapı varsa, 
          // yapının çevresini vurgula
          ctx.strokeStyle = 'rgba(255,0,0,0.5)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(centerX, centerY - cellSize/4);              // üst
          ctx.lineTo(centerX + cellSize/2, centerY);              // sağ
          ctx.lineTo(centerX, centerY + cellSize/4);              // alt
          ctx.lineTo(centerX - cellSize/2, centerY);              // sol
          ctx.closePath();
          ctx.stroke();
        }
        
        // Eğer yapı seçiliyse ve bu hücreye yerleştirilebilirse, seçim göster
        if (isHovered && selectedBuildingType && !isOccupied && !isInProgress) {
          const buildingType = buildingTypes.find(b => b.id === selectedBuildingType);
          if (buildingType) {
            // Yapı gölgesini yarı saydam göster
            ctx.fillStyle = 'rgba(255,255,255,0.2)';
            ctx.beginPath();
            ctx.ellipse(centerX, centerY + cellSize/4, cellSize/2, cellSize/4, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Yerleştirilecek yapının yarı saydam gösterimi
            ctx.globalAlpha = 0.6;
            drawIsometric3DBuilding(ctx, centerX, centerY, buildingType.modelId, 1.0);
            ctx.globalAlpha = 1.0;
          }
        }
      }
    }
    
    // Bilgi metni
    ctx.fillStyle = 'white';
    ctx.font = '12px sans-serif';
    ctx.fillText(`Aktif Hücreler: ${activeCount}/${totalCells}`, 10, 20);
    ctx.fillText(`Dönem: ${currentAgeInfo.name}`, 10, 40);
    
    // Eğer seçili bir yapı varsa, bilgisini göster
    if (selectedBuildingType) {
      const building = buildingTypes.find(b => b.id === selectedBuildingType);
      if (building) {
        ctx.fillText(`Seçili Yapı: ${building.name}`, 10, 60);
        ctx.fillText(`Tıkla ve yerleştir...`, 10, 80);
      }
    }
  };
  
  // İzometrik 3D yapı çizimi - modelId'ye göre (progress: 0.0-1.0 arası)
  const drawIsometric3DBuilding = (ctx: CanvasRenderingContext2D, x: number, y: number, modelId: number, progress: number) => {
    switch (modelId) {
      case 1: // Küçük kulübe
        // Çatı
        ctx.fillStyle = `rgb(${Math.floor(160*progress)},${Math.floor(82*progress)},${Math.floor(45*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/2 * progress); // tepe
        ctx.lineTo(x + cellSize/2 * progress, y - cellSize/4 * progress); // sağ üst
        ctx.lineTo(x, y); // orta
        ctx.lineTo(x - cellSize/2 * progress, y - cellSize/4 * progress); // sol üst
        ctx.closePath();
        ctx.fill();
        
        // Duvarlar
        ctx.fillStyle = `rgb(${Math.floor(120*progress)},${Math.floor(65*progress)},${Math.floor(30*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x + cellSize/2 * progress, y - cellSize/4 * progress); // sağ üst
        ctx.lineTo(x + cellSize/2 * progress, y); // sağ alt
        ctx.lineTo(x, y + cellSize/4 * progress); // alt
        ctx.lineTo(x - cellSize/2 * progress, y); // sol alt
        ctx.lineTo(x - cellSize/2 * progress, y - cellSize/4 * progress); // sol üst
        ctx.lineTo(x, y); // orta
        ctx.closePath();
        ctx.fill();
        break;
        
      case 2: // Çadır (tonqal)
        // Ateş tabanı
        ctx.fillStyle = `rgb(${Math.floor(150*progress)},${Math.floor(75*progress)},${Math.floor(20*progress)})`;
        ctx.beginPath();
        ctx.ellipse(x, y, cellSize/3 * progress, cellSize/6 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Ateş alevleri
        ctx.fillStyle = `rgb(${Math.floor(255*progress)},${Math.floor(150*progress)},${Math.floor(50*progress)})`;
        const flameHeight = (Math.sin(Date.now() / 200) * 0.1 + 0.9) * progress; // Animasyon efekti
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/2 * flameHeight); // tepe
        ctx.quadraticCurveTo(
          x + cellSize/4 * flameHeight, y - cellSize/4 * flameHeight, // kontrol noktası
          x, y // taban
        );
        ctx.quadraticCurveTo(
          x - cellSize/4 * flameHeight, y - cellSize/4 * flameHeight, // kontrol noktası
          x, y - cellSize/2 * flameHeight // tepe
        );
        ctx.fill();
        break;
      
      case 3: // Ovçunun Sığınacağı
        // Çatı/üst kısım
        ctx.fillStyle = `rgb(${Math.floor(210*progress)},${Math.floor(180*progress)},${Math.floor(140*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/3 * progress); // tepe
        ctx.lineTo(x + cellSize/2 * progress, y); // sağ 
        ctx.lineTo(x - cellSize/2 * progress, y); // sol
        ctx.closePath();
        ctx.fill();
        
        // Destek direkleri
        ctx.fillStyle = `rgb(${Math.floor(120*progress)},${Math.floor(65*progress)},${Math.floor(30*progress)})`;
        ctx.fillRect(x - cellSize/3 * progress, y, cellSize/10 * progress, cellSize/4 * progress);
        ctx.fillRect(x + cellSize/3 * progress, y, cellSize/10 * progress, cellSize/4 * progress);
        break;
        
      case 4: // Totem direği
        // Direk ana gövde
        ctx.fillStyle = `rgb(${Math.floor(120*progress)},${Math.floor(80*progress)},${Math.floor(40*progress)})`;
        ctx.fillRect(x - cellSize/10 * progress, y - cellSize/2 * progress, cellSize/5 * progress, cellSize/2 * progress);
        
        // Totem süslemeleri
        ctx.fillStyle = `rgb(${Math.floor(180*progress)},${Math.floor(120*progress)},${Math.floor(60*progress)})`;
        // Üst süs
        ctx.beginPath();
        ctx.arc(x, y - cellSize/2 * progress, cellSize/6 * progress, 0, Math.PI * 2);
        ctx.fill();
        // Orta süs
        ctx.beginPath();
        ctx.rect(x - cellSize/6 * progress, y - cellSize/3 * progress, cellSize/3 * progress, cellSize/10 * progress);
        ctx.fill();
        break;
        
      case 5: // Taş yapı (dome)
        // Kubbe
        ctx.fillStyle = `rgb(${Math.floor(180*progress)},${Math.floor(180*progress)},${Math.floor(180*progress)})`;
        ctx.beginPath();
        ctx.ellipse(x, y - cellSize/6 * progress, cellSize/2 * progress, cellSize/3 * progress, 0, Math.PI, 0);
        ctx.fill();
        
        // Alt kısım
        ctx.fillStyle = `rgb(${Math.floor(160*progress)},${Math.floor(160*progress)},${Math.floor(160*progress)})`;
        ctx.beginPath();
        ctx.ellipse(x, y, cellSize/2 * progress, cellSize/4 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
        
      case 6: // Stonehenge benzeri yapı
        // Taşlar
        ctx.fillStyle = `rgb(${Math.floor(180*progress)},${Math.floor(180*progress)},${Math.floor(180*progress)})`;
        
        // Sol ayak
        ctx.fillRect(x - cellSize/3 * progress, y - cellSize/3 * progress, cellSize/10 * progress, cellSize/2 * progress);
        
        // Sağ ayak
        ctx.fillRect(x + cellSize/4 * progress, y - cellSize/3 * progress, cellSize/10 * progress, cellSize/2 * progress);
        
        // Üst taş
        ctx.fillRect(x - cellSize/3 * progress, y - cellSize/3 * progress, cellSize*2/3 * progress, cellSize/10 * progress);
        break;
        
      case 7: // Stonehenge kompleksi (VIP yapı)
        // Merkezi stonehenge
        ctx.fillStyle = `rgb(${Math.floor(180*progress)},${Math.floor(180*progress)},${Math.floor(180*progress)})`;
        
        // Ana taşlar (daire dizilimli)
        for (let i = 0; i < 5; i++) {
          const angle = (i / 5) * Math.PI * 2;
          const stoneX = x + Math.cos(angle) * cellSize/2 * progress;
          const stoneY = y + Math.sin(angle) * cellSize/4 * progress;
          
          // Dikey taş
          ctx.fillRect(stoneX - cellSize/20 * progress, stoneY - cellSize/4 * progress, cellSize/10 * progress, cellSize/3 * progress);
        }
        
        // Merkez taş - daha büyük özel bir taş
        ctx.fillStyle = `rgb(${Math.floor(160*progress)},${Math.floor(120*progress)},${Math.floor(90*progress)})`;
        ctx.fillRect(x - cellSize/6 * progress, y - cellSize/3 * progress, cellSize/3 * progress, cellSize/10 * progress);
        break;
        
      case 9: // Taş blok
        // Ana blok
        ctx.fillStyle = `rgb(${Math.floor(180*progress)},${Math.floor(180*progress)},${Math.floor(160*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/4 * progress); // üst
        ctx.lineTo(x + cellSize/3 * progress, y - cellSize/8 * progress); // sağ üst
        ctx.lineTo(x + cellSize/3 * progress, y + cellSize/8 * progress); // sağ alt
        ctx.lineTo(x, y + cellSize/4 * progress); // alt
        ctx.lineTo(x - cellSize/3 * progress, y + cellSize/8 * progress); // sol alt
        ctx.lineTo(x - cellSize/3 * progress, y - cellSize/8 * progress); // sol üst
        ctx.closePath();
        ctx.fill();
        
        // Üst yüzey detayları
        ctx.strokeStyle = `rgb(${Math.floor(140*progress)},${Math.floor(140*progress)},${Math.floor(130*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x - cellSize/6 * progress, y - cellSize/8 * progress);
        ctx.lineTo(x + cellSize/6 * progress, y - cellSize/8 * progress);
        ctx.stroke();
        break;
        
      case 10: // Piramit benzeri yapı
        // Ana yapı
        ctx.fillStyle = `rgb(${Math.floor(210*progress)},${Math.floor(180*progress)},${Math.floor(150*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/2 * progress); // tepe
        ctx.lineTo(x + cellSize/3 * progress, y); // sağ alt
        ctx.lineTo(x - cellSize/3 * progress, y); // sol alt
        ctx.closePath();
        ctx.fill();
        
        // Detay çizgileri
        ctx.strokeStyle = `rgb(${Math.floor(170*progress)},${Math.floor(150*progress)},${Math.floor(130*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/2 * progress); // tepeden
        ctx.lineTo(x, y); // aşağı
        ctx.moveTo(x, y - cellSize/4 * progress); // orta noktadan
        ctx.lineTo(x + cellSize/6 * progress, y - cellSize/8 * progress); // sağa
        ctx.lineTo(x - cellSize/6 * progress, y - cellSize/8 * progress); // sola
        ctx.stroke();
        break;
      
      default:
        // Varsayılan basit kare
        ctx.fillStyle = `rgba(200, 200, 200, ${progress})`;
        ctx.fillRect(x - cellSize/4 * progress, y - cellSize/4 * progress, cellSize/2 * progress, cellSize/2 * progress);
    }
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
  
  // Çağ ve dönem bilgilerini tanımla
  const ages = [
    { 
      id: 0, 
      name: "İLK ÇAĞ İNSANLIĞIN DOĞUŞU", 
      periods: [
        { id: 0, name: "İlk İnsanlar", requiredXP: 500 },
        { id: 1, name: "Avcı-Toplayıcılar", requiredXP: 1000 },
        { id: 2, name: "İlk Yerleşimler", requiredXP: 1500 },
      ] 
    },
    { 
      id: 1, 
      name: "İLK ÇAĞ TARIM DEVRİMİ", 
      periods: [
        { id: 0, name: "İlk Tarım Toplulukları", requiredXP: 2000 },
        { id: 1, name: "Yerleşik Hayat", requiredXP: 2500 },
        { id: 2, name: "İlk Şehir Devletleri", requiredXP: 3000 },
      ] 
    }
  ];

  // İlk Çağ Yapılarını tanımla
  const buildingTypes = [
    { 
      id: 'magara', 
      name: 'Mağara Sığınacağı', 
      icon: '🏠', 
      cost: 0, // Ücretsiz
      description: 'İnsanların təbii qayalıqlarda qorunmaq üçün istifadə etdiyi ilk yaşayış məskənləri.',
      size: 1, // 1x1 pixel
      isVIP: false,
      modelId: 1, // Modellerin resim numarası (1 - küçük kulübe)
      buildTime: 3, // İnşaat süresi (saniye)
    },
    { 
      id: 'ocak', 
      name: 'Tonqal Sahəsi', 
      icon: '🔥', 
      cost: 0, // Ücretsiz
      description: 'İstilik, işıq və vəhşi heyvanlardan qorunmaq üçün hazırlanmış ocaq.',
      size: 1,
      isVIP: false,
      modelId: 2, // Modellerin resim numarası (2 - çadır)
      buildTime: 2,
    },
    { 
      id: 'siginacak', 
      name: 'Ovçunun Sığınacağı', 
      icon: '🏕️', 
      cost: 80, 
      description: 'Sadə çubuqlardan və yarpaqlardan düzəldilmiş ov yeri və ya istirahət nöqtəsi.',
      size: 1,
      isVIP: false,
      modelId: 3, // Modellerin resim numarası (3 - barınak)
      buildTime: 5,
    },
    { 
      id: 'alet', 
      name: 'Əl Alətləri Emalatxanası', 
      icon: '⚒️', 
      cost: 100, 
      description: 'Daş baltaların, nizələrin, iti daşların hazırlandığı kiçik emalatxana.',
      size: 1,
      isVIP: false,
      modelId: 5, // Modellerin resim numarası (5 - taş yapı)
      buildTime: 6,
    },
    { 
      id: 'et', 
      name: 'Ət Saxlama Asqısı', 
      icon: '🥩', 
      cost: 60, 
      description: 'Ovlanmış heyvan ətinin asılıb qurudulduğu ibtidai strukturlar.',
      size: 1,
      isVIP: false,
      modelId: 4, // Modellerin resim numarası (4 - totem direği)
      buildTime: 4,
    },
    { 
      id: 'toplanti', 
      name: 'Qəbilə Toplantı Dairəsi', 
      icon: '⭕', 
      cost: 120, 
      description: 'İnsanların birlikdə tonqal ətrafında toplandığı sadə oturacaq və ya daş düzümü.',
      size: 1,
      isVIP: false,
      modelId: 6, // Modellerin resim numarası (6 - stonehenge benzeri yapı)
      buildTime: 7,
    },
    { 
      id: 'sepet', 
      name: 'Yığıcılıq Qutuları (Səbətlər)', 
      icon: '🧺', 
      cost: 40, 
      description: 'Giləmeyvə, qoz və bitkilərin yığılıb saxlanıldığı ilk "anbarlar".',
      size: 1,
      isVIP: false,
      modelId: 9, // Modellerin resim numarası (9 - taş blok)
      buildTime: 3,
    },
    { 
      id: 'resim', 
      name: 'Simvolik Qaya Rəsmi', 
      icon: '🎨', 
      cost: 90, 
      description: 'Mağara divarlarına çəkilmiş heyvan və ov səhnələri (qrafiti forması).',
      size: 1,
      isVIP: false,
      modelId: 10, // Modellerin resim numarası (10 - piramit benzeri yapı)
      buildTime: 5,
    },
    // VIP Binalar
    { 
      id: 'altamira', 
      name: 'Altamira Mağarası', 
      icon: '🏛️', 
      cost: 1000, 
      description: 'Dünyanın ən məşhur Paleolit mağara rəsmlərindən biri. Xüsusi effekt: Mağaranın içində divara çəkilmiş rəsmlər görünür.',
      size: 4, // 4x4 pixel
      isVIP: true,
      focusTimeRequired: 90, // 90 dakika odaklanma
      specialEffect: 'Mağaranın içinde duvara çizilmiş resimler görünür',
      modelId: 7, // Modellerin resim numarası (7 - stonehenge kompleksi)
      buildTime: 15,
    },
    { 
      id: 'chauvet', 
      name: 'Chauvet Mağarası', 
      icon: '🏯', 
      cost: 1500, 
      description: '30.000 il yaşı olan və tamamilə qorunmuş heyvan rəsmləri. Əlavə bonus: Aktiv ediləndə şəhərə qədim ilham simvolu verilir (XP artımı).',
      size: 4,
      isVIP: true,
      focusTimeRequired: 120, // 120 dakika odaklanma
      specialEffect: 'XP artışı sağlar',
      modelId: 7, // Modellerin resim numarası (büyük stonehenge kompleksi)
      buildTime: 20,
    }
  ];
  
  // Yapı seçim panelini temizle
  const handleClearSelection = () => {
    setSelectedBuildingType(null);
  };
  
  // Geri dönüş işlemi
  const handleGoBack = () => {
    setSelectedBuildingType(null);
  };
  
  // XP ve para kazanma
  const earnRewards = () => {
    // Her odaklanmada 10 XP ve 5 para kazandır
    setCurrentXP(prevXP => prevXP + 10);
    setMoney(prevMoney => prevMoney + 5);
    
    // Dönem tamamlandıysa bir sonraki döneme geç
    const currentAgePeriods = ages[currentAge].periods;
    if (currentXP + 10 >= currentAgePeriods[currentPeriod].requiredXP) {
      if (currentPeriod < currentAgePeriods.length - 1) {
        // Sonraki döneme geç
        setCurrentPeriod(prevPeriod => prevPeriod + 1);
      } else if (currentAge < ages.length - 1) {
        // Sonraki çağa geç
        setCurrentAge(prevAge => prevAge + 1);
        setCurrentPeriod(0);
      }
    }
  };
  
  // Bir yapı satın al
  const purchaseBuilding = (buildingId: string) => {
    const building = buildingTypes.find(b => b.id === buildingId);
    if (building && money >= building.cost) {
      setMoney(prevMoney => prevMoney - building.cost);
      setSelectedBuildingType(buildingId);
    }
  };
  
  // Seçilen yapıyı griddeki hücreye yerleştir
  const placeBuilding = (row: number, col: number) => {
    if (!selectedBuildingType) return;
    
    // Hücrede zaten bir yapı var mı kontrol et
    const hasExistingBuilding = activeBuildings.some(b => b.row === row && b.col === col);
    if (hasExistingBuilding) return;
    
    // İnşa animasyonunu başlat
    const building = buildingTypes.find(b => b.id === selectedBuildingType);
    if (building) {
      setBuildingInProgress({
        row, 
        col, 
        type: selectedBuildingType,
        progress: 0
      });
      
      // İnşa tamamlandığında yapıyı aktif yapılara ekle
      const buildDuration = building.buildTime * 1000; // milisaniye cinsinden
      const startTime = Date.now();
      
      const buildInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(1, elapsed / buildDuration);
        
        setBuildingInProgress(prev => prev ? {...prev, progress} : null);
        
        if (progress >= 1) {
          clearInterval(buildInterval);
          setBuildingInProgress(null);
          setActiveBuildings(prev => [...prev, {row, col, type: selectedBuildingType!}]);
          setSelectedBuildingType(null); // Yerleştirme işleminden sonra seçimi sıfırla
        }
      }, 100);
    }
  };
  
  // Fareye tıklama işlemi - yapı yerleştirme
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (selectedBuildingType && hoveredCell) {
      placeBuilding(hoveredCell.row, hoveredCell.col);
    }
  };

  // Her session sonunda XP ve para kazandırmak için
  useEffect(() => {
    if (sessionTime > 0 && sessionTime % 10 === 0) {
      earnRewards();
    }
  }, [sessionTime]);

  // Mevcut dönem ve çağ bilgisini al
  const currentAgeInfo = ages[currentAge];
  const currentPeriodInfo = currentAgeInfo.periods[currentPeriod];
  const nextPeriodAvailable = currentPeriod < currentAgeInfo.periods.length - 1;
  const nextAgeAvailable = currentAge < ages.length - 1;
  
  return (
    <div className="w-full min-h-[600px] flex flex-col">
      {/* Üst kontrol paneli - minimal ve sade */}
      <div className="bg-white py-2 px-3 mb-4 rounded-lg shadow flex justify-between items-center">
        {/* Sol: Dönem ve Çağ Bilgisi */}
        <div className="flex items-center">
          <div className="text-amber-800 font-bold text-sm mr-1">{currentAgeInfo.name}</div>
        </div>
        
        {/* Orta: İlerleme */}
        <div className="flex flex-col items-center">
          <div className="mb-1 flex items-center">
            <div className="text-amber-700 font-medium text-sm mr-2">
              {currentPeriodInfo.name}
            </div>
            <div className="bg-gray-100 w-24 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-amber-500 h-full" 
                style={{ width: `${(currentXP / currentPeriodInfo.requiredXP) * 100}%` }}
              ></div>
            </div>
            <div className="text-xs text-gray-600 ml-1">{currentXP}/{currentPeriodInfo.requiredXP} XP</div>
          </div>
          
          {nextPeriodAvailable && (
            <div className="text-xs text-gray-500">
              Sonraki: {currentAgeInfo.periods[currentPeriod + 1].name}
            </div>
          )}
          {!nextPeriodAvailable && nextAgeAvailable && (
            <div className="text-xs text-gray-500">
              Sonraki: {ages[currentAge + 1].name}
            </div>
          )}
        </div>
        
        {/* Para Bilgisi */}
        <div className="text-xs font-medium text-amber-800">
          {money} Para
        </div>
        
        {/* Sağ: Butonlar */}
        <div className="flex">
          <button 
            onClick={handleGoBack} 
            className="text-xs px-2 py-1 bg-gray-100 rounded mr-2"
          >
            GERİ
          </button>
          
          {(nextPeriodAvailable && currentXP >= currentPeriodInfo.requiredXP) && (
            <button 
              onClick={() => setCurrentPeriod(prev => prev + 1)} 
              className="text-xs px-2 py-1 bg-amber-100 text-amber-800 rounded"
            >
              → Sonraki Dönem
            </button>
          )}
          
          {(!nextPeriodAvailable && nextAgeAvailable && currentXP >= currentPeriodInfo.requiredXP) && (
            <button 
              onClick={() => {
                setCurrentAge(prev => prev + 1);
                setCurrentPeriod(0);
              }} 
              className="text-xs px-2 py-1 bg-amber-100 text-amber-800 rounded"
            >
              → Sonraki Çağ
            </button>
          )}
        </div>
      </div>
      
      {/* Yapı seçme kısmı - 3D görünümleri ile */}
      <div className="bg-white p-3 mb-4 rounded-lg shadow">
        <div className="flex justify-between items-center mb-2">
          <div className="text-sm font-bold">Yapı Seçimi</div>
          <div className="flex space-x-2">
            <button 
              onClick={() => setShowVIP(!showVIP)} 
              className="text-xs px-2 py-1 bg-amber-100 text-amber-800 rounded"
            >
              {showVIP ? "Normal Yapılar" : "VIP Yapılar"}
            </button>
          </div>
        </div>
        
        {/* Yapı listesi */}
        <div className="grid grid-cols-4 gap-2">
          {buildingTypes
            .filter(building => building.isVIP === showVIP)
            .map(building => (
              <div
                key={building.id}
                onClick={() => purchaseBuilding(building.id)}
                className={`p-2 rounded border relative ${money < building.cost ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-amber-50'} ${selectedBuildingType === building.id ? 'bg-amber-100 border-amber-500' : 'bg-gray-50 border-gray-200'}`}
              >
                <div className="flex items-center mb-1">
                  <div className="text-xl mr-1">{building.icon}</div>
                  <div className="text-xs font-medium">{building.name}</div>
                </div>
                
                <div className="absolute top-1 right-1 bg-amber-100 text-amber-800 px-1 rounded text-xs">
                  💰 {building.cost}
                </div>
                
                {building.isVIP && (
                  <div className="absolute bottom-1 right-1 bg-purple-100 text-purple-800 px-1 rounded text-xs">
                    ⏱️ {building.focusTimeRequired} dk
                  </div>
                )}
                
                {/* Yapı açıklaması */}
                <div className="opacity-0 hover:opacity-100 transition-opacity absolute -top-12 left-0 bg-black bg-opacity-80 text-white p-2 rounded text-xs z-10 w-48">
                  {building.description}
                </div>
                
                {/* 3D görsel gösterimi */}
                <div className="h-16 bg-amber-50 rounded flex items-center justify-center relative overflow-hidden">
                  {/* 3D model numarasına göre gösterilen görseller */}
                  <div className="relative w-full h-full flex items-center justify-center">
                    {building.modelId === 1 && (
                      <div className="w-10 h-10 bg-amber-800 border-amber-900 border rounded-sm transform rotate-45 relative">
                        <div className="absolute -top-3 -left-1 w-12 h-4 bg-amber-600 border-amber-900 border transform -rotate-45"></div>
                      </div>
                    )}
                    
                    {building.modelId === 2 && (
                      <div className="w-12 h-8 bg-amber-200 border-amber-300 border rounded-full transform -skew-x-12 relative overflow-hidden">
                        <div className="absolute bottom-0 left-0 w-4 h-4 bg-amber-700 border-amber-800 border-r"></div>
                      </div>
                    )}
                    
                    {building.modelId === 3 && (
                      <div className="w-14 h-8 bg-amber-700 border-amber-800 border relative">
                        <div className="absolute -top-4 left-0 w-14 h-8 bg-amber-200 border-amber-300 border transform skew-x-12"></div>
                      </div>
                    )}
                    
                    {building.modelId === 4 && (
                      <div className="w-4 h-12 bg-amber-800 border-amber-900 border relative">
                        <div className="absolute top-0 left-0 w-4 h-3 bg-amber-700 border-amber-800 border-b transform"></div>
                        <div className="absolute top-4 left-0 w-4 h-3 bg-amber-700 border-amber-800 border-b transform"></div>
                        <div className="absolute top-8 left-0 w-4 h-3 bg-amber-700 border-amber-800 border-b transform"></div>
                      </div>
                    )}
                    
                    {building.modelId === 5 && (
                      <div className="w-12 h-8 bg-amber-300 border-amber-400 border rounded-t-full relative overflow-hidden">
                        <div className="absolute bottom-0 left-0 w-12 h-2 bg-amber-800"></div>
                      </div>
                    )}
                    
                    {building.modelId === 6 && (
                      <div className="relative">
                        <div className="absolute left-0 top-0 w-3 h-8 bg-stone-300 border-stone-400 border rounded-sm"></div>
                        <div className="absolute left-4 top-0 w-3 h-8 bg-stone-300 border-stone-400 border rounded-sm"></div>
                        <div className="absolute left-8 top-0 w-3 h-8 bg-stone-300 border-stone-400 border rounded-sm"></div>
                        <div className="absolute left-2 top-0 w-10 h-2 bg-stone-400 border-stone-500 border transform -translate-y-2"></div>
                      </div>
                    )}
                    
                    {building.modelId === 7 && (
                      <div className="relative">
                        <div className="absolute left-0 top-0 w-2 h-6 bg-stone-300 border-stone-400 border rounded-sm"></div>
                        <div className="absolute left-3 top-0 w-2 h-8 bg-stone-300 border-stone-400 border rounded-sm"></div>
                        <div className="absolute left-6 top-0 w-2 h-7 bg-stone-300 border-stone-400 border rounded-sm"></div>
                        <div className="absolute left-9 top-0 w-2 h-6 bg-stone-300 border-stone-400 border rounded-sm"></div>
                        <div className="absolute left-12 top-0 w-2 h-8 bg-stone-300 border-stone-400 border rounded-sm"></div>
                        <div className="absolute left-0 top-0 w-14 h-2 bg-stone-400 border-stone-500 border transform -translate-y-2"></div>
                      </div>
                    )}
                    
                    {building.modelId === 9 && (
                      <div className="w-8 h-8 bg-stone-300 border-stone-400 border transform perspective-500 rotateX-30 relative">
                        <div className="absolute -top-2 left-0 w-8 h-2 bg-stone-200 border-stone-300 border transform -skew-x-20"></div>
                      </div>
                    )}
                    
                    {building.modelId === 10 && (
                      <div className="w-0 h-0 border-l-8 border-r-8 border-b-[16px] border-l-transparent border-r-transparent border-b-stone-300 relative">
                        <div className="absolute -bottom-1 -left-8 w-16 h-2 bg-amber-600 rounded-sm"></div>
                      </div>
                    )}
                    
                    {/* Yapının temel zemini */}
                    <div className="absolute bottom-0 left-0 w-full h-2 bg-amber-600 border-amber-700 border-t z-0"></div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
      
      {/* Grid - Bu kısma hiç dokunmuyoruz, sadece tıklama olayı ekliyoruz */}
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