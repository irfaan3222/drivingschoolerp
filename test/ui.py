"""Browser click-through against a FRESH local database (pip install playwright; needs Google Chrome)."""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("http://localhost:8787")
    for name, value in [("setup_key", "local-setup-key"), ("school_name", "Demo Driving School"), ("name", "Owner"),
                        ("email", "owner@example.com"), ("password", "Str0ng-Passw0rd!")]:
        page.fill(f"[name={name}]", value)
    page.click("text=Create owner account")
    page.wait_for_selector("text=Total students")
    page.click("nav >> text=Students")
    page.fill("[name=name]", "Anu")
    page.fill("[name=phone]", "9876543210")
    page.click("button:has-text('Add student')")
    page.wait_for_selector("td:has-text('STU-00001')")
    page.click("button:has-text('Edit')")
    page.fill("[name=name]", "Anu K")
    page.click("button:has-text('Save changes')")
    page.wait_for_selector("td:has-text('Anu K')")
    for label in ["Documents", "Courses & Enrolments", "Class Scheduling", "Instructors", "Vehicles",
                  "Finance & Payments", "Reminders", "Staff", "Dashboard"]:
        page.click(f"nav >> text={label}")
        page.wait_for_selector(f"h1:has-text('{label}')")
    page.screenshot(path="/tmp/cf.png")
    assert not errors, errors
    print("UI PASSED")
    browser.close()
