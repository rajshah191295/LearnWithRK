/* Supply Chain Management track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'scm-risk': {
    quiz: [
      { q: 'A part has time to recover 10 weeks and time to survive 4 weeks. What does that mean?', o: ['The part is safe', 'You are exposed for 6 weeks if the source fails', 'You must hold 10 weeks of stock', 'The supplier is too slow'], a: 1,
        why: 'Where TTR is longer than TTS, sales stop for the difference: 10 − 4 = 6 exposed weeks.' },
      { q: '¥200 million of sales a week depend on the coating and the gap is 6 weeks. What is the revenue at risk?', o: ['¥200 million', '¥800 million', '¥2,000 million', '¥1,200 million'], a: 3,
        why: '6 weeks × ¥200 million = ¥1,200 million. Ranking parts by this number shows where to spend first.' },
      { q: 'Which action raises time to survive (TTS)?', o: ['Holding more stock of the part', 'Qualifying a second supplier', 'Moving the supplier closer', 'Signing a longer contract'], a: 0,
        why: 'Buffer stock (or an approved substitute) lets you keep selling longer. A second source shortens recovery (TTR) instead.' },
      { q: 'Two "different" steel suppliers buy from the same mill. Why does that matter?', o: ['It lowers prices', 'It only matters for quality', 'A fire at the mill stops both: the dual source is not real', 'It makes customs easier'], a: 2,
        why: 'Tier-2 mapping finds shared sources hidden behind separate tier-1 names. Real resilience needs independent supply.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A part has TTR 8 weeks and TTS 3 weeks; ¥50 million of sales a week depend on it. Qualifying a second source costs ¥20 million and cuts TTR to 3 weeks. Is it worth it? Explain in three lines.',
      hint: 'Work out the exposure before and after, and compare with the cost.',
      solution: 'Before: gap 8 − 3 = 5 weeks × ¥50 million = ¥250 million at risk.\nAfter: TTR 3 = TTS 3, so the gap is closed.\n¥20 million (plus keeping the second source active with some orders) protects ¥250 million: worth it, especially if the risk is more than rare.',
      lang: 'notes'
    }
  },
  'scm-trade': {
    quiz: [
      { q: 'Under CIF, where does the risk pass from seller to buyer?', o: ['At the buyer\'s warehouse', 'When the goods are on board at the port of loading', 'At the port of arrival', 'When import duty is paid'], a: 1,
        why: 'CIF is the classic trap: the seller pays freight and insurance to the destination port, but the risk passes on board at loading.' },
      { q: 'Under which rule does the seller also pay the import duties?', o: ['DAP', 'FCA', 'EXW', 'DDP'], a: 3,
        why: 'DDP (delivered duty paid) puts every cost on the seller, import clearance and duties included. Under DAP the buyer pays them.' },
      { q: 'Goods ¥10,000k, freight ¥450k, insurance ¥50k, duty rate 4%, valued on a CIF basis. What is the duty?', o: ['¥400k', '¥418k', '¥420k', '¥450k'], a: 2,
        why: 'Customs value = 10,000 + 450 + 50 = ¥10,500k. 4% of that is ¥420k. ¥400k forgets freight and insurance.' },
      { q: 'What do Incoterms NOT cover?', o: ['When ownership passes and how payment works', 'Who pays the main freight', 'Where risk passes', 'Who clears export customs'], a: 0,
        why: 'Incoterms cover costs, risk and customs duties of each side. Ownership, payment and breach are in the sales contract.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Supplier A offers ¥1,000 a unit FOB at its port; supplier B offers ¥1,080 DAP at your DC. Freight is ¥60 a unit, insurance ¥5, trucking from your port to the DC ¥20, and duty is 3% of a customs value of ¥1,065 for either supplier. Which is cheaper landed?',
      hint: 'Build A\'s landed cost step by step. With B (DAP), the seller pays transport, but you still pay the import duty.',
      solution: 'Duty for either supplier: 3% × 1,065 ≈ ¥32.\nA: 1,000 + 60 freight + 5 insurance + 32 duty + 20 trucking = ¥1,117.\nB: 1,080 + 32 duty = ¥1,112.\nB is slightly cheaper, and the seller carries the risk until your DC. Check lead time and reliability before deciding.',
      lang: 'notes'
    }
  },
  'scm-ai': {
    quiz: [
      { q: 'Forecast error falls from 10% to 8%. Roughly what happens to safety stock?', o: ['It doubles', 'It falls by about 20%', 'It does not change', 'It falls to zero'], a: 1,
        why: 'Safety stock grows with error. 8 ÷ 10 = 80%, so a 59-unit buffer becomes about 47, and ¥300 million becomes ¥240 million.' },
      { q: 'What is a digital twin used for in a supply chain?', o: ['Copying the ERP for backup', 'Printing labels', 'Testing plans and disruptions on a model of the network', 'Replacing planners'], a: 2,
        why: 'A twin lets you close a port or add a plant in the model and see OTIF and cost before it happens.' },
      { q: 'A generative AI assistant drafts a supplier e-mail about a late order. What is the right guardrail?', o: ['Let it send automatically to save time', 'Only use it at night', 'Turn it off: AI must not write', 'A planner checks the facts and sends it'], a: 3,
        why: 'Keep a human in the loop for messages and actions with money or customer impact.' },
      { q: 'An ML forecast was accurate last year but is getting worse every month. What is this called?', o: ['Model drift', 'Bias', 'Bullwhip', 'Overfitting the cheat sheet'], a: 0,
        why: 'Drift: the world changes away from the training data. Monitor accuracy weekly and retrain when it falls.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor promises "AI will cut your inventory by 30%". Write three questions you would ask before running a pilot.',
      hint: 'Think about the decision, the baseline and the data.',
      solution: '1. Which decision does it change (forecast, safety stock, reorder) and which KPI proves it?\n2. Will it run in parallel with our current method on the same items, on months it has not seen, so we can compare?\n3. What data does it need (sales, stockouts, lead times, promotions), and how clean is ours? Who approves its outputs?',
      lang: 'notes'
    }
  }
});
