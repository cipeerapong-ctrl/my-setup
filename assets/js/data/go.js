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
})(typeof window !== 'undefined' ? window : globalThis);
