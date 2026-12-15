"""Complete the seven exercises and verify shared file content in explorer."""
from playwright.sync_api import sync_playwright
import sys
from shutil import which

url=sys.argv[1] if len(sys.argv)>1 else "http://localhost:3090/"
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which("chromium"),args=["--no-sandbox"])
    for width in (1366,320):
        page=browser.new_page(viewport=dict(width=width,height=780),has_touch=width==320)
        page.set_default_timeout(8000)
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.goto(url+'#dersler',timeout=50000)
        def click(selector):
            target=page.locator(selector).first
            if width==320: target.tap()
            else:target.click()
        def act(key):click('[data-cl="'+key+'"]')
        def check():
            assert not errors,errors
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            assert page.evaluate("""[...document.querySelectorAll('.clLab,.clLog,.clTerminal,.clForm,.clLab button')].every(x=>x.scrollWidth<=x.clientWidth+1)""")
        def shot(k):
            if len(sys.argv)>2:page.screenshot(path=sys.argv[2]+str(width)+k+".png",full_page=True)
        def topic(k):
            click('[data-cl="topic"][data-value="'+k+'"]')
            check()
        box=page.locator('.clForm input')
        def send(*lines):
            for line in lines:
                box.fill(line)
                box.press("Enter")
                check()
        click('[data-destination="consolelab"]')
        shot("start")
        box.fill('ca')
        box.press('Tab')
        assert box.input_value()=="cat "
        send("zsh","echo $SHELL","echo $0","exit")
        box.press("ArrowUp")
        assert box.input_value()=="exit"
        topic('users')
        send("id","touch ~/ozel.txt","chmod 600 ~/ozel.txt","ls -l ~/ozel.txt","sudo -u ece cat ~/ozel.txt")
        assert "Permission denied" in page.inner_text(".clLog")
        topic('editor')
        act("example")
        box.press("Enter")
        area=page.locator(".clNano textarea")
        area.fill("Mavi\nYeşil")
        page.reload()
        assert area.input_value()=="Mavi\nYeşil"
        shot("nano")
        if width==320:
            act("write")
            click(".clConfirm button")
            act("close")
        else:
            area.press("Control+o")
            page.keyboard.press("Enter")
            area.press("Control+x")
        send("cat ~/satirlar.txt")
        topic('pipe')
        send("echo Mavi > ~/renkler.txt","echo Mor >> ~/renkler.txt","echo Mavi >> ~/renkler.txt","cat ~/renkler.txt | sort | uniq > ~/liste.txt","wc -l ~/liste.txt")
        assert "2 ~/liste.txt" in page.inner_text(".clLog")
        shot("pipe")
        topic('process')
        send("sleep 300 &","ps","kill 2401","ps")
        topic('service')
        send("systemctl status bluetooth","sudo systemctl start bluetooth","systemctl is-enabled bluetooth","sudo systemctl enable bluetooth","journalctl -u bluetooth","systemctl status bluetooth")
        topic('update')
        send("sudo pacman -Syu")
        act("yes")
        send("pacman -Q linux","uname -r")
        assert "7 / 7" in page.inner_text('.clNav'),page.inner_text('.clLab')
        shot('done')
        assert 'Yeni sürüm diskte' in page.inner_text('.clKernel')
        act('reboot')
        send('uname -r')
        assert 'Yeni çekirdek çalışıyor' in page.inner_text('.clKernel')
        act("exit")
        assert page.evaluate("JSON.parse(localStorage.getItem('arch-atolyesi-v1')).learned.consolelab")
        click('[data-destination="explorer"]')
        click('[data-ex="go"][data-path="/home/ada"]')
        click('[data-ex="open"][data-path="/home/ada/satirlar.txt"]')
        assert "Yeşil" in page.inner_text('.expLog')
        assert not errors, errors
        page.close()
        print("consolelab",width,"OK",flush=True)
    browser.close()
