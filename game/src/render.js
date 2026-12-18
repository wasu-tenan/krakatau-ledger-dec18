// Krakatau Ledger rendering: title, table, win and loss screens as readable DOM cards.
import { SUITS, KEYWORDS, MODES, RIVALS, CARDS } from "./cards.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function cardHtml(card, opts = {}) {
  const suit = SUITS[card.suit];
  const cls = ["card", `suit-${card.suit}`, `rarity-${card.rarity}`,
    opts.selected ? "selected" : "", opts.ready ? "ready" : "",
    opts.playable ? "playable" : "", opts.faceDown ? "face-down" : "",
    card.captain ? "is-captain" : ""].join(" ");
  if (opts.faceDown) {
    return `<div class="${cls}" title="A card in the rival's hand"><div class="card-back">🌋<span>KRAKATAU<br>LEDGER</span></div></div>`;
  }
  const hp = opts.onBoard ? card.hp : card.guard;
  const power = card.power + (card.bonus || 0);
  return `<div class="${cls}" data-uid="${card.uid}" ${opts.action ? `data-action="${opts.action}" data-index="${opts.index}"` : ""}
      title="${esc(card.name)} — ${esc(KEYWORDS[card.keyword] || card.flavour)}">
    <div class="card-top"><span class="cost" title="Energy cost">${card.cost}⚡</span>
      <span class="suit-glyph" style="color:${suit.colour}">${suit.glyph}</span></div>
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-art" style="background:radial-gradient(circle at 50% 78%, ${suit.colour} 0 18%, ${suit.deep} 62%)">
      <span class="art-glyph">${suit.glyph}</span><span class="art-face">${card.captain ? "★" : suit.glyph}</span></div>
    <div class="card-key">${card.keyword ? `<b>${card.keyword}</b>` : `<i>${suit.name} suit</i>`}${card.warded ? " · 🛡Ward" : ""}</div>
    <div class="card-flavour">${esc(card.flavour)}</div>
    <div class="card-stats"><span class="power" title="Power">⚔ ${power}</span>
      <span class="guard ${opts.onBoard && hp < card.guard ? "hurt" : ""}" title="Guard">🛡 ${hp}</span></div>
  </div>`;
}

function captainHtml(who, state, isFoe) {
  const pips = Array.from({ length: who.energyMax }, (_, i) =>
    `<span class="pip ${i < who.energy ? "full" : ""}"></span>`).join("");
  return `<div class="captain ${isFoe ? "foe" : "you"}" ${isFoe ? 'data-action="face" title="Attack the rival directly"' : ""}>
    <div class="captain-face">${who.face}</div>
    <div class="captain-meta">
      <div class="captain-name">${esc(who.name)}</div>
      <div class="captain-sub">${isFoe ? esc(state.rival.title) : "Toll-Runner of Anyer · deck " + who.deck.length}</div>
      <div class="energy" title="Energy">${pips}<span>${who.energy}/${who.energyMax}⚡</span></div>
    </div>
    <div class="life" title="Life total">♥ ${Math.max(0, who.life)}<small>/${who.maxLife}</small></div>
  </div>`;
}

export function titleHtml(state) {
  const suitRow = Object.values(SUITS).map((s) =>
    `<span class="suit-chip" style="border-color:${s.colour};color:${s.colour}">${s.glyph} ${s.name} — ${s.motto}</span>`).join("");
  const keywords = Object.entries(KEYWORDS).map(([k, v]) => `<span><b>${k}</b> ${v}</span>`).join("");
  const modes = MODES.map((m, i) =>
    `<button class="mode-btn" data-action="mode" data-index="${i}"><b>${m.name}</b><small>${m.blurb}</small></button>`).join("");
  const rivals = RIVALS.map((r, i) =>
    `<button class="rival-chip ${i === state.rivalIndex ? "chosen" : ""}" data-action="rival" data-index="${i}" title="${esc(r.taunt)}">${r.face} ${r.name} ♥${r.life}</button>`).join("");
  const showcase = ["★ Captain Sinta", "Krakatau Heart", "★ Captain Raka", "Anak Krakatau"]
    .map((n) => cardHtml(CARDS.find((c) => c.name === n), {})).join("");
  return `<section class="screen title-screen">
    <div class="volcano" aria-hidden="true"><div class="smoke"></div><div class="cone"></div><div class="lava"></div></div>
    <h1>KRAKATAU <span>LEDGER</span></h1>
    <p class="tagline">Admiral Sinta holds the Sunda Strait toll for 9 ports — out-duel her with
      <b>36 named cards</b>, <b>4 suits</b>, <b>12 captains</b>, <b>9 keywords</b> and <b>3 modes</b>.</p>
    <div class="suit-row">${suitRow}</div>
    <div class="showcase">${showcase}</div>
    <div class="mode-row">${modes}</div>
    <div class="rival-row"><span>Choose your rival (6):</span>${rivals}</div>
    <div class="keyword-strip">${keywords}</div>
    <footer>36 cards · 4 suits · 12 captains · 6 rivals · 3 modes · 9 keywords · keys 1–7 play, Space ends turn, F strikes face, M mutes</footer>
  </section>`;
}

