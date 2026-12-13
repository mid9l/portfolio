"""Static, search-friendly pages built from site/works.js.

    python tools/build_pages.py

Writes, for every case, site/<slug>.html and its Ukrainian twin site/ua/<slug>.html (texts from the case's
"ua" fields and the UA dictionary in prefs.js), plus site/ua/index.html from the homepage. Each page: a copy of site/case.html with its own <title>, meta description,
canonical, Open Graph / Twitter preview, JSON-LD and the case texts already in the HTML (case.js still runs
the gallery). Also writes site/sitemap.xml, the 1200×630 preview images in site/assets/og/, and on the
homepage the case count and the width/height of every picture. sync_from_figma.py runs this after works.js.
Change BASE when the site moves to its own domain.
"""
import html
import json
import os
import re
import sys
from datetime import date

from PIL import Image

BASE = 'https://mid9l.github.io/portfolio/'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, 'site')
WORK = os.path.join(SITE, 'assets', 'work')
OG = os.path.join(SITE, 'assets', 'og')
NAME = 'Vladyslav Yevmenenko'
PAGE_BG = (246, 246, 243)


def slug(title):
    # Same rule as works.js (c.slug) and sync_from_figma.slug.
    return re.sub(r'[^a-z0-9]+', '-', title.lower().replace('&', 'and')).strip('-')


def cases():
    js = open(os.path.join(SITE, 'works.js'), encoding='utf-8').read()
    return json.loads(re.search(r'window\.CASES = (\[.*?\]);\n', js, re.S).group(1))


def flat(items):
    out = []
    for it in items:
        if isinstance(it, str):
            out.append(it)
        elif isinstance(it, list):
            out.extend(it)
        elif isinstance(it, dict) and 'items' in it:
            out.extend(flat(it['items']))
    return out


def clip(text, n=158):
    text = ' '.join(text.split())
    if len(text) <= n:
        return text
    cut = text[:n].rsplit(' ', 1)[0].rstrip(',;:—-')
    return cut + '…'


def og_image(src_name, out_name):
    """1200×630 preview: the case's first picture, covering the frame."""
    os.makedirs(OG, exist_ok=True)
    out = os.path.join(OG, out_name + '.jpg')
    im = Image.open(os.path.join(WORK, src_name + '.webp')).convert('RGB')
    W, H = 1200, 630
    k = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    left, top = (im.width - W) // 2, max(0, (im.height - H) // 3)
    im.crop((left, top, left + W, top + H)).save(out, 'JPEG', quality=84, optimize=True, progressive=True)
    return f'assets/og/{out_name}.jpg'


def head_tags(title, desc, url, image, alt, jsonld):
    e = lambda s: html.escape(s, quote=True)
    return (f'  <meta name="description" content="{e(desc)}">\n'
            f'  <link rel="canonical" href="{url}">\n'
            f'  <meta property="og:type" content="website">\n'
            f'  <meta property="og:site_name" content="{NAME} — Portfolio">\n'
            f'  <meta property="og:title" content="{e(title)}">\n'
            f'  <meta property="og:description" content="{e(desc)}">\n'
            f'  <meta property="og:url" content="{url}">\n'
            f'  <meta property="og:image" content="{BASE}{image}">\n'
            f'  <meta property="og:image:width" content="1200">\n  <meta property="og:image:height" content="630">\n'
            f'  <meta property="og:image:alt" content="{e(alt)}">\n'
            f'  <meta name="twitter:card" content="summary_large_image">\n'
            f'  <meta name="twitter:title" content="{e(title)}">\n'
            f'  <meta name="twitter:description" content="{e(desc)}">\n'
            f'  <meta name="twitter:image" content="{BASE}{image}">\n'
            f'  <link rel="icon" href="favicon.svg" type="image/svg+xml">\n  <link rel="icon" href="favicon.png" type="image/png" sizes="64x64">\n'
            f'  <script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>\n')


GENERATED = re.compile(r'  <!-- seo:start -->.*?  <!-- seo:end -->\n', re.S)


def put_head(page, tags):
    block = '  <!-- seo:start -->\n' + tags + '  <!-- seo:end -->\n'
    page = GENERATED.sub('', page)
    return page.replace('</head>', block + '</head>', 1)


def fill(page, el_id, text):
    return re.sub(rf'(<[^>]+id="{el_id}"[^>]*>)[^<]*(</)', lambda m: m.group(1) + html.escape(text, quote=False) + m.group(2), page, count=1)


