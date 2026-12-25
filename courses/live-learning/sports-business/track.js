/* Sports & Fitness Business track: cheat sheet + mini project (rendered by renderResource in player.js).
 * All clubs, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Media rights', '放映権 (hōeiken) · money from TV and streaming, usually sold by the league'],
        ['Matchday revenue', '入場料収入 · tickets, food, hospitality on match days'],
        ['Sponsorship', 'スポンサー収入 · shirt, stadium and partner rights'],
        ['Hometown', 'ホームタウン · the area a J.League club belongs to and works with'],
        ['Membership fee', '月会費 (tsuki kaihi) · the monthly fee a gym member pays'],
        ['Churn', '退会率 · members who left ÷ members at the start'],
        ['ID matching', '名寄せ (nayose) · joining records that belong to the same person'],
        ['Negative net assets', '債務超過 (saimu chōka) · owes more than it owns; a licence red line'],
        ['Club licence', 'クラブライセンス · yearly permit from the league to play']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Wage ratio', 'wages ÷ revenue · about 60% is healthy, above about 70% is risky'],
        ['Sell-through', 'tickets sold ÷ seats available · higher is better; watch quiet matches'],
        ['Revenue per seat', 'ticket revenue ÷ seats available · combines price and fill rate'],
        ['ARPU', 'all revenue ÷ members, per month · fees plus extras'],
        ['Break-even members', 'fixed costs ÷ (ARPU − variable cost) · know it before opening a site'],
        ['Monthly churn', 'leavers ÷ members at start · lower is better; check by cohort'],
        ['LTV ÷ CAC', '(contribution × 1 ÷ churn) ÷ cost to win a member · above about 3× is healthy'],
        ['Known-fan rate', 'attendees the club can identify ÷ all attendees · grows with digital tickets']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Ticketing system', 'sells and checks tickets · seats, prices, buyers, scans'],
        ['Stadium POS', 'food and goods sales at kiosks · items, times, payment type'],
        ['Club app', 'digital tickets, orders, content · app users, visits, consents'],
        ['CRM', 'campaigns to fans · segments, emails, responses'],
        ['CDP', 'one profile per fan from all sources · matched IDs, consent'],
        ['Data warehouse + BI', 'history and dashboards · attendance, spend, KPIs'],
        ['Gym membership system', 'members, plans, payments, entry gate · joins, leavers, visits']
      ]
    },
    {
      h: 'Money flows',
      rows: [
        ['Fans → clubs', 'tickets, food, goods, fan club fees'],
        ['Fans → media → league', 'subscriptions become a rights fee for the league'],
        ['League → clubs', 'pool shared: equal part, merit part, popularity part'],
        ['Sponsors → league and clubs', 'paid for visibility, access to fans and activation'],
        ['Members → gym', 'monthly fees and extras such as personal training']
      ]
    },
    {
      h: 'Japan market',
      rows: [
        ['NPB', '12 pro baseball teams in two leagues of six; many owned by large companies'],
        ['J.League', 'pro football since 1993; J1, J2, J3; hometown clubs'],
        ['B.League', 'pro basketball since 2016; arenas as town hubs'],
        ['Venues', 'often owned by local governments; can be run by a designated manager (指定管理者)'],
        ['Decisions', 'nemawashi before meetings, ringi approval, pilot first, documents in Japanese']
      ]
    }
  ],
  project: {
    title: 'A season health check for a fictional club',
    intro: 'You advise Kawasemi FC (fictional) before next season. Using the numbers from this track, you write a short health check that the club’s board could act on.',
    steps: [
      '<b>Revenue mix.</b> List the four streams (media ¥1,200M, matchday ¥1,000M, sponsorship ¥1,400M, merchandise ¥400M) with their share of the ¥4,000M total. Mark any stream above 35%.',
      '<b>Costs and licence.</b> Compute the wage ratio (¥2,400M wages) and profit. Then test a plan that adds ¥300M of wages: does the club stay inside the licence rules (no negative net assets, no three losses in a row) with ¥660M net assets?',
      '<b>Ticketing.</b> Pick two quiet matches and one big match. Propose price bands and show the change in revenue per seat with the method from the ticketing lesson.',
      '<b>Fan data.</b> Write the three KPIs you would put on the board’s monthly dashboard (for example known-fan rate, repeat attendance, spend per fan) and the system each comes from.',
      '<b>Risks.</b> Score the club’s top five risks (likelihood × impact) and give one control and one owner for each of the top three.',
      '<b>Recommendation.</b> End with three actions, each with a number and a date.'
    ],
    starter: [
      '# Kawasemi FC: season health check',
      '## 1. Revenue mix (¥M, share)',
      '- Media: 1,200 (30%)',
      '- Matchday: ',
      '- Sponsorship: ',
      '- Merchandise: ',
      '## 2. Costs and licence',
      '- Wage ratio: ',
      '- Profit: ',
      '- Plan +¥300M wages → profit ___, net assets ___, rules pass? ',
      '## 3. Ticketing: price bands',
      '## 4. Board dashboard KPIs',
      '## 5. Top risks (L × I, control, owner)',
      '## 6. Three actions (number + date)'
    ].join('\n'),
    done: [
      'Every share in the revenue mix adds up to 100%.',
      'The wage ratio and profit match the lesson: 60% and ¥160M.',
      'The +¥300M wage plan shows a ¥140M loss and ¥520M net assets, and says which rule to watch.',
      'Each KPI names its formula and its source system.',
      'Each top risk has a score, a control and a named owner.'
    ],
    stretch: [
      'Add a second scenario where the club is relegated and media money falls by half.',
      'Write a one-page sponsor renewal note for the shirt sponsor using measured value.',
      'Translate the board summary into Japanese for the club’s Japanese-speaking directors.'
    ]
  }
};
