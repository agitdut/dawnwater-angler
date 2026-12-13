// Dawnwater Angler data: species, spots, gear, and the day's clock phases.
// Everything the simulation and the panels read lives here so the rules of
// the lake sit in one place.

export const PHASES = [
  { id: 'dawn', name: 'Dawn', from: 5, sky: ['#2e4a7a', '#e8907c', '#f7c873'], sun: '#ffd98a', water: ['#3d7ea6', '#173f5c'], glow: 0.9 },
  { id: 'day', name: 'Midday', from: 9, sky: ['#4aa3df', '#9fd4f2', '#dff3fb'], sun: '#fff3b0', water: ['#2f9db8', '#14506e'], glow: 0.55 },
  { id: 'dusk', name: 'Dusk', from: 16, sky: ['#3b2f63', '#c65d7b', '#f2a65a'], sun: '#ffb26b', water: ['#4a6fa5', '#1c2f52'], glow: 1 },
  { id: 'night', name: 'Night', from: 19, sky: ['#0b1026', '#1d2a52', '#33477d'], sun: '#e8ecf7', water: ['#274b73', '#0d2038'], glow: 0.8 },
];

export function phaseAt(hour) {
  let current = PHASES[0];
  for (const phase of PHASES) if (hour >= phase.from) current = phase;
  return current;
}

// depth: 0 = just under the surface, 1 = on the lake bed.
// spots/times: relative weights; a missing key means the fish never shows.
export const SPECIES = [
  { id: 'minnow', name: 'Glass Minnow', rarity: 1, kg: [0.05, 0.3], coins: 3, depth: 0.15, fight: 0.25,
    body: '#bfe3ea', belly: '#eefafd', fin: '#7fb8c9', pattern: 'plain',
    spots: { reeds: 10, channel: 6, pier: 8 }, times: { dawn: 6, day: 10, dusk: 6, night: 3 } },
  { id: 'perch', name: 'Amber Perch', rarity: 1, kg: [0.3, 1.4], coins: 9, depth: 0.35, fight: 0.45,
    body: '#e8a33d', belly: '#f7ddae', fin: '#c96f2e', pattern: 'stripes',
    spots: { reeds: 10, channel: 5, pier: 6 }, times: { dawn: 8, day: 10, dusk: 8, night: 2 } },
  { id: 'bass', name: 'Sun Bass', rarity: 2, kg: [0.8, 3.2], coins: 18, depth: 0.45, fight: 0.7,
    body: '#5d9153', belly: '#e6efc8', fin: '#3e6b38', pattern: 'stripe-side',
    spots: { reeds: 8, channel: 7, pier: 4 }, times: { dawn: 9, day: 8, dusk: 10, night: 1 } },
  { id: 'trout', name: 'Copper Trout', rarity: 2, kg: [0.6, 2.6], coins: 24, depth: 0.3, fight: 0.85,
    body: '#b87347', belly: '#f3d9bd', fin: '#8a4f2c', pattern: 'spots',
    spots: { reeds: 5, channel: 9, pier: 3 }, times: { dawn: 10, day: 6, dusk: 9, night: 2 } },
  { id: 'pike', name: 'Reed Pike', rarity: 3, kg: [1.5, 6.5], coins: 42, depth: 0.4, fight: 1.1,
    body: '#4e7a4a', belly: '#dfe8c0', fin: '#33542f', pattern: 'longspots', long: true,
    spots: { reeds: 9, channel: 6, pier: 2 }, times: { dawn: 9, day: 5, dusk: 10, night: 3 } },
  { id: 'catfish', name: 'Stone Catfish', rarity: 3, kg: [2, 9], coins: 55, depth: 0.92, fight: 1.15,
    body: '#5b5f6e', belly: '#b9bcc7', fin: '#3c404c', pattern: 'whiskers',
    spots: { reeds: 2, channel: 10, pier: 6 }, times: { dawn: 4, day: 3, dusk: 8, night: 10 } },
  { id: 'eel', name: 'Velvet Eel', rarity: 3, kg: [0.8, 3.8], coins: 64, depth: 0.8, fight: 1.0,
    body: '#4a3b63', belly: '#9a86bd', fin: '#33264a', pattern: 'eel', long: true,
    spots: { reeds: 3, channel: 7, pier: 9 }, times: { dawn: 2, day: 1, dusk: 7, night: 10 } },
  { id: 'salmon', name: 'Mist Salmon', rarity: 4, kg: [2.5, 8], coins: 95, depth: 0.55, fight: 1.35,
    body: '#c96f7d', belly: '#f6e3da', fin: '#96505e', pattern: 'spots',
    spots: { reeds: 2, channel: 10, pier: 4 }, times: { dawn: 10, day: 4, dusk: 8, night: 2 } },
  { id: 'koi', name: 'Moon Koi', rarity: 4, kg: [1.2, 5], coins: 130, depth: 0.25, fight: 0.9,
    body: '#f2ede2', belly: '#ffffff', fin: '#e0d5bd', pattern: 'koi',
    spots: { reeds: 3, channel: 3, pier: 10 }, times: { dawn: 3, day: 2, dusk: 8, night: 10 } },
  { id: 'arowana', name: 'Gilded Arowana', rarity: 5, kg: [3, 11], coins: 260, depth: 0.2, fight: 1.6,
    body: '#d9a62e', belly: '#f7e3a1', fin: '#b07f1c', pattern: 'scales', long: true,
    spots: { reeds: 1, channel: 4, pier: 6 }, times: { dawn: 6, day: 2, dusk: 6, night: 8 } },
];

export const SPOTS = [
  { id: 'reeds', name: 'Reed Shallows', key: '1', waterY: 318, maxDepthM: 3,
    blurb: 'Warm shallows. Perch and pike hide in the reeds at first light.' },
  { id: 'channel', name: 'Deep Channel', key: '2', waterY: 306, maxDepthM: 9,
    blurb: 'Cold deep water. Salmon run it at dawn; catfish own the bed.' },
  { id: 'pier', name: 'Moonlit Pier', key: '3', waterY: 326, maxDepthM: 5,
    blurb: 'Old pier posts. Koi and eels come out when the light goes.' },
];

export const GEAR = {
  rod: [
    { name: 'Willow Rod', cast: 430, price: 0, note: 'Casts to the near reeds.' },
    { name: 'Ash Rod', cast: 560, price: 90, note: 'Reaches the channel edge.' },
    { name: 'Carbon Rod', cast: 700, price: 240, note: 'Full-water casts, true aim.' },
  ],
  line: [
    { name: 'Twine Line', snap: 88, price: 0, note: 'Snaps if you bully a big fish.' },
    { name: 'Braided Line', snap: 94, price: 80, note: 'Forgives a hard surge.' },
    { name: 'Silksteel Line', snap: 99, price: 220, note: 'Nearly unbreakable.' },
  ],
  lure: [
    { name: 'Bread Crust', rare: 1, window: 0.55, price: 0, note: 'Honest bait for honest fish.' },
    { name: 'Copper Spoon', rare: 1.8, window: 0.7, price: 110, note: 'Flash draws the wary ones.' },
    { name: 'Moon Moth Fly', rare: 3, window: 0.85, price: 300, note: 'Legends rise for it at dusk.' },
  ],
};

export const BAIT_PRICE = 15;
export const DAY_START = 5.5;   // 05:30
export const DAY_END = 20.5;    // 20:30, then the day is tallied

export function formatClock(hour) {
  const h = Math.floor(hour);
  const m = Math.floor((hour - h) * 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
