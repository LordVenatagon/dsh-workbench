"""RC02 candidate: JSON Schema + contextual invariants. Not an authorization engine."""
import json,datetime as dt
from pathlib import Path
from functools import lru_cache
from jsonschema import Draft202012Validator,FormatChecker
ROOT=Path(__file__).parent
S=json.loads((ROOT/'schemas/protocol.json').read_text()); D=S['$defs']
REGISTRY=json.loads((ROOT/'registry/extension-registry.json').read_text())
@lru_cache(None)
def validator(kind):return Draft202012Validator({'$schema':S['$schema'],'$defs':D,'$ref':'#/$defs/'+kind},format_checker=FormatChecker())
def subvalidate(schema,value):Draft202012Validator({'$schema':S['$schema'],'$defs':D,**schema},format_checker=FormatChecker()).validate(value)
def key(r):return tuple(r[k] for k in ('namespaceId','type','id'))
def require(ok, msg):
 if not ok:raise ValueError(msg)
def type_schema(e,registry):
 t=e['ref']['type']
 if t in D and t in ENTITY_TYPES:
  require('baseType' not in e and 'extensionVersion' not in e,'core cannot be extension');return D[t]
 require(t in registry and t.startswith('enterprise.'),'unregistered entity type')
 entry=registry[t];base=entry['baseType'];require(base in ENTITY_TYPES,'unknown extension base')
 require(e.get('baseType')==base and e.get('extensionVersion')==entry['version'],'extension version/base mismatch')
 b=D[base];require(not set(b['properties'])&set(entry['properties']),'extension shadows standard property')
 return {**b,'properties':{**b['properties'],**entry['properties']},'required':b['required']+entry['required']}
ENTITY_TYPES={branch['properties']['ref']['allOf'][1]['properties']['type']['const'] for branch in D['Entity']['oneOf'] if 'properties' in branch}
def time_value(t):
 if t['kind']=='date':return ('date',t['calendarRef'],dt.date.fromisoformat(t['value']))
 return ('instant',None,dt.datetime.fromisoformat(t['value'].replace('Z','+00:00')))
def order(a,b):
 x,y=time_value(a),time_value(b);require(x[:2]==y[:2],'incomparable temporal bounds');require(x[2]<=y[2],'reversed temporal bounds')
def walk(x):
 if isinstance(x,dict):
  yield x
  for v in x.values():yield from walk(v)
 elif isinstance(x,list):
  for v in x:yield from walk(v)
def validate_times(x):
 for d in walk(x):
  if d.get('kind')=='interval' and 'start' in d and 'end' in d:order(d['start'],d['end'])
  if d.get('kind')=='uncertain' and 'earliest' in d and 'latest' in d:order(d['earliest'],d['latest'])
