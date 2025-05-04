import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type Flashcard as FlashcardType, type Topic } from "@shared/schema";
import { useAppContext } from "@/context/AppContext";

interface CompactFlashcardProps {
  flashcard: FlashcardType;
  onClick?: () => void;
}

export default function CompactFlashcard({ flashcard, onClick }: CompactFlashcardProps) {
  const { topics } = useAppContext();
  
  // Flashcard'ın konusunu bul
  const topic = topics.find(t => t.id === flashcard.topicId);
  
  return (
    <Card 
      className="h-20 flex flex-col overflow-hidden hover:shadow-md transition-shadow cursor-pointer bg-white"
      onClick={onClick}
    >
      <CardContent className="p-3 flex-1 overflow-hidden">
        {topic && (
          <Badge 
            className="mb-1 px-2 py-0 h-5 text-xs font-normal"
            style={{ 
              backgroundColor: `${topic.color}20`, // %20 opacity
              color: topic.color,
              borderColor: `${topic.color}30` // %30 opacity
            }}
            variant="outline"
          >
            {topic.name}
          </Badge>
        )}
        <div className="w-full text-sm">
          <p className="line-clamp-2 text-gray-900 font-medium">
            {flashcard.question}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}