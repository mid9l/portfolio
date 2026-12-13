"""Rebuild site/works.js from the JSON that tools/figma-read.js returns.

Usage:
    python tools/sync_from_figma.py figma.json [--new-images dir]
    python tools/sync_from_figma.py cases.json --cases      (already in site format)

figma.json is the list of cases read from the "Site · Cases" page. Each gallery row
in Figma becomes one row on the case page: one image = full width, several images =
side by side at equal height, a "video/<url>" frame = an embedded video, a "series"
frame = an ad series ({series, client, kind, desc, items}) shown as a card that opens a sheet.
Images whose layer name matches a file in site/assets/work/ are used as is. Any other
image (pasted into Figma) must first be exported into --new-images as
<figma node id with ':' replaced by '-'>.png; it is converted to WebP and named
<case-slug>-<n>.webp, and the script prints the new layer names to write back to Figma.
"""
import json
import os
import re
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, 'site')
WORK = os.path.join(SITE, 'assets', 'work')
CATS = {'branding', 'social', 'ads', 'posters', 'merch', 'photobook'}
# Filter names as they read on the homepage ("Book" is the photobook filter).
ALIASES = {'book': 'photobook'}

HEADER = """// Cases shown as rows in "Selected work" and as case pages (case.html?p=<slug>).
// cats drive the filters: branding | social | ads | posters | merch | photobook.
// items are the rows of the case page, top to bottom:
//   "name"            one image, full width (file assets/work/name.webp)
//   ["a", "b", ...]   images side by side at equal height
//   { video: url }    an embedded video
//   { series: title, client, kind, desc, items: [...] }
//                     an ad series: a card on the case page that opens its own rows in a sheet
// Generated from the "Site · Cases" page in Figma by tools/sync_from_figma.py — edit in Figma, then sync.
"""

FOOTER = """
window.CASES.forEach(c => {
  // URL slug for the case page, and a flat image list for previews and the viewer.
  c.slug = c.title.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const flat = items => items.flatMap(it => typeof it === 'string' ? [it] : Array.isArray(it) ? it : it && it.series ? flat(it.items) : []);
  c.imgs = flat(c.items);
});
"""


def slug(title):
    return re.sub(r'[^a-z0-9]+', '-', title.lower().replace('&', 'and')).strip('-')


def to_webp(src, dst, maxw=2000):
    im = Image.open(src).convert('RGB')
    if im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    im.save(dst, "WEBP", quality=82, method=6)


def image_names(items):
    for it in items:
        if isinstance(it, str):
            yield it
        elif isinstance(it, list):
            yield from it
        elif isinstance(it, dict) and 'series' in it:
            yield from image_names(it['items'])


def write_works(cases):
    used = {n for c in cases for n in image_names(c['items'])}
    html = open(os.path.join(SITE, 'index.html'), encoding='utf-8').read()
    used |= set(re.findall(r'assets/work/([a-z0-9-]+)\.webp', html))  # hero images
    missing = sorted(n for n in used if not os.path.exists(os.path.join(WORK, n + '.webp')))
    if missing:
        sys.exit('missing image files: ' + ', '.join(missing))
    sizes = {k: list(Image.open(os.path.join(WORK, k + '.webp')).size) for k in sorted(used)}
    body = 'window.CASES = ' + json.dumps(cases, ensure_ascii=False, indent=2) + ';\n'
    js = HEADER + body + FOOTER + '\n// Pixel sizes of every image, so rows reserve space before loading.\nwindow.IMG_SIZES = ' + json.dumps(sizes, separators=(',', ':')) + ';\n'
    open(os.path.join(SITE, 'works.js'), 'w', encoding='utf-8').write(js)
    unused = sorted(f[:-5] for f in os.listdir(WORK) if f.endswith('.webp') and f[:-5] not in used)
    print(f'works.js written: {len(cases)} cases, {len(used)} images in use')
    import build_pages  # case pages, /uk/ pages, sitemap
    build_pages.build()
    if unused:
        print('not used on the site (safe to delete):', ', '.join(unused))


