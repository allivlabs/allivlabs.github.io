"""Writes every page of the site. Run: python src/build.py
Add a product: put {"name","line","ko","url","field"} in src/products.json (field: characters, social or learning)."""
import hashlib,html,json,pathlib
S=pathlib.Path(__file__).parent;R=S.parent;e=html.escape
rd=lambda n:(S/n).read_text('utf-8')
box=rd('mark-box.txt');m=rd('mark-inner.txt');i=m.index('<rect');j=m.index('<path',i);k=m.index('<path class="mouth"')
MARK=m[:i]+m[j:k]+'<g class="look">'+m[i:j]+m[k:]+'</g>'
V=hashlib.sha1((rd('style.css')+rd('site.js')).encode()).hexdigest()[:8] # changes the address when the file changes, so no old copy is shown
products=json.loads(rd('products.json'))
FIELDS=[('characters','Characters','Meet','Someone you are glad to see.','만나면 반가운 존재.','캐릭터','We make characters for the second meeting, not only the first.','첫 만남보다, 다시 만나고 싶은 캐릭터를 만듭니다.'),
('social','Social','Talk','A place where the conversation goes on.','이야기가 이어지는 곳.','소셜','A reply is good. A reason to write back is better.','대답에서 끝나지 않고, 다시 말을 걸고 싶어지는 이야기를 만듭니다.'),
('learning','Learning','Grow','Time spent growing side by side.','나란히 자라는 시간.','교육','People learn better next to someone.','혼자 하는 공부보다, 곁에 누군가 있는 배움을 만듭니다.')]
NAV=[(f[0],f[1]) for f in FIELDS]+[None,('products','Products'),('about','About')]
def side(cur):
    li=''.join('' if n is None else f'<a href="/{n[0]}/"{" aria-current=page" if n[0]==cur else ""}>{n[1]}</a>' for n in NAV)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="home" href="/"><svg viewBox="{box}" role="img" aria-label="ALLIV home">{MARK}</svg></a><button class="open" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
<nav class="menu" id="menu" aria-label="Main">{li}</nav></header>'''
FOOT='''<footer><p class="ends"><a href="mailto:allivlabs@gmail.com">allivlabs@gmail.com</a><a href="https://github.com/allivlabs">GitHub</a><a href="/privacy/">Privacy</a></p></footer>'''
def items(ps):
    if not ps:return '<ul class="items"><li><div><b>The first one is on its way.</b><p class="text" lang="ko">첫 제품을 준비하고 있습니다.</p></div></li></ul>'
    return '<ul class="items">'+''.join(f'<li><a href="{e(p["url"])}"><b>{e(p["name"])}</b><p class="text">{e(p["line"])}<br><span lang="ko">{e(p["ko"])}</span></p></a></li>' for p in ps)+'</ul>'
def page(path,title,desc,body,foot=True,over=False):
    url='https://allivlabs.github.io/'+(path+'/' if path and path!='404' else '')
    t=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="https://allivlabs.github.io/share.png">
<meta property="og:url" content="{url}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/face.png?v={V}">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/wanteddev/wanted-sans@v1.0.3/packages/wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.min.css">
<link rel="stylesheet" href="/style.css?v={V}">
<script src="/site.js?v={V}" defer></script>
</head>
<body{' class="over"' if over else ''}>
{side(path)}
<main id="main">
{body}
</main>
{FOOT if foot else ''}
</body>
</html>
'''
    f=R/('404.html' if path=='404' else (path+'/index.html').lstrip('/'));f.parent.mkdir(exist_ok=True);f.write_text(t,'utf-8',newline='\n')
ALT={'home':'Two plush sea otters, a coral one and a cream one, float on clear water and hold paws.','meet':'The two otters, far apart on the water, look at each other.','talk':'The cream otter raises a paw and tells a story. The coral one tilts its head and listens.','grow':'The two otters, now the same size, sit side by side on the shore.'}
def pic(n,lazy=True):
    phone='' if n=='talk' else f'<source media="(max-width:860px)" srcset="/art/{n}-phone.webp?v={V}">'
    return f'<picture>{phone}<img src="/art/{n}.webp?v={V}" alt="{ALT[n]}"{" loading=lazy" if lazy else ""}></picture>'
def water(n,eyes='',lazy=True):
    return f'<div class="water"{eyes}>{pic(n,lazy)}</div>'
ART={'characters':'meet','social':'talk','learning':'grow'}
def scene(f,lazy=True):
    n=ART[f[0]];return water(n,lazy=lazy) if n=='meet' else '<div class="still">'+pic(n,lazy)+'</div>'
# Home: one sheet of water and the same two otters all the way. Each pose is a cut-out picture; src/site.js moves them while the page scrolls.
POSES=('front','wave','side','sleep')
def otter(n):
    return f'<div class="otter" data-name="{n}">'+''.join(f'<img src="/art/{n}-{q}.webp?v={V}" alt="">' for q in POSES)+'</div>'
def words(f):
    return f'<section class="words"><h2>{f[2]}</h2><p>{f[3]}<br><span lang="ko">{f[4]}</span></p><a class="go" href="/{f[0]}/">{f[1]}</a></section>'
