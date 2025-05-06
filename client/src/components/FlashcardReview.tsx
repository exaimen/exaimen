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

  // Sadece içerik yüksekliğini ayarlama
  useEffect(() => {
    // Kaydırma çubuğunu kesinlikle kaldırma
    const enforceNoScrollbars = () => {
      // Tüm stilleri doğrudan kontrol et ve kaydırma çubuklarını kaldır
      const elements = document.querySelectorAll('*');
      elements.forEach(el => {
        if(el instanceof HTMLElement) {
          // Ana konteyner elementleri için overflow: hidden zorunlu kıl
          if (el.id === 'flashcard-content' || 
              el.id === 'answer-content' || 
              el.id === 'question-content') {
            el.style.overflow = 'hidden';
            el.style.overflowY = 'hidden';
            el.style.overflowX = 'hidden';
          }
          
          // Uzun içerik kırpmayı etkinleştir
          if (el.classList.contains('prose')) {
            el.style.overflow = 'hidden';
            el.style.textOverflow = 'ellipsis';
            el.style.display = '-webkit-box';
            el.style.webkitLineClamp = '10';
            el.style.webkitBoxOrient = 'vertical';
          }
        }
      });
      
      // Görünüm yüksekliğini hesapla
      const flashcardContentEl = document.getElementById('flashcard-content');
      if (flashcardContentEl) {
        // Viewport yüksekliğinden diğer öğelerin yüksekliklerini çıkar
        const viewportHeight = window.innerHeight;
        const headerEl = document.querySelector('.bg-gray-800') as HTMLElement;
        const statsEl = document.querySelector('.bg-gray-100') as HTMLElement;
        const footerEl = document.querySelector('.border-t.border-gray-700') as HTMLElement;
        const progressEl = document.querySelector('.h-1.bg-blue-500') as HTMLElement;
        
        // Yükseklik hesaplamaları
        const headerHeight = headerEl?.offsetHeight || 48;
        const statsHeight = statsEl?.offsetHeight || 36;
        const footerHeight = footerEl?.offsetHeight || 64;
        const progressHeight = progressEl?.offsetHeight || 4;
        const padding = 30; // Ek güvenlik payı
        
        // Kaydırma olmayacak şekilde içerik alanına yükseklik ver
        const availableHeight = viewportHeight - headerHeight - statsHeight - footerHeight - progressHeight - padding;
        const contentHeight = Math.floor(Math.min(availableHeight, 350)); // 350px maksimum
        
        // Kesin yüksekliği ayarla
        flashcardContentEl.style.height = `${contentHeight}px`;
        flashcardContentEl.style.maxHeight = `${contentHeight}px`;
        flashcardContentEl.style.minHeight = `${contentHeight}px`;
        
        // Görünür kenarları gizle - kesinlikle kaydırma çubuğu olmaması için
        document.body.style.overflow = 'hidden';
        
        // Resimleri optimize et - boyut sabit tutulsun
        const images = document.querySelectorAll('img');
        images.forEach(img => {
          img.style.maxHeight = '70px';
          img.style.objectFit = 'contain';
        });
      }
    };
    
    // Hem yüklendiğinde hem de değişikliklerde çalıştır
    enforceNoScrollbars();
    
    // Pencere yeniden boyutlandığında da uygula
    window.addEventListener('resize', enforceNoScrollbars);
    
    // İçerik değiştiğinde de uygula
    const observer = new MutationObserver(enforceNoScrollbars);
    const config = { attributes: true, childList: true, subtree: true };
    if (cardRef.current) {
      observer.observe(cardRef.current, config);
    }
    
    // Cleanup fonksiyonu
    return () => {
      window.removeEventListener('resize', enforceNoScrollbars);
      observer.disconnect();
    };
  }, [isFlipped]); // Sadece kartın ön/arka yüzü değiştiğinde çalışsın

