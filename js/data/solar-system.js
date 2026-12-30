'use strict';

// =========================================================================
// 2. COMPLETE REAL SOLAR SYSTEM BODIES (J2000 EPHEMERIS + TRUE-SIZE MODE)
// =========================================================================
// J2000 Epoch = 2000-01-01T12:00:00Z. L0Deg = real J2000 mean longitude!
const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);
function dateToJ2000Days(dateObj) { return (dateObj.getTime() - J2000_MS) / 86400000; }

const SOLAR_BODIES = [
  { id: 'sun', name: 'The Sun', shortName: 'Sun', category: 'G2V Main-Sequence Star · Centre', color: '#ffcf66', shaderType: 0, a: 0, e: 0, inclDeg: 0, ascDeg: 0, argDeg: 0, L0Deg: 0, radius: 4.3, trueRadius: 5.5, realAU: 0, periodDays: 1, rotSpeed: 0.14, tiltDeg: 7.25, viewDist: 16.5, metric1Label: 'Diameter', metric1: '1,392,700 km', metric2Label: 'Surface Temp', metric2: '~5,500 °C', illus: 'solarsystem', desc: 'Containing 99.86% of the Solar System’s mass, the Sun’s boiling convective photosphere hosts dark magnetic sunspots, looping plasma prominences, and a streaming solar wind.' },
  { id: 'mercury', name: 'Mercury', shortName: 'Mercury', category: 'Terrestrial Planet · Innermost World', color: '#b8b0a6', shaderType: 1, a: 9.4, e: 0.2056, inclDeg: 7.0, ascDeg: 48.3, argDeg: 29.1, L0Deg: 252.25, radius: 0.44, trueRadius: 0.08, realAU: 0.387, periodDays: 87.969, rotSpeed: 0.08, tiltDeg: 0.03, viewDist: 2.3, metric1Label: 'Distance from Sun', metric1: '0.39 AU (58M km)', metric2Label: 'Orbital Period', metric2: '88.0 days', illus: 'solarsystem', desc: 'Smallest and innermost planet with a highly eccentric orbit (e = 0.206). Its cratered silicate crust catches razor-sharp terminator shadows.' },
  { id: 'venus', name: 'Venus', shortName: 'Venus', category: 'Terrestrial Planet · Greenhouse World', color: '#ebd09a', shaderType: 2, a: 13.6, e: 0.0068, inclDeg: 3.39, ascDeg: 76.7, argDeg: 54.9, L0Deg: 181.98, radius: 0.80, trueRadius: 0.18, realAU: 0.723, periodDays: 224.701, rotSpeed: -0.05, tiltDeg: 177.4, viewDist: 3.2, metric1Label: 'Distance from Sun', metric1: '0.72 AU (108M km)', metric2Label: 'Orbital Period', metric2: '224.7 days', illus: 'solarsystem', desc: 'Shrouded in golden sulfuric-acid clouds and a ~465 °C CO₂ greenhouse atmosphere, Venus rotates slowly backwards (retrograde).' },
  { id: 'earth', name: 'Earth', shortName: 'Earth', category: 'Terrestrial Planet · Ocean World', color: '#5ab4ff', shaderType: 3, a: 18.8, e: 0.0167, inclDeg: 0.0, ascDeg: 0.0, argDeg: 102.9, L0Deg: 100.46, radius: 0.88, trueRadius: 0.19, realAU: 1.000, periodDays: 365.256, rotSpeed: 1.25, tiltDeg: 23.44, viewDist: 3.6, metric1Label: 'Distance from Sun', metric1: '1.00 AU (150M km)', metric2Label: 'Orbital Period', metric2: '365.25 days', illus: 'solarsystem', desc: 'Our living ocean world with moving clouds, specular seas, polar auroras, night-side city lights, and a protective magnetosphere deflecting the solar wind.' },
  { id: 'iss', name: 'International Space Station', shortName: 'ISS', category: 'Orbital Laboratory · Low Earth Orbit', color: '#ffffff', shaderType: 16, parentId: 'earth', a: 1.24, e: 0.0, inclDeg: 51.6, ascDeg: 30, argDeg: 0, L0Deg: 40, radius: 0.07, trueRadius: 0.04, realAU: 1.000, periodDays: 0.064 * 80, rotSpeed: 1.5, tiltDeg: 0, viewDist: 1.55, metric1Label: 'Altitude', metric1: '~408 km (LEO)', metric2Label: 'Orbital Speed', metric2: '7.66 km/s', illus: 'pulsar', desc: 'Continuously inhabited since 2000, the ISS orbits Earth at 51.6° inclination roughly 15.5 times per day (slowed visually here so you can track it).' },
  { id: 'moon', name: 'The Moon', shortName: 'Moon', category: 'Natural Satellite · Orbiting Earth', color: '#cfd6e2', shaderType: 4, parentId: 'earth', a: 2.45, e: 0.0549, inclDeg: 5.14, ascDeg: 125, argDeg: 0, L0Deg: 218.3, radius: 0.24, trueRadius: 0.06, realAU: 1.0026, periodDays: 27.322, rotSpeed: 0.22, tiltDeg: 6.68, viewDist: 1.7, metric1Label: 'Distance from Earth', metric1: '~384,400 km', metric2Label: 'Orbital Period', metric2: '27.3 days', illus: 'solarsystem', desc: 'Earth’s tidally locked satellite featuring dark basaltic maria and bright highlands like Tycho Crater. Casts real solar eclipse shadows when aligned with Earth!' },
  { id: 'jwst', name: 'James Webb Space Telescope', shortName: 'JWST', category: 'Infrared Observatory · Sun–Earth L2', color: '#ffe478', shaderType: 16, l2Earth: true, a: 0, e: 0, inclDeg: 0, ascDeg: 0, argDeg: 0, L0Deg: 0, radius: 0.11, trueRadius: 0.06, realAU: 1.01, periodDays: 365.256, rotSpeed: 0.2, tiltDeg: 0, viewDist: 1.8, metric1Label: 'Location', metric1: 'Sun–Earth L2 (1.5M km)', metric2Label: 'Mirror Diameter', metric2: '6.5 m Gold-Coated', illus: 'pulsar', desc: 'Stationed 1.5 million km beyond Earth at the Sun–Earth L2 Lagrange point, JWST peers into the earliest galaxies and exoplanet atmospheres in infrared light.' },
  { id: 'mars', name: 'Mars', shortName: 'Mars', category: 'Terrestrial Planet · The Red Planet', color: '#e07b58', shaderType: 5, a: 24.8, e: 0.0934, inclDeg: 1.85, ascDeg: 49.6, argDeg: 286.5, L0Deg: 355.45, radius: 0.58, trueRadius: 0.11, realAU: 1.524, periodDays: 686.98, rotSpeed: 1.20, tiltDeg: 25.19, viewDist: 2.6, metric1Label: 'Distance from Sun', metric1: '1.52 AU (228M km)', metric2Label: 'Orbital Period', metric2: '687.0 days', illus: 'solarsystem', desc: 'Iron-oxide desert world home to Olympus Mons, the 4,000-km Valles Marineris canyon, polar ice caps, and moons Phobos and Deimos.' },
  { id: 'ceres', name: 'Ceres', shortName: 'Ceres', category: 'Dwarf Planet · Main Asteroid Belt', color: '#a9a29b', shaderType: 11, a: 31.2, e: 0.0758, inclDeg: 10.59, ascDeg: 80.3, argDeg: 73.6, L0Deg: 153.9, radius: 0.30, trueRadius: 0.05, realAU: 2.767, periodDays: 1680.0, rotSpeed: 1.6, tiltDeg: 4.0, viewDist: 1.9, metric1Label: 'Distance from Sun', metric1: '2.77 AU (414M km)', metric2Label: 'Orbital Period', metric2: '4.60 years', illus: 'solarsystem', desc: 'Largest body in the Main Asteroid Belt and the only inner dwarf planet, famous for bright sodium-carbonate salt deposits inside Occator Crater.' },
  { id: 'jupiter', name: 'Jupiter', shortName: 'Jupiter', category: 'Gas Giant · Largest Planet', color: '#e0b082', shaderType: 6, a: 41.5, e: 0.0489, inclDeg: 1.30, ascDeg: 100.5, argDeg: 273.9, L0Deg: 34.40, radius: 2.45, trueRadius: 2.10, realAU: 5.204, ringInner: 2.95, ringOuter: 3.55, ringStyle: 2, periodDays: 4332.59, rotSpeed: 2.4, tiltDeg: 3.13, viewDist: 8.8, metric1Label: 'Distance from Sun', metric1: '5.20 AU (778M km)', metric2Label: 'Orbital Period', metric2: '11.86 years', illus: 'solarsystem', desc: 'Colossal gas giant striped with turbulent ammonia belts and the Great Red Spot, shepherding L4/L5 Trojan asteroid swarms and 95+ moons.' },
  { id: 'europa', name: 'Europa', shortName: 'Europa', category: 'Galilean Moon · Subsurface Ocean', color: '#d8e4f0', shaderType: 12, parentId: 'jupiter', a: 4.25, e: 0.009, inclDeg: 0.47, ascDeg: 0, argDeg: 0, L0Deg: 120, radius: 0.23, trueRadius: 0.06, realAU: 5.208, periodDays: 3.551, rotSpeed: 0.4, tiltDeg: 0.1, viewDist: 1.7, metric1Label: 'Orbits', metric1: 'Jupiter (671k km)', metric2Label: 'Orbital Period', metric2: '3.55 days', illus: 'solarsystem', desc: 'Encased in a fractured water-ice crust over a warm global salty ocean heated by Jupiter’s tidal flexing.' },
  { id: 'saturn', name: 'Saturn', shortName: 'Saturn', category: 'Gas Giant · Ringed World', color: '#ebd39b', shaderType: 7, a: 56.5, e: 0.0565, inclDeg: 2.49, ascDeg: 113.7, argDeg: 339.4, L0Deg: 49.94, radius: 2.02, trueRadius: 1.75, realAU: 9.582, ringInner: 2.55, ringOuter: 4.95, ringStyle: 0, periodDays: 10759.22, rotSpeed: 2.1, tiltDeg: 26.73, viewDist: 9.6, metric1Label: 'Distance from Sun', metric1: '9.58 AU (1.43B km)', metric2Label: 'Orbital Period', metric2: '29.45 years', illus: 'solarsystem', desc: 'Pale-gold gas giant encircled by dazzling water-ice rings (Cassini Division & Encke Gap), a north polar hexagon jet stream, and 140+ moons.' },
  { id: 'titan', name: 'Titan', shortName: 'Titan', category: 'Largest Moon of Saturn · Hazy World', color: '#f2b862', shaderType: 13, parentId: 'saturn', a: 6.15, e: 0.029, inclDeg: 0.35, ascDeg: 0, argDeg: 0, L0Deg: 70, radius: 0.31, trueRadius: 0.08, realAU: 9.59, periodDays: 15.945, rotSpeed: 0.25, tiltDeg: 0.3, viewDist: 1.9, metric1Label: 'Orbits', metric1: 'Saturn (1.22M km)', metric2Label: 'Orbital Period', metric2: '15.95 days', illus: 'solarsystem', desc: 'Larger than Mercury, Titan has a thick golden nitrogen-methane atmosphere and liquid hydrocarbon lakes and rain.' },
  { id: 'uranus', name: 'Uranus', shortName: 'Uranus', category: 'Ice Giant · Tilted 97.8°', color: '#88dce8', shaderType: 8, a: 71.0, e: 0.0457, inclDeg: 0.77, ascDeg: 74.0, argDeg: 96.9, L0Deg: 313.23, radius: 1.32, trueRadius: 0.76, realAU: 19.20, ringInner: 1.78, ringOuter: 2.38, ringStyle: 1, periodDays: 30687.15, rotSpeed: -1.45, tiltDeg: 97.77, viewDist: 5.8, metric1Label: 'Distance from Sun', metric1: '19.2 AU (2.87B km)', metric2Label: 'Orbital Period', metric2: '84.0 years', illus: 'solarsystem', desc: 'Aquamarine ice giant rolling on its side at 97.8° tilt with vertical dark rings and tilted moons.' },
  { id: 'neptune', name: 'Neptune', shortName: 'Neptune', category: 'Ice Giant · Outermost Major Planet', color: '#5288ff', shaderType: 9, a: 84.0, e: 0.0086, inclDeg: 1.77, ascDeg: 131.8, argDeg: 273.2, L0Deg: 304.88, radius: 1.28, trueRadius: 0.74, realAU: 30.05, periodDays: 60190.0, rotSpeed: 1.55, tiltDeg: 28.32, viewDist: 5.6, metric1Label: 'Distance from Sun', metric1: '30.1 AU (4.50B km)', metric2Label: 'Orbital Period', metric2: '164.8 years', illus: 'solarsystem', desc: 'Deep cobalt ice giant swept by >2,000 km/h supersonic winds and orbited backwards by captured Kuiper Belt moon Triton.' },
  { id: 'pluto', name: 'Pluto', shortName: 'Pluto', category: 'Dwarf Planet · Kuiper Belt', color: '#d8b79e', shaderType: 14, a: 97.0, e: 0.2488, inclDeg: 17.16, ascDeg: 110.3, argDeg: 113.8, L0Deg: 238.9, radius: 0.38, trueRadius: 0.06, realAU: 39.48, periodDays: 90560.0, rotSpeed: -0.32, tiltDeg: 122.5, viewDist: 2.4, metric1Label: 'Distance from Sun', metric1: '39.5 AU (avg)', metric2Label: 'Orbital Period', metric2: '248 years', illus: 'solarsystem', desc: 'Iconic Kuiper Belt dwarf planet with a nitrogen-ice heart (Tombaugh Regio), reddish tholins, and binary companion moon Charon.' },
  { id: 'haumea', name: 'Haumea', shortName: 'Haumea', category: 'Dwarf Planet · Fast-Spinning & Ringed', color: '#e4ecf5', shaderType: 12, a: 103.0, e: 0.195, inclDeg: 28.2, ascDeg: 122.0, argDeg: 239.0, L0Deg: 195.0, radius: 0.32, trueRadius: 0.05, realAU: 43.1, scaleVec: [1.55, 0.78, 1.12], ringInner: 0.62, ringOuter: 0.78, ringStyle: 1, periodDays: 103410.0, rotSpeed: 4.5, tiltDeg: 18.0, viewDist: 2.3, metric1Label: 'Distance from Sun', metric1: '43.1 AU (avg)', metric2Label: 'Day Length', metric2: '3.9 hours!', illus: 'solarsystem', desc: 'One of the fastest-spinning large bodies in the Solar System (a day lasts just 3.9 hours), stretching it into an elongated icy ellipsoid encircled by a narrow ring.' },
  { id: 'makemake', name: 'Makemake', shortName: 'Makemake', category: 'Dwarf Planet · Kuiper Belt', color: '#d99974', shaderType: 5, a: 108.0, e: 0.161, inclDeg: 29.0, ascDeg: 79.4, argDeg: 295.0, L0Deg: 162.0, radius: 0.31, trueRadius: 0.05, realAU: 45.4, periodDays: 111845.0, rotSpeed: 0.7, tiltDeg: 20.0, viewDist: 2.2, metric1Label: 'Distance from Sun', metric1: '45.4 AU (avg)', metric2Label: 'Orbital Period', metric2: '306 years', illus: 'solarsystem', desc: 'A reddish-brown icy Kuiper Belt dwarf planet covered in frozen methane and ethane, orbiting high above the ecliptic.' },
  { id: 'eris', name: 'Eris', shortName: 'Eris', category: 'Dwarf Planet · Scattered Disk', color: '#e8eef7', shaderType: 4, a: 118.0, e: 0.436, inclDeg: 44.0, ascDeg: 35.9, argDeg: 151.0, L0Deg: 32.0, radius: 0.38, trueRadius: 0.06, realAU: 67.8, periodDays: 203830.0, rotSpeed: 0.4, tiltDeg: 25.0, viewDist: 2.5, metric1Label: 'Distance from Sun', metric1: '67.8 AU (avg)', metric2Label: 'Orbital Period', metric2: '558 years', illus: 'solarsystem', desc: 'The most massive known dwarf planet, orbiting steeply at 44° inclination in the distant scattered disk; its discovery sparked the 2006 redefinition of “planet”.' },
  { id: 'halley', name: "Halley's Comet (1P/Halley)", shortName: "Halley's Comet", category: 'Periodic Comet · Retrograde Orbit', color: '#88e8ff', shaderType: 15, a: 50.0, e: 0.78, inclDeg: 26.0, ascDeg: 58.0, argDeg: 111.0, L0Deg: 55.0, retrograde: true, radius: 0.22, trueRadius: 0.06, realAU: 17.8, periodDays: 27500.0, rotSpeed: 0.9, tiltDeg: 15.0, viewDist: 7.5, metric1Label: 'Perihelion / Aphelion', metric1: '0.59 / 35.1 AU', metric2Label: 'Orbital Period', metric2: '~75–76 years', illus: 'nebula_orion', desc: 'Iconic short-period comet returning every ~75–76 years (next perihelion 2061), streaming twin blue ion and golden dust tails directly away from the Sun.' },
  { id: 'voyager1', name: 'Voyager 1', shortName: 'Voyager 1', category: 'Interstellar Probe · Beyond Heliopause', color: '#ffe88a', shaderType: 16, fixedPos: [98, 52, -82], a: 0, e: 0, inclDeg: 0, ascDeg: 0, argDeg: 0, L0Deg: 0, radius: 0.26, trueRadius: 0.14, realAU: 166.0, periodDays: 1, rotSpeed: 0.3, tiltDeg: 0, viewDist: 4.5, metric1Label: 'Distance from Sun', metric1: '~166+ AU (24.8B km)', metric2Label: 'Launched', metric2: 'Sep 5, 1977', illus: 'pulsar', desc: 'Farthest human-made object from Earth, cruising through interstellar space beyond the heliopause at ~17 km/s carrying the Golden Record.' },
  { id: 'voyager2', name: 'Voyager 2', shortName: 'Voyager 2', category: 'Interstellar Probe · Grand Tour', color: '#ffd27a', shaderType: 16, fixedPos: [-84, -64, 72], a: 0, e: 0, inclDeg: 0, ascDeg: 0, argDeg: 0, L0Deg: 0, radius: 0.25, trueRadius: 0.14, realAU: 139.0, periodDays: 1, rotSpeed: 0.3, tiltDeg: 0, viewDist: 4.5, metric1Label: 'Distance from Sun', metric1: '~139+ AU (20.8B km)', metric2Label: 'Launched', metric2: 'Aug 20, 1977', illus: 'pulsar', desc: 'The only spacecraft to have visited all four giant planets—Jupiter, Saturn, Uranus, and Neptune—now travelling southward in interstellar space.' },
  { id: 'newhorizons', name: 'New Horizons', shortName: 'New Horizons', category: 'Kuiper Belt Probe · Pluto Explorer', color: '#9ee8ff', shaderType: 16, fixedPos: [58, 6, 86], a: 0, e: 0, inclDeg: 0, ascDeg: 0, argDeg: 0, L0Deg: 0, radius: 0.24, trueRadius: 0.13, realAU: 61.0, periodDays: 1, rotSpeed: 0.3, tiltDeg: 0, viewDist: 4.2, metric1Label: 'Distance from Sun', metric1: '~61+ AU (9.1B km)', metric2Label: 'Pluto Flyby', metric2: 'Jul 14, 2015', illus: 'pulsar', desc: 'Completed the historic 2015 flyby of Pluto & Charon and the 2019 flyby of Kuiper Belt object Arrokoth, still speeding outward through the Kuiper Belt.' }
];

