from pathlib import Path
from playwright.sync_api import sync_playwright
import ctypes
root=Path(__file__).resolve().parent
checks=root/'Checks'
checks.mkdir(exist_ok=True)
ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(),0x4000)
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--renderer-process-limit=1'])
 errors=[]
 try:
  page=b.new_page(viewport={'width':1160,'height':720},reduced_motion='reduce')
  page.set_default_timeout(45000)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto((root/'Exports'/'Aurel-Booking.html').resolve().as_uri())
  page.wait_for_function("window.placeLoaded && document.body.classList.contains('ready')")
  page.screenshot(path=checks/'metro-demo.jpg')
  for n,origin,dest in [('coast','Bangalore','Panaji'),('valley','Pune','Sangli')]:
   page.click('#searchTrips')
   page.fill('#fromCity',origin);page.press('#fromCity','Enter')
   page.fill('#toCity',dest);page.press('#toCity','Enter')
   page.click('#find');page.wait_for_selector('.coachRow button:enabled')
   page.screenshot(path=checks/f'search-{n}.jpg')
   page.click('.coachRow:nth-child(2) button')
   page.wait_for_function('window.placeLoaded && !document.querySelector("dialog").open')
   print(page.locator('#city').inner_text().encode('ascii','replace'),page.evaluate("sceneState.location.view"),flush=True)
   page.screenshot(path=checks/f'{n}-demo.jpg')
  page.click('#direct');page.locator('#map').get_by_text('U7',exact=True).click()
  page.click('#bookNow')
  page.fill('#passengers input','Demo')
  page.click('#passengers button')
  page.click('#confirm')
  page.wait_for_selector('article')
  assert 'Booking confirmed' in page.locator('#panel').inner_text()
  assert not errors,errors
  print('Single file passes',flush=True)
 finally:
  print('Errors',errors)
  b.close()
