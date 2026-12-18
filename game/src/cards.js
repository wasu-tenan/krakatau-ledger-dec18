// Krakatau Ledger card catalogue: 36 named cards, 4 suits, 9 keywords, 12 captains.
// Every card is original to this game: a harbour-ledger duel fought over a volcano's tolls.

export const SUITS = {
  ember: { name: "Ember", glyph: "◆", colour: "#ff7a3c", deep: "#7a2408", motto: "Burn the toll-book" },
  tide:  { name: "Tide",  glyph: "●", colour: "#35c4e8", deep: "#0a4a63", motto: "The strait provides" },
  gale:  { name: "Gale",  glyph: "▲", colour: "#9be15d", deep: "#2f5c14", motto: "Fast ships, loose tongues" },
  stone: { name: "Stone", glyph: "■", colour: "#e8c35a", deep: "#6b4d0e", motto: "The mountain keeps accounts" },
};

// keyword glossary shown on the title screen and in card tooltips
export const KEYWORDS = {
  Surge:  "Can attack the turn it is played",
  Guard:  "Enemies must attack this card first",
  Pierce: "Excess damage spills onto the rival",
  Ward:   "The first damage it takes is negated",
  Leech:  "Damage it deals heals your captain",
  Mend:   "Heal your captain when played",
  Blast:  "Deal damage to every enemy card when played",
  Draw:   "Draw a card when played",
  Rally:  "Your other cards gain +1 power when played",
};

// [name, cost, power, guard, keyword, flavour] — 9 per suit, captains marked with a star in the name row.
const RAW = {
  ember: [
    ["Cinder Imp", 1, 2, 1, "Surge", "It signs the ledger in ash."],
    ["Toll Spark", 1, 1, 2, "Draw", "Small flame, long memory."],
    ["Magma Porter", 2, 3, 2, "", "Carries crates no one else will touch."],
    ["Ash Cartographer", 2, 2, 3, "Ward", "Maps streets that burn twice."],
    ["★ Captain Laras", 3, 4, 3, "Pierce", "Laras of the Ember Toll, collector of 41 debts."],
    ["Furnace Hound", 3, 3, 4, "Leech", "Fed on slag and unpaid invoices."],
    ["Caldera Giant", 5, 6, 5, "", "It sleeps standing in the harbour mouth."],
    ["★ Admiral Bimo", 6, 7, 5, "Blast", "Bimo burned the old toll-house in 1883."],
    ["Krakatau Heart", 8, 9, 8, "Pierce", "The mountain's own signature."],
  ],
  tide: [
    ["Reef Runner", 1, 1, 2, "Surge", "Knows 17 channels by smell."],
    ["Pearl Clerk", 1, 1, 1, "Draw", "Counts pearls, then counts again."],
    ["Harbour Seal", 2, 2, 3, "Mend", "It stamps forms with its nose."],
    ["Brine Archer", 2, 3, 2, "", "Arrows fletched with gull feathers."],
    ["★ Captain Sinta", 3, 3, 4, "Ward", "Sinta holds the Sunda Strait toll for 9 ports."],
    ["Tide Serpent", 4, 4, 4, "Leech", "It surfaces when the ledger is late."],
    ["Storm Lantern", 4, 2, 6, "Guard", "Lit by lightning, trimmed by hand."],
    ["★ Admiral Wulan", 6, 5, 7, "Mend", "Wulan forgave 300 debts in one tide."],
    ["Abyssal Ledger", 7, 6, 8, "Draw", "Every drowned coin is itemised."],
  ],
  gale: [
    ["Kite Thief", 1, 2, 1, "Surge", "Gone before the ink dries."],
    ["Monsoon Postman", 1, 1, 2, "Draw", "Delivers in 40-knot weather."],
    ["Sail Mender", 2, 2, 2, "Rally", "Patches sails and reputations."],
    ["Cliff Dancer", 2, 3, 1, "Pierce", "Dances the crater rim at dawn."],
    ["★ Captain Raka", 3, 4, 2, "Surge", "Raka raced the ash cloud and won by 6 minutes."],
    ["Tradewind Roc", 4, 4, 3, "", "Its shadow is a harbour timetable."],
    ["Squall Witch", 4, 3, 4, "Blast", "She invoices the weather."],
    ["★ Admiral Dewi", 6, 6, 4, "Rally", "Dewi's fleet flies 23 green sails."],
    ["Cyclone Scribe", 7, 7, 5, "Ward", "Writes orders the wind obeys."],
  ],
  stone: [
    ["Basalt Pup", 1, 1, 3, "Guard", "Good boy. Heavy boy."],
    ["Quarry Gnome", 1, 1, 2, "Mend", "Pays rent in polished obsidian."],
    ["Toll Golem", 2, 2, 4, "Guard", "It has never once been bribed."],
    ["Obsidian Smith", 3, 3, 3, "Rally", "Forges blades from cooled lava."],
    ["★ Captain Galih", 3, 2, 5, "Ward", "Galih guards the 3rd gate of Anyer."],
    ["Lava Tortoise", 4, 3, 6, "Guard", "Slow, warm, legally a building."],
    ["Pumice Raft", 4, 4, 4, "Draw", "Floats on stone and optimism."],
    ["★ Admiral Ratna", 6, 5, 6, "Leech", "Ratna bought the mountain, then rented it back."],
    ["Anak Krakatau", 8, 8, 9, "Guard", "The child of the mountain, still growing."],
  ],
};

