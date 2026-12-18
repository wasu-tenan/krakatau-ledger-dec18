// Krakatau Ledger engine: turn flow, combat, keywords, and the rival's readable brain.
import { CARDS, RIVALS, MODES, deckFor } from "./cards.js";

export function makeRng(seed) {
  let s = (seed >>> 0) || 1883;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function newMatch(modeId, rivalIndex, seed) {
  const mode = MODES.find((m) => m.id === modeId) || MODES[0];
  const rival = RIVALS[rivalIndex % RIVALS.length];
  const rng = makeRng(seed);
  const you = side("You, the Toll-Runner", "🧭", mode.life, deckFor("ember", rng));
  const foe = side(rival.name, rival.face, rival.life, deckFor(rival.suit, rng));
  you.energyMax = mode.energy; you.energy = mode.energy;
  foe.energyMax = mode.energy; foe.energy = mode.energy;
  draw(you, 5); draw(foe, 4); // the Toll-Runner opens with one extra card
  return {
    mode, rival, rivalIndex, rng, you, foe,
    turn: 1, phase: "title", selected: null, log: [], coins: 0,
    intent: `${rival.name} is reading your ledger…`,
    gauntletWins: 0, over: null,
  };
}

function side(name, face, life, deck) {
  return { name, face, life, maxLife: life, deck, hand: [], board: [], energy: 1, energyMax: 1, played: 0 };
}

export function draw(who, n) {
  for (let i = 0; i < n; i++) {
    if (who.deck.length === 0) { who.life -= 2; continue; } // fatigue: the ledger bites
    if (who.hand.length < 7) who.hand.push(who.deck.pop());
  }
}

function log(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 7);
}

export function startTurn(state, who) {
  // Both captains gain +1 max energy per round; the rival's first turn stays at the opening value.
  const grows = who === state.you ? state.turn > 1 : state.turn > 1;
  who.energyMax = Math.min(8, who.energyMax + (grows ? 1 : 0));
  who.energy = who.energyMax;
  who.board.forEach((c) => { c.ready = true; });
  draw(who, 1);
}

export function playCard(state, who, foe, handIndex) {
  const card = who.hand[handIndex];
  if (!card || card.cost > who.energy || who.board.length >= 5) return null;
  who.hand.splice(handIndex, 1);
  who.energy -= card.cost;
  card.hp = card.guard;
  card.ready = card.keyword === "Surge";
  card.warded = card.keyword === "Ward";
  who.board.push(card);
  who.played++;
  log(state, `${who.name} plays ${card.name} (${card.power}/${card.guard}) for ${card.cost}⚡`);
  if (card.keyword === "Mend") { who.life = Math.min(who.maxLife, who.life + 3); log(state, `↳ ${card.name} mends 3 life`); }
  if (card.keyword === "Draw") { draw(who, 1); log(state, `↳ ${card.name} draws a card`); }
  if (card.keyword === "Rally") { who.board.forEach((c) => { if (c !== card) c.bonus++; }); log(state, `↳ ${card.name} rallies the board +1 power`); }
  if (card.keyword === "Blast") {
    foe.board.forEach((c) => damage(state, foe, c, 2));
    log(state, `↳ ${card.name} blasts every enemy card for 2`);
    sweep(state);
  }
  return card;
}

export function damage(state, owner, card, amount) {
  if (card.warded && amount > 0) {
    card.warded = false;
    log(state, `↳ ${card.name}'s Ward negates the damage`);
    return 0;
  }
  card.hp -= amount;
  return amount;
}

function sweep(state) {
  for (const who of [state.you, state.foe]) {
    const dead = who.board.filter((c) => c.hp <= 0);
    dead.forEach((c) => log(state, `✝ ${c.name} sinks beneath the strait`));
    who.board = who.board.filter((c) => c.hp > 0);
  }
}

export function attack(state, who, foe, attacker, target) {
  // target: a card on foe.board, or null for the rival's face
  if (!attacker.ready) return false;
  const guards = foe.board.filter((c) => c.keyword === "Guard");
  if (guards.length && (!target || target.keyword !== "Guard")) {
    log(state, `⛔ A Guard card blocks the way — attack it first`);
    return false;
  }
  attacker.ready = false;
  const power = attacker.power + attacker.bonus;
  if (target) {
    const before = target.hp;
    damage(state, foe, target, power);
    damage(state, who, attacker, target.power + target.bonus);
    if (attacker.keyword === "Pierce" && target.hp < 0) foe.life += target.hp;
    if (attacker.keyword === "Leech") who.life = Math.min(who.maxLife, who.life + power);
    log(state, `⚔ ${attacker.name} (${power}) strikes ${target.name} (${before}→${Math.max(0, target.hp)} guard)`);
  } else {
    foe.life -= power;
    if (attacker.keyword === "Leech") who.life = Math.min(who.maxLife, who.life + power);
    log(state, `⚔ ${attacker.name} hits ${foe.name} for ${power} — life ${Math.max(0, foe.life)}`);
    if (who === state.you) state.coins += power * 10;
  }
  sweep(state);
  checkEnd(state);
  return true;
}