def unique(items, message):require(len(items)==len(set(items)),message)
def validate_snapshot(x,registry=REGISTRY):
 validator('Snapshot').validate(x)
 ids=[key(e['ref']) for e in x['entities']];known=dict(zip(ids,x['entities']));unique(ids,'duplicate entity');require(all(i[0]==x['namespaceId'] for i in ids),'foreign namespace')
 def check(r):require(key(r) in known,'dangling reference');return known[key(r)]
 for collection in ('events','relations','bindings','evidence','assertions'):
  unique([v['id'] for v in x[collection]],'duplicate '+collection)
 unique([(key(r['subject']),r['property']) for r in x['resolutions']],'duplicate resolution')
 unique([c['key'] for c in x['capabilities']],'duplicate capability')
 unique([(c['sourceInstanceId'],c['scope']) for c in x['coverage']],'duplicate coverage')
 evid={e['id']:e for e in x['evidence']}; assertions={a['id']:a for a in x['assertions']}
 for collection in ('entities','events','relations','bindings','assertions','resolutions'):
  for e in x[collection]:
   for v in walk(e):
    if set(v)=={'namespaceId','type','id'}:check(v)
   require(set(e.get('evidenceRefs',[]))<=evid.keys(),'missing evidence')
 for e in x['entities']:
  subvalidate(type_schema(e,registry),e['data']); d=e['data'];state=d.get('state',{})
  require(not(state.get('execution') in ('active','pending','paused') and state.get('outcome') not in (None,'unknown')),'active execution with final outcome')
  if e['ref']['type']=='work.stage-instance':
   require(d['subject']['type'] in {'work.requirement','work.defect','work.incident','work.improvement','work.change','work.task'} or check(d['subject']).get('baseType')=='work.requirement','stage subject not work item')
  if e['ref']['type']=='artifact.version':require(d['artifactRef']['type']=='artifact.document','invalid artifact parent')
  if e['ref']['type']=='delivery.deployment' and 'environmentRef' in d:require(d['environmentRef']['type']=='delivery.environment','invalid deployment environment')
  if 'startedAt' in d and 'endedAt' in d and all(d[k]['kind'] in ('date','instant') for k in ('startedAt','endedAt')):order(d['startedAt'],d['endedAt'])
 external=[]
 for b in x['bindings']:
  if b['state']=='active':
   a=b['externalIdentity'];external.append(tuple(a.get(k,'') for k in ('sourceInstanceId','resourceType','resourceScope','externalId','incarnation')))
 unique(external,'duplicate active source identity')
 graph={}
 for r in x['relations']:
  if r['type']=='responsible_for':require(r['from']['type'] in ('core.person','core.team'),'responsibility principal invalid');require(bool(r.get('role')),'responsibility role missing')
  if r['type']=='contains':graph.setdefault(key(r['from']),[]).append(key(r['to']))
  if r['type']=='version_of':require(r['from']['type']=='artifact.version' and r['to']['type']=='artifact.document','version relation invalid')
 visiting=set();done=set()
 def dfs(n):
  require(n not in visiting,'containment cycle')
  if n in done:return
  visiting.add(n)
  for z in graph.get(n,[]):dfs(z)
  visiting.remove(n);done.add(n)
 for n in graph:dfs(n)
 def property_schema(subject,prop):
  e=check(subject);schema=type_schema(e,registry)
  for part in prop.split('.'):
   if '$ref' in schema:schema=D[schema['$ref'].split('/')[-1]]
   properties=schema.get('properties',{});require(part in properties,'unregistered assertion property');schema=properties[part]
  return schema
 def value_at(data,prop):
  for part in prop.split('.'):
   if not isinstance(data,dict) or part not in data:return False,None
   data=data[part]
  return True,data
 for a in x['assertions']:
  subvalidate(property_schema(a['subject'],a['property']),a['value'])
  if a['formation'] in ('mapped','derived'):require(a.get('ruleRef') and a.get('ruleVersion'),'mapping or derivation missing version')
 for r in x['resolutions']:
  e=check(r['subject']); prop=r['property'];schema=property_schema(r['subject'],prop);chosen=r['selectedAssertions'];competing=r.get('competingAssertions',[])
  unique(chosen+competing,'duplicate assertion selection');require(set(chosen+competing)<=assertions.keys(),'missing assertion')
  for i in chosen+competing:
   a=assertions[i];require(a['subject']==r['subject'] and a['property']==prop,'assertion mismatch')
  if r['state']=='resolved':
   require(bool(chosen) and 'value' in r,'resolution missing value/evidence');subvalidate(schema,r['value'])
   require(all(assertions[i]['formation']!='inferred' and assertions[i]['value']==r['value'] for i in chosen),'invalid resolved value')
   if e['ref']['type'].startswith(('work.','schedule.','delivery.','governance.','quality.')):require(all(assertions[i]['authority']=='enterprise' for i in chosen),'non-enterprise formal authority forbidden')
   present,value=value_at(e['data'],prop);require(present and value==r['value'],'entity/resolution divergence')
  else:
   require('value' not in r and not chosen,'unresolved value')
   present,_=value_at(e['data'],prop);require(not present,'unresolved property still materialized')
  q=r.get('quality')
  if q:
   if q['access']=='denied':require(r['state']=='unknown' and not chosen and not competing and 'value' not in r,'denied resolution leaked value or evidence')
   if r['state']=='resolved':require(q['availability']=='present' and q['consistency']!='conflicting','resolved quality inconsistent')
   if r['state']=='absent':require(q['availability']=='absent','absence quality inconsistent')
   if r['state']=='conflicting':require(q['consistency']=='conflicting','conflict quality inconsistent')
 for event in x['events']:
  if event['detection']!='legacy-fixture':
   require(event.get('arrival') in ('live','backfill'),'event arrival missing')
   require(bool(event.get('sourceRefs')) and bool(event.get('evidenceRefs')),'event evidence missing')
   if event['detection']=='snapshot-diff':require(event['occurredAt']['kind'] in ('uncertain','unknown'),'snapshot diff cannot invent precise occurrence')
 validate_times(x)
 return True
