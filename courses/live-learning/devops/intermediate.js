/* DevOps track — Intermediate lessons: Helm values, secrets management, trace context & correlated logs,
 * feature flags. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found with ln()).
 * Every number on stage is computed from the fixed data next to each lesson (a check throws if it drifts),
 * and every step sets its end state directly (a.later runs at once while fast-forwarding), so a deep link
 * lands on the same picture as playback. Element ids and CSS classes are prefixed ddo-m- (intermediate.css);
 * the track's own dv-* classes (track.css) are reused for the shared look. */
(function () {
  'use strict';
  var PX = 'ddo-m-';
  var LI = LL.item, svg = LL.svg;
  var I = function (id, x, y, html, o) { return LI(PX + id, x, y, html, o); };
  var wire = function (id, d, o) { return LL.wire(PX + id, d, o); };
  var d = function (id) { return ' id="' + PX + id + '"'; };
  var pid = function (ids) {
    return (Array.isArray(ids) ? ids : String(ids).trim().split(/\s+/)).map(function (x) { return PX + x; });
  };
  /* wrap the player API so steps can use short ids */
  var wrap = function (r) {
    var a = { instant: r.instant };
    ['show', 'hide', 'add', 'rm', 'css', 'move', 'text', 'set', 'draw', 'flash'].forEach(function (m) {
      a[m] = function (ids) { var args = [].slice.call(arguments); args[0] = pid(ids); return r[m].apply(r, args); };
    });
    a.send = function (f, t, label, cls) { r.send(PX + f, PX + t, label, cls); };
    a.later = function (ms, fn) { r.later(ms, fn); };
    return a;
  };
  var steps = function (list) {
    return list.map(function (s) {
      var f = s.run;
      if (f) s.run = function (r) { f(wrap(r)); };
      return s;
    });
  };

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b' + d(id + '-t') + '>' + title + '</b><small' + d(id + '-s') + '>' + sub + '</small>',
      { w: w, h: h, cls: 'dv-box ' + (cls || 'gray') });
  };
  var status = function (a, id, t, text) { tone(a, id, t); a.set(id + '-s', text); };
  var ln = function (code, s, from) {
    for (var k = from || 0; k < code.length; k++) if (code[k].indexOf(s) !== -1) return k;
    throw new Error('ln: "' + s + '" not found');
  };
  var lns = function (code, list) { return list.map(function (s) { return ln(code, s); }); };
  var span = function (code, a, b) { var s = ln(code, a), e = ln(code, b, s); return range(e - s + 1).map(function (k) { return s + k; }); };

  var S = [];

  /* ======================= 1. Helm: one chart, many environments ======================= */
  var HC = [
    '# web/templates/deployment.yaml',
    'spec:',
    '  replicas: {{ .Values.replicas }}',
    '  template:',
    '    spec:',
    '      containers:',
    '        - name: web',
    '          image: "web:{{ .Values.tag }}"',
    '          resources:',
    '            limits:',
    '              memory: {{ .Values.memory }}',
    '---',
    '# web/values.yaml  (chart defaults)',
    'replicas: 2',
    'tag: "1.4.0"',
    'memory: 256Mi',
    '---',
    '# values-prod.yaml  (production overrides)',
    'replicas: 6',
    'memory: 512Mi',
    '---',
    '# $ helm upgrade --install web ./web \\',
    '#     -f values-prod.yaml --set tag=1.4.1',
    '# $ helm history web',
    '# $ helm rollback web 3'
  ];
  var HV_KEYS = ['replicas', 'tag', 'memory'];
  /* value layers in merge order: chart defaults, -f values-prod.yaml, --set */
  var HV_SRC = [{ replicas: 2, tag: '1.4.0', memory: '256Mi' }, { replicas: 6, memory: '512Mi' }, { tag: '1.4.1' }];
  var hvMerge = function (layers) {
    var out = {};
    layers.forEach(function (L) { Object.keys(L).forEach(function (k) { out[k] = L[k]; }); });
    return out;
  };
  var HV_DEV = hvMerge(HV_SRC.slice(0, 1)), HV_PROD = hvMerge(HV_SRC);
  /* which layer wins each key (the last one that sets it) */
  var HV_WIN = HV_KEYS.map(function (k) { var w = -1; HV_SRC.forEach(function (L, j) { if (k in L) w = j; }); return w; });
  /* release history before this upgrade; the upgrade becomes the next revision; rollback adds one more */
  var HV_REV = [['1.3.0', 'install'], ['1.3.2', 'upgrade'], ['1.4.0', 'upgrade']];
  var HV_NEW = HV_REV.length + 1, HV_RB = 3, HV_RBN = HV_NEW + 1, HV_RBTAG = HV_REV[HV_RB - 1][0];
  if (HV_PROD.replicas !== 6 || HV_PROD.tag !== '1.4.1' || HV_PROD.memory !== '512Mi' || HV_WIN.join() !== '1,2,1' ||
    HV_DEV.replicas !== 2 || HV_NEW !== 4 || HV_RBN !== 5 || HV_RBTAG !== '1.4.0') throw new Error('helm-config: data');
  var HV_TONE = ['gray', 'blue', 'purple'];
  var hvCell = function (k, j) { var v = HV_SRC[j][HV_KEYS[k]]; return v === undefined ? '—' : String(v); };
  var hvCells = function (j) { return range(3).map(function (k) { return 'hg' + k + '-' + j; }); };
  var hvRender = function (a, vals, head, t) {
    a.set('hr-h', head); tone(a, 'hr', t);
    a.set('hr0', String(vals.replicas)); a.set('hr1', vals.tag); a.set('hr2', vals.memory);
  };
  var hvRevChip = function (n, tag, note, t, hidden) {
    return '<span class="chip ' + t + ' ddo-m-rev' + (hidden ? ' hidden' : '') + '"' + d('hv' + n) + '><b>rev ' + n + '</b> ' + tag +
      ' <i' + d('hv' + n + '-n') + '>' + note + '</i></span>';
  };

  S.push({
    level: 'mid', id: 'helm-config', title: 'Helm & Config per Environment', pillar: 'Packaging', file: 'web/ (Helm chart)', lang: 'yaml',
    tag: 'One <b>chart</b> serves every environment: <b>values</b> fill its placeholders, later layers win, and every release is a <b>revision</b> you can roll back to.',
    code: HC.join('\n'),
    html: svg(wire('hw', 'M 322 76 L 476 76', { cls: 'blue' })) +
      I('ht', 20, 16, '<div class="hd">templates/deployment.yaml</div>' +
        '<div class="ddo-m-tl">replicas: <b class="ddo-m-ph"' + d('hp0') + '>{{ .Values.replicas }}</b></div>' +
        '<div class="ddo-m-tl">image: web:<b class="ddo-m-ph"' + d('hp1') + '>{{ .Values.tag }}</b></div>' +
        '<div class="ddo-m-tl">memory: <b class="ddo-m-ph"' + d('hp2') + '>{{ .Values.memory }}</b></div>', { w: 300, cls: 'card purple hidden' }) +
      I('hcmd', 336, 46, 'helm template', { w: 126, cls: 'chip blue ddo-m-c hidden' }) +
      I('hr', 480, 16, '<div class="hd"' + d('hr-h') + '>rendered</div>' +
        '<div class="ddo-m-tl">replicas: <b' + d('hr0') + '>·</b></div>' +
        '<div class="ddo-m-tl">image: web:<b' + d('hr1') + '>·</b></div>' +
        '<div class="ddo-m-tl">memory: <b' + d('hr2') + '>·</b></div>', { w: 300, cls: 'card gray hidden' }) +
      I('hg', 20, 158, '<div class="ddo-m-grid">' +
        '<span class="ddo-m-gh">key</span><span class="ddo-m-gh">values.yaml</span><span class="ddo-m-gh">values-prod.yaml</span>' +
        '<span class="ddo-m-gh">--set</span><span class="ddo-m-gh">result</span>' +
        range(3).map(function (k) {
          return '<span class="ddo-m-gk">' + HV_KEYS[k] + '</span>' +
            range(3).map(function (j) {
              return '<span class="ddo-m-gc ddo-m-blank ' + HV_TONE[j] + '"' + d('hg' + k + '-' + j) + '>' + hvCell(k, j) + '</span>';
            }).join('') +
            '<span class="ddo-m-gc ddo-m-blank ' + HV_TONE[HV_WIN[k]] + '"' + d('hg' + k + '-3') + '>' + String(HV_PROD[HV_KEYS[k]]) + '</span>';
        }).join('') + '</div>', { w: 520, cls: 'card gray hidden' }) +
      I('hm', 560, 158, '<div class="hd">merge order · later wins</div>' +
        '<div class="ddo-m-ml gray">1 · values.yaml</div>' +
        '<div class="ddo-m-ml blue">2 · -f values-prod.yaml</div>' +
        '<div class="ddo-m-ml purple">3 · --set tag=1.4.1</div>', { w: 220, cls: 'card blue hidden' }) +
      I('hh', 20, 312, '<div class="hd">$ helm history web</div><div class="ddo-m-revs">' +
        HV_REV.map(function (r, k) { return hvRevChip(k + 1, r[0], '', 'gray'); }).join('') +
        hvRevChip(HV_NEW, HV_PROD.tag, 'upgrade', 'blue', true) +
        hvRevChip(HV_RBN, HV_RBTAG, 'rollback to ' + HV_RB, 'green', true) + '</div>', { w: 760, cls: 'card gray hidden' }) +
      moral('hmo', 398, 'One chart for every environment — the values decide the difference'),
    steps: steps([
      { line: lns(HC, ['templates', 'replicas: {{', 'image:', 'memory: {{']), say: 'A Helm <b>chart</b> is a template. Each <code>{{ .Values.x }}</code> marks a place that differs between environments.', run: function (a) {
        a.show('ht'); a.add('hp0 hp1 hp2', 'ddo-m-hot');
      }, wait: 2800 },
      { line: span(HC, 'web/values.yaml', 'memory: 256Mi'), say: 'The chart ships <b>default values</b>: ' + HV_DEV.replicas + ' replicas, tag ' + HV_DEV.tag + ', ' + HV_DEV.memory + ' of memory.', run: function (a) {
        a.rm('hp0 hp1 hp2', 'ddo-m-hot');
        a.show('hg'); a.later(400, function () { a.rm(hvCells(0), 'ddo-m-blank'); });
      }, wait: 2600 },
      { line: lns(HC, ['replicas: {{', 'image:', 'memory: {{']), say: 'Rendering with only the defaults gives the <b>dev</b> manifest: every placeholder is filled in.', run: function (a) {
        a.rm(hvCells(0), 'ddo-m-blank');
        a.draw('hw'); a.show('hcmd hr');
        a.send('ht', 'hr', 'values', '');
        a.later(700, function () { hvRender(a, HV_DEV, 'rendered · dev', 'gray'); });
      }, wait: 2800 },
      { line: span(HC, 'values-prod.yaml', 'memory: 512Mi'), say: 'For production, a values file <b>overrides</b> two keys. The key it does not mention keeps its default.', run: function (a) {
        a.rm(hvCells(1), 'ddo-m-blank'); a.show('hm');
        a.add(['hg0-0', 'hg2-0'], 'ddo-m-lost');
      }, wait: 2900 },
      { line: lns(HC, ['helm upgrade', '--set']), say: '<code>--set</code> is the last layer, so it wins: <b>tag=' + HV_PROD.tag + '</b> beats the default ' + HV_DEV.tag + '.', run: function (a) {
        a.rm(hvCells(1).concat(hvCells(2)), 'ddo-m-blank');
        a.add(['hg0-0', 'hg2-0', 'hg1-0'], 'ddo-m-lost');
      }, wait: 2700 },
      { line: lns(HC, ['replicas: {{', 'image:', 'memory: {{']), say: 'Merged result: <b>' + HV_PROD.replicas + '</b> replicas, image <b>web:' + HV_PROD.tag + '</b>, memory <b>' + HV_PROD.memory + '</b>. Same chart, different values.', run: function (a) {
        a.rm(hvCells(3), 'ddo-m-blank'); a.add(hvCells(3), 'ddo-m-win');
        a.text('hcmd', 'helm template');
        a.send('hg', 'hr', 'prod', '');
        a.later(600, function () { hvRender(a, HV_PROD, 'rendered · prod', 'blue'); });
      }, wait: 2900 },
      { line: lns(HC, ['helm upgrade', '--set', 'helm history']), say: '<code>helm upgrade</code> applies it and records <b>revision ' + HV_NEW + '</b>. Helm stores every revision with its values.', run: function (a) {
        hvRender(a, HV_PROD, 'rendered · prod', 'blue');
        a.text('hcmd', 'helm upgrade');
        a.show('hh'); a.later(500, function () { a.show('hv' + HV_NEW); a.add('hv' + HV_NEW, 'glow'); });
      }, wait: 2800 },
      { line: ln(HC, 'helm rollback'), say: 'Tag ' + HV_PROD.tag + ' crashes on start. <code>helm rollback web ' + HV_RB + '</code> re-applies revision ' + HV_RB + '’s exact values as a <b>new</b> revision ' + HV_RBN + '.', run: function (a) {
        a.show('hv' + HV_NEW); a.rm('hv' + HV_NEW, 'glow'); tone(a, 'hv' + HV_NEW, 'red'); a.set('hv' + HV_NEW + '-n', 'failed');
        a.text('hcmd', 'helm rollback');
        a.later(600, function () {
          a.show('hv' + HV_RBN); a.add('hv' + HV_RBN, 'glow');
          a.set('hr-h', 'running · rev ' + HV_RBN); tone(a, 'hr', 'green'); a.set('hr1', HV_RBTAG);
        });
      }, wait: 3000 },
      { say: 'Keep one chart, put the differences in values, and roll back by revision.', run: function (a) {
        a.rm('hv' + HV_RBN, 'glow'); a.show('hmo');
      }, wait: 3400 }
    ])
  });

  /* ======================= 2. Secrets management ======================= */
  var SM = [
    'import secrets, time',
    'class SecretStore:            # a tiny vault',
    '    def __init__(self, policy):',
    '        self.policy = policy  # who may read',
    '        self.leases, self.audit = {}, []',
    '    def login(self, identity):',
    '        if identity not in self.policy:',
    '            raise PermissionError(identity)',
    '        return identity',
    '',
    '    def db_creds(self, who, ttl=3600):',
    '        if "db/orders" not in self.policy[who]:',
    '            raise PermissionError(who)',
    '        user = "v-" + secrets.token_hex(3)',
    '        self.leases[user] = time.time() + ttl',
    '        self.audit += [(who, "issue", user)]',
    '        return user, secrets.token_urlsafe(16)',
    '    def revoke(self, user):  # on a leak',
    '        self.leases.pop(user, None)',
    '        self.audit += [("admin", "revoke", user)]',
    'policy = {"sa:orders-api": ["db/orders"],',
    '          "sa:report-job": []}',
    'store = SecretStore(policy)',
    'who = store.login("sa:orders-api")',
    'user, pw = store.db_creds(who)   # 1 h lease'
  ];
  var SC_TTL = 60;                         /* lease length, minutes (ttl=3600 s) */
  var SC_STATIC_DAYS = 90;                 /* a typical manual rotation policy for a static password */
  var SC_RATIO = SC_STATIC_DAYS * 24 * 60 / SC_TTL;
  var SC_USERS = ['v-3f9a2c', 'v-81d0e4', 'v-c7e512'];
  var SC_LEAK = 20;                        /* the second lease leaks this many minutes after it was issued */
  /* audit log: minute after 09:00, who, action, detail, tone */
  var SC_LOG = [
    [0, 'sa:orders-api', 'login', 'ok', ''],
    [0, 'sa:orders-api', 'issue', SC_USERS[0] + ' ttl=' + SC_TTL + 'm', ''],
    [2, 'sa:report-job', 'read db/orders', 'DENIED', 'dv-err'],
    [SC_TTL, 'store', 'expire', SC_USERS[0], 'dv-slow'],
    [SC_TTL, 'sa:orders-api', 'issue', SC_USERS[1] + ' ttl=' + SC_TTL + 'm', ''],
    [SC_TTL + SC_LEAK, 'admin', 'revoke', SC_USERS[1], 'dv-err'],
    [SC_TTL + SC_LEAK, 'sa:orders-api', 'issue', SC_USERS[2] + ' ttl=' + SC_TTL + 'm', '']
  ];
  var scClock = function (m) { var h = 9 + Math.floor(m / 60), mm = m % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; };
  var SC_LEFT = SC_TTL - SC_LEAK;
  if (SC_RATIO !== 2160 || SC_LEFT !== 40 || scClock(SC_TTL) !== '10:00' || scClock(SC_TTL + SC_LEAK) !== '10:20') throw new Error('secrets: data');
  var scLog = function (a, n) { range(SC_LOG.length).forEach(function (k) { if (k < n) a.show('sl' + k); else a.hide('sl' + k); }); };
  var scLease = function (a, k, t, pct, txt) { a.show('sr' + k); tone(a, 'sr' + k, t); a.css('sr' + k + '-b', 'width', pct + '%'); a.set('sr' + k + '-v', txt); };

  S.push({
    level: 'mid', id: 'secrets-management', title: 'Secrets Management', pillar: 'Security', file: 'secret_store.py', lang: 'python',
    tag: 'Keep secrets out of git. A <b>secret store</b> checks who is asking, hands out <b>short-lived</b> credentials, logs every request, and can revoke at once.',
    code: SM.join('\n'),
    html:
      I('sg', 20, 16, '<div class="hd">git repo · orders-api</div>' +
        '<div class="field"><i>DB_HOST</i><b>db.internal</b></div>' +
        '<div class="field"><i>DB_PASSWORD</i><b class="ddo-m-sec"' + d('sg-p') + '>hunter2</b></div>', { w: 260, cls: 'card red ddo-m-nw' }) +
      I('ss', 296, 16, '<div class="hd">secret store · policy</div>' +
        '<div class="field"><i>sa:orders-api</i><b>db/orders</b></div>' +
        '<div class="field"><i>sa:report-job</i><b>—</b></div>', { w: 236, cls: 'card purple ddo-m-nw hidden' }) +
      I('sd', 548, 16, '<div class="hd">orders DB · users</div>' +
        SC_USERS.map(function (u, k) {
          return '<div class="ddo-m-lease gray hidden"' + d('sr' + k) + '><b>' + u + '</b><span class="ddo-m-bar"><i' + d('sr' + k + '-b') + '></i></span>' +
            '<em' + d('sr' + k + '-v') + '>·</em></div>';
        }).join(''), { w: 232, cls: 'card blue hidden' }) +
      box('sp0', 20, 142, 260, 46, 'pod · orders-api', 'no credentials', 'gray') +
      box('sp1', 20, 198, 260, 46, 'pod · report-job', 'idle', 'gray') +
      I('sa', 296, 172, '<div class="hd">audit log</div>' +
        SC_LOG.map(function (L, k) {
          return '<div class="dv-log hidden ' + L[4] + '"' + d('sl' + k) + '>' + scClock(L[0]) + '  ' + L[1] + '  ' + L[2] + '  ' + L[3] + '</div>';
        }).join(''), { w: 484, cls: 'dv-term hidden' }) +
      I('sx', 20, 258, '<div class="hd">a leaked password works for…</div>' +
        '<div class="field"><i>static password</i><b>' + SC_STATIC_DAYS + ' days</b></div>' +
        '<div class="field"><i>lease</i><b>≤ ' + SC_TTL + ' min</b></div>' +
        '<div class="ddo-m-big"><b>' + SC_RATIO + '×</b> shorter</div>', { w: 260, cls: 'card green ddo-m-nw hidden' }) +
      moral('smo', 398, 'No secrets in git: ask a store, get a short lease, revoke in one call'),
    steps: steps([
      { say: 'Today the database password sits in <code>.env</code> in git. Every clone, fork and backup has it — <b>forever</b>.', run: function (a) {
        a.add('sg', 'glow'); a.flash('sg-p', 'shake');
      }, wait: 2800 },
      { line: lns(SM, ['class SecretStore', 'def __init__', 'self.policy = policy', 'policy = {', '"sa:report-job"']), say: 'Move it out of git. A <b>secret store</b> holds secrets and a <b>policy</b> of who may read what.', run: function (a) {
        a.rm('sg', 'glow'); tone(a, 'sg', 'green'); a.set('sg-p', 'in the store'); a.add('sg-p', 'ddo-m-ok');
        a.show('ss');
      }, wait: 2700 },
      { line: lns(SM, ['def login', 'if identity not', 'raise PermissionError(identity)', 'return identity', 'who = store.login']), say: 'The pod proves <b>who it is</b> with its service-account identity — no password is needed to ask for a password.', run: function (a) {
        a.send('sp0', 'ss', 'sa:orders-api', '');
        a.show('sa'); scLog(a, 1);
        a.later(700, function () { status(a, 'sp0', 'blue', 'login ok'); });
      }, wait: 2700 },
      { line: lns(SM, ['def db_creds', 'user = "v-"', 'self.leases[user]', '"issue"', 'return user']), say: 'The store creates a <b>brand-new DB user</b>, ' + SC_USERS[0] + ', valid for <b>' + SC_TTL + ' min</b>. That is a <b>lease</b>.', run: function (a) {
        status(a, 'sp0', 'blue', 'login ok'); a.show('sd'); scLog(a, 2);
        a.send('ss', 'sd', SC_USERS[0], '');
        a.later(600, function () { scLease(a, 0, 'green', 100, SC_TTL + ' min'); status(a, 'sp0', 'green', SC_USERS[0]); });
      }, wait: 2900 },
      { line: lns(SM, ['"db/orders" not in', 'raise PermissionError(who)', '"sa:report-job"']), say: '<b>report-job</b> asks for the same secret. Its policy grants nothing, so the store says <b>no</b> — least privilege.', run: function (a) {
        scLease(a, 0, 'green', 100, SC_TTL + ' min'); status(a, 'sp0', 'green', SC_USERS[0]);
        a.send('sp1', 'ss', '', 'dv-dot');
        a.later(600, function () { status(a, 'sp1', 'red', '✗ denied'); a.flash('sp1', 'shake'); scLog(a, 3); });
      }, wait: 2800 },
      { line: ln(SM, 'self.leases[user]'), say: 'At ' + scClock(SC_TTL) + ' the lease <b>expires</b>. The DB drops ' + SC_USERS[0] + ', and the app simply asks again — rotation happens by itself.', run: function (a) {
        status(a, 'sp1', 'red', '✗ denied'); scLog(a, 5);
        scLease(a, 0, 'gray', 0, 'expired'); a.add('sr0', 'ddo-m-gone');
        a.later(500, function () { scLease(a, 1, 'green', 100, SC_TTL + ' min'); status(a, 'sp0', 'green', SC_USERS[1]); });
      }, wait: 3000 },
      { line: span(SM, 'def revoke', '"revoke"'), say: 'At ' + scClock(SC_TTL + SC_LEAK) + ' the password shows up in a log file. One call <b>revokes</b> it — the leaked login is dead at once, ' + SC_LEFT + ' minutes early.', run: function (a) {
        scLease(a, 0, 'gray', 0, 'expired'); a.add('sr0', 'ddo-m-gone');
        scLease(a, 1, 'red', 100 * SC_LEFT / SC_TTL, SC_LEFT + ' min');
        a.later(700, function () { scLease(a, 1, 'red', 0, 'revoked'); scLog(a, 6); status(a, 'sp0', 'amber', 'asking again…'); });
      }, wait: 3000 },
      { line: lns(SM, ['user = "v-"', 'return user']), say: 'The app gets ' + SC_USERS[2] + ' and carries on. Nobody edited a file or redeployed anything.', run: function (a) {
        scLease(a, 1, 'red', 0, 'revoked'); a.add('sr1', 'ddo-m-gone'); scLog(a, 7);
        scLease(a, 2, 'green', 100, SC_TTL + ' min'); status(a, 'sp0', 'green', SC_USERS[2]);
      }, wait: 2700 },
      { say: 'A static password can stay valid for ' + SC_STATIC_DAYS + ' days; a lease for at most ' + SC_TTL + ' minutes — a <b>' + SC_RATIO + '×</b> smaller window for an attacker.', run: function (a) {
        a.show('sx'); a.add('sx', 'glow');
      }, wait: 3000 },
      { say: 'Identity in, short lease out, everything audited.', run: function (a) {
        a.rm('sx', 'glow'); a.show('smo');
      }, wait: 3400 }
    ])
  });

  /* ======================= 3. Trace context & correlated logs ======================= */
  var TC = [
    'import secrets, random, logging',
    'new_id = secrets.token_hex  # random hex',
    'def new_ctx(p=None):',
    '    if p is None:  # first hop: a new trace',
    '        p = dict(trace=new_id(16), span=None,',
    '                 sampled=random.random() < 0.1)',
    '    return dict(trace=p["trace"], span=new_id(8),',
    '                parent=p["span"],',
    '                sampled=p["sampled"])',
    'def header(c):          # W3C traceparent',
    '    flag = "01" if c["sampled"] else "00"',
    '    return f"00-{c[\'trace\']}-{c[\'span\']}-{flag}"',
    'def parse(h):',
    '    _, trace, span, flag = h.split("-")',
    '    return dict(trace=trace, span=span,',
    '                sampled=flag == "01")',
    'def log(c, msg):        # ids on every line',
    '    logging.info(f"{msg} trace_id={c[\'trace\']}"',
    '                 f" span_id={c[\'span\']}")',
    'root = new_ctx()        # in the gateway',
    'tp = header(root)',
    'call("orders", headers={"traceparent": tp})',
    'tp = req.headers["traceparent"]  # in orders',
    'ctx = new_ctx(parse(tp))',
    'log(ctx, "order_saved ms=42")'
  ];
  var TR_ID = '4bf92f3577b34da6a3ce929d0e0e4736';
  /* service, span id, parent index, start ms, duration ms */
  var TR_SP = [['gateway', '00f067aa0ba902b7', -1, 0, 240], ['orders', 'b7ad6b7169203331', 0, 20, 180], ['payments', '5d1f0b9e2c3a7e41', 1, 70, 110]];
  var sh = function (h) { return h.slice(0, 4); };
  TR_SP.forEach(function (s) {
    var p = TR_SP[s[2]];
    if (p && (s[3] < p[3] || s[3] + s[4] > p[3] + p[4])) throw new Error('logs-traces: span outside its parent');
  });
  /* log lines from many requests: service, trace, span, message */
  var TR_LOG = [
    ['gateway', TR_ID, TR_SP[0][1], 'POST /orders'],
    ['orders', '91c2d07e', 'e4a1', 'order_saved ms=38'],
    ['orders', TR_ID, TR_SP[1][1], 'order_saved ms=42'],
    ['payments', '77d03b9a', '2c9e', 'charge_ok ms=95'],
    ['payments', TR_ID, TR_SP[2][1], 'charge_ok ms=104'],
    ['gateway', '91c2d07e', 'a0b3', 'status=201'],
    ['gateway', TR_ID, TR_SP[0][1], 'status=201 ms=240']
  ];
  var TR_HIT = TR_LOG.filter(function (L) { return L[1] === TR_ID; });
  var TR_HITSVC = TR_HIT.map(function (L) { return L[0]; }).filter(function (v, i, arr) { return arr.indexOf(v) === i; });
  /* sampling 1000 requests, 12 of them failed, keep 10% */
  var TS_N = 1000, TS_ERR = 12, TS_RATE = 0.10;
  var TS_HEAD = TS_N * TS_RATE, TS_HEAD_ERR = TS_ERR * TS_RATE;
  var TS_TAIL = TS_ERR + Math.round((TS_N - TS_ERR) * TS_RATE);
  if (TR_HIT.length !== 4 || TR_HITSVC.length !== 3 || TS_HEAD !== 100 || Math.round(TS_HEAD_ERR) !== 1 || TS_TAIL !== 111) throw new Error('logs-traces: data');
  var TR_X = [30, 310, 590], TR_SC = 140 / 240;   /* waterfall px per ms */
  var trLogs = function (a, filtered) {
    TR_LOG.forEach(function (L, k) {
      a.show('tl' + k);
      if (filtered && L[1] !== TR_ID) a.add('tl' + k, 'ddo-m-faint'); else a.rm('tl' + k, 'ddo-m-faint');
      if (filtered && L[1] === TR_ID) a.add('tl' + k, 'ddo-m-match'); else a.rm('tl' + k, 'ddo-m-match');
    });
  };
  var trSpan = function (a, k) {
    var s = TR_SP[k];
    status(a, 'tsv' + k, k === 0 ? 'blue' : 'purple', 'span ' + sh(s[1]) + (s[2] < 0 ? ' · root' : ' ← ' + sh(TR_SP[s[2]][1])));
  };

  S.push({
    level: 'mid', id: 'logs-traces', title: 'Trace Context & Correlated Logs', pillar: 'Operations', file: 'tracing.py', lang: 'python',
    tag: 'A <b>trace id</b> travels in a header from service to service. Every span and every log line carries it, so one search shows a request’s whole journey.',
    code: TC.join('\n'),
    html: svg(
        wire('tw0', 'M ' + (TR_X[0] + 180) + ' 47 L ' + (TR_X[1] - 4) + ' 47', { cls: 'drawn' }) +
        wire('tw1', 'M ' + (TR_X[1] + 180) + ' 47 L ' + (TR_X[2] - 4) + ' 47', { cls: 'drawn' })) +
      TR_SP.map(function (s, k) { return box('tsv' + k, TR_X[k], 16, 180, 62, s[0], '·', 'gray'); }).join('') +
      I('th', 20, 96, '<span class="dv-pr">traceparent:</span> <span class="ddo-m-hp gray">00</span>-' +
        '<span class="ddo-m-hp blue"' + d('th-t') + '>' + TR_ID + '</span>-' +
        '<span class="ddo-m-hp purple"' + d('th-s') + '>' + TR_SP[0][1] + '</span>-' +
        '<span class="ddo-m-hp green"' + d('th-f') + '>01</span>', { w: 760, cls: 'dv-term hidden' }) +
      I('tf', 20, 150, '<div class="hd">trace ' + sh(TR_ID) + '… · ' + TR_SP[0][4] + ' ms</div>' +
        TR_SP.map(function (s, k) {
          return '<div class="dv-tr hidden"' + d('tr' + k) + '><span>' + s[0] + ' · ' + sh(s[1]) + '</span><span class="dv-trk">' +
            '<span class="dv-bar ' + (k === 0 ? 'blue' : 'purple') + '" style="left:' + Math.round(s[3] * TR_SC) + 'px;width:' + Math.round(s[4] * TR_SC) + 'px"></span>' +
            '<span class="dv-dur"' + d('trd' + k) + ' style="left:' + (Math.round(s[3] * TR_SC) + Math.round(s[4] * TR_SC) + 6) + 'px">' + s[4] + ' ms</span></span></div>';
        }).join(''), { w: 360, cls: 'card purple hidden' }) +
      I('tg', 400, 150, '<div class="hd"' + d('tg-h') + '>logs · all services</div>' +
        TR_LOG.map(function (L, k) {
          return '<div class="dv-log hidden"' + d('tl' + k) + '><b class="ddo-m-svc">' + L[0] + '</b> trace=' + sh(L[1]) + ' span=' + sh(L[2]) + ' ' + L[3] + '</div>';
        }).join(''), { w: 380, cls: 'card gray hidden' }) +
      I('tsm', 20, 150, '<div class="hd">sampling · ' + TS_N + ' requests, ' + TS_ERR + ' failed · keep ' + Math.round(TS_RATE * 100) + '%</div>' +
        '<div class="ddo-m-srow amber"' + d('tsr0') + '><b>head sampling · decide at the start</b>' +
          '<em>' + TS_HEAD + ' traces kept</em><span class="ddo-m-bar"><i' + d('tsr0-b') + '></i></span><em>≈ ' + Math.round(TS_HEAD_ERR) + ' of ' + TS_ERR + ' errors</em></div>' +
        '<div class="ddo-m-srow green hidden"' + d('tsr1') + '><b>tail sampling · decide at the end</b>' +
          '<em>' + TS_TAIL + ' traces kept</em><span class="ddo-m-bar"><i' + d('tsr1-b') + '></i></span><em>' + TS_ERR + ' of ' + TS_ERR + ' errors</em></div>',
        { w: 760, cls: 'card gray hidden' }) +
      moral('tmo', 398, 'One id, passed on every hop, ties logs and spans into one story'),
    steps: steps([
      { line: lns(TC, ['def new_ctx', 'if p is None', 'p = dict(trace', 'sampled=random', 'root = new_ctx']), say: 'A request reaches the <b>gateway</b>. It starts a trace: a random <b>trace id</b> and a first span, ' + sh(TR_SP[0][1]) + '.', run: function (a) {
        trSpan(a, 0); a.add('tsv0', 'glow');
      }, wait: 2700 },
      { line: lns(TC, ['def header', 'flag = "01"', 'return f"00-', 'tp = header', 'call("orders"']), say: 'Before calling <b>orders</b>, the gateway writes the context into one HTTP header: <code>traceparent</code>.', run: function (a) {
        a.rm('tsv0', 'glow'); trSpan(a, 0);
        a.show('th'); a.set('th-s', TR_SP[0][1]);
        a.send('tsv0', 'tsv1', 'traceparent', '');
      }, wait: 2800 },
      { line: lns(TC, ['def parse', '_, trace', 'return dict(trace=trace', 'return dict(trace=p', 'parent=p["span"]', 'tp = req.headers', 'ctx = new_ctx(parse']), say: '<b>orders</b> reads the header: the <b>same trace id</b>, and a <b>new span</b> ' + sh(TR_SP[1][1]) + ' whose parent is ' + sh(TR_SP[0][1]) + '.', run: function (a) {
        a.show('th'); trSpan(a, 1); a.add('tsv1', 'glow'); a.flash('th-t', 'pulse');
      }, wait: 2800 },
      { line: lns(TC, ['return dict(trace=p', 'parent=p["span"]', 'sampled=p["sampled"]']), say: 'orders calls <b>payments</b> the same way: span ' + sh(TR_SP[2][1]) + ', parent ' + sh(TR_SP[1][1]) + '. Three spans, one tree, ' + TR_SP[0][4] + ' ms end to end.', run: function (a) {
        a.rm('tsv1', 'glow'); trSpan(a, 1);
        a.set('th-s', TR_SP[1][1]);
        a.send('tsv1', 'tsv2', 'traceparent', '');
        a.later(600, function () { trSpan(a, 2); });
        a.show('tf');
        range(3).forEach(function (k) { a.later(300 + k * 250, function () { a.show(['tr' + k, 'trd' + k]); }); });
      }, wait: 3000 },
      { line: span(TC, 'def log', 'span_id='), say: 'Each service logs with <code>trace_id</code> and <code>span_id</code>. Lines from many requests are mixed together.', run: function (a) {
        range(3).forEach(function (k) { trSpan(a, k); a.show(['tr' + k, 'trd' + k]); });
        a.show('tf tg'); trLogs(a, false);
      }, wait: 2800 },
      { line: lns(TC, ['logging.info', 'log(ctx']), say: 'Search <code>trace_id=' + sh(TR_ID) + '…</code>: <b>' + TR_HIT.length + '</b> lines from <b>' + TR_HITSVC.length + '</b> services — one request’s whole story.', run: function (a) {
        a.show('tg'); trLogs(a, true); a.set('tg-h', 'logs · trace_id=' + sh(TR_ID) + '…'); tone(a, 'tg', 'blue');
      }, wait: 3000 },
      { line: lns(TC, ['sampled=random', 'flag = "01"', 'return f"00-']), say: 'Storing every trace is costly, so the gateway keeps <b>' + Math.round(TS_RATE * 100) + '%</b>. The flag <code>-01</code> travels along, so every service records the same traces.', run: function (a) {
        a.hide('tf tg'); a.add('th-f', 'ddo-m-hot');
        a.show('tsm'); a.css('tsr0-b', 'width', (100 * TS_HEAD_ERR / TS_ERR) + '%');
      }, wait: 3000 },
      { say: 'But the start is blind: of ' + TS_ERR + ' failed requests only about <b>' + Math.round(TS_HEAD_ERR) + '</b> is kept. <b>Tail</b> sampling decides after the request ends: all ' + TS_ERR + ' errors plus ' + Math.round(TS_RATE * 100) + '% of the rest — <b>' + TS_TAIL + '</b> traces.', run: function (a) {
        a.rm('th-f', 'ddo-m-hot'); a.show('tsm'); a.css('tsr0-b', 'width', (100 * TS_HEAD_ERR / TS_ERR) + '%');
        a.show('tsr1'); a.later(300, function () { a.css('tsr1-b', 'width', '100%'); });
      }, wait: 3400 },
      { say: 'Pass the context on, put the ids in every log line, and sample with care.', run: function (a) {
        a.show('tmo');
      }, wait: 3400 }
    ])
  });

  /* ======================= 4. Feature flags ======================= */
  var FF = [
    'FLAGS = {"new-checkout": {',
    '    "enabled": True,   # kill switch',
    '    "allow": ["qa"],   # rule 1: a group',
    '    "percent": 20,     # rule 2: % of the rest',
    '}}',
    'def bucket(flag, uid):  # stable 0..99',
    '    h = 2166136261',
    '    for ch in f"{flag}:{uid}":',
    '        h = ((h ^ ord(ch)) * 16777619) % 2**32',
    '    return h % 100',
    '',
    'def is_on(flag, user):',
    '    f = FLAGS.get(flag)',
    '    if not f or not f["enabled"]:',
    '        return False',
    '    if user["group"] in f["allow"]:',
    '        return True',
    '    b = bucket(flag, user["id"])',
    '    return b < f["percent"]',
    '',
    '# v2.3 ships both; the flag picks one',
    'if is_on("new-checkout", user):',
    '    new_checkout(cart)',
    'else:',
    '    old_checkout(cart)'
  ];
  var FF_FLAG = 'new-checkout';
  var ffBucket = function (flag, uid) {
    var h = 2166136261, s = flag + ':' + uid;
    for (var k = 0; k < s.length; k++) { h = (h ^ s.charCodeAt(k)) >>> 0; h = Math.imul(h, 16777619) >>> 0; }
    return h % 100;
  };
  var FF_U = range(10).map(function (k) { var id = 'u' + (100 + k); return { id: id, g: (k === 2 || k === 5) ? 'qa' : 'web', b: ffBucket(FF_FLAG, id) }; });
  var ffOn = function (u, cfg) { return cfg.en && (cfg.allow.indexOf(u.g) !== -1 || u.b < cfg.pct); };
  /* the rollout phases shown on stage */
  var FF_PH = [
    { en: false, allow: [], pct: 0 },
    { en: true, allow: ['qa'], pct: 0 },
    { en: true, allow: ['qa'], pct: 20 },
    { en: true, allow: ['qa'], pct: 50 },
    { en: false, allow: ['qa'], pct: 50 },
    { en: true, allow: ['qa'], pct: 100 }
  ];
  var FF_ON = FF_PH.map(function (cfg) { return FF_U.map(function (u) { return ffOn(u, cfg); }); });
  var FF_CNT = FF_ON.map(function (r) { return r.filter(Boolean).length; });
  var FF_P20 = FF_U.filter(function (u) { return u.g !== 'qa' && u.b < 20; }).map(function (u) { return u.id; });
  var FF_ERR_OLD = 0.4, FF_ERR_NEW = 3.1;
  if (FF_U.map(function (u) { return u.b; }).join() !== '96,15,34,53,72,91,10,29,48,67' || FF_CNT.join() !== '0,2,4,6,0,10' ||
    FF_P20.join() !== 'u101,u106' || !FF_ON[2].every(function (v, k) { return !v || FF_ON[3][k]; })) throw new Error('feature-flags: data');
  var FF_UX = function (k) { return 300 + (k % 5) * 96; }, FF_UY = function (k) { return 16 + Math.floor(k / 5) * 86; };
  var FF_NL = 440;   /* number line width in px */
  var ffApply = function (a, p) {
    var cfg = FF_PH[p];
    a.set('ff-en', cfg.en ? 'true' : 'false'); tone(a, 'ff-en-w', cfg.en ? 'green' : 'red');
    a.set('ff-al', cfg.allow.length ? '["qa"]' : '[]');
    a.set('ff-pc', String(cfg.pct)); a.set('ff-nlp', String(cfg.pct));
    a.css('ff-z', 'width', (cfg.en ? FF_NL * cfg.pct / 100 : 0) + 'px');
    FF_U.forEach(function (u, k) {
      var on = FF_ON[p][k], t = on ? (u.g === 'qa' && u.b >= cfg.pct ? 'purple' : 'green') : 'gray';
      tone(a, ['fu' + k, 'fk' + k], t);
      a.set('fu' + k + '-p', on ? 'new' : 'old');
    });
    a.set('ff-cnt', FF_CNT[p] + ' / ' + FF_U.length);
  };

  S.push({
    level: 'mid', id: 'feature-flags', title: 'Feature Flags', pillar: 'Release', file: 'flags.py', lang: 'python',
    tag: '<b>Deploy</b> the code dark, then <b>release</b> it by config: target a group, roll out by percentage with stable buckets, and keep a kill switch.',
    code: FF.join('\n'),
    html:
      I('ff', 20, 16, '<div class="hd">flag · ' + FF_FLAG + '</div>' +
        '<div class="field red"' + d('ff-en-w') + '><i>enabled</i><b' + d('ff-en') + '>false</b></div>' +
        '<div class="field"><i>allow</i><b' + d('ff-al') + '>[]</b></div>' +
        '<div class="field"><i>percent</i><b' + d('ff-pc') + '>0</b></div>', { w: 250, cls: 'card amber' }) +
      I('fm', 20, 168, '<div class="hd">live numbers</div>' +
        '<div class="field"><i>users on new</i><b' + d('ff-cnt') + '>0 / 10</b></div>' +
        '<div class="field"><i>errors · old path</i><b>' + FF_ERR_OLD + '%</b></div>' +
        '<div class="field"' + d('ff-ew') + '><i>errors · new path</i><b' + d('ff-er') + '>–</b></div>', { w: 250, cls: 'card gray' }) +
      FF_U.map(function (u, k) {
        return I('fu' + k, FF_UX(k), FF_UY(k), '<b>' + u.id + '</b>' +
          '<span class="ddo-m-grp' + (u.g === 'qa' ? ' purple' : '') + '">' + u.g + '</span>' +
          '<span class="ddo-m-bk hidden"' + d('fb' + k) + '>#' + u.b + '</span>' +
          '<em' + d('fu' + k + '-p') + '>old</em>', { w: 88, h: 76, cls: 'ddo-m-user gray' });
      }).join('') +
      I('fn', 300, 194, '<div class="hd">bucket 0–99 · new path if bucket &lt; <b' + d('ff-nlp') + '>0</b></div>' +
        '<div class="ddo-m-nl"><div class="ddo-m-nlz"' + d('ff-z') + '></div>' +
        FF_U.map(function (u, k) {
          return '<span class="ddo-m-tick gray"' + d('fk' + k) + ' style="left:' + Math.round(FF_NL * u.b / 100) + 'px"></span>';
        }).join('') + '</div>' +
        '<div class="ddo-m-nla"><span>0</span><span>50</span><span>100</span></div>', { w: 480, cls: 'card gray hidden' }) +
      I('ft', 20, 322, '<span class="dv-pr">$</span> <span' + d('ft-t') + '>deploy v2.3 ✓ · flag new-checkout: off</span>', { w: 760, cls: 'dv-term' }) +
      moral('fmo', 398, 'Ship code dark, release it by config, keep a kill switch'),
    steps: steps([
      { line: lns(FF, ['# v2.3', 'if is_on(', 'old_checkout']), say: '<b>Deploy is not release.</b> v2.3 with the new checkout runs on every server, but the flag is off: all ' + FF_U.length + ' users get the old path.', run: function (a) {
        ffApply(a, 0); a.add('ft', 'glow');
      }, wait: 2900 },
      { line: lns(FF, ['"enabled"', '"allow"', 'if not f or', 'if user["group"]', 'return True']), say: 'Turn the flag on for the <b>qa</b> group only. The ' + FF_CNT[1] + ' testers try the new checkout in production; nobody else sees it.', run: function (a) {
        a.rm('ft', 'glow'); ffApply(a, 1); a.set('ft-t', 'flag new-checkout: on for qa');
      }, wait: 2800 },
      { line: span(FF, 'def bucket', 'return h % 100'), say: 'For everyone else, a hash of <code>flag:user</code> gives each user a fixed <b>bucket</b> from 0 to 99.', run: function (a) {
        ffApply(a, 1); a.show('fn');
        FF_U.forEach(function (u, k) { a.later(k * 120, function () { a.show('fb' + k); }); });
      }, wait: 2900 },
      { line: lns(FF, ['"percent"', 'b = bucket', 'return b <']), say: '<code>percent = 20</code>: buckets 0–19 get the new path — ' + FF_P20.join(' and ') + '. With the testers that is <b>' + FF_CNT[2] + '</b> of ' + FF_U.length + '.', run: function (a) {
        a.show('fn'); FF_U.forEach(function (u, k) { a.show('fb' + k); });
        ffApply(a, 2); a.set('ft-t', 'flag new-checkout: qa + 20%');
      }, wait: 3000 },
      { line: lns(FF, ['"percent"', 'b = bucket', 'return b <']), say: 'Raise it to 50%. The same users <b>keep</b> the new path and buckets 20–49 join: <b>' + FF_CNT[3] + '</b> of ' + FF_U.length + '. Nobody flips back and forth.', run: function (a) {
        ffApply(a, 3); a.set('ft-t', 'flag new-checkout: qa + 50%');
      }, wait: 3000 },
      { line: lns(FF, ['"enabled"', 'if not f or', 'return False']), say: 'Errors on the new path jump to <b>' + FF_ERR_NEW + '%</b> (old: ' + FF_ERR_OLD + '%). Switch <code>enabled</code> off: everyone is back on the old path in seconds — <b>no deploy</b>.', run: function (a) {
        ffApply(a, 3); a.set('ff-er', FF_ERR_NEW + '%'); tone(a, 'ff-ew', 'red'); tone(a, 'fm', 'red');
        a.later(800, function () { ffApply(a, 4); a.set('ft-t', 'kill switch: new-checkout disabled'); a.add('ff', 'glow'); });
      }, wait: 3200 },
      { line: lns(FF, ['"enabled"', '"percent"', 'return b <']), say: 'A fix ships in v2.4. Turn the flag back on and ramp to <b>100%</b>: all ' + FF_CNT[5] + ' users run the new checkout.', run: function (a) {
        a.rm('ff', 'glow'); ffApply(a, 5);
        a.set('ff-er', FF_ERR_OLD + '%'); tone(a, 'ff-ew', 'green'); tone(a, 'fm', 'green');
        a.set('ft-t', 'deploy v2.4 ✓ · flag new-checkout: 100%');
      }, wait: 2900 },
      { line: span(FF, 'FLAGS = {', '}}').concat(lns(FF, ['# v2.3', 'if is_on(', 'old_checkout'])), say: 'Now delete the flag and the old code. A forgotten flag is <b>debt</b>: two paths to test and one more switch nobody remembers.', run: function (a) {
        ffApply(a, 5); a.add('ff', 'dim'); a.set('ft-t', 'cleanup: remove the flag and old_checkout');
      }, wait: 3000 },
      { say: 'Separate deploy from release, and give every risky change an off switch.', run: function (a) {
        a.show('fmo');
      }, wait: 3400 }
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* "Go deeper" notes for the intermediate lessons */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'helm-config': {
      facts: [
        ['Chart', 'a folder of templates plus a default <code>values.yaml</code>; <code>helm template</code> renders it to plain Kubernetes YAML'],
        ['Value precedence', 'chart defaults &lt; each <code>-f</code> file in order &lt; each <code>--set</code>; the last one wins'],
        ['Release', 'one installed copy of a chart; each install, upgrade or rollback stores a numbered <b>revision</b>'],
        ['Rollback', '<code>helm rollback web 3</code> re-applies revision 3 and records it as a new revision']
      ],
      pitfalls: [
        'Copy-pasting whole manifests per environment instead of a chart with small values files — the copies drift apart.',
        'Putting passwords in values files that are committed to git.',
        'Long <code>--set</code> chains typed by hand: the real config then lives only in someone’s shell history.',
        'Templates so full of <code>if</code> and loops that nobody can predict the output — render and review it in CI.'
      ],
      uses: [
        'One chart for dev, staging and production, with a small values file per environment.',
        'Installing shared software (databases, ingress controllers, monitoring) from versioned charts.',
        'CI runs <code>helm lint</code> and <code>helm template</code> so reviewers see the rendered diff.'
      ],
      interview: [
        { q: 'How does Helm decide the final value of a key?', a: 'It merges layers in order: the chart’s values.yaml, then each -f file left to right, then --set flags. A later layer overrides an earlier one; keys a layer does not mention are kept.' },
        { q: 'What happens on helm rollback?', a: 'Helm takes the stored manifest and values of the chosen revision and applies them again. The cluster moves back, and history gets a new revision, so the rollback itself is recorded.' },
        { q: 'Helm or Kustomize?', a: 'Helm templates with variables and packages charts for reuse and distribution; Kustomize patches plain YAML without a template language. Many teams use Helm for third-party software and either one for their own apps.' }
      ]
    },

    'secrets-management': {
      facts: [
        ['Secret store', 'a service that stores secrets encrypted, checks identity and policy, and logs each read (e.g. a vault or a cloud secret manager)'],
        ['Workload identity', 'the app proves who it is with a platform identity (service account, instance role), not a shared password'],
        ['Dynamic secrets', 'credentials created on request with a <b>lease</b> (TTL); they expire on their own and can be revoked early'],
        ['Least privilege', 'each identity may read only the paths its policy names; everything else is denied and logged']
      ],
      pitfalls: [
        'Secrets in git, even in a private repo — they live on in history, forks and backups after you delete them.',
        'Kubernetes Secrets are only base64-encoded by default; turn on encryption at rest and limit who can read them.',
        'Printing secrets in logs, error messages or CI output.',
        'One shared “admin” credential for every service, so nobody can tell who did what or revoke just one.'
      ],
      uses: [
        'Short-lived database users per pod, created and dropped by the store.',
        'CI pipelines that fetch deploy keys at run time via an identity token instead of stored keys.',
        'Secret scanners in pre-commit hooks and CI that block a commit containing a key.'
      ],
      interview: [
        { q: 'A password was committed to git. What do you do?', a: 'Treat it as leaked: rotate or revoke it first, then remove it from the code and history, add secret scanning, and move the value to a secret store. Rewriting history alone is not enough — copies may exist.' },
        { q: 'Why are short-lived credentials safer?', a: 'A leaked credential is only useful until it expires. With a one-hour lease the attacker’s window is an hour at most, and revocation can close it at once; a static password may work for months.' },
        { q: 'How does an app authenticate to the secret store without a password?', a: 'With workload identity: the platform gives the pod or VM a signed identity (for example a service-account token), the store verifies it with the platform and maps it to a policy.' }
      ]
    },

    'logs-traces': {
      facts: [
        ['traceparent', 'W3C header <code>version-traceid-spanid-flags</code>; the trace id is 32 hex digits, the span id 16'],
        ['Span', 'one timed operation with its own id, its parent’s id, start, duration and attributes'],
        ['Correlation', 'writing <code>trace_id</code> and <code>span_id</code> into every log line links logs to traces'],
        ['Sampling', '<b>head</b>: decide at the start and pass the flag on; <b>tail</b>: buffer spans and decide after the trace ends']
      ],
      pitfalls: [
        'One service that does not forward the header breaks the trace into two unrelated pieces.',
        'Async work (queues, jobs) that loses the context — put it in the message headers too.',
        'Logging free text without the ids, so logs and traces cannot be joined.',
        'Head sampling at a low rate, then wondering why the rare failing request has no trace.'
      ],
      uses: [
        'OpenTelemetry SDKs that create spans and propagate <code>traceparent</code> automatically for HTTP and gRPC.',
        'Clicking from a slow span straight to its log lines, and from an error log line to its trace.',
        'A collector that applies tail sampling: keep every error and slow trace, sample the rest.'
      ],
      interview: [
        { q: 'How does a trace follow a request across services?', a: 'The first service creates a trace id and a span; every outgoing call carries the context in a header such as traceparent. Each receiving service keeps the trace id, creates a child span with the caller’s span as parent, and passes its own context on.' },
        { q: 'Head versus tail sampling?', a: 'Head sampling decides when the trace starts — cheap and consistent, but blind to how the request will end. Tail sampling waits for the whole trace, so it can keep all errors and slow requests, at the cost of buffering spans in a collector.' },
        { q: 'Why put trace ids in logs?', a: 'So you can filter all log lines of one request across every service, and jump between a trace and its logs. Without the id, you are matching timestamps by hand.' }
      ]
    },

    'feature-flags': {
      facts: [
        ['Deploy vs release', 'deploy puts code on servers; release turns it on for users — flags separate the two'],
        ['Stable bucketing', 'hash(flag + user id) mod 100 gives each user a fixed bucket, so raising the percent only adds users'],
        ['Targeting rules', 'checked before the percentage: internal staff, beta testers, one region or one customer'],
        ['Kill switch', 'turning a flag off takes effect in seconds, with no build or deploy']
      ],
      pitfalls: [
        'Flags that are never removed: dead code paths and combinations nobody tests.',
        'Random choice per request instead of a stable hash, so a user sees the feature flicker on and off.',
        'Hashing only the user id (not flag + user), so the same users are always first in every rollout.',
        'Using flags for permissions or billing logic that should be in the real data model.'
      ],
      uses: [
        'Trunk-based development: unfinished work is merged behind an off flag.',
        'Progressive rollout 1% → 10% → 50% → 100% while watching error rates.',
        'Operational switches that turn off an expensive feature during an incident.'
      ],
      interview: [
        { q: 'How do you roll a feature out to 10% of users consistently?', a: 'Hash the flag name and the user id to a number 0–99 and turn the feature on when it is below 10. The same user always gets the same answer, and raising the threshold to 20 keeps the first 10% and adds more.' },
        { q: 'Feature flag or canary release?', a: 'A canary sends some traffic to new servers running a new version; a flag switches code paths inside one version per user. Flags give finer control (by user or group) and an instant switch-off; canaries also test the deployment itself.' },
        { q: 'What is flag debt and how do you manage it?', a: 'Old flags left in the code after a full rollout. Give each flag an owner and an expiry date, alert on stale flags, and remove the flag and the losing code path as a normal task.' }
      ]
    }
  });
})();
