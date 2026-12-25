/* Industrial IoT & Smart Factory track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'smf-why-iiot': {
    quiz: [
      { q: 'In the IIoT chain sense → connect → store → analyze → act, where does the value appear?', o: ['At sense, when the sensor is fitted', 'At store, once data is kept for years', 'At act, when someone changes something', 'At analyze, when the dashboard is built'], a: 2,
        why: 'The first four links only cost money. Value appears when a person or system acts: a repair, a changed setting, a planned stop.' },
      { q: 'Unplanned stops cost ¥4.8M a month. Monitoring cuts them by 25% and costs ¥0.4M a month to run. What is the net gain?', o: ['¥1.2M a month', '¥0.8M a month', '¥4.4M a month', '¥0.4M a month'], a: 1,
        why: '25% of ¥4.8M is ¥1.2M saved; minus ¥0.4M running cost leaves ¥0.8M a month.' },
      { q: 'Set-up costs ¥9.6M and the net gain is ¥0.8M a month. What is the payback period?', o: ['8 months', '9.6 months', '24 months', '12 months'], a: 3,
        why: '¥9.6M ÷ ¥0.8M = 12 months.' },
      { q: 'Who designs and wires a plant’s machines, networks and software together in a typical IIoT project?', o: ['A system integrator (SIer)', 'The cloud provider', 'The PLC maker alone', 'The plant’s accounting team'], a: 0,
        why: 'System integrators design and connect the parts; vendors sell hardware and software firms sell platforms.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A plant manager wants “all machine data in the cloud”. Write three questions you would ask before quoting, and a one-line business case using made-up numbers.',
      hint: 'Start from the action: which loss hurts most, what does an hour of it cost, and who would react to an alert?',
      solution: 'Questions: 1) Which loss hurts most: unplanned stops, scrap or energy? 2) What does one hour of a stopped line cost? 3) Who will act on an alert, and how fast?\nBusiness case: 10 h of stops a month × ¥300,000 = ¥3.0M; a 20% cut saves ¥0.6M, minus ¥0.2M running cost = ¥0.4M a month; a ¥6M set-up pays back in 15 months.',
      lang: 'notes'
    }
  },
  'smf-ot-vs-it': {
    quiz: [
      { q: 'What usually comes first in OT (operational technology)?', o: ['Confidentiality of data', 'Low licence cost', 'Fast software updates', 'Safety and availability'], a: 3,
        why: 'In a plant, the worst case is an injured worker or a stopped line, so safety and availability come before confidentiality.' },
      { q: 'An IT policy pushes an automatic update that reboots an operator screen (HMI) mid-shift. What is the likely result?', o: ['Nothing; HMIs ignore updates', 'The line stops while the HMI reboots', 'The PLC is upgraded too', 'The data becomes more secure with no side effects'], a: 1,
        why: 'That was the lesson’s example: an unplanned reboot during production stops the line. OT patches at planned shutdowns.' },
      { q: 'How long does a PLC or control system often stay in service?', o: ['15–25 years', '1–2 years', '4–5 years, like an office PC', 'Until the next monthly patch'], a: 0,
        why: 'Control systems often run 15–25 years, far longer than office PCs.' },
      { q: 'Why do many IIoT projects fail on the people side?', o: ['Operators refuse to use screens', 'Cloud providers do not support factories', 'IT and plant engineering do not work together from the start', 'PLCs cannot send data'], a: 2,
        why: 'IIoT joins OT and IT systems, so it needs both teams, with their different priorities, from day one.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> IT wants to install its standard antivirus and monthly patching on all 12 HMIs of a press line. Write a short reply that keeps security but protects production.',
      hint: 'Think about who approves patches for machine software, when a reboot is safe, and what can protect the HMIs in between.',
      solution: 'Agree, with OT rules: 1) Ask the machine vendor which antivirus and patches are approved for these HMIs. 2) Test on a spare HMI first. 3) Install only at planned shutdowns, never automatically. 4) Between patches, protect the HMIs with network segmentation and allow-listing. 5) Write a joint IT/OT change procedure.',
      lang: 'notes'
    }
  },
  'smf-isa95': {
    quiz: [
      { q: 'At which ISA-95 level does the MES sit?', o: ['Level 1, control', 'Level 3, operations', 'Level 4, business', 'Level 2, supervision'], a: 1,
        why: 'Level 3 is manufacturing operations: work orders, counts and quality, in minutes to hours. ERP is level 4.' },
      { q: 'Ten signals are read 10 times a second, all day. How many readings is that per day?', o: ['864,000', '86,400', '8,640,000', '100'], a: 2,
        why: '10 signals × 10 per second × 86,400 seconds = 8,640,000 readings.' },
      { q: 'Which direction does a plan travel, from order to machine?', o: ['Down: ERP → MES → recipe → PLC set point', 'Up: PLC → SCADA → MES → ERP', 'Sideways between two PLCs', 'It does not travel; each level plans alone'], a: 0,
        why: 'Plans travel down and become more detailed; facts travel up and are summarized.' },
      { q: 'Why do IIoT projects often get stuck at the joins between levels?', o: ['Each level uses the same data, so nothing is needed', 'Higher levels are always faster', 'Only level 4 has data', 'Each join means a different speed, data format and owner'], a: 3,
        why: 'Every join is an interface, a protocol and two owners. That is where integration work and disagreements pile up.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A sales manager asks for a dashboard showing “how many housings we made today” directly from the PLCs. Which level should the dashboard read from, and why?',
      hint: 'Think about how much detail the PLC holds, what the question needs, and the risk of loading a control system.',
      solution: 'Read from level 3 (the MES) or a historian, not the PLCs. The question needs a daily count by product, which the MES already keeps. Querying PLCs directly adds load to control systems and brings millions of raw readings the manager does not need.',
      lang: 'notes'
    }
  },
  'smf-plc-ladder': {
    quiz: [
      { q: 'What are the three parts of a PLC scan cycle, in order?', o: ['Write outputs, read inputs, run program', 'Run program, write outputs, read inputs', 'Read inputs, run the program, write outputs', 'Read inputs, write outputs, run the program'], a: 2,
        why: 'The PLC reads every input into memory, runs the program top to bottom, then writes every output, and repeats.' },
      { q: 'Start is released but the motor keeps running. What keeps the rung on?', o: ['A timer', 'The seal-in contact of the motor itself', 'The Stop button', 'The door sensor alone'], a: 1,
        why: 'The motor’s own contact on a parallel branch holds the rung on: a seal-in (latch).' },
      { q: 'The rung is Motor = (Start OR Motor) AND NOT Stop AND Door closed. The motor runs and the door opens. What happens?', o: ['The motor stops at the next scan', 'The motor keeps running until Stop is pressed', 'The motor runs faster', 'The PLC shuts down'], a: 0,
        why: 'Door closed becomes false, the rung breaks, and the coil turns off at the next scan, within milliseconds.' },
      { q: 'What should protect people at a guard door besides ordinary PLC logic?', o: ['A warning label only', 'A faster scan time', 'A cloud alert', 'A certified safety relay or safety PLC'], a: 3,
        why: 'Ordinary logic is not enough for safety. Certified safety relays or safety PLCs cut power reliably.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write, in words, the rung for a pump P1: it starts with a Start button, keeps running when Start is released, and stops if Stop is pressed or the tank level is low.',
      hint: 'Copy the conveyor rung: an OR branch for the seal-in, then every condition that must be true for running.',
      solution: 'P1 = (Start OR P1) AND NOT Stop AND NOT LevelLow.\nStart begins it, the P1 contact seals it in, Stop or a low level breaks the rung at the next scan. If running dry could hurt people or damage the pump badly, add a protection that does not depend on this logic alone.',
      lang: 'notes'
    }
  }
});
