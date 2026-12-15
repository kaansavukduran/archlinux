"""Solve randomized exams using only visible evidence. No injected storage or mock data."""
import re
import shutil
import sys

from playwright.sync_api import expect, sync_playwright

base = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3090/").rstrip("/") + "/"
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("chromium"), args=["--no-sandbox"])
    page = browser.new_page(viewport={"width":1366, "height":768})
    page.set_default_timeout(11000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(base+"#dersler",timeout=55000)
    page.locator('[data-destination=capstone]').click()

    def shot(tag):
        if len(sys.argv)>2:
            page.screenshot(path=sys.argv[2]+tag+".png", full_page=True)

    def fits():
        assert not errors, errors
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        overflow = page.evaluate("""[...document.querySelectorAll('.finalLab, .finalScreen, .finalChoices, .finalModes, .finalSplit, .ai45, .finalLab button')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.className)""")
        assert not overflow, overflow

    def click(key):
        page.locator(f'[data-final="{key}"]').click()
        fits()

    def cmd(line):
        field=page.locator("#finalCmd")
        field.fill(line)
        field.press('Enter')
        fits()
        if not field.count():
            return ""
        return page.inner_text('.finalScreen pre').split('› ')[-1]

    def install(*choices):
        for choice in choices:
            if choice == "!":
                page.locator('[data-ai="enter"]').click()
            elif choice.startswith(":"):
                field=page.locator(".ai45 form input")
                field.fill(choice[1:])
                field.press("Enter")
            else:
                page.locator(f'[data-item="{choice}"]').click()
            fits()

    def part(n, i):
        return n+("p" if n[-1].isdigit() else "")+str(i)

    try:
        click("mode-learn")
        click("desktop")
        click("usb")
        click("medium")
        shot("teach")
        assert page.locator('.finalWhy').is_visible()
        page.locator('[data-fill]').first.click()
        page.locator('#finalCmd').press('Enter')
        expect(page.locator(".finalGoals .verified")).to_have_count(1)
        page.once("dialog",lambda d:d.accept())
        click("restartAttempt")
        click("mode-master")
        shot("start")
        old_target = None
        for profile,w in [("desktop",1366),("laptop",320)]:
            page.set_viewport_size(dict(width=w,height=768))
            fits()
            click(profile)
            click("usb")
            click("medium")
            assert not page.locator('[data-fill]').count()
            page.reload()
            page.wait_for_selector('.finalInventory')
            shot("live"+profile)
            allowed,archive = page.locator('.finalInventory:visible b').all_inner_texts()
            lines=cmd('lsblk -o NAME,SIZE,MODEL,SERIAL').splitlines()
            allowed_path=next(row.split()[0] for row in lines if allowed in row)
            protected_path=next(row.split()[0] for row in lines if archive in row)
            assert allowed_path!=old_target
            old_target=allowed_path
            assert "ARSIV" in cmd("lsblk -f")
            cmd("cat /sys/firmware/efi/fw_platform_size")
            if profile=="laptop":
                ssid=page.locator('.finalSplit p:visible b').first.inner_text()
                cmd('iwctl')
                nic=re.search(r'wlan\d+',cmd('device list')).group()
                cmd('station '+nic+' scan')
                assert ssid in cmd('station '+nic+' get-networks')
                cmd('station '+nic+' connect '+ssid)
                cmd('exit')
            else:
                cmd("ip link")
                if page.locator('[data-final=cable]').count():
                    click("cable")
            cmd("ping -c 3 archlinux.org")
            if "inactive" in cmd("timedatectl"):
                cmd("timedatectl set-ntp true")
                cmd("timedatectl")
            expect(page.locator(".finalGoals .verified")).to_have_count(5)
            cmd("archinstall")
            click("backLive")
            cmd("archinstall")
            shot("identify"+profile)
            click("archive-"+part(protected_path,1))
            page.locator(".finalBrief summary").click()
            goals=page.inner_text(".finalBrief")
            desktop=next(x for x in ["Plasma","GNOME","Xfce"] if x+" ve " in goals)
            if "Turing+" in goals:
                driver="Nvidia (open kernel module for newer GPUs, Turing+)"
            elif "Nouveau" in goals:
                driver="Nvidia (open-source nouveau driver)"
            else:
                driver="All open-source"
            page.locator(".finalBrief summary").click()
            install("ok","diskMenu","layout","auto")
            page.reload()
            expect(page.locator('[data-item="/dev/'+allowed_path+'"]')).to_contain_text(allowed)
            shot("storage"+profile)
            install("/dev/"+allowed_path,"!","ext4","no","back","profile","type","desktop",desktop,"!")
            if desktop=="Plasma":install("plasma-meta")
            install("driver",driver,"back","network","nm","zone","Europe/Istanbul","auth","users","username",
                    ":ada","example","same","yes","auth","back","confirm")
            expect(page.locator('.ailog')).to_contain_text("/dev/"+allowed_path)
            install("yes","reboot")
            click("remove")
            click("internal")
            click("login")
            if profile=="laptop":click("join")
            cmd("whoami")
            assert "/dev/"+part(allowed_path,2) in cmd("findmnt /")
            assert "Kernel driver in use:" in cmd("lspci -k")
            cmd("sudo pacman -S tree")
            cmd("y")
            cmd("pacman -Q tree")
            goal=page.inner_text(".finalGoals")
            path=re.search(r"Evinde (\w+/\w+\.txt)",goal)[1]
            cmd("mkdir "+path.split("/")[0])
            cmd("touch "+path)
            cmd("ls "+path.split("/")[0])
            click("deliver")
            shot("verify"+profile)
            click("root-"+part(allowed_path,1))
            expect(page.locator(".finalGoals .verified")).to_have_count(5)
            cmd("findmnt -no SOURCE /")
            click("deliver")
            click("root-"+part(allowed_path,2))
            print(profile,w,allowed_path,desktop,driver,page.inner_text("h1"),flush=True)
        expect(page.locator("h1")).to_have_text("Ustalık sınavını geçtin")
        click("exit")
        expect(page.locator('[data-destination=capstone]')).to_contain_text("Pratik 0/2 · Ustalık 2/2")
        page.locator('[data-destination=capstone]').click()
        expect(page.locator(".finalHead")).to_contain_text("2 / 2")
        click("mode-practice")
        expect(page.locator(".finalHead")).to_contain_text("0 / 2")
        click("vm")
        click("vmCheck")
        page.reload()
        expect(page.locator('progress')).to_have_attribute('value','1')
        click("vmBack")
        for i in range(8):click("vmCheck")
        expect(page.locator('h1')).to_have_text('Kontrol listesini tamamladın')
        click("vmExit")
        click("mode-master")
        expect(page.locator(".finalHead")).to_contain_text("2 / 2")
        print("VM steps and marks OK", flush=True)
        click("graduate")
        expect(page.locator(".gdLab")).to_contain_text("Ustalık sınavındaki bilgisayar")
        def gd(action):
            page.locator('[data-gd="'+action+'"]').click()
            fits()
        def enter(line):
            page.fill("#gdCmd",line)
            page.press("#gdCmd","Enter")
        gd("independent")
        expect(page.locator(".gdUnits code").first).to_have_text("~/"+path)
        enter("cat ~/"+path)
        gd("attach")
        enter("cp ~/"+path+" /mnt/yedek/")
        enter("cat /mnt/yedek/not.txt")
        gd("detach")
        gd("news")
        for line in ("sudo pacman -Syu","y","uname -r","pacman -Q linux","reboot","uname -r"):
            enter(line)
        gd("incident")
        gd("attach")
        enter("cat /mnt/yedek/not.txt")
        enter("cp /mnt/yedek/not.txt ~/"+path)
        enter("cat ~/"+path)
        gd("detach")
        expect(page.locator("h1")).to_have_text("Mezuniyet tamamlandı")
        gd("exit")
        expect(page.locator('[data-destination="graduation"]')).to_contain_text("Tamamlandı")
        assert not errors,errors
        print("İki ustalık turu ve yardımsız bakım ile mezuniyet OK",flush=True)
    except Exception:
        print(errors, page.locator('body').inner_text()[-1500:])
        shot("problem")
        raise
    finally:
        browser.close()
