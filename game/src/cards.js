// The card pool: 30 original cards in four build families that combine into
// plans — ember/strength aggression, venom (poison stacking), bastion
// (block that becomes damage) and cinder cycling (draw, discard, exhaust).
// Effects are data; combat.js interprets them, so a card is one clear entry.
export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };

export const CARDS = [
  // --- starter deck ---
  { id: 'ember-strike', name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter', icon: 'sword', hue: 18,
    text: 'Deal 6 damage.', fx: { dmg: 6 }, up: { dmg: 9 }, textUp: 'Deal 9 damage.' },
  { id: 'ash-guard', name: 'Ash Guard', cost: 1, type: 'skill', rarity: 'starter', icon: 'shield', hue: 210,
    text: 'Gain 5 Block.', fx: { block: 5 }, up: { block: 8 }, textUp: 'Gain 8 Block.' },
  { id: 'kindle', name: 'Kindle', cost: 0, type: 'skill', rarity: 'starter', icon: 'flame', hue: 36,
    text: 'Draw 1 card. Exhaust.', fx: { draw: 1, exhaust: true }, up: { draw: 2 }, textUp: 'Draw 2 cards. Exhaust.' },
  // --- common attacks ---
  { id: 'cinder-lash', name: 'Cinder Lash', cost: 1, type: 'attack', rarity: 'common', icon: 'lash', hue: 8,
    text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 }, up: { dmg: 5 }, textUp: 'Deal 5 damage twice.' },
  { id: 'slag-hammer', name: 'Slag Hammer', cost: 2, type: 'attack', rarity: 'common', icon: 'hammer', hue: 24,
    text: 'Deal 14 damage.', fx: { dmg: 14 }, up: { dmg: 18 }, textUp: 'Deal 18 damage.' },
  { id: 'venom-dart', name: 'Venom Dart', cost: 1, type: 'attack', rarity: 'common', icon: 'dart', hue: 130,
    text: 'Deal 3 damage. Apply 3 Poison.', fx: { dmg: 3, poison: 3 }, up: { poison: 5 }, textUp: 'Deal 3 damage. Apply 5 Poison.' },
  { id: 'sweeping-arc', name: 'Sweeping Arc', cost: 1, type: 'attack', rarity: 'common', icon: 'arc', hue: 42,
    text: 'Deal 7 damage to ALL enemies.', fx: { dmgAll: 7 }, up: { dmgAll: 10 }, textUp: 'Deal 10 damage to ALL enemies.' },
  { id: 'shoulder-check', name: 'Shoulder Check', cost: 1, type: 'attack', rarity: 'common', icon: 'shield', hue: 200,
    text: 'Deal damage equal to your Block.', fx: { blockDmg: true }, up: { blockGain: 4 }, textUp: 'Gain 4 Block. Deal damage equal to your Block.' },
  { id: 'reckless-swing', name: 'Reckless Swing', cost: 0, type: 'attack', rarity: 'common', icon: 'sword', hue: 350,
    text: 'Deal 7 damage. Take 2 damage.', fx: { dmg: 7, selfDmg: 2 }, up: { dmg: 10 }, textUp: 'Deal 10 damage. Take 2 damage.' },
  // --- common skills ---
  { id: 'iron-veil', name: 'Iron Veil', cost: 1, type: 'skill', rarity: 'common', icon: 'veil', hue: 225,
    text: 'Gain 8 Block.', fx: { block: 8 }, up: { block: 11 }, textUp: 'Gain 11 Block.' },
  { id: 'smoke-step', name: 'Smoke Step', cost: 1, type: 'skill', rarity: 'common', icon: 'smoke', hue: 260,
    text: 'Gain 4 Block. Draw 1 card.', fx: { block: 4, draw: 1 }, up: { block: 6, draw: 2 }, textUp: 'Gain 6 Block. Draw 2 cards.' },
  { id: 'tripwire', name: 'Tripwire', cost: 1, type: 'skill', rarity: 'common', icon: 'wire', hue: 90,
    text: 'Apply 2 Weak. Draw 1 card.', fx: { weak: 2, draw: 1 }, up: { weak: 3 }, textUp: 'Apply 3 Weak. Draw 1 card.' },
  { id: 'expose-flaw', name: 'Expose Flaw', cost: 1, type: 'skill', rarity: 'common', icon: 'eye', hue: 280,
    text: 'Apply 2 Vulnerable.', fx: { vuln: 2 }, up: { vuln: 3 }, textUp: 'Apply 3 Vulnerable.' },
  { id: 'stoke', name: 'Stoke the Coals', cost: 1, type: 'skill', rarity: 'common', icon: 'flame', hue: 30,
    text: 'Gain 1 Energy. Draw 1 card. Exhaust.', fx: { energy: 1, draw: 1, exhaust: true },
    up: { energy: 2 }, textUp: 'Gain 2 Energy. Draw 1 card. Exhaust.' },
  { id: 'second-wind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common', icon: 'wind', hue: 170,
    text: 'Heal 4 HP. Exhaust.', fx: { heal: 4, exhaust: true }, up: { heal: 7 }, textUp: 'Heal 7 HP. Exhaust.' },
  // --- uncommon ---
  { id: 'pyre-blade', name: 'Pyre Blade', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'sword', hue: 14,
    text: 'Deal 10 damage. Gain 1 Strength.', fx: { dmg: 10, strength: 1 }, up: { dmg: 13 }, textUp: 'Deal 13 damage. Gain 1 Strength.' },
  { id: 'venom-cloud', name: 'Venom Cloud', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'cloud', hue: 120,
    text: 'Apply 4 Poison to ALL enemies.', fx: { poisonAll: 4 }, up: { poisonAll: 6 }, textUp: 'Apply 6 Poison to ALL enemies.' },
  { id: 'catalyst', name: 'Catalyst Vial', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'vial', hue: 145,
    text: "Double a foe's Poison. Exhaust.", fx: { doublePoison: true, exhaust: true },
    up: { cost: 0 }, textUp: "Double a foe's Poison. Exhaust." },
  { id: 'bulwark', name: 'Bulwark', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'wall', hue: 215,
    text: 'Gain 14 Block.', fx: { block: 14 }, up: { block: 18 }, textUp: 'Gain 18 Block.' },
  { id: 'riposte', name: 'Riposte', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'arc', hue: 195,
    text: 'Gain 6 Block. Deal 6 damage.', fx: { block: 6, dmg: 6 }, up: { block: 8, dmg: 8 }, textUp: 'Gain 8 Block. Deal 8 damage.' },
  { id: 'flurry', name: 'Ember Flurry', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'lash', hue: 26,
    text: 'Deal 3 damage 3 times.', fx: { dmg: 3, hits: 3 }, up: { dmg: 4 }, textUp: 'Deal 4 damage 3 times.' },
  { id: 'deep-breath', name: 'Deep Breath', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'wind', hue: 185,
    text: 'Draw 3 cards. Exhaust.', fx: { draw: 3, exhaust: true }, up: { cost: 0 }, textUp: 'Draw 3 cards. Exhaust.' },
  { id: 'forge-heart', name: 'Forge Heart', cost: 1, type: 'power', rarity: 'uncommon', icon: 'heart', hue: 355,
    text: 'Gain 2 Strength.', fx: { strength: 2, exhaust: true }, up: { strength: 3 }, textUp: 'Gain 3 Strength.' },
  { id: 'thornmail', name: 'Thornmail', cost: 1, type: 'power', rarity: 'uncommon', icon: 'thorn', hue: 100,
    text: 'Whenever you gain Block, deal 3 damage to a random foe. Exhaust.',
    fx: { thorns: 3, exhaust: true }, up: { thorns: 5 }, textUp: 'Whenever you gain Block, deal 5 damage to a random foe. Exhaust.' },
  { id: 'venom-skin', name: 'Venom Skin', cost: 1, type: 'power', rarity: 'uncommon', icon: 'drop', hue: 135,
    text: 'At the start of your turn, apply 2 Poison to ALL foes. Exhaust.',
    fx: { poisonAura: 2, exhaust: true }, up: { poisonAura: 3 }, textUp: 'At the start of your turn, apply 3 Poison to ALL foes. Exhaust.' },
  { id: 'blood-pact', name: 'Blood Pact', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'drop', hue: 340,
    text: 'Take 3 damage. Gain 2 Energy. Exhaust.', fx: { selfDmg: 3, energy: 2, exhaust: true },
    up: { draw: 1 }, textUp: 'Take 3 damage. Gain 2 Energy. Draw 1 card. Exhaust.' },
  // --- rare ---
  { id: 'meteor-fall', name: 'Meteor Fall', cost: 3, type: 'attack', rarity: 'rare', icon: 'meteor', hue: 20,
    text: 'Deal 24 damage to ALL enemies. Exhaust.', fx: { dmgAll: 24, exhaust: true },
    up: { dmgAll: 32 }, textUp: 'Deal 32 damage to ALL enemies. Exhaust.' },
  { id: 'executioner', name: "Executioner's Brand", cost: 2, type: 'attack', rarity: 'rare', icon: 'brand', hue: 0,
    text: 'Deal 16 damage. If it kills, gain 1 Energy and draw 2.', fx: { dmg: 16, onKill: true },
    up: { dmg: 21 }, textUp: 'Deal 21 damage. If it kills, gain 1 Energy and draw 2.' },
  { id: 'aegis-of-dawn', name: 'Aegis of Dawn', cost: 2, type: 'skill', rarity: 'rare', icon: 'sun', hue: 45,
    text: 'Gain 12 Block. Heal 6 HP. Exhaust.', fx: { block: 12, heal: 6, exhaust: true },
    up: { block: 16, heal: 9 }, textUp: 'Gain 16 Block. Heal 9 HP. Exhaust.' },
  { id: 'phoenix-surge', name: 'Phoenix Surge', cost: 2, type: 'power', rarity: 'rare', icon: 'phoenix', hue: 32,
    text: 'Gain 2 Strength. Draw 2 cards. Exhaust.', fx: { strength: 2, draw: 2, exhaust: true },
    up: { strength: 3, draw: 3 }, textUp: 'Gain 3 Strength. Draw 3 cards. Exhaust.' },
  { id: 'grand-finale', name: 'Grand Finale', cost: 2, type: 'attack', rarity: 'rare', icon: 'star', hue: 275,
    text: 'Deal 8 damage for each card in your discard pile. Exhaust.',
    fx: { discardDmg: 8, exhaust: true }, up: { discardDmg: 11 }, textUp: 'Deal 11 damage for each card in your discard pile. Exhaust.' },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function starterDeck() {
  return [
    'ember-strike', 'ember-strike', 'ember-strike', 'ember-strike',
    'ash-guard', 'ash-guard', 'ash-guard', 'ash-guard',
    'kindle', 'venom-dart',
  ].map((id) => ({ id, upgraded: false }));
}