const MINOR_MOONS = [
  { parentId: 'mars',    orbitR: 0.96, radius: 0.06,  periodDays: 0.32,  phase0: 0.4, tiltParent: false, tint: [0.68, 0.60, 0.54] }, // Phobos
  { parentId: 'mars',    orbitR: 1.38, radius: 0.045, periodDays: 1.26,  phase0: 2.9, tiltParent: false, tint: [0.72, 0.66, 0.60] }, // Deimos
  { parentId: 'jupiter', orbitR: 3.45, radius: 0.17,  periodDays: 1.77,  phase0: 0.4, tiltParent: false, tint: [0.98, 0.85, 0.36] }, // Io
  { parentId: 'jupiter', orbitR: 5.05, radius: 0.23,  periodDays: 7.15,  phase0: 4.2, tiltParent: false, tint: [0.76, 0.72, 0.66] }, // Ganymede
  { parentId: 'jupiter', orbitR: 5.95, radius: 0.20,  periodDays: 16.69, phase0: 5.5, tiltParent: false, tint: [0.56, 0.54, 0.52] }, // Callisto
  { parentId: 'saturn',  orbitR: 5.25, radius: 0.11,  periodDays: 1.37,  phase0: 0.9, tiltParent: true,  tint: [0.95, 0.97, 1.00] }, // Enceladus
  { parentId: 'saturn',  orbitR: 5.65, radius: 0.14,  periodDays: 4.52,  phase0: 3.1, tiltParent: true,  tint: [0.80, 0.79, 0.77] }, // Rhea
  { parentId: 'saturn',  orbitR: 7.25, radius: 0.14,  periodDays: 79.3,  phase0: 4.8, tiltParent: true,  tint: [0.64, 0.58, 0.52] }, // Iapetus
  { parentId: 'uranus',  orbitR: 2.65, radius: 0.08,  periodDays: 1.41,  phase0: 0.6, tiltParent: true,  tint: [0.78, 0.82, 0.85] }, // Miranda
  { parentId: 'uranus',  orbitR: 3.25, radius: 0.12,  periodDays: 8.71,  phase0: 2.5, tiltParent: true,  tint: [0.76, 0.74, 0.73] }, // Titania
  { parentId: 'uranus',  orbitR: 3.85, radius: 0.11,  periodDays: 13.46, phase0: 4.9, tiltParent: true,  tint: [0.68, 0.66, 0.65] }, // Oberon
  { parentId: 'neptune', orbitR: 2.75, radius: 0.16,  periodDays: -5.88, phase0: 1.7, inclDeg: 23.0,     tint: [0.88, 0.82, 0.84] }, // Triton
  { parentId: 'pluto',   orbitR: 1.15, radius: 0.19,  periodDays: 6.39,  phase0: 0.8, inclDeg: 18.0,     tint: [0.68, 0.67, 0.68] }  // Charon
];

