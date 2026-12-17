/* Shared UI for every page: nav, source chips, the scenario registry and the step-through chart.

   TJR.lib.add(scn)        register a scenario (data/*.js files call this at load).
   TJR.lib.list(group?)    scenarios in registration order, optionally one group.
   TJR.lib.get(id)
   Scenario shape:
     { id, group: 'go'|'nogo'|'manage'|'london', side: 'buy'|'sell'|null, title, short,
       rules: [1..5]            the hard rules it shows (nogo: the rule it breaks),
       chips: [{ label, href }] TJR source moments; mine: true adds the วิธีของผม badge,
       trades: [{ img, cap }]   real screenshots in assets/img/trades/,
       build: function () -> { data, overlays, steps: [{ at, title, text, tone }], verdict: { ok, text } } }
     tone: 'ok' | 'bad' | 'warn' | undefined. Steps are in bar order; step 0 is the starting view.

   TJR.ui.stepper(el, scn, opts) -> { go(k), next(), prev(), destroy() }  chart + caption + controls.
   TJR.ui.nav(active)      fills <header data-nav> with the site nav.
   TJR.ui.chip(c) / TJR.ui.badge(text, kind) -> HTML strings.
   TJR.ui.esc(s)           HTML-escape. */
(function (global) {
  'use strict';
  var TJR = global.TJR = global.TJR || {};
  var doc = global.document;

  var GROUPS = {
    go: { label: 'ควรเข้า', icon: '✅' },
    nogo: { label: 'ไม่ควรเข้า', icon: '⛔' },
    manage: { label: 'ระหว่างถือไม้', icon: '⚠️' },
    london: { label: 'London (ทดลอง)', icon: '🧪' }
  };

  // ---------------------------------------------------------------- registry
  var all = [];
  TJR.lib = {
    GROUPS: GROUPS,
    add: function (s) {
      if (!s || !s.id || typeof s.build !== 'function') throw new Error('lib.add: needs id and build()');
      all = all.filter(function (x) { return x.id !== s.id; }).concat([s]);
      return s;
    },
    list: function (group) { return all.filter(function (s) { return !group || s.group === group; }); },
    get: function (id) { for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i]; return null; }
  };

  // ---------------------------------------------------------------- small html helpers
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function chip(c) {
    return '<a class="chip" href="' + esc(c.href) + '" target="_blank" rel="noopener">' + esc(c.label) + '</a>';
  }
  function badge(text, kind) { return '<span class="badge badge--' + esc(kind || 'mine') + '">' + esc(text) + '</span>'; }

  // ---------------------------------------------------------------- nav
  var PAGES = [
    { href: 'index.html', label: 'คู่มือระบบ', key: 'guide' },
    { href: 'scenarios.html', label: 'คลังสถานการณ์', key: 'scenarios' },
    { href: 'practice.html', label: 'ฝึกตัดสินใจ', key: 'practice' }
  ];
  function nav(active) {
    var h = doc.querySelector('[data-nav]');
    if (!h) return;
    h.innerHTML = '<div class="nav__in"><a class="brand" href="index.html"><span class="brand__dot"></span>My Setup' +
      '<small>TJR-M1 + bias</small></a><nav aria-label="หน้า">' +
      PAGES.map(function (p) {
        return '<a href="' + p.href + '"' + (p.key === active ? ' aria-current="page"' : '') + '>' + p.label + '</a>';
      }).join('') + '</nav></div>';
  }

  // ---------------------------------------------------------------- stepper
  function stepper(el, scn, opts) {
    opts = opts || {};
    var built = scn.build(), steps = built.steps || [], k = 0, busy = false;
    var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

    el.classList.add('stepper');
    el.innerHTML =
      '<div class="stepper__chart" role="img" aria-label="' + esc(scn.title) + '"></div>' +
      '<div class="stepper__panel">' +
        '<div class="stepper__dots" role="tablist" aria-label="สเต็ป"></div>' +
        '<div class="stepper__cap" aria-live="polite"></div>' +
        '<div class="stepper__ctl">' +
          '<button type="button" class="btn btn--ghost" data-a="prev" aria-label="สเต็ปก่อน">◀</button>' +
          '<button type="button" class="btn" data-a="next">สเต็ปต่อไป ▶</button>' +
          '<button type="button" class="btn btn--ghost" data-a="all">เล่นทั้งหมด</button>' +
        '</div>' +
      '</div>';
    var host = el.querySelector('.stepper__chart'), cap = el.querySelector('.stepper__cap');
    var dots = el.querySelector('.stepper__dots');
    var ch = TJR.chart.create(host, { label: scn.title, crosshair: true });
    ch.setData(built.data);
    ch.setOverlays(built.overlays || []);

    dots.innerHTML = steps.map(function (s, i) {
      return '<button type="button" role="tab" data-k="' + i + '" aria-label="สเต็ป ' + (i + 1) + '"><span>' + (i + 1) + '</span></button>';
    }).join('');

    function render() {
      var s = steps[k] || {};
      cap.className = 'stepper__cap' + (s.tone ? ' is-' + s.tone : '');
      cap.innerHTML = '<p class="stepper__n">สเต็ป ' + (k + 1) + ' / ' + steps.length + '</p>' +
        '<h4>' + esc(s.title || '') + '</h4><p>' + (s.html || esc(s.text || '')) + '</p>' +
        (k === steps.length - 1 && built.verdict ? '<p class="verdict ' + (built.verdict.ok ? 'is-ok' : 'is-bad') + '">' +
          (built.verdict.ok ? '✅ ' : '⛔ ') + esc(built.verdict.text) + '</p>' : '');
      Array.prototype.forEach.call(dots.children, function (b, i) {
        b.setAttribute('aria-selected', i === k ? 'true' : 'false');
        b.classList.toggle('is-done', i < k);
      });
      el.querySelector('[data-a="prev"]').disabled = k === 0;
      el.querySelector('[data-a="next"]').disabled = k === steps.length - 1;
    }

    function go(to, animate) {
      to = Math.max(0, Math.min(steps.length - 1, to));
      var target = steps[to].at, from = steps[k] ? steps[k].at : 0;
      k = to; render();
      if (animate && !reduced && target > from) {
        busy = true;
        return ch.play({ from: from, to: target, barsPerSec: opts.speed || 14 }).then(function () { busy = false; });
      }
      ch.reveal(target);
      return Promise.resolve();
    }

    el.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || busy) return;
      var a = b.getAttribute('data-a');
      if (a === 'next') go(k + 1, true);
      else if (a === 'prev') go(k - 1, false);
      else if (a === 'all') { k = 0; ch.reveal(steps[0].at); playAll(); }
      else if (b.hasAttribute('data-k')) { var t = +b.getAttribute('data-k'); go(t, t === k + 1); }
    });
    function playAll() {
      if (k >= steps.length - 1) return;
      go(k + 1, true).then(function () { setTimeout(playAll, reduced ? 0 : 700); });
    }

    k = 0; ch.reveal(steps.length ? steps[0].at : built.data.candles.length - 1); render();
    return { go: function (i) { return go(i, false); }, next: function () { return go(k + 1, true); },
             prev: function () { return go(k - 1, false); }, chart: ch, built: built,
             destroy: function () { ch.destroy(); el.innerHTML = ''; } };
  }

  TJR.ui = { nav: nav, chip: chip, badge: badge, esc: esc, stepper: stepper, GROUPS: GROUPS };
})(typeof window !== 'undefined' ? window : globalThis);
