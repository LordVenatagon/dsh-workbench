"""Reference mapper and atomic checkpoint. Synthetic trusted sources; no production auth."""
import sqlite3,json
from copy import deepcopy
from exchange import COLLECTIONS,canonical
from validate import validate_snapshot,walk,key,require
from sdk import ref,source
NS='sim-enterprise'
def R(s,t,i):return ref(NS,t,s+':'+i)
def instant(v):return {'kind':'instant','value':v}
def date(v):return {'kind':'date','value':v,'calendarRef':'sim-calendar'}
PHASE={'DES':'design','DEV':'implementation'}
FLOW={'DESIGN':('design','active'),'BUILD':('implementation','active'),'QA':('verification','active'),'SHIP':('release','active'),'ACCEPT':('acceptance','active'),'DONE':('closure','ended')}
RUN={'WIP':{'execution':'active'},'HOLD':{'execution':'paused'},'OK':{'execution':'ended','outcome':'success'},'EXEC':{'execution':'active'},'RETURN':{'execution':'ended','outcome':'returned'},'PASS':{'execution':'ended','outcome':'success'},'RUNNING':{'execution':'active'},'SUCCESS':{'execution':'ended','outcome':'success'},'running':{'execution':'active'},'done':{'execution':'ended','outcome':'success'},'OPEN':{'execution':'active'},'FIXED':{'execution':'ended','outcome':'success'}}
TYPES={'demand':'work.requirement','phase_run':'work.stage-instance','application':'core.system','staff':'core.person','test_run':'work.stage-instance','bug':'work.defect','target':'delivery.environment','job_run':'delivery.deployment','acceptance':'quality.verification','file':'artifact.document','session':'agent.activity'}
def entity_ref(s,row):return R(s,TYPES[row['table']],row['key'])
def demand(i):return R('demand','work.requirement',i)

