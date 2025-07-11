import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useLocation } from 'wouter';

export default function City() {
  const [, navigate] = useLocation();
  const [rotation, setRotation] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ y: 0, scrollY: 0 });
  const animationRef = useRef<number>();
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Globe dünya oyunu logu
  useEffect(() => {
    console.log('🌍 SCROLLABLE GLOBE GAME - Scroll edilə bilən dünya oyunu');
    console.log('📍 Current location: /city');
    console.log('⚡ Globe component mounted successfully');
  }, []);
  
  // Sonsuz döndürme animasiyonu
  useEffect(() => {
    const animate = () => {
      setRotation(prev => (prev + 0.3) % 360); // Yavaş döndürme
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  // Mouse scroll handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({
      y: e.clientY,
      scrollY: scrollY
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const deltaY = e.clientY - dragStart.y;
    const newScrollY = dragStart.scrollY + deltaY;
    setScrollY(newScrollY);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch scroll handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({
      y: touch.clientY,
      scrollY: scrollY
    });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    
    const touch = e.touches[0];
    const deltaY = touch.clientY - dragStart.y;
    const newScrollY = dragStart.scrollY + deltaY;
    setScrollY(newScrollY);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  return (
    <div 
      ref={containerRef}
      className="h-screen bg-gradient-to-b from-purple-900 via-blue-900 to-black flex flex-col items-center justify-center relative overflow-hidden cursor-grab active:cursor-grabbing select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ touchAction: 'none' }}
    >
      {/* Back Button */}
      <Button 
        variant="outline" 
        onClick={() => {
          console.log('🏠 ANA SƏHİFƏYƏ DÖNÜŞ - Ana səhifəyə dönülür');
          navigate('/');
        }}
        className="absolute top-4 left-4 bg-white/20 backdrop-blur-sm text-white border-white/30 hover:bg-white/30 z-20"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Ana Səhifə
      </Button>

      {/* Title */}
      <h1 className="absolute top-4 left-1/2 transform -translate-x-1/2 text-2xl font-bold text-white z-20">
        🌍 Scroll Dünya
      </h1>

      {/* Scrollable Background Pattern */}
      <div 
        className="absolute inset-0 w-full h-full"
        style={{
          transform: `translateY(${scrollY * 0.3}px)`,
          background: `repeating-linear-gradient(
            0deg,
            rgba(255,255,255,0.05) 0px,
            transparent 50px,
            rgba(255,255,255,0.02) 100px,
            transparent 150px
          )`
        }}
      />

      {/* Moving Stars Pattern */}
      <div 
        className="absolute inset-0 w-full"
        style={{
          transform: `translateY(${(scrollY * 0.5) % 800}px)`,
          height: '200vh'
        }}
      >
        {Array.from({ length: 100 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${(i * 20) % 2000}px`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      {/* Fixed Globe Container */}
      <div className="relative z-10">
        {/* Globe */}
        <div 
          className="relative w-80 h-80 rounded-full overflow-hidden shadow-2xl border-4 border-white/20"
          style={{
            background: `conic-gradient(from ${rotation + (scrollY * 0.1)}deg, 
              #4ade80 0deg, #22c55e 60deg, #16a34a 120deg,
              #15803d 180deg, #166534 240deg, #14532d 300deg, #4ade80 360deg
            )`,
            transform: `rotateX(10deg) rotateY(${(rotation + scrollY * 0.2) * 0.3}deg)`,
            transformStyle: 'preserve-3d'
          }}
        >
          {/* Globe Surface Pattern - Scrollla dəyişir */}
          <div className="absolute inset-0 opacity-40">
            {/* Continents - Scroll ilə hərəkət edir */}
            <div 
              className="absolute w-16 h-12 bg-green-600 rounded-full opacity-80"
              style={{ 
                left: '20%', 
                top: `${30 + (scrollY * 0.05) % 40}%`,
                transform: `translateX(${Math.sin((rotation + scrollY * 0.1) * 0.05) * 20}px)`
              }}
            />
            <div 
              className="absolute w-20 h-8 bg-green-700 rounded-full opacity-70"
              style={{ 
                right: '15%', 
                top: `${50 + (scrollY * 0.03) % 30}%`,
                transform: `translateX(${Math.cos((rotation + scrollY * 0.1) * 0.04) * 15}px)`
              }}
            />
            <div 
              className="absolute w-12 h-16 bg-green-500 rounded-full opacity-75"
              style={{ 
                left: '60%', 
                bottom: `${20 + (scrollY * 0.04) % 35}%`,
                transform: `translateX(${Math.sin((rotation + scrollY * 0.1) * 0.03) * 25}px)`
              }}
            />
          </div>

          {/* Oceans - Scroll ilə dalğalanır */}
          <div className="absolute inset-0 opacity-30">
            <div 
              className="absolute w-full h-8 bg-blue-400"
              style={{ 
                top: `${25 + Math.sin(scrollY * 0.01) * 10}%`,
                transform: `translateY(${Math.sin((rotation + scrollY * 0.1) * 0.1) * 5}px)`
              }}
            />
            <div 
              className="absolute w-full h-6 bg-blue-500"
              style={{ 
                top: `${60 + Math.cos(scrollY * 0.008) * 8}%`,
                transform: `translateY(${Math.cos((rotation + scrollY * 0.1) * 0.08) * 3}px)`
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
            transform: `translateX(-50%) scaleX(${0.8 + Math.sin((rotation + scrollY * 0.05) * 0.02) * 0.1})`
          }}
        />
      </div>

      {/* Info Panel */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-white/10 backdrop-blur-md rounded-lg p-4 text-white text-center border border-white/20 z-10">
        <p className="text-sm mb-2">🌍 Scroll Dünya</p>
        <p className="text-xs opacity-80">Scroll: {Math.floor(scrollY)}px</p>
        <p className="text-xs opacity-60 mt-1">Rotation: {Math.floor(rotation)}°</p>
        <p className="text-xs opacity-40 mt-1">Drag və ya touch ilə scroll edin</p>
      </div>
    </div>
  );
}