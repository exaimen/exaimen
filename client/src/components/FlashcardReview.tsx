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

  // Kaydırma çubuklarını tamamen kaldıran ve görsel içeriği her cihazda optimize eden useEffect
  useEffect(() => {
    // Kaydırma çubuklarını kaldırma ve görsel optimizasyonu
    const optimizeVisuals = () => {
      // Önce body için kaydırma çubuklarını kaldır ve tam ekran sağla
      document.body.style.overflow = 'hidden';
      document.body.style.height = '100vh';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      document.body.style.left = '0';
      document.body.style.top = '0';
      
      // Tüm sayfanın kaydırma çubuklarını kaldırmak için kök elementi düzenle
      const htmlElement = document.documentElement;
      htmlElement.style.overflow = 'hidden';
      htmlElement.style.position = 'fixed';
      htmlElement.style.width = '100%';
      htmlElement.style.height = '100%';
      
      // Oturum modunda tüm elementler için kaydırma çubuklarını kapat
      if (sessionMode) {
        // Ana kapsayıcılar için kaydırma çubuklarını kaldır
        const mainContainers = document.querySelectorAll('.flex-grow, .flex-col, .h-screen, .w-full');
        mainContainers.forEach(el => {
          if(el instanceof HTMLElement) {
            el.style.overflow = 'hidden';
            el.style.overflowX = 'hidden';
            el.style.overflowY = 'hidden';
          }
        });
      }
      
      // Resimleri optimize et - tüm cihazlarda doğru görüntülenmesini sağla
      const images = document.querySelectorAll('img');
      images.forEach(img => {
        // Temel görüntüleme ayarları
        img.style.maxHeight = 'calc(40vh - 40px)'; // Cihazın %40'ı kadar yükseklik (boşluk da bırak)
        img.style.maxWidth = 'calc(100% - 40px)'; // Genişlik 100% eksi boşluklar
        img.style.objectFit = 'contain'; // Resmi orantılı şekilde sığdır
        img.style.margin = '0 auto'; // Yatayda merkezle
        img.style.display = 'block'; // Blok olarak görüntüle
        img.style.backgroundColor = 'black'; // Siyah arkaplan
        img.style.borderRadius = '8px'; // Yuvarlatılmış köşeler
        img.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)'; // Belirgin gölge
        
        // Resim yüklendiğinde görünümünü optimize et
        img.onload = function() {
          const container = img.parentElement;
          if (container && container instanceof HTMLElement) {
            // Konteyner yüksekliğini ayarla
            container.style.minHeight = '40vh';
            container.style.display = 'flex';
            container.style.alignItems = 'center';
            container.style.justifyContent = 'center';
          }
          
          // Oranları kontrol et ve boyutu ayarla 
          const aspectRatio = img.naturalWidth / img.naturalHeight;
          
          // Görselimiz yatay mı dikey mi?
          if (aspectRatio > 1.2) {
            // Geniş yatay görsel - genişlik max
            img.style.maxWidth = 'calc(100% - 32px)'; 
            img.style.width = 'auto';
            img.style.height = 'auto';
          } else if (aspectRatio < 0.8) {
            // Uzun dikey görsel - yükseklik max
            img.style.maxHeight = 'calc(40vh - 32px)';
            img.style.width = 'auto';
            img.style.height = 'auto';
          } else {
            // Neredeyse kare görsel  
            img.style.maxWidth = 'min(calc(100% - 32px), calc(40vh - 32px))';
            img.style.maxHeight = 'min(calc(100% - 32px), calc(40vh - 32px))'; 
          }
        };
      });
      
      // Resim konteynerları için optimize et
      const imageContainers = document.querySelectorAll('.flex.flex-col.items-center.justify-center.rounded-lg');
      imageContainers.forEach(container => {
        if (container instanceof HTMLElement) {
          container.style.width = '100%';
          container.style.maxWidth = '100%';
          container.style.minHeight = '40vh';
          container.style.maxHeight = '50vh';
          container.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)';
          container.style.border = '1px solid #333';
          container.style.overflow = 'hidden';
        }
      });
      
      // Resim kapsayıcılarını özel olarak ayarla
      const flexContainers = document.querySelectorAll('.w-full.bg-black.rounded-b-lg');
      flexContainers.forEach(container => {
        if (container instanceof HTMLElement) {
          container.style.height = '40vh';
          container.style.display = 'flex';
          container.style.alignItems = 'center';
          container.style.justifyContent = 'center';
          container.style.overflow = 'hidden';
        }
      });
      
      // Metin başlıkları ve açıklamaları
      const captionBoxes = document.querySelectorAll('.w-full.text-center.bg-black');
      captionBoxes.forEach(box => {
        if (box instanceof HTMLElement) {
          box.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
          box.style.padding = '10px';
          box.style.borderTop = '1px solid #444';
          box.style.fontSize = '0.9rem';
        }
      });
      
      // Soru ve cevap metinlerini optimize et
      const textElements = document.querySelectorAll('.text-xl.font-medium');
      textElements.forEach(el => {
        if (el instanceof HTMLElement) {
          el.style.fontSize = '1.5rem';
          el.style.lineHeight = '1.75rem';
          el.style.fontWeight = '500';
          el.style.wordBreak = 'break-word';
          el.style.maxWidth = '100%';
          el.style.whiteSpace = 'pre-wrap';
        }
      });
      
      // Butonları optimize et
      const showAnswerBtn = document.querySelector('button.bg-blue-600');
      if (showAnswerBtn && showAnswerBtn instanceof HTMLElement) {
        showAnswerBtn.style.fontSize = '1.125rem';
        showAnswerBtn.style.padding = '0.75rem 1rem';
        showAnswerBtn.style.fontWeight = '600';
        showAnswerBtn.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
        showAnswerBtn.style.border = 'none';
      }
      
      // Zorluk butonları için daha belirgin stil
      const difficultyBtns = document.querySelectorAll('.grid.grid-cols-3 button');
      difficultyBtns.forEach(btn => {
        if (btn instanceof HTMLElement) {
          btn.style.fontWeight = '600';
          btn.style.fontSize = '1rem';
          btn.style.border = 'none';
        }
      });
    };
    
    // İlk yüklemede ve kart değişimlerinde çalıştır
    optimizeVisuals();
    
    // Pencere yeniden boyutlandığında da uygula
    window.addEventListener('resize', optimizeVisuals);
    
    // İçerik değiştiğinde de uygula
    const observer = new MutationObserver(optimizeVisuals);
    const config = { attributes: true, childList: true, subtree: true };
    if (cardRef.current) {
      observer.observe(cardRef.current, config);
    }
    
    // Cleanup fonksiyonu
    return () => {
      window.removeEventListener('resize', optimizeVisuals);
      observer.disconnect();
      
      // Normale döndür
      document.body.style.overflow = '';
      document.body.style.height = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.left = '';
      document.body.style.top = '';
      
      // HTML elementini de normale döndür
      const htmlElement = document.documentElement;
      htmlElement.style.overflow = '';
      htmlElement.style.position = '';
      htmlElement.style.width = '';
      htmlElement.style.height = '';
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
                
                {/* Soru resmi - her cihazda tam formatta görünecek şekilde */}
                {flashcard.hasMedia && flashcard.questionImageUrl && (
                  <div className="flex flex-col items-center justify-center rounded-lg overflow-hidden my-4 max-w-full">
                    {/* Resim başlığı */}
                    <div className="w-full bg-black bg-opacity-80 text-white py-2 px-3 text-center text-sm rounded-t-lg">
                      Soru Görseli
                    </div>
                    
                    {/* Resim kapsayıcı - sabit boyut ve responsive davranış */}
                    <div className="w-full bg-black rounded-b-lg border border-gray-700 flex items-center justify-center">
                      <div className="relative w-full h-[40vh] flex items-center justify-center p-4">
                        <img 
                          src={flashcard.questionImageUrl} 
                          alt="Soru görseli" 
                          className="max-w-full max-h-full object-contain"
                          style={{
                            width: 'auto',
                            height: 'auto',
                            maxWidth: '100%',
                            maxHeight: '100%',
                          }}
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                    
                    {/* Soru metni tekrarı */}
                    <div className="w-full text-center bg-black bg-opacity-90 p-2 rounded-b-lg border-t border-gray-700">
                      <p className="text-white font-medium text-sm">{flashcard.question}</p>
                    </div>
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
                  
                  {/* Cevap resmi - her cihazda tam formatta görünecek şekilde */}
                  {flashcard.hasMedia && flashcard.answerImageUrl && (
                    <div className="flex flex-col items-center justify-center rounded-lg overflow-hidden my-4 max-w-full">
                      {/* Resim başlığı */}
                      <div className="w-full bg-black bg-opacity-80 text-white py-2 px-3 text-center text-sm rounded-t-lg">
                        Cevap Görseli
                      </div>
                      
                      {/* Resim kapsayıcı - sabit boyut ve responsive davranış */}
                      <div className="w-full bg-black rounded-b-lg border border-gray-700 flex items-center justify-center">
                        <div className="relative w-full h-[40vh] flex items-center justify-center p-4">
                          <img 
                            src={flashcard.answerImageUrl} 
                            alt="Cevap görseli" 
                            className="max-w-full max-h-full object-contain"
                            style={{
                              width: 'auto',
                              height: 'auto',
                              maxWidth: '100%',
                              maxHeight: '100%',
                            }}
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      </div>
                      
                      {/* Cevap metni tekrarı */}
                      <div className="w-full text-center bg-black bg-opacity-90 p-2 rounded-b-lg border-t border-gray-700">
                        <p className="text-white font-medium text-sm">{flashcard.answer}</p>
                      </div>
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