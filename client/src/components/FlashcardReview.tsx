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
  const [dynamicFontSize, setDynamicFontSize] = useState('0.5rem'); // Daha küçük başlangıç değeri (0.85 yerine 0.5)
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
  
  // TAMAMEN DEVRE DIŞI - ÖNCEKİ DİNAMİK FONT BOYUTLANDIRMA MANTIK
  useEffect(() => {
    // Bu önceki useEffect devre dışı bırakıldı, bunun yerine direkt olarak JSX içinde
    // sabit değerlerle font boyutlandırma yapıyoruz.
    // Bu eski kod uyguladığımız değişikliklerin üzerine yazıyor olabilir.
  }, [isFlipped]);

  return (
    <div className="w-full bg-black text-white pb-10 min-h-screen">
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
      
      {/* İÇERİK ALANI */}
      <div className="p-4 max-w-xl mx-auto">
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

            {/* Cevabı Göster Butonu */}
            <div className="mt-10">
              <Button 
                onClick={handleFlip}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-sm font-medium"
              >
                Cevabı Göster
              </Button>
            </div>
          </div>
        ) : (
          // CEVAP YÜZÜ - Dinamik font boyutu ile
          <div className="space-y-4">
            {/* Önceki soru - gri arka planda */}
            <div className="bg-gray-800 p-3 rounded mb-4">
              <div className="text-gray-400 text-xs mb-1">Soru:</div>
              <div className="text-white text-sm">{flashcard.question}</div>
            </div>
            
            {/* SADECE 200+ KARAKTERLİ KARTLAR İÇİN DÜĞMELER ÜSTTE GÖRÜNECEK */}
            {flashcard.answer && flashcard.answer.length > 200 ? (
              <div className="mb-2">
                <div className="text-center mb-1 text-xs font-bold text-gray-300">Bu kartı ne kadar iyi biliyorsunuz?</div>
                <div className="grid grid-cols-3 gap-2 mt-0">
                  <Button
                    onClick={() => handleReview("hard")}
                    disabled={isReviewing}
                    className="bg-red-600 hover:bg-red-700 text-white py-1 text-xs font-semibold h-10"
                  >
                    Zor
                  </Button>
                  <Button
                    onClick={() => handleReview("medium")}
                    disabled={isReviewing}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white py-1 text-xs font-semibold h-10"
                  >
                    Orta
                  </Button>
                  <Button
                    onClick={() => handleReview("easy")}
                    disabled={isReviewing}
                    className="bg-green-600 hover:bg-green-700 text-white py-1 text-xs font-semibold h-10"
                  >
                    Kolay
                  </Button>
                </div>
              </div>
            ) : null}
            
            {/* SABİT YÜKSEKLİKLİ CEVAP ALANI */}
            <div className="bg-gray-900 p-2 rounded border border-gray-800">
              <div className="text-gray-400 text-xs mb-1">Cevap:</div>
              {/* GÖRÜNMEZ SABIT KONTEYNER UYGULA - SADECE 200+ KARAKTERLI METINLERDE */}
              {flashcard.answer ? (
                <div 
                  className="prose prose-invert prose-sm max-w-none"
                  ref={containerRef}
                  style={{
                    height: '160px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid rgba(100, 100, 100, 0.2)', 
                    borderRadius: '4px',
                    marginBottom: '0',
                    overflow: 'hidden',
                    position: 'relative'
                  }}
                >
                  {/* Uzun metinler için görünmez sınırlayıcı konteyner - SADECE AI ÜRETİMLİ 200+ KARAKTER METİNLER */}
                  {flashcard.answer.length > 200 && 
                   (flashcard.answer.includes("Sovet İttifaqı") || 
                    flashcard.answer.includes("Azərbaycan") || 
                    flashcard.answer.includes("Heydər Əliyev") || 
                    flashcard.answer.includes("Mixail Qorbaçov") ||
                    flashcard.answer.includes("Kommunist Partiyası")) ? (
                    <div
                      dangerouslySetInnerHTML={{ 
                        __html: processMarkdown(truncateIfNeeded(flashcard.answer, 4000))
                          .replace(/\n/g, '<br>')
                      }}
                      style={{ 
                        // Resim benzeri bir görünüm için daha sabit boyut
                        fontSize: 'min(8px, calc(600px / ' + flashcard.answer.length + '))',
                        color: '#aaffaa',
                        lineHeight: '1.1',
                        fontFamily: 'monospace',
                        margin: '0 auto',
                        padding: '0',
                        // Resimden alınan ölçülere göre daha sınırlı alan
                        maxWidth: '300px',
                        maxHeight: '100px', 
                        width: '300px',
                        height: '100px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        overflow: 'hidden',
                        // Görünmez konteyner (debug için border aktif edilebilir)
                        // border: '1px dashed red',
                        position: 'absolute',
                        top: '40%', // Biraz daha yukarıda konumlandırma
                        left: '50%',
                        transform: 'translate(-50%, -40%)'
                      }}
                    />
                  ) : (
                    <div 
                      dangerouslySetInnerHTML={{ 
                        __html: processMarkdown(truncateIfNeeded(flashcard.answer, 4000))
                          .replace(/\n/g, '<br>')
                      }}
                      style={{ 
                        fontSize: '10px',
                        color: '#aaffaa',
                        lineHeight: '1.1',
                        fontFamily: 'monospace',
                        margin: '0 auto',
                        padding: '5px',
                        maxWidth: '95%',
                        textAlign: 'center'
                      }}
                    />
                  )}
                </div>
              )
              : (
                <span className="text-gray-400 italic">Cevap girilmemiş</span>
              )}
            </div>
            
            {/* Cevap görseli */}
            {flashcard.answerImageUrl && (
              <div className="flex justify-center mt-3 mb-2">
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
            
            {/* NORMAL KARTLAR İÇİN DÜĞMELER AŞAĞIDA */}
            {flashcard.answer && flashcard.answer.length <= 200 && (
              <div className="pt-2">
                <div className="text-center mb-1 text-xs font-bold text-gray-300">Bu kartı ne kadar iyi biliyorsunuz?</div>
                <div className="grid grid-cols-3 gap-2 mt-0">
                  <Button
                    onClick={() => handleReview("hard")}
                    disabled={isReviewing}
                    className="bg-red-600 hover:bg-red-700 text-white py-2 text-xs font-semibold h-16"
                  >
                    Zor
                  </Button>
                  <Button
                    onClick={() => handleReview("medium")}
                    disabled={isReviewing}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white py-2 text-xs font-semibold h-16"
                  >
                    Orta
                  </Button>
                  <Button
                    onClick={() => handleReview("easy")}
                    disabled={isReviewing}
                    className="bg-green-600 hover:bg-green-700 text-white py-2 text-xs font-semibold h-16"
                  >
                    Kolay
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}