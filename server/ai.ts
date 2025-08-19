import fetch from 'node-fetch';

// Use OpenRouter instead of OpenAI API
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';
// IMPORTANT: Do not read API key at module load time because dotenv may run after imports in ESM.
// Always read from process.env at call-time to avoid undefined value.
function getOpenRouterApiKey(): string | undefined {
  return process.env.OPENROUTER_API_KEY;
}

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
  count?: number | null
): Promise<FlashcardGeneration[]> {
  try {
    // İç metni normalize et
    const normalized = normalizeWhitespace(contentText || "");

    // Kısa metinlerde tek çağrı yeterlidir
    const desiredCount = typeof count === 'number' && Number.isFinite(count) ? Math.max(1, Math.trunc(count)) : null;
    const shouldChunk = normalized.length > 2000 || (desiredCount !== null && desiredCount > 15);

    if (!shouldChunk) {
      const cards = await callModelForFlashcards({
        text: normalized,
        desiredCount: desiredCount,
        model: 'google/gemini-2.5-flash-lite',
        temperature: 0.5,
        maxTokens: 1500,
      });
      return cards;
    }

    // Chunklama: yaklaşık 1500–2200 karakter hedefiyle
    const chunks = chunkText(normalized, 1800);
    if (chunks.length === 0) {
      return [];
    }

    // Kartları chunk uzunluğuna göre orantılı dağıt
    const totalChars = chunks.reduce((sum, c) => sum + c.length, 0);
    let allocated = 0;
    const MAX_TOTAL = 200;
    const targetTotal = desiredCount === null ? MAX_TOTAL : desiredCount;
    const desiredPerChunk = chunks.map((c, idx) => {
      const proportion = totalChars > 0 ? c.length / totalChars : 1 / chunks.length;
      let want = Math.max(1, Math.round(proportion * targetTotal));
      // Son chunk'a kalanı ver
      if (idx === chunks.length - 1) {
        want = Math.max(1, targetTotal - allocated);
      }
      allocated += want;
      return want;
    });

    const allCards: FlashcardGeneration[] = [];
    for (let i = 0; i < chunks.length; i++) {
      const part = chunks[i];
      const desiredCountForChunk = desiredPerChunk[i];
      const cards = await callModelForFlashcards({
        text: part,
        desiredCount: desiredCountForChunk,
        model: 'google/gemini-2.5-flash-lite',
        temperature: 0.4,
        maxTokens: 1200,
      });
      allCards.push(...cards);
      if (desiredCount !== null && allCards.length >= desiredCount) break;
    }

    // Tekrarlananları kaldır ve sınırı uygula
    const unique: FlashcardGeneration[] = [];
    const seen = new Set<string>();
    for (const card of allCards) {
      const key = `${card.question}`.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      unique.push({ question: card.question, answer: card.answer });
      // Auto mode: üst sınır 200; sabit mod: istenen sayı kadar
      if ((desiredCount === null && unique.length >= 200) || (desiredCount !== null && unique.length >= desiredCount)) break;
    }
    return unique;
  } catch (error: any) {
    console.error("AI kart üretimi hatası:", error);
    
    // API key eksik ise özel hata mesajı
    if (!getOpenRouterApiKey()) {
      throw new Error("AI servisi yapılandırılmamış. Lütfen yöneticiye başvurun.");
    }
    
    // Network hataları için
    if (error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT') {
      throw new Error("AI servisine bağlanılamadı. İnternet bağlantınızı kontrol edin.");
    }
    
    // JSON parsing hataları için özel mesaj
    if (typeof error.message === 'string' && error.message.includes('JSON')) {
      throw new Error("AI yanıtı işlenirken hata oluştu. Tekrar deneyiniz.");
    }
    
    const errorMessage = error.message || "Bilinmeyen hata";
    throw new Error(`Kartlar üretilirken bir hata oluştu: ${errorMessage}`);
  }
}

// Yardımcılar

function normalizeWhitespace(text: string): string {
  return (text || '')
    .replace(/\r/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/\u00A0/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s+/g, ' ')
    .trim();
}

function chunkText(text: string, targetChars = 1800): string[] {
  if (!text) return [];
  if (text.length <= targetChars) return [text];

  // Önce paragraflara böl
  const paragraphs = text.split(/\n\n+/);
  const chunks: string[] = [];
  let current = '';

  const pushCurrent = () => {
    if (current.trim()) {
      chunks.push(current.trim());
      current = '';
    }
  };

  for (const para of paragraphs) {
    // Paragraf çok uzunsa cümlelere böl
    if (para.length > targetChars * 1.2) {
      const sentences = para.split(/(?<=[.!?])\s+/);
      for (const s of sentences) {
        if ((current + ' ' + s).trim().length > targetChars) {
          pushCurrent();
        }
        current = (current ? current + ' ' : '') + s;
      }
      continue;
    }

    if ((current + '\n\n' + para).trim().length > targetChars) {
      pushCurrent();
    }
    current = (current ? current + '\n\n' : '') + para;
  }
  pushCurrent();

  // Eğer hâlâ bazı chunk'lar çok uzunsa, kaba bölme
  const flattened: string[] = [];
  for (const c of chunks) {
    if (c.length <= targetChars * 1.5) {
      flattened.push(c);
    } else {
      for (let i = 0; i < c.length; i += targetChars) {
        flattened.push(c.slice(i, i + targetChars));
      }
    }
  }
  return flattened;
}

