from pathlib import Path
import ctypes,http.server,threading,urllib.request,urllib.error
from playwright.sync_api import sync_playwright
ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(),0x4000)
root=Path(__file__).resolve().parent
public=root/'dist'
assert set(p.name for p in public.iterdir())=={'index.html','aurel.css','coach.js','creator.js','geo.js','network.js','planner.js','booking.js','social-preview.jpg'}
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(public),**kwargs)
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/'
for private in ['server.py','journeys.sqlite','README.md']:
 try:urllib.request.urlopen(url+private);raise AssertionError('Unexpected public file')
 except urllib.error.HTTPError as e:assert e.code==404
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--renderer-process-limit=1'])
 errors=[]
 try:
  page=b.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce')
  page.set_default_timeout(40000)
  page.on('pageerror',lambda error:errors.append(str(error)))
  page.goto(url)
  page.wait_for_function("placeLoaded && document.body.classList.contains('ready')")
  assert page.title()=='Aurel | Interactive 3D Bus Booking'
  assert not page.locator('dialog[open]').count()
  page.click('[data-coach=Jade]')
  page.wait_for_function("sceneState.color==='Jade'")
  page.click('#direct')
  page.locator('#map').get_by_text('U7',exact=True).click()
  page.click('#bookNow')
  page.fill('#passengers input','Demo Traveller')
  page.click('#passengers button')
  page.click('#confirm')
  page.wait_for_selector('article')
  assert 'Booking confirmed' in page.locator('#panel').inner_text()
  page.reload()
  page.wait_for_selector('body.ready')
  page.click('#trips')
  page.wait_for_selector('article')
  assert page.locator('article').count()==1
  page.locator('article button').click()
  page.get_by_text('Confirm cancellation').click()
  page.wait_for_function("document.querySelectorAll('article').length===0")
  mobile=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
  mobile.goto(url)
  mobile.wait_for_selector('body.ready')
  assert mobile.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  print('Static deployment passed: desktop booking, reload, cancellation, mobile layout and private-file exclusions.')
 finally:
  b.close()
  srv.shutdown();srv.server_close()
