/* Healthcare & Hospitals track — "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lesson data. People, companies and figures are fictional examples. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hc-coding': {
    quiz: [
      { q: 'What does an <b>ICD-10</b> code describe?', o: ['The price of a procedure', 'A diagnosis (disease or condition)', 'The hospital department', 'The patient’s insurer'], a: 1,
        why: 'ICD-10 is the WHO classification of diseases. Procedures and services use other codes (CPT/HCPCS in the US, fee-schedule items in Japan).' },
      { q: 'The stay was coded as 48,230 points. At ¥10 per point, what is the amount?', o: ['¥48,230', '¥4,823,000', '¥4,823', '¥482,300'], a: 3,
        why: '48,230 × ¥10 = ¥482,300. In Japan’s fee schedule, prices are set in points and 1 point = ¥10.' },
      { q: 'In Japan, what is <b>返戻</b> (henrei)?', o: ['A claim returned to the hospital to be corrected and resent', 'A refund to the patient', 'A reduction of one item that is simply not paid', 'An insurance card renewal'], a: 0,
        why: 'A returned claim must be fixed and sent again, so payment is delayed. A reduction (査定) means an item is not paid.' },
      { q: '54 of 1,800 claims were reduced or returned; 24 because the diagnosis did not support the item. What fixes the top cause best?', o: ['Send claims a week earlier', 'Hire more reviewers at the insurer', 'Check for a supporting diagnosis when the order is placed', 'Stop ordering those tests'], a: 2,
        why: 'The cause is upstream: the order was placed without a matching diagnosis. A check at order time fixes it before the claim is built.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Aozora General’s return rate rose from 2% to 3% in three months. You have two weeks. Write your plan in 5–6 lines.',
      hint: 'Break the number down before you act: by cause, department and month. Then fix the biggest cause where it starts.',
      solution: '1) Pull every reduced or returned claim for three months; tag cause, department, doctor and item. 2) Rank causes: here “diagnosis does not support the item” and “missing documentation” lead. 3) Check if a recent change explains the rise — a fee-schedule revision, a new code master, a new department. 4) Fix upstream: an order-time diagnosis check, documentation reminders before month end, a master update. 5) Track the rate weekly by cause and report back after one claim cycle.',
      lang: 'notes'
    }
  },
  'hc-privacy': {
    quiz: [
      { q: 'Under Japan’s APPI, how is health information treated?', o: ['Like any other personal data', 'As public information if the patient is famous', 'As special care-required personal information (要配慮個人情報)', 'It is outside the law'], a: 2,
        why: 'Medical history is special care-required personal information. Acquiring it generally needs consent, and stricter rules apply to sharing it.' },
      { q: 'The audit log shows 41 views in 2 days, 38 by the care team. How many need investigating?', o: ['3', '38', '41', 'None — all staff may look'], a: 0,
        why: '41 − 38 = 3 views by staff with no care role. Access must be based on need, and logs only help if they are reviewed.' },
      { q: 'What is <b>break-the-glass</b> access?', o: ['Physical entry to the server room', 'Emergency access to any record, with a reason, a log and a later review', 'Deleting a record after a breach', 'Turning off passwords at night'], a: 1,
        why: 'Strict access must not block care. Break-the-glass lets a clinician open a record in an emergency, but the access is logged and reviewed.' },
      { q: 'Which backup survives ransomware best?', o: ['A copy on the same server', 'An online backup on the hospital network', 'A copy on a staff PC', 'A disconnected (offline) backup whose restore is tested'], a: 3,
        why: 'Ransomware encrypts everything it can reach, including online backups. A disconnected copy with a tested restore is what brings the record back.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A small hospital asks you for its “top five” security actions for the electronic record this year. List them with one line of why.',
      hint: 'Think about how attackers got in during real hospital incidents, and how the hospital keeps caring while systems are down.',
      solution: '1) Patch and inventory internet-facing devices (VPN, remote access) — a common way in. 2) MFA for remote and admin access — stolen passwords alone should not be enough. 3) Segment the network so one PC cannot reach the record servers and backups. 4) Keep an offline backup and test a full restore yearly — recovery takes days, not months. 5) Write and drill downtime procedures (paper forms, printed patient and medicine lists) — care must continue. Also: review audit logs monthly.',
      lang: 'notes'
    }
  },
  'hc-ai': {
    quiz: [
      { q: 'The alert caught 40 of 50 real cases. What is its <b>sensitivity</b>?', o: ['17%', '50%', '80%', '98%'], a: 2,
        why: 'Sensitivity = caught ÷ real cases = 40 ÷ 50 = 80%.' },
      { q: 'It fired 240 times to catch those 40. What is the <b>PPV</b>?', o: ['About 17%', 'About 80%', 'About 40%', 'About 5%'], a: 0,
        why: 'PPV = caught ÷ alerts = 40 ÷ 240 ≈ 17%. For every real catch, nurses check 5 false alarms.' },
      { q: 'Raising the threshold cut alerts to 100 and catches to 30. What changed?', o: ['Both sensitivity and PPV went up', 'Fewer alerts and a higher PPV, but lower sensitivity', 'Nothing important', 'Sensitivity rose to 100%'], a: 1,
        why: 'Sensitivity fell to 30 ÷ 50 = 60%, PPV rose to 30 ÷ 100 = 30%, and alerts fell from 8.0 to 3.3 a day. Every threshold is a trade-off.' },
      { q: 'A model reached 80% sensitivity where it was trained but 62% at Aozora General. What is the best response?', o: ['Use it anyway; 62% is fine', 'Blame the nurses', 'Ask the vendor for a new logo', 'Validate locally, understand the gap, and monitor before relying on it'], a: 3,
        why: 'Different patients, devices and practice cause drift. Validate on local data (overall and by subgroup) and keep monitoring after go-live.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor offers Aozora General an AI sepsis alert “with 95% accuracy”. Write the five questions you would ask before saying yes.',
      hint: 'Accuracy can hide almost everything. Think of sensitivity, PPV, alert volume, local data, rules and responsibility.',
      solution: '1) What are the sensitivity and PPV, and how many alerts per ward per day would we get? 2) Has it been validated on data like ours — and will you run a silent local test first? 3) How does it perform by age, sex and ward? 4) Is it approved as a medical device for this use (Japan: プログラム医療機器), and who is responsible for monitoring drift? 5) Where does the alert appear in the workflow, who answers it, and how is the response recorded?',
      lang: 'notes'
    }
  }
});
