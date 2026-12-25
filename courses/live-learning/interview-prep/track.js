/* Interview Prep track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons: the hiring loop, STAR, solving out loud, problem patterns, the system design frame,
 * the story bank, scaling, hard behavioural questions, getting unstuck, a prep plan, interviewing in Japan,
 * offers and negotiation. People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The process',
      rows: [
        ['Recruiter call', 'Motivation, fit, salary range, timing: a real stage that can end the process'],
        ['Technical screen', 'One live problem, about 45–60 minutes, explained as you go'],
        ['Onsite / final loop', '4–5 interviews: coding, system design, behavioural, hiring manager'],
        ['Debrief', 'Interviewers write notes first, then compare evidence and decide'],
        ['Ask early', '“How many rounds, what does each cover, how long, in which language?”']
      ]
    },
    {
      h: 'Coding rounds',
      rows: [
        ['Clarify (≈5 min)', 'Inputs, size of n, edge cases, output format; then one small example by hand'],
        ['Plan (≈10 min)', 'Say the brute force and its cost, then improve it'],
        ['Code (≈20 min)', 'Narrate each part; clear names beat clever tricks'],
        ['Test (≈5 min)', 'Your example, then empty input, duplicates, negatives, large n'],
        ['Size check', 'About 10^8 simple steps per second (rough): n = 10^5 rules out O(n²)'],
        ['When stuck', 'Say where and why → small example → brute force → one specific question → use the hint']
      ]
    },
    {
      h: 'Pattern clues',
      rows: [
        ['“seen before?”, “count”, “group”', 'Hash map or set, O(1) average lookup'],
        ['Sorted input, pairs', 'Two pointers from both ends, O(1) extra memory'],
        ['Longest / shortest run', 'Sliding window: grow right, shrink left'],
        ['Top k, k smallest', 'Heap of size k, O(n log k)'],
        ['Fewest steps, grids, networks', 'BFS level by level']
      ]
    },
    {
      h: 'System design',
      rows: [
        ['Frame (45 min)', 'Requirements 5 · estimates 5 · API 5 · high-level 15 · deep dive 10 · wrap-up 5'],
        ['Estimates', 'Per month ÷ 2.6M s; per day ÷ 86,400 s; round freely and write it down'],
        ['Read-heavy', 'Cache in front, read replicas, CDN for static files'],
        ['Slow work', 'Put it on a queue so the user path stays fast'],
        ['Trade-offs', 'Cache → staleness; replicas → lag; queues → delay and more parts to run']
      ]
    },
    {
      h: 'Behavioural rounds',
      rows: [
        ['STAR', 'Situation + Task under 30 s, Action at least half, Result with a number'],
        ['“I”, not “we”', 'Make your own decisions visible; give others credit for theirs'],
        ['Story bank', '5–6 real stories mapped to conflict, failure, leading, unclear goals, impact; 2+ per theme'],
        ['Hard questions', 'Failure: own it and say what changed · weakness: real and fixable · why leave: move toward'],
        ['Show level', 'Tell the story at its real scope: task, feature, project, team or company']
      ]
    },
    {
      h: 'Japan and offers',
      rows: [
        ['新卒 / 中途 / 外資系', 'New graduate batch hiring · mid-career with 履歴書 + 職務経歴書 · global-style loops'],
        ['内定', 'Informal job offer; read the written terms (労働条件通知書) before you accept'],
        ['Usual questions', '自己紹介 · 志望動機 · 転職理由 · 逆質問 (always prepare questions)'],
        ['Compare offers', 'Fixed pay, bonus (often in months), stock, fixed overtime (みなし残業), benefits'],
        ['Negotiate', 'Thanks → keen → one clear ask with data → listen'],
        ['Note', 'General education, not legal or financial advice; check the official source']
      ]
    }
  ],
  project: {
    title: 'Your Interview Prep Kit',
    intro: 'Build a personal kit for one real or imagined role: a stage map, a story bank, coding and design practice notes, and a four-week plan. At the end you run one full mock loop with a friend and improve the kit from the feedback.',
    steps: [
      '<b>Pick a target.</b> Choose one role (real or a fictional company) and write its loop: rounds, what each covers, length and language.',
      '<b>Story bank.</b> Write 6 stories as STAR outlines with a one-line headline and a number. Map them to the five themes; fill any gap.',
      '<b>Pattern log.</b> Solve 10 practice problems out loud with a timer. For each, write the clue, the pattern, the time cost and the mistake you made.',
      '<b>One design.</b> Do a 45-minute system design for a simple product (a link shortener, a booking site) using the frame, with written estimates.',
      '<b>Plan.</b> Turn the gaps into a four-week plan with hours per week and a mistake log with retry dates.',
      '<b>Mock loop.</b> Ask a friend to run one coding, one design and one behavioural round; collect written feedback on the four signals.',
      '<b>Improve.</b> Update the kit from the feedback and write the three changes you made.'
    ],
    starter: 'Hand in one document (or a small folder) with: the stage map, the story bank table, the pattern log, the design notes with estimates, the four-week plan and the mock feedback.',
    done: [
      'The stage map lists every round with what it covers and how long it is.',
      'Six STAR stories, each with a headline and a number; every theme has at least two stories.',
      'Ten logged problems, each with clue, pattern, time cost and mistake.',
      'One system design with requirements, estimates, API, diagram, deep dive and trade-offs.',
      'A four-week plan whose weekly hours add up, plus a mistake log with retry dates.',
      'Written feedback from one mock loop and three changes made because of it.'
    ],
    stretch: [
      'Prepare a 1-minute 自己紹介 and your 志望動機 in Japanese as well as English.',
      'Redo the system design at 10× the traffic and explain which parts change first.',
      'Compare two example offers in one table, fixed vs variable, and write a one-paragraph negotiation message.'
    ]
  }
};
