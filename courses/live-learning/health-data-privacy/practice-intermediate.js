/* Healthcare Data & Privacy track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hdp-consent': {
    quiz: [
      { q: 'Which use is usually covered by the clinic’s posted notice of purposes?', o: ['Training a vendor’s AI product', 'A referral letter to another hospital for the patient’s care', 'Sending health-food adverts', 'Selling records to a data broker'], a: 1,
        why: 'Routine care sharing, such as referrals, is part of treatment and covered by the notice unless the patient objects. The other uses are new purposes.' },
      { q: 'In the lesson, 10 patients were in the study group. How many could be exported?', o: ['10', '7', '5', '4'], a: 3,
        why: '7 said yes to research, 2 of them withdrew (5 left), and 1 more signed form v1, which did not mention AI. 4 remained.' },
      { q: 'Why did form v1 patients drop out of the AI study export?', o: ['Consent covers what the form said at the time, and v1 did not mention AI', 'Old forms expire after one year by law', 'v1 patients are too old', 'The export tool cannot read v1'], a: 0,
        why: 'Consent is only as wide as the scope it described. A new use, such as AI, may need re-consent from earlier patients.' },
      { q: 'Which is a sign of poor consent design?', o: ['One box per use', 'A clear way to withdraw in the portal', 'One pre-ticked box that bundles care, research and marketing', 'Saying that a “no” does not change care'], a: 2,
        why: 'Consent should be specific, informed and freely given. Bundled, pre-ticked consent is none of these.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design the fields of a consent register for a hospital that runs three studies. Then write the rule an export job must check before sending any record.',
      hint: 'Think: who, which scope, which form version, when, and withdrawal.',
      solution: 'Fields: patient token, study or scope ID, form version, date given, method (paper / portal), withdrawn date (empty if none), recorded by.\nExport rule: include a patient only if a row exists for this study’s scope, the form version covers the planned use, and withdrawn date is empty. Log every export with the count of included and excluded patients.',
      lang: 'notes'
    }
  },
  'hdp-k-anonymity': {
    quiz: [
      { q: 'How do you compute k for a table?', o: ['Count all the rows', 'Group rows by quasi-identifier values; k is the size of the smallest group', 'Count the distinct diagnoses', 'Divide rows by columns'], a: 1,
        why: 'k is the size of the smallest equivalence class. Every row then shares its quasi-identifiers with at least k − 1 others.' },
      { q: 'After suppression the smallest group had 2 rows. What is the worst-case chance of picking the right person?', o: ['10%', '25%', '33%', '50%'], a: 3,
        why: 'Risk is at most 1 / k. With k = 2, an attacker has up to a 50% chance in the smallest group.' },
      { q: 'All three women in their 50s in one group had depression. What property failed?', o: ['l-diversity', 'k-anonymity', 'Encryption', 'Consent'], a: 0,
        why: 'The group had k = 3 but only one sensitive value, so l = 1. Knowing someone is in that group reveals the diagnosis.' },
      { q: 'Which step is generalisation?', o: ['Deleting a rare row', 'Adding random noise to counts', 'Turning exact age 34 into the band 30–39', 'Encrypting the file'], a: 2,
        why: 'Generalisation replaces a value with a broader one. Deleting a rare row is suppression.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A table has groups of sizes 6, 4, 9 and 1 on age band + sex + area. The group of 4 all share the diagnosis “HIV”. What is k, what is l for that group, and what two fixes would you try?',
      hint: 'k is the smallest group; l counts different sensitive values in a group.',
      solution: 'k = 1 (the single row). The group of 4 has l = 1.\nFixes: suppress or merge the single row (for example a wider age band); release the diagnosis only as a broad category, or keep the table inside a secure workspace. Then measure k and l again.',
      lang: 'notes'
    }
  },
  'hdp-platform': {
    quiz: [
      { q: 'Why keep the pseudonymisation key in a separate vault run by another team?', o: ['It makes queries faster', 'Whoever holds the key can reverse the tokens, so it must be kept apart', 'The law forbids any keys', 'Tokens cannot be stored with keys for size reasons'], a: 1,
        why: 'Pseudonymised data is reversible with the key. Keeping it apart limits who can re-identify patients.' },
      { q: 'What happens in a secure workspace?', o: ['Analysts download extracts to their laptops', 'Data is deleted after one hour', 'Patients log in to see their records', 'Code runs next to the data and only checked results come out'], a: 3,
        why: 'Bringing the analyst to the data, not the data to the analyst, keeps copies from spreading.' },
      { q: 'In the KPI table, 18 of 20 datasets were pseudonymised. What is the KPI?', o: ['90%', '18%', '92%', '80%'], a: 0,
        why: '18 ÷ 20 = 90%. The other 2 datasets are the follow-up work.' },
      { q: 'Is pseudonymised data anonymous?', o: ['Yes, once names are replaced', 'Yes, if it is in the cloud', 'No, it is still personal data because it can be reversed', 'Only on weekends'], a: 2,
        why: 'Tokens can be mapped back to people with the key, so pseudonymised data is still personal data.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A hospital analyst asks for a CSV of all diabetic patients with names “to check data quality at home”. Using the platform in this lesson, reply with a safer way to meet the need.',
      hint: 'Which zone does the analyst need? Where should the work run?',
      solution: 'Decline the CSV. Data-quality checks can run on pseudonymised data in the secure workspace: same tokens, so records still join, and no names are needed. If a name is truly needed to fix an error, raise a ticket for the EHR team, who look it up under their own access rights, with the look-up logged.',
      lang: 'notes'
    }
  }
});
