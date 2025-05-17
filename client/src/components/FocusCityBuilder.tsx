import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  sessionTime: number;
  isCompleted: boolean;
}

// Tarih çağları ve dönemler
const AGES = [
  {
    id: "ancient",
    name: "İlk Çağ",
    color: "#A0522D",
    periods: [
      { 
        id: "genesis", 
        name: "İnsanlığın Doğuşu", 
        color: "#8B4513", 
        groundBaseColor: "#E25822", 
        groundAccentColor: "#B7410E", 
        skyColor: "#FFAA33"
      },
      { 
        id: "stone", 
        name: "Taş Devri", 
        color: "#8B5A2B", 
        groundBaseColor: "#A0522D", 
        groundAccentColor: "#5E2605", 
        skyColor: "#87CEEB" 
      },
      { 
        id: "copper", 
        name: "Bakır Çağı", 
        color: "#B87333", 
        groundBaseColor: "#CD853F", 
        groundAccentColor: "#8B5A2B", 
        skyColor: "#87CEFA" 
      },
      { 
        id: "bronze", 
        name: "Tunç Çağı", 
        color: "#CD7F32", 
        groundBaseColor: "#DEB887", 
        groundAccentColor: "#A0522D", 
        skyColor: "#6495ED" 
      },
      { 
        id: "iron", 
        name: "Demir Çağı", 
        color: "#708090", 
        groundBaseColor: "#D2B48C", 
        groundAccentColor: "#8B4513", 
        skyColor: "#4682B4" 
      }
    ]
  },
  {
    id: "medieval",
    name: "Orta Çağ",
    color: "#4B0082",
    periods: [
      { 
        id: "early", 
        name: "Erken Orta Çağ", 
        color: "#483D8B", 
        groundBaseColor: "#8FBC8F", 
        groundAccentColor: "#556B2F", 
        skyColor: "#4169E1" 
      },
      { 
        id: "high", 
        name: "Yüksek Orta Çağ", 
        color: "#6A5ACD", 
        groundBaseColor: "#3CB371", 
        groundAccentColor: "#2E8B57", 
        skyColor: "#0000CD" 
      },
      { 
        id: "late", 
        name: "Geç Orta Çağ", 
        color: "#7B68EE", 
        groundBaseColor: "#2E8B57", 
        groundAccentColor: "#006400", 
        skyColor: "#000080" 
      },
      { 
        id: "renaissance", 
        name: "Rönesans", 
        color: "#40E0D0", 
        groundBaseColor: "#66CDAA", 
        groundAccentColor: "#2E8B57", 
        skyColor: "#4682B4" 
      },
      { 
        id: "discovery", 
        name: "Keşifler Çağı", 
        color: "#48D1CC", 
        groundBaseColor: "#20B2AA", 
        groundAccentColor: "#008080", 
        skyColor: "#1E90FF" 
      }
    ]
  },
  {
    id: "modern",
    name: "Yeni Çağ",
    color: "#008080",
    periods: [
      { 
        id: "industrial", 
        name: "Sanayi Devrimi", 
        color: "#20B2AA", 
        groundBaseColor: "#2F4F4F", 
        groundAccentColor: "#696969", 
        skyColor: "#708090" 
      },
      { 
        id: "technological", 
        name: "Teknoloji Çağı", 
        color: "#00CED1", 
        groundBaseColor: "#696969", 
        groundAccentColor: "#2F4F4F", 
        skyColor: "#4682B4" 
      },
      { 
        id: "information", 
        name: "Bilgi Çağı", 
        color: "#00BFFF", 
        groundBaseColor: "#778899", 
        groundAccentColor: "#708090", 
        skyColor: "#1E90FF" 
      },
      { 
        id: "space", 
        name: "Uzay Çağı", 
        color: "#6495ED", 
        groundBaseColor: "#A9A9A9", 
        groundAccentColor: "#696969", 
        skyColor: "#483D8B" 
      },
      { 
        id: "future", 
        name: "Gelecek", 
        color: "#1E90FF", 
        groundBaseColor: "#808080", 
        groundAccentColor: "#696969", 
        skyColor: "#191970" 
      }
    ]
  }
];

// İzometrik görünüm için ayarlar
const TILE_WIDTH = 12;  // Tek karonun genişliği
const TILE_HEIGHT = 6;  // Tek karonun yüksekliği
const ISO_TILE_WIDTH = 24;  // İzometrik karonun genişliği
const ISO_TILE_HEIGHT = 12; // İzometrik karonun yüksekliği

// Özel 600 piksellik bitişik ızgara
// 24x25 = 600 piksel (tam istenilen sayı)
const GRID_WIDTH = 24;
const GRID_HEIGHT = 25;