const solarBodyById = {};
for (const b of SOLAR_BODIES) solarBodyById[b.id] = b;

function keplerPoint(a, e, inclDeg, ascDeg, argDeg, M) {
  let E = M;
  for (let k = 0; k < 3; k++) E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const xOrb = a * (Math.cos(E) - e);
  const zOrb = -a * Math.sqrt(Math.max(0, 1 - e * e)) * Math.sin(E);
  const inc = (inclDeg || 0) * Math.PI / 180, asc = (ascDeg || 0) * Math.PI / 180, arg = (argDeg || 0) * Math.PI / 180;
  const cArg = Math.cos(arg), sArg = Math.sin(arg);
  const x1 = xOrb * cArg - zOrb * sArg, z1 = xOrb * sArg + zOrb * cArg;
  const cInc = Math.cos(inc), sInc = Math.sin(inc);
  const y2 = -z1 * sInc, z2 = z1 * cInc;
  const cAsc = Math.cos(asc), sAsc = Math.sin(asc);
  return [x1 * cAsc - z2 * sAsc, y2, x1 * sAsc + z2 * cAsc];
}

function getSolarBodyPosition(body, j2000Days) {
  if (body.fixedPos) return body.fixedPos;
  if (body.l2Earth) {
    const ep = getSolarBodyPosition(solarBodyById.earth, j2000Days);
    const len = Math.hypot(ep[0], ep[1], ep[2]) || 1;
    return [ep[0] * (1 + 2.85 / len), ep[1] + 0.18 * Math.sin(j2000Days * 0.04), ep[2] * (1 + 2.85 / len)];
  }
  if (body.a === 0) return [0, 0, 0];
  const dir = body.retrograde ? -1 : 1;
  const M0 = ((body.L0Deg || 0) - (body.ascDeg || 0) - (body.argDeg || 0)) * Math.PI / 180;
  const M = M0 + dir * (j2000Days / body.periodDays) * Math.PI * 2;
  const local = keplerPoint(body.a, body.e || 0, body.inclDeg, body.ascDeg, body.argDeg, M);
  if (body.parentId) {
    const p = getSolarBodyPosition(solarBodyById[body.parentId], j2000Days);
    return [p[0] + local[0], p[1] + local[1], p[2] + local[2]];
  }
  return local;
}

