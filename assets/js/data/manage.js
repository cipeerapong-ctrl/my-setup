/* Scenarios, groups "manage" (ระหว่างถือไม้) and "london" (ทดลอง). Content: docs/system.md.
   Same pattern as G1 in go.js: script the candles with TJR.build, keep the bars the moves return,
   build overlays and steps from those bars. Loads after go.js (TJR.CHIP). */
(function (global) {
  'use strict';
  var TJR = global.TJR;
  var CHIP = TJR.CHIP;

  function rt(p) { return TJR.util.roundTick(p, 0.25); }
  // first bar after `from` whose close passes `px` ('below' / 'above'); -1 when none
  function closes(b, from, px, side) {
    for (var i = from + 1; i <= b.last(); i++) {
      var c = b.get(i).c;
      if (side === 'below' ? c < px : c > px) return i;
    }
    return -1;
  }

  // ---------------------------------------------------------------- M1
  TJR.lib.add({
    id: 'M1', group: 'manage', side: 'sell',
    title: 'ราคาแกว่งเข้าใกล้ SL แล้วไป TP: ห้ามยุ่ง',
    short: 'เข้า Sell ตามแผนแล้ว ราคาเด้งขึ้นมาเกือบชน SL อยู่นาน แต่ไม่โดน แล้ววิ่งลงไปถึง TP ใครเพิ่มล็อตหรือขยับ SL ตรงนั้น = แพ้เอง',
    rules: [5],
    chips: [CHIP.size],
    trades: [
      { img: 'real-2026-12-14-sell-h1.png', cap: '12/14 ไม้จริง H1: bias Sell' },
      { img: 'real-2026-12-14-sell-entry.png', cap: '12/14 เข้า ≈7,113.55 · SL 7,129.46' },
      { img: 'real-2026-12-14-sell-after.png', cap: '12/14 SL ไม่โดน ราคาถึง TP 7,039.80 แต่ผมไปยุ่งเลยแพ้' },
      { img: 'bt-2026-04-27-buy-7.png', cap: '4/27 อีกไม้ที่ผิดกฎ 5: ไม่ตั้ง stop −2.7R' }
    ],
    build: function () {
      var b = TJR.build({ price: 26060, time: '09:00', tf: 1, seed: 61, u: 4 });
      var LH = 26080, LL = 25962;

      b.flow(10, 26062, { max: LH - 6, min: LL + 80 });
      b.range(16, 26046, 26072);
      b.flow(3, 26066, { max: LH - 5, min: 26050 });
      var swingLow = b.low(26057);
      b.flow(2, 26072, { max: LH - 2 });
      var sweep = b.sweepUp(LH, 8);
      b.flow(1, 26074, { max: LH - 1 });
      var imp = b.impulse(4, 26028);
      var gap = b.fvgs(imp - 1, b.last() + 1, 'bear')[0];
      var mss = closes(b, swingLow, b.get(swingLow).l, 'below');
      b.flow(3, gap.low - 4, { max: gap.low - 1 });
      var entryPx = rt((gap.low + gap.high) / 2);
      var entry = b.candle(null, entryPx + 1, b.close() - 1.5, entryPx - 3);
      var sl = rt(b.get(sweep).h + 3);
      // the scary part: price climbs back toward the stop, again and again, never touches it
      b.flow(3, entryPx - 12, { max: entryPx - 2 });
      var back = b.flow(6, sl - 12, { max: sl - 9 });
      b.flow(3, sl - 20, { max: sl - 9, min: entryPx - 2 });
      b.flow(3, sl - 11, { max: sl - 7, min: entryPx });
      var scary = b.candle(null, sl - 2.5, b.close() - 2, sl - 8);    // closest to the stop: 2.5 points
      b.flow(4, sl - 16, { max: sl - 6 });
      b.flow(3, entryPx + 2, { max: sl - 10 });
      var turn = b.last();
      b.flow(10, entryPx - 44, { max: entryPx + 4 });
      b.flow(10, LL + 10, { max: entryPx - 36, min: LL + 4 });
      var tp = b.sweepDown(LL, 4);
      b.flow(4, LL + 10, { max: LL + 20, min: LL - 2 });
      var end = b.last();
      var r = ((entryPx - LL) / (sl - entryPx)).toFixed(1);

      var overlays = [
        { type: 'band', from: 30, to: end, label: 'NY 09:30' },
        { type: 'level', price: LH, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London High' },
        { type: 'level', price: LL, from: 0, to: tp, kind: 'liq', state: 'swept', label: 'London Low' },
        { type: 'marker', bar: sweep, price: b.get(sweep).h, shape: 'down', appearAt: sweep },
        { type: 'bos', price: b.get(swingLow).l, from: swingLow, at: mss, dir: 'down', text: 'MSS' },
        { type: 'fvg', from: gap.from, to: gap.to, low: gap.low, high: gap.high, dir: 'bear', state: 'respected', stateAt: entry, endAt: entry, label: 'FVG' },
        { type: 'level', price: entryPx, from: entry, to: end, kind: 'entry', label: 'Entry', appearAt: entry },
        { type: 'level', price: sl, from: entry, to: end, kind: 'sl', label: 'SL', appearAt: entry },
        { type: 'level', price: LL, from: entry, to: end, kind: 'tp', label: 'TP', appearAt: entry }
      ];
      var steps = [
        { at: entry, title: 'เข้า Sell ตามแผน', tone: 'ok',
          text: 'sweep London High → MSS → แตะ FVG เข้า Sell ตั้ง SL เหนือ high ที่กวาด TP ที่ London Low ตั้งแล้วจบ ห้ามแตะ' },
        { at: back + 5, title: 'ราคาสวนขึ้นมาหา SL', tone: 'warn',
          text: 'ราคาเด้งกลับขึ้นมาเหนือจุดเข้า ติดลบอยู่นาน ใจเริ่มสั่น แต่ SL ยังไม่โดน' },
        { at: scary, title: 'อยากเพิ่มล็อต / ขยับ SL ตรงนี้ = ห้าม (กฎ 5)', tone: 'bad',
          html: 'ห่าง SL แค่นิดเดียว ตรงนี้แหละที่อยากถัวล็อตหรือขยับ SL หนี ห้ามทั้งคู่ ขนาดเท่าเดิมทุกไม้ SL ไม่โดน = แผนยังไม่ผิด ' + TJR.ui.chip(CHIP.size) },
        { at: turn, title: '12/14 ไม้จริงของผม', tone: 'bad',
          text: '12/14 (US SPX 500) SL 7,129.46 ไม่โดนเลย high ไปแค่ ≈7,127 แล้วราคาลงถึง TP 7,039.80 ตามแผน ≈ +4.6R แต่ผมเพิ่มล็อต / ขยับ SL เลยแพ้' },
        { at: end, title: 'ไม่แตะอะไร = ถึง TP (≈ +' + r + 'R)', tone: 'ok',
          text: 'ราคาลงไปกวาด London Low ถึง TP เอง สิ่งที่ต้องทำมีอย่างเดียวคือปล่อยมือ' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: true, text: 'ถือตามแผน: SL / TP ตั้งแล้วห้ามแตะ ห้ามเพิ่มล็อต ราคายังไม่โดน SL = แผนยังไม่ผิด' } };
    }
  });

  // ---------------------------------------------------------------- M2
  TJR.lib.add({
    id: 'M2', group: 'manage', side: 'sell',
    title: 'TP1 / TP2 ที่ liquidity',
    short: 'แบ่ง TP สองชั้น: TP1 ที่ London Low TP2 ที่ Asia Low / SP H1 ถึง TP2 แล้วราคากวาด low แล้วเด้งแรง',
    rules: [5],
    chips: [CHIP.liq],
    trades: [
      { img: 'ft-2026-12-15-sell-after.png', cap: '12/15 TP1 London Low ≈26,037 +4.3R' },
      { img: 'ft-2026-12-15-sell-tp2.png', cap: '12/15 TP2 Asian Low 25,951 +6.7R แล้วเด้งแรง' }
    ],
    build: function () {
      var b = TJR.build({ price: 26128, time: '09:00', tf: 1, seed: 71, u: 4 });
      var LH = 26150, LL = 26068, AL = 26016;

      b.flow(10, 26132, { max: LH - 6, min: LL + 30 });
      b.range(16, 26116, 26142);
      b.flow(3, 26136, { max: LH - 5, min: 26118 });
      var swingLow = b.low(26126);
      b.flow(2, 26142, { max: LH - 2 });
      var sweep = b.sweepUp(LH, 7);
      b.flow(1, 26144, { max: LH - 1 });
      var imp = b.impulse(4, 26100);
      var gap = b.fvgs(imp - 1, b.last() + 1, 'bear')[0];
      var mss = closes(b, swingLow, b.get(swingLow).l, 'below');
      b.flow(3, gap.low - 4, { max: gap.low - 1 });
      var entryPx = rt((gap.low + gap.high) / 2);
      var entry = b.candle(null, entryPx + 1, b.close() - 1.5, entryPx - 3);
      var sl = rt(b.get(sweep).h + 3);
      b.flow(10, LL + 12, { max: entryPx - 2, min: LL + 6 });
      var tp1 = b.sweepDown(LL, 4);
      b.flow(5, LL + 14, { max: LL + 22, min: LL - 2 });
      b.flow(9, AL + 12, { max: LL + 18, min: AL + 6 });
      var tp2 = b.sweepDown(AL, 6);
      b.impulse(3, AL + 34);                                // swept, then a hard bounce
      b.flow(6, AL + 46, { min: AL + 26, noise: 0.9 });
      var end = b.last();
      var risk = sl - entryPx;
      var r1 = ((entryPx - LL) / risk).toFixed(1), r2 = ((entryPx - AL) / risk).toFixed(1);

      var overlays = [
        { type: 'band', from: 30, to: end, label: 'NY 09:30' },
        { type: 'level', price: LH, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'London High' },
        { type: 'level', price: LL, from: 0, to: tp1, kind: 'liq', state: 'swept', label: 'London Low' },
        { type: 'level', price: AL, from: 0, to: tp2, kind: 'liq', state: 'swept', label: 'Asia Low / SP H1' },
        { type: 'marker', bar: sweep, price: b.get(sweep).h, shape: 'down', appearAt: sweep },
        { type: 'bos', price: b.get(swingLow).l, from: swingLow, at: mss, dir: 'down', text: 'MSS' },
        { type: 'fvg', from: gap.from, to: gap.to, low: gap.low, high: gap.high, dir: 'bear', state: 'respected', stateAt: entry, endAt: entry, label: 'FVG' },
        { type: 'level', price: entryPx, from: entry, to: end, kind: 'entry', label: 'Entry', appearAt: entry },
        { type: 'level', price: sl, from: entry, to: end, kind: 'sl', label: 'SL', appearAt: entry },
        { type: 'level', price: LL, from: entry, to: end, kind: 'tp', label: 'TP1', appearAt: entry },
        { type: 'level', price: AL, from: entry, to: end, kind: 'tp', label: 'TP2', appearAt: entry },
        { type: 'marker', bar: tp2, price: b.get(tp2).l, shape: 'up', appearAt: tp2 }
      ];
      var steps = [
        { at: mss + 1, title: 'setup: กวาด London High → MSS',
          text: 'ตอนเปิดราคากวาด London High แล้วหลุด low ย่อยลงมา ทิ้ง FVG ไว้ รอราคาย่อกลับขึ้นไปแตะ' },
        { at: entry, title: 'เข้า Sell + ตั้ง TP สองชั้นทันที', tone: 'ok',
          html: 'TP1 = liquidity ใกล้สุด (London Low) TP2 = กองถัดไป (Asia Low ตรง SP H1) ตั้งครบตอนกดเลย แล้วห้ามแตะ ' + TJR.ui.chip(CHIP.liq) },
        { at: tp1, title: 'TP1: London Low (≈ +' + r1 + 'R)', tone: 'ok',
          text: 'ราคาลงถึง liquidity ชั้นแรก TP1 ทำงานเอง ส่วนที่เหลือปล่อยไปหา TP2' },
        { at: tp2, title: 'TP2: Asia Low / SP H1 (≈ +' + r2 + 'R)', tone: 'ok',
          text: 'ราคากวาด Asia Low ตรง SP H1 ถึง TP2 จบไม้ครบตามแผน' },
        { at: end, title: 'หลัง TP2: กวาดแล้วเด้งแรง', tone: 'warn',
          text: 'liquidity ข้างล่างโดนกินแล้ว ราคาเด้งกลับขึ้นแรง (12/15 เป็นแบบนี้) ถ้าไม่ตั้ง TP แล้วหวังให้ลงต่อ กำไรจะไหลคืน' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: true, text: 'ออกที่ liquidity: TP1 ชั้นแรก TP2 ชั้นถัดไป ตั้งตอนกดแล้วปล่อยให้ราคาไปเอง' } };
    }
  });

  // ---------------------------------------------------------------- L1
  TJR.lib.add({
    id: 'L1', group: 'london', side: 'buy', mine: true,
    title: 'London Buy: แทงใต้เทรนไลน์ กวาด low → MSS → FVG',
    short: 'H1 กวาด low แล้ว MSS ขึ้นทิ้ง H1 FVG ตอนเปิด London ราคาแทงใต้เทรนไลน์ กวาด Asia Low แล้ว MSS ขึ้นบน M1 Buy ที่ FVG ยังเป็นแค่การทดลอง',
    rules: [3, 5],
    chips: [CHIP.tl, CHIP.liq],
    trades: [
      { img: 'ft-2026-12-16-buy-london-h1.png', cap: '12/16 H1: sweep + MSS ขึ้น ทิ้ง H1 FVG' },
      { img: 'ft-2026-12-16-buy-london-m5.png', cap: '12/16 M5: แทงใต้เทรนไลน์ กวาด low' },
      { img: 'ft-2026-12-16-buy-london-m1.png', cap: '12/16 M1: Buy ≈25,976 03:02 · TP ≈26,064 04:35 (≈ +8R จากกราฟ)' }
    ],
    build: function () {
      var b = TJR.build({ price: 25984, time: '02:30', tf: 1, seed: 81, u: 2 });
      var AL = 25968, AH = 26062, H1F = { low: 25948, high: 25965.5 };
      var I0 = 2, L0 = 25974, S = 0.2;
      function line(i) { return rt(L0 + S * (i - I0)); }

      b.flow(2, 25982, { min: line(2) + 2, max: 25992 });
      var t1 = b.low(line(b.last() + 1));                   // Asia lows rise along the line
      b.flow(8, 25990, { min: line(14) + 1.5, max: 25996 });
      b.flow(2, 25984, { min: line(14) + 1.5 });
      b.low(line(b.last() + 1));
      b.flow(8, 25994, { min: line(26) + 1.5, max: 25998 });
      b.flow(2, 25985, { min: line(26) + 1.5 });
      b.low(line(b.last() + 1));
      var pre = b.last();
      var lh = b.high(25990, { drop: 1.5 });                // the lower high the MSS breaks
      b.flow(2, AL + 4, { max: line(b.last() + 1) + 2, min: AL + 2 });     // London opens: under the line
      var sweep = b.candle(null, b.close() + 0.5, AL - 5, AL + 3);         // takes Asia Low, into the H1 FVG
      b.flow(1, AL + 5, { min: AL + 1 });
      var up = b.impulse(3, 25992);
      var gap = b.fvgs(up - 1, b.last() + 1, 'bull')[0];
      var mss = closes(b, lh, b.get(lh).h, 'above');
      b.flow(2, gap.high + 2, { min: gap.high + 0.5 });
      var entryPx = rt((gap.low + gap.high) / 2);
      var entry = b.candle(null, b.close() + 0.5, entryPx - 0.5, entryPx + 1.5);   // dips into the FVG, holds
      var sl = rt(b.get(sweep).l - 2);
      var risk = entryPx - sl;
      b.flow(16, rt(entryPx + 3 * risk), { min: entryPx + 1, noise: 0.8 });
      var mfe = b.last();
      b.flow(10, entryPx + 3, { min: entryPx + 2, max: b.get(mfe).h - 1 });   // back near breakeven
      var be = b.last();
      b.flow(12, rt(entryPx + 3.2 * risk), { min: entryPx + 3, noise: 0.8 });
      b.flow(10, AH - 6, { min: entryPx + 2 * risk, max: AH - 3, noise: 0.8 });
      var tp = b.sweepUp(AH, 2);
      b.flow(4, AH - 6, { max: AH - 1 });
      var end = b.last();
      var r = ((AH - entryPx) / risk).toFixed(1);

      var overlays = [
        { type: 'band', from: 30, to: end, label: 'London 03:00' },
        { type: 'box', from: 0, to: end, low: H1F.low, high: H1F.high, kind: 'htf', label: 'H1 FVG' },
        { type: 'trend', a: { bar: t1, price: line(t1) }, b: { bar: entry, price: line(entry) } },
        { type: 'level', price: AH, from: 0, to: tp, kind: 'liq', state: 'swept', label: 'Asia High' },
        { type: 'level', price: AL, from: 0, to: sweep, kind: 'session', state: 'swept', label: 'Asia Low' },
        { type: 'marker', bar: sweep, price: b.get(sweep).l, shape: 'up', appearAt: sweep },
        { type: 'bos', price: b.get(lh).h, from: lh, at: mss, dir: 'up', text: 'MSS' },
        { type: 'fvg', from: gap.from, to: gap.to, low: gap.low, high: gap.high, dir: 'bull', state: 'respected', stateAt: entry, endAt: entry, label: 'FVG' },
        { type: 'level', price: entryPx, from: entry, to: end, kind: 'entry', label: 'Entry', appearAt: entry },
        { type: 'level', price: sl, from: entry, to: end, kind: 'sl', label: 'SL', appearAt: entry },
        { type: 'level', price: AH, from: entry, to: end, kind: 'tp', label: 'TP', appearAt: entry },
        { type: 'label', bar: mfe, price: b.get(mfe).h, text: 'MFE', appearAt: be }
      ];
      var steps = [
        { at: pre, title: 'ก่อน London: H1 ทิ้ง FVG + เทรนไลน์ขาขึ้น',
          text: 'บน H1 ราคากวาด low แล้ว MSS ขึ้น ทิ้ง H1 FVG ไว้ bias = Buy บน M1 low ยกตัวตามเทรนไลน์ Asia Low อยู่ใต้เส้น = liquidity' },
        { at: sweep, title: 'เปิด London: แทงใต้เส้น กวาด Asia Low', tone: 'warn',
          html: 'ราคาแทงทะลุเทรนไลน์ลงไปกวาด Asia Low เข้า H1 FVG แล้วปิดกลับขึ้นมา = sweep ยังไม่เข้า รอ MSS ' + TJR.ui.chip(CHIP.tl) },
        { at: mss + 1, title: 'MSS ขึ้นบน M1 ทิ้ง FVG', tone: 'ok',
          text: 'ราคาดีดทะลุ high ย่อยตัวล่าสุด = MSS ขึ้น ทิ้ง FVG ขาขึ้นไว้' },
        { at: entry, title: 'Buy ที่ FVG (ไม้ทดลอง)', tone: 'ok',
          text: 'ราคาย่อแตะ FVG แล้วยืนได้ Buy SL ใต้ low ที่กวาด (12/16 SL แค่ ~10 จุด) TP ที่ Asia High ข้างบน' },
        { at: be, title: 'ทดลองเท่านั้น: London มักไปไม่ไกล', tone: 'warn',
          text: 'ราคาขึ้นไปแล้วย้อนกลับมาเกือบ breakeven London เป็นแบบนี้บ่อย จด MFE (ไปได้ไกลสุดกี่ R ก่อนกลับ) liquidity ใกล้สุดถึงไหม และนับไม้ที่กลับมา breakeven ครบ ~20 ไม้ค่อยตั้ง TP จาก median MFE' },
        { at: end, title: 'TP: Asia High (≈ +' + r + 'R)', tone: 'ok',
          text: 'ไม้นี้วิ่งถึง high ข้างบน (12/16 ≈ +8R อ่านจากกราฟ) แต่ไม้เดียวยังสรุปอะไรไม่ได้' }
      ];
      return { data: b.data(), overlays: overlays, steps: steps,
               verdict: { ok: true, text: 'London ยังไม่เล่นจริง: ใช้ระบบเดิม sweep → MSS → FVG แต่เก็บสถิติ MFE ก่อน ~20 ไม้' } };
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