// Her çağ ve dönem için zemin renk paletleri
const getColors = (period) => {
  // Temel renkler (İlk çağ-İnsanlığın Doğuşu dönemi için)
  const defaultColors = {
    // Ana renkler - toprak ve kaya tonları
    soil: {
      primary: '#A05339',   // Kızıl toprak ana renk
      dark: '#6E3C28',      // Koyu kızıl
      light: '#BC6D4F',     // Açık kızıl toprak
      highlight: '#D27D5F', // Vurgulu kızıl toprak
      shadow: '#4C2A1C'     // Çok koyu kızıl
    },
    
    // Taş ve kaya tonları
    rock: {
      primary: '#696969',   // DimGray - temel kaya rengi
      dark: '#474747',      // Koyu gri
      light: '#808080',     // Gray - açık kaya
      highlight: '#A9A9A9', // DarkGray - vurgulu kaya
      shadow: '#2F2F2F'     // Çok koyu gri
    },
    
    // Mağara ve çukur tonları
    cave: {
      primary: '#382218',   // Çok koyu kahverengi
      dark: '#1C110C',      // Neredeyse siyah
      entrance: '#000000',  // Siyah - mağara girişi
      surroundings: '#4E2D1A' // Mağara çevresi
    },
    
    // İlk Çağ'a özgü bitki örtüsü - nadir yeşillik
    vegetation: {
      primary: '#556B2F',   // DarkOliveGreen - temel bitki rengi
      dark: '#3A4D1F',      // Koyu yeşil
      light: '#6B8E23',     // OliveDrab - açık bitki
      highlight: '#7CFC00', // LawnGreen - vurgulu bitki
      shadow: '#293019'     // Çok koyu yeşil
    },
    
    // Su - nadir su kaynakları
    water: {
      primary: '#4682B4',   // SteelBlue - temel su rengi
      dark: '#27506B',      // Koyu mavi
      light: '#87CEEB',     // SkyBlue - açık su
      highlight: '#B0E0E6', // PowderBlue - vurgulu su
      shadow: '#173B54'     // Çok koyu mavi
    }
  };

  // Belirli bir dönem için renk paleti
  if (period) {
    // Döneme özgü toprak renkleri ata
    defaultColors.soil = {
      primary: period.groundBaseColor,
      dark: period.groundAccentColor,
      light: lightColor(period.groundBaseColor, 20),
      highlight: lightColor(period.groundBaseColor, 40),
      shadow: darkColor(period.groundAccentColor, 20)
    };
  }
  
  return defaultColors;
};

// Bir rengi belirli bir miktar aydınlatma
const lightColor = (hexColor, percent) => {
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);
  
  const lightenAmount = Math.floor(255 * (percent / 100));
  
  const newR = Math.min(r + lightenAmount, 255);
  const newG = Math.min(g + lightenAmount, 255);
  const newB = Math.min(b + lightenAmount, 255);
  
  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
};

// Bir rengi belirli bir miktar koyulaştırma
const darkColor = (hexColor, percent) => {
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);
  
  const darkenAmount = Math.floor(255 * (percent / 100));
  
  const newR = Math.max(r - darkenAmount, 0);
  const newG = Math.max(g - darkenAmount, 0);
  const newB = Math.max(b - darkenAmount, 0);
  
  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
};

// İzometrik koordinatlara dönüştürme fonksiyonu
const toIsometric = (x: number, y: number, z: number = 0): { isoX: number, isoY: number } => {
  // İzometrik projeksiyon:
  // isoX = (x - y) * tileWidth / 2
  // isoY = (x + y) * tileHeight / 2 - z * heightScale
  return {
    isoX: (x - y) * (ISO_TILE_WIDTH / 2),
    isoY: (x + y) * (ISO_TILE_HEIGHT / 2) - z * 8  // z yüksekliği için ölçek
  };
};

// Perlin noise benzeri rastgele değer üreten fonksiyon
// İlk çağ toprağı için daha doğal ve pürüzlü yüzeyler oluşturur
const generateNoise = (x: number, y: number, seed: number = 42): number => {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  
  const n = X + Y * 57 + seed * 131;
  
  // 0-1 arası değer oluştur (pseudo-random)
  return (Math.sin(n) * 43758.5453) % 1;
};

// Arazi yükseklik haritası oluşturma - zenginleştirilmiş doğal unsurlarla
const generateTerrainHeightMap = (): number[][] => {
  const heightMap: number[][] = [];
  
  // Zengin doğal oluşumlar - tepeler, vadiler, şelaleler, mağaralar, kafatasları
  const features = [
    // Ana tepe/dağ oluşumları
    { x: 8, y: 7, type: 'mountain', height: 5, radius: 4 },  // Dağ 1
    { x: 20, y: 20, type: 'mountain', height: 6, radius: 5 }, // Dağ 2
    { x: 4, y: 18, type: 'mountain', height: 4, radius: 3 },  // Dağ 3
    
    // Vadiler ve çukurlar
    { x: 12, y: 14, type: 'valley', depth: 3, radius: 3 },  // Vadi 1
    { x: 18, y: 8, type: 'valley', depth: 2, radius: 2 },   // Vadi 2
    
    // Şelale başlangıç ve bitiş
    { x: 9, y: 9, type: 'mountain', height: 4, radius: 2 },  // Şelale kaynağı
    { x: 10, y: 10, type: 'waterfall', height: 3, depth: 1, radius: 1 }, // Şelale
    { x: 11, y: 11, type: 'waterfall', height: 2, depth: 1, radius: 1 }, // Şelale devamı
    { x: 12, y: 12, type: 'waterfall', height: 1, depth: 2, radius: 2 }, // Şelale gölü
    
    // Mağaralar
    { x: 6, y: 15, type: 'cave', depth: 3, radius: 2 },   // Mağara 1
    { x: 16, y: 6, type: 'cave', depth: 2, radius: 1 },   // Mağara 2
    
    // Hayvan kafatası benzeri oluşumlar (düşük yükseklikli tümsekler)
    { x: 5, y: 5, type: 'skull', height: 1, radius: 1 },  // Kafatası 1
    { x: 15, y: 16, type: 'skull', height: 1, radius: 1 }, // Kafatası 2
    { x: 19, y: 4, type: 'skull', height: 1, radius: 1 }   // Kafatası 3
  ];
  
  // Grid için yükseklik haritası oluştur
  for (let y = 0; y < GRID_HEIGHT; y++) {
    const row: number[] = [];
    
    for (let x = 0; x < GRID_WIDTH; x++) {
      // Baz yükseklik - biraz pürüzlü bir arazi için
      let height = Math.floor(generateNoise(x / 10, y / 10, 42) * 2);
      
      // Özel doğal oluşumlar ekle
      features.forEach(feature => {
        const distance = Math.sqrt(Math.pow(x - feature.x, 2) + Math.pow(y - feature.y, 2));
        
        // Dağlar - yüksek alanlar
        if (feature.type === 'mountain' && distance < feature.radius) {
          const mountainHeight = feature.height * (1 - distance / feature.radius);
          height = Math.max(height, Math.floor(mountainHeight));
        }
        
        // Vadiler - düşük alanlar
        if (feature.type === 'valley' && distance < feature.radius) {
          const valleyDepth = feature.depth * (1 - distance / feature.radius);
          height = Math.min(height, -Math.floor(valleyDepth));
        }
        
        // Mağaralar - özel alanlar
        if (feature.type === 'cave' && distance < feature.radius) {
          if (distance < 1) {
            // Mağara girişi - çok düşük
            height = -feature.depth;
          } else if (distance < feature.radius / 2) {
            // Mağara çevresi - biraz düşük
            height = -Math.floor(feature.depth / 2);
          }
        }
        
        // Şelale - özel yüksek-alçak formasyonlar
        if (feature.type === 'waterfall' && distance < feature.radius) {
          // Şelalenin yükseklik farkını belirgin yap
          if (distance < 0.5) {
            // Şelale ana akışı
            height = feature.height || 0;
          } else if (distance < feature.radius * 0.8) {
            // Şelale çevresi - suyun aktığı yatak
            height = -((feature.depth || 1) * 0.5);
          }
        }
        
        // Kafatası yapıları - hafif yükseltiler
        if (feature.type === 'skull' && distance < feature.radius) {
          if (distance < 0.5) {
            // Kafatası merkezi
            height = (feature.height || 1);
          } else if (distance < feature.radius * 0.8) {
            // Kafatası dış çerçevesi
            height = Math.floor((feature.height || 1) / 2);
          }
        }
      });
      
      row.push(height);
    }
    
    heightMap.push(row);
  }
  
  return heightMap;
};

