/* global Game, UI */

let game = new Game();

const CHIP_VALUES = [5, 10, 25, 50, 100, 500];

function refresh() {
  UI.renderAll();
  UI.setChips(game.chips);
  UI.setBet(game.bet);
}

function onPlaceBet(amount) {
  if (game.placeBet(amount)) {
    refresh();
    document.getElementById('deal-btn').disabled = false;
  }
}

function onClearBet() {
  game.clearBet();
  refresh();
  document.getElementById('deal-btn').disabled = true;
}

async function onDeal() {
  UI.hideMessage();
  if (!game.deal()) return;

  UI.setButtons('');
  refresh(); // hide dealer count while hole card is down

  await delay(300);
  game.startPlaying();

  if (game.state === 'dealer') {
    await runDealerSequence();
  } else {
    UI.setButtons('playing');
    refresh();
  }
}

async function onHit() {
  UI.setButtons('');
  game.hit();
  refresh();
  await delay(200);

  if (game.state === 'result') {
    await showResult();
  } else {
    UI.setButtons('playing');
  }
}

async function onStand() {
  UI.setButtons('');
  game.stand();
  await runDealerSequence();
}

async function onDoubleDown() {
  UI.setButtons('');
  game.doubleDown();
  refresh();
  await delay(300);

  if (game.state === 'result') {
    await showResult();
  } else if (game.state === 'dealer') {
    await runDealerSequence();
  }
}

async function runDealerSequence() {
  game.revealDealer();
  refresh(); // show dealer hole card
  await delay(500);

  while (game.state === 'dealer') {
    const drew = game.dealerDrawNext();
    refresh();
    if (drew) await delay(600);
  }

  await showResult();
}

async function showResult() {
  const result = game.collectAndReset();
  if (!result) return;

  const typeMap = { bust: 'lose', blackjack: 'blackjack', win: 'win', lose: 'lose', push: 'push' };
  UI.showMessage(result.label, typeMap[result.outcome] || '');
  UI.animatePayout(result.payout, result.outcome);
  UI.setChips(game.chips);
  UI.setBet(game.bet);
  UI.setButtons('result');
}

function onNextHand() {
  UI.hideMessage();
  UI.setButtons('betting');
  refresh();
  document.getElementById('deal-btn').disabled = game.bet === 0;
}

function onRebuy() {
  game.rebuy();
  UI.hideMessage();
  UI.setButtons('betting');
  refresh();
  document.getElementById('deal-btn').disabled = true;
}

function onResetBalance() {
  game.chips += 1000 - (game.chips + game.bet); // snap chips back to 1000, refund any pending bet
  game.bet = 0;
  UI.setButtons('betting');
  refresh();
  document.getElementById('deal-btn').disabled = true;
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// ── Bootstrap ──────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  // Chip buttons
  const chipRow = document.getElementById('chip-row');
  for (const val of CHIP_VALUES) {
    const btn = document.createElement('button');
    btn.className = 'chip-btn';
    btn.dataset.value = val;
    btn.innerHTML = `<span class="chip-label">$${val}</span>`;
    btn.addEventListener('click', () => onPlaceBet(val));
    chipRow.appendChild(btn);
  }

  document.getElementById('clear-btn').addEventListener('click', onClearBet);
  document.getElementById('reset-balance-btn').addEventListener('click', onResetBalance);
  document.getElementById('deal-btn').addEventListener('click', onDeal);
  document.getElementById('hit-btn').addEventListener('click', onHit);
  document.getElementById('stand-btn').addEventListener('click', onStand);
  document.getElementById('double-btn').addEventListener('click', onDoubleDown);
  document.getElementById('next-btn').addEventListener('click', onNextHand);
  document.getElementById('rebuy-btn').addEventListener('click', onRebuy);

  // Initial state
  UI.setButtons('betting');
  UI.setChips(game.chips);
  UI.setBet(0);
  document.getElementById('deal-btn').disabled = true;
});