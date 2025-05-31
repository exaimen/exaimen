// FSRS Algorithm Implementation
// Based on https://github.com/open-spaced-repetition/fsrs4anki

export interface FSRSParams {
  w: number[];
  requestRetention: number;
  maximumInterval: number;
}

export interface FSRSCard {
  due: Date;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  state: CardState;
  last_review?: Date;
}

export enum Rating {
  Again = 1,
  Hard = 2,
  Good = 3,
  Easy = 4
}

export enum CardState {
  New = 0,
  Learning = 1,
  Review = 2,
  Relearning = 3
}

export interface ReviewResult {
  card: FSRSCard;
  log: ReviewLog;
}

export interface ReviewLog {
  rating: Rating;
  state: CardState;
  due: Date;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  review: Date;
}

export class FSRS {
  private params: FSRSParams;
  private DECAY: number;
  private FACTOR: number;

  constructor(params?: Partial<FSRSParams>) {
    // Default FSRS parameters
    this.params = {
      w: [0.2172, 1.1771, 3.2602, 16.1507, 7.0114, 0.57, 2.0966, 0.0069, 1.5261, 0.112, 1.0178, 1.849, 0.1133, 0.3127, 2.2934, 0.2191, 3.0004, 0.7536, 0.3332, 0.1437, 0.2],
      requestRetention: 0.9,
      maximumInterval: 36500,
      ...params
    };
    
    this.DECAY = -this.params.w[20];
    this.FACTOR = Math.pow(0.9, 1 / this.DECAY) - 1;
  }

  private constrainDifficulty(difficulty: number): number {
    return Math.min(Math.max(Number(difficulty.toFixed(2)), 1), 10);
  }

  private forgettingCurve(elapsedDays: number, stability: number): number {
    return Math.pow(1 + this.FACTOR * elapsedDays / stability, this.DECAY);
  }

  private initDifficulty(rating: Rating): number {
    return this.constrainDifficulty(this.params.w[4] - (rating - 3) * this.params.w[5]);
  }

  private initStability(rating: Rating): number {
    return Math.max(this.params.w[rating - 1], 0.1);
  }

  private nextInterval(stability: number): number {
    const newInterval = stability / this.FACTOR * (Math.pow(this.params.requestRetention, 1 / this.DECAY) - 1);
    return Math.min(Math.max(Math.round(newInterval), 1), this.params.maximumInterval);
  }

  private nextDifficulty(d: number, rating: Rating): number {
    let nextD = d;
    if (rating === Rating.Again) {
      nextD = d + this.params.w[6];
    } else if (rating === Rating.Hard) {
      nextD = d - this.params.w[7];
    } else if (rating === Rating.Good) {
      nextD = d - this.params.w[8];
    } else if (rating === Rating.Easy) {
      nextD = d - this.params.w[9];
    }
    return this.constrainDifficulty(nextD);
  }

  private meanReversion(init: number, current: number): number {
    return this.params.w[7] * init + (1 - this.params.w[7]) * current;
  }

  private nextRecallStability(d: number, s: number, r: number, rating: Rating): number {
    let hardPenalty = 1;
    if (rating === Rating.Hard) {
      hardPenalty = this.params.w[15];
    }
    let easyBonus = 1;
    if (rating === Rating.Easy) {
      easyBonus = this.params.w[16];
    }
    return s * (1 + Math.exp(this.params.w[10]) * 
      (11 - d) * 
      Math.pow(s, -this.params.w[11]) * 
      (Math.exp((1 - r) * this.params.w[12]) - 1) * 
      hardPenalty * 
      easyBonus);
  }

  private nextForgetStability(d: number, s: number, r: number): number {
    return this.params.w[13] * Math.pow(d, -this.params.w[14]) * Math.pow(s + 1, this.params.w[15]) * Math.exp((1 - r) * this.params.w[16]);
  }

  public createEmptyCard(now: Date = new Date()): FSRSCard {
    return {
      due: new Date(now),
      stability: 0,
      difficulty: 0,
      elapsed_days: 0,
      scheduled_days: 0,
      reps: 0,
      lapses: 0,
      state: CardState.New
    };
  }

  public review(card: FSRSCard, rating: Rating, now: Date = new Date()): ReviewResult {
    const reviewedCard = { ...card };
    let scheduled_days = 0;
    let stability = 0;
    let difficulty = 0;

    if (reviewedCard.state === CardState.New) {
      // New card
      reviewedCard.elapsed_days = 0;
      reviewedCard.scheduled_days = 0;
      reviewedCard.reps = 1;
      reviewedCard.lapses = 0;
      
      difficulty = this.initDifficulty(rating);
      stability = this.initStability(rating);
      
      if (rating === Rating.Again) {
        reviewedCard.state = CardState.Learning;
        scheduled_days = 0; // Will be rescheduled tomorrow
      } else {
        reviewedCard.state = CardState.Review;
        scheduled_days = this.nextInterval(stability);
      }
    } else {
      // Review card
      const elapsedDays = Math.max(0, Math.floor((now.getTime() - card.due.getTime()) / (24 * 60 * 60 * 1000)));
      reviewedCard.elapsed_days = elapsedDays;
      reviewedCard.reps += 1;
      
      const retrievability = this.forgettingCurve(elapsedDays, card.stability);
      
      if (rating === Rating.Again) {
        reviewedCard.lapses += 1;
        reviewedCard.state = CardState.Relearning;
        difficulty = this.nextDifficulty(card.difficulty, rating);
        stability = this.nextForgetStability(card.difficulty, card.stability, retrievability);
        scheduled_days = 0; // Will be rescheduled tomorrow
      } else {
        reviewedCard.state = CardState.Review;
        difficulty = this.nextDifficulty(card.difficulty, rating);
        stability = this.nextRecallStability(card.difficulty, card.stability, retrievability, rating);
        scheduled_days = this.nextInterval(stability);
      }
    }

    reviewedCard.difficulty = difficulty;
    reviewedCard.stability = stability;
    reviewedCard.scheduled_days = scheduled_days;
    reviewedCard.due = new Date(now.getTime() + scheduled_days * 24 * 60 * 60 * 1000);
    reviewedCard.last_review = new Date(now);

    const log: ReviewLog = {
      rating,
      state: reviewedCard.state,
      due: new Date(reviewedCard.due),
      stability,
      difficulty,
      elapsed_days: reviewedCard.elapsed_days,
      scheduled_days,
      review: new Date(now)
    };

    return { card: reviewedCard, log };
  }

  public getScheduling(card: FSRSCard, now: Date = new Date()): Record<string, ReviewResult> {
    return {
      again: this.review(card, Rating.Again, now),
      hard: this.review(card, Rating.Hard, now),
      good: this.review(card, Rating.Good, now),
      easy: this.review(card, Rating.Easy, now)
    };
  }
}