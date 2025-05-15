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
        const contentHeight = contentRef.current?.scrollHeight || 0;
        const availableHeight = window.innerHeight - 160; // 120px butonlar + biraz daha ek alan için
        
        // Cevap metni uzunluğu
        const answerLength = flashcard.answer?.length || 0;
        
        // Normal durum - varsayılan değer
        let fontSize = 1.0;
        
        // SADECE uzun metinleri işle - çok uzunsa küçült, ama normal metinlere dokunma
        if (contentHeight > availableHeight || answerLength > 500) {
          // Çok uzun içerikler için agresif küçültme
          if (answerLength > 4000) {
            fontSize = 0.45;  // Aşırı uzun metinler
          } else if (answerLength > 2500) {
            fontSize = 0.55;  // Çok uzun metinler
          } else if (answerLength > 1500) {
            fontSize = 0.6;   // Uzun metinler
          } else if (answerLength > 800) {
            fontSize = 0.7;   // Orta uzun metinler
          } else if (contentHeight > availableHeight) {
            // Metinden bağımsız olarak, içerik görünür alandan taşıyorsa küçültme
            const ratio = Math.min(0.9, availableHeight / contentHeight);
            fontSize = Math.max(0.55, fontSize * ratio);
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
    <div className="w-full h-screen bg-black text-white">
      {/* YENİ TASARIM: Üç bölümlü yapı - sabit başlık, kaydırılabilir içerik ve sabit alt panel */}
      <div className="flex flex-col h-screen">
      
        {/* ÜST BAŞLIK: Sabit */}
        <div className="bg-gray-900 px-4 py-3 border-b border-gray-800 sticky top-0 z-50">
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
        
        {/* ORTA İÇERİK ALANI: Kaydırılabilir, alt alanı geçmez */}
        <div 
          className="flex-1 overflow-auto"
          style={{ 
            maxHeight: "calc(100vh - 140px)", // Üst başlık ve alt butonlar için yer bırakılıyor (küçültüldü)
            paddingBottom: "10px"
          }}
        >
          {/* Üst başlık */}
          {/* İçerik alanı */}
          
          {/* Kart İçeriği - Kaydırılabilir alan */}
          <div className="flex-1 overflow-y-auto p-4 pb-24">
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
                  
                  {/* Cevap içeriği - Otomatik küçültme */}
                  <div 
                    ref={contentRef}
                    className="bg-gray-900 p-4 rounded border border-gray-800"
                    style={{
                      fontSize: dynamicFontSize,
                      lineHeight: '1.3',
                      overflow: "visible",
                      marginBottom: "30px" // Alt boşluk
                    }}
                  >
                    {flashcard.answer ? (
                      <div className="prose prose-invert prose-sm max-w-none" 
                        style={{
                          fontSize: '0.4rem', // Her durumda çok küçük font
                          maxHeight: '40vh', // İçerik yüksekliğini azaltıyoruz
                          marginBottom: '20px', // Alt tarafta daha fazla boşluk 
                          transform: 'scale(0.4)', // İçeriği %40 oranında küçült
                          transformOrigin: 'top center' // Yukarıdan başla küçültmeye
                        }}>
                        <ReactMarkdown>
                          {processMarkdown(truncateIfNeeded(flashcard.answer, 5000))}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <span className="text-gray-400 italic">Cevap girilmemiş</span>
                    )}
                  </div>
                  
                  {/* Cevap görseli */}
                  {flashcard.answerImageUrl && (
                    <div className="flex justify-center mt-3 mb-20">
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
        </div>
        
        {/* ALT ALAN: Butonlar - Her zaman en altta sabit */}
        <div className="w-full bg-gray-900 border-t border-gray-800 p-2 fixed bottom-0 left-0 right-0" 
          style={{
            height: "80px",
            zIndex: 9999,
            padding: "5px"
          }}>
          <div className="max-w-xl mx-auto">
            {!isFlipped ? (
              // Cevabı Göster Butonu
              <Button 
                onClick={handleFlip}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-sm font-medium"
              >
                Cevabı Göster
              </Button>
            ) : (
              // Zorluk Değerlendirme Butonları
              <div>
                <div className="text-center mb-0 text-[10px] font-bold text-gray-300">Bu kartı ne kadar iyi biliyorsunuz?</div>
                <div className="grid grid-cols-3 gap-1 mt-1">
                  <Button
                    onClick={() => handleReview("hard")}
                    disabled={isReviewing}
                    className="bg-red-600 hover:bg-red-700 text-white py-1 text-xs h-7 min-h-0"
                    style={{ minHeight: "28px" }}
                  >
                    Zor
                  </Button>
                  <Button
                    onClick={() => handleReview("medium")}
                    disabled={isReviewing}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white py-1 text-xs h-7 min-h-0"
                    style={{ minHeight: "28px" }}
                  >
                    Orta
                  </Button>
                  <Button
                    onClick={() => handleReview("easy")}
                    disabled={isReviewing}
                    className="bg-green-600 hover:bg-green-700 text-white py-1 text-xs h-7 min-h-0"
                    style={{ minHeight: "28px" }}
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