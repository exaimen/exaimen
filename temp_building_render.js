// REAL 3D İZOMETRİK ASSET SİSTEMİ - True Perspective
const renderBuilding = (building, colors, level, height) => {
  // Create 3D block helper
  const create3DBlock = (width, depth, height, blockColors) => {
    return (
      <div style={{
        position: 'absolute',
        width: `${width}px`,
        height: `${depth}px`,
        transformStyle: 'preserve-3d',
        transform: 'rotateX(60deg) rotateY(-45deg)',
        transformOrigin: 'center bottom'
      }}>
        {/* Top face - lightest */}
        <div style={{
          position: 'absolute',
          width: `${width}px`,
          height: `${depth}px`,
          backgroundColor: blockColors.top,
          border: '1px solid rgba(0,0,0,0.1)',
          transform: `translateZ(${height}px)`,
          borderRadius: '1px'
        }} />
        
        {/* Front face */}
        <div style={{
          position: 'absolute',
          width: `${width}px`,
          height: `${height}px`,
          backgroundColor: blockColors.left,
          border: '1px solid rgba(0,0,0,0.15)',
          transformOrigin: 'bottom',
          transform: 'rotateX(-90deg)',
          borderRadius: '1px'
        }} />
        
        {/* Right face - darkest */}
        <div style={{
          position: 'absolute',
          width: `${depth}px`,
          height: `${height}px`,
          backgroundColor: blockColors.right,
          border: '1px solid rgba(0,0,0,0.2)',
          transformOrigin: 'left',
          transform: `translateX(${width}px) rotateY(90deg)`,
          borderRadius: '1px'
        }} />
      </div>
    );
  };

  // Building type rendering
  switch (building.type) {
    case 'campfire':
      return (
        <div className="building-3d" style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: '600px'
        }}>
          {create3DBlock(32, 32, 4, {
            top: '#8B7355',
            left: '#654321', 
            right: '#3E2723'
          })}
          
          {/* Animated fire */}
          <div style={{
            position: 'absolute',
            bottom: '18px',
            left: '50%',
            width: '8px',
            height: '14px',
            background: 'linear-gradient(to top, #FF4500 0%, #FF6347 40%, #FFA500 80%, #FFFF00 100%)',
            borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
            transform: 'translateX(-50%)',
            animation: 'campfire-flicker 1.2s ease-in-out infinite',
            filter: 'drop-shadow(0 0 6px #FF4500)'
          }} />
          
          {/* Wood logs */}
          <div style={{
            position: 'absolute',
            bottom: '12px',
            left: '50%',
            width: '18px',
            height: '2px',
            backgroundColor: '#654321',
            transform: 'translateX(-50%) rotate(30deg)',
            borderRadius: '1px'
          }} />
          <div style={{
            position: 'absolute',
            bottom: '10px',
            left: '50%',
            width: '16px',
            height: '2px',
            backgroundColor: '#5D4E37',
            transform: 'translateX(-50%) rotate(-35deg)',
            borderRadius: '1px'
          }} />
        </div>
      );
      
    case 'hut':
      return (
        <div className="building-3d" style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: '600px'
        }}>
          {create3DBlock(38, 38, height, colors)}
          
          {/* Triangular roof */}
          <div style={{
            position: 'absolute',
            top: `${5 - (height - 25) / 4}px`,
            left: '50%',
            width: '0',
            height: '0',
            borderLeft: '22px solid transparent',
            borderRight: '22px solid transparent',
            borderBottom: `14px solid ${colors.accent}`,
            transform: 'translateX(-50%)',
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))'
          }} />
          
          {/* Door */}
          <div style={{
            position: 'absolute',
            bottom: '8px',
            left: '50%',
            width: '6px',
            height: '10px',
            backgroundColor: colors.right,
            transform: 'translateX(-50%)',
            border: '1px solid rgba(0,0,0,0.2)',
            borderRadius: '1px'
          }} />
        </div>
      );
      
    case 'house':
      return (
        <div className="building-3d" style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: '600px'
        }}>
          {create3DBlock(42, 42, height, colors)}
          
          {/* Slanted roof */}
          <div style={{
            position: 'absolute',
            top: `${2 - (height - 25) / 4}px`,
            left: '50%',
            width: '0',
            height: '0',
            borderLeft: '25px solid transparent',
            borderRight: '25px solid transparent',
            borderBottom: `16px solid ${colors.top}`,
            transform: 'translateX(-50%)',
            filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.4))'
          }} />
          
          {/* Windows */}
          <div style={{
            position: 'absolute',
            top: `${height - 15}px`,
            left: '30%',
            width: '5px',
            height: '5px',
            backgroundColor: '#87CEEB',
            border: '1px solid rgba(0,0,0,0.3)',
            borderRadius: '1px'
          }} />
          <div style={{
            position: 'absolute',
            top: `${height - 15}px`,
            right: '30%',
            width: '5px',
            height: '5px',
            backgroundColor: '#87CEEB',
            border: '1px solid rgba(0,0,0,0.3)',
            borderRadius: '1px'
          }} />
          
          {/* Front door */}
          <div style={{
            position: 'absolute',
            bottom: '8px',
            left: '50%',
            width: '8px',
            height: '12px',
            backgroundColor: colors.right,
            transform: 'translateX(-50%)',
            border: '1px solid rgba(0,0,0,0.2)',
            borderRadius: '1px'
          }} />
        </div>
      );
      
    default:
      // Generic 3D building
      return (
        <div className="building-3d" style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: '600px'
        }}>
          {create3DBlock(40, 40, height, colors)}
        </div>
      );
  }
};

// Final return with level badge
return (
  <div style={{ 
    position: 'relative',
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }}>
    {renderBuilding()}
    
    {/* Level badge with animation */}
    <div className="level-badge" style={{
      position: 'absolute',
      top: '2px',
      right: '2px',
      backgroundColor: 'rgba(0,0,0,0.8)',
      color: 'white',
      borderRadius: '50%',
      width: '18px',
      height: '18px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: '9px',
      fontWeight: 'bold',
      zIndex: 10,
      border: '2px solid rgba(255,255,255,0.3)'
    }}>
      {building.level}
    </div>
  </div>
);