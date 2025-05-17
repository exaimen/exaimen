import React, { useState, useEffect, useRef } from 'react';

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

const DuzOrangeGrid: React.FC<Props> = ({ 
  sessionTime, 
  isCompleted, 
  selectedBuildings = [], 
  selectionMode = false,
  onSelectBuilding = () => {},
  buildingProgress = 0
}) => {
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

  // İzometrik 3D bina çizimi - yapı türüne ve tamamlanma durumuna göre
  const drawIsometric3DBuilding = (
    ctx: CanvasRenderingContext2D, 
    x: number, 
    y: number, 
    buildingType: any,
    completionRate: number = 1
  ) => {
    if (!ctx) return;
    
    // Model ID'sine göre farklı bina tipleri çiz (1-10 arası)
    const modelId = buildingType.modelId || 1;
    
    // İzometrik yükseklik - tamamlanma oranına göre değişir
    const fullHeight = cellSize * 0.8; // Tam yükseklik
    const height = fullHeight * completionRate; // Tamamlanma oranına göre yükseklik
    
    // Zemin bölgesinin üzerine binayı yükselt
    const baseY = y - height/2;
    
    // Bina temel gölgesi
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(x, y + cellSize/8, cellSize/2.5, cellSize/5, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Bina tipine göre çizim
    switch(modelId) {
      case 1: // Mağara - doğal kaya formu
        // Kaya kütlesi
        ctx.fillStyle = '#8B4513'; // Koyu kahverengi
        ctx.beginPath();
        ctx.moveTo(x - cellSize/3, y - height/3);
        ctx.quadraticCurveTo(x - cellSize/4, y - height, x, y - height);
        ctx.quadraticCurveTo(x + cellSize/4, y - height, x + cellSize/3, y - height/3);
        ctx.quadraticCurveTo(x + cellSize/5, y, x, y);
        ctx.quadraticCurveTo(x - cellSize/5, y, x - cellSize/3, y - height/3);
        ctx.fill();
        
        // Mağara girişi
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.ellipse(x, y - height/3, cellSize/6, cellSize/8, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
        
      case 2: // Kamp ateşi
        // Taşlarla çevrili çukur
        ctx.fillStyle = '#696969'; // Gri
        ctx.beginPath();
        ctx.arc(x, y, cellSize/4, 0, Math.PI * 2);
        ctx.fill();
        
        // Ateş alanı
        ctx.fillStyle = '#8B4513'; // Kahverengi
        ctx.beginPath();
        ctx.arc(x, y, cellSize/5, 0, Math.PI * 2);
        ctx.fill();
        
        // Alev efekti
        if (completionRate > 0.5) {
          ctx.fillStyle = '#FF4500'; // Turuncu-kırmızı
          
          // Rastgele alev hareketi
          const flameHeight = height/2 * (0.8 + Math.random() * 0.4);
          
          ctx.beginPath();
          ctx.moveTo(x - cellSize/6, y);
          ctx.quadraticCurveTo(x - cellSize/12, y - flameHeight/2, x, y - flameHeight);
          ctx.quadraticCurveTo(x + cellSize/12, y - flameHeight/2, x + cellSize/6, y);
          ctx.closePath();
          ctx.fill();
          
          // İç kısım - daha parlak
          ctx.fillStyle = '#FFFF00'; // Sarı
          ctx.beginPath();
          ctx.moveTo(x - cellSize/10, y);
          ctx.quadraticCurveTo(x - cellSize/20, y - flameHeight/2.5, x, y - flameHeight/1.5);
          ctx.quadraticCurveTo(x + cellSize/20, y - flameHeight/2.5, x + cellSize/10, y);
          ctx.closePath();
          ctx.fill();
        }
        
        // Odun parçaları
        ctx.fillStyle = '#8B4513'; // Kahverengi
        ctx.fillRect(x - cellSize/8, y - cellSize/16, cellSize/4, cellSize/8);
        ctx.fillRect(x - cellSize/6, y + cellSize/16, cellSize/3, cellSize/16);
        break;
        
      case 3: // Mağara sanatı
        // Kaya yüzeyi
        ctx.fillStyle = '#A0522D'; // Kahverengi
        
        // Eğimli kaya duvarı
        ctx.beginPath();
        ctx.moveTo(x - cellSize/2.5, y);
        ctx.lineTo(x + cellSize/2.5, y);
        ctx.lineTo(x + cellSize/3, y - height);
        ctx.lineTo(x - cellSize/3, y - height);
        ctx.closePath();
        ctx.fill();
        
        // Çizimler
        if (completionRate > 0.7) {
          ctx.strokeStyle = '#8B0000'; // Kırmızımsı kahverengi
          ctx.lineWidth = 2;
          
          // Basit mağara resmi
          // İnsan figürü
          ctx.beginPath();
          ctx.moveTo(x - cellSize/6, y - height/2);
          ctx.lineTo(x - cellSize/6, y - height/3);
          ctx.lineTo(x - cellSize/10, y - height/4);
          ctx.moveTo(x - cellSize/6, y - height/3);
          ctx.lineTo(x - cellSize/10, y - height/2.5);
          ctx.moveTo(x - cellSize/6, y - height/2.2);
          ctx.arc(x - cellSize/6, y - height/1.9, cellSize/25, 0, Math.PI * 2);
          ctx.stroke();
          
          // Hayvan figürü
          ctx.beginPath();
          ctx.moveTo(x + cellSize/10, y - height/3);
          ctx.lineTo(x + cellSize/4, y - height/3);
          ctx.lineTo(x + cellSize/4, y - height/2.5);
          ctx.lineTo(x + cellSize/6, y - height/2.2);
          ctx.moveTo(x + cellSize/4, y - height/3);
          ctx.lineTo(x + cellSize/5, y - height/4);
          ctx.lineTo(x + cellSize/10, y - height/4);
          ctx.stroke();
        }
        break;
        
      case 4: // Av alanı
        // Düz arazi ve çalılar
        ctx.fillStyle = '#556B2F'; // Koyu yeşil
        ctx.fillRect(x - cellSize/2, y - cellSize/10, cellSize, cellSize/5);
        
        // Çalılıklar
        if (completionRate > 0.3) {
          ctx.fillStyle = '#228B22'; // Orman yeşili
          
          // Sol çalılık
          ctx.beginPath();
          ctx.arc(x - cellSize/3, y - cellSize/6, cellSize/6, 0, Math.PI * 2);
          ctx.fill();
          
          // Sağ çalılık
          ctx.beginPath();
          ctx.arc(x + cellSize/3, y - cellSize/6, cellSize/6, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // Ağaçlar ve avcı kulübesi
        if (completionRate > 0.6) {
          // Ağaç gövdesi
          ctx.fillStyle = '#8B4513'; // Kahverengi
          ctx.fillRect(x + cellSize/4, y - height/2, cellSize/12, height/2);
          
          // Ağaç tepesi
          ctx.fillStyle = '#006400'; // Koyu yeşil
          ctx.beginPath();
          ctx.moveTo(x + cellSize/4, y - height/2);
          ctx.lineTo(x + cellSize/4 - cellSize/5, y - height/2);
          ctx.lineTo(x + cellSize/4, y - height);
          ctx.lineTo(x + cellSize/4 + cellSize/5, y - height/2);
          ctx.closePath();
          ctx.fill();
          
          // Avcı kulübesi (basit)
          ctx.fillStyle = '#CD853F'; // Açık kahverengi
          ctx.fillRect(x - cellSize/3, y - height/3, cellSize/4, cellSize/6);
          
          // Kulübe çatısı
          ctx.fillStyle = '#A0522D'; // Kahverengi
          ctx.beginPath();
          ctx.moveTo(x - cellSize/3, y - height/3);
          ctx.lineTo(x - cellSize/3 + cellSize/4, y - height/3);
          ctx.lineTo(x - cellSize/3 + cellSize/8, y - height/2);
          ctx.closePath();
          ctx.fill();
        }
        
        if (completionRate > 0.9) {
          // Hayvan izi
          ctx.strokeStyle = '#000000';
          ctx.beginPath();
          ctx.arc(x, y - cellSize/10, cellSize/30, 0, Math.PI * 2);
          ctx.moveTo(x + cellSize/20, y - cellSize/12);
          ctx.arc(x + cellSize/20, y - cellSize/12, cellSize/30, 0, Math.PI * 2);
          ctx.moveTo(x - cellSize/20, y - cellSize/12);
          ctx.arc(x - cellSize/20, y - cellSize/12, cellSize/30, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
        
      case 5: // İlkel kulübe
        // Kulübe temeli
        ctx.fillStyle = '#CD853F'; // Tan kahverengi
        ctx.beginPath();
        ctx.ellipse(x, y, cellSize/2.5, cellSize/5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        if (completionRate > 0.3) {
          // Kulübe duvarları - ahşap kazıklar
          ctx.fillStyle = '#8B4513'; // Koyu kahverengi
          
          // Her bir kazığı çiz
          const posts = 8; // Kazık sayısı
          const radius = cellSize/2.5;
          
          for (let i = 0; i < posts; i++) {
            const angle = (i / posts) * Math.PI * 2;
            const postX = x + Math.cos(angle) * radius;
            const postY = y + Math.sin(angle) * radius / 2;
            
            // Kazık yüksekliği - tamamlanma oranına göre değişir
            const postHeight = completionRate * height;
            
            ctx.fillRect(postX - cellSize/30, postY - postHeight, cellSize/15, postHeight);
          }
        }
        
        if (completionRate > 0.7) {
          // Çatı - konik şekil
          ctx.fillStyle = '#A0522D'; // Kahverengi
          ctx.beginPath();
          ctx.moveTo(x - cellSize/2.5, y - height/3);
          ctx.lineTo(x + cellSize/2.5, y - height/3);
          ctx.lineTo(x, y - height);
          ctx.closePath();
          ctx.fill();
          
          // Çatı çizgileri
          ctx.strokeStyle = '#8B4513';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, y - height);
          ctx.lineTo(x, y - height/3);
          ctx.moveTo(x, y - height);
          ctx.lineTo(x - cellSize/2.5, y - height/3);
          ctx.moveTo(x, y - height);
          ctx.lineTo(x + cellSize/2.5, y - height/3);
          ctx.stroke();
        }
        
        if (completionRate > 0.9) {
          // Giriş
          ctx.fillStyle = '#000000';
          ctx.beginPath();
          ctx.ellipse(x, y - cellSize/10, cellSize/8, cellSize/12, 0, 0, Math.PI);
          ctx.fill();
        }
        break;
        
      case 6: // İlk yerleşim
        // Yerleşim alanı zemini
        ctx.fillStyle = '#CD853F'; // Tan
        ctx.beginPath();
        ctx.ellipse(x, y, cellSize/1.8, cellSize/3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        
        if (completionRate > 0.2) {
          // Ana kulübe
          ctx.fillStyle = '#8B4513'; // Koyu kahverengi
          // Duvarlar
          ctx.fillRect(x - cellSize/8, y - height/4, cellSize/4, height/4);
          
          // Çatı
          ctx.fillStyle = '#A0522D'; // Kahverengi
          ctx.beginPath();
          ctx.moveTo(x - cellSize/8, y - height/4);
          ctx.lineTo(x + cellSize/8, y - height/4);
          ctx.lineTo(x, y - height/2);
          ctx.closePath();
          ctx.fill();
        }
        
        if (completionRate > 0.5) {
          // İkinci kulübe (sağ)
          ctx.fillStyle = '#8B4513'; // Koyu kahverengi
          ctx.fillRect(x + cellSize/4, y - height/8, cellSize/6, height/8);
          
          // Çatı
          ctx.fillStyle = '#A0522D'; // Kahverengi
          ctx.beginPath();
          ctx.moveTo(x + cellSize/4, y - height/8);
          ctx.lineTo(x + cellSize/4 + cellSize/6, y - height/8);
          ctx.lineTo(x + cellSize/4 + cellSize/12, y - height/4);
          ctx.closePath();
          ctx.fill();
          
          // Üçüncü kulübe (sol)
          ctx.fillStyle = '#8B4513'; // Koyu kahverengi
          ctx.fillRect(x - cellSize/4 - cellSize/6, y - height/8, cellSize/6, height/8);
          
          // Çatı
          ctx.fillStyle = '#A0522D'; // Kahverengi
          ctx.beginPath();
          ctx.moveTo(x - cellSize/4 - cellSize/6, y - height/8);
          ctx.lineTo(x - cellSize/4, y - height/8);
          ctx.lineTo(x - cellSize/4 - cellSize/12, y - height/4);
          ctx.closePath();
          ctx.fill();
        }
        
        if (completionRate > 0.8) {
          // Merkez ateş
          ctx.fillStyle = '#FF4500'; // Turuncu-kırmızı
          ctx.beginPath();
          ctx.arc(x, y - cellSize/40, cellSize/20, 0, Math.PI * 2);
          ctx.fill();
          
          // Yollar/patikalar
          ctx.strokeStyle = '#CD853F'; // Tan
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y - height/8);
          ctx.moveTo(x, y - cellSize/40);
          ctx.lineTo(x + cellSize/4, y - height/10);
          ctx.moveTo(x, y - cellSize/40);
          ctx.lineTo(x - cellSize/4, y - height/10);
          ctx.stroke();
        }
        break;
      
      case 7: // Tarım alanı
        // Tarla zemini
        ctx.fillStyle = '#8B4513'; // Kahverengi toprak
        ctx.fillRect(x - cellSize/2, y - cellSize/10, cellSize, cellSize/5);
        
        if (completionRate > 0.3) {
          // Sürülmüş toprak çizgileri
          ctx.strokeStyle = '#654321'; // Daha koyu kahverengi
          ctx.lineWidth = 1;
          
          // Yatay tarla çizgileri
          for (let i = -3; i <= 3; i++) {
            ctx.beginPath();
            ctx.moveTo(x - cellSize/2, y - cellSize/10 + i * cellSize/30);
            ctx.lineTo(x + cellSize/2, y - cellSize/10 + i * cellSize/30);
            ctx.stroke();
          }
        }
        
        if (completionRate > 0.6) {
          // Bitkiler - tamamlanma durumuna göre boyları değişir
          ctx.fillStyle = '#228B22'; // Orman yeşili
          
          const plantHeight = height/3 * completionRate;
          const rows = 3;
          const cols = 5;
          const plantWidth = cellSize/50;
          
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const plantX = x - cellSize/3 + c * cellSize/6;
              const plantY = y - cellSize/15 + r * cellSize/20;
              
              // Bitki gövdesi
              ctx.fillRect(plantX - plantWidth/2, plantY - plantHeight, plantWidth, plantHeight);
              
              // Bitki yaprakları
              if (completionRate > 0.8) {
                ctx.beginPath();
                ctx.moveTo(plantX, plantY - plantHeight);
                ctx.lineTo(plantX - cellSize/25, plantY - plantHeight - cellSize/25);
                ctx.lineTo(plantX, plantY - plantHeight - cellSize/40);
                ctx.lineTo(plantX + cellSize/25, plantY - plantHeight - cellSize/25);
                ctx.closePath();
                ctx.fill();
              }
            }
          }
        }
        
        if (completionRate > 0.9) {
          // Sulama kanalı
          ctx.fillStyle = '#4682B4'; // Çelik mavisi
          ctx.fillRect(x - cellSize/2, y, cellSize, cellSize/30);
          
          // Tarla kenarında basit bir kulübe
          ctx.fillStyle = '#CD853F'; // Tan
          ctx.fillRect(x + cellSize/3, y - height/4, cellSize/8, height/4);
          
          // Kulübe çatısı
          ctx.fillStyle = '#8B4513'; // Koyu kahverengi
          ctx.beginPath();
          ctx.moveTo(x + cellSize/3, y - height/4);
          ctx.lineTo(x + cellSize/3 + cellSize/8, y - height/4);
          ctx.lineTo(x + cellSize/3 + cellSize/16, y - height/3);
          ctx.closePath();
          ctx.fill();
        }
        break;
        
      case 8: // Zanaat merkezi
        // Ana çalışma alanı - platform
        ctx.fillStyle = '#8B4513'; // Kahverengi
        ctx.beginPath();
        ctx.ellipse(x, y, cellSize/2, cellSize/4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        if (completionRate > 0.3) {
          // Tezgah
          ctx.fillStyle = '#A0522D'; // Daha açık kahverengi
          ctx.fillRect(x - cellSize/4, y - cellSize/8, cellSize/2, cellSize/10);
          
          // Tezgah ayakları
          ctx.fillRect(x - cellSize/4 + cellSize/20, y - cellSize/8 + cellSize/10, cellSize/40, cellSize/10);
          ctx.fillRect(x + cellSize/4 - cellSize/20, y - cellSize/8 + cellSize/10, cellSize/40, cellSize/10);
        }
        
        if (completionRate > 0.6) {
          // Aletler
          ctx.strokeStyle = '#696969'; // Gri
          ctx.lineWidth = 2;
          
          // Çekiç
          ctx.beginPath();
          ctx.moveTo(x - cellSize/6, y - cellSize/8);
          ctx.lineTo(x - cellSize/6, y - cellSize/8 - cellSize/15);
          ctx.lineTo(x - cellSize/6 - cellSize/30, y - cellSize/8 - cellSize/12);
          ctx.stroke();
          
          // Keski
          ctx.beginPath();
          ctx.moveTo(x, y - cellSize/8);
          ctx.lineTo(x, y - cellSize/8 - cellSize/10);
          ctx.stroke();
          
          // Testere
          ctx.beginPath();
          ctx.moveTo(x + cellSize/8, y - cellSize/8);
          ctx.lineTo(x + cellSize/8 + cellSize/10, y - cellSize/8);
          ctx.stroke();
          
          // Testere dişleri
          for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            ctx.moveTo(x + cellSize/8 + i * cellSize/50, y - cellSize/8);
            ctx.lineTo(x + cellSize/8 + i * cellSize/50, y - cellSize/8 - cellSize/40);
            ctx.stroke();
          }
        }
        
        if (completionRate > 0.8) {
          // Çatı iskeleti (basit koruma)
          ctx.strokeStyle = '#8B4513'; // Kahverengi
          ctx.lineWidth = 3;
          
          // Direkler
          ctx.beginPath();
          ctx.moveTo(x - cellSize/3, y);
          ctx.lineTo(x - cellSize/3, y - height/2);
          ctx.moveTo(x + cellSize/3, y);
          ctx.lineTo(x + cellSize/3, y - height/2);
          ctx.stroke();
          
          // Çatı
          ctx.beginPath();
          ctx.moveTo(x - cellSize/3, y - height/2);
          ctx.lineTo(x, y - height);
          ctx.lineTo(x + cellSize/3, y - height/2);
          ctx.stroke();
          
          // Üretilmiş nesneler
          ctx.fillStyle = '#CD853F'; // Tan
          ctx.fillRect(x - cellSize/10, y - cellSize/8 - cellSize/20, cellSize/20, cellSize/20); // Küçük kutu
          ctx.fillRect(x + cellSize/20, y - cellSize/8 - cellSize/15, cellSize/15, cellSize/30); // Ahşap parça
        }
        break;
        
      case 9: // Taş anıt (Stonehenge benzeri)
        // Zemin dairesi
        ctx.fillStyle = '#D3D3D3'; // Açık gri
        ctx.beginPath();
        ctx.arc(x, y, cellSize/2, 0, Math.PI * 2);
        ctx.fill();
        
        if (completionRate > 0.4) {
          // Zemin çizgileri
          ctx.strokeStyle = '#808080'; // Gri
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x, y, cellSize/3, 0, Math.PI * 2);
          ctx.stroke();
          
          // Dik taşlar
          const stones = 5;
          ctx.fillStyle = '#A9A9A9'; // Koyu gri
          
          for (let i = 0; i < stones; i++) {
            const angle = (i / stones) * Math.PI * 2;
            const stoneHeight = completionRate * height;
            const stoneWidth = cellSize/10;
            
            const stoneX = x + Math.cos(angle) * cellSize/3;
            const stoneY = y + Math.sin(angle) * cellSize/3;
            
            // Taş
            ctx.fillRect(stoneX - stoneWidth/2, stoneY - stoneHeight, stoneWidth, stoneHeight);
          }
        }
        
        if (completionRate > 0.7) {
          // Üst taşlar (bağlantılar)
          ctx.fillStyle = '#A9A9A9'; // Koyu gri
          
          const stones = 5;
          for (let i = 0; i < stones; i++) {
            const angle = (i / stones) * Math.PI * 2;
            const nextAngle = ((i + 1) / stones) * Math.PI * 2;
            
            const stone1X = x + Math.cos(angle) * cellSize/3;
            const stone1Y = y + Math.sin(angle) * cellSize/3;
            
            const stone2X = x + Math.cos(nextAngle) * cellSize/3;
            const stone2Y = y + Math.sin(nextAngle) * cellSize/3;
            
            // Üst bağlantı taş
            const stoneHeight = height;
            ctx.fillRect(
              Math.min(stone1X, stone2X) - cellSize/40, 
              Math.min(stone1Y, stone2Y) - stoneHeight, 
              Math.abs(stone2X - stone1X) + cellSize/20, 
              cellSize/15
            );
          }
        }
        
        if (completionRate > 0.9) {
          // Merkez taş
          ctx.fillStyle = '#A9A9A9'; // Koyu gri
          ctx.fillRect(x - cellSize/12, y - height * 0.7, cellSize/6, height * 0.6);
          
          // Güneş ışınları (儀式的な表現)
          ctx.strokeStyle = '#FFFF00';
          ctx.lineWidth = 0.5;
          
          const rays = 8;
          for (let i = 0; i < rays; i++) {
            const angle = (i / rays) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(x, y - height * 0.4);
            ctx.lineTo(
              x + Math.cos(angle) * cellSize/4,
              y - height * 0.4 + Math.sin(angle) * cellSize/4
            );
            ctx.stroke();
          }
        }
        break;
        
      case 10: // Antik tapınak
        // Tapınak platformu
        ctx.fillStyle = '#F5F5DC'; // Bej
        ctx.beginPath();
        ctx.rect(x - cellSize/2, y - cellSize/10, cellSize, cellSize/5);
        ctx.fill();
        
        // Platform kenarları
        ctx.strokeStyle = '#A9A9A9';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - cellSize/2, y - cellSize/10, cellSize, cellSize/5);
        
        if (completionRate > 0.3) {
          // Basamaklar
          ctx.fillStyle = '#DCDCDC'; // Gainsboro
          
          // Alt basamaklar
          ctx.fillRect(x - cellSize/2.2, y - cellSize/6, cellSize/1.1, cellSize/30);
          ctx.fillRect(x - cellSize/2.4, y - cellSize/5, cellSize/1.2, cellSize/30);
        }
        
        if (completionRate > 0.5) {
          // Sütunlar
          ctx.fillStyle = '#F5F5DC'; // Bej
          
          const columns = 6;
          const columnWidth = cellSize/15;
          const spacing = cellSize/columns;
          
          for (let i = 0; i < columns; i++) {
            const columnX = x - cellSize/2 + cellSize/10 + i * spacing;
            const columnHeight = completionRate * height;
            
            // Sütun gövdesi
            ctx.fillRect(columnX - columnWidth/2, y - cellSize/10 - columnHeight, columnWidth, columnHeight);
            
            // Sütun başlığı
            if (completionRate > 0.7) {
              ctx.fillRect(
                columnX - columnWidth - cellSize/60, 
                y - cellSize/10 - columnHeight, 
                columnWidth * 2 + cellSize/30, 
                cellSize/30
              );
            }
          }
        }
        
        if (completionRate > 0.8) {
          // Tapınak çatısı
          ctx.fillStyle = '#DCDCDC'; // Gainsboro
          
          ctx.beginPath();
          ctx.moveTo(x - cellSize/2, y - cellSize/10 - height/2);
          ctx.lineTo(x + cellSize/2, y - cellSize/10 - height/2);
          ctx.lineTo(x, y - cellSize/10 - height);
          ctx.closePath();
          ctx.fill();
          
          // Çatı detayları
          ctx.strokeStyle = '#A9A9A9';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - cellSize/2, y - cellSize/10 - height/2);
          ctx.lineTo(x + cellSize/2, y - cellSize/10 - height/2);
          ctx.lineTo(x, y - cellSize/10 - height);
          ctx.closePath();
          ctx.stroke();
        }
        
        if (completionRate > 0.9) {
          // Merkez heykel silueti
          ctx.fillStyle = '#D4AF37'; // Altın rengi
          
          ctx.beginPath();
          ctx.ellipse(x, y - cellSize/10 - height/3, cellSize/15, height/6, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // Sunak
          ctx.fillStyle = '#F5F5DC'; // Bej
          ctx.fillRect(x - cellSize/10, y - cellSize/10 - cellSize/20, cellSize/5, cellSize/20);
        }
        break;
        
      default:
        // Varsayılan yapı - basit kare (herhangi bir hata durumunda)
        ctx.fillStyle = '#8B4513'; // Kahverengi
        ctx.fillRect(x - cellSize/4, y - height, cellSize/2, height);
        break;
    }
  };
  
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
  
  // Çağ ilerleme durumunu göster
  const drawAgeProgressInfo = (ctx: CanvasRenderingContext2D) => {
    if (!ctx) return;
    
    const currentAgeInfo = ages[currentAge];
    const currentPeriodInfo = currentAgeInfo?.periods[currentPeriod];
    
    // Sonraki periyodu bul
    let nextPeriodXP = Number.MAX_SAFE_INTEGER;
    let nextPeriodName = "";
    
    if (currentPeriod < (currentAgeInfo?.periods.length || 0) - 1) {
      // Aynı çağdaki sonraki periyot
      const nextPeriod = currentAgeInfo?.periods[currentPeriod + 1];
      if (nextPeriod) {
        nextPeriodXP = nextPeriod.unlockXP;
        nextPeriodName = nextPeriod.name;
      }
    } else if (currentAge < ages.length - 1) {
      // Sonraki çağın ilk periyodu
      const nextAge = ages[currentAge + 1];
      if (nextAge && nextAge.periods && nextAge.periods.length > 0) {
        nextPeriodXP = nextAge.unlockXP;
        nextPeriodName = `${nextAge.name}: ${nextAge.periods[0].name}`;
      }
    }
    
    // XP ilerleme durumu
    const currentXPStart = currentPeriodInfo?.unlockXP || 0;
    const xpNeeded = nextPeriodXP - currentXPStart;
    const xpProgress = Math.min(1, Math.max(0, (currentXP - currentXPStart) / xpNeeded));
    
    // İlerleme çubuğu konumu ve boyutu
    const barWidth = 200;
    const barHeight = 15;
    const barX = ctx.canvas.width - barWidth - 20;
    const barY = 30;
    
    // Başlık
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "left";
    ctx.fillText(`${currentAgeInfo?.name}: ${currentPeriodInfo?.name}`, barX, barY - 5);
    
    // Arkaplan
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(barX, barY, barWidth, barHeight);
    
    // İlerleme çubuğu
    ctx.fillStyle = "#FFA500";
    ctx.fillRect(barX, barY, barWidth * xpProgress, barHeight);
    
    // Çerçeve
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barWidth, barHeight);
    
    // XP Metni
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "10px Arial";
    ctx.textAlign = "center";
    ctx.fillText(
      `${currentXP - currentXPStart}/${xpNeeded} XP → ${nextPeriodName}`, 
      barX + barWidth/2, 
      barY + barHeight - 3
    );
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
        drawIsometric3DBuilding(ctx, centerX, centerY, buildingType, building.isCompleted === false ? 0.5 : 1);
        
        // Fare üzerindeyse bilgi göster
        if (hoveredBuilding && 
            hoveredBuilding.row === building.row && 
            hoveredBuilding.col === building.col) {
          drawBuildingInfo(ctx, centerX, centerY, buildingType, building.isCompleted === false ? 0.5 : 1);
        }
      }
    }
    
    // Isometric grid altlık - genişlik-yükseklik oranı korunarak çiziliyor
    for (let row = 0; row < gridHeight; row++) {
      for (let col = 0; col < gridWidth; col++) {
        // İzometrik pozisyon hesaplama
        const { centerX, centerY } = getIsoPosition(row, col);
        
        // Seçilen yapıları kontrol et
        const isSelectedBuilding = selectedBuildings.some(b => b.row === row && b.col === col);
        
        // İzometrik kare çiz - çerçeve ve dolgu iyileştirildi - dolu dörtgenler
        ctx.fillStyle = !isSelectedBuilding ? baseColor : '#ffdb58'; // Koyu turuncu -> Sarı vurgulama
        
        // Eşkenar dörtgen çiz - köşeleri tanımla
        const corners = [
          { x: centerX, y: centerY - cellSize/4 },             // üst
          { x: centerX + cellSize/2, y: centerY },             // sağ
          { x: centerX, y: centerY + cellSize/4 },             // alt
          { x: centerX - cellSize/2, y: centerY }              // sol
        ];
        
        // Dolgu
        ctx.beginPath();
        ctx.moveTo(corners[0].x, corners[0].y);
        ctx.lineTo(corners[1].x, corners[1].y);
        ctx.lineTo(corners[2].x, corners[2].y);
        ctx.lineTo(corners[3].x, corners[3].y);
        ctx.closePath();
        ctx.fill();
        
        // Çerçeve - daha belirgin ve keskin
        ctx.strokeStyle = gridLineColor;
        ctx.lineWidth = 1.5; // Çizgi kalınlığı arttırıldı
        ctx.stroke();
        
        // Vurgulanan hücreyi belirginleştir (fare üzerindeyse)
        if (hoveredCell && hoveredCell.row === row && hoveredCell.col === col) {
          // Vurgu kenar çizimi - daha kalın ve parlak
          ctx.strokeStyle = highlightColor;
          ctx.lineWidth = 2.5;
          ctx.stroke();
          
          // Hücre merkezine küçük bir daire çiz - fare pozisyonunun görsel işareti
          ctx.fillStyle = highlightColor;
          ctx.beginPath();
          ctx.arc(centerX, centerY, 5, 0, Math.PI * 2);
          ctx.fill();
          
          // Seçim modundaysa, bina simgesi ekle
          if (selectionMode) {
            // Rastgele bir bina tipi seç (örnekleme)
            if (!selectedBuildingType) {
              // Sadece ilk çağ ve ilk periyot yapılarını göster
              const availableBuildings = buildingTypes.filter(
                b => b.availableAge === currentAge && 
                     b.availablePeriod <= currentPeriod &&
                     (!b.isVIP || showVIP)
              );
              
              if (availableBuildings.length > 0) {
                // İlk yapıyı varsayılan olarak seç
                setSelectedBuildingType(availableBuildings[0].id);
              }
            }
            
            // Bina bilgisini çiz
            if (selectedBuildingType) {
              const buildingType = buildingTypes.find(b => b.id === selectedBuildingType);
              if (buildingType) {
                drawIsometric3DBuilding(ctx, centerX, centerY, buildingType, 0.6);
              }
            }
          }
        }
      }
    }
    
    // İnşa edilmekte olan yapılar - hareketli ve yarı saydam
    for (const building of selectedBuildings) {
      if (building.row < 0 || building.row >= gridHeight || 
          building.col < 0 || building.col >= gridWidth) {
        continue;
      }
      
      const { centerX, centerY } = getIsoPosition(building.row, building.col);
      const buildingType = buildingTypes.find(b => b.id === building.type);
      
      if (buildingType) {
        // Yapı gölgesi
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.beginPath();
        ctx.ellipse(centerX, centerY + cellSize/4, cellSize/2, cellSize/4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Yarı saydam bina çizimi - inşaat halinde
        ctx.globalAlpha = 0.7; // Saydamlık
        drawIsometric3DBuilding(ctx, centerX, centerY, buildingType, buildingProgress);
        ctx.globalAlpha = 1.0; // Saydamlığı sıfırla
        
        // İnşaat ilerleme göstergesi
        if (buildingProgress > 0 && buildingProgress < 1) {
          // İlerleme çubuğu arkaplanı
          ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
          ctx.fillRect(centerX - 20, centerY + 20, 40, 8);
          
          // İlerleme çubuğu
          ctx.fillStyle = "rgba(255, 165, 0, 0.8)";
          ctx.fillRect(centerX - 19, centerY + 21, 38 * buildingProgress, 6);
        }
        
        // Fare üzerindeyse bilgi göster
        if (hoveredBuilding && 
            hoveredBuilding.row === building.row && 
            hoveredBuilding.col === building.col) {
          drawBuildingInfo(ctx, centerX, centerY, buildingType, buildingProgress);
        }
      }
    }
    
    // Çağ ilerleme bilgisi
    drawAgeProgressInfo(ctx);
  };
  
  // Mouse pozisyonu değiştiğinde
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cell = getCellFromPosition(e.clientX, e.clientY);
    setHoveredCell(cell);
    
    // Eğer fare bir binanın üzerine geldiyse bilgi göster
    if (cell) {
      // Seçili binalara bak
      const selectedBuilding = selectedBuildings.find(
        b => b.row === cell.row && b.col === cell.col
      );
      
      // Aktif (inşa edilmiş) binalara bak
      const activeBuilding = activeBuildings.find(
        b => b.row === cell.row && b.col === cell.col
      );
      
      // Herhangi bir bina varsa, bilgisini hover state'e ekle
      if (selectedBuilding) {
        setHoveredBuilding({
          row: cell.row,
          col: cell.col,
          type: selectedBuilding.type
        });
      } else if (activeBuilding) {
        setHoveredBuilding({
          row: cell.row,
          col: cell.col,
          type: activeBuilding.type
        });
      } else {
        setHoveredBuilding(null);
      }
    } else {
      setHoveredBuilding(null);
    }
  };
  
  // Canvas tıklaması - bina seçimi
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!selectionMode) return;
    
    const cell = getCellFromPosition(e.clientX, e.clientY);
    if (cell) {
      // Varsayılan bina tipi
      let buildingType = 'magara';
      
      // Bina zaten varsa, yeni bir bina yerleştirmeyi engelle
      const existingBuilding = activeBuildings.find(
        b => b.row === cell.row && b.col === cell.col
      );
      
      if (existingBuilding) return;
      
      // Rastgele bir bina tipi seç (örnek amaçlı)
      const availableBuildings = buildingTypes.filter(
        b => b.availableAge === currentAge && 
             b.availablePeriod <= currentPeriod &&
             (!b.isVIP || showVIP)
      );
      
      if (availableBuildings.length > 0) {
        // Rastgele seçim
        const randomIndex = Math.floor(Math.random() * availableBuildings.length);
        buildingType = availableBuildings[randomIndex].id;
      }
      
      // Seçili bina varsa, onu kullan
      if (selectedBuildingType) {
        buildingType = selectedBuildingType;
      }
      
      // Seçim callback'i çağır
      onSelectBuilding(cell.row, cell.col, buildingType);
    }
  };
  
  // Izgara güncellemelerini yönet
  useEffect(() => {
    // İlk çizim
    drawGrid();
    
    // Mouse hareketi için event listener
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.addEventListener('mousemove', handleMouseMove as any);
    }
    
    // Animasyon için intervali etkinleştir
    const interval = setInterval(() => {
      drawGrid(); // Animasyonlar için sürekli güncelleme
    }, 50); // 50ms - yaklaşık 20 FPS
    
    // Cleanup
    return () => {
      if (canvas) {
        canvas.removeEventListener('mousemove', handleMouseMove as any);
      }
      clearInterval(interval);
    };
  }, [
    hoveredCell, 
    hoveredBuilding, 
    selectedBuildings, 
    activeBuildings, 
    currentXP,
    buildingProgress
  ]);
  
  // Izgarayı render et
  return (
    <div className="relative w-full h-[500px] flex items-center justify-center bg-orange-300 overflow-hidden">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="border border-orange-500"
          onMouseMove={handleMouseMove}
          onClick={handleCanvasClick}
        />
      </div>
    </div>
  );
};

export default DuzOrangeGrid;