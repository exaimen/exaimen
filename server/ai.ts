import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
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
  contentText: string,
  count: number = 5
): Promise<FlashcardGeneration[]> {
  try {
    // OpenAI'ya prompt gönder
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `Sen bir profesyonel eğitim uzmanısın. Verilen metin içeriğini analiz ederek, 
          öğrencilerin öğrenmesine yardımcı olacak etkili soru-cevap çiftleri (flashcard) üretmekle
          görevlisin. Her soru-cevap çifti, içeriğin önemli noktalarını kapsamalı.`
        },
        {
          role: "user",
          content: `Aşağıdaki metinden tam olarak ${count} adet soru-cevap çifti üret. 
          Her çift, gerçekten öğretici olmalı ve içeriğin en önemli kısımlarını kapsamalı.
          
          Yanıtını JSON formatında, aşağıdaki gibi düzenle:
          [
            {
              "question": "Soru 1",
              "answer": "Cevap 1"
            },
            ...
          ]
          
          İşte metin:
          
          ${contentText}`
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 2000,
    });

    // JSON çıktısını ayrıştır
    const responseContent = response.choices[0].message.content;
    if (!responseContent) {
      throw new Error("AI yanıtı boş");
    }
    
    const result = JSON.parse(responseContent);
    
    if (!result || !Array.isArray(result.flashcards)) {
      throw new Error("AI yanıtı beklenen formatta değil");
    }
    
    // Oluşturulan kartları döndür
    return result.flashcards.map((card: any) => ({
      question: card.question,
      answer: card.answer
    }));
  } catch (error: any) {
    console.error("AI kart üretimi hatası:", error);
    const errorMessage = error.message || "Bilinmeyen hata";
    throw new Error(`Kartlar üretilirken bir hata oluştu: ${errorMessage}`);
  }
}