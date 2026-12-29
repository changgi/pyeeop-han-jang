// 폐업 한 장 — 조건별 8단계·서류 14종·기한 D-day 엔진 (순수 함수, 외부 호출 0)
(function (g) {
  'use strict';

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  }
  function fmt(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function addDays(ms, n) { return ms + n * 86400000; }
  function dm(ms) { var d = new Date(ms); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; }

  function deadlineDate(type, closeMs) {
    var x = dm(closeMs);
    switch (type) {
      case 'close+30': return addDays(closeMs, 30);
      case 'close+14': return addDays(closeMs, 14);
      case 'close': return closeMs;
      case 'nextMonth15': return Date.UTC(x.m === 12 ? x.y + 1 : x.y, x.m === 12 ? 0 : x.m, 15);
      case 'quarterEnd+25': {
        var qm = (Math.floor((x.m - 1) / 3) + 1) * 3; // 분기 끝 달 3,6,9,12
        var end = Date.UTC(x.y, qm, 0);
        return addDays(end, 25);
      }
      case 'nextYearJan31': return Date.UTC(x.y + 1, 0, 31);
      case 'nextYearFeb10': return Date.UTC(x.y + 1, 1, 10);
      case 'nextYearMay31': return Date.UTC(x.y + 1, 4, 31);
      default: return closeMs;
    }
  }

  function isApplicable(when, input) {
    switch (when) {
      case 'always': return true;
      case 'permit': return input.permit === 'yes';
      case 'employees': return input.employees !== 'none';
      case 'rent': return input.place === 'rent';
      case 'own': return input.place === 'own';
      case 'taxable': return input.taxType !== 'exempt';
      case 'exempt': return input.taxType === 'exempt';
      case 'general': return input.taxType === 'general';
      case 'simple': return input.taxType === 'simple';
      case 'place': return true;
      case 'taxType': return true;
      default: return true;
    }
  }

  function resolveDeadline(step, input, closeMs) {
    var d = step.deadline;
    if (d && d.rule) return d; // 한 가지 기한
    // step 3: 유형별 기한
    var sub = d[input.taxType] || d.simple || d.general;
    return sub;
  }

  function ddayLabel(dday) {
    if (dday > 0) return 'D-' + dday;
    if (dday === 0) return 'D-DAY';
    return 'D+' + Math.abs(dday) + ' 지남';
  }

  function findDoc(data, id) {
    for (var i = 0; i < data.docs.length; i++) if (data.docs[i].id === id) return data.docs[i];
    return null;
  }

  function docApplicable(when, input) {
    if (when === 'taxable') return input.taxType !== 'exempt';
    if (when === 'rent') return input.place === 'rent';
    if (when === 'place') return true;
    return isApplicable(when, input);
  }

  function buildPlan(data, input, todayStr) {
    var todayMs = parseDate(todayStr || data.defaultToday);
    var closeMs = parseDate(input.closeDate || data.defaultCloseDate);
    var steps = [];
    for (var i = 0; i < data.steps.length; i++) {
      var s = data.steps[i];
      var appl = isApplicable(s.when, input);
      var dl = resolveDeadline(s, input, closeMs);
      var dueMs = deadlineDate(dl.type, closeMs);
      var dd = Math.round((dueMs - todayMs) / 86400000);
      steps.push({
        no: s.no, id: s.id, title: s.title, need: s.need, applicable: appl,
        rule: dl.rule, due: fmt(dueMs), dday: dd, ddayLabel: ddayLabel(dd),
        how: s.how, service: s.service, tip: s.tip,
        docIds: s.docs, links: (s.links || []).map(function (k) { return data.links[k]; }).filter(Boolean)
      });
    }
    var docs = [];
    var needed = 0;
    for (var j = 0; j < data.docs.length; j++) {
      var d = data.docs[j];
      var on = docApplicable(d.when, input);
      if (on) needed++;
      docs.push({ id: d.id, name: d.name, where: d.where, applicable: on });
    }
    var applicableSteps = steps.filter(function (x) { return x.applicable; });
    var next = applicableSteps.slice().sort(function (a, b) { return a.dday - b.dday; })[0];
    return {
      input: input, today: fmt(todayMs), closeDate: fmt(closeMs),
      steps: steps, docs: docs,
      counts: { stepsTotal: steps.length, stepsApplicable: applicableSteps.length, stepsSkip: steps.length - applicableSteps.length,
                docsTotal: docs.length, docsNeeded: needed, docsSkipped: docs.length - needed },
      next: next ? { no: next.no, title: next.title, due: next.due, dday: next.dday, ddayLabel: next.ddayLabel } : null
    };
  }

  // 단순 Baseline: 블로그에서 흔히 보는 고정 5단계 체크리스트 + 일반 서류 5종 (조건 분기 없음)
  var BASELINE = {
    steps: [1, 3, 4, 5, 8],
    docs: ['D01', 'D03', 'D05', 'D06', 'D14'],
    sources: 5
  };
  function baselinePlan(data, input, todayStr) {
    var plan = buildPlan(data, input, todayStr);
    return {
      coveredSteps: BASELINE.steps, coveredDocs: BASELINE.docs,
      missingSteps: plan.steps.filter(function (s) { return s.applicable && BASELINE.steps.indexOf(s.no) < 0; }).map(function (s) { return s.no; }),
      missingDocs: plan.docs.filter(function (d) { return d.applicable && BASELINE.docs.indexOf(d.id) < 0; }).map(function (d) { return d.id; })
    };
  }

  var TIME_MODEL = { baselineSeconds: 2700, inputEachSec: 10, inputsCount: 4, readStepSec: 25, docCheckSec: 3 };
  function estimateSeconds(system, plan) {
    if (system === 'baseline') return TIME_MODEL.baselineSeconds;
    return TIME_MODEL.inputsCount * TIME_MODEL.inputEachSec + plan.counts.stepsApplicable * TIME_MODEL.readStepSec + plan.counts.docsNeeded * TIME_MODEL.docCheckSec;
  }

  var ENGINE = {
    parseDate: parseDate, fmt: fmt, deadlineDate: deadlineDate, isApplicable: isApplicable,
    buildPlan: buildPlan, baselinePlan: baselinePlan, estimateSeconds: estimateSeconds,
    ddayLabel: ddayLabel, BASELINE: BASELINE, TIME_MODEL: TIME_MODEL
  };
  g.PYEEOP_ENGINE = ENGINE;
  if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
})(typeof globalThis !== 'undefined' ? globalThis : this);
