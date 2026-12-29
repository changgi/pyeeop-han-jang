#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""engine_run.py — 브라우저의 engine/pyeeop.js 를 QuickJS 에서 그대로 실행하는 시험용 다리."""
import json
import pathlib

import quickjs

ROOT = pathlib.Path(__file__).resolve().parent.parent


def load():
    ctx = quickjs.Context()
    for rel in ('data/checklist.js', 'data/scenarios.js', 'engine/pyeeop.js'):
        ctx.eval((ROOT / rel).read_text(encoding='utf-8'))  # nextsast:ignore KR-GOV-KISA-1-02-CODE-001 — QuickJS 샌드박스에서 저장소 자체 엔진 JS만 실행(사용자 입력·동적 코드 0)
    return ctx


def _json(ctx, expr):
    return json.loads(ctx.eval('JSON.stringify(' + expr + ')'))  # nextsast:ignore KR-GOV-KISA-1-02-CODE-001 — QuickJS 샌드박스 내부 시험 질의(저장소 상수 expr만)


def data(ctx):
    return _json(ctx, 'PYEEOP_DATA')


def scenarios(ctx):
    return _json(ctx, 'PYEEOP_SCENARIOS')


def today(ctx):
    return json.loads(ctx.eval('JSON.stringify(PYEEOP_TODAY)'))  # nextsast:ignore KR-GOV-KISA-1-02-CODE-001 — QuickJS 샌드박스에서 저장소 상수 읽기(사용자 입력 아님)


def plan(ctx, inp, today_str=None):
    t = json.dumps(today(ctx) if today_str is None else today_str)
    return _json(ctx, 'PYEEOP_ENGINE.buildPlan(PYEEOP_DATA, %s, %s)' % (json.dumps(inp, ensure_ascii=False), t))


def baseline(ctx, inp, today_str=None):
    t = json.dumps(today(ctx) if today_str is None else today_str)
    return _json(ctx, 'PYEEOP_ENGINE.baselinePlan(PYEEOP_DATA, %s, %s)' % (json.dumps(inp, ensure_ascii=False), t))


def estimate_seconds(ctx, system, plan_obj):
    return ctx.eval('PYEEOP_ENGINE.estimateSeconds(%s, %s)' % (json.dumps(system), json.dumps({'counts': plan_obj['counts']})))  # nextsast:ignore KR-GOV-KISA-1-02-CODE-001 — QuickJS 샌드박스의 자체 함수 호출(시험 입력, 외부 코드 0)
