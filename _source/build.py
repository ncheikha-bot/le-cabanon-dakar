#!/usr/bin/env python3
"""Génère les pages de la maquette C « L'Horizon » (Le Cabanon Dakar).

Usage : python3 _source/build.py   (depuis maquette-C-horizon/)
- assets/site.css = assets/base.css + assets/pages.css
- index.html reprend le hero animé de _source/hero.html et _source/hero.js
- les autres pages sont décrites plus bas (une fonction par page)
"""
import json, os, re, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, '_source')
SITE = 'https://www.lecabanondakar.org'
WA = 'https://wa.me/221000000000?text='
TEL = 'tel:+221000000000'
MAPS = 'https://maps.google.com/?q=Le+Cabanon+Dakar'
ORK = 'https://le-cabanon.orkestro.sn'
TBC = '<span class="tbc">[à confirmer]</span>'

def wa(msg='Bonjour Le Cabanon, je souhaite réserver une table.'):
    return WA + urllib.parse.quote(msg)

I_WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.300 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>'
I_TEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>'
I_PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>'
I_MAIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'
I_SUN = '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><circle cx="32" cy="30" r="11"/><path d="M6 44h52M12 50h40M20 56h24M32 8v6M14 14l4 4M50 14l-4 4M8 30h6M50 30h6"/></svg>'

I_IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".9" fill="currentColor" stroke="none"/></svg>'
I_FB = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21z"/></svg>'
I_TA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="7" cy="13" r="3.6"/><circle cx="17" cy="13" r="3.6"/><circle cx="7" cy="13" r="1" fill="currentColor"/><circle cx="17" cy="13" r="1" fill="currentColor"/><path d="M3 8.5c2.5-1.8 5.6-2.7 9-2.7s6.5.9 9 2.7M12 13l-1.6 3.2h3.2z"/></svg>'
I_G = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5a4.3 4.3 0 0 1-1.9 2.8v2.3h3c1.8-1.6 2.9-4 2.9-6.8z"/><path d="M12 21.3c2.5 0 4.6-.8 6.1-2.3l-3-2.3c-.8.6-1.9.9-3.1.9a5.4 5.4 0 0 1-5.1-3.7H3.8v2.4A9.3 9.3 0 0 0 12 21.3z" opacity=".75"/><path d="M6.9 13.9a5.5 5.5 0 0 1 0-3.6V7.9H3.8a9.3 9.3 0 0 0 0 8.4z" opacity=".55"/><path d="M12 6.4c1.4 0 2.6.5 3.6 1.4l2.6-2.6A9 9 0 0 0 12 2.7a9.3 9.3 0 0 0-8.2 5.2l3.1 2.4A5.4 5.4 0 0 1 12 6.4z" opacity=".85"/></svg>'
I_TT = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.3 2.2 1.6 3.6 3.9 3.8v2.6a6.6 6.6 0 0 1-3.8-1.2v5.6c0 3.4-2.3 5.7-5.6 5.7A5.4 5.4 0 0 1 5.5 14c0-3.3 2.6-5.7 6.2-5.4v2.8c-1.8-.3-3.3.8-3.3 2.6 0 1.5 1.1 2.6 2.6 2.6 1.6 0 2.7-1 2.7-3V3z"/></svg>'
I_SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/></svg>'

NAV = [('carte', 'La carte'), ('bar', 'Bar'), ('vins', 'Vins'), ('evenements', 'Événements'), ('fetes', 'Fêtes'), ('le-cabanon', 'Le Cabanon')]

EN_SLUG = {'index': 'index', 'carte': 'menu', 'bar': 'bar', 'vins': 'wines', 'evenements': 'events', 'fetes': 'new-years-eve', 'le-cabanon': 'about', 'reserver': 'book'}

def href(slug):
    return 'index.html' if slug == 'index' else f'{slug}.html'

def cur(slug, active):
    return ' aria-current="page"' if slug == active else ''

