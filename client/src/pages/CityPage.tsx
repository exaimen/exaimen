import React, { useState, useEffect } from "react";
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import MobileNavigation from "@/components/MobileNavigation";
import { useQuery } from "@tanstack/react-query";
import { type FocusSession } from "@shared/schema";

// Çağ türleri
export type Era = 
  | "primitive" 
  | "ancient" 
  | "medieval" 
  | "renaissance" 
  | "industrial" 
  | "modern" 
  | "cyber" 
  | "galactic";

// Bina türleri
export interface Building {
  id: string;
  type: string;
  level: number;
  era: Era;
  position: { x: number; y: number };
  upgradeCost: number;
}

// Şehir verileri
export interface CityData {
  buildings: Building[];
  coins: number;
  xp: number;
  currentEra: Era;
  gridSize: { width: number; height: number };
}

export default function CityPage() {
  const { user } = useAppContext();
  const { toast } = useToast();
  
  // Oyun durumu
  const [cityData, setCityData] = useState<CityData>({
    buildings: [],
    coins: 1000, // Başlangıç para miktarı
    xp: 0,
    currentEra: "primitive",
    gridSize: { width: 20, height: 20 }
  });
  
  // Görünüm kontrolleri
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);
  const [isPlacingBuilding, setIsPlacingBuilding] = useState(false);
  const [buildingTypeToPlace, setBuildingTypeToPlace] = useState("");
  
  // Çağ gereksinimi XP değerleri
  const eraRequirements = {
    primitive: 0,
    ancient: 100,
    medieval: 500,
    renaissance: 1500,
    industrial: 4000,
    modern: 10000,
    cyber: 25000,
    galactic: 50000
  };
  
  // Çağlara göre bina türleri ve maliyetleri
  const buildingTypes = {
    primitive: [
      { type: "hut", name: "Kulübe", cost: 100 },
      { type: "firepit", name: "Ateş Çukuru", cost: 150 }
    ],
    ancient: [
      { type: "house", name: "Ev", cost: 300 },
      { type: "temple", name: "Tapınak", cost: 500 }
    ],
    medieval: [
      { type: "castle", name: "Kale", cost: 1000 },
      { type: "market", name: "Pazar", cost: 800 }
    ],
    renaissance: [
      { type: "mansion", name: "Konak", cost: 2000 },
      { type: "workshop", name: "Atölye", cost: 1800 }
    ],
    industrial: [
      { type: "factory", name: "Fabrika", cost: 4000 },
      { type: "warehouse", name: "Depo", cost: 3500 }
    ],
    modern: [
      { type: "skyscraper", name: "Gökdelen", cost: 8000 },
      { type: "mall", name: "AVM", cost: 7500 }
    ],
    cyber: [
      { type: "techlab", name: "Teknoloji Laboratuvarı", cost: 15000 },
      { type: "dataCenter", name: "Veri Merkezi", cost: 18000 }
    ],
    galactic: [
      { type: "spaceport", name: "Uzay Limanı", cost: 25000 },
      { type: "stargate", name: "Yıldız Geçidi", cost: 30000 }
    ]
  };

  // Kullanıcının odaklanma oturumlarını al
  const { data: focusSessions = [] } = useQuery<FocusSession[]>({
    queryKey: ["/api/focus-sessions"],
    enabled: !!user?.id
  });

  // Kullanıcı odaklanma oturumlarından XP ve para hesapla
  useEffect(() => {
    if (focusSessions.length > 0) {
      // Her odaklanma oturumu için XP ve para hesapla (her dakika için 10 XP ve 5 para)
      const totalMinutes = focusSessions.reduce((acc: number, session: FocusSession) => {
        const durationMinutes = Math.floor(session.duration / 60);
        return acc + durationMinutes;
      }, 0);
      
      const earnedXP = totalMinutes * 10;
      const earnedCoins = totalMinutes * 5;
      
      // Mevcut XP ve para üzerine ekle
      setCityData(prev => ({
        ...prev,
        xp: prev.xp + earnedXP,
        coins: prev.coins + earnedCoins
      }));
      
      // Çağ kontrolü
      updateEra(earnedXP);
    }
  }, [focusSessions]);
  
  // XP'ye göre çağ güncelleme
  const updateEra = (earnedXP: number) => {
    const totalXP = cityData.xp + earnedXP;
    let newEra = cityData.currentEra;
    
    // XP'ye göre çağı belirle
    if (totalXP >= eraRequirements.galactic) newEra = "galactic";
    else if (totalXP >= eraRequirements.cyber) newEra = "cyber";
    else if (totalXP >= eraRequirements.modern) newEra = "modern";
    else if (totalXP >= eraRequirements.industrial) newEra = "industrial";
    else if (totalXP >= eraRequirements.renaissance) newEra = "renaissance";
    else if (totalXP >= eraRequirements.medieval) newEra = "medieval";
    else if (totalXP >= eraRequirements.ancient) newEra = "ancient";
    
    // Çağ değiştiyse güncelle
    if (newEra !== cityData.currentEra) {
      setCityData(prev => ({
        ...prev,
        currentEra: newEra as Era
      }));
      
      toast({
        title: "Yeni Çağ Açıldı!",
        description: `Tebrikler, artık ${getEraName(newEra as Era)} çağındasınız.`,
      });
    }
  };
  
  // Çağ ismini getir
  const getEraName = (era: Era): string => {
    const eraNames = {
      primitive: "İlkel Çağ",
      ancient: "Antik Çağ",
      medieval: "Orta Çağ",
      renaissance: "Rönesans",
      industrial: "Endüstri Çağı",
      modern: "Modern Çağ",
      cyber: "Siber Çağ",
      galactic: "Galaktik Çağ"
    };
    return eraNames[era];
  };
  
  // Bina seçimini başlat
  const startPlacingBuilding = (buildingType: string) => {
    // Seçilen bina türünü bul
    const buildingInfo = buildingTypes[cityData.currentEra].find(b => b.type === buildingType);
    
    if (buildingInfo) {
      // Yeterli para var mı kontrol et
      if (cityData.coins < buildingInfo.cost) {
        toast({
          title: "Yetersiz Para",
          description: `Bu binayı inşa etmek için ${buildingInfo.cost} para birimine ihtiyacınız var.`,
          variant: "destructive"
        });
        return;
      }
      
      setIsPlacingBuilding(true);
      setBuildingTypeToPlace(buildingType);
    }
  };
  
  // Binayı yerleştir
  const placeBuilding = (x: number, y: number) => {
    if (!isPlacingBuilding || !buildingTypeToPlace) return;
    
    // Seçilen konumda başka bina var mı kontrol et
    const isTileOccupied = cityData.buildings.some(
      building => building.position.x === x && building.position.y === y
    );
    
    if (isTileOccupied) {
      toast({
        title: "Konum Dolu",
        description: "Bu konumda zaten bir bina var.",
        variant: "destructive"
      });
      return;
    }
    
    // Seçilen bina türünü bul
    const buildingInfo = buildingTypes[cityData.currentEra].find(b => b.type === buildingTypeToPlace);
    
    if (buildingInfo) {
      // Yeni binayı oluştur
      const newBuilding: Building = {
        id: `building_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        type: buildingTypeToPlace,
        level: 1,
        era: cityData.currentEra,
        position: { x, y },
        upgradeCost: Math.floor(buildingInfo.cost * 1.5) // Yükseltme maliyeti
      };
      
      // Parayı düş ve binayı ekle
      setCityData(prev => ({
        ...prev,
        buildings: [...prev.buildings, newBuilding],
        coins: prev.coins - buildingInfo.cost
      }));
      
      toast({
        title: "Bina İnşa Edildi",
        description: `${buildingInfo.name} başarıyla inşa edildi.`,
      });
      
      // Bina yerleştirme modunu kapat
      setIsPlacingBuilding(false);
      setBuildingTypeToPlace("");
    }
  };
  
  // Binayı yükselt
  const upgradeBuilding = (buildingId: string) => {
    if (!selectedBuilding) return;
    
    // Yeterli para var mı kontrol et
    if (cityData.coins < selectedBuilding.upgradeCost) {
      toast({
        title: "Yetersiz Para",
        description: `Bu binayı yükseltmek için ${selectedBuilding.upgradeCost} para birimine ihtiyacınız var.`,
        variant: "destructive"
      });
      return;
    }
    
    // Binayı yükselt
    setCityData(prev => ({
      ...prev,
      buildings: prev.buildings.map(building => {
        if (building.id === buildingId) {
          return {
            ...building,
            level: building.level + 1,
            upgradeCost: Math.floor(building.upgradeCost * 1.5) // Sonraki yükseltme maliyeti
          };
        }
        return building;
      }),
      coins: prev.coins - selectedBuilding.upgradeCost
    }));
    
    toast({
      title: "Bina Yükseltildi",
      description: `Bina seviye ${selectedBuilding.level + 1} olarak yükseltildi.`,
    });
    
    // Seçili binayı güncelle
    setSelectedBuilding(null);
  };
  
  // Şehir ızgarasını render et
  const renderCityGrid = () => {
    const { width, height } = cityData.gridSize;
    const gridItems = [];
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Bu konumda bir bina var mı?
        const building = cityData.buildings.find(
          b => b.position.x === x && b.position.y === y
        );
        
        // Izgarada her hücre için bir div oluştur
        gridItems.push(
          <div 
            key={`cell-${x}-${y}`}
            className={`city-grid-cell relative
              ${isPlacingBuilding ? 'cursor-pointer hover:bg-green-100' : 'cursor-default'}
              ${building ? 'occupied' : 'empty'}
            `}
            style={{
              width: `${40 * zoomLevel}px`,
              height: `${40 * zoomLevel}px`,
              border: '1px solid #ccc'
            }}
            onClick={() => {
              if (isPlacingBuilding) {
                placeBuilding(x, y);
              } else if (building) {
                setSelectedBuilding(building);
              }
            }}
          >
            {building && (
              <div 
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  backgroundColor: getBuildingColor(building.era),
                  fontSize: `${12 * zoomLevel}px`
                }}
              >
                {building.type.charAt(0).toUpperCase()}{building.level}
              </div>
            )}
          </div>
        );
      }
    }
    
    return (
      <div 
        className="city-grid" 
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${width}, ${40 * zoomLevel}px)`,
          gridTemplateRows: `repeat(${height}, ${40 * zoomLevel}px)`,
          gap: '1px',
          overflow: 'auto'
        }}
      >
        {gridItems}
      </div>
    );
  };
  
  // Çağa göre bina renk kodu
  const getBuildingColor = (era: Era): string => {
    const eraColors = {
      primitive: "#A8826F",
      ancient: "#DEB887",
      medieval: "#708090",
      renaissance: "#B87333",
      industrial: "#71797E",
      modern: "#A9A9A9",
      cyber: "#4682B4",
      galactic: "#9370DB"
    };
    return eraColors[era];
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-16 border-b flex items-center px-4 bg-gray-50">
        <h2 className="text-2xl font-bold">Şehrim</h2>
      </div>
      
      <main className="flex-1 container max-w-6xl mx-auto p-4">
        <div className="grid grid-cols-1 gap-6">
          {/* Üst bilgi paneli */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap justify-between items-center">
                <div>
                  <h3 className="font-bold">Çağ: {getEraName(cityData.currentEra)}</h3>
                  <p className="text-sm text-muted-foreground">
                    XP: {cityData.xp} / {eraRequirements[cityData.currentEra as keyof typeof eraRequirements]}
                  </p>
                </div>
                <div>
                  <h3 className="font-bold">Para: {cityData.coins}</h3>
                  <p className="text-sm text-muted-foreground">
                    Toplam Bina: {cityData.buildings.length}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setZoomLevel(prev => Math.max(prev - 0.2, 0.6))}
                  >
                    -
                  </Button>
                  <span className="py-1 px-2 text-sm">{Math.round(zoomLevel * 100)}%</span>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setZoomLevel(prev => Math.min(prev + 0.2, 2))}
                  >
                    +
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Şehir Izgara Alanı */}
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-lg">Şehir Haritası</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-auto max-h-[60vh] p-2 city-container">
                {renderCityGrid()}
              </div>
            </CardContent>
          </Card>
          
          {/* Bina Bilgileri veya Bina Menüsü */}
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-lg">
                {selectedBuilding ? "Bina Detayları" : "Yeni Bina İnşa Et"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedBuilding ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium">Bina Türü: {selectedBuilding.type}</h4>
                    <p>Seviye: {selectedBuilding.level}</p>
                    <p>Çağ: {getEraName(selectedBuilding.era)}</p>
                    <p>Yükseltme Maliyeti: {selectedBuilding.upgradeCost}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button 
                      onClick={() => upgradeBuilding(selectedBuilding.id)}
                      className="bg-amber-500 hover:bg-amber-600"
                    >
                      Yükselt
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => setSelectedBuilding(null)}
                    >
                      İptal
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  <h4 className="font-medium mb-2">Mevcut Çağda İnşa Edilebilir Binalar:</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {buildingTypes[cityData.currentEra].map(building => (
                      <Button 
                        key={building.type}
                        onClick={() => startPlacingBuilding(building.type)}
                        variant="outline"
                        className="justify-start"
                        disabled={isPlacingBuilding || cityData.coins < building.cost}
                      >
                        <div className="text-left">
                          <div>{building.name}</div>
                          <div className="text-xs text-muted-foreground">Maliyet: {building.cost}</div>
                        </div>
                      </Button>
                    ))}
                  </div>
                  
                  {isPlacingBuilding && (
                    <div className="mt-4">
                      <div className="bg-amber-50 p-2 rounded text-sm">
                        Binanızı yerleştirmek için haritada bir kare seçin.
                      </div>
                      <Button 
                        variant="outline"
                        className="mt-2"
                        onClick={() => {
                          setIsPlacingBuilding(false);
                          setBuildingTypeToPlace("");
                        }}
                      >
                        İptal
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      
      <MobileNavigation />
    </div>
  );
}