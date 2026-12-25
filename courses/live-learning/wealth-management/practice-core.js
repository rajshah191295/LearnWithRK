/* Asset & Wealth Management track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Numbers match core.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'awm-value-chain': {
    quiz: [
      { q: 'In a Japanese investment trust, which company holds the fund\'s assets?', o: ['The manager (委託会社)', 'The distributor (販売会社)', 'The trust bank (受託会社)', 'The investor\'s own bank account'], a: 2,
        why: 'The trustee, a trust bank, holds the assets apart from the manager, so they stay safe if the manager fails.' },
      { q: 'A ¥1,000,000 holding pays a 1.10% ongoing fee. How much is that a year?', o: ['¥1,100', '¥11,000', '¥110,000', '¥22,000'], a: 1,
        why: '¥1,000,000 × 1.10% = ¥11,000 a year, split between manager, distributor and trustee. ¥22,000 is the one-off 2.2% sales charge.' },
      { q: 'Which player usually owns the relationship with a retail investor?', o: ['The distributor: bank, broker or platform', 'The custodian', 'The fund accountant', 'The exchange'], a: 0,
        why: 'Distributors open the account, explain products and take orders. The manager usually sells through them.' },
      { q: 'What best describes a wealth manager, as opposed to an asset manager?', o: ['It runs index funds for thousands of investors', 'It values funds every evening', 'It holds securities for safekeeping', 'It advises one client or family across all their money'], a: 3,
        why: 'Wealth managers are client-centred: goals, tax, inheritance, and products from many managers. Asset managers are product-centred.' }
    ],
    tryit: {
      task: '<b>Follow the yen.</b> A client invests ¥2,000,000 in a fund with a 3.3% sales charge and a 1.10% ongoing fee (manager 0.55%, distributor 0.50%, trustee 0.05%). List who receives how much on day one and in the first year.',
      hint: 'The sales charge is paid once to the distributor; the ongoing fee is a % of the money each year.',
      solution: 'Day one: sales charge ¥2,000,000 × 3.3% = ¥66,000 to the distributor.\nFirst-year ongoing fee: ¥2,000,000 × 1.10% = ¥22,000:\n- manager 0.55% = ¥11,000\n- distributor 0.50% = ¥10,000\n- trustee 0.05% = ¥1,000\nThe distributor earns ¥76,000 in year one, the manager ¥11,000. (This ignores market moves.)',
      lang: 'notes'
    }
  },
  'aum-times-fee': {
    quiz: [
      { q: 'A manager runs ¥800 bn in index funds at 0.10%. What revenue does that line earn a year?', o: ['¥80 m', '¥800 m', '¥8 m', '¥8 bn'], a: 1,
        why: '¥800 bn × 0.10% = ¥0.8 bn = ¥800 m. Rule of thumb: ¥ bn × bp ÷ 10 = ¥ m, so 800 × 10 ÷ 10 = 800.' },
      { q: 'AUM grew 10% but revenue fell. What is the most likely reason?', o: ['Markets fell', 'Costs rose', 'Money moved from high-fee to low-fee products', 'The fund paid a distribution'], a: 2,
        why: 'This is fee compression: the mix shifted to cheaper products, so the revenue yield fell faster than AUM grew.' },
      { q: 'Why do asset-manager profits swing more than markets?', o: ['Fees are charged only in good years', 'Revenue follows AUM but most costs are fixed', 'Clients always leave when markets fall', 'Regulators cap profits'], a: 1,
        why: 'Operating leverage: revenue is a % of AUM, while people and systems costs stay the same, so profit moves much more than AUM.' },
      { q: 'Starting AUM ¥2,000 bn, net flows +¥100 bn, markets +¥100 bn. What is organic growth?', o: ['10%', '0%', '2.5%', '5%'], a: 3,
        why: 'Organic growth counts only net flows: 100 ÷ 2,000 = 5%. Market gains are not organic.' }
    ],
    tryit: {
      task: '<b>Budget next year.</b> A small manager has ¥500 bn: ¥200 bn active equity at 0.80% and ¥300 bn index at 0.10%. Costs are ¥1,500 m. Work out revenue, revenue yield and operating margin. Then redo it if markets fall 20%.',
      hint: 'Use ¥ bn × bp ÷ 10 = ¥ m for each line, then add them up. Costs do not move with markets.',
      solution: 'Today: active 200 × 80 ÷ 10 = ¥1,600 m; index 300 × 10 ÷ 10 = ¥300 m; revenue ¥1,900 m.\nYield = 1,900 m ÷ 500 bn = 38 bp. Profit 1,900 − 1,500 = ¥400 m; margin 21%.\nAfter a 20% fall: AUM ¥400 bn, revenue ¥1,520 m, profit ¥20 m, margin about 1%.\nA 20% market fall wipes out 95% of the profit: that is operating leverage.',
      lang: 'notes'
    }
  },
  'fund-nav': {
    quiz: [
      { q: 'A fund has assets of ¥1,002 m, liabilities of ¥2 m and 800 m units. What is the NAV per unit?', o: ['¥1.2525', '¥1.25', '¥1.0000', '¥0.80'], a: 1,
        why: '(1,002 − 2) ÷ 800 = ¥1.25 per unit, or ¥12,500 per 10,000 units in Japanese style.' },
      { q: 'You place an order at 14:00, before the 15:00 cut-off. Which price do you get?', o: ['Yesterday\'s NAV', 'The price at 14:00', 'The NAV struck this evening', 'Always tomorrow evening\'s NAV'], a: 2,
        why: 'Forward pricing: orders before the cut-off deal at the next NAV, calculated after markets close. (Funds with foreign assets may use a later date.)' },
      { q: 'A new investor buys ¥1,000,000 of units. What happens to the NAV per unit?', o: ['It rises because cash rose', 'It falls because units rose', 'It does not change', 'It depends on the sales charge'], a: 2,
        why: 'The new money buys units at NAV, so cash and units rise in the same proportion and nobody is diluted.' },
      { q: 'What does 基準価額 mean?', o: ['The NAV per 10,000 units of an investment trust', 'Total net assets', 'The number of units', 'The ongoing fee rate'], a: 0,
        why: '基準価額 is the NAV quoted per 10,000 units. Total net assets are 純資産総額 and units are 口数.' }
    ],
    tryit: {
      task: '<b>Strike a NAV.</b> A fund holds shares ¥450 m, bonds ¥300 m and cash ¥52 m. It owes fees ¥1 m and trade bills ¥1 m. There are 640 m units. Calculate the NAV per unit and per 10,000 units. Then say what happens if shares rise 4%.',
      hint: 'Net assets = assets − liabilities. Divide by units. For the rise, only the shares line changes.',
      solution: 'Assets 450 + 300 + 52 = ¥802 m; liabilities ¥2 m; net assets ¥800 m.\nNAV = 800 ÷ 640 = ¥1.25 per unit = ¥12,500 per 10,000 units.\nShares +4%: 450 → 468 (+18). Net assets ¥818 m. NAV = 818 ÷ 640 = ¥1.2781, about ¥12,781 per 10,000 units.',
      lang: 'notes'
    }
  }
});
