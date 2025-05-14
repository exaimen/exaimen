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
  const [contentScale, setContentScale] = useState(1);
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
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
    setIsFlipped(!isFlipped);
  };

  const handleReview = async (difficulty: Difficulty) => {
    if (isReviewing) return; // Zaten değerlendirme yapılıyorsa çık
    
    setIsReviewing(true);
    
    try {
      // 1. API çağrısı - kart değerlendirmesi
      await apiRequest("POST", `/api/flashcards/${flashcard.id}/review`, {
        difficulty,
      });

      // 2. İstatistikleri yenile (sadece oturum modunda değilse)
      if (!sessionMode) {
        refetchStats();
        forceRefresh && forceRefresh(); // WebSocket ile diğer sekmeleri yenile
      }
      
      // 3. Zorluk seçimi callbackini çağır (varsa)
      if (onDifficultySelect) {
        onDifficultySelect(flashcard.id, difficulty);
      }
      
      // 4. Sonraki karta geç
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

  // Markdown içeriğindeki resim URL'lerini düzenle
  const processMarkdown = (content: string) => {
    // İçerik yoksa boş döndür
    if (!content) return '';
    
    // URL'leri koruyarak ve Markdown'ı düzenleyerek işle
    return content
      // Görsellerin Markdown sözdizimini düzenle
      .replace(/!\[(.*?)\]\((.*?)\)/g, function(match, alt, url) {
        // Eğer URL zaten http ile başlıyorsa değiştirme
        if (url.startsWith('http')) return match;
        // Yoksa tam URL ekle
        return `![${alt}](${url})`;
      })
      // İçeriği döndür
      .trim();
  };

  useEffect(() => {
    // Kart çevrildiğinde veya session mode değiştiğinde dinamik boyutlandırma yap
    if (contentRef.current && isFlipped && sessionMode) {
      // Metin içeriğinin uzunluğuna göre font boyutunu ayarla
      const length = flashcard.answer?.length || 0;
      
      // Çok uzun metinler için daha küçük font
      if (length > 800) {
        contentRef.current.style.fontSize = '0.9rem';
        contentRef.current.style.lineHeight = '1.25';
      } 
      // Orta uzunlukta metinler için orta boy font
      else if (length > 500) {
        contentRef.current.style.fontSize = '1rem';
        contentRef.current.style.lineHeight = '1.4';
      }
      // Kısa metinler için normal font
      else {
        contentRef.current.style.fontSize = '1.1rem';
        contentRef.current.style.lineHeight = '1.5';
      }
    }
    
    // Session mode'dan çıkılınca veya kart ters çevrilince
    return () => {
      if (contentRef.current) {
        contentRef.current.style.fontSize = '';
        contentRef.current.style.lineHeight = '';
      }
      
      // HTML elementinin stili için de temizleme yap
      const htmlElement = document.documentElement;
      htmlElement.style.height = '';
    };
  }, [isFlipped, sessionMode]); // Kart çevrildiğinde ve oturum modu değiştiğinde çalıştır

  return (
    <div className="w-full h-screen bg-black text-white flex flex-col overflow-hidden">
      {/* Üst Başlık Bölümü */}
      <div className="bg-gray-900 border-b border-gray-800 px-4 py-2">
        <div className="w-full max-w-lg mx-auto">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-medium text-white">SM2 Tekrar Çalışması</h3>
            <span className="bg-green-600 text-white text-xs px-2 py-0.5 rounded">Oturum Modu</span>
          </div>
          <div className="flex items-center text-xs text-gray-400">
            <span>Kart {(flashcard.currentIndex !== undefined ? flashcard.currentIndex + 1 : 1)}/{flashcard.totalCards || 1}</span>
            <span className="mx-1.5">•</span>
            <span>{flashcard.topicName || "Konu"}</span>
          </div>
        </div>
      </div>
      
      {/* Orta İçerik Alanı - Oturum modunda daha sınırlı */}
      <div className="flex-grow overflow-auto px-4 py-4" style={{ 
        height: sessionMode ? 'calc(100vh - 200px)' : 'calc(100vh - 100px)',
        maxHeight: sessionMode ? 'calc(100vh - 200px)' : 'calc(100vh - 100px)' 
      }}>
        <div className="w-full max-w-lg mx-auto">
          {!isFlipped ? (
            // SORU GÖRÜNÜMÜ
            <div className="space-y-4">
              {/* Kart Bilgileri */}
              <div className="flex justify-between mb-4">
                <div className="bg-gray-800 text-xs text-center px-3 py-1 rounded-sm">
                  <div className="text-gray-400 text-[10px]">Kart No</div>
                  <div className="text-xs">
                    {sessionMode ? 
                      `${(flashcard.currentIndex !== undefined ? flashcard.currentIndex + 1 : 1)}/${flashcard.totalCards || 1}` : 
                      '1/1'
                    }
                  </div>
                </div>
                <div className="bg-gray-800 text-xs text-center px-3 py-1 rounded-sm">
                  <div className="text-gray-400 text-[10px]">Zorluk</div>
                  <div className="text-xs">
                    {flashcard.difficulty === 'hard' && (<span className="text-red-400">Zor</span>)}
                    {flashcard.difficulty === 'medium' && (<span className="text-yellow-400">Orta</span>)}
                    {flashcard.difficulty === 'easy' && (<span className="text-green-400">Kolay</span>)}
                    {flashcard.difficulty === 'new' && (<span className="text-blue-400">Yeni</span>)}
                  </div>
                </div>
                <div className="bg-gray-800 text-xs text-center px-3 py-1 rounded-sm">
                  <div className="text-gray-400 text-[10px]">Tekrar</div>
                  <div className="text-xs">{flashcard.reviewCount || 0}</div>
                </div>
              </div>
              
              {/* SM2 Bilgisi - Küçük yazı - DAHA YUKARI TAŞINDI */}
              <div className="text-[10px] text-gray-500 mb-2 w-full max-w-lg">
                <div className="mb-0.5">SM2 Spaced Repetition</div>
                <div>Son değerlendirme: {flashcard.lastReviewed ? new Date(flashcard.lastReviewed).toLocaleDateString('tr-TR') : 'Hiç'}</div>
              </div>

              {/* Kart içeriği - Soru */}
              <div className="w-full max-w-lg text-center mt-2 flex-grow flex flex-col justify-center">
                <div className="text-xl font-medium mb-4">
                  {flashcard.question || "Soru içeriği"}
                </div>
                
                {/* Soru görseli (eğer varsa) */}
                {flashcard.questionImageUrl && (
                  <div className="mt-4 rounded-md overflow-hidden flex justify-center">
                    <img 
                      src={flashcard.questionImageUrl} 
                      alt="Soru görseli" 
                      className="max-w-full max-h-60 object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
                
                {/* Soru linki (eğer varsa) */}
                {flashcard.questionLink && (
                  <a 
                    href={flashcard.questionLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 text-sm hover:underline mt-2 inline-block"
                  >
                    İlgili kaynak
                  </a>
                )}
              </div>
              
              {/* Geçmiş zorluk bilgisi */}
              {difficultyHistory && difficultyHistory[flashcard.id] && difficultyHistory[flashcard.id].length > 0 && (
                <div className="mt-2 text-xs text-gray-400 text-center">
                  Önceki değerlendirmeler: {difficultyHistory[flashcard.id].map((d, i) => (
                    <span key={i} className={`
                      ${d === 'easy' ? 'text-green-400' : ''}
                      ${d === 'medium' ? 'text-yellow-400' : ''}
                      ${d === 'hard' ? 'text-red-400' : ''}
                    `}>
                      {d === 'easy' ? 'Kolay' : d === 'medium' ? 'Orta' : 'Zor'}
                      {i < difficultyHistory[flashcard.id].length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            // CEVAP GÖRÜNÜMÜ
            <div ref={cardRef} className="flex-grow flex flex-col justify-start items-center pt-2">
              {/* Üst kısımda başlık */}
              <div className="w-full max-w-lg mb-2">
                <div className="flex justify-between items-center mb-1">
                  <div className="text-gray-400 text-xs">Cevap</div>
                  <div className="flex gap-1">
                    {flashcard.isPublic && (
                      <Badge variant="outline" className="bg-blue-950 text-blue-300 text-[10px] border-blue-500">
                        Herkese Açık
                      </Badge>
                    )}
                    <Badge variant="outline" className="bg-gray-900 text-gray-300 text-[10px] border-gray-700">
                      {flashcard.topicId ? flashcard.topicName || 'Konu' : 'Konusuz'}
                    </Badge>
                  </div>
                </div>
              </div>
              
              {/* Cevap içeriği - Dinamik boyutlandırma için ref yüklenmiş */}
              <div 
                ref={contentRef}
                className="w-full max-w-lg text-center mt-2 flex-grow flex flex-col" 
                style={{ 
                  maxHeight: sessionMode ? 'calc(60vh - 160px)' : 'calc(80vh - 200px)',
                  overflow: 'auto'
                }}
              >
                {/* Soru - gri olarak göster */}
                <div className="px-4 py-3 bg-gray-800 rounded-md mb-2">
                  <div className="text-sm text-gray-400 mb-1">Soru:</div>
                  <div className="text-sm text-white">{flashcard.question}</div>
                </div>
                
                {/* Cevap içeriği - Yeşil vurgulu */}
                <div 
                  className="px-4 py-4 rounded-md mt-2 text-white text-left"
                  style={{
                    fontSize: (() => {
                      const length = flashcard.answer?.length || 0;
                      if (!flashcard.answer) return '1rem';
                      if (length > 800) return '0.9rem';  // Çok uzun metinler için küçük font
                      if (length > 500) return '0.95rem';  // Uzun metinler için orta boy font
                      if (length > 200) return '0.75rem';  // Orta uzunluktaki metinler için
                      return '1rem';  // Kısa metinler için normal font
                    })(),
                    lineHeight: (() => {
                      if (!flashcard.answer) return '1.25';
                      const length = flashcard.answer?.length || 0;
                      if (length > 800) return '1.1';
                      if (length > 500) return '1.15';
                      if (length > 200) return '1.2';
                      return '1.25';
                    })(),
                    border: '1px solid rgba(74, 222, 128, 0.2)',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(74, 222, 128, 0.05)',
                  }}
                >
                  {flashcard.answer ? (
                    <div className={`prose prose-invert max-w-none ${sessionMode ? 'prose-xs' : 'prose-sm'}`} 
                         style={{
                           fontSize: (() => {
                             const length = flashcard.answer?.length || 0;
                             if (sessionMode) {
                               if (length > 1000) return '0.75rem';  // Çok uzun metinler için daha küçük
                               if (length > 500) return '0.85rem';   // Uzun metinler için küçük
                               return '0.9rem';  // Normal metinler için
                             }
                             return '';  // Session mode değilse varsayılan
                           })(),
                         }}>
                      <ReactMarkdown components={{
                        // ReactMarkdown'ın className özelliğini desteklemediğinden burada component'leri özelleştiriyoruz
                        p: ({node, ...props}) => <p className="mb-2" style={{margin: '0.5rem 0'}} {...props} />,
                        ul: ({node, ...props}) => <ul className="pl-5 list-disc mb-3" {...props} />,
                        ol: ({node, ...props}) => <ol className="pl-5 list-decimal mb-3" {...props} />,
                        li: ({node, ...props}) => <li className="mb-1" {...props} />,
                        h1: ({node, ...props}) => <h1 className="text-xl font-bold mt-3 mb-2" {...props} />,
                        h2: ({node, ...props}) => <h2 className="text-lg font-bold mt-3 mb-2" {...props} />,
                        h3: ({node, ...props}) => <h3 className="text-md font-bold mt-2 mb-1" {...props} />,
                      }}>
                        {processMarkdown(flashcard.answer)}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <span className="text-gray-400 italic">Cevap içeriği girilmemiş</span>
                  )}
                  
                  {/* Cevap görseli (eğer varsa) */}
                  {flashcard.answerImageUrl && (
                    <div className="mt-4 rounded-md overflow-hidden flex justify-center">
                      <img 
                        src={flashcard.answerImageUrl} 
                        alt="Cevap görseli" 
                        className="max-w-full max-h-60 object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  
                  {/* Cevap linki (eğer varsa) */}
                  {flashcard.answerLink && (
                    <a 
                      href={flashcard.answerLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 text-sm hover:underline mt-4 inline-block"
                    >
                      İlgili kaynak
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Alt Panel - İşlem Butonları */}
      <div className="bg-gray-900 border-t border-gray-800 px-4 py-4 sticky bottom-0 left-0 right-0">
        <div className="w-full max-w-lg mx-auto">
          {!isFlipped ? (
            // Cevabı Göster Butonu
            <Button
              onClick={handleFlip}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3"
            >
              <i className="ri-eye-line mr-2"></i>
              Cevabı Göster
            </Button>
          ) : (
            // Zorluk Değerlendirme Butonları
            <div>
              <div className="text-center mb-2 text-white text-sm">
                Bu kartı ne kadar iyi biliyorsunuz?
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Button
                  onClick={() => handleReview("hard")}
                  disabled={isReviewing}
                  variant="destructive"
                  className="bg-red-600 hover:bg-red-700 w-full"
                >
                  Zor
                </Button>
                <Button
                  onClick={() => handleReview("medium")}
                  disabled={isReviewing}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white w-full"
                >
                  Orta
                </Button>
                <Button
                  onClick={() => handleReview("easy")}
                  disabled={isReviewing}
                  className="bg-green-600 hover:bg-green-700 text-white w-full"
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