M,T,G=FIELDS
page('','ALLIV','We focus on relationships. 우리는 관계에 집중합니다.',f'''<div class="film"><div class="sea" data-water="/art/water.webp?v={V}">
<div class="pair" role="img" aria-label="Two plush sea otters float on clear water. They greet each other, talk, and fall asleep holding paws.">{otter("coral")}{otter("cream")}</div>
<p class="bubble">A reply is good.<br><span lang="ko">대답도 좋지만,</span></p><p class="bubble">A reason to write back is better.<br><span lang="ko">다시 말을 걸고 싶어지면 더 좋습니다.</span></p>
<section class="words"><h1>We focus on relation&shy;ships.</h1><p lang="ko">우리는 관계에 집중합니다.</p></section>{"".join(words(f) for f in FIELDS)}</div></div>
<section class="say last"><p class="big">{M[6]}</p><p class="big" lang="ko">{M[7]}</p></section>
<img class="peek" src="/art/peek.webp?v={V}" alt="" loading="lazy">''',over=True)
for n,f in enumerate(FIELDS):
    mine=[p for p in products if p['field']==f[0]]
    page(f[0],f'{f[1]} | ALLIV',f'{f[6]} {f[7]}',f'''<section class="lead {ART[f[0]]}">{scene(f,False)}<h1>{f[2]}</h1></section>
<section class="say"><p class="big">{f[6]}</p><p class="big" lang="ko">{f[7]}</p></section>
<section class="block"><h2>{f[1]}</h2>{items(mine)}</section>''',over=True)
page('products','Products | ALLIV','What ALLIV makes. ALLIV가 만드는 것.','<section class="plain"><h1>Products</h1>'+(''.join(f'<div class="block"><h2>{f[1]}</h2>{items(q)}</div>' for f in FIELDS if (q:=[p for p in products if p['field']==f[0]])) or items([]))+'</section>')
page('about','About | ALLIV','ALLIV is ally + live. We focus on relationships.','''<section class="plain"><h1>About</h1><div class="col"><p class="big">ALLIV is ally + live. We make companions that live alongside people, and we focus on the relationship between them.</p>
<p class="big" lang="ko">ALLIV는 동반자(ally)와 삶(live)을 합친 이름입니다. 사람 곁에서 함께 살아가는 존재를 만들고, 그 사이의 관계에 집중합니다.</p></div>
<div class="col text"><p><b>Meet, talk, grow.</b> A relationship starts when two meet, goes on while they talk, and lasts when they grow together. Characters, social and learning are those three moments.</p>
<p lang="ko"><b>만나고, 이야기하고, 자랍니다.</b> 관계는 만나면서 시작되고, 이야기하며 이어지고, 함께 자라며 오래갑니다. 캐릭터, 소셜, 교육은 그 세 순간입니다.</p></div></section>''')
def legal(path,title,lead,ko,rows):
    page(path,f'{title} | ALLIV',lead,f'<section class="plain"><h1>{title}</h1><div class="col"><p class="big">{lead}</p><p class="big" lang="ko">{ko}</p></div><div class="col text">'+''.join(f'<p><b>{a}</b> {b}</p>' for a,b in rows)+'<p>Last updated: 26 December 2026.</p></div></section>')
PERMS='<a href="https://myaccount.google.com/permissions">myaccount.google.com/permissions</a>'
MAIL='<a href="mailto:allivlabs@gmail.com">allivlabs@gmail.com</a>'
legal('privacy','Privacy','ALLIV Marketing is the tool we use to run our own YouTube channels.','ALLIV Marketing은 저희가 직접 운영하는 YouTube 채널을 관리하는 도구입니다.',[
('This website.','It has no sign-up and no analytics of ours. It is hosted by GitHub, and its font comes from jsDelivr, so those services see ordinary request data such as your IP address.'),
('What the tool reads.','With the channel owner\'s permission it uses YouTube API Services to upload and manage videos and captions, read and answer comments, and read channel statistics, including revenue reports.'),
('How we use it.','Only to run and improve those channels. We do not sell this data or use it for advertising profiles.'),
('Where it is kept.','On our own computers. Sign-in tokens are stored encrypted. We may send text or numbers, such as view counts, to AI services that help us plan and write.'),
('Google rules.','Our use of information received from Google APIs follows the <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>, including the Limited Use requirements. The <a href="https://policies.google.com/privacy">Google Privacy Policy</a> also applies.'),
('Stop or delete.',f'A channel owner can remove access at {PERMS}. Write to {MAIL} and we will delete the stored data.')])
legal('terms','Terms','ALLIV Marketing is for the people who run our channels. It is not offered to the public.','ALLIV Marketing은 저희 채널을 운영하는 사람만 쓰는 도구이며, 일반에 제공하지 않습니다.',[
('YouTube.','Anyone who connects a channel also agrees to the <a href="https://www.youtube.com/t/terms">YouTube Terms of Service</a>.'),
('Your channel.',f'Connect only a channel you own or manage. You can disconnect it at any time at {PERMS}.'),
('No guarantee.','The tool is provided as it is and may change or stop.'),
('Contact.',MAIL)])
page('404','Not found | ALLIV','This page is not here.','<section class="plain"><h1>Not here</h1><div class="col"><p class="big">This page does not exist.<br><span lang="ko">없는 페이지입니다.</span></p><a class="go" href="/">Go home</a></div></section>',False)
(R/'style.css').write_text(rd('style.css'),'utf-8',newline='\n');(R/'site.js').write_text(rd('site.js'),'utf-8',newline='\n')
(R/'logo.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" fill="#2a0f0a">{m}</svg>\n','utf-8',newline='\n')
(S/'banner-built.html').write_text(rd('banner.html').replace('@BOX@',box).replace('@MARK@',MARK),'utf-8')
# Sign-in return pages of the channel tool. They forward the result to the program on the visitor's own computer.
import base64
script=rd('connect.js')
relay=rd('connect.html').replace('{HASH}','sha256-'+base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()).replace('{SCRIPT}',script)
for n in ('','bluesky','facebook','instagram','linkedin','linkedin_pages','pinterest','threads'):
    f=R/'connect'/n/'index.html';f.parent.mkdir(parents=True,exist_ok=True);f.write_text(relay,'utf-8',newline='\n')
