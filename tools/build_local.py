"""Build data/local.js: bright and nearby stars of the solar neighbourhood.
Position, parallax distance and spectral type come from CDS Sesame (SIMBAD). Stars that do not resolve or have no parallax are dropped.
Run: python3 tools/build_local.py"""
import json, math, re, urllib.request, urllib.parse, concurrent.futures as cf
ROOT = __file__.rsplit('/tools/', 1)[0]
def gal(ra, dec):
    a, d = math.radians(ra), math.radians(dec); ap, dp, l0 = math.radians(192.85948), math.radians(27.12825), math.radians(122.93192)
    sb = math.sin(d) * math.sin(dp) + math.cos(d) * math.cos(dp) * math.cos(a - ap)
    y, x = math.cos(d) * math.sin(a - ap), math.sin(d) * math.cos(dp) - math.cos(d) * math.sin(dp) * math.cos(a - ap)
    return (round(math.degrees(l0 - math.atan2(y, x)) % 360, 3), round(math.degrees(math.asin(sb)), 3))
COL = {'O': 0x9db4ff, 'B': 0xaac4ff, 'A': 0xd5e0ff, 'F': 0xf8f4ff, 'G': 0xfff0d8, 'K': 0xffcc90, 'M': 0xff9860, 'D': 0xe8eeff, 'L': 0xc05030, 'T': 0x904060}
def look(rec):
    name, q, desc = rec
    for _ in range(2):
        try:
            x = urllib.request.urlopen(urllib.request.Request('https://vizier.cfa.harvard.edu/viz-bin/nph-sesame/-oxp/SN?' + urllib.parse.quote(q), headers={'User-Agent': 'manifold-flight'}), timeout=40).read().decode()
            ra, de, plx, sp = (re.search(p, x) for p in (r'<jradeg>([^<]+)', r'<jdedeg>([^<]+)', r'<plx><v>([^<]+)', r'<spType>([^<]+)'))
            if not ra or not plx or float(plx.group(1)) <= 0: return name, None
            l, b = gal(float(ra.group(1)), float(de.group(1))); s = sp.group(1) if sp else ''
            k = next((ch for ch in s.replace('sd', '').replace('k', '') if ch in COL), 'G')
            return name, [name, l, b, round(1000 / float(plx.group(1)), 2), COL[k], (desc + ' ' if desc else '') + ('Spectral type ' + s + '.' if s else '')]
        except Exception: pass
    return name, None