// Zemin tiplerini belirle
const generateTerrainTypeMap = (heightMap: number[][]): string[][] => {
  const typeMap: string[][] = [];
  
  // Taş/kaya oluşumları
  const rockFeatures = [
    { x: 8, y: 7, radius: 3 },    // Dağ 1 çevresi
    { x: 20, y: 20, radius: 4 },  // Dağ 2 çevresi
    { x: 4, y: 18, radius: 2 }    // Dağ 3 çevresi
  ];
  
  // Su oluşumları - şelale ve gölet
  const waterFeatures = [
    { x: 10, y: 10, radius: 1 },  // Şelale başlangıcı
    { x: 11, y: 11, radius: 1 },  // Şelale akışı
    { x: 12, y: 12, radius: 2 }   // Şelale gölü
  ];
  
  // Bitki oluşumları (çorak arazide az)
  const vegetationFeatures = [
    { x: 7, y: 9, radius: 1 },    // Dağ yamacı bitkileri
    { x: 13, y: 13, radius: 1 },  // Gölet kenarı bitkiler
    { x: 17, y: 5, radius: 1 }    // Vaha
  ];
  
  for (let y = 0; y < GRID_HEIGHT; y++) {
    const row: string[] = [];
    
    for (let x = 0; x < GRID_WIDTH; x++) {
      const height = heightMap[y][x];
      let type = 'soil'; // Varsayılan arazi tipi
      
      // Yüksekliğe göre arazi tipini belirle
      if (height > 3) {
        // Yüksek alanlar - kaya/taş
        type = 'rock';
      } else if (height < -2) {
        // Çok düşük alanlar - mağara/çukur
        type = 'cave';
      } else {
        // Normal yükseklik - belirli özelliklere göre tipi ayarla
        
        // Kaya bölgeleri
        let isRockArea = false;
        rockFeatures.forEach(feature => {
          const distance = Math.sqrt(Math.pow(x - feature.x, 2) + Math.pow(y - feature.y, 2));
          if (distance < feature.radius) {
            isRockArea = true;
          }
        });
        
        // Su bölgeleri (nadir)
        let isWaterArea = false;
        waterFeatures.forEach(feature => {
          const distance = Math.sqrt(Math.pow(x - feature.x, 2) + Math.pow(y - feature.y, 2));
          if (distance < feature.radius) {
            isWaterArea = true;
          }
        });
        
        // Bitki bölgeleri (nadir)
        let isVegetationArea = false;
        vegetationFeatures.forEach(feature => {
          const distance = Math.sqrt(Math.pow(x - feature.x, 2) + Math.pow(y - feature.y, 2));
          if (distance < feature.radius) {
            isVegetationArea = true;
          }
        });
        
        // Su önceliği > bitki > kaya > toprak
        if (isWaterArea) {
          type = 'water';
        } else if (isVegetationArea) {
          type = 'vegetation';
        } else if (isRockArea) {
          type = 'rock';
        } else {
          // Sadece toprak olarak belirle - daha doğal görünüm için
          type = 'soil';
        }
      }
      
      row.push(type);
    }
    
    typeMap.push(row);
  }
  
  return typeMap;
};

