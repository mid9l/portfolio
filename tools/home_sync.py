"""Homepage texts and pictures <-> the "Home" frame in Figma.

    python tools/home_sync.py --dump            print the current homepage fields as JSON
    python tools/home_sync.py home.json         write fields (a flat {key: value} JSON) into site/index.html
    python tools/home_sync.py --figma read.json [--new-images dir]
        read.json is what tools/figma-home-read.js returns. Pictures are matched by Figma
        image hash against tools/home_images.json; a replaced picture must be exported into
        --new-images as <node id with ':' → '-'>.png and becomes assets/work/home-<key>-<hash6>.webp.

Fields are the elements marked in index.html:
    data-edit="key"        text (line breaks from Figma become spaces unless the key is in KEEP_BREAKS)
    data-edit-img="key"    picture: value is a file name in assets/work (without .webp)
    data-edit-link="key"   social link: key = label, key.url = address ("" → "coming soon" toast)
plus "email", which replaces the address everywhere on the homepage and case pages.
The contact section (the footer) is copied into case.html after every run, so all pages share it.
"""
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, 'site')
INDEX = os.path.join(SITE, 'index.html')
WORK = os.path.join(SITE, 'assets', 'work')

TEXT = re.compile(r'(<(\w+)\b[^>]*\bdata-edit="([^"]+)"[^>]*>)(.*?)(</\2>)', re.S)
IMG = re.compile(r'<img\b[^>]*\bdata-edit-img="([^"]+)"[^>]*>')
LINK = re.compile(r'(<a\b[^>]*\bdata-edit-link="([^"]+)"[^>]*>)(.*?)(</a>)', re.S)
EMAIL = re.compile(r'[\w.+-]+@[\w-]+\.[\w.]+')


def to_text(h):
    return html.unescape(re.sub(r'<br\s*/?>', '\n', h)).strip()


# Only these fields keep the line breaks typed in Figma; elsewhere a break is just wrapping in the mockup.
KEEP_BREAKS = {'hero.note'}


def to_html(t, key=''):
    if key in KEEP_BREAKS:
        # Figma draws "\n" as a new line; a lone "\r" is just a space there.
        t = re.sub(r'[ \t]*\r?\n[ \t]*', '\n', re.sub(r'\r(?!\n)', ' ', t)).strip()
    else:
        t = re.sub(r'\s*[\r\n ]+\s*', ' ', t.strip())
    return html.escape(t, quote=False).replace('\n', '<br>')


def dump():
    s = open(INDEX, encoding='utf-8').read()
    out = {m.group(3): to_text(m.group(4)) for m in TEXT.finditer(s)}
    for m in IMG.finditer(s):
        out[m.group(1)] = re.search(r'src="assets/work/([^"]+)\.webp"', m.group(0)).group(1)
    for m in LINK.finditer(s):
        href = re.search(r'href="([^"]*)"', m.group(1)).group(1)
        out[m.group(2)] = to_text(m.group(3))
        out[m.group(2) + '.url'] = '' if href == '#' else href
    out['email'] = re.search(r'data-copy="([^"]+)"', s).group(1)
    return out


