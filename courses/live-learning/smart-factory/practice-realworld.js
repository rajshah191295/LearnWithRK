/* Industrial IoT & Smart Factory track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'smf-pilot-case': {
    quiz: [
      { q: 'What did Minato Systems do first at Kitaura Kogyo?', o: ['Chose a cloud platform', 'Installed sensors on every press', 'Interviewed the shop floor to find the biggest loss', 'Built a company-wide data lake'], a: 2,
        why: 'They started from the problem: minor stops on the press lines, with a measurable OEE goal.' },
      { q: 'One OEE point on one line is worth ¥1.5M a year. The pilot line gained 5 points. What is the yearly gain?', o: ['¥7.5M', '¥1.5M', '¥12M', '¥150M'], a: 0,
        why: '5 points × ¥1.5M = ¥7.5M a year.' },
      { q: 'The roll-out costs ¥80M and the expected gain is ¥150M a year. What is the payback?', o: ['12 months', '18.8 months', '1.9 months', '6.4 months'], a: 3,
        why: '¥80M ÷ ¥150M × 12 = 6.4 months.' },
      { q: 'Which of these is a common reason pilots stall?', o: ['The pilot line improved too much', 'No baseline, no owner and a one-off build nobody can copy', 'The plant used a template', 'Finance agreed the value per point'], a: 1,
        why: 'Without a baseline the gain cannot be proven, without an owner nothing changes, and a one-off build is too costly to copy.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the one-page pilot plan for a different client: a food plant losing output to long changeovers on 3 packing lines. Give the goal, scope, length, how you will measure, and the rule for scaling.',
      hint: 'Follow the five phases: one problem, a small pilot, an honest baseline, a yen value, a template.',
      solution: 'Goal: cut average changeover on packing line 1 from 50 to 35 min in 4 months.\nScope: 1 line, machine-state signals plus a changeover reason button on the HMI, a daily 10-minute review.\nMeasure: baseline from 4 weeks of signals before any change; weekly average changeover time.\nValue: 15 min saved × 3 changeovers a day = 45 min more run time a day, priced with finance.\nScale rule: if line 1 saves at least 10 min per changeover for 6 weeks, roll out to lines 2–3 with the same tags, screens and checklist.',
      lang: 'notes'
    }
  },
  'smf-data-incident': {
    quiz: [
      { q: 'Press 5 shows OEE 104%. What should you do first?', o: ['Freeze or mark the report and tell its users the number is wrong', 'Congratulate the operators', 'Delete the weekend data', 'Restart the PLC'], a: 0,
        why: 'OEE cannot pass 100%, so contain the incident first: stop people from using the wrong number.' },
      { q: 'Availability 66.7%, performance 160%, quality 97.5%. Which factor points to the cause?', o: ['Availability', 'Quality', 'Performance, because more parts were counted than the press can make', 'None; OEE was correct'], a: 2,
        why: 'Performance above 100% means the count is too high for the run time: a counter problem.' },
      { q: 'Both counters doubled. Real: 480 parts and 12 rejects, run 300 of 450 min, ideal cycle 0.5 min. What is the real OEE?', o: ['104%', '78%', '66.7%', '52%'], a: 3,
        why: '468 good × 0.5 min = 234 ÷ 450 = 52%. Doubled, it showed 104%.' },
      { q: 'Which guardrail would have caught this before the plant manager saw it?', o: ['A bigger screen', 'An alert when any OEE factor goes above 100%', 'A faster PLC scan', 'Monthly instead of daily reports'], a: 1,
        why: 'A simple range check flags impossible values automatically.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short incident report (6–8 lines) for the OEE 104% incident: summary, impact, timeline, cause and three actions with owners.',
      hint: 'Keep it blameless: describe what happened and which process gap let it happen.',
      solution: 'Summary: press 5 OEE showed 104% for Saturday–Monday because a PLC change counted every stroke twice.\nImpact: one wrong report seen by plant management; no product or safety impact.\nTimeline: Sat 14:00 PLC changed; Mon 08:10 reported; 08:30 report frozen; 10:00 cause found; 12:00 fixed and data corrected.\nCause: PLC changes did not reach the IIoT team, and no range check existed.\nActions: 1) OEE factor above 100% alert (data team, this week). 2) IIoT team added to PLC change control (plant engineering, this month). 3) Tag contract for counters (data team with plant engineering, next month).',
      lang: 'notes'
    }
  },
  'smf-japan-market': {
    quiz: [
      { q: 'What is nemawashi?', o: ['A formal approval document', 'A daily improvement habit', 'Talking to each stakeholder one by one before the formal decision', 'A Japanese safety standard'], a: 2,
        why: 'Nemawashi builds agreement in advance, so nobody is surprised when the proposal is decided.' },
      { q: 'What happens in a ringi?', o: ['A written proposal collects approval stamps up the hierarchy', 'Operators vote on a machine', 'The SIer signs the contract alone', 'A PoC is run on the genba'], a: 0,
        why: 'The ringi document travels up the line, from section chief to executive, collecting approvals.' },
      { q: 'At Kitaura’s press shop, 9 of 22 skilled setters are over 60. Which IIoT theme fits this best?', o: ['Cloud cost saving', 'Skill transfer: capturing know-how as data', 'Cyber insurance', 'Moving production abroad'], a: 1,
        why: 'With veterans retiring, turning their settings and judgement into data and standard work is a strong reason to invest.' },
      { q: 'How do you avoid “one PoC after another” that never scales?', o: ['Make the PoC longer', 'Skip the PoC entirely', 'Run it only in head office', 'Agree up front what result moves it to roll-out'], a: 3,
        why: 'A success rule agreed before the PoC turns a good result into a roll-out decision.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are presenting an IIoT proposal to a mid-sized Japanese parts maker next month. List the people you would meet one by one first, and what each one needs to hear.',
      hint: 'Think of everyone who will stamp the ringi, and the people on the genba who will use the system.',
      solution: 'Line leader: it fixes a problem they named, with simple Japanese screens. Plant manager: OEE gain, payback and no risk to deliveries. IT: security, network design and support load. Quality: data for traceability and claims. Finance: the yen value per OEE point and the budget. Executive sponsor: link to labour shortage and skill transfer. Then write the ringi with the PoC result and the scale rule.',
      lang: 'notes'
    }
  }
});
