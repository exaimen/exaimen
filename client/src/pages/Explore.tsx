import { useState, useMemo, useEffect, useRef } from "react";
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

  // Regular posts for grid (remaining posts)
  const regularPosts = useMemo(() => {
    return (allPosts as Post[]).slice(3);
  }, [allPosts]);

  // Filter posts based on search
  const filteredPosts = useMemo(() => {
    if (!searchQuery) return regularPosts;
    return regularPosts.filter(post => 
      post.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.title?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [regularPosts, searchQuery]);

  // Auto-slide carousel every 5 seconds
  useEffect(() => {
    if (featuredPosts.length === 0) return;

    autoSlideInterval.current = setInterval(() => {
      setCurrentCarouselIndex(prev => 
        prev === featuredPosts.length - 1 ? 0 : prev + 1
      );
    }, 5000);

    return () => {
      if (autoSlideInterval.current) {
        clearInterval(autoSlideInterval.current);
      }
    };
  }, [featuredPosts.length]);

  // Manual carousel navigation
  const goToSlide = (index: number) => {
    setCurrentCarouselIndex(index);
  };

  const nextSlide = () => {
    setCurrentCarouselIndex(prev => 
      prev === featuredPosts.length - 1 ? 0 : prev + 1
    );
  };

  const prevSlide = () => {
    setCurrentCarouselIndex(prev => 
      prev === 0 ? featuredPosts.length - 1 : prev - 1
    );
  };

  // Render feed with pattern: 3-carousel → 4-grid → 4-grid → 4-grid → 3-carousel → ...
  const renderFeed = () => {
    const feed = [];
    const postsPerSection = 12; // 3 sections of 4 posts each
    
    for (let i = 0; i < filteredPosts.length; i += postsPerSection) {
      // Add carousel every 12 posts (after every 3 sections of 4-grid)
      if (i > 0) {
        feed.push(
          <div key={`carousel-${i}`} className="w-full mb-8">
            <FeaturedCarousel posts={featuredPosts} />
          </div>
        );
      }
      
      // Add 3 sections of 4-grid posts
      for (let section = 0; section < 3; section++) {
        const sectionStart = i + (section * 4);
        const sectionPosts = filteredPosts.slice(sectionStart, sectionStart + 4);
        
        if (sectionPosts.length > 0) {
          feed.push(
            <div key={`grid-${sectionStart}`} className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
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
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
        <div className="p-4">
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
          
          <p className="text-gray-700 text-xs line-clamp-3 mb-3">
            {post.content}
          </p>
          
          <div className="flex items-center justify-between text-xs text-gray-500">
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

  // Featured Carousel Component
  const FeaturedCarousel = ({ posts }: { posts: FeaturedPost[] }) => {
    if (posts.length === 0) return null;

    return (
      <div className="relative w-full">
        <div 
          ref={carouselRef}
          className="overflow-hidden rounded-lg"
        >
          <div 
            className="flex transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${currentCarouselIndex * 100}%)` }}
          >
            {posts.map((post, index) => (
              <div key={`featured-${post.id}`} className="w-full flex-shrink-0">
                <div className="bg-white rounded-lg shadow-lg overflow-hidden mx-2">
                  <div className="p-6">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold">
                          {((post as any).user?.displayName?.[0] || (post as any).user?.username?.[0] || 'U')}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {((post as any).user?.displayName || (post as any).user?.username || 'Kullanıcı')}
                        </h3>
                        <p className="text-sm text-gray-500">Öne Çıkan</p>
                      </div>
                    </div>
                    
                    <h2 className="text-xl font-bold text-gray-900 mb-3">
                      {post.title || 'Başlıksız Paylaşım'}
                    </h2>
                    
                    <p className="text-gray-700 mb-4 line-clamp-3">
                      {post.content}
                    </p>
                    
                    <div className="flex items-center space-x-6 text-gray-500">
                      <button className="flex items-center space-x-2 hover:text-red-500 transition-colors">
                        <Heart className="w-5 h-5" />
                        <span>{post.likeCount || 0}</span>
                      </button>
                      <button className="flex items-center space-x-2 hover:text-blue-500 transition-colors">
                        <MessageCircle className="w-5 h-5" />
                        <span>{post.commentCount || 0}</span>
                      </button>
                      <button className="flex items-center space-x-2 hover:text-green-500 transition-colors">
                        <Share2 className="w-5 h-5" />
                        <span>Paylaş</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Carousel Navigation */}
        {posts.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-lg transition-all"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            
            <button
              onClick={nextSlide}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-lg transition-all"
            >
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
            
            {/* Dots Indicator */}
            <div className="flex justify-center space-x-2 mt-4">
              {posts.map((_, index) => (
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
          </>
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
    <div className="animate-fadeIn max-w-6xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-heading font-bold text-gray-900">Keşfet</h1>
        <div className="relative w-full sm:w-auto">
          <Input
            type="text"
            placeholder="Paylaşımlarda ara..."
            className="w-full sm:w-64 pl-10"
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