"""Enter firmware via the normal guided course, return and verify the map."""
from playwright.sync_api import sync_playwright
import sys,shutil
base=sys.argv[1] if len(sys.argv)>1 else "http://localhost:3187/"
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=shutil.which("chromium"),args=["--no-sandbox"])
 for width,height in [(1440,900),(320,568)]:
  page=b.new_page(viewport=dict(width=width,height=height))
  page.set_default_timeout(9000)
  errors=[]
  page.on("pageerror",lambda e:errors.append(str(e)))
  page.goto(base,timeout=40000)
  def click(selector): page.locator(selector).first.click()
  def fits():
   assert not errors,errors
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  def pick(k):click('[data-pick="'+k+'"]')
  def act(*ids):
   for k in ids:
    click('[data-fw="'+k+'"]')
    fits()
  def shot(k):
   if len(sys.argv)>2:page.screenshot(path=sys.argv[2]+str(width)+k+".png",full_page=True)
  pick('win')
  click('#samplePC')
  click('#partsReady')
  for k in 'erase mirror iso match portable plug stick iso gpt dd write eject on'.split():pick(k)
  assert page.locator('.postShow').is_visible()
  if width==1440:page.keyboard.press('Delete')
  else:click('[data-act="lab:firmware"]')
  shot('post')
  act('menu','usb','setup','security')
  shot('utility')
  act('toggle','disable')
  page.reload()
  assert 'Disabled' in page.inner_text('.fwPanel')
  if width==1440:page.keyboard.press('F10')
  else:act('save')
  act('no','exit','discard','menu','usb')
  assert 'Invalid signature' in page.inner_text('.fwPanel')
  act('setup','security','toggle','disable','save','yes','menu','usb','linux','check','next')
  assert 'F11' in page.inner_text('.fwPanel')
  act('menu','disk','change')
  assert 'Dur' in page.inner_text('.fwStatus')
  act('stop')
  assert '2 / 2' in page.inner_text('.fwTop')
  act('leave')
  assert page.locator('.postShow').is_visible()
  pick('f12')
  pick('usb')
  assert page.locator('[data-pick=live]').is_visible()
  click('.mapOpen')
  assert 'Tamamlandı' in page.inner_text('[data-destination=firmware]')
  click('[data-group=exam]')
  assert page.evaluate('document.activeElement.id')=='group-exam'
  page.goto(base+'#uefi')
  assert page.locator('.fwTop').is_visible()
  fits()
  page.close()
  print('UEFI OK',width,flush=True)
