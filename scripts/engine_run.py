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
        ctx.eval((ROOT / rel).read_text(encoding='utf-8'))
    return ctx


def _json(ctx, expr):
    return json.loads(ctx.eval('JSON.stringify(' + expr + ')'))


def data(ctx):
    return _json(ctx, 'PYEEOP_DATA')


def scenarios(ctx):
    return _json(ctx, 'PYEEOP_SCENARIOS')


def today(ctx):
    return json.loads(ctx.eval('JSON.stringify(PYEEOP_TODAY)'))


def plan(ctx, inp, today_str=None):
    t = json.dumps(today(ctx) if today_str is None else today_str)
    return _json(ctx, 'PYEEOP_ENGINE.buildPlan(PYEEOP_DATA, %s, %s)' % (json.dumps(inp, ensure_ascii=False), t))


def baseline(ctx, inp, today_str=None):
    t = json.dumps(today(ctx) if today_str is None else today_str)
    return _json(ctx, 'PYEEOP_ENGINE.baselinePlan(PYEEOP_DATA, %s, %s)' % (json.dumps(inp, ensure_ascii=False), t))


def estimate_seconds(ctx, system, plan_obj):
    return ctx.eval('PYEEOP_ENGINE.estimateSeconds(%s, %s)' % (json.dumps(system), json.dumps({'counts': plan_obj['counts']})))
