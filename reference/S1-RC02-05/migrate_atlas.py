"""Atlas fixture only. No claim that simulated source is an enterprise API."""
import json,sys,datetime as dt
from pathlib import Path
f=json.load(open(sys.argv[1])); name=sys.argv[2]; ns='atlas-fixture';base=dt.datetime.fromtimestamp(f['base']/1000,dt.timezone.utc);obs=(base+dt.timedelta(days=f['now'])).isoformat();entities=[];events=[];relations=[];bindings=[];evidence=[];index={};rowrefs={};scoperefs={};eventrefs={}
keys=['intake','assessment','design','implementation','verification','release']
def r(t,i):return {'namespaceId':ns,'type':t,'id':i}
def src(t,i):return {'sourceInstanceId':'atlas-4.5.6-fixture','resourceType':t,'externalId':i}
def entity(t,i,d):
 x=r(t,i); assert (t,i) not in index,(t,i); rec={'ref':x,'revision':'fixture-2','sourceRefs':[src(t,i)],'data':d};entities.append(rec);index[t,i]=rec;return x
def get(x):return index[x['type'],x['id']]['data']
def date(n):return {'kind':'unknown','reason':'not-provided'} if n is None else {'kind':'date','value':(base+dt.timedelta(days=n)).date().isoformat(),'calendarRef':'atlas-fixture-calendar'}
def minute(n):return {'kind':'unknown','reason':'not-provided'} if n is None else {'kind':'instant','value':(base+dt.timedelta(minutes=int(n*1440+0.5))).isoformat()}
def rel(t,a,b,**extra):
 i=json.dumps([t,a['type'],a['id'],b['type'],b['id'],extra],ensure_ascii=False,sort_keys=True,separators=(',',':')); rec={'id':i,'type':t,'from':a,'to':b,'sourceRefs':[src('relation',i)],**extra};
 if not any(q['id']==i for q in relations):relations.append(rec)
def people(v):return v if isinstance(v,list) else [v] if v else []
def assign(subject,role,ids,**kw):
 for p in people(ids):
  if ('core.person',p) in index:rel('responsible_for',r('core.person',p),subject,role=role,**kw)
for a in f['data']:
 i=a['id']; ls=a.get('lifeState'); state={'sourceState':a['status'],'phase':keys[a['stage']]}
 if ls:state['execution']={'active':'active','paused':'paused','completed':'ended','cancelled':'ended'}[ls]
 if ls=='cancelled':state.update(outcome='cancelled',completion='not-complete')
 elif ls=='completed' or not ls and a['actual'][5] is not None:state['completion']='complete'
 else:state['completion']='not-complete'
 if a.get('risk'):state['condition']='blocked' if '受阻' in a['status'] else 'risk'
 root=entity('work.requirement',i,{'title':a['name'],'displayId':'REQ-'+i,'description':a['copy'],'groupLabel':a['group'],'state':state})
 latest={}
 for seq,z in enumerate(a.get('instances',[])):
  execution,outcome={'done':('ended','success'),'active':('active','unknown'),'pending':('pending','unknown'),'paused':('paused','unknown'),'returned':('ended','returned'),'cancelled':('ended','cancelled'),'skipped':('ended','skipped')}[z['state']]
  stage=entity('work.stage-instance',z['id'],{'subject':root,'semanticKey':keys[z['phase']],'sequence':seq,'state':{'sourceState':z['state'],'execution':execution,'outcome':outcome},'startedAt':date(z['start']),'endedAt':date(z['end'])})
  latest[z['phase']]=entity('schedule.milestone',z['id']+'/end',{'subject':stage,'semanticKey':keys[z['phase']]+'.end','currentPlan':date(z['due']),'actual':date(z['end']) if z['state']=='done' else date(None)})
 if not a.get('instances'):
  for j,k in enumerate(keys):latest[j]=entity('schedule.milestone',i+'/legacy/'+str(j),{'subject':root,'semanticKey':k+'.end','currentPlan':date(a['plan'][j]),'actual':date(a['actual'][j])})
 for n,c in enumerate(dict(f['changes']).get(i,[])):
  target=latest[c['i']];entity('schedule.revision',i+'/revision/'+str(n),{'subject':target,'previous':date(c['a']),'next':date(c['b']),'effectiveAt':date(c['d']),'description':c['note']})
 if a.get('forecast') and 5 in latest:
  get(latest[5])['forecast']={'kind':'interval','start':date(a['forecast'][0]),'end':date(a['forecast'][1])}
 if a.get('risk'):entity('governance.risk',i+'/risk',{'subject':root,'riskType':'source-risk','severity':'attention','state':{'sourceState':a['status'],'condition':state['condition']}})
for i,p in f['peopleDirectory'].items():entity('core.person',i,{'title':p['name'],'teamLabel':p['team']})
for i,n in f['systemNames'].items():
 if i!='shared':entity('core.system',i,{'title':n})
for a in f['artifacts']:
 d={'subject':r('work.requirement',a['req']),'title':a['title'],'semanticKey':keys[a['phase']],'mediaType':a['kind'],'audience':'shared' if a['system']=='shared' else 'system'}
 if a['system']!='shared':d['systemRef']=r('core.system',a['system'])
 doc=entity('artifact.document',a['id'],d);assign(doc,'文档负责人',a.get('owner'));assign(doc,'评审人',a.get('reviewer'))
 for v in a['versions']:
  vref=entity('artifact.version',a['id']+'/'+v['v'],{'artifactRef':doc,'versionLabel':v['v'],'occurredAt':date(v['d']),'state':{'sourceState':v['state']}});rel('version_of',vref,doc)