// Tam piksel grid'i oluştur
const generatePixelGrid = (
  heightMap: number[][],
  typeMap: string[][],
  sessionTime: number
): {
  x: number;
  y: number;
  height: number;
  type: string;
  active: boolean;
  isometric: { isoX: number; isoY: number };
}[] => {
  const pixelGrid = [];
  
  // Aktif kare sayısını hesapla - her 3 saniye için 1 kare
  const activePixelCount = Math.min(GRID_WIDTH * GRID_HEIGHT, Math.floor(sessionTime / 3));
  
  let index = 0;
  for (let y = 0; y < GRID_HEIGHT; y++) {
    for (let x = 0; x < GRID_WIDTH; x++) {
      const height = heightMap[y][x];
      const type = typeMap[y][x];
      
      // İzometrik koordinatları hesapla
      const isometric = toIsometric(x, y, height);
      
      // Aktif olup olmadığını belirle
      const active = index < activePixelCount;
      
      // Kareyi ekle
      pixelGrid.push({
        x, y, height, type, active, isometric
      });
      
      index++;
    }
  }
  
  // İzometrik render için doğru sıralama
  // Önce arka sıradakiler çizilmeli
  pixelGrid.sort((a, b) => (a.x + a.y) - (b.x + b.y));
  
  return pixelGrid;
};

// Özel ilk çağ yapıları
const PRIMITIVE_STRUCTURES = [
  { type: 'cave_dwelling', name: 'Mağara Konutu', minTime: 180 },
  { type: 'fire_pit', name: 'Ateş Çukuru', minTime: 300 },
  { type: 'tent', name: 'İlkel Çadır', minTime: 600 },
  { type: 'hut', name: 'İlkel Kulübe', minTime: 900 },
  { type: 'stone_circle', name: 'Taş Çember', minTime: 1200 },
  { type: 'totem', name: 'Totem Direği', minTime: 1500 },
  { type: 'settlement', name: 'Küçük Yerleşim', minTime: 1800 }
];

// Belirli bir çağ ve dönemdeki ilerlemeyi hesapla
const calculateProgress = (
  sessionTime: number,
  currentAgeIndex: number, 
  currentPeriodIndex: number
): {
  ageProgress: number, 
  periodProgress: number, 
  shouldAdvance: boolean
} => {
  // Sabit değerler
  const SECONDS_PER_PERIOD = 3600; // 1 saat = 1 dönem
  
  // Toplam sürenin kaç dönem ettiğini hesapla
  const totalPeriods = Math.floor(sessionTime / SECONDS_PER_PERIOD);
  
  // Şu anki dönemdeki ilerleme
  const currentPeriodTime = sessionTime % SECONDS_PER_PERIOD;
  const periodProgress = currentPeriodTime / SECONDS_PER_PERIOD;
  
  // Şu anki çağdaki ilerleme
  let ageProgress = 0;
  let shouldAdvance = false;
  
  // Şu anki çağdaki toplam dönem sayısı
  const currentAgePeriodsCount = AGES[currentAgeIndex].periods.length;
  
  // Çağdaki ilerleme
  ageProgress = (currentPeriodIndex + periodProgress) / currentAgePeriodsCount;
  
  // Dönem ilerlemesi tamamlandı mı?
  if (periodProgress >= 0.99) {
    shouldAdvance = true;
  }
  
  return { ageProgress, periodProgress, shouldAdvance };
};

