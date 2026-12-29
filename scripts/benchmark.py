#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""benchmark.py — 폐업 한 장: 단순 Baseline vs 앱 로직 실측 (내부 시나리오 20건).

  python3 scripts/benchmark.py                    # reports/benchmark.json 기록
  python3 scripts/benchmark.py --gate --no-write  # 게이트

숫자는 이 스크립트의 출력에서만 나온다. 내부 시나리오 실측이며 실사용자 수가 아니다.
"""
import argparse
import json
import pathlib
import statistics
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import engine_run as er  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'reports' / 'benchmark.json'
REPEATS = 7


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--gate', action='store_true')
    ap.add_argument('--no-write', action='store_true')
    args = ap.parse_args()

    ctx = er.load()
    scs = er.scenarios(ctx)
    data = er.data(ctx)

    rows = []
    for sc in scs:
        p = er.plan(ctx, sc['input'])
        b = er.baseline(ctx, sc['input'])
        app_steps = sorted(s['no'] for s in p['steps'] if s['applicable'])
        app_docs = sorted(d['id'] for d in p['docs'] if d['applicable'])
        exp_steps = sorted(sc['expectSteps']); exp_docs = sorted(sc['expectDocs'])
        due_ok = all(p['steps'][int(n) - 1]['due'] == v for n, v in (sc.get('expectDue') or {}).items())
        rows.append({
            'id': sc['id'], 'input': sc['input'],
            'requiredSteps': len(exp_steps), 'requiredDocs': len(exp_docs),
            'appStepsOk': app_steps == exp_steps, 'appDocsOk': app_docs == exp_docs, 'dueOk': due_ok,
            'appMissedSteps': len(set(exp_steps) - set(app_steps)), 'appMissedDocs': len(set(exp_docs) - set(app_docs)),
            'baseMissedSteps': len(b['missingSteps']), 'baseMissedDocs': len(b['missingDocs']),
            'baseCoveredSteps': len(set(exp_steps) & set(b['coveredSteps'])),
            'appSeconds': float(er.estimate_seconds(ctx, 'app', p)),
            'baseSeconds': float(er.estimate_seconds(ctx, 'baseline', p)),
            'counts': p['counts'],
        })

    total_steps = sum(r['requiredSteps'] for r in rows)
    total_docs = sum(r['requiredDocs'] for r in rows)
    out = {
        'meta': {'generatedAt': '2026-12-29', 'scenarios': len(scs), 'steps': len(data['steps']), 'docs': len(data['docs']),
                 'repeats': REPEATS, 'note': '내부 시나리오 실측 · 실사용자 수 아님'},
        'app': {
            'missedSteps': sum(r['appMissedSteps'] for r in rows), 'missedDocs': sum(r['appMissedDocs'] for r in rows),
            'stepRecall': round(1 - sum(r['appMissedSteps'] for r in rows) / total_steps, 3),
            'docRecall': round(1 - sum(r['appMissedDocs'] for r in rows) / total_docs, 3),
            'exactScenarios': sum(1 for r in rows if r['appStepsOk'] and r['appDocsOk'] and r['dueOk']),
            'avgSeconds': round(statistics.mean(r['appSeconds'] for r in rows), 1),
            'minSeconds': round(min(r['appSeconds'] for r in rows), 1),
            'maxSeconds': round(max(r['appSeconds'] for r in rows), 1),
        },
        'baseline': {
            'missedSteps': sum(r['baseMissedSteps'] for r in rows), 'missedDocs': sum(r['baseMissedDocs'] for r in rows),
            'stepRecall': round(sum(r['baseCoveredSteps'] for r in rows) / total_steps, 3),
            'docRecall': round(1 - sum(r['baseMissedDocs'] for r in rows) / total_docs, 3),
            'exactScenarios': sum(1 for r in rows if r['baseMissedSteps'] == 0 and r['baseMissedDocs'] == 0),
            'avgSeconds': round(statistics.mean(r['baseSeconds'] for r in rows), 1),
        },
        'totals': {'requiredSteps': total_steps, 'requiredDocs': total_docs,
                   'avgApplicableSteps': round(statistics.mean(r['counts']['stepsApplicable'] for r in rows), 2),
                   'avgNeededDocs': round(statistics.mean(r['counts']['docsNeeded'] for r in rows), 2)},
        'timeModel': {'baselineSeconds': 2700, 'inputEachSec': 10, 'inputsCount': 4, 'readStepSec': 25, 'docCheckSec': 3,
                      'note': '입력 4개 × 10초 + 적용 단계 × 25초 + 필요 서류 × 3초. 가정에 기반한 내부 모델값'},
        'scenarios': [{k: r[k] for k in ('id', 'requiredSteps', 'requiredDocs', 'appStepsOk', 'appDocsOk', 'dueOk',
                                          'appMissedSteps', 'appMissedDocs', 'baseMissedSteps', 'baseMissedDocs',
                                          'baseCoveredSteps', 'appSeconds', 'baseSeconds')} for r in rows],
    }

    a, b = out['app'], out['baseline']
    print('시나리오 %d건 · 단계 %d개 · 서류 %d종' % (out['meta']['scenarios'], out['meta']['steps'], out['meta']['docs']))
    print('app      빠진 단계 %d/%d (재현율 %.3f) · 빠진 서류 %d/%d (재현율 %.3f) · 정확 %d/%d · 평균 %.1fs' % (
        a['missedSteps'], total_steps, a['stepRecall'], a['missedDocs'], total_docs, a['docRecall'], a['exactScenarios'], out['meta']['scenarios'], a['avgSeconds']))
    print('baseline 빠진 단계 %d/%d (재현율 %.3f) · 빠진 서류 %d/%d (재현율 %.3f) · 정확 %d/%d · %.1fs' % (
        b['missedSteps'], total_steps, b['stepRecall'], b['missedDocs'], total_docs, b['docRecall'], b['exactScenarios'], out['meta']['scenarios'], b['avgSeconds']))
    print('시간 모델: %.1f분 → 평균 %.2f분 (최대 %.2f분)' % (b['avgSeconds'] / 60, a['avgSeconds'] / 60, a['maxSeconds'] / 60))
    if not args.no_write:
        OUT.parent.mkdir(parents=True, exist_ok=True)
        OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
        print('wrote', OUT)
    if args.gate:
        ok = (a['missedSteps'] == 0 and a['missedDocs'] == 0 and a['exactScenarios'] == len(scs)
              and a['stepRecall'] == 1.0 and a['docRecall'] == 1.0 and b['missedSteps'] > 0)
        print('GATE', 'PASS' if ok else 'FAIL')
        sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
