import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowUp, X } from "lucide-react";

// Bina tipleri ve çağlar
export const BUILDINGS: Record<string, Array<{id: string, name: string, cost: number, baseProduction: number}>> = {
  primitive: [
    { id: 'campfire', name: 'Kamp Ateşi', cost: 100, baseProduction: 2 },
    { id: 'hut', name: 'Kulübe', cost: 250, baseProduction: 5 },
    { id: 'totem', name: 'Totem', cost: 500, baseProduction: 8 },
  ],
  ancient: [
    { id: 'house', name: 'Ev', cost: 800, baseProduction: 12 },
    { id: 'farm', name: 'Çiftlik', cost: 1200, baseProduction: 18 },
    { id: 'temple', name: 'Tapınak', cost: 2000, baseProduction: 25 },
  ],
  medieval: [
    { id: 'workshop', name: 'Atölye', cost: 3000, baseProduction: 35 },
    { id: 'market', name: 'Pazar', cost: 4500, baseProduction: 50 },
    { id: 'castle', name: 'Kale', cost: 8000, baseProduction: 80 },
  ],
  renaissance: [
    { id: 'theater', name: 'Tiyatro', cost: 12000, baseProduction: 120 },
    { id: 'bank', name: 'Banka', cost: 18000, baseProduction: 180 },
    { id: 'university', name: 'Üniversite', cost: 25000, baseProduction: 250 },
  ],
  industrial: [
    { id: 'factory', name: 'Fabrika', cost: 40000, baseProduction: 400 },
    { id: 'trainStation', name: 'Tren İstasyonu', cost: 60000, baseProduction: 600 },
    { id: 'powerPlant', name: 'Elektrik Santrali', cost: 90000, baseProduction: 900 },
  ],
  modern: [
    { id: 'skyscraper', name: 'Gökdelen', cost: 150000, baseProduction: 1500 },
    { id: 'airport', name: 'Havaalanı', cost: 220000, baseProduction: 2200 },
    { id: 'spaceCenter', name: 'Uzay Merkezi', cost: 350000, baseProduction: 3500 },
  ],
  cyber: [
    { id: 'virtualHub', name: 'Sanal Merkez', cost: 500000, baseProduction: 5000 },
    { id: 'aiLab', name: 'YZ Laboratuvarı', cost: 750000, baseProduction: 7500 },
    { id: 'quantumCenter', name: 'Kuantum Merkezi', cost: 1200000, baseProduction: 12000 },
  ],
  galactic: [
    { id: 'spacePort', name: 'Uzay Limanı', cost: 2000000, baseProduction: 20000 },
    { id: 'dysonSphere', name: 'Dyson Küresi', cost: 5000000, baseProduction: 50000 },
    { id: 'wormholeGate', name: 'Solucan Deliği Geçidi', cost: 10000000, baseProduction: 100000 },
  ],
};

// Çağ tanımları
export const ERAS = [
  { id: 'primitive', name: 'İlkel Çağ', minXP: 0 },
  { id: 'ancient', name: 'Antik Çağ', minXP: 1000 },
  { id: 'medieval', name: 'Orta Çağ', minXP: 3000 },
  { id: 'renaissance', name: 'Rönesans', minXP: 7000 },
  { id: 'industrial', name: 'Endüstri Çağı', minXP: 15000 },
  { id: 'modern', name: 'Modern Çağ', minXP: 30000 },
  { id: 'cyber', name: 'Siber Çağ', minXP: 60000 },
  { id: 'galactic', name: 'Galaktik Çağ', minXP: 120000 },
];

interface BuildingInfoProps {
  building: {
    type: string;
    level: number;
    era: string;
  };
  onUpgrade: () => void;
  onClose: () => void;
  coins: number;
}

const BuildingInfo: React.FC<BuildingInfoProps> = ({ building, onUpgrade, onClose, coins }) => {
  // Bina bilgilerini al
  const buildingInfo = BUILDINGS[building.era]?.find(b => b.id === building.type);
  
  if (!buildingInfo) {
    return (
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex justify-between">
          <h3 className="font-medium">Bilinmeyen Bina</h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }
  
  // Yükseltme maliyetini hesapla
  const upgradeCost = Math.round(buildingInfo.cost * building.level * 0.8);
  const production = buildingInfo.baseProduction * building.level;
  
  return (
    <div className="p-4 bg-white border-t border-gray-200">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-medium mb-1">{buildingInfo.name}</h3>
          <div className="text-sm text-muted-foreground mb-1">
            Seviye: {building.level}
          </div>
          <div className="text-sm">
            Üretim: {production} / dakika
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex items-center"
            onClick={onUpgrade}
            disabled={coins < upgradeCost}
          >
            <ArrowUp className="h-4 w-4 mr-1" />
            Yükselt
            <span className={`ml-1 text-xs ${coins < upgradeCost ? 'text-red-500' : ''}`}>
              ({upgradeCost.toLocaleString()})
            </span>
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BuildingInfo;