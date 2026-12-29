#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""make_screenshots.py — 실제 Chromium(Playwright)으로 화면을 찍고 390px 넘침·콘솔 오류를 잰다."""
import argparse
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = ROOT / 'docs' / 'screenshots'

OG_HTML = """<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#fff7ee;font-family:"Apple SD Gothic Neo","Noto Sans KR",system-ui,sans-serif;color:#2b1d14;display:flex;flex-direction:column;justify-content:space-between;padding:64px 72px;border-left:24px solid #b4470c}
.k{font-size:28px;font-weight:600;color:#b4470c}
h1{font-size:80px;line-height:1.12;letter-spacing:-0.02em;max-width:980px}
.n{font-size:50px;font-weight:700;color:#b4470c}
.s{font-size:30px;color:#6b5446}
.u{font-size:26px;color:#6b5446;border-top:2px solid #e7d5c2;padding-top:20px}
</style></head><body>
<div><p class="k">폐업 한 장 · 타산지석 5호</p><h1>폐업 8단계, 3단계에서 다들 멈춘다</h1></div>
<div><p class="n">45.0분 → 4.0분 · 8단계 · 서류 14종</p><p class="s">내 조건 네 가지면 기한 D-day와 서류 14종이 A4 한 장으로 — 세무·법률 자문 아님</p></div>
<p class="u">changgi.github.io/pyeeop-han-jang</p>
</body></html>"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--live', default='')
    args = ap.parse_args()
    base = args.live.rstrip('/') + '/' if args.live else 'file://' + str(ROOT / 'index.html')
    SHOTS.mkdir(parents=True, exist_ok=True)
    res = {'base': base, 'checks': []}

    def note(name, ok, detail):
        res['checks'].append({'name': name, 'ok': bool(ok), 'detail': detail})
        print(('PASS ' if ok else 'FAIL ') + name + ' — ' + str(detail))

    with sync_playwright() as p:
        b = p.chromium.launch(args=['--disable-gpu'])
        og = b.new_page(viewport={'width': 1200, 'height': 630})
        og.set_content(OG_HTML)
        og.screenshot(path=str(SHOTS / 'og.png'))
        og.close()

        pg = b.new_page(viewport={'width': 1440, 'height': 900})
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(base, wait_until='load')
        pg.wait_for_timeout(400)
        note('desktop console errors 0', len(errs) == 0, errs[:3])
        note('기본값: 8단계 카드 · 8 적용', pg.locator('#steps .step').count() == 8 and pg.locator('#steps .step.skip').count() == 0,
             [pg.locator('#steps .step').count(), pg.locator('#steps .step.skip').count()])
        note('기본값: 서류 14줄 · 필요 13 · 해당 없음 1', pg.locator('#docs .doc').count() == 14 and pg.locator('#docs .doc.off').count() == 1,
             [pg.locator('#docs .doc').count(), pg.locator('#docs .doc.off').count()])
        summary = pg.locator('#summary').inner_text()
        note('요약 문구: 적용 8단계 중 8단계 · 서류 13종', '적용 8단계 중 8단계' in summary and '14종 중 13종' in summary, summary.replace('\n', ' / ')[:120])
        nxt = pg.locator('#next').inner_text()
        note('가장 급한 기한: 7단계 · 2026-12-31 · D-2', '7단계' in nxt and '2026-12-31' in nxt and 'D-2' in nxt, nxt)
        pg.screenshot(path=str(SHOTS / '01-desktop-top.png'))
        pg.screenshot(path=str(SHOTS / '02-desktop-full.png'), full_page=True)

        # 조건 바꾸기: 직원 없음 → 5·6단계 해당 없음
        pg.select_option('#employees', 'none')
        pg.wait_for_timeout(200)
        skips = pg.locator('#steps .step.skip').count()
        note('직원 없음 → 건너뛰는 단계 2 (5·6)', skips == 2, skips)
        note('직원 없음 → 서류 해당 없음 5 (D04+직원 4종)', pg.locator('#docs .doc.off').count() == 5, pg.locator('#docs .doc.off').count())
        pg.locator('#demo').scroll_into_view_if_needed()
        pg.wait_for_timeout(200)
        pg.screenshot(path=str(SHOTS / '03-demo-no-employee.png'))

        # 일반과세자 + 자가 + 영업신고 없음
        pg.select_option('#employees', 'staff')
        pg.select_option('#taxType', 'general')
        pg.select_option('#place', 'own')
        pg.select_option('#permit', 'no')
        pg.fill('#closeDate', '2026-12-31')
        pg.dispatch_event('#closeDate', 'change')
        pg.wait_for_timeout(200)
        s2 = pg.locator('#summary').inner_text()
        note('일반·자가·영업신고 없음 → 서류 10종 필요 · 건너뛰는 단계 1', '14종 중 10종' in s2 and pg.locator('#steps .step.skip').count() == 1, s2.replace('\n', ' / ')[:120])
        due = pg.locator('#steps .step').nth(2).locator('.badge-due').inner_text()
        note('일반과세자 부가세 기한 2027-01-25', due.startswith('2027-01-25'), due)
        pg.screenshot(path=str(SHOTS / '04-demo-general-own.png'))

        pg.get_by_role('button', name='기본값으로').click()
        pg.wait_for_timeout(200)
        note('기본값으로 → 다시 8 적용', pg.locator('#steps .step.skip').count() == 0, pg.locator('#steps .step.skip').count())
        pg.close()

        m = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        merrs = []
        m.on('console', lambda x: merrs.append(x.text) if x.type == 'error' else None)
        m.on('pageerror', lambda e: merrs.append(str(e)))
        m.goto(base, wait_until='load')
        m.wait_for_timeout(400)
        sw = m.evaluate('document.documentElement.scrollWidth'); iw = m.evaluate('window.innerWidth')
        note('390px 가로 넘침 0px', sw <= iw, {'scrollWidth': sw, 'innerWidth': iw})
        note('mobile console errors 0', len(merrs) == 0, merrs[:3])
        small = m.evaluate("""Array.from(document.querySelectorAll('button, a, select, input')).filter(function(e){var r=e.getBoundingClientRect(); return r.width>0 && (r.height<44 || r.width<44);}).slice(0,5).map(function(e){return (e.textContent||e.id).trim().slice(0,20)+':'+Math.round(e.getBoundingClientRect().height);})""")  # nextsast:ignore ULTRA-XPATH-001 — Playwright DOM 터치 타깃 크기 측정(사용자 입력·XPath 아님)
        note('터치 타깃 ≥44px (mobile)', len(small) == 0, small)
        m.screenshot(path=str(SHOTS / '05-mobile-390-top.png'))
        m.screenshot(path=str(SHOTS / '06-mobile-390-full.png'), full_page=True)
        m.select_option('#employees', 'none')
        m.wait_for_timeout(200)
        m.locator('#demo').scroll_into_view_if_needed()
        m.wait_for_timeout(200)
        m.screenshot(path=str(SHOTS / '07-mobile-390-demo.png'))
        m.close()

        pr = b.new_page(viewport={'width': 794, 'height': 1123})
        pr.goto(base, wait_until='load')
        pr.wait_for_timeout(300)
        pr.emulate_media(media='print')
        pr.screenshot(path=str(SHOTS / '08-print-a4.png'), full_page=True)
        pr.close()
        b.close()

    ok = all(c['ok'] for c in res['checks'])
    res['ok'] = ok
    (SHOTS / 'e2e-results.json').write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding='utf-8')
    print('E2E', 'PASS' if ok else 'FAIL', len(res['checks']), 'checks')
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
