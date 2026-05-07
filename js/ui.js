const UI = (() => {
  const $ = (id) => document.getElementById(id);

  function buildCardEl(card) {
    const el = document.createElement('div');
    el.className = 'card' + (card.faceDown ? ' face-down' : '') + (card.isRed && !card.faceDown ? ' red' : '');

    if (card.faceDown) {
      el.innerHTML = `<div class="card-back-pattern"></div>`;
    } else {
      const corner = `<span class="corner top-left"><span class="val">${card.value}</span><span class="suit">${card.suit}</span></span>`;
      const cornerBR = `<span class="corner bottom-right"><span class="val">${card.value}</span><span class="suit">${card.suit}</span></span>`;
      const center = `<span class="center-suit">${card.suit}</span>`;
      el.innerHTML = corner + center + cornerBR;
    }
    return el;
  }

  function renderHand(containerId, hand) {
    const container = $(containerId);
    const domCount = container.children.length;

    if (hand.length === 0 || domCount > hand.length) {
      // Reset: full clear and rebuild without animation
      container.innerHTML = '';
      for (const card of hand) container.appendChild(buildCardEl(card));
    } else {
      // Flip any existing card whose face-down status changed (dealer reveal)
      for (let i = 0; i < domCount; i++) {
        const card = hand[i];
        const el = container.children[i];
        if (!!el.classList.contains('face-down') !== card.faceDown) {
          const newEl = buildCardEl(card);
          newEl.classList.add('card-flip');
          container.replaceChild(newEl, el);
        }
      }
      // Append only brand-new cards
      for (let i = domCount; i < hand.length; i++) {
        const el = buildCardEl(hand[i]);
        el.classList.add('deal-in');
        el.style.animationDelay = `${(i - domCount) * 80}ms`;
        container.appendChild(el);
      }
    }

    const scoreEl = $(containerId + '-score');
    if (scoreEl) {
      const val = game.handValue(hand);
      scoreEl.textContent = val > 0 ? val : '';
    }
  }

  function renderAll() {
    renderHand('dealer-cards', game.dealerHand);
    renderHand('player-cards', game.playerHand);
  }

  function setChips(amount) {
    $('chip-count').textContent = `$${amount.toLocaleString()}`;
  }

  function setBet(amount) {
    $('bet-amount').textContent = amount > 0 ? `$${amount.toLocaleString()}` : '—';
  }

  function showMessage(text, type = '') {
    const el = $('message');
    el.textContent = text;
    el.className = 'message ' + type;
    el.classList.remove('hidden');
  }

  function hideMessage() {
    $('message').classList.add('hidden');
  }

  function setButtons(state) {
    const bettingControls = $('betting-controls');
    const gameControls = $('game-controls');
    const resultControls = $('result-controls');
    const dealBtn = $('deal-btn');
    const ddBtn = $('double-btn');

    bettingControls.classList.add('hidden');
    gameControls.classList.add('hidden');
    resultControls.classList.add('hidden');

    switch (state) {
      case 'betting':
        bettingControls.classList.remove('hidden');
        dealBtn.disabled = game.bet === 0;
        break;
      case 'playing':
        gameControls.classList.remove('hidden');
        ddBtn.disabled = !game.canDoubleDown();
        break;
      case 'result':
        resultControls.classList.remove('hidden');
        $('rebuy-btn').classList.toggle('hidden', game.chips > 0);
        break;
    }
  }

  function animatePayout(amount, type) {
    const el = document.createElement('div');
    el.className = 'payout-anim ' + type;
    el.textContent = (type === 'win' || type === 'blackjack') ? `+$${amount}` : (type === 'push' ? `=$${amount}` : `-$${game.bet}`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }

  return { renderAll, setChips, setBet, showMessage, hideMessage, setButtons, animatePayout };
})();