"""Builds the English site in /en/ from the French pages + en.json (FR → EN dictionary).
Any French string missing from en.json is listed at build time and kept in French."""
import json, os, re
from extract import walk

def build(root, site, slugs, keep=()):
    """slugs: French slug -> English slug (index stays index)."""
    here = os.path.dirname(os.path.abspath(__file__))
    d = json.load(open(os.path.join(here, 'en.json')))
    os.makedirs(os.path.join(root, 'en'), exist_ok=True)
    missing = set()
    for fr, en in slugs.items():
        page = fr + '.html'
        html = open(os.path.join(root, page)).read()
        def tr(kind, t):
            if t in d: return d[t]
            mp = __import__('re').fullmatch(r'(\d{1,3}(?:[\u202f\u00a0 ]\d{3})*) FCFA', t)
            if mp: return __import__('re').sub(r'[\u202f\u00a0 ]', ',', mp.group(1)) + ' FCFA'
            if t in keep or __import__('html').unescape(t) in keep: return t   # noms de plats Orkestro, gardés tels quels
            missing.add(t); return t
        html = walk(html, tr)
        html = html.replace('<html lang="fr">', '<html lang="en">')
        # page URLs: French slug -> /en/ English slug (the hreflang="fr" link keeps the French URL)
        for f2, e2 in slugs.items():
            if f2 == 'index': continue
            html = re.sub(f'href="{f2}\\.html', f'href="{e2}.html', html)
            html = re.sub(f'(?<!hreflang="fr" href=")' + re.escape(f'{site}/{f2}') + r'(?=["#])', f'{site}/en/{e2}', html)
        html = re.sub(f'(?<!hreflang="fr" href=")' + re.escape(site + '/') + r'(?=")', site + '/en/', html)
        # language switch: EN is current, FR points back to the French page
        html = re.sub(r'<b>FR</b> / <a href="en/[^"]+" hreflang="en" lang="en">EN</a>',
                      f'<a href="../{page}" hreflang="fr" lang="fr">FR</a> / <b>EN</b>', html)
        # time options 19h30 → 7:30pm
        html = re.sub(r'<option>(\d\d)h(\d\d)</option>', lambda m: f'<option>{(int(m.group(1)) + 11) % 12 + 1}:{m.group(2)}{"am" if int(m.group(1)) < 12 else "pm"}</option>', html)
        html = html.replace('>4,2<', '>4.2<').replace('>100 000<', '>100,000<')
        # assets and images live one level up
        html = re.sub(r'''(["'\s,(])(images|assets)/''', r'\1../\2/', html)
        with open(os.path.join(root, 'en', en + '.html'), 'w') as f: f.write(html)
        print('✓ en/' + en + '.html', f'{len(html)//1024} Ko')
    if missing:
        print(f'⚠ {len(missing)} texte(s) sans traduction (restés en français) :')
        for m in sorted(missing): print('   ·', m)
