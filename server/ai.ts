import OpenAI from "openai";

// En yeni OpenAI modeli "gpt-4o" kullanılıyor (13 Mayıs 2024'te yayınlandı)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface FlashcardGeneration {
  question: string;
  answer: string;
}

/**
 * Verilen içerikten belirtilen sayıda soru-cevap çifti oluşturur
 * @param content Kullanıcının notu/içeriği
 * @param count İstenilen soru sayısı
 * @returns Oluşturulan soru-cevap çiftleri
 */
export async function generateFlashcardsFromContent(
  content: string,
  count: number = 5
): Promise<FlashcardGeneration[]> {
  try {
    // Prompt hazırlanması
    const prompt = `
    Sen bir eğitim uzmanısın. Aşağıdaki metni okuyup, belirtilen adette soru-cevap çifti oluştur.
    Önemli bilgilere odaklan ve soru-cevapları anlaşılır bir şekilde oluştur.
    
    Sorular:
    - Açık ve net olmalı
    - Özgün bilgileri sorgulamalı
    - Ezbere dayanmayan, anlamaya dayalı olmalı
    
    Cevaplar:
    - Kısa ve öz olmalı
    - Tam bilgi içermeli
    - Çok uzun olmamalı
    
    Oluşturulacak soru-cevap sayısı: ${count}
    
    METNE BAŞLA:
    ${content}
    METIN SONU
    
    Lütfen sadece aşağıdaki JSON formatında yanıt ver (başka açıklama veya ek olmadan):
    [
      {
        "question": "Soru metni burada",
        "answer": "Cevap metni burada"
      },
      ... diğer soru-cevaplar
    ]
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    // API yanıtı alındı
    const responseContent = completion.choices[0].message.content;
    
    if (!responseContent) {
      throw new Error("OpenAI API boş yanıt döndürdü");
    }

    try {
      // JSON yanıtı ayrıştır
      const parsedResponse = JSON.parse(responseContent);
      
      // Flashcards dizisini döndür (yoksa veya hatalıysa boş dizi)
      if (Array.isArray(parsedResponse.flashcards || parsedResponse)) {
        return parsedResponse.flashcards || parsedResponse;
      } else {
        console.error("Beklenmedik API yanıtı formatı:", parsedResponse);
        return [];
      }
    } catch (parseError) {
      console.error("JSON ayrıştırma hatası:", parseError);
      console.error("Ham API yanıtı:", responseContent);
      throw new Error("API yanıtı JSON formatında değil");
    }
  } catch (error) {
    console.error("Flashcard oluşturma hatası:", error);
    throw error;
  }
}