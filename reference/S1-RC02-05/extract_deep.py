from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,hashlib
p=Path(sys.argv[1]); raw=p.read_bytes(); assert hashlib.sha256(raw).hexdigest()=='3dce24f37082b4c2e38b795dea30bea021af0d713421f3d57905adbe5d982f44'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for mode in ['default','stress500']:
  page=b.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce'); errors=[]; page.on('pageerror',lambda e:errors.append(str(e))); page.set_content(raw.decode())
  if mode=='stress500':page.locator('#dataset').select_option('500')
  result=page.evaluate('''()=>({now,base,phases,data:structuredClone(data),events:changeEvents(),refs:[...changeCatalog44().refs],expected:data.map(t=>({id:t.id,archived:archived(t),next:nextMilestone(t),due:phases.map((_,i)=>stageDue(t,i))})),scopes:[...scopeCatalog.values()].map(s=>({...s,rows:s.rows.map(r=>({...r,assignment:scopeAssignment(s,r)}))})),artifacts,peopleDirectory,requirementPeople,systemPeople,taskPeople,bugPeople,systemNames,ownSystem,changes:data.map(t=>[t.id,changes(t)])})''')
  result['errors']=errors;result['browser']=b.version
  assert not errors,errors
  Path('atlas-mapping/'+mode+'-legacy-sidecar.json').write_text(json.dumps(result,ensure_ascii=False));print(mode,len(result['data']),len(result['scopes']),len(result['artifacts']),len(result['peopleDirectory']),len(result['events']));page.close()
 b.close()
