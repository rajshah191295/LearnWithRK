/* Construction & Real Estate track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lesson data in advanced.js. People, companies and figures are fictional examples.
 * General education, not legal advice: Japanese rules are simplified. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cr-permits': {
    quiz: [
      { q: 'A 1,000 m² site has a floor area ratio of 400% and floor plates of 400 m². Ignoring other limits, how many floors fit?', o: ['4', '8', '10', '11'], a: 2,
        why: 'Maximum floor area = 1,000 × 400% = 4,000 m². 4,000 ÷ 400 = 10 floors. An 11th floor would be 400 m² over.' },
      { q: 'What is building confirmation (建築確認)?', o: ['A check of the plans against the building rules before work starts', 'The final handover to the tenant', 'A bank’s approval of the construction loan', 'The contractor’s own quality check'], a: 0,
        why: 'Before construction starts, the plans are checked by the local authority or a designated private inspection body.' },
      { q: 'An investor looks at an older building that never received an inspection certificate (検査済証). Why does this matter?', o: ['It means the building has no owner', 'It only affects the colour of the facade', 'Japanese law forbids anyone from using it', 'Loans, a sale or a change of use can become much harder'], a: 3,
        why: 'The certificate shows the building passed its completion inspection against the approved plans. Lenders and buyers ask for it.' },
      { q: 'A job needs 480 working days. The site moves from 6-day to 5-day weeks. How many more calendar weeks does it take?', o: ['8', '16', '20', '96'], a: 1,
        why: '480 ÷ 6 = 80 weeks; 480 ÷ 5 = 96 weeks; the difference is 16 weeks. 96 is the new total, not the extra.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A developer wants to buy a 600 m² site with a floor area ratio of 500% and coverage of 80%. It plans 8 floors of 450 m². Check the plan against both limits and suggest a design that fits.',
      hint: 'Maximum floor area = site × FAR; maximum footprint = site × coverage. Check total floor area and the floor plate.',
      solution: 'Max floor area: 600 × 500% = 3,000 m². Max footprint: 600 × 80% = 480 m².\nPlan: 8 × 450 = 3,600 m² → 600 m² over the floor area limit. The 450 m² plate is within the 480 m² footprint.\nFix: 6 floors × 450 m² = 2,700 m², or 7 floors × about 428 m² = 3,000 m². Then check height, shadow and road-width rules, which can cut it further.',
      lang: 'notes'
    }
  },
  'cr-risk-register': {
    quiz: [
      { q: 'A risk has a 40% probability and a ¥60M impact. What is its expected cost?', o: ['¥24M', '¥60M', '¥100M', '¥36M'], a: 0,
        why: 'Expected cost = probability × impact = 0.40 × ¥60M = ¥24M.' },
      { q: 'The five risks add up to ¥100M of expected cost on a ¥2,400M contract. What is this sum used for?', o: ['It is the GC’s profit', 'It is paid to the owner at handover', 'Sizing a reasoned contingency', 'It replaces the insurance'], a: 2,
        why: 'Summing expected costs gives a contingency based on the actual risks (here about 4.2%) instead of a flat guess.' },
      { q: 'Spending ¥5M on boreholes cuts the ground risk from 20% to 6% on a ¥150M impact. How much expected cost does it remove?', o: ['¥5M', '¥9M', '¥30M', '¥21M'], a: 3,
        why: 'Before: 20% × ¥150M = ¥30M. After: 6% × ¥150M = ¥9M. ¥21M removed for ¥5M spent, a good trade.' },
      { q: 'Who should usually own a risk?', o: ['The party best able to control it', 'Always the smallest subcontractor', 'Nobody, until it happens', 'Always the owner'], a: 0,
        why: 'The party that can control the risk can act on it most cheaply. Pushing risk to a party that cannot control it usually raises the price.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build a 4-line risk register for a ¥800M school refurbishment: asbestos found during work, a late design decision by the school, a crane failure, and a bad winter. Give each a probability, impact, expected cost, owner and one action.',
      hint: 'Keep impacts realistic for an ¥800M job. Expected = P × impact. The owner should be the party that controls the risk.',
      solution: 'Example:\n1. Asbestos found: 30% × ¥40M = ¥12M · owner: school (client) · action: full survey before the price is fixed.\n2. Late design decision: 40% × ¥25M = ¥10M · owner: school · action: decision dates in the programme, a weekly client meeting.\n3. Crane failure: 10% × ¥15M = ¥1.5M · owner: GC · action: maintenance records, a backup supplier.\n4. Bad winter: 25% × ¥12M = ¥3M · owner: GC · action: weather-proof the building early, plan indoor work for winter.\nTotal expected ≈ ¥26.5M ≈ 3.3% of the contract → contingency.',
      lang: 'notes'
    }
  },
  'cr-digital-ai': {
    quiz: [
      { q: 'Which use case is a “quick win” on the value and feasibility matrix?', o: ['Camera AI for site safety, with no cameras installed yet', 'Predictive maintenance with no sensor history', 'AI lease abstraction, where scanned leases already exist', 'An automated valuation model for a firm that rarely sells'], a: 2,
        why: 'Quick wins have high value and high feasibility. Lease abstraction works on documents the firm already holds; the others need data collection first.' },
      { q: 'Lease abstraction drops from 3 hours to 1 hour per lease for 1,200 leases a year at ¥5,000 an hour. What is the yearly value of the time saved?', o: ['¥6M', '¥12M', '¥18M', '¥2.4M'], a: 1,
        why: '1,200 × (3 − 1) = 2,400 hours × ¥5,000 = ¥12M.' },
      { q: 'Set-up costs ¥8M and running costs ¥3M a year against ¥12M of savings. What is the payback?', o: ['About 11 months', '8 months', '4 years', 'It never pays back'], a: 0,
        why: 'Net saving = ¥12M − ¥3M = ¥9M a year. ¥8M ÷ ¥9M ≈ 0.89 years ≈ 11 months.' },
      { q: 'Why does every AI-extracted field link to its source page?', o: ['To make the file bigger', 'Because the law requires links in every lease', 'So the AI can learn the tenant’s name', 'So the person checking can confirm it quickly'], a: 3,
        why: 'A person must check each field before it enters the rent system. A link to the source makes that check fast and reliable.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A facility manager wants AI to predict lift failures across 40 buildings. They have repair invoices but no sensor data. Write a short recommendation: go now, prepare first, or drop it? Include a first step and a KPI.',
      hint: 'Score value and feasibility. What data does prediction need, and what can be done with the data they already have?',
      solution: 'Recommendation: prepare first (a big bet, not a quick win). Value is high (fewer breakdowns, tenant complaints), but feasibility is low: invoices alone are too sparse to predict failures.\nFirst step: clean 3 years of repair invoices into a list of failures by lift and cause, and fit sensors (door cycles, motor current) to the 10 oldest lifts.\nKPI: breakdowns per lift per year and hours out of service. Re-score in 12 months once data exists; meanwhile use the invoice analysis for a better maintenance plan.',
      lang: 'notes'
    }
  }
});
