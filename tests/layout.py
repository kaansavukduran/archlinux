"""Walk both partition plans through the public lesson map."""
from playwright.sync_api import sync_playwright
from shutil import which
import sys

base = (sys.argv[1] if len(sys.argv)>1 else "http://localhost:3090/").split("#")[0]
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which("chromium"), args=["--no-sandbox"])
    for w,h in ((1366,768),(320,568)):
        page = browser.new_page(viewport={"width":w,"height":h}, has_touch=w<500)
        page.set_default_timeout(10000)
        errors = []
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(base+"#dersler",timeout=60000)
        page.locator('[data-destination="layout"]').click()

        def fits():
            assert not errors,errors
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert page.evaluate('''Array.from(document.querySelectorAll(".ly-lab *:not(input)")).every(x=>x.clientWidth===0 || x.scrollWidth<=x.clientWidth+2)'''),page.inner_text(".ly-lab")

        def shot(id):
            if len(sys.argv)>2:
                page.screenshot(path=f"{sys.argv[2]}{w}-{id}.png",full_page=True)

        def run(sequence):
            for key in sequence.split():
                b=page.locator(f'[data-ly="{key}"]')
                if w<500:
                    b.tap()
                else:
                    b.click()
                fits()

        def alert(text):
            assert text in page.inner_text(".ly-alert"),page.inner_text(".ly-alert")

        shot("start")
        run("drive-0")
        alert("Windows")
        run("drive-1 next mbr next")
        alert("GPT")
        run("gpt next ext next")
        alert("FAT32")
        run("fat next ext4 plain next local")
        page.locator("#lyRatio").press("ArrowRight")
        assert page.inner_text(".ly-range output")=="%41"
        assert "nvme0n1p3" in page.inner_text(".ly-path")
        page.reload()
        assert page.inner_text(".ly-range output")=="%41"
        assert "nvme0n1p3" in page.inner_text(".ly-path")
        shot("slider")
        run("next swap next")
        shot("review")
        assert "sda" in page.inner_text(".ly-diagram")
        assert "swap" in page.inner_text(".ly-diagram").lower()
        run("back zram next apply usb")
        alert("USB")
        run("start nvme0n1p1")
        alert("MOUNTPOINTS")
        run("nvme0n1p2")
        assert "1 / 2" in page.inner_text(".ly-top")
        run("nextTask drive-1 next gpt next fat next btrfs lock next other add drive-1")
        alert("köke")
        run("drive-3 next swap next")
        alert("şifresiz")
        run("zram next")
        page.reload()
        shot("split")
        run("apply start unlock")
        shot("boot")
        run("nvme1n1p1")
        assert "2 / 2" in page.inner_text(".ly-top")
        assert page.evaluate('JSON.parse(localStorage.getItem("arch-atolyesi-v1")).learned.layout')
        run("exit")
        assert page.locator('[data-destination="layout"]').count()
        assert not errors,errors
        print("Disk atölyesi",w,"OK",flush=True)
        page.close()
    browser.close()
