// All drawing: HUD, title, map, combat arena, cards, enemy art (original
// inline SVG creatures), rewards, shop, rest, events and end screens.
// Screens are HTML strings with data-action hooks; main.js owns the state
// and handles every click, so this file never mutates the game.
import { cardView, CARD_TYPES, RELIC_BY_ID } from './cards.js';
import { intentText } from './combat.js';
import { intentDamage } from './enemies.js';
import { ROOM_TYPES, FLOORS } from './map.js';

const ICON_PATHS = {
  sword: 'M4 20 L16 8 M14 4 l6 6 -3 1 -4-4z M4 20 l-1 1 M7 15 l2 2',
  shield: 'M12 3 l7 3 v6 c0 5-3 7.5-7 9 c-4-1.5-7-4-7-9 V6z',
  flame: 'M12 3 c2 4 6 6 6 11 a6 6 0 1 1 -12 0 c0-3 2-5 3-7 c1 2 2 3 3 3 c0-3 0-5 0-7z',
  lash: 'M4 4 c8 2 12 8 13 16 M4 4 c-1 6 2 10 6 12 M17 20 l3-1 -1 3z',
  hammer: 'M13 4 l7 7 -4 4 -7-7z M11 11 L4 20',
  dart: 'M20 4 L9 15 M20 4 l-6 1 5 5z M9 15 l-5 5 M6 13 l5 5',
  arc: 'M4 18 a11 11 0 0 1 16-9 M20 4 v6 h-6',
  veil: 'M12 3 c5 3 7 8 7 18 H5 c0-10 2-15 7-18z M12 3 v18',
  smoke: 'M7 20 c-3-4 1-6 0-10 M12 20 c-3-4 1-6 0-10 M17 20 c-3-4 1-6 0-10',
  wire: 'M3 17 L21 7 M7 21 L17 3 M12 12 l.1 0',
  eye: 'M2 12 c3-5 7-7 10-7 s7 2 10 7 c-3 5-7 7-10 7 s-7-2-10-7z M12 9 a3 3 0 1 0 .1 0',
  wind: 'M3 8 h11 a3 3 0 1 0 -3-3 M3 13 h15 a3 3 0 1 1 -3 3 M3 18 h8',
  cloud: 'M7 18 a4 4 0 1 1 .6-7.9 A5.5 5.5 0 0 1 18 12 a3.5 3.5 0 0 1 -1 6z',
  vial: 'M10 3 h4 M11 3 v6 l-4 9 a2.4 2.4 0 0 0 2 3.6 h6 a2.4 2.4 0 0 0 2-3.6 l-4-9 V3 M8 15 h8',
  wall: 'M4 20 V9 h4 V5 h4 v4 h4 V5 h4 v15z M4 14 h16 M12 14 v6',
  heart: 'M12 20 C5 15 3 11 3 8 a5 5 0 0 1 9-3 a5 5 0 0 1 9 3 c0 3-2 7-9 12z',
  thorn: 'M12 21 V8 M12 12 C8 12 5 9 5 5 c4 0 7 3 7 7z M12 10 c4 0 7-3 7-7 c-4 0-7 3-7 7z',
  drop: 'M12 3 c3 5 6 8.5 6 12 a6 6 0 1 1 -12 0 c0-3.5 3-7 6-12z',
  meteor: 'M14 10 a5 5 0 1 0 5 5 a5 5 0 0 0-5-5z M13 8 L4 3 M15 5 L8 2 M11 11 L3 9',
  brand: 'M6 3 v18 M6 4 h11 l-3 4 3 4 H6',
  sun: 'M12 17 a5 5 0 1 0 0-10 a5 5 0 0 0 0 10z M12 2 v3 M12 19 v3 M2 12 h3 M19 12 h3 M4.5 4.5 l2 2 M17.5 17.5 l2 2 M19.5 4.5 l-2 2 M6.5 17.5 l-2 2',
  phoenix: 'M12 21 c-5-3-8-8-7-14 c3 2 5 2 7 0 c2 2 4 2 7 0 c1 6-2 11-7 14z M12 21 V11 M9 6 c1-2 2-3 3-3 c1 0 2 1 3 3',
  star: 'M12 3 l2.7 5.6 6.1.8 -4.5 4.2 1.1 6 -5.4-3 -5.4 3 1.1-6 L3.2 9.4 l6.1-.8z',
  bolt: 'M13 2 L5 13 h6 l-1 9 8-11 h-6z',
  coin: 'M12 21 a9 9 0 1 0 0-18 a9 9 0 0 0 0 18z M12 7 v10 M15 9 c-.8-1-4.5-1-5 .8 c-.4 1.6 5 1.4 5 3.4 c0 1.9-4.2 1.9-5 .6',
  skull: 'M12 3 a8 8 0 0 1 8 8 c0 3-1.5 4.5-3 5.5 V20 h-10 v-3.5 C5.5 15.5 4 14 4 11 a8 8 0 0 1 8-8z M9 12 a1.6 1.6 0 1 0 .1 0 M15 12 a1.6 1.6 0 1 0 .1 0',
  question: 'M9 9 a3.5 3.5 0 1 1 4.6 3.4 c-.9.3-1.6 1-1.6 2.6 M12 19 l.1 0',
  gem: 'M7 4 h10 l4 6 -9 10 L3 10z M3 10 h18 M12 20 L8.5 10 L12 4 l3.5 6z',
  crown: 'M3 19 h18 M4 19 L3 8 l6 5 3-8 3 8 6-5 -1 11z',
  layers: 'M12 3 l9 5 -9 5 -9-5z M3 13 l9 5 9-5 M3 17.5 l9 5 9-5',
  trash: 'M4 7 h16 M9 7 V4 h6 v3 M6 7 l1 13 h10 l1-13 M10 11 v6 M14 11 v6',
  rest: 'M12 3 c2 4 6 6 6 11 a6 6 0 1 1 -12 0 c0-3 2-5 3-7 c1 2 2 3 3 3 c0-3 0-5 0-7z M4 21 h16',
  upgrade: 'M12 20 V6 M6 11 l6-6 6 6 M5 21 h14',
  flee: 'M4 12 h13 M13 5 l7 7 -7 7',
  map: 'M9 4 L3 6 v14 l6-2 6 2 6-2 V4 l-6 2 -6-2z M9 4 v14 M15 6 v14',
  pause: 'M9 5 v14 M15 5 v14',
  sound: 'M4 10 v4 h4 l6 5 V5 L8 10z M17 9 a4.5 4.5 0 0 1 0 6',
  mute: 'M4 10 v4 h4 l6 5 V5 L8 10z M17 9 l6 6 M23 9 l-6 6',
  buff: 'M12 20 V8 M6 13 l6-6 6 6',
  debuff: 'M12 4 v12 M6 11 l6 6 6-6',
  summon: 'M12 4 a3 3 0 1 0 .1 0 M12 9 v12 M5 13 h14',
};

