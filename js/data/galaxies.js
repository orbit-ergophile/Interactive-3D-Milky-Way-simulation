'use strict';

// =========================================================================
// 1B. REAL OBSERVED GALAXIES CATALOG (5 REAL GALAXIES IN OUR UNIVERSE)
// =========================================================================
const UNIVERSES = [
  {
    id: 'our',
    name: 'Milky Way Galaxy',
    shortName: 'Milky Way',
    badge: '80,000 Stars · 53 Known Objects',
    category: 'Barred Spiral Galaxy · Local Group',
    color: '#78b8ff',
    bubblePos: [0, 0, 0],
    bubbleCol: [0.46, 0.72, 1.0],
    bgClear: [0.008, 0.014, 0.032],
    metric1Label: 'Diameter', metric1: '~105,700 ly',
    metric2Label: 'Central Black Hole', metric2: 'Sagittarius A* (4.3M M☉)',
    illus: 'spiral_arm',
    desc: 'Our home barred spiral galaxy (100–400 billion stars), complete with dark dust lanes, 53 known Milky Way & Local Group objects, 6 real gravitationally lensed black holes, and our interactive 23-body Solar System.'
  },
  {
    id: 'antennae',
    name: 'Antennae Galaxies (NGC 4038/4039)',
    shortName: 'Antennae (NGC 4038)',
    badge: 'Real Galaxy Collision · 45–65M ly',
    category: 'Interacting Spiral Galaxies · Corvus',
    color: '#a8b8ff',
    bubblePos: [34, 10, -18],
    bubbleCol: [0.62, 0.72, 1.0],
    bgClear: [0.009, 0.012, 0.026],
    metric1Label: 'Distance from Earth', metric1: '~45–65 million ly',
    metric2Label: 'Collision Stage', metric2: 'Active Merger + Tidal Tails',
    illus: 'spiral_arm',
    bh: { id: 'antennae_bh', name: 'NGC 4038/4039 Merging Cores', shortName: 'Antennae Core', category: 'Active Galactic Nucleus · Antennae Galaxies', color: '#ffd088', pos0: [0,0,0], distEarth: '~45–65M ly', distGC: '0 ly', viewDist: 16, viewPitch: 0.42, illus: 'blackhole', bh: { massLabel: '~10–50 Million M☉', eventHorizon: '~30–150M km', diskColA: [1.0, 0.45, 0.12], diskColB: [1.0, 0.90, 0.62], diskBright: 1.30, jetPower: 0.35, spinDir: 1.2, companion: false }, desc: 'Supermassive black holes at the hearts of the colliding spiral galaxies NGC 4038 and NGC 4039, drawing in turbulent gas funneled inward by the galactic merger.' },
    desc: 'A famous real pair of colliding spiral galaxies in the constellation Corvus. Their gravitational interaction has flung two sweeping “antennae” of stars and gas hundreds of thousands of light-years into space, igniting billions of new stars in pink starburst knots.'
  },
  {
    id: 'm87',
    name: 'Messier 87 (Virgo A · M87*)',
    shortName: 'Messier 87',
    badge: 'Giant Elliptical · 5,000 ly Jet',
    category: 'Supergiant Elliptical Galaxy · Virgo Cluster',
    color: '#ffd080',
    bubblePos: [-32, -8, -22],
    bubbleCol: [1.0, 0.76, 0.42],
    bgClear: [0.014, 0.010, 0.018],
    metric1Label: 'Distance from Earth', metric1: '~53.5 million ly',
    metric2Label: 'Central Black Hole', metric2: 'M87* (~6.5 Billion M☉)',
    illus: 'blackhole',
    bh: { id: 'm87_bh', name: 'M87* (First Imaged Black Hole)', shortName: 'M87*', category: 'Supermassive Black Hole · Messier 87', color: '#ff9642', pos0: [0,0,0], distEarth: '~53.5M ly', distGC: '0 ly', viewDist: 16, viewPitch: 0.42, illus: 'blackhole', bh: { massLabel: '~6.5 Billion M☉', eventHorizon: '~38B km wide', diskColA: [1.0, 0.30, 0.05], diskColB: [1.0, 0.84, 0.42], diskBright: 1.48, jetPower: 1.35, spinDir: 1.5, companion: false }, desc: 'In April 2019, the Event Horizon Telescope released the first direct image of a black hole’s shadow—M87*. Weighing ~6.5 billion Suns, it launches a collimated relativistic plasma jet 5,000 light-years across the galaxy.' },
    desc: 'A colossal elliptical galaxy dominating the Virgo Cluster (~1 trillion stars and ~12,000 globular clusters). Its 6.5-billion-solar-mass black hole M87*—the first black hole ever imaged—fires a brilliant blue-white relativistic jet 5,000 light-years long.'
  },
  {
    id: 'hoag',
    name: "Hoag's Object (PGC 54559)",
    shortName: "Hoag's Object",
    badge: 'Real Ring Galaxy · 612M ly',
    category: 'Non-Typical Ring Galaxy · Serpens',
    color: '#6ad8ff',
    bubblePos: [26, -16, 28],
    bubbleCol: [0.42, 0.84, 1.0],
    bgClear: [0.006, 0.014, 0.028],
    metric1Label: 'Distance from Earth', metric1: '~612.8 million ly',
    metric2Label: 'Diameter', metric2: '~121,000 ly',
    illus: 'nebula_orion',
    bh: { id: 'hoag_bh', name: "Hoag's Object Central Core", shortName: "Hoag's Core", category: 'Galactic Core · Hoag’s Object', color: '#ffe088', pos0: [0,0,0], distEarth: '~612.8M ly', distGC: '0 ly', viewDist: 16, viewPitch: 0.42, illus: 'blackhole', bh: { massLabel: '~700 Million M☉ (est.)', eventHorizon: '~4.1B km (est.)', diskColA: [0.95, 0.62, 0.18], diskColB: [1.0, 0.94, 0.72], diskBright: 0.85, jetPower: 0.0, spinDir: 1.0, companion: false }, desc: 'The quiet central supermassive black hole embedded inside the ancient yellow spherical core of Hoag’s Object.' },
    desc: 'Discovered by Arthur Hoag in 1950, Hoag’s Object is one of the rarest real galaxy structures known: a nearly perfect detached outer ring of hot young blue stars surrounding a golden spherical core of ancient stars, separated by a dark gap.'
  },
  {
    id: 'whirlpool',
    name: 'Whirlpool Galaxy (M51a & NGC 5195)',
    shortName: 'Whirlpool (M51)',
    badge: 'Grand-Design Spiral · 23–31M ly',
    category: 'Interacting Spiral Galaxy · Canes Venatici',
    color: '#88c8ff',
    bubblePos: [-28, 18, 26],
    bubbleCol: [0.56, 0.78, 1.0],
    bgClear: [0.008, 0.012, 0.028],
    metric1Label: 'Distance from Earth', metric1: '~23–31 million ly',
    metric2Label: 'Companion Galaxy', metric2: 'NGC 5195 (interacting)',
    illus: 'spiral_arm',
    bh: { id: 'm51_bh', name: 'M51 Seyfert 2 Core', shortName: 'M51 Core', category: 'Active Seyfert 2 Black Hole · M51', color: '#9ed0ff', pos0: [0,0,0], distEarth: '~23–31M ly', distGC: '0 ly', viewDist: 16, viewPitch: 0.42, illus: 'blackhole', bh: { massLabel: '~1 Million M☉', eventHorizon: '~6M km wide', diskColA: [0.35, 0.62, 1.0], diskColB: [1.0, 0.92, 0.76], diskBright: 1.22, jetPower: 0.55, spinDir: 1.3, companion: false }, desc: 'The dust-enshrouded Seyfert 2 active galactic nucleus at the heart of the Whirlpool Galaxy, surrounded by an iconic dark dusty torus.' },
    desc: 'The archetypal “grand-design” spiral galaxy: two sweeping, razor-sharp logarithmic spiral arms studded with pink H II star-forming regions, sculpted by the gravitational pull of its smaller golden companion galaxy NGC 5195 at the tip of one arm.'
  }
];
