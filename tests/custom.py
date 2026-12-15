"""Complete the eight interactive settings experiments through the course map."""
import shutil
import sys
from playwright.sync_api import sync_playwright, expect

base=(sys.argv[1] if len(sys.argv)>1 else "http://localhost:3090/").rstrip("/")+"/"
with sync_playwright() as pl:
    browser=pl.chromium.launch(executable_path=shutil.which("chromium"),args=["--no-sandbox"])
    for width,height in [(1440,860),(320,620)]:
        touch=width<500
        page=browser.new_page(viewport=dict(width=width,height=height),has_touch=touch)
        page.set_default_timeout(8500)
        errors=[]
        page.on("pageerror",lambda error:errors.append(str(error)))
        page.goto(base+"#dersler",timeout=55000)
        page.locator("[data-destination=custom]").click()

        def shot(name):
            if len(sys.argv)>2:
                page.screenshot(path=f"{sys.argv[2]}{width}-{name}.png",full_page=True)

        def check():
            assert not errors,errors
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            over=page.evaluate("""[...document.querySelectorAll('.cuLab *:not(select):not(input)')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.clientWidth,e.scrollWidth])""")
            assert not over,over

        def select(name,v):
            page.select_option(f'[data-set="{name}"]',v)
            check()

        def act(keys):
            for k in keys.split():
                b=page.locator(f'[data-cus="{k}"]').first
                if touch:b.tap()
                else:b.click()
                check()

        def progress(n):
            expect(page.locator(".cuHead")).to_contain_text(f"{n} / 8")
            check()

        progress(0)
        shot("start")
        select("edge","top")
        act("float dark undo")
        assert not page.locator(".cuDark").count()
        page.locator("[data-set=height]").press("ArrowRight")
        expect(page.locator(".cuBar")).to_have_css("min-height","44px")
        act("dark apply")
        progress(1)
        shot("plasma")
        act("gnome extension")
        expect(page.locator(".cuFeedback")).to_contain_text("kontrol et")
        act("check extension menu")
        shot("gnome")
        act("files")
        progress(2)
        act("hypr backup")
        for key in ["E","T"]:
            page.fill("input[name=gap]","8")
            page.fill("input[name=key]",key)
            page.locator(".cuCode button").click()
            if key=="E":
                expect(page.locator(".cuFeedback")).to_contain_text("Dosyalar")
        act("tryT")
        progress(3)
        shot("hypr")
        act("display x11 legacy query wayland query legacy")
        expect(page.locator(".cuRoute")).to_contain_text("Xwayland")
        progress(4)
        shot("display")
        act("terminal")
        select("palette","forest")
        select("assign","L")
        expect(page.locator(".cuFeedback")).to_contain_text("Çakışma")
        select("assign","T")
        act("tryT")
        progress(5)
        shot("terminal")
        act("startup add login enable")
        page.reload()
        progress(5)
        expect(page.locator(".cuPane")).to_contain_text("Kate")
        act("login")
        progress(6)
        shot("startup")
        act("kernel plan install verify")
        progress(6)
        act("restart lts verify")
        progress(7)
        shot("kernel")
        act("ram sample close sample compress verify")
        progress(8)
        shot("ram")
        act("reset undo")
        expect(page.locator(".cuFeedback")).to_have_class("cuFeedback cuSuccess")
        act("exit")
        page.locator("[data-destination=custom]").click()
        progress(8)
        assert page.evaluate("JSON.parse(localStorage.getItem('arch-atolyesi-v1')).learned.custom")
        page.close()
        print("Kişiselleştirme",width,"8/8 OK",flush=True)
    browser.close()
