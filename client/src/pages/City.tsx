import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Flame, Mountain, Pickaxe, Bone, TreePine, Footprints, Crown, Coins } from 'lucide-react';
import { useLocation } from 'wouter';
import { useAppContext } from '@/context/AppContext';
import primitiveBackground from '@assets/50ddf1bb-9306-4977-8e77-af6d0544ab39_1752329450811.jpg';

// Xəritə bölümləri və özelliklər
const MAP_SECTIONS = [
  {
    id: 'primitive-1',
    title: 'İlkel Çağ - 1',
    bgColor: 'from-amber-900 via-orange-800 to-red-900',
    textColor: 'text-amber-100',
    features: [
      { id: 'fire', name: 'Odun Tonqalı', icon: Flame, unlocked: true, description: 'İlk ateş teknolojisi', position: { x: 20, y: 20 } },
      { id: 'cave', name: 'Mağara Barınağı', icon: Mountain, unlocked: false, description: 'Güvenli barınak', position: { x: 40, y: 40 } },
      { id: 'tools', name: 'Daş Aletlər', icon: Pickaxe, unlocked: false, description: 'İlkel araçlar', position: { x: 60, y: 60 } },
      { id: 'hunt', name: 'Av Sistemi', icon: Bone, unlocked: false, description: 'Hayvan avcılığı', position: { x: 80, y: 80 } },
      { id: 'agriculture', name: 'Əkinçilik', icon: TreePine, unlocked: false, description: 'İlk əkinçilik', position: { x: 50, y: 90 } }
    ]
  },
  {
    id: 'primitive-2',
    title: 'İlkel Çağ - 2',
    bgColor: 'from-amber-900 via-orange-800 to-red-900',
    textColor: 'text-amber-100',
    features: [
      { id: 'language', name: 'Dil', icon: Flame, unlocked: false, description: 'İlk kommunikasiya', position: { x: 15, y: 25 } },
      { id: 'music', name: 'Musiqi', icon: Mountain, unlocked: false, description: 'Səs sanatı', position: { x: 35, y: 45 } },
      { id: 'art', name: 'Rəsm', icon: Pickaxe, unlocked: false, description: 'Mağara rəsmləri', position: { x: 55, y: 65 } },
      { id: 'ritual', name: 'Mərasim', icon: Bone, unlocked: false, description: 'Dini ayinlər', position: { x: 75, y: 85 } },
      { id: 'burial', name: 'Dəfn', icon: TreePine, unlocked: false, description: 'Ölü dəfn etmə', position: { x: 45, y: 95 } }
    ]
  },
  {
    id: 'primitive-3',
    title: 'İlkel Çağ - 3',
    bgColor: 'from-amber-900 via-orange-800 to-red-900',
    textColor: 'text-amber-100',
    features: [
      { id: 'fishing', name: 'Balıqçılıq', icon: Flame, unlocked: false, description: 'Su məhsulları', position: { x: 25, y: 30 } },
      { id: 'clothing', name: 'Geyim', icon: Mountain, unlocked: false, description: 'Dəri paltar', position: { x: 45, y: 50 } },
      { id: 'shelter', name: 'Çadır', icon: Pickaxe, unlocked: false, description: 'Hərəkətli ev', position: { x: 65, y: 70 } },
      { id: 'medicine', name: 'Təbabət', icon: Bone, unlocked: false, description: 'Bitki dərmanları', position: { x: 85, y: 90 } },
      { id: 'navigation', name: 'Naviqasiya', icon: TreePine, unlocked: false, description: 'Ulduz xəritəsi', position: { x: 55, y: 10 } }
    ]
  },
  {
    id: 'primitive-4',
    title: 'İlkel Çağ - 4',
    bgColor: 'from-amber-900 via-orange-800 to-red-900',
    textColor: 'text-amber-100',
    features: [
      { id: 'domestication', name: 'Heyvan Tərbiyəsi', icon: Flame, unlocked: false, description: 'İt və məşşati', position: { x: 20, y: 35 } },
      { id: 'weaving', name: 'Toxuma', icon: Mountain, unlocked: false, description: 'İp və parça', position: { x: 40, y: 55 } },
      { id: 'fermentation', name: 'Mayalanma', icon: Pickaxe, unlocked: false, description: 'Qida mühafizəsi', position: { x: 60, y: 75 } },
      { id: 'boat', name: 'Qayıq', icon: Bone, unlocked: false, description: 'Su nəqliyyatı', position: { x: 80, y: 95 } },
      { id: 'calendar', name: 'Təqvim', icon: TreePine, unlocked: false, description: 'Vaxt ölçülməsi', position: { x: 50, y: 15 } }
    ]
  },
  {
    id: 'primitive-5',
    title: 'İlkel Çağ - 5',
    bgColor: 'from-amber-900 via-orange-800 to-red-900',
    textColor: 'text-amber-100',
    features: [
      { id: 'pottery_basic', name: 'Sadə Keramika', icon: Flame, unlocked: false, description: 'Gil qablar', position: { x: 30, y: 40 } },
      { id: 'trade_basic', name: 'Mübadilə', icon: Mountain, unlocked: false, description: 'Mal dəyişməsi', position: { x: 50, y: 60 } },
      { id: 'storytelling', name: 'Nağıl', icon: Pickaxe, unlocked: false, description: 'Şifahi ənənə', position: { x: 70, y: 80 } },
      { id: 'leadership', name: 'Liderlik', icon: Bone, unlocked: false, description: 'Qəbilə rəhbərliyi', position: { x: 90, y: 20 } },
      { id: 'migration', name: 'Köç', icon: TreePine, unlocked: false, description: 'Yeni torpaqlar', position: { x: 10, y: 85 } }
    ]
  },
  {
    id: 'bronze',
    title: 'Tunc Çağı',
    bgColor: 'from-yellow-700 via-amber-600 to-orange-700',
    textColor: 'text-yellow-100',
    features: [
      { id: 'bronze_tools', name: 'Tunc Aletlər', icon: Pickaxe, unlocked: false, description: 'Metal işçiliyi', position: { x: 15, y: 15 } },
      { id: 'pottery', name: 'Keramika', icon: Mountain, unlocked: false, description: 'Çömlek sanatı', position: { x: 35, y: 30 } },
      { id: 'writing', name: 'Yazı', icon: Bone, unlocked: false, description: 'İlk yazı sistemi', position: { x: 55, y: 50 } },
      { id: 'trade', name: 'Ticarət', icon: Coins, unlocked: false, description: 'Malların mübadələsi', position: { x: 75, y: 70 } },
      { id: 'wheel', name: 'Təkər', icon: Crown, unlocked: false, description: 'Nəqliyyat inqilabı', position: { x: 45, y: 85 } }
    ]
  },
  {
    id: 'iron',
    title: 'Dəmir Çağı',
    bgColor: 'from-gray-700 via-slate-600 to-zinc-700',
    textColor: 'text-gray-100',
    features: [
      { id: 'iron_tools', name: 'Dəmir Aletlər', icon: Pickaxe, unlocked: false, description: 'Güclü metal işlər', position: { x: 25, y: 25 } },
      { id: 'fortifications', name: 'Qala', icon: Mountain, unlocked: false, description: 'Müdafiə strukturları', position: { x: 45, y: 45 } },
      { id: 'currency', name: 'Pul', icon: Coins, unlocked: false, description: 'Vahid dəyər sistemi', position: { x: 65, y: 65 } },
      { id: 'roads', name: 'Yollar', icon: Footprints, unlocked: false, description: 'Nəqliyyat şəbəkəsi', position: { x: 85, y: 85 } },
      { id: 'empire', name: 'İmperiya', icon: Crown, unlocked: false, description: 'Böyük dövlətlər', position: { x: 55, y: 95 } }
    ]
  }
];

