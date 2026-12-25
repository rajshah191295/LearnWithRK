/* Identity & Auth track: Real world (level 'pro'): a token-leak incident, an enterprise SSO rollout in Japan,
 * and an auth design review for web + mobile.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the IDAU kit from core.js: one draw(a, k) per lesson paints the full end state of step k.
 * People, companies and figures are fictional examples. Legal points are general education, not legal advice. */
(function () {
  'use strict';
  var K = window.IDAU, kv = K.kv, chk = K.chk, comma = K.comma;
  var S = [];

  /* ======================= 13. Incident: tokens in the logs ======================= */
  (function () {
    var L = new K.L('idau-in-');
    /* log line: [before, secret or '', after] */
    var LOGS = [
      ['10:01 GET /orders auth=', 'Bearer eyJ.aa.bb', ''],
      ['10:02 POST /token ', 'refresh_token=rt-9f3a', ''],
      ['10:02 GET /health', '', ''],
      ['10:03 GET /orders auth=', 'Bearer eyJ.cc.dd', ''],
      ['10:04 POST /token ', 'refresh_token=rt-77c1', '']
    ];
    /* secret: kind (0 access, 1 refresh), logged at (minutes after 10:00) */
    var SEC = [[0, 1], [1, 2], [0, 3], [1, 4]];
    var ACCESS = 15, FOUND = 40;                            /* access token minutes; found at 10:40 */
    var hm = function (m) { return (10 + Math.floor(m / 60)) + ':' + ('0' + (m % 60)).slice(-2); };
    var EXPIRES = SEC.map(function (s) { return s[0] === 0 ? s[1] + ACCESS : null; });
    var nSec = LOGS.filter(function (l) { return l[1]; }).length;
    chk(nSec === 4 && SEC.length === 4 && EXPIRES[0] === 16 && EXPIRES[2] === 18 && EXPIRES[2] < FOUND && hm(FOUND) === '10:40', 'incident');
    var TL = [['10:40', 'Tokens spotted in shared logs'], ['10:55', 'Scope: 4 secrets in the window'], ['11:10', 'Refresh tokens revoked'],
      ['11:40', 'Token use checked: no misuse'], ['13:00', 'Redaction filter deployed'], ['Day 2', 'Log copies purged, access narrowed'], ['Day 5', 'Alert added, blameless review']];
    var TLAT = [0, 1, 1, 2, 3, 4, 5, 6, 6, 6];               /* last timeline row visible at each step */
    var KIND = ['access token', 'refresh token'];

    var draw = function (a, k) {
      var on = ['lg', 'tl'];
      if (k >= 1) on.push('tb');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      LOGS.forEach(function (l, i) {
        if (!l[1]) return;
        L.text(a, 's' + i, k >= 5 ? '[REDACTED]' : l[1]);
        L.cls(a, 's' + i, 'idau-sec', k >= 1 && k < 5);
      });
      TL.forEach(function (t, i) { L.cls(a, 't' + i, 'idau-dim', i > TLAT[k]); L.tone(a, 't' + i, i === TLAT[k] && k < 9 ? 'amber' : ''); });
      SEC.forEach(function (s, i) {
        var st = k < 2 ? 'found' : s[0] === 0 ? 'expired ' + hm(EXPIRES[i]) : k >= 3 ? 'revoked' : 'valid: up to 30 days';
        L.text(a, 'x' + i, st);
        L.tone(a, 'x' + i, k < 2 ? 'amber' : s[0] === 0 ? 'gray' : k >= 3 ? 'green' : 'red');
      });
      L.text(a, 'use', k >= 4 ? 'last used from the users’ usual devices only' : '');
      var notes = [
        ['red', 'A debug line added last sprint printed whole request headers. The log platform is shared with 60 staff and a vendor.'],
        ['amber', 'Before acting, measure: which kinds of secrets, how many, over what time window, and who could read them.'],
        ['amber', 'Access tokens logged at 10:01 and 10:03 expired at 10:16 and 10:18, before anyone found them. Refresh tokens did not.'],
        ['green', 'Revoke by family, so any token already rotated from the leaked ones dies too. Two users sign in again: low cost.'],
        ['blue', 'Evidence matters for the report: token-use logs, device and network, before and after the leak window.'],
        ['green', 'Redact in the shared logging library (headers, token-shaped strings), not in each service.'],
        ['blue', 'Leaked data lives on in copies: the vendor’s index, exports, backups. Ask, delete, and get confirmation.'],
        ['purple', 'Detection makes the next one smaller. A blameless review asks what made the mistake easy, not who made it.'],
        ['amber', 'In Japan, a leak of personal data can create duties to report to the <b>PPC</b> and notify people. Involve legal early.']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    var html =
      L.I('lg', 20, 12, '<div class="hd">Shared log platform</div>' + LOGS.map(function (l, i) {
        return '<div class="idau-kv"><b style="text-align:left">' + l[0] + (l[1] ? L.span('s' + i, l[1]) : '') + l[2] + '</b></div>';
      }).join(''), { w: 470, h: 176, cls: 'card gray idau-tight' }) +
      L.I('tb', 20, 198, '<div class="hd">Secrets found</div><div class="idau-b">' + SEC.map(function (s, i) {
        return kv(KIND[s[0]] + ' · ' + hm(s[1]), L.span('x' + i, '', 'idau-st'));
      }).join('') + '<small>' + L.span('use', '') + '</small></div>', { w: 470, h: 152, cls: 'card purple idau-tight' }) +
      L.I('tl', 510, 12, '<div class="hd">Incident timeline</div>' + TL.map(function (t, i) {
        return '<div class="idau-kv" id="idau-in-t' + i + '"><i>' + t[0] + '</i><b style="text-align:right">' + t[1] + '</b></div>';
      }).join(''), { w: 270, h: 338, cls: 'card amber idau-tight' }) +
      L.noteBox('n', 20, 360, 760, 52) +
      L.moral('m', 'Scope it, contain by lifetime, fix the cause, then make the next one smaller', 404);

    S.push({
      level: 'pro', id: 'token-leak-incident', title: 'Incident: Tokens in the Logs', pillar: 'Incident', file: 'incident.py',
      tag: 'Kumo Logistics finds bearer tokens in a shared log platform. Work it like a pro: <b>scope</b>, <b>contain by token lifetime</b>, fix the cause, add detection.',
      code: [
        'import re',
        '',
        'LOGS = [',
        '    "10:01 GET /orders auth=Bearer eyJ.aa.bb",',
        '    "10:02 POST /token refresh_token=rt-9f3a",',
        '    "10:02 GET /health",',
        '    "10:03 GET /orders auth=Bearer eyJ.cc.dd",',
        '    "10:04 POST /token refresh_token=rt-77c1",',
        ']',
        'SECRET = re.compile(r"Bearer \\S+|refresh_token=\\S+")',
        '',
        'found = [m for l in LOGS for m in SECRET.findall(l)]',
        'print(len(found))                  # 4 secrets',
        'rts = [f.split("=")[1] for f in found',
        '       if f.startswith("refresh_token=")]',
        'print("revoke:", rts)   # [\'rt-9f3a\', \'rt-77c1\']',
        '',
        'def redact(line):          # the permanent fix',
        '    return SECRET.sub("[REDACTED]", line)',
        '',
        'print(redact(LOGS[1]))',
        '# 10:02 POST /token [REDACTED]'
      ].join('\n'),
      html: html,
      steps: L.steps(draw, [
        [[2, 3, 4, 5, 6, 7, 8], '10:40. A security engineer at Kumo Logistics spots full <b>Authorization headers</b> in the shared log platform.'],
        [[9, 11, 12], 'First, <b>scope it</b>. A scan of the window finds 4 secrets in 5 lines: 2 access tokens and 2 refresh tokens.'],
        [[13, 14], 'Triage by lifetime. The access tokens lived 15 minutes and were already expired. The <b>refresh tokens</b> are valid for up to 30 days: they are the real risk.'],
        [[15], 'Contain: revoke both refresh tokens and their whole families. The two affected users simply sign in again.'],
        [[15], 'Investigate: were they used by anyone else? Token-use records show refreshes only from the users’ usual devices.'],
        [[17, 18, 20, 21], 'Fix the cause, not the symptom: a <b>redaction filter</b> in the shared logging library, so no service can log a credential again.'],
        [[3, 6], 'Clean up: delete the affected entries, including copies held by the log vendor, and narrow who can read raw logs.'],
        [[9], 'Add detection: an alert on token-shaped strings in logs. Then a blameless review, written up within the week.'],
        [[0], 'If personal data is involved, Japan’s <b>APPI</b> (個人情報保護法) may require a report to the Personal Information Protection Commission. Check the official source with legal.'],
        [[17, 18], 'Scope, contain, fix, detect, and write it down.']
      ])
    });
  })();

  /* ======================= 14. Client project: enterprise SSO ======================= */
  (function () {
    var L = new K.L('idau-es-');
    var STAFF = 2400;
    var WAVES = [['IT pilot', 40, 'weeks 1–2'], ['Head office', 560, 'weeks 3–5'], ['Factories', 1800, 'weeks 6–10']];
    var total = WAVES.reduce(function (s, w) { return s + w[1]; }, 0);
    var MAP = [['sub', 'external_id'], ['email', 'email'], ['name', 'display_name'], ['groups', 'role']];
    var GROUPS = [['pk-admins', 'admin'], ['pk-staff', 'member']];
    var REQ = ['SSO: SAML 2.0 or OIDC', 'MFA enforced by their IdP', 'Joiners and leavers automatic', 'Audit log of sign-ins', 'Japanese screens and emails'];
    var DONE = [2, 8, 5, 8, 7];                               /* step at which each requirement is ticked */
    chk(total === STAFF && WAVES[2][1] / STAFF === 0.75 && REQ.length === DONE.length, 'enterprise-sso');

    var draw = function (a, k) {
      var on = ['br'];
      if (k >= 1) on.push('rq');
      if (k >= 2 && k <= 5) on.push('mp');
      if (k >= 4 && k <= 5) on.push('sc');
      if (k >= 6) on.push('wv');
      if (k <= 8) on.push('n'); else on.push('m');
      L.paint(a, on);
      REQ.forEach(function (r, i) { L.text(a, 'q' + i, k >= DONE[i] ? '<span class="idau-ok">✓</span>' : '☐'); });
      L.tone(a, 'g0 g1', k === 3 ? 'amber' : '');
      L.text(a, 'su', k === 5 ? 'PATCH active=false → <span class="idau-no">login blocked</span>' :
        'POST /Users s-0077 · Ito Mei<br>role member · active ✓<br><small>phone: dropped (not needed)</small>');
      L.tone(a, 'sc', k === 5 ? 'red' : 'green');
      WAVES.forEach(function (w, i) { L.bar(a, 'b' + i, k >= 6 ? w[1] / WAVES[2][1] : 0); });
      var notes = [
        ['gray', 'Large Japanese companies often send a security check sheet before a contract. SSO, MFA and audit logs are usually on it.'],
        ['blue', 'Turn the check sheet into a list you can tick, and agree it with their IT team in writing.'],
        ['purple', 'Use the IdP’s stable id (sub or NameID) as the key. Emails change when people marry or move domains.'],
        ['amber', 'Their IT team manages access in their IdP. PaperKite only reads groups and maps them to roles.'],
        ['green', 'SCIM (RFC 7643/7644) creates users before day one. Fields PaperKite does not need are not stored.'],
        ['red', 'Leaver handled by their HR process → IdP → SCIM. No ticket to PaperKite support needed.'],
        ['blue', 'Waves limit the blast radius. Factories go last: shifts, shared PCs and the most staff (' + Math.round(100 * WAVES[2][1] / STAFF) + '%).'],
        ['amber', 'Shared PCs on the factory floor: short idle timeout, no “stay signed in”, a big sign-out button.'],
        ['red', 'Break-glass: one local admin outside SSO, strong MFA, credentials sealed, every use logged and reviewed.']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    S.push({
      level: 'pro', id: 'enterprise-sso-rollout', title: 'Client Project: Enterprise SSO in Japan', pillar: 'Client project', file: 'sso_rollout.py',
      tag: 'A 2,400-person manufacturer will buy PaperKite only with <b>SSO through its own IdP</b>. Plan the mapping, provisioning, rollout waves and a way back in.',
      code: [
        'STAFF = 2400',
        'WAVES = [("IT pilot", 40), ("Head office", 560),',
        '         ("Factories", 1800)]',
        'assert sum(n for _, n in WAVES) == STAFF',
        '',
        '# IdP claim -> PaperKite field (agreed in writing)',
        'MAPPING = {"sub": "external_id", "email": "email",',
        '           "name": "display_name", "groups": "role"}',
        'GROUP_TO_ROLE = {"pk-admins": "admin",',
        '                 "pk-staff": "member"}',
        '',
        'def provision(scim_user):       # SCIM POST /Users',
        '    u = {MAPPING[k]: v for k, v in scim_user.items()',
        '         if k in MAPPING}       # drop the rest',
        '    u["role"] = GROUP_TO_ROLE[u["role"]]',
        '    u["active"] = True',
        '    return u',
        '',
        'def deprovision(u):             # SCIM active=false',
        '    u["active"] = False         # login stops now',
        '    return u',
        '',
        'u = provision({"sub": "s-0077",',
        '    "email": "ito@sakura.example", "name": "Ito Mei",',
        '    "groups": "pk-staff", "phone": "090-0000-0000"})',
        'print(u)',
        'print(deprovision(u)["active"])   # False'
      ].join('\n'),
      html:
        L.card('br', 20, 12, 250, 158, 'Client brief', '<b>Sakura Systems</b>, manufacturer<br>' + comma(STAFF) + ' staff, 3 factories<br>' +
          'IdP: their own (for example Microsoft Entra ID, Okta or HENNGE One)<br>セキュリティチェックシート first', 'gray') +
        L.I('rq', 290, 12, '<div class="hd">Must-haves</div>' + REQ.map(function (r, i) { return kv(r, L.span('q' + i, '☐')); }).join(''), { w: 490, h: 158, cls: 'card blue idau-tight' }) +
        L.I('mp', 20, 182, '<div class="hd">Attribute mapping</div>' + MAP.map(function (m) { return kv(m[0], '→ ' + m[1]); }).join('') +
          GROUPS.map(function (g, i) { return '<div class="idau-kv" id="idau-es-g' + i + '"><i>' + g[0] + '</i><b>→ ' + g[1] + '</b></div>'; }).join(''), { w: 370, h: 176, cls: 'card purple idau-tight' }) +
        L.I('sc', 410, 182, '<div class="hd">SCIM from their IdP</div><div class="idau-b">' + L.span('su', '') + '</div>', { w: 370, h: 176, cls: 'card green' }) +
        L.I('wv', 20, 182, '<div class="hd">Rollout waves</div>' + WAVES.map(function (w, i) {
          return '<div class="idau-b" style="margin-top:6px"><b>' + w[0] + '</b> · ' + comma(w[1]) + ' people · ' + w[2] + '</div><div class="idau-bar blue"><i id="idau-es-b' + i + '"></i></div>';
        }).join(''), { w: 760, h: 176, cls: 'card blue' }) +
        L.noteBox('n', 20, 368, 760, 52) +
        L.moral('m', 'Enterprise SSO is a project: mapping, provisioning, waves and a way back in', 404),
      steps: L.steps(draw, [
        [[0], 'Sakura Systems, a manufacturer with 2,400 staff, will buy PaperKite only if staff sign in with their <b>company IdP</b>. Their security team sends a check sheet first.'],
        [[0], 'Their must-haves: SSO (SAML 2.0 or OIDC), MFA enforced by their IdP, automatic <b>joiner and leaver</b> handling, sign-in audit logs, and Japanese screens.'],
        [[5, 6, 7], 'Agree the <b>attribute mapping</b> early: which claim is the stable user id, which is the email, and how IdP groups become app roles.'],
        [[8, 9, 14], 'Roles come from <b>IdP groups</b>, so their IT team manages access in one place: pk-admins → admin, pk-staff → member.'],
        [[11, 12, 13, 15, 22, 23, 24, 25], '<b>SCIM</b> pushes new joiners before their first day. Fields PaperKite does not need, like phone, are dropped: collect only what you use.'],
        [[18, 19, 20, 26], 'For leavers, SCIM sets active = false and login stops at once. This is the control the client’s auditors care about most.'],
        [[1, 2, 3], 'Roll out in waves: an IT pilot of 40, head office (560), then the factories (1,800). Each wave ends with a go / no-go check.'],
        [[1, 2], 'Factory floors use <b>shared PCs</b>: short idle timeouts, no “stay signed in”, and a clear sign-out button.'],
        [[0], 'Keep a <b>break-glass</b> admin account outside SSO, locked away with strong MFA, in case the IdP itself is down.'],
        [[3], 'Write the plan down, tick the check sheet, and roll out in waves.']
      ])
    });
  })();

  /* ======================= 15. Design review: where do tokens live? ======================= */
  (function () {
    var L = new K.L('idau-dr-');
    var CR = ['xss', 'ops', 'effort', 'csrf'];
    var CRL = ['XSS exposure', 'Operations', 'Build effort', 'CSRF work'];
    var W1 = [0.40, 0.25, 0.20, 0.15], W2 = [0.20, 0.25, 0.30, 0.25];
    var OPT = [['A', 'localStorage', [1, 3, 5, 5]], ['B', 'BFF + cookie', [4, 4, 3, 3]], ['C', 'memory only', [3, 2, 3, 5]]];
    var score = function (o, w) { return Math.round(100 * o[2].reduce(function (s, v, i) { return s + v * w[i]; }, 0)) / 100; };
    var S1 = OPT.map(function (o) { return score(o, W1); }), S2 = OPT.map(function (o) { return score(o, W2); });
    var sum = function (w) { return Math.round(100 * w.reduce(function (s, v) { return s + v; }, 0)); };
    chk(sum(W1) === 100 && sum(W2) === 100 && S1.join() === '2.9,3.65,3.05' && S2.join() === '3.7,3.45,3.25', 'design-review');
    var f2 = function (v) { return v.toFixed(2); };

    var draw = function (a, k) {
      var on = [];
      if (k >= 0) on.push('o0');
      if (k >= 2) on.push('o2');
      if (k >= 3) on.push('o1');
      if (k >= 4 && k !== 6 && k !== 7) on.push('cr');
      if (k === 6) on.push('mob');
      if (k === 7) on.push('api');
      if (k >= 5) on.push('sc');
      if (k <= 8) on.push('n'); else on.push('m');
      if (k === 0) on.push('ctx');
      L.paint(a, on);
      var w = k === 8 ? W2 : W1, sc = k === 8 ? S2 : S1;
      CR.forEach(function (c, i) { L.text(a, 'w' + i, Math.round(100 * w[i]) + '%'); L.bar(a, 'wb' + i, w[i] / 0.4); });
      OPT.forEach(function (o, i) {
        L.text(a, 'v' + i, f2(sc[i]));
        L.bar(a, 'sb' + i, sc[i] / 5);
        var best = sc.indexOf(Math.max.apply(null, sc)) === i;
        L.tone(a, 'o' + i, k >= 5 && best ? 'green' : ['red', 'blue', 'amber'][i]);
        L.text(a, 'os' + i, k >= 5 ? 'score ' + f2(sc[i]) : '');
      });
      L.tone(a, 'cr', k === 8 ? 'amber' : 'purple');
      var notes = [
        ['gray', 'Kotoba Learn: a web app (React SPA), iOS and Android apps, and one API. Launch is in six weeks.'],
        ['red', 'Any script that runs on the page (an XSS bug, a compromised npm package) can read localStorage and send tokens away.'],
        ['amber', 'Memory-only tokens vanish on reload and need a silent refresh trick. An injected script can still call APIs while the tab is open.'],
        ['blue', 'The BFF holds tokens server-side; the browser holds an HttpOnly, SameSite cookie. Add CSRF protection for state-changing requests.'],
        ['purple', 'Weights are a team decision. Write them down before scoring, so the result is not reverse-engineered.'],
        ['green', 'Weighted totals: A ' + f2(S1[0]) + ' · C ' + f2(S1[2]) + ' · <b>B ' + f2(S1[1]) + '</b>. Decision: BFF for the web app.'],
        ['blue', 'Native apps: system browser (not an embedded WebView), authorization code + PKCE, tokens in the OS secure storage.'],
        ['purple', 'One API, one issuer: every request is checked the same way, whether it came through the BFF or a phone.'],
        ['amber', 'With build effort weighted highest, A would win (' + f2(S2[0]) + ' vs ' + f2(S2[1]) + '). The record shows why B was chosen.']
      ];
      if (k <= 8) L.note(a, 'n', notes[k][0], notes[k][1]);
    };

    var desc = ['SPA keeps tokens in <b>localStorage</b>', 'a <b>BFF</b> keeps tokens; browser gets a cookie', 'SPA keeps tokens in <b>memory</b> only'];
    S.push({
      level: 'pro', id: 'auth-design-review', title: 'Design Review: Web, Mobile and One API', pillar: 'Architecture', file: 'design_review.py',
      tag: 'A startup must decide <b>where tokens live</b> before launch. Compare options against weighted criteria, and write down why.',
      code: [
        'W = {"xss": 0.40, "ops": 0.25,',
        '     "effort": 0.20, "csrf": 0.15}',
        '# scores: 1 = bad ... 5 = good',
        'OPTIONS = {',
        '    "A localStorage": {"xss": 1, "ops": 3,',
        '                       "effort": 5, "csrf": 5},',
        '    "B BFF + cookie": {"xss": 4, "ops": 4,',
        '                       "effort": 3, "csrf": 3},',
        '    "C memory only":  {"xss": 3, "ops": 2,',
        '                       "effort": 3, "csrf": 5},',
        '}',
        'def score(o, w):',
        '    total = sum(w[c] * s for c, s in o.items())',
        '    return round(total, 2)',
        '',
        'for name, o in OPTIONS.items():',
        '    print(name, score(o, W))   # 2.9 3.65 3.05',
        '',
        '# what if build speed mattered most?',
        'W2 = {"xss": 0.20, "ops": 0.25,',
        '      "effort": 0.30, "csrf": 0.25}',
        'for name, o in OPTIONS.items():',
        '    print(name, score(o, W2))  # 3.7 3.45 3.25'
      ].join('\n'),
      html:
        OPT.map(function (o, i) {
          return L.I('o' + i, 20 + i * 260, 12, '<div class="hd">Option ' + o[0] + '</div><div class="idau-b">' + desc[i] + '<br>' + L.span('os' + i, '') + '</div>', { w: 240, h: 110, cls: 'card gray' });
        }).join('') +
        L.I('ctx', 20, 134, '<div class="hd">Kotoba Learn</div><div class="idau-b">web SPA · iOS · Android · one API<br>one identity provider, OIDC</div>', { w: 370, h: 150, cls: 'card gray' }) +
        L.I('cr', 20, 134, '<div class="hd">Criteria weights</div>' + CR.map(function (c, i) {
          return '<div class="idau-b" style="display:flex;justify-content:space-between"><span>' + CRL[i] + '</span><b>' + L.span('w' + i, '') + '</b></div><div class="idau-bar purple" style="margin-top:2px;height:7px"><i id="idau-dr-wb' + i + '"></i></div>';
        }).join(''), { w: 370, h: 180, cls: 'card purple' }) +
        L.I('mob', 20, 134, '<div class="hd">Mobile apps</div><div class="idau-b">app → system browser → /authorize + PKCE<br>→ code → /token<br>→ tokens in Keychain / Keystore<br><small>no embedded WebView login</small></div>', { w: 370, h: 180, cls: 'card blue' }) +
        L.I('api', 20, 134, '<div class="hd">The API</div><div class="idau-b">verify JWT signature (issuer JWKS)<br>check iss · aud · exp · scope<br>same rules for every client</div>', { w: 370, h: 180, cls: 'card purple' }) +
        L.I('sc', 410, 134, '<div class="hd">Weighted score (out of 5)</div>' + OPT.map(function (o, i) {
          return '<div class="idau-b" style="display:flex;justify-content:space-between;margin-top:8px"><span>' + o[0] + ' · ' + o[1] + '</span><b>' + L.span('v' + i, '') + '</b></div><div class="idau-bar green"><i id="idau-dr-sb' + i + '"></i></div>';
        }).join(''), { w: 370, h: 180, cls: 'card green' }) +
        L.noteBox('n', 20, 326, 760, 64) +
        L.moral('m', 'On the web keep tokens away from page scripts; on mobile use PKCE and the keychain'),
      steps: L.steps(draw, [
        [[0], 'Kotoba Learn has a web app, iOS and Android apps and one API. The team must choose where tokens live before launch.'],
        [[4, 5], 'Option A: the SPA stores tokens in <b>localStorage</b>. Simple, but any injected script can read them and send them away.'],
        [[8, 9], 'Option C: tokens only in <b>memory</b>. Safer from theft at rest, but lost on reload, and injected scripts can still use them while the page is open.'],
        [[6, 7], 'Option B: a <b>backend-for-frontend</b> (BFF) runs the OAuth flow and keeps tokens server-side. The browser only holds an HttpOnly, SameSite cookie.'],
        [[0, 1], 'The team weighs four criteria. XSS exposure matters most (40%), then operations (25%), build effort (20%) and CSRF work (15%).'],
        [[11, 12, 13, 15, 16], 'Score each option from 1 to 5 and weight it: A 2.90, C 3.05, <b>B 3.65</b>. The BFF wins for the web app.'],
        [[2], 'Mobile apps use the <b>authorization code flow with PKCE</b> in the system browser and keep tokens in the OS keychain or keystore.'],
        [[2], 'The API trusts one issuer and checks every access token’s signature, iss, aud, exp and scope, whichever client sent it.'],
        [[18, 19, 20, 21, 22], 'Weights decide. If build speed had mattered most, A would have won, 3.70 to 3.45. Write the weights in the decision record.'],
        [[16], 'Options, weights, scores, and a written reason.']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'token-leak-incident': {
      facts: [['Blast radius', 'Which secrets, how many, which users, what time window, who could read them'],
        ['Contain by lifetime', 'Expired tokens need no action; long-lived ones (refresh tokens, API keys, client secrets) are revoked first'],
        ['Redaction', 'Remove credentials before logs are written, in one shared library'],
        ['APPI', 'Japan’s Act on the Protection of Personal Information; certain leaks must be reported to the PPC (check the official source)'],
        ['Blameless review', 'Focus on the conditions that allowed the mistake and the fixes, not on blame']],
      pitfalls: ['Revoking everything at once without scoping, logging out every customer at peak time.',
        'Deleting the evidence before the investigation is done.',
        'Fixing only the one service that logged, not the shared logger.',
        'Forgetting copies at vendors, in exports and in backups.'],
      uses: ['Secret-scanning alerts on logs, tickets and chat tools.',
        'Incident runbooks with a “token leak” play: scope, revoke, verify, report.'],
      interview: [{ q: 'You find access and refresh tokens in logs. What do you do first?', a: 'Scope the exposure (kinds, count, window, readers), then contain by lifetime: revoke refresh tokens and any long-lived credentials, check whether they were used, fix the logging, purge copies, and decide on reporting with legal.' },
        { q: 'Why does token lifetime change the urgency?', a: 'A 15-minute access token found an hour later is already dead; a 30-day refresh token can mint new access tokens, so it is the real exposure.' }]
    },
    'enterprise-sso-rollout': {
      facts: [['SCIM 2.0', 'RFC 7643/7644: standard API for creating, updating and deactivating users'],
        ['JIT provisioning', 'Create the account at first SSO login; simpler, but leavers are not removed automatically'],
        ['Attribute mapping', 'Agreed list of IdP claims → app fields; the stable id is the key'],
        ['Break-glass account', 'Emergency local admin, outside SSO, strongly protected and monitored'],
        ['Security check sheet', 'Common pre-contract questionnaire from Japanese enterprises (セキュリティチェックシート)']],
      pitfalls: ['Keying users by email, then breaking accounts when emails change.',
        'Leaving local passwords enabled after SSO, so leavers keep a back door.',
        'Rolling out to everyone on one day with no pilot and no rollback plan.',
        'Collecting more personal data than the app needs.'],
      uses: ['B2B SaaS sales to large companies, where SSO and SCIM are often required.',
        'Group-to-role mapping so customer IT teams manage access without vendor tickets.'],
      interview: [{ q: 'SCIM or just-in-time provisioning?', a: 'JIT is quick to build but only creates users at login and never removes them. SCIM also handles updates and deactivation, which auditors care about, so enterprise customers usually want SCIM.' },
        { q: 'How do you avoid lockout if the customer’s IdP goes down?', a: 'Keep a documented break-glass admin outside SSO with strong MFA, sealed credentials and alerting on every use.' }]
    },
    'auth-design-review': {
      facts: [['BFF', 'Backend-for-frontend: a server component that runs OAuth for the SPA and keeps tokens server-side'],
        ['Native app guidance', 'RFC 8252: use the system browser and PKCE, not an embedded WebView'],
        ['Secure storage', 'iOS Keychain, Android Keystore-backed storage for tokens on devices'],
        ['Weighted decision matrix', 'Criteria × weights × scores; record weights before scoring'],
        ['ADR', 'Architecture decision record: context, options, decision, consequences']],
      pitfalls: ['Choosing localStorage “for now” and never revisiting it.',
        'Logging in inside an embedded WebView, where the app can see the password.',
        'Different token rules for web and mobile clients of the same API.',
        'Scoring options first and picking weights afterwards to fit a favourite.'],
      uses: ['Startup architecture reviews before launch or a security audit.',
        'Migrating an SPA from localStorage tokens to a BFF with cookies.'],
      interview: [{ q: 'Why is localStorage risky for tokens?', a: 'Any script running on the page can read it, so one XSS bug or a compromised dependency can steal tokens and use them elsewhere. HttpOnly cookies are not readable by scripts.' },
        { q: 'Does a BFF remove the need for CSRF protection?', a: 'No. Cookies are sent automatically, so state-changing requests still need SameSite cookies plus a CSRF token or origin checks.' }]
    }
  });
})();
