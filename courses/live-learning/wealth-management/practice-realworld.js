/* Asset & Wealth Management track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Numbers match realworld.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'japan-nisa': {
    quiz: [
      { q: 'How much can one person invest in NISA in a single year, using both frames?', o: ['¥1.2 m', '¥2.4 m', '¥3.6 m', '¥18 m'], a: 2,
        why: 'Tsumitate ¥1.2 m + growth ¥2.4 m = ¥3.6 m a year. ¥18 m is the lifetime limit.' },
      { q: 'How is the ¥18 m lifetime limit counted?', o: ['At purchase cost', 'At current market value', 'In number of units', 'Separately for each fund'], a: 0,
        why: 'It is counted at cost, so market gains do not use up the limit.' },
      { q: 'A client sells a NISA holding bought for ¥1 m. When can that room be used again?', o: ['Never', 'Immediately, the same day', 'From the next year, within the yearly limits', 'After five years'], a: 2,
        why: 'Under the 2024 NISA, the cost of what you sell frees lifetime room from the next year.' },
      { q: 'A ¥1,000,000 gain in a normal taxable account pays how much tax at 20.315%?', o: ['¥200,000', '¥203,150', '¥150,000', '¥0'], a: 1,
        why: '¥1,000,000 × 20.315% = ¥203,150. Inside NISA the same gain is tax-free.' }
    ],
    tryit: {
      task: '<b>Plan a NISA.</b> Yui, 35, can invest ¥80,000 a month, and each year she puts a ¥2 m bonus into shares of companies she knows. Split her money between the two frames and say when she fills the growth part and the lifetime limit.',
      hint: 'Monthly saving fits the tsumitate frame (up to ¥1.2 m a year); individual shares go in the growth frame (up to ¥2.4 m a year, ¥12 m for life).',
      solution: 'Tsumitate: ¥80,000 × 12 = ¥960,000 a year (inside ¥1.2 m), in a low-cost index fund.\nGrowth: ¥2 m a year in shares (inside ¥2.4 m).\nThe growth frame may use at most ¥12 m of the lifetime limit: she reaches it after 6 years.\nAfter 6 years she has used ¥12 m + ¥5.76 m = ¥17.76 m of ¥18 m, so the lifetime limit fills early in year 7. Anything she sells frees room from the next year.',
      lang: 'notes'
    }
  },
  'advisory-platform': {
    quiz: [
      { q: 'Advisers\' client time rises from 30% to 45% of 160 hours a month. How many extra hours is that for 120 advisers?', o: ['24 hours', '1,800 hours', '2,880 hours', '5,760 hours'], a: 2,
        why: '160 × 15% = 24 hours per adviser; × 120 = 2,880 hours a month.' },
      { q: 'Why measure a baseline during discovery?', o: ['To choose the vendor', 'So the project can prove its result later', 'To set adviser sales targets', 'Because auditors require screenshots'], a: 1,
        why: 'Without a measured "before", nobody can show the platform improved anything.' },
      { q: 'The bank bought a platform and built only the integrations. What is the main risk of heavy customisation?', o: ['Upgrades become slow and expensive', 'The vendor will refuse to sell', 'Data becomes cleaner', 'Advisers learn faster'], a: 0,
        why: 'Every custom change must be redone or retested at each upgrade, so heavy customisation removes the benefit of buying.' },
      { q: 'Who should decide which of two duplicate client records is correct?', o: ['The vendor', 'The newest record, automatically', 'The business owners of the data', 'The project manager alone'], a: 2,
        why: 'Data ownership sits with the business. IT runs the merge, but the rules for which record wins come from the owners.' }
    ],
    tryit: {
      task: '<b>Write the go / no-go checklist</b> for moving from the 15-adviser pilot to all 120 advisers.',
      hint: 'Cover KPIs against the baseline, data quality, user feedback, support and rollback.',
      solution: '- KPIs in the pilot region meet targets: lead time ≤ 1 day, missing records under 1%.\n- No open severity-1 defects; known issues have workarounds.\n- Data: duplicates merged for all regions; client counts and holdings reconciled and signed off.\n- Users: pilot advisers rate it usable; champions named in each region; training booked.\n- Support: help desk staffed, runbook ready, rollback plan tested.\n- Sign-off from the sponsor, compliance and operations.',
      lang: 'notes'
    }
  },
  'nav-error': {
    quiz: [
      { q: 'A bond with ¥2,000 m face value is priced at 100 instead of 90. By how much are net assets overstated?', o: ['¥20 m', '¥200 m', '¥180 m', '¥2,000 m'], a: 1,
        why: '¥2,000 m × (100 − 90)% = ¥200 m.' },
      { q: 'On a ¥50,000 m fund, how large is a ¥200 m error?', o: ['0.04%', '4%', '0.25%', '0.4%'], a: 3,
        why: '200 ÷ 50,000 = 0.4%, above the example threshold of 0.25%.' },
      { q: 'When the NAV is too high, who is overpaid?', o: ['Investors who sold that day', 'Investors who bought that day', 'Investors who did nothing', 'The custodian'], a: 0,
        why: 'Sellers received too much per unit, paid out of the fund, so remaining holders lost. Buyers paid too much.' },
      { q: 'Which fix best stops a frozen price feed from reaching the NAV again?', o: ['Blame the vendor in the report', 'Publish the NAV later', 'A stale-price rule plus a second price source', 'Reduce the fund size'], a: 2,
        why: 'Controls that detect unchanged prices and compare two sources catch the error before the NAV is published.' }
    ],
    tryit: {
      task: '<b>Size an incident.</b> A ¥20,000 m fund with 16,000 m units published a NAV overstated by ¥60 m for one day. That day 500 m units were sold and 300 m bought. The policy threshold is 0.25%. Is it material, and what does the firm pay?',
      hint: 'Error % = 60 ÷ 20,000. Per-unit error = 60 ÷ 16,000. Multiply by the units dealt.',
      solution: 'Error 60 ÷ 20,000 = 0.3%, above 0.25%: material.\nPer unit: 60 ÷ 16,000 = ¥0.00375.\nSellers overpaid: 500 m × 0.00375 = ¥1.875 m, which the firm pays back into the fund.\nBuyers overcharged: 300 m × 0.00375 = ¥1.125 m, refunded or given as extra units.\nTotal about ¥3 m, plus a report to the trustee and a fix for the cause.',
      lang: 'notes'
    }
  }
});
