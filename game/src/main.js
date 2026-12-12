// EMBERDECK game flow: title → map → rooms (battle / elite / rest / shop /
// event / treasure / boss) → rewards → victory or defeat. Owns the run
// state, routes clicks and keys, animates combat events, and stages the
// deterministic ?shot= states used for screenshots (real game states).
import { makeRng, seedFromUrl, shotFromUrl } from './rng.js';
import { starterDeck, rewardPool, RELICS, cardView } from './cards.js';
import { encounterFor } from './enemies.js';
import { generateMap, availableRooms } from './map.js';
import { startCombat, playCard, endTurn, livingEnemies, canPlay } from './combat.js';
import { sfx } from './audio.js';
import * as R from './render.js';

const seed = seedFromUrl();
const shot = shotFromUrl();
let rng = makeRng(seed);

const state = {
  seed, muted: false, screen: 'title', run: null, combat: null,
  target: null, selectedCard: -1, reward: null, shop: null, event: null,
  treasureRelic: null, availableIds: [], overlay: null, logLine: '',
  roomKind: null, busy: false,
};

const screenEl = document.getElementById('screen');
const hudEl = document.getElementById('hud');
const overlayEl = document.getElementById('overlay');
const fxEl = document.getElementById('fx-layer');
const stageEl = document.getElementById('stage');

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stageEl.style.setProperty('--fit', `scale(${scale})`);
  stageEl.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

// Drifting embers over the painted backdrop.
(function embers() {
  const canvas = document.getElementById('embers');
  const ctx = canvas.getContext('2d');
  const motes = Array.from({ length: 70 }, () => ({
    x: Math.random() * 1280, y: Math.random() * 720,
    r: 1 + Math.random() * 2.6, vy: -0.25 - Math.random() * 0.7,
    vx: (Math.random() - 0.5) * 0.35, phase: Math.random() * 6.28,
  }));
  (function frame(t) {
    ctx.clearRect(0, 0, 1280, 720);
    for (const m of motes) {
      m.y += m.vy; m.x += m.vx + Math.sin(t / 900 + m.phase) * 0.25;
      if (m.y < -6) { m.y = 726; m.x = Math.random() * 1280; }
      const glow = 0.35 + 0.4 * Math.abs(Math.sin(t / 700 + m.phase));
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, 6.29);
      ctx.fillStyle = `rgba(255,${150 + Math.floor(glow * 70)},70,${glow})`;
      ctx.fill();
    }
    requestAnimationFrame(frame);
  })(0);
})();

function render() {
  hudEl.innerHTML = R.hudHtml(state);
  const views = {
    title: () => R.titleHtml(state),
    map: () => R.mapHtml(state),
    combat: () => R.combatHtml(state),
    reward: () => R.rewardHtml(state),
    shop: () => R.shopHtml(state),
    rest: () => R.restHtml(state),
    event: () => R.eventHtml(state),
    treasure: () => R.treasureHtml(state),
    victory: () => R.endHtml(state, true),
    defeat: () => R.endHtml(state, false),
  };
  screenEl.innerHTML = (views[state.screen] || views.title)();
  overlayEl.innerHTML = state.overlay === 'deck' ? R.deckOverlayHtml(state, 'view')
    : state.overlay === 'upgrade' ? R.deckOverlayHtml(state, 'upgrade')
    : state.overlay === 'remove' ? R.deckOverlayHtml(state, 'remove')
    : state.overlay === 'pause' ? R.pauseOverlayHtml(state)
    : state.overlay === 'map' ? `<div class="modal-wrap"><div class="panel modal" style="padding:10px 20px">
        ${R.mapHtml(state)}<div style="text-align:center;padding-bottom:12px">
        <button class="ghost-btn" data-action="close-overlay">Close map</button></div></div></div>`
    : '';
}

