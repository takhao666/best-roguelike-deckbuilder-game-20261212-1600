// Enemy roster: 9 regular foes with readable intent patterns, 2 elites and
// a two-phase boss. An intent is data — combat.js executes it, render.js
// shows it above the enemy so the player can plan around the hit.
// Intent kinds: attack {dmg,hits} · block {amount} · buff {strength}
//                debuff {weak|vuln} · poison {amount} · summon · charge
export const ENEMIES = {
  'ash-imp': { name: 'Ash Imp', art: 'imp', hue: 16, hp: [26, 32], scale: 0.92,
    moves: [
      { kind: 'attack', dmg: 6, label: 'Claw' },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Double Scratch' },
      { kind: 'buff', strength: 2, label: 'Stoke' },
    ] },
  'soot-slime': { name: 'Soot Slime', art: 'slime', hue: 265, hp: [34, 42], scale: 1.0,
    moves: [
      { kind: 'attack', dmg: 8, label: 'Slam' },
      { kind: 'debuff', weak: 1, label: 'Soot Spray' },
      { kind: 'attack', dmg: 11, label: 'Body Press' },
    ] },
  'cinder-cultist': { name: 'Cinder Cultist', art: 'cultist', hue: 350, hp: [38, 46], scale: 1.02,
    moves: [
      { kind: 'buff', strength: 3, label: 'Dark Rite' },
      { kind: 'attack', dmg: 7, label: 'Ember Bolt' },
      { kind: 'attack', dmg: 7, label: 'Ember Bolt' },
    ] },
  'glass-spider': { name: 'Glass Spider', art: 'spider', hue: 190, hp: [30, 38], scale: 0.98,
    moves: [
      { kind: 'poison', amount: 3, dmg: 3, label: 'Venom Bite' },
      { kind: 'attack', dmg: 5, hits: 2, label: 'Skitter Strike' },
      { kind: 'debuff', vuln: 1, label: 'Web Snare' },
    ] },
  'rust-knight': { name: 'Rust Knight', art: 'knight', hue: 28, hp: [46, 54], scale: 1.08,
    moves: [
      { kind: 'attack', dmg: 12, label: 'Rusty Cleave' },
      { kind: 'block', amount: 12, label: 'Shield Wall' },
      { kind: 'attack', dmg: 9, label: 'Pommel' },
    ] },
  'mire-wraith': { name: 'Mire Wraith', art: 'wraith', hue: 160, hp: [40, 48], scale: 1.04,
    moves: [
      { kind: 'debuff', weak: 2, label: 'Chilling Gaze' },
      { kind: 'attack', dmg: 10, label: 'Soul Rend' },
      { kind: 'attack', dmg: 6, hits: 2, label: 'Twin Claws' },
    ] },
  'magma-golem': { name: 'Magma Golem', art: 'golem', hue: 12, hp: [56, 66], scale: 1.16,
    moves: [
      { kind: 'charge', label: 'Gathering Heat' },
      { kind: 'attack', dmg: 16, label: 'Magma Fist' },
      { kind: 'block', amount: 10, label: 'Cooling Crust' },
    ] },
  'thorn-serpent': { name: 'Thorn Serpent', art: 'serpent', hue: 120, hp: [44, 54], scale: 1.06,
    moves: [
      { kind: 'poison', amount: 4, dmg: 4, label: 'Thorn Fang' },
      { kind: 'attack', dmg: 13, label: 'Coil Crush' },
      { kind: 'buff', strength: 2, label: 'Shed Skin' },
    ] },
  'bell-keeper': { name: 'Bell Keeper', art: 'keeper', hue: 45, hp: [48, 58], scale: 1.06,
    moves: [
      { kind: 'attack', dmg: 8, hits: 2, label: 'Twin Toll' },
      { kind: 'debuff', vuln: 2, label: 'Cracked Peal' },
      { kind: 'attack', dmg: 15, label: 'Final Toll' },
    ] },
  // --- elites: bigger, meaner, drop a relic ---
  'obsidian-brute': { name: 'Obsidian Brute', art: 'brute', hue: 275, hp: [80, 90], scale: 1.14, elite: true,
    moves: [
      { kind: 'attack', dmg: 14, label: 'Obsidian Smash' },
      { kind: 'buff', strength: 3, label: 'Rage' },
      { kind: 'attack', dmg: 8, hits: 3, label: 'Shard Flurry' },
    ] },
  'pyre-witch': { name: 'Pyre Witch', art: 'witch', hue: 320, hp: [70, 80], scale: 1.08, elite: true,
    moves: [
      { kind: 'debuff', weak: 2, vuln: 1, label: 'Hex of Ash' },
      { kind: 'attack', dmg: 12, label: 'Pyre Lance' },
      { kind: 'summon', summon: 'ash-imp', label: 'Call Imp' },
      { kind: 'attack', dmg: 9, hits: 2, label: 'Ember Rain' },
    ] },
  // --- boss: two phases, the second starts at half health ---
  'spire-warden': { name: 'The Spire Warden', art: 'warden', hue: 8, hp: [175, 175], scale: 1.18, boss: true,
    moves: [
      { kind: 'attack', dmg: 15, label: 'Warden’s Verdict' },
      { kind: 'block', amount: 16, label: 'Ashen Aegis' },
      { kind: 'attack', dmg: 8, hits: 3, label: 'Triad of Blades' },
      { kind: 'debuff', weak: 2, vuln: 2, label: 'Weight of Ash' },
    ],
    phase2: [
      { kind: 'buff', strength: 4, label: 'The Spire Burns!' },
      { kind: 'attack', dmg: 20, label: 'Inferno Verdict' },
      { kind: 'summon', summon: 'ash-imp', label: 'Raise Ash' },
      { kind: 'attack', dmg: 10, hits: 3, label: 'Triad of Flames' },
    ] },
};

