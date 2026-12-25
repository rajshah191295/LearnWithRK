/* Identity & Auth track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * People, companies and figures are fictional examples. Legal points are general education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'token-leak-incident': {
    quiz: [
      { q: 'Tokens are found in shared logs. What is the best first move?', o: ['Revoke every token for every customer at once', 'Delete the logs immediately', 'Scope it: which secrets, how many, what window, who could read them', 'Wait for a customer to complain'], a: 2,
        why: 'Scoping guides every later step and avoids needless outages. Deleting logs first also destroys evidence.' },
      { q: 'Access tokens logged at 10:01 and 10:03 have a 15-minute life. The leak is found at 10:40. Their state?', o: ['Already expired (10:16 and 10:18)', 'Valid for 30 days', 'Valid until midnight', 'Valid until revoked'], a: 0,
        why: '10:01 + 15 = 10:16 and 10:03 + 15 = 10:18, both before 10:40. The refresh tokens are the urgent part.' },
      { q: 'Which fix stops the same leak from happening in any service?', o: ['Telling engineers to be careful', 'Making the logs private for one week', 'Rotating the database password', 'A redaction filter in the shared logging library'], a: 3,
        why: 'Fixing the shared logger removes the cause for every service, not just the one that logged this time.' },
      { q: 'Personal data was in the leaked logs in Japan. What is the right attitude?', o: ['Nothing to do, it was internal', 'Check APPI reporting duties to the PPC with legal, using the official source', 'Post the details publicly at once', 'Only inform the vendor'], a: 1,
        why: 'Japan’s APPI can require reporting to the Personal Information Protection Commission and notifying people in some cases. Confirm with legal and official guidance.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given leaked secrets with a kind and the minute they were logged, print which ones still need action at discovery time 10:40 (access tokens live 15 minutes, refresh tokens 30 days).',
      hint: 'Convert times to minutes. A token needs action if logged_at + lifetime > found_at.',
      solution: [
        'LIFE = {"access": 15, "refresh": 30 * 24 * 60}   # minutes',
        'LEAKED = [("access", "10:01"), ("refresh", "10:02"),',
        '          ("access", "10:03"), ("refresh", "10:04")]',
        '',
        'def mins(t):',
        '    h, m = map(int, t.split(":"))',
        '    return h * 60 + m',
        '',
        'found = mins("10:40")',
        'for kind, at in LEAKED:',
        '    alive = mins(at) + LIFE[kind] > found',
        '    print(kind, at, "REVOKE" if alive else "expired")',
        '# access expired, refresh REVOKE, access expired, refresh REVOKE'
      ].join('\n'),
      lang: 'python'
    }
  },

  'enterprise-sso-rollout': {
    quiz: [
      { q: 'Which IdP attribute should be the account key?', o: ['email', 'The stable id (sub or NameID)', 'display name', 'phone number'], a: 1,
        why: 'Emails and names change. The stable id from the IdP never changes for that person, so accounts survive renames.' },
      { q: 'What does SCIM add over just-in-time (JIT) provisioning?', o: ['Nicer login pages', 'Faster passwords', 'Nothing', 'Automatic updates and deactivation of leavers, not only creation at first login'], a: 3,
        why: 'JIT creates a user at first login but never removes them. SCIM also updates and deactivates, which auditors want.' },
      { q: 'The rollout is 40 → 560 → 1,800 people. What share of staff is in the factories wave?', o: ['75%', '25%', '50%', '90%'], a: 0,
        why: '1,800 ÷ 2,400 = 0.75. The biggest, most complex group goes last, after the pilot and head office.' },
      { q: 'Why keep a break-glass admin account outside SSO?', o: ['To skip MFA every day', 'For sharing with the vendor', 'To get in if the customer’s IdP is down', 'Because SCIM needs it'], a: 2,
        why: 'If the IdP fails, nobody can sign in through SSO. A sealed, monitored emergency account prevents a full lockout.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>sync(idp_users, app_users)</code> that returns who to <b>create</b>, who to <b>deactivate</b> and who is unchanged, keyed by the IdP’s stable id.',
      hint: 'Use set operations on the ids: in IdP but not app → create; active in app but not in IdP → deactivate.',
      solution: [
        'idp = {"s-0077": "Ito Mei", "s-0102": "Sato Ken", "s-0150": "Mori Yui"}',
        'app = {"s-0077": "Ito Mei", "s-0099": "Kato Ryo"}',
        '',
        'def sync(idp_users, app_users):',
        '    a, b = set(idp_users), set(app_users)',
        '    return {"create": sorted(a - b),',
        '            "deactivate": sorted(b - a),',
        '            "unchanged": sorted(a & b)}',
        '',
        'print(sync(idp, app))',
        '# create s-0102, s-0150 · deactivate s-0099 · unchanged s-0077'
      ].join('\n'),
      lang: 'python'
    }
  },

  'auth-design-review': {
    quiz: [
      { q: 'Why is localStorage risky for tokens in a web app?', o: ['It is slow', 'It is cleared every minute', 'Servers cannot read it', 'Any script running on the page can read it, so one XSS bug can steal tokens'], a: 3,
        why: 'Injected or compromised scripts have the same access as your own code to localStorage.' },
      { q: 'With weights 40/25/20/15 (XSS, ops, effort, CSRF), the scores were A 2.90, B 3.65, C 3.05. Which wins?', o: ['A', 'C', 'B', 'A tie'], a: 2,
        why: 'B, the BFF with an HttpOnly cookie, has the highest weighted score, 3.65.' },
      { q: 'How should the iOS and Android apps sign users in?', o: ['A login form inside an embedded WebView', 'The authorization code flow with PKCE in the system browser, tokens in secure storage', 'Store the password in the app', 'Use the web app’s cookie'], a: 1,
        why: 'The system browser keeps credentials away from the app (RFC 8252), PKCE protects the code, and the OS keychain or keystore protects tokens.' },
      { q: 'With build effort weighted highest, A scored 3.70 and B 3.45. What does that teach?', o: ['The weights drive the result, so record them before scoring', 'The math is wrong', 'Always choose A', 'Scores do not matter'], a: 0,
        why: 'A decision matrix is only as honest as its weights. Writing them down first stops the team from tuning weights to a favourite.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a fifth criterion, <code>mobile_fit</code> (weight 0.10, taking 0.05 each from ops and effort), score the three options on it (A 2, B 4, C 3) and print the new ranking.',
      hint: 'Keep the weights summing to 1.0. Recompute every option with the new weights before ranking.',
      solution: [
        'W = {"xss": 0.40, "ops": 0.20, "effort": 0.15, "csrf": 0.15, "mobile_fit": 0.10}',
        'OPTIONS = {',
        '    "A localStorage": {"xss": 1, "ops": 3, "effort": 5, "csrf": 5, "mobile_fit": 2},',
        '    "B BFF + cookie": {"xss": 4, "ops": 4, "effort": 3, "csrf": 3, "mobile_fit": 4},',
        '    "C memory only":  {"xss": 3, "ops": 2, "effort": 3, "csrf": 5, "mobile_fit": 3},',
        '}',
        'assert round(sum(W.values()), 2) == 1.0',
        'score = lambda o: round(sum(W[c] * s for c, s in o.items()), 2)',
        'for name in sorted(OPTIONS, key=lambda n: -score(OPTIONS[n])):',
        '    print(name, score(OPTIONS[name]))',
        '# B 3.7 · C 3.1 · A 2.7'
      ].join('\n'),
      lang: 'python'
    }
  }
});
