import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Flashcard } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useWebSocket } from "@/context/WebSocketContext";

// Difficulty types for flashcard reviews
type Difficulty = "easy" | "medium" | "hard";

interface FlashcardReviewProps {
  flashcard: Flashcard;
  onNextCard: () => void;
  sessionMode?: boolean;
  onDifficultySelect?: (cardId: number, difficulty: string) => void;
  difficultyHistory?: {[key: number]: string[]};
}

export default function FlashcardReview({ 
  flashcard, 
  onNextCard, 
  sessionMode = false,
  onDifficultySelect,
  difficultyHistory = {}
}: FlashcardReviewProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const { toast } = useToast();
  const { forceRefresh } = useWebSocket();
  
  // Zorluk istatistiklerini almaya gerek yok - artık yerel state'ten hesaplanıyor
  const { refetch: refetchStats } = useQuery<{easy: number, medium: number, hard: number}>({
    queryKey: ["/api/stats/difficulty"],
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    enabled: !sessionMode, // Oturum modunda API'yi çağırmaya gerek yok
    retry: 3, // Hata durumunda 3 kez yeniden dene
    retryDelay: 1000, // Hatalar arasında 1 saniye bekle
  });

  const handleFlip = () => {
    setIsFlipped(true);
  };

  const handleReview = async (difficulty: Difficulty) => {
    setIsReviewing(true);
    try {
      // Eğer onDifficultySelect fonksiyonu varsa (yeni özellik için) onu çağır
      if (onDifficultySelect) {
        onDifficultySelect(flashcard.id, difficulty);
      }
      
      // Oturum modu true ise veritabanına yazmayı atla
      if (!sessionMode) {
        await apiRequest("POST", `/api/flashcards/${flashcard.id}/review`, { 
          difficulty,
          sessionMode 
        });
        
        // Invalidate queries to refresh data
        queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
        queryClient.invalidateQueries({ queryKey: ["/api/stats/difficulty"] });
        
        // Hemen yenileme yap
        refetchStats();
        forceRefresh();
      } else {
        // Oturum modundaysak sadece yerel zorluk istatistiklerini güncelle
        refetchStats();
      }
      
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
      {/* Kart bilgileri - Anlık zorluk istatistikleri */}
      <div className="px-4 py-3 mb-4 bg-gray-100 rounded-lg flex justify-between items-center">
        <div className="flex items-center gap-2">
          {/* Zorluk dağılımı - difficultyHistory'den hesaplanır, boş olarak başlar */}
          {Object.keys(difficultyHistory).length > 0 ? (
            <>
              <div className="bg-red-100 text-red-800 px-2 py-1 rounded">
                <span className="font-medium">Zor: {
                  Object.values(difficultyHistory).filter(history => 
                    history.length > 0 && history[history.length - 1] === "hard"
                  ).length
                }</span>
              </div>
              <div className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                <span className="font-medium">Orta: {
                  Object.values(difficultyHistory).filter(history => 
                    history.length > 0 && history[history.length - 1] === "medium"
                  ).length
                }</span>
              </div>
              <div className="bg-green-100 text-green-800 px-2 py-1 rounded">
                <span className="font-medium">Kolay: {
                  Object.values(difficultyHistory).filter(history => 
                    history.length > 0 && history[history.length - 1] === "easy"
                  ).length
                }</span>
              </div>
            </>
          ) : (
            <>
              <div className="bg-red-100 text-red-800 px-2 py-1 rounded">
                <span className="font-medium">Zor: 0</span>
              </div>
              <div className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                <span className="font-medium">Orta: 0</span>
              </div>
              <div className="bg-green-100 text-green-800 px-2 py-1 rounded">
                <span className="font-medium">Kolay: 0</span>
              </div>
            </>
          )}
        </div>
        <div className="text-sm text-gray-500">
          {sessionMode ? "Oturum Modu" : "Normal Mod"}
        </div>
      </div>
      
      {/* Ana kart - Anki'deki gibi sade ve daha kompakt tasarım */}
      <div className="flex-grow flex flex-col shadow-lg">
        {!isFlipped ? (
          // Soru görünümü (kompakt stil)
          <div className="flex-grow flex flex-col items-center justify-center bg-gray-900 text-white rounded-t-lg p-6">
            <div className="text-center max-w-lg mx-auto">
              <p className="text-xl font-medium mb-4">{flashcard.question}</p>
              
              {/* Soru için medya içerikleri */}
              {flashcard.hasMedia && (
                <div className="flex flex-col items-center space-y-3 mb-4">
                  {flashcard.questionImageUrl && (
                    <div className="max-w-full">
                      <img 
                        src={flashcard.questionImageUrl} 
                        alt="Soru resmi" 
                        className="max-h-48 max-w-full rounded object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  
                  {flashcard.questionLink && (
                    <a 
                      href={flashcard.questionLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-300 hover:text-blue-100 hover:underline text-sm"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Kaynak bağlantısı
                    </a>
                  )}
                </div>
              )}
              
              <Button 
                className="mt-3 bg-blue-600 hover:bg-blue-700 text-white"
                onClick={handleFlip}
              >
                Cevabı Göster
              </Button>
            </div>
          </div>
        ) : (
          // Cevap görünümü (kompakt stil)
          <div className="flex-grow flex flex-col bg-gray-900 text-white rounded-t-lg p-6">
            <div className="text-center max-w-lg mx-auto">
              <p className="text-sm text-gray-400 mb-1">Soru:</p>
              <p className="text-lg mb-2 font-medium">{flashcard.question}</p>
              
              {/* Soru için medya içerikleri */}
              {flashcard.hasMedia && flashcard.questionImageUrl && (
                <div className="mt-2 mb-3">
                  <img 
                    src={flashcard.questionImageUrl} 
                    alt="Soru resmi" 
                    className="max-h-32 max-w-full mx-auto rounded object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
              
              {flashcard.hasMedia && flashcard.questionLink && (
                <div className="mb-3">
                  <a 
                    href={flashcard.questionLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-300 hover:text-blue-100 hover:underline text-sm"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Soru kaynağı
                  </a>
                </div>
              )}
              
              <div className="h-px bg-gray-700 my-3"></div>
              <p className="text-sm text-gray-400 mb-1">Cevap:</p>
              <p className="text-lg mb-2 font-medium">{flashcard.answer}</p>
              
              {/* Cevap için medya içerikleri */}
              {flashcard.hasMedia && flashcard.answerImageUrl && (
                <div className="mt-2 mb-3">
                  <img 
                    src={flashcard.answerImageUrl} 
                    alt="Cevap resmi" 
                    className="max-h-32 max-w-full mx-auto rounded object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
              
              {flashcard.hasMedia && flashcard.answerLink && (
                <div className="mb-2">
                  <a 
                    href={flashcard.answerLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-300 hover:text-blue-100 hover:underline text-sm"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Cevap kaynağı
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* Zorluk derecelendirme düğmeleri - Daha kompakt Anki benzeri tasarım */}
      {isFlipped && (
        <div className="grid grid-cols-3 gap-px bg-gray-700 rounded-b-lg overflow-hidden">
          <Button 
            variant="ghost"
            disabled={isReviewing}
            onClick={() => handleReview("hard")}
            className="py-5 rounded-none bg-red-800 hover:bg-red-700 text-white border-none shadow-none"
          >
            <div className="flex flex-col items-center">
              <span className="font-bold text-base">ZOR</span>
              <span className="text-xs text-gray-300 mt-1">{sessionMode ? "1d sonra" : "<1d"}</span>
            </div>
          </Button>
          <Button 
            variant="ghost"
            disabled={isReviewing}
            onClick={() => handleReview("medium")}
            className="py-5 rounded-none bg-yellow-700 hover:bg-yellow-600 text-white border-none shadow-none"
          >
            <div className="flex flex-col items-center">
              <span className="font-bold text-base">ORTA</span>
              <span className="text-xs text-gray-300 mt-1">{sessionMode ? "5d sonra" : "10d"}</span>
            </div>
          </Button>
          <Button 
            variant="ghost"
            disabled={isReviewing}
            onClick={() => handleReview("easy")}
            className="py-5 rounded-none bg-green-800 hover:bg-green-700 text-white border-none shadow-none"
          >
            <div className="flex flex-col items-center">
              <span className="font-bold text-base">KOLAY</span>
              <span className="text-xs text-gray-300 mt-1">{sessionMode ? "30d sonra" : "4g"}</span>
            </div>
          </Button>
        </div>
      )}
    </div>
  );
}