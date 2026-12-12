// Turn-based combat rules: energy, drawing, playing cards, statuses
// (Poison ticks, Weak, Vulnerable, Strength), enemy intents resolving,
// and win/lose detection. Pure state transitions — render.js draws the
// result and main.js feeds it input, so the rules test without a browser.
import { cardView } from './cards.js';
import { ENEMIES, makeEnemy, nextIntent, intentDamage } from './enemies.js';

export function startCombat(run, enemyIds, rng) {
  const combat = {
    enemies: enemyIds.map((id) => makeEnemy(rng, id, run.floor)),
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 0, over: false, won: false,
    thorns: 0, poisonAura: 0, log: [],
  };
  run.player.block = 0;
  run.player.strength = run.relics.includes('ember-core') ? 1 : 0;
  run.player.weak = 0;
  run.player.vuln = 0;
  if (run.relics.includes('iron-lantern')) run.player.block = 8;
  if (run.relics.includes('war-banner')) {
    for (const e of combat.enemies) if (e.elite || e.boss) e.vuln = 2;
  }
  for (const e of combat.enemies) nextIntent(e);
  beginPlayerTurn(run, combat, rng);
  return combat;
}

export function drawCards(run, combat, rng, count) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function beginPlayerTurn(run, combat, rng) {
  combat.turn += 1;
  combat.energy = combat.maxEnergy;
  if (combat.turn === 1 && run.relics.includes('ember-battery')) combat.energy += 1;
  if (combat.turn > 1) run.player.block = 0;
  if (combat.poisonAura > 0) {
    for (const e of combat.enemies) if (e.hp > 0) e.poison += combat.poisonAura;
  }
  const draw = 5 + (combat.turn === 1 && run.relics.includes('swift-boots') ? 1 : 0);
  drawCards(run, combat, rng, draw);
  if (run.player.weak > 0) run.player.weak -= 1;
  if (run.player.vuln > 0) run.player.vuln -= 1;
}

function damageEnemy(run, combat, enemy, raw, events) {
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  events.push({ kind: 'hit', target: enemy, amount: dealt, blocked });
  if (enemy.hp <= 0 && !enemy.counted) {
    enemy.counted = true;
    run.kills += 1;
    events.push({ kind: 'death', target: enemy });
  }
  checkBossPhase(enemy, events);
  return dealt;
}

function checkBossPhase(enemy, events) {
  if (enemy.boss && enemy.phase === 1 && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase = 2;
    enemy.moveIndex = 0;
    nextIntent(enemy);
    events.push({ kind: 'phase', target: enemy });
  }
}

