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
    for _ in range(58):
        x = round(random.uniform(2, 98), 2); y = round(random.uniform(1, 62), 2)
        r = round(random.uniform(0.5, 1.5), 2); o = round(random.uniform(0.18, 0.7), 2)
        out.append(f'<div style="position:absolute;left:{x}%;top:{y}%;width:{r*2}px;height:{r*2}px;border-radius:50%;background:#EAF4FF;opacity:{o}"></div>')
    return ''.join(out)

def snow():
    import random
    random.seed(11)
    out = []
    for _ in range(34):
        x = round(random.uniform(0, 99), 2); y = round(random.uniform(0, 99), 2)
        r = round(random.uniform(0.9, 2.1), 2); o = round(random.uniform(0.14, 0.42), 2)
        out.append(f'<div style="position:absolute;left:{x}%;top:{y}%;width:{r*2}px;height:{r*2}px;border-radius:50%;background:#FFFFFF;opacity:{o};filter:blur(0.3px)"></div>')
    return ''.join(out)

def tree(v, w=260, h=310):
    c = VARIANTS[v]
    return f'''
<svg width="{w}" height="{h}" viewBox="0 0 260 310" fill="none">
  <defs>
    <linearGradient id="tierA" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0" stop-color="{c['tree3']}"/><stop offset="0.42" stop-color="{c['tree1']}"/><stop offset="1" stop-color="#062018"/>
    </linearGradient>
    <linearGradient id="tierB" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="{c['tree3']}"/><stop offset="0.4" stop-color="{c['tree1']}"/><stop offset="1" stop-color="#04180F"/>
    </linearGradient>
    <linearGradient id="tierC" x1="0.05" y1="0" x2="0.95" y2="1">
      <stop offset="0" stop-color="{c['tree3']}"/><stop offset="0.38" stop-color="{c['tree1']}"/><stop offset="1" stop-color="#03120B"/>
    </linearGradient>
    <radialGradient id="b1" cx="0.35" cy="0.3" r="0.75">
      <stop offset="0" stop-color="#F08A6A"/><stop offset="0.45" stop-color="{c['bauble1']}"/><stop offset="1" stop-color="#5C1B12"/>
    </radialGradient>
    <radialGradient id="b2" cx="0.35" cy="0.3" r="0.75">
      <stop offset="0" stop-color="#FFE6AE"/><stop offset="0.5" stop-color="{c['bauble2']}"/><stop offset="1" stop-color="#7A5A18"/>
    </radialGradient>
    <radialGradient id="b3" cx="0.35" cy="0.3" r="0.75">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset="0.55" stop-color="{c['bauble3']}"/><stop offset="1" stop-color="#8E9A94"/>
    </radialGradient>
    <radialGradient id="starglow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="rgba(255,226,160,.85)"/><stop offset="0.5" stop-color="rgba(255,214,130,.28)"/><stop offset="1" stop-color="transparent"/>
    </radialGradient>
    <radialGradient id="treeglow" cx="0.5" cy="0.45" r="0.55">
      <stop offset="0" stop-color="{c['glow']}"/><stop offset="1" stop-color="transparent"/>
    </radialGradient>
  </defs>

  <ellipse cx="130" cy="140" rx="122" ry="130" fill="url(#treeglow)"/>
  <ellipse cx="130" cy="296" rx="92" ry="11" fill="rgba(0,0,0,.45)"/>
  <ellipse cx="130" cy="294" rx="52" ry="6" fill="rgba(0,0,0,.35)"/>

  <rect x="122" y="252" width="16" height="40" rx="4" fill="#4A2E1A"/>
  <rect x="122" y="252" width="6" height="40" rx="3" fill="#6B462A"/>

  <!-- tier 1 (top) -->
  <path d="M130 40 L172 124 Q130 106 88 124 Z" fill="url(#tierA)"/>
  <path d="M130 40 L152 92 Q130 84 108 92 Z" fill="rgba(255,255,255,.10)"/>
  <path d="M88 124 Q130 106 172 124 Q130 132 88 124 Z" fill="rgba(0,0,0,.30)"/>

  <!-- tier 2 -->
  <path d="M130 86 L192 186 Q130 164 68 186 Z" fill="url(#tierB)"/>
  <path d="M130 86 L158 148 Q130 138 102 148 Z" fill="rgba(255,255,255,.09)"/>
  <path d="M68 186 Q130 164 192 186 Q130 196 68 186 Z" fill="rgba(0,0,0,.32)"/>

  <!-- tier 3 -->
  <path d="M130 138 L214 252 Q130 224 46 252 Z" fill="url(#tierC)"/>
  <path d="M130 138 L164 208 Q130 196 96 208 Z" fill="rgba(255,255,255,.08)"/>
  <path d="M46 252 Q130 224 214 252 Q130 264 46 252 Z" fill="rgba(0,0,0,.34)"/>

  <!-- needle fringes -->
  <g stroke="{c['needle']}" stroke-width="1.5" stroke-linecap="round" opacity="0.7">
    <path d="M90 122 l-6 8 M104 118 l-5 9 M118 114 l-4 9 M132 113 l3 9 M146 116 l5 9 M160 121 l6 8"/>
    <path d="M70 184 l-7 9 M86 178 l-6 10 M104 172 l-5 10 M122 168 l-4 10 M140 169 l4 10 M158 173 l5 10 M176 179 l6 10 M190 185 l7 9"/>
    <path d="M48 250 l-8 10 M68 242 l-7 11 M90 234 l-6 11 M112 228 l-5 11 M134 225 l5 11 M156 229 l6 11 M178 235 l7 11 M198 243 l8 10"/>
  </g>

  <!-- garland -->
  <path d="M92 126 Q130 152 168 126" stroke="{c['garland']}" stroke-width="2.2" fill="none"/>
  <path d="M72 188 Q130 222 188 188" stroke="{c['garland']}" stroke-width="2.4" fill="none"/>
  <path d="M52 252 Q130 294 208 252" stroke="{c['garland']}" stroke-width="2.6" fill="none"/>

  <!-- bulbs with glow -->
  <g>
    <circle cx="92" cy="126" r="6" fill="rgba(255,233,176,.25)"/><circle cx="92" cy="126" r="2.8" fill="#FFF3CC"/>
    <circle cx="130" cy="139" r="6" fill="rgba(255,233,176,.25)"/><circle cx="130" cy="139" r="2.8" fill="#FFF3CC"/>
    <circle cx="168" cy="126" r="6" fill="rgba(255,233,176,.25)"/><circle cx="168" cy="126" r="2.8" fill="#FFF3CC"/>
    <circle cx="72" cy="188" r="6.4" fill="rgba(255,233,176,.25)"/><circle cx="72" cy="188" r="3" fill="#FFF3CC"/>
    <circle cx="101" cy="205" r="6.4" fill="rgba(255,233,176,.25)"/><circle cx="101" cy="205" r="3" fill="#FFF3CC"/>
    <circle cx="159" cy="205" r="6.4" fill="rgba(255,233,176,.25)"/><circle cx="159" cy="205" r="3" fill="#FFF3CC"/>
    <circle cx="188" cy="188" r="6.4" fill="rgba(255,233,176,.25)"/><circle cx="188" cy="188" r="3" fill="#FFF3CC"/>
    <circle cx="52" cy="252" r="6.8" fill="rgba(255,233,176,.25)"/><circle cx="52" cy="252" r="3.2" fill="#FFF3CC"/>
    <circle cx="91" cy="275" r="6.8" fill="rgba(255,233,176,.25)"/><circle cx="91" cy="275" r="3.2" fill="#FFF3CC"/>
    <circle cx="130" cy="285" r="6.8" fill="rgba(255,233,176,.25)"/><circle cx="130" cy="285" r="3.2" fill="#FFF3CC"/>
    <circle cx="169" cy="275" r="6.8" fill="rgba(255,233,176,.25)"/><circle cx="169" cy="275" r="3.2" fill="#FFF3CC"/>
    <circle cx="208" cy="252" r="6.8" fill="rgba(255,233,176,.25)"/><circle cx="208" cy="252" r="3.2" fill="#FFF3CC"/>
  </g>

  <!-- baubles: shadow, body, specular -->
  <g>
    <ellipse cx="106" cy="145" rx="8" ry="2.4" fill="rgba(0,0,0,.35)"/>
    <circle cx="106" cy="139" r="8.4" fill="url(#b1)"/><circle cx="103" cy="136" r="2.4" fill="rgba(255,255,255,.65)"/>

    <ellipse cx="152" cy="158" rx="9.4" ry="2.6" fill="rgba(0,0,0,.35)"/>
    <circle cx="152" cy="151" r="9.6" fill="url(#b2)"/><circle cx="148.5" cy="147" r="2.8" fill="rgba(255,255,255,.6)"/>

    <ellipse cx="82" cy="207" rx="6.4" ry="2" fill="rgba(0,0,0,.35)"/>
    <circle cx="82" cy="202" r="6.6" fill="url(#b3)"/><circle cx="80" cy="200" r="1.8" fill="rgba(255,255,255,.8)"/>

    <ellipse cx="120" cy="222" rx="8" ry="2.4" fill="rgba(0,0,0,.35)"/>
    <circle cx="120" cy="216" r="8.4" fill="url(#b1)"/><circle cx="117" cy="213" r="2.4" fill="rgba(255,255,255,.65)"/>

    <ellipse cx="176" cy="212" rx="7.2" ry="2.2" fill="rgba(0,0,0,.35)"/>
    <circle cx="176" cy="207" r="7.4" fill="url(#b2)"/><circle cx="173.5" cy="204.5" r="2" fill="rgba(255,255,255,.6)"/>

    <ellipse cx="100" cy="266" rx="9" ry="2.6" fill="rgba(0,0,0,.35)"/>
    <circle cx="100" cy="259" r="9.4" fill="url(#b2)"/><circle cx="96.5" cy="255" r="2.6" fill="rgba(255,255,255,.62)"/>

    <ellipse cx="158" cy="272" rx="6.6" ry="2" fill="rgba(0,0,0,.35)"/>
    <circle cx="158" cy="267" r="6.8" fill="url(#b3)"/><circle cx="156" cy="265" r="1.8" fill="rgba(255,255,255,.8)"/>

    <ellipse cx="130" cy="250" rx="5.6" ry="1.8" fill="rgba(0,0,0,.35)"/>
    <circle cx="130" cy="246" r="5.8" fill="url(#b1)"/><circle cx="128.5" cy="244.5" r="1.6" fill="rgba(255,255,255,.6)"/>
  </g>

  <!-- star -->
  <circle cx="130" cy="22" r="26" fill="url(#starglow)"/>
  <path d="M130 4 l5 13.4 14.3 1 -10.9 9.2 3.5 13.8 -11.9-7.2 -11.9 7.2 3.5-13.8 -10.9-9.2 14.3-1 Z" fill="{c['star']}"/>
  <path d="M130 8 l3 8 8.6 .6 -6.5 5.5 2.1 8.3 -7.2-4.3 -7.2 4.3 2.1-8.3 -6.5-5.5 8.6-.6 Z" fill="rgba(255,255,255,.55)"/>

  <!-- gifts at base -->
  <g>
    <rect x="88" y="284" width="30" height="20" rx="3" fill="#8E3B2A"/>
    <rect x="88" y="284" width="30" height="6" rx="3" fill="#A64A35"/>
    <rect x="101" y="284" width="4" height="20" fill="{c['star']}"/>
    <rect x="130" y="288" width="26" height="16" rx="3" fill="#B98730"/>
    <rect x="130" y="288" width="26" height="5" rx="2" fill="#D0A03F"/>
    <rect x="141" y="288" width="3.5" height="16" fill="rgba(255,255,255,.75)"/>
    <rect x="158" y="292" width="18" height="12" rx="3" fill="#D9C7A6"/>
    <rect x="165" y="292" width="3" height="12" fill="#A64A35"/>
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
