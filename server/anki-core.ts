/**
 * GERÇEK ANKİ ALGORİTMASI - Core Implementation
 * Orijinal Anki kodu temel alınarak yazılmıştır
 */

export interface AnkiCard {
  id: number;
  due: number;          // Unix timestamp
  ivl: number;          // Interval in days
  factor: number;       // Ease factor (2500 = 250%)
  reps: number;         // Number of reviews
  lapses: number;       // Number of times failed
  type: number;         // Card type: 0=new, 1=learning, 2=review
  queue: number;        // Queue: 0=new, 1=learning, 2=review, -1=suspended
  left: number;         // Steps left in learning
}

export interface AnkiDeck {
  newToday: number;
  revToday: number;
  lrnToday: number;
  timeToday: number;
}

/**
 * Gerçek Anki Scheduler Algoritması
 */
export class AnkiScheduler {
  // Learning steps (dakika cinsinden)
  private _lrnSteps = [1, 10];
  private _graduatingIvl = 1;    // Graduation interval (gün)
  private _easyIvl = 4;          // Easy interval (gün)
  private _startingFactor = 2500; // Starting ease factor
  
  /**
   * Kart cevaplandırıldığında scheduler'ı güncelle
   * @param card Anki kartı
   * @param ease Zorluk: 1=Again, 2=Hard, 3=Good, 4=Easy
   * @returns Güncellenmiş kart
   */
  answerCard(card: AnkiCard, ease: number): AnkiCard {
    const newCard = { ...card };
    
    if (newCard.queue === 1) {
      // Learning kartları için
      return this._answerLrnCard(newCard, ease);
    } else if (newCard.queue === 2) {
      // Review kartları için  
      return this._answerRevCard(newCard, ease);
    } else {
      // Yeni kartlar için
      return this._answerNewCard(newCard, ease);
    }
  }
  
  /**
   * Learning mode kartlarını işle
   */
  private _answerLrnCard(card: AnkiCard, ease: number): AnkiCard {
    const conf = this._lrnConf();
    
    if (ease === 1) {
      // Again - restart learning
      card.left = this._startingLeft(card);
      card.lapses++;
      return this._rescheduleLrnCard(card, conf);
    } else if (ease === 2) {
      // Hard - repeat current step
      return this._repeatStep(card, conf);
    } else if (ease === 3) {
      // Good - advance to next step
      card.left--;
      return this._rescheduleLrnCard(card, conf);
    } else {
      // Easy - graduate immediately
      return this._graduateCard(card, conf, true);
    }
  }
  
  /**
   * Review mode kartlarını işle
   */
  private _answerRevCard(card: AnkiCard, ease: number): AnkiCard {
    if (ease === 1) {
      // Again - back to learning
      card.lapses++;
      card.factor = Math.max(1300, card.factor - 200);
      return this._moveToLearning(card);
    } else {
      // Update ease factor
      if (ease === 2) {
        card.factor = Math.max(1300, card.factor - 150);
      } else if (ease === 4) {
        card.factor += 150;
      }
      
      // Calculate new interval
      card.ivl = this._nextRevIvl(card, ease);
      card.due = this._today() + card.ivl;
      card.queue = 2;
      card.type = 2;
    }
    
    card.reps++;
    return card;
  }
  
  /**
   * Yeni kartları işle
   */
  private _answerNewCard(card: AnkiCard, ease: number): AnkiCard {
    card.reps++;
    card.factor = this._startingFactor;
    
    if (ease === 4) {
      // Easy - skip learning
      card.ivl = this._easyIvl;
      card.due = this._today() + card.ivl;
      card.queue = 2;
      card.type = 2;
    } else {
      // Enter learning mode
      card.left = this._startingLeft(card);
      card.queue = 1;
      card.type = 1;
      return this._rescheduleLrnCard(card, this._lrnConf());
    }
    
    return card;
  }
  
