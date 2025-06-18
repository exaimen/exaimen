import React, { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Play } from "lucide-react";
import { useAppContext } from "@/context/AppContext";

interface SharedTopic {
  id: number;
  userId: number;
  topicId: number;
  title: string;
  description?: string;
  coverImageUrl?: string;
  cardCount: number;
  studyCount: number;
  likeCount: number;
  saveCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  user: {
    id: number;
    username: string;
    displayName: string;
    avatarUrl?: string;
  };
}

export default function Explore() {
  const { currentUser } = useAppContext();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const carouselRef = useRef<HTMLDivElement>(null);

  // Paylaşılan konuları getir
  const { 
    data: sharedTopics = [], 
    isLoading: isLoadingTopics 
  } = useQuery<SharedTopic[]>({
    queryKey: ["/api/shared-topics"],
  });

  // Arama filtresi
  const filteredTopics = React.useMemo(() => {
    if (!searchQuery.trim()) return sharedTopics;
    
    const query = searchQuery.toLowerCase();
    return sharedTopics.filter(topic => 
      topic.title.toLowerCase().includes(query) ||
      topic.description?.toLowerCase().includes(query) ||
      topic.user.displayName.toLowerCase().includes(query)
    );
  }, [sharedTopics, searchQuery]);

  // Auto-slide effect (5 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      if (filteredTopics.length > 0) {
        setCurrentIndex((prev) => (prev + 1) % Math.min(filteredTopics.length, 10));
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [filteredTopics.length]);

  // Reset carousel index when search changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [searchQuery]);

  // Carousel navigation
  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % Math.min(filteredTopics.length, 10));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + Math.min(filteredTopics.length, 10)) % Math.min(filteredTopics.length, 10));
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  // Handle study action
  const handleStudyTopic = async (topicId: number) => {
    try {
      // Trigger study for this shared topic
      console.log('Starting study for shared topic:', topicId);
      // You can implement the study logic here
    } catch (error) {
      console.error('Error starting study:', error);
    }
  };

  if (isLoadingTopics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">Paylaşımlar yükleniyor...</p>
        </div>
      </div>
    );
  }

  const featuredTopics = filteredTopics.slice(0, 10);
  const regularTopics = filteredTopics.slice(10);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900 overflow-hidden">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header with EXAIMEN title and search */}
        <div className="flex justify-between items-center mb-12">
          {/* EXAIMEN Title - Left */}
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
            EXAIMEN
          </h1>
          
          {/* Search Bar - Right */}
          <div className="relative w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl leading-5 bg-white dark:bg-gray-800 dark:border-gray-600 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg"
              placeholder="Konu, kart veya kullanıcı ara..."
            />
          </div>
        </div>

        {/* 3D Carousel for Featured Topics */}
        {featuredTopics.length > 0 && (
          <div className="mb-16">
            
            <div className="relative w-full h-80 flex items-center justify-center overflow-visible">
              <div 
                ref={carouselRef}
                className="relative w-full h-full flex items-center justify-center"
                style={{ perspective: '1500px' }}
              >
                {featuredTopics.slice(0, 10).map((topic, index) => {
                  const offset = index - currentIndex;
                  const absOffset = Math.abs(offset);
                  
                  let transform = '';
                  let zIndex = 10;
                  let scale = 1;
                  let opacity = 1;
                  
                  if (offset === 0) {
                    // Center card - Front and prominent
                    transform = 'translateX(0px) translateZ(100px) rotateY(0deg)';
                    scale = 1.2;
                    zIndex = 20;
                  } else if (offset === 1 || offset === -4 || offset === -3 || offset === -2) {
                    // Right side - Behind center
                    transform = 'translateX(250px) translateZ(-150px) rotateY(-35deg)';
                    scale = 0.8;
                    opacity = 0.6;
                    zIndex = 5;
                  } else if (offset === -1 || offset === 4 || offset === 3 || offset === 2) {
                    // Left side - Behind center
                    transform = 'translateX(-250px) translateZ(-150px) rotateY(35deg)';
                    scale = 0.8;
                    opacity = 0.6;
                    zIndex = 5;
                  } else {
                    // Hidden cards
                    opacity = 0;
                    transform = 'translateX(0px) translateZ(-300px)';
                    scale = 0.4;
                    zIndex = 1;
                  }
                  
                  return (
                    <motion.div
                      key={topic.id}
                      className="absolute w-64 h-64 cursor-pointer"
                      style={{
                        transform,
                        zIndex,
                        opacity,
                      }}
                      animate={{ 
                        scale,
                        opacity,
                      }}
                      transition={{ 
                        duration: 0.5,
                        ease: "easeInOut"
                      }}
                      onClick={() => goToSlide(index)}
                    >
                      <Card className="w-full h-full overflow-hidden hover:shadow-2xl transition-all duration-300 group">
                        <div 
                          className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 relative cursor-pointer"
                          onClick={() => handleStudyTopic(topic.topicId)}
                        >
                          {topic.coverImageUrl ? (
                            <img 
                              src={topic.coverImageUrl} 
                              alt={topic.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600" />
                          )}
                          
                          {/* Overlay with topic info */}
                          <div className="absolute inset-0 bg-black bg-opacity-40 flex flex-col justify-end p-4 group-hover:bg-opacity-30 transition-all">
                            <h3 className="text-white font-bold text-lg mb-1 line-clamp-2">
                              {topic.title}
                            </h3>
                            <div className="flex items-center justify-between text-white text-sm">
                              <span>{topic.cardCount} kart</span>
                              <span>{topic.studyCount} çalışma</span>
                            </div>
                          </div>
                          
                          {/* Play button overlay */}
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="bg-white bg-opacity-90 rounded-full p-3">
                              <Play className="h-8 w-8 text-blue-600" />
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Carousel indicators */}
            <div className="flex justify-center mt-6 space-x-2">
              {featuredTopics.slice(0, 10).map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentIndex 
                      ? 'bg-blue-600 w-6' 
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Regular Topics Grid */}
        {regularTopics.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-center mb-8 text-gray-900 dark:text-white">
              Diğer Paylaşımlar
            </h2>
            
            <div className="grid grid-cols-4 gap-4">
              {regularTopics.map((topic) => (
                <Card 
                  key={topic.id} 
                  className="aspect-square overflow-hidden hover:shadow-lg transition-all cursor-pointer group"
                  onClick={() => handleStudyTopic(topic.topicId)}
                >
                  <div className="w-full h-full relative">
                    {topic.coverImageUrl ? (
                      <img 
                        src={topic.coverImageUrl} 
                        alt={topic.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-green-500 to-blue-600" />
                    )}
                    
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-black bg-opacity-40 flex flex-col justify-end p-3 group-hover:bg-opacity-30 transition-all">
                      <h3 className="text-white font-semibold text-sm mb-1 line-clamp-2">
                        {topic.title}
                      </h3>
                      <div className="flex items-center justify-between text-white text-xs">
                        <span>{topic.cardCount} kart</span>
                        <span>{topic.studyCount} çalışma</span>
                      </div>
                    </div>
                    
                    {/* Play button overlay */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-white bg-opacity-90 rounded-full p-2">
                        <Play className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {filteredTopics.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
              {searchQuery ? "Arama sonucu bulunamadı" : "Henüz paylaşım yok"}
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              {searchQuery ? 
                "Arama teriminizi değiştirip tekrar deneyin" : 
                "İlk paylaşımı yapan sen ol!"
              }
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Aramayı Temizle
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}