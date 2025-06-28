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
        model: "anthropic/claude-3-sonnet", // OpenRouter'da geçerli model ID - Claude desteği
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
            
            YANIT FORMATI ÖNEMLİ: Sadece aşağıdaki JSON formatında yanıt ver ve hiçbir ek açıklama ekleme:
            {
              "flashcards": [
                {
                  "question": "Soru metni burada",
                  "answer": "Cevap metni burada"
                }
              ]
            }
            
            NOT: Kesinlikle geçerli JSON formatında yanıt ver, kod blokları veya ek açıklamalar ekleme.
            
            İşte metin:
            
            ${contentText}`
          }
        ],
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

    // OpenRouter API yanıt yapısını kontrol et ve JSON çıktısını ayrıştır
    console.log("OpenRouter API yanıtı:", JSON.stringify(responseData));
    
    // OpenRouter API farklı modeller için farklı yanıt formatları kullanabilir
    let flashcardsData;
    
    if (responseData.choices && responseData.choices.length > 0) {
      // Normal OpenRouter yanıt formatı
      const choice = responseData.choices[0];
      
      if (choice.message && choice.message.content) {
        try {
          console.log("AI ham yanıtı:", choice.message.content);
          
          let content = choice.message.content.trim();
          
          // Markdown kod blokları varsa temizle
          if (content.startsWith('```')) {
            content = content.replace(/```(?:json)?\s*/g, '').replace(/```\s*$/g, '');
          }
          
          // Ekstra metin varsa JSON kısmını çıkar
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            content = jsonMatch[0];
          }
          
          // Unicode karakterleri normalize et
          content = content.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
          
          console.log("Temizlenmiş JSON:", content);
          console.log("JSON uzunluğu:", content.length);
          console.log("Position 85 civarı:", content.substring(80, 90));
          
          // Content'i JSON olarak ayrıştırmayı dene
          const parsed = JSON.parse(content);
          if (parsed && parsed.flashcards && Array.isArray(parsed.flashcards)) {
            flashcardsData = parsed.flashcards;
          } else {
            // Eğer flashcards property'si yoksa ama array ise direkt kullan
            if (Array.isArray(parsed)) {
              flashcardsData = parsed;
            } else {
              console.error("Beklenmeyen JSON yapısı:", parsed);
              throw new Error("JSON yanıtında flashcards dizisi bulunamadı");
            }
          }
        } catch (jsonError) {
          console.error("JSON ayrıştırma hatası:", jsonError);
          console.error("Ham içerik:", choice.message.content);
          throw new Error(`AI yanıtı geçerli JSON formatında değil: ${(jsonError as Error).message}`);
        }
      } else {
        throw new Error("AI yanıtında message.content bulunamadı");
      }
    } else {
      throw new Error("AI yanıtında choices dizisi bulunamadı veya boş");
    }
    
    // Flashcard'ları döndür
    return flashcardsData.map((card: any) => ({
      question: card.question,
      answer: card.answer
    }));
  } catch (error: any) {
    console.error("AI kart üretimi hatası:", error);
    
    // API key eksik ise özel hata mesajı
    if (!OPENROUTER_API_KEY) {
      throw new Error("AI servisi yapılandırılmamış. Lütfen yöneticiye başvurun.");
    }
    
    // Network hataları için
    if (error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT') {
      throw new Error("AI servisine bağlanılamadı. İnternet bağlantınızı kontrol edin.");
    }
    
    // JSON parsing hataları için özel mesaj
    if (error.message.includes('JSON')) {
      throw new Error("AI yanıtı işlenirken hata oluştu. Tekrar deneyiniz.");
    }
    
    const errorMessage = error.message || "Bilinmeyen hata";
    throw new Error(`Kartlar üretilirken bir hata oluştu: ${errorMessage}`);
  }
}