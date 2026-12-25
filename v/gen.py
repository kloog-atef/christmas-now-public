import pathlib

VARIANTS = {
 'a': dict(name='A · Winter night', bg='radial-gradient(120% 80% at 50% 0%, #0B2A3A 0%, #08202B 45%, #051318 100%)',
   ink='#EAF2F7', inkSoft='rgba(234,242,247,.66)', card='rgba(255,255,255,.06)', cardBorder='rgba(255,255,255,.14)',
   tree1='#12463A', tree2='#0C332C', tree3='#17553F', needle='#1E6B4C', garland='#F0C46A', bauble1='#C94A3A',
   bauble2='#E7C77E', bauble3='#EDF2F4', star='#FFD98A', glow='rgba(240,196,106,.30)', paper='#F6EFE1',
   paperInk='#3A2C22', tape='rgba(226,196,120,.85)', accent='#F0C46A', accentInk='#2A1E12'),
 'b': dict(name='B · Snowy daylight', bg='linear-gradient(180deg,#EAF4FB 0%,#DCEBF7 55%,#F6FAFD 100%)',
   ink='#12303F', inkSoft='rgba(18,48,63,.62)', card='rgba(255,255,255,.85)', cardBorder='rgba(160,190,210,.5)',
   tree1='#14543C', tree2='#0E4230', tree3='#1C6B4C', needle='#2A7D59', garland='#C0392B', bauble1='#C0392B',
   bauble2='#D8A93A', bauble3='#F4F9FC', star='#D8A93A', glow='rgba(255,255,255,.85)', paper='#FFFFFF',
   paperInk='#1B2B33', tape='rgba(192,57,43,.18)', accent='#C0392B', accentInk='#FFFFFF'),
 'c': dict(name='C · Night sky', bg='linear-gradient(180deg,#061627 0%,#0A2036 45%,#123A55 78%,#1C4A63 100%)',
   ink='#FBEDDC', inkSoft='rgba(251,237,220,.66)', card='rgba(255,240,220,.07)', cardBorder='rgba(255,225,190,.16)',
   tree1='#1B4A34', tree2='#12382A', tree3='#246044', needle='#2E7250', garland='#E8B25A', bauble1='#B4462F',
   bauble2='#E8B25A', bauble3='#F3E3C8', star='#F2C572', glow='rgba(232,178,90,.35)', paper='#F3E3C8',
   paperInk='#3B2A1C', tape='rgba(232,178,90,.7)', accent='#E8B25A', accentInk='#2A1B10'),
}

def stars():
    import random
    random.seed(7)
    out = []
    for _ in range(46):
        x = round(random.uniform(2, 98), 2); y = round(random.uniform(1, 62), 2)
        r = round(random.uniform(0.7, 1.9), 2); o = round(random.uniform(0.25, 0.85), 2)
        out.append(f'<div style="position:absolute;left:{x}%;top:{y}%;width:{r*2}px;height:{r*2}px;border-radius:50%;background:#EAF4FF;opacity:{o}"></div>')
    return ''.join(out)

def snow():
    import random
    random.seed(11)
    out = []
    for _ in range(44):
        x = round(random.uniform(0, 99), 2); y = round(random.uniform(0, 99), 2)
        r = round(random.uniform(1.2, 3.6), 2); o = round(random.uniform(0.18, 0.62), 2)
        out.append(f'<div style="position:absolute;left:{x}%;top:{y}%;width:{r*2}px;height:{r*2}px;border-radius:50%;background:#FFFFFF;opacity:{o};filter:blur(0.3px)"></div>')
    return ''.join(out)

