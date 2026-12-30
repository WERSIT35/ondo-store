export interface Finish { name: string; swatch: string; image: string; }
export interface Spec { label: string; value: string; }

export interface Product {
  id: string;
  name: string;
  short: string;
  category: CategorySlug;
  type: string;
  price: number;
  was?: number;
  badge?: 'New' | 'Sale';
  soldOut?: boolean;
  image: string;
  imagePos?: string;
  gallery?: { label: string; src: string }[];
  finishes?: Finish[];
  blurb: string;
  stats?: { value: string; label: string }[];
  specs: Spec[];
  inBox?: string[];
  faq?: [string, string][];
  story?: boolean;
  added: number;
}

export type CategorySlug = 'audio' | 'phones' | 'wearables' | 'smart-home' | 'maker';

export interface Category {
  slug: CategorySlug;
  name: string;
  title: string;
  blurb: string;
  image: string;
  imagePos: string;
  types: string[];
}

const img = (n: string) => `img/${n}.jpg`;

export const CATEGORIES: Category[] = [
  { slug: 'audio', name: 'Audio', title: 'Headphones & sound', blurb: 'Over-ear, in-ear and studio sound, picked for comfort on long days.', image: img('cat-audio'), imagePos: '50% 65%', types: ['Over-ear', 'In-ear', 'Open-back', 'Gaming', 'Kids', 'Speakers'] },
  { slug: 'phones', name: 'Phones', title: 'Phones', blurb: 'Flagships and trade-ins, unlocked and ready for any Georgian carrier.', image: img('cat-phones'), imagePos: '50% 65%', types: ['Flagship'] },
  { slug: 'wearables', name: 'Wearables', title: 'Wearables', blurb: 'Watches and trackers that last the week, not the day.', image: img('cat-wearables'), imagePos: '50% 72%', types: ['Watch'] },
  { slug: 'smart-home', name: 'Smart home', title: 'Smart home', blurb: 'Plugs, sensors and hubs. The first drop lands soon.', image: img('life-desk'), imagePos: '50% 40%', types: [] },
  { slug: 'maker', name: 'Maker', title: 'Maker', blurb: 'Dev boards, sensors and kits for the things you build yourself.', image: img('life-desk'), imagePos: '50% 60%', types: ['Dev board'] },
];

const X1_FAQ: [string, string][] = [
  ['Does it work with two devices at once?', 'Yes. Multipoint keeps a laptop and a phone connected and switches to whichever starts playing.'],
  ['Can I replace the ear cushions?', 'They clip off by hand. Spare pairs are in Audio accessories.'],
  ['Is it good for calls?', 'Six microphones pick out your voice and turn down the room around you.'],
  ['What does the warranty cover?', 'Two years on everything except damage from drops or water. Batteries are covered too.'],
];

