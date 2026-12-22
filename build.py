"""Builds the site: python3 build.py   ->  writes *.html in this folder.
Page content is in src/pages/*.html (first two lines: TITLE: / DESC:), films and results are below."""
import pathlib, re, html, json
R = pathlib.Path(__file__).parent
URL = 'https://www.lorenzocasati.com'
NAV = [('about','About'),('results','Results'),('gallery','Gallery'),('collabs','Collabs'),('coaching-1-to-1','Coaching'),
       ('https://blog.tribala.travel/en/kite-trips-with-lorenzo-casati/','Trips'),('contact','Contact'),('https://shop.lorenzocasati.com','Shop')]
SOCIAL = [('Instagram','https://www.instagram.com/lorenzo__casati/'),('YouTube','https://www.youtube.com/@lorenzocasati1/videos'),('TikTok','https://www.tiktok.com/@lorenzo__casati')]
FILMS = {'VgE3vcpgdP0':'Red Bull King of the Air 2025, the final','mFihMQNGUm4':'Dream. My journey to world champion','UB51b1y21rQ':'Red Bull Megaloop 2025, the final',
 'OE0M0ZPJ8y8':'The Trilogy. Winning the impossible','sovjf4QGInw':'Swell. The raw energy of the Atlantic','7ltncYzGcBc':"The world's first triple kiteloop, Tarifa",
 'ez8rjsNgCZc':'Winning Red Bull King of the Air 2022','LBXpUbtJnlQ':'Red Bull King of the Air 2024, the final','_PI1uWA_QGY':'Cold Hawaii 2024, King of the Air qualifier',
 'rWD2zOThYgo':'Wave riding in Mauritius','cCPFeYm4o0s':'The Next Level','eAZvTS7HiIY':'Unleash the Force. The road to King of the Air','nyNvP2V0Lt0':'Featured on Italian television'}
NEW = json.loads((R/'src/films.json').read_text())  # kept up to date by tools/update_films.py
FILMS |= {x['id']:x['title'] for x in NEW}
RESULTS = {'2026':['1st Red Bull King of the Air, Cape Town','2nd GKA Big Air Kite World Cup, Greece','3rd GKA Big Air world ranking'],
 '2025':['1st GKA Big Air World Champion','1st Red Bull King of the Air, Cape Town','1st Red Bull Megaloop, Noordwijk','1st Red Bull King of the Air Qualifier, Tarifa','2nd Lords of Tram, GKA Twintip World Cup'],
 '2024':['Award Rider of the Year, Qatar Airways GKA Awards','1st Red Bull King of the Air Qualifier, Cold Hawaii','1st Red Bull King of the Air Qualifier, Tarifa','2nd Red Bull King of the Air, Cape Town'],
 '2023':["Award Mystic Move of the Day, Red Bull King of the Air",'First Triple kiteloop, the first ever landed, Tarifa','2nd Red Bull King of the Air, Cape Town','2nd GKA Strapless Big Air world ranking','3rd GKA Twintip Big Air world ranking'],
 '2022':['1st Red Bull King of the Air, Cape Town','1st BAKL Big Air World Champion','1st Spanish Champion, Strapless','1st Spanish Champion, Wave','2nd Cold Hawaii Games','3rd GKA Strapless Big Air world ranking'],
 '2021':['1st Spanish Champion, Strapless','2nd Cold Hawaii Games']}
REDIRECTS = {'homepage-2':'/','home':'/','coaching':'/coaching-1-to-1','cart':'https://shop.lorenzocasati.com','video':'/gallery','conviertete-en-embajador':'https://shop.lorenzocasati.com/es/become-an-harlem-ambassador','diventa-ambassador-italia':'https://shop.lorenzocasati.com/it/become-an-harlem-ambassador',
 'demo-day-spain':'https://shop.lorenzocasati.com/es/demo','demo-day-canary':'https://shop.lorenzocasati.com/es/demo'}

def film(m):
    out=[]
    ids=m[1].split()
    if ids[0].startswith('latest'):  # latest:4 = the four newest films; latest = all of them, then the listed ones
        k=ids[0].partition(':')[2]; new=[x['id'] for x in NEW][:int(k) if k else None]
        ids=['*'+new[0]]+new[1:]+[i for i in ids[1:] if i not in new]
    for x in ids:
        big = x.startswith('*'); i = x.lstrip('*'); t = html.escape(FILMS[i])
        out.append(f'<article class="film{" big" if big else ""}"><button class="frame" data-yt="{i}" aria-label="Play: {t}"><img src="assets/img/yt-{i}.webp" alt="" loading="lazy" width="1280" height="720"><i>Play</i></button><h3>{t}</h3></article>')
    return '<div class="films">'+''.join(out)+'</div>'
def results(_):
    o='<div class="years">'
    for y,l in RESULTS.items():
        o+=f'<section class="year"><b>{y}</b><ul>'
        for r in l:
            p,t=r.split(' ',1); o+=f'<li{" class=win" if p in ("1st","First") else ""}><span>{p}</span>{t}</li>'
        o+='</ul></section>'
    return o+'</div>'
