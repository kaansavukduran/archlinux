"""Check all deep links and the return to a partially finished guided installation."""
import shutil
import sys

from playwright.sync_api import expect, sync_playwright

base = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3090/").rstrip("/") + "/"
links = {
    "temeller": "basics",
    "bilgisayar": "machine",
    "bios": "bios",
    "diskler": "layout",
    "klasorler": "explorer",
    "terminal": "consolelab",
    "gunluk-isler": "apps",
    "kisisellestir": "custom",
    "ariza": "diagnose",
    "uefi": "firmware",
    "nvidia": "gpulab",
    "cift-acilis": "dual",
    "oturumlar": "sessions",
    "aygitlar": "devices",
    "kurtarma": "recovery",
    "final": "capstone",
    "mezuniyet": "graduation",
}

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"), args=["--no-sandbox"])
    for width in (1366, 320):
        page = browser.new_page(viewport={"width": width, "height": 768})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_default_timeout(8000)
        page.goto(base, timeout=60000)

        def state():
            return page.evaluate("JSON.parse(localStorage.getItem('arch-atolyesi-v1'))")

        def back():
            page.get_by_role("button", name="← Derse dön").first.click()

        page.locator("[data-pick=win]").click()
        page.locator("#samplePC").click()
        page.locator("#partsReady").click()
        expect(page.locator(".display [data-pick]").first).to_have_attribute("data-pick", "erase")
        before = state()["setup"]
        page.locator('[data-act="lab:dual"]').click()
        back()
        assert state()["setup"] == before
        page.locator(".mapOpen").click()
        search=page.locator(".mapFind input")
        search.fill("Spotify")
        expect(page.locator(".lessonLink:visible")).to_have_count(1)
        expect(page.locator('[data-destination=apps]')).to_be_visible()
        search.fill("SÜRÜCÜ nvidia")
        expect(page.locator('[data-destination=gpulab]')).to_be_visible()
        search.fill("OlmayanDers")
        expect(page.locator(".lessonLink:visible")).to_have_count(0)
        for group in ("desktop", "advanced", "exam", "install"):
            page.locator(f'[data-group="{group}"]').click()
            expect(page.locator("#group-" + group)).to_be_focused()
        for fragment, name in links.items():
            page.goto(base + "#" + fragment)
            expect(page.locator(".labMount")).to_be_visible()
            assert state()["lab"] == name, name
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            if name == "devices":
                assert page.input_value(".dvVendor select") == "green"
            page.reload()
            expect(page.locator(".labMount")).to_be_visible()
            assert state()["lab"] == name
            back()
            expect(page.locator(f'[data-destination="{name}"]')).to_be_focused()
            page.locator(".resumeCourse").click()
            assert state()["setup"] == before
            assert not errors, errors
        print(width, len(links), "bağlantı, ana kuruluma dönüş ve NVIDIA profili ✓", flush=True)
        page.close()
    browser.close()
