/* Construction & Real Estate track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lesson data in intermediate.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cr-earned-value': {
    quiz: [
      { q: 'At month 5 the steel package has PV ¥290M, EV ¥255M and AC ¥300M. What is the cost variance?', o: ['−¥35M', '+¥10M', '−¥45M', '−¥10M'], a: 2,
        why: 'CV = EV − AC = ¥255M − ¥300M = −¥45M: the work done cost ¥45M more than its budget. −¥35M is the schedule variance (EV − PV).' },
      { q: 'The same package has an SPI of 0.88. What does it mean?', o: ['Only 88% of the work planned by now has been done', 'The project will cost 88% of the budget', '88% of the budget has been spent', 'The project is 12% ahead of schedule'], a: 0,
        why: 'SPI = EV ÷ PV. Below 1.0 means less work was done than planned by this date: the package is behind schedule.' },
      { q: 'BAC is ¥600M and CPI is 0.85. If efficiency stays the same, roughly what is the forecast final cost (EAC)?', o: ['¥510M', '¥600M', '¥645M', '¥706M'], a: 3,
        why: 'EAC = BAC ÷ CPI = ¥600M ÷ 0.85 ≈ ¥706M. ¥510M multiplies instead of dividing.' },
      { q: 'A site manager says: “We have spent less than planned, so we are under budget.” What is missing?', o: ['The contract sum', 'Earned value: how much work was actually done', 'The number of workers on site', 'The owner’s cash flow'], a: 1,
        why: 'Spending less than planned can simply mean doing less work. Only EV, the budgeted value of work done, separates cost performance from progress.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A ¥400M fit-out package is planned to have ¥200M of work done by now. Measured work is worth ¥180M and ¥210M has been spent. Work out SV, CV, SPI, CPI and an EAC. What would you ask the site team?',
      hint: 'SV = EV − PV, CV = EV − AC, SPI = EV ÷ PV, CPI = EV ÷ AC, EAC = BAC ÷ CPI.',
      solution: 'SV = ¥180M − ¥200M = −¥20M (behind). CV = ¥180M − ¥210M = −¥30M (over cost).\nSPI = 0.90, CPI ≈ 0.857, EAC = ¥400M ÷ 0.857 ≈ ¥467M (about ¥67M over).\nQuestions: Where is the rework or waiting time? Are materials bought but not yet installed (counted in AC, not EV)? Which trades are slipping, and what is the recovery plan?',
      lang: 'notes'
    }
  },
  'cr-bim-cde': {
    quiz: [
      { q: 'What best describes BIM Level 2?', o: ['Paper drawings sent by post', 'Each discipline builds its own 3D model and shares it through a CDE', 'One model that every party edits live for the building’s whole life', 'CAD files that each firm keeps to itself'], a: 1,
        why: 'Level 2 is separate discipline models, combined (federated) for checks and shared in a common data environment. One live shared model is Level 3.' },
      { q: 'In a CDE, which state should a site team build from?', o: ['Work in progress', 'Shared', 'Archived', 'Published'], a: 3,
        why: 'Published means reviewed and approved for use. WIP is a team’s own draft, shared is for coordination, archived is history.' },
      { q: 'Clash detection found 140 raw clashes that group into 35 issues. Why report issues, not raw clashes?', o: ['Many raw clashes share one cause, so fixing one issue clears many clashes', 'Raw clashes are never real', 'The software cannot count raw clashes', 'Owners only pay for issues'], a: 0,
        why: 'One duct running through a row of beams can create dozens of raw clashes. Grouping by cause gives a list people can assign and fix.' },
      { q: 'Where should the model’s asset data (equipment, makers, warranties) go at handover?', o: ['Into the GC’s archive only', 'Nowhere: it is not needed after construction', 'Into the facility management (CAFM) system, for example in COBie format', 'Into the bid package'], a: 2,
        why: 'The FM team needs asset data to plan maintenance. COBie is one common format for handing it over.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A mid-size design-build firm emails drawings as PDFs and often builds from an old revision. Write a short plan (5 points) to move to a CDE-based way of working on the next project.',
      hint: 'Think about naming, states, who approves, which tools read from the CDE, and how you will know it works.',
      solution: '1. Agree a naming standard and the four states (WIP, shared, published, archived) before the project starts.\n2. Name an approver for each discipline: only published files go to site.\n3. Federate the models weekly and run clash detection before each floor.\n4. Connect the site app to the CDE so the team always opens the current published revision.\n5. Measure: RFIs caused by wrong revisions, open clashes, rework items; review monthly.',
      lang: 'notes'
    }
  },
  'cr-noi-cap': {
    quiz: [
      { q: 'Aoba Square collects ¥342M and pays ¥102M of operating costs. What is its NOI?', o: ['¥360M', '¥240M', '¥342M', '¥258M'], a: 1,
        why: 'NOI = collected income − operating costs = ¥342M − ¥102M = ¥240M. ¥360M is the potential rent before vacancy.' },
      { q: 'With NOI ¥240M and a cap rate of 5.0%, what is the value?', o: ['¥4,800M', '¥5,000M', '¥1,200M', '¥5,333M'], a: 0,
        why: 'Value = NOI ÷ cap rate = ¥240M ÷ 0.05 = ¥4,800M. ¥5,333M uses 4.5%; ¥5,000M uses 4.8%.' },
      { q: 'Which item is NOT part of operating costs in NOI?', o: ['Property tax', 'Building insurance', 'Loan interest', 'Cleaning and maintenance'], a: 2,
        why: 'NOI is measured before financing, so loan interest is left out. That makes buildings with different loans comparable.' },
      { q: 'At a 4.8% cap rate, the asset manager cuts operating costs by ¥12M a year. Roughly how much value does that add?', o: ['¥12M', '¥58M', '¥576M', '¥250M'], a: 3,
        why: '¥12M ÷ 0.048 = ¥250M. Each yen of extra NOI adds about ¥20.8 of value at this cap rate.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A small office building has 2,000 m² let at ¥4,000 per m² per month. Allow 8% vacancy and ¥20M a year of operating costs. Work out NOI and the value at a 5% cap rate. Then: what is it worth if the cap rate rises to 5.5%?',
      hint: 'Potential rent = area × rent × 12. Collected = potential × (1 − vacancy). NOI = collected − costs.',
      solution: 'Potential rent: 2,000 × ¥4,000 × 12 = ¥96M.\nCollected: ¥96M × 0.92 = ¥88.32M.\nNOI: ¥88.32M − ¥20M = ¥68.32M.\nValue at 5%: ¥68.32M ÷ 0.05 ≈ ¥1,366M.\nAt 5.5%: ¥68.32M ÷ 0.055 ≈ ¥1,242M, about 9% less for a half-point change.',
      lang: 'notes'
    }
  }
});