export default function City() {
  const [, navigate] = useLocation();
  const [unlockedFeatures, setUnlockedFeatures] = useState(['fire']);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [footprintTrails, setFootprintTrails] = useState<Array<{id: string, from: {x: number, y: number}, to: {x: number, y: number}}>>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const { user } = useAppContext();
  
  // İlkel çağ xəritə oyunu logu
  useEffect(() => {
    console.log('🗺️ PROGRESSIVE MAP GAME - Xəritə proqresiya oyunu');
    console.log('📍 Current location: /city');
    console.log('⚡ Map progression game mounted successfully');
  }, []);

  // Scroll handler
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const element = e.currentTarget;
    setScrollPosition(element.scrollTop);
  };

  const handleFeatureClick = (featureId: string, sectionId: string) => {
    const section = MAP_SECTIONS.find(s => s.id === sectionId);
    const feature = section?.features.find(f => f.id === featureId);
    
    if (!unlockedFeatures.includes(featureId)) {
      console.log(`🔓 Feature unlock attempted: ${featureId} in ${sectionId}`);
      
      // Özellik açma animasyonu
      const newFeatures = [...unlockedFeatures, featureId];
      setUnlockedFeatures(newFeatures);
      
      // Ayaq izi animasyonu əlavə et
      if (feature && section) {
        const lastUnlockedFeature = section.features.find(f => unlockedFeatures.includes(f.id));
        if (lastUnlockedFeature) {
          const trailId = `${lastUnlockedFeature.id}-to-${featureId}`;
          setFootprintTrails(prev => [...prev, {
            id: trailId,
            from: lastUnlockedFeature.position,
            to: feature.position
          }]);
          
          // 3 saniyə sonra ayaq izini sil
          setTimeout(() => {
            setFootprintTrails(prev => prev.filter(trail => trail.id !== trailId));
          }, 3000);
        }
      }
    }
  };

  // Proqres hesablama
  const totalFeatures = MAP_SECTIONS.reduce((acc, section) => acc + section.features.length, 0);
  const unlockedCount = unlockedFeatures.length;
  const progressPercentage = (unlockedCount / totalFeatures) * 100;

  return (
    <div className="h-screen relative overflow-hidden">
      {/* Fixed Header with Progress - Floating Over Background */}
      <div className="absolute top-0 left-0 right-0 z-30 h-16">
        <div className="flex items-center justify-between px-2 py-2 h-full">
          {/* Back Button - Icon Only */}
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              console.log('🏠 ANA SƏHİFƏYƏ DÖNÜŞ - Ana səhifəyə dönülür');
              navigate('/');
            }}
            className="bg-amber-800/80 text-amber-100 border-amber-600 hover:bg-amber-700/80 p-2"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          {/* XP and Coins Display - Pure text, no backgrounds */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1">
              <span className="text-yellow-400 text-lg">⭐</span>
              <span className="text-amber-100 font-bold text-sm">{user?.xp || 0}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Coins className="w-4 h-4 text-yellow-400" />
              <span className="text-amber-100 font-bold text-sm">{user?.coins || 0}</span>
            </div>
          </div>

          {/* Current Age Title and Progress - Same Size */}
          <div className="flex items-center space-x-3">
            <h1 className="text-base font-bold text-amber-200" style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif', fontWeight: '700', letterSpacing: '0.5px' }}>
              İlkel Çağ
            </h1>
            <div className="flex items-center space-x-2">
              <span className="text-amber-200 text-base font-bold">
                {unlockedCount}/{totalFeatures}
              </span>
              <div className="w-20 bg-stone-700/60 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-amber-500 to-orange-500 h-2 rounded-full transition-all duration-700"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Map Container - Full Screen Background */}
      <div 
        ref={containerRef}
        className="h-full overflow-y-auto"
        onScroll={handleScroll}
        style={{ 
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}
      >
        {MAP_SECTIONS.map((section, sectionIndex) => (
          <div
            key={section.id}
            className={`relative h-screen bg-gradient-to-b ${section.bgColor} ${section.textColor}`}
          >
            {/* Enhanced Section Background Elements */}
            <div className="absolute inset-0 overflow-hidden">
              {/* Background Image for First Primitive Page */}
              {section.id === 'primitive-1' ? (
                <>
                  {/* CSS-Based Primitive Cave Background */}
                  <div className="absolute inset-0 w-full h-full">
                    {/* Base gradient background */}
                    <div className="absolute inset-0 bg-gradient-to-b from-orange-900 via-red-800 to-amber-900"></div>
                    
                    {/* Textured cave walls effect */}
                    <div 
                      className="absolute inset-0 opacity-90"
                      style={{
                        background: `
                          radial-gradient(circle at 20% 30%, rgba(252, 150, 76, 0.8) 0%, transparent 40%),
                          radial-gradient(circle at 70% 20%, rgba(254, 152, 78, 0.7) 0%, transparent 35%),
                          radial-gradient(circle at 40% 80%, rgba(253, 151, 77, 0.6) 0%, transparent 45%),
                          radial-gradient(circle at 80% 70%, rgba(255, 153, 80, 0.5) 0%, transparent 30%),
                          linear-gradient(45deg, rgba(252, 150, 76, 0.3) 0%, rgba(181, 85, 42, 0.4) 50%, rgba(139, 69, 19, 0.5) 100%)
                        `
                      }}
                    ></div>
                    
                    {/* Cave texture overlay */}
                    <div 
                      className="absolute inset-0 opacity-60"
                      style={{
                        background: `
                          repeating-linear-gradient(
                            45deg,
                            transparent,
                            transparent 2px,
                            rgba(139, 69, 19, 0.1) 2px,
                            rgba(139, 69, 19, 0.1) 4px
                          ),
                          repeating-linear-gradient(
                            -45deg,
                            transparent,
                            transparent 3px,
                            rgba(160, 82, 45, 0.1) 3px,
                            rgba(160, 82, 45, 0.1) 6px
                          )
                        `
                      }}
                    ></div>
                  </div>
                </>
              ) : (
                /* Full Mountain Background for other pages */
                <div className="absolute inset-0 w-full h-full">
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1200 800" preserveAspectRatio="none">
                    {/* Multiple Mountain Layers */}
                    <path 
                      d={`M0,800 L${150 + sectionIndex * 30},${400 - sectionIndex * 20} L${300 + sectionIndex * 40},${500 + sectionIndex * 15} L${450 - sectionIndex * 20},${300 + sectionIndex * 25} L${600 + sectionIndex * 35},${450 - sectionIndex * 30} L${750 - sectionIndex * 15},${250 + sectionIndex * 40} L${900 + sectionIndex * 25},${380 - sectionIndex * 25} L${1050 - sectionIndex * 30},${320 + sectionIndex * 35} L1200,${400 + sectionIndex * 20} L1200,800 Z`}
                      fill="rgba(0,0,0,0.7)" 
                    />
                    <path 
                      d={`M0,800 L${100 + sectionIndex * 40},${500 - sectionIndex * 30} L${250 + sectionIndex * 20},${600 + sectionIndex * 20} L${400 - sectionIndex * 25},${400 + sectionIndex * 30} L${550 + sectionIndex * 30},${550 - sectionIndex * 35} L${700 - sectionIndex * 20},${350 + sectionIndex * 45} L${850 + sectionIndex * 35},${480 - sectionIndex * 30} L${1000 - sectionIndex * 25},${420 + sectionIndex * 40} L1200,${500 + sectionIndex * 25} L1200,800 Z`}
                      fill="rgba(0,0,0,0.5)" 
                    />
                    <path 
                      d={`M0,800 L${80 + sectionIndex * 50},${600 - sectionIndex * 40} L${200 + sectionIndex * 30},${700 + sectionIndex * 25} L${350 - sectionIndex * 35},${500 + sectionIndex * 35} L${500 + sectionIndex * 40},${650 - sectionIndex * 40} L${650 - sectionIndex * 30},${450 + sectionIndex * 50} L${800 + sectionIndex * 45},${580 - sectionIndex * 35} L${950 - sectionIndex * 35},${520 + sectionIndex * 45} L1200,${600 + sectionIndex * 30} L1200,800 Z`}
                      fill="rgba(0,0,0,0.3)" 
                    />
                  </svg>
                </div>
              )}

              {/* Section-specific Background Elements */}
              {section.id.startsWith('primitive') && (
                <>
                  {/* Mamut Rəsmlər - Cave Paintings */}
                  <div className="absolute top-32 left-20">
                    <svg width="80" height="60" viewBox="0 0 80 60" className="opacity-60">
                      {/* Mamut silueti */}
                      <path d="M10,45 Q5,40 8,35 Q12,30 20,32 Q25,28 35,30 Q45,28 55,32 Q65,30 70,35 Q75,40 70,45 Q65,50 60,48 Q55,52 45,50 Q35,52 25,50 Q15,52 10,45 Z" fill="#8B4513" stroke="#654321" strokeWidth="2"/>
                      {/* Mamut başı */}
                      <circle cx="15" cy="38" r="8" fill="#8B4513" stroke="#654321" strokeWidth="1"/>
                      {/* Hortum */}
                      <path d="M8,42 Q5,45 3,48 Q2,50 4,52" fill="none" stroke="#8B4513" strokeWidth="3"/>
                      {/* Dişlər */}
                      <path d="M10,45 L8,52" stroke="#F5DEB3" strokeWidth="2"/>
                      <path d="M12,45 L10,52" stroke="#F5DEB3" strokeWidth="2"/>
                    </svg>
                  </div>
                  
                  {/* İnsan Əl İzləri - Hand Prints */}
                  <div className="absolute top-40 right-32">
                    <svg width="60" height="40" viewBox="0 0 60 40" className="opacity-50">
                      <path d="M20,10 L25,5 L30,8 L32,15 L30,20 L25,25 L20,22 L15,20 L12,15 L15,10 Z" fill="#8B4513"/>
                      <path d="M40,15 L45,10 L50,13 L52,20 L50,25 L45,30 L40,27 L35,25 L32,20 L35,15 Z" fill="#A0522D"/>
                    </svg>
                  </div>
                  
                  {/* Mağara Rəsmi - Av Səhnəsi */}
                  <div className="absolute top-24 left-1/2">
                    <svg width="100" height="50" viewBox="0 0 100 50" className="opacity-55">
                      {/* İnsan siluetləri */}
                      <path d="M20,35 L25,20 L30,35 M25,25 L35,30" stroke="#8B4513" strokeWidth="2" fill="none"/>
                      <circle cx="25" cy="18" r="3" fill="#8B4513"/>
                      {/* Nizə */}
                      <path d="M30,25 L45,20 M40,18 L42,22" stroke="#654321" strokeWidth="2" fill="none"/>
                      {/* Heyvan */}
                      <ellipse cx="70" cy="32" rx="15" ry="8" fill="#8B4513"/>
                      <circle cx="60" cy="28" r="4" fill="#8B4513"/>
                      <path d="M55,30 L50,32" stroke="#8B4513" strokeWidth="2"/>
                    </svg>
                  </div>
                  
                  {/* Qaya Üzərində Heyvan Rəsmlər */}
                  <div className="absolute bottom-40 left-1/4">
                    <svg width="70" height="45" viewBox="0 0 70 45" className="opacity-50">
                      {/* Bizon */}
                      <path d="M15,30 Q10,25 15,20 Q25,18 35,22 Q45,20 50,25 Q55,30 50,35 Q40,38 30,36 Q20,38 15,30 Z" fill="#654321"/>
                      <circle cx="48" cy="26" r="4" fill="#654321"/>
                      {/* Buynuzlar */}
                      <path d="M52,22 L55,18" stroke="#8B4513" strokeWidth="2"/>
                      <path d="M50,22 L53,18" stroke="#8B4513" strokeWidth="2"/>
                    </svg>
                  </div>
                  
                  {/* Multiple Smoking Fires */}
                  <div className="absolute bottom-16 left-16">
                    <div className="w-5 h-5 bg-orange-500 rounded-full animate-pulse"></div>
                    <div className="w-1 h-20 bg-gradient-to-t from-orange-500 via-orange-300 to-transparent opacity-70 ml-2 animate-pulse"></div>
                  </div>
                  <div className="absolute bottom-32 right-24">
                    <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
                    <div className="w-1 h-16 bg-gradient-to-t from-red-500 via-red-300 to-transparent opacity-60 ml-1.5 animate-pulse"></div>
                  </div>
                  
                  {/* Cave Entrances with Rock Art */}
                  <div className="absolute bottom-20 left-1/4 w-20 h-14 bg-black rounded-t-full border-2 border-stone-700 shadow-inner relative">
                    {/* Mağara divarında kiçik rəsm */}
                    <div className="absolute top-2 left-2 w-4 h-3 opacity-40">
                      <svg viewBox="0 0 16 12" className="w-full h-full">
                        <circle cx="8" cy="6" r="5" fill="#8B4513"/>
                        <circle cx="6" cy="4" r="1" fill="#654321"/>
                      </svg>
                    </div>
                  </div>
                  <div className="absolute bottom-24 right-1/3 w-16 h-10 bg-black rounded-t-full border-2 border-stone-700 shadow-inner"></div>
                  
                  {/* Primitive Tools and Animal Bones */}
                  <div className="absolute bottom-12 left-1/3">
                    <div className="flex space-x-3 opacity-60">
                      <div className="w-2 h-10 bg-amber-700 rounded transform rotate-15"></div>
                      <div className="w-8 h-2 bg-stone-300 rounded transform -rotate-12"></div>
                      <div className="w-4 h-8 bg-stone-100 rounded-full"></div>
                    </div>
                  </div>
                  
                  {/* Animal Silhouettes - Mamut shadow */}
                  <div className="absolute bottom-28 left-1/5">
                    <svg width="40" height="25" viewBox="0 0 40 25" className="opacity-30">
                      <ellipse cx="20" cy="18" rx="18" ry="6" fill="black"/>
                      <circle cx="8" cy="12" r="5" fill="black"/>
                      <path d="M3,15 Q1,18 2,20" stroke="black" strokeWidth="2" fill="none"/>
                    </svg>
                  </div>
                </>
              )}

              {section.id === 'bronze' && (
                <>
                  {/* Bronze Age Elements */}
                  <div className="absolute bottom-16 left-1/4 w-8 h-8 bg-yellow-600 rounded-full opacity-70"></div>
                  <div className="absolute bottom-24 right-1/3 w-6 h-6 bg-amber-500 rounded-full opacity-60"></div>
                </>
              )}

              {section.id === 'iron' && (
                <>
                  {/* Iron Age Elements */}
                  <div className="absolute bottom-20 left-1/5 w-10 h-10 bg-gray-600 rounded opacity-70"></div>
                  <div className="absolute bottom-28 right-1/4 w-8 h-8 bg-slate-500 rounded opacity-60"></div>
                </>
              )}
            </div>

            {/* Section Title - Hidden for cleaner look */}
            <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-center z-20 opacity-0">
              <h2 className="text-4xl font-bold font-serif mb-2">{section.title}</h2>
              <div className="w-32 h-1 bg-current opacity-50 mx-auto"></div>
            </div>

            {/* Feature Map Area */}
            <div className="relative w-full h-full min-h-screen p-8 pt-24">
              {/* Footprint Trail Connections */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
                {section.features.map((feature, index) => {
                  if (index === 0) return null;
                  const prevFeature = section.features[index - 1];
                  const isCurrentUnlocked = unlockedFeatures.includes(feature.id);
                  const isPrevUnlocked = unlockedFeatures.includes(prevFeature.id);
                  
                  // Calculate distance and create footprint trail
                  const dx = feature.position.x - prevFeature.position.x;
                  const dy = feature.position.y - prevFeature.position.y;
                  const distance = Math.sqrt(dx * dx + dy * dy);
                  const numFootprints = Math.max(8, Math.floor(distance / 4)); // Daha çox ayaq izi
                  
                  const footprints = [];
                  for (let i = 1; i < numFootprints; i++) {
                    const t = i / numFootprints;
                    const x = prevFeature.position.x + dx * t;
                    const y = prevFeature.position.y + dy * t;
                    
                    // Alternating left and right footprints - daha geniş
                    const offsetX = (i % 2 === 0 ? -1 : 1) * 1.2;
                    const offsetY = -0.3;
                    
                    footprints.push(
                      <g key={`footprint-${feature.id}-${i}`}>
                        {/* Footprint shape - oval - ORTA BÖYÜK */}
                        <ellipse
                          cx={`${x + offsetX}%`}
                          cy={`${y + offsetY}%`}
                          rx="12"
                          ry="18"
                          fill={isPrevUnlocked && isCurrentUnlocked ? "#FFFFFF" : "#808080"}
                          stroke={isPrevUnlocked && isCurrentUnlocked ? "#E0E0E0" : "#696969"}
                          strokeWidth="2"
                          transform={`rotate(${Math.atan2(dy, dx) * 180 / Math.PI + (i % 2 === 0 ? -15 : 15)})`}
                          className={isPrevUnlocked && isCurrentUnlocked ? "animate-pulse" : ""}
                        />
                        {/* Toe marks - ORTA */}
                        <circle
                          cx={`${x + offsetX}%`}
                          cy={`${y + offsetY - 2}%`}
                          r="3"
                          fill={isPrevUnlocked && isCurrentUnlocked ? "#F0F0F0" : "#A0A0A0"}
                        />
                        {/* Əlavə detay - topuq izi - ORTA */}
                        <circle
                          cx={`${x + offsetX}%`}
                          cy={`${y + offsetY + 4}%`}
                          r="2.5"
                          fill={isPrevUnlocked && isCurrentUnlocked ? "#E8E8E8" : "#909090"}
                        />
                      </g>
                    );
                  }
                  
                  return footprints;
                })}
              </svg>

              {/* Footprint Trails */}
              {footprintTrails.map((trail) => (
                <svg key={trail.id} className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 7 }}>
                  <line
                    x1={`${trail.from.x}%`}
                    y1={`${trail.from.y}%`}
                    x2={`${trail.to.x}%`}
                    y2={`${trail.to.y}%`}
                    stroke="rgba(255, 255, 255, 0.8)"
                    strokeWidth="2"
                    strokeDasharray="5,5"
                    className="animate-ping"
                  />
                  {/* Footprint Icons */}
                  <circle cx={`${trail.to.x}%`} cy={`${trail.to.y}%`} r="4" fill="rgba(255, 255, 255, 0.9)" className="animate-bounce" />
                </svg>
              ))}

              {/* Feature Cards */}
              {section.features.map((feature) => {
                const IconComponent = feature.icon;
                const isUnlocked = unlockedFeatures.includes(feature.id);
                
                return (
                  <div
                    key={feature.id}
                    onClick={() => handleFeatureClick(feature.id, section.id)}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-500 hover:scale-110"
                    style={{ 
                      left: `${feature.position.x}%`, 
                      top: `${feature.position.y}%`,
                      zIndex: 10
                    }}
                  >
                    <div
                      className={`
                        relative w-24 h-16 rounded-lg border-2 transition-all duration-300 transform
                        ${isUnlocked 
                          ? 'bg-amber-600 border-amber-400 shadow-lg shadow-orange-500/50' 
                          : 'bg-stone-800 border-stone-600 hover:border-stone-500'
                        }
                        shadow-inner
                      `}
                    >
                      {/* Stone Texture Overlay */}
                      <div className="absolute inset-0 rounded-lg opacity-30 bg-gradient-to-br from-transparent via-stone-400/20 to-stone-800/40"></div>
                      
                      {/* Lock Overlay - Transparent */}
                      {!isUnlocked && (
                        <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                          <div className="w-5 h-5 border-2 border-stone-400 rounded bg-stone-600/80 shadow-inner backdrop-blur-sm"></div>
                        </div>
                      )}
                      
                      <div className="relative flex flex-col items-center justify-center h-full p-2 text-center">
                        <IconComponent className={`w-6 h-6 ${isUnlocked ? 'text-yellow-100 drop-shadow-lg' : 'text-stone-400'}`} />
                      </div>

                      {/* Fire Glow Effect for Unlocked Cards */}
                      {isUnlocked && (
                        <>
                          <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-orange-500/20 via-red-500/20 to-amber-500/20 animate-pulse"></div>
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-amber-200 shadow-lg">
                            <span className="text-white text-xs font-bold">✓</span>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Feature Name Tooltip */}
                    <div className={`
                      absolute top-full mt-2 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap
                      ${isUnlocked ? 'bg-amber-600 text-white' : 'bg-stone-700 text-stone-300'}
                    `}>
                      {feature.name}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Future Ages Preview */}
        <div className="relative min-h-screen bg-gradient-to-b from-purple-900 via-indigo-900 to-blue-900 text-purple-100">
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h2 className="text-4xl font-bold font-serif mb-4">🔮 Gələcək Çağlar</h2>
              <p className="text-lg opacity-80">Daha çox mərhələ yolda...</p>
              <div className="mt-8 grid grid-cols-2 gap-4 max-w-md">
                <div className="bg-purple-800/50 p-4 rounded-lg border border-purple-600">
                  <Crown className="w-8 h-8 mx-auto mb-2 text-purple-300" />
                  <p className="text-sm">Antik Dövr</p>
                </div>
                <div className="bg-indigo-800/50 p-4 rounded-lg border border-indigo-600">
                  <Flame className="w-8 h-8 mx-auto mb-2 text-indigo-300" />
                  <p className="text-sm">Orta Əsr</p>
                </div>
                <div className="bg-blue-800/50 p-4 rounded-lg border border-blue-600">
                  <Mountain className="w-8 h-8 mx-auto mb-2 text-blue-300" />
                  <p className="text-sm">Renessans</p>
                </div>
                <div className="bg-cyan-800/50 p-4 rounded-lg border border-cyan-600">
                  <Pickaxe className="w-8 h-8 mx-auto mb-2 text-cyan-300" />
                  <p className="text-sm">Müasir Dövr</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}