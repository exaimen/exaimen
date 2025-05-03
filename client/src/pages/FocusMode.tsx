import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import MainLayout from "@/layouts/MainLayout";
import FlashcardReview from "@/components/FlashcardReview";
import FocusTimer from "@/components/FocusTimer";
import { Button } from "@/components/ui/button";
import { Flashcard } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CircleX, Clock, PauseCircle, PlayCircle, RefreshCw } from "lucide-react";

export default function FocusMode() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [focusMode, setFocusMode] = useState<"review" | "timer">("review");
  const { toast } = useToast();

  // Get flashcards due for review
  const { data: dueFlashcards, isLoading, error } = useQuery({
    queryKey: ["/api/flashcards", "due"],
    queryFn: async () => {
      const response = await fetch("/api/flashcards?due=true&userId=1");
      if (!response.ok) {
        throw new Error("Failed to fetch flashcards due for review");
      }
      const data = await response.json();
      return data as Flashcard[];
    },
  });

  const handleNextCard = () => {
    if (dueFlashcards && activeIndex < dueFlashcards.length - 1) {
      setActiveIndex(activeIndex + 1);
    } else {
      // No more cards to review
      toast({
        title: "All done!",
        description: "You've reviewed all your due flashcards.",
      });
      // Refresh the data to check if anything is still due
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards", "due"] });
      setActiveIndex(0);
    }
  };

  const handleToggleMode = () => {
    setFocusMode(focusMode === "review" ? "timer" : "review");
  };

  const handleToggleTimer = () => {
    setIsTimerActive(!isTimerActive);
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center min-h-[500px]">
          <div className="animate-spin h-12 w-12 border-4 border-primary rounded-full border-t-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading your flashcards...</p>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="text-center p-8">
          <CircleX className="mx-auto h-12 w-12 text-destructive" />
          <h2 className="mt-4 text-2xl font-bold">Error loading flashcards</h2>
          <p className="mt-2 text-muted-foreground">
            There was a problem loading your flashcards. Please try again.
          </p>
          <Button 
            className="mt-4" 
            onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/flashcards", "due"] })}
          >
            <RefreshCw className="mr-2 h-4 w-4" /> Try Again
          </Button>
        </div>
      </MainLayout>
    );
  }

  const noDueCards = !dueFlashcards || dueFlashcards.length === 0;

  return (
    <MainLayout>
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gradient">Focus Mode</h1>
          <div className="flex space-x-2">
            <Button 
              variant="outline" 
              onClick={handleToggleMode}
              className={focusMode === "review" ? "bg-primary/10" : ""}
            >
              {focusMode === "timer" ? "Review Cards" : "Focus Timer"}
            </Button>
            {focusMode === "timer" && (
              <Button
                variant="outline"
                onClick={handleToggleTimer}
                className={isTimerActive ? "bg-primary/10" : ""}
              >
                {isTimerActive ? (
                  <>
                    <PauseCircle className="mr-2 h-4 w-4" /> Pause
                  </>
                ) : (
                  <>
                    <PlayCircle className="mr-2 h-4 w-4" /> Start
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {focusMode === "review" ? (
          <>
            {noDueCards ? (
              <Card className="mt-8 text-center">
                <CardHeader>
                  <CardTitle>All caught up!</CardTitle>
                  <CardDescription>
                    You don't have any flashcards due for review right now.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="mb-4">
                    Great job keeping up with your studies! Check back later or create more flashcards.
                  </p>
                  <Button onClick={() => window.location.href = "/"}>
                    Create New Flashcards
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="mb-4 text-center">
                  <p className="text-sm text-muted-foreground">
                    Card {activeIndex + 1} of {dueFlashcards.length}
                  </p>
                </div>
                <FlashcardReview 
                  flashcard={dueFlashcards[activeIndex]} 
                  onNextCard={handleNextCard} 
                />
              </>
            )}
          </>
        ) : (
          <div className="flex justify-center py-8">
            <FocusTimer isActive={isTimerActive} />
          </div>
        )}
      </div>
    </MainLayout>
  );
}