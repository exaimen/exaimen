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
          let content = choice.message.content.trim();
          
          // Eğer API hata verdi ise kontrol et
          if (choice.error) {
            console.error("OpenRouter API hatası:", choice.error);
            throw new Error("AI servisi geçici olarak kullanılamıyor. Lütfen tekrar deneyin.");
          }
          
          // Content'in JSON olup olmadığını kontrol et
          if (!content.startsWith('{') && !content.startsWith('[')) {
            console.error("Geçersiz JSON formatı, content:", content.substring(0, 200));
            throw new Error("AI yanıtı JSON formatında değil");
          }
          
          // Kesik JSON'u tamamlamaya çalış
          if (!content.endsWith('}') && !content.endsWith(']')) {
            console.log("Kesik JSON algılandı, tamamlanmaya çalışılıyor...");
            
            // Eğer answer alanında kesik ise, kapatmayı dene
            if (content.includes('"answer"') && !content.match(/"answer"[^"]*"[^"]*"/) && content.includes('"answer": "')) {
              // Answer alanı açık kalmış, kapatmayı dene
              const lastAnswerIndex = content.lastIndexOf('"answer": "');
              if (lastAnswerIndex !== -1) {
                const afterAnswer = content.substring(lastAnswerIndex + 11);
                if (!afterAnswer.includes('",')) {
                  content += '"';
                }
              }
            }
            
            // En son açık parantezi kapatmaya çalış
            const openBraces = (content.match(/{/g) || []).length;
            const closeBraces = (content.match(/}/g) || []).length;
            const openBrackets = (content.match(/\[/g) || []).length;
            const closeBrackets = (content.match(/\]/g) || []).length;
            
            // Eksik kapatma karakterlerini ekle
            for (let i = 0; i < openBraces - closeBraces; i++) {
              content += '}';
            }
            for (let i = 0; i < openBrackets - closeBrackets; i++) {
              content += ']';
            }
          }
          
          // Content'i JSON olarak ayrıştırmayı dene
          const parsed = JSON.parse(content);
          if (parsed && parsed.flashcards && Array.isArray(parsed.flashcards)) {
            flashcardsData = parsed.flashcards;
          } else {
            throw new Error("JSON yanıtında flashcards dizisi bulunamadı");
          }
        } catch (jsonError) {
          console.error("JSON ayrıştırma hatası:", jsonError);
          console.error("Problematik content:", choice.message.content.substring(0, 500));
          
          // Eğer partial flashcard'lar var ise, onları kaydet
          try {
            const partialMatch = choice.message.content.match(/"flashcards":\s*\[\s*({[^}]*"question"[^}]*"answer"[^}]*})/);
            if (partialMatch) {
              console.log("Partial flashcard bulundu, minimal versiyon oluşturuluyor...");
              const sampleCard = {
                question: "Bu içerik için kart oluşturulamadı",
                answer: "AI servisi geçici olarak kullanılamıyor. Lütfen metni daha küçük parçalara bölerek tekrar deneyin."
              };
              flashcardsData = [sampleCard];
            } else {
              throw new Error("AI yanıtı işlenemedi. Lütfen tekrar deneyin.");
            }
          } catch (fallbackError) {
            throw new Error("AI servisi şu anda yanıt veremiyor. Lütfen birkaç dakika sonra tekrar deneyin.");
          }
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
    
    // Kullanıcı dostu hata mesajları
    let userMessage = "Kartlar üretilirken bir hata oluştu";
    
    if (error.message?.includes("kullanılamıyor") || error.message?.includes("Overloaded")) {
      userMessage = "AI servisi şu anda yoğun. Lütfen birkaç saniye bekleyip tekrar deneyin.";
    } else if (error.message?.includes("JSON") || error.message?.includes("işlenemedi")) {
      userMessage = "AI yanıtı işlenirken sorun oluştu. Lütfen tekrar deneyin.";
    } else if (error.message?.includes("network") || error.message?.includes("fetch")) {
      userMessage = "Bağlantı sorunu. İnternet bağlantınızı kontrol edip tekrar deneyin.";
    }
    
    throw new Error(userMessage);
  }
}