return (
    <div className="w-full max-w-lg mx-auto flex flex-col relative" 
         style={{
            height: "fit-content", 
            maxHeight: "90vh", 
            overflow: "hidden",
            border: "1px solid rgba(30, 41, 59, 0.25)",
            borderRadius: "8px"
         }}>
      {/* Toolbar - daha kompakt */}
      <div className="bg-gray-800 text-white flex items-center justify-between p-1 px-3 border-b border-gray-700 flex-shrink-0" style={{height: '36px'}}>
        <div className="flex items-center gap-1">
          <button className="p-1 hover:bg-gray-700 rounded">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <span className="text-sm font-medium">Çalışma Oturumu</span>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-1 hover:bg-gray-700 rounded">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>
          </button>
        </div>
      </div>
      
      {/* İstatistikler - daha kompakt */}
      <div className="px-3 py-1 bg-gray-100 border-b border-gray-300 flex justify-between items-center text-xs flex-shrink-0" style={{height: '24px'}}>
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
      
      {/* Kart içeriği - DAHA KOMPAKT! */}
      <div id="flashcard-content" className="bg-gray-900 text-white w-full relative flex-shrink-0" 
           style={{
             height: '190px',   // Önceki: 240px, yeni daha kompakt: 190px
             maxHeight: '190px',
             minHeight: '190px',
             overflow: 'hidden'
           }}>
        {!isFlipped ? (
          // Soru görünümü - Tamamen ortalanmış
          <div className="absolute inset-0 flex items-center justify-center p-3">
            <div id="question-content" className="w-full h-full flex flex-col items-center justify-center text-center">
              <div className="mb-2 text-lg font-medium">
                <div className="prose prose-invert prose-headings:mt-1 prose-headings:mb-1 prose-p:my-0.5 max-w-none line-clamp-5">
                  <ReactMarkdown>{flashcard.question}</ReactMarkdown>
                </div>
              </div>
              
              {/* Soru için medya içerikleri - daha küçük boyutlu */}
              {flashcard.hasMedia && flashcard.questionImageUrl && (
                <div className="w-full flex justify-center mb-2">
                  <img 
                    src={flashcard.questionImageUrl} 
                    alt="Soru görseli" 
                    className="rounded object-contain"
                    style={{
                      maxHeight: '80px',
                      maxWidth: '80%',
                      display: 'block',
                      margin: '0 auto'
                    }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
              
              {flashcard.hasMedia && flashcard.questionLink && (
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
          </div>
        ) : (
          // Cevap görünümü - Kompakt ve temiz
          <div className="absolute inset-0 flex items-stretch p-0">
            <div ref={cardRef} className="w-full p-3 flex flex-col" style={{overflow: 'hidden'}}>
              {/* Üst kısım: Çok daha kompakt soru özeti */}
              <div className="flex-none" style={{height: '20px', overflow: 'hidden'}}>
                <div className="text-xs line-clamp-1 opacity-70">
                  <span className="text-xs text-gray-400 font-medium">Soru:</span> {
                    flashcard.question.length > 60 
                    ? flashcard.question.substring(0, 60) + '...' 
                    : flashcard.question
                  }
                </div>
              </div>
              
              <div className="h-px bg-gray-700 w-full my-1"></div>
              
              {/* Orta kısım: Cevap (ana içerik) */}
              <div className="flex-1 overflow-hidden flex flex-col">
                {/* Cevap başlığı */}
                <p className="text-xs text-gray-400 mb-1 flex-none">Cevap:</p>
                
                {/* Cevap metni - yüksekliği sınırlı */}
                <div className="text-center flex-1 overflow-hidden">
                  <div className="text-base font-medium line-clamp-5">
                    {flashcard.answer}
                  </div>
                </div>
                
                {/* Cevap resmi (kompakt) */}
                {flashcard.hasMedia && flashcard.answerImageUrl && (
                  <div className="mt-1 flex-none" style={{height: '50px', textAlign: 'center'}}>
                    <img 
                      src={flashcard.answerImageUrl} 
                      alt="Cevap görseli"
                      style={{
                        maxHeight: '50px',
                        maxWidth: '80%',
                        display: 'block',
                        margin: '0 auto',
                        objectFit: 'contain',
                        borderRadius: '4px'
                      }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
                
                {/* Kaynak link */}
                {flashcard.hasMedia && flashcard.answerLink && (
                  <div className="text-center mt-1 flex-none">
                    <span className="inline-block text-[10px] text-blue-300">
                      Kaynak: {new URL(flashcard.answerLink).hostname}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Alt kısım butonlar - daha kompakt */}
      <div className="bg-gray-800 border-t border-gray-700 flex-shrink-0" style={{height: '48px'}}>
        {!isFlipped ? (
          // Cevabı göster butonu
          <div className="h-full p-1.5 flex items-center justify-center">
            <button 
              className="w-full py-1.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded transition-colors"
              onClick={handleFlip}
            >
              Cevabı Göster
            </button>
          </div>
        ) : (
          // Zorluk butonları (kompakt)
          <div className="grid grid-cols-3 gap-px h-full">
            <button 
              disabled={isReviewing}
              onClick={() => handleReview("hard")}
              className="h-full bg-red-700 hover:bg-red-600 text-white border-none transition-colors disabled:opacity-50"
            >
              <div className="flex flex-col items-center justify-center">
                <span className="font-bold text-sm">ZOR</span>
                <span className="text-xs text-gray-300">{sessionMode ? "1d" : "<1d"}</span>
              </div>
            </button>
            <button 
              disabled={isReviewing}
              onClick={() => handleReview("medium")}
              className="h-full bg-yellow-600 hover:bg-yellow-500 text-white border-none transition-colors disabled:opacity-50"
            >
              <div className="flex flex-col items-center justify-center">
                <span className="font-bold text-sm">ORTA</span>
                <span className="text-xs text-gray-300">{sessionMode ? "5d" : "10d"}</span>
              </div>
            </button>
            <button 
              disabled={isReviewing}
              onClick={() => handleReview("easy")}
              className="h-full bg-green-700 hover:bg-green-600 text-white border-none transition-colors disabled:opacity-50"
            >
              <div className="flex flex-col items-center justify-center">
                <span className="font-bold text-sm">KOLAY</span>
                <span className="text-xs text-gray-300">{sessionMode ? "30d" : "4g"}</span>
              </div>
            </button>
          </div>
        )}
      </div>
      
      {/* İlerleme çubuğu */}
      <div className="h-1 bg-blue-500 flex-shrink-0"></div>
    </div>
  );
}