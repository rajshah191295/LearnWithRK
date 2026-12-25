/* Transportation & Railways track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples; Japan facts are general, as of 2026. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Fare revenue', '運輸収入 unyu shūnyū · money from tickets and passes'],
        ['Commuter pass', '定期券 teikiken · discounted pass for a fixed route and period'],
        ['Rolling stock', '車両 sharyō · trains and cars'],
        ['Timetable / train diagram', 'ダイヤ daiya · time–distance plan of every train'],
        ['Congestion rate', '混雑率 konzatsuritsu · riders ÷ capacity × 100%'],
        ['Transport density', '輸送密度 yusō mitsudo · riders per km of line per day'],
        ['Upper–lower separation', '上下分離 jōge bunri · public body owns the track, operator runs trains'],
        ['Short-turn service', '折り返し運転 orikaeshi unten · trains turned before a blocked section'],
        ['Alternative transport', '振替輸送 furikae yusō · other railways accept your ticket in a disruption'],
        ['Delay certificate', '遅延証明書 chien shōmeisho · proof of a delay for school or work']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['Congestion rate', 'Peak riders ÷ capacity × 100% · lower is better; 150%+ is very crowded'],
        ['On-time rate', 'Trains under a set lateness ÷ all trains · as high as possible; state the definition'],
        ['Passenger-km', 'Σ riders × distance · the standard measure of output'],
        ['Transport density', 'Passenger-km per day ÷ route km · compares lines; very low values start reviews'],
        ['Operating ratio', 'Operating cost ÷ operating revenue · under 100% means the line covers its costs'],
        ['Mean distance between failures', 'Train-km ÷ failures in service · higher is better; track by fleet and part']
      ]
    },
    {
      h: 'Formulas',
      rows: [
        ['Capacity per hour', 'Trains per hour × cars × design capacity per car'],
        ['Trains per hour', '60 ÷ headway in minutes (or 3600 ÷ headway in seconds)'],
        ['Trains in service', 'Cycle time ÷ headway, then add about 10% spares'],
        ['Knock-on delay', 'max(0, delay − (headway − minimum gap))'],
        ['Risk score', 'Likelihood (1–5) × impact (1–5)'],
        ['Payback', 'Set-up cost ÷ yearly net benefit']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Timetable planning', 'Builds and checks the train diagram · trips, run times, stops'],
        ['Traffic control (運行管理)', 'Live train positions, routes and signals · delays, incidents'],
        ['Crew and fleet scheduling', 'Train workings and crew rosters · duties, hours, depots'],
        ['Fare collection (IC, gates)', 'Taps, fares, card balances · trip records'],
        ['Clearing system', 'Splits through-trip fares between operators · settlements'],
        ['Maintenance management', 'Inspections and work orders · asset history, sensor alerts'],
        ['Data warehouse', 'OD matrix, ridership, KPIs · aggregated, anonymised data']
      ]
    },
    {
      h: 'Japan market',
      rows: [
        ['Private railway groups', 'Fares plus real estate, retail and leisure along their own lines'],
        ['JR companies', 'Formed when Japanese National Railways was split up in 1987'],
        ['Fares', 'MLIT approves an upper limit; fares below it are set by notification'],
        ['Safety', 'Transport safety management (since 2006) and the JTSB for accident investigation'],
        ['IC cards', 'Stored-value cards that work across regions; bank-card tap is spreading next to them'],
        ['Local lines', 'Falling rural populations; options include separation, BRT and buses']
      ]
    }
  ],
  project: {
    title: 'Plan a Better Morning Peak for a Commuter Line',
    intro: 'You are a planner at a fictional private railway. Using the data below, you will measure the morning peak, size the fleet, design a delay-recovery rule and propose a fare offer, then present it as a one-page plan to the board.',
    steps: [
      '<b>Measure the peak.</b> From the hourly riders, find the peak hour and compute the congestion rate with the current service (trains per hour × cars × 140 per car).',
      '<b>Set the service.</b> Choose a peak headway that brings congestion under 140%. Compute trains per hour and capacity.',
      '<b>Size the fleet.</b> From the cycle time, compute trains in service and the fleet with 10% spares. Compare with the 20 trains you own.',
      '<b>Plan for delays.</b> With your headway and a 2-minute minimum gap, compute the knock-on delays for a 7-minute delay and write a short control rule (when to hold, when to short-turn).',
      '<b>Spread the peak.</b> Design one off-peak offer and estimate the congestion if 10% of peak riders move.',
      '<b>Pick KPIs.</b> Choose four KPIs for the board, with their formulas and targets.',
      '<b>Write it up.</b> One page: the problem in numbers, your plan, cost (trains, crews), risks, and the KPIs.'
    ],
    starter: [
      '# Data (fictional): Aoba Railway, inbound, busiest section',
      'Riders per hour: 06:00 18,000 | 07:00 38,000 | 08:00 46,200 | 09:00 22,000',
      'Current peak service: 20 trains an hour, 10 cars, 140 per car',
      'Cycle time: 54 min (out 22, back 22, turnarounds 5 + 5)',
      'Fleet owned: 20 trains',
      '',
      '# Your answers',
      'Peak hour and congestion rate:',
      'New headway, trains per hour, capacity, congestion:',
      'Trains in service, fleet with spares, gap to fleet owned:',
      'Knock-on delays and control rule:',
      'Off-peak offer and new congestion:',
      'KPIs (formula · target):'
    ].join('\n'),
    done: [
      'The peak congestion rate is computed correctly (46,200 ÷ 28,000 = 165%).',
      'The new headway brings congestion under 140%, with the calculation shown.',
      'Trains in service and fleet size follow cycle time ÷ headway plus 10% spares.',
      'The delay rule uses the slack formula and says when to hold and when to short-turn.',
      'Four KPIs each have a formula and a target.'
    ],
    stretch: [
      'Draw the peak hour as a train diagram for three stations and mark where a delay would spread.',
      'Add a crew estimate: train-hours a day ÷ driving hours per shift × a factor for days off.',
      'Compare buying trains with shortening turnarounds as two ways to reach the same headway.'
    ]
  }
};
