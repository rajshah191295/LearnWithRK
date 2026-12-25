/* Identity & Auth track: Advanced (level 'adv'): refresh rotation, single sign-on, RBAC/ABAC, passkeys.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the IDAU kit from core.js: one draw(a, k) per lesson paints the full end state of step k.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.IDAU, kv = K.kv, chk = K.chk, comma = K.comma;
  var S = [];

  /* ======================= 9. Refresh tokens, rotation and reuse detection ======================= */
  (function () {
    var L = new K.L('idau-rf-');
    var ACCESS = 15, REFRESH_DAYS = 30, SPAN = 60;           /* minutes; timeline is one hour */
    var AT = [[0, 15], [15, 30], [30, 45]];                   /* access token lifetimes */
    var RT = [0, 15, 30];                                     /* refresh token issue times */
    var ATTACK = 40, FAIL = 45;
    chk(AT.every(function (s) { return s[1] - s[0] === ACCESS; }) && RT[1] === AT[0][1] && ATTACK > RT[2] && ATTACK < AT[2][1] &&
      FAIL === AT[2][1] && REFRESH_DAYS * 24 * 3600 === 2592000, 'refresh');
    var px = function (m) { return 60 + m * 680 / SPAN; };

    var draw = function (a, k) {
      var on = ['ax', 'la', 'x0', 'x1', 'x2', 'x3', 'x4', 'a0'];
      if (k >= 1) on.push('lr', 'r0', 'fam', 'res');
      if (k >= 2) on.push('a1', 'r1');
      if (k >= 3) on.push('a2', 'r2');
      if (k >= 4) on.push('lx', 'atk');
      if (k >= 6) on.push('fl');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      var NAMES = ['active', 'used', 'revoked'], TN = ['green', 'gray', 'red'];
      var st = [k >= 2 ? 1 : 0, k >= 5 ? 2 : k >= 3 ? 1 : 0, k >= 5 ? 2 : 0];
      st.forEach(function (s, i) { L.text(a, 'f' + i, NAMES[s]); L.tone(a, 'f' + i + ' r' + i, TN[s]); });
      L.tone(a, 'fam', k >= 5 ? 'red' : 'purple');
      L.tone(a, 'a2', k === 7 ? 'amber' : 'blue');
      L.cls(a, 'a2', 'glow', k === 7);
      L.text(a, 'rt', [
        'refresh_token RT1 issued with AT1', 'refresh_token RT1 issued with AT1', 'refresh(RT1) → AT2 + RT2 · RT1 used', 'refresh(RT2) → AT3 + RT3 · RT2 used',
        'attacker holds a copy of RT2', '<span class="idau-no">refresh(RT2) → reuse detected: family revoked</span>',
        '<span class="idau-no">refresh(RT3) → invalid · log in again</span>', 'stolen access token: valid until minute 45 at most',
        'refresh tokens: hashed at rest, bound to the client', 'refresh tokens: hashed at rest, bound to the client'][k]);
      if (k === 2) L.send(a, 'r0', 'r1', 'RT1', '');
      if (k === 3) L.send(a, 'r1', 'r2', 'RT2', '');
      if (k === 5) L.send(a, 'atk', 'fam', 'RT2 again', 'bad');
      var notes = [
        ['blue', 'Access tokens are checked locally by APIs, so they are hard to recall early. Keep them short: <b>' + ACCESS + ' minutes</b>.'],
        ['purple', 'The refresh token goes only to the authorization server, never to APIs. Here it may live up to ' + REFRESH_DAYS + ' days.'],
        ['green', 'Rotation: every refresh returns a <b>new</b> refresh token and retires the old one.'],
        ['green', 'One family, one chain: RT1 → RT2 → RT3. Only the newest link is usable.'],
        ['amber', 'A copy of RT2 leaked in a debug log. The attacker tries it at minute ' + ATTACK + '.'],
        ['red', 'RT2 was already used. A second use means two parties hold it, and the server cannot tell which is real, so it revokes all.'],
        ['amber', 'The real app is caught too and must sign in again. That is the price of shutting the attacker out.'],
        ['amber', 'Revoking refresh tokens cannot recall an access token already handed out. Its lifetime is the exposure window.'],
        ['blue', 'In a browser, keep refresh tokens out of page JavaScript: hold them on the server side (a BFF) and use a cookie.']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    var html = L.I('ax', 60, 52, '', { w: 680, h: 4, cls: 'idau-tl' }) +
      [0, 15, 30, 45, 60].map(function (m, i) { return L.I('x' + i, px(m) - 30, 24, m + ' min', { w: 60, cls: 'idau-lbl', style: 'text-align:center' }); }).join('') +
      L.I('la', 20, 66, 'access tokens', { cls: 'idau-lbl' }) +
      AT.map(function (s, i) { return L.I('a' + i, px(s[0]) + 2, 82, 'AT' + (i + 1), { w: px(s[1]) - px(s[0]) - 4, cls: 'idau-span blue' }); }).join('') +
      L.I('lr', 20, 118, 'refresh tokens', { cls: 'idau-lbl' }) +
      RT.map(function (m, i) { return L.I('r' + i, px(m) + 2, 134, 'RT' + (i + 1), { cls: 'idau-chip green' }); }).join('') +
      L.I('lx', 20, 160, 'attacker', { cls: 'idau-lbl' }) +
      L.I('atk', px(ATTACK) - 50, 174, 'copy of RT2', { w: 100, cls: 'idau-chip red', style: 'text-align:center' }) +
      L.I('fl', px(FAIL) + 6, 134, 'RT3 fails', { cls: 'idau-chip red' }) +
      L.I('fam', 20, 208, '<div class="hd">Family F-77 (Aki’s laptop)</div><div class="idau-b">' +
        [0, 1, 2].map(function (i) { return kv('RT' + (i + 1), L.span('f' + i, 'active', 'idau-st')); }).join('') + '</div>', { w: 360, h: 130, cls: 'card purple idau-tight' }) +
      L.I('res', 400, 208, '<div class="hd">Authorization server</div><div class="idau-b">' + L.span('rt', '') + '</div>', { w: 380, h: 130, cls: 'card gray' }) +
      L.noteBox('n', 20, 348, 760, 44) +
      L.moral('m', 'Short access tokens + rotating refresh tokens = small, detectable leaks');

    S.push({
      level: 'adv', id: 'refresh-rotation', title: 'Refresh Tokens and Rotation', pillar: 'Lifetimes', file: 'refresh.py',
      tag: 'Short access tokens limit damage; <b>rotating refresh tokens</b> keep users signed in and turn a stolen token into an alarm.',
      code: [
        'import secrets',
        '',
        'ACCESS_TTL = 15 * 60           # seconds',
        'REFRESH_TTL = 30 * 24 * 3600   # 30 days',
        'TOKENS = {}   # refresh token -> {family, used}',
        '',
        'def issue(family):',
        '    rt = "rt-" + secrets.token_hex(4)',
        '    TOKENS[rt] = {"family": family, "used": False}',
        '    return {"access_ttl": ACCESS_TTL, "refresh": rt}',
        '',
        'def refresh(rt):',
        '    rec = TOKENS.get(rt)',
        '    if rec is None:',
        '        return "invalid"',
        '    if rec["used"]:              # second use = theft',
        '        for r in TOKENS.values():',
        '            if r["family"] == rec["family"]:',
        '                r["used"] = True  # revoke family',
        '        return "reuse detected: family revoked"',
        '    rec["used"] = True           # rotation: one use',
        '    return issue(rec["family"])',
        '',
        'rt1 = issue("F-77")["refresh"]',
        'rt2 = refresh(rt1)["refresh"]   # rotation',
        'print(refresh(rt1))   # reuse detected: family revoked'
      ].join('\n'),
      html: html,
      steps: L.steps(draw, [
        [[2], 'A long-lived access token is dangerous: if it leaks, it works until it expires. So access tokens are kept <b>short</b>, here 15 minutes.'],
        [[3, 6, 7, 8, 9], 'Nobody wants to log in every 15 minutes. A <b>refresh token</b> lets the app get a new access token silently.'],
        [[11, 12, 20, 21], 'At minute 15 the app trades RT1 for a new access token <b>and a new refresh token</b>. RT1 is used up: this is <b>rotation</b>.'],
        [[20, 21], 'At minute 30 it trades RT2 for RT3. Each refresh token works exactly <b>once</b>.'],
        [[15], 'Suppose an attacker copied RT2 earlier, from a leaked log. At minute 40 they try to use it.'],
        [[15, 16, 17, 18, 19], 'RT2 was already used, so this second use <b>proves a copy exists</b>. The server revokes the whole family, including the app’s RT3.'],
        [[13, 14], 'At minute 45 the real app’s refresh fails as well, and Aki signs in again. Annoying once, but the thief is locked out.'],
        [[2], 'Any access token the thief already got still works until it expires. That window, <b>at most 15 minutes</b>, is why access tokens stay short.'],
        [[4], 'Store refresh tokens like passwords: hashed on the server, and out of reach of page JavaScript on the client.'],
        [[20], 'Short-lived access, one-time refresh, revoke the family on reuse.']
      ])
    });
  })();

  /* ======================= 10. Single sign-on ======================= */
  (function () {
    var L = new K.L('idau-ss-');
    var APPS = ['wiki', 'expense', 'mail'];
    var prompts = 0, idp = false, opened = [];
    APPS.forEach(function (app) { if (!idp) { prompts++; idp = true; } opened.push(app); });
    chk(prompts === 1 && opened.length === 3, 'sso');
    var AX = [20, 285, 550];

    var draw = function (a, k) {
      var on = ['br', 'pc', 'p0', 'p1', 'p2'];
      if (k >= 1) on.push('idp', 'w0', 'w1', 'w2');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      var signed = [k >= 3 && k !== 7, k >= 4, k >= 5];
      APPS.forEach(function (app, i) {
        var t = k === 0 ? 'own password' : k === 6 && signed[i] ? 'session until it expires' : signed[i] ? '✓ signed in as aki' : k === 7 && i === 0 ? 'signed out (app only)' : 'trusts the IdP';
        L.text(a, 's' + i, t);
        L.tone(a, 'p' + i, k === 6 && signed[i] ? 'amber' : signed[i] ? 'green' : k === 7 && i === 0 ? 'amber' : 'gray');
      });
      L.text(a, 'pn', k === 0 ? '3' : String(k >= 2 ? 1 : 0));
      L.text(a, 'pl', k === 0 ? 'passwords without SSO' : 'login prompts');
      L.text(a, 'is', k === 6 ? '<span class="idau-no">aki: disabled</span>' : k >= 2 ? 'session: aki · 8 h' : 'no session');
      L.text(a, 'pr', k === 8 ? 'SAML 2.0 · OIDC' : k === 2 ? 'password + MFA' : 'one login for all apps');
      L.tone(a, 'idp', k === 6 ? 'red' : k === 2 ? 'amber' : 'purple');
      var ck = ['—'];
      if (k >= 2) ck = ['idp-session'];
      if (k >= 3 && k !== 7) ck.push('wiki');
      if (k >= 4) ck.push('expense');
      if (k >= 5) ck.push('mail');
      L.text(a, 'ck', ck.join(' · '));
      if (k === 2) L.send(a, 'p0', 'idp', 'redirect', '');
      if (k === 3) L.send(a, 'idp', 'p0', 'signed answer', 'ok');
      if (k === 4) L.send(a, 'idp', 'p1', 'no prompt', 'ok');
      if (k === 5) L.send(a, 'idp', 'p2', 'no prompt', 'ok');
      var notes = [
        ['gray', 'Three apps, three password databases, three sign-in screens, and three places IT must remember when someone leaves.'],
        ['purple', 'Each app is registered at the IdP once (its client id or SAML metadata) and trusts the IdP’s signing key.'],
        ['amber', 'The only password and MFA prompt happens at the IdP. It sets its own session cookie for the IdP domain.'],
        ['green', 'The wiki checks the signature, issuer, audience and expiry of the answer, then sets its own session cookie.'],
        ['green', 'Silent sign-in: the browser still visits the IdP, but the IdP session is valid, so there is nothing to type.'],
        ['green', 'Four sessions now exist: one at the IdP and one in each app. Each has its own lifetime.'],
        ['red', 'Disable once at the IdP. Apps that keep long sessions should also accept back-channel logout or recheck often.'],
        ['amber', 'Signed out of the wiki, but the IdP session is alive: opening the wiki again signs her straight back in.'],
        ['purple', 'SAML sends an XML assertion through the browser; OIDC sends a JWT ID token. Both carry a signed “this is aki”.']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    var html = LL.svg(AX.map(function (x, i) {
      var cx = x + 115;
      return L.W('w' + i, 'M ' + cx + ' 232 L ' + (400 + (i - 1) * 40) + ' 140', { marker: 'none', cls: 'dashed' });
    }).join('')) +
      L.I('br', 20, 14, '<div class="hd">Browser</div><div class="idau-b">cookies<div class="idau-tok" style="margin-top:4px">' + L.span('ck', '—') + '</div></div>', { w: 230, h: 120, cls: 'card blue' }) +
      L.I('idp', 285, 14, '<div class="hd">Identity provider</div><div class="idau-b">Sakura ID<br>' + L.span('is', '') + '<br>' + L.span('pr', '') + '</div>', { w: 230, h: 120, cls: 'card purple' }) +
      L.I('pc', 550, 14, '<div class="hd">Count</div><div class="idau-big">' + L.span('pn', '0') + '</div><div class="idau-b">' + L.span('pl', '') + '</div>', { w: 230, h: 120, cls: 'card amber' }) +
      APPS.map(function (app, i) {
        return L.I('p' + i, AX[i], 236, '<div class="hd">' + ['Wiki', 'Expense tool', 'Mail'][i] + '</div><div class="idau-b">' + L.span('s' + i, '') + '</div>', { w: 230, h: 96, cls: 'card gray' });
      }).join('') +
      L.noteBox('n', 20, 342, 760, 50) +
      L.moral('m', 'SSO: one identity provider, one login, one place to switch access off');

    S.push({
      level: 'adv', id: 'sso-federation', title: 'Single Sign-On Across Apps', pillar: 'SSO', file: 'sso.py',
      tag: 'With <b>single sign-on</b>, many apps trust one identity provider. Users log in once; IT switches access off in one place.',
      code: [
        'IDP_SESSION = {}   # at the IdP: browser -> user',
        'APP_SESSIONS = {"wiki": {}, "expense": {}, "mail": {}}',
        'prompts = 0',
        '',
        'def open_app(app, browser):',
        '    global prompts',
        '    if browser in APP_SESSIONS[app]:',
        '        return app + ": already signed in"',
        '    # redirect to the IdP (OIDC or SAML)',
        '    if browser not in IDP_SESSION:',
        '        prompts += 1          # password + MFA, once',
        '        IDP_SESSION[browser] = "aki"',
        '    user = IDP_SESSION[browser]   # IdP vouches',
        '    APP_SESSIONS[app][browser] = user  # own session',
        '    return app + ": signed in as " + user',
        '',
        'for app in ["wiki", "expense", "mail"]:',
        '    print(open_app(app, "laptop-1"))',
        'print("login prompts:", prompts)   # 1, not 3'
      ].join('\n'),
      html: html,
      steps: L.steps(draw, [
        [[1], 'Sakura Systems staff use a wiki, an expense tool and mail. Without SSO: three passwords, three logins, three places to remove a leaver.'],
        [[8], 'With <b>single sign-on</b>, every app trusts one <b>identity provider</b> (IdP). The apps never see passwords; they accept the IdP’s signed answer.'],
        [[4, 6, 8, 9, 10, 11], 'Aki opens the wiki. It has no session, so it redirects her to the IdP, where she enters her password and MFA code: <b>prompt 1</b>.'],
        [[12, 13, 14], 'The IdP sends the wiki a signed statement: an <b>ID token</b> (OIDC) or a <b>SAML assertion</b>. The wiki then creates its own session.'],
        [[9, 12, 13], 'She opens the expense tool. It redirects to the IdP too, but the IdP already has her session, so it answers at once: <b>no prompt</b>.'],
        [[16, 17, 18], 'The same happens for mail. Three apps, <b>one</b> login prompt.'],
        [[0], 'When Aki leaves, IT disables her at the IdP once, and new sign-ins fail everywhere. Existing app sessions live on until they expire.'],
        [[1, 6, 7], 'Logging out of one app ends <b>that app’s</b> session only. To end everything, the IdP session must end too (single logout).'],
        [[8], 'Two protocols do this job: <b>SAML 2.0</b> (XML, long common in enterprise apps) and <b>OpenID Connect</b> (JSON and JWTs, common in newer apps).'],
        [[2, 18], 'One login, many apps, and one switch for access.']
      ])
    });
  })();

  /* ======================= 11. Roles, attributes and scopes ======================= */
  (function () {
    var L = new K.L('idau-rb-');
    var PERMS = ['read', 'create', 'approve'];
    var ROLE = { viewer: [1, 0, 0], clerk: [1, 1, 0], manager: [1, 1, 1] };
    var ROLES = ['viewer', 'clerk', 'manager'];
    var USERS = [['ben', 'clerk', 'sales'], ['chie', 'manager', 'sales'], ['dai', 'manager', 'hr']];
    var INV = { dept: 'sales', by: 'ben', amount: 320000 }, BIG = 620000, LIMIT = 500000;
    /* per user: [role ok, same dept, not creator, under limit] for an amount */
    var evalU = function (u, amount) {
      var r = ROLE[u[1]][2] === 1;
      return [r, u[2] === INV.dept, u[0] !== INV.by, amount <= LIMIT];
    };
    var allow = function (amount) { return USERS.filter(function (u) { return evalU(u, amount).every(Boolean); }).map(function (u) { return u[0]; }); };
    chk(allow(INV.amount).join() === 'chie' && allow(BIG).length === 0, 'rbac-abac');
    var yen = function (n) { return '¥' + comma(n); };
    var mark = function (ok) { return ok ? '<span class="idau-ok">✓</span>' : '<span class="idau-no">✗</span>'; };

    var draw = function (a, k) {
      var on = ['mx'];
      if (k >= 1) on.push('ev');
      if (k >= 3) on.push('inv');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      var amount = k === 7 ? BIG : INV.amount;
      L.text(a, 'amt', yen(amount));
      L.tone(a, 'amt', k === 7 ? 'red' : k === 6 ? 'green' : '');
      L.text(a, 'scp', k === 8 ? 'app scope: invoice:read' : '');
      var cols = [k >= 2, k >= 4, k >= 5, k >= 6];
      USERS.forEach(function (u, i) {
        var e = evalU(u, amount), dead = false;
        e.forEach(function (ok, c) {
          var show = cols[c] && !dead;
          L.text(a, 'c' + i + c, show ? mark(ok) : cols[c] ? '–' : '');
          if (show && !ok) dead = true;
        });
        var fin = k >= 6 && e.every(Boolean);
        L.text(a, 'f' + i, k >= 6 ? (fin ? (k === 8 ? '<span class="idau-no">app: ✗ scope</span>' : '<span class="idau-ok">may approve</span>') : '<span class="idau-no">no</span>') : '');
        L.tone(a, 'u' + i, k >= 6 && fin ? (k === 8 ? 'amber' : 'green') : '');
      });
      L.tone(a, 'mr2', k === 2 ? 'amber' : '');
      var notes = [
        ['blue', 'Three roles, three permissions. The table is small enough to review in a meeting, which is the point.'],
        ['blue', 'People get roles; roles carry permissions. Ben is a clerk, Chie and Dai are managers.'],
        ['amber', 'By role alone, both managers may approve: the check is “approve ∈ permissions of my role”.'],
        ['gray', 'Invoice INV-2207: department sales, created by ben, ' + yen(INV.amount) + '.'],
        ['red', 'Rule 1 (attribute of user vs resource): Dai works in HR, the invoice is Sales.'],
        ['green', 'Rule 2 (separation of duties): the creator may not approve. Chie did not create it.'],
        ['green', 'Rule 3 (attribute of the request): ' + yen(INV.amount) + ' ≤ ' + yen(LIMIT) + '. Result: <b>Chie only</b>.'],
        ['red', yen(BIG) + ' is over the ' + yen(LIMIT) + ' limit, so no manager passes: escalate to a director.'],
        ['amber', 'Effective permission = what the <b>user</b> may do ∩ what the <b>app</b> was granted. invoice:read cannot approve.']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    var mx = '<table class="idau-mx"><tr><th>role</th>' + PERMS.map(function (p) { return '<th>' + p + '</th>'; }).join('') + '</tr>' +
      ROLES.map(function (r) { return '<tr><td>' + r + '</td>' + ROLE[r].map(function (v, j) { return '<td' + (j === 2 ? ' id="idau-rb-mr' + (r === 'manager' ? '2' : 'x' + r) + '"' : '') + '>' + (v ? '✓' : '–') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    var heads = ['user', 'role', 'approve by role', 'same dept', 'not creator', '≤ ¥500,000', 'result'];
    var ev = '<table class="idau-mx" style="width:100%"><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
      USERS.map(function (u, i) {
        return '<tr id="idau-rb-u' + i + '"><td>' + u[0] + '</td><td>' + u[1] + ' · ' + u[2] + '</td>' +
          [0, 1, 2, 3].map(function (c) { return '<td>' + L.span('c' + i + c, '') + '</td>'; }).join('') + '<td>' + L.span('f' + i, '') + '</td></tr>';
      }).join('') + '</table>';

    S.push({
      level: 'adv', id: 'rbac-abac', title: 'Roles, Attributes and Scopes', pillar: 'Access control', file: 'policy.py',
      tag: '<b>Roles</b> give the broad permission; <b>attributes</b> (department, owner, amount) decide the hard cases; <b>scopes</b> limit what an app may do.',
      code: [
        'ROLE_PERMS = {',
        '    "viewer":  {"read"},',
        '    "clerk":   {"read", "create"},',
        '    "manager": {"read", "create", "approve"},',
        '}',
        'USERS = {"ben": ("clerk", "sales"),',
        '         "chie": ("manager", "sales"),',
        '         "dai": ("manager", "hr")}',
        '',
        'def rbac(user, perm):',
        '    role, _ = USERS[user]',
        '    return perm in ROLE_PERMS[role]',
        '',
        'def abac(user, perm, inv):',
        '    role, dept = USERS[user]',
        '    if not rbac(user, perm):',
        '        return False',
        '    if perm == "approve":',
        '        return (dept == inv["dept"]          # rule 1',
        '                and user != inv["created_by"]  # 2',
        '                and inv["amount"] <= 500_000)  # 3',
        '    return True',
        '',
        'inv = {"dept": "sales", "created_by": "ben",',
        '       "amount": 320_000}                   # yen',
        'print([u for u in USERS if abac(u, "approve", inv)])',
        '# [\'chie\']'
      ].join('\n'),
      html:
        L.I('mx', 20, 12, '<div class="hd">Roles → permissions</div>' + mx, { w: 370, h: 150, cls: 'card blue' }) +
        L.I('inv', 410, 12, '<div class="hd">Invoice INV-2207</div><div class="idau-b">' + kv('dept', 'sales') + kv('created_by', 'ben') +
          kv('amount', L.span('amt', '', 'idau-st')) + '<div style="margin-top:4px">' + L.span('scp', '') + '</div></div>', { w: 370, h: 150, cls: 'card gray' }) +
        L.I('ev', 20, 174, '<div class="hd">Who may approve?</div>' + ev, { w: 760, h: 158, cls: 'card purple' }) +
        L.noteBox('n', 20, 342, 760, 50) +
        L.moral('m', 'Roles for the broad strokes, attributes for the fine print, deny by default'),
      steps: L.steps(draw, [
        [[0, 1, 2, 3, 4], '<b>Role-based access control</b> (RBAC) groups permissions into roles. You grant a role to a person instead of permissions one by one.'],
        [[5, 6, 7], 'Ben is a clerk; Chie and Dai are managers. When someone changes job, you change one role assignment.'],
        [[9, 10, 11], 'Who may <b>approve</b> invoices? By role alone: Chie and Dai, the two managers.'],
        [[23, 24], 'But this invoice belongs to Sales. Should Dai, an HR manager, approve a Sales invoice? Roles alone cannot say.'],
        [[13, 14, 17, 18], '<b>Attribute-based</b> rules (ABAC) add facts about the user, the resource and the request. Rule 1: same department. Dai fails.'],
        [[19], 'Rule 2: nobody approves their own invoice (separation of duties). Ben created it, so Chie passes.'],
        [[20, 25, 26], 'Rule 3: managers approve up to ¥500,000. ¥320,000 is within the limit, so the answer is <b>Chie only</b>.'],
        [[15, 16, 20], 'Raise the amount to ¥620,000 and nobody passes rule 3. The system routes it to a higher approver instead.'],
        [[11], 'OAuth <b>scopes</b> limit what an <b>app</b> may do for a user. An app granted invoice:read cannot approve, even for Chie.'],
        [[21], 'Start from roles, add a few clear attribute rules, and refuse anything not allowed.']
      ])
    });
  })();

  /* ======================= 12. Passkeys ======================= */
  (function () {
    var L = new K.L('idau-pa-');
    var RP = 'https://paperkite.example', FAKE = 'https://paperkite-login.example';
    chk(RP !== FAKE && FAKE.indexOf('paperkite') > 0, 'passkeys');

    var draw = function (a, k) {
      var on = ['dv', 'bw', 'sv'];
      if (k >= 1) on.push('kp');
      if (k === 6) on.push('ph');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      L.text(a, 'pk', k >= 2 ? 'public key for aki ✓' : 'no keys stored');
      L.text(a, 'ch', k >= 3 && k !== 6 ? 'challenge 7f3a…c2 (32 random bytes)' : k === 6 ? 'challenge 91be…0d' : '');
      L.text(a, 'vr', k === 5 || k === 7 || k === 8 ? '<span class="idau-ok">✓ signature valid: aki signed in</span>' : k === 6 ? '<span class="idau-no">never receives a signature</span>' : '');
      L.text(a, 'og', k === 6 ? FAKE : RP);
      L.tone(a, 'og', k === 6 ? 'red' : k >= 4 ? 'green' : '');
      L.text(a, 'ds', k === 6 ? '<span class="idau-no">no passkey for this site</span>' : k >= 4 ? 'signed: challenge + origin' : k >= 1 ? 'unlock: fingerprint or PIN' : '');
      L.text(a, 'kpt', k === 7 ? 'synced across Aki’s devices, or kept on one hardware key' : 'private key 🔑 for paperkite.example only');
      L.tone(a, 'sv', k === 5 ? 'green' : 'gray');
      L.tone(a, 'bw', k === 6 ? 'red' : 'blue');
      if (k === 2) L.send(a, 'kp', 'sv', 'public key', 'ok');
      if (k === 3) L.send(a, 'sv', 'dv', 'challenge', '');
      if (k === 4) L.send(a, 'dv', 'sv', 'signature', 'ok');
      var notes = [
        ['red', 'Both a password and a six-digit code are things a person can type into the wrong website.'],
        ['blue', 'A new key pair per site. The private half is kept by the device or its secure hardware, behind a local unlock.'],
        ['green', 'The server keeps a public key and a credential id. Leaking them lets nobody sign in.'],
        ['blue', 'Fresh challenge every time: a captured signature is useless for the next login.'],
        ['green', 'The browser adds the real origin to what gets signed. The page cannot lie about where it is.'],
        ['green', 'Verified with the stored public key. No shared secret was typed, sent or stored.'],
        ['red', 'Look-alike domain → different origin → the authenticator offers no passkey. Nothing to phish.'],
        ['purple', 'Synced passkeys survive a lost phone. Device-bound security keys suit admins and high-risk staff.'],
        ['amber', 'Keep recovery strong (a second passkey, verified support process). A weak reset flow undoes the gain.']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    S.push({
      level: 'adv', id: 'passkeys', title: 'Passkeys and WebAuthn', pillar: 'Passwordless', file: 'passkey.py',
      tag: 'A <b>passkey</b> is a key pair made for one site. The device signs a fresh challenge, and the signature only works for the <b>real origin</b>.',
      code: [
        'import hashlib, secrets',
        '',
        '# Stand-ins: real authenticators use an asymmetric',
        '# key pair (often ECDSA P-256) in secure hardware.',
        'def make_keypair():   return "priv-1", "pub-1"',
        'def sign(priv, data): return hashlib.sha256(data).hexdigest()',
        'def verify(pub, data, sig): return sig == sign(None, data)',
        '',
        '# registration: a key pair for THIS site only',
        'priv, pub = make_keypair()',
        'SERVER_KEYS = {"aki": pub}   # no shared secret',
        '',
        '# login: a fresh random challenge',
        'challenge = secrets.token_bytes(32)',
        'def authenticator(origin, challenge):',
        '    if origin != "https://paperkite.example":',
        '        return None          # no key for that site',
        '    return sign(priv, origin.encode() + challenge)',
        '',
        'o = "https://paperkite.example"',
        'sig = authenticator(o, challenge)',
        'print(verify(SERVER_KEYS["aki"], o.encode() + challenge, sig))',
        'print(authenticator("https://paperkite-login.example", challenge))'
      ].join('\n'),
      html:
        L.I('dv', 20, 14, '<div class="hd">Aki’s phone</div><div class="idau-b">authenticator<br>' + L.span('ds', '') + '</div>', { w: 240, h: 200, cls: 'card green' }) +
        L.I('kp', 34, 120, L.span('kpt', ''), { w: 212, h: 80, cls: 'idau-note purple' }) +
        L.I('bw', 290, 14, '<div class="hd">Browser</div><div class="idau-b">origin it reports:<div style="margin-top:6px">' + L.span('og', '', 'idau-st') + '</div></div>', { w: 220, h: 200, cls: 'card blue' }) +
        L.I('sv', 540, 14, '<div class="hd">PaperKite server</div><div class="idau-b">' + L.span('pk', '') + '<div style="margin-top:8px">' + L.span('ch', '') + '</div><div style="margin-top:8px">' + L.span('vr', '') + '</div></div>', { w: 240, h: 200, cls: 'card gray' }) +
        L.I('ph', 290, 226, '<div class="hd">Look-alike page</div><div class="idau-b">paperkite-login.example asks Aki to “sign in”</div>', { w: 220, h: 96, cls: 'card red' }) +
        L.noteBox('n', 20, 334, 760, 54) +
        L.moral('m', 'Passkeys resist phishing: the key only answers its own site'),
      steps: L.steps(draw, [
        [[0], 'Passwords and one-time codes can both be typed into a fake site. <b>Passkeys</b>, built on the WebAuthn standard, replace them with a key pair.'],
        [[8, 9], 'At sign-up, Aki’s device creates a key pair <b>for this site only</b>. The private key stays on the device; her fingerprint or PIN unlocks it.'],
        [[10], 'The server stores only the <b>public key</b>. A database leak gives attackers nothing they can sign in with.'],
        [[12, 13], 'At login the server sends a fresh random <b>challenge</b>, so an old answer can never be replayed.'],
        [[14, 17, 19, 20], 'After the local unlock, the device signs the challenge together with the <b>site’s origin</b>, which the browser supplies, not the page.'],
        [[21], 'The server checks the signature with the stored public key. Valid: Aki is in, without typing a secret.'],
        [[15, 16, 22], 'On a look-alike site the browser reports the real origin, <b>paperkite-login.example</b>. No passkey exists for it, so there is nothing to steal or relay.'],
        [[2, 3], 'Passkeys can sync across a person’s devices through their platform account, or stay on one hardware security key for stricter needs.'],
        [[8], 'Plan the edges: account recovery, lost devices and shared PCs. The recovery path becomes the weakest door, so protect it.'],
        [[14, 15], 'Key pair per site, fresh challenge, origin checked by the browser.']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'refresh-rotation': {
      facts: [['Access token', 'Short-lived (minutes), sent to APIs, usually verified locally'],
        ['Refresh token', 'Longer-lived, sent only to the authorization server to get new access tokens'],
        ['Rotation', 'Each refresh returns a new refresh token and invalidates the old one'],
        ['Reuse detection', 'A used refresh token presented again → revoke the whole token family'],
        ['Revocation / introspection', 'RFC 7009 revokes tokens; RFC 7662 lets an API ask whether a token is still active']],
      pitfalls: ['Long-lived access tokens (days) because refresh “felt complicated”.',
        'Storing refresh tokens in localStorage, where any injected script can read them.',
        'Rotation without reuse detection: the thief and the app simply race.',
        'Logout that clears the browser but leaves refresh tokens valid on the server.'],
      uses: ['Mobile apps that stay signed in for weeks while access tokens last minutes.',
        'Risk systems that revoke a family when a token appears from a new country.'],
      interview: [{ q: 'Why keep access tokens short if you have revocation?', a: 'Self-contained access tokens are checked locally, so APIs do not see revocation unless they call introspection. A short lifetime bounds the damage of a leak without a network call on every request.' },
        { q: 'What happens with rotation when a refresh token is stolen?', a: 'Either the thief or the app uses it first; when the other presents the same token, the server sees reuse and revokes the family, forcing a fresh login and cutting the thief off.' }]
    },
    'sso-federation': {
      facts: [['IdP', 'Identity provider: authenticates users and issues signed assertions or tokens'],
        ['SP / RP', 'Service provider (SAML) or relying party (OIDC): the app that trusts the IdP'],
        ['SAML 2.0', 'XML-based federation standard, common in enterprise SaaS'],
        ['OpenID Connect', 'JSON/JWT identity layer on OAuth 2.0, common for web and mobile'],
        ['Single logout', 'Ending sessions at the IdP and every app; OIDC back-channel logout is one way']],
      pitfalls: ['Long app sessions that ignore IdP changes, so disabled users keep working for days.',
        'Not validating SAML signatures properly (signature wrapping attacks); use a maintained library.',
        'Allowing local passwords next to SSO, so offboarding misses them.'],
      uses: ['Company staff signing in to dozens of SaaS tools with one account and MFA.',
        'B2B SaaS products offering “SSO with your IdP” to enterprise customers.'],
      interview: [{ q: 'Why do disabled users sometimes keep access after offboarding?', a: 'Apps keep their own sessions or refresh tokens. Disabling at the IdP stops new logins only; you need short sessions, back-channel logout, SCIM deprovisioning or periodic rechecks.' },
        { q: 'SAML or OIDC for a new app?', a: 'OIDC is usually simpler for new web and mobile apps; many enterprise customers still require SAML, so B2B products often support both.' }]
    },
    'rbac-abac': {
      facts: [['RBAC', 'Permissions grouped into roles; users get roles'],
        ['ABAC', 'Rules over attributes of user, resource, action and context'],
        ['ReBAC', 'Relationship-based: access follows links such as “member of team that owns doc”'],
        ['Least privilege', 'Grant only what a task needs; review and remove the rest'],
        ['Separation of duties', 'No one person both creates and approves the same thing']],
      pitfalls: ['Role explosion: a new role for every exception until nobody understands them.',
        'Checking roles in many scattered if-statements instead of one policy function.',
        'Forgetting deny-by-default for new actions.'],
      uses: ['Expense and purchase approval with limits by role and amount.',
        'Multi-tenant SaaS where every query also filters by tenant id.'],
      interview: [{ q: 'When would you add ABAC to RBAC?', a: 'When decisions depend on data — ownership, department, amount, time or location — that roles alone cannot express without exploding into many roles.' },
        { q: 'How do OAuth scopes relate to user roles?', a: 'Scopes limit what a client app may do on the user’s behalf. The effective permission is the overlap of the user’s permissions and the app’s granted scopes.' }]
    },
    'passkeys': {
      facts: [['WebAuthn', 'W3C browser API for public-key credentials; with CTAP it forms FIDO2'],
        ['Relying party ID', 'The domain a credential is bound to; the browser enforces it'],
        ['Challenge', 'Random value from the server, signed by the authenticator to prove freshness'],
        ['Synced vs device-bound', 'Synced passkeys move through a platform account; device-bound keys never leave one device'],
        ['User verification', 'Local check (biometric or PIN) on the device; the biometric never goes to the server']],
      pitfalls: ['Keeping a weak SMS reset that bypasses passkeys entirely.',
        'Allowing only one passkey per account, so a lost phone means a support call.',
        'Assuming biometrics are sent to the server; they stay on the device.'],
      uses: ['Consumer sign-in that removes passwords and phishing-prone codes.',
        'Hardware security keys for administrators and finance staff.'],
      interview: [{ q: 'Why are passkeys phishing-resistant?', a: 'The browser binds each request to the real origin and the authenticator only uses credentials for the matching relying party ID, so a look-alike domain gets no signature.' },
        { q: 'What does the server store for a passkey?', a: 'A credential id, the public key, and metadata such as a sign counter. No secret that could be replayed.' }]
    }
  });
})();
