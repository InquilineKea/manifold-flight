# Manifold Flight Combat

Browser 3D flight combat sim (three.js, no build step). Fly an Me 262, Spitfire, P-51D, A6M Zero or Me 163 over curved manifolds with live flow fields.

    python3 -m http.server 8765   # then open http://localhost:8765

Worlds: vortex-ring torus (T²), Kármán tornado cylinder (periodic S¹×S¹), metastable double-well oscillator sphere (S²), Trefoil Tube City (knotted tube with buildings, filaments, pipes), Milky Way (368 Sharpless/RCW/Gum nebulae scraped from galaxymap.org catalog pages at their galactic l/b/distance, plus hand-entered named stars and clusters; star field, spiral arms and planets are procedural).
Controls: S/W pitch, A/D roll, Q/E rudder, R/F throttle, Space fire, C camera, 1-5 world, Shift warp and T nearby target and Y next landmark, U next planet system, J next famous star, H next black hole (Milky Way; fly into a planet's surface to land, R or S to lift off), G teleport (to target in Milky Way, to start elsewhere), P plane, B bloom, M menu.
URL params: `?plane=me262&world=0&autostart=1&bloom=0`.
