import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Flashcard } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useWebSocket } from "@/context/WebSocketContext";
import { useTheme } from "@/context/ThemeContext";
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { X, ChevronDown } from "lucide-react";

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
  onClose?: () => void;
}

export default function FlashcardReviewOld({ 
  flashcard, 
  onNextCard, 
  sessionMode = false,
  onDifficultySelect,
  difficultyHistory = {},
  onClose
}: FlashcardReviewProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [showAlgorithm, setShowAlgorithm] = useState(false);
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);
  const { toast } = useToast();
  const { forceRefresh } = useWebSocket();
  const { theme } = useTheme();
  
  console.log(`🎯 FlashcardReviewOld component rendered for card: ${flashcard.id}, sessionMode: ${sessionMode}`);
  console.log(`🎯 currentIndex: ${flashcard.currentIndex}, totalCards: ${flashcard.totalCards}`);
  console.log(`🎯 onNextCard prop:`, onNextCard);
  console.log(`🎯 onNextCard type:`, typeof onNextCard);
  
  // Zorluk istatistiklerini almaya gerek yok - artık yerel state'ten hesaplanıyor
  const { refetch: refetchStats } = useQuery<{easy: number, medium: number, hard: number}>({
    queryKey: ["/api/stats/difficulty"],
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    enabled: !sessionMode, // Oturum modunda API'yi çağırmaya gerek yok
    retry: 3, // Hata durumunda 3 kez yeniden dene
    retryDelay: 1000, // Hatalar arasında 1 saniye bekle
  });

  const handleFlip = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    // Debounce kontrolü - 500ms içinde çoklu tıklama engelle
    if (debounceTimer) {
      console.log(`⚠️ Debounce aktif - çoklu tıklama engellendi`);
      return;
    }
    
    if (isFlipped) {
      console.log(`⚠️ handleFlip çağrıldı ama kart zaten çevrilmiş - işlem iptal`);
      return; // Zaten çevrilmişse tekrar çevirme
    }
    
    console.log(`🔄 handleFlip çağrıldı - kart çevriliyor...`);
    console.log(`🔄 Flip öncesi durumu: isFlipped=${isFlipped}, isReviewing=${isReviewing}`);
    
    // Debounce timer başlat
    const timer = setTimeout(() => {
      setDebounceTimer(null);
    }, 500);
    setDebounceTimer(timer);
    
    setIsFlipped(true);
    console.log(`✅ setIsFlipped(true) çağrıldı`);
  };

  const handleReview = async (difficulty: Difficulty) => {
    console.log(`🔥🔥🔥 HANDLEREVIEW ÇAĞRILDI!!! - Kart: ${flashcard.id}, Zorluk: ${difficulty}`);
    setIsReviewing(true);
    console.log(`🔥 FlashcardReviewOld handleReview çağrıldı - Kart: ${flashcard.id}, Zorluk: ${difficulty}`);
    console.log(`🔥 onNextCard fonksiyonu var mı:`, !!onNextCard);
    
    // ZOR KART İSE LOCALSTORAGE'A KAYDET - EN BAŞTA YAP
    if (sessionMode && difficulty === 'hard') {
      console.log(`🔥 ZOR KART - localStorage'a kaydediliyor: ${flashcard.id}`);
      
      const existingData = localStorage.getItem('sessionReviewCards');
      let sessionReviews = existingData ? JSON.parse(existingData) : [];
      
      if (!sessionReviews.find((c: any) => c.id === flashcard.id)) {
        sessionReviews.push(flashcard);
        localStorage.setItem('sessionReviewCards', JSON.stringify(sessionReviews));
        console.log(`✅ Zor kart ${flashcard.id} localStorage'a kaydedildi! Toplam: ${sessionReviews.length}`);
      } else {
        console.log(`⚠️ Kart ${flashcard.id} zaten localStorage'da var`);
      }
    }
    
    try {
      // onDifficultySelect çağır
      if (onDifficultySelect) {
        console.log(`🔥🔥🔥 onDifficultySelect ÇAĞRILIYOR!!!`);
        onDifficultySelect(flashcard.id, difficulty);
      }
      
      // ZOR/ORTA KART İSE LOCALSTORAGE'A KAYDET
      if (sessionMode && (difficulty === 'hard' || difficulty === 'medium')) {
        console.log(`🔥 ${difficulty.toUpperCase()} KART - localStorage'a kaydediliyor: ${flashcard.id}`);
        
        // Mevcut listeyi al
        const existingData = localStorage.getItem('sessionReviewCards');
        let sessionReviews = existingData ? JSON.parse(existingData) : [];
        
        // Kart zaten listede var mı?
        if (!sessionReviews.find((c: any) => c.id === flashcard.id)) {
          sessionReviews.push(flashcard);
          localStorage.setItem('sessionReviewCards', JSON.stringify(sessionReviews));
          console.log(`✅ ${difficulty.toUpperCase()} kart ${flashcard.id} localStorage'a kaydedildi! Toplam: ${sessionReviews.length}`);
        } else {
          console.log(`⚠️ Kart ${flashcard.id} zaten localStorage'da var`);
        }
      }
      
      // SON KART KONTROLÜ 
      console.log(`🔍 currentIndex tipi: ${typeof flashcard.currentIndex}, değeri: ${flashcard.currentIndex}`);
      console.log(`🔍 totalCards tipi: ${typeof flashcard.totalCards}, değeri: ${flashcard.totalCards}`);
      
      if (flashcard.currentIndex !== undefined && flashcard.totalCards !== undefined) {
        const isLastCard = flashcard.currentIndex >= flashcard.totalCards - 1;
        console.log(`🔍 SON KART KONTROLÜ: ${flashcard.currentIndex + 1}/${flashcard.totalCards}, Son kart: ${isLastCard}`);
        
        if (isLastCard && sessionMode) {
          console.log(`🎯 SON KART BULUNDU - ZOR KARTLARI KONTROL ET`);
          
          // Oturum bitiş event'ini gönder ama return etme
          console.log(`✅ SON KART TAMAMLANDI - OTURUM KONTROL EDİLECEK`);
          window.dispatchEvent(new CustomEvent('checkSessionEnd'));
        }
      } else {
        console.log(`❌ currentIndex veya totalCards undefined - son kart kontrolü yapılamıyor`);
      }
      
      // ZOR/ORTA KARTLAR SESSION SONUNDA TEKRAR GELMELİ
      if (sessionMode && (difficulty === 'hard' || difficulty === 'medium')) {
        console.log(`🎯 ZOR KART SEÇİLDİ - OTURUM SONUNDA TEKRAR GELECEKTİ: ${flashcard.id}`);
      }
      
      // Arka planda API'ye gönder - kullanıcı beklemez
      apiRequest("POST", `/api/flashcards/${flashcard.id}/review`, { 
        difficulty,
        sessionMode 
      }).then((response) => {
        // Session mode'da zor/orta kartları global state'e ekle
        if (sessionMode && (difficulty === 'hard' || difficulty === 'medium')) {
          // Global state'e session review kartı ekle
          const sessionReviewEvent = new CustomEvent('addSessionReviewCard', {
            detail: { cardId: flashcard.id, card: flashcard, difficulty }
          });
          window.dispatchEvent(sessionReviewEvent);
          console.log(`✅ Session review kartı global event ile eklendi: ${flashcard.id} (${difficulty})`);
        }
        
        // Başarılı olduğunda arka planda refresh yap
        queryClient.invalidateQueries({ queryKey: ["/api/flashcards"] });
        queryClient.invalidateQueries({ queryKey: ["/api/stats/difficulty"] });
        refetchStats();
        forceRefresh();
      }).catch((err) => {
        console.error("Review error:", err);
        // Hata durumunda bildirim göster ama geçişi durdurma
        toast({
          title: "Bağlantı Hatası",
          description: "Değerlendirme kaydedilemedi, tekrar denenecek.",
          variant: "destructive",
        });
      });
      
      // API işlemi tamamlandıktan sonra SADECE sonraki karta geç - flip durumunu değiştirme
      setTimeout(() => {
        setIsReviewing(false);
        
        console.log(`🚀 onNextCard var mı:`, !!onNextCard);
        console.log(`🚀 onNextCard tipi:`, typeof onNextCard);
        
        if (typeof onNextCard === 'function') {
          console.log(`🚀 onNextCard çağrılıyor - kart ilerletiliyor...`);
          try {
            onNextCard();
            console.log(`✅ onNextCard başarıyla çağrıldı`);
          } catch (error) {
            console.error(`❌ onNextCard çağrılırken hata:`, error);
          }
        } else {
          console.log(`⚠️ onNextCard fonksiyonu function değil - event ile çöz`);
          window.dispatchEvent(new CustomEvent('nextCard'));
        }
      }, 300); // Kısa gecikme ile kullanıcı deneyimini iyileştir
      
    } catch (err) {
      console.error("Review error:", err);
      // Kritik hata durumunda bile kullanıcı deneyimini bozma
    }
  };

  return (
    <div className={`fixed inset-0 flex flex-col z-50 ${theme === 'dark' ? 'bg-black' : 'bg-white'} p-0`}>
      <div className="relative w-full h-full mx-auto">
        {/* Kapatma butonu */}
        {onClose && (
          <button 
            onClick={onClose} 
            className="absolute right-0 top-0 p-2 text-white"
            aria-label="Kapat"
          >
            <X size={24} />
          </button>
        )}
        
        {/* Kart bilgileri - Header kısmı */}
        <div className="px-3 sm:px-4 pt-3 sm:pt-4 pb-2 bg-gradient-to-b from-black/70 to-transparent absolute top-0 left-0 right-0 z-10">
          {/* Üst sıra: No, Zorluk, Kart Sayısı - tam genişlik */}
          <div className="flex gap-2 items-center w-full mb-2">
            <div className="bg-[#1e293b] text-center px-3 py-1 rounded-sm text-xs flex-1">
              <span className="text-gray-400">No: </span>
              <span className="text-white">{(flashcard.currentIndex !== undefined ? flashcard.currentIndex + 1 : 1)}/{flashcard.totalCards || 1}</span>
            </div>
            
            <div className="bg-[#1e293b] text-center px-3 py-1 rounded-sm text-xs flex-1">
              <span className="text-gray-400">Zorluk: </span>
              {flashcard.difficulty === 'hard' && (<span className="text-red-400">Zor</span>)}
              {flashcard.difficulty === 'medium' && (<span className="text-yellow-400">Orta</span>)}
              {flashcard.difficulty === 'easy' && (<span className="text-green-400">Kolay</span>)}
              {flashcard.difficulty === 'new' && (<span className="text-blue-400">Yeni</span>)}
            </div>
            
            <div className="bg-[#1e293b] text-center px-3 py-1 rounded-sm text-xs flex-1">
              <span className="text-gray-400">Tekrar: </span>
              <span className="text-white">{flashcard.reviewCount || 0}</span>
            </div>
          </div>
          
          {/* Alt sıra: Tamamlanan bilgisi */}
          <div className="flex justify-between items-center w-full">
            <div className="bg-black/40 text-white px-3 py-1 rounded-lg backdrop-blur-sm text-xs flex items-center space-x-3">
              <div>
                <span className="text-green-400">Tamamlanan:</span> {(flashcard.currentIndex || 0)}
              </div>
              <div className="text-gray-300">|</div>
              <div>
                <span className="text-yellow-400">Kalan:</span> {Math.max(0, (flashcard.totalCards || 1) - (flashcard.currentIndex || 0))}
              </div>
              <div className="text-gray-300">|</div>
              <div>
                <span className="text-blue-400">Toplam:</span> {flashcard.totalCards || 1}
              </div>
            </div>
            
            <button
              onClick={() => setShowAlgorithm(!showAlgorithm)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-0.5 rounded text-xs transition-colors flex-shrink-0"
            >
              SM2 Algoritması
            </button>
          </div>
        </div>
        
        {/* SM2 algoritması açıklaması - Tıklandığında gösterilir */}
        {showAlgorithm && (
          <div className="absolute top-28 right-4 bg-black/80 text-white p-3 rounded-lg backdrop-blur-md text-xs z-20 max-w-xs shadow-lg">
            <h3 className="font-semibold mb-1">SM2 Spaced Repetition</h3>
            <ul className="list-disc ml-4 space-y-1">
              <li><span className="text-green-400">Kolay</span> → İlk seferde doğru → Tamamlandı</li>
              <li><span className="text-yellow-400">Orta</span> → 1-2 kez yanlış → Kısa sürede tekrar</li>
              <li><span className="text-red-400">Zor</span> → Birkaç kez yanlış → Daha sık tekrar</li>
              <li>3 kez üst üste zor/orta → Kolay demek yetmez, doğrulama gerekir</li>
            </ul>
            <div 
              onClick={() => setShowAlgorithm(false)}
              className="absolute top-1 right-1 p-1 cursor-pointer hover:bg-gray-700 rounded-full"
            >
              <X className="h-3 w-3" />
            </div>
          </div>
        )}
        
        {!isFlipped ? (
          <>
            {/* Soru içeriği - tam ekran için optimize edilmiş */}
            <div className="flex flex-col items-center justify-between h-full min-h-[calc(100vh-250px)] p-0 relative">
              {/* Soru içeriği - ortada konumlandırıldı */}
              <div className="flex-grow flex items-center justify-center w-full py-4">
                {/* Soru resmi - sınırlı boyutta (30vh) */}
                {flashcard.questionImageUrl ? (
                  <div className="flex items-center justify-center w-full"> 
                    <LazyLoadImage
                      className="rounded-md object-contain max-h-[30vh] max-w-[90%]"
                      effect="blur"
                      src={flashcard.questionImageUrl}
                      alt="Soru resmi"
                      onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                        toast({
                          title: "Resim Yüklenemedi",
                          description: "Görseli yüklerken bir hata oluştu.",
                          variant: "destructive",
                        });
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex items-center justify-center w-full py-10">
                    <h3 className={`${theme === 'dark' ? 'text-white' : 'text-black'} text-4xl md:text-5xl px-6 text-center`}>
                      {flashcard.question || "Soru içeriği"}
                    </h3>
                  </div>
                )}
              </div>
              
              {/* Cevabı göster butonu - alt kısımda sabitlenmiş */}
              <div className="w-full flex justify-center py-6 bg-gradient-to-t from-black to-transparent">
                <Button 
                  onClick={handleFlip}
                  disabled={isFlipped}
                  variant="outline" 
                  className="w-full max-w-md mx-4 bg-gray-700 hover:bg-gray-600 py-4 text-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cevabı Göster
                </Button>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Cevap içeriği - tam ekran için optimize edilmiş */}
            <div className="flex flex-col items-center justify-between h-full min-h-[calc(100vh-250px)] p-0 relative">
              {/* Cevap içeriği - ortada konumlandırıldı */}
              <div className="flex-grow flex items-center justify-center w-full py-4">
                {/* Cevap resmi - sınırlı boyutta (40vh) */}
                {flashcard.answerImageUrl ? (
                  <div className="flex items-center justify-center w-full"> 
                    <LazyLoadImage
                      className="rounded-md object-contain max-h-[40vh] max-w-[90%]"
                      effect="blur"
                      src={flashcard.answerImageUrl}
                      alt="Cevap resmi"
                      onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                        toast({
                          title: "Resim Yüklenemedi",
                          description: "Görseli yüklerken bir hata oluştu.",
                          variant: "destructive",
                        });
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center w-full max-w-3xl mx-auto py-8 px-4">
                    {/* Metin kartları için soru gösterimi */}
                    <div className="px-6 py-4 bg-gray-800 rounded-md mb-6 w-full">
                      <div 
                        className="text-white text-center" 
                        style={{
                          fontSize: '18px',
                          fontWeight: '500',
                          lineHeight: '1.5',
                          padding: '5px'
                        }}
                      >
                        {flashcard.question}
                      </div>
                    </div>
                    
                    {/* Cevap gösterimi - büyük ve belirgin */}
                    <div 
                      className="text-white text-left p-1 mb-8"
                      style={{ 
                        fontSize: '18px', /* Daha da büyük font boyutu */
                        lineHeight: '1.4',
                        maxHeight: '200px',
                        overflow: 'auto',
                        border: '1px solid #444',
                        backgroundColor: 'rgba(0,0,0,0.4)',
                        borderRadius: '4px',
                        padding: '10px',
                        fontWeight: '400'
                      }}
                    >
                      {flashcard.answer || "Cevap içeriği"}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Zorluk değerlendirme düğmeleri - alt kısımda sabitlenmiş */}
              <div className="w-full flex justify-center pb-6 pt-4 bg-gradient-to-t from-black to-transparent">
                <div className="flex space-x-4 md:space-x-8 max-w-md w-full mx-4 justify-between">
                  <Button
                    onClick={() => handleReview("hard")}
                    disabled={isReviewing}
                    className="bg-red-600 hover:bg-red-700 text-white flex-1 py-4 text-lg shadow-lg"
                  >
                    Zor
                  </Button>
                  <Button
                    onClick={() => handleReview("medium")}
                    disabled={isReviewing}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white flex-1 py-4 text-lg shadow-lg"
                  >
                    Orta
                  </Button>
                  <Button
                    onClick={() => handleReview("easy")}
                    disabled={isReviewing}
                    className="bg-green-600 hover:bg-green-700 text-white flex-1 py-4 text-lg shadow-lg"
                  >
                    Kolay
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}