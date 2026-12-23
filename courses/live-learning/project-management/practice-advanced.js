/* Project Management track — "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons (builder B). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'earned-value': {
    quiz: [
      {
        q: 'At week 5: PV = 50k, EV = 40k, AC = 48k. What is the <b>SPI</b>?',
        o: ['0.83', '0.80', '1.20', '1.25'],
        a: 1,
        why: 'SPI = EV / PV = 40 / 50 = 0.80. Below 1 means less work is done than planned.'
      },
      {
        q: 'Same project: what is the <b>CPI</b>, and what does it mean?',
        o: [
          '1.20 — under budget',
          '0.80 — behind schedule',
          '≈ 0.83 — each 1k spent buys about 0.83k of planned work',
          '≈ 0.96 — almost exactly on budget'
        ],
        a: 2,
        why: 'CPI = EV / AC = 40 / 48 ≈ 0.83. Below 1 means the finished work cost more than its budget.'
      },
      {
        q: 'BAC = 100k and CPI = 0.8. If the cost trend continues, what is the <b>EAC</b>?',
        o: ['80k', '100k', '120k', '125k'],
        a: 3,
        why: 'EAC = BAC / CPI = 100 / 0.8 = 125k. It is a forecast that assumes nothing changes.'
      },
      {
        q: 'A team reports a task as “90% done” for four weeks in a row. What helps most?',
        o: [
          'Ask for a more precise percentage',
          'Credit earned value only for finished work packages (0/100 or 50/50 rule)',
          'Stop tracking earned value',
          'Compare actual cost with planned value instead'
        ],
        a: 1,
        why: 'Simple crediting rules for small packages stop optimistic percentages from hiding a delay.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your monthly report shows: BAC 200k, PV 120k, EV 96k, AC 120k. Your manager only says “we’ve spent 60%, that’s on plan”. Work out SV, CV, SPI, CPI and EAC, then write the two-sentence status you would send.',
      hint: 'SV = EV − PV, CV = EV − AC, SPI = EV / PV, CPI = EV / AC, EAC = BAC / CPI. Then say it in words with a proposal.',
      solution: 'SV = 96 − 120 = −24k; CV = 96 − 120 = −24k\nSPI = 96 / 120 = 0.80; CPI = 96 / 120 = 0.80\nEAC = 200 / 0.8 = 250k (50k over)\n\nStatus: “We have finished 80% of the work\nplanned by now and pay about 25% more per\npiece of work than planned. At this rate we\nfinish about 50k over budget and late. I\npropose we review scope and staffing on\nThursday and bring two options.”',
      lang: 'notes'
    }
  },

  'change-control': {
    quiz: [
      {
        q: 'What is the <b>first</b> thing to do with a new change request?',
        o: ['Start the work so the client is happy', 'Write it down and log it with an ID', 'Ask the sponsor to approve it', 'Update the baseline'],
        a: 1,
        why: 'Log it first, even before you know the cost, so nothing is lost or done on the side. Impact and decision come next.'
      },
      {
        q: 'Which list is a full <b>impact analysis</b>?',
        o: [
          'Days only',
          'Days and cost',
          'Scope, schedule, cost, risk and quality — plus options',
          'Whether the developer likes the idea'
        ],
        a: 2,
        why: 'A change can also add risk or testing work. Options (now, swap, later, no) help the decision-maker see the trade-off.'
      },
      {
        q: 'Your agreed threshold: changes of ≤ 1 day and no cost can be approved by the PM. A change needs 6 days. Who decides?',
        o: ['The PM', 'The developer who will build it', 'The sponsor or change board', 'Whoever asked for it'],
        a: 2,
        why: 'Above the threshold, the sponsor or change board decides. Thresholds are agreed at kickoff so this is not a debate each time.'
      },
      {
        q: 'Five “quick favours” of one day each were done without logging. What is this called?',
        o: ['Gold plating', 'Scope creep', 'Fast-tracking', 'Crashing'],
        a: 1,
        why: 'Scope creep is uncontrolled scope growth. Gold plating is when the team adds extras nobody asked for.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Two weeks before launch, the client’s marketing head messages a developer directly: “Can you add a newsletter sign-up box to the home page? It’s tiny.” The developer forwards it to you. Write what you do and the reply you send.',
      hint: 'Log → impact (is it really tiny? testing? privacy text?) → options → who decides by threshold → reply with a date for the answer.',
      solution: '1 Log it as CR-07 (newsletter sign-up).\n2 Impact: 1.5 days build + tests, needs\n  privacy text from the client, adds risk\n  two weeks before launch.\n3 Options: add now (+1.5 d), swap for\n  another item, or add right after launch.\n4 Above my 1-day limit → sponsor decides.\n\nReply: “Thanks — I’ve logged this as CR-07.\nIt needs about 1.5 days and privacy text.\nI’ll bring options to Thursday’s check-in;\nmy suggestion is the first update after\nlaunch so the date stays safe.”\nAlso: ask the developer to route such\nrequests to the change log.',
      lang: 'notes'
    }
  },

  'quality-planning': {
    quiz: [
      {
        q: 'Which is a <b>measurable</b> quality criterion?',
        o: ['The app should be fast', 'The app should be user-friendly', '95% of pages load in 2 seconds or less', 'The app should have no bugs'],
        a: 2,
        why: 'A measurable criterion can be tested and signed off. “Fast” or “user-friendly” mean different things to different people.'
      },
      {
        q: 'What is the difference between <b>QA</b> and <b>QC</b>?',
        o: [
          'QA checks the process; QC checks the product',
          'QA is done by the client; QC by the vendor',
          'QA is testing; QC is code review',
          'They are two names for the same thing'
        ],
        a: 0,
        why: 'Quality assurance improves and checks how work is done (reviews, standards). Quality control inspects and tests the outputs.'
      },
      {
        q: 'Which costs are the <b>cost of poor quality</b>?',
        o: [
          'Training and reviews',
          'Testing and inspection',
          'Rework before release and fixes after release',
          'Project management'
        ],
        a: 2,
        why: 'Internal and external failure are the cost of poor quality. Prevention and appraisal are the cost of good quality.'
      },
      {
        q: 'A Pareto chart shows 51% of defects come from unclear requirements. What is the best next step?',
        o: [
          'Test more at the end',
          'Fix the process that writes requirements (e.g. examples and a short review)',
          'Blame the analyst',
          'Ignore it — defects are normal'
        ],
        a: 1,
        why: 'Fixing the biggest cause in the process prevents future defects, instead of only finding them later.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client says the new staff portal must be “fast, easy and secure”. Rewrite these into three measurable criteria and name one QA and one QC activity you would put in the quality plan.',
      hint: 'Each criterion: a number, a condition and how you will check it.',
      solution: 'Criteria\n- Fast: 95% of pages load in ≤ 2 s with\n  200 users (load test)\n- Easy: 8 of 10 new staff finish the leave\n  request with no help (usability test)\n- Secure: 0 high findings in the security\n  scan; access only via company login\n\nQA: a 15-min review of each story’s\nacceptance criteria with the client.\nQC: an automated test run of the main flows\nbefore every release.',
      lang: 'notes'
    }
  }
});
