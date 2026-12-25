/* UX Design Basics track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lesson data in realworld.js. Japan facts are general education; check the official source.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ux-form-case': {
    quiz: [
      { q: 'Of 5,200 people who started the form, 2,340 finished the address step. What share got through?', o: ['65%', '29%', '45%', '55%'], a: 2,
        why: '2,340 ÷ 5,200 = 0.45 = 45%. It was the biggest drop in the funnel, so the team looked there first.' },
      { q: 'Users type the postal code as 150-0001 and the form rejects the hyphen. What is the best fix?', o: ['Accept it and remove the hyphen quietly before saving', 'Add a longer error message', 'Add a help page about postal codes', 'Ask users to call support'], a: 0,
        why: 'The form should adapt to how people normally write data. Converting input quietly removes the error completely.' },
      { q: 'Why does a postal code field come first in a Japanese address form?', o: ['Because it is the shortest field', 'Because forms in every country start with it', 'Because it is required by every payment provider', 'Because Japanese addresses run from large to small, and the code can fill the prefecture and city'], a: 3,
        why: 'The 7-digit code maps to a prefecture, city and area, so an address lookup saves typing and errors.' },
      { q: 'Paid ÷ visited rose from 26.3% to 38.0% after the fix. What should you check before claiming the fix caused it?', o: ['Nothing: the numbers speak for themselves', 'That the periods had the same length and no campaign or sale explains the rise', 'That the new form has more fields', 'That the colours did not change'], a: 1,
        why: 'Other changes, such as an ad campaign or a seasonal peak, can move a funnel. Compare like with like before giving the redesign credit.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A Japanese hotel booking form has these fields: 姓, 名, セイ, メイ, 電話番号, メールアドレス, 郵便番号, 住所. Testers type the phone number with hyphens and in full-width digits, and many leave the furigana in hiragana. Write the input rules you would set for each field, and the error message (in plain English) you would show if something is still wrong.',
      hint: 'For each field, ask: what forms of input are reasonable? Which can you convert automatically? What is left that truly needs the user’s help?',
      solution: 'Phone: accept full-width and half-width digits, with or without hyphens; convert to half-width digits only. Furigana: accept hiragana or katakana and convert to katakana. Postal code: accept with or without a hyphen and in either width; look up and fill prefecture and city. Email: trim spaces, convert full-width @ and letters. Errors only for what cannot be fixed, next to the field, for example: “Please check the phone number: it should have 10 or 11 digits.”',
      lang: 'notes'
    }
  },
  'ux-prioritise': {
    quiz: [
      { q: '“Total price shown only at the end” hit 5 of 5 users with severity 3. What is its score?', o: ['8', '15', '5', '3'], a: 1,
        why: 'Score = users affected × severity = 5 × 3 = 15, the highest of the six findings.' },
      { q: 'A finding scores 12 and needs only a small effort. Where does it go?', o: ['Quick wins: do it now', 'Big bets: plan it as a project', 'Later', 'Remove it from the report'], a: 0,
        why: 'High score and small effort is the definition of a quick win, like the date picker fix.' },
      { q: 'What is nemawashi in a Japanese company?', o: ['A formal vote in the meeting', 'A written approval chain after the meeting', 'Briefing key people one by one before a formal meeting', 'A type of usability test'], a: 2,
        why: 'Nemawashi prepares agreement in advance, so the meeting confirms a decision instead of surprising people.' },
      { q: 'The director wants the home banner redesigned first, but it scored 2. What is the best response?', o: ['Agree, since the director decides', 'Refuse and stop the discussion', 'Ignore the request and say nothing', 'Show the evidence, then offer to test a new banner in the next round'], a: 3,
        why: 'Respect the concern, show the data, and offer a way to learn more. That keeps trust and keeps the sprint on the issues that hurt most users.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A test with 5 users found: A) search ignores typos (4 users, severity 3, effort M), B) “Checkout” button below the fold on phones (5 users, severity 2, effort S), C) no order history (2 users, severity 2, effort L), D) coupon error hidden at the top (3 users, severity 3, effort S). Score them, place them on the matrix and write a two-sentence plan.',
      hint: 'Score = users × severity. Use 8 or more as “high”. Small effort = S.',
      solution: 'Scores: A 12, B 10, D 9, C 4. Quick wins (high, S): B and D. Big bet (high, M): A. Later: C. Plan: “This sprint we fix the checkout button position and the coupon error, which together affect every tester. We will scope typo-tolerant search as a separate piece of work and revisit order history after the next test.”',
      lang: 'notes'
    }
  },
  'ux-japan': {
    quiz: [
      { q: 'How should a sign-up form for Japan handle names?', o: ['First name, then last name, as in English', 'One single field for the full name only', 'Family name first (姓, 名), plus furigana for the reading', 'Only the given name'], a: 2,
        why: 'Japanese names are written family name first, and furigana tells staff how to read the kanji.' },
      { q: 'Which payment methods should a Japan launch consider besides cards?', o: ['Convenience-store payment, bank transfer, QR code payment and carrier billing', 'Only cash on delivery', 'Only cheques', 'Nothing else: everyone uses cards'], a: 0,
        why: 'Many people pay in these other ways. Offer the common ones for your audience, and check with your payment provider.' },
      { q: 'About what share of Japan’s population was 65 or older in 2023?', o: ['About 10%', 'About 50%', 'About 18%', 'About 29%'], a: 3,
        why: 'Around 29%, one of the highest shares in the world, so readability and simple steps matter a lot.' },
      { q: 'What changed in April 2024 for private businesses in Japan regarding disability?', o: ['Websites must be available in English', 'Providing reasonable accommodation became mandatory', 'All apps must pass AAA contrast', 'Nothing changed'], a: 1,
        why: 'The amended act made reasonable accommodation mandatory for private businesses. This is general education: check the official source for what applies to you.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A global fitness app is launching in Japan. Its sign-up asks: First name, Last name, Street address, City, ZIP code, Date of birth (MM/DD/YYYY), Card number. Rewrite the field list and order for Japan, add any missing options, and list three things you would test with local users.',
      hint: 'Think about name order and reading, address order and lookup, date format, payment choices and the tone of messages.',
      solution: 'Fields: 姓, 名, セイ, メイ; 郵便番号 (fills 都道府県 and 市区町村), then 番地 and 建物名; 生年月日 as year / month / day (Western year, with era shown if your audience expects it); payment choice: card, convenience store, carrier billing or QR code. Copy in polite です/ます form; errors next to fields. Test: (1) can people over 65 read and finish it on their phones, (2) does full-width and hyphenated input work everywhere, (3) do people trust the payment step and understand the total price.',
      lang: 'notes'
    }
  }
});
