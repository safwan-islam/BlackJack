class Card {
  constructor(suit, value) {
    this.suit = suit;
    this.value = value;
    this.faceDown = false;
  }

  get numericValue() {
    if (['J', 'Q', 'K'].includes(this.value)) return 10;
    if (this.value === 'A') return 11;
    return parseInt(this.value);
  }

  get isRed() {
    return this.suit === '♥' || this.suit === '♦';
  }
}

class Deck {
  constructor(numDecks = 6) {
    this.numDecks = numDecks;
    this.cards = [];
    this.reset();
  }

  reset() {
    const suits = ['♠', '♥', '♦', '♣'];
    const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    this.cards = [];
    for (let d = 0; d < this.numDecks; d++) {
      for (const suit of suits) {
        for (const value of values) {
          this.cards.push(new Card(suit, value));
        }
      }
    }
    this._shuffle();
  }

  _shuffle() {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  deal(faceDown = false) {
    if (this.cards.length < 52) this.reset();
    const card = this.cards.pop();
    card.faceDown = faceDown;
    return card;
  }

  get remaining() {
    return this.cards.length;
  }
}