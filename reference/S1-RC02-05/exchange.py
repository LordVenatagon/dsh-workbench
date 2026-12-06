"""Reference in-memory commit semantics. Not real authorization, persistence or network sync."""
import copy,json,hashlib
from validate import validator,validate_snapshot,require,key
COLLECTIONS=('entities','relations','bindings','evidence','assertions','resolutions','events','capabilities','coverage')
def canonical(x):return json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def digest(x):return hashlib.sha256(canonical(x).encode()).hexdigest()
def record_key(collection,v):
 if collection=='entities':return canonical(list(key(v['ref'])))
 if collection=='resolutions':return canonical([list(key(v['subject'])),v['property']])
 if collection=='coverage':return canonical([v['sourceInstanceId'],v['scope']])
 if collection=='capabilities':return v['key']
 return v['id']
class Store:
 def __init__(self,snapshot):
  validate_snapshot(snapshot);self._snapshot=copy.deepcopy(snapshot);self._commits={};self._seen_epochs={snapshot['accessEpoch']}
 def read(self):return copy.deepcopy(self._snapshot)
 def apply(self,delta):
  validator('Delta').validate(delta);s=self._snapshot
  require(all(delta[k]==s[k] for k in ('namespaceId','workspaceId','accessEpoch','protocolVersion')),'foreign stream or stale authorization epoch')
  h=digest(delta);rev=delta['revision'];cid=delta['commitId']
  if rev<=s['revision']:
   prior=self._commits.get(rev)
   if prior==(cid,h):return 'duplicate'
   if prior is not None:raise ValueError('same revision conflict')
   return 'resync-required'
  require(all(cid!=v[0] for v in self._commits.values()),'reused commit identity')
  if delta['baseRevision']!=s['revision'] or rev!=s['revision']+1:return 'resync-required'
  staged=copy.deepcopy(s);maps={c:{record_key(c,v):v for v in staged[c]} for c in COLLECTIONS};seen=set()
  for m in delta['mutations']:
   c,k,op=m['collection'],m['key'],m['op']; require((c,k) not in seen,'duplicate mutation');seen.add((c,k));target=maps[c]
   if op=='put':
    require('value' in m and record_key(c,m['value'])==k,'mutation identity mismatch')
    if c=='events' and k not in target:
     require(delta['cause'] in ('business','backfill'),'non-business commit cannot create event')
     require(m['value'].get('arrival')==('live' if delta['cause']=='business' else 'backfill'),'event delivery classification mismatch')
    if c=='events' and k in target:
     require(m['value'].get('arrival')==target[k].get('arrival'),'event delivery classification immutable')
    target[k]=copy.deepcopy(m['value'])
   else:
    require('value' not in m and k in target,'invalid removal')
    require(m['reason'] in ('retire','retract','evict'),'removal reason invalid');del target[k]
  for c in COLLECTIONS:staged[c]=list(maps[c].values())
  staged['revision']=rev;validate_snapshot(staged);self._snapshot=staged;self._commits[rev]=(cid,h);return 'applied'
 def replace_authorized(self,new):
  """Caller must be trusted authority; purges only this store's previous view."""
  s=self._snapshot;require(all(new[k]==s[k] for k in ('namespaceId','workspaceId','protocolVersion')),'foreign stream')
  require(new['accessEpoch'] not in self._seen_epochs,'authorization epoch must be fresh')
  validate_snapshot(new);self._snapshot=copy.deepcopy(new);self._seen_epochs.add(new['accessEpoch']);self._commits.clear()
