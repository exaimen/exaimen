import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Flashcard } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { useWebSocket } from "@/context/WebSocketContext";
import { useTheme } from "@/context/ThemeContext";
import ReactMarkdown from 'react-markdown';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';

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
  sessionStartTime?: number | null;
  onTimedRepeatCard?: (cardId: number, delay: number) => void;
}

export default function FlashcardReview({ 
  flashcard, 
  onNextCard, 
  sessionMode = false,
  onDifficultySelect,
  difficultyHistory = {},
  sessionStartTime,
  onTimedRepeatCard
}: FlashcardReviewProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [contentScale, setContentScale] = useState(1);
  const [answerFontSize, setAnswerFontSize] = useState(13); // Varsayılan font boyutu
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { forceRefresh } = useWebSocket();
  const { theme } = useTheme();
  
  // Zorluk istatistiklerini almaya gerek yok - artık yerel state'ten hesaplanıyor
  const { refetch: refetchStats } = useQuery<{easy: number, medium: number, hard: number}>({
    queryKey: ["/api/stats/difficulty"],
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    enabled: !sessionMode, // Oturum modunda API'yi çağırmaya gerek yok
    retry: 3, // Hata durumunda 3 kez yeniden dene
    retryDelay: 1000, // Hatalar arasında 1 saniye bekle
  });
  
  // Metin uzunluğuna göre dinamik font boyutu hesaplama fonksiyonu
  const calculateFontSize = (text: string): string => {
    const length = text.length;
    
    // Logaritmik ölçekle font boyutunu metin uzunluğuna göre hesaplama
    if (length > 500) {
      return '12px'; // Çok uzun metinler
    } else if (length > 350) {
      return '14px';
    } else if (length > 200) {
      return '16px';
    } else if (length > 100) {
      return '18px';
    } else if (length > 50) {
      return '20px';
    } else {
      return '22px'; // Kısa metinler
    }
  };

  const handleFlip = () => {
    setIsFlipped(true);
  };

  const handleReview = async (difficulty: Difficulty) => {
    setIsReviewing(true);
    
    console.log(`🔥🔥🔥 FLASHCARDREVIEWNEW BUTTON CLICKED: ${difficulty.toUpperCase()} - Card: ${flashcard.id}`);
    console.log(`🔍 Debug - sessionMode: ${sessionMode}, onTimedRepeatCard: ${!!onTimedRepeatCard}, sessionStartTime: ${!!sessionStartTime}`);
    
    // ZOR BUTON TEST
    if (difficulty === "hard") {
      console.log(`🚨🚨🚨 ZOR BUTON ÇALIŞTI! Kart ${flashcard.id} için ZOR yanıt algılandı!`);
      console.log(`🔍 DETAYLI KONTROL - sessionMode değeri: ${sessionMode} (tip: ${typeof sessionMode})`);
      console.log(`🔍 DETAYLI KONTROL - onTimedRepeatCard: ${!!onTimedRepeatCard} (tip: ${typeof onTimedRepeatCard})`);
      console.log(`🔍 DETAYLI KONTROL - Koşul geçecek mi: ${sessionMode && onTimedRepeatCard}`);
    }
    
    // 10-second optimization system
    if (sessionMode && onTimedRepeatCard) {
      let delayMinutes = 0;
      const currentTime = Date.now();
      
      if (difficulty === "hard" || difficulty === "medium") {
        delayMinutes = 0.17; // 10 seconds later optimized repeat
        const repeatTime = new Date(currentTime + (delayMinutes * 60 * 1000));
        console.log(`⏰ ZOR/ORTA KART TESPIT EDİLDİ! ${difficulty.toUpperCase()} KART ${flashcard.id}: 10 saniye sonra optimize edilmiş tekrar (${repeatTime.toLocaleTimeString()})`);
        console.log(`🚀 handleTimedRepeatCard ÇAĞRILIYOR: cardId=${flashcard.id}, delayMinutes=${delayMinutes}`);
      } else if (difficulty === "easy") {
        console.log(`✅ KOLAY KART ${flashcard.id}: Zaman bazlı sistemden çıkarılıyor`);
      }
      
      if (delayMinutes > 0) {
        onTimedRepeatCard(flashcard.id, delayMinutes);
        console.log(`🔔 Zaman bazlı tekrar zamanlandı: Kart ${flashcard.id} -> ${delayMinutes} dakika`);
      }
    }
    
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
        const date = new Date();
        switch(difficulty) {
          case "easy":
            date.setDate(date.getDate() + 7);
            nextReview = date.toLocaleDateString();
            message = "Kolay - Bir hafta sonra gösterilecek";
            break;
          case "medium":
            date.setDate(date.getDate() + 3);
            nextReview = date.toLocaleDateString();
            message = "Orta - Üç gün sonra gösterilecek";
            break;
          case "hard":
            date.setDate(date.getDate() + 1);
            nextReview = date.toLocaleDateString();
            message = "Zor - Yarın gösterilecek";
            break;
        }
      }
      
      // Bildirim göster
      toast({
        title: "Değerlendirme Kaydedildi",
        description: message,
      });
      
      // Sonraki karta geç
      setIsFlipped(false);
      setTimeout(() => {
        setIsReviewing(false);
        onNextCard();
      }, 500);
    } catch (err) {
      console.error("Review error:", err);
      setIsReviewing(false);
      toast({
        title: "Hata",
        description: "Değerlendirme sırasında bir hata oluştu. Lütfen tekrar deneyin.",
        variant: "destructive",
      });
    }
  };

  // Soru resmi görünümü
  const QuestionImageView = () => (
    <div className="w-full max-w-lg text-center mt-4">
      {flashcard.questionImageUrl && (
        <div className="flex flex-col items-center">
          <div className="w-full relative flex justify-center">
            <LazyLoadImage
              className="rounded-md shadow-md max-w-full"
              effect="blur"
              src={flashcard.questionImageUrl}
              alt="Soru resmi"
              style={{ maxWidth: "100%", maxHeight: "40vh", objectFit: "contain" }}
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
        </div>
      )}
    </div>
  );

  // Cevap resmi görünümü
  const AnswerImageView = () => (
    <div className="w-full max-w-lg text-center mt-4">
      {flashcard.answerImageUrl && (
        <div className="flex flex-col items-center">
          <div className="w-full relative flex justify-center">
            <LazyLoadImage
              className="rounded-md shadow-md max-w-full"
              effect="blur"
              src={flashcard.answerImageUrl}
              alt="Cevap resmi"
              style={{ maxWidth: "100%", maxHeight: "40vh", objectFit: "contain" }}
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
        </div>
      )}
    </div>
  );

  return (
    <div 
      ref={cardRef} 
      className={`perspective-1000 w-full h-auto flex flex-col items-center ${theme === 'dark' ? 'bg-black' : 'bg-white'} min-h-screen ${isFlipped ? 'card-flip' : ''}`}
    >
      <div 
        ref={contentRef} 
        className={`w-full px-4 py-8 flex flex-col items-center ${theme === 'dark' ? 'bg-black' : 'bg-white'} min-h-screen`}
        style={{
          transform: `scale(${contentScale})`, 
          transformOrigin: 'center'
        }}
      >
        <div className={`w-full max-w-lg ${theme === 'dark' ? 'bg-black' : 'bg-white'} min-h-screen`}>
          {!isFlipped ? (
            <div className="w-full flex flex-col items-center">
              {/* Oturum modu başlık ve bilgileri */}
              <div className="w-full max-w-lg mb-2">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="text-sm font-medium text-black dark:text-white">SM2 Tekrar Çalışması</h3>
                  <span className="bg-green-600 dark:bg-green-700 text-white text-xs px-2 py-0.5 rounded">Oturum Modu</span>
                </div>
                <div className="flex items-center text-xs mb-1 text-gray-400">
                  {/* Dinamik kart bilgisi */}
                  <span>Kart {(flashcard.currentIndex !== undefined ? flashcard.currentIndex + 1 : 1)}/{flashcard.totalCards || 1}</span>
                  <span className="mx-1.5">•</span>
                  <span>{flashcard.topicName || "Konu"}</span>
                </div>
              </div>
              
              {/* Kart Bilgileri - Ekran görüntüsüne uyarlandı */}
              <div className="grid grid-cols-3 gap-2 mb-4 w-full max-w-lg">
                {/* Kart No */}
                <div className="bg-gray-800 dark:bg-gray-700 rounded-sm p-2 flex flex-col items-center justify-center h-16">
                  <div className="text-gray-400 dark:text-gray-300 text-[11px] mb-1">Kart No</div>
                  <div className="font-medium text-sm text-white">
                    {sessionMode && (
                      <>{(flashcard.currentIndex !== undefined ? flashcard.currentIndex + 1 : 1)}/{flashcard.totalCards || 1}</>
                    )}
                    {!sessionMode && '1/1'}
                  </div>
                </div>
                
                {/* Zorluk - yatay görünüm */}
                <div className="bg-gray-800 dark:bg-gray-700 rounded-sm p-2 flex flex-col items-center justify-center h-16">
                  <div className="text-gray-400 dark:text-gray-300 text-[11px] mb-1">Zorluk</div>
                  <div className="font-medium text-sm whitespace-nowrap">
                    {flashcard.difficulty === 'hard' && (<span className="text-red-400">Zor</span>)}
                    {flashcard.difficulty === 'medium' && (<span className="text-yellow-400">Orta</span>)}
                    {flashcard.difficulty === 'easy' && (<span className="text-green-400">Kolay</span>)}
                    {flashcard.difficulty === 'new' && (<span className="text-blue-400">Yeni</span>)}
                  </div>
                </div>
                
                {/* Tekrar - optimum boyutta */}
                <div className="bg-gray-800 dark:bg-gray-700 rounded-sm p-2 flex flex-col items-center justify-center h-16">
                  <div className="text-gray-400 dark:text-gray-300 text-[11px] mb-1">Tekrar</div>
                  <div className="font-medium text-sm text-white">{flashcard.reviewCount || 0}</div>
                </div>
              </div>
              
              {/* Soru içeriği - OTOMATİK FONT BOYUTLANDIRMA İLE */}
              <div className="w-full max-w-lg text-center mt-2 mb-6 flex-grow flex flex-col justify-center">
                <div 
                  className="font-medium mb-4 text-black dark:text-white"
                  style={{
                    fontSize: flashcard.question && flashcard.question.length > 100 ? '16px' : '20px',
                    lineHeight: '1.3',
                    maxWidth: '100%',
                    maxHeight: '150px',
                    margin: 'auto',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {flashcard.question || "Soru içeriği"}
                </div>
                
                {/* Soru resmi - her cihazda tam formatta görünecek şekilde */}
                <QuestionImageView />
                
                {/* Link varsa ve gösterilecekse */}
                {flashcard.questionLink && (
                  <div className="mt-2 mb-4">
                    <a 
                      href={flashcard.questionLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 underline"
                    >
                      <i className="ri-external-link-line mr-1"></i>
                      İlgili bağlantı
                    </a>
                  </div>
                )}
              </div>
              
              {/* Cevabı göster düğmesi */}
              <div className="pt-6 w-full max-w-lg">
                <Button 
                  onClick={handleFlip}
                  variant="outline" 
                  className="w-full bg-gray-700 hover:bg-gray-600"
                >
                  Cevabı Göster
                </Button>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center">
              {/* Oturum modu başlık ve bilgileri */}
              <div className="w-full max-w-lg mb-2">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="text-sm font-medium text-black dark:text-white">SM2 Tekrar Çalışması</h3>
                  <span className="bg-green-600 dark:bg-green-700 text-white text-xs px-2 py-0.5 rounded">Oturum Modu</span>
                </div>
                <div className="flex items-center text-xs mb-1 text-gray-400">
                  {/* Dinamik kart bilgisi */}
                  <span>Kart {(flashcard.currentIndex !== undefined ? flashcard.currentIndex + 1 : 1)}/{flashcard.totalCards || 1}</span>
                  <span className="mx-1.5">•</span>
                  <span>{flashcard.topicName || "Konu"}</span>
                </div>
              </div>
              
              {/* Kart Bilgileri - Ekran görüntüsüne uyarlandı */}
              <div className="grid grid-cols-3 gap-2 mb-4 w-full max-w-lg">
                {/* Kart No */}
                <div className="bg-gray-800 dark:bg-gray-700 rounded-sm p-2 flex flex-col items-center justify-center h-16">
                  <div className="text-gray-400 dark:text-gray-300 text-[11px] mb-1">Kart No</div>
                  <div className="font-medium text-sm text-white">
                    {sessionMode && (
                      <>{(flashcard.currentIndex !== undefined ? flashcard.currentIndex + 1 : 1)}/{flashcard.totalCards || 1}</>
                    )}
                    {!sessionMode && '1/1'}
                  </div>
                </div>
                
                {/* Zorluk - yatay görünüm */}
                <div className="bg-gray-800 dark:bg-gray-700 rounded-sm p-2 flex flex-col items-center justify-center h-16">
                  <div className="text-gray-400 dark:text-gray-300 text-[11px] mb-1">Zorluk</div>
                  <div className="font-medium text-sm whitespace-nowrap">
                    {flashcard.difficulty === 'hard' && (<span className="text-red-400">Zor</span>)}
                    {flashcard.difficulty === 'medium' && (<span className="text-yellow-400">Orta</span>)}
                    {flashcard.difficulty === 'easy' && (<span className="text-green-400">Kolay</span>)}
                    {flashcard.difficulty === 'new' && (<span className="text-blue-400">Yeni</span>)}
                  </div>
                </div>
                
                {/* Tekrar - optimum boyutta */}
                <div className="bg-gray-800 dark:bg-gray-700 rounded-sm p-2 flex flex-col items-center justify-center h-16">
                  <div className="text-gray-400 dark:text-gray-300 text-[11px] mb-1">Tekrar</div>
                  <div className="font-medium text-sm text-white">{flashcard.reviewCount || 0}</div>
                </div>
              </div>
              
              {/* Soru ve Cevap içeriği - DAHA YUKARIDA KONUMLANDIRMA */}
              <div className="w-full max-w-lg text-center mt-2 flex-grow flex flex-col justify-center">
                {/* Soru - gri olarak göster */}
                <div className="px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-md mb-4">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Soru:</div>
                  <div className="text-black dark:text-white">{flashcard.question}</div>
                </div>
                
                {/* Cevap - SABIT BOYUTLU KONTEYNER İLE */}
                <div className="mb-4 w-full">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Cevap:</div>
                  <div 
                    ref={answerRef}
                    className="bg-gray-100 dark:bg-gray-800 rounded-md p-2 mb-4"
                    style={{
                      border: 'none', 
                      outline: 'none', 
                      boxShadow: 'none',
                      maxHeight: '100px', /* ÖNEMLİ - Yüksekliği kesin olarak sınırlandır */
                      width: '100%',
                      position: 'relative',
                      overflow: 'auto' /* Kaydırma çubuğu ekle */
                    }}
                  >
                    <div 
                      className="text-black dark:text-white text-left p-1"
                      style={{ 
                        fontSize: '6px', /* Çok küçük font boyutu */
                        lineHeight: '1.2',
                        transform: 'scale(1)',
                        maxHeight: '150px'
                      }}
                    >
                      {flashcard.answer || "Cevap içeriği"}
                    </div>
                  </div>
                  
                  {/* Cevap resmi - her cihazda tam formatta görünecek şekilde */}
                  <AnswerImageView />
                  
                  {/* Link varsa ve gösterilecekse */}
                  {flashcard.answerLink && (
                    <div className="mt-2 mb-4">
                      <a 
                        href={flashcard.answerLink} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 underline"
                      >
                        <i className="ri-external-link-line mr-1"></i>
                        İlgili bağlantı
                      </a>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Zorluk değerlendirme düğmeleri - responsive tasarım */}
              <div className="pb-6 w-full max-w-lg">
                <div className="text-center mb-2 text-black dark:text-white text-sm">
                  Bu kartı ne kadar iyi biliyorsunuz?
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <Button
                    onClick={() => handleReview("hard")}
                    disabled={isReviewing}
                    variant="destructive"
                    className="bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700 text-white w-full"
                  >
                    Zor
                  </Button>
                  <Button
                    onClick={() => handleReview("medium")}
                    disabled={isReviewing}
                    className="bg-yellow-600 hover:bg-yellow-700 dark:bg-yellow-600 dark:hover:bg-yellow-700 text-white w-full"
                  >
                    Orta
                  </Button>
                  <Button
                    onClick={() => handleReview("easy")}
                    disabled={isReviewing}
                    className="bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700 text-white w-full"
                  >
                    Kolay
                  </Button>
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
                        {d === 'easy' ? 'K' : d === 'medium' ? 'O' : 'Z'}
                        {i < difficultyHistory[flashcard.id].length - 1 ? ', ' : ''}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}