def project(checkpoint, now):
    out={c:[] for c in COLLECTIONS};out.update(protocolVersion='1.0.0-rc.2',namespaceId=NS,workspaceId='sim02',accessEpoch=str(checkpoint['epoch']),revision=checkpoint['revision'],generatedAt=now)
    def add(s,row,t,id,data,kind=None):
        rr=R(s,t,id);sr=source(s,row['key'],row['rev'],kind or row['table']); out['entities'].append({'ref':rr,'revision':str(row['rev']),'sourceRefs':[sr],'data':data});out['bindings'].append({'id':s+':binding:'+t+':'+id,'canonicalRef':rr,'externalIdentity':{**sr,'resourceType':kind or row['table'],'externalId':id},'state':'active','evidenceRefs':[]});return rr,sr
    def rel(s,row,typ,f,to,id=None,**extra):out['relations'].append({'id':s+':rel:'+(id or row['key'])+':'+typ,'type':typ,'from':f,'to':to,'sourceRefs':[source(s,row['key'],row['rev'],row['table'])],**extra})
    def times(d,row,begin,end):
        if row.get(begin):d['startedAt']=instant(row[begin])
        if row.get(end):d['endedAt']=instant(row[end])
    for s,status in checkpoint['status'].items():
        out['coverage'].append({'sourceInstanceId':s,'scope':'all','state':status})
        out['capabilities'].append({'key':s+'.read','platform':'supported','access':'denied' if status=='forbidden' else ('allowed' if status=='complete' else 'unknown'),'implementation':'ready','health':'ready' if status=='complete' else 'stale','coverage':status})
    for s,cache in checkpoint['cache'].items():
        for row in cache['rows']:
            k=row['key'];table=row['table'];t=TYPES.get(table);title=row.get('caption',row.get('name',row.get('summary',k)))
            if table=='assignment':
                extra={'role':row['role'],'validFrom':instant(row['since'])}
                if 'until' in row:extra['validTo']=instant(row['until'])
                rel(s,row,'responsible_for',R(s,'core.person',row['staff']),demand(row['demand']),**extra);continue
            d={'title':title}
            if table=='demand':
                state={'sourceState':row['flow']}; m=FLOW.get(row['flow'])
                if m:state.update(phase=m[0],execution=m[1],completion='complete' if row['flow']=='DONE' else 'not-complete')
                d.update(displayId=k,state=state)
                if row.get('closed') and row['flow']=='DONE':d['completedAt']=instant(row['closed'])
            elif table=='phase_run':
                d.update(subject=demand(row['demand']),semanticKey=PHASE.get(row['phase'],'unknown'),sequence=row['round'],state={**RUN.get(row['flag'],{}),'sourceState':row['flag']});times(d,row,'opened','closed')
            elif table=='test_run':
                d.update(subject=demand(row['ticket']),semanticKey='verification',sequence=row['attempt'],state={**RUN.get(row['result'],{}),'sourceState':row['result']});times(d,row,'begin','finish')
            elif table=='bug':d.update(subject=demand(row['ticket']),displayId=k,state={**RUN.get(row['resolution'],{}),'sourceState':row['resolution']})
            elif table=='job_run':
                d.update(subject=demand(row['ticket']),environmentRef=R(s,'delivery.environment',row['target']),state={**RUN.get(row['result'],{}),'sourceState':row['result']});times(d,row,'start','end')
                if row.get('invalidated'):d['state']['validity']='revoked'
            elif table=='acceptance':d.update(subject=demand(row['ticket']),state={**RUN.get(row['result'],{}),'sourceState':row['result']});times(d,row,'begin','finish')
            elif table=='file':d.update(subject=demand(row['ticket']),semanticKey='design',audience='shared')
            elif table=='session':d.update(subject=R('demand','work.stage-instance',row['phase_run']),sessionRef=k,state={**RUN.get(row['run'],{}),'sourceState':row['run']});times(d,row,'started','ended')
            rr,sr=add(s,row,t,k,d)
            eid=s+':record:'+k+':'+str(row['rev']);out['evidence'].append({'id':eid,'source':sr,'observedAt':cache['at']})
            # The simulator's source configuration is trusted, not claims made by raw rows.
            authority='agent' if table=='session' else 'enterprise'
            for prop,val in d.get('state',{}).items():
                aid=eid+':'+prop; assertion={'id':aid,'subject':rr,'property':'state.'+prop,'value':val,'formation':'observed' if prop=='sourceState' else 'mapped','authority':authority,'evidenceRefs':[eid],'observedAt':cache['at']}
                if prop!='sourceState':assertion.update(ruleRef='sim02:'+table+':'+prop,ruleVersion='1')
                out['assertions'].append(assertion);out['resolutions'].append({'subject':rr,'property':'state.'+prop,'state':'resolved','value':val,'selectedAssertions':[aid],'policyRef':'sim02-source-authority','policyVersion':'1'})
            if table=='demand':
                plans=[h for h in cache['audit'] or [] if h['after']['key']==k and (h['before'] or {}).get('due')!=h['after'].get('due')]; md={'subject':rr,'semanticKey':'delivery','currentPlan':date(row['due'])}
                if plans and plans[0]['before'] is None:md['originalPlan']=date(plans[0]['after']['due'])
                mr,_=add(s,row,'schedule.milestone',k+':delivery',md,'milestone')
                for h in plans:
                    if h['before'] and h['before'].get('due'):
                        hr={**h['after'],'rev':h['seq']};add(s,hr,'schedule.revision',k+':plan:'+str(h['seq']),{'subject':mr,'previous':date(h['before']['due']),'next':date(h['after']['due']),'effectiveAt':instant(h['at'])},'plan-revision')
            if table=='job_run':
                rel(s,row,'related_to',rr,R('demand','core.system',row['app']))
                for fld,kind in [('rollback_of','reverts'),('retry_of','retries')]:
                    if row.get(fld):rel(s,row,kind,rr,R(s,t,row[fld]))
            if table=='phase_run' and row['round']>1:rel(s,row,'retries',rr,R(s,t,'dev1'))
            if table=='test_run' and row['attempt']>1:rel(s,row,'retries',rr,R(s,t,'T1'))
            if table=='file':
                for version in cache.get('versions',{}).get(k,[]):add(s,version,'artifact.version',k+':'+version['version_key'],{'artifactRef':rr,'versionLabel':version['version'],'occurredAt':instant(version['published'])},'file-version')
    # Remove dependent objects/relations when source is inaccessible. Never copy invisible facts into canonical view.
    while True:
        ids={key(e['ref']) for e in out['entities']}; kept=[e for e in out['entities'] if all(key(v) in ids for v in walk(e['data']) if set(v)=={'namespaceId','type','id'})]
        if len(kept)==len(out['entities']):break
        out['entities']=kept
    for col in ('relations','bindings','assertions','resolutions'):
        out[col]=[v for v in out[col] if all(key(r) in ids for r in walk(v) if set(r)=={'namespaceId','type','id'})]
    out['events']=[v['event'] for v in checkpoint['events'].values() if key(v['event']['subject']) in ids]
    out['evidence'] += [v['evidence'] for v in checkpoint['events'].values() if key(v['event']['subject']) in ids]
    used={i for col in ('assertions','events','relations','bindings') for v in out[col] for i in v.get('evidenceRefs',[])};out['evidence']=[e for e in out['evidence'] if e['id'] in used]
    validate_snapshot(out);return out