# ───────────────────────── gabarit commun ─────────────────────────
def head(p):
    canon = SITE + ('/' if p['slug'] == 'index' else '/' + p['slug'])
    en = SITE + '/en' + ('/' if p['slug'] == 'index' else '/' + EN_SLUG[p['slug']])
    crumbs = [{"@type": "ListItem", "position": 1, "name": "Accueil", "item": SITE + '/'}]
    if p['slug'] != 'index':
        crumbs.append({"@type": "ListItem", "position": 2, "name": p['crumb'], "item": canon})
    schema = p.get('schema', []) + [{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": crumbs}]
    ld = '\n'.join(f'<script type="application/ld+json">\n{json.dumps(s, ensure_ascii=False, indent=1)}\n</script>' for s in schema)
    pre = ''.join(f'<link rel="preload" as="image" href="{x}">\n' for x in p.get('preload', []))
    return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{p['title']}</title>
<meta name="description" content="{p['desc']}">
<link rel="canonical" href="{canon}">
<link rel="alternate" hreflang="fr" href="{canon}">
<link rel="alternate" hreflang="en" href="{en}">
<meta property="og:type" content="website">
<meta property="og:title" content="{p['title']}">
<meta property="og:description" content="{p['desc']}">
<meta property="og:image" content="images/{p['og']}">
<meta name="theme-color" content="#081119">
{pre}<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Manrope:wght@300;400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css">
{ld}
</head>
<body data-solid="{'hero' if p['slug'] == 'index' else 'page'}">

'''

def header(active):
    items = ''.join(f'<li><a href="{href(s)}"{cur(s, active)}>{n}</a></li>' for s, n in NAV)
    return f'''
<header id="top">
  <a class="logo" href="index.html" aria-label="Le Cabanon Dakar, accueil"><img src="images/logo-le-cabanon-blanc-h.png" alt="Le Cabanon, bar, restaurant, bord de mer" width="152" height="45"></a>
  <nav aria-label="Navigation principale"><ul>{items}</ul></nav>
  <div class="head-right">
    <span class="lang"><b>FR</b> / <a href="en/{href(EN_SLUG[active])}" hreflang="en" lang="en">EN</a></span>
    <a class="btn btn-primary" href="reserver.html"{cur('reserver', active)}>Réserver</a>
    <button class="burger" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="menuPanel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 8h18M3 16h18"/></svg></button>
  </div>
</header>

<div class="menu-panel" id="menuPanel" aria-label="Menu">
  <button class="close" aria-label="Fermer le menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
  <ul>
    <li><a href="index.html"{cur('index', active)}>Accueil</a></li>
    {''.join(f'<li><a href="{href(s)}"{cur(s, active)}>{n}</a></li>' for s, n in NAV)}
    <li><a href="reserver.html"{cur('reserver', active)}>Réserver</a></li>
  </ul>
  <p class="meta"><b>FR</b> / <a href="en/{href(EN_SLUG[active])}" hreflang="en" lang="en">EN</a><br>Corniche des Almadies, Dakar · Mar – sam 12h – minuit · Dim 12h – 20h</p>
</div>
'''

def footer(active):
    pages = [('index', 'Accueil')] + NAV + [('reserver', 'Réserver')]
    links = ''.join(f'<li><a href="{href(s)}"{cur(s, active)}>{n}</a></li>' for s, n in pages)
    return f'''
<footer>
  <div class="wrap">
    <div>
      <img class="foot-logo" src="images/logo-le-cabanon-blanc-h.png" alt="Le Cabanon Dakar" loading="lazy">
      <p class="big">Réservez votre table <em style="color:var(--laiton-clair)">face à l'océan</em></p>
      <a class="btn btn-primary" href="{wa()}">{I_WA}Réserver sur WhatsApp</a>
    </div>
    <div><h3>Le Cabanon Dakar</h3><p>Corniche des Almadies<br>Pointe des Almadies, Dakar, Sénégal<br><a href="{TEL}">+221 XX XXX XX XX</a><br><a href="{MAPS}">Itinéraire →</a></p></div>
    <div><h3>Horaires</h3><ul><li>Mar – sam · 12h – minuit</li><li>Dimanche · 12h – 20h</li><li>Lundi · fermé</li></ul></div>
    <div class="nav-foot"><h3>Le site</h3><ul>{links}</ul></div>
    <div><h3>Suivre</h3><ul><li><a href="https://www.instagram.com/lecabanondakar/" rel="noopener" target="_blank">Instagram</a></li><li><a href="https://www.tiktok.com/@lecabanondakar" rel="noopener" target="_blank">TikTok</a></li><li><a href="https://www.facebook.com/lecabanondakar">Facebook</a></li><li><a href="https://www.tripadvisor.fr/Restaurant_Review-g293831-d14082560-Reviews-Le_Cabanon_Dakar-Dakar_Dakar_Region.html" rel="noopener" target="_blank">Tripadvisor</a></li><li><a href="{MAPS}">Google Maps</a></li></ul></div>
    <div class="foot-bottom"><span>© 2026 Le Cabanon Dakar · Restaurant gastronomique en bord de mer aux Almadies</span><button type="button" class="cookie-link" data-cookie-open>Gérer les cookies</button></div>
  </div>
</footer>

<div class="social-fab" id="socialFab">
  <ul class="social-list" id="socialList" aria-label="Le Cabanon sur les réseaux sociaux">
    <li><a href="https://www.instagram.com/lecabanondakar/" aria-label="Instagram" title="Instagram" rel="noopener" target="_blank">{I_IG}</a></li>
    <li><a href="https://www.tiktok.com/@lecabanondakar" aria-label="TikTok" title="TikTok" rel="noopener" target="_blank">{I_TT}</a></li>
    <li><a href="https://www.facebook.com/lecabanondakar" aria-label="Facebook" title="Facebook" rel="noopener" target="_blank">{I_FB}</a></li>
    <li><a href="https://www.tripadvisor.fr/Restaurant_Review-g293831-d14082560-Reviews-Le_Cabanon_Dakar-Dakar_Dakar_Region.html" aria-label="Tripadvisor" title="Tripadvisor" rel="noopener" target="_blank">{I_TA}</a></li>
    <li><a href="{MAPS}" aria-label="Avis Google" title="Avis Google" rel="noopener" target="_blank">{I_G}</a></li>
  </ul>
  <button class="social-toggle" type="button" aria-expanded="false" aria-controls="socialList" aria-label="Nos réseaux sociaux">{I_SHARE}</button>
</div>

<div class="cookie" id="cookieBox" role="dialog" aria-live="polite" aria-label="Cookies" hidden>
  <p>Nous utilisons quelques cookies pour mesurer l'audience et améliorer le site. Vous pouvez les refuser.</p>
  <div class="cookie-btns"><button type="button" data-consent="refuse">Refuser</button><button type="button" data-consent="accept">Accepter</button></div>
</div>

<nav class="mobile-bar" aria-label="Réserver">
  <a href="{wa()}">{I_WA}WhatsApp</a>
  <a href="{TEL}">{I_TEL}Appeler</a>
  <a href="{MAPS}">{I_PIN}Itinéraire</a>
</nav>
'''

def bg_picture(img, alt, pos='center', large=None, attrs=''):
    """Fond figé : version mobile légère (-m), version large paysage si fournie."""
    src = ''
    if large:
        src += f'<source media="(min-aspect-ratio: 1/1) and (min-width: 861px)" srcset="images/{large}">'
    m = img[:-4] + '-m.jpg'
    if os.path.exists(os.path.join(ROOT, 'images', m)):
        src += f'<source media="(max-width: 860px)" srcset="images/{m}">'
    return f'<picture>{src}<img class="bg" src="images/{img}" alt="{alt}" style="object-position:{pos}"{attrs}></picture>'

def page_hero(img, alt, crumb, h1, lead, eyebrow='', ctas='', pos='center', large=None):
    eb = f'<span class="eyebrow">{eyebrow}</span>' if eyebrow else ''
    pic = bg_picture(img, alt, pos, large, ' fetchpriority="high"')
    return f'''
<section class="page-hero">
  {pic}
  <div class="wrap">
    <p class="crumbs"><a href="index.html">Accueil</a><span>/</span><span>{crumb}</span></p>
    {eb}
    <h1>{h1}</h1>
    <p class="lead">{lead}</p>
    {f'<div class="ctas">{ctas}</div>' if ctas else ''}
  </div>
</section>
'''

def band(img, alt, inner, quote=True, pos='center'):
    return f'''
<section class="fixed-band{' quote' if quote else ''}">
  {bg_picture(img, alt, pos)}
  <div class="wrap">{inner}</div>
</section>
'''

def cta_band(title, text, msg=None, second=('', '')):
    sec = f'<a class="btn btn-ghost" href="{second[0]}">{second[1]}</a>' if second[0] else ''
    return f'''
<section class="cta-band">
  <div class="wrap reveal">
    <h2>{title}</h2>
    <p>{text}</p>
    <a class="btn btn-light" href="{wa(msg) if msg else wa()}">{I_WA}Écrire sur WhatsApp</a>{sec}
  </div>
</section>
'''

def dish(name, price, desc, k=None, sig=False, veg=False):
    tags = (' <span class="sig">Signature</span>' if sig else '') + (' <span class="v">Végétarien</span>' if veg else '')
    kk = f' data-k="{k}"' if k is not None else ''
    pr = price if price.startswith('<') else f'<span class="price">{price}</span>'
    return f'<div class="dish"{kk}><h4>{name}{tags}</h4>{pr}' + (f'<p>{desc}</p>' if desc else '') + '</div>'

def prices(*pairs):
    return '<span class="prices">' + ''.join(f'<span><small>{a}</small>{b}</span>' for a, b in pairs) + '</span>'

def cat(cid, title, intro, dishes, photo=None):
    ph = f'<figure class="cat-photo"><img src="images/{photo[0]}" alt="{photo[1]}" loading="lazy"></figure>' if photo else ''
    it = f'<p class="cat-intro">{intro}</p>' if intro else ''
    return f'<div class="menu-cat reveal" id="{cid}"><h3>{title}</h3>{it}{ph}{"".join(dishes)}</div>'

def preview(items):
    on = ' class="on"'
    imgs = ''.join(f'<img{on if i == 0 else ""} data-k="{i}" data-cap="{c}" src="images/{f}" alt="" loading="lazy">' for i, (f, c) in enumerate(items))
    return f'<div class="carte-preview" aria-hidden="true">{imgs}<span class="tag">{items[0][1]}</span></div>'

def menu_nav(items, label):
    return f'<nav class="menu-nav" aria-label="{label}">' + ''.join(f'<a href="#{i}">{n}</a>' for i, n in items) + '</nav>'

def gallery(items, cls='gallery'):
    return f'<div class="{cls}">' + ''.join(f'<figure class="reveal"><img src="images/{f}" alt="{a}" loading="lazy"><figcaption>{c}</figcaption></figure>' for f, a, c in items) + '</div>'

def faq(items, open_first=True):
    return ''.join(f'<details{" open" if (i == 0 and open_first) else ""}><summary>{q}</summary><p>{a}</p></details>' for i, (q, a) in enumerate(items))

def faq_schema(items):
    import re
    strip = lambda s: re.sub('<[^>]+>', '', s).replace('[à confirmer]', '').strip()
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": strip(q), "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in items]}

RESTAURANT = {
  "@context": "https://schema.org", "@type": "Restaurant", "name": "Le Cabanon Dakar", "url": SITE + '/',
  "image": SITE + "/images/le-cabanon-dakar-03-table-face-ocean.jpg",
  "servesCuisine": ["Cuisine créative", "Produits de la mer", "Produits locaux", "Cuisine sénégalaise"],
  "priceRange": "$$$", "telephone": "+221 XX XXX XX XX",
  "address": {"@type": "PostalAddress", "streetAddress": "Corniche des Almadies", "addressLocality": "Dakar", "addressCountry": "SN"},
  "geo": {"@type": "GeoCoordinates", "latitude": 14.7456, "longitude": -17.5250},
  "openingHoursSpecification": [
    {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], "opens": "12:00", "closes": "00:00"},
    {"@type": "OpeningHoursSpecification", "dayOfWeek": "Sunday", "opens": "12:00", "closes": "20:00"}],
  "hasMenu": SITE + "/carte", "acceptsReservations": "True",
  "aggregateRating": {"@type": "AggregateRating", "ratingValue": "4.2", "reviewCount": "1143"},
  "sameAs": ["https://www.facebook.com/lecabanondakar", "https://www.instagram.com/lecabanondakar/", "https://www.tiktok.com/@lecabanondakar", "https://www.tripadvisor.fr/Restaurant_Review-g293831-d14082560-Reviews-Le_Cabanon_Dakar-Dakar_Dakar_Region.html"]}

import re as _re
def add_srcset(html):
    def rep(m):
        tag = m.group(0)
        if 'srcset=' in tag: return tag
        name = m.group(2)
        if not os.path.exists(os.path.join(ROOT, 'images', name + '-600.jpg')): return tag
        return tag.replace(f'src="images/{name}.jpg"', f'src="images/{name}.jpg" srcset="images/{name}-600.jpg 600w, images/{name}.jpg 1200w" sizes="(max-width: 860px) 100vw, 40vw"')
    return _re.sub(r'<img ([^>]*?)src="images/(le-cabanon-dakar-[^"]+?)\.jpg"[^>]*>', rep, html)

def render(p, body):
    body = add_srcset(body)
    out = head(p) + header(p['slug']) + '\n<main>' + body + '\n</main>\n' + footer(p['slug']) + p.get('extra_js', '') + '\n<script src="assets/site.js"></script>\n</body>\n</html>\n'
    with open(os.path.join(ROOT, href(p['slug'])), 'w') as f:
        f.write(out)
    print('✓', href(p['slug']), f'{len(out)//1024} Ko')

def btn_wa(label='Réserver sur WhatsApp', msg=None):
    return f'<a class="btn btn-primary" href="{wa(msg) if msg else wa()}">{I_WA}{label}</a>'

# ═════════════════════════════ ACCUEIL ═════════════════════════════
def page_index():
    hero = open(os.path.join(SRC, 'hero.html')).read()
    hero_js = open(os.path.join(SRC, 'hero.js')).read()
    p = dict(slug='index', title="Le Cabanon · Restaurant bord de mer aux Almadies, Dakar",
             desc="Cuisine créative et produits locaux face à l'océan, sur la Corniche des Almadies. Bar à rhums arrangés maison, carte des vins. Réservez votre table.",
             og='coucher-soleil-6-table-gambas-rayons.jpg', crumb='Accueil', schema=[RESTAURANT],
             preload=['images/coucher-soleil-3-palmiers-soleil-horizon.jpg'],
             extra_js=f'\n<script>\n{hero_js}\n</script>')
    hero = hero.replace('href="#reserver"', f'href="{wa()}"').replace('href="#carte"', 'href="carte.html"')
    body = hero + f'''
<!-- ═════════ PREUVES ═════════ -->
<section class="proof" aria-label="Le Cabanon en chiffres">
  <div class="wrap">
    <div class="item"><div class="num">4,2<small style="font-size:.5em">/5</small></div><div class="lbl">sur 1 143 avis Google</div></div>
    <div class="item"><div class="num">1<sup style="font-size:.45em">er</sup></div><div class="lbl">sur 30 restaurants en bord de mer, SénéGuide</div></div>
    <div class="item"><div class="num">12h</div><div class="lbl">déjeuner, heure dorée et dîner, du mardi au dimanche</div></div>
    <div class="item"><div class="num">0 m</div><div class="lbl">entre votre table et l'Atlantique</div></div>
  </div>
</section>

<!-- ═════════ LA MAISON ═════════ -->
<section class="light paper" id="maison">
  <div class="wrap maison">
    <div class="reveal">
      <span class="eyebrow">La maison</span>
      <h2>Une grande table <em>face à l'Atlantique</em></h2>
      <p>Posé sur la pointe des Almadies, à l'extrémité ouest de Dakar, <strong>le Cabanon est un restaurant gastronomique en bord de mer</strong>. Entre les bougainvilliers, les palmiers et le bois de la terrasse, chaque table regarde l'océan.</p>
      <p>En cuisine, <strong>des produits locaux travaillés avec créativité</strong> : poissons et fruits de mer de la côte, légumes du Sénégal, pain cuit chaque matin et desserts maison, dont le pain perdu que nos habitués réclament. Au bar, une collection de <strong>rhums arrangés maison</strong> et une carte des vins pensée pour la mer.</p>
      <p>On vient pour un déjeuner les pieds presque dans l'eau, un dîner en amoureux, un repas d'affaires ou pour fêter quelque chose. On reste pour le coucher de soleil.</p>
      <a class="btn btn-dark" href="le-cabanon.html" style="margin-top:14px">Le Cabanon en bref</a>
    </div>
    <div class="reveal">
      <div class="photo-stack">
        <figure class="p1"><img src="images/le-cabanon-dakar-01-terrasse-bougainvilliers-vue-ocean.jpg" alt="Terrasse fleurie de bougainvilliers face à l'océan, Corniche des Almadies" loading="lazy"></figure>
        <figure class="p2"><img src="images/le-cabanon-dakar-03-table-face-ocean.jpg" alt="Table dressée face à l'océan Atlantique au Cabanon" loading="lazy"></figure>
      </div>
    </div>
  </div>
</section>

<!-- ═════════ TRIPTYQUE ═════════ -->
<section class="triptych" aria-label="La cuisine du Cabanon">
  <figure><img src="images/le-cabanon-dakar-cheffe-chalumeau-cuisine.jpg" alt="Une cuisinière du Cabanon caramélise un dessert au chalumeau" loading="lazy"><figcaption>Le geste <span>·</span> En cuisine</figcaption></figure>
  <figure><img src="images/le-cabanon-dakar-10-gambas-grillees.jpg" alt="Gambas grillées sur coulis de poivron, verre de vin blanc" loading="lazy"><figcaption>L'assiette <span>·</span> Gambas, poivron</figcaption></figure>
  <figure><img src="images/le-cabanon-dakar-12-pain-perdu-glace-vanille.jpg" alt="Pain perdu caramélisé et glace vanille, dessert signature du Cabanon" loading="lazy"><figcaption>La signature <span>·</span> Pain perdu</figcaption></figure>
</section>

<!-- ═════════ UNE JOURNÉE ═════════ -->
<section class="light journee">
  <div class="wrap">
    <div class="sec-head reveal">
      <div><span class="eyebrow">Une journée au Cabanon</span><h2>Trois lumières, <em>une seule adresse</em></h2></div>
      <p>Le décor change avec le soleil. La ligne d'horizon, elle, reste à votre table du déjeuner jusqu'au dernier verre.</p>
    </div>
    <div class="moments">
      <article class="moment reveal">
        <div class="img"><img src="images/le-cabanon-dakar-terrasse-parasols-palmiers.jpg" alt="Terrasse en bois du Cabanon, parasols et palmiers à l'heure du déjeuner" loading="lazy"></div>
        <div class="hour">12h – 16h</div>
        <h3>Le déjeuner</h3>
        <p>Lumière blanche, brise de mer, produits du marché. La formule du midi pour les déjeuners d'affaires ou en famille.</p>
      </article>
      <article class="moment reveal" style="transition-delay:.12s">
        <div class="img"><img src="images/coucher-soleil-6-table-gambas-rayons.jpg" alt="Gambas et table dressée face au coucher de soleil sur l'Atlantique, terrasse du Cabanon" loading="lazy"></div>
        <div class="hour">17h – 19h30</div>
        <h3>L'heure dorée</h3>
        <p>Le moment du Cabanon : rhums arrangés, planches à partager et l'océan qui devient cuivre.</p>
      </article>
      <article class="moment reveal" style="transition-delay:.24s">
        <div class="img"><img src="images/le-cabanon-dakar-08-terrasse-tables-dressees.jpg" alt="Terrasse couverte du Cabanon, tables dressées en nappes blanches face à la mer" loading="lazy"></div>
        <div class="hour">19h30 – minuit</div>
        <h3>Le dîner</h3>
        <p>Nappes blanches, lanternes et bruit des vagues. La cuisine gastronomique du Cabanon à son plus intime.</p>
      </article>
    </div>
  </div>
</section>

<!-- ═════════ FOND FIGÉ + CARTES ═════════ -->
<section class="fixed-band" aria-label="Découvrir le Cabanon">
  {bg_picture('bg-paella.jpg', 'Paella aux fruits de mer, gambas et citron vert, servie à table au Cabanon', large='bg-paella-large.jpg')}
  <div class="wrap">
    <div class="intro reveal">
      {I_SUN}
      <p class="big">Une cuisine de la mer. Une terrasse face au couchant. Une maison où l'on prend le temps.</p>
      <p>Venez vivre l'expérience Cabanon.</p>
    </div>
    <div class="fcards">
      <a class="fcard reveal" href="carte.html"><img src="images/le-cabanon-dakar-gambas-alloco.jpg" alt="Gambas grillées et alloco" loading="lazy"><span class="lbl"><b>La carte</b><small>La mer, la terre, le Sénégal</small></span></a>
      <a class="fcard reveal" href="bar.html" style="transition-delay:.1s"><img src="images/le-cabanon-dakar-cocktail-passion-palmiers.jpg" alt="Cocktail aux fruits de la passion sous les palmiers" loading="lazy"><span class="lbl"><b>Le bar</b><small>Rhums arrangés maison</small></span></a>
      <a class="fcard reveal" href="vins.html" style="transition-delay:.2s"><img src="images/le-cabanon-dakar-vin-blanc-terrasse.jpg" alt="Bouteille de vin blanc en terrasse" loading="lazy"><span class="lbl"><b>Les vins</b><small>Une cave pensée pour la mer</small></span></a>
      <a class="fcard reveal" href="evenements.html" style="transition-delay:.3s"><img src="images/le-cabanon-dakar-evenement-table-fleurs-jardin.jpg" alt="Table de réception fleurie dans le jardin du Cabanon" loading="lazy"><span class="lbl"><b>Événements</b><small>Privatiser le Cabanon</small></span></a>
    </div>
  </div>
</section>

<!-- ═════════ LA CARTE (aperçu) ═════════ -->
<section class="light paper">
  <div class="wrap teaser">
    <div class="img reveal"><img src="images/le-cabanon-dakar-gambas-alloco.jpg" alt="Gambas grillées et alloco servis en terrasse" loading="lazy"></div>
    <div class="reveal">
      <span class="eyebrow">La carte</span>
      <h2>Ce que l'on sert <em>ce soir</em></h2>
      <p>Une cuisine qui suit la pêche du jour et le marché : poissons grillés au feu de bois, fruits de mer, grands classiques du Sénégal revisités et desserts faits maison.</p>
      <div class="mini">
        <div>Le poisson du jour, grillé au feu de bois<span>16 500 FCFA</span></div>
        <div>Langouste grillée, beurre citronné<span>32 000 FCFA</span></div>
        <div>Thiéboudienne du Cabanon<span>12 500 FCFA</span></div>
        <div>Le pain perdu du Cabanon<span>6 500 FCFA</span></div>
      </div>
      <a class="btn btn-dark" href="carte.html">Voir toute la carte</a>
      <p class="tbc" style="margin-top:14px">Plats et prix d'exemple, à confirmer par le restaurant.</p>
    </div>
  </div>
</section>

<!-- ═════════ BAR ═════════ -->
<section class="bar">
  <div class="wrap">
    <div class="img reveal"><img src="images/le-cabanon-dakar-25-cocktail-agrumes-bougainvilliers.jpg" alt="Cocktail aux agrumes sous les bougainvilliers du Cabanon" loading="lazy"></div>
    <div class="reveal">
      <span class="eyebrow">Le bar</span>
      <h2>Rhums arrangés <em>face à l'océan</em></h2>
      <p>Nos rhums macèrent des semaines avec des fruits et des épices du Sénégal. Une collection maison à goûter au comptoir, en terrasse ou après le dîner.</p>
      <div class="collection">
        <div><b>Mangue & piment</b><span>Mangue kent, piment doux</span></div>
        <div><b>Bissap & vanille</b><span>Fleur d'hibiscus, gousse de vanille</span></div>
        <div><b>Gingembre & citron</b><span>Gingembre frais, citron vert</span></div>
        <div><b>Bouye & cannelle</b><span>Pain de singe, cannelle</span></div>
      </div>
      <a class="btn btn-ghost" href="bar.html" style="margin-top:6px">La carte du bar</a>
    </div>
  </div>
</section>

<!-- ═════════ FÊTES ═════════ -->
<section class="fetes">
  <img src="images/le-cabanon-dakar-04-terrasse-vue-mer-guirlandes.jpg" alt="Terrasse du Cabanon et guirlandes lumineuses au-dessus de la mer" loading="lazy">
  <div class="wrap">
    <div class="fetes-card reveal">
      <span class="eyebrow">Réveillon du 31 décembre 2026</span>
      <h2>Réveillon <em>face à l'océan</em></h2>
      <p>Un menu dégustation pour finir l'année les pieds presque dans l'eau, le dernier coucher de soleil de 2026 en entrée.</p>
      <div class="countdown" id="countdown" aria-label="Compte à rebours jusqu'au Réveillon">
        <div><b data-u="d">00</b><span>jours</span></div>
        <div><b data-u="h">00</b><span>heures</span></div>
        <div><b data-u="m">00</b><span>minutes</span></div>
      </div>
      <div class="fetes-meta">
        <span>Menu <strong>100 000 FCFA</strong> par adulte</span>
        <span>Acompte <strong>50 %</strong></span>
        <span><strong>Places limitées</strong></span>
      </div>
      <a class="btn btn-primary" href="fetes.html">Découvrir le menu du Réveillon</a>
      <p class="tbc" style="color:var(--laiton-clair);margin-top:14px">Prix 2025 affichés pour exemple : menu et tarif 2026 à confirmer.</p>
    </div>
  </div>
</section>

<!-- ═════════ AVIS ═════════ -->
<section class="light paper avis">
  <div class="wrap reveal">
    <div class="stars">★★★★★</div>
    <span class="eyebrow" style="display:block;margin-top:16px;color:var(--texte-doux)">4,2/5 · 1 143 avis Google</span>
    <blockquote>Ce que nos clients retiennent : la vue, le coucher de soleil, et le pain perdu.</blockquote>
    <div class="themes"><span>Vue sur l'océan</span><span>Couchers de soleil</span><span>Service attentionné</span><span>Décor singulier</span><span>Pain perdu</span></div>
  </div>
</section>

<!-- ═════════ ÉVÉNEMENTS ═════════ -->
<section class="light sable">
  <div class="wrap events">
    <div class="big reveal"><img src="images/le-cabanon-dakar-30-table-evenement-reception.jpg" alt="Table dressée pour une réception privée au Cabanon" loading="lazy"></div>
    <div class="side">
      <div class="img reveal"><img src="images/le-cabanon-dakar-mignardises-reception.jpg" alt="Mignardises et petits gâteaux pour une réception" loading="lazy"></div>
      <div class="txt reveal">
        <span class="eyebrow">Privatisation & événements</span>
        <h2>Votre événement <em>en bord de mer</em></h2>
        <p>Mariages, anniversaires, dîners d'entreprise et fins d'année : la terrasse, la salle ou tout le Cabanon, avec un menu sur mesure.</p>
        <a class="btn btn-dark" href="evenements.html">Découvrir les formules</a>
      </div>
    </div>
  </div>
</section>

<!-- ═════════ EN BREF ═════════ -->
<section class="light paper">
  <div class="wrap bref">
    <div class="reveal">
      <div class="sec-head" style="margin-bottom:36px"><div><span class="eyebrow">Le Cabanon en bref</span><h2>L'essentiel, <em>en un coup d'œil</em></h2></div></div>
      <div class="fiche">
        <dl>
          <dt>Cuisine</dt><dd>Gastronomique et créative, produits locaux et de la mer</dd>
          <dt>Prix moyen</dt><dd>30 000 à 45 000 FCFA par personne, boissons comprises {TBC}</dd>
          <dt>Horaires</dt><dd>Mardi au samedi, 12h – minuit · Dimanche, 12h – 20h · Fermé le lundi</dd>
          <dt>Adresse</dt><dd>Corniche des Almadies, Dakar · <a href="{MAPS}">Itinéraire Google Maps</a></dd>
          <dt>Réserver</dt><dd><a href="{wa()}">WhatsApp</a> ou téléphone, +221 XX XXX XX XX</dd>
        </dl>
      </div>
      <a class="btn btn-dark" href="le-cabanon.html" style="margin-top:26px">Toute la fiche du Cabanon</a>
    </div>
    <div class="faq reveal">
      <div class="sec-head" style="margin-bottom:20px"><div><span class="eyebrow">Questions fréquentes</span></div></div>
      {faq(FAQ[:4])}
      <a class="btn btn-dark" href="le-cabanon.html#faq" style="margin-top:26px">Toutes les questions</a>
    </div>
  </div>
</section>
'''
    render(p, body)

FAQ = [
  ("Comment réserver une table ?", "Par WhatsApp, en un message, ou par téléphone. Pour le coucher de soleil, réservez la table 45 minutes avant l'heure du coucher, affichée sur la page Réserver."),
  ("Y a-t-il un parking ?", f"Oui, un parking est disponible devant le restaurant sur la Corniche des Almadies. {TBC}"),
  ("Les enfants sont-ils les bienvenus ?", f"Oui, au déjeuner comme au dîner. Un menu enfant est proposé et un espace de jeu permet aux plus jeunes de patienter. {TBC}"),
  ("Peut-on privatiser le restaurant ?", "Oui, pour un anniversaire, un mariage ou un événement d'entreprise, en partie ou en totalité. Écrivez-nous pour un devis."),
  ("Avez-vous des plats végétariens ?", "Oui, plusieurs entrées et deux plats végétariens sont toujours à la carte. Signalez-nous aussi vos allergies : la cuisine adapte la plupart des plats."),
  ("Quels moyens de paiement acceptez-vous ?", f"Espèces, cartes bancaires, Wave et Orange Money. {TBC}"),
  ("Faut-il une tenue particulière ?", "Non, une tenue correcte et décontractée suffit. Le soir, une petite laine est utile en terrasse en décembre et janvier."),
  ("Quels sont les horaires ?", "Du mardi au samedi de 12h à minuit, le dimanche de 12h à 20h. Le restaurant est fermé le lundi."),
  ("Peut-on venir seulement pour un verre ?", "Oui, le bar et la terrasse vous accueillent pour un verre, en particulier à l'heure dorée, entre 17h et 19h30."),
  ("Parlez-vous anglais ?", "Oui, l'équipe parle français, anglais et wolof. La carte existe aussi en anglais."),
]

# ═════════════════════════════ LA CARTE ═════════════════════════════
# ─────────── Carte synchronisée avec Orkestro (caisse du restaurant) ───────────
ORK_API = 'https://api.orkestro.sn/v1/public/storefront/le-cabanon'
ORK_CACHE = os.path.join(SRC, 'data', 'orkestro-carte.json')
ORK_STRINGS = set()   # noms et descriptions venant d'Orkestro : pas d'alerte de traduction
DRINKS = re.compile(r'\b(bar|cocktails?|mocktails?|champagnes?|vins?|spiritueux|softs?|bi[eè]res?|caf[eé]s?|coffee)\b', re.I)
CAT_INTRO = {"saveurs d'afrique": "Les grands plats du pays, cuisinés comme à la maison, servis comme au restaurant.",
             'sauces et garnitures': 'Pour accompagner votre plat.'}
PHOTOS = [  # photos du restaurant, associées aux plats par leur nom
  (r'thi[eé]b', 'le-cabanon-dakar-thieboudienne.jpg', 'Thiéboudienne'),
  (r'yassa', 'le-cabanon-dakar-yassa-poulet.jpg', 'Poulet yassa'),
  (r'pa[eë]lla', 'le-cabanon-dakar-09-paella-fruits-de-mer.jpg', 'Paëlla à partager'),
  (r'gambas.*alloco|alloco.*gambas', 'le-cabanon-dakar-gambas-alloco.jpg', 'Gambas grillées et alloco'),
  (r'^gambas', 'le-cabanon-dakar-10-gambas-grillees.jpg', 'Gambas grillées'),
  (r'caesar|c[ée]sar', 'le-cabanon-dakar-salade-caesar.jpg', 'Salade Caesar'),
  (r'quinoa', 'le-cabanon-dakar-salade-quinoa.jpg', 'Salade de quinoa'),
  (r'crudit|salade du jardin', 'le-cabanon-dakar-salade-crudites.jpg', 'Salade de crudités'),
  (r'tartine', 'le-cabanon-dakar-tartine-assiette-wax.jpg', 'La tartine'),
  (r'pain perdu', 'le-cabanon-dakar-12-pain-perdu-glace-vanille.jpg', 'Le pain perdu'),
  (r'tarte.*fraise', 'le-cabanon-dakar-21-tarte-fraises-glace.jpg', 'Tarte aux fraises'),
  (r'tarte.*citron', 'le-cabanon-dakar-tarte-citron-meringuee.jpg', 'Tarte au citron'),
  (r'tarte', 'le-cabanon-dakar-tarte-fine-glace.jpg', 'La tarte du jour'),
  (r'profiterole', 'le-cabanon-dakar-profiteroles-chocolat-chaud.jpg', 'Profiteroles'),
  (r'fruits frais', 'le-cabanon-dakar-assiette-fruits-frais.jpg', 'Fruits frais'),
  (r'^(coupe|glace)|sorbet maison', 'le-cabanon-dakar-coupe-glacee-plage.jpg', 'Glaces et sorbets maison'),
]

def orkestro_menu():
    """Carte publique d'Orkestro ; si l'API ne répond pas, dernière carte connue."""
    try:
        req = urllib.request.Request(ORK_API, headers={'User-Agent': 'le-cabanon-site-build', 'Accept': 'application/json'})
        data = json.load(urllib.request.urlopen(req, timeout=25))
        data.pop('generatedAt', None)
        os.makedirs(os.path.dirname(ORK_CACHE), exist_ok=True)
        with open(ORK_CACHE, 'w') as f: json.dump(data, f, ensure_ascii=False, indent=1, sort_keys=True)
        print(f"✓ carte Orkestro : {sum(len(c['items']) for c in data['categories'])} articles")
    except Exception as e:
        print('⚠ Orkestro injoignable, dernière carte connue utilisée :', e)
        data = json.load(open(ORK_CACHE))
    return data

def fcfa(n):
    return f'{int(n):,}'.replace(',', ' ') + ' FCFA'

def slugify(t):
    import unicodedata
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-') or 'rubrique'

def esc(t):
    return (t or '').replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')

def page_carte():
    data = orkestro_menu()
    cfg = data.get('config', {})
    hidden = set(cfg.get('hiddenCategoryIds') or [])
    grey = cfg.get('unavailable', 'GREY') != 'HIDE'
    used, sections, schema_secs, nav_items = [], [], [], []
    def photo_key(name):
        for rx, f, cap in PHOTOS:
            if re.search(rx, name, re.I):
                if f not in [u[0] for u in used]: used.append((f, cap))
                return [u[0] for u in used].index(f) + 1   # 0 = photo d'accueil
        return None
    for c in data.get('categories', []):
        if c['id'] in hidden: continue
        drink = bool(DRINKS.search(c['name']))
        items = [i for i in c['items'] if (i.get('isAvailable') or grey) and i.get('price')]  # prix 0 = composant d'un menu
        if not items: continue
        cid = slugify(c['name']); title = c['name'].strip()
        dishes, first_photo, sch = [], None, []
        for i in items:
            name = ' '.join(i['name'].split())
            desc = ' '.join((i.get('description') or '').split())
            if desc.lower().rstrip('.') == name.lower(): desc = ''
            ORK_STRINGS.add(name); desc and ORK_STRINGS.add(desc)
            k = photo_key(name)
            if k is not None and first_photo is None: first_photo = used[k - 1]
            tags = [t.lower() for t in i.get('tags') or []]
            off = not i.get('isAvailable')
            h = dish(esc(name), fcfa(i['price']), esc(desc), k, sig=i.get('isChefSuggestion'), veg=any(t.startswith('végé') or t.startswith('vege') for t in tags))
            if off: h = h.replace('<div class="dish"', '<div class="dish off"', 1).replace('</h4>', ' <span class="na">Indisponible</span></h4>', 1)
            dishes.append(h)
            it = {"@type": "MenuItem", "name": name, "offers": {"@type": "Offer", "price": i['price'], "priceCurrency": "XOF"}}
            if desc: it["description"] = desc
            sch.append(it)
        if drink and not any(n[0] == 'a-boire' for n in nav_items):   # les boissons, après la cuisine
            sections.append('<div class="menu-part reveal" id="a-boire"><span class="eyebrow">L\'atelier du bar</span><h2><em>À boire</em></h2></div>')
            nav_items.append(('a-boire', None))
        sections.append(cat(cid, esc(title), CAT_INTRO.get(title.lower(), ''), dishes, (first_photo[0], first_photo[1]) if first_photo else None))
        nav_items.append((cid, esc(title)))
        schema_secs.append({"@type": "MenuSection", "name": title, "hasMenuItem": sch})
    p = dict(slug='carte', crumb='La carte', title="La carte du Cabanon · Restaurant bord de mer, Dakar",
             desc="Le menu du Cabanon Dakar, tenu à jour par le restaurant : petites assiettes, grill, saveurs d'Afrique, plats et desserts maison. Prix en FCFA.",
             og='le-cabanon-dakar-10-gambas-grillees.jpg', preload=['images/bg-gambas-large.jpg'],
             schema=[{"@context": "https://schema.org", "@type": "Menu", "name": "La carte du Cabanon", "inLanguage": "fr", "hasMenuSection": schema_secs}])
    prev = preview([('le-cabanon-dakar-pain-de-campagne.jpg', 'Pain cuit chaque matin')] + used)
    nav = '<nav class="menu-nav" aria-label="Rubriques de la carte"><span class="nav-part">À manger</span>' + ''.join(
        '<span class="nav-part">À boire</span>' if n is None else f'<a href="#{i}">{n}</a>' for i, n in nav_items) + '</nav>'
    cats = ''.join(sections)
    body = page_hero('bg-gambas.jpg', 'Gambas grillées sur coulis de poivron, verre de vin blanc, servies au Cabanon', 'La carte',
        'La carte <em>du Cabanon</em>', "Une cuisine de la mer et du marché : petites assiettes à partager, grill, grands plats d'Afrique et desserts maison. Les prix sont en FCFA, service compris.",
        eyebrow='Déjeuner & dîner', ctas=btn_wa('Réserver une table') + '<a class="btn btn-ghost" href="bar.html">Le bar</a>', pos='center 55%', large='bg-gambas-large.jpg') + f'''
<section class="light paper" style="padding-bottom:40px">
  <div class="wrap intro-cols">
    <div class="reveal"><span class="eyebrow">Notre cuisine</span><h2>La pêche du jour, <em>le marché du matin</em></h2></div>
    <div class="reveal">
      <p>Chaque matin, la cuisine choisit ce qui arrive des pirogues de Ngor et de Soumbédioune : <strong>thiof, capitaine, dorade, langouste, gambas</strong>. Les légumes viennent des maraîchers des Niayes, les fruits de Casamance, le pain sort de notre four.</p>
      <p>La carte suit donc la mer et les saisons. Ce que vous lisez ici est la base de la maison ; demandez l'ardoise du jour à votre serveur.</p>
      <p class="sync-note"><span class="dot"></span>Carte et prix mis à jour automatiquement depuis la caisse du restaurant.</p>
    </div>
  </div>
</section>

<section class="light paper" style="padding-top:40px">
  <div class="wrap menu-layout" data-preview>
    {nav}
    <div>{cats}
      <p class="menu-note reveal">Allergies ou régime particulier ? Dites-le à votre serveur : la plupart des plats peuvent être adaptés. Le pain est cuit chaque matin dans notre four.</p>
    </div>
    {prev}
  </div>
</section>
''' + band('bg-thieboudienne.jpg', 'Thiéboudienne servie au Cabanon', f'<div class="intro reveal"><span class="eyebrow">Saveurs du Sénégal</span><p class="big">« Le vendredi, la thiéboudienne. Comme à la maison, avec la mer en plus. »</p></div>') + f'''
<section class="triptych" aria-label="En cuisine">
  <figure><img src="images/le-cabanon-dakar-pain-perdu-cuisson.jpg" alt="Pain perdu doré à la poêle en cuisine" loading="lazy"><figcaption>Le geste <span>·</span> Pain perdu à la poêle</figcaption></figure>
  <figure><img src="images/le-cabanon-dakar-yassa-poulet.jpg" alt="Yassa poulet, riz blanc et citron vert" loading="lazy"><figcaption>Le Sénégal <span>·</span> Yassa poulet</figcaption></figure>
  <figure><img src="images/le-cabanon-dakar-pains-maison.jpg" alt="Pains de campagne sortis du four du Cabanon" loading="lazy"><figcaption>Le matin <span>·</span> Pain maison</figcaption></figure>
</section>
''' + cta_band("Une table <em>face à l'océan</em>", "Réservez en un message. Pour voir le coucher du soleil, demandez une table en bord de terrasse 45 minutes avant.", second=('vins.html', 'La carte des vins'))
    render(p, body)

# ═════════════════════════════ BAR ═════════════════════════════
def page_bar():
    p = dict(slug='bar', crumb='Bar & rhums', title="Bar et rhums arrangés face à l'océan · Le Cabanon Dakar",
             desc="Le bar du Cabanon aux Almadies : rhums arrangés maison, cocktails signature et sans alcool, à l'heure du coucher de soleil sur l'Atlantique.",
             og='le-cabanon-dakar-23-cocktail-vue-mer.jpg', preload=['images/bg-cocktail-soleil.jpg'])
    rh = [
      ('Mangue & piment', 'Mangue kent mûrie au soleil, piment doux de Thiès. Le plus demandé.', ['Fruité', 'Épicé']),
      ('Bissap & vanille', "Fleurs d'hibiscus séchées et gousse de vanille. Rouge profond, finale douce.", ['Floral', 'Doux']),
      ('Gingembre & citron vert', 'Gingembre frais râpé, zestes de citron vert. Vif, idéal en digestif.', ['Vif', 'Épicé']),
      ('Bouye & cannelle', "Pulpe de pain de singe et bâton de cannelle. Crémeux et réconfortant.", ['Rond', 'Boisé']),
      ('Ananas & poivre de Selim', "Ananas pain de sucre et poivre de Selim, l'épice du café Touba.", ['Fruité', 'Poivré']),
      ('Coco & café', "Noix de coco torréfiée et grains de café. À prendre avec le dessert.", ['Gourmand', 'Torréfié']),
    ]
    rhums = ''.join(f'<article class="rhum reveal"><span class="n">N° {i+1:02d}</span><span class="px">4 500 FCFA</span><h3>{n}</h3><p>{d}</p><div class="notes">{"".join(f"<span>{t}</span>" for t in tags)}</div></article>' for i, (n, d, tags) in enumerate(rh))
    prev = preview([
      ('le-cabanon-dakar-cocktail-agrumes-grenadine.jpg', 'Cabanon Sunset'),
      ('le-cabanon-dakar-cocktail-hibiscus-fleur.jpg', 'Bougainvillier'),
      ('le-cabanon-dakar-cocktail-agrumes-ocean.jpg', 'Almadies Spritz'),
      ('le-cabanon-dakar-cocktail-passion-soleil.jpg', 'Passion Corniche'),
      ('le-cabanon-dakar-cocktail-concombre.jpg', 'Concombre & basilic'),
      ('le-cabanon-dakar-cocktail-fraise.jpg', 'Fraise & poivre'),
      ('le-cabanon-dakar-cocktail-rose-citronnelle.jpg', 'Rose & citronnelle'),
      ('le-cabanon-dakar-virgin-mojito.jpg', 'Virgin mojito'),
      ('le-cabanon-dakar-jus-vert-detox.jpg', 'Jus vert'),
      ('le-cabanon-dakar-cocktail-rose-bois.jpg', 'Bissap maison'),
      ('le-cabanon-dakar-23-cocktail-vue-mer.jpg', "Un verre à l'heure dorée"),
    ])
    nav = menu_nav([('rhums-carte', 'Rhums arrangés'), ('cocktails', 'Cocktails signature'), ('sans-alcool', 'Sans alcool'), ('bieres', 'Bières & softs')], 'Rubriques du bar')
    cats = ''.join([
      cat('rhums-carte', 'Rhums arrangés maison', '', [
        dish('Le verre de rhum arrangé', '4 500 FCFA', 'Au choix parmi les six macérations du moment, servi sur glace ou nature.', 10),
        dish('Dégustation de trois rhums', '12 000 FCFA', 'Trois petits verres, du plus fruité au plus épicé, avec quelques fruits secs.', 10, sig=True),
        dish('Ti-punch arrangé', '5 000 FCFA', 'Rhum arrangé, citron vert, sucre de canne.', 0)]),
      cat('cocktails', 'Cocktails signature', 'Créés au comptoir du Cabanon, servis en terrasse.', [
        dish('Cabanon Sunset', '6 500 FCFA', 'Rhum mangue & piment, jus de passion, orange, trait de grenadine.', 0, sig=True),
        dish('Bougainvillier', '6 500 FCFA', "Gin, sirop d'hibiscus maison, citron, tonic. Rose comme les fleurs de la terrasse.", 1),
        dish('Almadies Spritz', '6 000 FCFA', 'Apéritif aux agrumes, prosecco, eau gazeuse, orange sanguine.', 2),
        dish('Passion Corniche', '6 500 FCFA', 'Vodka, fruit de la passion, vanille, prosecco à part.', 3),
        dish('Concombre & basilic', '6 000 FCFA', 'Gin, concombre, basilic frais, citron vert.', 4),
        dish('Fraise & poivre', '6 000 FCFA', 'Rhum blanc, fraises écrasées, poivre noir, citron.', 5),
        dish('Rose & citronnelle', '6 000 FCFA', 'Vodka, eau de rose, citronnelle infusée, pamplemousse.', 6)], ('le-cabanon-dakar-cocktail-passion-soleil.jpg', 'Cocktail aux fruits de la passion au soleil')),
      cat('sans-alcool', 'Sans alcool', "Les mêmes soins, sans alcool.", [
        dish('Virgin mojito', '4 000 FCFA', 'Menthe fraîche, citron vert, sucre de canne, eau gazeuse.', 7),
        dish('Jus vert du Cabanon', '4 000 FCFA', 'Concombre, pomme, gingembre, menthe, citron.', 8),
        dish('Bissap, bouye ou gingembre maison', '2 500 FCFA', 'Les trois jus du Sénégal, préparés chaque matin.', 9),
        dish('Citronnade à la menthe', '2 500 FCFA', 'Citrons pressés, menthe, sucre de canne.', 8)], ('le-cabanon-dakar-virgin-mojito.jpg', 'Virgin mojito sur set de table Le Cabanon')),
      cat('bieres', 'Bières, softs & boissons chaudes', '', [
        dish('Bières locales', '2 500 FCFA', 'Gazelle, Flag.', None),
        dish('Bières importées', '3 500 FCFA', 'Selon arrivage.', None),
        dish('Sodas, eaux minérales', '1 500 FCFA', 'Eau plate ou gazeuse, sodas.', None),
        dish('Café, thé, café Touba', '1 500 FCFA', 'Expresso, thé à la menthe, café Touba au poivre de Selim.', None)]),
    ])
    body = page_hero('bg-cocktail-soleil.jpg', "Cocktail aux fruits de la passion sur une table en bois, ombre des palmes", 'Bar & rhums',
        'Bar et rhums arrangés <em>face à l\'océan</em>', "Une collection de rhums arrangés maison, des cocktails créés au comptoir et autant de soin pour les boissons sans alcool. À déguster quand le soleil touche l'Atlantique.",
        eyebrow='Le comptoir du Cabanon', ctas=btn_wa('Réserver pour l\'heure dorée', "Bonjour Le Cabanon, je souhaite réserver une table pour l'heure dorée.")) + f'''
<section class="dark">
  <div class="wrap">
    <div class="sec-head reveal">
      <div><span class="eyebrow">La collection</span><h2>Six rhums, <em>des semaines de patience</em></h2></div>
      <p>Chaque bocal macère au moins six semaines avec des fruits et des épices du Sénégal. La collection change avec les saisons : demandez au barman ce qui est prêt ce soir.</p>
    </div>
    <div class="rhums">{rhums}</div>
    <p class="tbc reveal" style="color:var(--laiton-clair);margin-top:18px">Parfums et prix d'exemple, à confirmer par le restaurant.</p>
  </div>
</section>
''' + band('bg-trio-cocktails.jpg', 'Trois cocktails en terrasse face à la mer', f'<div class="intro reveal"><span class="eyebrow">L\'heure dorée · 17h – 19h30</span><p class="big">« Le comptoir s\'allume quand le soleil touche l\'eau. »</p><p>Arrivez avant le coucher du soleil : les tables du bord de terrasse partent vite.</p></div>') + f'''
<section class="dark">
  <div class="wrap menu-layout" data-preview>
    {nav}
    <div>{cats}<p class="menu-note reveal">L'abus d'alcool est dangereux pour la santé. Nos boissons sans alcool sont préparées avec le même soin que les cocktails.</p></div>
    {prev}
  </div>
</section>

<section class="dark" style="padding-top:0">
  <div class="sec-head wrap reveal"><div><span class="eyebrow">En terrasse</span><h2>Un verre, <em>la mer, les palmiers</em></h2></div></div>
  <div class="strip">
    <figure><img src="images/le-cabanon-dakar-cocktails-palmiers-ocean.jpg" alt="Deux cocktails en terrasse, palmiers et océan" loading="lazy"><figcaption>Deux cocktails, les palmiers, l'océan</figcaption></figure>
    <figure><img src="images/le-cabanon-dakar-cocktail-terrasse-ocean.jpg" alt="Cocktail glacé sur une table de la terrasse face à la mer" loading="lazy"><figcaption>Sur la terrasse, face à la mer</figcaption></figure>
    <figure><img src="images/le-cabanon-dakar-cocktail-hibiscus-fleur.jpg" alt="Cocktail aux agrumes décoré d'une fleur d'hibiscus" loading="lazy"><figcaption>Le Bougainvillier</figcaption></figure>
    <figure><img src="images/le-cabanon-dakar-trio-cocktails-terrasse.jpg" alt="Trois cocktails colorés sur une table de la terrasse" loading="lazy"><figcaption>À partager</figcaption></figure>
    <figure><img src="images/le-cabanon-dakar-cocktail-passion-palmiers.jpg" alt="Cocktail à la passion sous les palmiers" loading="lazy"><figcaption>Passion Corniche</figcaption></figure>
    <figure><img src="images/le-cabanon-dakar-dessert-chocolat-mojito.jpg" alt="Dessert au chocolat et mojito" loading="lazy"><figcaption>Avec le dessert</figcaption></figure>
  </div>
</section>
''' + cta_band("L'heure dorée <em>vous attend</em>", "Réservez une table au bord de la terrasse pour le coucher du soleil, ou passez simplement prendre un verre.", "Bonjour Le Cabanon, je souhaite réserver une table pour l'heure dorée.", ('vins.html', 'La carte des vins'))
    render(p, body)

# ═════════════════════════════ VINS ═════════════════════════════
def page_vins():
    p = dict(slug='vins', crumb='Vins', title="Notre carte des vins · Le Cabanon Dakar",
             desc="La carte des vins du Cabanon Dakar : blancs, rosés, rouges et champagnes choisis pour la cuisine de la mer, au verre ou à la bouteille.",
             og='le-cabanon-dakar-vin-blanc-terrasse.jpg', preload=['images/bg-vin-blanc.jpg'])
    V = lambda n, r, d, g, b, k: dish(f'{n}', prices(('Verre', g), ('Bouteille', b)) if g else prices(('Bouteille', b)), f'<em>{r}</em> · {d}', k)
    prev = preview([
      ('le-cabanon-dakar-vin-blanc-terrasse.jpg', 'Un riesling en terrasse'),
      ('le-cabanon-dakar-trinquer-vin-blanc.jpg', 'Trinquer face à la mer'),
      ('le-cabanon-dakar-19-pain-maison-vin-rouge.jpg', 'Un rouge, le pain maison'),
      ('le-cabanon-dakar-10-gambas-grillees.jpg', 'Avec les gambas'),
      ('le-cabanon-dakar-03-table-face-ocean.jpg', 'La table est mise'),
    ])
    nav = menu_nav([('verre', 'Au verre'), ('blancs', 'Blancs'), ('roses', 'Rosés'), ('rouges', 'Rouges'), ('bulles', 'Champagnes')], 'Rubriques des vins')
    cats = ''.join([
      cat('verre', 'Au verre', 'Une sélection qui change chaque mois.', [
        dish('Blanc du moment', '<span class="price">4 500 FCFA</span>', 'Frais et minéral, pour le poisson.', 0),
        dish('Rosé du moment', '<span class="price">4 500 FCFA</span>', 'Pâle et sec, pour l\'heure dorée.', 1),
        dish('Rouge du moment', '<span class="price">5 000 FCFA</span>', 'Souple, à servir légèrement frais.', 2),
        dish('Coupe de champagne', '<span class="price">9 000 FCFA</span>', 'Brut, pour fêter quelque chose.', 1)]),
      cat('blancs', 'Vins blancs', '', [
        V('Riesling', 'Alsace', 'Sec, citronné, idéal avec les huîtres et le tartare.', '5 500 FCFA', '32 000 FCFA', 0),
        V('Chablis', 'Bourgogne', 'Minéral et tendu, pour le poisson grillé.', '7 000 FCFA', '42 000 FCFA', 3),
        V('Sancerre', 'Loire', 'Sauvignon vif, agrumes, pour les gambas.', '', '45 000 FCFA', 3),
        V('Chenin blanc', 'Stellenbosch, Afrique du Sud', 'Rond, notes de fruits jaunes, pour la langouste.', '4 500 FCFA', '26 000 FCFA', 0),
        V('Côtes de Gascogne', 'Sud-Ouest', 'Léger et fruité, à l\'apéritif.', '4 000 FCFA', '22 000 FCFA', 1)], ('le-cabanon-dakar-vin-blanc-terrasse.jpg', 'Bouteille de vin blanc en terrasse')),
      cat('roses', 'Vins rosés', '', [
        V('Côtes de Provence', 'Provence', 'Pâle, sec, notes de pêche blanche.', '5 000 FCFA', '30 000 FCFA', 1),
        V('Bandol rosé', 'Provence', 'Plus de structure, pour la paella.', '', '48 000 FCFA', 1),
        V('Gris de Gris', 'Camargue', 'Très frais, pour la terrasse.', '4 500 FCFA', '25 000 FCFA', 1)]),
      cat('rouges', 'Vins rouges', '', [
        V('Saint-Émilion grand cru', 'Bordeaux', 'Merlot soyeux, pour le filet de bœuf.', '', '65 000 FCFA', 2),
        V('Pinot noir', 'Bourgogne', 'Léger, se marie avec le thiof grillé.', '7 500 FCFA', '45 000 FCFA', 2),
        V('Côtes du Rhône', 'Vallée du Rhône', 'Fruité et épicé, pour l\'agneau.', '5 000 FCFA', '28 000 FCFA', 2),
        V('Pinotage', 'Afrique du Sud', 'Fruits noirs, fumé, pour le mafé.', '5 000 FCFA', '27 000 FCFA', 2),
        V('Rioja crianza', 'Espagne', 'Vanillé, souple, pour la paella.', '', '34 000 FCFA', 2)], ('le-cabanon-dakar-19-pain-maison-vin-rouge.jpg', 'Pain maison et verre de vin rouge')),
      cat('bulles', 'Champagnes & bulles', '', [
        V('Prosecco', 'Vénétie', 'Fines bulles, pour le spritz ou seul.', '5 000 FCFA', '30 000 FCFA', 1),
        V('Champagne brut', 'Champagne', 'Le classique de la maison.', '9 000 FCFA', '75 000 FCFA', 1),
        V('Champagne rosé', 'Champagne', 'Pour les grandes occasions.', '', '95 000 FCFA', 1)]),
    ])
    accords = [('Huîtres & tartare', 'Riesling d\'Alsace, Chablis', 'Un blanc sec et minéral qui prolonge l\'iode.'),
               ('Poisson grillé', 'Chablis, Pinot noir léger', 'Le feu de bois appelle de la fraîcheur.'),
               ('Langouste & gambas', 'Chenin blanc, Sancerre', 'Un blanc rond ou vif, selon la sauce.'),
               ('Thiéboudienne & mafé', 'Pinotage, Côtes du Rhône', 'Un rouge fruité qui tient tête aux épices.')]
    acc = ''.join(f'<div class="reveal"><span class="num">{i+1:02d}</span><h3>{a}</h3><p><strong>{b}</strong><br>{c}</p></div>' for i, (a, b, c) in enumerate(accords))
    body = page_hero('bg-vin-blanc.jpg', 'Bouteille de riesling sur une table en terrasse, feuillage tropical', 'Vins',
        'Notre carte <em>des vins</em>', "Des blancs minéraux pour le poisson, des rosés pour l'heure dorée, des rouges pour la viande et le Sénégal. Au verre ou à la bouteille.",
        eyebrow='La cave du Cabanon', ctas=btn_wa('Réserver une table'), pos='center 40%') + f'''
<section class="light paper" style="padding-bottom:40px">
  <div class="wrap intro-cols">
    <div class="reveal"><span class="eyebrow">Une cave pensée pour la mer</span><h2>Choisir un vin <em>face à l'Atlantique</em></h2></div>
    <div class="reveal">
      <p>Notre carte fait la part belle aux <strong>blancs secs et minéraux</strong> qui accompagnent la pêche du jour, aux <strong>rosés pâles</strong> de Provence pour l'apéritif, et à quelques rouges souples qui se boivent légèrement frais, comme il se doit sous les tropiques.</p>
      <p>Les vins sont conservés à température dans notre cave et servis au verre ou à la bouteille. Le personnel de salle vous conseille l'accord avec votre plat.</p>
      <p class="tbc">Vins et prix d'exemple, à confirmer par le restaurant.</p>
    </div>
  </div>
</section>

<section class="light paper" style="padding-top:40px">
  <div class="wrap menu-layout" data-preview>
    {nav}
    <div>{cats}<p class="menu-note reveal">L'abus d'alcool est dangereux pour la santé, à consommer avec modération. Droit de bouchon pour une bouteille apportée : sur demande.</p></div>
    {prev}
  </div>
</section>
''' + band('bg-pain-vin-rouge.jpg', 'Pain maison et verre de vin rouge sur la table', '<div class="intro reveal"><span class="eyebrow">Le conseil de la salle</span><p class="big">« Un blanc bien frais, le poisson du jour, et le soleil qui descend. »</p></div>') + f'''
<section class="light sable">
  <div class="wrap">
    <div class="sec-head reveal"><div><span class="eyebrow">Accords</span><h2>Quel vin <em>avec quel plat ?</em></h2></div><p>Quatre repères simples pour choisir sans hésiter.</p></div>
    <div class="features">{acc}</div>
  </div>
</section>
''' + cta_band("Une bouteille, <em>une table au couchant</em>", "Réservez votre table en un message WhatsApp.", second=('carte.html', 'Voir la carte'))
    render(p, body)

# ═════════════════════════════ ÉVÉNEMENTS ═════════════════════════════
def page_evenements():
    p = dict(slug='evenements', crumb='Événements', title="Privatisation et événements en bord de mer · Le Cabanon Dakar",
             desc="Privatisez Le Cabanon aux Almadies pour un mariage, un anniversaire ou un événement d'entreprise : terrasse face à l'océan, menu sur mesure, devis rapide.",
             og='le-cabanon-dakar-30-table-evenement-reception.jpg', preload=['images/bg-evenement-jardin.jpg'])
    msg = "Bonjour Le Cabanon, je souhaite organiser un événement. Date : … Nombre d'invités : … Type d'événement : …"
    F = [('le-cabanon-dakar-evenement-table-fleurs-jardin.jpg', 'Table de mariage fleurie dans le jardin', "Jusqu'à 120 invités", 'Mariages & cérémonies', "Cérémonie dans le jardin, cocktail face à la mer, dîner sous les guirlandes. Nous composons le menu et la décoration avec vous.", ['Cocktail, dîner assis ou buffet', 'Décoration florale sur mesure', 'Piste de danse et DJ sur demande']),
         ('le-cabanon-dakar-30-table-evenement-reception.jpg', 'Table dressée pour un dîner privé', '10 à 40 invités', 'Anniversaires & dîners privés', "Une partie de la terrasse ou la salle rien que pour vous, un menu dégustation et un gâteau maison.", ['Menu dégustation en 4 ou 5 services', 'Gâteau et mignardises maison', 'Accord mets et vins']),
         ('le-cabanon-dakar-evenement-table-terrasse.jpg', 'Grande table dressée sur la terrasse couverte', '20 à 120 invités', "Entreprises & fins d'année", "Déjeuners d'équipe, séminaires, repas de fin d'année et lancements de produit, avec facture et devis en 48 h.", ['Formules déjeuner ou dîner', 'Écran et sonorisation sur demande', 'Facturation entreprise']),
         ('le-cabanon-dakar-28-chef-buffet-terrasse.jpg', 'Le chef devant son buffet en terrasse', "Jusqu'à 150 invités", 'Cocktails dînatoires & buffets', "Pièces salées et sucrées, buffet de la mer, stations de cuisine en direct animées par le chef.", ['Buffet de la mer et du Sénégal', 'Bar à rhums arrangés', 'Animation culinaire en direct'])]
    formats = ''.join(f'<article class="format reveal"><div class="img"><img src="images/{i}" alt="{a}" loading="lazy"></div><div class="txt"><span class="cap">{c}</span><h3>{t}</h3><p>{d}</p><ul>{"".join(f"<li>{x}</li>" for x in l)}</ul></div></article>' for i, a, c, t, d, l in F)
    body = page_hero('bg-evenement-jardin.jpg', 'Table de réception fleurie dans le jardin du Cabanon', 'Événements',
        'Privatisation et événements <em>en bord de mer</em>', "Mariages, anniversaires, dîners d'entreprise et fins d'année : la terrasse, la salle ou tout le Cabanon, avec un menu sur mesure et une équipe dédiée.",
        eyebrow='Privatiser le Cabanon', ctas=btn_wa('Demander un devis', msg)) + f'''
<section class="light paper">
  <div class="wrap">
    <div class="intro-cols" style="margin-bottom:clamp(50px,7vw,90px)">
      <div class="reveal"><span class="eyebrow">Les lieux</span><h2>Trois espaces, <em>un seul horizon</em></h2></div>
      <div class="reveal">
        <p>Le Cabanon se privatise en partie ou en totalité. <strong>La terrasse</strong> face à l'océan accueille les cocktails et les dîners au coucher du soleil, <strong>le jardin</strong> se prête aux cérémonies, et <strong>la salle</strong> ouverte reçoit les dîners plus intimes, à l'abri du vent.</p>
        <p>Un interlocuteur unique suit votre projet, de la première visite au dernier invité : menu, boissons, décoration, musique et horaires.</p>
      </div>
    </div>
    <div class="features">
      <div class="reveal"><span class="num">150</span><h3>En cocktail</h3><p>Tout le Cabanon privatisé, terrasse et jardin. {TBC}</p></div>
      <div class="reveal"><span class="num">90</span><h3>Assis en terrasse</h3><p>Grandes tables ou tables rondes face à la mer. {TBC}</p></div>
      <div class="reveal"><span class="num">40</span><h3>En salle</h3><p>Pour les dîners privés et les réunions. {TBC}</p></div>
      <div class="reveal"><span class="num">48 h</span><h3>Pour un devis</h3><p>Proposition de menu et budget détaillé.</p></div>
    </div>
  </div>
</section>

<section class="light sable">
  <div class="wrap">
    <div class="sec-head reveal"><div><span class="eyebrow">Les formules</span><h2>À chaque occasion, <em>son format</em></h2></div><p>Chaque événement est construit sur mesure ; ces formules servent de point de départ.</p></div>
    <div class="formats">{formats}</div>
  </div>
</section>
''' + band('bg-mignardises.jpg', 'Mignardises et petits gâteaux faits maison', '<div class="intro reveal"><span class="eyebrow">Fait maison</span><p class="big">« Du premier verre au dernier dessert, une équipe s\'occupe de tout. »</p></div>') + f'''
<section class="dark">
  <div class="wrap intro-cols">
    <div class="reveal"><span class="eyebrow">Comment ça se passe</span><h2>Quatre étapes, <em>aucun souci</em></h2><p class="muted" style="margin-top:20px;max-width:440px">Pour un mariage, comptez trois à six mois d'avance ; pour un dîner privé, une à deux semaines suffisent.</p></div>
    <ol class="deroule reveal">
      <li><span class="h">01</span><h3>Votre demande</h3><p>Un message WhatsApp avec la date, le nombre d'invités et le type d'événement.</p></li>
      <li><span class="h">02</span><h3>Visite et menu</h3><p>Nous vous recevons au Cabanon pour voir les lieux et goûter les propositions du chef.</p></li>
      <li><span class="h">03</span><h3>Devis et acompte</h3><p>Devis détaillé sous 48 h. Un acompte de 50 % confirme la date.</p></li>
      <li><span class="h">04</span><h3>Le jour J</h3><p>L'équipe installe, sert et range. Vous profitez de vos invités.</p></li>
    </ol>
  </div>
</section>

<section class="light">
  <div class="wrap">
    <div class="sec-head reveal"><div><span class="eyebrow">Galerie</span><h2>Ils ont fêté <em>au Cabanon</em></h2></div></div>
    {gallery([
      ('le-cabanon-dakar-evenement-table-fleurs-jardin.jpg', 'Table de mariage fleurie dans le jardin', 'Mariage · le jardin'),
      ('le-cabanon-dakar-mignardises-reception.jpg', 'Mignardises et choux pour une réception', 'Mignardises maison'),
      ('le-cabanon-dakar-04-terrasse-vue-mer-guirlandes.jpg', 'Terrasse et guirlandes lumineuses au-dessus de la mer', 'La terrasse le soir'),
      ('le-cabanon-dakar-28-chef-buffet-terrasse.jpg', 'Le chef devant son buffet en terrasse', 'Buffet du chef'),
      ('le-cabanon-dakar-evenement-table-terrasse.jpg', 'Grande table dressée sur la terrasse', "Dîner d'entreprise"),
      ('le-cabanon-dakar-brigade-terrasse.jpg', 'Deux cuisiniers du Cabanon en terrasse', 'La brigade'),
      ('le-cabanon-dakar-30-table-evenement-reception.jpg', 'Table dressée pour une réception privée', 'Dîner privé'),
      ('le-cabanon-dakar-trinquer-vin-blanc.jpg', 'Deux verres de vin blanc qui trinquent', 'Trinquer'),
      ('le-cabanon-dakar-transats-terrasse-ocean.jpg', "Transats sur la terrasse face à l'océan", 'Les transats'),
    ])}
  </div>
</section>
''' + cta_band("Parlons de <em>votre événement</em>", "Date, nombre d'invités, type d'événement : un message suffit pour recevoir une proposition.", msg, ('fetes.html', 'Fêtes de fin d\'année'))
    render(p, body)

# ═════════════════════════════ FÊTES ═════════════════════════════
def page_fetes():
    p = dict(slug='fetes', crumb='Fêtes', title="Réveillon face à l'océan · Nouvel An 2027 au Cabanon Dakar",
             desc="Réveillon du 31 décembre 2026 au Cabanon, Almadies : menu dégustation face à l'océan, 100 000 FCFA par adulte, acompte 50 %, places limitées. Réservez sur WhatsApp.",
             og='le-cabanon-dakar-04-terrasse-vue-mer-guirlandes.jpg', preload=['images/bg-guirlandes-mer.jpg'],
             schema=[{"@context": "https://schema.org", "@type": "Event", "name": "Réveillon face à l'océan · Le Cabanon Dakar",
                      "startDate": "2026-12-31T19:30:00+00:00", "endDate": "2027-01-01T02:00:00+00:00",
                      "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode", "eventStatus": "https://schema.org/EventScheduled",
                      "location": {"@type": "Place", "name": "Le Cabanon Dakar", "address": {"@type": "PostalAddress", "streetAddress": "Corniche des Almadies", "addressLocality": "Dakar", "addressCountry": "SN"}},
                      "image": SITE + "/images/le-cabanon-dakar-04-terrasse-vue-mer-guirlandes.jpg",
                      "description": "Menu dégustation du Réveillon, face à l'océan.",
                      "offers": {"@type": "Offer", "price": "100000", "priceCurrency": "XOF", "availability": "https://schema.org/LimitedAvailability", "url": SITE + "/fetes"},
                      "organizer": {"@type": "Organization", "name": "Le Cabanon Dakar", "url": SITE + "/"}}])
    msg = "Bonjour Le Cabanon, je souhaite réserver pour le Réveillon du 31 décembre. Nombre de personnes : …"
    fq = [("Comment réserver le Réveillon ?", "Par WhatsApp : indiquez le nombre d'adultes et d'enfants. Nous vous envoyons le lien de paiement de l'acompte ; la réservation est confirmée à réception."),
          ("Quel acompte faut-il verser ?", f"50 % du montant total, par Wave, Orange Money, carte ou virement. Le solde se règle le soir même. {TBC}"),
          ("Jusqu'à quand peut-on réserver ?", f"Jusqu'au 27 décembre 2026, dans la limite des places disponibles. {TBC}"),
          ("Les enfants sont-ils acceptés ?", f"Oui. Un menu enfant à 40 000 FCFA est proposé pour les moins de 12 ans. {TBC}"),
          ("Y a-t-il une option végétarienne ?", "Oui, précisez-le à la réservation : le chef prépare une version végétarienne du menu."),
          ("Peut-on annuler ?", f"L'acompte est remboursé pour toute annulation avant le 24 décembre. Après cette date, il reste acquis. {TBC}")]
    body = page_hero('bg-guirlandes-mer.jpg', 'Terrasse du Cabanon et guirlandes lumineuses au-dessus de la mer', 'Fêtes',
        'Réveillon <em>face à l\'océan</em>', "Le 31 décembre 2026, finissez l'année les pieds presque dans l'eau : le dernier coucher de soleil, un menu dégustation en six temps et minuit sous les guirlandes.",
        eyebrow='31 décembre 2026 · dès 19h30', ctas=btn_wa('Réserver mon Réveillon', msg), pos='center 30%') + f'''
<section class="proof" aria-label="Les informations du Réveillon">
  <div class="wrap">
    <div class="item"><div class="num">100 000</div><div class="lbl">FCFA par adulte, menu complet {TBC}</div></div>
    <div class="item"><div class="num">50 %</div><div class="lbl">d'acompte pour confirmer la réservation</div></div>
    <div class="item"><div class="num">27 déc.</div><div class="lbl">date limite de réservation {TBC}</div></div>
    <div class="item"><div class="num">120</div><div class="lbl">places seulement, terrasse et salle {TBC}</div></div>
  </div>
</section>

<section class="dark">
  <div class="wrap" style="text-align:center">
    <span class="eyebrow reveal" style="color:var(--laiton-clair)">Il reste</span>
    <div class="countdown reveal" id="countdown" aria-label="Compte à rebours jusqu'au Réveillon" style="justify-content:center;gap:clamp(24px,5vw,70px)">
      <div><b data-u="d">00</b><span>jours</span></div>
      <div><b data-u="h">00</b><span>heures</span></div>
      <div><b data-u="m">00</b><span>minutes</span></div>
    </div>
  </div>
  <div class="wrap">
    <div class="tasting reveal">
      <span class="eyebrow">Menu du Réveillon 2026</span>
      <h2>Six temps <em>pour finir l'année</em></h2>
      <div class="course"><small>Mise en bouche</small><h3>Huître de la Somone, granité au bissap</h3><p>Et le pain de campagne sorti du four.</p></div>
      <div class="course"><small>Entrée</small><h3>Tartare de thiof, caviar de citron vert</h3><p>Mangue de Casamance, huile de baobab.</p></div>
      <div class="course"><small>La mer</small><h3>Demi-langouste rôtie, beurre aux agrumes</h3><p>Risotto crémeux au gombo.</p></div>
      <div class="course"><small>La terre</small><h3>Filet de bœuf, jus au poivre de Selim</h3><p>Purée de patate douce, légumes glacés.</p></div>
      <div class="course"><small>Dessert</small><h3>Le pain perdu du Réveillon</h3><p>Brioche caramélisée, glace vanille Bourbon, éclats d'or.</p></div>
      <div class="course"><small>À minuit</small><h3>Mignardises et coupe de champagne</h3><p>Ou cocktail sans alcool, pour trinquer face à la mer.</p></div>
      <p class="total">100 000 FCFA <small>par adulte · menu enfant 40 000 FCFA · acompte 50 % {TBC}</small></p>
      <div style="margin-top:30px">{btn_wa('Réserver ma table', msg)}</div>
      <p class="tbc" style="color:var(--laiton-clair);margin-top:16px">Menu d'exemple, à confirmer par le chef.</p>
    </div>
  </div>
</section>
''' + band('coucher-soleil-2-palmiers-voile.jpg', 'Coucher de soleil entre les palmiers, voilier sur l\'Atlantique', '<div class="intro reveal"><span class="eyebrow">31 décembre · 18h40</span><p class="big">« Le dernier coucher de soleil de 2026, en entrée. »</p></div>', pos='center 35%') + f'''
<section class="light paper">
  <div class="wrap intro-cols">
    <div class="reveal"><span class="eyebrow">La soirée</span><h2>Du couchant <em>à minuit</em></h2><p style="margin-top:20px">Arrivez avant le coucher du soleil : la soirée commence par un verre en terrasse, face à l'océan.</p></div>
    <ol class="deroule reveal">
      <li><span class="h">18h40</span><h3>Le dernier coucher de soleil</h3><p>Accueil en terrasse et cocktail de bienvenue, avec ou sans alcool.</p></li>
      <li><span class="h">20h00</span><h3>Le dîner</h3><p>Menu dégustation en six temps, servi à table.</p></li>
      <li><span class="h">22h30</span><h3>La musique</h3><p>DJ en terrasse sous les guirlandes. {TBC}</p></li>
      <li><span class="h">00h00</span><h3>Minuit face à la mer</h3><p>Mignardises, coupe et vœux pour 2027.</p></li>
    </ol>
  </div>
</section>

<section class="light sable">
  <div class="wrap bref">
    <div class="reveal">
      <div class="sec-head" style="margin-bottom:30px"><div><span class="eyebrow">Fin d'année en entreprise</span><h2>Votre repas d'équipe <em>en décembre</em></h2></div></div>
      <p style="color:var(--texte-doux);margin-bottom:18px">Du 1er au 23 décembre, la terrasse et la salle accueillent les déjeuners et dîners de fin d'année des entreprises, de 10 à 120 personnes, avec un menu de fête et une facture entreprise.</p>
      <a class="btn btn-dark" href="evenements.html">Les formules entreprise</a>
      <figure style="margin-top:34px;aspect-ratio:4/3;overflow:hidden"><img src="images/le-cabanon-dakar-evenement-table-terrasse.jpg" alt="Grande table dressée sur la terrasse pour un repas d'entreprise" loading="lazy" style="width:100%;height:100%;object-fit:cover"></figure>
    </div>
    <div class="faq reveal">
      <div class="sec-head" style="margin-bottom:20px"><div><span class="eyebrow">Réveillon · questions fréquentes</span></div></div>
      {faq(fq)}
    </div>
  </div>
</section>
''' + cta_band("Plus que quelques places <em>pour le 31</em>", "Réservez votre Réveillon en un message WhatsApp ; l'acompte de 50 % confirme votre table.", msg, ('carte.html', 'Voir la carte'))
    p['schema'].append(faq_schema(fq))
    render(p, body)

# ═════════════════════════════ LE CABANON EN BREF ═════════════════════════════
def page_cabanon():
    p = dict(slug='le-cabanon', crumb='Le Cabanon en bref', title="Le Cabanon en bref · Restaurant gastronomique, Almadies, Dakar",
             desc="Tout savoir sur Le Cabanon Dakar : cuisine, chef, prix moyen, horaires, adresse sur la Corniche des Almadies, parking, réservation et questions fréquentes.",
             og='le-cabanon-dakar-01-terrasse-bougainvilliers-vue-ocean.jpg', preload=['images/bg-bougainvilliers.jpg'],
             schema=[RESTAURANT, faq_schema(FAQ)])
    body = page_hero('bg-bougainvilliers.jpg', "Terrasse fleurie de bougainvilliers face à l'océan", 'Le Cabanon en bref',
        'Le Cabanon <em>en bref</em>', "Un restaurant gastronomique en bord de mer, sur la pointe des Almadies, à l'extrémité ouest de Dakar. Voici l'essentiel à savoir avant de venir.",
        eyebrow='Corniche des Almadies · Dakar', ctas=btn_wa('Réserver une table'), pos='center 40%') + f'''
<section class="light paper">
  <div class="wrap bref">
    <div class="reveal">
      <div class="sec-head" style="margin-bottom:36px"><div><span class="eyebrow">La fiche</span><h2>L'essentiel, <em>en un coup d'œil</em></h2></div></div>
      <div class="fiche">
        <dl>
          <dt>Type</dt><dd>Restaurant gastronomique en bord de mer, bar et terrasse</dd>
          <dt>Cuisine</dt><dd>Créative, produits de la mer et du marché, grands plats du Sénégal</dd>
          <dt>Chef</dt><dd>Daniel Garibaldi {TBC}</dd>
          <dt>Spécialités</dt><dd>Poisson grillé au feu de bois, langouste, thiéboudienne, pain perdu, rhums arrangés maison</dd>
          <dt>Prix moyen</dt><dd>30 000 à 45 000 FCFA par personne, boissons comprises · formule du midi 15 000 FCFA {TBC}</dd>
          <dt>Horaires</dt><dd>Mardi au samedi, 12h – minuit · Dimanche, 12h – 20h · Fermé le lundi</dd>
          <dt>Adresse</dt><dd>Corniche des Almadies, Dakar, Sénégal · repère : pointe des Almadies {TBC} · <a href="{MAPS}">Itinéraire</a></dd>
          <dt>Parking</dt><dd>Parking devant le restaurant {TBC}</dd>
          <dt>Réservation</dt><dd><a href="{wa()}">WhatsApp</a> ou téléphone, <a href="{TEL}">+221 XX XXX XX XX</a></dd>
          <dt>Capacité</dt><dd>Environ 90 couverts en terrasse, 40 en salle {TBC}</dd>
          <dt>Langues</dt><dd>Français, anglais, wolof</dd>
          <dt>Paiement</dt><dd>Espèces, cartes, Wave, Orange Money {TBC}</dd>
          <dt>Familles</dt><dd>Menu enfant, espace de jeu {TBC}</dd>
        </dl>
      </div>
    </div>
    <div class="reveal">
      <div class="sec-head" style="margin-bottom:36px"><div><span class="eyebrow">L'histoire</span><h2>Une maison <em>au bout de Dakar</em></h2></div></div>
      <div class="intro-cols" style="grid-template-columns:1fr">
        <div>
          <p>Le Cabanon est né d'une idée simple : <strong>servir une grande cuisine au plus près de l'océan</strong>, sans cérémonie inutile. Sur la pointe des Almadies, là où le continent africain s'avance le plus loin dans l'Atlantique, la terrasse en bois regarde le soleil se coucher tous les soirs de l'année.</p>
          <p>Le décor s'est construit au fil des saisons : des <strong>bougainvilliers</strong> qui couvrent la terrasse, des palmiers, du bois brut, des œuvres d'artistes et des guirlandes qui s'allument à la nuit tombée.</p>
          <p>En cuisine, la brigade travaille <strong>la pêche des pirogues de Ngor</strong>, les légumes des Niayes et les fruits de Casamance. Les desserts et le pain sont faits sur place, et le pain perdu est devenu la signature de la maison.</p>
          <p>Au fil des années, le Cabanon a réuni plus de <strong>1 100 avis Google</strong> (4,2/5) et se classe premier des restaurants en bord de mer sur SénéGuide. Ses clients citent toujours les mêmes choses : la vue, le coucher de soleil, le service attentionné et le pain perdu.</p>
          <p class="tbc">Historique à compléter avec le restaurant (année d'ouverture, fondateurs).</p>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="triptych" aria-label="L'équipe et les lieux">
  <figure><img src="images/le-cabanon-dakar-brigade-en-cuisine.jpg" alt="Un cuisinier du Cabanon au travail en cuisine" loading="lazy"><figcaption>L'équipe <span>·</span> En cuisine</figcaption></figure>
  <figure><img src="images/le-cabanon-dakar-28-chef-buffet-terrasse.jpg" alt="Le chef du Cabanon devant ses plats en terrasse" loading="lazy"><figcaption>Le chef <span>·</span> En terrasse</figcaption></figure>
  <figure><img src="images/le-cabanon-dakar-salle-ouverte-jardin.jpg" alt="Salle du Cabanon ouverte sur le jardin tropical" loading="lazy"><figcaption>La salle <span>·</span> Sur le jardin</figcaption></figure>
</section>

<section class="light sable">
  <div class="wrap">
    <div class="sec-head reveal"><div><span class="eyebrow">Les lieux</span><h2>Quatre façons <em>d'être au Cabanon</em></h2></div></div>
    <div class="features">
      <div class="reveal"><span class="num">01</span><h3>La terrasse</h3><p>Face à l'océan, sous les bougainvilliers. Les meilleures tables pour le coucher du soleil.</p></div>
      <div class="reveal"><span class="num">02</span><h3>La salle</h3><p>Ouverte sur le jardin, à l'abri du vent, pour les dîners plus calmes.</p></div>
      <div class="reveal"><span class="num">03</span><h3>Le bar</h3><p>Le comptoir des rhums arrangés, pour un verre à l'heure dorée.</p></div>
      <div class="reveal"><span class="num">04</span><h3>Les transats</h3><p>Pour prolonger le déjeuner face à la mer, un café à la main.</p></div>
    </div>
  </div>
</section>

<section class="light paper avis">
  <div class="wrap reveal">
    <div class="stars">★★★★★</div>
    <span class="eyebrow" style="display:block;margin-top:16px;color:var(--texte-doux)">4,2/5 · 1 143 avis Google · 1er sur 30, SénéGuide</span>
    <blockquote>Ce que nos clients retiennent : la vue, le coucher de soleil, et le pain perdu.</blockquote>
    <div class="themes"><span>Vue sur l'océan</span><span>Couchers de soleil</span><span>Service attentionné</span><span>Décor singulier</span><span>Pain perdu</span><span>Rhums arrangés</span></div>
  </div>
</section>

<div class="horizon-rule"></div>

<section class="light" id="faq">
  <div class="wrap bref">
    <div class="reveal">
      <div class="sec-head"><div><span class="eyebrow">Questions fréquentes</span><h2>Avant <em>de venir</em></h2></div></div>
      <p style="color:var(--texte-doux);max-width:440px">Les réponses aux questions qu'on nous pose le plus souvent. Pour le reste, un message WhatsApp suffit.</p>
      <figure style="margin-top:34px;aspect-ratio:4/5;overflow:hidden;max-width:440px"><img src="images/le-cabanon-dakar-transats-terrasse-ocean.jpg" alt="Transats sur la terrasse du Cabanon, vue sur l'océan" loading="lazy" style="width:100%;height:100%;object-fit:cover"></figure>
    </div>
    <div class="faq reveal">{faq(FAQ)}</div>
  </div>
</section>
''' + cta_band("Venez voir <em>le soleil se coucher</em>", "Réservez votre table en un message, nous vous répondons dans l'heure pendant le service.", second=('reserver.html', 'Toutes les façons de réserver'))
    render(p, body)

# ═════════════════════════════ RÉSERVER ═════════════════════════════
def page_reserver():
    p = dict(slug='reserver', crumb='Réserver', title="Réserver une table · Le Cabanon Dakar, Almadies",
             desc="Réservez votre table au Cabanon Dakar en ligne, par WhatsApp ou par téléphone. Horaires, accès sur la Corniche des Almadies et heure du coucher de soleil du jour.",
             og='coucher-soleil-1-palmiers-terrasse.jpg', preload=['images/coucher-soleil-1-palmiers-terrasse.jpg'], schema=[RESTAURANT])
    pers = ''.join(f'<option{" selected" if i == 2 else ""}>{i}</option>' for i in range(1, 11))
    body = page_hero('coucher-soleil-1-palmiers-terrasse.jpg', 'Coucher de soleil entre les palmiers depuis la terrasse du Cabanon', 'Réserver',
        'Réserver <em>une table</em>', "Choisissez votre jour et votre créneau en ligne, confirmé en quelques secondes. Vous préférez écrire ? WhatsApp reste à votre disposition.",
        eyebrow='Déjeuner, heure dorée, dîner', pos='center 30%') + f'''
<section class="light paper">
  <div class="wrap resa">
    <form class="form reveal" id="resaForm" data-api="{ORK}" novalidate>
      <h2>Votre <em style="color:var(--bougainvillier)">réservation</em></h2>
      <label>Date<input type="date" name="date" required></label>
      <label>Personnes<select name="pers">{pers}<option value="group">Plus de 10</option></select></label>
      <div class="full slots" id="slots" aria-live="polite"><p class="slots-msg">Chargement des créneaux…</p></div>
      <div class="full step-details" hidden>
        <p class="pick" id="pickSummary"></p>
        <div class="grid2">
          <label>Nom<input name="nom" autocomplete="name" placeholder="Votre nom" minlength="2"></label>
          <label>Numéro WhatsApp<input name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="77 123 45 67"></label>
          <label>Où ?<select name="zone"><option value="">Peu importe</option><option>En terrasse face à la mer</option><option>En salle</option><option>Au bar</option></select></label>
          <label>Occasion<select name="occasion"><option value="">Aucune en particulier</option><option>Dîner en amoureux</option><option>Anniversaire</option><option>Demande en mariage</option><option>Repas d'affaires</option></select></label>
          <label class="full">Message<textarea name="message" rows="3" placeholder="Allergies, chaise haute, surprise…"></textarea></label>
        </div>
        <button class="btn btn-primary" type="submit" data-act="details">Réserver ma table</button>
      </div>
      <div class="full step-code" hidden>
        <p class="pick">Nous venons de vous envoyer un code sur WhatsApp. Saisissez-le pour confirmer.</p>
        <label>Code reçu<input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="1234"></label>
        <div class="code-btns"><button class="btn btn-primary" type="submit" data-act="code">Confirmer</button><button class="linklike" type="button" data-resend>Renvoyer le code</button></div>
      </div>
      <div class="full step-done" hidden>
        <p class="done-title">C'est noté, à bientôt au Cabanon.</p>
        <p class="pick" id="doneSummary"></p>
        <a class="btn btn-dark" id="doneLink" href="#" target="_blank" rel="noopener">Voir ma réservation</a>
      </div>
      <p class="full form-err" role="alert" hidden></p>
      <p class="hint">Les créneaux affichés sont ceux encore libres. Un code WhatsApp confirme votre numéro. Au-delà de 10 personnes, voyez la page <a href="evenements.html">Événements</a>.</p>
    </form>
    <div class="reveal">
      <div class="contact-list">
        <a class="contact" href="{wa()}">{I_WA}<div><b>WhatsApp</b><span>Le plus rapide · +221 XX XXX XX XX</span></div></a>
        <a class="contact" href="{TEL}">{I_TEL}<div><b>Appeler</b><span>Pendant les heures d'ouverture</span></div></a>
        <a class="contact" href="{MAPS}">{I_PIN}<div><b>Itinéraire</b><span>Corniche des Almadies, Dakar</span></div></a>
        <a class="contact" href="mailto:contact@lecabanondakar.org">{I_MAIL}<div><b>E-mail</b><span>Pour les groupes et les devis {TBC}</span></div></a>
      </div>
      <div class="sun-note"><span class="dot"></span><span data-sunset>Coucher du soleil à Dakar : —</span></div>
      <div class="fiche" style="margin-top:14px">
        <dl>
          <dt>Mar – sam</dt><dd>12h – minuit</dd>
          <dt>Dimanche</dt><dd>12h – 20h</dd>
          <dt>Lundi</dt><dd>Fermé</dd>
        </dl>
      </div>
    </div>
  </div>
</section>

<section class="light sable">
  <div class="wrap">
    <div class="sec-head reveal"><div><span class="eyebrow">Bon à savoir</span><h2>Avant <em>de venir</em></h2></div></div>
    <div class="features">
      <div class="reveal"><span class="num">45′</span><h3>Pour le couchant</h3><p>Réservez 45 minutes avant le coucher du soleil pour en profiter de l'apéritif au dessert.</p></div>
      <div class="reveal"><span class="num">15′</span><h3>De tolérance</h3><p>Au-delà de 15 minutes de retard, prévenez-nous : la table peut être redonnée. {TBC}</p></div>
      <div class="reveal"><span class="num">10+</span><h3>Groupes</h3><p>Au-delà de 10 personnes, nous préparons un menu de groupe. <a href="evenements.html">Événements →</a></p></div>
      <div class="reveal"><span class="num">31.12</span><h3>Réveillon</h3><p>Réservation avec acompte de 50 %. <a href="fetes.html">Le menu →</a></p></div>
    </div>
  </div>
</section>

<section class="light paper" style="padding-top:clamp(60px,8vw,110px)">
  <div class="wrap bref">
    <div class="reveal">
      <div class="sec-head"><div><span class="eyebrow">Venir au Cabanon</span><h2>Sur la pointe <em>des Almadies</em></h2></div></div>
      <p style="color:var(--texte-doux);margin-bottom:16px">Le Cabanon se trouve sur la Corniche des Almadies, à l'extrémité ouest de Dakar, à environ 20 minutes du Plateau et 10 minutes de Ngor et de Ouakam, hors heures de pointe.</p>
      <p style="color:var(--texte-doux);margin-bottom:16px">Repère : <strong>pointe des Almadies</strong>, côté océan {TBC}. Parking devant le restaurant {TBC}. Taxis et VTC déposent à l'entrée.</p>
      <a class="btn btn-dark" href="{MAPS}">Ouvrir dans Google Maps</a>
    </div>
    <div class="map reveal"><iframe title="Le Cabanon Dakar sur Google Maps" src="https://maps.google.com/maps?q=Le%20Cabanon%20Dakar%20Almadies&z=14&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
  </div>
</section>
'''
    render(p, body)

if __name__ == '__main__':
    with open(os.path.join(ROOT, 'assets', 'site.css'), 'w') as f:
        f.write(open(os.path.join(ROOT, 'assets', 'base.css')).read() + '\n' + open(os.path.join(ROOT, 'assets', 'pages.css')).read())
    for fn in (page_index, page_carte, page_bar, page_vins, page_evenements, page_fetes, page_cabanon, page_reserver):
        fn()
    import sys; sys.path.insert(0, os.path.join(SRC, 'i18n'))
    import make_en; make_en.build(ROOT, SITE, EN_SLUG, keep=ORK_STRINGS)
