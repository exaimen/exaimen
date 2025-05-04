import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { type Flashcard as FlashcardType } from "@shared/schema";

interface CompactFlashcardProps {
  flashcard: FlashcardType;
  onClick?: () => void;
}

export default function CompactFlashcard({ flashcard, onClick }: CompactFlashcardProps) {
  return (
    <Card 
      className="h-20 flex flex-col overflow-hidden hover:shadow-md transition-shadow cursor-pointer bg-white"
      onClick={onClick}
    >
      <CardContent className="p-3 flex-1 overflow-hidden flex items-center">
        <div className="w-full text-sm">
          <p className="line-clamp-3 text-gray-900 font-medium">
            {flashcard.question}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}