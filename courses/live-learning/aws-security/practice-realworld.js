/* Cloud Security on AWS track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples; prices are example prices. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'key-leak-incident': {
    quiz: [
      { q: 'GuardDuty alerts that a leaked key is in use. What is the first action?', o: ['Delete the IAM user so the key disappears', 'Post in the team channel and wait for the morning', 'Deactivate the key and block the identity, keeping it for evidence', 'Rotate every password in the company'], a: 2,
        why: 'Contain first. Deactivating stops use immediately but keeps the key ID and user for the investigation.' },
      { q: 'In the lesson, how long did it take from the leak to the alert?', o: ['6 minutes', '14 minutes', '25 minutes', '39 minutes'], a: 1,
        why: 'The key leaked at T+0 and GuardDuty paged on-call at T+14: time to detect was 14 minutes.' },
      { q: 'The leaked key is deactivated. Why is the incident not over?', o: ['The attacker created backup-admin with its own access key', 'Deactivated keys reactivate after 24 hours', 'CloudTrail stops logging after an incident', 'GuardDuty must be turned off and on again'], a: 0,
        why: 'Attackers create persistence. Search CloudTrail by the key ID and remove every user, key and role it created.' },
      { q: 'Twenty instances ran for 30 minutes at an example price of $2.40 per hour. What did the mining cost?', o: ['$48', '$2.40', '$1,152', '$24'], a: 3,
        why: '20 × $2.40 × 0.5 h = $24. The same servers running for 45 days would cost $51,840: speed matters.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given a list of CloudTrail events, write a function that returns everything a given access key ID did, and a second list of <b>persistence</b> actions (CreateUser, CreateAccessKey, CreateRole, AttachUserPolicy) to undo.',
      hint: 'Filter by the key ID field first, then keep event names that are in a set of persistence actions.',
      solution: 'EVENTS = [  # time, accessKeyId, eventName, target\n    ("T+6", "AKIAEXAMPLE7Q", "GetCallerIdentity", None),\n    ("T+9", "AKIAEXAMPLE7Q", "RunInstances", "20 x large"),\n    ("T+11", "AKIAEXAMPLE7Q", "CreateUser", "backup-admin"),\n    ("T+11", "AKIAEXAMPLE7Q", "CreateAccessKey", "backup-admin"),\n    ("T+12", "AKIAOTHERKEY01", "ListBuckets", None),\n]\nPERSIST = {"CreateUser", "CreateAccessKey", "CreateRole", "AttachUserPolicy"}\n\ndef trace(key_id):\n    did = [e for e in EVENTS if e[1] == key_id]\n    undo = [(e[2], e[3]) for e in did if e[2] in PERSIST]\n    return did, undo\n\ndid, undo = trace("AKIAEXAMPLE7Q")\nprint(len(did))  # 4\nprint(undo)      # [(\'CreateUser\', \'backup-admin\'), (\'CreateAccessKey\', \'backup-admin\')]',
      lang: 'python'
    }
  },
  'jp-compliance': {
    quiz: [
      { q: 'Which source do Japanese banks widely use for computer system security guidelines?', o: ['ISMAP', 'FISC security guidelines', 'PCI DSS', 'The AWS Well-Architected Framework'], a: 1,
        why: 'FISC (Center for Financial Industry Information Systems) publishes security guidelines widely used by Japanese financial institutions. ISMAP is for government cloud procurement.' },
      { q: 'The bank requires that data stays in Japan. Which control in the lesson meets it?', o: ['KMS customer managed keys', 'Amazon Inspector', 'An SCP that allows only the Tokyo and Osaka regions', 'AWS Artifact reports'], a: 2,
        why: 'A region-deny SCP stops resources being created outside Tokyo and Osaka. Cross-region features such as replication still need checking.' },
      { q: 'With 5 done, 2 in progress (half credit) and 1 gap out of 8, what is the coverage?', o: ['75%', '62.5%', '87.5%', '50%'], a: 0,
        why: '(5 × 1 + 2 × 0.5 + 1 × 0) ÷ 8 = 6 ÷ 8 = 75%.' },
      { q: 'The client asks for proof of AWS’s physical and infrastructure controls. Where do you get it?', o: ['From your own CloudTrail logs', 'From a GuardDuty report', 'You write it yourself from the AWS website', 'From AWS Artifact (AWS’s audit reports)'], a: 3,
        why: 'AWS Artifact provides AWS’s own audit reports such as SOC and ISO. They cover AWS’s side; you still evidence your own controls.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The bank adds two requirements: <b>MFA for all staff</b> (done) and <b>yearly penetration test</b> (gap). Add them to the lesson’s list, recompute coverage, and print the open items sorted with gaps first.',
      hint: 'Append two tuples, keep the same <code>SCORE</code>, and sort open items by their score (0 before 0.5).',
      solution: 'REQS = [\n    ("Bank", "Data stays in Japan", "SCP: Tokyo + Osaka only", "done"),\n    ("FISC", "Encrypt stored data", "KMS customer managed keys", "done"),\n    ("FISC", "Tamper-proof logs", "Org trail + Object Lock", "done"),\n    ("FISC", "Privileged access", "Identity Center + MFA", "done"),\n    ("FISC", "Disaster backup site", "Backups copied to Osaka", "in progress"),\n    ("APPI", "Leak reporting ready", "Runbook with PPC report", "in progress"),\n    ("Bank", "Patch and scan", "Inspector + patch baseline", "gap"),\n    ("FISC", "Provider evidence", "AWS Artifact reports", "done"),\n    ("Bank", "MFA for all staff", "Identity Center MFA policy", "done"),\n    ("Bank", "Yearly penetration test", "External test vendor", "gap"),\n]\nSCORE = {"done": 1.0, "in progress": 0.5, "gap": 0.0}\ncoverage = sum(SCORE[r[3]] for r in REQS) / len(REQS)\nprint(f"{coverage:.0%}")  # 70%\nopen_items = sorted((r for r in REQS if r[3] != "done"), key=lambda r: SCORE[r[3]])\nfor r in open_items:\n    print(r[3], "-", r[1])',
      lang: 'python'
    }
  },
  'findings-triage': {
    quiz: [
      { q: 'Why does the lesson multiply severity by exposure?', o: ['Because Security Hub requires it', 'A reachable issue is more urgent than the same issue no attacker can reach', 'To make every score an even number', 'Because exposed findings are cheaper to fix'], a: 1,
        why: 'Severity is generic; exposure turns it into risk in your environment. Internet-facing problems get attacked first.' },
      { q: 'What score does a HIGH finding exposed to the internet get, with HIGH = 7?', o: ['7', '9', '18', '14'], a: 3,
        why: '7 × 2 = 14, like the open SSH port on the bastion (F3).' },
      { q: 'With 7 days, why was F4 (3 days) skipped while F8 (1 day) was fixed?', o: ['After F5, 6 days were used; F4 would need 9, F8 fits in the last day', 'F8 has a higher score than F4', 'F4 is not a real risk', 'The client asked to skip F4'], a: 0,
        why: 'Greedy filling from the top: F4 did not fit in the remaining 1 day, so the next finding that fits, F8, was taken.' },
      { q: 'What must happen to F4 and F6, which were not fixed?', o: ['Suppress them in Security Hub so the score looks better', 'Delete them; they will be found again', 'Record them in a risk register with an owner, a date and a reason', 'Nothing until the next audit'], a: 2,
        why: 'Deferred risks are decisions. Write them down, give them an owner and a date, and agree them with the client.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Next sprint the team has <b>5 days</b>. Add a new finding <code>F9</code> (CRITICAL, exposed, 2 days) to the two deferred ones, F4 and F6, and run the same triage. Which are fixed, and what share of the remaining risk is removed?',
      hint: 'Reuse <code>score()</code> and the greedy loop; total is the sum of the three scores.',
      solution: 'FINDINGS = [("F4", "HIGH", False, 3), ("F6", "MEDIUM", False, 3), ("F9", "CRITICAL", True, 2)]\nWEIGHT = {"CRITICAL": 9, "HIGH": 7, "MEDIUM": 4, "LOW": 1}\n\ndef score(f):\n    return WEIGHT[f[1]] * (2 if f[2] else 1)\n\nranked = sorted(FINDINGS, key=lambda f: (-score(f), f[3]))\nBUDGET, used, fixed = 5, 0, []\nfor f in ranked:\n    if used + f[3] <= BUDGET:\n        used += f[3]\n        fixed.append(f[0])\ntotal = sum(score(f) for f in FINDINGS)               # 18 + 7 + 4 = 29\ngot = sum(score(f) for f in FINDINGS if f[0] in fixed)  # 18 + 7 = 25\nprint(fixed, used, round(100 * got / total))          # [\'F9\', \'F4\'] 5 86',
      lang: 'python'
    }
  }
});
