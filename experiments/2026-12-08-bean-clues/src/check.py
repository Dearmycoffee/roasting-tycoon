"""생두 단서 시험판 화면 점검: 월~금 한 판을 끝까지 자동으로 눌러 보고 콘솔 오류와 가로 넘침을 찾는다.

쓰는 법 (저장소 맨 위에서):
    pip install playwright && python -m playwright install chromium
    python experiments/2026-12-08-bean-clues/src/check.py          # 390px, 1100px 둘 다
    python experiments/2026-12-08-bean-clues/src/check.py 390      # 한 폭만

가짜 시계(page.clock)로 1초씩 넘긴다. 실제 1초 = 로스팅 5초.
크랙이 나면 배출 버튼이 켜지고, 켜진 뒤 12초(로스팅 60초) 기다렸다 뺀다.
스크린숏은 $TMPDIR/check-<폭>-<화면>.png 로 남는다.
"""
import os, sys, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
PAGE = (HERE.parent / "index.html").as_uri()
OUT = Path(os.environ.get("TMPDIR", tempfile.gettempdir()))


def overflow(page):
    return page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")


def run(width):
    problems, errors = [], []
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(viewport={"width": width, "height": 820})
        page.on("console", lambda m: m.type == "error" and errors.append(m.text))
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.clock.install()
        page.goto(PAGE)
        page.evaluate("localStorage.clear()")
        page.reload()

        def shot(name):
            ov = overflow(page)
            if ov > 0:
                problems.append(f"{name}: 가로 넘침 {ov}px")
            page.screenshot(path=str(OUT / f"check-{width}-{name}.png"), full_page=True)

        shot("start")
        page.click("[data-act=start]")
        for day in range(3):
            shot(f"day{day}")
            page.click(f"[data-act=inspect] >> nth={day}")
            for k in ("eye", "hand", "nose"):
                btn = page.locator(f"[data-act=sense][data-id={k}]")
                if btn.count():
                    btn.click()
            shot(f"inspect{day}")
            page.click("[data-act=bean]")
            page.click("[data-act=run]")
            waited = 0
            while page.locator("#dropBtn").is_disabled() and waited < 400:
                page.clock.run_for(1000)
                waited += 1
            if waited >= 400:
                problems.append(f"day{day}: 400초 지나도 배출 버튼이 안 켜짐")
                break
            page.clock.run_for(12000)
            shot(f"roast{day}")
            page.click("#dropBtn")
            if page.locator("[data-act=traydone]").count():  # 하얀 콩이 있는 생두만 식힘판이 나온다
                shot(f"tray{day}")
                page.click("[data-act=pick].q >> nth=0")
                page.click("[data-act=traydone]")
            shot(f"result{day}")
            page.click("[data-act=next]")
            if day < 2:
                shot(f"gear{day}")
                page.click("[data-act=gear] >> nth=0")
        shot("end")
        if not page.locator("[data-act=again]").count():
            problems.append("마지막 화면(처음부터 다시)에 닿지 못함")
        b.close()
    return problems + [f"콘솔: {e}" for e in errors]


if __name__ == "__main__":
    widths = [int(a) for a in sys.argv[1:]] or [390, 1100]
    bad = 0
    for w in widths:
        found = run(w)
        print(f"{w}px: " + ("문제 없음" if not found else f"{len(found)}건"))
        for f in found:
            print("   - " + f)
        bad += len(found)
    sys.exit(1 if bad else 0)
