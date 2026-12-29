// 폐업 한 장 — 화면 조작. 데이터(data/checklist.js)와 엔진(engine/pyeeop.js)만 쓴다(외부 요청 0).
(function () {
  'use strict';
  var DATA = window.PYEEOP_DATA;
  var ENG = window.PYEEOP_ENGINE;
  if (!DATA || !ENG) return;
  var $ = function (id) { return document.getElementById(id); };
  var TODAY = DATA.defaultToday;

  var sel = { employees: $('employees'), taxType: $('taxType'), place: $('place'), permit: $('permit') };
  var elDate = $('closeDate');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function fillSelect(node, options, value) {
    node.textContent = '';
    options.forEach(function (o) {
      var op = document.createElement('option');
      op.value = o.value; op.textContent = o.label;
      if (o.value === value) op.selected = true;
      node.appendChild(op);
    });
  }

  function docName(id) {
    for (var i = 0; i < DATA.docs.length; i++) if (DATA.docs[i].id === id) return DATA.docs[i].name;
    return id;
  }

  function readInput() {
    return { employees: sel.employees.value, taxType: sel.taxType.value, place: sel.place.value, permit: sel.permit.value, closeDate: elDate.value || DATA.defaultCloseDate };
  }

  function render() {
    var plan = ENG.buildPlan(DATA, readInput(), TODAY);
    var c = plan.counts;

    var sum = $('summary'); sum.textContent = '';
    sum.appendChild(el('p', 'big', '적용 8단계 중 ' + c.stepsApplicable + '단계 해당 · 서류 14종 중 ' + c.docsNeeded + '종 필요'));
    sum.appendChild(el('p', null, '해당 없음으로 건너뛰는 단계 ' + c.stepsSkip + '개 · 필요 없는 서류 ' + c.docsSkipped + '종 · 기준일 ' + plan.today + ' · 폐업일 ' + plan.closeDate));

    var nx = $('next'); nx.textContent = '';
    if (plan.next) {
      nx.appendChild(document.createTextNode('가장 급한 기한: ' + plan.next.no + '단계 ' + plan.next.title + ' · ' + plan.next.due));
      nx.appendChild(el('span', 'pill', plan.next.ddayLabel));
    }

    var ol = $('steps'); ol.textContent = '';
    plan.steps.forEach(function (s) {
      var li = el('li', 'step' + (s.applicable ? '' : ' skip'));
      var head = el('div', 'step-head');
      head.appendChild(el('span', 'step-no', String(s.no)));
      head.appendChild(el('h4', 'step-title', s.title));
      li.appendChild(head);
      if (!s.applicable) {
        li.appendChild(el('span', 'badge badge-skip', '해당 없음 — ' + s.need + ' 조건이 아님'));
        li.appendChild(el('p', 'step-rule', '건너뛰어도 되는 단계입니다. 다른 조건이 되면 이 카드가 살아납니다.'));
        ol.appendChild(li);
        return;
      }
      li.appendChild(el('span', 'badge badge-due', s.due + ' · ' + s.ddayLabel));
      li.appendChild(el('p', 'step-rule', s.rule));
      var how = el('ul', 'step-how');
      s.how.forEach(function (h) { how.appendChild(el('li', null, h)); });
      li.appendChild(how);
      li.appendChild(el('p', 'step-meta', '담당: ' + s.service));
      var chips = el('div', 'doc-chips');
      s.docIds.forEach(function (id) { chips.appendChild(el('span', 'doc-chip', docName(id))); });
      li.appendChild(chips);
      if (s.tip) li.appendChild(el('p', 'tip', s.tip));
      if (s.links && s.links.length) {
        var links = el('div', 'step-links');
        s.links.forEach(function (l) {
          var a = el('a', null, l.label + ' 열기');
          a.href = l.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
          links.appendChild(a);
        });
        li.appendChild(links);
      }
      ol.appendChild(li);
    });

    var ul = $('docs'); ul.textContent = '';
    plan.docs.forEach(function (d) {
      var li = el('li', 'doc' + (d.applicable ? '' : ' off'));
      li.appendChild(el('span', 'box'));
      var wrap = el('span');
      wrap.appendChild(el('span', 'dname', d.id.slice(1) + '. ' + d.name));
      wrap.appendChild(el('span', 'dwhere', d.where + (d.applicable ? '' : ' · 이 조건에서는 해당 없음')));
      li.appendChild(wrap);
      ul.appendChild(li);
    });

    $('disclaimer').textContent = DATA.meta.disclaimer;
  }

  function reset() {
    fillSelect(sel.employees, DATA.options.employees, 'part');
    fillSelect(sel.taxType, DATA.options.taxType, 'simple');
    fillSelect(sel.place, DATA.options.place, 'rent');
    fillSelect(sel.permit, DATA.options.permit, 'yes');
    elDate.value = DATA.defaultCloseDate;
    render();
  }

  var linksUl = $('links'); linksUl.textContent = '';
  Object.keys(DATA.links).forEach(function (k) {
    var l = DATA.links[k];
    var li = el('li');
    var a = el('a', null, l.label);
    a.href = l.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    li.appendChild(a); linksUl.appendChild(li);
  });

  Object.keys(sel).forEach(function (k) { sel[k].addEventListener('change', render); });
  elDate.addEventListener('change', render);
  $('print').addEventListener('click', function () { window.print(); });
  $('reset').addEventListener('click', reset);
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });

  reset();
})();
