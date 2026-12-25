/* Manufacturing track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'mfg-spc-quality': {
    quiz: [
      { q: 'The process mean is 10.00 mm and σ is 0.02 mm. Where are the control limits?',
        o: ['9.90 and 10.10', '9.98 and 10.02', '9.94 and 10.06', '9.96 and 10.04'], a: 2,
        why: 'Control limits are mean ± 3σ = 10.00 ± 0.06. 9.90–10.10 is the specification, which comes from the drawing, not the process.' },
      { q: 'Ten points vary between 9.98 and 10.03, all inside the limits. What should the operator do?',
        o: ['Leave the process alone: this is common-cause variation', 'Adjust the machine after each point', 'Stop the line', 'Widen the control limits'], a: 0,
        why: 'Inside the limits with no pattern means normal noise. Adjusting for it (tampering) adds variation.' },
      { q: 'Spec 10.00 ± 0.10, σ = 0.02, mean drifted to 10.04. What is Cpk?',
        o: ['1.67', '1.33', '0.67', '1.00'], a: 3,
        why: 'Cpk = (10.10 − 10.04) ÷ (3 × 0.02) = 0.06 ÷ 0.06 = 1.00. Cp stays 1.67 because the spread did not change.' },
      { q: 'A 5 Whys ends with “the operator forgot”. What is the best next step?',
        o: ['Retrain the operator and close the case', 'Ask why the system let it be forgotten, and fix that', 'Add a sign that says “Do not forget”', 'Move the operator to another line'], a: 1,
        why: 'People forget; systems can make forgetting impossible or visible. Here: the count was on paper, so the fix is a tool-life counter in the MES.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The next week on Line 3, the hole size chart shows seven points in a row above 10.00, all inside the limits (10.01, 10.02, 10.02, 10.03, 10.02, 10.04, 10.03). The supervisor says: “All inside the limits, no problem.” Write your reply and a short plan.',
      hint: 'Control charts react to patterns as well as single points. What does a long run on one side of the center line suggest?',
      solution: 'Seven or more points in a row on one side of the center line is a common run rule for a special cause: the mean has probably shifted up (for example a worn punch or a new steel lot). Plan: 1) check recent changes (tool, coil lot, setting); 2) measure a few parts to confirm; 3) correct the cause, not just the setting; 4) recompute Cpk: with a mean near 10.03 it falls to about 1.17, below the 1.33 many customers ask for.',
      lang: 'notes'
    }
  },
  'mfg-maintenance': {
    quiz: [
      { q: 'Press P-2 ran 600 hours and failed 4 times. What is the MTBF?',
        o: ['2 h', '150 h', '600 h', '2,400 h'], a: 1,
        why: 'MTBF = running time ÷ failures = 600 ÷ 4 = 150 hours. 2 h is the MTTR.' },
      { q: 'Which strategy replaces parts on a fixed calendar or hour count?',
        o: ['Preventive (time-based)', 'Breakdown', 'Condition-based', 'Predictive'], a: 0,
        why: 'Preventive maintenance works on a fixed schedule. Condition-based waits for a measurement to cross a limit; predictive forecasts the failure.' },
      { q: 'A model sent 20 alerts and 14 were real problems. What is its precision?',
        o: ['14%', '30%', '86%', '70%'], a: 3,
        why: 'Precision = real alerts ÷ all alerts = 14 ÷ 20 = 70%. The other 6 were false alarms.' },
      { q: 'In TPM, what does autonomous maintenance mean?',
        o: ['Robots repair machines on their own', 'Maintenance staff work without a plan', 'Operators clean, inspect and lubricate their own machines', 'Machines are never stopped'], a: 2,
        why: 'Operators know their machine best and see small changes first. Daily care by them frees experts for bigger work.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor offers Minato an AI predictive-maintenance system for all 40 machines at once. Press P-2 has MTBF 150 h and MTTR 2 h; most other machines rarely fail. Write a 5-step proposal for the plant manager.',
      hint: 'Where do failures cost the most? What data does a model need before it can learn? How will you measure if it works?',
      solution: '1. Rank machines by failure cost (bottleneck first: downtime on P-2 stops Line 3).\n2. Get the basics right: failure log, spare parts, preventive plan, TPM checks.\n3. Pilot sensors and a model on P-2 and one or two similar presses only.\n4. Measure precision, missed failures and hours saved against the old MTBF/MTTR for 3–6 months, with a human check on every alert.\n5. Scale only if the pilot pays back; otherwise keep condition-based limits, which are simpler.',
      lang: 'notes'
    }
  },
  'mfg-risk-traceability': {
    quiz: [
      { q: 'Coil C-88 is suspect. With genealogy, how many brackets must Minato hold?',
        o: ['12,000', '1,000', '3,000', '1,800'], a: 3,
        why: 'C-88 went into WO-4471, which produced lots FL-2 (1,000) and FL-3 (800): 1,800 brackets.' },
      { q: 'Tracing from a bad input lot to every product and customer it reached is called…',
        o: ['Forward trace', 'Backward trace', 'Root-cause analysis', 'Cycle counting'], a: 0,
        why: 'Forward trace goes from input to output. Backward trace goes from a bad product back to its inputs.' },
      { q: 'Which standard family is about security for industrial automation and control systems?',
        o: ['ISO 9001', 'IEC 62443', 'IATF 16949', 'ISA-95'], a: 1,
        why: 'IEC 62443 covers OT/ICS security. ISO 9001 and IATF 16949 are quality standards; ISA-95 is about integrating enterprise and control systems.' },
      { q: 'An AI vision system finds cracks very well on the test set. What should happen before it replaces human inspection?',
        o: ['Nothing; the test set proves it', 'Remove all human inspectors at once', 'Validate it on real production parts, including rare defects, and run it side by side with people', 'Only check its speed'], a: 2,
        why: 'Test sets are often easier than real production. Run in parallel, measure missed defects and false rejects, then decide.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Minato’s only steel supplier has a fire and can deliver nothing for 3 weeks. Minato holds 1 week of steel. Write the first actions for today and three changes to prevent this in future.',
      hint: 'Think about the customer first (who must hear what, and when), then stock, then other sources. For prevention: sources, stock and plans.',
      solution: 'Today: 1) Tell the car maker early and honestly, with the stock position and a recovery plan. 2) Count steel and WIP exactly; plan the 1 week of steel for the most critical parts. 3) Contact other steel makers and traders; start fast approval of a second source with the customer. 4) Ask the customer about alternative materials or temporary volume changes.\nPrevention: qualify a second supplier; keep safety stock for critical grades; write and test a BCP (business continuity plan) with contacts, priorities and approval steps.',
      lang: 'notes'
    }
  }
});
