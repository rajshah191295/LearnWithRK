/* OWASP Top 10 Hands-on track: Foundations lessons (level 'core') plus the helpers every level uses (window.OWT).
 * The Top 10 as a map · SQL injection · broken access control (IDOR) · cross-site scripting.
 * Stage is 800 x 450 px. Step `line` numbers are found by text in `code` with match() (code is never translated).
 * Every step paints its full end state: spec lists what is visible at step k and state() sets every value,
 * so jumping lands on the same picture as playback. Every class and id starts with owt- (CSS: core.css).
 * People, companies, domains and figures are fictional examples. Code is Python 3, standard library only. */
(function () {
  'use strict';
  var I = LL.item;
  var OWT = window.OWT = {};
  OWT.TONES = 'gray blue green red amber purple';
  OWT.tone = function (a, ids, t) { a.rm(ids, OWT.TONES); if (t) a.add(ids, t); };
  OWT.moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* a card with a small key line on top */
  OWT.box = function (id, x, y, w, key, body, tn, h) {
    return I(id, x, y, '<span class="owt-k">' + key + '</span>' + body, { w: w, h: h, cls: 'owt-box ' + (tn || 'gray') + ' hidden' });
  };
  OWT.note = function (id, x, y, w, html, tn) { return I(id, x, y, html, { w: w, cls: 'owt-note ' + (tn || 'gray') + ' hidden' }); };
  OWT.row = function (id, x, y, w, html, tn, h) { return I(id, x, y, html, { w: w, h: h || 30, cls: 'owt-row ' + (tn || 'gray') + ' hidden' }); };
  OWT.yen = function (n) { return '¥' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  OWT.comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* spec: [from, to, ids] with `to` exclusive. lines(match) returns the code lines of each step. */
  OWT.steps = function (sc, o) {
    var code = sc.code.split('\n');
    var match = function () {
      var out = [];
      for (var i = 0; i < arguments.length; i++) {
        var k = -1;
        for (var j = 0; j < code.length; j++) if (code[j].indexOf(arguments[i]) >= 0) { k = j; break; }
        if (k < 0) throw new Error('owt ' + sc.id + ': code line not found: ' + arguments[i]);
        out.push(k);
      }
      return out;
    };
    var lines = o.lines(match);
    if (lines.length !== o.says.length) throw new Error('owt ' + sc.id + ': lines/says mismatch');
    var list = function (s) { return Array.isArray(s[2]) ? s[2] : s[2].split(' '); };
    var all = [];
    o.spec.forEach(function (s) { list(s).forEach(function (id) { if (all.indexOf(id) < 0) all.push(id); }); });
    return o.says.map(function (say, k) {
      return {
        line: lines[k], say: say, wait: (o.waits && o.waits[k]) || 3800,
        run: function (a) {
          var on = [];
          o.spec.forEach(function (s) { if (k >= s[0] && k < s[1]) on = on.concat(list(s)); });
          var off = all.filter(function (id) { return on.indexOf(id) < 0; });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          if (o.state) o.state(a, k);
        }
      };
    });
  };
  var tone = OWT.tone, box = OWT.box, note = OWT.note, row = OWT.row, moral = OWT.moral;

  var S = [];

  /* ======================= 1. The Top 10 as a map ======================= */
  var TOP10 = [
    ['A01', 'Broken Access Control'], ['A02', 'Cryptographic Failures'], ['A03', 'Injection'],
    ['A04', 'Insecure Design'], ['A05', 'Security Misconfiguration'], ['A06', 'Vulnerable and Outdated Components'],
    ['A07', 'Identification and Authentication Failures'], ['A08', 'Software and Data Integrity Failures'],
    ['A09', 'Security Logging and Monitoring Failures'], ['A10', 'Server-Side Request Forgery']
  ];
  /* feature, category index, step at which it is mapped */
  var MAP_F = [
    ['Search box builds a SQL query', 2, 2], ['Order page /orders/{id}', 0, 3], ['Login form, unlimited tries', 6, 4],
    ['Passwords kept with a fast hash', 1, 4], ['Admin panel, default password', 4, 5], ['Image library, 3 years old', 5, 5],
    ['Plugin auto-update, unsigned', 7, 6], ['Login logs nobody reads', 8, 6], ['Coupon with no per-user limit', 3, 7],
    ['Avatar fetched from any URL', 9, 7]
  ];
  var MAP_HIT = [];
  MAP_F.forEach(function (f) { if (MAP_HIT.indexOf(f[1]) < 0) MAP_HIT.push(f[1]); });
  if (TOP10.length !== 10 || MAP_F.length !== 10 || MAP_HIT.length !== 10) throw new Error('top10-map: data');
  var mapRows = MAP_F.map(function (f, i) { return 'owt-mp-f' + i; });
  var mapTiles = TOP10.map(function (t, i) { return 'owt-mp-t' + i; });
  var MAP_TN = ['red', 'purple', 'amber', 'blue', 'gray', 'blue', 'green', 'purple', 'amber', 'red'];

  var mp = {
    level: 'core', id: 'top10-map', title: 'The OWASP Top 10 as a Map', pillar: 'Basics', file: 'top10_map.py',
    tag: 'The OWASP Top 10 is a ranked list of <b>risk categories</b>, not a list of single bugs. Map an app’s features onto it and you know where to look first.',
    code: [
      '# Sakura Ticket · map features to the OWASP Top 10 (2021)',
      'TOP10 = ["A01 Access Control", "A02 Crypto", "A03 Injection",',
      '         "A04 Insecure Design", "A05 Misconfig", "A06 Old Components",',
      '         "A07 Auth", "A08 Integrity", "A09 Logging", "A10 SSRF"]',
      'FEATURES = {',
      '    "search box -> SQL": "A03",',
      '    "/orders/{id}": "A01",',
      '    "login form": "A07",',
      '    "stored passwords": "A02",',
      '    "admin default password": "A05",',
      '    "image library (old)": "A06",',
      '    "plugin auto-update": "A08",',
      '    "login logs unread": "A09",',
      '    "coupon rules": "A04",',
      '    "avatar from URL": "A10",',
      '}',
      'hit = set(FEATURES.values())',
      'print(len(hit), "of", len(TOP10))   # 10 of 10'
    ].join('\n'),
    html:
      I('owt-mp-fl', 20, 2, '<b>Sakura Ticket</b> · features', { cls: 'label hidden' }) +
      MAP_F.map(function (f, i) {
        return row('owt-mp-f' + i, 20, 24 + i * 34, 400, '<span class="owt-l">' + f[0] + '</span><span class="owt-tag" id="owt-mp-f' + i + 'g">–</span>', 'gray', 28);
      }).join('') +
      TOP10.map(function (t, i) {
        return I('owt-mp-t' + i, 440 + (i % 2) * 175, 24 + Math.floor(i / 2) * 68, '<b>' + t[0] + '</b>' + t[1], { w: 165, h: 58, cls: 'owt-tile hidden' });
      }).join('') +
      I('owt-mp-tl', 440, 2, 'OWASP Top 10 · <b>2021</b>', { cls: 'label hidden' }) +
      I('owt-mp-n', 440, 366, '<span class="chip green">10 of 10 categories touched</span>', { cls: 'hidden' }) +
      moral('owt-mp-moral', 'Use the Top 10 as a map for reviews and tests, not as the whole checklist'),
    steps: []
  };
  mp.steps = OWT.steps(mp, {
    spec: [[0, 9, ['owt-mp-tl'].concat(mapTiles)], [1, 9, ['owt-mp-fl'].concat(mapRows)], [8, 9, 'owt-mp-n owt-mp-moral']],
    lines: function (match) {
      return [match('TOP10 = ['), match('FEATURES = {'), match('search box'), match('/orders/'), match('login form', 'stored passwords'),
        match('admin default', 'image library'), match('plugin auto', 'login logs'), match('coupon rules', 'avatar from'), match('hit =', 'print(len')];
    },
    says: [
      'The <b>OWASP Top 10</b> is published by OWASP, an open, non-profit security community. It ranks the ten most critical <b>risk categories</b> for web apps. This is the 2021 edition.',
      'Each category is broad. Take <b>Sakura Ticket</b>, a small fictional ticket shop, and list ten of its features.',
      'The search box glues user text into SQL. Untrusted input that reaches an interpreter is <b>A03 Injection</b>.',
      'Changing /orders/1043 to /orders/1044 shows a stranger’s order. That is <b>A01 Broken Access Control</b>, the top category in 2021.',
      'Unlimited login guesses fall under <b>A07</b>. Passwords stored with a fast hash are <b>A02 Cryptographic Failures</b>.',
      'A default admin password is <b>A05 Misconfiguration</b>. A library with known holes is <b>A06 Outdated Components</b>.',
      'Updates installed without checking a signature: <b>A08 Integrity</b>. Logs that nobody watches: <b>A09 Logging and Monitoring</b>.',
      'A coupon with no limit is a design gap, <b>A04 Insecure Design</b>. Fetching any URL a user gives is <b>A10 SSRF</b>.',
      'One small app touches <b>10 of 10</b> categories. Newer editions reorder the list, so check owasp.org for the current one.'
    ],
    state: function (a, k) {
      MAP_F.forEach(function (f, i) {
        var on = k >= f[2];
        tone(a, 'owt-mp-f' + i, on ? MAP_TN[f[1]] : 'gray');
        a.text('owt-mp-f' + i + 'g', on ? TOP10[f[1]][0] : '–');
        if (on && k === f[2]) a.flash('owt-mp-f' + i);
      });
      TOP10.forEach(function (t, i) {
        var f = MAP_F.filter(function (x) { return x[1] === i; })[0];
        var on = k >= f[2];
        tone(a, 'owt-mp-t' + i, on ? MAP_TN[i] : 'gray');
        if (on && k === f[2]) a.flash('owt-mp-t' + i);
      });
    }
  });
  S.push(mp);

  /* ======================= 2. SQL injection ======================= */
  var SQ_USERS = [['aiko', 'aiko@example.test'], ['ben', 'ben@example.test'], ['chen', 'chen@example.test']];
  var sqBad = function (name) {        /* what the concatenated query does: name = '<x>' OR '1'='1' */
    var attack = name.indexOf("' OR '1'='1") >= 0;
    return SQ_USERS.filter(function (u) { return attack || u[0] === name; }).length;
  };
  var sqGood = function (name) { return SQ_USERS.filter(function (u) { return u[0] === name; }).length; };
  var SQ_ATK = "x' OR '1'='1";
  if (sqBad('aiko') !== 1 || sqBad(SQ_ATK) !== 3 || sqGood(SQ_ATK) !== 0 || sqGood('aiko') !== 1) throw new Error('sql-injection: data');
  var sqRows = SQ_USERS.map(function (u, i) { return 'owt-sq-r' + i; });
  var SQ_NORMAL = "SELECT email FROM users WHERE name = '<span class=\"owt-in\">aiko</span>'";
  var SQ_EVIL = "SELECT email FROM users WHERE name = '<span class=\"owt-in red\">x' OR '1'='1</span>'";
  var SQ_PARAM = 'SELECT email FROM users WHERE name = <span class="owt-in green">?</span>';

  var sq = {
    level: 'core', id: 'sql-injection', title: 'SQL Injection', pillar: 'A03 Injection', file: 'search.py',
    tag: 'When user text is pasted into a query, the user can <b>rewrite the query</b>. Placeholders send the value separately, so it stays <b>data</b>.',
    code: [
      'import sqlite3',
      'db = sqlite3.connect(":memory:")',
      'db.execute("CREATE TABLE users (name TEXT, email TEXT)")',
      'db.executemany("INSERT INTO users VALUES (?, ?)", [',
      '    ("aiko", "aiko@example.test"), ("ben", "ben@example.test"),',
      '    ("chen", "chen@example.test")])',
      '',
      'def find_bad(name):           # BAD: string concatenation',
      '    sql = "SELECT email FROM users WHERE name = \'" + name + "\'"',
      '    return db.execute(sql).fetchall()',
      '',
      'print(len(find_bad("aiko")))           # 1',
      'print(len(find_bad("x\' OR \'1\'=\'1")))   # 3: every row leaks',
      '# UNION SELECT can read other tables the same way',
      '',
      'def find_good(name):          # GOOD: placeholder',
      '    sql = "SELECT email FROM users WHERE name = ?"',
      '    return db.execute(sql, (name,)).fetchall()',
      '',
      'print(len(find_good("x\' OR \'1\'=\'1")))  # 0: just an odd name'
    ].join('\n'),
    html:
      box('owt-sq-form', 20, 20, 230, 'search form · name', '<span class="owt-q" id="owt-sq-inp">aiko</span>', 'blue') +
      box('owt-sq-srv', 270, 20, 270, 'server builds the SQL', '<span class="owt-q" id="owt-sq-sql">–</span>', 'gray') +
      I('owt-sq-dbl', 560, 6, 'table <b>users</b>', { cls: 'label hidden' }) +
      SQ_USERS.map(function (u, i) {
        return row('owt-sq-r' + i, 560, 28 + i * 36, 220, '<span class="owt-l owt-mono">' + u[0] + '</span><span class="owt-v">' + u[1] + '</span>', 'gray', 30);
      }).join('') +
      box('owt-sq-res', 560, 150, 220, 'rows returned', '<span class="owt-big" id="owt-sq-n">–</span>', 'gray') +
      note('owt-sq-cat', 20, 190, 520, 'The input is pasted <b>between the quotes</b>: <span class="owt-mono">"… name = \'" + name + "\'"</span>. Whatever the user types becomes part of the SQL text.', 'amber') +
      note('owt-sq-why', 20, 190, 520, 'The first quote in the input <b>closes the string</b>. Then <span class="owt-mono">name = \'x\'</span> is false, but <span class="owt-mono">OR \'1\'=\'1\'</span> is true for <b>every row</b>.', 'red') +
      note('owt-sq-union', 20, 268, 520, 'The same trick works with <span class="owt-mono">UNION SELECT</span> to read <b>other tables</b>, such as password hashes, or with other statements to change data.', 'red') +
      box('owt-sq-fix', 20, 190, 520, 'placeholder: query and value travel apart',
        '<span class="owt-q">' + SQ_PARAM + '</span><span class="owt-q">value: <span class="owt-in" id="owt-sq-val">' + SQ_ATK + '</span></span>', 'green') +
      note('owt-sq-id', 20, 318, 520, 'Placeholders bind <b>values</b> only. Table or column names (for example a sort column) need an <b>allowlist</b>.', 'blue') +
      moral('owt-sq-moral', 'Never build SQL from strings: send the values through placeholders'),
    steps: []
  };
  sq.steps = OWT.steps(sq, {
    spec: [[0, 9, ['owt-sq-form', 'owt-sq-srv', 'owt-sq-dbl', 'owt-sq-res'].concat(sqRows)], [1, 2, 'owt-sq-cat'],
      [3, 4, 'owt-sq-why'], [4, 6, 'owt-sq-why'], [5, 6, 'owt-sq-union'], [6, 9, 'owt-sq-fix'], [8, 9, 'owt-sq-id owt-sq-moral']],
    lines: function (match) {
      return [match('def find_bad', 'print(len(find_bad("aiko"'), match('sql = "SELECT email FROM users WHERE name = \''), match('find_bad("x'),
        match('find_bad("x'), match('find_bad("x', 'return db.execute(sql).'), match('UNION'), match('def find_good', 'WHERE name = ?"', '(name,)'),
        match('find_good("x'), match('def find_good')];
    },
    says: [
      'Sakura Ticket has a search by name. Aiko types <b>aiko</b>, the server builds a query, and the database returns <b>1 row</b>.',
      'Look at how the query is built: the input is <b>glued into the SQL text</b> with +. The database cannot tell which part came from the user.',
      'An attacker types <b>x\' OR \'1\'=\'1</b> instead of a name. Same code, very different SQL.',
      'The quote in the input <b>closes the string</b>. The rest becomes SQL: a condition that is true for every row.',
      'So the query returns all <b>3 of 3</b> rows. One search box just leaked the whole users table.',
      'With <b>UNION SELECT</b>, the attacker can pull other tables through the same box. Injection is about the attacker changing the meaning of your query.',
      'The fix: a <b>placeholder</b> (?). The query text is fixed, and the value is sent to the database separately.',
      'Now the same input is just a strange name. No user is called that, so <b>0 rows</b> come back. The value can never become SQL.',
      'Use placeholders everywhere (ORMs do this for you). For names of tables or columns, check against an <b>allowlist</b>.'
    ],
    state: function (a, k) {
      var evil = k >= 2 && k < 6;
      a.text('owt-sq-inp', evil || k >= 6 ? SQ_ATK : 'aiko');
      tone(a, 'owt-sq-form', evil ? 'red' : 'blue');
      a.text('owt-sq-sql', k >= 6 ? SQ_PARAM : k >= 2 ? SQ_EVIL : SQ_NORMAL);
      tone(a, 'owt-sq-srv', k >= 6 ? 'green' : k >= 2 ? 'red' : k === 1 ? 'amber' : 'gray');
      var n = k <= 1 ? 1 : k >= 4 && k < 6 ? 3 : k >= 7 ? 0 : null;
      a.text('owt-sq-n', n === null ? '?' : String(n));
      tone(a, 'owt-sq-res', n === 3 ? 'red' : n === 1 || n === 0 ? 'green' : 'gray');
      SQ_USERS.forEach(function (u, i) {
        tone(a, 'owt-sq-r' + i, k <= 1 && i === 0 ? 'green' : k >= 4 && k < 6 ? 'red' : 'gray');
      });
      tone(a, 'owt-sq-val', k >= 7 ? 'green' : 'amber');
      if (k === 0) { a.send('owt-sq-form', 'owt-sq-srv', 'aiko'); a.later(700, function () { a.send('owt-sq-srv', 'owt-sq-r0', 'SQL'); }); }
      if (k === 2) a.send('owt-sq-form', 'owt-sq-srv', 'x\' OR…', 'bad');
      if (k === 4) a.flash(sqRows, 'shake');
      if (k === 6) { a.send('owt-sq-srv', 'owt-sq-dbl', 'query'); a.later(450, function () { a.send('owt-sq-fix', 'owt-sq-dbl', 'value', 'ok'); }); }
    }
  });
  S.push(sq);

  /* ======================= 3. Broken access control (IDOR) ======================= */
  var AC_INV = [[1043, 'mika', 12800], [1044, 'ren', 56000]];
  var acGet = function (user, id, check) {
    var inv = AC_INV.filter(function (r) { return r[0] === id; })[0];
    if (check && inv[1] !== user) return 403;
    return inv;
  };
  if (acGet('mika', 1044, false)[2] !== 56000 || acGet('mika', 1044, true) !== 403 || acGet('mika', 1043, true)[2] !== 12800) throw new Error('broken-access: data');
  var AC_EP = ['GET /invoices/{id}', 'PUT /invoices/{id}', 'DELETE /invoices/{id}', 'GET /invoices/{id}.pdf'];

  var ac = {
    level: 'core', id: 'broken-access', title: 'Broken Access Control', pillar: 'A01 Access Control', file: 'invoices.py',
    tag: 'Logging in proves <b>who</b> you are. Every request must still check <b>what</b> you may touch, on the server, by default.',
    code: [
      'INVOICES = {1043: ("mika", 12800), 1044: ("ren", 56000)}',
      '',
      'def get_invoice_bad(user, inv_id):   # BAD: trusts the URL',
      '    return INVOICES[inv_id]',
      '',
      'get_invoice_bad("mika", 1043)   # her own: fine',
      'get_invoice_bad("mika", 1044)   # ren\'s invoice leaks',
      '',
      'def get_invoice(user, inv_id):       # GOOD: check the owner',
      '    owner, amount = INVOICES[inv_id]',
      '    if owner != user:',
      '        raise PermissionError("403")  # deny by default',
      '    return owner, amount',
      '',
      '# test: user A asks for user B\'s invoice -> 403'
    ].join('\n'),
    html:
      box('owt-ac-br', 20, 20, 310, 'browser · logged in as mika',
        '<div class="owt-url" id="owt-ac-url">/invoices/1043</div><div class="owt-q" id="owt-ac-view">–</div>', 'blue') +
      box('owt-ac-srv', 350, 20, 200, 'server check', '<span class="owt-q" id="owt-ac-chk">–</span>', 'gray') +
      I('owt-ac-dbl', 570, 6, 'invoices', { cls: 'label hidden' }) +
      AC_INV.map(function (r, i) {
        return row('owt-ac-r' + i, 570, 28 + i * 36, 210, '<span class="owt-l owt-mono">' + r[0] + ' · ' + r[1] + '</span><span class="owt-v">' + OWT.yen(r[2]) + '</span>', 'gray', 30);
      }).join('') +
      box('owt-ac-two', 20, 200, 530, 'two different questions',
        '<span class="owt-line"><b>Authentication</b>: who are you? → mika, password OK</span><span class="owt-line"><b>Authorization</b>: may mika see invoice 1044? → <b>never asked</b></span>', 'amber') +
      note('owt-ac-curl', 20, 300, 530, 'Hiding the link is not a control. Anyone can send the request directly: <span class="owt-mono">curl -b "session=…" https://ticket.example/invoices/1044</span>', 'red') +
      I('owt-ac-eps', 20, 200, '<span class="owt-k">every route that takes an id needs the same check</span><div class="owt-chips">' +
        AC_EP.map(function (e, i) { return '<span class="chip green" id="owt-ac-e' + i + '">' + e + '</span>'; }).join('') + '</div>', { w: 530, cls: 'owt-box green hidden' }) +
      note('owt-ac-rand', 20, 300, 530, 'Random ids (for example UUIDs) are <b>harder to guess</b>, but they are not a control. Ids leak in links, logs and e-mails. Keep the check.', 'blue') +
      note('owt-ac-test', 570, 200, 210, '<b>Test</b>: log in as user A, request user B’s data, expect <b>403</b>.', 'green') +
      moral('owt-ac-moral', 'Check ownership on the server, for every request, deny by default'),
    steps: []
  };
  ac.steps = OWT.steps(ac, {
    spec: [[0, 9, 'owt-ac-br owt-ac-srv owt-ac-dbl owt-ac-r0 owt-ac-r1'], [3, 5, 'owt-ac-two'], [4, 5, 'owt-ac-curl'],
      [6, 9, 'owt-ac-eps'], [7, 9, 'owt-ac-rand'], [8, 9, 'owt-ac-test owt-ac-moral']],
    lines: function (match) {
      return [match('get_invoice_bad("mika", 1043)'), match('get_invoice_bad("mika", 1044)'), match('def get_invoice_bad', 'return INVOICES[inv_id]'),
        match('def get_invoice_bad'), match('get_invoice_bad("mika", 1044)'), match('def get_invoice(', 'if owner != user', 'raise Permission'),
        match('deny by default'), match('INVOICES = {'), match('# test:')];
    },
    says: [
      'Mika logs in to Sakura Ticket and opens her invoice: <b>/invoices/1043</b>, ¥12,800. Everything looks fine.',
      'The invoice number sits right in the URL. Mika is curious and changes it to <b>1044</b>.',
      'The server just looks up the id and returns it: Ren’s invoice, <b>¥56,000</b>, with his name. This is an <b>IDOR</b>, an insecure direct object reference.',
      'The bug: the server checked <b>authentication</b> (who you are) but never <b>authorization</b> (what you may access).',
      'Hiding the button in the page does not help. Anyone with a session can send the request directly with curl or a script.',
      'The fix: the server loads the invoice and compares the <b>owner</b> with the logged-in user. Not the owner? <b>403</b>.',
      'Every route that takes an id needs this check: read, update, delete, export. Put it in <b>one shared place</b> so no route forgets it.',
      'Random ids make guessing harder, but they leak in links and logs. They <b>add</b> to the check; they never replace it.',
      'Broken access control was the top category in 2021. The test is simple: user A asks for user B’s data and must get <b>403</b>.'
    ],
    state: function (a, k) {
      a.text('owt-ac-url', k === 0 ? '/invoices/1043' : k === 7 ? '/invoices/7f3c9a2e-…' : '/invoices/1044');
      tone(a, 'owt-ac-url', k === 0 ? 'green' : k >= 5 ? 'green' : 'amber');
      var view = k === 0 ? 'Invoice 1043 · mika · ¥12,800' : k === 1 ? '…' : k < 5 ? 'Invoice 1044 · ren · ¥56,000' : '403 Forbidden';
      a.text('owt-ac-view', view);
      tone(a, 'owt-ac-br', k >= 2 && k < 5 ? 'red' : k >= 5 ? 'green' : 'blue');
      a.text('owt-ac-chk', k >= 5 ? 'owner == user?<br>mika ≠ ren → 403' : k >= 2 ? 'look up id only' : k === 0 ? 'look up id only' : '–');
      tone(a, 'owt-ac-srv', k >= 5 ? 'green' : k >= 2 ? 'red' : 'gray');
      tone(a, 'owt-ac-r0', k === 0 ? 'green' : 'gray');
      tone(a, 'owt-ac-r1', k >= 2 && k < 5 ? 'red' : 'gray');
      if (k === 1) a.flash('owt-ac-url', 'changed');
      if (k === 2) { a.send('owt-ac-br', 'owt-ac-srv', '1044'); a.later(600, function () { a.send('owt-ac-r1', 'owt-ac-br', '¥56,000', 'bad'); }); }
      if (k === 5) a.send('owt-ac-srv', 'owt-ac-br', '403', 'ok');
    }
  });
  S.push(ac);

  /* ======================= 4. Cross-site scripting ======================= */
  var XS_PAY = '&lt;script&gt;steal(document.cookie)&lt;/script&gt;';
  var XS_ESC = '&amp;lt;script&amp;gt;steal(document.cookie)&amp;lt;/script&amp;gt;';
  /* html.escape turns the 5 characters & < > " ' into entities; the payload holds 2 '<' and 2 '>' */
  var XS_RAW = '<script>steal(document.cookie)</script>';
  var XS_N = (XS_RAW.match(/[<>]/g) || []).length;
  if (XS_N !== 4) throw new Error('xss: data');

  var xs = {
    level: 'core', id: 'xss', title: 'Cross-Site Scripting (XSS)', pillar: 'A03 Injection', file: 'comments.py',
    tag: 'If user text lands in a page as HTML, the browser runs it as <b>code</b> in your site’s name. Escape on output, and add layers that limit the damage.',
    code: [
      'import html',
      'comment = "<script>steal(document.cookie)</script>"',
      '',
      '# BAD: user text pasted into the page as HTML',
      'page_bad = "<p>" + comment + "</p>"',
      '',
      '# GOOD: escape on output, for the HTML-text context',
      'page_good = "<p>" + html.escape(comment) + "</p>"',
      'print(page_good)',
      '# <p>&lt;script&gt;steal(document.cookie)&lt;/script&gt;</p>',
      '',
      '# Layers that limit the damage:',
      '# Set-Cookie: session=...; HttpOnly; Secure; SameSite=Lax',
      '# Content-Security-Policy: script-src \'self\''
    ].join('\n'),
    html:
      box('owt-xs-atk', 20, 20, 230, 'attacker posts a comment', '<span class="owt-q" id="owt-xs-in">Great event!</span>', 'blue') +
      box('owt-xs-srv', 280, 20, 240, 'server builds the page', '<span class="owt-q" id="owt-xs-pg">–</span>', 'gray') +
      box('owt-xs-vic', 550, 20, 230, 'visitor’s browser', '<span class="owt-q" id="owt-xs-out">–</span>', 'gray') +
      box('owt-xs-evil', 550, 150, 230, 'attacker.example · log', '<span class="owt-mono">session=8f2c…</span>', 'red') +
      note('owt-xs-run', 20, 150, 500, 'The browser cannot tell the shop’s scripts from the attacker’s. The script runs <b>as the shop</b>: it can read the page, act as the user and read cookies that lack HttpOnly.', 'red') +
      I('owt-xs-ctx', 20, 150, '<span class="owt-k">escape for the place the text goes</span><div class="owt-chips">' +
        '<span class="chip blue">HTML text</span><span class="chip blue">HTML attribute</span><span class="chip blue">JavaScript</span><span class="chip blue">URL</span></div>' +
        '<div class="owt-small" style="margin-top:6px">Template engines with <b>auto-escaping</b> do this by default. Avoid “raw” or “safe” filters on user text.</div>', { w: 500, cls: 'owt-box blue hidden' }) +
      I('owt-xs-lay', 20, 262, '<span class="owt-k">layers</span><div class="owt-chips"><span class="chip green">HttpOnly cookie: scripts cannot read it</span>' +
        '<span class="chip green">CSP: blocks inline scripts</span></div>', { w: 500, cls: 'owt-box green hidden' }) +
      moral('owt-xs-moral', 'Escape on output for the right context, then add HttpOnly and CSP'),
    steps: []
  };
  xs.steps = OWT.steps(xs, {
    spec: [[0, 9, 'owt-xs-atk owt-xs-srv owt-xs-vic'], [3, 5, 'owt-xs-run'], [4, 5, 'owt-xs-evil'], [6, 9, 'owt-xs-ctx'], [7, 9, 'owt-xs-lay'], [8, 9, 'owt-xs-moral']],
    lines: function (match) {
      return [match('page_bad ='), match('comment = '), match('page_bad ='), match('page_bad ='), match('page_bad ='),
        match('page_good =', 'print(page_good)', '# <p>&lt;'), match('escape on output'), match('Set-Cookie', 'Content-Security'), match('page_good =')];
    },
    says: [
      'Sakura Ticket lets fans comment on events. A comment is stored, then shown to every visitor. A normal one, <b>Great event!</b>, shows up as text.',
      'An attacker posts a comment that is really HTML: a <b>&lt;script&gt;</b> tag that sends the visitor’s cookie to the attacker.',
      'The server stores it and pastes it into the page between &lt;p&gt; tags. To the browser, the comment is now <b>part of the page’s code</b>.',
      'Every visitor who opens the page runs the script, <b>as the shop’s site</b>. This is <b>stored XSS</b>: one comment, many victims.',
      'The script sends the session cookie to attacker.example. With it, the attacker can be logged in <b>as the visitor</b>.',
      'The fix: <b>escape on output</b>. html.escape turns &lt; and &gt; into entities, so the browser shows the text instead of running it.',
      'The right escaping depends on <b>where</b> the text goes: HTML text, an attribute, JavaScript or a URL. Template engines auto-escape; do not switch it off for user text.',
      'Add layers: an <b>HttpOnly</b> cookie cannot be read by scripts, and a <b>Content-Security-Policy</b> can block inline scripts.',
      'XSS is an injection into the <b>browser</b>, just as SQL injection is into the database. The cure is the same: keep data as data.'
    ],
    state: function (a, k) {
      var atk = k >= 1;
      a.text('owt-xs-in', atk ? XS_PAY : 'Great event!');
      tone(a, 'owt-xs-atk', atk && k < 5 ? 'red' : 'blue');
      a.text('owt-xs-pg', k >= 5 ? '&lt;p&gt;' + XS_ESC + '&lt;/p&gt;' : k >= 2 ? '&lt;p&gt;<span class="owt-in red">' + XS_PAY + '</span>&lt;/p&gt;' : k === 0 ? '&lt;p&gt;Great event!&lt;/p&gt;' : '–');
      tone(a, 'owt-xs-srv', k >= 5 ? 'green' : k >= 2 ? 'red' : 'gray');
      a.text('owt-xs-out', k >= 5 ? XS_PAY + '<br><small>shown as text</small>' : k >= 3 ? '<b>script runs</b><br>steal(document.cookie)' : k === 0 ? 'Great event!' : '–');
      tone(a, 'owt-xs-vic', k >= 5 ? 'green' : k >= 3 ? 'red' : k === 0 ? 'green' : 'gray');
      if (k === 1) a.send('owt-xs-atk', 'owt-xs-srv', '&lt;script&gt;', 'bad');
      if (k === 3) a.send('owt-xs-srv', 'owt-xs-vic', 'page');
      if (k === 4) a.send('owt-xs-vic', 'owt-xs-evil', 'cookie', 'bad');
      if (k === 5) a.send('owt-xs-srv', 'owt-xs-vic', 'escaped', 'ok');
    }
  });
  S.push(xs);

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'top10-map': {
      facts: [['OWASP', 'Open Worldwide Application Security Project: a non-profit community that publishes free security guides and tools'],
        ['Top 10', 'An awareness document: ten risk categories, ranked from contributed test data and a community survey'],
        ['CWE', 'Common Weakness Enumeration: the detailed weakness ids that each Top 10 category groups together'],
        ['ASVS', 'OWASP Application Security Verification Standard: a detailed list of testable requirements, for when you need more than the Top 10']],
      pitfalls: ['Treating the Top 10 as a complete standard. It is a starting point; use ASVS or your own requirements for a full review.',
        'Quoting an old edition as current. The list is revised every few years; check owasp.org.',
        'Ranking your own app by the global order. Your biggest risk depends on your features and data.'],
      uses: ['A shared vocabulary in pentest reports and security reviews ("this is an A01 finding").',
        'A checklist of topics for developer training and code-review guides.',
        'Mapping scanner results and bug-bounty reports to categories, to see where a team keeps slipping.'],
      interview: [{ q: 'What is the OWASP Top 10, and what is it not?', a: 'A ranked awareness list of the most critical web app risk categories, built from data and a survey. It is not a full security standard or a testing checklist; for that, use ASVS or project requirements.' },
        { q: 'Which category was first in 2021?', a: 'A01 Broken Access Control: users acting outside their permissions, for example reading another user’s data by changing an id.' }]
    },
    'sql-injection': {
      facts: [['Injection', 'Untrusted input changes the meaning of a command sent to an interpreter (SQL, shell, LDAP, template)'],
        ['Parameterized query', 'The query text has placeholders; values are sent separately and never parsed as SQL'],
        ['UNION-based', 'Appending UNION SELECT to read columns from other tables through the same result'],
        ['Blind injection', 'No data comes back, so the attacker infers it from true/false answers or response time']],
      pitfalls: ['Escaping quotes by hand instead of using placeholders. Encodings and edge cases break home-made escaping.',
        'Using placeholders for values but building ORDER BY or table names from user input. Use an allowlist for identifiers.',
        'Thinking an ORM makes you safe everywhere. Raw-SQL helpers inside ORMs can still be concatenated.',
        'Relying on a WAF alone. It helps, but attackers find encodings it misses; fix the code.'],
      uses: ['Code review rule: search for SQL built with +, f-strings or format() and replace it with placeholders.',
        'Least-privilege database users, so an injected query cannot drop tables or read everything.',
        'The same idea for shell commands: pass an argument list (subprocess.run([...])) instead of a shell string.'],
      interview: [{ q: 'Why do parameterized queries stop SQL injection?', a: 'The database parses the query text first, with placeholders, and binds the values afterwards. A value can never change the parsed structure, so it is always treated as data.' },
        { q: 'A sort column comes from the URL. How do you make it safe?', a: 'Placeholders cannot bind identifiers. Map the input to an allowlist of known column names and reject anything else.' }]
    },
    'broken-access': {
      facts: [['Authentication', 'Proving who the user is (password, passkey, MFA)'],
        ['Authorization', 'Deciding what that user may do with this resource'],
        ['IDOR', 'Insecure Direct Object Reference: access by id with no ownership check'],
        ['Deny by default', 'Access is refused unless a rule explicitly allows it']],
      pitfalls: ['Checking permissions only in the user interface. The server must check every request.',
        'Checking on read but forgetting update, delete or export routes.',
        'Trusting a role or user id sent by the client (a hidden field, a cookie value, a JWT claim that is not verified).',
        'Relying on unguessable ids as the only protection.'],
      uses: ['A central authorization function or middleware that every route calls.',
        'Automated tests with two users that try to reach each other’s records.',
        'Multi-tenant SaaS: every query filtered by tenant id, ideally enforced in one data-access layer.'],
      interview: [{ q: 'What is the difference between authentication and authorization?', a: 'Authentication proves who you are; authorization decides what you may access. An IDOR happens when the app does the first but skips the second.' },
        { q: 'Are UUIDs a fix for IDOR?', a: 'No. They make guessing harder, but ids leak in URLs, logs and shared links. The server must still check ownership on every request.' }]
    },
    'xss': {
      facts: [['Stored XSS', 'The payload is saved (comment, profile) and runs for every visitor who views it'],
        ['Reflected XSS', 'The payload comes in the request (for example a search parameter) and is echoed back at once'],
        ['DOM-based XSS', 'Front-end code writes untrusted data into the page, for example with innerHTML'],
        ['CSP', 'Content-Security-Policy header: tells the browser which script sources may run']],
      pitfalls: ['Escaping on input instead of on output. The right escaping depends on where the text is shown.',
        'Using innerHTML or a framework’s raw-HTML feature with user text. Use textContent or the framework’s normal binding.',
        'Thinking HttpOnly fixes XSS. It protects the cookie, but the script can still act as the user in the page.',
        'Allowing user HTML without a proven sanitizer library.'],
      uses: ['Template engines with auto-escaping on by default (and code review for every place it is switched off).',
        'A strict CSP rolled out first in report-only mode, then enforced.',
        'Rich-text editors that pass content through an allowlist sanitizer before saving and before showing.'],
      interview: [{ q: 'Why escape on output rather than on input?', a: 'The same text may be shown in HTML, an attribute, JavaScript or a URL, and each needs different escaping. Escaping at the point of output uses the right rule for that context.' },
        { q: 'What does a Content-Security-Policy add if you already escape?', a: 'Defence in depth: if one place forgets to escape, a strict CSP can still stop inline or unknown scripts from running.' }]
    }
  });
})();
