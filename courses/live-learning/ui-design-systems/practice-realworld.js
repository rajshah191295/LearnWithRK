/* UI Design & Design Systems track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lesson data in realworld.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'uids-audit': {
    quiz: [
      { q: 'The audit found 23 + 41 + 17 + 12 = 93 styles, reduced to 31. By about what percentage did the number of styles fall?',
        o: ['31%', '62%', '33%', '67%'], a: 3,
        why: '(93 − 31) ÷ 93 = 62 ÷ 93 ≈ 0.67, so 67% fewer. 33% is the share that remains, not the cut.' },
      { q: 'Where should the inventory come from?',
        o: ['Screenshots of the live product', 'The original design files', 'The vendor’s proposal', 'A competitor’s app'], a: 0,
        why: 'The live product shows what users really see, including all the drift. Old design files usually show the intended design, not the real one.' },
      { q: 'Button, Text input and Card appear on 335 of 395 component uses. Why build them first?',
        o: ['They are the easiest to design', 'The client asked for them by name', 'They cover about 85% of uses, so they remove the most inconsistency fastest', 'Date pickers are not allowed in design systems'], a: 2,
        why: '335 ÷ 395 ≈ 85%. Building the most-used parts first gives the biggest visible improvement for the effort.' },
      { q: 'Which success measure is best to agree with the client before starting?',
        o: ['Number of components in the library', 'Days to build a new screen', 'Number of Figma pages', 'Hours spent in meetings'], a: 1,
        why: 'Days per screen (and UI bugs per release) are business results the client feels. Component counts measure output, not value.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client’s internal HR portal has 14 table styles, 26 greys and 11 font sizes. Write a one-page audit plan: steps, what you count, the first two weeks, and how you will show results.',
      hint: 'Follow the five steps from the lesson: inventory, group, consolidate, prioritise, plan. Add measures the client cares about.',
      solution: '1. Inventory (week 1): screenshot every table, grey and text size on live screens; put them on one board with counts.\n2. Group: tables → 2 kinds (data table, simple list); greys → 6 neutral tokens; sizes → a 6-step type scale.\n3. Consolidate: 51 styles → 14 (about 73% fewer); map each old value to a token.\n4. Prioritise by usage: data table and form fields first (most screens).\n5. Plan: weeks 1–2 audit + tokens, weeks 3–6 table and form components, weeks 7–10 migrate the 5 busiest screens.\nShow results: before/after board, days per new screen, UI bugs per release, share of screens migrated.',
      lang: 'notes'
    }
  },
  'uids-rollout': {
    quiz: [
      { q: 'Days to build a standard screen fell from 5 to 3. By what percentage did it get faster?',
        o: ['60%', '2%', '40%', '67%'], a: 2,
        why: '(5 − 3) ÷ 5 = 0.4, so 40% less time. 60% is the share of the old time that remains.' },
      { q: 'A vendor works under a deliverable contract (請負). Where should the design-system requirement go?',
        o: ['Only in a kick-off slide', 'In a chat message after the contract starts', 'Nowhere; vendors will adopt it naturally', 'In the specification and the acceptance (検収) criteria'], a: 3,
        why: 'Under a deliverable contract, the spec and acceptance criteria define the work. Requirements added later are hard to enforce (general education; check your own contract).' },
      { q: 'A vendor build broke because it pulled the “latest” version, which was a new major. Which policy prevents this?',
        o: ['Pin a version range such as ^3.9.0 and ship majors with a migration window', 'Never release major versions', 'Ask vendors to copy the code into their repo', 'Release only on Fridays'], a: 0,
        why: 'A caret range accepts minors and patches but not a new major. Majors then arrive on purpose, with notes and time to migrate.' },
      { q: 'What is the strongest argument to keep funding the design system team after go-live?',
        o: ['The library has 40 components', 'Business results: 40% faster screens and 61% fewer UI defects per release', 'Designers enjoy working on it', 'Other companies have one'], a: 1,
        why: 'Steering committees fund outcomes. Delivery speed and quality are results they can compare with the team’s cost.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You join Kawasemi Insurance as design system lead. Vendor B (offshore) has not started using the system after two months. Write your first-month plan.',
      hint: 'Look at contract, language, access, support and a small first success.',
      solution: '- Week 1: meet Vendor B leads; check their contract/spec for system requirements and their access to the Figma library and package.\n- Provide English docs and release notes; set a weekly call in their time zone.\n- Name a champion in their team; pair on one real screen (pilot) and fix what blocks them.\n- Add the system checklist to their next acceptance (検収) round, agreed with the client.\n- Track: share of Vendor B screens on the system each month; target first 5 screens in month 1.',
      lang: 'notes'
    }
  },
  'uids-japan-ui': {
    quiz: [
      { q: 'A user types the postal code as “１５０−０００１” (full-width). What should the form do?',
        o: ['Show an error: “Use half-width digits”', 'Clear the field', 'Accept it and normalise it to 150-0001', 'Ask for the address instead'], a: 2,
        why: 'Normalising full-width to half-width avoids a frustrating error that is a common cause of form drop-off.' },
      { q: 'Which name field layout fits most Japanese forms?',
        o: ['One “Full name” field, given name first', '姓 (family) then 名 (given), often with フリガナ fields', 'Given name, middle name, family name', 'Only an email address'], a: 1,
        why: 'Japanese names are written family name first, and kanji readings vary, so a furigana field is often added.' },
      { q: 'Why do Japanese pages often use a line height around 1.7–1.8 for body text?',
        o: ['Dense, evenly sized characters need more space between lines to stay readable', 'Japanese fonts are always small', 'It is required by law', 'Browsers ignore line height for Japanese'], a: 0,
        why: 'Kanji and kana fill the full square, so lines blur together at tight line heights. More leading helps the eye track each line.' },
      { q: 'Which rule does 禁則処理 (kinsoku shori) describe?',
        o: ['Prices must include tax', 'Names must be in katakana', 'Dates must use the Japanese era', 'Marks such as 。、」 must not start a line'], a: 3,
        why: 'Kinsoku shori is about line breaking. CSS line-break: strict applies stricter Japanese line-break rules.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An English sign-up form (Name, Address line 1/2, ZIP, Date of birth MM/DD/YYYY) is being launched in Japan. List the changes to the form and its layout.',
      hint: 'Go field by field: name, address, date, number input, then type and layout.',
      solution: '- Name: 姓 and 名 fields (family first), plus セイ / メイ reading fields if the business needs them; allow Latin letters for foreign users.\n- Address: 〒 postal code first (7 digits) that fills 都道府県 and 市区町村; then 番地 and 建物名.\n- Accept full-width and half-width digits and normalise them.\n- Date of birth: year → month → day (YYYY年M月D日); offer the era only if the client’s users expect it.\n- Type: Japanese font stack, lang="ja", body line height about 1.7–1.8, line-break: strict.\n- Layout: buttons and labels with flexible widths; test with real Japanese copy.',
      lang: 'notes'
    }
  }
});
