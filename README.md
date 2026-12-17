# My Setup

คู่มือระบบเทรดของผม (TJR-M1 + bias) ไว้ทวนตอนลืม และเปิดดูก่อนเทรด
บันทึกฝึกของตัวเอง ไม่ใช่คำแนะนำการลงทุน

## มีอะไรบ้าง
- **คู่มือระบบ** (`index.html`): เช็กลิสต์ก่อนกด (ติ๊กได้ ล้างทุกวัน), กฎ 5 ข้อ, 5 ขั้น storyline → bias → โซน → เข้า → ออก พร้อมกราฟทีละสเต็ป, เวลาเข้าที่ได้ผลดีสุด, ข้อพลาดประจำ
- **คลังสถานการณ์** (`scenarios.html`): ควรเข้า (G), ไม่ควรเข้า (N), ระหว่างถือไม้ (M), London ทดลอง (L) แต่ละแบบมีกราฟทีละสเต็ปและภาพไม้จริง
- **ฝึกตัดสินใจ** (`practice.html`): กราฟหยุดตรงจุดตัดสินใจ ตอบก่อนแล้วค่อยเฉลย

## เปิดใช้
ต้องเปิดผ่าน local server (เบราว์เซอร์ไม่ยอมโหลดบางอย่างจาก `file://`):
```
python -m http.server 8790 -d D:/All-Websites/my-setup
```
แล้วเปิด http://localhost:8790

## ทดสอบ
`node tests/check.mjs` สร้างกราฟทุกอันแล้วตรวจ: แท่งเทียนถูกต้อง, FVG เป็น gap จริง, สเต็ปเรียงตามเวลา, ภาพไม้จริงมีไฟล์

## โฟลเดอร์
```
index.html, scenarios.html, practice.html   หน้า
assets/css/        app.css (ทั้งเว็บ) + css ของแต่ละหน้า
assets/js/core/    ns, rng, sessions, gen (จากเว็บ TJR Liquidity), build.js (สคริปต์แท่งเทียน), ui.js (nav, คลัง, stepper)
assets/js/chart/   ตัววาดกราฟ canvas (จากเว็บ TJR Liquidity)
assets/js/data/    go.js, nogo.js, manage.js (สถานการณ์), guide.js (กราฟหน้าคู่มือ), drills.js (ข้อฝึก)
assets/js/pages/   สคริปต์ของแต่ละหน้า
assets/img/trades/ ภาพไม้จริง (bt- แบ็กเทสต์, ft- forward test, real- พอร์ตจริง)
docs/system.md     เนื้อหาระบบ: แหล่งเดียวของทุกข้อความในเว็บ
tests/check.mjs    ตัวตรวจ
```

## เพิ่มสถานการณ์ใหม่
1. เขียนเรื่องลง `docs/system.md` ก่อน
2. เพิ่ม `TJR.lib.add({...})` ใน `assets/js/data/` ตามแบบ G1 ใน `go.js`
3. ภาพไม้จริงใส่ `assets/img/trades/` แล้วรัน `node tests/check.mjs`

## ออนไลน์
- เว็บ: https://cipeerapong-ctrl.github.io/my-setup/ (GitHub Pages จาก branch `master` โฟลเดอร์ราก)
- repo: https://github.com/cipeerapong-ctrl/my-setup (public ทั้งโค้ด ภาพไม้จริง และ `docs/system.md`)
- แก้ไฟล์แล้ว commit + push ขึ้น `master` เว็บจะอัปเดตเองในราว 1 นาที ไฟล์ `.nojekyll` ทำให้ GitHub เสิร์ฟไฟล์ตามที่เป็น
