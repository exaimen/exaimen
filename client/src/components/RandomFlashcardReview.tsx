import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Flashcard } from "@shared/schema";
import ReactMarkdown from 'react-markdown';
import { useTheme } from "next-themes";
import { X, Info } from "lucide-react";

interface RandomFlashcardReviewProps {
  flashcard: Flashcard & {
    currentIndex?: number;
    totalCards?: number;
    topicName?: string;
  };
  onNextCard: () => void;
}

export default function RandomFlashcardReview({ 
  flashcard, 
  onNextCard
}: RandomFlashcardReviewProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAlgorithm, setShowAlgorithm] = useState(false);
  const [showAnswerDisabled, setShowAnswerDisabled] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [buttonCooldown, setButtonCooldown] = useState(true);
  const { theme } = useTheme();

  // Reset button cooldown when component mounts or flashcard changes
  React.useEffect(() => {
    setIsFlipped(false);
    setShowAnswerDisabled(false);
    setCountdown(0);
    setButtonCooldown(true);
    
    // Start 3-second cooldown for new card
    const cooldownTimer = setTimeout(() => {
      setButtonCooldown(false);
    }, 3000);
    
    return () => clearTimeout(cooldownTimer);
  }, [flashcard.id]);

  const handleDifficultySelect = (difficulty: string) => {
    console.log(`🎲🎲🎲 RANDOM BILEŞEN ÇALIŞTI: ${difficulty} seçildi ama veritabanına kaydedilmedi`);
    
    // Start cooldown for next card
    setButtonCooldown(true);
    setTimeout(() => {
      setButtonCooldown(false);
    }, 3000);
    
    setIsFlipped(false);
    setShowAnswerDisabled(false); // Reset disabled state for next card
    setCountdown(0);
    setTimeout(() => {
      onNextCard();
    }, 100);
  };

  const processMarkdown = (content: string) => {
    return content.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-500 underline">$1</a>');
  };

  const truncateIfNeeded = (text: string, maxLength: number = 500): string => {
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
            <Badge 
              variant="outline" 
              className={`${
                theme === 'dark' 
                  ? 'bg-yellow-900/60 text-yellow-400 border-yellow-700' 
                  : 'bg-yellow-100 text-yellow-700 border-yellow-300'
              } px-2 py-1 text-xs`}
            >
              🎲 Random Çalışma
            </Badge>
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
        
        {/* Random çalışma açıklaması */}
        {showAlgorithm && (
          <div className="absolute top-28 right-4 bg-black/80 text-white p-3 rounded-lg backdrop-blur-md text-xs z-20 max-w-xs shadow-lg">
            <h3 className="font-semibold mb-1">🎲 Random Çalışma Modu</h3>
            <ul className="list-disc ml-4 space-y-1">
              <li>Kartlar rastgele sırayla gösterilir</li>
              <li>Zorluk seçimleri kaydedilmez</li>
              <li>Ana algoritma etkilenmez</li>
              <li>Sadece pratik amaçlıdır</li>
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
                    setCountdown(3);
                    
                    // Countdown timer
                    const timer = setInterval(() => {
                      setCountdown(prev => {
                        if (prev <= 1) {
                          clearInterval(timer);
                          setShowAnswerDisabled(false);
                          return 0;
                        }
                        return prev - 1;
                      });
                    }, 1000);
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
                    className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 transition-all duration-1000 ease-linear"
                    style={{
                      width: `${((3 - countdown) / 3) * 100}%`,
                    }}
                  />
                )}
                {buttonCooldown && !showAnswerDisabled && (
                  <div 
                    className={`absolute inset-0 transition-all duration-[3000ms] ease-linear ${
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
                      {countdown}s bekleyin...
                    </>
                  ) : (
                    'Cevabı Göster'
                  )}
                </span>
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
                  onClick={() => handleDifficultySelect("hard")}
                  className="bg-red-600 hover:bg-red-700 text-white py-4 text-base font-medium transition-all duration-200"
                >
                  Zor
                </Button>
                
                <Button
                  onClick={() => handleDifficultySelect("medium")}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white py-4 text-base font-medium transition-all duration-200"
                >
                  Orta
                </Button>
                
                <Button
                  onClick={() => handleDifficultySelect("easy")}
                  className="bg-green-600 hover:bg-green-700 text-white py-4 text-base font-medium transition-all duration-200"
                >
                  Kolay
                </Button>
              </div>
              
              <p className={`mt-4 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} text-center`}>
                Random çalışma - veriler kaydedilmez
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}