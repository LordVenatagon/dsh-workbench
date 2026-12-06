import unittest
from simulator import worlds
from sdk import *
class Simulation(unittest.TestCase):
 def setUp(self):
  self.a,self.b,self.j=worlds();self.adapters=[Adapter('enterprise-a',s,p,r,[(v['id'],v['version']) for v in r]) for s,p,r in [('jira',self.a,PUBLIC),('custom',self.b,CUSTOM),('jenkins',self.j,DEPLOY)]];self.rt=Runtime('enterprise-a',self.adapters);self.rt.sync()
 def entity(self,id):return next(e for e in self.rt.store.read()['entities'] if e['ref']['id']==id)
 def test_pagination(self):self.assertEqual(len(self.adapters[0].cache),3)
 def test_same_status(self):self.assertEqual(self.entity('jira:R1')['data']['state']['phase'],'implementation');self.assertEqual(self.entity('custom:R1')['data']['state']['phase'],'verification')
 def test_defect(self):self.assertEqual(self.entity('jira:B1')['data']['state']['outcome'],'success');self.assertEqual(self.entity('custom:B1')['data']['state']['outcome'],'cancelled')
 def test_duplicate(self):self.assertEqual(self.entity('jira:B2')['data']['state']['outcome'],'duplicate')
 def test_plan_change(self):self.a.put('R1',plan='2026-12-15');self.assertEqual(self.rt.sync(),'applied');self.assertEqual(self.entity('jira:R1:plan')['data']['currentPlan']['value'],'2026-12-15')
 def test_deploy(self):self.j.put('D1',status='SUCCESS');self.rt.sync();self.assertEqual(self.entity('jenkins:D1')['data']['state']['outcome'],'success');self.assertEqual(self.entity('jira:R1')['data']['state']['completion'],'not-complete')
 def test_partial(self):self.a.partial=True;self.a.put('R1',title='changed');self.rt.sync();self.assertEqual(self.entity('jira:R1')['data']['title'],'统一认证')
 def test_error(self):self.a.fail=True;self.rt.sync();self.assertEqual(self.entity('jira:R1')['data']['title'],'统一认证')
 def test_drift(self):self.a.schema=2;self.rt.sync();self.assertIn('schema-drift',self.adapters[0].diags)
 def test_unknown(self):self.a.put('R1',status='NEW');self.rt.sync();self.assertEqual(self.entity('jira:R1')['data']['state'],{'sourceState':'NEW'})
 def test_review(self):self.adapters[0].approvals.clear();self.rt.sync();self.assertNotIn('phase',self.entity('jira:R1')['data']['state'])
 def test_revoke(self):self.a.allowed=False;self.assertEqual(self.rt.sync(),'revoked');x=self.rt.store.read();self.assertFalse(any(e['ref']['id'].startswith('jira:') for e in x['entities']));self.assertFalse(any(e['ref']['id']=='jenkins:D1' for e in x['entities']));self.assertEqual(x['accessEpoch'],'1')
 def test_restore(self):self.a.allowed=False;self.rt.sync();self.a.allowed=True;self.rt.sync();self.assertEqual(self.entity('jira:R1')['data']['title'],'统一认证')
 def test_initial_backfill(self):self.assertEqual(len(self.rt.store.read()['events']),6);self.assertTrue(all(e['arrival']=='backfill' for e in self.rt.store.read()['events']))
 def test_repeated_changes(self):
  self.a.put('R1',plan='2026-12-15');self.a.put('R1',plan='2026-12-10');self.a.put('R1',plan='2026-12-15');self.rt.sync();events=[e for e in self.rt.store.read()['events'] if e['type']=='rescheduled'];self.assertEqual(len(events),3);self.assertTrue(all(e['arrival']=='live' for e in events));self.rt.sync();self.assertEqual(len([e for e in self.rt.store.read()['events'] if e['type']=='rescheduled']),3)
 def test_mapping_not_event(self):
  before=self.rt.store.read()['events'];self.adapters[0].approvals.clear();self.rt.sync();self.assertEqual(before,self.rt.store.read()['events'])
if __name__=='__main__':unittest.main()
