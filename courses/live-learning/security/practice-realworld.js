/* Cybersecurity track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons
 * (incident response, threat modelling, secure code review, vulnerability triage). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sc-breach-case': {
    quiz: [
      {
        q: 'What is <b>dwell time</b>?',
        o: [
          'The time from the first malicious action until it is detected',
          'The time it takes to fix the bug',
          'How long the API key had been valid',
          'The time from the alert until the key is revoked'
        ],
        a: 0,
        why: 'In the lesson the first unknown call was at 02:55 and the alert at 09:40: 6 h 45 min of dwell time. The alert-to-revoke time (25 min) is the time to contain.'
      },
      {
        q: 'An alert shows a leaked key is being used right now. What should the responder do first?',
        o: [
          'Write the postmortem while memories are fresh',
          'Delete the old logs to make the search faster',
          'Revoke or rotate the key to contain the damage, then keep investigating',
          'Watch the attacker for a week to learn more'
        ],
        a: 2,
        why: 'Containment comes first: every minute the key works, more data can leave. Logs must be kept, because they prove the scope.'
      },
      {
        q: 'The unknown IP read 2,000, 3,000 and 3,500 rows, then got a 401. The trusted report server read 120 rows. How many rows were exposed?',
        o: ['8,620', '8,500', '3,500', '120'],
        a: 1,
        why: 'Only the calls from the unknown IP count: 2,000 + 3,000 + 3,500 = 8,500. The trusted report is normal traffic, and the 401 call read nothing.'
      },
      {
        q: 'Which postmortem action would have stopped this incident the earliest?',
        o: [
          'Longer passwords for staff',
          'A faster revoke runbook',
          'Bigger database servers',
          'Secret scanning that blocks pushes containing keys'
        ],
        a: 3,
        why: 'The chain started when the key was pushed at 02:10. Blocking that push means there is nothing to abuse, detect or contain.'
      }
    ],
    tryit: {
      task: 'Write <code>scope(log, trusted)</code>. Each event is a dict with <code>t</code> (minutes after midnight), <code>kind</code>, <code>ip</code> and <code>rows</code>. Return the first time an API call came from an untrusted IP, the dwell time until the <code>"alert"</code> event, and the total rows those calls read.',
      hint: 'Filter with <code>e["kind"] == "api" and e["ip"] not in trusted</code>. Use <code>min()</code> for the first time and <code>sum()</code> for rows. Find the alert with <code>next()</code>.',
      solution: [
        'def scope(log, trusted):',
        '    bad = [e for e in log',
        '           if e["kind"] == "api"',
        '           and e["ip"] not in trusted]',
        '    first = min(e["t"] for e in bad)',
        '    alert = next(e["t"] for e in log',
        '                 if e["kind"] == "alert")',
        '    rows = sum(e["rows"] for e in bad)',
        '    return first, alert - first, rows',
        '',
        'def ev(t, kind, ip="", rows=0):',
        '    return {"t": t, "kind": kind,',
        '            "ip": ip, "rows": rows}',
        '',
        'X = "203.0.113.50"',
        'LOG = [ev(90, "api", "10.0.4.7", 120),',
        '       ev(175, "api", X, 2000),',
        '       ev(260, "api", X, 3000),',
        '       ev(425, "api", X, 3500),',
        '       ev(580, "alert")]',
        'print(scope(LOG, {"10.0.4.7"}))',
        '# (175, 405, 8500)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sc-threat-modeling': {
    quiz: [
      {
        q: 'In STRIDE, what does the <b>I</b> stand for?',
        o: ['Injection', 'Information disclosure', 'Integrity', 'Identity'],
        a: 1,
        why: 'Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege.'
      },
      {
        q: 'The reset page says “No account uses that email.” Which threat is this, and what is the fix?',
        o: [
          'Information disclosure: show the same reply for every email',
          'Spoofing: add MFA to the reset page',
          'Denial of service: rate-limit the page',
          'Tampering: sign every reset email'
        ],
        a: 0,
        why: 'The reply tells an outsider which emails have accounts. The same message for every address removes that signal.'
      },
      {
        q: 'A threat has likelihood 4 and impact 3. With the rule “score ≥ 10 is high”, what is its score and band?',
        o: ['7, medium', '12, medium', '7, low', '12, high'],
        a: 3,
        why: 'Risk is likelihood × impact: 4 × 3 = 12, which is at least 10, so it must be fixed before launch, like the email flood in the lesson.'
      },
      {
        q: 'The high risks need 7 days of work but the sprint has only 5. What is a sound decision?',
        o: [
          'Launch anyway and fix them later without telling anyone',
          'Lower the scores until the work fits',
          'Move the launch or cut scope, and record the decision with owners',
          'Delete the threats from the table'
        ],
        a: 2,
        why: 'The numbers make the trade-off visible. Changing the date or scope is a real choice; editing the scores only hides the risk.'
      }
    ],
    tryit: {
      task: 'Write <code>plan(threats, high, days)</code>. Each threat is <code>(letter, name, likelihood, impact, cost_days)</code>. Return the names that must be fixed (score ≥ <code>high</code>), highest score first, their total cost, and whether it fits in <code>days</code>.',
      hint: 'Score with <code>t[2] * t[3]</code>. Sort with <code>key=</code> and <code>reverse=True</code>, filter, then <code>sum()</code> the costs.',
      solution: [
        'def plan(threats, high, days):',
        '    score = lambda t: t[2] * t[3]',
        '    ranked = sorted(threats, key=score,',
        '                    reverse=True)',
        '    must = [t for t in ranked',
        '            if score(t) >= high]',
        '    cost = sum(t[4] for t in must)',
        '    names = [t[1] for t in must]',
        '    return names, cost, cost <= days',
        '',
        'T = [("S", "token guessed", 3, 5, 1),',
        '     ("T", "link host forged", 2, 4, 1),',
        '     ("R", "no reset audit", 3, 2, 1),',
        '     ("I", "account enum", 5, 2, 1),',
        '     ("D", "email flood", 4, 3, 3),',
        '     ("E", "token reuse", 1, 5, 2)]',
        'print(plan(T, 10, 5))',
        '# ([\'token guessed\', \'email flood\',',
        '#   \'account enum\'], 5, True)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sc-secure-review': {
    quiz: [
      {
        q: 'Which change fixes the <b>access control</b> finding in PR #212?',
        o: [
          'Adding a second <code>@login_required</code>',
          'Switching from placeholders to string formatting',
          'Filtering the query by owner: <code>WHERE id = ? AND owner_id = ?</code>',
          'Returning 500 instead of 404'
        ],
        a: 2,
        why: 'Being logged in is not the same as being allowed. Putting the owner in the query means another user’s id simply finds nothing.'
      },
      {
        q: 'Why is logging the Authorization header rated <b>high</b>?',
        o: [
          'It makes the log files too large',
          'It slows down every request',
          'It breaks the JSON response',
          'It holds a live credential, so anyone who can read the logs could reuse it'
        ],
        a: 3,
        why: 'Logs are copied to many tools and read by many people. Log ids and events, never tokens, passwords or keys.'
      },
      {
        q: 'Why does the fixed endpoint return <b>404</b>, not 403, when Bob asks for Alice’s invoice?',
        o: [
          'A 404 does not reveal that the invoice exists',
          'A 404 is faster to send',
          'Status 403 is no longer allowed in HTTP',
          'Browsers cache 403 responses forever'
        ],
        a: 0,
        why: 'With a 403, Bob learns invoice 1043 is real. The same 404 for “missing” and “not yours” gives him nothing to work with.'
      },
      {
        q: 'What is wrong with <code>SELECT *</code> plus <code>jsonify(inv.__dict__)</code>?',
        o: [
          'It allows SQL injection',
          'It returns every column, including internal ones, and any new column leaks automatically',
          'It only makes the query a little slower',
          'It breaks pagination'
        ],
        a: 1,
        why: 'Name the columns the client needs. Then adding a sensitive column later does not silently expose it.'
      }
    ],
    tryit: {
      task: 'Using <code>sqlite3</code> in memory, write <code>get_invoice(db, user_id, inv_id)</code> that returns <code>(id, total)</code> only when the invoice belongs to <code>user_id</code>, and <code>None</code> otherwise. Show that Alice gets invoice 1043 and Bob gets None.',
      hint: 'Put both ids in the query with placeholders: <code>WHERE id = ? AND owner_id = ?</code>, then <code>fetchone()</code>.',
      solution: [
        'import sqlite3',
        'db = sqlite3.connect(":memory:")',
        'db.execute("CREATE TABLE invoices"',
        '  "(id, owner_id, total, notes)")',
        'db.execute("INSERT INTO invoices VALUES"',
        '  "(1043, \'alice\', 59.0, \'internal\')")',
        '',
        'def get_invoice(db, user_id, inv_id):',
        '    return db.execute(',
        '        "SELECT id, total FROM invoices"',
        '        " WHERE id = ? AND owner_id = ?",',
        '        (inv_id, user_id)).fetchone()',
        '',
        'print(get_invoice(db, "alice", 1043))',
        '# (1043, 59.0)',
        'print(get_invoice(db, "bob", 1043))',
        '# None  -> the handler sends 404'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sc-vuln-triage': {
    quiz: [
      {
        q: 'What does a <b>CVSS</b> base score describe?',
        o: [
          'The chance that your own system is attacked this week',
          'How many of your users are affected',
          'How many hours the fix will take',
          'How severe the flaw is in general, without your context'
        ],
        a: 3,
        why: 'CVSS rates the flaw itself. Whether it is reachable, exposed or already exploited in your setup is extra context you add.'
      },
      {
        q: 'yamlish has CVSS 5.3, is reachable, internet-facing and known to be exploited. With the lesson’s rules, what priority is it?',
        o: ['P4', 'P3', 'P1', 'P2'],
        a: 2,
        why: 'Rule 2 fires before any score check: exploited + exposed means P1, fixed within 2 days.'
      },
      {
        q: 'loglet scores 9.1 but our code never calls the vulnerable function, so it is P4. What is the right follow-up?',
        o: [
          'Ignore it forever: it can never matter',
          'Upgrade it in the normal cycle, because new code could start calling that function',
          'Turn off the scanner for that package',
          'Treat it as P1 anyway because 9.1 is high'
        ],
        a: 1,
        why: 'Not reachable today is a reason to wait, not to forget. Code changes, so keep a due date and upgrade it.'
      },
      {
        q: 'A P1 finding with a 2-day SLA is triaged on Monday morning. When is it due?',
        o: ['Wednesday', 'Tuesday', 'Next Monday', 'In 30 days'],
        a: 0,
        why: 'Monday + 2 days = Wednesday. 30 days is the P3 deadline.'
      }
    ],
    tryit: {
      task: 'Write <code>priority(f)</code> using the lesson’s four rules, then sort a list of findings by <code>(priority, -cvss)</code> and print the package names in order.',
      hint: 'Check the rules in the same order as the lesson: not reachable, then exploited and exposed, then CVSS ≥ 7 and exposed, else P3. The strings "P1" to "P4" sort correctly as text.',
      solution: [
        'def priority(f):',
        '    if not f["reach"]:',
        '        return "P4"',
        '    if f["kev"] and f["exp"]:',
        '        return "P1"',
        '    if f["cvss"] >= 7 and f["exp"]:',
        '        return "P2"',
        '    return "P3"',
        '',
        'def F(pkg, cvss, kev, exp, reach):',
        '    return dict(pkg=pkg, cvss=cvss,',
        '        kev=kev, exp=exp, reach=reach)',
        '',
        'scan = [F("xmlparse", 9.8, 0, 0, 1),',
        '        F("loglet", 9.1, 1, 1, 0),',
        '        F("imgresize", 8.1, 1, 1, 1),',
        '        F("authkit", 7.5, 0, 1, 1),',
        '        F("pdfkit-lite", 6.1, 0, 1, 1),',
        '        F("yamlish", 5.3, 1, 1, 1)]',
        'queue = sorted(scan, key=lambda f:',
        '    (priority(f), -f["cvss"]))',
        'print([f["pkg"] for f in queue])',
        '# imgresize, yamlish, authkit,',
        '# xmlparse, pdfkit-lite, loglet'
      ].join('\n'),
      lang: 'python'
    }
  }
});
