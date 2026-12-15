"""Complete five fault scenarios from the course map on desktop and mobile."""
import shutil
import sys
from playwright.sync_api import sync_playwright

base = (sys.argv[1] if len(sys.argv)>1 else "http://localhost:3090/").rstrip("/") + "/"
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"), args=["--no-sandbox"])
    for w, h in [(1366, 768), (320, 620)]:
        page = browser.new_page(viewport={"width":w,"height":h},has_touch=w==320)
        page.set_default_timeout(8500)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(base+"#dersler", timeout=60000)
        page.locator("[data-destination=bios]").click()

        def check():
            assert not errors,errors
            assert page.evaluate("[...document.querySelectorAll('.bb-lab button')].every(e=>e.scrollHeight<=e.clientHeight+2)")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            assert page.evaluate("[...document.querySelectorAll('.bb-lab *')].every(e=>!e.clientWidth||e.scrollWidth<=e.clientWidth+1)"),page.inner_text(".bb-lab")
        def shot(key):
            if len(sys.argv)>2:
                page.screenshot(path=f'{sys.argv[2]}{w}-{key}.png',full_page=True)
        def click(sequence):
            for key in sequence.split():
                target=page.locator(f'[data-bios="{key}"]').first
                if w==320:
                    target.tap()
                else:
                    target.click()
                check()
        def board(key):
            page.select_option('.bb-lab select', key)
            check()
        check()
        shot('post')
        if w>320:
            page.keyboard.press("F8")
        else:
            click("menu")
        click("off direct")
        shot("ports")
        page.reload()
        click("restart menu usb next")
        board("msi")
        click("restart setup")
        shot("order")
        click("advanced open open open edit change save no")
        if w>320:
            page.keyboard.press("F10")
        else:
            click("save")
        click("yes next")
        board("gigabyte")
        click("review continue")
        assert page.inner_text(".bb-screen [role=alert]")
        click("safe setup advanced open open edit change")
        page.reload()
        shot("secure")
        click("save yes next")
        board("other")
        click("check restart setup open open flip")
        shot("fail")
        click("stop next inspect logs fresh scan near join probe")
        assert "5 / 5" in page.inner_text(".bb-lab")
        click("retry")
        page.locator('[data-bios=exit]').click()
        assert "✓" in page.inner_text('[data-destination=bios]')
        assert not errors, errors
        print("BIOS",w,"5/5",flush=True)
        page.close()
    browser.close()
