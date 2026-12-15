"""Practice and independent maintenance from the public UI. No injected state."""
import re,sys,shutil
from playwright.sync_api import sync_playwright,expect

base=(sys.argv[1] if len(sys.argv)>1 else "http://localhost:3187/").rstrip("/")+"/"
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=["--no-sandbox"])
    for width in [1440,320]:
        page=browser.new_page(viewport={"width":width,"height":850},has_touch=width<500)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.set_default_timeout(8500)
        page.goto(base+"#dersler",timeout=60000)
        page.locator(".mapFind input").fill("mezuniyet")
        page.locator("[data-destination=graduation]").click()
        def shot(name):
            if len(sys.argv)>2:page.screenshot(path=sys.argv[2]+str(width)+name+".png",full_page=True)
        def fits():
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert not errors,errors
            assert page.evaluate("""[...document.querySelectorAll('.gdLab button,.gdLab code,.gdLab pre')].every(e=>e.scrollWidth<=e.clientWidth+1)""")
        def click(key):
            el=page.locator('[data-gd="'+key+'"]')
            if width<500:el.tap()
            else:el.click()
            fits()
        def cmd(line):
            field=page.locator("#gdCmd")
            field.fill(line)
            field.press("Enter")
            fits()
        def fill():
            click("fill")
            page.locator("#gdCmd").press("Enter")
            fits()
        def log():return page.inner_text(".finalScreen pre")
        try:
            shot("start")
            fill()
            click("attach")
            fill()
            fill()
            click("detach")
            click("news")
            fill()
            cmd("n")
            assert "İptal" in log()
            fill()
            page.reload()
            expect(page.locator("label[for=gdCmd]")).to_have_text("[Y/n]")
            fill()
            fill()
            fill()
            shot("reboot")
            click("reboot")
            fill()
            click("incident")
            click("attach")
            fill()
            fill()
            fill()
            click("detach")
            expect(page.locator("h1")).to_have_text("Prova tamamlandı")
            shot("complete")
            page.locator(".gdEvidence summary").click()
            for i,correct in [(0,1),(1,0)]:
                box=page.locator(".gdEvidence section").nth(i)
                box.scroll_into_view_if_needed()
                page.wait_for_function("(i)=>document.querySelectorAll('.gdCapture img')[i].naturalWidth===1280",arg=i)
                click("quiz-"+str(i)+"-"+str(1-correct))
                assert not box.locator(".gdCorrect").count()
                click("quiz-"+str(i)+"-"+str(correct))
                assert box.locator(".gdCorrect").count()==1
            shot("evidence")
            click("independent")
            assert not page.locator("[data-gd=fill]").count()
            path=page.locator(".gdUnits code").first.inner_text()
            assert re.match(r"^~/Proje\d+/not.txt$",path),path
            cmd("cat "+path)
            original=log().splitlines()[-1]
            click("attach")
            cmd("cp "+path+" /mnt/yedek/")
            cmd("cat /mnt/yedek/not.txt")
            click("detach")
            click("news")
            cmd("sudo pacman -Sy")
            assert "Kısmi" in log()
            cmd("sudo pacman -Syu")
            cmd("y")
            cmd("uname -r")
            cmd("pacman -Q linux")
            cmd("systemctl reboot")
            cmd("uname -r")
            click("incident")
            click("attach")
            page.reload()
            cmd("cp "+path+" /mnt/yedek/")
            assert "Dur." in log()
            cmd("cat /mnt/yedek/not.txt")
            cmd("cp /mnt/yedek/not.txt "+path)
            cmd("cat "+path)
            assert log().splitlines()[-1]==original
            click("detach")
            expect(page.locator("h1")).to_have_text("Bakım sınavını geçtin")
            page.reload()
            expect(page.locator("h1")).to_have_text("Bakım sınavını geçtin")
            click("summary")
            assert "Yardımsız güncelleme" in page.inner_text("body")
            assert not errors,errors
            print("Mezuniyet",width,"iki tur, geri dönüş ve kayıt ✓",flush=True)
        except Exception:
            print(errors,page.inner_text("body")[-1250:])
            shot("error")
            raise
        finally:
            page.close()
    browser.close()
