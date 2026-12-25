/* Health Insurance & Claims track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples; Japan rules in outline, as of 2026.
 * General education, not legal, medical or financial advice. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Glossary (EN / 日本語)',
      rows: [
        ['Universal coverage', '国民皆保険 kokumin kaihoken · every resident must join a public plan (since 1961)'],
        ['Insured person / dependant', '被保険者 / 被扶養者 · dependants exist only in employee plans'],
        ['Health insurance society', '健康保険組合 · insurer set up by a large company or group'],
        ['Kyokai Kenpo', '協会けんぽ · national insurer for staff of firms without a society'],
        ['National Health Insurance', '国民健康保険 · self-employed and others under 75; no dependants'],
        ['Late-stage elderly system', '後期高齢者医療制度 · everyone 75+, run by a prefecture-wide union'],
        ['Co-payment', '一部負担金 · 10%, 20% or 30% by age and income'],
        ['High-cost medical expense benefit', '高額療養費 · monthly cap per person by age and income'],
        ['Claim', 'レセプト · one per patient, per month, per insurer'],
        ['Fee schedule', '診療報酬点数表 · 1 point = ¥10; revised every two years'],
        ['Return / reduction / re-review', '返戻 / 査定 / 再審査 · outcomes of claim review'],
        ['Online eligibility check', 'オンライン資格確認 · “insured today, and by whom?” via the My Number card'],
        ['Certificate of eligibility', '資格確認書 · proof of cover for people without a linked card']
      ]
    },
    {
      h: 'KPIs (formula · what good looks like, rough guide)',
      rows: [
        ['Benefits per person', 'Benefits ÷ people insured · compare the trend and similar insurers, adjusted for age'],
        ['Check-up rate', 'Checked ÷ insured people aged 40–74 · higher is better; dependants are the gap'],
        ['Guidance completion', 'Finished ÷ people who needed guidance · higher is better; often low'],
        ['Generic share', 'Generic units ÷ units that have a generic · national target 80% or more'],
        ['Return rate (provider)', 'Returned claims ÷ claims sent · lower is better; aim near 1% or below'],
        ['Reduction rate (provider)', 'Amount reduced ÷ amount claimed · lower is better'],
        ['Days to cash', 'Days from care to payment · about 60 for clean claims'],
        ['Model precision / recall', 'Caught ÷ flagged / caught ÷ really wrong · choose the trade-off with the business']
      ]
    },
    {
      h: 'Systems & data',
      rows: [
        ['電子カルテ (EMR)', 'Clinical record · diagnoses, orders, results'],
        ['レセコン (claims computer)', 'Fee tables and rules · counter bill, monthly claims; updates at every revision'],
        ['Card reader + eligibility service', 'Live eligibility check · insurer number, member number, rate; fed by insurer uploads'],
        ['Online claims network', 'Claims to 支払基金 (employee plans) or 国保連 (NHI, 75+) by the 10th'],
        ['Insurer: 適用 / 給付 / 徴収', 'Eligibility, benefits, premiums · members and dates, paid claims, premium bills'],
        ['Insurer data warehouse', 'Claims + check-ups · data health plans; sensitive personal data under the APPI']
      ]
    },
    {
      h: 'Money and timing',
      rows: [
        ['Three sources', 'Premiums about half · taxes almost 4 in 10 · patients about 1 in 8 (rounded)'],
        ['Employee premium', 'Standard monthly pay × rate · employer pays at least half'],
        ['Society outflows', 'Benefits · elderly support · health programmes · running costs; balance, not profit'],
        ['High-cost cap (middle band, under 70, 2025 table)', '¥80,100 + (total − ¥267,000) × 1% · from the 4th capped month: ¥44,400'],
        ['Claim timing', 'Care in month 1 · claim by the 10th of month 2 · paid in month 3']
      ]
    },
    {
      h: 'Rules, digital and risk (outline, as of 2026)',
      rows: [
        ['Online checks', 'Nationwide from October 2021 · a duty for most providers from April 2023'],
        ['e-prescriptions', 'Started January 2023'],
        ['Paper cards', 'No new cards from December 2024 · the last old cards expired by December 2025'],
        ['Privacy', 'Medical history is 要配慮個人情報 · consent, least data, access logs'],
        ['Oversight', 'Claim review by 支払基金 / 国保連 · guidance and audits by regional health bureaus'],
        ['Eligibility changes', 'Dry run with full counts · nightly reconciliation · alert on “no record” spikes']
      ]
    }
  ],
  project: {
    title: 'Claims Health Check for a Fictional Clinic',
    intro: 'You play the consultant for the fictional Aozora Clinic. Using one month of made-up claims data, you measure its claims quality, find the main causes of returns and write a one-page improvement plan, exactly like the real-world client case.',
    steps: [
      '<b>Set up the data.</b> Copy the starter table into a spreadsheet: claim id, insurer type (employee or NHI/75+), points, status (paid, returned, reduced) and a cause for every returned or reduced claim.',
      '<b>Work out the money.</b> For each claim: points × ¥10 = total; patient share 30%; claimed = total − patient share. Add up claimed, returned and reduced amounts.',
      '<b>Measure the KPIs.</b> Return rate by count and by amount, reduction rate by amount, and which review body each claim goes to.',
      '<b>Sort the causes.</b> Count returns and reductions by cause, sort them, and find the top two causes and their share.',
      '<b>Find root causes.</b> For each top cause, write one “why” chain down to a process step (reception, doctor’s order, claims computer).',
      '<b>Write the plan.</b> One page: goal and baseline, top causes, one fix each with an owner and a week, how you will measure the result each week.',
      '<b>Check privacy.</b> Add a short note on what data the plan uses, who can see it, and why it is safe (no names, least data).'
    ],
    starter: 'claim_id, insurer_type, points, status, cause\nA001, employee, 1200, paid, -\nA002, nhi, 860, returned, eligibility\nA003, employee, 2400, reduced, no diagnosis for test\nA004, nhi_75, 640, paid, -\nA005, employee, 1500, returned, missing diagnosis\nA006, employee, 980, paid, -\nA007, nhi, 3100, returned, eligibility\nA008, employee, 720, reduced, test limit exceeded\n... (add at least 40 rows of your own, with about 2% returned)',
    done: [
      'Every claim has total, patient share and claimed amount, and the totals add up',
      'Return rate is shown by count and by amount, with the denominator stated',
      'Causes are sorted, and the top two with their share are named',
      'Each top cause has a root cause at a process step and one fix with an owner and a week',
      'The plan fits on one page and includes a weekly measure and a privacy note'
    ],
    stretch: [
      'Split the claims by review body (支払基金 or 国保連) and compare return rates.',
      'Add a cash view: which month each claim is paid, and how much a returned claim delays it.',
      'Write four pre-check rules (basics, medical rules, 突合, 縦覧) the clinic could run before the 10th.',
      'Add a high-cost case: one patient with a ¥700,000 month, and work out the cap for the middle band.'
    ]
  }
};
