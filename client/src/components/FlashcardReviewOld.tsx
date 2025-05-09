import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Flashcard } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useWebSocket } from "@/context/WebSocketContext";
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { X } from "lucide-react";

// Difficulty types for flashcard reviews
type Difficulty = "easy" | "medium" | "hard";

interface FlashcardReviewProps {
  flashcard: Flashcard & {
    // Oturum bilgileri için genişletilmiş tip
    currentIndex?: number;
    totalCards?: number;
    topicName?: string;
  };
  onNextCard: () => void;
  sessionMode?: boolean;
  onDifficultySelect?: (cardId: number, difficulty: string) => void;
  difficultyHistory?: {[key: number]: string[]};
  onClose?: () => void;
}

export default function FlashcardReviewOld({ 
  flashcard, 
  onNextCard, 
  sessionMode = false,
  onDifficultySelect,
  difficultyHistory = {},
  onClose
}: FlashcardReviewProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const { toast } = useToast();
  const { forceRefresh } = useWebSocket();
  
  // Zorluk istatistiklerini almaya gerek yok - artık yerel state'ten hesaplanıyor
  const { refetch: refetchStats } = useQuery<{easy: number, medium: number, hard: number}>({
    queryKey: ["/api/stats/difficulty"],
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    enabled: !sessionMode, // Oturum modunda API'yi çağırmaya gerek yok
    retry: 3, // Hata durumunda 3 kez yeniden dene
    retryDelay: 1000, // Hatalar arasında 1 saniye bekle
  });

  const handleFlip = () => {
    setIsFlipped(true);
  };

  const handleReview = async (difficulty: Difficulty) => {
    setIsReviewing(true);
    try {
      // Eğer onDifficultySelect fonksiyonu varsa (yeni özellik için) onu çağır
      if (onDifficultySelect) {
        onDifficultySelect(flashcard.id, difficulty);
      }
      
      // Oturum modu true ise veritabanına yazmayı atla
      if (!sessionMode) {
        await apiRequest("POST", `/api/flashcards/${flashcard.id}/review`, { 
          difficulty,
          sessionMode 
        });
        
        // Invalidate queries to refresh data
        queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
        queryClient.invalidateQueries({ queryKey: ["/api/stats/difficulty"] });
        
        // Hemen yenileme yap
        refetchStats();
        forceRefresh();
      } else {
        // Oturum modundaysak sadece yerel zorluk istatistiklerini güncelle
        refetchStats();
      }
      
      let message = "";
      let nextReview = "";
      
      if (sessionMode) {
        switch(difficulty) {
          case "easy":
            nextReview = "30 dakika sonra";
            message = "Kolay - Bu oturum sırasında tekrar gösterilecek";
            break;
          case "medium":
            nextReview = "5 dakika sonra";
            message = "Orta - Bu oturum sırasında kısa süre içinde tekrar gösterilecek";
            break;
          case "hard":
            nextReview = "1 dakika sonra";
            message = "Zor - Bu oturum sırasında hemen tekrar gösterilecek";
            break;
        }
      } else {
        const date = new Date();
        switch(difficulty) {
          case "easy":
            date.setDate(date.getDate() + 7);
            nextReview = date.toLocaleDateString();
            message = "Kolay - Bir hafta sonra gösterilecek";
            break;
          case "medium":
            date.setDate(date.getDate() + 3);
            nextReview = date.toLocaleDateString();
            message = "Orta - Üç gün sonra gösterilecek";
            break;
          case "hard":
            date.setDate(date.getDate() + 1);
            nextReview = date.toLocaleDateString();
            message = "Zor - Yarın gösterilecek";
            break;
        }
      }
      
      // Bildirim göster
      toast({
        title: "Değerlendirme Kaydedildi",
        description: message,
      });
      
      // Sonraki karta geç
      setIsFlipped(false);
      setTimeout(() => {
        setIsReviewing(false);
        onNextCard();
      }, 500);
    } catch (err) {
      console.error("Review error:", err);
      setIsReviewing(false);
      toast({
        title: "Hata",
        description: "Değerlendirme sırasında bir hata oluştu. Lütfen tekrar deneyin.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="fixed inset-0 flex flex-col z-50 bg-black p-4">
      <div className="relative w-full max-w-4xl mx-auto">
        {/* Kapatma butonu */}
        {onClose && (
          <button 
            onClick={onClose} 
            className="absolute right-0 top-0 p-2 text-white"
            aria-label="Kapat"
          >
            <X size={24} />
          </button>
        )}
        
        {/* Kart başlığı */}
        <div className="flex justify-between items-start mb-2">
          <div>
            <h2 className="text-white text-xl font-semibold">SM2 Tekrar Çalışması</h2>
            <div className="text-gray-400 text-sm">
              Kart {(flashcard.currentIndex !== undefined ? flashcard.currentIndex + 1 : 1)}/{flashcard.totalCards || 1} • {flashcard.topicName || "Konu"}
            </div>
          </div>
          <div>
            <span className="bg-green-600 text-white text-xs px-3 py-1 rounded-md">Oturum Modu</span>
          </div>
        </div>
        
        {/* SM2 Açıklamaları */}
        <div className="text-gray-400 text-xs mb-2">
          <div>SM2 Spaced Repetition</div>
          <ul className="list-disc ml-5 mt-0.5 space-y-0.5">
            <li>Kolay → İlk seferde doğru → Tamamlandı</li>
            <li>Orta → 1-2 kez yanlış → Kısa sürede tekrar</li>
            <li>3 kez üst üste zor/orta → Kolay demek yetmez, doğrulama gerekir</li>
          </ul>
        </div>
        
        {/* Kart bilgileri - Kutucuklar - Daha küçük */}
        <div className="flex justify-between mb-4">
          <div className="bg-[#1e293b] text-center px-4 py-2 rounded-sm w-1/4">
            <div className="text-gray-400 text-xs">Kart No</div>
            <div className="text-white">
              {(flashcard.currentIndex !== undefined ? flashcard.currentIndex + 1 : 1)}/{flashcard.totalCards || 1}
            </div>
          </div>
          
          <div className="bg-[#1e293b] text-center px-4 py-2 rounded-sm w-1/3">
            <div className="text-gray-400 text-xs">Zorluk</div>
            <div className="text-white">
              {flashcard.difficulty === 'hard' && (<span className="text-red-400">Zor</span>)}
              {flashcard.difficulty === 'medium' && (<span className="text-yellow-400">Orta</span>)}
              {flashcard.difficulty === 'easy' && (<span className="text-green-400">Kolay</span>)}
              {flashcard.difficulty === 'new' && (<span className="text-blue-400">Yeni</span>)}
            </div>
          </div>
          
          <div className="bg-[#1e293b] text-center px-4 py-2 rounded-sm w-1/4">
            <div className="text-gray-400 text-xs">Tekrar</div>
            <div className="text-white">
              {flashcard.reviewCount || 0}
            </div>
          </div>
        </div>
        
        {!isFlipped ? (
          <>
            {/* Soru yukarıda, buton ortada olacak şekilde düzenlenmiş soru içeriği */}
            <div className="flex flex-col items-center justify-start h-[calc(100vh-250px)] min-h-[400px] p-4">
              {/* Soru içeriği - yukarıya yakın olarak konumlandırıldı */}
              <div className="flex items-center justify-center w-full mt-4 mb-4" style={{ height: '45%' }}>
                {/* Soru resmi - daha yukarıda konumlandırılmış */}
                {flashcard.questionImageUrl ? (
                  <div className="flex items-center justify-center w-full h-full">
                    <LazyLoadImage
                      className="rounded-md max-h-[50vh] max-w-full object-contain"
                      effect="blur"
                      src={flashcard.questionImageUrl}
                      alt="Soru resmi"
                      onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                        toast({
                          title: "Resim Yüklenemedi",
                          description: "Görseli yüklerken bir hata oluştu.",
                          variant: "destructive",
                        });
                      }}
                    />
                  </div>
                ) : (
                  <h3 className="text-white text-4xl">
                    {flashcard.question || "Soru içeriği"}
                  </h3>
                )}
              </div>
              
              {/* Cevabı göster butonu - ortada */}
              <div className="w-full flex justify-center my-8">
                <Button 
                  onClick={handleFlip}
                  variant="outline" 
                  className="w-1/3 bg-gray-700 hover:bg-gray-600 py-3 text-lg"
                >
                  Cevabı Göster
                </Button>
              </div>
              
              {/* Alt kısmı boş bırakarak butonun daha yukarıda görünmesini sağlıyoruz */}
              <div style={{ height: '25%' }}></div>
            </div>
          </>
        ) : (
          <>
            {/* Cevap içeriği - Tam ortalanmış şekilde */}
            <div className="flex flex-col items-center justify-start h-[calc(100vh-250px)] min-h-[400px] p-4">
              {/* Cevap içeriği - merkeze konumlandırıldı */}
              <div className="flex items-center justify-center w-full mt-8" style={{ height: '55%' }}>
                {/* Cevap resmi - merkezi */}
                {flashcard.answerImageUrl ? (
                  <div className="flex items-center justify-center h-full w-full">
                    <LazyLoadImage
                      className="rounded-md max-h-[55vh] max-w-full object-contain"
                      effect="blur"
                      src={flashcard.answerImageUrl}
                      alt="Cevap resmi"
                      onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                        toast({
                          title: "Resim Yüklenemedi",
                          description: "Görseli yüklerken bir hata oluştu.",
                          variant: "destructive",
                        });
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    {/* Metin kartları için soru ve cevap gösterimi */}
                    <div className="px-4 py-3 bg-gray-800 rounded-md mb-8 inline-block min-w-[50%]">
                      <div className="text-white">{flashcard.question}</div>
                    </div>
                    
                    <h3 className="text-green-400 text-4xl mb-8 mt-4">
                      {flashcard.answer || "Cevap içeriği"}
                    </h3>
                  </div>
                )}
              </div>
              
              {/* Zorluk değerlendirme düğmeleri - daha yukarıya konumlandırıldı */}
              <div className="w-full flex space-x-8 justify-center mt-4 mb-2">
                <Button
                  onClick={() => handleReview("hard")}
                  disabled={isReviewing}
                  className="bg-red-600 hover:bg-red-700 text-white px-6 w-28 h-12"
                >
                  Zor
                </Button>
                <Button
                  onClick={() => handleReview("medium")}
                  disabled={isReviewing}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white px-6 w-28 h-12"
                >
                  Orta
                </Button>
                <Button
                  onClick={() => handleReview("easy")}
                  disabled={isReviewing}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 w-28 h-12"
                >
                  Kolay
                </Button>
              </div>
              
              {/* Alt kısmı boş bırakarak butonların daha yukarıda görünmesini sağlıyoruz */}
              <div style={{ height: '15%' }}></div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}