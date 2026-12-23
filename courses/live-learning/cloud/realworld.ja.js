/* Cloud Computing track — real-world lessons (level 'pro'): a migration plan, an outage postmortem,
 * a multi-account landing zone and cutting a cloud bill. Each one follows a fictional company.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data next to each lesson, with a check that throws
 * if it drifts, and every step sets its end state directly (a.later runs immediately while
 * fast-forwarding, always called in time order), so a deep link lands on the same picture as playback.
 * Every element id and class is prefixed dcl-p-; CSS lives in realworld.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dcl-p-';
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* 'a b c' → 'dcl-p-a dcl-p-b dcl-p-c' */
  var q = function (s) { return String(s).trim().split(/\s+/).map(function (k) { return P + k; }).join(' '); };
  var keys = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var It = function (k, x, y, html, o) { return I(P + k, x, y, html, o); };
  var hid = function (k) { return ' id="' + P + k + '"'; };
  var W = function (k, d, o) { return wire(P + k, d, o); };
  var moral = function (k, y, text) { return It(k, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var money = function (v) { return '$' + Math.round(v).toLocaleString('en-US'); };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  /* the player API, but every id is written without the prefix */
  var B = function (a) {
    return {
      show: function (s) { a.show(q(s)); },
      hide: function (s) { a.hide(q(s)); },
      add: function (s, c) { a.add(q(s), c); },
      rm: function (s, c) { a.rm(q(s), c); },
      set: function (s, h) { a.set(q(s), h); },
      text: function (s, h) { a.text(q(s), h); },
      css: function (s, p, v) { a.css(q(s), p, v); },
      draw: function (s) { a.draw(q(s)); },
      undraw: function (s) { a.rm(q(s), 'drawn'); },
      flash: function (s, c) { a.flash(q(s), c); },
      send: function (f, t, l, c) { a.send(P + f, P + t, l, c); },
      later: function (ms, fn) { a.later(ms, fn); },
      tone: function (s, t) { a.rm(q(s), TONES); if (t) a.add(q(s), t); }
    };
  };

  var S = [];

  /* ======================= R1. Migration case: Harbor Tickets ======================= */
  var MG = [
    { k: 'web', u: 900, kind: 'app', calls: 'api' },
    { k: 'api', u: 900, kind: 'app', calls: 'db' },
    { k: 'db', u: 900, kind: 'db', calls: null },
    { k: 'mail', u: 120, kind: 'commodity', calls: null },
    { k: 'reports-v1', u: 0, kind: 'app', calls: null },
    { k: 'payroll', u: 40, kind: 'onprem-only', calls: null }
  ];
  /* rule order = the order strategy() checks them; the first match wins */
  var MG_RULES = ['廃止', '維持', '再購入', 'リプラットフォーム', 'リホスト'];
  var MG_RTONE = ['gray', 'amber', 'purple', 'blue', 'green'];
  var MG_RTXT = ['90 日間ユーザーなし', 'オンプレミス必須', '汎用品 → SaaS を購入', 'データベース → マネージド DB', 'それ以外 → リフトアンドシフト'];
  var mgRule = function (w) { return w.u === 0 ? 0 : w.kind === 'onprem-only' ? 1 : w.kind === 'commodity' ? 2 : w.kind === 'db' ? 3 : 4; };
  var MG_S = MG.map(mgRule);
  var MG_CNT = MG_RULES.map(function (r, i) { return MG_S.filter(function (s) { return s === i; }).length; });
  var MG_Q = 20, MG_WAN = 30, MG_LAN = 1;                 /* queries per page, round trip ms */
  var MG_SPLIT = MG_Q * MG_WAN, MG_TOG = MG_Q * MG_LAN;    /* 600 ms vs 20 ms added per page */
  var MG_WAVE = { 1: ['mail', 'reports-v1'], 2: ['web', 'api', 'db'] };
  var mgWave = function (k) { for (var w in MG_WAVE) if (MG_WAVE[w].indexOf(k) >= 0) return +w; return 0; };
  var MG_GB = 400, MG_GBPS = 1;
  var MG_COPY = Math.round(MG_GB * 8 / MG_GBPS / 60);     /* 53 min for the first full copy */
  var MG_TTL = 60, MG_FREEZE = 5, MG_SYNC = 2;
  var MG_DOWN = MG_FREEZE + MG_SYNC + MG_TTL / 60;         /* 8 min of downtime */
  if (MG_CNT.join() !== '1,1,1,1,2' || MG_SPLIT !== 600 || MG_TOG !== 20 || MG_COPY !== 53 || MG_DOWN !== 8) throw new Error('cl-migration-case: data');
  MG.forEach(function (w, i) {
    if (w.calls && mgWave(w.k) !== mgWave(w.calls)) throw new Error('cl-migration-case: chatty pair split across waves');
    if ((MG_S[i] === 1) !== (mgWave(w.k) === 0)) throw new Error('cl-migration-case: wave plan');
  });

  var mgRow = function (w, k) {
    return It('mg-r' + k, 20, 66 + k * 40,
      '<b class="dcl-p-nm">' + w.k + '</b><span class="dcl-p-num">' + w.u + '</span>' +
      '<i class="dcl-p-kind">' + w.kind + (w.calls ? ' → ' + w.calls : '') + '</i>' +
      '<span class="dcl-p-st"' + hid('mg-r' + k + 's') + '>–</span><span class="dcl-p-wv"' + hid('mg-r' + k + 'w') + '>–</span>',
      { w: 440, h: 34, cls: 'dcl-p-row gray hidden' });
  };
  var mgStrat = function (b, k) {
    var s = MG_S[k];
    b.set('mg-r' + k + 's', MG_RULES[s]);
    b.tone('mg-r' + k + 's mg-r' + k, MG_RTONE[s]);
  };
  var mgRules = function (b, on) {
    b.show('mg-rule');
    MG_RULES.forEach(function (r, i) { if (on.indexOf(i) >= 0) b.add('mg-rl' + i, 'dcl-p-on'); else b.rm('mg-rl' + i, 'dcl-p-on'); });
  };
  var mgLat = function (k, label, v, t) {
    return '<div class="dcl-p-lat ' + t + '"><i>' + label + '</i><span class="dcl-p-trk"><i' + hid('mg-l' + k) + ' style="width:0"></i></span><b>' + v + ' ms</b></div>';
  };
  var mgClock = function (m) { return '00:' + pad2(m); };
  var MG_RUN = [
    ['T − 1 日', 'DNS TTL 3600 → ' + MG_TTL + ' s', ''],
    [mgClock(0), '書き込み停止', MG_FREEZE + ' 分'],
    [mgClock(MG_FREEZE), '最終同期 + 行数確認', MG_SYNC + ' 分'],
    [mgClock(MG_FREEZE + MG_SYNC), 'DNS を切り替え', '≤ ' + (MG_TTL / 60) + ' 分']
  ];

  S.push({
    level: 'pro', id: 'cl-migration-case', title: 'ケース：クラウドへの移行', pillar: '移行', file: 'plan.py', lang: 'python',
    tag: 'Harbor Tickets がデータセンターを離れます：すべてのアプリを <b>6 つの R</b> で分類し、通信の多い部分は<b>まとめて</b>移し、戻る手段を用意した短い切り替えをリハーサルします。',
    code: [
      '# Harbor Tickets: data centre → cloud',
      'APPS = [  # name, users/day, kind, calls',
      '  ("web", 900, "app", "api"),',
      '  ("api", 900, "app", "db"),',
      '  ("db", 900, "db", None),',
      '  ("mail", 120, "commodity", None),',
      '  ("reports-v1", 0, "app", None),',
      '  ("payroll", 40, "onprem-only", None),',
      ']',
      'def strategy(users, kind):',
      '  if users == 0: return "retire"',
      '  if kind == "onprem-only": return "retain"',
      '  if kind == "commodity": return "repurchase"',
      '  if kind == "db": return "replatform"',
      '  return "rehost"         # lift and shift',
      '# api sends db 20 queries per page',
      'Q, WAN_MS, LAN_MS = 20, 30, 1',
      'split = Q * WAN_MS       # 600 ms: db alone',
      'together = Q * LAN_MS    # 20 ms: one region',
      'WAVES = {1: ["mail", "reports-v1"],',
      '         2: ["web", "api", "db"]}',
      'copy_min = 400 * 8 / 60   # 400 GB @ 1 Gbps',
      'TTL_S = 60   # DNS TTL, lowered a day early',
      'down = 5 + 2 + TTL_S / 60   # 8 min',
      '# rollback: replicate back for 7 days'
    ].join('\n'),
    html: svg() +
      It('mg-hdr', 20, 40, '<b class="dcl-p-nm">アプリ</b><span class="dcl-p-num">ユーザー</span><i class="dcl-p-kind">種類 → 呼び出し先</i>' +
        '<span class="dcl-p-st">戦略</span><span class="dcl-p-wv">ウェーブ</span>', { w: 440, h: 22, cls: 'dcl-p-row dcl-p-head hidden' }) +
      MG.map(mgRow).join('') +
      It('mg-cnt', 20, 318, MG_RULES.map(function (r, i) {
        return '<span class="dcl-p-pill ' + MG_RTONE[i] + '">' + r + ' <b>' + MG_CNT[i] + '</b></span>';
      }).join(''), { w: 440, cls: 'dcl-p-pills hidden' }) +
      It('mg-rule', 480, 40, '<div class="hd">strategy() · 最初に一致したルール</div>' +
        MG_RULES.map(function (r, i) {
          return '<div class="dcl-p-rl ' + MG_RTONE[i] + '"' + hid('mg-rl' + i) + '><b>' + r + '</b><span>' + MG_RTXT[i] + '</span></div>';
        }).join(''), { w: 300, cls: 'card gray hidden' }) +
      It('mg-lat', 480, 40, '<div class="hd">api ↔ db · ' + MG_Q + ' クエリ / ページ</div>' +
        mgLat(0, 'db だけ移行', MG_SPLIT, 'red') + mgLat(1, '同じリージョン', MG_TOG, 'green') +
        '<div class="dcl-p-note">' + MG_Q + ' × ' + MG_WAN + ' ms（WAN 経由）vs ' + MG_Q + ' × ' + MG_LAN + ' ms（同一リージョン内）。web・api・db は 1 つのグループとして移す。</div>',
        { w: 300, cls: 'card amber hidden' }) +
      It('mg-copy', 480, 40, '<div class="hd">db · 切り替え前にコピー</div>' +
        '<div class="field"><i>データ</i><b>' + MG_GB + ' GB</b></div>' +
        '<div class="field"><i>回線</i><b>' + MG_GBPS + ' Gbps</b></div>' +
        '<div class="field"><i>初回フルコピー</i><b>≈ ' + MG_COPY + ' 分</b></div>' +
        '<div class="dcl-p-note">その後は変更を継続的に複製します。クラウド側のコピーは数秒遅れで追従します。</div>',
        { w: 300, cls: 'card blue hidden' }) +
      It('mg-cut', 480, 40, '<div class="hd">切り替えランブック</div>' +
        MG_RUN.map(function (r) { return '<div class="dcl-p-rb"><i>' + r[0] + '</i><span>' + r[1] + '</span><b>' + r[2] + '</b></div>'; }).join('') +
        '<div class="dcl-p-rb dcl-p-tot"><i></i><span>ユーザーから見た停止時間</span><b>≈ ' + MG_DOWN + ' 分</b></div>',
        { w: 300, cls: 'card purple hidden' }) +
      It('mg-back', 480, 256, '<div class="hd">ロールバック計画 · 7 日間</div>' +
        '<div class="dcl-p-li">オンプレミスの db を読み取り専用で残す</div>' +
        '<div class="dcl-p-li">クラウド → オンプレミスへ逆方向に複製</div>' +
        '<div class="dcl-p-li">エラーと p95 レイテンシで Go / No-Go を判断</div>',
        { w: 300, cls: 'card green hidden' }) +
      moral('mg-moral', 398, 'すべてのアプリを 6 つの R で分類し、通信の多い部分はまとめて移し、戻る手段をリハーサルする'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6, 7, 8], say: 'Harbor Tickets はデータセンター内のすべてのアプリについて、誰が使うか、どんな種類か、何を<b>呼び出す</b>かを一覧にします。', run: function (a) {
        var b = B(a);
        b.show('mg-hdr');
        MG.forEach(function (w, k) { b.later(k * 140, function () { b.show('mg-r' + k); }); });
      }, wait: 2600 },
      { line: [9, 10, 11], say: 'ルールは順番に適用されます。<code>reports-v1</code> にはユーザーがいないので<b>廃止（retire）</b>します。<code>payroll</code> は契約上オンプレミスに残す必要があるので<b>保持（retain）</b>します。', run: function (a) {
        var b = B(a);
        mgRules(b, [0, 1]);
        mgStrat(b, 4); b.later(300, function () { mgStrat(b, 5); });
      }, wait: 2800 },
      { line: [12], say: 'メールは汎用品です。メールサーバーを自前で運用しても誰も得をしないので、<b>再購入（repurchase）</b>として SaaS 製品を買います。', run: function (a) {
        var b = B(a);
        mgRules(b, [2]);
        mgStrat(b, 3);
      }, wait: 2600 },
      { line: [13, 14], say: 'データベースは<b>マネージド DB</b> に移します（replatform）。web と api はそのまま<b>リホスト（rehost）</b>します。リファクタリングは後でもかまいません。', run: function (a) {
        var b = B(a);
        mgRules(b, [3, 4]);
        mgStrat(b, 2); b.later(250, function () { mgStrat(b, 0); mgStrat(b, 1); });
        b.later(600, function () { b.show('mg-cnt'); });
      }, wait: 3000 },
      { line: [15, 16, 17, 18], say: 'db だけを先に移せるでしょうか？ 各ページは ' + MG_Q + ' 件のクエリを送ります。WAN 経由だと <b>' + MG_SPLIT + ' ms</b> 増え、1 リージョン内なら <b>' + MG_TOG + ' ms</b>。', run: function (a) {
        var b = B(a);
        b.hide('mg-rule'); b.show('mg-lat');
        b.add('mg-r0 mg-r1 mg-r2', 'glow');
        b.css('mg-l0', 'width', '100%');
        b.css('mg-l1', 'width', (MG_TOG / MG_SPLIT * 100).toFixed(1) + '%');
      }, wait: 3200 },
      { line: [19, 20], say: 'そこで計画は<b>ウェーブ</b>に分けます。ウェーブ 1 は簡単な成果（メール、レポートの廃止）。ウェーブ 2 で web、api、db を<b>まとめて</b>移します。payroll は残ります。', run: function (a) {
        var b = B(a);
        b.rm('mg-r0 mg-r1 mg-r2', 'glow');
        MG.forEach(function (w, k) {
          var v = mgWave(w.k);
          b.later(k * 120, function () { b.set('mg-r' + k + 'w', v ? 'W' + v : '残留'); b.tone('mg-r' + k + 'w', v === 2 ? 'blue' : v === 1 ? 'purple' : 'amber'); });
        });
      }, wait: 3000 },
      { line: [21], say: '切り替えの数日前に db をコピーします： ' + MG_GB + ' GB を ' + MG_GBPS + ' Gbps で送ると <b>≈ ' + MG_COPY + ' 分</b>かかります。その後は、レプリケーションで変更分だけを送ります。', run: function (a) {
        var b = B(a);
        b.hide('mg-lat'); b.show('mg-copy'); b.add('mg-r2', 'glow');
        b.send('mg-r2', 'mg-copy', '複製', 'dcl-p-pk');
      }, wait: 3000 },
      { line: [22, 23], say: '切り替えの夜は、リハーサル済みのランブックに沿って進めます：TTL は下げ済み、書き込みを凍結、最終同期、DNS 切り替え。停止時間 ≈ <b>' + MG_DOWN + ' 分</b>。', run: function (a) {
        var b = B(a);
        b.rm('mg-r2', 'glow');
        b.hide('mg-copy'); b.show('mg-cut'); b.add('mg-cut', 'glow');
      }, wait: 3200 },
      { line: [24], say: '7 日間は戻る手段を残します：古い db は読み取り専用で残り、変更はそちらへも流れ戻ります。明確な Go / No-Go の数値に基づいてのみ進めます。', run: function (a) {
        var b = B(a);
        b.rm('mg-cut', 'glow');
        b.show('mg-back');
        b.later(500, function () { b.show('mg-moral'); });
      }, wait: 3600 }
    ]
  });

  /* ======================= R2. Outage postmortem: Pebble Pay ======================= */
  var PM_T = { change: 0, impact: 4, alert: 9, ack: 12, rollback: 31, healthy: 33 };   /* minutes after 14:00 */
  var PM_EV = ['change', 'impact', 'alert', 'ack', 'rollback', 'healthy'];
  var PM_LBL = ['LB 変更', 'impact', 'alert', 'ack', 'rollback', 'healthy'];
  var PM_TONE = ['amber', 'red', 'amber', 'blue', 'purple', 'green'];
  var PM_RPM = 1500, PM_SLO = 0.999;
  var PM_BUDGET = 30 * 24 * 60 * (1 - PM_SLO);                  /* 43.2 min a month */
  var PM_TTD = PM_T.alert - PM_T.impact;                         /* 5 */
  var PM_IMP = PM_T.healthy - PM_T.impact;                       /* 29 */
  var PM_FAILED = PM_IMP * PM_RPM;                               /* 43,500 */
  var PM_BURN = Math.round(PM_IMP / PM_BUDGET * 100);            /* 67 */
  var PM_LEFT = (PM_BUDGET - PM_IMP).toFixed(1);                 /* 14.2 */
  if (PM_BUDGET.toFixed(1) !== '43.2' || PM_TTD !== 5 || PM_IMP !== 29 || PM_FAILED !== 43500 || PM_BURN !== 67 || PM_LEFT !== '14.2') throw new Error('cl-outage-postmortem: data');
  var pmX = function (m) { return 60 + m * 17; };
  var PM_AY = 300;
  var PM_WHY = [
    'ユーザーに 503 エラー：ロードバランサーの正常なターゲットが 0 だった。',
    'ヘルスチェックは /healthz を要求したが、アプリは /health しか提供していない。',
    'LB の変更が本番に直行した：ステージングもカナリアもなし。',
    '正常ターゲット数のアラートがなく、原因の特定に時間がかかった。'
  ];
  var PM_ACT = [
    ['正常なターゲットが &lt; 2 でアラート', 'SRE', '11月11日'],
    ['LB 変更にステージング + カナリア', 'プラットフォーム', '11月18日'],
    ['503 用のダッシュボード + ランブック', 'オンコール', '11月18日']
  ];
  var pmArch = 'pm-u pm-lb pm-t0 pm-t1 pm-t2 pm-m';
  var pmWires = 'pm-w0 pm-w1 pm-w2 pm-w3';
  var pmEvent = function (b, k) { b.show('pm-p' + k + ' pm-e' + k); b.flash('pm-p' + k, 'pulse'); };
  var pmTarget = function (b, k, ok) { b.tone('pm-t' + k, ok ? 'green' : 'red'); b.set('pm-t' + k + 's', ok ? '正常' : '404 · 失敗'); };

  S.push({
    level: 'pro', id: 'cl-outage-postmortem', title: 'ケース：障害とポストモーテム', pillar: '運用', file: 'postmortem.py', lang: 'python',
    tag: 'ロードバランサーの小さな変更 1 つで、Pebble Pay が 29 分間停止しました。<b>ブレームレスなポストモーテム</b>は、タイムラインを数値、原因、担当付きの修正に変えます。',
    code: [
      '# Pebble Pay · incident Nov 4 · blameless',
      'T = {             # minutes after 14:00',
      '  "change": 0,    # health check → /healthz',
      '  "impact": 4,    # last healthy target gone',
      '  "alert": 9,     # 5xx > 5% for 5 min',
      '  "ack": 12,      # on-call responds',
      '  "rollback": 31, # change reverted',
      '  "healthy": 33}  # checks pass again',
      'RPM, SLO = 1500, 0.999',
      'budget = 30 * 24 * 60 * (1 - SLO)  # 43.2',
      'ttd = T["alert"] - T["impact"]     # 5',
      'impact = T["healthy"] - T["impact"]  # 29',
      'failed = impact * RPM              # 43,500',
      'burned = impact / budget           # 67%',
      'whys = [',
      '  "503s: LB had 0 healthy targets",',
      '  "check asked /healthz, app has /health",',
      '  "LB change skipped staging + canary",',
      '  "no alert on healthy-target count"]',
      'actions = [  # owners are teams, not people',
      '  ("alert: healthy targets < 2", "SRE"),',
      '  ("staging + canary for LB", "Platform"),',
      '  ("503 dashboard + runbook", "On-call")]'
    ].join('\n'),
    html: svg(
      W('pm-w0', 'M 130 104 L 158 104') +
      range(3).map(function (k) { var y = 63 + k * 46; return W('pm-w' + (k + 1), 'M 390 96 C 410 96, 408 ' + y + ', 428 ' + y); }).join('') +
      '<path id="' + P + 'pm-ax" class="dcl-p-axis dcl-p-off" d="M 50 ' + PM_AY + ' L 750 ' + PM_AY + '"/>') +
      /* --- system --- */
      It('pm-u', 20, 74, '<b>ユーザー</b><small>' + PM_RPM.toLocaleString('en-US') + ' req/min</small>', { w: 110, h: 60, cls: 'dcl-p-box gray hidden' }) +
      It('pm-lb', 160, 44, '<div class="hd">ロードバランサー</div>' +
        '<div class="field"><i>ヘルスチェック</i><b' + hid('pm-lbc') + '>/health</b></div>' +
        '<div class="field"><i>正常なターゲット</i><b' + hid('pm-lbh') + '>3 / 3</b></div>', { w: 230, cls: 'card blue hidden' }) +
      range(3).map(function (k) {
        return It('pm-t' + k, 430, 44 + k * 46, '<b>app-' + (k + 1) + '</b><small' + hid('pm-t' + k + 's') + '>合格</small>', { w: 170, h: 38, cls: 'dcl-p-tg green hidden' });
      }).join('') +
      It('pm-m', 630, 44, '<div class="hd">5xx 率</div><div class="dcl-p-big"' + hid('pm-err') + '>0%</div><small class="dcl-p-sm">全リクエスト中</small>', { w: 150, cls: 'card green hidden' }) +
      /* --- review cards --- */
      It('pm-bud', 520, 40, '<div class="hd">エラーバジェット · SLO 99.9%</div>' +
        '<div class="field"><i>予算 / 月</i><b>' + PM_BUDGET.toFixed(1) + ' 分</b></div>' +
        '<div class="field"><i>今回の障害</i><b>' + PM_IMP + ' 分</b></div>' +
        '<div class="dcl-p-gauge"><i' + hid('pm-g') + ' style="width:0"></i></div>' +
        '<div class="dcl-p-gl"><b>' + PM_BURN + '% 使用</b><span>' + PM_LEFT + ' 分残り</span></div>', { w: 260, cls: 'card red hidden' }) +
      It('pm-why', 20, 34, '<div class="hd">なぜ？ · システムにたどり着くまで問う</div>' +
        PM_WHY.map(function (t, k) { return '<div class="dcl-p-why hidden"' + hid('pm-y' + k) + '><b>' + (k + 1) + '</b><span>' + t + '</span></div>'; }).join(''),
        { w: 480, cls: 'card amber hidden' }) +
      It('pm-act', 20, 40, '<div class="hd">アクションアイテム · 担当 · 期限</div>' +
        PM_ACT.map(function (r, k) { return '<div class="dcl-p-act hidden"' + hid('pm-c' + k) + '><span>' + r[0] + '</span><i>' + r[1] + '</i><b>' + r[2] + '</b></div>'; }).join(''),
        { w: 480, cls: 'card green hidden' }) +
      /* --- timeline --- */
      It('pm-tl', 20, 206, '', { w: 760, h: 182, cls: 'dcl-p-panel hidden' }) +
      It('pm-tlt', 36, 214, 'インシデントのタイムライン · 11月4日', { cls: 'label hidden' }) +
      [0, 10, 20, 30, 40].map(function (m, k) { return It('pm-k' + k, pmX(m) - 24, PM_AY + 10, '14:' + pad2(m), { w: 48, cls: 'dcl-p-tick hidden' }); }).join('') +
      PM_EV.map(function (e, k) {
        var x = pmX(PM_T[e]);
        return It('pm-p' + k, x - 6, PM_AY - 6, '', { w: 12, h: 12, cls: 'dcl-p-pt ' + PM_TONE[k] + ' hidden' }) +
          It('pm-e' + k, x - 40, k % 2 ? 268 : 246, PM_LBL[k], { w: 80, cls: 'dcl-p-ev ' + PM_TONE[k] + ' hidden' });
      }).join('') +
      It('pm-ttd', pmX(PM_T.impact), 332, 'TTD ' + PM_TTD + ' 分', { w: pmX(PM_T.alert) - pmX(PM_T.impact), h: 22, cls: 'dcl-p-band amber hidden' }) +
      It('pm-imp', pmX(PM_T.impact), 358, '影響 ' + PM_IMP + ' 分 · ' + PM_FAILED.toLocaleString('en-US') + ' 件の失敗リクエスト',
        { w: pmX(PM_T.healthy) - pmX(PM_T.impact), h: 24, cls: 'dcl-p-band red hidden' }) +
      moral('pm-moral', 398, 'ブレームレス：同じミスが二度とユーザーに届かないようにシステムを直す'),
    steps: [
      { line: [8], say: 'Pebble Pay のいつもの午後：毎分 ' + PM_RPM.toLocaleString('en-US') + ' 件のリクエストを、ロードバランサーが<b>正常な 3 台</b>のアプリサーバーに送っています。', run: function (a) {
        var b = B(a);
        b.show(pmArch); b.draw(pmWires);
        b.send('pm-u', 'pm-lb', 'GET', 'dcl-p-pk');
        b.later(700, function () { range(3).forEach(function (k) { b.send('pm-lb', 'pm-t' + k, '', 'dcl-p-dot'); }); });
      }, wait: 2600 },
      { line: [0, 1, 2], say: '14:00：インフラ変更で、ロードバランサーのヘルスチェックのパスが <code>/healthz</code> に設定されます。アプリは <code>/health</code> にしか応答しません。', run: function (a) {
        var b = B(a);
        b.show('pm-tl pm-tlt ' + keys('pm-k', 5)); a.rm(q('pm-ax'), 'dcl-p-off');
        pmEvent(b, 0);
        b.set('pm-lbc', '/healthz'); b.tone('pm-lbc', 'amber'); b.add('pm-lb', 'glow');
      }, wait: 2800 },
      { line: [3], say: '各サーバーはチェックに失敗して外されます。14:04 には<b>正常なターゲットが 0</b> になり、すべてのリクエストが 503 になります。', run: function (a) {
        var b = B(a);
        b.rm('pm-lb', 'glow');
        range(3).forEach(function (k) { b.later(k * 400, function () { pmTarget(b, k, false); b.set('pm-lbh', (2 - k) + ' / 3'); }); });
        b.later(1200, function () {
          b.tone('pm-lbh', 'red'); b.set('pm-err', '100%'); b.tone('pm-m', 'red');
          pmEvent(b, 1);
          b.send('pm-lb', 'pm-u', '503', 'bad');
        });
      }, wait: 3200 },
      { line: [4, 10], say: 'アラートは 5xx が 5% を超えた状態が 5 分続くのを待つため、14:09 に発火します。<b>検知までの時間： ' + PM_TTD + ' 分。</b>', run: function (a) {
        var b = B(a);
        pmEvent(b, 2);
        b.show('pm-ttd'); b.flash('pm-m', 'shake');
      }, wait: 2800 },
      { line: [5, 6, 7, 11, 12], say: 'オンコール担当はまずデータベースを疑います。14:31 に変更をロールバックし、14:33 にチェックが通ります。影響は <b>' + PM_IMP + ' 分</b>、失敗したリクエストは ' + PM_FAILED.toLocaleString('en-US') + ' 件です。', run: function (a) {
        var b = B(a);
        pmEvent(b, 3);
        b.later(500, function () {
          pmEvent(b, 4);
          b.set('pm-lbc', '/health'); b.tone('pm-lbc', 'green');
        });
        b.later(1000, function () {
          range(3).forEach(function (k) { pmTarget(b, k, true); });
          b.set('pm-lbh', '3 / 3'); b.tone('pm-lbh', 'green');
          b.set('pm-err', '0%'); b.tone('pm-m', 'green');
          pmEvent(b, 5); b.show('pm-imp');
        });
      }, wait: 3600 },
      { line: [8, 9, 13], say: '月間 99.9% の SLO で許される障害は ' + PM_BUDGET.toFixed(1) + ' 分です。今回の障害 1 回でその <b>' + PM_BURN + '%</b> を使い、今月の残りは ' + PM_LEFT + ' 分です。', run: function (a) {
        var b = B(a);
        b.hide(pmArch); b.undraw(pmWires);
        b.show('pm-bud');
        b.css('pm-g', 'width', PM_BURN + '%');
      }, wait: 3200 },
      { line: [14, 15, 16, 17, 18], say: 'システムで変えられるものにたどり着くまで<b>なぜ</b>を問います。根本原因は安全網の欠如であり、変更した人ではありません。', run: function (a) {
        var b = B(a);
        b.show('pm-why');
        PM_WHY.forEach(function (t, k) { b.later(k * 350, function () { b.show('pm-y' + k); }); });
      }, wait: 3600 },
      { line: [19, 20, 21, 22], say: '各原因には、担当チームと期限付きの<b>アクションアイテム</b>を設けます。どの修正も、ミスを不可能にするか早期に捕まえるものです。原因として個人の名前は挙げません。', run: function (a) {
        var b = B(a);
        b.hide('pm-why'); b.show('pm-act');
        PM_ACT.forEach(function (r, k) { b.later(k * 300, function () { b.show('pm-c' + k); }); });
      }, wait: 3200 },
      { say: '数値（TTD、影響、予算）はどれだけ深刻だったかを示し、修正は次の障害を短く、または起こり得ないものにします。', run: function (a) {
        B(a).show('pm-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= R3. Multi-account landing zone: Lumen Health ======================= */
  var MA_OU = [
    { n: 'security', t: 'green', acc: [['log-archive', 700], ['audit', 150]] },
    { n: 'infrastructure', t: 'purple', acc: [['network', 1600]] },
    { n: 'workloads', t: 'blue', acc: [['app-prod', 9800], ['app-staging', 2100], ['app-dev', 3400]] },
    { n: 'sandbox', t: 'amber', acc: [['sbx-ana', 180], ['sbx-ken', 230]] }
  ];
  var MA_SBX = 200;
  var MA_OUSUM = MA_OU.map(function (o) { return o.acc.reduce(function (s, x) { return s + x[1]; }, 0); });
  var MA_TOTAL = MA_OUSUM.reduce(function (s, v) { return s + v; }, 0);
  var MA_OVER = MA_OU[3].acc.filter(function (x) { return x[1] > MA_SBX; }).length;
  if (MA_OUSUM.join() !== '850,1600,15300,410' || MA_TOTAL !== 18160 || MA_OVER !== 1) throw new Error('cl-multi-account: data');
  var maX = function (c) { return 20 + c * 195; };
  var maAcc = function (c, j) { return 'ma-a' + c + j; };
  var MA_ONE = [
    ['本番データベース', '顧客データ', 'blue'], ['本番アプリ', '稼働中', 'blue'], ['監査ログ', '誰が何をしたか', 'green'],
    ['開発用 VM', '実験', 'gray'], ['クリーンアップスクリプト', 'テストテーブルを削除', 'amber'], ['sandbox', '誰でも、何でも', 'gray']
  ];
  var MA_GR = ['監査ログの停止 · 全体', 'eu-1、eu-2 以外のリージョンの使用', 'app-prod でストレージを公開'];
  /* request: who, what, verdict, tone, account [ou, index], guardrail row or -1 */
  var MA_REQ = [
    ['admin @ app-dev', '監査ログを停止', 'DENIED · ガードレールはどのロールより優先', 'red', [2, 2], 0],
    ['admin @ app-staging', 'us-3 で VM を起動', 'DENIED · 許可されていないリージョン', 'red', [2, 1], 1],
    ['admin @ app-prod', 'バケットを公開', 'DENIED · app-prod のガードレール', 'red', [2, 0], 2],
    ['developer @ app-prod', 'orders テーブルを削除', 'DENIED · 開発者は本番で読み取り専用', 'red', [2, 0], -1],
    ['developer @ app-dev', 'テストテーブルを削除', 'ALLOWED · 影響は app-dev だけ', 'green', [2, 2], -1]
  ];
  var maTree = 'ma-root ' + keys('ma-u', 4);
  var maOne = 'ma-one ma-risk ' + keys('ma-o', 6);
  var maReq = function (b, r) {
    var R = MA_REQ[r], acc = maAcc(R[4][0], R[4][1]);
    b.show('ma-q');
    b.set('ma-qw', R[0]); b.set('ma-qa', R[1]);
    b.text('ma-qv', '…'); b.tone('ma-qv', 'gray');
    MA_GR.forEach(function (g, k) { b.rm('ma-g' + k, 'glow'); });
    b.send(acc, R[5] >= 0 ? 'ma-root' : 'ma-q', R[1], 'dcl-p-pk');
    b.later(700, function () {
      b.set('ma-qv', R[2]); b.tone('ma-qv', R[3]);
      if (R[5] >= 0) b.add('ma-g' + R[5], 'glow');
    });
  };

  S.push({
    level: 'pro', id: 'cl-multi-account', title: 'ケース：多数のアカウント、1 つの組織', pillar: 'ガバナンス', file: 'org.yaml', lang: 'yaml',
    tag: 'Lumen Health は、混み合った 1 つのクラウドアカウントを小さなアカウントの<b>組織</b>に分割します：ガードレールは最上位で一度だけ設定し、サインインは 1 回、請求は 1 つでチームごとに分けます。',
    code: [
      '# Lumen Health · one org, many accounts',
      'units:',
      '  security:          # security team only',
      '    - log-archive    # audit logs, write-once',
      '    - audit          # reads every account',
      '  infrastructure:',
      '    - network        # shared network, DNS',
      '  workloads:',
      '    - app-prod',
      '    - app-staging',
      '    - app-dev',
      '  sandbox:           # $200 budget alert each',
      '    - sbx-ana',
      '    - sbx-ken',
      'guardrails:          # apply to all below',
      '  - deny: stop-audit-logging  # even admins',
      '  - deny: regions-outside [eu-1, eu-2]',
      '  - deny: public-storage',
      '    on: [app-prod]',
      'access:              # one sign-in (SSO)',
      '  developers:',
      '    app-dev: admin',
      '    app-prod: read-only',
      'billing: per-account # one invoice, split'
    ].join('\n'),
    html: svg(
      range(4).map(function (c) { var cx = maX(c) + 87; return W('ma-w' + c, 'M 400 80 C 400 94, ' + cx + ' 88, ' + cx + ' 102'); }).join('')) +
      /* --- before: one account --- */
      It('ma-one', 20, 36, '<span class="region-l">1 つのアカウント · lumen-main · 全員が管理者</span>', { w: 760, h: 222, cls: 'region hidden' }) +
      MA_ONE.map(function (o, k) {
        return It('ma-o' + k, 44 + (k % 3) * 248, 76 + Math.floor(k / 3) * 86, '<b>' + o[0] + '</b><small' + hid('ma-o' + k + 's') + '>' + o[1] + '</small>',
          { w: 216, h: 62, cls: 'dcl-p-box ' + o[2] + ' hidden' });
      }).join('') +
      It('ma-risk', 20, 272, '<div class="hd">1 アカウント = 1 つの影響範囲</div><div class="dcl-p-tiles">' +
        '<div class="dcl-p-tile">開発のミスが本番に及ぶ</div><div class="dcl-p-tile">漏れたキー 1 つですべてが開く</div>' +
        '<div class="dcl-p-tile">請求は 1 つ：誰が使った ' + money(MA_TOTAL) + '?</div></div>', { w: 760, cls: 'card red hidden' }) +
      /* --- after: organization --- */
      It('ma-root', 300, 36, '<b>組織 · lumen</b><small>ルート · ガードレールはここに置く</small>', { w: 200, h: 44, cls: 'dcl-p-box gray hidden' }) +
      MA_OU.map(function (o, c) {
        return It('ma-u' + c, maX(c), 104, '<span class="region-l">' + o.n + '</span>', { w: 175, h: 156, cls: 'region dcl-p-ou hidden' }) +
          o.acc.map(function (x, j) {
            return It(maAcc(c, j), maX(c) + 10, 136 + j * 38, '<b>' + x[0] + '</b><span class="dcl-p-cost dcl-p-off"' + hid(maAcc(c, j) + 'c') + '>' + money(x[1]) + '</span>',
              { w: 155, h: 32, cls: 'dcl-p-acc ' + o.t + ' hidden' });
          }).join('');
      }).join('') +
      It('ma-g', 20, 272, '<div class="hd">ガードレール · 拒否をルートで一度だけ設定</div>' +
        MA_GR.map(function (g, k) { return '<div class="dcl-p-gr hidden"' + hid('ma-g' + k) + '><b>✗</b><span>' + g + '</span></div>'; }).join(''),
        { w: 370, cls: 'card red hidden' }) +
      It('ma-q', 410, 272, '<div class="hd">リクエスト</div>' +
        '<div class="field"><i' + hid('ma-qw') + '>–</i><b' + hid('ma-qa') + '>–</b></div>' +
        '<div class="dcl-p-verdict gray"' + hid('ma-qv') + '>…</div>', { w: 370, cls: 'card blue hidden' }) +
      It('ma-bill', 20, 272, '<div class="hd">請求は 1 つ · アカウント別に分割</div><div class="dcl-p-kpis">' +
        MA_OU.map(function (o, c) { return '<div class="dcl-p-kpi ' + o.t + '"><i>' + o.n + '</i><b>' + money(MA_OUSUM[c]) + '</b></div>'; }).join('') +
        '<div class="dcl-p-kpi dcl-p-sum"><i>合計</i><b>' + money(MA_TOTAL) + '</b></div></div>' +
        '<div class="dcl-p-note">sbx-ken spent ' + money(MA_OU[3].acc[1][1]) + '、予算 ' + money(MA_SBX) + ' を超過：所有者にアラートが送られます。</div>',
        { w: 760, cls: 'card gray hidden' }) +
      moral('ma-moral', 398, 'アカウントを分けると被害を抑えられる。最上位のガードレールは下位で無効にできない'),
    steps: [
      { line: [0], say: '現在、Lumen Health はすべてを<b>1 つのアカウント</b>で運用しています。開発向けのクリーンアップスクリプトが<b>本番</b>の orders テーブルを削除します。止めるものは何もありませんでした。', run: function (a) {
        var b = B(a);
        b.show('ma-one'); MA_ONE.forEach(function (o, k) { b.later(k * 100, function () { b.show('ma-o' + k); }); });
        b.later(700, function () { b.send('ma-o4', 'ma-o0', 'DROP orders', 'bad'); });
        b.later(1400, function () { b.tone('ma-o0', 'red'); b.set('ma-o0s', 'orders テーブル消失'); b.show('ma-risk'); });
      }, wait: 3400 },
      { line: [1], say: '解決策：多数の小さなアカウントをユニットにまとめた<b>組織</b>です。各アカウントはそれ自体が壁であり、独自のリソース、上限、請求を持ちます。', run: function (a) {
        var b = B(a);
        b.hide(maOne);
        b.show(maTree); b.draw(keys('ma-w', 4));
      }, wait: 2800 },
      { line: [2, 3, 4], say: '<b>セキュリティ</b>ユニットには、ほかの誰も書き込みも削除もできないログアーカイブと、ほかのすべてのアカウントを読める監査アカウントがあります。', run: function (a) {
        var b = B(a);
        b.show(maAcc(0, 0) + ' ' + maAcc(0, 1)); b.add('ma-u0', 'dcl-p-hot');
      }, wait: 2800 },
      { line: [5, 6, 7, 8, 9, 10, 11, 12, 13], say: '共有ネットワークは 1 つのアカウントに置き、本番、ステージング、開発はそれぞれ<b>専用の</b>アカウントに置きます。実験用のサンドボックスには予算アラートを付けます。', run: function (a) {
        var b = B(a);
        b.rm('ma-u0', 'dcl-p-hot');
        [1, 2, 3].forEach(function (c, n) {
          b.later(n * 300, function () { MA_OU[c].acc.forEach(function (x, j) { b.show(maAcc(c, j)); }); });
        });
      }, wait: 3000 },
      { line: [14, 15], say: 'ルートの<b>ガードレール</b>は、その下のすべてのアカウントに適用されます。app-dev の管理者でも監査ログを止められません。', run: function (a) {
        var b = B(a);
        b.show('ma-g ma-g0');
        maReq(b, 0);
      }, wait: 3000 },
      { line: [16], say: '許可されるリージョンは 2 つだけです（データは EU 内に置く必要があります）。us-3 の VM は、ロールが何を許可していても拒否されます。', run: function (a) {
        var b = B(a);
        b.show('ma-g1');
        maReq(b, 1);
      }, wait: 2800 },
      { line: [17, 18], say: 'ガードレールは 1 つのアカウントだけを対象にもできます：<b>app-prod</b> では、どのストレージも決して公開できません。', run: function (a) {
        var b = B(a);
        b.show('ma-g2');
        maReq(b, 2);
      }, wait: 2800 },
      { line: [19, 20, 21, 22], say: '利用者は一度サインインし、<b>アカウントごとのロール</b>を受け取ります。ステップ 1 の開発用スクリプトは本番では無害になり、開発環境でも開発環境しか壊せません。', run: function (a) {
        var b = B(a);
        maReq(b, 3);
        b.later(1600, function () { maReq(b, 4); });
      }, wait: 4200 },
      { line: [23], say: '請求は 1 つで、アカウント別に分けられます：workloads のコストは ' + money(MA_OUSUM[2]) + ' / ' + money(MA_TOTAL) + '、予算 ' + money(MA_SBX) + ' を超えたサンドボックスはアラートを出します。', run: function (a) {
        var b = B(a);
        b.hide('ma-g ma-q');
        b.show('ma-bill');
        MA_OU.forEach(function (o, c) { o.acc.forEach(function (x, j) { b.rm(maAcc(c, j) + 'c', 'dcl-p-off'); }); });
        b.tone(maAcc(3, 1), 'red');
      }, wait: 3200 },
      { say: 'アカウントはクラウドが提供する最も強い壁です。本番、チーム、実験を分けるのに使いましょう。', run: function (a) {
        B(a).show('ma-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= R4. Finding waste in a cloud bill: Kumo Mart ======================= */
  /* name, team tag today (null = untagged), owner found from creation logs (null = nobody), $ / month, requests in 30 days */
  var CO = [
    ['shop-web', 'shop', 'shop', 9800, 4.1e6],
    ['shop-db', 'shop', 'shop', 7200, 4.1e6],
    ['search', null, 'search', 6400, 2.2e6],
    ['analytics', null, 'data', 6000, 9e3],
    ['old-staging', null, 'shop', 3100, 0],
    ['load-test', null, 'search', 2400, 0],
    ['cdn-egress', 'shop', 'shop', 3900, 3.8e6],
    ['disks-x7', null, null, 1200, 0]
  ];
  var CO_TEAMS = ['shop', 'search', 'data'];
  var CO_TTONE = { shop: 'blue', search: 'purple', data: 'green' };
  var coSum = function (f) { return CO.reduce(function (s, r) { return s + (f(r) ? r[3] : 0); }, 0); };
  var CO_BILL = coSum(function () { return true; });
  var CO_TAGGED = coSum(function (r) { return r[1]; });
  var CO_OWNED = coSum(function (r) { return r[2]; });
  var CO_TEAM = CO_TEAMS.map(function (t) { return coSum(function (r) { return r[2] === t; }); });
  var CO_NOBODY = CO_BILL - CO_OWNED;
  var CO_IDLE = coSum(function (r) { return r[4] === 0; });
  var CO_ORDERS = 200000, CO_NEXT = [46000, 260000];           /* next month: bill, orders */
  var coUnit = function (bill, orders) { return bill / orders; };
  var CO_PER_TB = 5, CO_SCAN = 1000, CO_PART = 0.30;             /* serverless query: $ per TB scanned */
  var CO_CLUSTER = CO[3][3];
  var CO_SERVERLESS = CO_PER_TB * CO_SCAN;
  var CO_BREAK = CO_CLUSTER / CO_PER_TB;
  var CO_PARTED = Math.round(CO_PER_TB * CO_SCAN * CO_PART);
  var CO_SAVED = CO_IDLE + CO_CLUSTER - CO_PARTED;
  var CO_NEW = CO_BILL - CO_SAVED;
  var pct = function (v) { return Math.round(v * 100) + '%'; };
  var usd = function (v, d) { return '$' + v.toFixed(d); };
  if (CO_BILL !== 40000 || CO_TAGGED !== 20900 || pct(CO_TAGGED / CO_BILL) !== '52%' || CO_TEAM.join() !== '24000,8800,6000' ||
      CO_NOBODY !== 1200 || pct(CO_OWNED / CO_BILL) !== '97%' || CO_IDLE !== 6700 || usd(coUnit(CO_BILL, CO_ORDERS), 2) !== '$0.20' ||
      usd(coUnit(CO_NEXT[0], CO_NEXT[1]), 3) !== '$0.177' || CO_SERVERLESS !== 5000 || CO_BREAK !== 1200 || CO_PARTED !== 1500 ||
      CO_SAVED !== 11200 || CO_NEW !== 28800 || usd(coUnit(CO_NEW, CO_ORDERS), 3) !== '$0.144') throw new Error('cl-cost-optimisation: data');
  var CO_ROWS = keys('co-r', CO.length);
  var coRow = function (r, k) {
    return It('co-r' + k, 20, 62 + k * 36,
      '<b class="dcl-p-nm">' + r[0] + '</b><span class="dcl-p-st"' + hid('co-r' + k + 't') + '>' + (r[1] || '?') + '</span>' +
      '<span class="dcl-p-num dcl-p-usd">' + money(r[3]) + '</span><span class="dcl-p-st dcl-p-use"' + hid('co-r' + k + 'u') + '>–</span>',
      { w: 470, h: 30, cls: 'dcl-p-row gray hidden' });
  };
  var coTeamRow = function (k, label, v, t) {
    return '<div class="dcl-p-br ' + t + ' hidden"' + hid('co-m' + k) + '><i>' + label + '</i><span class="dcl-p-trk"><i style="width:' +
      (v / CO_TEAM[0] * 100).toFixed(1) + '%"></i></span><b>' + money(v) + '</b></div>';
  };
  var coBar = function (k, label, v, t) {
    return '<div class="dcl-p-lat ' + t + ' hidden"' + hid('co-d' + k) + '><i>' + label + '</i><span class="dcl-p-trk"><i style="width:' +
      (v / CO_CLUSTER * 100).toFixed(1) + '%"></i></span><b>' + money(v) + '</b></div>';
  };
  var coCards = 'co-tag co-idle co-unit co-dec co-sum';
  var coCard = function (b, k) { b.hide(coCards); b.show(k); };

  S.push({
    level: 'pro', id: 'cl-cost-optimisation', title: 'ケース：クラウド請求の無駄を見つける', pillar: 'FinOps', file: 'bill_audit.py', lang: 'python',
    tag: 'Kumo Mart の請求は月 ' + money(CO_BILL) + ' で、誰が使っているのか誰も知りません。すべてのドルに<b>持ち主</b>を付け、<b>アイドル</b>なものを見つけ、<b>注文あたりのコスト</b>を追跡し、損益分岐点で判断します。',
    code: [
      '# Kumo Mart · where does $40,000 go?',
      'RES = [  # name, team tag, $/month, req 30d',
      '  ("shop-web", "shop", 9800, 4.1e6),',
      '  ("shop-db", "shop", 7200, 4.1e6),',
      '  ("search", None, 6400, 2.2e6),',
      '  ("analytics", None, 6000, 9e3),',
      '  ("old-staging", None, 3100, 0),',
      '  ("load-test", None, 2400, 0),',
      '  ("cdn-egress", "shop", 3900, 3.8e6),',
      '  ("disks-x7", None, 1200, 0)]',
      'tagged = sum(c for n, t, c, r in RES if t)',
      'print(tagged / 40000)        # 0.52',
      'idle = sum(c for *_, c, r in RES if r == 0)',
      'print(idle)                  # 6700',
      'ORDERS = 200_000',
      'print(40000 / ORDERS)        # $0.20/order',
      'PER_TB, SCAN_TB = 5, 1000    # pay per scan',
      'cluster = 6000               # always on',
      'serverless = PER_TB * SCAN_TB     # 5000',
      'break_even = cluster / PER_TB     # 1200',
      'parted = PER_TB * SCAN_TB * 0.30  # 1500',
      'saved = idle + cluster - parted   # 11200',
      'print((40000 - saved) / ORDERS)  # $0.144'
    ].join('\n'),
    html: svg() +
      It('co-hdr', 20, 36, '<b class="dcl-p-nm">リソース</b><span class="dcl-p-st">チーム</span><span class="dcl-p-num dcl-p-usd">$ / 月</span>' +
        '<span class="dcl-p-st dcl-p-use">利用 · 30 日</span>', { w: 470, h: 22, cls: 'dcl-p-row dcl-p-head hidden' }) +
      CO.map(coRow).join('') +
      It('co-tot', 20, 356, '<b class="dcl-p-nm">合計</b><span class="dcl-p-num dcl-p-usd"' + hid('co-totv') + '>' + money(CO_BILL) + '</span>',
        { w: 470, h: 30, cls: 'dcl-p-row dcl-p-total hidden' }) +
      It('co-tag', 510, 36, '<div class="hd">持ち主のいる支出</div>' +
        '<div class="dcl-p-gauge"><i' + hid('co-tg') + ' style="width:0"></i></div>' +
        '<div class="dcl-p-gl"><b' + hid('co-tgv') + '>–</b><span' + hid('co-tgn') + '>–</span></div>' +
        CO_TEAMS.map(function (t, k) { return coTeamRow(k, t, CO_TEAM[k], CO_TTONE[t]); }).join('') +
        coTeamRow(3, '担当なし', CO_NOBODY, 'red'), { w: 270, cls: 'card amber hidden' }) +
      It('co-idle', 510, 36, '<div class="hd">30 日間トラフィックなし</div>' +
        CO.filter(function (r) { return r[4] === 0; }).map(function (r) {
          return '<div class="dcl-p-rb"><i>' + r[0] + '</i><span>' + (r[2] || '持ち主なし') + '</span><b>' + money(r[3]) + '</b></div>';
        }).join('') +
        '<div class="dcl-p-rb dcl-p-tot red"><i></i><span>見つかった無駄</span><b>' + money(CO_IDLE) + '</b></div>' +
        '<div class="dcl-p-note">持ち主には 14 日間の異議申し立て期間があり、その後削除されます。</div>', { w: 270, cls: 'card red hidden' }) +
      It('co-unit', 510, 36, '<div class="hd">単位コスト</div><div class="dcl-p-big">' + usd(coUnit(CO_BILL, CO_ORDERS), 2) + '</div>' +
        '<small class="dcl-p-sm">注文あたり · ' + money(CO_BILL) + ' / ' + CO_ORDERS.toLocaleString('en-US') + '</small>' +
        '<div class="dcl-p-li hidden"' + hid('co-u1') + '>来月：請求 ' + money(CO_NEXT[0]) + ' (+' + pct(CO_NEXT[0] / CO_BILL - 1) + ')</div>' +
        '<div class="dcl-p-li hidden"' + hid('co-u2') + '>注文 ' + CO_NEXT[1].toLocaleString('en-US') + ' (+' + pct(CO_NEXT[1] / CO_ORDERS - 1) + ')</div>' +
        '<div class="dcl-p-rb dcl-p-tot green hidden"' + hid('co-u3') + '><i>注文あたり</i><span>健全な成長</span><b>' + usd(coUnit(CO_NEXT[0], CO_NEXT[1]), 3) + '</b></div>',
        { w: 270, cls: 'card blue hidden' }) +
      It('co-dec', 510, 36, '<div class="hd">分析 · どのエンジン？</div>' +
        coBar(0, 'クラスター', CO_CLUSTER, 'gray') + coBar(1, CO_SCAN + ' TB', CO_SERVERLESS, 'amber') + coBar(2, (CO_SCAN * CO_PART) + ' TB', CO_PARTED, 'green') +
        '<div class="dcl-p-note hidden"' + hid('co-be') + '>損益分岐点：月 ' + CO_BREAK.toLocaleString('en-US') + ' TB。これを超えるとクラスターのほうが安くなります。</div>' +
        '<div class="dcl-p-note hidden"' + hid('co-pt') + '>日付でパーティション分割し、クエリが読むのをデータの ' + pct(CO_PART) + ' にします。クエリごとにスキャン上限を設けます。</div>',
        { w: 270, cls: 'card purple hidden' }) +
      It('co-sum', 510, 36, '<div class="hd">月あたりの結果</div>' +
        '<div class="field"><i>アイドル削除</i><b>−' + money(CO_IDLE) + '</b></div>' +
        '<div class="field"><i>分析</i><b>−' + money(CO_CLUSTER - CO_PARTED) + '</b></div>' +
        '<div class="field"><i>新しい請求額</i><b>' + money(CO_NEW) + '</b></div>' +
        '<div class="field"><i>注文あたり</i><b>' + usd(coUnit(CO_NEW, CO_ORDERS), 3) + '</b></div>', { w: 270, cls: 'card green hidden' }) +
      moral('co-moral', 400, 'すべてのドルに持ち主を付け、注文あたりのコストを測り、損益分岐点で判断する'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], say: 'Kumo Mart は月 <b>' + money(CO_BILL) + '</b> を支払っています。リソース別の請求では、各行の持ち主も、使われているかどうかも分かりません。', run: function (a) {
        var b = B(a);
        b.show('co-hdr co-tot');
        CO.forEach(function (r, k) { b.later(k * 110, function () { b.show('co-r' + k); }); });
      }, wait: 2800 },
      { line: [10, 11], say: '<b>' + pct(CO_TAGGED / CO_BILL) + '</b> の支出にしかチームタグが付いていません。月 ' + money(CO_BILL - CO_TAGGED) + ' 分は、問い合わせる持ち主がいません。', run: function (a) {
        var b = B(a);
        coCard(b, 'co-tag');
        b.css('co-tg', 'width', pct(CO_TAGGED / CO_BILL)); b.text('co-tgv', pct(CO_TAGGED / CO_BILL) + ' タグ付き'); b.text('co-tgn', money(CO_BILL - CO_TAGGED) + ' 不明');
        CO.forEach(function (r, k) { b.tone('co-r' + k + 't', r[1] ? CO_TTONE[r[1]] : 'amber'); });
      }, wait: 2800 },
      { line: [1], say: 'タグポリシーでタグのない新規リソースをブロックし、作成ログから既存リソースの持ち主を特定します。これで ' + pct(CO_OWNED / CO_BILL) + ' に持ち主が付きました。shop の支出は ' + money(CO_TEAM[0]) + '.', run: function (a) {
        var b = B(a);
        coCard(b, 'co-tag');
        CO.forEach(function (r, k) {
          if (!r[1]) b.later(k * 80, function () { b.set('co-r' + k + 't', r[2] || 'なし'); b.tone('co-r' + k + 't', r[2] ? CO_TTONE[r[2]] : 'red'); });
        });
        b.later(700, function () {
          b.css('co-tg', 'width', pct(CO_OWNED / CO_BILL)); b.text('co-tgv', pct(CO_OWNED / CO_BILL) + ' 担当あり'); b.text('co-tgn', money(CO_NOBODY) + ' 担当なし');
          b.show(keys('co-m', 4)); b.tone('co-tag', 'green');
        });
      }, wait: 3200 },
      { line: [12, 13], say: '請求をトラフィックと結合します：30 日間で<b>リクエストが 0</b> のリソースが 3 つありました。古いステージング、忘れられた負荷テスト、未接続のディスク 7 台：<b>' + money(CO_IDLE) + '</b>.', run: function (a) {
        var b = B(a);
        coCard(b, 'co-idle');
        CO.forEach(function (r, k) {
          b.text('co-r' + k + 'u', r[4] ? '使用中' : '0 req'); b.tone('co-r' + k + 'u', r[4] ? 'green' : 'red');
          if (!r[4]) b.tone('co-r' + k, 'red');
        });
      }, wait: 3000 },
      { line: [14, 15], say: '追跡すべき数値は<b>注文あたりのコスト</b>です： ' + money(CO_BILL) + ' ÷ ' + CO_ORDERS.toLocaleString('en-US') + ' 件の注文 = <b>' + usd(coUnit(CO_BILL, CO_ORDERS), 2) + '</b>.', run: function (a) {
        var b = B(a);
        coCard(b, 'co-unit');
        CO.forEach(function (r, k) { if (!r[4]) b.add('co-r' + k, 'dim'); });
        b.set('co-totv', money(CO_BILL - CO_IDLE) + ' （整理後）');
      }, wait: 2800 },
      { line: [14, 15], say: '来月、請求は ' + pct(CO_NEXT[0] / CO_BILL - 1) + '増えますが、注文は ' + pct(CO_NEXT[1] / CO_ORDERS - 1) + '増えます。注文あたりのコストは<b>下がって</b> ' + usd(coUnit(CO_NEXT[0], CO_NEXT[1]), 3) + '：これは無駄ではなく、健全な成長です。', run: function (a) {
        var b = B(a);
        coCard(b, 'co-unit');
        b.show('co-u1'); b.later(400, function () { b.show('co-u2'); }); b.later(800, function () { b.show('co-u3'); });
      }, wait: 3200 },
      { line: [16, 17, 18, 19], say: 'データチームの常時稼働クラスターの費用は ' + money(CO_CLUSTER) + '。スキャン量課金のクエリサービスなら $' + CO_PER_TB + '/TB で ' + CO_SCAN + ' TB の費用は ' + money(CO_SERVERLESS) + '。損益分岐点：<b>' + CO_BREAK + ' TB</b>。', run: function (a) {
        var b = B(a);
        coCard(b, 'co-dec');
        b.rm(CO_ROWS, 'glow'); b.add('co-r3', 'glow');
        b.show('co-d0'); b.later(350, function () { b.show('co-d1'); }); b.later(700, function () { b.show('co-be'); });
      }, wait: 3400 },
      { line: [20], say: 'データを日付でパーティション分割すると、ほとんどのクエリが読むのはその ' + pct(CO_PART) + ' だけになります：<b>' + money(CO_PARTED) + '</b>。スキャン量課金を選ぶ代償は、最初のクエリが遅いことと、使うほど請求が増えることです。だからスキャン上限を設けます。', run: function (a) {
        var b = B(a);
        coCard(b, 'co-dec');
        b.show('co-d0 co-d1 co-be co-d2 co-pt');
      }, wait: 3600 },
      { line: [21, 22], say: '結果：<b>' + money(CO_SAVED) + '</b> を毎月節約。請求は ' + money(CO_NEW) + 'に下がり、注文 1 件あたりのコストは <b>' + usd(coUnit(CO_NEW, CO_ORDERS), 3) + '</b> になります。元のスコアは ' + usd(coUnit(CO_BILL, CO_ORDERS), 2) + '.', run: function (a) {
        var b = B(a);
        b.rm(CO_ROWS, 'glow');
        coCard(b, 'co-sum'); b.add('co-sum', 'glow');
        b.set('co-totv', money(CO_NEW));
      }, wait: 3200 },
      { say: '無駄は、誰も持ち主のいない行に潜んでいます。タグ、トラフィック、注文あたりのコストが、どこを見るべきかを教えてくれます。', run: function (a) {
        var b = B(a);
        b.rm('co-sum', 'glow'); b.show('co-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cl-migration-case': {
      facts: [
        ['6 つの R', 'retire（廃止）、retain（保持）、repurchase（SaaS への再購入）、rehost（リフトアンドシフト）、replatform（マネージド DB などの小さな変更）、refactor（再設計）'],
        ['ディスカバリー', '何かを選ぶ前に、すべてのアプリについて、ユーザー、持ち主、データサイズ、通信先を棚卸しする'],
        ['移行グループ', '1 リクエストで何度も呼び合うアプリは同じウェーブで移す。そうしないとレイテンシが爆発する'],
        ['カットオーバー（切り替え）', 'データは早めにコピーして変更を複製し、DNS TTL を事前に下げる。停止時間 ≈ 凍結 + 最終同期 + DNS 切り替え']
      ],
      pitfalls: [
        '移行中にすべてをリファクタリングすること：大きな変更が 2 つ同時に起き、どちらが壊したのか誰にも分からない。',
        '1 ページで何度も呼び出すアプリより先にデータベースを移すこと：すべてのクエリが WAN を越えることになる。',
        'ロールバック計画がないこと：書き込みがクラウドにしか届かなくなったら、逆方向に複製しない限り戻る道はない。'
      ],
      uses: [
        'データセンターの賃貸契約が終わり、何百ものアプリを期限までに移す必要がある。',
        'ディスカバリーで見つかった古いアプリの廃止。範囲が 10〜20% 減ることが多い。',
        'ウェーブ計画：まずは簡単で低リスクのアプリでチームを慣らし、重要なシステムは後に回す。'
      ],
      interview: [
        { q: 'リファクタリングではなくリホストを選ぶのはどんなときですか？', a: '時間が限られているとき、またはアプリが今のままで問題なく動くときです。リホストなら低リスクで素早くデータセンターから出られます。クラウドで動いて測定できるようになってから、1 つずつリファクタリングします。' },
        { q: '大きなデータベースを移すとき、停止時間をどう短くしますか？', a: '切り替えのずっと前にコピーし、継続的なレプリケーションで同期を保ち、1 日前に DNS TTL を下げます。そのうえで書き込みを凍結し、最後の変更を同期させ、件数を確認して切り替えます。停止時間は、フルコピーにかかる何時間ではなく数分になります。' },
        { q: 'Go / No-Go の判断には何を含めますか？', a: '事前に合意した明確な数値です：エラー率、p95 レイテンシ、毎分の注文数などの主要なビジネス指標、行数などのデータチェック。どれか 1 つでも上限を外れたらロールバックします。' }
      ]
    },
    'cl-outage-postmortem': {
      facts: [
        ['ブレームレス', '誰がミスしたかではなく、システムの何がミスを許したかを問う。恐れがなければ、人はより多くを共有する'],
        ['TTD / TTM', '検知までの時間（影響開始 → アラート）と緩和までの時間（影響開始 → ユーザーが再び正常に）。インシデントをまたいで追跡する'],
        ['エラーバジェット', '(1 − SLO) × 期間：30 日の 99.9% なら 43.2 分。残りが少なくなったら、リスクの高い変更を減らす'],
        ['アクションアイテム', 'それぞれに担当チームと期限があり、完了まで追跡する。ミスを不可能にする修正を優先する']
      ],
      pitfalls: [
        '「ヒューマンエラー」で止まること：本当の問題は、なぜ 1 人の変更が一度に全ユーザーに届き得たのかである。',
        '担当者や期限のないアクションアイテム：同じ障害が次の四半期に戻ってくる。',
        '長い待ち時間（5 分）のある症状だけでアラートし、正常ターゲット数のような単純な原因では一度もアラートしないこと。'
      ],
      uses: [
        'ユーザーに影響したすべてのインシデントの後、そして運よく捕まったニアミスの後。',
        'レビューを広く共有し、ほかのチームも同じ障害パターンから学べるようにする。',
        'エラーバジェットの消費をもとに、機能のリリースを続けるか信頼性に集中するかを決める。'
      ],
      interview: [
        { q: 'ポストモーテムを「ブレームレス」にするものは何ですか？', a: '人は知っていた範囲で合理的に行動したと仮定し、ミスを通してしまったツール、テスト、アラート、プロセスの穴を探すことです。名前を挙げるのはシステムとチームであり、犯人ではありません。' },
        { q: 'この障害の検知までの時間を、どう短くしますか？', a: '症状だけでなく直接の原因でもアラートします：正常ターゲットが最小数を下回ったら呼び出し、より速いエラー率アラート（たとえば短い時間枠での高いバーンレート）を使います。' },
        { q: 'エラーバジェットは判断をどう変えますか？', a: 'SLO を、使ってよい分数に変えます。1 回の障害で今月の予算の大半を使ったら、チームはリスクの高いリリースを止め、予算が回復するまで信頼性に取り組みます。' }
      ]
    },
    'cl-multi-account': {
      facts: [
        ['アカウント', 'クラウドが提供する最も強い分離単位（AWS アカウント、Azure サブスクリプション、Google Cloud プロジェクト）：独自のリソース、クォータ、請求'],
        ['組織', 'ユニットにまとめたアカウントの木構造。ユニットに付けたポリシーは、その下のすべてのアカウントに適用される'],
        ['ガードレール', '組織レベルの拒否（例：EU 外のリージョンは不可）。アカウントの管理者でも上書きできない'],
        ['ランディングゾーン', 'すぐに使える基盤：組織、ログアーカイブ、監査、共有ネットワーク、SSO ロール、ガードレール']
      ],
      pitfalls: [
        '本番と開発を 1 つのアカウントに置き、命名規則だけで分けておこうとすること。',
        '各アカウントに自分の監査ログを持たせること：管理者権限を持つ攻撃者に削除されてしまう。',
        'アカウントを手作業で作ること：自動化しないとベースラインからずれていく。'
      ],
      uses: [
        '環境ごと・チームごとに 1 つのアカウント。ミスや漏れたキーの影響は 1 つにとどまる。',
        'データ所在地のルールを、Wiki ページではなくリージョンのガードレールで強制する。',
        'ショーバック：1 つの請求をアカウント別に分け、各チームが自分のコストを把握し、責任を持つ。'
      ],
      interview: [
        { q: '厳格な権限を設定した 1 つのアカウントではなく、多数のアカウントを使うのはなぜですか？', a: 'アカウントは、リソース、クォータ、請求、影響範囲の強固な境界です。1 つのアカウント内の権限は間違えやすいものです。アカウントを分ければ、開発のミスや漏れた開発用キーはそもそも本番に届きません。' },
        { q: 'ガードレールは IAM ポリシーとどう違いますか？', a: 'IAM ポリシーは、アカウント内で 1 つの ID が何をできるかを許可または拒否します。ガードレールはすべてのアカウントの上にあって外側の上限を決めます：管理者の Allow でも、組織レベルの Deny は越えられません。' },
        { q: '監査ログはどこに置くべきですか？', a: 'ワークロードの管理者が書き込みも削除もできない、別のログアーカイブアカウントです。理想は書き込み 1 回限り（WORM）のストレージで、ワークロードアカウントが侵害されても記録が残ります。' }
      ]
    },
    'cl-cost-optimisation': {
      facts: [
        ['コスト配分', 'すべてのリソースに持ち主（チーム、プロダクト、環境）のタグを付ける。ポリシーでタグのない新規リソースをブロックする'],
        ['アイドル検出', '請求を利用状況と結合する：30 日間リクエスト 0、CPU 0%、読み取りなしなら削除候補'],
        ['単価', '請求 ÷ ビジネス量（注文、ユーザー、API 呼び出し）。成長が健全か無駄かを示す'],
        ['損益分岐点', '固定費 ÷ 利用単位あたりの価格。これより下なら従量課金、上なら常時稼働の容量が有利']
      ],
      pitfalls: [
        '請求総額だけで判断すること：請求が増えても、注文あたりのコストが下がっていれば良い知らせである。',
        '持ち主に確認せずに「未使用」リソースを削除すること：通知し、不安ならスナップショットを取ってから削除する。',
        '上限なしで従量課金に移ること：すべてをスキャンする悪いクエリ 1 つで、クラスターより高くつくことがある。'
      ],
      uses: [
        '各チームに毎月のコストとアイドルリソースの上位を送るショーバックレポート。',
        'レイテンシやエラー率と並べた、注文あたり（またはアクティブユーザーあたり）のコストのダッシュボード。',
        '常時稼働と従量課金の選択肢を、損益分岐点の数値で比較するアーキテクチャレビュー。'
      ],
      interview: [
        { q: 'クラウド請求の半分に持ち主がいません。最初に何をしますか？', a: '新規リソースにタグを強制し、既存リソースは作成ログやアカウント構成から持ち主を特定し、チームごとのコストを報告します。持ち主がいなければ、何を止めるか誰も決められません。' },
        { q: '今月の請求が 15% 増えました。これは悪いことですか？', a: 'それだけでは分かりません。ビジネス量と比べます：注文が 30% 増えていれば注文あたりのコストは下がっており、健全な成長です。無駄を探すのは、単位コストが上がっているところだけです。' },
        { q: '常時稼働のクラスターがクエリ課金のサービスより安くなるのはどんなときですか？', a: '月の利用量が損益分岐点（固定費 ÷ 単位あたりの価格）を超えるときです。それより下なら、各クエリのスキャン量を管理できる限り、従量課金のほうが安くなります。' }
      ]
    }
  });
})();
