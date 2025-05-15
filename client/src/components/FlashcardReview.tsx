import React, { useState, useEffect, useRef } from "react";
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
  flashcard: Flashcard & {
    // Oturum bilgileri için genişletilmiş tip
    currentIndex?: number;
    totalCards?: number;
    topicName?: string;
  };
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
  const [dynamicFontSize, setDynamicFontSize] = useState('0.85rem');
  const contentRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { forceRefresh } = useWebSocket();
  
  // API'den istatistik almak için
  const { refetch: refetchStats } = useQuery<{easy: number, medium: number, hard: number}>({
    queryKey: ["/api/stats/difficulty"],
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    enabled: !sessionMode,
  });

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleReview = async (difficulty: Difficulty) => {
    if (isReviewing) return;
    setIsReviewing(true);
    
    try {
      await apiRequest("POST", `/api/flashcards/${flashcard.id}/review`, {
        difficulty,
      });

      if (!sessionMode) {
        refetchStats();
        forceRefresh && forceRefresh();
      }
      
      if (onDifficultySelect) {
        onDifficultySelect(flashcard.id, difficulty);
      }
      
      setTimeout(() => {
        setIsFlipped(false);
        onNextCard();
        setIsReviewing(false);
      }, 300);
      
    } catch (error) {
      console.error("Review error:", error);
      toast({
        title: "Değerlendirme başarısız",
        description: "Kart değerlendirmesi kaydedilemedi. Lütfen tekrar deneyin.",
        variant: "destructive",
      });
      setIsReviewing(false);
    }
  };

  // Markdown içeriğindeki bağlantıları düzenle
  const processMarkdown = (content: string) => {
    if (!content) return '';
    return content.trim();
  };
  
  // İçerik uzunluğu analizi yapan yardımcı fonksiyon
  const truncateIfNeeded = (text: string | undefined, maxLength = 3000): string => {
    if (!text) return '';
    if (text.length > maxLength) {
      return text.substring(0, maxLength) + '...';
    }
    return text;
  };
  
  // Dinamik font boyutlandırma mantığı
  useEffect(() => {
    if (isFlipped && contentRef.current && containerRef.current) {
      // İçerik gösterildiğinde boyutlandırma yap
      const calculateOptimalFontSize = () => {
        const containerHeight = containerRef.current?.clientHeight || 0;
        const contentHeight = contentRef.current?.scrollHeight || 0;
        const availableHeight = window.innerHeight - 300; // 300px, alt butonlar ve üst başlık için
        
        const answerLength = flashcard.answer?.length || 0;
        
        // Başlangıç font boyutu
        let fontSize = 0.85;
        
        // İçerik düğmelerden taşıyorsa font boyutunu küçült
        if (contentHeight > availableHeight) {
          // İçerik uzunluğuna ve taşma miktarına göre font boyutunu küçült
          const ratio = availableHeight / contentHeight;
          
          // Daha agresif bir küçültme algoritması
          fontSize = Math.max(0.45, fontSize * (ratio * 0.9)); // Daha küçük minimum 0.45rem
          
          // Uzun içerikler için çok daha agresif boyutlandırma
          if (answerLength > 2000) {
            fontSize = Math.min(fontSize, 0.45); // Aşırı uzun
          } else if (answerLength > 1500) {
            fontSize = Math.min(fontSize, 0.5);  // Çok çok uzun
          } else if (answerLength > 1000) {
            fontSize = Math.min(fontSize, 0.55); // Çok uzun
          } else if (answerLength > 600) {
            fontSize = Math.min(fontSize, 0.65); // Orta uzun
          }
        }
        
        setDynamicFontSize(`${fontSize}rem`);
      };
      
      // İlk hesaplama
      calculateOptimalFontSize();
      
      // Pencere boyutu değiştiğinde tekrar hesapla
      const handleResize = () => {
        calculateOptimalFontSize();
      };
      
      window.addEventListener('resize', handleResize);
      
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [isFlipped, flashcard.answer]);

  return (
    <div className="w-full h-screen bg-black text-white flex flex-col">
      {/* ÜST BAŞLIK - Sabit */}
      <div className="bg-gray-900 px-4 py-3 border-b border-gray-800" style={{ flexShrink: 0 }}>
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-white font-medium text-sm">Çalışma Oturumu</h3>
            <div className="text-xs text-gray-400">
              {flashcard.topicName || "Genel Konu"} • Kart {flashcard.currentIndex !== undefined ? flashcard.currentIndex + 1 : 1}/{flashcard.totalCards || 1}
            </div>
          </div>
          <Badge variant="outline" className="bg-green-900/60 text-green-400 border-green-700">Oturum Modu</Badge>
        </div>
      </div>
      
      {/* ORTA İÇERİK - Esnek ama yüksekliği sınırlı */}
      <div 
        ref={containerRef}
        className="overflow-auto p-4" 
        style={{ 
          flex: "1 1 auto", 
          minHeight: 0, 
          maxHeight: "calc(100vh - 200px)"
        }}
      >
        <div className="max-w-xl mx-auto">
          {!isFlipped ? (
            // SORU YÜZÜ
            <div className="space-y-4">
              {/* Kart meta bilgileri */}
              <div className="flex justify-between text-xs mb-4">
                <div className="bg-gray-800 px-3 py-1 rounded">
                  <div className="text-gray-400 text-[10px]">Zorluk</div>
                  <div>
                    {flashcard.difficulty === 'hard' && <span className="text-red-400">Zor</span>}
                    {flashcard.difficulty === 'medium' && <span className="text-yellow-400">Orta</span>}
                    {flashcard.difficulty === 'easy' && <span className="text-green-400">Kolay</span>}
                    {flashcard.difficulty === 'new' && <span className="text-blue-400">Yeni</span>}
                  </div>
                </div>
                <div className="bg-gray-800 px-3 py-1 rounded">
                  <div className="text-gray-400 text-[10px]">Tekrar</div>
                  <div>{flashcard.reviewCount || 0}</div>
                </div>
              </div>
              
              {/* Soru içeriği */}
              <div className="text-xl font-medium text-center pt-6 pb-10">
                {flashcard.question}
              </div>
              
              {/* Soru görseli */}
              {flashcard.questionImageUrl && (
                <div className="flex justify-center mt-4">
                  <img 
                    src={flashcard.questionImageUrl} 
                    alt="Soru görseli" 
                    className="max-w-full max-h-60 object-contain rounded"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>
          ) : (
            // CEVAP YÜZÜ
            <div className="space-y-2">
              {/* Önceki soru - gri arka planda */}
              <div className="bg-gray-800 p-3 rounded mb-4">
                <div className="text-gray-400 text-xs mb-1">Soru:</div>
                <div className="text-white text-sm">{flashcard.question}</div>
              </div>
              
              {/* Cevap içeriği - Dinamik boyutlandırma */}
              <div 
                ref={contentRef}
                className="bg-gray-900 p-4 rounded border border-gray-800"
                style={{
                  fontSize: dynamicFontSize,
                  lineHeight: '1.25',
                  maxHeight: "calc(100vh - 360px)",     // Alt butonlar için çok daha fazla yer
                  marginBottom: "180px",                // Alt butonlarla kesinlikle çakışmaması için
                  paddingBottom: "20px",                // İçerik ile alt sınır arası ek boşluk
                  overflow: "auto",
                  transition: "font-size 0.1s ease-in-out", // Yumuşak geçiş
                  position: "relative",                 // Alt kısımdaki gölgeli kenar için
                  zIndex: 1                             // Button panelinin altında kalmasını sağlar
                }}
              >
                {flashcard.answer ? (
                  <div className="prose prose-invert prose-sm max-w-none">
                    <ReactMarkdown>
                      {processMarkdown(truncateIfNeeded(flashcard.answer))}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <span className="text-gray-400 italic">Cevap girilmemiş</span>
                )}
              </div>
              
              {/* Cevap görseli */}
              {flashcard.answerImageUrl && (
                <div className="flex justify-center mt-3">
                  <img 
                    src={flashcard.answerImageUrl} 
                    alt="Cevap görseli" 
                    className="max-w-full max-h-40 object-contain rounded" 
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* ALT PANEL - MUTLAK KONUMLANDIRMA İLE HER ZAMAN EN ALTTA */}
      <div className="bg-gray-900 border-t border-gray-800 p-4" style={{ 
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        width: '100%',
        zIndex: 9999,
        boxShadow: '0 -4px 10px rgba(0, 0, 0, 0.5)'
      }}>
        <div className="max-w-xl mx-auto">
          {!isFlipped ? (
            // Cevabı Göster Butonu
            <Button 
              onClick={handleFlip}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg font-medium"
            >
              Cevabı Göster
            </Button>
          ) : (
            // Zorluk Değerlendirme Butonları
            <div>
              <div className="text-center mb-3 text-sm">Bu kartı ne kadar iyi biliyorsunuz?</div>
              <div className="grid grid-cols-3 gap-3">
                <Button
                  onClick={() => handleReview("hard")}
                  disabled={isReviewing}
                  className="bg-red-600 hover:bg-red-700 text-white py-4"
                >
                  Zor
                </Button>
                <Button
                  onClick={() => handleReview("medium")}
                  disabled={isReviewing}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white py-4"
                >
                  Orta
                </Button>
                <Button
                  onClick={() => handleReview("easy")}
                  disabled={isReviewing}
                  className="bg-green-600 hover:bg-green-700 text-white py-4"
                >
                  Kolay
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}