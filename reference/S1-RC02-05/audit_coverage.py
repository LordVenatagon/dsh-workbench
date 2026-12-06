"""Check migrated fixture coverage, not visual or semantic equivalence."""
from pathlib import Path
import json,collections
from validate import key
out={}
for name in ['default','stress500']:
 f=json.loads(Path('atlas-mapping/'+name+'-legacy-sidecar.json').read_text());x=json.loads(Path('fixtures/'+name+'.json').read_text());links=json.loads(Path('atlas-mapping/'+name+'-projection-links.json').read_text());by=collections.Counter(e['ref']['type'] for e in x['entities']);known={key(e['ref']) for e in x['entities']};rowrefs={(r['scope'],r['row']):r['subject'] for r in links['rows']};expectedrows={(s['id'],r['id']) for s in f['scopes'] for r in s['rows']};eventids={e['id'] for e in x['events']};scopeids={s['id'] for s in f['scopes']};rel=collections.Counter(r['type'] for r in x['relations']);sourceperiods=sum(len(r['segments']) for s in f['scopes'] for r in s['rows']);leafperiods=sum(len(r['segments']) for s in f['scopes'] for r in s['rows'] if not r.get('child'));unlinked=[]
 for eid,refs in f['refs']:
  for r in refs:
   if r['scope'] not in scopeids and r['scope']!='root':unlinked.append([eid,r])
   elif r['row'] is not None and r['scope'] in scopeids and (r['scope'],r['row']) not in rowrefs:unlinked.append([eid,r])
 checks={'root_count':by['work.requirement']==len(f['data']),'scopes':by['work.scope']==len(f['scopes']),'people':by['core.person']==len(f['peopleDirectory']),'docs':by['artifact.document']==len(f['artifacts']),'doc_versions':by['artifact.version']==sum(len(d['versions']) for d in f['artifacts']),'events_id_set':eventids=={e['id'] for e in f['events']},'all_rows_have_target':expectedrows==set(rowrefs) and all(key(v) in known for v in rowrefs.values()),'all_event_location_refs_resolvable':not unlinked,'leaf_periods':by['work.status-period']==leafperiods,'plan_revisions':by['schedule.revision']==sum(len(v) for k,v in f['changes']),'risk_flags':by['governance.risk']==sum(bool(a.get('risk')) for a in f['data'])}
 out[name]={'entityCount':len(x['entities']),'relationCount':len(x['relations']),'eventCount':len(x['events']),'types':dict(by),'relationTypes':dict(rel),'sourceRows':len(expectedrows),'sourcePeriods':sourceperiods,'leafPeriods':leafperiods,'parentRowPeriodsNotIndependentlyMigrated':sourceperiods-leafperiods,'eventLocations':sum(len(v) for k,v in f['refs']),'unlinkedLocations':unlinked,'checks':checks}
 assert all(checks.values()),(name,checks)
Path('evidence/coverage.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));print(json.dumps(out,ensure_ascii=False,indent=2))
