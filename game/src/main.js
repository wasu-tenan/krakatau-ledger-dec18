// Krakatau Ledger entry point: input, screen flow, seeded screenshot stages.
import { newMatch, playCard, attack, endPlayerTurn, checkEnd, stageTableShot } from "./engine.js";
import { titleHtml, tableHtml, endHtml } from "./render.js";
import { MODES } from "./cards.js";
import { sfx, setMuted, isMuted } from "./audio.js";

const app = document.getElementById("app");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 1883);
let state = newMatch("duel", 0, seed);
let modeIndex = 0;

function render() {
  if (state.phase === "title") app.innerHTML = titleHtml(state);
  else if (state.phase === "win") app.innerHTML = endHtml(state, true);
  else if (state.phase === "loss") app.innerHTML = endHtml(state, false);
  else app.innerHTML = tableHtml(state);
}

function beginMatch() {
  const keepRival = state.rivalIndex;
  state = newMatch(MODES[modeIndex].id, keepRival, seed + Math.floor(Math.random() * 100000));
  state.phase = "play";
  state.intent = `${state.rival.name}: “${state.rival.taunt}”`;
  state.log = [`⚓ ${state.mode.name} vs ${state.rival.name} — first to 0♥ loses the toll`];
  sfx.rumble();
  render();
}

function selectedCard() {
  return state.you.board.find((c) => c.uid === state.selected) || null;
}

function tryAttack(target) {
  const attacker = selectedCard();
  if (!attacker) return;
  const foeLifeBefore = state.foe.life;
  if (attack(state, state.you, state.foe, attacker, target)) {
    sfx.attack();
    if (state.foe.life < foeLifeBefore) sfx.coin();
    state.selected = null;
    if (state.over === "win") sfx.win();
  }
  render();
}

app.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  const index = Number(el.dataset.index || 0);
  if (action === "rival") { state.rivalIndex = index; sfx.turn(); render(); }
  if (action === "mode") { modeIndex = index; beginMatch(); }
  if (action === "rematch") beginMatch();
  if (action === "title") { state.phase = "title"; state.over = null; render(); }
  if (state.phase !== "play") return;
  if (action === "hand") {
    if (playCard(state, state.you, state.foe, index)) { sfx.play(); checkEnd(state); }
    render();
  }
  if (action === "attacker") {
    const card = state.you.board[index];
    state.selected = card && card.ready ? card.uid : null;
    sfx.turn();
    render();
  }
  if (action === "target") tryAttack(state.foe.board[index]);
  if (action === "face") tryAttack(null);
  if (action === "end") {
    endPlayerTurn(state);
    if (state.over === "loss") sfx.loss();
    else if (state.mode.id === "gauntlet" && state.over === "win" && state.gauntletWins < 2) {
      state.gauntletWins++;
      const healed = Math.min(state.you.maxLife, state.you.life + 8);
      const wins = state.gauntletWins;
      state = newMatch("gauntlet", state.rivalIndex + 1, seed + wins * 777);
      state.you.life = healed;
      state.gauntletWins = wins;
      state.phase = "play";
      state.log = [`🏆 Gauntlet leg ${wins + 1} of 3 — healed to ${healed}♥, next rival: ${state.rival.name}`];
    } else sfx.turn();
    render();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "m" || event.key === "M") { setMuted(!isMuted()); return; }
  if (state.phase === "title" && event.key === "Enter") { beginMatch(); return; }
  if (state.phase !== "play") return;
  if (event.key >= "1" && event.key <= "7") {
    if (playCard(state, state.you, state.foe, Number(event.key) - 1)) { sfx.play(); checkEnd(state); }
    render();
  }
  if (event.key === " ") { event.preventDefault(); endPlayerTurn(state); sfx.turn(); render(); }
  if (event.key === "f" || event.key === "F") tryAttack(null);
  if (event.key === "Escape") { state.selected = null; render(); }
  if (event.key === "r" || event.key === "R") beginMatch();
});

// Deterministic stages for screenshots: ?shot=title|table|win|loss renders the real game code.
const shot = params.get("shot");
if (shot === "table") stageTableShot(state);
if (shot === "win" || shot === "loss") {
  stageTableShot(state);
  state.turn = 11;
  state.coins = shot === "win" ? 620 : 210;
  state.you.life = shot === "win" ? 14 : 0;
  state.foe.life = shot === "win" ? 0 : 17;
  state.you.played = 13;
  state.phase = shot;
}
render();
