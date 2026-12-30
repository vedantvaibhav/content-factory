"""
The OS page is made on its own, as one plain page with its pictures beside it, and shown at /shopos-squares/os (the
rewrite in next.config.ts). This brings a new version of it in: its links and pictures become this site's, and it shares the
site's cut-outs (tools/tiles), but for the two that wear a jetpack, which is drawn to fit them.
python3 tools/os/os.py index.html img/
"""
import glob
import os
import re
import shutil
import sys

sys.path += glob.glob(os.path.expanduser("~/Library/Python/*/lib/python/site-packages"))
from PIL import Image

page, own = sys.argv[1:3]
IMG = "public/images/shopos-squares"
text = open(page).read()
os.makedirs(f"{IMG}/os", exist_ok=True)
for file in ("leaping.webp", "running.webp"):
    shutil.copy(f"{own}/{file}", f"{IMG}/os/{file}")
shutil.copy(f"{IMG}/wall/strip-1.webp", f"{IMG}/os/tape.webp")
shutil.copy(f"{IMG}/logos/shopos.svg", f"{IMG}/os/shopos.svg")
# The page names its pictures in the middle of its script, so any of ours whose name is a word in it comes along
for ours in sorted(path for folder in ("tiles", "brand-memory", "cluster") for path in glob.glob(f"{IMG}/{folder}/*.webp")):
    file = os.path.basename(ours)
    if file in ("leaping.webp", "running.webp") or not re.search(rf"[/',\"]{file[:-5]}[.',\"]", text):
        continue
    picture = Image.open(ours)
    picture.thumbnail((640, 640), Image.LANCZOS)
    picture.save(f"{IMG}/os/{file}", quality=62, alpha_quality=70, method=6)

# Where the site is: other sites only show a share picture with a full address
SITE = "https://content-factory-liard.vercel.app"
MENU = """
/* The site's own menu, drawn on this page */
html:has(.menu[open]){overflow:hidden;scrollbar-gutter:stable}
details.menu{right:28px;top:28px}
.menu summary,.home{display:flex;align-items:center;gap:10px;height:52px;width:auto;padding:0 20px 0 22px;border-radius:26px;background:#ffffffdb;color:#000;font:500 17px/1 var(--text);box-shadow:0 0 0 1px #18140e12,0 6px 18px #18140e1a;backdrop-filter:blur(14px) saturate(1.5);position:relative;z-index:2}
.menu summary{flex-direction:row-reverse}.menu summary b{font-weight:inherit}.menu summary b::before{content:"Menu"}.menu[open] summary b::before{content:"Close"}
.menu[open] summary{background:#000;color:#fff}.menu summary:hover{background:#000;color:#fff}
.menu nav{position:fixed;inset:0;width:auto;padding:0;background:#ffffffee;color:#000;backdrop-filter:blur(20px);display:grid;place-items:center;overflow:auto;z-index:1}
.menu nav>div{padding:96px 28px 40px}
.menu nav a{width:fit-content;padding:.1em 0;color:#6a675f;font:400 clamp(32px,min(3.1vw,5.9svh),56px)/1.12 var(--serif);letter-spacing:-.025em}
.menu nav a:hover,.menu nav a[aria-current]{color:#000}
.menu nav p{display:flex;flex-wrap:wrap;gap:.4em 1.4em;margin:34px 0 0;color:#6a675f;font:400 16px/1.4 var(--text)}.menu nav p :is(a,span){font:inherit;letter-spacing:0;padding:0}
.home{position:fixed;left:28px;top:28px;z-index:29;padding:0 22px;transition:translate .3s,visibility .3s}.home img{display:block;height:24px;width:auto}
.home:not([data-on=yes]):not(:focus-visible){visibility:hidden;translate:0 -100px}
#levels{reading-flow:flex-visual}
@media(max-width:768px){details.menu{right:14px;top:14px}.home{left:14px;top:14px}}
@media(prefers-reduced-motion:reduce){.home{transition:none}}
"""

says = "Jetpacks for your agency and brand: one system that knows your brand, so you get the best of every new AI model."
for old, new in {
    "https://content-factory-liard.vercel.app/shopos-squares": "/shopos-squares",
    "img/": "/images/shopos-squares/os/",
    "--ground:#f7f6f3": "--ground:#fff",
    "--rule:#0000000f;--dot:#00000052": "--rule:#0000000e;--dot:#00000042",
    "<title>The OS in ShopOS</title>": f'<title>The OS in ShopOS</title>\n<meta name="description" content="{says}">\n<meta property="og:title" content="The OS in ShopOS">\n<meta property="og:description" content="{says}">\n<meta property="og:image" content="{SITE}/images/shopos-squares/share/os.jpg">\n<meta property="og:url" content="{SITE}/shopos-squares/os">\n<link rel="canonical" href="{SITE}/shopos-squares/os">\n<meta name="twitter:card" content="summary_large_image">\n<link rel="icon" href="/icon.svg" type="image/svg+xml">\n<meta name="robots" content="noindex,nofollow">',
    "</style></head>": f"{MENU}</style></head>",
    "</svg></summary>": "</svg><b></b></summary>",
    '<details class="menu">': '<a class="home" href="/shopos-squares" data-on="no"><img src="/images/shopos-squares/os/shopos.svg" alt="ShopOS, home" width="1093" height="261"></a>\n<details class="menu">',
    "const links=[['Companies'": "const links=[['Home',''],['Companies'",
    "['Get in touch','/contact']]": "['Join ShopOS','/work-with-us/agencies#build-with-us'],['Get in touch','/contact']]",
    "=>h?`<a": "=>h!==null?`<a",
    "$('nav').innerHTML=nav;$('foot').innerHTML=nav;": "const social='<a href=\"https://www.instagram.com/shop.os.ai/\" target=\"_blank\" rel=\"noreferrer\">Instagram</a><a href=\"https://x.com/shoposai\" target=\"_blank\" rel=\"noreferrer\">X</a><a href=\"https://www.linkedin.com/company/shopos-ai/\" target=\"_blank\" rel=\"noreferrer\">LinkedIn</a>';\n$('nav').innerHTML=`<div>${nav}<p>${social}<span>© 2026 ShopOS</span></p></div>`;$('foot').innerHTML=nav+social;",
    "if(e.key==='Escape')document.querySelector('.menu').open=false": "const m=document.querySelector('.menu');if(e.key==='Escape'&&m.open){m.open=false;m.querySelector('summary').focus()}",
    "prev=scrollY}};": "document.querySelector('.home').dataset.on=scrollY<prev&&scrollY>innerHeight*.9?'yes':'no';prev=scrollY}};",
    'class="bar" href="/shopos-squares/contact"': 'class="bar" href="/shopos-squares/contact?about=os"',
    "© 2026 ShopOS AI Labs": "© 2026 ShopOS",
    '<div class="desk" id="desk"></div>': '<div class="desk" id="desk"></div><p class="small mid">These companies are made up.</p>',
    '<ol id="log"></ol></div>': '<ol id="log"></ol><p class="small">This example is made up.</p></div>',
}.items():
    assert old in text, old
    text = text.replace(old, new)
lines = [line for line in text.split("\n") if not line.startswith('<meta name="claude:')]
os.makedirs("public/shopos-os", exist_ok=True)
open("public/shopos-os/index.html", "w").write("\n".join(lines))
print(len(text), "characters")
