import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Flashcard } from "@shared/schema";
import ReactMarkdown from 'react-markdown';
import { useTheme } from "next-themes";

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
  const { theme } = useTheme();

  const handleDifficultySelect = (difficulty: string) => {
    console.log(`🎲🎲🎲 RANDOM BILEŞEN ÇALIŞTI: ${difficulty} seçildi ama veritabanına kaydedilmedi`);
    alert(`Random bileşen çalıştı: ${difficulty}`);
    setIsFlipped(false);
    setTimeout(() => {
      onNextCard();
    }, 100);
  };

  const processMarkdown = (content: string) => {
    return content.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-500 underline">$1</a>');
  };

  const renderContent = (content: string, isQuestion: boolean = false) => {
    const processedContent = processMarkdown(content);
    
    return (
      <div className={`prose prose-sm max-w-none ${theme === 'dark' ? 'prose-invert' : ''}`}>
        <ReactMarkdown
          components={{
            a: ({ node, ...props }) => (
              <a 
                {...props} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-500 underline hover:text-blue-600"
              />
            ),
            p: ({ node, ...props }) => (
              <p {...props} className={isQuestion ? "text-lg font-medium" : "text-base"} />
            )
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    );
  };

  return (
    <div className="w-full h-full flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-4 text-center">
        <div className="flex justify-between items-center">
          <Badge variant="secondary" className="bg-white/20 text-white">
            🎲 Random Çalışma
          </Badge>
          <div className="text-sm">
            {flashcard.currentIndex! + 1} / {flashcard.totalCards}
          </div>
        </div>
        <h2 className="text-lg font-semibold mt-2">{flashcard.topicName}</h2>
      </div>

      {/* Card Content */}
      <div className="flex-1 p-6 flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-2xl">
            {!isFlipped ? (
              // Question Side
              <div className="text-center space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">
                  Soru
                </h3>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg border">
                  {renderContent(flashcard.question, true)}
                </div>
                <Button 
                  onClick={() => setIsFlipped(true)}
                  size="lg"
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-3"
                >
                  Cevabı Göster
                </Button>
              </div>
            ) : (
              // Answer Side with Difficulty Buttons
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                    Soru
                  </h3>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border">
                    {renderContent(flashcard.question)}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                    Cevap
                  </h3>
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-lg border">
                    {renderContent(flashcard.answer)}
                  </div>
                </div>

                {/* Difficulty Buttons */}
                <div className="flex gap-3 justify-center mt-6">
                  <Button
                    onClick={() => handleDifficultySelect("hard")}
                    variant="destructive"
                    className="flex-1 max-w-32 bg-red-500 hover:bg-red-600"
                  >
                    Zor
                  </Button>
                  <Button
                    onClick={() => handleDifficultySelect("medium")}
                    variant="outline"
                    className="flex-1 max-w-32 border-orange-300 text-orange-600 hover:bg-orange-50 dark:border-orange-400 dark:text-orange-400"
                  >
                    Orta
                  </Button>
                  <Button
                    onClick={() => handleDifficultySelect("easy")}
                    variant="default"
                    className="flex-1 max-w-32 bg-green-500 hover:bg-green-600"
                  >
                    Kolay
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}