/* Aerospace & Defence Basics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Airframer (OEM)', '機体メーカー kitai mēkā · designs, assembles, certifies and sells the aircraft'],
        ['Supplier tiers', 'サプライヤー sapuraiyā · Tier 1 systems and structures, Tier 2 and 3 parts and materials'],
        ['Backlog', '受注残 juchūzan · orders taken but not yet delivered'],
        ['Learning curve', '習熟曲線 shūjuku kyokusen · hours per unit fall with each doubling of output'],
        ['Maintenance (MRO)', '整備 seibi · maintenance, repair and overhaul'],
        ['Configuration management', '構成管理 kōsei kanri · as-designed = as-built = as-maintained'],
        ['Engineering change', '設計変更 sekkei henkō · a new revision, with its effectivity'],
        ['Type certificate', '型式証明 katashiki shōmei · approval of the design'],
        ['Airworthiness certificate', '耐空証明 taikū shōmei · issued for each aircraft'],
        ['Nonconformance', '不適合 futekigō · any difference from the drawing or specification'],
        ['Predictive maintenance', '予知保全 yochi hozen · planning work from data trends'],
        ['Maintenance records', '整備記録 seibi kiroku · the legal history of each aircraft']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like)',
      rows: [
        ['Production rate', 'aircraft delivered per month · steady, and raised only when suppliers can follow'],
        ['Takt time', 'available time ÷ demand · every station finishes within it'],
        ['Supplier OTD', 'on-time deliveries ÷ all deliveries · well above 95%'],
        ['Travelled work', 'jobs done out of station ÷ all jobs · low and falling'],
        ['First-pass yield', 'units with no rework ÷ all units · high and rising'],
        ['Dispatch reliability', '(flights − technical delays) ÷ flights · above 99% for a mature fleet'],
        ['Check TAT', 'actual days ÷ planned days · on plan or better'],
        ['AOG hours', 'total hours aircraft could not fly · as low as possible, with causes known']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['PLM', 'approved design: 3D models, part numbers, revisions, eBOM'],
        ['ERP', 'mBOM, purchasing, stock, cost per aircraft'],
        ['MES', 'work instructions, sign-offs and measurements on the shop floor'],
        ['QMS', 'nonconformances, MRB decisions, corrective actions, audits'],
        ['M&E system', 'maintenance programme, due tasks, life-limited parts, records'],
        ['Health monitoring', 'fault messages and sensor data from aircraft in flight'],
        ['Technical records', 'every task, part and sign-off for each aircraft, kept for years']
      ]
    },
    {
      h: 'Rules and approvals',
      rows: [
        ['Authorities', 'FAA (US) · EASA (EU) · JCAB (Japan)'],
        ['Four approvals', 'type certificate → production approval → airworthiness certificate → continuing airworthiness'],
        ['Safety targets', 'the worse the effect, the rarer it must be; catastrophic about 10⁻⁹ per flight hour'],
        ['Software levels', 'DAL A (catastrophic) to E (no safety effect)'],
        ['Quality standard', 'AS9100 / EN 9100 / JIS Q 9100 · Nadcap for special processes'],
        ['Export control', 'ITAR and EAR (US) · 外為法 Foreign Exchange and Foreign Trade Act (Japan)']
      ]
    },
    {
      h: 'Japan market at a glance',
      rows: [
        ['Role', 'risk-sharing partner and supplier: large structures, engine programme shares'],
        ['Clusters', 'many plants and suppliers in the Chubu region around Nagoya'],
        ['Defence and space', 'Ministry of Defense and ATLA · JAXA'],
        ['Ways of working', '稟議 ringi · 根回し nemawashi · 報連相 hōrensō · long supplier qualification']
      ]
    }
  ],
  project: {
    title: 'A KPI one-pager for a fictional MRO',
    intro: 'You are an analyst at Kitakaze Aero Engineering, a fictional MRO. Build a one-page monthly KPI report from the data below and recommend two actions.',
    steps: [
      '<b>Read the data.</b> 2,800 flights by the customer fleet, 35 technical delays; C-check A took 24 days (plan 21), C-check B 20 days (plan 21); AOG events of 5, 12 and 7 hours; supplier OTD 455 of 500; record errors 18 per check.',
      '<b>Calculate the KPIs.</b> Dispatch reliability, TAT against plan for each check, total AOG hours, supplier OTD.',
      '<b>Mark each KPI</b> green, amber or red against a target you state (for example dispatch reliability ≥ 99%, OTD ≥ 95%).',
      '<b>Find the links.</b> Which KPIs might explain each other? (Late parts → longer checks → more AOG?)',
      '<b>Draw a small architecture.</b> Show which system each number comes from (M&E, ERP, health monitoring, records).',
      '<b>Recommend two actions</b> with an owner, a date and the KPI that will show whether they worked.'
    ],
    starter: 'A one-page report (a table or slide): KPI · formula · value · target · status, plus a small system diagram and two recommended actions.',
    done: [
      'Dispatch reliability is (2,800 − 35) ÷ 2,800 = 98.75%, marked against your target.',
      'TAT shows check A +3 days and check B −1 day, total AOG = 24 hours, OTD = 91%.',
      'Every KPI names the system its data comes from.',
      'Two actions, each with an owner, a date and a KPI to measure it.'
    ],
    stretch: [
      'Add a trend: invent the last three months and show whether each KPI is improving.',
      'Write the report summary in Japanese as well, using the glossary terms.',
      'Add one AI idea (for example predictive maintenance on the part that caused the most delays) with its limits.'
    ]
  }
};
