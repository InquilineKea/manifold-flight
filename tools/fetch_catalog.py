"""Rebuild data/catalog.js: catalogue positions for the named objects in data/galaxy.js.
Exoplanet hosts come from the NASA Exoplanet Archive (pscomppars); everything else is
resolved by name through the CDS Sesame service (SIMBAD). Run: python3 tools/fetch_catalog.py"""
import json, math, re, sys, urllib.request, urllib.parse, concurrent.futures as cf
ROOT = __file__.rsplit('/tools/', 1)[0]
src = open(ROOT + '/data/galaxy.js').read()
def arr(name):
    m = re.search(r'export const %s = (\[.*?\]);\s*$' % name, src, re.S | re.M)
    return json.loads(m.group(1))
ALIAS = {
    'Sagittarius A*': 'Sgr A*', 'Crab Pulsar': 'PSR B0531+21', 'M13 Hercules Cluster': 'M13', 'Coma Star Cluster': 'Melotte 111',
    'Alpha Persei Cluster': 'Melotte 20', 'Double Cluster h Persei': 'NGC 869', 'Double Cluster chi Persei': 'NGC 884',
    'NGC 2264 Christmas Tree': 'NGC 2264', 'Orion OB1a': 'Ori OB1a', 'Orion OB1b (Belt)': 'Ori OB1b', 'Orion OB1c (Sword)': 'Ori OB1c',
    'Lambda Orionis association': 'Collinder 69', 'Upper Scorpius (Sco OB2)': 'Upper Sco', 'Upper Centaurus-Lupus (Sco OB2)': 'Upper Centaurus Lupus',
    'Lower Centaurus-Crux (Sco OB2)': 'Lower Centaurus Crux', 'Perseus OB2': 'Per OB2', 'Vela OB2': 'Vel OB2', 'Cygnus OB2': 'Cyg OB2',
    'Cepheus OB2': 'Cep OB2', 'Carina OB1': 'Car OB1', 'Scorpius OB1': 'Sco OB1', 'Lacerta OB1': 'Lac OB1', 'Canis Major OB1': 'CMa OB1',
    'Monoceros OB1': 'Mon OB1', 'Cassiopeia OB6': 'Cas OB6', 'Sagittarius OB1': 'Sgr OB1', 'Large Magellanic Cloud': 'LMC',
    'Small Magellanic Cloud': 'SMC', 'Sagittarius Dwarf': 'NAME SDG', 'Orion Nebula Cluster (Trapezium)': 'Trapezium Cluster',
    'WR 102ka (Peony Star)': 'WR 102ka', 'SN 1987A remnant': 'SN 1987A', 'Mu Cephei (Garnet Star)': 'mu Cep', 'WR 104 (Pinwheel)': 'WR 104',
    'Gamma Velorum (WR 11)': 'WR 11', 'Zeta Puppis (Naos)': 'zet Pup', 'Zeta1 Scorpii': 'zet01 Sco', 'Methuselah Star (HD 140283)': 'HD 140283',
    "Tabby's Star": 'KIC 8462852', 'Cygnus OB2-12': 'Cyg OB2 12', 'Rho Cassiopeiae': 'rho Cas', 'Zeta Ophiuchi': 'zet Oph',
    'Alpha Centauri': 'alf Cen', 'Pistol Star': 'NAME Pistol Star', 'Quintuplet Cluster': 'NAME Quintuplet Cluster',
    'Arches Cluster': 'NAME Arches Cluster', 'A0620-00': 'V616 Mon', 'Gaia BH1': 'Gaia DR3 4373465352415301632',
    'Gaia BH3': 'Gaia DR3 4318465066420528000', 'R136a1': 'RMC 136a1', 'NML Cygni': 'V1489 Cyg', 'Stephenson 2-18': '2MASS J18390238-0605106', 'Praesepe (M44)': 'M44', 'Ptolemy Cluster (M7)': 'M7', 'Butterfly Cluster (M6)': 'M6',
    'Jewel Box (NGC 4755)': 'NGC 4755', 'Wild Duck (M11)': 'M11', 'PSR B1257+12 (Lich)': 'PSR B1257+12', 'Hyades': 'Melotte 25',
}
HOSTS = {'Proxima Centauri': 'Proxima Cen', 'Tau Ceti': 'tau Cet', 'Epsilon Eridani': 'eps Eri', '51 Pegasi': '51 Peg', '55 Cancri': '55 Cnc',
         'Gliese 667 C': 'GJ 667 C', "Barnard's Star": "Barnard's star", 'Beta Pictoris': 'bet Pic', 'PSR B1257+12 (Lich)': 'PSR B1257+12',
         'Gliese 581': 'GJ 581', 'GJ 1214': 'GJ 1214', 'Kepler-90': 'KOI-351', "Teegarden's Star": "Teegarden's Star"}
