/* OWASP Top 10 Hands-on track: Intermediate lessons (level 'mid').
 * Password storage (A02) · login attacks (A07) · security misconfiguration (A05) · outdated components (A06).
 * Uses the helpers in core.js (window.OWT). Every class and id starts with owt- (CSS: core.css, intermediate.css).
 * People, companies, packages, advisories and figures are fictional examples; speeds are example figures. */
(function () {
  'use strict';
  var I = LL.item, OWT = window.OWT;
  var tone = OWT.tone, box = OWT.box, note = OWT.note, row = OWT.row, moral = OWT.moral;
  var S = [];

  /* ======================= 5. Password storage ======================= */
  var PW_U = ['mika', 'ren', 'aiko'];
  var PW_PLAIN = ['sakura2024', 'sakura2024', 'K9#vtQ2!pm'];
  /* md5 hex digests of the passwords above (checked with Python hashlib) */
  var PW_MD5 = ['7f8d7452…3efe', '7f8d7452…3efe', 'f330bff3…c786'];
  var PW_SALT = ['salt 3a91… · hash e04b…', 'salt c7d2… · hash 51fa…', 'salt 08be… · hash 9c3d…'];
  var PW_LIST = 1e9, PW_FAST = 1e10, PW_SLOW = 1e4;            /* example word list and guesses per second */
  var PW_TF = PW_LIST / PW_FAST, PW_TS = PW_LIST / PW_SLOW / 3600;
  if (PW_TF !== 0.1 || PW_TS.toFixed(1) !== '27.8' || PW_MD5[0] !== PW_MD5[1] || PW_PLAIN[0] !== PW_PLAIN[1]) throw new Error('password-storage: data');
  var pwRows = PW_U.map(function (u, i) { return 'owt-pw-r' + i; });

  var pw = {
    level: 'mid', id: 'password-storage', title: 'Storing Passwords Safely', pillar: 'A02 Crypto', file: 'passwords.py',
    tag: 'Assume the user table will leak one day. A <b>salted, slow</b> password hash turns that leak from instant into very expensive.',
    code: [
      'import hashlib, hmac, os',
      'pw = b"sakura2024"',
      'print(hashlib.md5(pw).hexdigest())   # 7f8d7452...: same for everyone',
      '# fast hashes: an attacker tries billions per second',
      '',
      'salt = os.urandom(16)                 # new random salt per user',
      'def slow_hash(pw, salt):',
      '    return hashlib.scrypt(pw, salt=salt, n=2**14, r=8, p=1)',
      'stored = (salt, slow_hash(pw, salt))  # keep salt + hash',
      '',
      'def verify(pw, stored):',
      '    salt, h = stored',
      '    return hmac.compare_digest(slow_hash(pw, salt), h)',
      'print(verify(b"sakura2024", stored))  # True',
      '',
      'GUESSES = 10**9                       # example word list',
      'print(GUESSES / 10**10, "s fast")     # 0.1 s',
      'print(GUESSES / 10**4 / 3600, "h slow")  # 27.8 h'
    ].join('\n'),
    html:
      I('owt-pw-tl', 20, 4, 'table <b>users</b> · what the database stores', { cls: 'label hidden' }) +
      PW_U.map(function (u, i) {
        return row('owt-pw-r' + i, 20, 26 + i * 38, 460, '<span class="owt-tag">' + u + '</span><span class="owt-l owt-mono" id="owt-pw-s' + i + '">–</span>', 'gray', 32);
      }).join('') +
      box('owt-pw-atk', 500, 26, 280, 'attacker with a copy of the table', '<span class="owt-q" id="owt-pw-at">–</span>', 'red') +
      note('owt-pw-same', 20, 150, 460, '<b>mika</b> and <b>ren</b> have the same hash, so they have the same password. Crack one, get both.', 'amber') +
      note('owt-pw-salt', 20, 150, 460, 'A <b>salt</b> is random bytes stored next to the hash. The same password now gives a different hash for every user, so precomputed tables are useless.', 'green') +
      I('owt-pw-bars', 20, 210, '<span class="owt-k">time to try 1 billion guesses · example speeds</span>' +
        '<div class="owt-hb red"><span>fast hash</span><span class="owt-hbt"><i id="owt-pw-b0"></i></span><b>0.1 s</b></div>' +
        '<div class="owt-hb green" style="margin-top:8px"><span>slow hash</span><span class="owt-hbt"><i id="owt-pw-b1"></i></span><b>27.8 h</b></div>', { w: 460, cls: 'owt-box gray hidden' }) +
      box('owt-pw-ver', 500, 150, 280, 'login check',
        '<span class="owt-line">typed password + stored salt</span><span class="owt-line">→ scrypt again</span><span class="owt-line">→ <b>compare_digest</b> with stored hash</span>', 'blue') +
      I('owt-pw-alg', 500, 270, '<span class="owt-k">use a library, pick one</span><div class="owt-chips"><span class="chip green">Argon2id</span><span class="chip green">scrypt</span><span class="chip green">bcrypt</span><span class="chip green">PBKDF2</span></div>', { w: 280, cls: 'owt-box green hidden' }) +
      I('owt-pw-a02', 20, 300, '<span class="owt-k">A02 is wider than passwords</span><div class="owt-chips"><span class="chip blue">HTTPS everywhere + HSTS</span><span class="chip blue">encrypt sensitive data at rest</span><span class="chip blue">keys in a secret store</span><span class="chip blue">no home-made crypto</span></div>', { w: 460, cls: 'owt-box blue hidden' }) +
      moral('owt-pw-moral', 'Store a salted, slow hash from a library, never the password itself'),
    steps: []
  };
  pw.steps = OWT.steps(pw, {
    spec: [[0, 9, ['owt-pw-tl'].concat(pwRows)], [0, 4, 'owt-pw-atk'], [1, 3, 'owt-pw-same'], [3, 9, 'owt-pw-salt'], [4, 9, 'owt-pw-bars'],
      [5, 9, 'owt-pw-ver'], [6, 9, 'owt-pw-alg'], [7, 9, 'owt-pw-a02'], [8, 9, 'owt-pw-moral']],
    lines: function (match) {
      return [match('pw = b"sakura2024"'), match('hashlib.md5'), match('fast hashes'), match('salt = os.urandom', 'stored = (salt'),
        match('def slow_hash', 'hashlib.scrypt', 'GUESSES = ', 's fast', 'h slow'), match('def verify', 'compare_digest', 'print(verify'),
        match('hashlib.scrypt'), match('import hashlib'), match('stored = (salt')];
    },
    says: [
      'Sakura Ticket once stored passwords <b>as typed</b>. If the table leaks, every password is readable at once, and people reuse them on other sites.',
      'Next attempt: store an <b>MD5 hash</b>. But mika and ren both chose sakura2024, so their hashes are <b>identical</b>.',
      'Attackers keep huge lists of common passwords with their hashes. sakura2024 is found by a simple <b>lookup</b>, no cracking needed.',
      'Fix one: a random <b>salt</b> per user, stored with the hash. Same password, different hash. The precomputed lists stop working.',
      'Fix two: a <b>slow</b> hash. A fast hash lets a GPU rig try 1 billion guesses in 0.1 s (example speed). A tuned slow hash makes it about <b>27.8 hours</b>.',
      'At login, hash the typed password again with the <b>stored salt</b> and compare with hmac.compare_digest, which takes the same time whether the hashes match early or late.',
      'Do not invent this yourself. Use a password-hashing algorithm from a well-known library: <b>Argon2id</b>, scrypt, bcrypt or PBKDF2, with current cost settings.',
      'A02 Cryptographic Failures is wider: send data over <b>HTTPS</b> only, encrypt sensitive data at rest, and keep keys out of the code.',
      'Plan for the leak. With salted slow hashes, a stolen table buys the attacker months of work instead of seconds.'
    ],
    state: function (a, k) {
      PW_U.forEach(function (u, i) {
        a.text('owt-pw-s' + i, k === 0 ? PW_PLAIN[i] : k < 3 ? 'md5 ' + PW_MD5[i] : PW_SALT[i]);
        tone(a, 'owt-pw-r' + i, k === 0 ? 'red' : k < 3 ? (i < 2 && k >= 1 ? 'amber' : 'gray') : 'green');
      });
      a.text('owt-pw-at', k === 0 ? 'reads all 3 passwords directly' : k === 1 ? 'two equal hashes:<br>one password, two accounts' :
        '7f8d7452…3efe<br>→ <b>sakura2024</b> (list lookup)');
      a.css('owt-pw-b0', 'width', k >= 4 ? '2%' : '0');
      a.css('owt-pw-b1', 'width', k >= 4 ? '100%' : '0');
      if (k === 2) a.flash('owt-pw-at');
      if (k === 5) a.flash('owt-pw-ver');
    }
  });
  S.push(pw);

  /* ======================= 6. Login attacks ======================= */
  var AU_LEAK = 1000, AU_HITS = 7, AU_MAX = 5;
  var AU_RATE = AU_HITS / AU_LEAK;
  /* one account brute-forced: attempt k fails; the 6th is refused by the lockout */
  var AU_BRUTE = ['fail', 'fail', 'fail', 'fail', 'fail', 'locked'];
  if ((AU_RATE * 100).toFixed(1) !== '0.7' || AU_BRUTE.filter(function (x) { return x === 'fail'; }).length !== AU_MAX) throw new Error('auth-failures: data');

  var au = {
    level: 'mid', id: 'auth-failures', title: 'Login Attacks and Defences', pillar: 'A07 Auth', file: 'login.py',
    tag: 'Leaked passwords from other sites are tried on yours. Lockouts stop guessing one account; <b>MFA</b>, rate limits and breached-password checks stop the rest.',
    code: [
      'MAX_FAILS, WINDOW = 5, 15 * 60          # 5 fails per 15 min',
      'fails = {}                               # user -> [times]',
      '',
      'def login(user, pw, now):',
      '    recent = [t for t in fails.get(user, []) if now - t < WINDOW]',
      '    if len(recent) >= MAX_FAILS:',
      '        return "locked, try later"',
      '    if not check_password(user, pw):',
      '        fails[user] = recent + [now]',
      '        return "wrong ID or password"     # same text either way',
      '    if not check_second_factor(user):',
      '        return "MFA required"',
      '    fails[user] = []',
      '    return new_session(user)             # fresh session id',
      '',
      '# stuffing: 1,000 leaked pairs, 1 try each -> 7 hits, 0 locks',
      '# brute force: 5 fails on one account -> locked'
    ].join('\n'),
    html:
      box('owt-au-leak', 20, 20, 220, 'leaked from another site', '<span class="owt-big">1,000</span><span class="owt-small"> e-mail + password pairs</span>', 'purple') +
      box('owt-au-api', 280, 20, 220, 'Sakura Ticket · login', '<span class="owt-q" id="owt-au-rule">password only</span>', 'gray') +
      box('owt-au-out', 540, 20, 240, 'result',
        '<div class="field"><i>tries</i><b id="owt-au-n0">–</b></div><div class="field"><i>logged in</i><b id="owt-au-n1">–</b></div><div class="field"><i>locked</i><b id="owt-au-n2">–</b></div>', 'gray') +
      note('owt-au-n-st', 20, 180, 480, '<b>Credential stuffing</b>: about 0.7% of people reused the same password here. Each account is tried <b>once</b>, so a 5-fail lockout never fires.', 'red') +
      I('owt-au-bf', 20, 180, '<span class="owt-k">brute force on one account</span><div class="owt-chips">' +
        AU_BRUTE.map(function (r, i) { return '<span class="chip ' + (r === 'locked' ? 'amber' : 'red') + '">' + (i + 1) + ': ' + (r === 'locked' ? 'locked out' : 'wrong') + '</span>'; }).join('') +
        '</div><div class="owt-small" style="margin-top:6px">Lockout stops guessing. Make it <b>temporary</b>, or attackers can lock real users out on purpose.</div>', { w: 480, cls: 'owt-box amber hidden' }) +
      note('owt-au-rl', 20, 296, 480, '<b>Rate limits</b> per IP and device slow bots down. Attackers rotate IPs, so this helps but does not stop them alone.', 'blue') +
      note('owt-au-mfa', 540, 180, 240, '<b>MFA</b>: the 7 right passwords still need a second factor, which the attacker does not have.', 'green') +
      note('owt-au-br', 540, 276, 240, 'Reject passwords found on <b>breached-password lists</b> at sign-up and change.', 'green') +
      I('owt-au-ses', 20, 180, '<span class="owt-k">small details that matter</span>' +
        '<span class="owt-line">One message for wrong ID or password: no hint which accounts exist.</span>' +
        '<span class="owt-line">A <b>new session id</b> after login; logout ends the session on the server.</span>' +
        '<span class="owt-line">Session cookie: Secure, HttpOnly, SameSite.</span>', { w: 480, cls: 'owt-box blue hidden' }) +
      moral('owt-au-moral', 'Expect leaked passwords: add MFA, limits and breached-password checks'),
    steps: []
  };
  au.steps = OWT.steps(au, {
    spec: [[0, 9, 'owt-au-leak owt-au-api owt-au-out'], [1, 3, 'owt-au-n-st'], [3, 4, 'owt-au-bf'], [4, 5, 'owt-au-bf owt-au-rl'], [5, 9, 'owt-au-mfa'],
      [6, 9, 'owt-au-br'], [7, 9, 'owt-au-ses'], [8, 9, 'owt-au-moral']],
    lines: function (match) {
      return [match('# stuffing'), match('def login', 'if not check_password', '# stuffing'), match('MAX_FAILS, WINDOW', 'recent = ', 'if len(recent)'),
        match('# brute force', 'if len(recent)', 'return "locked'), match('MAX_FAILS, WINDOW'), match('check_second_factor', 'MFA required'),
        match('if not check_password'), match('"wrong ID or password"', 'new_session'), match('def login')];
    },
    says: [
      'Another site was breached and <b>1,000</b> e-mail and password pairs were posted online. Attackers will try them on Sakura Ticket.',
      'A bot tries each pair once. People reuse passwords, so <b>7 of 1,000</b> work (0.7%). This is <b>credential stuffing</b>.',
      'The team adds a lockout after <b>5 failures</b> in 15 minutes. Against stuffing it does nothing: every account is tried only once. <b>0 locked</b>, still 7 in.',
      'Lockout does stop <b>brute force</b>: guessing many passwords on one account. After 5 wrong tries, the 6th is refused. Keep it temporary, or it becomes a way to block real users.',
      'Rate limits per IP address and device slow the bot down. Attackers spread tries across many IPs, so limits help but are not enough on their own.',
      'The strong fix is <b>multi-factor authentication</b>. The 7 correct passwords are useless without the second factor: <b>0 logged in</b>.',
      'Also stop the reuse at the source: check new passwords against <b>breached-password lists</b> and refuse those.',
      'Small details: one error message for wrong ID or password, a <b>new session id</b> after login, and logout that really ends the session on the server.',
      'A07 is about proving identity well. Assume your users’ passwords are already leaked somewhere, and design the login for that.'
    ],
    state: function (a, k) {
      var rule = k < 2 ? 'password only' : k < 4 ? 'password + lockout (5 / 15 min)' : k < 5 ? 'password + lockout + rate limit' : 'password + MFA + limits';
      a.text('owt-au-rule', rule);
      tone(a, 'owt-au-api', k >= 5 ? 'green' : k >= 2 ? 'amber' : 'gray');
      var tries = k === 0 ? '–' : k === 3 ? '6' : '1,000';
      var inn = k === 0 ? '–' : k === 3 ? '0' : k >= 5 ? '0' : '7';
      var lock = k < 2 ? (k === 0 ? '–' : '0') : k === 3 ? '1' : '0';
      a.text('owt-au-n0', tries); a.text('owt-au-n1', inn); a.text('owt-au-n2', lock);
      tone(a, 'owt-au-out', k === 0 ? 'gray' : inn === '7' ? 'red' : 'green');
      if (k === 1) a.send('owt-au-leak', 'owt-au-api', '1,000 tries', 'bad');
      if (k === 5) a.flash('owt-au-n1', 'changed');
    }
  });
  S.push(au);

  /* ======================= 7. Security misconfiguration ======================= */
  /* setting, insecure value, hardened value, finding; last one already passes */
  var MC = [
    ['DEBUG', 'True', 'False', 'debug on in production', true],
    ['ADMIN_PASSWORD', '"admin"', 'from secret store', 'default password', true],
    ['LIST_DIRECTORIES', 'True', 'False', 'directory listing', true],
    ['BACKUP_BUCKET_ACL', '"public-read"', '"private"', 'public bucket', true],
    ['SECURITY_HEADERS', '{}', 'HSTS, CSP, …', 'missing headers', true],
    ['FORCE_HTTPS', 'True', 'True', 'plain HTTP', false]
  ];
  var MC_FAIL = MC.filter(function (c) { return c[4]; }).length;
  if (MC.length !== 6 || MC_FAIL !== 5) throw new Error('misconfig: data');
  var mcRows = MC.map(function (c, i) { return 'owt-mc-r' + i; });

  var mc = {
    level: 'mid', id: 'misconfig', title: 'Security Misconfiguration', pillar: 'A05 Misconfig', file: 'audit_config.py',
    tag: 'Safe code on an unsafe setup is still unsafe. Debug pages, default passwords and public buckets are found by <b>scanners within hours</b>.',
    code: [
      'CONFIG = {',
      '    "DEBUG": True,',
      '    "ADMIN_PASSWORD": "admin",',
      '    "LIST_DIRECTORIES": True,',
      '    "BACKUP_BUCKET_ACL": "public-read",',
      '    "SECURITY_HEADERS": {},',
      '    "FORCE_HTTPS": True,',
      '}',
      'def audit(c):',
      '    issues = []',
      '    if c["DEBUG"]: issues.append("debug on in production")',
      '    if c["ADMIN_PASSWORD"] in {"admin", "password", ""}: issues.append("default password")',
      '    if c["LIST_DIRECTORIES"]: issues.append("directory listing")',
      '    if c["BACKUP_BUCKET_ACL"] != "private": issues.append("public bucket")',
      '    if "Strict-Transport-Security" not in c["SECURITY_HEADERS"]: issues.append("missing headers")',
      '    if not c["FORCE_HTTPS"]: issues.append("plain HTTP")',
      '    return issues',
      'print(len(audit(CONFIG)), "of 6 checks fail")   # 5 of 6, then 0'
    ].join('\n'),
    html:
      I('owt-mc-tl', 20, 4, 'production settings · Sakura Ticket', { cls: 'label hidden' }) +
      MC.map(function (c, i) {
        return row('owt-mc-r' + i, 20, 26 + i * 38, 400, '<span class="owt-l owt-mono">' + c[0] + ' = <b id="owt-mc-v' + i + '">' + c[1] + '</b></span><span class="owt-tag" id="owt-mc-g' + i + '">–</span>', 'gray', 32);
      }).join('') +
      box('owt-mc-err', 440, 26, 340, 'what anyone on the internet sees',
        '<span class="owt-q" id="owt-mc-see">–</span>', 'red') +
      box('owt-mc-score', 440, 178, 340, 'audit', '<span class="owt-big" id="owt-mc-n">–</span><span class="owt-small"> of 6 checks fail</span>', 'gray') +
      I('owt-mc-hdr', 440, 262, '<span class="owt-k">security headers to send</span><div class="owt-chips"><span class="chip green">HSTS</span><span class="chip green">CSP</span>' +
        '<span class="chip green">X-Content-Type-Options</span><span class="chip green">frame-ancestors</span></div>', { w: 340, cls: 'owt-box green hidden' }) +
      note('owt-mc-auto', 20, 266, 400, 'Keep one hardened config in code (infrastructure as code), the <b>same in every environment</b>, and run the audit in CI so drift is caught.', 'blue') +
      moral('owt-mc-moral', 'Harden by default, remove what you do not use, and check it automatically'),
    steps: []
  };
  mc.steps = OWT.steps(mc, {
    spec: [[0, 9, ['owt-mc-tl'].concat(mcRows)], [1, 5, 'owt-mc-err'], [5, 9, 'owt-mc-score'], [7, 9, 'owt-mc-hdr'], [8, 9, 'owt-mc-auto owt-mc-moral']],
    lines: function (match) {
      return [match('CONFIG = {'), match('"DEBUG": True', 'if c["DEBUG"]'), match('"ADMIN_PASSWORD": "admin"', 'if c["ADMIN_PASSWORD"]'),
        match('"LIST_DIRECTORIES"', '"BACKUP_BUCKET_ACL"', 'if c["LIST', 'if c["BACKUP'), match('"SECURITY_HEADERS"', 'Strict-Transport'),
        match('def audit', 'print(len(audit'), match('CONFIG = {'), match('"SECURITY_HEADERS"'), match('print(len(audit')];
    },
    says: [
      'Sakura Ticket’s code is fine, but look at the <b>production settings</b>. Each line was convenient during development.',
      '<b>DEBUG = True</b>: any error shows a full stack trace, file paths and settings, sometimes even secret keys.',
      'The admin panel still has its <b>default password</b>. Default credentials are among the first things automated scanners try.',
      'Directory listing shows every uploaded file, and the backup bucket is <b>public-read</b>: anyone with the URL can download the database dumps.',
      'No security headers are sent, so browsers get no extra protection against framing, sniffing or downgrade to plain HTTP.',
      'An audit script turns this into a number: <b>5 of 6</b> checks fail. Only the HTTPS redirect was right.',
      'Harden every setting: debug off, the admin secret from a secret store, listing off, the bucket private. The audit drops to <b>0 of 6</b>.',
      'Send security headers: <b>HSTS</b> keeps browsers on HTTPS, <b>CSP</b> limits scripts and framing, nosniff stops content-type guessing.',
      'Misconfiguration creeps back. Keep the config in code, identical in every environment, and run the audit on every deploy.'
    ],
    state: function (a, k) {
      MC.forEach(function (c, i) {
        var hard = k >= 6;
        var flag = c[4] && ((i === 0 && k >= 1) || (i === 1 && k >= 2) || ((i === 2 || i === 3) && k >= 3) || (i === 4 && k >= 4));
        a.text('owt-mc-v' + i, hard ? c[2] : c[1]);
        a.text('owt-mc-g' + i, hard || (!c[4] && k >= 5) ? 'OK' : flag ? 'FAIL' : '–');
        tone(a, 'owt-mc-r' + i, hard || (!c[4] && k >= 5) ? 'green' : flag ? 'red' : 'gray');
      });
      var see = k === 1 ? 'Traceback (most recent call last):<br>File "/srv/app/views.py", line 88<br>SECRET_KEY = "dev-…"' :
        k === 2 ? 'POST /admin/login<br>user=admin&amp;password=admin → <b>200 OK</b>' :
        k === 3 ? 'GET /uploads/ → list of 1,204 files<br>GET backups/db-2026-12.sql.gz → <b>200</b>' :
        'response headers:<br>Server: webframe/2.1.0<br>(no HSTS, no CSP)';
      a.text('owt-mc-see', see);
      a.text('owt-mc-n', k >= 6 ? '0' : String(MC_FAIL));
      tone(a, 'owt-mc-score', k >= 6 ? 'green' : 'red');
      if (k === 6) a.flash('owt-mc-n', 'changed');
    }
  });
  S.push(mc);

  /* ======================= 8. Vulnerable and outdated components ======================= */
  /* name, version, direct?, fixed-in (or ''), severity, upgraded version */
  var VC = [
    ['webframe', '2.1.0', true, '', '', '2.1.0'],
    ['templ', '1.4.2', false, '', '', '1.4.2'],
    ['imgtool', '9.4.1', true, '9.5.0', 'critical', '9.5.2'],
    ['yamlish', '5.3.0', true, '', '', '5.3.0'],
    ['httpkit', '3.2.0', true, '', '', '3.3.0'],
    ['urlparse-lite', '0.9.1', false, '1.0.0', 'high', '1.0.1']
  ];
  var ver = function (v) { return v.split('.').map(Number); };
  var lt = function (x, y) { x = ver(x); y = ver(y); for (var i = 0; i < 3; i++) { if (x[i] !== y[i]) return x[i] < y[i]; } return false; };
  var VC_HIT = VC.filter(function (c) { return c[3] && lt(c[1], c[3]); });
  var VC_AFTER = VC.filter(function (c) { return c[3] && lt(c[5], c[3]); });
  if (VC.length !== 6 || VC_HIT.length !== 2 || VC_AFTER.length !== 0 || VC.filter(function (c) { return !c[2]; }).length !== 2) throw new Error('vulnerable-components: data');
  var vcRows = VC.map(function (c, i) { return 'owt-vc-r' + i; });
  var vcDirect = [0, 2, 3, 4].map(function (i) { return 'owt-vc-r' + i; });

  var vc = {
    level: 'mid', id: 'vulnerable-components', title: 'Vulnerable and Outdated Components', pillar: 'A06 Components', file: 'deps_check.py',
    tag: 'Most of the code you ship was written by someone else. Know <b>every</b> component and version, match them against advisories, and keep them current.',
    code: [
      'INSTALLED = {"webframe": "2.1.0", "templ": "1.4.2", "imgtool": "9.4.1",',
      '             "yamlish": "5.3.0", "httpkit": "3.2.0", "urlparse-lite": "0.9.1"}',
      'ADVISORIES = [("imgtool", "9.5.0", "critical", "code execution via crafted image"),',
      '              ("urlparse-lite", "1.0.0", "high", "host check bypass")]',
      '',
      'def ver(v):',
      '    return tuple(int(x) for x in v.split("."))',
      '',
      'for pkg, fixed, sev, what in ADVISORIES:',
      '    have = INSTALLED.get(pkg)',
      '    if have and ver(have) < ver(fixed):',
      '        print(sev, pkg, have, "-> upgrade to >=", fixed)',
      '# critical imgtool 9.4.1 -> upgrade to >= 9.5.0',
      '# high urlparse-lite 0.9.1 -> upgrade to >= 1.0.0'
    ].join('\n'),
    html:
      box('owt-vc-app', 20, 20, 150, 'your code', '<span class="owt-small">Sakura Ticket app</span>', 'blue') +
      I('owt-vc-tl', 200, 4, 'components · version', { cls: 'label hidden' }) +
      VC.map(function (c, i) {
        return row('owt-vc-r' + i, c[2] ? 200 : 230, 26 + i * 38, c[2] ? 280 : 250, '<span class="owt-l owt-mono">' + (c[2] ? '' : '└ ') + c[0] + '</span><span class="owt-v" id="owt-vc-v' + i + '">' + c[1] + '</span>' +
          '<span class="owt-tag" id="owt-vc-g' + i + '">' + (c[2] ? 'direct' : 'transitive') + '</span>', 'gray', 32);
      }).join('') +
      box('owt-vc-adv', 500, 26, 280, 'advisory feed (fictional)',
        '<span class="owt-line"><b>ADV-2026-0142</b> imgtool &lt; 9.5.0 · critical<br>code execution via crafted image</span>' +
        '<span class="owt-line"><b>ADV-2026-0187</b> urlparse-lite &lt; 1.0.0 · high<br>host check bypass</span>', 'purple') +
      note('owt-vc-sbom', 20, 270, 460, 'An <b>SBOM</b> (software bill of materials) lists every component and version you ship, direct and transitive. You cannot patch what you cannot see.', 'blue') +
      I('owt-vc-lock', 500, 180, '<span class="owt-k">keep it repeatable</span><div class="owt-chips"><span class="chip green">lockfile: exact versions</span><span class="chip green">hashes checked</span><span class="chip green">same build every time</span></div>', { w: 280, cls: 'owt-box green hidden' }) +
      note('owt-vc-auto', 500, 290, 280, 'Scan in CI on every build and every day, let a bot open upgrade pull requests, and replace <b>abandoned</b> packages.', 'blue') +
      moral('owt-vc-moral', 'Know what you ship, match it against advisories, and upgrade on a schedule'),
    steps: []
  };
  vc.steps = OWT.steps(vc, {
    spec: [[0, 9, ['owt-vc-app', 'owt-vc-tl'].concat(vcDirect)], [1, 9, 'owt-vc-r1 owt-vc-r5'], [2, 9, 'owt-vc-sbom'], [3, 6, 'owt-vc-adv'],
      [6, 9, 'owt-vc-lock'], [7, 9, 'owt-vc-auto'], [8, 9, 'owt-vc-moral']],
    lines: function (match) {
      return [match('INSTALLED = {'), match('"templ"', '"urlparse-lite": "0.9.1"'), match('INSTALLED = {', '"urlparse-lite": "0.9.1"'), match('ADVISORIES = [', '("urlparse-lite", "1.0.0"'),
        match('for pkg, fixed', 'if have and ver(have)', '# critical', '# high'), match('# critical', '# high'), match('def ver'), match('for pkg, fixed'), match('print(sev')];
    },
    says: [
      'Sakura Ticket depends on <b>4</b> open-source packages it chose: a web framework, an image tool, a YAML parser and an HTTP client.',
      'Those packages have their own dependencies. <b>templ</b> and <b>urlparse-lite</b> came in <b>transitively</b>: code you ship but never picked.',
      'Write it all down: an <b>SBOM</b> lists every component and exact version, 6 here. This is what you will match against.',
      'Security advisories arrive every day. Two of today’s affect versions in this list.',
      'Compare versions: imgtool 9.4.1 is below the fixed 9.5.0 (<b>critical</b>), and urlparse-lite 0.9.1 is below 1.0.0 (<b>high</b>), hidden one level down.',
      'Upgrade: imgtool to 9.5.2, and httpkit to 3.3.0, which pulls in urlparse-lite 1.0.1. Then run the tests and the scan again: <b>0 hits</b>.',
      'A <b>lockfile</b> pins exact versions and hashes, so the build you tested is the build you deploy, and a scan result stays true.',
      'Automate it: scan on every build and daily, let a bot propose upgrades, and plan to replace packages that are no longer maintained.',
      'A06 is about knowing what you run. Most breaches through components use holes that already had a fix available.'
    ],
    state: function (a, k) {
      VC.forEach(function (c, i) {
        var hit = !!c[4] && k >= 4 && k < 5;
        var fixed = k >= 5;
        a.text('owt-vc-v' + i, fixed ? c[5] : c[1]);
        a.text('owt-vc-g' + i, hit ? c[4] : fixed && c[5] !== c[1] ? 'upgraded' : (c[2] ? 'direct' : 'transitive'));
        tone(a, 'owt-vc-r' + i, hit ? 'red' : fixed && c[5] !== c[1] ? 'green' : (k >= 2 ? 'blue' : 'gray'));
      });
      if (k === 4) a.flash(['owt-vc-r2', 'owt-vc-r5'], 'shake');
    }
  });
  S.push(vc);

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'password-storage': {
      facts: [['Salt', 'Random bytes per user, stored with the hash, so equal passwords give different hashes'],
        ['Work factor', 'A cost setting that makes each hash slow (time) and memory-hungry; raise it as hardware gets faster'],
        ['Pepper', 'An extra secret kept outside the database (for example in a key store), added before hashing'],
        ['Constant-time compare', 'hmac.compare_digest: takes the same time wherever the first difference is']],
      pitfalls: ['Using a fast general hash (MD5, SHA-256) directly for passwords.',
        'One salt shared by all users, or a salt derived from the username.',
        'Encrypting passwords instead of hashing them. Whoever gets the key gets every password.',
        'Logging passwords by accident, for example in a request dump.'],
      uses: ['Framework password helpers (they already salt and use a slow algorithm) instead of custom code.',
        'Re-hashing old hashes on the user’s next login, when the algorithm or cost is upgraded.',
        'Following the OWASP Password Storage Cheat Sheet for current algorithm and cost advice.'],
      interview: [{ q: 'Why is SHA-256 a poor choice for storing passwords?', a: 'It is designed to be fast, so attackers can try billions of guesses per second. Password hashes such as Argon2id or bcrypt are deliberately slow and salted.' },
        { q: 'What does a salt protect against, and what does it not?', a: 'It defeats precomputed tables and hides users who share a password. It does not slow down guessing one hash; that is the job of the slow algorithm.' }]
    },
    'auth-failures': {
      facts: [['Credential stuffing', 'Trying username and password pairs leaked from other sites'],
        ['Brute force', 'Trying many passwords against one account'],
        ['Password spraying', 'Trying a few common passwords against many accounts, to stay under lockouts'],
        ['Session fixation', 'Forcing a known session id on a victim; prevented by issuing a new id at login']],
      pitfalls: ['Permanent lockouts that let attackers lock out real users at will.',
        'Different messages for “no such user” and “wrong password” (user enumeration), also on sign-up and reset pages.',
        'Password-reset links that do not expire or can be reused.',
        'Keeping the same session id from before login to after login.'],
      uses: ['MFA for all users, required for admins; passkeys where possible.',
        'Checking new passwords against breached-password lists (for example via a k-anonymity range API).',
        'Alerting on login spikes and many failures spread across accounts.'],
      interview: [{ q: 'Why does account lockout not stop credential stuffing?', a: 'Stuffing tries each account once or twice with a leaked password, so no single account reaches the failure limit. MFA, rate limits and breached-password checks are needed.' },
        { q: 'What should happen to the session id at login?', a: 'Issue a new one and discard the old. Otherwise an attacker who planted or saw the pre-login id could ride the logged-in session.' }]
    },
    'misconfig': {
      facts: [['Hardening', 'Turning off what you do not need and setting safe values for the rest'],
        ['HSTS', 'Strict-Transport-Security: the browser uses only HTTPS for the site for a set time'],
        ['Least functionality', 'No sample apps, unused ports, admin consoles or debug endpoints in production'],
        ['Drift', 'Settings that change by hand over time, so environments stop matching']],
      pitfalls: ['Debug or verbose error pages left on in production.',
        'Default accounts and passwords on admin panels, databases and devices.',
        'Cloud storage made public “just for a test” and never closed.',
        'Fixing production by hand so it no longer matches the code.'],
      uses: ['Infrastructure as code with security checks in CI (policy as code).',
        'Generic error pages for users, details only in internal logs.',
        'Regular external scans of your own domains, just as attackers do.'],
      interview: [{ q: 'Give three common security misconfigurations.', a: 'Debug mode on in production, default admin credentials, and publicly readable cloud storage. Missing security headers and directory listing are others.' },
        { q: 'How do you keep configurations secure over time?', a: 'Define them in code, apply the same baseline to every environment, run automated checks on every deploy, and alert on drift.' }]
    },
    'vulnerable-components': {
      facts: [['Transitive dependency', 'A package your dependencies pull in; you ship it without choosing it'],
        ['SBOM', 'Software bill of materials: a list of every component and version (formats such as SPDX and CycloneDX)'],
        ['CVE', 'Common Vulnerabilities and Exposures: public ids for known vulnerabilities'],
        ['Lockfile', 'Pins exact versions (often with hashes) so every build uses the same code']],
      pitfalls: ['Scanning only direct dependencies.',
        'Upgrading only when something breaks, so jumps become large and risky.',
        'Ignoring the base container image and OS packages.',
        'Keeping abandoned packages that will never get a fix.'],
      uses: ['Dependency scanning in CI that fails the build on critical findings.',
        'Bots that open small upgrade pull requests, merged after tests pass.',
        'An SBOM delivered with each release, so customers can check new advisories themselves.'],
      interview: [{ q: 'What is a transitive dependency and why does it matter for security?', a: 'A dependency of your dependency. You ship and run its code, so its vulnerabilities are yours, even though it is not in your own requirements list.' },
        { q: 'Why use a lockfile?', a: 'It makes builds repeatable: the versions you scanned and tested are exactly the ones you deploy, and hashes stop a changed package from slipping in.' }]
    }
  });
})();