UK = BASE + 'ua/'  # folder of the Ukrainian pages: /ua/ (the language code inside stays "uk")
NAME_UK = 'Владислав Євмененко'
HOME = {
    'en': ('Vladyslav Yevmenenko — Graphic Designer: Branding, Posters & Ads',
           'Graphic designer from Ukraine creating brand identities, posters, social media and Meta & Google ads that people click. See selected work and get in touch.'),
    'uk': ('Владислав Євмененко — графічний дизайнер: брендинг, постери та реклама',
           'Графічний дизайнер з України: айдентика, постери, дизайн для соцмереж і реклами в Meta та Google, на яку клікають. Дивіться вибрані роботи та пишіть.'),
}
# Site files that /ua/ pages reach one folder up.
RESOURCE = re.compile(r'((?:src|href)=")((?:assets/|style\.css|prefs\.js|header\.js|works\.js|main\.js|case\.js|footer\.js|favicon\.)[^"]*")')
I18N = re.compile(r'  <!-- i18n:start -->.*?  <!-- i18n:end -->\n', re.S)


def ua_dict():
    """The UA dictionary from site/prefs.js (keys are data-edit / data-i18n names)."""
    js = open(os.path.join(SITE, 'prefs.js'), encoding='utf-8').read()
    block = re.search(r'const UA = \{(.*?)\n  \};', js, re.S).group(1)
    return dict(re.findall(r"'([^']+)':\s*'([^']*)'", block))


def alternates(en, uk):
    return ('  <!-- i18n:start -->\n'
            f'  <link rel="alternate" hreflang="en" href="{en}">\n'
            f'  <link rel="alternate" hreflang="uk" href="{uk}">\n'
            f'  <link rel="alternate" hreflang="x-default" href="{en}">\n'
            '  <!-- i18n:end -->\n')


def put_alternates(page, en, uk):
    return I18N.sub('', page).replace('</head>', alternates(en, uk) + '</head>', 1)


def to_uk(page, UA):
    """English page -> its Ukrainian twin in /ua/: lang, paths one level up, every translatable text in Ukrainian."""
    page = page.replace('<html lang="en">', '<html lang="uk" data-root="../">', 1)
    page = RESOURCE.sub(r'\1../\2', page)
    page = page.replace('data-lang="uk" aria-pressed="false"', 'data-lang="uk" aria-pressed="true"').replace('data-lang="en" aria-pressed="true"', 'data-lang="en" aria-pressed="false"')

    def tr(m):
        key = m.group(3)
        if key not in UA or key.endswith('.big'):
            return m.group(0)
        return m.group(1) + html.escape(UA[key], quote=False) + m.group(4)
    return re.sub(r'(<(\w+)\b[^>]*\bdata-(?:edit|i18n)="([^"]+)"[^>]*>)(?:(?!<\2\b).)*?(</\2>)', tr, page, flags=re.S)


def set_meta(page, title, desc, url, lang):
    e = lambda t: html.escape(t, quote=True)
    page = re.sub(r'<title>[^<]*</title>', f'<title>{html.escape(title, quote=False)}</title>', page, count=1)
    page = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{e(desc)}">', page, count=1)
    page = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', page, count=1)
    for prop, val in (('og:title', title), ('og:description', desc), ('og:url', url)):
        page = re.sub(rf'<meta property="{prop}" content="[^"]*">', f'<meta property="{prop}" content="{e(val)}">', page, count=1)
    for name, val in (('twitter:title', title), ('twitter:description', desc)):
        page = re.sub(rf'<meta name="{name}" content="[^"]*">', f'<meta name="{name}" content="{e(val)}">', page, count=1)
    page = re.sub(r'\s*<meta property="og:locale" content="[^"]*">', '', page)
    page = page.replace('<meta property="og:type"', f'<meta property="og:locale" content="{"uk_UA" if lang == "uk" else "en_US"}">\n  <meta property="og:type"', 1)
    return page.replace('"inLanguage": "en"', f'"inLanguage": "{lang}"')