def apply(fields):
    s = open(INDEX, encoding='utf-8').read()
    old_email = re.search(r'data-copy="([^"]+)"', s).group(1)
    changed = []

    def text_repl(m):
        key = m.group(3)
        if key not in fields:
            return m.group(0)
        new = to_html(fields[key], key)
        if new == m.group(4).strip():
            return m.group(0)
        changed.append(key)
        open_tag = m.group(1)
        if key.endswith('.big'):
            # The counter animates to data-count; keep it in step with the visible number.
            num = re.match(r'(\d[\d\s.,]*?)\s*([^\d\s.,].*)?$', fields[key].strip())
            if num:
                open_tag = re.sub(r'\s*data-(count|suffix)="[^"]*"', '', open_tag)
                extra = f' data-count="{re.sub(r"\s", "", num.group(1)).replace(",", ".")}"' + (f' data-suffix="{html.escape(num.group(2))}"' if num.group(2) else '')
                open_tag = open_tag[:-1] + extra + '>'
        return open_tag + new + m.group(5)

    s = TEXT.sub(text_repl, s)

    def img_repl(m):
        key = m.group(1)
        name = fields.get(key)
        if not name or not os.path.exists(os.path.join(WORK, name + '.webp')):
            if name:
                print(f'WARN {key}: no file assets/work/{name}.webp, kept the old picture')
            return m.group(0)
        tag = re.sub(r'src="assets/work/[^"]+\.webp"', f'src="assets/work/{name}.webp"', m.group(0))
        if tag != m.group(0):
            changed.append(key)
        return tag

    s = IMG.sub(img_repl, s)

    def link_repl(m):
        key = m.group(2)
        if key not in fields:
            return m.group(0)
        url = fields.get(key + '.url', '').strip()
        label = to_html(fields[key])
        attrs = f'href="{html.escape(url)}" target="_blank" rel="noopener"' if url else 'href="#" data-soon'
        tag = f'<a data-edit-link="{key}" {attrs}>{label}</a>'
        if tag != m.group(0):
            changed.append(key)
        return tag

    s = LINK.sub(link_repl, s)

    new_email = fields.get('email', '').strip()
    if new_email and new_email != old_email and EMAIL.fullmatch(new_email):
        s = s.replace(old_email, new_email)
        case = os.path.join(SITE, 'case.html')
        c = open(case, encoding='utf-8').read()
        open(case, 'w', encoding='utf-8').write(c.replace(old_email, new_email))
        changed.append('email')

    open(INDEX, 'w', encoding='utf-8').write(s)
    mirror_footer(s)
    import build_pages  # the /uk/ homepage and the case pages follow the homepage
    build_pages.build()
    print('changed:', ', '.join(changed) if changed else 'nothing')


FOOTER = re.compile(r'<section class="contact" id="contact">.*?</section>', re.S)


def mirror_footer(index_html):
    """Case pages carry the same footer as the homepage: copy the contact section over."""
    case = os.path.join(SITE, 'case.html')
    c = open(case, encoding='utf-8').read()
    new = FOOTER.sub(lambda _: FOOTER.search(index_html).group(0), c, count=1)
    if new != c:
        open(case, 'w', encoding='utf-8').write(new)


def from_figma(read, new_dir):
    """Turn the Figma read into flat fields, resolving pictures through home_images.json."""
    from PIL import Image
    map_path = os.path.join(ROOT, 'tools', 'home_images.json')
    known = json.load(open(map_path, encoding='utf-8'))
    fields = {k: ('' if k.endswith('.url') and v.strip() in ('—', '-') else v) for k, v in read['texts'].items()}
    missing = []
    for key, img in read['images'].items():
        rec = known.get(key)
        if rec and rec['hash'] == img['hash']:
            fields[key] = rec['file']
            continue
        same = next((r for r in known.values() if r['hash'] == img['hash']), None)
        if same:  # an existing picture moved to another slot
            fields[key] = same['file']
            known[key] = dict(same)
            continue
        src = os.path.join(new_dir, img['id'].replace(':', '-') + '.png') if new_dir else None
        if not (src and os.path.exists(src)):
            missing.append((key, img['id']))
            continue
        name = f"home-{key.replace('.', '-')}-{img['hash'][:6]}"
        im = Image.open(src)
        im = im.convert('RGBA' if 'A' in im.getbands() else 'RGB')  # the cut-out photo keeps its transparency
        if im.width > 1000:
            im = im.resize((1000, round(im.height * 1000 / im.width)), Image.LANCZOS)
        im.save(os.path.join(WORK, name + '.webp'), 'WEBP', quality=82, method=6)
        fields[key] = name
        known[key] = {'hash': img['hash'], 'file': name}
    if missing:
        print('NEW PICTURES TO EXPORT (key, node id):')
        for k, i in missing:
            print(f'  {k}: {i}')
        sys.exit(2)
    json.dump(known, open(map_path, 'w', encoding='utf-8'), indent=1)
    return fields


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')  # Windows consoles default to a legacy code page
    if sys.argv[1:] == ['--dump']:
        print(json.dumps(dump(), ensure_ascii=False, indent=1))
    elif sys.argv[1] == '--figma':
        new_dir = sys.argv[sys.argv.index('--new-images') + 1] if '--new-images' in sys.argv else None
        apply(from_figma(json.load(open(sys.argv[2], encoding='utf-8')), new_dir))
    else:
        apply(json.load(open(sys.argv[1], encoding='utf-8')))
