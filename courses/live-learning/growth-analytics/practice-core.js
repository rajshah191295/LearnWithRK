/* Growth & Product Analytics track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ga-events': {
    quiz: [
      { q: 'TabiLog logged 8 events from users u1, u2, u3 and u4 today. How many daily active users is that?', o: ['8', '2', '4', '5'], a: 2,
        why: 'Active users count distinct people. u1 alone produced three rows, but is still one active user, so 8 events come from 4 people.' },
      { q: 'Which event name follows a good naming convention?', o: ['trip_created', 'Click Button 2', 'tripCreateScreenTap', 'NEW TRIP!!'], a: 0,
        why: 'object_action in the past tense describes what happened, not where the button was, so it survives UI redesigns.' },
      { q: 'Where should "which city the trip is for" go?', o: ['In the event name, like trip_created_kyoto', 'In a property on the trip_created event', 'In a separate event per city', 'Nowhere; it cannot be tracked'], a: 1,
        why: 'Properties carry context. One event with a city property lets you slice by any city without creating hundreds of event names.' },
      { q: '2 of the 4 active users created a trip. What kind of number is "50% created a trip"?', o: ['A raw event', 'A property', 'A tracking plan', 'A metric: a question asked of events'], a: 3,
        why: 'Events are the raw facts. A metric is a calculation over them, such as distinct creators ÷ distinct active users.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given a list of (user, event) pairs for one day, print the number of events, the number of distinct active users, and the share of active users who sent at least one <code>friend_invited</code> event.',
      hint: 'Use a set for distinct users, and another set for the users who sent the invite event.',
      solution: 'EVENTS = [("u1", "app_opened"), ("u1", "trip_created"), ("u2", "app_opened"),\n          ("u3", "app_opened"), ("u3", "friend_invited"), ("u4", "app_opened")]\nusers = {u for u, _ in EVENTS}\ninviters = {u for u, e in EVENTS if e == "friend_invited"}\nprint(len(EVENTS), len(users))          # 6 4\nprint(len(inviters) / len(users))       # 0.25',
      lang: 'python'
    }
  },
  'ga-funnel': {
    quiz: [
      { q: 'The funnel is 2,000 → 640 → 320 → 96. What is the overall conversion?', o: ['30%', '4.8%', '32%', '15%'], a: 1,
        why: 'Overall conversion is the last step over the first: 96 ÷ 2,000 = 4.8%. The step rates are 32%, 50% and 30%.' },
      { q: 'At which step does TabiLog lose the most people?', o: ['Trip created → invite', 'Sign-up → trip created', 'They are all equal', 'Landing page → sign-up'], a: 3,
        why: '2,000 − 640 = 1,360 people leave before signing up, far more than 320 or 224 at the later steps.' },
      { q: 'Raising sign-up from 32% to 40% gives 120 invites. What does raising the invite step from 30% to 37.5% give?', o: ['96', '104', '120', '150'], a: 2,
        why: 'Both are a +25% relative lift, and the steps multiply, so either gives 2,000 × 0.32 × 0.50 × 0.375 = 120.' },
      { q: 'So how should the team choose which step to improve?', o: ['By the cost and confidence of a lift at each step', 'Always the step with the lowest rate', 'Always the first step', 'Whichever bar looks worst on the chart'], a: 0,
        why: 'Equal relative lifts give equal end results, so the deciding question is which change is cheapest and most likely to work.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A checkout funnel has 5,000 product views, 900 add-to-cart, 450 checkout starts and 270 purchases. Print each step rate, the overall rate and the people lost per step.',
      hint: 'Pair each step with the next one using zip(steps, steps[1:]).',
      solution: 'STEPS = [("view", 5000), ("cart", 900), ("checkout", 450), ("purchase", 270)]\nfor (a, na), (b, nb) in zip(STEPS, STEPS[1:]):\n    print(f"{a} -> {b}: {nb / na:.0%}, lost {na - nb}")\n# 18% lost 4100 | 50% lost 450 | 60% lost 180\nprint(f"overall: {270 / 5000:.1%}")   # 5.4%',
      lang: 'python'
    }
  },
  'ga-retention': {
    quiz: [
      { q: 'What is a cohort?', o: ['All users ever', 'Users grouped by when they started, such as sign-up week', 'Only paying users', 'Users who opened the app today'], a: 1,
        why: 'A cohort shares a start time, so you can follow it fairly over the same ages (day 1, day 7, day 30...).' },
      { q: 'TabiLog\'s week-1 cohort shows 100%, 42%, 26%, 21%, 18%, 17%. What is the best reading?', o: ['The product is failing', 'Retention is 42% overall', 'The data must be wrong', 'The curve flattens near 17%: a core of users keeps finding value'], a: 3,
        why: 'The drops shrink (58, 16, 5, 3, 1 points). A flat tail is a key sign that some users get lasting value.' },
      { q: 'Another app falls to 1% by day 60. What does more acquisition spending do for it?', o: ['Mostly refills a leaking bucket', 'Fixes retention', 'Makes the curve flatten', 'Doubles long-term users for good'], a: 0,
        why: 'If nearly everyone leaves, new users leave too. Fix retention first, then pour in users.' },
      { q: 'Why define "active" as "opened a trip plan" rather than "opened the app"?', o: ['It gives a higher number', 'It is easier to track', 'It reflects real value, so the curve means something', 'App opens cannot be counted'], a: 2,
        why: 'App opens can come from a notification tap with no value. The key action shows the user actually used the product.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A cohort of 800 users has 360, 200, 150 and 140 active on days 1, 7, 30 and 60. Print each retention rate and the drop in points between checkpoints. Does it flatten?',
      hint: 'Divide by the cohort size, then subtract neighbours.',
      solution: 'SIZE = 800\nACTIVE = [360, 200, 150, 140]          # day 1, 7, 30, 60\ncurve = [1.0] + [a / SIZE for a in ACTIVE]\nprint([f"{r:.0%}" for r in curve])    # 100% 45% 25% 19% 18%\ndrops = [round(100 * (x - y), 1) for x, y in zip(curve, curve[1:])]\nprint(drops)                          # [55.0, 20.0, 6.2, 1.3] -> flattens',
      lang: 'python'
    }
  },
  'ga-north-star': {
    quiz: [
      { q: 'Which is the best North Star for TabiLog?', o: ['Total app downloads', 'Shared trips per week', 'Monthly revenue', 'Page views'], a: 1,
        why: 'Shared trips per week counts value users get from the product. Downloads only go up, and revenue lags value.' },
      { q: '5,000 active planners × 0.8 trips each × 30% shared gives what North Star?', o: ['4,000', '1,500', '1,200', '1,440'], a: 2,
        why: '5,000 × 0.8 = 4,000 trips, and 30% of them shared is 1,200.' },
      { q: 'Which change moves the North Star more?', o: ['Share rate 30% → 36% (gives 1,440)', 'Reach +10% (gives 1,320)', 'They are the same', 'Neither changes it'], a: 0,
        why: 'The share-rate change is a +20% relative lift on one input, against +10% for reach, so the North Star rises more.' },
      { q: 'Why add guardrails such as push opt-out rate?', o: ['To make the dashboard longer', 'To replace the North Star', 'Because investors ask for them', 'So nobody wins the goal in a way that hurts users'], a: 3,
        why: 'Pushing an input (more notifications) can raise the North Star short term while driving users away. Guardrails catch that.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A recipe app\'s North Star is "recipes cooked per week" = weekly active cooks × recipes opened per cook × share actually cooked. With 12,000 cooks, 2.5 opens and 40% cooked, compute it, then compare +10% cooks vs cooked share 40% → 46%.',
      hint: 'Write a function of the three inputs and call it three times.',
      solution: 'def north_star(cooks, opens, cooked):\n    return round(cooks * opens * cooked)\nprint(north_star(12000, 2.5, 0.40))   # 12000\nprint(north_star(13200, 2.5, 0.40))   # 13200 (+10%)\nprint(north_star(12000, 2.5, 0.46))   # 13800 (+15%)',
      lang: 'python'
    }
  }
});
