# Atlaslog — Development Log

> อัปเดตล่าสุด: 2026-12-24 (รอบ 95 — ✅ SHIPPED: สัปดาห์บน Home เริ่มวันจันทร์ · รอบ 94 — ✅ SHIPPED: เอาการ์ด 1RM PROGRESSION ออกจาก Home · รอบ 93 — ✅ SHIPPED: เซ็ต ×0 = MISS ไม่นับ + เสนออัปเดต 1RM ตอน Finish · รอบ 92 — ✅ SHIPPED: แก้ Edit Program ไม่ขึ้นในวันที่มี layout · รอบ 91 — ✅ SHIPPED: Add Exercise เลือกสัปดาห์ได้เอง W1…Wn · รอบ 90 — ✅ SHIPPED: Home เน้น Today session + ปุ่ม LV เล็ก · รอบ 88 — ✅ SHIPPED: Coach เห็น Level/Tier/Achievements ของนักกีฬา · รอบ 89 — ✅ SHIPPED: ปิด 🔴 sync data-loss 4 ตัว · รอบ 85 — ✅ SHIPPED: Program tag + programCompletions · รอบ 86–87 — ✅ SHIPPED: Achievements engine + UI · รอบ 84 — ✅ SHIPPED: History Calendar สรุปรายสัปดาห์ + Top set total · รอบ 83 — ✅ SHIPPED: หน้า 1RM SBD Total + Baseline + Total Log/โน้ต · รอบ 82 — ✅ SHIPPED: Body Composition ใช้ SMM / Body Fat Mass (kg) · รอบ 81 — ✅ SHIPPED: Home ข้ามโปรแกรมที่ Pause · รอบ 80 — ✅ SHIPPED: เพิ่มวันอาทิตย์ (Sun) · รอบ 79 — ✅ SHIPPED: หน้าแก้ไขโปรแกรมแบบรายสัปดาห์ · รอบ 78 — ✅ SHIPPED: แก้ Phase ถูกเขียนทับตอน Edit โปรแกรม · รอบ 77 — ✅ SHIPPED: Import Excel บันทึกเป็น Draft · รอบ 76 — ✅ SHIPPED: Responsive · รอบ 75 — PLANNED: Gamification EXP/Level/Tier)
>
> 📘 คู่มือ Coaching: `docs/coaching-guide.md`

---

## 2026-12-24 — รอบ 95 (✅ SHIPPED, deploy main `4906435`): สัปดาห์บนหน้า Home เริ่มวันจันทร์

ปิดข้อ 🟢 ในตาราง `📌 งานค้าง` — สถิติสัปดาห์บน Home นับ **อาทิตย์→เสาร์** มาตลอด ขณะที่โปรแกรม + ปฏิทิน History นับ **จันทร์→อาทิตย์** ตั้งแต่รอบ 80
→ ซ้อมวันอาทิตย์ไปตกสัปดาห์ถัดไปบน Home · SBD TOTAL (WEEK) ไม่ตรงกับ TOP SET TOTAL ใน History (ค้างจาก "ไม่ทำรอบนี้" ของรอบ 93)

### ทำอะไร
- `lib/utils.ts` — `startOfWeek(d = new Date())` = จันทร์ 00:00 local (สูตร `(getDay() + 6) % 7` เดียวกับ `monthWeeks` ใน `historyCalendar.ts`)
- ใช้ร่วม 3 จุดบน Home: **SBD TOTAL (WEEK)** (`DashboardPage.tsx` `sbdTotal`) · กราฟ volume/run รายวัน (`weeklyVolume`) · วงแหวนแคลอรี่ (`weeklyCalories` ใน `lib/calories.ts`)
- ป้ายแกนกราฟเปลี่ยนเป็น `M T W T F S S` เอง (label มาจาก `d.getDay()` ของแต่ละวัน ไม่ได้ hardcode ลำดับ)
- `historyCalendar.ts` — ลบ comment "weeklyVolume/weeklyCalories are Sunday-first — the app is split on this" (ไม่จริงแล้ว)

### ผลกระทบ (จัดการแล้ว)
- ไม่แตะ `DAY_SHORT[getDay()]` ใน `DashboardPage` (`todayReminder` / `restInfo`) — นั่นคือ map เลขวัน → ชื่อวัน ไม่ใช่จุดเริ่มสัปดาห์
- ไม่มีข้อมูลเก็บไว้ → ไม่ต้อง migration · ผลเห็นทันที: session วันอาทิตย์ย้ายไปนับรวมสัปดาห์ก่อน (ตามโปรแกรม)

### verify
- `pnpm test` = **411 / 26 files** (+1: `weeklyVolume.test.ts` ล็อก `MTWTFSS` + อาทิตย์เป็นวันสุดท้าย/วันนี้ · เทสต์เดิมเลื่อน index ตามสัปดาห์ใหม่ + เช็ค run วันอาทิตย์ก่อนหน้า/จันทร์ถัดไปไม่ถูกนับ)
- `pnpm build` ผ่าน · ESLint ผ่าน
- ยังไม่ได้เปิดดูหน้า Home จริง — ควรเช็ค: แกนกราฟ M→S · วันนี้ไฮไลต์ถูกช่อง · SBD TOTAL (WEEK) เท่ากับ TOP SET TOTAL ของสัปดาห์นี้ใน History

---

## 2026-12-24 — รอบ 94 (✅ SHIPPED, deploy main `1bdf90a`): เอาการ์ด 1RM PROGRESSION ออกจากหน้า Home

ผู้ใช้ถามว่าทำไมการ์ด 1RM PROGRESSION ไปโผล่ที่หน้า Home → การ์ดนี้มีมาตั้งแต่รอบ 39 แต่ซ่อนไว้จนกว่าท่าใดท่าหนึ่งจะมี 1RM ที่บันทึกพร้อมวันที่ ≥ 2 ครั้ง
(`liftSeries.some(s => s.manual.length >= 2)`) · รอบ 93 ทำให้ Finish เพิ่ม entry `'จากการซ้อม'` ลง `oneRMHistory` → ข้อมูลถึงเกณฑ์ การ์ดจึงขึ้นมา · ผู้ใช้สั่ง **เอาออกจาก Home เลย**

### ทำอะไร
- `DashboardPage.tsx` — ลบการ์ด sparkline + `liftSeries` / `hasOneRMTrend` · ลบ import `OneRMSparkline` / `buildLiftSeries` / `IconTrendingUp` · เลิกดึง `oneRMHistory` จาก `useAppStore`
- กราฟ 1RM ยังเข้าได้ทางเดิม: Profile → การ์ด **Personal 1RM** → `/one-rm`

### verify
- `pnpm build` ผ่าน · ESLint ผ่าน
- ยังไม่ได้เปิดแอปดูหน้า Home จริง (เปลี่ยนแค่ลบการ์ด)

### ไม่ทำรอบนี้
- **ไม่ลบ `components/charts/OneRMSparkline.tsx`** — ตอนนี้ไม่มีที่ไหนเรียกใช้แล้ว แต่เก็บไว้เผื่อหน้าโค้ช (`components/charts/*` ออกแบบให้ใช้ซ้ำได้ตั้งแต่รอบ 39) · ถ้าลบภายหลัง → แก้รายการไฟล์ใน `CLAUDE.md` ด้วย (ยังเขียนว่า "Compact 1RM line (Dashboard)")

---

## 2026-12-23 — รอบ 93 (✅ SHIPPED, deploy main `b5ec295`): เซ็ต ×0 = MISS ไม่นับเป็นเซ็ต + ซ้อมยก single ได้ → เสนออัปเดต Personal 1RM ตอน Finish

ผู้ใช้ซ้อม Bench 105×1 แล้วลอง 107.5 ไม่ขึ้น → ใส่ **107.5 × 0** แล้วติ๊ก เพื่อบันทึกว่าลองยกแล้ว แต่ Home **SBD TOTAL (WEEK)** ขึ้น Bench 107.5
สาเหตุ: `DashboardPage.tsx` เอา max weight จากทุกเซ็ต `done` ไม่เช็ค `r > 0` (การ์ดสัปดาห์ใน History `weekTopSets` กรองอยู่แล้ว → 2 หน้าไม่ตรงกัน)
ผู้ใช้ขอเพิ่ม: ซ้อมยกได้หนักกว่า 1RM → อัปเดต Personal 1RM · เลือก **ถามตอน Finish (ติ๊กไว้ให้)** + **นับเฉพาะ single จริง** (ไม่ใช้ e1RM) · ×0 **ไม่นับเป็นเซ็ต แต่เก็บใน History**

### ทำอะไร
- `lib/sessionStats.ts` — `isLiftedSet(s)` = `done && w > 0 && r > 0` (`done` = "ลองยกแล้ว", lifted = "ยกได้") · `liftedSetCount(session)` (มี `exercises` → นับ lifted, ไม่มี → fallback `setCount`) · `pickTopSet` เลือกจาก lifted เท่านั้น (export แล้ว)
- ×0 ไม่นับ: SBD Total บน Home · TOP marker (`SessionCard`, `SessionDetailPage`) · "ครั้งก่อน" ถ้ามีแต่ miss → แสดง `MISS` · จำนวน sets (`SessionCard` / `SessionDetailPage` / coach `AthleteDetailPage` / `FinishReview`) · `setCount` ที่ save (`useAppStore.finishWorkout` → `set_count`) · EXP ต่อเซ็ต (`exp.ts`) · achievements: `realSessions` (มีแต่ miss = ไม่ใช่วันซ้อม) · `muscleGroupsByWeek` · `pl.self-aware`
- UI: เซ็ต ×0 แสดง **MISS** สี `--danger` ใน FinishReview / SessionCard / SessionDetailPage
- `lib/oneRM.ts` → `trainingOneRMCandidates(exercises, personalOneRMs)` (pure): ต่อท่า S/B/D (`SBD_IDS`) เอา single หนักสุดที่ `done && r === 1 && w > 1RM` → `{ lift, weightKg, from }`
- `FinishReview.tsx` — block **NEW 1RM — อัปเดต Personal 1RM?** เหนือ SESSION DATE · ติ๊กไว้ให้ เอาออกได้ · `onConfirm(dateYmd, oneRMs)`
- `LoggerPage.tsx` — หลัง `finishWorkout` สำเร็จ → `addOneRMEntries` (`source: 'test'`, `note: 'จากการซ้อม'`) · วันนี้ใช้เวลาปัจจุบัน / ย้อนหลังใช้ `isoFromYMD` (เที่ยงวัน)

### ผลกระทบ (จัดการแล้ว)
- **ไม่ต้อง migration**: `one_rm_records.source` มี check `('manual','test')` (`SUPABASE_SETUP.md:341`) → ใช้ `'test'`
- session เก่าที่มี ×0 → จำนวนเซ็ตแสดงถูกทันที (derive จาก `exercises`) · `set_count` เก่าใน DB ไม่แก้
- ปุ่ม Confirm เปิดเมื่อมีเซ็ตติ๊ก (attempted) ไม่ใช่ lifted → session ที่มีแต่ miss ยัง save ลง History ได้
- entry 1RM วันนี้ stamp เวลาปัจจุบัน ไม่ใช่เที่ยงวัน — กันกรณีแก้ 1RM ที่ /one-rm ตอนบ่ายแล้ว entry ซ้อม (เที่ยง) ไม่ถูก promote
- backdate → `addOneRMEntries` promote เฉพาะ entry ใหม่สุด → ไม่ทับ 1RM ปัจจุบัน
- **1RM โปรแกรมแยกจาก Personal** (ผู้ใช้ยืนยัน): `ProgramSetupSheet` บังคับกรอก 3 ท่า > 0 → `resolveCalcRMs` ใช้ค่าโปรแกรมเสมอ · กรอกในโปรแกรมสูงกว่า Personal → โปรแกรมคิดจากค่านั้น, Personal ไม่เปลี่ยน, Finish เทียบกับ Personal เท่านั้น
- ไม่เปลี่ยน: แถบความคืบหน้าตอนซ้อม (`workoutSetProgress`, header Logger) ยังนับเซ็ตติ๊ก = "ผ่านเซ็ตนี้แล้ว"

### verify
- `pnpm test` = **410 / 26 files** (+ `isLiftedSet`/`pickTopSet`/`liftedSetCount` ใน `sessionStats.test.ts` · `trainingOneRMCandidates` 4 เคสใน `oneRM.test.ts` · ×0 ไม่ได้ EXP ใน `exp.test.ts` · session มีแต่ miss ไม่ใช่ workout ใน `achievements.test.ts`) · `pnpm build` ผ่าน · ESLint ผ่าน
- **ยังไม่ได้ click-through e2e** (ต้อง login) — ควรทดสอบ: Home SBD Total ขึ้น Bench 105 · การ์ด History ของ session เมื่อวานเซ็ตลด 1 + เห็น MISS · ซ้อม 105×1 + 107.5×0 → Finish เห็น "1 sets" + NEW 1RM (ถ้า 105 > Personal) → Confirm → /one-rm มีจุดใหม่ โน้ต "จากการซ้อม"

### ไม่ทำรอบนี้
- ช่วงสัปดาห์ของ SBD Total บน Home ยังเป็น **อาทิตย์→เสาร์** (History ใช้ จันทร์→อาทิตย์ ตั้งแต่รอบ 80) — กราฟ volume ในการ์ดเดียวกัน (`weeklyVolume`, `utils.ts`) ก็ อาทิตย์→เสาร์ ต้องเปลี่ยนพร้อมกัน ไม่งั้นการ์ดเดียวมี 2 สัปดาห์
- ไม่เสนอ 1RM จาก e1RM ของเซ็ตหลาย rep (ผู้ใช้เลือก single จริงเท่านั้น)
- ไม่เพิ่ม `OneRMSource = 'training'` (ต้องแก้ check constraint) — ใช้ `'test'` + note แทน

---

## 2026-12-18 — รอบ 92 (✅ SHIPPED, deploy main `8597a9c`): แก้ Edit Program แล้วหน้า week ไม่เปลี่ยน (วันที่มี layout ของวัน)

ผู้ใช้แก้ week 5 ใน Edit Program แล้ว บันทึกสำเร็จ (หน้า edit เห็นค่าใหม่) แต่หน้า week ยังแสดงของเดิม
สาเหตุ: วันที่เคยกด Edit จากหน้า week (`DayEditSheet`) มี layout ทั้งวันเก็บใน `customAccessories[program][week][day]` และ `resolveDayExercises()` ยึด layout นั้นเป็นหลัก ท่า main จึงเปลี่ยนตาม (อ่านสดจากโปรแกรมเสมอ) แต่ accessory ที่ **เพิ่ม** ใน editor ไม่ขึ้น · ที่ **ลบ** ยังค้าง · ที่ **เปลี่ยนท่า** ยังแสดงแบบเก่า · `updateCustomProgram` เดิม prune เฉพาะวันที่ถูกลบทั้งวัน
ผู้ใช้เลือกแบบ **Merge** (ไม่ใช่ reset layout ทิ้ง)

### ทำอะไร
- `lib/dayLayout.ts` → `reconcileDayLayout(oldDay, newDay, stored)` (pure): จับคู่แถวเก่า→ใหม่ด้วย `id` จริงก่อน แถวไม่มี id ใช้ `sameRow` · เดิน `stored` ตามลำดับ: แถวที่มาจากโปรแกรมเก่า → แทนด้วยแถวใหม่ (หรือทิ้งถ้า editor ลบ) · แถวที่ผู้ใช้เพิ่มเอง (`ax…`) คงไว้ · แถวใหม่ใน editor แทรกต่อจากเพื่อนบ้านในโปรแกรม · payload legacy (ไม่มี main) แปลงผ่าน `resolveDayExercises` ก่อน
- `store/useProgramStore.ts` `updateCustomProgram`: หลัง `pruneNested` ไล่ทุก layout ของโปรแกรม → merge เฉพาะวันที่ `exercises` เปลี่ยน (JSON compare) วันอื่นไม่แตะ
- `DayEditSheet.tsx` + `WeekDays.tsx`: ปุ่ม **รีเซ็ตตามโปรแกรม** (prop `programExercises`) โชว์เฉพาะวันที่มี layout → ใช้กู้วันที่ค้างอยู่แล้วก่อน fix (re-save ใน editor ไม่ช่วยเพราะไม่มี diff)

### ผลกระทบ (จัดการแล้ว)
- แถวโปรแกรมที่ผู้ใช้เคยลบออกจาก layout จะ**ไม่**กลับมาเองหลัง edit (แทรกเฉพาะแถวที่ไม่มีคู่ในโปรแกรมเก่า) — เจอจาก test ระหว่างทำ
- key ของแถวไม่มี id (`exerciseId|name|i`) index เลื่อนได้ → match ด้วย `sameRow` แทน

### verify
- `pnpm test` = **400 / 26 files** (+8 ใน `lib/dayLayout.test.ts`, ไฟล์ใหม่ `store/updateProgramLayout.test.ts`) · `pnpm build` ผ่าน · ESLint ผ่าน
- e2e 390px ด้วย fake Supabase (route ใน Playwright ไม่แตะบัญชีจริง): หน้า week เพิ่ม Leg Curl → Edit Program ลบ RDL / Row 5 sets / เพิ่ม Leg Press → หน้า week ถูกครบ + Leg Curl ยังอยู่ · ปุ่มรีเซ็ตขึ้นเฉพาะวันที่มี layout กดแล้วตรงโปรแกรม · 0 console errors
- ยังไม่ได้ทดสอบ: ลากเรียงลำดับใน e2e (drag อัตโนมัติไม่ติด — unit test ครอบ) · การ์ด Today บน Home (วันทดสอบเป็นวันพัก แต่ใช้ `resolveDayExercises` ตัวเดียวกัน)
- ⚠️ ข้อมูลผู้ใช้ week 5 บน prod: ต้องกด "รีเซ็ตตามโปรแกรม" → Save ในวันที่ยังไม่ตรงเอง

### ไม่ทำรอบนี้
- ไม่ migrate layout ที่ค้างอยู่แล้วอัตโนมัติ — แยกไม่ออกว่าแถวที่หายจาก layout คือผู้ใช้ลบเองหรือ editor เพิ่มทีหลัง → ให้ผู้ใช้กดรีเซ็ตเอง

---

## 2026-12-08 — รอบ 91 (✅ SHIPPED, deploy main `618eab9`): Add Exercise / Running เลือกสัปดาห์ได้เอง (W1…Wn + ทุกสัปดาห์)

เดิม sheet Add Exercise / Add Running ในหน้า Create/Edit Program มีแค่ 2 ตัวเลือก `เฉพาะ W{n}` / `ทุกสัปดาห์ (N)` · ผู้ใช้ขอให้เลือกสัปดาห์เองได้หลายสัปดาห์ เช่นโปรแกรม 6 สัปดาห์ เลือก W1, W3, W5 หรือกด "ทุกสัปดาห์" ทีเดียว
แก้ไฟล์เดียว `features/programs/CreateProgramPage.tsx` · `addExerciseToWeeks()` (`lib/programDraft.ts`) รับ `weekIdxs[]` อยู่แล้ว → ไม่แตะ lib

### ทำอะไร
- **`PickResult`** → `{ weeks: number[]; rows: StructuredExercise[] }` (rows[i] ลง weeks[i]) · `addPicked` เรียก `addExerciseToWeeks(d, res.weeks, day, res.rows, day.focus)` ทางเดียว
- **`WeekSelector` (ใหม่, ใช้ร่วม 2 picker)** — ปุ่ม `ทุกสัปดาห์ (N)` เต็มแถว (กด = เลือกครบ · กดซ้ำ = กลับเหลือสัปดาห์ปัจจุบัน) + grid ชิป `W1…WN` toggle ทีละอัน · ชิปสุดท้ายเอาออกไม่ได้ (ไม่มีทางเลือก 0 สัปดาห์) · default = สัปดาห์ที่เปิดอยู่ · ซ่อนถ้า `weeks <= 1` (weekly program)
- **ExercisePicker** — `showWeekly = isPLMain && sel.length > 1` · ตาราง Set/Rep/%/RPE แสดงเฉพาะแถวสัปดาห์ที่เลือก label `W{n}` (array `wSets/wReps/wPct/wRpe` ยัง index ตามเลขสัปดาห์จริง) · **Fill %** = `base + step × (wi − sel[0])` → นับระยะสัปดาห์จริง (W1/W3/W5 ที่ 70 +5 → 70/80/90) ไม่ใช่ลำดับที่เลือก
- ปุ่มยืนยัน `Add to W{n}` / `Add to {k} weeks` (เดิม `Add to Day`) · helper `addLabel` + `chipStyle`

### ผลกระทบ (จัดการแล้ว)
- ส่ง `day.focus` เสมอ → สัปดาห์ที่ยังไม่มีวันนั้นได้วันใหม่ชื่อ focus เดียวกัน (เดิมทำเฉพาะโหมด "ทุกสัปดาห์")

### verify
- `pnpm build` ผ่าน (163 modules) · ESLint ผ่าน · `pnpm test` 391 / 25 ผ่าน
- e2e 390px (fake Supabase ผ่าน `context.route`, ไม่มี write ถึงบัญชีจริง) โปรแกรม 6W Powerlifting: Lat Pulldown → W2+W4 เท่านั้น ✅ · ชิปสุดท้ายถอดไม่ได้ ✅ · Back Squat MAIN W1/W3/W5 Fill 70/5 → 3×10·70% / 5×10·80% (แก้ set W3) / 3×10·90% ✅ · "ทุกสัปดาห์" toggle 6 ↔ 1 ✅ · Running 5 km W1+W6 ✅

### ไม่ทำรอบนี้
- "เพิ่มวันทุกสัปดาห์" (AddDay sheet) ยังเพิ่มทุกสัปดาห์ที่ไม่มีวันนั้น — ไม่ได้ขอ

---

## 2026-12-07 — รอบ 90 (✅ SHIPPED, deploy main `27962c7`): ปรับ layout หน้า Home — Level เป็นปุ่มเล็ก · เน้น Today session

รอบ 87 วาง `LevelHeroCard` ไว้บนสุดของ Home → ของที่ใช้ทุกวันถูกดันลง · ผู้ใช้ขอให้ Home เน้น **Today session + dashboard**
ส่วน Level ย่อเป็นปุ่มเล็กขวาบน แสดงแค่เลข กดแล้วค่อยไป Achievements · ผู้ใช้เลือกเอง 3 ข้อ: pill "LV n" · การ์ดวันพักเล็ก ๆ · Today เป็นการ์ดหลัก

### ทำอะไร
- **`features/achievements/LevelPill.tsx` (ใหม่)** — ปุ่ม `LV {exp.level}` สูง 44px เท่า `btn-icon` · พื้น `var(--accent-grad)` · `aria-label="Level n · Achievements"` → `/achievements` · วางข้างกระดิ่งใน header (`display:flex gap 8`)
- **`DashboardPage.tsx`** — เอา `LevelHeroCard` ออกจาก Home (component ยังใช้ที่ `/achievements` + coach view) · ลบ `heroName` / `username` / `user` ที่ไม่ใช้แล้ว
- **การ์ด Today = การ์ดหลัก** (`card` แทน `card-tight`) · แถวบน `TODAY'S SESSION` + `{program.name} · W{n}` · ชื่อวัน 22px · ตัดอีโมจิ 🗓️ · รายการท่า logic เดิม (`PREVIEW_ROWS`, `structuredWeight`, label) แค่ตัด indent + ฟอนต์ 12→13 · แถววิ่งบนวันยกคงเดิม · **ปุ่ม `btn-primary` เต็มความกว้าง "▶ START WORKOUT"** (`handleStartToday` เดิม) · วันวิ่งล้วน = การ์ดเดียวกัน ปุ่ม "LOG RUN" → `todayRunHref` · หัวการ์ดยังกดไปหน้า week
- **การ์ดวันพัก** (`restInfo` memo) — แสดงเมื่อมี `activeProgramInfo` แต่ `todayReminder === null` · วันนี้มี day และ `done` → `✅ DONE TODAY` · นอกนั้น `😴 REST DAY` · บรรทัดสอง `ถัดไป: {Day} · {focus}` / `ครบสัปดาห์นี้แล้ว` · ทั้งการ์ดไปหน้า week
- **`lib/programStatus.ts` · `nextOpenDay(week, todayShort, statusOf)`** — วันแรก**หลังวันนี้**ตาม `DAY_ORDER` (จ.→อา.) ที่ยังไม่ `isSettled` · ไม่ข้ามสัปดาห์ (สัปดาห์หน้าเป็นงานของ `pickActiveWeek`)

### ผลกระทบ (จัดการแล้ว)
- ไม่มีโปรแกรม active (paused / upcoming / ไม่มีเลย) → ไม่มีการ์ด today/rest · การ์ด paused/upcoming/CTA เดิมทำงานเหมือนเดิม
- skipped วันนี้ → นับเป็น REST DAY (ไม่มีหัวแยก)
- Desktop `.r-cols`: ซ้าย = Today + Stats + 1RM · ขวา = program cards + shortcuts (โครงเดิม)

### verify
- `pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` = **391 / 25 files** (+4 `nextOpenDay`: ลำดับ จ.→อา. แม้ days เก็บสลับ · ข้าม done/skipped · อาทิตย์อยู่ท้าย · ไม่คืนวันนี้/วันก่อนหน้า)
- **e2e dev + Supabase จำลอง** (`context.route`, ไม่แตะบัญชีจริง, วันนี้ = จันทร์) โปรแกรม custom จำลอง 3 แบบ:
  - วันซ้อม 390/768/1280px: การ์ด Today บนสุด ไม่มี hero · START WORKOUT → `/workout` มีท่าของวัน · หัวการ์ด → `/programs/custom-e2e/week/w1` · แถววิ่ง LOG → `/runs?day=…`
  - วันวิ่งล้วน → ปุ่ม LOG RUN → `/runs?day=custom-e2e/w1/mon`
  - วันพัก → `REST DAY · ถัดไป: Tue · Upper Body` · ซ้อมเสร็จแล้ว → `DONE TODAY · ถัดไป: Wed · Upper Body` · ไม่มีโปรแกรม → ไม่มีการ์ด, หน้าไม่แหว่ง
  - pill `LV n` = เลขบน `/achievements` · กดแล้วไปหน้านั้น · 0 console errors
  - ⚠️ ทริค e2e: browser profile ของ Playwright MCP **เก็บ localStorage ข้ามรอบ** + หน้าเก่าที่เปิดค้างเขียน store กลับหลัง `localStorage.clear()` → โหลดแรกได้ข้อมูลรอบก่อน (เห็น LV 3 หลอก) · ล้างแล้ว `goto` ใหม่จึงนิ่ง
- **ยังไม่ได้ดูบนมือถือจริงหลัง deploy**

### ไม่ทำรอบนี้
- ไม่ข้ามไปหาวันซ้อมของสัปดาห์หน้าในการ์ดวันพัก (ขึ้น "ครบสัปดาห์นี้แล้ว" แทน)
- ไม่แก้ปัญหาที่เห็นระหว่างทาง (มีมาก่อน): ไอคอน HOME ใน nav ยังไฮไลต์ตอนอยู่หน้า coach · stats card สัปดาห์เริ่ม อา. (`weeklyVolume` / SBD total) ขณะที่โปรแกรมเริ่ม จ.

---

## 2026-12-07 — รอบ 89 (✅ SHIPPED, deploy main `500cd50`): ปิด 🔴 sync data-loss 4 ตัว

ปิดข้อ 🔴 ในตาราง `📌 งานค้าง` (เปิดมาตั้งแต่รอบ 30, 2026-07-13) · re-verify กับโค้ดก่อนลงมือแล้ว ทั้ง 4 ตัวยังเปิดจริง ·
frontend ล้วน **ไม่แตะ schema / ไม่ต้องรัน SQL** (upsert/delete ตาม `id` อยู่แล้ว ส่งซ้ำไม่เพี้ยน)

### ทำอะไร
- **(a) op ที่ enqueue ระหว่าง flush หาย** — `lib/syncQueue.ts` · `QueueEntry` มี `qid` (`crypto.randomUUID`) · entry เก่าที่ไม่มี `qid` ได้ id ใหม่แล้ว**เขียนกลับทันที** (ไม่งั้นอ่านรอบถัดไปได้ id คนละตัว) · จบ flush = อ่านคิวจริงอีกรอบแล้วลบเฉพาะ `qid` ที่ส่งสำเร็จ แทน `writeQueue(remaining)` ทับทั้งก้อน
- **(b) op ตอนไม่มี session ไปโผล่บัญชีคนถัดไป** — เก็บ `atlas:v1:last-user` (`rememberUser()` เรียกตอน sign-in + ใน `flushQueue`) · `enqueue(op, null)` → ใช้ `lastUser()` แทน (13 call site ไม่ต้องแก้) · flush ส่งเฉพาะ `userId === currentId` · entry `null` ค้างเก่า → **ยกให้ user คนก่อนหน้า** ถ้ามี, ถ้าไม่เคยมีใครถูกบันทึก (รันโค้ดนี้ครั้งแรก/เครื่องใหม่) → คนที่ login อยู่รับไป 1 ครั้ง (= พฤติกรรมเดิม) · เลือกทางนี้แทนการทิ้ง เพราะเกือบทั้งหมดคือ session หลุดของเจ้าของเครื่อง
- **(c) debounce timer ยิงหลัง sign-out** — `store/useProgramStore.ts` · แยก `sendStateSnapshot()` + export `cancelStateSync()` / `flushStateSync()` · `signOut()` = ส่ง snapshot ที่ค้าง**ทันทีก่อน** logout (ตอน session ยังอยู่) แล้ว cancel · handler `SIGNED_OUT` ก็ cancel (token หมดอายุ / logout แท็บอื่น)
- **(d) load ทับข้อมูลที่ยังไม่ขึ้น cloud** — `store/useAuthStore.ts` · `syncThenLoad()` = `rememberUser` → `await flushQueue()` → `await loadUserData()` (เดิมยิงพร้อมกันไม่ await) · หลัง fetch: `pendingOps(userId)` + `applyPending()` ซ้อน op ที่ยังค้างทับของ cloud ทุก collection (sessions · custom_programs · body_metrics · runs · one_rm_records · custom_exercises; upsert แทน/เพิ่มตาม id, delete ตัดออก, ตามลำดับคิว) + `byDateDesc` · มี `program-state-upsert` ค้าง → ไม่เอา `program_state` / bio / personal 1RM จาก cloud มาทับ · `dataLoadedFor` ยัง set ท้าย `loadUserData` = หลัง overlay แล้ว (toast รอบ 87 ไม่เด้งจากข้อมูลครึ่ง ๆ)
- **เพิ่มจาก e2e:** `flushing = true` ย้ายไป**ก่อน** `await getUser()` — เดิม `init()` + `SIGNED_IN` เรียก flush พร้อมกันแล้วผ่าน guard ทั้งคู่ → POST ซ้ำ 2 รอบ (ไม่เสียหายเพราะ upsert แต่เปลือง)

### ผลกระทบ (จัดการแล้ว)
- flush ที่กำลังวิ่งอยู่ (เช่นจาก event `online`) → `await flushQueue()` ใน `syncThenLoad` คืนทันที → load ต่อเลย · ไม่หาย เพราะ entry ที่ in-flight ยังอยู่ในคิวจน `finally` → ถูก overlay
- หน้าแรกหลัง login รอ flush ก่อน → ปกติคิวว่าง = ไม่ต่าง

### verify
- `pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` = **383 / 24 files** (+15: `lib/syncQueue.test.ts` 11 · `store/stateSync.test.ts` 4) · ใช้ in-memory `localStorage` จาก `src/test/setup.ts` (stub ทับเองไม่ได้ — `Cannot redefine property`) + `vi.mock('./supabase.js')`
- mutation check: ใส่ `writeQueue(snapshot)` แบบเก่ากลับ → เทสต์ (a) fail ตามคาด
- **e2e ในแอปจริง (dev + Playwright) ด้วย Supabase จำลอง** — `context.route(/supabase\.co\//)` ตอบทุก request เอง (fake session ใน `sb-<ref>-auth-token`, ไม่มีอะไรถึงบัญชีจริง) 3 โหมด online / writes-fail / offline:
  - (d) cloud มี 1 session → writes-fail → Finish → reload: session ใหม่**ยังอยู่**บนจอ + ค้างในคิว · online → reload: POST ก่อน GET, ขึ้น cloud, คิวว่าง
  - (c) แก้ state แล้ว `signOut()` ทันที → POST `program_state` (user ถูก) **ก่อน** `/auth/v1/logout`, คิวว่าง
  - (b) session หลุด → `addRun` → entry เป็นของ U1 · U2 login: ไม่ส่ง, U2 ไม่เห็น run · U1 กลับมา: ส่งในชื่อ U1, คิวว่าง
  - (a) ไม่ได้ทดสอบใน browser (จับจังหวะยาก) — unit test ครอบแล้ว
  - ⚠️ ทริค e2e: หลัง logout หน้าอยู่ `/login` ซึ่ง**ไม่ mount AppShell → ไม่เรียก `init()`** → reload ไม่ restore session · ต้อง `goto('/')` · state ข้าม `browser_run_code_unsafe` เก็บที่ `page.context().__fake` (globalThis ไม่ persist)
  - revert expose store ใน `main.tsx` แล้ว (`git diff` ว่าง)
- **ยังไม่ได้ทดสอบกับ Supabase จริง** — หลัง deploy: DevTools Offline → log เซ็ต + Finish → Online → เซ็ตยังอยู่, `atlas:v1:sync-queue` ว่าง

### ไม่ทำรอบนี้
- Finish **ตอนออนไลน์** พอดีจังหวะที่กำลังโหลดหลัง login → session หายจากจอจนเปิดแอปครั้งถัดไป (cloud ไม่หาย) — หายากมาก
- flush ส่ง snapshot `program_state` เก่าที่ค้างคิวทับ snapshot ใหม่ที่ส่งตรงไประหว่าง flush (มีมาก่อน, หายาก)
- conflict ข้ามเครื่อง (last-write-wins) · local store ไม่ล้างตอนสลับบัญชีถ้า cloud ของบัญชีใหม่ไม่มีแถว `program_state` — นอกขอบเขต
- ข้อมูลที่อาจผิดไปแล้วใน Supabase จาก (b)/(c) ในอดีต — หาอัตโนมัติไม่ได้ ตรวจรายกรณีถ้ามีคนแจ้ง

### ถัดไป
- ทดสอบ offline กับ Supabase จริง 1 ครั้งบน production (ยังไม่ได้ทำ)
- ~~แล้วต่อ **รอบ 88**~~ ✅ ship แล้ว `7a11f16` (ดูในหัวข้อรอบ 85–88)

---

## 2026-12-04 — รอบ 85–88 (รอบ 85 ✅ SHIPPED `9d32da9` · 86 ✅ `644982c` · 87 ✅ `7d105bf` · 88 ✅ `7a11f16` 2026-12-07): Achievements / EXP / Level — แผนลงมือ

ต่อจาก**รอบ 75** (แนวคิด) + spec เต็มใน **`docs/achievements-design.md`** (§10 ตัดสินใจครบแล้ว `eeb661f`) · แตกเป็น 4 รอบ แต่ละรอบ ship ได้เองไม่ทำแอปพัง · ลำดับ: ฐานข้อมูล/tag → engine (pure + test) → UI → coach

### รอบ 85 — Program tag + `programCompletions` (ฐาน)
- `lib/programKind.ts` (ใหม่, pure) · `programTags(program) → ('powerlifting'|'hybrid'|'fitness')[]` ตามตาราง §1.1 (`programType` + มีแถว `SBD_IDS` + มี**สัปดาห์**ที่มีทั้ง running และยก) · weekly routine → `[]`
- badge tag แทน `GENERAL` / `POWERLIFTING` เดิม: Programs · Program Overview · หน้า Coach (+ filter ในคลังโปรแกรม ถ้าไม่บาน)
- type `ProgramCompletion { programId, name, kinds: ('pl'|'hybrid')[], completedAt }` → `packages/shared/src/types.ts`
- `useProgramStore` · state `programCompletions` (append-only) + `recordCompletion()` เรียกใน `setDayStatus` เมื่อ `isProgramComplete` เปลี่ยน false → true · **backfill** ตอน hydrate: โปรแกรมที่จบอยู่แล้วแต่ยังไม่มีแถว → จดให้ (ครั้งเดียว ไม่ซ้ำ) · `restartProgram` / `removeCustomProgram` **ห้าม**ลบแถว
- sync: `syncQueue.ts` `program-state-upsert` เพิ่ม `program_completions` · hydrate ใน `useAuthStore.ts` (บรรทัด ~127 ข้าง `program_meta`)
- **Supabase (รันเอง ไม่มากับ git push):** `alter table public.program_state add column if not exists program_completions jsonb not null default '[]';` → จดลง `SUPABASE_SETUP.md` · ⚠️ **ต้องรัน SQL ก่อน deploy** ไม่งั้น upsert มีคอลัมน์ที่ไม่มีอยู่ → sync program_state พังทั้งแถว
- test: `programTags` ครบ 4 แถว + วิ่งล้วน + ยก/วิ่งคนละสัปดาห์ (ไม่ hybrid) + คนละวันในสัปดาห์เดียวกัน (hybrid) + weekly · Restart/ลบโปรแกรมแล้วแถวยังอยู่ · backfill ไม่ซ้ำ · จบซ้ำหลัง Restart = แถวใหม่
- **สถานะ (2026-12-04): ✅ SHIPPED `9d32da9`** · SQL `program_completions` **รันบน Supabase แล้ว** (ผู้ใช้ยืนยัน Success) · `lib/programKind.ts` (`programTags` / `programTagText` / `completionKinds` / `missingCompletions`) · `components/ProgramTagPills.tsx` ใน Programs (2 การ์ด, แถว tag `flexWrap` แล้วเพราะ HYBRID ล้นที่ 390px) + Program Overview · Coach เปลี่ยน `GENERAL`/`POWERLIFTING` เป็น `programTagText` · store: จดตอน false → true ใน `setDayStatus` · `setProgramState` = **union** กับ local (append-only) แล้ว `backfillCompletions()` · **ไม่ backfill ตอน localStorage rehydrate** (จะ upsert blob local ทับ cloud ก่อนโหลดเสร็จ) · ไม่ทำ filter ตาม tag ในคลังโปรแกรม
  - verify: build/lint ผ่าน · `pnpm test` = **323 / 19 files** (+19: `programKind.test.ts`, `store/programCompletions.test.ts`) · dev ต่อ Supabase จริง: badge แสดงถูก (Hybrid Powerlifting Sumo = POWERLIFTING + HYBRID, weekly ไม่มี tag) · upsert `program_state` พร้อม `program_completions` → **200**, sync queue ว่าง · ยังไม่ได้เห็นการจดจริงตอนจบโปรแกรมบนจอ (มี unit test)

### รอบ 86 — Engine (pure, ยังไม่มี UI)
- `lib/achievementConfig.ts` · **ตัวเลขทุกตัวอยู่ที่นี่ที่เดียว** เรียงตามแถวใน `docs/achievements-thresholds.xlsx` (เกณฑ์ขั้น · EXP ต่อระดับ · EXP sources + cap · สูตร Level · ช่วง Tier)
- `lib/achievements.ts` · นิยาม achievement เป็นข้อมูล (id `<หมวด>.<ชื่อ>.<ระดับ>` เช่น `fit.sessions.silver` — **ไม่ใช้ตัวเลขใน id**) + ฟังก์ชันวัดค่า · `evaluateAchievements(data) → { id, category, tier, value, nextTarget, unlocked }[]` · `unlockedCategories(completions)` · หมวดที่ล็อกยังคำนวณเบื้องหลัง (ปลดแล้วได้ย้อนหลัง)
- `lib/exp.ts` · `computeExp(data)` = (ก) จากการซ้อม (cap ต่อ session/run/สัปดาห์ + **400/วัน**) + (ข) จาก achievement **เฉพาะหมวดที่ปลดแล้ว** · แยกยอดตาม 4 Pillars · `levelFromExp()` (`200 + 50×(L−1)`, max 99) · `tierFromLevel()`
- input `AchievementData = { history, runs, oneRMHistory, bodyMetrics, programs, progress, completions }` — ใช้ได้ทั้งฝั่งผู้ใช้และ coach
- reuse: `buildLiftSeries` (PR, `lib/oneRM.ts`) · `startOfTrainingWeek` / `isProgramComplete` (`lib/programStatus.ts`) · `getExercise` → muscleGroup (`lib/utils.ts`) · `latestWeightKg` (`lib/calories.ts`) · สัปดาห์ จ.→อา.
- test **อ่านเกณฑ์จาก config** (ไม่ hardcode): ทุก achievement มีเคส ยังไม่ถึง / พอดี / เกิน · cap ต่อวัน · streak ข้ามเดือน/ปี · ข้อมูลว่าง = Lv1 0 EXP · หมวดล็อกไม่ให้ EXP (ข) · ไม่เคยชั่ง → Relative Strength / Strong & Fast `locked: 'needs-bodyweight'`
- ship ได้ทันที (ไม่มีอะไรบนจอเปลี่ยน)
- **สถานะ (2026-12-04): ✅ SHIPPED `644982c`** · ไม่ต้องรัน SQL
  - ไฟล์: `lib/achievementConfig.ts` (`ACHIEVEMENT_SPECS` 32 รายการ · `RULES` = พารามิเตอร์ "ปรับได้" ใน xlsx · `TIER_EXP` · `EXP` · `LEVEL` · `ATHLETE_TIERS`) · `lib/achievements.ts` (`evaluateAchievements` + helper ที่ EXP ใช้ร่วม: `realSessions` / `realRuns` / `weekKey` / `streakByWeek` / `trainedDayRefs` / `trainedWeeks` / `prEvents` / `muscleGroupsByWeek`) · `lib/exp.ts` (`trainingExp` / `achievementExp` / `levelFromExp` / `tierFromLevel` / `computeExp`) · types `AchievementProgress` / `ExpSummary` / `AchievementCategory` / `AchievementTier` / `AchievementLock` / `ExpPillar` ใน shared
  - ตีความ/ตัดสินใจระหว่างทำ: **"ทำวันในโปรแกรมครบ" / "ครบทั้งสัปดาห์" / Peak Week นับจาก session+run ที่มี dayRef** ไม่ใช่ `progress` → กด Restart แล้ว EXP ไม่หาย และ skip ไม่ได้ EXP · **cap 400/วัน ใช้กับ grant รายวันเท่านั้น** (session / run / วันในโปรแกรม / PR / ชั่งน้ำหนัก) — โบนัสรายสัปดาห์และจบโปรแกรมมี cap ของตัวเอง · PR = e1RM ใหม่ (`prDaysByLift`) **หรือ** 1RM test ที่สูงกว่าครั้งก่อน, ค่าแรกเป็น baseline, ≤ 1/ท่า/สัปดาห์ · Plate Club / Total = ค่าสูงสุดใน `oneRMHistory` · Relative Strength ใช้น้ำหนักตัวที่ชั่ง**ใกล้วันเทสต์ที่สุด** · Competition Reps นับเฉพาะ `SBD_IDS` · session ที่ไม่มี set ติ๊กไม่นับเป็น workout
  - `ProgramCompletion.skipPct` (ใหม่, optional) — จดตอนจบโปรแกรม ใช้กับ Iron Discipline · แถวที่จดในรอบ 85 ไม่มีค่านี้ → อ่านจาก `progress` ถ้ายังอยู่ ไม่งั้นไม่นับ
  - verify: build/lint ผ่าน · `pnpm test` = **359 / 21 files** (+36: `achievements.test.ts`, `exp.test.ts` — อ่านเกณฑ์จาก config ทั้งหมด) · ในเบราว์เซอร์: บัญชี dev ไม่มีข้อมูล → Lv1 0 EXP ถูก · ข้อมูลจำลอง 600 session / 250 run / 3 ปี → **49 ms**, Lv 87 Legend
  - ⚠️ ข้อสังเกตสำหรับจูน: ข้อมูลจำลองที่น้ำหนักขึ้นทุก session ได้ PR ทุกสัปดาห์ทุกท่า → Mastery สูงมาก (~52k) · คนจริงจะมี plateau แต่ถ้าดู Level สูงเกินไปหลังลองใช้ ลด `EXP.pr` ก่อน

### รอบ 87 — UI
- `/achievements` (ใหม่, `router.tsx`) · 3 แท็บ Fitness / Powerlifting / Hybrid · แต่ละรายการ: ขั้นที่ได้ + progress ไปขั้นถัดไป ("Mileage 78 / 100 km") · ยังไม่ได้ = `status-locked` · แท็บหมวดที่ล็อก: แม่กุญแจ + "จบโปรแกรม Powerlifting 1 โปรแกรมเพื่อปลดล็อก" + ปุ่มไป Programs + รายการเทา/เบลอเป็นตัวอย่าง · น้ำหนักตัวไม่มี → "ล็อก · ชั่งน้ำหนักใน Profile เพื่อปลดล็อก"
- Dashboard hero card: avatar + `LV. N` + Tier + EXP bar → กดไป `/achievements`
- Profile: 4 Pillars 2×2 + Tier Roadmap (DESIGN.md §6.2–6.3)
- toast ปลดล็อก หลัง Finish workout / บันทึก run / บันทึก 1RM / จบโปรแกรม · เทียบกับ `seenAchievements` (localStorage key ใหม่ เช่น `atlas:v1:seen-achievements`) · ปลดหมวด = toast รวมอันเดียว ("🔓 ปลดล็อกหมวด Powerlifting · ได้ 4 achievements +1,350 EXP")
- **ครั้งแรกที่เปิดฟีเจอร์** (ยังไม่มี key) → หน้าสรุปเดียว "ประวัติของคุณได้ Lv X · ปลดล็อกแล้ว N achievements" แล้วตั้ง seen = ทั้งหมด (ไม่เด้ง toast ทีละอัน)
- responsive 390 / 768 / 1280 (`.r-grid` สำหรับรายการ achievement)
- **สถานะ (2026-12-04): ✅ SHIPPED `7d105bf`** (push พร้อมรอบ 86) · ไม่ต้องรัน SQL
  - ไฟล์ใหม่: `hooks/useAchievements.ts` (memo `evaluateAchievements` + `computeExp` จาก store ทั้งหมด จุดเดียว) · `lib/achievementSeen.ts` (`diffSeen` / `loadSeen` / `saveSeen` · key **ต่อ user** `atlas:v1:seen-achievements:<uid>` = `{ ids, categories, level }`) · `lib/achievementFormat.ts` (label/สี tier · pace `m:ss` · ชม./ตัน/km 1 ตำแหน่ง · ×BW 2 ตำแหน่ง · `progressToNext` รองรับ pace ที่น้อยกว่าดีกว่า) · `features/achievements/` = `AchievementsPage` · `LevelHeroCard` · `ExpPillars` · `TierRoadmap` · `AchievementToaster` · icon ใหม่ `IconTrophy` / `IconFlame` / `IconLock` · CSS `.exp-track/.exp-fill` (gradient + glow + หัวหมุด, easing `cubic-bezier(0.16,1,0.3,1)`) · `.ring-pulse` · `.ach-toast` · `.ach-locked`
  - แก้: `useAuthStore` เพิ่ม **`dataLoadedFor`** (ตั้งท้าย `loadUserData`, reset ตอน sign out) → toast/หน้าสรุป**รอจนข้อมูล cloud ของ user นี้โหลดเสร็จ** ไม่งั้นจะ diff กับ store ว่าง/ของบัญชีอื่นแล้วประกาศทุกอย่างเป็นของใหม่ · `AppShell` mount toaster (ไม่ mount ในหน้า `/workout` → diff ตอนกลับออกมา) · route `/achievements` · Dashboard: hero card บนสุดคอลัมน์ซ้าย · Profile: badge `Lv. N` บน avatar + ส่วน `EXP · <TIER>` (Pillars 2×2 + Roadmap) ก่อน LIFETIME
  - ตัดสินใจระหว่างทำ: toast ไม่ผูกกับ action (Finish/บันทึก run/…) แต่ **diff ทุกครั้งที่ค่าเปลี่ยน** → ครอบทุกทางที่ได้ achievement · ได้ใหม่ > 3 ขั้นพร้อมกัน = toast รวม "ได้ N achievements ใหม่" · level ขึ้น = toast `Level up!` (ลงไม่เด้ง) · seen = ค่าปัจจุบันเสมอ → เสียแล้วได้คืนจะเด้งอีกครั้ง · ขั้นในหมวดที่ล็อกไม่นับเป็น "ได้แล้ว" จนปลดหมวด → toast รวม `🔓 ปลดล็อกหมวด …` · แท็บที่ล็อกแสดง progress จริงแบบเทา (`.ach-locked`) · ตัวนับบนแท็บ = ขั้นที่ได้ / ขั้นทั้งหมด (ladder = 4, special = 1) · ข้อความน้ำหนักตัวชี้ไปหน้า **Body** (`/body`) ไม่ใช่ Profile เพราะชั่งที่นั่น · Pillar bar = สัดส่วนเทียบ pillar ที่มากสุด (ไม่ใช่เป้า) · ไม่ทำ tab active บน BottomNav (ยังติด HOME)
  - verify: build/lint ผ่าน · `pnpm test` = **368 / 22 files** (+9: `achievementSeen.test.ts` — diff ครั้งแรก / ไม่มีอะไรใหม่ / ปลดหมวด / รวม toast / level up-down / format) · dev 390/768/1280 ด้วยข้อมูลจำลอง in-memory (dynamic import store ใน dev browser, **ไม่ผ่าน action ที่ sync**, ล้างทิ้งแล้ว): hero Lv 23 Steel · toast ปลดหมวด Powerlifting +200 EXP → Level up · แท็บ Hybrid ล็อก + ปุ่ม Programs · Pace `5:40 / 5:30 นาที/km` · Relative Strength = ลิงก์ชั่งน้ำหนัก · Profile Pillars + Roadmap (current pulse) · ลบ seen key → sheet "Lv. 23 (Steel) · ปลดล็อกแล้ว 14" · 0 console error
  - ⚠️ ข้อมูลจำลองไม่ได้ใส่ `isMain` → PR = 0 (ตรงตาม `prDaysByLift` เดิม ไม่ใช่บั๊ก) · ยังไม่ได้เห็น toast จากการ Finish workout จริงบนบัญชีจริง

### รอบ 88 — Coach เห็น Level / Tier / Achievements ของนักกีฬา
- ⚠️ **เช็คแล้ว (2026-12-04):** coach อ่าน `sessions` / `custom_programs` / `body_metrics` / `program_state` / `one_rm_records` ของนักกีฬาได้แล้ว (RLS ใน `SUPABASE_SETUP.md`) แต่ **ไม่มี policy ให้อ่าน `runs`** → หมวด Hybrid ฝั่ง coach จะผิด
- **Supabase:** เพิ่ม policy `coach reads athlete runs` (แบบเดียวกับ body_metrics — ลูกศิษย์ active)
- `coachApi.ts` · `getAthleteRuns()` + `getAthleteOneRMs()` (ยังไม่มีฟังก์ชัน) · `getAthleteState()` select เพิ่ม `program_completions` (ตอนนี้ select แค่ `bio, personal_one_rms`)
- `AthleteDetailPage` · การ์ด Level + Tier + EXP bar + รายการที่ปลดแล้ว (ใช้ component จากรอบ 87 แบบ read-only) · ไม่มี toast ฝั่ง coach
- **สถานะ (2026-12-07): ✅ SHIPPED `7a11f16`** (+ docs `5c5a711`) · SQL `coach reads athlete runs` **รันบน Supabase แล้ว** (ผู้ใช้ยืนยัน Success) → จดเป็น **§2n** ใน `SUPABASE_SETUP.md`
  - `lib/coachApi.ts` · `getAthleteRuns()` / `getAthleteOneRMs()` (map เหมือน `loadUserData`) · `getAthleteState()` select `bio, personal_one_rms, progress, program_completions` → คืน `AthleteState` (ไม่มีแถว = ค่าว่าง ไม่พัง)
  - `hooks/useAchievements.ts` · แยก **`buildAchievementsView(data)`** (pure) — `/achievements` กับฝั่ง coach ใช้ตัวเดียว ตัวเลขตรงกันโดยโครงสร้าง · `programs` ต้องรวม `STRUCTURED_PROGRAMS` เอง
  - `features/coach/AthleteAchievements.tsx` (ใหม่) · `LevelHeroCard` (ไม่มี `onOpen`) + บรรทัด ซ้อม/ACHIEVEMENTS EXP + pill 3 หมวด (หมวดล็อก = "ล็อก", ไม่กดได้) + achievement ที่ได้แล้ว **เฉพาะหมวดที่ปลดแล้ว** เรียง special → platinum → … · preview 6 + ปุ่ม "ดูทั้งหมด (N)" / "ย่อ" · ไม่มีชื่อนักกีฬาในหน้า → avatar "A"
  - `AthleteDetailPage.tsx` · `Promise.all` เพิ่ม runs + 1RM · การ์ดอยู่ใต้ LIFETIME · `useMemo` วางก่อน early return (rules of hooks)
  - `AchievementsPage.tsx` · export `AchievementCard`, `onWeigh` optional (ไม่ส่ง = read-only: "ล็อก · ยังไม่เคยบันทึกน้ำหนักตัว" แทนปุ่มไป `/body`) · `categoryCount()` ย้ายไป `lib/achievementFormat.ts` ใช้ร่วมสองหน้า
  - verify: build/lint ผ่าน · `pnpm test` = **387 / 25 files** (+4 `lib/coachApi.test.ts`: map runs/1RM, select คอลัมน์ใหม่, ไม่มีแถว = ค่าว่าง) · **e2e dev + Supabase จำลอง** (`context.route`, ไม่แตะบัญชีจริง) นักกีฬา 4 แบบ ที่ 390px: ครบ = Lv 21 Steel HYBRID 10/31 · **ไม่มี runs** = Lv 18 HYBRID 1/31 (= อาการก่อนมี policy) · ยังไม่จบโปรแกรม = PL/HYBRID ล็อก · ใหม่ = Lv 1 Rookie + "ยังไม่มี achievement ที่ปลดล็อก" · **login เป็นนักกีฬาเอง `/achievements` = ตัวเลขตรงกับ coach ทุกช่อง** · 1280px 2 คอลัมน์ OK · 0 console errors
  - ⚠️ **ยังไม่ได้ทดสอบด้วยบัญชี coach จริงบน production** — ตัวจำลองไม่ตรวจ RLS · ต้องเช็ค: เปิดนักกีฬาที่วิ่ง → HYBRID ไม่เป็น 0 และ Level ตรงกับ `/achievements` ของนักกีฬา

### Verify (เช็คตอนทำจริง)
- [ ] รัน SQL ที่ Supabase **ก่อน** push รอบ 85 และรอบ 88
- [ ] `pnpm build` / lint / `pnpm test` ผ่านทุกรอบ
- [ ] ผู้ใช้ที่จบ `sbd-12w` แล้ว → backfill → หมวด Powerlifting ปลดทันที · กด Restart แล้วยังปลด
- [ ] ลบ run → EXP/Level ลดตาม · หมวดที่ปลดแล้วไม่ล็อกคืน
- [ ] เปลี่ยนตัวเลขใน `achievementConfig.ts` → id ไม่เปลี่ยน, ไม่เด้ง toast ซ้ำ, เทสต์ไม่พัง
- [ ] e2e: ใส่ข้อมูลจำลองแบบ in-memory เท่านั้น (expose store ชั่วคราวใน `main.tsx` → revert) — **ห้าม seed ผ่าน action ที่ sync** เพราะจะขึ้นบัญชีจริง
- [ ] ฝั่ง coach ด้วยบัญชี coach จริง (ดู memory `e2e-auth-gated-pages`) — Hybrid ของนักกีฬาที่วิ่งต้องไม่เป็น 0

### ข้อควรระวัง
- ขึ้นเกณฑ์ทีหลัง → คนที่ไม่ถึงเกณฑ์ใหม่เสีย achievement / Level ลด (ตัดสินใจแล้ว ยอมรับ) · การปลดหมวดไม่ถอย
- `seenAchievements` อยู่ใน localStorage ต่อเครื่อง → เปิดอีกเครื่องอาจเด้ง toast ซ้ำ/หน้าสรุปซ้ำ 1 ครั้ง (ยอมรับได้ v1)
- คำนวณจากประวัติทั้งหมดทุกครั้ง → `useMemo` ผูกกับ history/runs/… · ถ้าช้าบนมือถือ (session หลายร้อย) ค่อย cache ราย-สัปดาห์
- PR จาก row ที่สั่งด้วย RPE มาช้ากว่า row ที่สั่งด้วย % (ดู CLAUDE.md) — ยอมรับ
- session ยกน้ำหนักยังไม่มีปุ่มลบ → "ลบแล้ว EXP ลด" ทดสอบได้แค่ run / 1RM / น้ำหนักตัว

### ไฟล์
- ใหม่: `lib/programKind.ts` · `lib/achievementConfig.ts` · `lib/achievements.ts` · `lib/exp.ts` (+ `.test.ts` ทุกตัว) · `features/achievements/AchievementsPage.tsx` · component hero card / toast / first-time summary
- แก้: `packages/shared/src/types.ts` · `store/useProgramStore.ts` · `store/useAuthStore.ts` · `lib/syncQueue.ts` · `lib/coachApi.ts` · `router.tsx` · `DashboardPage.tsx` · `ProfilePage.tsx` · `ProgramsPage.tsx` / Program Overview / หน้า Coach (badge) · `AthleteDetailPage.tsx` · `SUPABASE_SETUP.md`
- ไม่ทำ: สคริปต์ xlsx → config · หน้า admin แก้เกณฑ์ · เก็บ achievement บน Supabase · push notification ตอนปลดล็อก

---

## 2026-12-04 — รอบ 84 (✅ SHIPPED, deploy main `c83f2e6` `ae33e1f` `07a64ec`): History Calendar — สรุปรายสัปดาห์ + Top set total

ผู้ใช้ขอ: ให้หน้า History Calendar มีสรุปรายสัปดาห์ · ข้อมูลที่เลือก: **ตามแผน done/due + พลาด** และ **sessions / วิ่ง km / PR** (ไม่เอา volume, ไม่เอา Week N/Phase) · รอบแรกทำเป็นการ์ดทุกสัปดาห์ → ผู้ใช้บอกว่า**รก** → เหลือ**การ์ดใบเดียว + ปุ่มเลือกสัปดาห์** (ก่อน ship `c83f2e6`) · ต่อด้วย **TOP SET TOTAL** ของสัปดาห์ (`ae33e1f`) และแก้ให้รวมเฉพาะท่าที่เล่น (`07a64ec`)

### ทำอะไร
- `lib/historyCalendar.ts` · แยกการนับต่อวันของ `monthSummary` เป็น `summarizeDays()` ให้สรุปเดือนกับสรุปสัปดาห์ใช้กฎ adherence ชุดเดียว (ไม่นับวันอนาคต · today นับเมื่อ settled แล้วเท่านั้น) · `monthWeeks()` → `WeekSummary[]` หนึ่งตัวต่อแถว `monthGrid` (จ.→อา.) มี `plannedAhead` / `prCount` / `isCurrent` / `isFuture` / `topSets` / `topSetTotal` · `weekRangeLabel()` → `7–13 DEC` / `30 NOV – 6 DEC`
- `weekTopSets(days, trained)` · เซ็ตหนักสุดที่ `done` (w > 0, r > 0) ของ `squat`/`bench`/`deadlift` ตาม `SBD_IDS` **ไม่สน reps** · **ไม่กรอง `isMain`** (นับน้ำหนักที่ยกจริง) · Total = ผลรวมเฉพาะท่าที่เล่น (1 ท่าก็แสดง) · ไม่มีท่า SBD เลย → `null`
- `features/history/WeekSummaryList.tsx` (ใหม่) · แถว pill เลือกสัปดาห์ (`26–1`, `2–8` …) 6 ปุ่มพอดี 390px (`flex: 1 1 0`) · เปิดมาที่สัปดาห์นี้ถ้าอยู่ในเดือนที่ดู ไม่งั้นสัปดาห์แรก · `HistoryPage` ใส่ `key` ตามเดือน → เปลี่ยนเดือนแล้วรีเซ็ต · การ์ด: สัปดาห์นี้ขอบ accent + ป้าย `สัปดาห์นี้` · อนาคตจาง `ตามแผน N วัน` · สัปดาห์ว่าง `—` · ค่า 0 ไม่แสดง · ส่วน `TOP SET TOTAL` ใต้เส้นคั่น: ตัวเลขรวมใหญ่ + `S 150 · B 102.5 · D —`
- `HistoryCalendar.tsx` · `PRMark` export + รับ `inline` (legend กับการ์ดใช้ตัวเดียวกัน)

### ผลกระทบ (จัดการแล้ว)
- สัปดาห์คร่อมเดือนนับ**ครบ 7 วันจริง** (รวมวันของเดือนข้างเคียง) → ตัวเลขสัปดาห์เดียวกันเท่ากันไม่ว่าดูจากเดือนไหน (มีเทสต์)
- `monthSummary` refactor แล้วเทสต์เดิมผ่านทั้งหมด

### verify
`pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` = **304 tests / 17 files** (+9: `monthWeeks` 4 · `weekRangeLabel` 1 · `weekTopSets` 4) · Playwright 390px + 1280px ด้วยข้อมูลจำลองใน memory (expose store ชั่วคราวใน `main.tsx` แล้ว revert · ไม่ sync): pill เลือกสัปดาห์ทำงาน, สัปดาห์คร่อมเดือนถูก, Top set ครบ 3 ท่า (442.5) / ขาด D แสดงถูก · **ยังไม่ได้เห็นบนจอจริง:** เครื่องหมาย PR ในการ์ด (ข้อมูลจำลองไม่เกิด PR — มี unit test) และ Top set แบบ 1–2 ท่าหลังแก้ `07a64ec` (แก้แค่ logic)

### ไม่ทำรอบนี้
- Volume SBD / e1RM Total รายสัปดาห์ — อธิบายให้ผู้ใช้เทียบแล้ว ผู้ใช้เลือก Top set รวม
- Week N / Phase ของโปรแกรมในการ์ด, volume รวมของสัปดาห์ — ผู้ใช้ไม่เลือก
- แตะแถวปฏิทินเพื่อเลือกสัปดาห์ — ใช้ pill แทน เพราะแตะวันเปิด `DayDetailSheet` อยู่แล้ว

---

## 2026-11-23 — รอบ 83 (✅ SHIPPED, deploy main `98e8173`): หน้า 1RM — SBD Total + Baseline + Total Log พร้อมโน้ต

ผู้ใช้ขอ: อยากเห็น total baseline ในหน้า 1RM → ชี้แจงทีหลังว่าหมายถึง **ในกราฟ PROGRESSION** · จากนั้นขอ**ช่องโน้ต**ที่ SBD TOTAL + **log ตามวันที่**ทุกครั้งที่มี Total ใหม่ · ตัดสินใจ **ไม่ migrate DB** — โน้ต Total เก็บในคอลัมน์ `note` ของ `one_rm_records` ที่ sync อยู่แล้ว

### ทำอะไร
- `lib/oneRM.ts` · `firstOneRMs(entries, fallback)` = ค่าแรกสุดของแต่ละท่า (baseline) · `buildTotalSeries(entries, fallback)` → `TotalPoint[]` (`day`/`date`/`t`/`value`/`delta`/`note`/`entryIds`) หนึ่งจุดต่อ**วัน local** (`ymdOfISO`) — ท่าที่ยังไม่เคยเทสต์ ณ วันนั้นนับที่ค่า baseline ของมัน → จุดแรก = baseline เสมอ · note ของวัน = note ล่าสุดที่ไม่ว่างในวันนั้น
- `OneRMChart.tsx` · `LiftSelection` เพิ่ม `'total'` + pill `TOTAL` (สี `var(--text)` ไม่ใช้ accent) · เส้น total ทึบ + เส้นประแนวนอน `BASELINE xxx` · ไม่ใส่ total ในโหมด ALL (สเกล ~500 kg ทำเส้นรายท่าแบน)
- `useAppStore.ts` · action `setOneRMNote(ids, note)` — เขียน note ลง**ทุกแถว**ของวันนั้นผ่าน `appendOneRMs` (upsert + sync) · ไม่ re-promote `personalOneRMs`
- `OneRMPage.tsx` · การ์ด SBD TOTAL (current จาก `latestOneRMs` / BASELINE จาก `firstOneRMs` / delta) ขึ้นตอน ALL หรือ TOTAL · แถวโน้ตใต้การ์ด (โน้ตของ Total ล่าสุด) + ลิงก์ `Log →` สลับไป TOTAL · โหมด TOTAL แทน HISTORY ด้วย **TOTAL LOG** (ใหม่→เก่า, วันที่ · Total · delta, แถวเก่าสุดติด `BASELINE`, ปุ่มแก้โน้ต) · sheet `Total note` (textarea, max 500)

### ผลกระทบ (จัดการแล้ว)
- "today" entry เก็บ timestamp จริง → S/B/D ที่ log ห่างกันไม่กี่นาทีเคยเป็น 3 จุด → group ตามวัน local แล้ว
- โน้ตเขียนทุกแถวของวัน → ลบ record ท่าใดท่าหนึ่งของวันนั้นโน้ตยังอยู่
- ⚠️ trade-off: ถ้าวันหน้าอยากมีโน้ต**รายท่า** จะปนกับโน้ต Total (ใช้คอลัมน์เดียวกัน) → ต้องแยกตาราง/คอลัมน์ใหม่ตอนนั้น

### verify
`pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` = **295 tests / 17 files** (ไฟล์ใหม่ `lib/oneRM.test.ts` 5 เทสต์: firstOneRMs, total series step, same-day merge + note + delta) · **ยังไม่ได้ click-through e2e** — ควรเช็ค: pill TOTAL ที่ 390px (5 pill ไม่ล้น) · ป้าย BASELINE ไม่ทับจุดสุดท้าย · บันทึกโน้ต → reload/login ใหม่แล้วโน้ตยังอยู่ (ยืนยันว่าคอลัมน์ `one_rm_records.note` มีจริงบน Supabase)

### ไม่ทำรอบนี้
- เส้น baseline ในกราฟรายท่า (SQUAT/BENCH/DEAD) — ผู้ใช้ขอเฉพาะ total
- โน้ตแยกรายท่า / ตาราง total แยก — ไม่จำเป็นตอนนี้ เลี่ยง migration

---

## 2026-11-20 — รอบ 82 (✅ SHIPPED, deploy main `5f249b2` `ab2e9ad`): Body Composition — MUSCLE → SMM, FAT% → Body Fat Mass (kg)

ผู้ใช้ขอ: เปลี่ยนชื่อ MUSCLE เป็น Skeletal Muscle Mass (ย่อ SMM ได้ แต่หัวตาราง History ใช้ชื่อเต็ม) · FAT เป็น Body Fat Mass หน่วย **kg** · ข้อมูลเก่าต้องแปลงได้ · ภายหลังขอให้ยังเห็น **% fat** ด้วย · ตัดสินใจ **ไม่ migrate DB** — ยังเก็บ `body_fat_pct` เหมือนเดิม แปลงเป็น kg เฉพาะตอนแสดง/กรอก (kg = `weightKg × pct / 100` ของแถวเดียวกัน → แถวเก่าแปลงได้ตรงเป๊ะ)

### ทำอะไร
- `lib/bodyMetrics.ts` · เพิ่ม `fatMassKg(e)` / `fatPctFromKg(kg, weightKg)` (คืน `undefined` ถ้าค่าไม่มี/≤0) · `MeasureDef` เพิ่ม `full` · `BODY_MEASURES`: muscle → pill `SMM` / full `SKELETAL MUSCLE MASS` · fat → pill `BODY FAT MASS`, unit `kg`, `get: fatMassKg`
- `BodyPage.tsx` · หัวตาราง History + ปุ่ม filter ใน PROGRESSION ใช้ `m.full` (หัวตารางตัดได้ 2 บรรทัด · ปุ่ม `flexWrap` ขึ้นแถวที่ 2 ที่ 390px) · แถบค่าล่าสุดยังใช้ `SMM` · % fat เป็นบรรทัดเล็กใต้ค่า kg ทั้งแถบค่าล่าสุดและทุกแถว History · `saveHandler` แปลง kg → pct ก่อนเก็บ
- `LogBodyMetricSheet.tsx` · ช่อง `SMM (kg)` / `BODY FAT MASS (kg)` · edit prefill ด้วย kg ที่แปลงแล้ว (2 dp) · บอก % สดใต้ช่อง ("= ไขมัน X% ของน้ำหนักตัว") ไว้จับ kg ที่พิมพ์ผิด
- `ProfilePage.tsx` (การ์ดค่าล่าสุด + ช่องกรอกด่วน) · `coach/AthleteDetailPage.tsx` · เปลี่ยนเป็น SMM / Body Fat Mass kg + % ใต้ค่า · ใช้ `formatNum2` แสดงค่า
- `bodyMetrics.test.ts` · test fat เปลี่ยนเป็น kg + เพิ่มชุด `fatMassKg / fatPctFromKg` (round-trip kg → pct → kg)

### ผลกระทบ (จัดการแล้ว)
- `energy.ts` (Katch-McArdle) ยังอ่าน `bodyFatPct` → BMR เท่าเดิม · sync (`syncQueue.ts`) / hydrate (`useAuthStore`) / `coachApi` ไม่ต้องแตะ
- กราฟ ALL: เส้นส้มเปลี่ยนจาก %Δ ของ fat% เป็น %Δ ของ fat kg — รูปเส้นต่างจากเดิม (ตั้งใจ)
- ค่า kg ที่กรอกถูกเก็บเป็น pct → อาจคลาด float เล็กน้อย แต่แสดง 2 dp จึงไม่เห็น

### verify
- `pnpm test` ผ่าน **290 tests / 16 files** · `pnpm build` ผ่าน · ESLint ผ่าน · ผู้ใช้เปิด dev server ดูแล้ว OK
- ยังไม่ได้ e2e อัตโนมัติที่ 390/768/1280px

### ไม่ทำรอบนี้
- คอลัมน์ `body_fat_kg` ใน Supabase (เก็บ kg ตามที่กรอกเป๊ะ ๆ) — ไม่จำเป็นตอนนี้ ถ้าต้องการค่อยเป็นรอบแยก

---

## 2026-11-15 — รอบ 81 (✅ SHIPPED, deploy main `5ba8aa8`): Home เลือกโปรแกรมจาก "สถานะก่อน วันที่ทีหลัง" (ข้ามโปรแกรมที่ Pause)

บั๊กจากผู้ใช้: เพิ่มโปรแกรมใหม่ + ตั้ง Start Date แล้ว Pause โปรแกรมเก่า → Home ยังโชว์การ์ด "paused" ของโปรแกรมเก่า ไม่โชว์โปรแกรมใหม่ · สาเหตุ: `pickHomeProgram` ตั้งใจเก็บโปรแกรม paused ไว้ในกลุ่ม running ("pausing must not silently promote another") — ซึ่งขัดกับ use case "Pause เก่าเพื่อเริ่มใหม่" · กลับเงื่อนไขเป็น **สถานะก่อน → วันที่ทีหลัง**

### ทำอะไร
- `lib/programStatus.ts` · `pickHomeProgram`: กรอง `metas[id].paused` ออกก่อน แล้วค่อยเลือกตามวันที่เดิม running → upcoming (countdown) → over · fallback ใหม่: ถ้า **ทุก** โปรแกรมที่เปิดอยู่ถูก Pause → คืนตัวที่ `programActivity` ล่าสุดเป็น `kind: 'current'` → Dashboard โชว์การ์ด paused + Resume เหมือนเดิม (ไม่ให้ Home ว่าง)
- `lib/programStatus.test.ts` · แทน test `keeps a paused running program rather than promoting another` (ล็อกพฤติกรรมเก่า) ด้วย 2 test: paused ถูกข้ามแม้โปรแกรมใหม่ยัง upcoming / ช่วงวันที่ทับกัน · ทุกตัว paused → fallback ตัวล่าสุด
- `DashboardPage.tsx` · แก้คอมเมนต์เหนือ `homePick` ให้ตรง logic ใหม่ (ไม่แตะ JSX — เงื่อนไข empty state `!activeProgramInfo && !currentProgram?.paused && !upcomingProgram` ยังถูก)

### ผลกระทบ (จัดการแล้ว)
- ลำดับความสำคัญตอนนี้: โปรแกรมไม่ pause ที่ **over** (เลย endDate) ยังชนะโปรแกรมที่ pause — ตั้งใจ (สถานะมาก่อน)
- หน้า Programs (`groupProgramsByStatus`) ไม่กระทบ — ยังจัดกลุ่ม PAUSED แยกเหมือนเดิม

### verify
- `pnpm test` ผ่าน **286 tests / 16 files** · `pnpm build` ผ่าน · ESLint ผ่าน
- ยังไม่ได้ click-through e2e — ควรเช็ค: Pause โปรแกรมเก่า → Home โชว์ countdown ของโปรแกรมใหม่ (ถ้ายังไม่ถึง Start Date) / การ์ด current (ถ้าถึงแล้ว) · Pause ทุกตัว → การ์ด paused + Resume ยังขึ้น

### ไม่ทำรอบนี้
- SBD Total บน Dashboard (`DashboardPage.tsx:104-111`) ยังนับสัปดาห์ **อาทิตย์–เสาร์** (`getDay()` ตรง ๆ) ไม่ตรงกับรอบ 80 ที่สัปดาห์เป็น จันทร์→อาทิตย์ (`startOfTrainingWeek`) — session วันอาทิตย์ไปตกสัปดาห์ถัดไป · ยังไม่แก้ รอผู้ใช้ตัดสินใจ

---

## 2026-11-13 — รอบ 80 (✅ SHIPPED, deploy main `bbce03f`): เพิ่มวันอาทิตย์ (Sun) เป็นวันเทรนได้

เดิมทั้งแอปออกแบบวันเทรน จันทร์–เสาร์ (`StructuredDay.dayOfWeek` ไม่มี `'Sun'`, อาทิตย์ = วันพัก) · ผู้ใช้ขอให้ "เพิ่มวันทุกสัปดาห์" มี Sun → เพิ่มทั้งชุด · **สัปดาห์นับ จันทร์ → อาทิตย์** (Sun = วันสุดท้ายของสัปดาห์ ไม่ใช่วันแรก)

### ทำอะไร
- `packages/shared/src/types.ts` · `dayOfWeek` เพิ่ม `'Sun'`
- `lib/programStatus.ts` · แยก `DAY_INDEX` (เลข `getDay()` Sun=0 ใช้คำนวณวันที่ใน `dayDate`) ออกจาก `DAY_ORDER` ใหม่ (Mon=1…Sun=7 ใช้เรียงใน `sortDaysByWeekday`) — ถ้าใช้ตัวเดิมเรียง Sun จะขึ้นเป็นวันแรก · `dayDate` ไม่ต้องแก้ (เริ่มจันทร์ → Sun = วันที่ 7 ของ block) · `startOfTrainingWeek` ไม่ต้องแก้ (เริ่มจันทร์อยู่แล้ว) แก้แค่คอมเมนต์
- `lib/excelImport.ts` · `VALID_DAYS` + alias `sun` / `sunday` / `อาทิตย์`
- `CreateProgramPage.tsx` · `WEEKDAYS` มี Sun (dropdown วัน + Add Day + sheet "เพิ่มวันทุกสัปดาห์" ปรับ grid เป็น 7 ช่อง)
- `DashboardPage.tsx` · `DAY_SHORT[0]` จาก `''` → `'Sun'` (การ์ด TODAY'S SESSION วันอาทิตย์)
- `WeekDays.tsx` · `DAY_FULL.Sun = 'Sunday'`
- เอกสาร: `CLAUDE.md` (Day = Mon–Sun) · `docs/excel-import-guide.md` 2 บรรทัด (ไฟล์นี้ผู้ใช้แก้ค้างอยู่ — **ไม่ได้ commit**)

### ผลกระทบ (จัดการแล้ว)
- โปรแกรมเดิมไม่มี Sun → ไม่กระทบ · Supabase ไม่มี constraint ชื่อวัน (เก็บเป็น JSON) → ไม่ต้อง migrate
- ปฏิทินสัปดาห์ (`startOfTrainingWeek`) เริ่มจันทร์อยู่แล้ว → วันอาทิตย์อยู่ในสัปดาห์เดียวกับจันทร์ก่อนหน้า การ์ด Dashboard ไม่กระโดดเช้าวันอาทิตย์

### verify
- `pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` **285/285** (+4: Import Sun/Sunday/อาทิตย์ เรียงหลัง Sat · `dayDate` Sun = วันที่ 7 ของสัปดาห์ (start จันทร์ + start กลางสัปดาห์) · `sortDaysByWeekday` Sun ท้าย · `startOfTrainingWeek` อาทิตย์อยู่สัปดาห์เดียวกับจันทร์)
- Playwright 390px (inject admin, seed ด้วย `setState`, revert `main.tsx` แล้ว): Import Excel จริง (แถว `อาทิตย์`) → Preview "SUN · DEADLIFT" ท้าย Sat → Draft · start 09/11/2026 (จันทร์) → หน้า Week 1 ช่วง 09/11–15/11, SUNDAY ท้ายสุด, ปุ่ม Skip ไม่ขึ้นที่ Sun (= วันที่ 15 ไม่ใช่ 8) · Date ปลอมเป็นอาทิตย์ 15/11 → Dashboard "TODAY'S SESSION Deadlift" (Week 1) · Edit Sumo → dropdown 7 วัน, sheet เพิ่มวันทุกสัปดาห์ 7 ช่องพอดีจอ 390 → Sun "Long Run" + Running 10 km ทุกสัปดาห์ → 12 สัปดาห์เรียง Mon,Tue,Thu,Fri,Sun, วันอื่นไม่เปลี่ยน · console errors 2 ตัวมาจากผมพิมพ์ URL ผิด (`/weeks/`) ไม่ใช่บั๊กแอป

### ไม่ทำรอบนี้
- โปรแกรม built-in 12 สัปดาห์ (`twelveWeekProgram.ts`) ไม่เปลี่ยน (ไม่มี Sun อยู่แล้ว)
- ไม่ได้เทส 768/1280px รอบนี้ (sheet 7 ช่องเช็กแค่ 390px)

---

## 2026-11-13 — รอบ 79 (✅ SHIPPED, deploy main `fc1214f`): หน้าแก้ไขโปรแกรมแบบรายสัปดาห์ (แก้ Week 12 Sumo เพี้ยนหลัง Edit)

อาการ: Hybrid Powerlifting Sumo [12W] — W12 ใน Excel เป็นวัน Attempt 1/2/3 แต่ในแอปกลายเป็นท่าเหมือนสัปดาห์อื่น · **ไฟล์ Excel + parser ถูกต้อง** (เทียบครบ 116 แถว 0 ต่าง) · สาเหตุ: `CreateProgramPage` ใช้ **W1 เป็นแม่แบบ** ทุกสัปดาห์ แล้ว map sets/reps/%/RPE ต่อสัปดาห์ **ตามลำดับแถว** → Edit → Save ทับ W8/W12: Bench Speed / Squat Volume ได้ 102%, Bench Attempt 3 หาย, label/note ทุกสัปดาห์กลายเป็นของ W1 (บั๊กตระกูลเดียวกับรอบ 78)

### ทำอะไร
- ใหม่ `apps/web/src/lib/programDraft.ts` — authoring model ที่แต่ละสัปดาห์มี days/rows ของตัวเอง: `programToDraft` · `draftToWeeks` (คง id week/day/exercise เดิม, mint id ใหม่เฉพาะของใหม่/ซ้ำ) · `resizeWeeks` (เพิ่ม = clone สัปดาห์สุดท้าย row id ใหม่) · `copyWeek` (คง day id ของปลายทางถ้าวันตรงกัน) · `addExerciseToWeeks` · `maxDaysPerWeek`
- `CreateProgramPage.tsx` เขียนใหม่: แถบเลือกสัปดาห์ W1…Wn + Phase ต่อสัปดาห์ · ปุ่ม "คัดลอกสัปดาห์นี้ไป…" (`CopyWeekSheet`) · แตะแถว = `ExerciseRowSheet` แก้ sets/reps(AMRAP)/%/RPE/label/note หรือระยะ/เวลาวิ่ง · Add Exercise เลือก "เฉพาะ Wn / ทุกสัปดาห์" (ทุกสัปดาห์ + PL main = ตาราง per-week + Fill % เดิม) + ช่อง label แทนการต่อท้ายชื่อ "— Top set" + ช่อง %1RM สำหรับ PL main สัปดาห์เดียว · Add Day (สัปดาห์นี้ / ทุกสัปดาห์) · WEEKS resize ตอน blur/Enter + confirm ตอนลด
- ลบ model แม่แบบเดิม (`weekly`/`originIdx`, `pctRangeLabel`/`rpeRangeLabel`)

### ผลกระทบ (จัดการแล้ว)
- progress / customAccessories (key weekId → dayId, row by id) ไม่หลุดเพราะคง id · `updateCustomProgram` prune เฉพาะ week/day ที่ถูกลบจริง (ไม่ต้องแก้ store)
- ⚠️ **โปรแกรมที่ถูกทับไปแล้วไม่กลับมาเอง** — ลบแล้ว import Excel ใหม่ (Sumo ของผู้ใช้ต้องทำ)

### verify
- `pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` **278/278 (16 ไฟล์)** — `programDraft.test.ts` 9 เทส รวม round-trip โปรแกรมที่ W ต่างกัน
- Playwright 390px + 1280px (inject admin ตาม memory e2e-auth-gated-pages, seed ด้วย `setState`, revert `main.tsx` แล้ว, 0 console errors): Sumo Edit → Save ไม่แก้ = 12 สัปดาห์ identical 116 แถว Phase ครบ · แก้ W12 Squat Attempt 3 → 103% เปลี่ยนแค่แถวนั้น · copy W1→W2 คง day id · 12→13 สัปดาห์ (W13 = clone W12) · Plank "ทุกสัปดาห์" ลงครบ 13 สัปดาห์ · สร้าง PL 4W + Fill % 70/+5 → 70/75/80/85% ถูกสัปดาห์
- รอบเทสที่ 2 (Playwright 390px, 0 console errors): **progress ไม่หลุด** — seed W1 Mon/Tue done · W5 Mon in_progress · W12 Fri done → แก้ W5 (% + ลบแถว) → Save → progress เหมือนเดิมทุกตัว, เปลี่ยนแค่ week-5 · **ลด 12→11** → confirm ขึ้น, progress W12 ถูก prune, W1/W5 อยู่ · **General ประจำสัปดาห์** — ไม่มีแถบสัปดาห์/ตัวเลือก "ทุกสัปดาห์", สร้างได้ `weekly: true` 1 สัปดาห์ (accessory + running), ไม่มี config, Edit → Save ไม่แก้ = identical
- แก้ข้อความ confirm ตอนลดสัปดาห์ "สัปดาห์ 12–12" → "สัปดาห์ 12"

### เพิ่มเติม (2026-11-13 บ่าย, deploy main `49cb6d1`): กัน Save วันเทรนที่ไม่มีท่า
- อาการจากผู้ใช้: หลัง Edit มี "Wed · Wed Training" ว่าง ๆ โผล่ใน W2–W12 (W1 ไม่มี) · Excel ไม่มีวันพุธ · ข้อความ `<Day> Training` มาจาก `draftToWeeks` ตอน Save วันที่ focus ว่างเท่านั้น → เกิดจาก Add Day (เลือกวันว่างแรก = Wed) แล้ววันว่างถูก Save ไปด้วย · เส้นทางที่ทำให้ W1 ไม่มีแต่ W อื่นมี = Add Day ในสัปดาห์อื่น (+ คัดลอกสัปดาห์ / เพิ่ม WEEKS) — ยืนยันไม่ได้ว่าทางไหนเพราะไม่เห็นข้อมูลบัญชีผู้ใช้
- `programDraft.ts` · `findEmptyDays` + `removeEmptyDays` (+2 เทส)
- `CreateProgramPage.tsx` · Save เจอวันไม่มีท่า → **ไม่บันทึก** + เด้ง sheet แจ้งเตือน (`role="alertdialog"`) รายการ "W7 · Wed" กดแล้วพาไปสัปดาห์นั้น · ปุ่ม "ลบวันว่างทั้งหมด" (แก้โปรแกรมผู้ใช้ได้ในคลิกเดียว) · ปุ่ม "+ ทุกสัปดาห์" ข้าง Add Day เปลี่ยนชื่อเป็น "เพิ่มวันทุกสัปดาห์" (เดิมกำกวมกับ scope "ทุกสัปดาห์" ของ Add Exercise)
- verify: build/lint ผ่าน · `pnpm test` **280/280** · Playwright 390px 0 errors: seed Sumo + Wed ว่าง W2–W12 → Save ถูกกัน store ไม่เปลี่ยน, แจ้ง 11 วันครบ → "ลบวันว่างทั้งหมด" → Save → ไม่เหลือ Wed, `weeks` identical กับตอน import · Add Day (W7) → Save → แจ้ง "W7 · Wed" → กดแล้วไป WEEK 7
- ⚠️ ผู้ใช้ต้องกด Edit → Save → "ลบวันว่างทั้งหมด" → Save หนึ่งรอบ เพื่อล้างวันพุธในโปรแกรมจริง

### เพิ่มเติม: Running เพิ่มทุกสัปดาห์ได้
- อาการ: ปุ่ม Running ในหน้าแก้ไขเพิ่มได้แค่สัปดาห์ที่เลือก (`RunPicker` ส่ง `scope: 'week'` ตายตัว — ตกหล่นจากรอบ 79 ที่ใส่ scope ให้แค่ Add Exercise)
- `CreateProgramPage.tsx` · `RunPicker` รับ `weeks`/`currentWeek` + ปุ่มเลือก "เฉพาะ Wn / ทุกสัปดาห์ (n)" แบบเดียวกับ Add Exercise · ปุ่มยืนยันเปลี่ยนเป็น "Add to n weeks" · ซ่อนตัวเลือกเมื่อโปรแกรมมีสัปดาห์เดียว
- verify: build/lint ผ่าน · `pnpm test` 280/280 · Playwright 390px 0 errors (Sumo): Tue "Easy Zone 2" 5 km ทุกสัปดาห์ → ครบ 12 สัปดาห์ · W3 Thu 20 min เฉพาะ W3 → มีแค่ W3 · ท่าอื่นทุกสัปดาห์ไม่เปลี่ยน · id ไม่ซ้ำ

### เพิ่มเติม: "เพิ่มวันทุกสัปดาห์" เลือกวัน + ตั้งชื่อได้ก่อนเพิ่ม
- ผู้ใช้ขอ: กดเพิ่มวันทุกสัปดาห์แล้วอยากเลือกวันและใส่ชื่อทันที ให้เหมือนกันทุกสัปดาห์ (เดิมเลือกวันว่างแรกให้เองและชื่อว่าง → แก้ชื่อ/วันทีหลังได้แค่สัปดาห์เดียว)
- `programDraft.ts` · `addDayToWeeks(drafts, dayOfWeek, focus)` เพิ่มเฉพาะสัปดาห์ที่ยังไม่มีวันนั้น (+1 เทส)
- `CreateProgramPage.tsx` · ปุ่ม "เพิ่มวันทุกสัปดาห์" เปิด `AddDayAllSheet`: ปุ่มเลือก Mon–Sat (วันที่มีครบทุกสัปดาห์แล้ว = กดไม่ได้, ค่าเริ่ม = วันแรกที่ยังไม่มีเลย) + ช่อง NAME / FOCUS + บอกว่าจะเพิ่มกี่สัปดาห์ (ถ้ามีบางสัปดาห์แล้ว เพิ่มเฉพาะที่ยังไม่มี ชื่อเดิมไม่เปลี่ยน) · `Add Day (Wn)` ของสัปดาห์เดียวเหมือนเดิม
- verify: build/lint ผ่าน · `pnpm test` **281/281** · Playwright 390px 0 errors (Sumo): sheet แสดง Mon/Tue/Thu/Fri กดไม่ได้, Wed ถูกเลือก → ชื่อ "Easy Run" → เพิ่ม Wed 12 สัปดาห์ → Running 5 km "ทุกสัปดาห์" → Save → ทั้ง 12 สัปดาห์ = "Easy Run: Running 5km", เรียง Mon–Fri, วันอื่นไม่เปลี่ยน

### ไม่ทำรอบนี้
- chip สัปดาห์ที่เลือกไม่ auto-scroll เข้าจอ (W ท้าย ๆ ต้องปัดเอง)
- ไม่มี component test ของ `CreateProgramPage` (ตรวจด้วย Playwright)
- Add Day "ทุกสัปดาห์" ข้ามสัปดาห์ที่มีวันนั้นอยู่แล้ว (ไม่สร้างซ้ำ) — ตั้งใจ
- ⚠️ ผู้ใช้ต้องลบโปรแกรม Sumo เดิมแล้ว import Excel ใหม่เอง (ข้อมูลที่ถูกทับไปแล้วไม่กลับมา)

---

## 2026-11-09 — รอบ 78 (✅ SHIPPED, deploy main `cb5b4e5`): แก้ Phase ถูกเขียนทับเป็น Accumulation ตอน Edit โปรแกรม

อาการ: import Excel ที่มี Phase ครบ (Accum / Intens / Peak / Taper) แต่การ์ดรายสัปดาห์ใน Overview ขึ้น Accumulation ทุกสัปดาห์ · สาเหตุไม่ใช่ parser — `CreateProgramPage.tsx` hard-code `phase: 'Accumulation'` ให้ทุก week ตอน Save จึงเขียนทับทุกครั้งที่ coach/admin กด Edit → Save changes กับโปรแกรมที่ import มา

### ทำอะไร
- `CreateProgramPage.tsx:135` · `phase: editing?.weeks[Math.min(wi, editing.weeks.length - 1)]?.phase ?? 'Accumulation'` → ตอนแก้โปรแกรมคง Phase เดิมของแต่ละสัปดาห์ · สัปดาห์ที่เพิ่มใหม่ใช้ Phase ของสัปดาห์สุดท้ายเดิม · สร้างโปรแกรมใหม่ยังเป็น Accumulation เหมือนเดิม
- เปลี่ยนบรรทัดเดียว (+1/−1)

### ผลกระทบ (จัดการแล้ว)
- **โปรแกรมที่ถูกเขียนทับไปแล้วไม่กลับมาเอง** — Phase ถูกเก็บในโปรแกรมที่ save ไว้ (localStorage + Supabase) ต้องลบแล้ว import ไฟล์ใหม่ (ได้ program id ใหม่ ประวัติเทรนของตัวเก่าไม่ตามมา)

### verify
- ไล่หาสาเหตุ: parser (`excelImport.ts`) อ่านทั้ง `powerlifting_RPE_12weeks (Template).xlsx` และ `atlaslog-program-template -Hybrid Powerlift 12W Sumo.xlsx` ได้ `Accum×4 · Inten×4 · Peaking×3 · Taper` ถูกต้อง (รันผ่าน vitest ชั่วคราว ลบทิ้งแล้ว) · `weekPhase` อยู่ใน parser ตั้งแต่ commit แรก
- Playwright 390px (admin inject, revert `main.tsx` แล้ว): import ไฟล์ Sumo → Phase ถูก → Edit → Save โดยไม่แก้อะไร → **หลังแก้ Phase ยังครบ** · ถอดการแก้ออกชั่วคราว (`git stash`) ทำซ้ำ → Phase กลายเป็น Accumulation ×12 (reproduce บั๊กได้จริง) · 0 console errors
- `pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` **269/269**
- ⚠️ **ยังไม่มีเทสอัตโนมัติ** ของ `CreateProgramPage` (ตรวจด้วย Playwright เท่านั้น)

### ไม่ทำรอบนี้
- Harden parser: forward-fill Phase ที่เว้นว่าง · เตือนค่า Phase ที่ไม่รู้จัก — `mapPhase` (`excelImport.ts:74`) ยัง fallback เป็น Accumulation เงียบ ๆ ทั้งเซลล์ว่างและคำที่ไม่รู้จัก (ไฟล์จริงไม่มีปัญหานี้ จึงไม่ทำ แต่ไฟล์ในอนาคตอาจเจอ)
- แสดง Phase บนการ์ดโปรแกรม custom ในหน้า Programs (`renderCustom` ไม่มี Phase — แสดงเฉพาะการ์ด built-in)
- Home card / การ์ด built-in ใช้ Phase ของสัปดาห์ที่ "ไปถึงแล้ว" (ต่ำสุด W1) จึงขึ้น Accumulation จนกว่าจะเทรนเลยสัปดาห์ 4 — พฤติกรรมตั้งใจ (รอบ 38) ไม่ได้แก้

---

## 2026-11-09 — รอบ 77 (✅ SHIPPED, deploy main `a297008`): Import from Excel — บันทึกเป็น Draft ก่อน setup

เดิม import แล้วต้องผ่านขั้น Setup (Start Date + 1RM ครบ 3 ท่า) ถึงจะ save ได้ — ปิด sheet กลางทางโปรแกรมหาย · รอบนี้เพิ่มปุ่ม Draft ให้ save โปรแกรมโดยยังไม่มี `ProgramConfig`

### ทำอะไร
- `ImportProgramSheet.tsx` · เพิ่ม `handleSaveDraft` → `addCustomProgram({ ...program, name })` อย่างเดียว (ไม่เรียก `setConfig`) → `onClose()` + `navigate('/programs/:id')` · ใช้ชื่อที่ผู้ใช้แก้ใน Setup (ว่าง = ชื่อจากไฟล์)
- ปุ่ม "บันทึกเป็น Draft (ตั้งค่าทีหลัง)" ใต้แถว [ย้อนกลับ][เริ่มโปรแกรม] ในขั้น Setup · ปุ่ม "เริ่มโปรแกรม" เดิมไม่เปลี่ยน (ยัง validate ครบเหมือนเดิม)
- ไม่ต้องแก้ store/หน้าอื่น: `getConfig` คืน `null` ได้อยู่แล้ว · `getProgramStatus` → `not_setup` · `ProgramOverviewPage` มีปุ่ม Configure ให้ตั้งค่าทีหลัง · import ด้วยโค้ดแชร์ (`ProgramsPage`) save แบบไม่มี config ทางเดียวกันอยู่แล้ว

### ผลกระทบ (จัดการแล้ว)
- Draft อยู่กลุ่ม `not_setup` ในหน้า Programs · ไม่ขึ้น Dashboard/History calendar จนกว่าจะมี config (`groupProgramsByStatus` / `pickHomeProgram` กรองด้วย `configs[p.id]`)

### verify
- `pnpm build` ผ่าน (146 modules) · ESLint ผ่าน · `pnpm test` **269/269 (15 ไฟล์)**
- Playwright 390px (inject auth ตาม memory `e2e-auth-gated-pages`, revert `main.tsx` แล้ว, 0 console errors): import .xlsx เล็ก ๆ → Preview ถูก → Setup ที่ยังไม่กรอก 1RM: "เริ่มโปรแกรม" disabled / "บันทึกเป็น Draft" กดได้ → กด Draft → ไป `/programs/:id`, `customPrograms` +1, **ไม่มี config** ของ id นั้น → Overview โชว์กล่อง "ยังไม่ได้ตั้งค่าโปรแกรม" + ปุ่ม SETUP → กรอก 180/120/220 → START PROGRAM → config ถูกเซ็ต, สถานะ ACTIVE, ช่วงวันที่ขึ้นครบ · ข้อมูลอยู่ใน localStorage `atlas:v1:program-progress`
- ⚠️ **ยังไม่ได้เทส:** โปรแกรม `general` (Meta `program_type`) · reload หน้าเต็มหลัง draft (auth ปลอมถูกล้าง จึงเช็กแค่ localStorage) · 768/1280px

### ไม่ทำรอบนี้
- ปุ่ม Draft ในขั้น Preview (มีแค่ขั้น Setup) — ถ้าต้องการให้เพิ่ม
- ป้าย "DRAFT" แยกบนการ์ดใน Programs (ตอนนี้ใช้ stripe สี `not_setup` เดิม)

---

## 2026-10-29 — รอบ 76 (✅ SHIPPED, deploy main `5d9d203` `2a339ff` `0d82711`): Responsive — มือถือ / แท็บเล็ต / เดสก์ท็อป

เดิมจอ >440px ถูกล็อกเป็นกรอบมือถือจำลอง 402×874 (`.atlas-app` ใน `index.css`) → เปิดบนคอมเห็นมือถือกลางจอ · รอบนี้ทำ Full responsive 4 phase: A shell เต็มจอ (`5d9d203`) · B sidebar + C หลายคอลัมน์ + D polish (`2a339ff`) · CLAUDE.md (`0d82711`)

Breakpoints: **<768** มือถือเหมือนเดิม · **768–1023** แท็บเล็ต (bottom nav, เนื้อหา 720px กลางจอ, card grid 2 คอลัมน์) · **≥1024** เดสก์ท็อป (sidebar ซ้าย 220px, หน้า `.screen-wide` กว้าง 1080px)

### ทำอะไร
- **A — Shell:** `.atlas-app` = `100%` × `100dvh` ทุกขนาด (ลบกรอบ/radius/เงา + `@media 440px`) · safe-area: ตัวแปร `--nav-h` = `64px + max(24px, env(safe-area-inset-bottom))` ใช้ร่วมกันใน bottom nav / resume bar / FAB / padding ล่างของ screen (เครื่องไม่มี home indicator ได้ 88/108/148px เท่าเดิมเป๊ะ) · padding-top `max(56px, inset+12px)` · ≥768 `.atlas-screen` จำกัดเนื้อหาด้วย `padding-inline` (ไม่ต้องแก้ JSX, scrollbar อยู่ขอบจอ) · `.sheet` ≥768 → modal กลางจอ max 560px ซ่อน handle · `FinishReview` maxWidth 560 · ลบ boilerplate Vite (`App.tsx`, `App.css`, `src/assets/*`)
- **B — Sidebar:** `<nav class="bottom-nav">` ตัวเดิมเปลี่ยนเป็น sidebar ด้วย CSS ล้วน (≥1024) + `.nav-brand` "ATLASLOG" (ซ่อนบนมือถือ) · `AppShell` ใส่ `.has-nav` เมื่อไม่ใช่ logger → `/workout` ไม่มี sidebar (focus mode) · resume bar ย้ายไป `bottom:0; left:220px`, FAB `bottom:32px`
- **C — หลายคอลัมน์:** helper ใน `index.css`: `.screen-wide` · `.r-cols` (2 คอลัมน์ ≥1024, ต่ำกว่านั้น stack ตามลำดับ source) · `.r-grid` (2 คอลัมน์ ≥768) · `.r-grid-3` · `.r-sticky`
  - 2 คอลัมน์: Dashboard (stats/1RM ซ้าย · program/shortcuts ขวา) · Profile (avatar/role/stats/1RM ซ้าย · body/energy/theme ขวา) · 1RM + Body (กราฟซ้าย sticky · ตารางขวา)
  - card grid: Programs · History (เฉพาะ list view, ปฏิทินคง 720) · Library (3 คอลัมน์) · ProgramOverview weeks · WeekDays · Coach · AthleteDetail · Admin
- **D — Polish:** hover เฉพาะ `@media (hover: hover)` · `:focus-visible` outline สำหรับปุ่ม/ลิงก์ · scrollbar บางคืนให้ `.atlas-screen` ใน `@media (pointer: fine)`
- **บั๊กเดิมที่แก้ไปด้วย:** nav ไฮไลต์ Home ตอนอยู่ `/one-rm` `/body` → ตอนนี้ Profile · ปุ่ม "เปิดปฏิทิน" (History list ว่าง) ไม่มี padding/height
- CLAUDE.md: เทสที่ 390 + 768 + 1280 · อธิบาย helper class · ค่าที่เปลี่ยนตาม breakpoint ห้ามเป็น inline style (inline ชนะ media query)

### ผลกระทบ (จัดการแล้ว)
- overlay ทุกตัว (`.sheet-backdrop`, nav, resume bar, FAB) เป็น `position:absolute` ใน `.atlas-app` → ขยายตามเองไม่ต้องแก้รายหน้า · absolute อ้าง padding box จึงต้อง offset 220px เองสำหรับ resume bar
- inline `style={{ display:'flex', flexDirection:'column', gap }}` override class ไม่ได้ → แทนด้วย `className="r-grid" style={{ gap }}`
- การห่อ div ใช้สคริปต์ re-indent → `git diff -w` จริงแค่ +157/−34 (ที่เหลือคือ whitespace) ไม่แตะ logic

### verify
- `pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` **269/269 (15 ไฟล์)**
- Playwright (inject auth ตาม memory `e2e-auth-gated-pages`, revert `main.tsx` แล้ว, ไม่เขียนอะไรลง Supabase): `/` `/programs` `/library` `/profile` `/one-rm` `/body` `/programs/sbd-12w` × 390 / 768 / 1280 → ไม่มี horizontal scroll ทุกจุด · sheet เป็น modal บนจอใหญ่ / bottom sheet บน 390 · sidebar ที่ 1024 / bottom nav ที่ 900 · light theme ผ่าน
- ⚠️ **ยังไม่ได้เทส:** logger + resume bar บนเดสก์ท็อป (ต้องมี workout ค้าง — ไม่ seed เพราะจะ sync ขึ้นบัญชีจริง) · History/Coach/Admin ที่มีข้อมูลจริง · iPhone จริงโหมด PWA (safe-area) · เปิดดูการไฮไลต์ nav `/one-rm` หลังแก้ (มีแค่ build/test ยืนยัน)
- tip: screenshot ผ่าน `browser_run_code_unsafe` ถ่ายติดหน้าว่างถ้าจับระหว่าง animation → ใส่ `animations: 'disabled'`

### ไม่ทำรอบนี้
- จำกัดความสูงกราฟ (`max-height`) — ใน 2 คอลัมน์กราฟ 320×168 สูง ~260px พอดีแล้ว
- ปฏิทิน History แบบปฏิทินซ้าย/รายการขวา — ต้องเปลี่ยน state calendar/list ไม่ใช่แค่ CSS · ตอนนี้ calendar view คงความกว้าง 720
- การ์ดสูงไม่เท่ากันใน grid ที่การ์ดซ้อนลึก (Programs custom card) — `.r-grid > * > .card:only-child` ครอบได้แค่โครงตื้น
- `public/favicon.svg` / `icons.svg` ยังเป็นของ Vite (ม่วง) — sidebar ใช้ wordmark ตัวอักษรแทน

---

## 2026-10-28 — รอบ 75 (PLANNED, ยังไม่ลงมือ): Gamification — EXP / Level / Tier

> **อัปเดต 2026-12-04:** ตัดสินใจครบทุกข้อใน §10 แล้ว — เกณฑ์ใช้ค่าตั้งต้นไปก่อน · Plate Club/Total เกณฑ์เดียวไม่แยกเพศ · Coach เห็น Level + Tier + achievements ของนักกีฬา (ต้องเช็ค RLS ของ `program_completions`) · ไม่เคยชั่งน้ำหนัก → Relative Strength / Strong & Fast แสดงล็อก + บอกวิธีปลด · **พร้อมลงมือ**
>
> **อัปเดต 2026-11-13:** ออกแบบละเอียดแล้วใน **`docs/achievements-design.md`** — Achievements 3 หมวด (Fitness Tracking / Powerlifting / Hybrid) แบบขั้น Bronze→Platinum, EXP จากการซ้อม + จากการปลดล็อก (มี cap ต่อวัน), Level 1–99 (`200 + 50×(L−1)` ต่อเลเวล), Tier Rookie → Iron → Steel → Ironforged → Titan → Legend · ข้อที่ต้องตัดสินใจก่อนลงมืออยู่ §10 ของไฟล์นั้น · Program tag อัตโนมัติจาก `programType` + มีท่า SBD (`SBD_IDS`) + มีวิ่ง (PL / PL+HYBRID / HYBRID / FITNESS) · หมวด PL/Hybrid ล็อกจนจบโปรแกรม tag นั้น 1 โปรแกรม, Fitness ไม่ล็อก (§1.1 — จดถาวรใน `programCompletions` เพราะ Restart/ลบโปรแกรมล้าง progress; skip นับ; ปลดแล้วได้ย้อนหลัง)

`DESIGN.md` §6 ออกแบบระบบ Gamification ไว้ (Athlete Tier + EXP bar, 4 Core EXP Pillars, Tier Roadmap) แต่ยัง**ไม่มีในแอป** — ไม่ใช่การรีสกิน ต้องมีกฎคำนวณใหม่ จึงแยกเป็นรอบของตัวเอง ทำหลังรอบ 74 จบ

### แนวทาง (ยังไม่ตัดสินใจเรื่องตัวเลข)

- **EXP ไม่เก็บ** — คำนวณจาก `Session[]` on the fly แบบเดียวกับ e1RM (`buildLiftSeries`) → ไม่ต้องมี store/persist/sync ใหม่ และไม่เพี้ยนเมื่อแก้/ลบ session · ฟังก์ชัน pure ใน `lib/` (เช่น `lib/exp.ts`) + test
- 4 Pillars → แหล่งที่มา:
  - **Consistency** — streak (สัปดาห์/วันที่ฝึก) จาก `session.date`
  - **Volume & Effort** — tonnage จาก volume ที่ `lib/utils.ts` คำนวณอยู่แล้ว
  - **Mastery & PRs** — PR จาก e1RM series / `oneRMHistory` (ต้องนิยามว่า PR = e1RM ใหม่สูงสุด หรือ 1RM test)
  - **Diversity** — ความหลากหลายท่า/กล้ามเนื้อ (ใช้กลุ่มจาก `lib/utils.ts`)
- Level = f(EXP รวม) · Tier = ช่วงของ Level (Tier Roadmap: unlocked / current / locked)

### ต้องตัดสินใจก่อนลงมือ

- สูตร EXP ต่อ pillar + น้ำหนักรวม + เส้น Level/Tier (ตัวเลขจริง)
- นับ session แบบไหน: เฉพาะ `done` sets? รวม run? รวมการ import ย้อนหลัง/backdating? (กัน farm EXP)
- ⚠️ ห้ามให้ EXP ลดเมื่อลบ session ถ้าอยากให้ Level ไม่ถอย → ต้อง snapshot (ขัดกับ "ไม่เก็บ") — เลือกอย่างใดอย่างหนึ่ง
- แสดงที่ไหน: Dashboard hero / Profile / หน้า `/level` ใหม่

### Verify (ตอนทำจริง)

- test: EXP deterministic · session ว่าง = 0 · streak ข้ามสัปดาห์/เดือน · backdate ไม่ให้ streak พัง
- e2e 390px: EXP bar animate, Tier Roadmap 3 สถานะ, 0 console errors

### ข้อควรระวัง

- CLAUDE.md: types ใหม่ไปที่ `packages/shared/src/types.ts` · ไม่ใส่ backend call (Phase 1–2 logic) · Phase 3 sync ถ้ามี state ใหม่
- ไม่ prefill `rpe` จาก `targetRpe` (กฎ e1RM เดิม) — PR ที่นับจาก RPE-prescribed row จะ flat by construction

### ไฟล์

`packages/shared/src/types.ts` · `lib/exp.ts` (ใหม่) · `lib/utils.ts` (volume, muscle group) · `components/charts/oneRMScale.ts`/`lib/oneRM.ts` (PR) · `features/dashboard/DashboardPage.tsx` · `features/profile/ProfilePage.tsx`

---

## 2026-10-28 — รอบ 74 (✅ SHIPPED, deploy main `1b6569e` `b9c768d`): รีสกิน Liquid Crimson Glass ขั้น 1–3 (token + คลาสร่วม + index.html)

เริ่มรีสกินตาม `DESIGN.md` — รอบนี้ทำเฉพาะชั้นที่แก้จุดเดียวแล้วกระทบทั้งแอป ยังไม่ไล่สีที่ฝังในโค้ด

### ทำอะไร

- `index.css` token — `--accent` lime `#d4ff3a` → crimson `#ff1744` · `--accent-ink` ดำ → ขาว · `--success` แยกจาก accent เป็น `#10b981` (ไม่มีโค้ดอ่าน `var(--success)` อยู่) · พื้น/surface/border/text ชุด obsidian · เพิ่ม `--accent-rgb` `--accent-grad` `--accent-glow` `--glass-bg` `--glass-highlight`
- `index.css` คลาสร่วม — `.card` glass (blur + specular) · `.btn-primary` gradient + glow · `.sheet` highlight · `.bottom-nav` blur 24px · `.atlas-app` แสง crimson มุมขวาบน · แทนที่ lime ที่ฝังใน `.bar-fill.today` `.set-row.complete` `.fab` `pulse-bg` `.avatar` ด้วย var
- `--font-display` Space Grotesk → Inter (โหลดน้ำหนัก 800/900) · `--font-mono` ยังเป็น JetBrains Mono · `index.html` `theme-color` `#0a0a0c`
- ธีม light คงไว้ แค่เปลี่ยน accent เป็น `#d90429` (ยังไม่ออกแบบ light crimson เต็มรูปแบบ)

### ผลกระทบ

- ไม่แตะ logic (คำนวณน้ำหนัก, e1RM, program progress, import, persist) · `pnpm test` ไม่ต้องแก้

### verify

`pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` 269 tests ผ่าน · ⚠️ ยังไม่ได้ดูหน้าจริง/click-through e2e 390px

### ขั้น 4 — สีสถานะ (✅ SHIPPED `b9c768d`)

- แทน `rgba(212,255,58,…)` (lime) ทุกจุดใน `.ts`/`.tsx` ด้วย `rgba(var(--accent-rgb),…)` — `programStatus.ts` (`in_progress`) + ~20 จุดใน `DashboardPage` `CreateProgramPage` `ProgramOverviewPage` `DayEditSheet` `ImportProgramSheet` `PublicProgramSheet` `ProfilePage` `AthleteDetailPage` `DayDetailSheet` `SessionDetailPage` · grep lime เหลือ 0
- สี "พลาด" (`CALENDAR_DOT.missed`) เปลี่ยนจาก `var(--danger)` เป็นเทา `var(--muted)` + จุดวงกลมขีดทับ (`struck` flag ใหม่ ใช้ใน `HistoryCalendar.tsx` `Dot`) → ไม่ชนแดงของ accent (run/now)
- Chest `#ff6b6b` → `#f472b6` (`utils.ts` `muscleColor`) · คอมเมนต์ lime → crimson ใน `oneRMScale.ts` `bodyMetrics.ts` `BodyPage.tsx`
- verify: `pnpm build` · ESLint · `pnpm test` 269 ผ่าน · ⚠️ ยังไม่ได้ดูหน้าจริง (ปฏิทิน History จุด missed, ป้าย In progress)

### ไม่ทำรอบนี้ / งานค้างรีสกิน

- `HistoryPage.tsx:91` ข้อความ "พลาด N วัน" ยังใช้ `var(--danger)` (ส้มแดง) ไม่ตรงกับจุดเทาในปฏิทิน · `--danger` ที่เหลือใช้กับ error/ปุ่ม/badge ตามเดิม
- สี hex อื่นที่ฝังใน `.tsx` (~99 จุด/27 ไฟล์ มากสุด `DashboardPage`) ยังไม่ไล่ · กราฟ `OneRMChart`/`MetricChart` · `--font-mono` ตาม DESIGN.md (Inter ล้วน?) · ธีม light ตัดหรือเก็บ · กรอบมือถือ 402×874
- `DESIGN.md` มีจุดไม่สอดคล้อง: ลิงก์ Stitch บรรทัด 1 · `glass-border-active` `235,14,57` ≠ primary · ใช้คลาส Tailwind ทั้งที่แอปไม่ใช้ Tailwind

---

## 2026-10-27 — รอบ 73 (✅ SHIPPED, deploy main): หน้า Program เรียงวัน Mon→Sat เสมอ

ตอน edit program แล้ว add วันทีหลัง (เช่น Mon Tue Fri + Wed) วันถูกเก็บตามลำดับที่เพิ่ม → หน้า Program แสดง Mon Tue Fri Wed · รอบนี้เรียงตามปฏิทินทั้งตอนแสดงและตอนบันทึก · commit `2777616`

### ทำอะไร

- `lib/programStatus.ts` — `sortDaysByWeekday()` ใหม่ (ใช้ `DAY_INDEX` เดิม · ไม่ mutate · stable · weekday แปลก ๆ ไปท้าย)
- `features/programs/WeekDays.tsx` · `features/dashboard/DashboardPage.tsx` (แถวสถานะวันของ current week) — เรียงตอนแสดง → โปรแกรมเก่าที่เคยเก็บลำดับผิดไว้เรียงถูกทันที ไม่ต้องแก้ข้อมูล
- `features/programs/CreateProgramPage.tsx` — `handleCreate` เรียง `days` ก่อนสร้าง program → ข้อมูลที่เก็บเรียงถูกด้วย · day id ของวันเดิมคงเดิม (ผูกกับ `d.id` ไม่ใช่ตำแหน่ง) ความคืบหน้าไม่หาย
- เทสต์ใหม่ 2 เคสใน `programStatus.test.ts`

### verify

`pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` 269 tests ผ่าน · ⚠️ ยังไม่ได้ click-through e2e (ควรเช็ค: edit program → add Wed ทีหลัง → หน้า Program เรียง Mon Tue Wed Fri)

### ไม่ทำรอบนี้

- ฟอร์ม create/edit ยังโชว์วันตามลำดับที่เพิ่มจนกว่าจะบันทึก (ไม่เรียง live เพราะ index `di` ของฟอร์มผูกกับ state/picker) · `ImportProgramSheet` / `PublicProgramSheet` ไม่แตะ (Excel import เรียงอยู่แล้วใน `excelImport.ts`)

---

## 2026-10-27 — รอบ 72 (✅ SHIPPED, deploy main): Weekly routine จบได้ (Hybrid Powerbuilding V1 ค้าง Active)

Weekly routine (ไม่มีวันเริ่ม/จบ) เล่นครบทุกวันแล้วยังอยู่ Active เพราะ `isProgramComplete` คืน `false` เสมอสำหรับ `weekly` · รอบนี้ให้จบได้ทั้งอัตโนมัติและกดเอง + มีทางกลับ (Restart) · commit `7666bda`

### ทำอะไร

- `lib/programStatus.ts` — `isProgramComplete` ตัด guard `weekly` ออก (weekly มี 1 week → ใช้ logic เดิม) · `getProgramStatus` คืน `completed` เมื่อ `program.weekly && meta.finishedAt` (จบมือแม้ยังมีวันเปิดอยู่ · completed ชนะ paused)
- `packages/shared/src/types.ts` — `ProgramMeta.finishedAt?: number` (ไปกับ programMeta blob เดิม ไม่ต้อง migrate)
- `store/useProgramStore.ts` — `finishProgram(id)` ใหม่ · `restartProgram(id, config?)` config เป็น optional (weekly ไม่มี config) และเคลียร์ `finishedAt`
- `features/programs/ProgramOverviewPage.tsx` — branch weekly: ปุ่ม **Finish program** (เมื่อเริ่มแล้วและยังไม่จบ) + **Restart** (เมื่อเริ่มแล้ว/จบแล้ว) ทั้งคู่ `window.confirm`
- เทสต์: `programStatus.test.ts` (แทนเทสต์ "never completes weekly" ด้วย 3 เคสใหม่) · `restartProgram.test.ts` (weekly restart)

### ผลกระทบ (จัดการแล้ว)

- ปุ่ม Pause หายเมื่อ Completed (เงื่อนไขเดิม `active/paused/ended`) → ทางกลับคือ Restart
- ⚠️ routine ที่วนซ้ำทุกสัปดาห์จะกลายเป็น Completed ทุกครั้งที่ติ๊กครบ → ต้องกด Restart เพื่อเริ่มสัปดาห์ใหม่ (ตามที่ผู้ใช้เลือก)

### verify

`pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` 267 tests ผ่าน · ⚠️ **ยังไม่ได้ click-through e2e** — ควรเช็คที่ 390px: ติ๊กครบทุกวัน → pill COMPLETED + การ์ดย้ายไปกลุ่ม Completed ใน `/programs` · Restart → กลับ Active/ไม่มี progress · Finish ตอนมีวันค้าง → Completed

### ไม่ทำรอบนี้

- ไม่ทำ reset รายสัปดาห์อัตโนมัติสำหรับ routine ที่ใช้วนซ้ำ (ใช้ Restart มือแทน) · ไม่ใช้ confirm sheet ของแอป ใช้ `window.confirm` ไปก่อน

---

## 2026-10-26 — รอบ 71 (✅ SHIPPED, deploy main): Preview ตอน Import กดขยายดูรายละเอียดแต่ละ Week ได้

ขั้น "Preview Program" ของ Import from Excel เดิมโชว์แค่สรุป 6 สัปดาห์แรก + ตัวอย่างวันแรกของ Week 1 · รอบนี้กดแถว Week เพื่อขยายดูทุกวัน/ทุกท่าได้ · commit `8e4c931`

### ทำอะไร

- `features/programs/ImportProgramSheet.tsx` — แถว Week เป็นปุ่ม (`aria-expanded`, ลูกศร `IconChevronRight` หมุนตามสถานะ) · ขยายแล้วแสดงทุกวัน (`MON · focus`) + ท่า (ชื่อ · label Variant/Prescription · `sets×reps @pct/@RPE` หรือ km/min สำหรับ running) · เปิดทีละ Week (state `openWeek`) · Week แรกเปิดไว้ให้ตอนเข้า preview
- แสดงครบทุกสัปดาห์ (เดิม `slice(0, 6)` + "+N more weeks") · กล่อง "ตัวอย่าง" เดิมถูกแทนด้วย Week 1 ที่เปิดอยู่

### verify

`pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` 265 tests ผ่าน · e2e 390px (Playwright, ปลอม auth ผ่าน `setState`, 0 console errors): fixture `hybrid-program.xlsx` + ไฟล์จริง `12 Weeks SBD PR Test.xlsx` → 12 Week ครบ · ยุบ/เปิดสลับถูกต้อง · Week 12 แสดง attempt @90/97/102% · ไปขั้น Setup ได้ปกติ · **ไม่ได้กด "เริ่มโปรแกรม"** (จะเขียนลงบัญชีจริง) → ขั้นบันทึกไม่ได้เทส (รอบนี้ไม่ได้แตะ)
- ⚠️ ไฟล์จริงผ่าน import ได้เพราะใน browser ทดสอบมี custom exercise 23 ท่า (3 ท่า map ได้) + ผมใส่อีก 4 ท่าลง registry จำลองเอง (assisted hanging knee raise with throw down · barbell bent over row · cable preacher curl · dumbbell hammer curl) — **ยังไม่ได้เช็กกับ 1,324 ท่าบน Supabase** (ต่อจากรอบ 70) · ถ้าบนแอปจริงยังขึ้น error ท่าไหน → ให้ admin สร้างใน Library หรือแก้ชื่อในไฟล์ให้ตรง

### ไม่ทำรอบนี้

- ไม่ทำหน้า preview ของโปรแกรมที่บันทึกแล้ว (ProgramOverviewPage มี WeekDays อยู่แล้ว) · ไม่ทำให้แก้ท่า/น้ำหนักใน preview

---

## 2026-10-26 — รอบ 70 (✅ SHIPPED, deploy main): Import Excel หา exercise_id จากชื่อท่าในไลบรารี

ไฟล์ `12 Weeks SBD PR Test.xlsx` (รูปแบบเดิม sheet `Program`) import ไม่ผ่าน 180 แถว: `Row N: ต้องมี "Lift" หรือ "exercise_id" + "exercise_name"` · สาเหตุ: ท่าเสริมมี `exercise_name` แต่ `exercise_id` ว่าง และ parser บังคับให้มีทั้งคู่ · commit `214cc45`

### ทำอะไร

- `lib/excelImport.ts` — แถว `exercise_id`/`exercise_name` ต้อง resolve กับไลบรารี (`allExercises()` = ท่าในโค้ด + `DB_EXERCISES` + custom): มีแต่ชื่อ → หาด้วยชื่อ (ไม่สนตัวพิมพ์/ช่องว่าง/ขีด) แล้วใช้ id ของไลบรารี · มีทั้ง id + ชื่อ → ต้องตรงกัน (ยอมชื่อใน `LIFT_DICTIONARY` เช่น "Squat" คู่ `squat`) · ไม่พบ/ไม่ตรง → error
- error รวมเป็นรายการละท่า (`flag()` + `grouped`) เช่น `ไม่พบท่า "X" ในไลบรารี (Row 5, 29, … และอีก N แถว) — ให้ admin สร้างท่านี้ใน Library ก่อน แล้วนำเข้าใหม่` แทน 180 บรรทัด · ถ้า `DB_EXERCISES` ว่างจะต่อท้ายหมายเหตุให้รีเฟรช
- ข้อยกเว้น: คอลัมน์ `Lift` (เดิม) และแถว `type = running` ไม่ถูกเช็กกับไลบรารี
- `lib/excelImport.test.ts` — describe ใหม่ 7 เคส · `docs/excel-import-guide.md` + `CLAUDE.md` อัปเดตกติกา
- ฝั่ง admin สร้างท่า: ใช้ปุ่มสร้างใน `LibraryPage` ที่มีอยู่ (coach/admin) ไม่ได้เพิ่มฟีเจอร์

### ผลกระทบ (จัดการแล้ว)

- ไฟล์รูปแบบเดิมที่ใช้ id ของตัวเองซึ่งไม่อยู่ในไลบรารี จะไม่ผ่านอีกต่อไป (ตั้งใจ ตามที่ผู้ใช้สั่งให้เข้มงวด) · ชื่อใน program ที่ import ใช้ชื่อจากไลบรารีแทนชื่อในไฟล์
- parser ไม่โหลดไลบรารีเอง ต้องรอ registry จาก Supabase ตอน init → ถ้า import เร็วเกินไปท่าจาก server จะถูกมองว่าไม่พบ (มีหมายเหตุในข้อความ error)

### verify

`pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` 265 tests ผ่าน · รัน parser กับไฟล์จริง (เทสต์ชั่วคราว ลบแล้ว) โดยมีแค่ท่าในโค้ด: 8 จาก 15 ชื่อ map ได้ · อีก 7 ท่าไม่พบ: Bulgarian Split Squat · assisted hanging knee raise with throw down · barbell bent over row · cable preacher curl · one arm dumbbell row · back-extension · dumbbell hammer curl — **ยังไม่ได้เช็กกับ 1,324 ท่าบน Supabase และยังไม่ได้ click-through import บนแอปที่ล็อกอิน** · ควรลอง: import ไฟล์นี้หลัง deploy → ท่าไหนที่ขึ้น error ให้ admin สร้างใน Library หรือแก้ชื่อในไฟล์ให้ตรง

### ไม่ทำรอบนี้

- ไม่ทำ fuzzy match / แนะนำชื่อใกล้เคียง · ไม่เพิ่มปุ่มสร้างท่าจากหน้า import (ต้องไปสร้างใน Library เอง)

---

## 2026-10-26 — รอบ 69 (✅ SHIPPED, deploy main): หน้ารายละเอียด session แสดงชื่อท่าแทนรหัส `db-xxxx`

หน้า `/history/:sessionId` แสดง `db-0597` / `db-0857` ขณะที่การ์ด History แสดง "lever seated hip abduction" / "wheel rollerout" · commit `062ff43`

### ทำอะไร

- สาเหตุ: ท่าที่ **สลับ** (`LoggerPage.tsx` ตั้ง `name: undefined` ตั้งใจ) และท่าที่ **เพิ่มระหว่างเล่น** (`addExerciseToWorkout` เก็บแค่ `exerciseId`) ถูกบันทึกลง session โดยไม่มี `name` · `sessionExerciseStats` ใส่ `exerciseId` เป็นชื่อแทน → เป็น string ไม่ว่าง → `current.name || meta.name` ใน `SessionDetailPage` ไม่ตกไปใช้ registry · การ์ดไม่เป็นเพราะเรียก `getExercise(id).name` ตรง
- `lib/sessionStats.ts` — `name: ex.name || getExercise(ex.exerciseId).name` (เดิม `ex.name ?? ex.exerciseId`)
- `lib/sessionStats.test.ts` — เคสใหม่: ไม่มี `name` → ได้ชื่อจาก registry ไม่ใช่ id

### ผลกระทบ (จัดการแล้ว)

- แก้ที่ตอนแสดงผล ไม่ migrate ข้อมูล → ประวัติเก่าที่มีแต่รหัสถูกต้องย้อนหลังทันที · `sessionExerciseStats` ถูกใช้เฉพาะใน `sessionStats.ts` (compareSession / prDaysByLift) กับหน้ารายละเอียด ไม่กระทบหน้าอื่น
- id ที่ไม่อยู่ใน registry เลย (เช่น registry ยังไม่โหลด) จะแสดง "Exercise" แทนรหัส

### verify

`pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` 258 tests ผ่าน · e2e 390px (Playwright, ปลอม auth + seed session ด้วย `setState` ไม่ผ่าน action → ไม่แตะ Supabase; revert `main.tsx` แล้ว): ท่า `db-0597`/`db-0857` ไม่มีชื่อ → แสดงชื่อจาก registry ถูกต้อง · registry ใส่ 2 ท่าเองเพราะไลบรารีโหลดจาก Supabase ซึ่งไม่ได้ล็อกอินจริง · ยังไม่ได้เปิด session จริงบน production

### ไม่ทำรอบนี้

- ไม่เก็บ `name` ลง session ตอนสลับ/เพิ่มท่า (ตั้งใจให้ชื่อตามไลบรารีเสมอ ตามคอมเมนต์ใน `LoggerPage`)

---

## 2026-10-25 — รอบ 68 (✅ SHIPPED, deploy main): เคลียร์ Start Date แล้ว Save → โปรแกรมกลับเป็น NOT STARTED

เดิม ProgramSetupSheet เคลียร์วันที่ได้แต่ปุ่ม Save กดไม่ได้ (`isValid` ต้องมี startDate) · รอบนี้ให้ Save ได้และถอนการตั้งค่าโปรแกรม · commit `c741fe5`

### ทำอะไร

- `store/useProgramStore.ts` — action ใหม่ `clearConfig(programId)`: ลบ `configs[programId]` + `paused: false` + `queueStateSync` · `getProgramStatus` อ่าน "ไม่มี config" เป็น `not_setup` (กลุ่ม NOT STARTED) อยู่แล้ว
- `features/programs/ProgramSetupSheet.tsx` — `isUnstart` = โหมด setup + startDate ว่าง + มี config เดิม → ปุ่มเป็น "Save" กดได้ (ไม่ต้องกรอก 1RM) แล้วเรียก `clearConfig` · โปรแกรมที่ยังไม่เคยตั้งค่า + วันที่ว่าง ยังกดไม่ได้เหมือนเดิม · โหมด restart ไม่เปลี่ยน
- `store/clearConfig.test.ts` (ใหม่) — 2 เคส: กลับเป็น `not_setup` + unpause · progress รายวันไม่หาย

### ผลกระทบ (จัดการแล้ว)

- progress รายวัน / day layout / History ไม่ถูกลบ (ต่างจาก Restart) · ตั้งค่าใหม่ภายหลังแล้วความคืบหน้าเดิมกลับมา · `activatedAt` ไม่ถูกแตะ
- sheet ยังเปิดมาพร้อมวันที่ = วันนี้ (ไม่ดึง startDate เดิม) — ไม่ได้เปลี่ยน

### verify

`pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` 257 tests ผ่าน · ยังไม่ได้ click-through e2e (Playwright MCP เชื่อมต่อไม่ได้) — ควรลอง: เปิดโปรแกรมที่ ACTIVE → Setup → เคลียร์วันที่ → Save → ต้องไปอยู่กลุ่ม NOT STARTED

### ไม่ทำรอบนี้

- ไม่ล้าง progress ตอน un-start (ใช้ Restart แทน) · ไม่ prefill startDate เดิมใน sheet

---

## 2026-10-23 — รอบ 67 (✅ SHIPPED, deploy main): ปรับโปรแกรม 12-week SBD (Mon/Fri) + accessory อ่านค่าสดจากโปรแกรม

ปรับโปรแกรม built-in `sbd-12w` ตามที่ผู้ใช้ขอ · พบว่าแก้แล้วไม่ขึ้นในแอปเพราะ layout ที่บันทึกไว้ใน localStorage → แก้ที่ต้นเหตุ · commit `376593b` (sets Mon) · `e00ad3c` (dayLayout) · `827b9b6` (ลบ Squat Volume Fri) · `b4528b1` (trigger redeploy)

### ทำอะไร

- `lib/twelveWeekProgram.ts` — Speed Bench วัน Mon ทั้ง 12 สัปดาห์ → **3 sets** (เดิม 4–10) · Deadlift Volume วัน Mon ทั้ง 12 สัปดาห์ → **2 sets** (เดิม 2–4) · ลบ **Squat Volume วัน Fri** ทั้ง 12 สัปดาห์ · แก้เฉพาะ `sets` ของ 2 ท่าแรก reps/pct/rpe ไม่เปลี่ยน
- `lib/dayLayout.ts` (`resolveDayExercises`) — accessory ที่มาจากโปรแกรม (id ตรงกับแถวสดและ `sameRow`) อ่านค่าจากโปรแกรมสดทุกครั้ง · เดิมมีแค่ main ที่อ่านสด ส่วน accessory ใช้สำเนาที่ `setDayLayout` เก็บไว้ทั้งแถว (รวม sets เดิม) → ผู้ใช้ที่เคยแก้วันนั้นไม่เห็นการเปลี่ยน
- `lib/dayLayout.test.ts` (ใหม่) — 3 เคส: อ่านสด · ทิ้งแถวที่โปรแกรมลบแล้ว · เก็บท่าที่ผู้ใช้เพิ่มพร้อมลำดับเดิม

### ผลกระทบ (จัดการแล้ว)

- แถว accessory ที่ id เป็น built-in key (`exerciseId|name|i`) แต่โปรแกรมไม่มีแล้ว → ถูกทิ้งจาก layout (กัน Squat Volume ค้าง) · แถวที่ผู้ใช้เพิ่ม/สลับท่าเองคงตามที่บันทึก · ลำดับที่จัดไว้คงเดิม (`accIdx` ข้ามแถวที่ถูกทิ้ง)
- ⚠️ ผู้ใช้ที่เคยแก้ sets ของ accessory ของโปรแกรมด้วยมือ (ท่าเดิม) จะถูกแทนด้วยค่าจากโปรแกรม

### Deploy (สาเหตุที่ล่าช้า)

push แล้ว production ไม่เปลี่ยน — Vercel บล็อก: (1) "not a member of the team" (Hobby + repo private) · (2) "commit email `TRUAI-ITD@thairung.co.th` could not be matched to a GitHub account" · แก้โดยตั้ง repo เป็น **public** + push commit ว่าง `b4528b1` → deploy ผ่าน (ผู้ใช้ยืนยัน)
- ❗ ถ้า deploy ติดอีก: เพิ่มอีเมลนี้ใน GitHub Settings → Emails (verify) แล้ว Redeploy
- ❗ repo เป็น public แล้ว — **ยังไม่ได้ตรวจ** ว่า history มีไฟล์ลับหลุด (`TEST_ACCOUNTS.md`, `*.local`, `.env*`) หรือไม่ (`git log --all -- <file>`)

### verify

`pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` 255 tests ผ่าน · ผู้ใช้ยืนยันบน production ว่าเปลี่ยนแล้ว · ยังไม่ได้ click-through e2e 390px

### ไม่ทำรอบนี้

- ไม่ได้ปรับ Speed Bench / Deadlift Volume วันอื่น (โปรแกรมมีเฉพาะวัน Mon) · ไม่ได้ตรวจประวัติ git หาของลับ (ดูด้านบน)

---

## 2026-10-21 — รอบ 66 (✅ SHIPPED, deploy main): Quick Templates เพิ่ม Squat / Bench / Deadlift / SBD Day

เพิ่ม 4 template แนว powerlifting ต่อท้าย QUICK TEMPLATES (หน้า Programs) · commit `f120481`

### ทำอะไร

- `lib/data.ts` (`PROGRAMS`) — `pl-squat` Squat Day · `pl-bench` Bench Press Day · `pl-deadlift` Deadlift Day · `pl-sbd` SBD Day (ครบ 3 ท่า)
- ทุกท่าแยก 2 แถว `<ท่า> — Top set` / `<ท่า> — Back-off` ผ่านฟิลด์ `name` (วิธีเดียวกับ `CreateProgramPage`) · ใช้ exerciseId เดิม `squat`/`bench`/`deadlift` + `isMain: true`
- แต่ละแถวมี 1 เซ็ต `w:0, r:0` → ช่องน้ำหนัก/reps ใน Logger ว่าง (`s.w || ''`) ให้กรอกเอง · เพิ่มเซ็ตเองใน Logger
- id ไม่มี `/` (LoggerPage ใช้ `a/b/c` แยกวันของโปรแกรมจริง)

### ผลกระทบ (จัดการแล้ว)

Quick Template ไม่เข้า `customPrograms` และไม่ mark ความคืบหน้าโปรแกรม แต่จบแล้วเข้า History ตามปกติ · Top set/Back-off ของท่าเดียวกันรวมเป็นแถวเดียวในสถิติ session (`sessionStats`)

### verify

`pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` 252 tests ผ่าน · **ยังไม่ได้ click-through e2e** — ควรเช็คที่ 390px: การ์ดใหม่ 4 ใบขึ้น · กดแล้ว Logger เปิดพร้อมแถวถูกต้อง · ช่องว่าง · จบแล้วเข้า History

### ไม่ทำรอบนี้

- ไม่ใส่น้ำหนัก/reps ตั้งต้น (ตามที่ผู้ใช้ขอ) · Back-off เริ่มแค่ 1 เซ็ต

---

## 2026-10-21 — รอบ 65 (✅ SHIPPED, deploy main): Public Programs ดู preview ก่อน GET

บั๊ก/UX: กดการ์ดใน PUBLIC PROGRAMS (หน้า Programs) แล้ว `importShare` + `addCustomProgram` ทันที — ยังไม่ได้ดูโปรแกรมก่อน ·
commit `5227738` (หลัก) · `eb4434a` (ปุ่ม Close เป็นอังกฤษ)

### ทำอะไร

- **`PublicProgramSheet.tsx`** (ใหม่) — bottom sheet "Preview Program": ชื่อ/คำอธิบาย/pill (weeks · days/wk · focus) · ทุกสัปดาห์กดขยายดูวัน + ท่า (`sets×reps @%/RPE`, วิ่งแสดง km/min, label) · สัปดาห์แรกเปิดไว้ · ปุ่ม `CLOSE` + `GET PROGRAM`
- **`ProgramsPage.tsx`** — การ์ดเปลี่ยน `GET →` เป็น `VIEW →` กดแล้วเปิด sheet (`previewPublic` state) · เพิ่มโปรแกรมเฉพาะตอนกด `GET PROGRAM` (`handleImportPublic` เดิม) แล้วปิด sheet + นำทางไป `/programs/:id`

### verify

`pnpm build` ผ่าน · ESLint ผ่าน · **ยังไม่ได้ click-through e2e** — ควรเช็คที่ 390px: กดการ์ด → sheet เปิดโดยไม่เพิ่มโปรแกรม · ขยาย/ยุบสัปดาห์ · GET PROGRAM เพิ่มและไปหน้าโปรแกรม

### ไม่ทำรอบนี้

- ไม่ใส่ตั้งค่า start date/1RM ใน sheet — GET แล้วไปตั้งที่หน้าโปรแกรมเหมือนเดิม

---

## 2026-10-20 — รอบ 64 (✅ SHIPPED, deploy main): Home เลือกโปรแกรมตามช่วงวัน + Programs จัดกลุ่มตาม status

บั๊กที่เจอ: ตั้ง 12 Weeks SBD Peaking เริ่ม 26/10 ทั้งที่วันนี้ 20/10 แล้ว Hybrid (END 26/10) ยังเล่นอยู่ → Home ขึ้น 12 Weeks เพราะ `pickCurrentProgramId` ดูแค่ `activatedAt`/เล่นล่าสุด (setConfig stamp `activatedAt = now` จึงแซงตัวที่เล่นอยู่) และ `scheduledWeekNum` บีบ ≥ W1 ก่อนถึงวันเริ่ม ·
commit `b6a9cd6` (หลัก) · `2322cb3` (ล้าง START DATE ในฟอร์ม)

### ทำอะไร

- **สถานะตามวัน** (`lib/programStatus.ts`) — `programDateState(config, now)` → `upcoming | running | over` (endDate เป็น "วันถัดจากวันสุดท้าย" = `programEndDate` → 26/10 สลับพอดี · `startDate` ว่าง = running) · `daysUntilStart` ·
  `ProgramStatus` เพิ่ม `ended` (เลย endDate + ทำไม่ครบ) · **ไม่มี status `upcoming`** — ยังไม่ถึงวันเริ่มถือเป็น `active` · `getProgramStatus(…, now)` · completed/paused ชนะสถานะวัน
- **Home** — `pickHomeProgram` แทน `pickCurrentProgramId`: ① โปรแกรมที่ช่วงวันครอบวันนี้ (รวม paused) → เล่นล่าสุดชนะ, เท่ากัน → startDate ใหม่กว่า ② ไม่มี → **การ์ด UPCOMING PROGRAM** นับถอยหลังของตัวที่เริ่มใกล้สุด (`DashboardPage.tsx`) ③ ไม่มี → ตัวที่เลย endDate แต่ยังไม่ครบ (คนทำช้ายังเห็นโปรแกรม; รอบ 38) · upcoming ชนะ overdue กันโปรแกรมที่เลิกเล่นบังคิว
- **Programs** (`ProgramsPage.tsx`) — รวม STRUCTURED + MY PROGRAMS เป็นลิสต์เดียวจัดกลุ่ม `groupProgramsByStatus`: **ACTIVE → PAUSED → ENDED → COMPLETED → NOT STARTED** (กลุ่มว่างไม่แสดง) ·
  ใน ACTIVE: ตัวที่เล่นอยู่ก่อน (ซ้อมล่าสุด) แล้วตัวที่ยังไม่ถึงวันเริ่ม (เริ่มใกล้สุดก่อน) · การ์ดตัวที่ยังไม่เริ่มเขียน "เริ่ม DD/MM/YYYY · อีก N วัน" · แถบสีซ้ายตาม status (`statusStripe` = สีเดียวกับป้าย) · การ์ด built-in เพิ่มป้าย `BUILT-IN` · ปุ่มพักกดได้ใน active/paused/ended
- **ล้าง START DATE** (`2322cb3`, `ProgramSetupSheet.tsx` + `ImportProgramSheet.tsx`) — กด clear แล้วล้างทั้ง START DATE และ PROGRAM END DATE ในฟอร์ม · ปุ่ม Start/Restart กดไม่ได้จนกว่าจะเลือกวันใหม่ (กันไม่ให้ `startDate` ว่างลง config)

### ผลกระทบ (จัดการแล้ว)

เทสต์เดิมที่ใช้ config ปี 2026-01 แล้วคาด `active` ต้องส่ง `now` คงที่ · PHASE `Deload` สี/ป้ายอื่น ๆ ไม่เกี่ยว · สถานะคำนวณจากวันที่ตอน render ไม่เก็บ → ไม่ migrate, ไม่แตะ Supabase

### verify

`pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` 252 ผ่าน (ใหม่ใน `programStatus.test.ts`: date state / status ตามวัน / `pickHomeProgram` กรณีเจ้าของเป๊ะ — 20/10 → Hybrid, 26/10 → 12 Weeks / countdown / overdue fallback / overlap / paused / `groupProgramsByStatus` ลำดับ) ·
e2e 390px (Playwright, seed ผ่าน `setState`): Home ขึ้นตัวที่กำลังเล่นแม้ตัวอื่น activate ทีหลัง · เอาตัวที่เล่นออก → การ์ด countdown "6 วันก่อนเริ่ม" · ล้าง START DATE ใน Setup sheet → ทั้งสองช่อง `DD/MM/YYYY`, ปุ่ม disabled, เลือกใหม่ → END DATE คำนวณถูก ·
⚠️ ยังไม่ได้ดูหน้า Programs แบบจัดกลุ่มใหม่ทั้งหมด (หลังรวมสองส่วน/แถบสี/กลุ่ม PAUSED) ด้วยตาเองใน e2e · ยังไม่ได้ทดสอบ `ImportProgramSheet` (ต้องอัปโหลด Excel) และโหมด Restart

### ไม่ทำรอบนี้

- ช่อง SESSION DATE ใน `FinishReview.tsx:133` — กด clear แล้ววันที่ว่าง + ขึ้น "บันทึกย้อนหลัง" ทั้งที่บันทึกเป็นวันนี้ (store ตกไปใช้เวลาปัจจุบัน) ยังไม่แก้ → แก้ได้ด้วย `iso || today` เหมือนช่องอื่น
- แถบ progress ในการ์ดยังสีเดิม (ไม่ตามสถานะ)
- ใช้ `endDate` ที่เก็บใน config — ถ้าผู้ใช้เคยตั้งผิด สถานะ ENDED จะผิดตาม
- ล้างวันที่ของโปรแกรมที่เริ่มไปแล้วยังทำไม่ได้ (ล้างได้เฉพาะในฟอร์มตั้งค่า/Restart)

---

## 2026-10-20 — รอบ 63 (✅ SHIPPED, deploy main): จำกัดสิทธิ์ Edit โปรแกรมตาม role

เดิมทุก role กดปุ่ม Edit รายวัน (`WeekDays`) ได้หมด รวมถึงโปรแกรม built-in · ตอนนี้ built-in (12 Weeks SBD Peaking) แก้ได้เฉพาะ admin, custom แก้ได้ admin/coach, athlete ไม่เห็นปุ่ม · commit `9289f0f`

### ทำอะไร

- `lib/programPermissions.ts` ใหม่ — `canEditProgram(isCustom, { isAdmin, isCoach })` เก็บกฎไว้จุดเดียว · เทสต์ `programPermissions.test.ts` 2 เคส (239 เทสต์รวม)
- `WeekDays.tsx` — ซ่อนปุ่ม Edit ใน `DayCard` + ไม่ render `DayEditSheet` เมื่อไม่มีสิทธิ์ (prop `canEdit`, ตัดสิน built-in/custom จาก `customPrograms.some(id)`)
- `ProgramsPage.tsx` — ปุ่มแก้โปรแกรมบนการ์ด MY PROGRAMS ต้องผ่าน `canEditProgram(true, …)` ด้วย
- ไม่ต้องแก้ `ProgramOverviewPage` (เช็ก `isCoach || isAdmin` อยู่แล้ว) และ `CreateProgramPage` (เด้งออกถ้าไม่ใช่ coach/admin อยู่แล้ว)

### ผลกระทบ (จัดการแล้ว)

override รายวันที่ผู้ใช้เคยแก้ไว้ (`customAccessories`) ยังถูกใช้แสดงผลต่อ — แค่แก้เพิ่มไม่ได้

### verify

`pnpm build` ผ่าน · ESLint ผ่าน · `pnpm test` 239 ผ่าน · e2e 390px (Playwright, ฉีด role ผ่าน `useAuthStore.setState` ไม่เรียก action ที่ sync): Week 4 ของ 12 Weeks → athlete 0 / coach 0 / admin 4 ปุ่ม · Week ของ custom → athlete 0 / coach 1 / admin 1 · การ์ด MY PROGRAMS → athlete 0 / coach 1 · revert `main.tsx` แล้ว ·
⚠️ ยังไม่ได้ทดสอบ: กด Edit แล้วเปิด `DayEditSheet` จริง · พิมพ์ `/programs/<id>/edit` ตรงด้วย athlete (อ่านโค้ดว่าเด้งออก) · การ์ดของ admin ในหน้า Programs

### ไม่ทำรอบนี้

- **เป็น UI gate เท่านั้น** — override รายวันเก็บใน program state ของผู้ใช้เอง (`custom_accessories`) ไม่มีตารางกลาง/RLS ให้กัน
- admin แก้ built-in ยังมีผลกับบัญชี admin เอง ไม่ใช่ทุกคน — ถ้าอยากให้การแก้ของ admin เปลี่ยนให้ทุกคนต้องเก็บ override กลางใน Supabase (ตาราง + RLS) เป็นงานแยก
- ตัวช่วย e2e: Supabase ถูก config → `init()` รีเซ็ต user ปลอม; แก้โดย `__auth.setState({ init: () => {} , ... })` ก่อน navigate (เสริม memory `e2e-auth-gated-pages`)

---

## 2026-10-20 — รอบ 62 (✅ SHIPPED, deploy main): 12 Weeks SBD Peaking — Deload W4/W8 + ปรับ Week 12

แก้โปรแกรม built-in `sbd-12w` สองก้อน: `5acfed2` (phase Deload) · `de9997c` (Week 12 ตามตารางที่เจ้าของส่งมา)

### ทำอะไร

- **phase `Deload` ใหม่** — `ProgramPhase` (`packages/shared/src/types.ts`) เพิ่ม `'Deload'` · `twelveWeekProgram.ts` W4 (เดิม Accumulation) + W8 (เดิม Intensification) → `Deload` ·
  `PHASE_COLOR` เพิ่ม `Deload: '#94a3b8'` ใน `DashboardPage` / `ProgramsPage` / `ProgramOverviewPage` / `WeekDetailPage` ·
  `excelImport.ts` `mapPhase` ตรวจ `deload` ก่อน (เดิมตกไป Accumulation) · น้ำหนัก/เซ็ตของ W4/W8 ไม่แตะ (เป็นสัปดาห์เบาอยู่แล้ว)
- **Week 12** — จันทร์ `Deload Squat` (Squat 3×2 @65% · Bench 4×3 @62.5% · Deadlift 2×2 @65%) · อังคาร `Deload Bench` (Bench 3×2 @70% Pause 1 วิ) ·
  พฤหัส Bench 2×3 @60% · ศุกร์ `Test PR` (Squat/Bench/Deadlift อย่างละ 3 attempts @90/97/102%, RPE 8/9/9.5) ·
  Deadlift attempts ย้ายจากจันทร์ → ศุกร์ · ทุกแถว `type: 'main'` + `note` ตามตาราง · ชื่อท่า Bench จันทร์/พฤหัสเป็น "Bench Press" (เดิม Speed Bench / Bench Volume)

### ผลกระทบ (จัดการแล้ว)

phase ของ Week 12 ยังเป็น `Taper` (ไม่ได้ใช้ `Taper/Test`) · ชื่อวันจันทร์ "Deload Squat" แต่มี Bench + Deadlift ด้วย — เจ้าของเลือกชื่อเอง

### verify

`pnpm build` ผ่าน · `pnpm test` 237 ผ่าน · ESLint ผ่าน · ⚠️ ยังไม่ได้ click-through e2e (ควรเช็ค ProgramOverview ว่า W4/W8 เป็นป้ายเทา Deload และ W12 ศุกร์มี 9 attempts ใน Logger)

### ไม่ทำรอบนี้

- ไม่ได้ migrate โปรแกรมที่ผู้ใช้บันทึกไว้ใน localStorage/Supabase ไปแล้ว → ใครเริ่ม `sbd-12w` ก่อนหน้านี้อาจยังเห็น phase/Week 12 เดิมจนกว่าจะ `restartProgram` (ยังไม่ได้ตรวจ)
- `description` ของโปรแกรมยังเขียน "Accumulation → Intensification → Peaking → Taper/Test" ไม่ได้ใส่ Deload

---

## 2026-10-15 — รอบ 61 (✅ SHIPPED, deploy main): ระยะวิ่ง (km) ใน Dashboard + สรุปเดือน History

ต้นเรื่อง: วิ่งแล้ว WEEKLY VOLUME ไม่ขึ้น เพราะ `weeklyVolume` รวมแค่ `Session.volume` (kg×reps) — `runs` (`RunEntry`) เก็บแยก มีแค่ km/นาที ไม่มี kg ·
วงแหวนแคลอรี่นับวิ่งอยู่แล้ว (`weeklyCalories`) · ไม่แตะ DB/types

### ทำอะไร

- **Dashboard** — `weeklyVolume(history, runs = [])` (`lib/utils.ts`) คืน `runKm` ต่อวันเพิ่ม (ช่วง `[d, next)` local เดิม) ·
  `DashboardPage.tsx`: ถ้าสัปดาห์มีวิ่ง → หัว `WEEKLY TRAINING` + ขวา `N kg · X km` (ยอดรวมสัปดาห์) + legend `LIFT kg / RUN km` +
  แท่งคู่ต่อวัน (ยก = accent/`.today` เดิม, วิ่ง = `.bar-fill.run` `#60a5fa`) · แต่ละ series scale กับ peak ของตัวเอง (kg/km แชร์แกนไม่ได้) ·
  ไม่มีวิ่งในสัปดาห์ → กราฟเดิมทุกอย่าง (`WEEKLY VOLUME · PEAK … kg`)
- **History** — `MonthSummary.runKm` (`lib/historyCalendar.ts` `monthSummary`) · `HistoryPage` StatStrip ต่อท้าย `· X km` สีน้ำเงิน (เฉพาะเดือนที่มีวิ่ง)
- หน่วย km เลือกเพราะ "volume" ของการวิ่ง = ระยะ (นาทีให้รางวัลการวิ่งช้า, kcal ซ้ำกับวงแหวน) — เจ้าของเลือก "แท่งซ้อนในกราฟเดียว"

### verify

- `pnpm test` 237 ผ่าน (ใหม่ `lib/weeklyVolume.test.ts` 3 เคส: แยก kg/km รายวัน · วิ่ง 23:30 local อยู่วันเดิม · นอกสัปดาห์=0;
  `historyCalendar.test.ts` เช็ค `runKm`) · `pnpm build` ผ่าน · ESLint ผ่าน
- เปิด `pnpm dev` ให้เจ้าของดูแล้ว · ⚠️ ผมยังไม่ได้ตรวจ 390px เอง — เช็คหัว+ยอดรวมบรรทัดเดียว, แท่งคู่ 7 วันไม่แคบเกิน

---

## 2026-10-15 — รอบ 60 (✅ SHIPPED, deploy main): ลบ Dynamic Island + home indicator ปลอม

ของตกแต่งเลียนแบบ iPhone ที่ติดมาจาก mockup ตั้งแต่ commit แรก (`a7b285c`) — บน iPhone จริงซ้อนกับของจริง, บน Android/คอมโผล่มาเปล่า ๆ

### ทำอะไร

- `components/layout/AppShell.tsx` — ลบ `<div className="dynamic-island" />` (กล่องดำ 126×37 กลางขอบบน) + `.home-indicator` (ขีด 139×5 ล่างจอ) + ตัวแปร `isDark` ที่ใช้แค่ตรงนั้น
- `index.css` — ลบ `.dynamic-island` / `.home-indicator` / `.home-indicator-bar`

### ผลกระทบ

- ทั้งคู่เป็น `pointer-events: none` → ไม่มี interaction หาย
- ระยะขอบ**ไม่ได้แตะ**: `.atlas-screen` `padding-top: 56px` · `.bottom-nav` `padding-bottom: 24px` ยังเป็นค่าตายตัว ·
  ไม่มี `env(safe-area-inset-*)` เลยทั้งแอป แม้ `index.html` ตั้ง `viewport-fit=cover` · กรอบ 402×874 มุมมน 48px บนจอ >440px (desktop mockup) ยังอยู่

### verify

- `pnpm build` ผ่าน · ESLint ผ่าน · grep ไม่เหลือ reference
- ⚠️ ยังไม่ได้ดูบน iPhone จริง — เช็คว่าหัวข้อไม่ชนรอยบาก/BottomNav ไม่ชนแถบล่าง

### 📌 ค้างต่อ (ถ้าเจอปัญหา)

- เปลี่ยน padding ตายตัวเป็น `max(56px, env(safe-area-inset-top))` / `env(safe-area-inset-bottom)` ที่ `.atlas-screen`, `.bottom-nav`, `.sheet`, `.resume-bar`

---

## 2026-10-15 — รอบ 59 (✅ SHIPPED, deploy main): ปุ่ม popup GIF ท่าในหน้า RECORDING

งาน frontend ล้วน — ไม่แตะ DB / SQL / edge function (`gif_path` อยู่ใน registry ตั้งแต่โหลดแอปแล้ว, GIF โหลดตรงจาก CDN)

### ทำอะไร

- **ใหม่** `features/logger/ExerciseGifSheet.tsx` — bottom sheet (`.sheet-backdrop`/`.sheet` แบบ `SwapSheet`): ชื่อท่า · GIF 1:1
  (กรอบเดียวกับ `ExerciseDetailPage`, onError → `IconDumbbell`) · pill group/equipment · attribution ExerciseDB · ปิดด้วย × หรือแตะ backdrop
- `LoggerPage.tsx` — state `showGif` + ปุ่ม `IconPlay` หน้าปุ่ม Reorder/Swap · แสดงเฉพาะเมื่อ `exerciseGifUrl(exMeta.gifPath)` ไม่ null

### ผลกระทบ (จัดการแล้ว)

- ท่า builtin 19 ท่า (`squat`/`bench`/`deadlift` ฯลฯ) ไม่มี `gifPath` → **ไม่มีปุ่ม** (เจ้าของตกลงให้ข้าม) · ท่า `db-*` เท่านั้นที่มี
- ไม่ต้องปิด popup ตอนเปลี่ยนท่า — backdrop บังทั้งจอ เปลี่ยนท่าระหว่างเปิดไม่ได้

### verify

- `pnpm build` ผ่าน · ESLint ผ่าน
- ⚠️ ยังไม่ได้ดูหน้าจริงที่ 390px — เช็ค: ชื่อท่ายาว + 3 ปุ่มไม่ล้น · GIF ใน sheet ไม่สูงเกินจอ · ท่า builtin ไม่มีปุ่ม

### ไม่ทำรอบนี้

- GIF ให้ท่า builtin (map ไป id dataset ใน `data.ts`) — เจ้าของให้ข้าม · INSTRUCTIONS ใน popup (ต้อง fetch Supabase ทุกครั้ง)

---

## 2026-10-15 — รอบ 58 (✅ SHIPPED, deploy main): สีป้าย Body Composition บน Profile ตรงกับ PROGRESSION

ต่อจากรอบ 57 · แก้ไฟล์เดียว `apps/web/src/features/profile/ProfilePage.tsx`

### ทำอะไร

- ป้าย WEIGHT / MUSCLE / FAT% ในกล่องสรุปค่าล่าสุดใช้สีจาก `measureDef(...).color` (น้ำเงิน/เขียว/ส้ม) เหมือนกล่องใน `/body` ·
  ป้าย `FAT` → `FAT%` ให้ตรงกัน · ตัวเลขยังสี `var(--text)` เหมือนเดิม

### verify

- `pnpm build` ผ่าน · ESLint ผ่าน · ⚠️ ยังไม่ได้ดูหน้าจริงที่ 390px

---

## 2026-10-15 — รอบ 57 (✅ SHIPPED, deploy main): Profile trend เป็นกราฟ 3 เส้นเหมือน PROGRESSION (ALL)

ต่อจากรอบ 56 (ที่ทำเป็นเส้น weight เส้นเดียว) · แก้ไฟล์เดียว `apps/web/src/features/profile/ProfilePage.tsx`

### ทำอะไร

- `MetricChart` ในการ์ด BODY COMPOSITION ใช้ `buildNormalizedSeries(bodyMetrics)` (Weight/Muscle/Fat เป็น %Δ เทียบค่าแรกของแต่ละค่า, `unit="%Δ"`)
  เหมือนโหมด ALL ของ `/body` · หัวข้อเป็น "TREND · % เทียบค่าแรกของแต่ละค่า" · guard `bodyMetrics.length >= 2`
- ลบ `trend`/`trendMin`/`trendMax` (ไม่ใช้แล้ว) · ใช้ข้อมูลทั้งหมด ไม่จำกัด 10 ครั้งล่าสุดแล้ว (ต่างจากรอบ 56)

### ผลกระทบ (จัดการแล้ว)

- กล่อง WEIGHT/MUSCLE/FAT ด้านบนยังโชว์ค่าจริง (kg/%) · Muscle/Fat ที่มีไม่ถึง 2 ครั้งเส้นอาจไม่ขึ้น (พฤติกรรมเดียวกับ `/body`)

### verify

- `pnpm build` ผ่าน · ESLint ผ่าน
- ⚠️ ยังไม่ได้ดูหน้าจริงที่ 390px · ไม่ได้รัน `pnpm test`

---

## 2026-10-15 — รอบ 56 (✅ SHIPPED, deploy main): Profile weight trend เปลี่ยนจากแท่งเป็นกราฟเส้น

commit `15f33b6` (feat) · แก้ไฟล์เดียว `apps/web/src/features/profile/ProfilePage.tsx`

### ทำอะไร

- การ์ด BODY COMPOSITION ใน Profile: แท่ง `MiniBars` ใต้ "WEIGHT TREND · min–max kg" (น้ำหนัก 10 ครั้งล่าสุด, 1 แท่ง = 1 ครั้งชั่ง, ไม่มีแกน/วันที่) →
  `MetricChart` ตัวเดียวกับหน้า `/body` (เส้นสี `measureDef('weight').color`, แกน + วันที่, `height={120}`) ·
  ป้อนข้อมูลด้วย `buildBodySeries(trend, 'weight')` · import `MiniBars` ออกจาก ProfilePage

### ผลกระทบ (จัดการแล้ว)

- guard `trend.length >= 2` เดิมยังอยู่ · ยังใช้ 10 ครั้งล่าสุด (`trend`) ไม่ใช่ทั้งหมดแบบ `/body`
- `MiniBars.tsx` **ไม่ลบ** — `AthleteDetailPage` (coach) ยังใช้อยู่

### verify

- `pnpm build` ผ่าน · ESLint ผ่าน
- ⚠️ **ยังไม่ได้ดูหน้าจริง** ที่ 390px (ความสูง 120 พอดีไหม, ป้ายแกนอ่านได้ไหม) · ไม่ได้รัน `pnpm test` (ไม่มี logic ใหม่)

### ไม่ทำรอบนี้

- ไม่เปลี่ยนเป็นข้อมูลทั้งหมดแบบ `/body` · ไม่แตะกราฟใน `AthleteDetailPage`

---

## 2026-10-14 — รอบ 55 (✅ SHIPPED, deploy main): Admin reset รหัสผ่าน + Username

commit `93e76bf` (feat) · SQL §2l รันแล้ว + edge function `admin-users`/`auth-login` deploy แล้ว (เจ้าของทำเอง) **ก่อน** push

### ทำอะไร

- **DB** `SUPABASE_SETUP.md §2l` — `profiles.username` (unique `lower()`, ตัวพิมพ์เล็ก `[a-z0-9_.]{3,20}`) +
  `profiles.must_change_password` · แก้ trigger `handle_new_user` copy username จาก metadata (ซ้ำ/ผิดรูปแบบ→null ไม่ให้ signup พัง) ·
  RPC `username_available` (anon) / `set_username` / `clear_must_change_password` · **ไม่เปิด UPDATE policy บน `profiles`**
  (ไม่งั้นแก้ `role` ตัวเองได้)
- **Edge** `admin-users` เพิ่ม action `reset-password {userId,password,mustChange}` (ห้ามรีเซ็ตตัวเอง/แอดมินคนอื่น, ≥6 ตัว,
  เขียน flag หลังเปลี่ยนรหัสสำเร็จ) + `list` คืน `username`/`mustChangePassword` · **ใหม่** `auth-login` — username→email ฝั่ง server
  แล้ว `signInWithPassword` คืนแค่ token (email ไม่รั่วไป client) · login ด้วย email ยังเรียก Supabase ตรงเหมือนเดิม
- **Client** `lib/username.ts` (+test) · `lib/authApi.ts` · `useAuthStore` (`username`, `mustChangePassword`, `profileLoaded`,
  `signIn(identifier)`, `signUp(email,username,password)`) · `AuthPage` (สมัคร 3 ช่อง + เช็ค username ว่าง, login ช่อง "Email or Username") ·
  `ForceChangePasswordPage` + เกตใน `AppShell` · `ProfilePage` (แสดง/แก้ Username) · `AdminPage` (ปุ่ม **Reset PW**: ช่องรหัส +
  Generate + checkbox บังคับเปลี่ยน, แสดงรหัสให้แอดมินอ่านให้ผู้ใช้หนเดียว) · `LOGIN_GUIDE.md`

### ผลกระทบ (จัดการแล้ว)

- **client ถูกเขียนให้ทนต่อ DB ที่ยังไม่มีคอลัมน์ใหม่** — `loadProfile` select 3 คอลัมน์ ถ้าล้มจะ fallback ไป `select('role')`
  (ทดสอบจริงแล้ว: DB ตอนนี้ยังไม่มีคอลัมน์ → ได้ 400 → fallback → role/Coach ยังอยู่) · แต่ username/เกตเปลี่ยนรหัสจะไม่ทำงานจนกว่าจะรัน SQL
- **`profileLoaded` ตั้งครั้งเดียวต่อการ sign in และไม่ reset ตอน SIGNED_IN ซ้ำ** — Supabase ยิง SIGNED_IN ซ้ำเวลากลับมาที่แท็บ
  ถ้าเกตผูกกับ `roleLoaded` (ที่ reset ทุกครั้ง) ทั้งแอปจะ unmount กลาง workout
- **trigger ต้องจับ `unique_violation` แยก** — `on conflict do nothing` เปล่า ๆ จะกลืนทั้งแถว profile เมื่อ username ซ้ำ

### verify

- `pnpm test` ผ่าน 234 เทสต์ (ใหม่: `username.test.ts`) · `pnpm build` ผ่าน · ESLint ผ่าน
- Playwright 390px (บัญชีทดสอบ coach, **ไม่ได้เขียนข้อมูลลง Supabase**): หน้า Sign Up มี 3 ช่อง + แจ้ง error username สั้นเกิน ·
  Profile ขึ้นปุ่ม "+ ตั้ง Username" · fallback ตอน DB ไม่มีคอลัมน์ทำงาน (0 พังของ role)
- **หลังรัน SQL + deploy function แล้ว (2026-10-14)** ทดสอบกับบัญชี `athlete.b@atlaslog.app` (รหัสถูกเปลี่ยนเป็น `AtlasTest!23456` ผ่าน admin Reset PW แล้ว ดู `TEST_ACCOUNTS.md`):
  RPC ทั้ง 3 · `auth-login` (username ถูก/ผิด/มั่ว, ตัวพิมพ์ใหญ่) · login ด้วย username บนหน้าเว็บ · แก้ Username ซ้ำ/ผิดรูปแบบถูกปฏิเสธ ·
  non-admin เรียก `reset-password` ได้ 403 · admin Reset PW แบบตั้งรหัสใหม่ใช้งานได้จริง · **แถวหน้า Admin ปรับเป็น 2 ชั้น** (ชื่อ/email ตัดบรรทัดเต็ม,
  ปุ่มอยู่แถวล่างแบบ wrap) ตรวจที่ 390px ด้วยข้อมูลจำลอง
- ⚠️ **ยังไม่ได้ทดสอบ:** สมัครด้วย username จริง (trigger ใหม่) · Reset PW แบบ "บังคับเปลี่ยน" + หน้าเปลี่ยนรหัส ·
  ยังไม่ได้ type-check edge function (ไม่มี Deno) · ข้อสมมติว่า GoTrue คืน "not confirmed" หลังตรวจรหัสผ่านแล้วยังไม่ได้ยืนยัน ·
  `athlete_b_test` ค้างอยู่ใน `profiles` ของบัญชีทดสอบ (ล้างด้วย SQL ได้)

### ลำดับ deploy (ทำครบแล้ว)

1. รัน SQL `SUPABASE_SETUP.md §2l` (SQL Editor) → 2. deploy `admin-users` (แก้) + `auth-login` (ใหม่) → 3. `/ship` →
4. ทดสอบรายการ "ยังไม่ได้ทดสอบ" ด้วยบัญชีทดสอบ (ยังค้างอยู่)

### 📌 ค้างต่อ

- ทดสอบ Reset PW แบบ **บังคับเปลี่ยน** + หน้า `ForceChangePasswordPage` ด้วยบัญชีทดสอบ (เช่น Athlete A) ·
  ทดสอบสมัครด้วย username จริง · ยืนยันว่า `handle_new_user` ตัวใหม่ทำงาน:
  `select prosrc like '%v_username%' from pg_proc where proname='handle_new_user'` ต้องได้ `true`
- ปิดสิทธิ์ anon บน RPC (ทดสอบพบว่า anon ยังเรียกได้ แต่ถูกกันด้วย `auth.uid()`):
  `revoke execute on function public.set_username(text), public.clear_must_change_password() from anon;`

### ไม่ทำรอบนี้ / ข้อจำกัด

- เกต "บังคับเปลี่ยนรหัส" เป็นฝั่ง client — ผู้ใช้เรียก RPC เคลียร์ flag เองได้ (กระทบแค่บัญชีตัวเอง)
- หลัง reset session เก่าอาจใช้ได้จน refresh token หมดอายุ (ไม่ได้ revoke)
- `auth-login` ไม่มี rate limit ของเราเอง (พึ่ง Supabase Auth) · ไม่ทำ Forgot-password ทางอีเมล
- Username แสดงเฉพาะ Profile + Admin (Coach/แจ้งเตือน/push ยังใช้ email)

---

## 2026-10-14 — รอบ 54 (✅ SHIPPED, ยังไม่ push): เปิด GIF ของ Library กลับ + สาเหตุที่เคยปิด

commit `4ac9995` (fix)

GIF ใน Library/detail ถูกปิดตั้งแต่รอบ 17 (`4f025d7`) เพราะบันทึกว่า host `static.exercisedb.dev` ตาย ·
รอบนี้ตรวจซ้ำแล้ว **host ตอบปกติ** จึงเปิดกลับ (แก้ค่าเดียว) · รอบ 17 เขียนว่า "NXDOMAIN ทั้งโลก"
ซึ่งเป็น**ข้อสรุปที่เกินหลักฐาน** — ดูหัวข้อสาเหตุด้านล่างก่อนสรุปว่า host ตายอีก

### ทำอะไร

- **`lib/utils.ts:43`** — `MEDIA_HOST = 'https://static.exercisedb.dev/media'` (เดิม `''`) + แก้คอมเมนต์ที่บอกว่า host ตาย
- **GIF ไม่ได้เก็บในโปรเจกต์และไม่ได้โหลดจาก GitHub** — เบราว์เซอร์ผู้ใช้โหลดตรงจาก
  `static.exercisedb.dev/media/<gif_path>.gif` (CDN ของ ExerciseDB บน Cloudflare) ทุกครั้ง ไม่ผ่าน Vercel/Supabase ·
  ในตารางเก็บแค่รหัส `gif_path` · GitHub (`hasaneyldrm/exercises-dataset`) ใช้ครั้งเดียวตอน ETL ดึง `exercises.json`

### 🔍 สาเหตุที่ GIF เคยไม่ขึ้น — ถ้าหายอีก **เช็คตามลำดับนี้ก่อน**

**สาเหตุจริงของเหตุการณ์ 2026-07-01 ยืนยันไม่ได้** · หลักฐานมีแค่ commit `4f025d7` บันทึกว่าได้ NXDOMAIN
(ไม่ได้จดว่าตรวจจากเครื่อง/เครือข่าย/DNS ไหน) · วันนี้โดเมนเดียวกัน resolve ได้ → มีแค่ข้อสันนิษฐาน:

1. **host ล่ม / DNS ของโดเมนมีปัญหาชั่วคราว** แล้วกลับมาเอง
2. **DNS ของเครือข่ายที่ใช้ทดสอบตอนนั้น resolve ไม่ได้** (เช่น DNS องค์กร) — คนอื่นอาจเห็นปกติ
3. **host ย้ายผู้ให้บริการ** (ตอนนี้อยู่หลัง Cloudflare)

**checklist เมื่อ GIF ไม่ขึ้นอีก** (ทำก่อนสรุปว่า "host ตาย"):
- `Resolve-DnsName static.exercisedb.dev` **จากเครือข่ายอื่นด้วย** (มือถือ 4G / DNS `1.1.1.1`) — ถ้าเครื่องเดียวพัง = ข้อ 2 ไม่ใช่ host
- `curl -I https://static.exercisedb.dev/media/2gPfomN.gif` → ต้อง `200 image/gif`
- สุ่ม `gif_path` หลายตัวจาก `supabase/seed/*.sql` (ถ้าพังบางตัว = media_id หาย ไม่ใช่ host ตาย)
- DevTools → Network ดูว่า error เป็น DNS (`ERR_NAME_NOT_RESOLVED`) / 4xx / CORS / blocked
- ถ้า host ตายจริง → ตั้ง `MEDIA_HOST = ''` (UI fallback ไอคอนอยู่แล้ว) แล้วค่อยหา host ใหม่

### verify

- `curl` สุ่ม `gif_path` 22 ตัว (ทุก ๆ 60 แถวของ seed) → **200 ครบ** แม้ส่ง `Origin`/`Referer` แบบเว็บแอป
  · **สุ่มแค่ 22 จาก 1,324 ท่า ไม่ได้ตรวจครบ**
- Playwright 390px (ใช้ session ที่ล็อกอินอยู่ ไม่เขียนข้อมูลลง Supabase): Library รูปโหลด **31/31** ไม่มีรูปพัง ·
  detail `/library/db-0001` แสดง GIF ใหญ่ + steps + target + secondary · 0 console errors
- `pnpm build` ผ่าน · ESLint ผ่าน

### ไม่ทำรอบนี้

- **ยังไม่ push / deploy** — แนะนำ `/ship`
- **ไม่ host GIF เอง** — repo `hasaneyldrm/exercises-dataset` มีโฟลเดอร์ `images/` `videos/` แต่ **ยังไม่ได้เปิดดู**
  ว่าข้างในมีอะไร/ตรงกับ `media_id` ไหม/ขนาดเท่าไร · ถ้าจะลดความเสี่ยง host ตายซ้ำ นี่คือทางสำรองที่ควรตรวจต่อ
  (ต้องดู license non-commercial ด้วย)
- **ไม่ได้วัดขนาดดาวน์โหลดจริง** (ไฟล์ละ ~90–100KB, 50 ท่าต่อหน้า, `loading="lazy"`)
- **ยังไม่ได้แก้ `CLAUDE.md`** ที่ยังเขียน Phase 6 เป็น "planned" และบอกว่า builtin 23 ท่า (จริง 19)

---

## 2026-09-15 — รอบ 53 (✅ SHIPPED, deploy main): โปรแกรมที่ done ครบ "จบ" จริง — `COMPLETED` เขียว + % ที่นับ skip

commit `986203d` (fix)

ผู้ใช้เล่นโปรแกรมจนครบ ทุก week ขึ้น **Done** (บางวัน **Skip**) แต่รู้สึกว่า "โปรแกรมยังไม่จบ" ·
ไล่โค้ดแล้ว **ตรรกะสัปดาห์ถูกอยู่แล้ว** — `isSettled` นับ `done`/`skipped` เท่ากัน `getProgramStatus`
คืน `'completed'` จริง และป้าย `COMPLETED` ก็ขึ้นแล้ว · **ปัญหาอยู่ที่ชั้นรายงานผลล้วน ๆ**:
ป้ายเป็น**สีเทา** ขณะที่ `ACTIVE` เป็น**สีเขียว** (จบแล้วดูด้อยกว่ากำลังเล่น) · แถบ `pct` จงใจไม่นับ skip
จึงขึ้น **`94% complete` ข้าง ๆ `COMPLETED`** · แถวสัปดาห์ขึ้น **`3/4 DAYS` ข้าง ๆ `DONE`**

### ทำอะไร

- **`lib/programStatus.ts`** — `settledDaysInWeek` · `ProgramProgress` **ลบ `pct` ทิ้ง** เหลือ
  `settledPct` (ถึง 100 ได้) + `trainedPct` + `settledDays` · `isProgramComplete()` ตัวใหม่
  แทนการเทียบผิดฝั่งที่ก๊อปไว้ 2 ที่ · `PROGRAM_STATUS_STYLE` ใช้ token แยกธีม
- **`ProgramOverviewPage`** — แถบ **สองโทน** (ซ้อมจริง / skip) · เลขหัวเป็น `settledDays/totalDays` ·
  legend `BarKey` มีสวอตช์สี · แถวสัปดาห์ใช้ `settledDaysInWeek`
- **`ProgramsPage`** — `pct` → `settledPct` 2 การ์ด (แถบยังโทนเดียว สูง 4px แยกสองโทนไม่ไหว)
- **`DashboardPage`** — `program.totalWeeks` → `program.weeks.length` ให้ตัวส่วนตรงกับ `doneWeeks`
  · **คงกรอบ "นับเป็นสัปดาห์" ไว้** เพราะป้ายเขียนว่า `{doneWeeks}/{n} weeks` สอดคล้องในตัว
- **`index.css`** — token ใหม่แยกธีม `--status-active` / `--status-done` / `--bar-trained`

### 🐛 บั๊กจริงที่เจอระหว่างทาง — weekly routine จบไม่ได้แล้วค้างถาวร

`CreateProgramPage:107-108` ให้ weekly routine `weeksNum = 1` → พอ settle วันครบ สัปดาห์เดียวนั้นจบ →
`getProgramStatus` คืน `'completed'` **ก่อน**ถึงสาขา `program.weekly` · routine ที่ตั้งใจให้เล่นซ้ำ
จึงขึ้น COMPLETED ถาวร และ**เสียปุ่ม pause ทั้งสองหน้า** (`ProgramOverviewPage:77`, `ProgramsPage:62`
gate ด้วย `active|paused`) + **ไม่มีปุ่ม Restart** (อยู่ในสาขา `!program.weekly`) = **ไม่มีทางออกจากสถานะนี้เลย**
· แถมพอเปลี่ยนสีรอบนี้ ป้ายจะกลายเป็น**เขียว** บนของที่วนซ้ำไม่มีวันจบ

### ผลกระทบ (จัดการแล้ว)

- **ลบชื่อ `pct` ทิ้งแทนที่จะเปลี่ยนความหมาย** — 4 call site destructure `{ pct }` อยู่ ถ้าคงชื่อไว้
  มันจะ**คอมไพล์ผ่านแล้วเปลี่ยนความหมายเงียบ ๆ** ซึ่งเป็นบั๊กคลาสเดียวกับที่ `totalWeeks` โดนมา ·
  พอไม่มีฟิลด์ชื่อ `pct` แล้ว **TypeScript ไล่ call site ให้ครบแทนเรา**
- ⚠️ **แผนแรกจะใส่ escape ให้สัปดาห์ว่างใน `isWeekDone` ซึ่งเป็นบั๊ก** — สัปดาห์ว่างจะกลายเป็น "done"
  และโปรแกรมที่ว่างทั้งหมดจะขึ้นว่าจบ · ที่ถูกคือกันที่**ตัวส่วน** → รวม 3 guard (weekly / `weeks.length`
  ไม่ใช่ `totalWeeks` / สัปดาห์ว่าง) ไว้ใน `isProgramComplete()` ตัวเดียว
- **แถบสองโทนต้องคิดจาก % ที่ปัดแล้วทั้งคู่** (`settledPct - trainedPct`) ห้ามปัด `skippedDays` แยก
  ไม่งั้นสองท่อนรวมกันไม่เท่า `settledPct` · `Math.round` เป็น monotonic + `settled >= done`
  จึงไม่มีทางได้ความกว้างติดลบ (มีเทสต์)
- **legend ใช้สวอตช์ ไม่ใช่ย้อมสีตัวอักษร** — ตัวอักษร 10px สี accent อ่านไม่ออกบนธีมสว่าง
  (เหมือนเลข 1RM ที่ `ProgramOverviewPage:158`) แต่บล็อกสี 8px ยังอ่านออก
- **ราง `overflow:hidden` เป็นคนจัดมุมโค้ง** → ท่อนข้างในห้ามใส่ `borderRadius` เอง ไม่งั้นเห็นรอยบากตรงรอยต่อ

### 🎨 ธีมสว่าง — รอบนี้ทำถอยหลังเองแล้วแก้คืน (วัดจริงในเบราว์เซอร์)

เปลี่ยน `COMPLETED` เป็นเขียวแล้ว **contrast ร่วงจาก 4.11:1 (เทา) เหลือ 1.46:1** — มันเป็นป้าย
*เดียว*ในชุดที่เคยอ่านออกบนธีมสว่าง · และแถบสองโทน **อ่านกลับหัว**: ท่อน trained (lime) ได้ 1.10:1
แต่ท่อน skip (muted) ได้ 4.11:1 → ส่วนที่ skip เด่นกว่าส่วนที่ซ้อมจริง 83% · แก้ด้วย token แยกธีม
โดยวัดเทียบผู้สมัครหลายเฉดก่อนเลือก:

| token | dark | light | contrast (light) |
|---|---|---|---|
| `--status-done` | `#4ade80` | `#166534` | 1.46 → **5.66:1** |
| `--status-active` | `#3aaaff` | `#0369a1` | 2.20 → **4.76:1** |
| `--bar-trained` | `#d4ff3a` | `#6b9213` | 1.10 → **3.47:1** (เทียบ skip 4.11 = เลิกกลับหัว) |

**ACTIVE ใช้ตระกูล `#3aaaff` ไม่ใช่ `#60a5fa`** เพราะ `#60a5fa` คือ `PHASE_COLOR.Accumulation`
ซึ่งอยู่ห่างแค่ 2 แถวในการ์ดเดียวกันบนหน้า Programs (`StatusPill:226` vs phase chip `:244`) ·
`#3aaaff` มีในพาเลตต์อยู่แล้ว (จุด "วันนี้" ในปฏิทิน + กลุ่ม Arms) และไม่โผล่ในสองหน้านี้เลย

### verify

`pnpm test` **214 → 226 tests / 10 files** · `pnpm build` ผ่าน · ESLint สะอาด ·
เทสต์เดิม 2 เคสเขียนใหม่**โดยตั้งใจ** (มันคือ spec เก่าที่เพิ่งเปลี่ยน): `pct: 33` → `settledPct 67`/`trainedPct 33`
· `pct === 67` → `settledPct === 100`/`trainedPct === 67` · `restartProgram.test.ts` destructure `pct` ก็พังตามและแก้แล้ว
· describe `isProgramComplete` ใหม่ 9 เคส (weekly / `totalWeeks` เพี้ยนทั้งน้อยไปและมากไป / สัปดาห์ว่าง / ว่างหมด)

**e2e จริงด้วย Playwright MCP ที่ 390px ทั้ง dark + light:**

| ทดสอบ | ผล |
|---|---|
| โปรแกรมจบ (6 สัปดาห์ มี skip) | **COMPLETED เขียว** · `6/6 days` · `100% COMPLETE · 6/6 WEEKS DONE` |
| แถบสองโทน | เต็มความกว้าง แยกสองโทนเห็นชัด**ทั้งสองธีม** · legend `■ 5 TRAINED ■ 1 SKIPPED` |
| แถวสัปดาห์ | `1/1 DAYS` คู่กับ `DONE` ไม่ขัดกันแล้ว |
| **weekly routine ซ้อมครบ** | **ACTIVE (น้ำเงิน) ไม่ใช่ COMPLETED** · ปุ่ม pause ยังอยู่ |
| ปุ่มบนโปรแกรมที่จบ | pause หายถูกต้อง · `RESTART FROM WEEK 1` ยังอยู่ |
| หน้า Programs | ACTIVE น้ำเงินไม่กวนกับ `ACCUMULATION` |
| console | 0 error |

✅ **seed ด้วย `useProgramStore.setState()` ไม่ใช่ `setDayStatus`** → ไม่มี `queueStateSync` ยิงเลย
**คลาวด์ไม่ถูกแตะ** · คืน `progress` กลับเป็น `{ demo }` ตามเดิม · hook ชั่วคราวใน `main.tsx` ถอนแล้ว

### ไม่ทำรอบนี้

- 🟡 **แถบใน `ProgramsPage` ยังโทนเดียวและยัง lime เดิม** — ตัวเลขแก้เป็น `settledPct` แล้ว แต่สูงแค่ 4px
  แยกสองโทนไม่ไหว และสีในธีมสว่างยังจาง **1.10:1** เหมือนเดิม (ของเก่า ไม่ได้ทำให้แย่ลง)
- 🟡 **`--accent` ในธีมสว่างจาง 1.10:1 ทั้งแอป** — กระทบ `ProgramOverviewPage:158` (เลข 1RM) และทุกการ์ด
  ที่ย้อม accent · แก้ได้บรรทัดเดียวใน `.theme-light` แต่เป็นการเปลี่ยนภาพรวมทั้งแอป ควรเป็นรอบแยก
- 🟡 **ป้าย `PAUSED` (`#f59e0b`) ยังไม่มี token แยกธีม** — 2.15:1 บนธีมสว่าง (ของเก่า) ·
  รอบนี้แตะเฉพาะสองป้ายที่เปลี่ยนสี
- 🟡 **weekly routine ที่ซ้อมครบแล้วล้างสถานะวันไม่ได้** — บั๊กถัดไปที่โผล่มาจากการแก้รอบนี้:
  ตอนนี้เป็น ACTIVE ค้างพร้อมสัปดาห์ที่ done ถาวร ไม่มีปุ่มเคลียร์ (Restart อยู่ในสาขา `!weekly`)
- **ไม่ทำแบนเนอร์/หน้าฉลองจบโปรแกรม** — จบแล้วยังหายจาก Home ไปเจอ "No active program"
  หน้าเดียวกับผู้ใช้ใหม่ · เป็นงาน UX คนละเรื่อง
- **ไม่ยุบสูตร % ของ Dashboard เข้ากับ `programProgress`** · **ไม่ยุบแถบ 4 ที่เป็น `<ProgressBar>` ตัวเดียว**
- **ไม่แตะ `isSettled` / `isWeekDone` / `setDayStatus` / ปุ่ม Skip** — ตรรกะ skip ถูกอยู่แล้ว ·
  ไม่แตะ store / persist key / schema Supabase / `packages/shared`
- **ไม่แก้ `excelImport.ts:324` ที่เป็นต้นเหตุ `totalWeeks` เพี้ยน** — รอบนี้แค่**เลิกพึ่ง** `totalWeeks`
  ในการตัดสินว่าจบ ตัวฟิลด์ยังเพี้ยนอยู่ (ดูตาราง 📌)

---

## 2026-09-15 — รอบ 52 (✅ SHIPPED, deploy main): กราฟ Body Composition ดูรวม 3 ค่าได้แล้ว — pill `ALL` เป็น %Δ

commit `770c9d7` (feat)

รอบ 51 ให้กราฟที่ดูได้**ทีละค่า** และเขียน comment ไว้เองที่ `BodyPage.tsx:88-89` ว่า
*"kg และ % ใช้แกน Y ร่วมกันไม่ได้ และ 75 kg ข้าง ๆ 33 kg จะบีบให้เส้นแบนทั้งคู่"* — จริงสำหรับ**ค่าดิบ**
แต่ทำให้ตอบคำถามหลักของ body recomposition ไม่ได้: **"น้ำหนักเท่าเดิม แต่กล้ามขึ้นเร็วกว่าไขมันลงไหม"**
ต้องกด pill สลับไปมาแล้วจำรูปกราฟเอาเอง · รอบนี้แปลงเป็น **% เทียบค่าแรกของแต่ละค่า** หน่วยจึงเท่ากันหมด
แกนเดียวกันได้อย่างซื่อสัตย์ ส่วนตัวเลขจริง kg/% ยังอ่านได้จากแถบ legend ใต้กราฟ

### ทำอะไร

- **`lib/bodyMetrics.ts`** — `BodySelection` (`BodyMeasure | 'all'`) · `normalizePct` · `buildNormalizedSeries`
  · `totalPctChange` (ค่าแรก→ค่าล่าสุด ต่างจาก `measureDelta` ที่เป็นสองแถวท้าย)
- **`charts/oneRMScale.ts`** — เพิ่ม **type `ChartSeries` อย่างเดียว ไม่มีการเปลี่ยน runtime** (อยู่ที่นี่เพื่อให้
  `lib/` สร้างซีรีส์ได้โดยไม่ต้อง type-import จาก `.tsx`)
- **`charts/MetricChart.tsx`** — จาก 1 ซีรีส์ → **N ซีรีส์** (`series: ChartSeries[]`) · โหมดค่าเดียวส่ง array
  ความยาว 1 จึงเป็น **โค้ดพาธเดียว ไม่มีสองสาขาให้เพี้ยน** · ไม่สร้างคอมโพเนนต์ที่สองมาก๊อปกัน
- **`features/profile/BodyPage.tsx`** — pill `ALL` (ขอบ/ตัวอักษร `var(--accent)` ตามแบบ `OneRMChart:45`
  — **ไม่ให้สีไลม์กับเส้นข้อมูล**) · `useState<BodySelection>('all')` เป็นค่าเริ่มต้น · แถบ legend โหมด ALL
  โชว์ `totalPctChange` แทน `measureDelta` · **คงกฎสีกลาง**ของเดลต้าไว้ (รอบ 51)

### ผลกระทบ (จัดการแล้ว)

- 🔬 **`PCT_STEPS` ที่วางแผนไว้ตอนแรก แย่กว่าไม่ทำ — ถอดออกทั้งหมด** · ตั้งใจเพิ่ม `[1, 2.5, 5, 10, 20, 25]`
  เพราะกลัว `FINE_STEPS` ตันที่ 10 แต่พอรันเลขเทียบจริงมันแพ้**ทุกเคส** (fill ของแกน):
  คัต `55.3%` vs `41.5%` · สัปดาห์แรก `20%` vs `8%` · ขาขึ้น `41.3%` vs `31%` · สุดขั้ว `76%` vs `50.7%`
  · เหตุ: `steps[0]=1` ดัน `floor = Math.min(1, steps[0])` เป็น 1 → `pad` ขั้นต่ำ 1 จุด =
  **บั๊กเส้นแบนที่รอบ 51 เพิ่งแก้ให้ kg** · และที่กลัวไว้ไม่จริง — `niceStep` fallback เป็นค่าท้ายสุดอยู่แล้ว
  step คา 10 แล้ว snap เป็นพหุคูณของ 10 (`-30..+10` รับ −22 ได้สบาย)
  → **ผลพลอยได้: `oneRMScale.ts` ไม่มีการเปลี่ยน runtime เลย regression pin ของ `/one-rm` แตะไม่ได้โดยโครงสร้าง**
- **เลิกใช้ prop `zeroLine`/`steps` → อนุมานเอาเอง** `signed = scale.vMin < 0 && scale.vMax > 0` ·
  ค่า kg/% ดิบเป็นบวกเสมอ แกนจึงไม่มีทางคร่อม 0 → โหมดค่าเดียวไม่ขึ้นเส้นประและไม่ติด `+` ให้ `75` ·
  ป้ายแกนใช้แฟล็กเดียวกัน · ถ้าวันหน้ามีคนส่งซีรีส์ normalize เดี่ยวเข้ามา ก็ได้ทรีตเมนต์ถูกโดยไม่ต้องบอก
- **เส้น baseline ไม่ต้องแก้ `makeScale`** — ทุกซีรีส์ที่ normalize แล้วมีจุด `0` เป๊ะ (จุดแรกของตัวเอง)
  และ `pad > 0` เสมอ → `vMin < 0 < vMax` การันตีโดยโครงสร้าง · ใช้ `((v - v0) / v0) * 100` ไม่ใช่
  `(v / v0 - 1) * 100` (ให้ 0 เป๊ะเหมือนกัน แต่เลี่ยง cancellation และอ่านออกว่าคือ percent change)
- **เส้นประ ไม่ใช่แค่สีเข้มกว่า** — light theme `--border-strong #d4d3cb` ห่างจาก `--border #e5e4dd`
  แค่เฉดเดียว ถ้าไม่ใส่ `strokeDasharray` มันจะอ่านเป็น **gridline เส้นที่สี่**
- 🐛 **เทสต์จับบั๊กจริง 1 ตัว** — guard `base <= 0` **ไม่กัน `NaN`** (เพราะ `NaN <= 0` เป็น `false`)
  ต้อง `!Number.isFinite(base)` · ไล่ปิดที่ `buildBodySeries` ด้วย (เดิมเช็ค `Number.isFinite(p.t)`
  แต่ **ไม่เคยเช็ค `p.value`**) — `NaN` ตัวเดียวทำ `Math.min/max` ใน `makeScale` พังทั้งกราฟ
- **gate ต้องดูซีรีส์ที่ยาวที่สุด ไม่ใช่ผลรวม** — 1 แถวที่กรอกครบ 3 ค่า = 3 จุด **ทับกันพิกเซลเดียว**
  ถ้า gate เป็น `pooled < 2` จะผ่านแล้ววาดจุดซ้อน 3 จุดโดยไม่มีเส้น → ใช้ `longest < 2`
- **`key={p.t}` บนวงกลมเป็นบั๊กที่มีอยู่แล้ว** — `isoFromYMD` anchor เที่ยงวัน สองแถววันเดียวกันได้ ISO
  ตรงกันเป๊ะ → key ชน → เปลี่ยนเป็น index (ยืนยันแล้วว่า console สะอาด)
- **caption ยุบรวมกับบรรทัด `ล่าสุด` เดิม ไม่เพิ่มแถวใหม่** — แถวใหม่ที่ขึ้นเฉพาะโหมด ALL จะทำ
  **การ์ดกระตุกทุกครั้งที่กด pill** · แถมปิดช่องโหว่เดิมด้วย: ตัวเลขเดลต้าที่ ship ไปรอบ 51 **ไม่มีป้ายบอกเลย**
  ว่าเทียบอะไร ตอนนี้เป็น `ล่าสุด 14/09/2026 · % เทียบค่าแรกของแต่ละค่า` / `· เทียบครั้งก่อน`

### verify

`pnpm test` **194 → 214 tests / 10 files** (`bodyMetrics.test.ts` +20 เคส: `normalizePct` ·
`buildNormalizedSeries` · `totalPctChange` · `makeScale on normalised %Δ data`) · `pnpm build` ผ่าน ·
ESLint สะอาด · **regression pin เดิม (`:128-135`) ยังเขียว**

**e2e จริงด้วย Playwright MCP ที่ 390px ทั้ง dark + light:**

| ทดสอบ | ผล |
|---|---|
| เปิด `/body` | ค้างที่ `ALL` · 3 เส้นแยกสีชัด บรรจบที่ 0 ทางซ้าย |
| pill 4 ตัว | **แถวเดียว 251/308px** ไม่ตก ไม่มี horizontal scroll |
| แกน Y โหมด ALL | `+10 / 0 / −10` ติดเครื่องหมาย · ทศนิยมไม่ถูกปัดทิ้ง |
| `%Δ` มุมขวาบน | **เป็น glyph จริง** (วัดได้ 4.2px เทียบ tofu 6.81px) ไม่ทับป้าย gridline |
| สลับกลับ `WEIGHT` | `77.5/75/72.5` **ไม่มี `+` ไม่มีเส้นประ** เหมือนรอบ 51 เป๊ะ · การ์ดไม่กระตุก |
| **1 แถวกรอกครบ 3 ค่า** | ขึ้น "มีข้อมูลจุดเดียว" **ไม่ใช่ 3 จุดทับกัน** |
| muscle ลงครั้งเดียว | จุดเขียวเดี่ยวเห็นชัดบน baseline ไม่ถูกเส้นประกลืน · fat ไม่เคยลง → legend `—` |
| 2 แถววันเดียวกัน | console **0 error** ไม่มี React duplicate-key warning |

✅ **บทเรียนรอบ 51 ใช้แล้วได้ผล** — seed ด้วย `useAppStore.setState()` **ไม่ใช่ `addBodyMetric`**
จึงไม่มี `syncBodyMetric` ยิงเลย **ตาราง `body_metrics` บนคลาวด์ไม่ถูกแตะแม้แถวเดียว** ·
hook ชั่วคราวใน `main.tsx` (expose store) ถอนคืนแล้ว · ภาพ screenshot ลบแล้ว
working tree เหลือแค่ 5 ไฟล์ที่ตั้งใจแก้

### ไม่ทำรอบนี้

- 🟡 **ช่อง `FAT%` โหมด ALL เป็นเปอร์เซ็นต์สัมพัทธ์** — 19.0 → 17.6 ขึ้น `−7.37%` แต่จริง ๆ ลง
  **1.4 จุด** · ตอนนี้กันด้วย caption + ตัวเลขใหญ่ที่ยังเป็น `17.6 %` · ถ้าใช้จริงแล้วยังสับสน
  ทางเลือกคือโชว์เป็นจุดเปอร์เซ็นต์เฉพาะช่องนั้น (แต่จะไม่ตรงกับเส้นในกราฟ) — **รอ feedback ก่อน**
- **ไม่แตะ `makeScale`** (มี regression pin คุม) · ไม่แตะ types / store / schema Supabase /
  persist key / `version`+`migrate` · ไม่แตะ `calories.ts` / `energy.ts`
- **ไม่ persist pill ที่เลือก** — ต้องเพิ่ม persist key ซึ่งรอบ 51 ก็เลี่ยงไว้ · ALL เป็น default แล้ว
- **`AthleteDetailPage`** (หน้าโค้ช) ยังมีแถบ body + `MiniBars` ก๊อปไว้ — รอบ 51 จดไว้แล้ว ยังไม่รวม
- **ไม่ยุบ `OneRMChart` เข้า `MetricChart` ที่ตอนนี้ general แล้ว** — `OneRMChart` ถือ pill row ของตัวเอง
  + เส้น manual/estimated แบบ dashed ด้วย ควรเป็นรอบแยก
- ไม่เพิ่ม tooltip / crosshair / เลือกช่วงเวลา — กราฟทั้งแอปไม่มี interaction เลย
- ไม่แตะงานค้าง 5 ข้อในตาราง 📌 (sync data-loss · accessory periodization · persist version/migrate
  · totalWeeks · coach edge function) — **ยังเปิดครบทั้ง 5**

---

## 2026-09-14 — รอบ 51 (✅ SHIPPED, deploy main): Body Composition มีหน้าประวัติแล้ว — กราฟเส้น + ตารางรายวัน + แก้ไข/ลบ

commit `bc9253e` (feat)

BODY COMPOSITION ใน `ProfilePage` **ดูย้อนหลังไม่ได้เลย** — มีแค่แถบค่าล่าสุด 3 ช่อง
(ที่ไม่บอกด้วยซ้ำว่าเป็นของวันไหน) กับ `MiniBars` 10 แท่งของน้ำหนักอย่างเดียว ไม่มีแกนไม่มีวันที่ ·
ข้อมูลมีครบอยู่แล้ว (`bodyMetrics` มี `date` เป็น ISO เต็ม sync ขึ้น `body_metrics` เรียบร้อย)
แค่ไม่มีหน้าไหนเอามาแสดง · comment ใน `types.ts:101` เขียนไว้เองว่า `OneRMEntry`
*"Mirrors BodyMetricEntry so both get the same store/sync/chart treatment"* — 1RM ได้หน้า `/one-rm`
ไปตั้งแต่รอบ 39 ส่วน body composition ยังไม่ได้ รอบนี้ให้อีกครึ่งที่เหลือ

### ทำอะไร

- **`lib/bodyMetrics.ts` (ใหม่, pure)** — `BODY_MEASURES` (key/label/pill/unit/color/getter) ·
  `buildBodySeries` (เก่า→ใหม่) · `sortedByDate` (ใหม่→เก่า) · `latestBodyMetric` · `measureDelta`
- **`components/charts/MetricChart.tsx` (ใหม่)** — กราฟเส้นซีรีส์เดียว ลอกโครง `OneRMChart`
  (viewBox 320, gridline 3 เส้น, ป้ายวันที่หัว-ท้ายเท่านั้น) แต่ง่ายกว่ามากเพราะไม่ต้องจัด 3 lift × manual/estimated
- **`features/profile/BodyPage.tsx` (ใหม่)** — route `/body` · pill `WEIGHT|MUSCLE|FAT%` +
  กราฟ + แถบค่าล่าสุด/delta + **ตาราง** `DATE │ WEIGHT │ MUSCLE │ FAT │ ✎ 🗑` + empty state
- **`features/profile/LogBodyMetricSheet.tsx` (ใหม่)** — ชีตเพิ่ม/แก้ไข ลอก `LogOneRMSheet` ทั้งโครง
  (sheet ไม่แตะสโตร์ ไม่ mint id เอง — parent สร้าง entity)
- **`ProfilePage`** — เพิ่มปุ่ม `HISTORY →` ในแถว eyebrow · **คงฟอร์มกรอกเดิมไว้** เพราะชั่งน้ำหนัก
  เป็นงานประจำวัน ถ้าย้ายไปหน้าใหม่ทั้งหมดแบบ 1RM จะกลายเป็น 4 แตะแทน 1

### ปิดช่องโหว่ที่เจอระหว่างทาง

- **ลงย้อนหลังไม่ได้** — `handleSaveBody` ฮาร์ดโค้ด `new Date().toISOString()` ไม่มี `DateField`
  (ต่างจาก Runs/1RM) → ชั่งแล้วลืมลงวันนั้น = หายไปเลย · ชีตใหม่มี `DateField` + anchor เที่ยงวันท้องถิ่น
- **พิมพ์ผิดแล้วแก้ไม่ได้** — ชั่ง 75.2 พิมพ์ `752` → **แคลอรีทุก session + BMR/TDEE คิดจาก 752 kg ทันที**
  (`latestWeightKg` หยิบแถวล่าสุด) ทางออกเดียวคือ `clearMetrics()` ที่ล้าง body + runs + 1RM history
  + custom exercises ทั้งหมด และเรียกได้แค่ตอน sign out
- **`removeBodyMetric` เป็น dead code** — มีในสโตร์พร้อม `syncBodyMetricDelete` มานาน **ไม่มี UI เรียกเลย**
- 💡 **แก้ไขไม่ต้องเพิ่ม action ในสโตร์** — `addBodyMetric` เป็น **upsert by id อยู่แล้ว**
  (`[entry, ...filter(e => e.id !== entry.id)]`) และ `syncBodyMetric` ก็ upsert ด้วย `id` ฝั่ง Supabase

### ผลกระทบ (จัดการแล้ว)

- **`makeScale`/`polyPoints` กลายเป็น generic** — เพิ่ม `ChartPoint { t, value }` (structural,
  `OneRMPoint` assignable อยู่แล้ว) + พารามิเตอร์ `steps?: number[]` · **ช่วงค่า body แคบกว่า 1RM
  หนึ่ง order** บน `NICE_STEPS` เดิม ซีรีส์ 74–76 kg ถูกถ่างเป็นแกนกว้าง 2.5 แล้วเส้นแบน →
  `FINE_STEPS = [0.5, 1, 2.5, 5, 10]` · พื้น `Math.max(1, …)` สองจุดเปลี่ยนเป็น `Math.min(1, steps[0])`
  ซึ่ง**ให้ผลเท่าเดิมเป๊ะสำหรับ default** (มีเทสต์ pin ไว้ว่า `/one-rm` ไม่ขยับ)
- **`buildBodySeries` ข้ามแถวที่ค่านั้นว่าง ไม่ใช่เติม 0** — muscle/fat เป็น optional ถ้าเติม 0
  จะเป็นหลุมดิ่งลงพื้นและทำแกนพัง (มีเทสต์)
- **ป้าย tick ไม่ใช้ `Math.round`** แบบ `OneRMChart:83` — ช่วงค่าแคบทำให้แกน 72.5/75/77.5
  กลายเป็น 73/75/78 (ผิดและระยะไม่เท่ากัน) → ใช้ `formatNum2()` จากรอบ 50
- **ตารางเป็น CSS grid ไม่ใช่ `<table>`** — ทั้งแอปไม่มี `<table>` สักตัว ลอก header-row + grid
  จาก `LoggerPage:201-207` · ปุ่ม ✎/🗑 ใช้สไตล์ปุ่มเล็กโปร่ง ไม่ใช่ `btn-icon` 44×44 (สองปุ่ม 44px
  กินความกว้างจนตาราง 5 คอลัมน์ไม่พอที่ 390px)
- **ค่าล่าสุดยึดวันที่ ไม่ใช่ลำดับใน array** — พอเปิดให้ลงย้อนหลังได้ ข้อนี้กลายเป็นเรื่องจริง
  (ค่าล่าสุดไปผูกกับแคลอรีและ BMR/TDEE) มีเทสต์คุม
- ไม่รวมแถวที่วันเดียวกัน — กด Log today ซ้ำได้ 2 แถว ตอนนี้แก้ด้วยปุ่มลบ/แก้ไขที่เพิ่งได้

### verify

`pnpm test` **177 → 194 tests / 10 files** (ใหม่ `bodyMetrics.test.ts` 17 เคส) · `pnpm build` ผ่าน · ESLint สะอาด

**e2e จริงด้วย Playwright MCP ที่ 390px** — seed 7 ครั้ง (น้ำหนัก 74–76, บางแถวเว้น muscle/fat):

| ทดสอบ | ผล |
|---|---|
| ไม่มีข้อมูล | empty state ไม่ใช่กราฟเปล่า |
| MUSCLE (2 แถวไม่มีค่า) | **5 จุด ไม่ใช่ 7** ไม่ดิ่งลง 0 |
| แกน Y | `32 / 33.5 / 35` ทศนิยมไม่ถูกปัดทิ้ง |
| แก้ 75.4 → 75.9 | **ยัง 7 แถว ทับของเดิม** วันที่/ค่าอื่นคงเดิม |
| ลงย้อนหลัง 99 kg ที่ 20/08 | แทรกถูกตำแหน่ง **ไม่กลายเป็นค่าล่าสุด** |
| ลบ | confirm บอกวันที่+น้ำหนัก → หายทั้งตารางและกราฟ |

🐛 **แก้ 3 จุดจากการดูภาพจริง** (ไม่เจอถ้าดูแต่โค้ด): หน่วย `kg` ทับเลข `77.5` มุมซ้ายบน → ย้ายไปขวาบน ·
**สีเดลต้าตัดสินคุณค่าแทนผู้ใช้** — `FAT% -0.2` ขึ้นแดงทั้งที่ไขมันลดคือเป้าหมาย น้ำหนักลดก็แดง
ทั้งที่อาจกำลังคัตอยู่ → เปลี่ยนเป็นสีกลาง ให้เครื่องหมาย +/− บอกทิศทางพอ ·
ชีตโหมดแก้ไขขึ้น "ยังไม่เคยบันทึกน้ำหนัก" ทั้งที่กำลังแก้ของเดิม → ซ่อนในโหมดแก้ไข

**ESLint จับ 1 บั๊ก** — `onSave={handleSave('bm' + Date.now())}` เรียก `Date.now()` **ตอน render**
(`react-hooks/purity`) ทำให้ id เปลี่ยนทุก re-render → ย้ายไป mint ตอนกดบันทึก

> ⚠️ **บทเรียน e2e:** seed ผ่าน store **sync ขึ้น cloud จริง** (`addBodyMetric` → `syncBodyMetric`)
> ไม่ได้อยู่แค่ในหน่วยความจำ · รอบนี้มีแถวทดสอบหลุดขึ้น `body_metrics` ของบัญชีจริง (ลบคืนแล้ว
> ยืนยันว่าตารางว่างเหมือนเดิม) · และรอบ 49 ก็ทิ้งร่องรอยไว้เหมือนกัน — Hybrid Powerlifting Template
> **startDate 13/07 → 14/09 และติดดาวโปรด** จากการทดสอบ restart (**ผู้ใช้บอกว่ายังไม่ต้องคืน**) ·
> ครั้งหน้า: ทดสอบกับบัญชีแยก หรือ seed แล้วลบให้ครบทุกครั้ง

### ไม่ทำรอบนี้

- ไม่แตะหน้าโค้ช (`AthleteDetailPage` ก็มีแถบ+MiniBars ก๊อปมาเหมือนกัน — รวมเป็น component เดียวได้รอบหน้า)
- ไม่แตะ `calories.ts` / `energy.ts` (ทั้งคู่ sort/รับค่าล่าสุดมาแล้ว ไม่พึ่งลำดับ array)
- ไม่แตะ schema Supabase · ไม่เพิ่ม persist key · ไม่แตะ `version`/`migrate`
- 🟡 policy ของ `body_metrics` เป็น `for all using (...)` **ไม่มี `with check`** (`SUPABASE_SETUP.md:359-365`)
  ยังเปิดอยู่ — ต้อง deploy SQL แยก

---

## 2026-09-14 — รอบ 50 (✅ SHIPPED, deploy main): ปิดบั๊ก 🔴 จอขาวจาก reps ทศนิยม + ระยะ/เวลาวิ่งเก็บ 2 ตำแหน่ง

commit `2b92157` (fix — reps) · `433e7b1` (fix — ทศนิยมวิ่ง) · **แยก 2 commit เพราะเป็นคนละเรื่อง**

สองงานไม่เกี่ยวกัน: ข้อแรกคือ 🔴 ที่ค้างในตาราง 📌 มานาน (**ปิดแล้วรอบนี้**) ข้อสองมาจากคำถามผู้ใช้
ว่า DISTANCE/TIME เก็บทศนิยมกี่ตำแหน่ง — ไล่ดูแล้วพบว่า **เก็บไม่จำกัด แต่แสดง 3 แบบไม่ตรงกัน
และคำนวณจากค่าดิบ** จึงทำให้ตรงกันทั้งสามเส้น

### ทำอะไร — (ก) reps ทศนิยม → จอขาว

- **`rpeTable.ts` `getRpePct`** — `reps` เป็น index ของแถวตาราง ค่า `2.5` เลยตกร่องระหว่างแถว
  → `RPE_TABLE[1.5]` = `undefined` → อ่าน `[rpeIdx]` ต่อ = **throw** → จอขาวทุกหน้าที่ render น้ำหนัก
  (Week view, Dashboard) · แก้เป็น `Math.round(reps)` ก่อน clamp
- ⚠️ **guard ที่ร่างไว้ตอนแรกผิด** — ใช้ `Number.isFinite()` ทำให้ `Infinity` ตกไปเป็น **1 rep = 91% ของ 1RM**
  (หนักกว่าที่ควรมาก) · เทสต์จับได้ → เปลี่ยนเป็นกันเฉพาะ `NaN` ตัวเดียว แล้วปล่อย `±Infinity`
  ไหลผ่าน `Math.min(Math.max(…))` เดิมเป็น 10/1 rep ตามธรรมชาติ
- **`CreateProgramPage.tsx`** — helper `wholeOr(value, fallback)` บังคับจำนวนเต็มบวกตอนสร้าง draft
  ทั้งช่อง BASE (`:579`) และตารางรายสัปดาห์ (`:588`) · ใส่ `step="1" min="1"` ให้ input ทุกช่อง
  (RPE ยังเป็น `step="0.5"` เหมือนเดิม) · **`sets` มีรูเดียวกัน** (แถวเดียวกัน ขาด `step` เหมือนกัน) แก้ไปด้วย
- ทางเข้า Excel ปิดไปแล้วตั้งแต่รอบ 31/47 (มีเทสต์ยืนยัน) → **ทางเข้าที่เหลือปิดครบแล้ว**

### ทำอะไร — (ข) DISTANCE / TIME 2 ตำแหน่ง

สภาพเดิม: **เก็บ** ไม่จำกัด (`Number(dist)` ตามที่พิมพ์, input ไม่มี `step`) ·
**แสดง** `RunsPage` ดิบ / สรุปสัปดาห์ `.toFixed(1)` / เวลา `Math.round()` ทุกจุด ·
**คำนวณ** `formatPace` + `runCalories` ใช้ค่าดิบ → ลง 32.5 นาที เห็น "33 min" แต่ pace คิดจาก 32.5

- **`lib/utils.ts`** — `round2(n)` (กัน non-finite → 0) + `formatNum2(n)` (ปัด 2 ตำแหน่งแล้วตัดศูนย์ท้าย:
  `5` → `"5"`, `5.25` → `"5.25"`) · ย้ายไว้เหนือ `runTarget` ที่เรียกใช้
- **เก็บ 2 ตำแหน่งทั้ง 3 ทางเข้า** — log run (`RunsPage:55`), สั่งวันวิ่งในโปรแกรม
  (`CreateProgramPage` RunPicker), import Excel (`excelImport.ts:217`) · input ได้ `step="0.01" min="0"`
- **คำนวณ** — สรุปรายสัปดาห์ `round2()` ที่**ผลรวม** ไม่ใช่แค่ที่ละตัว (บวก float แล้วเพี้ยน) ·
  pace/แคลอรีคิดจากค่า 2 ตำแหน่งที่เก็บ = ตรงกับที่แสดง
- **แสดง** — เลิก `Math.round(durationMin)` ทั้ง 4 จุด (`RunsPage` รายการ, สรุปสัปดาห์, `RunCard`,
  `WeekDays` LOGGED) · เลิก `.toFixed(1)` · `runTarget()` + confirm ลบ ใช้ `formatNum2` ด้วย

### ผลกระทบ (จัดการแล้ว)

- **ไม่ migrate ข้อมูลเก่า** — row ที่เก็บ `5.126789` ไว้แล้วยังเป็นค่านั้นใน DB แต่ `formatNum2`
  ปัดตอนแสดง และ `round2` ปัดตอนรวม → เห็น `5.13` ทุกที่ · ตั้งใจไม่เขียนทับข้อมูลเก่า
- **`formatNum2` ตัดศูนย์ท้าย** → `5` ไม่ใช่ `5.00` · ถ้าต้องการบังคับ 2 ตำแหน่งตลอด แก้ที่ `formatNum2` จุดเดียว
- **`excelImport.ts` import `utils.js` เพิ่ม** — ไม่กระทบ lazy-load ของรอบ 46: ที่แยกออกคือ `xlsx`
  ส่วน `utils` อยู่ใน entry chunk อยู่แล้ว
- **แยก commit ทั้งที่ `CreateProgramPage.tsx` มีทั้ง 2 เรื่อง** — stage ทีละส่วน (ถอด `round2` ออก
  ชั่วคราว → commit แรก → คืนกลับ → commit สอง) และ **verify ว่า commit แรกยืนเดี่ยวได้**
  (build + lint + 164 tests เขียวในสถานะนั้น) จะได้ไม่มี commit ที่ checkout แล้วพัง

### verify

`pnpm test` **151 → 177 tests / 9 files** — ใหม่ `rpeTable.test.ts` (13) + `runNumbers.test.ts` (13) ·
`pnpm build` ผ่าน · ESLint สะอาด

🐛 **เทสต์จับบั๊กที่เพิ่งเขียนได้ 1 ตัว** (Infinity → 91% ข้างบน) และ **assertion ที่ผมเขียนผิดเอง 2 ตัว**:
`5.1 + 5.2 + 5.0` **บังเอิญลงตัวพอดี** ใน IEEE754 (= 15.3 เป๊ะ) ใช้เป็นตัวอย่าง float drift ไม่ได้ —
ไล่หาตัวจริงด้วย node ได้ `5.1 + 5.2 + 5.3` = `15.600000000000001` แล้วแก้ทั้งเทสต์และคอมเมนต์ใน `utils.ts`

**e2e จริงด้วย Playwright MCP ที่ 390px** — พิมพ์ `5.126789` km / `32.5` min กด Add Run:

| | ผล |
|---|---|
| เก็บในสโตร์ (เช็ค `localStorage` ไม่ใช่แค่หน้าจอ) | `distanceKm: 5.13` · `durationMin: 32.5` |
| รายการ | `5.13km · 32.5min · 6:20/km` |
| สรุปสัปดาห์ | `10.13km · 62.5min` — ไม่มีเศษ float |
| confirm ลบ | `Delete this 5.13km run?` (เดิมจะโชว์ `5.126789`) |
| run จำนวนเต็มเดิม | `5km` / `30min` — ไม่มี `.00` ต่อท้าย |

ลบ run ทดสอบคืนสภาพเดิมแล้ว · 0 console errors

### ไม่ทำรอบนี้

- **ไม่ migrate ค่าเก่าใน DB** ให้เป็น 2 ตำแหน่ง (ปัดตอนอ่าน/แสดงแทน)
- ไม่แตะ `version`/`migrate` ของ persist · ไม่แตะงานค้างข้ออื่นในตาราง 📌
- `prod.js` (785 KB bundle หลุดมาที่ root) ย้ายออกจาก repo ไปพักไว้ที่ scratchpad ตั้งแต่รอบ 49
  **ยังไม่ตัดสินใจว่าจะลบถาวรหรือใส่ `.gitignore`**

---

## 2026-09-14 — รอบ 49 (✅ SHIPPED, deploy main): เริ่มโปรแกรมใหม่ตั้งแต่ Week 1 ได้แล้ว

commit `448a25c` (feat)

โปรแกรมที่เล่นค้างกลางทาง **ไม่มีทางเริ่มใหม่จาก UI เลย** · ในสโตร์มี `resetProgram()` นอนอยู่
แต่ **ไม่มีใครเรียกทั้งแอป** (dead code) และแรงเกินไป: ลบ config (1RM) + `programMeta`
(ดาวโปรด, `activatedAt`) ทิ้งหมด → โปรแกรมตกกลับไป `not_setup`

**กับดักหลักของรอบนี้ — ตั้ง Start Date ใหม่อย่างเดียวไม่พอ**
`pickActiveWeek()` คิด `weekNum = min(max(firstUnfinished, min(scheduled, ceiling)), total)` ·
`Math.max(firstUnfinished, …)` ตรึงการ์ดไว้ที่สัปดาห์แรกที่ยังไม่จบเสมอ → ต่อให้ตั้งวันเริ่มเป็นวันนี้
Dashboard ก็ยังโชว์ W6 อยู่ดี **ต้องล้าง `progress` พร้อมกันเสมอ** (มีเทสต์ล็อกไว้)

### ทำอะไร

- **`useProgramStore.restartProgram(programId, config)`** — แทนที่ `resetProgram` ที่ลบทิ้ง ·
  `set()` ก้อนเดียว: `delete progress[pid]` + `delete customAccessories[pid]` +
  เขียน `configs[pid]` ใหม่ + `mergeMeta(… { activatedAt: Date.now(), paused: false })`
  (`mergeMeta` spread ของเดิม → **`favorite`/`updatedAt` รอด**) · จบด้วย `queueStateSync`
- **`useAppStore.unlinkProgramRuns(programId)` (ใหม่)** — run ที่ `dayRef` ขึ้นต้นด้วย program id
  ถูกตัด link (`dayRef → undefined`) แต่ **ตัว record ไม่หาย** · ยิง `syncRun()` ต่อ entry ที่แก้
  ไม่งั้น sign-in ครั้งหน้า cloud hydrate `day_ref` เดิมกลับมา ·
  ⚠️ **ห้ามใช้ `removeRun`/`setRunDayStatus`** — ทั้งคู่เขียน `progress` กลับ
- **ยกเลิกเวิร์กเอาต์ค้างของโปรแกรมนั้น** — ถ้า `workout.programId` ขึ้นต้นด้วย program id เรียก
  `cancelWorkout()` · ไม่งั้น `finishWorkout` จะเขียน `setDayStatus(…'done')` กลับเข้า progress ที่เพิ่งล้าง
- **`ProgramSetupSheet` มี prop `mode?: 'setup' | 'restart'`** — ชีตเดิมมี DateField + 3 ช่อง 1RM
  + endDate ครบแล้ว มี call site เดียว → ไม่สร้างชีตใหม่ · โหมด restart เปลี่ยนหัวข้อ + คำอธิบาย +
  **การ์ดเตือนสีแดง** ลิสต์สิ่งที่จะหาย (บวกบรรทัดเวิร์กเอาต์ค้าง**เฉพาะตอนมีจริง**) + บรรทัด
  ✓ ยืนยันว่า History ยังอยู่ครบ + ปุ่ม `var(--danger)` "Restart from Week 1" ·
  prefill 1RM จาก `personalOneRMs` ก่อน ถ้าเป็น 0 ค่อย fallback `config.oneRMs` (ของเดิมดู
  `personalOneRMs` อย่างเดียว → คนที่ไม่เคยกรอก Personal 1RM เจอช่องว่าง)
- **ปุ่มใน `ProgramOverviewPage`** — แถวชิดขวา **ใต้การ์ด config** ไม่ยัดเข้าแถวไอคอน 44×44 ที่มี
  ★/⏸/✎/⚙ อยู่แล้ว (งานทำลายล้างควรมีป้ายข้อความ) · เงื่อนไขโชว์
  `!program.weekly && config && hasStarted(program, progress)` → โปรแกรมที่ยังไม่เคยเทรน
  ไม่ต้องมีปุ่มนี้ (⚙️ เปลี่ยนวันพอ) · `showSetup` เดิมกลายเป็น `sheetMode: 'setup' | 'restart' | null`
- **`lib/utils.ts` → `programEndDate(startDate, totalWeeks)`** — สูตร `dd + totalWeeks * 7`
  ซ้ำอยู่ **3 ที่** (`ProgramSetupSheet`, `ImportProgramSheet`, `useProgramStore.updateCustomProgram`)
  รอบนี้จะเป็นที่ 4 จึงดึงออกมาก่อน แล้วให้ทั้ง 3 จุดเดิมเรียกตัวเดียวกัน
- **`IconRefresh`** ใหม่ใน `components/icons`
- **root `package.json` เพิ่ม script `lint`** — CLAUDE.md เขียนว่ารัน `pnpm lint` ได้ แต่ root ไม่มี
  script นี้จริง (มีแต่ใน `apps/web`) เจอตอนจะรัน lint

### ขอบเขต — อะไรหาย อะไรอยู่

| ข้อมูล | หลัง restart |
|---|---|
| `progress[pid]` | **ล้าง** — done/skipped/in_progress หายหมด |
| `customAccessories[pid]` | **ล้าง** — กลับเป็นตารางต้นฉบับ (ผู้ใช้เลือกเอง) |
| `configs[pid]` | **เขียนทับ** ไม่ใช่ลบ — ต้องอยู่สถานะ `active` ต่อทันที |
| `programMeta.favorite` | **เก็บ** · `paused` ปลด · `activatedAt` stamp ใหม่ |
| `RunEntry.dayRef` ของโปรแกรมนั้น | **ตัด link** (record ยังอยู่) |
| `Session[]` / `RunEntry[]` | **ไม่แตะ** — คนละ store (`atlas:v2` / ตาราง `sessions`,`runs`) |
| `customPrograms` | ไม่แตะ |

- **วันที่เลื่อนตาม Start Date ใหม่เอง** — ช่วงวันที่ของทุกสัปดาห์ (`ProgramOverviewPage`,
  `WeekDetailPage`) และ `isDayPast` ที่คุมปุ่ม Skip คำนวณสดจาก `config.startDate` ทุก render
  ไม่ได้เก็บค่าไว้ · การ์ดวันโชว์แค่ชื่อวัน (Mon/Tue) ไม่มีวันที่ติดมา
- **ไม่ต้องเพิ่ม sync op** — `program-state-upsert` เป็น snapshot ก้อนเต็ม (และ coalesce ในคิวอยู่แล้ว)
  → การล้างขึ้น cloud เองอัตโนมัติ · ฝั่ง run ใช้ `run-upsert` เดิม
- **โบนัสที่ได้ฟรี** — `pickCurrentProgramId` กรองโปรแกรมที่จบครบทุกสัปดาห์ออกจาก candidate
  → เดิมโปรแกรม 12 สัปดาห์ที่เล่นจบแล้ว **กลับมาเป็นโปรแกรมหลักของ Dashboard ไม่ได้เลย** restart ปลดล็อกจุดนี้
- **ไม่ใส่ `window.confirm()` ซ้อน** — ชีต + การ์ดเตือน + ปุ่มแดงคือ confirmation แล้ว
  (pattern เดียวกับชีต "Cancel workout?" ใน `LoggerPage` ซึ่งก็ไม่มี `confirm()`)

### verify

`pnpm test` **142 → 151 tests / 7 files** (ใหม่ `store/restartProgram.test.ts` 9 เคส + fixture
`makeMultiWeekProgram()` 6 สัปดาห์ เพราะ `makeRunProgram` มีสัปดาห์เดียว ใช้เทส `pickActiveWeek` ไม่ได้)
· `pnpm build` ผ่าน · ESLint สะอาด

เคสที่ล็อกไว้: ล้าง progress ครบ · เขียน config ใหม่ · `getDayLayout` เป็น `null` · favorite รอด/
paused ปลด/activatedAt ขยับ · **`history` ไม่ถูกแตะเลย** · run ถูก unlink แต่ไม่หาย และ
run ของโปรแกรมอื่น/free run ไม่โดน · **regression: log session W6 ในสัปดาห์ปฏิทินนี้ →
`pickActiveWeek` = 6 → restart → = 1** · โปรแกรมอื่นไม่ถูกแตะ · workout ค้างถูกเคลียร์เฉพาะของโปรแกรมนั้น

**e2e จริงด้วย Playwright MCP ที่ 390px** (MCP ต่อติดแล้วรอบนี้) — seed โปรแกรม Hybrid 12 สัปดาห์
ให้เทรนไป 21/48 วัน แล้วกดจริงทั้ง flow:

| | ก่อน | หลัง |
|---|---|---|
| Progress | 21/48 · 44% · 5/12 weeks · 1 skipped | **0/48 · 0% · 0/12** |
| Week 1 ช่วงวันที่ | 13-07 – 19-07 | **14-09 – 20-09** |
| layout week-1/day-1 | `CUSTOMISED ROW` | `null` |
| การ์ด Dashboard | W1 + ⚠ ช้ากว่าแผน **9 สัปดาห์** | **W1 ไม่มีบรรทัดช้ากว่าแผน** |
| ⭐ / History / รายการวิ่ง | ติด / 2 sessions / 5km | **ติด / 2 sessions / 5km (unlink แล้ว)** |

ยืนยันเพิ่ม: ปุ่ม **หายเองหลัง restart** (`hasStarted` เป็น false แล้ว) · บรรทัดเตือนเวิร์กเอาต์ค้าง
โผล่เฉพาะตอนมี workout จริง แล้ว restart เคลียร์ทั้ง workout และ ResumeBar ·
**โหมด `setup` เดิมไม่เปลี่ยน** (กด ⚙️ → หัวข้อ "Setup Program", ไม่มีการ์ดเตือน,
ปุ่ม `btn btn-primary` "START PROGRAM")

> ⚠️ seed ผ่าน `localStorage` **ใช้ไม่ได้ตอน sign-in อยู่** — `loadUserData()` ดึง `program_state`
> จาก cloud มา `setProgramState()` ทับทั้งก้อนตอน mount · ต้องใช้วิธี expose store ชั่วคราวใน
> `main.tsx` (ตาม memory `e2e-auth-gated-pages`) แล้ว revert — รอบนี้ revert แล้ว ไม่ติดไปกับ commit

### ไม่ทำรอบนี้

- ไม่ลบ `Session`/`RunEntry` ทั้ง local และ cloud
- ไม่แตะ `pickActiveWeek`/`programStatus.ts` — สูตรเดิมถูกอยู่แล้วเมื่อ progress ถูกล้าง
- ไม่ทำปุ่ม restart ในหน้า `ProgramsPage` (ผู้ใช้เลือกหน้า Overview)
- ไม่แตะงานค้างในตาราง 📌 · ไม่แตะ `version`/`migrate` ของ persist (ไม่ได้เพิ่ม/ลบ top-level key)

---

## 2026-09-11 — รอบ 48 (✅ SHIPPED, deploy main): History เป็นปฏิทิน + หน้า session detail + แก้วันที่ session ได้

commit `2e6e62b` (feat)

หน้า History เดิมตอบได้แค่ *"เล่นอะไรไปบ้าง"* แต่ตอบไม่ได้ว่า **"ทำตามแผนได้แค่ไหน"** —
ซึ่งเป็นคำถามหลักของการดู progress ย้อนหลัง ข้อมูลที่ตอบได้มีอยู่ในสโตร์ครบแล้ว
(`ProgramProgressState` + `ProgramConfig.startDate` + `Session.programId` ที่เป็น composite
`programId/weekId/dayId`) แค่ไม่มีหน้าไหนเอามาวางบนปฏิทิน · รอบนี้ทำ 3 ก้อน:
ปฏิทิน + จุดสถานะ, หน้า session detail ที่เทียบกับครั้งก่อน, และแก้วันที่ session ได้
**ไม่แตะ schema Supabase และไม่เพิ่ม persist key เลย** — derive ทั้งหมด

### ทำอะไร

- **`lib/historyCalendar.ts` (ใหม่, pure)** — `buildScheduleMap` วนทุก program/week/day เรียก
  `dayDate()` ของเดิมแล้ว bucket ด้วย local YMD (คำนวณครั้งเดียว lookup O(1) ต่อเซลล์) ·
  `buildTrainedMap` bucket session+run ตามวันจริง · `dotFor` = ลำดับสถานะ · `dayCell` = ทุกอย่างที่เซลล์ต้องใช้ ·
  `monthGrid` (Mon-start, pad แค่ครบสัปดาห์) · `monthSummary` / `weekStreak` / `dataBounds` /
  `monthMaxVolume` / `heatBackground`
- **6 สถานะจุดสี** — 🟢 ยกเหล็ก · 🟡 วิ่ง · 🔵 วันนี้ · ⚪ ตามแผน · 🔴 พลาด · ⭕ ปิดแล้ว ·
  วันที่ทั้งยกทั้งวิ่ง = **2 จุด** · พื้นเซลล์ทา heat ตาม volume (หารด้วยวันหนักสุด**ของเดือนนั้น**
  ไม่ใช่ all-time — สัปดาห์ deload จะยังเห็น contrast) · สามเหลี่ยมมุมขวาบน = วัน PR
- **`lib/sessionStats.ts` (ใหม่, pure)** — `sessionExerciseStats` (นับแค่ set ที่ `done`, รวมแถวที่
  `exerciseId` ซ้ำ = Top set + Back-off เป็นท่าเดียว) · `compareSession` เทียบ **ต่อท่า ไม่ใช่ต่อ session**
  (สอง session แทบไม่เคยมีท่าชุดเดียวกัน) หา session ก่อนหน้าที่ใกล้สุด*ที่เล่นท่านั้น* → delta
  Top set / Volume / e1RM · `prDaysByLift` ตรวจ PR จาก e1RM
- **`SessionDetailPage.tsx` (ใหม่)** — route `/history/:sessionId` · การ์ด PERSONAL RECORD +
  stats + ลิงก์ไปวันในโปรแกรม + แถวแก้วันที่ + บล็อกต่อท่าพร้อมบรรทัดเทียบครั้งก่อน
- **`HistoryCalendar.tsx` / `DayDetailSheet.tsx` (ใหม่)** — ปฏิทิน `repeat(7, 1fr)` + legend ·
  sheet แตะวันแล้วเด้ง: วันที่เล่นแล้วโชว์การ์ด, วันตามแผนที่ยังไม่เล่นโชว์ท่า+น้ำหนักคำนวณ + ปุ่ม
  Start (ผ่าน `useStartWorkout`) / Skip / ไป `/runs`
- **`SessionCard.tsx` / `RunCard.tsx`** — แยกออกจาก `HistoryPage` ให้ sheet ใช้ซ้ำ (ไม่ copy ~90 บรรทัด) ·
  `SessionCard` แตะได้แล้วทั้งลิสต์และ sheet
- **`HistoryPage.tsx`** — toggle Calendar/List ด้วย `.pill` ใน slot ขวาของ `.scr-header`
  (เป็น `space-between` อยู่แล้ว → **ไม่ต้องแก้ CSS**) · แถบ adherence/streak/เทียบเดือน · ลิสต์เดิมไม่แตะ
- **backdate session 2 ทาง** — `FinishReview` มีช่อง SESSION DATE (default วันนี้, `max` = วันนี้) →
  `finishWorkout(dateYmd?)` · `setSessionDate(id, ymd)` ใหม่ในสโตร์ สำหรับแก้ข้อมูลเก่าที่วันเพี้ยน
- **`BottomNav`** — เปลี่ยน exact match → **prefix match** (`/history/<id>` เคยไปไฮไลต์ Home) ·
  ปิดบั๊กเดิมของ `/library/<id>` ที่เป็นอาการเดียวกันไปด้วย
- **`lib/utils.ts`** — เพิ่ม `ymdLocal()` + `ymdOfISO()` แล้วให้ `todayYMD()` เรียกใช้ (ลบ logic ซ้ำ)
- **`lib/programStatus.ts`** — `export` ให้ `isSettled` + `startOfTrainingWeek` (เดิม module-private) ไม่แตะ logic

### ผลกระทบ (จัดการแล้ว)

- **`week.weekNumber` ไม่ใช่ index** ใน `buildScheduleMap` → เลี่ยงบั๊ก `totalWeeks` ที่ยังเปิดอยู่
  (Excel gappy weeks 1,2,5 ได้ `totalWeeks:3`) เพราะไม่พึ่ง `totalWeeks` เลย · **ไม่ได้แก้ตัวบั๊ก แค่เลี่ยง**
- **จุดกลวง ⭕ กินสองเคส** — กด Skip เอง **และ** "ปิดวันแล้วแต่ไปเล่นวันอื่น" ซึ่งเกิดได้จริงเพราะ
  `finishWorkout` เขียน `setDayStatus(...'done')` ที่วันตามแผน แต่ stamp `Session.date` เป็นเวลาจริง
  → วันตามแผนต้องไม่ขึ้นแดง (มีเทสต์)
- **แก้วันที่ไม่ย้ายวันที่ปิดในโปรแกรม** — ตัวนั้นผูกกับ `Session.programId` จุดเขียวย้ายตามวันจริง
  จุดกลวงค้างที่วันตามแผน (ตั้งใจ เขียนบอกใน UI)
- **`history` sort ใหม่ทุกครั้ง** หลัง finish/แก้วัน — ของเดิมอาศัย prepend แล้วสมมติว่าเรียงใหม่→เก่า
  ซึ่ง backdate ทำให้สมมติฐานพัง
- **ไม่ต้องเพิ่ม sync op** — แก้วันที่ใช้ `session-upsert` เดิม (คีย์ด้วย id)
- **`Sun` ว่างเสมอสำหรับแผน** (`StructuredDay.dayOfWeek` ไม่มี Sun) แต่ session/run ลง Sunday ได้ → คอลัมน์ยังต้อง render
- **ปฏิทินกับการ์ด "วันนี้" ของ Dashboard ไม่ตรงกันได้โดยชอบธรรม** — `DashboardPage:154` match ชื่อวันกับ
  สัปดาห์ที่ clamp แล้ว ไม่ได้เรียก `dayDate()` (ปฏิทิน = วันตามแผนจริง, การ์ด = "ตอนนี้ควรทำอะไร")
- **week-start ในแอปไม่ตรงกัน** — `weeklyVolume`/`weeklyCalories` เป็น Sun-start, ปฏิทินนี้เลือก
  **Mon-start** ให้ตรงกับ program week (จดไว้ในคอมเมนต์)

### verify

`pnpm test` **69 → 142 tests / 6 files** · `pnpm build` ผ่าน · ESLint ผ่าน · ไม่มี circular import
(`data.ts` import แค่ type, ไม่มี lib ไหน import store)

**e2e จริงด้วย Playwright ที่ 390px** (ผ่าน `playwright` ใน root node_modules ไม่ใช่ MCP — ดู "ปัญหา MCP" ล่าง):
seed โปรแกรม `sbd-12w` startDate `2026-08-17` + 4 sessions + 2 runs แล้วช็อต 6 ภาพ
**dark + light, 0 console/page errors** · ยืนยันครบทุกสถานะในภาพเดียว: 1/3 เขียว, 4 กลวง,
5 สองจุด, 7 เขียว+heat เข้มสุด+สามเหลี่ยม PR, 8/10 แดง, 9 เหลือง(วิ่ง), 11 น้ำเงิน+ring,
14+ เทา · legend 7 ชิ้นพอดี 1 บรรทัด · **heat เขียวบนพื้นครีมของ light theme เห็นชัดกว่าที่กลัวไว้**

🐛 **เจอบั๊กจากภาพแล้วแก้** — แถบสรุปบอก "พลาด 3 วัน" แต่ปฏิทินมีจุดแดง 2 จุด:
`monthSummary` นับ **วันนี้** เป็น missed ทันทีที่ถึงกำหนด ขัดกับกฎของ `isDayPast`
(Today is NOT past — there is still time to train it) · แก้ให้วันนี้เข้า ratio เฉพาะเมื่อ settled แล้ว
→ กลายเป็น `3/6 · 50% · พลาด 2 วัน` ตรงกับจุดแดงเป๊ะ · เพิ่มเทสต์ 3 เคสรวม
**เทสต์ที่ยืนยันว่า `missedDays` ต้องเท่าจำนวนจุดแดงที่ `dotFor` วาด** (กันสองฝั่งแยกกันอีก) ·
เทสต์เดิม 3 เคสที่เข้ารหัสพฤติกรรมเก่าไว้ถูกอัปเดตตามกฎใหม่
· polish จากภาพ: PR ใน sheet เคยโชว์ `squat` ตัวเล็กและไม่บอกว่าเป็นค่าประมาณ → ย้าย
`LIFT_LABEL` เข้า `sessionStats.ts` ใช้ร่วมกัน + ต่อท้าย `(e1RM)`

### ปัญหา MCP ที่เจอระหว่างทาง (แก้แล้ว)

`plugin:playwright:playwright` ต่อไม่ติดทุก session โดยขึ้นว่า "recent failure cached, retries in 15 min"
แต่ **playwright ฝั่งเครื่องปกติ** (รัน `npx @playwright/mcp@latest` ตรง ๆ handshake ผ่านใน 5 วิ,
npm ถึง, ไม่มี proxy, browser ติดตั้งครบ) · ต้นเหตุคือ entry ค้างใน
`~/.claude/mcp-needs-auth-cache.json` จาก session เวลา 13:46 ซึ่ง**อายุ 2 ชม.แล้วยังข้ามอยู่**
(MCP ต่อครั้งเดียวตอน session start ไม่มี retry กลางทางจริง) · playwright เป็น stdio ไม่มี auth
เลยไม่มีทาง auth ผ่านได้ → ลบ entry นั้นออก (backup ไว้ `mcp-needs-auth-cache.json.bak-*`, เก็บ Canva ไว้)
**ต้อง restart Claude Code จึงจะเห็นผล**

> วิธี e2e หน้าที่ติด auth (ต่อจาก memory `e2e-auth-gated-pages`): `/history` อยู่ใต้ `AppShell` ที่
> `if (!user) return <Navigate to="/login" />` · เริ่มที่ **`/login`** (อยู่นอก AppShell) ไม่งั้น
> redirect จะทำลาย execution context ตอน seed · แล้ว **no-op `init`** ด้วย
> `auth.setState({ init: async () => {} })` เพราะ `AppShell` เรียก `init()` ตอน mount แล้วมันจะ
> เขียนทับ user ปลอมเป็น null (zustand เก็บ action ไว้ใน state จึง override ได้) · sheet ของแอปนี้
> **ไม่ปิดด้วย Escape** ต้องกดปุ่ม Close หรือ backdrop

### ไม่ทำรอบนี้

- **ลบ session ยังไม่มี** — และ `syncQueue` ไม่มี op `session-delete` ถ้าจะทำต้องเพิ่ม
- ไม่ลิงก์กราฟ 1RM จากหน้า History (ผู้ใช้ยังไม่เลือก)
- ไม่แตะงานค้าง 6 ข้อในตาราง 📌 · ไม่แตะ `version`/`migrate` ของ persist
- สามเหลี่ยม PR กับจุดวิ่งใน **light theme จางกว่า dark** พออ่านออกแต่ยังไม่ได้จูน

---

## 2026-09-07 — รอบ 47 (✅ SHIPPED, deploy main): `excelImport` มีเทสต์แล้ว + fixture มีบ้าน

ต่อจากรอบ 46 ทันที: ผมรายงานว่า `Hybrid_Powerlifting-Template.xlsx` ค้าง untracked ที่ root
แล้วไม่รู้เจตนา — สืบแล้วมันไม่ใช่ไฟล์หลุด timestamp มันมาก่อน commit `7536231`
(feat: Hybrid import) แค่ **50 นาที** คือเป็น input จริงที่ใช้สร้าง parser แต่ไม่เคยถูก commit
· `log.md:895` กับ `:1112` เคยจดว่า "ไม่ commit ไฟล์นี้" ไว้ **2 รอบ** แล้วปล่อยผ่าน

**ปัญหาที่ลึกกว่าไฟล์ค้าง:** `excelImport.ts` (346 บรรทัด) **ไม่มีเทสต์แม้แต่ตัวเดียว** ทั้งที่
เปราะที่สุดในแอป (parse ไฟล์ที่ผู้ใช้ยื่นมา · alias 2 vocabulary · วันไทย/phase/type · validate
พร้อมเลขแถว) และการ verify รอบ 46 พึ่งไฟล์ที่ **clone ใหม่แล้วไม่มี → ทำซ้ำไม่ได้**
ไฟล์ไม่มีบ้าน + เทสต์ไม่มี fixture = ปัญหาเดียวกัน รอบนี้ชนกันให้จบทีเดียว · commit `97c785b` (test)

### ทำอะไร

- **`Hybrid_Powerlifting-Template.xlsx` → `apps/web/src/test/fixtures/hybrid-program.xlsx`**
  (untracked จึงใช้ `mv` ไม่ใช่ `git mv`) · root สะอาดแล้ว
- **`src/lib/excelImport.test.ts` (ใหม่, 286 บรรทัด / +26 เทสต์)** — กลยุทธ์ 2 ชั้น: golden path
  ใช้ fixture จริง 1 ไฟล์ · edge case สร้าง workbook ในหน่วยความจำด้วย helper `makeXlsx()`
  (`aoa_to_sheet` + `XLSX.write({type:'array'})` → `new File`) **ไม่ต้อง commit binary เพิ่มเลย**
- **`.gitattributes` (ใหม่)** — `*.xlsx binary` / `*.xls binary`
- **tsconfig 4 ไฟล์** — เพิ่ม `tsconfig.test.json`, กันเทสต์ออกจาก `tsconfig.app.json`,
  ต่อ reference ที่ `tsconfig.json` (ดูหัวข้อถัดไป)

### ผลกระทบ (จัดการแล้ว)

- **⚠️ ตัวสกัดจริง: `tsconfig.app.json` ไม่ให้เทสต์แตะ Node API** — มัน `include: ["src"]`
  (ไม่มี exclude) จึง type-check ไฟล์ `*.test.ts` ด้วย แต่ตั้ง `types: ["vite/client"]` →
  `@types/node` ไม่ถูกโหลดแม้ติดตั้งไว้ · ยืนยันด้วยของจริง: `pnpm build` พัง
  **`TS2591: Cannot find name 'node:fs'`** · เทสต์ 3 ตัวเดิมรอดเพราะเป็น pure logic ไม่มีตัวไหน
  import `node:` เลย — ตัวนี้เป็นตัวแรก · **รอบ 46 ผมไม่เจอเพราะรัน `vitest run` ตรง ๆ
  (Vitest ไม่ type-check) แล้วลบไฟล์ชั่วคราวก่อน build — บังเอิญรอด**
- ทางที่**ไม่**เลือก: เติม `"node"` เข้า `types` ของ project แอป (โค้ดแอปจะเรียก `process`/`Buffer`
  ได้โดย type ผ่าน แล้วระเบิดในเบราว์เซอร์) · ย้ายเทสต์ไปอยู่ `tsconfig.node.json`
  (`lib: ["ES2023"]` ไม่มี DOM แต่ `src/test/setup.ts:8` ประกาศ `const storage: Storage`)
  → เลือกแยก project ที่ 4: `lib: ["ES2023","DOM"]` + `types: ["node","vite/client"]`
  ปลอดภัยเพราะ grep ยืนยันว่า `src/test/` ถูก import จากไฟล์เทสต์เท่านั้น
- **`.gitattributes` ปิดความเสี่ยง byte-exact** — repo ไม่มีไฟล์นี้เลย, เครื่องนี้
  `core.autocrlf=true` และ git มอง xlsx เป็น `text: unspecified` = **พึ่ง heuristic เดา**
  ตอนนี้เทสต์พึ่งพาไฟล์ที่ต้องตรงทุกไบต์ จึงระบุให้ชัด (คุ้มกันไฟล์ xlsx ที่ tracked อยู่ก่อน
  อีก 2 ตัวด้วย) · เช็คแล้วทั้ง 3 ไฟล์ blob size == disk size ไม่มีตัวไหนเคยเพี้ยน
- **`program.id` เป็น `custom-${Date.now()}`** → เทสต์ห้าม assert ทั้ง object ใช้
  `toMatch(/^custom-\d+$/)`
- เทสต์ไม่รั่วเข้า bundle — ขนาด chunk ก่อน/หลังเท่ากันเป๊ะ (760.44 / 424.76 kB)

### เทสต์ที่ครอบ

- **golden path (fixture จริง)** — `errors: []` · 12 สัปดาห์ · `daysPerWeek: 4` · 99 ท่า ·
  phase ครบ 4 · `label` = `Competition · Top set` · โน้ตไทยไม่เพี้ยน · ชื่อโปรแกรมจากชื่อไฟล์
- **invariant ที่ CLAUDE.md ห้ามพัง** — `id` per-row `w1-Mon-e0`/`e1` ของ Top set + Back-off
  ไม่ชนกัน + วน assert ว่า `id` ไม่ซ้ำใน **ทุกวันของทุกสัปดาห์**
- **`Target Weight (kg)` ถูกทิ้ง** — assert ว่าไม่มี key ไหน match `/weight/i` เลย
  (น้ำหนักต้องมาจาก 1RM ผู้ใช้เสมอ ไม่ใช่จากไฟล์โค้ช)
- **validation พร้อมเลขแถว** — `Row 2:` (header คือแถว 1) ครอบ Week/Day/Lift/Sets/Reps/PCT ·
  `PCT` 1.1 ผ่าน 1.11 ไม่ผ่าน (เกิน 100% ได้เพราะเป็น attempt) · ไฟล์เสีย 3 แถวต้องรายงาน **3 ข้อ**
- **vocabulary** — `AMRAP` ไม่แคร์ตัวพิมพ์ · วันเต็ม + ไทย (`จันทร์`/`พฤหัสบดี`) · `%1RM` → `pct` ·
  `Back Squat`/`Bench Press`/`Sumo Deadlift` → `squat`/`bench`/`deadlift` · `Taper/Test` → `Taper` ·
  RPE `<6.0` กลืนเข้า `note` ไม่ error · แถวว่างข้ามเงียบ · legacy `Program`+`Meta`
  (`Meta.name` ชนะชื่อไฟล์, `program_type: general`) · workbook มีทั้ง 2 sheet ต้องเลือก `Program`

### 📌 บั๊กแฝงที่เจอ — บันทึกไว้ ยังไม่แก้ (รอเจ้าของตัดสิน)

`excelImport.ts:324` ตั้ง `totalWeeks: sortedWeekNums.length` = **จำนวนสัปดาห์ที่มีข้อมูล
ไม่ใช่เลขสัปดาห์สูงสุด** ไฟล์ที่เลขสัปดาห์เป็น 1, 2, 5 จะได้ `totalWeeks: 3` แต่
`weeks.at(-1).weekNumber === 5` → ใครวน `1..totalWeeks` หรืออ่านว่า "สัปดาห์สุดท้าย" จะเพี้ยน
และช่วงที่ขาดถูกรับเงียบ ๆ ไม่เตือนเลย
→ มีเทสต์ `gappy week numbers` **บันทึกพฤติกรรมปัจจุบัน** พร้อมคอมเมนต์กำกับว่ายังไม่ตัดสินว่าถูก
ถ้าจะปิดต้องเป็นรอบแยก (กระทบ consumer ของ `totalWeeks` ทั้งหมด)

### verify

- `pnpm build` ผ่าน (129 modules) · `pnpm test` **69/69** (เดิม 43 + ใหม่ 26) · ESLint exit 0
- **พิสูจน์ว่าทำซ้ำได้จาก checkout เปล่า** (จุดประสงค์ทั้งรอบ) — `git write-tree` +
  `git archive` แตกเนื้อหาที่ staged ออกมาเป็น tree สะอาด (ไม่ต้อง commit) แล้วรัน
  `pnpm install --frozen-lockfile` → **`pnpm test` 69/69 ผ่าน** และ **`pnpm build` ผ่านจากศูนย์**
  (สำคัญ: พิสูจน์ว่า tsconfig ถูกจริง ไม่ใช่ผ่านเพราะ `tsbuildinfo` เก่าในเครื่อง) ·
  fixture ใน tree เป็น 18,589 ไบต์ ตรงต้นฉบับ · root ของ tree ไม่มีไฟล์เดิมค้าง
- bundle ไม่ขยับ: 760.44 kB / gzip 201.85 เท่ารอบ 46 (ใน tree เปล่าได้ 759.40 เพราะ
  `__APP_COMMIT__` fallback เป็น `'dev'` ตอนไม่มี `.git` — พฤติกรรมเดิมของ `vite.config.ts`)

### ไม่ทำรอบนี้

- **ไม่แก้ `docs/excel-import-guide.md`** — แผนเขียนไว้ว่าจะแก้ แต่อ่านบรรทัด 61 ในบริบทแล้ว
  **มันไม่พัง**: มันเป็นตัวอย่างสอนว่า "ชื่อไฟล์ **ของผู้ใช้** จะกลายเป็นชื่อโปรแกรมอย่างไร"
  ไม่ได้อ้างว่าไฟล์อยู่ใน repo (ลิงก์ดาวน์โหลดที่บรรทัด 9 ชี้ไป `public/...` ซึ่งถูกอยู่แล้ว) ·
  ที่สำคัญ **แก้แล้วจะแย่ลง** เพราะ `prettifyName` ไม่ทำ title-case →
  `hybrid-program.xlsx` ได้ `"hybrid program"` ตัวเล็ก ทำให้ตัวอย่างในเอกสารผิด
- **ไม่แตะไฟล์ดาวน์โหลดของผู้ใช้** — `public/atlaslog-program-template.xlsx` (19 แถว) และปุ่ม
  ดาวน์โหลดคงเดิม ผู้ใช้ไม่เห็นความเปลี่ยนแปลงอะไรเลยทั้งรอบ
- **`powerlifting_RPE_12weeks (Template).xlsx` ปล่อยไว้ที่ root** — tracked อยู่แล้ว ย้ายได้แค่
  ความสวย แต่ทำให้ประวัติ git ตามยาก
- ไม่แก้บั๊ก `totalWeeks` (ดูหัวข้อข้างบน)

---

## 2026-09-07 — รอบ 46 (✅ SHIPPED, deploy main): แยก SheetJS ออกจาก entry chunk (lazy-load `xlsx`)

ที่มา: `pnpm build` เตือน `chunk 1,092 kB (>500 kB)` มานาน — ไล่แล้วเจอว่า `xlsx` (SheetJS, source
896 kB) ถูก import แบบ static ตลอดเส้น `router.tsx` → `ProgramsPage:10` → `ImportProgramSheet:4` →
`excelImport.ts:1` จึงตกอยู่ใน chunk เดียวที่**ทุกคนโหลดตั้งแต่วินาทีแรก** ทั้งที่ใช้แค่ตอนกด Import
from Excel · แก้ที่ไฟล์เดียว ไม่แตะ router ไม่แตะ UI · commit `27b211e` (perf)

**ผลจริงจาก build:**

| | ก่อน | หลัง |
|---|---|---|
| entry chunk | 1,092.60 kB / gzip **315.90 kB** | 760.44 kB / gzip **201.85 kB** |
| xlsx chunk | — (รวมใน entry) | 424.76 kB / gzip 141.51 kB — โหลดตามต้องการ |

entry ที่ผู้ใช้โหลดจริงลด **−114 kB gzip (−36%)**

### ทำอะไร

- **`lib/excelImport.ts`** — บรรทัด 1 `import * as XLSX from 'xlsx'` → `import type { WorkSheet } from 'xlsx'`
  · ย้ายเป็น `const XLSX = await import('xlsx')` เป็นบรรทัดแรกใน `parseExcelFile` (เป็น `async` อยู่แล้ว
  ไม่ต้องแก้ signature) · runtime usage ทั้งหมดอยู่ในฟังก์ชันนี้ฟังก์ชันเดียว
- **ไม่แตะ `ImportProgramSheet.tsx` เลย** — ตรวจแล้วว่ามีครบอยู่ก่อน: `await parseExcelFile` (`:90`) ·
  `loading` state + `finally setLoading(false)` (`:87,101`) · try/catch (`:99`) · ปุ่ม disabled +
  `"กำลังอ่านไฟล์..."` (`:214-216`)

### ผลกระทบ (จัดการแล้ว)

- **`XLSX.WorkSheet` ถูกใช้เป็น type 2 จุด** (`findSheet` return type + `as XLSX.WorkSheet[]`) — ถ้าเผลอ
  ใช้ `import * as` ธรรมดาจะดึง SheetJS กลับเข้า entry ทันที ต้องเป็น **`import type`** ที่ TS ลบทิ้ง
  ตอน compile (emit runtime import = 0) → เปลี่ยนไปใช้ `WorkSheet` ตรง ๆ
- **`dist/index.html` ต้องไม่มี `modulepreload` ของ xlsx** — เช็คแล้วมีแค่ `<script src="index-*.js">`
  ถ้า Vite ใส่ preload มาจะเสียเปล่าทั้งรอบ
- **error path เน็ตหลุดกลาง dynamic import** — throw เข้า try/catch เดิมที่ `ImportProgramSheet.tsx:99`
  ขึ้นข้อความเดียวกับ parse error ไม่มี unhandled rejection
- **byte รวมเพิ่มขึ้น** 1,092.60 → 1,185.20 kB (+92.6 kB) เพราะ `await import()` คืน namespace ทั้งก้อน
  tree-shake ได้น้อยกว่า `import * as` — **ยอมแลก** เพราะสิ่งที่แพงคือ entry ไม่ใช่ยอดรวม และ chunk
  `xlsx-*.js` จะ**ไม่เปลี่ยน hash เวลาแก้โค้ดแอป** → ship ถี่แค่ไหนผู้ใช้ก็ไม่ต้องโหลด SheetJS ซ้ำ

### verify

- `pnpm build` ผ่าน (129 modules) — เห็น `xlsx-DGkz7cnk.js` แยกออกมาจริง
- `pnpm test` **43/43 ผ่าน** · ESLint ผ่าน (exit 0) · grep แล้วไม่มี test เดิมแตะ `excelImport`
- **parser ยังถูกต้องผ่าน dynamic import** — เขียน vitest ชั่วคราวยิง `parseExcelFile` ด้วยไฟล์จริง
  `Hybrid_Powerlifting-Template.xlsx`: `errors: []` · 12 สัปดาห์ · 4 วัน/สัปดาห์ · 99 ท่า · phase ครบ 4
  (Accum/Intens/Peaking/Taper) · label ต่อถูก (`Competition · Top set`) · `id` per-row `w1-Mon-e0`/`e1`
  ไม่ชนกัน · โน้ตภาษาไทยครบ → ลบไฟล์ทดสอบทิ้งแล้ว
- **e2e บน production build จริง** (`vite preview` :4173 + Playwright): เปิด `/programs` → redirect
  `/login` → JS ที่ดึงมีแค่ `index-SvQJmXig.js` **ไม่มี `xlsx-*.js`** · สั่ง `import('/assets/xlsx-*.js')`
  ในเบราว์เซอร์สำเร็จ expose `read`/`utils`/`CFB` ครบ · หลัง import ยิงแล้ว `xlsx-*.js` โผล่เป็น request
  ตัวถัดมา = on-demand ทำงานถูก
- ⚠️ **ยังไม่ได้ click-through e2e ตัวจริง** — `/programs` ถูก auth gate (`AppShell.tsx:55`) และไม่มี
  credential ในมือ · ที่ควรกดตอนล็อกอินได้: Import from Excel → เลือกไฟล์ → เห็น `"กำลังอ่านไฟล์..."`
  → preview → setup → save (+ throttle Slow 4G ดูว่า loading ขึ้นจริงไม่ใช่ปุ่มค้างเงียบ)

### ไม่ทำรอบนี้

- **route-level splitting** (`React.lazy` ทั้ง 18 หน้าใน `router.tsx`) — entry ยัง 760 kB **วอร์น
  `>500 kB` จึงยังขึ้นอยู่** จงใจปล่อย: ต้องทำ Suspense fallback/skeleton ทุกหน้า + เสี่ยงสลับแท็บล่าง
  เห็นจอกระพริบ ขณะที่ Vercel ตั้ง `Cache-Control: immutable` ให้ `/assets/*` อยู่แล้ว
  (`apps/web/vercel.json` → `framework: "vite"`) และ `public/sw.js` เป็น push-only ไม่มี offline cache
  → ผู้ใช้ที่เปิดซ้ำใน deploy เดิมโหลด **0 byte** ต้นทุนจ่ายครั้งเดียวต่อ deploy ไม่ใช่ต่อการเปิดแอป
- **ไม่ตั้ง `build.chunkSizeWarningLimit`** — คงวอร์นไว้เป็นสัญญาณจริงว่า entry ยังใหญ่ ไม่กลบด้วยการปิดปาก
- ตัวกระตุ้นให้กลับมาทำ route splitting: บันเดิลโตเกิน ~2 MB หรือมีคนบ่นว่าเปิดครั้งแรกช้า
  (Phase 6 / 1,324 ท่า **จะไม่ทำให้บวม** — CLAUDE.md ตัดสินใจแล้วว่าดึงผ่าน Supabase + TanStack Query)

---

## 2026-09-04 — รอบ 45 (✅ SHIPPED, deploy main): สถานะ `skipped` — ปุ่ม Skip บนวันที่ข้ามมาแล้ว

ต่อจากรอบ 44 ทันที: ผู้ใช้สั่ง *"มีปุ่ม skip ให้กดในแต่ละวันที่ข้ามมาแล้วด้วย **ถ้าไม่กดต้องยังไม่ปิดโปรแกรม**"*
— ปิดข้อที่รอบ 40 จดค้างไว้ว่า "ไม่เพิ่มสถานะ skipped" · ไม่แตะ Supabase schema (progress เป็น JSON blob)

**กฎที่ยึด:** ไม่มีการเดาให้อัตโนมัติเลย วันที่ปล่อยไว้เฉย ๆ ยังเป็น `not_started` และตรึงสัปดาห์
(กับโปรแกรม) ไม่ให้จบ — แผนปิดได้เมื่อเจ้าตัวบอกว่าวันนั้นเกิดอะไรขึ้นเท่านั้น

**ผู้ใช้เลือก:** วัน skip **ไม่นับใน %** แยกโชว์ต่างหาก → แถบสะท้อนงานที่ทำจริง ไม่หลอกตัวเอง
(โปรแกรมที่ปิดจ๊อบด้วย skip จะขึ้น COMPLETED แต่แถบไม่ถึง 100%)

### ทำอะไร
- **`DayStatus` เพิ่ม `'skipped'`** (`packages/shared/src/types.ts`) — TS บังคับให้ทุก `Record<DayStatus,...>`
  ต้องรับมือ ซึ่งพาไปเจอ **STATUS_CONFIG + StatusBadge ที่ก๊อปไว้ 3 ไฟล์**
- **`programStatus.ts`** — `isSettled(s) = done | skipped` เป็นแกน: `isWeekDone` ใช้ `every(isSettled)` ·
  `weekStatus` นับทุกสถานะที่ไม่ใช่ `not_started` ว่าเริ่มแล้ว · `remainingDays` = วันที่ยังไม่ settled
  (บรรทัด "วันค้าง" บน Home เลยไม่ทวงวันที่ skip แล้ว) · `skippedDaysInWeek()` ใหม่ ·
  `programProgress` เพิ่ม `skippedDays` แต่ `pct` ยังหารด้วย `doneDays` เท่านั้น
- **`dayDate()` + `isDayPast()`** *(ใหม่)* — หาวันที่จริงของแต่ละวันในโปรแกรม: สัปดาห์เป็นบล็อก 7 วันนับจาก
  `startDate` (เลขคณิตชุดเดียวกับ `scheduledWeekNum` และช่วงวันที่ที่หน้า Overview โชว์อยู่) และในบล็อก 7 วัน
  ชื่อวันแต่ละชื่อโผล่ครั้งเดียวเป๊ะ → แม็ปได้ไม่กำกวมแม้ `startDate` ไม่ใช่วันจันทร์ · **วันนี้ยังไม่ถือว่าเลย**
- **ปุ่ม Skip / Un-skip ใน `WeekDays` DayCard** — โผล่เฉพาะวันที่เลยมาแล้วและยังไม่ `done`
  (โปรแกรมที่ไม่มี `startDate` เช่น weekly routine ไม่มีปฏิทินให้ตัดสิน → ให้ผู้ใช้กดได้ทุกวัน) ·
  การ์ดที่ skip แล้ว จาง 0.7 + ขอบเทา + badge `SKIPPED` · footer ใส่ `flexWrap` เพราะวันวิ่งที่เลยมาแล้ว
  มี Edit + Skip + Mark done พร้อมกันที่ 390px
- **ยุบของซ้ำที่ TS ชี้ให้** — `DAY_STATUS_STYLE` + `DAY_STATUS_EDGE` ใน `programStatus.ts` และ
  `components/DayStatusBadge.tsx` ตัวเดียว แทน STATUS_CONFIG/StatusBadge ที่เคยมี 3 ชุดใน
  `WeekDays` · `ProgramOverviewPage` · `WeekDetailPage`
- **`ProgramOverviewPage`** — บรรทัดรองต่อท้าย `· N skipped` เมื่อมี · แถวสัปดาห์ใช้ `DAY_STATUS_EDGE`
- **`DashboardPage`** — การ์ด TODAY'S SESSION ไม่ทวงวันที่ skip แล้ว · แถบวันในสัปดาห์โชว์ **ขีด** (ไม่ใช่จุด)
  ให้วัน skip: ปิดจ๊อบแล้ว แต่ไม่ได้เทรน

### verify
`pnpm test` **43 เทส ผ่านหมด** (+9): สัปดาห์ยังไม่จบตอนวันค้าง → **จบทันทีที่กด skip** · skip ไม่เข้า `doneDays`
และไม่ดัน `pct` · โปรแกรมที่ปิดด้วย skip ขึ้น `completed` แต่ `pct` = 67% · สัปดาห์ที่มีแต่ skip นับว่าแตะแล้ว ·
`dayDate` ทั้งเคส startDate วันจันทร์และกลางสัปดาห์ + คืน null เมื่ออ่านไม่ได้ · `isDayPast` วันนี้ยังไม่เลย
`pnpm build` (129 modules) + ESLint ผ่าน

**เทส scenario กับข้อมูลจริง (หลัง ship, ผู้ใช้สั่ง "test ให้หน่อย") — 22 เคสผ่านหมด**
harness ชั่วคราว (`vite build --ssr` + node + stub localStorage, ลบทิ้งแล้ว) รัน **`TWELVE_WEEK_PROGRAM`
ตัวจริง** (12×4 = 48 วัน) ผ่าน store จริง: ตั้ง `startDate` ให้วันนี้ตกใน week 3 แล้วมาร์กสัปดาห์ละ 3 วัน
ขาดวันที่ 4 ทุกสัปดาห์ = สภาพที่ผู้ใช้เจอเป๊ะ ๆ
- ก่อน skip → `9/48 วัน · 19%` · `Week 3/12` · แถวสัปดาห์ `3/4 DAYS` · W1–W3 เป็น `in_progress` ·
  โปรแกรม `active` **ยังไม่ปิด**
- ปุ่ม Skip โผล่ถูกจุด: W1/W2 ทุกวัน + W3 Mon/Tue/Thu เป็น PAST แต่ **W3 Fri = วันนี้ ไม่มีปุ่ม** ·
  สัปดาห์อนาคตไม่มีปุ่ม
- กด skip วันค้าง W1+W2 → สองสัปดาห์เป็น `done`, `doneWeeks` 0→2, **`pct` ยัง 19% ไม่ขยับ**,
  `skippedDays` = 2, `remainingDays(W1)` = 0
- Un-skip → W1 กลับ `in_progress` + วันค้างกลับมา
- **เคสที่ผู้ใช้ย้ำ**: เทรนครบยกเว้นวันสุดท้ายของ W12 → ไม่แตะ = `active` ยังไม่ปิด ·
  กด Skip = `completed` แต่แถบได้ `94%` (45 เทรน + 3 skip) ไม่ใช่ 100%

> ⚠️ บทเรียน: **vitest ผ่านแต่ `tsc -b` แดง** — helper ในไฟล์เทสประกาศ type ค่าสถานะเป็น
> `'done' | 'in_progress'` ไว้ (esbuild ของ vitest ถอด type ทิ้งเลยไม่เห็น) → รัน `pnpm build` เสมอ ไม่ใช่แค่ test

**ตรรกะยืนยันครบแล้วด้วย scenario ข้างบน — เหลือแค่หน้าตา** ที่ยังไม่ได้ตาเห็น (แอป gate ด้วย Supabase auth
และเครื่องนี้ไม่มี Playwright): ตำแหน่งปุ่ม Skip ใน footer การ์ดวัน (อยู่ข้าง Edit), badge `SKIPPED`,
บรรทัด `· N skipped` ใต้ Progress, และการ์ดวันที่ skip ที่จาง 0.7

### ไม่ทำรอบนี้
ไม่มี bulk "skip ทั้งสัปดาห์" (กดวันต่อวัน) · Un-skip คืนเป็น `not_started` เสมอ ถึงวันนั้นเคยเป็น
`in_progress` มาก่อน (เคสหายาก ไม่คุ้มเก็บสถานะเดิม) · `getRpePct` ยังไม่ปัดเศษ reps (ยังค้างจากรอบ 43)

---

## 2026-09-04 — รอบ 44 (✅ SHIPPED, deploy main): Progress ของโปรแกรมนับเป็น "วันที่เล่นจริง" ไม่ใช่ "สัปดาห์ที่จบครบ"

ผู้ใช้ทักว่า *"เข้าโปรแกรมใน MY PROGRAM แล้ว Progress ไม่ขึ้นเลย ทั้งที่เล่นไปถึง week 3 —
ทุก week ขึ้น In Progress เพราะมี 1 วันของทุกสัปดาห์ที่ไม่ได้เล่น"* · ไม่แตะ Supabase schema

**สาเหตุ:** ตัวเลข progress ทุกจุดคิดจาก **สัปดาห์ที่จบครบทุกวัน** — `isWeekDone` ต้องการ
`week.days.every(=== 'done')` ขาดวันเดียวก็ไม่นับ → `countDoneWeeks` เป็น **0 ตลอดกาล** สำหรับคนที่
ข้ามสัปดาห์ละวัน (ซึ่งคือคนส่วนใหญ่) → แถบค้าง 0% ทั้งที่เทรนไปแล้ว ~9 วัน
สูตร `doneWeeks / totalWeeks` ถูกก๊อปไว้ 3 ที่ (Overview + การ์ด STRUCTURED + การ์ด MY PROGRAMS)
และลากของอื่นเพี้ยนตามไปด้วย: ป้าย `Week ${doneWeeks + 1}` **ค้างที่ Week 1** ทั้งที่อยู่ week 3 ·
phase chip หยิบจาก `sp.weeks[doneWeeks]` เลยค้างที่ Accumulation

### ทำอะไร
- **`programStatus.ts`** — สูตรกลางชุดใหม่:
  `doneDaysInWeek()` (นับจาก `week.days` ไม่ใช่จาก key ที่บันทึกไว้ → day id ของโปรแกรมรูปเก่าที่ค้างอยู่
  ไม่ทำให้ตัวเลขเกินจริง) · `programProgress()` คืน `{doneDays,totalDays,doneWeeks,totalWeeks,pct}`
  (`pct` กันหาร 0) · `reachedWeekNum()` = สัปดาห์สูงสุดที่แตะแล้ว (0 = ยังไม่เริ่ม)
- **ยุบของซ้ำ** — `remainingDays` เขียนใหม่เป็น `days.length - doneDaysInWeek()` ·
  ตัวแปร `lastTouched` ที่ฝังอยู่ใน `pickActiveWeek` ยกออกมาเป็น `reachedWeekNum` แล้วเรียกใช้ร่วม
  (พฤติกรรม Home เท่าเดิมเป๊ะ — ทั้งคู่เริ่มนับที่ 0)
- **`ProgramOverviewPage`** — แถบ Progress เปลี่ยนหัวเป็น `{doneDays}/{totalDays} days` + `pct` จากวัน,
  บรรทัดล่างเป็น `{pct}% complete · {doneWeeks}/{totalWeeks} weeks done` (ได้ทั้งความละเอียดและภาพรวม) ·
  แถวสัปดาห์เปลี่ยน `{days.length} DAYS` → **`{done}/{total} DAYS`** เห็นทันทีว่าสัปดาห์ไหนเหลือกี่วัน
- **`ProgramsPage`** ทั้งการ์ด STRUCTURED และ MY PROGRAMS — `pct` จากวัน · ป้ายเป็น `Week {reachedWeekNum}`
  (เลิกใช้ `doneWeeks + 1`) · phase chip หยิบสัปดาห์ที่ถึงจริง

### ผลกระทบ (จัดการแล้ว)
`isWeekDone`/`countDoneWeeks`/`getProgramStatus` ไม่ถูกแตะ → เกณฑ์ `COMPLETED` และ badge ของสัปดาห์
ยังเหมือนเดิมทุกประการ, เปลี่ยนแค่ "ตัวเลขที่แสดง" · `remainingDays` คืนค่าเท่าเดิม (มีเทสกันไว้) →
บรรทัดวันค้างบน Home และ `pickActiveWeek` ไม่ขยับ · `ProgressSummary` เปลี่ยนมาใช้ `program.weeks.length`
แทน `program.totalWeeks` (ตรงกับของจริงกว่าเมื่อ metadata ของโปรแกรม import ไม่ตรงกับจำนวนสัปดาห์จริง)

### verify
`pnpm test` **34 เทส ผ่านหมด** (เพิ่ม 11 เคส: `doneDaysInWeek` รวมเคส day id ค้างจากโปรแกรมรูปเก่า ·
`programProgress` รวม**เคสของผู้ใช้เป๊ะ ๆ** คือข้ามสัปดาห์ละวัน → `doneWeeks === 0` แต่ `pct === 50` ·
เคสโปรแกรมว่างไม่ NaN · `reachedWeekNum` 3 เคส · กัน regression `remainingDays`) ·
`pnpm build` (128 modules) + ESLint ผ่าน

**ยังไม่ได้ click-through e2e** → ควรเช็คกับข้อมูลจริง: โปรแกรมที่เล่นถึง week 3 ขาดสัปดาห์ละวัน
ต้องเห็นแถบขยับ (เดิม 0%), แถวสัปดาห์ขึ้น `3/4 DAYS`, การ์ดหน้า Programs ขึ้น `Week 3/12`

### ไม่ทำรอบนี้
**ไม่เพิ่มสถานะ `skipped`** (ผู้ใช้เลือกเอาแค่ progress เป็นวันก่อน) → สัปดาห์ที่เหลือวันที่ไม่ได้เล่น
**ยังขึ้น `IN PROGRESS`** และโปรแกรมยังไม่มีวันขึ้น `COMPLETED` — เป็นข้อเดียวกับที่รอบ 40 จดค้างไว้
ถ้าจะเอาจริงต้องแก้ `DayStatus` ใน shared + ทุกสูตรที่รวมสถานะ + UI ปุ่ม "ข้ามวันนี้"

---

## 2026-09-04 — รอบ 43 (✅ SHIPPED, deploy main): เวิร์กเอาต์ค้างต้อง resume ได้ ไม่ใช่ถูกทับเงียบ ๆ

เก็บข้อ 🔴 #9 ของ `docs/code-review-2026-07-13.md` ("ปุ่ม Continue/START ทับ workout ที่ค้าง ไม่มีทาง resume")
พร้อมบั๊กพี่น้อง 🟡 "Redo วัน done แล้ว cancel → ตกเป็น in_progress ถาวร" · ไม่แตะ Supabase schema

**ที่รีวิวเขียนไว้ตกยุคไปครึ่งหนึ่ง** — ตรวจแล้วพบว่ากฎ resume/confirm **มีอยู่แล้วและถูกต้อง** แต่ถูกก๊อปวาง
ไว้แค่ 2 ใน 5 จุดที่เรียก `startWorkout`:

| จุดที่เรียก | ก่อนรอบนี้ |
|---|---|
| `DashboardPage.handleStartToday` | ✅ resume/confirm (รอบ 38) |
| `LibraryPage.handleQuick` | ✅ resume/confirm (รอบ 35) |
| `WeekDays.handleStart` | ❌ ทับทันที ← ที่รีวิวชี้ |
| `ProgramsPage.handleQuickPick` | ❌ ทับทันที |
| `AppShell.handlePickProgram` | ❌ ทับทันที |

ส่วน "`/workout` จอว่างตัน" ที่รีวิวจดคู่กันไว้ แก้ไปแล้วก่อนหน้านี้ (`<Navigate to="/" replace />`)
แต่ **ครึ่งหลังของข้อนี้ยังไม่มีใครทำเลย: ไม่มี UI กลับไปเวิร์กเอาต์ค้าง** — กด back ออกมาแล้วเซ็ตไม่หาย
(อยู่ใน persist) แต่ไม่มีร่องรอยบนจอเลยว่ายังเทรนค้าง ต้องเดาเองว่าต้องกด Start วันไหนถึงจะกลับเข้าไป

### ทำอะไร
- **`lib/workoutFlow.ts`** *(ใหม่)* — `resolveStartAction(current, nextProgramId)` → `start`/`resume`/`confirm`
  ล้วน ๆ ไม่แตะ DOM (เทียบ composite `programId/weekId/dayId` กับ id เดี่ยวของ Quick Session ได้ด้วยกฎเดียว)
  + `workoutSetProgress()` นับเซ็ตที่ทำ/ทั้งหมด
- **`hooks/useStartWorkout.ts`** *(ใหม่ — ไดเรกทอรีใหม่)* — ทางเข้า Logger ทางเดียวของทั้งแอป:
  `resume` → `navigate('/workout')` **ไม่แตะ state** · `confirm` → `window.confirm` บอกชื่อทั้งตัวที่ค้างและตัวใหม่ ·
  คืนค่าที่ทำจริง (`'cancelled'` ถ้าผู้ใช้ถอย) เพื่อให้ sheet เลือกโปรแกรมใน AppShell ไม่ปิดตัวเองตอนกดยกเลิก
- **แก้ 5 จุดให้เรียก hook** — `WeekDays` · `ProgramsPage` · `AppShell` ได้ guard ใหม่;
  `DashboardPage` · `LibraryPage` ลบโค้ดซ้ำทิ้ง
- **`components/layout/ResumeBar.tsx`** *(ใหม่)* — แถบ "ยังเทรนค้างอยู่" เหนือ `BottomNav` เห็นทุกหน้า
  (จุด accent เต้น · ชื่อเวิร์กเอาต์ · `8/20 เซ็ต` · chevron) กดกลับเข้า Logger · **ไม่มีปุ่มทิ้งงานบนแถบ**
  โดยตั้งใจ (กดพลาดแล้วข้อมูลหาย — การทิ้งงานอยู่ใน Logger อยู่แล้ว)
- **`index.css`** — `.resume-bar` (`absolute; bottom: 88px` = สูงของ nav) + `.atlas-app.has-resume-bar
  .atlas-screen { padding-bottom: 148px }` เพราะ `.atlas-screen` เผื่อไว้ 100px แค่พอดี nav
- **`useProgramStore.markDayStarted(dayRef)`** *(ใหม่)* — ยกเป็น `in_progress` **เฉพาะเมื่อสถานะเดิมเป็น
  `not_started`** → Redo วันที่ `done` แล้วเลิกกลางคัน วันนั้นยัง `done` (เดิม `LoggerPage` เรียก
  `setDayStatus(...,'in_progress')` ทับทิ้งโดยไม่ดูของเดิม) · `LoggerPage` เรียก action นี้แทน logic inline

### ผลกระทบ (จัดการแล้ว)
`AppShell` เดิมพึ่ง `startWorkout` ใน store ที่ `set({ showPicker: false })` ให้ → ตอนนี้ปิด sheet เองตาม
ค่าที่ hook คืน (กด Cancel = sheet ยังอยู่) · `LibraryPage.quickRunning` ที่ใช้เปลี่ยน label ปุ่มยังคงเดิม
ไม่เกี่ยวกับ guard · แถบ resume ซ่อนเองในหน้า `/workout` และหายทันทีที่ Finish/Cancel เพราะผูกกับ
`workout` ใน store ตรง ๆ

### verify
`pnpm test` **23 เทส / 3 ไฟล์ ผ่านหมด** (เพิ่ม `lib/workoutFlow.test.ts` 6 เคส + `markDayStarted` 4 เคส) ·
`pnpm build` (128 modules) + ESLint ผ่าน — และนี่เป็นรอบแรกที่ `pnpm` เรียกตรง ๆ ได้ หลังผู้ใช้รัน
`corepack enable` เมื่อ 2026-09-04

**ยังไม่ได้ click-through e2e** → ควรทดสอบมือ: เริ่มวัน A ติ๊กหลายเซ็ต → back → กด Start วัน A ซ้ำ
ต้องกลับเข้าไปเจอเซ็ตเดิมครบไม่มี confirm · กด Start วัน B ต้องขึ้น confirm, กด Cancel แล้ว A ต้องไม่หาย ·
เดินดูทุกหน้าต้องเห็นแถบ resume และเนื้อหาท้ายหน้าไม่ถูกบัง · Redo วัน done → ติ๊ก 1 เซ็ต → Cancel → ยัง done

### ไม่ทำรอบนี้
- **`getRpePct` ยังไม่ปัดเศษ reps** — ข้อ 🔴 "reps ทศนิยม → crash จอขาว" **แก้ครึ่งเดียว**: ฝั่ง Excel import
  ปิดแล้ว (รอบ 31) แต่ `rpeTable.ts:22` ยัง `Math.min(Math.max(reps,1),10)` ไม่ `Math.round` →
  `RPE_TABLE[1.5]` ยัง undefined ได้ถ้า reps ทศนิยมมาจากทางอื่น (ช่อง number ใน CreateProgramPage)
  → จดไว้ในไฟล์รีวิวว่า**ยังไม่ติ๊ก** เก็บรอบหน้า (แก้จริงแค่บรรทัดเดียว + เทส)
- ไม่เพิ่มสถานะ `skipped`, ไม่แตะกลุ่ม sync data-loss 4 ตัว, ไม่แตะ coach edge function (ยังเป็นข้อ 🔴 ที่เหลือ)

### ติ๊ก backlog ย้อนหลัง
ตรวจ `docs/code-review-2026-07-13.md` กับโค้ดจริงทั้งไฟล์ → ติ๊ก `[x]` ให้ข้อที่รอบ 31–42 แก้ไปแล้วแต่ยังค้าง
(pct/sets validation, override key ชน, confirm ลบโปรแกรม, op ข้ามบัญชี, week นับ done, `/workout` จอว่าง)
เหลือ **34 ข้อที่ยังไม่ได้แก้จริง** จาก 43 — session หน้าอ่านแล้วเชื่อได้เลยว่าอันไหนค้างจริง

---

## 2026-09-04 — รอบ 42 (✅ SHIPPED, deploy main): ปิดของค้าง 3 ข้อของรอบ 41 + **โปรเจกต์มี test runner แล้ว**

ทั้ง 3 ข้อคือ "ไม่ทำรอบนี้" ของรอบ 41 ยกมาทำให้จบ (วางแผนไว้ 2026-09-03 ลงมือ 2026-09-04) ·
รอบนี้**ไม่**แตะ Supabase schema

**ผู้ใช้ตัดสินใจแล้ว:** test runner = **Vitest** · ขอบเขตเทส = **แค่ run→day status ของรอบ 41**
ไม่ลามไป pure libs อื่น · การ์ด Run ใน History = ป้ายเดียว **+ กดไปหน้าสัปดาห์นั้นได้**

### 🔑 pnpm เรียกผ่าน corepack (จดไว้กันเสียเวลาซ้ำ)
`pnpm` ไม่อยู่ใน PATH ทั้ง Bash และ PowerShell ของเครื่องนี้ (ผู้ใช้รันเองก็เจอ `command not found`)
แต่ **`corepack pnpm` ใช้ได้** (v11.25.0) → `corepack pnpm --filter web add -D vitest` ผ่านฉลุย
⚠️ **`corepack pnpm test` ที่ root พัง** เพราะ script root เป็น `pnpm --filter web test` ซึ่ง shell out
ไปหา `pnpm` เปล่า ๆ (`dev`/`build`/`preview` ก็พังด้วยเหตุผลเดียวกัน — คงไว้ตาม convention เดิมเพราะ
Vercel/เครื่องที่มี pnpm ใน PATH ใช้ได้) → ใช้ `corepack pnpm --filter web test` แทน

### A. ทางลัด Running บน Home ผูกวันให้ (`DashboardPage.tsx`)
ตอนนี้ปุ่ม Running บนแถบทางลัด (`:606`) ยิง `/runs` เปล่า → ถ้าวันนี้โปรแกรมสั่งวิ่งอยู่ คนที่กดทางนี้
(ใกล้นิ้วกว่าการ์ด Today) จะบันทึกเป็นวิ่งอิสระ วันนั้นไม่ขึ้น DONE ต้องไปแตะ Mark done เอง
- `runHref` ที่รอบ 41 เพิ่มไว้อยู่**ข้างใน** IIFE ของการ์ด Today ใช้ได้แค่ 2 จุด →
  **ยกออกมาเป็น `todayRunHref` memo ระดับ component ตัวเดียว** ใช้ทั้ง 3 จุด (ลดของซ้ำไปด้วย):
  ถ้า `todayReminder.day.exercises` มีแถว `type === 'running'` → `/runs?day=<encoded dayRef>` ไม่งั้น `/runs`
- ผูกทั้งวันวิ่งล้วนและ mixed day (mixed day ขึ้นแค่ `in_progress` ตามกฎเดิมใน `setRunDayStatus`)
- `todayReminder` เป็น `null` อยู่แล้วเมื่อวันนั้น done (`:159`) → ทางลัดกลับเป็น `/runs` เปล่าเอง ไม่ต้องเขียนเงื่อนไขเพิ่ม
- ⚠️ `key` ของ `.map` แถบ Shortcuts ใช้ `to` อยู่ → เปลี่ยนเป็น `key={label}` เพราะ `to` ไม่คงที่แล้ว

### B. การ์ด Run ใน History บอกวัน + กดไปสัปดาห์นั้น (`HistoryPage.tsx`)
`RunCard` (`:12`) โชว์แค่ `Run` + note ขณะที่ `SessionCard` โชว์ `h.name` = `"Wed — Easy Run"` อยู่แล้ว
→ timeline อ่านไม่สมมาตร และ `dayRef` ที่รอบ 41 เพิ่มมาไม่โผล่ใน UI เลย
- ให้**หน้า** resolve แล้วส่งลงมาเป็น prop (คงความเป็น presentational เหมือน `SessionCard`):
  `programs = useMemo(() => [...STRUCTURED_PROGRAMS, ...customPrograms])` → `resolveDayRef(it.data.dayRef, programs)`
- `RunCard` รับ `target: DayRefTarget | null` + `onOpen?: () => void` →
  เติมบรรทัด `t-mono` 10px `W{weekNum} · {dayOfWeek} — {focus}` ใต้หัวข้อ + ครอบการ์ดด้วยปุ่ม
  `all: 'unset'` (แพตเทิร์นเดิม `WeekDays.tsx:147` / `DashboardPage.tsx:226`; การ์ดนี้ไม่มีปุ่มข้างใน → ไม่เกิด nested button)
- ไม่มี `dayRef` (วิ่งอิสระ/run เก่าก่อนรอบ 41) หรือ `resolveDayRef` คืน `null` (ลบโปรแกรมไปแล้ว)
  → หน้าตาเดิมทุกอย่าง กดไม่ได้

### C. ตั้ง Vitest + เก็บเทสรอบ 41 ให้ถาวร
ก่อนรอบนี้ **repo ไม่มี test runner เลยสักตัว** (ไม่มี `*.test.*` สักไฟล์, ไม่มี vitest/jest/playwright
ใน `node_modules`, ไม่มี `.github/workflows`) — ตรงกับที่ `docs/code-review-2026-07-13.md` ชี้ว่าเป็น
**ความเสี่ยงหลัก** · ตรรกะรอบ 41 เทสด้วย harness ชั่วคราว (`vite build --ssr` + node) ผ่าน 12/12 **แล้วลบทิ้ง**
- ลง `vitest ^4.1.11` (รองรับ Vite 8) เป็น devDep ของ `apps/web` ด้วย `corepack pnpm --filter web add -D vitest`
- `apps/web/vite.config.ts` — เปลี่ยน `defineConfig` มาจาก `'vitest/config'` (re-export ของ Vite +
  ได้ typing ของ `test` ไม่ต้องแตะ tsconfig) + เพิ่ม `test: { environment: 'node', setupFiles: ['src/test/setup.ts'] }`
  (`plugins`/`define`/`gitShortHash()` เดิมคงไว้)
- `src/test/setup.ts` *(ใหม่)* — stub `localStorage` in-memory บน `globalThis`
  (สิ่งที่ทำให้ harness รันได้: zustand `persist` แตะ `localStorage` ตอน import store) → ไม่ต้องลง jsdom
- `src/test/fixtures.ts` *(ใหม่)* — `makeRunProgram()`: 1 สัปดาห์ 2 วัน = `day-run` (วิ่งล้วน 5km/30min)
  + `day-mixed` (bench + cooldown run) ใช้ร่วมทั้งสองไฟล์เทส
- `src/lib/programStatus.test.ts` *(ใหม่)* — `dayRef()` ประกอบ composite · `resolveDayRef()` happy path
  (`weekNum` ถูก) · คืน `null` เมื่อ segment ไม่ครบ 3 / `undefined` / program-week-day id ที่ไม่มีจริง
- `src/store/runDayStatus.test.ts` *(ใหม่)* — ย้าย 12 เคสของ harness เข้ามา: run→done · ลบ run รองยัง done ·
  ลบตัวสุดท้าย→not_started · mixed day→in_progress · mixed day ที่ done แล้ว run ไม่ทับ/ลบ run ไม่ถอย ·
  stale dayRef ไม่ crash · free run ไม่แตะวัน · วันวิ่งที่ Edit เพิ่ม accessory→in_progress ไม่ใช่ done ·
  `isWeekDone` true + `remainingDays` 0
- import `{ describe, it, expect, beforeEach }` จาก `'vitest'` **ตรง ๆ** (ไม่เปิด `globals` → ไม่ต้องแก้
  tsconfig และ `tsc -b` typecheck ไฟล์เทสให้ฟรี) · `beforeEach` ต้องรีเซ็ต store singleton ด้วย
  `useProgramStore.setState({ progress:{}, customPrograms:[], customAccessories:{}, configs:{}, programMeta:{} })`
  + `useAppStore.setState({ runs: [] })`
- scripts: `apps/web/package.json` → `"test": "vitest run"` · root → `"test": "pnpm --filter web test"`
  (ตามแพตเทิร์น `dev`/`build`/`preview`)

> ได้ runner แล้ว **รอบถัดไป**ค่อยเก็บเป้าที่ไฟล์รีวิวชี้ไว้ (`flushQueue`, `parseExcelFile`, RPE math,
> date helper) — ไม่อยู่ในรอบนี้

### verify
`corepack pnpm --filter web test` → **13 tests / 2 files ผ่านหมด** · `tsc -b` + ESLint + `vite build` ผ่าน
(125 modules เท่าเดิม → ไฟล์ `*.test.ts` ไม่หลุดเข้า bundle จริง)

**พิสูจน์ว่าไม่ใช่เทสหลอก** — แก้ `setRunDayStatus` ให้วันวิ่งล้วนเซ็ต `'in_progress'` แทน `'done'` ชั่วคราว
→ แดง 3 เคสตรงจุด (`expected 'in_progress' to be 'done'` ×2 + `isWeekDone expected false to be true`)
แล้ว `git checkout --` คืน → เขียวเหมือนเดิม

**ยังไม่ได้ click-through e2e** (แอป gate ด้วย Supabase auth) → ควรทดสอบมือที่ 390px:
วันที่โปรแกรมสั่งวิ่ง กดปุ่ม Running บนทางลัด Home ต้องเห็นแถบ `LOGGING FOR` + prefill →
Add Run → วันขึ้น DONE · วันที่ไม่มีวิ่ง (หรือวันวิ่งที่ done แล้ว) ต้องไม่มีแถบ ·
History: การ์ด run ที่ผูกวันโชว์ `W1 · WED — EASY RUN` กดไปหน้าสัปดาห์ได้, run อิสระกดไม่ได้

### ไม่ทำรอบนี้
เทสยังครอบแค่ run→day status + `dayRef`/`resolveDayRef` — เป้าที่ `docs/code-review-2026-07-13.md` ชี้
(`flushQueue`, `parseExcelFile`, RPE math, date helper) ยังไม่แตะ · ไม่มี CI รันเทสอัตโนมัติ
(`.github/workflows` ยังไม่มี) · ไม่ได้ลง jsdom → เทส component ยังทำไม่ได้ ·
`SessionCard` ยังไม่โชว์เลขสัปดาห์แบบที่ `RunCard` โชว์แล้ว

### ข้อควรระวัง
- `to` ในแถบ Shortcuts ไม่คงที่แล้ว → `key` ต้องเปลี่ยน ไม่งั้น React remount ปุ่มทุกครั้งที่ href เปลี่ยน
- `RunCard` ครอบด้วย `<button>` ได้เพราะไม่มีปุ่มข้างใน — ถ้ารอบหลังเพิ่มปุ่มลบใน History ต้องรื้อเป็น
  `<div>` ครอบปุ่มพี่น้อง (เคสเดียวกับที่รอบ 23 เจอกับการ์ด Today's session)
- `environment: 'node'` ใช้ได้เพราะเทสชุดนี้ไม่แตะ DOM — ถ้าจะเทส component ต้องลง jsdom เพิ่ม

### ไฟล์
`DashboardPage.tsx` · `HistoryPage.tsx` · `apps/web/vite.config.ts` · `apps/web/package.json` + root `package.json` ·
*(ใหม่)* `src/test/setup.ts`, `src/test/fixtures.ts`, `src/lib/programStatus.test.ts`, `src/store/runDayStatus.test.ts`
**reuse:** `dayRef`/`resolveDayRef`/`DayRefTarget` (`lib/programStatus.ts`) · `setRunDayStatus` (`useProgramStore`) ·
`STRUCTURED_PROGRAMS` (`lib/twelveWeekProgram.ts`)

---

## 2026-09-03 — รอบ 41 (✅ SHIPPED, deploy main): วันวิ่งในโปรแกรมขึ้น DONE ได้แล้ว (ผูก run → program day)

commit `9c879bb` (feat) · **Supabase: รัน `alter table public.runs add column if not exists day_ref text;`
ไปแล้ว 2026-09-03** (ยืนยัน `day_ref | text | YES` ใน information_schema) — ถ้าตั้ง project ใหม่ DDL ใน
`SUPABASE_SETUP.md` มีคอลัมน์นี้อยู่แล้ว

ผู้ใช้ทักว่า *"วิ่งเสร็จแล้วบันทึกค่าลงในแอพ แต่ในโปรแกรมยังไม่ขึ้น done"* — เป็นช่องว่างที่**รอบ 23 จดค้างไว้เองใน
"ไม่ทำรอบนี้"** (`running-only day ไม่ได้ track "done" status ผ่าน Logger`) ไม่ใช่ bug ที่เพิ่งเกิด

### ทำไมมันไม่เคยขึ้น done (root cause 4 ชั้น)
- `'done'` ถูกเขียนจากที่เดียวในทั้งแอป — `finishWorkout()` (`useAppStore.ts`) อ่าน `workout.programId`
  รูป `programId/weekId/dayId` แล้ว `setDayStatus(..., 'done')`
- แถว `type: 'running'` ถูกกรองออก**ก่อน**ถึง Logger ทุกทาง (`dayToProgram` + `resolveDayExercises`)
  → วันวิ่งล้วนไม่มี workout ให้เริ่ม → `finishWorkout` ไม่เคยทำงาน → ค้าง `not_started` ตลอดกาล
- `/runs` เป็น log แยกที่ไม่รู้จักโปรแกรม — ปุ่ม "Go Run"/"LOG →" ยิง `navigate('/runs')` เปล่า ๆ ไม่ส่ง context
- `RunEntry` ไม่มี field ผูก program/week/day และ `addRun` ไม่แตะ `useProgramStore` เลย

**ผลข้างเคียงที่หนักกว่าอาการที่เห็น (แก้ไปด้วยในรอบนี้):** `isWeekDone` ต้องการทุกวัน `done`
→ สัปดาห์ที่มีวันวิ่ง **done ไม่ได้ตลอดกาล** → `pickActiveWeek` ตรึงการ์ดไว้สัปดาห์นั้น (ต่อจากรอบ 40 ตรง ๆ),
`remainingDays` ค้าง ≥1, โปรแกรมไม่มีวันขึ้น `COMPLETED`

### ทำอะไร
- **`types.ts`** — `RunEntry.dayRef?: string` = composite `programId/weekId/dayId` (convention เดียวกับ
  `Session.programId` ที่ `dayToProgram` ปั๊ม) · optional → backward compatible กับ run เก่าทั้งหมด
- **`programStatus.ts`** — `dayRef(programId, weekId, dayId)` สร้าง composite + `resolveDayRef(ref, programs)`
  คืน `{program, week, weekNum, day}` หรือ `null` ถ้า malformed/id หายไปแล้ว (กัน dayRef ค้างหลัง
  `resetProgram`/`updateCustomProgram` prune ids) — pure, รับ programs เป็น argument ตามแบบไฟล์นี้
- **`useProgramStore`** — action ใหม่ `setRunDayStatus(dayRef, logged)` เก็บ invariant ไว้ใน store ที่เดียว:
  วันวิ่งล้วน → `'done'` / `'not_started'` · mixed day → ยกจาก `not_started` เป็น `in_progress` เท่านั้น
  ห้ามทับ `'done'` ของเวท · เช็ค "วิ่งล้วน" ด้วย `resolveDayExercises` (ไม่ใช่ `day.exercises` ดิบ) →
  ถ้าผู้ใช้ Edit เพิ่ม accessory เข้าวันวิ่ง สิทธิ์ `'done'` กลับไปเป็นของ Logger อัตโนมัติ
- **`useAppStore`** — `addRun` → ถ้ามี `dayRef` เรียก `setRunDayStatus(ref, true)` · `removeRun` → อ่าน dayRef
  ก่อนลบ แล้วถอยสถานะ**เฉพาะเมื่อไม่มี run อื่นของวันนั้นเหลือ** (วิ่ง 2 รอบในวันเดียวเป็นเรื่องปกติ)
- **`WeekDays`** — `onOpenRun` ส่ง `/runs?day=<encoded ref>` · แถว RUNNING โชว์ `✓ LOGGED 5.2 km · 28 min`
  เมื่อมี run ผูกอยู่ (ทำให้เห็นว่าทำไมวันนั้นเขียว) · footer วันวิ่งล้วนเพิ่มปุ่ม ghost `✓ Mark done`/`Undo`
- **`DashboardPage`** — `runHref` ตัวเดียวใช้ทั้งการ์ดวันวิ่งล้วนและแถววิ่งบนวันเวท (ปุ่ม Running บนแถบ
  shortcut **ไม่**ส่ง dayRef — เป็นการวิ่งอิสระ)
- **`RunsPage`** — `useSearchParams` อ่าน `?day=` → แถบ `LOGGING FOR W3 · Wed — <focus>` + `TARGET 5 km · 30 min`
  + ปุ่ม ✕ ยกเลิกการผูก (บันทึกเป็น free run) · prefill ระยะ/เวลาจากที่โปรแกรมสั่ง (ปิดช่องว่างอีกข้อของรอบ 23)
  · บันทึกแล้ว `navigate(-1)` กลับไปเห็นการ์ดวันเขียวทันที
- **sync** — `syncQueue` run-upsert เพิ่ม `day_ref` · `useAuthStore` map `day_ref → dayRef` ·
  `SUPABASE_SETUP.md` เพิ่ม `day_ref text` ใน DDL + snippet `alter table` สำหรับ project ที่สร้างตารางไปแล้ว

### ผลกระทบ (จัดการแล้ว)
สถานะยังอยู่ใน `progress` blob ที่เดียว → `isWeekDone`/`weekStatus`/`remainingDays`/`pickActiveWeek`/
`countDoneWeeks` ได้ของฟรีทั้งหมด ไม่ต้องแก้ (นี่คือเหตุผลที่ **ไม่**เลือกทาง "derive จากวันที่ปฏิทิน"
ซึ่งจะต้องยัด `runs` เข้าไปในทุกฟังก์ชันของ `programStatus.ts`) · ไม่มี import cycle ใหม่
(`useProgramStore` → `programStatus`/`dayLayout`/`twelveWeekProgram` ล้วน pure ไม่ย้อนกลับมาที่ store) ·
วันที่ในฟอร์ม `/runs` ไม่มีผลกับ done — `dayRef` เป็นตัวตัดสิน สอดคล้องกับ `progress` ทั้งระบบที่ไม่เคยผูกวันที่ ·
run ที่ ref หายแล้ว → `resolveDayRef` คืน null → บันทึกเป็น free run เงียบ ๆ ไม่ crash

### verify
`tsc -b` + ESLint + `vite build` ผ่าน (125 modules) · **ยังไม่ได้ click-through e2e** (แอป gate ด้วย Supabase auth)
แต่รอบนี้เทสตรรกะจริงด้วย harness ชั่วคราว (`vite build --ssr` + stub localStorage → รัน store จริงใน node),
ผ่าน 12/12: run→done · ลบ run รองยัง done · ลบตัวสุดท้าย→not_started · mixed day→in_progress ·
mixed day done แล้ว run ไม่ทับ/ไม่ถอย · stale dayRef ไม่ crash · free run ไม่แตะวัน ·
วันวิ่งที่ Edit เพิ่ม accessory→in_progress ไม่ใช่ done · `isWeekDone` true + `remainingDays` 0 (คือบั๊กพ่วง)
→ ควร click-through: กด Go Run จากการ์ดวัน → เห็นแถบ LOGGING FOR + prefill → Add Run → เด้งกลับ เห็นการ์ดเขียว ·
`/runs` ที่เข้าตรง ๆ (ไม่มี `?day=`) ต้องเหมือนเดิมทุกอย่าง

### ไม่ทำรอบนี้
ไม่ derive done จากวันที่ปฏิทิน (run ที่บันทึกก่อนรอบนี้จึงไม่ขึ้น done เอง — ใช้ปุ่ม `✓ Mark done` แตะย้อนหลัง) ·
mixed day ยังนับ done จากเวทเสร็จอย่างเดียว ไม่บังคับให้ต้องบันทึกวิ่ง (ผู้ใช้เลือกเอง) ·
`HistoryPage` RunCard ยังไม่บอกว่า run นั้นผูกกับวันไหนของโปรแกรม · ไม่มี unit test ถาวร (harness ลบทิ้งแล้ว)

---

## 2026-09-01 — รอบ 40 (✅ SHIPPED, deploy main): Home/ACTIVE PROGRAM ยึดสัปดาห์ปฏิทิน + บรรทัดวันค้าง + ยุบสูตร "สัปดาห์จบ" เหลือตัวเดียว

commit `3399a0c` (fix) — ก้อนเดียว เพราะสูตรสัปดาห์กับการรวม `countDoneWeeks` แยกกันไม่ได้
(`pickActiveWeek` เรียก `isWeekDone` ตัวเดียวกับที่ไปแทน `getWeekStatus`)

ผู้ใช้ทักว่า *"active program ไม่ตรงกับ week ปัจจุบัน เพราะมีวันที่ค้างอยู่จาก week ก่อนหน้า"*
— **นี่คือกฎที่รอบ 38 ตั้งใจใส่ไว้ ทำงานถูกต้องตามสเปกทุกประการ** `DashboardPage` เดิมเลือก
"สัปดาห์แรกที่ยังไม่ `done`" → วันค้าง**วันเดียว**ใน W1 ตรึงการ์ดไว้ที่ W1 ถาวร และ
TODAY'S SESSION ก็หยิบวันของ W1 มาสั่งซ้อมทั้งที่ปฏิทินไป W2 แล้ว · `startDate` ถูกใช้แค่ทำป้าย
"ช้ากว่าแผน N สัปดาห์" ไม่มีผลกับสัปดาห์ที่แสดงเลย

### 🔴 ทำไมกลับไปยึดปฏิทินดื้อ ๆ ไม่ได้ (อ่านก่อนคิดจะย้อน)

รอบ 38 แก้บั๊กตรงข้ามมาแล้ว: โปรแกรมที่ตั้งไว้ 5 สัปดาห์แต่ไม่เคยเล่นเลย ปฏิทินเด้งไป **W6**
ข้าม accumulation block ทิ้ง แล้วสั่งเบนช์ **105kg @8.5** ให้คนที่ยังไม่เคยซ้อม
→ ต้องได้ทั้งสองเคสพร้อมกัน ไม่ใช่สลับข้างบั๊ก

### สูตรที่ใช้ (`pickActiveWeek` ใน `lib/programStatus.ts`)

```
week = clamp( max(firstUnfinished, min(scheduled, ceiling)), 1, totalWeeks )

ceiling = trained > 0 ? trained + (สัปดาห์นั้น done ? 1 : 0)   ← ซ้อมสัปดาห์ไหนในสัปดาห์ปฏิทินนี้
                      : lastTouched + 1                        ← ไม่ได้ซ้อม = กฎรอบ 38
```

- `min(scheduled, ceiling)` = **กฎรอบ 38** ห้ามกระโดดข้ามบล็อกที่ยังไม่เคยแตะ
- `max(firstUnfinished, …)` = ห้ามย้อนไปโชว์สัปดาห์ที่ทำจบแล้ว

**ทำไมต้องมี `trained` (อย่าตัดทิ้งเพราะคิดว่าซับซ้อนเกิน)** — ร่างแรกใช้แค่
`min(scheduled, lastTouched + 1)` แล้วพัง: progress ของ "W1 ค้าง ปฏิทิน W2" กับ
"W2 ค้าง ปฏิทิน W8" **หน้าตาเหมือนกันเป๊ะ** ต่างกันแค่ `scheduled` → คนที่กำลังไล่ซ้อม W2 อยู่จริง
จะโดนดันไป W3 และโดนดันหนีทุกสัปดาห์ · แยกด้วย progress อย่างเดียวไม่ได้ **ต้องใช้สัญญาณเวลา**
ซึ่งมีอยู่แล้วไม่ต้องเก็บอะไรเพิ่ม: `Session.programId` = `programId/weekId/dayId` + `Session.date`
และ `'done'` ถูกเขียนที่เดียวตอน finish (`useAppStore.ts`) → **ทุกวันที่ done มี session เสมอ**

⚠️ นับสัปดาห์ปฏิทินแบบ **จันทร์–เสาร์** ไม่ใช่อาทิตย์–เสาร์ เพราะ `StructuredDay.dayOfWeek`
ไม่มี `'Sun'` → วันอาทิตย์เป็นของสัปดาห์ที่เพิ่งจบ กันการ์ดกระโดดเช้าวันอาทิตย์

### ทำอะไร

- **`lib/programStatus.ts`** — `isWeekDone` / `weekStatus` / `remainingDays` /
  `scheduledWeekNum` / `trainedWeekNumSince` / `pickActiveWeek` + type `ActiveWeek`
  · `countDoneWeeks` refactor ให้เรียก `isWeekDone` · **`ActiveWeek` ประกาศในไฟล์นี้เอง**
  (precedent `ProgramStatus`) ไม่แตะ `packages/shared` เพราะไม่มีอะไรถูก persist
- **ยุบสูตร "สัปดาห์จบแล้ว" จาก 3 ตัวเหลือ 1** — เดิมขัดกันเอง 3 หน้า:
  | ที่ | สูตรเดิม | ปัญหา |
  |---|---|---|
  | `useProgramStore.getWeekStatus` | `doneCount === dayCount` | **id-blind** — day id ตกค้าง (แก้โปรแกรม/import ทับ/hydrate cloud เก่า) นับผิดได้ทั้งสองทาง · สัปดาห์ว่างคืน `'done'` (`0===0`) |
  | `programStatus.countDoneWeeks` | `w.days.every(d => days[d.id] === 'done')` | ✅ ถูก — ใช้เป็นมาตรฐาน |
  | `ProgramOverviewPage.ProgressSummary` | `every(s => 'done')` ไม่เช็ค `days.length` | สัปดาห์ 4 วันที่ log ไว้วันเดียวแล้วจบ = นับจบทั้งสัปดาห์ |
- **ลบ `getWeekStatus` ออกจากสโตร์ทั้งตัว** ไม่ใช่แก้ signature — พารามิเตอร์ `dayCount` คือต้นเหตุ
  ที่ทำให้ id-blind · callers 3 ที่มี `week` object อยู่แล้วทุกที่ · ผลพลอยได้: ทิ้ง
  `eslint-disable react-hooks/exhaustive-deps` ใน `DashboardPage` ได้ (ที่ต้องใส่เพราะ
  `getWeekStatus` แอบอ่าน `get()` ข้างใน) → `progress` เป็น dep ตรง ๆ แล้ว
- **บรรทัดวันค้างบนการ์ด** — `↩ W1 ยังค้าง 1 วัน →` สีเหลือง `#f59e0b` ใต้ progress bar
  ชี้ไป**สัปดาห์เก่าสุด** ที่ยังค้าง · ค้างหลายสัปดาห์เติม `· อีก N สัปดาห์` (ไล่รายสัปดาห์จะล้นที่ 390px)
  ⚠️ **ต้องผ่าการ์ดเป็น 2 tap target** — เดิมทั้งใบเป็น `<button>` ซ้อนปุ่มไม่ได้ (nested button ผิด HTML)
  → ย้าย `className="card card-tight"` ออกไป `<div>` ข้างนอก ให้ปุ่มค้างเป็น sibling
  (pattern เดียวกับการ์ด TODAY'S SESSION รอบ 38 commit `e0409b6`)
  · `all: 'unset'` ห้ามอยู่ elem เดียวกับ `className` (ล้าง `font-family` ของ class) → `t-mono` ไปไว้ที่ `<span>`
- **`lib/utils.ts` += `dateFromYMD()`** — `new Date('YYYY-MM-DD')` เป็น **UTC = 07:00 เวลาไทย**
  แต่เทียบกับ `new Date()` ที่เป็น local → เลขสัปดาห์เปลี่ยนตอนเจ็ดโมงเช้าแทนเที่ยงคืน
  ขัดกับกฎที่เขียนไว้ชัด ๆ ใน `utils.ts:48-50` เอง · แก้ทั้ง `DashboardPage`, `ProgramOverviewPage`,
  `WeekDetailPage` (ช่วงวันที่รายสัปดาห์เพี้ยนด้วยเหตุเดียวกัน — ยังถูกใน UTC+7 แต่พังใน timezone ติดลบ)
- **TODAY'S SESSION แก้บรรทัดเดียว** — `const { program, week: currentWeek } = activeProgramInfo`
  ให้ shape ที่คืนและผู้ใช้ทุกตัวเหมือนเดิมเป๊ะ แล้วมันได้สัปดาห์ใหม่ตามมาเอง

### ผลกระทบ (จัดการแล้ว)

- **% ของบางโปรแกรมจะลดลง และป้ายบางสัปดาห์อาจกลับเป็น "Not started"** = ค่าที่ถูกต้อง
  ไม่ใช่ regress (precedent เดียวกับรอบ 37 ที่แก้ `countDoneWeeks`) · ตอนนี้ Home / Programs /
  Program Overview รายงานเลขเดียวกันแล้ว เดิมขัดกันเอง 3 ทาง
- **สัปดาห์ว่าง (`days.length === 0`)** — `getWeekStatus` เดิมคืน `'done'` (`0===0`) แต่
  `isWeekDone` คืน false → ใส่ guard `days.length > 0` ใน loop หา `firstUnfinished`
  ไม่งั้นโปรแกรมที่มีสัปดาห์ว่างจะตรึงการ์ดไว้ตลอดกาล
- **เคส dormant ที่ยอมรับแล้ว** — ปฏิทิน W8 · W2 ค้าง · ไม่ได้ซ้อมมาหลายสัปดาห์ → โชว์ W3 + ป้ายค้าง W2
  พอกลับมาซ้อม W2 การ์ดจะตามกลับไปเอง (semantic เดียวกับเคส "W1 ค้าง ปฏิทิน W2" แค่ drift ใหญ่กว่า)
- **`weeksBehind` เก็บไว้เหมือนเดิม ความหมายดีขึ้น** — เคสปกติเป็น 0 (บรรทัดค้างสื่อสารแทน)
  จะเป็นบวกเฉพาะตอน ceiling รั้งไว้จริง = ช้าจริง
- **`in_progress` ที่ค้างไม่มีวันที่** — logger ที่เริ่มแล้วทิ้ง (`LoggerPage` เขียน `in_progress`
  และไม่มีใครล้าง) จะไม่ถูกนับเป็น `trained` เพราะไม่มี session → ไม่ยึดสัปดาห์ให้

### verify

`pnpm build` ผ่าน (125 modules) · ESLint exit 0

**ทดสอบ `pickActiveWeek` ตรงที่ฟังก์ชันด้วยข้อมูลสังเคราะห์ — ผ่าน 7/7**
(bundle ด้วย vite ssr ลง scratchpad แล้วรัน node · fixed `now` = พฤ. 2026-09-03 กัน flaky · ลบ harness ทิ้งแล้ว)

| เคส | ผล |
|---|---|
| ไม่เคยเล่น ปฏิทิน W6 | W1 · behind=5 ✅ กฎรอบ 38 ไม่พัง |
| W1 ค้าง 1 วัน ปฏิทิน W2 | W2 · `W1:1` ✅ เคสที่ผู้ใช้เจอ |
| W1 จบครบ ปฏิทินยัง W1 | W2 ✅ ไม่โชว์สัปดาห์ที่จบแล้ว |
| จบ W1+W3 ค้าง W2 ปฏิทิน W4 | W4 · `W2:4` |
| **กำลังซ้อม W2 สัปดาห์นี้ ปฏิทิน W8** | **W2** ✅ ไม่โดนลากหนี |
| dormant W2 ค้าง ปฏิทิน W8 | W3 · `W2:2` |
| ซ้อมเร็วกว่าแผน จบ W1-W3 ปฏิทิน W2 | W4 · behind=-2 |

> ⚠️ **ยังไม่ได้ click-through e2e / ไม่เคยเห็นการ์ดเรนเดอร์จริง** — ผู้ใช้เลือก ship ก่อน
> (Playwright ไม่อยู่ใน lockfile · ตั้ง `chrome-devtools-mcp` ไว้ใน `.mcp.json` แล้วแต่ต้องรีสตาร์ต
> Claude Code ถึงจะใช้ได้ — **ไฟล์นี้ยังไม่ commit โดยตั้งใจ**)
>
> **ต้องเช็คบน production:** ① หน้าตาการ์ดหลังผ่า 2 tap target (เส้นสี phase ซ้ายมือลากครบใบไหม ·
> padding เพี้ยนไหม) ② กดเนื้อการ์ด → Week ปัจจุบัน · กดบรรทัดเหลือง → Week ที่ค้าง (คนละที่)
> ③ TODAY'S SESSION เป็นท่าของสัปดาห์ใหม่ + START เปิด workout id ถูกสัปดาห์
> ④ เลข % ตรงกันทั้ง 3 หน้า ⑤ ขอบ 07:00 (ตั้ง `startDate` = 7 วันก่อนพอดี เลขต้องไม่เปลี่ยนตอน 06:59→07:01)

### ไม่ทำรอบนี้

- **ไม่เพิ่มสถานะ `skipped`** — ยังไม่มีทางบอกว่า "วันนี้ข้ามไปเลย" วันค้างจึงค้างตลอดจนกว่าจะเล่นจบ
  บรรทัดวันค้างเป็นแค่ทางเข้า ไม่ได้ปิดจ๊อบให้
- **ไม่ทำ fallback "วันนี้ไม่มีในสัปดาห์นี้ → เอาวันค้างมาโชว์แทน"** ใน TODAY'S SESSION —
  ทางเข้าวันค้างมีทางเดียวคือบรรทัดบนการ์ด (คงเจตนารอบ 38)
- **ไม่แก้ `weekNumber` vs ตำแหน่ง array ที่ไม่ตรงกัน** — Excel import ตั้ง
  `totalWeeks = sortedWeekNums.length` ทำให้โปรแกรมที่ week ไม่ต่อเนื่อง (1,2,4) มี `weekNumber`
  ต่างจากตำแหน่ง · โค้ดเดิมยึดตำแหน่งทั้งหมด รอบนี้ยึดตำแหน่งตามเพื่อให้การ์ดสอดคล้องกันเอง
  (ของเดิมค้างอยู่แล้วใน `docs/code-review-2026-07-13.md`)
- **ไม่แตะ backlog 🔴 sync/data-loss** จาก `docs/code-review-2026-07-13.md` ที่ยังค้างครบ ~35 ข้อ
  ไม่ติ๊กสักข้อ — **ยังเป็นความเสี่ยงอันดับ 1 ของ repo**

---

## 2026-08-20 — รอบ 39 (✅ SHIPPED, deploy main): ประวัติ 1RM มีวันที่ + กราฟ progression + RPE ต่อเซ็ต

commit `5c78b62` (feat: 1RM history + chart) · `3909684` (feat: Logger RPE — แยกไว้ revert ง่าย) ·
`836c0ec` (docs) — แยก 3 ก้อนเพราะ Logger เป็นจอที่ใช้บ่อยสุด ถ้า layout พังจะถอยได้โดยไม่เสียกราฟ

ผู้ใช้ถามว่า Personal 1RM เก็บยังไง มี record วันที่ไหม เอาไปทำ line chart ได้ไหม —
**ตรวจแล้วไม่มีวันที่และไม่มีประวัติเลย** (`setPersonalOneRMs` เขียนทับทันที · `program_state.updated_at`
เป็นเวลา sync ของทั้ง blob) → ทำกราฟไม่ได้เพราะไม่มีแกน X. รอบนี้เพิ่มมิติเวลาแล้ววาดกราฟ 2 เส้น

> ✅ **เจ้าของรัน SQL section 2k แล้ว 2026-08-20** (ก่อนหน้านั้น e2e เจอ 404 จริง 4 ครั้งตอน `loadUserData`
> — ถ้า ship ก่อนรัน SQL คิวจะโตไม่หยุดเพราะ `flushQueue` ไม่มี retry limit)

### ทำอะไร

**ชั้นข้อมูล**
- `types.ts` — `WorkoutSet.rpe?: number` (RPE ที่ยกได้จริง คนละตัวกับ `targetRpe` ที่เป็นค่าสั่ง) ·
  `OneRMLift` / `OneRMSource` / `OneRMEntry { id, date, lift, weightKg, source?, note? }`
  — **1 แถว/ท่า/ครั้ง** ไม่ใช่ 1 แถวเก็บครบ 3 (เส้น e1RM เป็น per-lift อยู่แล้ว → shape เดียวกัน ลบแยกท่าได้)
- `lib/oneRM.ts` (ใหม่, pure) — `setE1RM` / `buildLiftSeries` / `latestOneRMs` / `latestEntryFor` ·
  `rpeTable.getRpePct` เปลี่ยนเป็น `export` เพื่อ **invert ตาราง RPE ของแอปเอง** (ไม่ duplicate)
- `lib/utils.ts` — `todayYMD()` / `isoFromYMD()` (local calendar + local noon)
- `syncQueue.ts` — op `one-rm-upsert` / `one-rm-delete` + `syncOneRM` / `syncOneRMDelete`
  (**แทรกก่อน `else` ปิดท้าย** ที่เป็น `program-delete` แบบ implicit)
- `useAppStore.ts` — `oneRMHistory` + `addOneRMEntry(ies)` / `removeOneRMEntry` / `setOneRMHistory` ·
  helper ภายใน `appendOneRMs` (append+sync **ไม่ promote**) แยกจาก `addOneRMEntries` (append+promote)
- `useAuthStore.ts` — fetch `one_rm_records` เป็น promise ที่ 8 + reconcile ด้วย `useAppStore.setState`
  (ไม่ใช่ action → ไม่เรียก `syncSettings()` → ไม่ write-back loop)
- `SUPABASE_SETUP.md` section **2k** — ตาราง `one_rm_records` + RLS (`with check` ด้วย) + coach-read + index

**UI**
- `components/charts/` (ใหม่) — `MiniBars.tsx` (ดึง WEIGHT TREND ที่ซ้ำใน `ProfilePage` + `AthleteDetailPage`
  ออกมาที่เดียว) · `oneRMScale.ts` (สีท่า + scale เวลาเชิงเส้น) · `OneRMChart.tsx` · `OneRMSparkline.tsx`
- **หน้าแยก `/one-rm`** (`features/profile/OneRMPage.tsx`, route ใหม่ใน `router.tsx`) — กราฟ +
  pill `ALL/SQUAT/BENCH/DEAD` + legend 3 ท่า + ปุ่ม `Log a 1RM test` + ประวัติเต็มลบได้
  (`window.confirm` ตาม `RunsPage`) + ชีต `Edit current →` (ค่า 1RM ปัจจุบันที่โปรแกรมใช้คำนวณ)
  - **ตอนแรกทำเป็น section ในหน้า Profile แต่ผู้ใช้บอกว่ารก** → ย้ายออกมาทั้งก้อน
    Profile เหลือ **การ์ดปุ่มแถวเดียว** (`Personal 1RM · 200/120/220 kg · TOTAL 540 · PROGRESSION →`)
    ตาม pattern ปุ่มเมนูเดิม · หน้า Profile สั้นลงเหลือ scrollHeight 1492px
  - โครงหน้าลอก `RunsPage` (back button + form/list + delete) ซึ่งเป็น precedent เดียวในแอป
- `LogOneRMSheet.tsx` (ใหม่) — เลือกท่า + `DateField` (default วันนี้, `max` กันอนาคต) + น้ำหนัก + delta
- Dashboard — การ์ด sparkline ระหว่างการ์ดสถิติกับการ์ดโปรแกรมพัก กดแล้วไป `/one-rm` (`VIEW →` ไม่ใช่ตัวเลข
  เพราะเหนือขึ้นไป 200px มี "SBD TOTAL (WEEK)" ที่คนละความหมาย)
- Logger — คอลัมน์ RPE: grid `36px 1fr 1fr 60px` → `30px 1fr 1fr 56px 56px` ·
  `FinishReview` โชว์ `@8.5` ท้ายบรรทัดเซ็ต

### การตัดสินใจที่สำคัญ (อย่าย้อน)

- **Brzycki ไม่ใช่ Epley** — ที่ 1 rep Brzycki คืน `w` เป๊ะ (162.5→162.5) ส่วน Epley คืน `w×1.0333`
  (162.5→167.9) = bias +3.3% ทุกซิงเกิล บนกราฟที่มีไว้ดูเทรนด์ = ตัดทิ้ง · clamp `r` ที่ 10 ทั้งสองทาง
- **ไม่ prefill `rpe` จาก `targetRpe` ใช้ `placeholder` แทน** — ค่าที่ prefill แยกไม่ออกจากค่าที่รู้สึกจริง
  = แอปผลิตข้อมูล "actual" เอง แล้วไปป้อน `calcWeight` ต่อ · `targetRpe` ยังเป็น per-exercise ไม่ใช่ per-set ·
  `addSet` / `startWorkout` ก็ห้าม copy `rpe`
- **backdate ไม่ promote / ลบไม่ rewind** — ย้อนวันที่ใส่ของเก่าต้องไม่ทับน้ำหนักที่โปรแกรมกำลังใช้
  และการลบจุดบนกราฟต้องไม่เปลี่ยนน้ำหนักที่สั่งทั้งโปรแกรมเงียบ ๆ
- **`ALL` โชว์เส้น manual อย่างเดียว** — 3 ท่า × 2 เส้น = 6 polyline บน plot 284px อ่านไม่ออก
- **ไม่ seed แถวย้อนหลังให้ค่าที่มีอยู่แล้ว** — เคยเขียนไว้แล้วถอดออก: เราไม่รู้ว่า 1RM เดิมวัดวันไหน
  การประทับ "วันนี้" คือการกุวันที่ (หลักการเดียวกับข้อ prefill RPE) · ผู้ใช้เก่าจะเห็นค่าปัจจุบันใน legend
  แต่กราฟยังว่างจนกว่าจะกด Log a 1RM test

### ผลกระทบ (จัดการแล้ว)

- **ช่อง RPE ว่างต้องไม่ดูเหมือนมีข้อมูล** — `.set-row.complete .input-num` ทาสี lime ตอนติ๊กเซ็ต →
  เพิ่ม `.set-row.complete .input-rpe:placeholder-shown` override ให้คงสีกลาง (ยืนยันด้วย e2e:
  KG = `rgba(212,255,58,0.08)` แต่ RPE = `rgb(28,28,28)`)
- **แก้บั๊กเก่าไปด้วย** — `.set-row` เปลี่ยนเป็น `align-items: end` + `.set-num` สูง 56px:
  เดิม hint `prev` ทำให้ช่อง KG/REPS สูง 68px แต่ปุ่ม ✓ 56px จัดกึ่งกลาง → ปุ่มต่ำไป ~6px
- **2 session วันเดียวกัน → เส้นตั้งฉาก** — เจอตอน e2e (บัญชีทดสอบมี 3 session ลงวันที่ 23/06 เหมือนกัน)
  จุด e1RM 2 จุดอยู่ x เดียวกัน → `thinEstimated` ยุบเหลือ **max ต่อวัน** ก่อน แล้วค่อยยุบเป็นรายสัปดาห์
  เมื่อเกิน 120 จุด
- **guard ของ sparkline ต้องนับต่อท่า** — เดิมนับจุด manual รวมทุกท่า → คนที่ log squat 1 + bench 1
  วันเดียวกันเห็นการ์ดเปล่า · แก้เป็น `series.some(s => s.manual.length >= 2)` ทั้งใน `DashboardPage`
  และในตัว component เอง
- **ชื่อไฟล์ชนกันบน Windows** — `OneRMChart.tsx` กับ `oneRMChart.ts` ต่างกันแค่ case → TS1149/TS1261
  เปลี่ยนชื่อ primitives เป็น `oneRMScale.ts`
- `components/charts/*` **ห้าม import store** — รับ `LiftSeries[]` ทาง props อย่างเดียว เพื่อให้หน้าโค้ช
  เสียบใช้ได้ทันทีเมื่อ `coachApi` คืนข้อมูลมา (policy coach-read เตรียมไว้ใน 2k แล้ว)
- persist ไม่มี `version`/`migrate` — `oneRMHistory` เป็น **key ใหม่** จึงปลอดภัย (zustand shallow-merge
  blob ที่ persist ทับ initializer → blob เดิมที่ไม่มี key นี้ได้ `[]`) เหตุผลเดียวกับตอนเพิ่ม `programMeta` รอบ 37

### ⚠️ e1RM วนกลับหาตัวเองบางส่วน — จดไว้กันลืม

`w` ที่ log ถูก prebake จาก 1RM ที่กรอก (`twelveWeekProgram.ts:344-361` → `weightOverrides`)

- แถวสั่งด้วย **RPE ล้วน** + log `rpe === targetRpe` → `e1RM = w ÷ pct = oneRM` **เป๊ะ** → เส้นแบนโดยโครงสร้าง
  (ยืนยันด้วยเลข: 1RM 200 @RPE8×5 → สั่ง 155kg → e1RM 200.3)
- แถวสั่งด้วย **PCT** → **ไม่แบน** เพราะ `w = oneRM × pct` แต่หารด้วย `getRpePct(r, rpeจริง)`
  (80% ของ 200 = 160kg → log @8×5 ได้ 206.7 · @9.5×5 ได้ 188.2 = สัญญาณจริง)
- โปรแกรม 12 สัปดาห์ในตัวใส่ทั้ง `pct` และ `rpe` และ `structuredWeight` เลือก **pct ก่อน** → เส้นมีความหมาย ·
  Excel import ที่เว้นคอลัมน์ PCT จะได้เส้นแบน
- `OneRMPoint` เก็บ `basis` / `reps` / `rpe` ไว้แล้ว → ทำ filter "ซ่อนจุด echo ล้วน" ทีหลังได้โดยไม่แก้ schema

### verify

- `pnpm build` ผ่าน (124 modules) · `pnpm --filter web lint` ผ่าน
- **สูตร e1RM ตรวจแยกด้วย node** — Brzycki r=1 คืน `w` เป๊ะ · clamp r>10 · RPE table invert ถูก ·
  ยืนยันเคส circularity ทั้ง RPE-ล้วนและ PCT ตามตัวเลขข้างบน
- **e2e Playwright 390×844, login จริง (`athlete.a`), 0 console errors** (นอกจาก 404 ของตารางที่ยังไม่สร้าง):
  - DateField default = **วันนี้ตาม local** (`2026-08-20`) + `max` กันอนาคต ✅
  - กด Save ทั้งที่ไม่แก้อะไร → ปุ่ม disabled → ไม่เกิดแถวซ้ำ ✅
  - log 205 วันนี้ → promote เป็น `personalOneRMs.squat = 205` ✅
  - backdate 180 (01/05) → **squat ยังเป็น 205** ✅
  - ลบ entry → **squat ยังเป็น 205** (ไม่ rewind) ✅
  - Logger: placeholder = `7` (targetRpe), `step 0.5 / min 6 / max 10 / inputMode decimal`, ค่าเริ่มต้นว่าง ✅
  - ติ๊กเซ็ตโดยไม่กรอก RPE → ช่องคงสีกลาง ✅ · พิมพ์ `8.5` แล้วลบ → `rpe` **หายจาก object ไม่กลายเป็น 0** ✅
  - ความกว้าง KG ที่ 390px: cell 88px / content `102.5` = 86px → **ไม่ตัด** ✅
  - `FinishReview` โชว์ `@9` ✅
  - Dashboard: 1 จุด/ท่า → การ์ด**ซ่อน** ✅ · squat 3 จุด → การ์ดโผล่ + มีเส้น + กดไป `/profile` ✅
  - empty state / จุดเดียว / estimate-only (เส้นประอย่างเดียว) ครบ ✅ (ทดสอบผ่าน hook `window.__store` ชั่วคราวใน
    `main.tsx` — **ถอดออกแล้ว**)
  - light theme: เส้น + gridline + label อ่านออก ✅
- **cloud e2e หลังรัน SQL 2k — ผ่านครบ**:
  - write → `POST 201` ขึ้น `one_rm_records` ทันที คิวเหลือ 0 ✅
  - **sign out → sign in**: `clearMetrics` ล้าง `oneRMHistory` เกลี้ยง แล้วดึงกลับจาก cloud ครบ +
    `personalOneRMs.squat` = แถวล่าสุด (207.5) ตาม invariant ✅
  - **offline → online**: กด Save ตอน offline → op เข้าคิว 2 ตัว → `dispatchEvent('online')` →
    flush หมด → ยืนยันด้วยการอ่าน cloud ตรง ๆ ว่าค่า 213 ขึ้นจริง ✅
  - **RLS isolation**: login เป็น `athlete.b` แล้ว `select * from one_rm_records` ได้ **0 แถว** ✅
  - cleanup: ลบแถวทดสอบทั้ง 4 + restore `personal_one_rms` ของ athlete.a กลับเป็น 200/120/220 ·
    ยืนยัน athlete.b ไม่มีแถวหลงเหลือ (พิสูจน์ว่า entry `userId: null` ไม่ได้ไหลข้ามบัญชีในรอบนี้)
- ⚠️ **สังเกตจาก e2e offline**: `syncOneRM` เข้าคิวด้วย `userId: null` เพราะ
  `supabase.auth.getUser()` ตอน offline คืน `{user: null}` (พร้อม console error `Failed to fetch`)
  ไม่ได้ throw · นี่คือข้อ (b) ใน "sync data-loss 4 ตัว" ที่จดไว้แล้ว (`log.md` งานค้าง) —
  op ใหม่ของรอบนี้ไปอยู่บนพื้นผิวเดียวกัน **ไม่ได้ทำให้แย่ลง** แต่ก็ยังไม่ได้แก้
- **หลังย้ายเป็นหน้า `/one-rm` เทสต์ซ้ำ ผ่านหมด**: Profile ไม่เหลือกราฟ · การ์ดปุ่มกดเข้าหน้าใหม่ได้ ·
  log test จากหน้าใหม่ → กราฟ + ประวัติขึ้น · `Edit current →` เปิดชีต 3 ช่องได้ · back กลับ `/profile` ·
  การ์ด Dashboard เด้งไป `/one-rm` · light theme อ่านออก · 0 console errors
- ⚠️ **เจอ quirk ของ `.scr-header`**: มัน `justify-content: space-between` อยู่แล้วใน `index.css:121`
  การใส่ inline `display:flex` ทับไม่ได้ override ตัวนี้ → title ถูกดันไปชิดขวาห่างจากปุ่ม back
  **`RunsPage` ก็เป็นแบบเดียวกัน** (วัดได้ `h1` อยู่ที่ x=234 แทนที่จะเป็น 20) — หน้าใหม่ใส่
  `justifyContent: 'flex-start'` แก้แล้ว แต่ **ไม่ได้แตะ RunsPage** (นอก scope ที่ผู้ใช้สั่ง)
- ⚠️ **บทเรียนตอนทำ cleanup**: อย่าเปิด 2 บัญชีใน browser context เดียวกัน — Supabase session
  อยู่ใน localStorage ต่อ origin การ login athlete.b ทับ session ของ athlete.a ทั้ง context
  ทำให้ `delete().eq('user_id', ...)` ไปลงบัญชีผิด (รอบแรกรายงาน "0 rows left" ทั้งที่ยังเหลือ 4 แถว)
  → ต้องแยก `browser.newContext()` ต่อบัญชี

### ไม่ทำรอบนี้

- toggle `MANUAL / ALL` ในรายการประวัติ (ตอนนี้โชว์เฉพาะ manual — แถวที่ทุกอันเขียน "MANUAL" ไม่ให้ข้อมูลอะไร
  และ estimate ~120 แถวคือ noise; ถ้าจะทำให้แทรกเฉพาะ **estimated PR**)
- แก้ UTC-today อีก 3 จุด (`ImportProgramSheet:59`, `ProgramSetupSheet:54`, `RunsPage:13`) —
  `todayYMD()` มีแล้ว เหลือแค่เปลี่ยนที่เรียก
- ปิดช่อง `with check` ของ `body_metrics` / `runs` (policy `for all using(...)` ไม่คุม INSERT) — 🟡 แยกรอบ
- `coachApi.getAthleteOneRMs()` + กราฟในหน้าโค้ช — policy พร้อมแล้วใน 2k
- ยุบ 6-week volume bars ของ `AthleteDetailPage` เข้า `MiniBars` (normalization คนละสูตร + มี `isCurrent`)
- เปลี่ยน `DashboardPage.tsx:108-110` ให้ใช้ `SBD_IDS` แทน string literal
- edit-in-place ของ entry (ลบแล้วเพิ่มใหม่ เหมือน Runs)
- แก้ `.scr-header` ของ `RunsPage` ให้ title ชิดซ้าย (quirk เดียวกับที่แก้ในหน้า `/one-rm`)

---

## 2026-08-18 — รอบ 38 (✅ SHIPPED, deploy main): Home/TODAY'S SESSION — ยึดโปรแกรมที่เทรนจริง + สัปดาห์คิดจาก progress

commit `310618c` (fix)

ผู้ใช้ทักว่า *"Today session ต้องแสดงข้อมูลตามโปรแกรมล่าสุด"* พอไล่ state จริงเจอ **3 เรื่องแยกกัน**
และเรื่องที่ 3 คือบั๊กที่หนักที่สุดเท่าที่เจอมาในหน้า Dashboard

### 🔴 บั๊กหลัก — Dashboard ข้ามสัปดาห์ 1–5 ทิ้ง

`DashboardPage.tsx` เดิมคำนวณสัปดาห์ปัจจุบัน **จากปฏิทินล้วน ๆ** แล้ว loop
`for (w = calendarWeekNum; w <= totalWeeks; w++)` **สแกนไปข้างหน้าอย่างเดียว ไม่เคยถอยกลับ**

state จริงตอนเจอ: `Hybrid` startDate `13/07` → ผ่านมา 36 วัน → `calendarWeekNum = 6` ·
แต่ `progress` ของโปรแกรมนี้ = `{}` (**ยังไม่เคยเล่นจบวันไหนเลย**)

| | ก่อน | หลัง |
|---|---|---|
| Dashboard | **W6** ACCUMULATION | **W1** ACCUMULATION |
| หน้า Programs | "Not started" (`doneWeeks + 1`) | เท่ากัน = W1 |
| TODAY'S SESSION | 1×2 **@8.5 105kg** / 4×2 @8 100kg | 1×5 **@7 90kg** / 4×5 @6 85kg |

คือ 2 หน้าขัดกันเอง และแอป**สั่งให้เบนช์ 105kg @8.5 ทั้งที่ยังไม่ได้ทำ accumulation block เลย**

> 💡 ผู้ใช้เสนอว่า "เก็บวันที่เล่นจริงจาก History ไหม" — **สรุปว่าไม่ต้องเก็บอะไรเพิ่ม และ
> วันเริ่มจริงก็ไม่ใช่ตัวแก้ที่ถูก** เพราะต่อให้ใช้ `firstPlayedAt` ก็ยังข้ามสัปดาห์อยู่ดี (แค่ข้ามน้อยลง)
> ตัวแก้จริงคือ **เลิกคิดสัปดาห์จากวันที่ แล้วคิดจาก progress**

### ทำอะไร

- **`DashboardPage.tsx` — สัปดาห์ปัจจุบัน = สัปดาห์แรกที่ยังไม่จบ** (วนจาก `w = 1`)
  ไม่ชี้ไปสัปดาห์ที่ทำจบแล้วเด็ดขาด · ตรงกับสูตร `doneWeeks + 1` ที่หน้า Programs ใช้
  · วันที่เหลือหน้าที่แค่คำนวณ `weeksBehind = scheduledWeekNum - displayWeekNum` → ป้าย
  **⚠ ช้ากว่าแผน N สัปดาห์** (เหลือง) / **เร็วกว่าแผน N สัปดาห์** (เทา) / ตรงแผน = ไม่มีป้าย
- **`lib/programStatus.ts`** — `programActivity(programId, meta, history)` = `max(lastPlayedAt, activatedAt)`
  · `pickCurrentProgramId()` รับ `history` เพิ่มแล้วจัดอันดับด้วยตัวนี้แทน `activatedAt` เดี่ยว ๆ
  → **เทรนโปรแกรมไหน โปรแกรมนั้นขึ้นเป็นปัจจุบันทันที** (เดิมเทรนกี่ครั้งก็ไม่มีผล)
  ⚠️ **จงใจไม่นับ `updatedAt`** — แค่แก้โปรแกรมที่ไม่ได้เทรน ไม่ควรยึด Dashboard
- **การ์ด TODAY'S SESSION ใช้ `resolveDayExercises()`** — เดิมอ่าน `day.exercises` ดิบจากโปรแกรม
  (`resolveDayExercises` ถูก import ที่ `WeekDays.tsx` ที่เดียว) → ท่าที่ผู้ใช้เพิ่ม/ลบ/สลับลำดับ**ไม่โผล่**
  ⚠️ `runs` ยัง filter จาก `day.exercises` ดิบต่อไป เพราะ `resolveDayExercises` ตัด `type === 'running'` ทิ้ง
  (`DayCard` ก็แยกแบบนี้)
- **ปุ่ม START เริ่มเทรนจริง** — เดิมเขียน `START →` แต่ `navigate(weekHref)` เฉย ๆ ต้องกด Start ซ้ำอีกที
  · แยกการ์ดเป็น **2 tap target** (เนื้อการ์ด → หน้า Week · ปุ่ม → `/workout`) ต้องเปลี่ยนตัวครอบเป็น `div`
  เพราะ nested `<button>` ผิด HTML (precedent เดียวกับ commit `e0409b6`)
  · กัน workout ค้างแบบ `LibraryPage.tsx:79-87` — วันเดียวกัน = ไปต่อไม่ถาม · คนละอัน = `confirm()` ก่อนทับ
- **การ์ดโชว์ accessory + label** (นอกแผน แต่จำเป็นเมื่อดึงรายการจริงมาแสดง) — เดิมโชว์แค่ `type === 'main'`
  ท่าที่เพิ่มเองเลยไม่ขึ้น · และ top set กับ back-off กลายเป็น "Bench Press" เหมือนกัน 2 แถว แยกไม่ออก
  → โชว์ `ex.label` ต่อท้ายชื่อ + จำกัด `PREVIEW_ROWS = 5` + `+N more` เท่า `DayCard`
- **ดึงโค้ดซ้ำออกมาใช้ร่วม** — `DashboardPage` เคยก็อป expression เลือก 1RM มาจาก `WeekDays` แบบคำต่อคำ
  · `lib/rpeTable.ts` += `resolveCalcRMs(program, config, personalOneRMs)`
  · `lib/twelveWeekProgram.ts` += `buildDayProgram(programId, weekId, day, exercises, calcRMs)`
  (ย้าย body ของ `WeekDays.handleStart` มา) → 2 หน้าคำนวณน้ำหนัก/สร้าง workout จากที่เดียวกัน เถียงกันไม่ได้อีก

### ผลกระทบ (จัดการแล้ว)

- **กฎรอบ 37 ทั้ง 2 ข้อยังอยู่ครบ** — `max()` เลือกไว้แทน "เคยเทรนชนะเสมอ" เพราะแบบหลังจะพัง
  กฎ *"เริ่มโปรแกรมใหม่ต้อง active"* (พักตัวเก่าที่มี history แล้ว setup ตัวใหม่ที่ยังไม่มี history
  → การ์ด paused จะค้าง ตัวใหม่ไม่มีวันขึ้น) · ยังไม่กรอง `paused` ออกจาก candidates เหมือนเดิม
- **user เก่าไม่ขยับ** — ไม่มีทั้ง session และ `activatedAt` → fallback วน `Object.keys(configs)` แบบเดิม
- **`weeksBehind` ใช้ `config.startDate`** ที่ผู้ใช้กรอกเอง = ยังเป็นแผน ไม่ได้ไปเขียนทับด้วยวันเล่นจริง
  (ตั้งใจ — startDate เป็น "แผน" ของ periodization/peaking ไม่ควรถูกแก้เงียบ ๆ)
- **สัปดาห์ที่เลือกอาจต่างจาก `doneWeeks + 1`** เฉพาะเคสข้ามไปเล่นสัปดาห์หลังก่อน
  (เช่นจบ week 2 แต่ยังไม่จบ week 1 → รอบนี้ชี้ week 1 = สิ่งที่ควรทำจริง ส่วนหน้า Programs ชี้ week 3)
  เคสปกติเรียงตามลำดับ = เท่ากันเป๊ะ

### verify

`pnpm build` ผ่าน (118 modules) · ESLint exit 0 · **e2e Playwright 390px, 0 console errors** (บัญชีจริง)

**logic การเลือกโปรแกรม** — เทสต์ตรงที่ฟังก์ชันด้วยข้อมูลสังเคราะห์ (dev `import()` ไม่แตะข้อมูลจริง):

| เคส | ได้ |
|---|---|
| เทรน Hybrid วันนี้ vs PL Test setup 3 วันก่อน | **Hybrid** ← ช่องโหว่ที่ผู้ใช้ชี้ ปิดแล้ว |
| setup PL Test เดี๋ยวนี้ vs เทรน Hybrid 2 วันก่อน | PL Test ← กฎรอบ 37 ยังอยู่ |
| Hybrid พักอยู่ แต่ activity ใหม่สุด | Hybrid ← ไม่เด้งไปตัวอื่น ยังอยู่ |
| ไม่มี history + ไม่มี `activatedAt` | fallback เดิม |

**สัปดาห์ + ป้ายช้า/เร็ว** — inject progress แบบ local ล้วน (ยืนยันจาก network ว่ามีแต่ GET ไม่มี POST):

| จบไปถึง | สัปดาห์ | ป้าย |
|---|---|---|
| ยังไม่เล่น | W1 | ช้ากว่าแผน 5 สัปดาห์ |
| สัปดาห์ 1 | W2 | ช้ากว่าแผน 4 สัปดาห์ |
| สัปดาห์ 1–5 | W6 | **ไม่มีป้าย** (ตรงแผนพอดี) |
| สัปดาห์ 1–8 | W9 | เร็วกว่าแผน 3 สัปดาห์ |

**UI** — เทียบการ์ด Home กับหน้า Week วันเดียวกัน: ท่า/ลำดับ/น้ำหนักตรงกันเป๊ะ (105kg top set · 100kg back-off) ·
บันทึกสลับลำดับ + เพิ่ม accessory → การ์ด Home อัปเดตตามทันที · กด START → เข้า `/workout` id
`custom-…/week-6/day-2` ครบ 3 ส่วน (progress ยังทำงาน) · workout วันเดียวกันค้าง → ไปต่อไม่ถาม ·
Quick Session ค้าง → `confirm()` · Cancel แล้วของเดิมไม่หาย · กดเนื้อการ์ด → ไปหน้า Week ·
วันไม่มีวันซ้อม / โปรแกรมพัก → ไม่มีการ์ด · **regression รอบ 37 ผ่าน** (การ์ด PROGRAM PAUSED + ไม่เด้งไปตัวอื่น)

### ไม่ทำรอบนี้

- **ไม่แก้สูตรของหน้า Programs** (`doneWeeks + 1`, `ProgramsPage.tsx:253,361`) — เคสปกติเท่ากันอยู่แล้ว
  ต่างกันเฉพาะเคสข้ามสัปดาห์ ซึ่งอยู่ข้าง ๆ progress bar ที่ขับด้วย `doneWeeks` อยู่ ถ้าแก้จะดูขัดกันเอง
- **ไม่ทำการ์ด "REST DAY" / "NEXT SESSION"** — ผู้ใช้เลือกว่าวันที่ไม่มีวันซ้อมให้เงียบไปเลย
- **ไม่ auto-แก้ `config.startDate` จาก session แรก** — เขียนทับค่าที่ผู้ใช้ตั้งเองแบบเงียบ ๆ ไม่ควรทำ

### ⚠️ หนี้จาก e2e รอบ 37 (ตกลงกับผู้ใช้แล้วว่าปล่อยไว้)

- **`PL Test 6wk` config โดนทับ** ตอน e2e รอบ 37 (กด Start Program ทดสอบข้อ "setup ใหม่ → active")
  → `startDate` เป็น `2026-08-18` · 1RM `180/120/220` (บังเอิญตรงกับ config ของ `Hybrid` ที่ตั้งไว้เอง
  เพราะกรอกตาม placeholder) · **ค่าเดิมกู้ไม่ได้** แต่รอบนี้ทำให้ startDate แทบไม่มีผลแล้ว
  (เหลือแค่ช่วงวันที่ที่โชว์ + ตัวเลขในป้ายช้า/เร็ว) → ผู้ใช้เลือก "ปล่อยไว้"
- **`General Fitness 1W` ค้างสถานะ `paused`** จาก e2e รอบ 37 — ไม่กระทบอะไร (Hybrid เป็นตัวปัจจุบันอยู่แล้ว)
  ผลเดียวคือถ้าวันหลังถึงคิวมัน จะขึ้นการ์ด PROGRAM PAUSED ต้องกดทำต่อก่อน · กดปุ่ม ▶ 1 คลิกก็จบ

---

## 2026-08-18 — รอบ 37 (✅ SHIPPED, deploy main): MY PROGRAMS — ติดดาว + เรียงตามล่าสุด + สถานะ/พักโปรแกรม

commit `0e7f7b1` (feat)

เดิม **MY PROGRAMS ไม่มีการเรียงลำดับเลย** (`customPrograms.map()` ตรง ๆ) → `updateCustomProgram`
ใช้ `[...filter(id), program]` ทำให้**แก้โปรแกรมทีไรตกไปท้ายลิสต์** และ cloud hydrate ไม่มี `.order()`
→ **ลำดับหลัง login มั่ว ไม่คงที่** · ทั้งแอปยังไม่มีคอนเซปต์ "โปรแกรมที่ใช้อยู่" จริง —
Dashboard เดาจาก **key แรกใน `configs` ที่ยังไม่จบ** = ถ้า setup ไว้หลายอันมันสุ่มเลือก

รอบนี้ทำให้ **ติดดาวปักหมุดได้ · เรียงตามเล่น/แก้ล่าสุด · มีป้ายสถานะ · พักโปรแกรมได้**
(ซึ่งปิดบั๊ก "Dashboard สุ่มโปรแกรม" ไปในตัว)

### ⚠️ ต้องรัน SQL ก่อน deploy — **รันแล้ว 2026-08-18** ("Success. No rows returned")

```sql
alter table program_state
  add column if not exists program_meta jsonb not null default '{}'::jsonb;
```

ถ้าไม่รันก่อน → `program_state` upsert **400 ทั้งก้อน** (`syncQueue.ts` ระบุคอลัมน์แบบ explicit)
= progress/configs/customAccessories หยุด sync — **ยืนยันด้วยตาแล้วระหว่าง e2e**: ก่อนรัน SQL
console ขึ้น 400 ทุกครั้งและค่าดาว/พักหายทุก reload (เพราะ `setProgramState` เขียนทับด้วย `{}` จาก cloud)

### ทำอะไร

- **`packages/shared/src/types.ts`** — `ProgramMeta { favorite?, paused?, updatedAt?, activatedAt? }`
  + `ProgramMetaState` (map keyed by programId) · `ProgramStateSnapshot` += `programMeta?`
  ⚠️ **เก็บเป็น map แยก ไม่ใช่ field ใน `StructuredProgram`** — เพราะ built-in (`sbd-12w`) เป็น
  module constant ใน `twelveWeekProgram.ts` แก้ไม่ได้ → ถ้าเก็บในตัว program จะติดดาว/พัก built-in ไม่ได้เลย
- **`lib/programStatus.ts` (ใหม่)** — logic กลางใช้ร่วม 3 หน้า
  `getProgramStatus` (`completed` → `paused` → `active` → `not_setup`) · `sortPrograms` ·
  `pickCurrentProgramId` · `lastPlayedAt` · `PROGRAM_STATUS_STYLE`
  - **`countDoneWeeks` แก้การนับให้ถูก** — เดิมหน้า Programs ใช้ `Object.values(week).every(s => 'done')`
    ซึ่งนับสัปดาห์ 4 วันว่า "จบ" ทันทีที่วันแรกที่ log ไว้เสร็จ → **% พองเกินจริง** ตอนนี้ต้องครบทุกวัน
    (⚠️ ผลข้างเคียงที่ตั้งใจ: % ของบางโปรแกรมจะ**ลดลง** = ค่าที่ถูกต้อง ไม่ใช่ regress)
- **`store/useProgramStore.ts`** — state `programMeta` + `toggleFavorite` / `setProgramPaused` +
  helper `mergeMeta` · **ไม่ต้องเขียน `migrate`** เพราะเป็น top-level key ใหม่ในสโตร์ที่ไม่มี `partialize`
  → zustand merge ตื้นทับ initializer, user เดิม rehydrate ได้ `{}` เอง
  - `setConfig` stamp `activatedAt` + `paused: false` (**setup = เริ่มใช้ → active ทันที**)
  - `addCustomProgram`/`updateCustomProgram` stamp `updatedAt` · `addCustomProgram` **เพิ่ม `queueStateSync`**
    (เดิมไม่มี → `updatedAt` จะไม่ขึ้น cloud)
  - `removeCustomProgram`/`resetProgram` ลบ `programMeta[id]` ตาม cascade เดิม
  - `setProgramState` รับ `programMeta` → **sign-out ที่ `ProfilePage.tsx:32` เคลียร์ให้เอง ไม่ต้องแก้ไฟล์นั้น**
- **`lib/syncQueue.ts`** — `program_meta: op.payload.programMeta ?? {}`
- **`store/useAuthStore.ts`** — hydrate `programMeta: s.program_meta ?? {}` + เพิ่ม `.order('id')`
  ให้ query `custom_programs` (เดิมเป็น query เดียวในไฟล์ที่ไม่มี order)
- **`components/icons/index.tsx`** — `IconStar` (รับ `fill` → ทึบ=ติดดาว) + `IconPause`
  (ไม่ใช้ `lucide-react` ที่อยู่ใน `package.json` — ทั้ง repo ไม่เคย import และ stroke ไม่เข้าชุด custom)
- **`features/programs/ProgramsPage.tsx`** — sort + ดาว + ป้ายสถานะ + ปุ่มพัก **ทั้ง MY PROGRAMS และ
  STRUCTURED PROGRAMS** · local component `StatusPill`/`FavoriteButton`/`PauseButton` + const `CARD_BTN`
  · การ์ด built-in เปลี่ยนจาก `<button>` ครอบทั้งใบ → `div role="button"` (จะมีปุ่มซ้อนข้างใน)
  · **ปุ่มลบเพิ่ม `confirm()`** — ปิดงานค้าง 🟡
- **`features/dashboard/DashboardPage.tsx`** — memo `currentProgram` (เลือกตัว `activatedAt` ใหม่สุด
  **โดยรวมตัวที่ paused ด้วย**) + การ์ด **PROGRAM PAUSED** (ปุ่ม ทำต่อ / Programs) · `todayReminder` เงียบตอนพัก
- **`features/programs/ProgramOverviewPage.tsx`** — ป้ายสถานะในแถว pill + ปุ่มดาว/พักใน header

### ผลกระทบ (จัดการแล้ว)

- **กฎที่ผู้ใช้กำหนดเอง:** *"พักแล้วยังไม่ต้อง active โปรแกรมอื่น แต่ถ้าเริ่มโปรแกรมใหม่ต้อง active"*
  → `pickCurrentProgramId` **ไม่กรอง paused ออก** (ถ้ากรอง Dashboard จะเด้งไปโปรแกรมถัดไปทันที)
  แล้วให้ Dashboard เรนเดอร์การ์ด paused แทน · `setConfig` stamp `activatedAt` ใหม่สุด = ตัวใหม่ชนะเอง
- **user เดิมไม่มี `activatedAt`** → `pickCurrentProgramId` fallback ไปวน `Object.keys(configs)` แบบเดิมเป๊ะ
  = อัปเกรดแล้ว Dashboard ไม่ขยับ
- **weekly routine** ยังไม่ถูกเลือกเป็น current (ไม่มี config) — คงพฤติกรรมเดิมโดยตั้งใจ ไม่ใช่ regress
- **`programMeta` โดนทับตอน login ถ้า cloud ยังไม่มีค่า** — เป็นพฤติกรรมเดียวกับ progress/configs
  (cloud เป็น source of truth ตอน login) ไม่ใช่บั๊กใหม่ แต่หมายความว่า**ต้องรัน SQL ก่อน deploy จริง ๆ**

### verify

`pnpm build` ผ่าน (118 modules) · ESLint exit 0 · **e2e Playwright 390px, 0 console errors**
(บัญชีจริง 9 custom programs + built-in `12 Weeks SBD`)

- `POST program_state` **400 → 200** หลังรัน SQL · ติดดาว+พัก → **reload แล้วรอดครบ** (ดึงกลับจาก cloud)
- ติดดาว `Public PPL` (ตัวล่างสุด) → **เด้งขึ้นอันดับ 1 ทันที**
- ติดดาว **`12 Weeks SBD` (built-in)** ได้ → `programMeta['sbd-12w'].favorite = true` — **ข้อพิสูจน์ว่า map แยกจำเป็น**
- พัก `General Fitness 1W` → Dashboard โชว์ **PROGRAM PAUSED** และ **ไม่เด้งไป `Hybrid`/`PL Test 6wk`
  ที่เป็น ACTIVE อยู่** · แบนเนอร์ today reminder หาย
- Setup `PL Test 6wk` → Dashboard สลับเป็น **ACTIVE PROGRAM | PL Test 6wk** ทันที
- กด **ทำต่อ** → กลับ ACTIVE + re-stamp `activatedAt`
- Edit `Public PPL` → Save → **ท้ายสุด → อันดับ 2** (เดิมตกไปท้ายลิสต์)
- ปุ่มลบ → `confirm()` ขึ้น · กด Cancel → โปรแกรมอยู่ครบ 9 ตัว
- ลำดับสุดท้าย: `★ PL Squat` → `Public PPL` (เพิ่งแก้) → `PL Test 6wk` (เพิ่ง setup) → ที่เหลือเรียงชื่อคงที่

### ไม่ทำรอบนี้

- **ไม่แตก `ProgramCard` component** — การ์ด built-in/custom ยังเป็นสำเนากันอยู่ (ดึงแค่บล็อกคำนวณ
  เข้า `programStatus.ts`) · หน้าเดียวมีการ์ด 4 แบบ เสี่ยง regress เกินคุ้มในรอบนี้
- **ไม่มี flow "เลือกโปรแกรมหลัก" แบบ explicit** — ตัดสินใจร่วมกับผู้ใช้ว่าใช้สถานะที่**คำนวณอัตโนมัติ**
  + ปุ่มพัก ก็พอ ไม่ต้องเพิ่ม `activeProgramId`
- **ไม่แตะ `version`/`migrate` ของ persist** (งานค้าง 🟡 ยังเปิดอยู่) — รอบนี้เลี่ยงได้เพราะเป็น top-level key ใหม่
- `Hybrid_Powerlifting-Template.xlsx` ที่ค้าง untracked ใน repo root **ไม่ได้ commit** (ไม่เกี่ยวกับรอบนี้)

---

## 2026-08-10 — รอบ 35 (✅ SHIPPED, deploy main): Quick Session — เริ่มเทรนจากหน้า EXERCISES ได้ทันที

commit `fdab3bb` (feat)

เดิมจะเริ่มเทรนต้องผ่านโปรแกรมเสมอ (เลือกโปรแกรม → สัปดาห์ → วัน → START) หรือกด Quick Template
ที่หน้า Programs ซึ่งเป็นชุดตายตัว 3 แบบ. รอบนี้เพิ่มปุ่ม **QUICK** ที่หัวหน้า Library → กดแล้ว
**เริ่มเซสชันเปล่าทันที** แล้วค่อยหยิบท่าเติมระหว่างเทรน — เหมาะกับวันที่เข้ายิมแล้วค่อยคิดว่าจะทำอะไร

### ทำอะไร

- **`lib/data.ts`** — `QUICK_PROGRAM` template เปล่า (`exercises: []`)
  ⚠️ **id ต้องเป็น `'quick'` ห้ามมี `/`** — `LoggerPage.tsx:47` ทำ `programId.split('/')` แล้วถ้าได้ 3 ชิ้น
  จะไปเขียน `setDayStatus()` ของโปรแกรมจริง · `'quick'` แตกได้ 1 ชิ้น → ข้าม branch นั้นพอดี
- **`logger/EmptyWorkout.tsx` (ใหม่)** — สถานะที่ `LoggerPage` ไม่เคยมีจอรองรับ: workout รันอยู่แต่ยังไม่มีท่า
  header + ● RECORDING · ปุ่ม **Add Exercise** (เปิด `SwapSheet` ตัวเดิม) · ปุ่ม Browse Library · X = ทิ้งเลยไม่ต้อง confirm (ยังไม่มีอะไรให้เสีย)
- **`logger/LoggerPage.tsx`** — แยก guard เดิม `if (!workout || !cur) return null` เป็น 2 เคส:
  ไม่มี workout → `<Navigate to="/" replace/>` · มีแต่ยังว่าง → `<EmptyWorkout/>`
  (**ปิดบั๊กเก่าไปด้วย** — ข้อ "`/workout` เมื่อไม่มี workout = จอว่างตัน" ใน review รอบ 30)
- **`library/LibraryPage.tsx`** — ปุ่ม `IconBolt` **QUICK / RESUME** (ทุกคนเห็น ไม่ใช่แค่ coach)
  handler กัน 3 เคส: quick ค้างอยู่ → resume · โปรแกรมอื่นค้างอยู่ → `confirm()` ก่อนทับ · ไม่มีอะไร → เริ่มใหม่
  (ปิดข้อ "ปุ่ม START ทับ workout ค้าง ไม่มี confirm" ของ review รอบ 30 เฉพาะทางเข้านี้)
- **`logger/FinishReview.tsx`** — `disabled={setCount === 0}` + opacity 0.4 กัน session ว่างที่ลบไม่ได้ใน History

### ได้ฟรี ไม่ต้องเขียน

- **เพิ่มท่าจากหน้ารายละเอียด** — `ExerciseDetailPage.tsx:122` เช็ค `{workout ? ...}` อยู่แล้ว
  พอมี quick session ปุ่ม "Add to current workout" โผล่เอง → **ไม่ได้แตะไฟล์นี้เลย**
- **`addExerciseToWorkout` / ปุ่ม + Add ใน logger / `SwapSheet`** — มีครบอยู่แล้วตั้งแต่รอบก่อน
- **Dashboard / History** — quick session เข้า `history` ปกติ นับ volume/calories เอง ·
  `DashboardPage.tsx:117` วนจาก `configs` ไม่ใช่ `session.programId` → `'quick'` ไม่โผล่ผิดที่ในการ์ดโปรแกรม

### ผลกระทบ (จัดการแล้ว)

- **ไม่ต้องแตะ Supabase** — `sessions.program_id` เป็น `text` เฉย ๆ **ไม่มี FK constraint**
  (`SUPABASE_SETUP.md:18`) → `program_id = 'quick'` upsert ผ่าน ไม่ต้อง migration
- **progress โปรแกรมจริงไม่ขยับ** — ยืนยันด้วย e2e ว่า `split('/')` branch ไม่โดน trigger
- **`prevSets` ได้ผลพลอยได้** — `history.find(h => h.programId === workout.programId)` ทำให้ quick session
  ครั้งถัดไปเห็นน้ำหนักครั้งก่อนเป็น reference อัตโนมัติ

### verify

`pnpm build` ผ่าน (117 modules) · ESLint ผ่าน exit 0 ·
**e2e จริง Playwright 390px, 0 console errors ทุกหน้า** (inject auth ตามวิธีรอบ 26 — revert `main.tsx` แล้ว diff ว่าง):

1. กด QUICK → เข้า `/workout` เห็นหน้า "ยังไม่มีท่า" **ไม่ใช่จอขาว**
2. Add Exercise → Bench Press → เข้า logger ปกติ `0/1 SETS`
3. ไป `/library/squat` → ปุ่ม "Add to current workout" โผล่ → กด → 2 ท่า `programId: 'quick'`
4. กลับ Library กด **RESUME** → เซ็ตที่ติ๊กไว้อยู่ครบ ไม่รีเซ็ต · `startTime` เดิม
5. มีโปรแกรมจริงค้าง (`custom-999/week-1/day-1`) → กด QUICK → เด้ง confirm ·
   **Cancel = เวิร์กเอาต์เดิมอยู่ครบ ไม่ navigate** · Accept = ทับตามที่สั่ง
6. 0 เซ็ต → FINISH → ปุ่ม Confirm `disabled: true, opacity 0.4`
7. ติ๊ก 90kg×8 → Confirm → History ขึ้น "Quick Session" `volume 720, setCount 1` · Dashboard WEEKLY VOLUME 720
8. progress โปรแกรมจริงก่อน/หลังเหมือนเดิมเป๊ะ ไม่มีคีย์ `quick` โผล่ใน progress

ล้างข้อมูลทดสอบแล้ว (cancel workout + ลบ session ทดสอบออกจาก history)

### ไม่ทำรอบนี้

- **ไม่ได้ verify row จริงในตาราง `sessions` บน Supabase** — e2e ใช้ user ปลอมที่ inject เข้าไป
  ไม่มี session จริงให้ sync · ยืนยันได้แค่ระดับ schema ว่า `program_id text` ไม่มี FK
  → ถ้าจะปิดข้อนี้ต้อง login จริงแล้วเทรน quick 1 รอบ แล้วดูตารางใน Supabase dashboard
- **ไม่เซฟ quick session เป็น template** — ตัดสินใจแล้วว่าลง History อย่างเดียว
- ไม่มีปุ่ม QUICK ที่ Dashboard/BottomNav — เข้าทาง Library ทางเดียวก่อน

---

## 2026-08-10 — รอบ 36 (✅ SHIPPED, deploy main): ปิดงานค้าง — layout ไม่รีเซ็ตตอน Save โปรแกรม + ลบไฟล์ขยะที่หลุดเข้า build

commit `7fcaabe` (fix)

เก็บ **WIP ที่ค้างใน working tree ตั้งแต่ 8 ส.ค.** (เขียนไว้หลัง ship รอบ 34 แล้วไม่ได้ test/commit)
คือแก้ ⚠️ caveat ที่รอบ 34 จดไว้เอง: *"กด SAVE CHANGES ในหน้า Edit Program จะ reassign exercise id
ใหม่แบบ positional → layout ที่จัดไว้ของวันนั้นจะ reset"* พร้อมลบไฟล์ขยะ e2e ที่หลุดเข้า `dist/`

### ทำอะไร

- **`CreateProgramPage.tsx`** — `ExerciseDraft` เพิ่ม `originIdx` (index ของแถวในโปรแกรมที่กำลังแก้)
  ตอน save หา id เดิมจาก `editing.weeks[wi].days.find(d => d.id === ...).exercises[originIdx].id`
  → **หา id ใน week นั้น ๆ ไม่ใช่ week 1 เสมอ** เพราะ Excel import ใส่ id คนละตัวต่อสัปดาห์
  (`w1-Mon-e0` vs `w2-Mon-e0`) · fallback: `ex.id` (id ของ week 1) → mint ใหม่ `${dayId}-n${stamp}-${ei}` สำหรับแถวที่เพิ่งเพิ่ม
- **`lib/dayLayout.ts`** — `sameRow(a, b)` guard: ถ้า id ที่ layout เก็บไว้ไม่ได้ชี้ไปท่าเดิมแล้ว
  ให้ตกไปเรียงตามโปรแกรมท้ายลิสต์ แทนที่จะ**สลับเงียบ ๆ เป็นท่าผิด**
  ⚠️ เทียบ `exerciseId` + `name` + `label` — **`exerciseId` อย่างเดียวไม่พอ** เพราะ top set กับ back-off ใช้ร่วมกัน
- **`.gitignore`** — เพิ่ม `apps/web/public/__*.json` + ลบ `apps/web/public/__restore.json` (23 KB)
  ไฟล์ restore ที่ใช้ตอน e2e รอบ 34 วางไว้ใน `public/` → **ถูกก็อปเข้า `dist/` ทุกครั้งที่ build**
  ถ้า deploy ไปจะเปิดสาธารณะที่ `https://<domain>/__restore.json` โดยไม่ต้องล็อกอิน

### verify

`pnpm build` ผ่าน (117 modules) · ESLint ผ่าน exit 0 · `ls dist/` ยืนยันว่า `__restore.json` หายแล้ว ·
**e2e จริง Playwright 390px, 0 console errors** กับ `Hybrid Powerlifting Template` (Excel, 12 สัปดาห์):

- ตั้ง layout ของ `week-1/day-1` เป็น `[Deadlift, Squat Top set, Squat Back-off]` (สลับจากลำดับโปรแกรม)
  → เปิด Edit Program → **Save changes** → หน้า Week ยังโชว์ **Deadlift ขึ้นก่อน** ตามที่จัดไว้
  น้ำหนักแยกถูก 135kg / 125kg (weightOverrides ไม่ปนกัน) · วัน Tue/Thu/Fri ไม่กระทบ
- **id รอดทุกสัปดาห์** — week 1 = `w1-Mon-e0/e1/e2`, week 2 = `w2-Mon-*`, week 12 = `w12-Mon-*`
  (ไม่ถูก re-mint เป็น `day-1-e*` แบบเดิม และแต่ละสัปดาห์ยังเก็บ id ของตัวเอง = จุดที่ `weeks[wi]` lookup แก้)
- **`sameRow` guard** — จงใจแก้ layout ให้ `w1-Mon-e0` อ้างว่าเป็น bench → แถวนั้นถูกปฏิเสธ
  แล้วท่าจริง (Squat Top set) ไปต่อท้าย · ยังครบ **3 exercises** ไม่หาย ไม่ซ้ำ ไม่โชว์ท่าผิด

ล้างข้อมูลทดสอบแล้ว (ลบ layout ของ `custom-1783938627466/week-1/day-1` → กลับเป็นลำดับโปรแกรมเดิม)

### ไม่ทำรอบนี้

- **ไม่ได้แก้ `exercises[originIdx]` กรณีสัปดาห์มีจำนวนท่าไม่เท่ากัน** — ถ้า week N มีท่าน้อยกว่า week 1
  จะ fallback ไปใช้ id ของ week 1 (ไม่ชนกันเพราะ id ฝัง week number) แต่ยังไม่ได้ทดสอบเคสนี้จริง
- ไม่แตะข้อ 🔴 ที่เหลือใน `docs/code-review-2026-07-13.md` — ดูรายการค้างข้างล่าง

---

## 📌 งานค้าง — re-verify กับโค้ดทุกข้อ 2026-09-07 (รอบ 47) · ก่อนหน้า: ตรวจ 2026-08-10, สถานะ 2026-08-18 (รอบ 37)

> ⚠️ `docs/code-review-2026-07-13.md` **stale** — รอบ 31 เขียน `excelImport.ts` ใหม่ ทำให้ข้อ 🔴 เรื่อง Excel
> (sets/reps/pct/id ชนกัน) **ปิดไปแล้วทั้งหมด** แต่ไม่มีใครติ๊ก · รายการข้างล่างคือที่ verify แล้วว่ายังเปิดอยู่จริง
>
> 📍 **2026-09-07 (รอบ 47): ไล่เช็คทุกข้อกับโค้ดอีกครั้ง — ยังเปิดจริงทั้งหมด ไม่มีข้อไหนถูกปิดไปเงียบ ๆ**
> แต่เลขบรรทัดเลื่อนแทบทุกข้อ (รอบ 38–47 ผ่านไป 10 รอบ) จึงอัปเดตให้ตามอ่านได้จริง —
> **เลขบรรทัดในตารางนี้คือของ 2026-09-07** ถ้ากลับมาอ่านหลังผ่านไปหลายรอบ ให้ถือว่าอาจเลื่อนอีก
>
> 📍 **2026-09-14 (รอบ 50): ปิด 🔴 reps ทศนิยม ไปแล้ว 1 ข้อ** — เหลือเปิดอยู่ **5 ข้อ**
> (🔴 sync data-loss · 🟡 accessory periodization · 🟡 persist version/migrate · 🟡 totalWeeks · ⚠️ coach edge function)
> · ข้อที่เหลือ **ยังไม่ได้ re-verify กับโค้ดรอบนี้** เลขบรรทัดยังเป็นของ 2026-09-07
>
> 📍 **2026-12-07 (รอบ 89): ปิด 🔴 sync data-loss แล้ว** — เหลือเปิด **4 ข้อ** (🟡 accessory periodization · 🟡 persist version/migrate · 🟡 totalWeeks · ⚠️ coach edge function)
>
> 📍 **2026-12-24 (รอบ 95): ปิด 🟢 สัปดาห์ Home เริ่มอาทิตย์แล้ว** — เหลือ 🟢 2 ข้อ (nav HOME ไฮไลต์ · header log.md ยาว)
>
> 📍 **2026-12-07 (หลังรอบ 90): เพิ่ม 3 ข้อ 🟢 เรื่องเล็กที่เจอระหว่างทำรอบ 88–90** (nav HOME ไฮไลต์ · สัปดาห์ Home เริ่มอาทิตย์ · header log.md ค้าง) — เก็บไว้ก่อน ยังไม่ลงมือ

| ระดับ | ข้อ | ผลกระทบถ้าไม่ทำ |
|---|---|---|
| ~~🔴~~ | ~~reps ทศนิยมจาก **Create Program** → จอขาว~~ | ✅ **ปิดแล้วรอบ 50** (`2b92157`) — `getRpePct` ปัดเป็นจำนวนเต็ม + กัน `NaN` · `CreateProgramPage` บังคับจำนวนเต็มบวก (sets ด้วย) + `step="1" min="1"` · เทสต์ `rpeTable.test.ts` 13 เคสล็อกไว้ |
| ~~🔴~~ | ~~sync data-loss 4 ตัว~~ | ✅ **ปิดแล้วรอบ 89** (2026-12-07, `500cd50`) — (a) ลบเฉพาะ `qid` ที่ส่งสำเร็จ · (b) `atlas:v1:last-user` แทน `null` · (c) `flushStateSync`/`cancelStateSync` ตอน sign-out · (d) `syncThenLoad` + `applyPending` overlay · เทสต์ `syncQueue.test.ts` / `stateSync.test.ts` + e2e Supabase จำลอง |
| 🟡 | แก้โปรแกรม Excel → periodization ของ **accessory** หาย | `CreateProgramPage.tsx:64` gate ไว้ว่า `programType === 'powerlifting' && weeks.length > 1 && ex.type === 'main'` เท่านั้นที่ได้ `weekly[]` · ตัวที่ไม่เข้าเงื่อนไขไปเจอ `:152` `if (!weekly) return { ...base, id }` = เขียนค่าเดียวกันทุกสัปดาห์ → accessory ที่ pct ไต่รายสัปดาห์ + โปรแกรม `general` (ทั้งโปรแกรม) แบนราบตอนกด Save · และ `:69` หยิบท่าด้วย **ตำแหน่ง** `w.days[di]?.exercises[ei]` → สัปดาห์หลังที่จำนวน/ลำดับท่าไม่เท่ากันจะได้ผิดตัวหรือ `undefined` (กลไกที่ทำให้ "วัน/ท่าที่มีเฉพาะสัปดาห์หลังหาย") |
| ~~🟡~~ | ~~ลบ custom program ไม่ confirm~~ | ✅ **ปิดแล้วรอบ 37** — เพิ่ม `confirm()` ใน `ProgramsPage` |
| 🟡 | persist ไม่มี `version`/`migrate` — `persist(` ที่ `useAppStore.ts:56` และ `useProgramStore.ts:70` (grep `version`/`migrate` ไม่เจอในทั้งสองไฟล์) | วันนี้ยังไม่พัง แต่**ใส่ทีหลังไม่ได้** (zustand ถือ state ที่ไม่มี version = version 0) |
| 🟡 | `totalWeeks` = **จำนวนสัปดาห์ที่มีข้อมูล ไม่ใช่เลขสัปดาห์สูงสุด** — `excelImport.ts:324` | ไฟล์ที่เลขสัปดาห์เป็น 1, 2, 5 ได้ `totalWeeks: 3` แต่ `weeks.at(-1).weekNumber === 5` และช่วงที่ขาดผ่านเงียบ ๆ ไม่เตือน → อะไรที่วน `1..totalWeeks` หรืออ่านว่า "สัปดาห์สุดท้าย" เพี้ยน · พบรอบ 47 · เทสต์ `gappy week numbers` ใน `excelImport.test.ts` บันทึกพฤติกรรมปัจจุบันไว้แล้ว · แก้ = กระทบ consumer ของ `totalWeeks` ทุกจุด ควรเป็นรอบแยก · 📍 **รอบ 53: `isProgramComplete()` เลิกพึ่ง `totalWeeks` แล้ว** (นับจาก `program.weeks.length`) — consumer ที่อันตรายที่สุดปลอดแล้ว แต่ตัวฟิลด์ยังเพี้ยน **ข้อนี้ยังเปิด** |
| ⚠️ | coach edge function เปิดให้ harvest อีเมล — `supabase/functions/coach/index.ts:59` | **ยืนยันว่าเปิดอยู่จริงบน prod**: `:59` `data.users.find(u => u.id.toLowerCase().startsWith(value))` match ด้วย prefix ของ UUID + grep `profiles`/`role` **ไม่เจอในไฟล์เลย** = ไม่เช็ค role จริง + คืน `athleteEmail` เสมอที่ `:91` (active) และ `:107` (pending) → authed คนไหนก็ไล่ prefix ดึงอีเมลได้ · **ตัดสินใจแล้วว่ายังไม่แตะ** (ต้อง deploy edge function แยก) |
| 🟢 | ไอคอน **HOME** ใน nav ยังไฮไลต์ตอนอยู่หน้า coach | UI เล็ก ๆ ทำให้ดูเหมือนยังอยู่หน้า Home · พบรอบ 88 · ยังไม่ได้หาตำแหน่งในโค้ด |
| ~~🟢~~ | ~~สถิติสัปดาห์บน Home เริ่มนับวันอาทิตย์~~ | ✅ **ปิดแล้วรอบ 95** (2026-12-24, `4906435`) — `startOfWeek()` ใน `utils.ts` ใช้ร่วม SBD TOTAL / `weeklyVolume` / `weeklyCalories` |
| 🟢 | บรรทัด `> อัปเดตล่าสุด:` หัวไฟล์ยาวเกิน + ยังมี "รอบ 75 — PLANNED" ค้างอยู่ทั้งที่ทำจริงในรอบ 85–88 แล้ว | เอกสารอ่านสับสน · ควรตัดให้เหลือแค่ 2–3 รอบล่าสุด |

---

## 2026-08-08 — รอบ 34 (✅ SHIPPED, deploy main): ปรับลำดับท่าในวันซ้อมได้อิสระ (main + accessory)

commit `97dd9f1` (feat)

เดิมสลับลำดับได้เฉพาะหน้า Create/Edit Program ส่วน `AccessoryEditSheet` มีแค่เพิ่ม (ต่อท้ายเสมอ) / ลบ
และ `WeekDays.handleStart` บังคับเรียง main-ก่อน-acc ตอนส่งเข้า logger รอบนี้ทำให้**ลากสลับได้ทุกแถวทั้งวัน** —
accessory ขึ้นก่อน main หรือแทรกกลางได้ ทั้งตอนวางแผนและระหว่างเทรน โดย**ไม่แตะ schema Supabase เลย**

### ทำอะไร

- **`components/ReorderList.tsx` (ใหม่)** — drag-to-reorder กลาง (pointer events, touch + mouse, ไม่ใช้ lib)
  ยกมาจากที่ `CreateProgramPage` เขียน inline · props `items/getKey/onReorder/renderRow/groupId/rowStyle` ·
  `groupId` กันลากข้ามลิสต์ (เช่นข้ามวันในหน้า Create) · `onReorder` เก็บใน ref + `useEffect` (กัน lint `react-hooks/refs`)
- **`lib/dayLayout.ts` (ใหม่)** — `dayRowKey(ex, i)` + `resolveDayExercises(day, stored)`
  รวมลำดับที่ผู้ใช้บันทึกเข้ากับท่าในโปรแกรม · แถว main **ดึงค่าสดจากโปรแกรมเสมอ** (เก็บแค่ลำดับ) ·
  running ไม่เข้าลำดับ · ทุกแถวที่คืนมาถูก stamp `id` เพื่อใช้เป็น key ของ `weightOverrides`
- **`DayEditSheet.tsx`** (rename จาก `AccessoryEditSheet.tsx`) — แสดง main ด้วย ลากได้ทุกแถว ·
  ปุ่มลบเฉพาะ accessory (main ลากได้แต่ลบไม่ได้ คงสัญญาเดิม) · pill `MAIN`/`ACC` · หัวข้อเปลี่ยนเป็น `Exercises`
- **`logger/ReorderSheet.tsx` (ใหม่)** — ปุ่ม `IconGrip` ข้างปุ่ม Swap เปิด sheet ลากสลับระหว่างเทรน ·
  บันทึกแล้ว `currentIdx` วิ่งตามท่าที่กำลังทำ (match ด้วย `ex.id`) · ลำดับนี้ ephemeral ไม่เขียนทับ layout ของโปรแกรม
- **`WeekDays.tsx`** — `handleStart` ตัด `[...mains, ...customAcc]` ทิ้ง ใช้ `ordered` ตรง ๆ ·
  `DayCard` รวม MAIN/ACCESSORIES เป็นลิสต์เดียว eyebrow `EXERCISES` (จุด accent = main) preview 5 แถว + `+N more`
- **`useProgramStore.ts`** — rename action → `getDayLayout`/`setDayLayout`
- **`CreateProgramPage.tsx` / `utils.ts`** — ใช้ `ReorderList` + `moveItem` ร่วมกัน ลบ drag ที่เขียนซ้ำ (~35 บรรทัด)

### ผลกระทบ (จัดการแล้ว)

- **ไม่ต้องทำอะไรใน Supabase** — ชื่อ state ที่ persist ยังเป็น `customAccessories` เหมือนเดิม
  (localStorage `atlas:v1:program-progress` + คอลัมน์ `custom_accessories jsonb`) เปลี่ยนแค่ "เนื้อใน" ของ JSON
  คือมีแถว `type:'main'` ปนได้ · `syncQueue.ts:89` / `useAuthStore.ts:98` / RLS ไม่ต้องแตะ
- **ข้อมูลเก่าปลอดภัย** — `resolveDayExercises` เช็คว่ามีแถว `main` ไหม ถ้าไม่มี = payload เก่า → เรียง main-ก่อน-acc เหมือนเดิมเป๊ะ
- **built-in 12-week ไม่มี `ex.id`** (`twelveWeekProgram.ts` สร้าง object เปล่า) → `dayRowKey` fallback เป็น
  `exerciseId|name|index` ซึ่งแยก "Back Squat" กับ "Back Squat Back-off" ได้
- **แก้โปรแกรมหลังจัดลำดับ** — main ที่ถูกลบจะ drop, main ที่เพิ่งเพิ่มไปต่อท้าย
  ⚠️ กด SAVE CHANGES ในหน้า Edit Program จะ **reassign exercise id ใหม่แบบ positional** (`${dayId}-e${idx}`)
  → layout ที่จัดไว้ของวันนั้นจะ reset กลับเป็นลำดับตามโปรแกรม (ไม่พัง ไม่ซ้ำ แค่ต้องจัดใหม่)
- **weightOverrides ไม่ปนกัน** — ยังคีย์ด้วย `ex.id ?? exerciseId:rpe` เหมือนเดิม Top set + Back-off ของท่าเดียวกันได้น้ำหนักคนละค่า

### verify

- `pnpm build` ผ่าน (116 modules) · ESLint ผ่าน exit 0
- **logic test 10 เคสผ่านหมด** (`resolveDayExercises`): ไม่มี layout / payload เก่า / interleaved order /
  main ถูกลบ+เพิ่ม / ค่า main สดจากโปรแกรม / excel id สลับไม่ปน / running ถูกกรอง / ทุกแถวมี id
- **e2e 390px, 0 console errors** (Playwright + inject auth ตามวิธีในหน่วยความจำรอบ 26 — revert `main.tsx` แล้ว):
  - Create/Edit Program (`Hybrid Powerlifting Template`, 4 วัน 9 แถว) → ลาก Squat Top set จาก idx 0 → 2 สำเร็จ ·
    ลากข้ามวัน (day-0 → day-1) **ถูกบล็อก** ตามที่ตั้งใจ · SAVE CHANGES แล้ว per-week scheme วิ่งตามท่าที่ย้าย
    (w1 `1x5@0.75` = w6 `1x2@0.88` ยังอยู่แถวเดียวกัน) · วันอื่นไม่กระทบ
  - Day Edit sheet → เพิ่ม Face Pull → ลากขึ้นบนสุด → Save → การ์ดแสดง Face Pull ก่อน main ·
    Start → logger เรียง `Face Pull / Squat 135kg / Squat 125kg / Deadlift 155kg` (น้ำหนักแยกถูกต้อง)
  - Logger reorder → ติ๊ก 2 เซ็ตของ Face Pull → ลาก Deadlift ขึ้นบนสุด → Save → `currentIdx` 0→1 หัวข้อยัง Face Pull ·
    เซ็ตที่ติ๊กครบ `2/11 SETS`
- ล้างข้อมูลทดสอบแล้ว (ลบ layout ของ `custom-1783938627466/week-1/day-1`, คืนลำดับโปรแกรมเดิม, cancel workout)

### ไม่ทำรอบนี้

- **touch-drag e2e** — Playwright ยิงได้แค่ mouse pointer; `touchAction:'none'` + pointer events เป็นโค้ดชุดเดียวกับที่ ship ไปแล้วรอบก่อน
- **ลบ main ออกจาก DayEditSheet** — คงสัญญาเดิมว่าแก้โครงสร้างโปรแกรมต้องไปหน้า Edit Program
- **จำลำดับ logger กลับเข้า layout ของโปรแกรม** — เจตนาให้เป็นของ session นั้น ๆ
- **แก้คอมเมนต์ `SUPABASE_SETUP.md:111`** ที่ยังเขียนว่า "custom accessories" (ความหมายกว้างขึ้นเป็น "ลำดับท่าในวัน")

---

## 2026-07-20 — รอบ 33 (✅ SHIPPED, deploy main): ย้าย Deadlift Focus day ของ 12-week เสาร์ → ศุกร์

commit `513c16d` (feat)

โปรแกรม built-in `12 Weeks SBD Peaking` (`sbd-12w`) ย้ายวันฝึกที่ 4 (Deadlift Focus ทุกสัปดาห์ +
Competition Day ใน Week 12) จากวันเสาร์เป็น**วันศุกร์**ทุกสัปดาห์ ตามที่ผู้ใช้ขอ (ยืนยันให้ย้าย Week 12 ด้วย)

### ทำอะไร
- `twelveWeekProgram.ts` — helper `sat()` → `fri()` + `dayOfWeek: 'Sat'` → `'Fri'` (จุดเดียวคุมทั้ง 12 สัปดาห์) · แทน call site `sat([` → `fri([` ทั้ง 12 จุด · อัปเดตคอมเมนต์โครงสร้าง `Sat=DL+SquatVol` → `Fri=`
- **คง `id: 'day-4'` ไว้เหมือนเดิม** — เป็น key ที่ progress/accessories ที่ persist ผูกอยู่

### ผลกระทบ (จัดการแล้ว)
- Progress / custom accessories / config เดิม **ไม่หลุด** — ทุกอย่าง key ด้วย `dayId = 'day-4'` ไม่ใช่ชื่อวัน (ไม่มี migration ผูกกับ dayOfWeek)
- น้ำหนักคำนวณสดจาก `exerciseId:rpe` ทุกครั้ง (ท่า built-in ไม่มี `ex.id`) → ไม่มี override ค้าง · id แบบ `w{week}-{Day}-e{idx}` ใช้เฉพาะโปรแกรม import Excel ไม่ใช่ built-in
- ลำดับวันในหน้า Week ยังเรียง Mon → Tue → Thu → Fri (ตาม array order พอดี ไม่ต้องจัดใหม่)
- Dashboard reminder banner เด้งวันศุกร์แทนเสาร์ (ผลที่ตั้งใจ) · `DAY_SHORT`/`DAY_FULL` มี Fri อยู่แล้ว ไม่ต้องแก้
- ประวัติ session เก่าที่จดไว้ยังโชว์ชื่อ freeze `"Sat — Deadlift Focus"` = cosmetic เท่านั้น ไม่กระทบการทำงาน

### verify
`pnpm build` ผ่าน (113 modules) · ESLint ผ่าน · ทดสอบ output จริงโดย transpile โมดูลแล้วเรียก `dayToProgram`
กับทั้ง 12 สัปดาห์ → day-4 ขึ้น `"Fri — Deadlift Focus"` (Week 12 = `"Fri — Competition Day"`), `id: 'day-4'`
คงเดิม, ไม่เหลือ `'Sat'` · **ยังไม่ได้ click-through e2e ใน browser** (ติด login gate ที่ต้องมี Supabase session จริง —
เลือกทดสอบระดับโมดูลแทนเพราะเป็นการแก้ค่า string ที่ไหลเข้า template literal ตรง ๆ)

### ไม่ทำรอบนี้
- ไม่แตะ Excel importer (`excelImport.ts`) — คนละ flow, id ที่ฝังชื่อวันใช้กับ import เท่านั้น · ไม่ commit `Hybrid_Powerlifting-Template.xlsx` (ไฟล์ local ไม่เกี่ยวรอบนี้)

---

## 2026-07-15 — รอบ 32 (✅ SHIPPED, deploy main): Swap Exercise แล้วชื่อท่าไม่เปลี่ยนตาม

ตอน Swap Exercise ในหน้า Logger ชื่อท่าค้างเป็นชื่อเดิม แต่ประเภท (group) เปลี่ยนถูก —
เช่น swap `Bulgarian Split Squat` (Legs) → `Cable Fly` (Chest) แล้วหัวข้อยังโชว์ "Bulgarian Split Squat"
ทั้งที่ pill เป็น Chest แล้ว. History แสดงถูกอยู่แล้ว (คนละ code path).

### สาเหตุ
- `WorkoutExercise` มี `name`/`label` เป็น override ที่ก็อปมาจากโปรแกรมตอน `startWorkout`
- swap handler (`LoggerPage.tsx`) อัปเดตแค่ `exerciseId` → `name`/`label` เดิมค้าง
- Logger header (`cur.name ?? exMeta.name`) + tab list + `FinishReview` ใช้ override ที่ค้าง → โชว์ชื่อเก่า
- แต่ group pill ดึงจาก `getExercise(cur.exerciseId).group` (id เปลี่ยนแล้ว) → เปลี่ยนถูก = ที่มาของอาการ "ชื่อไม่เปลี่ยน ประเภทเปลี่ยน"
- `HistoryPage` resolve ชื่อจาก `getExercise(exId).name` ตรง ๆ (ไม่สน override) → เลยถูกมาตลอด

### ทำอะไร
- `LoggerPage.tsx` swap `onPick`: เคลียร์ `name: undefined, label: undefined` ตอนสลับ id → display fallback ไปชื่อจริงของท่าใหม่ (ตรงกับที่ History ทำ)
- คง `targetRpe`/`isMain`/sets ไว้ (เป็นการกำหนดของ slot ไม่ใช่ตัวท่า)

### verify (e2e จริง Playwright 390px, 0 console errors)
inject workout `exerciseId: leg-press` + name ค้าง "Bulgarian Split Squat" + label → swap เป็น Cable Fly:
header/tab/FinishReview/History โชว์ "Cable Fly" ตรงกันหมด · group Legs→Chest · label หาย · sets 40×10 + RPE 8 คงอยู่ ·
`pnpm build` ผ่าน (113 modules)

### ไม่ทำรอบนี้
- ไม่แตะ `addExerciseToWorkout` (ไม่เคยตั้ง name/label อยู่แล้ว ไม่มีบั๊ก) · ไม่แตะ picker ใน `CreateProgramPage` (คนละ flow)

---

## 2026-07-13 — รอบ 31 (✅ SHIPPED, deploy main): รองรับ import template แบบ Hybrid Powerlifting

commit `7536231` (feat) + `757aa0e` (docs)

import รองรับ layout ของ `Hybrid_Powerlifting-Template.xlsx` (sheet เดียวชื่อ `Template`,
header Title Case, `Lift`/`Variant`/`Prescription`/`Type`=Work/Test, ไม่มี Meta) โดย **ยังรองรับ
format เดิม (Program+Meta) ได้ด้วย** — แผนเต็ม: **`docs/excel-hybrid-import-plan.md`**, คู่มือ: `docs/excel-import-guide.md`

### การตัดสินใจที่ยืนยันแล้ว
- **Format:** รับทั้ง 2 แบบ — normalization layer เดียว auto-detect (ไม่พังของเดิม)
- **ชื่อโปรแกรม:** default จากชื่อไฟล์ + แก้ได้ตอน setup (Hybrid ไม่มี Meta)
- **Variant/Prescription:** เพิ่มฟิลด์ `label?` ใน `StructuredExercise` แสดงเป็น sub-text ("Competition · Top set")

### ทำอะไร
- `excelImport.ts` (rewrite): อ่าน header จริง (row 1) + alias map (Title Case↔lowercase) · หา sheet ยืดหยุ่น
  (`Program`→`Template`→sheet แรกที่ header ครบ) · Meta optional · Lift dictionary (Squat→squat) ·
  Type Work/Test/ว่าง→main · phase `Taper/Test`→`Taper` · coercion เข้ม (sets int 1–50, reps int/AMRAP,
  pct 0–1.1 ยอม attempt, rpe non-numeric `<6.0`→note) · ใส่ `id` ต่อแถว `w{week}-{Day}-e{i}` · gen `label`+`focus`
- `types.ts`: เพิ่ม `label?` ใน `StructuredExercise`/`ProgramExercise`/`WorkoutExercise`
- thread `label`: `dayToProgram` + `useAppStore.startWorkout` · แสดงใน `WeekDays`/`LoggerPage`/`FinishReview`
- `ImportProgramSheet`: ช่องแก้ชื่อโปรแกรม + hint ใหม่ (2 format) + preview โชว์ตัวอย่างวันแรกพร้อม label
- template ที่แจก (`public/atlaslog-program-template.xlsx`): gen ใหม่เป็น Hybrid format แบบ compact (3 wk ตัวอย่าง + AMRAP + attempt 1.02)
- อัปเดต `docs/excel-import-guide.md` + `CLAUDE.md`

### verify (e2e จริง Playwright 390px, debug hook ใน main.tsx แล้ว revert, 0 console errors)
Node unit: parse `Hybrid_Powerlifting-Template.xlsx` → 12 wk (W11=3d, W12=2d), phase A/I/P/T ถูก, id ไม่ซ้ำ 0 วัน,
`<6.0`→note, `1.02` ผ่าน · regression: old format (Program+Meta) + ไฟล์ Thai days (`จันทร์`, `%1RM`) parse ผ่าน ·
E2E: import→preview (label Top set/Back-off แยก)→แก้ชื่อ→setup 1RM 180/120/220→overview (variable days)→
week 1: Squat Top set **135kg** vs Back-off **125kg** (คนละค่า = collision fixed), Deadlift 155kg →
logger: chip + title โชว์ label, set 1 prefill 135×5 · `pnpm build` + ESLint ผ่าน

### เกี่ยวข้องกับรอบ 30
เคลียร์บั๊กกลุ่ม Excel ของรอบ 30 ไปพร้อมกัน: A1/A2/A4/A6/B1 (validation) + A3/M2 (override key ชนกัน)

---

## 2026-07-13 — รอบ 30 (📋 PLANNED): แก้ตาม senior code review

รีวิวเต็ม 4 ด้าน (state/sync, domain logic + Excel import, security, UI flows) — รายงาน + backlog ติ๊กได้
อยู่ที่ **`docs/code-review-2026-07-13.md`** (ทุกข้อ verify กับโค้ดจริงแล้ว, อ้าง `file:line`)

### ต้องแก้ก่อนปล่อยจริง (🔴 สูง)
- **Sync data-loss 4 ตัว** (`syncQueue.ts`, `useProgramStore.ts`, `useAuthStore.ts`): op ต่อคิวระหว่าง flush
  ถูกเขียนทับ · op ตอน sign-out (userId null) sync เข้าบัญชีคนถัดไป · debounce timer + sign-out ล้าง
  program_state เป็นค่าว่างบน cloud · `loadUserData` แข่ง `flushQueue` → cloud เก่าทับ local ใหม่
- **Excel import** (`excelImport.ts`, `rpeTable.ts`, `WeekDays.tsx`): reps ทศนิยม → crash จอขาว (render path) ·
  pct ไม่ตรวจช่วง (75 แทน 0.75 = 13,500 kg) · คีย์ override ชนกัน (back-off prefill = top set) ·
  แก้โปรแกรม import → regenerate ทุกสัปดาห์จาก week 1 (periodization หาย)
- **UI** : ปุ่ม Continue/START ทับ workout ค้าง ไม่มี resume · ลบ custom program แตะเดียวไม่ confirm
- **Security**: coach function harvest อีเมลผู้ใช้ทุกคน (UUID-prefix + ไม่เช็ค role)

### แก้รอบถัดไป (🟡 กลาง — เด่น)
- calories หายตอน round-trip cloud · ไม่มี retry limit (op fail วนไม่จบ) · `flushing` guard ตั้งหลัง await ·
  SIGNED_OUT ไม่ล้าง store · persist ไม่มี version/migrate · sets ไม่จำกัดเพดาน · วันที่คำนวณ UTC (off-by-one ไทย) ·
  week นับ done หลังทำวันเดียว · `shared_programs` SELECT `using(true)` · coach ไม่เช็ค role ฝั่ง server

### สิ่งที่ยังไม่มีเลย
- **ไม่มี unit test / E2E สักไฟล์** — target คุ้มสุด: `flushQueue`, `parseExcelFile`, RPE math, date helper (ดูรายละเอียดในไฟล์รีวิว)

> รายละเอียดเต็ม + วิธีแก้ทีละข้อ + ✅ จุดที่ตรวจแล้วปลอดภัย → `docs/code-review-2026-07-13.md`

---

## 2026-07-13 — รอบ 29 (✅ SHIPPED, deploy main): RPE รายสัปดาห์ในตาราง WEEK TEMPLATE (Create Program)

เพิ่มคอลัมน์ **RPE ต่อสัปดาห์** ในตาราง Set/Rep/%1RM ของท่า main (powerlifting) — ต่อยอดจากรอบ 26 ที่ทำ
set/rep/% รายสัปดาห์ไว้แล้ว ตอนนี้กำหนด RPE ไล่ขึ้นแต่ละสัปดาห์ได้ (เช่น 7→8→9). commit `909d3c1`

### ทำอะไร
- `CreateProgramPage.tsx`:
  - `WeekCell` เพิ่มฟิลด์ `rpe?` · ตอน save expand ลงแต่ละ week: มีค่า → `row.rpe`, ไม่มี → `delete row.rpe`
  - `ExercisePicker`: เพิ่ม state `wRpe[]` + คอลัมน์ที่ 5 (RPE) ในตาราง (grid `26px 1fr×4`, minWidth 260) · label BASE เปลี่ยน `RPE (opt)` → `RPE (BASE)` เมื่อ `showWeekly`
  - เว้นเซลล์ RPE ราย week → fallback ใช้ค่า RPE (BASE) (placeholder โชว์ค่า base) · เว้นทั้งคู่ = undefined
  - `draft.rpe` ตั้งจาก week แรกที่มีค่า (ให้ตัวแทนท่าโชว์ RPE เดียวได้)
  - `rpeRangeLabel(ex)` ใหม่ — สรุปในรายการวันเป็น `@7→9` (ค่าเดียว = `@8`); เดิมโชว์ `ex.rpe` ตัวเดียว
  - โหลดตอน edit: อ่าน `x?.rpe` ของแต่ละ week กลับเข้า `weekly[]`

### ผลกระทบ (จัดการแล้ว)
- ตาราง per-week โผล่เฉพาะ `programType === 'powerlifting' && type === 'main'` เท่าเดิม — accessory/general ไม่กระทบ
- เว้น % ไว้แต่ใส่ RPE → คำนวณน้ำหนักจาก RPE table (hint เดิม "เว้น % = ใช้ RPE" ยังจริง) · เติม hint "เว้น RPE = ใช้ค่า BASE"
- `StructuredExercise.rpe` เป็น optional อยู่แล้วใน types → ไม่ต้องแก้ shared types · logger/save อ่าน rpe ราย week ได้เพราะ expand ลงทุก week ตอน save

### verify (e2e จริง Playwright, 0 console errors)
PL 3 สัปดาห์ → Back Squat main: ตาราง `Set/Rep/%1RM/RPE ต่อสัปดาห์` โชว์คอลัมน์ RPE ครบ 3 แถว, label `RPE (BASE)` · กรอก RPE 7/8/9 (เว้น %) → Add → สรุปในวัน `3×10 @7→9` · Create → `customPrograms` ล่าสุด week 1/2/3 = `{sets:3,reps:10,rpe:7|8|9}`, `pct` ถูกตัดออก · เปิดหน้า edit โปรแกรมนั้น → summary ยัง `3×10 @7→9` (round-trip ผ่าน) · `pnpm build` ผ่าน (113 modules) · ESLint สะอาด
> ทดสอบผ่าน login gate ด้วย debug hook ชั่วคราวใน `main.tsx` (override `init` เป็น no-op กัน getSession reset user) แล้ว revert (diff ว่าง)

### ไม่ทำรอบนี้
ยังไม่มี UI แก้ per-week ของแถวที่ add แล้ว (ต้องลบแล้ว add ใหม่ — เหมือนรอบ 27) · ไม่มีปุ่ม "Fill RPE" แบบ step อัตโนมัติเหมือน Fill % (กรอกมือทีละ week)

---

## 2026-07-12 — รอบ 28 (✅ SHIPPED, deploy main): ลาก reorder ท่าใน WEEK TEMPLATE (Create Program)

ปรับลำดับท่าในแต่ละวันของ WEEK TEMPLATE ได้ด้วยการ **กด grip ค้างแล้วลากขึ้น/ลง** (custom pointer-drag,
ใช้ได้ทั้ง touch + mouse, ไม่เพิ่ม dependency). commit `3a8fc63`

### ทำอะไร
- `icons/index.tsx`: เพิ่ม `IconGrip` (6 จุด = ที่จับลาก)
- `CreateProgramPage.tsx`:
  - grip handle ซ้ายสุดของแต่ละแถวท่า (`touchAction: 'none'` กันจอเลื่อนตอนลากจาก handle) · แถว `data-ex-row data-day data-idx`
  - `startExDrag(di, ei, e)` — pointerdown บน handle → เพิ่ม `pointermove`/`pointerup` บน `window` (ไม่ผูกกับ element ที่ reorder) · onMove ใช้ `document.elementFromPoint` หา row ที่นิ้วอยู่ → splice ย้ายใน `days[di].exercises` (live) · ไฮไลต์แถวที่ลากด้วย `dragKey`
  - จำกัด reorder **ภายในวันเดียวกัน** (`overDay !== d.di` → ไม่ย้าย)

### ผลกระทบ (จัดการแล้ว)
- ⚠️ บั๊กที่เจอ+แก้: `setDays` functional updater รัน **ทีหลัง** → เดิมอ่าน `d.index` ในตัว updater ซึ่งถูก mutate เป็นค่าปลายทางไปแล้ว → splice เป็น no-op (ลากแล้วไม่ขยับ). แก้โดย `const from = d.index` **ก่อน** เรียก setDays แล้วใช้ `from` ใน updater
- key แถวเป็น index — reorder ได้เพราะแถวไม่มี state ภายใน (แสดงผลอย่างเดียว + ปุ่มลบ) · id ท่าถูก gen ใหม่ตามลำดับใหม่ตอน save (`${dayId}-e${ei}`)
- ไม่แตะ save/logger, ExercisePicker, RunPicker

### verify (e2e จริง Playwright 390×740, 0 console errors)
เพิ่ม 3 ท่า [Bench, Squat, Deadlift] → ลาก Bench ลงล่างสุด → `[Squat, Deadlift, Bench]` · ลากกลับขึ้นบน → `[Bench, Squat, Deadlift]` · ไฮไลต์ตอนลากทำงาน · `pnpm build` ผ่าน (113 modules) · ESLint สะอาด
> ทดสอบด้วยการยิง PointerEvent ผ่าน gate (debug hook ชั่วคราวใน `main.tsx` แล้ว revert). หมายเหตุ: bottom nav (fixed) บังแถวล่างสุดตอน viewport เตี้ย — ผู้ใช้จริง scroll ก่อนลากได้ปกติ

### ไม่ทำรอบนี้
ยังไม่รองรับลากข้ามวัน (คนละ day) · ไม่มี auto-scroll ตอนลากใกล้ขอบจอ (ลิสต์ต่อวันสั้น) · ไม่ทำ animation ระหว่างสลับ (ไฮไลต์อย่างเดียว)

---

## 2026-07-12 — รอบ 27 (✅ SHIPPED, deploy main): Add Exercise เป็น 2 สเต็ป (เลือกท่า → หน้าตั้งค่า)

เปลี่ยน `ExercisePicker` หน้า Create Program จาก "config โผล่ inline ใต้ list (ต้องเลื่อนยาว)" → **2 สเต็ปในชีตเดียว**:
แตะท่า → สลับไปหน้าตั้งค่า (มี `‹ Back`). แก้ปัญหาที่ตาราง %1RM รายสัปดาห์สูง (หลาย week) แล้วเลื่อนไปกดปุ่ม Add ไม่ถึง.
ทำต่อจากรอบ 26 (ผู้ใช้เจอ bug ตอนสร้างโปรแกรมหลายสัปดาห์). commit `43ed740`

### ทำอะไร
- แยก return ของ `ExercisePicker` (`CreateProgramPage.tsx`) เป็น 2 สเต็ปด้วย `pickedId === ''`:
  - **STEP 1**: header "Add Exercise" (ปุ่ม X ปิดชีต) + search + chips + list — แตะท่า = `setPickedId(id)` → เข้าสเต็ป 2 (ไม่มีปุ่ม Add ในสเต็ปนี้)
  - **STEP 2**: header `‹ Back` (`IconChevronLeft`) + ชื่อท่า · scroll region (`flex:1 overflowY:auto`) ครอบ main/accessory + role + base set/rep + ตาราง Set/Rep/% · ปุ่ม **Add to Day ตรึงล่าง** (`flexShrink:0`)
- เพิ่ม `resetConfig()` เรียกตอนกด Back → คืน type/role/set/rep/%/ตาราง เป็น default (ท่าใหม่เริ่มสะอาด); คง search/filter ไว้
- ลบ workaround รอบก่อนที่ยังไม่ commit (scrollIntoView + `configRef` + รวม list/config ใน scroll เดียว) ออก — 2 สเต็ปแก้ปัญหาเลื่อนในตัว
- pattern reuse จาก `AccessoryEditSheet` (สลับ 2 view ในชีตเดียวด้วย boolean)

### ผลกระทบ (จัดการแล้ว)
- `onPick`/`onClose` signature เท่าเดิม → จุดเรียก `<ExercisePicker/>` ไม่ต้องแก้ · หลัง Add ชีตปิด เพิ่มท่าถัดไปเริ่มสเต็ป 1 สะอาด
- ไม่แตะ logic save/logger, `confirm`/`fillPct`/`editCell`, day list, `RunPicker`
- accessory/general → สเต็ป 2 ไม่โชว์ role + ตาราง (`showWeekly` เดิม) · default type ยังเป็น accessory

### verify (e2e จริง Playwright 390×740, 0 console errors)
PL 12 สัปดาห์: STEP 1 มีแค่ search+list (ไม่มี Add/toggle) · แตะ Back Squat → STEP 2 (title "Back Squat", Back, main/accessory, Add) · เลือก main → ตาราง 12 week, scroll region เลื่อนได้ (1044/430), **ปุ่ม Add เห็นเต็มจอ (bottom 704 ≤ 740)** · `‹ Back` → STEP 1 + config รีเซ็ต (main กลับ inactive) · Fill % + Add → ชีตปิด `Back Squat — Top set · 3×10 · 75→100%` เข้า day · `pnpm build` ผ่าน (113 modules) · ESLint สะอาด
> ทดสอบผ่าน login gate ด้วย debug hook ชั่วคราวใน `main.tsx` แล้ว revert (diff ว่าง)

### ไม่ทำรอบนี้
ไม่ทำแบบ dialog เด้งซ้อนกลางจอ (เลือก in-place step ตาม pattern แอป — ดูรอบสนทนา) · ยังไม่มี UI แก้ per-week ของแถวที่ add แล้ว (ต้องลบแล้ว add ใหม่)

---

## 2026-07-12 — รอบ 26 (✅ SHIPPED, deploy main): Create Program — Set/Rep/%1RM รายสัปดาห์ + Top set/Back-off

หน้า Create Program (โปรแกรม powerlifting) ตั้ง **%1RM, Sets, Reps ได้ราย "สัปดาห์"** ผ่านตารางในหน้า Add Exercise
(quick-fill base% + step แล้วแก้รายช่องได้) และระบุ **Top set / Back-off** ได้ (เพิ่มท่าเดิม 2 ครั้ง เลือก role → ได้ 2 แถว
`exerciseId` เดียวกัน). รวมงาน 2 ส่วนที่ทำต่อเนื่องในรอบเดียว (%1RM รายสัปดาห์ → ต่อยอด Set/Rep + Top/Back-off). commit `29065cf`

### ทำอะไร
- **Authoring** (`CreateProgramPage.tsx`): draft type `ExerciseDraft.weekly: WeekCell[]` (per-week sets/reps/pct, authoring-only ถูก expand ตอน save) · `ExercisePicker` เพิ่ม role selector (`Top set`/`Back-off`/`Working` → ต่อ suffix ที่ชื่อ) + ตาราง **Set/Rep/%** ต่อสัปดาห์ + quick-fill % (base+step) · `handleCreate` expand เป็นราย week + assign `id` ต่อแถว (`${dayId}-e${i}`) · edit round-trip reconstruct `weekly` จากทุก week · `pctRangeLabel` โชว์ช่วง `70→95%` ในลิสต์
- **แก้บั๊ก logger** (`WeekDays.handleStart` + `dayToProgram` ใน `twelveWeekProgram.ts`): คีย์ weight override ด้วย `ex.id ?? exerciseId:rpe` (เดิม `exerciseId:rpe`) → ท่าซ้ำ id (top+back-off) ไม่ทับกัน · reuse `structuredWeight()` เป็น single source → **ใส่ % แต่ไม่ใส่ RPE ก็คิดน้ำหนักได้ (เดิมได้ 0)** · ตัด import `calcWeight`/`SBD_IDS` ที่ไม่ใช้แล้ว
- **แยกชื่อในหน้า logger**: เพิ่ม `name?` ใน `ProgramExercise` + `WorkoutExercise` (`types.ts`) · `dayToProgram` ส่ง `name: ex.name` · `startWorkout` (`useAppStore.ts`) ส่งต่อ · `LoggerPage` (tab/header/Next) + `FinishReview` ใช้ `e.name ?? getExercise().name`
- **polish**: DayCard `mains.slice(0,2)→(0,4)` กันตัดแถว main ที่ 3+ (`WeekDays.tsx`)

### ผลกระทบ (จัดการแล้ว)
- ไม่แตะ schema หลัก — `StructuredExercise.pct/id`, `reps: number|string` มีอยู่แล้ว; เพิ่มแค่ optional `name?` (มี fallback ชื่อ canonical ทุกจุด ไม่กระทบ built-in/โปรแกรมเดิม)
- built-in 12 สัปดาห์ไม่มี `id` → ตกลง fallback `exerciseId:rpe` (rpe ต่างกันอยู่แล้ว) = พฤติกรรมเดิม
- role + ตาราง Set/Rep/% โชว์เฉพาะ powerlifting + main เท่านั้น (accessory/general/running = เดิม)

### verify (e2e 390px จริง ผ่าน Playwright, 0 console errors)
สร้าง PL 6 สัปดาห์: Top set (fill 75 step 2.5, แก้ reps wk3=4) + Back-off (70% flat 3×8) → state ที่ save: Top pct `.75→.875` reps `[5,5,4,5,5,5]`, Back flat `.70`, 2 แถว/สัปดาห์ id แยก `-e0`/`-e1` · WeekDays (1RM squat 200): Top **150kg** / Back **140kg** (คนละค่า ไม่ชน ไม่ 0) · Logger: 2 การ์ดชื่อแยก, 150×5(1 set) / 140×8(3 sets), "Next: Back-off" · Edit→Save: per-week ไม่ flatten · `pnpm build` ผ่าน (113 modules) · ESLint สะอาด
> ทดสอบผ่าน login gate ด้วยการเปิด store ชั่วคราวใน `main.tsx` แล้ว revert ทิ้ง (ไม่ขึ้น prod)

### ไม่ทำรอบนี้
Top set + back-off แยกเป็น **แถวละ role** (เพิ่มท่า 2 ครั้ง) ไม่ใช่บล็อกเดียวกรอกพร้อมกัน · ไม่มี UI แก้ per-week ของแถวที่ add แล้ว (ต้องลบแล้ว add ใหม่) · RPE ยังเป็นค่าเดียวต่อ row (ไม่ราย week)

---

## 2026-07-10 — รอบ 25 (✅ SHIPPED, deploy main): RPE เป้าหมายในหน้า RECORDING

หน้า RECORDING (Logger) แสดง **RPE เป้าหมาย** ของแต่ละท่าเป็น badge (สี accent) ข้าง group pill + EX indicator
เมื่อท่านั้นมีค่า RPE จากโปรแกรม — เดิม RPE ถูกทิ้งระหว่างแปลงโปรแกรม → workout จึงไม่เคยถึง Logger. commit `5531c3c`

### ทำอะไร (ต่อท่อ RPE ให้ไหลถึง Logger)
- **types** เพิ่ม `targetRpe?: number` ใน `ProgramExercise` + `WorkoutExercise` (`packages/shared/src/types.ts`)
- **`dayToProgram`** (`twelveWeekProgram.ts`) ส่ง `targetRpe: ex.rpe` ตอนแปลง StructuredDay → Program
- **`startWorkout`** (`useAppStore.ts`) ส่ง `targetRpe: e.targetRpe` ต่อเข้า Workout
- **LoggerPage** แสดง `<span className="pill">RPE {cur.targetRpe}</span>` (accent) ในหัวท่า เฉพาะเมื่อ `cur.targetRpe !== undefined`

### ผลกระทบ (จัดการแล้ว)
- badge แสดง **ทุกท่าที่มีค่า RPE** (รวม accessory เช่น Speed Bench @6) ต่างจากหน้า overview (WeekDays) ที่โชว์ `@rpe`
  เฉพาะ main lift — เจตนาให้ Logger เห็นเป้าครบตอนซ้อมจริง (ถ้าอยากจำกัดเฉพาะ main เพิ่มเงื่อนไข `cur.isMain` บรรทัดเดียว)
- ท่าที่ไม่มี RPE (ท่าที่ add เอง / โปรแกรม general) → ไม่มี `targetRpe` → ไม่โชว์ badge (optional ทุกชั้น ไม่กระทบ startWorkout เดิม)
- ไม่แตะ DB/sync — `targetRpe` เป็น field ใน workout state ชั่วคราว ไม่เก็บลง Session/history

### verify (390px, Playwright coach.test) — 0 console errors
เข้า 12 Weeks SBD → Week 1 → Mon: Back Squat โชว์ **RPE 7**, Back-off **RPE 6**, Speed Bench accessory **RPE 6** ตรง data ·
`pnpm build` ผ่าน (113 modules) · ESLint สะอาด · discard workout ทดสอบเรียบร้อย

### ไม่ทำรอบนี้
ไม่ให้กรอก/บันทึก actual RPE ที่ทำได้จริงลง set (แสดงเป้าหมายอย่างเดียว) · ไม่ปรับหน้า overview ให้โชว์ RPE ของ accessory

---

## 2026-07-08 — รอบ 24 (✅ SHIPPED): Calories ring + Notifications bell + Version indicator

สามงานย่อยในรอบเดียว (deploy ต่อเนื่อง 3 commit): `0a19c81` version · `2be34e3` noti bell · `0706c22` calories ring

### 1. Calories-burned ring หน้า Home (commit 0706c22)
แสดง **แคลอรีที่เผาผลาญ** จากการซ้อม บนวง Progress Ring วงแรกของแอป
- **สูตร**: `Calories = MET × Weight(kg) × Duration(hr)` — MET: วิ่ง 9.8 / ยกเวทหนัก 6.0 / ยกเวทเบา 3.5
- **Heavy vs Light**: ถ้า session มีท่าหลัก SBD (`WorkoutExercise.isMain`) → Heavy 6.0, ไม่งั้น → Light 3.5
- **น้ำหนักตัว**: ดึง `bodyMetrics` ล่าสุด (`latestWeightKg`); ยังไม่กรอก → วงโชว์ 0 + "ใส่น้ำหนักตัวใน Profile" กดไป `/profile`
- **Ring target**: ไม่มีเป้าตายตัว — วงเต็มเทียบกับ **วันที่เผาผลาญมากสุดในสัปดาห์** (แบบเดียวกับ WEEKLY VOLUME · PEAK)
- **รวมวิ่งด้วย**: RunEntry จากหน้า `/runs` (MET 9.8) คำนวณสดรวมเข้ายอดรายวันบน Dashboard
- ไฟล์ใหม่: `lib/calories.ts` (MET + `sessionCalories`/`runCalories`/`latestWeightKg`/`weeklyCalories`) ·
  `features/dashboard/CalorieRing.tsx` (SVG stroke-dasharray) · แก้ `types.ts` (`Session.calories?`) ·
  `useAppStore.finishWorkout` (คำนวณ+บันทึกตอน Finish) · `DashboardPage` (วงบนสุด stats card) ·
  `FinishReview` (เพิ่มช่อง KCAL, grid 3→4 คอลัมน์)
- **ไม่แตะ DB/sync**: calories เก็บ local บน session; Dashboard คำนวณ fallback ให้ session เก่า/sync มา → ไม่มี migration, ไม่กระทบ sync

### 2. Notifications bell หน้า Home (commit 2be34e3)
เปลี่ยนไอคอนขวาบนหน้า Home จาก **Profile (👤) → กระดิ่ง (🔔)** พร้อม badge เลข unread (1, 2 … 9+)
- แตะ → เปิด sheet "Notifications" รวม coach request (Accept/Decline) + แจ้งเตือนทั่วไป (Mark all read) + empty state
- เอา banner แจ้งเตือนกลางหน้า Home ออก (ย้ายเข้า sheet) · Profile ยังเข้าได้ทาง Bottom Nav (มี badge อยู่แล้ว)
- แก้เฉพาะ `DashboardPage.tsx`

### 3. Version indicator หน้า Profile (commit 0a19c81)
ไอคอน ⚡ เล็ก ๆ ล่างสุดหน้า Profile แตะเพื่อโชว์เวอร์ชัน — `Atlaslog v1.0.0 · <commit> · <build date>`
- ฝังตอน build ผ่าน `vite.config.ts` define: `__APP_VERSION__` (จาก package.json) · `__APP_COMMIT__` (git short hash, fallback `VERCEL_GIT_COMMIT_SHA`) · `__APP_BUILD_DATE__`
- ไฟล์: `vite.config.ts` · `src/vite-env.d.ts` (declare globals) · `apps/web/package.json` (0.0.0→1.0.0) · `ProfilePage.tsx`

### verify
`pnpm build` ผ่านทั้ง 3 (113 modules) · สูตรแคลอรีตรวจแล้ว (Heavy 80kg×60min=480 · Light×45min=210 · วิ่ง×30min=392)
· **ยังไม่ได้ click-through e2e** (แอป gate ด้วย Supabase auth รัน headless ไม่ได้)
→ ควรทดสอบ: กรอกน้ำหนักใน Profile → ซ้อมวันมี main lift → Home เห็นวงแคลอรี · วิ่ง /runs → ยอดเพิ่ม · กระดิ่งมี noti โชว์ badge

### ไม่ทำรอบนี้
running calories ไม่ได้เก็บลง RunEntry (คำนวณสดบน Dashboard) · version bump ยัง manual (แก้ package.json เอง)

---

## 2026-07-06 — รอบ 23 (✅ SHIPPED): Running ในโปรแกรม + Main lift ใน Today's session

สองฟีเจอร์: (1) ใส่ **Running** เป็น activity ในวันของโปรแกรมได้ (เช่น Wed = วิ่ง) → โผล่ใน Today's session
แล้วกดไปหน้า `/runs` เลย · (2) การ์ด **Today's session** บน Home ถ้าเป็น Powerlifting แสดง **RPE + น้ำหนัก Main lift**
เป็นตัวเล็กใต้ focus

### ทำอะไร
- **types** `StructuredExercise.type += 'running'`; `sets`/`reps` เป็น optional; เพิ่ม `distanceKm?`/`durationMin?`
  (เป้าหมายวิ่ง ไม่บังคับ) — lifting filter ทุกจุด (`e.type === 'main'|'accessory'`) ข้าม running อัตโนมัติ
- **`rpeTable.ts`** — extract `structuredWeight(ex, oneRMs)` + export `SBD_IDS` (เดิมซ้ำใน WeekDays) ให้ WeekDays + Dashboard ใช้ร่วม;
  **`utils.ts`** เพิ่ม `runTarget(ex)` → "5 km · 30 min"
- **`dayToProgram`** (twelveWeekProgram.ts) — `filter(ex => ex.type !== 'running')` ก่อนแปลง + `ex.sets ?? 0` → running
  ไม่เข้า Logger, ไม่มี divide-by-zero ใน progress bar
- **WeekDays** — DayCard: section "RUNNING" เป็นปุ่ม 🏃 (ชื่อ + เป้าหมาย, กด → `/runs` ผ่าน `onOpenRun`); footer count เพิ่ม "· N run";
  ถ้าวันวิ่งล้วน (`!hasLifts`) ปุ่มหลักเป็น "Go Run" แทน Start · getCalcWeight ใช้ `structuredWeight`
- **DashboardPage** — Today's session: วันวิ่งล้วน = การ์ดทั้งใบ → `/runs` (icon 🏃, "RUN →"); วันเวท = ลิสต์ Main lift
  ใต้ focus (`sets×reps @rpe` + น้ำหนัก accent) เฉพาะ powerlifting (calcRMs = config.oneRMs ?? personalOneRMs); ถ้ามี running ด้วยเพิ่มแถวปุ่มวิ่ง → `/runs`
- **CreateProgramPage** — ปุ่ม "Running" ข้าง Add Exercise → `RunPicker` sheet (label + ระยะ/เวลา ไม่บังคับ) emit
  `{exerciseId:'running', type:'running', distanceKm?, durationMin?}`; รายการท่าแสดง pill "RUN" + `runTarget`
- **excelImport** — `type` รับ `running`; running row ไม่บังคับ sets/reps; เพิ่มคอลัมน์ `distance`/`duration` → distanceKm/durationMin

### ผลกระทบ (จัดการแล้ว)
running ไม่มี sets/reps → optional + filter ออกก่อนถึง Logger/weightOverrides (exerciseId 'running' ไม่อยู่ใน SBD_IDS อยู่แล้ว) ·
customAccessories/AccessoryEdit จัดการเฉพาะ accessory (running แสดงจาก day.exercises เดิมเสมอ) · nested `<button>` เลี่ยงด้วยการเปลี่ยนการ์ด
Today's session (กรณีมีเวท) เป็น `<div>` ครอบปุ่มพี่น้อง · non-SBD main → structuredWeight คืน null โชว์แค่ sets×reps@rpe

### verify
`tsc -b && vite build` ผ่าน (111 modules) + ESLint ผ่าน · **ยังไม่ได้ click-through e2e** (แอป gate ด้วย Supabase auth รัน headless ไม่ได้)
→ ควรทดสอบ: สร้างโปรแกรม + วัน Wed + Running 5km/30min → หน้าโปรแกรมเห็น RUNNING กดไป /runs · Today's session (ถ้าตรงวัน) เห็น main lift + น้ำหนัก

### ไม่ทำรอบนี้
running-only day ไม่ได้ track "done" status ผ่าน Logger (วิ่งบันทึกที่ /runs แยก) · ไม่ auto-prefill ระยะ/เวลาเป้าหมายเข้าฟอร์ม /runs

---

## 2026-07-06 — รอบ 22 (PLANNED): ปรับปรุงการจัดเก็บข้อมูล (data storage hardening)

จากการ audit สถาปัตยกรรมข้อมูลทั้ง 3 ชั้น (Zustand → localStorage → Supabase) พบจุดอ่อนที่ทำข้อมูลผู้ใช้หายได้จริง + ช่องโหว่ RLS + จุดที่จะช้าเมื่อผู้ใช้โต. แบ่งเป็น 3 รอบย่อย A→B→C

### สถาปัตยกรรมปัจจุบัน (สรุป)
- localStorage 3 กล่อง: `atlas:v2` (useAppStore: history เต็ม set-level, workout, bio, bodyMetrics, runs, customExercises) ·
  `atlas:v1:program-progress` (useProgramStore: progress/configs/customAccessories/customPrograms nested เต็ม) ·
  `atlas:v1:sync-queue` (offline queue, payload เต็มซ้ำ)
- Supabase: sessions/custom_programs/program_state เก็บเป็น jsonb blob; body_metrics/runs/exercises columnar
- sync: write-through fire-and-forget, conflict = last-write-wins, login ดึงทุกตาราง overwrite local (guard เฉพาะ program_state)

### รอบ A — กันข้อมูลหาย (client อย่างเดียว, ไม่แตะ DB) — ทำก่อน
1. **version+migrate บน persisted stores** — `useAppStore.ts:189` เคย bump `atlas:v1`→`atlas:v2` โดยไม่มี migrate (user เก่าโดน reset เงียบ, blob v1 ค้าง);
   `useProgramStore.ts:229` ไม่มี version → เพิ่ม `version` + `migrate` ทั้ง 2 stores; ใน migrate อ่าน `atlas:v1` เก่ามา merge แล้วลบทิ้ง
2. **เพิ่ม `session-delete` op** ใน `syncQueue.ts` (ตอนนี้ SyncOp ไม่มี → ลบ session แล้ว login ใหม่ฟื้นคืนชีพ) + ผูก UI ลบ session
3. **flush ก่อน hydrate** — `useAuthStore.loadUserData` ตอนนี้ overwrite history จาก cloud โดยไม่รอ flushQueue → session ที่ซ้อมตอน offline หายจากตา;
   แก้เป็น `await flushQueue()` ก่อน fetch (หรือ merge union-by-id สำหรับ sessions/metrics/runs)
4. **เลิกกลืน error** — `writeQueue` catch{} เงียบตอน quota เต็ม → แจ้งเตือน (toast/flag ใน store) + ใส่ retry cap/backoff ใน flushQueue (ตอนนี้ op fail ถาวรวนไม่จบ)
5. **id ใช้ `crypto.randomUUID()`** แทน `'h'+Date.now()` (ชนกันได้ใน ms เดียว)

### รอบ B — ปิดช่อง RLS + index (SQL ใน Supabase + อัปเดต SUPABASE_SETUP.md)
6. **`shared_programs` SELECT policy** ตอนนี้ `to authenticated using (true)` (SUPABASE_SETUP.md:85-86) → user ที่ login อ่านได้ทั้งตารางรวม share ส่วนตัวของคนอื่น;
   แยกเป็น: public อ่านได้ทุกคน + private อ่านได้เฉพาะ owner + **RPC `security definer` รับ code** สำหรับ import-by-code
   ⚠️ policy นี้เคยเป็นต้นเหตุบั๊ก "import by code not found" (2026-06-22) — ต้อง e2e ทดสอบ import/discover ซ้ำ
7. **เพิ่ม indexes** (ตอนนี้มีแค่ push_subscriptions): `sessions(user_id, date desc)` · `body_metrics(user_id, date)` · `runs(user_id, date)` ·
   `coach_athlete(coach_id, status)` · `coach_athlete(athlete_id)` · `shared_programs(is_public)` partial
8. **เพิ่ม `updated_at` + trigger** ตารางหลัก (เตรียมทางเทียบ conflict; ตอนนี้ program_state ตั้ง client-side แต่ไม่เคยใช้)

### รอบ C — hygiene + ลดโหลด (ทำเมื่อว่าง)
9. **schema เข้า git** — `supabase/migrations/` ที่ CLAUDE.md อ้างไม่มีจริง; `supabase db pull` จาก linked project ให้ rebuild ได้ด้วยคำสั่งเดียว
   (profiles schema ตอนนี้ฝังใน log.md เท่านั้น)
10. **cache exercises 1,324 แถว** (TanStack Query staleTime ยาว / IndexedDB) — ตอนนี้ re-fetch ทุก login เพราะ dbExercises ไม่ persist
11. **โหลด sessions แบบ date-window** (เช่น 6 เดือนล่าสุด + โหลดเพิ่มใน History) — ตอนนี้ดึงหมดทุก login
12. (ถ้าต้อง merge ข้ามอุปกรณ์จริง) แตก `program_state` blob เป็น field-level หรือเทียบ updated_at ก่อน upsert — ตอนนี้ 2 เครื่องทับกันทั้ง blob

### ผลกระทบถ้าไม่ทำ
A: ข้อมูลหาย 4 ทาง (บางทางเกิดแล้ว — v1→v2 ไม่มี migrate) · B: ช่องโหว่ privacy + ช้าเมื่อ data โต · C: rebuild DB ยาก + เปิดแอปช้าลงเรื่อย ๆ

### Verify (ต่อรอบ)
A: seed `atlas:v1` เก่า → เปิดแอป migrate ครบ · จบ workout offline → login → ไม่หาย · ลบ session → relogin → ไม่ฟื้น · build+lint ผ่าน
B: query `shared_programs` ตรงด้วย user อื่น → เห็นเฉพาะ public · import by code + Discover ยังทำงาน (e2e 390px)
C: cold load รอบ 2 ไม่ fetch exercises ซ้ำ (network tab)

### ไฟล์หลัก
`useAppStore.ts` · `useProgramStore.ts` · `useAuthStore.ts` · `syncQueue.ts` · `SUPABASE_SETUP.md` + SQL Editor · ภายหลัง `supabase/migrations/`

---

## 2026-07-02 — รอบ 21 (✅ SHIPPED, deploy main): แก้ไขโปรแกรม (Edit custom program)

creator/admin แก้โปรแกรม **ในคลังตัวเอง** (source manual/excel) ได้: type, เพิ่ม/ลด/แก้วัน+ท่า, ชื่อ, จำนวนสัปดาห์.
**client-only** (แก้ของ user คนอื่นข้ามบัญชี = นอกขอบเขต). built-in + coach-assigned (source coach) = แก้ไม่ได้

### ทำอะไร (reuse CreateProgramPage เป็น edit mode)
- **`useProgramStore.updateCustomProgram`** — upsert (id เดิม) + **prune** `progress`/`customAccessories` ของ week/day ที่หายไป
  (คงของวันที่ยังอยู่) + คำนวณ `config.endDate` ใหม่จากจำนวนสัปดาห์ (drop config ถ้ากลายเป็น weekly)
- **CreateProgramPage** — edit mode เมื่อเปิด `/programs/:programId/edit` ของ custom program ตัวเอง: prefill
  name/focus/weeks/days(**คง id**)/type, ซ่อน VISIBILITY, ปุ่ม "Save changes" → updateCustomProgram; วันใหม่ gen id ใหม่ (ไม่ positional) → วันเดิม progress ไม่หาย
- **router** `/programs/:programId/edit` (ก่อน `:programId`)
- ปุ่ม **Edit** (ดินสอ) ใน ProgramOverviewPage header + ProgramsPage card — โชว์เมื่อ editable (`isCoach||isAdmin` && อยู่ใน customPrograms && source≠coach)
- note ใน edit: "การแก้ไม่กระทบสำเนาที่แชร์/มอบหมายไปแล้ว · วันที่ลบจะล้าง progress ของวันนั้น"

### ผลกระทบ (วิเคราะห์ + จัดการแล้ว)
progress/accessory key เป็น id → **คง id วันเดิม** progress ไม่หาย, วันที่ลบ prune ทิ้ง · endDate คำนวณใหม่ · type general↔pl ไม่ loss ·
`shared_programs`/coach-assigned = snapshot อิสระ แก้ต้นฉบับไม่กระทบ (ต้อง share/assign ใหม่) · History (Session snapshot) ไม่กระทบ

### e2e verified (390px, coach.test) — 0 console errors, build+lint ผ่าน
Edit prefill ครบ · rename → overview อัปเดต+persist · ลบวัน → prune save สะอาดไม่ crash · built-in ไม่มีปุ่ม Edit + `/edit` redirect

### ไม่ทำรอบนี้
admin แก้ของ user อื่น (cross-user/edge fn) · ไม่ auto-อัปเดตสำเนาที่ share/assign แล้ว · ไม่ทำ versioning/undo

---

## 2026-07-02 — รอบ 20 (✅ SHIPPED, deploy main): General weekly routine (ไม่ใส่ Week = ไม่ต้อง setup วันเริ่ม/จบ)

สร้างโปรแกรม **General** โดยเว้นช่อง WEEKS ว่าง → โปรแกรม `weekly` (1 สัปดาห์วนซ้ำ) → **ไม่ต้องตั้งวันเริ่ม/จบ** +
เข้าโปรแกรมแล้วเห็น **วันซ้อมรายวัน (DayCard + Start) ทันที** ไม่ผ่าน Setup/รายการสัปดาห์.
**Powerlifting ไม่เปลี่ยน** — ยังต้องใส่ WEEKS + Setup (วันเริ่ม/จบ + 1RM) เสมอ (weekly ใช้ได้เฉพาะ General)

### ทำอะไร
- **types** `StructuredProgram.weekly?: boolean`
- **CreateProgramPage** — WEEKS default ว่าง; `isWeekly = programType==='general' && weeks ว่าง`; General ว่าง = weekly (totalWeeks 1),
  ใส่เลข = periodized; **Powerlifting ว่าง = canSave false** (บังคับใส่, ไม่มีทางเป็น weekly). helper text แยกตาม type
- **WeekDays.tsx (ใหม่)** — ยก `DayCard`+`StatusBadge`+`SBD_IDS`+`handleStart`(weightOverrides/dayToProgram/customAccessories/startWorkout)+
  `calcRMs`(config?.oneRMs ?? personalOneRMs)+accessory edit ออกจาก WeekDetailPage → reuse ทั้ง WeekDetailPage + weekly overview
- **WeekDetailPage** — refactor เหลือ header + `<WeekDays>` + week-nav (พฤติกรรมเดิมเป๊ะ)
- **ProgramOverviewPage** — ถ้า `weekly` → ซ่อน config/Setup/ProgressSummary/รายการสัปดาห์/ปุ่ม Settings, โชว์ "TRAINING DAYS" + `<WeekDays week={weeks[0]}>`; ไม่ weekly = เดิม
- **ProgramsPage** — การ์ด weekly โชว์ badge "WEEKLY" + ซ่อน progress bar รายสัปดาห์

### e2e verified (390px, coach.test) — 0 console errors, build+lint ผ่าน
General เว้น WEEKS → overview เห็น TRAINING DAYS + DayCard ทันที (ไม่มี Setup) · Start → Logger ·
Powerlifting เว้น WEEKS → Create disabled · **Regression** built-in 12-week: รายการ 12 สัปดาห์ + Setup + Progress ครบเหมือนเดิม

### ไม่ทำรอบนี้
weekly ไม่โผล่เป็น active program บน Dashboard (activeProgramInfo วนเฉพาะโปรแกรมที่มี config) — ผู้ใช้ขอเฉพาะหน้าโปรแกรม; ทำเพิ่มภายหลังได้ ·
weekly powerlifting น้ำหนักใช้ Personal 1RM จากโปรไฟล์ (ไม่ตั้งก็โชว์แค่โครงท่า)

---

## 2026-07-02 — รอบ 19 (✅ SHIPPED, merge main `d704ee8` + edge redeploy): Coach assign โปรแกรมให้ athlete

โค้ช assign โปรแกรมจากคลังตัวเองให้ลูกเทรน (active link) → โผล่ใน MY PROGRAMS ของลูกเทรน + แจ้งเตือน (in-app + push)

### ทำอะไร (reuse ล้วน — **ไม่มีตาราง/SQL ใหม่**)
- **Edge** `supabase/functions/coach/index.ts` — action ใหม่ `assign-program`: verify `coach_athlete` active →
  clone program (`id='assigned-'+ts`, `source:'coach'`, `assignedBy`/`assignedByEmail`) → `insert` เข้า
  `custom_programs` ของ athlete (service_role) → notification `program_assigned` + `sendPushToUser` (non-fatal)
- **API** `coachApi.ts` — `assignProgram(athleteId, program)` (ผ่าน `call()` invoke 'coach')
- **Coach UI** `AthleteDetailPage.tsx` — ปุ่ม "Assign" + `AssignProgramSheet` (list `STRUCTURED_PROGRAMS` + `customPrograms` ของโค้ช) → เลือก → assign → refetch; badge ASSIGNED บนโปรแกรม source==='coach'
- **Athlete UI** — `DashboardPage.notificationText` case `program_assigned`; `ProgramsPage` badge **FROM COACH** (source==='coach'); flow Setup→Start เดิมใช้ได้ทั้งหมด
- **Types** `StructuredProgram.source += 'coach'` + `assignedBy?`/`assignedByEmail?` (jsonb, ไม่ migrate)

### Deploy
- โค้ด: merge main (`d704ee8`) → Vercel auto-deploy
- Edge: `npx supabase login --token <...>` → `npx supabase functions deploy coach --project-ref rhilcsfhibymgyoaltem`
  (bundle `_shared/push.ts` ให้อัตโนมัติ; ไม่ต้อง Docker/SQL). **บทเรียน:** อย่ารัน `npx supabase` หลายตัวพร้อมกัน → EBUSY (แย่งล็อก binary ในแคช); login แบบ `--token` เลี่ยง browser ค้าง

### e2e verified (390px, coach.test + athlete.a)
coach assign 12-week → PROGRAMS (3)→(4) + ASSIGNED · athlete relogin → dashboard banner
"coach.test… ส่งโปรแกรม "12 Weeks SBD Peaking" ให้คุณ" + MY PROGRAMS badge FROM COACH (Not started) · 0 console errors · build+lint ผ่าน

### ไม่ทำรอบนี้
ไม่มี accept/reject (assign = เพิ่มเข้า library เลย, athlete ลบเองได้) · โค้ชไม่ pre-set startDate/1RM · ไม่ realtime (โผล่ตอน refresh/relogin)

---

## 2026-07-01 — รอบ 18 (PLANNED, ยังไม่ลงมือ): Web Push — deploy/verify Part A + Part B (cron เตือนวันซ้อม)

รอบ 15 เขียน **Web Push Part A** ครบ (build ผ่าน) แต่ยังไม่ deploy/verify; **Part B (เตือนวันซ้อมอัตโนมัติ) ยังไม่ทำ**

> 📝 แก้ความเข้าใจเดิม: โน้ตเก่าเขียน "free tier ไม่มี cron" — **ไม่จริง** Supabase มี **pg_cron + pg_net** ใช้ได้ทุก tier → Part B ทำได้

### Part A — Deploy + Verify (push เมื่อมี event: coach link/accept)
**A1. เจ้าของทำใน dashboard (checklist §2i):**
1. รัน SQL §2i (สร้าง `push_subscriptions` + RLS own-row + index + `program_state.reminder_opt_in`)
2. `supabase secrets set VAPID_JSON='<vapid-secret.local>'` + `CRON_SECRET='<สุ่มยาว>'`
3. `supabase functions deploy send-push` + `supabase functions deploy coach`
4. เพิ่ม `VITE_VAPID_PUBLIC_KEY` (จาก `apps/web/.env.local`) ใน Vercel → redeploy
   (`vapid-secret.local` repo root มี keypair แล้ว, public key อยู่ใน .env.local แล้ว)

**A2. Verify (หลัง A1):** subscribe บน Chrome → มี row ใน `push_subscriptions` + `reminder_opt_in=true`;
event push จาก coach (add-athlete/accept) ระหว่าง 2 บัญชี เด้งจริง (title/body/คลิกเปิด url); manual
`POST /send-push` (header `x-cron-secret`) เด้ง; iOS ต้อง Add-to-Home-Screen ก่อน; unsubscribe→row หาย, endpoint ตาย→auto-prune(404/410)

### Part B — Cron เตือนวันซ้อม (โค้ดใหม่ + owner enable)
**แนวคิดหลัก:** โครงสร้างโปรแกรม built-in (12-week) อยู่ใน JS ฝั่ง client เท่านั้น (edge/Deno เข้าไม่ถึง) →
ให้ **client คำนวณวันซ้อม** เก็บเป็น weekday-set ใน `program_state`, edge แค่เช็ค "วันนี้ตรงไหม" (ครอบคลุม built-in+custom)

- **B1. Client** — DB: `alter table program_state add column reminder_days text[] default '{}';` (เช่น `{Mon,Tue,Thu,Sat}`).
  reuse logic `DashboardPage.tsx:140` (`todayReminder`) + `activeProgramInfo` (`:118-137`) → helper `activeTrainingWeekdays()`
  (distinct `day.dayOfWeek` ของ current week). upsert `{user_id, reminder_days}` (แพตเทิร์น `setReminderOptIn` `pushApi.ts:53`,
  ไม่ชน column อื่น) เมื่อเปิด toggle / active program/progress เปลี่ยน
- **B2. Edge** `supabase/functions/send-reminders/index.ts` — auth `x-cron-secret` + service_role (แพตเทิร์น `send-push`);
  logic: `today` = weekday ICT (UTC+7) → `program_state.select(user_id,reminder_days).eq(reminder_opt_in,true)` →
  ถ้า `today ∈ reminder_days` → `sendPushToUser(admin, user_id, {title:'ถึงเวลาซ้อม 💪', url:'/', tag:'reminder'})`
  (reuse `_shared/push.ts` มี prune แล้ว)
- **B3. Cron (เจ้าของ enable, เพิ่มใน §2i)** — เปิด `pg_cron`+`pg_net` → job รายวัน **01:00 UTC = 08:00 ICT**:
  `select cron.schedule('daily-training-reminders','0 1 * * *', $$ select net.http_post(url:='<proj>.supabase.co/functions/v1/send-reminders', headers:=jsonb_build_object('x-cron-secret','<CRON_SECRET>','Content-Type','application/json'), body:='{}'::jsonb); $$);`

### ไฟล์ (Part B)
ใหม่ `supabase/functions/send-reminders/index.ts`; แก้ `apps/web/src/lib/pushApi.ts` (หรือ `lib/reminderSchedule.ts` ใหม่),
`features/dashboard/DashboardPage.tsx` หรือ `store/useProgramStore.ts` (trigger sync reminder_days), `SUPABASE_SETUP.md` §2i (column + cron).
reuse: `_shared/push.ts`, `send-push/index.ts` (แพตเทิร์น auth/client), DashboardPage activeProgramInfo/todayReminder

### Verify (Part B)
1. build+lint ผ่าน 2. เปิด toggle → `program_state.reminder_days` ตรงวันซ้อม active program 3. ยิง `POST /send-reminders`
ตรงๆ วันซ้อม→ได้ push, วันพัก→ไม่ได้ 4. ตั้ง cron → เช็ค `cron.job_run_details` + push เช้าถัดไป 5. opt-in=false / ไม่มี active program → ไม่ push

### ข้อควรระวัง
- Timezone สมมติทุกคน ICT (UTC+7) — cron ยิงเวลาเดียว; ถ้ามี user ต่าง tz ต้องเก็บ tz ต่อ user (นอก scope)
- ไม่เช็ค "ซ้อมเสร็จยัง" (nudge ตอนเช้าก่อนซ้อม); weekday-set ไม่ผูก week-specific/done-state
- Part A ต้อง deploy ก่อน Part B ถึง verify push ได้ (ใช้ pipeline push เดียวกัน)

---

## 2026-07-01 — รอบ 17 (✅ SHIPPED, merge main `a5a3fb7` → Vercel): EXERCISES Library dataset migration

ขยาย Library จาก **19 ท่า** hardcode (`data.ts`) → **19 builtin (local) + 1,324 ExerciseDB (`db-<id>`) + custom**
เก็บใน Supabase table `exercises` พร้อมคำอธิบายทีละขั้น (steps). ต้นทาง `hasaneyldrm/exercises-dataset` (ExerciseDB v1).

### ทำจริง (4 phase A→B→C→D)
- **A. ETL** `scripts/build-exercises.mjs`: อ่าน `data/exercises.json` (clone มาไว้ scratchpad) → เขียน
  `supabase/seed/exercises.seed.sql` + `exercises.seed.part01..14.sql`. map `body_part`→กลุ่ม (+`Other`),
  Title-Case equipment, `db-<id>`, ใช้ `instruction_steps.en`, `media_id`→`gif_path`.
- **B. DB** `SUPABASE_SETUP.md §2j`: table `exercises` (id,name,muscle_group,equipment,target,
  secondary_muscles[],instructions[],gif_path) + RLS `select to authenticated using(true)`. เจ้าของรัน SQL +
  seed 14 ไฟล์ใน SQL Editor. **ไม่ seed 19 builtin** (อยู่ local แล้ว) → table = 1,324 แถวล้วน.
- **C. Types/data** ขยาย `Exercise` (target/secondaryMuscles/instructions/gifPath optional); เพิ่ม `'Other'`
  ใน MUSCLE_GROUPS + สีใน muscleColor; **`DB_EXERCISES` registry** (คู่ขนาน CUSTOM_EXERCISES) + `exerciseGifUrl()`;
  `getExercise`/`allExercises` รวม db; fetch ใน `loadUserData` (paginate).
- **D. UI** LibraryPage: incremental render (50/หน้า + IntersectionObserver) + GIF thumbnail (fallback icon) +
  คลิก→ route `/library/:exerciseId` (`ExerciseDetailPage` ใหม่: GIF/steps/target/secondary, fetch full-row เอง);
  SwapSheet/AccessoryEditSheet/CreateProgramPage ได้ชุดเต็มผ่าน `allExercises()` + cap 80 + hint; attribution.

### ต่างจากแผนเดิม (+เหตุผล)
- fetch ใช้ **load-on-init + Zustand registry** ไม่ใช่ TanStack Query — `getExercise()` เป็น sync ใช้ทั่วแอป
  ต้องมี registry พร้อมก่อน render (loadUserData await ก่อน initialized).
- list ใช้ **incremental render** ไม่เพิ่ม react-window.
- table เก็บเฉพาะ 1,324 (ไม่ seed builtin ซ้ำ).

### 🐛 bug/ข้อจำกัดที่เจอตอน verify (แก้แล้ว)
- **PostgREST cap 1000 แถว/req** → `.select()` ได้แค่ 1000 → `fetchAllExercises()` (useAuthStore) วน `.range()` ดึงครบ.
- **SQL Editor paste limit ~120KB** → seed แตกเป็น 14 ไฟล์ (100 แถว/ไฟล์). ไฟล์รวมไว้ใช้ psql/CLI. (error `relation "a"` = paste ถูกตัดกลางแถว)
- **ExerciseDetailPage** ต้อง fetch full-row (`select *`) เอง เพื่อให้ hard-load ทำงาน (registry ยังไม่ warm).

### ⚠️ GIF ปิดไว้ (deferred) — **เปิดกลับแล้วใน รอบ 54 (2026-10-14)** ดูสาเหตุ + checklist ที่นั่น
CDN `static.exercisedb.dev` = **NXDOMAIN ทั้งโลก** (ตอนนั้น — ข้อสรุปเกินหลักฐาน, host resolve ได้อีกครั้งใน 2026-10-14) (host ฟรีของ ExerciseDB ตายแล้ว; แม้แต่ API `oss.exercisedb.dev`
ก็คืน URL ที่ชี้ไป host ตาย; cloudfront เก่าก็ตาย). `exerciseGifUrl()` คืน null ผ่าน `const MEDIA_HOST = ''` ใน `utils.ts`
— แก้สตริงนี้เพื่อเปิดกลับถ้าเจอ host ที่ใช้ได้. `gif_path` (=media_id) เก็บใน table/registry พร้อมแล้ว. UI fallback ไอคอน.

### verify (390px, Playwright) — ผ่าน, 0 console errors
Library 1363, filter ทุกกลุ่ม (รวม Other 31), incremental scroll, detail page `db-0001` โชว์ steps/target/secondary,
regression 12-week SBD (Back Squat 137.5 / Bench 90 / Deadlift 150 คำนวณจาก 1RM ถูก, ไม่ทับ ID เดิม). build+lint ผ่าน.

### ไม่ทำรอบนี้
- GIF (host ตาย), ไม่แปล instructions เป็นไทย, ไม่ host รูปเอง, ไม่รวม 19 ท่าเดิมเข้า dataset

---

## 2026-06-26 — รอบ 16: muscle group ในหน้า Create Program (Add Exercise)

แก้ไฟล์เดียว `apps/web/src/features/programs/CreateProgramPage.tsx` (ใช้ helper เดิม getExercise/muscleColor/allExercises)
1. **chips กรองตามกล้ามเนื้อ** ([All][Chest][Back][Legs][Shoulders][Arms][Core]) ใต้ search bar — chip ที่เลือกใช้สี `muscleColor`
2. **จัดกลุ่ม list ตามกล้ามเนื้อ** ใน picker — หัวข้อ sticky + จุดสี, จัดกลุ่มจาก filtered คงลำดับ
3. **โชว์ muscle group ในแถวท่าที่เพิ่มลงวัน** (WEEK TEMPLATE) ใต้ชื่อท่า — ดึงสดจาก `getExercise(exerciseId).group` (ไม่แก้ data model)
- ไม่แตะ `AccessoryEditSheet` (picker คล้ายกัน — ทำให้เหมือนกันทีหลังได้)
- Playwright หลุด session นี้ → ทดสอบแค่ build/lint

---

## 2026-06-26 — รอบ 15: Phase 5 Part A — Web Push (VAPID) foundation + event push

ทำเฉพาะ Part A (PWA + push พื้นฐาน + event push, ไม่ใช้ cron) — Part B (เตือนวันซ้อม scheduled) รอบหน้า

### โค้ด (build+lint ผ่าน)
- **PWA:** `public/manifest.webmanifest`, ไอคอน PNG (192/512/maskable + apple-touch-icon) gen จาก favicon.svg
  ด้วย `scripts/gen-icons.mjs` (sharp, devDep), แก้ `index.html` head (manifest/theme-color/apple-touch/apple-meta)
- **Service worker:** `public/sw.js` (push + notificationclick), register ใน `main.tsx`
- **VAPID:** gen P-256 ด้วย Node Web Crypto → public key ใน `apps/web/.env.local` (`VITE_VAPID_PUBLIC_KEY`),
  private/keypair ใน `vapid-secret.local` (gitignored) ไว้ set เป็น edge secret `VAPID_JSON`
- **DB:** `push_subscriptions` table + `program_state.reminder_opt_in` (SQL section 2i ใน SUPABASE_SETUP.md)
- **Client:** `lib/pushApi.ts` (subscribe/unsubscribe/support+iOS detection) + toggle "Push reminders" ใน Profile PREFERENCES
  (states: unsupported / iOS-ต้อง-install / permission-denied / on-off)
- **Edge:** `_shared/push.ts` (sendPushToUser ผ่าน `jsr:@negrel/webpush`, prune 404/410) + `send-push` fn
  + ผูก push เข้า 3 จุดใน `coach/index.ts` (resolve-link/add-athlete/respond-link accept)

### ⛔ ค้าง — เจ้าของต้องทำใน dashboard (ดู SUPABASE_SETUP.md §2i)
1. รัน SQL section 2i ใน Supabase
2. `supabase secrets set VAPID_JSON='<vapid-secret.local>'` + `CRON_SECRET='<สุ่ม>'`
3. `supabase functions deploy send-push` + `supabase functions deploy coach`
4. เพิ่ม `VITE_VAPID_PUBLIC_KEY` ใน Vercel env → redeploy
5. ทดสอบ push บน Chrome (DevTools Push) / Android / iOS (ต้อง Add to Home Screen ก่อน)

> Playwright MCP หลุด session นี้ → ทดสอบแค่ build/lint, ยังไม่ได้ verify push บน browser จริง

---

## 2026-06-26 — รอบ 14: stable React keys + DateField คืนปฏิทิน (คง dd/mm/yyyy)

### A. Stable React keys (กัน element จับคู่ผิดตอนลบ/สลับกลางลิสต์)
- เพิ่ม `id?: string` (optional, backward-compat) ใน `WorkoutSet`/`WorkoutExercise`/`StructuredExercise` (`packages/shared/src/types.ts`)
- generate id ตาม convention เดิม `'<prefix>'+Date.now()` (+index กันชนใน map): `useAppStore` startWorkout (`we…`/`ws…`),
  addExerciseToWorkout, LoggerPage `addSet` (`ws…`), AccessoryEditSheet `addExercise` (`ax…`)
- เปลี่ยน key: LoggerPage exercise chips `key={e.id??i}`, set rows `key={s.id??i}`; AccessoryEditSheet `key={ex.id??i}`
- **บั๊กจริง = AccessoryEditSheet** (มี `remove(idx)` ลบกลางลิสต์); Logger เป็น defensive (ปัจจุบัน append อย่างเดียว)
- WeekDetailPage (read-only) ไม่แก้ (นอกขอบเขต)

### B. DateField คืนปฏิทิน native + คง dd/mm/yyyy
- เขียน `components/DateField.tsx` ใหม่ (Props เดิม → caller 4 จุดไม่ต้องแก้): native `<input type=date>` opacity:0 ทับด้านบน
  (tap → เปิดปฏิทิน OS เหมือนเดิม) + ชั้นข้อความ `formatDMY` โชว์ dd/mm/yyyy ด้านหลัง + `IconCalendar` (เพิ่มใหม่ใน icons)
- `showPicker()` ใน onClick (try/catch) เป็นของแถมเดสก์ท็อป; `colorScheme:'dark'` ให้ปฏิทินเข้าธีม
- ทิ้ง dropdown 3 ช่องเดิม (select/pad/daysInMonth/years/emit/useMemo)
- ทดสอบ: build+lint ผ่าน (Playwright MCP หลุด session นี้ → manual/device verify ตอนใช้งานจริง)

---

## 2026-06-26 — รอบ 13: sync queue ผูก user-id (กันเขียนข้ามบัญชีบนเครื่องร่วม)

**บั๊ก:** `QUEUE_KEY` เป็น global ไม่ผูก user → A enqueue op ตอน offline, sign out, B login → `flushQueue`
เขียน op ของ A ลงบัญชี B (ข้อมูล corrupt)

**แก้ (`lib/syncQueue.ts`):**
- เปลี่ยน queue จาก `SyncOp[]` → `QueueEntry[]` = `{ userId: string|null; op: SyncOp }`
- `enqueue(op, userId)` ติด userId ทุก op (จาก `attempt()` ที่รู้ id, หรือ `null` ตอนไม่มี session)
- `flushQueue`: เขียนเฉพาะ entry ที่ `userId === currentId` หรือ `userId === null` (legacy/unowned = ของ user ปัจจุบัน);
  entry ของ user อื่น **เก็บไว้ในคิว ไม่ทิ้ง** → เจ้าของ login มาเองค่อย flush
- program-state dedup เป็น per-user (A/B มี snapshot แยกกันได้)
- migration: queue เก่า (bare `SyncOp` ไม่มี `.op`) → map เป็น `{ userId: null, op }` อัตโนมัติ

**ทดสอบ:** build+lint ผ่าน + logic test 9/9 (scratchpad: migration, cross-account guard,
rightful-owner flush, unowned→current, per-user dedup) — Playwright e2e ทำไม่ได้รอบนี้ (MCP หลุด)

## 2026-06-26 — ปิด gap: Coach RLS isolation e2e (athlete.b ตัวจริง) ✅ 8/8

ค้างจาก Phase 4: เคยทดสอบ RLS isolation ด้วยวิธี unlink เพราะสร้าง athlete.b ไม่ได้ (email rate limit)
- สร้าง athlete.b ผ่าน signup REST endpoint (rate limit รีเซ็ตแล้ว) → admin (owner) confirm ใน /admin
- **ทดสอบแบบ API-level ล้วน** (`scratchpad/rls-test.mjs`, node + REST + edge fn `coach`) — ไม่ต้องใช้ browser:
  athlete.b insert session → ISOLATION (coach อ่านไม่ได้ 0 rows) → resolve-link → LINKED (coach อ่านได้ 1 row)
  → unlink → RE-ISOLATION (0 rows) → cleanup. ผ่านครบ 8/8
- พิสูจน์ policy `coach reads athlete sessions` (user_id IN active coach_athlete) ทำงานถูกทั้งเปิด/ปิด access

---

## 2026-06-26 — รอบ 12: date `DD/MM/YYYY` (ค.ศ.) ทั้งแอป + bug fixes

ปี = **ค.ศ.** (Gregorian, `getFullYear()`) — ไม่แปลงเป็น พ.ศ. ตามที่ผู้ใช้เลือก

### A. Date format `-` → `/` (DD/MM/YYYY) ทั้งระบบ
- `utils.ts`: `formatDMY()` → `DD/MM/YYYY`, `formatDM()` → `DD/MM` (เปลี่ยน separator `-` → `/`)
- ยุบ `formatDate()` ที่เขียนซ้ำใน `ProgramOverviewPage`, `ProgramSetupSheet`, `ImportProgramSheet`
  → ใช้ `formatDMY` ตัวกลางแทน (DRY)
- History card คงดีไซน์เลขวันใหญ่ + weekday + หัวข้อกลุ่ม "MONTH YEAR" (เป็น idiom ปฏิทิน ไม่ใช่ date-text)

### B. Bug fixes (จาก audit 3 agent: date/time, store/sync, UI flows)
1. **BMR เพี้ยน** — `energy.ts` calcBMR ใช้ Katch-McArdle แม้ %ไขมัน >100/<0 → lean mass ติดลบ
   → gate `bodyFat > 0 && bodyFat < 100` (ไม่งั้น fall through ไป Mifflin)
2. **General program โชว์ 1RM ปลอม** — ProgramOverviewPage banner โชว์ `S0 B0 D0` สำหรับโปรแกรม general
   → ซ่อนคอลัมน์ 1RM เมื่อ `programType === 'general'`
3. **input ไม่มีขอบเขต** — เพิ่ม min/max: Fat 0–100, Weight 0–500, Muscle 0–200, height 0–300, 1RM 0–1000 (+clamp ≥0)
4. **endDate off-by-one (timezone)** — ProgramSetupSheet/ImportProgramSheet parse `YYYY-MM-DD` เป็น UTC
   แล้ว format กลับผ่าน UTC → คลาดวันใน TZ บางโซน (UTC+7 ไม่กระทบ) → คำนวณด้วย local date components

### C. Native date picker → custom DateField (dd/mm/yyyy ค.ศ.)
- ปัญหา: `<input type=date>` แสดงตาม locale browser (en-US = mm/dd/yyyy) override ไม่ได้
- สร้าง `components/DateField.tsx` — 3 dropdown (วัน/เดือน/ปี) เรียง DD/MM/YYYY เสมอ, ปี ค.ศ., รองรับ min/max + clamp วันตามเดือน
- แทนทุกจุด: RunsPage (LOG A RUN), ProfilePage (BIRTH DATE — แยกเต็มแถว), ProgramSetupSheet + ImportProgramSheet (START DATE)
- e2e (Playwright 390px athlete.a): Runs DATE = 26/06/2026, Bio BIRTH DATE = 15/03/1995 เรียง dd/mm/yyyy ถูกต้อง, 0 console errors

### รายงานบั๊กที่ "ไม่แก้รอบนี้" (ต้อง e2e เต็มก่อน — เสี่ยง)
- sync queue ไม่ผูก user-id → ถ้าสลับบัญชีบนเครื่องเดียวตอน offline อาจ sync ข้ามบัญชี (architectural)
- index-based React keys ใน LoggerPage/AccessoryEditSheet (กระทบเฉพาะตอน reorder)
- false positives ที่เช็คแล้วไม่ใช่บั๊ก: trend NaN (มี guard `length>=2`), RPE/sets-reps มี fallback guard

---

## 2026-06-25 — ปิดงานรอบ 11: SQL 2h + e2e เต็ม + commit/deploy (`3632ef8`)

> เก็บงานค้าง 4 ข้อของรอบ 11 จนจบ → push `main` → Vercel auto-deploy

### 1. แก้ UI bug "Save bio popup โดน bottom nav บัง" — เจอ root cause จริง (ไม่ใช่ z-index)
`.screen-enter` ใช้ `animation: slidein .25s ease both` → fill-mode `forwards` ทำให้ค้าง
`transform: translateY(0)` ถาวร → ทุก element ที่มี non-`none` transform จะกลายเป็น **containing block**
ของ `position:absolute/fixed` descendant → `.sheet-backdrop { inset:0 }` เลยอ้างอิงกับ `.atlas-screen`
(ตัวที่ scroll) แทน `.atlas-app` → backdrop ถูกจำกัดอยู่แค่ส่วนจอที่เห็น ไม่คลุมทั้งแอป → bottom nav โผล่ใต้ปุ่ม
- **แก้:** `index.css` เปลี่ยน `.screen-enter` เป็น `… ease backwards;` (สถานะ rest = translateY(0)/opacity 1
  เหมือนเดิมเป๊ะ แต่ไม่ค้าง transform หลัง animation จบ) + เพิ่ม `maxHeight: '92%'` + `overflowY: auto`
  ใน bio sheet กันยาวเกินจอเตี้ย
- verify (Playwright 390px): ทั้ง 1RM popup และ bio popup คลุมเต็มจอ, ปุ่ม Save อยู่ล่างสุด, nav ไม่โผล่

### 2. รัน SQL section 2h — ✅ ผู้ใช้รันใน Supabase (`rhilcsfhibymgyoaltem`, "Success. No rows returned")

### 3. e2e เต็ม (Playwright 390px) — ✅ ผ่าน
- **bio sync cross-device:** save bio → POST `program_state` **200** (ก่อนรัน SQL = 400) → reload pull จาก cloud
  → TDEE 2555→2703 (activity ×1.465→×1.55) · 0 console errors
- **date format:** History (`JUNE 2026` + tile `23 TUE` = label จัดกลุ่ม คงเดิมตามดีไซน์) · ProgramOverview
  START `10-06-2026` / END `02-09-2026` + week range `10-06 – 16-06` · WeekDetail range DD-MM
- **coach dashboard (coach.test เปิด athlete.a):** list row `● 2 days ago · 6 this wk · 15.9k` · Adherence (6/2 +
  6-week volume chart) · Body&Energy (น้ำหนัก/bodyFat + **BMR 1744 / TDEE 2703**) · Strength (**SBD 540**)
  → **พิสูจน์ว่า coach อ่าน bio/1RM ของลูกศิษย์ผ่าน RLS policy ใหม่ของ SQL 2h ได้จริง**
- **Excel general import:** สร้างไฟล์ทดสอบ `program_type=general` → import → WeekDetail แสดงท่า **ไม่มี kg** (ไม่คำนวณน้ำหนัก)
- **Strength-card gate:** show-path e2e ผ่าน; hide-branch (`programs.every general && !oneRMset`) code-verified

### 4. 🐛 bonus fix ที่เจอตอน e2e
**Setup Program (ImportProgramSheet + ProgramSetupSheet) บังคับกรอก 1RM แม้โปรแกรมเป็น general** →
ปุ่ม "เริ่มโปรแกรม" disabled, เริ่มไม่ได้ทั้งที่ general ไม่ใช้ 1RM. **แก้:** เช็ค `programType==='general'`
→ ซ่อน 1RM inputs + เปลี่ยน copy เป็น "เลือกวันเริ่มต้น…" + `isValid` ขอแค่ `startDate` + `oneRMs` fallback `|| 0`

### 5. commit + deploy — ✅
- `pnpm build` ผ่าน · `pnpm lint` สะอาด · `grep -ri service_role apps/web/dist` = 0
- commit `3632ef8` บน `main` (22 files, +787/−58, ไฟล์ใหม่ `lib/energy.ts`) → push → Vercel auto-deploy

### ⚠️ ข้อจำกัด/หมายเหตุ
- **RLS isolation เต็มยังเทสไม่ได้** — `athlete.b` ไม่เคยถูกสร้าง (email rate limit, ดู TEST_ACCOUNTS.md).
  policy ใหม่ใช้ subquery `status='active'` แบบเดียวกับ sessions/programs ที่ผ่าน isolation รอบ 6–7 มาแล้ว
- **native `<input type=date>` ใน Setup โชว์ MM/DD/YYYY** ตาม browser locale (headless = en-US) — คุมจากแอปไม่ได้
  (อยู่นอกขอบเขต date-format text ของรอบนี้); ค่า END DATE ที่แอป render เองยังเป็น DD-MM-YYYY ถูกต้อง
- **prod retest บน Vercel ยังไม่ได้ทำ** (deploy เพิ่ง trigger) — งานค้างข้อเดียวถ้าต้องการ

---

## 2026-06-24 — รอบ 11: BMR/TDEE + Coaching dashboard + date format (DD-MM-YYYY)

> สถานะ: **โค้ดเสร็จ (build+lint ผ่าน, service_role ไม่หลุด dist) + ทดสอบ local ฝั่ง client ผ่านบางส่วน**
> ⛔ **ยังไม่ได้รัน SQL section 2h + ยังไม่ได้ e2e coaching dashboard เต็ม + เจอ UI bug 1 จุด** (ดู "ต้องทำต่อ")

### A. Date format → `DD-MM-YYYY` ทั้งระบบ
- `utils.ts`: เพิ่ม `formatDMY()` (DD-MM-YYYY) + `formatDM()` (DD-MM, สำหรับ range); `formatDate()` คงป้ายสัมพัทธ์
  (TODAY/YESTERDAY/N DAYS AGO) แต่ fallback วันที่จริง → DD-MM-YYYY; `getDayOfWeek()` header → `WEDNESDAY · 24-06-2026`
- แก้ en-GB formatters → DD-MM-YYYY ใน `ProgramOverviewPage`, `ProgramSetupSheet`, `ImportProgramSheet`, `WeekDetailPage` (range ใช้ DD-MM)
- คงไว้: HistoryPage section header (`JUNE 2026`) + calendar tile (เลขวัน+weekday) = label จัดกลุ่ม ไม่ใช่วันที่เต็ม

### B. BMR / TDEE (Phase 1–3)
- **types.ts:** `Sex`, `ActivityLevel` (6 ระดับ), `UserBio {sex,heightCm,birthDate,activityLevel}`, `EnergyResult`;
  `ProgramStateSnapshot` += `bio?` + `personalOneRMs?`
- **`lib/energy.ts` (ใหม่):** `calcLBM`, `calcAge` (จากวันเกิด), `calcBMR` (**Katch-McArdle ถ้ามี bodyFat / Mifflin-St Jeor fallback**),
  `calcEnergy` (TDEE = BMR × multiplier), `ACTIVITY` map (6 ระดับ + label + ×1.2…1.9), `suggestActivityFromDays`
- **Storage/sync:** `useAppStore` เพิ่ม `bio` + `setBio` (persist + เรียก `syncSettings`); `setPersonalOneRMs` ก็ sync ด้วยแล้ว;
  `clearMetrics` reset bio+1RM (กัน leak ข้ามบัญชี); `useProgramStore.queueStateSync` รวม bio+1RM จาก useAppStore →
  `program_state` row เดิม + action `syncSettings`; `syncQueue` upsert คอลัมน์ `bio`/`personal_one_rms`;
  `useAuthStore.loadUserData` pull bio+1RM ตอน login
- **ProfilePage:** section **ENERGY (BMR/TDEE)** = การ์ดโชว์ BMR/TDEE + method badge + เป้า CUT/MAINTAIN/BULK (−500/0/+500) +
  ปุ่ม **Bio & Energy popup** (sex/height/วันเกิด `<input type=date>`/activity 6 ระดับพร้อม label; activity pre-fill จาก
  daysPerWeek ของ program ที่ setup); น้ำหนัก/bodyFat ดึงจาก bodyMetrics ล่าสุดอัตโนมัติ

### C. Excel `program_type` (Phase 4)
- `excelImport.ts`: อ่าน optional Meta key `program_type` → `program.programType` (default `powerlifting` = back-compat)
- อัปเดต `docs/excel-import-guide.md` + `CLAUDE.md` (Meta table) + regenerate `public/atlaslog-program-template.xlsx` (เพิ่มแถว program_type)

### D. Coaching Dashboard (Phase 5)
- `coachApi`: เพิ่ม `getAthleteBodyMetrics`, `getAthleteState` (อ่าน bio+1RM จาก program_state ผ่าน RLS)
- `CoachPage` list: แต่ละแถวโชว์ **last active** (●เขียว/ส้มถ้า >7วัน) + **N workouts this wk · Xk** (fetch sessions ต่อ athlete)
- `AthleteDetailPage`: 3 การ์ดใหม่ — **Adherence** (this week done/planned + weekly volume chart 6 สัปดาห์),
  **Body & Energy** (น้ำหนัก/bodyFat trend + BMR/TDEE ลูกศิษย์), **Strength** (S/B/D + SBD total —
  **โชว์เฉพาะ active program = powerlifting**, ซ่อนถ้า general ล้วน)
- **SQL section 2h (ใหม่ ใน SUPABASE_SETUP.md):** ALTER `program_state` ADD `bio`/`personal_one_rms` +
  policy `coach reads athlete body_metrics` + `coach reads athlete program_state`

### ✅ ทดสอบ local (Playwright 390px) — ผ่านบางส่วน (client-only)
- Date format: dashboard header = `WEDNESDAY · 24-06-2026` ✓
- BMR/TDEE: Katch จาก bodyFat 17.7% → BMR **1744** (=370+21.6×LBM 63.6), TDEE **2093** (×1.2); เปลี่ยน activity →
  ×1.465 → TDEE **2555** ✓; popup โชว์ 6 ระดับ + label + multiplier ครบ ✓

### ✅ ปิดงานรอบ 11 — DONE 2026-06-25 (e2e Playwright 390px)
1. **แก้ UI bug Save bio (root cause):** ไม่ใช่ z-index — `.screen-enter` ใช้ `animation: slidein … both`
   → fill-mode `forwards` ค้าง `transform: translateY(0)` ถาวร → `.atlas-screen` กลายเป็น containing block
   ของ `position:absolute/fixed` descendant → `.sheet-backdrop inset:0` ถูกจำกัดอยู่ในจอที่ scroll แทนที่จะคลุมทั้ง
   `.atlas-app` (เลยเห็น bottom nav โผล่ใต้ปุ่ม). **แก้:** เปลี่ยนเป็น `… ease backwards;` (สถานะ rest เหมือนเดิม
   เป๊ะ ไม่มี transform ค้าง) + เพิ่ม `maxHeight/overflowY` ใน bio sheet กันยาวเกินจอเตี้ย. verify: popup คลุมเต็มจอ,
   Save อยู่ล่างสุด, nav ไม่โผล่
2. ✅ **รัน SQL 2h แล้ว** (ผู้ใช้, "Success. No rows returned")
3. ✅ **e2e ผ่าน:**
   - **bio sync cross-device:** save → POST `program_state` **200** (ก่อนรัน SQL จะ 400) → reload pull จาก cloud →
     TDEE อัปเดต 2555→2703 (activity ×1.465→×1.55) ✓ 0 console errors
   - **date format:** History (header `JUNE 2026` + tile `23 TUE` = label จัดกลุ่ม คงเดิม) · ProgramOverview
     START `10-06-2026` END `02-09-2026` + week range `10-06 – 16-06` · WeekDetail range DD-MM ✓
   - **coach dashboard (coach.test เปิด athlete.a):** list row `● 2 days ago · 6 this wk · 15.9k` · Adherence (6/2 +
     volume chart) · Body&Energy (น้ำหนัก/bodyFat + **BMR 1744/TDEE 2703**) · Strength (SBD **540**) —
     **พิสูจน์ coach อ่าน bio/1RM ลูกศิษย์ผ่าน RLS policy ใหม่ของ SQL 2h ได้จริง**
   - **Excel general import:** import โปรแกรม `program_type=general` → WeekDetail แสดงท่า **ไม่มี kg** (ไม่คำนวณน้ำหนัก) ✓
   - **Strength-card gate:** show-path e2e ผ่าน; hide-branch (`programs.every general && !oneRMset`) code-verified
4. ✅ **commit + deploy** (รอบนี้)

### 🐛 bonus fix ที่เจอตอน e2e
- **Setup Program (ImportProgramSheet + ProgramSetupSheet) บังคับกรอก 1RM แม้โปรแกรมเป็น general** →
  ปุ่ม "เริ่มโปรแกรม" disabled, เริ่มไม่ได้ทั้งที่ general ไม่ใช้ 1RM. **แก้:** เช็ค `programType==='general'` →
  ซ่อน 1RM inputs + เปลี่ยน copy + `isValid` ขอแค่ startDate + oneRMs fallback `|| 0`

### ⚠️ ข้อจำกัด/หมายเหตุ e2e
- **RLS isolation เต็มยังเทสไม่ได้** — athlete.b ไม่เคยถูกสร้าง (email rate limit, ดู TEST_ACCOUNTS.md). policy ใหม่
  ใช้ subquery `status='active'` แบบเดียวกับ sessions/programs ที่ผ่าน isolation รอบ 6–7 มาแล้ว
- **native `<input type=date>` ใน Setup โชว์ MM/DD/YYYY** ตาม browser locale (headless = en-US) — ควบคุมจาก
  แอปไม่ได้ (อยู่นอกขอบเขต date-format text ของรอบนี้); ค่า END DATE ที่แอป render เองยังเป็น DD-MM-YYYY ถูกต้อง

---

## 2026-06-24 — Prod retest รอบ 8–10 + guard race audit

> เก็บงานค้าง 2 ข้อจาก log: (#1) prod retest รอบ 5–10 (เดิม verify แค่ local), (#3) guard race fix `/coach`

### #1 — Prod retest (Playwright 390px, https://atlaslog-web.vercel.app) ✅ ผ่าน
ทดสอบรอบ 8–10 บน prod จริง (ก่อนหน้านี้ B1/B2 เป็นต้นมา verify แค่ local — MCP playwright หลุดตอน kill node):
- **รอบ 9 (gating + visibility):** coach.test เห็นปุ่ม **Create program (+)** + section **PUBLIC PROGRAMS → Public PPL**;
  athlete.a **ไม่มีปุ่ม +** (เหลือ import code/Excel/library) · `/programs/new` ตรง ๆ → **redirect `/programs` สะอาด** (ไม่ flash) · PUBLIC PROGRAMS เห็น Public PPL
- **รอบ 10 (Profile + program type):** BODY COMPOSITION **อยู่เหนือ** 1RM · 1RM เป็น **ปุ่ม → popup** → save coach 200/120/220 → ปุ่มอัปเดตเป็น "200/120/220 →" ·
  เปิด PL Squat → Week 1 **Back Squat 3×5 @8 → 155kg** (คำนวณจาก profile squat 200, **ไม่ต้อง Setup config**)
- **รอบ 8 (custom exercises):** coach มีปุ่ม **Add exercise (+)** + Hack Squat tag CUSTOM + Delete (35 ท่า);
  athlete.a **ไม่มีปุ่ม Add/Delete** แต่เห็นท่า custom ทั้งหมด (pull จาก cloud)
- **console: 0 errors** (เหลือแต่ refresh_token 400 ปกติก่อน login)

### #3 — Guard race fix: ✅ ถูกแก้ครบแล้ว (ไม่ต้องแก้โค้ดเพิ่ม)
ตรวจพบว่า pattern `roleLoaded` (เดิมเพิ่มให้ AdminPage 2026-06-23) ถูกใช้ครบทุก role-gated route แล้ว:
- `AdminPage` / `CoachPage` / `AthleteDetailPage` / `CreateProgramPage` — ทุกหน้า `if (!roleLoaded) return null` ก่อน `if (!canX) return <Navigate>`
- `useAuthStore.roleLoaded`: init(มี user)=รอ role โหลดเสร็จ→true · init(ไม่มี user)=true ทันที · SIGNED_IN=reset false→true · SIGNED_OUT=true
- prod test ยืนยัน: athlete เข้า `/programs/new` ตรง ๆ → redirect ไม่มี flash → **guard race หายแล้ว**

---

## 2026-06-23 — รอบ 10: Profile 1RM popup + program type (general/powerlifting)

- **ProfilePage:** ย้าย **BODY COMPOSITION ขึ้นเหนือ** 1RM; เปลี่ยน PERSONAL 1RM จาก card inline →
  **ปุ่มเมนู** (โชว์ค่า S/B/D ปัจจุบัน) → กดเปิด **popup sheet** (inputs + Save)
- **Program type:** `StructuredProgram.programType?: 'general' | 'powerlifting'` (undefined = powerlifting, legacy)
  - **CreateProgramPage:** selector **PROGRAM TYPE** (General / Powerlifting)
  - **General** → ไม่คำนวณน้ำหนัก (log เอง); **Powerlifting** → คำนวณจาก 1RM
- **Weight calc (WeekDetailPage):** `isPowerlifting ? (config.oneRMs ถ้ามี else personalOneRMs โปรไฟล์) : null`
  - powerlifting created program → ใช้ **profile 1RM ไม่ต้อง setup**; built-in เดิมที่มี config 1RM ยังใช้ config (ไม่ regress)
- ไม่มี SQL/edge — programType อยู่ใน program jsonb (sync ผ่าน custom_programs เอง)
- **ผล:** `pnpm build` + `pnpm lint` ผ่าน
- ✅ **e2e (Playwright 390px):**
  - Profile: BODY อยู่เหนือ 1RM · 1RM เป็นปุ่ม → popup → save 150/100/180 (athlete) / 200/120/220 (coach)
  - PL program (Back Squat main, RPE8, **ไม่ setup config**) → week แสดง **155kg** (= profile squat 200 × RPE8@5 ≈77.5%)
  - General program (Back Squat RPE8) → **ไม่มี kg** (ไม่คำนวณ) · 0 console errors

---

## 2026-06-23 — รอบ 9: Create gating + program visibility (Public programs)

> (1) เฉพาะ coach/admin สร้างโปรแกรมได้ (2) ตอนสร้างเลือก visibility: Private / Code / Public.
> user ธรรมดาใช้ได้แค่ public programs + import code

- **DB:** `alter table shared_programs add column is_public boolean default false` (SUPABASE_SETUP **2g**)
- `shareApi` — `createShare(program, isPublic)` + `listPublicPrograms()` (select is_public=true) + type `PublicProgram`
- **CreateProgramPage** — guard `!canCreate (isCoach||isAdmin)` → redirect /programs; selector
  **VISIBILITY: Private / Share by code / Public**; on create → addCustomProgram +
  (code→createShare แล้วโชว์โค้ด, public→createShare is_public) ; rename canCreate→canSave
- **ProgramsPage** — ปุ่ม **+** เฉพาะ coach/admin; section ใหม่ **PUBLIC PROGRAMS** (listPublicPrograms
  ตอน mount) → กด GET → importShare(code) → addCustomProgram → overview
- **ผล:** `pnpm build` + `pnpm lint` ผ่าน
- ✅ **รัน SQL 2g แล้ว + e2e ผ่าน (Playwright 390px, 2026-06-23):**
  - athlete.a: **ไม่มีปุ่ม +** · `/programs/new` ตรง ๆ → redirect `/programs` (guard)
  - coach.test: สร้าง "Public PPL" (Public) → โผล่ใน **PUBLIC PROGRAMS**; สร้าง "Code PPL" (Code) →
    ได้โค้ด `ZSC6YG`
  - athlete.a: เห็น **Public PPL** แต่ **Code PPL ไม่ขึ้น** (is_public=false ถูกตัด) → กด GET → import
    เข้า MY PROGRAMS + ไป overview · 0 console errors
  - ไม่ต้อง redeploy edge fn (RLS ตรง ๆ)

---

## 2026-06-23 — รอบ 8: Custom exercises (coach/admin เพิ่มท่าใน Library)

> coach/admin เพิ่มท่าเองได้ในหน้า Library เก็บ cloud (ทุกคนเห็น, แก้/ลบเฉพาะเจ้าของ) ตามแพทเทิร์น body_metrics/runs

- **DB:** ตารางใหม่ `custom_exercises` (id, name, **muscle_group** (group=reserved), equipment, created_by)
  + RLS: authed read / insert+delete own-row (SUPABASE_SETUP **section 2f**)
- `data.ts` — `CUSTOM_EXERCISES` live binding + `setCustomExercisesRegistry()` + `allExercises()` +
  `EXERCISE_GROUPS` + `EQUIPMENT_OPTIONS` + `makeExerciseId()` (slug + กัน id ซ้ำ)
- `utils.getExercise` — หา custom ด้วย (ผ่าน live binding) → History/Logger resolve ชื่อท่า custom ได้
- `syncQueue` — ops `exercise-upsert/delete` + fns; `useAppStore` `customExercises[]` +
  add/remove/set (อัปเดต registry mirror + sync) + persist + onRehydrate set registry + clear ตอน signout
- `useAuthStore.loadUserData` — pull `custom_exercises` (ทุกแถว ไม่ filter user) ตอน login
- **LibraryPage** — ปุ่ม **+** เฉพาะ `isCoach||isAdmin` → sheet New Exercise:
  **name** (text, บังคับ) · **group** (select EXERCISE_GROUPS, บังคับ) · **equipment** (input+datalist,
  เลือกหรือพิมพ์เอง, optional); custom row มี tag CUSTOM + ลบได้ (coach/admin); list/pickers ใช้ allExercises()
- pickers (SwapSheet, AccessoryEditSheet, CreateProgram ExercisePicker) → `allExercises()` เห็นท่า custom
- **ผล:** `pnpm build` + `pnpm lint` ผ่าน
- ✅ **รัน SQL section 2f แล้ว + e2e ผ่าน (Playwright 390px, 2026-06-23):**
  - coach.test → Library ปุ่ม + → New Exercise "Hack Squat" / Legs / Machine → ขึ้นใน Library
    tag **CUSTOM** (count 19→20), id `hack-squat`, sync-queue=`[]` (push cloud สำเร็จ)
  - **cross-device + gating:** `localStorage.clear()` → login **athlete.a** → Hack Squat ขึ้น
    (pull จาก cloud) แต่ **ไม่มีปุ่ม +** (gating coach/admin ทำงาน)
  - picker Create Program (athlete) เห็น Hack Squat ด้วย · 0 console errors
  - ไม่ต้อง redeploy edge function (ใช้ RLS ตรง ๆ ไม่ผ่าน edge fn)
>
> 📘 คู่มือฟีเจอร์ Coaching ฉบับล่าสุด: `docs/coaching-guide.md`

---

## 2026-06-23 — รอบ 7: Athlete ต้อง accept + Create Program

### 1. Coach add → Athlete ต้องกด Accept (consent flow)
> เดิม add แล้ว active ทันที → เปลี่ยนเป็น **pending จนกว่า athlete จะ accept** (RLS coach-read
> เช็ค `status='active'` อยู่แล้ว → pending = โค้ชยังอ่านข้อมูลไม่ได้)
- **Edge fn `coach`:**
  - `add-athlete` → insert `status='pending'` (กัน downgrade ถ้า active อยู่แล้ว) + notify athlete
    type `coach_request` {coach_id, coach_email}
  - action ใหม่ `respond-link` {coachId, accept} → accept: update active + notify โค้ช `coach_linked`;
    decline: ลบแถว + notify โค้ช `coach_declined`
  - `list-athletes` → คืน `status` ด้วย (โชว์ pending/active)
- **DB:** ALTER `coach_athlete` CHECK ให้รับ `pending` (SUPABASE_SETUP **section 2e**)
- `types.ts` `AthleteSummary.status` · `coachApi` `addAthlete` (คืน status) + `respondCoachRequest`
- `CoachPage` — badge "PENDING — awaiting accept" + ข้อความ "Request sent to …"
- `DashboardPage` — การ์ด **COACH REQUEST** (Accept/Decline) แยกจาก banner ปกติ;
  notificationText รองรับ `coach_declined`

### 2. Create Program (+ ในหน้า Programs) — โครง 1 สัปดาห์ × N
- หน้าใหม่ `/programs/new` (`CreateProgramPage.tsx`): ชื่อ/โฟกัส/จำนวนสัปดาห์ + เพิ่มวัน
  (เลือก Mon–Sat + focus) + เพิ่มท่าต่อวัน (picker จาก library + main/accessory + sets/reps/RPE)
  → สร้าง StructuredProgram (`source:'manual'`) ทำซ้ำ template N สัปดาห์ → addCustomProgram (sync)
- `ProgramsPage` — ปุ่ม **+** ใน header → `/programs/new`; pill "CUSTOM" สำหรับ source manual
- `types.ts` `StructuredProgram.source` += `'manual'`
- แก้ z-index picker sheet (zIndex 100) กันปุ่ม Add to Day ชน bottom nav

- **ผล:** `pnpm build` + `pnpm lint` ผ่าน
- ✅ **e2e Create Program (Playwright 390px):** สร้าง "My PPL" 4 สัปดาห์ + วัน Mon "Push Day" +
  MAIN Bench Press 4×5 → overview แสดง 4 weeks + tag CUSTOM → Week 1 detail แสดงท่าถูก + Start ได้ · 0 errors
- ✅ **consent flow — SQL 2e + redeploy edge fn เสร็จ + e2e ผ่าน (Playwright 390px, 2026-06-23):**
  - coach.test ADD athlete.a → "Request sent" + badge **PENDING**
  - **พิสูจน์ pending กันอ่าน:** โค้ชเปิด detail athlete.a ตอน pending → **0 WORKOUTS** (RLS ตัด
    แม้ athlete.a มี session จริง)
  - athlete.a login → Home การ์ด **COACH REQUEST** "coach.test wants to coach you" → กด **Accept** →
    การ์ดหาย
  - coach.test login → athlete.a เป็น **ATHLETE (active)** → detail เห็นข้อมูลจริง (6 WORKOUTS,
    16k KG, PROGRAMS 2) → RLS เปิด access หลัง active · 0 console errors

---

## 2026-06-23 — รอบ 6: Coach add athletes ได้เอง (coach-initiated linking)

> หลังลบ "CONNECT A COACH" ออกจาก Profile → ไม่มีทางผูก coach-athlete ทาง UI เลย.
> เฟสนี้เพิ่มฝั่งโค้ชเป็นคน add athlete.

- **Edge Function `coach`** — action ใหม่ `add-athlete` {athlete: email/code} → resolve user →
  upsert `coach_athlete` (coach_id = caller, athlete_id = target, active) → notify athlete
  (type `coach_added`, data.coach_email). rename helper `resolveCoach`→`resolveUser` (generic)
- `lib/coachApi.ts` — `addAthlete(value)`
- `features/coach/CoachPage.tsx` — section **ADD ATHLETE** (input email/code + ปุ่ม Add + Enter) →
  addAthlete → refresh list + feedback; แก้ empty-state text เดิม (เลิกอ้าง coach code ใน Profile)
- `DashboardPage.tsx` — `notificationText` รองรับ `coach_added` → "{coach_email} added you as an athlete"
- **ผล:** `pnpm build` + `pnpm lint` ผ่าน
- ✅ **e2e frontend (Playwright 390px):** coach.test → /coach เห็น section ADD ATHLETE; กด Add →
  ได้ error "Edge Function returned a non-2xx status code" (เพราะ edge function ยังไม่ redeploy →
  action `add-athlete` = Unknown) = wiring ทำงานถูก
- ✅ **redeploy edge function `coach` แล้ว + e2e เต็มผ่าน (2026-06-23):** coach.test unlink athlete.a
  → MY ATHLETES (0) → ADD ATHLETE กรอก `athlete.a@atlaslog.app` → "Added athlete.a@..." →
  MY ATHLETES (1) กลับมา → login athlete.a เห็น notification banner "coach.test@atlaslog.app
  added you as an athlete" บน Home · 0 console errors

---

## 2026-06-23 — UX fixes รอบ 5: admin เข้า Coaching ได้

- ปุ่ม Coaching ใน Profile: เงื่อนไข `isCoach` → **`isCoach || isAdmin`** — `ProfilePage.tsx`
- guard `/coach` + `/coach/:id`: ใช้ `canCoach = isCoach || isAdmin` (เดิม `isCoach` ล้วน) +
  อัปเดต useEffect deps — `CoachPage.tsx`, `AthleteDetailPage.tsx`
- **ผล:** `pnpm build` + `pnpm lint` ผ่าน
- ✅ **e2e (Playwright 390px):** coach.test เห็น Coaching (ไม่ regression); athlete.a (ไม่ใช่
  coach/admin) ไม่เห็น · admin-positive verify ด้วย code review — login-test ไม่ได้ (ไม่มีรหัส
  admin earthharuethai@gmail.com) แต่เป็น OR branch เดียวกับ coach + guard mirror กัน

---

## 2026-06-23 — UX fixes รอบ 4: COACHING เฉพาะ coach

- **ลบ section COACHING ออกจาก Profile ทั้งหมด** (MY COACH CODE + CONNECT A COACH + handlers/state/
  imports linkCoach/IconCopy) — `ProfilePage.tsx`
- **เหลือเฉพาะปุ่ม "Coaching"** (เดิม "Coach Panel") ที่ขึ้นเฉพาะ `isCoach` → กด → `/coach`
  (MY ATHLETES) — relabel แล้ว
- **การใส่โค้ด** → ใช้ Programs → Import by code เท่านั้น (ของเดิม ไม่ต้องแตะ)
- **ผล:** `pnpm build` + `pnpm lint` ผ่าน
- ✅ **e2e (Playwright 390px):**
  - athlete.a (non-coach): Profile ไม่มี COACHING/MY COACH CODE/CONNECT A COACH/ปุ่ม Coaching เลย
    (เหลือ LIFETIME, 1RM, BODY, PREFERENCES)
  - coach.test (isCoach): มีปุ่ม "Coaching · MY ATHLETES →" → กดไป `/coach` เห็น athlete.a · 0 errors

---

## 2026-06-23 — UX fixes รอบ 3

1. **เอาปุ่ม + (Quick Start FAB) ออกจาก Home** — `DashboardPage.tsx` ลบ FAB + ฟังก์ชัน `quickStart`
   + เก็บกวาด import/destructure ที่ไม่ใช้ (dayToProgram, calcWeight, IconPlus, setShowPicker,
   startWorkout, getConfig, getCustomAccessories) — เริ่มซ้อมผ่านหน้า Programs แทน
2. **Running summary = Weekly total** — `RunsPage` เปลี่ยนการ์ดสรุปจาก all-time → **THIS WEEK**
   (calendar week Sun–Sat) DISTANCE + TIME + AVG PACE; RECENT RUNS ยังแสดงทุกครั้งเหมือนเดิม
- **ผล:** `pnpm build` + `pnpm lint` ผ่าน
- ✅ **e2e (Playwright 390px):** Home ไม่มี FAB (`aria-label="Quick start workout"` = null);
  RunsPage "THIS WEEK" = 5km/30min/6:00 (เฉพาะ run วันนี้) — run 6/20 (สัปดาห์ก่อน) ไม่ถูกนับ
  ในยอดสัปดาห์ แต่ยังอยู่ใน RECENT RUNS · 0 console errors

---

## 2026-06-23 — UX fixes รอบ 2 (จาก feedback ผู้ใช้)

1. **Home: ปุ่ม Running หลุดขอบจอ** — shortcuts row เดิม flex 3 ปุ่ม (Programs/Exercises/Running)
   ล้นที่ 390px → เปลี่ยนเป็น `grid` 3 คอลัมน์ + ปุ่ม compact (padding 6, gap 6, font 13,
   minWidth 0 + ellipsis) — `DashboardPage.tsx`
2. **Running เก็บวันที่** — `RunsPage` เพิ่มช่อง DATE (input type=date, default วันนี้, max วันนี้,
   log ย้อนหลังได้) → past date anchor ที่ noon กัน timezone เลื่อนวัน
3. **Profile: ฟอนต์ช่อง "Coach code / email" ล้น** — ลด fontSize → 13 + minWidth 0 — `ProfilePage.tsx`
4. **เพิ่มท่าระหว่างซ้อม + บันทึกใน History** —
   - `useAppStore.addExerciseToWorkout(exerciseId)` — append WorkoutExercise (1 set ว่าง) เข้า
     workout ปัจจุบัน + ตั้ง currentIdx ไปท่าใหม่ → finish แล้วเข้า History อัตโนมัติ
   - `LoggerPage` — ปุ่ม **"+ Add"** ท้าย exercise tab strip → เปิด picker (reuse `SwapSheet`
     ที่ทำให้ `current`/`title` เป็น optional)
   - `LibraryPage` — แถวเดิมเป็น `<div>` ไม่มี onClick (chevron หลอกว่าคลิกได้) → เปลี่ยนเป็น
     `<button>` เปิด action sheet: ถ้ามี workout active → "Add to current workout" (เข้า /workout);
     ถ้าไม่มี → hint + ปุ่มไป Programs
   - หมายเหตุ: flow วางแผนล่วงหน้าต่อวัน (WeekDetailPage → Edit → `AccessoryEditSheet`) มีอยู่แล้ว
     และ accessory ที่เพิ่มเข้า workout ตอน Start → บันทึกใน History อยู่แล้ว
5. **formatDate นับเป็น calendar-day** — เดิม floor เวลาที่ผ่านจริง → run ที่ anchor noon โชว์
   "2 DAYS AGO" แทน 3 → แก้ให้ zero time ทั้งสองวันแล้ว round (ถูกต้องกว่า + ช่วย History) — `utils.ts`
- **ผล:** `pnpm build` + `pnpm lint` ผ่าน · `grep service_role dist` = 0
- ✅ **e2e ผ่าน (Playwright 390px, athlete.a, หลัง reconnect MCP):**
  - #1 ปุ่ม Running ขอบขวา 370 < 390 ไม่ล้น
  - #2 log run ย้อนหลัง 2026-06-20 → เก็บวันถูก → แสดง "3 DAYS AGO"
  - #3 ช่อง coach code fontSize 13, scrollWidth 218 ≤ 220 ไม่ล้น
  - #4 Logger "+ Add" → เลือก Barbell Curl → finish → **History แสดง Barbell Curl 30×10 TOP**;
    Library คลิกได้: มี workout → "Add to current workout" (Cable Fly เข้า workout); ไม่มี → hint + Go to Programs
  - 0 console errors

---

## 2026-06-23 — B1 Body Composition + B2 Running (Phase B)

> เก็บข้อมูลน้ำหนักตัว (body comp) + การวิ่ง, sync cloud + e2e ผ่าน. SQL section 2d รันแล้ว.

### B1 — Body Composition (น้ำหนัก + มวลกล้ามเนื้อ + %ไขมัน)
- ออกแบบเผื่อคำนวณ **BMR/TDEE ใน phase ถัดไป** (ตอนนี้เก็บข้อมูลดิบ)
- `types.ts` `BodyMetricEntry { id, date, weightKg, skeletalMuscleKg?, bodyFatPct? }`
- `useAppStore` — `bodyMetrics[]` + add/remove/set + persist + sync
- **ProfilePage** section BODY COMPOSITION — กรอก 3 ค่า → Log today + ค่าล่าสุด + กราฟแนวโน้มน้ำหนัก (≥2 entries)

### B2 — Running / Cardio (ระยะ + เวลา, pace อัตโนมัติ)
- `types.ts` `RunEntry { id, date, distanceKm, durationMin, note? }` (pace = dur/dist, ไม่เก็บ)
- `useAppStore` — `runs[]` + add/remove/set + persist + sync
- **หน้าใหม่ `/runs`** (`features/runs/RunsPage.tsx`) — ฟอร์มเพิ่ม + totals (ระยะ/เวลา/pace เฉลี่ย) + รายการ + ลบ
- **Dashboard** shortcut "Running" + **History** รวม run card ใน timeline เดียว (sort by date)
- `formatPace()` ใน `utils.ts` (M:SS /km)

### Sync / infra
- `syncQueue.ts` — ops ใหม่: `body-metric-upsert/delete`, `run-upsert/delete` + sync fns
- `useAuthStore.loadUserData` — pull `body_metrics` + `runs` ตอน login (map snake→camel)
- `ProfilePage.handleSignOut` — `clearMetrics()` กัน data leak ข้ามบัญชี
- ตาราง Supabase ใหม่ `body_metrics` + `runs` (SUPABASE_SETUP.md **section 2d**, รันแล้ว 2026-06-23)

### ✅ e2e ผ่าน (Playwright 390px, athlete.a, 2026-06-23)
- **B1:** Log 75kg/35kg(muscle)/15%(fat) → ค่าล่าสุดแสดงถูก
- **B2:** Add run 5km/30min → totals 5.0km·30min·**6:00/km** (pace ถูก) → Run card โผล่บนสุด History
  timeline คละกับ lifting session
- **cross-device round-trip:** finish → sync-queue=`[]` → `localStorage.clear()` → re-login →
  bodyMetrics + runs กลับมาครบจาก cloud (mapping ถูก) → **0 console errors**
- `pnpm build` + `pnpm lint` ผ่าน · `grep service_role dist` = 0

### ✅ Committed + deployed 2026-06-23
- branch `feat/body-running-and-sync-fixes` (commit `a783f69`) → merge --no-ff เข้า `main`
  (merge `cd20d17`) → push origin → **Vercel auto-deploy**
- รวมงานทั้งวันในก้อนเดียว: 4 bug fixes แรก + A1 + A2 + B1 + B2 (ไฟล์ทับซ้อนกันเลย commit รวม)
- prod (https://atlaslog-web.vercel.app) เข้าถึงได้หลัง push
- ⚠️ prod feature retest เต็ม (Playwright) ยังไม่ได้ทำรอบนี้ (MCP playwright หลุดหลัง kill node) —
  verify แล้วบน local + Supabase จริง; prod ใช้ Supabase project เดียวกัน + ตาราง 2c/2d รันแล้ว

---

## 2026-06-23 — A1 History แสดงทุก set + A2 sync progress ข้ามเครื่อง

### A1 — History แสดง back-off set (เดิมโชว์แค่ TOP SET)
- **อาการ:** ซ้อม Squat 140×3 (top) + back-off 2 เซ็ต แต่ History โชว์แค่บรรทัดเดียว
- **สาเหตุ:** `HistoryPage.tsx` `SessionCard` จัดกลุ่ม set ตาม exerciseId แล้ว `reduce` เอาแค่
  เซ็ตหนักสุดมาโชว์ — back-off (squat เบากว่า) ถูกบันทึกครบใน data แต่ไม่ render
- **แก้:** render ทุก set ที่ done เป็น inline list (`140×3 TOP · 120×5 · 120×5`),
  มาร์กเซ็ตหนักสุดด้วย label TOP สี accent. ไม่แตะ data model

### A2 — Sync program progress/config ข้ามเครื่อง
- **อาการ:** ซ้อม+record บนมือถือ → เปิด browser คอม History ขึ้น (sync แล้ว) แต่
  Active Program บน Home ไม่รู้ว่าซ้อมถึงวันไหน
- **สาเหตุ:** `useProgramStore` เก็บ `progress`/`configs`/`customAccessories` ใน localStorage
  อย่างเดียว (ต่างจาก `sessions` ที่ sync) → อีกเครื่อง progress ว่าง
- **แก้ (last-write-wins ทั้ง blob, 1 row/user):**
  - ตารางใหม่ `program_state` (SUPABASE_SETUP.md **section 2c**) — progress + configs +
    custom_accessories เป็น jsonb + RLS own-row
  - `types.ts` — `ProgramStateSnapshot`, `ProgramCustomAccessories`
  - `syncQueue.ts` — op `program-state-upsert` (dedupe: เก็บแค่ตัวล่าสุดใน queue)
  - `useProgramStore` — `queueStateSync()` debounce 800ms ยิงทุก mutation
    (setDayStatus/setConfig/setCustomAccessories/resetProgram/removeCustomProgram) +
    `setProgramState()` สำหรับ pull (ไม่ re-trigger sync)
  - `useAuthStore.loadUserData` — pull `program_state` (`.maybeSingle()`) ตอน login;
    โหลดเฉพาะเมื่อ cloud มี row จริง (กัน clobber local ที่ยังค้างใน queue)
  - `ProfilePage.handleSignOut` — clear program state กัน data leak ข้ามบัญชีบนเครื่องเดียวกัน
- **ผล:** `pnpm build` + `pnpm lint` ผ่าน, `grep service_role dist` = 0
- ✅ **รัน SQL section 2c ใน Supabase แล้ว** (2026-06-23, "Success. No rows returned")

### ✅ e2e ผ่าน (Playwright 390px, บัญชี athlete.a, 2026-06-23)
- **A1:** บันทึก Bench 90×3 (top) + 70×8 + 70×8 → History แสดงครบ 3 set:
  `90kg×3 TOP · 70kg×8 · 70kg×8` (back-off ขึ้นแล้ว, มาร์ก TOP ถูกเซ็ต)
- **A2 (cross-device round-trip เด็ดขาด):** finish workout → sync-queue = `[]` (push cloud สำเร็จ)
  → `localStorage.clear()` (จำลองเครื่องใหม่) → login ใหม่ → Active Program กลับมาแสดง
  **W4 · 3/12 weeks · 25%** + ไอคอน ✓ Mon/Tue/Thu (progress มาจาก cloud ล้วน ๆ) → **0 console errors**

---

---

## สถานะปัจจุบัน

| Phase | งาน | สถานะ |
|-------|-----|-------|
| 1 | Core UX (Router, Dashboard, Logger, History, Library, Profile) | ✅ Done |
| 2 | Excel Import (.xlsx → StructuredProgram) | ✅ Done |
| 3 | Supabase Auth + Cloud Sync | ✅ Done — เชื่อม Supabase จริง + ทดสอบ local ผ่าน (เหลือ Vercel env vars สำหรับ production) |
| 3.5 | Admin-Confirms-Users (signup approval gate) | ✅ Done (commit `edf1f70`) — เดิมเรียก "Phase 4" แต่จริง ๆ เป็นส่วนต่อ auth |
| 4 | Social: Coach-Athlete + Program sharing + In-app reminder | ✅ Done — merged main + deploy prod + ทดสอบ prod ผ่าน (2026-06-22, `f6529fe`) |
| 4.1 | Admin-assignable Coach role + UI/UX fixes | ✅ Done (2026-06-22) — ทดสอบ prod ผ่าน |
| A1/A2 | History แสดงทุก set + sync program progress ข้ามเครื่อง (`program_state`) | ✅ Done (2026-06-23) — e2e + deploy |
| B1/B2 | Body composition (น้ำหนัก/กล้ามเนื้อ/ไขมัน) + Running/Cardio (`/runs`) | ✅ Done (2026-06-23) — e2e + deploy |
| UX 2–3 | Logger +Add exercise·Library คลิกได้·run date·Home FAB ออก·Running weekly·formatDate | ✅ Done (2026-06-23) — e2e + deploy |
| UX 4–5 | COACHING ใน Profile เฉพาะ coach/admin (ปุ่มเดียว → /coach) | ✅ Done (2026-06-23) — e2e + deploy |
| 6 | Coach add athletes (edge action `add-athlete`) | ✅ Done (2026-06-23) — e2e + deploy |
| 7 | Athlete consent (pending→Accept) + Create Program (`/programs/new`, 1 wk × N) | ✅ Done (2026-06-23) — e2e + deploy |
| 8 | Custom exercises ใน Library (coach/admin เพิ่มท่า, cloud `custom_exercises`) | ✅ Done (2026-06-23) — e2e + deploy |
| 9 | Create=coach/admin only + program visibility Private/Code/**Public** (Discover) | ✅ Done (2026-06-23) — e2e + deploy |
| 10 | Profile: BODY เหนือ 1RM + 1RM เป็น popup · program type general/powerlifting (PL คำนวณจาก profile 1RM ไม่ต้อง setup) | ✅ Done (2026-06-23) — e2e + deploy |
| — | **Prod retest รอบ 8–10** (Playwright 390px บน prod จริง) + ยืนยัน guard race fix ครบทุก role-gated route | ✅ Done (2026-06-24) — 0 console errors |
| 11 | **BMR/TDEE** (Profile) + **Coaching dashboard** (adherence/body/strength gate) + **date DD-MM-YYYY** + Excel program_type | 🔄 โค้ดเสร็จ (build+lint ผ่าน) — ⛔ ค้าง: รัน SQL 2h + e2e เต็ม + แก้ z-index Save bio + commit |

> **Supabase ที่ต้องมี (รันครบแล้ว):** SUPABASE_SETUP sections 2 / 2b / 2c (`program_state`) /
> 2d (`body_metrics`,`runs`) / 2e (coach_athlete `pending`) / 2f (`custom_exercises`) /
> 2g (`shared_programs.is_public`) + edge functions `admin-users`, `coach`
> (deploy ล่าสุดมี add-athlete/respond-link). รอบ 10 ไม่มี SQL/edge ใหม่ (programType อยู่ใน program jsonb)

---

## Phase 4.1 — Admin-assignable Coach role + UI fixes (2026-06-22)

**Design change:** เดิม coach เป็น "relational" (ใครมีลูกศิษย์ผูก = โค้ช, ไม่แตะ `profiles.role`)
ตอนนี้ admin กำหนด role ได้ → `isCoach = (profiles.role === 'coach') OR มี active athlete links`
(คง derived-coach เดิมไว้ ไม่ทำให้โค้ชเก่าหลุด)

- **Backend** `supabase/functions/admin-users/index.ts` — action ใหม่ `set-role` {userId, role:'user'|'coach'};
  guard: เปลี่ยน role ตัวเองไม่ได้ + แตะ admin ไม่ได้ → **deploy แล้วผ่าน Dashboard**
- **DB constraint:** `profiles.role` เดิม `check (role in ('user','admin'))` ปฏิเสธค่า `coach` → 500
  แก้ด้วย `ALTER ... CHECK (role IN ('user','admin','coach'))` ใน Supabase SQL Editor → ผ่าน
- `apps/web/src/lib/adminApi.ts` — `setUserRole()` + ดึงข้อความ error จริงจาก `FunctionsHttpError.context`
  (เดิม supabase-js ซ่อนไว้เป็น generic "non-2xx status code")
- `features/admin/AdminPage.tsx` — toggle USER/COACH ในแถว user ที่ confirm แล้ว (ไม่ใช่ admin/ตัวเอง)
- `store/useAuthStore.ts` — `loadIsCoach(id, role)` เช็ค role==='coach' ก่อน
- **UI fixes:** (1) `.card` เพิ่ม `color: var(--text)` — ปุ่ม `<button class=card>` (Admin/Coach Panel)
  เดิมใช้สี UA default มืดใน dark theme; (2) ช่อง 1RM ใน ProfilePage width 72→116 (162.5 ถูกตัด)
- **Docs:** `docs/excel-import-guide.md` + ไฟล์ตัวอย่าง `apps/web/public/atlaslog-program-template.xlsx`
  + ลิงก์ดาวน์โหลด template ในหน้า Import
- **commit:** `ed4cc5d` (role + UI fixes + excel docs) — push main → Vercel deploy, prod-verified

### งานเพิ่มเติม session 2026-06-22 (commits ต่อเนื่อง)

- **Weekly Volume chart (Home)** — `lib/utils.ts` `weeklyVolume()` เดิมเป็น rolling 7 วันล่าสุด
  (จุดเริ่มเลื่อนตามวันปัจจุบัน) → เปลี่ยนเป็น **สัปดาห์ตามปฏิทินเริ่มวันอาทิตย์** (Sun→Sat,
  ป้าย S M T W T F S, วันนี้ไฮไลต์). commit `70e720d`
  - หมายเหตุ: เคยลอง Monday-start ก่อน แล้วผู้ใช้ขอเปลี่ยนเป็น Sunday-start
  - ค้าง: การ์ด "SBD TOTAL (WEEK)" ยังเป็น rolling 7 วัน (ไม่ได้แก้ — ไม่ถูกสั่ง)
- **เอกสาร COACHING** — `docs/coaching-guide.md` (linking / coach panel / program sharing +
  สถาปัตยกรรม RLS vs Edge Function). commit `d7f7e82`
- **Import-by-code UX** — commit `1fe3cfe` (ดู FIXED BUG ด้านล่าง)
- **บั๊ก Import-by-code + แก้ RLS** — commit `472e226` (ดู FIXED BUG ด้านล่าง)

---

## ✅ FIXED BUG — "Import by code" ขึ้น "Program not found for that code" (แก้ 2026-06-22)

**อาการ:** เจ้าของแชร์โปรแกรมได้โค้ด 6 หลัก แต่ผู้ใช้ **อีกบัญชี** เอาไปใส่ช่อง Import by code →
ขึ้น `Program not found for that code` (เจ้าของเองอ่านโค้ดตัวเองได้ปกติ)

**สาเหตุจริง (ยืนยันแล้ว):** SELECT policy ของ `shared_programs` ใช้ `auth.role() = 'authenticated'`
ซึ่ง Supabase deprecate แล้ว → คืนค่าเพี้ยน/null → เงื่อนไขเป็น false → ผู้ใช้คนอื่นอ่านได้ 0 แถว
(insert ทำงานปกติ — มีแถว `KB22FT` ใน DB; ปัญหาอยู่ฝั่งอ่านข้ามบัญชีล้วน ๆ).
e2e เดิม share→import ในบัญชีเดียวเลยไม่จับบั๊กนี้

**วิธีแก้ (รันใน Supabase SQL Editor — DDL ถาวรแล้ว):**
```sql
drop policy if exists "any authed reads by code" on public.shared_programs;
create policy "any authed reads by code" on public.shared_programs
  for select to authenticated using (true);
```
ทดสอบยืนยัน: login บัญชีอื่น → Import `KB22FT` → โปรแกรมเข้า MY PROGRAMS สำเร็จ ✅
(`SUPABASE_SETUP.md` อัปเดตให้ใช้ policy แบบใหม่แล้ว)

**โค้ดที่แก้คู่กัน (commit `1fe3cfe`):** `ProgramsPage.tsx` — Share ไม่กลืน error เงียบอีก
(ขึ้น sheet "Share failed") + label Import-by-code ชี้ชัดว่าใช้ share code 6 หลัก ไม่ใช่ coach code

---

## Phase 3 — สิ่งที่ทำไปแล้ว (code-side)

Commits: `9de2433` → `0f19806` → `9ad5a31` → pull-on-login commit

- `apps/web/src/lib/supabase.ts` — Supabase client (อ่าน env vars)
- `apps/web/src/store/useAuthStore.ts` — signIn, signUp, signOut, onAuthStateChange + **pull-on-login**
- `apps/web/src/features/auth/AuthPage.tsx` — หน้า login/register (email + password)
- `apps/web/src/components/layout/AppShell.tsx` — init auth, redirect `/login` ถ้ายังไม่ authed
- `apps/web/src/router.tsx` — เพิ่ม route `/login`
- `useAppStore` — `finishWorkout` sync session ขึ้น Supabase (ใช้ snake_case columns)
- `useProgramStore` — `addCustomProgram` / `removeCustomProgram` sync ขึ้น Supabase
- `ProfilePage` — แสดง email + ปุ่ม Sign Out (ล้าง local data)
- `apps/web/vercel.json` — fix Vercel monorepo install (cd workspace root ก่อน pnpm install)
- `.node-version` — pin Node 20 (required by @supabase/supabase-js@2.108.0)
- `SUPABASE_SETUP.md` — คู่มือ SQL schema + Vercel env vars
- `LOGIN_GUIDE.md` — คู่มือ sign up / sign in / sign out + data sync behavior

### pull-on-login (ใหม่)

เมื่อ `SIGNED_IN` event เกิดขึ้น `useAuthStore` จะ:
1. ดึง `sessions` จาก Supabase → โหลดเข้า `useAppStore.history`
2. ดึง `custom_programs` จาก Supabase → โหลดเข้า `useProgramStore.customPrograms`

---

## งานที่ทำเพิ่ม — session 2026-06-14

### ขั้นที่ 0 — แก้ pull-on-login bugs (commit `d6f4d9f`)

- `useAuthStore` — เพิ่ม `loadUserData()` ที่ map snake_case columns
  (`program_id` → `programId`, `set_count` → `setCount`) กลับเป็น camelCase
  ถูกต้องตอน `SIGNED_IN`
- `useAppStore.finishWorkout` — แก้ upsert ให้ใช้ explicit snake_case column
  mapping แทนการ spread camelCase `Session` object (เดิม columns ไม่ตรง schema)
- `AuthPage` — ลบ `loadCloudData()` ที่ซ้ำซ้อน (useAuthStore จัดการอยู่แล้ว)
  และ buggy (ไม่ได้ remap columns) ออก

### ขั้นที่ 1 — แก้ bug จอขาวเมื่อ env vars หาย (commit `60ea998`)

> **อาการ:** เปิดแอปแล้ว "ไม่ขึ้นอะไรเลย" (จอขาว) เมื่อไม่มี `.env.local`

- **ต้นตอ:** `createClient('', '')` throw ทันทีตอน import เมื่อ env vars ว่าง
  → ทั้งแอป crash
- `supabase.ts` — export `isSupabaseConfigured` flag + ส่ง placeholder URL/key
  เข้า `createClient` กัน throw ตอน import
- `AppShell.tsx` — ถ้า `!isSupabaseConfigured` แสดงหน้าแจ้งเตือน "ยังไม่ได้
  ตั้งค่า Supabase" พร้อมวิธีแก้ แทนจอขาว + skip `init()`
- verify ด้วย Playwright (viewport 390px) → หน้าแจ้งเตือนขึ้นจริง ✅

### งานที่ทำเพิ่ม — session 2026-06-15

#### ขั้นที่ 2 — เชื่อม Supabase จริง ✅
- สร้าง `apps/web/.env.local` ใส่ `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` จริง
- โปรเจกต์ Supabase: `rhilcsfhibymgyoaltem` (SQL schema + RLS run แล้ว)

#### ขั้นที่ 3 — Code Gaps + ทดสอบ local ด้วย Playwright (390px) ✅

**Offline fallback (ใหม่):**
- `apps/web/src/lib/syncQueue.ts` — persisted sync queue (localStorage key `atlas:v1:sync-queue`)
  - `syncSession` / `syncProgramUpsert` / `syncProgramDelete` — ลอง sync, ถ้า fail → enqueue
  - `flushQueue()` — retry queued ops, ลบตัวที่สำเร็จ, เก็บตัว fail ไว้รอบหน้า
- `useAppStore.finishWorkout` + `useProgramStore.add/removeCustomProgram` — เปลี่ยนจาก
  fire-and-forget `.then(()=>{})` มาใช้ helper ที่ enqueue เมื่อ fail
- `useAuthStore.init` — เรียก `flushQueue()` ตอน SIGNED_IN/มี session + ผูก `window 'online'` event

**Resend confirmation email (ใหม่):**
- `useAuthStore.resendConfirmation(email)` → `supabase.auth.resend({ type: 'signup' })`
- `AuthPage` หน้า "Check your email" — เพิ่มปุ่ม Resend + cooldown 30s + error/success feedback

**ผลทดสอบ Playwright (ผ่านทั้งหมด):**
- ✅ Supabase config โหลดได้ (ไม่ติดหน้า "ยังไม่ได้ตั้งค่า")
- ✅ Sign up → "Check your email" + ปุ่ม resend (เจอ rate-limit 429 → error แสดงถูกต้อง)
- ✅ Sign in → redirect `/` (หลังปิด Confirm email ใน Supabase Auth settings)
- ✅ Session sync: บันทึก workout → sign out → sign in → pull-on-login โหลดกลับมาครบ
- ✅ Offline fallback: patch fetch ให้ block REST → finishWorkout → op เข้า queue →
  dispatch `online` → flush → sign out/in → session ขึ้นจาก Supabase จริง (round-trip ผ่าน)
- ✅ `pnpm build` ผ่าน, ไฟล์ที่แก้ทั้งหมด lint สะอาด

### Production fix — session 2026-06-19 (commit `12d9bc6`)

- **เจอบั๊ก deep-link 404 บน prod:** เข้า `/login` `/admin` ตรง ๆ / refresh → Vercel ตอบ 404
  (ไม่มี SPA fallback rewrite ใน `apps/web/vercel.json`)
- **แก้:** เพิ่ม `"rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]`
- **หมายเหตุสำคัญ:** commit Phase 4 (`edf1f70`) เพิ่งถูก push ขึ้น remote พร้อม fix นี้ —
  **ก่อนหน้านี้ prod รันโค้ดเก่า (ยังไม่มี Phase 4)**. หลัง push → Vercel auto-deploy
- **ทดสอบ prod หลัง deploy (Playwright 390px):** `/login` hard-load ไม่ 404 แล้ว ✅ ·
  login admin → ปุ่ม Admin Panel ขึ้น · `/admin` โหลด user list ผ่าน edge function จริง
  (CORS ผ่านโดเมน prod) ✅

### ยังค้างอยู่

- [x] **P0-2: ช่องโหว่ self-confirm — ปิดแล้ว** ✅ ตัด `{{ .ConfirmationURL }}` ออกจาก
  email template "Confirm signup" ใน Supabase แล้ว → user ไม่มีลิงก์ self-confirm,
  เหลือทางเดียวคือ admin กด Confirm ผ่าน edge function (สอดคล้องผลทดสอบเคส 5→6)
- [x] ~~**ขั้นที่ 4** — ใส่ env vars ใน Vercel~~ (เสร็จตั้งแต่ Phase 3) (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) +
  redeploy + ทดสอบ production (ผู้ใช้ทำใน Vercel dashboard)
- [ ] **เปิด Confirm email กลับ** ใน Supabase ก่อนใช้งานจริง (ตอนทดสอบปิดไว้) — กัน spam signup

> **ทิศทาง:** เลือก **Cloud-first** — คงระบบ auth-gate ไว้ (ต้อง login ถึงใช้ได้)

---

## Phase 3 — สิ่งที่ยังต้องทำ (infrastructure)

> **บล็อคอยู่ตรงนี้** — code พร้อมแล้วแต่ยังไม่ได้ setup Supabase จริง

### ขั้นตอนที่ต้องทำ (ตามลำดับ)

- [ ] **1. สร้าง Supabase project**
  - ไปที่ supabase.com → New project → ตั้งชื่อ `atlaslog`
  - เลือก region ใกล้ที่สุด (Singapore / Southeast Asia)

- [ ] **2. Run SQL Schema**
  - ไปที่ SQL Editor ใน Supabase dashboard
  - Copy SQL จาก `SUPABASE_SETUP.md` section 2 แล้ว run
  - ตาราง: `sessions` + `custom_programs` พร้อม Row Level Security

- [ ] **3. เอา API Keys**
  - Settings → API → copy `Project URL` และ `anon public` key

- [ ] **4. ใส่ env vars ใน Vercel**
  - `VITE_SUPABASE_URL` = `https://xxxx.supabase.co`
  - `VITE_SUPABASE_ANON_KEY` = `eyJ...`
  - Redeploy หลังใส่ค่า

- [ ] **5. ทดสอบ local**
  - สร้างไฟล์ `apps/web/.env.local` ใส่ค่าเดียวกัน
  - `pnpm dev` → ลอง sign up → confirm email → sign in
  - บันทึก workout → ตรวจใน Supabase dashboard ว่า row ขึ้นจริง

- [ ] **6. ทดสอบ sync**
  - บันทึก session → ตรวจ `sessions` table ใน Supabase
  - Import custom program → ตรวจ `custom_programs` table
  - Sign out → Sign in ใหม่ → ข้อมูลต้องโหลดกลับมา ✅ (pull-on-login implement แล้ว)

---

## ปัญหาที่รู้อยู่แล้ว / สิ่งที่ยังขาด

| ปัญหา | รายละเอียด | ความเร่งด่วน |
|-------|-----------|-------------|
| ~~**Pull-on-login ยังไม่ทำ**~~ | ✅ แก้แล้ว | — |
| ~~**ไม่มี offline fallback**~~ | ✅ แก้แล้ว — `syncQueue.ts` enqueue เมื่อ fail + flush ตอน online/login | — |
| ~~**Email confirmation UX**~~ | ✅ เพิ่มปุ่ม resend confirmation แล้ว | — |
| ~~**signUp UI bug**~~ | ✅ หายเอง — เปิด Confirm email แล้ว signUp ไม่ได้ session ทันที, UI โชว์ "รอแอดมินอนุมัติ" ถูกต้อง (verify 2026-06-19) | — |
| ~~**lint error DashboardPage**~~ | ✅ แก้แล้ว 2026-06-23 — ย้าย `getWeekStatus` เข้าไปเรียกใน useMemo callback ผ่าน `getState()`, เพิ่ม `progress` เป็น dep | — |
| ~~**SBD TOTAL (WEEK) rolling 7 วัน**~~ | ✅ แก้แล้ว 2026-06-23 — เปลี่ยนเป็น calendar week (Sun–Sat) เหมือน Weekly Volume chart | — |
| ~~**admin guard race**~~ | ✅ แก้แล้ว 2026-06-23 — เพิ่ม `roleLoaded` flag ใน AuthStore; guard รอก่อน redirect | — |
| ~~**pull เฉพาะตอน SIGNED_IN**~~ | ✅ แก้แล้ว 2026-06-23 — `init()` เรียก `loadUserData()` ตอน `getSession()` เจอ user แล้ว | — |
| ~~**ยังไม่ได้ทดสอบ production**~~ | ✅ ใส่ env vars ใน Vercel + login บน production ได้แล้ว | — |
| ~~**Confirm email ปิดอยู่**~~ | ✅ เปิดกลับแล้ว 2026-06-19 (ตอนทำ admin-confirm flow) | — |

---

## Phase 4 — Admin-Confirms-Users (✅ Done — setup + ทดสอบ + commit ครบ 2026-06-19)

> **เป้าหมาย:** เปลี่ยน signup flow จาก "user กดลิงก์ยืนยันใน email เอง" → **"admin อนุมัติ/ยืนยัน user"**
>
> **สถานะ (session 2026-06-19):** ✅ setup Supabase ครบ (profiles+trigger, bootstrap admin
> `earthharuethai@gmail.com`, deploy Edge Function `admin-users`, เปิด Confirm email กลับ) →
> ทดสอบ Playwright 390px ครบ 8/8 เคส ผ่านหมด → build + service_role ไม่หลุด bundle → commit แล้ว

### ข้อจำกัดทางเทคนิคที่ต้องรู้ (สำคัญ)

- confirm user (set `auth.users.email_confirmed_at`) **ต้องใช้ service_role ผ่าน Edge Function เท่านั้น**
  — SQL editor แก้ `auth.users` ตรง ๆ ไม่ได้ (`permission denied`), security-definer ก็ไม่รอด
- **service_role key ห้ามวางฝั่ง frontend** — อยู่เฉพาะใน Edge Function env (Supabase inject
  `SUPABASE_SERVICE_ROLE_KEY` ให้อัตโนมัติ); ทุก `VITE_*` ถูก bundle ไป client ห้ามใส่
- "ใครเป็น admin" เก็บใน `public.profiles.role` (SQL editor แก้ได้) → bootstrap admin คนแรกด้วย SQL

### กลไกหลัก (เลือกแล้ว)

คง **"Confirm email" เปิด** ใน Supabase → user ใหม่ login ไม่ได้จนกว่า admin จะ confirm
(`email_confirm: true` ผ่าน Edge Function) → ใช้ `email_confirmed_at` เดิมเป็น "ประตูอนุมัติ"
ไม่ต้องมี approved-flag แยก

### ขอบเขต admin panel
List + Confirm (พื้นฐาน) · Reject/Delete user · ดู user ทั้งหมด + สถานะ

---

### Checklist — Backend (Supabase)

- [x] **1. ตาราง `public.profiles`** (role) ✅ รันแล้ว 2026-06-19
  ```sql
  create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    role text not null default 'user' check (role in ('user','admin')),
    created_at timestamptz default now()
  );
  alter table public.profiles enable row level security;
  create policy "read own profile" on public.profiles for select using (auth.uid() = id);
  ```

- [x] **2. Trigger auto-create profile ตอน signup** ✅ รันแล้ว + backfill
  ```sql
  create function public.handle_new_user() returns trigger
  language plpgsql security definer set search_path = '' as $$
  begin
    insert into public.profiles (id) values (new.id) on conflict do nothing;
    return new;
  end; $$;
  create trigger on_auth_user_created
    after insert on auth.users for each row execute function public.handle_new_user();
  ```
  backfill user เดิม: `insert into public.profiles (id) select id from auth.users on conflict do nothing;`

- [x] **3. Bootstrap admin คนแรก** ✅ `earthharuethai@gmail.com` = admin (SQL editor — public table แก้ได้)
  ```sql
  update public.profiles set role = 'admin' where id = '<OWNER_USER_UUID>';
  ```
  หา UUID จาก Authentication → Users

- [x] **4. Edge Function `admin-users`** ✅ เขียนแล้วที่ `supabase/functions/admin-users/index.ts`
  (verify admin server-side, actions list/confirm/delete, CORS) — **ยังต้อง deploy**
  - **deploy:** Dashboard in-browser editor (Edge Functions → New function → วางโค้ดจากไฟล์) **หรือ** Supabase CLI
    (`supabase login` → `supabase link` → `supabase functions deploy admin-users`)
  - ไม่ต้องตั้ง secret เพิ่ม — Supabase inject `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` ให้ edge runtime อัตโนมัติ

- [x] **5. เปิด "Confirm email" กลับ** ✅ เปิดแล้ว ใน Authentication settings (Phase 3 ปิดไว้)

### Checklist — Frontend (React) — ✅ เขียนเสร็จทั้งหมด

- [x] **6.** `packages/shared/src/types.ts` — `AdminUser` ✅
- [x] **7.** `apps/web/src/lib/adminApi.ts` — `listUsers/confirmUser/deleteUser` ✅
- [x] **8.** `useAuthStore` — `isAdmin` (query `profiles.role`), reset ตอน signOut/SIGNED_OUT ✅
- [x] **9.** `apps/web/src/features/admin/AdminPage.tsx` — Pending/Confirmed + Confirm/Reject/Delete ✅
- [x] **10.** `router.tsx` — route `/admin` ✅
- [x] **11.** Route guard — `!isAdmin` → `<Navigate to="/" />` (ใน AdminPage) ✅
- [x] **12.** `ProfilePage.tsx` — ปุ่ม "Admin Panel" เฉพาะ isAdmin ✅
- [x] **13.** `AuthPage.tsx` — signupDone → "รอแอดมินอนุมัติ" (ตัดปุ่ม resend) ✅

### คำแนะนำเพิ่ม (ควรมี)

- **Defense in depth:** `isAdmin` ฝั่ง client ใช้แค่ซ่อน/โชว์ UI — Edge Function **ต้อง** verify role server-side เสมอ
- **Confirm-before-delete** + กัน admin ลบ account ตัวเอง
- **Pagination:** `listUsers()` default 50/page — เผื่อ user เยอะในอนาคต
- **(future)** audit: `confirmed_by uuid` / log ว่าใคร confirm ใคร
- หลัง implement: ตรวจ service_role ไม่หลุด client bundle (`grep -r SERVICE_ROLE apps/web/dist` ต้องไม่เจอ)

### ✅ เสร็จแล้ว 2026-06-19 (เดิม: resume here)

**โค้ด + setup + ทดสอบ + commit ครบทุกอย่าง:**

1. **4 ขั้นใน Supabase** — ทำครบแล้ว (profiles+trigger+backfill, bootstrap admin
   `earthharuethai@gmail.com`, deploy Edge Function `admin-users`, เปิด Confirm email)
2. **ทดสอบ Playwright 390px ครบ 8/8 เคส ผ่านหมด** (ดูผลด้านล่าง)
3. **commit แล้ว** — `pnpm build` ผ่าน, `service_role` ไม่หลุดเข้า client bundle (grep dist = 0)

> **หมายเหตุ bug เล็ก (ต่ำ):** navigate ตรงไป `/admin` ทันทีหลัง login จะถูก redirect กลับ `/`
> เพราะ `loadRole()` (query `profiles.role`) เป็น async ยังไม่เสร็จตอน guard เช็ค — กดปุ่ม Admin
> Panel จากหน้า Profile (หลัง role โหลดเสร็จ) ใช้ได้ปกติ. ไม่กระทบความปลอดภัย (Edge Function
> verify role server-side อยู่แล้ว) — ไว้ปรับ guard ให้รอ role โหลดเสร็จในอนาคต

### Verification — 8 เคส (Playwright 390px) — ✅ ผ่านครบ 2026-06-19

1. ✅ สมัคร user ใหม่ → เห็น "รอแอดมินอนุมัติ" (ไม่มีปุ่ม resend — signUp UI bug หายเองเพราะเปิด Confirm email)
2. ✅ login ด้วย user ใหม่ → ติด "Email not confirmed"
3. ✅ login เป็น admin → Profile เห็นปุ่ม **Admin Panel**
4. ✅ เข้า `/admin` → เห็น user ใหม่ในกลุ่ม **Pending** (edge function `list` ทำงาน + Delete ตัวเอง disabled)
5. ✅ กด **Confirm** → user ย้ายไป Confirmed (edge function `confirm`)
6. ✅ login ด้วย user ที่เพิ่ง confirm → เข้าได้
7. ✅ กด **Delete** → confirm dialog → หายจาก list + auth.users (edge function `delete`)
8. ✅ login เป็น user ธรรมดา → เข้า `/admin` ตรง ๆ → redirect กลับ `/` (guard) + ไม่มีปุ่ม Admin Panel
+ ✅ `pnpm build` ผ่าน · `grep -ri service_role dist` = 0 (key ไม่หลุด client)
+ ⚠️ `pnpm lint`: 1 error เดิมใน `DashboardPage.tsx` (react-hooks/preserve-manual-memoization)
  — ไม่เกี่ยว Phase 4, มีอยู่ก่อนแล้วบน main, ไฟล์ admin ทั้งหมด lint สะอาด

### Phase 4+ (idea ต่อยอด — ยังไม่ plan)

- Coach-athlete linking (invite code / email)
- Coach dashboard: ดู progress นักกีฬาหลายคน
- Push notifications: เตือนวันซ้อม
- Program sharing: share ลิงก์ custom program

---

## Phase 4 — Social (Coach-Athlete / Program Sharing / In-app Reminder) — session 2026-06-21

> **สถานะ:** ✅ **DONE — merged เข้า main + deploy prod + ทดสอบ prod ผ่าน (2026-06-22)**
> Backend setup + e2e 7/7 + bug fix + merge + prod retest ครบหมด. แผนเต็ม: `~/.claude/plans/log-md-encapsulated-leaf.md`
>
> **merge commit `f6529fe`** บน `main` (merged branch `phase4-social-coach-sharing` แบบ --no-ff, push แล้ว
> → Vercel auto-deploy). bug fix `e0409b6` (button nesting). Phase 4 commit เดิม `bf3020f`.

### ✅ Backend setup + e2e — session 2026-06-22

**STEP 1 — SQL section 2b** ✅ รันใน Supabase `rhilcsfhibymgyoaltem` แล้ว ("Success. No rows returned")
→ ได้ตาราง `coach_athlete` / `shared_programs` / `notifications` + policy coach-reads-athlete

**STEP 2 — Edge Function `coach`** ✅ deploy ผ่าน Dashboard (วิธี A) แล้ว

**STEP 3 — e2e (Playwright 390px) ผ่าน 7/7:**
1. ✅ Linking — athlete A กรอก email โค้ช → "Connected to coach.test@atlaslog.app" → โค้ชเห็น A ใน `/coach` + notification banner "athlete.a connected to you as an athlete" + badge "1" บนปุ่ม Profile
2. ✅ Coach dashboard — โค้ชเปิด detail A → 1 WORKOUT + "Tue — Bench Focus · 0.4k" (อ่าน session ข้าม user ผ่าน RLS สำเร็จ)
3. ✅ RLS isolation — **พิสูจน์เชิงประจักษ์:** หลัง unlink โค้ช query `sessions?user_id=eq.<A>` ตรง ๆ ผ่าน REST ได้ `200 / 0 rows` (ก่อน unlink เห็น 1) → ข้อมูลยังอยู่ใน DB แต่ RLS ตัด access. + guard redirect `/coach/:id` ตรง ๆ
4. ✅ Read-only — หน้า detail มีแต่ view (Back/stats/recent workouts) ไม่มีปุ่มแก้/ลบ
5. ✅ Program sharing — โค้ช import .xlsx เป็น custom → กด Share ได้ code `KB22FT` → A กรอก code (Programs → ไอคอน link) → โผล่ใน MY PROGRAMS ของ A (round-trip ครบ)
6. ✅ Reminder — notification banner + badge บน Profile → กด **MARK ALL READ** → banner + badge หาย (`read_at` persist)
7. ✅ Unlink — โค้ชกด Unlink A → confirm dialog → MY ATHLETES (0) + RLS ตัด access (ดูข้อ 3)
+ ✅ `pnpm build` ผ่าน · `grep -ri service_role apps/web/dist` = 0

**บัญชีทดสอบ:** บันทึกใน `TEST_ACCOUNTS.md` (gitignored) — coach.test / athlete.a @atlaslog.app (confirmed),
athlete.b ไม่ถูกสร้างเพราะ **email rate limit** (Supabase built-in SMTP ~2/ชม.) → ทดสอบ RLS ด้วย unlink แทน

**bug เล็กที่เจอ + แก้แล้ว (commit `e0409b6`):** ปุ่ม Share program ถูกวางใน `<button>` การ์ด custom program
→ invalid DOM nesting (`<button>` ซ้อน `<button>`) → React hydration warning. **แก้:** เปลี่ยนการ์ด custom program
จาก `<button>` เป็น `<div role="button" tabIndex={0}>` + onKeyDown (Enter/Space) → console สะอาด, verify แล้ว

### ✅ STEP 4 — Merge + deploy + prod retest — DONE 2026-06-22
- [x] merge branch `phase4-social-coach-sharing` → `main` แบบ --no-ff (`f6529fe`) + push → Vercel auto-deploy
- [x] prod build ขึ้นจริง — section COACHING render บน https://atlaslog-web.vercel.app/profile
- [x] prod linking ผ่าน — athlete A connect → "Connected to coach.test@atlaslog.app"
      (edge function `coach` resolve-link ทำงานผ่านโดเมน prod, CORS OK เหมือน Phase 3.5)

### ทำไม
roadmap เดิม "Phase 4 = Social" ยังไม่เคยเริ่ม — ที่ commit `edf1f70` ทำจริงคือ admin-confirm
(เป็น Phase 3.5). เฟสนี้ทำให้แอปใช้เป็น "ทีม" ได้: โค้ชดู progress ลูกศิษย์ + แชร์โปรแกรม +
เตือนในแอป (in-app, ไม่ลง push infra — เลื่อน Web Push ไว้เพราะ iOS ต้องติดตั้ง PWA + free tier ไม่มี cron)

### กลไกหลัก
- **"coach" เป็น relational ไม่ใช่ role** — ไม่แตะ `profiles.role` (`'user'|'admin'`) ใครมีลูกศิษย์ผูกอยู่ = เป็นโค้ช
- **อ่านข้าม user ผ่าน RLS** (โค้ชอ่าน session/program ลูกศิษย์), **resolve/mutation ข้าม user ผ่าน Edge Function `coach`** (เลียนแบบ `admin-users`)
- **โค้ช read-only** ใน v1
- coach code = 8 ตัวแรกของ user uuid (หรือกรอก email ก็ได้)

### Backend (รออยู่ — ผู้ใช้ต้องทำใน Supabase)
- [ ] รัน SQL ใหม่ใน `SUPABASE_SETUP.md` section **2b** — ตาราง `coach_athlete`, `shared_programs`,
  `notifications` + policy "coach reads athlete sessions/programs"
- [ ] deploy edge function `supabase/functions/coach/index.ts` (actions: `resolve-link`, `list-athletes`)

### Frontend (เสร็จ)
- `packages/shared/src/types.ts` — `CoachLink`, `AthleteSummary`, `SharedProgram`, `AppNotification`
- `apps/web/src/lib/coachApi.ts` — linkCoach/listAthletes (edge fn) + unlink/getAthlete* (RLS)
- `apps/web/src/lib/shareApi.ts` — createShare (gen code 6 ตัว) / importShare
- `apps/web/src/lib/notificationsApi.ts` — fetch/markRead/markAllRead
- `useAuthStore` — เพิ่ม `isCoach` + `notifications` + `refreshNotifications` (load ตอน SIGNED_IN, reset ตอน SIGNED_OUT)
- `features/coach/CoachPage.tsx` + `AthleteDetailPage.tsx` + route `/coach`, `/coach/:athleteId` (guard `!isCoach`)
- `ProfilePage` — section COACHING (my coach code + copy, connect-a-coach) + ปุ่ม Coach Panel
- `ProgramsPage` — ปุ่ม Share ในการ์ด custom program + Import-by-code ใน header (2 sheet ใหม่)
- In-app reminder: badge unread บนปุ่ม Profile ใน `BottomNav` + banner notification & "today's session" ใน `DashboardPage`
- icons ใหม่ใน `components/icons/index.tsx`: IconUsers/IconShare/IconBell/IconLink/IconCopy

### ผลตรวจ (2026-06-21)
- ✅ `pnpm build` ผ่าน (tsc + vite)
- ✅ `pnpm --filter web lint` สะอาด — เหลือ **1 error เดิม** `DashboardPage activeProgramInfo`
  (`preserve-manual-memoization`) ที่มีอยู่ก่อนแล้วบน main, ไม่เกี่ยวเฟสนี้
- ✅ `grep -ri service_role apps/web/dist` = 0 (service_role ไม่หลุด client)
- ✅ smoke test (Playwright 390px): `/login` render ปกติ 0 console error
- ⏳ **e2e เต็ม (3 บัญชี: coach/athlete A/athlete B) รอ backend setup** — เคสตามแผน:
  linking, coach อ่านได้เฉพาะลูกศิษย์ตัวเอง (RLS isolation), program sharing round-trip, reminder badge, unlink ตัดสิทธิ์

### 🔜 สิ่งที่ต้องทำต่อ (RESUME HERE — session ถัดไป)

> โค้ด push แล้ว (branch `phase4-social-coach-sharing`) แต่ **ยังใช้งานจริงไม่ได้** จนกว่าจะ setup
> backend. ทำตามลำดับนี้:

**STEP 1 — รัน SQL ใน Supabase** (โปรเจกต์ `rhilcsfhibymgyoaltem` → SQL Editor)
- [ ] เปิด `SUPABASE_SETUP.md` section **2b** → copy SQL ทั้งบล็อก → run
- [ ] ตรวจว่าได้ตาราง: `coach_athlete`, `shared_programs`, `notifications` (Table Editor)
- [ ] ตรวจ policy ใหม่บนตารางเดิม: `coach reads athlete sessions` + `coach reads athlete programs`
      (Database → Policies → ดู `sessions` / `custom_programs`)

**STEP 2 — Deploy Edge Function `coach`**
- [ ] วิธี A (Dashboard): Edge Functions → New function → ชื่อ **`coach`** → วางโค้ดจาก
      `supabase/functions/coach/index.ts` → Deploy
- [ ] วิธี B (CLI ในเซสชัน prefix `!`): `npx supabase login` → `npx supabase link --project-ref
      rhilcsfhibymgyoaltem` → `npx supabase functions deploy coach`
- [ ] **ไม่ต้องตั้ง secret เพิ่ม** — Supabase inject `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` ให้เอง

**STEP 3 — e2e เต็ม (Playwright 390px) ด้วย 3 บัญชี: coach / athlete A / athlete B**
- [ ] **Linking:** athlete A → Profile → กรอก coach code (8 ตัวแรกของ uuid โค้ช หรือ email โค้ช) →
      "Connected to ..." → โค้ช login เห็น A ใน `/coach` + badge แจ้งเตือนขึ้นบนปุ่ม Profile
- [ ] **Coach dashboard:** โค้ชเปิด `/coach/:athleteId` ของ A → เห็น session/program ของ A
- [ ] **RLS isolation (สำคัญ):** โค้ชเปิด detail ของ B (ไม่ได้ผูก) → ต้อง **ไม่เห็น** ข้อมูล
- [ ] **Read-only:** โค้ชไม่มีปุ่มแก้ข้อมูลลูกศิษย์ (มีแต่ view)
- [ ] **Program sharing:** A กด Share โปรแกรม → ได้ code → B กรอก code (Programs → ไอคอน link) →
      โปรแกรมโผล่ใน "MY PROGRAMS" ของ B + sync ขึ้น Supabase (ตรวจ row ใน `custom_programs`)
- [ ] **Reminder:** banner "TODAY'S SESSION" ขึ้นบน Dashboard ถ้าวันนี้ตรงวันซ้อม +
      banner notification ลดลงเมื่อกด "MARK ALL READ"
- [ ] **Unlink:** โค้ชกด Unlink A → A หายจาก list + โค้ชเปิด detail A ไม่เห็นข้อมูลแล้ว (RLS ตัด)
- [ ] `grep -ri service_role apps/web/dist` = 0 (ย้ำหลัง build)

**STEP 4 — Merge + deploy**
- [ ] เปิด PR: https://github.com/Nippitpon/atlaslog/pull/new/phase4-social-coach-sharing
- [ ] merge เข้า `main` → Vercel auto-deploy → ทดสอบ prod ซ้ำ (linking + CORS ผ่านโดเมน prod เหมือน Phase 3.5)

**ข้อควรระวัง / known issues ที่ต้องเช็คตอน e2e**
- ⚠️ `isCoach` โหลดแบบ async (เหมือน `isAdmin`) → navigate ตรงไป `/coach` ทันทีหลัง login อาจโดน
  redirect กลับ `/` (guard race เดิม) — กดปุ่ม Coach Panel จาก Profile ใช้ได้ปกติ. ความเร่งด่วนต่ำ
- ⚠️ `list-athletes` / `resolve-link` ใน edge function ใช้ `listUsers({ perPage: 1000 })` resolve
  email/uuid → ถ้า user เกิน 1000 ต้องทำ pagination (future)
- ⚠️ `shared_programs` select policy = authenticated ใด ๆ อ่านได้ (ใช้ code เป็น capability — code
  เดายาก) — ยอมรับได้สำหรับ hobby tier
- ⚠️ lint error เดิม `DashboardPage activeProgramInfo` (preserve-manual-memoization) ยังอยู่ —
  มีก่อน Phase 4, ไม่ต้องแก้ในเฟสนี้

**ยังไม่ได้ทำ (เลื่อนเป็น Phase 5)**
- Push notifications (Web Push / VAPID + Service Worker + PWA manifest) — iOS ต้องติดตั้ง PWA ก่อน
  + free tier ไม่มี cron สำหรับ "เตือนวันซ้อม" → เลื่อนไว้ ใช้ in-app reminder แทนใน Phase 4
- โค้ชแก้ไข/มอบหมายโปรแกรมให้ลูกศิษย์ (ตอนนี้ read-only) — future
- audit log: ใครผูก/แชร์กับใคร — future

## ไฟล์สำคัญที่ต้องรู้

```
SUPABASE_SETUP.md          → คู่มือ setup Supabase ทีละขั้น
LOGIN_GUIDE.md             → คู่มือ sign up / sign in / data sync
apps/web/.env.example      → ตัวอย่าง env vars ที่ต้องการ
apps/web/vercel.json       → Vercel monorepo build config
apps/web/src/lib/supabase.ts       → Supabase client
apps/web/src/store/useAuthStore.ts → Auth state + actions + pull-on-login
apps/web/src/features/auth/AuthPage.tsx → Login/Register UI
```

---

## Dev Commands

```bash
pnpm dev      # localhost:5173
pnpm build    # check TS errors + production build
pnpm lint     # ESLint
```
