/* Elderly & Nursing Care track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Rules as of 2026. People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Long-term care insurance', '介護保険 kaigo hoken · social insurance for care, run by each municipality since 2000'],
        ['Insurer', '保険者 hokensha · the municipality: collects premiums, certifies needs'],
        ['Care-need certification', '要介護認定 yō-kaigo nintei · home visit + doctor’s opinion → care level'],
        ['Support 1–2 / Care 1–5', '要支援 / 要介護 · the seven care levels'],
        ['Monthly limit', '区分支給限度基準額 · home-service budget in units per level'],
        ['Care manager', 'ケアマネジャー / 介護支援専門員 · makes and manages the care plan'],
        ['Care plan', 'ケアプラン · goals plus a weekly timetable of services'],
        ['Community support center', '地域包括支援センター · plans for Support 1–2, consultations, abuse cases'],
        ['Care fees', '介護報酬 kaigo hōshū · national prices in units, revised normally every 3 years'],
        ['Add-on / reduction', '加算 kasan / 減算 gensan · extra units for conditions met / fewer for falling short'],
        ['Federation', '国保連 kokuhoren · checks and pays monthly claims'],
        ['Returned claim', '返戻 henrei · a claim sent back to fix and resend'],
        ['Intensive care home', '特別養護老人ホーム (特養) · long-term home, mainly Care 3+'],
        ['Near miss', 'ヒヤリハット · an event that could have caused harm but did not']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['Occupancy (稼働率)', 'used user-days ÷ capacity days · steady, high, few same-day cancellations'],
        ['Visits per helper per day', 'visits ÷ helper days · rising through better routes, not rushed care'],
        ['Staff turnover (離職率)', 'leavers ÷ average staff · low, especially in the first year'],
        ['Returned-claim rate', 'returned lines ÷ claim lines · low and stable; alarm on jumps'],
        ['Incident rate', 'incidents ÷ resident-days × 1,000 · falling, while near-miss reports stay high'],
        ['Paperwork minutes per shift', 'measured by time study · falling, with records complete'],
        ['Plan headroom', '(limit − planned units) ÷ limit · enough room for extra visits']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['Care records (介護記録)', 'what was done, when, by whom · vitals, meals, notes; proof for claims'],
        ['Scheduling', 'shifts and visit routes from care plans · staff skills, travel time'],
        ['Billing / claims', 'units, add-ons, copay invoices · claim file to the federation by the 10th'],
        ['Care-plan data link (ケアプランデータ連携)', 'national, since 2023 · plans and actuals between care managers and providers'],
        ['LIFE', 'national quality database · assessments in, feedback out'],
        ['Monitoring sensors (見守りセンサー)', 'sleep, sitting up, leaving bed · alerts to night staff']
      ]
    },
    {
      h: 'Numbers to remember',
      rows: [
        ['Funding', '50% premiums + 50% taxes; copay 10%, 20% or 30%'],
        ['Base unit price', '¥10 per unit; up to ¥11.40 in high-cost areas'],
        ['Care 2 monthly limit', '19,705 units (Support 1: 5,032 … Care 5: 36,217)'],
        ['Staff ratio, intensive care home', '1 care or nursing staff per 3 residents (full-time equivalent)'],
        ['Licence', 'renewed every 6 years; short of staff → fee falls to 70%'],
        ['Claim cycle', 'send by the 10th; paid about two months after the service']
      ]
    },
    {
      h: 'Japan market notes',
      rows: [
        ['2025 / 2040', 'all baby boomers 75+ by 2025; older population near its peak around 2040'],
        ['Workforce', 'about 2.72 million care workers needed in 2040 vs 2.15 million in 2022'],
        ['Premium for 65+', 'national average ¥6,225 a month (2024–26), up from ¥2,911 (2000–02)'],
        ['Since April 2024', 'abuse prevention measures and a BCP required for every provider'],
        ['Next big fee revision', '2027']
      ]
    }
  ],
  project: {
    title: 'A Care-Provider Health Check',
    intro: 'Pick a fictional care provider (a day service plus home help) and write a two-page health check: how it earns money, how its data flows, where it is at risk, and what you would change first. It joins every level of this track into one piece you could show a client.',
    steps: [
      '<b>Profile.</b> Describe the provider: services, capacity, number of users and staff, and its area’s unit price.',
      '<b>Revenue.</b> Estimate a month: units per service × volume, × unit price; split copays and claims.',
      '<b>One user’s plan.</b> Write a care plan for one fictional user and check it stays under their monthly limit with headroom.',
      '<b>Data flow.</b> Draw records → billing → federation, plus the care-plan data link and LIFE. Mark where data is typed twice.',
      '<b>KPIs.</b> Compute occupancy, turnover, returned-claim rate and incident rate from your figures.',
      '<b>Risks.</b> List compliance (staffing, add-on proofs), safety (falls, abuse), BCP and privacy risks, each with an owner.',
      '<b>Recommendations.</b> Give your top three changes with the measure each should move.'
    ],
    starter: '# Care-provider health check: <name> (fictional)\n\n## Profile\n- Services:\n- Capacity / users / staff:\n- Unit price:\n\n## Revenue (one month)\n| Service | Volume | Units each | Units |\n|---|---|---|---|\n\n## One user’s plan\n- Level and limit:\n- Weekly services:\n- Headroom:\n\n## Data flow\n\n## KPIs\n| KPI | Formula | Value | Target |\n|---|---|---|---|\n\n## Risks\n| Risk | Owner | Action |\n|---|---|---|\n\n## Top three changes',
    done: [
      'Every number on the page is computed from stated figures',
      'The user’s plan is under the monthly limit and shows the headroom',
      'The data-flow sketch marks every place data is typed twice',
      'Four KPIs have a formula, a value and a target',
      'Each risk has an owner and an action'
    ],
    stretch: [
      'Add a cash-flow view: wages paid now, claims paid two months later',
      'Plan how the provider would get ready for the 2027 fee revision',
      'Write the same health check in Japanese for the provider’s manager'
    ]
  }
};
