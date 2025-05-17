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
    
    // İzometrik ızgara çiz
    for (let row = 0; row < gridHeight; row++) {
      for (let col = 0; col < gridWidth; col++) {
        const index = row * gridWidth + col;
        const isActive = index < activeCount;
        const isHovered = hoveredCell && hoveredCell.row === row && hoveredCell.col === col;
        
        // İzometrik pozisyon - daha yukarı taşınmış merkez
        const centerX = canvas.width / 2 + (col - row) * cellSize / 2;
        const centerY = canvas.height / 2 - 100 + (col + row) * cellSize / 4;
        
        // Renk belirle
        ctx.fillStyle = isHovered ? highlightColor : baseColor;
        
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
      }
    }
    
    // Bilgi metni
    ctx.fillStyle = 'white';
    ctx.font = '12px sans-serif';
    ctx.fillText(`Aktif Hücreler: ${activeCount}/${totalCells}`, 10, 20);
    ctx.fillText(`Dönem: İnsanlığın Doğuşu`, 10, 40);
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
      name: "İnsanlığın Doğuşu", 
      periods: [
        { id: 0, name: "İlk İnsanlar", requiredXP: 500 },
        { id: 1, name: "Avcı-Toplayıcılar", requiredXP: 1000 },
        { id: 2, name: "İlk Yerleşimler", requiredXP: 1500 },
      ] 
    },
    { 
      id: 1, 
      name: "Antik Çağ", 
      periods: [
        { id: 0, name: "İlk Şehirler", requiredXP: 2000 },
        { id: 1, name: "Mezopotamya", requiredXP: 2500 },
        { id: 2, name: "Mısır Uygarlığı", requiredXP: 3000 },
      ] 
    }
  ];

  // Yapı tiplerini tanımla
  const buildingTypes = [
    { id: 'building1', name: 'Ev', icon: '🏠', cost: 50, description: 'Temel barınma' },
    { id: 'building2', name: 'Okul', icon: '🏫', cost: 150, description: 'Eğitim merkezi' },
    { id: 'building3', name: 'Hastane', icon: '🏥', cost: 300, description: 'Sağlık tesisi' },
    { id: 'building4', name: 'Fabrika', icon: '🏭', cost: 500, description: 'Üretim merkezi' },
    { id: 'building5', name: 'Tapınak', icon: '🏛️', cost: 200, description: 'Kültür merkezi' }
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
  const xpForNextLevel = currentPeriodInfo.requiredXP - currentXP;

  return (
    <div className="w-full min-h-[600px] flex flex-col">
      {/* Üst kontrol paneli */}
      <div className="bg-white p-4 mb-4 rounded-lg shadow">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            <span className="font-bold">XP:</span>
            <div className="bg-gray-200 w-32 h-4 rounded-full overflow-hidden">
              <div 
                className="bg-green-500 h-full" 
                style={{ width: `${(currentXP / currentPeriodInfo.requiredXP) * 100}%` }}
              ></div>
            </div>
            <span className="text-sm">{currentXP}/{currentPeriodInfo.requiredXP}</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="font-bold">Çağ:</span>
            <span className="text-amber-600">{currentAgeInfo.name}</span>
            <span className="mx-2">|</span>
            <span className="font-bold">Dönem:</span>
            <span className="text-blue-600">{currentPeriodInfo.name}</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="font-bold">💰 Para:</span>
            <span>{money}</span>
          </div>
          
          <div>
            <button 
              onClick={handleGoBack} 
              className="px-2 py-1 bg-gray-200 rounded mr-2"
            >
              GERİ
            </button>
            {(nextPeriodAvailable && currentXP >= currentPeriodInfo.requiredXP) && (
              <button 
                onClick={() => setCurrentPeriod(prev => prev + 1)} 
                className="px-2 py-1 bg-blue-500 text-white rounded"
              >
                Sonraki Dönem
              </button>
            )}
            {(!nextPeriodAvailable && nextAgeAvailable && currentXP >= currentPeriodInfo.requiredXP) && (
              <button 
                onClick={() => {
                  setCurrentAge(prev => prev + 1);
                  setCurrentPeriod(0);
                }} 
                className="px-2 py-1 bg-purple-600 text-white rounded"
              >
                Sonraki Çağa Geç
              </button>
            )}
          </div>
        </div>
        
        {/* Yapı seçme kısmı */}
        <div className="border-t pt-3">
          <h3 className="text-lg font-bold mb-2">Yapı Seçimi</h3>
          <div className="flex space-x-4">
            {buildingTypes.map(building => (
              <button
                key={building.id}
                onClick={() => purchaseBuilding(building.id)}
                className={`p-2 rounded border relative ${money < building.cost ? 'opacity-50 cursor-not-allowed' : ''} ${selectedBuildingType === building.id ? 'bg-blue-100 border-blue-500' : 'bg-gray-50 border-gray-300'}`}
                disabled={money < building.cost}
              >
                <div className="text-2xl mb-1">{building.icon}</div>
                <div className="text-sm">{building.name}</div>
                <div className="text-xs text-gray-600">{building.description}</div>
                <div className="absolute top-1 right-1 bg-amber-100 text-amber-800 px-1 rounded text-xs">
                  💰 {building.cost}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Grid - Bu kısma hiç dokunmuyoruz */}
      <div className="flex-1 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={650}
          height={500}
          className="max-w-full h-auto border border-amber-900 rounded-lg"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        />
      </div>
    </div>
  );
}