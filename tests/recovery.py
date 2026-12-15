"""Headless guided repair from the real course map. Pass a base URL."""
from playwright.sync_api import sync_playwright
from shutil import which
import sys

base = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3090/"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=which("chromium"), args=["--no-sandbox"])
    for w, h in [(1366, 768), (320, 568)]:
        page = b.new_page(viewport={"width":w,"height":h},has_touch=w==320)
        page.set_default_timeout(10000)
        errors = []
        page.on("pageerror", lambda err:errors.append(str(err)))
        page.goto(base + "#dersler")

        def open_lab():
            page.locator('[data-destination="recovery"]').click()

        def action(name):
            page.locator(f'[data-rec="{name}"]').click()

        def check():
            assert not errors, errors
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert page.evaluate('Array.from(document.querySelectorAll(".rc-panel pre,.rc-lab button,.rc-example code")).every(el=>el.scrollWidth<=el.clientWidth+2)')

        def shot(k):
            if len(sys.argv) > 2:
                page.screenshot(path=sys.argv[2]+str(w)+k+".png",full_page=True)
        open_lab()
        check()
        shot("start")
        for id, answers in enumerate([
            ["fetch","@","@","fast","@","yes","@","both"],
            ["@","stable","@","app","@","approve","@","fix","@","@","@"],
            ["usb","@","@","@","@","@","@","@","@","@","restore","@","@","@","@","boot","@","internal"]
        ]):
            action("case-"+str(id))
            for i, a in enumerate(answers):
                check()
                assert int(page.locator(".rc-lab progress").get_attribute("value"))==i
                if i == 0:
                    shot("fail" + str(id))
                if (id, i) == (1, 4):
                    shot("downgrade")
                if (id, i) == (2, 10):
                    shot("edit")
                if (id, i) == (2, 2):
                    action("exit")
                    open_lab()
                    page.reload()
                    action("back")
                    action("copy")
                    page.keyboard.press("Enter")
                    assert "ARCH_USB" in page.inner_text(".rc-panel")
                if a == "@":
                    field=page.locator("#rc-input")
                    field.fill("sudo pacman -Sy nano")
                    field.press("Enter")
                    assert "kısmi" in page.inner_text(".rc-panel [role=alert]")
                    assert field.input_value()=="sudo pacman -Sy nano"
                    action("copy")
                    assert field.input_value()==page.inner_text(".rc-example code")
                    page.locator(".rc-run").click()
                else:
                    if (id, i) == (2, 0):
                        action("pick-format")
                        assert page.inner_text(".rc-panel [role=alert]")
                    action("pick-"+a)
            check()
            assert f"{id+1} / 3" in page.inner_text(".rc-bar")
            if id < 2:
                action("exit")
                open_lab()
        action("list")
        page.reload()
        assert "✓ Üç arızayı" in page.inner_text(".rc-done")
        action("exit")
        assert page.evaluate("JSON.parse(localStorage.getItem('arch-atolyesi-v1')).learned.recovery")
        assert not errors,errors
        page.close()
        print("recovery",w,"OK",flush=True)
    b.close()
