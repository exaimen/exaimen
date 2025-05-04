import { type Flashcard as FlashcardType } from "@shared/schema";
import { useAppContext } from "@/context/AppContext";

interface CompactFlashcardProps {
  flashcard: FlashcardType;
  onClick?: () => void;
}

export default function CompactFlashcard({ flashcard, onClick }: CompactFlashcardProps) {
  const { topics } = useAppContext();
  const topic = topics.find(t => t.id === flashcard.topicId);
  
  return (
    <div 
      className="bg-white rounded-md border border-gray-200 p-3 hover:shadow-sm transition-shadow cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <span 
          className="text-xs font-medium px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: `${topic?.color}20` || '#4F46E520',
            color: topic?.color || '#4F46E5'
          }}
        >
          {topic?.name || 'Bilinmeyen Konu'}
        </span>
      </div>
      <p className="text-sm font-medium text-gray-900 line-clamp-2">
        {flashcard.question}
      </p>
    </div>
  );
}