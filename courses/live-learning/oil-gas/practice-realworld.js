/* Oil & Gas track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons (Minato platform, Hoshi Refining). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'og-incident': {
    quiz: [
      { q: 'A compressor trips at night. What comes first?',
        o: ['Work out the lost revenue', 'Restart it to protect production', 'Write the root cause report', 'Bring the plant to a safe state and account for everyone'], a: 3,
        why: 'Safety comes before barrels: follow the trip procedure, make the plant safe and check every person is accounted for.' },
      { q: '12,000 boe/day is lost and oil is $70. What does each hour of waiting cost?',
        o: ['$35,000', '$840,000', '$3,500', '$70,000'], a: 0,
        why: '12,000 ÷ 24 = 500 boe an hour; 500 × $70 = $35,000.' },
      { q: 'Option A has a 10% chance of a failure costing $11.76 million. Option B costs $280,000 for sure. Which is cheaper on expected cost?',
        o: ['A, because it usually costs nothing', 'They are equal', 'B, because A\'s expected cost is $1.176 million', 'Neither can be compared'], a: 2,
        why: '10% × $11.76M = $1.176M, which is more than four times B\'s $280,000.' },
      { q: 'The 5 whys ended at "filter change interval stretched with no MOC review". Why is that the root cause, not the clogged filter?',
        o: ['Because filters never clog', 'Because fixing the system stops the same failure on other machines too', 'Because MOC is cheaper than filters', 'Because the filter was not found'], a: 1,
        why: 'Changing the filter fixes one machine. Fixing the change process prevents the same hidden risk everywhere.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are the shift lead at 04:00. Write the 4-line update to the asset manager about the K-101 trip.',
      hint: 'Use the same four headings every time.',
      solution: 'What: K-101 tripped at 02:10 on high bearing temperature; plant safe, no injuries, no gas release. Impact: output down from 43,500 to 31,500 boe/day, about $35,000 an hour. Action: we chose to inspect before restart (about 8 hours) rather than risk damage; expected restart about 11:00. Next update: 08:00, or sooner if anything changes.',
      lang: 'notes'
    }
  },
  'og-japan': {
    quiz: [
      { q: 'Roughly what share of Japan\'s crude oil imports comes from the Middle East?',
        o: ['About a quarter', 'About half', 'Less than 10%', 'More than 90%'], a: 3,
        why: 'Japan relies on the Middle East for more than 90% of its crude, which is why Hormuz and stockpiles matter so much.' },
      { q: 'How does imported natural gas reach Japan?',
        o: ['By pipeline from Russia and China', 'As LNG by ship', 'By rail', 'Mostly from domestic gas fields'], a: 1,
        why: 'Japan has no international gas pipelines, so all imported gas arrives as LNG. Australia is the largest supplier.' },
      { q: 'A refiner\'s domestic fuel sales fall 2% a year. About how much lower are they after 10 years?',
        o: ['About 18% lower', '20% lower exactly', '2% lower', '10% lower'], a: 0,
        why: '0.98 to the power 10 ≈ 0.817, so sales are about 18% lower. The fall compounds, so it is a little less than 20%.' },
      { q: 'What is nemawashi in a Japanese client project?',
        o: ['A formal contract signature', 'A type of software test', 'Talking to each stakeholder before a meeting, so the meeting can confirm the decision', 'A penalty for late delivery'], a: 2,
        why: 'Decisions are usually built in advance through one-to-one talks; the formal meeting and approval then confirm them.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Japanese refiner asks your team for ideas on where IT can help most over the next five years. Give three ideas in 3–5 sentences, tied to the market.',
      hint: 'Link each idea to a market force: falling demand, mergers, decarbonisation or an ageing workforce.',
      solution: 'First, with demand falling and groups merging, integrating duplicate systems after mergers cuts fixed costs. Second, carbon accounting that measures scope 1 and 2 well supports disclosure under the new Japanese standards and helps rank cuts. Third, plant DX, such as digital procedures and predictive maintenance, captures the know-how of veteran engineers before they retire. Each should start with a small pilot and a clear owner, and be agreed with stakeholders one by one first.',
      lang: 'notes'
    }
  },
  'og-client': {
    quiz: [
      { q: 'Products are worth $92.40 a barrel, crude costs $76.10 and variable cost is $4.30. What is the gross margin?',
        o: ['$16.30', '$12.00', '$20.60', '$4.30'], a: 1,
        why: '$92.40 − $76.10 − $4.30 = $12.00 per barrel.' },
      { q: 'Better crude choices add $0.10 a barrel on 100,000 bbl/day for 350 days. What is the yearly value?',
        o: ['$350,000', '$35,000,000', '$3,650,000', '$3,500,000'], a: 3,
        why: '0.10 × 100,000 × 350 = $3,500,000 a year.' },
      { q: 'What should discovery start with in a data project like this?',
        o: ['The decisions the margin would change and the people who make them', 'Choosing a dashboard tool', 'Buying a data platform', 'Writing the test plan'], a: 0,
        why: 'Start from the decision and its owners. The data, tools and design follow from what they need to know and when.' },
      { q: 'The project costs $1.4 million and adds $3.5 million a year. What is the payback?',
        o: ['About 2.5 years', 'About 12 months', 'About 4.8 months', 'About 2 months'], a: 2,
        why: '1.4 ÷ 3.5 × 12 ≈ 4.8 months.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Two weeks into the project, the lab says its yield data will always arrive three days late. Write 3–4 sentences on how you adapt the plan.',
      hint: 'Is there another source of yields you could use first, and correct later?',
      solution: 'We do not wait for the lab: the dashboard first uses the yields the LP model predicts for each crude, so a margin is ready the next morning. When lab results arrive three days later, the margin is recalculated and marked as final, and the gap between predicted and actual is shown. I would agree this "provisional then final" rule with finance and the traders and record it as a risk with an owner. Over time, the gap tells planners where the LP model needs tuning.',
      lang: 'notes'
    }
  }
});
