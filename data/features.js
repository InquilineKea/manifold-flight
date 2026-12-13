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
  ['Sagittarius B2', 0.67, -0.04, 8200, 20, 'Most massive molecular cloud in the Galaxy, rich in complex molecules.'], ['The Brick (G0.253+0.016)', 0.253, 0.016, 8200, 4, 'Very dense cloud that is mysteriously forming almost no stars.'],
  ['Sagittarius C', 359.43, -0.09, 8200, 10, 'Star-forming cloud on the far side of the Central Molecular Zone.']
];
// Bubbles, shells and gas clouds. Last flag: 0 = hollow shell, 1 = filled cloud; then hue (0..1).
export const BUBBLES = [
  ['Local Bubble', 0, 0, 0, 150, 'Hot cavity around the Sun, blown by supernovae over the last 14 million years.', 0, 0.6], ['Loop I / North Polar Spur', 329, 17.5, 130, 110, 'Giant radio and X-ray shell from the Sco-Cen association.', 0, 0.08],
  ['Orion-Eridanus Superbubble', 200, -30, 300, 150, 'Superbubble blown by the Orion OB1 association.', 0, 0.98], ["Barnard's Loop", 207, -18.5, 400, 50, 'Arc of glowing hydrogen around Orion.', 0, 0.98],
  ['Lambda Orionis Ring', 195, -12, 400, 35, 'Ring of gas and dust swept up around Lambda Orionis.', 0, 0.95], ['Per-Tau Shell', 166, -17, 220, 80, 'Shell between the Perseus and Taurus clouds.', 0, 0.55],
  ['Cygnus Superbubble', 80, 2, 1500, 300, 'Large soft X-ray shell around Cygnus X.', 0, 0.6], ['GSH 238+00+09', 238, 0, 800, 250, 'Nearby supershell in Canis Major and Puppis.', 0, 0.55], ['Carina Flare supershell', 287, 3, 2600, 200, 'Supershell breaking out of the disc above Carina.', 0, 0.5],
  ['Scutum Supershell', 17.5, -4, 3300, 150, 'Supershell venting hot gas into the halo.', 0, 0.5], ['W4 Chimney', 134.7, 2.5, 2000, 80, 'Chimney carrying hot gas out of the Perseus Arm.', 0, 0.97],
  ['Galactic Centre radio bubble (north)', 0, 1.4, 8200, 190, 'Half of the 430 pc radio bubbles found with MeerKAT.', 0, 0.1], ['Galactic Centre radio bubble (south)', 0, -1.6, 8200, 210, 'Southern half of the MeerKAT radio bubbles.', 0, 0.1],
  ['eROSITA Bubble (north)', 0, 40.5, 10780, 6800, 'X-ray bubble about 14 kpc tall, enclosing the northern Fermi bubble.', 0, 0.52], ['eROSITA Bubble (south)', 0, -40.5, 10780, 6800, 'Southern eROSITA bubble.', 0, 0.52],
  ['Central Molecular Zone', 0.1, -0.05, 8200, 120, 'Ring of dense gas 300 pc across around the Galactic Centre.', 1, 0.06], ['Nuclear Stellar Disc', 0, 0, 8200, 90, 'Flattened disc of stars around the nucleus.', 1, 0.11],
  ['HVC Complex C', 90, 45, 10000, 2500, 'Large high-velocity cloud of low-metallicity gas falling onto the disc.', 1, 0.55], ['HVC Complex A', 150, 35, 9000, 1200, 'High-velocity cloud in the northern halo.', 1, 0.55],
  ['Smith Cloud', 39, -13, 12400, 1000, 'High-velocity cloud on course to hit the disc in about 30 million years.', 1, 0.55],
  ['Tarantula Nebula (30 Doradus)', 279.5, -31.7, 49970, 300, 'Most active star-forming region in the Local Group, in the LMC.', 1, 0.93], ['Magellanic Bridge', 290, -40, 55000, 5000, 'Stream of gas and young stars joining the two Magellanic Clouds.', 1, 0.58]
];
