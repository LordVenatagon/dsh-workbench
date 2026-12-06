"""Deterministic in-process enterprise API simulator; no real network or credentials."""
from copy import deepcopy
class Platform:
 def __init__(self,kind):
  self.kind=kind; self.rev=0; self.rows={}; self.history=[]; self.allowed=True; self.fail=False; self.partial=False; self.schema=1
 def put(self,id,**fields):
  before=deepcopy(self.rows.get(id)); self.rev+=1
  row={**(before or {}),**fields,'id':id,'revision':self.rev};self.rows[id]=row
  self.history.append({'id':str(self.rev),'subject':id,'before':before,'after':deepcopy(row),'at':f'2026-12-01T00:{self.rev:02d}:00Z'});return row
 def read(self,cursor=0,limit=2):
  if not self.allowed: return {'status':403}
  if self.fail:return {'status':503}
  rows=list(self.rows.values()); end=min(cursor+limit,len(rows)); return {'status':200,'schema':self.schema,'revision':self.rev,'items':deepcopy(rows[cursor:end]),'next':end if end<len(rows) else None,'complete':not self.partial}
 def audit(self):
  if not self.allowed:raise PermissionError()
  return deepcopy(self.history)
def worlds():
 a=Platform('jira-like'); a.put('R1',kind='requirement',title='统一认证',status='DOING',plan='2026-12-10');a.put('B1',kind='defect',title='权限异常',status='CLOSED',resolution='FIXED',parent='R1');a.put('B2',kind='defect',title='重复问题',status='CLOSED',resolution='DUPLICATE')
 b=Platform('custom');b.put('R1',kind='requirement',title='门户改造',status='DOING',plan='2026-12-12');b.put('B1',kind='defect',title='历史问题',status='CLOSED')
 j=Platform('jenkins-like');j.put('D1',kind='deployment',title='认证部署',status='RUNNING',parent='R1',environment='test');return a,b,j
