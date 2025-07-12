import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Flame, Mountain, Pickaxe, Bone, TreePine, Footprints, Crown, Coins } from 'lucide-react';
import { useLocation } from 'wouter';

// Xəritə bölümləri və özelliklər
const MAP_SECTIONS = [
  {
    id: 'primitive',
    title: 'İlkel Çağ',
    bgColor: 'from-amber-900 via-orange-800 to-red-900',
    textColor: 'text-amber-100',
    features: [
      { id: 'fire', name: 'Odun Tonqalı', icon: Flame, unlocked: true, description: 'İlk ateş teknolojisi', position: { x: 20, y: 80 } },
      { id: 'cave', name: 'Mağara Barınağı', icon: Mountain, unlocked: false, description: 'Güvenli barınak', position: { x: 40, y: 60 } },
      { id: 'tools', name: 'Daş Aletlər', icon: Pickaxe, unlocked: false, description: 'İlkel araçlar', position: { x: 60, y: 40 } },
      { id: 'hunt', name: 'Av Sistemi', icon: Bone, unlocked: false, description: 'Hayvan avcılığı', position: { x: 80, y: 20 } },
      { id: 'agriculture', name: 'Əkinçilik', icon: TreePine, unlocked: false, description: 'İlk əkinçilik', position: { x: 50, y: 10 } }
    ]
  },
  {
    id: 'bronze',
    title: 'Tunc Çağı',
    bgColor: 'from-yellow-700 via-amber-600 to-orange-700',
    textColor: 'text-yellow-100',
    features: [
      { id: 'bronze_tools', name: 'Tunc Aletlər', icon: Pickaxe, unlocked: false, description: 'Metal işçiliyi', position: { x: 15, y: 85 } },
      { id: 'pottery', name: 'Keramika', icon: Mountain, unlocked: false, description: 'Çömlek sanatı', position: { x: 35, y: 70 } },
      { id: 'writing', name: 'Yazı', icon: Bone, unlocked: false, description: 'İlk yazı sistemi', position: { x: 55, y: 50 } },
      { id: 'trade', name: 'Ticarət', icon: Coins, unlocked: false, description: 'Malların mübadələsi', position: { x: 75, y: 30 } },
      { id: 'wheel', name: 'Təkər', icon: Crown, unlocked: false, description: 'Nəqliyyat inqilabı', position: { x: 45, y: 15 } }
    ]
  },
  {
    id: 'iron',
    title: 'Dəmir Çağı',
    bgColor: 'from-gray-700 via-slate-600 to-zinc-700',
    textColor: 'text-gray-100',
    features: [
      { id: 'iron_tools', name: 'Dəmir Aletlər', icon: Pickaxe, unlocked: false, description: 'Güclü metal işlər', position: { x: 25, y: 75 } },
      { id: 'fortifications', name: 'Qala', icon: Mountain, unlocked: false, description: 'Müdafiə strukturları', position: { x: 45, y: 55 } },
      { id: 'currency', name: 'Pul', icon: Coins, unlocked: false, description: 'Vahid dəyər sistemi', position: { x: 65, y: 35 } },
      { id: 'roads', name: 'Yollar', icon: Footprints, unlocked: false, description: 'Nəqliyyat şəbəkəsi', position: { x: 85, y: 15 } },
      { id: 'empire', name: 'İmperiya', icon: Crown, unlocked: false, description: 'Böyük dövlətlər', position: { x: 55, y: 5 } }
    ]
  }
];

