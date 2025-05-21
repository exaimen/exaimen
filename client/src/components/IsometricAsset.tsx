import React from 'react';

interface IsometricAssetProps {
  row: number;
  col: number;
  image?: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
  onClick?: () => void;
}

/**
 * İzometrik grid sisteminde asset gösterimi için bileşen
 * row ve col değerleri pozisyonu belirler
 * Görsel veya iç içerik gösterilebilir
 */
const IsometricAsset: React.FC<IsometricAssetProps> = ({
  row,
  col,
  image,
  children,
  style,
  className = '',
  onClick
}) => {
  return (
    <div 
      className={`tile ${className}`}
      style={{ 
        '--row': row, 
        '--col': col,
        ...style
      } as React.CSSProperties}
      onClick={onClick}
    >
      {image ? (
        <img src={image} alt="Asset" className="asset" />
      ) : (
        children
      )}
    </div>
  );
};

export default IsometricAsset;