// A card instance is {id, upgraded}; this resolves its live numbers and text.
export function cardView(instance) {
  const base = CARD_BY_ID[instance.id];
  if (!instance.upgraded) return { ...base, fx: base.fx, upgraded: false };
  const fx = { ...base.fx, ...base.up };
  return {
    ...base, fx, upgraded: true,
    cost: base.up.cost !== undefined ? base.up.cost : base.cost,
    text: base.textUp || base.text,
    name: base.name + '+',
  };
}

export function rewardPool(rng, count, rareBoost = 0) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const roll = rng.next();
    const rarity = roll < 0.08 + rareBoost ? 'rare' : roll < 0.42 ? 'uncommon' : 'common';
    const options = pool.filter((c) => c.rarity === rarity && !chosen.includes(c.id));
    if (options.length) chosen.push(rng.pick(options).id);
  }
  return chosen;
}

export const RELICS = [
  { id: 'ember-core', name: 'Ember Core', icon: 'flame', hue: 24, text: 'Start each combat with 1 Strength.' },
  { id: 'iron-lantern', name: 'Iron Lantern', icon: 'sun', hue: 45, text: 'Start each combat with 8 Block.' },
  { id: 'venom-sac', name: 'Venom Sac', icon: 'drop', hue: 130, text: 'Your Poison deals +1 damage each tick.' },
  { id: 'swift-boots', name: 'Swift Boots', icon: 'wind', hue: 185, text: 'Draw 1 extra card on turn 1.' },
  { id: 'greedy-idol', name: 'Greedy Idol', icon: 'star', hue: 50, text: 'Gain 25% more gold from battles.' },
  { id: 'stone-heart', name: 'Stone Heart', icon: 'heart', hue: 340, text: '+12 Max HP, heal 12.' },
  { id: 'ember-battery', name: 'Ember Battery', icon: 'bolt', hue: 55, text: '+1 Energy on turn 1 of each combat.' },
  { id: 'thorn-crown', name: 'Thorn Crown', icon: 'thorn', hue: 100, text: 'Attackers take 3 damage when they hit you.' },
  { id: 'phoenix-feather', name: 'Phoenix Feather', icon: 'phoenix', hue: 32, text: 'Once per run, revive at 50% HP instead of dying.' },
  { id: 'war-banner', name: 'War Banner', icon: 'brand', hue: 0, text: 'Elites and the boss start with 2 Vulnerable.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
