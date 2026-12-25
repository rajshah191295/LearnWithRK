/* Pharmaceuticals track: "Check yourself" quizzes and "What would you do?" tasks for the Real-world lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. Japan rules as of 2026. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ph-case-dblock': {
    quiz: [
      { q: 'Of the 12 weeks from last visit to lock, which part was the biggest?',
        o: ['Late data entry', 'Coding and reconciliation', 'Open queries', 'Review and sign-off'], a: 2,
        why: 'Open queries took 5 of the 12 weeks, because they piled up during the trial and were worked at the end.' },
      { q: 'Open queries at the last visit fell from 4,000 to 900. By how much, in percent?',
        o: ['About 78%', 'About 23%', 'About 44%', '3,100%'], a: 0,
        why: '(4,000 − 900) ÷ 4,000 = 3,100 ÷ 4,000 = 77.5%, about 78%.' },
      { q: 'What does risk-based monitoring change?',
        o: ['It stops all site visits', 'It removes edit checks', 'It checks only the final data', 'It checks all critical data fully and samples the rest'], a: 3,
        why: 'Monitoring effort goes where it matters most for patient safety and the main result, instead of checking every field equally.' },
      { q: 'Why did the team change the process before buying a new tool?',
        o: ['Tools are not allowed in GCP', 'The delay came from when the work happened, not from the tool', 'New tools need no validation', 'The client had no budget at all'], a: 1,
        why: 'Batch checks and end-of-trial reconciliation caused the pile-up. Doing the work continuously fixed it with the existing EDC.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> After the pilot, review and sign-off still takes 2 of the 6 weeks. Suggest two ways to cut it to 1 week without lowering quality.',
      hint: 'What could be prepared and agreed before the data is locked?',
      solution: '1) Prepare and test the analysis programs and tables on blinded data during the trial, so sign-off checks only final runs.\n2) Agree the lock checklist, owners and sign-off order in advance, and run review meetings in the final weeks instead of after the last query closes.\nKeep the same lock checks and audit trail, and measure the error rate after lock to show quality held.',
      lang: 'notes'
    }
  },
  'ph-japan': {
    quiz: [
      { q: 'A patient under 70 gets a ¥10,000 prescription. How much do they usually pay at the counter?',
        o: ['¥1,000', '¥2,000', '¥7,000', '¥3,000'], a: 3,
        why: 'Most people under 70 pay 30%, so ¥3,000; insurance pays the other ¥7,000. A monthly cap limits very high costs.' },
      { q: 'HP-101 keeps selling 1 million packs a year while its price falls from ¥10,000 to ¥8,847. What happens to sales?',
        o: ['They fall by about 12%', 'They stay the same', 'They rise', 'They fall by about 4%'], a: 0,
        why: 'Sales go from ¥10.0bn to about ¥8.8bn, about −12% after three yearly revisions of about −4% each.' },
      { q: 'What is “drug loss” in Japan?',
        o: ['Stolen medicines in the supply chain', 'A drug approved in Japan years after the US or EU', 'A drug approved abroad that is never developed for Japan', 'A drug that loses its NHI listing'], a: 2,
        why: 'Drug lag is a late arrival; drug loss means the drug does not come to Japan at all.' },
      { q: 'Which approach helps most to avoid drug lag?',
        o: ['Waiting for US approval before planning Japan', 'Joining global trials early and filing at the same time', 'Launching at a higher list price', 'Skipping the NHI listing'], a: 1,
        why: 'Including Japanese patients in global trials allows filing in Japan alongside other regions.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A foreign biotech partner forecasts flat Japan sales of ¥5bn a year for five years. Write three comments on what their forecast is missing.',
      hint: 'Think about yearly price revisions, generics after the patent and the launch timing.',
      solution: '1) Prices: NHI prices are revised every year and usually fall; build in yearly cuts unless the drug qualifies for a premium that keeps its price.\n2) Volume: model the uptake curve after launch and any new indications; flat from year 1 is unlikely.\n3) Exclusivity: check when patents and the re-examination period end; after that, generics can take most of the volume quickly.\nAlso: allow for the time from approval to NHI listing, and for the copay and channel structure (wholesalers, MRs).',
      lang: 'notes'
    }
  },
  'ph-excursion': {
    quiz: [
      { q: 'A logger records every 30 minutes; 6 readings are above 8 °C. How long was the excursion?',
        o: ['6 hours', '3 hours', '30 minutes', '1.5 hours'], a: 1,
        why: '6 readings × 30 minutes = 3 hours above 8 °C.' },
      { q: 'What is the first thing to do with the shipment?',
        o: ['Ship it to the pharmacies quickly', 'Destroy it to be safe', 'Quarantine it: block it, but keep it at 2–8 °C', 'Return it to the carrier'], a: 2,
        why: 'Quarantine keeps it from use while the facts are checked, and keeps the evidence and the chance to release good stock.' },
      { q: 'Stability data allows 24 hours at ≤ 25 °C. The lot used 2 hours earlier and 3 hours now. How many hours are left?',
        o: ['21', '22', '5', '19'], a: 3,
        why: '24 − (2 + 3) = 19 hours. Excursion time adds up over the product’s life.' },
      { q: 'Who should make the release decision?',
        o: ['QA, using the data and with a written reason', 'The sales team, because patients are waiting', 'The truck driver', 'The carrier’s manager'], a: 0,
        why: 'Release is a quality decision. It is made by QA (and the MAH for release to the market), based on data, and recorded.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Same alert, but this time the logger file is incomplete: 2 hours of readings are missing in the middle of the trip. Write your decision and the next steps.',
      hint: 'Can you show the product stayed within its proven limits if you do not know the temperature?',
      solution: 'Decision: the excursion cannot be shown to be within the proven limits, so QA should reject the stock (or keep it quarantined until reliable data is found, for example a second logger).\nNext steps: record the deviation; ask the carrier for the truck’s own temperature records; check other shipments on the same truck and route.\nRoot cause and CAPA: why data was missing (battery, logger fault, setup); actions such as two loggers on high-value shipments and checks before departure.',
      lang: 'notes'
    }
  }
});
