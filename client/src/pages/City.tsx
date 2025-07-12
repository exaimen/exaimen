import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Flame, Mountain, Pickaxe, Bone, TreePine, Footprints, Crown, Coins } from 'lucide-react';
import { useLocation } from 'wouter';
import { useAppContext } from '@/context/AppContext';

// Xəritə bölümləri və özelliklər
const MAP_SECTIONS = [
  {
    id: 'primitive',
    title: 'İlkel Çağ',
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
              {/* Full Mountain Background */}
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

              {/* Section-specific Background Elements */}
              {section.id === 'primitive' && (
                <>
                  {/* Multiple Smoking Fires */}
                  <div className="absolute bottom-16 left-16">
                    <div className="w-5 h-5 bg-orange-500 rounded-full animate-pulse"></div>
                    <div className="w-1 h-20 bg-gradient-to-t from-orange-500 via-orange-300 to-transparent opacity-70 ml-2 animate-pulse"></div>
                  </div>
                  <div className="absolute bottom-32 right-24">
                    <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
                    <div className="w-1 h-16 bg-gradient-to-t from-red-500 via-red-300 to-transparent opacity-60 ml-1.5 animate-pulse"></div>
                  </div>
                  <div className="absolute bottom-48 left-1/2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
                    <div className="w-1 h-12 bg-gradient-to-t from-yellow-500 via-yellow-300 to-transparent opacity-50 ml-1 animate-pulse"></div>
                  </div>
                  
                  {/* Cave Entrances */}
                  <div className="absolute bottom-20 left-1/4 w-20 h-14 bg-black rounded-t-full border-2 border-stone-700 shadow-inner"></div>
                  <div className="absolute bottom-24 right-1/3 w-16 h-10 bg-black rounded-t-full border-2 border-stone-700 shadow-inner"></div>
                  <div className="absolute bottom-36 left-2/3 w-12 h-8 bg-black rounded-t-full border-2 border-stone-700 shadow-inner"></div>
                  
                  {/* Primitive Tools and Animal Bones */}
                  <div className="absolute bottom-12 left-1/3">
                    <div className="flex space-x-3 opacity-60">
                      <div className="w-2 h-10 bg-amber-700 rounded transform rotate-15"></div>
                      <div className="w-8 h-2 bg-stone-300 rounded transform -rotate-12"></div>
                      <div className="w-4 h-8 bg-stone-100 rounded-full"></div>
                    </div>
                  </div>
                  <div className="absolute bottom-8 right-1/4">
                    <div className="flex space-x-2 opacity-50">
                      <div className="w-3 h-6 bg-stone-200 rounded transform rotate-45"></div>
                      <div className="w-6 h-3 bg-amber-600 rounded transform -rotate-30"></div>
                    </div>
                  </div>
                  
                  {/* Animal Silhouettes */}
                  <div className="absolute bottom-28 left-1/5 w-8 h-6 bg-black/40 rounded-full transform rotate-12"></div>
                  <div className="absolute bottom-40 right-1/5 w-6 h-4 bg-black/30 rounded-full transform -rotate-20"></div>
                  
                  {/* Footprint Trail on Ground */}
                  <div className="absolute bottom-4 left-10 flex space-x-4 opacity-40">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="w-2 h-3 bg-stone-600 rounded-full transform rotate-12" style={{ marginLeft: `${i * 2}px` }}></div>
                    ))}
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
                        {/* Ayaqqapı forması - Boot shape */}
                        <path
                          d={`M${x + offsetX - 8},${y + offsetY - 5} 
                              L${x + offsetX + 8},${y + offsetY - 5} 
                              L${x + offsetX + 10},${y + offsetY + 5} 
                              L${x + offsetX + 8},${y + offsetY + 15} 
                              L${x + offsetX - 8},${y + offsetY + 15} 
                              L${x + offsetX - 10},${y + offsetY + 5} 
                              Z`}
                          fill={isPrevUnlocked && isCurrentUnlocked ? "#FFFFFF" : "#808080"}
                          stroke={isPrevUnlocked && isCurrentUnlocked ? "#E0E0E0" : "#696969"}
                          strokeWidth="2"
                          transform={`rotate(${Math.atan2(dy, dx) * 180 / Math.PI + (i % 2 === 0 ? -15 : 15)} ${x + offsetX} ${y + offsetY})`}
                          className={isPrevUnlocked && isCurrentUnlocked ? "animate-pulse" : ""}
                        />
                        {/* Ayaqqapının altı - sole pattern */}
                        <rect
                          x={`${x + offsetX - 6}%`}
                          y={`${y + offsetY + 2}%`}
                          width="12"
                          height="2"
                          fill={isPrevUnlocked && isCurrentUnlocked ? "#F0F0F0" : "#A0A0A0"}
                          transform={`rotate(${Math.atan2(dy, dx) * 180 / Math.PI + (i % 2 === 0 ? -15 : 15)} ${x + offsetX} ${y + offsetY})`}
                        />
                        {/* Ayaqqapının topuq hissəsi - heel */}
                        <rect
                          x={`${x + offsetX - 4}%`}
                          y={`${y + offsetY + 8}%`}
                          width="8"
                          height="3"
                          fill={isPrevUnlocked && isCurrentUnlocked ? "#E8E8E8" : "#909090"}
                          transform={`rotate(${Math.atan2(dy, dx) * 180 / Math.PI + (i % 2 === 0 ? -15 : 15)} ${x + offsetX} ${y + offsetY})`}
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
                      
                      {/* Lock Overlay */}
                      {!isUnlocked && (
                        <div className="absolute inset-0 bg-black/70 rounded-lg flex items-center justify-center">
                          <div className="w-5 h-5 border-2 border-stone-400 rounded bg-stone-600 shadow-inner"></div>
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