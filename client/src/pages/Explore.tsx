import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import PostCard from "@/components/social/PostCard";
import { useAppContext } from "@/context/AppContext";
import { type Post } from "@shared/schema";
import { Loader2, Search, Heart, MessageCircle, Share2, ChevronLeft, ChevronRight, Plus, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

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
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [shareTitle, setShareTitle] = useState("");
  const [shareDescription, setShareDescription] = useState("");
  const [shareCardCount, setShareCardCount] = useState("all");
  const [includeSubtopics, setIncludeSubtopics] = useState(true);
  const [shareImageUrl, setShareImageUrl] = useState("");
  const [showMyShares, setShowMyShares] = useState(false);
  const [expandedTopics, setExpandedTopics] = useState<Set<number>>(new Set());
  const [showAllSubtopics, setShowAllSubtopics] = useState(false);

  // Toggle topic expansion
  const toggleTopicExpansion = (topicId: number) => {
    setExpandedTopics(prev => {
      const newSet = new Set(prev);
      if (newSet.has(topicId)) {
        newSet.delete(topicId);
      } else {
        newSet.add(topicId);
      }
      return newSet;
    });
  };
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [previousCarouselIndex, setPreviousCarouselIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const autoSlideInterval = useRef<NodeJS.Timeout | null>(null);

  // Get all posts for the social media feed - cleared content as requested
  const { 
    data: allPosts = [], 
    isLoading: isLoadingPosts 
  } = useQuery({
    queryKey: ["/api/posts"],
    enabled: false, // Disable to clear content while maintaining design
  });

  // Get all shared topics to integrate into feed - cleared content as requested
  const { data: sharedTopics = [] } = useQuery({
    queryKey: ['/api/shared-topics'],
    queryFn: async () => {
      const response = await fetch('/api/shared-topics');
      return await response.json();
    },
    enabled: false, // Disable to clear content while maintaining design
  });

  // Get user's topics for sharing (hierarchical structure)
  const { data: shareableTopics = [] } = useQuery({
    queryKey: ['/api/topics-with-counts', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return [];
      const response = await fetch(`/api/topics-with-counts?userId=${currentUser.id}`);
      const topics = await response.json();
      
      // Create hierarchical structure - organize main topics with their subtopics
      const mainTopics = topics.filter((topic: any) => !topic.parentId);
      const subTopics = topics.filter((topic: any) => topic.parentId);
      
      return mainTopics.map((mainTopic: any) => ({
        ...mainTopic,
        canShare: mainTopic.totalCardCount >= 10,
        level: 0,
        isMainTopic: true,
        subtopics: subTopics
          .filter((sub: any) => sub.parentId === mainTopic.id)
          .map((subTopic: any) => ({
            ...subTopic,
            canShare: subTopic.totalCardCount >= 10,
            level: 1,
            isMainTopic: false
          }))
      }));
    },
    enabled: !!currentUser?.id && isShareDialogOpen
  });

  // Get user's shared topics
  const { data: mySharedTopics = [] } = useQuery({
    queryKey: ['/api/my-shared-topics', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return [];
      const response = await fetch(`/api/my-shared-topics?userId=${currentUser.id}`);
      return await response.json();
    },
    enabled: !!currentUser?.id && isShareDialogOpen && showMyShares
  });

  // Share topic mutation
  const shareTopicMutation = useMutation({
    mutationFn: async (data: { topicId: number; title: string; description: string; cardCount: string; includeSubtopics: boolean; imageUrl: string | null }) => {
      const response = await apiRequest("POST", "/api/shared-topics", {
        topicId: data.topicId,
        title: data.title,
        description: data.description,
        cardCount: data.cardCount === "all" ? null : parseInt(data.cardCount),
        includeSubtopics: data.includeSubtopics,
        imageUrl: data.imageUrl,
        userId: currentUser?.id
      });
      if (!response.ok) {
        throw new Error("Failed to share topic");
      }
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Konu paylaşıldı!",
        description: "Konunuz Keşfet sayfasında görünecek.",
      });
      setIsShareDialogOpen(false);
      setSelectedTopicId(null);
      setShareTitle("");
      setShareDescription("");
      setShareCardCount("all");
      setIncludeSubtopics(true);
      setShareImageUrl("");
      // Refresh posts to show the new shared topic
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
    },
    onError: () => {
      toast({
        title: "Hata!",
        description: "Konu paylaşılırken bir hata oluştu.",
        variant: "destructive"
      });
    }
  });

  // Handle topic selection and auto-fill title
  const handleTopicSelect = (topicId: string) => {
    const topic = shareableTopics.find((t: any) => t.id.toString() === topicId);
    setSelectedTopicId(parseInt(topicId));
    if (topic) {
      setShareTitle(topic.name);
    }
  };

  // Delete shared topic mutation
  const deleteSharedTopicMutation = useMutation({
    mutationFn: async (sharedTopicId: number) => {
      const response = await apiRequest("DELETE", `/api/shared-topics/${sharedTopicId}?userId=${currentUser?.id}`);
      if (!response.ok) {
        throw new Error("Failed to delete shared topic");
      }
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Paylaşım silindi!",
        description: "Konunuz artık paylaşımda değil.",
      });
      // Refresh shared topics list
      queryClient.invalidateQueries({ queryKey: ['/api/my-shared-topics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
    },
    onError: () => {
      toast({
        title: "Hata!",
        description: "Paylaşım silinirken bir hata oluştu.",
        variant: "destructive"
      });
    }
  });

  // Handle delete shared topic
  const handleDeleteSharedTopic = (sharedTopicId: number) => {
    if (confirm("Bu paylaşımı silmek istediğinizden emin misiniz?")) {
      deleteSharedTopicMutation.mutate(sharedTopicId);
    }
  };

  // Handle share submit
  const handleShareSubmit = () => {
    if (!selectedTopicId || !shareTitle.trim() || !shareDescription.trim()) {
      toast({
        title: "Eksik bilgi!",
        description: "Lütfen tüm alanları doldurun.",
        variant: "destructive"
      });
      return;
    }

    shareTopicMutation.mutate({
      topicId: selectedTopicId,
      title: shareTitle.trim(),
      description: shareDescription.trim(),
      cardCount: shareCardCount,
      includeSubtopics: includeSubtopics,
      imageUrl: shareImageUrl.trim() || null
    });
  };

  // Convert shared topics to post format for display
  const sharedTopicPosts = useMemo(() => {
    return sharedTopics.map((sharedTopic: any) => ({
      id: `shared-${sharedTopic.id}`,
      userId: sharedTopic.user.id,
      type: "shared_topic",
      title: sharedTopic.title,
      content: sharedTopic.description,
      imageUrl: sharedTopic.imageUrl,
      contentReferenceId: sharedTopic.id,
      contentReferenceType: "shared_topic",
      likeCount: sharedTopic.likeCount || 0,
      commentCount: 0,
      createdAt: sharedTopic.createdAt,
      updatedAt: sharedTopic.createdAt,
      user: sharedTopic.user,
      topicName: sharedTopic.topicName,
      topicColor: sharedTopic.topicColor,
      cardCount: sharedTopic.cardCount
    }));
  }, [sharedTopics]);

  // Combine all posts (original posts + shared topics)
  const combinedPosts = useMemo(() => {
    return [...(allPosts as Post[]), ...sharedTopicPosts];
  }, [allPosts, sharedTopicPosts]);

  // Featured posts for carousel (first 3 from combined posts)
  const featuredPosts = useMemo(() => {
    return combinedPosts.slice(0, 3).map(post => ({
      ...post,
      featured: true
    }));
  }, [combinedPosts]);

  // Regular posts for grid (remaining posts + duplicated for scrolling)
  const regularPosts = useMemo(() => {
    const originalPosts = combinedPosts.slice(3);
    // Duplicate posts multiple times to create scrollable content
    const duplicatedPosts = [];
    for (let i = 0; i < 20; i++) {
      duplicatedPosts.push(...originalPosts.map(post => ({
        ...post,
        id: typeof post.id === 'string' ? `${post.id}-${i}` : post.id + (i * 1000), // Ensure unique IDs
        title: `${post.title}${i > 0 ? ` (${i + 1})` : ''}`
      })));
    }
    return duplicatedPosts;
  }, [combinedPosts]);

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

  // Render feed with pattern: 3D-carousel → 8 grid posts → 3D-carousel → 8 grid posts → END
  const renderFeed = () => {
    const feed = [];
    const totalPosts = Math.min(16, filteredPosts.length); // Maximum 16 posts
    
    // First section: 3D carousel + 8 grid posts
    if (totalPosts > 0) {
      feed.push(
        <div key="featured-carousel-1" className="w-full mb-8">
          <FeaturedCarousel posts={featuredPosts} />
        </div>
      );
      
      for (let i = 0; i < 8 && i < totalPosts; i += 2) {
        const rowPosts = filteredPosts.slice(i, i + 2);
        if (rowPosts.length > 0) {
          feed.push(
            <div key={`grid-row-1-${i}`} className="grid grid-cols-2 gap-4 mb-6">
              {rowPosts.map((post, index) => (
                <div key={`post-1-${i + index}`} className="w-full">
                  <SimplePostCard post={post} />
                </div>
              ))}
            </div>
          );
        }
      }
    }
    
    // Second section: 3D carousel + 8 grid posts
    if (totalPosts > 8) {
      feed.push(
        <div key="featured-carousel-2" className="w-full mb-8">
          <FeaturedCarousel posts={featuredPosts} />
        </div>
      );
      
      for (let i = 8; i < 16 && i < totalPosts; i += 2) {
        const rowPosts = filteredPosts.slice(i, i + 2);
        if (rowPosts.length > 0) {
          feed.push(
            <div key={`grid-row-2-${i}`} className="grid grid-cols-2 gap-4 mb-6">
              {rowPosts.map((post, index) => (
                <div key={`post-2-${i + index}`} className="w-full">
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
          
          <p className="text-gray-700 text-xs line-clamp-3 mb-3 flex-1">
            {post.content}
          </p>
          
          <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
            <div className="flex items-center space-x-4">
              <span className="flex items-center space-x-2 text-gray-600 hover:text-red-500 transition-colors cursor-pointer">
                <Heart className="w-4 h-4" />
                <span className="text-sm font-medium">{post.likeCount || 0}</span>
              </span>
              <span className="flex items-center space-x-2 text-gray-600 hover:text-blue-500 transition-colors cursor-pointer">
                <MessageCircle className="w-4 h-4" />
                <span className="text-sm font-medium">{post.commentCount || 0}</span>
              </span>
            </div>
          </div>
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
    <div className="animate-fadeIn max-w-6xl mx-auto px-4 py-6 min-h-screen overflow-y-auto pb-12">
      {/* Header with Share Button and Search */}
      <div className="flex justify-between items-center mb-6">
        <Button
          onClick={() => setIsShareDialogOpen(true)}
          className="w-40 h-10 bg-gradient-to-r from-purple-600 via-blue-600 to-purple-700 hover:from-purple-700 hover:via-blue-700 hover:to-purple-800 text-white px-4 py-2 text-sm font-medium shadow-md rounded-lg border border-purple-400/20"
        >
          <Plus className="h-4 w-4 mr-2" />
          Paylaş
        </Button>
        <div className="relative">
          <Input
            type="text"
            placeholder="Ara..."
            className="w-40 pl-9 text-sm h-10 border-purple-300 focus:border-purple-500 focus:ring-purple-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-purple-400" />
          </div>
        </div>
      </div>



      {/* Feed Content */}
      <div className="space-y-6 mb-8">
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

      {/* Share Topic Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Konu Paylaş</DialogTitle>
            <DialogDescription>
              Konunuzu Keşfet sayfasında paylaşın ve diğer kullanıcılarla öğrenme deneyiminizi genişletin
            </DialogDescription>
          </DialogHeader>

          {/* Tabs for New Share and My Shares */}
          <div className="flex border-b border-gray-200 mb-4">
            <button
              onClick={() => setShowMyShares(false)}
              className={`px-4 py-2 text-sm font-medium ${
                !showMyShares
                  ? 'border-b-2 border-purple-500 text-purple-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Yeni Paylaşım
            </button>
            <button
              onClick={() => setShowMyShares(true)}
              className={`px-4 py-2 text-sm font-medium ${
                showMyShares
                  ? 'border-b-2 border-purple-500 text-purple-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Paylaşımlarım
            </button>
          </div>
          
          <div className="space-y-4">
            {!showMyShares ? (
              /* New Share Form */
              <>
                {/* Topic Selection */}
            <div>
              <Label htmlFor="topic">Paylaşılacak Konu (En az 10 kartlı konular)</Label>
              <div className="flex items-center gap-2 mt-1">
                <Select 
                  value={selectedTopicId?.toString() || ""}
                  onValueChange={(value) => {
                    const topicId = parseInt(value);
                    setSelectedTopicId(topicId);
                    
                    // Find selected topic and set default title
                    const allTopics = shareableTopics.flatMap((mainTopic: any) => [
                      mainTopic,
                      ...(showAllSubtopics ? (mainTopic.subtopics || []) : [])
                    ]);
                    const topic = allTopics.find((t: any) => t.id === topicId);
                    if (topic) {
                      setShareTitle(topic.name);
                    }
                  }}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Konu seçin..." />
                  </SelectTrigger>
                  <SelectContent>
                    {shareableTopics.length === 0 ? (
                      <SelectItem value="none" disabled>
                        Paylaşılabilir konu bulunamadı (en az 10 kart gerekli)
                      </SelectItem>
                    ) : (
                      shareableTopics.map((mainTopic: any) => [
                        // Main Topic
                        <SelectItem 
                          key={mainTopic.id} 
                          value={mainTopic.id.toString()}
                          disabled={!mainTopic.canShare}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                              <div 
                                className="h-3 w-3 rounded-sm flex-shrink-0"
                                style={{ backgroundColor: mainTopic.color }}
                              />
                              <span className={`font-medium ${mainTopic.canShare ? "" : "text-gray-400"}`}>
                                {mainTopic.name} ({mainTopic.totalCardCount} kart)
                                {!mainTopic.canShare && " - Az kart"}
                              </span>
                            </div>
                            {mainTopic.subtopics?.length > 0 && (
                              <div
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setShowAllSubtopics(!showAllSubtopics);
                                }}
                                className="p-1 hover:bg-gray-200 rounded ml-2 cursor-pointer"
                              >
                                {showAllSubtopics ? 
                                  <ChevronUp className="h-3 w-3" /> : 
                                  <ChevronDown className="h-3 w-3" />
                                }
                              </div>
                            )}
                          </div>
                        </SelectItem>,
                        // Subtopics (only show if showAllSubtopics is true)
                        ...(showAllSubtopics ? (mainTopic.subtopics || []).map((subTopic: any) => (
                          <SelectItem 
                            key={subTopic.id} 
                            value={subTopic.id.toString()}
                            disabled={!subTopic.canShare}
                            className="pl-6"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-gray-400 text-xs">└─</span>
                              <div 
                                className="h-3 w-3 rounded-sm flex-shrink-0"
                                style={{ backgroundColor: subTopic.color }}
                              />
                              <span className={`text-sm ${subTopic.canShare ? "" : "text-gray-400"}`}>
                                {subTopic.name} ({subTopic.totalCardCount} kart)
                                {!subTopic.canShare && " - Az kart"}
                              </span>
                            </div>
                          </SelectItem>
                        )) : [])
                      ]).flat()
                    )}
                  </SelectContent>
                </Select>

              </div>
            </div>

            {/* Share Title */}
            <div>
              <Label htmlFor="shareTitle">Paylaşım Başlığı</Label>
              <Input
                id="shareTitle"
                value={shareTitle}
                onChange={(e) => setShareTitle(e.target.value)}
                placeholder="Konunuz için özel bir başlık..."
                className="mt-1"
              />
            </div>

            {/* Share Description */}
            <div>
              <Label htmlFor="shareDescription">Açıklama</Label>
              <Textarea
                id="shareDescription"
                value={shareDescription}
                onChange={(e) => setShareDescription(e.target.value)}
                placeholder="Bu konu hakkında açıklama yazın..."
                className="mt-1"
                rows={3}
              />
            </div>

            {/* Share Image Upload */}
            <div>
              <Label htmlFor="shareImageFile">Resim Ekle (İsteğe bağlı)</Label>
              <Input
                id="shareImageFile"
                type="file"
                accept="image/*"
                className="mt-1"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    // Create a data URL for preview
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      setShareImageUrl(event.target?.result as string);
                    };
                    reader.readAsDataURL(file);
                  } else {
                    setShareImageUrl("");
                  }
                }}
              />
              <p className="text-xs text-gray-500 mt-1">
                Paylaşımınızla birlikte gösterilecek resmi seçin (JPG, PNG, GIF)
              </p>
              {shareImageUrl && (
                <div className="mt-2">
                  <img 
                    src={shareImageUrl} 
                    alt="Önizleme" 
                    className="w-20 h-20 object-cover rounded border"
                  />
                </div>
              )}
            </div>

            {/* Include Subtopics Option */}
            {selectedTopicId && shareableTopics.find((mainTopic: any) => mainTopic.id === selectedTopicId)?.subtopics?.length > 0 && (
              <div>
                <Label htmlFor="includeSubtopics">Alt Konu Seçenekleri</Label>
                <div className="flex items-center space-x-2 mt-2">
                  <input
                    type="checkbox"
                    id="includeSubtopics"
                    checked={includeSubtopics}
                    onChange={(e) => setIncludeSubtopics(e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="includeSubtopics" className="text-sm text-gray-700">
                    Alt konulardaki kartları da dahil et
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {includeSubtopics 
                    ? "Ana konu ve tüm alt konulardaki kartlar paylaşılacak"
                    : "Sadece ana konudaki kartlar paylaşılacak"
                  }
                </p>
              </div>
            )}

            {/* Card Count Selection */}
            <div>
              <Label htmlFor="cardCount">Paylaşılacak Kart Sayısı</Label>
              <Select value={shareCardCount} onValueChange={setShareCardCount}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tüm kartlar</SelectItem>
                  <SelectItem value="10">İlk 10 kart</SelectItem>
                  <SelectItem value="20">İlk 20 kart</SelectItem>
                  <SelectItem value="30">İlk 30 kart</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Selected Topic Preview */}
            {selectedTopicId && (
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <div 
                  className="h-8 w-8 rounded-md flex items-center justify-center"
                  style={{ 
                    backgroundColor: shareableTopics.find((t: any) => t.id === selectedTopicId)?.color || '#6B7280'
                  }}
                >
                  <i className="ri-folder-fill text-white"></i>
                </div>
                <div>
                  <p className="font-medium text-sm">
                    {shareableTopics.find((t: any) => t.id === selectedTopicId)?.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {shareableTopics.find((t: any) => t.id === selectedTopicId)?.totalCardCount} kart
                  </p>
                </div>
              </div>
            )}
            
            <div className="flex justify-end space-x-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setIsShareDialogOpen(false)}
                disabled={shareTopicMutation.isPending}
              >
                İptal
              </Button>
              <Button
                onClick={handleShareSubmit}
                disabled={shareTopicMutation.isPending || !selectedTopicId || !shareTitle.trim() || !shareDescription.trim()}
              >
                {shareTopicMutation.isPending ? 'Paylaşılıyor...' : 'Paylaş'}
              </Button>
            </div>
              </>
            ) : (
              /* My Shares List */
              <>
                <div className="max-h-96 overflow-y-auto">
                  {mySharedTopics.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <p>Henüz paylaştığınız konu bulunmuyor.</p>
                      <Button
                        variant="link"
                        onClick={() => setShowMyShares(false)}
                        className="mt-2 text-purple-600"
                      >
                        İlk konunuzu paylaşın
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {mySharedTopics.map((sharedTopic: any) => (
                        <div key={sharedTopic.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <div 
                                  className="h-6 w-6 rounded flex items-center justify-center"
                                  style={{ backgroundColor: sharedTopic.topicColor }}
                                >
                                  <i className="ri-folder-fill text-white text-xs"></i>
                                </div>
                                <h4 className="font-medium text-sm">{sharedTopic.title}</h4>
                              </div>
                              <p className="text-xs text-gray-600 mb-2">{sharedTopic.description}</p>
                              <div className="flex gap-4 text-xs text-gray-500">
                                <span>💝 {sharedTopic.likeCount} beğeni</span>
                                <span>📥 {sharedTopic.downloadCount} indirme</span>
                                <span>📅 {new Date(sharedTopic.createdAt).toLocaleDateString('tr-TR')}</span>
                              </div>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteSharedTopic(sharedTopic.id)}
                              disabled={deleteSharedTopicMutation.isPending}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              Sil
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="flex justify-end pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsShareDialogOpen(false)}
                  >
                    Kapat
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}