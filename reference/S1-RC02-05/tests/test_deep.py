import copy,json,unittest,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT))
from validate import *
from exchange import Store,record_key
from semantic import normalize
from resolution import resolve
from projection import project
from jsonschema.exceptions import ValidationError
NOW='2026-12-06T00:00:00Z'
def ref(t,i):return {'namespaceId':'enterprise-test','type':t,'id':i}
def source(t,i,instance='enterprise-a'):return {'sourceInstanceId':instance,'resourceType':t,'externalId':i}
def entity(t,i,data):return {'ref':ref(t,i),'revision':'1','sourceRefs':[source(t,i)],'data':data}
def blank():return {'protocolVersion':'1.0.0-rc.2','namespaceId':'enterprise-test','workspaceId':'w','accessEpoch':'epoch-a','revision':1,'generatedAt':NOW,'coverage':[],'entities':[entity('work.requirement','r',{'title':'Requirement','state':{'execution':'active'}})],'relations':[],'bindings':[],'evidence':[],'assertions':[],'resolutions':[],'events':[],'capabilities':[]}
def relation(i,t,a,b,**kw):return {'id':i,'type':t,'from':a,'to':b,'sourceRefs':[source('relation',i)],**kw}
def day(v):return {'kind':'date','value':v,'calendarRef':'c'}
def event(i='e',arrival='live',detection='native'):
 return {'id':i,'type':'stage.changed','subject':ref('work.requirement','r'),'occurredAt':day('2026-12-05'),'observedAt':NOW,'sourceRefs':[source('audit',i)],'evidenceRefs':['ev'],'detection':detection,'arrival':arrival,'label':'changed'}
def ev(i='ev',instance='enterprise-a'):return {'id':i,'source':source('audit',i,instance),'observedAt':NOW}
def ass(i='a',value='Requirement',e='ev',authority='enterprise',formation='observed'):
 return {'id':i,'subject':ref('work.requirement','r'),'property':'title','value':value,'formation':formation,'authority':authority,'evidenceRefs':[e],'observedAt':NOW}
def delta(mutations,cause='business',rev=2,base=1,cid='c1',epoch='epoch-a'):
 return {'protocolVersion':'1.0.0-rc.2','namespaceId':'enterprise-test','workspaceId':'w','accessEpoch':epoch,'baseRevision':base,'revision':rev,'commitId':cid,'cause':cause,'mutations':mutations}