async function callModelForFlashcards(params: {
  text: string;
  desiredCount: number | null;
  model: string;
  temperature?: number;
  maxTokens?: number;
}): Promise<FlashcardGeneration[]> {
  const { text, desiredCount, model, temperature = 0.5, maxTokens = 1500 } = params;

  const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      'Authorization': `Bearer ${getOpenRouterApiKey()}`,
        'HTTP-Referer': 'https://replit.com',
        'X-Title': 'Flashcard Generator'
      },
      body: JSON.stringify({
      model,
        messages: [
          {
          role: 'system',
          content: `Sen bir eğitim uzmanısın. Verilen metinden öğretici soru-cevap (flashcard) üret.
          Sadece açık, net ve kısa soru-cevaplar oluştur. Konu dışına çıkma.`
        },
        desiredCount === null
          ? {
              role: 'user',
              content: `Aşağıdaki metinden mümkün olduğunca çok (maksimum 200) öğretici soru-cevap çifti üret.
              Lütfen tekrar eden veya çox bənzər kartlar üretmə.
              Yanıtın sadece geçerli JSON olsun, açıklama ekleme.
              Format:
              {"flashcards": [{"question": "...", "answer": "..."}]}

              Metin:\n\n${text}`,
            }
          : {
              role: 'user',
              content: `Aşağıdaki metinden en fazla ${desiredCount} adet soru-cevap çifti üret.
              Yanıtın sadece geçerli JSON olsun, açıklama ekleme.
              Format:
              {"flashcards": [{"question": "...", "answer": "..."}]}

              Metin:\n\n${text}`,
            }
      ],
      temperature,
      max_tokens: maxTokens,
      })
    });

  const responseData = (await response.json()) as OpenRouterResponse & { error?: { message?: string } };
    if (!response.ok) {
      console.error('OpenRouter API error:', responseData);
      const errorMessage = responseData.error?.message 
        ? `OpenRouter API error: ${responseData.error.message}` 
        : `OpenRouter API error: ${response.status} ${response.statusText}`;
      throw new Error(errorMessage);
    }

  // Yanıt metnini al ve kartları çıkar
  const raw = responseData?.choices?.[0]?.message?.content || '';
  const parsed = parseFlashcardsFromRawContent(raw);
  return parsed;
}

function parseFlashcardsFromRawContent(rawContent: string): FlashcardGeneration[] {
  let content = (rawContent || '').trim();
  if (!content) return [];

  try {
          // Markdown kod blokları varsa temizle
          if (content.startsWith('```')) {
            content = content.replace(/```(?:json)?\s*/g, '').replace(/```\s*$/g, '');
          }
          
          // Ekstra metin varsa JSON kısmını çıkar
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            content = jsonMatch[0];
          }
          
    // Unicode normalize + dil özel karakter koruma
          content = content.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
          content = content.replace(/ə/g, 'ə').replace(/Ə/g, 'Ə');
          content = content.replace(/ı/g, 'ı').replace(/İ/g, 'İ');
          content = content.replace(/ş/g, 'ş').replace(/Ş/g, 'Ş');
          content = content.replace(/ç/g, 'ç').replace(/Ç/g, 'Ç');
          content = content.replace(/ğ/g, 'ğ').replace(/Ğ/g, 'Ğ');
          content = content.replace(/ü/g, 'ü').replace(/Ü/g, 'Ü');
          content = content.replace(/ö/g, 'ö').replace(/Ö/g, 'Ö');
          
    // JSON temizliği
    content = content.replace(/–/g, '-').replace(/—/g, '-').replace(/…/g, '...');
    content = content.replace(/,(\s*[}\]])/g, '$1');
    content = content.replace(/\\n/g, ' ').replace(/\n/g, ' ').replace(/\r/g, '').replace(/\t/g, ' ');
    content = content.replace(/\s+/g, ' ').trim();

    let parsed: any;
          try {
            parsed = JSON.parse(content);
          } catch (parseError) {
      // Kesik JSON düzeltme
              let fixed = content;
              const startIndex = fixed.indexOf('{');
      if (startIndex >= 0) fixed = fixed.substring(startIndex);
              if (!fixed.endsWith('}')) {
        if (fixed.includes('"answer":') && !fixed.endsWith('"')) fixed += '"';
        if (fixed.includes('"flashcards"')) fixed += '\n    }\n  ]\n}'; else fixed += '}';
      }
      fixed = fixed.replace(/–/g, '-').replace(/—/g, '-');
      fixed = fixed.replace(/\n|\r|\t/g, ' ').replace(/\s+/g, ' ');
      fixed = fixed.replace(/,(\s*[}\]])/g, '$1');
      parsed = JSON.parse(fixed);
    }

    let flashcardsData: any[] = [];
    if (parsed && Array.isArray(parsed.flashcards)) {
            flashcardsData = parsed.flashcards;
    } else if (Array.isArray(parsed)) {
              flashcardsData = parsed;
    } else {
      // Regex fallback
      const cardMatches = content.match(/"question"\s*:\s*"[^"]*",?\s*"answer"\s*:\s*"[^"]*"/g) || [];
      flashcardsData = cardMatches.map((m) => {
        const q = m.match(/"question"\s*:\s*"([^"]*)"/);
        const a = m.match(/"answer"\s*:\s*"([^"]*)"/);
        return { question: q ? q[1] : '', answer: a ? a[1] : '' };
      });
    }

    return (flashcardsData || [])
      .filter((c: any) => c && c.question && c.answer)
      .map((c: any) => ({ question: String(c.question), answer: String(c.answer) }));
  } catch (e) {
    console.error('JSON ayrıştırma hatası (parseFlashcardsFromRawContent):', e);
    return [];
  }
}