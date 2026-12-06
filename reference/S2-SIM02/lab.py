"""SIM02: synthetic source world, independent of canonical schemas/mapping code."""
from copy import deepcopy
from datetime import datetime, timedelta, timezone

class Clock:
    def __init__(self): self.now = datetime(2026,12,1,9,tzinfo=timezone.utc)
    def tick(self, days=1): self.now += timedelta(days=days)
    def stamp(self): return self.now.isoformat().replace('+00:00','Z')

class Source:
    """An atomic simulated response, not an actual HTTP/ACL implementation."""
    def __init__(self, name, clock, native=True):
        self.name=name; self.clock=clock; self.native=native; self.rows={}; self.audit=[]; self.rev=0; self.fault=None
    def put(self, key, **fields):
        before=deepcopy(self.rows.get(key)); self.rev+=1
        after={**(before or {}), **fields, 'key':key, 'rev':self.rev}
        self.rows[key]=after
        self.audit.append({'seq':self.rev,'at':self.clock.stamp(),'before':before,'after':deepcopy(after)})
    def read(self):
        if self.fault in ('forbidden','error','partial'): return {'status':self.fault}
        return deepcopy({'status':'complete','rev':self.rev,'rows':list(self.rows.values()),'audit':self.audit if self.native else None,'at':self.clock.stamp()})

class World:
    """Business operations use source terminology. No canonical types or expected values."""
    def __init__(self):
        self.clock=Clock(); self.pm=Source('demand',self.clock); self.qa=Source('quality',self.clock); self.ci=Source('pipeline',self.clock); self.docs=Source('docs',self.clock,native=False); self.agent=Source('host',self.clock)
        self.sources=[self.pm,self.qa,self.ci,self.docs,self.agent]; self.step=0
        self.pm.put('R1',table='demand',caption='统一认证改造',flow='DESIGN',due='2026-12-12')
        self.pm.put('design1',table='phase_run',caption='技术设计',demand='R1',phase='DES',flag='WIP',round=1,opened=self.clock.stamp())
        for k,n in [('A','权限服务'),('B','门户应用')]:self.pm.put(k,table='application',caption=n)
        for k,n in [('P1','开发甲'),('P2','开发乙')]:self.pm.put(k,table='staff',caption=n)
        self.pm.put('owner1',table='assignment',demand='R1',staff='P1',role='developer',since=self.clock.stamp())
        self.docs.put('DOC',table='file',name='技术方案',ticket='R1',version='v1',version_key='v1',published=self.clock.stamp())
        self.ci.put('prod',table='target',name='生产环境')
    def advance(self):
        self.step+=1; self.clock.tick(); t=self.clock.stamp(); p,q,c,d,a=self.pm,self.qa,self.ci,self.docs,self.agent
        if self.step==1:
            p.put('R1',flow='BUILD'); p.put('dev1',table='phase_run',caption='首次开发',demand='R1',phase='DEV',flag='WIP',round=1,opened=t); a.put('S1',table='session',name='分析与整改',ticket='R1',phase_run='dev1',run='running',started=t)
        elif self.step==2:
            p.put('design1',flag='OK',closed=t); p.put('dev1',flag='HOLD'); p.put('R1',due='2026-12-14'); p.put('owner1',until=t); p.put('owner2',table='assignment',demand='R1',staff='P2',role='developer',since=t); d.put('DOC',version='v2',version_key='v2',published=t)
        elif self.step==3:
            p.put('dev1',flag='WIP'); a.put('S1',run='done',ended=t)
        elif self.step==4:
            p.put('dev1',flag='OK',closed=t); p.put('R1',flow='QA'); q.put('T1',table='test_run',ticket='R1',result='EXEC',attempt=1,begin=t)
        elif self.step==5:
            q.put('T1',result='RETURN',finish=t); q.put('B1',table='bug',ticket='R1',summary='权限绕过',resolution='OPEN'); p.put('R1',flow='BUILD',due='2026-12-16'); p.put('dev2',table='phase_run',caption='整改开发',demand='R1',phase='DEV',flag='WIP',round=2,opened=t)
        elif self.step==6:
            p.put('dev2',flag='OK',closed=t); q.put('B1',resolution='FIXED'); q.put('T2',table='test_run',ticket='R1',result='EXEC',attempt=2,begin=t); p.put('R1',flow='QA')
        elif self.step==7:
            q.put('T2',result='PASS',finish=t); p.put('R1',flow='SHIP'); c.put('D1',table='job_run',name='权限服务发布',ticket='R1',app='A',target='prod',result='RUNNING',start=t)
        elif self.step==8:
            c.put('D1',result='SUCCESS',end=t); c.put('D2',table='job_run',name='门户发布',ticket='R1',app='B',target='prod',result='RUNNING',start=t)
        elif self.step==9:
            c.put('D2',result='SUCCESS',end=t); c.put('RB1',table='job_run',name='权限回滚',ticket='R1',app='A',target='prod',result='SUCCESS',start=t,end=t,rollback_of='D1'); c.put('D1',invalidated=True)
        elif self.step==10:
            c.put('D3',table='job_run',name='权限重新发布',ticket='R1',app='A',target='prod',result='SUCCESS',start=t,end=t,retry_of='D1'); p.put('R1',flow='ACCEPT')
        elif self.step==11:
            q.put('V1',table='acceptance',ticket='R1',result='PASS',begin=t,finish=t); p.put('R1',flow='DONE',closed=t)
        else: raise ValueError('scenario exhausted')
        return self.step
