/* Industrial IoT & Smart Factory track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Smart factory', 'スマートファクトリー · a plant that uses live data to run, fix and improve itself'],
        ['Shop floor', '現場 genba · where the work really happens'],
        ['Utilization / operating rate', '稼働率 kadō-ritsu · share of time a machine is running'],
        ['Minor stop', 'チョコ停 choko-tei · a short stop, often unrecorded'],
        ['Breakdown', 'ドカ停 doka-tei · a long, unplanned stop'],
        ['Changeover', '段取り替え dandori-gae · switching a machine to another product'],
        ['Making visible', '見える化 mieruka · showing problems so people can act'],
        ['Improvement', '改善 kaizen · small, continuous improvements by the people doing the work'],
        ['Skill transfer', '技能伝承 ginō denshō · passing veterans’ know-how on'],
        ['Preventive maintenance', '予防保全 yobō hozen · maintenance on a schedule'],
        ['Predictive maintenance', '予知保全 yochi hozen · maintenance timed by measured condition']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['OEE', 'availability × performance × quality = good count × ideal cycle ÷ planned time · rising, measured from signals'],
        ['Availability', 'run time ÷ planned time · few long stops'],
        ['Performance', 'ideal cycle × count ÷ run time · never above 100%; minor stops show here'],
        ['Quality (first pass yield)', 'good ÷ count · high and stable'],
        ['MTBF', 'run time ÷ number of failures · rising'],
        ['MTTR', 'total repair time ÷ number of failures · falling'],
        ['Alert precision / recall', 'real alerts ÷ all alerts / caught problems ÷ all problems · both high, agreed with maintenance'],
        ['Escape rate', 'defects shipped ÷ defects made · as near zero as the cost allows']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Sensors and actuators (level 0)', 'measure and move · temperature, pressure, vibration, motor state'],
        ['PLC (level 1)', 'controls a machine in a scan cycle · inputs, outputs, counters, alarms'],
        ['SCADA / HMI (level 2)', 'operator screens, alarms, set points · live values, alarm log'],
        ['MES (level 3)', 'work orders, counts, quality, traceability · per order and per shift'],
        ['ERP (level 4)', 'orders, stock, cost · per day and week'],
        ['Historian', 'time-series store for tags · tag, time, value, quality, compressed'],
        ['Edge gateway', 'collects, filters, buffers near the machines · summaries, events'],
        ['CMMS', 'maintenance work orders and spare parts · asset history'],
        ['Data lake / cloud analytics', 'years of data from many plants · model training, plant comparison']
      ]
    },
    {
      h: 'Protocols & standards',
      rows: [
        ['Modbus', 'polled registers; simple and common; classic Modbus has no security'],
        ['OPC UA (IEC 62541)', 'information model with units, quality and timestamps; built-in security'],
        ['MQTT', 'publish–subscribe through a broker; light; agree the payload (for example Sparkplug B)'],
        ['ISA-95 (IEC 62264)', 'levels and interfaces between control, operations and business systems'],
        ['IEC 62443', 'security for industrial automation: zones, conduits, security levels'],
        ['Functional safety', 'machine safety uses certified safety relays or safety PLCs, not ordinary logic']
      ]
    },
    {
      h: 'Numbers to remember (from the lessons)',
      rows: [
        ['Payback', 'one-off cost ÷ net monthly gain · ¥9.6M ÷ ¥0.8M = 12 months'],
        ['Raw data volume', 'tags × reads a second · 1,200 × 10 = 12,000 values a second'],
        ['Bottleneck output', 'shift seconds ÷ slowest cycle · 28,800 ÷ 60 = 480 parts'],
        ['Cost of a threshold', 'escapes × escape cost + false rejects × recheck cost'],
        ['Weeks to a limit', '(limit − now) ÷ weekly rise · (7.1 − 4.1) ÷ 0.5 = 6 weeks']
      ]
    },
    {
      h: 'Japan market notes',
      rows: [
        ['Buying', 'often through an SIer or the machine builder'],
        ['Decisions', 'nemawashi with each stakeholder, then a ringi collects approval stamps'],
        ['PoC', 'expected before a big budget; agree the scale rule up front'],
        ['Why invest', 'labour shortage, skill transfer, quality and traceability'],
        ['On the genba', 'simple Japanese screens at the line, for operators as well as managers']
      ]
    }
  ],
  project: {
    title: 'Machine Signals to an Honest OEE Report',
    intro: 'You get one shift of machine events from a fictional press and turn them into an OEE report with the losses explained. It is the core of most smart factory pilots: signals in, an honest number and the biggest loss out.',
    steps: [
      '<b>Read the data.</b> Use the starter event log: one line per state change (time, state) plus part and reject counts. Planned time is 08:00–16:00 minus a 30-minute break.',
      '<b>Set the state rules.</b> Write them down: a stop of 5 minutes or more is downtime; a shorter stop is a minor stop.',
      '<b>Compute the factors.</b> Work out run time, availability, performance (ideal cycle 0.5 min) and quality, then OEE. Check it a second way: good count × ideal cycle ÷ planned time.',
      '<b>Find the losses.</b> List the minutes lost to downtime, to minor stops (performance loss) and to rejects. Sort them, biggest first.',
      '<b>Add a guardrail.</b> Write one rule that would flag bad data, for example any factor above 100% or a count that jumps by more than 2 parts a minute.',
      '<b>Recommend one action.</b> In three lines: the biggest loss, one countermeasure, and how you will measure whether it worked next week.'
    ],
    starter: 'Event log (planned 450 min: 08:00–16:00 minus a 30-minute break at 12:00)\ntime   state\n08:00  RUN\n09:40  STOP   (die jam)\n10:05  RUN\n12:00  BREAK  (planned)\n12:30  RUN\n14:10  STOP   (material wait)\n14:25  RUN\n16:00  END\nMinor stops (under 5 min) during run: 60 stops of 30 s\nPartCount: 690   RejectCount: 21   Ideal cycle: 0.5 min\n\nHand in: state rules, the four numbers with working, a loss table, one guardrail, one action.',
    done: [
      'Run time is 410 minutes (450 planned − 25 − 15 of downtime) and availability is 91.1%',
      'Performance is 84.1% (0.5 × 690 ÷ 410) and quality is 97.0% (669 ÷ 690)',
      'OEE is 74.3%, and the second check (669 × 0.5 ÷ 450) gives the same',
      'The loss table ranks performance loss first (65 min: 30 min from the 60 minor stops, 35 min from slow cycles), then downtime (40 min), then rejects (10.5 min)',
      'One guardrail and one measurable action are written down'
    ],
    stretch: [
      'Draw the shift as a timeline (one pixel per minute) with downtime in red and minor stops as ticks.',
      'Assume one OEE point is worth ¥1.5M a year: what is halving the minor stops worth?',
      'Write the MQTT topic names and payload you would use to send these signals to a broker.'
    ]
  }
};
