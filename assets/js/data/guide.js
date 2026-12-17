/* Charts for the guide page (index.html), one per system step that is not an entry: storyline (ขั้น 0),
   bias (ขั้น 1), zone choice (ขั้น 2). Same shape as a scenario, kept out of the library list:
   TJR.guideCharts.storyline / .bias / .zone. ขั้น 3–4 use library scenario G1. */
(function (global) {
  'use strict';
  var TJR = global.TJR;
  var rt = function (p) { return TJR.util.roundTick(p, 0.25); };
  var G = TJR.guideCharts = {};

  // ---------------------------------------------------------------- ขั้น 0 storyline (H1)
  G.storyline = {
    id: 'guide-storyline', title: 'Storyline: เริ่มจากโซน TF ไหน ไปจบที่โซน TF เดียวกัน',
    build: function () {
      var b = TJR.build({ price: 26050, time: '00:00', date: '2026-12-08', tf: 60, seed: 5, u: 18 });
      var ZH = 26420, ZL = 26360, TH = 25880, TL = 25820;
      b.flow(8, 26180, { max: ZL - 30, min: TH + 40 });
      var hl = b.low(26120, { rise: 2 });
      b.flow(6, 26300, { max: ZL - 10 });
      var lowBeforeTap = b.low(26240, { rise: 2 });
      b.flow(3, 26350, { max: ZH - 5 });
      var tap = b.high(26405, { drop: 2.5 });                 // taps the H4 zone and turns
      b.flow(3, 26300, { max: ZL });
      var brk = b.impulse(3, 26180);                          // breaks the higher low = bias down
      b.flow(4, 26230, { max: 26290 });
      b.flow(10, 25960, { max: 26250, min: TH + 20 });
      var reach = b.sweepDown(TH, 22);                        // reaches the H4 zone below
      b.flow(5, 25960, { min: TL + 10, max: 26060 });
      var end = b.last();
      return {
        data: b.data(),
        overlays: [
          { type: 'box', from: 0, to: end, low: ZL, high: ZH, label: 'H4 RS (โซน TF ใหญ่)', kind: 'ny' },
          { type: 'box', from: 0, to: end, low: TL, high: TH, label: 'H4 support (โซน TF เดียวกัน)', kind: 'ny' },
          { type: 'marker', bar: tap, price: b.get(tap).h, shape: 'down', appearAt: tap },
          { type: 'label', bar: tap, price: b.get(tap).h + 30, text: 'แตะ', appearAt: tap },
          { type: 'bos', price: b.get(lowBeforeTap).l, from: lowBeforeTap, at: brk + 2, dir: 'down', text: 'เบรกลง' },
          { type: 'level', price: TH, from: brk + 2, to: end, kind: 'tp', label: 'เป้าใหญ่', appearAt: brk + 2 }
        ],
        steps: [
          { at: tap - 1, title: '1. ราคากำลังวิ่งเข้าโซนอะไร?', text: 'มาร์คโซนของ TF ใหญ่ไว้ก่อน ตอนนี้ราคาขึ้นไปหาแนวต้าน H4 (RS) จดไว้ว่าเป็นโซน H4' },
          { at: tap + 1, title: '2. แตะแล้ว ราคาทำอะไร?', tone: 'warn', text: 'ราคาแตะโซน H4 แล้วไปต่อไม่ได้ ยังไม่ใช่ bias รอดูว่าโครงสร้างเบรกไหม' },
          { at: brk + 2, title: '3. เบรกโครงสร้าง = ได้ bias', tone: 'ok', text: 'ราคาหลุด higher low ตัวล่าสุดลงมา ทิศของการเบรกคือ bias = Sell' },
          { at: reach, title: '4. ไปไหนต่อ? โซน TF เดียวกัน', tone: 'ok', text: 'เริ่มจากโซน H4 ก็หาเป้าเป็นโซน H4 ด้านล่าง (Daily to Daily, H4 to H4) ระหว่างทางเทรดฝั่ง Sell อย่างเดียว' },
          { at: end, title: 'จดบรรทัดเดียวทุกไม้', text: '"เริ่มจาก H4 RS → เป้า H4 support" จดไปเรื่อยๆ จะเห็นเองว่าคู่ไหนใช้ได้บ่อย' }
        ],
        verdict: { ok: true, text: 'storyline ชัด: bias Sell, เป้าคือโซน H4 ด้านล่าง' }
      };
    }
  };

  // ---------------------------------------------------------------- ขั้น 1 bias (H1)
  G.bias = {
    id: 'guide-bias', title: 'Bias: โครงสร้าง H1 + เทรนไลน์',
    build: function () {
      var b = TJR.build({ price: 26400, time: '00:00', date: '2026-12-09', tf: 60, seed: 9, u: 16 });
      b.flow(3, 26440);
      var h1 = b.high(26480, { drop: 2 });
      b.flow(4, 26330);
      var l1 = b.low(26300, { rise: 2 });
      b.flow(3, 26400, { max: 26420 });
      var h2 = b.high(26430, { drop: 2 });
      b.flow(4, 26240, { min: 26215 });
      var l2 = b.low(26200, { rise: 2 });
      b.flow(3, 26310, { max: 26330 });
      var h3 = b.high(26345, { drop: 2 });
      b.flow(5, 26110, { min: 26100 });
      var l3 = b.low(26090, { rise: 2 });
      b.flow(3, 26200, { max: 26240 });
      var end = b.last();
      var tag = function (i, t, hi) { return { type: 'label', bar: i, price: hi ? b.get(i).h + 22 : b.get(i).l - 22, text: t, pos: hi ? 'above' : 'below', appearAt: i + 1 }; };
      return {
        data: b.data(),
        overlays: [
          tag(h1, 'H', true), tag(l1, 'L', false), tag(h2, 'LH', true), tag(l2, 'LL', false), tag(h3, 'LH', true), tag(l3, 'LL', false),
          { type: 'trend', a: { bar: h1, price: b.get(h1).h }, b: { bar: h3, price: b.get(h3).h }, appearAt: h3 + 1 }
        ],
        steps: [
          { at: l1 + 1, title: 'มาร์ค high / low หลัก', text: 'ดู H1 (หรือ H4) มาร์คจุดกลับตัวหลักๆ ก่อน ยังไม่ต้องตัดสิน' },
          { at: l2 + 1, title: 'High ต่ำลง low ต่ำลง', text: 'LH ตามด้วย LL = โครงสร้างขาลง' },
          { at: h3 + 1, title: 'ลากเทรนไลน์ยืนยัน', tone: 'ok', text: 'ลากเส้นผ่าน high ที่ต่ำลง ถ้าเส้นกับโครงสร้างบอกทางเดียวกัน bias ชัด' },
          { at: end, title: 'เขียน bias ไว้ก่อนเปิดตลาด', tone: 'ok', text: 'วันนี้ Sell ฝั่งเดียว ถ้าเทรนไลน์กับโครงสร้างบอกคนละทาง หรือ H1 บีบเป็นสามเหลี่ยม = ไม่เทรด (กฎ 1)' }
        ],
        verdict: { ok: true, text: 'bias = Sell ห้ามกด Buy วันนี้ (กฎ 2)' }
      };
    }
  };

  // ---------------------------------------------------------------- ขั้น 2 zone (M5)
  G.zone = {
    id: 'guide-zone', title: 'เลือกโซน: premium / discount + IFVG ซ้อน FVG',
    build: function () {
      var b = TJR.build({ price: 26150, time: '07:00', tf: 5, seed: 21, u: 5 });
      b.flow(5, 26185, { max: 26196 });
      var top = b.high(26200, { drop: 1 });
      b.flow(1, 26190, { max: 26196 });
      var down = b.impulse(4, 26100);
      var bear = b.fvgs(down - 1, b.last(), 'bear')[0];
      b.flow(4, 26085, { min: 26072 });
      var bot = b.low(26070, { rise: 1 });
      b.flow(4, 26146, { min: 26090, max: 26150 });
      var up = b.impulse(3, rt(bear.high - 3));                // retrace impulse into the bear FVG
      var bull = b.fvgs(up - 1, b.last(), 'bull').pop();
      b.flow(2, rt(bear.high - 6), { max: bear.high - 1, min: bull.high + 1 });
      var flip = b.impulse(3, rt(bull.low - 14));            // closes through the bull FVG = IFVG
      b.flow(2, rt(bull.low - 4), { max: bull.high - 2 });
      var retest = b.candle(null, rt(bull.low + (bull.high - bull.low) * 0.6), b.close() - 2, rt(bull.low - 6));
      b.flow(10, 26070, { max: bull.low - 3 });
      var end = b.last();
      var eqHi = b.get(top).h, eqLo = b.get(bot).l;
      return {
        data: b.data(),
        overlays: [
          { type: 'eq', from: top, to: bot, low: eqLo, high: eqHi, dir: 'down', appearAt: bot + 2 },
          { type: 'fvg', from: bear.from, to: bear.to, low: bear.low, high: bear.high, dir: 'bear', state: 'respected', stateAt: up + 2, label: 'FVG' },
          { type: 'fvg', from: bull.from, to: bull.to, low: bull.low, high: bull.high, dir: 'bull', state: 'disrespected', stateAt: flip + 1, label: 'FVG ขาขึ้น' },
          { type: 'marker', bar: retest, price: b.get(retest).h, shape: 'down', appearAt: retest }
        ],
        steps: [
          { at: bot + 2, title: 'กางฟิโบขาที่วิ่ง', text: 'ลากจาก high ลงมา low ครึ่งบน = premium (โซน Sell) ครึ่งล่าง = discount (โซน Buy) เส้น 0.5 คือ EQ' },
          { at: up + 3, title: 'ราคาย่อขึ้นมาใน premium', tone: 'ok', text: 'bias ลง ราคาย่อขึ้นมาเกิน 0.5 เข้าโซน premium และชน FVG ขาลงที่ทิ้งไว้' },
          { at: flip + 2, title: 'FVG ขาขึ้นโดนทะลุ = IFVG', tone: 'ok', text: 'ราคาปิดทะลุ FVG ขาขึ้นลงมา กลายเป็น IFVG ที่ซ้อนกับ FVG ขาลงพอดี' },
          { at: retest, title: 'IFVG ซ้อน FVG = เข้าได้', tone: 'ok', text: 'ตอนเข้าจริงใช้แบบย่อ: เจอ IFVG ซ้อน FVG ใน premium ก็เข้าได้เลย ถ้าโซนหลายชั้นซ้อนกัน ขึ้นไปดู TF ใหญ่ 1 ขั้นแล้วเช็กว่าเส้นตรงกับโซนเล็ก (QM / แนวย่อย) ไหม' },
          { at: end, title: 'ผลลัพธ์', text: 'ราคาเคารพโซนแล้วลงต่อ ถ้าราคาอยู่ใน discount แต่อยาก Sell = ผิดฝั่ง ไม่เข้า' }
        ],
        verdict: { ok: true, text: 'Sell เฉพาะใน premium, Buy เฉพาะใน discount' }
      };
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
