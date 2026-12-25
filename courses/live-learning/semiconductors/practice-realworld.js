/* Semiconductors & Electronics track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'semi-excursion': {
    quiz: [
      { q: 'SPC fires on a chamber at 02:10. What is the first thing to do?', o: ['Wait for Monday’s meeting', 'Scrap all wafers in the fab', 'Put the chamber on hold so no new lots run on it', 'Call the customer'], a: 2,
        why: 'Stop the damage first: hold the chamber. Then find the wafers already at risk.' },
      { q: 'The drift began 9 lots ago, with 25 wafers per lot. How many wafers are at risk?', o: ['225', '34', '200', '250'], a: 0,
        why: '9 × 25 = 225 wafers.' },
      { q: 'Two suspect lots have already gone to the customer. What should you do?', o: ['Say nothing until the root cause is known', 'Ask for them back next quarter', 'Wait to see if they fail', 'Tell the customer now so they can hold them'], a: 3,
        why: 'An early notice lets the customer hold the material before it is packaged or built into products.' },
      { q: '25 wafers are scrapped, each with about $4,000 of processing already spent. What is the loss?', o: ['$25,000', '$100,000', '$4,000', '$1,000,000'], a: 1,
        why: '25 × $4,000 = $100,000, which is why fast detection matters.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the outline of a one-page first report to the customer, sent the day after the incident.',
      hint: 'What happened, which of their lots, what you did already, what comes next and when.',
      solution: '1. What happened: a thickness drift on one deposition chamber, found by SPC at 02:10 on Saturday.\n2. Affected material: lot IDs and wafer counts, including the 2 lots now at your site.\n3. Containment: chamber on hold; 7 lots held in our fab; please hold the 2 lots at your site.\n4. Next steps: measurement results and disposition by a set date; full 8D report with root cause and prevention by a set date.\n5. Contact person, available any time.',
      lang: 'notes'
    }
  },
  'semi-japan': {
    quiz: [
      { q: 'In which area do Japanese firms hold especially strong positions?', o: ['Smartphone app stores', 'Social media', 'Materials such as silicon wafers and photoresists', 'Cloud computing'], a: 2,
        why: 'Japan is strong in chip materials, several kinds of fab equipment, and devices such as image sensors and power chips.' },
      { q: 'What does 4M change management ask a supplier to do?', o: ['Tell the customer before changing Man, Machine, Material or Method', 'Make four samples of each part', 'Change four things a year', 'Meet the customer every 4 months'], a: 0,
        why: 'Any change in people, equipment, materials or methods can affect quality, so customers expect notice first.' },
      { q: 'What does 歩留まり (budomari) mean?', o: ['Back-end', 'Quality assurance', 'Semiconductor', 'Yield'], a: 3,
        why: '歩留まり is yield. 半導体 is semiconductor, 後工程 is back-end, 品質保証 is quality assurance.' },
      { q: 'Why can a Japanese customer’s decision take longer than expected?', o: ['Offices close early', 'Big decisions go through group approval (稟議)', 'Contracts must be in English', 'Prices are set by the government'], a: 1,
        why: 'A ringi proposal is reviewed and approved by several managers, so plan time for it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An overseas chip company wants to sell to a Japanese car-electronics maker. List five things it should prepare before the first meeting.',
      hint: 'Think about language, quality data, change control, qualification time and local support.',
      solution: '1. Product data and quality reports in Japanese.\n2. Car qualification evidence: AEC-Q100 results, IATF 16949 certificate.\n3. A clear 4M change and PCN process.\n4. A realistic plan for a long qualification, and supply commitments for many years.\n5. Local engineering support in Japan to answer questions quickly.',
      lang: 'notes'
    }
  },
  'semi-node-case': {
    quiz: [
      { q: 'Node A gives 746 good dies on a $4,000 wafer. What is the cost per good die?', o: ['$5.36', '$4.70', '$4.94', '$7.46'], a: 0,
        why: '$4,000 ÷ 746 ≈ $5.36.' },
      { q: 'Node B costs $25M more up front and saves $0.66 per chip. What is the break-even volume on cost alone?', o: ['15.1M chips', '25M chips', '37.9M chips', '66M chips'], a: 2,
        why: '$25M ÷ $0.66 ≈ 37.9M chips.' },
      { q: 'Customers will pay $1.00 more per chip on Node B. What is the new break-even volume?', o: ['37.9M chips', '25.0M chips', '20.0M chips', '15.1M chips'], a: 3,
        why: 'Gain per chip = $0.66 + $1.00 = $1.66, so $25M ÷ $1.66 ≈ 15.1M chips.' },
      { q: 'Why did the recommendation depend on lead customers committing to the price?', o: ['Without the premium, 20M chips never pays back the $25M', 'Because Node B wafers are cheaper', 'Because Node A is being shut down', 'Because the law requires it'], a: 0,
        why: 'On cost alone break-even is 37.9M chips, far above the 20M plan. The decision rests on the premium.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A chip costs $3.00 per good die on its current node and $2.40 on a newer node. The move costs $18M more up front. The plan is 25M chips. Should the client move?',
      hint: 'Saving per chip, then break-even = extra cost ÷ saving. Compare it with the plan, then think about risks.',
      solution: 'Saving = $3.00 − $2.40 = $0.60 per chip.\nBreak-even = $18M ÷ $0.60 = 30M chips.\nThe plan is 25M chips, so on cost alone it loses about $3M (25M × $0.60 − $18M).\nMove only if there is extra value, such as lower power that customers will pay for, or a longer product life that raises the volume.',
      lang: 'notes'
    }
  }
});