export function tableHtml(state) {
  const foeHand = state.foe.hand.map((c) => cardHtml(c, { faceDown: true })).join("");
  const foeBoard = state.foe.board.map((c, i) =>
    cardHtml(c, { onBoard: true, action: "target", index: i })).join("") || `<div class="empty-lane">rival board — empty</div>`;
  const yourBoard = state.you.board.map((c, i) =>
    cardHtml(c, { onBoard: true, ready: c.ready, selected: state.selected === c.uid, action: "attacker", index: i })).join("")
    || `<div class="empty-lane">your board — play a card from your hand</div>`;
  const yourHand = state.you.hand.map((c, i) =>
    cardHtml(c, { action: "hand", index: i, playable: c.cost <= state.you.energy && state.you.board.length < 5 })).join("");
  const log = state.log.map((line) => `<div>${esc(line)}</div>`).join("");
  return `<section class="screen table-screen">
    <header class="table-head">
      <div class="brand">🌋 KRAKATAU LEDGER <small>${state.mode.name} · Turn ${state.turn}</small></div>
      <div class="intent">${esc(state.intent)}</div>
      <div class="coins" title="Ledger coins earned">🪙 ${state.coins}</div>
    </header>
    <div class="row foe-row">${captainHtml(state.foe, state, true)}
      <div class="hand foe-hand">${foeHand}</div>
      <div class="deck-pile" title="Rival deck">🂠<span>${state.foe.deck.length}</span></div></div>
    <div class="board foe-board">${foeBoard}</div>
    <div class="midline"><span>— the toll-line · Guard cards must be attacked first · Pierce spills over —</span>
      <button class="end-turn" data-action="end">End turn ⏎</button></div>
    <div class="board your-board">${yourBoard}</div>
    <div class="row you-row">${captainHtml(state.you, state, false)}
      <div class="hand your-hand">${yourHand}</div>
      <aside class="log" title="Battle ledger">${log}</aside></div>
    <footer>36 named cards · 4 suits (◆Ember ●Tide ▲Gale ■Stone) · 12 captains · click a ready card, then a target or the rival · 1–7 play · Space end turn</footer>
  </section>`;
}

export function endHtml(state, won) {
  const rival = state.rival;
  const stars = won ? "★ ★ ★" : "☆ ☆ ☆";
  return `<section class="screen end-screen ${won ? "win" : "loss"}">
    <div class="end-card">
      <div class="end-stars">${stars}</div>
      <h1>${won ? "THE STRAIT IS YOURS" : "THE LEDGER COLLECTS"}</h1>
      <p class="tagline">${won
        ? `${rival.name} stamps your page PAID IN FULL after ${state.turn} turns. The 9 ports of the Sunda Strait sail free tonight.`
        : `${rival.name} closes the toll-book on turn ${state.turn}. “${esc(rival.taunt)}” The mountain keeps your deposit.`}</p>
      <div class="score-grid">
        <div><b>${Math.max(0, state.you.life)}♥</b><span>your life</span></div>
        <div><b>${Math.max(0, state.foe.life)}♥</b><span>${esc(rival.name)}</span></div>
        <div><b>${state.turn}</b><span>turns</span></div>
        <div><b>🪙 ${state.coins}</b><span>ledger coins</span></div>
        <div><b>${state.you.played}</b><span>cards played</span></div>
        <div><b>${state.mode.name}</b><span>mode</span></div>
      </div>
      <div class="mode-row">
        <button class="mode-btn" data-action="rematch"><b>${won ? "Defend the toll" : "Demand a rematch"}</b><small>same rival, fresh 24-card decks</small></button>
        <button class="mode-btn" data-action="title"><b>Back to harbour</b><small>pick among 6 rivals and 3 modes</small></button>
      </div>
      <footer>Krakatau Ledger · 36 named cards · 4 suits · 12 captains · 6 rivals · 3 modes · 9 keywords</footer>
    </div>
  </section>`;
}
