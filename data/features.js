// Hand-entered features: galactic l, b (deg), distance from the Sun (pc), radius (pc), description.
// Supernova remnants take l, b from their Green-catalogue G designation; distances and sizes are approximate literature values.
export const SNRS = [
  ['Crab Nebula (M1)', 184.6, -5.8, 2000, 12, 'Remnant of the supernova of 1054, powered by the Crab Pulsar.'], ['Vela supernova remnant', 263.9, -3.3, 290, 40, 'Nearby remnant about 11,000 years old.'],
  ['Cassiopeia A', 111.7, -2.1, 3400, 10, 'Youngest known core-collapse remnant in the Galaxy, about 350 years old.'], ["Tycho's supernova (SN 1572)", 120.1, 1.4, 2800, 10, 'Type Ia remnant of the supernova Tycho Brahe saw in 1572.'],
  ["Kepler's supernova (SN 1604)", 4.5, 6.8, 5100, 9, 'The last supernova seen by eye in the Milky Way.'], ['SN 1006 remnant', 327.6, 14.6, 2200, 18, 'Remnant of the brightest stellar event in recorded history.'],
  ['Cygnus Loop (Veil Nebula)', 74.0, -8.5, 730, 36, 'Large filamentary remnant, about 20,000 years old.'], ['IC 443 (Jellyfish Nebula)', 189.1, 3.0, 1500, 22, 'Remnant running into a molecular cloud.'],
  ['Simeis 147 (Spaghetti Nebula)', 180.0, -1.7, 1200, 60, 'Old, very large filamentary remnant.'], ['W44', 34.7, -0.4, 3000, 28, 'Remnant interacting with dense molecular gas; a cosmic-ray accelerator.'],
  ['W49B', 43.3, -0.2, 10000, 10, 'Distorted young remnant, possibly from a jet-driven explosion.'], ['Puppis A', 260.4, -3.4, 1300, 22, 'Remnant with a fast-moving neutron star.'],
  ['RCW 86 (SN 185)', 315.4, -2.3, 2500, 30, 'Probable remnant of the oldest recorded supernova, AD 185.'], ['G1.9+0.3', 1.9, 0.3, 8500, 4, 'Youngest known remnant in the Galaxy, about a century old.'],
  ['Monogem Ring', 201.1, 8.3, 300, 65, 'Huge faint X-ray ring from a nearby old supernova.'], ['W28', 6.4, -0.1, 1900, 22, 'Remnant interacting with molecular clouds.'], ['3C 58', 130.7, 3.1, 2000, 5, 'Pulsar wind nebula, possibly from the supernova of 1181.'],
  ['Kes 75', 29.7, -0.3, 5800, 5, 'Remnant with one of the youngest known pulsars.'], ['RX J1713.7-3946', 347.3, -0.5, 1000, 9, 'Shell bright in TeV gamma rays.'], ['CTB 1', 116.9, 0.2, 3100, 15, 'Remnant with a runaway pulsar.'],
  ['W51C', 49.2, -0.7, 5400, 24, 'Remnant beside the W51 star-forming complex.'], ['HB 21', 89.0, 4.7, 1700, 28, 'Old remnant in Cygnus.'], ['CTA 1', 119.5, 10.2, 1400, 20, 'Remnant with a radio-quiet gamma-ray pulsar.'],
  ['W50 (Manatee Nebula)', 39.7, -2.0, 5500, 45, 'Remnant stretched by the jets of the microquasar SS 433.'], ['Lupus Loop', 330.0, 15.0, 300, 45, 'Old nearby remnant.'], ['G292.0+1.8', 292.0, 1.8, 6000, 9, 'Oxygen-rich young remnant.'],
  ['MSH 15-52 (Hand of God)', 320.4, -1.2, 5200, 25, 'Pulsar wind nebula shaped like a hand in X-rays.'], ['Kes 73', 27.4, 0.0, 8500, 5, 'Remnant with a magnetar at its centre.'], ['3C 391', 31.9, 0.0, 7200, 7, 'Remnant breaking out of a molecular cloud.'],
  ['G11.2-0.3', 11.2, -0.3, 4400, 3, 'Young remnant with a pulsar.'], ['RCW 103', 332.4, -0.4, 3100, 5, 'Remnant with a very slowly spinning magnetar.'], ['Vela Junior', 266.2, -1.2, 750, 13, 'Young remnant seen through the Vela remnant.'],
  ['Antlia supernova remnant', 276.5, 19.0, 130, 35, 'Very old, very large remnant just outside the Local Bubble.'], ['Monoceros Loop', 205.5, 0.5, 1500, 45, 'Old remnant beside the Rosette Nebula.'],
  ['Sagittarius A East', 359.96, -0.05, 8200, 4, 'Supernova remnant wrapped around the Galactic Centre.']
];
// Molecular clouds and dark clouds (approximate centres and sizes).
export const MCLOUDS = [
  ['Taurus Molecular Cloud', 172, -15, 140, 25, 'Nearest large star-forming cloud, forming low-mass stars.'], ['Perseus Molecular Cloud', 159.5, -20, 300, 25, 'Cloud with the young clusters IC 348 and NGC 1333.'],
  ['Rho Ophiuchi cloud', 353, 17, 140, 15, 'One of the closest star-forming regions.'], ['Orion A cloud', 211, -19.5, 400, 40, 'Giant molecular cloud behind the Orion Nebula.'], ['Orion B cloud', 206, -15, 400, 35, 'Cloud containing the Horsehead and Flame nebulae.'],
  ['Lupus clouds', 339, 13, 160, 20, 'Chain of dark clouds forming low-mass stars.'], ['Chamaeleon clouds', 300, -16, 180, 18, 'Southern dark cloud complex.'], ['Corona Australis cloud', 0, -18, 150, 10, 'Small nearby star-forming cloud.'],
  ['Serpens cloud', 30, 5, 430, 20, 'Cloud with a dense, very young cluster.'], ['Cepheus Flare', 110, 15, 350, 40, 'Clouds high above the galactic plane.'], ['Pipe Nebula', 0, 5, 160, 10, 'Dark cloud that forms the pipe of the "Dark Horse".'],
  ['Coalsack', 303, 0, 180, 15, 'Most prominent dark nebula in the southern sky.'], ['Musca dark cloud', 301, -9, 170, 8, 'A thin, straight dark filament.'], ['California Molecular Cloud', 162, -9, 470, 40, 'As massive as Orion A but forming far fewer stars.'],
  ['Mon R2', 214, -12.6, 800, 25, 'Cloud with a chain of reflection nebulae.'], ['Rosette Molecular Cloud', 207, -2, 1500, 40, 'Cloud being eroded by the Rosette cluster.'], ['Cygnus X', 80, 1, 1400, 100, 'One of the most massive star-forming complexes within 2 kpc.'],
  ['W3 / W4 / W5', 134, 1, 2000, 80, 'Chain of star-forming regions in the Perseus Arm.'], ['W51', 49.5, -0.4, 5400, 50, 'One of the most luminous star-forming regions in the Galaxy.'], ['W43', 30.8, 0, 5500, 70, 'Mini-starburst where the bar meets the Scutum arm.'],
  ['W49A', 43.2, 0, 11100, 50, 'Most luminous star-forming region in the Milky Way.'], ['NGC 6334 / NGC 6357', 351.2, 0.7, 1300, 40, "Cat's Paw and Lobster nebulae: a massive star-forming ridge."], ['M17 SW cloud', 15, -0.7, 2000, 30, 'Cloud beside the Omega Nebula.'],
  ['Vela Molecular Ridge', 265, 1, 900, 60, 'Chain of molecular clouds behind the Gum Nebula.'], ['Polaris Flare', 123, 25, 350, 20, 'Diffuse high-latitude cloud that forms no stars.'],
  ['MBM 12', 159, -34, 250, 5, 'Small high-latitude cloud once thought to lie inside the Local Bubble.'], ['IC 5146 dark streamer', 94, -5.5, 750, 15, 'Long dark filament leading to the Cocoon Nebula.'], ['Circinus cloud', 318, -4, 700, 20, 'Dark cloud full of outflows from young stars.'],
  ['Sagittarius B2', 0.67, -0.04, 8200, 20, 'Most massive molecular cloud in the Galaxy, rich in complex molecules.'], ['The Brick (G0.253+0.016)', 0.253, 0.016, 8200, 4, 'Very dense cloud that is mysteriously forming almost no stars.'],
  ['Sagittarius C', 359.43, -0.09, 8200, 10, 'Star-forming cloud on the far side of the Central Molecular Zone.']
];
// Bubbles, shells and gas clouds. Last flag: 0 = hollow shell, 1 = filled cloud; then hue (0..1).
export const BUBBLES = [
  ['Loop I / North Polar Spur', 329, 17.5, 130, 110, 'Giant radio and X-ray shell from the Sco-Cen association.', 0, 0.08],
  ['Orion-Eridanus Superbubble', 200, -30, 300, 150, 'Superbubble blown by the Orion OB1 association.', 0, 0.98], ["Barnard's Loop", 207, -18.5, 400, 50, 'Arc of glowing hydrogen around Orion.', 0, 0.98],
  ['Lambda Orionis Ring', 195, -12, 400, 35, 'Ring of gas and dust swept up around Lambda Orionis.', 0, 0.95], ['Per-Tau Shell', 166, -17, 220, 80, 'Shell between the Perseus and Taurus clouds.', 0, 0.55],
  ['Loop II (Cetus Arc)', 100, -32.5, 110, 90, 'Old radio loop from a nearby supernova.', 0, 0.08], ['Loop III', 124, 15.5, 150, 110, 'Radio loop in the northern sky.', 0, 0.08], ['Loop IV', 315, 48.5, 210, 95, 'Faint radio loop inside Loop I.', 0, 0.08],
  ['Gum Nebula', 258, -2, 400, 120, 'Huge faint shell of ionised gas 36 degrees across, surrounding the Vela remnant.', 0, 0.97], ['IRAS Vela Shell', 263, -7, 400, 60, 'Dust shell around the Vela OB2 association.', 0, 0.07],
  ['Cepheus Bubble', 103, 4, 800, 65, 'Ring of gas and dust around Cepheus OB2.', 0, 0.97], ['North Celestial Pole Loop', 135, 35, 350, 40, 'Loop of gas and dust near the north celestial pole.', 0, 0.55],
  ['Cygnus Superbubble', 80, 2, 1500, 300, 'Large soft X-ray shell around Cygnus X.', 0, 0.6], ['GSH 238+00+09', 238, 0, 800, 250, 'Nearby supershell in Canis Major and Puppis.', 0, 0.55], ['Carina Flare supershell', 287, 3, 2600, 200, 'Supershell breaking out of the disc above Carina.', 0, 0.5],
  ['Scutum Supershell', 17.5, -4, 3300, 150, 'Supershell venting hot gas into the halo.', 0, 0.5], ['W4 Chimney', 134.7, 2.5, 2000, 80, 'Chimney carrying hot gas out of the Perseus Arm.', 0, 0.97],
  ['Galactic Centre radio bubble (north)', 0, 1.4, 8200, 190, 'Half of the 430 pc radio bubbles found with MeerKAT.', 0, 0.1], ['Galactic Centre radio bubble (south)', 0, -1.6, 8200, 210, 'Southern half of the MeerKAT radio bubbles.', 0, 0.1],
  ['eROSITA Bubble (north)', 0, 40.5, 10780, 6800, 'X-ray bubble about 14 kpc tall, enclosing the northern Fermi bubble.', 0, 0.52], ['eROSITA Bubble (south)', 0, -40.5, 10780, 6800, 'Southern eROSITA bubble.', 0, 0.52],
  ['Central Molecular Zone', 0.1, -0.05, 8200, 120, 'Ring of dense gas 300 pc across around the Galactic Centre.', 1, 0.06], ['Nuclear Stellar Disc', 0, 0, 8200, 90, 'Flattened disc of stars around the nucleus.', 1, 0.11],
  ['HVC Complex C', 90, 45, 10000, 2500, 'Large high-velocity cloud of low-metallicity gas falling onto the disc.', 1, 0.55], ['HVC Complex A', 150, 35, 9000, 1200, 'High-velocity cloud in the northern halo.', 1, 0.55],
  ['Smith Cloud', 39, -13, 12400, 1000, 'High-velocity cloud on course to hit the disc in about 30 million years.', 1, 0.55],
  ['Tarantula Nebula (30 Doradus)', 279.5, -31.7, 49970, 300, 'Most active star-forming region in the Local Group, in the LMC.', 1, 0.93], ['Magellanic Bridge', 290, -40, 55000, 5000, 'Stream of gas and young stars joining the two Magellanic Clouds.', 1, 0.58]
];

