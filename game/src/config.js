// Stillwater Ledger — the numbers of the lake.
// Every tunable that decides what a day on the water feels like lives here:
// the clock, the five depth zones, the twelve species that swim in them, and
// the three dock-shop upgrades a good day's catch can buy.

export const FIELD = {
  width: 1280,
  height: 800,
  waterline: 300,
  bottom: 760,
  dockRight: 300,
};

export const DAY_SECONDS = 180;
export const STEP = 1 / 120;

export const CAST = {
  minPower: 0.18,
  maxPower: 1,
  chargeSeconds: 1.15,
  minDistance: 120,
  maxDistance: 900,
  gravity: 1500,
};

export const FIGHT = {
  reelSpeed: 95,
  tensionReelRate: 46,
  tensionEaseRate: 30,
  tensionSurgeRate: 55,
  slackEscapeSeconds: 2.6,
  breakTension: 100,
  safeTension: 68,
};

// The five depth zones, shallow to deep. A cast that lands farther from the
// dock sinks through the zones; where the angler stops the lure decides what
// can bite. Each zone tints the water and stocks its own species.
export const ZONES = [
  { id: 'reed', name: 'Reed Edge', depth: 0.16, tint: '#2e7d6b', light: '#57b28f' },
  { id: 'sunlit', name: 'Sunlit Shelf', depth: 0.36, tint: '#27708a', light: '#4d97b5' },
  { id: 'weed', name: 'Weed Bed', depth: 0.55, tint: '#1f5f7a', light: '#3d84a3' },
  { id: 'drop', name: 'The Drop-Off', depth: 0.76, tint: '#174a6e', light: '#2d6a94' },
  { id: 'deep', name: 'Deep Hollow', depth: 0.95, tint: '#0f3860', light: '#20567f' },
];

// Twelve species. weightKg is [smallest, a great one]; pricePerKg is what the
// dock shop pays; rarity bends how often the species takes the lure; the
// colours and the body plan (in render.js, keyed by `shape`) make each one
// look like itself on the end of the line.
export const SPECIES = [
  { id: 'bluegill', name: 'Bluegill', zones: [0, 1], shape: 'panfish', rarity: 1.0, weightKg: [0.1, 0.9], pricePerKg: 6, body: '#7fae4c', belly: '#e8d98a', fin: '#3f6d8e', stripe: '#4c7a3f' },
  { id: 'perch', name: 'Yellow Perch', zones: [0, 1, 2], shape: 'perch', rarity: 0.95, weightKg: [0.1, 1.1], pricePerKg: 8, body: '#d9a441', belly: '#f2e3b3', fin: '#c96a2e', stripe: '#7a5a1e' },
  { id: 'crappie', name: 'Black Crappie', zones: [1, 2], shape: 'panfish', rarity: 0.8, weightKg: [0.2, 1.6], pricePerKg: 9, body: '#9db3a8', belly: '#e6ead9', fin: '#4d5d55', stripe: '#37473f' },
  { id: 'bass', name: 'Largemouth Bass', zones: [1, 2], shape: 'bass', rarity: 0.75, weightKg: [0.4, 4.2], pricePerKg: 11, body: '#5d8a4a', belly: '#eef0d8', fin: '#3c5c30', stripe: '#2c4524' },
  { id: 'trout', name: 'Rainbow Trout', zones: [2, 3], shape: 'trout', rarity: 0.6, weightKg: [0.3, 3.4], pricePerKg: 16, body: '#8fa8b5', belly: '#f4ece2', fin: '#b56a7a', stripe: '#d98a9a' },
  { id: 'catfish', name: 'Channel Catfish', zones: [2, 3, 4], shape: 'catfish', rarity: 0.55, weightKg: [0.6, 6.8], pricePerKg: 10, body: '#6d7484', belly: '#cfd2cf', fin: '#494f5e', stripe: '#565e6e' },
  { id: 'walleye', name: 'Walleye', zones: [3, 4], shape: 'perch', rarity: 0.5, weightKg: [0.5, 5.1], pricePerKg: 15, body: '#a89a55', belly: '#e9e2c4', fin: '#6d6335', stripe: '#57502c' },
  { id: 'pike', name: 'Northern Pike', zones: [2, 3], shape: 'pike', rarity: 0.42, weightKg: [0.8, 7.5], pricePerKg: 13, body: '#5f7d4f', belly: '#dfe5c8', fin: '#47603a', stripe: '#c9d6a4' },
  { id: 'carp', name: 'Mirror Carp', zones: [1.0, 3, 4], shape: 'carp', rarity: 0.4, weightKg: [1.0, 9.6], pricePerKg: 9, body: '#b07f3f', belly: '#ecd9ae', fin: '#8a5f2a', stripe: '#8a6a34' },
  { id: 'sturgeon', name: 'Lake Sturgeon', zones: [4], shape: 'sturgeon', rarity: 0.22, weightKg: [2.5, 18.0], pricePerKg: 18, body: '#7d7468', belly: '#ddd5c2', fin: '#575046', stripe: '#99917f' },
  { id: 'muskie', name: 'Muskellunge', zones: [3, 4], shape: 'pike', rarity: 0.16, weightKg: [3.0, 16.5], pricePerKg: 22, body: '#77875c', belly: '#e3e8cf', fin: '#55663f', stripe: '#93a476' },
  { id: 'koi', name: 'Golden Koi', zones: [0, 4], shape: 'carp', rarity: 0.05, weightKg: [1.2, 5.0], pricePerKg: 50, body: '#e8a91c', belly: '#ffe9a8', fin: '#d97b1e', stripe: '#fff3cf' },
];

export const UPGRADES = [
  { id: 'rod', name: 'Cedar Flex Rod', cost: 45, blurb: 'Tension rises 25% slower in a fight' },
  { id: 'line', name: 'Braided Line 20lb', cost: 60, blurb: 'The line holds to 118 tension, not 100' },
  { id: 'lure', name: 'Golden Spinner Lure', cost: 80, blurb: 'Rare species bite twice as often' },
];

export const SAYINGS = [
  'The lake pays patience.',
  'Watch the ripple, not the clock.',
  'A quiet dock, a loud creel.',
  'Every cast is a small wager.',
];