for s in f['scopes']:
 root=r('work.requirement',s['reqId']);d={'title':s['name'],'subject':root,'scopeKind':s['kind'],'description':s['summary'],'state':{'sourceState':s['status']},'windowStart':minute(s.get('start')),'windowEnd':minute(s.get('end'))}
 if 'stage' in s:d['semanticKey']=keys[s['stage']]
 if s.get('system') in f['systemNames'] and s['system']!='shared':d['systemRef']=r('core.system',s['system'])
 if s.get('blocking'):d['state']['condition']='blocked'
 scope=entity('work.scope',s['id'],d);scoperefs[s['id']]=scope
 if s['kind']=='activity' and s['short'].startswith('BUG-'):
  bug=entity('work.defect',s['id'],{'title':s['name'],'displayId':s['short'],'subject':root,'description':s['summary'],'state':d['state']});rel('contains',scope,bug);assign(bug,'修复负责人',f['bugPeople'].get(s['short'],[None,None])[0]);assign(bug,'验证负责人',f['bugPeople'].get(s['short'],[None,None])[1])
for s in f['scopes']:
 scope=scoperefs[s['id']]; root=r('work.requirement',s['reqId']);
 if s['kind']=='stage':rel('contains',root,scope)
 for row in s['rows']:
  rid=row['id']; child=row.get('child'); art=row.get('artifact'); bugid=s['id'] if ('work.defect',s['id']) in index else None
  if child and child in scoperefs:
   rel('contains',scope,scoperefs[child]);target=r('work.defect',child) if ('work.defect',child) in index else scoperefs[child]
  elif art and ('artifact.document',art) in index:target=r('artifact.document',art)
  elif bugid and (rid.endswith('-state') or '-event-' in rid):target=r('work.defect',bugid)
  else:
   d={'title':row['name'],'subject':root,'state':{'sourceState':row['status']},'description':row.get('impact','') or ''}
   if row.get('blocking'):d['state']['condition']='blocked'
   if row.get('system') in f['systemNames'] and row['system']!='shared':d['systemRefs']=[r('core.system',row['system'])]
   target=entity('work.activity',s['id']+'/'+rid,d);rel('contains',scope,target)
  rowrefs[s['id'],rid]=target
  role,ids=row['assignment'];assign(target,role,ids,contextRefs=[scope])
  # Child rows repeat the child's status trajectory: retain only independent leaf periods.
  if not child:
   for n,z in enumerate(row['segments']):
    entity('work.status-period',s['id']+'/'+rid+'/period/'+str(n),{'subject':target,'title':z['label'],'interval':{'kind':'interval','start':minute(z['a']),'end':minute(z['b'])},'planned':bool(z['plan']),'sourceCategory':z['kind']})
for rid,p in f['requirementPeople'].items():
 if ('work.requirement',rid) not in index:continue
 root=r('work.requirement',rid);assign(root,'需求负责人',p.get('owner'));assign(root,'需求提出人',p.get('requester'))
 for i,ids in enumerate(p.get('phases',[])):assign(root,'阶段负责人',ids,semanticKey=keys[i])
for s in f['scopes']:
 if s.get('system') in f['systemPeople'] and 'stage' in s:assign(scoperefs[s['id']],'系统阶段负责人',f['systemPeople'][s['system']].get(str(s['stage'])))
for e in f['events']:
 related=[]
 for v in dict(f['refs']).get(e['id'],[]):
  target=rowrefs.get((v['scope'],v['row'])) or scoperefs.get(v['scope'])
  if target and target not in related:related.append(target)
 events.append({'id':e['id'],'type':'atlas.legacy.'+e['kind'],'subject':r('work.requirement',e['req']),'related':related,'occurredAt':date(e['d']),'observedAt':obs,'sourceRefs':[src('legacy-event',e['id'])],'detection':'legacy-fixture','label':e['name'],'description':e.get('desc') or ''})
for e in entities:
 b=e['sourceRefs'][0];bindings.append({'id':json.dumps([b['resourceType'],b['externalId']],ensure_ascii=False),'canonicalRef':e['ref'],'externalIdentity':b,'state':'active','evidenceRefs':[]})
snap={'protocolVersion':'1.0.0-rc.2','namespaceId':ns,'workspaceId':name,'accessEpoch':'fixture-only','revision':1,'generatedAt':obs,'coverage':[{'sourceInstanceId':'atlas-4.5.6-fixture','scope':name,'state':'partial'}],'entities':entities,'relations':relations,'bindings':bindings,'evidence':evidence,'assertions':[],'resolutions':[],'events':events,'capabilities':[]}
Path('fixtures/'+name+'.json').write_text(json.dumps(snap,ensure_ascii=False,separators=(',',':'))+'\n')
Path('atlas-mapping/'+name+'-projection-links.json').write_text(json.dumps({'rows':[{'scope':k[0],'row':k[1],'subject':v} for k,v in rowrefs.items()],'events':f['refs']},ensure_ascii=False))
from collections import Counter
print(name,len(entities),len(relations),len(events),dict(Counter(e['ref']['type'] for e in entities)))
