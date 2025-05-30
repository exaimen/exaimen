import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Flashcard } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useWebSocket } from "@/context/WebSocketContext";
import ReactMarkdown from 'react-markdown';
import { useTheme } from "@/context/ThemeContext";
import { X, Info, Sun, Moon } from "lucide-react";

// Difficulty types for flashcard reviews
type Difficulty = "easy" | "medium" | "hard";

interface FlashcardReviewProps {
  flashcard: Flashcard & {
    currentIndex?: number;
    totalCards?: number;
    topicName?: string;
  };
  onNextCard: () => void;
  sessionMode?: boolean;
  onDifficultySelect?: (cardId: number, difficulty: string) => void;
  difficultyHistory?: {[key: number]: string[]};
}

export default function FlashcardReview({ 
  flashcard, 
  onNextCard, 
  sessionMode = false,
  onDifficultySelect,
  difficultyHistory = {}
}: FlashcardReviewProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [showAlgorithm, setShowAlgorithm] = useState(false);
  const { toast } = useToast();
  const { forceRefresh } = useWebSocket();
  // Ana uygulamanın tema sistemini kullan
  const { theme: mainTheme, setTheme } = useTheme();
  
  // Tema durumunu belirle (system ise otomatik algıla)
  const theme = mainTheme === 'system' 
    ? (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : mainTheme;
  
  // Oturum modu için konsola debug çıktısı
  useEffect(() => {
    if (sessionMode) {
      console.log("Oturum modu aktif. Kart cevap uzunluğu:", flashcard.answer?.length);
    }
  }, [sessionMode, flashcard]);
  
  // API'den istatistik almak için
  const { data: stats } = useQuery({
    queryKey: ['/api/stats/difficulty'],
    enabled: false,
  });

  const handleReview = (difficulty: Difficulty) => {
    if (isReviewing) return;
    
    console.log(`🎯 handleFlashcardReview called - Card: ${flashcard.id}, Difficulty: ${difficulty}`);
    
    // Session modunda hard/medium kartları için özel işlem
    if (sessionMode && (difficulty === 'hard' || difficulty === 'medium')) {
      console.log(`✅ Card ${flashcard.id} ${difficulty} olarak işaretlendi - session sonunda tekrar gelecek`);
      
      // Session kartlarını localStorage'a kaydet
      const existingData = localStorage.getItem('sessionReviewCards');
      let sessionReviews = existingData ? JSON.parse(existingData) : [];
      
      // Kart zaten listede var mı kontrol et
      if (!sessionReviews.find((c: any) => c.id === flashcard.id)) {
        sessionReviews.push({
          ...flashcard,
          sessionDifficulty: difficulty,
          reviewedAt: Date.now()
        });
        localStorage.setItem('sessionReviewCards', JSON.stringify(sessionReviews));
        console.log(`✅ ${difficulty} kart ${flashcard.id} session listesine eklendi! Toplam: ${sessionReviews.length}`);
      }
    }
    
    // Easy kartlar için session'dan çıkar
    if (sessionMode && difficulty === 'easy') {
      const existingData = localStorage.getItem('sessionReviewCards');
      if (existingData) {
        let sessionReviews = JSON.parse(existingData);
        sessionReviews = sessionReviews.filter((c: any) => c.id !== flashcard.id);
        localStorage.setItem('sessionReviewCards', JSON.stringify(sessionReviews));
        console.log(`✅ Card ${flashcard.id} removed from session (less than 3 hard/medium)`);
      }
    }
    
    // Session bitiş kontrolü
    if (flashcard.currentIndex !== undefined && flashcard.totalCards !== undefined) {
      const isLastCard = flashcard.currentIndex >= flashcard.totalCards - 1;
      
      if (isLastCard && sessionMode) {
        console.log(`✅ Session completed - no hard cards to repeat`);
        setTimeout(() => {
          const sessionData = localStorage.getItem('sessionReviewCards');
          if (sessionData) {
            const hardCards = JSON.parse(sessionData);
            if (hardCards.length > 0) {
              console.log(`🔄 Restarting session with ${hardCards.length} hard cards`);
              // Session yeniden başlatma eventi gönder
              window.dispatchEvent(new CustomEvent('restartSessionWithHardCards', {
                detail: { hardCards }
              }));
              return;
            }
          }
          // Tüm kartlar kolay ise session'ı sonlandır
          localStorage.removeItem('sessionReviewCards');
          window.dispatchEvent(new CustomEvent('sessionCompleted'));
        }, 100);
      }
    }
    
    // Karta ilerle
    if (onDifficultySelect) {
      onDifficultySelect(flashcard.id, difficulty);
    }
    
    setIsFlipped(false);
    onNextCard();
    
    // API isteğini arka planda gönder
    apiRequest("POST", `/api/flashcards/${flashcard.id}/review`, { 
      difficulty,
      sessionMode 
    }).then((response) => {
      if (response && forceRefresh) {
        forceRefresh();
      }
    }).catch((error) => {
      console.error("Review error:", error);
    });
  };

  // Markdown içeriğindeki bağlantıları düzenle
  const processMarkdown = (content: string) => {
    if (!content) return '';
    return content.trim();
  };
  
  // İçerik uzunluğu analizi yapan yardımcı fonksiyon
  const truncateIfNeeded = (text: string | undefined, maxLength = 3000): string => {
    if (!text) return '';
    if (text.length > maxLength) {
      return text.substring(0, maxLength) + '...';
    }
    return text;
  };

  return (
    <div 
      className={`relative w-full rounded-lg shadow-lg overflow-hidden min-h-screen ${
        theme === 'dark' 
          ? 'bg-gradient-to-br from-gray-900 to-black text-white' 
          : 'bg-gradient-to-br from-blue-50 to-indigo-100 text-black'
      }`}
    >
      {/* Üst bilgi çubuğu */}
      <div className={`px-4 py-3 ${
        theme === 'dark' ? 'bg-gray-800/80' : 'bg-white/80'
      } backdrop-blur-md border-b ${
        theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
      } sticky top-0 z-10`}>
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            {sessionMode && (
              <Badge 
                variant="outline" 
                className={`${
                  theme === 'dark' 
                    ? 'bg-green-900/60 text-green-400 border-green-700' 
                    : 'bg-green-100 text-green-700 border-green-300'
                } px-2 py-1 text-xs`}
              >
                Oturum Modu
              </Badge>
            )}
            {flashcard.topicName && (
              <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                {flashcard.topicName}
              </span>
            )}
            {flashcard.currentIndex !== undefined && flashcard.totalCards && (
              <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                {flashcard.currentIndex + 1}/{flashcard.totalCards}
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Oturum modunda tema değiştirme butonu gösterme */}
            {!sessionMode && (
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className={`p-2 rounded-full ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-700 text-gray-300' 
                    : 'hover:bg-gray-200 text-gray-600'
                } transition-colors`}
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            )}
            <button
              onClick={() => setShowAlgorithm(!showAlgorithm)}
              className={`p-2 rounded-full ${
                theme === 'dark' 
                  ? 'hover:bg-gray-700 text-gray-300' 
                  : 'hover:bg-gray-200 text-gray-600'
              } transition-colors`}
            >
              <Info className="h-4 w-4" />
            </button>
          </div>
        </div>
        
        {/* SM2 algoritması açıklaması */}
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
      </div>
        
      {!isFlipped ? (
        <>
          {/* Soru içeriği - tam ekran için optimize edilmiş */}
          <div className="flex flex-col h-full min-h-[calc(100vh-180px)]">
            {/* Soru içeriği - daha fazla alan kaplar */}
            <div className="flex-grow flex items-center justify-center w-full py-8">
              {/* Soru resmi veya text */}
              {flashcard.questionImageUrl ? (
                <div className="flex items-center justify-center w-full"> 
                  <img
                    className="rounded-md object-contain max-h-[40vh] max-w-[90%]"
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
                <div className="flex items-center justify-center w-full">
                  <h3 className={`${theme === 'dark' ? 'text-white' : 'text-black'} text-4xl md:text-5xl lg:text-6xl px-6 text-center font-medium leading-tight`}>
                    {flashcard.question || "Soru içeriği"}
                  </h3>
                </div>
              )}
            </div>
              
            {/* Alt kısım - buton tam ekranın altında sabit konum */}
            <div className={`fixed bottom-0 left-0 right-0 ${
              theme === 'dark' 
                ? 'bg-gray-900 border-gray-700' 
                : 'bg-white border-gray-200'
            } border-t p-6`}>
              <div className="max-w-md mx-auto">
                <Button 
                  onClick={() => setIsFlipped(true)}
                  className={`w-full text-lg py-4 font-medium ${
                    theme === 'dark' 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  } transition-all duration-200 shadow-lg rounded-xl`}
                >
                  Cevabı Göster
                </Button>
                
                <p className={`mt-3 text-sm text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Cevabı düşündükten sonra kartı çevirin
                </p>
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Cevap içeriği - tam ekran için optimize edilmiş */}
          <div className="flex flex-col items-center justify-between h-full min-h-[calc(100vh-350px)] p-0 relative">
            {/* Cevap içeriği - ortada konumlandırıldı */}
            <div className="flex-grow flex items-center justify-center w-full py-4">
              {/* Cevap resmi veya text */}
              {flashcard.answerImageUrl ? (
                <div className="flex items-center justify-center w-full"> 
                  <img
                    className="rounded-md object-contain max-h-[30vh] max-w-[90%]"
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
                <div className="flex items-center justify-center w-full py-10 px-6">
                  <div className={`text-center ${theme === 'dark' ? 'text-white' : 'text-black'} text-2xl md:text-3xl`}>
                    <ReactMarkdown>
                      {processMarkdown(truncateIfNeeded(flashcard.answer))}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
              
            {/* Alt kısım - zorluk butonları tam ekranın altında sabit konum */}
            <div className={`fixed bottom-0 left-0 right-0 ${
              theme === 'dark' 
                ? 'bg-gray-900 border-gray-700' 
                : 'bg-white border-gray-200'
            } border-t p-6`}>
              <div className="max-w-md mx-auto">
                <div className="grid grid-cols-3 gap-4">
                  <Button
                    onClick={() => handleReview("hard")}
                    disabled={isReviewing}
                    className="bg-red-600 hover:bg-red-700 text-white py-4 text-lg font-medium transition-all duration-200 rounded-xl shadow-lg"
                  >
                    {isReviewing ? "..." : "Zor"}
                  </Button>
                  
                  <Button
                    onClick={() => handleReview("medium")}
                    disabled={isReviewing}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white py-4 text-lg font-medium transition-all duration-200 rounded-xl shadow-lg"
                  >
                    {isReviewing ? "..." : "Orta"}
                  </Button>
                  
                  <Button
                    onClick={() => handleReview("easy")}
                    disabled={isReviewing}
                    className="bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-medium transition-all duration-200 rounded-xl shadow-lg"
                  >
                    {isReviewing ? "..." : "Kolay"}
                  </Button>
                </div>
                
                <p className={`mt-3 text-sm text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Bu kartı ne kadar iyi biliyorsunuz?
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}