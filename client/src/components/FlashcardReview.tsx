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
    <div className="w-full max-w-full h-[100vh] flex flex-col bg-black text-white" style={{
      overflow: 'hidden',
    }}>
      {/* ANKİ TARZINDA TÜM EKRANI KAPLAYAN SİYAH ARKA PLAN */}
      <div className="flex-grow flex flex-col">
        {/* ÜST BAŞLIK - ANKİ TARZINDA */}
        <div className="border-b border-gray-800 px-4 py-2 flex justify-center relative">
          <h3 className="text-base font-medium text-white">Fırında Bişirmak</h3>
          
          {/* SOL ÜST KÖŞE - KART BİLGİSİ */}
          <div className="absolute left-2 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
            <span className="text-xs text-gray-400">SM2 Tekrar Çalışması</span>
          </div>
          
          {/* SAĞ ÜST KÖŞEDE ARAÇLAR */}
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
            <button className="text-gray-400 hover:text-white">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
          </div>
        </div>
        
        {/* ANA İÇERİK - ANKİ TARZINDA MAXIMIZED ALAN */}
        <div className="flex-grow flex flex-col relative">
          {!isFlipped ? (
            // SORU - ANKİ TARZINDA
            <div className="w-full h-full flex flex-col justify-between">
              <div className="flex-grow flex items-center justify-center text-center">
                <div className="w-full px-4 md:px-8">
                  <h2 className="text-xl md:text-2xl font-medium mb-4">
                    {flashcard.question || "Bake"}
                  </h2>
                  
                  {/* SORU RESMİ (VARSA) */}
                  {flashcard.hasMedia && flashcard.questionImageUrl && (
                    <div className="mt-4 mb-4 flex justify-center">
                      <img 
                        src={flashcard.questionImageUrl} 
                        alt="" 
                        className="max-w-full max-h-[calc(100vh-300px)]"
                        style={{objectFit: 'contain'}}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
              
              {/* ALT BİLGİ - ANKİ TARZINDA KÜÇÜK YAZILI */}
              <div className="absolute bottom-20 left-4 text-[9px] text-gray-500">
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <div>Toplam: 5</div>
                    <div>Çalışılan: 0</div>
                    <div>Kalan: 5</div>
                  </div>
                  <div>
                    <div className="text-green-400">• Kolay → Tamamlandı</div>
                    <div className="text-yellow-400">• Orta → Kısa sürede tekrar</div>
                    <div className="text-red-400">• Zor → Doğrulama gerekir</div>
                  </div>
                </div>
              </div>
              
              {/* ALT BUTON - ANKIDROID TARZINDA MAVİ BUTON */}
              <div className="py-3 px-4">
                <button 
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-base font-medium rounded-md transition-colors"
                  onClick={handleFlip}
                >
                  Cevabı Göster
                </button>
              </div>
            </div>
          ) : (
            // CEVAP - ANKİ TARZINDA
            <div className="w-full h-full flex flex-col justify-between">
              <div className="w-full h-full flex flex-col px-4 pt-4">
                <div ref={cardRef} className="flex flex-col flex-grow">
                  {/* SORU TEK SATIR - CEVAP ÜZERİNDE */}
                  <div className="text-sm text-gray-400 border-b border-gray-800 pb-2 mb-3">
                    {flashcard.question || "Bake"}
                  </div>
                  
                  {/* CEVAP METNİ - ANA KISIM */}
                  <div className="flex-grow flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-xl mb-3">{flashcard.answer || "Fırında Bişirmak"}</div>
                      
                      {/* CEVAP RESMİ (VARSA) */}
                      {flashcard.hasMedia && flashcard.answerImageUrl && (
                        <div className="mt-4 mb-4 flex justify-center">
                          <img 
                            src={flashcard.answerImageUrl} 
                            alt="" 
                            className="max-w-full max-h-[calc(100vh-300px)]"
                            style={{objectFit: 'contain'}} 
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* ALT BUTONLAR - ANKİ TARZINDA */}
              <div className="grid grid-cols-2 border-t border-gray-800 bg-black">
                <button 
                  disabled={isReviewing}
                  onClick={() => handleReview("hard")}
                  className="py-4 border-r border-gray-800 text-cyan-400 hover:bg-gray-900 transition-colors"
                >
                  <div className="flex flex-col items-center">
                    <div className="text-sm font-medium uppercase">TEKRAR</div>
                    <div className="text-xs text-gray-500">&lt;10 dk</div>
                  </div>
                </button>
                <button 
                  disabled={isReviewing}
                  onClick={() => handleReview("easy")}
                  className="py-4 text-cyan-400 hover:bg-gray-900 transition-colors"
                >
                  <div className="flex flex-col items-center">
                    <div className="text-sm font-medium uppercase">İYİ</div>
                    <div className="text-xs text-gray-500">1 gün</div>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}