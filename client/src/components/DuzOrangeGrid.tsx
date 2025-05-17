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
      }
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
    modelId: 1, // İnşa modeli ID
    buildTime: 5,
    focusTimeRequired: 5,
    isVIP: false,
    availableAge: 0,
    availablePeriod: 0,
    unlockXP: 0,
    buildBonus: 5 // İnşa edildiğinde kazanılan XP
  },
  { 
    id: 'campfire', 
    name: 'Kamp Ateşi', 
    icon: '🔥', 
    cost: 30,
    description: 'İnsanlığın en önemli keşiflerinden olan ateş, yemek pişirmek ve ısınmak için kullanılırdı.',
    size: 1,
    modelId: 2,
    buildTime: 10,
    focusTimeRequired: 10,
    isVIP: false,
    availableAge: 0,
    availablePeriod: 0,
    unlockXP: 10,
    buildBonus: 10
  },
  { 
    id: 'cave_painting', 
    name: 'Mağara Sanatı', 
    icon: '🎨', 
    cost: 70,
    description: 'İlk insanların mağara duvarlarına yaptığı, av sahneleri ve ritüelleri tasvir eden sanat eserleri.',
    size: 1,
    modelId: 3,
    buildTime: 15,
    focusTimeRequired: 15,
    isVIP: false,
    availableAge: 0,
    availablePeriod: 0,
    unlockXP: 30,
    buildBonus: 15
  },
  { 
    id: 'hunting_grounds', 
    name: 'Av Alanı', 
    icon: '🏹', 
    cost: 120,
    description: 'İlk toplulukların hayatta kalması için avlanma ve yiyecek toplama bölgeleri.',
    size: 2,
    modelId: 4,
    buildTime: 20,
    focusTimeRequired: 20,
    isVIP: false,
    availableAge: 0,
    availablePeriod: 0,
    unlockXP: 50,
    buildBonus: 20
  },
  { 
    id: 'primitive_hut', 
    name: 'İlkel Kulübe', 
    icon: '🛖', 
    cost: 200,
    description: 'Dal, yaprak ve çamurdan yapılmış, göçebe toplulukların kullandığı ilk barınaklar.',
    size: 2,
    modelId: 5,
    buildTime: 25,
    focusTimeRequired: 25,
    isVIP: false,
    availableAge: 0,
    availablePeriod: 0,
    unlockXP: 100,
    buildBonus: 25
  },
  { 
    id: 'settlement', 
    name: 'İlk Yerleşim', 
    icon: '🏘️', 
    cost: 350,
    description: 'Birkaç ailenin bir araya gelerek oluşturduğu küçük, kalıcı topluluk merkezi.',
    size: 3,
    modelId: 6,
    buildTime: 30,
    focusTimeRequired: 30,
    isVIP: false,
    availableAge: 0,
    availablePeriod: 0,
    unlockXP: 200,
    buildBonus: 30
  },
  { 
    id: 'agriculture_field', 
    name: 'Tarım Alanı', 
    icon: '🌱', 
    cost: 500,
    description: 'İnsanlığın yerleşik hayata geçişinde devrim yaratan ilk tarım alanları.',
    size: 3,
    modelId: 7,
    buildTime: 35,
    focusTimeRequired: 40,
    isVIP: false,
    availableAge: 0,
    availablePeriod: 0,
    unlockXP: 350,
    buildBonus: 35
  },
  { 
    id: 'crafting_center', 
    name: 'Zanaat Merkezi', 
    icon: '⚒️', 
    cost: 700,
    description: 'İlk alet, silah ve günlük eşyaların üretildiği topluluk çalışma alanı.',
    size: 3,
    modelId: 8,
    buildTime: 40,
    focusTimeRequired: 45,
    isVIP: false,
    availableAge: 0,
    availablePeriod: 0,
    unlockXP: 500,
    buildBonus: 40
  },
  { 
    id: 'stonehenge', 
    name: 'Taş Anıt', 
    icon: '🗿', 
    cost: 1200,
    description: 'Ayinler ve astronom gözlemler için dikilmiş devasa taş anıtlar.',
    size: 4,
    modelId: 9,
    buildTime: 60,
    focusTimeRequired: 60,
    isVIP: true,
    availableAge: 0,
    availablePeriod: 0,
    unlockXP: 800,
    buildBonus: 60
  },
  { 
    id: 'ancient_temple', 
    name: 'Antik Tapınak', 
    icon: '🏛️', 
    cost: 2000,
    description: 'İlk dönem medeniyetlerin tanrılarına ayinler düzenledikleri kutsal yapılar.',
    size: 4,
    modelId: 10,
    buildTime: 90,
    focusTimeRequired: 90,
    isVIP: true,
    availableAge: 0,
    availablePeriod: 0,
    unlockXP: 1500,
    buildBonus: 90
  }
];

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
  
  // Izgaranın boyutları - piksel sayısı 144 olarak ayarlandı (12x12)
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
  const [money, setMoney] = useState(500); // Test için 1000 -> 500 olarak ayarlandı
  const [currentAge, setCurrentAge] = useState(0);
  const [currentPeriod, setCurrentPeriod] = useState(0);
  const [showVIP, setShowVIP] = useState(true); // Test için VIP açıldı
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
  
  // Binanın üzerine gelindiğinde açıklama göster
  const drawBuildingInfo = (ctx: CanvasRenderingContext2D, x: number, y: number, buildingType: any, progress: number) => {
    if (!ctx) return;
    
    // Metinleri hazırla
    const name = buildingType.name || "Yapı";
    const description = buildingType.description || "Bilgi yok";
    const progressText = progress < 1 ? `İnşaat: %${Math.round(progress * 100)}` : "Tamamlandı";
    
    // Metin stili
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    
    // Metin genişliklerini hesapla
    const textWidth1 = ctx.measureText(name).width;
    const textWidth2 = ctx.measureText(description.substring(0, 30)).width;
    const textWidth3 = ctx.measureText(progressText).width;
    const maxWidth = Math.max(textWidth1, textWidth2, textWidth3);
    
    // Arka plan için boyutlar
    const padding = 6;
    const totalWidth = maxWidth + padding * 2;
    const totalHeight = 80; // Üç satır metin + boşluklar
    
    // Arka plan panosu çiz (izometrik görünüm için hafif açılı)
    ctx.save();
    ctx.translate(x, y - cellSize - totalHeight/2);
    
    // Arka plan gölgesi
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.fillRect(3, 3, totalWidth, totalHeight);
    
    // Arka plan panosu
    ctx.fillStyle = "rgba(40, 40, 40, 0.9)";
    ctx.fillRect(0, 0, totalWidth, totalHeight);
    
    // Panel kenarlığı
    ctx.strokeStyle = progress < 1 ? "rgba(255, 165, 0, 0.8)" : "rgba(0, 255, 0, 0.8)";
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, totalWidth, totalHeight);
    
    // Metinleri çiz
    ctx.fillStyle = "#FFA500"; // Orange
    ctx.fillText(name, totalWidth/2, 18);
    
    ctx.font = "10px Arial";
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    
    // Açıklamayı birkaç satıra böl
    const words = description.split(' ');
    let line = '';
    let y1 = 40;
    const lineHeight = 16;
    
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      
      if (testWidth > totalWidth - padding * 2 && n > 0) {
        ctx.fillText(line, totalWidth/2, y1);
        line = words[n] + ' ';
        y1 += lineHeight;
        
        // En fazla 2 satır göster
        if (y1 > 40 + lineHeight) {
          line += '...';
          break;
        }
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, totalWidth/2, y1);
    
    // İlerleme metni
    ctx.font = "bold 10px Arial";
    ctx.fillStyle = progress < 1 ? "#FFA500" : "#4CAF50";
    ctx.fillText(progressText, totalWidth/2, 65);
    
    ctx.restore();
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
    
    // İzometrik pozisyon hesaplama fonksiyonu - en optimal konuma yerleştirildi
    const getIsoPosition = (row: number, col: number) => {
      const centerX = canvas.width / 2 + (col - row) * cellSize / 2.1; // Optimal uzaklaştırma için 2.1 oranı
      const centerY = canvas.height / 2 - 120 + (col + row) * cellSize / 4.2; // -100 -> -120 ile tam istenen yüksekliğe alındı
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
        
        // İzometrik 3D çizim - yapı tipine göre - daha belirgin konturlar ve efektler ile
        // Aydınlatma efekti - yapının altına doğru daha koyu bir ton ekliyoruz
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX + cellSize/2, centerY + cellSize/4);
        ctx.lineTo(centerX, centerY + cellSize/2);
        ctx.lineTo(centerX - cellSize/2, centerY + cellSize/4);
        ctx.closePath();
        ctx.fill();
        
        // Asıl 3D yapı çizimi - tamamlanma durumunu da geçir
        const isVIPBuilding = buildingType.isVIP && buildingType.size === 4;
        const isCompleted = building.isCompleted !== false; // undefined ise true kabul et
        drawIsometric3DBuilding(ctx, centerX, centerY, buildingType.modelId, 1.0, isVIPBuilding, isCompleted);
        
        // Yapıyı vurgulamak için ek bir kontur çizgi
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - cellSize/3);
        ctx.lineTo(centerX + cellSize/2, centerY);
        ctx.lineTo(centerX, centerY + cellSize/3);
        ctx.lineTo(centerX - cellSize/2, centerY);
        ctx.closePath();
        ctx.stroke();
        
        // Yapının üstüne X (silme) butonu ekle - fare ile üzerine gelince göster
        if (hoveredCell && hoveredCell.row === building.row && hoveredCell.col === building.col && !selectedBuildingType) {
          // Buton arka planı
          ctx.fillStyle = 'rgba(220, 50, 50, 0.8)'; // Kırmızı
          ctx.beginPath();
          ctx.arc(centerX + cellSize/2, centerY - cellSize/3, 8, 0, Math.PI * 2);
          ctx.fill();
          
          // X sembolü
          ctx.strokeStyle = 'white';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(centerX + cellSize/2 - 3, centerY - cellSize/3 - 3);
          ctx.lineTo(centerX + cellSize/2 + 3, centerY - cellSize/3 + 3);
          ctx.moveTo(centerX + cellSize/2 + 3, centerY - cellSize/3 - 3);
          ctx.lineTo(centerX + cellSize/2 - 3, centerY - cellSize/3 + 3);
          ctx.stroke();
          
          // Yapı bilgi etiketi - daha okunaklı ve detaylı
          const labelBgWidth = 120;
          const labelBgHeight = 70;
          const labelX = centerX + cellSize/1.5;
          const labelY = centerY - cellSize/2;
          
          // Basit dikdörtgen etiket - daha güvenilir çalışması için
          ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
          ctx.fillRect(labelX, labelY, labelBgWidth, labelBgHeight);
          
          // Kenar çizgisi
          ctx.strokeStyle = building.isCompleted === false ? 'rgba(255, 180, 50, 0.9)' : 'rgba(80, 180, 255, 0.9)';
          ctx.lineWidth = 2;
          ctx.strokeRect(labelX, labelY, labelBgWidth, labelBgHeight);
          
          // Yapı bilgileri
          ctx.font = 'bold 12px Arial';
          ctx.fillStyle = building.isCompleted === false ? 'rgba(255, 200, 50, 1.0)' : 'white';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          ctx.fillText(buildingType.name, labelX + 8, labelY + 8);
          
          // Yapı durumu
          ctx.font = '10px Arial';
          ctx.fillStyle = building.isCompleted === false ? 'rgba(255, 180, 50, 0.9)' : 'rgba(100, 200, 255, 0.9)';
          ctx.fillText(building.isCompleted === false ? '★ YARIMÇIQ İNŞAAT' : '★ TAM TAMAMLANMIŞ', labelX + 8, labelY + 25);
          
          // Yapı tipi ve bonus
          ctx.font = '10px Arial';
          ctx.fillStyle = 'rgba(200, 200, 200, 0.9)';
          ctx.fillText(`Tip: ${buildingType.isVIP ? 'VIP Yapı' : 'Normal Yapı'}`, labelX + 8, labelY + 40);
          
          // Maliyet
          ctx.fillStyle = 'rgba(255, 220, 100, 0.9)';
          ctx.fillText(`Maliyet: ${buildingType.cost} Coin`, labelX + 8, labelY + 55);
        }
      }
    }
    
    // İnşaat halindeki yapı (varsa)
    if (buildingInProgress) {
      // Izgara sınırları içinde olduğundan emin olmak için kontroller ekle
      if (buildingInProgress.row < 0 || buildingInProgress.row >= gridHeight || 
          buildingInProgress.col < 0 || buildingInProgress.col >= gridWidth) {
        // Sınırların dışındaysa işlemi atla
      } else {
      // Izgara sınırları içinde olduğundan emin olmak için kontroller ekle
      if (buildingInProgress.row >= 0 && buildingInProgress.row < gridHeight && 
          buildingInProgress.col >= 0 && buildingInProgress.col < gridWidth) {
        
        const { centerX, centerY } = getIsoPosition(buildingInProgress.row, buildingInProgress.col);
        const buildingType = buildingTypes.find(b => b.id === buildingInProgress.type);
        
        if (buildingType) {
          // Yapı gölgesi - inşaat durumuna göre opaklık
          ctx.fillStyle = `rgba(0,0,0,${0.1 * buildingInProgress.progress})`;
          ctx.beginPath();
          ctx.ellipse(centerX, centerY + cellSize/4, cellSize/2 * buildingInProgress.progress, cellSize/4 * buildingInProgress.progress, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // İnşaat animasyonu - Odaklanma süresine bağlı tamamlanma durumu
          const progress = buildingInProgress.progress;
          const odaklanmaDakikasi = Math.floor(sessionTime / 60);
          const isFullyBuilt = odaklanmaDakikasi >= 60; // 1 saatten fazla odaklanma tam bina
          const isVIPBuilding = buildingType.isVIP && buildingType.size === 4;
          
          drawIsometric3DBuilding(ctx, centerX, centerY, buildingType.modelId, progress, isVIPBuilding, isFullyBuilt);
          
          // İnşaat alanı efekti (yuvarlak parçacıklar)
          if (progress < 0.9) {
          for (let i = 0; i < 5; i++) {
            const particleSize = Math.random() * 3 + 1;
            const angle = Math.random() * Math.PI * 2;
            const distance = (Math.random() * 0.5 + 0.5) * cellSize / 2;
            const particleX = centerX + Math.cos(angle) * distance;
            const particleY = centerY + Math.sin(angle) * distance / 2;
            
            ctx.fillStyle = `rgba(255,255,255,${(0.7 - progress * 0.5) * Math.random()})`;
            ctx.beginPath();
            ctx.arc(particleX, particleY, particleSize, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        
        // İnşaat ilerleme göstergesi - daha modern ve görünür
        const barWidth = 34;
        const barHeight = 5;
        
        // Arka plan - yuvarlatılmış dikdörtgen çizimi
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.beginPath();
        ctx.moveTo(centerX - barWidth/2 + 2, centerY - 30);
        ctx.lineTo(centerX + barWidth/2 - 2, centerY - 30);
        ctx.quadraticCurveTo(centerX + barWidth/2, centerY - 30, centerX + barWidth/2, centerY - 30 + 2);
        ctx.lineTo(centerX + barWidth/2, centerY - 30 + barHeight - 2);
        ctx.quadraticCurveTo(centerX + barWidth/2, centerY - 30 + barHeight, centerX + barWidth/2 - 2, centerY - 30 + barHeight);
        ctx.lineTo(centerX - barWidth/2 + 2, centerY - 30 + barHeight);
        ctx.quadraticCurveTo(centerX - barWidth/2, centerY - 30 + barHeight, centerX - barWidth/2, centerY - 30 + barHeight - 2);
        ctx.lineTo(centerX - barWidth/2, centerY - 30 + 2);
        ctx.quadraticCurveTo(centerX - barWidth/2, centerY - 30, centerX - barWidth/2 + 2, centerY - 30);
        ctx.closePath();
        ctx.fill();
        
        // İlerleme çubuğu
        const gradient = ctx.createLinearGradient(centerX - barWidth/2, 0, centerX - barWidth/2 + barWidth * progress, 0);
        gradient.addColorStop(0, '#ffa700');
        gradient.addColorStop(1, '#ff4500');
        ctx.fillStyle = gradient;
        
        // İlerleme çubuğu (yuvarlatılmış dikdörtgen)
        const progressWidth = barWidth * progress;
        if (progressWidth > 4) {
          ctx.beginPath();
          ctx.moveTo(centerX - barWidth/2 + 2, centerY - 30);
          ctx.lineTo(centerX - barWidth/2 + progressWidth - 2, centerY - 30);
          ctx.quadraticCurveTo(centerX - barWidth/2 + progressWidth, centerY - 30, centerX - barWidth/2 + progressWidth, centerY - 30 + 2);
          ctx.lineTo(centerX - barWidth/2 + progressWidth, centerY - 30 + barHeight - 2);
          ctx.quadraticCurveTo(centerX - barWidth/2 + progressWidth, centerY - 30 + barHeight, centerX - barWidth/2 + progressWidth - 2, centerY - 30 + barHeight);
          ctx.lineTo(centerX - barWidth/2 + 2, centerY - 30 + barHeight);
          ctx.quadraticCurveTo(centerX - barWidth/2, centerY - 30 + barHeight, centerX - barWidth/2, centerY - 30 + barHeight - 2);
          ctx.lineTo(centerX - barWidth/2, centerY - 30 + 2);
          ctx.quadraticCurveTo(centerX - barWidth/2, centerY - 30, centerX - barWidth/2 + 2, centerY - 30);
          ctx.closePath();
          ctx.fill();
        }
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
    ctx.fillText(`Dönem: ${ages[currentAge].name}`, 10, 40);
    
    // Eğer seçili bir yapı varsa, bilgisini göster
    if (selectedBuildingType) {
      const building = buildingTypes.find(b => b.id === selectedBuildingType);
      if (building) {
        ctx.fillText(`Seçili Yapı: ${building.name}`, 10, 60);
        ctx.fillText(`Tıkla ve yerleştir...`, 10, 80);
      }
    }
    
    // Fare üzerindeki binanın bilgisini göster
    if (hoveredBuilding) {
      const { centerX, centerY } = getIsoPosition(hoveredBuilding.row, hoveredBuilding.col);
      const buildingType = buildingTypes.find(b => b.id === hoveredBuilding.type);
      
      if (buildingType) {
        // Bina bilgi kutusunu görüntüle
        const building = activeBuildings.find(b => b.row === hoveredBuilding.row && b.col === hoveredBuilding.col);
        const isCompleted = building && building.isCompleted !== false; // undefined veya true ise tamamlanmış demektir
        const progress = isCompleted ? 1.0 : 0.5; // Yarım kalan binalar için %50 ilerleme
        
        drawBuildingInfo(ctx, centerX, centerY, buildingType, progress);
      }
    }
  };
  
  // İzometrik 3D yapı çizimi - modelId'ye göre (progress: 0.0-1.0 arası)
  const drawIsometric3DBuilding = (ctx: CanvasRenderingContext2D, x: number, y: number, modelId: number, progress: number, isVIP: boolean = false, isCompleted: boolean = true) => {
    // 3D efektlerini artırmak için şimdi gölge çizeceğiz - daha belirgin
    const drawShadow = () => {
      // Dış gölge - daha yumuşak ve daha geniş
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath();
      ctx.ellipse(x, y + cellSize/4, cellSize/1.7 * progress, cellSize/3.5 * progress, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // İç gölge - daha koyu
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(x, y + cellSize/4, cellSize/2 * progress, cellSize/4 * progress, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    
    // 3D çizgiler için kenar çizimi fonksiyonu - çok daha belirgin ve kalın
    const drawEdge = (x1: number, y1: number, x2: number, y2: number, color: string) => {
      // Çok daha kalın ve çok daha belirgin kenarlar
      ctx.lineWidth = 3.5 * progress;
      
      // Kenar altı gölge - daha güçlü 3D derinlik efekti için
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.beginPath();
      ctx.moveTo(x1 + 1.5, y1 + 1.5);
      ctx.lineTo(x2 + 1.5, y2 + 1.5);
      ctx.stroke();
      
      // Asıl kenar - daha parlak
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      
      // Kenar üstü ışık vurgusu - 3D efektini güçlendirmek için
      if (progress > 0.8) {
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1.5 * progress;
        ctx.beginPath();
        ctx.moveTo(x1 - 0.5, y1 - 0.5);
        ctx.lineTo(x2 - 0.5, y2 - 0.5);
        ctx.stroke();
      }
    };
    
    // Her modelden önce gölge çiz
    drawShadow();
    
    // VIP binalar için boyut çarpanı - daha büyük ve etkileyici görüntü
    const sizeMultiplier = isVIP ? 1.8 : 1.0; 
    
    // Progress değerini bina tamamlanma durumuna göre ayarla (yarımçık binalar)
    const effectiveProgress = progress * (isCompleted ? 1.0 : 0.8);
    
    // Tamamlanmamış bina (yarımçık) için ayarlar
    const buildingOpacity = isCompleted ? 1.0 : 0.7; // Yarımçık binalar daha soluk
    const buildingHeight = isCompleted ? 1.0 : 0.6;  // Yarımçık binalar daha kısa
    
    // İnşaat İskelesi Efekti - Yarımçık binalarda göster
    if (!isCompleted) {
      // Yarımçık binalar için inşaat iskelesi efekti
      const scaffoldColor = 'rgba(120, 80, 40, 0.8)';
      const scaffoldWidth = cellSize * 0.04 * progress;
      
      // Ana iskeleler
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const offsetX = Math.cos(angle) * cellSize/2 * sizeMultiplier * progress;
        const offsetY = Math.sin(angle) * cellSize/4 * sizeMultiplier * progress;
        
        ctx.strokeStyle = scaffoldColor;
        ctx.lineWidth = scaffoldWidth;
        ctx.beginPath();
        ctx.moveTo(x + offsetX, y + offsetY);
        ctx.lineTo(x + offsetX, y - cellSize/2 * buildingHeight * progress);
        ctx.stroke();
      }
      
      // Yatay bağlantılar
      for (let i = 0; i < 2; i++) {
        const height = y - (cellSize/4 + i * cellSize/4) * buildingHeight * progress;
        
        ctx.strokeStyle = scaffoldColor;
        ctx.lineWidth = scaffoldWidth;
        ctx.beginPath();
        ctx.ellipse(x, height, cellSize/2 * sizeMultiplier * progress, cellSize/4 * sizeMultiplier * progress, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      // İnşaat malzemeleri efekti
      for (let i = 0; i < 5; i++) {
        const angle = Math.random() * Math.PI * 2;
        const distance = (Math.random() * 0.5 + 0.5) * cellSize/2 * progress;
        const materialX = x + Math.cos(angle) * distance;
        const materialY = y + Math.sin(angle) * distance/2;
        const materialSize = 3 + Math.random() * 4;
        
        ctx.fillStyle = `rgb(${140 + Math.floor(Math.random()*80)},${90 + Math.floor(Math.random()*40)},${60 + Math.floor(Math.random()*20)})`;
        ctx.beginPath();
        ctx.rect(materialX - materialSize/2, materialY - materialSize/2, materialSize, materialSize);
        ctx.fill();
      }
    }
    
    switch (modelId) {
      case 1: // Mağara sığınacağı - Mega Ultra gerçekçi ve çok daha büyük görünümlü
        // Zemin platformu - daha geniş ve gerçekçi
        const floorGradient = ctx.createLinearGradient(
          x - cellSize/1.6 * progress, 
          y, 
          x + cellSize/1.6 * progress, 
          y + cellSize/1.6 * progress
        );
        floorGradient.addColorStop(0, `rgb(${Math.floor(140*progress)},${Math.floor(95*progress)},${Math.floor(55*progress)})`);
        floorGradient.addColorStop(0.6, `rgb(${Math.floor(120*progress)},${Math.floor(70*progress)},${Math.floor(40*progress)})`);
        floorGradient.addColorStop(1, `rgb(${Math.floor(90*progress)},${Math.floor(55*progress)},${Math.floor(25*progress)})`);
        
        // Zemin platformu - daha genişletildi
        ctx.fillStyle = floorGradient;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + cellSize/1.6 * progress, y + cellSize/3.2 * progress);
        ctx.lineTo(x, y + cellSize/1.6 * progress);
        ctx.lineTo(x - cellSize/1.6 * progress, y + cellSize/3.2 * progress);
        ctx.closePath();
        ctx.fill();
        
        // Zemin üstü taş dokusu - daha fazla taş eklendi
        for (let i = 0; i < 10; i++) {
          const stoneX = x - cellSize/2.5 + Math.random() * cellSize;
          const stoneY = y + cellSize/6 + Math.random() * cellSize/4;
          const stoneSize = 2.5 + Math.random() * 3.5;
          
          ctx.fillStyle = `rgb(${140 + Math.floor(Math.random()*50)},${110 + Math.floor(Math.random()*40)},${70 + Math.floor(Math.random()*40)})`;
          ctx.beginPath();
          ctx.arc(stoneX, stoneY, stoneSize * progress, 0, Math.PI * 2);
          ctx.fill();
          
          // Taş vurguları
          ctx.fillStyle = `rgba(255,255,255,${0.1 * progress})`;
          ctx.beginPath();
          ctx.arc(stoneX - stoneSize/3, stoneY - stoneSize/3, stoneSize/2 * progress, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // Arka duvar - daha büyük ve derin bir mağara görünümü
        const backWallGradient = ctx.createLinearGradient(
          x - cellSize/1.5 * progress, 
          y - cellSize/3 * progress, 
          x, 
          y
        );
        backWallGradient.addColorStop(0, `rgb(${Math.floor(190*progress)},${Math.floor(130*progress)},${Math.floor(90*progress)})`);
        backWallGradient.addColorStop(0.4, `rgb(${Math.floor(160*progress)},${Math.floor(110*progress)},${Math.floor(70*progress)})`);
        backWallGradient.addColorStop(1, `rgb(${Math.floor(130*progress)},${Math.floor(90*progress)},${Math.floor(50*progress)})`);
        
        // Arka duvar - daha yüksek ve geniş
        ctx.fillStyle = backWallGradient;
        ctx.beginPath();
        ctx.moveTo(x - cellSize/1.5 * progress, y - cellSize/3 * progress);
        ctx.lineTo(x - cellSize/1.5 * progress, y + cellSize/3.2 * progress);
        ctx.lineTo(x, y + cellSize/1.6 * progress);
        ctx.lineTo(x, y);
        ctx.closePath();
        ctx.fill();
        
        // Yan duvar - daha belirgin derin mağara efekti
        const sideWallGradient = ctx.createLinearGradient(
          x, 
          y, 
          x + cellSize/1.5 * progress, 
          y - cellSize/3 * progress
        );
        sideWallGradient.addColorStop(0, `rgb(${Math.floor(150*progress)},${Math.floor(90*progress)},${Math.floor(55*progress)})`);
        sideWallGradient.addColorStop(0.5, `rgb(${Math.floor(130*progress)},${Math.floor(80*progress)},${Math.floor(50*progress)})`);
        sideWallGradient.addColorStop(1, `rgb(${Math.floor(110*progress)},${Math.floor(70*progress)},${Math.floor(45*progress)})`);
        
        // Yan duvar - daha yüksek ve geniş
        ctx.fillStyle = sideWallGradient;
        ctx.beginPath();
        ctx.moveTo(x + cellSize/1.5 * progress, y - cellSize/3 * progress);
        ctx.lineTo(x + cellSize/1.5 * progress, y + cellSize/3.2 * progress);
        ctx.lineTo(x, y + cellSize/1.6 * progress);
        ctx.lineTo(x, y);
        ctx.closePath();
        ctx.fill();
        
        // Yan duvar taş dokusu - daha fazla ve belirgin
        for (let i = 0; i < 5; i++) {
          const rockX = x + cellSize/3.5 + Math.random() * cellSize/8;
          const rockY = y - cellSize/5 + Math.random() * cellSize/4;
          const rockW = 5 + Math.random() * 6;
          const rockH = 4 + Math.random() * 5;
          
          ctx.fillStyle = `rgba(80, 60, 40, ${0.35 * progress})`;
          ctx.beginPath();
          ctx.ellipse(rockX, rockY, rockW * progress, rockH * progress, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // Taş vurguları
          ctx.fillStyle = `rgba(120, 100, 80, ${0.15 * progress})`;
          ctx.beginPath();
          ctx.ellipse(rockX - 2, rockY - 2, rockW/2 * progress, rockH/2 * progress, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // Ana mağara girişi - çok daha büyük ve derin
        ctx.fillStyle = `rgb(${Math.floor(25*progress)},${Math.floor(15*progress)},${Math.floor(10*progress)})`;
        ctx.beginPath();
        ctx.ellipse(x, y - cellSize/5 * progress, cellSize/3 * progress, cellSize/4.5 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Mağara girişi iç kısım - daha koyu ve derin
        ctx.fillStyle = `rgb(${Math.floor(10*progress)},${Math.floor(5*progress)},${Math.floor(3*progress)})`;
        ctx.beginPath();
        ctx.ellipse(x, y - cellSize/5 * progress, cellSize/4 * progress, cellSize/7 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // İç kısım ateş/parlama efekti - daha güçlü
        const innerGlow = ctx.createRadialGradient(
          x, y - cellSize/5 * progress, 0,
          x, y - cellSize/5 * progress, cellSize/3 * progress
        );
        innerGlow.addColorStop(0, `rgba(255, 200, 100, ${0.6 * progress})`);
        innerGlow.addColorStop(0.3, `rgba(255, 150, 50, ${0.4 * progress})`);
        innerGlow.addColorStop(0.7, `rgba(255, 100, 30, ${0.25 * progress})`);
        innerGlow.addColorStop(1, `rgba(255, 50, 0, 0)`);
        
        ctx.fillStyle = innerGlow;
        ctx.beginPath();
        ctx.ellipse(x, y - cellSize/5 * progress, cellSize/4 * progress, cellSize/7 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Ateş ışık yanıp sönme efekti - çok daha gerçekçi ve dinamik
        if (progress > 0.9) {
          const time = Date.now() / 200;
          const flickerIntensity = Math.sin(time) * 0.2 + 0.4;
          const flickerSize = Math.sin(time * 1.3) * 0.1 + 0.9;
          const flickerGlow = ctx.createRadialGradient(
            x, y - cellSize/5 * progress, 0,
            x, y - cellSize/5 * progress, cellSize/2.5 * progress * flickerSize
          );
          flickerGlow.addColorStop(0, `rgba(255, 230, 150, ${flickerIntensity * progress})`);
          flickerGlow.addColorStop(0.4, `rgba(255, 180, 100, ${flickerIntensity * 0.6 * progress})`);
          flickerGlow.addColorStop(1, `rgba(255, 120, 50, 0)`);
          
          ctx.fillStyle = flickerGlow;
          ctx.beginPath();
          ctx.ellipse(x, y - cellSize/5 * progress, cellSize/6 * progress * flickerSize, cellSize/12 * progress * flickerSize, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // Mağara içinde yanıp sönen ikinci ışık
          const deepFlickerIntensity = Math.sin(time * 0.7) * 0.15 + 0.3;
          ctx.fillStyle = `rgba(255, 160, 60, ${deepFlickerIntensity * progress})`;
          ctx.beginPath();
          ctx.ellipse(
            x + Math.sin(time * 0.5) * 5, 
            y - cellSize/5 * progress - 5, 
            cellSize/14 * progress, 
            cellSize/20 * progress, 
            0, 0, Math.PI * 2
          );
          ctx.fill();
        }
        
        // Kapak kısmı / mağara girişi arkaları - daha yüksek
        const roofGradient = ctx.createLinearGradient(
          x, y - cellSize/1.5 * progress,
          x, y
        );
        roofGradient.addColorStop(0, `rgb(${Math.floor(200*progress)},${Math.floor(130*progress)},${Math.floor(90*progress)})`);
        roofGradient.addColorStop(0.4, `rgb(${Math.floor(180*progress)},${Math.floor(110*progress)},${Math.floor(70*progress)})`);
        roofGradient.addColorStop(1, `rgb(${Math.floor(160*progress)},${Math.floor(100*progress)},${Math.floor(60*progress)})`);
        
        ctx.fillStyle = roofGradient;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/1.5 * progress); // tepe - daha yüksek
        ctx.lineTo(x + cellSize/1.5 * progress, y - cellSize/3 * progress); // sağ üst
        ctx.lineTo(x, y); // orta
        ctx.lineTo(x - cellSize/1.5 * progress, y - cellSize/3 * progress); // sol üst
        ctx.closePath();
        ctx.fill();
        
        // Mağara tavanı taş dokusu - daha fazla ve belirgin
        for (let i = 0; i < 8; i++) {
          const rockX = x - cellSize/2.5 + Math.random() * cellSize;
          const rockY = y - cellSize/2.5 - Math.random() * cellSize/5;
          const rockSize = 3.5 + Math.random() * 3;
          
          ctx.strokeStyle = `rgba(0, 0, 0, ${0.25 * progress})`;
          ctx.lineWidth = 1.5 * progress;
          ctx.beginPath();
          ctx.arc(rockX, rockY, rockSize * progress, 0, Math.PI * 2);
          ctx.stroke();
          
          ctx.fillStyle = `rgba(120, 100, 80, ${0.15 * progress})`;
          ctx.fill();
        }
        
        // Işık yansımaları - mağara duvarında parıldayan noktalar - daha fazla ve parlak
        for (let i = 0; i < 5; i++) {
          const shineX = x - cellSize/5 + Math.random() * cellSize/2.5;
          const shineY = y - cellSize/3.5 + Math.random() * cellSize/6;
          const shineSize = 1.5 + Math.random() * 2.5;
          
          ctx.fillStyle = `rgba(255, 240, 180, ${0.5 * Math.random() * progress})`;
          ctx.beginPath();
          ctx.arc(shineX, shineY, shineSize * progress, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // Mağara çevresinde bitki örtüsü - yosun ve çimenler
        for (let i = 0; i < 6; i++) {
          const angle = Math.random() * Math.PI * 2;
          const distance = cellSize/1.8 * (0.8 + Math.random() * 0.3) * progress;
          const plantX = x + Math.cos(angle) * distance;
          const plantY = y + Math.sin(angle) * distance/2;
          
          // Çimen gövdesi
          const grassColor = 80 + Math.floor(Math.random() * 40);
          const grassHeight = 5 + Math.random() * 7;
          ctx.strokeStyle = `rgb(${grassColor/2},${grassColor},${grassColor/3})`;
          ctx.lineWidth = 1.5 * progress;
          
          for (let j = 0; j < 3; j++) {
            const bendAngle = -Math.PI/2 + (Math.random() * 0.8 - 0.4);
            ctx.beginPath();
            ctx.moveTo(plantX, plantY);
            ctx.lineTo(
              plantX + Math.cos(bendAngle) * grassHeight * progress,
              plantY + Math.sin(bendAngle) * grassHeight * progress
            );
            ctx.stroke();
          }
        }
        
        // Kenarlar için çizgiler - daha kalın, parlak ve belirgin
        drawEdge(x, y - cellSize/1.5 * progress, x + cellSize/1.5 * progress, y - cellSize/3 * progress, 'rgba(0,0,0,0.6)');
        drawEdge(x, y - cellSize/1.5 * progress, x - cellSize/1.5 * progress, y - cellSize/3 * progress, 'rgba(0,0,0,0.6)');
        drawEdge(x - cellSize/1.5 * progress, y - cellSize/3 * progress, x - cellSize/1.5 * progress, y + cellSize/3.2 * progress, 'rgba(0,0,0,0.5)');
        drawEdge(x + cellSize/1.5 * progress, y - cellSize/3 * progress, x + cellSize/1.5 * progress, y + cellSize/3.2 * progress, 'rgba(0,0,0,0.5)');
        break;
        
      case 2: // Tonqal Sahəsi - Mega Ultra gerçekçi ateş ve ağaçlar
        // Geniş düzleştirilmiş zemin platformu
        const groundGradient = ctx.createRadialGradient(
          x, y, 0,
          x, y, cellSize/1.5 * progress
        );
        groundGradient.addColorStop(0, `rgb(${Math.floor(110*progress)},${Math.floor(70*progress)},${Math.floor(35*progress)})`);
        groundGradient.addColorStop(0.5, `rgb(${Math.floor(150*progress)},${Math.floor(90*progress)},${Math.floor(45*progress)})`);
        groundGradient.addColorStop(1, `rgb(${Math.floor(170*progress)},${Math.floor(110*progress)},${Math.floor(60*progress)})`);
        
        // Geniş zemin platformu
        ctx.fillStyle = groundGradient;
        ctx.beginPath();
        ctx.arc(x, y, cellSize/1.5 * progress, 0, Math.PI * 2);
        ctx.fill();
        
        // Zemin dokusunda küçük taşlar ve otlar
        for (let i = 0; i < 15; i++) {
          const angle = Math.random() * Math.PI * 2;
          const distance = Math.random() * cellSize/1.7 * progress;
          const itemX = x + Math.cos(angle) * distance;
          const itemY = y + Math.sin(angle) * distance/2;
          
          // Taşlar veya otlar (0=taş, 1=ot)
          const itemType = Math.random() > 0.6 ? 1 : 0;
          
          if (itemType === 0) {
            // Taşlar
            const pebbleSize = (1.5 + Math.random() * 3) * progress;
            const pebbleColor = 90 + Math.floor(Math.random() * 70);
            ctx.fillStyle = `rgb(${pebbleColor},${pebbleColor*0.8},${pebbleColor*0.6})`;
            ctx.beginPath();
            ctx.arc(itemX, itemY, pebbleSize, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Otlar
            const grassHeight = (4 + Math.random() * 5) * progress;
            const grassWidth = 1 * progress;
            const grassColor = 60 + Math.floor(Math.random() * 40);
            ctx.strokeStyle = `rgb(${grassColor/2},${grassColor},${grassColor/4})`;
            ctx.lineWidth = grassWidth;
            
            const bendAngle = -Math.PI/2 + (Math.random() * 0.6 - 0.3);
            ctx.beginPath();
            ctx.moveTo(itemX, itemY);
            ctx.lineTo(
              itemX + Math.cos(bendAngle) * grassHeight,
              itemY + Math.sin(bendAngle) * grassHeight
            );
            ctx.stroke();
          }
        }
        
        // Çevrede 3D Ağaçlar - Tonqal'ın çevresinde dağınık ağaçlar
        for (let i = 0; i < 5; i++) {
          const treeAngle = (i / 5) * Math.PI * 2 + Math.random() * 0.3;
          const treeDistance = (cellSize/1.3 + Math.random() * cellSize/5) * progress;
          const treeX = x + Math.cos(treeAngle) * treeDistance;
          const treeY = y + Math.sin(treeAngle) * treeDistance/2;
          
          // Ağaç gövdesi
          const trunkHeight = (10 + Math.random() * 8) * progress;
          const trunkWidth = (3 + Math.random() * 2) * progress;
          const trunkColor = 80 + Math.floor(Math.random() * 40);
          
          // Gövde gölgesi
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.beginPath();
          ctx.ellipse(treeX, treeY + trunkHeight/6, trunkWidth/1.5, trunkWidth/3, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // Gövde gradienti
          const trunkGradient = ctx.createLinearGradient(
            treeX - trunkWidth/2, treeY, 
            treeX + trunkWidth/2, treeY
          );
          trunkGradient.addColorStop(0, `rgb(${trunkColor*0.7},${trunkColor*0.5},${trunkColor*0.3})`);
          trunkGradient.addColorStop(0.4, `rgb(${trunkColor},${trunkColor*0.7},${trunkColor*0.4})`);
          trunkGradient.addColorStop(1, `rgb(${trunkColor*0.7},${trunkColor*0.5},${trunkColor*0.3})`);
          
          // Gövde çizimi
          ctx.fillStyle = trunkGradient;
          ctx.beginPath();
          ctx.moveTo(treeX - trunkWidth/2, treeY);
          ctx.lineTo(treeX - trunkWidth/3, treeY - trunkHeight);
          ctx.lineTo(treeX + trunkWidth/3, treeY - trunkHeight);
          ctx.lineTo(treeX + trunkWidth/2, treeY);
          ctx.closePath();
          ctx.fill();
          
          // Ağaç yaprakları - çam tipi
          const foliageSize = (trunkWidth * 4 + Math.random() * 5) * progress;
          
          // Yaprak renk varyasyonu
          const foliageColorR = 30 + Math.floor(Math.random() * 30);
          const foliageColorG = 80 + Math.floor(Math.random() * 50);
          const foliageColorB = 30 + Math.floor(Math.random() * 20);
          
          // Yaprak katmanları
          for (let j = 0; j < 3; j++) {
            const layerSize = foliageSize * (1 - j * 0.2);
            const layerHeight = trunkHeight * (0.3 + j * 0.15);
            
            // Yaprak gradienti
            const foliageGradient = ctx.createRadialGradient(
              treeX, treeY - layerHeight, 0,
              treeX, treeY - layerHeight, layerSize
            );
            foliageGradient.addColorStop(0, `rgb(${foliageColorR+20},${foliageColorG+20},${foliageColorB})`);
            foliageGradient.addColorStop(1, `rgb(${foliageColorR},${foliageColorG},${foliageColorB})`);
            
            // Üçgen yaprak çizimi
            ctx.fillStyle = foliageGradient;
            ctx.beginPath();
            ctx.moveTo(treeX, treeY - layerHeight - layerSize);
            ctx.lineTo(treeX + layerSize, treeY - layerHeight + layerSize/2);
            ctx.lineTo(treeX - layerSize, treeY - layerHeight + layerSize/2);
            ctx.closePath();
            ctx.fill();
          }
        }
        
        // Ateş çukuru - daha büyük ve derin
        const fireBaseGradient = ctx.createRadialGradient(
          x, y, 0,
          x, y, cellSize/1.7 * progress
        );
        fireBaseGradient.addColorStop(0, `rgb(${Math.floor(70*progress)},${Math.floor(35*progress)},${Math.floor(15*progress)})`);
        fireBaseGradient.addColorStop(0.5, `rgb(${Math.floor(110*progress)},${Math.floor(60*progress)},${Math.floor(20*progress)})`);
        fireBaseGradient.addColorStop(1, `rgb(${Math.floor(160*progress)},${Math.floor(100*progress)},${Math.floor(50*progress)})`);
        
        // Ateş çukuru - derin ve geniş
        ctx.fillStyle = fireBaseGradient;
        ctx.beginPath();
        ctx.ellipse(x, y, cellSize/1.9 * progress, cellSize/3.8 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // İç zemin - yanmış kömürleşmiş kısım
        ctx.fillStyle = `rgb(${Math.floor(50*progress)},${Math.floor(25*progress)},${Math.floor(15*progress)})`;
        ctx.beginPath();
        ctx.ellipse(x, y, cellSize/2.3 * progress, cellSize/4.6 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Taş çerçeve / büyük taşlar - 3D görünüm için
        for (let i = 0; i < 14; i++) {
          const angle = (i / 14) * Math.PI * 2;
          const stoneX = x + Math.cos(angle) * cellSize/1.8 * progress;
          const stoneY = y + Math.sin(angle) * cellSize/3.6 * progress;
          const stoneSize = (3.5 + Math.random() * 3.5) * progress;
          
          // 3D taş gölgesi - daha belirgin
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.beginPath();
          ctx.ellipse(stoneX, stoneY + stoneSize/1.3, stoneSize * 1.3, stoneSize/1.8, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // Taşın gövdesi - doku ile zenginleştirildi
          const stoneColor = 110 + Math.floor(Math.random() * 80);
          const stoneGradient = ctx.createRadialGradient(
            stoneX, stoneY, 0,
            stoneX, stoneY, stoneSize * 1.8
          );
          stoneGradient.addColorStop(0, `rgb(${stoneColor*progress},${stoneColor*0.9*progress},${stoneColor*0.8*progress})`);
          stoneGradient.addColorStop(0.6, `rgb(${stoneColor*0.9*progress},${stoneColor*0.8*progress},${stoneColor*0.7*progress})`);
          stoneGradient.addColorStop(1, `rgb(${stoneColor*0.7*progress},${stoneColor*0.6*progress},${stoneColor*0.5*progress})`);
          
          ctx.fillStyle = stoneGradient;
          ctx.beginPath();
          ctx.arc(stoneX, stoneY, stoneSize * 1.3, 0, Math.PI * 2);
          ctx.fill();
          
          // Taş üzerinde vurgu ve doku
          ctx.fillStyle = `rgba(255,255,255,${0.18 * progress})`;
          ctx.beginPath();
          ctx.arc(stoneX - stoneSize/2.5, stoneY - stoneSize/2.5, stoneSize/1.3, 0, Math.PI * 2);
          ctx.fill();
          
          // Taş dokuları - çatlaklar ve çizgiler
          ctx.strokeStyle = `rgba(0,0,0,${0.25 * progress})`;
          ctx.lineWidth = 1 * progress;
          ctx.beginPath();
          ctx.moveTo(stoneX - stoneSize*1.2, stoneY - stoneSize/2 + Math.random() * stoneSize);
          ctx.lineTo(stoneX + stoneSize/2, stoneY + Math.random() * stoneSize - stoneSize/2);
          ctx.stroke();
          
          // İkinci çatlak
          ctx.beginPath();
          ctx.moveTo(stoneX - stoneSize/3, stoneY - stoneSize/1.5 + Math.random() * stoneSize/2);
          ctx.lineTo(stoneX + stoneSize/4, stoneY + Math.random() * stoneSize/2);
          ctx.stroke();
        }
        
        // Odunlar - ateşin yanındaki odun kütükleri
        for (let i = 0; i < 4; i++) {
          const logAngle = Math.PI/2 + i * Math.PI/2 + Math.random() * 0.5 - 0.25;
          const logDist = (cellSize/4 + Math.random() * cellSize/8) * progress;
          const logX = x + Math.cos(logAngle) * logDist;
          const logY = y + Math.sin(logAngle) * logDist/2;
          const logLength = (8 + Math.random() * 7) * progress;
          const logWidth = (3 + Math.random() * 2) * progress;
          const logRotation = logAngle + Math.PI/4 + Math.random() * Math.PI/2;
          
          // Gölge
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.save();
          ctx.translate(logX, logY);
          ctx.rotate(logRotation);
          ctx.beginPath();
          ctx.ellipse(0, logWidth/3, logLength/2, logWidth/1.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          
          // Odun rengi
          const logColor = 80 + Math.floor(Math.random() * 60);
          ctx.fillStyle = `rgb(${logColor},${logColor*0.7},${logColor*0.4})`;
          
          // Odun çizimi
          ctx.save();
          ctx.translate(logX, logY);
          ctx.rotate(logRotation);
          
          // Odun gövdesi
          ctx.beginPath();
          ctx.ellipse(0, 0, logLength/2, logWidth, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // Odun uç kesiti - sol
          ctx.fillStyle = `rgb(${logColor*1.2},${logColor*0.9},${logColor*0.6})`;
          ctx.beginPath();
          ctx.ellipse(-logLength/2, 0, logWidth/1.2, logWidth, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // Odun uç kesiti - sağ
          ctx.beginPath();
          ctx.ellipse(logLength/2, 0, logWidth/1.2, logWidth, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // Odun halkaları
          ctx.strokeStyle = `rgba(60, 30, 10, ${0.6 * progress})`;
          ctx.lineWidth = 0.5 * progress;
          for (let j = 1; j <= 3; j++) {
            ctx.beginPath();
            ctx.ellipse(-logLength/2, 0, logWidth/1.2 * (0.8 - j * 0.15), logWidth * (0.8 - j * 0.15), 0, 0, Math.PI * 2);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.ellipse(logLength/2, 0, logWidth/1.2 * (0.8 - j * 0.15), logWidth * (0.8 - j * 0.15), 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          
          // Odun yüzeyindeki çizgiler
          ctx.strokeStyle = `rgba(40, 20, 10, ${0.4 * progress})`;
          ctx.lineWidth = 0.8 * progress;
          for (let j = 0; j < 3; j++) {
            ctx.beginPath();
            ctx.moveTo(-logLength/2, -logWidth/2 + j * logWidth/2);
            ctx.lineTo(logLength/2, -logWidth/3 + j * logWidth/3);
            ctx.stroke();
          }
          
          ctx.restore();
        }
        
        // Ateş animasyonu - ultra gerçekçi ve detaylı
        const time = Date.now() / 120; // Daha hızlı animasyon
        
        // Alev merkezi aydınlatma - daha geniş ışık yayılımı
        const glowGradient = ctx.createRadialGradient(
          x, y, 0, 
          x, y, cellSize/1.2 * progress
        );
        glowGradient.addColorStop(0, `rgba(255, 210, 120, ${0.7 * progress})`);
        glowGradient.addColorStop(0.4, `rgba(255, 160, 60, ${0.4 * progress})`);
        glowGradient.addColorStop(0.7, `rgba(255, 120, 40, ${0.25 * progress})`);
        glowGradient.addColorStop(1, 'rgba(255, 80, 20, 0)');
        
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.ellipse(x, y, cellSize/1.3 * progress, cellSize/2.6 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Arka alev katmanı - kalın temel (koyu turuncu) - daha yüksek
        ctx.fillStyle = `rgb(${Math.floor(230*progress)},${Math.floor(110*progress)},${Math.floor(40*progress)})`;
        const backFlameHeight = (Math.sin(time) * 0.18 + 1) * progress;
        
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/1.3 * backFlameHeight);
        ctx.bezierCurveTo(
          x + cellSize/2.6 * backFlameHeight, y - cellSize/1.9 * backFlameHeight,
          x + cellSize/2 * backFlameHeight, y - cellSize/3.2 * backFlameHeight,
          x, y
        );
        ctx.bezierCurveTo(
          x - cellSize/2 * backFlameHeight, y - cellSize/3.2 * backFlameHeight,
          x - cellSize/2.6 * backFlameHeight, y - cellSize/1.9 * backFlameHeight,
          x, y - cellSize/1.3 * backFlameHeight
        );
        ctx.fill();
        
        // Orta alev katmanı - daha canlı ve dalgalı
        ctx.fillStyle = `rgb(${Math.floor(255*progress)},${Math.floor(160*progress)},${Math.floor(60*progress)})`;
        const midFlameHeight = (Math.sin(time + 0.7) * 0.18 + 0.95) * progress;
        
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/1.4 * midFlameHeight);
        ctx.bezierCurveTo(
          x + cellSize/2.8 * midFlameHeight, y - cellSize/2 * midFlameHeight,
          x + cellSize/2.4 * midFlameHeight, y - cellSize/3.6 * midFlameHeight,
          x, y - cellSize/10 * midFlameHeight
        );
        ctx.bezierCurveTo(
          x - cellSize/2.4 * midFlameHeight, y - cellSize/3.6 * midFlameHeight,
          x - cellSize/2.8 * midFlameHeight, y - cellSize/2 * midFlameHeight,
          x, y - cellSize/1.4 * midFlameHeight
        );
        ctx.fill();
        
        // İç alev - en parlak (sarı)
        ctx.fillStyle = `rgb(${Math.floor(255*progress)},${Math.floor(240*progress)},${Math.floor(150*progress)})`;
        const innerFlameHeight = (Math.sin(time + 1.4) * 0.18 + 0.85) * progress;
        
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/1.5 * innerFlameHeight);
        ctx.bezierCurveTo(
          x + cellSize/4.5 * innerFlameHeight, y - cellSize/2.3 * innerFlameHeight,
          x + cellSize/3.8 * innerFlameHeight, y - cellSize/4.5 * innerFlameHeight,
          x, y - cellSize/9 * innerFlameHeight
        );
        ctx.bezierCurveTo(
          x - cellSize/3.8 * innerFlameHeight, y - cellSize/4.5 * innerFlameHeight,
          x - cellSize/4.5 * innerFlameHeight, y - cellSize/2.3 * innerFlameHeight,
          x, y - cellSize/1.5 * innerFlameHeight
        );
        ctx.fill();
        
        // Merkez alev - beyaz sıcak kısım - daha parlak
        const centerFlameHeight = (Math.sin(time + 0.5) * 0.15 + 0.6) * progress;
        const centerGradient = ctx.createRadialGradient(
          x, y - cellSize/7 * centerFlameHeight, 0,
          x, y - cellSize/7 * centerFlameHeight, cellSize/5 * centerFlameHeight
        );
        centerGradient.addColorStop(0, `rgba(255, 255, 255, ${1 * progress})`);
        centerGradient.addColorStop(0.4, `rgba(255, 250, 220, ${0.8 * progress})`);
        centerGradient.addColorStop(0.7, `rgba(255, 230, 150, ${0.5 * progress})`);
        centerGradient.addColorStop(1, `rgba(255, 200, 100, 0)`);
        
        ctx.fillStyle = centerGradient;
        ctx.beginPath();
        ctx.ellipse(
          x, y - cellSize/7 * centerFlameHeight, 
          cellSize/7 * centerFlameHeight, 
          cellSize/9 * centerFlameHeight, 
          0, 0, Math.PI * 2
        );
        ctx.fill();
        
        // Közler ve kıvılcımlar - daha fazla, daha çeşitli ve dinamik
        for (let i = 0; i < 30; i++) {
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.random() * cellSize/1.8 * progress;
          const emberX = x + Math.cos(angle) * dist;
          const emberY = y + Math.sin(angle) * dist/2 - Math.random() * cellSize/3 * progress;
          
          // Kıvılcım tipi: 0=köz, 1=kıvılcım, 2=uçuşan kül
          const emberType = Math.random() > 0.7 ? (Math.random() > 0.4 ? 2 : 1) : 0;
          
          if (emberType === 0) {
            // Közler - daha büyük ve kırmızı, yanıp sönen
            const emberSize = (1.8 + Math.random() * 2.5) * progress;
            const emberBrightness = Math.random();
            const emberR = Math.floor(255 * progress);
            const emberG = Math.floor((40 + emberBrightness * 120) * progress);
            const emberB = Math.floor((emberBrightness * 40) * progress);
            
            ctx.fillStyle = `rgb(${emberR},${emberG},${emberB})`;
            ctx.beginPath();
            ctx.arc(emberX, emberY, emberSize, 0, Math.PI * 2);
            ctx.fill();
            
            // Köz parlaklık efekti - daha güçlü
            ctx.fillStyle = `rgba(255,180,100,${0.4 * progress})`;
            ctx.beginPath();
            ctx.arc(emberX, emberY, emberSize * 2, 0, Math.PI * 2);
            ctx.fill();
          } else if (emberType === 1) {
            // Kıvılcımlar - daha ince, uzun ve parlak
            const sparkSize = (0.6 + Math.random() * 1.2) * progress;
            const sparkLength = (4 + Math.random() * 7) * progress;
            const sparkAngle = Math.random() * Math.PI * 2;
            
            // Kıvılcım çizgisi
            ctx.strokeStyle = `rgba(255,230,150,${0.9 * progress})`;
            ctx.lineWidth = sparkSize;
            ctx.beginPath();
            ctx.moveTo(emberX, emberY);
            ctx.lineTo(
              emberX + Math.cos(sparkAngle) * sparkLength,
              emberY + Math.sin(sparkAngle) * sparkLength
            );
            ctx.stroke();
            
            // Kıvılcım ucu parlama
            ctx.fillStyle = `rgba(255,255,255,${1 * progress})`;
            ctx.beginPath();
            ctx.arc(
              emberX + Math.cos(sparkAngle) * sparkLength,
              emberY + Math.sin(sparkAngle) * sparkLength,
              sparkSize * 1.2, 0, Math.PI * 2
            );
            ctx.fill();
          } else {
            // Uçuşan kül parçacıkları
            const ashSize = (0.8 + Math.random() * 1.5) * progress;
            const ashColor = 100 + Math.floor(Math.random() * 80);
            
            // Kül parçacığı
            ctx.fillStyle = `rgba(${ashColor},${ashColor},${ashColor},${0.7 * progress})`;
            ctx.beginPath();
            ctx.arc(emberX, emberY, ashSize, 0, Math.PI * 2);
            ctx.fill();
            
            // İçindeki köz kısmı
            if (Math.random() > 0.6) {
              ctx.fillStyle = `rgba(255,160,50,${0.6 * progress})`;
              ctx.beginPath();
              ctx.arc(emberX - ashSize/3, emberY - ashSize/3, ashSize/2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        
        // Duman efekti - daha yoğun, daha detaylı ve gerçekçi
        const smokeTime = Date.now() / 2000; // Yavaş animasyon
        for (let i = 0; i < 12; i++) {
          const smokeOffset = i * 0.2;
          const waveFreq = 0.1 + Math.random() * 0.1;
          const smokeWave = Math.sin(smokeTime * waveFreq + smokeOffset) * cellSize/8;
          const smokeX = x + smokeWave * progress;
          const smokeY = y - cellSize/(1.7 - i/8) * progress;
          const smokeW = (4 + Math.random() * 6 + i * 3.5) * progress;
          const smokeH = (3 + Math.random() * 4 + i * 2.5) * progress;
          
          // Duman rengi değişimi ve yoğunluk 
          const smokeGray = 200 + Math.floor((i / 12) * 50);
          const smokeOpacity = (0.2 - (i / 25)) * (1 - i/20);
          
          // Duman rengi - altta hafif turuncu/sarı, üstte gri
          const smokeR = smokeGray - Math.floor((12-i) / 12 * 30);
          const smokeG = smokeGray - Math.floor((12-i) / 12 * 50);
          const smokeB = smokeGray;
          
          ctx.fillStyle = `rgba(${smokeR},${smokeG},${smokeB},${smokeOpacity * progress})`;
          ctx.beginPath();
          
          // Daha doğal duman şekli
          const rotation = Math.sin(smokeTime/2 + i) * 0.2;
          ctx.save();
          ctx.translate(smokeX, smokeY);
          ctx.rotate(rotation);
          ctx.ellipse(
            0, 0, 
            smokeW, 
            smokeH, 
            0, 0, Math.PI * 2
          );
          ctx.fill();
          ctx.restore();
        }
        
        // Uzun dumanlar - daha yukarı
        for (let i = 0; i < 5; i++) {
          const farSmokeTime = Date.now() / 3000 + i;
          const farSmokeX = x + Math.sin(farSmokeTime * 0.2) * cellSize/4 * progress;
          const farSmokeY = y - cellSize * (1.2 + i * 0.4) * progress;
          const farSmokeSize = (6 + i * 4 + Math.sin(farSmokeTime) * 2) * progress;
          const farSmokeOpacity = 0.1 - (i / 10);
          
          ctx.fillStyle = `rgba(230,230,230,${farSmokeOpacity * progress})`;
          ctx.beginPath();
          ctx.ellipse(
            farSmokeX, farSmokeY, 
            farSmokeSize, farSmokeSize * 0.6, 
            Math.sin(farSmokeTime) * 0.5, 0, Math.PI * 2
          );
          ctx.fill();
        }
        
        // Ateş ışığının çevreye yansıması
        const lightTime = Date.now() / 300;
        const reflectionIntensity = (Math.sin(lightTime) * 0.2 + 0.6) * progress;
        const lightRadius = cellSize * 2 * reflectionIntensity;
        
        // Zemine düşen ışık
        const groundLight = ctx.createRadialGradient(
          x, y, 0,
          x, y, lightRadius
        );
        groundLight.addColorStop(0, `rgba(255,200,100,${0.2 * reflectionIntensity})`);
        groundLight.addColorStop(0.5, `rgba(255,150,50,${0.1 * reflectionIntensity})`);
        groundLight.addColorStop(1, 'rgba(255,100,0,0)');
        
        ctx.fillStyle = groundLight;
        ctx.beginPath();
        ctx.ellipse(x, y, lightRadius, lightRadius/2, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      
      case 3: // Ovçunun Sığınacağı - daha izometrik
        // Zemin
        ctx.fillStyle = `rgb(${Math.floor(150*progress)},${Math.floor(120*progress)},${Math.floor(90*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + cellSize/2 * progress, y + cellSize/4 * progress);
        ctx.lineTo(x, y + cellSize/2 * progress);
        ctx.lineTo(x - cellSize/2 * progress, y + cellSize/4 * progress);
        ctx.closePath();
        ctx.fill();
        
        // Çatı/üst kısım - derinlikli
        ctx.fillStyle = `rgb(${Math.floor(210*progress)},${Math.floor(180*progress)},${Math.floor(140*progress)})`;
        
        // Ön yüz
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/2.2 * progress); // tepe
        ctx.lineTo(x + cellSize/2 * progress, y); // sağ 
        ctx.lineTo(x - cellSize/2 * progress, y); // sol
        ctx.closePath();
        ctx.fill();
        
        // Sağ yüz
        ctx.fillStyle = `rgb(${Math.floor(180*progress)},${Math.floor(150*progress)},${Math.floor(120*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/2.2 * progress); // tepe
        ctx.lineTo(x + cellSize/2 * progress, y); // sağ üst
        ctx.lineTo(x + cellSize/2 * progress, y + cellSize/4 * progress); // sağ alt
        ctx.lineTo(x, y + cellSize/2 * progress); // alt orta
        ctx.closePath();
        ctx.fill();
        
        // Sol yüz
        ctx.fillStyle = `rgb(${Math.floor(160*progress)},${Math.floor(130*progress)},${Math.floor(100*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/2.2 * progress); // tepe
        ctx.lineTo(x - cellSize/2 * progress, y); // sol üst
        ctx.lineTo(x - cellSize/2 * progress, y + cellSize/4 * progress); // sol alt
        ctx.lineTo(x, y + cellSize/2 * progress); // alt orta
        ctx.closePath();
        ctx.fill();
        
        // Kenarlar
        drawEdge(x, y - cellSize/2.2 * progress, x + cellSize/2 * progress, y, `rgba(0,0,0,0.3)`);
        drawEdge(x, y - cellSize/2.2 * progress, x - cellSize/2 * progress, y, `rgba(0,0,0,0.3)`);
        drawEdge(x + cellSize/2 * progress, y, x + cellSize/2 * progress, y + cellSize/4 * progress, `rgba(0,0,0,0.3)`);
        drawEdge(x - cellSize/2 * progress, y, x - cellSize/2 * progress, y + cellSize/4 * progress, `rgba(0,0,0,0.3)`);
        break;
        
      case 4: // Totem direği - daha detaylı
        // Zemin
        ctx.fillStyle = `rgb(${Math.floor(100*progress)},${Math.floor(70*progress)},${Math.floor(50*progress)})`;
        ctx.beginPath();
        ctx.ellipse(x, y + cellSize/8 * progress, cellSize/4 * progress, cellSize/8 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Direk ana gövde - derinlik efekti için gölgeler
        ctx.fillStyle = `rgb(${Math.floor(120*progress)},${Math.floor(80*progress)},${Math.floor(40*progress)})`;
        
        // Ön yüz
        ctx.beginPath();
        ctx.rect(x - cellSize/8 * progress, y - cellSize/1.7 * progress, cellSize/4 * progress, cellSize/1.3 * progress);
        ctx.fill();
        
        // Sağ yan yüz - daha açık
        ctx.fillStyle = `rgb(${Math.floor(140*progress)},${Math.floor(90*progress)},${Math.floor(50*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x + cellSize/8 * progress, y - cellSize/1.7 * progress);
        ctx.lineTo(x + cellSize/5 * progress, y - cellSize/1.8 * progress);
        ctx.lineTo(x + cellSize/5 * progress, y - cellSize/9 * progress);
        ctx.lineTo(x + cellSize/8 * progress, y - cellSize/4 * progress);
        ctx.closePath();
        ctx.fill();
        
        // Sol yan yüz - daha koyu
        ctx.fillStyle = `rgb(${Math.floor(100*progress)},${Math.floor(65*progress)},${Math.floor(30*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x - cellSize/8 * progress, y - cellSize/1.7 * progress);
        ctx.lineTo(x - cellSize/5 * progress, y - cellSize/1.8 * progress);
        ctx.lineTo(x - cellSize/5 * progress, y - cellSize/9 * progress);
        ctx.lineTo(x - cellSize/8 * progress, y - cellSize/4 * progress);
        ctx.closePath();
        ctx.fill();
        
        // Totem süslemeleri - 3 boyutlu yüzler
        
        // Üst süs - yüz şekli
        ctx.fillStyle = `rgb(${Math.floor(180*progress)},${Math.floor(120*progress)},${Math.floor(60*progress)})`;
        ctx.beginPath();
        ctx.arc(x, y - cellSize/1.6 * progress, cellSize/7 * progress, 0, Math.PI * 2);
        ctx.fill();
        
        // Gözler
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(x - cellSize/15 * progress, y - cellSize/1.6 * progress, cellSize/30 * progress, 0, Math.PI * 2);
        ctx.arc(x + cellSize/15 * progress, y - cellSize/1.6 * progress, cellSize/30 * progress, 0, Math.PI * 2);
        ctx.fill();
        
        // Ağız
        ctx.beginPath();
        ctx.arc(x, y - cellSize/1.7 * progress, cellSize/20 * progress, 0, Math.PI);
        ctx.stroke();
        
        // Orta süs - daha detaylı geometrik şekil
        ctx.fillStyle = `rgb(${Math.floor(160*progress)},${Math.floor(100*progress)},${Math.floor(50*progress)})`;
        ctx.beginPath();
        ctx.rect(x - cellSize/6 * progress, y - cellSize/2.5 * progress, cellSize/3 * progress, cellSize/10 * progress);
        ctx.fill();
        
        // Alt süs
        ctx.fillStyle = `rgb(${Math.floor(140*progress)},${Math.floor(90*progress)},${Math.floor(45*progress)})`;
        ctx.beginPath();
        ctx.rect(x - cellSize/5 * progress, y - cellSize/3.5 * progress, cellSize/2.5 * progress, cellSize/12 * progress);
        ctx.fill();
        
        // Kenarlar
        drawEdge(x - cellSize/8 * progress, y - cellSize/1.7 * progress, x - cellSize/8 * progress, y - cellSize/4 * progress, 'rgba(0,0,0,0.3)');
        drawEdge(x + cellSize/8 * progress, y - cellSize/1.7 * progress, x + cellSize/8 * progress, y - cellSize/4 * progress, 'rgba(0,0,0,0.3)');
        break;
        
      case 5: // Taş yapı (dome) - derinlikli
        // Zemin
        ctx.fillStyle = `rgb(${Math.floor(130*progress)},${Math.floor(130*progress)},${Math.floor(130*progress)})`;
        ctx.beginPath();
        ctx.ellipse(x, y + cellSize/10 * progress, cellSize/2 * progress, cellSize/4 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Gövde
        ctx.fillStyle = `rgb(${Math.floor(160*progress)},${Math.floor(160*progress)},${Math.floor(160*progress)})`;
        
        // Ön yarı küre
        ctx.beginPath();
        ctx.ellipse(x, y - cellSize/6 * progress, cellSize/2 * progress, cellSize/3 * progress, 0, Math.PI, 0);
        ctx.fill();
        
        // Kubbe üstü vurgu
        ctx.strokeStyle = `rgba(${Math.floor(140*progress)},${Math.floor(140*progress)},${Math.floor(140*progress)},0.7)`;
        ctx.lineWidth = 2 * progress;
        ctx.beginPath();
        ctx.ellipse(x, y - cellSize/6 * progress, cellSize/3 * progress, cellSize/5 * progress, 0, Math.PI * 1.3, Math.PI * 1.7);
        ctx.stroke();
        
        // Giriş kapısı
        ctx.fillStyle = `rgb(${Math.floor(60*progress)},${Math.floor(60*progress)},${Math.floor(60*progress)})`;
        ctx.beginPath();
        ctx.ellipse(x, y, cellSize/6 * progress, cellSize/4 * progress, 0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        
        // Kapı kenarı
        ctx.strokeStyle = `rgba(${Math.floor(120*progress)},${Math.floor(120*progress)},${Math.floor(120*progress)},0.5)`;
        ctx.lineWidth = 1.5 * progress;
        ctx.beginPath();
        ctx.ellipse(x, y, cellSize/6 * progress, cellSize/4 * progress, 0, Math.PI * 0.8, Math.PI * 0.2);
        ctx.stroke();
        break;
        
      case 6: // Stonehenge benzeri yapı - daha detaylı
        // Zemin yüzeyi
        ctx.fillStyle = `rgb(${Math.floor(130*progress)},${Math.floor(140*progress)},${Math.floor(110*progress)})`;
        ctx.beginPath();
        ctx.ellipse(x, y + cellSize/8 * progress, cellSize/1.5 * progress, cellSize/3 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Taşlar - derinlik ve şekil geliştirildi
        ctx.fillStyle = `rgb(${Math.floor(180*progress)},${Math.floor(180*progress)},${Math.floor(180*progress)})`;
        
        // Sol ayak - 3D
        ctx.beginPath();
        ctx.rect(x - cellSize/2.5 * progress, y - cellSize/2.5 * progress, cellSize/7 * progress, cellSize/1.5 * progress);
        ctx.fill();
        
        // Sol ayak gölge kenarı
        ctx.fillStyle = `rgb(${Math.floor(160*progress)},${Math.floor(160*progress)},${Math.floor(160*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x - cellSize/2.5 * progress, y - cellSize/2.5 * progress);
        ctx.lineTo(x - cellSize/2.5 * progress + cellSize/7 * progress, y - cellSize/2.5 * progress);
        ctx.lineTo(x - cellSize/2.5 * progress + cellSize/7 * progress + cellSize/20 * progress, y - cellSize/2.5 * progress - cellSize/20 * progress);
        ctx.lineTo(x - cellSize/2.5 * progress + cellSize/20 * progress, y - cellSize/2.5 * progress - cellSize/20 * progress);
        ctx.closePath();
        ctx.fill();
        
        // Sağ ayak - 3D
        ctx.fillStyle = `rgb(${Math.floor(180*progress)},${Math.floor(180*progress)},${Math.floor(180*progress)})`;
        ctx.beginPath();
        ctx.rect(x + cellSize/3 * progress, y - cellSize/2.5 * progress, cellSize/7 * progress, cellSize/1.5 * progress);
        ctx.fill();
        
        // Sağ ayak gölge kenarı
        ctx.fillStyle = `rgb(${Math.floor(160*progress)},${Math.floor(160*progress)},${Math.floor(160*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x + cellSize/3 * progress, y - cellSize/2.5 * progress);
        ctx.lineTo(x + cellSize/3 * progress + cellSize/7 * progress, y - cellSize/2.5 * progress);
        ctx.lineTo(x + cellSize/3 * progress + cellSize/7 * progress + cellSize/20 * progress, y - cellSize/2.5 * progress - cellSize/20 * progress);
        ctx.lineTo(x + cellSize/3 * progress + cellSize/20 * progress, y - cellSize/2.5 * progress - cellSize/20 * progress);
        ctx.closePath();
        ctx.fill();
        
        // Üst taş - daha uzun ve 3D
        ctx.fillStyle = `rgb(${Math.floor(190*progress)},${Math.floor(190*progress)},${Math.floor(190*progress)})`;
        ctx.beginPath();
        ctx.rect(x - cellSize/2.5 * progress - cellSize/20 * progress, y - cellSize/2.5 * progress - cellSize/10 * progress, cellSize*0.9 * progress, cellSize/8 * progress);
        ctx.fill();
        
        // Üst taş gölge kenarı
        ctx.fillStyle = `rgb(${Math.floor(170*progress)},${Math.floor(170*progress)},${Math.floor(170*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x - cellSize/2.5 * progress - cellSize/20 * progress, y - cellSize/2.5 * progress - cellSize/10 * progress);
        ctx.lineTo(x - cellSize/2.5 * progress - cellSize/20 * progress + cellSize*0.9 * progress, y - cellSize/2.5 * progress - cellSize/10 * progress);
        ctx.lineTo(x - cellSize/2.5 * progress - cellSize/20 * progress + cellSize*0.9 * progress, y - cellSize/2.5 * progress - cellSize/10 * progress - cellSize/8 * progress);
        ctx.lineTo(x - cellSize/2.5 * progress - cellSize/20 * progress, y - cellSize/2.5 * progress - cellSize/10 * progress - cellSize/8 * progress);
        ctx.closePath();
        ctx.fill();
        
        // Kenarlar
        drawEdge(x - cellSize/2.5 * progress, y - cellSize/2.5 * progress, x - cellSize/2.5 * progress, y - cellSize/2.5 * progress + cellSize/1.5 * progress, 'rgba(0,0,0,0.2)');
        drawEdge(x + cellSize/3 * progress, y - cellSize/2.5 * progress, x + cellSize/3 * progress, y - cellSize/2.5 * progress + cellSize/1.5 * progress, 'rgba(0,0,0,0.2)');
        break;
        
      case 7: // Stonehenge kompleksi (VIP yapı) - daha etkileyici
        // Geniş zemin - çimen eklenmiş
        ctx.fillStyle = `rgb(${Math.floor(120*progress)},${Math.floor(140*progress)},${Math.floor(90*progress)})`;
        ctx.beginPath();
        ctx.ellipse(x, y + cellSize/6 * progress, cellSize * progress, cellSize/2 * progress, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Çim detayları
        for (let i = 0; i < 20; i++) {
          const angle = Math.random() * Math.PI * 2;
          const dist = (Math.random() * 0.4 + 0.6) * cellSize * progress;
          const grassX = x + Math.cos(angle) * dist;
          const grassY = y + Math.sin(angle) * dist/2 + cellSize/6 * progress;
          
          ctx.strokeStyle = `rgb(${Math.floor(100*progress)},${Math.floor(170*progress)},${Math.floor(80*progress)})`;
          ctx.lineWidth = 1 * progress;
          ctx.beginPath();
          ctx.moveTo(grassX, grassY);
          ctx.lineTo(grassX, grassY - cellSize/15 * progress);
          ctx.stroke();
        }
        
        // Merkezi stonehenge - daha büyük ve izometrik
        ctx.fillStyle = `rgb(${Math.floor(180*progress)},${Math.floor(180*progress)},${Math.floor(180*progress)})`;
        
        // Dış daire taşları
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          const stoneX = x + Math.cos(angle) * cellSize/1.5 * progress;
          const stoneY = y + Math.sin(angle) * cellSize/3 * progress;
          
          // Dikey taş
          ctx.fillStyle = `rgb(${Math.floor(170+Math.random()*20)*progress},${Math.floor(170+Math.random()*20)*progress},${Math.floor(170+Math.random()*20)*progress})`;
          
          // Taş gölgesi
          ctx.fillStyle = 'rgba(0,0,0,0.1)';
          ctx.beginPath();
          ctx.ellipse(stoneX, stoneY + cellSize/10 * progress, cellSize/15 * progress, cellSize/30 * progress, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // Taş gövdesi
          ctx.fillStyle = `rgb(${Math.floor(170+Math.random()*20)*progress},${Math.floor(170+Math.random()*20)*progress},${Math.floor(170+Math.random()*20)*progress})`;
          ctx.fillRect(stoneX - cellSize/25 * progress, stoneY - cellSize/5 * progress, cellSize/12 * progress, cellSize/3 * progress);
          
          // Taş üst kenarı
          ctx.fillStyle = `rgb(${Math.floor(190*progress)},${Math.floor(190*progress)},${Math.floor(190*progress)})`;
          ctx.beginPath();
          ctx.moveTo(stoneX - cellSize/25 * progress, stoneY - cellSize/5 * progress);
          ctx.lineTo(stoneX - cellSize/25 * progress + cellSize/12 * progress, stoneY - cellSize/5 * progress);
          ctx.lineTo(stoneX - cellSize/25 * progress + cellSize/12 * progress + cellSize/50 * progress, stoneY - cellSize/5 * progress - cellSize/50 * progress);
          ctx.lineTo(stoneX - cellSize/25 * progress + cellSize/50 * progress, stoneY - cellSize/5 * progress - cellSize/50 * progress);
          ctx.closePath();
          ctx.fill();
        }
        
        // Merkez taş - özel ve büyük
        ctx.fillStyle = `rgb(${Math.floor(190*progress)},${Math.floor(180*progress)},${Math.floor(160*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/3 * progress);
        ctx.lineTo(x + cellSize/4 * progress, y - cellSize/10 * progress);
        ctx.lineTo(x + cellSize/4 * progress, y + cellSize/10 * progress);
        ctx.lineTo(x, y + cellSize/5 * progress);
        ctx.lineTo(x - cellSize/4 * progress, y + cellSize/10 * progress);
        ctx.lineTo(x - cellSize/4 * progress, y - cellSize/10 * progress);
        ctx.closePath();
        ctx.fill();
        
        // Merkez taş üst ışık yansıması
        ctx.fillStyle = `rgb(${Math.floor(210*progress)},${Math.floor(200*progress)},${Math.floor(180*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/3 * progress);
        ctx.lineTo(x + cellSize/4 * progress, y - cellSize/10 * progress);
        ctx.lineTo(x, y - cellSize/5 * progress);
        ctx.lineTo(x - cellSize/4 * progress, y - cellSize/10 * progress);
        ctx.closePath();
        ctx.fill();
        
        // Mistik ışık efekti
        const glowOpacity = (Math.sin(Date.now() / 1000) * 0.2 + 0.4) * progress;
        ctx.fillStyle = `rgba(255, 255, 200, ${glowOpacity})`;
        ctx.beginPath();
        ctx.arc(x, y, cellSize/6 * progress, 0, Math.PI * 2);
        ctx.fill();
        break;
        
      case 9: // Taş blok - daha izometrik
        // Ana blok - izometrik küp
        ctx.fillStyle = `rgb(${Math.floor(180*progress)},${Math.floor(180*progress)},${Math.floor(160*progress)})`;
        
        // Alt yüzey
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + cellSize/3 * progress, y + cellSize/6 * progress);
        ctx.lineTo(x, y + cellSize/3 * progress);
        ctx.lineTo(x - cellSize/3 * progress, y + cellSize/6 * progress);
        ctx.closePath();
        ctx.fill();
        
        // Sol yan yüzey - daha koyu
        ctx.fillStyle = `rgb(${Math.floor(150*progress)},${Math.floor(150*progress)},${Math.floor(140*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x - cellSize/3 * progress, y - cellSize/6 * progress);
        ctx.lineTo(x - cellSize/3 * progress, y + cellSize/6 * progress);
        ctx.lineTo(x, y + cellSize/3 * progress);
        ctx.lineTo(x, y);
        ctx.closePath();
        ctx.fill();
        
        // Sağ yan yüzey - orta tonlu
        ctx.fillStyle = `rgb(${Math.floor(170*progress)},${Math.floor(170*progress)},${Math.floor(150*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x + cellSize/3 * progress, y - cellSize/6 * progress);
        ctx.lineTo(x + cellSize/3 * progress, y + cellSize/6 * progress);
        ctx.lineTo(x, y + cellSize/3 * progress);
        ctx.lineTo(x, y);
        ctx.closePath();
        ctx.fill();
        
        // Üst yüzey - en açık
        ctx.fillStyle = `rgb(${Math.floor(200*progress)},${Math.floor(200*progress)},${Math.floor(180*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/3 * progress);
        ctx.lineTo(x + cellSize/3 * progress, y - cellSize/6 * progress);
        ctx.lineTo(x, y);
        ctx.lineTo(x - cellSize/3 * progress, y - cellSize/6 * progress);
        ctx.closePath();
        ctx.fill();
        
        // Kenar çizgileri
        drawEdge(x, y - cellSize/3 * progress, x + cellSize/3 * progress, y - cellSize/6 * progress, 'rgba(0,0,0,0.2)');
        drawEdge(x, y - cellSize/3 * progress, x - cellSize/3 * progress, y - cellSize/6 * progress, 'rgba(0,0,0,0.2)');
        drawEdge(x + cellSize/3 * progress, y - cellSize/6 * progress, x + cellSize/3 * progress, y + cellSize/6 * progress, 'rgba(0,0,0,0.2)');
        drawEdge(x - cellSize/3 * progress, y - cellSize/6 * progress, x - cellSize/3 * progress, y + cellSize/6 * progress, 'rgba(0,0,0,0.2)');
        break;
        
      case 10: // Piramit benzeri yapı - daha detaylı
        // Taban 
        ctx.fillStyle = `rgb(${Math.floor(180*progress)},${Math.floor(150*progress)},${Math.floor(120*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + cellSize/2 * progress, y + cellSize/4 * progress);
        ctx.lineTo(x, y + cellSize/2 * progress);
        ctx.lineTo(x - cellSize/2 * progress, y + cellSize/4 * progress);
        ctx.closePath();
        ctx.fill();
        
        // Ana yapı - izometrik piramit
        // Ön yüz
        ctx.fillStyle = `rgb(${Math.floor(210*progress)},${Math.floor(180*progress)},${Math.floor(150*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/1.5 * progress); // tepe
        ctx.lineTo(x + cellSize/2 * progress, y + cellSize/4 * progress); // sağ alt
        ctx.lineTo(x - cellSize/2 * progress, y + cellSize/4 * progress); // sol alt
        ctx.closePath();
        ctx.fill();
        
        // Sağ yan yüz
        ctx.fillStyle = `rgb(${Math.floor(190*progress)},${Math.floor(160*progress)},${Math.floor(130*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/1.5 * progress); // tepe
        ctx.lineTo(x + cellSize/2 * progress, y + cellSize/4 * progress); // sağ alt
        ctx.lineTo(x, y + cellSize/2 * progress); // alt orta
        ctx.closePath();
        ctx.fill();
        
        // Sol yan yüz
        ctx.fillStyle = `rgb(${Math.floor(170*progress)},${Math.floor(140*progress)},${Math.floor(110*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/1.5 * progress); // tepe
        ctx.lineTo(x - cellSize/2 * progress, y + cellSize/4 * progress); // sol alt
        ctx.lineTo(x, y + cellSize/2 * progress); // alt orta
        ctx.closePath();
        ctx.fill();
        
        // Doku çizgileri
        const lineCount = 4;
        const lineSpacing = cellSize/1.75 / lineCount * progress;
        
        // Ön yüz çizgileri
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.lineWidth = 1 * progress;
        for (let i = 1; i <= lineCount; i++) {
          const yPos = y - cellSize/1.5 * progress + i * lineSpacing;
          const xOffset = (i / lineCount) * cellSize/2 * progress;
          
          ctx.beginPath();
          ctx.moveTo(x - xOffset, yPos);
          ctx.lineTo(x + xOffset, yPos);
          ctx.stroke();
        }
        
        // Kenar çizgileri
        drawEdge(x, y - cellSize/1.5 * progress, x + cellSize/2 * progress, y + cellSize/4 * progress, 'rgba(0,0,0,0.3)');
        drawEdge(x, y - cellSize/1.5 * progress, x - cellSize/2 * progress, y + cellSize/4 * progress, 'rgba(0,0,0,0.3)');
        drawEdge(x, y - cellSize/1.5 * progress, x, y + cellSize/2 * progress, 'rgba(0,0,0,0.2)');
        break;
      
      default:
        // Varsayılan basit 3D kare
        ctx.fillStyle = `rgba(200, 200, 200, ${progress})`;
        
        // Alt yüzey
        ctx.fillStyle = `rgb(${Math.floor(180*progress)},${Math.floor(180*progress)},${Math.floor(180*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + cellSize/3 * progress, y + cellSize/6 * progress);
        ctx.lineTo(x, y + cellSize/3 * progress);
        ctx.lineTo(x - cellSize/3 * progress, y + cellSize/6 * progress);
        ctx.closePath();
        ctx.fill();
        
        // Yan yüzeyler
        ctx.fillStyle = `rgb(${Math.floor(150*progress)},${Math.floor(150*progress)},${Math.floor(150*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x - cellSize/3 * progress, y - cellSize/6 * progress);
        ctx.lineTo(x - cellSize/3 * progress, y + cellSize/6 * progress);
        ctx.lineTo(x, y + cellSize/3 * progress);
        ctx.lineTo(x, y);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = `rgb(${Math.floor(170*progress)},${Math.floor(170*progress)},${Math.floor(170*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x + cellSize/3 * progress, y - cellSize/6 * progress);
        ctx.lineTo(x + cellSize/3 * progress, y + cellSize/6 * progress);
        ctx.lineTo(x, y + cellSize/3 * progress);
        ctx.lineTo(x, y);
        ctx.closePath();
        ctx.fill();
        
        // Üst yüzey
        ctx.fillStyle = `rgb(${Math.floor(200*progress)},${Math.floor(200*progress)},${Math.floor(200*progress)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - cellSize/3 * progress);
        ctx.lineTo(x + cellSize/3 * progress, y - cellSize/6 * progress);
        ctx.lineTo(x, y);
        ctx.lineTo(x - cellSize/3 * progress, y - cellSize/6 * progress);
        ctx.closePath();
        ctx.fill();
    }
  };
  
  // Fare hareketlerini işle
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cell = getCellFromPosition(e.clientX, e.clientY);
    setHoveredCell(cell);
    
    // Eğer hücre varsa, bu hücrede bir bina var mı kontrol et
    if (cell) {
      const building = activeBuildings.find(b => b.row === cell.row && b.col === cell.col);
      if (building) {
        // Binanın üzerine gelindi
        setHoveredBuilding(building);
      } else {
        // Binanın üzerinden çıkıldı
        setHoveredBuilding(null);
      }
    } else {
      // Hiçbir hücrenin üzerinde değil
      setHoveredBuilding(null);
    }
  };
  
  // Fareden çıkışı işle
  const handleMouseLeave = () => {
    setHoveredCell(null);
    setHoveredBuilding(null);
  };
  
  // Her render'da grid'i çiz
  useEffect(() => {
    drawGrid();
  }, [activeCount, hoveredCell, hoveredBuilding]);
  
  // Canvas oluştuğunda ilk çizimi yap
  useEffect(() => {
    drawGrid();
  }, []);
  
  // Silme onayını yönetmek için durum
  const [deletingBuilding, setDeletingBuilding] = useState<{row: number, col: number} | null>(null);
  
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
      // Eğer VIP yapıysa, ekstra kontrol yap
      if (building.isVIP && building.size === 4) {
        alert("VIP yapı seçildi! Bu yapı 2x2 (4 piksel) alan kaplayacaktır.");
      }
      setMoney(prevMoney => prevMoney - building.cost);
      setSelectedBuildingType(buildingId);
    }
  };
  
  // Seçilen yapıyı griddeki hücreye yerleştir
  const placeBuilding = (row: number, col: number) => {
    if (!selectedBuildingType) return;
    
    // Yapı tipini bul
    const building = buildingTypes.find(b => b.id === selectedBuildingType);
    if (!building) return;
    
    // VIP yapı kontrolü - 4 piksel alan kaplaması için
    const isVIPBuilding = building.isVIP && building.size === 4;
    
    // ODAKLANMA SÜRESİ KONTROLÜ (YENİ KURALLAR)
    // 1) VIP binalar sadece 3 saat odaklanmadan sonra yapılabilir
    const odaklanmaSaati = Math.floor(sessionTime / 3600);
    
    // VIP yapılar için 3 saat kontrolü
    if (isVIPBuilding && odaklanmaSaati < 3) {
      alert('VIP yapılar sadece 3 saat odaklanmadan sonra inşa edilebilir!');
      return;
    }
    
    // 2) Odaklanma süresine göre inşa edilebilecek bina sayısı kontrolü
    // 1 saat = 1 bina, 2 saat = 2 bina, 3 saat = 3 bina
    const maxBuildingCount = odaklanmaSaati;
    const currentBuildingCount = activeBuildings.length;
    
    if (currentBuildingCount >= maxBuildingCount && maxBuildingCount > 0) {
      alert(`${odaklanmaSaati} saat odaklanma süresi için en fazla ${maxBuildingCount} bina inşa edebilirsiniz!`);
      return;
    }
    
    // Yapının tüm kapladığı alanı kontrol et
    let canPlaceBuilding = true;
    
    // Kontrol edilecek hücreler
    const cellsToCheck = [];
    
    if (isVIPBuilding) {
      // VIP yapılar için 2x2 (4 piksel) alanı kontrol et
      for (let r = row; r < row + 2; r++) {
        for (let c = col; c < col + 2; c++) {
          // Grid sınırlarını kontrol et
          if (r < 0 || r >= gridSize || c < 0 || c >= gridSize) {
            canPlaceBuilding = false;
            break;
          }
          
          // Hücreleri kontrol et ve listele
          cellsToCheck.push({row: r, col: c});
        }
      }
    } else {
      // Normal yapılar için sadece bir hücreyi kontrol et
      cellsToCheck.push({row, col});
    }
    
    // Tüm gerekli hücrelerde yapı olup olmadığını kontrol et
    for (const cell of cellsToCheck) {
      const hasExistingBuilding = activeBuildings.some(b => b.row === cell.row && b.col === cell.col);
      if (hasExistingBuilding) {
        canPlaceBuilding = false;
        break;
      }
    }
    
    if (!canPlaceBuilding) {
      alert(isVIPBuilding 
        ? 'VIP yapı için 2x2 boş alan gerekiyor!' 
        : 'Bu hücrede zaten bir yapı var!');
      return;
    }
    
    // Yapının ücretsiz olup olmadığını kontrol et
    if (building.cost > 0 && money < building.cost) {
      // Para yetmiyorsa yapıyı yerleştirme
      alert('Bu yapıyı inşa etmek için yeterli para yok!');
      return;
    }
    
    // Yapı bedelini düş
    if (building.cost > 0) {
      setMoney(prev => prev - building.cost);
    }
    
    // İnşaat başlat
    setBuildingInProgress({
      row, 
      col, 
      type: selectedBuildingType,
      progress: 0
    });
    
    // YENİ KURAL: Odaklanma süresine göre bina tamamlanma durumu
    // 1-30 dk: Binalar yarım kalır
    // 1 saat ve üzeri: Binalar tam inşa edilir
    const odaklanmaDakikasi = Math.floor(sessionTime / 60);
    const isFullyBuilt = odaklanmaDakikasi >= 60; // 1 saat veya daha fazla odaklanma
    const maxBuildProgress = isFullyBuilt ? 1.0 : 0.5; // 1 saatten az ise %50 ilerleme
    
    // Bina inşaat süresi
    const buildDuration = building.buildTime * 1000; // milisaniye cinsinden
    const startTime = Date.now();
    
    // İnşaat animasyonu
    const buildInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      
      // Odaklanma faktörü: toplam odaklanma süresine göre bir bonus ekle
      const focusFactor = Math.min(1, sessionTime / 600); // 10 dakika odaklanma = tam bonus
      const focusBonus = focusFactor * 0.5; // Max %50 hız bonusu
      
      // Hesaplanan ilerleme: geçen süre ve odaklanma bonusu ile
      // Ancak maksimum ilerleme, odaklanma süresine göre sınırlandırılır
      let calculatedProgress = Math.min(maxBuildProgress, (elapsed / buildDuration) * (1 + focusBonus));
      
      // Binaların tamamlanma durumunu göster
      setBuildingInProgress(prev => prev ? {...prev, progress: calculatedProgress} : null);
      
      // Bina inşaatı tamamlandığında veya maksimum ilerlemeye ulaşıldığında
      if (calculatedProgress >= maxBuildProgress) {
        clearInterval(buildInterval);
        setBuildingInProgress(null);
        
        // Bina bilgilerine tamamlanma durumunu da ekle
        if (isVIPBuilding) {
          // VIP yapılar için 4 piksel ekle (2x2 grid)
          const newBuildings: {row: number, col: number, type: string, isCompleted: boolean}[] = [];
          for (let r = row; r < row + 2; r++) {
            for (let c = col; c < col + 2; c++) {
              newBuildings.push({
                row: r, 
                col: c, 
                type: selectedBuildingType!,
                isCompleted: isFullyBuilt // Tamamlanma durumu
              });
            }
          }
          setActiveBuildings(prev => [...prev, ...newBuildings]);
        } else {
          // Normal yapılar için 1 piksel ekle
          setActiveBuildings(prev => [
            ...prev, 
            {
              row, 
              col, 
              type: selectedBuildingType!,
              isCompleted: isFullyBuilt // Tamamlanma durumu
            }
          ]);
        }
        
        // Kullanıcıya bilgi ver
        if (!isFullyBuilt) {
          alert('Odaklanma süreniz 1 saatten az olduğu için bina yarım inşa edildi. En az 1 saat odaklanarak binaları tam inşa edebilirsiniz.');
        }
        
        setSelectedBuildingType(null); // Yerleştirme işleminden sonra seçimi sıfırla
      }
    }, 50); // 50ms ile daha düzgün bir animasyon
  };
  
  // Yapı kaldırma için onay göster
  const confirmRemoveBuilding = (row: number, col: number) => {
    setDeletingBuilding({row, col});
  };
  
  // Onay sonrası yapı kaldırma
  const removeBuilding = (row: number, col: number) => {
    const buildingToRemove = activeBuildings.find(b => b.row === row && b.col === col);
    if (buildingToRemove) {
      setActiveBuildings(prev => prev.filter(b => !(b.row === row && b.col === col)));
      // XP korunuyor
    }
    // Silme işleminden sonra silme durumunu temizle
    setDeletingBuilding(null);
  };
  
  // Silme iptal etme
  const cancelRemoveBuilding = () => {
    setDeletingBuilding(null);
  };
  
  // X butonuna tıklanıp tıklanmadığını kontrol eder
  const checkRemoveButtonClick = (mouseX: number, mouseY: number, row: number, col: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    
    // İzometrik pozisyon hesapla
    const getIsoPosition = (row: number, col: number) => {
      const centerX = canvas.width / 2 + (col - row) * cellSize / 2;
      const centerY = canvas.height / 2 - 100 + (col + row) * cellSize / 4;
      return { centerX, centerY };
    };
    
    const { centerX, centerY } = getIsoPosition(row, col);
    const buttonX = centerX + cellSize/2;
    const buttonY = centerY - cellSize/3;
    const buttonRadius = 8;
    
    // Fare ile buton arasındaki mesafeyi hesapla
    const distance = Math.sqrt(
      Math.pow(mouseX - buttonX, 2) + 
      Math.pow(mouseY - buttonY, 2)
    );
    
    // Mesafe buton yarıçapından küçükse butona tıklanmış demektir
    return distance <= buttonRadius;
  };
  
  // Fareye tıklama işlemi - yapı yerleştirme, seçme veya silme işlemi
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!hoveredCell) return;
    
    // Eğer silme onayı açıksa, tıklama işlemi yapma
    if (deletingBuilding) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Farenin tıkladığı koordinat
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // Eğer seçim modundaysa, bina yerini seç
    if (selectionMode) {
      // Tıklanan hücre aktif alanda mı kontrol et
      const index = hoveredCell.row * gridWidth + hoveredCell.col;
      const isActive = index < activeCount;
      
      if (!isActive) return; // Aktif alanda değilse
      
      // Tıklanan hücrede var olan bir yapı var mı kontrol et
      const existingBuilding = activeBuildings.find(b => b.row === hoveredCell.row && b.col === hoveredCell.col);
      if (existingBuilding) return; // Zaten bir yapı varsa
      
      // Rastgele bir bina tipi seç
      const randomTypeIndex = Math.floor(Math.random() * buildingTypes.length); 
      const randomType = buildingTypes[randomTypeIndex].id;
      
      // Seçimi ana bileşene bildir
      onSelectBuilding(hoveredCell.row, hoveredCell.col, randomType);
      return;
    }
    
    // Normal mod - eski davranış
    // Tıklanan hücrede bir yapı var mı kontrol et
    const clickedBuilding = activeBuildings.find(b => b.row === hoveredCell.row && b.col === hoveredCell.col);
    
    // Eğer bir yapı varsa ve yapı seçimi yapılmamışsa
    if (clickedBuilding && !selectedBuildingType) {
      // X butonuna veya doğrudan piksele tıklandığında silme onayı göster
      // Daha önce sadece X butonuna tıklanarak siliniyordu, artık doğrudan piksele tıklayarak da silinebilir
      confirmRemoveBuilding(hoveredCell.row, hoveredCell.col);
      return;
    }
    
    // Eğer bir yapı seçilmişse, yeni yapı yerleştir
    if (selectedBuildingType && hoveredCell) {
      placeBuilding(hoveredCell.row, hoveredCell.col);
    }
  };

  // Her session sonunda XP ve para kazandırmak için - yeni kural sistemine göre
  useEffect(() => {
    // Sadece 1 saat, 2 saat ve 3 saat odaklanmalarda ödül ver
    // 1 saat = 3600 saniye, 2 saat = 7200 saniye, 3 saat = 10800 saniye
    const sessionTimeMinutes = Math.floor(sessionTime / 60);
    
    // Sadece tam saatlerde ödül ver (60, 120, 180 dakika)
    if (sessionTime > 0 && sessionTimeMinutes > 0 && sessionTime % 3600 === 0) {
      const hoursPassed = Math.floor(sessionTime / 3600);
      
      // Saat başına ödül miktarını belirle
      let coinReward = 0;
      let xpReward = 0;
      
      switch (hoursPassed) {
        case 1: // 1 saat
          coinReward = 15;
          xpReward = 15;
          break;
        case 2: // 2 saat
          coinReward = 35;
          xpReward = 35;
          break;
        case 3: // 3 saat ve üzeri
          coinReward = 50;
          xpReward = 50;
          break;
        default:
          // 3 saatten sonra her saat için ek ödül
          if (hoursPassed > 3) {
            coinReward = 50 + (hoursPassed - 3) * 10;
            xpReward = 50 + (hoursPassed - 3) * 10;
          }
      }
      
      // Ödülleri ver
      if (coinReward > 0 && xpReward > 0) {
        setCurrentXP(prevXP => prevXP + xpReward);
        setMoney(prevMoney => prevMoney + coinReward);
        
        // Bildirim göster
        alert(`Tebrikler! ${hoursPassed} saat odaklandınız ve ${coinReward} para, ${xpReward} XP kazandınız!`);
      }
    }
  }, [sessionTime]);

  // Mevcut dönem ve çağ bilgisini al
  const currentAgeInfo = ages[currentAge];
  const currentPeriodInfo = currentAgeInfo.periods[currentPeriod];
  const nextPeriodAvailable = currentPeriod < currentAgeInfo.periods.length - 1;
  const nextAgeAvailable = currentAge < ages.length - 1;
  
  return (
    <div className="w-full min-h-[600px] flex flex-col">
      {/* Silme onay penceresi */}
      {deletingBuilding && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded-lg shadow-lg max-w-md">
            <h3 className="text-lg font-bold mb-2">Yapıyı Kaldır</h3>
            <p className="mb-4">Bu yapıyı kaldırmak istediğinizden emin misiniz? Bu işlem geri alınamaz ve harcanan kaynaklar iade edilmez.</p>
            <div className="flex justify-end space-x-2">
              <button 
                onClick={cancelRemoveBuilding}
                className="px-4 py-2 bg-gray-200 rounded-lg"
              >
                İptal
              </button>
              <button 
                onClick={() => removeBuilding(deletingBuilding.row, deletingBuilding.col)}
                className="px-4 py-2 bg-red-500 text-white rounded-lg"
              >
                Kaldır
              </button>
            </div>
          </div>
        </div>
      )}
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
      
      {/* Yapı seçme kısmı - 3D görünümleri ile - minimal tasarım */}
      <div className="bg-white p-2 mb-4 rounded-lg shadow">
        <div className="flex justify-between items-center mb-2">
          <div className="text-sm font-medium">Yapılar</div>
          <div className="flex space-x-2">
            <button 
              onClick={() => setShowVIP(!showVIP)} 
              className="text-xs px-2 py-1 bg-amber-100 text-amber-800 rounded"
            >
              {showVIP ? "Normal Yapılar" : "VIP Yapılar"}
            </button>
          </div>
        </div>
        
        {/* Yapı listesi - yatay scrollable */}
        <div className="flex overflow-x-auto pb-2 space-x-2">
          {buildingTypes
            .filter(building => building.isVIP === showVIP)
            .map(building => (
              <div
                key={building.id}
                onClick={() => purchaseBuilding(building.id)}
                className={`p-2 rounded border shrink-0 w-[90px] relative group ${money < building.cost ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-amber-50'} ${selectedBuildingType === building.id ? 'bg-amber-100 border-amber-500' : 'bg-gray-50 border-gray-200'}`}
              >
                {/* VIP işareti */}
                {building.isVIP && (
                  <div className="absolute -top-2 -right-2 bg-purple-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center z-10">
                    VIP
                  </div>
                )}
                
                <div className="flex flex-col items-center">
                  <div className="text-xs font-medium text-center mb-1 truncate w-full" title={building.name}>
                    {building.name}
                  </div>
                  
                  {/* Yapı açıklaması - hover ile görünür */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-16 left-0 bg-black bg-opacity-90 text-white p-2 rounded text-xs z-20 w-48 pointer-events-none">
                    <div className="font-bold mb-1">{building.name}</div>
                    <div>{building.description}</div>
                    {building.isVIP && (
                      <div className="mt-1 text-purple-300">Odaklanma: {building.focusTimeRequired} dk</div>
                    )}
                  </div>
                  
                  {/* 3D görsel gösterimi - daha büyük */}
                  <div className="h-14 w-full bg-amber-50 rounded flex items-center justify-center relative overflow-hidden">
                    {/* Yapının fiyat etiketi */}
                    <div className="absolute bottom-0 right-0 bg-amber-100 text-amber-800 px-1 rounded-tl text-xs">
                      {building.cost === 0 ? "Ücretsiz" : `💰 ${building.cost}`}
                    </div>
                    
                    {/* İnşa modelleri eskisi ile aynı */}
                    <div className="absolute inset-0 flex items-center justify-center">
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
                  
                  {/* İnşa süresi bilgisi */}
                  <div className="text-xs text-gray-500 mt-1">
                    {building.buildTime}sn
                  </div>
                </div>
              </div>
            ))}
        </div>
        
        {/* Yapı seçildiğinde gösterilen bilgiler */}
        {selectedBuildingType && (
          <div className="mt-2 text-xs text-gray-600 border-t pt-2 flex justify-between">
            <div>
              Seçilen: {buildingTypes.find(b => b.id === selectedBuildingType)?.name}
            </div>
            <div className="text-amber-600">
              Yerleştirmek için grid üzerine tıklayın
            </div>
          </div>
        )}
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