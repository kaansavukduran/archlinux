"""Both views share files. Enter the lab through the public lesson map."""
import sys
from shutil import which
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3090/"
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which("chromium"),args=["--no-sandbox"])
    for width in [1440,320]:
        page=browser.new_page(viewport=dict(width=width,height=820),has_touch=width==320)
        page.set_default_timeout(7000)
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.goto(base+"#dersler",timeout=50000)
        page.locator("[data-destination=explorer]").click()
        def check():
            assert not errors,errors
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            assert page.evaluate("[...document.querySelectorAll('.expLab,.expGrid,.expLog,.expLine,.expLab button')].every(x=>x.scrollWidth<=x.clientWidth+1)")
        def click(k,path=None):
            b=page.locator(f'[data-ex="{k}"]'+(f'[data-path="{path}"]' if path else '')).first
            if width==320:b.tap()
            else:b.click()
            check()
        def cmd(line):
            box=page.locator('.expLine input')
            box.fill(line)
            box.press('Enter')
            check()
        def shot(name):
            if len(sys.argv)>2: page.screenshot(path=sys.argv[2]+str(width)+name+'.png',full_page=True)
        shot('first')
        click("open","/root")
        assert "Permission denied" in page.inner_text(".expLog")
        for i,path in enumerate(["etc/hostname","usr/bin/pacman","var/log/pacman.log","boot/vmlinuz-linux","dev/nvme0n1","proc/meminfo","tmp"]):
            click("go","/")
            part=""
            for name in path.split("/"):
                part+="/"+name
                click("open",part)
            if i==2:
                page.reload()
                shot('log')
        click('scratch')
        assert 'prova.txt' in page.inner_text('.expGrid')
        click('restart')
        assert 'prova.txt' not in page.inner_text('.expGrid')
        click('go','/home/ada')
        cmd('mkdir "Kendi belgelerim"')
        assert "Kendi belgelerim" in page.inner_text('.expGrid')
        click('save')
        page.locator('.expInput textarea').fill('Bugün Arch kurdum.')
        page.locator('.expInput button[type=submit]').click()
        assert "7 / 8" in page.inner_text('.expTop')
        cmd("cat ~/ilk.txt")
        assert "Bugün Arch kurdum." in page.inner_text('.expLog')
        assert "8 / 8" in page.inner_text('.expTop')
        shot("finish")
        click("exit")
        assert page.evaluate("JSON.parse(localStorage.getItem('arch-atolyesi-v1')).learned.explorer")
        print("explorer",width,"OK",flush=True)
        page.close()
    browser.close()
