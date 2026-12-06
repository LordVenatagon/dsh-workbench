import json
from pathlib import Path
D={}
def ref(n):return {'$ref':'#/$defs/'+n}
def s():return {'type':'string','minLength':1}
def enum(*v):return {'enum':list(v)}
def arr(x):return {'type':'array','items':x}
def obj(p,r=()):return {'type':'object','properties':p,'required':list(r),'additionalProperties':False}
def union(*v):return {'oneOf':list(v)}
def tag(k,p,r=()):return obj({'kind':{'const':k},**p},['kind',*r])
def add(n,p,r=()):D[n]=obj(p,r)
I=s(); R=ref('EntityRef'); T=ref('TimeFact'); A=arr(I); RA=arr(R); TS={'type':'string','format':'date-time'}; N={'type':'integer','minimum':0}
add('EntityRef',{'namespaceId':I,'type':I,'id':I},['namespaceId','type','id'])
add('SourceRef',{'sourceInstanceId':I,'resourceType':I,'resourceScope':I,'externalId':I,'incarnation':I,'revision':I},['sourceInstanceId','resourceType','externalId'])
D['TimePoint']=union(tag('date',{'value':{'type':'string','format':'date'},'calendarRef':I},['value','calendarRef']),tag('instant',{'value':TS},['value']))
D['TimeFact']=union(ref('TimePoint'),tag('interval',{'start':ref('TimePoint'),'end':ref('TimePoint')},['start','end']),tag('open-interval',{'start':ref('TimePoint')},['start']),tag('uncertain',{'earliest':ref('TimePoint'),'latest':ref('TimePoint')},['earliest','latest']),tag('unknown',{'reason':enum('not-provided','not-synced','unsupported','unavailable','insufficient-precision','not-applicable')},['reason']))
add('State',{'phase':I,'execution':enum('pending','active','paused','ended','unknown'),'outcome':enum('success','failure','returned','cancelled','skipped','rejected','duplicate','unknown'),'condition':enum('normal','blocked','risk','unknown'),'completion':enum('not-complete','partial','complete','unknown'),'validity':enum('valid','revoked','expired','unknown'),'sourceState':I},[])
common={'title':I,'description':{'type':'string'},'state':ref('State')}
domains={
'work.requirement':({'displayId':I,'category':I,'groupLabel':I,'lifecycleRef':R,'createdAt':T,'completedAt':T},['title']),
'work.defect':({'displayId':I,'severity':I,'reproduction':{'type':'string'},'subject':R,'systemRefs':RA},['title']),
'work.incident':({'displayId':I,'impact':I},['title']),
'work.improvement':({'displayId':I},['title']),
'work.change':({'displayId':I},['title']),
'work.task':({'displayId':I},['title']),
'work.stage-definition':({'semanticKey':I,'definitionVersion':I},['title','semanticKey','definitionVersion']),
'work.lifecycle':({'definitionVersion':I,'stageRefs':RA,'mode':enum('defined','observed','hybrid')},['title','definitionVersion','stageRefs','mode']),
'work.stage-instance':({'subject':R,'definitionRef':R,'semanticKey':I,'startedAt':T,'endedAt':T,'sequence':N},['subject','semanticKey','state']),
'schedule.milestone':({'subject':R,'semanticKey':I,'originalPlan':T,'currentPlan':T,'actual':T,'forecast':T},['subject','semanticKey']),
'schedule.revision':({'subject':R,'previous':T,'next':T,'effectiveAt':T},['subject','previous','next']),
'core.organization':({},['title']),'core.team':({},['title']),'core.project':({},['title']),'core.person':({'avatarRef':I,'teamLabel':I},['title']),
'core.system':({},['title']),'core.component':({},['title']),
'work.activity':({'subject':R,'systemRefs':RA,'startedAt':T,'endedAt':T},['title','subject']),
'quality.verification':({'subject':R,'startedAt':T,'endedAt':T},['title','subject']),
'delivery.build':({'subject':R,'startedAt':T,'endedAt':T},['title','subject']),
'delivery.deployment':({'subject':R,'environmentRef':R,'startedAt':T,'endedAt':T},['title','subject']),
'delivery.environment':({},['title']),'delivery.release':({'subject':R,'startedAt':T,'endedAt':T},['title','subject']),
'artifact.document':({'subject':R,'semanticKey':I,'systemRef':R,'audience':enum('system','shared'),'mediaType':I},['title','subject']),'artifact.version':({'artifactRef':R,'versionLabel':I,'occurredAt':T},['artifactRef','versionLabel']),
'governance.risk':({'subject':R,'riskType':I,'severity':enum('info','attention','critical'),'raisedAt':T,'resolvedAt':T},['subject','severity']),
'governance.approval':({'subject':R},['title','subject']),
'agent.activity':({'subject':R,'sessionRef':I,'startedAt':T,'endedAt':T},['subject','sessionRef','state']),
'work.scope':({'subject':R,'scopeKind':enum('stage','system','activity'),'semanticKey':I,'systemRef':R,'windowStart':T,'windowEnd':T},['title','subject','scopeKind']),
'work.status-period':({'subject':R,'interval':T,'planned':{'type':'boolean'},'sourceCategory':I},['subject','interval','planned','title']),
'local.note':({'subject':R,'scope':{'const':'personal'},'text':I},['subject','scope','text'])}
for k,(p,r) in domains.items():add(k,{**common,**p},r)
D['Entity']=union(*[obj({'ref':{'allOf':[R,{'properties':{'type':{'const':k}}}]},'revision':I,'sourceRefs':{'type':'array','minItems':1,'items':ref('SourceRef')},'data':ref(k)},['ref','revision','sourceRefs','data']) for k in domains])
add('Relation',{'id':I,'type':enum('contains','belongs_to','responsible_for','implements','verifies','produces','depends_on','blocked_by','retries','reverts','related_to','version_of'),'from':R,'to':R,'contextRefs':RA,'role':I,'semanticKey':I,'validFrom':T,'validTo':T,'evidenceRefs':A,'sourceRefs':arr(ref('SourceRef'))},['id','type','from','to','sourceRefs'])
add('IdentityBinding',{'id':I,'canonicalRef':R,'externalIdentity':ref('SourceRef'),'state':enum('active','retired'),'evidenceRefs':A},['id','canonicalRef','externalIdentity','state','evidenceRefs'])
add('Evidence',{'id':I,'source':ref('SourceRef'),'observedAt':TS,'recordLocator':I,'ruleRef':I},['id','source','observedAt'])
add('Assertion',{'id':I,'subject':R,'property':I,'value':{},'formation':enum('observed','mapped','derived','inferred'),'authority':enum('enterprise','local','agent'),'evidenceRefs':{'type':'array','minItems':1,'items':I},'observedAt':TS,'ruleRef':I,'ruleVersion':I,'validTime':T},['id','subject','property','value','formation','authority','evidenceRefs','observedAt'])
add('Resolution',{'subject':R,'property':I,'state':enum('resolved','unknown','absent','conflicting'),'value':{},'selectedAssertions':A,'competingAssertions':A,'policyRef':I,'policyVersion':I},['subject','property','state','selectedAssertions','policyRef','policyVersion'])
add('Event',{'id':I,'type':I,'subject':R,'related':RA,'occurredAt':T,'observedAt':TS,'sourceRefs':arr(ref('SourceRef')),'evidenceRefs':A,'detection':enum('native','snapshot-diff','legacy-fixture'),'arrival':enum('live','backfill'),'label':I,'description':{'type':'string'},'severity':enum('info','attention','critical')},['id','type','subject','occurredAt','observedAt','sourceRefs','detection','label'])
add('Capability',{'key':I,'platform':enum('supported','unsupported','unknown'),'access':enum('allowed','partial','denied','unknown'),'implementation':enum('ready','partial','missing'),'health':enum('ready','stale','error','unknown'),'coverage':I},['key','platform','access','implementation','health','coverage'])
add('Coverage',{'sourceInstanceId':I,'scope':I,'state':enum('complete','partial','error','forbidden','unknown'),'cursor':I},['sourceInstanceId','scope','state'])
add('Snapshot',{'protocolVersion':{'const':'1.0.0-rc.2'},'namespaceId':I,'workspaceId':I,'accessEpoch':I,'revision':N,'generatedAt':TS,'coverage':arr(ref('Coverage')),'entities':arr(ref('Entity')),'relations':arr(ref('Relation')),'bindings':arr(ref('IdentityBinding')),'evidence':arr(ref('Evidence')),'assertions':arr(ref('Assertion')),'resolutions':arr(ref('Resolution')),'events':arr(ref('Event')),'capabilities':arr(ref('Capability'))},['protocolVersion','namespaceId','workspaceId','accessEpoch','revision','generatedAt','coverage','entities','relations','bindings','evidence','assertions','resolutions','events','capabilities'])
add('Delta',{'workspaceId':I,'accessEpoch':I,'baseRevision':N,'revision':N,'mutations':arr(obj({'op':enum('upsert','retire','retract','revoke','evict','correct','backfill','invalidate'),'target':R,'reason':I,'entity':ref('Entity')},['op','target','reason']))},['workspaceId','accessEpoch','baseRevision','revision','mutations'])
add('AgentBinding',{'sessionRef':I,'primarySubject':R,'contextRefs':RA,'relatedSubjects':RA,'contextPolicyRef':I},['sessionRef','primarySubject','contextRefs','contextPolicyRef'])
add('Feedback',{'id':I,'origin':enum('human','runtime','agent'),'adapterRef':I,'adapterVersion':I,'subjects':RA,'category':enum('semantic-error','missing-capability','incorrect-relation','stale-data','runtime-error','enhancement'),'description':I,'evidenceRefs':A,'createdAt':TS},['id','origin','adapterRef','adapterVersion','subjects','category','description','createdAt'])
add('Mapping',{'id':I,'version':I,'scope':obj({'sourceInstanceId':I,'workItemType':I,'lifecycleVersion':I},['sourceInstanceId','workItemType','lifecycleVersion']),'match':{'type':'object','minProperties':1,'additionalProperties':{'type':['string','number','boolean','null']}},'state':ref('State'),'evidenceRefs':{'type':'array','minItems':1,'items':I},'review':enum('candidate','approved','rejected')},['id','version','scope','match','state','evidenceRefs','review'])
add('Manifest',{'id':I,'version':I,'protocolVersion':I,'dependencies':{'type':'object','additionalProperties':I},'capabilityKeys':A},['id','version','protocolVersion','dependencies','capabilityKeys'])
# RC02: trusted registries define extension schemas, never supplied by snapshot. Entity is dispatched by validator.
add('ExtensionEntity',{'ref':R,'revision':I,'sourceRefs':{'type':'array','minItems':1,'items':ref('SourceRef')},'data':{'type':'object'},'baseType':I,'extensionVersion':I},['ref','revision','sourceRefs','data','baseType','extensionVersion'])
D['Entity']['oneOf'].append(ref('ExtensionEntity'))
add('ObservationPolicy',{'id':I,'scopeRefs':RA,'focusTypes':A,'attentionTypes':A},['id','scopeRefs'])
add('AcquisitionPolicy',{'id':I,'capabilityKey':I,'mode':enum('event','poll','on-demand'),'activeIntervalSeconds':{'type':'integer','minimum':1},'idleIntervalSeconds':{'type':'integer','minimum':1}},['id','capabilityKey','mode'])
add('EvolutionPolicy',{'id':I,'triggers':A,'requiresHumanReview':{'const':True}},['id','triggers','requiresHumanReview'])
add('Diagnostic',{'id':I,'category':enum('unknown-state','conflict','source-error','capability-gap','schema-drift'),'description':I,'subjects':RA,'observedAt':TS},['id','category','description','observedAt'])
add('Locator',{'subject':R,'source':ref('SourceRef')},['subject','source'])
add('KnowledgeRevision',{'id':I,'previousVersion':I,'nextVersion':I,'feedbackRefs':A,'evidenceRefs':A,'review':enum('candidate','approved','rejected')},['id','previousVersion','nextVersion','review'])
add('AgentContextRequest',{'binding':ref('AgentBinding'),'requestedProperties':A,'maxEntities':{'type':'integer','minimum':1,'maximum':1000}},['binding','maxEntities'])
add('FactQuality',{'availability':enum('present','absent','unknown','not-applicable','unavailable','unsupported','not-connected'),'freshness':enum('fresh','stale','unknown'),'consistency':enum('consistent','conflicting','unchecked'),'access':enum('allowed','partial','denied','unknown')},['availability','freshness','consistency','access'])
D['Resolution']['properties']['quality']=ref('FactQuality')
# Collection-level operations allow atomic graph updates; permission changes use fresh authorized snapshot.
D['Delta']=obj({'protocolVersion':{'const':'1.0.0-rc.2'},'namespaceId':I,'workspaceId':I,'accessEpoch':I,'baseRevision':N,'revision':N,'commitId':I,'cause':enum('business','backfill','knowledge','operational','scope','migration'),'mutations':arr(obj({'op':enum('put','remove'),'collection':enum('entities','relations','bindings','evidence','assertions','resolutions','events','capabilities','coverage'),'key':I,'reason':enum('upsert','retire','retract','evict','correct','backfill','invalidate'),'value':{}},['op','collection','key','reason']))},['protocolVersion','namespaceId','workspaceId','accessEpoch','baseRevision','revision','commitId','cause','mutations'])
root={'$schema':'https://json-schema.org/draft/2020-12/schema','$ref':'#/$defs/Snapshot','$defs':D}
Path('schemas/protocol.json').write_text(json.dumps(root,ensure_ascii=False,indent=2)+'\n')
# mechanically derived inventory; semantics require separately curated glossary
rows=[]
for k in domains:
 for p,v in D[k]['properties'].items():rows.append({'entityType':k,'property':p,'required':p in D[k]['required'],'valueSchema':v})
Path('registry/field-inventory.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
print(len(D),'definitions',len(domains),'entity types',len(rows),'field entries')
