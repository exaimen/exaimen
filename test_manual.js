// Manuel test için handleFlashcardReview fonksiyonunu simüle ediyoruz
console.log("🎯 SIRALAMA FIX - Card: 172, Difficulty: hard");
console.log("🔍 DEBUG: Function called successfully with card 172");
console.log("🔍 TIMESTAMP: " + new Date().toISOString());

// Test verisi - Kart 172 zaten 12 hardCount + 11 mediumCount = 23 toplam ZOR/ORTA
const cardId = 172;
const difficulty = "hard";

// Mevcut geçmiş: Bu kart daha önce 23 kez ZOR/ORTA işaretlenmiş
const cardDifficultyHistory = {
  172: Array(23).fill("hard") // 23 tane hard
};

// Şimdiki zorluk ekleniyor
const currentHistory = [...(cardDifficultyHistory[cardId] || []), difficulty];
console.log("Current history length:", currentHistory.length);

// ZOR/ORTA sayısını hesapla
const hardMediumCount = currentHistory.filter(d => d === 'hard' || d === 'medium').length;
console.log("Hard/Medium count:", hardMediumCount);

// 3+ ZOR/ORTA kontrolü
if (hardMediumCount >= 3) {
  console.log("✅ KART 3+ ZOR/ORTA - Bekletme listesine alınmalı");
  
  // 2 KOLAY kontrolü
  const easyCount = currentHistory.filter(d => d === 'easy').length;
  console.log("Easy count:", easyCount);
  
  if (easyCount >= 2) {
    console.log("✅ 2+ KOLAY - Kart oturumdan çıkarılmalı");
  } else {
    console.log("❌ Henüz yeterli KOLAY yok - Kart bekletme listesinde kalmalı");
  }
} else {
  console.log("❌ Henüz 3 ZOR/ORTA değil");
}