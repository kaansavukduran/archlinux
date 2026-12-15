"""Run all four activities in a new browser profile. Pass the site root as argument 1."""
from playwright.sync_api import sync_playwright
import sys
import shutil
import os

base = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3090/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    for width, height in [(1366, 768), (320, 600)]:
        page = browser.new_page(viewport=dict(width=width, height=height), has_touch=width < 500, is_mobile=width < 500)
        page.set_default_timeout(6500)
        errors = []
        page.on('pageerror',lambda err: errors.append(str(err)))
        page.goto(base+'#dersler', timeout=40000)
        def click(selector):
            if width < 500:
                page.locator(selector).first.tap()
            else:
                page.locator(selector).first.click()
        def check():
            assert not errors, errors
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.dvBody,.dvWindow,.dvTabs,.dvMain,.dvBody button')].every(e=>e.scrollWidth<=e.clientWidth+1)"), page.inner_text('.dvLab')
        def shot(key):
            if os.environ.get("DV_SCREENSHOTS"):
                page.screenshot(path=f'{os.environ["DV_SCREENSHOTS"]}{width}-{key}.png',full_page=True)
        def run(sequence):
            for action in sequence.split():
                check()
                if action == '@':
                    click('[data-device=fill]')
                    if width<500:
                        click('.dvBody form button')
                    else:
                        page.keyboard.press('Enter')
                else:
                    click(f'[data-device="{action}"]')
        def passed(n):
            check()
            assert f"{n} / 4" in page.inner_text('.dvCount'), page.inner_text('.dvLab')
        click('[data-destination=devices]')
        shot('start')
        run('again edit line1 save')
        assert 'İki' in page.inner_text('.dvError')
        run('line2 save')
        page.fill('.dvBody input', 'sudo pacman -Sy steam')
        page.press('.dvBody input', 'Enter')
        assert 'Kısmi' in page.inner_text('.dvError')
        run('@')
        page.select_option('.dvVendor select','green')
        page.reload()
        assert page.input_value('.dvVendor select')=='green'
        assert 'lib32-nvidia-utils' in page.inner_text('.dvMain p')
        page.select_option('.dvVendor select','red')
        shot('driver')
        run('green red yes play props compat force experimental close play')
        passed(1)
        shot('game')
        run('tab-obs @ launch add capture display share record')
        assert 'bildirim' in page.inner_text('.dvError')
        shot('obs')
        run('change window share mute record stop show open')
        passed(2)
        run('tab-blue @ @ @ enable add visible phone accept')
        shot('blue')
        assert 'farklı' in page.inner_text('.dvError')
        run('deny phone accept')
        page.reload()
        run('confirm')
        passed(3)
        run('tab-print @ @ web admin new ipp other uri next model test resume')
        shot('print')
        assert 'kâğıt' in page.inner_text('.dvError')
        run('refill resume verify')
        passed(4)
        run('exit')
        assert page.evaluate("JSON.parse(localStorage.getItem('arch-atolyesi-v1')).learned.devices") is True
        assert page.locator('[data-destination=devices]').is_visible()
        assert not errors, errors
        print('Devices',width,'OK',flush=True)
        page.close()
    browser.close()
