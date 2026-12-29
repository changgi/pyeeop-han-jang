#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""verify_doc_sync.py — reports/benchmark.json 의 숫자가 README·BENCHMARK_REPORT·index.html 과 같은지 대조한다."""
import argparse
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--gate', action='store_true')
    args = ap.parse_args()
    rep = json.loads((ROOT / 'reports' / 'benchmark.json').read_text(encoding='utf-8'))
    a, b, t = rep['app'], rep['baseline'], rep['totals']
    expect = [
        '%d/%d' % (b['missedSteps'], t['requiredSteps']), '%d/%d' % (a['missedSteps'], t['requiredSteps']),
        '%.3f' % b['stepRecall'], '%.3f' % a['stepRecall'],
        '%d/%d' % (b['missedDocs'], t['requiredDocs']), '%d/%d' % (a['missedDocs'], t['requiredDocs']),
        '%.3f' % b['docRecall'], '%.3f' % a['docRecall'],
        '%d/%d' % (b['exactScenarios'], rep['meta']['scenarios']), '%d/%d' % (a['exactScenarios'], rep['meta']['scenarios']),
        '%.1f분' % (b['avgSeconds'] / 60.0), '%.1f분' % (a['avgSeconds'] / 60.0),
        '%d단계' % rep['meta']['steps'], '%d종' % rep['meta']['docs'],
    ]
    docs = {p: (ROOT / p).read_text(encoding='utf-8') for p in ('README.md', 'BENCHMARK_REPORT.md', 'index.html')}
    missing = []
    for path, text in docs.items():
        for e in expect:
            if e not in text:
                missing.append('%s 에 "%s" 없음' % (path, e))
    if missing:
        print('DOC SYNC FAIL')
        for m in missing:
            print(' -', m)
        sys.exit(1 if args.gate else 0)
    print('DOC SYNC PASS — %d개 숫자 × %d개 문서 대조' % (len(expect), len(docs)))
    sys.exit(0)


if __name__ == '__main__':
    main()
