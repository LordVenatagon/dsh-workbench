from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,hashlib
p=Path(sys.argv[1]); out=Path(__file__).parent/'fixtures'; raw=p.read_bytes(); assert hashlib.sha256(raw).hexdigest()=='3dce24f37082b4c2e38b795dea30bea021af0d713421f3d57905adbe5d982f44'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for mode in ['default','500']:
  page=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce'); errors=[]; page.on('pageerror',lambda e:errors.append(str(e))); page.set_content(raw.decode());
  if mode=='500': page.locator('#dataset').select_option('500')
  result=page.evaluate('''()=>({now,base,phases,data:structuredClone(data),events:changeEvents(),refs:[...changeCatalog44().refs],expected:data.map(t=>({id:t.id,archived:archived(t),next:nextMilestone(t),due:phases.map((_,i)=>stageDue(t,i))}))})'''); result['errors']=errors; result['browser']=b.version
  (out/(mode+'.json')).write_text(json.dumps(result,ensure_ascii=False)); print(mode,len(result['data']),len(result['events']),errors); page.close()
 b.close()