const EARLY = ['ash-imp', 'soot-slime', 'cinder-cultist', 'glass-spider'];
const MID = ['rust-knight', 'mire-wraith', 'thorn-serpent', 'bell-keeper', 'cinder-cultist', 'glass-spider'];
const LATE = ['magma-golem', 'rust-knight', 'bell-keeper', 'mire-wraith', 'thorn-serpent'];

// Encounter table by floor: early rooms teach, late rooms punish.
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['spire-warden'];
  if (kind === 'elite') return [rng.pick(['obsidian-brute', 'pyre-witch'])];
  const pool = floor <= 3 ? EARLY : floor <= 7 ? MID : LATE;
  const count = floor <= 1 ? 1 : rng.chance(0.62) ? 2 : 1;
  const group = [];
  for (let i = 0; i < count; i++) group.push(rng.pick(pool));
  if (floor >= 8 && rng.chance(0.35)) group.push(rng.pick(EARLY));
  return group.slice(0, 3);
}

export function makeEnemy(rng, id, floor) {
  const def = ENEMIES[id];
  const bonus = Math.floor(floor / 4) * 4;
  const hp = rng.int(def.hp[0], def.hp[1]) + (def.boss ? 0 : bonus);
  return {
    id, name: def.name, art: def.art, hue: def.hue, scale: def.scale,
    elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, strength: 0, weak: 0, vuln: 0, poison: 0,
    moveIndex: rng.int(0, def.moves.length - 1), phase: 1, intent: null, flash: 0,
  };
}

export function nextIntent(enemy) {
  const def = ENEMIES[enemy.id];
  const moves = enemy.phase === 2 && def.phase2 ? def.phase2 : def.moves;
  const move = moves[enemy.moveIndex % moves.length];
  enemy.moveIndex += 1;
  enemy.intent = { ...move };
  return enemy.intent;
}

// The damage an intent will actually deal, after Strength and Weak.
export function intentDamage(enemy) {
  const it = enemy.intent;
  if (!it || (it.kind !== 'attack' && it.kind !== 'poison')) return 0;
  let dmg = (it.dmg || 0) + enemy.strength;
  if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}
