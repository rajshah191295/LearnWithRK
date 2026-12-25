/* Shipping & Ports track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Numbers match the lesson data in realworld.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sp-japan-market': {
    quiz: [
      { q: 'Which two port areas did Japan name International Container Strategic Ports in 2010?', o: ['Nagoya and Hakata', 'Keihin (Tokyo Bay) and Hanshin (Osaka Bay)', 'Niigata and Sendai', 'Kobe and Naha'], a: 1,
        why: 'Keihin (Tokyo, Yokohama, Kawasaki) and Hanshin (Osaka, Kobe) were chosen to focus investment and keep deep-sea services calling.' },
      { q: 'Who is usually the port management body (港湾管理者) of a Japanese port?', o: ['The shipping line', 'A national port authority for all ports', 'The customs office', 'The prefecture or city'], a: 3,
        why: 'Most Japanese ports are managed by local governments; MLIT sets national policy.' },
      { q: 'A drayage driver waits 50 minutes on each of 3 port trips a day, for 20 days. How much of an 80-hour monthly overtime budget is that?', o: ['About 63%', 'About 38%', 'About 50%', 'About 80%'], a: 0,
        why: '3 × 50 × 20 = 3,000 minutes = 50 hours. 50 ÷ 80 = 62.5%, about 63%.' },
      { q: 'What is ONE (Ocean Network Express)?', o: ['Japan\'s customs system', 'A port in Kyushu', 'The container line formed by NYK, MOL and K Line', 'A truck appointment app'], a: 2,
        why: 'The three Japanese lines merged their container businesses into ONE, which began service in April 2018.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An overseas software firm wants to sell a terminal app in Japan. Write five points for their first meeting plan: who to meet, which systems to connect to, which words to learn, and which current issue to lead with.',
      hint: 'Use the organisation chart, the digital systems and the 2024 driver-hours cap from the lesson.',
      solution: '1) Meet the terminal operator first, then the port management body (prefecture or city) if facilities or rules change.\n2) Include forwarders (海貨業者) and trucking firms: they use the gate every day.\n3) Plan to connect to NACCS data flows and MLIT\'s Cyber Port, not to replace them.\n4) Learn the words: 港湾管理者, 船社, 海貨業者, 通関業者, ドレージ.\n5) Lead with the driver-hours cap from April 2024: show how the app cuts waiting at the gate.',
      lang: 'notes'
    }
  },
  'sp-gate-project': {
    quiz: [
      { q: 'Gate capacity is 70 trucks an hour. Arrivals are 20, 90, 110 and 95 from 7:00. What is the queue after 10:00?', o: ['85 trucks', '60 trucks', '245 trucks', '35 trucks'], a: 0,
        why: 'Queue: 0 after 7:00 (20 < 70), then 20, then 20 + 110 − 70 = 60, then 60 + 95 − 70 = 85.' },
      { q: 'Why did the team recommend truck appointments over more gate lanes?', o: ['Lanes are illegal', 'The gate was slow, not the arrivals', 'The queue came from bunched arrivals, and appointments are cheaper and faster to test', 'Appointments raise gate capacity to 200'], a: 2,
        why: 'Discovery showed the gate itself works; the 8:00 rush is the problem. Spreading arrivals removes the queue without construction.' },
      { q: 'An hour has 70 trucks of capacity, with 60 slots bookable. What are the other 10 for?', o: ['Customs inspections', 'Walk-in trucks without a booking', 'Empty boxes', 'Reserved for the port authority'], a: 1,
        why: 'Keeping walk-in room lets urgent or unbooked trucks in without breaking the cap.' },
      { q: 'Which result proves the project met its goal?', o: ['Slot use of 92%', 'Three trucking firms joined', 'No-shows of 6%', 'Average turn time fell from 95 to 55 minutes, under the 60-minute goal'], a: 3,
        why: 'The goal was turn time under 60 minutes. The other numbers help run the system, but turn time is the success measure.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Three months after launch, no-shows rise to 15% and walk-ins queue again at 8:00. Propose three changes and the KPI you would watch for each.',
      hint: 'Think about rules for no-shows, the size of the walk-in pool, and why truckers miss slots.',
      solution: '1) Rule: after three no-shows in a month, a firm loses advance booking for a week. Watch: no-show rate (target under 5%).\n2) Release unused slots 30 minutes before to walk-ins, so empty slots are not wasted. Watch: slot use and peak queue.\n3) Ask truckers why they miss slots (traffic, late customs release) and allow free rebooking up to 2 hours before. Watch: rebooking count and average turn time.\nPublish the KPIs every week to the trucking firms.',
      lang: 'notes'
    }
  },
  'sp-berth-incident': {
    quiz: [
      { q: 'At 30 moves per crane-hour, how long does Ship B\'s 1,800 moves take with 3 cranes?', o: ['15 hours', '20 hours', '60 hours', '26.7 hours'], a: 1,
        why: '3 cranes × 30 = 90 moves an hour. 1,800 ÷ 90 = 20 hours.' },
      { q: 'Which option kept Ship B\'s window and gave the least total waiting?', o: ['Option 3: B first, repair QC3 by 14:00, then 4 cranes', 'Option 1: B first with 3 cranes', 'Option 2: A first with 3 cranes', 'Send both ships to another port'], a: 0,
        why: 'Option 3 had 18.5 hours of waiting, against 22 for option 1 and 24.7 for option 2, and kept B\'s window.' },
      { q: 'Who must be told about the new plan?', o: ['Only Kumo Line', 'Only the night gang', 'Both lines, the trucking firms and the yard team', 'Nobody until the ship arrives'], a: 2,
        why: 'Every party whose plan changes needs the same facts early: berth times, cut-offs and staffing.' },
      { q: 'What makes a post-incident review “blameless”?', o: ['Nobody writes anything down', 'The client decides who is fired', 'It is held a year later', 'It looks for causes in systems and processes, and gives each action an owner and a date'], a: 3,
        why: 'Asking why, not who, gets honest answers and fixes that prevent the next incident.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the 02:30 update to Kumo Line about Ship A (option 3 chosen). Keep it to five short lines.',
      hint: 'Say what happened, the new time, what you are doing, any decision they must make, and when the next update comes.',
      solution: '1) Your ship (2,400 moves) now arrives 06:00; Berth 1 is committed to Nami Line from 08:00.\n2) Crane QC3 is under repair until about 14:00; after that, 4 cranes work.\n3) Plan: your ship berths about Wed 00:30 and completes about Wed 20:30.\n4) Please confirm your export cut-off change for truckers by 05:00.\n5) Next update at 08:00 or sooner if anything changes.',
      lang: 'notes'
    }
  }
});