function getMinorMoonPosition(mm, j2000Days) {
  const parent = solarBodyById[mm.parentId];
  const p = getSolarBodyPosition(parent, j2000Days);
  const ang = mm.phase0 + (j2000Days / mm.periodDays) * Math.PI * 2;
  let lx = Math.cos(ang) * mm.orbitR, ly = 0, lz = -Math.sin(ang) * mm.orbitR;
  if (mm.tiltParent) {
    const t = (parent.tiltDeg || 0) * Math.PI / 180, ct = Math.cos(t), st = Math.sin(t);
    const rx = lx * ct - ly * st; ly = lx * st + ly * ct; lx = rx;
  } else if (mm.inclDeg) {
    const inc = mm.inclDeg * Math.PI / 180; ly = -lz * Math.sin(inc); lz = lz * Math.cos(inc);
  }
  return [p[0] + lx, p[1] + ly, p[2] + lz];
}

function angleDiff(a, b) {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function classifyRegion(x, y, z, timeMyr) {
  const r = Math.hypot(x, z);
  const sunPos = getLandmarkPosition(landmarkById.solar, timeMyr);
  const distFromEarth = Math.hypot(x - sunPos[0], y - sunPos[1], z - sunPos[2]);
  const distEarthStr = distFromEarth < 0.2 ? '< 200 ly' : '~' + Math.round(distFromEarth * 1000).toLocaleString() + ' ly';
  const distGCStr = r < 0.2 ? '< 200 ly' : '~' + Math.round(r * 1000).toLocaleString() + ' ly';
  const theta0 = xzToTheta(x, z) - OMEGA_PATTERN * timeMyr;
  if (r < 6.2) return { name: 'Galactic Bulge & Core', category: 'Central Region', distEarth: distEarthStr, distGC: distGCStr, illus: 'blackhole', desc: 'Dense central bulge of billions of older warm golden stars orbiting rapidly around Sagittarius A*.' };
  const bx = r * Math.cos(theta0 - BAR_ANGLE), bz = r * Math.sin(theta0 - BAR_ANGLE);
  if (Math.abs(bx) < 13.5 && Math.abs(bz) < 4.5 && r < 14.5) return { name: 'Central Galactic Bar', category: 'Barred Core Structure', distEarth: distEarthStr, distGC: distGCStr, illus: 'bar', desc: 'A rotating ~27,000-light-year bar of golden stars funnelling gas inward and anchoring the two primary spiral arms.' };
  if (r > 52.5) return { name: 'Outer Galactic Halo & Local Group', category: 'Beyond Main Disk', distEarth: distEarthStr, distGC: distGCStr, illus: 'cluster', desc: 'Sparse halo of ancient stars, globular clusters, dark matter, and orbiting satellite dwarf galaxies (LMC & SMC).' };
  if (r > 23.5 && r < 30.5 && Math.abs(angleDiff(theta0, -2.9 * Math.log(r / SUN_RADIUS))) < 0.22) return { name: 'Orion Spur (Orion–Cygnus Arm)', category: 'Local Filament', distEarth: distEarthStr, distGC: distGCStr, illus: 'nebula_orion', desc: 'Local spiral filament between the Sagittarius–Carina and Perseus arms, home to our Solar System and Orion Nebula.' };
  if (r >= 9.0 && r <= 52.5) {
    let bestArm = null, bestDiff = 999;
    for (const arm of ARMS) { const d = Math.abs(angleDiff(theta0, arm.startAngle - SPIRAL_K * Math.log(r / SPIRAL_R0))); if (d < bestDiff) { bestDiff = d; bestArm = arm; } }
    if (bestArm && bestDiff < (bestArm.major ? 0.34 : 0.24)) return { name: bestArm.name, category: bestArm.category, distEarth: distEarthStr, distGC: distGCStr, illus: bestArm.illus, desc: bestArm.desc };
  }
  return { name: 'Galactic Disk (Inter-Arm Region)', category: 'Stellar Disk', distEarth: distEarthStr, distGC: distGCStr, illus: 'disk', desc: 'Broad stellar disk between the spiral arms filled with billions of fainter Sun-like and red dwarf stars.' };
}
