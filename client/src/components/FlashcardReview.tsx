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
    setIsFlipped(!isFlipped);
  };

  const handleReview = async (difficulty: Difficulty) => {
    setIsReviewing(true);
    try {
      await apiRequest("POST", `/api/flashcards/${flashcard.id}/review`, { 
        difficulty 
      });
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
      
      toast({
        title: "Flashcard reviewed",
        description: `Marked as "${difficulty}". We'll schedule it for review accordingly.`,
      });
      
      // Reset card state and go to next card
      setIsFlipped(false);
      onNextCard();
    } catch (error) {
      toast({
        title: "Review failed",
        description: "There was an error saving your review.",
        variant: "destructive",
      });
    } finally {
      setIsReviewing(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <Card 
        className={`w-full h-80 cursor-pointer perspective-1000 my-4 ${isFlipped ? 'card-flip' : ''}`} 
        onClick={handleFlip}
      >
        <CardContent className="p-6 h-full flex items-center justify-center text-center flip-card-inner transition-transform duration-500">
          <div className={`absolute w-full h-full backface-hidden transform ${isFlipped ? "rotate-y-180 invisible" : ""}`}>
            <div className="flex flex-col items-center justify-center h-full">
              <h2 className="text-3xl font-semibold mb-4">Question</h2>
              <p className="text-xl">{flashcard.question}</p>
            </div>
          </div>
          <div className={`absolute w-full h-full backface-hidden transform ${!isFlipped ? "rotate-y-180 invisible" : ""}`}>
            <div className="flex flex-col items-center justify-center h-full">
              <h2 className="text-3xl font-semibold mb-4">Answer</h2>
              <p className="text-xl">{flashcard.answer}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center mt-6 space-x-4">
        <Button 
          variant="outline" 
          disabled={!isFlipped || isReviewing}
          onClick={() => handleReview("hard")}
          className="bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
        >
          Hard
        </Button>
        <Button 
          variant="outline" 
          disabled={!isFlipped || isReviewing}
          onClick={() => handleReview("medium")}
          className="bg-yellow-50 hover:bg-yellow-100 text-yellow-700 border-yellow-200"
        >
          Medium
        </Button>
        <Button 
          variant="outline" 
          disabled={!isFlipped || isReviewing}
          onClick={() => handleReview("easy")}
          className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
        >
          Easy
        </Button>
      </div>
      
      <p className="text-center text-sm text-gray-500 mt-4">
        Click on the card to reveal the answer, then rate how well you knew it.
      </p>
    </div>
  );
}