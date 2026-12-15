"""Browser-level completion of the four virtual desktop sessions."""
from playwright.sync_api import sync_playwright
from shutil import which
import sys
base = (sys.argv[1] if len(sys.argv)>1 else "http://localhost:3090/").split("#")[0]
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which("chromium"),args=["--no-sandbox"])
    for w,h in [(1440,870),(320,620)]:
        touch = w < 600
        page = browser.new_page(viewport={"width":w,"height":h}, has_touch=touch)
        page.set_default_timeout(6000)
        errors=[]
        page.on("pageerror", lambda e:errors.append(str(e)))
        page.goto(base+"#dersler", timeout=60000)
        page.click("[data-destination=sessions]")
        def fits():
            assert not errors, errors
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            over = page.eval_on_selector_all(".ss-lab *", """els=>els.filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.clientWidth,e.scrollWidth])""")
            assert not over, over
        def target(key):
            return page.locator(f'[data-session="{key}"]').last
        def act(keys):
            for key in keys.split():
                b=target(key)
                if touch:b.tap()
                else:b.click()
                fits()
        def shot(k):
            if len(sys.argv)>2:page.screenshot(path=sys.argv[2]+str(w)+k+".png",full_page=True)
        act("menu")
        shot("launcher")
        act("files max-files max-files")
        shot("dolphin")
        if touch:
            act("move-files")
        else:
            start=target("move-files").bounding_box()
            page.mouse.move(start["x"]+35,start["y"]+20)
            page.mouse.down()
            page.mouse.move(start["x"]+100,start["y"]+50,steps=6)
            page.mouse.up()
            assert target("move-files").bounding_box()["x"]>start["x"]+50
        act("min-files undo min-files task-files close-files")
        assert "1 / 4" in page.inner_text(".ss-head")
        act("session-GNOME menu files documents note menu")
        shot("overview")
        page.reload()
        act("preview-files close-files close-note")
        assert "2 / 4" in page.inner_text(".ss-head")
        act("session-Xfce menu files ws2 menu term pwd")
        shot("terminal")
        assert "/home/ada" in page.inner_text(".ss-terminal")
        act("ws1 close-files")
        assert "3 / 4" in page.inner_text(".ss-head")
        act("session-Hyprland")
        if touch:act("term files left")
        else:
            for k in ["q","e","ArrowLeft"]:page.keyboard.press(k)
        shot("tiles")
        assert page.locator(".ss-Hyprland .ss-front[data-pane=term]").count()
        act("close ws2 ws1")
        assert "4 / 4" in page.inner_text(".ss-head")
        assert page.evaluate("JSON.parse(localStorage.getItem('arch-atolyesi-v1')).learned.sessions")
        act("exit")
        assert page.locator(".studyMap").is_visible()
        print("Oturumlar",w,"4/4 ✓",flush=True)
        page.close()
