"""Stops mistakes before they are published. Run by build.py and on every push:  python3 check.py

1. Structure: every citation, parent and link points at something that exists, and every story sentence is cited.
2. Dates: nobody is born after their mother died, has a child at eight, or is buried before they are baptised.
3. Privacy: anyone born in the last 110 years with no recorded death counts as living, and shows a year at most.

Ideas for 2 and 3 come from Found (MIT), https://github.com/0xBreadguy/found.
"""
import datetime, json, re, sys

MONTH = r'(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*'
FULL = re.compile(rf'\b\d{{1,2}}(?:st|nd|rd|th)? {MONTH}\b|\b{MONTH} \d{{1,2}}\b|\b\d{{1,2}}[/.]\d{{1,2}}[/.]\d{{2,4}}\b|\b\d{{4}}-\d\d-\d\d\b')
BIRTH = re.compile(r'\b(?:born|birthday)\b', re.I)
WIDER = {'id', 'name', 'rel', 'of', 'parent', 'partner', 'late'}  # all a living relative outside the direct line may show


def years(text):
    return [int(y) for y in re.findall(r'\b(1[3-9]\d\d|20\d\d)\b', text or '')]


def check(d, today=None):
    P, R, errors = d['P'], d['R'], []
    cutoff = (today or datetime.date.today()).year - 110
    say = lambda who, what: errors.append(f'{who}: {what}')
    vital = lambda x, *keys: next((years(x['vitals'][k]) for k in keys if years((x.get('vitals') or {}).get(k))), None)
    # Only dates the profile states as a birth or baptism. The years in `dates` can be a marriage or a first mention.
    born = {k: (vital(x, 'Born', 'Baptised') or [None])[0] for k, x in P.items()}
    died = {k: (vital(x, 'Died', 'Buried') or [None])[-1] for k, x in P.items()}
    kids_of = {}
    for k, x in P.items():
        for p in x['parents']:
            kids_of.setdefault(p, []).append(k)
    # With no birth on record, assume the latest that the eldest known child allows.
    latest = {k: born[k] or min([born[c] - 14 for c in kids_of.get(k, []) if born[c]], default=None) for k in P}
    mother = lambda k: k.isdigit() and int(k) > 1 and int(k) % 2 == 1

    # --- structure
    if len(d['kinds']) != len(R):
        say('kinds', f'{len(d["kinds"])} labels for {len(R)} references')
    def refs(who, ns):
        for n in ns:
            if not 1 <= int(n) <= len(R):
                say(who, f'cites {n}, which does not exist')
    for k, x in P.items():
        who = f'{k} {x["name"]}'
        refs(who, [s for s in x['src'] if s.isdigit()])
        for s in x['src']:
            if not s.isdigit() and s not in d['S']:
                say(who, f'cites {s}, which does not exist')
        for p in x['parents'] + [p for ids in x['links'].values() for p in ids]:
            if p not in P:
                say(who, f'is linked to {p}, who does not exist')
        for p in x['parents']:
            if not any(p in q['who'] for q in x.get('proof') or []):
                say(who, f'has no proof entry for parent {p}')
        for text in x.get('story') or []:
            for s in re.split(r'(?<=\])\s+', text):
                if not re.search(r'\[[\d, ]+\]$', s.strip()):
                    say(who, f'uncited sentence: {s[:70]}')
            refs(who, [n for g in re.findall(r'\[([\d, ]+)\]', text) for n in g.split(',')])
        for e in x.get('life') or []:
            refs(who, e.get('src') or [])
    for e in d['events']:
        for k in e[4].split():
            if k not in P:
                say(e[2], f'names {k}, who does not exist')
    for s in d.get('searched', []):
        for k in s['ids']:
            if k not in P:
                say(s['what'], f'names {k}, who does not exist')

    # --- dates
    def child(who, b, parents):
        for p in parents:
            if p not in P or not b:
                continue
            name = P[p]['name']
            if born[p] and not 14 <= b - born[p] <= (52 if mother(p) else 80):
                say(who, f'born {b}, when {name} ({p}) was about {b - born[p]}')
            if died[p] and b > died[p] + (0 if mother(p) else 1):
                say(who, f'born {b}, after {name} ({p}) died in {died[p]}')
    for k, x in P.items():
        child(f'{k} {x["name"]}', born[k], x['parents'])
        if born[k] and died[k] and not 0 <= died[k] - born[k] <= 110:
            say(f'{k} {x["name"]}', f'born {born[k]}, died {died[k]}')
    def up(k, seen):
        if k in seen:
            say(k, 'is their own ancestor'); return
        for p in P[k]['parents']:
            if p in P:
                up(p, seen | {k})
    for k in P:
        up(k, frozenset())

    # --- privacy
    for k, x in P.items():
        if died[k] or not latest[k] or latest[k] < cutoff:
            continue
        who = f'{k} {x["name"]} may be living'
        for label, text in [('dates', x['dates'] if born[k] else ''),  # with no birth on record these are other dates
                            ('Born', (x.get('vitals') or {}).get('Born', '')), ('Baptised', (x.get('vitals') or {}).get('Baptised', ''))]:
            if FULL.search(text) or re.search(MONTH, text):
                say(who, f'{label} shows more than a year')
        for text in (x.get('story') or []) + (x.get('leads') or []) + (x.get('facts') or []) + [e['what'] for e in x.get('life') or []]:
            if any(BIRTH.search(s) and FULL.search(s) for s in re.split(r'(?<=[.\]])\s+', text)):
                say(who, 'a full birthday is in the text')
    for w in d['W'].values():
        if set(w) - WIDER or FULL.search(json.dumps(w)) or years(json.dumps(w)):
            say(f'{w["name"]} (wider family)', 'shows more than a name and a relationship')
    for c in d['kids']:
        for name, when, src, *own in c['list']:
            refs(name, src)
            ys, age = years(when), re.search(r'aged (\d+)', when)
            first = when.split(';')[0]
            if re.search(r'\b(born|baptised)\b', first) and ys and not own:
                child(f'{name}, child of {" and ".join(c["of"])}', ys[0], c['of'])
            if ys and not own and not re.search(r'\b(died|buried)\b', when):
                b = ys[0] - int(age[1]) if age else ys[0]
                if b >= cutoff:
                    say(f'{name}, child of {" and ".join(c["of"])}', 'may be living, so should not be listed')
    for g in d['leads']:
        for p in g['people']:
            ys = years(p['dates'])
            if ys and ys[0] >= cutoff and len(ys) < 2:
                say(f'{p["name"]} (lead)', 'may be living, so should not be listed')
    return errors


if __name__ == '__main__':
    found = check(json.load(open('data.json', encoding='utf-8')))
    print('\n'.join(['Problems found:'] + found) if found else 'Checks passed: structure, dates and privacy.')
    sys.exit(bool(found))
