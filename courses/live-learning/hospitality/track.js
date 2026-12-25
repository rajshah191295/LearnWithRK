/* Hospitality & Hotels track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Room-night', 'ルームナイト (延べ客室数) · one room sold for one night, the unit hotels count'],
        ['Occupancy', '稼働率 (かどうりつ) · rooms sold ÷ rooms available'],
        ['Average daily rate (ADR)', '客室単価 · rooms revenue ÷ rooms sold'],
        ['Property management system (PMS)', '宿泊管理システム · rooms, reservations, guest bills, room status'],
        ['Online travel agency (OTA)', 'オンライン旅行会社 · sells rooms for a commission'],
        ['Guest register', '宿泊者名簿 · the record of guests the law requires'],
        ['Ryokan plan, one night two meals', '1泊2食 · price per person with dinner and breakfast'],
        ['Walk (a guest)', '他館への送客 · move a booked guest to another hotel, paid by the first']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['Occupancy', 'Rooms sold ÷ rooms available · read it together with ADR'],
        ['ADR', 'Rooms revenue ÷ rooms sold · net of tax and meals'],
        ['RevPAR', 'Rooms revenue ÷ rooms available = occupancy × ADR · the main revenue KPI'],
        ['GOPPAR', 'Gross operating profit ÷ rooms available · what the hotel earns per room'],
        ['RevPAR index', 'Our RevPAR ÷ competitive set’s × 100 · above 100 = more than a fair share'],
        ['Distribution cost', 'Commissions and fees ÷ rooms revenue · lower with more direct bookings']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['PMS', 'Source of truth · reservations, rooms, folios, room status, guest register'],
        ['Channel manager', 'Pushes ARI (availability, rates, inventory) to OTAs, GDS and the booking engine'],
        ['Booking engine', 'Direct sales on the hotel’s own website · member rates, card tokens'],
        ['RMS', 'Forecasts demand and suggests rates and overbooking limits'],
        ['POS', 'Restaurant and bar sales, posted to the guest’s folio'],
        ['CRM', 'Guest profiles, preferences and marketing consent']
      ]
    },
    {
      h: 'Money and models',
      rows: [
        ['Departments', 'Rooms (high margin) · food & beverage (low margin) · other'],
        ['GOP', 'Department profits − undistributed costs, before rent, fees, loans and taxes'],
        ['Franchise', 'Owner runs the hotel, pays the brand a fee on rooms revenue'],
        ['Management contract', 'Operator runs it for a base fee + an incentive fee on GOP'],
        ['Lease', 'Operator pays the owner a fixed rent and keeps the risk']
      ]
    },
    {
      h: 'Japan notes',
      rows: [
        ['Hotel Business Act (旅館業法)', 'Licence through the public health centre; guest register'],
        ['Minpaku (民泊)', 'Private Lodging Business Act: homes, max 180 nights a year'],
        ['Seasons', 'Cherry blossom, Golden Week, Obon, autumn leaves, New Year'],
        ['Taxes collected for cities', 'Bath tax at hot springs (usually ¥150); accommodation tax in some cities']
      ]
    }
  ],
  project: {
    title: 'A Monthly Performance Pack for a Small Hotel',
    intro: 'You are the new analyst for the fictional Hotel Asagi Ueno (80 rooms). Build a one-page monthly pack from raw numbers, find what went wrong, and recommend three actions the general manager can take next month.',
    steps: [
      '<b>Set up the data.</b> Copy the starter numbers into a spreadsheet: rooms, nights, rooms sold and revenue by channel for this month and last month.',
      '<b>Compute the KPIs.</b> Occupancy, ADR and RevPAR for both months, and the change in each.',
      '<b>Compare with the market.</b> Work out the RevPAR index against the competitive set for both months.',
      '<b>Price each channel.</b> Net revenue per channel after commission or fees, and total distribution cost as a share of rooms revenue.',
      '<b>Estimate profit.</b> GOP = rooms revenue − ¥3,000 × rooms sold − fixed costs; then GOPPAR.',
      '<b>Explain the story.</b> In five sentences: what changed, why, and what it cost.',
      '<b>Recommend three actions.</b> Each with a number you expect to move (for example, direct share +5 points).'
    ],
    starter: [
      '# Hotel Asagi Ueno (fictional) · 80 rooms · 30-night months',
      'Fixed costs per month: ¥14,000,000 · cost per occupied room: ¥3,000',
      '',
      '## Last month',
      'OTA:    1,150 rooms · ¥16,100,000 · commission 15%',
      'Direct:   500 rooms ·  ¥7,500,000 · fees 8%',
      'Agent:    150 rooms ·  ¥1,800,000 · net rate (already net)',
      'Competitive set RevPAR: ¥10,000',
      '',
      '## This month',
      'OTA:    1,320 rooms · ¥17,160,000 · commission 15%',
      'Direct:   380 rooms ·  ¥5,700,000 · fees 8%',
      'Agent:    150 rooms ·  ¥1,800,000 · net rate (already net)',
      'Competitive set RevPAR: ¥10,500'
    ].join('\n'),
    done: [
      'Occupancy last month 75.0% and this month 77.1%; RevPAR ¥10,583 and ¥10,275.',
      'RevPAR index fell from about 106 to about 98.',
      'Distribution cost is shown per channel and as a share of rooms revenue for both months.',
      'GOP and GOPPAR are computed for both months, and the change is explained.',
      'Three actions, each with a number it should move and how you will measure it.'
    ],
    stretch: [
      'Add a 12-month view with seasons and set next year’s monthly RevPAR targets.',
      'Draw the hotel’s systems map and mark where each number in your pack comes from.',
      'Write the same pack summary in Japanese for the owner.'
    ]
  }
};