function banner(text) {
  const el = document.createElement('div');
  el.className = 'turn-banner';
  el.textContent = text;
  fxEl.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

function floatText(x, y, text, color, size = 34) {
  const el = document.createElement('div');
  el.className = 'float-num';
  el.textContent = text;
  el.style.cssText = `left:${x}px;top:${y}px;color:${color};font-size:${size}px`;
  fxEl.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

function fighterPos(enemy) {
  const i = state.combat.enemies.indexOf(enemy);
  const el = document.getElementById(`enemy-${i}`);
  if (!el) return { x: 900, y: 260 };
  return { x: el.offsetLeft + 115, y: 54 + el.offsetTop + 120 };
}

function animateEvents(events) {
  let delay = 0;
  for (const ev of events) {
    const at = delay;
    delay += ev.kind === 'hit' || ev.kind === 'playerHit' ? 130 : 60;
    setTimeout(() => {
      if (ev.kind === 'hit' || ev.kind === 'poisonTick') {
        const p = fighterPos(ev.target);
        floatText(p.x, p.y, ev.amount > 0 ? `-${ev.amount}` : 'Blocked',
          ev.kind === 'poisonTick' ? '#7dd95e' : ev.amount >= 14 ? '#ff5a3c' : '#ffd98a',
          ev.amount >= 14 ? 46 : 36);
        const i = state.combat.enemies.indexOf(ev.target);
        const el = document.getElementById(`enemy-${i}`);
        if (el) { el.classList.remove('hit-anim'); void el.offsetWidth; el.classList.add('hit-anim'); }
        if (ev.amount >= 14) { stageEl.classList.remove('shake'); void stageEl.offsetWidth; stageEl.classList.add('shake'); }
        sfx.slash();
      } else if (ev.kind === 'playerHit') {
        floatText(207, 300, ev.amount > 0 ? `-${ev.amount}` : 'Blocked', ev.amount > 0 ? '#ff7a6a' : '#bcd8f5', 38);
        if (ev.amount >= 12) { stageEl.classList.remove('shake'); void stageEl.offsetWidth; stageEl.classList.add('shake'); }
        if (ev.amount > 0) sfx.hurt(); else sfx.block();
      } else if (ev.kind === 'status') {
        const p = fighterPos(ev.target);
        floatText(p.x, p.y - 56, ev.text, '#b8e6ff', 24);
      } else if (ev.kind === 'block') {
        floatText(207, 250, `+${ev.amount} Block`, '#8fc3f5', 28); sfx.block();
      } else if (ev.kind === 'heal') {
        floatText(207, 250, `+${ev.amount} HP`, '#7dd95e', 30); sfx.heal();
      } else if (ev.kind === 'buff') {
        floatText(207, 220, ev.text, '#ffb35c', 28); sfx.power();
      } else if (ev.kind === 'playerStatus') {
        floatText(207, 210, ev.text, '#d8b8ff', 26);
      } else if (ev.kind === 'death') {
        sfx.death();
      } else if (ev.kind === 'phase') {
        banner('THE WARDEN BURNS!');
        sfx.heavy();
      } else if (ev.kind === 'revive') {
        banner('PHOENIX FEATHER!');
        sfx.victory();
      } else if (ev.kind === 'enemyBlock') {
        const p = fighterPos(ev.target);
        floatText(p.x, p.y - 40, `+${ev.amount} Block`, '#8fc3f5', 26);
      }
    }, at);
  }
  return delay;
}

function newRun() {
  rng = makeRng(seed);
  state.run = {
    player: { hp: 80, maxHp: 80, block: 0, strength: 0, weak: 0, vuln: 0, poison: 0 },
    gold: 99, deck: starterDeck(), relics: [], floor: 1, kills: 0, turns: 0,
    map: generateMap(rng), currentNodeId: null, featherUsed: false,
  };
  state.combat = null;
  state.overlay = null;
  goToMap();
}

function goToMap() {
  state.screen = 'map';
  state.availableIds = availableRooms(state.run.map, state.run.currentNodeId).map((n) => n.id);
  render();
}

function unownedRelic() {
  const options = RELICS.filter((r) => !state.run.relics.includes(r.id));
  return options.length ? rng.pick(options).id : null;
}

function gainRelic(id) {
  if (!id || state.run.relics.includes(id)) return;
  state.run.relics.push(id);
  if (id === 'stone-heart') {
    state.run.player.maxHp += 12;
    state.run.player.hp = Math.min(state.run.player.maxHp, state.run.player.hp + 12);
  }
}

function enterRoom(nodeId) {
  const node = state.run.map.byId[nodeId];
  if (!node || !state.availableIds.includes(nodeId)) return;
  node.visited = true;
  state.run.currentNodeId = nodeId;
  state.run.floor = node.floor;
  state.roomKind = node.type;
  sfx.click();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    beginCombat(node.type);
  } else if (node.type === 'rest') {
    state.screen = 'rest'; render();
  } else if (node.type === 'shop') {
    openShop();
  } else if (node.type === 'event') {
    openEvent();
  } else if (node.type === 'treasure') {
    state.treasureRelic = unownedRelic();
    gainRelic(state.treasureRelic);
    state.screen = 'treasure'; sfx.gold(); render();
  }
}

function beginCombat(kind) {
  const ids = encounterFor(rng, state.run.floor, kind);
  state.combat = startCombat(state.run, ids, rng);
  state.target = livingEnemies(state.combat)[0] || null;
  state.selectedCard = -1;
  state.screen = 'combat';
  state.logLine = kind === 'boss' ? 'The Warden rises. Read its intent, spend wisely.'
    : kind === 'elite' ? 'An elite blocks the way — it guards a relic.'
    : 'Enemies telegraph their moves above their heads.';
  render();
  banner(kind === 'boss' ? 'THE SPIRE WARDEN' : 'BATTLE!');
  sfx.draw();
}

function afterCombat() {
  const run = state.run;
  if (!state.combat.won) {
    state.screen = 'defeat';
    sfx.defeat();
    render();
    return;
  }
  if (state.roomKind === 'boss') {
    state.screen = 'victory';
    sfx.victory();
    render();
    return;
  }
  let gold = state.roomKind === 'elite' ? rng.int(35, 55) : rng.int(14, 28);
  if (run.relics.includes('greedy-idol')) gold = Math.round(gold * 1.25);
  run.gold += gold;
  const relic = state.roomKind === 'elite' ? unownedRelic() : null;
  gainRelic(relic);
  state.reward = {
    gold, relic,
    cardChoices: rewardPool(rng, 3, state.roomKind === 'elite' ? 0.12 : 0),
  };
  state.screen = 'reward';
  sfx.gold();
  render();
}

function playFromHand(index) {
  if (state.screen !== 'combat' || state.busy || !state.combat) return;
  if (!canPlay(state.combat, index)) { state.selectedCard = index; render(); return; }
  sfx.card();
  const events = playCard(state.run, state.combat, rng, index, state.target);
  state.selectedCard = -1;
  if (!state.target || state.target.hp <= 0) state.target = livingEnemies(state.combat)[0] || null;
  const played = events.find((e) => e.kind === 'played');
  if (played) state.logLine = `Played <b>${played.card.name}</b>.`;
  render();
  const wait = animateEvents(events);
  if (state.combat.over) {
    state.busy = true;
    setTimeout(() => { state.busy = false; afterCombat(); }, wait + 650);
  }
}

function endPlayerTurn() {
  if (state.screen !== 'combat' || state.busy || !state.combat || state.combat.over) return;
  state.busy = true;
  state.run.turns += 1;
  sfx.turn();
  const events = endTurn(state.run, state.combat, rng);
  if (!state.target || state.target.hp <= 0) state.target = livingEnemies(state.combat)[0] || null;
  state.logLine = state.combat.over ? '' : 'Your move — block what you cannot afford to take.';
  render();
  const wait = animateEvents(events);
  setTimeout(() => {
    state.busy = false;
    if (state.combat.over) afterCombat();
    else { banner(`TURN ${state.combat.turn}`); render(); }
  }, wait + 420);
}

function openShop() {
  const prices = { common: [45, 60], uncommon: [68, 88], rare: [130, 165] };
  state.shop = {
    cards: rewardPool(rng, 3, 0.06).map((id) => {
      const rarity = cardView({ id, upgraded: false }).rarity;
      const [lo, hi] = prices[rarity] || prices.common;
      return { id, price: rng.int(lo, hi), sold: false };
    }),
    relic: null, removed: false,
  };
  const relicId = unownedRelic();
  if (relicId) state.shop.relic = { id: relicId, price: rng.int(140, 180), sold: false };
  state.screen = 'shop';
  render();
}

const EVENTS = [
  { title: 'THE EMBER SHRINE', body: 'A shrine of fused coins hums with heat. Offerings past climbers left still glow in the ash.',
    options: [
      { icon: 'flame', title: 'Offer blood', text: 'Lose 8 HP. Gain a random relic.', costLine: '-8 HP', apply: () => { hurtOutside(8); gainRelic(unownedRelic()); } },
      { icon: 'coin', title: 'Pry coins loose', text: 'Gain 60 gold. The shrine remembers.', costLine: '+60 gold', apply: () => { state.run.gold += 60; } },
      { icon: 'flee', title: 'Walk away', text: 'Some doors stay shut for a reason.', apply: () => {} },
    ] },
  { title: 'A WOUNDED CLIMBER', body: 'A climber with a splintered shield begs for help — or for someone to carry her pack the rest of the way.',
    options: [
      { icon: 'heart', title: 'Share supplies', text: 'Pay 40 gold. She teaches you a card.', costLine: '-40 gold', apply: () => { if (state.run.gold >= 40) { state.run.gold -= 40; state.run.deck.push({ id: rewardPool(rng, 1, 0.2)[0], upgraded: true }); } } },
      { icon: 'layers', title: 'Take her pack', text: 'Gain 2 random cards. She curses your name.', apply: () => { for (const id of rewardPool(rng, 2)) state.run.deck.push({ id, upgraded: false }); } },
      { icon: 'flee', title: 'Leave her', text: 'The spire is no place for mercy. Or is it?', apply: () => {} },
    ] },
  { title: 'THE ASH LIBRARY', body: 'Shelves of stone tablets: every technique of every climber who never came down, catalogued in soot.',
    options: [
      { icon: 'upgrade', title: 'Study a tablet', text: 'Upgrade a random card in your deck.', apply: () => { const c = rng.pick(state.run.deck.filter((x) => !x.upgraded)); if (c) c.upgraded = true; } },
      { icon: 'trash', title: 'Burn a page', text: 'Remove a random starter card from your deck.', apply: () => { const i = state.run.deck.findIndex((x) => ['ember-strike', 'ash-guard'].includes(x.id)); if (i >= 0) state.run.deck.splice(i, 1); } },
      { icon: 'rest', title: 'Rest among books', text: 'Heal 14 HP.', costLine: '+14 HP', apply: () => { state.run.player.hp = Math.min(state.run.player.maxHp, state.run.player.hp + 14); } },
    ] },
  { title: 'A GAMBLING IMP', body: '“Double or nothing, tall one?” The imp rattles a cup of knucklebones, grinning with far too many teeth.',
    options: [
      { icon: 'coin', title: 'Bet 50 gold', text: '50% chance to win 110 gold.', costLine: '-50 gold', apply: () => { if (state.run.gold >= 50) { state.run.gold -= 50; if (rng.chance(0.5)) state.run.gold += 110; } } },
      { icon: 'sword', title: 'Challenge it', text: 'Fight an Ash Imp for a fat purse.', apply: () => { state.roomKind = 'battle'; state.pendingGold = 70; beginCombat('battle'); } },
      { icon: 'flee', title: 'Decline', text: 'Never gamble with things that grin like that.', apply: () => {} },
    ] },
];

function hurtOutside(amount) {
  state.run.player.hp = Math.max(1, state.run.player.hp - amount);
}

function openEvent() {
  state.event = rng.pick(EVENTS);
  state.screen = 'event';
  render();
}

const actions = {
  'start-run': () => { sfx.unlock(); sfx.click(); newRun(); },
  'enter-room': (el) => enterRoom(el.dataset.id),
  'play-card': (el) => playFromHand(Number(el.dataset.index)),
  'target': (el) => {
    const enemy = state.combat.enemies[Number(el.dataset.index)];
    if (enemy && enemy.hp > 0) { state.target = enemy; sfx.click(); render(); }
  },
  'end-turn': () => endPlayerTurn(),
  'take-card': (el) => {
    state.run.deck.push({ id: state.reward.cardChoices[Number(el.dataset.index)], upgraded: false });
    sfx.card(); goToMap();
  },
  'skip-card': () => goToMap(),
  'buy-card': (el) => {
    const item = state.shop.cards[Number(el.dataset.index)];
    if (item.sold || state.run.gold < item.price) return;
    state.run.gold -= item.price; item.sold = true;
    state.run.deck.push({ id: item.id, upgraded: false });
    sfx.gold(); render();
  },
  'buy-relic': () => {
    const item = state.shop.relic;
    if (!item || item.sold || state.run.gold < item.price) return;
    state.run.gold -= item.price; item.sold = true;
    gainRelic(item.id); sfx.gold(); render();
  },
  'shop-remove': () => {
    if (state.shop.removed || state.run.gold < 75) return;
    state.overlay = 'remove'; render();
  },
  'rest-heal': () => {
    const heal = Math.round(state.run.player.maxHp * 0.3);
    state.run.player.hp = Math.min(state.run.player.maxHp, state.run.player.hp + heal);
    sfx.heal(); goToMap();
  },
  'rest-upgrade': () => { state.overlay = 'upgrade'; render(); },
  'event-choice': (el) => {
    const option = state.event.options[Number(el.dataset.index)];
    const screenBefore = state.screen;
    option.apply();
    sfx.click();
    if (state.screen === screenBefore) goToMap();
  },
  'leave-room': () => goToMap(),
  'view-deck': () => { if (state.run) { state.overlay = 'deck'; render(); } },
  'view-map': () => {
    if (!state.run) return;
    if (state.screen === 'map') return;
    state.availableIds = availableRooms(state.run.map, state.run.currentNodeId).map((n) => n.id);
    state.overlay = 'map'; render();
  },
  'pause': () => { state.overlay = 'pause'; render(); },
  'close-overlay': () => { state.overlay = null; render(); },
  'abandon': () => { state.overlay = null; state.run = null; state.screen = 'title'; render(); },
  'mute': () => { state.muted = sfx.toggleMute(); render(); },
  'deck-pick': (el) => {
    const i = Number(el.dataset.index);
    if (state.overlay === 'upgrade') {
      state.run.deck[i].upgraded = true;
      state.overlay = null; sfx.power(); goToMap();
    } else if (state.overlay === 'remove') {
      state.run.deck.splice(i, 1);
      state.run.gold -= 75;
      state.shop.removed = true;
      state.overlay = null; sfx.click(); render();
    }
  },
};

document.addEventListener('click', (event) => {
  sfx.unlock();
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = actions[el.dataset.action];
  if (action) action(el);
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (state.overlay) { state.overlay = null; render(); }
    else if (state.run) { state.overlay = 'pause'; render(); }
    return;
  }
  if (state.overlay) return;
  if (key >= '1' && key <= '9') playFromHand(Number(key) - 1);
  else if (key === 'e' || key === ' ') { event.preventDefault(); endPlayerTurn(); }
  else if (key === 'm') actions['view-map']();
  else if (key === 'd') actions['view-deck']();
  else if (key === 'enter' && state.screen === 'title') actions['start-run']();
});

