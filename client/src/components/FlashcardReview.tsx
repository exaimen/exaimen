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
    <div className="w-full max-w-xl mx-auto" style={{
      overflow: 'hidden', 
      borderRadius: '8px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
    }}>
      {/* TÜM IÇERIK - Siyah arka planda */}
      <div className="bg-gray-900 text-white">
        {/* Başlık ve üst bilgiler - Siyah arka planda daha kompakt */}
        <div className="px-3 py-2 border-b border-gray-800">
          <div className="flex justify-between items-center mb-1">
            <h3 className="text-sm font-semibold text-blue-300">SM2 Tekrar Çalışması</h3>
            <div className="bg-blue-900 text-blue-200 text-[10px] font-medium px-2 py-0.5 rounded-sm">Oturum Modu</div>
          </div>
          
          <div className="flex justify-between items-center text-[11px] mb-1 text-gray-400">
            <div className="flex items-center gap-1">
              <span>Kart {flashcard.id || 1}/5</span>
              <span className="mx-1">•</span>
              <span>{"İblis"}</span>
            </div>
          </div>
          
          {/* Kart istatistikleri - Daha kompakt */}
          <div className="grid grid-cols-3 gap-1 mb-1 text-center">
            <div className="bg-gray-800 rounded-sm p-0.5 text-[10px]">
              <div className="text-gray-400 text-[9px]">Toplam Kart</div>
              <div className="font-medium text-gray-200">5</div>
            </div>
            <div className="bg-gray-800 rounded-sm p-0.5 text-[10px]">
              <div className="text-gray-400 text-[9px]">Çalışılan</div>
              <div className="font-medium text-gray-200">0</div>
            </div>
            <div className="bg-gray-800 rounded-sm p-0.5 text-[10px]">
              <div className="text-gray-400 text-[9px]">Kalan</div>
              <div className="font-medium text-gray-200">5</div>
            </div>
          </div>
          
          {/* SM2 Algoritma bilgisi - Çok daha kompakt */}
          <div className="text-[9px] bg-gray-800 p-1 rounded-sm text-gray-400 mb-1">
            <div className="font-medium text-gray-300 text-[10px] mb-0.5">SM2 Spaced Repetition</div>
            <div className="flex items-start">
              <div className="text-green-400 mr-1">•</div>
              <div>Kolay → İlk seferde doğru → Tamamlandı</div>
            </div>
            <div className="flex items-start">
              <div className="text-yellow-400 mr-1">•</div>
              <div>Orta → 1-2 kez yanlış → Kısa süre tekrar</div>
            </div>
            <div className="flex items-start">
              <div className="text-red-400 mr-1">•</div>
              <div>3 kez zor/orta → Kolay yetmez, doğrula</div>
            </div>
          </div>
        </div>
        
        {/* Kart içeriği - Cevabı göster butonunu da içerir */}
        <div className="relative border-t border-gray-800"
             style={{
               minHeight: '180px',
               maxHeight: '180px',
               overflow: 'hidden'
             }}>
          {!isFlipped ? (
            // Soru görünümü - Cevabı göster butonu ile birlikte
            <div className="flex flex-col h-full">
              {/* Soru içeriği */}
              <div className="flex-grow flex items-center justify-center p-3 text-center">
                <div id="question-content" className="w-full">
                  <div className="prose prose-invert prose-sm max-w-none line-clamp-4 mb-2">
                    <ReactMarkdown>{flashcard.question}</ReactMarkdown>
                  </div>
                  
                  {/* Soru resmi - varsa */}
                  {flashcard.hasMedia && flashcard.questionImageUrl && (
                    <div className="flex justify-center mb-2">
                      <img 
                        src={flashcard.questionImageUrl} 
                        alt="" 
                        className="rounded object-contain"
                        style={{maxHeight: '60px'}}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
              
              {/* Cevabı göster butonu - İçerik alanının altında sabit */}
              <div className="p-2 border-t border-gray-800 bg-gray-800/80">
                <button 
                  className="w-full py-1.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded transition-colors"
                  onClick={handleFlip}
                >
                  Cevabı Göster
                </button>
              </div>
            </div>
          ) : (
            // Cevap görünümü - Butonlarla birlikte
            <div className="flex flex-col h-full">
              {/* Soru & Cevap içeriği */}
              <div className="flex-grow p-2 overflow-hidden">
                <div ref={cardRef} className="h-full flex flex-col">
                  {/* Soru özeti - mini */}
                  <div className="flex-shrink-0 text-[10px] text-gray-400 line-clamp-1 mb-1">
                    <span className="font-medium">Soru:</span> {flashcard.question}
                  </div>
                  
                  {/* Ayırıcı çizgi */}
                  <div className="h-px bg-gray-700 w-full mb-1"></div>
                  
                  {/* Cevap metni */}
                  <div className="flex-grow overflow-hidden">
                    <div className="text-[11px] text-gray-400 font-medium mb-0.5">Cevap:</div>
                    <div className="text-sm text-center line-clamp-3">{flashcard.answer}</div>
                    
                    {/* Cevap resmi - varsa */}
                    {flashcard.hasMedia && flashcard.answerImageUrl && (
                      <div className="mt-1 flex justify-center">
                        <img 
                          src={flashcard.answerImageUrl} 
                          alt="" 
                          className="rounded object-contain"
                          style={{maxHeight: '40px'}}
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Zorluk butonları - İçerik alanının altında sabit */}
              <div className="grid grid-cols-3 text-center border-t border-gray-800 bg-gray-800/80">
                <button 
                  disabled={isReviewing}
                  onClick={() => handleReview("hard")}
                  className="py-1.5 bg-red-700 hover:bg-red-600 text-white transition-colors disabled:opacity-50"
                >
                  <div className="text-xs font-semibold">ZOR</div>
                </button>
                <button 
                  disabled={isReviewing}
                  onClick={() => handleReview("medium")}
                  className="py-1.5 bg-yellow-600 hover:bg-yellow-500 text-white transition-colors disabled:opacity-50"
                >
                  <div className="text-xs font-semibold">ORTA</div>
                </button>
                <button 
                  disabled={isReviewing}
                  onClick={() => handleReview("easy")}
                  className="py-1.5 bg-green-700 hover:bg-green-600 text-white transition-colors disabled:opacity-50"
                >
                  <div className="text-xs font-semibold">KOLAY</div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* İlerleme çubuğu */}
        <div className="h-1 bg-blue-500"></div>
      </div>
    </div>
  );
}