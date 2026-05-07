class Game {
  constructor() {
    this.deck = new Deck(6);
    this.playerHand = [];
    this.dealerHand = [];
    this.chips = 1000;
    this.bet = 0;
    this.state = 'betting'; // betting | dealing | playing | dealer | result
    this.result = null;
  }

  placeBet(amount) {
    if (this.state !== 'betting') return false;
    if (amount > this.chips || this.chips <= 0) return false;
    const actual = Math.min(amount, this.chips);
    this.bet += actual;
    this.chips -= actual;
    return true;
  }

  clearBet() {
    if (this.state !== 'betting') return;
    this.chips += this.bet;
    this.bet = 0;
  }

  deal() {
    if (this.state !== 'betting' || this.bet === 0) return false;
    this.playerHand = [];
    this.dealerHand = [];
    this.result = null;
    this.state = 'dealing';

    this.playerHand.push(this.deck.deal());
    this.dealerHand.push(this.deck.deal());
    this.playerHand.push(this.deck.deal());
    this.dealerHand.push(this.deck.deal(true)); // dealer hole card face-down

    return true;
  }

  startPlaying() {
    if (this.state !== 'dealing') return;
    const playerVal = this.handValue(this.playerHand);
    if (playerVal === 21) {
      // Natural blackjack — go straight to dealer reveal
      this.state = 'dealer';
    } else {
      this.state = 'playing';
    }
  }

  hit() {
    if (this.state !== 'playing') return false;
    this.playerHand.push(this.deck.deal());
    if (this.handValue(this.playerHand) > 21) {
      this.state = 'result';
      this.result = this._calcResult();
    }
    return true;
  }

  stand() {
    if (this.state !== 'playing') return false;
    this.state = 'dealer';
    return true;
  }

  doubleDown() {
    if (this.state !== 'playing' || this.playerHand.length !== 2) return false;
    if (this.chips < this.bet) return false;
    this.chips -= this.bet;
    this.bet *= 2;
    this.playerHand.push(this.deck.deal());
    if (this.handValue(this.playerHand) > 21) {
      this.state = 'result';
      this.result = this._calcResult();
    } else {
      this.state = 'dealer';
    }
    return true;
  }

  canDoubleDown() {
    return this.state === 'playing'
      && this.playerHand.length === 2
      && this.chips >= this.bet;
  }

  revealDealer() {
    if (this.state !== 'dealer') return false;
    // Flip hole card
    if (this.dealerHand[1]) this.dealerHand[1].faceDown = false;
    return true;
  }

  dealerDrawNext() {
    if (this.state !== 'dealer') return false;
    if (this.handValue(this.dealerHand) < 17) {
      this.dealerHand.push(this.deck.deal());
      return true; // drew a card
    }
    this.state = 'result';
    this.result = this._calcResult();
    return false; // done drawing
  }

  _calcResult() {
    const pv = this.handValue(this.playerHand);
    const dv = this.handValue(this.dealerHand);
    const playerBJ = pv === 21 && this.playerHand.length === 2;
    const dealerBJ = dv === 21 && this.dealerHand.length === 2;

    if (pv > 21)                       return { outcome: 'bust',      label: 'Bust!',             payout: 0 };
    if (playerBJ && dealerBJ)          return { outcome: 'push',      label: 'Push — Both BJ',    payout: this.bet };
    if (playerBJ)                      return { outcome: 'blackjack', label: '🂡 Blackjack!',      payout: Math.floor(this.bet * 2.5) };
    if (dealerBJ)                      return { outcome: 'lose',      label: 'Dealer Blackjack',  payout: 0 };
    if (dv > 21)                       return { outcome: 'win',       label: 'Dealer Busts!',     payout: this.bet * 2 };
    if (pv > dv)                       return { outcome: 'win',       label: 'You Win!',          payout: this.bet * 2 };
    if (pv < dv)                       return { outcome: 'lose',      label: 'Dealer Wins',       payout: 0 };
    /* pv === dv */                     return { outcome: 'push',      label: 'Push',              payout: this.bet };
  }

  collectAndReset() {
    if (this.state !== 'result' || !this.result) return null;
    const r = this.result;
    this.chips += r.payout;
    this.bet = 0;
    this.state = 'betting';
    return r;
  }

  rebuy() {
    this.chips = 1000;
    this.bet = 0;
    this.state = 'betting';
    this.playerHand = [];
    this.dealerHand = [];
    this.result = null;
  }

  handValue(hand) {
    let total = 0;
    let aces = 0;
    for (const card of hand) {
      if (card.faceDown) continue;
      total += card.numericValue;
      if (card.value === 'A') aces++;
    }
    while (total > 21 && aces > 0) {
      total -= 10;
      aces--;
    }
    return total;
  }
}