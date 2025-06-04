import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Flashcard } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useWebSocket } from "@/context/WebSocketContext";
import ReactMarkdown from 'react-markdown';
import { useTheme } from "next-themes";
import { X, Info } from "lucide-react";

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
  randomMode?: boolean; // Random çalışma modu kontrolü
  onDifficultySelect?: (cardId: number, difficulty: string) => void;
  difficultyHistory?: {[key: number]: string[]};
  sessionStartTime?: number | null;
  onTimedRepeatCard?: (cardId: number, delay: number) => void;
  onTopicCountRefresh?: () => void;
  onSessionComplete?: () => void;
}

export default function FlashcardReview({ 
  flashcard, 
  onNextCard, 
  sessionMode = false,
  randomMode = false,
  onDifficultySelect,
  difficultyHistory = {},
  sessionStartTime,
  onTimedRepeatCard,
  onTopicCountRefresh,
  onSessionComplete
}: FlashcardReviewProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [showAlgorithm, setShowAlgorithm] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const { toast } = useToast();
  const { forceRefresh } = useWebSocket();
  const { theme } = useTheme();
  
  // 🧠 Aktif/Pasif Kart Belirleme Algoritması
  const isCardActive = (card: Flashcard): boolean => {
    // Giriş Verileri
    const lastReviewedAt = card.lastReviewed;
    const totalEasy = card.easyCount || 0;
    const totalMedium = card.mediumCount || 0;
    const totalHard = card.hardCount || 0;
    
    // Eğer hiç çalışılmamışsa aktif
    if (!lastReviewedAt) return true;
    
    // Adım 2: Kartın tekrar edilmemesi gereken gün sayısını belirle
    let inactiveDays = 0;

    if (totalHard >= 3) {
      // 3+ zor seçildiyse → 1 gün pasif
      inactiveDays = 1;
    }
    else if (totalEasy > 0 && totalMedium === 0 && totalHard === 0) {
      // Sadece kolay seçildiyse → 4 gün pasif
      inactiveDays = 4;
    }
    else if (
      (totalMedium >= 2 && totalHard >= 1) ||
      (totalHard >= 2 && totalMedium >= 1)
    ) {
      // En az 2 orta + 1 zor veya 2 zor + 1 orta → 2 gün pasif
      inactiveDays = 2;
    }
    else if (totalMedium >= 3) {
      // 3+ orta → 2 gün pasif
      inactiveDays = 2;
    }
    else if (
      (totalMedium === 1 && totalHard === 1) ||
      (totalMedium + totalHard >= 1 && totalMedium + totalHard <= 2)
    ) {
      // 1 orta + 1 zor veya toplamda 1–2 orta/zor → 2 gün pasif
      inactiveDays = 2;
    }
    
    // Adım 3: Şu anki zamana göre kart aktif mi kontrol et
    const now = new Date();
    const lastReviewedDate = new Date(lastReviewedAt);
    const diffInDays = (now.getTime() - lastReviewedDate.getTime()) / (1000 * 60 * 60 * 24);

    return diffInDays >= inactiveDays;
  };
  
  // Kronometre - oturum süresi takibi
  useEffect(() => {
    if (sessionMode && sessionStartTime) {
      const interval = setInterval(() => {
        const currentTime = Date.now();
        const elapsed = Math.floor((currentTime - sessionStartTime) / 1000);
        setSessionTime(elapsed);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [sessionMode, sessionStartTime]);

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
    
    console.log(`🔥🔥🔥 FLASHCARD REVIEW BUTTON CLICKED: ${difficulty.toUpperCase()} - Card: ${flashcard.id}`);
    console.log(`🔍 Debug - sessionMode: ${sessionMode}, onTimedRepeatCard: ${!!onTimedRepeatCard}, sessionStartTime: ${!!sessionStartTime}`);
    
    // ZOR BUTON TEST
    if (difficulty === "hard") {
      console.log(`🚨🚨🚨 ZOR BUTON ÇALIŞTI! Kart ${flashcard.id} için ZOR yanıt algılandı!`);
    }
    
    // Zaman bazlı tekrar sistemi - mevcut algoritmayla paralel çalışır
    if (sessionMode && onTimedRepeatCard) {
      let delayMinutes = 0;
      const currentTime = Date.now();
      
      if (difficulty === "hard") {
        delayMinutes = 0.5; // 30 saniye sonra tekrar
        const repeatTime = new Date(currentTime + (delayMinutes * 60 * 1000));
        console.log(`⏰ ZOR KART TESPIT EDİLDİ! ${difficulty.toUpperCase()} KART ${flashcard.id}: 30 saniye sonra tekrar (${repeatTime.toLocaleTimeString()})`);
        console.log(`🚀 handleTimedRepeatCard ÇAĞRILIYOR: cardId=${flashcard.id}, delayMinutes=${delayMinutes}`);
      } else if (difficulty === "medium") {
        delayMinutes = 1; // 1 dakika sonra tekrar
        const repeatTime = new Date(currentTime + (delayMinutes * 60 * 1000));
        console.log(`⏰ ORTA KART TESPIT EDİLDİ! ${difficulty.toUpperCase()} KART ${flashcard.id}: 1 dakika sonra tekrar (${repeatTime.toLocaleTimeString()})`);
        console.log(`🚀 handleTimedRepeatCard ÇAĞRILIYOR: cardId=${flashcard.id}, delayMinutes=${delayMinutes}`);
      } else if (difficulty === "easy") {
        console.log(`✅ KOLAY KART ${flashcard.id}: Zaman bazlı sistemden çıkarılıyor`);
        // KOLAY kartlar tekrar edilmez
      }
      
      if (delayMinutes > 0) {
        onTimedRepeatCard(flashcard.id, delayMinutes);
        console.log(`🔔 Zaman bazlı tekrar zamanlandı: Kart ${flashcard.id} -> ${delayMinutes} dakika`);
      }
    }
    
    // Mevcut algoritma - kesinlikle korunuyor - SADECE random mode değilse
    if (onDifficultySelect && !randomMode) {
      onDifficultySelect(flashcard.id, difficulty);
    }
    
    setIsFlipped(false);
    
    // Check if this is the last card in session mode
    if (sessionMode && flashcard.currentIndex !== undefined && flashcard.totalCards) {
      const isLastCard = flashcard.currentIndex >= flashcard.totalCards - 1;
      console.log(`🔍 Session check: currentIndex=${flashcard.currentIndex}, totalCards=${flashcard.totalCards}, isLastCard=${isLastCard}`);
      
      if (isLastCard && onSessionComplete) {
        console.log(`✅ Last card completed - triggering session end`);
        setTimeout(() => {
          onSessionComplete();
        }, 150);
        return; // Don't call onNextCard for last card
      }
    }
    
    // Don't immediately call onNextCard() - let algorithm handle it
    setTimeout(() => {
      onNextCard();
    }, 100);
    
    // API isteğini arka planda gönder - SADECE random mode değilse
    console.log(`🔍 DEBUG: randomMode = ${randomMode}, sessionMode = ${sessionMode}`);
    if (!randomMode) {
      console.log("📤 Normal mod - API çağrısı yapılıyor");
      apiRequest("POST", `/api/flashcards/${flashcard.id}/review`, { 
        difficulty,
        sessionMode 
      }).then((response) => {
        // Topic sayılarını direkt invalidate et - exact format match
        console.log("🔄 Topic sayıları direkt invalidate ediliyor...");
        queryClient.invalidateQueries({ 
          queryKey: ['/api/topics-with-counts'],
          exact: false 
        });
        
        // Kart çalışma sonrası topic sayılarını hemen güncelle
        if (onTopicCountRefresh) {
          console.log("🔄 Topic sayıları güncelleniyor...");
          onTopicCountRefresh();
        }
        
        if (response && forceRefresh) {
          forceRefresh();
        }
      }).catch((error) => {
        console.error("Review error:", error);
        // Hata durumunda bile kullanıcıyı engellemiyoruz
      });
    } else {
      console.log("🎲 RANDOM MOD: Kart çalışıldı ama veritabanına kaydedilmedi");
    }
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
            {/* Kronometre - oturum süresi */}
            {sessionMode && sessionStartTime && (
              <div className={`text-xs font-mono px-1.5 py-0.5 rounded-sm ${
                theme === 'dark' 
                  ? 'bg-blue-900/40 text-blue-300 border border-blue-800' 
                  : 'bg-blue-50 text-blue-600 border border-blue-200'
              }`}>
                {Math.floor(sessionTime / 60).toString().padStart(2, '0')}:{(sessionTime % 60).toString().padStart(2, '0')}
              </div>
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
          <div className="flex flex-col items-center justify-between h-full min-h-[calc(100vh-200px)] p-0 relative">
            {/* Soru içeriği - ortada konumlandırıldı */}
            <div className="flex-grow flex items-center justify-center w-full py-4">
              {/* Soru resmi veya text */}
              {flashcard.questionImageUrl ? (
                <div className="flex items-center justify-center w-full"> 
                  <img
                    className="rounded-md object-contain max-h-[30vh] max-w-[90%]"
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
                  <h3 className={`${theme === 'dark' ? 'text-white' : 'text-black'} text-4xl md:text-5xl px-6 text-center`}>
                    {flashcard.question || "Soru içeriği"}
                  </h3>
                </div>
              )}
            </div>
              
            {/* Alt kısım - buton ve bilgi */}
            <div className="flex-shrink-0 pb-10 pt-2 px-6 text-center w-full">
              <Button 
                onClick={() => setIsFlipped(true)}
                className={`w-full text-lg py-4 font-medium ${
                  theme === 'dark' 
                    ? 'bg-white text-black hover:bg-gray-200' 
                    : 'bg-black text-white hover:bg-gray-800'
                } transition-all duration-200 shadow-lg`}
              >
                Cevabı Göster
              </Button>
              
              <p className={`mt-4 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Cevabı düşündükten sonra kartı çevirin
              </p>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Cevap içeriği - tam ekran için optimize edilmiş */}
          <div className="flex flex-col items-center justify-between h-full min-h-[calc(100vh-200px)] p-0 relative">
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
                  <div className={`text-center ${theme === 'dark' ? 'text-white' : 'text-black'} text-2xl md:text-3xl max-h-[50vh] overflow-y-auto scrollbar-hide`}>
                    <ReactMarkdown>
                      {processMarkdown(flashcard.answer)}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
              
            {/* Alt kısım - zorluk butonları */}
            <div className="flex-shrink-0 pb-10 pt-2 px-6 w-full">
              <div className="grid grid-cols-3 gap-3">
                <Button
                  onClick={() => {
                    console.log("🚨🚨🚨 KIRMIZI ZOR BUTONUNA BASILDI!");
                    handleReview("hard");
                  }}
                  disabled={isReviewing}
                  className="bg-red-600 hover:bg-red-700 text-white py-4 text-base font-medium transition-all duration-200"
                >
                  {isReviewing ? "..." : "Zor"}
                </Button>
                
                <Button
                  onClick={() => handleReview("medium")}
                  disabled={isReviewing}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white py-4 text-base font-medium transition-all duration-200"
                >
                  {isReviewing ? "..." : "Orta"}
                </Button>
                
                <Button
                  onClick={() => handleReview("easy")}
                  disabled={isReviewing}
                  className="bg-green-600 hover:bg-green-700 text-white py-4 text-base font-medium transition-all duration-200"
                >
                  {isReviewing ? "..." : "Kolay"}
                </Button>
              </div>
              
              <p className={`mt-4 text-sm text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Bu kartı ne kadar iyi biliyorsunuz?
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}