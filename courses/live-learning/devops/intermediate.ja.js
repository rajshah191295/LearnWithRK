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
  var HV_REV = [['1.3.0', 'インストール'], ['1.3.2', 'アップグレード'], ['1.4.0', 'アップグレード']];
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
    level: 'mid', id: 'helm-config', title: 'Helm と環境ごとの設定', pillar: 'パッケージング', file: 'web/ (Helm chart)', lang: 'yaml',
    tag: '1 つの<b>チャート</b>ですべての環境に対応します。<b>values</b> がプレースホルダーを埋め、後のレイヤーが優先され、すべてのリリースはロールバックできる<b>リビジョン</b>になります。',
    code: HC.join('\n'),
    html: svg(wire('hw', 'M 322 76 L 476 76', { cls: 'blue' })) +
      I('ht', 20, 16, '<div class="hd">templates/deployment.yaml</div>' +
        '<div class="ddo-m-tl">replicas: <b class="ddo-m-ph"' + d('hp0') + '>{{ .Values.replicas }}</b></div>' +
        '<div class="ddo-m-tl">image: web:<b class="ddo-m-ph"' + d('hp1') + '>{{ .Values.tag }}</b></div>' +
        '<div class="ddo-m-tl">memory: <b class="ddo-m-ph"' + d('hp2') + '>{{ .Values.memory }}</b></div>', { w: 300, cls: 'card purple hidden' }) +
      I('hcmd', 336, 46, 'helm template', { w: 126, cls: 'chip blue ddo-m-c hidden' }) +
      I('hr', 480, 16, '<div class="hd"' + d('hr-h') + '>レンダリング結果</div>' +
        '<div class="ddo-m-tl">replicas: <b' + d('hr0') + '>·</b></div>' +
        '<div class="ddo-m-tl">image: web:<b' + d('hr1') + '>·</b></div>' +
        '<div class="ddo-m-tl">memory: <b' + d('hr2') + '>·</b></div>', { w: 300, cls: 'card gray hidden' }) +
      I('hg', 20, 158, '<div class="ddo-m-grid">' +
        '<span class="ddo-m-gh">キー</span><span class="ddo-m-gh">values.yaml</span><span class="ddo-m-gh">values-prod.yaml</span>' +
        '<span class="ddo-m-gh">--set</span><span class="ddo-m-gh">結果</span>' +
        range(3).map(function (k) {
          return '<span class="ddo-m-gk">' + HV_KEYS[k] + '</span>' +
            range(3).map(function (j) {
              return '<span class="ddo-m-gc ddo-m-blank ' + HV_TONE[j] + '"' + d('hg' + k + '-' + j) + '>' + hvCell(k, j) + '</span>';
            }).join('') +
            '<span class="ddo-m-gc ddo-m-blank ' + HV_TONE[HV_WIN[k]] + '"' + d('hg' + k + '-3') + '>' + String(HV_PROD[HV_KEYS[k]]) + '</span>';
        }).join('') + '</div>', { w: 520, cls: 'card gray hidden' }) +
      I('hm', 560, 158, '<div class="hd">マージ順 · 後が優先</div>' +
        '<div class="ddo-m-ml gray">1 · values.yaml</div>' +
        '<div class="ddo-m-ml blue">2 · -f values-prod.yaml</div>' +
        '<div class="ddo-m-ml purple">3 · --set tag=1.4.1</div>', { w: 220, cls: 'card blue hidden' }) +
      I('hh', 20, 312, '<div class="hd">$ helm history web</div><div class="ddo-m-revs">' +
        HV_REV.map(function (r, k) { return hvRevChip(k + 1, r[0], '', 'gray'); }).join('') +
        hvRevChip(HV_NEW, HV_PROD.tag, 'アップグレード', 'blue', true) +
        hvRevChip(HV_RBN, HV_RBTAG, 'ロールバック先 ' + HV_RB, 'green', true) + '</div>', { w: 760, cls: 'card gray hidden' }) +
      moral('hmo', 398, 'すべての環境に 1 つのチャート — 違いは values が決める'),
    steps: steps([
      { line: lns(HC, ['templates', 'replicas: {{', 'image:', 'memory: {{']), say: 'Helm の<b>チャート</b>はテンプレートです。各 <code>{{ .Values.x }}</code> は環境ごとに異なる箇所を示します。', run: function (a) {
        a.show('ht'); a.add('hp0 hp1 hp2', 'ddo-m-hot');
      }, wait: 2800 },
      { line: span(HC, 'web/values.yaml', 'memory: 256Mi'), say: 'チャートには<b>デフォルト値</b>が含まれます：レプリカ ' + HV_DEV.replicas + ' 個、タグ ' + HV_DEV.tag + ', ' + HV_DEV.memory + ' のメモリ。', run: function (a) {
        a.rm('hp0 hp1 hp2', 'ddo-m-hot');
        a.show('hg'); a.later(400, function () { a.rm(hvCells(0), 'ddo-m-blank'); });
      }, wait: 2600 },
      { line: lns(HC, ['replicas: {{', 'image:', 'memory: {{']), say: 'デフォルト値だけでレンダリングすると <b>dev</b> のマニフェストになります。すべてのプレースホルダーが埋まります。', run: function (a) {
        a.rm(hvCells(0), 'ddo-m-blank');
        a.draw('hw'); a.show('hcmd hr');
        a.send('ht', 'hr', 'values', '');
        a.later(700, function () { hvRender(a, HV_DEV, 'レンダリング結果 · dev', 'gray'); });
      }, wait: 2800 },
      { line: span(HC, 'values-prod.yaml', 'memory: 512Mi'), say: '本番環境では、values ファイルが 2 つのキーを<b>上書き</b>します。ファイルに書かれていないキーはデフォルトのままです。', run: function (a) {
        a.rm(hvCells(1), 'ddo-m-blank'); a.show('hm');
        a.add(['hg0-0', 'hg2-0'], 'ddo-m-lost');
      }, wait: 2900 },
      { line: lns(HC, ['helm upgrade', '--set']), say: '<code>--set</code> は最後のレイヤーなので優先されます：<b>tag=' + HV_PROD.tag + '</b> が次のデフォルト値を上書きします： ' + HV_DEV.tag + '.', run: function (a) {
        a.rm(hvCells(1).concat(hvCells(2)), 'ddo-m-blank');
        a.add(['hg0-0', 'hg2-0', 'hg1-0'], 'ddo-m-lost');
      }, wait: 2700 },
      { line: lns(HC, ['replicas: {{', 'image:', 'memory: {{']), say: 'マージ結果：レプリカ <b>' + HV_PROD.replicas + '</b>、イメージ <b>web:' + HV_PROD.tag + '</b>、メモリ <b>' + HV_PROD.memory + '</b>。同じチャートで、values だけが違います。', run: function (a) {
        a.rm(hvCells(3), 'ddo-m-blank'); a.add(hvCells(3), 'ddo-m-win');
        a.text('hcmd', 'helm template');
        a.send('hg', 'hr', 'prod', '');
        a.later(600, function () { hvRender(a, HV_PROD, 'レンダリング結果 · prod', 'blue'); });
      }, wait: 2900 },
      { line: lns(HC, ['helm upgrade', '--set', 'helm history']), say: '<code>helm upgrade</code> がこれを適用し、<b>リビジョン ' + HV_NEW + '</b> として記録します。Helm はすべてのリビジョンを values とともに保存します。', run: function (a) {
        hvRender(a, HV_PROD, 'レンダリング結果 · prod', 'blue');
        a.text('hcmd', 'helm upgrade');
        a.show('hh'); a.later(500, function () { a.show('hv' + HV_NEW); a.add('hv' + HV_NEW, 'glow'); });
      }, wait: 2800 },
      { line: ln(HC, 'helm rollback'), say: 'タグ ' + HV_PROD.tag + ' は起動時にクラッシュします。<code>helm rollback web ' + HV_RB + '</code> re-applies revision ' + HV_RB + 'の values をそのまま<b>新しい</b>リビジョンとして再適用します： ' + HV_RBN + '.', run: function (a) {
        a.show('hv' + HV_NEW); a.rm('hv' + HV_NEW, 'glow'); tone(a, 'hv' + HV_NEW, 'red'); a.set('hv' + HV_NEW + '-n', '失敗');
        a.text('hcmd', 'helm rollback');
        a.later(600, function () {
          a.show('hv' + HV_RBN); a.add('hv' + HV_RBN, 'glow');
          a.set('hr-h', '稼働中 · rev ' + HV_RBN); tone(a, 'hr', 'green'); a.set('hr1', HV_RBTAG);
        });
      }, wait: 3000 },
      { say: 'チャートは 1 つにし、違いは values に置き、リビジョン単位でロールバックします。', run: function (a) {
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
    level: 'mid', id: 'secrets-management', title: 'シークレット管理', pillar: 'セキュリティ', file: 'secret_store.py', lang: 'python',
    tag: 'シークレットを git に入れないこと。<b>シークレットストア</b>は要求者を確認し、<b>短期間</b>だけ有効な認証情報を発行し、すべての要求を記録し、即座に失効させることができます。',
    code: SM.join('\n'),
    html:
      I('sg', 20, 16, '<div class="hd">git リポジトリ · orders-api</div>' +
        '<div class="field"><i>DB_HOST</i><b>db.internal</b></div>' +
        '<div class="field"><i>DB_PASSWORD</i><b class="ddo-m-sec"' + d('sg-p') + '>hunter2</b></div>', { w: 260, cls: 'card red ddo-m-nw' }) +
      I('ss', 296, 16, '<div class="hd">シークレットストア · ポリシー</div>' +
        '<div class="field"><i>sa:orders-api</i><b>db/orders</b></div>' +
        '<div class="field"><i>sa:report-job</i><b>—</b></div>', { w: 236, cls: 'card purple ddo-m-nw hidden' }) +
      I('sd', 548, 16, '<div class="hd">orders DB · ユーザー</div>' +
        SC_USERS.map(function (u, k) {
          return '<div class="ddo-m-lease gray hidden"' + d('sr' + k) + '><b>' + u + '</b><span class="ddo-m-bar"><i' + d('sr' + k + '-b') + '></i></span>' +
            '<em' + d('sr' + k + '-v') + '>·</em></div>';
        }).join(''), { w: 232, cls: 'card blue hidden' }) +
      box('sp0', 20, 142, 260, 46, 'Pod · orders-api', '認証情報なし', 'gray') +
      box('sp1', 20, 198, 260, 46, 'Pod · report-job', '待機中', 'gray') +
      I('sa', 296, 172, '<div class="hd">監査ログ</div>' +
        SC_LOG.map(function (L, k) {
          return '<div class="dv-log hidden ' + L[4] + '"' + d('sl' + k) + '>' + scClock(L[0]) + '  ' + L[1] + '  ' + L[2] + '  ' + L[3] + '</div>';
        }).join(''), { w: 484, cls: 'dv-term hidden' }) +
      I('sx', 20, 258, '<div class="hd">漏えいしたパスワードが使える期間…</div>' +
        '<div class="field"><i>固定パスワード</i><b>' + SC_STATIC_DAYS + ' 日</b></div>' +
        '<div class="field"><i>リース</i><b>≤ ' + SC_TTL + ' 分</b></div>' +
        '<div class="ddo-m-big"><b>' + SC_RATIO + '×</b> 短い</div>', { w: 260, cls: 'card green ddo-m-nw hidden' }) +
      moral('smo', 398, 'git にシークレットを置かない：ストアに要求し、短いリースを受け取り、1 回の呼び出しで失効'),
    steps: steps([
      { say: '現在、データベースのパスワードは git の <code>.env</code> にあります。すべてのクローン、フォーク、バックアップがそれを<b>いつまでも</b>持ち続けます。', run: function (a) {
        a.add('sg', 'glow'); a.flash('sg-p', 'shake');
      }, wait: 2800 },
      { line: lns(SM, ['class SecretStore', 'def __init__', 'self.policy = policy', 'policy = {', '"sa:report-job"']), say: 'git から移します。<b>シークレットストア</b>は、シークレットと、誰が何を読めるかを定めた<b>ポリシー</b>を保持します。', run: function (a) {
        a.rm('sg', 'glow'); tone(a, 'sg', 'green'); a.set('sg-p', 'ストア内'); a.add('sg-p', 'ddo-m-ok');
        a.show('ss');
      }, wait: 2700 },
      { line: lns(SM, ['def login', 'if identity not', 'raise PermissionError(identity)', 'return identity', 'who = store.login']), say: 'Pod はサービスアカウントの ID で<b>自分が誰か</b>を証明します。パスワードを求めるのにパスワードは要りません。', run: function (a) {
        a.send('sp0', 'ss', 'sa:orders-api', '');
        a.show('sa'); scLog(a, 1);
        a.later(700, function () { status(a, 'sp0', 'blue', 'ログイン成功'); });
      }, wait: 2700 },
      { line: lns(SM, ['def db_creds', 'user = "v-"', 'self.leases[user]', '"issue"', 'return user']), say: 'ストアは<b>新しい DB ユーザー</b>を作成します： ' + SC_USERS[0] + '。有効期間は <b>' + SC_TTL + ' 分</b>です。これが<b>リース</b>です。', run: function (a) {
        status(a, 'sp0', 'blue', 'ログイン成功'); a.show('sd'); scLog(a, 2);
        a.send('ss', 'sd', SC_USERS[0], '');
        a.later(600, function () { scLease(a, 0, 'green', 100, SC_TTL + ' 分'); status(a, 'sp0', 'green', SC_USERS[0]); });
      }, wait: 2900 },
      { line: lns(SM, ['"db/orders" not in', 'raise PermissionError(who)', '"sa:report-job"']), say: '<b>report-job</b> が同じシークレットを要求します。そのポリシーは何も許可していないので、ストアは<b>拒否</b>します。最小権限です。', run: function (a) {
        scLease(a, 0, 'green', 100, SC_TTL + ' 分'); status(a, 'sp0', 'green', SC_USERS[0]);
        a.send('sp1', 'ss', '', 'dv-dot');
        a.later(600, function () { status(a, 'sp1', 'red', '✗ 拒否'); a.flash('sp1', 'shake'); scLog(a, 3); });
      }, wait: 2800 },
      { line: ln(SM, 'self.leases[user]'), say: '時刻 ' + scClock(SC_TTL) + ' にリースが<b>期限切れ</b>になります。DB は ' + SC_USERS[0] + 'を削除し、アプリは再び要求するだけです。ローテーションは自動で行われます。', run: function (a) {
        status(a, 'sp1', 'red', '✗ 拒否'); scLog(a, 5);
        scLease(a, 0, 'gray', 0, '期限切れ'); a.add('sr0', 'ddo-m-gone');
        a.later(500, function () { scLease(a, 1, 'green', 100, SC_TTL + ' 分'); status(a, 'sp0', 'green', SC_USERS[1]); });
      }, wait: 3000 },
      { line: span(SM, 'def revoke', '"revoke"'), say: '時刻 ' + scClock(SC_TTL + SC_LEAK) + ' にパスワードがログファイルに現れます。1 回の呼び出しでそれを<b>失効</b>させれば、漏えいしたログインはその場で無効になります。期限より ' + SC_LEFT + ' 分早い失効です。', run: function (a) {
        scLease(a, 0, 'gray', 0, '期限切れ'); a.add('sr0', 'ddo-m-gone');
        scLease(a, 1, 'red', 100 * SC_LEFT / SC_TTL, SC_LEFT + ' 分');
        a.later(700, function () { scLease(a, 1, 'red', 0, '失効'); scLog(a, 6); status(a, 'sp0', 'amber', '再要求中…'); });
      }, wait: 3000 },
      { line: lns(SM, ['user = "v-"', 'return user']), say: 'アプリは ' + SC_USERS[2] + ' を受け取って処理を続けます。ファイルの編集も再デプロイも不要です。', run: function (a) {
        scLease(a, 1, 'red', 0, '失効'); a.add('sr1', 'ddo-m-gone'); scLog(a, 7);
        scLease(a, 2, 'green', 100, SC_TTL + ' 分'); status(a, 'sp0', 'green', SC_USERS[2]);
      }, wait: 2700 },
      { say: '固定パスワードは ' + SC_STATIC_DAYS + ' 日間有効なままになることがありますが、リースは最長 ' + SC_TTL + ' 分です。攻撃者が使える時間は <b>' + SC_RATIO + '×</b> 小さくなります。', run: function (a) {
        a.show('sx'); a.add('sx', 'glow');
      }, wait: 3000 },
      { say: 'ID を渡し、短いリースを受け取り、すべてを監査。', run: function (a) {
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
    status(a, 'tsv' + k, k === 0 ? 'blue' : 'purple', 'span ' + sh(s[1]) + (s[2] < 0 ? ' · ルート' : ' ← ' + sh(TR_SP[s[2]][1])));
  };

  S.push({
    level: 'mid', id: 'logs-traces', title: 'トレースコンテキストと相関ログ', pillar: '運用', file: 'tracing.py', lang: 'python',
    tag: '<b>トレース ID</b> はヘッダーに入ってサービスからサービスへ伝わります。すべてのスパンとログ行がそれを持つので、1 回の検索でリクエストの全行程が分かります。',
    code: TC.join('\n'),
    html: svg(
        wire('tw0', 'M ' + (TR_X[0] + 180) + ' 47 L ' + (TR_X[1] - 4) + ' 47', { cls: 'drawn' }) +
        wire('tw1', 'M ' + (TR_X[1] + 180) + ' 47 L ' + (TR_X[2] - 4) + ' 47', { cls: 'drawn' })) +
      TR_SP.map(function (s, k) { return box('tsv' + k, TR_X[k], 16, 180, 62, s[0], '·', 'gray'); }).join('') +
      I('th', 20, 96, '<span class="dv-pr">traceparent:</span> <span class="ddo-m-hp gray">00</span>-' +
        '<span class="ddo-m-hp blue"' + d('th-t') + '>' + TR_ID + '</span>-' +
        '<span class="ddo-m-hp purple"' + d('th-s') + '>' + TR_SP[0][1] + '</span>-' +
        '<span class="ddo-m-hp green"' + d('th-f') + '>01</span>', { w: 760, cls: 'dv-term hidden' }) +
      I('tf', 20, 150, '<div class="hd">トレース ' + sh(TR_ID) + '… · ' + TR_SP[0][4] + ' ms</div>' +
        TR_SP.map(function (s, k) {
          return '<div class="dv-tr hidden"' + d('tr' + k) + '><span>' + s[0] + ' · ' + sh(s[1]) + '</span><span class="dv-trk">' +
            '<span class="dv-bar ' + (k === 0 ? 'blue' : 'purple') + '" style="left:' + Math.round(s[3] * TR_SC) + 'px;width:' + Math.round(s[4] * TR_SC) + 'px"></span>' +
            '<span class="dv-dur"' + d('trd' + k) + ' style="left:' + (Math.round(s[3] * TR_SC) + Math.round(s[4] * TR_SC) + 6) + 'px">' + s[4] + ' ms</span></span></div>';
        }).join(''), { w: 360, cls: 'card purple hidden' }) +
      I('tg', 400, 150, '<div class="hd"' + d('tg-h') + '>ログ · 全サービス</div>' +
        TR_LOG.map(function (L, k) {
          return '<div class="dv-log hidden"' + d('tl' + k) + '><b class="ddo-m-svc">' + L[0] + '</b> trace=' + sh(L[1]) + ' span=' + sh(L[2]) + ' ' + L[3] + '</div>';
        }).join(''), { w: 380, cls: 'card gray hidden' }) +
      I('tsm', 20, 150, '<div class="hd">サンプリング · ' + TS_N + ' 件のリクエスト、 ' + TS_ERR + ' 件失敗 · 保持 ' + Math.round(TS_RATE * 100) + '%</div>' +
        '<div class="ddo-m-srow amber"' + d('tsr0') + '><b>ヘッドサンプリング · 開始時に判断</b>' +
          '<em>' + TS_HEAD + ' 件のトレースを保持</em><span class="ddo-m-bar"><i' + d('tsr0-b') + '></i></span><em>≈ ' + Math.round(TS_HEAD_ERR) + ' / ' + TS_ERR + ' 件のエラー</em></div>' +
        '<div class="ddo-m-srow green hidden"' + d('tsr1') + '><b>テールサンプリング · 終了時に判断</b>' +
          '<em>' + TS_TAIL + ' 件のトレースを保持</em><span class="ddo-m-bar"><i' + d('tsr1-b') + '></i></span><em>' + TS_ERR + ' / ' + TS_ERR + ' 件のエラー</em></div>',
        { w: 760, cls: 'card gray hidden' }) +
      moral('tmo', 398, '1 つの ID をすべてのホップで渡し、ログとスパンを 1 つのストーリーにつなぐ'),
    steps: steps([
      { line: lns(TC, ['def new_ctx', 'if p is None', 'p = dict(trace', 'sampled=random', 'root = new_ctx']), say: 'リクエストが<b>ゲートウェイ</b>に届きます。ゲートウェイはトレースを開始します：ランダムな<b>トレース ID</b> と最初のスパン ' + sh(TR_SP[0][1]) + '.', run: function (a) {
        trSpan(a, 0); a.add('tsv0', 'glow');
      }, wait: 2700 },
      { line: lns(TC, ['def header', 'flag = "01"', 'return f"00-', 'tp = header', 'call("orders"']), say: '<b>orders</b> を呼び出す前に、ゲートウェイはコンテキストを 1 つの HTTP ヘッダー <code>traceparent</code> に書き込みます。', run: function (a) {
        a.rm('tsv0', 'glow'); trSpan(a, 0);
        a.show('th'); a.set('th-s', TR_SP[0][1]);
        a.send('tsv0', 'tsv1', 'traceparent', '');
      }, wait: 2800 },
      { line: lns(TC, ['def parse', '_, trace', 'return dict(trace=trace', 'return dict(trace=p', 'parent=p["span"]', 'tp = req.headers', 'ctx = new_ctx(parse']), say: '<b>orders</b> はヘッダーを読み取ります：<b>同じトレース ID</b> と、<b>新しいスパン</b> ' + sh(TR_SP[1][1]) + ' で、その親は ' + sh(TR_SP[0][1]) + '.', run: function (a) {
        a.show('th'); trSpan(a, 1); a.add('tsv1', 'glow'); a.flash('th-t', 'pulse');
      }, wait: 2800 },
      { line: lns(TC, ['return dict(trace=p', 'parent=p["span"]', 'sampled=p["sampled"]']), say: 'orders も同じ方法で <b>payments</b> を呼び出します：スパン ' + sh(TR_SP[2][1]) + '、親 ' + sh(TR_SP[1][1]) + '。3 つのスパンが 1 つのツリーになり、全体で ' + TR_SP[0][4] + ' ms です。', run: function (a) {
        a.rm('tsv1', 'glow'); trSpan(a, 1);
        a.set('th-s', TR_SP[1][1]);
        a.send('tsv1', 'tsv2', 'traceparent', '');
        a.later(600, function () { trSpan(a, 2); });
        a.show('tf');
        range(3).forEach(function (k) { a.later(300 + k * 250, function () { a.show(['tr' + k, 'trd' + k]); }); });
      }, wait: 3000 },
      { line: span(TC, 'def log', 'span_id='), say: '各サービスは <code>trace_id</code> と <code>span_id</code> 付きでログを出力します。多くのリクエストの行が混ざり合っています。', run: function (a) {
        range(3).forEach(function (k) { trSpan(a, k); a.show(['tr' + k, 'trd' + k]); });
        a.show('tf tg'); trLogs(a, false);
      }, wait: 2800 },
      { line: lns(TC, ['logging.info', 'log(ctx']), say: '検索：<code>trace_id=' + sh(TR_ID) + '…</code>: <b>' + TR_HIT.length + '</b> lines from <b>' + TR_HITSVC.length + '</b> サービス。1 つのリクエストの全体像です。', run: function (a) {
        a.show('tg'); trLogs(a, true); a.set('tg-h', 'ログ · trace_id=' + sh(TR_ID) + '…'); tone(a, 'tg', 'blue');
      }, wait: 3000 },
      { line: lns(TC, ['sampled=random', 'flag = "01"', 'return f"00-']), say: 'すべてのトレースを保存するとコストがかかるため、ゲートウェイは <b>' + Math.round(TS_RATE * 100) + '%</b> だけを保持します。フラグ <code>-01</code> が一緒に伝わるので、すべてのサービスが同じトレースを記録します。', run: function (a) {
        a.hide('tf tg'); a.add('th-f', 'ddo-m-hot');
        a.show('tsm'); a.css('tsr0-b', 'width', (100 * TS_HEAD_ERR / TS_ERR) + '%');
      }, wait: 3000 },
      { say: 'しかし開始時点では結果が分かりません： ' + TS_ERR + ' failed requests only about <b>' + Math.round(TS_HEAD_ERR) + '</b> 件しか残りません。<b>テール</b>サンプリングはリクエストの終了後に判断します： ' + TS_ERR + ' errors plus ' + Math.round(TS_RATE * 100) + '%（残りのうち）、合計 <b>' + TS_TAIL + '</b> トレースです。', run: function (a) {
        a.rm('th-f', 'ddo-m-hot'); a.show('tsm'); a.css('tsr0-b', 'width', (100 * TS_HEAD_ERR / TS_ERR) + '%');
        a.show('tsr1'); a.later(300, function () { a.css('tsr1-b', 'width', '100%'); });
      }, wait: 3400 },
      { say: 'コンテキストを引き継ぎ、すべてのログ行に ID を入れ、サンプリングは慎重に。', run: function (a) {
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
    level: 'mid', id: 'feature-flags', title: 'フィーチャーフラグ', pillar: 'リリース', file: 'flags.py', lang: 'python',
    tag: 'コードを無効のまま<b>デプロイ</b>し、設定で<b>リリース</b>します。グループを対象にし、安定したバケットで割合ごとに展開し、キルスイッチを用意します。',
    code: FF.join('\n'),
    html:
      I('ff', 20, 16, '<div class="hd">フラグ · ' + FF_FLAG + '</div>' +
        '<div class="field red"' + d('ff-en-w') + '><i>enabled</i><b' + d('ff-en') + '>false</b></div>' +
        '<div class="field"><i>allow</i><b' + d('ff-al') + '>[]</b></div>' +
        '<div class="field"><i>percent</i><b' + d('ff-pc') + '>0</b></div>', { w: 250, cls: 'card amber' }) +
      I('fm', 20, 168, '<div class="hd">ライブ指標</div>' +
        '<div class="field"><i>新パスのユーザー</i><b' + d('ff-cnt') + '>0 / 10</b></div>' +
        '<div class="field"><i>エラー · 旧パス</i><b>' + FF_ERR_OLD + '%</b></div>' +
        '<div class="field"' + d('ff-ew') + '><i>エラー · 新パス</i><b' + d('ff-er') + '>–</b></div>', { w: 250, cls: 'card gray' }) +
      FF_U.map(function (u, k) {
        return I('fu' + k, FF_UX(k), FF_UY(k), '<b>' + u.id + '</b>' +
          '<span class="ddo-m-grp' + (u.g === 'qa' ? ' purple' : '') + '">' + u.g + '</span>' +
          '<span class="ddo-m-bk hidden"' + d('fb' + k) + '>#' + u.b + '</span>' +
          '<em' + d('fu' + k + '-p') + '>old</em>', { w: 88, h: 76, cls: 'ddo-m-user gray' });
      }).join('') +
      I('fn', 300, 194, '<div class="hd">バケット 0–99 · 新パスの条件：バケット &lt; <b' + d('ff-nlp') + '>0</b></div>' +
        '<div class="ddo-m-nl"><div class="ddo-m-nlz"' + d('ff-z') + '></div>' +
        FF_U.map(function (u, k) {
          return '<span class="ddo-m-tick gray"' + d('fk' + k) + ' style="left:' + Math.round(FF_NL * u.b / 100) + 'px"></span>';
        }).join('') + '</div>' +
        '<div class="ddo-m-nla"><span>0</span><span>50</span><span>100</span></div>', { w: 480, cls: 'card gray hidden' }) +
      I('ft', 20, 322, '<span class="dv-pr">$</span> <span' + d('ft-t') + '>デプロイ v2.3 ✓ · フラグ new-checkout: オフ</span>', { w: 760, cls: 'dv-term' }) +
      moral('fmo', 398, 'コードは無効のまま出荷し、設定でリリースし、キルスイッチを用意する'),
    steps: steps([
      { line: lns(FF, ['# v2.3', 'if is_on(', 'old_checkout']), say: '<b>デプロイはリリースではありません。</b>新しいチェックアウトを含む v2.3 はすべてのサーバーで動いていますが、フラグはオフです： ' + FF_U.length + ' 人のユーザー全員が旧パスを使います。', run: function (a) {
        ffApply(a, 0); a.add('ft', 'glow');
      }, wait: 2900 },
      { line: lns(FF, ['"enabled"', '"allow"', 'if not f or', 'if user["group"]', 'return True']), say: '<b>qa</b> グループに対してだけフラグをオンにします。 ' + FF_CNT[1] + ' 人のテスターが本番環境で新しいチェックアウトを試します。ほかの人には見えません。', run: function (a) {
        a.rm('ft', 'glow'); ffApply(a, 1); a.set('ft-t', 'フラグ new-checkout: qa のみオン');
      }, wait: 2800 },
      { line: span(FF, 'def bucket', 'return h % 100'), say: 'それ以外の人には、<code>flag:user</code> のハッシュで各ユーザーに 0〜99 の固定の<b>バケット</b>を割り当てます。', run: function (a) {
        ffApply(a, 1); a.show('fn');
        FF_U.forEach(function (u, k) { a.later(k * 120, function () { a.show('fb' + k); }); });
      }, wait: 2900 },
      { line: lns(FF, ['"percent"', 'b = bucket', 'return b <']), say: '<code>percent = 20</code>：バケット 0–19 が新パスになります — ' + FF_P20.join(' and ') + '。テスターを含めると <b>' + FF_CNT[2] + '</b> / ' + FF_U.length + '.', run: function (a) {
        a.show('fn'); FF_U.forEach(function (u, k) { a.show('fb' + k); });
        ffApply(a, 2); a.set('ft-t', 'フラグ new-checkout: qa + 20%');
      }, wait: 3000 },
      { line: lns(FF, ['"percent"', 'b = bucket', 'return b <']), say: '50% に上げます。同じユーザーは新パスを<b>維持</b>し、バケット 20–49 が加わります：<b>' + FF_CNT[3] + '</b> / ' + FF_U.length + '。行ったり来たりする人はいません。', run: function (a) {
        ffApply(a, 3); a.set('ft-t', 'フラグ new-checkout: qa + 50%');
      }, wait: 3000 },
      { line: lns(FF, ['"enabled"', 'if not f or', 'return False']), say: '新パスのエラーが <b>' + FF_ERR_NEW + '%</b>（旧： ' + FF_ERR_OLD + '%）に跳ね上がります。<code>enabled</code> をオフにすると、数秒で全員が旧パスに戻ります。<b>デプロイは不要</b>です。', run: function (a) {
        ffApply(a, 3); a.set('ff-er', FF_ERR_NEW + '%'); tone(a, 'ff-ew', 'red'); tone(a, 'fm', 'red');
        a.later(800, function () { ffApply(a, 4); a.set('ft-t', 'キルスイッチ：new-checkout を無効化'); a.add('ff', 'glow'); });
      }, wait: 3200 },
      { line: lns(FF, ['"enabled"', '"percent"', 'return b <']), say: '修正が v2.4 で出荷されます。フラグを再びオンにして <b>100%</b> まで引き上げます： ' + FF_CNT[5] + ' 人のユーザー全員が新しいチェックアウトを使います。', run: function (a) {
        a.rm('ff', 'glow'); ffApply(a, 5);
        a.set('ff-er', FF_ERR_OLD + '%'); tone(a, 'ff-ew', 'green'); tone(a, 'fm', 'green');
        a.set('ft-t', 'デプロイ v2.4 ✓ · フラグ new-checkout: 100%');
      }, wait: 2900 },
      { line: span(FF, 'FLAGS = {', '}}').concat(lns(FF, ['# v2.3', 'if is_on(', 'old_checkout'])), say: '次にフラグと古いコードを削除します。忘れられたフラグは<b>負債</b>です。テストすべきパスが 2 つになり、誰も覚えていないスイッチが 1 つ増えます。', run: function (a) {
        ffApply(a, 5); a.add('ff', 'dim'); a.set('ft-t', 'クリーンアップ：フラグと old_checkout を削除');
      }, wait: 3000 },
      { say: 'デプロイとリリースを分け、リスクのある変更にはすべてオフスイッチを付けます。', run: function (a) {
        a.show('fmo');
      }, wait: 3400 }
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* "Go deeper" notes for the intermediate lessons */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'helm-config': {
      facts: [
        ['グラフ', 'テンプレートのフォルダーとデフォルトの <code>values.yaml</code>。<code>helm template</code> で通常の Kubernetes YAML にレンダリングされる'],
        ['値の優先順位', 'チャートのデフォルト &lt; 各 <code>-f</code> ファイル（指定順） &lt; 各 <code>--set</code>。最後のものが優先される'],
        ['リリース', 'チャートをインストールした 1 つの実体。インストール、アップグレード、ロールバックのたびに番号付きの<b>リビジョン</b>が保存される'],
        ['ロールバック', '<code>helm rollback web 3</code> はリビジョン 3 を再適用し、それを新しいリビジョンとして記録する']
      ],
      pitfalls: [
        'チャートと小さな values ファイルを使わず、環境ごとにマニフェスト全体をコピーすること。コピー同士がずれていく。',
        'git にコミットされる values ファイルにパスワードを書くこと。',
        '手入力の長い <code>--set</code> の連続。本当の設定が誰かのシェル履歴にしか残らない。',
        '<code>if</code> やループだらけで誰も出力を予測できないテンプレート。CI でレンダリングしてレビューする。'
      ],
      uses: [
        'dev、ステージング、本番に 1 つのチャートを使い、環境ごとに小さな values ファイルを用意する。',
        '共有ソフトウェア（データベース、Ingress コントローラー、監視）をバージョン付きのチャートからインストールする。',
        'CI で <code>helm lint</code> と <code>helm template</code> を実行し、レビュアーがレンダリング後の差分を確認できるようにする。'
      ],
      interview: [
        { q: 'Helm はキーの最終的な値をどう決めますか？', a: 'レイヤーを順にマージします：チャートの values.yaml、次に各 -f ファイルを左から右へ、最後に --set フラグ。後のレイヤーが前のレイヤーを上書きし、レイヤーに書かれていないキーはそのまま残ります。' },
        { q: 'helm rollback では何が起きますか？', a: 'Helm は選んだリビジョンの保存済みマニフェストと values を取り出し、もう一度適用します。クラスターは元の状態に戻り、履歴には新しいリビジョンが追加されるので、ロールバック自体も記録されます。' },
        { q: 'Helm と Kustomize のどちらを使うべきですか？', a: 'Helm は変数を使ってテンプレート化し、再利用や配布のためにチャートとしてパッケージ化します。Kustomize はテンプレート言語を使わずに通常の YAML にパッチを当てます。多くのチームはサードパーティのソフトウェアに Helm を使い、自分たちのアプリにはどちらかを使います。' }
      ]
    },

    'secrets-management': {
      facts: [
        ['シークレットストア', 'シークレットを暗号化して保存し、ID とポリシーを確認し、読み取りのたびに記録するサービス（例：Vault やクラウドのシークレットマネージャー）'],
        ['ワークロード ID', 'アプリは共有パスワードではなく、プラットフォームの ID（サービスアカウント、インスタンスロール）で自分が誰かを証明する'],
        ['動的シークレット', '要求に応じて<b>リース</b>（TTL）付きで作られる認証情報。自動で期限切れになり、早めに失効させることもできる'],
        ['最小権限', '各 ID はポリシーに書かれたパスだけを読める。それ以外はすべて拒否され、記録される']
      ],
      pitfalls: [
        'git にシークレットを置くこと。プライベートリポジトリでも同じ。削除した後も履歴、フォーク、バックアップに残る。',
        'Kubernetes の Secret はデフォルトでは base64 エンコードされているだけ。保存時の暗号化を有効にし、読める人を制限する。',
        'ログ、エラーメッセージ、CI の出力にシークレットを表示すること。',
        'すべてのサービスで共有する 1 つの「admin」認証情報。誰が何をしたか分からず、1 つだけを失効させることもできない。'
      ],
      uses: [
        'Pod ごとの短期間だけ有効なデータベースユーザー。ストアが作成し、削除する。',
        '保存した鍵ではなく、ID トークンを使って実行時にデプロイ用の鍵を取得する CI パイプライン。',
        'pre-commit フックと CI でのシークレットスキャン。鍵を含むコミットをブロックする。'
      ],
      interview: [
        { q: 'パスワードが git にコミットされました。どうしますか？', a: '漏えいしたものとして扱います。まずローテーションまたは失効を行い、次にコードと履歴から削除し、シークレットスキャンを追加し、値をシークレットストアに移します。履歴の書き換えだけでは不十分です。コピーが存在するかもしれません。' },
        { q: '短期間だけ有効な認証情報のほうが安全なのはなぜですか？', a: '漏えいした認証情報は期限が切れるまでしか使えません。リースが 1 時間なら攻撃者が使える時間は最大 1 時間で、失効させればすぐに閉じられます。固定パスワードは何か月も使えるかもしれません。' },
        { q: 'アプリはパスワードなしでどうやってシークレットストアに認証しますか？', a: 'ワークロード ID を使います。プラットフォームが Pod や VM に署名付きの ID（例：サービスアカウントのトークン）を与え、ストアはそれをプラットフォームで検証してポリシーに対応付けます。' }
      ]
    },

    'logs-traces': {
      facts: [
        ['traceparent', 'W3C のヘッダー <code>version-traceid-spanid-flags</code>。トレース ID は 16 進数 32 桁、スパン ID は 16 桁'],
        ['スパン', '1 つの計測された処理。自身の ID、親の ID、開始時刻、所要時間、属性を持つ'],
        ['相関', 'すべてのログ行に <code>trace_id</code> と <code>span_id</code> を書くと、ログとトレースがつながる'],
        ['サンプリング', '<b>ヘッド</b>：開始時に判断してフラグを引き継ぐ。<b>テール</b>：スパンをバッファし、トレースの終了後に判断する']
      ],
      pitfalls: [
        'ヘッダーを転送しないサービスが 1 つあるだけで、トレースが無関係な 2 つに分断される。',
        '非同期処理（キュー、ジョブ）でコンテキストが失われる。メッセージのヘッダーにも入れる。',
        'ID なしで自由形式のテキストをログに出すこと。ログとトレースを結合できなくなる。',
        '低い割合でヘッドサンプリングをして、まれに失敗するリクエストにトレースがない理由に悩むこと。'
      ],
      uses: [
        'HTTP や gRPC でスパンを作成し、<code>traceparent</code> を自動で伝播する OpenTelemetry SDK。',
        '遅いスパンからそのログ行へ、エラーのログ行からそのトレースへ、クリックで直接移動する。',
        'テールサンプリングを行うコレクター：エラーと遅いトレースはすべて保持し、残りはサンプリングする。'
      ],
      interview: [
        { q: 'トレースはどうやってサービスをまたいでリクエストを追跡しますか？', a: '最初のサービスがトレース ID とスパンを作成し、外部への呼び出しのたびに traceparent などのヘッダーでコンテキストを渡します。受け取った各サービスはトレース ID を保ち、呼び出し元のスパンを親とする子スパンを作り、自分のコンテキストを次へ渡します。' },
        { q: 'ヘッドサンプリングとテールサンプリングの違いは？', a: 'ヘッドサンプリングはトレース開始時に判断します。安価で一貫していますが、リクエストがどう終わるかは分かりません。テールサンプリングはトレース全体を待つので、エラーや遅いリクエストをすべて残せますが、その代わりにコレクターでスパンをバッファする必要があります。' },
        { q: 'ログにトレース ID を入れるのはなぜですか？', a: '1 つのリクエストのログ行をすべてのサービスにわたって絞り込み、トレースとログの間を行き来できるようにするためです。ID がなければ、タイムスタンプを手作業で突き合わせることになります。' }
      ]
    },

    'feature-flags': {
      facts: [
        ['デプロイとリリース', 'デプロイはコードをサーバーに置くこと、リリースはユーザーに対して有効にすること。フラグがこの 2 つを分ける'],
        ['安定したバケット分け', 'hash(フラグ + ユーザー ID) mod 100 で各ユーザーに固定のバケットを割り当てる。割合を上げてもユーザーが追加されるだけ'],
        ['ターゲティングルール', '割合より先に確認される条件：社内スタッフ、ベータテスター、特定の地域や顧客'],
        ['キルスイッチ', 'フラグをオフにすると、ビルドもデプロイもなしで数秒で反映される']
      ],
      pitfalls: [
        '削除されないフラグ：使われないコードパスと、誰もテストしない組み合わせが残る。',
        '安定したハッシュではなくリクエストごとのランダムな選択。ユーザーには機能が点いたり消えたりして見える。',
        'フラグ + ユーザーではなくユーザー ID だけをハッシュすること。どの展開でも同じユーザーが常に最初になる。',
        '本来は実データのモデルに置くべき権限や課金のロジックにフラグを使うこと。'
      ],
      uses: [
        'トランクベース開発：未完成の作業をオフのフラグの裏でマージする。',
        'エラー率を見ながら 1% → 10% → 50% → 100% と段階的に展開する。',
        'インシデント中に高コストな機能をオフにする運用スイッチ。'
      ],
      interview: [
        { q: '機能を一貫して 10% のユーザーに展開するにはどうしますか？', a: 'フラグ名とユーザー ID をハッシュして 0〜99 の数にし、それが 10 未満なら機能をオンにします。同じユーザーは常に同じ結果になり、しきい値を 20 に上げても最初の 10% はそのままで、さらにユーザーが加わります。' },
        { q: 'フィーチャーフラグとカナリアリリースのどちらを使いますか？', a: 'カナリアは一部のトラフィックを新バージョンが動く新しいサーバーへ送ります。フラグは 1 つのバージョン内でユーザーごとにコードパスを切り替えます。フラグは（ユーザーやグループ単位の）細かな制御と即時のオフを実現し、カナリアはデプロイそのものもテストします。' },
        { q: 'フラグ負債とは何で、どう管理しますか？', a: '全面展開した後もコードに残った古いフラグです。各フラグにオーナーと有効期限を設け、古いフラグにアラートを出し、フラグと使われなくなったコードパスの削除を通常のタスクとして行います。' }
      ]
    }
  });
})();
