import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Upload, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { type Topic } from "@shared/schema";

interface ShareTopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  topic: Topic | null;
  cardCount: number;
}

export default function ShareTopicModal({ isOpen, onClose, topic, cardCount }: ShareTopicModalProps) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [selectedCardCount, setSelectedCardCount] = useState(cardCount);

  // Reset form when modal opens
  React.useEffect(() => {
    if (isOpen && topic) {
      setTitle(topic.name);
      setDescription("");
      setCoverImageUrl("");
      setSelectedCardCount(cardCount);
    }
  }, [isOpen, topic, cardCount]);

  const shareTopicMutation = useMutation({
    mutationFn: async (data: {
      topicId: number;
      title: string;
      description?: string;
      coverImageUrl?: string;
      cardCount: number;
    }) => {
      const response = await fetch('/api/shared-topics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error('Paylaşım başarısız oldu');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Başarılı",
        description: "Konu başarıyla paylaşıldı!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/shared-topics"] });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Hata",
        description: error.message || "Konu paylaşılırken bir hata oluştu.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!topic) return;
    
    if (cardCount < 10) {
      toast({
        title: "Yetersiz kart",
        description: "En az 10 kart olan konular paylaşılabilir.",
        variant: "destructive",
      });
      return;
    }

    if (!title.trim()) {
      toast({
        title: "Başlık gerekli",
        description: "Lütfen konu için bir başlık girin.",
        variant: "destructive",
      });
      return;
    }

    shareTopicMutation.mutate({
      topicId: topic.id,
      title: title.trim(),
      description: description.trim() || undefined,
      coverImageUrl: coverImageUrl.trim() || undefined,
      cardCount: selectedCardCount,
    });
  };

  const handleClose = () => {
    if (!shareTopicMutation.isPending) {
      onClose();
    }
  };

  if (!topic) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Konuyu Paylaş</DialogTitle>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            "{topic.name}" konusunu Keşfet sayfasında paylaşın
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Paylaşım Metni */}
          <div className="space-y-2">
            <Label htmlFor="title">Paylaşım Metni</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Konu başlığını girin..."
              maxLength={100}
            />
            <p className="text-xs text-gray-500">
              {title.length}/100 karakter
            </p>
          </div>

          {/* Açıklama */}
          <div className="space-y-2">
            <Label htmlFor="description">Açıklama (Opsiyonel)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Bu konu hakkında açıklama yazın..."
              maxLength={300}
              rows={3}
            />
            <p className="text-xs text-gray-500">
              {description.length}/300 karakter
            </p>
          </div>

          {/* Kapak Fotoğrafı */}
          <div className="space-y-2">
            <Label htmlFor="coverImage">Kapak Fotoğrafı (Opsiyonel)</Label>
            <div className="flex gap-2">
              <Input
                id="coverImage"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="Fotoğraf URL'si girin..."
              />
              <Button type="button" variant="outline" size="icon">
                <Upload className="h-4 w-4" />
              </Button>
            </div>
            {coverImageUrl && (
              <div className="relative">
                <img
                  src={coverImageUrl}
                  alt="Kapak önizleme"
                  className="w-full h-32 object-cover rounded-lg"
                  onError={() => setCoverImageUrl("")}
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-6 w-6"
                  onClick={() => setCoverImageUrl("")}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>

          {/* Kart Bilgileri */}
          <div className="space-y-2">
            <Label>Kart Bilgileri</Label>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                {topic.name}
              </Badge>
              <span className="text-sm text-gray-600">
                {cardCount} kart
              </span>
            </div>
            {cardCount < 10 && (
              <p className="text-xs text-red-500">
                ⚠️ En az 10 kart olan konular paylaşılabilir
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={shareTopicMutation.isPending}
            >
              İptal
            </Button>
            <Button
              type="submit"
              disabled={shareTopicMutation.isPending || cardCount < 10}
            >
              {shareTopicMutation.isPending ? "Paylaşılıyor..." : "Paylaş"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}