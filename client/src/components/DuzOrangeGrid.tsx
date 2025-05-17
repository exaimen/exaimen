import React, { useState, useEffect, useRef } from 'react';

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

  // Silme onayı için seçilen yapı
  const [deletingBuilding, setDeletingBuilding] = useState<{row: number, col: number, type: string} | null>(null);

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
              
              ctx.fillStyle = Math.random() > 0.5 ? '#ffaa22' : '#ffcc44';
              ctx.beginPath();
              ctx.arc(particleX, particleY, particleSize, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
    }
    
    // Grid çizgileri
    for (let row = 0; row < gridHeight; row++) {
      for (let col = 0; col < gridWidth; col++) {
        const { centerX, centerY } = getIsoPosition(row, col);
        
        // Hücre doldurma - zemin
        ctx.fillStyle = baseColor; // Ana renk
        
        // İzometrik şekil (kare) çiz
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - cellSize/4);
        ctx.lineTo(centerX + cellSize/2, centerY);
        ctx.lineTo(centerX, centerY + cellSize/4);
        ctx.lineTo(centerX - cellSize/2, centerY);
        ctx.closePath();
        ctx.fill();
        
        // Zemin ışık efekti - hafif tonal farklılıklar
        const lightEffect = (Math.sin(row * 0.7) + Math.cos(col * 0.7)) * 0.1 + 0.9; // 0.8 - 1.0 arası değer
        ctx.fillStyle = `rgba(255, 255, 255, ${lightEffect * 0.1})`; // Hafif beyaz ışık
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - cellSize/4);
        ctx.lineTo(centerX + cellSize/2, centerY);
        ctx.lineTo(centerX, centerY + cellSize/4);
        ctx.closePath();
        ctx.fill();
        
        // Grid çizgisi - kenarlar
        ctx.strokeStyle = gridLineColor;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - cellSize/4);
        ctx.lineTo(centerX + cellSize/2, centerY);
        ctx.lineTo(centerX, centerY + cellSize/4);
        ctx.lineTo(centerX - cellSize/2, centerY);
        ctx.closePath();
        ctx.stroke();
        
        // Koordinat gösterimi - Debug için
        // ctx.fillStyle = 'white';
        // ctx.font = '9px Arial';
        // ctx.textAlign = 'center';
        // ctx.fillText(`${row},${col}`, centerX, centerY);
        
        // Eğer geçerli hücre vurgulanmışsa
        if (hoveredCell && hoveredCell.row === row && hoveredCell.col === col) {
          const isDevelopable = activeBuildings.findIndex(
            b => b.row === row && b.col === col
          ) === -1;
          
          // Eğer yapı tipi seçiliyse ve geliştirilebilir hücre ise
          if (selectedBuildingType && isDevelopable) {
            // Yapı yerleştirme vurgusu - daha parlak
            ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
            ctx.beginPath();
            ctx.moveTo(centerX, centerY - cellSize/4);
            ctx.lineTo(centerX + cellSize/2, centerY);
            ctx.lineTo(centerX, centerY + cellSize/4);
            ctx.lineTo(centerX - cellSize/2, centerY);
            ctx.closePath();
            ctx.fill();
            
            // Yerleştirme simgesi
            ctx.fillStyle = 'rgba(255, 255, 0, 0.7)';
            ctx.beginPath();
            ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
            ctx.fill();
            
            // Seçilen yapı tipini göster
            const buildingType = buildingTypes.find(b => b.id === selectedBuildingType);
            if (buildingType) {
              // Yapı ön izlemesi
              drawIsometric3DBuilding(ctx, centerX, centerY, buildingType.modelId, 1.0);
              
              // Bilgi göster
              drawBuildingInfo(ctx, centerX, centerY, buildingType, 1.0);
            }
          } else {
            // Standart vurgulama
            ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.beginPath();
            ctx.moveTo(centerX, centerY - cellSize/4);
            ctx.lineTo(centerX + cellSize/2, centerY);
            ctx.lineTo(centerX, centerY + cellSize/4);
            ctx.lineTo(centerX - cellSize/2, centerY);
            ctx.closePath();
            ctx.fill();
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
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillText(`Seçilen: ${building.name} (${building.cost} Coin)`, 10, 60);
      }
    }
    
    // Bina bilgisi göster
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
    
    // Yapı temelini çiz
    const drawBase = () => {
      // İzometrik taban
      ctx.fillStyle = isVIP ? '#f0c040' : '#e2945b';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + cellSize/2, y + cellSize/4);
      ctx.lineTo(x, y + cellSize/2);
      ctx.lineTo(x - cellSize/2, y + cellSize/4);
      ctx.closePath();
      ctx.fill();
      
      // Taban kontur
      ctx.strokeStyle = isVIP ? '#d0a030' : '#c87941';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };
    
    // Yapı modeline göre çizim
    const drawModelById = () => {
      switch(modelId) {
        case 1: // Mağara modeli - basit taş şekli
          {
            // Tamamlanma durumuna göre yükseklik
            const height = cellSize/2 * progress;
            
            // Taş yapı - kahverengi
            ctx.fillStyle = isCompleted ? '#8B7355' : '#6b5439';
            
            // İzometrik 3D taş kaya kütlesi
            ctx.beginPath();
            ctx.moveTo(x, y - height/2);
            ctx.lineTo(x + cellSize/3, y + cellSize/6 - height/3);
            ctx.lineTo(x, y + cellSize/3 - height/4);
            ctx.lineTo(x - cellSize/3, y + cellSize/6 - height/3);
            ctx.closePath();
            ctx.fill();
            
            // Kaya detayı - çatlak/yarık efekti
            ctx.strokeStyle = '#554433';
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            
            // Gelişigüzel çizgiler ile doku
            ctx.moveTo(x - cellSize/6, y);
            ctx.lineTo(x + cellSize/10, y - cellSize/10);
            ctx.moveTo(x, y + cellSize/5);
            ctx.lineTo(x - cellSize/8, y);
            
            ctx.stroke();
            
            // Giriş - mağara ağzı
            ctx.fillStyle = '#332211';
            ctx.beginPath();
            ctx.ellipse(x, y + cellSize/10, cellSize/7 * progress, cellSize/10 * progress, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Işık yansıması
            if (isCompleted) {
              ctx.fillStyle = '#998866';
              ctx.beginPath();
              ctx.moveTo(x + cellSize/4, y - cellSize/10);
              ctx.lineTo(x + cellSize/3, y - cellSize/20);
              ctx.lineTo(x + cellSize/4, y);
              ctx.closePath();
              ctx.fill();
            }
          }
          break;
        
        case 2: // Kamp ateşi - küçük ateş efekti
          {
            // Ateşin etrafındaki taş halkası
            ctx.fillStyle = '#777777';
            ctx.beginPath();
            ctx.ellipse(x, y + cellSize/10, cellSize/4 * progress, cellSize/8 * progress, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Ateş için zemin
            ctx.fillStyle = '#3d1d00';
            ctx.beginPath();
            ctx.ellipse(x, y + cellSize/10, cellSize/6 * progress, cellSize/10 * progress, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Eğer tamamlanmışsa ateş yak
            if (progress > 0.5) {
              // Odunlar - çapraz şekilde
              ctx.fillStyle = '#5e3200';
              ctx.beginPath();
              ctx.moveTo(x - cellSize/8, y + cellSize/25);
              ctx.lineTo(x + cellSize/8, y + cellSize/8);
              ctx.lineTo(x + cellSize/10, y + cellSize/10);
              ctx.lineTo(x - cellSize/10, y - cellSize/50);
              ctx.closePath();
              ctx.fill();
              
              ctx.beginPath();
              ctx.moveTo(x + cellSize/8, y + cellSize/25);
              ctx.lineTo(x - cellSize/8, y + cellSize/8);
              ctx.lineTo(x - cellSize/10, y + cellSize/10);
              ctx.lineTo(x + cellSize/10, y - cellSize/50);
              ctx.closePath();
              ctx.fill();
              
              // Ateş alevi - canlı ve parlak
              if (isCompleted) {
                // Ana alev
                ctx.fillStyle = '#ff6600';
                ctx.beginPath();
                ctx.moveTo(x, y - cellSize/5 * progress);
                ctx.quadraticCurveTo(x + cellSize/10, y - cellSize/10, x + cellSize/15, y + cellSize/25);
                ctx.quadraticCurveTo(x, y + cellSize/12, x - cellSize/15, y + cellSize/25);
                ctx.quadraticCurveTo(x - cellSize/10, y - cellSize/10, x, y - cellSize/5 * progress);
                ctx.closePath();
                ctx.fill();
                
                // Parlak iç kısım
                ctx.fillStyle = '#ffcc00';
                ctx.beginPath();
                ctx.moveTo(x, y - cellSize/7 * progress);
                ctx.quadraticCurveTo(x + cellSize/15, y - cellSize/25, x + cellSize/25, y + cellSize/50);
                ctx.quadraticCurveTo(x, y + cellSize/25, x - cellSize/25, y + cellSize/50);
                ctx.quadraticCurveTo(x - cellSize/15, y - cellSize/25, x, y - cellSize/7 * progress);
                ctx.closePath();
                ctx.fill();
              }
            }
          }
          break;
        
        case 3: // Mağara sanatı - resimli duvar
          {
            // Kaya duvarı
            ctx.fillStyle = '#a89078';
            ctx.beginPath();
            ctx.moveTo(x, y - cellSize/3 * progress);
            ctx.lineTo(x + cellSize/3, y);
            ctx.lineTo(x, y + cellSize/3);
            ctx.lineTo(x - cellSize/3, y);
            ctx.closePath();
            ctx.fill();
            
            // Duvar kontur
            ctx.strokeStyle = '#7a685a';
            ctx.lineWidth = 1;
            ctx.stroke();
            
            // Tamamlanmışsa, mağara resimleri ekle
            if (progress > 0.7) {
              // Avcı figürü silueti
              ctx.fillStyle = '#5c3a21';
              
              // Avcı figürü
              ctx.beginPath();
              ctx.moveTo(x - cellSize/8, y + cellSize/10);
              ctx.lineTo(x - cellSize/10, y);
              ctx.lineTo(x - cellSize/25, y + cellSize/10);
              ctx.lineTo(x - cellSize/8, y + cellSize/10);
              ctx.closePath();
              ctx.fill();
              
              // Avcı'nın mızrağı
              ctx.beginPath();
              ctx.moveTo(x - cellSize/10, y);
              ctx.lineTo(x + cellSize/8, y - cellSize/8);
              ctx.lineTo(x + cellSize/8 + cellSize/50, y - cellSize/8 + cellSize/50);
              ctx.lineTo(x - cellSize/10 + cellSize/50, y + cellSize/50);
              ctx.closePath();
              ctx.fill();
              
              // Hayvan figürü (basit bizon)
              ctx.beginPath();
              ctx.moveTo(x + cellSize/10, y + cellSize/12);
              ctx.lineTo(x + cellSize/5, y + cellSize/25);
              ctx.lineTo(x + cellSize/5 + cellSize/30, y + cellSize/25 + cellSize/50);
              ctx.lineTo(x + cellSize/6, y + cellSize/12 + cellSize/50);
              ctx.lineTo(x + cellSize/10, y + cellSize/12);
              ctx.closePath();
              ctx.fill();
            }
          }
          break;
          
        default:
          // Varsayılan bir yapı şekli
          ctx.fillStyle = isVIP ? '#f0c040' : '#e2945b';
          ctx.beginPath();
          ctx.moveTo(x, y - cellSize/5 * progress);
          ctx.lineTo(x + cellSize/3, y);
          ctx.lineTo(x, y + cellSize/5);
          ctx.lineTo(x - cellSize/3, y);
          ctx.closePath();
          ctx.fill();
      }
    };
    
    // Çizim sırası
    drawShadow();
    drawBase();
    drawModelById();
    
    // Eğer bitirilmemişse, inşaat işareti ekle
    if (!isCompleted && progress >= 0.5) {
      // İskelet/inşaat iskelesi görünümü
      ctx.strokeStyle = '#b38867';
      ctx.lineWidth = 1;
      
      // İskele
      ctx.beginPath();
      ctx.moveTo(x - cellSize/4, y - cellSize/10);
      ctx.lineTo(x - cellSize/4, y - cellSize/3 * progress);
      ctx.moveTo(x + cellSize/4, y - cellSize/10);
      ctx.lineTo(x + cellSize/4, y - cellSize/3 * progress);
      ctx.stroke();
      
      // Üst çapraz destek
      ctx.beginPath();
      ctx.moveTo(x - cellSize/4, y - cellSize/3 * progress);
      ctx.lineTo(x + cellSize/4, y - cellSize/3 * progress);
      ctx.stroke();
    }
  };
  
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
  
  // Mouse hareketlerini algılama - TAM HASSAS TESPIT
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    // Gerçek zamanlı tam ve doğru tespit
    const cell = getCellFromPosition(e.clientX, e.clientY);
    setHoveredCell(cell);
    
    // Fare bir yapının üzerinde mi
    if (cell) {
      const building = activeBuildings.find(b => b.row === cell.row && b.col === cell.col);
      if (building) {
        setHoveredBuilding(building);
      } else {
        setHoveredBuilding(null);
      }
    } else {
      setHoveredBuilding(null);
    }
  };
  
  const handleMouseLeave = () => {
    setHoveredCell(null);
    setHoveredBuilding(null);
  };
  
  // Canvas'a tıklama olayı
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    // Tıklanan hücreyi bul
    const cell = getCellFromPosition(e.clientX, e.clientY);
    if (!cell) return;
    
    // Başka bir yapının üzerindeyken silme butonu alanına mı tıklandı
    if (hoveredBuilding && !selectedBuildingType) {
      const { centerX, centerY } = (() => {
        const canvas = canvasRef.current;
        if (!canvas) return { centerX: 0, centerY: 0 };
        
        // İzometrik pozisyon hesaplama
        const centerX = canvas.width / 2 + (hoveredBuilding.col - hoveredBuilding.row) * cellSize / 2.1;
        const centerY = canvas.height / 2 - 120 + (hoveredBuilding.col + hoveredBuilding.row) * cellSize / 4.2;
        return { centerX, centerY };
      })();
      
      // Silme butonunun pozisyonu
      const deleteButtonX = centerX + cellSize/2;
      const deleteButtonY = centerY - cellSize/3;
      const deleteButtonRadius = 8;
      
      // Tıklama silme butonunun içinde mi?
      const clickX = e.clientX - canvasRef.current!.getBoundingClientRect().left;
      const clickY = e.clientY - canvasRef.current!.getBoundingClientRect().top;
      const distance = Math.sqrt(Math.pow(clickX - deleteButtonX, 2) + Math.pow(clickY - deleteButtonY, 2));
      
      if (distance <= deleteButtonRadius) {
        // Silme onayı iste
        setDeletingBuilding(hoveredBuilding);
        return;
      }
    }
    
    // Seçili bir yapı tipi varsa ve geçerli bir hücreye tıklandıysa
    if (selectedBuildingType) {
      // Geçerli hücre uygunluğunu kontrol et
      const existingBuilding = activeBuildings.find(b => b.row === cell.row && b.col === cell.col);
      if (!existingBuilding) {
        // Yapı tipi bilgisini al
        const buildingType = buildingTypes.find(b => b.id === selectedBuildingType);
        if (buildingType) {
          // Bina inşası için para yeterli mi?
          if (money >= buildingType.cost) {
            // Yapıyı yerleştir
            onSelectBuilding(cell.row, cell.col, selectedBuildingType);
            setMoney(money - buildingType.cost);
            setCurrentXP(currentXP + buildingType.buildBonus);
            
            // Sabit bir sıra yerine daha rastgele bir XP - bina bonus sistemi oluştur
            const xpToCheck = currentXP + buildingType.buildBonus;
            checkForProgress(xpToCheck);
            
            // Yapı yerleştirildikten sonra seçim iptali - tek seferlik kullanım
            setSelectedBuildingType(null);
          } else {
            alert('Yeterli paranız yok! Yapı maliyeti: ' + buildingType.cost);
          }
        }
      }
    }
  };
  
  // Bir yapı satın alma
  const purchaseBuilding = (buildingId: string) => {
    const buildingType = buildingTypes.find(b => b.id === buildingId);
    if (!buildingType) return;
    
    // XP/yaş kontrolü
    if (buildingType.unlockXP > currentXP) {
      alert(`Bu yapıyı açmak için ${buildingType.unlockXP} XP'ye ulaşmanız gerekiyor. Şu anki XP: ${currentXP}`);
      return;
    }
    
    // Yeterli para kontrolü
    if (money < buildingType.cost) {
      alert(`Bu yapıyı inşa etmek için ${buildingType.cost} para biriminiz olmalı. Şu anki para: ${money}`);
      return;
    }
    
    // Eğer bu yapı zaten seçiliyse, seçimi iptal et
    if (selectedBuildingType === buildingId) {
      setSelectedBuildingType(null);
    } else {
      // Bu yapıyı seç
      setSelectedBuildingType(buildingId);
    }
  };
  
  // XP'ye göre ilerleme kontrolü
  const checkForProgress = (xp: number) => {
    // Önceki çağ ve dönem kaydı
    const prevAge = currentAge;
    const prevPeriod = currentPeriod;
    
    // Sonraki çağı kontrol et
    if (nextAgeAvailable && xp >= ages[currentAge + 1].unlockXP) {
      // Yeni çağ açıldı
      setCurrentAge(currentAge + 1);
      setCurrentPeriod(0);
      alert(`Tebrikler! Yeni bir çağ açıldı: ${ages[currentAge + 1].name} - ${ages[currentAge + 1].subtitle}`);
    } 
    // Aynı çağda sonraki dönemi kontrol et
    else if (nextPeriodAvailable && xp >= currentAgeInfo.periods[currentPeriod + 1].unlockXP) {
      // Yeni dönem açıldı
      setCurrentPeriod(currentPeriod + 1);
      alert(`Tebrikler! Yeni bir dönem açıldı: ${currentAgeInfo.periods[currentPeriod + 1].name}`);
    }
  };
  
  // Yapı silmek
  const deleteBuilding = () => {
    if (!deletingBuilding) return;
    
    // Yapıyı sil
    const updatedBuildings = activeBuildings.filter(
      b => b.row !== deletingBuilding.row || b.col !== deletingBuilding.col
    );
    
    setActiveBuildings(updatedBuildings);
    setDeletingBuilding(null);
    
    // Silinen yapı için para iadesi yok - kullanıcıları daha stratejik düşünmeye teşvik eder
  };
  
  // Yapı silmeyi iptal et
  const cancelDeleteBuilding = () => {
    setDeletingBuilding(null);
  };
  
  // Her kare (60 FPS) grid'i yeniden çiz
  useEffect(() => {
    // Canvas'ı güncel tut
    const render = () => {
      drawGrid();
      requestAnimationFrame(render);
    };
    
    // Render döngüsünü başlat
    requestAnimationFrame(render);
    
    // Component kaldırıldığında temizle
    return () => {
      cancelAnimationFrame(0); // Gelecek render'ı iptal et
    };
  }, [
    hoveredCell, hoveredBuilding, activeBuildings, 
    selectedBuildingType, buildingInProgress, selectedBuildings
  ]);
  
  // Fokus tamamlandığında ödül
  useEffect(() => {
    // Eğer odaklanma süresi dolmuşsa
    if (isCompleted && sessionTime > 0) {
      // Odaklanma süresi hesapla (saat olarak)
      const hoursPassed = Math.floor(sessionTime / 3600);
      
      if (hoursPassed > 0) {
        // Geçirilen her saat için büyük ödül
        const coinReward = hoursPassed * 500;
        const xpReward = hoursPassed * 200;
        
        // Kaynakları güncelle
        setMoney(money + coinReward);
        setCurrentXP(currentXP + xpReward);
        
        // İlerleme kontrolü
        checkForProgress(currentXP + xpReward);
        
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
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                onClick={cancelDeleteBuilding}
              >
                İptal
              </button>
              <button 
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                onClick={deleteBuilding}
              >
                Yapıyı Kaldır
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Durum çubuğu */}
      <div className="bg-amber-900 text-white px-4 py-2 rounded-t-lg flex justify-between items-center text-sm">
        <div>
          XP: <span className="text-yellow-300">{currentXP}</span>
        </div>
        
        <div>
          Dönem: <span className="text-yellow-300">{currentAgeInfo.name} - {currentPeriodInfo.name}</span>
          {nextPeriodAvailable && (
            <span className="text-xs ml-2 text-amber-300">
              Sonraki: {currentAgeInfo.periods[currentPeriod + 1].name}
              <span className="bg-amber-800 text-amber-300 text-xs px-1 rounded ml-1">
                {currentAgeInfo.periods[currentPeriod + 1].unlockXP} XP
              </span>
            </span>
          )}
          {!nextPeriodAvailable && nextAgeAvailable && (
            <span className="text-xs ml-2 text-amber-300">
              Sonraki Çağ: {ages[currentAge + 1].name}
              <span className="bg-amber-800 text-amber-300 text-xs px-1 rounded ml-1">
                {ages[currentAge + 1].unlockXP} XP
              </span>
            </span>
          )}
        </div>
        
        <div>
          Para: <span className="text-yellow-300">{money}</span>
        </div>
      </div>
      
      {/* Ana içerik */}
      <div className="flex">
        {/* Sol kolon - yapı seçimi */}
        <div className="w-[240px] bg-gradient-to-b from-amber-50 to-amber-100 border-r border-amber-900/20 p-3 space-y-3 overflow-y-auto max-h-[500px]">
          {/* VIP/Normal geçişi */}
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-amber-900">Yapılar</h3>
            <button 
              onClick={() => setShowVIP(!showVIP)}
              className="text-xs px-2 py-1 bg-amber-100 text-amber-800 rounded"
            >
              {showVIP ? "Normal Yapılar" : "VIP Yapılar"}
            </button>
          </div>
        
          {/* Yapı listesi - yatay scrollable */}
          <div className="flex overflow-x-auto pb-2 space-x-2">
            {buildingTypes
              .filter(building => building.isVIP === showVIP)
              .filter(building => building.availableAge === currentAge)
              .map(building => (
                <div 
                  key={building.id}
                  onClick={() => purchaseBuilding(building.id)}
                  className={`p-2 rounded border shrink-0 w-[90px] relative group ${money < building.cost ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-amber-50'} ${selectedBuildingType === building.id ? 'bg-amber-100 border-amber-500' : 'bg-gray-50 border-gray-200'}`}
                >
                  {/* VIP işareti */}
                  {building.isVIP && (
                    <div className="absolute -top-2 -right-2 bg-purple-500 text-white text-xs px-1 rounded-full">
                      VIP
                    </div>
                  )}
                  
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
                        <div className="w-8 h-6 bg-stone-600 border-stone-700 border transform perspective-500 rotateX-25 rounded-md relative">
                          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-2 bg-black rounded-full"></div>
                        </div>
                      )}
                      
                      {building.modelId === 2 && (
                        <div className="w-6 h-6 flex items-center justify-center relative">
                          <div className="w-4 h-4 bg-orange-600 border-orange-700 border rounded-full absolute"></div>
                          <div className="w-2 h-2 bg-yellow-400 border-yellow-500 border rounded-full absolute animate-pulse"></div>
                        </div>
                      )}
                      
                      {building.modelId === 3 && (
                        <div className="w-8 h-7 bg-stone-400 border-stone-500 border transform perspective-500 rotateX-15 rounded-sm relative">
                          <div className="absolute top-1 left-1 w-2 h-3 bg-stone-700"></div>
                          <div className="absolute top-2 right-2 w-1 h-1 bg-stone-700 rounded-full"></div>
                        </div>
                      )}
                      
                      {building.modelId === 4 && (
                        <div className="w-10 h-6 bg-green-800 border-green-900 border-b-2 relative">
                          <div className="absolute -top-1 -right-1 w-4 h-0 border-t-8 border-l-2 border-r-2 border-transparent border-t-amber-900"></div>
                        </div>
                      )}
                      
                      {building.modelId === 5 && (
                        <div className="w-6 h-6 bg-transparent relative">
                          <div className="w-0 h-0 border-l-[20px] border-r-[20px] border-b-[20px] border-l-transparent border-r-transparent border-b-amber-800"></div>
                          <div className="absolute bottom-0 left-0 right-0 h-3 bg-amber-700"></div>
                        </div>
                      )}
                      
                      {building.modelId === 6 && (
                        <div className="flex space-x-1">
                          <div className="w-3 h-4 bg-amber-700 border-amber-800 border-b-2"></div>
                          <div className="w-3 h-5 bg-amber-700 border-amber-800 border-b-2"></div>
                          <div className="w-3 h-3 bg-amber-700 border-amber-800 border-b-2"></div>
                        </div>
                      )}
                      
                      {building.modelId === 7 && (
                        <div className="w-10 h-6 bg-green-700 border-amber-800 border-b rounded-sm relative">
                          <div className="grid grid-cols-3 gap-1 p-1">
                            <div className="w-1 h-2 bg-green-500"></div>
                            <div className="w-1 h-1 bg-green-500"></div>
                            <div className="w-1 h-2 bg-green-500"></div>
                          </div>
                        </div>
                      )}
                      
                      {building.modelId === 8 && (
                        <div className="w-8 h-7 bg-stone-700 border-stone-800 border-b-2 relative">
                          <div className="absolute top-1 right-1 w-2 h-1 bg-orange-500 animate-pulse"></div>
                          <div className="absolute -top-2 left-0 w-4 h-2 bg-stone-900"></div>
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
