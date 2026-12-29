# Manifold Flight Combat

[**Play Manifold Flight**](https://inquilinekea.github.io/manifold-flight/)

Browser 3D flight combat sim (three.js, no build step). Fly an Me 262, Spitfire, P-51D, A6M Zero or Me 163 over curved manifolds with live flow fields.

    python3 -m http.server 8765   # then open http://localhost:8765

Worlds: vortex-ring torus (T²), Kármán tornado cylinder (periodic S¹×S¹), metastable double-well oscillator sphere (S²), Trefoil Tube City (knotted tube with buildings, filaments, pipes), Milky Way (368 Sharpless/RCW/Gum nebulae scraped from galaxymap.org catalog pages at their galactic l/b/distance, plus named stars, clusters, black holes and exoplanet hosts whose sky positions come from SIMBAD (CDS Sesame) and the NASA Exoplanet Archive via `tools/fetch_catalog.py`; distances are catalogue values where reliable and hand-entered otherwise; star field, spiral arms, streams and planet surfaces are procedural).
Controls: S/W pitch, A/D roll, Q/E rudder, R/F throttle, Space fire, C camera, 1-5 world, Shift warp and T nearby target and Y next landmark, U next planet system, J next famous star, H next black hole, L label mode, O overlay structures on/off (Milky Way; fly into a planet's surface to land, R or S to lift off), G teleport (to target in Milky Way, to start elsewhere), P plane, B bloom, M menu.
Gamepad: left stick pitch/roll, right stick rudder/throttle, RT or A fire, LT warp, B camera, X next target, Y jump, LB/RB landmark/famous star, Start menu.
URL params: `?plane=me262&world=0&autostart=1&bloom=0`.

## Image credits

- `assets/milkyway_pano.jpg`: all-sky Milky Way panorama, ESO / S. Brunier ([eso0932a](https://www.eso.org/public/images/eso0932a/)), CC BY 4.0, resized.
- `assets/milkyway_faceon.jpg`: face-on artist's concept of the Milky Way, NASA / JPL-Caltech / R. Hurt (SSC/Caltech) ([PIA10748](https://photojournal.jpl.nasa.gov/catalog/PIA10748)), resized. It is an illustration based on survey data, not a photograph.

Near the Sun the sky is the real panorama; from outside the disc the galaxy is drawn from the face-on map, which also guides where the procedural stars, gas and dust are placed.

## Extended map

The Milky Way mode reaches past the Galaxy to its satellites, the Local Group (Andromeda, Triangulum) and nearby galaxies out to the Virgo Cluster (M87 and its jet), about 16 Mpc. `K` cycles galaxies, `N` supernova remnants and pulsars, `V` the chart scale (6 kpc to 40 Mpc) and `Z` the chart size. Warp speeds up in intergalactic space.

- `data/extra.js` (built by `tools/build_extra.py`): galaxies, extra globular and open clusters, pulsars, magnetars and X-ray binaries. Sky positions come from CDS Sesame / SIMBAD; distances and sizes are literature values entered by hand.
- `data/features.js`: supernova remnants, molecular clouds, bubbles, shells and high-velocity clouds, entered by hand with approximate positions and sizes.
- Galaxy shapes, orientations and the M87 jet direction are procedural, not survey data.

## Solar neighbourhood

- The Local Bubble is drawn as an irregular cavity with its chimney toward the halo and its tunnels (the Mirzam / Beta Canis Majoris tunnel, Lupus, Pavo, Centaurus). Its shape is a sketch from published descriptions, not the measured dust map.
- `data/local.js` (built by `tools/build_local.py`): 117 bright and nearby stars with position, parallax distance and spectral type from SIMBAD.
- OB associations and nearby moving groups in `data/features.js` are hand-entered approximate positions.

## Company and in-disc sky

Two friendly wingmen (other aircraft types) hold formation on the player and engage hostiles near the player; they cannot be shot down. A flock of twelve macaws flies along with the aircraft in every world.

Inside the galactic disc (within about 400 pc of the plane, 5 to 13 kpc from the centre) the sky is the ESO panorama as seen from the Sun, turned so that its bulge faces the Galactic Centre from the player's position. That is exact only near the Sun; elsewhere it is an approximation of how the Milky Way band would look.
