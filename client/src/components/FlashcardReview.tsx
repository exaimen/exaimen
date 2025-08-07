import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Flashcard } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useWebSocket } from "@/context/WebSocketContext";
import { useLanguage } from "@/context/LanguageContext";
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
  onExitSession?: () => void; // Oturum çıkış fonksiyonu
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
  onExitSession
}: FlashcardReviewProps) {
  const { t } = useLanguage();
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAnswerDisabled, setShowAnswerDisabled] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [buttonCooldown, setButtonCooldown] = useState(true);
  const [timerSeconds, setTimerSeconds] = useState(0); // SESSION MODE TIMER
  
  // Reset card when flashcard changes
  useEffect(() => {
    setIsFlipped(false);
    setIsReviewing(false);
    setShowAnswerDisabled(false);
    setCountdown(0);
    setButtonCooldown(true);
    setTimerSeconds(0); // Reset session timer
    
    // Start 2-second cooldown for new card
    const cooldownTimer = setTimeout(() => {
      setButtonCooldown(false);
    }, 2000);
    
    return () => clearTimeout(cooldownTimer);
  }, [flashcard.id]);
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
  
  // KÖKTƏN HƏLL: TIMER HƏMIŞƏ İŞLƏYİR - sessionMode şərtini tamamilə aradan qaldırıram
  useEffect(() => {
    if (isFlipped && !showAnswerDisabled) {
      console.log(`⏰ ABSOLUTE TIMER başladı - Kart ${flashcard.id} (sessionMode: ${sessionMode})`);
      const timer = setInterval(() => {
        setTimerSeconds(prev => {
          const newValue = prev + 1;
          
          // Zor kartlar: 30 saniye sonra avtomatik ZOR
          if (flashcard.difficulty === 'hard' && newValue >= 30) {
            console.log(`⏰ ZOR kart ${flashcard.id} - 30s timer bitti, avtomatik ZOR`);
            setShowAnswerDisabled(true);
            setTimeout(() => {
              handleReview('hard');
            }, 500);
            return 30;
          }
          
          // Orta kartlar: 60 saniye sonra avtomatik ORTA  
          if (flashcard.difficulty === 'medium' && newValue >= 60) {
            console.log(`⏰ ORTA kart ${flashcard.id} - 60s timer bitti, avtomatik ORTA`);
            setShowAnswerDisabled(true);
            setTimeout(() => {
              handleReview('medium');
            }, 500);
            return 60;
          }
          
          // Yeni kartlar: 30 saniye sonra avtomatik ZOR
          if ((flashcard.difficulty === 'new' || !flashcard.difficulty) && newValue >= 30) {
            console.log(`⏰ YENİ kart ${flashcard.id} - 30s timer bitti, avtomatik ZOR`);
            setShowAnswerDisabled(true);
            setTimeout(() => {
              handleReview('hard');
            }, 500);
            return 30;
          }
          
          return newValue;
        });
      }, 1000);
      
      return () => {
        console.log(`⏰ ABSOLUTE TIMER təmizləndi - Kart ${flashcard.id}`);
        clearInterval(timer);
      };
    } else {
      setTimerSeconds(0);
    }
  }, [isFlipped, showAnswerDisabled, flashcard.id, flashcard.difficulty]);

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

  // Session mode tracking
  useEffect(() => {
    // Track session mode changes silently
  }, [sessionMode, flashcard]);
  
  // API'den istatistik almak için
  const { data: stats } = useQuery({
    queryKey: ['/api/stats/difficulty'],
    enabled: false,
  });

  const handleReview = (difficulty: Difficulty) => {
    if (isReviewing) return;
    
    // Zaman bazlı tekrar sistemi - mevcut algoritmayla paralel çalışır
    if (sessionMode && onTimedRepeatCard) {
      let delayMinutes = 0;
      const currentTime = Date.now();
      
      if (difficulty === "hard") {
        delayMinutes = 0.5; // 30 saniye sonra tekrar
      } else if (difficulty === "medium") {
        delayMinutes = 1; // 1 dakika sonra tekrar
      }
      // KOLAY kartlar tekrar edilmez
      
      if (delayMinutes > 0) {
        onTimedRepeatCard(flashcard.id, delayMinutes);
      }
    }
    
    // Mevcut algoritma - kesinlikle korunuyor - SADECE random mode değilse
    if (onDifficultySelect && !randomMode) {
      onDifficultySelect(flashcard.id, difficulty);
    }
    
    // ÇAKIŞMA ÇÖZÜMİ: setIsFlipped(false) otomatik flip tetikliyor - kaldırıldı
    // setIsFlipped(false); // BU SATIR OTOMATİK FLİP TETİKLİYOR!
    
    // Start cooldown for next card
    setButtonCooldown(true);
    setTimeout(() => {
      setButtonCooldown(false);
    }, 2500);
    
    // Call onNextCard to handle pending cards
    setTimeout(() => {
      setIsFlipped(false);
      onNextCard();
    }, 100);
    
    // API isteğini arka planda gönder - SADECE random mode değilse
    if (!randomMode) {
      apiRequest("POST", `/api/flashcards/${flashcard.id}/review`, { 
        difficulty,
        sessionMode 
      }).then((response) => {
        // Topic sayılarını direkt invalidate et
        queryClient.invalidateQueries({ 
          queryKey: ['/api/topics-with-counts'],
          exact: false 
        });
        
        // Kart çalışma sonrası topic sayılarını hemen güncelle
        if (onTopicCountRefresh) {
          onTopicCountRefresh();
        }
        
        if (response && forceRefresh) {
          forceRefresh();
        }
      }).catch((error) => {
        console.error("Review error:", error);
      });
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
            {/* Session Timer - kart başına timer */}
            {sessionMode && isFlipped && !showAnswerDisabled && (
              <div className={`text-xs font-mono px-2 py-1 rounded-sm ${
                timerSeconds > 20 
                  ? 'bg-red-900/60 text-red-300 border border-red-700 animate-pulse' 
                  : timerSeconds > 10
                  ? 'bg-orange-900/40 text-orange-300 border border-orange-700'
                  : 'bg-blue-900/40 text-blue-300 border border-blue-800'
              }`}>
                {timerSeconds}s
              </div>
            )}
            
            {/* Kronometre - oturum süresi */}
            {sessionMode && sessionStartTime && (
              <div className={`text-xs font-mono px-1.5 py-0.5 rounded-sm ${
                theme === 'dark' 
                  ? 'bg-gray-900/40 text-gray-300 border border-gray-800' 
                  : 'bg-gray-50 text-gray-600 border border-gray-200'
              }`}>
                {Math.floor(sessionTime / 60).toString().padStart(2, '0')}:{(sessionTime % 60).toString().padStart(2, '0')}
              </div>
            )}
            
            {/* Oturum çıkış butonu - küçük icon */}
            {sessionMode && onExitSession && (
              <button
                onClick={onExitSession}
                className={`p-1.5 rounded-full transition-colors ${
                  theme === 'dark' 
                    ? 'bg-red-900/30 text-red-300 hover:bg-red-900/50 border border-red-800' 
                    : 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                }`}
                title="Oturumu bitir ve ana sayfaya dön"
              >
                <X className="h-3 w-3" />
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
                onClick={() => {
                  if (!showAnswerDisabled && !buttonCooldown) {
                    setIsFlipped(true);
                    setShowAnswerDisabled(true);
                    setCountdown(1.5);
                    
                    // Countdown timer (1.5 seconds)
                    const timer = setTimeout(() => {
                      setShowAnswerDisabled(false);
                      setCountdown(0);
                    }, 1500);
                  }
                }}
                disabled={showAnswerDisabled || buttonCooldown}
                className={`relative w-full text-lg py-4 font-medium overflow-hidden ${
                  showAnswerDisabled 
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white cursor-not-allowed'
                    : buttonCooldown
                      ? theme === 'dark'
                        ? 'bg-gray-600 text-gray-300 cursor-not-allowed'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : theme === 'dark' 
                        ? 'bg-white text-black hover:bg-gray-200' 
                        : 'bg-black text-white hover:bg-gray-800'
                } transition-all duration-200 shadow-lg`}
              >
                {showAnswerDisabled && (
                  <div 
                    className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 transition-all duration-[1500ms] ease-linear"
                    style={{
                      width: showAnswerDisabled ? '100%' : '0%',
                    }}
                  />
                )}
                {buttonCooldown && !showAnswerDisabled && (
                  <div 
                    className={`absolute inset-0 transition-all duration-[2500ms] ease-linear ${
                      theme === 'dark' 
                        ? 'bg-white' 
                        : 'bg-black'
                    }`}
                    style={{
                      width: buttonCooldown ? '0%' : '100%',
                    }}
                  />
                )}
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {showAnswerDisabled ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      {t("review.wait.seconds")}
                    </>
                  ) : (
                    t("review.show.answer")
                  )}
                </span>
              </Button>
              
              <p className={`mt-4 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                {t("review.flip.instruction")}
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
                  {isReviewing ? "..." : t("review.difficulty.hard")}
                </Button>
                
                <Button
                  onClick={() => handleReview("medium")}
                  disabled={isReviewing}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white py-4 text-base font-medium transition-all duration-200"
                >
                  {isReviewing ? "..." : t("review.difficulty.medium")}
                </Button>
                
                <Button
                  onClick={() => handleReview("easy")}
                  disabled={isReviewing}
                  className="bg-green-600 hover:bg-green-700 text-white py-4 text-base font-medium transition-all duration-200"
                >
                  {isReviewing ? "..." : t("review.difficulty.easy")}
                </Button>
              </div>
              
              <p className={`mt-4 text-sm text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                {t("review.knowledge.question")}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}