// The branching climb: 12 floors of rooms ending in the boss at the spire
// top. Each floor offers 3-4 rooms; edges link a room to the nearest rooms
// above, so the road ahead is always visible and every route is a choice
// between safety (rest, shop) and power (elites drop relics).
export const ROOM_TYPES = {
  battle: { label: 'Battle', icon: 'sword', hue: 14, blurb: 'Fight for gold and a card' },
  elite: { label: 'Elite', icon: 'skull', hue: 275, blurb: 'Hard fight, drops a relic' },
  rest: { label: 'Campfire', icon: 'flame', hue: 36, blurb: 'Heal 30% or upgrade a card' },
  shop: { label: 'Merchant', icon: 'coin', hue: 48, blurb: 'Buy cards, relics, remove a card' },
  event: { label: 'Mystery', icon: 'question', hue: 190, blurb: 'A strange encounter…' },
  treasure: { label: 'Treasure', icon: 'gem', hue: 160, blurb: 'A free relic, no fight' },
  boss: { label: 'The Spire Warden', icon: 'crown', hue: 0, blurb: 'End the run — or be ended' },
};

export const FLOORS = 12; // floors 1..12, then the boss row

function roomTypeFor(rng, floor) {
  if (floor === 1) return 'battle';
  if (floor === FLOORS) return 'rest'; // a campfire before the boss
  if (floor === 6) return rng.chance(0.5) ? 'treasure' : 'battle';
  const roll = rng.next();
  if (floor >= 4 && roll < 0.16) return 'elite';
  if (roll < 0.30) return 'event';
  if (roll < 0.42) return 'rest';
  if (roll < 0.54) return 'shop';
  return 'battle';
}

export function generateMap(rng) {
  const rows = [];
  for (let floor = 1; floor <= FLOORS; floor++) {
    const count = floor === FLOORS ? 2 : rng.int(3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      const spread = count === 1 ? 0.5 : i / (count - 1);
      row.push({
        id: `f${floor}-${i}`, floor, index: i,
        type: roomTypeFor(rng, floor),
        x: 0.17 + spread * 0.66 + (rng.next() - 0.5) * 0.09,
        next: [], visited: false,
      });
    }
    rows.push(row);
  }
  const boss = { id: 'boss', floor: FLOORS + 1, index: 0, type: 'boss', x: 0.5, next: [], visited: false };
  rows.push([boss]);
  // Link each room upward to the 1-2 nearest rooms on the next floor.
  for (let f = 0; f < rows.length - 1; f++) {
    for (const node of rows[f]) {
      const above = rows[f + 1].slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next = [above[0].id];
      if (above[1] && rng.chance(0.55)) node.next.push(above[1].id);
    }
    // Guarantee every room above is reachable from somewhere below.
    for (const target of rows[f + 1]) {
      if (!rows[f].some((n) => n.next.includes(target.id))) {
        const nearest = rows[f].slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { rows, byId: Object.fromEntries(rows.flat().map((n) => [n.id, n])) };
}

// Rooms the player may enter next: floor 1 at the start, else the current
// room's outgoing edges.
export function availableRooms(map, currentId) {
  if (!currentId) return map.rows[0];
  return map.byId[currentId].next.map((id) => map.byId[id]);
}
