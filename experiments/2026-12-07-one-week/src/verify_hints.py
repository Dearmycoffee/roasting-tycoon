"""검증 #20: 힌트(스승님 메모)가 '맛을 가장 많이 깎은 모르는 원인'을 고르는지, 납품 볶기 두 번째 실패에서 쉬운 설명으로 바뀌는지.
사용: python3 src/verify_hints.py  (크로미움, Playwright 필요). 저장소 파일은 고치지 않는다."""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
URL = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').as_uri()
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1100

def roast(page, trial, heat, wait_after_crack_ms, bean_idx=0, day_skip=0):
    page.click('[data-act="inspect"] >> nth=%d' % bean_idx)
    page.click('[data-act="trial"]' if trial else '[data-act="bean"]')
    page.click('[data-act="heat"][data-id="%d"]' % heat)
    page.click('#runBtn')
    for _ in range(400):
        page.clock.run_for(1000)
        if not page.is_disabled('#dropBtn'): break
    page.clock.run_for(wait_after_crack_ms)
    page.click('#dropBtn')
    S = page.evaluate('window.__S()')
    return S

def report(S, label):
    nud = S.get('nudge'); path = [p for p in S['res']['path'] if p.get('rule') and p['rule'] != 'gear']
    print(json.dumps({'case': label, 'day': S['day'], 'judge_n': S['judge']['n'], 'known': S['known'], 'nudge': nud,
                      'rules_in_path': [(p['rule'], p['k'], p['v']) for p in path], 'nudges': S['nudges']}, ensure_ascii=False))
    return nud

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width': W, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.clock.install(); pg.goto(URL); pg.evaluate('localStorage.clear()'); pg.reload(); pg.clock.install()
    pg.click('[data-act="start"]')
    # 1) 모르는 원인이 여럿: 노트 비운 채 강불·오래 볶기 (시험 볶기)
    S = roast(pg, True, 5, 40000); report(S, 'trial heat5 long')
    print('day0 conds:', json.dumps(pg.evaluate("window.__S().day"))) 
    # 2) 납품 볶기 두 번 연속 빗나감(같은 원인): 하루 넘겨서 다시
    pg.evaluate('localStorage.clear()'); pg.reload(); pg.clock.install(); pg.click('[data-act="start"]')
    S = roast(pg, False, 5, 40000); n1 = report(S, 'deliver#1 day0 heat5 long')
    pg.click('[data-act="next"]'); pg.click('[data-act="gear"][data-id=""]')
    S = roast(pg, False, 5, 40000); n2 = report(S, 'deliver#2 day1 heat5 long')
    shown = pg.inner_text('.nudge') if pg.query_selector('.nudge') else None
    print('nudge card text:', shown)
    print('same rule twice ->', (n1 or {}).get('id'), (n2 or {}).get('id'), 'plain:', (n1 or {}).get('plain'), (n2 or {}).get('plain'))
    ov = pg.evaluate('document.documentElement.scrollWidth > innerWidth'); print('width', W, 'horizontal overflow:', ov)
    print('page errors:', errs)
    b.close()
