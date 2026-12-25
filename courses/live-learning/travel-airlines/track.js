/* Travel & Airlines track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Load factor', '搭乗率 · share of seat-km sold (RPK ÷ ASK)'],
        ['Yield', 'イールド · passenger revenue per passenger-km'],
        ['Booking class (RBD)', '予約クラス · letter with a price, rules and a seat limit'],
        ['Fare basis', '運賃種別 · the fare’s code and rules'],
        ['Carrier surcharge', '燃油サーチャージ等 · airline charge, often fuel-linked'],
        ['Ticketing', '発券 · paying and issuing the e-ticket'],
        ['Cancellation', '欠航 · a flight that does not operate'],
        ['Planned cancellation', '計画欠航 · cancelling in advance before severe weather'],
        ['On-time performance', '定時運航率 · arrivals within 15 minutes ÷ flights operated'],
        ['Denied boarding', '搭乗拒否 · refusing a confirmed passenger on a full flight']
      ]
    },
    {
      h: 'KPIs',
      rows: [
        ['ASK / RPK', 'Seats × km / paying passengers × km · output and sales'],
        ['Load factor', 'RPK ÷ ASK · high, but always read with yield'],
        ['RASK − CASK', 'Revenue minus cost per ASK · must stay positive'],
        ['Break-even load factor', 'CASK ÷ yield · well below the actual load factor'],
        ['CASK ex-fuel', 'Cost without fuel ÷ ASK · flat or falling'],
        ['OTP + completion factor', 'On time ÷ operated, operated ÷ scheduled · both high together'],
        ['Mishandled bags', 'Per 1,000 passengers · low and falling'],
        ['Ancillary per passenger', 'Bags, seats, upgrades ÷ passengers · rising without complaints']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['PSS', 'Reservations, inventory, departure control · PNRs, tickets, seats'],
        ['GDS', 'Network to agencies · filed fares and availability'],
        ['NDC API', 'Airline offers and orders to agencies · bundles, rich content'],
        ['Revenue management', 'Forecasts and booking limits · booking history'],
        ['DCS', 'Check-in, boarding, load control · passengers and bags'],
        ['Operations control', 'Rotations, crew, recovery · schedules and delays'],
        ['Revenue accounting', 'Earns flown coupons, settles with partners'],
        ['Loyalty', 'Miles and tiers · member activity']
      ]
    },
    {
      h: 'Records of a booking',
      rows: [
        ['PNR', 'Who travels, which flights, contact (record locator: 6 characters)'],
        ['E-ticket', '13 digits; one coupon per flight; proof of payment'],
        ['EMD', 'Extras such as seats and bags'],
        ['Coupon status', 'Open for use → checked in → boarded → flown'],
        ['Order (ONE Order)', 'One record for everything bought and paid']
      ]
    },
    {
      h: 'Rules of thumb',
      rows: [
        ['Ticket price', 'Not airline revenue: taxes, distribution and payments come first'],
        ['Overbooking', 'Model it, ask volunteers first, follow each market’s rules'],
        ['Disruption', 'Decide early, tell passengers first, protect crew limits'],
        ['Japan', 'Rail wins under about 4 hours; plan for New Year, Golden Week, Obon'],
        ['AI', 'Test against a control group; no sensitive data; watch for drift']
      ]
    }
  ],
  project: {
    title: 'Route Health Check and Disruption Playbook',
    intro: 'You are an analyst at Sora Link Air (fictional), a small Japanese airline. Build a one-page route health check from the data below and a short playbook for a typhoon day, so the leadership team can decide on the route and be ready for the next storm.',
    steps: [
      '<b>Unit economics.</b> For each of the three routes in the starter data, compute ASK, RPK, load factor, yield, RASK, CASK and the break-even load factor.',
      '<b>Rank the routes.</b> Sort them by RASK − CASK and mark which ones lose money. Write one sentence per route on why.',
      '<b>Fare test.</b> For the weakest route, show what happens to the break-even load factor if fares fall 10%, and if they rise 5% with load factor 4 points lower.',
      '<b>Channel mix.</b> Using the ticket split from the course, estimate the net revenue per ticket for direct and agency sales on the best route.',
      '<b>KPI pairs.</b> Add OTP with completion factor and load factor with yield to the page, and explain in two lines why you show them in pairs.',
      '<b>Typhoon playbook.</b> Write a one-page playbook: when to decide on a planned cancellation, how to re-accommodate passengers (free seats, extra flights, refunds), what to tell passengers first, and what to review afterwards.'
    ],
    starter: 'Route data (one week, fictional):\n' +
      'HND–CTS · 180 seats · 820 km · 70 flights · 10,500 passengers · passenger revenue ¥146,000,000 · CASK ¥14.5\n' +
      'HND–KOJ · 165 seats · 600 km · 42 flights · 5,200 passengers · passenger revenue ¥58,000,000 · CASK ¥17.0\n' +
      'ITM–OKA · 180 seats · 1,060 km · 28 flights · 4,300 passengers · passenger revenue ¥78,000,000 · CASK ¥12.8\n' +
      'Hand in: one page (spreadsheet or document) with the route table and charts, plus a one-page playbook.',
    done: [
      'Every route has ASK, RPK, load factor, yield, RASK, CASK and break-even load factor, and the numbers agree with each other.',
      'The routes are ranked by RASK − CASK with a one-line reason each.',
      'The fare test shows the new break-even load factors.',
      'KPIs are shown in pairs with a short explanation.',
      'The playbook names a decision time, a re-accommodation order and a first message to passengers.'
    ],
    stretch: [
      'Add an overbooking limit for HND–CTS using a 94% show-up rate and your own denied-boarding cost.',
      'Add the Shinkansen to the analysis: which route is most at risk from rail and why?',
      'Write the same page in Japanese for a Japanese leadership team.'
    ]
  }
};
