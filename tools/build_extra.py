"""Build data/extra.js: extra clusters, Local Group and nearby galaxies, pulsars and X-ray binaries.
Sky positions are resolved by name through CDS Sesame (SIMBAD); distances are literature values entered by hand.
Objects that do not resolve are dropped unless a fallback (l, b) is given. Run: python3 tools/build_extra.py"""
import json, math, re, urllib.request, urllib.parse, concurrent.futures as cf
ROOT = __file__.rsplit('/tools/', 1)[0]
def gal(ra, dec):
    a, d = math.radians(ra), math.radians(dec); ap, dp, l0 = math.radians(192.85948), math.radians(27.12825), math.radians(122.93192)
    sb = math.sin(d) * math.sin(dp) + math.cos(d) * math.cos(dp) * math.cos(a - ap)
    y, x = math.cos(d) * math.sin(a - ap), math.sin(d) * math.cos(dp) - math.cos(d) * math.sin(dp) * math.cos(a - ap)
    return (round(math.degrees(l0 - math.atan2(y, x)) % 360, 3), round(math.degrees(math.asin(sb)), 3))
def sesame(q):
    for _ in range(2):
        try:
            x = urllib.request.urlopen(urllib.request.Request('https://vizier.cfa.harvard.edu/viz-bin/nph-sesame/-oxp/SN?' + urllib.parse.quote(q), headers={'User-Agent': 'manifold-flight'}), timeout=40).read().decode()
            ra, de = re.search(r'<jradeg>([^<]+)', x), re.search(r'<jdedeg>([^<]+)', x)
            return gal(float(ra.group(1)), float(de.group(1))) if ra else None
        except Exception: pass
    return None
def resolve(rec):   # rec = (display name, [sesame ids], fallback lb or None, ...rest)
    for q in rec[1]:
        v = sesame(q)
        if v: return rec, v, True
    return rec, rec[2], False

