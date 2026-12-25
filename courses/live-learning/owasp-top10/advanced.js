/* OWASP Top 10 Hands-on track: Advanced lessons (level 'adv').
 * Server-side request forgery (A10) · software and data integrity (A08) · logging and monitoring (A09) · insecure design (A04).
 * Uses the helpers in core.js (window.OWT). Every class and id starts with owt- (CSS: core.css, advanced.css).
 * People, companies, hosts, IP addresses (documentation ranges) and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, OWT = window.OWT;
  var tone = OWT.tone, box = OWT.box, note = OWT.note, row = OWT.row, moral = OWT.moral;
  var S = [];

  /* ======================= 9. SSRF ======================= */
  /* url, kind of target, verdict after the allowlist + IP check */
  var SR_T = [
    ['https://img.partner.example/a.png', 'allowed', 'ok'],
    ['http://169.254.169.254/latest/meta-data/', 'link-local', 'blocked'],
    ['http://localhost:8080/admin', 'loopback', 'blocked'],
    ['https://10.0.0.5/internal', 'private', 'blocked']
  ];
  var SR_OK = SR_T.filter(function (t) { return t[2] === 'ok'; }).length;
  if (SR_T.length !== 4 || SR_OK !== 1) throw new Error('ssrf: data');
  var srTests = SR_T.map(function (t, i) { return 'owt-sr-t' + i; });

  var sr = {
    level: 'adv', id: 'ssrf', title: 'Server-Side Request Forgery (SSRF)', pillar: 'A10 SSRF', file: 'fetch_url.py',
    tag: 'If your server fetches any URL a user gives, the user can make it call <b>inside your network</b>. Allowlist hosts, block internal addresses, and limit the network.',
    code: [
      'import ipaddress, socket',
      'from urllib.parse import urlparse',
      'ALLOWED_HOSTS = {"img.partner.example"}',
      '',
      'def check_url(url):',
      '    u = urlparse(url)',
      '    if u.scheme != "https" or u.hostname not in ALLOWED_HOSTS:',
      '        raise ValueError("host not allowed")',
      '    ip = ipaddress.ip_address(socket.gethostbyname(u.hostname))',
      '    if ip.is_private or ip.is_loopback or ip.is_link_local:',
      '        raise ValueError("internal address")',
      '    return str(ip)     # connect to this IP, follow no redirects',
      '',
      'TESTS = ["https://img.partner.example/a.png",',
      '         "http://169.254.169.254/latest/meta-data/",',
      '         "http://localhost:8080/admin",',
      '         "https://10.0.0.5/internal"]',
      '# 1 allowed, 3 blocked'
    ].join('\n'),
    html: svg(wire('owt-sr-w', 'M 250 120 L 250 120', { marker: 'none' })) +
      box('owt-sr-u', 20, 30, 200, 'user · “avatar from URL”', '<span class="owt-q" id="owt-sr-url">–</span>', 'blue') +
      I('owt-sr-net', 250, 10, '<span class="region-l">cloud network · inside the firewall</span>', { w: 530, h: 220, cls: 'region hidden' }) +
      box('owt-sr-srv', 270, 50, 190, 'Sakura Ticket server', '<span class="owt-q" id="owt-sr-st">fetch(url)</span>', 'gray') +
      box('owt-sr-md', 500, 40, 260, 'metadata 169.254.169.254', '<span class="owt-small">temporary cloud credentials</span>', 'gray') +
      box('owt-sr-adm', 500, 110, 260, 'localhost:8080 · admin', '<span class="owt-small">no login: “only reachable inside”</span>', 'gray') +
      box('owt-sr-db', 500, 170, 260, '10.0.0.5 · internal API', '<span class="owt-small">trusts every caller in the network</span>', 'gray') +
      box('owt-sr-img', 20, 140, 200, 'img.partner.example', '<span class="owt-small">public image host</span>', 'green') +
      I('owt-sr-tl', 20, 244, '<span class="owt-k">check_url() on 4 test URLs</span>', { cls: 'hidden' }) +
      SR_T.map(function (t, i) {
        return row('owt-sr-t' + i, 20, 264 + i * 32, 520, '<span class="owt-l owt-mono">' + t[0] + '</span><span class="owt-tag" id="owt-sr-g' + i + '">–</span>', 'gray', 28);
      }).join('') +
      note('owt-sr-leak', 20, 250, 520, 'The response contains an <b>access key, secret and token</b>. The attacker now acts as the server’s cloud role, from outside.', 'red') +
      note('owt-sr-in', 20, 250, 520, 'Internal services often skip login because “only our servers can reach them”. Through SSRF, the attacker <b>is</b> one of your servers.', 'red') +
      I('owt-sr-net2', 560, 264, '<span class="owt-k">also limit the network</span><span class="owt-line">no redirects, or re-check each hop</span><span class="owt-line">egress firewall: only the partner host</span><span class="owt-line">metadata needs a session token (for example AWS IMDSv2)</span>', { w: 220, cls: 'owt-box green hidden' }) +
      moral('owt-sr-moral', 'Allowlist where the server may go, block internal IPs, and limit egress'),
    steps: []
  };
  sr.steps = OWT.steps(sr, {
    spec: [[0, 9, 'owt-sr-u owt-sr-net owt-sr-srv owt-sr-md owt-sr-adm owt-sr-db owt-sr-img'], [2, 3, 'owt-sr-leak'], [3, 4, 'owt-sr-in'],
      [4, 9, ['owt-sr-tl'].concat(srTests)], [6, 9, 'owt-sr-net2'], [8, 9, 'owt-sr-moral']],
    lines: function (match) {
      return [match('TESTS = ["https://img'), match('"http://169.254'), match('"http://169.254'), match('"http://localhost', '"https://10.0.0.5'),
        match('ALLOWED_HOSTS = ', 'if u.scheme', 'raise ValueError("host'), match('ip = ipaddress', 'if ip.is_private', 'raise ValueError("internal'),
        match('return str(ip)'), match('return str(ip)'), match('# 1 allowed')];
    },
    says: [
      'Sakura Ticket lets users set an avatar <b>from a URL</b>. The server downloads the image itself. A normal URL points to a public image host.',
      'An attacker enters <b>http://169.254.169.254/…</b>, the cloud metadata address. The request leaves from the server, <b>inside</b> the network.',
      'The metadata service answers with the server’s <b>temporary cloud credentials</b>, and the app shows the response back. The attacker borrowed the server’s position.',
      'The same trick reaches an admin page on <b>localhost</b> and private APIs on 10.x addresses that “nobody outside can reach”.',
      'Fix one: an <b>allowlist</b>. Only https to the partner image host. The three internal URLs are refused before any request is made.',
      'Fix two: resolve the name and refuse <b>private, loopback and link-local</b> addresses, then connect to the checked IP, so a DNS change cannot swap the target.',
      'Fix three: follow <b>no redirects</b> (or check every hop), and never return the raw response or detailed errors to the user.',
      'Add network layers: an <b>egress firewall</b> that only allows the partner host, and a metadata service that requires a session token, such as AWS IMDSv2.',
      'SSRF turns your server into the attacker’s proxy. Decide where it may go, check every URL, and let the network enforce the same rule.'
    ],
    state: function (a, k) {
      var u = k === 0 ? SR_T[0][0] : k <= 2 ? SR_T[1][0] : k === 3 ? SR_T[2][0] : SR_T[1][0];
      a.text('owt-sr-url', u);
      tone(a, 'owt-sr-u', k >= 1 && k <= 3 ? 'red' : k >= 4 ? 'green' : 'blue');
      a.text('owt-sr-st', k >= 6 ? 'check_url(url) · no redirects' : k >= 5 ? 'check_url(url) · allowlist + IP check' : k >= 4 ? 'check_url(url) · allowlist' : 'fetch(url)');
      tone(a, 'owt-sr-srv', k >= 4 ? 'green' : k >= 1 ? 'red' : 'gray');
      tone(a, 'owt-sr-md', k === 1 || k === 2 ? 'red' : 'gray');
      tone(a, 'owt-sr-adm owt-sr-db', k === 3 ? 'red' : 'gray');
      tone(a, 'owt-sr-img', k === 0 || k >= 4 ? 'green' : 'gray');
      SR_T.forEach(function (t, i) {
        var on = k >= 4;
        a.text('owt-sr-g' + i, on ? (t[2] === 'ok' ? 'allowed' : (k >= 5 ? t[1] : 'host not allowed')) : '–');
        tone(a, 'owt-sr-t' + i, on ? (t[2] === 'ok' ? 'green' : 'red') : 'gray');
      });
      if (k === 0) { a.send('owt-sr-u', 'owt-sr-srv', 'URL'); a.later(600, function () { a.send('owt-sr-srv', 'owt-sr-img', 'GET'); }); }
      if (k === 1) { a.send('owt-sr-u', 'owt-sr-srv', 'URL', 'bad'); a.later(600, function () { a.send('owt-sr-srv', 'owt-sr-md', 'GET', 'bad'); }); }
      if (k === 2) { a.send('owt-sr-md', 'owt-sr-srv', 'keys', 'bad'); a.later(600, function () { a.send('owt-sr-srv', 'owt-sr-u', 'keys', 'bad'); }); }
      if (k === 3) { a.send('owt-sr-srv', 'owt-sr-adm', 'GET', 'bad'); a.send('owt-sr-srv', 'owt-sr-db', 'GET', 'bad'); }
    }
  });
  S.push(sr);

  /* ======================= 10. Software and data integrity ======================= */
  var IN_EXP = '9f2c…e81a', IN_GOT = '41ab…07d3';     /* expected vs downloaded sha256 (shortened, example values) */
  if (IN_EXP === IN_GOT) throw new Error('integrity-failures: data');

  var ig = {
    level: 'adv', id: 'integrity-failures', title: 'Software and Data Integrity', pillar: 'A08 Integrity', file: 'signed_cookie.py',
    tag: 'Data and code that cross a trust boundary can be changed on the way. <b>Sign</b> what you hand out, <b>verify</b> what you take in, and never unpickle user data.',
    code: [
      'import hmac, hashlib, json',
      'KEY = b"from-the-secret-store"          # never sent to the client',
      '',
      'def sign(data):',
      '    body = json.dumps(data, sort_keys=True).encode()',
      '    return body, hmac.new(KEY, body, hashlib.sha256).hexdigest()',
      '',
      'def load(body, sig):',
      '    good = hmac.new(KEY, body, hashlib.sha256).hexdigest()',
      '    if not hmac.compare_digest(good, sig):',
      '        raise ValueError("tampered")',
      '    return json.loads(body)',
      '',
      'body, sig = sign({"user": "mika", "role": "member"})',
      'evil = body.replace(b"member", b"admin")',
      'load(evil, sig)        # ValueError: tampered',
      '',
      '# never: pickle.loads(data_from_user)   -> can run code',
      '# updates and builds: check a signature or a pinned hash'
    ].join('\n'),
    html:
      box('owt-ig-ck', 20, 20, 300, 'cookie in the browser', '<span class="owt-q" id="owt-ig-c">–</span>', 'blue') +
      box('owt-ig-srv', 360, 20, 210, 'server', '<span class="owt-q" id="owt-ig-s">–</span>', 'gray') +
      box('owt-ig-res', 600, 20, 180, 'result', '<span class="owt-q" id="owt-ig-r">–</span>', 'gray') +
      note('owt-ig-hm', 20, 170, 550, 'An <b>HMAC</b> is a tag computed from the data and a <b>secret key</b>. Without the key, nobody can make a valid tag for changed data.', 'green') +
      note('owt-ig-pk', 20, 170, 550, '<b>pickle</b> can rebuild any Python object, and an object can say “call os.system on load”. Unpickling user data lets the user <b>run code</b>. Use JSON and validate it.', 'red') +
      I('owt-ig-up', 20, 250, '<span class="owt-k">plugin update · download and install</span>' +
        '<span class="owt-line">expected sha256 <b>' + IN_EXP + '</b></span><span class="owt-line">downloaded file <b id="owt-ig-h">' + IN_GOT + '</b></span>' +
        '<span class="owt-line" id="owt-ig-v">–</span>', { w: 380, cls: 'owt-box gray hidden' }) +
      I('owt-ig-ci', 420, 250, '<span class="owt-k">protect the pipeline</span><div class="owt-chips"><span class="chip green">reviewed merges</span><span class="chip green">clean build runners</span>' +
        '<span class="chip green">signed artifacts</span><span class="chip green">pinned actions</span></div>', { w: 360, cls: 'owt-box green hidden' }) +
      moral('owt-ig-moral', 'Sign what you hand out, verify what comes in, and never unpickle user data'),
    steps: []
  };
  ig.steps = OWT.steps(ig, {
    spec: [[0, 9, 'owt-ig-ck owt-ig-srv owt-ig-res'], [2, 4, 'owt-ig-hm'], [4, 5, 'owt-ig-pk'], [5, 9, 'owt-ig-up'], [7, 9, 'owt-ig-ci'], [8, 9, 'owt-ig-moral']],
    lines: function (match) {
      return [match('body, sig = sign('), match('evil = body.replace'), match('def sign', 'hmac.new(KEY, body, hashlib.sha256).hexdigest()', 'KEY = '),
        match('def load', 'good = hmac', 'if not hmac.compare', 'load(evil, sig)'), match('pickle.loads'), match('# updates and builds'),
        match('# updates and builds'), match('# updates and builds'), match('KEY = ')];
    },
    says: [
      'After login, Sakura Ticket keeps the user’s data in a cookie: <b>{"user": "mika", "role": "member"}</b>. It is only encoded, not protected.',
      'Mika edits the cookie to <b>"role": "admin"</b>. The server trusts whatever comes back, and the admin panel opens.',
      'Fix: the server <b>signs</b> the data with an HMAC and a secret key that never leaves the server. The tag travels with the cookie.',
      'Now the edited cookie fails: the server recomputes the tag, it does not match, and the request is <b>rejected</b>.',
      'Worse than editing fields: if the server reads the cookie with <b>pickle</b>, a crafted value can run commands while it loads. Never unpickle data from users.',
      'The same idea protects code. A plugin auto-update downloads a file from a mirror. Someone replaced it: the hash does not match the published one.',
      'Checking the <b>signature or pinned hash</b> before install stops it. Without the check, the update would have installed the attacker’s code everywhere.',
      'Build pipelines are part of this too: reviewed merges, clean build machines, <b>signed artifacts</b> and pinned third-party actions.',
      'A08 is about trusting data and code only after checking where they came from and that they were not changed.'
    ],
    state: function (a, k) {
      var role = k >= 1 && k !== 2 ? 'admin' : 'member';
      var tag = k >= 2 && k !== 4 ? '<br>sig: <b>5c1e…a90b</b>' : '';
      a.text('owt-ig-c', k === 4 ? 'gASV… (pickled object)' : '{"user": "mika", "role": "<span class="owt-in' + (role === 'admin' ? ' red' : '') + '">' + role + '</span>"}' + tag);
      tone(a, 'owt-ig-ck', k === 1 || k === 3 || k === 4 ? 'red' : 'blue');
      a.text('owt-ig-s', k === 0 ? 'json.loads(cookie)' : k === 1 ? 'json.loads(cookie)<br>no check' : k === 2 ? 'sign(data)' : k === 3 ? 'load(body, sig)<br>tag mismatch' : k === 4 ? 'pickle.loads(cookie)' : 'load(body, sig)');
      tone(a, 'owt-ig-srv', k === 1 || k === 4 ? 'red' : k >= 2 ? 'green' : 'gray');
      a.text('owt-ig-r', k === 0 ? 'member pages' : k === 1 ? '<b>admin panel</b>' : k === 2 ? 'member pages' : k === 3 ? '400 rejected' : k === 4 ? '<b>code runs</b>' : 'member pages');
      tone(a, 'owt-ig-res', k === 1 || k === 4 ? 'red' : k === 3 ? 'green' : 'gray');
      a.text('owt-ig-v', k >= 6 ? 'no match → <b>install refused</b>' : 'no check → installed on 2,300 sites');
      tone(a, 'owt-ig-up', k >= 6 ? 'green' : 'red');
      if (k === 1) a.send('owt-ig-ck', 'owt-ig-srv', 'role=admin', 'bad');
      if (k === 3) a.send('owt-ig-srv', 'owt-ig-res', '400', 'ok');
    }
  });
  S.push(ig);

  /* ======================= 11. Logging and monitoring ======================= */
  var LG_B = [4, 6, 5, 3, 7, 5, 48, 130, 142, 96, 8, 5];       /* failed logins per 5 minutes, 00:00 to 00:55 */
  var LG_TH = 40, LG_MAX = 150;
  var LG_AL = []; LG_B.forEach(function (n, i) { if (n >= LG_TH) LG_AL.push(i); });
  var LG_SUM = LG_AL.reduce(function (s, i) { return s + LG_B[i]; }, 0);
  var LG_IP = [['203.0.113.7', 210], ['203.0.113.9', 150], ['198.51.100.4', 56]];
  if (LG_AL.join() !== '6,7,8,9' || LG_SUM !== 416 || LG_IP.reduce(function (s, x) { return s + x[1]; }, 0) !== LG_SUM) throw new Error('logging-monitoring: data');
  var LG_H = 170, lgY = function (n) { return 30 + LG_H - Math.round(LG_H * n / LG_MAX); };

  var lg = {
    level: 'adv', id: 'logging-monitoring', title: 'Logging and Monitoring', pillar: 'A09 Logging', file: 'login_alerts.py',
    tag: 'Attacks you do not see go on for months. Log the <b>security events</b> (never the secrets), alert on patterns, and make sure a <b>person</b> gets the alert.',
    code: [
      'import json',
      'from collections import Counter',
      '',
      'def log_event(kind, user, ip, ok):',
      '    log.info(json.dumps({"ts": now(), "event": kind, "user": user,',
      '                         "ip": ip, "ok": ok}))   # never the password',
      '',
      'FAILS_PER_5MIN = [4, 6, 5, 3, 7, 5, 48, 130, 142, 96, 8, 5]',
      'THRESHOLD = 40',
      'alerts = [i for i, n in enumerate(FAILS_PER_5MIN) if n >= THRESHOLD]',
      'print(alerts)                                     # [6, 7, 8, 9]',
      'print(sum(FAILS_PER_5MIN[i] for i in alerts))     # 416',
      '',
      'by_ip = Counter(e["ip"] for e in events if not e["ok"])',
      'print(by_ip.most_common(3))   # 3 addresses, 416 fails',
      '# alert -> on-call person + runbook, not just a dashboard'
    ].join('\n'),
    html: svg(wire('owt-lg-th', 'M 20 ' + lgY(LG_TH) + ' L 470 ' + lgY(LG_TH), { cls: 'dashed', marker: 'none' })) +
      I('owt-lg-cl', 20, 4, 'failed logins per 5 minutes · 00:00–00:55', { cls: 'label hidden' }) +
      I('owt-lg-ch', 20, 30, '<div class="owt-cols">' + LG_B.map(function (n, i) {
        return '<div class="owt-col"><b id="owt-lg-v' + i + '">' + n + '</b><i id="owt-lg-b' + i + '"></i><small>:' + (i * 5 < 10 ? '0' : '') + i * 5 + '</small></div>';
      }).join('') + '</div>', { w: 450, h: LG_H + 16, cls: 'hidden' }) +
      I('owt-lg-thl', 400, lgY(LG_TH) - 18, 'alert ≥ 40', { cls: 'label hidden' }) +
      box('owt-lg-good', 490, 20, 290, 'a useful log line', '<span class="owt-mono">{"ts": "2026-11-14T00:31:07Z", "event": "login", "user": "mika", "ip": "203.0.113.7", "ok": false}</span>', 'green') +
      box('owt-lg-bad', 490, 128, 290, 'never log this', '<span class="owt-mono">login mika password=<span class="owt-in red">sakura2024</span> session=8f2c…</span>', 'red') +
      box('owt-lg-al', 490, 128, 290, 'alert · 00:30', '<span class="owt-small"><b>4</b> windows over 40 · <b>416</b> failed logins</span><div class="owt-chips" style="margin-top:6px">' +
        LG_IP.map(function (x) { return '<span class="chip red">' + x[0] + ' · ' + x[1] + '</span>'; }).join('') + '</div>', 'red') +
      note('owt-lg-late', 20, 250, 450, 'Without an alert, this night is found <b>weeks later</b>, when customers complain about strange orders.', 'amber') +
      note('owt-lg-who', 20, 250, 450, 'The alert goes to the <b>on-call person</b> with a runbook: block the IPs, check which accounts logged in, force resets. A dashboard nobody opens is not monitoring.', 'blue') +
      I('owt-lg-keep', 490, 284, '<span class="owt-k">protect the logs</span><div class="owt-chips"><span class="chip green">central store</span><span class="chip green">append-only</span><span class="chip green">synced clocks</span><span class="chip green">kept long enough</span></div>', { w: 290, cls: 'owt-box green hidden' }) +
      moral('owt-lg-moral', 'Log security events without secrets, alert on patterns, and route alerts to a person'),
    steps: []
  };
  lg.steps = OWT.steps(lg, {
    spec: [[0, 9, 'owt-lg-cl owt-lg-ch'], [1, 2, 'owt-lg-late'], [2, 4, 'owt-lg-good'], [3, 4, 'owt-lg-bad'], [4, 9, 'owt-lg-th owt-lg-thl'],
      [5, 9, 'owt-lg-al'], [6, 9, 'owt-lg-who'], [7, 9, 'owt-lg-keep owt-lg-good'], [8, 9, 'owt-lg-moral']],
    lines: function (match) {
      return [match('FAILS_PER_5MIN = ['), match('FAILS_PER_5MIN = ['), match('def log_event', 'log.info', '"ip": ip'), match('never the password'),
        match('THRESHOLD = 40', 'alerts = [', 'print(alerts)'), match('print(sum(', 'by_ip = Counter', 'most_common'), match('# alert ->'), match('log.info'), match('# alert ->')];
    },
    says: [
      'Sakura Ticket writes login events to a log file. Nobody looks at it. A normal night has <b>3 to 7</b> failed logins every 5 minutes.',
      'Then one night the failures jump to <b>48, 130, 142, 96</b> in 5 minutes. Nothing happens, because nothing is watching.',
      'Step one is logging the right events: logins, failed logins, access denied, admin actions. Each with <b>who, what, when, where</b> and the result, as structured data.',
      'And never the secrets: no passwords, session tokens or card numbers in logs. Logs are read by many people and kept for a long time.',
      'Step two is a rule: alert when failed logins reach <b>40</b> in 5 minutes. Four windows cross the line; the first alert fires at <b>00:30</b>.',
      'The alert shows <b>416</b> failed logins from just 3 addresses. Now the team knows what is happening while it is happening.',
      'Step three: the alert must reach a <b>person</b>, on call, with a runbook that says what to do first.',
      'Protect the logs themselves: one central store, append-only so an intruder cannot erase tracks, synced clocks, and kept long enough to investigate.',
      'A09 is about noticing. Breaches are often found by outsiders long after they began; good logs and alerts shorten that gap.'
    ],
    state: function (a, k) {
      LG_B.forEach(function (n, i) {
        var shown = i < 6 || k >= 1;
        a.css('owt-lg-b' + i, 'height', shown ? Math.round(LG_H * n / LG_MAX) + 'px' : '0px');
        a.css('owt-lg-v' + i, 'opacity', shown ? '1' : '0');
        tone(a, 'owt-lg-b' + i, i >= 6 && i <= 9 && k >= 1 ? (k >= 4 ? 'red' : 'amber') : 'blue');
      });
      a.draw('owt-lg-th');
      if (k === 5) a.flash('owt-lg-al');
    }
  });
  S.push(lg);

  /* ======================= 12. Insecure design ======================= */
  var DS_P = { 'T-100': 3000, 'T-200': 1500 };
  var DS_BAD = DS_P['T-100'] * 1 + DS_P['T-200'] * -3;
  var DS_COUPON = 1000, DS_BASE = 3000;
  var DS_RACE = DS_BASE - 2 * DS_COUPON, DS_FIX = DS_BASE - DS_COUPON;
  if (DS_BAD !== -1500 || DS_RACE !== 1000 || DS_FIX !== 2000) throw new Error('insecure-design: data');
  var yen = OWT.yen;
  var dsMoney = function (v) { return (v < 0 ? '−' : '') + yen(Math.abs(v)); };

  var ds = {
    level: 'adv', id: 'insecure-design', title: 'Insecure Design and Business Logic', pillar: 'A04 Design', file: 'checkout.py',
    tag: 'Some flaws are not bugs in a line of code but <b>missing rules</b>. Find them early with a threat model and misuse cases, then enforce them on the server.',
    code: [
      'PRICES = {"T-100": 3000, "T-200": 1500}',
      '',
      'def checkout_bad(cart, coupon):',
      '    total = sum(PRICES[sku] * qty for sku, qty in cart)',
      '    if coupon_is_unused(coupon):          # check ...',
      '        total -= 1000',
      '        mark_used(coupon)                 # ... then use: a race',
      '    return total',
      'print(checkout_bad([("T-100", 1), ("T-200", -3)], None))   # -1500',
      '',
      'def checkout(cart, coupon, user):',
      '    if any(qty < 1 or qty > 10 for _, qty in cart):',
      '        raise ValueError("bad quantity")',
      '    total = sum(PRICES[sku] * qty for sku, qty in cart)',
      '    # one atomic step: UPDATE coupons SET used = 1',
      '    #                  WHERE code = ? AND user = ? AND used = 0',
      '    if coupon and redeem_once(coupon, user):   # 1 row changed?',
      '        total -= 1000',
      '    return max(total, 0)'
    ].join('\n'),
    html:
      box('owt-ds-cart', 20, 20, 250, 'cart sent by the browser', '<span class="owt-q" id="owt-ds-c">–</span>', 'blue') +
      box('owt-ds-srv', 300, 20, 220, 'checkout on the server', '<span class="owt-q" id="owt-ds-s">–</span>', 'gray') +
      box('owt-ds-tot', 550, 20, 230, 'total to pay', '<span class="owt-big" id="owt-ds-t">–</span>', 'gray') +
      note('owt-ds-gap', 20, 170, 500, 'No line of code is “wrong”: nobody ever wrote the rule <b>quantity must be 1–10</b>. A missing rule is a design flaw.', 'amber') +
      I('owt-ds-race', 20, 170, '<span class="owt-k">two requests, same coupon, same moment</span>' +
        '<span class="owt-line">request A: unused? <b>yes</b> → −¥1,000</span><span class="owt-line">request B: unused? <b>yes</b> → −¥1,000</span>' +
        '<span class="owt-line" id="owt-ds-rl">–</span>', { w: 500, cls: 'owt-box red hidden' }) +
      I('owt-ds-tm', 20, 170, '<span class="owt-k">threat model: what can go wrong at checkout?</span><div class="owt-chips">' +
        '<span class="chip amber">negative or huge quantity</span><span class="chip amber">coupon used twice</span><span class="chip amber">price sent by the browser</span>' +
        '<span class="chip amber">skip the payment step</span><span class="chip amber">guess gift-card codes</span></div>', { w: 500, cls: 'owt-box amber hidden' }) +
      note('owt-ds-tests', 550, 170, 230, 'Turn each misuse case into an <b>automated test</b>, and add limits such as rate limits on code checks.', 'blue') +
      moral('owt-ds-moral', 'Write down the rules and misuse cases first, then enforce them on the server'),
    steps: []
  };
  ds.steps = OWT.steps(ds, {
    spec: [[0, 9, 'owt-ds-cart owt-ds-srv owt-ds-tot'], [2, 3, 'owt-ds-gap'], [3, 4, 'owt-ds-race'], [4, 6, 'owt-ds-tm'], [6, 7, 'owt-ds-race'], [7, 9, 'owt-ds-tm owt-ds-tests'], [8, 9, 'owt-ds-moral']],
    lines: function (match) {
      return [match('PRICES = ', 'total = sum'), match('print(checkout_bad'), match('def checkout_bad'), match('if coupon_is_unused', 'mark_used'),
        match('def checkout(cart'), match('if any(qty < 1', 'raise ValueError("bad', 'return max(total'), match('# one atomic', 'WHERE code = ?', 'redeem_once'),
        match('def checkout(cart'), match('def checkout(cart')];
    },
    says: [
      'Sakura Ticket’s checkout adds up the cart. One T-100 ticket costs <b>¥3,000</b>. Simple and correct, for honest users.',
      'An attacker edits the request: T-200 with quantity <b>−3</b>. The server computes ¥3,000 − ¥4,500 = <b>−¥1,500</b>: the shop owes them money.',
      'There is no typo to fix here. Nobody decided that a quantity must be between 1 and 10. The flaw is in the <b>design</b>, not in one line.',
      'A second gap: the ¥1,000 coupon is “one per user”. Two requests sent at the same moment both see it as unused, so it applies <b>twice</b>: ¥1,000 instead of ¥2,000.',
      'Find these early with a <b>threat model</b>: for each feature, ask how someone could misuse it. Write the answers down as misuse cases.',
      'Enforce the rules on the server: quantities 1 to 10, prices from the server’s own table, and a total that can never go below zero.',
      'Make the coupon redemption <b>one atomic step</b>: an UPDATE that only succeeds while used = 0. The second request changes 0 rows, so the total stays ¥2,000.',
      'Turn each misuse case into a test, and add limits (for example on guessing gift-card codes). Design reviews catch what scanners cannot see.',
      'A04 asks you to think like an attacker <b>before</b> building. Rules that are never written down are never enforced.'
    ],
    state: function (a, k) {
      var cart = k === 0 ? 'T-100 × 1' : k <= 2 || k === 5 ? 'T-100 × 1<br>T-200 × <span class="owt-in red">−3</span>' : 'T-100 × 1 + coupon<br>(sent twice at once)';
      if (k === 4 || k >= 7) cart = 'T-100 × 1 + coupon';
      a.text('owt-ds-c', cart);
      tone(a, 'owt-ds-cart', k === 1 || k === 2 || k === 3 ? 'red' : 'blue');
      var srv = k <= 3 ? 'sum(price × qty)<br>no rules' : k === 4 ? 'listing misuse cases…' : k === 5 ? 'qty 1–10? <b>−3 refused</b>' : 'qty 1–10 · server prices<br>redeem_once (atomic)';
      a.text('owt-ds-s', srv);
      tone(a, 'owt-ds-srv', k >= 5 ? 'green' : k >= 1 && k <= 3 ? 'red' : 'gray');
      var t = k === 0 ? dsMoney(DS_BASE) : k <= 2 ? dsMoney(DS_BAD) : k === 3 ? dsMoney(DS_RACE) : k === 4 ? '?' : k === 5 ? '400' : dsMoney(DS_FIX);
      a.text('owt-ds-t', t);
      tone(a, 'owt-ds-tot', k === 0 || k >= 5 ? 'green' : k === 4 ? 'gray' : 'red');
      a.text('owt-ds-rl', k === 6 ? 'atomic redeem: A changes <b>1 row</b>, B changes <b>0 rows</b> → ¥2,000' : 'total ¥3,000 − ¥2,000 = <b>¥1,000</b>');
      tone(a, 'owt-ds-race', k === 6 ? 'green' : 'red');
      if (k === 1) a.send('owt-ds-cart', 'owt-ds-srv', 'qty −3', 'bad');
      if (k === 3) { a.send('owt-ds-cart', 'owt-ds-srv', 'A', 'bad'); a.send('owt-ds-cart', 'owt-ds-srv', 'B', 'bad'); }
    }
  });
  S.push(ds);

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ssrf': {
      facts: [['SSRF', 'The attacker makes your server send a request to a target the attacker chooses'],
        ['Metadata service', 'A cloud address (169.254.169.254) that gives a server its settings and temporary credentials'],
        ['IMDSv2', 'AWS metadata version that needs a session token from a PUT request first, which blocks most simple SSRF'],
        ['DNS rebinding', 'A name that resolves to a safe IP at check time and an internal IP at fetch time']],
      pitfalls: ['A denylist of “bad” strings: attackers use other spellings (decimal IPs, IPv6, redirects, extra DNS names).',
        'Checking the URL, then letting the HTTP library resolve the name again and follow redirects.',
        'Returning the fetched body or detailed errors, which turns blind SSRF into full read access.',
        'Internal services that trust every request from inside the network.'],
      uses: ['Webhooks, link previews, PDF or image generators, and “import from URL” features all need SSRF checks.',
        'Running fetchers in an isolated network segment with an egress allowlist.',
        'Requiring tokens on the metadata service and giving servers least-privilege roles.'],
      interview: [{ q: 'Why is an allowlist better than a denylist for SSRF?', a: 'There are many ways to write an internal address (decimal, IPv6, short forms, DNS names, redirects). An allowlist of known hosts refuses everything else, so new tricks fail by default.' },
        { q: 'What makes SSRF so serious in the cloud?', a: 'The metadata service can hand out temporary credentials for the server’s role. Through SSRF an attacker can read them and use the cloud account from outside.' }]
    },
    'integrity-failures': {
      facts: [['HMAC', 'A keyed hash: proves the data was made by someone holding the key and not changed'],
        ['Insecure deserialization', 'Turning untrusted bytes back into objects in a format that can trigger code'],
        ['Code signing', 'A publisher signs a release; installers verify the signature before running it'],
        ['Supply-chain attack', 'Compromising a build system, package or update channel to reach many victims at once']],
      pitfalls: ['Storing roles or prices in client data without a signature or server-side check.',
        'pickle, or other native object formats, on data that crossed a trust boundary.',
        'Downloading build tools or scripts with curl | sh and no checksum.',
        'CI jobs that anyone with write access can change to leak secrets.'],
      uses: ['Signed session cookies or tokens (with the signature verified on every request).',
        'Lockfiles with hashes and signed releases for packages and container images.',
        'Protected branches, required reviews and separate deploy credentials in CI/CD.'],
      interview: [{ q: 'Why is pickle dangerous for untrusted data?', a: 'Unpickling can call any function the data names, for example os.system, so loading attacker data can run attacker code. Use a data-only format like JSON and validate it.' },
        { q: 'Encoding vs signing a cookie: what is the difference?', a: 'Encoding (base64) only changes the format; anyone can decode and edit it. Signing adds a tag made with a secret key, so any change is detected.' }]
    },
    'logging-monitoring': {
      facts: [['Security event', 'Login, failed login, access denied, admin change, input validation failure'],
        ['Structured log', 'Key-value (JSON) lines that tools can search and count'],
        ['Alert threshold', 'A rule such as “40 failed logins in 5 minutes” that wakes a person'],
        ['SIEM', 'Security information and event management: collects logs and runs detection rules']],
      pitfalls: ['Logging passwords, tokens or personal data that should not be kept.',
        'Alerts that fire so often that people ignore them (alert fatigue).',
        'Logs kept only on the server that was attacked, where an intruder can delete them.',
        'No one on call, so alerts wait until Monday.'],
      uses: ['Detection rules for login spikes, many 403s from one user, new admin accounts.',
        'Incident investigation: rebuilding what happened from synced, central logs.',
        'Audit trails for regulated data access.'],
      interview: [{ q: 'What should a security log line contain?', a: 'When (UTC time), what event, who (user id), from where (IP or device), on what resource and the result. Never passwords, session tokens or card numbers.' },
        { q: 'How do you avoid alert fatigue?', a: 'Tune thresholds with real data, group related events into one alert, give each alert an owner and a runbook, and remove alerts nobody acts on.' }]
    },
    'insecure-design': {
      facts: [['Threat modelling', 'Asking, during design, what can go wrong, how bad it is and what to do about it'],
        ['Misuse case', 'A user story written from the attacker’s side: “as an attacker I apply one coupon twice”'],
        ['Race condition', 'Two requests interleave between a check and an update, so a rule is broken'],
        ['STRIDE', 'A threat checklist: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege']],
      pitfalls: ['Trusting values from the browser: price, quantity, discount, step completed.',
        'Check-then-act code without a transaction or atomic update.',
        'Security reviews only after the code is finished, when design changes are expensive.',
        'No limits on actions that cost money or reveal information (gift-card checks, SMS sends).'],
      uses: ['A short threat-model session for each new feature, recorded with the design.',
        'Misuse cases added to acceptance criteria and automated tests.',
        'Reusing proven secure patterns: server-side pricing, idempotency keys, atomic counters.'],
      interview: [{ q: 'How is insecure design different from an implementation bug?', a: 'An implementation bug is a correct rule coded wrongly. Insecure design is a rule that was never defined, so even perfect code is unsafe. You fix it by changing the design.' },
        { q: 'How do you stop a coupon from being applied twice by parallel requests?', a: 'Make redemption atomic: a single UPDATE … WHERE used = 0 (or a unique constraint), and apply the discount only if exactly one row changed.' }]
    }
  });
})();
