'use strict';

// =========================================================================
// 1C. REAL COSMIC MOTION / LANIAKEA SUPERCLUSTER FLOW MAP NODES
// =========================================================================
const FLOW_NODES = [
  {
    id: 'repeller', name: 'Dipole Repeller (Cosmic Void)', shortName: 'Dipole Repeller',
    category: 'Under-Dense Void · Pushing From Behind', color: '#5898d8',
    pos: [-68, -12, 42], radius: 11.0, col: [0.22, 0.45, 0.85],
    metric1Label: 'Distance Behind Us', metric1: '~650 million ly',
    metric2Label: 'Effect on Us', metric2: 'Outward Flow Push',
    illus: 'disk',
    desc: 'Identified in 2017, the Dipole Repeller is a vast, unusually empty void opposite the Shapley Supercluster. Because it has far less matter than average, galaxies naturally flow away from it—accounting for roughly half of our Local Group’s 600 km/s velocity.'
  },
  {
    id: 'localgroup_us', name: 'Milky Way & Local Group (Us)', shortName: 'Us · 600 km/s',
    category: 'Our Current Position · Laniakea Outskirts', color: '#78e8ff',
    pos: [0, 0, 0], radius: 5.5, col: [0.46, 0.88, 1.0],
    metric1Label: 'CMB Velocity', metric1: '~600 km/s (2.16M km/h)',
    metric2Label: 'Nested Motions', metric2: '30 → 230 → 110 → 600 km/s',
    illus: 'spiral_arm',
    desc: 'Right here: Earth orbits the Sun at ~30 km/s; our Solar System orbits the Milky Way toward Cygnus at ~230 km/s (Solar Apex near Vega); the Milky Way approaches Andromeda at ~110 km/s; and the whole Local Group streams toward Hydra–Centaurus at ~600 km/s!'
  },
  {
    id: 'virgo', name: 'Virgo Cluster (Home of M87)', shortName: 'Virgo Cluster',
    category: 'Nearest Rich Galaxy Cluster · ~1,300+ Galaxies', color: '#b4d0ff',
    pos: [22, 5, -14], radius: 6.8, col: [0.72, 0.84, 1.0],
    metric1Label: 'Distance from Earth', metric1: '~53.5 million ly',
    metric2Label: 'Mass', metric2: '~1.2 × 10¹⁵ M☉',
    illus: 'cluster',
    desc: 'Our nearest massive galaxy cluster (centred on giant elliptical Messier 87). Both the Local Group and the Virgo Cluster are swept along the same Laniakea river of galaxies toward the Great Attractor.'
  },
  {
    id: 'attractor', name: 'The Great Attractor (Norma Cluster)', shortName: 'Great Attractor',
    category: 'Gravitational Basin · Heart of Laniakea', color: '#ffd070',
    pos: [48, 8, -32], radius: 9.5, col: [1.0, 0.78, 0.36],
    metric1Label: 'Distance from Earth', metric1: '~150–250 million ly',
    metric2Label: 'Direction', metric2: 'Hydra–Centaurus / Norma',
    illus: 'blackhole',
    desc: 'Hidden partly behind the Milky Way’s dusty plane (the “Zone of Avoidance”), the Great Attractor is the central gravitational valley of our Laniakea Supercluster—drawing in tens of thousands of galaxies along converging filaments.'
  },
  {
    id: 'shapley', name: 'Shapley Supercluster', shortName: 'Shapley Supercluster',
    category: 'Largest Nearby Mass Concentration · Centaurus', color: '#ff9654',
    pos: [86, 15, -56], radius: 13.0, col: [1.0, 0.56, 0.28],
    metric1Label: 'Distance from Earth', metric1: '~650 million ly',
    metric2Label: 'Will We Reach It?', metric2: 'No (Dark Energy wins)',
    illus: 'cluster',
    desc: 'Containing over 8,000 galaxies and ~10¹⁶ solar masses, the Shapley Supercluster sits behind the Great Attractor and exerts a huge gravitational tug on us. Yet because dark energy accelerates cosmic expansion, space stretches too fast for us to ever arrive.'
  }
];