export default function City() {
  const [, navigate] = useLocation();
  const [unlockedFeatures, setUnlockedFeatures] = useState(['fire']);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [footprintTrails, setFootprintTrails] = useState<Array<{id: string, from: {x: number, y: number}, to: {x: number, y: number}}>>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  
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
      {/* Fixed Header with Progress */}
      <div className="absolute top-0 left-0 right-0 z-30 bg-black/80 backdrop-blur-sm border-b border-amber-800">
        <div className="flex items-center justify-between p-4">
          {/* Back Button */}
          <Button 
            variant="outline" 
            onClick={() => {
              console.log('🏠 ANA SƏHİFƏYƏ DÖNÜŞ - Ana səhifəyə dönülür');
              navigate('/');
            }}
            className="bg-amber-800/80 text-amber-100 border-amber-600 hover:bg-amber-700/80"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Ana Səhifə
          </Button>

          {/* Current Age Title */}
          <h1 className="text-xl font-bold text-amber-200 font-serif">
            🗺️ Medeniyet Xəritəsi
          </h1>

          {/* Progress Bar */}
          <div className="flex items-center space-x-3">
            <span className="text-amber-200 text-sm">
              {unlockedCount}/{totalFeatures}
            </span>
            <div className="w-32 bg-stone-700 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-amber-500 to-orange-500 h-3 rounded-full transition-all duration-700"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Map Container */}
      <div 
        ref={containerRef}
        className="h-full overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-amber-600"
        onScroll={handleScroll}
        style={{ paddingTop: '80px' }}
      >
        {MAP_SECTIONS.map((section, sectionIndex) => (
          <div
            key={section.id}
            className={`relative min-h-screen bg-gradient-to-b ${section.bgColor} ${section.textColor}`}
          >
            {/* Section Background Elements */}
            <div className="absolute inset-0 overflow-hidden">
              {/* Dynamic Mountain Silhouettes */}
              <div className="absolute bottom-0 w-full h-1/2 bg-gradient-to-t from-black/60 via-black/30 to-transparent">
                <svg className="absolute bottom-0 w-full h-full" viewBox="0 0 1200 300" preserveAspectRatio="none">
                  <path 
                    d={`M0,300 L${200 + sectionIndex * 50},${150 - sectionIndex * 20} L${400 + sectionIndex * 30},${200 + sectionIndex * 10} L${600 - sectionIndex * 40},${100 + sectionIndex * 15} L${800 + sectionIndex * 20},${180 - sectionIndex * 25} L${1000 - sectionIndex * 10},${120 + sectionIndex * 30} L1200,${160 + sectionIndex * 20} L1200,300 Z`}
                    fill="rgba(0,0,0,0.6)" 
                  />
                </svg>
              </div>

              {/* Section-specific Background Elements */}
              {section.id === 'primitive' && (
                <>
                  {/* Smoking Fires */}
                  <div className="absolute bottom-20 left-20">
                    <div className="w-4 h-4 bg-orange-500 rounded-full animate-pulse"></div>
                    <div className="w-1 h-16 bg-gradient-to-t from-orange-500 to-transparent opacity-60 ml-1.5"></div>
                  </div>
                  <div className="absolute bottom-32 right-32">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <div className="w-1 h-12 bg-gradient-to-t from-red-500 to-transparent opacity-50 ml-1"></div>
                  </div>
                  {/* Cave Entrances */}
                  <div className="absolute bottom-24 left-1/3 w-16 h-12 bg-black rounded-t-full border-2 border-stone-700"></div>
                  <div className="absolute bottom-28 right-1/4 w-12 h-8 bg-black rounded-t-full border-2 border-stone-700"></div>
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

            {/* Section Title */}
            <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-center z-20">
              <h2 className="text-4xl font-bold font-serif mb-2">{section.title}</h2>
              <div className="w-32 h-1 bg-current opacity-50 mx-auto"></div>
            </div>

            {/* Feature Map Area */}
            <div className="relative w-full h-full min-h-screen p-8 pt-24">
              {/* Road Connections */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 5 }}>
                {section.features.map((feature, index) => {
                  if (index === 0) return null;
                  const prevFeature = section.features[index - 1];
                  return (
                    <line
                      key={`road-${feature.id}`}
                      x1={`${prevFeature.position.x}%`}
                      y1={`${prevFeature.position.y}%`}
                      x2={`${feature.position.x}%`}
                      y2={`${feature.position.y}%`}
                      stroke="rgba(139, 69, 19, 0.6)"
                      strokeWidth="3"
                      strokeDasharray="10,5"
                      className="animate-pulse"
                    />
                  );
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
                        relative w-20 h-20 rounded-xl border-3 transition-all duration-300 transform
                        ${isUnlocked 
                          ? 'bg-gradient-to-br from-amber-400 to-orange-500 border-yellow-300 shadow-lg shadow-amber-500/50 animate-pulse' 
                          : 'bg-gradient-to-br from-stone-700 to-stone-800 border-stone-600 hover:border-stone-500'
                        }
                      `}
                    >
                      {/* Lock Overlay */}
                      {!isUnlocked && (
                        <div className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center">
                          <div className="w-6 h-6 border-2 border-stone-400 rounded bg-stone-600"></div>
                        </div>
                      )}
                      
                      <div className="flex flex-col items-center justify-center h-full p-2 text-center">
                        <IconComponent className={`w-8 h-8 ${isUnlocked ? 'text-white' : 'text-stone-400'}`} />
                      </div>

                      {/* Unlock Checkmark */}
                      {isUnlocked && (
                        <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center border-2 border-white">
                          <span className="text-white text-xs font-bold">✓</span>
                        </div>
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