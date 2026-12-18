/* Practice drills for practice.html. Content: docs/system.md only (scenarios G1-G5 and N1-N7, hard rules, steps).
   TJR.drills.add(d) / list() / get(id). Drill shape:
     { id, title, build() -> {
         context,                 one line shown above the chart (what the chart can't show: H1 bias, clock)
         data, overlays,          candles + what is on screen while answering
         stop,                    the bar the chart plays to (the decision moment)
         questions: [{ q, options: [{ t, correct, why }] }],
         reveal,                  overlays added after answering (sweep, MSS, FVG, entry / SL / TP)
         explain,                 1–3 Thai sentences
         rule, topic?,            hard rule it trains (1–5) or 0 + a topic line ('ขั้น 2 …')
         chips?, mine?,           TJR source moments / วิธีของผม badge
         verdict                  'เข้า Sell' | 'เข้า Buy' | 'ไม่เข้า' } }
   Charts are scripted like G1 (data/go.js): TJR.build on M1, u = 4, prices around 26,000, 09:00 ET. */
(function (global) {
  'use strict';
  var TJR = global.TJR = global.TJR || {};

  // Far targets (liq levels first hit after the stop) would squash the price scale at the decision bar:
  // they move from overlays to the start of reveal.
  function targetsLater(raw) {
    return function () {
      var r = raw(), keep = [], later = [];
      (r.overlays || []).forEach(function (o) {
        (o.type === 'level' && o.kind === 'liq' && o.to > r.stop ? later : keep).push(o);
      });
      r.overlays = keep;
      r.reveal = later.concat(r.reveal || []);
      return r;
    };
  }

  var all = [];
  TJR.drills = {
    add: function (d) {
      if (!d || !d.id || typeof d.build !== 'function') throw new Error('drills.add: needs id and build()');
      d.build = targetsLater(d.build);
      all = all.filter(function (x) { return x.id !== d.id; }).concat([d]);
      return d;
    },
    list: function () { return all.slice(); },
    get: function (id) { for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i]; return null; }
  };
  var add = TJR.drills.add;

  var YT = 'https://youtu.be/';
  var CHIP = {
    liq: { label: '▶ 46:30', href: YT + 'Vulini8xbB0?t=2790' },
    tl: { label: '▶ 42:00', href: YT + 'Vulini8xbB0?t=2520' },
    wait: { label: '▶ #5 03:20', href: YT + 'L4xz2o23aPQ?t=200' },
    cut: { label: '▶ #5 05:17', href: YT + 'L4xz2o23aPQ?t=317' },
    size: { label: '▶ #2 10:42', href: YT + 'hBnD6T1M4w8?t=642' },
    eq: { label: '▶ #1 29:58', href: YT + 'TEp3a-7GUds?t=1798' },
    minor: { label: '▶ #? 03:20', href: YT + '4sRDnVmLcMk?t=200' }
  };

  function rt(p) { return TJR.util.roundTick(p, 0.25); }
  function mid(g) { return rt((g.low + g.high) / 2); }
  // first bar in [from, last] whose close is past price ('down' = below, 'up' = above)
  function closePast(b, from, price, dir) {
    for (var i = from; i <= b.last(); i++) {
      var c = b.get(i).c;
      if (dir === 'down' ? c < price : c > price) return i;
    }
    return b.last();
  }
  // first bar in [from, last] that trades through price ('up' = high >= price, 'down' = low <= price)
  function touch(b, from, price, dir) {
    for (var i = from; i <= b.last(); i++) {
      var k = b.get(i);
      if (dir === 'up' ? k.h >= price : k.l <= price) return i;
    }
    return b.last();
  }
  function opt(t, correct, why) { return { t: t, correct: !!correct, why: why }; }
  function fvg(g, state, stateAt, label) {
    return { type: 'fvg', from: g.from, to: g.to, low: g.low, high: g.high, dir: g.dir, state: state, stateAt: stateAt, label: label || 'FVG' };
  }
  function sweepMark(b, i, dir) {
    var k = b.get(i), up = dir === 'up';
    return [
      { type: 'marker', bar: i, price: up ? k.h : k.l, shape: up ? 'down' : 'up' },
      { type: 'label', bar: i, price: up ? k.h : k.l, text: 'sweep', pos: up ? 'above' : 'below' }
    ];
  }
  function tradeLevels(entry, end, px, sl, tps) {
    var out = [
      { type: 'level', price: px, from: entry, to: end, kind: 'entry', label: 'Entry', appearAt: entry },
      { type: 'level', price: sl, from: entry, to: end, kind: 'sl', label: 'SL', appearAt: entry }
    ];
    tps.forEach(function (t) { out.push({ type: 'level', price: t.price, from: entry, to: end, kind: 'tp', label: t.label, appearAt: entry }); });
    return out;
  }
  // "what if you had entered": entry + SL, an x where the SL got hit
  function ifEntered(b, entry, end, px, sl, hit, side) {
    return [
      { type: 'level', price: px, from: entry, to: end, kind: 'entry', label: 'ถ้าเข้า ' + side, appearAt: entry },
      { type: 'level', price: sl, from: entry, to: end, kind: 'sl', label: 'SL', appearAt: entry },
      { type: 'marker', bar: hit, price: sl, shape: 'x', color: '#f2495c', appearAt: hit },
      { type: 'label', bar: hit, price: side === 'Sell' ? b.get(hit).h : b.get(hit).l, text: 'โดน SL', pos: side === 'Sell' ? 'above' : 'below', color: '#f2495c', appearAt: hit }
    ];
  }

  // ================================================================ go: valid entries

  // D01 — G1: sweep London High at the open -> MSS down -> FVG (Sell)
  add({
    id: 'D01', title: 'กวาด London High ตอนเปิด → MSS → FVG',
    build: function () {
      var b = TJR.build({ price: 26062, time: '09:00', tf: 1, seed: 21, u: 4 });
      var LH = 26090, LL = 25990, AL = 25942;
      b.flow(10, 26074, { max: LH - 4, min: LL + 20 });
      b.range(16, 26054, 26084);
      b.flow(3, 26068, { max: LH - 4 });
      var swingLow = b.low(26061);
      b.flow(2, 26084, { max: LH - 2 });
      var sweep = b.sweepUp(LH, 7);
      b.flow(1, 26080, { max: LH + 2 });
      var imp = b.impulse(4, 26036);
      var stop = b.last();
      var gap = b.fvgs(imp - 1, b.last(), 'bear')[0];
      b.flow(2, 26042, { max: gap.low - 1 });
      var px = mid(gap);
      var entry = b.candle(null, px + 1, b.close() - 2, px - 3);
      var sl = rt(b.get(sweep).h + 3);
      b.flow(10, 26010, { max: px - 2 });
      var tp1 = b.sweepDown(LL, 4);
      b.flow(5, 26002, { max: px - 10 });
      b.flow(9, 25956, { max: 26012 });
      var tp2 = b.sweepDown(AL, 5);
      b.flow(6, 25968, { max: 26000, min: AL - 4 });
      var end = b.last(), mss = closePast(b, swingLow + 2, b.get(swingLow).l, 'down');
      return {
        context: 'H1 ขาลง · bias ที่เขียนไว้ = Sell · ตอนนี้ 09:3x ET',
        data: b.data(), stop: stop,
        overlays: [
          { type: 'band', from: 30, to: end, label: 'NY 09:30' },
          { type: 'level', price: LH, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London High' },
          { type: 'level', price: LL, from: 0, to: tp1, kind: 'liq', state: 'swept', label: 'London Low' },
          { type: 'level', price: AL, from: 0, to: tp2, kind: 'liq', state: 'swept', label: 'Asia Low' }
        ],
        questions: [
          { q: 'ตอนเปิดเกิดอะไรขึ้น?', options: [
            opt('ราคากวาด London High แล้วหลุด low ย่อยลงมา (MSS ลง)', true, 'แท่งทะลุ London High แล้วปิดกลับใต้เส้น = sweep ตามด้วยหลุด higher low ตัวสุดท้าย = MSS'),
            opt('ราคาเบรก London High ขึ้นไป = ขาขึ้นแล้ว', false, 'แค่ไส้ทะลุแล้วปิดกลับมา นั่นคือ sweep ไม่ใช่การเบรกขึ้น'),
            opt('ยังไม่มีอะไร รอต่อ', false, 'มีครบแล้ว: sweep ก่อน แล้ว MSS ลง ตอนนี้รอแค่จุดเข้า')
          ] },
          { q: 'เข้าไหม เข้าตรงไหน?', options: [
            opt('Sell ตอนราคาย่อกลับขึ้นมาแตะ FVG ที่ขา MSS ทิ้งไว้', true, 'ขั้น 3: เข้าที่ FVG ของขา MSS ฝั่งเดียวกับ bias'),
            opt('Sell เลยตอนนี้ ที่ก้นแท่ง', false, 'ระบบไม่ไล่ราคา รอให้ย่อกลับมาที่ FVG ก่อน'),
            opt('Buy เพราะราคาเพิ่งขึ้นเหนือ London High', false, 'สวน bias Sell ที่เขียนไว้ (กฎ 2) และ high นั้นโดนกวาดไปแล้ว')
          ] },
          { q: 'SL วางตรงไหน?', options: [
            opt('เหนือ high ที่กวาด', true, 'Sell: SL อยู่เหนือ sweep high ขนาดเท่าเดิมทุกไม้'),
            opt('เหนือ FVG นิดเดียว', false, 'SL ต้องอยู่หลัง sweep ไม่ใช่แค่เหนือ FVG'),
            opt('ยังไม่ต้องใส่ รอดูก่อน', false, 'กฎ 5: stop ทุกไม้ ตั้งตอนส่งออเดอร์')
          ] }
        ],
        reveal: sweepMark(b, sweep, 'up').concat([
          { type: 'bos', price: b.get(swingLow).l, from: swingLow, at: mss, dir: 'down', text: 'MSS' },
          fvg(gap, 'respected', entry)
        ], tradeLevels(entry, end, px, sl, [{ price: LL, label: 'TP1' }, { price: AL, label: 'TP2' }])),
        explain: 'ไม้ตำรา: กวาด London High → MSS ลง → ย่อมาแตะ FVG แล้วเข้า Sell SL เหนือ high ที่กวาด TP1 London Low, TP2 Asia Low',
        rule: 3, chips: [CHIP.wait, CHIP.liq], verdict: 'เข้า Sell'
      };
    }
  });

  // D02 — G1 mirrored: sweep London Low -> MSS up -> FVG (Buy), same size after a loss
  add({
    id: 'D02', title: 'กวาด London Low ตอนเปิด → MSS ขึ้น → FVG',
    build: function () {
      var b = TJR.build({ price: 26020, time: '09:00', tf: 1, seed: 5, u: 4 });
      var LL = 25992, LH = 26092, AH = 26140;
      b.flow(10, 26008, { min: LL + 4, max: LH - 20 });
      b.range(16, 25998, 26028);
      b.flow(3, 26014, { min: LL + 4 });
      var swingHigh = b.high(26021);
      b.flow(2, 25998, { min: LL + 2 });
      var sweep = b.sweepDown(LL, 7);
      b.flow(1, 26002, { min: LL - 2 });
      var imp = b.impulse(4, 26046);
      var stop = b.last();
      var gap = b.fvgs(imp - 1, b.last(), 'bull')[0];
      b.flow(2, 26040, { min: gap.high + 1 });
      var px = mid(gap);
      var entry = b.candle(null, b.close() + 2, px - 1, px + 3);
      var sl = rt(b.get(sweep).l - 3);
      b.flow(10, 26072, { min: px + 2 });
      var tp1 = b.sweepUp(LH, 4);
      b.flow(5, 26080, { min: px + 10 });
      b.flow(9, 26126, { min: 26070 });
      var tp2 = b.sweepUp(AH, 5);
      b.flow(6, 26114, { min: 26082, max: AH + 4 });
      var end = b.last(), mss = closePast(b, swingHigh + 2, b.get(swingHigh).h, 'up');
      return {
        context: 'H1 ขาขึ้น · bias = Buy · เมื่อวานไม้แรกแพ้ −1R · ตอนนี้ 09:3x ET',
        data: b.data(), stop: stop,
        overlays: [
          { type: 'band', from: 30, to: end, label: 'NY 09:30' },
          { type: 'level', price: LL, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London Low' },
          { type: 'level', price: LH, from: 0, to: tp1, kind: 'liq', state: 'swept', label: 'London High' },
          { type: 'level', price: AH, from: 0, to: tp2, kind: 'liq', state: 'swept', label: 'Asia High' }
        ],
        questions: [
          { q: 'setup นี้ครบไหม?', options: [
            opt('ครบ: กวาด London Low → MSS ขึ้น ทิ้ง FVG ไว้', true, 'sweep ก่อน แล้วเบรก lower high ตัวสุดท้ายขึ้น = MSS ตรงกับ bias Buy'),
            opt('ไม่ครบ ยังไม่มี sweep', false, 'แท่งที่ไส้ทะลุ London Low แล้วปิดกลับขึ้นมาคือ sweep'),
            opt('ครบ แต่เป็นฝั่ง Sell', false, 'กวาด low แล้วเบรกขึ้น = ฝั่ง Buy')
          ] },
          { q: 'เมื่อวานแพ้มา ไม้นี้ทำยังไง?', options: [
            opt('ขนาดเท่าเดิม SL ใต้ low ที่กวาด ตั้งแล้วห้ามแตะ', true, 'กฎ 5: ขนาดเท่ากันทุกไม้ ไม่ว่าไม้ก่อนแพ้หรือชนะ'),
            opt('เพิ่มล็อต จะได้เอาคืน', false, 'กฎ 5: ห้ามเพิ่มล็อต ไม้จริง 12/14 แพ้เพราะแบบนี้'),
            opt('เข้าก่อน ค่อยใส่ SL ทีหลัง', false, 'ตั้ง SL / TP ตอนส่งออเดอร์เลย แล้วห้ามแตะ')
          ] },
          { q: 'TP ตั้งที่ไหน?', options: [
            opt('liquidity ที่ยังไม่โดนแตะ: London High แล้ว Asia High', true, 'ขั้น 4: TP ที่ liquidity ถัดไป TP1 ใกล้สุด TP2 ถัดไป'),
            opt('ไม่ตั้ง ถือไปเรื่อยๆ', false, 'ตั้ง TP ตอนส่งออเดอร์ แล้วห้ามแตะ'),
            opt('ปิดเมื่อได้กำไรนิดหน่อย', false, 'เป้าคือ liquidity ไม่ใช่ความรู้สึก')
          ] }
        ],
        reveal: sweepMark(b, sweep, 'down').concat([
          { type: 'bos', price: b.get(swingHigh).h, from: swingHigh, at: mss, dir: 'up', text: 'MSS' },
          fvg(gap, 'respected', entry)
        ], tradeLevels(entry, end, px, sl, [{ price: LH, label: 'TP1' }, { price: AH, label: 'TP2' }])),
        explain: 'Buy ตามตำรา: กวาด London Low → MSS ขึ้น → เข้าที่ FVG ขนาดเท่าเดิม SL ใต้ low ที่กวาด TP1 London High, TP2 Asia High',
        rule: 5, chips: [CHIP.size, CHIP.liq], verdict: 'เข้า Buy'
      };
    }
  });

  // D03 — G2: bull FVG on the way up, sweep, price falls through it = IFVG, Sell the retest
  add({
    id: 'D03', title: 'IFVG: FVG ขาขึ้นโดนทะลุลง แล้วย่อกลับมา',
    build: function () {
      var b = TJR.build({ price: 26040, time: '09:00', tf: 1, seed: 8, u: 4 });
      var LH = 26084, LL = 25990, HTF = 26086;
      b.flow(10, 26046, { max: LH - 10, min: LL + 20 });
      b.range(16, 26034, 26056);
      b.flow(5, 26042, { max: 26056 });
      var swingLow = b.low(26040);
      var up = b.impulse(3, 26070);
      b.flow(2, 26076, { max: LH - 2 });
      var sweep = b.sweepUp(LH, 6);
      b.flow(1, 26078, { max: LH + 1 });
      var bull = b.fvgs(up - 1, up + 3, 'bull');
      var gap = bull[bull.length - 1];
      var down = b.impulse(5, 26024);
      var stop = b.last();
      var flip = closePast(b, down, gap.low, 'down');
      b.flow(2, 26040, { max: gap.low - 1 });
      var px = mid(gap);
      var entry = b.candle(null, px + 1, b.close() - 2, px - 3);
      var sl = rt(b.get(sweep).h + 3);
      b.flow(10, 26010, { max: px - 2 });
      var tp = b.sweepDown(LL, 4);
      b.flow(6, 26004, { max: px - 10, min: LL - 6 });
      var end = b.last(), mss = closePast(b, down, b.get(swingLow).l, 'down');
      return {
        context: 'H1 ขาลง · ราคาขึ้นมาชน H1 FVG ด้านบน · bias = Sell',
        data: b.data(), stop: stop,
        overlays: [
          { type: 'band', from: 30, to: end, label: 'NY 09:30' },
          { type: 'level', price: HTF, from: 0, to: end, kind: 'htf', label: 'H1 FVG' },
          { type: 'level', price: LH, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London High' },
          { type: 'level', price: LL, from: 0, to: tp, kind: 'liq', state: 'swept', label: 'London Low' },
          fvg(gap, 'disrespected', flip)
        ],
        questions: [
          { q: 'FVG ขาขึ้นที่ราคาร่วงทะลุลงมา ตอนนี้ใช้ยังไง?', options: [
            opt('เป็น IFVG: ถ้าราคาย่อกลับขึ้นมาแตะ = จุด Sell', true, 'FVG ที่โดนทะลุสวนทาง = IFVG ใช้เป็นจุดเข้าฝั่งที่ทะลุ'),
            opt('ยังเป็นแนวรับ รอ Buy ที่ FVG', false, 'ราคาปิดทะลุลงไปแล้ว FVG ขาขึ้นนี้ใช้ไม่ได้ฝั่ง Buy อีก'),
            opt('ไม่มีความหมาย ลบทิ้ง', false, 'FVG ที่โดนทะลุคือ IFVG ใช้เข้าได้')
          ] },
          { q: 'มี sweep ก่อนไหม?', options: [
            opt('มี: ไส้ขึ้นไปกวาด London High ชน H1 FVG แล้วร่วง', true, 'sweep ก่อน แล้วร่วงทะลุ low ย่อย = นับได้'),
            opt('ไม่มี เข้าไม่ได้', false, 'แท่งที่ทะลุ London High แล้วปิดกลับคือ sweep'),
            opt('ไม่ต้องมีก็ได้ถ้ามี IFVG', false, 'กฎ 3: ไม่มี sweep ไม่เข้า เสมอ')
          ] }
        ],
        reveal: sweepMark(b, sweep, 'up').concat([
          { type: 'bos', price: b.get(swingLow).l, from: swingLow, at: mss, dir: 'down', text: 'MSS' }
        ], tradeLevels(entry, end, px, sl, [{ price: LL, label: 'TP' }])),
        explain: 'ราคากวาด London High ชน H1 FVG แล้วร่วงทะลุ FVG ขาขึ้นของตัวเอง = IFVG ย่อกลับมาแตะ IFVG แล้วเข้า Sell SL เหนือ high ที่กวาด',
        rule: 0, topic: 'ขั้น 3 เข้าที่ IFVG', chips: [CHIP.wait], verdict: 'เข้า Sell'
      };
    }
  });

  // D04 — G4: trendline liquidity, stab under the line sweeps London Low -> MSS up -> FVG (Buy)
  add({
    id: 'D04', title: 'Trendline liquidity: แทงใต้เส้นกวาด low แล้ว Buy',
    build: function () {
      var b = TJR.build({ price: 25958, time: '09:00', tf: 1, seed: 4, u: 4 });
      var LH = 26040;
      b.flow(2, 25953, { min: 25951 });
      var l1 = b.low(25950);
      b.flow(6, 25974, { min: 25957, max: 26000 });
      b.flow(3, 25963, { min: 25961.5 });
      b.low(25960);
      b.flow(6, 25984, { min: 25967, max: 26000 });
      b.flow(3, 25973, { min: 25971.5 });
      var l3 = b.low(25970);
      b.flow(4, 25982, { min: 25976 });
      b.flow(1, 25986, { min: 25978 });
      var swingHigh = b.high(25990);
      b.flow(2, 25972, { min: 25967 });
      var sweep = b.sweepDown(25970, 6);
      b.flow(1, 25976, { min: 25969 });
      var imp = b.impulse(4, 26010);
      var stop = b.last();
      var gap = b.fvgs(imp - 1, b.last(), 'bull')[0];
      b.flow(2, 26002, { min: gap.high + 1 });
      var px = mid(gap);
      var entry = b.candle(null, b.close() + 2, px - 1, px + 3);
      var sl = rt(b.get(sweep).l - 3);
      b.flow(10, 26030, { min: px + 2 });
      var tp = b.sweepUp(LH, 4);
      b.flow(6, 26034, { min: px + 10, max: LH + 4 });
      var end = b.last(), mss = closePast(b, swingHigh + 2, b.get(swingHigh).h, 'up');
      var slope = (25970 - 25950) / (l3 - l1), tb = sweep + 2;
      return {
        context: 'H1 ขาขึ้นตามเทรนไลน์ · bias = Buy · ตอนนี้ 09:4x ET',
        data: b.data(), stop: stop,
        overlays: [
          { type: 'band', from: 30, to: end, label: 'NY 09:30' },
          { type: 'trend', a: { bar: l1, price: 25950 }, b: { bar: tb, price: rt(25950 + slope * (tb - l1)) } },
          { type: 'level', price: 25970, from: l3, to: sweep, kind: 'session', state: 'swept', label: 'London Low' },
          { type: 'level', price: LH, from: 0, to: tp, kind: 'liq', state: 'swept', label: 'London High' }
        ],
        questions: [
          { q: 'low ที่เรียงตามเทรนไลน์คืออะไร?', options: [
            opt('liquidity: stop ของคนที่ Buy ตามเส้นวางอยู่ใต้เส้น', true, 'trendline liquidity: ราคามักวิ่งไปกิน stop ใต้เส้นก่อน'),
            opt('แนวรับแข็ง ราคาไม่หลุดแน่นอน', false, 'low เรียงตามเส้น = stop กองอยู่ใต้เส้น ราคามักลงไปกวาดก่อน'),
            opt('ไม่สำคัญ ดูแค่ M1', false, 'เทรนไลน์บอกทั้ง bias และที่ที่ liquidity อยู่')
          ] },
          { q: 'Buy ตอนไหนถึงถูก?', options: [
            opt('หลังราคาแทงใต้เส้น กวาด London Low แล้ว MSS ขึ้น เข้าที่ FVG', true, 'sweep ใต้เส้นก่อน แล้ว MSS ขึ้น = setup ครบ'),
            opt('ตอนราคาแตะเทรนไลน์พอดี ก่อนเปิด', false, 'ห้าม Buy เหนือเส้นพอดี ยังไม่กวาด low ใต้เส้น มักโดนลากลงไปก่อน'),
            opt('ไม่ Buy แล้ว หลุดเส้น = ขาลง', false, 'แทงลงแล้วปิดกลับขึ้นมา = กวาด liquidity ไม่ใช่เปลี่ยนเทรนด์')
          ] }
        ],
        reveal: sweepMark(b, sweep, 'down').concat([
          { type: 'bos', price: b.get(swingHigh).h, from: swingHigh, at: mss, dir: 'up', text: 'MSS' },
          fvg(gap, 'respected', entry)
        ], tradeLevels(entry, end, px, sl, [{ price: LH, label: 'TP' }])),
        explain: 'low เรียงตามเทรนไลน์ = liquidity ราคาแทงลงใต้เส้นกวาด London Low แล้ว MSS ขึ้น เข้า Buy ที่ FVG SL ใต้ low ที่กวาด',
        rule: 3, chips: [CHIP.tl], verdict: 'เข้า Buy'
      };
    }
  });

  // D05 — IFVG stacked on FVG (Buy): bear FVG on the drop, sweep, the rally breaks it and leaves a bull FVG on top
  add({
    id: 'D05', title: 'IFVG ซ้อน FVG (Buy)',
    build: function () {
      var b = TJR.build({ price: 26004, time: '09:00', tf: 1, seed: 13, u: 4 });
      var LL = 25976, LH = 26080;
      b.flow(10, 26000, { min: LL + 8, max: LH - 20 });
      b.range(16, 25992, 26014);
      b.flow(4, 26006, { min: 25992, max: 26016 });
      b.flow(1, 26010, { max: 26016 });
      var swingHigh = b.high(26014);
      var dn = b.impulse(3, 25986);
      b.flow(2, 25982, { min: LL + 2 });
      var sweep = b.sweepDown(LL, 6);
      b.flow(1, 25980, { min: LL - 2 });
      var bears = b.fvgs(dn - 1, dn + 3, 'bear');
      var up = b.impulse(5, 26024);
      var stop = b.last();
      var bulls = b.fvgs(up - 1, b.last(), 'bull');
      var best = null;                                    // the bull / bear pair that overlaps most
      bears.forEach(function (bg) {
        bulls.forEach(function (ug) {
          var lo = Math.max(bg.low, ug.low), hi = Math.min(bg.high, ug.high);
          if (hi - lo > 0 && (!best || hi - lo > best.hi - best.lo)) best = { bear: bg, bull: ug, lo: lo, hi: hi };
        });
      });
      var flip = closePast(b, up, best.bear.high, 'up');
      b.flow(2, best.hi + 5, { min: best.hi + 1 });
      var px = rt((best.lo + best.hi) / 2);
      var entry = b.candle(null, b.close() + 2, px - 1, px + 3);
      var sl = rt(b.get(sweep).l - 3);
      b.flow(12, 26068, { min: px + 2 });
      var tp = b.sweepUp(LH, 4);
      b.flow(5, 26070, { min: 26040, max: LH + 4 });
      var end = b.last(), mss = closePast(b, up, b.get(swingHigh).h, 'up');
      return {
        context: 'H1 ขาขึ้น · bias = Buy · ตอนนี้ 09:4x ET',
        data: b.data(), stop: stop,
        overlays: [
          { type: 'band', from: 30, to: end, label: 'NY 09:30' },
          { type: 'level', price: LL, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London Low' },
          { type: 'level', price: LH, from: 0, to: tp, kind: 'liq', state: 'swept', label: 'London High' }
        ],
        questions: [
          { q: 'ตอนร่วงลงมา ราคาทิ้ง FVG ขาลงไว้ แล้วตอนนี้วิ่งทะลุขึ้นไป FVG นั้นเป็นอะไร?', options: [
            opt('IFVG: FVG ขาลงที่โดนทะลุขึ้น ใช้เป็นจุด Buy', true, 'FVG ที่โดนทะลุสวนทาง = IFVG'),
            opt('ยังเป็นแนวต้าน รอ Sell', false, 'ราคาปิดทะลุขึ้นไปแล้ว และ Sell สวน bias Buy (กฎ 2)'),
            opt('ไม่มีอะไร', false, 'นี่คือ IFVG และขาขึ้นทิ้ง FVG ขาขึ้นซ้อนอยู่ตรงเดียวกัน')
          ] },
          { q: 'เข้า Buy ตรงไหน?', options: [
            opt('โซนที่ IFVG ซ้อนกับ FVG ขาขึ้น', true, 'ขั้น 2: IFVG ซ้อน FVG = พอเข้าได้แล้ว'),
            opt('ไล่ Buy ที่ยอดตอนนี้', false, 'ไม่ไล่ราคา รอย่อกลับมาที่โซน'),
            opt('ที่ low ที่เพิ่งกวาด', false, 'low ที่กวาดคือที่วาง SL (ใต้ low) ไม่ใช่จุดเข้า')
          ] }
        ],
        reveal: sweepMark(b, sweep, 'down').concat([
          { type: 'bos', price: b.get(swingHigh).h, from: swingHigh, at: mss, dir: 'up', text: 'MSS' },
          fvg(best.bear, 'disrespected', flip),
          fvg(best.bull, 'respected', entry),
          { type: 'zone', from: best.bull.to, to: entry, low: best.lo, high: best.hi, kind: 'entry', label: 'ซ้อน' }
        ], tradeLevels(entry, end, px, sl, [{ price: LH, label: 'TP' }])),
        explain: 'ร่วงลงไปกวาด London Low แล้ววิ่งทะลุ FVG ขาลง (IFVG) ทิ้ง FVG ขาขึ้นซ้อนตรงเดียวกัน ย่อกลับมาแตะโซนซ้อนแล้วเข้า Buy',
        rule: 0, topic: 'ขั้น 2 IFVG ซ้อน FVG', mine: true, verdict: 'เข้า Buy'
      };
    }
  });

  // ================================================================ nogo: no trade

  // D06 — N1: H1 triangle, a pretty Sell setup on M1, then chop through the stop
  add({
    id: 'D06', title: 'bias ไม่ชัด: H1 เป็นสามเหลี่ยม',
    build: function () {
      var b = TJR.build({ price: 26030, time: '09:00', tf: 1, seed: 31, u: 4 });
      var LH = 26058;
      b.flow(10, 26040, { max: LH - 4, min: 25996 });
      b.range(16, 26024, 26050);
      b.flow(3, 26036, { max: LH - 4 });
      var swingLow = b.low(26030);
      b.flow(2, 26052, { max: LH - 2 });
      var sweep = b.sweepUp(LH, 6);
      b.flow(1, 26048, { max: LH + 1 });
      var imp = b.impulse(4, 26008);
      var stop = b.last();
      var gap = b.fvgs(imp - 1, b.last(), 'bear')[0];
      b.flow(2, 26014, { max: gap.low - 1 });
      var px = mid(gap);
      var entry = b.candle(null, px + 1, b.close() - 2, px - 3);
      var sl = rt(b.get(sweep).h + 3);
      b.flow(4, 26004, { max: px - 1 });
      b.flow(9, sl + 6);
      var hit = touch(b, entry + 1, sl, 'up');
      b.range(10, 26030, sl + 8);
      b.flow(6, 26010);
      var end = b.last(), mss = closePast(b, swingLow + 2, b.get(swingLow).l, 'down');
      return {
        context: 'H1: high ต่ำลง low สูงขึ้น บีบเป็นสามเหลี่ยม · เทรนไลน์บอกคนละทาง',
        data: b.data(), stop: stop,
        overlays: [
          { type: 'band', from: 30, to: end, label: 'NY 09:30' },
          { type: 'level', price: LH, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London High' }
        ],
        questions: [
          { q: 'bias วันนี้ฝั่งไหน?', options: [
            opt('ไม่ชัด', true, 'H1 สามเหลี่ยม เทรนไลน์บอกคนละทาง = bias ไม่ชัด'),
            opt('Sell เพราะ M1 กวาด high แล้ว MSS ลง', false, 'bias มาจาก H1 / H4 ไม่ใช่จาก M1'),
            opt('Buy เพราะ low สูงขึ้น', false, 'high ก็ต่ำลงด้วย บีบเข้าหากัน ยังไม่มีเทรนด์')
          ] },
          { q: 'setup M1 สวยแบบนี้ เข้าไหม?', options: [
            opt('ไม่เข้า ปิดชาร์ต', true, 'กฎ 1: bias ไม่ชัด → ไม่เทรด สวยแค่ไหนก็ไม่เข้า'),
            opt('เข้า Sell ที่ FVG เพราะ setup ครบ', false, 'setup M1 ครบแต่ไม่มี bias รองรับ ราคามักแกว่งไปมา'),
            opt('เข้า Sell ล็อตครึ่งเดียวพอ', false, 'กฎ 1 ไม่เทรด และกฎ 5 ขนาดเท่ากันทุกไม้')
          ] }
        ],
        reveal: sweepMark(b, sweep, 'up').concat([
          { type: 'bos', price: b.get(swingLow).l, from: swingLow, at: mss, dir: 'down', text: 'MSS' },
          fvg(gap, 'respected', entry)
        ], ifEntered(b, entry, end, px, sl, hit, 'Sell')),
        explain: 'M1 ดูครบทุกอย่าง แต่ H1 เป็นสามเหลี่ยม bias ไม่ชัด ราคาแกว่งกลับขึ้นไปโดน SL ไม้แบบนี้ไม่เทรด',
        rule: 1, verdict: 'ไม่เข้า'
      };
    }
  });

  // D07 — N2: H1 down, a clean sweep low + MSS up on M1, Buy would go against the written bias
  add({
    id: 'D07', title: 'สวน bias: setup Buy สวยๆ ตอน H1 ขาลง',
    build: function () {
      var b = TJR.build({ price: 26010, time: '09:00', tf: 1, seed: 17, u: 4 });
      var LL = 25980, AL = 25930;
      b.flow(10, 26000, { min: LL + 6, max: 26040 });
      b.range(16, 25990, 26016);
      b.flow(3, 25994, { min: LL + 4 });
      var swingHigh = b.high(26001);
      b.flow(2, 25984, { min: LL + 2 });
      var sweep = b.sweepDown(LL, 6);
      b.flow(1, 25986, { min: LL - 2 });
      var imp = b.impulse(4, 26018);
      var stop = b.last();
      var gap = b.fvgs(imp - 1, b.last(), 'bull')[0];
      b.flow(2, 26012, { min: gap.high + 1 });
      var px = mid(gap);
      var entry = b.candle(null, b.close() + 2, px - 1, px + 3);
      var sl = rt(b.get(sweep).l - 3);
      b.flow(3, px + 8, { min: px + 1 });
      b.flow(10, 25950);
      var hit = touch(b, entry + 1, sl, 'down');
      var tp = b.sweepDown(AL, 4);
      b.flow(5, 25942, { max: 25962, min: AL - 4 });
      var end = b.last(), mss = closePast(b, swingHigh + 2, b.get(swingHigh).h, 'up');
      return {
        context: 'H1 ขาลงชัด · bias ที่เขียนไว้ = Sell · ตอนนี้ 09:3x ET',
        data: b.data(), stop: stop,
        overlays: [
          { type: 'band', from: 30, to: end, label: 'NY 09:30' },
          { type: 'level', price: LL, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London Low' },
          { type: 'level', price: AL, from: 0, to: tp, kind: 'liq', state: 'swept', label: 'Asia Low' }
        ],
        questions: [
          { q: 'บน M1 นี่คือ setup ฝั่งไหน?', options: [
            opt('ฝั่ง Buy: กวาด London Low แล้ว MSS ขึ้น', true, 'อ่านกราฟถูก: sweep low + MSS ขึ้น = หน้าตา setup Buy'),
            opt('ฝั่ง Sell', false, 'กวาด low แล้วเบรกขึ้น หน้าตาเป็นฝั่ง Buy'),
            opt('ยังไม่มี setup', false, 'มี sweep และ MSS ขึ้นแล้ว ทรงครบ')
          ] },
          { q: 'กด Buy ไหม?', options: [
            opt('ไม่ กด Buy = สวน bias Sell ที่เขียนไว้', true, 'กฎ 2: ห้ามกดสวนฝั่งที่เขียนไว้'),
            opt('Buy เพราะ setup ครบ', false, 'setup ครบแต่สวน H1 ขาลง ไม้แพ้ 4/16, 4/23 พลาดแบบนี้'),
            opt('เปลี่ยน bias เป็น Buy แล้วกด', false, 'bias มาจาก TF ใหญ่ ไม่เปลี่ยนเพราะ M1 ขาเดียว')
          ] },
          { q: 'แล้วทำอะไรต่อ?', options: [
            opt('รอ setup ฝั่ง Sell (กวาด high → MSS ลง) ก่อน 10:30 ถ้าไม่มีก็จบวัน', true, 'เทรดฝั่งเดียวกับ bias เท่านั้น ไม่มี setup ก็ไม่เทรด'),
            opt('Buy ครึ่งล็อตพอ', false, 'สวน bias (กฎ 2) และขนาดต้องเท่ากันทุกไม้ (กฎ 5)'),
            opt('Sell ตอนนี้เลย', false, 'ตอนนี้ยังไม่มี sweep high + MSS ลง ไม่มีอะไรให้เข้า')
          ] }
        ],
        reveal: sweepMark(b, sweep, 'down').concat([
          { type: 'bos', price: b.get(swingHigh).h, from: swingHigh, at: mss, dir: 'up', text: 'MSS' },
          fvg(gap, 'disrespected', closePast(b, entry + 1, gap.low, 'down'))
        ], ifEntered(b, entry, end, px, sl, hit, 'Buy')),
        explain: 'M1 เป็น setup Buy สวย แต่ H1 ขาลงชัด ราคาขึ้นนิดเดียวแล้วลงต่อ ทะลุ SL ไปถึง Asia Low เทรดแค่ฝั่งที่เขียนไว้',
        rule: 2, verdict: 'ไม่เข้า'
      };
    }
  });

  // D08 — N3: a minor high breaks with no sweep first; the real setup comes later after London Low is swept
  add({
    id: 'D08', title: 'เบรก high รอง ไม่มี sweep',
    build: function () {
      var b = TJR.build({ price: 25990, time: '09:00', tf: 1, seed: 23, u: 4 });
      var LL = 25960, LH = 26034;
      b.flow(10, 25984, { min: LL + 12, max: 26008 });
      b.range(18, 25976, 25998);
      b.flow(3, 25986, { min: 25976, max: 25998 });
      var mh = b.high(25999);
      b.flow(2, 25990, { min: 25980 });
      b.impulse(3, 26010);
      var stop = b.last();
      var brk = closePast(b, mh + 2, b.get(mh).h, 'up');
      b.flow(4, 25998, { max: 26012 });
      b.flow(5, 25976, { min: LL + 6, max: 26004 });
      var swingHigh = b.high(25983);
      b.flow(2, 25966, { min: LL + 2 });
      var sweep = b.sweepDown(LL, 6);
      b.flow(1, 25968, { min: LL - 2 });
      var imp = b.impulse(4, 26004);
      var gap = b.fvgs(imp - 1, imp + 4, 'bull')[0];
      b.flow(2, 25996, { min: gap.high + 1 });
      var px = mid(gap);
      var entry = b.candle(null, b.close() + 2, px - 1, px + 3);
      var sl = rt(b.get(sweep).l - 3);
      b.flow(8, 26026, { min: px + 2 });
      var tp = b.sweepUp(LH, 4);
      b.flow(4, 26026, { min: 26010, max: LH + 4 });
      var end = b.last(), mss = closePast(b, swingHigh + 2, b.get(swingHigh).h, 'up');
      return {
        context: 'H1 ขาขึ้น · bias = Buy · ตอนนี้ 09:3x ET',
        data: b.data(), stop: stop,
        overlays: [
          { type: 'band', from: 30, to: end, label: 'NY 09:30' },
          { type: 'level', price: LL, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London Low' },
          { type: 'level', price: LH, from: 0, to: tp, kind: 'liq', state: 'swept', label: 'London High' }
        ],
        questions: [
          { q: 'ราคาเบรก high ย่อยขึ้นไปแล้ว นับเป็น MSS ไหม?', options: [
            opt('ไม่นับ ยังไม่มี sweep ก่อนเบรก', true, 'เบรกที่นับ = sweep ก่อน แล้วค่อยเบรก เบรก high รองเฉยๆ ไม่พอ'),
            opt('นับ เบรกขึ้นตาม bias แล้ว', false, 'ไม่มีการกวาด low ก่อน = แค่เบรก high รอง ไม่นับ'),
            opt('นับ ถ้าแท่งเบรกตัวใหญ่', false, 'ขนาดแท่งไม่เกี่ยว ต้องมี sweep ก่อน')
          ] },
          { q: 'ทำยังไงต่อ?', options: [
            opt('ยังไม่เข้า รอให้ราคาไปกวาด liquidity (London Low) แล้ว MSS ขึ้นก่อน', true, 'กฎ 3: ไม่มี sweep ไม่เข้า liquidity ที่ยังค้างคือ London Low'),
            opt('Buy เลยตาม bias', false, 'ทิศถูกแต่ยังไม่มี sweep (กฎ 3)'),
            opt('Sell เพราะเป็นเบรกหลอก', false, 'สวน bias Buy (กฎ 2)')
          ] }
        ],
        reveal: [
          { type: 'bos', price: b.get(mh).h, from: mh, at: brk, dir: 'up', text: 'H รอง' },
          { type: 'label', bar: brk, price: b.hi(brk, stop), text: 'ไม่มี sweep', pos: 'above', color: '#f2495c' }
        ].concat(sweepMark(b, sweep, 'down'), [
          { type: 'bos', price: b.get(swingHigh).h, from: swingHigh, at: mss, dir: 'up', text: 'MSS' },
          fvg(gap, 'respected', entry)
        ], tradeLevels(entry, end, px, sl, [{ price: LH, label: 'TP' }])),
        explain: 'จุดที่หยุดเป็นแค่การเบรก high รอง ไม่มี sweep ก่อน ไม่นับ ราคาลงไปกวาด London Low ก่อน แล้ว MSS ขึ้น ตรงนั้นถึงเป็นไม้ Buy จริง',
        rule: 3, chips: [CHIP.minor], verdict: 'ไม่เข้า'
      };
    }
  });

  // D09 — N4: a complete setup at 10:4x ET, after the 10:30 cut-off
  add({
    id: 'D09', title: 'setup ครบ แต่เลย 10:30 ET',
    build: function () {
      var b = TJR.build({ price: 26020, time: '10:00', tf: 1, seed: 41, u: 4 });
      var NYH = 26050;
      b.flow(12, 26030, { max: 26044, min: 25994 });
      b.range(20, 26018, 26040);
      b.flow(6, 26034, { max: 26046 });
      var swingLow = b.low(26028);
      b.flow(2, 26044, { max: NYH - 2 });
      var sweep = b.sweepUp(NYH, 6);
      b.flow(1, 26046, { max: NYH + 1 });
      var imp = b.impulse(4, 26008);
      var stop = b.last();
      var gap = b.fvgs(imp - 1, b.last(), 'bear')[0];
      b.flow(2, 26012, { max: gap.low - 1 });
      var px = mid(gap);
      var entry = b.candle(null, px + 1, b.close() - 2, px - 3);
      var sl = rt(b.get(sweep).h + 3);
      b.flow(6, 26010, { max: px + 1 });
      b.flow(8, sl + 5);
      var hit = touch(b, entry + 1, sl, 'up');
      b.range(10, 26040, sl + 8);
      var end = b.last(), mss = closePast(b, swingLow + 2, b.get(swingLow).l, 'down');
      return {
        context: 'H1 ขาลง · bias = Sell · ดูเวลาบนแกนล่าง (ET)',
        data: b.data(), stop: stop,
        overlays: [
          { type: 'level', price: NYH, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'NY High' }
        ],
        questions: [
          { q: 'หน้าตา setup นี้เป็นยังไง?', options: [
            opt('ครบ: กวาด NY High → MSS ลง → มี FVG', true, 'ทรงครบจริง ตรงกับ bias Sell ด้วย'),
            opt('ไม่มี sweep', false, 'ไส้ขึ้นไปกวาด NY High แล้วปิดกลับ = sweep'),
            opt('เป็นฝั่ง Buy', false, 'กวาด high แล้วหลุดลง = ฝั่ง Sell')
          ] },
          { q: 'ตอนนี้ 10:4x ET เข้าไหม?', options: [
            opt('ไม่เข้า เลย 10:30 ET ปิดชาร์ต', true, 'กฎ 4: เกิน 10:30 ET ปิดชาร์ต สวยแค่ไหนก็ไม่เข้า'),
            opt('เข้า Sell เพราะตรง bias', false, 'เวลาเกินแล้ว ไม้หลัง 10:30 ของผมแพ้บ่อย (5/18 เข้า 10:53 กับ 11:43 แพ้ทั้งคู่)'),
            opt('เข้าได้ถ้ายังไม่ถึง 11:00', false, 'เส้นตายคือ 10:30 ET ไม่ใช่ 11:00')
          ] }
        ],
        reveal: [{ type: 'band', from: 30, to: end, label: 'เลย 10:30 ET' }].concat(sweepMark(b, sweep, 'up'), [
          { type: 'bos', price: b.get(swingLow).l, from: swingLow, at: mss, dir: 'down', text: 'MSS' },
          fvg(gap, 'respected', entry)
        ], ifEntered(b, entry, end, px, sl, hit, 'Sell')),
        explain: 'setup ครบแต่เกิดหลัง 10:30 ET = ปิดชาร์ต ไม้นี้ราคาลากกลับไปโดน SL ต่อให้ชนะก็ไม่นับ กฎคือเวลา',
        rule: 4, chips: [CHIP.cut], verdict: 'ไม่เข้า'
      };
    }
  });

  // D10 — N5: bias down but price sits in discount (below 0.5 of the leg); a Sell at the bottom bounces into the stop
  add({
    id: 'D10', title: 'ผิดฝั่ง: 2 โซนซ้อน Sell ใน discount',
    build: function () {
      var b = TJR.build({ price: 26080, time: '09:00', tf: 1, seed: 51, u: 4 });
      var H = 26100, L = 25984;
      b.flow(4, 26094, { max: H - 2 });
      var hi = b.high(H);
      b.flow(16, 25990, { max: 26090, min: L + 2 });
      var lo = b.low(L);
      b.flow(5, 25998, { min: L + 4, max: 26006 });
      b.flow(2, 25996, { min: L + 4, max: 26006 });
      var swingLow = b.low(25993);
      var minorH = b.hi(lo + 2, b.last());
      b.flow(2, minorH - 2, { max: minorH - 1 });
      var sweep = b.sweepUp(minorH, 5);
      b.flow(1, 26000, { max: minorH + 1 });
      var imp = b.impulse(3, 25982);
      var stop = b.last();
      var gaps = b.fvgs(imp - 1, b.last(), 'bear');
      var gap = gaps[0];
      b.flow(2, gap.low - 3, { max: gap.low - 1 });
      var EQ = rt((H + L) / 2);
      // the leg's own bear FVG above EQ: zone 1, in premium
      var upper = b.fvgs(hi, lo, 'bear').filter(function (g) { return g.low > EQ; })
        .sort(function (x, y) { return x.low - y.low; })[0];
      var px = mid(gap);
      var entry = b.candle(null, px + 1, b.close() - 2, px - 3);
      var sl = rt(b.get(sweep).h + 3);
      b.flow(3, 25980, { max: px + 1 });
      b.flow(10, 26034);
      var hit = touch(b, entry + 1, sl, 'up');
      b.flow(6, 26052, { min: 26026 });
      b.range(8, 26038, 26058);
      var end = b.last(), mss = closePast(b, swingLow + 2, b.get(swingLow).l, 'down');
      return {
        context: 'H1 ขาลง · bias = Sell · ขาลงล่าสุด: high ' + TJR.util.fmtPrice(H) + ' ถึง low ' + TJR.util.fmtPrice(L) + ' · มีโซน Sell 2 ที่: FVG บน กับ FVG ล่าง',
        data: b.data(), stop: stop,
        overlays: [
          { type: 'band', from: 30, to: end, label: 'NY 09:30' },
          { type: 'level', price: minorH, from: lo + 2, to: sweep, kind: 'liq', state: 'swept', label: 'high ย่อย' },
          fvg(upper, 'open', null, 'FVG บน'),
          fvg(gap, 'disrespected', closePast(b, entry + 1, gap.high, 'up'), 'FVG ล่าง')
        ],
        questions: [
          { q: 'ราคาตอนนี้อยู่ส่วนไหนของขาลง?', options: [
            opt('discount: ต่ำกว่า 0.5 ของขา', true, 'EQ = กลางขา ≈ ' + TJR.util.fmtPrice(rt((H + L) / 2)) + ' ราคาอยู่ใต้ 0.5 = discount'),
            opt('premium: สูงกว่า 0.5', false, 'กลางขาอยู่ราว ' + TJR.util.fmtPrice(rt((H + L) / 2)) + ' ราคาตอนนี้ต่ำกว่านั้นมาก'),
            opt('ตรง 0.5 พอดี', false, 'ราคาอยู่ใกล้ก้นขา ห่างจาก 0.5 เยอะ')
          ] },
          { q: 'มี FVG 2 ที่ ควร Sell ที่ไหน?', options: [
            opt('FVG บน: รอราคาขึ้นไปใน premium ก่อน', true, 'ขั้น 2: มีหลายโซน ให้กาง fib Sell เฉพาะโซนที่อยู่เหนือ 0.5'),
            opt('FVG ล่างตรงนี้ เพราะเพิ่งกวาด + MSS', false, 'ทิศถูก แต่ FVG ล่างอยู่ใต้ 0.5 (discount) Sell ที่ก้นขามักเด้งกลับโดน SL'),
            opt('Buy ที่ FVG ล่าง เพราะอยู่ discount', false, 'สวน bias Sell (กฎ 2)')
          ] }
        ],
        reveal: [{ type: 'eq', from: hi, to: lo, low: L, high: H, dir: 'down' }].concat(sweepMark(b, sweep, 'up'), [
          { type: 'bos', price: b.get(swingLow).l, from: swingLow, at: mss, dir: 'down', text: 'MSS' }
        ], ifEntered(b, entry, end, px, sl, hit, 'Sell')),
        explain: 'มี FVG 2 ที่ซ้อนกันในขาลง เลยต้องกาง fib FVG ล่างอยู่ใต้ 0.5 (discount) Sell ตรงนั้นแล้วราคาเด้งกลับขึ้นไปโดน SL และแตะ FVG บนใน premium ถ้ามี FVG ที่เดียวไม่ต้องกาง fib',
        rule: 0, topic: 'ขั้น 2 premium / discount', chips: [CHIP.eq], mine: true, verdict: 'ไม่เข้า'
      };
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
