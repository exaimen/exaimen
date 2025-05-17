import React, { useState, useEffect, useRef } from "react";

/**
 * "İnsanlığın Doğuşu" dönemini temsil eden izometrik test sayfası
 * İzometrik görünümle 600 interaktif piksel (24x25 grid) gösterir
 * Doğal unsurlar: tepeler, vadiler, şelaleler, mağaralar, kafatasları
 */
export default function SimpleTest() {
  // İzometrik görünüm için canva referansı
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Piksel takibi için state
  const [activePixels, setActivePixels] = useState(0);
  
  // Tile boyutları
  const TILE_WIDTH = 32;  // İzometrik tile genişliği
  const TILE_HEIGHT = 16; // İzometrik tile yüksekliği
  const GRID_WIDTH = 24;  // 24x25 = tam 600 piksel
  const GRID_HEIGHT = 25;
  
  // Renkler - Kızıl toprak dönemi renkleri
  const colors = {
    groundBase: "#E25822",    // Ana kızıl toprak rengi
    groundDark: "#B7410E",    // Koyu kızıl detaylar
    groundLight: "#F47443",   // Açık kızıl vurgular
    rockDark: "#8B4513",      // Koyu kaya rengi
    rockLight: "#A0522D",     // Açık kaya rengi
    water: "#4682B4",         // Su rengi
    waterDark: "#27506B",     // Koyu su rengi
    skullBone: "#D2B48C",     // Kafatası rengi
    skullDark: "#382218",     // Kafatası detayları
    cave: "#1C110C",          // Mağara rengi
    caveDark: "#000000"       // Mağara giriş detayları
  };
  
  // İzometrik koordinat dönüşümü
  const toIso = (x: number, y: number, z: number = 0) => {
    return {
      x: (x - y) * (TILE_WIDTH / 2),
      y: (x + y) * (TILE_HEIGHT / 2) - (z * 8) // z yüksekliği
    };
  };
  
  // Doğal özellikler - tepeler, vadiler, vb.
  const naturalFeatures = [
    // Dağlar - yüksek alanlar
    { x: 8, y: 7, type: 'mountain', height: 5, radius: 4 },
    { x: 20, y: 20, type: 'mountain', height: 6, radius: 5 },
    { x: 4, y: 18, type: 'mountain', height: 4, radius: 3 },
    
    // Vadiler - düşük alanlar
    { x: 12, y: 14, type: 'valley', depth: 3, radius: 3 },
    { x: 18, y: 8, type: 'valley', depth: 2, radius: 2 },
    
    // Şelale
    { x: 9, y: 9, type: 'mountain', height: 4, radius: 2 },
    { x: 10, y: 10, type: 'waterfall', height: 3, depth: 1, radius: 1 },
    { x: 11, y: 11, type: 'waterfall', height: 2, depth: 1, radius: 1 },
    { x: 12, y: 12, type: 'waterfall', height: 1, depth: 2, radius: 2 },
    
    // Mağaralar
    { x: 6, y: 15, type: 'cave', depth: 3, radius: 2 },
    { x: 16, y: 6, type: 'cave', depth: 2, radius: 1 },
    
    // Hayvan kafatasları
    { x: 5, y: 5, type: 'skull', height: 1, radius: 1 },
    { x: 15, y: 16, type: 'skull', height: 1, radius: 1 },
    { x: 19, y: 4, type: 'skull', height: 1, radius: 1 }
  ];
  
  // Canvası temizle ve izometrik görünümü çiz
  const renderIsoView = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Canvas'ı temizle
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Ana arkaplan - kızıl toprak
    ctx.fillStyle = colors.groundBase;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Temel grid çizgileri
    ctx.strokeStyle = colors.groundDark;
    ctx.lineWidth = 0.5;
    ctx.globalAlpha = 0.3;
    
    // Dikey grid çizgileri
    for (let i = 0; i <= GRID_WIDTH; i++) {
      ctx.beginPath();
      const start = toIso(i, 0);
      const end = toIso(i, GRID_HEIGHT);
      ctx.moveTo(start.x + canvas.width/2, start.y + 50);
      ctx.lineTo(end.x + canvas.width/2, end.y + 50);
      ctx.stroke();
    }
    
    // Yatay grid çizgileri
    for (let i = 0; i <= GRID_HEIGHT; i++) {
      ctx.beginPath();
      const start = toIso(0, i);
      const end = toIso(GRID_WIDTH, i);
      ctx.moveTo(start.x + canvas.width/2, start.y + 50);
      ctx.lineTo(end.x + canvas.width/2, end.y + 50);
      ctx.stroke();
    }
    
    ctx.globalAlpha = 1.0;
    
    // Arazi özelliklerini çiz
    const terrain: Array<{x: number, y: number, z: number, type: string}> = [];
    
    // Arazi grid noktalarını oluştur
    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (let x = 0; x < GRID_WIDTH; x++) {
        // Başlangıç yüksekliği
        let height = 0;
        let type = 'ground';
        
        // Her doğal özelliği kontrol et
        naturalFeatures.forEach(feature => {
          const distance = Math.sqrt(Math.pow(x - feature.x, 2) + Math.pow(y - feature.y, 2));
          
          // Dağlar
          if (feature.type === 'mountain' && distance < feature.radius) {
            const mountainHeight = feature.height * (1 - distance / feature.radius);
            if (mountainHeight > height) {
              height = mountainHeight;
              type = 'rock';
            }
          }
          
          // Vadiler
          if (feature.type === 'valley' && distance < feature.radius) {
            const valleyDepth = feature.depth * (1 - distance / feature.radius);
            if (valleyDepth > 0) {
              height = -valleyDepth;
              type = 'valley';
            }
          }
          
          // Şelaleler
          if (feature.type === 'waterfall' && distance < feature.radius) {
            if (distance < 0.5) {
              height = feature.height || 0;
              type = 'water';
            }
          }
          
          // Mağaralar
          if (feature.type === 'cave' && distance < feature.radius) {
            if (distance < 1) {
              height = -feature.depth;
              type = 'cave';
            }
          }
          
          // Kafatasları
          if (feature.type === 'skull' && distance < feature.radius) {
            if (distance < 0.5) {
              height = feature.height || 1;
              type = 'skull';
            }
          }
        });
        
        terrain.push({
          x, 
          y, 
          z: height, 
          type
        });
      }
    }
    
    // Render order için sırala
    terrain.sort((a, b) => (a.x + a.y) - (b.x + b.y));
    
    // Arazi piksellerini çiz
    let count = 0;
    terrain.forEach(tile => {
      const iso = toIso(tile.x, tile.y, tile.z);
      const active = count < 600; // 600 aktif piksel
      
      // Tile rengini ayarla
      let fillColor = colors.groundBase;
      let strokeColor = colors.groundDark;
      
      switch(tile.type) {
        case 'rock':
          fillColor = colors.rockLight;
          strokeColor = colors.rockDark;
          break;
        case 'water':
          fillColor = colors.water;
          strokeColor = colors.waterDark;
          break;
        case 'valley':
          fillColor = colors.groundDark;
          strokeColor = colors.groundDark;
          break;
        case 'cave':
          fillColor = colors.cave;
          strokeColor = colors.caveDark;
          break;
        case 'skull':
          fillColor = colors.skullBone;
          strokeColor = colors.skullDark;
          break;
        default:
          fillColor = colors.groundBase;
          strokeColor = active ? colors.groundLight : colors.groundDark;
      }
      
      // İzometrik kareler
      ctx.fillStyle = fillColor;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1;
      
      // İzometrik kareyi çiz
      ctx.beginPath();
      ctx.moveTo(iso.x + canvas.width/2, iso.y - (TILE_HEIGHT/2) + 50);
      ctx.lineTo(iso.x + (TILE_WIDTH/2) + canvas.width/2, iso.y + 50);
      ctx.lineTo(iso.x + canvas.width/2, iso.y + (TILE_HEIGHT/2) + 50);
      ctx.lineTo(iso.x - (TILE_WIDTH/2) + canvas.width/2, iso.y + 50);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      
      // Aktif pikselleri say
      if (active) count++;
    });
    
    // Aktif piksel sayısını güncelle
    setActivePixels(count);
    
    // Özel doğal unsurlar - kafatasları
    const drawSkull = (x: number, y: number, size: number) => {
      const centerX = x + canvas.width/2;
      const centerY = y + 50;
      
      // Kafatası ana kemiği
      ctx.fillStyle = colors.skullBone;
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, size * 1.5, size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = colors.skullDark;
      ctx.lineWidth = 1;
      ctx.stroke();
      
      // Göz çukurları
      ctx.fillStyle = colors.skullDark;
      ctx.beginPath();
      ctx.ellipse(centerX - size/2, centerY - size/4, size/4, size/5, 0, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.beginPath();
      ctx.ellipse(centerX + size/2, centerY - size/4, size/4, size/5, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Burun deliği
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, size/6, size/8, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Alt çene
      ctx.strokeStyle = colors.skullDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(centerX - size/2, centerY + size/3);
      ctx.quadraticCurveTo(centerX, centerY + size/1.5, centerX + size/2, centerY + size/3);
      ctx.stroke();
    };
    
    // Kafataslarını çiz
    drawSkull(toIso(5, 5).x, toIso(5, 5).y, 15);
    drawSkull(toIso(15, 16).x, toIso(15, 16).y, 18);
    drawSkull(toIso(19, 4).x, toIso(19, 4).y, 12);
  };
  
  // İlk render ve pencere boyutu değişikliğinde yeniden render
  useEffect(() => {
    renderIsoView();
    window.addEventListener('resize', renderIsoView);
    return () => window.removeEventListener('resize', renderIsoView);
  }, []);
  
  return (
    <div className="min-h-screen p-6 bg-slate-100">
      <h1 className="text-3xl font-bold mb-6">İzometrik Görünüm - İnsanlığın Doğuşu Dönemi</h1>
      
      <div className="p-4 rounded-lg shadow-lg bg-white overflow-hidden">
        <div className="w-full h-[600px] relative overflow-hidden bg-[#FFAA33]">
          {/* İzometrik canvas */}
          <canvas 
            ref={canvasRef} 
            width={800} 
            height={600} 
            className="w-full h-full"
          />
          
          {/* Bilgi göstergesi */}
          <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-4 py-2 rounded-lg">
            <div>Aktif Pikseller: {activePixels}/600</div>
            <div>Dönem: İnsanlığın Doğuşu</div>
          </div>
        </div>
      </div>
      
      <div className="mt-6 p-4 rounded-lg shadow-lg bg-white">
        <h2 className="text-xl font-bold mb-2">Doğal Unsurlar</h2>
        <ul className="list-disc ml-5 space-y-1">
          <li>Kızıl toprak arazi yüzeyi</li>
          <li>Kayalık tepeler ve dağ oluşumları</li>
          <li>Şelaleler ve su birikintileri</li>
          <li>Çöl vadileri ve çukurlar</li>
          <li>Mağaralar ve sığınaklar</li>
          <li>Hayvan kafatasları ve fosiller</li>
        </ul>
      </div>
    </div>
  );
}