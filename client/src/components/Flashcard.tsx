import { useState } from "react";
import { type Flashcard as FlashcardType } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from "@/context/AppContext";
import ReactMarkdown from 'react-markdown';

interface FlashcardProps {
  flashcard: FlashcardType;
  onEdit: (flashcard: FlashcardType) => void;
  onDelete?: (flashcardId: number) => void;
  inStudyMode?: boolean;
}

export default function Flashcard({ flashcard, onEdit, onDelete, inStudyMode = false }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const { topics } = useAppContext();
  const { toast } = useToast();
  
  const topic = topics.find(t => t.id === flashcard.topicId);
  
  const shareCardMutation = useMutation({
    mutationFn: async () => {
      if (!flashcard.isPublic) {
        await apiRequest("PATCH", `/api/flashcards/${flashcard.id}`, { 
          isPublic: true 
        });
      }
    },
    onSuccess: () => {
      toast({
        title: "Başarılı",
        description: "Flashcard herkese açık olarak paylaşıldı!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
    },
    onError: (error) => {
      toast({
        title: "Hata",
        description: `Flashcard paylaşılamadı: ${error}`,
        variant: "destructive",
      });
    }
  });
  
  const handleFlipCard = (e: React.MouseEvent) => {
    // Don't flip if clicking buttons
    if ((e.target as HTMLElement).closest('button')) return;
    setIsFlipped(!isFlipped);
  };
  
  const handleEditCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(flashcard);
  };
  
  const handleShareCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    shareCardMutation.mutate();
  };
  
  const handleDeleteCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(flashcard.id);
    }
  };
  
  return (
    <div 
      className={`flashcard h-64 rounded-lg shadow-md bg-white border border-gray-200 ${isFlipped ? 'flipped' : ''}`}
      onClick={handleFlipCard}
    >
      <div className="flashcard-inner h-full w-full relative">
        {/* Front Side */}
        <div className="flashcard-front absolute inset-0 p-6 flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <span 
              className="px-2 py-1 rounded-md text-xs font-medium"
              style={{
                backgroundColor: `${topic?.color}20` || '#4F46E520',
                color: topic?.color || '#4F46E5'
              }}
            >
              {topic?.name || 'Bilinmeyen Konu'}
            </span>
            <div className="flex space-x-1">
              {!inStudyMode && (
                <>
                  <button 
                    className="text-gray-400 hover:text-gray-600"
                    onClick={handleEditCard}
                    title="Düzenle"
                  >
                    <i className="ri-edit-line"></i>
                  </button>
                  <button 
                    className={`${flashcard.isPublic ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
                    onClick={handleShareCard}
                    title={flashcard.isPublic ? 'Zaten paylaşıldı' : 'Herkesle paylaş'}
                  >
                    <i className={`${flashcard.isPublic ? 'ri-share-fill' : 'ri-share-line'}`}></i>
                  </button>
                  {onDelete && (
                    <button 
                      className="text-gray-400 hover:text-red-500"
                      onClick={handleDeleteCard}
                      title="Sil"
                    >
                      <i className="ri-delete-bin-line"></i>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="text-xl font-medium text-gray-900 text-center mb-2">
              <div className="prose prose-sm max-w-none">
                <ReactMarkdown>{flashcard.question}</ReactMarkdown>
              </div>
            </div>
            
            {/* Soru için medya içerikleri */}
            {flashcard.hasMedia && (
              <div className="w-full space-y-2">
                {flashcard.questionImageUrl && (
                  <div className="flex justify-center">
                    <img 
                      src={flashcard.questionImageUrl} 
                      alt="Soru resmi" 
                      className="max-h-24 max-w-full rounded object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
                
                {flashcard.questionLink && (
                  <div className="flex justify-center">
                    <a 
                      href={flashcard.questionLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Kaynak bağlantısı
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="text-sm text-gray-500 text-center">Cevabı görmek için tıklayın</div>
        </div>
        
        {/* Back Side */}
        <div className="flashcard-back absolute inset-0 p-6 flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <span 
              className="px-2 py-1 rounded-md text-xs font-medium"
              style={{
                backgroundColor: `${topic?.color}20` || '#4F46E520',
                color: topic?.color || '#4F46E5'
              }}
            >
              {topic?.name || 'Bilinmeyen Konu'}
            </span>
            <div className="flex space-x-1">
              {!inStudyMode && (
                <>
                  <button 
                    className="text-gray-400 hover:text-gray-600"
                    onClick={handleEditCard}
                    title="Düzenle"
                  >
                    <i className="ri-edit-line"></i>
                  </button>
                  <button 
                    className={`${flashcard.isPublic ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
                    onClick={handleShareCard}
                    title={flashcard.isPublic ? 'Zaten paylaşıldı' : 'Herkesle paylaş'}
                  >
                    <i className={`${flashcard.isPublic ? 'ri-share-fill' : 'ri-share-line'}`}></i>
                  </button>
                  {onDelete && (
                    <button 
                      className="text-gray-400 hover:text-red-500"
                      onClick={handleDeleteCard}
                      title="Sil"
                    >
                      <i className="ri-delete-bin-line"></i>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="text-gray-700 text-center mb-2">
              <div className="prose prose-sm max-w-none">
                <ReactMarkdown>{flashcard.answer}</ReactMarkdown>
              </div>
            </div>
            
            {/* Cevap için medya içerikleri */}
            {flashcard.hasMedia && (
              <div className="w-full space-y-2">
                {flashcard.answerImageUrl && (
                  <div className="flex justify-center">
                    <img 
                      src={flashcard.answerImageUrl} 
                      alt="Cevap resmi" 
                      className="max-h-24 max-w-full rounded object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
                
                {flashcard.answerLink && (
                  <div className="flex justify-center">
                    <a 
                      href={flashcard.answerLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Kaynak bağlantısı
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="text-sm text-gray-500 text-center">Soruyu görmek için tıklayın</div>
        </div>
      </div>
    </div>
  );
}
