import fetch from 'node-fetch';

// Use OpenRouter instead of OpenAI API
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// OpenRouter API yanıt tipleri
interface OpenRouterMessage {
  role: string;
  content: string;
}

interface OpenRouterChoice {
  message: OpenRouterMessage;
  index: number;
}

interface OpenRouterResponse {
  choices: OpenRouterChoice[];
  model: string;
  id: string;
}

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
    // OpenRouter'a request gönder
    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://replit.com',
        'X-Title': 'Flashcard Generator'
      },
      body: JSON.stringify({
        model: "openai/gpt-4", // OpenRouter'da geçerli model ID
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
            {
              "flashcards": [
                {
                  "question": "Soru 1",
                  "answer": "Cevap 1"
                },
                ...
              ]
            }
            
            İşte metin:
            
            ${contentText}`
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 2000,
      })
    });

    // Response'u JSON'a çevir
    const responseData = await response.json() as any;
    
    if (!response.ok) {
      console.error('OpenRouter API error:', responseData);
      // Daha detaylı hata mesajı sağlayalım
      const errorMessage = responseData.error?.message 
        ? `OpenRouter API error: ${responseData.error.message}` 
        : `OpenRouter API error: ${response.status} ${response.statusText}`;
      throw new Error(errorMessage);
    }

    // JSON çıktısını ayrıştır
    const responseContent = responseData.choices[0]?.message?.content;
    if (!responseContent) {
      throw new Error("AI yanıtı boş");
    }
    
    const result = JSON.parse(responseContent);
    
    if (!result || !Array.isArray(result.flashcards)) {
      throw new Error("AI yanıtı beklenen formatta değil");
    }
    
    // Flashcard'ları döndür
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