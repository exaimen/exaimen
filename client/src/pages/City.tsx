import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useLocation } from 'wouter';

export default function City() {
  const [, navigate] = useLocation();
  const [rotation, setRotation] = useState(0);
  const animationRef = useRef<number>();
  
  // Globe dünya oyunu logu
  useEffect(() => {
    console.log('🌍 GLOBE GAME ACCESSED - Dünya oyununa giriş edildi');
    console.log('📍 Current location: /city');
    console.log('⚡ Globe component mounted successfully');
  }, []);
  
  // Sonsuz döndürme animasiyonu
  useEffect(() => {
    const animate = () => {
      setRotation(prev => (prev + 0.5) % 360); // Yavaş döndürme
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div className="h-screen bg-gradient-to-b from-purple-900 via-blue-900 to-black flex flex-col items-center justify-center relative overflow-hidden">
      {/* Back Button */}
      <Button 
        variant="outline" 
        onClick={() => {
          console.log('🏠 ANA SƏHİFƏYƏ DÖNÜŞ - Ana səhifəyə dönülür');
          navigate('/');
        }}
        className="absolute top-4 left-4 bg-white/20 backdrop-blur-sm text-white border-white/30 hover:bg-white/30 z-10"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Ana Səhifə
      </Button>

      {/* Title */}
      <h1 className="absolute top-4 left-1/2 transform -translate-x-1/2 text-2xl font-bold text-white z-10">
        🌍 Dünya Oyunu
      </h1>

      {/* Globe Container */}
      <div className="relative">
        {/* Stars Background */}
        <div className="absolute inset-0 w-96 h-96">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            />
          ))}
        </div>

        {/* Globe */}
        <div 
          className="relative w-80 h-80 rounded-full overflow-hidden shadow-2xl border-4 border-white/20"
          style={{
            background: `conic-gradient(from ${rotation}deg, 
              #4ade80 0deg, #22c55e 60deg, #16a34a 120deg,
              #15803d 180deg, #166534 240deg, #14532d 300deg, #4ade80 360deg
            )`,
            transform: `rotateX(10deg) rotateY(${rotation * 0.3}deg)`,
            transformStyle: 'preserve-3d'
          }}
        >
          {/* Globe Surface Pattern */}
          <div className="absolute inset-0 opacity-40">
            {/* Continents - Green patches */}
            <div 
              className="absolute w-16 h-12 bg-green-600 rounded-full opacity-80"
              style={{ 
                left: '20%', 
                top: '30%',
                transform: `translateX(${Math.sin(rotation * 0.05) * 20}px)`
              }}
            />
            <div 
              className="absolute w-20 h-8 bg-green-700 rounded-full opacity-70"
              style={{ 
                right: '15%', 
                top: '50%',
                transform: `translateX(${Math.cos(rotation * 0.04) * 15}px)`
              }}
            />
            <div 
              className="absolute w-12 h-16 bg-green-500 rounded-full opacity-75"
              style={{ 
                left: '60%', 
                bottom: '20%',
                transform: `translateX(${Math.sin(rotation * 0.03) * 25}px)`
              }}
            />
          </div>

          {/* Oceans - Blue areas with waves */}
          <div className="absolute inset-0 opacity-30">
            <div 
              className="absolute w-full h-8 bg-blue-400"
              style={{ 
                top: '25%',
                transform: `translateY(${Math.sin(rotation * 0.1) * 5}px)`
              }}
            />
            <div 
              className="absolute w-full h-6 bg-blue-500"
              style={{ 
                top: '60%',
                transform: `translateY(${Math.cos(rotation * 0.08) * 3}px)`
              }}
            />
          </div>

          {/* Highlight effect */}
          <div 
            className="absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(circle at 30% 30%, 
                rgba(255,255,255,0.4) 0%, 
                rgba(255,255,255,0.1) 40%, 
                rgba(0,0,0,0.3) 100%
              )`
            }}
          />
        </div>

        {/* Shadow beneath globe */}
        <div 
          className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-64 h-8 bg-black/30 rounded-full blur-lg"
          style={{
            transform: `translateX(-50%) scaleX(${0.8 + Math.sin(rotation * 0.02) * 0.1})`
          }}
        />
      </div>

      {/* Info Panel */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-white/10 backdrop-blur-md rounded-lg p-4 text-white text-center border border-white/20">
        <p className="text-sm mb-2">🌍 Dönen Dünya</p>
        <p className="text-xs opacity-80">Rotation: {Math.floor(rotation)}°</p>
        <p className="text-xs opacity-60 mt-2">Sonsuz döndürme aktiv</p>
      </div>
    </div>
  );
}