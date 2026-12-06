import json,tempfile,unittest
from pathlib import Path
from lab import World
from lifecycle import Runtime
ORACLE=json.loads((Path(__file__).parents[1]/'fixtures/oracle.json').read_text())
def entities(s,t):return [e for e in s['entities'] if e['ref']['type']==t]
def get(s,id):return next(e['data'] for e in s['entities'] if e['ref']['id']==id)
def measured(s,step):
    state=get(s,'demand:R1')['state']; stages=entities(s,'work.stage-instance')
    return dict(step=step,phase=state['phase'],complete=state['completion'],plan=get(s,'demand:R1:delivery')['currentPlan']['value'],active=sorted(e['ref']['id'] for e in stages if e['data']['state']['execution']=='active'),paused=sorted(e['ref']['id'] for e in stages if e['data']['state']['execution']=='paused'),revisions=len(entities(s,'schedule.revision')),versions=len(entities(s,'artifact.version')))
class Lifecycle(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.path=str(Path(self.temp.name)/'state.db');self.w=World();self.r=Runtime(self.path);self.s=self.sync()
    def tearDown(self):self.r.close();self.temp.cleanup()
    def sync(self,**kw):return self.r.sync(self.w.sources,self.w.clock.stamp(),**kw)
    def go(self,n):
        while self.w.step<n:self.w.advance();self.s=self.sync()
        return self.s
    def test_oracle(self):
        for expected in ORACLE:
            with self.subTest(step=expected['step']):self.assertEqual(measured(self.go(expected['step']),expected['step']),expected)
    def test_parallel(self):self.assertEqual(len(measured(self.go(1),1)['active']),2)
    def test_resume_same_instance(self):
        s=self.go(2);start=get(s,'demand:dev1')['startedAt'];s=self.go(3);self.assertEqual(get(s,'demand:dev1')['startedAt'],start);self.assertEqual(len(entities(s,'work.stage-instance')),2)
    def test_return_preserved(self):
        s=self.go(7);self.assertEqual(get(s,'quality:T1')['state']['outcome'],'returned');self.assertEqual(get(s,'quality:T2')['state']['outcome'],'success');self.assertEqual(get(s,'demand:dev2')['sequence'],2)
    def test_plans(self):
        s=self.go(5);self.assertEqual(get(s,'demand:R1:delivery')['originalPlan']['value'],'2026-12-12');self.assertEqual([(e['data']['previous']['value'],e['data']['next']['value']) for e in entities(s,'schedule.revision')],[('2026-12-12','2026-12-14'),('2026-12-14','2026-12-16')])
    def test_responsibility(self):
        r=[v for v in self.go(2)['relations'] if v['type']=='responsible_for'];self.assertEqual(len(r),2);self.assertEqual([v['from']['id'] for v in r if 'validTo' not in v],['demand:P2'])
    def test_agent_not_business_complete(self):
        s=self.go(3);self.assertEqual(get(s,'host:S1')['state']['outcome'],'success');self.assertEqual(get(s,'host:S1')['subject']['id'],'demand:dev1');self.assertEqual(get(s,'demand:R1')['state']['completion'],'not-complete')
    def test_deploy_partial(self):
        s=self.go(8);self.assertEqual(get(s,'pipeline:D1')['state']['outcome'],'success');self.assertEqual(get(s,'pipeline:D2')['state']['execution'],'active');self.assertEqual(get(s,'demand:R1')['state']['completion'],'not-complete')
    def test_rollback(self):
        s=self.go(9);self.assertEqual(get(s,'pipeline:D1')['state']['validity'],'revoked');self.assertEqual(get(s,'pipeline:D1')['state']['outcome'],'success');self.assertTrue(any(r['type']=='reverts' and r['from']['id']=='pipeline:RB1' and r['to']['id']=='pipeline:D1' for r in s['relations']))
    def test_redeploy(self):
        s=self.go(10);self.assertEqual(get(s,'pipeline:D3')['state']['outcome'],'success');self.assertEqual(get(s,'demand:R1')['state']['completion'],'not-complete');self.assertTrue(any(r['type']=='retries' and r['from']['id']=='pipeline:D3' for r in s['relations']))
    def test_acceptance(self):
        s=self.go(11);self.assertEqual(get(s,'quality:V1')['state']['outcome'],'success');self.assertEqual(get(s,'demand:R1')['state']['completion'],'complete')
    def test_snapshot_diff(self):
        s=self.go(2);e=[e for e in s['events'] if e['detection']=='snapshot-diff'];self.assertEqual(len(e),1);self.assertEqual(e[0]['occurredAt']['kind'],'uncertain');self.assertEqual(e[0]['occurredAt']['earliest']['value'],'2026-12-02T09:00:00Z');self.assertEqual(e[0]['occurredAt']['latest']['value'],'2026-12-03T09:00:00Z')
    def test_missed_intermediate_version(self):
        self.w.advance();self.w.advance();self.w.docs.put('DOC',version='v3',version_key='v3',published=self.w.clock.stamp());s=self.sync();self.assertEqual({e['data']['versionLabel'] for e in entities(s,'artifact.version')},{'v1','v3'})
    def test_failure_retry_atomic(self):
        self.go(1);before=self.r.read();self.w.advance()
        with self.assertRaises(RuntimeError):self.sync(fail_before_commit=True)
        self.assertEqual(self.r.read(),before);s=self.sync();self.assertEqual(len([e for e in s['events'] if e['type']=='rescheduled']),1);self.assertEqual(s['revision'],before['revision']+1)
    def test_restart_dedup(self):
        s=self.go(5);ids={e['id'] for e in s['events']};self.r.close();self.r=Runtime(self.path);s=self.sync();self.assertEqual({e['id'] for e in s['events']},ids)
    def test_restart_revoke(self):
        self.go(8);self.w.pm.fault='forbidden';s=self.sync();self.assertFalse(any(e['ref']['id'].startswith('demand:') or e['ref']['type']=='delivery.deployment' or e['ref']['type']=='agent.activity' for e in s['entities']));self.r.close();self.r=Runtime(self.path);s=self.sync();self.assertNotIn('demand',self.r.read()['cache']);self.assertEqual(s['accessEpoch'],'1')
    def test_restore_backfill(self):
        self.go(2);self.w.pm.fault='forbidden';self.sync();self.w.pm.fault=None;s=self.sync();self.assertEqual(s['accessEpoch'],'2');self.assertTrue(all(e['arrival']=='backfill' for e in s['events'] if e['id'].startswith('demand:')))
    def test_partial(self):
        self.go(1);self.w.advance();self.w.pm.fault='partial';s=self.sync();self.assertEqual(get(s,'demand:R1:delivery')['currentPlan']['value'],'2026-12-12');self.assertEqual(get(s,'docs:DOC:v2')['versionLabel'],'v2');self.w.pm.fault=None;s=self.sync();self.assertEqual(get(s,'demand:R1:delivery')['currentPlan']['value'],'2026-12-14')
    def test_unknown(self):
        self.w.pm.put('R1',flow='NEW_STATE');s=self.sync();self.assertEqual(get(s,'demand:R1')['state'],{'sourceState':'NEW_STATE'})
    def test_long_clock(self):
        self.w.clock.tick(80);self.w.pm.put('R1',due='2027-04-01');s=self.sync();self.assertEqual([e['occurredAt']['value'] for e in s['events'] if e['type']=='rescheduled'],[self.w.clock.stamp()])
    def test_native_multiple_changes_without_poll(self):
        self.w.advance();self.w.advance();self.w.advance();self.w.advance();self.w.advance();s=self.sync();self.assertEqual(len(entities(s,'schedule.revision')),2);self.assertEqual(len([e for e in s['events'] if e['type']=='rescheduled']),2)
    def test_audit_gap(self):
        self.go(1);before=self.r.read();self.w.advance();self.w.pm.audit.pop(2)
        with self.assertRaisesRegex(ValueError,'audit sequence gap'):self.sync()
        self.assertEqual(self.r.read(),before)
    def test_snapshot_audit_disagree(self):
        self.w.advance();before=self.r.read();self.w.pm.rows['R1']['due']='2027-01-01'
        with self.assertRaisesRegex(ValueError,'audit and snapshot disagree'):self.sync()
        self.assertEqual(self.r.read(),before)
    def test_same_revision_conflict(self):
        before=self.r.read();self.w.docs.rows['DOC']['version']='changed-without-revision'
        with self.assertRaisesRegex(ValueError,'same source revision conflict'):self.sync()
        self.assertEqual(self.r.read(),before)
if __name__=='__main__':unittest.main()
