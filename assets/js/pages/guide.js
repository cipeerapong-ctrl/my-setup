/* index.html: checklist (ticks kept per day in localStorage, optional), hard rules, step charts mounted
   when they scroll near the viewport, source chips and badges filled in from one table. */
(function (global) {
  'use strict';
  var TJR = global.TJR, ui = TJR.ui, doc = global.document;
  ui.nav('guide');

  var CHECK = [
    'ขั้น 0 storyline: แตะโซนอะไร TF ไหน → เป้าโซน TF เดียวกัน',
    'ขั้น 1 bias ชัด ฝั่งเดียว เขียนไว้แล้ว',
    'ขั้น 2 อยู่ฝั่งถูก (Sell = premium, Buy = discount) ถ้ามีหลายโซนซ้อน · FVG ที่เดียวข้ามได้',
    'ขั้น 3 มี sweep แล้วค่อย MSS และยังไม่เกิน 10:30 ET',
    'ขั้น 3 จุดเข้า FVG / IFVG, SL หลัง sweep, ขนาดเท่าเดิม',
    'ขั้น 4 TP1 / TP2 ที่ liquidity ตั้งแล้วห้ามแตะ'
  ];
  var RULES = [
    ['bias ไม่ชัด → ไม่เทรด', 'เทรนไลน์บอกคนละทาง หรือ H1 เป็นสามเหลี่ยม', null],
    ['ห้ามกดสวนฝั่งที่เขียนไว้', 'setup M1 สวยแค่ไหน ถ้าสวน bias = ไม่เข้า', null],
    ['ไม่มี sweep → ไม่เข้า', 'เบรกโดยไม่มีการกวาดก่อน ไม่นับ', 'minor'],
    ['เกิน 10:30 ET → ปิดชาร์ต', '22:30 ไทย (หน้าหนาว) / 21:30 (หน้าร้อน)', 'cut'],
    ['stop ทุกไม้ ขนาดเท่ากันทุกไม้', 'ห้ามเพิ่มล็อตหรือขยับ SL ระหว่างไม้', 'size']
  ];
  var YT = 'https://youtu.be/';
  var CHIPS = Object.assign({}, TJR.CHIP, {
    minor: { label: '▶ #? 03:20', href: YT + '4sRDnVmLcMk?t=200' },
    tjr1: { label: '▶ #1 29:27', href: YT + 'TEp3a-7GUds?t=1767' },
    tjr2: { label: '▶ #1 31:53', href: YT + 'TEp3a-7GUds?t=1913' }
  });

  // ---- chips and badges
  Array.prototype.forEach.call(doc.querySelectorAll('[data-chip]'), function (el) {
    var c = CHIPS[el.getAttribute('data-chip')]; if (c) el.outerHTML = ui.chip(c);
  });
  Array.prototype.forEach.call(doc.querySelectorAll('[data-badge-mine]'), function (el) { el.outerHTML = ui.badge('วิธีของผม'); });
  Array.prototype.forEach.call(doc.querySelectorAll('[data-badge-none]'), function (el) { el.outerHTML = ui.badge('คลิปไม่ได้ระบุ', 'none'); });

  // ---- rules
  doc.querySelector('[data-rules]').innerHTML = RULES.map(function (r, i) {
    return '<li class="card"><span class="rules__n">' + (i + 1) + '</span><div><h4>' + ui.esc(r[0]) + '</h4><p>' + ui.esc(r[1]) +
      (r[2] ? ' ' + ui.chip(CHIPS[r[2]]) : '') + '</p></div></li>';
  }).join('');

  // ---- checklist, kept for today only
  var KEY = 'mysetup.check', today = new Date().toISOString().slice(0, 10);
  function load() { try { var v = JSON.parse(global.localStorage.getItem(KEY)); return v && v.d === today ? v.on : []; } catch (e) { return []; } }
  function save(on) { try { global.localStorage.setItem(KEY, JSON.stringify({ d: today, on: on })); } catch (e) { /* no storage: fine */ } }
  var list = doc.querySelector('[data-check]'), state = doc.querySelector('[data-check-state]');
  var on = load();
  list.innerHTML = CHECK.map(function (t, i) {
    return '<li><label><input type="checkbox" data-i="' + i + '"' + (on.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + ui.esc(t) + '</span></label></li>';
  }).join('');
  function refresh() {
    var n = list.querySelectorAll('input:checked').length;
    state.textContent = n === CHECK.length ? '✅ ครบ 6 ข้อ กดได้' : 'ติ๊กแล้ว ' + n + ' / ' + CHECK.length + ' ยังไม่ครบ = ยังไม่กด';
    state.className = 'check__state' + (n === CHECK.length ? ' is-ok' : '');
  }
  list.addEventListener('change', function () {
    save(Array.prototype.map.call(list.querySelectorAll('input:checked'), function (x) { return +x.getAttribute('data-i'); }));
    refresh();
  });
  doc.querySelector('[data-check-reset]').addEventListener('click', function () {
    Array.prototype.forEach.call(list.querySelectorAll('input'), function (x) { x.checked = false; });
    save([]); refresh();
  });
  refresh();

  // ---- step charts (the engine itself stops drawing while a chart is off-screen)
  Array.prototype.forEach.call(doc.querySelectorAll('[data-guide]'), function (el) {
    var key = el.getAttribute('data-guide');
    var scn = (TJR.guideCharts && TJR.guideCharts[key]) || TJR.lib.get(key);
    if (scn) ui.stepper(el, scn);
  });
})(window);