def from_figma(data, new_dir):
    existing = {f[:-5] for f in os.listdir(WORK) if f.endswith('.webp')}
    renames, missing, cases = [], [], []
    for c in data:
        if not c['title']:
            print(f"WARN frame {c['frame']}: empty title, skipped")
            continue
        c['cats'] = [ALIASES.get(x, x) for x in c['cats']]
        bad = [x for x in c['cats'] if x not in CATS]
        if bad:
            print(f"WARN {c['title']}: unknown filters {bad} (use {', '.join(sorted(CATS))})")
        counter = [1]

        def convert(rows, look=None):
            items = []
            for row in rows:
                if row['type'] == 'video':
                    items.append({'video': row['url']})
                    continue
                if row['type'] == 'series':
                    # No title typed in Figma: the client name stands in.
                    entry = {'series': row['title'].rstrip(' :') or row.get('client') or 'Untitled series'}
                    for key in ('client', 'kind', 'year', 'desc'):
                        if row.get(key):
                            entry[key] = row[key]
                    ua = {k: v for k, v in (('series', row.get('ua', {}).get('title')), ('desc', row.get('ua', {}).get('desc')), ('kind', row.get('ua', {}).get('kind'))) if v}
                    if ua:
                        entry['ua'] = ua
                    look = {}
                    entry['items'] = convert(row['rows'], look)
                    if look:
                        entry['look'] = look  # creative -> [share of the column width, outlined]
                    items.append(entry)
                    continue
                if row['type'] == 'shot' and row['name'].startswith('decor'):
                    continue  # helper placeholders on the Figma page, not content
                if row['type'] == 'shot':
                    # A composed frame from Figma: always re-exported, named after its node id.
                    name = f"{slug(c['title'])}-{row['id'].replace(':', '-')}"
                    src = os.path.join(new_dir, row['id'].replace(':', '-') + '.png') if new_dir else None
                    if src and os.path.exists(src):
                        to_webp(src, os.path.join(WORK, name + '.webp'))
                        existing.add(name)
                        items.append(name)
                    elif name in existing:
                        items.append(name)
                    if look is not None and name in existing and (row.get('w', 1) < .99 or row.get('outline')):
                        look[name] = [min(1, row.get('w', 1)), 1 if row.get('outline') else 0]
                    else:
                        missing.append((c['title'], row['id'], row['name']))
                    continue
                names = []
                for img in row['imgs']:
                    if img['name'] in existing:
                        names.append(img['name'])
                        continue
                    src = os.path.join(new_dir, img['id'].replace(':', '-') + '.png') if new_dir else None
                    if src and os.path.exists(src):
                        while f"{slug(c['title'])}-{counter[0]}" in existing:
                            counter[0] += 1
                        new = f"{slug(c['title'])}-{counter[0]}"
                        to_webp(src, os.path.join(WORK, new + '.webp'))
                        existing.add(new)
                        names.append(new)
                        renames.append((img['id'], new))
                    else:
                        missing.append((c['title'], img['id'], img['name']))
                if names:
                    items.append(names[0] if len(names) == 1 else names)
                    if look is not None and (row.get('w', 1) < .99 or row.get('outline')):
                        look[names[0]] = [min(1, row.get('w', 1)), 1 if row.get('outline') else 0]
            return items

        items = convert(c['rows'])
        entry = {'title': c['title'], 'cats': [x for x in c['cats'] if x in CATS] or ['branding'],
                 'year': c['year'], 'label': c['label'], 'desc': c['desc']}
        if c.get('behance'):
            entry['behance'] = c['behance']
        if c.get('soon'):
            entry['soon'] = True
        ua = {k: v for k, v in (c.get('ua') or {}).items() if v}
        if ua:
            entry['ua'] = ua  # Ukrainian title / label / desc
        entry['items'] = items
        cases.append(entry)
    if missing:
        print('NEW IMAGES TO EXPORT (node id, layer name):')
        for t, i, nm in missing:
            print(f'  {t}: {i} "{nm}"')
        sys.exit(2)
    write_works(cases)
    if renames:
        print('RENAME IN FIGMA:', json.dumps(renames))


if __name__ == '__main__':
    data = json.load(open(sys.argv[1], encoding='utf-8'))
    if '--cases' in sys.argv:
        write_works(data)
    else:
        from_figma(data, sys.argv[sys.argv.index('--new-images') + 1] if '--new-images' in sys.argv else None)
