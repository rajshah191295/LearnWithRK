/* Construction & Real Estate track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lesson data in realworld.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cr-client-rework': {
    quiz: [
      { q: 'Of 100 rework items, 38 are design clashes and 27 are late or wrong information. What share do the top two causes make?', o: ['38%', '27%', '65%', '100%'], a: 2,
        why: '38 + 27 = 65 of 100 items, so 65%. A Pareto chart shows that a few causes make most of the problem.' },
      { q: 'Why did the pilot also track two control sites?', o: ['To separate the effect of the change from luck, season or a better team', 'Because the client wanted more invoices', 'To double the consultants’ fee', 'Because control sites get the new tools first'], a: 0,
        why: 'Control sites show what would have happened without the change. They stayed at 3.4% while the pilot fell to 2.2%.' },
      { q: 'Rework falls from 3.5% to 2.2% of site cost. On ¥24,000M of site cost a year, what is the yearly saving?', o: ['¥528M', '¥840M', '¥130M', '¥312M'], a: 3,
        why: '1.3 points × ¥24,000M = ¥312M a year. Subtract the ¥60M running cost for a net ¥252M.' },
      { q: 'Site managers fear the new process means more paperwork. What is the best response?', o: ['Make the forms compulsory and check them weekly', 'Design the forms with the foremen and drop an old form for each new step', 'Skip the people side and only report results', 'Pay a bonus per form filled in'], a: 1,
        why: 'Co-design builds ownership, and removing an old form keeps the total effort flat, so teams keep using the process.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A property manager with 60 buildings has too many tenant complaints about slow repairs. You have 8 weeks. Write a project outline: discovery, baseline KPIs, a pilot with a control, and how you would present the result.',
      hint: 'Follow the five moves: brief, data, baseline, pilot with a control, business case in money.',
      solution: 'Discovery (weeks 1–2): interview PMs, FM contractors and 5 tenants; pull 12 months of work orders; sort complaints by cause (slow dispatch, missing parts, unclear ownership).\nBaseline: average time to fix, % fixed on the first visit, complaints per 1,000 m².\nPilot (weeks 3–7): one online request form, a dispatch target of 4 hours and a parts kit for common faults in 6 buildings; 6 similar buildings as a control.\nResult (week 8): before/pilot/control table, then money: fewer repeat visits, tenant retention (one avoided move-out pays for a lot), the rollout cost and a staged plan.',
      lang: 'notes'
    }
  },
  'cr-japan-market': {
    quiz: [
      { q: 'About how many square metres is 1 tsubo?', o: ['1.0 m²', '10 m²', '3.31 m²', '0.33 m²'], a: 2,
        why: '1 tsubo = 400/121 m² ≈ 3.31 m², roughly two tatami mats.' },
      { q: 'An office of 150 tsubo is listed at ¥25,000 per tsubo per month plus a ¥3,000 common charge. What is the total a month?', o: ['¥3.75M', '¥4.2M', '¥0.45M', '¥50.4M'], a: 1,
        why: '150 × (¥25,000 + ¥3,000) = ¥4.2M a month. ¥3.75M forgets the common charge; ¥50.4M is the yearly total.' },
      { q: 'Why do buyers check whether a building’s confirmation was issued before or after June 1981?', o: ['Older buildings pay no property tax', 'Only newer buildings can be rented', 'The tsubo was introduced in 1981', 'Buildings confirmed from June 1981 on follow the stricter new seismic standard'], a: 3,
        why: 'The new seismic standard (新耐震基準) applies to buildings confirmed from 1 June 1981 on. Older buildings may need an assessment and strengthening.' },
      { q: 'What is typical of a J-REIT?', o: ['It is listed, owns income buildings and pays out most of its income to investors', 'It is a construction company that builds houses', 'It is a government agency that issues permits', 'It lends money to tenants'], a: 0,
        why: 'J-REITs are listed trusts that own offices, logistics, housing or hotels and distribute most of their income.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A foreign client compares two Tokyo offices: A is 200 tsubo at ¥22,000 per tsubo per month with a ¥2,500 common charge; B is 680 m² at ¥7,000 per m² per month, common charge included. Which is cheaper per month, and what else would you check?',
      hint: 'Convert to the same unit first: 1 tsubo ≈ 3.31 m². Then add the common charge.',
      solution: 'A: 200 × (¥22,000 + ¥2,500) = ¥4.9M a month for about 661 m² → about ¥7,410 per m².\nB: 680 × ¥7,000 = ¥4.76M a month for 680 m² → ¥7,000 per m².\nB is cheaper in total and per m², and slightly larger.\nAlso check: deposit months, the building confirmation date (1981 line) and inspection certificate, lease length and break options, usable area versus rentable area, and the rent-free period offered.',
      lang: 'notes'
    }
  },
  'cr-due-diligence': {
    quiz: [
      { q: 'The seller’s NOI is ¥180M at a 4.5% cap rate. What is the asking price?', o: ['¥4,000M', '¥810M', '¥3,600M', '¥4,500M'], a: 0,
        why: '¥180M ÷ 0.045 = ¥4,000M.' },
      { q: 'Tenant B’s ¥50M lease ends and its space would re-let at ¥38M. Costs rise from ¥70M to ¥76M. What is the underwritten NOI on ¥250M of rent?', o: ['¥180M', '¥168M', '¥162M', '¥174M'], a: 2,
        why: 'Rent ¥250M − ¥50M + ¥38M = ¥238M. NOI = ¥238M − ¥76M = ¥162M.' },
      { q: 'Why are the ¥120M of urgent works deducted from the price instead of the NOI?', o: ['Because they are illegal', 'They are a one-off spend soon after purchase, not a yearly cost', 'Because the seller pays them later', 'Because NOI cannot go down'], a: 1,
        why: 'Urgent capex is spent once after closing. It reduces what the buyer can pay, not the recurring yearly income.' },
      { q: 'Which finding belongs to the legal stream of due diligence?', o: ['Lift replacement cost', 'Market rent for Tenant B’s space', 'Asbestos in pipe insulation', 'The inspection certificate (検査済証) and clear title'], a: 3,
        why: 'Legal DD covers title, leases, permits and certificates. Lifts and asbestos belong to physical and environmental checks; market rent to the financial stream.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A seller offers a logistics warehouse: rent ¥300M, costs ¥60M, cap rate 4.0%. Your checks find that the largest tenant (¥90M) has a break option next year and market rent for its space is ¥80M; the roof needs ¥150M of urgent work. Work out the asking price, your value and your offer.',
      hint: 'Asking = seller NOI ÷ cap rate. Re-underwrite the rent, then deduct urgent works.',
      solution: 'Asking: (¥300M − ¥60M) ÷ 0.04 = ¥6,000M.\nYour rent: ¥300M − ¥90M + ¥80M = ¥290M → NOI ¥230M → value ¥230M ÷ 0.04 = ¥5,750M.\nOffer: ¥5,750M − ¥150M roof = ¥5,600M, about 6.7% below the asking price.\nAlso consider: the risk the tenant leaves completely (downtime, fit-out incentives), which could justify a lower offer or a price adjustment if the break is used.',
      lang: 'notes'
    }
  }
});
