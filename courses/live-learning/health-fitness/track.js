/* Health & Fitness Basics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons: desk day, sleep, movement, plate, desk setup, strength, energy balance, heart-rate zones,
 * habits, the Japanese health check, crunch weeks and team wellness plans.
 * General education, not medical advice; guidelines as of 2026, check the official source. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Sleep',
      rows: [
        ['How much', 'Adults: 7 hours or more (US sleep medicine societies); regular times matter too'],
        ['Cycles', 'About 90 minutes each; deep sleep early in the night, REM late'],
        ['Anchors', 'Same wake-up time every day, daylight soon after waking'],
        ['Caffeine', 'Half-life about 5 hours (varies); set an early cut-off, for example noon or 14:00'],
        ['Avoid', 'Big weekend lie-ins, alcohol as a sleep aid, screens in bed']
      ]
    },
    {
      h: 'Movement',
      rows: [
        ['WHO 2020 (adults 18–64)', '150–300 min moderate or 75–150 min vigorous a week, or a mix'],
        ['Strength', 'Muscle-strengthening on 2+ days a week, all major muscle groups'],
        ['Sitting', 'Sit less; stand and move about every 30 minutes'],
        ['Japan 2023 guide', 'About 60 min of walking-level activity a day, roughly 8,000 steps (adults)'],
        ['Talk test', 'Moderate: talk, not sing · vigorous: only a few words'],
        ['Heart-rate zones', 'Max ≈ 220 − age · moderate ≈ 64–76% · vigorous ≈ 77–93%']
      ]
    },
    {
      h: 'Food',
      rows: [
        ['Plate model', '½ vegetables and fruit · ¼ protein · ¼ (whole) grains · water or tea'],
        ['Ichiju-sansai', 'Rice, soup, one main dish, two sides; watch the salt'],
        ['Protein baseline', 'About 0.8 g per kg body weight a day; spread over meals'],
        ['Energy out', 'BMR (largest) + digestion (~10%) + NEAT + exercise'],
        ['Weight change', 'Small, steady gap; the body adapts, so progress slows over time']
      ]
    },
    {
      h: 'Desk setup',
      rows: [
        ['Screen', 'Top at or a little below eye level, about an arm’s length away'],
        ['Laptop', 'Stand + separate keyboard and mouse'],
        ['Body', 'Elbows near 90°, shoulders relaxed, feet flat, lower back supported'],
        ['Eyes', '20-20-20: every 20 min, look 6 m away for 20 s'],
        ['Pain', 'Lasting or returning pain: see a doctor or physiotherapist']
      ]
    },
    {
      h: 'Habits',
      rows: [
        ['Habit loop', 'Cue → routine → reward; swap the routine, keep cue and reward'],
        ['If-then plan', '“If X, then I will Y”; stack it on an existing habit'],
        ['Start tiny', 'A version you can do on your worst day'],
        ['Environment', 'Make the good choice easy and the bad one harder'],
        ['How long', 'One study: median 66 days (18–254); never miss twice']
      ]
    },
    {
      h: 'Japan at work',
      rows: [
        ['Kenko shindan (健康診断)', 'Yearly health check provided by employers'],
        ['BMI (JASSO)', '25 or more = obesity (WHO: 25–29.9 overweight)'],
        ['Waist line', 'Men 85 cm, women 90 cm (metabolic-syndrome screening)'],
        ['Specific health guidance', 'Ages 40–74; since 2024 success ≈ −2 cm waist, −2 kg'],
        ['Overtime', 'In principle 45 h a month and 360 h a year; check with HR'],
        ['Stress check', 'Yearly, required for workplaces with 50+ workers; health data is sensitive personal data (APPI)']
      ]
    }
  ],
  project: {
    title: 'My 4-Week Desk-Worker Health Plan',
    intro: 'Build a personal, realistic 4-week plan for sleep, movement, food and habits, based on a one-week baseline. You will track it and write a short review at the end. This is education, not medical advice: if you have a health condition, check the plan with a doctor first.',
    steps: [
      '<b>Baseline week.</b> For 7 days, write down bedtime and wake time, caffeine times, minutes of moderate and vigorous activity, strength sessions, and one photo of lunch.',
      '<b>Score the baseline.</b> Average sleep hours, moderate-equivalent minutes (vigorous × 2), strength days, longest unbroken sitting block, and how many lunches were “half vegetables”.',
      '<b>Pick three goals.</b> One for sleep, one for movement, one for food. Each must be small, specific and checkable (for example “lights out 23:00 on weeknights”).',
      '<b>Write if-then plans.</b> One per goal, tied to a cue you already have (“After I close my laptop at lunch, I walk for 10 minutes”).',
      '<b>Fix the desk.</b> Run the 4-point desk check and set reminders for 20-20-20 and a stand-up every 30 minutes.',
      '<b>Plan strength.</b> Two 20-minute sessions a week covering squat, hinge, push, pull and core, with a progression for weeks 2–4.',
      '<b>Track for 4 weeks.</b> A tick per goal per day; if you miss a day, never miss twice.',
      '<b>Review.</b> Compare week 4 with the baseline and decide what to keep, change or add next.'
    ],
    starter: [
      '# My 4-Week Desk-Worker Health Plan',
      '',
      '## Baseline (week 0)',
      '- Average sleep: __ h · wake time range: __–__',
      '- Last caffeine (average): __:__',
      '- Moderate-equivalent minutes: __ · strength days: __',
      '- Longest sitting block: __ min',
      '- Lunches with half vegetables: __ / 7',
      '',
      '## Goals',
      '1. Sleep: ...',
      '2. Movement: ...',
      '3. Food: ...',
      '',
      '## If-then plans',
      '- If ..., then I will ...',
      '',
      '## Strength (2× a week)',
      '- Squat: ... · Hinge: ... · Push: ... · Pull: ... · Core: ...',
      '',
      '## Tracker',
      '| Week | Sleep | Move | Food |',
      '|------|-------|------|------|',
      '',
      '## Review (end of week 4)',
      '- Kept: ... · Changed: ... · Next: ...'
    ].join('\n'),
    done: [
      'A baseline week with sleep, activity, caffeine and lunch data',
      'Three specific, checkable goals (sleep, movement, food), each with an if-then plan',
      'Weekly moderate-equivalent minutes calculated correctly (vigorous counted double)',
      'A two-day strength plan covering all five patterns, with a progression',
      'A completed 4-week tracker and a written review compared with the baseline'
    ],
    stretch: [
      'Add a heart-rate zone check to one session a week and compare it with the talk test.',
      'Turn the plan into a 12-week team challenge outline with privacy rules and group-level reporting.',
      'Bring your last health-check results and your plan to the occupational physician or your clinic and ask for feedback.'
    ]
  }
};
