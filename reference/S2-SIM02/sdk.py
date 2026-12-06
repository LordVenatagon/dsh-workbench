"""Small SDK slice. Trusted configuration is supplied by test harness, not source records."""
from copy import deepcopy
from validate import validate_snapshot,require
from exchange import Store,COLLECTIONS,record_key,digest
from semantic import normalize
NOW='2026-12-01T01:00:00Z'
def ref(ns,t,id):return {'namespaceId':ns,'type':t,'id':id}
def source(s,id,rev,typ='record'):return {'sourceInstanceId':s,'resourceType':typ,'externalId':id,'revision':str(rev)}
def rule(s,t,status,state,extra=None):return {'id':s+':'+t+':'+status+':'+str(extra or {}),'version':'1','scope':{'sourceInstanceId':s,'workItemType':t,'lifecycleVersion':'1'},'match':{'status':status,**(extra or {})},'state':state,'evidenceRefs':['synthetic-review'],'review':'approved'}
PUBLIC=[rule('jira','work.requirement','DOING',{'phase':'implementation','execution':'active','completion':'not-complete'}),rule('jira','work.defect','CLOSED',{'execution':'ended','outcome':'success'},{'resolution':'FIXED'}),rule('jira','work.defect','CLOSED',{'execution':'ended','outcome':'duplicate'},{'resolution':'DUPLICATE'})]
CUSTOM=[rule('custom','work.requirement','DOING',{'phase':'verification','execution':'active'}),rule('custom','work.defect','CLOSED',{'execution':'ended','outcome':'cancelled'})]
DEPLOY=[rule('jenkins','delivery.deployment','RUNNING',{'execution':'active'}),rule('jenkins','delivery.deployment','SUCCESS',{'execution':'ended','outcome':'success'})]
class Adapter:
 def __init__(self,ns,s,platform,rules,approvals):self.ns=ns;self.s=s;self.platform=platform;self.rules=deepcopy(rules);self.approvals=set(approvals);self.cache=[];self.diags=[]
 def collect(self):
  rows=[];cursor=0;revision=None;seen=set()
  while cursor is not None:
   require(cursor not in seen,'pagination loop');seen.add(cursor);p=self.platform.read(cursor)
   if p['status']==403:self.cache=[];return 'forbidden'
   if p['status']!=200:return 'error'
   if p['schema']!=1:self.diags.append('schema-drift');return 'error'
   if revision is not None and revision!=p['revision']:return 'partial'
   revision=p['revision'];rows+=p['items'];cursor=p['next']
   if not p['complete']:return 'partial'
  require(len({r['id'] for r in rows})==len(rows),'duplicate source records');self.cache=rows;return 'complete'
 def make(self,root_source='jira'):
  out=[];rels=[];bindings=[];ev=[];ass=[];res=[]
  def add(t,id,data,r,typ='record'):
   rr=ref(self.ns,t,self.s+':'+id);sr=source(self.s,r['id'],r['revision'],typ);out.append({'ref':rr,'revision':str(r['revision']),'sourceRefs':[sr],'data':data});bindings.append({'id':self.s+':'+typ+':'+id,'canonicalRef':rr,'externalIdentity':{**sr,'externalId':id},'state':'active','evidenceRefs':[]});return rr,sr
  for r in self.cache:
   t='delivery.deployment' if r['kind']=='deployment' else 'work.'+r['kind'];scope={'sourceInstanceId':self.s,'workItemType':t,'lifecycleVersion':'1'};n=normalize(scope,r,self.rules,self.approvals);st={**n['state'],'sourceState':r['status']};d={'title':r['title'],'state':st}
   if n['diagnostic']:self.diags.append((r['id'],n['diagnostic']))
   if t=='delivery.deployment':d['subject']=ref(self.ns,'work.requirement',root_source+':'+r['parent']);d['environmentRef']=ref(self.ns,'delivery.environment',self.s+':env:'+r['environment'])
   else:d['displayId']=r['id']
   rr,sr=add(t,r['id'],d,r)
   eid=self.s+':e:'+r['id']+':'+str(r['revision']);ev.append({'id':eid,'source':sr,'observedAt':NOW})
   for prop,val in n['state'].items():
    aid=eid+':'+prop;ass.append({'id':aid,'subject':rr,'property':'state.'+prop,'value':val,'formation':'mapped','authority':'enterprise','evidenceRefs':[eid],'observedAt':NOW,'ruleRef':','.join(n['rules']),'ruleVersion':'1'});res.append({'subject':rr,'property':'state.'+prop,'state':'resolved','value':val,'selectedAssertions':[aid],'policyRef':self.s+':state','policyVersion':'1'})
   if 'plan' in r:add('schedule.milestone',r['id']+':plan',{'subject':rr,'semanticKey':'delivery','currentPlan':{'kind':'date','value':r['plan'],'calendarRef':'sim-calendar'}},r,'milestone')
   if t=='work.defect' and r.get('parent'):rels.append({'id':self.s+':rel:'+r['id'],'type':'related_to','from':rr,'to':ref(self.ns,'work.requirement',self.s+':'+r['parent']),'sourceRefs':[sr]})
   if t=='delivery.deployment' and not any(e['ref']==d['environmentRef'] for e in out):add('delivery.environment','env:'+r['environment'],{'title':r['environment']},r,'environment')
  return dict(entities=out,relations=rels,bindings=bindings,evidence=ev,assertions=ass,resolutions=res)
