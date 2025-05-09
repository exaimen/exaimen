import React, { useEffect } from 'react';

/**
 * Çalışma kartları için özel düzen düzeltme komponenti
 * Bu bileşen, DOM'a mount olduğunda "Zorluk" yazısının düzgün görünmesi için 
 * gerekli DOM manipülasyonlarını yapar
 */
const CardLayoutFix: React.FC = () => {
  useEffect(() => {
    // Zorluk yazısının dikey yerine yatay görünmesini sağla
    const fixDifficultyLayout = () => {
      try {
        // Zorluk kutularını bul
        const difficultyBoxes = document.querySelectorAll('.flex.justify-between.mb-4.w-full.max-w-lg > div:nth-child(2)');
        
        if (difficultyBoxes && difficultyBoxes.length > 0) {
          // Her bir zorluk kutusu için düzeltme işlemini uygula
          difficultyBoxes.forEach(box => {
            // Zorluk başlığı ve değeri için elemanları bul
            const header = box.querySelector('.text-gray-400');
            const value = box.querySelector('div:nth-child(2)');
            
            if (header && value) {
              // Başlık ve değerin stillerini ayarla
              (header as HTMLElement).style.whiteSpace = 'nowrap';
              (header as HTMLElement).style.marginBottom = '4px';
              (value as HTMLElement).style.whiteSpace = 'nowrap';
            }
          });
        }
        
        // Tekrar kutularının genişliğini düzelt
        const repeatBoxes = document.querySelectorAll('.flex.justify-between.mb-4.w-full.max-w-lg > div:nth-child(3)');
        
        if (repeatBoxes && repeatBoxes.length > 0) {
          repeatBoxes.forEach(box => {
            (box as HTMLElement).style.maxWidth = '120px';
          });
        }
      } catch (err) {
        console.error('Kart düzeni düzeltme hatası:', err);
      }
    };

    // Sayfa yüklendiğinde ve her render sonrası düzeltme işlemini uygula
    fixDifficultyLayout();

    // Her 500ms'de bir düzeltmeyi tekrarla (DOM değişiklikleri için)
    const intervalId = setInterval(fixDifficultyLayout, 500);

    // Cleanup
    return () => clearInterval(intervalId);
  }, []);

  // Bu bileşen görünür bir şey render etmez
  return null;
};

export default CardLayoutFix;