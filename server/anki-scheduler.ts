// Anki-inspired Session Management Algorithm
// Based on Anki's scheduler/answering logic

export interface SessionCard {
  id: number;
  hardCount: number;
  easyCount: number;
  sessionEasyCount: number; // Easy count within current session
  needsConfirmation: boolean;
  addedToSessionAt: Date;
}

export interface SessionState {
  originalCards: SessionCard[];
  activeCards: SessionCard[];
  completedCards: number[];
  currentIndex: number;
  isSessionActive: boolean;
}

export class AnkiSessionScheduler {
  private sessionState: SessionState;

  constructor() {
    this.sessionState = {
      originalCards: [],
      activeCards: [],
      completedCards: [],
      currentIndex: 0,
      isSessionActive: false
    };
  }

  startSession(cards: { id: number; hardCount: number; easyCount: number }[]): void {
    this.sessionState = {
      originalCards: cards.map(card => ({
        ...card,
        sessionEasyCount: 0,
        needsConfirmation: false,
        addedToSessionAt: new Date()
      })),
      activeCards: cards.map(card => ({
        ...card,
        sessionEasyCount: 0,
        needsConfirmation: false,
        addedToSessionAt: new Date()
      })),
      completedCards: [],
      currentIndex: 0,
      isSessionActive: true
    };
    
    console.log(`📚 Session started with ${cards.length} cards`);
  }

  getCurrentCard(): SessionCard | null {
    if (!this.sessionState.isSessionActive || 
        this.sessionState.currentIndex >= this.sessionState.activeCards.length) {
      return null;
    }
    
    return this.sessionState.activeCards[this.sessionState.currentIndex];
  }

  processAnswer(cardId: number, isHard: boolean, serverHardCount: number, serverEasyCount: number): {
    shouldRemoveFromSession: boolean;
    shouldMoveToNext: boolean;
    nextCardId: number | null;
    sessionComplete: boolean;
  } {
    const cardIndex = this.sessionState.activeCards.findIndex(c => c.id === cardId);
    if (cardIndex === -1) {
      console.warn(`Card ${cardId} not found in active session`);
      return { shouldRemoveFromSession: false, shouldMoveToNext: true, nextCardId: null, sessionComplete: false };
    }

    const card = this.sessionState.activeCards[cardIndex];
    
    if (isHard) {
      // Mark card as needing confirmation
      card.needsConfirmation = true;
      console.log(`🔴 Card ${cardId} marked hard - needs confirmation`);
      
      return { shouldRemoveFromSession: false, shouldMoveToNext: true, nextCardId: this.getNextCardId(), sessionComplete: false };
    } else {
      // Easy answer
      card.sessionEasyCount++;
      
      // Use server data to determine if card should be removed
      const totalHardCount = serverHardCount;
      const totalEasyCount = serverEasyCount;
      
      let shouldRemove = false;
      
      if (totalHardCount === 0) {
        // Never marked hard - remove immediately
        shouldRemove = true;
        console.log(`✅ Card ${cardId} removed - never marked hard`);
      } else if (totalHardCount >= 1 && totalHardCount <= 2) {
        // 1-2 hard: needs 1 easy to remove
        shouldRemove = card.sessionEasyCount >= 1;
        console.log(`✅ Card ${cardId} ${shouldRemove ? 'removed' : 'kept'} - hard count: ${totalHardCount}, session easy: ${card.sessionEasyCount}/1`);
      } else {
        // 3+ hard: needs 2 consecutive easy to remove
        shouldRemove = card.sessionEasyCount >= 2;
        console.log(`✅ Card ${cardId} ${shouldRemove ? 'removed' : 'kept'} - hard count: ${totalHardCount}, session easy: ${card.sessionEasyCount}/2`);
      }

      if (shouldRemove) {
        // Remove card from active session
        this.sessionState.activeCards.splice(cardIndex, 1);
        this.sessionState.completedCards.push(cardId);
        
        // Adjust current index if necessary
        if (this.sessionState.currentIndex >= cardIndex && this.sessionState.currentIndex > 0) {
          this.sessionState.currentIndex--;
        }
        
        // Check if session is complete
        const sessionComplete = this.sessionState.activeCards.length === 0;
        
        return { 
          shouldRemoveFromSession: true, 
          shouldMoveToNext: !sessionComplete, 
          nextCardId: sessionComplete ? null : this.getNextCardId(),
          sessionComplete 
        };
      } else {
        return { shouldRemoveFromSession: false, shouldMoveToNext: true, nextCardId: this.getNextCardId(), sessionComplete: false };
      }
    }
  }

  moveToNext(): number | null {
    if (!this.sessionState.isSessionActive || this.sessionState.activeCards.length === 0) {
      return null;
    }

    // Move to next card with round-robin
    this.sessionState.currentIndex = (this.sessionState.currentIndex + 1) % this.sessionState.activeCards.length;
    
    return this.getCurrentCard()?.id || null;
  }

  private getNextCardId(): number | null {
    if (this.sessionState.activeCards.length === 0) {
      return null;
    }
    
    const nextIndex = (this.sessionState.currentIndex + 1) % this.sessionState.activeCards.length;
    return this.sessionState.activeCards[nextIndex]?.id || null;
  }

  getSessionState(): SessionState {
    return { ...this.sessionState };
  }

  endSession(): void {
    console.log(`📚 Session ended - completed ${this.sessionState.completedCards.length} cards`);
    this.sessionState = {
      originalCards: [],
      activeCards: [],
      completedCards: [],
      currentIndex: 0,
      isSessionActive: false
    };
  }

  isActive(): boolean {
    return this.sessionState.isSessionActive;
  }

  getRemainingCardCount(): number {
    return this.sessionState.activeCards.length;
  }
}

// Global session scheduler instance
export const sessionScheduler = new AnkiSessionScheduler();