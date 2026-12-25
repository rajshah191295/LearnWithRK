/* Health Insurance & Claims track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples; Japan rules in outline, as of 2026.
 * General education, not legal, medical or financial advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hik-claim-cycle': {
    quiz: [
      { q: 'A visit adds up to 1,000 points and the patient pays 30%. How much does the clinic claim from the insurer?',
        o: ['¥3,000', '¥1,000', '¥10,000', '¥7,000'], a: 3,
        why: '1,000 points × ¥10 = ¥10,000. The patient pays ¥3,000 at the counter; the clinic claims the other ¥7,000.' },
      { q: 'What does one レセプト cover?',
        o: ['One visit', 'One patient’s care for one month and one insurer', 'All patients of one doctor in a month', 'One year of care for one patient'], a: 1,
        why: 'A claim is made per patient, per month, per insurer. Medical, dental and pharmacy claims are separate.' },
      { q: 'A clinic’s patient is in National Health Insurance. Where does the clinic send the claim?',
        o: ['To the prefecture’s 国保連', 'To 支払基金', 'Directly to the patient’s city hall', 'To the national tax office'], a: 0,
        why: 'NHI and 75+ claims go to the prefecture’s federation (国保連); employee-plan claims go to 支払基金.' },
      { q: 'Care is given in May and the claim passes review. When is the clinic paid?',
        o: ['At the end of May', 'On 10 June', 'In July, about two months after the care', 'In December, once a year'], a: 2,
        why: 'Claims go out by 10 June, are reviewed in June and paid in July. A returned claim waits at least another month.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Aozora Clinic’s new manager asks why the bank account is short even though May was a record month (¥9,450,000 to claim). Explain the cash timing in 3–4 sentences, using the lesson’s numbers.',
      hint: 'Follow May’s money: when it is claimed, reviewed and paid, and what returns and reductions do to it.',
      solution: 'May’s ¥9,450,000 is earned but not yet paid: claims go out by 10 June, are reviewed in June and paid in July. Of that, 18 claims (¥189,000) were returned and will only be paid after we fix and resend them, and ¥28,350 was cut by reductions, so July brings ¥9,232,650. A clinic always carries about two months of claims, so a record month makes the gap bigger for a while. Cutting returns and planning cash for two months will fix the surprise.',
      lang: 'notes'
    }
  },
  'hik-systems': {
    quiz: [
      { q: 'Which clinic system turns orders into fee-schedule items and builds the monthly claims?',
        o: ['The electronic medical record', 'The card reader', 'The レセコン (claims computer)', 'The insurer’s data warehouse'], a: 2,
        why: 'The claims computer holds the fee tables and rules, prints the counter bill and builds the claims. The EMR records the care.' },
      { q: 'A clinic’s online check answers “no record” for someone who changed jobs last week. What is the most likely cause?',
        o: ['The new insurer has not yet uploaded the member', 'The patient’s My Number card is broken', 'The clinic’s claims computer is out of date', 'The review body rejected the patient'], a: 0,
        why: 'The national eligibility service only knows what insurers upload. Late uploads by the new insurer are the usual cause.' },
      { q: 'Which insurer system answers “was this person our member that month?” when a claim arrives?',
        o: ['Premium collection (徴収)', 'Eligibility (適用)', 'The data warehouse', 'The card reader'], a: 1,
        why: 'The benefits system checks each claim against the eligibility system, which holds members, dependants and dates.' },
      { q: 'Why does claims data need special care in a data warehouse?',
        o: ['It is too large for most databases', 'It is owned by the review bodies', 'It changes every day', 'Medical history is sensitive personal data under the APPI'], a: 3,
        why: 'Medical information is 要配慮個人情報 under Japan’s privacy law, so collection, use and sharing need consent and strict controls.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draw (in words) the data flow for one patient visit, from the reception desk to the insurer paying the claim. Name each system and the data that moves between them, in 5–6 short lines.',
      hint: 'Start with the eligibility check at reception, then the care record, the claims computer, the claims network, the review body, and the insurer’s systems.',
      solution: '1. Reception: card reader → national eligibility service: “insured today?”; answer: insurer number, member number, rate.\n2. Doctor: EMR records diagnoses, tests and drugs.\n3. Claims computer: turns orders into points, bills the co-payment, builds the monthly claim.\n4. By the 10th: claims network → review body (支払基金 or 国保連) for checks.\n5. Review body → insurer benefits system, which checks the claim against eligibility (適用).\n6. Insurer pays → review body pays the clinic; claims data goes to the data warehouse for health programmes.',
      lang: 'notes'
    }
  },
  'hik-kpis': {
    quiz: [
      { q: 'Sakura’s benefits are ¥2,600 million for 21,000 people insured. What is the benefit per person?',
        o: ['About ¥12,381', 'About ¥216,667', 'About ¥123,810', 'About ¥325,000'], a: 2,
        why: '¥2,600,000,000 ÷ 21,000 ≈ ¥123,810 a year. Count members and dependants.' },
      { q: 'What is the denominator of the check-up rate (特定健診)?',
        o: ['Insured people aged 40–74', 'All members, any age', 'People who visited a clinic this year', 'People who had a check-up last year'], a: 0,
        why: 'The rate is people checked ÷ insured people aged 40–74, including dependants: here 5,920 ÷ 8,000 = 74%.' },
      { q: '8,420 of 10,000 units that had a generic were generic. Against an 80% target, how is the generic share?',
        o: ['Below target at 8.4%', 'Exactly on target', 'Impossible to say without total drug spending', 'Above target at 84.2%'], a: 3,
        why: '8,420 ÷ 10,000 = 84.2%, above 80%. It is counted by volume, only where a generic exists.' },
      { q: 'Aozora sent 900 claims and 18 came back. Its target is 1%. What should it do first?',
        o: ['Nothing: 2% is normal', 'Sort the returns by cause and fix the biggest', 'Send fewer claims', 'Change its review body'], a: 1,
        why: 'The return rate is 2%, double the target. Find the causes (eligibility, missing diagnoses, rules) and fix the biggest at the root.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sakura’s board sees: check-up rate 74% (target 80%), guidance completion 30% (target 35%), generic share 84.2% (target 80%). Pick the two most useful actions for next year and give the number each must reach, in 3–4 sentences.',
      hint: 'Work out how many more people are needed to hit each target, and who is hardest to reach.',
      solution: 'Check-ups: 80% of 8,000 is 6,400, so we need 480 more people than this year’s 5,920; most of the gap is dependants, so offer check-ups at local clinics and send personal reminders. Guidance: 35% of 1,100 is 385, so 55 more people must finish; make sessions shorter and online, and follow up after the first one. Generics are already above target, so we keep the reminder letters and spend effort elsewhere.',
      lang: 'notes'
    }
  }
});