// OB associations (approximate l, b, distance) and nearby young moving groups; optional 6th entry = extra description.
export const ASSOCS = [
  ['Orion OB1d (Trapezium group)', 209.0, -19.4, 390, 'assoc', 'Youngest subgroup of Orion OB1, still inside the Orion Nebula.'],
  ['Cassiopeia-Taurus association', 160, -15, 190, 'assoc', 'Old, very extended OB association around the Alpha Persei cluster.'], ['Collinder 121', 238, -9, 750, 'assoc', 'OB association in Canis Major, beyond the Mirzam tunnel.'],
  ['Trumpler 10', 262.8, 0.7, 420, 'assoc'], ['Cepheus OB3', 110.4, 2.6, 800, 'assoc'], ['Cepheus OB4', 118.3, 5.3, 800, 'assoc'], ['Cepheus OB6', 105, 0, 270, 'assoc', 'Sparse nearby association around Delta Cephei.'], ['Cepheus OB1', 104.2, -1.0, 3400, 'assoc'],
  ['Cygnus OB7', 89, 0, 800, 'assoc'], ['Cygnus OB1', 75.8, 1.1, 1500, 'assoc'], ['Cygnus OB3', 72.8, 2.0, 2000, 'assoc'], ['Cygnus OB9', 77.8, 1.8, 1200, 'assoc'], ['Vulpecula OB1', 60.4, 0.0, 2000, 'assoc'], ['Vulpecula OB4', 60.6, 0.0, 1000, 'assoc'],
  ['Camelopardalis OB1', 141, 1, 1000, 'assoc'], ['Auriga OB1', 173, 0, 1320, 'assoc'], ['Auriga OB2', 173.3, -0.2, 3000, 'assoc'], ['Gemini OB1', 189, 2, 1500, 'assoc'], ['Monoceros OB2', 207.3, -1.6, 1500, 'assoc', 'Association around the Rosette Nebula.'],
  ['Perseus OB1', 134.7, -3.2, 2300, 'assoc', 'Association around the Double Cluster.'], ['Cassiopeia OB1', 124.7, -1.7, 2500, 'assoc'], ['Cassiopeia OB2', 112, 0, 2600, 'assoc'], ['Cassiopeia OB5', 116.1, -0.5, 2500, 'assoc'], ['Cassiopeia OB7', 123, 1.2, 2500, 'assoc'],
  ['Cassiopeia OB8', 129.2, -1.1, 2900, 'assoc'], ['Cassiopeia OB14', 120.4, 0.7, 1100, 'assoc'], ['Puppis OB1', 243.5, 0.2, 2500, 'assoc'], ['Vela OB1', 264.9, -1.4, 1800, 'assoc'], ['Carina OB2', 290.4, 0.1, 2200, 'assoc'], ['Crux OB1', 294.9, -1.1, 2500, 'assoc'],
  ['Centaurus OB1', 304.2, 1.4, 2500, 'assoc'], ['Ara OB1', 337.7, -0.9, 1300, 'assoc'], ['Norma OB1', 328, -0.9, 3500, 'assoc'], ['Scorpius OB4', 352.4, 3.2, 1100, 'assoc'], ['Sagittarius OB4', 12.1, -1.0, 2400, 'assoc'], ['Sagittarius OB5', 0, -1.2, 3000, 'assoc'],
  ['Serpens OB1', 16.7, 0.1, 1900, 'assoc', 'Association around the Eagle Nebula.'], ['Serpens OB2', 18.2, 1.6, 1900, 'assoc'], ['Scutum OB2', 23.2, -0.5, 1600, 'assoc'],
  ['Beta Pictoris moving group', 330, -20, 35, 'mg', 'About 23 million years old; its stars surround the Sun.'], ['TW Hydrae association', 280, 22, 60, 'mg', 'About 10 million years old, the nearest group of newborn stars.'],
  ['AB Doradus moving group', 150, -20, 30, 'mg', 'About 130 million years old, related to the Pleiades.'], ['Tucana-Horologium association', 290, -55, 46, 'mg', 'About 40 million years old.'], ['Columba association', 235, -30, 50, 'mg', 'About 40 million years old.'],
  ['Carina association', 270, -15, 65, 'mg', 'About 45 million years old.'], ['Argus association', 280, -8, 75, 'mg'], ['Ursa Major moving group', 115, 61, 25, 'mg', 'Five of the Big Dipper stars travel together; the Sun is passing through its outskirts.'],
  ['Eta Chamaeleontis cluster', 292.5, -21.5, 95, 'mg', 'About 11 million years old.'], ['Epsilon Chamaeleontis association', 300, -15.5, 102, 'mg'], ['32 Orionis group', 197, -12, 95, 'mg', 'Young group in front of Orion.'],
  ['Volans-Carina association', 277, -13, 85, 'mg'], ['Octans association', 310, -30, 130, 'mg'], ['Hercules-Lyra association', 60, 20, 25, 'mg'], ['Castor moving group', 190, 20, 20, 'mg', 'Includes Castor, Vega and Fomalhaut by some counts.'],
  ['Taurus-Auriga association', 172, -15, 140, 'mg', 'T Tauri stars one to three million years old.'], ['Chamaeleon I association', 297, -15.5, 190, 'mg'], ['Lupus association', 339, 14, 160, 'mg'], ['Corona Australis association', 0, -18, 150, 'mg'],
  ['Pisces-Eridanus stream (Meingast 1)', 190, -55, 130, 'mg', 'Stream of stars 400 pc long and about 120 million years old, found with Gaia.']
];
// Low-density tunnels leading out of the Local Bubble: l, b, length from the Sun (pc), half-width (deg), description. Approximate.
export const LB_TUNNELS = [
  ['Mirzam tunnel (Beta Canis Majoris tunnel)', 232, -15, 260, 15, 'Corridor of very thin, ionised gas running about 250 pc from the Sun past Mirzam and Adhara toward Canis Major, linking the Local Bubble to the GSH 238+00+09 supershell.'],
  ['Lupus tunnel', 335, 8, 150, 9, 'Narrow gap toward Lupus that links the Local Bubble with the Loop I superbubble.'],
  ['Pavo tunnel', 338, -28, 220, 11, 'Low-density extension of the Local Bubble toward Pavo and Indus.'],
  ['Centaurus tunnel', 315, 25, 200, 9, 'Channel of hot gas toward Centaurus seen in the eROSITA X-ray map (2024).'],
  ['Local Chimney (north)', 170, 72, 320, 24, 'The Local Bubble is open at the top: a chimney of hot gas reaching into the halo.'],
  ['Local Chimney (south)', 350, -72, 300, 22, 'Southern opening of the Local Bubble toward the halo.']
];
