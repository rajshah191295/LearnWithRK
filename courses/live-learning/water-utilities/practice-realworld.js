/* Water & Utilities track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nrw-programme': {
    quiz: [
      { q: 'Why does the project start with a water balance before buying any tools?', o: ['Because the law requires software later', 'Because pilots are expensive', 'It shows whether real or apparent losses matter most and gives the baseline to prove results', 'To set the new tariff'], a: 2,
        why: 'Without the balance you do not know where the losses are or whether a tool worked.' },
      { q: 'Which of these is NOT one of the four real-loss levers in the lesson?', o: ['Pressure management', 'New customer meters', 'Active leak control', 'Faster, better repairs'], a: 1,
        why: 'Replacing meters cuts apparent losses. The four real-loss levers are pressure, active leak control, repairs and pipe renewal.' },
      { q: 'After the programme, why did system input fall from 60,000 to 55,800 m³ a day?', o: ['Customers used less water', 'The plant broke down', 'The city stopped billing unmetered use', 'Less water leaked, so the plants had to send less in'], a: 3,
        why: 'Real losses fell by 4,200; 1,000 m³ moved from apparent losses to billed, which does not change input.' },
      { q: 'The programme cost ¥300M and saves about ¥124M a year. What is the payback?', o: ['About 2.4 years', 'About 1.2 years', 'About 4 years', 'About 0.4 years'], a: 0,
        why: '300 ÷ 123.7 ≈ 2.4 years.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The bureau asks for a phase 4 to reach 12% NRW. Billed stays at 47,800 m³ a day and unbilled authorized at 600; input falls as losses fall. How many m³ a day of losses can remain, how much must be cut, and which levers would you propose?',
      hint: 'NRW = input − billed, and NRW = 0.12 × input. So NRW = 0.12 × billed ÷ 0.88. Losses = NRW − unbilled.',
      solution: 'NRW = 0.12 × 47,800 ÷ 0.88 ≈ 6,520 m³ a day; input ≈ 54,320.\nLosses allowed ≈ 6,520 − 600 = 5,920, against 7,400 today (6,000 real + 1,400 apparent): cut about 1,480 m³ a day.\nLevers: more pressure zones and faster repairs for real losses, and checks of large customers\' meters for apparent losses. Pilot first and check payback, since each extra m³ is harder to find.',
      lang: 'notes'
    }
  },
  'japan-water-market': {
    quiz: [
      { q: 'Who mostly runs drinking water supply in Japan?', o: ['A single national company', 'Cities and towns, as public enterprises with their own accounts', 'Private regional monopolies', 'Prefectural police'], a: 1,
        why: 'Most utilities are municipal, many of them small, and charges are meant to cover the cost.' },
      { q: 'In the five-town example, why does the smallest town pay ¥380 per m³?', o: ['Its water is lower quality', 'It has the highest tariff law', 'Its fixed costs are spread over very few m³', 'It buys water abroad'], a: 2,
        why: 'Plants, pipes and staff cost money whatever the volume; small towns sell less to cover them.' },
      { q: 'After merging and saving ¥450M a year, what happens to the average cost per m³?', o: ['¥235 → ¥216 (−8%)', '¥190 → ¥150', '¥380 → ¥235', 'It does not change'], a: 0,
        why: '(5,632 − 450) ÷ 24M m³ ≈ ¥216, down from ¥235.' },
      { q: 'In Japan\'s concession model, who owns the pipes and plants?', o: ['The private operator', 'The national government', 'The customers', 'The city or prefecture keeps ownership'], a: 3,
        why: 'The firm gets the right to run the service for many years; the public owner keeps the assets.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You present to the five towns. Kitano\'s mayor asks: "Why should we merge if Asahi\'s cost (¥190) is already low?" Write three bullet points showing what each side gains, using the lesson\'s numbers.',
      hint: 'Think about what the big town gets (staff, shared systems, future pipes) as well as the small ones.',
      solution: '- Everyone: the combined cost falls from ¥235 to ¥216 per m³ (−8%) by sharing plants and one control centre, saving ¥450M a year.\n- Small towns (Kitano ¥260 to Yamabe ¥380): costs move towards the shared average instead of rising as their populations fall.\n- Asahi: gains engineers and a larger shared team as its own staff retire, and one billing and GIS system costs less than five. Tariffs can be brought together step by step.',
      lang: 'notes'
    }
  },
  'burst-incident': {
    quiz: [
      { q: 'What is the first job after a trunk main burst is confirmed?', o: ['Call the press', 'Isolate it by closing the nearest valves', 'Start digging at once', 'Raise the pump pressure'], a: 1,
        why: 'Stopping the flow limits flooding, water loss and damage; then you work on shrinking the outage.' },
      { q: 'How much water was lost before isolation in the lesson?', o: ['2,100 m³', '1,200 m³', '900 m³: an extra 1,200 m³/h for 45 minutes', '45 m³'], a: 2,
        why: '(2,100 − 900) × 45 ÷ 60 = 900 m³.' },
      { q: 'Opening V3 reduced the homes without water from 9,000 to 3,800. How?', o: ['East was fed from the South main through a link valve (back-feed)', 'The burst was fixed', 'North was fed from East', 'Customers were asked to use less'], a: 0,
        why: 'A link to another main lets a zone downstream of the isolated stretch get water again.' },
      { q: 'Why are valves opened slowly when supply is restored?', o: ['To save power', 'To let chlorine settle', 'To keep meters accurate', 'A sudden surge (water hammer) can burst another old pipe'], a: 3,
        why: 'Pressure waves from fast valve moves stress weak pipes; slow opening and flushing come first.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the first message to residents of North at 06:40, for the website and LINE (4–5 short lines). Include what happened, who is affected, where to get water and when the next update comes.',
      hint: 'Plain words, facts only, a clear next update time. No blame and no guessed repair time.',
      solution: 'Model answer:\nWater outage in North (about 3,800 homes) after a burst water main this morning.\nOur crews have stopped the leak and are starting repairs.\nDrinking water is available at three points from 07:30: North Primary School, Kita Park and the Community Centre.\nThe hospital is being supplied separately.\nNext update by 09:00 on this page and LINE.',
      lang: 'notes'
    }
  }
});
