import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAppContext } from "@/context/AppContext";
import { Loader2, Search, Heart, BookOpen, Users, Play } from "lucide-react";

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
  topic: {
    id: number;
    name: string;
    color: string;
    userId: number;
    parentId?: number;
    path?: string;
  };
}

export default function Explore() {
  const { currentUser } = useAppContext();
  const [searchQuery, setSearchQuery] = useState("");

  // Paylaşılan konuları getir
  const { 
    data: sharedTopics = [], 
    isLoading: isLoadingTopics 
  } = useQuery<SharedTopic[]>({
    queryKey: ["/api/shared-topics"],
  });

  // Arama filtresi
  const filteredTopics = useMemo(() => {
    if (!searchQuery.trim()) return sharedTopics;
    
    const query = searchQuery.toLowerCase();
    return sharedTopics.filter(topic => 
      topic.title.toLowerCase().includes(query) ||
      topic.topic.name.toLowerCase().includes(query) ||
      topic.user.displayName.toLowerCase().includes(query) ||
      topic.description?.toLowerCase().includes(query)
    );
  }, [sharedTopics, searchQuery]);

  const handleStudyTopic = async (sharedTopicId: number) => {
    if (!currentUser) return;
    
    try {
      // Çalışma kaydını oluştur
      await fetch(`/api/shared-topics/${sharedTopicId}/study`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: currentUser.id })
      });
      
      // Burada paylaşılan konunun flashcard'larını getirip çalışma sayfasına yönlendirilebilir
      console.log(`Studying shared topic: ${sharedTopicId}`);
    } catch (error) {
      console.error('Study error:', error);
    }
  };

  const handleLikeTopic = async (sharedTopicId: number) => {
    if (!currentUser) return;
    
    try {
      await fetch(`/api/shared-topics/${sharedTopicId}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: currentUser.id })
      });
    } catch (error) {
      console.error('Like error:', error);
    }
  };

  const handleSaveTopic = async (sharedTopicId: number) => {
    if (!currentUser) return;
    
    try {
      await fetch(`/api/shared-topics/${sharedTopicId}/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: currentUser.id })
      });
    } catch (error) {
      console.error('Save error:', error);
    }
  };

  if (isLoadingTopics) {
    return (
      <div className="animate-fadeIn max-w-6xl mx-auto px-4 py-6 min-h-screen overflow-y-auto pb-12">
        <div className="flex justify-center items-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn max-w-6xl mx-auto px-4 py-6 min-h-screen overflow-y-auto pb-12">
      {/* Header with Logo and Search */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex-shrink-0">
          <span className="text-2xl exaimen-logo text-gradient">exaimen</span>
        </div>
        <div className="relative">
          <Input
            type="text"
            placeholder="Konular, kullanıcılar ara..."
            className="w-64 pl-9 text-sm h-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Paylaşılan Konular Grid */}
      <div className="space-y-6 mb-8">
        {filteredTopics.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <div className="text-gray-500 mb-4">
              {searchQuery ? 'Arama kriterlerine uygun konu bulunamadı.' : 'Henüz paylaşılan konu bulunmuyor.'}
            </div>
            {searchQuery && (
              <Button 
                variant="outline" 
                onClick={() => setSearchQuery("")}
                className="mt-2"
              >
                Tüm konuları göster
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTopics.map((sharedTopic) => (
              <Card key={sharedTopic.id} className="group hover:shadow-lg transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                        {sharedTopic.title}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <div 
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: sharedTopic.topic.color }}
                        />
                        <span className="text-sm text-gray-600 font-medium">
                          {sharedTopic.topic.name}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Kullanıcı Bilgisi */}
                  <div className="flex items-center gap-2 mt-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
                      {sharedTopic.user.displayName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {sharedTopic.user.displayName}
                      </div>
                      <div className="text-xs text-gray-500">
                        @{sharedTopic.user.username}
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  {/* Açıklama */}
                  {sharedTopic.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {sharedTopic.description}
                    </p>
                  )}

                  {/* İstatistikler */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <BookOpen className="h-4 w-4" />
                      <span>{sharedTopic.cardCount} kart</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Users className="h-4 w-4" />
                      <span>{sharedTopic.studyCount} çalışan</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Heart className="h-4 w-4" />
                      <span>{sharedTopic.likeCount}</span>
                    </div>
                  </div>

                  {/* Aksiyon Butonları */}
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => handleStudyTopic(sharedTopic.id)}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                      size="sm"
                    >
                      <Play className="h-4 w-4 mr-1" />
                      Çalış
                    </Button>
                    <Button
                      onClick={() => handleLikeTopic(sharedTopic.id)}
                      variant="outline"
                      size="sm"
                      className="px-3"
                    >
                      <Heart className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={() => handleSaveTopic(sharedTopic.id)}
                      variant="outline"
                      size="sm"
                      className="px-3"
                    >
                      <BookOpen className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}