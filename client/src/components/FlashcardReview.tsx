import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Flashcard } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useWebSocket } from "@/context/WebSocketContext";
import ReactMarkdown from 'react-markdown';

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
    <div className="w-full max-w-2xl mx-auto flex flex-col h-[85vh]">
      {/* Anki Universal tarzı toolbar */}
      <div className="bg-gray-800 text-white flex items-center justify-between p-2 px-4 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <button className="p-1 hover:bg-gray-700 rounded">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <span className="text-sm font-medium">Çalışma Oturumu</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-1 hover:bg-gray-700 rounded">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
          </button>
          <button className="p-1 hover:bg-gray-700 rounded">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>
          </button>
          <button className="p-1 hover:bg-gray-700 rounded">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
          </button>
        </div>
      </div>
      
      {/* Kart bilgileri - Anlık zorluk istatistikleri */}
      <div className="px-4 py-2 bg-gray-100 border-b border-gray-300 flex justify-between items-center text-xs">
        <div className="flex items-center gap-2">
          {Object.keys(difficultyHistory).length > 0 ? (
            <>
              <span className="text-red-800 font-medium">Zor: {
                Object.values(difficultyHistory).filter(history => 
                  history.length > 0 && history[history.length - 1] === "hard"
                ).length
              }</span>
              <span className="text-yellow-800 font-medium">Orta: {
                Object.values(difficultyHistory).filter(history => 
                  history.length > 0 && history[history.length - 1] === "medium"
                ).length
              }</span>
              <span className="text-green-800 font-medium">Kolay: {
                Object.values(difficultyHistory).filter(history => 
                  history.length > 0 && history[history.length - 1] === "easy"
                ).length
              }</span>
            </>
          ) : (
            <>
              <span className="text-red-800 font-medium">Zor: 0</span>
              <span className="text-yellow-800 font-medium">Orta: 0</span>
              <span className="text-green-800 font-medium">Kolay: 0</span>
            </>
          )}
        </div>
        <div className="text-gray-600 font-medium">
          {sessionMode ? "Oturum Modu" : "Normal Mod"}
        </div>
      </div>
      
      {/* Card content area - Anki Universal tarzı */}
      <div className="flex-grow flex flex-col bg-gray-900 text-white w-full">
        {!isFlipped ? (
          // Question view
          <div className="flex-grow flex flex-col items-center justify-center p-6 overflow-x-hidden overflow-y-auto">
            <div className="text-center max-w-full w-full mx-auto">
              <div className="text-2xl font-medium mb-6">
                <div className="prose prose-invert max-w-none">
                  <ReactMarkdown>{flashcard.question}</ReactMarkdown>
                </div>
              </div>
              
              {/* Soru için medya içerikleri */}
              {flashcard.hasMedia && (
                <div className="flex flex-col items-center space-y-3 my-6">
                  {flashcard.questionImageUrl && (
                    <div className="max-w-full">
                      <img 
                        src={flashcard.questionImageUrl} 
                        alt="Soru resmi" 
                        className="max-h-64 max-w-full rounded object-contain"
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
            </div>
          </div>
        ) : (
          // Answer view
          <div className="flex-grow flex flex-col p-6 overflow-y-auto overflow-x-hidden max-h-[50vh]">
            <div className="w-full mx-auto">
              <div className="mb-6">
                <p className="text-sm text-gray-400 mb-1">Soru:</p>
                <div className="text-lg font-medium">
                  <div className="prose prose-invert prose-sm max-w-none">
                    <ReactMarkdown>{flashcard.question}</ReactMarkdown>
                  </div>
                </div>
                
                {/* Soru için medya içerikleri */}
                {flashcard.hasMedia && flashcard.questionImageUrl && (
                  <div className="mt-2">
                    <img 
                      src={flashcard.questionImageUrl} 
                      alt="Soru resmi" 
                      className="max-h-32 max-w-full rounded object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
                
                {flashcard.hasMedia && flashcard.questionLink && (
                  <div className="mt-1">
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
              </div>
              
              <div className="h-px bg-gray-700 my-4"></div>
              
              <div className="mt-6">
                <p className="text-sm text-gray-400 mb-1">Cevap:</p>
                <div className="text-lg font-medium">
                  <div className="prose prose-invert prose-sm max-w-none">
                    <ReactMarkdown>{flashcard.answer}</ReactMarkdown>
                  </div>
                </div>
                
                {/* Cevap için medya içerikleri */}
                {flashcard.hasMedia && flashcard.answerImageUrl && (
                  <div className="mt-3">
                    <img 
                      src={flashcard.answerImageUrl} 
                      alt="Cevap resmi" 
                      className="max-h-40 max-w-full rounded object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
                
                {flashcard.hasMedia && flashcard.answerLink && (
                  <div className="mt-2">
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
          </div>
        )}
      </div>
      
      {/* Footer - Show answer or grading buttons */}
      <div className="bg-gray-800 border-t border-gray-700">
        {!isFlipped ? (
          // Show answer button
          <div className="p-3 text-center">
            <button 
              className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded transition-colors"
              onClick={handleFlip}
            >
              Cevabı Göster
            </button>
          </div>
        ) : (
          // Difficulty rating buttons (directly from Anki Universal)
          <div className="grid grid-cols-3 gap-px">
            <button 
              disabled={isReviewing}
              onClick={() => handleReview("hard")}
              className="py-2 bg-red-700 hover:bg-red-600 text-white border-none transition-colors disabled:opacity-50"
            >
              <div className="flex flex-col items-center">
                <span className="font-bold text-base">ZOR</span>
                <span className="text-xs text-gray-300 mt-1">{sessionMode ? "1d sonra" : "<1d"}</span>
              </div>
            </button>
            <button 
              disabled={isReviewing}
              onClick={() => handleReview("medium")}
              className="py-2 bg-yellow-600 hover:bg-yellow-500 text-white border-none transition-colors disabled:opacity-50"
            >
              <div className="flex flex-col items-center">
                <span className="font-bold text-base">ORTA</span>
                <span className="text-xs text-gray-300 mt-1">{sessionMode ? "5d sonra" : "10d"}</span>
              </div>
            </button>
            <button 
              disabled={isReviewing}
              onClick={() => handleReview("easy")}
              className="py-2 bg-green-700 hover:bg-green-600 text-white border-none transition-colors disabled:opacity-50"
            >
              <div className="flex flex-col items-center">
                <span className="font-bold text-base">KOLAY</span>
                <span className="text-xs text-gray-300 mt-1">{sessionMode ? "30d sonra" : "4g"}</span>
              </div>
            </button>
          </div>
        )}
      </div>
      
      {/* Progress bar at the bottom */}
      <div className="h-1 bg-blue-500"></div>
    </div>
  );
}