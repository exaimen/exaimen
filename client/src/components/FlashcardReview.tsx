import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Flashcard } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Difficulty types for flashcard reviews
type Difficulty = "easy" | "medium" | "hard";

interface FlashcardReviewProps {
  flashcard: Flashcard;
  onNextCard: () => void;
  sessionMode?: boolean;
}

export default function FlashcardReview({ flashcard, onNextCard, sessionMode = false }: FlashcardReviewProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const { toast } = useToast();

  const handleFlip = () => {
    setIsFlipped(true);
  };

  const handleReview = async (difficulty: Difficulty) => {
    setIsReviewing(true);
    try {
      await apiRequest("POST", `/api/flashcards/${flashcard.id}/review`, { 
        difficulty,
        sessionMode 
      });
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
      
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
        switch(difficulty) {
          case "easy":
            nextReview = "4 gün sonra";
            message = "Kolay - 4 gün sonra tekrar gösterilecek";
            break;
          case "medium":
            nextReview = "10 dakika sonra";
            message = "Orta - 10 dakika sonra tekrar gösterilecek";
            break;
          case "hard":
            nextReview = "1 dakika sonra";
            message = "Zor - 1 dakika sonra tekrar gösterilecek";
            break;
        }
      }
      
      toast({
        title: "Kart Değerlendirildi",
        description: message,
      });
      
      // Reset card state and go to next card
      setIsFlipped(false);
      onNextCard();
    } catch (error) {
      toast({
        title: "Değerlendirme Hatası",
        description: "Değerlendirme kaydedilirken bir hata oluştu.",
        variant: "destructive",
      });
    } finally {
      setIsReviewing(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col">
      {/* Ana kart - Anki'deki gibi sade ve karanlık tema */}
      <div className="flex-grow flex flex-col">
        {!isFlipped ? (
          // Soru görünümü (Ankidroid stil)
          <div className="flex-grow flex flex-col items-center justify-center bg-gray-900 text-white rounded-t-xl p-8">
            <div className="text-center max-w-lg mx-auto">
              <p className="text-2xl font-medium mb-6">{flashcard.question}</p>
              <Button 
                className="mt-4 bg-blue-600 hover:bg-blue-700 text-white"
                onClick={handleFlip}
              >
                Cevabı Göster
              </Button>
            </div>
          </div>
        ) : (
          // Cevap görünümü (Ankidroid stil)
          <div className="flex-grow flex flex-col bg-gray-900 text-white rounded-t-xl p-8">
            <div className="text-center max-w-lg mx-auto">
              <p className="text-lg text-gray-400 mb-1">Soru:</p>
              <p className="text-xl mb-4 font-medium">{flashcard.question}</p>
              <div className="h-px bg-gray-700 my-4"></div>
              <p className="text-lg text-gray-400 mb-1">Cevap:</p>
              <p className="text-xl mb-6 font-medium">{flashcard.answer}</p>
            </div>
          </div>
        )}
      </div>
      
      {/* Zorluk derecelendirme düğmeleri - Tam Anki benzeri tasarım */}
      {isFlipped && (
        <div className="grid grid-cols-3 gap-px bg-gray-700 rounded-b-xl overflow-hidden">
          <Button 
            variant="ghost"
            disabled={isReviewing}
            onClick={() => handleReview("hard")}
            className="py-8 rounded-none bg-red-800 hover:bg-red-700 text-white border-none shadow-none"
          >
            <div className="flex flex-col items-center">
              <span className="font-bold text-lg">ZOR</span>
              <span className="text-xs text-gray-300 mt-1">&lt;1d</span>
            </div>
          </Button>
          <Button 
            variant="ghost"
            disabled={isReviewing}
            onClick={() => handleReview("medium")}
            className="py-8 rounded-none bg-yellow-700 hover:bg-yellow-600 text-white border-none shadow-none"
          >
            <div className="flex flex-col items-center">
              <span className="font-bold text-lg">İYİ</span>
              <span className="text-xs text-gray-300 mt-1">&lt;10d</span>
            </div>
          </Button>
          <Button 
            variant="ghost"
            disabled={isReviewing}
            onClick={() => handleReview("easy")}
            className="py-8 rounded-none bg-green-800 hover:bg-green-700 text-white border-none shadow-none"
          >
            <div className="flex flex-col items-center">
              <span className="font-bold text-lg">KOLAY</span>
              <span className="text-xs text-gray-300 mt-1">4g</span>
            </div>
          </Button>
        </div>
      )}
    </div>
  );
}