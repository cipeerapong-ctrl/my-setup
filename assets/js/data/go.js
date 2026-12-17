/* Scenarios, group "go" (ควรเข้า). Content: docs/system.md. G1 is the model the others follow:
   script the candles with TJR.build, mark key bars, then build overlays and steps from those bars. */
(function (global) {
  'use strict';
  var TJR = global.TJR;
  var YT = 'https://youtu.be/';
  var CHIP = {
    liq: { label: '▶ 46:30', href: YT + 'Vulini8xbB0?t=2790' },
    tl: { label: '▶ 42:00', href: YT + 'Vulini8xbB0?t=2520' },
    wait: { label: '▶ #5 03:20', href: YT + 'L4xz2o23aPQ?t=200' },
    cut: { label: '▶ #5 05:17', href: YT + 'L4xz2o23aPQ?t=317' },
    size: { label: '▶ #2 10:42', href: YT + 'hBnD6T1M4w8?t=642' },
    eq: { label: '▶ #1 29:58', href: YT + 'TEp3a-7GUds?t=1798' }
  };
  TJR.CHIP = TJR.CHIP || CHIP;

  // ---------------------------------------------------------------- G1
  TJR.lib.add({
    id: 'G1', group: 'go', side: 'sell',
    title: 'ไม้ตำรา: กวาด high ตอนเปิด → MSS → เข้า FVG',
    short: 'H1 ขาลง ตอนเปิด NY ราคาขึ้นไปกวาด London High แล้วหลุด low ย่อยลงมา เข้า Sell ที่ FVG',
    rules: [1, 3, 4, 5],
    chips: [CHIP.wait, CHIP.liq],
    trades: [
      { img: 'ft-2026-12-15-sell-h1.png', cap: '12/15 H1: SMT + MSS ลง (bias)' },
      { img: 'ft-2026-12-15-sell-entry.png', cap: '12/15 จุดเข้า 26,188 · SL 26,223' },
      { img: 'ft-2026-12-15-sell-tp2.png', cap: '12/15 TP2 ที่ Asian Low +6.7R' },
      { img: 'ft-2026-12-16-sell-ny-t1.png', cap: '12/16 ไม้ 1: เคลียร์ London → MSS → FVG +5.0R' }
    ],
    build: function () {
      var b = TJR.build({ price: 26112, time: '09:00', tf: 1, seed: 11, u: 4 });
      var LH = 26140, LL = 26040, AL = 25992;

      b.flow(10, 26124, { max: LH - 4, min: LL + 20 });
      b.range(16, 26104, 26134);
      var pre = b.last();                                   // 09:25, before the open
      b.flow(3, 26118, { max: LH - 4 });
      var swingLow = b.low(26111);                          // the last higher low before the sweep
      b.flow(2, 26134, { max: LH - 2 });
      var sweep = b.sweepUp(LH, 7);                         // takes London High and closes back under
      b.flow(1, 26130, { max: LH + 2 });
      var imp = b.impulse(4, 26086);                        // breaks the higher low = MSS, leaves the FVG
      var mss = imp + 1;
      var gaps = b.fvgs(imp - 1, b.last(), 'bear');
      var gap = gaps[0];
      b.flow(2, 26092, { max: gap.low - 1 });
      var entryPx = TJR.util.roundTick((gap.low + gap.high) / 2, 0.25);
      var entry = b.candle(null, entryPx + 1, b.close() - 2, entryPx - 3);   // taps the FVG and turns
      var sl = TJR.util.roundTick(b.get(sweep).h + 3, 0.25);
      b.flow(10, 26060, { max: entryPx - 2 });
      var tp1 = b.sweepDown(LL, 4);
      b.flow(5, 26052, { max: entryPx - 10 });
      b.flow(9, 26006, { max: 26062 });
      var tp2 = b.sweepDown(AL, 5);
      b.flow(6, 26018, { max: 26050, min: AL - 4 });
      var end = b.last();
      var risk = sl - entryPx;
      var r1 = ((entryPx - LL) / risk).toFixed(1), r2 = ((entryPx - AL) / risk).toFixed(1);

      var overlays = [
        { type: 'band', from: 30, to: end, label: 'NY 09:30' },
        { type: 'level', price: LH, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London High' },
        { type: 'level', price: LL, from: 0, to: tp1, kind: 'liq', state: 'swept', label: 'London Low' },
        { type: 'level', price: AL, from: 0, to: tp2, kind: 'liq', state: 'swept', label: 'Asia Low' },
        { type: 'marker', bar: sweep, price: b.get(sweep).h, shape: 'down', appearAt: sweep },
        { type: 'label', bar: sweep, price: b.get(sweep).h + 6, text: 'sweep', appearAt: sweep },
        { type: 'bos', price: b.get(swingLow).l, from: swingLow, at: mss + 1, dir: 'down', text: 'MSS' },
        { type: 'fvg', from: gap.from, to: gap.to, low: gap.low, high: gap.high, dir: 'bear', state: 'respected', stateAt: entry, label: 'FVG' },
        { type: 'level', price: entryPx, from: entry, to: end, kind: 'entry', label: 'Entry', appearAt: entry },
        { type: 'level', price: sl, from: entry, to: end, kind: 'sl', label: 'SL', appearAt: entry },
        { type: 'level', price: LL, from: entry, to: end, kind: 'tp', label: 'TP1', appearAt: entry },
        { type: 'level', price: AL, from: entry, to: end, kind: 'tp', label: 'TP2', appearAt: entry }
      ];
      var steps = [
        { at: pre, title: 'ก่อนเปิด: ดู bias + มาร์ค liquidity',
          text: 'H1 ขาลง bias = Sell ฝั่งเดียว มาร์ค London High ด้านบน (ที่ราคาจะขึ้นไปกวาด) กับ London Low / Asia Low ด้านล่าง (เป้า)' },
        { at: sweep, title: 'ตอนเปิด: ราคาขึ้นไปกวาด London High', tone: 'warn',
          text: 'แท่งทะลุ London High แล้วปิดกลับมาใต้เส้น = sweep ยังไม่เข้า รอให้การหลอกตอนเปิดจบก่อน' },
        { at: mss + 2, title: 'MSS: หลุด low ย่อยลงมา', tone: 'ok',
          text: 'หลัง sweep ราคาหลุด higher low ตัวสุดท้ายลงมาแรงๆ = MSS ทิศลง ทิ้ง FVG ขาลงไว้ข้างบน นับได้เพราะมี sweep ก่อน' },
        { at: entry, title: 'เข้า Sell ที่ FVG', tone: 'ok',
          text: 'ราคาย่อกลับขึ้นมาแตะ FVG แล้วกลับลง เข้า Sell ตรงนี้ SL เหนือ high ที่กวาด ขนาดเท่าเดิมทุกไม้ ตั้ง SL/TP แล้วห้ามแตะ' },
        { at: tp1, title: 'TP1: London Low (≈ +' + r1 + 'R)', tone: 'ok',
          text: 'ราคาลงถึง liquidity ชั้นแรก ปิดบางส่วนที่ TP1 ส่วนที่เหลือปล่อยไปหา TP2' },
        { at: end, title: 'TP2: Asia Low (≈ +' + r2 + 'R)', tone: 'ok',
          text: 'ราคากวาด Asia Low แล้วเด้งกลับ liquidity ข้างล่างโดนกินแล้ว แรงขายหมด จบไม้ตามแผน ไม่ต้องลุ้นต่อ' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: true, text: 'เข้าได้: bias ชัด + sweep + MSS + FVG ก่อน 10:00 ET' } };
    }
  });

  // ---------------------------------------------------------------- helpers for G2+
  function rt(p) { return TJR.util.roundTick(p, 0.25); }
  // first bar after `from` whose close passes `px` ('below' / 'above'); -1 when none
  function closes(b, from, px, side) {
    for (var i = from + 1; i <= b.last(); i++) {
      var c = b.get(i).c;
      if (side === 'below' ? c < px : c > px) return i;
    }
    return -1;
  }

  // ---------------------------------------------------------------- G2
  TJR.lib.add({
    id: 'G2', group: 'go', side: 'sell',
    title: 'IFVG: FVG ขาขึ้นโดนทะลุลง → เข้า Sell ตอนย่อกลับ',
    short: 'ตอนเปิดราคาขึ้นไปกวาด high ชน H1 FVG ทิ้ง FVG ขาขึ้นไว้ แล้วร่วงทะลุมันลงมา = IFVG ย่อกลับมาแตะ เข้า Sell',
    rules: [3, 4, 5],
    chips: [CHIP.wait, CHIP.liq],
    trades: [
      { img: 'bt-2026-04-07-sell-9.png', cap: '4/7 ภาพรวม: กวาด high ชน H1 FVG' },
      { img: 'bt-2026-04-07-sell-99.png', cap: '4/7 FVG ขาขึ้นโดนทะลุ = IFVG' },
      { img: 'bt-2026-04-07-sell-999.png', cap: '4/7 เข้า Sell 09:36 ที่ IFVG +2.98R' }
    ],
    build: function () {
      var b = TJR.build({ price: 26004, time: '09:00', tf: 1, seed: 21, u: 4 });
      var LH = 26040, LL = 25916, H1F = { low: 26043, high: 26058 };

      b.flow(10, 26008, { max: LH - 8, min: LL + 40 });
      b.range(16, 25996, 26022);
      var pre = b.last();                                   // 09:25
      b.flow(2, 26010, { max: LH - 8, min: 25996 });
      var swingLow = b.low(26002);                          // last low before the push up
      var up = b.impulse(3, 26030);                         // fast leg up: leaves the bullish FVG
      var bull = b.fvgs(up - 1, b.last() + 1, 'bull')[0];
      b.flow(1, 26034, { max: LH - 2, min: 26026 });
      var sweep = b.sweepUp(LH, 5);                         // takes London High, pokes into the H1 FVG
      var down = b.impulse(4, 25990);                       // drops through the bullish FVG and the swing low
      var ifvgAt = closes(b, bull.to, bull.low, 'below');
      var mss = closes(b, swingLow, b.get(swingLow).l, 'below');
      b.flow(2, 25998, { max: bull.low - 2 });
      var entryPx = rt((bull.low + bull.high) / 2);
      var entry = b.candle(null, entryPx + 1, b.close() - 1.5, entryPx - 3);   // back up into the IFVG, turns
      var sl = rt(b.get(sweep).h + 3);
      b.flow(11, 25944, { max: entryPx - 2 });
      var tp = b.sweepDown(LL, 4);
      b.flow(6, 25932, { max: 25952, min: LL - 2 });
      var end = b.last();
      var r = ((entryPx - LL) / (sl - entryPx)).toFixed(1);

      var overlays = [
        { type: 'band', from: 30, to: end, label: 'NY 09:30' },
        { type: 'box', from: 0, to: end, low: H1F.low, high: H1F.high, kind: 'htf', label: 'H1 FVG' },
        { type: 'level', price: LH, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London High' },
        { type: 'level', price: LL, from: 0, to: tp, kind: 'liq', state: 'swept', label: 'London Low' },
        { type: 'fvg', from: bull.from, to: bull.to, low: bull.low, high: bull.high, dir: 'bull', state: 'disrespected', stateAt: ifvgAt, label: 'FVG' },
        { type: 'marker', bar: sweep, price: b.get(sweep).h, shape: 'down', appearAt: sweep },
        { type: 'label', bar: sweep, price: b.get(sweep).h + 6, text: 'sweep', appearAt: sweep },
        { type: 'bos', price: b.get(swingLow).l, from: swingLow, at: mss, dir: 'down', text: 'MSS' },
        { type: 'level', price: entryPx, from: entry, to: end, kind: 'entry', label: 'Entry', appearAt: entry },
        { type: 'level', price: sl, from: entry, to: end, kind: 'sl', label: 'SL', appearAt: entry },
        { type: 'level', price: LL, from: entry, to: end, kind: 'tp', label: 'TP', appearAt: entry }
      ];
      var steps = [
        { at: pre, title: 'ก่อนเปิด: มาร์คโซน + liquidity',
          text: 'bias = Sell ข้างบนมี London High และ H1 FVG ซ้อนอยู่ ข้างล่างมี London Low เป็นเป้า' },
        { at: bull.to, title: 'ขาขึ้นทิ้ง FVG ไว้',
          text: 'ตอนเปิดราคาพุ่งขึ้นแรง ทิ้ง FVG ขาขึ้นไว้ จำกล่องนี้ไว้ก่อน ยังไม่ต้องทำอะไร' },
        { at: sweep, title: 'กวาด London High ชน H1 FVG', tone: 'warn',
          text: 'แท่งทะลุ London High ขึ้นไปชน H1 FVG แล้วปิดกลับใต้เส้น = sweep ยังไม่เข้า รอดูว่าจะกลับลงจริงไหม' },
        { at: Math.max(ifvgAt, mss) + 1, title: 'ทะลุ FVG ลงมา = IFVG + MSS', tone: 'ok',
          text: 'ราคาร่วงปิดทะลุ FVG ขาขึ้นลงมา กล่องนั้นกลายเป็น IFVG (แนวต้านแทน) และหลุด low ย่อย = MSS ลง นับได้เพราะมี sweep ก่อน' },
        { at: entry, title: 'เข้า Sell ที่ IFVG', tone: 'ok',
          text: 'ราคาย่อกลับขึ้นมาแตะ IFVG แล้วกลับลง เข้า Sell ตรงนี้ SL เหนือ high ที่กวาด ขนาดเท่าเดิม' },
        { at: end, title: 'TP: London Low (≈ +' + r + 'R)', tone: 'ok',
          text: 'ราคาลงไปกวาด London Low ที่ยังไม่โดนแตะ จบไม้ตามแผน' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: true, text: 'เข้าได้: sweep + MSS + IFVG ฝั่งเดียวกับ bias ก่อน 10:00 ET' } };
    }
  });

  // the gap in `list` that overlaps [low, high] the most (null when none does)
  function overlapping(list, low, high) {
    var best = null, bestW = 0;
    list.forEach(function (g) {
      var w = Math.min(high, g.high) - Math.max(low, g.low);
      if (w > bestW) { best = g; bestW = w; }
    });
    return best;
  }

  // ---------------------------------------------------------------- G3
  TJR.lib.add({
    id: 'G3', group: 'go', side: 'sell', mine: true,
    title: 'IFVG ซ้อน FVG + storyline ครบ',
    short: 'H4 แนวต้าน + H1 FVG ด้านบน ตอนเปิดกวาด high แล้ว MSS ลง เข้า Sell หลัง 09:45 ตอนย่อกลับมาที่ IFVG ซ้อน FVG',
    rules: [1, 3, 4, 5],
    chips: [CHIP.wait, CHIP.liq],
    trades: [
      { img: 'bt-2026-05-19-sell-6.png', cap: '5/19 storyline: H4 แนวต้าน reject' },
      { img: 'bt-2026-05-19-sell-66.png', cap: '5/19 H1 FVG + IFVG บน H1' },
      { img: 'bt-2026-05-19-sell-666.png', cap: '5/19 เปิดกวาด high บน M5' },
      { img: 'bt-2026-05-19-sell-6666.png', cap: '5/19 เข้า Sell 09:49 ที่ IFVG ซ้อน FVG +3.5R' }
    ],
    build: function () {
      var b = TJR.build({ price: 26034, time: '09:00', tf: 1, seed: 31, u: 4 });
      var RS = 26094, H1F = { low: 26074, high: 26088 }, LH = 26070, LL = 25940;

      b.flow(10, 26036, { max: LH - 10, min: LL + 50 });
      b.range(16, 26022, 26050);
      var pre = b.last();                                   // 09:25
      b.flow(3, 26046, { max: LH - 8, min: 26026 });
      var swingLow = b.low(26037);                          // the low the MSS will break
      b.flow(3, 26046, { max: LH - 8, min: 26039 });
      var up = b.impulse(3, 26064);                         // leg up into the open: bullish FVG
      var bull = b.fvgs(up - 1, b.last() + 1, 'bull')[0];
      b.flow(1, 26062, { max: LH - 2, min: 26058 });
      var sweep = b.sweepUp(LH, 7);                         // takes the high, wicks into the H1 FVG
      var down = b.impulse(4, 26012);                       // through the bullish FVG and the swing low
      var bear = overlapping(b.fvgs(down - 1, b.last() + 1, 'bear'), bull.low, bull.high);
      var ifvgAt = closes(b, bull.to, bull.low, 'below');
      var mss = closes(b, swingLow, b.get(swingLow).l, 'below');
      var zLow = Math.max(bull.low, bear.low), zHigh = Math.min(bull.high, bear.high);   // where they stack
      b.flow(3, 26020, { max: zLow - 6, min: 26006 });
      b.flow(3, 26038, { max: zLow - 2, min: 26014 });
      var entryPx = rt((zLow + zHigh) / 2);
      var entry = b.candle(null, entryPx + 1, b.close() - 1.5, entryPx - 3);   // taps the stack, turns
      var sl = rt(b.get(sweep).h + 3);
      b.flow(12, 25958, { max: entryPx - 2 });
      var tp = b.sweepDown(LL, 4);
      b.flow(5, 25954, { max: 25972, min: LL - 2 });
      var end = b.last();
      var r = ((entryPx - LL) / (sl - entryPx)).toFixed(1);

      var overlays = [
        { type: 'band', from: 30, to: end, label: 'NY 09:30' },
        { type: 'level', price: RS, from: 0, to: end, kind: 'htf', label: 'H4 แนวต้าน' },
        { type: 'box', from: 0, to: end, low: H1F.low, high: H1F.high, kind: 'htf', label: 'H1 FVG' },
        { type: 'level', price: LH, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London High' },
        { type: 'level', price: LL, from: 0, to: tp, kind: 'liq', state: 'swept', label: 'London Low' },
        { type: 'fvg', from: bull.from, to: bull.to, low: bull.low, high: bull.high, dir: 'bull', state: 'disrespected', stateAt: ifvgAt, label: 'FVG' },
        { type: 'fvg', from: bear.from, to: bear.to, low: bear.low, high: bear.high, dir: 'bear', state: 'respected', stateAt: entry, label: 'FVG' },
        { type: 'marker', bar: sweep, price: b.get(sweep).h, shape: 'down', appearAt: sweep },
        { type: 'label', bar: sweep, price: b.get(sweep).h + 6, text: 'sweep', appearAt: sweep },
        { type: 'bos', price: b.get(swingLow).l, from: swingLow, at: mss, dir: 'down', text: 'MSS' },
        { type: 'level', price: entryPx, from: entry, to: end, kind: 'entry', label: 'Entry', appearAt: entry },
        { type: 'level', price: sl, from: entry, to: end, kind: 'sl', label: 'SL', appearAt: entry },
        { type: 'level', price: LL, from: entry, to: end, kind: 'tp', label: 'TP', appearAt: entry }
      ];
      var steps = [
        { at: pre, title: 'ขั้น 0 storyline: ชนโซน TF ใหญ่',
          text: 'ราคาขึ้นมาชน H4 แนวต้าน + H1 FVG แล้วโดน reject โครงสร้างเบรกลง bias = Sell ฝั่งเดียว' },
        { at: sweep, title: 'ตอนเปิด: กวาด high', tone: 'warn',
          text: 'ราคาขึ้นแรงทิ้ง FVG ขาขึ้นไว้ แล้วทะลุ London High เข้าไปใน H1 FVG ก่อนปิดกลับ = sweep ยังไม่เข้า' },
        { at: Math.max(ifvgAt, mss) + 1, title: 'MSS ลง + FVG ขาขึ้นกลายเป็น IFVG', tone: 'ok',
          text: 'ราคาร่วงหลุด low ย่อย = MSS และปิดทะลุ FVG ขาขึ้นลงมา = IFVG ขาลงนี้ทิ้ง FVG ขาลงไว้ซ้อนที่เดียวกันพอดี' },
        { at: entry - 1, title: 'รอให้ราคาย่อกลับขึ้นมา',
          text: 'ยังไม่ไล่ Sell ข้างล่าง รอราคาค่อยๆ ย่อกลับขึ้นไปหาโซนที่ IFVG ซ้อน FVG' },
        { at: entry, title: 'เข้า Sell ที่ IFVG ซ้อน FVG', tone: 'ok',
          text: '09:49 ราคาแตะโซนซ้อนแล้วกลับลง เข้า Sell ตรงนี้ SL เหนือ high ที่กวาด ขนาดเท่าเดิม IFVG ซ้อน FVG = พอเข้าได้' },
        { at: end, title: 'TP: London Low (≈ +' + r + 'R)', tone: 'ok',
          text: 'ราคาลงไปกวาด London Low liquidity ที่ยังไม่โดนแตะ จบไม้ตามแผน' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: true, text: 'เข้าได้: storyline + bias ตรงกัน มี sweep + MSS แล้วเข้าที่ IFVG ซ้อน FVG' } };
    }
  });

  // ---------------------------------------------------------------- G4
  TJR.lib.add({
    id: 'G4', group: 'go', side: 'buy', mine: true,
    title: 'Trendline liquidity: แทงใต้เส้น กวาด low → MSS ขึ้น → Buy',
    short: 'H1 ขาขึ้นตามเทรนไลน์ low ของ Asia / London อยู่ใต้เส้น ตอนเปิดราคาแทงลงไปกวาดแล้วดีดกลับ MSS ขึ้น เข้า Buy ที่ FVG',
    rules: [1, 3, 4, 5],
    chips: [CHIP.tl, CHIP.liq],
    trades: [
      { img: 'bt-2026-11-27-buy-3.png', cap: '11/27 H1 ขาขึ้นตามเทรนไลน์' },
      { img: 'bt-2026-11-27-buy-33.png', cap: '11/27 แทงใต้เส้นกวาด low แล้ว MSS ขึ้น' },
      { img: 'bt-2026-11-27-buy-333.png', cap: '11/27 Buy ที่ FVG +7.6R' }
    ],
    build: function () {
      var b = TJR.build({ price: 26026, time: '09:00', tf: 1, seed: 41, u: 4 });
      var LH = 26132, LL = 26011, AL = 26005;
      var I0 = 2, L0 = 26017, S = 0.35;
      function line(i) { return rt(L0 + S * (i - I0)); }

      b.flow(2, 26024, { min: line(2) + 3, max: 26040 });
      var t1 = b.low(line(b.last() + 1));                   // higher lows sit on the line
      b.flow(8, 26044, { min: line(14) + 2, max: 26052 });
      b.flow(2, 26034, { min: line(14) + 2 });
      var t2 = b.low(line(b.last() + 1));
      b.flow(8, 26050, { min: line(26) + 2, max: 26056 });
      b.flow(2, 26038, { min: line(26) + 2 });
      var t3 = b.low(line(b.last() + 1));
      var pre = b.last();
      b.flow(2, 26036, { min: line(31) + 2, max: 26042 });
      var lh = b.high(26041, { drop: 1 });                  // lower high: the MSS breaks it later
      var touch = b.candle(null, b.close() + 1, line(b.last() + 1) + 0.5, line(b.last() + 1) + 3);   // sits on the line
      b.flow(2, 26018, { max: line(b.last() + 1) + 4, min: LL + 3 });       // stabs under the line
      var sweep = b.candle(null, b.close() + 1, AL - 4, LL + 4);           // takes London Low + Asia Low, closes back
      b.flow(1, 26020, { min: AL + 2, max: 26026 });
      var up = b.impulse(3, 26050);                         // MSS up through the lower high, leaves the FVG
      var gap = b.fvgs(up - 1, b.last() + 1, 'bull')[0];
      var mss = closes(b, lh, b.get(lh).h, 'above');
      b.flow(3, 26037, { min: gap.high + 1 });
      var entryPx = rt((gap.low + gap.high) / 2);
      var entry = b.candle(null, b.close() + 1, entryPx - 1, entryPx + 3);   // dips into the FVG, holds
      var sl = rt(b.get(sweep).l - 3);
      b.flow(16, 26118, { min: entryPx + 2, max: LH - 4, noise: 0.9 });
      var tp = b.sweepUp(LH, 4);
      b.flow(4, 26122, { max: LH - 2 });
      var end = b.last();
      var r = ((LH - entryPx) / (entryPx - sl)).toFixed(1);

      var overlays = [
        { type: 'band', from: 30, to: end, label: 'NY 09:30' },
        { type: 'trend', a: { bar: t1, price: line(t1) }, b: { bar: end, price: line(end) } },
        { type: 'label', bar: t2, price: line(t2), text: 'low ตามเส้น', pos: 'below' },
        { type: 'level', price: LH, from: 0, to: tp, kind: 'liq', state: 'swept', label: 'London High' },
        { type: 'level', price: LL, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London Low' },
        { type: 'level', price: AL, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'Asia Low' },
        { type: 'marker', bar: sweep, price: b.get(sweep).l, shape: 'up', appearAt: sweep },
        { type: 'label', bar: sweep, price: b.get(sweep).l - 4, text: 'sweep', pos: 'below', appearAt: sweep },
        { type: 'bos', price: b.get(lh).h, from: lh, at: mss, dir: 'up', text: 'MSS' },
        { type: 'fvg', from: gap.from, to: gap.to, low: gap.low, high: gap.high, dir: 'bull', state: 'respected', stateAt: entry, label: 'FVG' },
        { type: 'level', price: entryPx, from: entry, to: end, kind: 'entry', label: 'Entry', appearAt: entry },
        { type: 'level', price: sl, from: entry, to: end, kind: 'sl', label: 'SL', appearAt: entry },
        { type: 'level', price: LH, from: entry, to: end, kind: 'tp', label: 'TP', appearAt: entry }
      ];
      var steps = [
        { at: pre, title: 'H1 ขาขึ้นตามเทรนไลน์',
          text: 'low ยกตัวเรียงตามเส้น bias = Buy แต่ stop ของคนที่ Buy ตามเส้นกองอยู่ใต้เส้น ตรง London Low กับ Asia Low = liquidity' },
        { at: touch, title: 'แตะเส้นพอดี: ห้าม Buy ตรงนี้', tone: 'warn',
          html: 'ราคาลงมาแตะเทรนไลน์ ดูเหมือนจุด Buy แต่ liquidity ใต้เส้นยังไม่โดนกวาด ห้าม Buy เหนือเส้นพอดี ' + TJR.ui.chip(CHIP.tl) },
        { at: sweep, title: 'แทงใต้เส้น กวาด London Low + Asia Low', tone: 'warn',
          text: 'แท่งเดียวแทงทะลุเส้นลงไปกวาด low ทั้งสองแล้วปิดกลับขึ้นมา = sweep ยังไม่เข้า รอ MSS' },
        { at: mss + 1, title: 'MSS ขึ้น ทิ้ง FVG', tone: 'ok',
          text: 'ราคาดีดแรงทะลุ high ย่อยตัวล่าสุด = MSS ขึ้น ทิ้ง FVG ขาขึ้นไว้ นับได้เพราะมี sweep ก่อน' },
        { at: entry, title: 'เข้า Buy ที่ FVG', tone: 'ok',
          text: 'ราคาย่อลงมาแตะ FVG แล้วยืนได้ เข้า Buy SL ใต้ low ที่กวาด ขนาดเท่าเดิม' },
        { at: end, title: 'TP: London High (≈ +' + r + 'R)', tone: 'ok',
          text: 'ราคาวิ่งขึ้นไปหา liquidity ข้างบนที่ยังไม่โดนแตะ ถึง London High จบไม้ตามแผน' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: true, text: 'เข้าได้: รอให้กวาด liquidity ใต้เทรนไลน์ก่อน แล้วค่อย Buy หลัง MSS ที่ FVG' } };
    }
  });

  // ---------------------------------------------------------------- G5
  TJR.lib.add({
    id: 'G5', group: 'go', side: 'sell',
    title: 'ไม้ที่ 2 ฝั่งเดิม: กวาด NY High → MSS → FVG อีกรอบ',
    short: 'ไม้แรกถึง TP แล้ว ราคาดีดกลับขึ้นไปกวาด NY High แล้ว MSS ลงอีกรอบ เข้า Sell ฝั่งเดิมที่ FVG แต่ระวังเวลา 10:30 ET',
    rules: [2, 3, 4, 5],
    chips: [CHIP.cut, CHIP.liq],
    trades: [
      { img: 'ft-2026-12-16-sell-ny-h4.png', cap: '12/16 storyline H4: ขาลง' },
      { img: 'ft-2026-12-16-sell-ny-h1.png', cap: '12/16 H1: ชน RS + LQ bias Sell' },
      { img: 'ft-2026-12-16-sell-ny-t1.png', cap: '12/16 ไม้ 1: 09:45 → TP 09:57 +5.0R' },
      { img: 'ft-2026-12-16-sell-ny-t2.png', cap: '12/16 ไม้ 2: กวาด NY High เข้า 10:27 +3.6R' }
    ],
    build: function () {
      var b = TJR.build({ price: 26100, time: '09:00', tf: 1, seed: 51, u: 4 });
      var LH = 26130, LL = 26034, AL = 26010, CUT = 90;   // bar 90 = 10:30 ET

      b.flow(10, 26104, { max: LH - 8, min: LL + 50 });
      b.range(16, 26090, 26116);
      var pre = b.last();
      // trade 1, the G1 pattern, kept short
      b.flow(3, 26116, { max: LH - 4, min: 26092 });
      b.low(26108);
      b.flow(1, 26122, { max: LH - 3 });
      var sw1 = b.sweepUp(LH, 8);                           // its high becomes the NY High
      var NYH = b.get(sw1).h;
      b.flow(1, 26124, { max: LH });
      b.impulse(4, 26082);
      b.flow(2, 26090, { max: 26098 });
      var e1 = b.candle(null, 26104, b.close() - 1.5, 26100);
      b.flow(14, LL + 12, { max: 26102, min: LL + 6 });
      var tp1 = b.sweepDown(LL, 4);
      // the bounce back up
      b.flow(8, 26072, { min: LL + 2, max: 26090 });
      b.flow(13, 26118, { min: 26066, max: NYH - 8 });
      var hl = b.low(26112);                                // last higher low before the second sweep
      b.flow(2, 26128, { max: NYH - 3, min: 26114 });
      var sw2 = b.sweepUp(NYH, 10);
      b.flow(1, 26132, { max: NYH - 1, min: 26126 });
      var down = b.impulse(3, 26094);
      var gap = b.fvgs(down - 1, b.last() + 1, 'bear')[0];
      var mss = closes(b, hl, b.get(hl).l, 'below');
      b.flow(1, 26100, { max: gap.low - 2 });
      var entryPx = rt((gap.low + gap.high) / 2);
      var entry = b.candle(null, entryPx + 1, b.close() - 1.5, entryPx - 3);
      var sl = rt(b.get(sw2).h + 3);
      b.flow(10, 26050, { max: entryPx - 2, min: AL + 20 });
      b.flow(10, 26026, { max: 26062, min: AL + 4 });
      var tp2 = b.sweepDown(AL, 4);
      b.flow(4, 26020, { max: 26032, min: AL - 2 });
      var end = b.last();
      var r = ((entryPx - AL) / (sl - entryPx)).toFixed(1);

      var overlays = [
        { type: 'band', from: 30, to: Math.min(CUT, end), label: 'NY 09:30–10:30' },
        { type: 'level', price: LH, from: 0, to: sw1, kind: 'session', state: 'swept', label: 'London High' },
        { type: 'level', price: LL, from: 0, to: tp1, kind: 'liq', state: 'swept', label: 'London Low' },
        { type: 'level', price: AL, from: 0, to: tp2, kind: 'liq', state: 'swept', label: 'Asia Low' },
        { type: 'marker', bar: sw1, price: NYH, shape: 'down', appearAt: sw1 },
        { type: 'label', bar: e1, price: 26108, text: 'ไม้ 1', appearAt: e1 },
        { type: 'label', bar: tp1, price: b.get(tp1).l, text: 'TP ไม้ 1', pos: 'below', appearAt: tp1 },
        { type: 'level', price: NYH, from: sw1, to: sw2, kind: 'session', state: 'swept', label: 'NY High', appearAt: sw1 + 2 },
        { type: 'marker', bar: sw2, price: b.get(sw2).h, shape: 'down', appearAt: sw2 },
        { type: 'label', bar: sw2, price: b.get(sw2).h + 6, text: 'sweep', appearAt: sw2 },
        { type: 'bos', price: b.get(hl).l, from: hl, at: mss, dir: 'down', text: 'MSS' },
        { type: 'fvg', from: gap.from, to: gap.to, low: gap.low, high: gap.high, dir: 'bear', state: 'respected', stateAt: entry, label: 'FVG' },
        { type: 'level', price: entryPx, from: entry, to: end, kind: 'entry', label: 'Entry 2', appearAt: entry },
        { type: 'level', price: sl, from: entry, to: end, kind: 'sl', label: 'SL', appearAt: entry },
        { type: 'level', price: AL, from: entry, to: end, kind: 'tp', label: 'TP', appearAt: entry }
      ];
      var steps = [
        { at: pre, title: 'ก่อนเปิด: bias Sell ทั้งวัน',
          text: 'H4 ขาลง H1 ชนแนวต้าน bias = Sell ฝั่งเดียว มาร์ค London High ข้างบน London Low / Asia Low ข้างล่าง' },
        { at: tp1, title: 'ไม้ 1 ถึง TP แล้ว', tone: 'ok',
          text: 'ไม้แรกเป็นแบบ G1: กวาด London High → MSS → FVG ลงมาถึง London Low จุดสูงสุดตอนเปิดกลายเป็น NY High' },
        { at: sw2, title: 'ดีดกลับขึ้นไปกวาด NY High', tone: 'warn',
          text: 'ราคาเด้งขึ้นแรงจนทะลุ NY High แล้วปิดกลับ = sweep อีกรอบ ไม่ต้องกลับไป Buy bias ยัง Sell รอ MSS ลง' },
        { at: mss + 1, title: 'MSS ลงอีกรอบ ทิ้ง FVG', tone: 'ok',
          text: 'ราคาหลุด higher low ตัวล่าสุด = MSS ลง ทิ้ง FVG ขาลงไว้ ฝั่งเดียวกับ bias เลยเข้าไม้ 2 ได้' },
        { at: entry, title: 'เข้า Sell ไม้ 2 ตอน 10:27', tone: 'warn',
          html: 'ราคาย่อแตะ FVG เข้า Sell ฝั่งเดิม SL เหนือ high ที่กวาด ขนาดเท่าไม้แรก แต่เหลือแค่ 3 นาทีก่อนเส้นตาย 10:30 ช้ากว่านี้ = ปิดชาร์ต ' + TJR.ui.chip(CHIP.cut) },
        { at: end, title: 'TP: Asia Low (≈ +' + r + 'R)', tone: 'ok',
          text: 'ราคาลงไปกวาด Asia Low liquidity ชั้นถัดไป จบไม้ 2 ตามแผน' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: true, text: 'เข้าได้: ฝั่งเดียวกับ bias มี sweep + MSS ใหม่ และยังไม่เกิน 10:30 ET (แต่เฉียดมาก)' } };
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
