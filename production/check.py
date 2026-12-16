"""Smoke test on the existing site. No form submissions or live mutations."""

from playwright.sync_api import sync_playwright
from pathlib import Path
import os, sys, time, json

base = os.getenv("BASE_URL", "http://127.0.0.1:8765/").rstrip("/") + "/"
out = Path(os.environ.get("QA_DIR", "qa"))
out.mkdir(exist_ok=True)
loop = 'document.querySelector("#refinery-loop")'
film = 'document.querySelector("#brand-film video")'
prev = '[data-step="-1"]'
nxt = '[data-step="1"]'
errors = []


def wait_for(predicate, timeout=12000):
    # Keep the existing CSP active, including its dynamic code restriction.
    end = time.monotonic() + timeout / 1000
    while not p.evaluate("() => Boolean(" + predicate + ")"):
        if time.monotonic() > end:
            raise AssertionError((predicate, requests, errors))
        p.wait_for_timeout(70)


def new(w=1440, h=900, reduce=False):
    global p, requests
    p = b.new_page(
        viewport=dict(width=w, height=h), reduced_motion="reduce" if reduce else "no-preference"
    )
    requests = []
    p.on("pageerror", lambda e: errors.append("page " + str(e)))
    p.on(
        "console",
        lambda msg: (
            errors.append(str(msg.text[:185]))
            if msg.type == "error" and "failure" not in sys.argv
            else None
        ),
    )
    p.on(
        "request",
        lambda r: requests.append(r.url.split("/film/")[-1]) if "/film/" in r.url else None,
    )
    p.set_default_timeout(12000)


def go(lang="en"):
    p.goto(base + "?lang=" + lang)
    wait_for("document.querySelector('#product-grid .product-card')")
    assert requests == [], requests
    p.locator(prev).press("Enter")
    wait_for('document.querySelector(".film-poster").naturalWidth>0')
    p.evaluate("document.fonts.ready")


def playing():
    wait_for(f'!{loop}.paused && {loop}.currentTime>.08 && {loop}.classList.contains("ready")')


def pause():
    wait_for(f"{loop}.paused")


def seek(t):
    p.evaluate(f"{loop}.currentTime={t}")
    wait_for(f"!{loop}.seeking && {loop}.readyState>=2")
    p.wait_for_timeout(175)


def check():
    print("PAGE ERRORS", errors, flush=True)
    assert not errors, errors


def capture():
    for w, h, l, t in [
        (1440, 900, "en", 4.5),
        (390, 844, "en", 10.5),
        (820, 1180, "en", 16.5),
        (320, 755, "ka", 7.4),
        (375, 780, "ru", 13.5),
        (640, 970, "az", 19.5),
        (1920, 1080, "tr", 4.5),
        (1024, 768, "ru", 16.5),
        (701, 945, "ka", 4.5),
        (1366, 800, "az", 10.5),
    ]:
        new(w, h)
        go(l)
        playing()
        assert all(("compact" if w <= 700 else "wide") in req for req in requests), requests
        assert p.evaluate("document.documentElement.scrollWidth") == w
        assert p.evaluate(f"{loop}.muted && {loop}.loop && {loop}.playsInline")
        p.locator("#motion-toggle").click()
        pause()
        p.mouse.move(8, 3)
        seek(t)
        p.screenshot(path=out / f"after-{w}.png")
        print(
            w,
            l,
            p.locator("#motion-toggle").get_attribute("aria-label"),
            p.locator("#watch-film").get_attribute("aria-label"),
            requests,
            flush=True,
        )
        assert p.locator("#motion-toggle").bounding_box()["width"] >= 43.9
        p.close()


def browse():
    new()
    go()
    playing()
    print("lazy", requests)
    assert "aztexnoqaz.mp4" not in requests
    p.locator("#motion-toggle").press("Space")
    pause()
    pos = p.evaluate(f"{loop}.currentTime")
    p.locator(nxt).click()
    p.wait_for_timeout(230)
    assert not p.locator(".film-actions").is_visible()
    assert not p.locator("#refinery-loop").is_visible()
    p.locator(prev).click()
    p.wait_for_timeout(250)
    assert abs(p.evaluate(f"{loop}.currentTime") - pos) < 0.04
    p.locator("#motion-toggle").press("Enter")
    playing()
    p.locator(prev).click()
    pause()
    assert p.locator(".hero").get_attribute("data-slide") == "1"
    p.locator(nxt).click()
    playing()
    for lang in ["tr", "ru", "ka", "az", "en"]:
        p.locator("#language-button").click()
        p.locator('[data-language="' + lang + '"]').click()
        print(
            lang,
            p.locator("#motion-toggle").get_attribute("aria-label"),
            p.locator("#watch-film").get_attribute("aria-label"),
            p.locator("#brand-film-heading").text_content(),
        )
        assert p.locator("html").get_attribute("lang") == lang
        assert (
            p.locator("#watch-film").get_attribute("aria-label") == "Watch film with sound"
        ) == (lang == "en")
        assert (
            p.locator("#motion-toggle").get_attribute("aria-label") == "Pause background video"
        ) == (lang == "en")
    p.locator("#watch-film").press("Enter")
    pause()
    wait_for(f"!{film}.paused && !{film}.muted && {film}.currentTime>.3")
    p.evaluate(f"{film}.currentTime=17")
    wait_for(f"!{film}.seeking")
    p.wait_for_timeout(220)
    p.screenshot(path=out / "dialog.png")
    p.keyboard.press("Escape")
    playing()
    assert p.evaluate(f'!{film}.hasAttribute("src") && document.activeElement.id==="watch-film"')
    print("exclusive audio, focus restored", flush=True)

    def navigate(sel, hash):
        p.locator(sel).click()
        wait_for(f'location.hash==="#{hash}"')
        p.wait_for_timeout(1150)
        pause()
        print(hash, p.evaluate("Math.round(scrollY)"), flush=True)

    def top():
        p.evaluate('window.scrollTo({top:0,behavior:"instant"})')
        playing()

    navigate(".showcase-link", "scroll-sequence")
    top()
    navigate('.hero a[href="#buy"]', "buy")
    assert p.locator("#quote-form").is_visible()
    top()
    navigate(".nav-cta", "buy")
    top()
    navigate('#main-menu a[href="#products"]', "products")
    p.locator("#product-search").fill("MacBAT")
    wait_for(
        'document.querySelectorAll(".product-card").length>0 && document.querySelectorAll(".product-card").length<6'
    )
    print("search MacBAT", p.locator(".product-card").count())
    assert "macbat" in p.locator("#product-grid").inner_text().lower()
    top()
    p.emulate_media(reduced_motion="reduce")
    pause()
    wait_for(f'!{loop}.hasAttribute("src")')
    p.set_viewport_size(dict(width=390, height=844))
    wait_for("document.querySelector('.film-poster').src.includes('compact')")
    p.emulate_media(reduced_motion="no-preference")
    playing()
    assert "compact" in p.evaluate(f"{loop}.src")
    p.close()


