import type { AchievementCategory, AchievementTier } from '@atlaslog/shared'

// Every tunable number of Achievements / EXP / Level, in one file, in the same
// order as the rows of docs/achievements-thresholds.xlsx. Nothing is stored, so
// changing a value here and deploying re-scores everyone on next load. Ids carry
// the TIER, never the threshold, so a retuned number doesn't look like a new
// achievement (docs/achievements-design.md §9).

export type LadderTiers = readonly [bronze: number, silver: number, gold: number, platinum: number]

export interface AchievementSpec {
  // `<category>.<name>`; an unlocked step is `<category>.<name>.<tier>`.
  id: string
  category: AchievementCategory
  title: string
  // What has to happen, in the app's UI language.
  condition: string
  unit: string
  // Four steps, or 'special' for a one-off.
  tiers: LadderTiers | 'special'
  // Pace: a smaller value is the better one.
  lowerIsBetter?: boolean
}

// ── Sheet "Achievements" ─────────────────────────────────────────────────────
export const ACHIEVEMENT_SPECS: AchievementSpec[] = [
  // หมวด 1 — Fitness Tracking (open from the start)
  { id: 'fit.first-step', category: 'fitness', title: 'First Step', condition: 'จบ workout แรก', unit: '', tiers: 'special' },
  { id: 'fit.showing-up', category: 'fitness', title: 'Showing Up', condition: 'จำนวน workout (ยก + วิ่ง)', unit: 'ครั้ง', tiers: [10, 50, 150, 365] },
  { id: 'fit.weekly-habit', category: 'fitness', title: 'Weekly Habit', condition: 'สัปดาห์ติดกันที่ซ้อม ≥ 3 ครั้ง', unit: 'สัปดาห์', tiers: [4, 12, 26, 52] },
  { id: 'fit.time-under-iron', category: 'fitness', title: 'Time Under Iron', condition: 'เวลาซ้อมรวม (ยก + วิ่ง)', unit: 'ชม.', tiers: [10, 50, 150, 500] },
  { id: 'fit.heavy-mover', category: 'fitness', title: 'Heavy Mover', condition: 'น้ำหนักยกรวม (tonnage)', unit: 'ตัน', tiers: [10, 100, 500, 2000] },
  { id: 'fit.full-body-week', category: 'fitness', title: 'Full Body Week', condition: 'สัปดาห์ที่ฝึกครบ 6 กลุ่มกล้ามเนื้อ', unit: 'สัปดาห์', tiers: [1, 4, 12, 26] },
  { id: 'fit.know-yourself', category: 'fitness', title: 'Know Yourself', condition: 'สัปดาห์ที่มีการชั่งน้ำหนักตัว', unit: 'สัปดาห์', tiers: [1, 4, 12, 52] },
  { id: 'fit.composition-check', category: 'fitness', title: 'Composition Check', condition: 'บันทึก % ไขมัน / มวลกล้ามเนื้อครั้งแรก', unit: '', tiers: 'special' },
  { id: 'fit.comeback', category: 'fitness', title: 'Comeback', condition: 'กลับมาซ้อมหลังหายไป ≥ 21 วัน', unit: '', tiers: 'special' },
  { id: 'fit.early-bird', category: 'fitness', title: 'Early Bird', condition: 'ซ้อมก่อน 07:00', unit: 'ครั้ง', tiers: [1, 10, 30, 100] },

  // หมวด 2 — Powerlifting (unlocked by finishing a POWERLIFTING-tagged program)
  { id: 'pl.tested', category: 'powerlifting', title: 'Tested', condition: 'บันทึก 1RM test ครั้งแรก', unit: '', tiers: 'special' },
  { id: 'pl.plate-squat', category: 'powerlifting', title: 'Plate Club — Squat', condition: '1RM Squat', unit: 'kg', tiers: [100, 140, 180, 220] },
  { id: 'pl.plate-bench', category: 'powerlifting', title: 'Plate Club — Bench', condition: '1RM Bench', unit: 'kg', tiers: [60, 100, 140, 180] },
  { id: 'pl.plate-deadlift', category: 'powerlifting', title: 'Plate Club — Deadlift', condition: '1RM Deadlift', unit: 'kg', tiers: [140, 180, 220, 260] },
  { id: 'pl.total', category: 'powerlifting', title: 'The Total', condition: 'SBD Total (1RM ดีที่สุด 3 ท่ารวมกัน)', unit: 'kg', tiers: [300, 450, 600, 750] },
  { id: 'pl.relative-strength', category: 'powerlifting', title: 'Relative Strength', condition: 'Total ÷ น้ำหนักตัว', unit: '× BW', tiers: [4, 5, 6, 7] },
  { id: 'pl.pr-hunter', category: 'powerlifting', title: 'PR Hunter', condition: 'จำนวน PR (≤ 1 / ท่า / สัปดาห์)', unit: 'ครั้ง', tiers: [1, 10, 25, 50] },
  { id: 'pl.program-finisher', category: 'powerlifting', title: 'Program Finisher', condition: 'จบโปรแกรม POWERLIFTING', unit: 'โปรแกรม', tiers: [1, 3, 6, 12] },
  { id: 'pl.iron-discipline', category: 'powerlifting', title: 'Iron Discipline', condition: 'จบโปรแกรม POWERLIFTING โดย skip ≤ 10% ของวัน', unit: 'โปรแกรม', tiers: [1, 3, 6, 12] },
  { id: 'pl.peak-week', category: 'powerlifting', title: 'Peak Week', condition: 'ซ้อมครบทุกวันของสัปดาห์ Peaking / Taper', unit: 'สัปดาห์', tiers: [1, 3, 6, 12] },
  { id: 'pl.competition-reps', category: 'powerlifting', title: 'Competition Reps', condition: 'จำนวน rep ของ Squat / Bench / Deadlift', unit: 'rep', tiers: [1000, 5000, 15000, 40000] },
  { id: 'pl.self-aware', category: 'powerlifting', title: 'Self-Aware', condition: 'set ที่บันทึก RPE จริง', unit: 'set', tiers: [50, 250, 1000, 3000] },

  // หมวด 3 — Hybrid (unlocked by finishing a HYBRID-tagged program)
  { id: 'hyb.first-run', category: 'hybrid', title: 'First Run', condition: 'บันทึกการวิ่งครั้งแรก', unit: '', tiers: 'special' },
  { id: 'hyb.mileage', category: 'hybrid', title: 'Mileage', condition: 'ระยะวิ่งรวม', unit: 'km', tiers: [25, 100, 500, 1500] },
  { id: 'hyb.distance-badge', category: 'hybrid', title: 'Distance Badge', condition: 'วิ่งครั้งเดียวได้ระยะ', unit: 'km', tiers: [5, 10, 21.1, 42.2] },
  { id: 'hyb.pace-setter', category: 'hybrid', title: 'Pace Setter', condition: 'วิ่ง ≥ 5 km ด้วย pace เฉลี่ย ≤', unit: 'นาที/km', tiers: [6, 5.5, 5, 4.5], lowerIsBetter: true },
  { id: 'hyb.double-day', category: 'hybrid', title: 'Double Day', condition: 'ยก + วิ่งในวันเดียวกัน', unit: 'วัน', tiers: [1, 10, 30, 100] },
  { id: 'hyb.hybrid-week', category: 'hybrid', title: 'Hybrid Week', condition: 'สัปดาห์ติดกันที่ยก ≥ 2 + วิ่ง ≥ 2', unit: 'สัปดาห์', tiers: [2, 8, 16, 32] },
  { id: 'hyb.balanced-month', category: 'hybrid', title: 'Balanced Month', condition: 'เดือนที่ยก ≥ 8 ครั้ง และวิ่ง ≥ 40 km', unit: 'เดือน', tiers: [1, 3, 6, 12] },
  { id: 'hyb.strong-fast', category: 'hybrid', title: 'Strong & Fast', condition: 'Total ≥ 4× BW และ 5K ≤ 25:00 ภายใน 90 วัน', unit: '', tiers: 'special' },
  { id: 'hyb.thousand-10k', category: 'hybrid', title: '1000 lb + 10K', condition: 'Total ≥ 453.6 kg และเคยวิ่ง 10K', unit: '', tiers: 'special' },
  { id: 'hyb.hybrid-plan-done', category: 'hybrid', title: 'Hybrid Plan Done', condition: 'จบโปรแกรม HYBRID', unit: 'โปรแกรม', tiers: [1, 3, 6, 12] },
]