def build():
    cs = cases()
    UA = ua_dict()
    template = I18N.sub('', GENERATED.sub('', open(os.path.join(SITE, 'case.html'), encoding='utf-8').read()))
    home_og = 'assets/og/home.jpg'
    person = {'@id': BASE + '#person'}
    os.makedirs(os.path.join(SITE, 'ua'), exist_ok=True)
    for folder in (SITE, os.path.join(SITE, 'ua')):  # pages of renamed or removed cases
        for f in os.listdir(folder):
            fp = os.path.join(folder, f)
            if f.endswith('.html') and f not in ('index.html', 'case.html') and '<!-- seo:start -->' in open(fp, encoding='utf-8').read():
                os.remove(fp)
    urls = [(BASE, UK, 1.0)]
    for i, c in enumerate(cs):
        s, nxt = slug(c['title']), cs[(i + 1) % len(cs)]
        imgs = flat(c['items'])
        image = og_image(imgs[0], s) if imgs else home_og
        en_url, uk_url = f'{BASE}{s}.html', f'{UK}{s}.html'
        ua = c.get('ua', {})
        for lang in ('en', 'uk'):
            T = (lambda f: ua.get(f) or c[f]) if lang == 'uk' else (lambda f: c[f])
            url = uk_url if lang == 'uk' else en_url
            title = f"{T('title')} — {T('label')}, {NAME_UK}" if lang == 'uk' else f"{c['title']} — {c['label']} by {NAME}"
            desc = clip(T('desc'))
            ld = {'@context': 'https://schema.org', '@type': 'CreativeWork', 'name': T('title'), 'description': T('desc'),
                  'genre': T('label'), 'url': url, 'image': BASE + image, 'dateCreated': c.get('year', ''),
                  'creator': {'@type': 'Person', 'name': NAME, **person}, 'inLanguage': lang}
            if c.get('behance'):
                ld['sameAs'] = c['behance']
            p = put_head(template, head_tags(title, desc, url, image, f"{T('title')} — {T('label')}", ld))
            p = put_alternates(p, en_url, uk_url)
            p = re.sub(r'<title>[^<]*</title>', f'<title>{html.escape(title, quote=False)}</title>', p, count=1)
            p = p.replace('<body class="case-page">', f'<body class="case-page" data-slug="{s}">', 1)
            p = p.replace('href="index.html#contact"', 'href="#contact"')
            p = fill(p, 'caseYear', c.get('year', ''))
            p = fill(p, 'caseTitle', T('title'))
            p = fill(p, 'caseLabel', T('label'))
            p = fill(p, 'caseDesc', T('desc'))
            p = fill(p, 'caseNextTitle', (nxt.get('ua', {}).get('title') or nxt['title']) if lang == 'uk' else nxt['title'])
            p = p.replace('id="caseNext" href="#"', f'id="caseNext" href="{slug(nxt["title"])}.html"', 1)
            if lang == 'uk':
                p = to_uk(p, UA).replace('<meta property="og:type"', '<meta property="og:locale" content="uk_UA">\n  <meta property="og:type"', 1)
                open(os.path.join(SITE, 'ua', s + '.html'), 'w', encoding='utf-8').write(p)
            else:
                p = p.replace('<meta property="og:type"', '<meta property="og:locale" content="en_US">\n  <meta property="og:type"', 1)
                open(os.path.join(SITE, s + '.html'), 'w', encoding='utf-8').write(p)
        urls.append((en_url, uk_url, 0.8))

    # English homepage: case count, picture sizes, language alternates
    ip = os.path.join(SITE, 'index.html')
    idx = open(ip, encoding='utf-8').read()
    idx = re.sub(r'(<span id="count">)\d*(</span>)', rf'\g<1>{len(cs)}\2', idx, count=1)

    def sized(m):
        tag = m.group(0)
        name = re.search(r'src="assets/work/([^"]+)\.webp"', tag).group(1)
        path = os.path.join(WORK, name + '.webp')
        if not os.path.exists(path):
            return tag
        w, h = Image.open(path).size
        tag = re.sub(r'\s(width|height)="\d+"', '', tag)
        return tag.replace('<img ', f'<img width="{w}" height="{h}" ', 1)
    idx = re.sub(r'<img [^>]*src="assets/work/[^"]+\.webp"[^>]*>', sized, idx)
    idx = set_meta(put_alternates(idx, BASE, UK), *HOME['en'], BASE, 'en')
    open(ip, 'w', encoding='utf-8').write(idx)
    # its Ukrainian twin
    uk_idx = set_meta(to_uk(idx, UA), *HOME['uk'], UK, 'uk')
    open(os.path.join(SITE, 'ua', 'index.html'), 'w', encoding='utf-8').write(uk_idx)

    today = date.today().isoformat()
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for en, uk, pr in urls:
        alt = f'<xhtml:link rel="alternate" hreflang="en" href="{en}"/><xhtml:link rel="alternate" hreflang="uk" href="{uk}"/>'
        sm.append(f'  <url><loc>{en}</loc><lastmod>{today}</lastmod><priority>{pr}</priority>{alt}</url>')
        sm.append(f'  <url><loc>{uk}</loc><lastmod>{today}</lastmod><priority>{pr}</priority>{alt}</url>')
    sm.append('</urlset>')
    open(os.path.join(SITE, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(sm) + '\n')
    print(f'pages: {len(cs)} cases × EN/UA + 2 homepages, sitemap.xml with {len(urls) * 2} URLs')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    build()
