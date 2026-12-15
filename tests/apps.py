"""Run all six daily missions in Chromium from the normal map."""
from playwright.sync_api import sync_playwright
import shutil
import sys

base=(sys.argv[1] if len(sys.argv)>1 else "http://localhost:3090/").rstrip("/")+"/"
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=["--no-sandbox"])
    for w,h in [(1366,768),(320,640)]:
        page=browser.new_page(viewport={"width":w,"height":h},has_touch=w<500)
        page.set_default_timeout(7000)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(base+"#dersler",timeout=60000)
        page.locator("[data-destination=apps]").click()
        def check():
            assert not errors, errors
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            overflow=page.eval_on_selector_all(".appDay *","els=>els.filter(x=>x.clientWidth && x.scrollWidth>x.clientWidth+2).map(x=>[x.className, x.tagName,x.innerText.slice(0,40),x.scrollWidth,x.clientWidth])")
            assert not overflow,overflow
        def run(keys):
            for key in keys.split():
                check()
                loc=page.locator('[data-apps="'+key+'"]').first
                if w<500:loc.tap()
                else:loc.click()
        def done(n):
            check()
            assert f"{n} / 6 görev" in page.locator(".ap-head").inner_text(), page.locator(".appDay").inner_text()
        def shot(k):
            if len(sys.argv)>2:
                page.screenshot(path=f"{sys.argv[2]}{w}-{k}.png",full_page=True)
        shot("start")
        run("install-firefox cancel install-firefox apply open-firefox preview default close install-chromium apply open-chromium preview tool-center remove-firefox")
        assert "varsayılan" in page.locator(".ap-notice").inner_text()
        shot("web")
        run("remove-chromium apply tool-browser link")
        done(1)
        run("next install-code apply open-code file tool-editor accept")
        shot("aur")
        assert "kişisel" in page.locator(".warn").inner_text()
        run("reject tool-center install-yay")
        page.reload()
        run("apply remove-code apply tool-editor review tool-center install-vscode apply open-vscode file")
        done(2)
        run("next install-flatpak apply tool-source remote tool-center install-spotify apply tool-audio output-speaker tool-center open-spotify play")
        done(3)
        shot("spotify")
        run("next install-discord apply tool-radio bt pairing pair tool-audio output-bt input-usb tool-center open-discord mute check")
        done(4)
        run("next lang-tr relogin eco tool-screens mode-extend rate-120 apply-screen")
        shot("dark")
        run("rollback apply-screen keep show")
        shot("present")
        run("tool-print size-a4 copies-one send paper")
        done(5)
        run("next tool-graphics detect smi tool-repo multi lib32-vulkan-intel")
        assert "eşleşmedi" in page.locator(".warn").inner_text()
        run("lib32-nvidia-utils tool-center install-steam apply open-steam proton launch")
        shot("steam")
        run("tool-center install-wine apply open-wine trusted")
        done(6)
        page.reload()
        done(6)
        run("exit")
        assert page.locator('[data-destination=apps]').is_visible()
        assert page.evaluate("JSON.parse(localStorage.getItem('arch-atolyesi-v1')).learned.apps") is True
        print(w,"apps 6 / 6 OK",flush=True)
        page.close()
    browser.close()