def tree(v, w=250, h=300):
    c = VARIANTS[v]
    return f'''
<svg width="{w}" height="{h}" viewBox="0 0 250 300" fill="none">
  <defs>
    <linearGradient id="tg" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="{c['tree3']}"/><stop offset="0.55" stop-color="{c['tree1']}"/><stop offset="1" stop-color="{c['tree2']}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="{c['glow']}"/><stop offset="1" stop-color="transparent"/>
    </radialGradient>
  </defs>
  <ellipse cx="125" cy="120" rx="118" ry="120" fill="url(#glow)"/>
  <!-- trunk -->
  <ellipse cx="125" cy="290" rx="96" ry="12" fill="rgba(0,0,0,.38)"/>
  <rect x="116" y="250" width="18" height="34" rx="4" fill="#5A3A22"/>
  <path d="M125 28 L168 118 Q125 100 82 118 Z" fill="rgba(0,0,0,.22)" transform="translate(0,7)"/>
  <path d="M125 70 L188 178 Q125 156 62 178 Z" fill="rgba(0,0,0,.22)" transform="translate(0,8)"/>
  <path d="M125 118 L210 246 Q125 218 40 246 Z" fill="rgba(0,0,0,.22)" transform="translate(0,9)"/>
  <!-- branch tiers: three layered fir skirts with needle fringes -->
  <g>
    <path d="M125 28 L168 118 Q125 100 82 118 Z" fill="url(#tg)"/>
    <path d="M125 70 L188 178 Q125 156 62 178 Z" fill="url(#tg)"/>
    <path d="M125 118 L210 246 Q125 218 40 246 Z" fill="url(#tg)"/>
  </g>
  <!-- needle fringes -->
  <g stroke="{c['needle']}" stroke-width="1.6" stroke-linecap="round" opacity="0.85">
    <path d="M84 116 l-6 8 M96 112 l-5 9 M110 108 l-4 9 M124 106 l-3 9 M138 108 l3 9 M152 112 l5 9 M164 116 l6 8"/>
    <path d="M64 176 l-7 9 M80 170 l-6 10 M98 164 l-5 10 M116 160 l-4 10 M134 160 l4 10 M152 164 l5 10 M170 170 l6 10 M184 176 l7 9"/>
    <path d="M42 244 l-8 10 M62 236 l-7 11 M84 228 l-6 11 M106 222 l-5 11 M128 218 l5 11 M150 222 l6 11 M172 228 l7 11 M192 236 l8 10"/>
  </g>
  <!-- garland -->
  <path d="M88 120 Q125 148 162 120" stroke="{c['garland']}" stroke-width="2.4" fill="none" opacity="0.95"/>
  <path d="M66 180 Q125 216 184 180" stroke="{c['garland']}" stroke-width="2.6" fill="none" opacity="0.95"/>
  <path d="M46 244 Q125 288 204 244" stroke="{c['garland']}" stroke-width="2.8" fill="none" opacity="0.95"/>
  <!-- warm lights on garland -->
  <g>
    <circle cx="88" cy="120" r="3.4" fill="#FFE9B0"/><circle cx="125" cy="134" r="3.4" fill="#FFE9B0"/><circle cx="162" cy="120" r="3.4" fill="#FFE9B0"/>
    <circle cx="66" cy="180" r="3.6" fill="#FFE9B0"/><circle cx="95" cy="199" r="3.6" fill="#FFE9B0"/><circle cx="155" cy="199" r="3.6" fill="#FFE9B0"/><circle cx="184" cy="180" r="3.6" fill="#FFE9B0"/>
    <circle cx="46" cy="244" r="3.8" fill="#FFE9B0"/><circle cx="85" cy="268" r="3.8" fill="#FFE9B0"/><circle cx="125" cy="278" r="3.8" fill="#FFE9B0"/><circle cx="165" cy="268" r="3.8" fill="#FFE9B0"/><circle cx="204" cy="244" r="3.8" fill="#FFE9B0"/>
  </g>
  <!-- baubles of different sizes -->
  <g>
    <circle cx="105" cy="128" r="7" fill="{c['bauble1']}"/><circle cx="103" cy="126" r="2" fill="rgba(255,255,255,.55)"/>
    <circle cx="146" cy="140" r="9" fill="{c['bauble2']}"/><circle cx="143" cy="137" r="2.4" fill="rgba(255,255,255,.5)"/>
    <circle cx="78" cy="192" r="6" fill="{c['bauble3']}"/>
    <circle cx="118" cy="206" r="8" fill="{c['bauble1']}"/><circle cx="115" cy="203" r="2.2" fill="rgba(255,255,255,.5)"/>
    <circle cx="172" cy="196" r="7" fill="{c['bauble2']}"/>
    <circle cx="96" cy="252" r="9" fill="{c['bauble2']}"/><circle cx="93" cy="249" r="2.4" fill="rgba(255,255,255,.5)"/>
    <circle cx="152" cy="258" r="6.5" fill="{c['bauble3']}"/>
    <circle cx="124" cy="240" r="5.5" fill="{c['bauble1']}"/>
  </g>
  <!-- star -->
  <path d="M125 6 l4.6 12.2 13 .9 -10 8.4 3.2 12.6 -10.8-6.6 -10.8 6.6 3.2-12.6 -10-8.4 13-.9 Z" fill="{c['star']}"/>
  <!-- gifts at base -->
  <g>
    <rect x="86" y="278" width="30" height="20" rx="3" fill="{c['bauble1']}"/>
    <rect x="99" y="278" width="4" height="20" fill="{c['star']}" opacity="0.9"/>
    <rect x="99" y="284" width="4" height="4" fill="{c['star']}"/>
    <rect x="130" y="282" width="26" height="16" rx="3" fill="{c['bauble2']}"/>
    <rect x="141" y="282" width="3.5" height="16" fill="rgba(255,255,255,.7)"/>
    <rect x="158" y="286" width="18" height="12" rx="3" fill="{c['bauble3']}"/>
  </g>
</svg>'''

