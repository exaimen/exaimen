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

  // İçerik ölçeklendirme ve görünüm ayarları
  useEffect(() => {
    // İçerik boyut kontrolü ve kaydırma çubuğunu tamamen kaldırma
    const checkContentOverflow = () => {
      // İlgili DOM elementlerini seç
      const contentElement = document.getElementById('flashcard-content');
      const questionContent = document.getElementById('question-content');
      const answerContent = document.getElementById('answer-content');
      
      // Değişken tanımları ve pencere bilgileri
      const windowHeight = window.innerHeight;
      const headerHeight = 48; // Toolbar'ın yüksekliği
      const statsHeight = 36;  // İstatistik kısmının yüksekliği
      const footerHeight = 60; // Butonların olduğu alt kısım 
      const progressBarHeight = 4; // İlerleme çubuğu
      const spaceBuffer = 30;  // Ekstra boşluk (daha yüksek değer)

      // Önce temel viewport hesaplamalarını yap
      if (contentElement) {
        // Kullanılabilir içerik alanı (daha fazla marj bırakarak)
        const availableHeight = windowHeight - headerHeight - statsHeight - footerHeight - progressBarHeight - spaceBuffer;
        
        // İçeriğin boyutu ayarla (maks 400 piksel, genelde 300-320 civarında olacak)
        const maxContentHeight = Math.min(availableHeight, 400);
        
        // İçerik alanını sabitle
        contentElement.style.height = `${maxContentHeight}px`;
        
        // Fontları ve içerik boyutları dinamik olarak ölçeklendirme
        let scale = 1.0;
        if (windowHeight < 600) {
          scale = 0.85; // Küçük ekranlarda daha küçük fontlar
        } else if (windowHeight < 750) {
          scale = 0.9; // Orta boy ekranlarda az küçült
        }
        
        // Ölçeklendirmeyi global state'e kaydet ve DOM'a uygula
        setContentScale(scale);
        
        // İçerikleri kontrol ve ölçeklendirme
        if (questionContent) {
          questionContent.style.transform = `scale(${scale})`;
          questionContent.style.maxHeight = `${maxContentHeight * 0.9}px`;
        }
        
        if (answerContent) {
          answerContent.style.transform = `scale(${scale})`;
          answerContent.style.maxHeight = `${maxContentHeight * 0.9}px`;
        }
        
        // Resimlerin maksimum boyutlarını ekran boyutuna göre ayarla
        // Ekran boyutu küçüldükçe resim maksimum yüksekliği de azalır
        const imageMaxHeight = Math.min(maxContentHeight * 0.35, 150);
        const smallImageMaxHeight = Math.min(maxContentHeight * 0.15, 80);
        
        // Resimlerin maksimum yüksekliklerini ayarla
        const questionImages = document.querySelectorAll('#question-image img') as NodeListOf<HTMLElement>;
        const answerImages = document.querySelectorAll('#answer-image img') as NodeListOf<HTMLElement>;
        
        // Tüm soru resimlerini güncelle
        questionImages.forEach(img => {
          img.style.maxHeight = `${imageMaxHeight}px`;
        });
        
        // Cevap görünümündeki küçültülmüş soru resimlerini güncelle
        const smallQuestionImages = document.querySelectorAll('#small-question-image img') as NodeListOf<HTMLElement>;
        smallQuestionImages.forEach(img => {
          img.style.maxHeight = `${smallImageMaxHeight}px`;
        });
        
        // Cevap resimlerini güncelle
        answerImages.forEach(img => {
          img.style.maxHeight = `${imageMaxHeight}px`;
        });
        
        // Gizli element yöntemiyle içerik taşmasını algılama
        if (isFlipped && answerContent) {
          // İçerik taşıyor mu kontrol et
          const contentHeight = answerContent.scrollHeight;
          const containerHeight = answerContent.clientHeight;
          
          // Eğer içerik taşıyorsa, scale değerini daha da düşür
          if (contentHeight > containerHeight && scale > 0.75) {
            const newScale = scale * 0.9;
            answerContent.style.transform = `scale(${newScale})`;
          }
        }
      }
    };
    
    // Sayfa yüklendiğinde çağrı yap
    checkContentOverflow();
    
    // windowResize olayını dinle
    window.addEventListener('resize', checkContentOverflow);
    
    // Resimler yüklendiğinde tekrar hesapla
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      img.onload = checkContentOverflow;
    });
    
    // Cleanup fonksiyonu
    return () => {
      window.removeEventListener('resize', checkContentOverflow);
    };
  }, [isFlipped, contentScale]); // isFlipped ve contentScale değiştiğinde tetikle

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col min-h-[500px]">
      {/* Toolbar */}
      <div className="bg-gray-800 text-white flex items-center justify-between p-2 px-4 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <button className="p-1 hover:bg-gray-700 rounded">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <span className="text-sm font-medium">Çalışma Oturumu</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-1 hover:bg-gray-700 rounded">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>
          </button>
        </div>
      </div>
      
      {/* İstatistikler */}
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
      
      {/* Kart içeriği - Sabit yükseklik ve otomatik boyutlandırma - Kaydırma çubuğu YOK */}
      <div id="flashcard-content" className="bg-gray-900 text-white w-full relative overflow-hidden">
        {!isFlipped ? (
          // Soru görünümü - Kaydırma çubuğu yok, içerik otomatik ölçeklendirilir
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div id="question-content" className="transform-gpu w-full flex flex-col items-center justify-center transition-transform">
              <div className="text-center w-full flex flex-col items-center">
                <div className="text-xl font-medium mb-3 max-w-full">
                  <div className="prose prose-invert prose-headings:mt-2 prose-headings:mb-2 prose-p:my-1 max-w-none">
                    <ReactMarkdown>{flashcard.question}</ReactMarkdown>
                  </div>
                </div>
                
                {/* Soru için medya içerikleri - Dinamik olarak ölçeklendirilmiş */}
                {flashcard.hasMedia && (
                  <div className="flex flex-col items-center space-y-1 my-3">
                    {flashcard.questionImageUrl && (
                      <div id="question-image" className="w-full flex justify-center">
                        <img 
                          src={flashcard.questionImageUrl} 
                          alt="Soru resmi" 
                          className="max-w-full rounded object-contain"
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
                        className="text-blue-300 hover:text-blue-100 hover:underline text-xs"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Kaynak
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          // Cevap görünümü - Sabit görünüm, içerik otomatik boyutlanır (kaydırma çubuğu olmayan versiyon)
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div ref={contentRef} id="answer-content" className="transform-gpu w-full h-full transition-transform flex flex-col">
              {/* Soru kısmı (daha da küçültülmüş görünüm - kaydırma çubuğu yok) */}
              <div className="mb-2 flex-shrink-0">
                <p className="text-xs text-gray-400 mb-0.5 font-medium">Soru:</p>
                <div className="text-sm font-medium line-clamp-2">
                  <div className="prose prose-invert prose-sm prose-p:my-0.5 prose-headings:m-0 max-w-none">
                    <ReactMarkdown>
                      {flashcard.question.length > 100 
                        ? flashcard.question.substring(0, 100) + '...' 
                        : flashcard.question}
                    </ReactMarkdown>
                  </div>
                </div>
                
                {/* Soru için medya içerikleri - Çok daha küçük ölçekte */}
                {flashcard.hasMedia && flashcard.questionImageUrl && (
                  <div id="small-question-image" className="mt-1 flex justify-center">
                    <img 
                      src={flashcard.questionImageUrl} 
                      alt="Soru resmi" 
                      className="max-h-12 max-w-full rounded object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>
              
              <div className="h-px bg-gray-700 my-1 flex-shrink-0"></div>
              
              {/* Cevap kısmı (önemli, diğerlerinden daha fazla yer almalı) */}
              <div className="flex-grow flex flex-col justify-center">
                <p className="text-xs text-gray-400 mb-0.5 font-medium flex-shrink-0">Cevap:</p>
                <div className="text-base font-medium">
                  <div className="prose prose-invert prose-sm prose-p:my-0.5 prose-headings:mt-1 prose-headings:mb-0.5 max-w-none">
                    <ReactMarkdown>{flashcard.answer}</ReactMarkdown>
                  </div>
                </div>
                
                {/* Cevap için medya içerikleri */}
                {flashcard.hasMedia && flashcard.answerImageUrl && (
                  <div id="answer-image" className="mt-1 flex justify-center flex-shrink-0">
                    <img 
                      ref={(el) => {
                        // Resim yüklendiğinde otomatik olarak ölçeklendirme
                        if (el) {
                          el.onload = () => {
                            if (el.naturalHeight > 0) {
                              const scale = Math.min(1, 120 / el.naturalHeight);
                              el.style.transform = `scale(${scale})`;
                              el.style.transformOrigin = 'top center';
                            }
                          };
                        }
                      }}
                      src={flashcard.answerImageUrl} 
                      alt="Cevap resmi" 
                      className="rounded object-contain"
                      style={{maxHeight: '120px', maxWidth: '100%'}}
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
                
                {flashcard.hasMedia && flashcard.answerLink && (
                  <div className="mt-1 text-center flex-shrink-0">
                    <a 
                      href={flashcard.answerLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-300 hover:text-blue-100 hover:underline text-xs"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Kaynak
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Alt kısım - Cevabı göster veya zorluk derecelendirme butonları */}
      <div className="bg-gray-800 border-t border-gray-700">
        {!isFlipped ? (
          // Cevabı göster butonu
          <div className="p-3 text-center">
            <button 
              className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded transition-colors"
              onClick={handleFlip}
            >
              Cevabı Göster
            </button>
          </div>
        ) : (
          // Zorluk derecelendirme butonları
          <div className="grid grid-cols-3 gap-px">
            <button 
              disabled={isReviewing}
              onClick={() => handleReview("hard")}
              className="py-3 bg-red-700 hover:bg-red-600 text-white border-none transition-colors disabled:opacity-50"
            >
              <div className="flex flex-col items-center">
                <span className="font-bold text-base">ZOR</span>
                <span className="text-xs text-gray-300 mt-1">{sessionMode ? "1d sonra" : "<1d"}</span>
              </div>
            </button>
            <button 
              disabled={isReviewing}
              onClick={() => handleReview("medium")}
              className="py-3 bg-yellow-600 hover:bg-yellow-500 text-white border-none transition-colors disabled:opacity-50"
            >
              <div className="flex flex-col items-center">
                <span className="font-bold text-base">ORTA</span>
                <span className="text-xs text-gray-300 mt-1">{sessionMode ? "5d sonra" : "10d"}</span>
              </div>
            </button>
            <button 
              disabled={isReviewing}
              onClick={() => handleReview("easy")}
              className="py-3 bg-green-700 hover:bg-green-600 text-white border-none transition-colors disabled:opacity-50"
            >
              <div className="flex flex-col items-center">
                <span className="font-bold text-base">KOLAY</span>
                <span className="text-xs text-gray-300 mt-1">{sessionMode ? "30d sonra" : "4g"}</span>
              </div>
            </button>
          </div>
        )}
      </div>
      
      {/* İlerleme çubuğu */}
      <div className="h-1 bg-blue-500"></div>
    </div>
  );
}