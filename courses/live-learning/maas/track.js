/* Mobility & MaaS track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies, towns and figures are fictional examples; prices are example prices.
 * Japan rules are described by structure, as of 2026. General education, not legal advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Mobility as a Service (MaaS)', 'MaaS (マース) · plan, book and pay for every mode in one service'],
        ['Ride-hailing', '配車アプリ haisha apuri · an app matches riders with drivers or taxis'],
        ['Car sharing', 'カーシェアリング · short-term rental of parked cars by the minute or hour'],
        ['Micromobility', 'マイクロモビリティ · shared bikes and e-scooters for short trips'],
        ['On-demand bus (DRT)', 'デマンド交通 demando kōtsū · vans that run to bookings, not a timetable'],
        ['Unlicensed taxi', '白タク shiro-taku · paid rides in a private car without permission; illegal in Japan'],
        ['Japan-style ride-share', '日本版ライドシェア · private drivers run by taxi companies (2024)'],
        ['Public ride-share', '公共ライドシェア · paid rides with private cars run by towns or non-profits'],
        ['Small e-scooter class', '特定小型原動機付自転車 · 16+, no licence, up to 20 km/h (2023)'],
        ['Licence return', '免許返納 menkyo hennō · older drivers giving up their licence'],
        ['IC card', '交通系ICカード · prepaid card for trains and buses']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['Take rate', 'Net revenue ÷ gross bookings · platforms often keep about 15–30%; it is revenue, not profit'],
        ['Contribution per trip', 'Net revenue − per-trip costs (fees, insurance, incentives, support) · must be positive outside launch periods'],
        ['Utilisation (car sharing)', 'Booked vehicle-hours ÷ available vehicle-hours · above break-even utilisation'],
        ['Break-even utilisation', 'Daily cost per vehicle ÷ (24 h × price per hour) · the lower, the safer the business'],
        ['Pickup ETA', 'Time from match to pickup · short and honest; long or wrong ETAs drive cancellations'],
        ['Rides per vehicle-hour (DRT)', 'Riders ÷ vehicle-hours in service · about 3 or more is a common pilot target'],
        ['Subsidy per rider', '(Cost − fare revenue) ÷ riders · compare options on the same cost basis'],
        ['Parking compliance', 'Rides ended at an allowed spot ÷ all rides · as close to 100% as possible'],
        ['Complaints per 1,000 rides', 'Complaints × 1,000 ÷ rides · falling over time, normalised for growth']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Dispatch / matching', 'Assigns vehicles to requests by ETA, often in short batches · requests, positions, ETAs'],
        ['Routing engine', 'Drive and walk times on the road network · map data, live traffic, GPS traces'],
        ['Journey planner', 'Multimodal routes, times and prices · GTFS timetables, GTFS-Realtime, GBFS'],
        ['Booking and ticketing', 'Holds and tickets across operators, all legs or none · operator APIs, QR tickets'],
        ['Payment and settlement', 'One charge to the rider, payouts to operators minus fees · transactions, refunds, reports'],
        ['Fleet management', 'Vehicle state, battery, cleaning, damage, rebalancing · telematics, work orders'],
        ['Account and consent', 'Identity, licence checks, purpose and retention of personal data · profiles, consents'],
        ['Data warehouse', 'Trip records → KPIs, forecasts and network planning · trips, bookings, costs']
      ]
    },
    {
      h: 'Business models at a glance',
      rows: [
        ['Taxi', 'Owns fleet, employs licensed drivers · keeps the whole fare, carries all costs'],
        ['Ride-hailing', 'Asset-light marketplace · keeps a commission; in Japan mostly dispatches taxis'],
        ['Car sharing', 'Owns cars, rider drives · earns per minute or hour; lives on utilisation'],
        ['Micromobility', 'Owns bikes and scooters · unlock fee + per minute; rebalancing and parking are the big costs'],
        ['On-demand bus', 'Operator or town · low fares plus a town contract or subsidy']
      ]
    },
    {
      h: 'MaaS levels and Japan milestones',
      rows: [
        ['Levels 0–4', 'None · information · booking and payment · service bundles · societal goals'],
        ['2019', 'National support for regional MaaS pilots begins'],
        ['April 2023', 'Level 4 driverless services possible with a permit'],
        ['July 2023', 'Small e-scooter class: 16+, no licence, up to 20 km/h'],
        ['April 2024', 'Japan-style ride-share through taxi companies'],
        ['Always', 'Write “as of” on rules and check the current text before a launch']
      ]
    }
  ],
  project: {
    title: 'A mobility plan for a mid-size town',
    intro: 'Kitahama (fictional), a town of 60,000, asks you which mobility services to support next year: a car-sharing station network, a ride-hailing partnership, or on-demand vans for the hills. Using the starter figures, build a short business case for each option and recommend a phased plan.',
    steps: [
      '<b>Car sharing.</b> Compute utilisation, revenue per car-day, margin per car-day and break-even utilisation for the 12-car network.',
      '<b>Ride-hailing.</b> Compute the platform’s net revenue and contribution per trip, then redo it with launch promotions of ¥150 per trip.',
      '<b>On-demand vans.</b> Compute the town subsidy, subsidy per rider and rides per van-hour, and compare them with the current bus.',
      '<b>Rules and risks.</b> For each option, write the permission it needs (as of 2026) and its two biggest risks, including data protection.',
      '<b>Systems.</b> Sketch which systems each option needs (dispatch, planner, booking, payment and settlement, fleet, data) and which a partner would provide.',
      '<b>Recommend.</b> Propose a phased plan (what in year 1, what to pilot, which KPIs decide the next step) on one page, in English or Japanese.'
    ],
    starter: [
      '# Kitahama town (fictional) · example prices',
      'Car sharing: 12 cars · ¥14 a minute (¥840 an hour) · 90 booked hours a day · cost ¥5,400 per car-day',
      'Ride-hailing partner: average fare ¥2,000 · take rate 20% · per-trip costs ¥330 (fees, insurance, support)',
      'On-demand vans: 2 vans · 9 h a day · 300 days · ¥16M a year · 20,000 riders · ¥300 average fare',
      'Current hill bus: ¥18M a year · 15,000 riders · ¥150 average fare',
      'Residents: 31% aged 65+ · 2 taxi firms · 1 rail station · bike share planned by a private firm'
    ].join('\n'),
    done: [
      'Car-sharing KPIs computed with formulas (check: utilisation 31.25%, revenue ¥6,300 and margin ¥900 per car-day, break-even 26.8%)',
      'Ride-hailing contribution computed (check: net revenue ¥400, contribution ¥70, −¥80 with ¥150 promotions)',
      'Van case computed and compared (check: subsidy ¥10M, ¥500 per rider, 3.7 rides per van-hour; bus ¥1,050 per rider)',
      'Permission and two risks named for each option, with “as of 2026”',
      'A systems sketch and a phased one-page plan with pilot KPIs and a decision date'
    ],
    stretch: [
      'Add 4 cars to the car-sharing network with the same 90 booked hours: what happens to utilisation and margin?',
      'Design a level 3 MaaS bundle for residents aged 65+ that mixes van rides and taxi credit, and price it.',
      'Write the first incident update you would send the town if shared bikes blocked the station exit.'
    ]
  }
};
(function () {
  /* checks for the project numbers above: throw if they drift */
  var util = 90 / (12 * 24), rev = 90 * 840 / 12, be = 5400 / (24 * 840);
  var take = 2000 * 0.2, contr = take - 330, subsidy = 16e6 - 20000 * 300, perRider = subsidy / 20000;
  var rvh = 20000 / (2 * 9 * 300), bus = (18e6 - 15000 * 150) / 15000;
  if (util !== 0.3125 || rev !== 6300 || rev - 5400 !== 900 || Math.round(be * 1000) !== 268 || take !== 400 || contr !== 70 || contr - 150 !== -80 ||
      subsidy !== 10e6 || perRider !== 500 || Math.round(rvh * 10) !== 37 || bus !== 1050) throw new Error('maas track: project data drifted');
})();
