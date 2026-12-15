"""Run python tests/gpulab.py [site URL] to walk the three NVIDIA exercises."""
from playwright.sync_api import sync_playwright
import sys
import shutil

base = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3090/"
with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=shutil.which("chromium"), args=["--no-sandbox"])
    for width, height in [(1366,768), (320,640)]:
        page = browser.new_page(viewport=dict(width=width,height=height))
        page.set_default_timeout(8000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(base+"#dersler",timeout=50000)
        def launch():
            page.locator("[data-destination=gpulab]").first.click()
        def check():
            assert not errors, errors
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert page.evaluate("""[...document.querySelectorAll('.gpulab pre,.gpulab button,.gpulab .gp-monitor')].every(el=>el.scrollWidth<=el.clientWidth+1)""")
        def shot(k):
            if len(sys.argv)>2:page.screenshot(path=sys.argv[2]+str(width)+k+'.png',full_page=True)
        def click(key):
            page.locator(f'[data-gpu="{key}"]').first.click()
        def run(keys):
            for key in keys.split():
                if key=="@":
                    click("copy")
                    assert page.input_value("#gpu-line")
                    if width==320:page.click('.gpulab [type=submit]')
                    else:page.press("#gpu-line","Enter")
                else:
                    click(key)
                check()
        launch()
        shot('black')
        run("format")
        assert page.inner_text(".gpulab [role=alert]")
        run("tty login")
        page.fill("#gpu-line","case-hybrid")
        page.press("#gpu-line","Enter")
        assert "eşleşmedi" in page.inner_text(".gpulab [role=alert]")
        run("@ @ @ @")
        shot('diag')
        click('exit')
        launch()
        assert "Kanıtı" in page.inner_text(".gpulab h1")
        run("module @ cancel @ approve @ open")
        page.reload()
        page.wait_for_selector("#gpu-line")
        shot('desk')
        run('@ driver')
        assert '1 / 3' in page.inner_text('.gp-head')
        run("case-gtx tty login @ @ kms menu edit root remove boot @ persist save check @ clear")
        assert '2 / 3' in page.inner_text('.gp-head')
        run("case-hybrid @")
        shot('hybrid')
        run("@ integrated @ app")
        assert '3 / 3' in page.inner_text('.gp-head')
        click("exit")
        assert page.evaluate("JSON.parse(localStorage.getItem('arch-atolyesi-v1')).learned.gpulab")
        assert not errors,errors
        print('NVIDIA',width,'3 / 3',flush=True)
        page.close()
    browser.close()
