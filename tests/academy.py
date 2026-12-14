"""Check discovery, practice entry and resuming the real course on narrow screens."""
from playwright.sync_api import sync_playwright
import sys, shutil
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox'])
 for width in [320,384,1200]:
  page=b.new_page(viewport=dict(width=width,height=736))
  page.set_default_timeout(5500)
  errors=[]
  page.on("pageerror",lambda e:errors.append(str(e)))
  page.goto(sys.argv[1] if len(sys.argv)>1 else "http://localhost:3187")
  def click(sel):page.locator(sel).first.click()
  def lab(name):click('[data-destination="'+name+'"]')
  def fits():
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,page.locator('body').inner_text()[:300])
   assert not errors,errors
  def shot(k):
   if len(sys.argv)>2 and width==384:page.screenshot(path=sys.argv[2]+k+'.png')
  shot('welcome')
  click('[data-pick=win]')
  click('.labLink')
  fits()
  click('[data-hw=exit]')
  assert 'Adım 2' in page.inner_text('.counter')
  click('.mapOpen')
  fits()
  shot('map')
  lab('installer')
  fits()
  click('[data-item=ok]')
  fits()
  shot('installer')
  click('[data-item=diskMenu]')
  page.reload()
  click('[data-item=layout]')
  click('[data-item=auto]')
  fits()
  click('[data-ai=exit]')
  fits()
  for dest,attr,choice in [("daily","daily","open-daily-session"),("clinic","lab","clinic-wifi")]:
   lab(dest)
   fits()
   shot(dest)
   click(f'[data-{attr}="{choice}"]')
   page.reload()
   fits()
   shot(dest+'detail')
   click(f'[data-{attr}=exit]')
   fits()
  lab("return")
  assert 'Adım 2' in page.inner_text('.counter')
  assert not errors,errors
  page.close()
  print('map',width,'OK')
