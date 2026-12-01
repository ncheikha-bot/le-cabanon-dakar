"""Shared tokenizer: finds translatable strings in a built FR page."""
import re, json, urllib.parse
TAG = re.compile(r'(<!--.*?-->|<script\b.*?</script>|<style\b.*?</style>|<[^>]+>)', re.S)
ATTR = re.compile(r'\b(alt|title|aria-label|content|placeholder|data-cap)="([^"]*)"')
WA = re.compile(r'(https://wa\.me/\d+\?text=)([^"\'&]+)')
SKIP = {'@type','@context','url','item','image','sameAs','hasMenu','dayOfWeek','opens','closes','telephone','priceRange','latitude','longitude','ratingValue','reviewCount','acceptsReservations','startDate','endDate','eventStatus','eventAttendanceMode','priceCurrency','availability','price','addressCountry'}
def norm(s): return re.sub(r'\s+', ' ', s).strip()
def wanted(s): return bool(re.search(r'[A-Za-zÀ-ÿ]{2,}', s))
def walk(html, fn):
    """fn(kind, text) -> translated text; returns the new html."""
    out = []
    for part in TAG.split(html):
        if not part: continue
        if part.startswith('<script') and 'ld+json' in part:
            a = part.index('>')+1; b = part.rindex('</script>')
            data = json.loads(part[a:b])
            def tr(o):
                if isinstance(o, dict): return {k: (v if k in SKIP else tr(v)) for k, v in o.items()}
                if isinstance(o, list): return [tr(x) for x in o]
                if isinstance(o, str) and wanted(o) and not o.startswith('http'): return fn('ld', o)
                return o
            new = json.dumps(tr(data), ensure_ascii=False, indent=1)
            out.append(part[:a] + '\n' + new + '\n' + part[b:]); continue
        if part.startswith('<'):
            if part.startswith(('<script', '<style', '<!--')): out.append(part); continue
            part = ATTR.sub(lambda m: f'{m.group(1)}="{fn("attr", m.group(2)) if wanted(m.group(2)) and m.group(1)!="content" or (m.group(1)=="content" and len(m.group(2))>12 and " " in m.group(2)) else m.group(2)}"', part)
            part = WA.sub(lambda m: m.group(1) + urllib.parse.quote(fn('wa', urllib.parse.unquote(m.group(2)))), part)
            out.append(part); continue
        if wanted(part):
            lead = re.match(r'\s*', part).group(0); trail = re.search(r'\s*$', part).group(0)
            out.append(lead + fn('text', norm(part)) + trail)
        else: out.append(part)
    return ''.join(out)
