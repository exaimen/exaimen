import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type Flashcard as FlashcardType, type Topic } from "@shared/schema";
import { useAppContext } from "@/context/AppContext";
import ReactMarkdown from 'react-markdown';

interface CompactFlashcardProps {
  flashcard: FlashcardType;
  onClick?: () => void;
}

export default function CompactFlashcard({ flashcard, onClick }: CompactFlashcardProps) {
  const { topics } = useAppContext();
  
  // Flashcard'ın konusunu bul
  const topic = topics.find(t => t.id === flashcard.topicId);
  
  // Zorluk durumuna göre kenarlık rengi
  const getDifficultyBorderColor = () => {
    switch(flashcard.difficulty) {
      case 'easy': return 'border-green-300';
      case 'medium': return 'border-yellow-300';
      case 'hard': return 'border-red-300';
      default: return 'border-gray-200';
    }
  };
  
  // Zorluk durumuna göre ikon
  const getDifficultyIcon = () => {
    switch(flashcard.difficulty) {
      case 'easy': return <div className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full"></div>;
      case 'medium': return <div className="absolute top-1 right-1 w-2 h-2 bg-yellow-500 rounded-full"></div>;
      case 'hard': return <div className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></div>;
      default: return null;
    }
  };
  
  return (
    <Card 
      className={`h-20 flex flex-col overflow-hidden hover:shadow-md transition-shadow cursor-pointer bg-white border ${getDifficultyBorderColor()} relative`}
      onClick={onClick}
    >
      {getDifficultyIcon()}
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
          <div className="flex items-start">
            <div className="line-clamp-2 text-gray-900 font-medium flex-1 prose prose-sm max-w-none">
              <ReactMarkdown>{flashcard.question}</ReactMarkdown>
            </div>
            {flashcard.hasMedia && (
              <div className="text-blue-500 ml-1 flex-shrink-0" title="Medya içeriyor">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                  <polyline points="21 15 16 10 5 21"></polyline>
                </svg>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}