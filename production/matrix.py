from playwright.sync_api import sync_playwright
import os

base = os.getenv("BASE_URL", "http://127.0.0.1:8765/").rstrip("/") + "/"
issues = []
with sync_playwright() as pw:
    b = pw.chromium.launch(
        executable_path=os.getenv("BROWSER", "/usr/bin/chromium"),
        args=["--enable-unsafe-swiftshader"],
    )
    for lang in ["en", "tr", "ru", "ka", "az"]:
        p = b.new_page(viewport=dict(width=1440, height=900), reduced_motion="reduce")
        p.goto(base + "?lang=" + lang)
        p.evaluate("document.fonts.ready")
        for w in [
            320,
            360,
            375,
            390,
            412,
            480,
            600,
            601,
            640,
            700,
            701,
            768,
            820,
            920,
            940,
            941,
            1024,
            1110,
            1150,
            1151,
            1280,
            1366,
            1440,
            1650,
            1920,
        ]:
            p.set_viewport_size(dict(width=w, height=830))
            data = p.evaluate("""() => {
    const rect=sel=>document.querySelector(sel).getBoundingClientRect();
    const h=()=>rect('.hero').height;
    let a=h();document.querySelector('[data-step="-1"]').click();let b=h();
    let x=rect('#motion-toggle'),v=rect('#watch-film'),y=rect('.showcase-link');
    let stats=[Math.round(b-a),document.documentElement.scrollWidth-window.innerWidth,x.width,v.width,y.x-v.right,rect('.hero-slide:not([inert]) .primary-button').width];
    document.querySelector('[data-step="1"]').click();return stats
   }""")
            if max(abs(data[0]), data[1]) > 1 or data[2] < 43.8 or data[3] < 43.8 or data[4] < 3.8:
                issues.append((lang, w, data))
        p.close()
    b.close()
assert not issues, issues
print("checked 125")
