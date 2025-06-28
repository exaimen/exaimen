import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function Explore() {
  const { currentUser } = useAppContext();
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);

  // Fetch posts
  const { data: allPosts = [], isLoading: postsLoading } = useQuery({
    queryKey: ["/api/posts"],
    enabled: !!currentUser,
  });

  // Fetch shared topics
  const { data: sharedTopics = [], isLoading: sharedTopicsLoading } = useQuery({
    queryKey: ["/api/shared-topics"],
    enabled: !!currentUser,
  });

  if (postsLoading || sharedTopicsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p>Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Keşfet</h1>
        <Button
          onClick={() => setIsShareDialogOpen(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Konu Paylaş
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-semibold text-gray-600">Toplam Gönderi</h3>
          <p className="text-2xl font-bold text-purple-600">{allPosts.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-semibold text-gray-600">Paylaşılan Konular</h3>
          <p className="text-2xl font-bold text-blue-600">{sharedTopics.length}</p>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sharedTopics.map((topic: any) => (
          <div key={topic.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-gray-800">{topic.title}</h3>
              <span className="text-sm text-gray-500">
                {topic.cardCount || 0} kart
              </span>
            </div>
            
            <p className="text-gray-600 mb-4 line-clamp-3">
              {topic.description || "Açıklama yok"}
            </p>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <img 
                  src={topic.user?.avatarUrl || '/default-avatar.png'} 
                  alt={topic.user?.displayName || 'Kullanıcı'}
                  className="w-6 h-6 rounded-full"
                />
                <span className="text-sm text-gray-600">
                  {topic.user?.displayName || 'Anonim'}
                </span>
              </div>
              
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => console.log('Konu detayı:', topic.id)}
              >
                İncele
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {sharedTopics.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500 mb-4">
            Henüz paylaşılan konu bulunmuyor.
          </div>
          <Button
            onClick={() => setIsShareDialogOpen(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            İlk konuyu paylaş
          </Button>
        </div>
      )}

      {/* Simple Dialog Placeholder */}
      {isShareDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-bold mb-4">Konu Paylaş</h2>
            <p className="text-gray-600 mb-4">
              Konu paylaşma özelliği yakında eklenecek.
            </p>
            <Button
              onClick={() => setIsShareDialogOpen(false)}
              className="w-full"
            >
              Kapat
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}