/* Smart Cities track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons. Laws described as of 2026; general education, not legal advice.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sc-privacy': {
    quiz: [
      { q: 'The city needs crowd counts per zone at the station square. Which design fits best?', o: ['Stream all video to the cloud and keep it 30 days', 'Count on the device, delete frames, send only numbers', 'Record faces to count unique visitors', 'Ask a vendor to keep the video for analysis'], a: 1,
        why: 'Edge counting answers "how many" without storing anyone\'s image. Data you never collect cannot leak.' },
      { q: 'Under Japan\'s APPI, when are camera images personal information?', o: ['Never, if filmed in public', 'Only when names are attached', 'When they can identify a person', 'Only for children'], a: 2,
        why: 'Images that can identify an individual are personal information, so purpose, protection and access rules apply.' },
      { q: 'Zones with 6 and 3 people are shown as "<10" in open data. Why?', o: ['To save storage', 'Small counts can point to one person', 'The sensors are not accurate below 10', 'Open data must be rounded'], a: 1,
        why: 'Small-cell suppression stops readers singling out individuals from very small counts.' },
      { q: 'Police ask to search the crowd system for one face. What is the right response?', o: ['Do it, the cameras already exist', 'Treat it as a new purpose that needs its own decision, legal basis and notice', 'Let the vendor decide', 'Do it only at night'], a: 1,
        why: 'That is function creep. A new purpose needs a new decision. With edge counting, there is no video to search anyway.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A park department wants cameras to see how many people use each playground and when. Write the five design rules you would set.',
      hint: 'Question first, edge processing, transparency, retention, open data, new purposes.',
      solution: '1) Purpose: hourly counts per playground for planning; no identification. 2) Count on the device and delete frames; send only counts. 3) Signs at each playground and a public camera list with purpose and data kept. 4) Keep counts only; no images retained; access logged. 5) Publish open data with counts under 10 shown as "<10"; any new purpose needs a new decision and notice.',
      lang: 'notes'
    }
  },
  'sc-cyber': {
    quiz: [
      { q: 'Why is a flat device network dangerous?', o: ['It is slower', 'An attacker in one weak device can reach critical ones such as signals', 'It costs more to run', 'It cannot carry LPWA traffic'], a: 1,
        why: 'With no zones, a hacked camera can talk to signal controllers. Segmentation keeps a break-in in one zone.' },
      { q: 'A risk has likelihood 3 and impact 5. After segmentation its likelihood is 1. What are the scores before and after?', o: ['8 → 6', '15 → 3', '15 → 5', '5 → 1'], a: 2,
        why: 'Score = likelihood × impact: 3 × 5 = 15 before, 1 × 5 = 5 after. Impact stays the same.' },
      { q: 'Which control fixes the "default password" risk?', o: ['A unique password per device, set at install', 'A faster network', 'More cameras', 'A bigger dashboard'], a: 0,
        why: 'Factory passwords are public in manuals. Unique credentials at install remove the easiest way in.' },
      { q: 'What should go into a device tender to buy secure?', o: ['The lowest price only', 'A promise that devices never fail', 'Support period, patch commitments, no default passwords, a way to report weaknesses', 'A ban on network connections'], a: 2,
        why: 'Security is cheapest to buy up front: patches for the device\'s life and no shared or default credentials.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add one more risk to the register: "Gateway in a street cabinet can be opened by anyone" (likelihood 3, impact 4). Propose a control and score it after.',
      hint: 'Physical access is part of OT security. What lowers likelihood?',
      solution: 'Before: 3 × 4 = 12. Controls: locked cabinets with tamper alarms, disabled unused ports, encrypted storage, and the gateway set to alert the platform when opened. Likelihood falls to 1: 1 × 4 = 4. Impact stays 4 because the gateway still serves many sensors; reduce it later with a backup path.',
      lang: 'notes'
    }
  },
  'sc-flood-ai': {
    quiz: [
      { q: 'At the 70% line the model had 8 hits and 4 misses. What share of floods did it catch (recall)?', o: ['about 33%', 'about 73%', 'about 67%', 'about 92%'], a: 2,
        why: 'Recall = hits ÷ (hits + misses) = 8 ÷ 12 ≈ 67%.' },
      { q: 'At the 40% line: 11 hits, 10 false alarms. What share of alerts were real (precision)?', o: ['about 52%', 'about 92%', 'about 48%', 'about 73%'], a: 0,
        why: 'Precision = hits ÷ (hits + false alarms) = 11 ÷ 21 ≈ 52%.' },
      { q: 'Why is accuracy alone a poor measure for flood alerts?', o: ['Floods are rare, so "never alert" is right most nights and useless', 'Accuracy cannot be computed', 'It is always 100%', 'It only works for rain'], a: 0,
        why: 'With 12 floods in 60 nights, never alerting is 80% accurate and misses every flood. Look at misses and false alarms.' },
      { q: 'Who issues evacuation instructions in a Japanese municipality?', o: ['The model, automatically', 'The platform vendor', 'Any resident', 'The mayor, with the model only advising'], a: 3,
        why: 'The model advises; officials decide, and the mayor issues evacuation instructions. Official warnings still come first.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new levee was finished last spring. How do you check the flood model is still fit for this season?',
      hint: 'Drift. Which past data still describes the river?',
      solution: 'Re-test on nights since the levee, count hits, misses and false alarms, and compare with last season. If misses rise, retrain with post-levee data or weight it more. Check every input sensor is live (a silent one must lower trust). Publish the results and agree the alert line again with the disaster team.',
      lang: 'notes'
    }
  },
  'sc-digital-twin': {
    quiz: [
      { q: 'What must you do before trusting a twin\'s forecast?', o: ['Make the 3D model prettier', 'Calibrate it until it reproduces today\'s measured data', 'Add more buildings', 'Run it only once'], a: 1,
        why: 'If a model cannot match today, its tomorrow is a guess. Agree the acceptable gap in advance.' },
      { q: 'Why weight average wait by traffic?', o: ['To make the numbers bigger', 'Busy approaches affect more vehicles, so they should count more', 'Because quiet roads do not matter at all', 'It is required by PLATEAU'], a: 1,
        why: 'North and south carry 1,750 of 2,300 vehicles; a plain average of four waits would mislead.' },
      { q: 'The change saves about 8.7 vehicle-hours per peak. Over 245 working days, about how many hours a year?', o: ['870', '2,130', '8,700', '21,300'], a: 1,
        why: '8.7 × 245 ≈ 2,130 vehicle-hours a year (the lesson computes it from unrounded values).' },
      { q: 'East–west waits rise by 10 seconds. What should you do?', o: ['Ignore it, the average improved', 'Cancel the change at once', 'Name who is affected, check walk times and buses, then trial it', 'Remove east–west from the model'], a: 2,
        why: 'Every change has losers. Check side effects and safe walking times, talk to those affected, then prove it in a field trial.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The field trial measures an average wait of 42 s, not the 37.4 s the twin predicted. What do you do next?',
      hint: 'The street is the truth. Where could the model be wrong?',
      solution: 'Still an improvement over 49 s measured before, so keep the trial running. Compare per approach to find where the model is off (for example more turning traffic or pedestrians than modelled). Update the model with the trial data, re-calibrate, and use the improved twin for the next junction.',
      lang: 'notes'
    }
  }
});