S = lambda n, q=None, d='': (n, q or n, d)
NEAREST = 'One of the nearest stars to the Sun.'
STARS = [
  S('Mirzam (Beta Canis Majoris)', 'bet CMa', 'Hot blue giant whose ultraviolet light ionises the low-density tunnel named after it.'),
  S('Wolf 359', None, NEAREST), S('Lalande 21185', None, NEAREST), S('Luyten 726-8 (UV Ceti)', 'UV Cet', NEAREST + ' A pair of flare stars.'), S('Ross 154', None, NEAREST), S('Ross 248', None, NEAREST),
  S('Epsilon Indi', 'eps Ind', NEAREST + ' Has two brown dwarf companions.'), S('61 Cygni', '61 Cyg A', 'First star to have its distance measured by parallax (Bessel, 1838).'), S('Groombridge 34', 'GJ 15 A', NEAREST),
  S('Lacaille 9352', 'GJ 887', NEAREST), S("Kapteyn's Star", "Kapteyn's star", 'Nearest halo star, moving backwards around the Galaxy.'), S("Luyten's Star", 'GJ 273', NEAREST), S("Van Maanen's Star", 'van Maanen 2', 'Nearest solitary white dwarf.'),
  S('40 Eridani (Keid)', '40 Eri A', 'Triple star with a white dwarf.'), S('70 Ophiuchi', '70 Oph', 'Nearby binary of orange dwarfs.'), S('Eta Cassiopeiae', 'eta Cas', 'Nearby Sun-like binary.'), S('Sigma Draconis', 'sig Dra', 'Nearby orange dwarf.'),
  S('Delta Pavonis', 'del Pav', 'Nearby Sun-like star.'), S('82 Eridani', '82 Eri', 'Nearby Sun-like star with planets.'), S('Beta Hydri', 'bet Hyi', 'Nearby star resembling the future Sun.'), S('Gliese 710', 'GJ 710', 'Will pass through the Oort cloud in about 1.3 million years.'),
  S('Luhman 16', 'Luhman 16A', 'Nearest brown dwarfs, a binary.'), S("Scholz's Star", 'WISE J072003.20-084651.2', 'Passed through the Oort cloud about 70,000 years ago.'),
  S('Denebola', 'bet Leo'), S('Alkaid', 'eta UMa'), S('Mizar', 'zet UMa', 'Member of the Ursa Major moving group.'), S('Alioth', 'eps UMa', 'Member of the Ursa Major moving group.'), S('Dubhe', 'alf UMa'), S('Merak', 'bet UMa', 'Member of the Ursa Major moving group.'),
  S('Alphard', 'alf Hya'), S('Algieba', 'gam01 Leo'), S('Rasalhague', 'alf Oph'), S('Alpheratz', 'alf And'), S('Mirach', 'bet And'), S('Almach', 'gam01 And'), S('Hamal', 'alf Ari'), S('Diphda', 'bet Cet'), S('Menkar', 'alf Cet'),
  S('Mirfak', 'alf Per', 'Brightest star of the Alpha Persei cluster.'), S('Elnath', 'bet Tau'), S('Alhena', 'gam Gem'), S('Menkalinan', 'bet Aur'), S('Kochab', 'bet UMi'), S('Eltanin', 'gam Dra'), S('Vindemiatrix', 'eps Vir'),
  S('Zubeneschamali', 'bet Lib'), S('Unukalhai', 'alf Ser'), S('Sabik', 'eta Oph'), S('Kaus Australis', 'eps Sgr'), S('Nunki', 'sig Sgr'), S('Peacock', 'alf Pav'), S('Alnair', 'alf Gru'), S('Enif', 'eps Peg'), S('Markab', 'alf Peg'), S('Scheat', 'bet Peg'),
  S('Alderamin', 'alf Cep'), S('Caph', 'bet Cas'), S('Schedar', 'alf Cas'), S('Gamma Cassiopeiae', 'gam Cas', 'Prototype Be star.'), S('Miaplacidus', 'bet Car'), S('Avior', 'eps Car'), S('Suhail', 'lam Vel'), S('Alsephina', 'del Vel'), S('Aspidiske', 'iot Car'),
  S('Atria', 'alf TrA'), S('Gacrux', 'gam Cru', 'Nearest red giant.'), S('Menkent', 'tet Cen'), S('Sargas', 'tet Sco'),
  S('Dschubba', 'del Sco', 'Member of Upper Scorpius.'), S('Acrab', 'bet01 Sco', 'Member of Upper Scorpius.'), S('Tau Scorpii', 'tau Sco', 'Member of Upper Scorpius.'), S('Sigma Scorpii', 'sig Sco', 'Member of Upper Scorpius.'), S('Pi Scorpii', 'pi. Sco', 'Member of Upper Scorpius.'),
  S('Alpha Lupi', 'alf Lup', 'Member of Upper Centaurus-Lupus.'), S('Beta Lupi', 'bet Lup', 'Member of Upper Centaurus-Lupus.'), S('Eta Centauri', 'eta Cen', 'Member of Upper Centaurus-Lupus.'), S('Zeta Centauri', 'zet Cen'), S('Epsilon Centauri', 'eps Cen', 'Member of Lower Centaurus-Crux.'),
  S('Delta Centauri', 'del Cen', 'Member of Lower Centaurus-Crux.'), S('Alpha Muscae', 'alf Mus', 'Member of Lower Centaurus-Crux.'), S('Delta Crucis', 'del Cru', 'Member of Lower Centaurus-Crux.'),
  S('Zeta Persei', 'zet Per', 'Member of Perseus OB2.'), S('Xi Persei (Menkib)', 'ksi Per', 'Runaway O star of Perseus OB2 that lights the California Nebula.'), S('Epsilon Persei', 'eps Per'), S('Omicron Persei (Atik)', 'omi Per', 'Member of Perseus OB2.'),
  S('Meissa (Lambda Orionis)', 'lam Ori A', 'O star at the centre of the Lambda Orionis ring.'), S('Hatysa (Iota Orionis)', 'iot Ori', "Brightest star of Orion's Sword."), S('Sigma Orionis', 'sig Ori', 'Multiple O star that lights the Horsehead region.'), S('Eta Orionis', 'eta Ori', 'Member of Orion OB1a.'),
  S('25 Orionis', '25 Ori', 'Centre of the 25 Ori group in Orion OB1a.'), S('10 Lacertae', '10 Lac', 'O star, brightest member of Lacerta OB1.'), S('Alcyone', 'eta Tau', 'Brightest star of the Pleiades.'), S('Furud (Zeta Canis Majoris)', 'zet CMa', 'B star in the direction of the Mirzam tunnel.'),
  S('Omicron2 Canis Majoris', 'omi02 CMa', 'Blue supergiant of Collinder 121.'), S('AE Aurigae', 'AE Aur', 'Runaway O star ejected from Orion 2.5 million years ago.'), S('Mu Columbae', 'mu. Col', 'Runaway O star ejected from Orion, moving opposite to AE Aurigae.'),
  S('Zeta Tauri', 'zet Tau'), S('Algenib', 'gam Peg'), S('Alnasl', 'gam02 Sgr'), S('Kaus Media', 'del Sgr'), S('Ascella', 'zet Sgr'), S('Rasalgethi', 'alf01 Her'), S('Kornephoros', 'bet Her'), S('Alphecca', 'alf CrB'), S('Izar', 'eps Boo'),
  S('Cor Caroli', 'alf02 CVn'), S('Thuban', 'alf Dra'), S('Albireo', 'bet01 Cyg', 'Famous gold and blue double star.'), S('Tarazed', 'gam Aql'), S('Sadalsuud', 'bet Aqr'), S('Sadalmelik', 'alf Aqr'), S('Ankaa', 'alf Phe'), S('Acamar', 'tet01 Eri'),
  S('Zaurak', 'gam Eri'), S('Cursa', 'bet Eri'), S('Arneb', 'alf Lep'), S('Nihal', 'bet Lep'), S('Phact', 'alf Col'), S('Tureis', 'rho Pup'), S('Markeb', 'kap Vel'), S('Alphekka Meridiana', 'alf CrA'), S('TW Hydrae', 'TW Hya', 'Nearest star with a planet-forming disc seen face-on.'),
  S('AU Microscopii', 'AU Mic', 'Young red dwarf of the Beta Pictoris moving group with a debris disc and planets.'), S('AB Doradus', 'AB Dor', 'Fast-spinning young star, namesake of a moving group.'), S('Eta Chamaeleontis', 'eta Cha', 'Centre of a small 11-million-year-old cluster.'),
]
out, bad = [], []
with cf.ThreadPoolExecutor(6) as ex:
    for name, v in ex.map(look, STARS):
        (out.append(v) if v else bad.append(name))
print(len(out), 'resolved; dropped:', bad)
with open(ROOT + '/data/local.js', 'w') as f:
    f.write('// Generated by tools/build_local.py: galactic l, b (deg), parallax distance (pc), colour from spectral type; all from CDS Sesame / SIMBAD.\n')
    f.write('export const X_STARS = %s;\n' % json.dumps(out, ensure_ascii=False))
