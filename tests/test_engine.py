#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""시험 — engine/pyeeop.js 를 QuickJS 에서 그대로 실행해 규칙을 확인한다."""
import pathlib
import sys
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
import engine_run as er  # noqa: E402


class PyeeopEngineTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.ctx = er.load()
        cls.data = er.data(cls.ctx)
        cls.scenarios = er.scenarios(cls.ctx)
        cls.today = er.today(cls.ctx)

    def test_eight_steps_fourteen_docs(self):
        self.assertEqual(len(self.data['steps']), 8)
        self.assertEqual(len(self.data['docs']), 14)
        self.assertEqual([s['no'] for s in self.data['steps']], list(range(1, 9)))
        self.assertEqual(len({d['id'] for d in self.data['docs']}), 14)
        self.assertEqual(self.data['meta']['docs'], 14)

    def test_links_are_https(self):
        for k, v in self.data['links'].items():
            self.assertTrue(v['url'].startswith('https://'), k)
        for s in self.data['steps']:
            for k in s['links']:
                self.assertIn(k, self.data['links'])

    def test_every_step_docs_exist_and_all_docs_used(self):
        ids = {d['id'] for d in self.data['docs']}
        used = set()
        for s in self.data['steps']:
            for d in s['docs']:
                self.assertIn(d, ids, (s['no'], d))
                used.add(d)
        self.assertEqual(used, ids)

    def test_all_20_scenarios_exact(self):
        for sc in self.scenarios:
            p = er.plan(self.ctx, sc['input'])
            steps = sorted(s['no'] for s in p['steps'] if s['applicable'])
            docs = sorted(d['id'] for d in p['docs'] if d['applicable'])
            self.assertEqual(steps, sorted(sc['expectSteps']), sc['id'])
            self.assertEqual(docs, sorted(sc['expectDocs']), sc['id'])
            for n, v in (sc.get('expectDue') or {}).items():
                self.assertEqual(p['steps'][int(n) - 1]['due'], v, sc['id'])

    def test_always_returns_8_steps_even_when_not_applicable(self):
        p = er.plan(self.ctx, {'employees': 'none', 'taxType': 'simple', 'place': 'rent', 'permit': 'no', 'closeDate': '2026-12-31'})
        self.assertEqual(len(p['steps']), 8)
        self.assertEqual(p['counts']['stepsSkip'], 3)   # 2(영업신고 없음), 5, 6(직원 없음)
        self.assertEqual(p['counts']['docsTotal'], 14)
        self.assertFalse(p['steps'][1]['applicable'])
        self.assertFalse(p['steps'][4]['applicable'])
        self.assertTrue(p['steps'][6]['applicable'])

    def test_baseline_misses_conditional_steps(self):
        p = er.plan(self.ctx, self.scenarios[3]['input'])
        b = er.baseline(self.ctx, self.scenarios[3]['input'])
        self.assertEqual(b['coveredSteps'], [1, 3, 4, 5, 8])
        self.assertEqual(p['counts']['stepsApplicable'], 8)
        self.assertGreater(len(b['missingSteps']), 0)

    def test_deadline_rules(self):
        p = er.plan(self.ctx, {'employees': 'staff', 'taxType': 'general', 'place': 'rent', 'permit': 'yes', 'closeDate': '2026-12-31'})
        self.assertEqual(p['steps'][0]['due'], '2027-01-30')   # 폐업 + 30일
        self.assertEqual(p['steps'][2]['due'], '2027-01-25')   # 일반: 4분기 종료 12/31 + 25일
        self.assertEqual(p['steps'][3]['due'], '2027-05-31')   # 종합소득세
        self.assertEqual(p['steps'][4]['due'], '2027-01-15')   # 4대보험 상실: 다음 달 15일
        self.assertEqual(p['steps'][5]['due'], '2027-01-14')   # 퇴직금 14일
        q = er.plan(self.ctx, {'employees': 'none', 'taxType': 'simple', 'place': 'own', 'permit': 'no', 'closeDate': '2026-12-31'})
        self.assertEqual(q['steps'][2]['due'], '2027-01-31')   # 간이: 다음 달 말일
        r = er.plan(self.ctx, {'employees': 'none', 'taxType': 'exempt', 'place': 'own', 'permit': 'no', 'closeDate': '2026-12-31'})
        self.assertEqual(r['steps'][2]['due'], '2027-02-10')   # 면세: 사업장현황신고

    def test_dday_labels(self):
        p = er.plan(self.ctx, {'employees': 'none', 'taxType': 'simple', 'place': 'rent', 'permit': 'yes', 'closeDate': '2026-12-31'})
        self.assertEqual(p['steps'][0]['dday'], 32)
        self.assertEqual(p['steps'][0]['ddayLabel'], 'D-32')
        q = er.plan(self.ctx, {'employees': 'none', 'taxType': 'simple', 'place': 'rent', 'permit': 'yes', 'closeDate': '2026-12-29'})
        self.assertEqual(q['steps'][6]['ddayLabel'], 'D-DAY')
        r = er.plan(self.ctx, {'employees': 'none', 'taxType': 'simple', 'place': 'rent', 'permit': 'yes', 'closeDate': '2026-10-01'})
        self.assertIn('지남', r['steps'][0]['ddayLabel'])

    def test_next_deadline_is_nearest(self):
        p = er.plan(self.ctx, {'employees': 'none', 'taxType': 'simple', 'place': 'rent', 'permit': 'yes', 'closeDate': '2026-12-31'})
        self.assertEqual(p['next']['no'], 7)  # 폐업일(오늘부터 D-2) 이 가장 가깝다
        self.assertEqual(p['next']['due'], '2026-12-31')

    def test_engine_is_self_contained(self):
        code = (ROOT / 'engine' / 'pyeeop.js').read_text(encoding='utf-8')
        for bad in ('fetch(', 'XMLHttpRequest', 'localStorage', 'document.', 'eval('):  # nextsast:ignore KR-GOV-KISA-1-02-CODE-001 — 자체 엔진 JS에 금지 API가 없는지 보는 문자열 목록
            self.assertNotIn(bad, code)

    def test_disclaimer_present(self):
        self.assertIn('자문이 아니다', self.data['meta']['disclaimer'])


if __name__ == '__main__':
    unittest.main()
