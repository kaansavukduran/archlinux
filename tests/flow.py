"""Run with Python Playwright and Chromium. Pass the deployed URL as argument 1."""
from playwright.sync_api import sync_playwright
import sys, shutil
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3090'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for w,h,os,net,desktop in [(1340,820,'win','wifi','Plasma'),(390,844,'mac','wired','GNOME'),(320,568,'ubuntu','wifi','Xfce'),(800,390,'win','wired','GNOME')]:
  page=browser.new_page(viewport=dict(width=w,height=h))
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_default_timeout(6000)
  page.goto(url)
  def click(selector):
   page.locator(selector).first.click()
  def act(a):click('.window [data-act="'+a+'"]')
  def primary():click('.window .primary')
  def complete():
   assert page.locator('.return b').count(),page.locator('.window').inner_text()
   act('open:guide')
   act('next')
  def run(cmd):
   page.fill('#cmd',cmd)
   page.press('#cmd','Enter')
  def pick(a):click(f'[data-pick="{a}"]')
  if w==1340:
   page.evaluate("localStorage.setItem('arch-atolyesi-v1',JSON.stringify({step:9,installed:true,booted:true,draft:'Önceki not',files:{'eski.txt':'eski'}}))")
   page.reload()
  assert page.locator('.os button').count()==3
  cpu,gpu,family,driver,backup={
   1340:('amd','nvidia','recent','nvidia','erase'),
   390:('intel','hybrid','demo','nvidia','checked'),
   320:('intel','nvidia','older','nouveau','erase'),
   800:('amd','intel','','open','checked'),
  }[w]
  def state():return page.evaluate("JSON.parse(localStorage.getItem('arch-atolyesi-v1'))")
  steps=[os,'hardware',backup]+ 'mirror iso match'.split()
  steps+=dict(win='portable plug stick iso gpt dd',mac='apple move plug iso stick',ubuntu='writer plug stick')[os].split()
  steps+='write eject on f12 usb live @'.split()+[net]
  if net=='wifi':steps+=['@']*6
  steps+='@ @ @ @ en tr default auto nvme0n1 ext4 none yes systemd linux arch ada yes desktop'.split()
  steps+=[desktop]+(['plasma-meta'] if desktop=='Plasma' else [])+[driver]+'default pipewire nm defaults zip tr sync install yes progress progress progress reboot ssd linux ready login'.split()
  for ix,key in enumerate(steps):
   assert not page.locator('.shortcuts').count()
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(w,key)
   if page.locator('.globalMenu').count():
    if key=='en':
     gloss=page.locator('.globalMenu [aria-current] small')
     assert gloss.is_visible() and 'dili' in gloss.inner_text()
     click('#translate')
     assert not gloss.is_visible()
     click('#translate')
     assert gloss.is_visible()
    click('.globalMenu [aria-current]')
   if key=='hardware':
    click('#partsReady')
    assert page.inner_text('#oops')
    page.select_option('#setup-graphics',gpu)
    if family:
     click('#samplePC')
     assert page.input_value('#setup-hardware')=='amd'
     assert page.input_value('#setup-family')==''
    page.select_option('#setup-hardware',cpu)
    assert page.input_value('#setup-graphics')==gpu
    if family:
     click('#partsReady')
     assert 'NVIDIA' in page.inner_text('#oops')
     if family=='demo':click('#samplePC')
     else:page.select_option('#setup-family',family)
    page.reload()
    assert page.input_value('#setup-hardware')==cpu
    assert page.input_value('#setup-graphics')==gpu
    if family:assert page.input_value('#setup-family')==family
    click('#partsReady')
    assert page.locator('.screen [data-pick]').first.get_attribute('data-pick')=='erase'
    continue
   if key==driver:
    if w==1340:
     page.select_option('#setup-graphics','amd')
     pick('nvidia')
     assert 'AMD' in page.inner_text('#oops')
     page.select_option('#setup-graphics','nvidia')
     page.select_option('#setup-family','recent')
     page.reload()
     pick('intel')
     assert 'Bu satır NVIDIA' in page.inner_text('#oops')
     assert state()['setup']['answers']['hardware']==cpu
    if family=='older':
     pick('nvidia')
     assert 'Turing+' in page.inner_text('#oops')
    assert page.input_value('#setup-graphics')==gpu
   if key=='install':
    summary=page.inner_text('.screen pre')
    assert ('Yedek alınmayacak' if backup=='erase' else 'Kopya kontrol edildi') in summary
    if family:assert 'NVIDIA' in summary
   if key=="checked":
    pick('backup')
    for v in ['external','photo','note','red','restore','compare']:pick(v)
   if key=='yes' and page.locator('.configRead').count():
    pick('danger')
    assert 'fotoğraf' in page.inner_text('#oops')
    for v in ['no','unmark','inspect','identified']:pick(v)
   if key=='stick':
    pick('photos')
    assert page.locator('#oops').inner_text()
    page.reload()
   if key=='nvme0n1':
    pick('sda')
    assert 'dosyaların' in page.locator('#oops').inner_text()
   if key=='match':
    click('.signature summary')
    click('[data-check=unknown]')
    assert 'Dur' in page.inner_text('.signResult')
    click('[data-check=ok]')
    assert '✓' in page.inner_text('.signResult')
    click('.signature summary')
    pick('bad')
    assert 'Beşinci grubu' in page.inner_text('#oops')
    assert page.evaluate('[...document.querySelectorAll(".hashList *")].every(x=>x.scrollWidth<=x.clientWidth+1||x.tagName==="B"||x.tagName==="BR")')
   if key=='@':
    page.fill('#practice','hata')
    page.press('#practice','Enter')
    assert page.locator('#oops').inner_text()
    result={'cat':'bits','ping':'ok','timedatectl':'yes','lsblk':'nvme0n1'}
    command=page.locator('#copy').inner_text().split()[0]
    if command=='cat':
     click('.keyHelp summary')
     pick('loadkeys trq')
     assert 'Türkçe Q' in page.inner_text('.remember')
    if command in ('cat','lsblk','archinstall'):
     click('.gloss summary')
     assert {'cat':'çipte','lsblk':'sütun','archinstall':'yönetici'}[command] in page.locator('.gloss dl').inner_text()
     click('.gloss summary')
    if command=='lsblk':
     click('[data-act="real:lsblk"]')
     assert "2 · Diskler" in page.locator('[data-tab][aria-current]').inner_text()
     click('[data-exit]')
    if command=='archinstall':
     page.reload()
     assert '128 GB' in page.locator('.remember').inner_text()
     click('#prev')
     assert page.locator('#copy').inner_text().startswith('lsblk')
     click('#copy')
     click('#inputLine button')
     pick('nvme0n1')
    click('#copy')
    assert page.input_value('#practice')==page.locator('#copy').inner_text()
    assert not page.locator('#oops').inner_text()
    click('#inputLine button')
    if command!='archinstall':
     if command=='lsblk':
      pick('sda')
      assert 'fotoğraf' in page.locator('#oops').inner_text()
      page.reload()
      assert page.locator('.resultBoard').count()
     pick(result.get(command,'continue'))
   else:pick(key)
  assert page.locator('body').get_attribute('class')==desktop
  config=state()['configuration']
  assert (config['hardware'],config['graphics'],config['gpu'],config['backup'])==(cpu,gpu,driver,backup)
  if desktop=='Plasma':assert config['flavor']=='plasma-meta'
  if w==1340:
   assert page.evaluate("JSON.parse(localStorage.getItem('arch-atolyesi-v1')).files['eski.txt']")=='eski'
  primary()
  if net=='wifi':
   act('check')
   assert not page.locator('.return b').count()
   act('connect')
  act('check')
  complete()
  primary()
  act('preview:GNOME')
  act('apply')
  complete()
  primary()
  if w==1340:assert page.input_value("textarea")=="Önceki not"
  page.fill("textarea","")
  act('save')
  assert not page.locator('.return b').count()
  page.fill('textarea','Iğdır ÇçĞğİıÖöŞşÜü <test>')
  act('save')
  complete()
  page.reload()
  primary()
  page.fill('textarea','kaybolacak')
  act('open:power')
  act('boot')
  act('file:notum.txt')
  assert page.locator('pre').inner_text()=='Iğdır ÇçĞğİıÖöŞşÜü <test>'
  complete()
  primary()
  act('layer:0')
  assert not page.locator('.return b').count()
  act('layer:1')
  complete()
  primary()
  click('.dictionary summary:has-text("Komutları keşfet")')
  click('[data-act="type:lspci -k -d ::03xx"]')
  assert page.input_value('#cmd')=='lspci -k -d ::03xx'
  page.press('#cmd','Enter')
  expected={'nvidia':'nvidia','nouveau':'nouveau','open':'i915'}[driver]
  assert 'Kernel driver in use: '+expected in page.inner_text('#log')
  if gpu=='hybrid':assert page.inner_text('#log').count('Kernel driver in use:')==2
  run('pacman -Q zip')
  assert 'zip 3.0' in page.inner_text('#log')
  if driver=='nvidia':
   run('pacman -Q nvidia-open')
   assert 'nvidia-open 620' in page.inner_text('#log')
  for c in ['pwd','ls','cat notum.txt']:run(c)
  complete()
  primary()
  if backup=='erase':assert 'yedek almadın' in page.inner_text('.window')
  act('review')
  act('type:sudo pacman -Syu')
  click('#shell button')
  act('reply:n')
  assert not page.locator('.return b').count()
  run('sudo pacman -Syu')
  act('reply:y')
  complete()
  primary()
  for c in ['pacman -Ss tree','sudo pacman -S tree','y','pacman -Q tree']:run(c)
  complete()
  primary()
  for c in ['mkdir Projeler','cp notum.txt Projeler/','cat Projeler/notum.txt']:run(c)
  run("nano deneme.txt")
  page.fill("#edit","öğrenci notu <b>")
  page.press("#edit","Control+o")
  page.press("#writeName","Enter")
  act("leave")
  run("cat deneme.txt")
  assert "öğrenci notu <b>" in page.inner_text("#log")
  page.press("#cmd","ArrowUp")
  assert page.input_value("#cmd")=="cat deneme.txt"
  run("chmod u-r deneme.txt")
  click('#bar [data-act="open:files"]')
  act("file:deneme.txt")
  assert "Okuma iznin yok" in page.inner_text("#msg")
  click('#bar [data-act="open:term"]')
  run("chmod u+r deneme.txt")
  click('#bar [data-act="open:files"]')
  act("file:deneme.txt")
  assert page.inner_text("pre")=="öğrenci notu <b>"
  click('#bar [data-act="open:term"]')
  run('pacman -Qo /usr/bin/tree')
  assert "tree" in page.inner_text("#log")
  run('nano "Ders Notu.txt"')
  page.fill("#edit","Birinci ders")
  act("write")
  click("#writeName")
  act("leave")
  for c in ['cp "Ders Notu.txt" Belgeler/', 'cd Belgeler', 'chmod 600 "Ders Notu.txt"', 'less "Ders Notu.txt"']:run(c)
  assert page.inner_text('#readPage')=="Birinci ders"
  page.keyboard.press("q")
  run("cd ~")
  run("rm deneme.txt")
  assert page.inner_text('label[for=cmd]')=="[y/N]"
  page.press("#cmd","Control+c")
  run("cat deneme.txt")
  assert page.inner_text("#log").strip().endswith("öğrenci notu <b>")
  click('#bar [data-act="open:files"]')
  act('file:Belgeler')
  act('file:Belgeler/Ders Notu.txt')
  assert "iki yoldan" in page.inner_text('#msg')
  act('open:guide')
  page.reload()
  act('open:list')
  assert '9 / 9' in page.locator('.body').inner_text()
  act('close')
  click("#bar [data-act=\"open:menu\"]")
  act("open:install")
  act('replay')
  assert page.locator('.os button').count()==3
  assert not errors,errors
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  print(url,w,os,net,desktop,cpu,gpu,driver,backup,'9 / 9 ✓',flush=True)
  page.close()
