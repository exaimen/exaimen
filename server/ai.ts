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
          
          // Unicode karakterleri normalize et ve JSON temizliği yap
          content = content.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
          
          // Azerbaycan ve Türkçe özel karakterleri koruma
          content = content.replace(/ə/g, 'ə').replace(/Ə/g, 'Ə');
          content = content.replace(/ı/g, 'ı').replace(/İ/g, 'İ');
          content = content.replace(/ş/g, 'ş').replace(/Ş/g, 'Ş');
          content = content.replace(/ç/g, 'ç').replace(/Ç/g, 'Ç');
          content = content.replace(/ğ/g, 'ğ').replace(/Ğ/g, 'Ğ');
          content = content.replace(/ü/g, 'ü').replace(/Ü/g, 'Ü');
          content = content.replace(/ö/g, 'ö').replace(/Ö/g, 'Ö');
          
          // JSON içindeki sorunlu karakterleri düzelt
          content = content.replace(/"/g, '"'); // Smart quotes
          content = content.replace(/"/g, '"'); // Smart quotes
          content = content.replace(/'/g, "'"); // Smart apostrophes
          content = content.replace(/'/g, "'"); // Smart apostrophes
          
          // Trailing commas ve diğer JSON hatalarını temizle
          content = content.replace(/,(\s*[}\]])/g, '$1'); // Trailing commas
          content = content.replace(/\\n/g, ' '); // Newline karakterlerini boşlukla değiştir
          content = content.replace(/\n/g, ' '); // Gerçek newline'ları temizle
          content = content.replace(/\r/g, ''); // Carriage return temizle
          content = content.replace(/\t/g, ' '); // Tab karakterleri
          content = content.replace(/\s+/g, ' '); // Çoklu boşlukları tek boşluğa dönüştür
          content = content.trim(); // Baş ve sondaki boşlukları temizle
          
          console.log("Temizlenmiş JSON:", content.substring(0, 200) + "...");
          console.log("JSON uzunluğu:", content.length);
          
          // Content'i JSON olarak ayrıştırmayı dene
          let parsed;
          try {
            parsed = JSON.parse(content);
          } catch (firstParseError) {
            // İlk parse başarısız olursa, JSON'u manuel olarak düzelmeyi dene
            console.log("İlk JSON parse başarısız, manuel düzeltme deneniyor...");
            
            // Yaygın sorunları düzelt
            let fixedContent = content;
            
            // Son virgülü kaldır (trailing comma'lar)
            fixedContent = fixedContent.replace(/,(\s*[}\]])/g, '$1');
            
            // Smart quotes problemini çöz
            fixedContent = fixedContent.replace(/"/g, '"').replace(/"/g, '"');
            fixedContent = fixedContent.replace(/'/g, "'").replace(/'/g, "'");
            
            // En yaygın JSON sorununu düzelt - çift escape karakterleri 
            fixedContent = fixedContent.replace(/\\\\/g, '\\');
            
            // JSON string içindeki sorunlu karakteler için daha güvenli yaklaşım
            const parts = fixedContent.split('"');
            for (let i = 0; i < parts.length; i += 2) {
              // Çift indeksler JSON string değerleri, düzeltmeleri burada yap
              if (i + 1 < parts.length) {
                // String değeri içindeki sorunlu karakterleri temizle
                const stringValue = parts[i + 1];
                if (stringValue.includes('\\') && !stringValue.includes('\\"')) {
                  // Backslash varsa ama escaped tırnak yoksa düzelt
                  parts[i + 1] = stringValue.replace(/\\/g, '\\\\');
                }
              }
            }
            fixedContent = parts.join('"');
            
            // Başta ve sonda tırnak olmayan durumları düzelt
            if (!fixedContent.startsWith('{') && !fixedContent.startsWith('[')) {
              // JSON başlangıcını bul
              const jsonStart = fixedContent.indexOf('{') !== -1 ? fixedContent.indexOf('{') : fixedContent.indexOf('[');
              if (jsonStart > 0) {
                fixedContent = fixedContent.substring(jsonStart);
              }
            }
            
            // Son kapatma karakterini kontrol et
            const lastChar = fixedContent.trim().slice(-1);
            if (lastChar !== '}' && lastChar !== ']') {
              // JSON sonu eksikse tamamla
              if (fixedContent.includes('flashcards')) {
                fixedContent += ']}';
              } else {
                fixedContent += '}';
              }
            }
            
            console.log("Düzeltilmiş JSON:", fixedContent.substring(0, 200) + "...");
            
            try {
              parsed = JSON.parse(fixedContent);
              console.log("JSON düzeltme başarılı!");
            } catch (secondParseError) {
              // Her iki parse de başarısız olursa orijinal hatayı fırlat
              throw firstParseError;
            }
          }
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
          
          // JSON hatasının pozisyonunu göster
          const errorMsg = (jsonError as Error).message;
          const match = errorMsg.match(/position (\d+)/);
          if (match) {
            const pos = parseInt(match[1]);
            console.error("Hata pozisyonu civarı:", choice.message.content.substring(Math.max(0, pos - 50), pos + 50));
          }
          
          throw new Error(`AI yanıtı işlenirken hata oluştu. Tekrar deneyiniz.`);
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