// --- Deterministic staged states for screenshots: real runs, pre-played ---
function stageRun() {
  newRun();
  const run = state.run;
  run.deck.push(
    { id: 'pyre-blade', upgraded: true }, { id: 'venom-cloud', upgraded: false },
    { id: 'bulwark', upgraded: false }, { id: 'flurry', upgraded: false },
    { id: 'forge-heart', upgraded: false }, { id: 'riposte', upgraded: true },
    { id: 'catalyst', upgraded: false }, { id: 'sweeping-arc', upgraded: false },
  );
  run.relics = ['ember-core', 'iron-lantern', 'swift-boots'];
  run.gold = 143;
  run.kills = 7;
  return run;
}

function stagePath(run, floors) {
  let node = run.map.rows[0][1] || run.map.rows[0][0];
  for (let f = 0; f < floors; f++) {
    node.visited = true;
    run.currentNodeId = node.id;
    run.floor = node.floor;
    const next = node.next.map((id) => run.map.byId[id]);
    node = next[Math.min(1, next.length - 1)];
  }
  return node;
}

function stageShot() {
  if (!shot) { render(); return; }
  const run = stageRun();
  if (shot === 'map') {
    stagePath(run, 5);
    goToMap();
  } else if (shot === 'reward') {
    stagePath(run, 4);
    run.player.hp = 54;
    state.reward = { gold: 46, relic: 'venom-sac', cardChoices: ['meteor-fall', 'catalyst', 'aegis-of-dawn'] };
    state.screen = 'reward';
    render();
  } else if (shot === 'boss') {
    stagePath(run, 12);
    run.floor = 13;
    run.player.hp = 58;
    state.roomKind = 'boss';
    state.combat = startCombat(run, ['spire-warden'], rng);
    const boss = state.combat.enemies[0];
    boss.hp = 132; boss.poison = 6; boss.vuln = 2;
    boss.intent = { kind: 'attack', dmg: 15, label: 'Warden’s Verdict' };
    state.combat.discardPile = [{ id: 'ember-strike', upgraded: false },
      { id: 'ash-guard', upgraded: false }, { id: 'venom-dart', upgraded: false },
      { id: 'kindle', upgraded: false }];
    state.combat.hand = [
      { id: 'pyre-blade', upgraded: true }, { id: 'bulwark', upgraded: false },
      { id: 'venom-cloud', upgraded: false }, { id: 'flurry', upgraded: false },
      { id: 'ember-strike', upgraded: false },
    ];
    state.combat.energy = 3;
    run.player.block = 12;
    run.player.strength = 2;
    state.target = boss;
    state.screen = 'combat';
    state.logLine = 'The Warden telegraphs <b>15 damage</b> — block, then strike.';
    render();
  } else { // play: the cover — mid-combat, everything readable
    stagePath(run, 6);
    run.floor = 7;
    run.player.hp = 54;
    state.roomKind = 'battle';
    state.combat = startCombat(run, ['rust-knight', 'cinder-cultist'], rng);
    const [knight, cultist] = state.combat.enemies;
    knight.hp = 41; knight.maxHp = 58; knight.poison = 4; knight.vuln = 2;
    knight.intent = { kind: 'attack', dmg: 12, label: 'Rusty Cleave' };
    cultist.hp = 38; cultist.maxHp = 44; cultist.strength = 3;
    cultist.intent = { kind: 'attack', dmg: 7, label: 'Ember Bolt' };
    state.combat.hand = [
      { id: 'pyre-blade', upgraded: true }, { id: 'bulwark', upgraded: false },
      { id: 'venom-cloud', upgraded: false }, { id: 'flurry', upgraded: false },
      { id: 'kindle', upgraded: false },
    ];
    state.combat.energy = 2;
    state.combat.turn = 3;
    state.combat.drawPile = state.combat.drawPile.slice(0, 11);
    state.combat.discardPile = [{ id: 'ember-strike', upgraded: false }, { id: 'ash-guard', upgraded: false },
      { id: 'ember-strike', upgraded: false }, { id: 'ash-guard', upgraded: false },
      { id: 'venom-dart', upgraded: false }, { id: 'ash-guard', upgraded: false }];
    run.player.block = 9;
    run.player.strength = 1;
    state.target = knight;
    state.screen = 'combat';
    state.logLine = 'Knight hits for <b>12</b>, Cultist for <b>10</b> — you have 9 Block and 2 Energy.';
    render();
  }
}

stageShot();