export const CARDS = Object.entries(RAW).flatMap(([suit, rows]) =>
  rows.map(([name, cost, power, guard, keyword, flavour], i) => ({
    id: `${suit}-${i}`,
    suit, name, cost, power, guard, keyword, flavour,
    captain: name.startsWith("★"),
    rarity: cost >= 7 ? "mythic" : cost >= 5 ? "rare" : cost >= 3 ? "uncommon" : "common",
  })),
);

export const RIVALS = [
  { name: "Admiral Sinta", title: "Keeper of the Sunda Strait Toll", suit: "tide",  life: 30, skill: 2, face: "⚓", taunt: "The strait always collects." },
  { name: "Captain Laras", title: "Collector of 41 Ember Debts",     suit: "ember", life: 28, skill: 2, face: "🔥", taunt: "Pay in coin or in cinders." },
  { name: "Captain Raka",  title: "The Six-Minute Gale",             suit: "gale",  life: 26, skill: 3, face: "🪁", taunt: "Catch me before the ash does." },
  { name: "Captain Galih", title: "Warden of Anyer's 3rd Gate",      suit: "stone", life: 34, skill: 3, face: "🗿", taunt: "The gate does not hurry." },
  { name: "Admiral Bimo",  title: "Burner of the Old Toll-House",    suit: "ember", life: 36, skill: 4, face: "🌋", taunt: "I keep my ledger in the crater." },
  { name: "Admiral Ratna", title: "Owner of the Mountain",           suit: "stone", life: 40, skill: 5, face: "👑", taunt: "You owe the mountain. I am the mountain." },
];

export const MODES = [
  { id: "duel",     name: "Harbour Duel",   blurb: "One rival, 30 life, energy grows to 8", life: 30, energy: 1 },
  { id: "blitz",    name: "Ash Blitz",      blurb: "18 life, start at 3 energy, no mercy",  life: 18, energy: 3 },
  { id: "gauntlet", name: "Toll Gauntlet",  blurb: "3 rivals in a row, heal 8 between",     life: 30, energy: 1 },
];

export function deckFor(suitBias, rng) {
  // 24-card deck: every card of the favoured suit twice, plus 6 travellers from other suits.
  const favoured = CARDS.filter((c) => c.suit === suitBias);
  const others = CARDS.filter((c) => c.suit !== suitBias);
  const deck = [...favoured, ...favoured];
  for (let i = 0; i < 6; i++) deck.push(others[Math.floor(rng() * others.length)]);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.map((c, i) => ({ ...c, uid: `${c.id}-${i}`, hp: c.guard, ready: false, warded: c.keyword === "Ward", bonus: 0 }));
}