G = lambda n, ids, d_kpc, typ, r_kpc, desc, fb=None: (n, ids if isinstance(ids, list) else [ids], fb, d_kpc * 1000, typ, r_kpc, desc)
GALAXIES = [
  # Milky Way satellites (dSph = dwarf spheroidal, UFD = ultra-faint)
  G('Sculptor Dwarf', ['NAME Sculptor Dwarf Galaxy', 'Sculptor dSph'], 86, 'd', 0.9, 'Dwarf spheroidal satellite of the Milky Way.'),
  G('Fornax Dwarf', ['NAME Fornax Dwarf Spheroidal', 'Fornax dSph'], 147, 'd', 1.4, 'Dwarf spheroidal satellite with its own globular clusters.'),
  G('Carina Dwarf', ['NAME Carina dSph', 'Carina dSph'], 106, 'd', 0.7, 'Dwarf spheroidal satellite of the Milky Way.'),
  G('Draco Dwarf', ['NAME Draco dSph', 'Draco dSph', 'UGC 10822'], 76, 'd', 0.6, 'Dark-matter dominated dwarf spheroidal satellite.'),
  G('Ursa Minor Dwarf', ['NAME UMi Galaxy', 'UMi dSph', 'UGC 9749'], 76, 'd', 0.6, 'Dwarf spheroidal satellite of the Milky Way.'),
  G('Sextans Dwarf', ['NAME Sextans dSph', 'Sextans dSph'], 86, 'd', 1.0, 'Very diffuse dwarf spheroidal satellite.'),
  G('Leo I', ['Leo I', 'UGC 5470'], 254, 'd', 0.8, 'One of the most distant Milky Way satellites.'),
  G('Leo II', ['Leo II', 'UGC 6253'], 233, 'd', 0.6, 'Distant dwarf spheroidal satellite.'),
  G('Canes Venatici I', ['NAME CVn I dSph', 'CVn I dSph'], 211, 'd', 0.9, 'Faint dwarf satellite found in the SDSS.'),
  G('Bootes I', ['NAME Bootes Dwarf Spheroidal Galaxy', 'NAME Bootes I', 'Bootes dSph'], 66, 'd', 0.5, 'Ultra-faint dwarf satellite.'),
  G('Segue 1', ['NAME Segue 1', 'Segue 1'], 23, 'd', 0.15, 'Ultra-faint dwarf: a few hundred stars held together by dark matter.'),
  G('Ursa Major II', ['NAME UMa II Galaxy', 'UMa II dSph', 'NAME UMa II'], 32, 'd', 0.3, 'Ultra-faint dwarf being pulled apart by the Milky Way.'),
  G('Reticulum II', ['NAME Reticulum II', 'Reticulum II'], 30, 'd', 0.15, 'Ultra-faint dwarf enriched by a rare r-process event.'),
  G('Tucana II', ['NAME Tucana II', 'Tucana II'], 58, 'd', 0.4, 'Ultra-faint dwarf with an extended dark halo.'),
  G('Crater II', ['NAME Crater II', 'Crater II'], 117, 'd', 2.2, 'Large but extremely diffuse satellite.'),
  G('Antlia II', ['NAME Antlia II', 'Antlia II'], 132, 'd', 5.5, 'As large as the LMC but ten thousand times fainter.'),
  G('Hercules Dwarf', ['NAME Hercules Dwarf Galaxy', 'Hercules dSph', 'NAME Her dSph'], 132, 'd', 0.5, 'Elongated ultra-faint dwarf satellite.'),
  G('Eridanus II', ['NAME Eridanus II', 'Eridanus II', 'NAME Eridanus II Dwarf Galaxy'], 366, 'd', 0.5, 'Ultra-faint dwarf near the edge of the Milky Way halo.'),
  G('Leo T', ['NAME Leo T', 'Leo T'], 417, 'd', 0.3, 'Tiny gas-rich dwarf at the edge of the Milky Way halo.'),
  G('Phoenix Dwarf', ['NAME Phoenix Dwarf Galaxy', 'Phoenix Dwarf', 'ESO 245-7'], 415, 'd', 0.6, 'Transition-type dwarf galaxy.'),
  # Local Group
  G('Andromeda Galaxy (M31)', 'M31', 765, 'S', 22, 'Nearest large spiral, about 2.5 million light-years away, on course to merge with the Milky Way.', (121.17, -21.57)),
  G('Triangulum Galaxy (M33)', 'M33', 850, 'S', 9, 'Third-largest galaxy of the Local Group.', (133.61, -31.33)),
  G('M32', 'M32', 770, 'E', 1.2, 'Compact elliptical companion of Andromeda.'),
  G('M110 (NGC 205)', 'M110', 820, 'E', 2.5, 'Dwarf elliptical companion of Andromeda.'),
  G('NGC 147', 'NGC 147', 730, 'E', 1.5, 'Dwarf spheroidal companion of Andromeda.'),
  G('NGC 185', 'NGC 185', 620, 'E', 1.4, 'Dwarf spheroidal companion of Andromeda.'),
  G('IC 10', 'IC 10', 750, 'I', 1.0, 'The only starburst galaxy in the Local Group.'),
  G('IC 1613', 'IC 1613', 730, 'I', 1.8, 'Isolated irregular dwarf galaxy.'),
  G("Barnard's Galaxy (NGC 6822)", 'NGC 6822', 500, 'I', 1.5, 'Irregular dwarf galaxy resembling the Small Magellanic Cloud.'),
  G('Wolf-Lundmark-Melotte (WLM)', ['NAME WLM Galaxy', 'WLM', 'DDO 221'], 930, 'I', 1.8, 'Isolated irregular dwarf at the edge of the Local Group.'),
  G('Leo A', ['NAME Leo A', 'Leo A', 'DDO 69'], 800, 'I', 1.0, 'Isolated irregular dwarf.'),
  G('NGC 3109', 'NGC 3109', 1300, 'I', 4, 'Small spiral or irregular at the outskirts of the Local Group.'),
  G('Sextans A', ['NAME Sextans A', 'Sextans A', 'DDO 75'], 1400, 'I', 1.2, 'Square-looking irregular dwarf.'),
  # nearby groups and the Virgo Cluster
  G('NGC 300', 'NGC 300', 1900, 'S', 7, 'Nearby spiral in the Sculptor direction.'),
  G('NGC 55', 'NGC 55', 2000, 'I', 9, 'Edge-on Magellanic-type galaxy.'),
  G('IC 342', 'IC 342', 3300, 'S', 12, 'Large spiral hidden behind Milky Way dust.'),
  G('Maffei 1', ['Maffei 1', 'NAME Maffei 1', 'NAME Maffei I'], 3400, 'E', 8, 'Giant elliptical hidden in the Zone of Avoidance.'),
  G('Sculptor Galaxy (NGC 253)', 'NGC 253', 3500, 'S', 14, 'Bright starburst spiral.'),
  G("Bode's Galaxy (M81)", 'M81', 3600, 'S', 14, 'Grand-design spiral, centre of the M81 Group.', (142.09, 40.90)),
  G('Cigar Galaxy (M82)', 'M82', 3500, 'I', 6, 'Starburst galaxy with a galactic superwind.'),
  G('Centaurus A (NGC 5128)', 'NGC 5128', 3800, 'E', 15, 'Nearest giant radio galaxy, crossed by a dust lane.', (309.52, 19.42)),
  G('NGC 4945', 'NGC 4945', 3700, 'S', 12, 'Edge-on spiral with an active nucleus.'),
  G('Circinus Galaxy', ['NAME Circinus Galaxy', 'ESO 97-13'], 4200, 'S', 8, 'Nearest Seyfert 2 galaxy.'),
  G('Southern Pinwheel (M83)', 'M83', 4600, 'S', 13, 'Barred spiral with frequent supernovae.'),
  G('M94', 'M94', 4700, 'S', 8, 'Spiral with a bright starburst ring.'),
  G('Black Eye Galaxy (M64)', 'M64', 5300, 'S', 8, 'Spiral with a dark dust band over its nucleus.'),
  G('Pinwheel Galaxy (M101)', 'M101', 6400, 'S', 25, 'Large face-on spiral.'),
  G('M106', 'M106', 7300, 'S', 20, 'Spiral with a water-maser disc around its black hole.'),
  G('Fireworks Galaxy (NGC 6946)', 'NGC 6946', 7700, 'S', 10, 'Face-on spiral with ten recorded supernovae.'),
  G('Whirlpool Galaxy (M51)', 'M51', 8600, 'S', 12, 'Grand-design spiral interacting with a companion.'),
  G('Sunflower Galaxy (M63)', 'M63', 8900, 'S', 13, 'Flocculent spiral.'),
  G('Phantom Galaxy (M74)', 'M74', 9500, 'S', 14, 'Face-on grand-design spiral.'),
  G('Sombrero Galaxy (M104)', 'M104', 9600, 'S', 8, 'Edge-on galaxy with a large bulge and a dust ring.'),
  G('Leo Triplet (M66)', 'M66', 10000, 'S', 14, 'Brightest member of the Leo Triplet.'),
  G('M96', 'M96', 10500, 'S', 12, 'Brightest galaxy of the Leo I group.'),
  G('M100', 'M100', 16000, 'S', 16, 'Grand-design spiral in the Virgo Cluster.'),
  G('M49', 'M49', 16700, 'E', 20, 'Brightest galaxy of the Virgo Cluster.'),
  G('M60', 'M60', 16500, 'E', 15, 'Giant elliptical in the Virgo Cluster.'),
  G('M84', 'M84', 16800, 'E', 12, 'Elliptical in the Virgo Cluster core.'),
  G('M86', 'M86', 16200, 'E', 14, 'Elliptical falling into the Virgo Cluster.'),
  G('Virgo A (M87)', 'M87', 16400, 'E', 25, 'Giant elliptical at the centre of the Virgo Cluster, home of the black hole M87*.', (283.78, 74.49)),
]
C = lambda n, d, typ, ids=None: (n, [ids or re.sub(r'.*\((.*)\)', r'\1', n) if '(' in n and not ids else (ids or n)], None, d, typ)
GLOB = [('Omega Centauri (NGC 5139)', 5200), ('47 Tucanae (NGC 104)', 4500), ('M10', 4400), ('M12', 4800), ('M14', 9300), ('M19', 8800), ('M28', 5500), ('M30', 8100), ('M55', 5400), ('M56', 10100),
  ('M62', 6800), ('M68', 10300), ('M69', 8800), ('M70', 9000), ('M71', 4000), ('M72', 16700), ('M75', 20900), ('M9', 7900), ('M107', 6400), ('NGC 6752', 4000), ('NGC 362', 8500), ('NGC 2808', 9600),
  ('NGC 6388', 9900), ('NGC 6441', 11600), ('NGC 1851', 12100), ('NGC 5466', 16000), ('NGC 288', 8900), ('NGC 5053', 17400), ('Palomar 5', 23200), ('Terzan 5', 6900), ('Liller 1', 8100),
  ('Palomar 1', 11100), ('Palomar 14', 71000), ('NGC 7006', 41000), ('Palomar 3', 92000), ('Palomar 4', 103000), ('AM 1', 123000), ('NGC 5694', 35000), ('NGC 5824', 32000), ('NGC 6934', 15600),
  ('NGC 6541', 7500), ('NGC 6723', 8300), ('NGC 3201', 4900), ('NGC 4372', 5800), ('NGC 4833', 6600), ('NGC 5897', 12500), ('NGC 5927', 7700), ('NGC 6544', 3000), ('NGC 6352', 5600),
  ('NGC 6362', 7600), ('NGC 6584', 13500), ('NGC 1261', 16300), ('NGC 2298', 10800), ('NGC 5286', 11700), ('NGC 5634', 25200), ('NGC 6229', 30500), ('NGC 6144', 8900), ('NGC 6293', 9500),
  ('NGC 6304', 5900), ('NGC 6316', 10400), ('NGC 6356', 15100), ('NGC 6522', 7700), ('NGC 6553', 6000), ('NGC 6624', 7900), ('NGC 6652', 10000), ('NGC 6712', 6900), ('NGC 6760', 7400), ('NGC 7492', 26300)]