export const PRODUCTS: Product[] = [
  {
    id: 'studio-x1', name: 'Studio X1', short: 'Over-ear · ANC', category: 'audio', type: 'Over-ear', price: 189, badge: 'New', image: img('x1-graphite'),
    finishes: [
      { name: 'Graphite', swatch: 'linear-gradient(140deg,#5A5A60,#1C1C20)', image: img('x1-graphite') },
      { name: 'Silver', swatch: 'linear-gradient(140deg,#E4E4E6,#8E8E94)', image: img('x1-silver') },
      { name: 'Sand', swatch: 'linear-gradient(140deg,#D9C9AE,#8C7A5E)', image: img('x1-sand') },
    ],
    gallery: [{ label: 'Side', src: img('x1-side') }, { label: 'Cushion', src: img('x1-cushion') }, { label: 'Inside', src: img('teardown') }],
    blurb: 'Closed-back studio sound with adaptive noise cancelling, in a machined aluminium frame that folds flat.',
    stats: [{ value: '40 h', label: 'Battery' }, { value: '−38 dB', label: 'Noise cut' }, { value: '250 g', label: 'Weight' }],
    specs: [
      { label: 'Drivers', value: '40 mm dynamic' }, { label: 'Frequency', value: '4 Hz – 40 kHz' }, { label: 'Noise cancelling', value: 'Adaptive, −38 dB' },
      { label: 'Codecs', value: 'AAC, LDAC' }, { label: 'Battery', value: '40 h, 10 min charge = 4 h' }, { label: 'Connection', value: 'Bluetooth 5.4, USB-C, 3.5 mm' },
      { label: 'Weight', value: '250 g' }, { label: 'Build', value: 'Aluminium band, memory-foam cushions' },
    ],
    inBox: ['Studio X1', 'Travel case', 'USB-C cable', '3.5 mm cable'], faq: X1_FAQ, story: true, added: 10,
  },
  {
    id: 'studio-x1-lite', name: 'Studio X1 Lite', short: 'Over-ear', category: 'audio', type: 'Over-ear', price: 129, image: img('x1-lite'),
    blurb: 'The X1 sound without the extras: lighter frame, simpler controls, the same comfortable cushions.',
    stats: [{ value: '30 h', label: 'Battery' }, { value: '220 g', label: 'Weight' }, { value: 'USB-C', label: 'Charging' }],
    specs: [{ label: 'Drivers', value: '40 mm dynamic' }, { label: 'Noise cancelling', value: 'Passive' }, { label: 'Battery', value: '30 h' }, { label: 'Connection', value: 'Bluetooth 5.3, USB-C' }, { label: 'Weight', value: '220 g' }],
    inBox: ['Studio X1 Lite', 'Soft pouch', 'USB-C cable'], added: 7,
  },
  {
    id: 'air-buds', name: 'Air Buds', short: 'In-ear · ANC', category: 'audio', type: 'In-ear', price: 99, image: img('air-buds'),
    blurb: 'Small, sealed and sure-fitting earbuds with noise cancelling and a pocket-sized charging case.',
    stats: [{ value: '8 h', label: 'Buds' }, { value: '32 h', label: 'With case' }, { value: 'IPX4', label: 'Sweat' }],
    specs: [{ label: 'Drivers', value: '11 mm' }, { label: 'Noise cancelling', value: 'Active' }, { label: 'Battery', value: '8 h + 24 h case' }, { label: 'Water', value: 'IPX4' }, { label: 'Charging', value: 'USB-C, wireless' }],
    inBox: ['Air Buds', 'Charging case', '3 tip sizes', 'USB-C cable'], added: 8,
  },
  {
    id: 'pro-monitor', name: 'Pro Monitor', short: 'Open-back · studio', category: 'audio', type: 'Open-back', price: 249, image: img('pro-monitor'),
    blurb: 'Open-back reference headphones for mixing and long listening, with velour pads and a steel band.',
    stats: [{ value: '50 mm', label: 'Drivers' }, { value: '80 Ω', label: 'Impedance' }, { value: '310 g', label: 'Weight' }],
    specs: [{ label: 'Drivers', value: '50 mm dynamic' }, { label: 'Design', value: 'Open-back' }, { label: 'Impedance', value: '80 Ω' }, { label: 'Cable', value: 'Detachable, 3 m' }, { label: 'Weight', value: '310 g' }],
    inBox: ['Pro Monitor', 'Coiled cable', '6.3 mm adapter'], added: 5,
  },
  {
    id: 'arc-gaming', name: 'Arc Gaming', short: 'Over-ear · mic', category: 'audio', type: 'Gaming', price: 159, soldOut: true, image: img('arc-gaming'),
    blurb: 'Low-latency wireless headset with a flip-to-mute boom mic and soft lime accents.',
    stats: [{ value: '20 ms', label: 'Latency' }, { value: '36 h', label: 'Battery' }, { value: 'Flip', label: 'Mute mic' }],
    specs: [{ label: 'Connection', value: '2.4 GHz dongle, Bluetooth' }, { label: 'Latency', value: '20 ms' }, { label: 'Battery', value: '36 h' }, { label: 'Mic', value: 'Detachable boom' }],
    inBox: ['Arc Gaming', 'USB-C dongle', 'Boom mic'], added: 4,
  },
  {
    id: 'mini-kids', name: 'Mini Kids', short: 'Volume-limited', category: 'audio', type: 'Kids', price: 59, image: img('mini-kids'),
    blurb: 'Soft, bendable headphones for small heads, capped at 85 dB to protect young ears.',
    stats: [{ value: '85 dB', label: 'Volume cap' }, { value: '24 h', label: 'Battery' }, { value: '150 g', label: 'Weight' }],
    specs: [{ label: 'Volume limit', value: '85 dB' }, { label: 'Battery', value: '24 h' }, { label: 'Build', value: 'Bendable band' }, { label: 'Ages', value: '3+' }],
    inBox: ['Mini Kids', 'Sticker sheet', 'USB-C cable'], added: 3,
  },
  {
    id: 'orbit-speaker', name: 'Orbit Speaker', short: '360° sound · IP67', category: 'audio', type: 'Speakers', price: 119, image: img('orbit-speaker'),
    blurb: 'A pocketable tower of 360° sound with a lime glow ring, waterproof enough for the beach at Batumi.',
    stats: [{ value: '360°', label: 'Sound' }, { value: 'IP67', label: 'Water' }, { value: '18 h', label: 'Battery' }],
    specs: [{ label: 'Output', value: '20 W' }, { label: 'Water', value: 'IP67' }, { label: 'Battery', value: '18 h' }, { label: 'Pairing', value: 'Stereo pair two speakers' }],
    inBox: ['Orbit Speaker', 'USB-C cable'], added: 9,
  },
  {
    id: 'pulse-watch', name: 'Pulse Watch', short: 'Health · GPS', category: 'wearables', type: 'Watch', price: 149, was: 169, badge: 'Sale', image: img('cat-wearables'), imagePos: '50% 72%',
    blurb: 'A round, quiet smartwatch with GPS, heart-rate tracking and a battery that lasts the week.',
    stats: [{ value: '7 days', label: 'Battery' }, { value: 'GPS', label: 'Built in' }, { value: '5 ATM', label: 'Water' }],
    specs: [{ label: 'Display', value: '1.4″ AMOLED' }, { label: 'Battery', value: '7 days' }, { label: 'Sensors', value: 'Heart rate, SpO₂, GPS' }, { label: 'Water', value: '5 ATM' }],
    inBox: ['Pulse Watch', 'Magnetic charger'], added: 9,
  },
  {
    id: 'nano-board', name: 'Nano Dev Board', short: 'STM32 · USB-C', category: 'maker', type: 'Dev board', price: 29, image: img('nano-board'), imagePos: '50% 55%',
    blurb: 'A breadboard-friendly STM32 board with USB-C, onboard debugger and every pin broken out.',
    stats: [{ value: '480 MHz', label: 'Core' }, { value: '1 MB', label: 'RAM' }, { value: 'USB-C', label: 'Power' }],
    specs: [{ label: 'MCU', value: 'STM32 Cortex-M7' }, { label: 'Clock', value: '480 MHz' }, { label: 'Interfaces', value: 'SPI, I²C, UART, CAN' }, { label: 'Debug', value: 'Onboard ST-LINK' }],
    inBox: ['Nano Dev Board', 'Header pins'], added: 8,
  },
  {
    id: 'nova-8', name: 'Nova 8', short: '256 GB · unlocked', category: 'phones', type: 'Flagship', price: 649, image: img('phone'), imagePos: '50% 50%',
    blurb: 'A matte graphite flagship with a bright 6.4″ screen, all-day battery and a camera that handles night.',
    stats: [{ value: '6.4″', label: 'Display' }, { value: '2 days', label: 'Battery' }, { value: '256 GB', label: 'Storage' }],
    specs: [{ label: 'Display', value: '6.4″ OLED, 120 Hz' }, { label: 'Storage', value: '256 GB' }, { label: 'Battery', value: '4,800 mAh' }, { label: 'Network', value: '5G, unlocked' }],
    inBox: ['Nova 8', 'USB-C cable', 'SIM tool'], added: 6,
  },
];

export const product = (id: string) => PRODUCTS.find((p) => p.id === id);
export const category = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const IMG = img;

export const PROMOS: Record<string, number> = { ONDO10: 0.1 };
export const FREE_DELIVERY_FROM = 50;
