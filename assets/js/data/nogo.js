/* Scenarios, group "nogo" (ไม่ควรเข้า). Content: docs/system.md section "nogo". Same pattern as G1 (go.js):
   script the candles with TJR.build, keep the bars the moves return, build overlays and steps from those
   bars. Each story: the tempting setup first, then the step (tone 'bad') that names the broken rule, then
   what price did next. */
(function (global) {
  'use strict';
  var TJR = global.TJR;
  var CHIP = TJR.CHIP;
  var YT = 'https://youtu.be/';
  var MINOR = { label: '▶ #? 03:20', href: YT + '4sRDnVmLcMk?t=200' };
  var rt = function (p) { return TJR.util.roundTick(p, 0.25); };

  // 'HH:MM' ET of bar i (the builder's times are EST, UTC-5)
  function hm(b, i) {
    var d = new Date((b.get(i).t - 5 * 3600) * 1000);
    return ('0' + d.getUTCHours()).slice(-2) + ':' + ('0' + d.getUTCMinutes()).slice(-2);
  }
  // first bar in [from, last] whose candle passes test
  function first(b, from, test) {
    for (var i = from; i <= b.last(); i++) if (test(b.get(i))) return i;
    throw new Error('nogo: no bar found after ' + from);
  }
  // n flow candles to `to`, three at a time, kept between two sloping lines lo(i) / hi(i) (either may be null)
  function guided(b, n, to, lo, hi, o) {
    var from = b.close(), done = 0, start = b.last() + 1;
    while (done < n) {
      var k = Math.min(3, n - done), a = b.last() + 1, z = b.last() + k, opt = {};
      for (var key in o || {}) opt[key] = o[key];
      if (lo) opt.min = rt(Math.max(lo(a), lo(z)));
      if (hi) opt.max = rt(Math.min(hi(a), hi(z)));
      b.flow(k, rt(from + (to - from) * (done + k) / n), opt);
      done += k;
    }
    return start;
  }
  // swing high / low whose extreme sits exactly on a line f(i) at the bar it lands on
  function onLineHigh(b, f) { return b.high(rt(f(b.last() + 1))); }
  function onLineLow(b, f) { return b.low(rt(f(b.last() + 1))); }
  // Buy entry candle: comes down into the bull FVG and closes back up. Sell: mirror.
  function buyTap(b, px) { return b.candle(null, b.close() + 1, px - 1, px + 4); }
  function sellTap(b, px) { return b.candle(null, px + 1, b.close() - 1, px - 4); }

  // ---------------------------------------------------------------- N1
  TJR.lib.add({
    id: 'N1', group: 'nogo', side: 'buy', mine: true,
    title: 'bias ไม่ชัด: H1 เป็นสามเหลี่ยม',
    short: 'H1 high ต่ำลง low สูงขึ้น บีบเข้าหากัน ไม่มีเทรนด์ ราคาเด้งจากเส้นล่างดูน่า Buy แต่ bias ไม่ชัด = ไม่เทรด',
    rules: [1],
    chips: [],
    trades: [
      { img: 'bt-2026-05-18-buy-x2-1.png', cap: '5/18 H1: เส้นบนลง เส้นล่างขึ้น = สามเหลี่ยม แต่ผมมองเป็นขาขึ้น' },
      { img: 'bt-2026-05-18-buy-x2-1111.png', cap: '5/18 M1: กด Buy 2 ไม้ (10:53, 11:43) แพ้ทั้งคู่ −2R' },
      { img: 'bt-2026-05-18-buy-x2-11111.png', cap: '5/18: ราคาหลุดเส้นล่างลงไป' }
    ],
    build: function () {
      var b = TJR.build({ price: 26180, time: '18:00', date: '2026-12-13', tf: 60, seed: 5, u: 26 });
      var up = function (i) { return 26430 - 6.5 * (i - 4); };     // falling upper line (lower highs)
      var dn = function (i) { return 25870 + 5 * (i - 10); };      // rising lower line (higher lows)
      var inside = function (i) { return dn(i) + 12; }, under = function (i) { return up(i) - 12; };

      guided(b, 3, 26330, inside, under);
      var h1 = onLineHigh(b, up);
      guided(b, 4, 25960, inside, under);
      var l1 = onLineLow(b, dn);
      guided(b, 5, 26260, inside, under);
      var h2 = onLineHigh(b, up);
      guided(b, 5, 26010, inside, under);
      var l2 = onLineLow(b, dn);
      guided(b, 5, 26200, inside, under);
      var h3 = onLineHigh(b, up);
      guided(b, 6, 26050, inside, under);
      var l3 = onLineLow(b, dn);                                  // 12/15 08:00: taps the lower line
      var buy1 = b.last() + 1;                                     // 10:00 bar: bounce, Buy 1 (10:53)
      b.candle(null, b.close() + 72, b.close() - 8, b.close() + 58);
      var e1 = rt(b.close() - 16);
      var buy2 = b.candle(null, b.close() + 10, b.close() - 44, b.close() - 32);   // 11:00 bar: Buy 2 (11:43)
      var e2 = rt(b.close() + 6);
      var sl = rt(b.get(l3).l - 18);
      var tp = rt(b.get(h3).h);
      guided(b, 2, rt(dn(b.last() + 2) + 4), null, function (i) { return e1 + 10; });
      b.impulse(2, rt(sl - 60));
      var hit = first(b, buy2 + 1, function (c) { return c.l <= sl; });
      b.flow(3, rt(sl - 30), { max: sl - 6, noise: 1 });
      b.flow(5, rt(sl - 130), { max: sl - 10, noise: 1 });
      var end = b.last();
      var lineEnd = end;

      var overlays = [
        { type: 'trend', a: { bar: h1, price: up(h1) }, b: { bar: lineEnd, price: up(lineEnd) }, appearAt: h2 + 1 },
        { type: 'trend', a: { bar: l1, price: dn(l1) }, b: { bar: lineEnd, price: dn(lineEnd) }, appearAt: l2 + 1 },
        { type: 'label', bar: h2, price: b.get(h2).h, text: 'LH' },
        { type: 'label', bar: h3, price: b.get(h3).h, text: 'LH' },
        { type: 'label', bar: l2, price: b.get(l2).l, text: 'HL', pos: 'below' },
        { type: 'label', bar: l3, price: b.get(l3).l, text: 'HL', pos: 'below' },
        { type: 'level', price: e1, from: buy1, to: hit, kind: 'entry', label: 'Buy 1', appearAt: buy1 },
        { type: 'level', price: e2, from: buy2, to: hit, kind: 'entry', label: 'Buy 2', appearAt: buy2 },
        { type: 'level', price: tp, from: buy1, to: hit, kind: 'tp', label: 'TP', appearAt: buy1 },
        { type: 'level', price: sl, from: buy1, to: end, kind: 'sl', label: 'SL', appearAt: buy1 },
        { type: 'marker', bar: hit, price: sl, shape: 'x', appearAt: hit }
      ];
      var steps = [
        { at: l2 + 1, title: 'H1: high ต่ำลง low สูงขึ้น',
          text: 'high ตัวที่ 2 ต่ำกว่าตัวแรก (LH) low ตัวที่ 2 สูงกว่าตัวแรก (HL) ลากเส้นบนได้ขาลง เส้นล่างได้ขาขึ้น' },
        { at: buy1, title: 'วันใหม่: ราคาเด้งจากเส้นล่าง', tone: 'warn',
          text: 'ราคาลงมาแตะเส้นล่างแล้วดีดขึ้นแรง ถ้ามองแค่เส้นล่างจะเห็นเป็นขาขึ้น อยากกด Buy (5/18 ผมมองเป็นขึ้นแบบนี้)' },
        { at: buy2, title: 'ไม่เทรด: H1 เป็นสามเหลี่ยม', tone: 'bad',
          text: 'เส้นบนลง เส้นล่างขึ้น บอกคนละทาง บีบเข้าหากัน = bias ไม่ชัด ผิดกฎ 1 ไม้จริงยังกด Buy ซ้ำไม้ที่ 2 แถมเลย 10:30 (กฎ 4) ด้วย' },
        { at: hit, title: 'หลุดเส้นล่าง โดน SL ทั้ง 2 ไม้', tone: 'bad',
          text: 'สามเหลี่ยมเลือกทางลง ราคาทะลุเส้นล่างลงไปชน SL ไม้จริง 5/18 จบ −2R' },
        { at: end, title: 'ราคาไปต่อฝั่งลง', tone: 'bad',
          text: 'ไม่มีใครรู้ว่าสามเหลี่ยมจะออกทางไหน ไม่ชัดก็ไม่ต้องเดา รอวันที่ bias ชัดค่อยเทรด' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: false, text: 'ไม่เข้า: H1 เป็นสามเหลี่ยม bias ไม่ชัด → ไม่เทรด (กฎ 1)' } };
    }
  });

  // ---------------------------------------------------------------- N2
  TJR.lib.add({
    id: 'N2', group: 'nogo', side: 'buy',
    title: 'สวน bias: M1 สวยแต่ H1 ขาลง',
    short: 'H1 ขาลงชัด แต่ตอนเปิด M1 กวาด low แล้ว MSS ขึ้นสวยมาก กด Buy ไป ราคาขึ้นนิดเดียวแล้วลงต่อ',
    rules: [2],
    chips: [CHIP.wait],
    trades: [
      { img: 'bt-2026-04-16-sell-4.png', cap: '4/16 H1: ผมเขียนเองว่ามองเทรนผิด' },
      { img: 'bt-2026-04-16-sell-44.png', cap: '4/16 M5: sweep สวย แต่กด Sell สวนขาขึ้น แพ้' },
      { img: 'bt-2026-04-23-sell-6.png', cap: '4/23 H1: ลืมดูเทรน H1 (ขาขึ้น)' },
      { img: 'bt-2026-04-23-sell-66.png', cap: '4/23 M5: Sell สวน bias ราคาวิ่งขึ้นต่อ แพ้' }
    ],
    build: function () {
      var b = TJR.build({ price: 26092, time: '09:00', tf: 1, seed: 21, u: 4 });
      var LL = 26030;

      b.flow(12, 26072, { min: LL + 14 });
      b.range(16, 26060, 26080);
      var pre = b.last();
      b.flow(3, 26064, { min: LL + 14, max: 26080 });
      var swingHi = b.high(26070);                         // the last lower high before the sweep
      b.flow(3, LL + 6, { max: 26064, min: LL + 2 });
      var sweep = b.sweepDown(LL, 7);                      // takes London Low, closes back over it
      b.flow(1, LL + 6, { min: LL - 2 });
      var imp = b.impulse(4, 26090);                       // breaks the lower high = MSS up, leaves a bull FVG
      var mss = first(b, imp, function (c) { return c.c > b.get(swingHi).h; });
      var gap = b.fvgs(imp - 1, b.last(), 'bull')[0];
      b.flow(3, rt(gap.high + 3), { min: gap.high + 1 });
      var entryPx = rt((gap.low + gap.high) / 2);
      var entry = buyTap(b, entryPx);
      var sl = rt(b.get(sweep).l - 3);
      var tp = rt(b.hi(0, pre));
      b.flow(5, rt(entryPx + 14), { min: entryPx + 2, max: tp - 6 });
      var top = b.last();
      b.flow(8, LL + 8, { max: entryPx + 12 });
      b.impulse(3, rt(sl - 16));
      var hit = first(b, entry + 1, function (c) { return c.l <= sl; });
      b.flow(10, rt(sl - 40), { max: sl - 4 });
      var end = b.last();

      var overlays = [
        { type: 'band', from: 30, to: end, label: 'NY 09:30' },
        { type: 'label', bar: 14, price: b.hi(0, 20) + 4, text: 'H1 ขาลง → Sell เท่านั้น' },
        { type: 'level', price: LL, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London Low' },
        { type: 'marker', bar: sweep, price: b.get(sweep).l, shape: 'up', appearAt: sweep },
        { type: 'label', bar: sweep, price: b.get(sweep).l - 6, text: 'sweep', pos: 'below', appearAt: sweep },
        { type: 'bos', price: b.get(swingHi).h, from: swingHi, at: mss, dir: 'up', text: 'MSS' },
        { type: 'fvg', from: gap.from, to: gap.to, low: gap.low, high: gap.high, dir: 'bull', state: 'respected', stateAt: entry, label: 'FVG' },
        { type: 'level', price: entryPx, from: entry, to: end, kind: 'entry', label: 'Buy', appearAt: entry },
        { type: 'level', price: tp, from: entry, to: end, kind: 'tp', label: 'TP', appearAt: entry },
        { type: 'level', price: sl, from: entry, to: end, kind: 'sl', label: 'SL', appearAt: entry },
        { type: 'marker', bar: hit, price: sl, shape: 'x', appearAt: hit }
      ];
      var steps = [
        { at: pre, title: 'ก่อนเปิด: H1 ขาลงชัด',
          text: 'H1 ทำ high ต่ำลง low ต่ำลง bias = Sell เขียนไว้แล้ว วันนี้ฝั่งเดียวคือ Sell' },
        { at: sweep, title: 'ตอนเปิด: กวาด London Low', tone: 'warn',
          text: 'แท่งทะลุ London Low แล้วปิดกลับขึ้นมา = sweep ฝั่งล่าง' },
        { at: mss + 1, title: 'MSS ขึ้น สวยมาก', tone: 'warn',
          text: 'หลัง sweep ราคาเบรก high ย่อยขึ้นไปแรงๆ ทิ้ง FVG ขาขึ้น ดูแค่ M1 นี่คือ setup ตำราเลย' },
        { at: entry, title: 'ไม่เข้า: Buy = สวน bias', tone: 'bad',
          text: 'H1 ขาลง bias เขียนไว้ว่า Sell กด Buy ตรงนี้คือกดสวนฝั่งที่เขียนไว้ ผิดกฎ 2 M1 สวยแค่ไหนก็ไม่นับ' },
        { at: top, title: 'ขึ้นไปนิดเดียว', tone: 'bad',
          text: 'ราคาขึ้นไปไม่ถึง TP แรงขึ้นหมดเร็ว เพราะ H1 ยังกดลงอยู่' },
        { at: end, title: 'ลงต่อ โดน SL', tone: 'bad',
          text: 'ราคาหลุด low ที่กวาดไว้ลงไปตาม H1 ชน SL ไม้ Buy นี้แพ้ (4/16, 4/23 ผมก็แพ้แบบนี้ แค่ฝั่งกลับกัน)' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: false, text: 'ไม่เข้า: สวน bias H1 → ห้าม (กฎ 2)' } };
    }
  });

  // ---------------------------------------------------------------- N3
  TJR.lib.add({
    id: 'N3', group: 'nogo', side: 'buy',
    title: 'เบรก high รอง แต่ไม่มี sweep',
    short: 'ราคาเบรก high รองขึ้นไปเฉยๆ ไม่ได้กวาด low อะไรก่อน ดูเหมือน MSS แต่ไม่นับ',
    rules: [3],
    chips: [MINOR, CHIP.wait],
    trades: [
      { img: 'bt-2026-05-18-buy-x2-111.png', cap: '5/18 M1: ผมเขียนเองว่าน่าจะแพ้เพราะ Break H รอง' },
      { img: 'bt-2026-04-27-buy-7.png', cap: '4/27 M1: เบรคแต่ H รอง ไม่มี sweep ก่อน' }
    ],
    build: function () {
      var b = TJR.build({ price: 26084, time: '09:00', tf: 1, seed: 31, u: 4 });
      var LL = 26024;

      b.flow(12, 26068, { min: LL + 16 });
      b.range(16, 26058, 26076);
      var pre = b.last();
      b.flow(3, 26066, { min: LL + 18, max: 26076 });
      var minorHi = b.high(26072);                          // the minor high
      b.flow(3, 26050, { max: 26068, min: LL + 18 });
      var lowNs = b.low(26046);                             // a low that takes nothing: London Low untouched
      b.flow(2, 26062, { max: 26070, min: 26046 });
      var imp = b.impulse(3, 26090);                        // breaks the minor high
      var brk = first(b, imp, function (c) { return c.c > b.get(minorHi).h; });
      var gap = b.fvgs(imp - 1, b.last(), 'bull')[0];
      b.flow(3, rt(gap.high + 3), { min: gap.high + 1 });
      var entryPx = rt((gap.low + gap.high) / 2);
      var entry = buyTap(b, entryPx);
      var sl = rt(b.get(lowNs).l - 3);
      var tp = rt(entryPx + 2 * (entryPx - sl));
      b.flow(4, rt(entryPx + 8), { min: entryPx + 1 });
      b.flow(10, LL + 8, { max: entryPx + 10, min: LL + 4 });
      var sweep = b.sweepDown(LL, 7);                       // the real sweep comes now, through the SL
      var hit = first(b, entry + 1, function (c) { return c.l <= sl; });
      b.flow(1, LL + 6, { min: LL - 2 });
      b.impulse(4, 26070);
      b.flow(8, 26088, { min: 26062 });
      var end = b.last();

      var overlays = [
        { type: 'band', from: 30, to: end, label: 'NY 09:30' },
        { type: 'level', price: LL, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London Low' },
        { type: 'label', bar: minorHi, price: b.get(minorHi).h, text: 'H รอง', appearAt: minorHi + 1 },
        { type: 'bos', price: b.get(minorHi).h, from: minorHi, at: brk, dir: 'up', text: 'เบรก H รอง' },
        { type: 'label', bar: lowNs, price: b.get(lowNs).l, text: 'ไม่มี sweep', pos: 'below', appearAt: entry },
        { type: 'fvg', from: gap.from, to: gap.to, low: gap.low, high: gap.high, dir: 'bull', state: 'open', endAt: hit, label: 'FVG' },
        { type: 'level', price: entryPx, from: entry, to: hit, kind: 'entry', label: 'Buy', appearAt: entry },
        { type: 'level', price: tp, from: entry, to: hit, kind: 'tp', label: 'TP', appearAt: entry },
        { type: 'level', price: sl, from: entry, to: hit, kind: 'sl', label: 'SL', appearAt: entry },
        { type: 'marker', bar: sweep, price: b.get(sweep).l, shape: 'up', appearAt: sweep },
        { type: 'label', bar: sweep, price: b.get(sweep).l - 6, text: 'sweep จริง', pos: 'below', appearAt: sweep }
      ];
      var steps = [
        { at: pre, title: 'ก่อนเปิด: มาร์ค London Low',
          text: 'สมมติ bias = Buy มาร์ค London Low ข้างล่างไว้ ยังไม่มีใครกวาด ตรงนั้นคือ liquidity ที่รอโดนกิน' },
        { at: lowNs + 1, title: 'ราคาย่อลงมาทำ low',
          text: 'ราคาลงมาทำ low แล้วเด้ง แต่ low นี้ยังอยู่เหนือ London Low ไม่ได้กวาดอะไรเลย' },
        { at: brk, title: 'เบรก H รอง ขึ้นไป', tone: 'warn',
          text: 'ราคาวิ่งทะลุ high รองขึ้นไปแรงๆ ทิ้ง FVG ดูเหมือน MSS' },
        { at: entry, title: 'ไม่เข้า: ไม่มี sweep ก่อนเบรก', tone: 'bad',
          text: 'เบรกที่นับต้องมี sweep ก่อน แล้วค่อยเบรก เบรก high รองเฉยๆ ไม่พอ กด Buy ตรงนี้ผิดกฎ 3' },
        { at: sweep, title: 'ลงไปกวาด London Low จริง โดน SL', tone: 'bad',
          text: 'liquidity ข้างล่างยังค้างอยู่ ราคาเลยลงไปกินก่อน ไม้ Buy โดน SL ระหว่างทาง' },
        { at: end, title: 'กวาดเสร็จค่อยขึ้น', tone: 'warn',
          text: 'หลัง sweep ราคาถึงขึ้นจริง จังหวะที่ควรรอคือ sweep แล้วค่อย MSS' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: false, text: 'ไม่เข้า: เบรก high รองโดยไม่มี sweep ก่อน → ไม่นับ (กฎ 3)' } };
    }
  });

  // ---------------------------------------------------------------- N4
  TJR.lib.add({
    id: 'N4', group: 'nogo', side: 'sell',
    title: 'เลย 10:30 ET: setup สวยก็ปิดชาร์ต',
    short: 'ช่วงเปิดไม่มี setup พอ 10:45 ราคากวาด high แล้ว MSS ลงสวยมาก แต่เลย 10:30 แล้ว = ปิดชาร์ต',
    rules: [4],
    chips: [CHIP.cut],
    trades: [
      { img: 'bt-2026-05-18-buy-x2-1111.png', cap: '5/18: เข้า 10:53 กับ 11:43 เลย 10:30 ทั้งคู่ แพ้ทั้งคู่' },
      { img: 'bt-2026-05-18-buy-x2-111.png', cap: '5/18 M1: จุดเข้าไม้หลัง 10:30' }
    ],
    build: function () {
      var b = TJR.build({ price: 26104, time: '09:00', tf: 1, seed: 41, u: 4 });
      var LH = 26150, LL = 26040;

      b.flow(12, 26112, { max: LH - 14, min: LL + 30 });
      b.range(18, 26100, 26122);
      var pre = b.last();                                    // 09:29
      b.flow(14, 26092, { max: LH - 14, min: LL + 30 });
      b.range(22, 26086, 26114);
      b.flow(24, 26120, { max: LH - 12, min: LL + 30 });
      var cut = b.last() + 1;                                // 10:30
      b.flow(10, 26132, { max: LH - 8, min: LL + 30 });
      var swingLow = b.low(26128);
      b.flow(2, 26142, { max: LH - 3 });
      var sweep = b.sweepUp(LH, 7);                          // ≈10:45
      b.flow(1, 26144, { max: LH + 2 });
      var imp = b.impulse(4, 26104);
      var mss = first(b, imp, function (c) { return c.c < b.get(swingLow).l; });
      var gap = b.fvgs(imp - 1, b.last(), 'bear')[0];
      b.flow(3, rt(gap.low - 3), { max: gap.low - 1 });
      var entryPx = rt((gap.low + gap.high) / 2);
      var entry = sellTap(b, entryPx);
      var sl = rt(b.get(sweep).h + 3);
      var tp = rt(entryPx - 2 * (sl - entryPx));
      b.flow(6, rt(entryPx - 8), { max: entryPx + 2, min: entryPx - 14 });
      b.flow(9, rt(sl + 8), { min: entryPx - 12 });
      var hit = first(b, entry + 1, function (c) { return c.h >= sl; });
      b.flow(6, rt(sl + 4), { min: sl - 10 });
      var end = b.last();

      var overlays = [
        { type: 'band', from: 30, to: cut - 1, label: 'NY 09:30' },
        { type: 'band', from: cut, to: end, label: 'เลย 10:30' },
        { type: 'level', price: LH, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London High' },
        { type: 'marker', bar: sweep, price: b.get(sweep).h, shape: 'down', appearAt: sweep },
        { type: 'label', bar: sweep, price: b.get(sweep).h + 6, text: 'sweep ' + hm(b, sweep), appearAt: sweep },
        { type: 'bos', price: b.get(swingLow).l, from: swingLow, at: mss, dir: 'down', text: 'MSS' },
        { type: 'fvg', from: gap.from, to: gap.to, low: gap.low, high: gap.high, dir: 'bear', state: 'respected', stateAt: entry, label: 'FVG' },
        { type: 'level', price: entryPx, from: entry, to: end, kind: 'entry', label: 'Sell ' + hm(b, entry), appearAt: entry },
        { type: 'level', price: sl, from: entry, to: end, kind: 'sl', label: 'SL', appearAt: entry },
        { type: 'level', price: tp, from: entry, to: end, kind: 'tp', label: 'TP', appearAt: entry },
        { type: 'marker', bar: hit, price: sl, shape: 'x', appearAt: hit }
      ];
      var steps = [
        { at: pre, title: 'ก่อนเปิด: bias = Sell',
          text: 'H1 ขาลง รอราคาขึ้นไปกวาด London High ตอนเปิด แล้วค่อยหา Sell' },
        { at: cut, title: '10:30 แล้ว ยังไม่มี setup', tone: 'warn',
          text: 'ตลาดแกว่งไปมาทั้งชั่วโมง ยังไม่มีใครกวาด London High ถึง 10:30 = วันนี้จบ ปิดชาร์ต' },
        { at: sweep, title: hm(b, sweep) + ' กวาด London High', tone: 'warn',
          text: 'ราคาขึ้นไปกวาด London High แล้วปิดกลับลงมา สวยเหมือนตำรา แต่ดูเวลาก่อน' },
        { at: entry, title: 'ไม่เข้า: เลย 10:30 แล้ว', tone: 'bad',
          text: 'sweep + MSS + FVG ครบ แต่เข้า ' + hm(b, entry) + ' เลยเส้นตาย 10:30 ผิดกฎ 4 ปิดชาร์ตไปตั้งแต่ 10:30' },
        { at: end, title: 'ไม่ไปต่อ ขึ้นชน SL', tone: 'bad',
          text: 'หลัง 10:30 แรงหมด ราคาแกว่งแล้วขึ้นชน SL สถิติผมหลัง 10:30: 2W 1BE 3L ≈ +0.5R ไม่คุ้มเลย' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: false, text: 'ไม่เข้า: setup เกิดหลัง 10:30 ET → ปิดชาร์ต (กฎ 4)' } };
    }
  });

  // ---------------------------------------------------------------- N5
  TJR.lib.add({
    id: 'N5', group: 'nogo', side: 'sell', mine: true,
    title: 'ผิดฝั่ง: 2 โซนซ้อน เลือก Sell ใน discount',
    short: 'bias ลง ขาลงทิ้ง FVG ไว้ข้างบน (premium) แล้วก้นขามี FVG ใหม่ (discount) มี 2 โซนต้องกาง fib เลือก ไปกด Sell ที่ก้นขา ราคาเด้งกลับโดน SL',
    rules: [],
    chips: [CHIP.eq],
    trades: [],
    build: function () {
      var b = TJR.build({ price: 26122, time: '09:00', tf: 1, seed: 51, u: 4 });

      b.flow(12, 26128, { max: 26144, min: 26100 });
      b.range(16, 26116, 26138);
      var pre = b.last();
      b.flow(4, 26142, { max: 26146, min: 26112 });
      var legHi = b.high(26150);                            // start of the leg (0)
      b.impulse(5, 26070);
      b.flow(4, 26056, { min: 26052, max: 26080 });
      var legLo = b.low(26050);                             // end of the leg (1)
      var HI = b.get(legHi).h, LO = b.get(legLo).l, EQ = rt((HI + LO) / 2);
      // the leg's own bear FVG above EQ: the premium zone the right Sell waits for
      var upper = b.fvgs(legHi, legLo, 'bear').filter(function (g) { return g.low > EQ; })
        .sort(function (x, y) { return x.low - y.low; })[0];
      b.flow(2, 26064, { max: 26068, min: LO + 4 });
      var minorLow = b.low(26060);
      b.flow(2, 26070, { max: 26074, min: 26060 });
      var bounce = b.high(26076);
      var imp = b.impulse(3, 26048);                         // small MSS down at the bottom of the leg
      var mss = first(b, imp, function (c) { return c.c < b.get(minorLow).l; });
      var gap = b.fvgs(imp - 1, b.last(), 'bear')[0];
      b.flow(2, rt(gap.low - 3), { max: gap.low - 1, min: LO - 6 });
      var entryPx = rt((gap.low + gap.high) / 2);
      var entry = sellTap(b, entryPx);
      var sl = rt(b.get(bounce).h + 3);
      var tp = rt(entryPx - 2.5 * (sl - entryPx));
      b.flow(3, rt(LO - 2), { max: entryPx + 2 });
      var dip = b.sweepDown(LO - 2, 4);
      b.flow(1, LO + 4, { min: LO - 4 });
      b.impulse(5, 26112);                                  // rips back up into premium
      var hit = first(b, entry + 1, function (c) { return c.h >= sl; });
      b.flow(6, 26126, { min: 26104, max: HI - 6 });
      b.flow(10, 26080, { max: 26128 });
      var end = b.last();

      var overlays = [
        { type: 'band', from: 30, to: end, label: 'NY 09:30' },
        { type: 'eq', from: legHi, to: legLo, low: LO, high: HI, dir: 'down', appearAt: legLo + 1 },
        { type: 'fvg', from: upper.from, to: upper.to, low: upper.low, high: upper.high, dir: 'bear', state: 'open', label: 'FVG บน (premium)' },
        { type: 'bos', price: b.get(minorLow).l, from: minorLow, at: mss, dir: 'down', text: 'MSS' },
        { type: 'fvg', from: gap.from, to: gap.to, low: gap.low, high: gap.high, dir: 'bear', state: 'open', endAt: hit, label: 'FVG ล่าง' },
        { type: 'level', price: entryPx, from: entry, to: hit, kind: 'entry', label: 'Sell', appearAt: entry },
        { type: 'level', price: sl, from: entry, to: hit, kind: 'sl', label: 'SL', appearAt: entry },
        { type: 'level', price: tp, from: entry, to: hit, kind: 'tp', label: 'TP', appearAt: entry },
        { type: 'marker', bar: hit, price: sl, shape: 'x', appearAt: hit }
      ];
      var steps = [
        { at: pre, title: 'ก่อนเปิด: bias = Sell',
          text: 'H1 ขาลง วันนี้หา Sell อย่างเดียว' },
        { at: legLo + 1, title: 'ราคาร่วงลงมาทั้งขา',
          text: 'ตอนเปิดราคาลงแรงจาก high ถึง low ขานี้ทิ้ง FVG ไว้ช่วงบน (เหนือ 0.5 = premium) จดไว้เป็นโซน Sell ที่ 1' },
        { at: mss, title: 'ก้นขามี MSS ลงเล็กๆ', tone: 'warn',
          text: 'ราคาเด้งนิดเดียวแล้วหลุด low ย่อยลงมา ทิ้ง FVG ใหม่ที่ก้นขา ตอนนี้มีโซน Sell 2 ที่ = โซนซ้อน ต้องกาง fib เลือก' },
        { at: entry, title: 'ไม่เข้า: ราคาอยู่ใน discount', tone: 'bad',
          text: 'กาง fib แล้ว FVG ล่างอยู่ใต้ 0.5 = discount Sell ที่ก้นขาคือขายถูก ผิดขั้น 2 (มีหลายโซน Sell เฉพาะโซนใน premium) ถ้ามี FVG ที่เดียวจะไม่ต้องกาง fib' },
        { at: hit, title: 'เด้งกลับแรง โดน SL', tone: 'bad',
          text: 'ราคากวาด low ก้นขาแล้วพุ่งกลับขึ้นไป ทะลุ SL ไม้ Sell นี้แพ้' },
        { at: end, title: 'ขึ้นไปถึง premium ค่อยลง', tone: 'warn',
          text: 'ราคาขึ้นไปแตะ FVG บนใน premium ก่อนแล้วค่อยลงต่อ โซนที่ถูกคือ FVG บน ต้องรอราคาขึ้นไปหามัน' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: false, text: 'ไม่เข้า: มี 2 โซนซ้อน FVG ที่เลือกอยู่ใน discount → Sell ผิดฝั่ง (ขั้น 2) รอ FVG บนใน premium' } };
    }
  });

  // ---------------------------------------------------------------- N6
  TJR.lib.add({
    id: 'N6', group: 'nogo', side: 'buy',
    title: 'Buy เหนือเทรนไลน์พอดี',
    short: 'ราคาขึ้นตามเทรนไลน์ low เรียงตามเส้น กด Buy ตอนแตะเส้น ยังไม่ได้กวาด low ใต้เส้น โดนลากลงไปกวาดก่อน',
    rules: [3],
    chips: [CHIP.tl],
    trades: [
      { img: 'bt-2026-05-18-buy-x2-11.png', cap: '5/18: low เรียงตามเทรนไลน์ล่าง ราคาลงมาเคลียร์ London' },
      { img: 'bt-2026-05-18-buy-x2-11111.png', cap: '5/18: Buy ที่เส้น ราคาแทงหลุดเส้นลงไป' }
    ],
    build: function () {
      var b = TJR.build({ price: 26006, time: '09:00', tf: 1, seed: 61, u: 4 });
      var line = function (i) { return 26000 + 0.8 * i; };
      var above = function (i) { return line(i) + 2; };

      guided(b, 5, 26022, above, null);
      guided(b, 3, rt(line(9) + 4), above, null);
      var tA = onLineLow(b, line);
      guided(b, 6, 26040, above, null);
      guided(b, 4, rt(line(21) + 4), above, null);
      var tB = onLineLow(b, line);
      guided(b, 6, 26052, above, null);
      guided(b, 4, rt(line(33) + 4), above, null);
      var tC = onLineLow(b, line);
      guided(b, 5, 26062, above, null);
      var hiPre = b.hi(0, b.last());
      guided(b, 4, rt(line(45) + 4), above, function () { return hiPre - 4; });
      var tD = onLineLow(b, line);                          // 09:45: taps the line again
      var entry = tD + 1;                                    // low() adds the bounce candle: Buy on its close
      var entryPx = b.get(entry).c;
      var sl = rt(b.get(tD).l - 5);
      var tp = rt(hiPre);
      b.flow(3, rt(entryPx + 4), { min: entryPx - 1, max: entryPx + 8 });
      b.flow(4, rt(line(b.last() + 4) + 1), { max: entryPx + 6 });
      var sweep = b.sweepDown(b.get(tC).l, 4);               // under the line, through the lows that sat on it
      var hit = first(b, entry + 1, function (c) { return c.l <= sl; });
      b.flow(1, rt(b.get(tC).l + 6), { min: b.get(tC).l - 2 });
      b.impulse(4, rt(hiPre + 4));
      b.flow(8, rt(hiPre + 16), { min: hiPre - 6 });
      var end = b.last();

      var overlays = [
        { type: 'band', from: 30, to: end, label: 'NY 09:30' },
        { type: 'trend', a: { bar: tA, price: line(tA) }, b: { bar: end, price: line(end) }, appearAt: tB + 1 },
        { type: 'marker', bar: tA, price: b.get(tA).l, shape: 'dot' },
        { type: 'marker', bar: tB, price: b.get(tB).l, shape: 'dot' },
        { type: 'marker', bar: tC, price: b.get(tC).l, shape: 'dot' },
        { type: 'label', bar: tB, price: b.get(tB).l, text: 'liquidity ใต้เส้น', pos: 'below', appearAt: tC + 1 },
        { type: 'level', price: entryPx, from: entry, to: hit, kind: 'entry', label: 'Buy', appearAt: entry },
        { type: 'level', price: tp, from: entry, to: hit, kind: 'tp', label: 'TP', appearAt: entry },
        { type: 'level', price: sl, from: entry, to: hit, kind: 'sl', label: 'SL', appearAt: entry },
        { type: 'marker', bar: sweep, price: b.get(sweep).l, shape: 'up', appearAt: sweep },
        { type: 'label', bar: sweep, price: b.get(sweep).l - 6, text: 'sweep', pos: 'below', appearAt: sweep }
      ];
      var steps = [
        { at: tC + 1, title: 'ขาขึ้นตามเทรนไลน์',
          text: 'low แต่ละตัวแตะเส้นพอดี คนที่ Buy ตามเส้นวาง stop ไว้ใต้ low พวกนี้ = liquidity กองอยู่ใต้เส้น' },
        { at: tD, title: 'ราคาลงมาแตะเส้นอีกรอบ', tone: 'warn',
          text: 'แตะเส้นแล้วมีแท่งเด้ง ดูเหมือนจุด Buy ที่ดี ตามเทรนไลน์' },
        { at: entry, title: 'ไม่เข้า: Buy เหนือเส้นพอดี', tone: 'bad',
          text: 'ยังไม่มีใครกวาด low ใต้เส้น ไม่มี sweep ก่อน กด Buy ตรงนี้ผิดกฎ 3 เท่ากับยืนอยู่บน liquidity เอง' },
        { at: sweep, title: 'โดนลากลงไปกวาด โดน SL', tone: 'bad',
          text: 'ราคาแทงหลุดเส้นลงไปกิน low ที่เรียงอยู่ใต้เส้น SL ของไม้ Buy โดนไปด้วย' },
        { at: end, title: 'กวาดเสร็จค่อยขึ้นจริง', tone: 'warn',
          text: 'หลัง sweep ใต้เส้น ราคาถึงวิ่งขึ้น จุดที่ควรรอคือหลัง sweep แล้ว MSS ขึ้น (ดู G4)' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: false, text: 'ไม่เข้า: Buy เหนือเทรนไลน์พอดี ยังไม่มี sweep ใต้เส้น (กฎ 3)' } };
    }
  });

  // ---------------------------------------------------------------- N7
  TJR.lib.add({
    id: 'N7', group: 'nogo', side: 'sell',
    title: 'กลับฝั่งแก้มือ',
    short: 'ไม้ Buy ตาม bias แพ้ แล้วรีบกลับไปกด Sell ทันทีวันเดียวกัน = สวนฝั่งที่เขียนไว้',
    rules: [2],
    chips: [],
    trades: [
      { img: 'bt-2026-04-21-buy-5.png', cap: '4/21 H1: sweep ฝั่งล่าง bias = Buy' },
      { img: 'bt-2026-04-21-buy-55.png', cap: '4/21 M5: ไม้ Buy แพ้' },
      { img: 'bt-2026-04-21-sell-bb.png', cap: '4/21 M5: กลับมากด Sell วันเดียวกัน' },
      { img: 'bt-2026-04-21-sell-b.png', cap: '4/21 H1: ไม้ Sell จบแค่ BE' }
    ],
    build: function () {
      var b = TJR.build({ price: 26100, time: '09:00', tf: 1, seed: 71, u: 4 });
      var AL = 26050;

      b.flow(12, 26088, { min: AL + 14 });
      b.range(16, 26076, 26096);
      var pre = b.last();
      b.flow(3, 26080, { min: AL + 14, max: 26094 });
      var swingHi = b.high(26086);
      b.flow(3, AL + 6, { max: 26082, min: AL + 2 });
      var sweep = b.sweepDown(AL, 6);
      b.flow(1, AL + 6, { min: AL - 2 });
      var imp = b.impulse(4, 26100);
      var mss = first(b, imp, function (c) { return c.c > b.get(swingHi).h; });
      var gap = b.fvgs(imp - 1, b.last(), 'bull')[0];
      b.flow(3, rt(gap.high + 3), { min: gap.high + 1 });
      var e1 = rt((gap.low + gap.high) / 2);
      var buy = buyTap(b, e1);
      var sl1 = rt(b.get(sweep).l - 3);
      var tp1 = rt(e1 + 3 * (e1 - sl1));
      b.flow(3, rt(e1 + 5), { min: e1 });
      b.flow(6, AL + 6, { max: e1 + 6 });
      var drop = b.impulse(3, rt(sl1 - 14));                 // through the Buy's SL
      var hit = first(b, buy + 1, function (c) { return c.l <= sl1; });
      var sgap = b.fvgs(drop - 1, b.last(), 'bear')[0];
      b.flow(2, rt(sgap.low - 3), { max: sgap.low - 1 });
      var e2 = rt((sgap.low + sgap.high) / 2);
      var sell = sellTap(b, e2);                             // the revenge Sell
      var sl2 = rt(b.hi(buy, sell) + 3);
      b.flow(5, rt(e2 - 9), { max: e2 + 2, min: sl1 - 22 });
      b.flow(6, rt(e2 + 4), { max: sl2 - 6 });
      var be = first(b, sell + 2, function (c) { return c.h >= e2; });
      b.flow(10, rt(sl2 - 3), { max: sl2 - 2, min: e2 - 4 });
      var end = b.last();

      var overlays = [
        { type: 'band', from: 30, to: end, label: 'NY 09:30' },
        { type: 'label', bar: 12, price: b.hi(0, 18) + 4, text: 'H1 ขาขึ้น → bias = Buy' },
        { type: 'level', price: AL, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'Asia Low' },
        { type: 'marker', bar: sweep, price: b.get(sweep).l, shape: 'up', appearAt: sweep },
        { type: 'bos', price: b.get(swingHi).h, from: swingHi, at: mss, dir: 'up', text: 'MSS' },
        { type: 'fvg', from: gap.from, to: gap.to, low: gap.low, high: gap.high, dir: 'bull', state: 'open', endAt: hit, label: 'FVG' },
        { type: 'level', price: e1, from: buy, to: hit, kind: 'entry', label: 'Buy', appearAt: buy },
        { type: 'level', price: sl1, from: buy, to: hit, kind: 'sl', label: 'SL', appearAt: buy },
        { type: 'level', price: tp1, from: buy, to: hit, kind: 'tp', label: 'TP', appearAt: buy },
        { type: 'marker', bar: hit, price: sl1, shape: 'x', appearAt: hit },
        { type: 'level', price: e2, from: sell, to: end, kind: 'entry', label: 'Sell แก้มือ', appearAt: sell },
        { type: 'level', price: sl2, from: sell, to: end, kind: 'sl', label: 'SL', appearAt: sell },
        { type: 'label', bar: be, price: b.get(be).h, text: 'BE', appearAt: be }
      ];
      var steps = [
        { at: pre, title: 'ก่อนเปิด: เขียน bias = Buy',
          text: 'H1 ขาขึ้น เขียนไว้แล้ววันนี้ฝั่ง Buy อย่างเดียว' },
        { at: buy, title: 'Buy ตามแผน',
          text: 'กวาด Asia Low แล้ว MSS ขึ้น เข้า Buy ที่ FVG SL ใต้ low ที่กวาด ไม้นี้ถูกกฎ' },
        { at: hit, title: 'แพ้ไม้แรก −1R', tone: 'warn',
          text: 'ราคาไม่ไปต่อ หลุดลงมาชน SL แพ้ได้ เป็นเรื่องปกติ ขนาดเท่าเดิมทุกไม้ เสีย 1R จบ' },
        { at: sell, title: 'ไม่เข้า: กลับไป Sell แก้มือ', tone: 'bad',
          text: 'เห็นราคาลงแรงเลยกด Sell ทันที แต่ bias เขียนว่า Buy นี่คือกดสวนฝั่งที่เขียนไว้ ผิดกฎ 2 แค่อยากเอาคืน' },
        { at: be, title: 'ราคากลับขึ้นมาที่จุดเข้า', tone: 'bad',
          text: 'ราคาลงไปนิดเดียวแล้วเด้งกลับตาม bias Buy เดิม ไม้จริง 4/21 จบที่ BE เสี่ยงเพิ่มอีกไม้โดยไม่ได้อะไร' },
        { at: end, title: 'แพ้แล้วหยุด', tone: 'warn',
          text: 'ราคาไปทางฝั่ง Buy ตามที่เขียนไว้ แพ้ไม้แรกแล้วหยุดดีกว่ากลับฝั่ง' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: false, text: 'ไม่เข้า: แพ้แล้วกลับฝั่ง = สวน bias ที่เขียนไว้ (กฎ 2)' } };
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
