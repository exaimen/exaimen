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
  
  // Oturum modu için konsola debug çıktısı
  useEffect(() => {
    if (sessionMode) {
      console.log("Oturum modu aktif. Kart cevap uzunluğu:", flashcard.answer?.length);
    }
  }, [sessionMode, flashcard]);
  
  // API'den istatistik almak için (sadece session mode dışında)
  const { refetch: refetchStats } = useQuery<{easy: number, medium: number, hard: number}>({
    queryKey: [`/api/stats/difficulty?userId=${flashcard.userId}`],
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    enabled: !sessionMode && !!flashcard.userId,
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
        sessionMode: sessionMode || false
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

  // Oturum modunda farklı bir layout kullanacağız
  if (sessionMode) {
    return (
      <div className="w-full bg-black text-white min-h-screen flex flex-col">
        {/* BAŞLIK: Sabit */}
        <div className="bg-gray-900 px-4 py-3 border-b border-gray-800 sticky top-0 z-50 flex-shrink-0">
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
        
        {/* ANA İÇERİK */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="p-4 flex-1 overflow-y-auto">
            {!isFlipped ? (
              // SORU KARŞISI - OTURUM MODU
              <div className="flex flex-col items-center justify-center h-full">
                <div className="max-w-md w-full">
                  <div className="text-xl font-medium text-center pt-6 pb-10">
                    {flashcard.question}
                  </div>
                  
                  {flashcard.questionImageUrl && (
                    <div className="flex justify-center mt-4 mb-6">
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
                  
                  <Button 
                    onClick={handleFlip}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-sm font-medium mt-4"
                  >
                    Cevabı Göster
                  </Button>
                </div>
              </div>
            ) : (
              // CEVAP KARŞISI - OTURUM MODU
              <div className="flex flex-col h-full">
                {/* İlk önce zorluk düğmeleri */}
                <div className="mb-4 mt-0">
                  <div className="text-center mb-2 text-xs font-bold text-gray-300">Bu kartı ne kadar iyi biliyorsunuz?</div>
                  <div className="grid grid-cols-3 gap-2 mt-0">
                    <Button
                      onClick={() => handleReview("hard")}
                      disabled={isReviewing}
                      className="bg-red-600 hover:bg-red-700 text-white py-1 text-xs font-semibold h-8"
                    >
                      Zor
                    </Button>
                    <Button
                      onClick={() => handleReview("medium")}
                      disabled={isReviewing}
                      className="bg-yellow-600 hover:bg-yellow-700 text-white py-1 text-xs font-semibold h-8"
                    >
                      Orta
                    </Button>
                    <Button
                      onClick={() => handleReview("easy")}
                      disabled={isReviewing}
                      className="bg-green-600 hover:bg-green-700 text-white py-1 text-xs font-semibold h-8"
                    >
                      Kolay
                    </Button>
                  </div>
                </div>
                
                {/* Önceki soru - gri arka planda */}
                <div className="bg-gray-800 p-3 rounded mb-4">
                  <div className="text-gray-400 text-xs mb-1">Soru:</div>
                  <div className="text-white text-sm">{flashcard.question}</div>
                </div>
                
                {/* Cevap - sınırlı yükseklikte scrollable */}
                <div className="p-2 mb-4" style={{border: 'none', outline: 'none', boxShadow: 'none', background: 'none'}}>
                  <div className="text-gray-400 text-xs mb-1">Cevap:</div>
                  {flashcard.answer ? (
                    <div 
                      className="max-w-none"
                      style={{
                        height: '120px',
                        maxHeight: '120px', 
                        overflow: 'auto',
                        padding: '6px',
                        backgroundColor: 'transparent',
                        borderRadius: '0px',
                        border: 'none',
                        outline: 'none',
                        boxShadow: 'none'
                      }}
                    >
                      <div 
                        dangerouslySetInnerHTML={{ 
                          __html: processMarkdown(truncateIfNeeded(flashcard.answer, 4000))
                            .replace(/\n/g, '<br>')
                        }}
                        style={{ 
                          fontSize: '12px',
                          lineHeight: '1.4',
                        }}
                      />
                    </div>
                  ) : (
                    <div className="text-gray-500 italic">Bu kart için cevap belirtilmemiş.</div>
                  )}
                </div>
                
                {/* Geçmiş değerlendirmeler */}
                {difficultyHistory && difficultyHistory[flashcard.id] && (
                  <div className="text-xs text-gray-400 mb-2">
                    Son değerlendirmeler: {difficultyHistory[flashcard.id].join(', ')}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
  
  // Normal mod için orijinal layout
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
          <Badge variant="outline" className="bg-blue-900/60 text-blue-400 border-blue-700">Normal Mod</Badge>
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
            
            {/* SADECE 200+ KARAKTERLİ KARTLAR İÇİN DÜĞMELER ÜSTTE GÖRÜNECEK - OTURUM MODUNDA DEĞİLSE */}
            {!sessionMode && flashcard.answer && flashcard.answer.length > 200 ? (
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
            
            {/* TAMAMEN YENIDEN DÜZENLENMİŞ CEVAP ALANI - OTURUM MODU UYUMLU - BAĞLANTILARI DÜZELTILDI */}
            <div className="p-2" style={{border: 'none', backgroundColor: 'transparent'}}>
              <div className="text-gray-400 text-xs mb-1">Cevap:</div>
              
              {/* OTURUM MODU İÇİN DÜĞMELER - UZUN CEVAPLARDAN ÖNCE GÖSTERİLİR */}
              {sessionMode && flashcard.answer && flashcard.answer.length > 200 && (
                <div className="mb-3 mt-1">
                  <div className="text-center mb-1 text-xs font-bold text-gray-300">Bu kartı ne kadar iyi biliyorsunuz?</div>
                  <div className="grid grid-cols-3 gap-2 mt-0">
                    <Button
                      onClick={() => handleReview("hard")}
                      disabled={isReviewing}
                      className="bg-red-600 hover:bg-red-700 text-white py-1 text-xs font-semibold h-8"
                    >
                      Zor
                    </Button>
                    <Button
                      onClick={() => handleReview("medium")}
                      disabled={isReviewing}
                      className="bg-yellow-600 hover:bg-yellow-700 text-white py-1 text-xs font-semibold h-8"
                    >
                      Orta
                    </Button>
                    <Button
                      onClick={() => handleReview("easy")}
                      disabled={isReviewing}
                      className="bg-green-600 hover:bg-green-700 text-white py-1 text-xs font-semibold h-8"
                    >
                      Kolay
                    </Button>
                  </div>
                </div>
              )}
              
              {/* SABİT KONTEYNER - TÜM KARTLAR İÇİN - YENİDEN YAPILANDI, HEP SABIT YÜKSEKLİK */}
              {flashcard.answer ? (
                <div 
                  className="max-w-none"
                  ref={containerRef}
                  style={{
                    height: '120px', // Sabit yükseklik - her durumda
                    maxHeight: '120px',
                    display: 'block',
                    border: 'none', // Çerçeve gizlendi
                    backgroundColor: 'transparent', // Şeffaf arka plan
                    borderRadius: '0px',
                    marginBottom: '20px', // Butonlardan uzaklaştırmak için daha fazla boşluk
                    overflow: 'auto', // Kaydırma çubuğu ekle
                    position: 'relative',
                    outline: 'none', // Dış çizgi gizle
                    boxShadow: 'none' // Gölge gizle
                  }}
                >
                  <div 
                    dangerouslySetInnerHTML={{ 
                      __html: processMarkdown(truncateIfNeeded(flashcard.answer, 4000))
                        .replace(/\n/g, '<br>')
                    }}
                    style={{ 
                      // Dinamik font boyutu - 200+ karakter içeren cevaplar için çok küçük
                      fontSize: flashcard.answer && flashcard.answer.length > 200 ? '6px' : '10px',
                      color: '#ffffff', /* Beyaz renk */
                      lineHeight: '1.2',
                      fontFamily: 'system-ui, -apple-system, sans-serif',
                      margin: '0 auto',
                      padding: '5px',
                      textAlign: 'left',
                      maxWidth: '100%', // İçeriği sınırla
                      maxHeight: '110px', // Sabit maksimum yükseklik
                      border: 'none', // Çerçeve gizle
                      outline: 'none', // Dış çizgi gizle
                      boxShadow: 'none' // Gölge gizle
                    }}
                  />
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
            
            {/* TÜM KARTLAR İÇİN DÜĞMELER */}
            {flashcard.answer && (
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