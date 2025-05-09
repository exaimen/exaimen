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

  // Kaydırma çubuklarını tamamen kaldıran ve içerik pozisyonunu optimize eden useEffect
  useEffect(() => {
    // Kaydırma çubuğunu tamamen kaldırma
    const enforceNoScrollbars = () => {
      // Tüm stilleri doğrudan kontrol et ve kaydırma çubuklarını kaldır
      document.body.style.overflow = 'hidden';
      
      // Oturum modunda tüm elementler için kaydırma çubuklarını kapat
      if (sessionMode) {
        const elements = document.querySelectorAll('*');
        elements.forEach(el => {
          if(el instanceof HTMLElement) {
            // Tüm kaydırma çubuklarını kaldır
            el.style.overflow = 'hidden';
            el.style.overflowX = 'hidden';
            el.style.overflowY = 'hidden';
            
            // Resim gösterme alanlarında resimlerin tam görünmesini sağla
            if (el.classList.contains('flex') && el.classList.contains('justify-center')) {
              el.style.height = 'auto';
              el.style.maxHeight = '200px';
            }
          }
        });
      }
      
      // Resimleri optimize et - boyut daha da artırıldı
      const images = document.querySelectorAll('img');
      images.forEach(img => {
        img.style.maxHeight = '300px'; // Çok daha büyük göster
        img.style.maxWidth = '100%';
        img.style.objectFit = 'contain';
        img.style.margin = '0 auto'; // Merkezleme
        img.style.width = 'auto'; // Tam genişlik
        // Resmin görünürlüğünü iyileştirmek için ek stiller
        img.style.display = 'block';
      });
      
      // Soru ve cevapları optimize et
      const questionEl = document.querySelector('.text-xl.font-medium');
      if (questionEl && questionEl instanceof HTMLElement) {
        questionEl.style.fontSize = '1.5rem';
        questionEl.style.lineHeight = '1.75rem';
        questionEl.style.fontWeight = '500';
      }
      
      // Butonları optimize et - özellikle cevabı göster butonunu göze çarpan şekilde ayarla
      const showAnswerBtn = document.querySelector('button.bg-blue-600');
      if (showAnswerBtn && showAnswerBtn instanceof HTMLElement) {
        showAnswerBtn.style.fontSize = '1.125rem';
        showAnswerBtn.style.padding = '0.75rem 1rem';
        showAnswerBtn.style.fontWeight = '600';
      }
      
      // Zorluk butonları için daha belirgin renkler
      const difficultyBtns = document.querySelectorAll('.grid.grid-cols-3 button');
      difficultyBtns.forEach(btn => {
        if (btn instanceof HTMLElement) {
          btn.style.fontWeight = '600';
          btn.style.fontSize = '1rem';
        }
      });
    };
    
    // İlk yüklemede ve kart değişimlerinde çalıştır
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
      
      // Normale döndür
      document.body.style.overflow = '';
    };
  }, [isFlipped, sessionMode]); // Kart çevrildiğinde ve oturum modu değiştiğinde çalıştır

