import sys, json, time
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8765/"
ENGINE = sys.argv[2] if len(sys.argv) > 2 else "webkit"
SHOTS = "/workspace/apothecary/screenshots/"
results = []; errors = []
def ok(name, cond, extra=""):
    results.append((name, bool(cond), extra)); print(("PASS " if cond else "FAIL ") + name + (" :: " + str(extra)[:200] if extra and not cond else ""))
SPY = """
window.__spoken = [];
if (window.speechSynthesis) {
  const orig = window.speechSynthesis.speak.bind(window.speechSynthesis);
  window.speechSynthesis.speak = (u) => { window.__spoken.push(u.text); try { orig(u); } catch(e) {} setTimeout(() => u.onend && u.onend(), 10); };
}
"""
with sync_playwright() as p:
    if ENGINE == "webkit":
        b = p.webkit.launch(); dev = p.devices["iPhone 13"]
    else:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome"); dev = p.devices["Pixel 7"]
    ctx = b.new_context(**dev)
    ctx.add_init_script(SPY)
    pg = ctx.new_page()
    pg.on("console", lambda m: errors.append("console." + m.type + ": " + m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    pg.goto(BASE); pg.wait_for_selector(".big-btn")
    def shot(name):
        pg.evaluate("speechSynthesis.cancel(); document.getElementById('speakbar').hidden=true; document.getElementById('toast').classList.remove('show')"); pg.wait_for_timeout(400); pg.screenshot(path=SHOTS + name + f"-{ENGINE}.png", full_page=False)
    spoken = lambda: pg.evaluate("window.__spoken.slice()")
    clear = lambda: pg.evaluate("window.__spoken.length = 0")
    labels = pg.locator(".home-grid").first.locator(".big-btn").all_inner_texts()
    ok("six home buttons", [l.split("\n")[-1].strip() for l in labels] == ["ASK A QUESTION", "FIND AN HERB", "WHAT HELPS MY PAIN?", "READ TO ME", "MY HERBAL BOOK", "MY HEALTH SAFETY"], labels)
    ok("apple meta tags", pg.locator('meta[name="apple-mobile-web-app-capable"]').count() == 1 and pg.locator('link[rel="apple-touch-icon"]').count() == 1)
    pg.wait_for_timeout(800); shot("01-home")
    # read to me
    clear(); pg.click("#btnRead"); pg.wait_for_timeout(200); ok("READ TO ME speaks page", len(spoken()) > 0 and "FARMHOUSE" in " ".join(spoken()).upper(), spoken()[:1])
    # dictionary + search
    pg.click("text=FIND AN HERB"); pg.wait_for_selector(".pic-grid")
    ok("21 herbs in dictionary", pg.locator(".pic-grid .pic").count() == 21, pg.locator(".pic-grid .pic").count())
    pg.fill("#hq", "turmeric"); pg.dispatch_event("#hq", "input")
    ok("search turmeric", pg.locator("#hres .pic").count() == 1 and "Turmeric" in pg.inner_text("#hres"))
    pg.fill("#hq", "back pain"); pg.dispatch_event("#hq", "input")
    ok("search by symptom 'back pain'", "Devil" in pg.inner_text("#hres") and "Willow" in pg.inner_text("#hres"), pg.inner_text("#hres"))
    # herb page
    pg.goto(BASE + "#/herb/devils-claw"); pg.wait_for_selector("h1")
    t = pg.inner_text("main")
    for field in ["Part used", "Traditional use", "Human clinical evidence", "Limits of the evidence", "Side effects", "Liver and kidney", "Bleeding risk", "Medicine interactions", "Odefsey", "Growing near Lampasas", "Buying tips", "Sources", "HOW TO USE IT"]:
        ok("devil's claw shows " + field, field in t)
    ok("devil's claw photo loaded", pg.evaluate("document.querySelector('.herb-photo').naturalWidth") > 0)
    pg.click("#favBtn"); ok("bookmark saved", "SAVED" in pg.inner_text("#favBtn"))
    clear(); pg.click("#chk"); pg.wait_for_selector("#chkOut .alert"); ok("safety check general (no profile)", "If you take Odefsey" in pg.inner_text("#chkOut"))
    pg.evaluate("window.scrollTo(0,0)"); shot("02-herb-devils-claw")
    # every herb has HOW TO USE IT and sources
    missing = pg.evaluate("window.HERBS.filter(h => !h.howto || !h.sources.length).map(h=>h.id)"); ok("every herb has howto+sources", missing == [], missing)
    # St John's wort
    pg.goto(BASE + "#/herb/st-johns-wort"); pg.wait_for_selector(".alert.stop"); ok("St John's wort contraindicated banner", "CONTRAINDICATED" in pg.inner_text("main").upper())
    # how-to stepper
    pg.goto(BASE + "#/howto/ginger"); pg.wait_for_selector(".steps li")
    clear(); pg.click("#form0 [data-step=next]"); pg.wait_for_timeout(100)
    ok("NEXT STEP highlights step 1", pg.locator("#form0 .steps li.now").count() == 1 and pg.locator("#form0 .steps li").nth(0).get_attribute("class") == "now")
    ok("NEXT STEP speaks step 1", any("Step 1" in s for s in spoken()), spoken())
    pg.click("#form0 [data-step=next]"); clear(); pg.click("#form0 [data-step=repeat]"); pg.wait_for_timeout(100)
    ok("REPEAT re-reads step 2", any("Step 2" in s for s in spoken()) and pg.locator("#form0 .steps li").nth(1).get_attribute("class") == "now", spoken())
    ok("no verified dose text", "NO VERIFIED" in pg.inner_text("main"))
    # Ask (no profile)
    def ask(q):
        pg.goto(BASE + "#/ask"); pg.wait_for_selector("#aq"); pg.fill("#aq", q); clear(); pg.click("#askGo"); pg.wait_for_selector("#ansOut .card"); return pg.inner_text("#ansOut")
    a = ask("What is devil's claw good for?")
    ok("ask devil's claw: spec answer", "traditionally used for joint and back pain" in a and "not been proven to relieve compressed nerves" in a, a)
    ok("ask shows Learn More/Check My Medicines/Back to My Book", all(x in a for x in ["Learn More", "Check My Medicines", "Back to My Book"]), a)
    ok("ask answer spoken", len(spoken()) > 0)
    pg.evaluate("document.getElementById('ansOut').scrollIntoView()"); shot("03-ask")
    a = ask("How do I make ginger tea?"); ok("ask ginger tea how-to", "How To Use It" in a and "ginger" in a.lower(), a)
    pg.fill("#aq", "Can I use a teaspoon?"); pg.click("#askGo"); pg.wait_for_timeout(200); a = pg.inner_text("#ansOut")
    ok("follow-up teaspoon uses last herb (ginger)", "NO VERIFIED" in a or "no verified" in a.lower(), a)
    a = ask("How do I prepare devil's claw?"); ok("prepare devil's claw", "Devil" in a and "NO VERIFIED" in a, a)
    a = ask("Is ginger safe with my medicine?"); ok("is ginger safe", "pharmacist" in a.lower(), a)
    a = ask("Show me something for neck pain"); ok("neck pain recipes", "Neck Compress" in a, a)
    a = ask("Read me a ginger tea recipe"); ok("read ginger tea recipe", "Fresh Ginger Tea" in a.split("\n")[2] if len(a.split("\n"))>2 else False, a)
    a = ask("What can I make for my skin?"); ok("skin recipes", "Oatmeal" in a and "Moisturizing" in a, a)
    a = ask("Show recipes using turmeric"); ok("turmeric recipes", "Turmeric-Ginger" in a, a)
    a = ask("What is St John's wort?"); ok("ask St John's wort -> stop", "contraindicated" in a.lower(), a)
    a = ask("blorptastic"); ok("unknown question honest", "do not know" in a.lower(), a)
    ok("keyword-based disclaimer on Ask page", "not a real AI" in pg.inner_text("main"))
    # profile consent
    pg.goto(BASE + "#/profile"); pg.wait_for_selector("#consGo"); pg.click("#consGo"); ok("consent required", pg.locator("#consGo").count() == 1)
    pg.check("#cons"); pg.click("#consGo"); pg.wait_for_selector("#pSave")
    pg.check("#p_odefsey"); pg.select_option("#p_liver", "possible"); pg.select_option("#p_kidney", "unknown"); pg.select_option("#p_alcohol", "occasional"); pg.click("#pSave")
    prof = pg.evaluate("JSON.parse(localStorage.getItem('fa_profile'))"); ok("profile saved locally", prof.get("odefsey") is True and prof.get("liver") == "possible", prof)
    a = ask("What is devil's claw good for?"); ok("personalized: Because you take Odefsey ... this powder", "Because you take Odefsey, ask your pharmacist before using this powder." in a, a)
    pg.goto(BASE + "#/herb/turmeric"); pg.wait_for_selector("#chk"); pg.click("#chk"); pg.wait_for_selector("#chkOut .alert")
    c = pg.inner_text("#chkOut"); ok("profile-based liver warning on turmeric", "liver status is possible concern" in c.lower(), c)
    pg.goto(BASE + "#/herb/white-willow"); pg.wait_for_selector("#chk"); pg.click("#chk"); pg.wait_for_selector("#chkOut .alert")
    c = pg.inner_text("#chkOut"); ok("profile-based kidney warning on willow", "kidney status is unknown" in c.lower(), c)
    # meds checker
    pg.goto(BASE + "#/meds"); pg.wait_for_selector("#medIn"); pg.fill("#medIn", "omeprazole, Tums, ibuprofen, Tylenol"); pg.click("#medGo"); m = pg.inner_text("#medOut")
    ok("meds: PPI contraindicated", "CONTRAINDICATED" in m and "omeprazole" in m.lower(), m)
    ok("meds: antacid spacing", "2 hours before" in m, m)
    ok("meds: NSAID kidney", "kidney" in m.lower(), m)
    # four herbs + combination
    pg.goto(BASE + "#/four"); pg.wait_for_selector("#cmbBtn"); ok("lot number shown", "26B048-457" in pg.inner_text("main"))
    for cb in pg.locator(".cmb").all()[:2]: cb.check()
    pg.click("#cmbBtn"); ok("combination check warns", "no verified safe dose" in pg.inner_text("#cmbOut").lower())
    # recipes
    pg.goto(BASE + "#/recipes"); pg.wait_for_selector(".list-btn"); ok("10 recipes", pg.locator(".list-btn").count() == 10, pg.locator(".list-btn").count())
    pg.goto(BASE + "#/recipe/ginger-tea"); pg.wait_for_selector("#favR")
    for x in ["Ingredients", "Steps", "Traditional use", "What the evidence says", "Possible side effects", "My safety check", "READ RECIPE ALOUD", "SAVE RECIPE"]:
        ok("recipe shows " + x, x in pg.inner_text("main"))
    pg.click("#favR"); clear(); pg.click("[data-step=all]"); ok("READ RECIPE ALOUD", any("Fresh Ginger Tea" in s for s in spoken()))
    pg.click("[data-step=next]"); pg.click("[data-step=next]"); pg.wait_for_timeout(300)
    shot("04-recipe-steps")
    pg.goto(BASE + "#/favorites"); pg.wait_for_selector("h1"); fv = pg.inner_text("main"); ok("favorites list herb + recipe", "Devil" in fv and "Fresh Ginger Tea" in fv, fv)
    # diary
    pg.goto(BASE + "#/diary"); pg.wait_for_selector("#dSave"); pg.fill("#dWhere", "neck"); pg.fill("#dNote", "warm compress helped"); pg.click("#dSave"); pg.wait_for_timeout(200)
    ok("diary entry saved", "warm compress helped" in pg.inner_text("main"))
    # book mode
    pg.goto(BASE + "#/book/0"); pg.wait_for_selector(".page"); pg.click("#bNext"); pg.wait_for_timeout(200); ok("book page turn", "Page 2 of" in pg.inner_text(".pagenum"))
    ok("page-turn animation class", pg.locator(".page.turn-next").count() == 1)
    pg.click("#btnNext"); pg.wait_for_timeout(200); ok("top NEXT button turns page", "Page 3 of" in pg.inner_text(".pagenum"))
    pg.click("#btnBack"); pg.wait_for_timeout(300); ok("BACK button", "Page 2 of" in pg.inner_text(".pagenum"), pg.inner_text(".pagenum"))
    # settings
    pg.goto(BASE + "#/settings"); pg.wait_for_selector("#sFs"); pg.fill("#sFs", "28"); pg.dispatch_event("#sFs", "input")
    ok("font size setting", pg.evaluate("getComputedStyle(document.body).fontSize") == "28px", pg.evaluate("getComputedStyle(document.body).fontSize"))
    pg.check("#sDys"); ok("easy-read font", "Atkinson" in pg.evaluate("getComputedStyle(document.body).fontFamily"))
    pg.uncheck("#sAnim"); pg.check("#sList")
    pg.goto(BASE + "#/book"); pg.wait_for_selector("h1"); ok("list view shows contents", "Contents" in pg.inner_text("h1"))
    pg.goto(BASE + "#/book/3"); pg.wait_for_selector(".page"); pg.click("#bNext"); pg.wait_for_timeout(100); ok("animation off: no turn class", pg.locator(".anim .page.turn-next").count() == 0)
    pg.fill_settings = None
    pg.goto(BASE + "#/settings"); pg.wait_for_selector("#sFs"); pg.fill("#sFs", "20"); pg.dispatch_event("#sFs", "input"); pg.uncheck("#sDys"); pg.check("#sAnim"); pg.uncheck("#sList")
    # texas + symptom pages
    pg.goto(BASE + "#/texas"); pg.wait_for_selector("h1"); tx = pg.inner_text("main"); ok("Texas info: zone, lookalikes", "8b" in tx and "Lookalikes" in tx and "Invasive" in tx)
    pg.goto(BASE + "#/symptom/nerve"); pg.wait_for_selector("h1"); ok("nerve pain honest note", "No herb in this book is proven" in pg.inner_text("main"))
    pg.goto(BASE + "#/search"); pg.wait_for_selector("#q"); pg.fill("#q", "skin"); pg.dispatch_event("#q", "input"); ok("global search", "Oatmeal" in pg.inner_text("#sres") and "Aloe" in pg.inner_text("#sres"))
    # mic fallback (no reliable SR in headless/iOS)
    pg.goto(BASE + "#/ask"); pg.wait_for_selector("[data-mic]"); pg.click("[data-mic]"); pg.wait_for_timeout(1200)
    ok("voice fallback tip shown", "keyboard" in pg.inner_text("main").lower())
    # service worker / offline
    has_sw = pg.evaluate("'serviceWorker' in navigator")
    if has_sw:
        try:
            pg.goto(BASE); pg.evaluate("navigator.serviceWorker.ready.then(()=>true)"); pg.wait_for_timeout(2500)
            pg.reload(); pg.wait_for_timeout(1500)
            ctx.set_offline(True); pg.reload(); pg.wait_for_selector(".big-btn", timeout=8000)
            pg.goto(BASE + "#/herb/garlic"); pg.wait_for_timeout(500); 
            ok("offline: app + herb page load from cache", "Garlic" in pg.inner_text("main") and pg.evaluate("document.querySelector('.herb-photo').naturalWidth") > 0)
            ctx.set_offline(False)
        except Exception as e:
            ok("offline caching", False, str(e)[:200])
    else:
        print("INFO service worker not available in this engine")
    pg.goto(BASE); pg.wait_for_timeout(500)
    b.close()
real_err = [e for e in errors if "speech" not in e.lower()]
ok("no console errors", not real_err, real_err)
print(json.dumps({"engine": ENGINE, "passed": sum(1 for r in results if r[1]), "failed": [r[0] for r in results if not r[1]], "errors": errors}, indent=1))
