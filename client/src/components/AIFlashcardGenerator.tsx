import { useState, useEffect } from "react";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
  DialogDescription
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useAppContext } from "@/context/AppContext";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/context/WebSocketContext";
import { type Flashcard } from "@shared/schema";

interface AIFlashcardGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  noteContent?: string;
}

export default function AIFlashcardGenerator({ isOpen, onClose, noteContent = "" }: AIFlashcardGeneratorProps) {
  const { currentUser, topics, parentTopicStack } = useAppContext();
  const { toast } = useToast();
  const { forceRefresh } = useWebSocket();
  
  const [topicId, setTopicId] = useState<string>("");
  const [content, setContent] = useState<string>(noteContent);
  const [cardCount, setCardCount] = useState<string>("5");
  const [isPublic, setIsPublic] = useState<boolean>(false);
  
  // Form açıldığında çalışacak
  useEffect(() => {
    // Konu varsa seç
    if (parentTopicStack.length > 0) {
      // Mevcut konumda bulunuyorsak, bu konumu otomatik seç
      const currentParentId = parentTopicStack[parentTopicStack.length - 1];
      
      // Sadece kullanıcıya ait ve hala var olan konuları kontrol et
      const currentTopic = topics.find(t => 
        t.id === currentParentId && 
        t.userId === currentUser?.id
      );
      
      if (currentTopic) {
        console.log("Otomatik konu seçildi:", currentTopic.name);
        setTopicId(currentParentId.toString());
      } else {
        // Konu silinmiş veya kullanıcıya ait değilse, boş bırak
        setTopicId("");
      }
    } else {
      setTopicId("");
    }
    
    // Not içeriği var mı kontrol et
    if (noteContent) {
      setContent(noteContent);
    }
  }, [isOpen, parentTopicStack, topics, currentUser, noteContent]);
  
  const generateFlashcardsMutation = useMutation({
    mutationFn: async () => {
      console.log("AI kart oluşturma başlatıldı");
      console.log("currentUser:", currentUser);
      console.log("topicId:", topicId);
      console.log("content length:", content.trim().length);
      
      // Form validasyonları
      if (!content.trim()) {
        throw new Error("İçerik alanı boş olamaz");
      }
      
      if (content.trim().length < 50) {
        throw new Error("İçerik en az 50 karakter olmalıdır");
      }
      
      if (!topicId) {
        throw new Error("Lütfen bir konu seçin");
      }
      
      const count = parseInt(cardCount);
      if (isNaN(count) || count < 1 || count > 20) {
        throw new Error("Lütfen 1-20 arası geçerli bir kart sayısı girin");
      }
      
      // User ID'sini belirle - önce currentUser, yoksa localStorage
      let userId;
      if (currentUser?.id) {
        userId = currentUser.id;
        console.log("currentUser.id kullanılıyor:", userId);
      } else {
        // localStorage'dan user ID al
        try {
          const localUserData = localStorage.getItem('exaimen_user');
          if (localUserData) {
            const localUser = JSON.parse(localUserData);
            if (localUser.id) {
              userId = localUser.id;
              console.log("localStorage user ID kullanılıyor:", userId);
            }
          }
        } catch (error) {
          console.error("localStorage okuma hatası:", error);
        }
        
        if (!userId) {
          throw new Error("Kullanıcı girişi yapılmamış. Lütfen giriş yapın.");
        }
      }
      
      console.log("API'ye gönderilecek veriler:", {
        content: content.trim().substring(0, 50) + "...",
        count,
        topicId: parseInt(topicId),
        userId
      });
      
      // AI endpoint'e istek gönder
      return apiRequest("POST", "/api/flashcards/generate", {
        content: content.trim(),
        count: count,
        topicId: parseInt(topicId),
        userId: userId
      });
    },
    onSuccess: (response) => {
      // Başarı mesajı göster
      toast({
        title: "Başarılı",
        description: "Yapay zeka ile kartlar başarıyla oluşturuldu!",
      });
      
      // Tüm ilgili cache'leri ZORLA yenile
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
      queryClient.invalidateQueries({ queryKey: ["/api/topics-with-counts"] });
      
      // Spesifik topic için flashcard'ları da yenile
      if (topicId && currentUser?.id) {
        queryClient.invalidateQueries({ 
          queryKey: ["/api/flashcards", { 
            userId: currentUser.id, 
            topicId: parseInt(topicId), 
            includeChildTopics: true 
          }] 
        });
      }
      
      // MyFlashcards sayfası için ZORLA REFETCH (mobil uyumluluk için)
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ["/api/flashcards"] });
        queryClient.refetchQueries({ queryKey: ["/api/topics-with-counts"] });
        
        // Mobil cihazlar için ekstra cache temizliği
        queryClient.resetQueries({ queryKey: ["/api/flashcards"] });
        queryClient.resetQueries({ queryKey: ["/api/topics-with-counts"] });
      }, 500);
      
      // Mobil cache sorunları için 2. seviye temizlik
      setTimeout(() => {
        queryClient.clear();
        queryClient.refetchQueries({ queryKey: ["/api/flashcards"] });
        queryClient.refetchQueries({ queryKey: ["/api/topics-with-counts"] });
      }, 1000);
      
      console.log("✅ AI kartları oluşturuldu - cache yenilendi");
      
      // Formu kapat ve temizle
      resetForm();
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Hata",
        description: `Kartlar oluşturulurken hata oluştu: ${error}`,
        variant: "destructive",
      });
    }
  });
  
  const resetForm = () => {
    setTopicId("");
    setContent("");
    setCardCount("5");
    setIsPublic(false);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    generateFlashcardsMutation.mutate();
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <div className="max-h-[80vh] overflow-y-auto pr-2">
          <DialogHeader>
            <DialogTitle>Yapay Zeka ile Kart Oluştur</DialogTitle>
            <DialogDescription>
              Metninizden yapay zeka ile otomatik olarak soru-cevap kartları oluşturun.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="topic">Konu</Label>
                <Select 
                  value={topicId} 
                  onValueChange={setTopicId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Bir konu seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {/* Kullanıcıya ait konuları listele */}
                    {topics
                      .filter(topic => topic.userId === currentUser?.id)
                      .map((topic) => (
                        <SelectItem key={topic.id} value={topic.id.toString()}>
                          {topic.path || topic.name}
                        </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="content">İçerik</Label>
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Öğrenmek istediğiniz içeriği buraya girin. Yapay zeka bunu analiz ederek soru-cevap çiftleri oluşturacak."
                  className="min-h-32 resize-y"
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="cardCount">Kart Sayısı</Label>
                <Input 
                  id="cardCount"
                  type="number"
                  min="1"
                  max="20"
                  value={cardCount}
                  onChange={(e) => setCardCount(e.target.value)}
                />
                <div className="text-xs text-muted-foreground">
                  Oluşturulacak kart sayısını belirleyin (1-20 arası)
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="isPublic" 
                  checked={isPublic}
                  onCheckedChange={(checked) => setIsPublic(!!checked)}
                />
                <Label htmlFor="isPublic" className="text-sm">
                  Halka açık olarak paylaş
                </Label>
              </div>
              
              <DialogFooter className="mt-4 sm:justify-between">
                <div className="flex gap-2">
                  <DialogClose asChild>
                    <Button variant="outline" type="button">İptal</Button>
                  </DialogClose>
                  <Button 
                    type="submit" 
                    disabled={generateFlashcardsMutation.isPending || !content.trim() || !topicId}
                  >
                    {generateFlashcardsMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        İşleniyor...
                      </>
                    ) : "Kartları Oluştur"}
                  </Button>
                </div>
              </DialogFooter>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}