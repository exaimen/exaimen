import React from "react";

interface BuildingProps {
  building: {
    type: string;
    level: number;
    era: string;
  } | null;
  isSelected: boolean;
  onClick: () => void;
}

const CityTile: React.FC<BuildingProps> = ({ building, isSelected, onClick }) => {
  // Bina render fonksiyonu
  const renderBuilding = () => {
    if (!building) return null;
    
    // Bina türüne göre görseller
    const getColor = () => {
      switch (building.era) {
        case 'primitive': return '#8B4513'; // Brown
        case 'ancient': return '#DAA520'; // GoldenRod
        case 'medieval': return '#696969'; // DimGray
        case 'renaissance': return '#800020'; // Burgundy
        case 'industrial': return '#708090'; // SlateGray
        case 'modern': return '#A9A9A9'; // DarkGray
        case 'cyber': return '#4682B4'; // SteelBlue
        case 'galactic': return '#9370DB'; // MediumPurple
        default: return '#8B4513';
      }
    };
    
    const getHeight = () => {
      // Bina seviyesine göre yükseklik artar
      const baseHeight = 30; // px
      return baseHeight + (building.level - 1) * 5;
    };
    
    // Farklı bina tipleri için farklı şekiller
    const getBuildingShape = () => {
      switch (building.type) {
        case 'campfire':
          return (
            <div style={{ 
              position: 'relative',
              width: '100%',
              height: '100%'
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: '25%', 
                width: '50%',
                height: '30%',
                backgroundColor: '#654321',
                borderRadius: '50%'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '25%',
                left: '35%',
                width: '30%',
                height: '40%',
                backgroundColor: '#FF4500',
                clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)'
              }} />
            </div>
          );
        
        case 'hut':
          return (
            <div style={{ 
              position: 'relative',
              width: '100%',
              height: '100%'
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: '15%',
                width: '70%',
                height: '60%',
                backgroundColor: '#8B5A2B'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '60%',
                left: '10%',
                width: '80%',
                height: '40%',
                backgroundColor: '#654321',
                clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)'
              }} />
            </div>
          );
          
        case 'house':
          return (
            <div style={{ 
              position: 'relative',
              width: '100%',
              height: '100%'
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: '10%',
                width: '80%',
                height: '70%',
                backgroundColor: '#DAA520'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '70%',
                left: '5%',
                width: '90%',
                height: '30%',
                backgroundColor: '#8B4513',
                clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '25%',
                left: '40%',
                width: '20%',
                height: '25%',
                backgroundColor: '#654321'
              }} />
            </div>
          );
          
        case 'totem':
          return (
            <div style={{ 
              position: 'relative',
              width: '100%',
              height: '100%'
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: '40%',
                width: '20%',
                height: '80%',
                backgroundColor: '#8B4513'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '80%',
                left: '35%',
                width: '30%',
                height: '30%',
                backgroundColor: '#A52A2A',
                borderRadius: '50%'
              }} />
            </div>
          );
          
        case 'farm':
          return (
            <div style={{ 
              position: 'relative',
              width: '100%',
              height: '100%'
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: '10%',
                width: '60%',
                height: '40%',
                backgroundColor: '#DAA520'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '40%',
                left: '5%',
                width: '70%',
                height: '20%',
                backgroundColor: '#8B4513',
                clipPath: 'polygon(0% 100%, 100% 0%, 100% 100%)'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '15%',
                left: '75%',
                width: '10%',
                height: '60%',
                backgroundColor: '#556B2F'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '75%',
                left: '70%',
                width: '20%',
                height: '20%',
                backgroundColor: '#228B22',
                borderRadius: '50%'
              }} />
            </div>
          );
          
        case 'temple':
          return (
            <div style={{ 
              position: 'relative',
              width: '100%',
              height: '100%'
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: '10%',
                width: '80%',
                height: '20%',
                backgroundColor: '#DAA520'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '20%',
                left: '20%',
                width: '60%',
                height: '60%',
                backgroundColor: '#F5DEB3'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '80%',
                left: '15%',
                width: '70%',
                height: '20%',
                backgroundColor: '#DAA520',
                clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '20%',
                left: '35%',
                width: '30%',
                height: '15%',
                backgroundColor: '#8B4513'
              }} />
            </div>
          );
          
        default:
          // Varsayılan bina şekli - basit kare yapı ve çatı
          return (
            <div style={{ 
              position: 'relative',
              width: '100%',
              height: '100%'
            }}>
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: '10%',
                width: '80%',
                height: getHeight(),
                backgroundColor: getColor(),
                boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
              }} />
              <div style={{
                position: 'absolute',
                bottom: getHeight(),
                left: '5%',
                width: '90%',
                height: '20px',
                backgroundColor: getColor(),
                filter: 'brightness(120%)',
                clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)'
              }} />
            </div>
          );
      }
    };
    
    return (
      <div 
        className="building"
        style={{ 
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        {getBuildingShape()}
        <div className="level-badge" style={{
          position: 'absolute',
          top: '5px',
          right: '5px',
          backgroundColor: 'rgba(0,0,0,0.6)',
          color: 'white',
          borderRadius: '50%',
          width: '20px',
          height: '20px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: '10px',
          fontWeight: 'bold'
        }}>
          {building.level}
        </div>
      </div>
    );
  };
  
  return (
    <div
      className={`
        grid-tile relative bg-amber-50 cursor-pointer
        hover:bg-amber-100 transition-colors
        ${isSelected ? 'ring-2 ring-primary' : ''}
      `}
      style={{ 
        width: '60px', 
        height: '60px',
        position: 'relative'
      }}
      onClick={onClick}
    >
      {/* Karo içeriği - varsa bina göster */}
      {building && renderBuilding()}
    </div>
  );
};

export default CityTile;