class Runtime:
 def __init__(self,ns,adapters):self.ns=ns;self.adapters=adapters;self.epoch=0;self.store=None;self.previous_access={};self.events={};self.watermarks={};self.event_evidence={}
 def sync(self):
  status={a.s:a.collect() for a in self.adapters}; revoked=any((v=='forbidden')!=(self.previous_access.get(k)=='forbidden') for k,v in status.items());self.previous_access=status
  if revoked:self.epoch+=1
  old=self.store.read() if self.store else None
  x={c:[] for c in COLLECTIONS};x.update(protocolVersion='1.0.0-rc.2',namespaceId=self.ns,workspaceId='sim',accessEpoch=str(self.epoch),revision=0 if old is None or revoked else old['revision']+1,generatedAt=NOW)
  for a in self.adapters:
   x['coverage'].append({'sourceInstanceId':a.s,'scope':'all','state':status[a.s]});x['capabilities'].append({'key':a.s+'.read','platform':'supported','access':'denied' if status[a.s]=='forbidden' else 'allowed','implementation':'ready','health':'ready' if status[a.s]=='complete' else 'error','coverage':status[a.s]})
   for c,vs in a.make().items():x[c]+=vs
  # Fail closed for dependent records referencing inaccessible entities, recursively.
  from validate import walk,key
  while True:
   ids={key(e['ref']) for e in x['entities']}; kept=[e for e in x['entities'] if all(key(v) in ids for v in walk(e['data']) if set(v)=={'namespaceId','type','id'})]
   if len(kept)==len(x['entities']):break
   x['entities']=kept
  ids={key(e['ref']) for e in x['entities']}
  for c in ('relations','bindings','assertions','resolutions'):
   x[c]=[e for e in x[c] if all(key(v) in ids for v in walk(e) if set(v)=={'namespaceId','type','id'})]
  used={i for a in x['assertions'] for i in a['evidenceRefs']};x['evidence']=[e for e in x['evidence'] if e['id'] in used]
  # Native audit events are collected only for complete, authorized sources.
  # First contact and reauthorization are historical backfill, not new notifications.
  for a in self.adapters:
   if status[a.s]=='forbidden':
    self.events={k:v for k,v in self.events.items() if not k.startswith(a.s+':')};self.event_evidence={k:v for k,v in self.event_evidence.items() if not k.startswith(a.s+':')};self.watermarks.pop(a.s,None)
   if status[a.s]!='complete':continue
   watermark=self.watermarks.get(a.s);audit=a.platform.audit()
   for h in audit:
    if watermark is not None and int(h['id'])<=watermark:continue
    before,after=h['before'],h['after'];t='delivery.deployment' if after['kind']=='deployment' else 'work.'+after['kind'];subject=ref(self.ns,t,a.s+':'+h['subject'])
    if key(subject) not in ids:continue
    changes=[]
    if before is None:changes.append(('created','创建'))
    else:
     if before.get('plan')!=after.get('plan'):changes.append(('rescheduled','计划调整'))
     if before.get('status')!=after.get('status'):changes.append(('state-changed','来源状态变化'))
    for typ,label in changes:
     eid=a.s+':audit:'+h['id']+':'+typ;sr=source(a.s,h['id'],h['id'],'audit');proof=eid+':evidence';self.event_evidence[proof]={'id':proof,'source':sr,'observedAt':NOW};self.events[eid]={'id':eid,'type':typ,'subject':subject,'occurredAt':{'kind':'instant','value':h['at']},'observedAt':NOW,'sourceRefs':[sr],'evidenceRefs':[proof],'detection':'native','arrival':'backfill' if watermark is None else 'live','label':label}
   self.watermarks[a.s]=a.platform.rev
  x['events']=[v for v in self.events.values() if key(v['subject']) in ids]
  event_proofs={i for v in x['events'] for i in v['evidenceRefs']};x['evidence'] += [v for k,v in self.event_evidence.items() if k in event_proofs]
  validate_snapshot(x)
  if old is None:self.store=Store(x);return 'initial'
  if revoked:self.store.replace_authorized(x);return 'revoked'
  mutations=[]
  for c in COLLECTIONS:
   a={record_key(c,v):v for v in old[c]};b={record_key(c,v):v for v in x[c]}
   for k in a.keys()-b.keys():mutations.append({'op':'remove','collection':c,'key':k,'reason':'evict'})
   for k,v in b.items():
    if a.get(k)!=v:mutations.append({'op':'put','collection':c,'key':k,'reason':'upsert','value':v})
  return self.store.apply({**{k:x[k] for k in ('protocolVersion','namespaceId','workspaceId','accessEpoch','revision')},'baseRevision':old['revision'],'commitId':digest(mutations)+':'+str(x['revision']),'cause':('backfill' if any(m['collection']=='events' and m['op']=='put' and m['value']['arrival']=='backfill' for m in mutations) else 'business'),'mutations':mutations})
