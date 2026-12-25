/* Japanese for Daily Life in Japan track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons' data. Flats, agents and prices are fictional examples; not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dlj-move-in-cost': {
    quiz: [
      { q: 'Which move-in cost may come back to you when you leave?',
        o: ['礼金 (key money)', '仲介手数料 (agent fee)', '敷金 (deposit), minus repairs', '鍵交換 (lock change)'], a: 2,
        why: 'Only the deposit is returned, minus the cost of damage beyond normal wear. Key money is a gift and never returns.' },
      { q: 'Rent is ¥78,000. What is the highest agent fee in the example, including 10% tax?',
        o: ['¥78,000', '¥85,800', '¥156,000', '¥7,800'], a: 1,
        why: 'One month’s rent plus 10% tax: 78,000 × 1.1 = ¥85,800.' },
      { q: 'The example total is ¥399,300 on ¥78,000 rent. About how many months of rent is that?',
        o: ['About 2', 'About 3', 'About 8', 'About 5'], a: 3,
        why: '399,300 ÷ 78,000 ≈ 5.1. Plan for roughly five months of rent before you get the keys.' },
      { q: 'A listing says 礼金なし. How much does that save in the example?',
        o: ['¥78,000', '¥4,000', '¥41,000', 'Nothing: it is a tax'], a: 0,
        why: '礼金なし means no key money: one month’s rent, ¥78,000, comes off the total (¥321,300).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An agent sends this estimate for a ¥90,000 flat (管理費 ¥5,000): 敷金 1 month, 礼金 2 months, 仲介手数料 1 month + tax, 前家賃 1 month (rent + fee), 保証会社 50% of rent + fee, 火災保険 ¥20,000, 鍵交換 ¥16,500. Add it up, say which part may come back, and write one question to lower it.',
      hint: 'Do each line in yen first. Remember the agent fee has tax, and the advance rent includes the building fee.',
      solution: [
        '# Estimate check',
        '敷金 90,000 (may come back)',
        '礼金 180,000',
        '仲介 99,000 (90,000 × 1.1)',
        '前家賃 95,000 · 保証 47,500',
        '火災保険 20,000 · 鍵 16,500',
        'Total: ¥548,000 (≈ 6.1 × rent)',
        'Ask: 礼金の交渉はできますか。'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'dlj-listing-compare': {
    quiz: [
      { q: 'What is a <b>1LDK</b>?',
        o: ['One room with a small kitchen', 'One bedroom plus a living-dining-kitchen', 'One large room with no kitchen', 'One floor with a lift'], a: 1,
        why: 'The number is bedrooms; L, D and K are living, dining and kitchen. 1K is one room plus a kitchen.' },
      { q: 'An ad says 駅徒歩13分. How far is that by the ad rule?',
        o: ['About 1,300m', 'About 650m', 'About 1,040m', 'About 2km'], a: 2,
        why: 'Ads count 80m per minute: 13 × 80 = 1,040m, without waiting at lights.' },
      { q: 'What is special about a <b>定期借家</b> lease?',
        o: ['The rent can never change', 'It has a fixed term and no right to renew', 'It includes furniture', 'It is only for companies'], a: 1,
        why: 'A fixed-term lease ends on its date; the landlord need not renew. Fine for a short stay, risky for a long one.' },
      { q: 'Using the 2-year formula, flat A costs ¥1,872,000 and B ¥2,184,000. What is the difference?',
        o: ['¥312,000', '¥16,000', '¥384,000', '¥72,000'], a: 0,
        why: '2,184,000 − 1,872,000 = ¥312,000. A’s renewal fee (¥72,000) is already inside its total, so the monthly gap alone (¥384,000) overstates it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Compare C: 1DK 28m², 徒歩7分, built 1978, ¥76,000 + ¥4,000, renewal 1 month, 普通借家 and D: 1K 24m², 徒歩2分, built 2015, ¥80,000 + ¥2,000, no renewal fee, 普通借家. Give the 2-year cost of each, one question about the older building, and your choice.',
      hint: '(rent + fee) × 24 + renewal. Which building is from before 1981?',
      solution: [
        '# C vs D',
        'C: 80,000 × 24 + 76,000 = ¥1,996,000',
        'D: 82,000 × 24 = ¥1,968,000',
        'C is from 1978 (before June 1981):',
        '  耐震補強はされていますか。',
        '  (Has it been quake-reinforced?)',
        'Choice: D, cheaper over 2 years,',
        '  2 minutes from the station, newer'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'dlj-moving-out': {
    quiz: [
      { q: 'Your contract says one month’s notice. You want to leave on 31 March. When do you tell the agent?',
        o: ['On 31 March', 'By about the end of February, in writing', 'One week before', 'No notice is needed'], a: 1,
        why: 'Give notice at least the contract period before, and in the form the contract asks (often written). Late notice can cost an extra month.' },
      { q: 'Which mark is usually normal wear, paid by the landlord?',
        o: ['Screw holes from a shelf', 'Burn marks from cigarettes', 'A hole from hitting the wall', 'Sun fading on the floor'], a: 3,
        why: 'Sun fading comes from normal living. The national guideline usually puts it on the landlord; damage you caused is yours.' },
      { q: 'The deposit is ¥78,000. Deductions are ¥15,400 (screw holes) and ¥33,000 (cleaning clause). How much comes back?',
        o: ['¥29,600', '¥62,600', '¥48,400', '¥45,000'], a: 0,
        why: '15,400 + 33,000 = 48,400 deducted; 78,000 − 48,400 = ¥29,600.' },
      { q: 'You disagree with the deposit statement. What is a good first step?',
        o: ['Refuse to return the keys', 'Post the agent’s name online', 'Ask for the itemized breakdown (明細) and talk it through', 'Ignore it'], a: 2,
        why: 'Ask for 明細 and discuss each line calmly, with your photos. If it stays unresolved, the consumer hotline 188 can advise.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You leave your flat on 30 June and move to another city. Write your moving-out timeline (with dates), the one sentence you say to the agent, and two things you do on the last day to protect your deposit.',
      hint: 'Count back from 30 June: notice, large trash, city hall, utilities, inspection.',
      solution: [
        '# Moving out · 30 June',
        'by 31 May: notice (contract: 1 month)',
        '  6月末で退去したいのですが。',
        'early June: book 粗大ごみ',
        'mid June: 転出届 at the old city hall',
        'late June: stop power, gas, water, net',
        '30 June: 立ち会い, keys back',
        'Last day: clean, take dated photos,',
        '  ask for the 明細 later'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