return (
    <div className="w-full h-screen bg-black text-white flex flex-col justify-between">
      {/* TÜM İÇERİK SİYAH ARKA PLANDA */}
      <div className="flex-grow flex flex-col">
        {/* İçerik alanı - Soru/Cevap */}
        <div className="flex-grow flex flex-col relative px-4 pt-6">
          {!isFlipped ? (
            // Soru görünümü
            <div className="flex-grow flex flex-col justify-start items-center pt-2">
              {/* Üst kısımda başlık - Siyah arka planda */}
              <div className="w-full max-w-lg mb-2">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="text-sm font-medium text-white">SM2 Tekrar Çalışması</h3>
                  <span className="bg-green-600 text-white text-xs px-2 py-0.5 rounded">Oturum Modu</span>
                </div>
                <div className="flex items-center text-xs mb-1 text-gray-400">
                  <span>Kart 7/7</span>
                  <span className="mx-1.5">•</span>
                  <span>İblis</span>
                </div>
              </div>
              
              {/* SM2 Bilgisi - Küçük yazı - DAHA YUKARI TAŞINDI */}
              <div className="text-[10px] text-gray-500 mb-2 w-full max-w-lg">
                <div className="mb-0.5">SM2 Spaced Repetition</div>
                <div className="flex items-center">
                  <div className="text-blue-400 mr-1">•</div>
                  <div>Kolay → İlk seferde doğru → Tamamlandı</div>
                </div>
                <div className="flex items-center">
                  <div className="text-yellow-400 mr-1">•</div>
                  <div>Orta → 1-2 kez yanlış → Kısa sürede tekrar</div>
                </div>
                <div className="flex items-center">
                  <div className="text-red-400 mr-1">•</div>
                  <div>3 kez üst üste zor/orta → Kolay demek yetmez, doğrulama gerekir</div>
                </div>
              </div>
              
              {/* Kart Bilgileri - Küçük kutular */}
              <div className="flex justify-between mb-4 w-full max-w-lg">
                <div className="bg-gray-800 text-xs text-center px-3 py-1 rounded-sm">
                  <div className="text-gray-400 text-[10px]">Toplam Kart</div>
                  <div className="font-medium">7</div>
                </div>
                <div className="bg-gray-800 text-xs text-center px-3 py-1 rounded-sm">
                  <div className="text-gray-400 text-[10px]">Çalışılan</div>
                  <div className="font-medium">6</div>
                </div>
                <div className="bg-gray-800 text-xs text-center px-3 py-1 rounded-sm">
                  <div className="text-gray-400 text-[10px]">Kalan</div>
                  <div className="font-medium">2</div>
                </div>
              </div>
              
              {/* Soru içeriği - DAHA YUKARIDA KONUMLANDIRMA */}
              <div className="w-full max-w-lg text-center mt-2 flex-grow flex flex-col justify-center">
                <div className="text-xl font-medium mb-4">
                  {flashcard.question || "Soru içeriği"}
                </div>
                
                {/* Soru resmi - varsa, çok daha büyük gösterme */}
                {flashcard.hasMedia && flashcard.questionImageUrl && (
                  <div className="flex justify-center my-4">
                    <img 
                      src={flashcard.questionImageUrl} 
                      alt="" 
                      className="max-h-[300px] object-contain w-full" 
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            // Cevap görünümü
            <div className="flex-grow flex flex-col justify-start items-center pt-2">
              {/* Üst kısımda başlık - Siyah arka planda */}
              <div className="w-full max-w-lg mb-2">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="text-sm font-medium text-white">SM2 Tekrar Çalışması</h3>
                  <span className="bg-green-600 text-white text-xs px-2 py-0.5 rounded">Oturum Modu</span>
                </div>
                <div className="flex items-center text-xs mb-1 text-gray-400">
                  <span>Kart 7/7</span>
                  <span className="mx-1.5">•</span>
                  <span>İblis</span>
                </div>
              </div>
              
              {/* SM2 Bilgisi - Küçük yazı - DAHA YUKARI TAŞINDI */}
              <div className="text-[10px] text-gray-500 mb-2 w-full max-w-lg">
                <div className="mb-0.5">SM2 Spaced Repetition</div>
                <div className="flex items-center">
                  <div className="text-blue-400 mr-1">•</div>
                  <div>Kolay → İlk seferde doğru → Tamamlandı</div>
                </div>
                <div className="flex items-center">
                  <div className="text-yellow-400 mr-1">•</div>
                  <div>Orta → 1-2 kez yanlış → Kısa sürede tekrar</div>
                </div>
                <div className="flex items-center">
                  <div className="text-red-400 mr-1">•</div>
                  <div>3 kez üst üste zor/orta → Kolay demek yetmez, doğrulama gerekir</div>
                </div>
              </div>
              
              {/* Kart Bilgileri - Küçük kutular */}
              <div className="flex justify-between mb-4 w-full max-w-lg">
                <div className="bg-gray-800 text-xs text-center px-3 py-1 rounded-sm">
                  <div className="text-gray-400 text-[10px]">Toplam Kart</div>
                  <div className="font-medium">7</div>
                </div>
                <div className="bg-gray-800 text-xs text-center px-3 py-1 rounded-sm">
                  <div className="text-gray-400 text-[10px]">Çalışılan</div>
                  <div className="font-medium">6</div>
                </div>
                <div className="bg-gray-800 text-xs text-center px-3 py-1 rounded-sm">
                  <div className="text-gray-400 text-[10px]">Kalan</div>
                  <div className="font-medium">2</div>
                </div>
              </div>
              
              {/* Soru/Cevap içeriği - Merkezi olacak şekilde düzenleme */}
              <div ref={cardRef} className="w-full max-w-lg mt-2 flex-grow flex flex-col justify-center">
                <div className="text-center">
                  {/* Soru özeti */}
                  <div className="text-sm text-gray-500 mb-2">
                    {flashcard.question || "Soru içeriği"}
                  </div>
                  
                  {/* Ayırıcı çizgi */}
                  <div className="h-px bg-gray-800 w-full mb-3"></div>
                  
                  {/* Cevap - Daha büyük */}
                  <div className="text-xl font-medium mb-4">
                    {flashcard.answer || "Cevap içeriği"}
                  </div>
                  
                  {/* Cevap resmi - varsa, çok daha büyük gösterme */}
                  {flashcard.hasMedia && flashcard.answerImageUrl && (
                    <div className="flex justify-center my-4">
                      <img 
                        src={flashcard.answerImageUrl} 
                        alt="" 
                        className="max-h-[300px] object-contain w-full"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Alt kısım - Butonlar */}
        <div className="mt-auto">
          {!isFlipped ? (
            // Cevabı göster butonu
            <div className="p-4">
              <button 
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded transition-colors"
                onClick={handleFlip}
              >
                Cevabı Göster
              </button>
            </div>
          ) : (
            // Zorluk butonları
            <div className="grid grid-cols-3 border-t border-gray-800">
              <button 
                disabled={isReviewing}
                onClick={() => handleReview("hard")}
                className="py-4 bg-red-700 hover:bg-red-600 text-white transition-colors disabled:opacity-50"
              >
                <div className="text-sm font-medium">ZOR</div>
              </button>
              <button 
                disabled={isReviewing}
                onClick={() => handleReview("medium")}
                className="py-4 bg-yellow-600 hover:bg-yellow-500 text-white transition-colors disabled:opacity-50 border-x border-gray-800"
              >
                <div className="text-sm font-medium">ORTA</div>
              </button>
              <button 
                disabled={isReviewing}
                onClick={() => handleReview("easy")}
                className="py-4 bg-green-700 hover:bg-green-600 text-white transition-colors disabled:opacity-50"
              >
                <div className="text-sm font-medium">KOLAY</div>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}