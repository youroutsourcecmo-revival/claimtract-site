#!/usr/bin/env python3
"""Front Desk sample list guard (Ezekiel Dec 24): about a dozen people, never hundreds, and every person has a thread to open
(name, id, messages, a kind that maps to Prospects, Live or Clients). Runs the demo in a phone-size browser."""
import subprocess, sys, time, os
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8791'], cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
bad = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_context(viewport={'width': 393, 'height': 800}).new_page()
        pg.goto('http://localhost:8791/free/app/index.html?demo=1#messages', wait_until='load')
        pg.wait_for_timeout(3000); pg.mouse.click(196, 400); pg.wait_for_timeout(8000)
        L = pg.evaluate("(window.__ctMsg&&window.__ctMsg.peek&&window.__ctMsg.peek())||[]")
        if not L: bad.append('no sample people found')
        if len(L) > 24: bad.append('%d sample people, the limit is 24' % len(L))
        for t in L:
            if not (t.get('id') and t.get('name') and t.get('msgs')): bad.append('no thread path: %s' % t.get('name'))
            if t.get('kind') not in ('lead', 'client'): bad.append('no tab for: %s' % t.get('name'))
        b.close()
finally:
    srv.terminate()
if bad:
    print('Sample list check FAILED:'); [print(' -', x) for x in bad]; sys.exit(1)
print('sample list ok: %d people' % len(L))
