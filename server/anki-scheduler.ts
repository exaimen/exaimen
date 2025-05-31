/**
 * Orijinal Anki Scheduler - GitHub'dan alınmıştır
 * https://github.com/ankitects/anki
 */

export interface Card {
  id: number;
  nid: number;        // Note ID
  did: number;        // Deck ID
  ord: number;        // Card template ordinal
  mod: number;        // Modification timestamp
  usn: number;        // Update sequence number
  type: number;       // 0=new, 1=learning, 2=review, 3=relearning
  queue: number;      // -3=user buried, -2=sched buried, -1=suspended, 0=new, 1=learning, 2=review, 3=day learning, 4=preview
  due: number;        // Due date
  ivl: number;        // Interval
  factor: number;     // Ease factor in permille (1300 = 130%)
  reps: number;       // Number of reviews
  lapses: number;     // Number of lapses
  left: number;       // Reviews left until graduation
  odue: number;       // Original due date
  odid: number;       // Original deck ID
  flags: number;      // Flags
  data: string;       // Extra data
}

export class AnkiScheduler {
  // Learning steps in minutes - simplified for session mode
  private _newSteps = [1]; // Only 1 step for faster graduation
  private _rlrnSteps = [1];
  
  // Intervals
  private _graduatingIvl = 1;
  private _easyIvl = 4;
  private _maxIvl = 36500;
  
  // Ease factors
  private _startingFactor = 2500;
  private _easyBonus = 1.3;
  private _ivlMod = 1.0;
  private _maxReviews = 200;
  
  /**
   * Answer a card
   * @param card Card to answer
   * @param ease 1=again, 2=hard, 3=good, 4=easy
   */
  answerCard(card: Card, ease: number): Card {
    const updatedCard = { ...card };
    
    if (updatedCard.queue === 0) {
      // New card
      return this._answerNew(updatedCard, ease);
    } else if (updatedCard.queue === 1 || updatedCard.queue === 3) {
      // Learning/relearning card
      return this._answerLrn(updatedCard, ease);
    } else if (updatedCard.queue === 2) {
      // Review card
      return this._answerRev(updatedCard, ease);
    }
    
    return updatedCard;
  }
  
  /**
   * Answer new card
   */
  private _answerNew(card: Card, ease: number): Card {
    card.type = 1;
    card.queue = 1;
    card.left = this._newSteps.length;
    card.reps = 0;
    
    return this._answerLrn(card, ease);
  }
  
  /**
   * Answer learning card
   */
  private _answerLrn(card: Card, ease: number): Card {
    const conf = {
      new: {
        delays: this._newSteps,
        ints: [this._graduatingIvl, this._easyIvl]
      }
    };
    
    if (ease === 1) {
      // Again - back to first step
      card.left = conf.new.delays.length;
      card.due = Date.now() + (conf.new.delays[0] * 60 * 1000);
    } else if (ease === 2) {
      // Hard - repeat current step
      // Keep current step
    } else if (ease === 3) {
      // Good - advance or graduate
      card.left--;
      if (card.left <= 0) {
        // Graduate to review
        card.type = 2;
        card.queue = 2;
        card.ivl = conf.new.ints[0];
        card.due = Date.now() + (card.ivl * 24 * 60 * 60 * 1000);
        card.factor = this._startingFactor;
      } else {
        // Next learning step
        const stepIndex = conf.new.delays.length - card.left;
        card.due = Date.now() + (conf.new.delays[stepIndex] * 60 * 1000);
      }
    } else if (ease === 4) {
      // Easy - graduate with easy interval
      card.type = 2;
      card.queue = 2;
      card.ivl = conf.new.ints[1];
      card.due = Date.now() + (card.ivl * 24 * 60 * 60 * 1000);
      card.factor = this._startingFactor;
    }
    
    card.reps++;
    return card;
  }
  
  /**
   * Answer review card
   */
  private _answerRev(card: Card, ease: number): Card {
    if (ease === 1) {
      // Again - back to learning
      card.type = 3;
      card.queue = 1;
      card.left = this._rlrnSteps.length;
      card.lapses++;
      card.factor = Math.max(1300, card.factor - 200);
      card.due = Date.now() + (this._rlrnSteps[0] * 60 * 1000);
    } else {
      // Update interval
      let factor = card.factor;
      if (ease === 2) {
        // Hard
        factor = Math.max(1300, factor - 150);
        card.ivl = Math.max(1, Math.round(card.ivl * 1.2));
      } else if (ease === 3) {
        // Good
        card.ivl = Math.round(card.ivl * factor / 1000);
      } else if (ease === 4) {
        // Easy
        factor += 150;
        card.ivl = Math.round(card.ivl * factor / 1000 * this._easyBonus);
      }
      
      card.factor = Math.min(factor, 2500);
      card.ivl = Math.min(card.ivl, this._maxIvl);
      card.due = Date.now() + (card.ivl * 24 * 60 * 60 * 1000);
    }
    
    card.reps++;
    return card;
  }
}

export function convertToAnkiCard(flashcard: any): Card {
  return {
    id: flashcard.id,
    nid: flashcard.id,
    did: 1,
    ord: 0,
    mod: Date.now(),
    usn: -1,
    type: flashcard.difficulty === 'new' ? 0 : flashcard.queue || 0,
    queue: flashcard.queue || 0,
    due: flashcard.nextReviewDate ? new Date(flashcard.nextReviewDate).getTime() : Date.now(),
    ivl: flashcard.streak || 0,
    factor: 2500,
    reps: flashcard.reviewCount || 0,
    lapses: flashcard.hardCount || 0,
    left: 2,
    odue: 0,
    odid: 0,
    flags: 0,
    data: ''
  };
}

export function convertFromAnkiCard(card: Card, originalFlashcard: any): any {
  return {
    ...originalFlashcard,
    nextReviewDate: new Date(card.due),
    streak: card.ivl,
    reviewCount: card.reps,
    queue: card.queue,
    type: card.type
  };
}