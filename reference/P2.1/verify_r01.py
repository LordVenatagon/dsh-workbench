from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,hashlib,json
raw=Path(sys.argv[1]).read_bytes(); assert hashlib.sha256(raw).hexdigest()=='3dce24f37082b4c2e38b795dea30bea021af0d713421f3d57905adbe5d982f44'
s=raw.decode(); start=s.index(' if(attentionEnabled451&&!document.hidden&&!reduced()){',s.index('function syncAttention451()')); end=s.index('  // Unread mainline completions',start)
old=s[start:end]; tone=old[old.index('   const tone='):old.index('   for(const n of all')]; cluster=old[old.index('   for(const c of all'):old.rindex('\n  }')]; pulse=old[old.index('   for(const n of all'):old.index('   // A count-only')]; new=' '+tone.strip()+'\n if(!currentScope){\n'+cluster+'\n }\n if(attentionEnabled451&&!document.hidden&&!reduced()){\n  if(!currentScope){\n'+pulse+'  }\n'
patched = s[:start] + new + s[end:]
patched = patched.replace('<title>DSH Workbench ·', '<title>DSH WorkNerve ·')
patched = patched.replace('</svg></span>DSH Workbench</div>', '</svg></span>DSH WorkNerve</div>')
out = Path(__file__).parent
(out / 'candidate').mkdir(exist_ok=True)
(out / 'candidate' / 'Atlas-4.5.6-R01-preview.html').write_bytes(patched.encode())
import difflib
(out/'candidate'/'R01.diff').write_text(''.join(difflib.unified_diff(old.splitlines(True),new.splitlines(True),fromfile='frozen syncAttention451 excerpt',tofile='candidate syncAttention451 excerpt')))
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for label,html in [('original',s),('candidate',patched)]:
  for reduced,enabled in [('reduce',False),('no-preference',False),('no-preference',True)]:
   page=b.new_page(viewport={'width':1440,'height':900},reduced_motion=reduced); errors=[]; page.on('pageerror',lambda e:errors.append(str(e))); page.set_content(html); page.evaluate('(enabled)=>{attentionSet451(enabled);document.querySelector(\'[data-row="031"]\').scrollIntoView({block:"center"});layoutLabels();scheduleAttention451()}',enabled); page.wait_for_timeout(350); r=page.evaluate('''()=>({clusters:all('[data-row="031"] .cluster').map(n=>({text:n.textContent,risk:n.dataset.summaryRisk??null,animation:getComputedStyle(n).animationName,before:getComputedStyle(n,'::before').animationName})),pulses:all('.attention-pulse451').length})'''); r.update(label=label,reduced=reduced,enabled=enabled,errors=errors); results.append(r); page.screenshot(path=str(out/'evidence'/f'r01-{label}-{reduced}-{enabled}.png')); page.close()
 b.close()
(out/'evidence'/'r01.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)); print(json.dumps(results,ensure_ascii=False));
for r in results:
 if r['label']=='candidate':
  assert not r['errors']; assert any(c['risk']=='late' for c in r['clusters']); assert all(c['animation']==c['before']=='none' for c in r['clusters']);
  if r['reduced']=='reduce' or not r['enabled']: assert r['pulses']==0
