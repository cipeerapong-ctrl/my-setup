# My Setup — the trading system (content source)

Every page of this project takes its teaching content from THIS file. Nothing else is invented.
Copy is Thai, plain and casual, short sentences a beginner gets in one read; trading terms stay English
(high, low, sweep, liquidity, MSS, BOS, FVG, IFVG, bias, session, SL, TP, H1, H4, M1, M5).
Not investment advice: the site is the owner's own study notes.

## Source tags
- **TJR** — from TJR's videos; show a chip linking the moment:
  - main clip `https://youtu.be/Vulini8xbB0?t=<s>` (label `▶ MM:SS`)
  - playlist clip #1 `https://youtu.be/TEp3a-7GUds?t=<s>`, #2 `https://youtu.be/hBnD6T1M4w8?t=<s>`,
    #5 `https://youtu.be/L4xz2o23aPQ?t=<s>`, #? minor-high `https://youtu.be/4sRDnVmLcMk?t=200`
    (label `▶ #<n> MM:SS`)
- **วิธีของผม** — the owner's own method (badge `วิธีของผม`). Daily to Daily, QM, cross-TF zone check,
  trendline bias, M1-only entry (no M5 wait), London experiment are all วิธีของผม.

Known chips:
| fact | chip |
| --- | --- |
| trade toward untouched liquidity | main 46:30 → `Vulini8xbB0?t=2790` |
| trendline liquidity: price runs the stops under/over a trendline | main 42:00 → `Vulini8xbB0?t=2520` |
| sweep first, wait for the open's fake move to finish | #5 03:20 → `L4xz2o23aPQ?t=200` |
| stop at 10:30 ET | #5 05:17 → `L4xz2o23aPQ?t=317` |
| same size every trade | #2 10:42 → `hBnD6T1M4w8?t=642` |
| EQ 0.5 premium / discount | #1 29:58 → `TEp3a-7GUds?t=1798` |
| TJR's own entry: M5 break → pull back to EQ or FVG → M1 turn | #1 29:27 `?t=1767`, #1 31:53 `?t=1913` |
| breaking a minor high alone is not enough | `4sRDnVmLcMk?t=200` (label `▶ #? 03:20`) |
Anything not in this table that would need a source: badge `คลิปไม่ได้ระบุ` (e.g. fib 0.618/0.786, SMT).

## The system "TJR-M1 + bias" in 5 steps (ขั้น 0–4)

**ขั้น 0 · Storyline (วิธีของผม)** — before bias, ask 3 questions on the big TF (Daily/H4/H1):
1. ราคาเพิ่งแตะอะไรบน TF ใหญ่? (FVG, IFVG, แนวรับแนวต้าน/RS, liquidity ที่ค้าง) จดว่าเป็นโซนของ TF ไหน
2. แตะแล้วโครงสร้างเบรกไหม? ทิศของการเบรก = bias
3. ไปไหนต่อ? หาโซนของ TF เดียวกันในทิศนั้นเป็นเป้าใหญ่
Core rule: **ราคาเริ่มวิ่งจากโซนของ TF ไหน มักไปหยุดที่โซนของ TF เดียวกัน (Daily to Daily)**.
Example 12/16: H4 down trend → ราคาขึ้นมาชน H4 RS + LQ บน H1 → เปิด NY กวาด London High → Sell.
Write one line per trade: "เริ่มจาก [โซน + TF] → เป้า [โซน + TF]".

**ขั้น 1 · Bias** — H1/H4 structure + trendline. Unclear (trendlines disagree / H1 triangle) → no trade.
Bias = direction of the break that came after price touched the big-TF zone.

