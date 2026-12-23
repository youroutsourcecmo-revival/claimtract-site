#!/usr/bin/env python3
"""Click-through path check for the sample Front Desk (Ezekiel Dec 24). Every person on Prospects, Live and Clients is tapped.
Each tap must open that person's own phone or thread (their name, outside the list), with no page errors. Takes about two minutes; run it after any change to the sample people."""
import subprocess, sys, time, os
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8793'], cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
TABS = ['people', 'live', 'clients']
bad, total = [], 0
INIT = "try{localStorage.setItem('ct_skip_spl',String(Date.now()))}catch(e){}"
def fresh(b, tab):
    pg = b.new_context(viewport={'width': 393, 'height': 800}).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script(INIT)
    pg.goto('http://localhost:8793/free/app/index.html?demo=1#messages', wait_until='load')
    pg.wait_for_timeout(4500)
    try: pg.mouse.click(196, 400)
    except Exception: pass
    pg.wait_for_timeout(3500)
    pg.evaluate("t=>{var s=[...document.querySelectorAll('.seg.msf > *')].find(e=>e.dataset.msf===t);if(s)s.click()}", tab)
    pg.wait_for_timeout(500)
    return pg, errs
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for tab in TABS:
            pg, errs = fresh(b, tab)
            rows = pg.evaluate("(function(){var L=(window.__ctMsg.peek()||[]),M={};L.forEach(function(t){M[t.id]=t.name});return [...document.querySelectorAll('.msr [data-msopen]')].map(e=>[e.dataset.msopen,M[e.dataset.msopen]||''])})()")
            pg.close()
            for i, (rid, name0) in enumerate(rows):
                pg, errs = fresh(b, tab); total += 1
                name = pg.evaluate("i=>{var L=(window.__ctMsg.peek()||[]),r=document.querySelectorAll('.msr [data-msopen]')[i];if(!r)return '';var t=L.find(x=>x.id===r.dataset.msopen);return t?t.name:''}", i)  # live people are drawn fresh on every load, so read the name from this page
                pg.evaluate("i=>document.querySelectorAll('.msr [data-msopen]')[i].click()", i)
                pg.wait_for_timeout(1100)
                if not name: bad.append('%s: row %s has no person behind it' % (tab, rid)); pg.close(); continue
                first = name.split()[0]
                ok = pg.evaluate("""([n,f])=>{var t=document.body.innerText||'';if(t.indexOf(f+"'s phone")>=0||t.indexOf(f+'\\u2019s phone')>=0)return true;
                  return [...document.querySelectorAll('body *')].some(e=>!e.closest('.msr')&&e.children.length===0&&(e.innerText||'').indexOf(n)>=0&&e.offsetParent!==null)}""", [name, first])
                if not ok: bad.append('%s: %s opens nothing with their name' % (tab, name))
                if errs: bad.append('%s: %s page error: %s' % (tab, name, errs[0][:80]))
                pg.close()
        b.close()
finally:
    srv.terminate()
if bad:
    print('Path check FAILED (%d people tapped):' % total); [print(' -', x) for x in bad]; sys.exit(1)
print('paths ok: %d people tapped, each opened their own phone or thread' % total)
