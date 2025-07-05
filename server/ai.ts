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
          
          // KRİTİK: Azerbaycan dilindeki tire karakterler (JSON'u bozan)
          content = content.replace(/–/g, '-');  // En dash (Azerbaycan'da çok sık)
          content = content.replace(/—/g, '-');  // Em dash
          content = content.replace(/…/g, '...');  // Ellipsis
          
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
          
          // KESİK JSON TAMAMI - Azerbaycan dili uyumlu
          try {
            parsed = JSON.parse(content);
          } catch (parseError) {
            console.log("JSON parse başarısız, kesik JSON düzeltmesi yapılıyor...");
            
            try {
              let fixed = content;
              
              // 1. JSON boundaries belirle
              const startIndex = fixed.indexOf('{');
              if (startIndex >= 0) {
                fixed = fixed.substring(startIndex);
              }
              
              // 2. Kesik JSON'u tamamla - en yaygın sorun
              if (!fixed.endsWith('}')) {
                // Son tırnak açık kalmış mı kontrol et
                if (fixed.includes('"answer":') && !fixed.endsWith('"')) {
                  fixed += '"'; // Son tırnağı kapat
                }
                
                // Son object ve array'i kapat
                if (fixed.includes('"flashcards"')) {
                  if (!fixed.endsWith('}')) {
                    fixed += '\n    }\n  ]\n}'; // Eksik kapanışları ekle
                  }
                } else {
                  fixed += '}'; // Basit obje kapanışı
                }
              }
              
              // 3. Azerbaycan karakterleri düzelt
              fixed = fixed.replace(/–/g, '-');  // En dash
              fixed = fixed.replace(/—/g, '-');  // Em dash
              fixed = fixed.replace(/[""]/g, '"');
              fixed = fixed.replace(/['']/g, "'");
              
              // 4. Control karakterleri
              fixed = fixed.replace(/\n/g, ' ');
              fixed = fixed.replace(/\r/g, ' ');
              fixed = fixed.replace(/\t/g, ' ');
              fixed = fixed.replace(/\s+/g, ' ');
              
              // 5. Trailing commas
              fixed = fixed.replace(/,(\s*[}\]])/g, '$1');
              
              console.log("Kesik JSON düzeltme denemesi:", fixed.substring(fixed.length-100));
              parsed = JSON.parse(fixed);
              console.log("Kesik JSON düzeltme başarılı!");
              
            } catch (secondError) {
              console.log("Manuel düzeltme başarısız, regex extraction deneniyor...");
              
              try {
                // JSON objelerini tek tek çıkar
                const cardMatches = content.match(/"question"\s*:\s*"[^"]*",?\s*"answer"\s*:\s*"[^"]*"/g);
                if (cardMatches && cardMatches.length > 0) {
                  const cards = cardMatches.map(match => {
                    const questionMatch = match.match(/"question"\s*:\s*"([^"]*)"/);
                    const answerMatch = match.match(/"answer"\s*:\s*"([^"]*)"/);
                    return {
                      question: questionMatch ? questionMatch[1] : "",
                      answer: answerMatch ? answerMatch[1] : ""
                    };
                  });
                  parsed = { flashcards: cards };
                  console.log(`Regex extraction başarılı: ${cards.length} kart bulundu`);
                } else {
                  throw parseError;
                }
              } catch (thirdError) {
                console.error("Tüm düzeltme denemeleri başarısız");
                throw parseError;
              }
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