class Runtime:
    """Persist source cache, audit watermarks and canonical snapshot in one SQLite transaction."""
    def __init__(self,path):
        self.db=sqlite3.connect(path);self.db.execute('CREATE TABLE IF NOT EXISTS checkpoint (id INTEGER PRIMARY KEY CHECK(id=1), payload TEXT NOT NULL)');self.db.commit()
    def read(self):
        row=self.db.execute('SELECT payload FROM checkpoint WHERE id=1').fetchone();return json.loads(row[0]) if row else None
    def sync(self,sources,now,fail_before_commit=False):
        self.db.execute('BEGIN IMMEDIATE')
        try:
            old=self.read();cp=deepcopy(old) if old else {'revision':-1,'epoch':0,'cache':{},'events':{},'status':{}}
            cp['revision']+=1; cp.pop('snapshot',None)
            for src in sources:
                s=src.name; packet=src.read();status=packet['status'];prior=cp['cache'].get(s);previous_status=cp['status'].get(s);cp['status'][s]=status
                if (status=='forbidden')!=(previous_status=='forbidden'):cp['epoch']+=1
                if status=='forbidden':
                    cp['cache'].pop(s,None);cp['events']={k:v for k,v in cp['events'].items() if v['event']['sourceRefs'][0]['sourceInstanceId']!=s};continue
                if status!='complete':continue
                require(len({r['key'] for r in packet['rows']})==len(packet['rows']),'duplicate source identity')
                if prior:
                    require(packet['rev']>=prior['rev'],'source revision regressed')
                    if packet['rev']==prior['rev']:require(packet['rows']==prior['rows'] and packet['audit']==prior['audit'],'same source revision conflict')
                if packet['audit'] is not None:
                    require([h['seq'] for h in packet['audit']]==list(range(1,packet['rev']+1)),'native audit sequence gap')
                    latest={}
                    for h in packet['audit']:
                        a=h['after']; require(h['before']==latest.get(a['key']) and a['rev']==h['seq'],'audit history inconsistent');latest[a['key']]=a
                    require(latest=={r['key']:r for r in packet['rows']},'audit and snapshot disagree')
                def event(id,row,typ,occurred,arrival,detection,seq,detail=None):
                    if row['table'] not in TYPES:return
                    sr=source(s,id,seq,'audit' if detection=='native' else 'observation');proof=id+':proof';v={'id':id,'type':typ,'subject':entity_ref(s,row),'occurredAt':occurred,'observedAt':now,'sourceRefs':[sr],'evidenceRefs':[proof],'detection':detection,'arrival':arrival,'label':typ}
                    if detail:v['description']=detail
                    cp['events'][id]={'event':v,'evidence':{'id':proof,'source':sr,'observedAt':now}}
                if packet['audit'] is not None:
                    for h in packet['audit']:
                        if prior and h['seq']<=prior['rev']:continue
                        b,a=h['before'],h['after'];changes=[]
                        if b is None:changes=['created']
                        else:
                            for field,typ in [('due','rescheduled'),('flag','state-changed'),('flow','state-changed'),('result','state-changed'),('resolution','state-changed'),('run','state-changed'),('invalidated','result-invalidated')]:
                                if b.get(field)!=a.get(field):changes.append(typ)
                        for typ in sorted(set(changes)):event(s+':audit:'+str(h['seq'])+':'+typ,a,typ,instant(h['at']),'live' if prior else 'backfill','native',h['seq'], (b['due']+' → '+a['due']) if typ=='rescheduled' else None)
                else:
                    packet['versions']=deepcopy(prior.get('versions',{})) if prior else {}
                    prev={r['key']:r for r in prior['rows']} if prior else {}
                    for row in packet['rows']:
                        b=prev.get(row['key']); versions=packet['versions'].setdefault(row['key'],[])
                        if row['table']=='file' and not any(v['version_key']==row['version_key'] for v in versions):versions.append(deepcopy(row))
                        if b and b['version_key']!=row['version_key']:event(s+':diff:'+row['key']+':'+str(b['rev'])+':'+str(row['rev']),row,'artifact-version-observed',{'kind':'uncertain','earliest':instant(prior['at']),'latest':instant(packet['at'])},'live','snapshot-diff',row['rev'])
                cp['cache'][s]=packet
            cp['snapshot']=project(cp,now)
            if fail_before_commit:raise RuntimeError('injected before commit')
            self.db.execute('INSERT OR REPLACE INTO checkpoint VALUES (1,?)',(canonical(cp),));self.db.commit();return deepcopy(cp['snapshot'])
        except BaseException:self.db.rollback();raise
    def close(self):self.db.close()