function damagePlayer(run, combat, raw, events, source) {
  let dmg = raw;
  if (run.player.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(run.player.block, dmg);
  run.player.block -= blocked;
  const dealt = dmg - blocked;
  run.player.hp -= dealt;
  events.push({ kind: 'playerHit', amount: dealt, blocked });
  if (dealt > 0 && source && run.relics.includes('thorn-crown') && source.hp > 0) {
    damageEnemy(run, combat, source, 3, events);
  }
  if (run.player.hp <= 0) {
    if (run.relics.includes('phoenix-feather') && !run.featherUsed) {
      run.featherUsed = true;
      run.player.hp = Math.ceil(run.player.maxHp / 2);
      events.push({ kind: 'revive' });
    } else {
      run.player.hp = 0;
      combat.over = true;
      combat.won = false;
    }
  }
  return dealt;
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function canPlay(combat, handIndex) {
  const card = combat.hand[handIndex];
  return !!card && !combat.over && cardView(card).cost <= combat.energy;
}

// Play hand[handIndex] at target (an enemy object) or the first living foe.
// Returns the list of visual events for render.js to animate.
export function playCard(run, combat, rng, handIndex, target) {
  const events = [];
  const instance = combat.hand[handIndex];
  if (!instance || combat.over) return events;
  const card = cardView(instance);
  if (card.cost > combat.energy) return events;
  combat.energy -= card.cost;
  combat.hand.splice(handIndex, 1);
  const fx = card.fx;
  const foe = target && target.hp > 0 ? target : livingEnemies(combat)[0];
  const strength = run.player.strength;
  const weakFactor = run.player.weak > 0 ? 0.75 : 1;
  const hit = (enemy, base) => damageEnemy(run, combat, enemy,
    Math.max(0, Math.floor((base + strength) * weakFactor)), events);

  if (fx.blockGain) gainBlock(run, combat, fx.blockGain, events, rng);
  if (fx.block) gainBlock(run, combat, fx.block, events, rng);
  if (fx.dmg && foe) for (let i = 0; i < (fx.hits || 1); i++) if (foe.hp > 0) hit(foe, fx.dmg);
  if (fx.dmgAll) for (const e of livingEnemies(combat)) hit(e, fx.dmgAll);
  if (fx.blockDmg && foe) hit(foe, run.player.block);
  if (fx.discardDmg && foe) hit(foe, fx.discardDmg * combat.discardPile.length);
  if (fx.poison && foe) { foe.poison += fx.poison; events.push({ kind: 'status', target: foe, text: `Poison +${fx.poison}` }); }
  if (fx.poisonAll) for (const e of livingEnemies(combat)) { e.poison += fx.poisonAll; events.push({ kind: 'status', target: e, text: `Poison +${fx.poisonAll}` }); }
  if (fx.doublePoison && foe) { foe.poison *= 2; events.push({ kind: 'status', target: foe, text: 'Poison ×2!' }); }
  if (fx.weak && foe) { foe.weak += fx.weak; events.push({ kind: 'status', target: foe, text: `Weak +${fx.weak}` }); }
  if (fx.vuln && foe) { foe.vuln += fx.vuln; events.push({ kind: 'status', target: foe, text: `Vulnerable +${fx.vuln}` }); }
  if (fx.strength) { run.player.strength += fx.strength; events.push({ kind: 'buff', text: `Strength +${fx.strength}` }); }
  if (fx.thorns) combat.thorns += fx.thorns;
  if (fx.poisonAura) combat.poisonAura += fx.poisonAura;
  if (fx.energy) combat.energy += fx.energy;
  if (fx.heal) {
    run.player.hp = Math.min(run.player.maxHp, run.player.hp + fx.heal);
    events.push({ kind: 'heal', amount: fx.heal });
  }
  if (fx.selfDmg) damagePlayer(run, combat, fx.selfDmg, events, null);
  if (fx.onKill && foe && foe.hp <= 0) { combat.energy += 1; drawCards(run, combat, rng, 2); }
  if (fx.draw) drawCards(run, combat, rng, fx.draw);

  if (fx.exhaust) combat.exhaustPile.push(instance);
  else combat.discardPile.push(instance);
  events.push({ kind: 'played', card });
  checkVictory(combat);
  return events;
}

function gainBlock(run, combat, amount, events, rng) {
  run.player.block += amount;
  events.push({ kind: 'block', amount });
  if (combat.thorns > 0) {
    const foes = livingEnemies(combat);
    if (foes.length) damageEnemy(run, combat, rng.pick(foes), combat.thorns, events);
  }
}

export function checkVictory(combat) {
  if (!combat.over && livingEnemies(combat).length === 0) {
    combat.over = true;
    combat.won = true;
  }
  return combat.over;
}

// End the player turn: discard hand, poison ticks, enemies act on the
// intents the player saw, then a fresh hand is dealt.
export function endTurn(run, combat, rng) {
  const events = [];
  if (combat.over) return events;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  const poisonBonus = run.relics.includes('venom-sac') ? 1 : 0;
  for (const enemy of livingEnemies(combat)) {
    if (enemy.poison > 0) {
      const tick = enemy.poison + poisonBonus;
      enemy.hp -= tick;
      enemy.poison -= 1;
      events.push({ kind: 'poisonTick', target: enemy, amount: tick });
      if (enemy.hp <= 0 && !enemy.counted) { enemy.counted = true; run.kills += 1; events.push({ kind: 'death', target: enemy }); }
      checkBossPhase(enemy, events);
    }
  }
  if (checkVictory(combat)) return events;
  for (const enemy of livingEnemies(combat)) {
    enemy.block = 0;
    const it = enemy.intent;
    if (!it) continue;
    if (it.kind === 'attack' || it.kind === 'poison') {
      const perHit = intentDamage(enemy);
      for (let i = 0; i < (it.hits || 1); i++) {
        if (combat.over) break;
        damagePlayer(run, combat, perHit, events, enemy);
      }
      if (it.kind === 'poison' && !combat.over) {
        run.player.poison = (run.player.poison || 0) + it.amount;
        events.push({ kind: 'playerStatus', text: `Poison +${it.amount}` });
      }
    } else if (it.kind === 'block') {
      enemy.block += it.amount;
      events.push({ kind: 'enemyBlock', target: enemy, amount: it.amount });
    } else if (it.kind === 'buff') {
      enemy.strength += it.strength || 0;
      events.push({ kind: 'status', target: enemy, text: `Strength +${it.strength}` });
    } else if (it.kind === 'debuff') {
      if (it.weak) run.player.weak += it.weak;
      if (it.vuln) run.player.vuln += it.vuln;
      events.push({ kind: 'playerStatus', text: it.label });
    } else if (it.kind === 'summon') {
      if (livingEnemies(combat).length < 3) {
        const summoned = makeEnemy(rng, it.summon, run.floor);
        nextIntent(summoned);
        combat.enemies.push(summoned);
        events.push({ kind: 'summon', target: summoned });
      }
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (combat.over) return events;
  }
  if (checkVictory(combat)) return events;
  // Player poison ticks at the start of their turn.
  if (run.player.poison > 0) {
    run.player.hp -= run.player.poison;
    events.push({ kind: 'playerHit', amount: run.player.poison, blocked: 0 });
    run.player.poison -= 1;
    if (run.player.hp <= 0) {
      if (run.relics.includes('phoenix-feather') && !run.featherUsed) {
        run.featherUsed = true;
        run.player.hp = Math.ceil(run.player.maxHp / 2);
        events.push({ kind: 'revive' });
      } else { run.player.hp = 0; combat.over = true; combat.won = false; return events; }
    }
  }
  for (const enemy of livingEnemies(combat)) nextIntent(enemy);
  beginPlayerTurn(run, combat, rng);
  return events;
}

export function intentText(enemy) {
  const it = enemy.intent;
  if (!it) return '';
  switch (it.kind) {
    case 'attack': return it.hits > 1 ? `${intentDamage(enemy)}×${it.hits}` : `${intentDamage(enemy)}`;
    case 'poison': return `${intentDamage(enemy)} + Poison`;
    case 'block': return `Block ${it.amount}`;
    case 'buff': return `Strength +${it.strength}`;
    case 'debuff': return it.label;
    case 'summon': return 'Summon';
    case 'charge': return 'Charging…';
    default: return it.label || '';
  }
}

export { ENEMIES };
