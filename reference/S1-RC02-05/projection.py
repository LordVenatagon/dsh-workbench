"""Atlas legacy observation profile from canonical data only (not a general lifecycle engine)."""
import datetime as dt
PHASES=['需求确认','预审完成','设计完成','开发完成','测试完成','上线']
KEYS=['intake','assessment','design','implementation','verification','release']
def project(snapshot):
 bytype={};byref={}
 for e in snapshot['entities']:
  r=e['ref'];bytype.setdefault(r['type'],[]).append(e);byref[(r['type'],r['id'])]=e
 now=dt.datetime.fromisoformat(snapshot['generatedAt']).date()
 stages={};milestones={}
 for e in bytype.get('work.stage-instance',[]):stages.setdefault(e['data']['subject']['id'],[]).append(e)
 for e in bytype.get('schedule.milestone',[]):
  d=e['data'];r=d['subject'];milestones[(r['type'],r['id'],d['semanticKey'])]=d
 def day(t):return dt.date.fromisoformat(t['value']) if t and t['kind']=='date' else None
 def due(m,state,root):
  src=state.get('sourceState') if state else None
  inactive={'skipped':'无需执行','cancelled':'已取消','returned':'已退回','paused':'已暂停'}
  if src in inactive:return {'kind':'inactive','text':inactive[src]}
  a=day(m.get('actual'));p=day(m.get('currentPlan'))
  if a is None and (root.get('execution')=='paused' or root.get('outcome')=='cancelled'):return {'kind':'inactive','text':'已暂停' if root.get('execution')=='paused' else '已取消'}
  if a is not None:return {'kind':'done','text':'已完成'}
  if p is None:return {'kind':'unknown','text':'未排期'}
  n=(p-now).days;return {'kind':'late' if n<0 else 'soon' if n<=3 else 'normal','text':f'逾期 {-n} 天' if n<0 else '今日到期' if n==0 else f'剩 {n} 天'}
 result=[]
 for e in bytype.get('work.requirement',[]):
  rid=e['ref']['id'];root=e['data']['state'];ss=sorted(stages.get(rid,[]),key=lambda z:z['data']['sequence']); latest={}; counts={}
  for z in ss:
   k=z['data']['semanticKey'];latest[k]=z;counts[k]=counts.get(k,0)+1
  ms=[];ds=[]
  for k in KEYS:
   z=latest.get(k);m=milestones.get(('work.stage-instance',z['ref']['id'],k+'.end'),{}) if z else milestones.get(('work.requirement',rid,k+'.end'),{});ms.append(m);ds.append(due(m,z['data']['state'] if z else None,root))
  cancelled=root.get('outcome')=='cancelled'; archived=cancelled or root.get('completion')=='complete'
  if archived: nxt={'i':-1,'label':'已归档','d':{'kind':'inactive' if cancelled else 'done','text':'已取消' if cancelled else '已完成'}}
  else:
   if ss:
    active=[i for i,k in enumerate(KEYS) if k in latest and latest[k]['data']['state'].get('execution') in ('active','paused')]
    pend=[i for i,k in enumerate(KEYS) if k in latest and latest[k]['data']['state'].get('execution')=='pending']
    i=min(active,key=lambda j:(day(ms[j].get('currentPlan')) or dt.date.max,j)) if active else (pend[0] if pend else -1)
   else:i=next((j for j,k in enumerate(KEYS) if j>=KEYS.index(root['phase']) and day(ms[j].get('actual')) is None),-1)
   if i<0:nxt={'i':-1,'label':'全部节点','d':{'kind':'done','text':'已完成'}}
   else:nxt={'i':i,'label':({3:'整改完成',4:'复测完成',5:'重新上线'}.get(i,PHASES[i]) if counts.get(KEYS[i],0)>1 else PHASES[i]),'d':ds[i]}
  result.append({'id':rid,'archived':archived,'next':nxt,'due':ds})
 return result
if __name__=='__main__':
 import json
 from pathlib import Path
 out={}
 for name in ['default','stress500']:
  s=json.loads(Path('fixtures/'+name+'.json').read_text()); expected=json.loads(Path('atlas-mapping/'+name+'-legacy-sidecar.json').read_text())['expected'];actual=project(s); mismatches=[{'expected':a,'actual':b} for a,b in zip(expected,actual) if a!=b];out[name]={'requirements':len(actual),'stageDueComparisons':6*len(actual),'mismatches':mismatches,'countMatch':len(actual)==len(expected)}
 print(json.dumps(out,ensure_ascii=False,indent=2));Path('evidence/projection.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));assert all(v['countMatch'] and not v['mismatches'] for v in out.values())