def gal(ra, dec):  # J2000 equatorial -> galactic (IAU 1958 pole, J2000 values)
    a, d = math.radians(ra), math.radians(dec); ap, dp, l0 = math.radians(192.85948), math.radians(27.12825), math.radians(122.93192)
    sb = math.sin(d) * math.sin(dp) + math.cos(d) * math.cos(dp) * math.cos(a - ap)
    y, x = math.cos(d) * math.sin(a - ap), math.sin(d) * math.cos(dp) - math.cos(d) * math.sin(dp) * math.cos(a - ap)
    return (math.degrees(l0 - math.atan2(y, x)) % 360, math.degrees(math.asin(sb)))
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'manifold-flight'}), timeout=40).read().decode()
def sesame(name):
    q = ALIAS.get(name, re.sub(r'\s*\(.*\)', '', name))
    try: x = get('https://vizier.cfa.harvard.edu/viz-bin/nph-sesame/-oxp/SN?' + urllib.parse.quote(q))
    except Exception as e: return name, None, str(e)
    ra, de = re.search(r'<jradeg>([^<]+)', x), re.search(r'<jdedeg>([^<]+)', x)
    if not ra: return name, None, 'unresolved as ' + q
    l, b = gal(float(ra.group(1)), float(de.group(1)))
    p = re.search(r'<plx><v>([-\d.]+)</v><e>([\d.]+)', x); dist = None
    if p and float(p.group(1)) > 0 and float(p.group(2)) > 0 and float(p.group(1)) / float(p.group(2)) >= 5: dist = round(1000 / float(p.group(1)), 2)
    return name, [round(l, 3), round(b, 3), dist], q
def sep(l1, b1, l2, b2):
    l1, b1, l2, b2 = map(math.radians, (l1, b1, l2, b2))
    return math.degrees(math.acos(max(-1, min(1, math.sin(b1) * math.sin(b2) + math.cos(b1) * math.cos(b2) * math.cos(l1 - l2)))))
out, bad = {}, []
hand = {r[0]: r for k in ('STARS', 'CLUSTERS', 'HOLES', 'FAMOUS', 'SYSTEMS') for r in arr(k)}
names = [r[0] for k in ('STARS', 'CLUSTERS', 'HOLES', 'FAMOUS') for r in arr(k) if r[0] != 'Sol']
with cf.ThreadPoolExecutor(6) as ex:
    for name, v, note in ex.map(sesame, names):
        h = hand[name]
        if not v: bad.append((name, note)); continue
        s = sep(h[1], h[2], v[0], v[1])
        # Parallax distances only for single stars; clusters, associations and distant objects keep the literature distance in galaxy.js.
        star = len(h) > 4 and h[4] in ('star', 'ostar') or name in {r[0] for r in arr('FAMOUS')}
        # WR 104: the catalogued parallax of this dusty binary disagrees with the ~2.6 kpc literature distance.
        d = v[2] if star and v[2] and v[2] < 3000 and name != 'WR 104 (Pinwheel)' else None
        if s > 4: bad.append((name, 'resolved %.1f deg from hand entry as %s; kept hand entry' % (s, note))); continue
        out[name] = [v[0], v[1], d, 'SIMBAD']
hosts = {HOSTS.get(r[0], r[0]): r[0] for r in arr('SYSTEMS')}
q = "select hostname,glon,glat,sy_dist from pscomppars where hostname in (%s)" % ','.join("'%s'" % h.replace("'", "''") for h in hosts)
rows = get('https://exoplanetarchive.ipac.caltech.edu/TAP/sync?format=csv&query=' + urllib.parse.quote(q)).strip().split('\n')[1:]
for r in rows:
    m = re.match(r'"(.*)",([-\d.]+),([-\d.]+),([-\d.]*)', r)
    if m: out[hosts[m.group(1)]] = [round(float(m.group(2)), 3), round(float(m.group(3)), 3), round(float(m.group(4)), 2) if m.group(4) else None, 'NASA Exoplanet Archive']
for h, n in hosts.items():
    if n not in out: bad.append((n, 'host not in Exoplanet Archive as ' + h))
open(ROOT + '/data/catalog.js', 'w').write(
    '// Generated by tools/fetch_catalog.py. name -> [galactic l (deg), b (deg), distance (pc) or null, source].\n'
    '// Positions: SIMBAD via CDS Sesame, or NASA Exoplanet Archive pscomppars. null distance = keep the value in galaxy.js.\n'
    'export const CATALOG = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out), 'resolved;', len(bad), 'not'); [print('  ', *b) for b in bad]
for n, v in out.items():
    h = hand[n]; s = sep(h[1], h[2], v[0], v[1])
    if s > 0.5 or (v[2] and abs(v[2] - h[3]) / max(h[3], 1) > 0.25): print('  changed %-34s %.2f deg, dist %s -> %s' % (n, s, h[3], v[2]))
