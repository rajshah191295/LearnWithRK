/* OWASP Top 10 Hands-on track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples. Legal notes are general education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pentest-triage': {
    quiz: [
      { q: 'A report lists 8 findings and go-live is in 10 days. What should decide the fix order?', o: ['The order in the report', 'Severity, adjusted for context such as exposure and the data at risk', 'Whichever fix is quickest', 'The finding the assessor wrote the most about'], a: 1,
        why: 'Severity gives the first ranking; context (public or internal, what data, how easy) adjusts it. In the lesson, F1 SQL injection went first.' },
      { q: 'What is a WAF “virtual patch” good for?', o: ['A permanent replacement for fixing code', 'Hiding findings from the client', 'Buying time by blocking known attacks until the code fix ships', 'Making the retest unnecessary'], a: 2,
        why: 'A WAF rule can block the known payloads, but attackers find variants. It is a stopgap, not a fix.' },
      { q: 'After fixing F1, a code search finds 3 more concatenated queries. Why does that matter?', o: ['Assessors sample, so one finding often means the same pattern elsewhere', 'It does not, they were not in the report', 'It means the assessment failed', 'It proves the WAF works'], a: 0,
        why: 'Fixing the pattern (and adding a SAST rule) removes the whole class, not just the one URL in the report.' },
      { q: 'In the lesson’s plan, how many findings had to be fixed before go-live?', o: ['1', '8', '3', '4'], a: 3,
        why: 'The critical and the three high findings (F1–F4) blocked go-live. Three medium went to sprint 1, one low to the backlog with a date.' }
    ],
    tryit: {
      task: '<b>Build the plan.</b> Given the lesson’s 8 findings as (id, severity) pairs, print them sorted by severity and count how many land in each bucket: before go-live (critical, high), sprint 1 (medium), backlog (low).',
      hint: 'A RANK dict sorts; a PLAN dict maps severity to bucket; collections.Counter counts.',
      solution: [
        'from collections import Counter',
        'F = [("F6", "medium"), ("F2", "high"), ("F8", "low"), ("F1", "critical"),',
        '     ("F5", "medium"), ("F3", "high"), ("F7", "medium"), ("F4", "high")]',
        'RANK = {"critical": 0, "high": 1, "medium": 2, "low": 3}',
        'PLAN = {"critical": "before go-live", "high": "before go-live", "medium": "sprint 1", "low": "backlog"}',
        'for fid, sev in sorted(F, key=lambda f: (RANK[f[1]], f[0])):',
        '    print(fid, sev, "->", PLAN[sev])',
        'print(Counter(PLAN[s] for _, s in F))',
        '# before go-live: 4, sprint 1: 3, backlog: 1'
      ].join('\n'),
      lang: 'python'
    }
  },
  'incident-response': {
    quiz: [
      { q: 'An injection attack is confirmed at 02:25. What comes first?', o: ['Write the customer notice', 'Contain: switch off or block the endpoint, rotate exposed credentials, preserve logs', 'Rewrite the whole module', 'Wait until Monday to involve the team'], a: 1,
        why: 'Containment stops further damage. Preserving logs keeps the evidence you need to scope the incident.' },
      { q: 'Four malicious requests returned 1,200, 800, 0 and 450 rows. How many records were possibly exposed?', o: ['2,450', '2,000', '1,200', '3,250'], a: 0,
        why: '1,200 + 800 + 0 + 450 = 2,450. Scope comes from counting the evidence, not from guessing.' },
      { q: 'In Japan, who receives reports of personal-data leaks caused by attacks?', o: ['The police only', 'The Ministry of Finance', 'The Personal Information Protection Commission (PPC)', 'No one, if the company fixes the bug'], a: 2,
        why: 'Under the Act on the Protection of Personal Information, such leaks are reported to the PPC and the affected people are told. Check the official PPC guidance for current rules.' },
      { q: 'What makes a post-incident review “blameless”?', o: ['No one writes anything down', 'The person who wrote the bug is named publicly', 'Only managers attend', 'It looks for system causes and owned actions, not culprits'], a: 3,
        why: 'People share facts openly when they are not afraid of blame. The output is actions with owners and dates.' }
    ],
    tryit: {
      task: '<b>Scope from logs.</b> Given log entries as dicts with "path", "query" and "rows", sum the rows of entries whose query contains "UNION SELECT" (case-insensitive) and print the count and the first and last time seen.',
      hint: 'Filter with "union select" in e["query"].lower(); keep the times in a list.',
      solution: [
        'LOG = [',
        '    {"t": "02:01", "query": "tokyo", "rows": 12},',
        '    {"t": "02:04", "query": "x\' UNION SELECT name, email, phone ...", "rows": 1200},',
        '    {"t": "02:06", "query": "x\' union select name, email, phone ...", "rows": 800},',
        '    {"t": "02:07", "query": "x\' UNION SELECT card_no ...", "rows": 0},',
        '    {"t": "02:09", "query": "x\' UNION SELECT name, email, phone ...", "rows": 450},',
        ']',
        'bad = [e for e in LOG if "union select" in e["query"].lower()]',
        'print(sum(e["rows"] for e in bad))     # 2450',
        'print(bad[0]["t"], "to", bad[-1]["t"])  # 02:04 to 02:09'
      ].join('\n'),
      lang: 'python'
    }
  },
  'secure-pipeline': {
    quiz: [
      { q: 'What is the main benefit of running SAST on every pull request?', o: ['It replaces code review', 'It finds every access-control bug', 'It makes the build faster', 'Issues are found while the developer still has the code in mind, so fixes are small'], a: 3,
        why: 'Feedback in the pull request is cheap to act on. The same issue found weeks later costs much more time.' },
      { q: 'A secret API key was committed. What must happen besides removing it from the code?', o: ['Rotate (replace) the key, because it may already be copied', 'Nothing else', 'Rename the variable', 'Make the repository private'], a: 0,
        why: 'Once pushed, a secret may be in clones, caches and logs. Only rotating it makes the old value useless.' },
      { q: 'Which gate rule matches the lesson?', o: ['Block on every finding', 'Block on nothing; only report', 'Block on critical and high; medium and low become tickets with due dates', 'Block only on findings from the external assessment'], a: 2,
        why: 'A clear, narrow blocking rule is accepted by teams. In the lesson, 4 findings blocked and 8 became tickets.' },
      { q: 'What do automated scanners usually miss?', o: ['Outdated libraries', 'Design flaws and access-control logic', 'Committed secrets', 'Missing security headers'], a: 1,
        why: 'Tools see patterns, not intent. Threat models, reviews and security champions cover logic and design.' }
    ],
    tryit: {
      task: '<b>Write the gate.</b> Given FINDINGS as a dict of stage to list of severities (as in the lesson), print how many findings block the release and how many become tickets, and exit with code 1 if anything blocks.',
      hint: 'Flatten the lists, count those in {"critical", "high"}, and use sys.exit(1) to fail a CI job.',
      solution: [
        'import sys',
        'FINDINGS = {"secrets": ["critical"], "sast": ["high"] + ["medium"] * 5,',
        '            "deps": ["critical", "low", "low"], "dast": ["high", "medium"]}',
        'BLOCK = {"critical", "high"}',
        'allf = [v for vs in FINDINGS.values() for v in vs]',
        'blocking = sum(v in BLOCK for v in allf)',
        'print(blocking, "block,", len(allf) - blocking, "tickets")   # 4 block, 8 tickets',
        'if blocking:',
        '    sys.exit(1)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
