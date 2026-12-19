#!/usr/bin/env python3
"""Share-preview relays. Usage: make-share-relays.py <slug> <First name>
Writes /<slug>/s1 .. s4 (index.html each): tiny pages whose only job is the
link preview (picture, title, grey text) that phone apps read, then they send a person on to /<slug>/."""
import sys, os, html
slug, first = sys.argv[1], sys.argv[2]
T1, T2 = "Who might owe you money?", "Is anyone holding money that's yours?"
I1, I2 = "https://claimtract.com/assets/toon/owed-og.jpg", "https://claimtract.com/assets/toon/owed-og2.jpg"
# two titles x two pictures = four share links: s1..s4
V = {'s1': (T1, I1), 's2': (T2, I1), 's3': (T1, I2), 's4': (T2, I2)}
DESC = "Most homeowners never think to ask. %s made a short video that takes about two minutes." % first
for k, (title, IMG) in V.items():
    d = os.path.join(slug, k); os.makedirs(d, exist_ok=True)
    t, ds = html.escape(title, quote=True), html.escape(DESC, quote=True)
    url = "https://claimtract.com/%s/%s/" % (slug, k)
    open(os.path.join(d, 'index.html'), 'w').write(
'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>%s</title><meta name="description" content="%s"><meta property="og:type" content="website"><meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s"><meta property="og:image" content="%s"><meta property="og:image:width" content="1280"><meta property="og:image:height" content="720"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="%s"><meta property="og:site_name" content="claimtract.com"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="%s"><meta name="twitter:description" content="%s"><meta name="twitter:image" content="%s"><script>location.replace("/%s/"+location.search+location.hash)</script></head><body style="font:16px system-ui;padding:24px"><a href="/%s/">Continue</a></body></html>
''' % (t, ds, t, ds, url, IMG, t, t, ds, IMG, slug, slug))
print('ok', slug)
