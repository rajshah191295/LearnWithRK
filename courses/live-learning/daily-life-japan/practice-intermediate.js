/* Japanese for Daily Life in Japan track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons' data. Banks, carriers, cities and prices are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dlj-bank-account': {
    quiz: [
      { q: 'Why must your <b>フリガナ</b> (katakana name) be the same on every form?',
        o: ['It is only for decoration', 'Transfers and salary payments match on the katakana name', 'Banks print it on the passbook cover', 'It replaces your residence card'], a: 1,
        why: 'Japanese transfers check the receiver name in katakana. If HR types ナイル プリヤ and the bank has ナイル・プリア, the payment can fail.' },
      { q: 'The form asks for 取引目的. What should Priya write?',
        o: ['給与受取 (receiving salary)', 'Her passport number', 'Her PIN', 'Her landlord’s name'], a: 0,
        why: '取引目的 is the purpose of the account. Banks must ask it by law; salary is the usual answer for a new employee.' },
      { q: 'Which PIN is the best choice?',
        o: ['1234', 'Her birth date, 0412', 'The last four digits of her phone', 'Four digits that are on none of her documents'], a: 3,
        why: 'A thief with your wallet sees your card (birth date) and maybe your phone. Pick digits that appear on nothing you carry.' },
      { q: 'HR asks for your salary account. Which list is complete?',
        o: ['Bank name and PIN', 'Bank, branch, type (普通), 7-digit number, katakana name', 'Card number and expiry date', 'Bank name and your address'], a: 1,
        why: 'These five details identify the account. Never give the PIN to anyone, including HR.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are at the bank counter. Write what you say to start, list what you hand over, and write the five account details you will later send to HR (invent the numbers).',
      hint: 'Start with the 〜たいんですが pattern. HR needs bank, branch, type, number and katakana name.',
      solution: [
        '# At the counter',
        '口座を開きたいんですが。',
        '(kōza o hirakitai n desu ga)',
        'Hand over: 在留カード, phone number,',
        '  サイン or 印鑑',
        '',
        '# To HR',
        '銀行名: 星見銀行 · 支店: 青葉支店',
        '種別: 普通 · 口座番号: 1234567',
        '口座名義: ナイル プリヤ'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'dlj-atm-transfer': {
    quiz: [
      { q: 'How do you enter ¥30,000 on a Japanese ATM keypad?',
        o: ['3 → 0 → 0 → 0 → 0', '3 → 万 → 円', '30 → 千 → 円', '3 → 円 → 万'], a: 1,
        why: '万 (man) is ten thousand, so 3万 is ¥30,000. Then 円 confirms the amount.' },
      { q: 'At the example bank, which withdrawal is free?',
        o: ['Friday 23:00 at a convenience store', 'Wednesday 20:00 at the bank', 'Monday 9:00 at the bank', 'Saturday 10:00 at the bank'], a: 2,
        why: 'Free time is weekdays 8:45–18:00 at the bank’s own ATM. Evenings and weekends cost ¥110, convenience stores ¥220.' },
      { q: 'Priya’s four withdrawals cost ¥0 + ¥110 + ¥0 + ¥220. What is the weekly total?',
        o: ['¥220', '¥440', '¥110', '¥330'], a: 3,
        why: '110 + 220 = ¥330 a week. Moving the two late withdrawals into the free window makes it ¥0.' },
      { q: 'Rent is ¥78,000 and an ATM transfer to another bank costs ¥330. What does one year of ATM transfers cost?',
        o: ['¥3,960', '¥330', '¥936,000', '¥7,800'], a: 0,
        why: '¥330 × 12 = ¥3,960 in fees alone. Net banking or automatic debit is often free or cheaper.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You withdraw cash 3 times a week, often after 20:00 at a convenience store (¥220 each), and pay rent by ATM transfer (¥330). Using the example fee table, write a plan that brings your monthly fees close to zero.',
      hint: 'Look at when the bank’s own ATM is free, and which payments can be automated.',
      solution: [
        '# Fee plan',
        'Now: 3 × ¥220 × 4 weeks = ¥2,640',
        '     + rent ¥330 = ¥2,970 a month',
        '- Withdraw once a week, weekday',
        '  8:45–18:00, own bank ATM → ¥0',
        '- Rent: net banking or 口座振替 → ¥0',
        '- Bills: 口座振替, keep the balance',
        '  up before each 引き落とし date'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'dlj-garbage': {
    quiz: [
      { q: 'How do you throw away a PET bottle in the example city?',
        o: ['Whole bottle in burnable garbage', 'Cap and label to プラ, rinsed bottle to 資源', 'Whole bottle in non-burnable garbage', 'Crush it and put it in 粗大ごみ'], a: 1,
        why: 'The bottle is recycled; the cap and label are plastic packaging. Many Japanese cities sort it this way, but always check your own guide.' },
      { q: 'When should you put out burnable garbage?',
        o: ['The night before, to be early', 'Any day before noon', 'Whenever the bag is full', 'On the collection day, by 8 a.m.'], a: 3,
        why: 'Garbage goes out on the morning of its day, by the set time (8 a.m. here). The night before attracts crows and complaints.' },
      { q: 'You want to throw away a sofa. What do you do?',
        o: ['Book a 粗大ごみ pickup, buy a 処理券 sticker, put it out on the booked morning', 'Leave it at the collection point on burnable day', 'Cut it up and put it in burnable bags over a month', 'Leave it outside the flat when you move'], a: 0,
        why: 'Large items are 粗大ごみ: book, pay with a sticker (¥1,200 in the example), and put it out only on your date.' },
      { q: 'Your bag has a yellow sticker and was left behind. What does it most likely mean?',
        o: ['It was collected early', 'Your neighbour wants it', 'Wrong day or wrong sorting', 'The truck was full'], a: 2,
        why: 'Collectors leave wrongly sorted or wrong-day bags with a warning sticker. Take it back, sort it, and put it out on the right day.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> This week you have: vegetable peels, two PET bottles, a beer can, a broken umbrella and an old desk. Using the example city calendar (月・木 burnable, 火 プラ, 水 資源, 金 none, 2nd & 4th 土 non-burnable), write what goes where and when.',
      hint: 'Sort each item first, then find its day. One item needs a booking.',
      solution: [
        '# My garbage plan',
        'Peels → 燃えるごみ · Mon or Thu by 8:00',
        'PET bottles → caps, labels to プラ · Tue;',
        '  rinsed bottles → 資源 · Wed',
        'Can → 資源 · Wed (rinsed)',
        'Umbrella → 燃えないごみ · 2nd/4th Sat',
        'Desk → 粗大ごみ: book a date, buy a',
        '  処理券 sticker, put it out that morning'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'dlj-phone-plan': {
    quiz: [
      { q: 'Priya uses about 8GB a month. Which example plans fit?',
        o: ['Only the 3GB mini plan', 'Only the 30GB shop plan', 'The 30GB, 20GB and 10GB plans', 'All four plans'], a: 2,
        why: 'Any plan with at least 8GB fits: 30, 20 and 10GB. The 3GB plan is too small.' },
      { q: 'Over 24 months, how much more does the ¥7,480 shop plan cost than the ¥1,650 budget plan?',
        o: ['¥5,830', '¥139,920', '¥179,520', '¥39,600'], a: 1,
        why: '(7,480 − 1,650) × 24 = ¥139,920. ¥179,520 and ¥39,600 are the two totals, not the difference.' },
      { q: 'Why might a new arrival fail to buy a phone in 24 installments (分割)?',
        o: ['Installments need a credit check, and they have no credit history yet', 'Foreigners may not own phones', 'Installments are only for students', 'The shop needs a Japanese guarantor by law'], a: 0,
        why: 'Device installments are credit. With no Japanese credit history, screening can fail; paying at once or bringing your own phone avoids it.' },
      { q: 'What does <b>MNP</b> let you do?',
        o: ['Get free data abroad', 'Pay for the phone later', 'Skip the ID check', 'Keep your phone number when you switch carrier'], a: 3,
        why: 'Mobile number portability moves your number to the new carrier, so banks and friends need no update.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A colleague uses 15GB a month and has an unlocked phone. Using the four example plans (30GB ¥7,480 · 20GB ¥2,970 · 10GB ¥1,650 · 3GB ¥990), pick a plan, show the 2-year cost, and write one question to ask before signing.',
      hint: 'Remove plans below 15GB first, then compare the monthly price × 24.',
      solution: [
        '# Plan for 15GB',
        'Fits: 30GB (¥7,480), 20GB (¥2,970)',
        'Pick: 20GB web plan',
        '2 years: ¥2,970 × 24 = ¥71,280',
        '(vs ¥179,520 for the shop plan)',
        'Ask: 契約期間の縛りはありますか。',
        '(Is there a minimum term?)'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
