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
}

export default function FlashcardReview({ flashcard, onNextCard }: FlashcardReviewProps) {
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
        difficulty 
      });
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
      
      let message = "";
      let nextReview = "";
      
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
    <div className="w-full max-w-2xl mx-auto flex flex-col h-[80vh]">
      {/* Ana kart */}
      <div className="flex-grow flex flex-col">
        {!isFlipped ? (
          // Soru görünümü
          <div className="flex-grow flex flex-col items-center justify-center bg-gray-900 text-white rounded-xl p-8">
            <div className="text-center max-w-lg mx-auto">
              <p className="text-2xl mb-6">{flashcard.question}</p>
              <Button 
                className="mt-4 bg-blue-500 hover:bg-blue-600 text-white"
                onClick={handleFlip}
              >
                Cevabı Göster
              </Button>
            </div>
          </div>
        ) : (
          // Cevap görünümü
          <div className="flex-grow flex flex-col items-center justify-center bg-gray-900 text-white rounded-xl p-8">
            <div className="text-center max-w-lg mx-auto">
              <p className="text-lg text-gray-400 mb-2">Soru:</p>
              <p className="text-xl mb-4">{flashcard.question}</p>
              <p className="text-lg text-gray-400 mb-2">Cevap:</p>
              <p className="text-xl mb-6">{flashcard.answer}</p>
              
              <div className="absolute bottom-0 left-0 right-0 flex justify-between items-center p-2 bg-gray-800 rounded-b-xl">
                <p className="mx-auto text-sm text-gray-400">Değerlendirmenizi seçin:</p>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Zorluk derecelendirme düğmeleri */}
      {isFlipped && (
        <div className="grid grid-cols-3 gap-px mt-2 bg-gray-700">
          <Button 
            variant="ghost"
            disabled={isReviewing}
            onClick={() => handleReview("hard")}
            className="py-6 rounded-none bg-red-900 hover:bg-red-800 text-white border-none"
          >
            <div className="flex flex-col items-center">
              <span className="font-bold text-lg">TEKRAR</span>
              <span className="text-xs text-gray-300 mt-1">&lt;1 dak</span>
            </div>
          </Button>
          <Button 
            variant="ghost"
            disabled={isReviewing}
            onClick={() => handleReview("medium")}
            className="py-6 rounded-none bg-yellow-700 hover:bg-yellow-600 text-white border-none"
          >
            <div className="flex flex-col items-center">
              <span className="font-bold text-lg">İYİ</span>
              <span className="text-xs text-gray-300 mt-1">&lt;10 dak</span>
            </div>
          </Button>
          <Button 
            variant="ghost"
            disabled={isReviewing}
            onClick={() => handleReview("easy")}
            className="py-6 rounded-none bg-green-700 hover:bg-green-600 text-white border-none"
          >
            <div className="flex flex-col items-center">
              <span className="font-bold text-lg">KOLAY</span>
              <span className="text-xs text-gray-300 mt-1">4 g</span>
            </div>
          </Button>
        </div>
      )}
    </div>
  );
}