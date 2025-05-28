import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Flashcard } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useWebSocket } from "@/context/WebSocketContext";
import { useTheme } from "@/context/ThemeContext";
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { X, ChevronDown } from "lucide-react";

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
  const [showAlgorithm, setShowAlgorithm] = useState(false);
  const { toast } = useToast();
  const { forceRefresh } = useWebSocket();
  const { theme } = useTheme();
  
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
      
      // Bildirim göstermeyi kaldırdık, kullanıcının isteği üzerine
      
      // Sonraki karta geç
      setIsFlipped(false);
      setTimeout(() => {
        setIsReviewing(false);
        onNextCard();
      }, 300); // Biraz daha hızlı geçiş için süreyi kısalttık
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
    <div className={`fixed inset-0 flex flex-col z-50 ${theme === 'dark' ? 'bg-black' : 'bg-white'} p-0`}>
      <div className="relative w-full h-full mx-auto">
        {/* Kapatma butonu */}
        {onClose && (
          <button 
            onClick={onClose} 
            className={`absolute right-0 top-0 p-2 ${theme === 'dark' ? 'text-white' : 'text-black'}`}
            aria-label="Kapat"
          >
            <X size={24} />
          </button>
        )}
        
        {/* Kart başlığı - Daha compakt ve küçük */}
        <div className={`flex justify-between items-start px-4 pt-4 pb-2 bg-gradient-to-b ${theme === 'dark' ? 'from-black/70' : 'from-white/70'} to-transparent absolute top-0 left-0 right-0 z-10`}>
          <div>
            <h2 className={`${theme === 'dark' ? 'text-white' : 'text-black'} text-lg md:text-lg text-sm font-semibold`}>SM2 Tekrar Çalışması</h2>
            <div className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} text-xs`}>
              Kart {(flashcard.currentIndex !== undefined ? flashcard.currentIndex + 1 : 1)}/{flashcard.totalCards || 1} • {flashcard.topicName || "Konu"}
            </div>
          </div>
          
          {/* Kart bilgileri - mobile responsive */}
          <div className="flex space-x-1 md:space-x-2 items-center">
            <div className={`${theme === 'dark' ? 'bg-[#1e293b]' : 'bg-gray-200'} text-center px-1 md:px-2 py-1 rounded-sm text-xs`}>
              <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>No: </span>
              <span className={`${theme === 'dark' ? 'text-white' : 'text-black'}`}>{(flashcard.currentIndex !== undefined ? flashcard.currentIndex + 1 : 1)}</span>
            </div>
            
            <div className={`${theme === 'dark' ? 'bg-[#1e293b]' : 'bg-gray-200'} text-center px-1 md:px-2 py-1 rounded-sm text-xs`}>
              <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Zorluk: </span>
              {flashcard.difficulty === 'hard' && (<span className="text-red-400">Zor</span>)}
              {flashcard.difficulty === 'medium' && (<span className="text-yellow-400">Orta</span>)}
              {flashcard.difficulty === 'easy' && (<span className="text-green-400">Kolay</span>)}
              {flashcard.difficulty === 'new' && (<span className="text-blue-400">Yeni</span>)}
            </div>
            
            <div className={`${theme === 'dark' ? 'bg-[#1e293b]' : 'bg-gray-200'} text-center px-1 md:px-2 py-1 rounded-sm text-xs`}>
              <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Tekrar: </span>
              <span className={`${theme === 'dark' ? 'text-white' : 'text-black'}`}>{flashcard.reviewCount || 0}</span>
            </div>
            
            <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-sm">Oturum</span>
          </div>
        </div>
        
        {/* Kartların çalışma durumu bilgisi ve algoritma açıklaması */}
        <div className="absolute top-16 left-0 right-0 flex justify-between px-4 z-10">
          <div className="bg-black/40 text-white px-3 py-2 rounded-lg backdrop-blur-sm text-xs flex items-center space-x-3">
            <div>
              <span className="text-green-400">Tamamlanan:</span> {(flashcard.currentIndex || 0)}
            </div>
            <div>|</div>
            <div>
              <span className="text-yellow-400">Kalan:</span> {((flashcard.totalCards || 1) - (flashcard.currentIndex || 0)) - 1}
            </div>
            <div>|</div>
            <div>
              <span className="text-blue-400">Toplam:</span> {flashcard.totalCards || 1}
            </div>
          </div>
          
          <div 
            onClick={() => setShowAlgorithm(!showAlgorithm)} 
            className="bg-black/40 text-white px-3 py-2 rounded-lg backdrop-blur-sm text-xs cursor-pointer hover:bg-black/60"
          >
            SM2 Algoritması <ChevronDown className="h-3 w-3 inline ml-1" />
          </div>
        </div>
        
        {/* SM2 algoritması açıklaması - Tıklandığında gösterilir */}
        {showAlgorithm && (
          <div className="absolute top-28 right-4 bg-black/80 text-white p-3 rounded-lg backdrop-blur-md text-xs z-20 max-w-xs shadow-lg">
            <h3 className="font-semibold mb-1">SM2 Spaced Repetition</h3>
            <ul className="list-disc ml-4 space-y-1">
              <li><span className="text-green-400">Kolay</span> → İlk seferde doğru → Tamamlandı</li>
              <li><span className="text-yellow-400">Orta</span> → 1-2 kez yanlış → Kısa sürede tekrar</li>
              <li><span className="text-red-400">Zor</span> → Birkaç kez yanlış → Daha sık tekrar</li>
              <li>3 kez üst üste zor/orta → Kolay demek yetmez, doğrulama gerekir</li>
            </ul>
            <div 
              onClick={() => setShowAlgorithm(false)}
              className="absolute top-1 right-1 p-1 cursor-pointer hover:bg-gray-700 rounded-full"
            >
              <X className="h-3 w-3" />
            </div>
          </div>
        )}
        
        {!isFlipped ? (
          <>
            {/* Soru içeriği - tam ekran için optimize edilmiş */}
            <div className="flex flex-col items-center justify-between h-full min-h-[calc(100vh-250px)] p-0 relative">
              {/* Soru içeriği - ortada konumlandırıldı */}
              <div className="flex-grow flex items-center justify-center w-full py-4">
                {/* Soru resmi - sınırlı boyutta (30vh) */}
                {flashcard.questionImageUrl ? (
                  <div className="flex items-center justify-center w-full"> 
                    <LazyLoadImage
                      className="rounded-md object-contain max-h-[30vh] max-w-[90%]"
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
                  <div className="flex items-center justify-center w-full py-10">
                    <h3 className={`${theme === 'dark' ? 'text-white' : 'text-black'} text-2xl md:text-4xl lg:text-5xl px-4 md:px-6 text-center leading-relaxed`}>
                      {flashcard.question || "Soru içeriği"}
                    </h3>
                  </div>
                )}
              </div>
              
              {/* Cevabı göster butonu - mobile responsive */}
              <div className={`w-full flex justify-center py-4 md:py-6 bg-gradient-to-t ${theme === 'dark' ? 'from-black' : 'from-white'} to-transparent`}>
                <Button 
                  onClick={handleFlip}
                  variant="outline" 
                  className={`w-full max-w-sm md:max-w-md mx-4 ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-200 hover:bg-gray-300 text-black border-gray-400'} py-3 md:py-4 text-lg md:text-xl shadow-lg`}
                >
                  Cevabı Göster
                </Button>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Cevap içeriği - tam ekran için optimize edilmiş */}
            <div className="flex flex-col items-center justify-between h-full min-h-[calc(100vh-250px)] p-0 relative">
              {/* Cevap içeriği - ortada konumlandırıldı */}
              <div className="flex-grow flex items-center justify-center w-full py-4">
                {/* Cevap resmi - sınırlı boyutta (40vh) */}
                {flashcard.answerImageUrl ? (
                  <div className="flex items-center justify-center w-full"> 
                    <LazyLoadImage
                      className="rounded-md object-contain max-h-[40vh] max-w-[90%]"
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
                  <div className="flex flex-col items-center w-full max-w-3xl mx-auto py-8 px-4">
                    {/* Metin kartları için soru gösterimi */}
                    <div className="px-6 py-4 bg-gray-800 rounded-md mb-6 w-full">
                      <div 
                        className="text-white text-center" 
                        style={{
                          fontSize: '18px',
                          fontWeight: '500',
                          lineHeight: '1.5',
                          padding: '5px'
                        }}
                      >
                        {flashcard.question}
                      </div>
                    </div>
                    
                    {/* Cevap gösterimi - büyük ve belirgin */}
                    <div 
                      className="text-white text-left p-1 mb-8"
                      style={{ 
                        fontSize: '18px', /* Daha da büyük font boyutu */
                        lineHeight: '1.4',
                        maxHeight: '200px',
                        overflow: 'auto',
                        border: '1px solid #444',
                        backgroundColor: 'rgba(0,0,0,0.4)',
                        borderRadius: '4px',
                        padding: '10px',
                        fontWeight: '400'
                      }}
                    >
                      {flashcard.answer || "Cevap içeriği"}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Zorluk değerlendirme butonları - mobile responsive */}
              <div className={`w-full flex justify-center pb-4 md:pb-6 pt-3 md:pt-4 bg-gradient-to-t ${theme === 'dark' ? 'from-black' : 'from-white'} to-transparent`}>
                <div className="flex space-x-2 md:space-x-4 max-w-sm md:max-w-md w-full mx-4 justify-between">
                  <Button
                    onClick={() => handleReview("hard")}
                    disabled={isReviewing}
                    className="bg-red-600 hover:bg-red-700 text-white flex-1 py-3 md:py-4 text-sm md:text-lg shadow-lg"
                  >
                    Zor
                  </Button>
                  <Button
                    onClick={() => handleReview("medium")}
                    disabled={isReviewing}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white flex-1 py-3 md:py-4 text-sm md:text-lg shadow-lg"
                  >
                    Orta
                  </Button>
                  <Button
                    onClick={() => handleReview("easy")}
                    disabled={isReviewing}
                    className="bg-green-600 hover:bg-green-700 text-white flex-1 py-3 md:py-4 text-sm md:text-lg shadow-lg"
                  >
                    Kolay
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}