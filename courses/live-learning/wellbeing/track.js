/* Mindfulness & Wellbeing track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. General education, not medical advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Stress & the body',
      rows: [
        ['Stress response', 'Body and mind getting ready for a demand; built for short, physical threats — a deadline can trigger the same system'],
        ['Fight-or-flight', 'The amygdala spots a threat → adrenaline (heart and breathing speed up) → cortisol (fuel for a longer demand); focus narrows'],
        ['Rest-and-digest', 'When the demand ends, heart rate settles and thinking widens again'],
        ['Some stress helps', 'Short, manageable stress can sharpen focus; too little = bored, too much = overwhelmed (Yerkes–Dodson, a rough guide)'],
        ['Chronic stress', 'No recovery between demands — often poor sleep, tension, irritability, low mood. Recovery gaps matter'],
        ['Get help when', 'It lasts for weeks or stops you coping → talk to a doctor or mental-health professional']
      ]
    },
    {
      h: 'Breathing, attention & mindfulness',
      rows: [
        ['Slow breathing', 'In through the nose ~4 s, out slowly ~6 s → about 6 breaths a minute; a longer out-breath often helps you settle'],
        ['Box breathing', 'In 4 · hold 4 · out 4 · hold 4 — skip the holds if uncomfortable; dizzy? stop and breathe normally'],
        ['Mindfulness', 'Paying attention to the present, on purpose, without judging it (made widely known by Kabat-Zinn’s MBSR course)'],
        ['The loop', 'Anchor → wander (normal) → notice (“ah, thinking”) → return. Each return is one rep; a busy session = many reps'],
        ['Start small', '5 minutes, same time each day; informal practice: one mindful cup of tea or walk'],
        ['At work', '1 minute before a meeting or a hard email · 3 slow breaths when you notice tension']
      ]
    },
    {
      h: 'Sleep',
      rows: [
        ['How much', 'Most adults need about 7–9 hours a night'],
        ['Two systems', 'Sleep pressure builds while you are awake · the body clock runs a ~24-hour cycle; morning daylight helps set it'],
        ['Sleep cycles', 'About 90 minutes each, 4–6 a night: light → deep → REM; more deep sleep early, more REM near morning'],
        ['Habits that often help', 'Same wake time (even weekends) · no caffeine ~8 h before bed · dim screens in the last hour · cool, dark, quiet room'],
        ['Can’t sleep?', 'Awake ~20 min → get up, do something calm in dim light, return when sleepy · one lie-in doesn’t fully repay sleep debt'],
        ['See a doctor if', 'Poor sleep lasts weeks and affects your day, or loud snoring with pauses in breathing']
      ]
    },
    {
      h: 'Thoughts & reframing',
      rows: [
        ['ABC model (Ellis, CBT)', 'Activating event → Belief (the thought) → Consequence (feeling, action); B drives much of C'],
        ['Catch it', 'Automatic thoughts are fast, believable, often extreme; rate the feeling 0–100'],
        ['Step back', '“I notice I’m having the thought that…”'],
        ['Thinking traps', 'Catastrophising · mind-reading · all-or-nothing · labelling — ask “what would I tell a friend?”'],
        ['Check & rebalance', 'Evidence for and against → a realistic (not forced-positive) thought → re-rate → one helpful action'],
        ['Get help', 'Low or anxious most days for 2+ weeks → doctor; thoughts of harming yourself → get help now (crisis line, emergency services)']
      ]
    },
    {
      h: 'Movement & energy',
      rows: [
        ['Movement snacks', 'Every 30–60 min move for 2–5 min: stand, stretch, stairs, refill water; a 10-min walk after lunch'],
        ['Talk test', 'Light: you could sing · moderate: you can talk, not sing · vigorous: only a few words'],
        ['WHO (2020), adults', '150–300 min moderate (or 75–150 min vigorous) a week + muscle strengthening on 2+ days; sit less'],
        ['Example', '5 × 30 min brisk walking = 150 min a week'],
        ['Make it easy', 'Stack it on a habit (walk after lunch) · walking 1:1s · stand for calls'],
        ['Safety', 'Build up gradually; ask a doctor first with a health condition, pain, dizziness or pregnancy; stop if chest pain or faint']
      ]
    },
    {
      h: 'Resilience & digital wellbeing',
      rows: [
        ['Resilience', 'Bending and recovering, not never breaking — skills you can practise; feeling the dip is normal'],
        ['After a setback', 'Name it → sort: control / influence / can’t control → check thinking traps → one small next step'],
        ['Resilience bank', 'Connection · rest · meaning · skills (calm breathing, problem-solving); stress + recovery → growth'],
        ['Attention', 'Many apps are designed to pull you back; every quick check costs extra minutes to refocus'],
        ['Design your setup', 'Non-essential notifications off · batch messages a few times a day · phone out of sight when focusing'],
        ['Boundaries', 'No screens 30–60 min before bed, charge the phone outside the bedroom · show your “off” hours, use scheduled send']
      ]
    },
    {
      h: 'Burnout & getting help',
      rows: [
        ['What it is', 'WHO (ICD-11): an occupational phenomenon from chronic work stress not well managed — not a medical diagnosis on its own'],
        ['Three signs (Maslach)', 'Exhaustion · cynicism (distant, negative) · low efficacy (“nothing I do matters”)'],
        ['Stress vs burnout', 'Stress: too much, urgent, “if I just catch up” · burnout: empty, flat, “what’s the point?”'],
        ['Six causes (Maslach & Leiter)', 'Workload · control · reward · community · fairness · values'],
        ['Get professional help', 'Signs last 2+ weeks, daily life badly affected, or using alcohol or substances to cope → doctor (GP), counsellor or EAP'],
        ['Urgent', 'Thoughts of self-harm → call your local emergency number or a crisis line now, or tell someone you trust']
      ]
    },
    {
      h: 'Work, routine & supporting others',
      rows: [
        ['Demands vs resources', 'Strain grows when demands (workload, time pressure, interruptions) outrun resources (control, support, clarity, recognition)'],
        ['Karasek', 'High demands + low control = high strain; support from others buffers it'],
        ['Recovery (Sonnentag & Fritz)', 'Detachment · relaxation · mastery · control; micro-breaks and a real end to the working day'],
        ['Routine anchors', 'Sleep window · morning daylight · focus blocks with breaks · movement · wind-down; habit stacking, if–then plans, start tiny, a minimum version for bad days'],
        ['Supporting a colleague', 'Notice (don’t diagnose) → ask privately, ask twice → listen and reflect → signpost: doctor, EAP, HR → follow up, look after yourself'],
        ['If someone is at risk', 'Ask directly (it does not plant the idea), stay with them, contact local emergency services or a crisis line']
      ]
    }
  ],
  project: {
    title: 'A two-week wellbeing experiment',
    intro: 'Treat your wellbeing like a small, kind experiment. Pick <b>two</b> changes from the track, run them for <b>14 days</b> with a simple tracker, and review what you learn. This is general education, not medical advice: if you have a health condition, or if mood, sleep or energy have been poor for weeks, talk to a doctor first. The starter below is a fill-in template; replace every <code>[ ]</code>.',
    steps: [
      '<b>Baseline (2 days).</b> Before changing anything, rate each evening: energy, mood and stress (0–10), hours slept and minutes of movement. Notice what drains you and what refills you.',
      '<b>Pick two changes.</b> One “body” change (a sleep window, a 10-min walk, a caffeine cut-off) and one “mind” change (5 minutes of mindful breathing, a reframing note, notifications off). Keep each tiny enough for a bad day.',
      '<b>Make them stick.</b> Write a habit stack for each (“After [current habit], I will [new habit]”), one if–then plan for your biggest obstacle, and a minimum version.',
      '<b>Track for 14 days.</b> Each evening, tick the two habits and add your three 0–10 ratings — 30 seconds, no more. A missed day is data, not failure; restart the next day.',
      '<b>Mid-point check (day 7).</b> Is either change too big? Shrink it. Is something in your work (workload, control, support) the real problem? Note one request to raise with your manager.',
      '<b>Review (day 14).</b> Compare the first and second week averages. Which change helped most? Keep it, adjust it, or swap it for another experiment.',
      '<b>Know your support.</b> Write down who you can talk to, your company’s EAP (if any), your doctor, and your local emergency number and a crisis line — for yourself or a colleague.'
    ],
    starter: [
      '# My two-week wellbeing experiment',
      'Start date: [ ]   Review date: [start + 14 days]',
      '',
      '# Baseline (2 evenings)',
      'Energy [0–10] · Mood [0–10] · Stress [0–10]',
      'Sleep [h] · Movement [min]',
      'What drains me: [ ]',
      'What refills me: [ ]',
      '',
      '# Change 1 (body): [e.g. 10-min walk after lunch]',
      'Habit stack: after [ ], I will [ ]',
      'If–then: if [obstacle], then [ ]',
      'Minimum version: [ ]',
      '',
      '# Change 2 (mind): [e.g. 5 min mindful breathing]',
      'Habit stack: after [ ], I will [ ]',
      'If–then: if [obstacle], then [ ]',
      'Minimum version: [ ]',
      '',
      '# Daily tracker (tick + 3 ratings)',
      'Day | C1 | C2 | Energy | Mood | Stress',
      ' 1  | [ ]| [ ]|  [ ]   | [ ]  |  [ ]',
      ' 2  | [ ]| [ ]|  [ ]   | [ ]  |  [ ]',
      ' …',
      '14  | [ ]| [ ]|  [ ]   | [ ]  |  [ ]',
      '',
      '# Day 7 check',
      'Too big? → shrink to: [ ]',
      'Work issue to raise (facts + one request): [ ]',
      '',
      '# Day 14 review',
      'Week 1 average energy [ ] → week 2 [ ]',
      'Keep / adjust / swap: [ ]',
      '',
      '# My support list',
      'People I can talk to: [ ]',
      'EAP: [ ]   Doctor: [ ]',
      'Local emergency number: [ ]   Crisis line: [ ]'
    ].join('\n'),
    lang: 'notes',
    stretch: [
      '<b>Add a weekly reflection:</b> every Sunday write three lines — what helped, what got in the way, one thing to try next week.',
      '<b>Reframe one hard moment:</b> during the experiment, use the ABC steps on one stressful event and note how the feeling rating changed.',
      '<b>Team version:</b> suggest a shared, voluntary experiment to your team (for example meeting-free focus mornings) and review it together after two weeks.',
      '<b>Check your burnout signs:</b> at the end, look at exhaustion, cynicism and efficacy. If any have been high for weeks, talk to your manager, the EAP or a doctor.'
    ]
  }
};