def failure():
    for mode in ["reduced", "save", "2g", "reject", "retry", "broken", "film-error"]:
        new(390, 844, mode == "reduced")
        if mode == "save":
            p.add_init_script(
                'Object.defineProperty(navigator.connection,"saveData",{get:()=>true});'
            )
        if mode == "2g":
            p.add_init_script(
                'Object.defineProperty(navigator.connection,"effectiveType",{get:()=>"slow-2g"});'
            )
        if mode == "reject":
            p.add_init_script(
                """const play=HTMLMediaElement.prototype.play;let count=0;HTMLMediaElement.prototype.play=function(){if(this.id==='refinery-loop' && !count++) return Promise.reject(new DOMException('denied','NotAllowedError'));return play.call(this)}"""
            )
        if mode in ["retry", "broken"]:
            p.route("**/*.webm", lambda r: r.abort())
        if mode in ["broken", "film-error"]:
            p.route("**/*.mp4", lambda r: r.abort())
        go()
        p.wait_for_timeout(430)
        if mode in ["reduced", "save", "2g", "reject"]:
            if mode != "reject":
                assert requests == ["dusk-compact.webp"], requests
            pause()
            assert p.locator("#motion-toggle").get_attribute("data-playing") == "false"
            p.locator("#motion-toggle").click()
            playing()
        if mode == "retry":
            playing()
            assert p.evaluate(f'{loop}.currentSrc.endsWith(".mp4")')
        if mode == "broken":
            wait_for('document.querySelector("#motion-toggle").hidden')
            assert p.locator(".film-poster").is_visible() and p.locator("#watch-film").is_visible()
            assert p.locator("#refinery-loop").evaluate("el=>getComputedStyle(el).opacity") == "0"
        if mode == "film-error":
            p.locator("#watch-film").click()
            p.wait_for_selector(".film-error:visible")
            p.locator("#brand-film button").click()
            playing()
        print(mode, requests, flush=True)
        p.close()


def slow():
    new(390, 844)
    p.goto(base + "?lang=en")
    wait_for("document.querySelector('#product-grid .product-card')")
    assert requests == []
    cdp = p.context.new_cdp_session(p)
    cdp.send("Network.enable")
    cdp.send(
        "Network.emulateNetworkConditions",
        dict(
            offline=False,
            latency=165,
            downloadThroughput=200000,
            uploadThroughput=75000,
            connectionType="cellular3g",
        ),
    )
    start = time.monotonic()
    p.locator(prev).click()
    p.wait_for_timeout(140)
    assert p.locator(".hero-slide:not([inert]) h2").is_visible()
    box = p.locator(".hero-controls").bounding_box()
    assert p.evaluate(f"{loop}.currentTime") == 0
    wait_for('document.querySelector(".film-poster").naturalWidth>0')
    print("poster elapsed", round(time.monotonic() - start, 2), flush=True)
    wait_for(f"{loop}.currentTime>.08", timeout=30000)
    print("video elapsed", round(time.monotonic() - start, 2), requests, flush=True)
    assert box == p.locator(".hero-controls").bounding_box()
    p.close()


def playback():
    new()
    go()
    playing()
    p.evaluate("""() => {
 const v=document.getElementById('refinery-loop');window.passes=0;let last=0;
 v.addEventListener('timeupdate',()=>{if(last>21.5 && v.currentTime<1)window.passes++;last=v.currentTime})
 }""")
    wait_for("window.passes>=2", timeout=70000)

    def results(el):
        return p.evaluate(
            f"()=>{{const v={el};let q=v.getVideoPlaybackQuality();return [v.duration,q.totalVideoFrames,q.droppedVideoFrames,v.currentSrc]}}"
        )

    print("two passes", results(loop), flush=True)
    p.locator("#watch-film").click()
    pause()
    wait_for(f"!{film}.muted && {film}.currentTime>0")
    wait_for(f"{film}.ended", timeout=65000)
    print("film with audio", results(film), flush=True)
    p.keyboard.press("Escape")
    playing()
    p.close()


with sync_playwright() as pw:
    b = pw.chromium.launch(
        executable_path=os.getenv("BROWSER", "/usr/bin/chromium"),
        args=["--enable-unsafe-swiftshader"],
    )
    for job in sys.argv[1:]:
        {j.__name__: j for j in (capture, browse, playback, slow, failure)}[job]()
        check()
    b.close()