// Parameters inside the conditions above (the "ปรับได้" notes in the sheet).
export const RULES = {
  weeklyHabitMinWorkouts: 3,
  comebackGapDays: 21,
  earlyBirdBeforeHour: 7,
  ironDisciplineMaxSkip: 0.10,
  paceMinKm: 5,
  hybridWeekMinLifts: 2,
  hybridWeekMinRuns: 2,
  balancedMonthMinLifts: 8,
  balancedMonthMinKm: 40,
  strongFastMinBw: 4,
  strongFastMax5kMin: 25,
  strongFastWindowDays: 90,
  thousandLbKg: 453.6,
  thousandRunKm: 10,
  // The six groups Full Body Week and the diversity EXP count ('Other' excluded).
  muscleGroups: ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'],
} as const

// ── Sheet "Achievement EXP" ──────────────────────────────────────────────────
export const TIER_EXP: Record<AchievementTier, number> = {
  bronze: 100,
  silver: 250,
  gold: 500,
  platinum: 1000,
  special: 300,
}

// ── Sheet "EXP Sources" ──────────────────────────────────────────────────────
export const EXP = {
  sessionBase: 40, sessionPerSet: 2, sessionCap: 100,
  runBase: 30, runPerKm: 10, runCap: 150,
  programDayDone: 20,
  programWeekDone: 100,
  programComplete: 500,
  pr: 100,                          // at most 1 per lift per week
  activeWeekMinWorkouts: 3, activeWeekPerStreak: 25, activeWeekCap: 250,
  muscleGroupPerWeek: 10, muscleGroupCap: 60,
  weighIn: 10,                      // at most 1 per week
  dailyCap: 400,                    // per-day training EXP only
}

// ── Sheet "Level & Tier" ─────────────────────────────────────────────────────
export const LEVEL = { base: 200, step: 50, max: 99 }

export const ATHLETE_TIERS: { name: string; fromLevel: number }[] = [
  { name: 'Rookie', fromLevel: 1 },
  { name: 'Iron', fromLevel: 10 },
  { name: 'Steel', fromLevel: 20 },
  { name: 'Ironforged', fromLevel: 35 },
  { name: 'Titan', fromLevel: 50 },
  { name: 'Legend', fromLevel: 75 },
]
