"""Play the final from the course map with no seeded state."""
import shutil
import sys

from playwright.sync_api import expect, sync_playwright

base = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3090/").rstrip("/") + "/"
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=shutil.which("chromium"), args=["--no-sandbox"]
    )
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.set_default_timeout(8500)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(base + "#dersler")
    page.locator('[data-destination="capstone"]').click()

    def layout():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not page.evaluate("""[...document.querySelectorAll('.finalLab,.finalScreen,.finalHost,.ai45')].some(n=>n.scrollWidth>n.clientWidth+1)""")

    def choose(name):
        page.locator(f'[data-final="{name}"]').click()
        layout()

    def enter(*commands):
        for command in commands:
            box = page.locator("#finalCmd")
            box.fill(command)
            box.press("Enter")
            layout()

    try:
        for profile, width in (("desktop", 1440),("laptop", 320)):
            page.set_viewport_size({"width": width, "height": 850})
            layout()
            choose(profile)
            choose("blank")
            expect(page.get_by_role("status")).to_contain_text("No bootable")
            choose("usb")
            choose("medium")
            if profile == "laptop":
                enter("archinstall", "iwctl", "device list", "station wlan0 scan",
                      "station wlan0 get-networks", "station wlan0 connect Atolye", "exit")
            enter("cat /sys/firmware/efi/fw_platform_size","lsblk -o NAME,SIZE,MODEL",
                  "ping -c 3 archlinux.org", "timedatectl")
            expect(page.locator(".finalGoals .verified")).to_have_count(4)
            enter("archinstall")
            page.locator('[data-item="ok"]').click()
            page.locator('[data-item="language"]').click()
            page.locator('[data-item="Türkçe"]').click()
            expect(page.locator('[data-item="language"]')).to_contain_text("Türkçe")
            expect(page.locator("[data-attempt]")).to_have_text("Yardımsız")
            assert not page.locator(".aihint").count()
            choose("backUSB")
            enter("archinstall")
            page.reload()
            expect(page.locator("[data-attempt]")).to_have_text("Yardımsız")
            desktop = (["Plasma","!","plasma-meta","driver","All open-source"] if profile == "desktop"
                       else ["GNOME","!","driver","Nvidia (open kernel module for newer GPUs, Turing+)"])
            for choice in ["profile","type","desktop",*desktop,"back","diskMenu","layout","auto",
                           "/dev/nvme0n1","!","ext4","no","back","auth","users","username",
                           ":ada","example","same","yes","auth","back","network","nm","zone",
                           "Europe/Istanbul","confirm","yes","reboot"]:
                if choice == "!":
                    page.locator('[data-ai="enter"]').click()
                elif choice.startswith(":"):
                    box = page.locator(".ai45 form input")
                    box.fill(choice[1:])
                    box.press("Enter")
                else:
                    page.locator(f'[data-item="{choice}"]').click()
                layout()
            choose("remove")
            choose("internal")
            choose("login")
            choose("deliver")
            expect(page.get_by_role("status")).to_contain_text("Eksik")
            if profile == "laptop":
                choose("join")
            if profile == "laptop":
                enter("whoami","findmnt -no SOURCE /","lspci -k","sudo pacman -Syu tree","y","pacman -Q tree")
            else:
                enter("whoami","findmnt /","lspci -k -d ::03xx","sudo pacman -S tree","y","pacman -Q tree")
            page.reload()
            enter("mkdir Proje","touch Proje/kuruldu.txt","ls Proje")
            expect(page.locator(".finalGoals .verified")).to_have_count(6)
            choose("deliver")
            print(profile, page.locator("h1").inner_text(), flush=True)
        expect(page.locator("h1")).to_have_text("İki bilgisayar da hazır")
        choose("exit")
        page.locator('[data-destination="capstone"]').click()
        expect(page.locator(".finalHead")).to_contain_text("2 / 2")
        choose("desktop")
        choose("usb")
        choose("medium")
        enter("archinstall")
        page.keyboard.press("F1")
        expect(page.locator("[data-attempt]")).to_have_text("Alıştırma")
        page.keyboard.press("F1")
        page.reload()
        expect(page.locator("[data-attempt]")).to_have_text("Alıştırma")
        page.once("dialog", lambda dialog: dialog.accept())
        choose("restartAttempt")
        expect(page.locator(".finalHead")).to_contain_text("2 / 2")
        assert not errors, errors
    except Exception:
        print(errors, page.locator("body").inner_text()[-1600:])
        raise
    finally:
        browser.close()
