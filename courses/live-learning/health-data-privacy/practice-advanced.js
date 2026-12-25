/* Healthcare Data & Privacy track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hdp-japan-rules': {
    quiz: [
      { q: 'Which route can NOT be used to give 要配慮個人情報 to a third party under the APPI?', o: ['The person’s consent', 'An exception such as a legal requirement', 'The opt-out route', 'Turning it into properly anonymised information first'], a: 2,
        why: 'The opt-out route (share unless people object) is excluded for special care-required personal information.' },
      { q: 'A clinic finds that one patient’s test result may have leaked. What must it do?', o: ['Nothing, it is only one person', 'Report to the PPC and tell the patient', 'Only fix the bug', 'Wait until 1,000 people are affected'], a: 1,
        why: 'Leaks, or possible leaks, of special care-required personal information are reportable regardless of how many people are affected.' },
      { q: 'What is 仮名加工情報 mainly for?', o: ['In-house analysis, including new purposes', 'Selling to data brokers', 'Publishing on the web', 'Sending to patients'], a: 0,
        why: 'Pseudonymised information can be used for new purposes inside the company, but in principle not given to third parties.' },
      { q: 'Under the Next-Generation Medical Infrastructure Act, who makes the anonymised medical data?', o: ['Each pharma company itself', 'The patient', 'The PPC', 'Government-certified producers'], a: 3,
        why: 'Hospitals send records to certified producers, after telling patients, who can refuse. The producers make the data for research users.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A health-tech startup wants patient records from three hospitals to build a risk model, and asks you which legal route to use. List three possible routes and one downside of each.',
      hint: 'Think about consent, processed forms, and the special law.',
      solution: '1. Consent from each patient: clear and strong, but slow and reaches few patients.\n2. Anonymised information made by the hospitals: shareable, but less detail and each hospital must process it properly.\n3. Data from a certified producer under the Next-Generation Medical Infrastructure Act: built for this, with patient notice and a right to refuse, but it takes time and money, and the startup must meet the producer’s conditions.\nAlso: never the opt-out route, and the startup may not try to re-identify anyone.',
      lang: 'notes'
    }
  },
  'hdp-ransomware': {
    quiz: [
      { q: 'What is the very first priority when ransomware hits a hospital?', o: ['Pay quickly to restore care', 'Wipe all machines', 'Contain: isolate networks, keep evidence, switch to paper', 'Post on social media'], a: 2,
        why: 'Contain first to stop the spread, keep logs for the investigation, and use downtime procedures so care continues.' },
      { q: 'In the lesson, systems came back on days 6, 4, 5, 9 and 12. When were all systems back?', o: ['Day 12', 'Day 6', 'Day 9', 'Day 30'], a: 0,
        why: 'The slowest system, billing, came back on day 12. Three of five were back within a week.' },
      { q: 'Why did the hospital recover in days, not months?', o: ['It paid the ransom', 'Its backups were offline, out of the attacker’s reach', 'The attacker gave up', 'The systems were on paper already'], a: 1,
        why: 'Offline or immutable backups survive the attack. Hospitals without usable backups have needed months.' },
      { q: 'What is “double extortion”?', o: ['Two ransom notes', 'Attacking two hospitals', 'Asking for payment twice a year', 'Copying data out before encrypting, then threatening to publish it'], a: 3,
        why: 'It turns an outage into a data breach too, which is why reporting and patient notice are needed.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a one-page outline for a ransomware drill at a 300-bed hospital: who joins, what scenario, and three things you will measure.',
      hint: 'Include clinicians, not just IT. Measure time and whether paper procedures work.',
      solution: 'Who: IT and security, ward and outpatient leads, pharmacy, lab, management, privacy officer, communications.\nScenario: Saturday night, EHR and lab systems encrypted via an unpatched VPN box; attackers claim to have patient data.\nMeasure: (1) time to isolate the network, (2) time until paper ordering works on every ward, (3) time to draft the preliminary report to the PPC. Also test one full restore from the offline backup.',
      lang: 'notes'
    }
  },
  'hdp-ai-safeguards': {
    quiz: [
      { q: 'A nurse pastes a patient note into a public chatbot. What is the main problem?', o: ['The answer may be slow', 'The data has left the hospital to a tool that may keep it', 'Chatbots cannot read Japanese', 'Nothing, if the note is short'], a: 1,
        why: 'Public tools may store inputs, use them for training or process them abroad. Offer an approved tool instead.' },
      { q: 'What does federated learning move between hospitals?', o: ['Patient records', 'Backups', 'Model updates, not records', 'Consent forms'], a: 2,
        why: 'The model goes to each site and learns there; only updates come back. It is often combined with other safeguards.' },
      { q: 'Group A: 460 of 500 correct. Group B: 78 of 100. What do you conclude?', o: ['The model is worse for group B (78% vs 92%), so test and fix before launch', 'Both are fine', 'Group B has more errors in total', 'Accuracy cannot be compared'], a: 0,
        why: 'Per-group accuracy shows an unfair model. Under-recorded groups often get worse results.' },
      { q: 'What does differential privacy do?', o: ['Encrypts the database', 'Deletes old records', 'Removes names only', 'Adds calibrated noise so one person barely changes any result'], a: 3,
        why: 'Each answer is slightly noisy, so trends stay useful but no single patient can be picked out from the results.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draft five rules for a clinic’s policy on generative AI tools used by staff.',
      hint: 'Cover which tools, what data, where it goes, and who checks the output.',
      solution: '1. Use only tools approved and contracted by the clinic.\n2. The contract says inputs are not used to train the vendor’s models, and states where data is stored.\n3. No patient identifiers in tools that are not approved for patient data.\n4. A clinician reviews every AI-written note or letter before it enters the record or is sent.\n5. Tell patients when an AI scribe records the visit, and delete audio after the note is approved.',
      lang: 'notes'
    }
  }
});
