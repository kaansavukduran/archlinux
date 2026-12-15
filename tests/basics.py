from playwright.sync_api import sync_playwright
import sys,shutil
base=sys.argv[1] if len(sys.argv)>1 else "http://localhost:3090/"
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which("chromium"),args=['--no-sandbox'])
 for width in (1366,320):
  p=b.new_page(viewport=dict(width=width,height=768))
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base)
  p.click('.bsStart')
  def click(seq):
   for key in seq.split():
    p.click('[data-bs="'+key+'"]')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),key
    assert p.evaluate("Array.from(document.querySelectorAll('.bsLab button')).every(x=>x.scrollWidth<=x.clientWidth+1 && x.scrollHeight<=x.clientHeight+2)"),key
    assert not errors,errors
  click('power uefi ssd')
  assert 'No bootable' in p.inner_text('[role=status]')
  if len(sys.argv)>2:p.screenshot(path=sys.argv[2]+str(width)+'.png',full_page=True)
  click('usb cpu gpu login arch ubuntu win compare both write ssd edit')
  p.reload()
  assert 'Merhaba Arch' in p.inner_text('.bs-ram') and 'Merhaba Arch' not in p.inner_text('.bs-ssd')
  click('off changed saved exit')
  p.wait_for_selector('.welcome')
  p.click('.mapOpen')
  assert 'Tamamlandı' in p.inner_text('[data-destination=basics]')
  p.close()
  print('Temeller',width,'OK',flush=True)
 b.close()
