/* Cybersecurity track — real-world lessons (level 'pro'): an incident at a fictional company,
 * threat modelling, a secure code review and vulnerability triage. Defensive framing only.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`, looked up from the
 * code text (find) so they stay in range. Every value on stage is computed from the fixed data
 * below, with checks that throw if it drifts. Every step sets its own end state (a.later runs
 * at once while fast-forwarding), so deep links land on the same picture as playback.
 * Every id and class is prefixed dsc-p-. CSS lives in realworld.css. */
(function () {
  'use strict';
  var P = 'dsc-p-';
  var TONES = 'gray blue green red amber purple';
  var X = function (s) { return String(s).trim().split(/\s+/).map(function (t) { return P + t; }).join(' '); };
  var I = function (id, x, y, html, o) { return LL.item(P + id, x, y, html, o); };
  var svg = LL.svg;
  var wire = function (id, d, o) { return LL.wire(P + id, d, o); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var kv = function (id, k, v) { return '<div class="' + P + 'kv" id="' + P + id + '"><i>' + k + '</i><b id="' + P + id + 'v">' + v + '</b></div>'; };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b>' + title + '</b><small id="' + P + id + 's">' + sub + '</small>', { w: w, h: h, cls: P + 'box ' + (cls || 'gray') + ' hidden' });
  };
  /* wrap the player API so every id gets the prefix */
  var W = function (a) {
    var m = function (f) { return function (ids) { var r = [].slice.call(arguments); r[0] = X(ids); return a[f].apply(a, r); }; };
    var at = function (t) { return typeof t === 'string' ? X(t) : t; };
    return {
      show: m('show'), hide: m('hide'), add: m('add'), rm: m('rm'), css: m('css'), move: m('move'),
      text: m('text'), set: m('set'), draw: m('draw'), flash: m('flash'),
      later: function (ms, fn) { a.later(ms, fn); },
      send: function (f, t, label, cls) { a.send(at(f), at(t), label, cls); },
      tone: function (ids, t) { a.rm(X(ids), TONES); if (t) a.add(X(ids), t); }
    };
  };
  var step = function (line, say, fn, wait) { return { line: line, say: say, run: function (a) { fn(W(a)); }, wait: wait || 2800 }; };
  var finder = function (code) {
    var lines = code.split('\n');
    lines.forEach(function (l, k) { if (l.length > 44) throw new Error('security realworld: code line ' + k + ' too long'); });
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) { if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; } }
        if (hit < 0) throw new Error('security realworld: no code line has ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  var check = function (ok, what) { if (!ok) throw new Error('security realworld: ' + what); };
  var num = function (n) { return n.toLocaleString('en-US'); };

  var S = [];

  /* ======================= 1. Incident response: a leaked key ======================= */
  var hm = function (m) { return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  var BC_TRUSTED = ['10.0.4.7'];
  /* t = minutes after midnight; kind: api | push | alert | revoke */
  var BC = [
    { t: 90, kind: 'api', ip: '10.0.4.7', rows: 120, ev: 'nightly sales report' },
    { t: 130, kind: 'push', ip: '', rows: 0, ev: 'config.yaml pushed to a public repo' },
    { t: 175, kind: 'api', ip: '203.0.113.50', rows: 2000, ev: 'GET /orders' },
    { t: 260, kind: 'api', ip: '203.0.113.50', rows: 3000, ev: 'GET /orders' },
    { t: 425, kind: 'api', ip: '203.0.113.50', rows: 3500, ev: 'GET /orders' },
    { t: 580, kind: 'alert', ip: '', rows: 0, ev: 'alert: orders read 5× faster than usual' },
    { t: 605, kind: 'revoke', ip: '', rows: 0, ev: 'key svc-reports revoked' },
    { t: 607, kind: 'api', ip: '203.0.113.50', rows: 0, ev: 'GET /orders', code: 401 }
  ];
  var bcFind = function (kind) { for (var k = 0; k < BC.length; k++) if (BC[k].kind === kind) return BC[k]; return null; };
  var bcBad = function (e) { return e.kind === 'api' && BC_TRUSTED.indexOf(e.ip) < 0; };
  var BC_HITS = BC.filter(bcBad);
  var BC_FIRST = Math.min.apply(null, BC_HITS.map(function (e) { return e.t; }));
  var BC_ALERT = bcFind('alert').t, BC_REVOKE = bcFind('revoke').t, BC_LEAK = bcFind('push').t;
  var BC_DWELL = BC_ALERT - BC_FIRST;
  var BC_ROWS = BC_HITS.reduce(function (s, e) { return s + e.rows; }, 0);
  var BC_CONTAIN = BC_REVOKE - BC_ALERT;
  var BC_ABUSE = BC_FIRST - BC_LEAK;
  /* display labels are whole strings, checked against the data */
  var BC_L = { first: '02:55', alert: '09:40', dwell: '6 h 45 min', rows: '8,500', contain: '25 min', revoke: '10:05', leak: '02:10', abuse: '45 min' };
  check(hm(BC_FIRST) === BC_L.first && hm(BC_ALERT) === BC_L.alert && BC_DWELL === 6 * 60 + 45 && num(BC_ROWS) === BC_L.rows &&
    BC_CONTAIN === 25 && hm(BC_REVOKE) === BC_L.revoke && hm(BC_LEAK) === BC_L.leak && BC_ABUSE === 45 && BC_HITS.length === 4, 'breach data');
  var BC_TONE = BC.map(function (e) {
    if (e.code) return 'green';
    if (e.kind === 'api') return bcBad(e) ? 'red' : 'green';
    return e.kind === 'push' ? 'amber' : e.kind === 'alert' ? 'blue' : 'green';
  });
  var BC_PH = ['Detect', 'Scope', 'Contain', 'Eradicate + recover', 'Learn'];
  var bcRowY = function (k) { return 92 + k * 34; };
  var bcCode = [
    '# incident IR-31 · Kestrel Books',
    'LOG = load("orders_api.log")  # 8 lines',
    'TRUSTED = {"10.0.4.7"}  # report server',
    '',
    'def bad(e):',
    '    return (e.kind == "api"',
    '            and e.ip not in TRUSTED)',
    '',
    'alert = find(LOG, "alert").t   # 09:40',
    'hits = [e for e in LOG if bad(e)]',
    'first = min(e.t for e in hits) # 02:55',
    'dwell = alert - first          # 6h45m',
    'rows = sum(e.rows for e in hits) # 8500',
    '',
    '# contain, then find the cause',
    'revoke_key("svc-reports")      # 10:05',
    'leak = find(LOG, "push").t     # 02:10',
    '',
    'purge_from_history("config.yaml")',
    'rotate_key("svc-reports",',
    '           allow_ips=TRUSTED)',
    'postmortem(first, dwell, rows, leak)'
  ].join('\n');
  var bcL = finder(bcCode);
  var bcPhase = function (b, k) {
    range(BC_PH.length).forEach(function (j) { b.tone('bc-p' + j, j < k ? 'green' : j === k ? 'blue' : 'gray'); b.rm('bc-p' + j, 'glow'); });
    b.add('bc-p' + k, 'glow'); b.show(range(BC_PH.length).map(function (j) { return 'bc-p' + j; }).join(' '));
  };
  var bcRows = function (b, ks) { ks.forEach(function (k) { b.show('bc-r' + k); b.tone('bc-r' + k, BC_TONE[k]); }); };
  var bcField = function (b, k, v, t) { b.set('bc-f' + k + 'v', v); b.tone('bc-f' + k, t); };

  S.push({
    level: 'pro', id: 'sc-breach-case', title: 'Incident Response: a Leaked Key', pillar: 'Incident response', file: 'incident.py',
    tag: 'An alert fires at a fictional bookshop. Follow the response: <b>scope</b> it from the logs, <b>contain</b> it fast, find the <b>root cause</b>, and learn without blame.',
    code: bcCode,
    html: svg() +
      BC_PH.map(function (p, k) { return I('bc-p' + k, 16 + k * 155, 28, p, { w: 146, cls: P + 'ph gray hidden' }); }).join('') +
      I('bc-hdr', 16, 70, '<span class="' + P + 't">time</span><span class="' + P + 'ip">source IP</span><span class="' + P + 'ev">event</span><span class="' + P + 'n">rows</span>',
        { w: 476, h: 18, cls: P + 'row ' + P + 'head hidden' }) +
      BC.map(function (e, k) {
        return I('bc-r' + k, 16, bcRowY(k), '<span class="' + P + 't">' + hm(e.t) + '</span><span class="' + P + 'ip">' + (e.ip || '—') + '</span>' +
          '<span class="' + P + 'ev">' + e.ev + '</span><span class="' + P + 'n">' + (e.code ? e.code : e.kind === 'api' ? num(e.rows) : '') + '</span>',
          { w: 476, h: 30, cls: P + 'row gray hidden' });
      }).join('') +
      I('bc-rec', 508, 70, '<div class="hd">incident record · IR-31</div>' +
        kv('bc-f0', 'detected', '–') + kv('bc-f1', 'first bad call', '–') + kv('bc-f2', 'dwell time', '–') +
        kv('bc-f3', 'order rows read', '–') + kv('bc-f4', 'contained after', '–') + kv('bc-f5', 'root cause', '–'), { w: 276, cls: 'card blue hidden' }) +
      I('bc-pm', 508, 70, '<div class="hd">postmortem · no blame</div>' +
        '<div class="' + P + 'pm red"><b>leak → first abuse: ' + BC_L.abuse + '</b><span>Block pushes that contain keys (secret scanning).</span></div>' +
        '<div class="' + P + 'pm amber"><b>dwell time: ' + BC_L.dwell + '</b><span>Alert on any call from a new IP, not only on volume.</span></div>' +
        '<div class="' + P + 'pm green"><b>contained in ' + BC_L.contain + ' ✓</b><span>Keep the revoke runbook; practise it twice a year.</span></div>',
        { w: 276, cls: 'card purple hidden' }) +
      moral('bc-moral', 'Contain fast, scope from evidence, fix the cause, and learn without blame'),
    steps: [
      step(bcL('# incident', 'alert = find'), '09:40 at <b>Kestrel Books</b>: an alert says the orders API is being read 5× faster than usual. Ana, on call, opens incident IR-31 and starts a timeline.', function (b) {
        bcPhase(b, 0); b.show('bc-hdr bc-rec');
        bcRows(b, [5]); b.add('bc-r5', 'glow');
        bcField(b, 0, BC_L.alert, 'blue');
      }, 3000),
      step(bcL('LOG = load', 'TRUSTED', 'def bad', 'return (e.kind', 'and e.ip', 'hits = '), 'She pulls every call made with the key. The nightly report comes from the <b>trusted</b> report server. Three calls come from an unknown IP.', function (b) {
        b.rm('bc-r5', 'glow'); bcPhase(b, 1);
        [0, 2, 3, 4].forEach(function (k, j) { b.later(j * 220, function () { bcRows(b, [k]); }); });
        b.later(900, function () { b.flash('bc-r2 bc-r3 bc-r4', 'shake'); });
      }, 3000),
      step(bcL('first = min', 'dwell = '), 'The first unknown call was at <b>02:55</b>. The attacker had <b>6 h 45 min</b> before anyone noticed: this is the <b>dwell time</b>.', function (b) {
        bcRows(b, [0, 2, 3, 4]); b.add('bc-r2', 'glow');
        bcField(b, 1, BC_L.first, 'red');
        b.later(500, function () { bcField(b, 2, BC_L.dwell, 'red'); });
      }, 3000),
      step(bcL('rows = sum'), 'Together the unknown calls read <b>8,500 order rows</b>: names, addresses and what people bought. This number decides who must be told.', function (b) {
        b.rm('bc-r2', 'glow'); b.add('bc-r2 bc-r3 bc-r4', 'glow');
        bcField(b, 3, BC_L.rows, 'red');
      }, 3000),
      step(bcL('# contain', 'revoke_key'), '<b>Contain</b>: the key is revoked at 10:05, <b>25 min</b> after the alert. Two minutes later the attacker tries again and gets <b>401</b>.', function (b) {
        b.rm('bc-r2 bc-r3 bc-r4', 'glow'); bcPhase(b, 2);
        bcRows(b, [6]);
        b.later(600, function () { bcRows(b, [7]); b.add('bc-r7', 'glow'); });
        bcField(b, 4, BC_L.contain, 'green');
      }, 3000),
      step(bcL('leak = find'), 'How did they get the key? The log shows it was pushed to a <b>public repository</b> at 02:10, inside config.yaml, only <b>45 min</b> before the first unknown call.', function (b) {
        b.rm('bc-r7', 'glow'); bcRows(b, [6, 7]);
        bcRows(b, [1]); b.add('bc-r1', 'glow');
        bcField(b, 5, 'key in public repo', 'amber');
      }, 3000),
      step(bcL('purge_from_history', 'rotate_key', 'allow_ips'), '<b>Eradicate</b>: remove the key from the repo and its history. <b>Recover</b>: issue a new key that works only from the report server.', function (b) {
        b.rm('bc-r1', 'glow'); bcPhase(b, 3);
        bcRows(b, range(BC.length));
        b.tone('bc-rec', 'green');
      }, 3000),
      step(bcL('postmortem'), '<b>Learn</b>: the postmortem looks at the system, not a person to blame. Each number becomes an action with an owner.', function (b) {
        bcPhase(b, 4); bcRows(b, range(BC.length));
        b.hide('bc-rec'); b.show('bc-pm');
      }, 3400),
      step(bcL('postmortem'), 'Fast containment limited the damage; the real fixes are earlier detection and keeping keys out of code.', function (b) {
        b.rm('bc-p4', 'glow'); bcRows(b, range(BC.length)); b.hide('bc-rec'); b.show('bc-pm');
        b.show('bc-moral');
      }, 3600)
    ]
  });

  /* ======================= 2. Threat modelling with STRIDE ======================= */
  /* k = STRIDE letter, c = short name in code, l = likelihood 1-5, i = impact 1-5, d = days to fix */
  var TM = [
    { k: 'S', c: 'token guessed', l: 3, i: 5, d: 1, txt: 'Reset token can be guessed', fix: 'long random token, 15 min expiry' },
    { k: 'T', c: 'link host forged', l: 2, i: 4, d: 1, txt: 'Link points to a forged host', fix: 'build links from a fixed base URL' },
    { k: 'R', c: 'no reset audit', l: 3, i: 2, d: 1, txt: 'No record of who reset', fix: 'audit log of every reset' },
    { k: 'I', c: 'account enum', l: 5, i: 2, d: 1, txt: 'Reply shows if an email exists', fix: 'same reply for every email' },
    { k: 'D', c: 'email flood', l: 4, i: 3, d: 3, txt: 'Flood a user with reset emails', fix: 'rate limit per account and IP' },
    { k: 'E', c: 'token reuse', l: 1, i: 5, d: 2, txt: 'Old token works after reset', fix: 'single use, bound to one user' }
  ];
  var TM_SPRINT = 5, TM_HIGH = 10, TM_MED = 6;
  var tmScore = function (t) { return t.l * t.i; };
  var tmBand = function (t) { var s = tmScore(t); return s >= TM_HIGH ? 'high' : s >= TM_MED ? 'medium' : 'low'; };
  var TM_BAND_TONE = { high: 'red', medium: 'amber', low: 'gray' };
  var TM_RANK = range(TM.length).sort(function (x, y) { return tmScore(TM[y]) - tmScore(TM[x]) || x - y; });
  var TM_MUST = TM_RANK.filter(function (k) { return tmBand(TM[k]) === 'high'; });
  var TM_DAYS = TM_MUST.reduce(function (s, k) { return s + TM[k].d; }, 0);
  check(TM.map(tmScore).join() === '15,8,6,10,12,5' && TM_RANK.join() === '0,4,3,1,2,5' && TM_MUST.join() === '0,4,3' &&
    TM_DAYS === 5 && TM_DAYS <= TM_SPRINT, 'threat data');
  var TM_GATE = '3 high risks need 5 days; the sprint has 5';
  var tmCode = [
    '# feature: password reset by email',
    '# risk = likelihood x impact (1-5)'].concat(
    ['THREATS = [  # STRIDE, name, L, I, days'],
    TM.map(function (t) { return '  ("' + t.k + '", "' + t.c + '", ' + t.l + ', ' + t.i + ', ' + t.d + '),'; }),
    [']',
      'SPRINT_DAYS, HIGH = 5, 10',
      '',
      'def score(t):',
      '    return t[2] * t[3]',
      '',
      'ranked = sorted(THREATS, key=score,',
      '                reverse=True)',
      'must = [t for t in ranked',
      '        if score(t) >= HIGH]',
      'days = sum(t[4] for t in must)  # 5',
      'assert days <= SPRINT_DAYS, "slip"',
      'for t in must:',
      '    add_to_sprint(t)  # before launch',
      'backlog(ranked[len(must):])'
    ]).join('\n');
  var tmL = finder(tmCode);
  var tmY = function (r) { return 66 + r * 36; };
  /* data-flow diagram: elements and flows */
  var tmFlows = [
    ['tm-w0', 'M 150 100 L 210 100', 'tm-f0', 154, 76, '1 email'],
    ['tm-w1', 'M 282 128 L 282 196', 'tm-f1', 288, 152, '2 token'],
    ['tm-w2', 'M 214 120 L 152 204', 'tm-f2', 150, 146, '3 link'],
    ['tm-w3', 'M 84 198 L 84 130', 'tm-f3', 20, 152, '4 inbox']
  ];
  var TM_CROSS = [0, 2];
  var tmRow = function (t, k) {
    return I('tm-r' + k, 384, tmY(k), '<b class="' + P + 'stl">' + t.k + '</b><span class="' + P + 'ev">' + t.txt + '</span>' +
      '<span class="' + P + 'li">' + t.l + '</span><span class="' + P + 'li">' + t.i + '</span>' +
      '<span class="' + P + 'sc" id="' + P + 'tm-s' + k + '">–</span>', { w: 400, h: 30, cls: P + 'row gray hidden' });
  };
  var tmShowRows = function (b, ks) { ks.forEach(function (k) { b.show('tm-r' + k); }); };
  var tmScores = function (b) {
    TM.forEach(function (t, k) { b.set('tm-s' + k, String(tmScore(t))); b.tone('tm-r' + k, TM_BAND_TONE[tmBand(t)]); });
  };
  var tmSort = function (b) { TM_RANK.forEach(function (k, r) { b.move('tm-r' + k, 384, tmY(r)); }); };
  var tmBase = function (b) {
    b.show('tm-bnd tm-net tm-br tm-app tm-db tm-ml tm-hdr');
    b.draw(tmFlows.map(function (f) { return f[0]; }).join(' '));
    b.show(tmFlows.map(function (f) { return f[2]; }).join(' '));
  };

  S.push({
    level: 'pro', id: 'sc-threat-modeling', title: 'Threat Modelling with STRIDE', pillar: 'Secure design', file: 'threats.py',
    tag: 'Before building a password-reset feature, draw how data flows, list what could go wrong with <b>STRIDE</b>, score each risk, and decide what must be fixed before launch.',
    code: tmCode,
    html: svg(tmFlows.map(function (f) { return wire(f[0], f[1], { cls: P + 'flow' }); }).join('')) +
      I('tm-bnd', 196, 48, '<span class="region-l">Kestrel cloud</span>', { w: 172, h: 224, cls: 'region ' + P + 'bnd hidden' }) +
      I('tm-net', 20, 50, 'internet', { w: 128, cls: 'label hidden' }) +
      box('tm-br', 20, 74, 128, 52, 'Browser', 'user', 'blue') +
      box('tm-app', 214, 74, 136, 52, 'Web app', 'POST /reset', 'purple') +
      box('tm-db', 214, 200, 136, 52, 'Token store', 'hash + expiry', 'gray') +
      box('tm-ml', 20, 200, 128, 52, 'Email service', 'third party', 'gray') +
      tmFlows.map(function (f) { return I(f[2], f[3], f[4], f[5], { w: 56, cls: P + 'lbl hidden' }); }).join('') +
      I('tm-hdr', 384, 44, '<b class="' + P + 'stl">·</b><span class="' + P + 'ev">threat</span><span class="' + P + 'li">L</span><span class="' + P + 'li">I</span><span class="' + P + 'sc">L×I</span>',
        { w: 400, h: 18, cls: P + 'row ' + P + 'head hidden' }) +
      TM.map(tmRow).join('') +
      I('tm-gate', 384, 290, '<div class="hd">launch gate · score ≥ ' + TM_HIGH + ' must be fixed</div>' +
        kv('tm-g0', 'high (fix now)', TM_MUST.length + ' · ' + TM_DAYS + ' days') +
        kv('tm-g1', 'sprint capacity', TM_SPRINT + ' days') +
        '<div class="' + P + 'verdict" id="' + P + 'tm-gv">' + TM_GATE + '</div>', { w: 400, cls: 'card red hidden' }) +
      I('tm-fix', 16, 284, '<div class="hd">fixes before launch</div>' +
        TM_MUST.map(function (k) { return '<p class="' + P + 'line"><b>' + TM[k].k + '</b>' + TM[k].fix + '</p>'; }).join(''), { w: 352, cls: 'card green hidden' }) +
      moral('tm-moral', 'Model threats on the whiteboard: it is the cheapest place to fix them'),
    steps: [
      step(tmL('# feature'), 'Kestrel Books plans a <b>password reset</b>. First, draw the data flow: browser, web app, token store and an outside email service.', function (b) {
        tmBase(b); b.hide('tm-hdr');
      }, 3000),
      step(tmL('# feature'), 'The dashed box is a <b>trust boundary</b>. Threats gather where data crosses one: here, flows 1 and 3.', function (b) {
        tmBase(b); b.hide('tm-hdr'); b.add('tm-bnd', 'glow');
        TM_CROSS.forEach(function (k) { b.add(tmFlows[k][0], P + 'hot'); b.tone(tmFlows[k][2], 'red'); });
      }, 3000),
      step(tmL('THREATS', '("S"', '("T"'), 'Walk <b>STRIDE</b> over each flow. <b>S</b>poofing: someone guesses a reset token. <b>T</b>ampering: the link is built from a forged host name.', function (b) {
        tmBase(b); b.rm('tm-bnd', 'glow'); tmShowRows(b, [0, 1]); b.add('tm-br', 'glow');
      }, 3200),
      step(tmL('("R"', '("I"'), '<b>R</b>epudiation: nobody can prove who reset an account. <b>I</b>nformation disclosure: the reply says whether an email exists.', function (b) {
        tmBase(b); b.rm('tm-br', 'glow'); tmShowRows(b, [0, 1, 2, 3]); b.add('tm-app', 'glow');
      }, 3200),
      step(tmL('("D"', '("E"'), '<b>D</b>enial of service: flood one person with reset emails. <b>E</b>levation of privilege: an old token still works after the reset.', function (b) {
        tmBase(b); b.rm('tm-app', 'glow'); tmShowRows(b, range(TM.length)); b.add('tm-ml tm-db', 'glow');
      }, 3200),
      step(tmL('# risk', 'def score', 'return t[2] * t[3]'), 'Score each threat: <b>likelihood × impact</b>, both 1 to 5. Guessing a token scores 3 × 5 = <b>15</b>.', function (b) {
        tmBase(b); b.rm('tm-ml tm-db', 'glow'); tmShowRows(b, range(TM.length));
        tmScores(b); b.add('tm-r0', 'glow');
      }, 3200),
      step(tmL('ranked = sorted', 'reverse=True'), 'Sort by score. The email flood (12) and the account check (10) join the token guess at the top.', function (b) {
        tmBase(b); tmShowRows(b, range(TM.length)); tmScores(b); b.rm('tm-r0', 'glow');
        tmSort(b);
      }, 3200),
      step(tmL('SPRINT_DAYS', 'must = ', 'if score(t) >= HIGH', 'days = sum', 'assert days'), 'The rule: score ≥ 10 must be fixed before launch. That is 3 risks and <b>5 days</b> of work, and the sprint has 5 days: the launch date holds.', function (b) {
        tmBase(b); tmShowRows(b, range(TM.length)); tmScores(b); tmSort(b);
        b.show('tm-gate'); b.tone('tm-gate', 'green'); b.tone('tm-gv', 'green');
        TM_MUST.forEach(function (k) { b.add('tm-r' + k, 'glow'); });
      }, 3400),
      step(tmL('add_to_sprint', 'backlog('), 'The 3 fixes go into the sprint. The 3 lower risks go to the backlog with an owner, so they are accepted on purpose, not forgotten.', function (b) {
        tmBase(b); tmShowRows(b, range(TM.length)); tmScores(b); tmSort(b);
        b.show('tm-gate'); b.tone('tm-gate', 'green'); b.tone('tm-gv', 'green');
        TM_MUST.forEach(function (k) { b.rm('tm-r' + k, 'glow'); });
        b.show('tm-fix');
      }, 3400),
      step(tmL('backlog('), 'A threat model is a short meeting and a table, and it is far cheaper than fixing the same flaws after launch.', function (b) {
        tmBase(b); tmShowRows(b, range(TM.length)); tmScores(b); tmSort(b);
        b.show('tm-gate tm-fix'); b.tone('tm-gate', 'green'); b.tone('tm-gv', 'green');
        b.hide('tm-fix'); b.show('tm-moral');
      }, 3600)
    ]
  });

  /* ======================= 3. Secure code review ======================= */
  var crCode = [
    '# PR #212: download an invoice as JSON',
    '@app.get("/invoices/<int:inv_id>")',
    '@login_required',
    'def get_invoice(inv_id):',
    '    inv = db.query(',
    '        "SELECT * FROM invoices"',
    '        " WHERE id = ?", (inv_id,))',
    '    tok = request.headers["Authorization"]',
    '    log.info("invoice %s for %s token=%s",',
    '             inv_id, user.id, tok)',
    '    if inv is None:',
    '        abort(404)',
    '    return jsonify(inv.__dict__)',
    '',
    '# --- after review: commit 2 ---',
    '    inv = db.query(',
    '        "SELECT id, total, items"',
    '        " FROM invoices"',
    '        " WHERE id = ? AND owner_id = ?",',
    '        (inv_id, user.id))',
    '    log.info("invoice %s for %s",',
    '             inv_id, user.id)',
    '    if inv is None:',
    '        abort(404)  # same as "not yours"',
    '    return jsonify(inv._asdict())'
  ].join('\n');
  var crL = finder(crCode);
  var crH = function (s) { return crL(s)[0] + 1; };   /* 1-based line number for people */
  /* sev: pass | high | medium */
  var CR = [
    { k: 'authn', name: 'Authentication', sev: 'pass' },
    { k: 'inj', name: 'SQL injection', sev: 'pass' },
    { k: 'authz', name: 'Access control', sev: 'high' },
    { k: 'log', name: 'Secrets in logs', sev: 'high' },
    { k: 'expo', name: 'Data exposure', sev: 'medium' },
    { k: 'err', name: 'Error handling', sev: 'pass' }
  ];
  var CR_SEV = { pass: '✓ pass', high: '✗ high', medium: '✗ medium' };
  var CR_TONE = { pass: 'green', high: 'red', medium: 'amber' };
  var crCount = function (s) { return CR.filter(function (c) { return c.sev === s; }).length; };
  var CR_VERDICT_BAD = 'Request changes: 2 high, 1 medium';
  var CR_VERDICT_OK = 'Approved: 0 open findings';
  check(crCount('high') === 2 && crCount('medium') === 1 && crCount('pass') === 3, 'review data');
  var CR_CMT = [
    { at: 'L' + crH('inv = db.query') + '–' + crH('" WHERE id = ?"'), sev: 'high', h: 'access control',
      p: 'Any logged-in user can read any invoice: the query never checks the owner. Bob could open Alice’s invoice 1043.',
      fix: 'Add AND owner_id = ? to the WHERE clause.' },
    { at: 'L' + crH('tok = request') + '–' + crH('inv_id, user.id, tok'), sev: 'high', h: 'secret in logs',
      p: 'The Authorization header is a live token. Anyone who can read the logs could reuse it.',
      fix: 'Log ids only, never credentials.' },
    { at: 'L' + crH('"SELECT * FROM') + ', L' + crH('inv.__dict__'), sev: 'medium', h: 'data exposure',
      p: 'SELECT * and __dict__ send every column, including internal notes and the payment reference.',
      fix: 'Name only the columns the client needs.' }
  ];
  check(CR_CMT[0].at === 'L5–7' && CR_CMT[1].at === 'L8–10' && CR_CMT[2].at === 'L6, L13', 'review line refs');
  var CR_TEST = [['bob → /invoices/1043', '404 ✓'], ['alice → /invoices/1043', '200 · 3 fields ✓'], ['log contains a token?', 'no ✓']];
  var crY = function (k) { return 36 + k * 118; };
  var crCheck = function (b, upto) {
    CR.forEach(function (c, k) {
      if (k > upto) { b.text('cr-c' + k + 'v', '○'); b.tone('cr-c' + k, null); return; }
      b.text('cr-c' + k + 'v', CR_SEV[c.sev]); b.tone('cr-c' + k, CR_TONE[c.sev]);
    });
  };
  var crCmts = function (b, n) { range(CR_CMT.length).forEach(function (k) { if (k < n) b.show('cr-m' + k); else b.hide('cr-m' + k); }); };
  var crOpen = function (b) { b.show('cr-pr cr-ck'); };

  S.push({
    level: 'pro', id: 'sc-secure-review', title: 'Secure Code Review of a Pull Request', pillar: 'Code review', file: 'invoices.py',
    tag: 'Review a small pull request with a security checklist: find a missing <b>owner check</b>, a <b>token in the logs</b> and <b>too much data</b>, then confirm the fix with tests.',
    code: crCode,
    html: svg() +
      I('cr-pr', 16, 36, '<div class="hd">PR #212 · invoices.py · +13 lines</div>' +
        '<div class="' + P + 'sub">new endpoint: download an invoice</div>', { w: 360, cls: 'card blue hidden' }) +
      I('cr-ck', 16, 112, '<div class="hd">security checklist</div>' +
        CR.map(function (c, k) { return kv('cr-c' + k, c.name, '○'); }).join(''), { w: 360, cls: 'card gray hidden' }) +
      I('cr-vd', 16, 336, '<span id="' + P + 'cr-vdt">' + CR_VERDICT_BAD + '</span>', { w: 360, cls: P + 'verdict red hidden' }) +
      CR_CMT.map(function (m, k) {
        return I('cr-m' + k, 396, crY(k), '<div class="hd">' + m.at + ' · ' + m.h + '<i class="' + P + 'sev ' + CR_TONE[m.sev] + '">' + m.sev + '</i></div>' +
          '<p class="' + P + 'para">' + m.p + '</p><p class="' + P + 'para ' + P + 'sug">' + m.fix + '</p>', { w: 388, cls: 'card ' + CR_TONE[m.sev] + ' hidden' });
      }).join('') +
      I('cr-fx', 396, 36, '<div class="hd">commit 2 · fixes</div>' +
        '<p class="' + P + 'diff ' + P + 'add">+ WHERE id = ? AND owner_id = ?</p>' +
        '<p class="' + P + 'diff ' + P + 'add">+ SELECT id, total, items</p>' +
        '<p class="' + P + 'diff ' + P + 'del">− token=%s removed from the log</p>', { w: 388, cls: 'card green hidden' }) +
      I('cr-ts', 396, 196, '<div class="hd">tests added to the PR</div>' +
        CR_TEST.map(function (t, k) { return kv('cr-t' + k, t[0], '–'); }).join(''), { w: 388, cls: 'card green hidden' }) +
      moral('cr-moral', 'Review for who may see what, not only for whether the code runs'),
    steps: [
      step(crL('# PR #212', '@app.get', 'def get_invoice'), 'Jonah opens <b>PR #212</b>: a new endpoint that returns an invoice as JSON. Mia reviews it with a short security checklist.', function (b) {
        crOpen(b); crCheck(b, -1); crCmts(b, 0);
      }, 3000),
      step(crL('@login_required'), '<b>Authentication</b>: <code>@login_required</code> means only signed-in users reach the handler. Pass.', function (b) {
        crOpen(b); crCheck(b, 0); crCmts(b, 0); b.flash('cr-c0');
      }, 2600),
      step(crL('inv = db.query', '"SELECT * FROM', '" WHERE id = ?"'), '<b>SQL injection</b>: the id goes in through a <code>?</code> placeholder, never glued into the SQL. Pass.', function (b) {
        crOpen(b); crCheck(b, 1); crCmts(b, 0); b.flash('cr-c1');
      }, 2600),
      step(crL('" WHERE id = ?"'), '<b>Access control</b>: the query looks up the invoice by id only. Any signed-in user could read anyone’s invoice. <b>High.</b>', function (b) {
        crOpen(b); crCheck(b, 2); crCmts(b, 1);
        b.send('cr-c2', 'cr-m0', 'L5', 'bad'); b.flash('cr-m0', 'shake');
      }, 3200),
      step(crL('tok = request', 'log.info("invoice %s for %s token', 'inv_id, user.id, tok'), '<b>Logging</b>: the log line writes the whole Authorization header. Logs are read by many people and tools. <b>High.</b>', function (b) {
        crOpen(b); crCheck(b, 3); crCmts(b, 2);
        b.send('cr-c3', 'cr-m1', 'L8', 'bad');
      }, 3200),
      step(crL('"SELECT * FROM', 'inv.__dict__'), '<b>Data exposure</b>: <code>SELECT *</code> plus <code>__dict__</code> returns every column, even internal ones. <b>Medium.</b>', function (b) {
        crOpen(b); crCheck(b, 4); crCmts(b, 3);
        b.send('cr-c4', 'cr-m2', 'L13', '');
      }, 3200),
      step(crL('if inv is None', 'abort(404)'), '<b>Errors</b>: a plain 404 leaks nothing. Pass. Tally: 2 high, 1 medium, so the verdict is <b>request changes</b>.', function (b) {
        crOpen(b); crCheck(b, 5); crCmts(b, 3);
        b.show('cr-vd'); b.text('cr-vdt', CR_VERDICT_BAD); b.tone('cr-vd', 'red'); b.flash('cr-vd');
      }, 3200),
      step(crL('# --- after review', '"SELECT id, total', 'AND owner_id', '(inv_id, user.id))', 'log.info("invoice %s for %s",', 'abort(404)  # same', '_asdict'), 'Commit 2: the owner check moves <b>into the query</b>, only 3 columns are returned, and the token is gone from the log.', function (b) {
        crOpen(b); crCmts(b, 0);
        CR.forEach(function (c, k) { b.text('cr-c' + k + 'v', c.sev === 'pass' ? CR_SEV.pass : '✓ fixed'); b.tone('cr-c' + k, 'green'); });
        b.show('cr-vd cr-fx'); b.text('cr-vdt', CR_VERDICT_BAD); b.tone('cr-vd', 'amber');
      }, 3400),
      step(crL('AND owner_id', 'abort(404)  # same'), 'Tests prove it: Bob asking for Alice’s invoice gets the same <b>404</b> as a missing one, so he cannot even tell it exists.', function (b) {
        crOpen(b); crCmts(b, 0); b.show('cr-fx cr-ts cr-vd');
        CR.forEach(function (c, k) { b.text('cr-c' + k + 'v', c.sev === 'pass' ? CR_SEV.pass : '✓ fixed'); b.tone('cr-c' + k, 'green'); });
        CR_TEST.forEach(function (t, k) { b.later(k * 300, function () { b.set('cr-t' + k + 'v', t[1]); b.tone('cr-t' + k, 'green'); }); });
        b.later(900, function () { b.set('cr-vdt', CR_VERDICT_OK); b.tone('cr-vd', 'green'); });
      }, 3400),
      step(crL('_asdict'), 'Ask three questions in every review: who may call this, what does it return, and what does it write down?', function (b) {
        crOpen(b); crCmts(b, 0); b.show('cr-fx cr-ts cr-vd');
        CR_TEST.forEach(function (t, k) { b.text('cr-t' + k + 'v', t[1]); b.tone('cr-t' + k, 'green'); });
        b.text('cr-vdt', CR_VERDICT_OK); b.tone('cr-vd', 'green');
        b.show('cr-moral');
      }, 3600)
    ]
  });

  /* ======================= 4. Vulnerability triage ======================= */
  /* fictional packages; kev = known to be exploited in the wild, exp = on an internet-facing service,
     reach = our code calls the vulnerable function */
  var VT = [
    { pkg: 'xmlparse 0.8', cvss: 9.8, kev: false, exp: false, reach: true },
    { pkg: 'loglet 4.1', cvss: 9.1, kev: true, exp: true, reach: false },
    { pkg: 'imgresize 2.3', cvss: 8.1, kev: true, exp: true, reach: true },
    { pkg: 'authkit 3.2', cvss: 7.5, kev: false, exp: true, reach: true },
    { pkg: 'pdfkit-lite 1.4', cvss: 6.1, kev: false, exp: true, reach: true },
    { pkg: 'yamlish 1.0', cvss: 5.3, kev: true, exp: true, reach: true }
  ];
  var VT_SLA = { P1: 2, P2: 14, P3: 30, P4: 90 };
  var VT_SLA_L = { P1: 'within 2 days', P2: 'within 14 days', P3: 'within 30 days', P4: 'within 90 days' };
  var VT_PTONE = { P1: 'red', P2: 'amber', P3: 'blue', P4: 'gray' };
  var vtPrio = function (f) {
    if (!f.reach) return 'P4';
    if (f.kev && f.exp) return 'P1';
    if (f.cvss >= 7 && f.exp) return 'P2';
    return 'P3';
  };
  var VT_P = VT.map(vtPrio);
  var VT_Q = range(VT.length).sort(function (x, y) { return VT_P[x] < VT_P[y] ? -1 : VT_P[x] > VT_P[y] ? 1 : VT[y].cvss - VT[x].cvss; });
  var vtCount = function (p) { return VT_P.filter(function (q) { return q === p; }).length; };
  check(VT.every(function (f, k) { return !k || VT[k - 1].cvss >= f.cvss; }) && VT_P.join() === 'P3,P4,P1,P2,P3,P1' &&
    VT_Q.join() === '2,5,3,0,4,1' && vtCount('P1') === 2 && vtCount('P2') === 1 && vtCount('P3') === 2 && vtCount('P4') === 1, 'triage data');
  Object.keys(VT_SLA).forEach(function (p) { check(VT_SLA_L[p].indexOf(String(VT_SLA[p]) + ' days') >= 0, 'SLA label ' + p); });
  var vtCode = [
    'FINDINGS = load("scan.json")  # 6',
    'SLA = {"P1": 2, "P2": 14,',
    '       "P3": 30, "P4": 90}     # days',
    '',
    'def priority(f):',
    '    if not f.reachable:',
    '        return "P4"  # never called',
    '    if f.exploited and f.exposed:',
    '        return "P1"  # attacked now',
    '    if f.cvss >= 7.0 and f.exposed:',
    '        return "P2"',
    '    return "P3"',
    '',
    'for f in FINDINGS:',
    '    f.prio = priority(f)',
    '    f.due = today + SLA[f.prio]',
    '',
    'queue = sorted(FINDINGS,',
    '    key=lambda f: (f.prio, -f.cvss))',
    'for f in queue:',
    '    print(f.prio, f.pkg, f.cvss, f.due)'
  ].join('\n');
  var vtL = finder(vtCode);
  var vtY = function (r) { return 64 + r * 40; };
  var flag = function (v) { return v ? '✓' : '—'; };
  var vtRow = function (f, k) {
    return I('vt-r' + k, 16, vtY(k), '<span class="' + P + 'pkg">' + f.pkg + '</span>' +
      '<span class="' + P + 'cv"><span class="' + P + 'bar"><i style="width:' + (f.cvss * 10) + '%"></i></span><b>' + f.cvss.toFixed(1) + '</b></span>' +
      '<span class="' + P + 'fl" id="' + P + 'vt-k' + k + '">' + flag(f.kev) + '</span>' +
      '<span class="' + P + 'fl" id="' + P + 'vt-e' + k + '">' + flag(f.exp) + '</span>' +
      '<span class="' + P + 'fl" id="' + P + 'vt-a' + k + '">' + flag(f.reach) + '</span>' +
      '<span class="' + P + 'pr" id="' + P + 'vt-p' + k + '">–</span>', { w: 568, h: 34, cls: P + 'row ' + P + 'vt gray hidden' });
  };
  var VT_RULES = ['not reachable → P4', 'exploited + exposed → P1', 'CVSS ≥ 7 + exposed → P2', 'otherwise → P3'];
  var VT_RULE_P = ['P4', 'P1', 'P2', 'P3'];
  /* show priorities decided by rules 0..r */
  var vtDecide = function (b, r) {
    VT.forEach(function (f, k) {
      var p = VT_P[k], ri = VT_RULE_P.indexOf(p);
      if (ri <= r) { b.text('vt-p' + k, p); b.tone('vt-p' + k, VT_PTONE[p]); b.tone('vt-r' + k, VT_PTONE[p]); }
      else { b.text('vt-p' + k, '–'); b.tone('vt-p' + k, null); b.tone('vt-r' + k, 'gray'); }
    });
    VT_RULES.forEach(function (x, j) { b.tone('vt-u' + j, j <= r ? VT_PTONE[VT_RULE_P[j]] : null); b.rm('vt-u' + j, P + 'on'); });
    if (r >= 0) b.add('vt-u' + r, P + 'on');
  };
  var vtBase = function (b) { b.show('vt-hdr vt-rule'); b.show(range(VT.length).map(function (k) { return 'vt-r' + k; }).join(' ')); };
  var vtSort = function (b) { VT_Q.forEach(function (k, r) { b.move('vt-r' + k, 16, vtY(r)); }); };
  var VT_CMP = [
    'By CVSS alone, xmlparse and loglet come first: one runs only in an internal batch job, the other is never called.',
    'By context, imgresize and yamlish come first: both face the internet and are already being attacked.'
  ];
  check(VT[0].pkg.indexOf('xmlparse') === 0 && VT[1].pkg.indexOf('loglet') === 0 &&
    VT[VT_Q[0]].pkg.indexOf('imgresize') === 0 && VT[VT_Q[1]].pkg.indexOf('yamlish') === 0, 'triage compare');

  S.push({
    level: 'pro', id: 'sc-vuln-triage', title: 'Vulnerability Triage: Score vs Risk', pillar: 'Vulnerability mgmt', file: 'triage.py',
    tag: 'A scanner finds 6 vulnerable packages. The <b>CVSS score</b> alone ranks them wrong; adding <b>reachable</b>, <b>exposed</b> and <b>exploited</b> shows what to patch first.',
    code: vtCode,
    html: svg() +
      I('vt-hdr', 16, 42, '<span class="' + P + 'pkg">package</span><span class="' + P + 'cv">CVSS</span><span class="' + P + 'fl">exploited</span>' +
        '<span class="' + P + 'fl">exposed</span><span class="' + P + 'fl">reachable</span><span class="' + P + 'pr">priority</span>',
        { w: 568, h: 18, cls: P + 'row ' + P + 'vt ' + P + 'head hidden' }) +
      VT.map(vtRow).join('') +
      I('vt-rule', 598, 42, '<div class="hd">priority rules</div>' +
        VT_RULES.map(function (x, j) { return '<p class="' + P + 'rule" id="' + P + 'vt-u' + j + '">' + x + '</p>'; }).join(''), { w: 186, cls: 'card purple hidden' }) +
      I('vt-sla', 598, 214, '<div class="hd">due dates</div>' +
        Object.keys(VT_SLA).map(function (p) {
          return '<div class="' + P + 'kv ' + VT_PTONE[p] + '"><i>' + p + ' ×' + vtCount(p) + '</i><b>' + VT_SLA_L[p] + '</b></div>';
        }).join(''), { w: 186, cls: 'card gray ' + P + 'slac hidden' }) +
      I('vt-cmp', 16, 312, VT_CMP.map(function (x, j) { return '<p class="' + P + 'para ' + (j ? P + 'good' : P + 'bad') + '">' + x + '</p>'; }).join(''),
        { w: 568, cls: 'card gray hidden' }) +
      moral('vt-moral', 'Patch what is reachable, exposed and attacked first; the score is only the start'),
    steps: [
      step(vtL('FINDINGS'), 'The weekly scan at Kestrel Books flags <b>6 packages</b>. Sorted by CVSS score, xmlparse (9.8) sits on top.', function (b) {
        vtBase(b); vtDecide(b, -1); b.hide('vt-rule');
        range(VT.length).forEach(function (k) { b.move('vt-r' + k, 16, vtY(k)); });
      }, 3000),
      step(vtL('def priority', 'if not f.reachable', 'return "P4"'), 'Rule 1: is the vulnerable function even <b>reachable</b> from our code? loglet’s is never called, so it becomes <b>P4</b>, despite 9.1.', function (b) {
        vtBase(b); vtDecide(b, 0); b.flash('vt-a1', 'pulse');
      }, 3200),
      step(vtL('if f.exploited and f.exposed', 'return "P1"'), 'Rule 2: <b>exploited in the wild</b> and on an internet-facing service means <b>P1</b>. yamlish scores only 5.3, but attackers already use it.', function (b) {
        vtBase(b); vtDecide(b, 1); b.add('vt-r5', 'glow');
      }, 3200),
      step(vtL('if f.cvss >= 7.0', 'return "P2"'), 'Rule 3: severe (CVSS ≥ 7) and exposed, but no known attacks yet: authkit is <b>P2</b>.', function (b) {
        b.rm('vt-r5', 'glow'); vtBase(b); vtDecide(b, 2);
      }, 3000),
      step(vtL('return "P3"'), 'Everything else is <b>P3</b>. xmlparse has the top score, but it only runs inside an internal batch job.', function (b) {
        b.rm('vt-r5', 'glow'); vtBase(b); vtDecide(b, 3); b.add('vt-r0', 'glow');
      }, 3000),
      step(vtL('queue = sorted', 'key=lambda'), 'Re-sort by priority, then by score. The work queue now starts with <b>imgresize</b> and <b>yamlish</b>.', function (b) {
        b.rm('vt-r0 vt-r5', 'glow'); vtBase(b); vtDecide(b, 3); vtSort(b);
      }, 3000),
      step(vtL('SLA = ', '"P3": 30', 'for f in FINDINGS', 'f.prio = ', 'f.due = '), 'Each priority has a <b>due date</b>: 2 P1 fixes within 2 days, 1 P2 within 14, 2 P3 within 30, and 1 P4 within 90.', function (b) {
        vtBase(b); vtDecide(b, 3); vtSort(b); b.show('vt-sla');
        b.add('vt-r2 vt-r5', 'glow');
      }, 3200),
      step(vtL('for f in queue', 'print('), 'Compare the two orders: the top two by score and the top two by risk have <b>nothing in common</b>.', function (b) {
        b.rm('vt-r2 vt-r5', 'glow'); vtBase(b); vtDecide(b, 3); vtSort(b); b.show('vt-sla vt-cmp');
      }, 3400),
      step(vtL('print('), 'CVSS measures how bad a flaw could be anywhere. Triage asks how likely it is to hurt <b>you</b>, here and now.', function (b) {
        vtBase(b); vtDecide(b, 3); vtSort(b); b.show('vt-sla'); b.hide('vt-cmp'); b.show('vt-moral');
      }, 3600)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sc-breach-case': {
      facts: [
        ['IR phases', 'Prepare → detect and analyse → contain → eradicate → recover → post-incident review (NIST SP 800-61)'],
        ['Dwell time', 'From the first malicious action to detection; shorter dwell time means less damage'],
        ['MTTD / MTTR', 'Mean time to detect and mean time to respond or recover; track them per incident'],
        ['Blameless postmortem', 'Asks how the system allowed the mistake, so people report problems early']
      ],
      pitfalls: [
        'Investigating for hours before containing: revoke the credential or isolate the host first, then dig.',
        'Wiping a machine before saving logs and disk images, so the scope can never be proven.',
        'Rotating the leaked key but leaving it in the git history, where it can be found again.'
      ],
      uses: [
        'Leaked cloud keys or API tokens found in public repositories or paste sites.',
        'Ransomware and phishing response, where the same phases apply.',
        'Deciding whether a breach must be reported to a regulator and which customers to notify.'
      ],
      interview: [
        { q: 'You find an API key was pushed to a public repo an hour ago. What do you do first?', a: 'Revoke or rotate the key immediately, because bots scan public repos within minutes. Then check the logs for any use of the key, scope what was accessed, remove the key from the history, and add secret scanning to stop it happening again.' },
        { q: 'What is a blameless postmortem and why use it?', a: 'A review that looks at the timeline, causes and fixes without punishing a person. People share what really happened, so the team finds the system gaps, such as a missing scanner or alert.' }
      ]
    },
    'sc-threat-modeling': {
      facts: [
        ['STRIDE', 'Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege'],
        ['Data-flow diagram', 'Processes, data stores, external entities and flows, with trust boundaries drawn as dashed lines'],
        ['Four questions', 'What are we building? What can go wrong? What will we do about it? Did we do a good job?'],
        ['Risk score', 'Likelihood × impact on a small scale; pick a threshold for “fix before launch”']
      ],
      pitfalls: [
        'Doing it once and filing it away: update the model when the design changes.',
        'Listing threats with no owner or decision, so nothing changes in the code.',
        'Spending the whole meeting on unlikely movie-plot attacks while the basics stay open.'
      ],
      uses: [
        'Design reviews for new features that touch login, payments or personal data.',
        'Checking what a new third-party service (email, payments, AI) can see and do.',
        'Producing a security test plan: each mitigation becomes a test case.'
      ],
      interview: [
        { q: 'How would you threat-model a password reset feature?', a: 'Draw the data flow (browser, app, token store, email service) and its trust boundaries, then walk STRIDE: guessable or reusable tokens, forged reset links, account enumeration, email flooding and missing audit logs. Score each, and fix the high ones before launch.' },
        { q: 'What is a trust boundary?', a: 'A line where data or control passes between parts with different levels of trust, such as the internet and your server, or your app and a third-party service. Inputs crossing it must be checked.' }
      ]
    },
    'sc-secure-review': {
      facts: [
        ['IDOR', 'Insecure direct object reference: the app fetches an object by id without checking who owns it (OWASP A01, Broken Access Control)'],
        ['Fix in the query', 'Filter by owner in the database query so a wrong id simply returns nothing'],
        ['404 vs 403', 'Returning 404 for “not yours” hides whether the object exists'],
        ['Logging rule', 'Log ids and events, never passwords, tokens, keys or full card numbers']
      ],
      pitfalls: [
        'Checking only that the user is logged in, not that they may see this record.',
        'Returning whole database rows or objects, so new columns leak automatically.',
        'Reviewing only the diff and missing the route, middleware or serializer around it.'
      ],
      uses: [
        'Every pull request that adds an endpoint, a query or a log line.',
        'Security champions in a team who review risky changes with a short checklist.',
        'Turning each review finding into an automated test so it cannot come back.'
      ],
      interview: [
        { q: 'How do you find broken access control in a code review?', a: 'For every handler that takes an id, ask who may access that object and look for the check. The safest pattern puts the owner or tenant in the query itself, and a test proves another user gets 404.' },
        { q: 'Why is logging an Authorization header a serious finding?', a: 'The header holds a working credential. Logs are copied to many systems and read by many people, so anyone with log access could replay the token.' }
      ]
    },
    'sc-vuln-triage': {
      facts: [
        ['CVSS', 'Common Vulnerability Scoring System, 0–10: how severe a flaw is in general, not in your system'],
        ['Known exploited', 'Lists such as CISA KEV, and scores such as EPSS, show which flaws attackers really use'],
        ['Reachability', 'Whether your code calls the vulnerable function; many scanner findings are not reachable'],
        ['SLA', 'A due date per priority, for example 2 / 14 / 30 / 90 days, tracked like any other work']
      ],
      pitfalls: [
        'Patching strictly by CVSS order and leaving an actively exploited medium flaw open.',
        'Marking a finding “not reachable” without evidence, then never revisiting it.',
        'Hundreds of open findings with no owner, so the team stops reading the scanner.'
      ],
      uses: [
        'Weekly dependency and container image scans in CI.',
        'Deciding which servers to patch first after a big public advisory.',
        'Reporting risk to managers as “P1 open past due” instead of raw counts.'
      ],
      interview: [
        { q: 'Why is CVSS alone not enough to prioritise?', a: 'It describes the flaw, not your context. A 9.8 in code you never call or that is not exposed can wait, while a 5.3 that is exploited in the wild on an internet-facing service needs fixing now.' },
        { q: 'What would you add to a scanner report before deciding?', a: 'Whether the vulnerable code is reachable, whether the service is exposed to the internet, whether there is known exploitation, what data the service holds, and whether a fixed version exists.' }
      ]
    }
  });
})();