OPEN = [('M34', 470), ('M36', 1300), ('M38', 1070), ('M39', 310), ('M41', 710), ('M46', 1500), ('M47', 490), ('M48', 770), ('M50', 880), ('M52', 1400), ('M93', 1040), ('M103', 3000), ('NGC 752', 450),
  ('NGC 2244', 1500), ('NGC 2516', 410), ('NGC 6633', 390), ('IC 4665', 350), ('NGC 188', 1900), ('NGC 6791', 4100), ('NGC 7789', 2300), ('NGC 2362', 1400), ('Westerlund 2', 4200), ('Trumpler 16', 2300),
  ('NGC 6193', 1200), ('NGC 6530', 1300), ('NGC 6611', 1700), ('IC 4756', 480), ('NGC 2547', 390), ('Berkeley 17', 2700), ('NGC 6819', 2400), ('Collinder 261', 2900), ('RSGC1', 6600), ('NGC 1502', 1050),
  ('NGC 3766', 2000), ('NGC 6025', 760), ('NGC 6067', 1900), ('NGC 6087', 900), ('M21', 1200), ('M23', 650), ('M25', 620), ('M26', 1600), ('M29', 1100), ('M18', 1300), ('Blanco 1', 240), ('Stock 2', 400)]
CLUSTERS = [C(n, d, 'glob') for n, d in GLOB] + [C(n, d, 'open') for n, d in OPEN]
P = lambda n, ids, d, typ, desc: (n, ids if isinstance(ids, list) else [ids], None, d, typ, desc)
COMPACT = [
  P('Vela Pulsar', 'PSR B0833-45', 290, 'psr', 'Young pulsar spinning 11 times a second inside the Vela supernova remnant.'),
  P('Geminga', ['Geminga', 'PSR J0633+1746'], 250, 'psr', 'Nearby radio-quiet gamma-ray pulsar.'),
  P('PSR B1919+21 (first pulsar)', 'PSR B1919+21', 300, 'psr', 'The first pulsar, found by Jocelyn Bell Burnell in 1967.'),
  P('Hulse-Taylor binary pulsar', 'PSR B1913+16', 6400, 'psr', 'Binary pulsar whose shrinking orbit was the first evidence for gravitational waves.'),
  P('Double Pulsar (J0737-3039)', 'PSR J0737-3039', 735, 'psr', 'The only known system of two pulsars orbiting each other.'),
  P('PSR B1937+21', 'PSR B1937+21', 3500, 'psr', 'The first millisecond pulsar, spinning 642 times a second.'),
  P('PSR J0437-4715', 'PSR J0437-4715', 157, 'psr', 'Nearest and brightest millisecond pulsar.'),
  P('Black Widow Pulsar', 'PSR B1957+20', 2500, 'psr', 'Millisecond pulsar evaporating its companion.'),
  P('PSR J0740+6620', 'PSR J0740+6620', 1140, 'psr', 'One of the most massive neutron stars known, about 2.1 solar masses.'),
  P('RX J1856.5-3754', 'RX J1856.5-3754', 123, 'psr', 'One of the nearest neutron stars, an isolated cooling one.'),
  P('SGR 1806-20 (magnetar)', 'SGR 1806-20', 8700, 'mag', 'Magnetar whose 2004 giant flare was the brightest event ever seen from outside the Solar System.'),
  P('SGR 1900+14 (magnetar)', 'SGR 1900+14', 12500, 'mag', 'Magnetar that produced a giant flare in 1998.'),
  P('SGR 1935+2154 (magnetar)', 'SGR 1935+2154', 6600, 'mag', 'Magnetar that emitted the first fast radio burst seen inside the Milky Way.'),
  P('XTE J1810-197 (magnetar)', 'XTE J1810-197', 2500, 'mag', 'The first magnetar found to emit radio pulses.'),
  P('Scorpius X-1', 'Sco X-1', 2800, 'xrb', 'Brightest persistent X-ray source in the sky: a neutron star accreting from a companion.'),
  P('Hercules X-1', 'Her X-1', 6600, 'xrb', 'Eclipsing X-ray pulsar.'),
  P('Cygnus X-3', 'Cyg X-3', 7400, 'xrb', 'Compact object orbiting a Wolf-Rayet star every 4.8 hours.'),
  P('Vela X-1', 'Vela X-1', 2000, 'xrb', 'Pulsar accreting the wind of a blue supergiant.'),
  P('Circinus X-1', 'Cir X-1', 9400, 'xrb', 'Young X-ray binary with jets and X-ray light echoes.'),
  P('Centaurus X-3', 'Cen X-3', 6400, 'xrb', 'The first X-ray pulsar discovered.'),
]
def run(recs):
    out, bad = [], []
    with cf.ThreadPoolExecutor(6) as ex:
        for rec, v, ok in ex.map(resolve, recs):
            if not v: bad.append(rec[0]); continue
            if not ok: bad.append(rec[0] + ' (fallback)')
            out.append([rec[0], v[0], v[1], *rec[3:]])
    return out, bad
res = {}
for k, recs in (('galaxies', GALAXIES), ('clusters', CLUSTERS), ('compact', COMPACT)):
    res[k], bad = run(recs); print(k, len(res[k]), 'resolved; problems:', bad)
with open(ROOT + '/data/extra.js', 'w') as f:
    f.write('// Generated by tools/build_extra.py: galactic l, b (deg) from CDS Sesame / SIMBAD, distance (pc) from the literature, entered by hand.\n')
    for k, v in res.items(): f.write('export const %s = %s;\n' % ('X_' + k.upper(), json.dumps(v, ensure_ascii=False)))