  /**
   * Learning kartını yeniden planla
   */
  private _rescheduleLrnCard(card: AnkiCard, conf: any): AnkiCard {
    if (card.left <= 0) {
      // Graduate
      return this._graduateCard(card, conf, false);
    } else {
      // Stay in learning
      const delay = this._delayForGrade(conf, card.left);
      card.due = Date.now() + (delay * 60 * 1000); // Convert to milliseconds
      card.queue = 1;
      card.type = 1;
    }
    return card;
  }
  
  /**
   * Kartı mezun et
   */
  private _graduateCard(card: AnkiCard, conf: any, early: boolean): AnkiCard {
    if (early) {
      card.ivl = this._easyIvl;
    } else {
      card.ivl = this._graduatingIvl;
    }
    
    card.due = this._today() + card.ivl;
    card.queue = 2;
    card.type = 2;
    card.left = 0;
    
    return card;
  }
  
  /**
   * Kartı learning'e geri gönder
   */
  private _moveToLearning(card: AnkiCard): AnkiCard {
    card.queue = 1;
    card.type = 3; // Relearning
    card.left = this._startingLeft(card);
    return this._rescheduleLrnCard(card, this._lrnConf());
  }
  
  /**
   * Review intervalini hesapla
   */
  private _nextRevIvl(card: AnkiCard, ease: number): number {
    const delay = this._daysLate(card);
    const factor = card.factor / 1000.0;
    let ivl = card.ivl;
    
    if (ease === 2) {
      // Hard
      ivl = Math.max(1, Math.round(ivl * 1.2));
    } else if (ease === 3) {
      // Good
      ivl = Math.round(ivl * factor);
    } else if (ease === 4) {
      // Easy
      ivl = Math.round(ivl * factor * 1.3);
    }
    
    return Math.max(1, ivl);
  }
  
  /**
   * Helper methods
   */
  private _today(): number {
    return Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  }
  
  private _daysLate(card: AnkiCard): number {
    return Math.max(0, this._today() - card.due);
  }
  
  private _startingLeft(card: AnkiCard): number {
    return this._lrnSteps.length;
  }
  
  private _lrnConf(): any {
    return {
      steps: this._lrnSteps,
      graduatingIvl: this._graduatingIvl,
      easyIvl: this._easyIvl
    };
  }
  
  private _delayForGrade(conf: any, left: number): number {
    const stepIndex = conf.steps.length - left;
    return conf.steps[stepIndex] || 1;
  }
  
  private _repeatStep(card: AnkiCard, conf: any): AnkiCard {
    const delay = this._delayForGrade(conf, card.left);
    card.due = Date.now() + (delay * 60 * 1000);
    return card;
  }
}

/**
 * Flashcard'ı Anki formatına çevir
 */
export function toAnkiCard(flashcard: any): AnkiCard {
  const today = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  
  return {
    id: flashcard.id,
    due: today,
    ivl: 1,
    factor: 2500,
    reps: flashcard.reviewCount || 0,
    lapses: flashcard.hardCount || 0,
    type: 0, // New card
    queue: 0, // New queue
    left: 0
  };
}

/**
 * Anki kartını flashcard formatına çevir
 */
export function fromAnkiCard(ankiCard: AnkiCard, originalFlashcard: any): any {
  let nextReviewDate: Date;
  
  if (ankiCard.queue === 1) {
    // Learning kartları - due değeri millisecond timestamp
    nextReviewDate = new Date(ankiCard.due);
  } else {
    // Review kartları - due değeri gün cinsinden
    const msPerDay = 1000 * 60 * 60 * 24;
    nextReviewDate = new Date(ankiCard.due * msPerDay);
  }
  
  // Geçersiz tarih kontrolü
  if (isNaN(nextReviewDate.getTime())) {
    nextReviewDate = new Date(Date.now() + 2 * 60 * 1000); // 2 dakika sonra
  }
  
  return {
    ...originalFlashcard,
    nextReviewDate,
    streak: ankiCard.reps,
    reviewCount: (originalFlashcard.reviewCount || 0) + 1,
    hardCount: ankiCard.lapses
  };
}