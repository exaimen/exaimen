import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAppContext } from "@/context/AppContext";
import { Image, Send, X } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

export default function PostCreate() {
  const [content, setContent] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { currentUser } = useAppContext();
  
  // Dosya seçimi
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // Dosya türü kontrolü
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Hata",
          description: "Lütfen sadece resim dosyası seçin",
          variant: "destructive",
        });
        return;
      }
      
      // Dosya boyutu kontrolü (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Hata",
          description: "Resim dosyası 5MB'dan küçük olmalıdır",
          variant: "destructive",
        });
        return;
      }
      
      setSelectedImage(file);
      
      // Önizleme oluştur
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Seçili resmi kaldır
  const removeSelectedImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };
  
  // Form gönderimi
  const postMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("Oturum açmanız gerekiyor");
      if (!content.trim() && !selectedImage) throw new Error("İçerik veya resim ekleyin");
      
      // Önce post verilerini oluşturalım
      const postData = {
        userId: currentUser.id,
        type: "post", // post tipi
        title: "", // Başlık boş olabilir
        content: content.trim(),
        imageUrl: null, // Şimdilik null, resim yükleme işlemi ayrı yapılacak
        contentReferenceId: null, // Referans içerik ID'si (varsa)
        contentReferenceType: null // Referans içerik tipi (varsa)
      };
      
      // Post verisini gönder
      const response = await apiRequest("POST", "/api/posts", postData);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Post oluşturulurken bir hata oluştu");
      }
      
      const createdPost = await response.json();
      
      // Eğer resim varsa, ayrı bir endpoint ile yüklenebilir (şu an için bu özellik devre dışı)
      if (selectedImage && createdPost.id) {
        // Burada gelecekte resim yükleme kodunu ekleyebiliriz
        // Örnek: const imageUploadResponse = await uploadImage(createdPost.id, selectedImage);
      }
      
      return createdPost;
    },
    onSuccess: () => {
      // Formu temizle
      setContent("");
      setSelectedImage(null);
      setImagePreview(null);
      
      // Postları yeniden çek
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      
      toast({
        title: "Başarılı!",
        description: "Gönderiniz paylaşıldı.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Hata",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Konu veya kartlarla ilgili gönderimler için
  const handleShareContent = (type: 'topic' | 'flashcard', id: number) => {
    // Burada konu veya kart paylaşımı için mantık eklenebilir
    const contentPrefix = type === 'topic' 
      ? 'Konumu paylaşıyorum: ' 
      : 'Kartımı paylaşıyorum: ';
    
    setContent(contentPrefix + '#' + id);
  };
  
  return (
    <Card className="mb-6">
      <CardContent className="p-4">
        <div className="flex gap-3">
          <Avatar>
            <AvatarImage 
              src={currentUser?.avatarUrl || ""} 
              alt={currentUser?.displayName || currentUser?.username} 
            />
            <AvatarFallback>
              {currentUser?.displayName?.[0] || currentUser?.username?.[0] || "U"}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <Textarea
              placeholder="Ne düşünüyorsun? Konularını veya kartlarını paylaşabilirsin..."
              className="resize-none border-0 focus-visible:ring-0 text-base px-0"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
            />
            
            {/* Resim önizleme */}
            {imagePreview && (
              <div className="relative mt-2 rounded-md overflow-hidden border border-gray-200">
                <img
                  src={imagePreview}
                  alt="Resim önizleme"
                  className="w-full max-h-60 object-contain"
                />
                <button
                  className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1"
                  onClick={removeSelectedImage}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0 flex justify-between">
        <div>
          {/* Resim yükleme */}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileSelect}
          />
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Image className="h-4 w-4 mr-2" />
            Resim Ekle
          </Button>
        </div>
        
        <Button
          size="sm"
          onClick={() => postMutation.mutate()}
          disabled={postMutation.isPending || (!content.trim() && !selectedImage)}
        >
          {postMutation.isPending ? (
            "Paylaşılıyor..."
          ) : (
            <>
              <Send className="h-4 w-4 mr-2" />
              Paylaş
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}