**ขั้น 2 · เลือกโซน (วิธีของผม)** only when several zones stack. **A single FVG needs no fib: enter it** (owner, 2026-12-18 real trade).
1. Fib the leg: Sell only in premium (above 0.5), Buy only in discount (below 0.5). 0.5 = EQ (TJR chip #1 29:58).
2. Go up one TF, mark the support/resistance.
3. Drop to the small TF: if the marked line lines up with a small zone (QM, minor S/R) → the zone is good.
4. In practice at entry: **IFVG stacked on FVG = enough to enter.**

**ขั้น 3 · เข้า** (NY open, 09:30–10:30 ET; best window 09:35–10:00 ET):
1. Wait for the **sweep** of a session high/low (Asia High/Low, London High/Low, NY High/Low, previous day) at the open.
   วิธีของผม: any minor high/low formed during the London session also counts; swept then turning = valid
   (backtest 5/26 Buy, real 12/18 Buy).
2. M1 **MSS** (ICT) = BOS then CHoCH (SMC): after the sweep, price breaks the last swing the other way.
3. Enter at the **FVG** the MSS leg left, or the **IFVG** (an FVG the other way that got broken through).
4. SL above the sweep high (Sell) / below the sweep low (Buy). Fixed size every trade.
Owner differs from TJR: does not wait for M5; M1 MSS then FVG/IFVG (วิธีของผม). TJR's own: chips #1 29:27 / 31:53.
**Counted break = sweep (x) first, then the break.** A break with no sweep before it does not count
(a minor-high break alone is not enough, chip `4sRDnVmLcMk?t=200`).

**ขั้น 4 · ออก** — TP at the next untouched liquidity (main 46:30). Split: TP1 = nearest session
high/low (e.g. London Low), TP2 = the next pool (Asian Low / swing point SP H1). Set SL and TP when
the order is placed, then **do not touch them** until the trade ends.

## 5 hard rules (กฎห้ามละเมิด)
1. bias ไม่ชัด (เทรนไลน์บอกคนละทาง / H1 เป็นสามเหลี่ยม) → ไม่เทรด
2. กดสวนฝั่งที่เขียนไว้ → ห้าม
3. ไม่มี sweep → ไม่เข้า
4. เกิน 10:30 ET → ปิดชาร์ต (#5 05:17)
5. stop ทุกไม้ ขนาดเท่ากันทุกไม้ ห้ามเพิ่มล็อตหรือขยับ SL ระหว่างไม้ (#2 10:42)

## Pre-trade checklist (ติ๊กก่อนกด)
- [ ] ขั้น 0 storyline: แตะโซนอะไร TF ไหน → เป้าโซน TF เดียวกัน
- [ ] ขั้น 1 bias ชัด ฝั่งเดียว เขียนไว้แล้ว
- [ ] ขั้น 2 อยู่ฝั่งถูก (Sell = premium, Buy = discount) ถ้ามีหลายโซนซ้อน · FVG ที่เดียวข้ามได้
- [ ] ขั้น 3 มี sweep แล้วค่อย MSS ตอนนี้ยังไม่เกิน 10:30 ET
- [ ] ขั้น 3 จุดเข้า FVG / IFVG, SL หลัง sweep, ขนาดเท่าเดิม
- [ ] ขั้น 4 TP1 / TP2 ที่ liquidity ตั้งแล้วห้ามแตะ

## Scenarios (the library)
Each has an id, group, side, what to see, the verdict, which rule, and real trades to show.
Real-trade images live in `assets/img/trades/` (names below). Groups: `go` ควรเข้า, `nogo` ไม่ควรเข้า,
`manage` ระหว่างถือไม้, `london` ทดลอง.

### go — ควรเข้า
- **G1 ไม้ตำรา: กวาด high ตอนเปิด → MSS → FVG (Sell)** — H1 ขาลง. 09:30 ราคาพุ่งเคลียร์ London High,
  09:35–09:40 หลุด low ย่อย (MSS) ทิ้ง FVG ขาลง, ย่อขึ้นมาแตะ FVG เข้า Sell, SL เหนือ high ที่กวาด,
  TP1 London Low, TP2 Asian Low. Trades: forward 12/15 (`ft-2026-12-15-sell-h1.png`, `ft-2026-12-15-sell-entry.png`,
  `ft-2026-12-15-sell-after.png`, `ft-2026-12-15-sell-tp2.png`: entry 26,188.18 ≈09:32 ET, SL 26,223.70, TP1 ≈26,037
  +4.3R ≈09:50, TP2 25,951.34 +6.7R ≈10:12), 12/16 NY trade 1 (`ft-2026-12-16-sell-ny-t1.png`: entry 26,055.74 09:45,
  SL 26,080.16, TP 25,933.65 09:57, +5.0R).
- **G2 IFVG (Sell)** — ตอนเปิดราคาขึ้นไปกวาด high ชน H1 FVG, ทิ้ง FVG ขาขึ้นตอนขึ้น, แล้วราคาร่วงทะลุ FVG
  ขาขึ้นนั้นลงไป = IFVG; ย่อกลับขึ้นมาแตะ IFVG เข้า Sell. Trade: backtest 4/7 (`bt-2026-04-07-sell-9.png`,
  `-99`, `-999`; +2.98R, entry 09:36).
- **G3 IFVG ซ้อน FVG + storyline ครบ (Sell)** — H4 แนวต้าน reject + H1 FVG + IFVG บน H1; เปิดกวาด high บน M5,
  เข้า Sell หลัง 09:45 ตอนราคาย่อกลับขึ้นมาที่ IFVG ซ้อน FVG. Trade: 5/19 (`bt-2026-05-19-sell-6.png` … `-6666`; +3.5R, 09:49).
- **G4 Trendline liquidity (Buy)** — H1 ขาขึ้นตามเทรนไลน์; low เรียงตามเส้น = liquidity ใต้เส้น. ตอนเปิดราคา
  แทงลงใต้เทรนไลน์กวาด low ของ Asia/London แล้วดีดกลับ, MSS ขึ้น, เข้า Buy ที่ FVG. ห้าม Buy เหนือเส้นพอดี
  (main 42:00). Trade: 11/27 (`bt-2026-11-27-buy-3.png`, `-33`, `-333`; +7.6R).
- **G5 ไม้ที่ 2 ฝั่งเดิม (Sell)** — หลัง TP ไม้แรก ราคาดีดกลับขึ้นไปกวาด NY High อีกรอบ → MSS ลง → เข้า FVG ฝั่งเดิม.
  ถือว่าโอเคเพราะฝั่งเดียวกับ bias แต่ระวังเวลา: 12/16 เข้า 10:27 ก่อนเส้นตายแค่ 3 นาที.
  Trade: 12/16 NY trade 2 (`ft-2026-12-16-sell-ny-t2.png`: entry 26,067.80 10:27, SL 26,113.39, TP 25,901.70 ≈11:02, +3.6R),
  storyline `ft-2026-12-16-sell-ny-h4.png`, `ft-2026-12-16-sell-ny-h1.png`.

### nogo — ไม่ควรเข้า
- **N1 bias ไม่ชัด: H1 สามเหลี่ยม** — high ต่ำลง low สูงขึ้น บีบเข้าหากัน ไม่มีเทรนด์ → ไม่เทรด (กฎ 1).
  Trade: 5/18 (`bt-2026-05-18-buy-x2-1.png` … `-11111`; −2R, Buy x2 at 10:53 and 11:43, also broke rule 4 and re-entered).
- **N2 สวน bias** — H1 ขาลงชัด แต่ M1 มี sweep low + MSS ขึ้นสวยๆ แล้วไปกด Buy → ราคาขึ้นนิดเดียวแล้วลงต่อ (กฎ 2).
  Trades: 4/16 Sell loss (`bt-2026-04-16-sell-4.png`…), 4/23 Sell loss (`bt-2026-04-23-sell-6.png`…) were bias-read errors.
- **N3 เบรก high รอง ไม่มี sweep** — ราคาเบรก minor high ขึ้นไปเฉยๆ โดยไม่มีการกวาด low ก่อน → ไม่นับ (กฎ 3).
  Owner wrote on charts "Break H รอง" (5/18) and "เบรคแต่ H รอง" (4/27, `bt-2026-04-27-buy-7.png`).
- **N4 เลย 10:30 ET** — setup เกิด 10:45 สวยแค่ไหนก็ปิดชาร์ต (กฎ 4). 5/18 entries at 10:53 / 11:43 lost.
- **N5 ผิดฝั่ง premium/discount (2 โซนซ้อน)** — bias ลง ขาลงทิ้ง FVG ไว้ช่วงบน (premium) แล้วก้นขามี FVG ใหม่ (discount).
  มี 2 โซน → กาง fib → Sell ได้แค่ FVG บน. กด Sell ที่ FVG ล่าง → เด้งกลับโดน SL แล้วแตะ FVG บนก่อนลง.
  (FVG ที่เดียวไม่ต้องกาง fib.) วิธีของผม + EQ chip. Drill D10 is the same lesson.
- **N6 Buy เหนือเทรนไลน์พอดี** — กด Buy ตอนราคาแตะเทรนไลน์ ยังไม่กวาด low ใต้เส้น → โดนลากลงไปกวาดก่อน (main 42:00).
  Trade: 5/18.
- **N7 กลับฝั่งแก้มือ** — แพ้ไม้แรกฝั่ง Buy แล้วกลับไปกด Sell ทันทีวันเดียวกัน. Trades: 4/21 Buy loss
  (`bt-2026-04-21-buy-5.png`, `-55`) then 4/21 Sell breakeven (`bt-2026-04-21-sell-b.png`…).

### manage — ระหว่างถือไม้
- **M1 ราคาแกว่งเข้าใกล้ SL แล้วไป TP: ห้ามยุ่ง** — 12/14 real trade (US SPX 500): entry ≈7,113.55, SL 7,129.46
  never hit (high ≈7,126–7,127), price reached TP 7,039.80 ≈11:55 ET (planned ≈+4.6R) but the owner added lots /
  moved SL and lost. Images `real-2026-12-14-sell-entry.png`, `real-2026-12-14-sell-after.png`, `real-2026-12-14-sell-h1.png`.
  Same discipline slips: 5/12 (2 lots), 4/27 (no stop, −2.7R).
- **M2 TP1 / TP2 ที่ liquidity** — TP1 London Low, TP2 Asian Low / SP H1; after TP2 price swept the low and bounced hard
  (12/15). Images 12/15 `-after`, `-tp2`.

### london — ทดลอง (ยังไม่เล่นจริง)
- **L1 London Buy** — 12/16: H1 sweep + MSS up left an H1 FVG; at London open price pierced the rising trendline,
  swept the low, M1 MSS up, Buy at FVG ≈25,976.76 ≈03:02 ET, SL ≈25,966 (~10 pts), TP ≈26,064 ≈04:35 (≈+8R, read off chart).
  Images `ft-2026-12-16-buy-london-h1.png`, `-m5`, `-m1`. Problem found: London often doesn't run far, sometimes
  back to breakeven. Record MFE (furthest R before turning), nearest liquidity and whether reached, breakeven count;
  after ~20 trades set TP from the median MFE.

## Stats (for the home / review page)
- Backtest (FXReplay, 2 accounts, Apr + May 2026 + Nov): 18 setups, 10W 8L ≈ 56%; ≈ +18R total.
  Rule-following trades 7W 1L; rule-broken trades 2W 1BE 7L.
- Entry time: 09:35–10:00 ET 6W 3L ≈ +15.2R (all 3 losses broke a rule); 10:10–10:30 1W 2L ≈ +1.8R; after 10:30 2W 1BE 3L ≈ +0.5R.
- Forward test (NY): 3 trades, 3 wins (12/15, 12/16 ×2), none touched SL/size. London: 1 trade, experimental.
- Real: 2 trades, 1W 1L. 12/14 lost by adding lots / moving SL (plan alone ≈ +4.6R); 12/18 Buy NAS100 won ≈ +5R
  (+20 USD, 0.2 lot), plan followed, TP hit in 9 minutes.
- Habit fixes: never touch SL/size mid-trade; never trade against the written bias.

## Time
Thai time = ET + 12 in winter (EST), ET + 11 in summer (EDT). NY open 09:30 ET = 21:30 Thai (winter).
