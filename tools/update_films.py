"""Adds Lorenzo's new YouTube films to src/films.json (newest first) and saves their covers.
Heats, live days and Shorts are left out. Titles can be edited by hand in the JSON: existing entries are never touched."""
import html, io, json, pathlib, re, urllib.request
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent
FEED = 'https://www.youtube.com/feeds/videos.xml?playlist_id=UULF9Ub4RZSYZ3b4_pTrdYtK3A'
SKIP = re.compile(r'\b(round|heat|semi|day \d|video entry|live)\b', re.I)
NAMES = re.compile(r'^(starring )?(lorenzo|leonardo|leo|casati|brothers|and|&|/|\\|,|\s)+$', re.I)
PROPER = {w.lower(): w for w in 'Red Bull King Air GKA Cape Town Africa Cold Hawaii Megaloop Lorenzo Leonardo Casati Capital.com Harlem Tarifa Tenerife Mauritius Brazil Dakhla Atlantic I'.split()}

def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read()

def tidy(t):
    parts = [p.strip(' -.!|') for p in re.split(r'\s[-–—|]\s?|\s?[-–—|]\s', html.unescape(t))]
    parts = [re.sub(r'\s+', ' ', p) for p in parts if p and not NAMES.match(p) and not re.search(r'W\.?O\.?L|v ?log', p, re.I)]
    t = parts[0] if parts else html.unescape(t)
    if sum(c.isupper() for c in t) > sum(c.islower() for c in t):
        t = ' '.join(PROPER.get(w.lower(), w.lower()) for w in t.split())
    return t[:1].upper() + t[1:]

def main():
    f = R / 'src/films.json'
    films = json.loads(f.read_text()) if f.exists() else []
    known = {x['id'] for x in films}
    new = []
    for e in re.findall(r'(?s)<entry>.*?</entry>', get(FEED).decode()):
        i, d, t = (re.search(p, e)[1] for p in (r'<yt:videoId>(.*?)<', r'<published>(.{10})', r'<title>(.*?)</title>'))
        if i in known or SKIP.search(t): continue
        for q in ('maxresdefault', 'hqdefault'):
            try: im = Image.open(io.BytesIO(get(f'https://i.ytimg.com/vi/{i}/{q}.jpg'))).convert('RGB'); break
            except Exception: im = None
        if not im: continue
        if im.width / im.height < 1.7: h = round(im.width * 9 / 16); y = (im.height - h) // 2; im = im.crop((0, y, im.width, y + h))
        im.resize((1280, 720), Image.LANCZOS).save(R / f'assets/img/yt-{i}.webp', quality=80)
        new.append({'id': i, 'date': d, 'title': tidy(t)}); print('+', d, new[-1]['title'])
    f.write_text(json.dumps(sorted(films + new, key=lambda x: x['date'], reverse=True), ensure_ascii=False, indent=1) + '\n')

main()
