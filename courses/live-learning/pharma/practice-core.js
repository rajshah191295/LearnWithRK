/* Pharmaceuticals track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons (Hoshi Pharma, HP-101, HP-205). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ph-money': {
    quiz: [
      { q: 'Hoshi Pharma has revenue of ¥600bn and spends ¥120bn on R&D. What share of revenue goes to R&D?',
        o: ['12%', '20%', '25%', '5%'], a: 1,
        why: '120 ÷ 600 = 20%. That is one of the highest R&D shares of any industry, because new drugs pay for long and risky research.' },
      { q: 'A patent is filed in year 0 and the drug is approved in year 11. Without any extension, how many years of patent life are left on the market?',
        o: ['20 years', '11 years', '9 years', '5 years'], a: 2,
        why: 'Patent life is 20 years from filing, not from launch. 20 − 11 = 9 years left on the market.' },
      { q: 'How is a generic usually approved without repeating large trials?',
        o: ['It shows bioequivalence: the same levels in the blood as the original', 'It runs a smaller Phase III trial', 'It copies the original’s label and needs no data', 'It is approved automatically when the patent ends'], a: 0,
        why: 'A generic has the same active ingredient, strength and form, and proves bioequivalence. The original’s efficacy and safety data then apply.' },
      { q: 'In Japan, who sets the price at which a reimbursed drug is paid back?',
        o: ['Each hospital negotiates its own price', 'The drug company sets it freely', 'The wholesaler', 'The government, through the NHI price list'], a: 3,
        why: 'The NHI price list (薬価基準) sets one list price per reimbursed drug, and it is revised regularly, usually downward.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> HP-101 sells ¥240bn a year and loses exclusivity in two years. Its sales are expected to fall about 80% within two years after that. Hoshi Pharma’s revenue is ¥600bn. Write three lines for the CFO: the size of the gap, and two ways to fill it.',
      hint: 'Work out 80% of ¥240bn, then compare it with total revenue. Think of new launches and of deals with other companies.',
      solution: 'Gap: about ¥192bn a year (80% of ¥240bn), or 32% of today’s revenue.\nOption 1: speed up the pipeline drugs that can launch before or soon after the cliff (for example, file in Japan, the US and the EU at the same time).\nOption 2: license or buy late-stage drugs from other companies to add revenue quickly.\nAlso: plan costs for the lower revenue, and consider an authorised generic to keep part of the volume.',
      lang: 'notes'
    }
  },
  'ph-pipeline': {
    quiz: [
      { q: 'Which phase is usually the first real test of whether a drug works in patients?',
        o: ['Phase I', 'Phase II', 'Phase III', 'Preclinical'], a: 1,
        why: 'Phase II treats a few hundred patients to see if the drug works and to choose a dose. Phase I is mainly about safety and dose in a small group.' },
      { q: 'HP-205 had 60 people in Phase I and 2,400 in Phase III. How many times bigger is Phase III?',
        o: ['4 times', '24 times', '400 times', '40 times'], a: 3,
        why: '2,400 ÷ 60 = 40. Later phases need many more patients to confirm the benefit and find rarer side effects.' },
      { q: 'In Japan, which body reviews a new drug application?',
        o: ['PMDA reviews; the health ministry (MHLW) approves', 'The FDA', 'Each prefecture', 'The NHI price council'], a: 0,
        why: 'PMDA carries out the scientific review and MHLW grants the approval. Pricing is a separate step after approval.' },
      { q: 'Why does work on a drug continue after it is approved?',
        o: ['Only to find new markets', 'Because Phase III always continues', 'Rare side effects only show up in large, real-world use', 'It does not: the file is closed at approval'], a: 2,
        why: 'Trials have thousands of patients; real use has millions. Pharmacovigilance and post-marketing studies watch safety for as long as the drug is sold.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new team member asks which IT systems are used at each stage of the pipeline. Make a short list: one line per stage, from discovery to post-marketing, with the main system or data.',
      hint: 'Think of lab notebooks, trial databases, regulatory submissions and the safety database.',
      solution: 'Discovery: electronic lab notebook (ELN), compound and assay data.\nPreclinical: LIMS and study reports, under GLP.\nPhase I–III: CTMS (trial plan), EDC (patient data), IRT (randomisation and drug supply).\nReview: RIM and eCTD publishing for the dossier.\nPost-marketing: safety database for adverse events; ERP and MES for supply.',
      lang: 'notes'
    }
  },
  'ph-attrition': {
    quiz: [
      { q: 'Out of 100 candidates that enter Phase I, 8 are approved. What is the overall success rate?',
        o: ['92%', '8%', '50%', '12.5%'], a: 1,
        why: '8 ÷ 100 = 8%. 92% is the failure rate; 12.5 is 100 ÷ 8, the number of candidates needed per approval.' },
      { q: 'At which step do most candidates fail in the lesson’s funnel?',
        o: ['Phase I → Phase II', 'Filing → approval', 'Phase III → filing', 'Phase II → Phase III'], a: 3,
        why: 'Only 15 of 50 (30%) pass Phase II. It is the first real test of efficacy, which is why it is called the valley of death.' },
      { q: 'Total clinical spend is $2,077 million for 8 approved drugs. About how much is that per approved drug?',
        o: ['About $260 million', 'About $82 million', 'About $2,077 million', 'About $656 million'], a: 0,
        why: '2,077 ÷ 8 ≈ 260. The failures are included, which is why the cost per approved drug is so high.' },
      { q: 'Which lever lowers the cost per approved drug the most?',
        o: ['Running Phase III in more countries', 'Raising the drug price', 'Stopping weak candidates early, before Phase III', 'Filing faster after Phase III'], a: 2,
        why: 'Phase III is the most expensive stage. Failing in Phase I or II costs far less, so better early decisions save the most money.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A biomarker could raise the Phase II → III pass rate from 30% to 45% (from 50 candidates in Phase II), and the later rates stay the same (60% then 8 of 9). How many drugs would now be approved out of 100? Show the steps.',
      hint: 'Multiply step by step: 50 × 45%, then × 60%, then × 8/9. Round at the end.',
      solution: 'Phase III: 50 × 45% = 22.5 candidates.\nFiled: 22.5 × 60% = 13.5.\nApproved: 13.5 × 8/9 = 12.\nSo about 12 approvals instead of 8: the same spend in Phase I and II yields 50% more medicines, though Phase III spend also rises because more trials run.',
      lang: 'notes'
    }
  }
});
