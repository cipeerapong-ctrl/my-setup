/* scenarios.html: group tabs, scenario list, the selected scenario (stepper + real trades). URL hash = id. */
(function (global) {
  'use strict';
  var TJR = global.TJR, ui = TJR.ui, doc = global.document;
  ui.nav('scenarios');

  var tabs = doc.querySelector('[data-tabs]'), list = doc.querySelector('[data-list]');
  var detail = doc.querySelector('[data-detail]'), box = doc.querySelector('[data-lightbox]');
  var RULES = { 1: 'กฎ 1 bias ชัด', 2: 'กฎ 2 ไม่สวน bias', 3: 'กฎ 3 ต้องมี sweep', 4: 'กฎ 4 ก่อน 10:30', 5: 'กฎ 5 SL + ขนาดเท่าเดิม' };
  var group = 'all', current = null, stepper = null;

  function groups() {
    return [{ key: 'all', label: 'ทั้งหมด', n: TJR.lib.list().length }].concat(Object.keys(TJR.lib.GROUPS).map(function (k) {
      return { key: k, label: TJR.lib.GROUPS[k].icon + ' ' + TJR.lib.GROUPS[k].label, n: TJR.lib.list(k).length };
    })).filter(function (g) { return g.n > 0; });
  }
  function renderTabs() {
    tabs.innerHTML = groups().map(function (g) {
      return '<button type="button" role="tab" data-g="' + g.key + '" aria-selected="' + (g.key === group) + '">' +
        ui.esc(g.label) + '<b>' + g.n + '</b></button>';
    }).join('');
  }
  function renderList() {
    var items = TJR.lib.list(group === 'all' ? null : group);
    list.innerHTML = items.map(function (s) {
      return '<button type="button" class="sc-item sc-item--' + s.group + '" data-id="' + s.id + '" aria-current="' + (current && current.id === s.id) + '">' +
        '<b>' + s.id + ' · ' + ui.esc(TJR.lib.GROUPS[s.group].label) + '</b><span>' + ui.esc(s.title) + '</span></button>';
    }).join('');
  }
  function show(id) {
    var s = TJR.lib.get(id) || TJR.lib.list()[0];
    if (!s) return;
    current = s;
    if (stepper) stepper.destroy();
    var meta = (s.rules || []).map(function (r) { return ui.badge(RULES[r], 'rule'); })
      .concat(s.mine ? [ui.badge('วิธีของผม')] : []).concat((s.chips || []).map(ui.chip)).join('');
    detail.innerHTML =
      '<p class="eyebrow">' + s.id + ' · ' + ui.esc(TJR.lib.GROUPS[s.group].icon + ' ' + TJR.lib.GROUPS[s.group].label) +
        (s.side ? ' · ' + s.side.toUpperCase() : '') + '</p>' +
      '<h2>' + ui.esc(s.title) + '</h2><p class="muted">' + ui.esc(s.short) + '</p>' +
      '<div class="sc-meta">' + meta + '</div><div data-stepper></div>' +
      (s.trades && s.trades.length ? '<h3>ไม้จริงของผม</h3><div class="shots">' + s.trades.map(function (t) {
        return '<figure class="shot"><button type="button" data-img="' + ui.esc(t.img) + '" data-cap="' + ui.esc(t.cap) + '">' +
          '<img loading="lazy" src="assets/img/trades/' + ui.esc(t.img) + '" alt="' + ui.esc(t.cap) + '"></button>' +
          '<figcaption>' + ui.esc(t.cap) + '</figcaption></figure>';
      }).join('') + '</div>' : '');
    stepper = ui.stepper(detail.querySelector('[data-stepper]'), s);
    renderList();
    if (global.location.hash.slice(1) !== s.id) global.history.replaceState(null, '', '#' + s.id);
  }

  tabs.addEventListener('click', function (e) {
    var b = e.target.closest('[data-g]'); if (!b) return;
    group = b.getAttribute('data-g'); renderTabs(); renderList();
    var first = TJR.lib.list(group === 'all' ? null : group)[0];
    if (first && (!current || (group !== 'all' && current.group !== group))) show(first.id);
  });
  list.addEventListener('click', function (e) {
    var b = e.target.closest('[data-id]'); if (!b) return;
    show(b.getAttribute('data-id'));
    if (global.innerWidth < 900) detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  detail.addEventListener('click', function (e) {
    var b = e.target.closest('[data-img]'); if (!b || !box.showModal) return;
    box.querySelector('img').src = 'assets/img/trades/' + b.getAttribute('data-img');
    box.querySelector('img').alt = b.getAttribute('data-cap');
    box.querySelector('p').textContent = b.getAttribute('data-cap');
    box.showModal();
  });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  global.addEventListener('hashchange', function () { var id = global.location.hash.slice(1); if (!current || current.id !== id) show(id); });

  renderTabs();
  show(global.location.hash.slice(1));
})(window);
