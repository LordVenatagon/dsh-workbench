import unittest,json,copy,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from validate import *
from jsonschema.exceptions import ValidationError
ROOT=Path(__file__).resolve().parents[1]
class Protocol(unittest.TestCase):
 @classmethod
 def setUpClass(cls):cls.x=json.loads((ROOT/'fixtures/default.json').read_text())
 def test_schema(self):Draft202012Validator.check_schema(S)
 def test_default(self):self.assertTrue(validate_snapshot(self.x))
 def test_stress(self):self.assertTrue(validate_snapshot(json.loads((ROOT/'fixtures/stress500.json').read_text())))
 def bad(self,change):
  x=copy.deepcopy(self.x);change(x)
  with self.assertRaises((ValueError,ValidationError)):validate_snapshot(x)
 def test_duplicate(self):self.bad(lambda x:x['entities'].append(x['entities'][0]))
 def test_dangling(self):self.bad(lambda x:x['events'][0]['subject'].update(id='missing'))
 def test_foreign(self):self.bad(lambda x:x['entities'][0]['ref'].update(namespaceId='other'))
 def test_ui_injection(self):self.bad(lambda x:x['entities'][0]['data'].update(animation='pulse'))
 def test_duplicate_event(self):self.bad(lambda x:x['events'].append(x['events'][0]))
 def test_invalid_date(self):
  with self.assertRaises(ValidationError):validator('TimeFact').validate({'kind':'date','value':'2026-02-30','calendarRef':'c'})
 def test_naive_instant(self):
  with self.assertRaises(ValidationError):validator('TimeFact').validate({'kind':'instant','value':'2026-12-06T09:00:00'})
 def test_unknown(self):validator('TimeFact').validate({'kind':'unknown','reason':'not-provided'})
 def test_missing_assertion(self):self.bad(lambda x:x['resolutions'].append({'subject':x['entities'][0]['ref'],'property':'title','state':'resolved','value':'a','selectedAssertions':['missing'],'policyRef':'p','policyVersion':'1'}))
 def test_bad_state(self):self.bad(lambda x:x['entities'][0]['data']['state'].update(execution='testing_blocked'))
 def test_partial_capability(self):validator('Capability').validate({'key':'schedule.history','platform':'supported','access':'partial','implementation':'missing','health':'unknown','coverage':'none'})
 def test_agent_binding(self):validator('AgentBinding').validate({'sessionRef':'s','primarySubject':self.x['entities'][1]['ref'],'contextRefs':[self.x['entities'][0]['ref']],'contextPolicyRef':'minimum'})
if __name__=='__main__':unittest.main()