export function checkEnd(state) {
  if (state.foe.life <= 0) state.over = "win";
  else if (state.you.life <= 0) state.over = "loss";
  if (state.over) state.phase = state.over;
  return state.over;
}

// The rival brain: greedy, legible, and announced one turn ahead as an intent line.
export function rivalTurn(state) {
  const { foe, you } = state;
  startTurn(state, foe);
  let guard = 0;
  while (guard++ < 6) {
    const affordable = foe.hand
      .map((c, i) => ({ c, i }))
      .filter(({ c }) => c.cost <= foe.energy && foe.board.length < 5)
      .sort((a, b) => (b.c.power + b.c.guard) - (a.c.power + a.c.guard));
    if (!affordable.length) break;
    playCard(state, foe, you, affordable[0].i);
    if (checkEnd(state)) return;
  }
  for (const card of [...foe.board]) {
    if (!card.ready || state.over) continue;
    const guards = you.board.filter((c) => c.keyword === "Guard");
    const killable = you.board.filter((c) => c.hp <= card.power + card.bonus)
      .sort((a, b) => (b.power) - (a.power))[0];
    if (guards.length) attack(state, foe, you, card, guards[0]);
    else if (killable && state.rival.skill >= 3 && card.power + card.bonus <= 4) attack(state, foe, you, card, killable);
    else attack(state, foe, you, card, null);
  }
  state.intent = describeIntent(state);
}

export function describeIntent(state) {
  const { foe } = state;
  const ready = foe.board.filter((c) => c.ready).length;
  const big = foe.hand.filter((c) => c.cost <= foe.energyMax + 1).sort((a, b) => b.cost - a.cost)[0];
  if (foe.life <= 8) return `Intent: ${foe.name} is desperate — expect face damage and Mend cards.`;
  if (big && big.cost >= 5) return `Intent: ${foe.name} is saving energy for ${big.name} (${big.power}/${big.guard}).`;
  if (ready >= 2) return `Intent: ${ready} enemy cards will strike next turn — play a Guard.`;
  return `Intent: ${foe.name} will develop the board and trade into your weakest card.`;
}

export function endPlayerTurn(state) {
  state.selected = null;
  rivalTurn(state);
  if (state.over) return;
  state.turn++;
  startTurn(state, state.you);
  log(state, `— Turn ${state.turn}: your move, Toll-Runner —`);
}

// A rich, fixed mid-game tableau for the table screenshot: real cards, real numbers.
export function stageTableShot(state) {
  const pick = (name) => {
    const base = CARDS.find((c) => c.name === name);
    return { ...base, uid: `shot-${name}`, hp: base.guard, ready: true, warded: base.keyword === "Ward", bonus: 0 };
  };
  state.phase = "play";
  state.turn = 7;
  state.you.life = 24; state.foe.life = 19;
  state.you.energy = 5; state.you.energyMax = 7;
  state.foe.energy = 2; state.foe.energyMax = 7;
  state.coins = 340;
  state.you.board = [pick("★ Captain Laras"), pick("Lava Tortoise"), pick("Tradewind Roc")];
  state.you.board[1].hp = 4;
  state.foe.board = [pick("★ Captain Sinta"), pick("Storm Lantern"), pick("Tide Serpent")];
  state.foe.board[0].hp = 2;
  state.you.hand = [pick("Krakatau Heart"), pick("Squall Witch"), pick("Pearl Clerk"), pick("Obsidian Smith"), pick("Kite Thief")];
  state.foe.hand = [pick("Abyssal Ledger"), pick("Harbour Seal"), pick("Brine Archer")];
  state.intent = "Intent: Admiral Sinta is saving energy for Abyssal Ledger (6/8) — race her or play a Guard.";
  state.log = [
    "⚔ Tradewind Roc hits Admiral Sinta for 4 — life 19",
    "↳ Captain Laras pierces 2 through Storm Lantern",
    "Admiral Sinta plays Tide Serpent (4/4) for 4⚡",
    "You, the Toll-Runner plays Lava Tortoise (3/6) for 4⚡",
    "— Turn 7: your move, Toll-Runner —",
  ];
  return state;
}
