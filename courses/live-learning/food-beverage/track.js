/* Food & Beverage track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Figures are fictional examples or common rules of thumb, as in the lessons. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Food cost %', '原価率 · food and drinks used ÷ food and drink sales'],
        ['Labour cost %', '人件費率 · all staff costs ÷ sales'],
        ['Prime cost', 'FLコスト · food + labour; often aimed at about 60% of sales'],
        ['Average check', '客単価 · sales ÷ covers'],
        ['Table turns', '回転数 · covers ÷ seats'],
        ['Company-owned / franchise', '直営 / フランチャイズ (FC) · who owns and runs the store'],
        ['Central kitchen', 'セントラルキッチン · a chain’s own kitchen that preps for many stores'],
        ['Food loss', '食品ロス · food that could have been eaten but was thrown away'],
        ['Public health centre', '保健所 · licenses, inspects and investigates food businesses']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Prime cost %', '(food + labour) ÷ sales · about 60% or less'],
        ['FLR %', '(food + labour + rent) ÷ sales · about 70% or less'],
        ['RevPASH', 'sales ÷ (seats × open hours) · compare periods and hours'],
        ['Food cost gap', 'actual − theoretical food cost · 1–2 points or less'],
        ['Ticket time', 'order sent → dish ready · watch the slow orders, not just the average'],
        ['Forecast error (MAPE)', 'average |actual − forecast| ÷ actual · lower is better; watch the trend']
      ]
    },
    {
      h: 'Menu engineering',
      rows: [
        ['Contribution margin', 'price − food cost per plate (yen)'],
        ['Popular', 'mix % ≥ 70% × (1 ÷ number of dishes)'],
        ['Star · Plowhorse', 'popular + high CM: keep · popular + low CM: re-cost'],
        ['Puzzle · Dog', 'high CM, few sales: promote · low CM, few sales: replace']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['POS', 'orders, tables, items, taxes, payments · the hub of store data'],
        ['Self-order (QR / tablet)', 'guests order themselves · item, time and table data'],
        ['KDS', 'kitchen screens by station · ticket times'],
        ['Inventory & ordering', 'stock counts, recipes, par levels · purchase orders'],
        ['HQ data platform + BI', 'all stores’ sales, costs and times · dashboards by store']
      ]
    },
    {
      h: 'Rules & risks (Japan)',
      rows: [
        ['HACCP', 'Food Sanitation Act: HACCP-based hygiene control, fully in force since June 2021'],
        ['Allergens', '8 required items on packaged food: shrimp, crab, walnut, wheat, buckwheat, egg, milk, peanut'],
        ['Consumption tax', 'takeout and delivery food 8%, eat-in 10%, alcohol always 10%'],
        ['Price display', 'prices shown to guests include tax (総額表示)'],
        ['Invoice system', 'since October 2023: registration number and tax by rate on receipts']
      ]
    }
  ],
  project: {
    title: 'A turnaround plan for one restaurant',
    intro: 'Sakura Grill (fictional) is a 50-seat restaurant that barely breaks even. You will read its numbers, find where the money goes, and write a one-page plan with three actions and the KPIs that prove them.',
    steps: [
      '<b>Read the P&L.</b> Work out food %, labour %, prime cost %, FLR % and profit % from the starter numbers.',
      '<b>Check sales.</b> Covers, turns and average check for lunch and dinner. Which lever is weak?',
      '<b>Run menu engineering.</b> CM, mix %, average CM and threshold for the 6 dishes; name each group.',
      '<b>Find the food cost gap.</b> Compute used food, actual % and theoretical %, and the gap in yen.',
      '<b>Choose three actions.</b> One for food cost, one for sales, one for labour or systems. For each, give the KPI, the target and the date.',
      '<b>Add one risk.</b> A food safety or allergen point the plan must not break (for example a new dish needs its allergen chart and CCP).'
    ],
    starter: [
      '# Sakura Grill · one month (fictional)',
      'Sales ¥6,000,000 (food ¥4,800,000 · drinks ¥1,200,000)',
      'Food & drink cost used ¥2,040,000 · labour ¥1,920,000 · rent ¥720,000 · other ¥1,200,000',
      '50 seats · 25 days · lunch 1.2 turns × ¥1,000 · dinner 0.9 turns × ¥4,000',
      '',
      '# Dishes: price · food cost · plates',
      'Hamburg steak ¥1,280 · ¥420 · 900',
      'Chicken nanban ¥1,180 · ¥360 · 700',
      'Beef stew ¥1,680 · ¥640 · 220',
      'Seafood doria ¥1,380 · ¥520 · 160',
      'Caesar salad ¥880 · ¥260 · 300',
      'Soup of the day ¥480 · ¥160 · 120',
      '',
      '# Food stock: opening ¥300,000 · purchases ¥1,620,000 · closing ¥280,000 · theoretical food ¥1,480,000',
      '',
      '# My plan',
      '- Numbers:',
      '- Action 1 (food cost): KPI · target · date',
      '- Action 2 (sales):',
      '- Action 3 (labour or systems):',
      '- Risk I must not break:'
    ].join('\n'),
    done: [
      'Prime cost % and FLR % are computed and compared with about 60% and 70%.',
      'Each dish has a CM and a group (Star, Plowhorse, Puzzle or Dog).',
      'The food cost gap is shown in points and in yen.',
      'Three actions each have one KPI, a target number and a date.',
      'One food safety or allergen risk is named with its control.'
    ],
    stretch: [
      'Model the profit after your three actions, and show which one adds the most yen.',
      'Design a 6-week pilot for your systems action, with a control period or control store.',
      'Write the plan again for a franchise owner who pays a 5% royalty and 2% ad fund on sales.'
    ]
  }
};
