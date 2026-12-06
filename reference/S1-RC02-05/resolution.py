"""Candidate property authority reference. Policies and evidence are trusted input, not self-authorizing claims."""
from validate import require

def resolve(subject,prop,assertions,evidence,policy):
 # Each policy is scoped to exact subject/type/property by trusted caller. No implicit global source priority.
 require(policy['subjectType']==subject['type'] and policy['property']==prop,'wrong authority policy scope')
 ranks=policy['sourceRanks']; ev={e['id']:e for e in evidence}; eligible=[]
 for a in assertions:
  if a['subject']!=subject or a['property']!=prop or a['formation']=='inferred':continue
  if a['authority']!='enterprise' or not a['evidenceRefs']:continue
  sources={ev[i]['source']['sourceInstanceId'] for i in a['evidenceRefs'] if i in ev}
  if len(sources)!=1 or not all(i in ev for i in a['evidenceRefs']):continue
  source=next(iter(sources))
  if source in ranks:eligible.append((ranks[source],a))
 base={'subject':subject,'property':prop,'policyRef':policy['id'],'policyVersion':policy['version'],'selectedAssertions':[],'competingAssertions':[]}
 if not eligible:return {**base,'state':'unknown'}
 top=min(n for n,a in eligible); best=[a for n,a in eligible if n==top]; others=[a['id'] for n,a in eligible if n!=top]
 if any(a['value']!=best[0]['value'] for a in best):return {**base,'state':'conflicting','competingAssertions':[a['id'] for a in best]+others}
 return {**base,'state':'resolved','value':best[0]['value'],'selectedAssertions':[a['id'] for a in best],'competingAssertions':others}
