/* practice.html: warm-up drills. Start screen (mode + stats) -> drills (chart plays to the decision bar,
   questions one after another, then the rest plays with the reveal overlays) -> end screen (score, misses).
   Stats live in localStorage 'mysetup.practice' (try/catch; the page works without storage). */
(function (global) {
  'use strict';
  var TJR = global.TJR, ui = TJR.ui, esc = ui.esc, doc = global.document;
  ui.nav('practice');

  var root = doc.querySelector('[data-practice]');
  var RULES = { 1: 'กฎ 1 bias ชัด', 2: 'กฎ 2 ไม่สวน bias', 3: 'กฎ 3 ต้องมี sweep', 4: 'กฎ 4 ก่อน 10:30', 5: 'กฎ 5 SL + ขนาดเท่าเดิม' };
  var KEY = 'mysetup.practice', LETTERS = ['A', 'B', 'C', 'D'];
  var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------- storage
  function load() {
    try { var s = JSON.parse(global.localStorage.getItem(KEY)); return s && typeof s === 'object' ? s : {}; }
    catch (e) { return {}; }
  }
  function save(s) { try { global.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* no storage: fine */ } }

  // ---------------------------------------------------------------- drills meta
  var DRILLS = TJR.drills.list().map(function (d) {
    var b = d.build();
    return { id: d.id, title: d.title, verdict: b.verdict, rule: b.rule, topic: b.topic };
  });
  function meta(id) { for (var i = 0; i < DRILLS.length; i++) if (DRILLS[i].id === id) return DRILLS[i]; return null; }
  function ruleKey(m) { return m.rule ? 'r' + m.rule : 't:' + (m.topic || ''); }
  function ruleLabel(key) { return key.charAt(0) === 'r' ? RULES[key.slice(1)] : key.slice(2); }
  function ruleBadge(m) { return ui.badge(m.rule ? RULES[m.rule] : m.topic, 'rule'); }
  function isGo(m) { return m.verdict !== 'ไม่เข้า'; }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function pick(n) {
    var all = DRILLS.map(function (m) { return m.id; });
    if (n >= all.length) return shuffle(all);
    var go = shuffle(DRILLS.filter(isGo)), no = shuffle(DRILLS.filter(function (m) { return !isGo(m); }));
    var g = Math.random() < 0.5 ? Math.floor(n / 2) : Math.ceil(n / 2);   // a mix of go and no-go every time
    return shuffle(go.slice(0, g).concat(no.slice(0, n - g))).map(function (m) { return m.id; });
  }

  // ---------------------------------------------------------------- screens
  var run = null, chart = null, cur = null;

  function clearChart() { if (chart) { chart.destroy(); chart = null; } }
  function focusTop(el) { if (el) { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); } global.scrollTo(0, 0); }

  function startScreen() {
    clearChart(); run = null; cur = null;
    var s = load(), stats;
    if (!s.runs) {
      stats = '<p class="muted">ยังไม่เคยทำ ลองรอบแรกเลย</p>';
    } else {
      var miss = Object.keys(s.missed || {}).filter(function (k) { return s.missed[k] > 0; })
        .sort(function (a, b) { return s.missed[b] - s.missed[a]; }).slice(0, 3);
      stats = '<dl class="pr-kv">' +
        '<div><dt>ดีสุด</dt><dd>' + (s.best ? s.best.right + ' / ' + s.best.total : '–') + '</dd></div>' +
        '<div><dt>ทำไปแล้ว</dt><dd>' + s.runs + ' รอบ</dd></div>' +
        '<div><dt>ล่าสุด</dt><dd>' + esc(s.last || '–') + '</dd></div></dl>' +
        (miss.length ? '<p class="pr-miss-h">พลาดบ่อย</p><div class="pr-chips">' + miss.map(function (k) {
          return ui.badge(ruleLabel(k) + ' · ' + s.missed[k] + ' ครั้ง', 'rule');
        }).join('') + '</div>' : '<p class="muted">ยังไม่มีกฎที่พลาด</p>');
    }
    root.innerHTML =
      '<section class="wrap pr-start">' +
        '<p class="eyebrow">ฝึกตัดสินใจ</p>' +
        '<h1>วอร์มอัพก่อนเปิดชาร์ตจริง</h1>' +
        '<p class="lead">กราฟจะเล่นไปถึงจังหวะที่ต้องตัดสินใจแล้วหยุด ตอบ 2–3 ข้อ แล้วดูว่าราคาไปต่อยังไง ห่างชาร์ตไปนานก็ทำสักรอบ ระบบจะกลับมาในหัว</p>' +
        '<div class="pr-actions">' +
          '<button type="button" class="btn btn--lg" data-a="warm">วอร์มอัพ 5 ข้อ</button>' +
          '<button type="button" class="btn btn--ghost btn--lg" data-a="full">ทำครบ ' + DRILLS.length + ' ข้อ</button>' +
        '</div>' +
        '<div class="pr-grid">' +
          '<div class="card pr-stats"><h2 class="h-sm">สถิติของผม</h2>' + stats + '</div>' +
          '<div class="card pr-mix"><h2 class="h-sm">ในชุดมีอะไร</h2>' +
            '<p><span class="dot dot--ok"></span>' + DRILLS.filter(isGo).length + ' ไม้ที่ควรเข้า: Sell / Buy ตามตำรา, IFVG, trendline liquidity, IFVG ซ้อน FVG</p>' +
            '<p><span class="dot dot--bad"></span>' + DRILLS.filter(function (m) { return !isGo(m); }).length + ' ไม้ที่ไม่ควรเข้า: bias ไม่ชัด, สวน bias, ไม่มี sweep, เลย 10:30, ผิดฝั่ง EQ</p>' +
            '<p class="muted small">กด Tab ไปที่ตัวเลือก กด Enter เลือก หรือกดเลข 1–3 ก็ได้</p>' +
          '</div>' +
        '</div>' +
      '</section>';
    root.querySelector('[data-a="warm"]').focus({ preventScroll: true });
  }

  function begin(mode) {
    run = { mode: mode, ids: pick(mode === 'full' ? DRILLS.length : 5), i: 0, res: [] };
    drillScreen();
  }

  function drillScreen() {
    clearChart();
    var id = run.ids[run.i], d = TJR.drills.get(id), b = d.build(), n = run.ids.length;
    var right = run.res.filter(function (r) { return r.ok; }).length;
    cur = { d: d, b: b, q: 0, right: 0, done: false };
    root.innerHTML =
      '<section class="wrap pr-run">' +
        '<div class="pr-top">' +
          '<p class="pr-n" data-n>ข้อ ' + (run.i + 1) + ' / ' + n + '<span>ถูกเป๊ะ ' + right + '</span></p>' +
          '<div class="pr-bar" role="progressbar" aria-label="ความคืบหน้า" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + run.i + '">' +
            '<span style="width:' + Math.round(run.i / n * 100) + '%"></span></div>' +
          '<button type="button" class="btn btn--ghost btn--sm" data-a="quit">ออก</button>' +
        '</div>' +
        '<article class="drill" data-drill>' +
          '<div class="drill__left">' +
            '<p class="drill__ctx"><b>ภาพใหญ่</b>' + esc(b.context || '') + '</p>' +
            '<div class="drill__chart" role="img" aria-label="กราฟฝึก ข้อ ' + (run.i + 1) + ' M1"></div>' +
          '</div>' +
          '<div class="drill__panel">' +
            '<div class="drill__result" data-result aria-live="polite"></div>' +
            '<ol class="drill__qs" data-qs></ol>' +
          '</div>' +
        '</article>' +
      '</section>';
    var host = root.querySelector('.drill__chart');
    chart = TJR.chart.create(host, { label: 'กราฟฝึก', crosshair: true });
    chart.setData(b.data);
    chart.setOverlays(b.overlays || []);
    chart.reveal(b.stop);
    addQuestion(0);
    focusTop(root.querySelector('[data-n]'));
    var first = root.querySelector('.opt');
    if (first) first.focus({ preventScroll: true });
  }

  function addQuestion(k) {
    var q = cur.b.questions[k], list = root.querySelector('[data-qs]');
    var opts = shuffle(q.options.map(function (o, i) { return { o: o, i: i }; }));
    var li = doc.createElement('li');
    li.className = 'q';
    li.setAttribute('data-q', k);
    li.innerHTML =
      '<p class="q__t" id="q-' + k + '"><span class="q__n">' + (k + 1) + '/' + cur.b.questions.length + '</span>' + esc(q.q) + '</p>' +
      '<div class="q__opts" role="group" aria-labelledby="q-' + k + '">' + opts.map(function (x, j) {
        return '<button type="button" class="opt" data-o="' + x.i + '"><span class="opt__k" aria-hidden="true">' + LETTERS[j] + '</span>' +
          '<span class="opt__t">' + esc(x.o.t) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="q__fb" aria-live="polite"></div>';
    list.appendChild(li);
  }

  function answer(btn) {
    var li = btn.closest('.q'), k = +li.getAttribute('data-q'), q = cur.b.questions[k];
    if (li.classList.contains('is-done') || k !== cur.q) return;
    var o = q.options[+btn.getAttribute('data-o')], good = q.options.filter(function (x) { return x.correct; })[0];
    li.classList.add('is-done');
    Array.prototype.forEach.call(li.querySelectorAll('.opt'), function (b) {
      var opt = q.options[+b.getAttribute('data-o')];
      b.disabled = true;
      if (b === btn) b.classList.add(o.correct ? 'is-right' : 'is-wrong');
      else if (opt.correct && !o.correct) b.classList.add('is-answer');
      else b.classList.add('is-off');
    });
    if (o.correct) cur.right++;
    li.querySelector('.q__fb').innerHTML = o.correct
      ? '<p class="fb fb--ok"><b>✓ ถูก</b> ' + esc(o.why) + '</p>'
      : '<p class="fb fb--bad"><b>✗ ยังไม่ใช่</b> ' + esc(o.why) + '</p><p class="fb fb--ans"><b>ที่ถูก</b> ' + esc(good.t) + ' · ' + esc(good.why) + '</p>';
    cur.q++;
    if (cur.q < cur.b.questions.length) {
      addQuestion(cur.q);
      var next = root.querySelector('[data-q="' + cur.q + '"] .opt');
      if (next) next.focus({ preventScroll: true });
      keepVisible(root.querySelector('[data-q="' + cur.q + '"]'));
    } else finish();
  }

  // the sticky nav is one row on desktop, two on a phone: measure it instead of guessing
  function navH() { var n = doc.querySelector('[data-nav]'); return n ? n.getBoundingClientRect().height : 0; }
  function scrollBy(dy) { if (Math.abs(dy) > 2) global.scrollBy({ top: dy, behavior: reduced ? 'auto' : 'smooth' }); }
  function keepVisible(el) {
    if (!el) return;
    var r = el.getBoundingClientRect(), top = navH() + 8;
    if (r.top < top) scrollBy(r.top - top);
    else if (r.bottom > global.innerHeight) scrollBy(Math.min(r.bottom - global.innerHeight + 16, r.top - top));
  }

  function finish() {
    var b = cur.b, d = cur.d, total = b.questions.length, ok = cur.right === total;
    var m = { id: d.id, title: d.title, verdict: b.verdict, rule: b.rule, topic: b.topic };
    run.res.push({ id: d.id, m: m, ok: ok, right: cur.right, total: total });
    cur.done = true;

    (b.reveal || []).forEach(function (o) { chart.addOverlay(o); });
    var last = b.data.candles.length - 1;
    if (reduced) chart.reveal(last);
    else chart.play({ from: b.stop, to: last, barsPerSec: 22 });

    var go = b.verdict !== 'ไม่เข้า', isLast = run.i === run.ids.length - 1;
    var res = root.querySelector('[data-result]');
    res.className = 'drill__result is-on ' + (go ? 'is-go' : 'is-no');
    res.innerHTML =
      '<p class="res__v">' + (go ? '✅ ' : '⛔ ') + esc(b.verdict) + '<span class="res__s' + (ok ? ' is-ok' : '') + '">ข้อนี้ถูก ' + cur.right + '/' + total + '</span></p>' +
      '<h3 class="res__t">' + esc(d.id + ' · ' + d.title) + '</h3>' +
      '<p class="res__x">' + esc(b.explain) + '</p>' +
      '<div class="res__meta">' + ruleBadge(m) + (b.mine ? ui.badge('วิธีของผม') : '') + (b.chips || []).map(ui.chip).join('') + '</div>' +
      '<button type="button" class="btn res__next" data-a="next">' + (isLast ? 'ดูผลรวม ▶' : 'ข้อต่อไป ▶') + '</button>';
    res.querySelector('[data-a="next"]').focus({ preventScroll: true });
    var top = root.querySelector('[data-drill]').getBoundingClientRect().top;   // chart + result in view for the replay
    if (top < navH() || top > global.innerHeight * 0.5) scrollBy(top - navH() - 8);
  }

  function endScreen() {
    clearChart();
    var res = run.res, n = res.length, right = res.filter(function (r) { return r.ok; }).length;
    var qr = 0, qt = 0;
    res.forEach(function (r) { qr += r.right; qt += r.total; });
    var miss = res.filter(function (r) { return !r.ok; });

    var s = load(), d = new Date(), newBest = false;
    s.runs = (s.runs || 0) + 1;
    s.last = d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
    if (!s.best || right / n > s.best.right / s.best.total || (right / n === s.best.right / s.best.total && n > s.best.total)) {
      s.best = { right: right, total: n }; newBest = s.runs > 1;
    }
    s.missed = s.missed || {};
    miss.forEach(function (r) { var k = ruleKey(r.m); s.missed[k] = (s.missed[k] || 0) + 1; });
    save(s);

    root.innerHTML =
      '<section class="wrap pr-end">' +
        '<p class="eyebrow">จบรอบ</p>' +
        '<h1 data-h>ถูกเป๊ะ ' + right + ' / ' + n + ' ข้อ</h1>' +
        '<p class="lead">ตอบถูก ' + qr + ' / ' + qt + ' คำถาม' + (newBest ? ' · <b class="ok">สถิติใหม่</b>' : '') + '</p>' +
        (miss.length
          ? '<h2 class="h-sm">ข้อที่พลาด ทวนก่อนเปิดชาร์ต</h2><ul class="pr-misslist">' + miss.map(function (r) {
              return '<li><b class="mono">' + esc(r.id) + '</b><span>' + esc(r.m.title) + '</span>' + ruleBadge(r.m) +
                '<span class="pr-v ' + (r.m.verdict === 'ไม่เข้า' ? 'is-no' : 'is-go') + '">' + esc(r.m.verdict) + '</span></li>';
            }).join('') + '</ul><p class="muted">ดูแบบละเอียดทีละสเต็ปได้ที่ <a href="scenarios.html">คลังสถานการณ์</a></p>'
          : '<p class="pr-clean">ครบทุกข้อ ระบบยังอยู่ในหัว พร้อมเปิดชาร์ต</p>') +
        '<div class="pr-actions">' +
          '<button type="button" class="btn btn--lg" data-a="again">ทำใหม่</button>' +
          '<button type="button" class="btn btn--ghost btn--lg" data-a="home">กลับหน้าเริ่ม</button>' +
        '</div>' +
      '</section>';
    focusTop(root.querySelector('[data-h]'));
  }

  // ---------------------------------------------------------------- events
  root.addEventListener('click', function (e) {
    var opt = e.target.closest('.opt');
    if (opt && !opt.disabled) { answer(opt); return; }
    var b = e.target.closest('[data-a]');
    if (!b) return;
    var a = b.getAttribute('data-a');
    if (a === 'warm' || a === 'full') begin(a);
    else if (a === 'quit' || a === 'home') startScreen();
    else if (a === 'again') begin(run ? run.mode : 'warm');
    else if (a === 'next') { run.i++; if (run.i < run.ids.length) drillScreen(); else endScreen(); }
  });
  // number keys 1-4 pick an option of the open question
  doc.addEventListener('keydown', function (e) {
    if (!cur || cur.done || !run || e.altKey || e.ctrlKey || e.metaKey) return;
    var k = parseInt(e.key, 10);
    if (!(k >= 1 && k <= 4)) return;
    var li = root.querySelector('[data-q="' + cur.q + '"]');
    var btn = li && li.querySelectorAll('.opt')[k - 1];
    if (btn && !btn.disabled) { e.preventDefault(); answer(btn); }
  });

  startScreen();
})(window);
