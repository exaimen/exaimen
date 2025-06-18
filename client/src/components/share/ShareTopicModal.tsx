import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from "@/context/AppContext";
import { BookOpen, Share2, Image, Users } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface ShareTopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  topic: {
    id: number;
    name: string;
    color: string;
    cardCount: number;
  } | null;
}

export default function ShareTopicModal({ isOpen, onClose, topic }: ShareTopicModalProps) {
  const { currentUser } = useAppContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");

  React.useEffect(() => {
    if (topic && isOpen) {
      setTitle(topic.name);
      setDescription("");
      setCoverImageUrl("");
    }
  }, [topic, isOpen]);

  const shareTopicMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/shared-topics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Konu paylaşılırken bir hata oluştu');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Başarılı!",
        description: "Konu başarıyla paylaşıldı.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/shared-topics'] });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Hata",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!topic || !currentUser) return;
    
    if (topic.cardCount < 10) {
      toast({
        title: "Yetersiz Kart",
        description: "Konu paylaşabilmek için en az 10 kartınız olmalı.",
        variant: "destructive",
      });
      return;
    }

    shareTopicMutation.mutate({
      userId: currentUser.id,
      topicId: topic.id,
      title: title.trim(),
      description: description.trim() || null,
      coverImageUrl: coverImageUrl.trim() || null,
      cardCount: topic.cardCount,
    });
  };

  if (!topic) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Konu Paylaş
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Konu Önizlemesi */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div 
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: topic.color }}
              />
              <div>
                <div className="font-medium text-gray-900">{topic.name}</div>
                <div className="text-sm text-gray-600 flex items-center gap-1">
                  <BookOpen className="h-3 w-3" />
                  {topic.cardCount} kart
                </div>
              </div>
            </div>
          </div>

          {/* Paylaşım Başlığı */}
          <div className="space-y-2">
            <Label htmlFor="title">Paylaşım Başlığı</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Paylaşımda görünecek başlık..."
              required
              maxLength={100}
            />
            <p className="text-xs text-gray-500">
              Bu başlık Keşfet sayfasında görünecek. Orijinal konu adınız değişmez.
            </p>
          </div>

          {/* Açıklama */}
          <div className="space-y-2">
            <Label htmlFor="description">Açıklama (İsteğe bağlı)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Konunuz hakkında kısa bir açıklama yazın..."
              rows={3}
              maxLength={300}
            />
          </div>

          {/* Kapak Görseli */}
          <div className="space-y-2">
            <Label htmlFor="coverImage">Kapak Görseli (İsteğe bağlı)</Label>
            <Input
              id="coverImage"
              value={coverImageUrl}
              onChange={(e) => setCoverImageUrl(e.target.value)}
              placeholder="Görsel URL'si..."
              type="url"
            />
          </div>

          {/* Paylaşım Koşulları */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <Users className="h-4 w-4 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <div className="font-medium mb-1">Paylaşım Kuralları:</div>
                <ul className="text-xs space-y-1">
                  <li>• Sadece kendi kartlarınız paylaşılır</li>
                  <li>• Alt konulardaki kartlar dahil edilmez</li>
                  <li>• En az 10 kart gereklidir</li>
                  <li>• Paylaşılan kartlar herkese açık olur</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Butonlar */}
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              İptal
            </Button>
            <Button 
              type="submit" 
              disabled={shareTopicMutation.isPending || !title.trim()}
            >
              {shareTopicMutation.isPending ? "Paylaşılıyor..." : "Paylaş"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}