/* Mobile Apps track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (420 crashes in 20,000 sessions = 97.9%; rice 2,300 + 8% = 2,484). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'store-release': {
    quiz: [
      { q: 'You upload 2.4.0 again after a fix, with the same build number. What happens?', o: ['The store replaces the old binary', 'The upload is rejected: the build number must increase', 'Users get both versions', 'Nothing; build numbers are optional'], a: 1,
        why: 'Each upload needs a higher build number (iOS buildNumber, Android versionCode). The user-facing version can stay 2.4.0.' },
      { q: 'What are the steps of Apple\'s phased release?', o: ['10%, 50%, 100% over 3 days', '25%, 50%, 75%, 100% over 4 weeks', 'Any percentage you type in', '1%, 2%, 5%, 10%, 20%, 50%, 100% over 7 days'], a: 3,
        why: 'Apple\'s phased release is a fixed 7-day ramp that you can pause. Choosing your own percentages is how Google Play staged rollout works.' },
      { q: 'Why give store reviewers a demo account?', o: ['So they can test features behind the login; otherwise the app may be rejected', 'Reviewers need it to install the app', 'It speeds up the build', 'It is only needed for paid apps'], a: 0,
        why: 'If reviewers cannot get past the login, they cannot review the app, and it is a common reason for rejection.' },
      { q: 'Day 3 of a rollout: crash-free users fall to 99.1% with a gate of 99.5%. What do you do?', o: ['Continue: 99.1% is still very high', 'Jump to 100% to get more data', 'Pause or halt the rollout and investigate', 'Delete the app from the store'], a: 2,
        why: 'The gate exists to stop the rollout when numbers fall. Pause first, then find the cause.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a TypeScript function <code>nextStep(current, crashFree, gate)</code> for a Play staged rollout with steps <code>[5, 20, 50, 100]</code>. It returns the next percentage if crashFree ≥ gate, or <code>"halt"</code> otherwise. Test it with (20, 99.7, 99.5) and (50, 99.2, 99.5).',
      hint: 'Find the index of current in the steps array and return the next element.',
      solution: "const STEPS = [5, 20, 50, 100];\n\nfunction nextStep(current: number, crashFree: number, gate = 99.5): number | 'halt' {\n  if (crashFree < gate) return 'halt';\n  const i = STEPS.indexOf(current);\n  return STEPS[Math.min(i + 1, STEPS.length - 1)];\n}\n\nconsole.log(nextStep(20, 99.7));   // 50\nconsole.log(nextStep(50, 99.2));   // \"halt\"",
      lang: 'typescript'
    }
  },
  'crash-incident': {
    quiz: [
      { q: '420 crashes in 20,000 sessions. What is the crash-free session rate?', o: ['99.58%', '95.8%', '97.9%', '98.4%'], a: 2,
        why: '1 − 420 ÷ 20,000 = 1 − 0.021 = 0.979, so 97.9%.' },
      { q: 'Crash-free drops sharply after a staged release. What is the first action?', o: ['Halt the rollout', 'Write the postmortem', 'Refactor the PriceTag component', 'Email every user'], a: 0,
        why: 'Stop the spread first, then diagnose. The postmortem comes after the fix.' },
      { q: 'Which fix can go out as an over-the-air (OTA) update?', o: ['Adding a new native camera library', 'Changing the app icon and permissions', 'Upgrading React Native to a new major version', 'A JavaScript change that handles price: null'], a: 3,
        why: 'OTA updates replace JavaScript and assets for the same runtime version. Native code, permissions and icons need a new store build.' },
      { q: 'What makes a postmortem "blameless"?', o: ['Nobody writes it down', 'It focuses on what in the system and process allowed the failure, not on who to punish', 'Only managers attend', 'It is written by the person who caused the bug'], a: 1,
        why: 'People speak openly when they are not blamed, so the real causes (missing tests, unchecked API changes) get fixed.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Make <code>PriceTag</code> safe: the API type says <code>price: { yen: number } | null</code>. Show "Sold out" for null, format yen with Intl, and write one test case list (inputs and expected text) you would add.',
      hint: 'Put null in the type, so TypeScript forces the check. Use Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }).',
      solution: "type Price = { yen: number };\ntype Item = { id: string; name: string; price: Price | null };\n\nconst yen = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' });\n\nexport function priceText(item: Item): string {\n  return item.price ? yen.format(item.price.yen) : 'Sold out';\n}\n\n// tests to add:\n// { price: { yen: 398 } }  → \"￥398\"\n// { price: { yen: 2484 } } → \"￥2,484\"\n// { price: null }          → \"Sold out\"",
      lang: 'typescript'
    }
  },
  'japan-market': {
    quiz: [
      { q: 'Rice costs ¥2,300 before tax. Food is at the reduced rate of 8%. What price should the app show?', o: ['¥2,300 (+tax)', '¥2,530', '¥2,484', '¥2,300.00'], a: 2,
        why: '2,300 × 1.08 = 2,484. Consumer prices in Japan are shown tax-included; ¥2,530 would be the 10% standard rate.' },
      { q: 'What does Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }).format(2484) produce?', o: ['A yen sign with 2,484 and no decimals', '2484.00 JPY', '2.484 ¥', '¥2,484.00'], a: 0,
        why: 'The yen has no minor unit in everyday prices, so Intl shows no decimals and groups with commas.' },
      { q: 'Why not build a sentence like "Added " + qty + " items" and translate the pieces?', o: ['Japanese has no numbers', 'String joins are slow on phones', 'Translators charge per piece', 'Word order differs, so the pieces do not fit; translate whole messages with placeholders'], a: 3,
        why: 'Japanese puts words in a different order. Use one message per language with a placeholder for the number.' },
      { q: 'A government-style form asks for the year in the Japanese era. What is 2026?', o: ['平成38年', '令和8年', '令和6年', '昭和101年'], a: 1,
        why: 'Reiwa began in 2019 (Reiwa 1), so 2026 is Reiwa 8. Intl with the ja-JP-u-ca-japanese locale computes it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>shownPrice(net, isFood)</code> that adds 8% for food and 10% otherwise, rounds down to whole yen, and returns a Japanese string like <code>"￥2,484（税込）"</code>. Check it with 2,300 food and 1,000 non-food. (Rounding rules are set by each business; education only, check the official source.)',
      hint: 'Math.floor(net * (1 + rate)) can be off by floating point; multiply by 100 + rate as whole numbers first.',
      solution: "const yen = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' });\n\nfunction shownPrice(net: number, isFood: boolean): string {\n  const ratePct = isFood ? 8 : 10;\n  const gross = Math.floor(net * (100 + ratePct) / 100);   // whole numbers, no float drift\n  return `${yen.format(gross)}（税込）`;\n}\n\nconsole.log(shownPrice(2300, true));    // ￥2,484（税込）\nconsole.log(shownPrice(1000, false));   // ￥1,100（税込）",
      lang: 'typescript'
    }
  }
});
