import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import PostCard from "@/components/social/PostCard";
import { useAppContext } from "@/context/AppContext";
import { type Post } from "@shared/schema";
import { Loader2, Search, Heart, MessageCircle, Share2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

// Featured Post Interface for Carousel
interface FeaturedPost extends Post {
  featured?: boolean;
  user?: any; // Temporary fix for user data
}

export default function Explore() {
  const { currentUser } = useAppContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentCarouselIndex, setCurrentCarouselIndex] = useState(0);
  const [animationTrigger, setAnimationTrigger] = useState(0);
  const [previousCarouselIndex, setPreviousCarouselIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const autoSlideInterval = useRef<NodeJS.Timeout | null>(null);

  // Get all posts for the social media feed
  const { 
    data: allPosts = [], 
    isLoading: isLoadingPosts 
  } = useQuery({
    queryKey: ["/api/posts"],
  });

  // Featured posts for carousel (first 3 posts)
  const featuredPosts = useMemo(() => {
    return (allPosts as Post[]).slice(0, 3).map(post => ({
      ...post,
      featured: true
    }));
  }, [allPosts]);

  // Regular posts for grid (remaining posts + duplicated for scrolling)
  const regularPosts = useMemo(() => {
    const originalPosts = (allPosts as Post[]).slice(3);
    // Duplicate posts multiple times to create scrollable content
    const duplicatedPosts = [];
    for (let i = 0; i < 20; i++) {
      duplicatedPosts.push(...originalPosts.map(post => ({
        ...post,
        id: post.id + (i * 1000), // Ensure unique IDs
        title: `${post.title} (${i + 1})`
      })));
    }
    return duplicatedPosts;
  }, [allPosts]);

  // Filter posts based on search
  const filteredPosts = useMemo(() => {
    if (!searchQuery) return regularPosts;
    return regularPosts.filter(post => 
      post.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.title?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [regularPosts, searchQuery]);

  // Manual carousel navigation
  const goToSlide = (index: number) => {
    setPreviousCarouselIndex(currentCarouselIndex);
    setCurrentCarouselIndex(index);
    setAnimationTrigger(prev => prev + 1);
  };

  const nextSlide = useCallback(() => {
    const cardCount = Math.min(featuredPosts.length, 10);
    setCurrentCarouselIndex(prev => {
      setPreviousCarouselIndex(prev);
      return prev === cardCount - 1 ? 0 : prev + 1;
    });
    setAnimationTrigger(prev => prev + 1);
  }, [featuredPosts.length]);

  // Auto-slide carousel every 5 seconds - works with 10 cards
  useEffect(() => {
    if (featuredPosts.length === 0) return;

    autoSlideInterval.current = setInterval(() => {
      nextSlide(); // Use nextSlide function for consistent direction
    }, 5000);

    return () => {
      if (autoSlideInterval.current) {
        clearInterval(autoSlideInterval.current);
      }
    };
  }, [featuredPosts.length, nextSlide]);

  const prevSlide = () => {
    const cardCount = Math.min(featuredPosts.length, 10);
    setCurrentCarouselIndex(prev => {
      setPreviousCarouselIndex(prev);
      return prev === 0 ? cardCount - 1 : prev - 1;
    });
    setAnimationTrigger(prev => prev + 1);
  };

  // Render feed with pattern: 3-carousel → 2-grid → 2-grid → 2-grid → 3-carousel → ...
  const renderFeed = () => {
    const feed = [];
    const postsPerSection = 6; // 3 sections of 2 posts each
    
    for (let i = 0; i < filteredPosts.length; i += postsPerSection) {
      // Add carousel every 6 posts (after every 3 sections of 2-grid)
      if (i > 0) {
        feed.push(
          <div key={`carousel-${i}`} className="w-full mb-8">
            <FeaturedCarousel posts={featuredPosts} />
          </div>
        );
      }
      
      // Add 3 sections of 2-grid posts
      for (let section = 0; section < 3; section++) {
        const sectionStart = i + (section * 2);
        const sectionPosts = filteredPosts.slice(sectionStart, sectionStart + 2);
        
        if (sectionPosts.length > 0) {
          feed.push(
            <div key={`grid-${sectionStart}`} className="grid grid-cols-2 gap-4 mb-6">
              {sectionPosts.map((post, index) => (
                <div key={`post-${sectionStart + index}`} className="w-full">
                  <SimplePostCard post={post} />
                </div>
              ))}
            </div>
          );
        }
      }
    }
    
    return feed;
  };

  // Simple Post Card for Grid Layout
  const SimplePostCard = ({ post }: { post: Post }) => {
    // Get user info from the post data if available
    const userDisplayName = (post as any).user?.displayName || 'Kullanıcı';
    const userInitial = userDisplayName[0]?.toUpperCase() || 'U';
    
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow min-h-[160px] flex flex-col">
        <div className="p-4 flex-1 flex flex-col">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-semibold">
                {userInitial}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-gray-900 truncate">
                {userDisplayName}
              </h4>
            </div>
          </div>
          
          {post.title && (
            <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 text-sm">
              {post.title}
            </h3>
          )}
          
          <p className="text-gray-700 text-xs line-clamp-4 mb-4 flex-1">
            {post.content}
          </p>
          
          <div className="flex items-center justify-between text-xs text-gray-500 mt-auto">
            <div className="flex items-center space-x-3">
              <span className="flex items-center space-x-1">
                <Heart className="w-3 h-3" />
                <span>{post.likeCount || 0}</span>
              </span>
              <span className="flex items-center space-x-1">
                <MessageCircle className="w-3 h-3" />
                <span>{post.commentCount || 0}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Horizontal Carousel Component - Wide Layout with Top/Bottom positioning
  const HorizontalCarousel = ({ posts }: { posts: FeaturedPost[] }) => {
    if (posts.length === 0) return null;

    const displayPosts = posts.slice(0, 5); // Show 5 cards
    const [currentHorizontalIndex, setCurrentHorizontalIndex] = useState(0);

    useEffect(() => {
      const interval = setInterval(() => {
        setCurrentHorizontalIndex((prev) => (prev + 1) % displayPosts.length);
      }, 4000); // 4 second intervals

      return () => clearInterval(interval);
    }, [displayPosts.length]);

    return (
      <div 
        className="relative w-full h-80 overflow-hidden bg-gradient-to-r from-purple-50 via-blue-50 to-indigo-50"
        style={{ 
          marginLeft: 'calc(-50vw + 50%)',
          marginRight: 'calc(-50vw + 50%)',
          width: '100vw'
        }}
      >
        <div className="flex justify-center items-center h-full relative">
          {displayPosts.map((post, index) => {
            const position = (index - currentHorizontalIndex + displayPosts.length) % displayPosts.length;
            let translateY = '';
            let translateX = '';
            let opacity = '';
            let scale = '';
            let zIndex = '';

            if (position === 0) { // Center card
              translateY = 'translate-y-0';
              translateX = 'translate-x-0';
              opacity = 'opacity-100';
              scale = 'scale-110';
              zIndex = 'z-30';
            } else if (position === 1) { // Top right
              translateY = '-translate-y-16';
              translateX = 'translate-x-32';
              opacity = 'opacity-70';
              scale = 'scale-90';
              zIndex = 'z-20';
            } else if (position === 2) { // Bottom right
              translateY = 'translate-y-16';
              translateX = 'translate-x-32';
              opacity = 'opacity-70';
              scale = 'scale-90';
              zIndex = 'z-20';
            } else if (position === 3) { // Top left
              translateY = '-translate-y-16';
              translateX = '-translate-x-32';
              opacity = 'opacity-70';
              scale = 'scale-90';
              zIndex = 'z-20';
            } else { // Bottom left
              translateY = 'translate-y-16';
              translateX = '-translate-x-32';
              opacity = 'opacity-70';
              scale = 'scale-90';
              zIndex = 'z-20';
            }

            return (
              <div
                key={`horizontal-${post.id}-${index}`}
                className={`absolute w-64 h-44 bg-white rounded-xl shadow-lg transform transition-all duration-1000 ${translateY} ${translateX} ${opacity} ${scale} ${zIndex}`}
              >
                <div className="h-32 bg-gradient-to-br from-emerald-500 via-cyan-600 to-blue-500 rounded-t-xl relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                  {post.imageUrl ? (
                    <img 
                      src={post.imageUrl} 
                      alt={post.title || 'Post'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white">
                      <div className="text-3xl font-bold">
                        {((post as any).user?.displayName?.[0] || (post as any).user?.username?.[0] || 'U')}
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <div className="text-sm font-semibold text-gray-800 truncate">
                    {post.title || 'Konu Paylaşımı'}
                  </div>
                  <div className="text-xs text-gray-600 truncate">
                    {post.content}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Featured Carousel Component - 3D Card Effect with Transition Animation
  const FeaturedCarousel = ({ posts }: { posts: FeaturedPost[] }) => {
    if (posts.length === 0) return null;

    // Ensure we have at least 10 posts for the 3D effect
    const displayPosts = posts.length >= 10 ? posts.slice(0, 10) : [...posts];
    while (displayPosts.length < 10) {
      displayPosts.push(...posts); // Cycle through posts to fill 10 slots
    }
    displayPosts.splice(10); // Keep only 10 posts

    // Create animation trigger key
    const animationKey = `carousel-${currentCarouselIndex}-${Date.now()}`;

    return (
      <div 
        className="relative w-full h-80 flex items-center justify-center overflow-hidden carousel-3d-container px-0 bg-gradient-to-r from-gray-50 via-white to-gray-50"
        style={{ 
          perspective: '1200px',
          marginLeft: 'calc(-50vw + 50%)',
          marginRight: 'calc(-50vw + 50%)',
          width: '100vw',
          paddingLeft: '2rem',
          paddingRight: '2rem'
        }}
        onTouchStart={(e) => {
          const touchStart = e.touches[0].clientX;
          (e.target as any).touchStart = touchStart;
        }}
        onTouchEnd={(e) => {
          const touchStart = (e.target as any).touchStart;
          const touchEnd = e.changedTouches[0].clientX;
          const diff = touchStart - touchEnd;
          
          if (Math.abs(diff) > 50) { // Minimum swipe distance
            if (diff > 0) {
              nextSlide(); // Swipe left = next
            } else {
              prevSlide(); // Swipe right = previous
            }
          }
        }}
      >
        <div className="relative flex items-center justify-center w-full">
          {displayPosts.map((post, index) => {
            const position = (index - currentCarouselIndex + displayPosts.length) % displayPosts.length;
            let cardClass = "";
            let zIndex = 0;
            let translateX = "";
            let scale = "";
            let rotateY = "";

            if (position === 0) { // Center card
              cardClass = "z-30";
              zIndex = 30;
              translateX = "translate-x-0";
              scale = "scale-110";
              rotateY = "rotateY(0deg)";
            } else if (position === 1) { // Right card
              cardClass = "z-10";
              zIndex = 10;
              translateX = "translate-x-0";
              scale = "scale-105";
              rotateY = "rotateY(-5deg)";
            } else { // Left card
              cardClass = "z-10";
              zIndex = 10;
              translateX = "-translate-x-0";
              scale = "scale-105";
              rotateY = "rotateY(5deg)";
            }

            const previousPosition = (index - previousCarouselIndex + displayPosts.length) % displayPosts.length;
            
            // Determine animation class
            let animationClass = '';
            if (position === 0 && previousPosition === 1) {
              animationClass = 'animate-slideFromRight'; // Coming from right to center
            } else if (position === 0 && previousPosition === 2) {
              animationClass = 'animate-slideFromLeft'; // Coming from left to center
            } else if (position === 1 && previousPosition === 0) {
              animationClass = 'animate-slideToRight'; // Going from center to right
            } else if (position === 1 && previousPosition === 2) {
              animationClass = 'animate-slideLeftToRight'; // Going from left to right
            } else if (position === 2 && previousPosition === 0) {
              animationClass = 'animate-slideToLeft'; // Going from center to left
            } else if (position === 2 && previousPosition === 1) {
              animationClass = 'animate-slideRightToLeft'; // Going from right to left
            }

            return (
              <div
                key={`featured-3d-${post.id}-${index}-${currentCarouselIndex}-${animationTrigger}`}
                className={`absolute transform ${cardClass} ${translateX} ${scale} ${animationClass}`}
                style={{
                  transform: `translateX(${position === 0 ? '0' : position === 1 ? '120px' : '-120px'}) 
                             translateY(${position === 0 ? '0' : '0px'})
                             scale(${position === 0 ? '1.1' : '0.85'}) 
                             ${position === 0 ? 'rotateY(0deg)' : position === 1 ? 'rotateY(-35deg)' : 'rotateY(35deg)'}
                             ${position === 0 ? 'rotateX(0deg)' : 'rotateX(5deg)'}`,
                  zIndex: position === 0 ? 30 : 10,
                  filter: position === 0 ? 'brightness(1) blur(0px)' : 'brightness(0.6) blur(1px)',
                  opacity: position === 0 ? 1 : 0.8,
                  transition: animationClass ? 'none' : 'transform 1.2s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 1.2s ease, filter 1.2s ease'
                }}
              >
                <div className={`w-48 h-56 bg-white rounded-xl shadow-2xl overflow-hidden cursor-pointer hover:shadow-3xl hover:scale-105 transition-all duration-300 hover:-translate-y-2 ${position === 0 ? 'carousel-card-center' : ''}`}>
                  <div className="h-36 bg-gradient-to-br from-blue-500 via-purple-600 to-pink-500 relative overflow-hidden">
                    {/* Enhanced shimmer effect for center card */}
                    {position === 0 && (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent shimmer-effect"></div>
                        <div className="absolute top-0 left-0 w-4 h-4 bg-white/60 rounded-full animate-ping"></div>
                        <div className="absolute bottom-2 right-2 w-2 h-2 bg-yellow-300/80 rounded-full animate-pulse"></div>
                      </>
                    )}
                    {/* Enhanced effects for side cards */}
                    {position !== 0 && (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent animate-pulse"></div>
                        <div className="absolute top-1 right-1 w-1 h-1 bg-white/40 rounded-full animate-ping delay-300"></div>
                      </>
                    )}
                    {post.imageUrl ? (
                      <img 
                        src={post.imageUrl} 
                        alt={post.title || 'Featured Post'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="text-center text-white">
                          <div className="text-3xl font-bold mb-2">
                            {((post as any).user?.displayName?.[0] || (post as any).user?.username?.[0] || 'U')}
                          </div>
                          <div className="text-sm opacity-90">Öne Çıkan</div>
                        </div>
                      </div>
                    )}
                    
                    {/* Overlay with post info */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                      <div className="flex items-center text-white/80 text-xs">
                        <span className="flex items-center mr-3">
                          <Heart className="w-3 h-3 mr-1" />
                          {post.likeCount || 0}
                        </span>
                        <span className="flex items-center">
                          <MessageCircle className="w-3 h-3 mr-1" />
                          {post.commentCount || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Card content */}
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 mb-2">
                      {post.title || 'Başlıksız Paylaşım'}
                    </h3>
                    <p className="text-gray-600 text-xs line-clamp-2">
                      {post.content || 'İçerik bulunmuyor.'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Navigation dots */}
        {displayPosts.length > 1 && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
            {displayPosts.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentCarouselIndex 
                    ? 'bg-blue-500 w-6' 
                    : 'bg-gray-300 hover:bg-gray-400'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  if (isLoadingPosts) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="animate-fadeIn max-w-6xl mx-auto px-4 py-6 min-h-screen overflow-y-auto">
      {/* Header with Logo and Search */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex-shrink-0">
          <span className="text-2xl exaimen-logo text-gradient">exaimen</span>
        </div>
        <div className="relative">
          <Input
            type="text"
            placeholder="Ara..."
            className="w-40 pl-9 text-sm h-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Initial Featured Carousel */}
      {featuredPosts.length > 0 && (
        <div className="mb-8">
          <FeaturedCarousel posts={featuredPosts} />
        </div>
      )}

      {/* Horizontal Carousel */}
      {featuredPosts.length > 0 && (
        <div className="mb-8">
          <HorizontalCarousel posts={featuredPosts} />
        </div>
      )}

      {/* Feed Content */}
      <div className="space-y-6">
        {filteredPosts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 mb-4">
              {searchQuery ? 'Arama kriterlerine uygun paylaşım bulunamadı.' : 'Henüz paylaşım bulunmuyor.'}
            </div>
            {searchQuery && (
              <Button 
                variant="outline" 
                onClick={() => setSearchQuery("")}
                className="mt-2"
              >
                Tüm paylaşımları göster
              </Button>
            )}
          </div>
        ) : (
          renderFeed()
        )}
      </div>
    </div>
  );
}