/* TJR.build(opts) -> Builder: hand-scripted, deterministic candle charts for the setup guide.
   Every scenario is a short script of moves; each move appends candles and returns the index of a
   key candle, so overlays point at exact bars. Prices snap to 0.25. Times are ET on a winter
   (EST, UTC-5) date, so the chart axis (TJR.sessions) shows ET and the readout ET + Thai time.

   var b = TJR.build({ price: 26000, time: '09:00', tf: 1, seed: 3, u: 4 });
   b.flow(n, to, o)      n messy candles whose last close is `to`. o.max / o.min cap highs / lows
                         (keep a level untouched), o.noise (x u, default 0.6), o.wick (x u, default 0.5).
   b.range(n, lo, hi)    sideways chop between lo and hi (highs <= hi, lows >= lo).
   b.high(p, o) -> i     a swing high: candle i reaches p, the next candle closes lower. o.drop (x u).
   b.low(p, o)  -> i     a swing low, mirror of high.
   b.sweepUp(level, by) -> i    one candle wicks to level+by and closes back under level.
   b.sweepDown(level, by) -> i  mirror.
   b.impulse(n, to) -> first index   n strong full-body candles to `to` (leaves a fair value gap).
   b.candle(o, h, l, c) -> i     one raw candle (o defaults to the last close when null).
   b.mark(name) / b.at(name)     name the last candle / read it back.
   b.last() index of the last candle; b.close() last close.
   b.fvgs(from, to, dir) gaps between candles i-1 and i+1 for i in (from, to): overlay-ready objects.
   b.data()  { candles, meta: { tf, tick } } for chart.setData. */
(function (global) {
  'use strict';
  var TJR = global.TJR = global.TJR || {};
  var TICK = 0.25;

  function rt(p) { return TJR.util.roundTick(p, TICK); }

  // 'HH:MM' ET on 2026-12-15 (EST, UTC-5) -> unix seconds
  function etToUtc(hhmm, date) {
    var p = String(hhmm || '09:00').split(':'), d = String(date || '2026-12-15').split('-');
    return Date.UTC(+d[0], +d[1] - 1, +d[2], +p[0] + 5, +p[1]) / 1000;
  }

  function build(opts) {
    opts = opts || {};
    var u = opts.u > 0 ? opts.u : 4, tf = opts.tf || 1;
    var t0 = etToUtc(opts.time, opts.date);
    var rng = TJR.rng.make(opts.seed == null ? 7 : opts.seed);
    var cs = [], names = {}, last = rt(opts.price == null ? 26000 : opts.price);

    function g() { return rng.gauss(); }
    function absg(k) { return Math.abs(g()) * k; }
    function push(o, h, l, c) {
      o = rt(o); c = rt(c);
      h = rt(Math.max(h, o, c)); l = rt(Math.min(l, o, c));
      cs.push({ t: t0 + cs.length * tf * 60, o: o, h: h, l: l, c: c });
      last = c;
      return cs.length - 1;
    }

    var api = {
      u: u,
      candle: function (o, h, l, c) { return push(o == null ? last : o, h, l, c); },

      flow: function (n, to, o) {
        o = o || {};
        var noise = (o.noise == null ? 0.6 : o.noise) * u, wick = (o.wick == null ? 0.5 : o.wick) * u;
        var from = last, first = cs.length;
        for (var k = 1; k <= n; k++) {
          var f = k / n, taper = Math.sin(Math.PI * f);            // no noise at the end: last close = to
          var c = from + (to - from) * f + g() * noise * taper;
          var op = last, h = Math.max(op, c) + absg(wick), l = Math.min(op, c) - absg(wick);
          if (o.max != null) { h = Math.min(h, o.max); c = Math.min(c, o.max); }
          if (o.min != null) { l = Math.max(l, o.min); c = Math.max(c, o.min); }
          push(op, h, l, k === n ? to : c);
        }
        return first;
      },

      range: function (n, lo, hi) {
        var mid = (lo + hi) / 2, half = (hi - lo) / 2, first = cs.length;
        for (var k = 0; k < n; k++) {
          var c = mid + Math.max(-1, Math.min(1, g() * 0.55)) * half * 0.8;
          var op = Math.max(lo, Math.min(hi, last));
          push(op, Math.min(hi, Math.max(op, c) + absg(u * 0.5)), Math.max(lo, Math.min(op, c) - absg(u * 0.5)), c);
        }
        return first;
      },

      high: function (p, o) {
        o = o || {};
        var drop = (o.drop == null ? 1.5 : o.drop) * u;
        var i = push(last, p, Math.min(last, p - u) - absg(u * 0.3), p - u * 0.6);
        push(last, p - u * 0.4, last - drop - absg(u * 0.3), last - drop);
        return i;
      },
      low: function (p, o) {
        o = o || {};
        var rise = (o.rise == null ? 1.5 : o.rise) * u;
        var i = push(last, Math.max(last, p + u) + absg(u * 0.3), p, p + u * 0.6);
        push(last, last + rise + absg(u * 0.3), p + u * 0.4, last + rise);
        return i;
      },

      sweepUp: function (level, by) {
        by = by == null ? u * 0.75 : by;
        return push(last, level + by, Math.min(last, level - u) - absg(u * 0.3), level - u * 0.8);
      },
      sweepDown: function (level, by) {
        by = by == null ? u * 0.75 : by;
        return push(last, Math.max(last, level + u) + absg(u * 0.3), level - by, level + u * 0.8);
      },

      impulse: function (n, to) {
        var from = last, first = cs.length, dir = to >= from ? 1 : -1;
        for (var k = 1; k <= n; k++) {
          var c = from + (to - from) * (k / n), op = last, w = u * 0.15;
          push(op, Math.max(op, c) + (dir > 0 ? w : w * 0.5), Math.min(op, c) - (dir > 0 ? w * 0.5 : w), c);
        }
        return first;
      },

      mark: function (name) { names[name] = cs.length - 1; return cs.length - 1; },
      at: function (name) {
        if (!(name in names)) throw new Error('build.at: no mark "' + name + '"');
        return names[name];
      },
      last: function () { return cs.length - 1; },
      close: function () { return last; },
      get: function (i) { return cs[i]; },

      fvgs: function (from, to, dir) {
        var out = [];
        for (var i = Math.max(1, from + 1); i <= Math.min(cs.length - 2, to - 1); i++) {
          var a = cs[i - 1], c = cs[i + 1];
          if ((!dir || dir === 'bull') && c.l > a.h) out.push({ type: 'fvg', from: i - 1, to: i + 1, low: a.h, high: c.l, dir: 'bull' });
          if ((!dir || dir === 'bear') && c.h < a.l) out.push({ type: 'fvg', from: i - 1, to: i + 1, low: c.h, high: a.l, dir: 'bear' });
        }
        return out;
      },

      // highest high / lowest low over [from, to]
      hi: function (from, to) { var m = -Infinity; for (var i = from; i <= to; i++) m = Math.max(m, cs[i].h); return m; },
      lo: function (from, to) { var m = Infinity; for (var i = from; i <= to; i++) m = Math.min(m, cs[i].l); return m; },

      data: function () { return { candles: cs.slice(), meta: { tf: tf, tick: TICK } }; }
    };
    return api;
  }

  TJR.build = build;
  TJR.build.etToUtc = etToUtc;
})(typeof window !== 'undefined' ? window : globalThis);
