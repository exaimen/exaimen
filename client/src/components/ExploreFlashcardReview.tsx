import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ReactMarkdown from 'react-markdown';
import { useTheme } from "next-themes";
import { X, Info } from "lucide-react";

// Difficulty types for flashcard reviews
type Difficulty = "easy" | "medium" | "hard";

interface ExploreFlashcardReviewProps {
  flashcard: any & {
    currentIndex?: number;
    totalCards?: number;
    topicName?: string;
  };
  onNextCard: () => void;
  onDifficultySelect: (cardId: number, difficulty: string) => void;
  onExitSession: () => void;
}

export default function ExploreFlashcardReview({ 
  flashcard, 
  onNextCard, 
  onDifficultySelect,
  onExitSession
}: ExploreFlashcardReviewProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAnswerDisabled, setShowAnswerDisabled] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [buttonCooldown, setButtonCooldown] = useState(true);
  const [showAlgorithm, setShowAlgorithm] = useState(false);
  const { theme } = useTheme();

  // Reset states when flashcard changes
  useEffect(() => {
    setIsFlipped(false);
    setShowAnswerDisabled(false);
    setCountdown(0);
    setButtonCooldown(true);
    
    // Start 2-second cooldown for new card
    const cooldownTimer = setTimeout(() => {
      setButtonCooldown(false);
    }, 2000);
    
    return () => clearTimeout(cooldownTimer);
  }, [flashcard.id]);

  // 30 second timer - same as main system
  useEffect(() => {
    if (isFlipped && !showAnswerDisabled) {
      const timer = setInterval(() => {
        setCountdown(prev => {
          const newValue = prev + 1;
          if (newValue >= 30) {
            // Timer expired - mark as hard automatically
            setShowAnswerDisabled(true);
            console.log(`⏰ KEŞFET: Kart ${flashcard.id} timer bitti - otomatik ZOR`);
            setTimeout(() => {
              handleDifficultySelect('hard');
            }, 1000);
            return 30;
          }
          return newValue;
        });
      }, 1000);
      
      return () => clearInterval(timer);
    }
  }, [isFlipped, showAnswerDisabled, flashcard.id]);

  const handleShowAnswer = () => {
    if (buttonCooldown) return;
    setIsFlipped(true);
    setCountdown(0);
  };

  const handleDifficultySelect = (difficulty: Difficulty) => {
    console.log(`🎯 KEŞFET: Kart ${flashcard.id} - ${difficulty} seçildi (İSTATİSTİK TUTULMAYACAK)`);
    
    // Start cooldown for next card
    setButtonCooldown(true);
    setTimeout(() => {
      setButtonCooldown(false);
    }, 1000);
    
    setIsFlipped(false);
    setShowAnswerDisabled(false);
    setCountdown(0);
    
    // Call parent handler
    onDifficultySelect(flashcard.id, difficulty);
  };

  const handleToggleAlgorithm = () => {
    setShowAlgorithm(!showAlgorithm);
  };

  const progressPercentage = ((flashcard.currentIndex || 0) / (flashcard.totalCards || 1)) * 100;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl mx-4 relative max-h-[90vh] overflow-y-auto">
        {/* Header with progress and close button */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {flashcard.currentIndex !== undefined && flashcard.totalCards !== undefined && (
                <span>{flashcard.currentIndex + 1} / {flashcard.totalCards}</span>
              )}
            </div>
            {flashcard.topicName && (
              <Badge variant="outline" className="text-xs">
                {flashcard.topicName}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleToggleAlgorithm}
              className="h-8 w-8"
              title="Algoritma bilgisi"
            >
              <Info className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onExitSession}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Progress bar */}
        {flashcard.totalCards && (
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-6">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        )}

        {/* Algorithm info panel */}
        {showAlgorithm && (
          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
              Spaced Repetition Algoritması - Keşfet Modu
            </h4>
            <div className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
              <p>• <strong>KOLAY:</strong> Kartı biliyorsunuz - tekrar gelmez</p>
              <p>• <strong>ORTA:</strong> Biraz zorlandınız - 10 dakika sonra tekrar gelir</p>
              <p>• <strong>ZOR:</strong> Bilmiyorsunuz - 5 dakika sonra tekrar gelir</p>
              <p>• <strong>Timer:</strong> 30 saniye süreniz var, yoksa otomatik ZOR</p>
              <p className="text-orange-600 dark:text-orange-400 font-medium">
                ⚠️ Bu keşfet modundadır - hiçbir sonuç kaydedilmez
              </p>
            </div>
          </div>
        )}

        {/* Question side */}
        {!isFlipped && (
          <div className="text-center">
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                Soru
              </h3>
              <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-lg min-h-[200px] flex items-center justify-center">
                <div className="prose dark:prose-invert max-w-none text-center">
                  <ReactMarkdown>
                    {flashcard.question}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
            
            <Button 
              onClick={handleShowAnswer}
              disabled={buttonCooldown}
              className="w-full py-3"
            >
              {buttonCooldown ? "Hazırlanıyor..." : "Cevabı Göster"}
            </Button>
          </div>
        )}

        {/* Answer side */}
        {isFlipped && (
          <div className="space-y-6">
            {/* Timer */}
            <div className="text-center">
              <div className="text-2xl font-bold mb-2">
                {30 - countdown}s
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-1000 ${
                    countdown >= 25 ? 'bg-red-500' : 
                    countdown >= 15 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${(countdown / 30) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Question and Answer */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Soru</h4>
                <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg min-h-[150px]">
                  <div className="prose dark:prose-invert max-w-none text-sm">
                    <ReactMarkdown>
                      {flashcard.question}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Cevap</h4>
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg min-h-[150px]">
                  <div className="prose dark:prose-invert max-w-none text-sm">
                    <ReactMarkdown>
                      {flashcard.answer}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            </div>

            {/* Difficulty buttons */}
            <div className="grid grid-cols-3 gap-3">
              <Button
                onClick={() => handleDifficultySelect("hard")}
                disabled={showAnswerDisabled}
                variant="destructive"
                className="py-1 px-1 text-[10px] leading-tight"
              >
                ZOR
                <div className="text-[9px] opacity-80">5dk sonra</div>
              </Button>
              <Button
                onClick={() => handleDifficultySelect("medium")}
                disabled={showAnswerDisabled}
                variant="outline"
                className="py-1 px-1 text-[10px] leading-tight border-yellow-400 text-yellow-600 hover:bg-yellow-50"
              >
                ORTA
                <div className="text-[9px] opacity-80">10dk sonra</div>
              </Button>
              <Button
                onClick={() => handleDifficultySelect("easy")}
                disabled={showAnswerDisabled}
                variant="default"
                className="py-1 px-1 text-[10px] leading-tight bg-green-600 hover:bg-green-700"
              >
                KOLAY
                <div className="text-[9px] opacity-80">Tamamlandı</div>
              </Button>
            </div>

            {showAnswerDisabled && (
              <div className="text-center text-red-600 dark:text-red-400 font-medium">
                ⏰ Süre doldu! Kart otomatik olarak "ZOR" işaretlendi.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}