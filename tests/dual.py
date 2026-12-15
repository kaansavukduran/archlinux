"""Exercise both boot orders from the real lesson map in Chromium."""
from playwright.sync_api import sync_playwright
from shutil import which
import sys

url=(sys.argv[1] if len(sys.argv)>1 else "http://localhost:3090/").split("#")[0]
with sync_playwright() as pl:
    browser=pl.chromium.launch(executable_path=which("chromium"),args=["--no-sandbox"])
    for w,h in [(1366,768),(320,568)]:
        errors=[]
        page=browser.new_page(viewport=dict(width=w,height=h),has_touch=w<500)
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url+"#dersler",timeout=55000)
        page.set_default_timeout(18000)
        page.locator('[data-destination="dual"]').click()
        def check():
            assert not errors,errors
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert page.evaluate('[...document.querySelectorAll(".db-lab *:not(input)")].every(e=>e.scrollWidth<=e.clientWidth+2||getComputedStyle(e).display==="inline")'),page.locator(".db-lab").inner_text()
        def shot(name):
            if len(sys.argv)>2:
                page.screenshot(path=f'{sys.argv[2]}{w}-{name}.png',full_page=True)
        def click(key):
            page.locator(f'[data-dual="{key}"]').first.click()
            check()
        check()
        shot('start')
        click('risk')
        assert 'anahtar' in page.inner_text('.db-alert')
        click('stop')
        click('power')
        shot('disk')
        click('efi')
        assert 'koru' in page.inner_text(".db-alert")
        if w==1366:
            page.locator('[data-dual="win"]').click(button="right")
        else:
            page.locator('[data-dual="win"]').press('Enter')
        click('shrink')
        page.fill("#db-mb","-98304")
        assert page.input_value("#db-mb") == ""
        page.fill("#db-mb","180000")
        page.press("#db-mb","Enter")
        assert "163840" in page.inner_text(".db-alert")
        page.locator('[data-gib="96"]').click()
        page.reload()
        assert page.input_value('#db-mb')=="98304"
        assert '414 GiB' in page.inner_text('#db-hint')
        shot('shrink')
        page.press("#db-mb","Enter")
        assert 'Ayrılmamış' in page.inner_text(".db-device")
        click("leave")
        click("legacy")
        click("uefi")
        shot('linux')
        click("win")
        assert 'Windows' in page.inner_text('.db-alert')
        click("free")
        click("root")
        click("format")
        assert 'EFI' in page.inner_text('.db-alert')
        for key in "esp systemd edit root esp systemd".split():click(key)
        shot('review')
        page.reload()
        click("apply")
        click("windows")
        click("linuxBoot")
        proofs=['arch p5','windows document']
        if w==320:proofs.reverse()
        for key in ' restart '.join(proofs).split():click(key)
        assert 'İki sistem de açıldı' in page.inner_text(".db-lab h1")
        shot("complete")
        click('exit')
        assert page.locator('[data-destination="dual"]').count()
        assert page.evaluate('JSON.parse(localStorage.getItem("arch-atolyesi-v1")).learned.dual')
        print("Çift açılış",w,"OK",flush=True)
        page.close()
