import unittest
from test_deep import blank,ev,ass,ref,validate_snapshot,ValidationError
class Quality(unittest.TestCase):
 def base(self):
  x=blank();x['evidence']=[ev()];a=ass(value='active');a['property']='state.execution';x['assertions']=[a];x['resolutions']=[{'subject':ref('work.requirement','r'),'property':'state.execution','state':'resolved','value':'active','selectedAssertions':['a'],'policyRef':'p','policyVersion':'1','quality':{'availability':'present','freshness':'stale','consistency':'consistent','access':'allowed'}}];return x
 def test_dimension(self):self.assertTrue(validate_snapshot(self.base()))
 def test_dimension_divergence(self):
  x=self.base();x['entities'][0]['data']['state']['execution']='ended'
  with self.assertRaises(ValueError):validate_snapshot(x)
 def test_dimension_invalid_enum(self):
  x=self.base();x['assertions'][0]['value']='made-up'
  with self.assertRaises(ValidationError):validate_snapshot(x)
 def test_denied_resolution(self):
  x=self.base();x['resolutions'][0]['quality']['access']='denied'
  with self.assertRaises(ValueError):validate_snapshot(x)
 def test_stale_not_missing(self):
  x=self.base();self.assertTrue(validate_snapshot(x));x['resolutions'][0]['quality']['availability']='absent'
  with self.assertRaises(ValueError):validate_snapshot(x)
