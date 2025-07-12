import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Flame, Mountain, Pickaxe, Bone } from 'lucide-react';
import { useLocation } from 'wouter';

// İlkel çağ özellikleri
const PRIMITIVE_FEATURES = [
  { id: 'fire', name: 'Odun Tonqalı', icon: Flame, unlocked: true, description: 'İlk ateş teknolojisi' },
  { id: 'cave', name: 'Mağara Barınağı', icon: Mountain, unlocked: false, description: 'Güvenli barınak' },
  { id: 'tools', name: 'Daş Aletlər', icon: Pickaxe, unlocked: false, description: 'İlkel araçlar' },
  { id: 'hunt', name: 'Av Sistemi', icon: Bone, unlocked: false, description: 'Hayvan avcılığı' }
];

export default function City() {
  const [, navigate] = useLocation();
  const [unlockedFeatures, setUnlockedFeatures] = useState(['fire']);
  
  // İlkel çağ oyunu logu
  useEffect(() => {
    console.log('🔥 PRIMITIVE AGE GAME - İlkel çağ özellik açma oyunu');
    console.log('📍 Current location: /city');
    console.log('⚡ Primitive game component mounted successfully');
  }, []);

  const handleFeatureClick = (featureId: string) => {
    if (!unlockedFeatures.includes(featureId)) {
      // Özellik kilidi açma mantığı burada olacak
      console.log(`🔓 Feature unlock attempted: ${featureId}`);
      // Şimdilik basit unlock
      setUnlockedFeatures(prev => [...prev, featureId]);
    }
  };

  return (
    <div className="h-screen relative overflow-hidden bg-gradient-to-b from-amber-900 via-orange-800 to-red-900">
      {/* Back Button */}
      <Button 
        variant="outline" 
        onClick={() => {
          console.log('🏠 ANA SƏHİFƏYƏ DÖNÜŞ - Ana səhifəyə dönülür');
          navigate('/');
        }}
        className="absolute top-4 left-4 bg-amber-800/80 backdrop-blur-sm text-amber-100 border-amber-600 hover:bg-amber-700/80 z-20"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Ana Səhifə
      </Button>

      {/* Stone Frame Border */}
      <div className="absolute inset-0 border-8 border-amber-800 bg-gradient-to-r from-amber-900 via-transparent to-amber-900 pointer-events-none z-10">
        <div className="absolute inset-0 border-4 border-stone-600 bg-gradient-to-b from-stone-700 via-transparent to-stone-700"></div>
      </div>

      {/* Background Mountains */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Mountain Silhouettes */}
        <div className="absolute bottom-0 w-full h-1/2 bg-gradient-to-t from-stone-900 via-stone-800 to-transparent">
          <svg className="absolute bottom-0 w-full h-full" viewBox="0 0 1200 300" preserveAspectRatio="none">
            <path d="M0,300 L200,150 L400,200 L600,100 L800,180 L1000,120 L1200,160 L1200,300 Z" 
                  fill="rgba(0,0,0,0.6)" />
            <path d="M0,300 L150,180 L350,220 L550,130 L750,200 L950,140 L1200,180 L1200,300 Z" 
                  fill="rgba(0,0,0,0.4)" />
          </svg>
        </div>

        {/* Smoking Fires */}
        <div className="absolute bottom-20 left-20">
          <div className="w-4 h-4 bg-orange-500 rounded-full animate-pulse"></div>
          <div className="w-1 h-16 bg-gray-400 opacity-50 ml-1.5 animate-pulse" style={{
            background: 'linear-gradient(to top, transparent, rgba(128,128,128,0.5))'
          }}></div>
        </div>
        <div className="absolute bottom-32 right-32">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
          <div className="w-1 h-12 bg-gray-400 opacity-40 ml-1 animate-pulse" style={{
            background: 'linear-gradient(to top, transparent, rgba(128,128,128,0.4))'
          }}></div>
        </div>

        {/* Cave Entrances */}
        <div className="absolute bottom-24 left-1/3 w-16 h-12 bg-black rounded-t-full border-2 border-stone-700"></div>
        <div className="absolute bottom-28 right-1/4 w-12 h-8 bg-black rounded-t-full border-2 border-stone-700"></div>

        {/* Primitive Tools and Bones */}
        <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2">
          <div className="flex space-x-4 opacity-60">
            <div className="w-2 h-8 bg-amber-700 rounded transform rotate-12"></div>
            <div className="w-6 h-2 bg-stone-300 rounded transform -rotate-12"></div>
            <div className="w-3 h-6 bg-stone-100 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center p-8">
        {/* Title */}
        <h1 className="text-3xl font-bold text-amber-100 mb-8 text-center font-serif">
          🔥 İlkel Çağ
        </h1>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-2 gap-6 max-w-md w-full">
          {PRIMITIVE_FEATURES.map((feature) => {
            const IconComponent = feature.icon;
            const isUnlocked = unlockedFeatures.includes(feature.id);
            
            return (
              <div
                key={feature.id}
                onClick={() => handleFeatureClick(feature.id)}
                className={`
                  relative p-6 rounded-lg border-2 cursor-pointer transition-all duration-300 transform hover:scale-105
                  ${isUnlocked 
                    ? 'bg-amber-700/80 border-amber-500 text-amber-100 shadow-lg shadow-amber-500/20' 
                    : 'bg-stone-800/60 border-stone-600 text-stone-400 hover:bg-stone-700/60'
                  }
                `}
              >
                {/* Lock Overlay */}
                {!isUnlocked && (
                  <div className="absolute inset-0 bg-black/40 rounded-lg flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-stone-400 rounded bg-stone-600"></div>
                  </div>
                )}
                
                <div className="flex flex-col items-center text-center space-y-2">
                  <IconComponent className={`w-8 h-8 ${isUnlocked ? 'text-orange-300' : 'text-stone-500'}`} />
                  <h3 className="font-bold text-sm">{feature.name}</h3>
                  <p className="text-xs opacity-80">{feature.description}</p>
                </div>

                {/* Unlock Effect */}
                {isUnlocked && (
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Progress Info */}
        <div className="mt-8 bg-stone-800/60 backdrop-blur-sm rounded-lg p-4 border border-stone-600">
          <p className="text-amber-200 text-sm text-center">
            Açılmış Özellikler: {unlockedFeatures.length}/{PRIMITIVE_FEATURES.length}
          </p>
          <div className="w-full bg-stone-700 rounded-full h-2 mt-2">
            <div 
              className="bg-amber-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${(unlockedFeatures.length / PRIMITIVE_FEATURES.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}