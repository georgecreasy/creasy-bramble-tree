#!/usr/bin/env python3
"""Write the single-file Life stories page that is embedded in the Notion page.

    python3 notion_export.py out.html [data.json]

Nothing here is specific to Notion; it is just one self-contained HTML file
with every profile, the timeline, the leads and the numbered references.
"""
import json, re, sys, html

CSS = ("body{font:16px/1.6 Georgia,serif;color:#1d352e;background:#fffdf7;max-width:760px;"
       "margin:auto;padding:20px}h1,h2{font-weight:500}h2{margin-top:40px;border-bottom:1px solid #d2d1c3}"
       "summary{cursor:pointer;padding:9px 0;font-size:18px}summary small,small{font:12px system-ui;color:#75492f}"
       "dl{font:14px system-ui;display:grid;grid-template-columns:90px 1fr;gap:4px 12px}dt{color:#75492f}"
       "dd{margin:0}ul,ol{font:14px/1.5 system-ui}details{border-bottom:1px solid #eceade}"
       ".bg{background:#eef0e6;padding:12px;border-radius:10px;font-size:15px}")

WORDS = ('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen '
         'fifteen sixteen seventeen eighteen nineteen twenty').split()


def esc(t):
    return html.escape(t, quote=False)


def cite(text):
    """Turn [12] and [12, 13] into separate anchored links."""
    def one(m):
        return ' '.join('[<a href="#r%s">%s</a>]' % (n.strip(), n.strip())
                        for n in m.group(1).split(','))
    return re.sub(r'\[([\d][\d, ]*)\]', one, text)


def srcs(ns):
    return ' '.join('[<a href="#r%d">%d</a>]' % (n, n) for n in ns)


def lifelist(life):
    return '<ul>' + ''.join('<li><b>%s</b> · %s %s</li>' % (e['when'], cite(e['what']), srcs(e['src']))
                            for e in life) + '</ul>'


def build(d):
    P, R, K = d['P'], d['R'], d['kinds']
    o = ['<!doctype html><html lang=en><meta charset=utf-8>'
         '<meta name=viewport content="width=device-width,initial-scale=1">'
         '<title>Life stories</title><style>%s</style><h1>Life stories</h1>' % CSS]

    gens = sorted({p['gen'] for p in P.values()})
    nlead = sum(len(t['people']) for t in d['leads'])
    ng = len(gens)
    o.append('<p>%d people across %s generations. Every sentence in a profile cites the record it '
             'comes from. Another %d names that have not been proven are kept on the Leads page and '
             'are not part of the tree.</p>'
             % (len(P), WORDS[ng] if ng < len(WORDS) else str(ng), nlead))
    o.append('<p>Tap a name to open it. Numbers in brackets lead to the references at the end.</p>')

    o.append('<h2>Fun facts</h2>')
    for s in d['fun']['stories']:
        o.append('<details><summary>%s <small>%s</small></summary><p>%s</p>'
                 % (s['title'], s['kind'], cite(s['text'])))
        if s.get('note'):
            o.append('<p><small>%s</small></p>' % cite(s['note']))
        o.append('</details>')

    for g in gens:
        o.append('<h2>%s</h2>' % d['gens'][g])
        for i in sorted((i for i, p in P.items() if p['gen'] == g), key=lambda x: (int(re.match(r'\d+',x).group()), x)):
            p = P[i]
            o.append('<details><summary>%s <small>%s · %s · %s</small></summary>'
                     % (p['name'], p['dates'], p['status'], i))
            o.append('<dl>' + ''.join('<dt>%s</dt><dd>%s</dd>' % (k, v)
                                      for k, v in (p.get('vitals') or {}).items()) + '</dl>')
            for label, ids in (p.get('links') or {}).items():
                nm = ', '.join('%s (%s)' % (P[x]['name'], x) for x in ids if x in P)
                if nm:
                    o.append('<p><b>%s</b> · %s</p>' % (label, nm))
            for s in p.get('story', []):
                o.append('<p>%s</p>' % cite(s))
            for q in p.get('proof', []):
                who = ' and '.join(P[x]['name'] for x in q['who'] if x in P)
                ks = [K[n - 1] for n in q['src']]
                if q.get('fits'):
                    kind = 'Fits, but no record states it'
                elif all(k == 'Family account' for k in ks):
                    kind = 'Family document only'
                elif any(k.startswith('Original page') for k in ks):
                    kind = 'Original page read'
                else:
                    kind = 'Index or transcript'
                tail = ' <b>Against:</b> %s' % cite(q['against']) if q.get('against') else ''
                o.append('<p><b>%s</b>: %s. %s %s%s</p>'
                         % (who, kind, cite(q['says']), srcs(q['src']), tail))
            if p.get('rival'):
                o.append('<p><b>Same-name check:</b> %s</p>' % p['rival'])
            if p.get('leads'):
                o.append('<p><b>Not proven or not known</b></p><ul>'
                         + ''.join('<li>%s</li>' % cite(x) for x in p['leads']) + '</ul>')
            o.append(lifelist(p.get('life') or []))
            o.append('</details>')

    o.append('<h2>Timeline</h2><ul>')
    for when, place, title, text, _ids in d['events']:
        o.append('<li><b>%s</b> · %s · %s. %s</li>' % (when, place, title, cite(text)))
    o.append('</ul>')

    o.append('<h2>Leads, not ancestors</h2><p>These names are not proven and are not in the tree.</p>')
    for t in d['leads']:
        o.append('<details><summary>%s</summary><p>%s</p>' % (t['title'], esc(t['why'])))
        o.append('<p><b>What would settle it:</b> %s</p>' % esc(t['proof']))
        for q in t['people']:
            o.append('<p><b>%s</b> · %s</p>' % (q['name'], q['dates']))
            o.append('<ul>' + ''.join('<li>%s · %s %s</li>' % (e['when'], cite(e['what']), srcs(e['src']))
                                      for e in q['life']) + '</ul>')
        o.append('</details>')

    o.append('<h2>References</h2><ol>')
    for n, (t, k) in enumerate(zip(R, K), 1):
        o.append('<li id=r%d>%s <small>(%s)</small></li>' % (n, html.escape(t, quote=False), k))
    o.append('</ol></html>')
    return ''.join(o)


if __name__ == '__main__':
    out = sys.argv[1]
    src = sys.argv[2] if len(sys.argv) > 2 else 'data.json'
    open(out, 'w').write(build(json.load(open(src))))
    print('wrote', out)
