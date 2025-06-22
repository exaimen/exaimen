import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppContext } from "@/context/AppContext";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Bookmark, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function SavedTopics() {
  const { currentUser } = useAppContext();
  const [selectedTopic, setSelectedTopic] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Get user's saved topics
  const { data: savedTopics = [], isLoading } = useQuery({
    queryKey: ['/api/user-saves', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return [];
      const response = await fetch(`/api/user-saves/${currentUser.id}`);
      if (!response.ok) throw new Error('Failed to fetch saved topics');
      return await response.json();
    },
    enabled: !!currentUser?.id
  });

  if (isLoading) {
    return (
      <div className="animate-fadeIn px-2 sm:px-4 md:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-center py-20">
          <div className="text-gray-500">Kaydettikleriniz yükleniyor...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn px-2 sm:px-4 md:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <Link to="/profile">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Geri
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <Bookmark className="h-6 w-6 text-blue-600" />
          <h1 className="text-2xl font-bold">Kaydettiklerim</h1>
        </div>
      </div>

      {/* Content */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-blue-600" />
            Kaydettiğim Konular ({savedTopics.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {savedTopics.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {savedTopics.map((topic: any) => (
                <div
                  key={topic.id}
                  className="relative rounded-lg overflow-hidden shadow-md cursor-pointer transform transition-all duration-200 hover:scale-105 hover:shadow-lg"
                  style={{
                    background: topic.imageUrl 
                      ? `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.6)), url(${topic.imageUrl}) center/cover` 
                      : `linear-gradient(135deg, #2563EB, #2563EBdd)`
                  }}
                  onClick={() => {
                    setSelectedTopic(topic);
                    setIsDetailModalOpen(true);
                  }}
                >
                  {/* Content */}
                  <div className="p-4 text-white min-h-[120px] flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-semibold mb-2 line-clamp-2">
                        {topic.title}
                      </h3>
                      <p className="text-white/90 text-sm line-clamp-2">
                        {topic.description}
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between mt-3">
                      <div className="text-white/90 text-sm">
                        {topic.cardCount} kart
                      </div>
                      <div className="flex items-center gap-1">
                        <Bookmark className="w-4 h-4 fill-white text-white" />
                        <span className="text-sm">{topic.saves}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Bookmark className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg mb-2">Henüz hiç konu kaydetmediniz</p>
              <p className="text-sm">Keşfet sayfasından ilginizi çeken konuları kaydedebilirsiniz</p>
              <Link to="/explore">
                <Button className="mt-4">
                  Keşfet Sayfasına Git
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-hidden p-0">
          {selectedTopic && (
            <>
              {/* Cover photo */}
              <div 
                className="relative text-white min-h-[200px]"
                style={{
                  background: selectedTopic.imageUrl 
                    ? `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.7)), url(${selectedTopic.imageUrl}) center/cover` 
                    : `linear-gradient(135deg, #2563EB, #2563EBdd)`
                }}
              >
                <div className="absolute inset-0 p-6 flex flex-col justify-end">
                  <h2 className="text-2xl font-bold mb-2">{selectedTopic.title}</h2>
                  <div className="flex items-center justify-between">
                    <div className="text-white/90 text-sm">
                      {selectedTopic.cardCount} kart paylaşıldı
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <Bookmark className="w-5 h-5 fill-white text-white" />
                        <span>{selectedTopic.saves}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* White content area */}
              <div className="p-6 bg-white">
                <div className="mb-6">
                  <p className="text-gray-700 leading-relaxed">
                    {selectedTopic.description}
                  </p>
                </div>
                
                {/* Action buttons */}
                <div className="flex space-x-3">
                  <Button
                    className="flex-1"
                    onClick={() => {
                      console.log('Start studying topic:', selectedTopic.topicId);
                      setIsDetailModalOpen(false);
                    }}
                  >
                    Bu Konuyu Çalış
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => setIsDetailModalOpen(false)}
                  >
                    Kapat
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}