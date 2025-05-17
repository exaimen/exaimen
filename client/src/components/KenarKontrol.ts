// Kenar kontrolü için yardımcı fonksiyon
export function kenarKontrol(row: number, col: number, gridHeight: number, gridWidth: number): boolean {
  // Izgara sınırları içinde olduğundan emin olmak için kontroller
  if (row < 0 || row >= gridHeight || col < 0 || col >= gridWidth) {
    return false; // Izgara dışında
  }
  return true; // Izgara içinde
}

// Mini tamam mı kontrolü - entegrasyonu korumak için
export function gridIcindeMi(row: number, col: number, gridHeight: number, gridWidth: number): boolean {
  return kenarKontrol(row, col, gridHeight, gridWidth);
}