/* Working in Japan as an Engineer track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons: visas, job offers, payslips, hō-ren-sō, employer types, hours and leave, job changes,
 * comparing offers, Japanese at work, the first 90 days, incident reports, career and permanent residence.
 * General education as of 2026, not legal, tax or financial advice: rules change, check the official source. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Visas and residence (JP / EN)',
      rows: [
        ['在留資格 · status of residence', 'Decides what work you may do and for how long; the visa only gets you in'],
        ['技術・人文知識・国際業務', 'Engineer/Specialist in Humanities/International Services: the usual engineer status'],
        ['高度専門職 · Highly Skilled Professional', 'Points-based status (70+); points also shorten the route to permanent residence'],
        ['COE · 在留資格認定証明書', 'Applied for in Japan by the employer; enter within 3 months of issue'],
        ['在留カード · residence card', 'Issued at major airports; shows status, period of stay, work permission'],
        ['Deadlines', 'Address at city hall within 14 days; tell Immigration within 14 days of a contract ending or starting']
      ]
    },
    {
      h: 'Offers and pay',
      rows: [
        ['労働条件通知書', 'Written notice of working conditions: term, place, duties, hours, pay, leave'],
        ['正社員 / 契約社員 / 派遣', 'No end date / fixed term / employed by an agency, works at a client'],
        ['固定残業代', 'Fixed overtime pay for a set number of hours; extra hours are paid on top'],
        ['年収', 'Monthly pay × 12 + bonuses (賞与), before tax and insurance'],
        ['試用期間', 'Probation, often 3 to 6 months'],
        ['Pay per hour', 'Total expected pay ÷ expected hours; compare offers this way, and show bonuses as a range']
      ]
    },
    {
      h: 'Payslip (給与明細)',
      rows: [
        ['支給 / 控除 / 差引支給額', 'Earnings / deductions / net pay'],
        ['健康保険 · 厚生年金 · 雇用保険', 'Health insurance, employees’ pension (18.3% total, half each), employment insurance'],
        ['介護保険', 'Long-term care insurance, from age 40'],
        ['所得税', 'Income tax, withheld monthly from a table'],
        ['住民税', 'Resident tax on last year’s income, collected June to May; zero in your first year'],
        ['年末調整', 'Year-end income tax adjustment in December']
      ]
    },
    {
      h: 'Hours and leave (labour rules)',
      rows: [
        ['Statutory hours', '8 a day, 40 a week'],
        ['36協定', 'Agreement required before any overtime, filed with the labour office'],
        ['Overtime cap', 'Normally 45 h a month, 360 h a year'],
        ['Premium', 'At least 25%; 50% beyond 60 h a month'],
        ['Paid leave', '10 days after 6 months, up to 20; at least 5 must be taken each year'],
        ['Calendar', '16 national holidays; Golden Week, Obon and New Year are peak times']
      ]
    },
    {
      h: 'Team culture and language',
      rows: [
        ['報連相 hō-ren-sō', 'Report, inform, consult: share early and often'],
        ['根回し nemawashi', 'One-to-one talks before a meeting so the meeting can agree'],
        ['稟議 ringi', 'Written proposal approved up the hierarchy'],
        ['Email frame', '宛名 → 挨拶 → 名乗り → 本文 (point first) → よろしくお願いいたします'],
        ['Keigo', '尊敬語 raise them (おっしゃる) · 謙譲語 lower yourself (申す) · 丁寧語 polite (言います)'],
        ['障害報告書', 'Incident report: when, impact, cause, quick fix, permanent fix, prevention']
      ]
    },
    {
      h: 'Career and where to check',
      rows: [
        ['SIer / 自社開発 / 外資系', 'System integrator / in-house product / foreign firm: ask which tier and where you sit'],
        ['Permanent residence', 'Usually 10 years (5 working); 70+ points: 3 years; 80+ points: 1 year (simplified)'],
        ['Payment record', 'Taxes, pension and insurance on time: checked for renewals and permanent residence'],
        ['Immigration Services Agency', 'Statuses, renewals, notifications, points'],
        ['MHLW and labour offices', 'Working hours, overtime, leave'],
        ['City hall · Japan Pension Service · NTA', 'Address, insurance, resident tax · pension · income tax']
      ]
    }
  ],
  project: {
    title: 'Your Japan Move Plan',
    intro: 'Build a short, personal plan for working in Japan as an engineer: your status, your offer in numbers, your first payslip and your first 90 days. Use a real offer if you have one, or the fictional Hoshi Cloud offer from the lessons.',
    steps: [
      '<b>Status check.</b> Write which status of residence fits the job and why (degree or experience, duties). List the documents and who applies for the COE.',
      '<b>Offer in numbers.</b> Split the offer into base pay, fixed overtime (hours), bonus and allowances. Compute 年収 and pay per hour with your expected hours.',
      '<b>Compare.</b> Put a second offer (real or invented) in the same table. Show the bonus as a range and write which risk you prefer.',
      '<b>Payslip estimate.</b> Estimate monthly net pay with example rates, and again for year 2 when resident tax starts. Mark every rate “example: check”.',
      '<b>First 90 days.</b> Plan admin (with deadlines), people and delivery in three lanes, with two or three items each per month.',
      '<b>Sources.</b> For each rule you used, note the official source you would check before acting.'
    ],
    starter: '# Japan Move Plan\n## 1. Status\nStatus: \nWhy it fits: \nWho applies for the COE: \n\n## 2. Offer\n| | Offer A | Offer B |\n|---|---|---|\n| Monthly base | | |\n| Fixed overtime (h) | | |\n| Bonus (range) | | |\n| 年収 | | |\n| Hours a year | | |\n| Pay per hour | | |\n\n## 3. Payslip estimate (example rates)\nGross: \nSocial insurance: \nIncome tax: \nNet year 1: \nNet year 2 (resident tax): \n\n## 4. First 90 days\nAdmin: \nPeople: \nDelivery: \n\n## 5. Sources to check\n',
    done: [
      'The status and the reason it fits the duties are written down',
      'Both offers show base, fixed overtime, bonus range, 年収, hours and pay per hour',
      'Net pay is estimated for year 1 and year 2, with every rate marked as an example',
      'The 90-day plan includes the 14-day address registration',
      'Each rule has an official source to check'
    ],
    stretch: [
      'Add a job-change checklist with the two 14-day Immigration reports.',
      'Write your permanent residence timeline with example points and payment checks.',
      'Draft the five-block email you would send your new team leader on day 1.'
    ]
  }
};
