"""Only previously approved mapping IDs/version pairs from trusted input are executed."""
from validate import validator,require

def normalize(scope, raw, rules, approvals):
 matches=[]
 for rule in rules:
  validator('Mapping').validate(rule)
  if rule['scope']!=scope:continue
  if rule['review']!='approved' or (rule['id'],rule['version']) not in approvals:continue
  if all(k in raw and type(raw[k]) is type(v) and raw[k]==v for k,v in rule['match'].items()):matches.append(rule)
 if not matches:return {'state':{},'diagnostic':'unknown-state','rules':[]}
 result={}
 for rule in matches:
  for k,v in rule['state'].items():
   if k in result and result[k]!=v:return {'state':{},'diagnostic':'conflict','rules':[r['id'] for r in matches]}
   result[k]=v
 return {'state':result,'diagnostic':None,'rules':[r['id'] for r in matches]}