def put(c,v,reason='upsert'):return {'op':'put','collection':c,'key':record_key(c,v),'value':v,'reason':reason}
def rem(c,v,reason='retire'):return {'op':'remove','collection':c,'key':record_key(c,v),'reason':reason}
class Deep(unittest.TestCase):
 def bad(self,x):
  with self.assertRaises((ValueError,ValidationError)):validate_snapshot(x)
 def test_projection_default(self):self.proj('default')
 def test_projection_stress(self):self.proj('stress500')
 def proj(self,n):
  self.assertEqual(project(json.loads((ROOT/'fixtures'/f'{n}.json').read_text())),json.loads((ROOT/'atlas-mapping'/f'{n}-legacy-sidecar.json').read_text())['expected'])
 def test_extension(self):
  x=blank();e=entity('enterprise.example.sql-review','review',{'title':'SQL review','subject':ref('work.requirement','r'),'scriptVersion':'v2'});e.update(baseType='work.activity',extensionVersion='1.0.0');x['entities'].append(e);self.assertTrue(validate_snapshot(x));e['data']['scriptVersion']=12;self.bad(x)
 def test_unregistered(self):
  x=blank();e=entity('enterprise.example.unknown','u',{'title':'Unknown'});e.update(baseType='work.activity',extensionVersion='1.0.0');x['entities'].append(e);self.bad(x)
 def test_extension_shadow(self):
  x=blank();e=entity('work.requirement','r2',{'title':'a'});e.update(baseType='work.activity',extensionVersion='1.0.0');x['entities'].append(e);self.bad(x)
 def test_extension_wrong_base(self):
  x=blank();e=entity('enterprise.example.sql-review','u',{'title':'x','subject':ref('work.requirement','r'),'scriptVersion':'v'});e.update(baseType='work.requirement',extensionVersion='1.0.0');x['entities'].append(e);self.bad(x)
 def test_time_reversed(self):
  x=blank();x['entities'].append(entity('schedule.milestone','m',{'subject':ref('work.requirement','r'),'semanticKey':'end','forecast':{'kind':'interval','start':day('2026-12-08'),'end':day('2026-12-07')}}));self.bad(x)
 def test_incomparable_time(self):
  x=blank();x['entities'].append(entity('schedule.milestone','m',{'subject':ref('work.requirement','r'),'semanticKey':'end','forecast':{'kind':'interval','start':day('2026-12-08'),'end':{'kind':'instant','value':NOW}}}));self.bad(x)
 def test_active_final_outcome(self):
  x=blank();x['entities'][0]['data']['state']['outcome']='success';self.bad(x)
 def test_relation_cycle(self):
  x=blank();a=ref('work.requirement','r');x['relations']=[relation('1','contains',a,a)];self.bad(x)
 def test_dependency_cycle_allowed(self):
  x=blank();x['entities'].append(entity('work.defect','b',{'title':'B'}));a=ref('work.requirement','r');b=ref('work.defect','b');x['relations']=[relation('1','depends_on',a,b),relation('2','depends_on',b,a)];self.assertTrue(validate_snapshot(x))
 def test_invalid_responsibility(self):
  x=blank();a=ref('work.requirement','r');x['relations']=[relation('1','responsible_for',a,a,role='owner')];self.bad(x)
 def test_duplicate_source_binding(self):
  x=blank();x['entities'].append(entity('work.defect','b',{'title':'B'}));x['bindings']=[{'id':i,'canonicalRef':e['ref'],'externalIdentity':source('issue','42'),'state':'active','evidenceRefs':[]} for i,e in zip(['1','2'],x['entities'])];self.bad(x)
 def test_property_type(self):
  x=blank();x['evidence']=[ev()];x['assertions']=[ass(value=13)];self.bad(x)
 def test_property_unregistered(self):
  x=blank();x['evidence']=[ev()];a=ass();a['property']='madeUp';x['assertions']=[a];self.bad(x)
 def test_mapped_rule_version(self):
  x=blank();x['evidence']=[ev()];x['assertions']=[ass(formation='mapped')];self.bad(x)
 def test_resolution_authority_and_consistency(self):
  x=blank();x['evidence']=[ev()];x['assertions']=[ass()];p={'id':'p','version':'1','subjectType':'work.requirement','property':'title','sourceRanks':{'enterprise-a':0}};x['resolutions']=[resolve(ref('work.requirement','r'),'title',x['assertions'],x['evidence'],p)];self.assertTrue(validate_snapshot(x));x['entities'][0]['data']['title']='different';self.bad(x)
 def test_local_no_formal_override(self):
  x=blank();x['evidence']=[ev()];x['assertions']=[ass(authority='local')];x['resolutions']=[{'subject':ref('work.requirement','r'),'property':'title','state':'resolved','value':'Requirement','selectedAssertions':['a'],'policyRef':'p','policyVersion':'1'}];self.bad(x)
 def test_inference_no_formal_override(self):
  x=blank();x['evidence']=[ev()];x['assertions']=[ass(formation='inferred')];x['resolutions']=[{'subject':ref('work.requirement','r'),'property':'title','state':'resolved','value':'Requirement','selectedAssertions':['a'],'policyRef':'p','policyVersion':'1'}];self.bad(x)
 def test_resolution_conflict(self):
  e=[ev(),ev('ev2','enterprise-b')];a=[ass(),ass('b','Other','ev2')];p={'id':'p','version':'1','subjectType':'work.requirement','property':'title','sourceRanks':{'enterprise-a':0,'enterprise-b':0}};self.assertEqual(resolve(ref('work.requirement','r'),'title',a,e,p)['state'],'conflicting');p['sourceRanks']['enterprise-b']=1;self.assertEqual(resolve(ref('work.requirement','r'),'title',a,e,p)['value'],'Requirement')
 def test_unknown_authority(self):
  p={'id':'p','version':'1','subjectType':'work.requirement','property':'title','sourceRanks':{'other':0}};self.assertEqual(resolve(ref('work.requirement','r'),'title',[ass()],[ev()],p)['state'],'unknown')
 def test_snapshot_diff_no_fake_time(self):
  x=blank();x['evidence']=[ev()];x['events']=[event(detection='snapshot-diff')];self.bad(x);x['events'][0]['occurredAt']={'kind':'uncertain','earliest':day('2026-12-04'),'latest':day('2026-12-05')};self.assertTrue(validate_snapshot(x))
 def test_atomic_and_idempotent(self):
  st=Store(blank());v=entity('work.defect','b',{'title':'Defect'});d=delta([put('entities',v)]);self.assertEqual(st.apply(d),'applied');self.assertEqual(st.apply(d),'duplicate');self.assertEqual(len(st.read()['entities']),2)
 def test_gap(self):
  st=Store(blank());self.assertEqual(st.apply(delta([],rev=4,base=3)),'resync-required');self.assertEqual(st.read()['revision'],1)
 def test_same_version_conflict(self):
  st=Store(blank());st.apply(delta([]));
  with self.assertRaises(ValueError):st.apply(delta([],cid='other'))
 def test_atomic_dangling_rollback(self):
  st=Store(blank());v=entity('work.defect','b',{'title':'Defect','subject':ref('work.requirement','missing')});before=st.read()
  with self.assertRaises(ValueError):st.apply(delta([put('entities',v)]))
  self.assertEqual(st.read(),before)
 def test_atomic_linked_insert(self):
  st=Store(blank());v=entity('work.defect','b',{'title':'Defect'});rel=relation('l','related_to',ref('work.requirement','r'),v['ref']);self.assertEqual(st.apply(delta([put('relations',rel),put('entities',v)])),'applied')
 def test_revocation_epoch(self):
  st=Store(blank());new=blank();new['accessEpoch']='epoch-b';new['entities']=[];st.replace_authorized(new);self.assertEqual(st.read()['entities'],[])
  with self.assertRaises(ValueError):st.apply(delta([]))
  with self.assertRaises(ValueError):st.replace_authorized(blank())
 def test_mapping_correction_no_new_event(self):
  st=Store(blank());d=delta([put('evidence',ev()),put('events',event())],cause='knowledge')
  with self.assertRaises(ValueError):st.apply(d)
  self.assertEqual(st.read()['events'],[])
 def test_backfill_arrival(self):
  st=Store(blank());self.assertEqual(st.apply(delta([put('evidence',ev()),put('events',event(arrival='backfill'))],cause='backfill')),'applied')
 def test_backfill_cannot_alert_live(self):
  st=Store(blank());
  with self.assertRaises(ValueError):st.apply(delta([put('evidence',ev()),put('events',event())],cause='backfill'))
 def test_removal_requires_graph_integrity(self):
  x=blank();x['entities'].append(entity('work.defect','b',{'title':'B','subject':ref('work.requirement','r')}));st=Store(x)
  with self.assertRaises(ValueError):st.apply(delta([rem('entities',x['entities'][0])]))
  self.assertEqual(st.read(),x)
 def test_mutation_identity(self):
  st=Store(blank());m=put('entities',entity('work.defect','b',{'title':'B'}));m['key']='wrong';
  with self.assertRaises(ValueError):st.apply(delta([m]))
 def test_read_copy(self):
  st=Store(blank());a=st.read();a['entities'].clear();self.assertEqual(len(st.read()['entities']),1)
 def test_state_mapping_cases(self):
  cases=json.loads((ROOT/'fixtures'/'semantic-cases.json').read_text());rules=cases['rules'];approved={tuple(v) for v in cases['approvals']}
  for c in cases['cases']:
   with self.subTest(c['name']):self.assertEqual(normalize(c['scope'],c['raw'],rules,approved),c['expected'])
if __name__=='__main__':unittest.main()
