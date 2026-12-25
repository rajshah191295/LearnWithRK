/* Healthcare & Hospitals track — "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. General education, not legal or financial advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hc-er-case': {
    quiz: [
      { q: 'Admitted patients spent 9.0 h in the ER, 5.5 h of it waiting for a ward bed. What is the best first target?', o: ['Hire more ER doctors', 'Shorten triage', 'Free ward beds earlier (discharges, bed board)', 'Build a bigger ER waiting room'], a: 2,
        why: 'The largest delay is boarding: waiting for a ward bed. Changes inside the ER do not create ward beds; earlier discharges and live bed management do.' },
      { q: 'Before the project, what share of discharges happened after 3 p.m.?', o: ['12%', '58%', '30%', '35%'], a: 1,
        why: '58% of discharges were after 3 p.m., so beds freed up late while ER admissions built from late morning.' },
      { q: 'Why add <b>balancing measures</b> such as returns within 72 hours?', o: ['To check the faster flow did not cause harm elsewhere', 'Because insurers require them for payment', 'To make the dashboard look fuller', 'They replace the main KPI'], a: 0,
        why: 'A target clock can be gamed or met by sending patients home too early. Balancing measures show whether quality held.' },
      { q: 'Admitted stay fell from 9.0 h to 5.8 h. Which stage fell the most?', o: ['Triage', 'Time to doctor', 'Work-up and decision', 'Waiting for a bed'], a: 3,
        why: 'Waiting for a bed fell from 5.5 h to 3.3 h (−2.2 h), more than work-up (2.5 → 1.7) or time to doctor (0.8 → 0.6).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A second hospital asks you to “fix their ER” in three months. Write a one-week plan for your diagnosis phase.',
      hint: 'Before solutions: what data, which people, which walk-through, and what you will show at the end of the week.',
      solution: 'Day 1: agree the goal and measure (e.g. median ER stay, door-to-doctor) with the ER lead and management. Days 1–2: pull 4–8 weeks of timestamps (arrival, triage, doctor, decision, departure) and ADT discharge times; check data gaps with staff. Day 3: walk the flow at a busy time, including wards and lab. Day 4: split stay by stage for admitted vs sent-home patients; plot discharges and admissions by hour; check lab TAT. Day 5: present the top two bottlenecks with numbers, plus proposed pilots and balancing measures.',
      lang: 'notes'
    }
  },
  'hc-japan': {
    quiz: [
      { q: 'Since when has Japan had universal public health insurance?', o: ['1945', '2000', '1961', '2023'], a: 2,
        why: 'Universal coverage (国民皆保険) was achieved in 1961.' },
      { q: 'What copay do most working-age adults pay in Japan (as of 2025)?', o: ['30%', '10%', '0%', '50%'], a: 0,
        why: 'Most working-age adults pay 30%. Young children and older people usually pay less, with higher shares for higher incomes.' },
      { q: 'Mr. Mori’s stay cost ¥482,300. His 30% copay would be ¥144,690. Why does he pay about ¥82,253?', o: ['The hospital gave a discount', 'The monthly high-cost cap (高額療養費) limits his payment', 'His employer paid half', 'Inpatient care is free in Japan'], a: 1,
        why: 'For a middle-income adult under 70 the cap is ¥80,100 + 1% of the cost above ¥267,000 = ¥82,253 (as of 2025). The rest is covered.' },
      { q: 'Which statement about medical DX in Japan is right?', o: ['All clinics already use electronic records', 'FHIR is banned in Japan', 'E-prescriptions are planned for 2035', 'The My Number card has served as the insurance card since December 2024'], a: 3,
        why: 'New old-style insurance cards stopped being issued on 2 December 2024. E-prescriptions began in January 2023, and national sharing is being built on FHIR.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An overseas health-tech company wants to sell to Japanese clinics. In 5–6 lines, tell them what about Japan’s system matters for their product.',
      hint: 'Think about who pays, how prices are set, how digital clinics are today, and which national deadlines they must fit.',
      solution: 'Everyone has public insurance and prices come from a national fee schedule, so clinics cannot charge more for a better product — it must save time or money. The schedule changes about every two years, so the product must update masters quickly. Many clinics still lack electronic records; the government wants them almost everywhere by 2030, which creates demand for simple cloud EHRs. Products must work with online insurance checks, e-prescriptions and FHIR-based national sharing. Health data is special care-required personal information under the APPI, and the MHLW security guideline applies.',
      lang: 'notes'
    }
  },
  'hc-ehr-replace': {
    quiz: [
      { q: 'What should be migrated into the new electronic record?', o: ['Everything, in full, from the last 30 years', 'Only billing data', 'What current care needs: patients, allergies, active medicines, problems', 'Nothing: start empty'], a: 2,
        why: 'Move what clinicians need on day one and prove it; keep old notes and reports in a read-only viewer.' },
      { q: 'The source had 412,637 patients and 37 duplicates were merged. How many should the target have?', o: ['412,637', '412,674', '37', '412,600'], a: 3,
        why: 'Source − merged = target: 412,637 − 37 = 412,600. Every table must reconcile like this.' },
      { q: 'What is the purpose of a <b>go / no-go</b> point?', o: ['To decide, with written criteria, whether to go live or roll back', 'To celebrate the end of testing', 'To start user training', 'To sign the vendor contract'], a: 0,
        why: 'Criteria such as interfaces passing, counts matching and clinician checks are agreed in advance; if they fail, the rollback plan is used.' },
      { q: 'Issues per day fell from 160 in week 1 to 12 in week 4. What made this possible?', o: ['Turning off the issue form', 'A command centre with super-users, daily fixes and tips', 'Waiting for users to stop complaining', 'Going back to paper'], a: 1,
        why: 'Hypercare — a command centre, super-users on every ward and quick fixes — turns early problems into learning fast.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are the hospital’s PMO. Write the go / no-go criteria for the cut-over weekend (5 items) and who decides.',
      hint: 'Cover interfaces, data, people, performance and the fallback.',
      solution: '1) All interfaces (lab, imaging, pharmacy, claims…) pass end-to-end tests with real volumes. 2) Migration counts reconcile for every table and clinicians’ sample checks pass. 3) At least 95% of scheduled staff are trained, with super-users on every ward and shift. 4) Response times meet targets in the load test. 5) Downtime forms and the rollback plan are ready and rehearsed. Decision: the hospital director with the chief medical officer, nursing director and CIO, advised by the vendor lead — at a fixed time on Saturday.',
      lang: 'notes'
    }
  }
});
