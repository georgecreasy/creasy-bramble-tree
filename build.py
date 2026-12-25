"""Rebuilds the parts of index.html that do not come from data.json at run time:
the place maps, the no-JavaScript fallback and the header count.
Run it after changing data.json:  python3 build.py
"""
import html, json, re, sys

from check import check

d = json.load(open('data.json', encoding='utf-8'))
P, R, E = d['P'], d['R'], d['events']
problems = check(d)
if problems:  # nothing is written until these are fixed
    sys.exit('\n'.join(['Not built. Problems found:'] + problems))
esc = html.escape
MAPS = [  # key, title, lon range, lat range (top first), coast path
    ('s', 'Suffolk', (1.0, 1.42), (52.25, 52.03), ''),
    ('n', 'Norfolk', (0.86, 1.56), (52.80, 52.47), ''),
    ('e', 'London', (-0.24, 0.13), (51.58, 51.34), ''),
    ('w', 'Southern England', (-2.30, 0.76), (52.10, 50.55), 'coast'),
]
COAST = [(-2.3, 50.73), (-1.57, 50.81), (-1.12, 50.69), (-.73, 50.79), (-.1, 50.78), (.56, 50.89), (.76, 50.92), (.76, 50.55), (-2.3, 50.55)]

def chip(k):
    return f'<a class=chip href="#person{k}" data-card="{k}">{esc(P[k]["name"])} · {k}</a>'

places = []
for p in d['places']:
    ev = [e for e in E if any(w in e[1] for w in p['match'])]
    if ev:
        places.append({**p, 'events': ev, 'n': len(places) + 1})
missing = [e[2] for e in E if not any(e in p['events'] for p in places)]

def chart(key, title, lon, lat, coast):
    pins = [p for p in places if p['map'] == key]
    w = 400
    h = round(w * (lat[0] - lat[1]) / ((lon[1] - lon[0]) * .61))
    pt = lambda a, o: ((o - lon[0]) / (lon[1] - lon[0]) * w, (lat[0] - a) / (lat[0] - lat[1]) * h)
    dots = [pt(p['lat'], p['lon']) for p in pins]
    pos = [list(q) for q in dots]
    for _ in range(400):  # nudge overlapping pins apart; a leader line shows the true spot
        for i in range(len(pos)):
            for j in range(i):
                dx, dy = pos[i][0] - pos[j][0], pos[i][1] - pos[j][1]
                r = (dx * dx + dy * dy) ** .5 or .1
                if r < 29:
                    s = (29 - r) / 2 / r
                    pos[i][0] += dx * s; pos[i][1] += dy * s
                    pos[j][0] -= dx * s; pos[j][1] -= dy * s
        for q in pos:
            q[0] = min(max(q[0], 16), w - 16); q[1] = min(max(q[1], 16), h - 16)
    s = f'<svg class=chart viewBox="0 0 {w} {h}" role=group aria-label="{title} map">'
    s += ''.join(f'<path stroke="#bacbbb" stroke-width=".6" d="M{x} 0V{h}"/>' for x in range(0, w + 1, 40))
    s += ''.join(f'<path stroke="#bacbbb" stroke-width=".6" d="M0 {y}H{w}"/>' for y in range(0, h + 1, 40))
    if coast:
        s += '<path fill="#b8d6d9" d="M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in (pt(a, o) for o, a in COAST)) + 'Z"/>'
    s += '<text x="12" y="19" font-size="12" fill="#496656">N ↑</text>'
    for p, (x, y), (a, b) in zip(pins, dots, pos):
        s += (f'<a href="#place{p["n"]}" data-spot="{p["n"]}" aria-label="{esc(p["name"])}"><title>{esc(p["name"])}</title>'
              f'<path d="M{x:.1f} {y:.1f}L{a:.1f} {b:.1f}" stroke="#744229"/><circle cx="{x:.1f}" cy="{y:.1f}" r="3" fill="#944425"/>'
              f'<circle class=pin cx="{a:.1f}" cy="{b:.1f}" r="13" fill="#16493d" stroke="#fffdf7" stroke-width="2"/>'
              f'<text x="{a:.1f}" y="{b + 4:.1f}" font-size="12" text-anchor="middle" fill="white">{p["n"]}</text></a>')
    s += '</svg><div>' + ''.join(f'<a class=choice href="#place{p["n"]}" data-spot="{p["n"]}"><strong>{p["n"]:02}</strong> {esc(p["name"])}</a>' for p in pins) + '</div>'
    return f'<h3>{title}</h3><div class=atlas>{s}</div>'

def moment(e):
    return f'<article class=moment><small>{esc(e[0])}</small><h3>{esc(e[2])}</h3><p>{esc(e[3])}</p>{" ".join(chip(k) for k in e[4].split())}</article>'

out = ['<div id=plain><h2>Everyone in the tree</h2><p>The interactive tree needs JavaScript. This is the same family as text.</p>']
out.append('<div id=map><h2>Family places</h2><p class=sub>Choose a numbered pin or a place name to see what happened there. Positions are approximate, and the coastline is schematic. No home addresses are mapped.</p>')
out += [chart(*m) for m in MAPS]
out.append('<div class=call>' + ''.join(f'<a href="#place{p["n"]}" data-spot="{p["n"]}">{esc(p["name"])}</a>' for p in places if not p['map']) + '</div></div>')
out.append('<div id=towns>')
for p in places:
    street = f'<a target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/?mlat={p["lat"]}&mlon={p["lon"]}#map=13/{p["lat"]}/{p["lon"]}">Street map ↗</a>' if 'lat' in p else ''
    out.append(f'<section class=town id="place{p["n"]}"><h2>{esc(p["name"])}</h2>{street}{"".join(map(moment, p["events"]))}<a class=chip href="#map">↑ All places</a></section>')
out.append('</div><div id=directory>')
for g, title in enumerate(d['gens']):
    who = sorted((x for x in P.values() if x['gen'] == g), key=lambda x: (int(re.match(r'\d+', x['id'])[0]), x['id']))
    if who:
        out.append(f'<h3>{esc(title)}</h3>')
        out += [f'<article id="person{x["id"]}"><h4>{esc(x["name"])}</h4><p>{esc(x["dates"])} · {x["status"]}</p>' + ''.join(f'<p>{esc(t)}</p>' for t in x.get('story') or x['facts']) + '</article>' for x in who]
out.append('</div><div id=register><h3>References</h3>' + ''.join(f'<p id=reg{i}>{i} · {esc(r)}</p>' for i, r in enumerate(R, 1)) + '</div></div>')

WORDS = 'Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen'.split()
page = open('index.html', encoding='utf-8').read()
a, b = page.index('<div id=plain>'), page.index('<div id=view>')
page = page[:a] + ''.join(out) + page[b:]
page = re.sub(r'<div class=sub>\w+ generations.*?</div>', f'<div class=sub>{WORDS[max(x["gen"] for x in P.values())]} generations &nbsp; · &nbsp; {len(P)} people &nbsp; · &nbsp; Registers, censuses and newspapers</div>', page, count=1)
page = re.sub(r'(<summary>How to read the evidence</summary>).*?</details>', lambda m: m[1] + f'<p>{esc(d["guide"])}</p><p>{esc(d["notes"])}</p></details>', page, count=1, flags=re.S)
open('index.html', 'w', encoding='utf-8').write(page)
print(len(P), 'people,', len(places), 'places. Events with no place on the map:', missing)
