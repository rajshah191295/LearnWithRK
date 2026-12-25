/* Japanese for Daily Life in Japan track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 13 lessons. Example sentences are original; people, places and prices are fictional.
 * Rules change and differ by city: general education only, check your city office and official sites. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'First weeks and documents',
      rows: [
        ['Order', 'Residence card → address → city hall (within 14 days) → bank → phone'],
        ['在留カード zairyū kādo', 'Residence card: carry it always; the back shows your registered address'],
        ['在留資格 · 在留期間', 'Status of residence · period of stay; renewal usually from about 3 months before expiry'],
        ['転入届 · 転居届 · 転出届', 'Moving in from another city · moving within the city · moving out to another city'],
        ['住民票 jūminhyō', 'Residence record; a copy (写し) proves your address'],
        ['マイナンバー', '12-digit number for tax, insurance and work; sent to your registered address']
      ]
    },
    {
      h: 'Counter phrases',
      rows: [
        ['〜たいんですが', 'Say why you came: 転入届を出したいんですが / 口座を開きたいんですが'],
        ['「〜」は何ですか', 'Ask what a word means'],
        ['もう一度お願いします', 'Please say that again'],
        ['お持ちですか · ご記入ください', 'Do you have…? · Please fill in'],
        ['〜を2通お願いします', 'Two copies of a document, please (通 counts documents)'],
        ['〜ですね。承知しました', 'Repeat back a time or detail, then accept politely']
      ]
    },
    {
      h: 'Bank and phone',
      rows: [
        ['口座開設 · フリガナ', 'Opening an account · your name in katakana; keep it identical everywhere'],
        ['ATM', 'お引き出し withdraw · お預け入れ deposit · お振込み transfer · 残高照会 balance'],
        ['万 man', '10,000: ¥30,000 = 3 → 万 → 円'],
        ['手数料 · 口座振替', 'Fees: use the free window · automatic debit for rent and bills'],
        ['格安SIM · 大手', 'Budget SIM (online) · major carrier (shops); compare monthly × 24'],
        ['分割 · MNP', 'Phone installments need a credit check · MNP keeps your number']
      ]
    },
    {
      h: 'Home: garbage and renting',
      rows: [
        ['分別', 'Sorting: 燃える · 燃えない · 資源 · プラ · 粗大ごみ (book + sticker)'],
        ['出し方', 'On the day, by the set time (often 8 a.m.), at your collection point'],
        ['初期費用', '敷金 deposit · 礼金 key money · 仲介手数料 · 前家賃 · 保証会社 · 火災保険: often 4–6 months of rent'],
        ['Listing words', '1K / 1LDK · 帖 (≥ 1.62m²) · 駅徒歩 (80m a minute) · 築年 (check pre-1981)'],
        ['更新料 · 定期借家', 'Renewal fee, often every 2 years · fixed-term lease with no right to renew'],
        ['退去 · 原状回復', 'Moving out: notice per contract; normal wear is the landlord’s, damage is yours']
      ]
    },
    {
      h: 'Work and problems',
      rows: [
        ['給与明細', '総支給額 gross − 控除 deductions = 差引支給額 take-home'],
        ['控除', '健康保険 · 厚生年金 · 雇用保険 · 所得税 · 住民税'],
        ['住民税', 'Based on last year’s income; for newcomers it usually starts in June of year two'],
        ['年末調整', 'December income tax settlement through your employer'],
        ['Reporting a problem', 'Room and name → what → where → since when → how bad → photo → repeat the visit time'],
        ['Help', 'Consumer hotline 188 · your city’s foreign resident desk · the official immigration site']
      ]
    }
  ],
  project: {
    title: 'My First-Month Survival Kit',
    intro: 'Build a one-page plan, in English and Japanese, for your own first month in a Japanese city (or for a friend who is coming). It turns every lesson of this track into a checklist you can actually use.',
    steps: [
      '<b>Timeline.</b> Write your first 30 days: arrival, temporary address, city hall (with the 14-day deadline), bank, phone, flat search, move.',
      '<b>Documents.</b> For each step list what to bring (residence card, passport, phone number, seal or signature).',
      '<b>Phrases.</b> Write the one Japanese sentence you will say at each counter (city hall, bank, phone shop, estate agent), with reading and English.',
      '<b>Money.</b> Make a budget: move-in costs for a flat you found (each line in yen), a phone plan’s 2-year total, and expected take-home pay.',
      '<b>Home rules.</b> Find your city’s real garbage guide and copy the calendar for your district; add the 粗大ごみ booking steps.',
      '<b>Problem script.</b> Write a phone script for one home problem (leak, no hot water, lost key) in the order who → what → where → since when.'
    ],
    starter: [
      '# My first month · city: ________',
      '',
      '## Timeline',
      'Day 1  airport · residence card',
      'Day __ city hall · 転入届 (deadline: day __)',
      'Day __ bank · Day __ phone',
      '',
      '## Phrases',
      'City hall: 転入届を出したいんですが。',
      'Bank: ',
      'Phone shop: ',
      '',
      '## Budget (yen)',
      '敷金 __ · 礼金 __ · 仲介 __ · 前家賃 __',
      '保証会社 __ · 火災保険 __ · 鍵 __ · total __',
      '',
      '## Garbage days (my district)',
      '月 __ 火 __ 水 __ 木 __ 金 __ 土 __',
      '',
      '## Problem script',
      '〜号室の〜です。…'
    ].join('\n'),
    done: [
      'The timeline has every step in a working order and shows the 14-day city hall deadline',
      'Each counter has a Japanese sentence with reading and English',
      'The move-in budget adds up line by line and states how many months of rent it is',
      'The garbage calendar comes from your real city’s official guide, not this course',
      'The problem script follows who → what → where → since when → repeat back'
    ],
    stretch: [
      'Role-play the city hall and leak calls with a friend and swap roles',
      'Add your residence card renewal window and resident tax start month to your calendar',
      'Translate the kit for a family member who will join you later'
    ]
  }
};
