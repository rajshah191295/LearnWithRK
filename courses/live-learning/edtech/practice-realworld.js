/* Education & EdTech track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons. People, companies, cities and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-edtech-market': {
    quiz: [
      { q: 'When does the Japanese school year, and the public budget year, start?',
        o: ['January', 'September', 'April', 'October'], a: 2,
        why: 'Both run from April to March. Set-up for a new system has to happen in the spring break before April.' },
      { q: 'A vendor wants its platform in a city\'s schools next April. When must its quote be ready?',
        o: ['By summer or autumn, for the budget request', 'In March, just before the start', 'Any time: boards buy whenever they like', 'Only after the contract is signed'], a: 0,
        why: 'Boards of education write budget requests months ahead. Without a quote in the request, there is usually no money for next year.' },
      { q: 'What did the GIGA School program provide?',
        o: ['Free juku classes for every family', 'A national entrance exam', 'A single national LMS', 'One device per student in public elementary and junior high schools'], a: 3,
        why: 'GIGA School gave students one device each, plus school networks, mostly in 2020–21. That made learning apps part of daily school life.' },
      { q: 'A city bought student devices in 2020 and they last about 5 years. Why does this matter to software vendors?',
        o: ['Software never changes with devices', 'Replacement brings new tenders, a chance to win or lose customers', 'Devices are only replaced every 20 years', 'Schools stop using software after 5 years'], a: 1,
        why: 'When devices are replaced (from about 2025 in this example), boards often review the software too, so vendors plan for that window.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You sell a reading-practice app and want it in a city\'s public elementary schools from next April. It is now May. Write a month-by-month plan until April, with the key action each month.',
      hint: 'Work backwards from April along the lesson\'s timeline: set-up, tender, budget vote, budget request, pilot.',
      solution: 'May–June: meet the board of education, offer a free pilot in 2–3 schools. July: pilot results and a written quote. August–October: support the board\'s budget request with costs, standards (SSO, rosters) and privacy answers. November–December: prepare tender documents. January–February: tender and contract; avoid school disruption during exams. March (spring break): accounts, roster sync, teacher training. April: launch with support on site in the first week.',
      lang: 'notes'
    }
  },
  'platform-rollout-case': {
    quiz: [
      { q: 'Kawanami City rolls out in waves of 3, 9 and 12 schools. Why start with only 3?',
        o: ['Licences are cheaper for 3 schools', 'The city only had 3 schools ready to pay', 'Problems show up in a few schools, where they are cheap to fix', 'Teachers in other schools do not use computers'], a: 2,
        why: 'A pilot finds data, network and training problems while they affect 3 schools instead of 24.' },
      { q: 'After the pilot, teacher adoption is 40% against a 60% target. What happens at the gate?',
        o: ['The gate stays closed until adoption problems are fixed', 'Wave 2 starts anyway to keep the schedule', 'The target is lowered to 40%', 'The pilot schools are removed'], a: 0,
        why: 'A gate only works if it is respected. Fix the cause first; here, champion teachers and ready-made lessons raised adoption to 68% in wave 2.' },
      { q: 'Students go missing from classes because the SIS and the platform use different student ID formats. What is the right fix?',
        o: ['Teachers fix class lists by hand each week', 'Students create their own accounts', 'Turn off the roster sync', 'Use one student ID from the SIS, sync nightly and report mismatches'], a: 3,
        why: 'One agreed ID with an automated sync and an error report fixes the cause. In the case, errors fell from 38 to 2 per 1,000 students.' },
      { q: 'Lessons slow down at 9:00 when 40 classes log in together. Where does the problem most likely start?',
        o: ['The gradebook', 'The school network, with many devices loading at the same minute', 'The textbook publisher', 'The data warehouse'], a: 1,
        why: 'Teachers see a slow platform, but the bottleneck is often the school Wi-Fi or internet link. Staggered logins and local caching help.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A university with 5 faculties is moving to a new LMS. Write a wave plan with dates in the academic year, three gate criteria with numbers, and two people-side actions.',
      hint: 'Start each wave after a break, not mid-semester. Pick gate numbers you can measure: errors, adoption, open issues.',
      solution: 'Waves: pilot with 1 faculty in the spring semester; 2 faculties after the summer break; the last 2 the next April. Gates: roster errors below 5 per 1,000 students; at least 60% of course staff posting weekly; no open high-priority issues for 2 weeks. People: one champion per faculty with time allowed for helping peers; ready-made course templates and short weekly drop-in sessions during the first month of each wave.',
      lang: 'notes'
    }
  },
  'mock-exam-incident': {
    quiz: [
      { q: '4,800 students log in within 2 minutes. How many logins a minute is that?',
        o: ['1,500', '4,800', '9,600', '2,400'], a: 3,
        why: '4,800 ÷ 2 = 2,400 a minute, which is 900 over the 1,500 capacity.' },
      { q: 'The start is staggered into 3 groups, ten minutes apart. How many logins a minute does each group need?',
        o: ['800', '1,600', '1,500', '2,400'], a: 0,
        why: 'Each group has 4,800 ÷ 3 = 1,600 students over 2 minutes = 800 a minute, well under capacity.' },
      { q: 'Why was starting each exam timer at login a problem?',
        o: ['It used too much memory', 'Students who waited in the queue lost test time, so the test was unfair', 'It made the questions easier', 'Teachers could not see the timer'], a: 1,
        why: 'Timers should start at the first question. Then a queue delays the start but does not cut anyone\'s working time.' },
      { q: 'What is the best first action of the incident lead?',
        o: ['Ask everyone to refresh until it works', 'Cancel the exam without telling centres', 'Pause the exam clock and send one clear message to all centres', 'Restart all the servers at once'], a: 2,
        why: 'Pausing protects fairness, and one clear message ("wait, do not refresh") stops retries that add load.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Next month 6,000 students will take an online test starting at 13:00, and your login service handles 1,800 a minute. Most students log in within 2 minutes. Check whether it is safe and write an exam-day plan.',
      hint: 'Demand = students ÷ minutes. Then try groups until each group is comfortably under capacity, ideally with headroom.',
      solution: 'Demand: 6,000 ÷ 2 = 3,000 a minute, 1,200 over capacity: not safe. Option: 3 groups of 2,000 at 13:00, 13:10, 13:20 = 1,000 a minute each (800 spare); or 2 groups only if capacity is first raised. Plan: scale up an hour before; load-test at 2× a group\'s peak a week before; timers start at the first question; an incident lead and a pre-written message to centres; a status page; extra-time rule agreed in advance.',
      lang: 'notes'
    }
  }
});
