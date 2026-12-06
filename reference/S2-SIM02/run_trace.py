import json
from pathlib import Path
from lab import World
from lifecycle import Runtime
w=World();r=Runtime(':memory:');trace=[]
for i in range(12):
    if i:w.advance()
    s=r.sync(w.sources,w.clock.stamp());d=next(e['data'] for e in s['entities'] if e['ref']['id']=='demand:R1');trace.append({'step':i,'time':w.clock.stamp(),'state':d['state'],'entities':len(s['entities']),'relations':len(s['relations']),'events':len(s['events']),'native':sum(e['detection']=='native' for e in s['events']),'diff':sum(e['detection']=='snapshot-diff' for e in s['events'])})
base=Path(__file__).parent/'evidence';base.mkdir(exist_ok=True);(base/'trace.json').write_text(json.dumps(trace,ensure_ascii=False,indent=2));(base/'final-snapshot.json').write_text(json.dumps(s,ensure_ascii=False,indent=2));r.close()
