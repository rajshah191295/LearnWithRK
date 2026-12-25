/* Identity & Auth track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'refresh-rotation': {
    quiz: [
      { q: 'Why are access tokens kept short (for example 15 minutes)?', o: ['To save storage', 'Because refresh tokens are slow', 'APIs check them locally, so a leaked one cannot easily be recalled; a short life bounds the damage', 'Browsers delete them after 15 minutes'], a: 2,
        why: 'Self-contained access tokens are valid until exp unless every API asks the server. Short lifetimes limit the exposure window.' },
      { q: 'With rotation, what happens to RT1 after the app uses it at minute 15?', o: ['It is used up; the app gets RT2', 'It stays valid for 30 days', 'It becomes an access token', 'It is sent to the API'], a: 0,
        why: 'Each refresh returns a new refresh token and retires the old one. A refresh token works once.' },
      { q: 'RT2 (already used) is presented again at minute 40. What does reuse detection do?', o: ['Issues new tokens to whoever sent it', 'Ignores the request', 'Extends RT2 for a day', 'Revokes the whole family, including the app’s current RT3'], a: 3,
        why: 'A second use proves a copy exists, and the server cannot tell the thief from the app, so it revokes the family.' },
      { q: 'After the family is revoked, how long can an access token the thief already got still work, at most?', o: ['30 days', 'Until its exp: at most 15 minutes', 'Zero seconds', 'Until the user changes password'], a: 1,
        why: 'Revoking refresh tokens does not recall issued access tokens; their lifetime (15 minutes here) is the remaining window.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add <code>logout(rt)</code> that revokes the whole family of a refresh token, then show that a later refresh with the family’s newest token returns <code>"invalid"</code>.',
      hint: 'Mark every token in the same family as revoked. In refresh, treat revoked tokens like unknown ones.',
      solution: [
        'import secrets',
        '',
        'TOKENS = {}',
        'def issue(fam):',
        '    rt = "rt-" + secrets.token_hex(4)',
        '    TOKENS[rt] = {"family": fam, "used": False, "revoked": False}',
        '    return rt',
        '',
        'def refresh(rt):',
        '    r = TOKENS.get(rt)',
        '    if r is None or r["revoked"]:',
        '        return "invalid"',
        '    if r["used"]:',
        '        logout(rt)',
        '        return "reuse detected"',
        '    r["used"] = True',
        '    return issue(r["family"])',
        '',
        'def logout(rt):',
        '    fam = TOKENS[rt]["family"]',
        '    for r in TOKENS.values():',
        '        if r["family"] == fam:',
        '            r["revoked"] = True',
        '',
        'rt1 = issue("F-77"); rt2 = refresh(rt1)',
        'logout(rt2)',
        'print(refresh(rt2))   # invalid'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sso-federation': {
    quiz: [
      { q: 'With SSO, which system checks Aki’s password and MFA?', o: ['Each app separately', 'The identity provider (IdP) only', 'The browser', 'The mail server'], a: 1,
        why: 'Apps redirect to the IdP and accept its signed answer. Only the IdP handles credentials.' },
      { q: 'Aki opens the wiki, then the expense tool. Why is there no second prompt?', o: ['The apps share a database', 'The browser remembers her password', 'The expense tool skips security', 'The IdP already has her session and answers at once'], a: 3,
        why: 'The expense tool still redirects to the IdP, but the IdP session is valid, so it returns a signed answer without asking.' },
      { q: 'IT disables Aki at the IdP. What still needs care?', o: ['Existing app sessions that live until they expire', 'Nothing, every app logs her out instantly', 'Her email address', 'The IdP’s signing key'], a: 0,
        why: 'Disabling stops new logins. Apps with their own long sessions keep working until expiry unless they support back-channel logout or recheck.' },
      { q: 'Which pairing is correct?', o: ['SAML 2.0 – JSON tokens; OIDC – XML assertions', 'Both use only passwords', 'SAML 2.0 – XML assertions; OIDC – JWT ID tokens', 'OIDC needs no signatures'], a: 2,
        why: 'SAML exchanges signed XML assertions; OpenID Connect uses signed JWT ID tokens on top of OAuth 2.0.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add <code>disable(user)</code> at the IdP and make <code>open_app</code> recheck the IdP when an app session is older than 60 minutes, so a disabled user is cut off within an hour.',
      hint: 'Store the time each app session was created. If it is older than 60 minutes, drop it and go through the IdP again, which now refuses the disabled user.',
      solution: [
        'IDP = {"laptop-1": "aki"}',
        'DISABLED = set()',
        'APP = {}     # (app, browser) -> (user, created_minute)',
        '',
        'def open_app(app, browser, now):',
        '    s = APP.get((app, browser))',
        '    if s and now - s[1] < 60:',
        '        return "ok " + s[0]',
        '    APP.pop((app, browser), None)',
        '    user = IDP.get(browser)',
        '    if user is None or user in DISABLED:',
        '        return "denied"',
        '    APP[(app, browser)] = (user, now)',
        '    return "ok " + user',
        '',
        'print(open_app("wiki", "laptop-1", 0))    # ok aki',
        'DISABLED.add("aki")',
        'print(open_app("wiki", "laptop-1", 30))   # ok aki (session still young)',
        'print(open_app("wiki", "laptop-1", 61))   # denied'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rbac-abac': {
    quiz: [
      { q: 'By role alone, who may approve invoices in the lesson?', o: ['Only Ben', 'Everyone', 'Nobody', 'Chie and Dai, the two managers'], a: 3,
        why: 'Only the manager role carries the approve permission, and both Chie and Dai are managers.' },
      { q: 'Invoice INV-2207 (Sales, created by Ben, ¥320,000). Who passes all three ABAC rules?', o: ['Dai', 'Ben', 'Chie', 'Chie and Dai'], a: 2,
        why: 'Dai is in HR (rule 1 fails); Ben is a clerk and the creator. Chie is a Sales manager, did not create it, and ¥320,000 ≤ ¥500,000.' },
      { q: 'The amount rises to ¥620,000. What should the system do?', o: ['Let Chie approve anyway', 'Nobody passes rule 3, so route it to a higher approver', 'Approve it automatically', 'Delete the invoice'], a: 1,
        why: 'The limit is a rule, not a suggestion. When no one qualifies, the policy should escalate rather than allow.' },
      { q: 'Chie uses an app that was granted only <code>invoice:read</code>. Can the app approve on her behalf?', o: ['No: effective permission is her rights ∩ the app’s scopes', 'Yes, she is a manager', 'Yes, if she clicks fast', 'Only on weekends'], a: 0,
        why: 'Scopes limit what a client may do for the user. The app’s grant does not include approval, so the API refuses.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a fourth rule: approvals are allowed only on <b>business days</b> (Monday–Friday). Pass the day of the week in a <code>ctx</code> dict and show Chie refused on a Saturday.',
      hint: 'Context attributes (time, place, device) go into the same policy function. Use 0–6 for Monday–Sunday, like datetime.weekday().',
      solution: [
        'USERS = {"ben": ("clerk", "sales"), "chie": ("manager", "sales"), "dai": ("manager", "hr")}',
        'CAN = {"clerk": {"read", "create"}, "manager": {"read", "create", "approve"}}',
        '',
        'def may_approve(user, inv, ctx):',
        '    role, dept = USERS[user]',
        '    return ("approve" in CAN[role]',
        '            and dept == inv["dept"]',
        '            and user != inv["created_by"]',
        '            and inv["amount"] <= 500_000',
        '            and ctx["weekday"] < 5)          # Mon-Fri',
        '',
        'inv = {"dept": "sales", "created_by": "ben", "amount": 320_000}',
        'print(may_approve("chie", inv, {"weekday": 2}))  # True (Wednesday)',
        'print(may_approve("chie", inv, {"weekday": 5}))  # False (Saturday)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'passkeys': {
    quiz: [
      { q: 'What does the server store for Aki’s passkey?', o: ['The public key and a credential id', 'Her fingerprint', 'The private key', 'A six-digit code'], a: 0,
        why: 'Only public information is stored. The private key stays on the device; biometrics never leave it.' },
      { q: 'Why does the server send a fresh random challenge at every login?', o: ['To slow logins down', 'So an old signature can never be replayed', 'To pick a new private key', 'To check the user’s email'], a: 1,
        why: 'The device signs this login’s challenge. A captured signature is useless for the next challenge.' },
      { q: 'Aki opens paperkite-login.example, a look-alike site. What happens?', o: ['Her passkey signs for it anyway', 'She types her passkey into the page', 'The browser reports the real origin; no passkey matches, so nothing is signed', 'The server accepts the fake site'], a: 2,
        why: 'The browser, not the page, supplies the origin, and credentials are bound to their site. That is what makes passkeys phishing-resistant.' },
      { q: 'After moving to passkeys, which part often becomes the weakest door?', o: ['The signature algorithm', 'The challenge length', 'HTTPS', 'Account recovery and reset'], a: 3,
        why: 'If a weak email or SMS reset can bypass the passkey, attackers will use that instead. Protect recovery as strongly as login.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write an account-recovery policy as code: <code>can_recover(user)</code> returns True only if the user has a <b>second registered passkey</b> or passed an in-person ID check, never by SMS alone.',
      hint: 'Model each user’s registered passkeys and verified checks as lists. Count passkeys other than the lost one.',
      solution: [
        'USERS = {',
        '    "aki":  {"passkeys": ["phone", "laptop"], "checks": []},',
        '    "ben":  {"passkeys": ["phone"], "checks": ["sms"]},',
        '    "chie": {"passkeys": ["phone"], "checks": ["in-person-id"]},',
        '}',
        '',
        'def can_recover(user, lost="phone"):',
        '    u = USERS[user]',
        '    others = [p for p in u["passkeys"] if p != lost]',
        '    return bool(others) or "in-person-id" in u["checks"]',
        '',
        'for name in USERS:',
        '    print(name, can_recover(name))   # aki True, ben False, chie True'
      ].join('\n'),
      lang: 'python'
    }
  }
});