def paper_card(v, name, msg, rot, top):
    c = VARIANTS[v]
    return f'''<div style="position:relative;background:{c['paper']};color:{c['paperInk']};border-radius:10px;
      padding:14px 16px;transform:rotate({rot}deg);box-shadow:0 10px 22px rgba(0,0,0,.28);margin-top:{top}px">
      <div style="position:absolute;top:-8px;left:50%;transform:translateX(-50%) rotate(-2deg);width:56px;height:16px;
        background:{c['tape']};border-radius:3px"></div>
      <div style="font-size:11px;font-weight:700;letter-spacing:.04em;opacity:.7">{name}</div>
      <div style="font-family:'Playfair Display',serif;font-size:14px;line-height:1.45;margin-top:6px">{msg}</div>
    </div>'''

def page(v, kind):
    c = VARIANTS[v]
    if kind == 'tree':
        body = f'''
  <div style="display:flex;align-items:flex-start;justify-content:space-between;padding:0 20px">
    <div><div style="font-family:'Playfair Display',serif;font-size:24px;font-weight:700;color:{c['ink']}">My Christmas tree</div>
      <div style="font-size:12px;color:{c['inkSoft']};margin-top:4px">Decorate it, then share the link with friends.</div></div>
    <div style="width:36px;height:36px;border-radius:18px;background:{c['card']};border:1px solid {c['cardBorder']};display:flex;align-items:center;justify-content:center;color:{c['ink']};font-size:14px">↗</div>
  </div>
  <div style="display:flex;justify-content:center;margin-top:2px">{tree(v)}</div>
  <div style="padding:0 20px;margin-top:-6px">
    <div style="display:flex;gap:8px;justify-content:center;align-items:center">
      <span style="padding:9px 16px;border-radius:12px;background:{c['accent']};color:{c['accentInk']};font-size:12px;font-weight:700">Share link</span>
      <span style="padding:9px 16px;border-radius:12px;background:{c['card']};border:1px solid {c['cardBorder']};color:{c['ink']};font-size:12px;font-weight:600">Copy link</span>
      <span style="font-size:11px;color:{c['inkSoft']};font-weight:600">6 ornaments hung by friends</span>
    </div>
  </div>
  <div style="padding:0 20px;margin-top:6px;position:relative">
    {paper_card(v, 'Sara', 'Merry Christmas! Your tree is the prettiest on the street.', -1.6, 12)}
    {paper_card(v, 'يوسف', 'عيد سعيد عليك وعلى العيلة، شجرة تحفة.', 1.4, 10)}
  </div>
  <div style="margin:12px 20px 0;background:{c['card']};border:1px solid {c['cardBorder']};border-radius:16px;padding:14px 16px">
    <div style="font-size:12.5px;font-weight:700;color:{c['ink']}">Invite friends</div>
    <div style="font-size:11.5px;color:{c['inkSoft']};margin-top:4px;line-height:1.45">Only friends can hang an ornament. Send them your link and watch the tree fill up.</div>
    <div style="display:flex;gap:8px;margin-top:12px">
      <div style="flex:1;padding:10px 12px;border-radius:11px;background:rgba(255,255,255,.08);border:1px solid {c['cardBorder']};font-size:11px;color:{c['inkSoft']};overflow:hidden;white-space:nowrap">decomytree.link/t/57FL965N</div>
      <div style="padding:10px 14px;border-radius:11px;background:{c['accent']};color:{c['accentInk']};font-size:12px;font-weight:700">Copy</div>
    </div>
  </div>
  <div style="margin:8px 20px 0;font-size:10.5px;color:{c['inkSoft']}">6 greetings · public link active</div>'''
    else:
        body = f'''
  <div style="text-align:center;padding:4px 20px 0">
    <div style="font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;color:{c['inkSoft']};font-weight:700">Christmas NOW</div>
    <div style="font-family:'Playfair Display',serif;font-size:26px;font-weight:700;color:{c['ink']};margin-top:8px">Omar's tree</div>
    <div style="font-size:12.5px;color:{c['inkSoft']};margin-top:6px;line-height:1.5">“Wishing you a quiet, warm Christmas with the people you love.”</div>
  </div>
  <div style="display:flex;justify-content:center;margin-top:-4px">{tree(v, 220, 250)}</div>
  <div style="padding:0 20px;margin-top:-8px">{paper_card(v, 'Guest', 'Leave your greeting on the paper below.', -1.4, 10)}</div>
  <div style="margin:12px 20px 0;background:{c['paper']};color:{c['paperInk']};border-radius:14px;padding:14px 16px;position:relative">
    <div style="position:absolute;top:-8px;left:50%;transform:translateX(-50%);width:60px;height:16px;background:{c['tape']};border-radius:3px"></div>
    <div style="font-size:12.5px;font-weight:700">Leave a greeting</div>
    <div style="display:flex;gap:8px;margin-top:10px">
      <span style="padding:6px 11px;border-radius:9px;background:rgba(0,0,0,.06);font-size:11.5px">Merry Christmas!</span>
      <span style="padding:6px 11px;border-radius:9px;background:rgba(0,0,0,.06);font-size:11.5px">عيد سعيد</span>
    </div>
    <div style="height:40px;border-radius:10px;border:1px dashed rgba(0,0,0,.25);margin-top:10px;display:flex;align-items:center;padding:0 12px;font-size:12px;color:rgba(0,0,0,.42)">Write your message…</div>
    <div style="height:44px;border-radius:12px;background:{c['accent']};color:{c['accentInk']};display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;margin-top:10px">Send greeting</div>
  </div>'''
    return f'''<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="../mockups.css">
<style>body{{background:{c['bg']};}}</style></head><body>
<div class="screen" style="background:{c['bg']};position:relative">
  <div style="position:absolute;inset:0;overflow:hidden;pointer-events:none">
    {stars()}
    {snow()}
  </div>
  <div class="status" style="color:{c['inkSoft']};position:relative"><span>9:41</span><span>5G &nbsp; 100%</span></div>
  {body}
</div></body></html>'''

for v in VARIANTS:
    for kind in ('tree', 'guest'):
        pathlib.Path(f'{v}-{kind}.html').write_text(page(v, kind))
print('generated', len(VARIANTS) * 2)
