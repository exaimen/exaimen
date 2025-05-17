import React, { useState, useEffect, useRef } from "react";

interface Props {
  sessionTime: number;
  isCompleted: boolean;
}

/**
 * İzometrik basit 600 piksel grid bileşeni
 * Kızıl toprak zemini ve basit doğal unsurlarla
 */
export default function IzometrikGrid({ sessionTime, isCompleted }: Props) {
  // Canvas referansı
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Grid boyutları - 24x25 = 600 piksel
  const GRID_WIDTH = 24;
  const GRID_HEIGHT = 25;
  
  // Piksel etkileşimi
  const [activePixelCount, setActivePixelCount] = useState(0);
  const [hoveredPixel, setHoveredPixel] = useState<{x: number, y: number} | null>(null);
  
  // Renk paleti - kızıl toprak
  const colors = {
    ground: "#B7410E",        // Ana kızıl-kahve toprak rengi
    groundLight: "#E25822",   // Açık kızıl toprak
    groundDark: "#8B4513",    // Koyu kahve toprak
    grid: "#9A3B0B",          // Grid çizgileri
    water: "#4682B4",         // Su rengi (şelale)
    rock: "#A0522D",          // Kaya/tepe rengi
    skull: "#D2B48C",         // Kafatası rengi
    hover: "#FFAA33"          // Hover efekti rengi
  };
  
  // İzometrik koordinat dönüşümü
  const toIso = (x: number, y: number, z: number = 0) => {
    return {
      x: (x - y) * 16 + 400,  // Canvas ortasına hizalamak için offset eklendi
      y: (x + y) * 8 - z * 5 + 150  // Z değeri yükseklik etkisi için
    };
  };
  
  // Doğal özellikler - sadece kenarlarda olacak şekilde
  const naturalFeatures = [
    // Tepeler - kenarlarda olacak şekilde
    { x: 1, y: 2, type: 'mountain', height: 4 },
    { x: 22, y: 1, type: 'mountain', height: 5 },
    { x: 3, y: 23, type: 'mountain', height: 3 },
    { x: 21, y: 22, type: 'mountain', height: 6 },
    
    // Şelaleler - kenarlarda olacak şekilde  
    { x: 2, y: 4, type: 'waterfall', height: 2 },
    { x: 20, y: 3, type: 'waterfall', height: 3 },
    
    // Kafatasları - rastgele dağıtılmış
    { x: 5, y: 2, type: 'skull', height: 1 },
    { x: 18, y: 5, type: 'skull', height: 1 },
    { x: 8, y: 20, type: 'skull', height: 1 },
  ];
  
  // Fare koordinatlarını piksel koordinatlarına dönüştür
  const pixelFromMouseCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    
    // İzometrik dönüşüm tersine çevrilerek piksel bulunur
    // İzometrik dönüşümü tersine çevirmek karmaşıktır, bu yüzden her pikseli kontrol ediyoruz
    
    // Tüm pikselleri z-sıralamaya göre tersten kontrol et (üsttekiler önce)
    // Bu, farenin üzerindeki en üstteki pikseli seçmemizi sağlar
    let allPixels = [];
    
    // Tüm pikselleri oluştur ve depola
    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (let x = 0; x < GRID_WIDTH; x++) {
        allPixels.push({ x, y });
      }
    }
    
    // Z-sıralamaya göre ters sırala (üsttekiler önce)
    allPixels.sort((a, b) => (b.x + b.y) - (a.x + a.y));
    
    // Üstten başlayarak kontrol et
    for (const pixel of allPixels) {
      const iso = toIso(pixel.x, pixel.y);
      
      // Piksel köşelerini hesapla (basitleştirilmiş dörtgen)
      const corners = [
        { x: iso.x, y: iso.y - 8 },              // Üst
        { x: iso.x + 16, y: iso.y + 8 },         // Sağ
        { x: iso.x, y: iso.y + 16 },             // Alt
        { x: iso.x - 16, y: iso.y + 8 }          // Sol
      ];
      
      // Nokta dörtgen içinde mi kontrolü (ray-casting)
      if (isPointInPolygon(x, y, corners)) {
        return { x: pixel.x, y: pixel.y };
      }
    }
    
    return null;
  };
  
  // Bir noktanın poligon içinde olup olmadığını kontrol et
  const isPointInPolygon = (x: number, y: number, corners: {x: number, y: number}[]) => {
    let inside = false;
    for (let i = 0, j = corners.length - 1; i < corners.length; j = i++) {
      const intersect = ((corners[i].y > y) !== (corners[j].y > y))
          && (x < (corners[j].x - corners[i].x) * (y - corners[i].y) / (corners[j].y - corners[i].y) + corners[i].x);
      if (intersect) inside = !inside;
    }
    return inside;
  };

  // Fare hareketi dinleyicisi  
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pixel = pixelFromMouseCoords(e.clientX, e.clientY);
    setHoveredPixel(pixel);
  };
  
  // Fare çıkış dinleyicisi
  const handleMouseLeave = () => {
    setHoveredPixel(null);
  };
  
  // İzometrik grid çizimi
  const renderGrid = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Canvas temizleme
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Arkaplan - toprak rengi
    ctx.fillStyle = colors.ground;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Aktif piksel sayısı - seans süresine göre
    const maxActivePixels = GRID_WIDTH * GRID_HEIGHT; // 600 piksel
    // Her 6 saniye için 1 piksel aktifleşir (10 dakikalık seans = 600 piksel)
    const activePixels = Math.min(maxActivePixels, Math.floor(sessionTime / 6));
    setActivePixelCount(activePixels);
    
    // Z-sıralama için tüm pikselleri depolama
    const allPixels = [];
    
    // Tüm pikselleri oluştur
    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (let x = 0; x < GRID_WIDTH; x++) {
        // Piksel indeksi
        const index = y * GRID_WIDTH + x;
        // Aktif mi?
        const isActive = index < activePixels;
        
        // Piksel özelliklerini belirle
        let pixelType = 'ground';
        let height = 0;
        
        // Doğal unsurları kontrol et
        for (const feature of naturalFeatures) {
          // Piksel doğal unsur üzerinde mi?
          if (x === feature.x && y === feature.y) {
            pixelType = feature.type;
            height = feature.height;
            break;
          }
          
          // Yakında mı? (dağ/tepe eteği efekti)
          const distance = Math.sqrt(Math.pow(x - feature.x, 2) + Math.pow(y - feature.y, 2));
          if (distance <= 1 && feature.type === 'mountain') {
            pixelType = 'mountainEdge';
            height = Math.floor(feature.height / 2);
          }
          else if (distance <= 1 && feature.type === 'waterfall') {
            pixelType = 'water';
            height = 0;
          }
        }
        
        // Hover efekti
        const isHovered = hoveredPixel && hoveredPixel.x === x && hoveredPixel.y === y;
        
        // Pikseli depola
        allPixels.push({
          x, y, index, height, 
          type: pixelType,
          active: isActive,
          hovered: isHovered
        });
      }
    }
    
    // Z-sıralama (uzak pikseller önce çizilir)
    allPixels.sort((a, b) => (a.x + a.y) - (b.x + b.y));
    
    // Pikselleri çiz
    allPixels.forEach(pixel => {
      // İzometrik pozisyon
      const iso = toIso(pixel.x, pixel.y, pixel.height);
      
      // Renk belirleme
      let fillColor = pixel.active ? colors.groundLight : colors.ground;
      let strokeColor = colors.grid;
      
      // Piksel tipine göre renk
      switch(pixel.type) {
        case 'mountain':
          fillColor = colors.rock;
          strokeColor = colors.groundDark;
          break;
        case 'mountainEdge':
          fillColor = colors.rock;
          strokeColor = colors.ground;
          break;
        case 'waterfall':
          fillColor = colors.water;
          strokeColor = colors.groundLight;
          break;
        case 'water':
          fillColor = colors.water;
          strokeColor = colors.groundLight;
          break;
        case 'skull':
          fillColor = colors.skull;
          strokeColor = colors.groundDark;
          break;
      }
      
      // Hover efekti
      if (pixel.hovered) {
        fillColor = colors.hover;
      }
      
      // Gölge efekti (yüksekliğe göre)
      if (pixel.height > 0) {
        // Yan yüzey - sağ
        ctx.beginPath();
        ctx.moveTo(iso.x, iso.y);
        ctx.lineTo(iso.x + 16, iso.y + 8);
        ctx.lineTo(iso.x + 16, iso.y + 8 + pixel.height * 5);
        ctx.lineTo(iso.x, iso.y + pixel.height * 5);
        ctx.closePath();
        ctx.fillStyle = colors.groundDark; // Yan yüz koyu
        ctx.fill();
        
        // Yan yüzey - sol
        ctx.beginPath();
        ctx.moveTo(iso.x, iso.y);
        ctx.lineTo(iso.x - 16, iso.y + 8);
        ctx.lineTo(iso.x - 16, iso.y + 8 + pixel.height * 5);
        ctx.lineTo(iso.x, iso.y + pixel.height * 5);
        ctx.closePath();
        ctx.fillStyle = colors.groundDark; // Yan yüz koyu
        ctx.fill();
      }
      
      // Üst yüzey
      ctx.beginPath();
      ctx.moveTo(iso.x, iso.y);
      ctx.lineTo(iso.x + 16, iso.y + 8);
      ctx.lineTo(iso.x, iso.y + 16);
      ctx.lineTo(iso.x - 16, iso.y + 8);
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 0.5;
      ctx.fill();
      ctx.stroke();
      
      // Kafatası çizimi
      if (pixel.type === 'skull') {
        const skullX = iso.x;
        const skullY = iso.y;
        
        // Kafatası ana kısmı
        ctx.beginPath();
        ctx.arc(skullX, skullY, 5, 0, Math.PI * 2);
        ctx.fillStyle = colors.skull;
        ctx.fill();
        
        // Göz çukurları
        ctx.beginPath();
        ctx.arc(skullX - 2, skullY - 1, 1, 0, Math.PI * 2);
        ctx.arc(skullX + 2, skullY - 1, 1, 0, Math.PI * 2);
        ctx.fillStyle = colors.groundDark;
        ctx.fill();
        
        // Burun ve ağız çizgisi
        ctx.beginPath();
        ctx.arc(skullX, skullY + 1, 0.5, 0, Math.PI * 2);
        ctx.moveTo(skullX - 2, skullY + 3);
        ctx.lineTo(skullX + 2, skullY + 3);
        ctx.strokeStyle = colors.groundDark;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
      
      // Şelale efekti
      if (pixel.type === 'waterfall') {
        // Akan su damlaları
        for (let i = 0; i < 3; i++) {
          const offsetY = (Date.now() / 200 + i * 5) % 15;
          ctx.beginPath();
          ctx.arc(iso.x, iso.y + offsetY, 1, 0, Math.PI * 2);
          ctx.fillStyle = '#A5D8FF';
          ctx.fill();
        }
      }
    });
    
    // Bilgi metni
    ctx.fillStyle = 'white';
    ctx.font = '12px Arial';
    ctx.fillText(`Aktif Pikseller: ${activePixelCount}/600`, 10, 20);
    ctx.fillText(`Dönem: İnsanlığın Doğuşu`, 10, 40);
  };
  
  // Animasyon döngüsü
  useEffect(() => {
    let animationFrame: number;
    
    const animate = () => {
      renderGrid();
      animationFrame = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      // Temizleme
      cancelAnimationFrame(animationFrame);
    };
  }, [sessionTime, hoveredPixel]);
  
  return (
    <div className="w-full min-h-[600px] p-4 rounded-lg">
      <canvas 
        ref={canvasRef}
        width={800}
        height={600}
        className="w-full h-full border border-amber-900 rounded-lg shadow-lg"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />
    </div>
  );
}