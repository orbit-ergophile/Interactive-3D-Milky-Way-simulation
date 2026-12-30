# Milky Way & Solar System — 3D Cosmic Simulation

An interactive, real-time 3D WebGL simulation of our **Milky Way Galaxy**, **Solar System**, **Relativistic Black Holes**, **Real Observed Galaxies**, and **Laniakea Supercluster Cosmic Flow**—built with **zero external libraries, images, or CDNs**.

## Features

- **Milky Way Galaxy (80,000 Stars)** — Differential spiral rotation, central bar & bulge, logarithmic spiral arms, dark molecular dust lanes, and a **53-object catalog** of real deep-sky objects, stars, exoplanets, nebulae, clusters, supernova remnants, and Local Group neighbors.
- **Interactive 3D Solar System** — Seamless zoom portal into **23 real objects** (Sun, 8 planets with procedural shaders, night-side city lights & auroras, moons, dwarf planets, comets with dual tails, and spacecraft including Voyager 1/2, ISS, JWST, and New Horizons), plus the Main Asteroid Belt, Jupiter Trojans, Kuiper Belt, Oort Cloud, heliopause, and solar wind.
- **Real-Time Relativistic Black Holes** — Schwarzschild raymarching fragment shaders with gravitational lensing and glowing accretion disks for **Sagittarius A\***, **Cygnus X-1**, **Gaia BH1**, **Gaia BH3**, **V404 Cygni**, **GRS 1915+105**, and **M87\***.
- **Real Observed Galaxies** — Explore 5 real extragalactic systems: **Milky Way**, **Antennae Galaxies**, **M87** (with relativistic jet), **Hoag's Object**, and the **Whirlpool Galaxy (M51)**.
- **Cosmic Flow ("Our Path")** — 3D trajectory map of the **Laniakea Supercluster** streamline filaments across all 4 nested scales of motion (Earth → Sun → Milky Way → Local Group → Great Attractor & Shapley Supercluster).
- **Interactive Tools** — Global Search Bar, Guided Cosmic Tour (`T`), Distance & Light-Travel-Time Calculator (`M`), Real-Date Sky Mode (1900–2100), Procedural Web Audio cosmic soundscape, and responsive desktop/mobile controls.

## Project Structure

```text
milky-way-3d/
├── index.html                  # Main HTML page & HUD layout
├── css/
│   └── styles.css              # Glassmorphic HUD & responsive styling
├── js/
│   ├── data/
│   │   ├── milky-way.js        # Constants & 53-object Milky Way catalog
│   │   ├── galaxies.js         # 5 real observed galaxies catalog
│   │   ├── cosmic-flow.js      # Laniakea Supercluster trajectory nodes
│   │   └── solar-system.js     # 23 Solar System bodies (J2000 ephemeris)
│   ├── math.js                 # 4x4 matrix math & 3D projection helpers
│   ├── shaders.js              # All 13 WebGL GLSL vertex & fragment shaders
│   ├── webgl.js                # WebGL context init & shader program linking
│   ├── geometry.js             # Procedural 3D meshes & particle buffers
│   ├── audio.js                # Procedural Web Audio API space ambience
│   ├── illustrations.js        # Animated 2D canvas HUD illustrations
│   ├── ui.js                   # App state, HUD controls, search, tour & calculator
│   ├── controls.js             # Mouse, wheel, touch & keyboard navigation
│   └── renderer.js             # Main 60 FPS WebGL render loop
├── README.md
├── LICENSE
└── .gitignore
```

## Running Locally

No build tools or package installation required—simply open `index.html` directly in any modern WebGL-enabled browser (Chrome, Edge, Firefox, or Safari).

Or run a lightweight local server:

```bash
python3 -m http.server 8000
# Then open http://localhost:8000
```

## Hosting on GitHub Pages

1. Create a new public repository on GitHub (e.g., `milky-way-3d`).
2. Upload or push the contents of this folder to the `main` branch.
3. In your repository on GitHub, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
5. Your live site will be available in ~1 minute at `https://<your-username>.github.io/<repo-name>/`.

## License

MIT License — see [LICENSE](LICENSE) for details.
