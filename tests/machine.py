import sys,shutil
from playwright.sync_api import sync_playwright
base=sys.argv[1] if len(sys.argv)>1 else "http://localhost:3090/"
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which("chromium"),args=["--no-sandbox"])
 for w in (1366,320):
  p=b.new_page(viewport=dict(width=w,height=820))
  errors=[]
  p.on("pageerror",lambda e:errors.append(str(e)))
  p.goto(base)
  p.click('[data-pick=win]')
  p.click('[data-act="lab:machine"]')
  def choose(name,val):p.select_option('[data-spec='+name+']',val)
  p.click('[data-mc=laptop]')
  assert 'Windows' in p.inner_text('.pcAdvice')
  choose('processor','apple')
  assert 'x86-64' in p.inner_text('.pcAdvice')
  choose('processor','ryzen')
  choose('card','old')
  choose('ram','24')
  p.click('[data-mc=add]')
  p.fill('[data-size="1"]','0')
  p.click('[data-mc=save]')
  assert p.locator('.pcRisk').count()
  p.fill('[data-size="1"]','1024')
  p.reload()
  assert p.input_value('[data-size="1"]')=='1024'
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if len(sys.argv)>2:p.screenshot(path=sys.argv[2]+str(w)+'.png',full_page=True)
  p.click('[data-mc=save]')
  assert p.input_value('#setup-hardware')=='amd'
  assert p.input_value('#setup-graphics')=='nvidia'
  assert p.input_value('#setup-family')=='older'
  assert '24 GiB' in p.inner_text('.display')
  p.click('#partsReady')
  assert 'Windows' in p.inner_text('.pcContext')
  assert p.locator('.display [data-pick]').first.get_attribute('data-pick')=='erase'
  p.goto(base+'#bios')
  assert p.input_value('.bb-lab select')=='msi'
  p.goto(base+"#diskler")
  assert "nvme1n1" in p.inner_text(".ly-lab") and "1024" in p.inner_text(".ly-lab")
  assert "Windows" in p.inner_text(".ly-lab")
  p.goto(base+"#bilgisayar")
  choose("card","gtx16")
  choose("wifi","none")
  p.click("[data-mc=save]")
  p.goto(base+"#final")
  profile_text=p.inner_text("[data-final=personal]")
  assert all(value in profile_text for value in ("GTX 1660","24 GiB","Ethernet","Ryzen")),profile_text
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  for key in ("personal","usb","medium"):
   p.click("[data-final="+key+"]")
  def command(text):
   p.fill("#finalCmd",text)
   p.press("#finalCmd","Enter")
  command("lspci -k")
  assert "GTX 1660" in p.inner_text(".finalScreen pre")
  command("archinstall")
  p.reload()
  status=p.inner_text(".aistatus")
  assert "GTX 1660" in status and "24 GiB" in status,status
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if len(sys.argv)>2:p.screenshot(path=sys.argv[2]+str(w)+"-profile.png",full_page=True)
  assert not errors,errors
  print(w,'profile OK',flush=True)
  p.close()
 b.close()