def pic(m):  # {{pic name|alt|extra attrs}}
    n,alt,*x=(m[1].split('|')+[''])
    small=(R/f'assets/img/{n}-s.webp').exists(); from_ = f' srcset="assets/img/{n}-s.webp 900w, assets/img/{n}.webp 2000w" sizes="{ "(max-width:900px) 100vw, 60vw" if "half" in x[0] else "100vw"}"' if small else ''
    lazy='' if 'eager' in x[0] else ' loading="lazy"'
    return f'<img src="assets/img/{n}.webp"{from_} alt="{html.escape(alt)}"{lazy}>'
def form(m):
    kind,subject,btn=m[1].split('|')
    extra='<label>Phone<input name="Phone" type="tel" required autocomplete="tel"></label><label>Where would you like to train?<input name="Location"></label>' if kind=='coaching' else '<label>Message<textarea name="Message" required></textarea></label>'
    return f'<form data-subject="{subject}"><label>Name<input name="Name" required autocomplete="name"></label><label>Email<input name="email" type="email" required autocomplete="email"></label>{extra}<input type="hidden" name="Newsletter" value="yes"><p class="check" style="display:block">By sending this form you also join the newsletter with news from Lorenzo and his shop. You can unsubscribe at any time.</p><input class="hp" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn">{btn}</button><p class="note" role="status"></p></form>'


def page(name,title,desc,body):
    for k,f in (('films',film),('results',results),('pic',pic),('form',form)): body=re.sub(r'\{\{'+k+r' ?(.*?)\}\}',f,body)
    li=lambda u,t: f'<a href="{u}"'+(' aria-current="page"' if u==name else '')+f'>{t}</a>'
    path='' if name=='index' else name
    ld='<script type="application/ld+json">{"@context":"https://schema.org","@type":"Person","name":"Lorenzo Casati","jobTitle":"Professional kitesurfer","birthDate":"2005-11-25","birthPlace":"Como, Italy","nationality":"Italian","url":"'+URL+'","image":"'+URL+'/assets/img/og.jpg","sameAs":["'+'","'.join(u for _,u in SOCIAL)+'"]}</script>' if name=='index' else ''
    base='<base href="/">' if name=='404' else ''
    (R/f'{name}.html').write_text(f'''<!doctype html>
<html lang="{'it' if name=='privacy' else 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">{base}
<title>{title}</title><meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{URL}/{path}"><meta property="og:title" content="{title}"><meta property="og:description" content="{html.escape(desc)}"><meta property="og:image" content="{URL}/assets/img/og.jpg"><meta property="og:url" content="{URL}/{path}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#3b5698"><link rel="icon" href="assets/logo/favicon.png"><link rel="apple-touch-icon" href="assets/logo/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin><script>if(!matchMedia('(prefers-reduced-motion:reduce)').matches)document.documentElement.classList.add('js')</script><link rel="stylesheet" href="assets/site.css">{ld}</head>
<body class="{'home' if name=='index' else ''}"><a class="skip" href="#main">Skip to content</a>
<header class="top"><a href="./"><img class="sig" src="assets/logo/signature-white.webp" alt="Lorenzo Casati, home" width="1800" height="462"></a><nav aria-label="Main"><button class="menu" aria-expanded="false">Menu</button><ul>{''.join(('<li class="buy">' if t=='Shop' else '<li>')+li(u,t)+'</li>' for u,t in NAV)}</ul></nav></header>
<main id="main">{body}</main>
<footer><blockquote>“Embrace the elements, follow your passions, unleash your full power and carve your own epic tales.”</blockquote><img class="sig" src="assets/logo/signature.webp" alt="Lorenzo Casati" loading="lazy" width="1800" height="462"><nav aria-label="Social">{''.join(li(u,t) for t,u in SOCIAL)}<a href="https://casatibrothers.com">Casati Brothers</a></nav><div class="fine"><span>© 2026 Lorenzo Casati</span><a href="privacy">Privacy e cookie</a></div></footer>
<script src="assets/site.js" defer></script></body></html>''')
def redirect(u):
    return f'<!doctype html><html lang="en"><meta charset="utf-8"><title>Lorenzo Casati</title><meta name="robots" content="noindex"><link rel="canonical" href="{URL+u if u[0]=="/" else u}"><meta http-equiv="refresh" content="0;url={u}"><a href="{u}">Continue</a></html>'
names=[]
for p in sorted((R/'src/pages').glob('*.html')):
    t,d,b=p.read_text().split('\n',2); page(p.stem,t.removeprefix('TITLE:').strip(),d.removeprefix('DESC:').strip(),b); names.append(p.stem)
# the same address with a final slash works too: /contact/ goes to /contact
for n in names:
    if n not in ('index','404'): (R/n).mkdir(exist_ok=True); (R/n/'index.html').write_text(redirect('/'+n))
for n,u in REDIRECTS.items():
    (R/n).mkdir(exist_ok=True); (R/n/'index.html').write_text(redirect(u)); (R/f'{n}.html').write_text(redirect(u))
(R/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{URL}/{"" if n=="index" else n}</loc></url>' for n in names if n!='404')+'</urlset>')
(R/'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {URL}/sitemap.xml\n')
print('built',len(names),'pages,',len(REDIRECTS),'redirects')
