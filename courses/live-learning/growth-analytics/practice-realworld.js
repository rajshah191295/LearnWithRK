/* Growth & Product Analytics track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional; prices are example prices. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ga-metric-drop': {
    quiz: [
      { q: 'Sign-ups in analytics fell 30% overnight. What is the first question to answer?', o: ['Who should be blamed?', 'Is it real, or a tracking problem?', 'Which feature to roll back?', 'How to raise the ad budget?'], a: 1,
        why: 'Many sudden drops are measurement problems. An independent source, such as the accounts table, answers this quickly.' },
      { q: 'iOS −1%, web −1%, Android −73%. What does this pattern suggest?', o: ['A problem tied to one platform, such as a release', 'A national holiday', 'A competitor launch', 'Bad weather'], a: 0,
        why: 'Real demand changes usually hit every platform. A drop in one platform points to something that changed there.' },
      { q: 'The database created 1,985 accounts vs 2,010 last week. What is the verdict?', o: ['Sign-ups really fell 30%', 'The database is wrong', 'Users are signing up normally; the tracking is broken', 'Both numbers are fine and nothing needs fixing'], a: 2,
        why: 'The backend count is −1.2%, so people are fine. The analytics event from Android 5.2 is what broke.' },
      { q: 'Which set of actions best closes the incident?', o: ['Delete the bad days from the chart', 'Wait for the next release', 'Roll back the landing page', 'Hotfix the event, backfill history, add a volume alert per version, and send a plain update'], a: 3,
        why: 'Fix the cause, repair the data, prevent a repeat and tell people what happened and what it means for them.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Daily purchases: last week {web: 900, ios: 600, android: 500}, today {web: 450, ios: 590, android: 495}; orders in the payment system today: 1,980 (last week 2,010). Print the total change, the change per platform, and your verdict.',
      hint: 'Compare per-platform changes, then compare analytics with the payment system.',
      solution: 'LAST = {"web": 900, "ios": 600, "android": 500}\nNOW = {"web": 450, "ios": 590, "android": 495}\nprint(f"{sum(NOW.values()) / sum(LAST.values()) - 1:+.1%}")   # -23.3%\nfor p in LAST:\n    print(p, f"{NOW[p] / LAST[p] - 1:+.0%}")   # web -50% | ios -2% | android -1%\nprint(f"{1980 / 2010 - 1:+.1%}")              # -1.5% in payments\n# verdict: web tracking broke (check the latest web deploy); real orders are normal',
      lang: 'python'
    }
  },
  'ga-japan-launch': {
    quiz: [
      { q: 'Invites per new user: LINE 0.9 (25% convert), link 0.3 (15%), email 0.1 (5%). What is k?', o: ['1.3', '0.45', '0.25', '0.275'], a: 3,
        why: 'k = 0.9 × 0.25 + 0.3 × 0.15 + 0.1 × 0.05 = 0.225 + 0.045 + 0.005 = 0.275.' },
      { q: 'With k = 0.275, how many users do 10,000 April sign-ups lead to in total?', o: ['About 13,793', '12,750', '27,500', 'Unlimited'], a: 0,
        why: 'The rounds form a geometric series: 10,000 ÷ (1 − 0.275) ≈ 13,793. Because k < 1, the loop fades.' },
      { q: 'With the prompt, 16.8% bring a friend; in the holdout, 14.0% do. What is the prompt\'s real effect?', o: ['16.8 points', '+2.8 points', '14.0 points', '30.8 points'], a: 1,
        why: 'The holdout shows what happens anyway. Only the difference, 2.8 points, is caused by the prompt.' },
      { q: 'Why launch the loop in April for a travel app in Japan?', o: ['April has the most public holidays of the year', 'Ads are free in April', 'Travel planning peaks ahead of Golden Week, from late April to early May', 'The fiscal year ends in April'], a: 2,
        why: 'Golden Week is a cluster of public holidays and a peak travel time, so planning activity rises before it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A food-delivery app measures invites per user and conversion: LINE (0.6, 30%), SMS (0.2, 10%), QR code in the bag (0.4, 5%). Compute k, the total users from 20,000 seeds, and the users added by each round for three rounds.',
      hint: 'k is the sum of invites × conversion; each round is the previous round × k.',
      solution: 'CH = {"line": (0.6, 0.30), "sms": (0.2, 0.10), "qr": (0.4, 0.05)}\nk = sum(i * c for i, c in CH.values())\nprint(round(k, 2))                    # 0.22\nseed = 20_000\nprint(round(seed / (1 - k)))          # 25641\nround_n = seed\nfor r in range(1, 4):\n    round_n *= k\n    print(r, round(round_n))          # 4400, 968, 213',
      lang: 'python'
    }
  },
  'ga-weekly-review': {
    quiz: [
      { q: 'The North Star rose 1,200 → 1,260. Active planners went 5,000 → 5,250; the other inputs were flat. What drove the growth?', o: ['Share rate', 'Trips per planner', 'Reach (active planners)', 'All three equally'], a: 2,
        why: '5,250 × 0.80 × 30% = 1,260. Only reach changed (+5%), matching the +5% North Star.' },
      { q: 'Push opt-out went from 4.0% to 6.5% against a 5% limit. What should happen first?', o: ['Discuss the guardrail breach before celebrating', 'Ignore it because the North Star rose', 'Raise the limit to 7%', 'Send more pushes to win users back'], a: 0,
        why: 'Guardrails protect users and long-term health. A breach is the first agenda item, not a footnote.' },
      { q: 'Impact 7, confidence 8, ease 8. What is the ICE score?', o: ['23', '336', '448', '56'], a: 2,
        why: 'ICE here is the product: 7 × 8 × 8 = 448. Some teams average the three instead; either way it is a rough sort.' },
      { q: 'The daily push idea scores 270 but breaks a guardrail. What do you do?', o: ['Ship it, the score is high', 'Raise its confidence score', 'Run it only on weekends', 'Drop it: guardrails beat scores'], a: 3,
        why: 'Scores sort ideas; they do not overrule protections for users.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Week 20 vs 19 for a fitness app: active members 8,000 → 8,000, workouts per member 2.0 → 2.3, share of workouts completed 60% → 60%. Guardrail: injury reports per 1,000 workouts 0.8 → 0.9 (limit 1.0). Compute the North Star (completed workouts), find which input moved, and check the guardrail.',
      hint: 'Multiply the inputs for each week; compare inputs one by one.',
      solution: 'W19 = (8000, 2.0, 0.60)\nW20 = (8000, 2.3, 0.60)\nns = lambda w: round(w[0] * w[1] * w[2])\nprint(ns(W19), ns(W20))                 # 9600 11040 (+15%)\nnames = ["members", "workouts_pp", "completed"]\nprint([n for n, a, b in zip(names, W19, W20) if a != b])   # [\'workouts_pp\']\nlast, now, limit = 0.8, 0.9, 1.0\nprint("BREACH" if now > limit else "ok, but rising")       # ok, but rising',
      lang: 'python'
    }
  }
});