export function icon(name, cls = 'ic') {
  const d = ICON_PATHS[name] || ICON_PATHS.star;
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

// Original SVG creatures, one silhouette family per enemy art kind.
export function enemyArt(art, hue) {
  const body = `hsl(${hue} 62% 46%)`, dark = `hsl(${hue} 65% 27%)`, light = `hsl(${hue} 85% 68%)`;
  const eyes = (x1, x2, y, r = 5) =>
    `<circle cx="${x1}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#fff"/>
     <circle cx="${x1}" cy="${y + 1}" r="${r * 0.5}" fill="#1a0b14"/><circle cx="${x2}" cy="${y + 1}" r="${r * 0.5}" fill="#1a0b14"/>`;
  const shapes = {
    imp: `<path d="M50 62 L22 26 L58 44Z" fill="${dark}"/><path d="M130 62 L158 26 L122 44Z" fill="${dark}"/>
      <ellipse cx="90" cy="118" rx="46" ry="56" fill="${body}"/><circle cx="90" cy="62" r="34" fill="${body}"/>
      <path d="M62 40 Q52 12 34 8 Q54 34 66 44Z" fill="${light}"/><path d="M118 40 Q128 12 146 8 Q126 34 114 44Z" fill="${light}"/>
      ${eyes(78, 102, 60, 6)}<path d="M74 80 Q90 92 106 80 L100 92 L92 84 L84 92Z" fill="#fff"/>
      <path d="M48 128 Q20 140 26 168" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M132 128 Q160 140 154 168" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    slime: `<path d="M28 168 Q20 84 66 52 Q90 20 116 50 Q160 80 152 168 Q90 182 28 168Z" fill="${body}" opacity=".94"/>
      <ellipse cx="66" cy="84" rx="17" ry="26" fill="${light}" opacity=".65"/>
      ${eyes(72, 108, 112, 8)}<ellipse cx="90" cy="140" rx="15" ry="9" fill="${dark}"/>
      <circle cx="126" cy="70" r="9" fill="${light}" opacity=".8"/><circle cx="48" cy="128" r="7" fill="${light}" opacity=".7"/>`,
    cultist: `<path d="M90 14 Q138 44 132 108 L146 176 H34 L48 108 Q42 44 90 14Z" fill="${dark}"/>
      <ellipse cx="90" cy="72" rx="27" ry="32" fill="#170a20"/>${eyes(79, 101, 70, 4.5)}
      <path d="M90 104 L78 176 H102Z" fill="${body}"/><circle cx="90" cy="126" r="11" fill="${light}"/>
      <path d="M44 120 Q18 138 30 164" stroke="${dark}" stroke-width="15" fill="none" stroke-linecap="round"/>
      <path d="M136 120 Q162 138 150 164" stroke="${dark}" stroke-width="15" fill="none" stroke-linecap="round"/>`,
    spider: `${[0, 1, 2, 3].map((i) => `<path d="M58 ${96 + i * 16} Q18 ${78 + i * 24} 12 ${128 + i * 12}" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M122 ${96 + i * 16} Q162 ${78 + i * 24} 168 ${128 + i * 12}" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}
      <ellipse cx="90" cy="122" rx="44" ry="50" fill="${body}"/><circle cx="90" cy="72" r="27" fill="${dark}"/>
      ${eyes(79, 101, 68, 6)}<circle cx="68" cy="82" r="4" fill="#fff"/><circle cx="112" cy="82" r="4" fill="#fff"/>
      <path d="M78 90 L84 104 L90 92 L96 104 L102 90" fill="#e8fbff"/><path d="M64 122 Q90 106 116 122" stroke="${light}" stroke-width="6" fill="none"/>`,
    knight: `<path d="M54 178 L62 94 H118 L126 178Z" fill="${body}"/>
      <path d="M74 94 H106 L100 178 H80Z" fill="${dark}"/>
      <path d="M58 92 Q54 34 90 30 Q126 34 122 92 Q106 104 90 104 Q74 104 58 92Z" fill="${dark}"/>
      <rect x="66" y="58" width="48" height="10" rx="5" fill="#ffd98a"/>
      <path d="M90 68 V96 M76 82 h28" stroke="${light}" stroke-width="5" stroke-linecap="round"/>
      <path d="M90 30 Q92 6 118 2 Q104 22 96 32Z" fill="${light}"/>
      <path d="M120 96 L158 82 L162 146 Q140 164 124 156Z" fill="${dark}" stroke="${light}" stroke-width="4"/>
      <path d="M141 100 l4 14 14 2 -11 9 3 14 -10-8 -10 8 3-14 -11-9 14-2z" fill="${light}"/>
      <path d="M60 100 Q34 112 30 140" stroke="${body}" stroke-width="15" fill="none" stroke-linecap="round"/>
      <path d="M30 140 L14 176" stroke="#dfe8f2" stroke-width="7" stroke-linecap="round"/>
      <circle cx="90" cy="126" r="12" fill="${light}"/>`,
    wraith: `<path d="M90 16 Q140 34 138 96 L130 178 L112 152 L96 180 L80 152 L62 178 L44 150 L42 96 Q40 34 90 16Z" fill="${body}" opacity=".92"/>
      <ellipse cx="90" cy="70" rx="30" ry="36" fill="${dark}"/>${eyes(78, 102, 66, 6)}
      <ellipse cx="90" cy="94" rx="9" ry="14" fill="#0d0618"/>
      <path d="M46 112 Q14 122 20 150" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M134 112 Q166 122 160 150" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    golem: `<path d="M46 176 L40 84 Q42 44 90 40 Q138 44 140 84 L134 176Z" fill="${dark}"/>
      <path d="M52 96 L84 78 L104 104 L78 128 L54 120Z" fill="${body}"/><path d="M104 60 L132 84 L118 116 L96 92Z" fill="${body}"/>
      <circle cx="74" cy="66" r="6" fill="#ffd98a"/><circle cx="106" cy="66" r="6" fill="#ffd98a"/>
      <path d="M70 148 Q90 136 112 148" stroke="#ffb35c" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M42 96 Q12 118 22 156" stroke="${dark}" stroke-width="19" fill="none" stroke-linecap="round"/>
      <path d="M138 96 Q168 118 158 156" stroke="${dark}" stroke-width="19" fill="none" stroke-linecap="round"/>
      <path d="M66 40 Q90 8 114 40 Q90 26 66 40Z" fill="#ffb35c"/>`,
    serpent: `<path d="M34 172 Q30 118 74 112 Q126 106 118 70 Q112 38 142 30" stroke="${body}" stroke-width="34" fill="none" stroke-linecap="round"/>
      <path d="M34 172 Q30 118 74 112" stroke="${dark}" stroke-width="34" fill="none" stroke-linecap="round" stroke-dasharray="10 18" opacity=".55"/>
      <ellipse cx="146" cy="32" rx="24" ry="18" fill="${body}" transform="rotate(-18 146 32)"/>
      <circle cx="152" cy="26" r="5" fill="#fff"/><circle cx="153" cy="27" r="2.6" fill="#140a10"/>
      <path d="M166 40 L186 46 M186 46 l8-5 M186 46 l8 4" stroke="#e63b4e" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M52 132 l-12-16 M84 112 l-6-20 M112 88 l2-20" stroke="${light}" stroke-width="6" stroke-linecap="round"/>`,
    keeper: `<path d="M58 176 L64 96 H116 L122 176Z" fill="${dark}"/><circle cx="90" cy="66" r="30" fill="${body}"/>
      ${eyes(79, 101, 62, 5)}<path d="M76 84 Q90 76 104 84" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M64 44 Q90 8 116 44 L106 44 Q90 26 74 44Z" fill="${light}"/>
      <path d="M122 100 Q156 92 158 66" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M144 34 Q158 34 160 52 L166 66 H136 L142 52 Q142 34 144 34Z" fill="#f2b53a"/><circle cx="151" cy="74" r="6" fill="#f2b53a"/>
      <path d="M58 104 Q30 122 38 152" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    brute: `<ellipse cx="90" cy="120" rx="58" ry="58" fill="${dark}"/><circle cx="90" cy="56" r="36" fill="${body}"/>
      <path d="M58 34 Q40 8 20 12 Q42 40 56 46Z" fill="${light}"/><path d="M122 34 Q140 8 160 12 Q138 40 124 46Z" fill="${light}"/>
      ${eyes(76, 104, 54, 6)}<path d="M68 78 Q90 66 112 78 L104 92 L94 82 L84 92 L76 82Z" fill="#fff"/>
      <path d="M38 104 Q6 128 18 168" stroke="${dark}" stroke-width="21" fill="none" stroke-linecap="round"/>
      <path d="M142 104 Q174 128 162 168" stroke="${dark}" stroke-width="21" fill="none" stroke-linecap="round"/>
      <path d="M64 118 L90 100 L116 118 L90 142Z" fill="${light}" opacity=".8"/>`,
    witch: `<path d="M62 176 L76 92 H104 L118 176Z" fill="${dark}"/><circle cx="90" cy="70" r="26" fill="#f2c9a0"/>
      ${eyes(80, 100, 68, 4.5)}<path d="M82 84 Q90 90 98 84" stroke="#8a3a4a" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M40 52 Q90 34 140 52 L104 52 Q98 12 74 2 Q92 30 84 50Z" fill="${body}"/>
      <path d="M104 104 Q142 96 152 66" stroke="${dark}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M152 66 L166 22" stroke="#7a4a26" stroke-width="6" stroke-linecap="round"/><circle cx="168" cy="18" r="11" fill="${light}"/>
      <path d="M76 108 Q44 124 50 154" stroke="${dark}" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    warden: `<path d="M38 182 L52 84 Q90 58 128 84 L142 182Z" fill="${dark}"/>
      <path d="M52 84 Q90 58 128 84 L122 182 H58Z" fill="${body}"/>
      <rect x="60" y="18" width="60" height="62" rx="16" fill="${dark}"/>
      <path d="M66 48 h20 M94 48 h20" stroke="#ffb35c" stroke-width="7" stroke-linecap="round"/>
      <path d="M72 66 Q90 76 108 66" stroke="#ffb35c" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M60 24 Q34 2 14 14 Q40 38 58 40Z" fill="${light}"/><path d="M120 24 Q146 2 166 14 Q140 38 122 40Z" fill="${light}"/>
      <circle cx="90" cy="116" r="19" fill="#ffb35c"/><circle cx="90" cy="116" r="10" fill="#ffe9b0"/>
      <path d="M50 96 Q10 112 16 158" stroke="${dark}" stroke-width="19" fill="none" stroke-linecap="round"/>
      <path d="M130 96 Q170 112 164 158" stroke="${dark}" stroke-width="19" fill="none" stroke-linecap="round"/>
      <path d="M16 158 L4 186 M164 158 L176 186" stroke="#dfe8f2" stroke-width="8" stroke-linecap="round"/>`,
  };
  return `<svg viewBox="0 0 180 190" width="${Math.round(180)}" aria-hidden="true">${shapes[art] || shapes.imp}</svg>`;
}

export function heroArt() {
  return `<svg viewBox="0 0 180 190" aria-hidden="true">
    <path d="M56 182 L66 96 H114 L124 182Z" fill="#274b73"/>
    <path d="M66 96 L90 182 L114 96 L100 96 L90 140 L80 96Z" fill="#f08a1e"/>
    <circle cx="90" cy="66" r="27" fill="#f2c9a0"/>
    <path d="M62 62 Q64 30 90 28 Q116 30 118 62 Q104 44 90 46 Q76 44 62 62Z" fill="#3a2418"/>
    <circle cx="80" cy="66" r="4" fill="#1a0b14"/><circle cx="100" cy="66" r="4" fill="#1a0b14"/>
    <path d="M81 80 Q90 86 99 80" stroke="#8a4a2a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M66 104 Q34 118 40 150" stroke="#274b73" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M114 104 Q146 92 152 58" stroke="#274b73" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M152 58 L168 14" stroke="#dfe8f2" stroke-width="7" stroke-linecap="round"/>
    <path d="M140 66 L164 54" stroke="#f2b53a" stroke-width="6" stroke-linecap="round"/>
    <circle cx="90" cy="116" r="10" fill="#ffb35c"/>
  </svg>`;
}

function boldNumbers(text) {
  return text.replace(/(\d+)/g, '<b>$1</b>');
}

export function cardHtml(instance, opts = {}) {
  const card = cardView(instance);
  const classes = ['card', `rarity-${card.rarity}`];
  if (opts.unaffordable) classes.push('unaffordable');
  if (opts.selected) classes.push('selected');
  if (opts.pickable) classes.push('pickable');
  const style = `--hue:${card.hue}${opts.style ? ';' + opts.style : ''}`;
  return `<div class="${classes.join(' ')}" style="${style}" ${opts.attrs || ''}
    title="${card.name} — ${card.text}">
    <div class="cost">${card.cost}</div>
    <div class="cname">${card.name}</div>
    <div class="cart">${icon(card.icon)}</div>
    <div class="ctype">${CARD_TYPES[card.type]}${card.rarity === 'rare' ? ' · Rare' : card.rarity === 'uncommon' ? ' · Uncommon' : ''}</div>
    <div class="ctext">${boldNumbers(card.text)}</div>
    ${opts.keyHint ? `<div class="key-hint">${opts.keyHint}</div>` : ''}
  </div>`;
}

export function relicChip(relicId) {
  const relic = RELIC_BY_ID[relicId];
  return `<div class="relic-chip" style="--hue:${relic.hue}" title="${relic.name}: ${relic.text}">${icon(relic.icon)}</div>`;
}

export function hudHtml(state) {
  const run = state.run;
  if (!run) return `<span class="logo">EMBERDECK</span><span class="spacer"></span>
    <button class="hud-btn" data-action="mute">${icon(state.muted ? 'mute' : 'sound')} ${state.muted ? 'Muted' : 'Sound'}</button>`;
  const hpPct = Math.max(0, Math.round((run.player.hp / run.player.maxHp) * 100));
  return `<span class="logo">EMBERDECK</span>
    <span class="stat">${icon('heart')} ${run.player.hp}/${run.player.maxHp}
      <span class="hpbar"><span class="hpfill" style="display:block;width:${hpPct}%"></span></span></span>
    <span class="stat">${icon('coin')} ${run.gold} gold</span>
    <span class="stat">${icon('map')} Floor ${Math.min(run.floor, FLOORS + 1)}/${FLOORS + 1}</span>
    <span class="stat">${icon('layers')} Deck ${run.deck.length}</span>
    <span class="relics">${run.relics.map(relicChip).join('')}</span>
    <span class="spacer"></span>
    <button class="hud-btn" data-action="view-deck">Deck</button>
    <button class="hud-btn" data-action="view-map">Map</button>
    <button class="hud-btn" data-action="mute">${icon(state.muted ? 'mute' : 'sound')}</button>
    <button class="hud-btn" data-action="pause">${icon('pause')}</button>`;
}

export function titleHtml(state) {
  const showcase = ['meteor-fall', 'venom-cloud', 'pyre-blade'].map((id, i) =>
    cardHtml({ id, upgraded: false }, { style: `transform:rotate(${(i - 1) * 7}deg) translateY(${Math.abs(i - 1) * 10}px)` })).join('');
  return `<div class="title-screen">
    <div><h1 class="title">EMBERDECK</h1><div class="subtitle">CLIMB THE ASHEN SPIRE</div></div>
    <div class="title-cards">${showcase}</div>
    <button class="big-btn" data-action="start-run">▶ &nbsp;BEGIN THE CLIMB</button>
    <div class="howto">
      <span><b>Draft</b> cards after every fight</span>
      <span><b>Read intents</b> — block the big hits</span>
      <span><b>Choose your road</b> up 13 floors</span>
      <span><b>Slay the Warden</b> at the top</span>
    </div>
    <div class="keys-help">Click cards to play them · <b>1–9</b> play card · <b>E</b> end turn ·
      <b>M</b> map · <b>Esc</b> pause · seed <b>${state.seed}</b></div>
  </div>`;
}

function statusChips(fighter, isHero) {
  const chips = [];
  if (fighter.poison > 0) chips.push(`<span class="status-chip st-poison">Poison ${fighter.poison}</span>`);
  if (fighter.weak > 0) chips.push(`<span class="status-chip st-weak">Weak ${fighter.weak}</span>`);
  if (fighter.vuln > 0) chips.push(`<span class="status-chip st-vuln">Vulnerable ${fighter.vuln}</span>`);
  if (fighter.strength > 0) chips.push(`<span class="status-chip st-strength">Strength +${fighter.strength}</span>`);
  return `<div class="status-row">${chips.join('')}</div>`;
}

function intentHtml(enemy) {
  const it = enemy.intent;
  if (!it) return '<div class="intent calm">…</div>';
  const dmg = intentDamage(enemy);
  const danger = (it.kind === 'attack' || it.kind === 'poison') && dmg * (it.hits || 1) >= 14;
  const calm = it.kind === 'block' || it.kind === 'charge';
  const iconName = it.kind === 'attack' ? 'sword' : it.kind === 'poison' ? 'drop'
    : it.kind === 'block' ? 'shield' : it.kind === 'buff' ? 'buff'
    : it.kind === 'summon' ? 'summon' : 'debuff';
  return `<div class="intent ${danger ? 'danger' : calm ? 'calm' : ''}"
    title="${enemy.name} intends: ${it.label}">${icon(iconName)} ${intentText(enemy)}</div>`;
}

export function combatHtml(state) {
  const { run, combat } = state;
  const enemies = combat.enemies;
  const slots = enemies.length === 1 ? [880] : enemies.length === 2 ? [720, 1010] : [600, 850, 1100];
  const enemyHtml = enemies.map((enemy, i) => {
    const hpPct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
    const targeted = state.target === enemy && enemy.hp > 0;
    return `<div class="fighter enemy ${enemy.hp <= 0 ? 'dead' : ''} ${targeted ? 'targeted' : ''}"
      id="enemy-${i}" style="left:${slots[i] - 115}px" data-action="target" data-index="${i}"
      title="${enemy.name}${enemy.elite ? ' (Elite)' : enemy.boss ? ' (Boss)' : ''}">
      ${enemy.hp > 0 ? intentHtml(enemy) : '<div class="intent calm">Slain</div>'}
      <div class="art" style="transform:scale(${enemy.scale})">${enemyArt(enemy.art, enemy.hue)}</div>
      <div class="shadow"></div>
      <div class="nameplate">
        <div class="fname">${enemy.name}${enemy.boss && enemy.phase === 2 ? ' — BURNING' : ''}</div>
        <div class="hp-line">
          ${enemy.block > 0 ? `<span class="block-chip">${icon('shield')}${enemy.block}</span>` : ''}
          <span class="hpbar-big"><span class="fill" style="display:block;width:${hpPct}%"></span>
            <span class="hptext">${Math.max(0, enemy.hp)} / ${enemy.maxHp}</span></span>
        </div>
        ${statusChips(enemy)}
      </div>
    </div>`;
  }).join('');
  const p = run.player;
  const heroHp = Math.max(0, Math.round((p.hp / p.maxHp) * 100));
  const hand = combat.hand.map((instance, i) => {
    const card = cardView(instance);
    const mid = (combat.hand.length - 1) / 2;
    const rot = (i - mid) * 4.5;
    const lift = Math.abs(i - mid) * 7;
    return cardHtml(instance, {
      unaffordable: card.cost > combat.energy,
      selected: state.selectedCard === i,
      keyHint: i + 1,
      style: `transform:rotate(${rot}deg) translateY(${lift}px)`,
      attrs: `data-action="play-card" data-index="${i}"`,
    });
  }).join('');
  return `<div class="combat">
    <div class="combat-log"><b>Turn ${combat.turn}</b> — ${state.logLine || 'Play cards, then end your turn.'}</div>
    <div class="arena">
      <div class="fighter hero" id="hero">
        <div style="height:42px"></div>
        <div class="art">${heroArt()}</div>
        <div class="shadow"></div>
        <div class="nameplate">
          <div class="fname">Ember Knight</div>
          <div class="hp-line">
            ${p.block > 0 ? `<span class="block-chip">${icon('shield')}${p.block}</span>` : ''}
            <span class="hpbar-big hero-fill"><span class="fill" style="display:block;width:${heroHp}%"></span>
              <span class="hptext">${p.hp} / ${p.maxHp}</span></span>
          </div>
          ${statusChips(p, true)}
        </div>
      </div>
      ${enemyHtml}
    </div>
    <div class="combat-bar">
      <div class="energy-orb"><div><div class="enum">${combat.energy}/${combat.maxEnergy}</div>
        <div class="elabel">ENERGY</div></div></div>
      <div class="pile draw"><div class="stack">${icon('layers')}</div>
        <div class="pcount">${combat.drawPile.length}</div><div class="plabel">DRAW PILE</div></div>
      <div class="hand">${hand || '<div style="font-size:19px;font-weight:800;color:#ffd9a8;padding-bottom:70px">No cards in hand — end your turn</div>'}</div>
      <div class="pile discard"><div class="stack">${icon('trash')}</div>
        <div class="pcount">${combat.discardPile.length}</div><div class="plabel">DISCARD</div></div>
      <button class="big-btn end-turn" data-action="end-turn" ${combat.over ? 'disabled' : ''}>END TURN ▸</button>
    </div>
  </div>`;
}

export function mapHtml(state) {
  const { run } = state;
  const map = run.map;
  const W = 880, H = 548;
  const yFor = (floor) => H - 34 - ((floor - 1) / FLOORS) * (H - 92);
  const xFor = (node) => node.x * W;
  let edges = '';
  for (const row of map.rows) for (const node of row) {
    for (const nextId of node.next) {
      const target = map.byId[nextId];
      const taken = node.visited && target.visited;
      const open = state.availableIds.includes(nextId) && run.currentNodeId === node.id;
      edges += `<line x1="${xFor(node)}" y1="${yFor(node.floor)}" x2="${xFor(target)}" y2="${yFor(target.floor)}"
        stroke="${taken ? '#ffb35c' : open ? '#ffe9b0' : 'rgba(245,234,217,.34)'}"
        stroke-width="${taken || open ? 4.5 : 2.5}" stroke-dasharray="${taken ? '0' : '7 6'}" stroke-linecap="round"/>`;
    }
  }
  const nodes = map.rows.flat().map((node) => {
    const type = ROOM_TYPES[node.type];
    const available = state.availableIds.includes(node.id);
    const cls = ['map-node', node.type === 'boss' ? 'boss-node' : '',
      node.visited ? 'visited' : '', run.currentNodeId === node.id ? 'current' : '',
      available ? 'available' : ''].join(' ');
    return `<div class="${cls}" style="--hue:${type.hue};left:${xFor(node)}px;top:${yFor(node.floor)}px"
      ${available ? `data-action="enter-room" data-id="${node.id}"` : ''}
      title="Floor ${node.floor}: ${type.label} — ${type.blurb}">${icon(type.icon)}</div>`;
  }).join('');
  const floorTags = map.rows.map((row) =>
    `<div class="floor-tag" style="top:${yFor(row[0].floor)}px">F${row[0].floor}</div>`).join('');
  const legend = ['battle', 'elite', 'rest', 'shop', 'event', 'treasure', 'boss']
    .map((t) => `<span>${icon(ROOM_TYPES[t].icon)} ${ROOM_TYPES[t].label}</span>`).join('');
  return `<div class="map-screen">
    <div class="map-title">THE ASHEN SPIRE</div>
    <div class="map-sub">${run.currentNodeId ? 'Choose your next room — glowing rooms are within reach' : 'Choose your first room and begin the climb'}</div>
    <div class="map-board"><svg class="edges" viewBox="0 0 ${W} ${H}">${edges}</svg>${floorTags}${nodes}</div>
    <div class="map-legend">${legend}</div>
  </div>`;
}

export function rewardHtml(state) {
  const r = state.reward;
  const cards = r.cardChoices.map((id, i) =>
    `<div>${cardHtml({ id, upgraded: false }, { attrs: `data-action="take-card" data-index="${i}"` })}</div>`).join('');
  const relic = r.relic ? `<div class="panel relic-banner">${relicChip(r.relic)}
    <div><h3>Relic claimed: ${RELIC_BY_ID[r.relic].name}</h3><p>${RELIC_BY_ID[r.relic].text}</p></div></div>` : '';
  return `<div class="center-screen">
    <div class="screen-title">VICTORY!</div>
    <div class="screen-sub">You looted <b style="color:#ffd98a">${r.gold} gold</b>${r.relic ? ' and a relic' : ''}. Add a card to your deck:</div>
    ${relic}
    <div class="choice-row">${cards}</div>
    <button class="ghost-btn" data-action="skip-card">Skip — keep the deck lean</button>
  </div>`;
}

export function shopHtml(state) {
  const shop = state.shop;
  const cards = shop.cards.map((item, i) => `<div>
    ${cardHtml({ id: item.id, upgraded: false }, { attrs: `data-action="buy-card" data-index="${i}"` })}
    <div class="price-tag ${item.sold ? 'cant' : state.run.gold < item.price ? 'cant' : ''}">${item.sold ? 'SOLD' : `${item.price} gold`}</div></div>`).join('');
  const relic = shop.relic ? `<div class="panel relic-banner" style="cursor:pointer" data-action="buy-relic">
    ${relicChip(shop.relic.id)}<div><h3>${RELIC_BY_ID[shop.relic.id].name} — ${shop.relic.sold ? 'SOLD' : shop.relic.price + ' gold'}</h3>
    <p>${RELIC_BY_ID[shop.relic.id].text}</p></div></div>` : '';
  return `<div class="center-screen">
    <div class="screen-title">THE ASH MERCHANT</div>
    <div class="screen-sub">“Fine wares for a doomed climber. You carry <b style="color:#ffd98a">${state.run.gold} gold</b>.”</div>
    <div class="choice-row">${cards}</div>
    ${relic}
    <div style="display:flex;gap:16px">
      <button class="ghost-btn" data-action="shop-remove" ${shop.removed || state.run.gold < 75 ? 'disabled style="opacity:.45"' : ''}>
        Remove a card — 75 gold</button>
      <button class="big-btn" data-action="leave-room">LEAVE ▸</button>
    </div>
  </div>`;
}

export function restHtml(state) {
  const heal = Math.round(state.run.player.maxHp * 0.3);
  return `<div class="center-screen">
    <div class="screen-title">CAMPFIRE</div>
    <div class="screen-sub">Embers crackle. The spire waits above — rest, or sharpen your deck?</div>
    <div class="option-cards">
      <div class="panel option" data-action="rest-heal">${icon('rest')}
        <h3>Rest</h3><p>Heal <b>${heal} HP</b> (30% of max).<br>Currently ${state.run.player.hp}/${state.run.player.maxHp} HP.</p></div>
      <div class="panel option" data-action="rest-upgrade">${icon('upgrade')}
        <h3>Forge</h3><p>Upgrade a card in your deck —<br>bigger numbers, same cost.</p></div>
    </div>
  </div>`;
}

export function eventHtml(state) {
  const ev = state.event;
  const options = ev.options.map((opt, i) => `<div class="panel option" data-action="event-choice" data-index="${i}">
    ${icon(opt.icon)}<h3>${opt.title}</h3><p>${opt.text}</p>
    ${opt.costLine ? `<div class="cost-line">${opt.costLine}</div>` : ''}</div>`).join('');
  return `<div class="center-screen">
    <div class="screen-title">${ev.title}</div>
    <div class="screen-sub" style="max-width:760px;line-height:1.5">${ev.body}</div>
    <div class="option-cards">${options}</div>
  </div>`;
}

export function treasureHtml(state) {
  const relic = state.treasureRelic;
  return `<div class="center-screen">
    <div class="screen-title">TREASURE!</div>
    <div class="screen-sub">An ash-caked chest clicks open…</div>
    <div class="panel relic-banner">${relicChip(relic)}
      <div><h3>${RELIC_BY_ID[relic].name}</h3><p>${RELIC_BY_ID[relic].text}</p></div></div>
    <button class="big-btn" data-action="leave-room">TAKE IT &amp; CLIMB ▸</button>
  </div>`;
}

export function endHtml(state, won) {
  const run = state.run;
  return `<div class="center-screen">
    <div class="screen-title" style="font-size:64px">${won ? 'THE SPIRE IS YOURS!' : 'THE ASH CLAIMS YOU'}</div>
    <div class="screen-sub">${won
      ? 'The Warden crumbles. Dawn breaks over a quieter mountain.'
      : `You fell on floor ${Math.min(run.floor, FLOORS + 1)}. The spire keeps your deck.`}</div>
    <div class="panel" style="padding:22px 44px">
      <div class="summary-stats">
        <div class="s"><div class="n">${Math.min(run.floor, FLOORS + 1)}</div><div class="l">Floor</div></div>
        <div class="s"><div class="n">${run.kills}</div><div class="l">Foes slain</div></div>
        <div class="s"><div class="n">${run.deck.length}</div><div class="l">Cards</div></div>
        <div class="s"><div class="n">${run.relics.length}</div><div class="l">Relics</div></div>
        <div class="s"><div class="n">${run.gold}</div><div class="l">Gold</div></div>
        <div class="s"><div class="n">${run.turns}</div><div class="l">Turns</div></div>
      </div>
      <div class="keys-help">Seed <b>${state.seed}</b> — replay it with <b>?seed=${state.seed}</b></div>
    </div>
    <button class="big-btn" data-action="start-run">▶ &nbsp;NEW RUN</button>
  </div>`;
}

export function deckOverlayHtml(state, mode) {
  const cards = state.run.deck.map((instance, i) => cardHtml(instance, {
    pickable: mode !== 'view',
    attrs: mode !== 'view' ? `data-action="deck-pick" data-index="${i}"` : '',
  })).join('');
  const title = mode === 'upgrade' ? 'Choose a card to upgrade'
    : mode === 'remove' ? 'Choose a card to remove' : `Your deck (${state.run.deck.length} cards)`;
  return `<div class="modal-wrap"><div class="panel modal"><h2>${title}</h2>
    <div class="deck-grid">${cards}</div>
    <div style="text-align:center;margin-top:18px">
      <button class="ghost-btn" data-action="close-overlay">Close</button></div>
  </div></div>`;
}

export function pauseOverlayHtml(state) {
  return `<div class="modal-wrap"><div class="panel modal" style="text-align:center;min-width:460px">
    <h2>Paused</h2>
    <div class="keys-help" style="margin-bottom:20px">
      <b>1–9</b> play card &nbsp; <b>E</b> end turn &nbsp; <b>M</b> map<br>
      <b>D</b> deck &nbsp; <b>Esc</b> resume &nbsp; click an enemy to target it<br>
      Poison ticks each turn · Weak cuts damage · Vulnerable amplifies it</div>
    <div style="display:flex;gap:14px;justify-content:center">
      <button class="big-btn" data-action="close-overlay">RESUME</button>
      <button class="ghost-btn" data-action="abandon">Abandon run</button>
    </div></div></div>`;
}