const FocusCityBuilder: React.FC<Props> = ({ sessionTime = 3600, isCompleted = false }) => {
  const [currentAgeIndex, setCurrentAgeIndex] = useState(0);
  const [currentPeriodIndex, setCurrentPeriodIndex] = useState(0);
  const [terrainGrid, setTerrainGrid] = useState<any[]>([]);
  const [viewOffset, setViewOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredPixel, setHoveredPixel] = useState<any>(null);
  const [structures, setStructures] = useState<any[]>([]);
  const [groundPlane, setGroundPlane] = useState({ width: 1000, height: 600 });
  
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Geçerli çağ ve dönem
  const currentAge = AGES[currentAgeIndex];
  const currentPeriod = currentAge.periods[currentPeriodIndex];

  // Dönem ilerleme durumunu kontrol et
  useEffect(() => {
    const { shouldAdvance } = calculateProgress(sessionTime, currentAgeIndex, currentPeriodIndex);
    
    if (shouldAdvance) {
      // Sonraki döneme geç
      if (currentPeriodIndex < currentAge.periods.length - 1) {
        setCurrentPeriodIndex(currentPeriodIndex + 1);
      } else if (currentAgeIndex < AGES.length - 1) {
        setCurrentAgeIndex(currentAgeIndex + 1);
        setCurrentPeriodIndex(0);
      }
    }
  }, [sessionTime]);
  
  // Arazi ve yapıları oluştur
  useEffect(() => {
    // Arazi yükseklik haritası
    const heightMap = generateTerrainHeightMap();
    
    // Arazi tip haritası
    const typeMap = generateTerrainTypeMap(heightMap);
    
    // Tam piksel gridi oluştur
    const newGrid = generatePixelGrid(heightMap, typeMap, sessionTime);
    setTerrainGrid(newGrid);
    
    // İlkel yapıları yerleştir
    const newStructures = [];
    
    // Hangi yapıların görünür olacağını belirle (geçen süreye göre)
    const availableStructures = PRIMITIVE_STRUCTURES.filter(
      structure => sessionTime >= structure.minTime
    );
    
    if (availableStructures.length > 0) {
      // Yapıları stratejik noktalara yerleştir
      const placedStructureCoords = new Set();
      
      // Her yapı tipinden bir tane yerleştir
      availableStructures.forEach(structure => {
        // İyi bir yerleşim yeri bul
        const goodLocations = newGrid.filter(pixel => {
          // Düz arazi olsun (yükseklik 0 veya 1)
          const goodHeight = pixel.height >= 0 && pixel.height <= 1;
          
          // Mağara konutları için mağara yakını
          if (structure.type === 'cave_dwelling') {
            return pixel.type === 'soil' && pixel.active;
          }
          
          // Su kenarı yapılar için su yakını
          const nearWater = newGrid.some(p => 
            p.type === 'water' && 
            Math.abs(p.x - pixel.x) <= 2 && 
            Math.abs(p.y - pixel.y) <= 2
          );
          
          if (structure.type === 'fire_pit' || structure.type === 'tent') {
            return pixel.type === 'soil' && goodHeight && pixel.active;
          }
          
          if (structure.type === 'hut' || structure.type === 'settlement') {
            return pixel.type === 'soil' && goodHeight && nearWater && pixel.active;
          }
          
          // Diğer durumlarda genel koşullara bak
          return goodHeight && pixel.active && pixel.type === 'soil';
        });
        
        if (goodLocations.length > 0) {
          // Rastgele iyi bir yer seç
          const randomIndex = Math.floor(Math.random() * goodLocations.length);
          const location = goodLocations[randomIndex];
          
          // Koordinatı kontrol et ve ekle
          const coordKey = `${location.x},${location.y}`;
          if (!placedStructureCoords.has(coordKey)) {
            placedStructureCoords.add(coordKey);
            
            newStructures.push({
              type: structure.type,
              name: structure.name,
              x: location.x,
              y: location.y,
              height: location.height
            });
          }
        }
      });
    }
    
    setStructures(newStructures);
  }, [sessionTime, currentPeriodIndex]);
  
  // Çağ/Dönem Değiştirme İşlevleri
  const nextPeriod = () => {
    if (currentPeriodIndex < currentAge.periods.length - 1) {
      setCurrentPeriodIndex(currentPeriodIndex + 1);
    } else if (currentAgeIndex < AGES.length - 1) {
      setCurrentAgeIndex(currentAgeIndex + 1);
      setCurrentPeriodIndex(0);
    }
  };
  
  const prevPeriod = () => {
    if (currentPeriodIndex > 0) {
      setCurrentPeriodIndex(currentPeriodIndex - 1);
    } else if (currentAgeIndex > 0) {
      setCurrentAgeIndex(currentAgeIndex - 1);
      setCurrentPeriodIndex(AGES[currentAgeIndex - 1].periods.length - 1);
    }
  };
  
  // Fare olayları için işleyiciler
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };
  
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging) {
      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;
      
      setViewOffset({
        x: viewOffset.x + deltaX,
        y: viewOffset.y + deltaY
      });
      
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };
  
  const handleMouseUp = () => {
    setIsDragging(false);
  };
  
  // İzometrik küp çizim fonksiyonu - doğal görünümlü
  const renderIsometricCube = (pixel: any) => {
    const { isometric, type, height, active } = pixel;
    
    // Tüm doğal obje renkleri - varsayılan değerlerle başlat
    let baseColor = '#E25822'; // Kızıl toprak rengi
    let activeColor = '#F56E47'; // Aktif toprak rengi
    let leftColor = active ? '#D44D22' : '#C5411D'; // Toprak kenarı  
    let rightColor = active ? '#BD3719' : '#9D3216'; // Toprak gölgesi
    
    // Obje tipine göre renk belirle
    switch(type) {
      case 'water':
        baseColor = '#4682B4';   // Su rengi
        activeColor = '#87CEEB'; // Aktif su rengi
        leftColor = active ? '#6CA6CD' : '#27506B'; // Su kenarı
        rightColor = active ? '#4F94CD' : '#1E3F66'; // Su gölgesi
        break;
      case 'rock':
        baseColor = '#8B7765';   // Kaya rengi
        activeColor = '#CD9575'; // Aktif kaya rengi
        leftColor = active ? '#9F8B68' : '#6E5C4A'; // Kaya kenarı
        rightColor = active ? '#8B7355' : '#594939'; // Kaya gölgesi
        break;
      case 'cave':
        baseColor = '#382218';   // Mağara rengi
        activeColor = '#5C3A2D'; // Aktif mağara rengi
        leftColor = active ? '#4E2D1A' : '#2A180F'; // Mağara kenarı
        rightColor = active ? '#3D240E' : '#1C110C'; // Mağara gölgesi  
        break;
      case 'vegetation':
        baseColor = '#556B2F';   // Bitki rengi
        activeColor = '#6B8E23'; // Aktif bitki rengi  
        leftColor = active ? '#667C45' : '#3A4D1F'; // Bitki kenarı
        rightColor = active ? '#4F6228' : '#2F4014'; // Bitki gölgesi
        break;
      default:
        // Toprak - varsayılan tip
        baseColor = '#E25822';   // Kızıl toprak rengi
        activeColor = '#F56E47'; // Aktif toprak rengi
        leftColor = active ? '#D44D22' : '#C5411D'; // Toprak kenarı
        rightColor = active ? '#BD3719' : '#9D3216'; // Toprak gölgesi
    }
    
    // Küp yüksekliği - doğal görünüm için obje yüksekliğine göre
    const cubeHeight = Math.max(1, height || 1) * 3; // Daha belirgin yükseklik farklılıkları
    
    // Z-index (render sırası için) - özellikle su üstte görünsün
    const typeBonus = type === 'water' ? 50 : 0;
    const zIndex = pixel.x + pixel.y + 100 + typeBonus;

    return (
      <div
        key={`${pixel.x}-${pixel.y}`}
        style={{
          position: 'absolute',
          left: `calc(50% + ${isometric.isoX + viewOffset.x}px)`,
          top: `calc(50% + ${isometric.isoY + viewOffset.y}px)`,
          width: `${ISO_TILE_WIDTH}px`,
          height: `${ISO_TILE_HEIGHT}px`,
          transform: 'translate(-50%, -50%)',
          cursor: 'pointer',
          zIndex
        }}
        onMouseEnter={() => {
          // Sadece doğrudan bu piksel vurgulanacak
          setHoveredPixel(pixel);
        }}
        onMouseLeave={() => setHoveredPixel(null)}
      >
        {/* Üst yüzey - romb şekli */}
        <div
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backgroundColor: baseColor || "#E25822",
            transformOrigin: 'center center',
            clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
            boxShadow: active ? '0 0 4px rgba(255, 255, 255, 0.3)' : 'none',
            transition: 'all 0.15s ease-in-out',
            transform: active ? 'scale(1.05)' : 'scale(1)',
          }}
        />

        {/* Yükseklik varsa yan yüzeyler */}
        {height > 0 && (
          <>
            {/* Sol yüzey */}
            <div
              style={{
                position: 'absolute',
                width: '50%',
                height: `${cubeHeight}px`,
                backgroundColor: leftColor,
                bottom: '50%',
                left: 0,
                transformOrigin: 'bottom right',
                transform: 'skewY(-30deg)',
                zIndex: -1
              }}
            />

            {/* Sağ yüzey */}
            <div
              style={{
                position: 'absolute',
                width: '50%',
                height: `${cubeHeight}px`,
                backgroundColor: rightColor,
                bottom: '50%',
                right: 0,
                transformOrigin: 'bottom left',
                transform: 'skewY(30deg)',
                zIndex: -1
              }}
            />
          </>
        )}

        {/* Çukur/mağara için özel görsel */}
        {type === 'cave' && height < -1 && (
          <div
            style={{
              position: 'absolute',
              width: '50%',
              height: '50%',
              backgroundColor: '#000',
              top: '25%',
              left: '25%',
              borderRadius: '50%',
              boxShadow: '0 0 5px rgba(0, 0, 0, 0.7) inset',
              zIndex: 1
            }}
          />
        )}

        {/* Su için özel görsel */}
        {type === 'water' && (
          <div
            style={{
              position: 'absolute',
              width: '80%',
              height: '80%',
              backgroundColor: '#87CEEB', // Su rengi
              top: '10%',
              left: '10%',
              clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
              opacity: 0.7,
              animation: 'waterShimmer 2s infinite alternate',
              zIndex: 1
            }}
          />
        )}

        {/* Bitki için özel görsel */}
        {type === 'vegetation' && (
          <div
            style={{
              position: 'absolute',
              width: '20%',
              height: '40%',
              backgroundColor: '#7CFC00', // Bitki rengi
              top: '10%',
              left: '40%',
              clipPath: 'polygon(50% 0%, 20% 100%, 80% 100%)',
              zIndex: 1
            }}
          />
        )}
      </div>
    );
  };
  
  // İlkel yapıları render et
  const renderStructure = (structure: any) => {
    const { type, x, y, height } = structure;
    const isometric = toIsometric(x, y, height);
    
    // Z-index (yapılar daha üstte görünmeli)
    const zIndex = x + y + 500;
    
    // Yapı stillerini belirle
    let structureStyle: React.CSSProperties = {};
    let structureInnerStyle: React.CSSProperties | null = null;
    
    switch (type) {
      case 'cave_dwelling':
        structureStyle = {
          width: '120%',
          height: '80%',
          backgroundColor: '#382218', // Mağara rengi
          clipPath: 'polygon(20% 20%, 80% 20%, 100% 80%, 0% 80%)',
          boxShadow: '0 5px 10px rgba(0, 0, 0, 0.5) inset'
        };
        structureInnerStyle = {
          width: '60%',
          height: '40%',
          bottom: '20%',
          left: '20%',
          backgroundColor: '#000',
          borderRadius: '50% 50% 0 0'
        };
        break;
      
      case 'fire_pit':
        structureStyle = {
          width: '80%',
          height: '40%',
          backgroundColor: '#643200',
          borderRadius: '50%',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.5)'
        };
        break;
        
      // Kafatası yapısı ekle
      case 'skull':
        structureStyle = {
          width: '70%',
          height: '60%',
          backgroundColor: '#E8E0D8', // Kemik rengi
          border: '2px solid #D8D0C8',
          borderRadius: '50%',
          boxShadow: 'inset 0 0 10px rgba(0, 0, 0, 0.2)'
        };
        // Göz çukurları
        structureInnerStyle = {
          position: 'absolute',
          width: '60%',
          height: '30%',
          top: '30%',
          left: '20%',
          backgroundImage: 'radial-gradient(circle at 30% 50%, #382218 25%, transparent 25%), radial-gradient(circle at 70% 50%, #382218 25%, transparent 25%)',
          boxShadow: '0 0 5px rgba(0, 0, 0, 0.2)'
        };
        break;
        
      case 'tent':
        structureStyle = {
          width: '100%',
          height: '100%',
          backgroundColor: '#8B4513',
          clipPath: 'polygon(20% 100%, 50% 0%, 80% 100%)',
          boxShadow: '2px 5px 5px rgba(0, 0, 0, 0.3)'
        };
        break;
        
      case 'hut':
        structureStyle = {
          width: '120%',
          height: '120%',
          bottom: '60%',
          left: '-10%'
        };
        structureInnerStyle = {
          width: '100%',
          height: '70%',
          bottom: '0',
          backgroundColor: '#8B5A2B',
          clipPath: 'polygon(0% 30%, 100% 30%, 100% 100%, 0% 100%)',
          position: 'absolute'
        };
        break;
        
      case 'stone_circle':
        structureStyle = {
          width: '140%',
          height: '70%',
          backgroundColor: 'transparent',
          borderRadius: '50%',
          border: '8px solid #787878'
        };
        break;
        
      case 'totem':
        structureStyle = {
          width: '30%',
          height: '200%',
          bottom: '50%',
          left: '35%',
          backgroundColor: '#704214',
          boxShadow: '2px 2px 5px rgba(0, 0, 0, 0.3)'
        };
        // Totem başı
        structureInnerStyle = {
          width: '100%',
          height: '30%',
          top: '5%',
          backgroundColor: '#8B0000',
          borderRadius: '40%'
        };
        break;
        
      case 'settlement':
        // Yerleşim yeri birden fazla yapıdan oluşan karmaşık bir yapı
        // Ana çerçeve
        structureStyle = {
          width: '250%',
          height: '150%',
          bottom: '20%',
          left: '-75%'
        };
        
        // Burada sadece birden fazla içiçe div kullanılarak birden 
        // fazla yapı bir arada gösterilecek
        return (
          <div
            style={{
              position: 'absolute',
              left: `calc(50% + ${isometric.isoX + viewOffset.x}px)`,
              top: `calc(50% + ${isometric.isoY + viewOffset.y}px)`,
              width: `${ISO_TILE_WIDTH}px`,
              height: `${ISO_TILE_HEIGHT}px`,
              transform: 'translate(-50%, -50%)',
              zIndex
            }}
          >
            {/* Merkez kulübe */}
            <div style={{
              position: 'absolute',
              width: '140%',
              height: '100%',
              bottom: '0%',
              left: '-20%'
            }}>
              <div style={{
                position: 'absolute',
                width: '100%',
                height: '60%',
                bottom: '0',
                backgroundColor: '#8B5A2B',
                clipPath: 'polygon(10% 0%, 90% 0%, 100% 100%, 0% 100%)'
              }}></div>
              <div style={{
                position: 'absolute',
                width: '100%',
                height: '50%',
                bottom: '50%',
                backgroundColor: '#5E2605',
                clipPath: 'polygon(10% 100%, 50% 0%, 90% 100%)'
              }}></div>
            </div>
            
            {/* Yan kulübe 1 */}
            <div style={{
              position: 'absolute',
              width: '100%',
              height: '80%',
              bottom: '0%',
              left: '-100%'
            }}>
              <div style={{
                position: 'absolute',
                width: '100%',
                height: '60%',
                bottom: '0',
                backgroundColor: '#A0522D',
                clipPath: 'polygon(10% 0%, 90% 0%, 100% 100%, 0% 100%)'
              }}></div>
              <div style={{
                position: 'absolute',
                width: '100%',
                height: '50%',
                bottom: '50%',
                backgroundColor: '#6B4226',
                clipPath: 'polygon(10% 100%, 50% 0%, 90% 100%)'
              }}></div>
            </div>
            
            {/* Yan kulübe 2 */}
            <div style={{
              position: 'absolute',
              width: '100%',
              height: '80%',
              bottom: '0%',
              left: '80%'
            }}>
              <div style={{
                position: 'absolute',
                width: '100%',
                height: '60%',
                bottom: '0',
                backgroundColor: '#CD853F',
                clipPath: 'polygon(10% 0%, 90% 0%, 100% 100%, 0% 100%)'
              }}></div>
              <div style={{
                position: 'absolute',
                width: '100%',
                height: '50%',
                bottom: '50%',
                backgroundColor: '#8B6914',
                clipPath: 'polygon(10% 100%, 50% 0%, 90% 100%)'
              }}></div>
            </div>
            
            {/* Ateş çukuru */}
            <div style={{
              position: 'absolute',
              width: '40%',
              height: '20%',
              bottom: '10%',
              left: '30%',
              backgroundColor: '#FF4500',
              borderRadius: '50%',
              boxShadow: '0 0 10px rgba(255, 69, 0, 0.7)',
              animation: 'flicker 1s infinite alternate'
            }}></div>
          </div>
        );
    }
    
    return (
      <div
        key={`structure-${x}-${y}`}
        style={{
          position: 'absolute',
          left: `calc(50% + ${isometric.isoX + viewOffset.x}px)`,
          top: `calc(50% + ${isometric.isoY + viewOffset.y}px)`,
          width: `${ISO_TILE_WIDTH}px`,
          height: `${ISO_TILE_HEIGHT}px`,
          transform: 'translate(-50%, -50%)',
          zIndex
        }}
      >
        <div
          style={{
            position: 'absolute',
            ...structureStyle
          }}
        >
          {structureInnerStyle && (
            <div
              style={{
                position: 'absolute',
                ...structureInnerStyle
              }}
            />
          )}
          
          {type === 'hut' && (
            <div
              style={{
                width: '120%',
                height: '40%',
                bottom: '60%',
                left: '-10%',
                backgroundColor: '#5E2605',
                clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)',
                position: 'absolute',
                zIndex: 1
              }}
            />
          )}
        </div>
      </div>
    );
  };

  // Kırmızı kareli grid - ekrana tam görünüm
  const renderGroundPlane = () => {
    // Burada grid düzlemi render etmiyoruz
    // Grid görünümü direkt izometrik karoların kendi stilinde
    return null;
  };
  
  // Çağların görsel temsili için kaydırıcı
  const renderAgeProgressBar = () => {
    const { ageProgress, periodProgress } = calculateProgress(
      sessionTime, 
      currentAgeIndex, 
      currentPeriodIndex
    );
    
    return (
      <div className="absolute top-2 right-2 w-48 bg-black/70 text-white p-2 rounded text-xs">
        <div className="font-semibold mb-1">
          {currentAge.name} - {currentPeriod.name}
        </div>
        
        {/* Dönem ilerleme çubuğu */}
        <div className="flex items-center mb-1.5">
          <div className="flex-1 h-2 bg-gray-800 rounded overflow-hidden">
            <div 
              className="h-full transition-all duration-500 ease-out"
              style={{ 
                width: `${periodProgress * 100}%`,
                backgroundColor: currentPeriod.color 
              }}
            ></div>
          </div>
          <div className="ml-2 whitespace-nowrap">
            {Math.floor(periodProgress * 100)}%
          </div>
        </div>
        
        {/* Çağ ilerleme çubuğu */}
        <div className="flex items-center">
          <div className="flex-1 h-2 bg-gray-800 rounded overflow-hidden">
            <div 
              className="h-full transition-all duration-500 ease-out"
              style={{ 
                width: `${ageProgress * 100}%`,
                backgroundColor: currentAge.color
              }}
            ></div>
          </div>
          <div className="ml-2 whitespace-nowrap">
            {Math.floor(ageProgress * 100)}%
          </div>
        </div>
      </div>
    );
  };

  return (
    <Card className="mt-4 border-none shadow-none overflow-hidden">
      <CardContent className="p-0">
        <div className="flex flex-col space-y-2">
          {/* Çağ ve Dönem Seçicisi */}
          <div className="flex items-center justify-between px-4 py-2">
            <Button 
              size="sm" 
              variant="outline"
              onClick={prevPeriod}
              disabled={currentAgeIndex === 0 && currentPeriodIndex === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-1" /> Önceki Dönem
            </Button>
            
            <div className="text-center">
              <h2 className="text-xl font-bold">{currentAge.name} - {currentPeriod.name}</h2>
              <p className="text-sm text-muted-foreground">
                Tamamlanan Süre: {Math.floor(sessionTime / 60)} dakika {sessionTime % 60} saniye
              </p>
            </div>
            
            <Button 
              size="sm" 
              variant="outline"
              onClick={nextPeriod}
              disabled={
                currentAgeIndex === AGES.length - 1 && 
                currentPeriodIndex === AGES[currentAgeIndex].periods.length - 1
              }
            >
              Sonraki Dönem <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
          
          {/* İzometrik Dünya Alanı */}
          <div
            ref={containerRef}
            className="relative rounded-lg overflow-hidden h-[min(calc(100vh-250px),600px)] cursor-grab"
            style={{
              backgroundColor: '#E25822' // Sadece kızıl toprak arka plan rengi
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {/* Zemin düzlemi - boşlukta asılı kalmış görünümünü engelle */}
            {renderGroundPlane()}
            
            {/* İzometrik Grid */}
            <div 
              className="absolute inset-0"
              style={{ 
                transform: isDragging ? 'scale(1.01)' : 'scale(1)',
                transition: 'transform 0.2s ease-out'
              }}
            >
              {/* Arazi karoları */}
              {terrainGrid.map(pixel => renderIsometricCube(pixel))}
              
              {/* İlkel yapılar */}
              {structures.map(structure => renderStructure(structure))}
              
              {/* Oturum tamamlandı göstergesi */}
              {isCompleted && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-black/30 backdrop-blur-sm p-4 rounded-md text-white text-xl font-bold animate-bounce">
                    Tamamlandı! 🎉
                  </div>
                </div>
              )}
            </div>
            
            {/* Bilgi kutusu - piksel üzerine gelindiğinde */}
            {hoveredPixel && (
              <div
                className="absolute bg-black/70 text-white p-2 rounded-md text-xs"
                style={{
                  left: '10px',
                  bottom: '10px',
                  zIndex: 9999
                }}
              >
                <div>Koordinat: ({hoveredPixel.x}, {hoveredPixel.y})</div>
                <div>Yükseklik: {hoveredPixel.height}</div>
                <div>
                  Tür: {
                    hoveredPixel.type === 'soil' ? 'Toprak' :
                    hoveredPixel.type === 'redSoil' ? 'Kızıl Toprak' :
                    hoveredPixel.type === 'rock' ? 'Kaya' :
                    hoveredPixel.type === 'cave' ? 'Mağara' :
                    hoveredPixel.type === 'water' ? 'Su' :
                    hoveredPixel.type === 'vegetation' ? 'Bitki Örtüsü' : 
                    hoveredPixel.type
                  }
                </div>
              </div>
            )}
            
            {/* Çağ ilerleme durumu */}
            {renderAgeProgressBar()}
            
            {/* Yardımcı bilgi */}
            <div className="absolute bottom-2 left-2 bg-black/50 text-white p-1 rounded text-xs">
              Sürükle: Haritada Gezin | {Math.floor(sessionTime / 3)} / 1296 piksel aktif
              {structures.length > 0 && ` | ${structures.length} yapı bulunuyor`}
            </div>
          </div>
        </div>
      </CardContent>
      
      {/* CSS Animasyonları */}
      <style>{`
        @keyframes flicker {
          0% { opacity: 0.7; }
          100% { opacity: 1; }
        }
        
        @keyframes waterShimmer {
          0% { opacity: 0.5; transform: translateY(0); }
          100% { opacity: 0.7; transform: translateY(1px); }
        }
      `}</style>
    </Card>
  );
};

export default FocusCityBuilder;
