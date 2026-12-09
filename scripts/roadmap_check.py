"""Roadmap self-update. Runs on every push.
A feature is marked Built when any site file contains data-built="<roadmap id>",
and In progress when one contains data-wip="<roadmap id>".
Promote only, never demote (Dec 9): a status set by hand in roadmap.json is kept.
Before this rule the bot reset every item without a marker to "coming" every hour,
which wiped the 15 items proven built on Dec 2."""
import json, os, re, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RM = os.path.join(ROOT, 'assets', 'roadmap.json')
built, wip = set(), set()
for d, _, fs in os.walk(ROOT):
    if '/.git' in d or '/node_modules' in d:
        continue
    for f in fs:
        if not f.endswith(('.html', '.js')):
            continue
        try:
            t = open(os.path.join(d, f), encoding='utf-8', errors='ignore').read()
        except Exception:
            continue
        built |= set(re.findall(r'data-built="([a-z0-9-]+)"', t))
        wip |= set(re.findall(r'data-wip="([a-z0-9-]+)"', t))
j = json.load(open(RM, encoding='utf-8'))
today = datetime.date.today().isoformat()
changed = False
for it in j['items']:
    rank = {'coming': 0, 'in_progress': 1, 'deployed': 2}
    new = 'deployed' if it['id'] in built else 'in_progress' if it['id'] in wip else 'coming'
    if rank.get(new, 0) > rank.get(it.get('status'), 0):
        it['status'] = new
        if new == 'deployed':
            it['deployed_on'] = today
        changed = True
if changed:
    j['updated'] = today
    json.dump(j, open(RM, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print('changed' if changed else 'no change', sorted(built), sorted(wip))
