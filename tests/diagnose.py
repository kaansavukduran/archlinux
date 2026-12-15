"""Try all ten cases in random order from the lesson map. No seeded state."""
import shutil
import sys
from playwright.sync_api import sync_playwright

base=(sys.argv[1] if len(sys.argv)>1 else "http://localhost:3090/").rstrip("/")+"/"
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--no-sandbox"])
    for w,h in [(1366,768),(320,600)]:
        page=browser.new_page(viewport={"width":w,"height":h},has_touch=w==320)
        page.set_default_timeout(8500)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(base+"#dersler",timeout=60000)
        def openlab():
            page.locator("[data-destination=diagnose]").click()
        def check():
            assert not errors,errors
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            assert page.evaluate("""[...document.querySelectorAll('.dg-lab *')].every(e=>!e.clientWidth||(e.scrollWidth<=e.clientWidth+2&&e.scrollHeight<=e.clientHeight+2))"""), page.inner_text(".dg-lab")
        def click(keys):
            for key in keys.split():
                b=page.locator('[data-dg="'+key+'"]')
                if w==320:b.tap()
                else:b.click()
        def shot(k):
            if len(sys.argv)>2:page.screenshot(path=f"{sys.argv[2]}{w}-{k}.png",full_page=True)
        openlab()
        topics=set()
        for i in range(10):
            check()
            topic=page.inner_text('.dg-lab h1')
            assert topic not in topics,topic
            topics.add(topic)
            if not i:
                shot("begin")
                click("pick2 diagnose")
                assert page.inner_text(".dg-lab [role=alert]")
                click("pick0")
                page.reload()
                assert "1 / 2" in page.inner_text(".dg-score")
                click("later")
                assert page.inner_text(".dg-lab h1")!=topic
                for _ in range(9):click("later")
                assert page.inner_text(".dg-lab h1")==topic
                click("exit")
                openlab()
                assert "1 / 2" in page.inner_text(".dg-score")
            click("pick0 pick1 diagnose")
            check()
            if not i:
                click("show0 pick2")
                assert page.inner_text(".dg-lab [role=alert]")
                shot("mistake")
            click("pick0")
            check()
            if not i:
                click("pick1")
                assert page.inner_text(".dg-lab [role=alert]")
                click("pick0 cancel")
            click("pick0")
            check()
            if i==1:shot("review")
            click("apply verify")
            check()
            if not i:
                page.reload()
                click("pick1")
                assert page.inner_text(".dg-lab [role=alert]")
            click("pick0")
            check()
            assert page.locator(".dg-report").count()==1
            assert f"{i+1} / 10" in page.inner_text(".dg-top")
            if i==9:shot("done")
            click("next")
            assert page.inner_text(".dg-lab h1")!=topic
        click("exit")
        assert "✓" in page.inner_text("[data-destination=diagnose]")
        assert not errors,errors
        print("Arıza masası",w,len(topics),"✓",flush=True)
        page.close()
    browser.close()
