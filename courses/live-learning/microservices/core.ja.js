/* Microservices & Event-driven Architecture track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every lesson has one render(a, k) that paints the full picture of step k (what is shown, tones, texts,
 * positions), so jumping lands on the same picture as playback; packets (a.send) are decoration only.
 * Numbers on stage come from fixed data in each lesson; a check throws if they drift.
 * Every class and id starts with msv- (CSS: core.css holds the shared pieces used by all levels).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- shared kit (also used by intermediate.js, advanced.js, realworld.js) ---------- */
  var K = window.MSV = window.MSV || {};
  K.TONES = 'gray blue green red amber purple';
  K.tone = function (a, ids, t) { a.rm(ids, K.TONES); if (t) a.add(ids, t); };
  K.list = function (x) { return (Array.isArray(x) ? x : String(x || '').split(/\s+/)).filter(Boolean); };
  K.range = function (n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; };
  K.ids = function (p, n) { return K.range(n).map(function (i) { return p + i; }); };
  K.comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  K.svc = function (id, x, y, w, title, sub, t, h) {
    return I(id, x, y, '<div class="msv-t">' + title + '</div><div class="msv-s" id="' + id + '-s">' + (sub || '') + '</div>',
      { w: w, h: h, cls: 'card msv-svc ' + (t || 'gray') + ' hidden' });
  };
  K.db = function (id, x, y, w, text, t) { return I(id, x, y, text, { w: w, cls: 'msv-db ' + (t || 'gray') + ' hidden' }); };
  K.chip = function (id, x, y, html, t) { return I(id, x, y, html, { cls: 'msv-msg ' + (t || 'gray') + ' hidden' }); };
  K.note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + '-t"></span>', { w: w, cls: 'msv-note hidden' }); };
  K.ro = function (id, x, y, w, label) { return I(id, x, y, '<i>' + label + '</i><b id="' + id + '-v">–</b>', { w: w, cls: 'msv-ro hidden' }); };
  K.label = function (id, x, y, html) { return I(id, x, y, html, { cls: 'label hidden' }); };
  K.reg = function (id, x, y, w, h, title, t) { return I(id, x, y, '<span>' + title + '</span>', { w: w, h: h, cls: 'msv-reg ' + (t || 'gray') + ' hidden' }); };
  K.moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  K.say = function (a, id, t, html) { a.show(id); K.tone(a, id, t); a.text(id + '-t', html); };
  K.val = function (a, id, t, html) { K.tone(a, id, t); a.text(id + '-v', html); };
  /* paint(a, shown): show exactly `shown` of `all` */
  K.painter = function (all) {
    all = K.list(all);
    return function (a, shown) {
      var on = K.list(shown);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
  };
  /* wires: draw exactly `on` of `all` */
  K.wires = function (a, all, on) {
    all = K.list(all); on = K.list(on);
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.rm(off, 'drawn');
    if (on.length) a.add(on, 'drawn');
  };
  /* steps from [line, say, fx?, wait?]; every run calls render(a, k) first */
  K.steps = function (render, defs) {
    return defs.map(function (d, k) {
      return {
        line: d[0], say: d[1], wait: d[3] || 3600,
        run: function (a) { render(a, k); if (d[2] && !a.instant) d[2](a); }
      };
    });
  };
  K.pct = function (v, d) { return (100 * v).toFixed(d === undefined ? 1 : d) + '%'; };

  var S = [];

  /* ======================= 1. Monolith vs microservices ======================= */
  (function () {
    var MOD = ['orders', 'payments', 'stock', 'mail'];
    var MT = ['blue', 'green', 'amber', 'purple'];
    var IN_MS = 0.01, NET_MS = 2.0, CALLS = 3, ORDERS_COPIES = 3;
    var LOCAL = Math.round(CALLS * IN_MS * 100) / 100, REMOTE = CALLS * NET_MS;
    if (LOCAL !== 0.03 || REMOTE !== 6 || MOD.length !== 4) throw new Error('monolith: data');
    var mods = K.ids('msv-mo-m', 4), dbs = K.ids('msv-mo-d', 4);
    var ALL = ['msv-mo-box', 'msv-mo-db1', 'msv-mo-lbl', 'msv-mo-n', 'msv-mo-x', 'msv-mo-r1', 'msv-mo-r2', 'msv-mo-moral'].concat(mods, dbs);
    var paint = K.painter(ALL);
    var inX = 60, inY = function (i) { return 92 + i * 50; };
    var outX = function (i) { return 30 + i * 190; }, outY = 84;
    var render = function (a, k) {
      var split = k >= 2;
      var on = ['msv-mo-lbl'].concat(mods);
      on.push(split ? '' : 'msv-mo-box');
      if (!split) on.push('msv-mo-db1'); else on = on.concat(dbs);
      if (k >= 1) on.push('msv-mo-n');
      if (k === 5) on.push('msv-mo-x');
      if (k >= 6 && k <= 7) on.push('msv-mo-r1', 'msv-mo-r2');
      if (k === 8) on.push('msv-mo-moral', 'msv-mo-r1', 'msv-mo-r2');
      paint(a, on);
      a.text('msv-mo-lbl', split ? 'Sakura Market · <b>4 つのサービス</b>、4 つのデータベース' : 'Sakura Market · <b>1 つのアプリ</b>、1 つのデータベース、1 回のデプロイ');
      mods.forEach(function (id, i) {
        a.move(id, split ? outX(i) : inX, split ? outY : inY(i));
        a.css(id, 'width', (split ? 160 : 200) + 'px');
        K.tone(a, id, MT[i]);
        a.text(id + '-s', split ? 'サービス · 個別デプロイ' : 'モジュール');
      });
      /* step 1: everything redeploys; step 4: only mail */
      if (k === 1) { mods.forEach(function (id) { K.tone(a, id, 'amber'); a.text(id + '-s', '再デプロイ'); }); }
      if (k === 4) {
        mods.forEach(function (id, i) { a.text(id + '-s', i === 3 ? 'v2 を再デプロイ' : 'v1 で稼働中'); K.tone(a, id, i === 3 ? 'green' : 'gray'); });
      }
      if (k === 5) { mods.forEach(function (id, i) { a.text(id + '-s', i === 0 ? 'スケール ×' + ORDERS_COPIES : '稼働 ×1'); }); }
      if (k === 3) dbs.forEach(function (id, i) { K.tone(a, id, MT[i]); });
      else dbs.forEach(function (id) { K.tone(a, id, 'gray'); });
      var notes = [
        '',
        '4 つのチームが一つのコードベースを共有しています。<b>mail</b> の 1 行の変更でも、<b>4 つすべて</b>のモジュールをまとめてテストし再デプロイします。',
        'モジュールに沿って分割します。それぞれが<b>サービス</b>、つまりチームが自分でビルド・デプロイ・運用する別のプログラムになります。',
        '各サービスは<b>自分のデータを所有</b>します。payments は <b>stock_db</b> を直接読めません。stock サービスの API に問い合わせるか、そのイベントを購読します。',
        'mail の変更は単独でリリースできます。<b>mail v2</b> が出ても、他の 3 つは v1 のまま動きます。',
        'ブラックフライデーの負荷は orders だけにかかるので、<b>orders を' + ORDERS_COPIES + ' 台</b>、他は 1 台ずつ動かします。',
        '代償: 関数呼び出しだったものが<b>ネットワーク呼び出し</b>になります。遅くなり、タイムアウトや途中での失敗もありえます。',
        '動く部品が増えます。デプロイパイプライン 4 本、データベース 4 つ、ネットワーク、トレーシング、それぞれのオンコール。チームと負荷が必要とするときだけ価値があります。',
        'マイクロサービスは、シンプルなプロセス内呼び出しと引き換えに、独立したチーム・デプロイ・スケーリングを得ます。'
      ];
      if (k >= 1) K.say(a, 'msv-mo-n', ['gray', 'amber', 'blue', 'purple', 'green', 'blue', 'red', 'amber', 'green'][k], notes[k]);
      K.val(a, 'msv-mo-r1', 'green', LOCAL + ' ms');
      K.val(a, 'msv-mo-r2', 'red', REMOTE.toFixed(1) + ' ms');
    };
    S.push({
      level: 'core', id: 'monolith-vs-services', title: 'モノリス vs マイクロサービス', pillar: '基礎', file: 'split.py',
      tag: '<b>モノリス</b>は 1 つのプログラム、1 つのデータベース、1 回のデプロイです。<b>マイクロサービス</b>はそれを、自分のデータを持ち単独でリリースできる小さなサービスに分割します — ネットワーク呼び出しという代償を払って。',
      code: [
        '# Sakura Market: one app vs four services',
        'MODULES = ["orders", "payments", "stock", "mail"]',
        '# monolith: one process, one database, one deploy',
        'monolith = {"deploys": 1, "databases": 1}',
        '# microservices: each module runs alone, owns its data',
        'services = {m: {"db": m + "_db"} for m in MODULES}',
        'print(len(services), "services,", len(services), "databases")',
        '# a change to mail: redeploy only that service',
        'changed = "mail"',
        'redeploy = [m for m in MODULES if m == changed]',
        'print("redeploy:", redeploy)          # [\'mail\']',
        'copies = {"orders": 3, "payments": 1, "stock": 1, "mail": 1}',
        '# the price: calls now go over the network',
        'IN_PROCESS_MS = 0.01                   # function call (rough)',
        'NETWORK_MS = 2.0                       # service call (example)',
        'CALLS = 3                              # checkout touches 3 parts',
        'print(round(CALLS * IN_PROCESS_MS, 2), "ms vs", CALLS * NETWORK_MS, "ms")'
      ].join('\n'),
      html: svg() +
        K.label('msv-mo-lbl', 30, 14, '') +
        I('msv-mo-box', 40, 50, '<span>モノリス · app.war</span>', { w: 240, h: 300, cls: 'msv-reg blue hidden' }) +
        MOD.map(function (m, i) { return K.svc('msv-mo-m' + i, inX, inY(i), 200, m, 'モジュール', MT[i]); }).join('') +
        K.db('msv-mo-db1', 70, 300, 180, '▤ 共有データベース 1 つ') +
        MOD.map(function (m, i) { return K.db('msv-mo-d' + i, outX(i) + 20, 168, 120, '▤ ' + m + '_db'); }).join('') +
        K.chip('msv-mo-x', outX(0) + 118, 64, '×' + ORDERS_COPIES, 'blue') +
        K.note('msv-mo-n', 330, 230, 440) +
        K.ro('msv-mo-r1', 330, 318, 210, CALLS + ' 回のプロセス内呼び出し') +
        K.ro('msv-mo-r2', 560, 318, 210, CALLS + ' 回のネットワーク呼び出し') +
        K.moral('msv-mo-moral', '流行ではなく、チームとデプロイの独立のために分割する'),
      steps: K.steps(render, [
        [[0, 1, 2, 3], 'Sakura Market は<b>モノリス</b>から始まります。orders、payments、stock、mail は、1 つのデータベースと 1 回のデプロイを持つ<b>1 つのプログラム</b>のモジュールです。'],
        [[7, 8], 'チームは 4 つに増えました。<b>mail</b> の小さな変更でも、<b>すべて</b>をビルド・テスト・再デプロイする必要があります。', function (a) { a.flash(mods); }],
        [[4, 5], 'マイクロサービスはプログラムをそのモジュールに沿って分割します。それぞれが<b>サービス</b>、つまり自分のコード、パイプライン、チームを持つ別プロセスになります。'],
        [[5, 6], '各サービスは<b>自分のデータベースを所有</b>します。他のサービスはそのテーブルを読まず、API で所有者に問い合わせるか、イベントを購読します。', function (a) { a.flash(dbs); }],
        [[8, 9, 10], 'mail は<b>単独で</b>リリースできます。他のサービスは今のバージョンのまま動きます。', function (a) { a.flash('msv-mo-m3'); }],
        [[11], 'サービスは<b>単独でスケール</b>もできます。忙しい orders は ' + ORDERS_COPIES + ' 台、他は 1 台のままです。', function (a) { a.flash('msv-mo-x'); }],
        [[12, 13, 14, 15, 16], '代償は<b>ネットワーク</b>です。 ' + CALLS + ' 回の呼び出しは、1 プロセス内なら約 ' + LOCAL + ' ms ですが、サービス間では約 ' + REMOTE.toFixed(1) + ' ms — しかも一つひとつが失敗しえます。', function (a) {
          a.send('msv-mo-m0', 'msv-mo-m1', '支払い?'); a.later(700, function () { a.send('msv-mo-m1', 'msv-mo-m2', '在庫?'); });
        }],
        [[3, 5], '運用するものも増えます。パイプライン 4 本、データベース 4 つ、サービスをまたぐトレーシング、それぞれのオンコール。'],
        [[0], '<b>チームと負荷</b>が独立を必要とするときに分割しましょう。それまではよく整理されたモノリスの方がシンプルです。', null, 4000]
      ])
    });
  })();

  /* ======================= 2. Finding service boundaries ======================= */
  (function () {
    var N = ['cart', 'orders', 'payments', 'invoices', 'stock', 'shipping'];
    /* grid: column, row */
    var POS = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]];
    var GRP = [0, 0, 1, 1, 2, 2];
    var GNAME = ['販売', '請求', 'フルフィルメント'], GT = ['blue', 'green', 'amber'];
    /* calls per 100 orders, measured by tracing: from, to, count */
    var E = [[0, 1, 100], [0, 4, 300], [1, 2, 100], [2, 3, 100], [1, 4, 100], [4, 5, 100], [1, 5, 100]];
    var HOT = 1;
    var total = E.reduce(function (s, e) { return s + e[2]; }, 0);
    var cross = E.reduce(function (s, e) { return s + (GRP[e[0]] !== GRP[e[1]] ? e[2] : 0); }, 0);
    var afterEvt = cross - E[HOT][2];
    if (total !== 900 || cross !== 600 || afterEvt !== 300 || GRP[E[HOT][0]] === GRP[E[HOT][1]]) throw new Error('boundaries: data');
    var CX = [80, 335, 590], RY = [96, 206], NW = 130, NH = 44;
    var cx = function (i) { return CX[POS[i][0]] + NW / 2; }, cy = function (i) { return RY[POS[i][1]] + NH / 2; };
    /* edge paths (hand-routed so they do not cross the boxes) */
    var PATH = [
      'M 145 140 L 145 206',
      'M 145 96 C 145 50, 655 50, 655 96',
      'M 210 228 C 270 228, 290 118, 335 118',
      'M 400 140 L 400 206',
      'M 210 220 C 380 170, 470 150, 590 124',
      'M 655 140 L 655 206',
      'M 145 250 C 145 300, 655 300, 655 250'
    ];
    var WPOS = [[150, 162], [380, 46], [262, 160], [406, 162], [470, 150], [662, 162], [380, 280]];
    var nodes = K.ids('msv-bd-n', 6), edges = K.ids('msv-bd-e', E.length), ws = K.ids('msv-bd-w', E.length), regs = K.ids('msv-bd-g', 3);
    var ALL = ['msv-bd-lbl', 'msv-bd-ro', 'msv-bd-c1', 'msv-bd-c2', 'msv-bd-moral'].concat(nodes, ws, regs, K.ids('msv-bd-t', 3));
    var paint = K.painter(ALL);
    var render = function (a, k) {
      var on = ['msv-bd-lbl'].concat(nodes, ws);
      if (k >= 2 && k <= 6 || k === 8) on = on.concat(regs);
      if (k === 6) on = on.concat(K.ids('msv-bd-t', 3));
      if (k >= 1 && k !== 7) on.push('msv-bd-ro');
      if (k === 7) on.push('msv-bd-c1', 'msv-bd-c2');
      if (k === 8) on.push('msv-bd-moral');
      paint(a, on);
      K.wires(a, edges, edges);
      E.forEach(function (e, j) {
        var id = 'msv-bd-e' + j, crossing = GRP[e[0]] !== GRP[e[1]];
        a.rm(id, 'msv-hot msv-ok msv-cold msv-async');
        a.rm('msv-bd-w' + j, K.TONES);
        if (k === 1) { a.add(id, 'msv-hot'); a.add('msv-bd-w' + j, 'red'); }
        else if (k >= 3) {
          if (j === HOT && k >= 5) { a.add(id, 'msv-async'); a.add('msv-bd-w' + j, 'purple'); }
          else if (crossing) { a.add(id, 'msv-hot'); a.add('msv-bd-w' + j, 'red'); }
          else { a.add(id, 'msv-cold'); a.add('msv-bd-w' + j, 'gray'); }
        }
        a.text('msv-bd-w' + j, j === HOT && k >= 5 ? 'イベント' : String(e[2]));
      });
      a.rm('msv-bd-w' + HOT + ' msv-bd-e' + HOT, 'glow');
      if (k === 4) a.add('msv-bd-w' + HOT, 'glow');
      nodes.forEach(function (id, i) { K.tone(a, id, k >= 2 ? GT[GRP[i]] : 'gray'); });
      var ro = k === 1 ? [total, 'red', '100 注文あたりのネットワーク呼び出し · 6 サービス'] :
        k >= 5 ? [afterEvt, 'green', 'サービス間の同期呼び出し · 3 サービス + イベント'] :
        k >= 3 ? [cross, 'amber', '100 注文あたりのネットワーク呼び出し · 3 サービス'] :
        [total, 'gray', '100 注文あたりの呼び出し · 全モジュール'];
      a.text('msv-bd-ro', '<i>' + ro[2] + '</i><b id="msv-bd-ro-v">' + ro[0] + '</b>');
      K.tone(a, 'msv-bd-ro', ro[1]);
    };
    S.push({
      level: 'core', id: 'service-boundaries', title: 'サービス境界の見つけ方', pillar: '設計', file: 'boundaries.py',
      tag: '<b>ビジネス能力</b>に沿って境界を引きます。一緒に変わるものは一緒に置くので、ほとんどの呼び出しはサービスの<b>内側</b>にとどまり、ネットワークを越えるものはわずかです。',
      code: [
        '# calls per 100 orders, measured by tracing',
        'CALLS = {("cart", "orders"): 100, ("cart", "stock"): 300,',
        '         ("orders", "payments"): 100, ("payments", "invoices"): 100,',
        '         ("orders", "stock"): 100, ("stock", "shipping"): 100,',
        '         ("orders", "shipping"): 100}',
        'def crossing(group):',
        '    return sum(n for (a, b), n in CALLS.items() if group[a] != group[b])',
        'one_each = {m: m for pair in CALLS for m in pair}',
        'print(crossing(one_each))        # 900: every call is remote',
        'SALES, BILLING, FULFIL = "sales", "billing", "fulfilment"',
        'by_capability = {"cart": SALES, "orders": SALES,',
        '                 "payments": BILLING, "invoices": BILLING,',
        '                 "stock": FULFIL, "shipping": FULFIL}',
        'print(crossing(by_capability))   # 600',
        '# hottest crossing: cart asks stock 300 times',
        '# fix: stock publishes StockChanged; cart keeps a local copy',
        'del CALLS[("cart", "stock")]',
        'print(crossing(by_capability))   # 300 sync calls left'
      ].join('\n'),
      html: svg(E.map(function (e, j) { return wire('msv-bd-e' + j, PATH[j], { marker: 'none' }); }).join('')) +
        K.label('msv-bd-lbl', 20, 12, 'Sakura Market · 6 モジュール · <b>100 注文あたりの呼び出し</b>') +
        GNAME.map(function (g, i) { return K.reg('msv-bd-g' + i, CX[i] - 14, 80, NW + 28, 188, g, GT[i]); }).join('') +
        N.map(function (n, i) { return I('msv-bd-n' + i, CX[POS[i][0]], RY[POS[i][1]], '<div class="msv-t">' + n + '</div>', { w: NW, h: NH, cls: 'card msv-svc gray hidden' }); }).join('') +
        E.map(function (e, j) { return I('msv-bd-w' + j, WPOS[j][0], WPOS[j][1], String(e[2]), { cls: 'msv-w hidden' }); }).join('') +
        GNAME.map(function (g, i) { return K.chip('msv-bd-t' + i, CX[i] + 10, 276, 'チーム ' + String.fromCharCode(65 + i), GT[i]); }).join('') +
        I('msv-bd-ro', 520, 318, '', { w: 260, cls: 'msv-ro hidden' }) +
        I('msv-bd-c1', 20, 312, '<div class="msv-t">販売: product</div><div class="msv-s">名前 · 価格 · 写真</div>', { w: 230, cls: 'card msv-svc blue hidden' }) +
        I('msv-bd-c2', 270, 312, '<div class="msv-t">フルフィルメント: product</div><div class="msv-s">重さ · サイズ · 棚</div>', { w: 230, cls: 'card msv-svc amber hidden' }) +
        K.moral('msv-bd-moral', '境界は能力に沿う: 内側でたくさん話し、外へはわずか'),
      steps: K.steps(render, [
        [[0, 1, 2, 3, 4], '切る前に<b>測りましょう</b>。トレーシングで、各モジュールが他を 100 注文あたり何回呼ぶかが分かります。'],
        [[5, 6, 7, 8], '素朴な切り方 — モジュールごとに 1 サービス — では、<b>すべての</b>呼び出しがネットワーク呼び出しになります: 100 注文あたり ' + total + ' 回。'],
        [[9, 10, 11, 12], '代わりに<b>ビジネス能力</b>を探します: 販売、請求、フルフィルメント。一緒に変わるモジュールは一緒にします。'],
        [[13], '能力の内側の呼び出しはローカルのままです。境界を越えるのは<b>赤</b>の線だけ: 100 注文あたり ' + cross + ' 回。'],
        [[14], '一番熱い越境は <b>cart → stock</b> です: 閲覧中の在庫確認が ' + E[HOT][2] + ' 回。', function (a) { a.flash('msv-bd-w' + HOT); }],
        [[15, 16, 17], 'stock が StockChanged イベントを<b>発行</b>し、cart は自分のコピーを持ちます。その線はイベントになり、残る同期呼び出しは ' + afterEvt + ' 回だけです。'],
        [[10, 11, 12], '各能力には、サービスをコード・データ・デプロイ・オンコールまで一貫して持つ<b>1 つのチーム</b>が付きます。'],
        [[9], '言葉もヒントになります。「product」は販売では名前と価格、フルフィルメントでは重さとサイズ — 2 つの<b>境界づけられたコンテキスト</b>のしるしです。'],
        [[0], '会話量を測り、能力でまとめ、残った熱い線を非同期にする。', null, 4000]
      ])
    });
  })();

  /* ======================= 3. Synchronous calls vs events ======================= */
  (function () {
    var SV = ['checkout', 'payments', 'stock', 'mail'];
    var AV = 0.995, MS = [40, 120, 60, 200];
    var prod = function (n) { var p = 1; for (var i = 0; i < n; i++) p *= AV; return p; };
    var CH_A = prod(4), PATH_A = prod(2);
    var CH_MS = MS.reduce(function (s, m) { return s + m; }, 0), PATH_MS = MS[0] + MS[1];
    var MIN30 = 30 * 24 * 60;
    var downH = function (av) { return ((1 - av) * MIN30 / 60).toFixed(1); };
    if (CH_A.toFixed(4) !== '0.9801' || PATH_A.toFixed(4) !== '0.9900' || CH_MS !== 420 || PATH_MS !== 160 ||
      downH(CH_A) !== '14.3' || downH(PATH_A) !== '7.2') throw new Error('calls-events: data');
    var SC = 1.5;
    var sv = K.ids('msv-ce-s', 4), segs = K.ids('msv-ce-t', 4), wsync = K.ids('msv-ce-w', 3);
    var ALL = ['msv-ce-lbl', 'msv-ce-bk', 'msv-ce-ev', 'msv-ce-n', 'msv-ce-r1', 'msv-ce-r2', 'msv-ce-tl', 'msv-ce-moral', 'msv-ce-x'].concat(sv, segs);
    var WALL = wsync.concat(['msv-ce-p1', 'msv-ce-p2', 'msv-ce-p3']);
    var paint = K.painter(ALL);
    var rowX = function (i) { return 30 + i * 190; };
    var render = function (a, k) {
      var evt = k >= 5;
      var on = ['msv-ce-lbl'].concat(sv);
      if (k >= 1) on.push('msv-ce-tl');
      if (k >= 1) on = on.concat(evt ? segs.slice(0, 2) : segs);
      if (k >= 2) on.push('msv-ce-r1', 'msv-ce-r2');
      if (k >= 3) on.push('msv-ce-n');
      if (evt) on.push('msv-ce-bk');
      if (k === 7) on.push('msv-ce-ev');
      if (k === 3) on.push('msv-ce-x');
      if (k === 8) on.push('msv-ce-moral');
      paint(a, on);
      /* positions: in event mode stock and mail move under the broker */
      sv.forEach(function (id, i) {
        var x = rowX(i), y = 70;
        if (evt && i >= 2) { x = i === 2 ? 410 : 600; y = 220; }
        a.move(id, x, y);
        K.tone(a, id, ['blue', 'green', 'amber', 'purple'][i]);
        a.rm(id, 'msv-down');
        a.text(id + '-s', '99.5% · ' + MS[i] + ' ms');
      });
      K.wires(a, WALL, evt ? ['msv-ce-w0', 'msv-ce-p1', 'msv-ce-p2', 'msv-ce-p3'] : wsync);
      if (k === 3 || k === 7) { a.add('msv-ce-s3', 'msv-down'); a.text('msv-ce-s3-s', '停止'); }
      if (k === 3) { sv.slice(0, 3).forEach(function (id) { K.tone(a, id, 'red'); }); }
      if (k === 4) { K.tone(a, 'msv-ce-s2 msv-ce-s3', 'gray'); a.text('msv-ce-s2-s', '後でよい'); a.text('msv-ce-s3-s', '後でよい'); }
      segs.forEach(function (id, i) { a.css(id, 'width', (MS[i] * SC - 2) + 'px'); });
      var av = evt ? PATH_A : CH_A, ms = evt ? PATH_MS : CH_MS;
      K.val(a, 'msv-ce-r1', evt ? 'green' : k >= 2 ? 'red' : 'gray', ms + ' ms');
      a.text('msv-ce-r2', '<i>' + (evt ? 'ユーザーの経路: 2 つが稼働していればよい' : '4 つすべてが稼働している確率') + ' · ~' + downH(av) + ' 時間停止 / 30 日</i><b id="msv-ce-r2-v">' + K.pct(av, 2) + '</b>');
      K.tone(a, 'msv-ce-r2', evt ? 'green' : 'red');
      var NOTE = ['', '', '',
        'mail が落ちると、stock の呼び出しが失敗し、payments も失敗し、<b>checkout も失敗</b>します — 最初の 1 秒には誰も読まないメールのために。',
        '買い物客は何を<b>待つ必要</b>があるでしょう? 支払いの結果だけです。在庫とメールは少し後でかまいません。',
        'checkout はブローカーに <b>OrderPlaced</b> イベントを 1 つ発行します。stock と mail が<b>購読</b>し、checkout はその存在すら知りません。',
        '買い物客の待ち時間は ' + PATH_MS + ' ms(以前は ' + CH_MS + ' ms)になり、稼働が必要なのは 2 サービスだけです。',
        'また mail が落ちても、イベントはブローカーで<b>待つ</b>だけです。checkout は成功し、mail は戻ってから追いつきます。',
        'すぐに答えが必要なら呼び出し、他が知るだけでよければイベントを発行します。'];
      if (k >= 3) K.say(a, 'msv-ce-n', ['', '', '', 'red', 'amber', 'purple', 'green', 'purple', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'core', id: 'calls-vs-events', title: '呼び出し vs イベント', pillar: '通信', file: 'calls.py',
      tag: '<b>同期呼び出し</b>の連鎖は、レイテンシーを足し合わせ、障害を掛け合わせます。<b>イベント</b>なら他のサービスは後から反応でき、ユーザーは本当に大事なものだけを待ちます。',
      code: [
        'from math import prod',
        'UP = 0.995                     # each service is up 99.5% of the time',
        'MS = {"checkout": 40, "payments": 120, "stock": 60, "mail": 200}',
        'chain = ["checkout", "payments", "stock", "mail"]',
        'print(sum(MS[s] for s in chain))              # 420 ms',
        'print(round(prod(UP for s in chain), 4))      # 0.9801',
        'MINUTES = 30 * 24 * 60',
        'print(round((1 - UP ** 4) * MINUTES / 60, 1)) # 14.3 h down',
        '# events: only what the user must wait for stays in the call path',
        'path = ["checkout", "payments"]',
        'print(sum(MS[s] for s in path))               # 160 ms',
        'print(round(prod(UP for s in path), 4))       # 0.99',
        'event = {"type": "OrderPlaced", "order_id": "A-1001"}',
        'for sub in ["stock", "mail"]:                 # subscribers',
        '    print(sub, "handles", event["type"], "later")'
      ].join('\n'),
      html: svg(
        wire('msv-ce-w0', 'M 190 100 L 220 100') + wire('msv-ce-w1', 'M 380 100 L 410 100') + wire('msv-ce-w2', 'M 570 100 L 600 100') +
        wire('msv-ce-p1', 'M 110 130 L 110 245 L 220 245') + wire('msv-ce-p2', 'M 380 250 L 410 250', { cls: 'msv-async' }) + wire('msv-ce-p3', 'M 380 238 C 450 200, 560 200, 600 236', { cls: 'msv-async' })
      ) +
        K.label('msv-ce-lbl', 30, 22, '注文 1 件の処理 · 各サービスの稼働率 <b>99.5%</b>') +
        SV.map(function (s, i) { return K.svc('msv-ce-s' + i, rowX(i), 70, 160, s, '', 'gray'); }).join('') +
        I('msv-ce-bk', 220, 222, '<div class="msv-t">ブローカー</div><div class="msv-s">OrderPlaced トピック</div>', { w: 160, cls: 'card msv-svc purple hidden' }) +
        K.chip('msv-ce-ev', 30, 262, '▣ OrderPlaced · 待機中', 'purple') +
        I('msv-ce-x', 748, 78, '✗', { cls: 'msv-mark red hidden' }) +
        K.label('msv-ce-tl', 30, 168, '買い物客が待つ時間、呼び出しごと(色 = サービス)') +
        (function () {
          var x = 30, h = '';
          MS.forEach(function (m, i) { h += I('msv-ce-t' + i, x, 188, m + ' ms', { cls: 'msv-seg ' + ['blue', 'green', 'amber', 'purple'][i] + ' hidden' }); x += m * SC; });
          return h;
        })() +
        K.note('msv-ce-n', 30, 300, 350) +
        K.ro('msv-ce-r1', 395, 300, 140, '買い物客の待ち時間') +
        I('msv-ce-r2', 550, 300, '', { w: 230, cls: 'msv-ro hidden' }) +
        K.moral('msv-ce-moral', '答えが今必要なら呼び出し、他が知るだけでよいなら発行'),
      steps: K.steps(render, [
        [[2, 3], '注文時、checkout は payments を<b>呼び出し</b>、payments は stock を、stock は mail を呼び出します。それぞれ次の応答を待ちます。', function (a) {
          a.send('msv-ce-s0', 'msv-ce-s1', '呼び出し'); a.later(500, function () { a.send('msv-ce-s1', 'msv-ce-s2', '呼び出し'); });
          a.later(1000, function () { a.send('msv-ce-s2', 'msv-ce-s3', '呼び出し'); });
        }],
        [[4], 'レイテンシーは<b>足し算</b>: 40 + 120 + 60 + 200 = <b>' + CH_MS + ' ms</b>。買い物客が「ありがとう」を見るまでの時間です。'],
        [[1, 5, 6, 7], '可用性は<b>掛け算</b>: 0.995⁴ = ' + K.pct(CH_A, 2) + '。良いサービスが 4 つでも、連鎖はより悪くなります — 30 日で約 ' + downH(CH_A) + ' 時間の停止。'],
        [[3], '最後の輪が失敗すると、その上の呼び出し元は<b>すべて</b>失敗します。', function (a) { a.flash('msv-ce-s3', 'shake'); }],
        [[8, 9], '買い物客が<b>今</b>本当に必要なのは何か — 支払いの結果です。残りは後からでかまいません。'],
        [[12, 13, 14], 'そこで checkout はブローカーに <b>OrderPlaced</b> を発行します。stock と mail は購読して、それぞれ反応します。', function (a) {
          a.send('msv-ce-s0', 'msv-ce-bk', 'OrderPlaced'); a.later(800, function () { a.send('msv-ce-bk', 'msv-ce-s2', 'イベント'); a.send('msv-ce-bk', 'msv-ce-s3', 'イベント'); });
        }],
        [[9, 10, 11], '買い物客の待ち時間は <b>' + PATH_MS + ' ms</b>、稼働が必要なのは 2 サービスだけ: ' + K.pct(PATH_A, 2) + '.'],
        [[13, 14], 'mail が落ちていても、イベントはブローカーで<b>待ち</b>、後で処理されます。これが<b>結果整合性</b>です。', function (a) { a.flash('msv-ce-ev'); }],
        [[0], '今必要な答えには呼び出し、他が反応するニュースにはイベント。', null, 4000]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'monolith-vs-services': {
      facts: [
        ['モノリス', 'デプロイ単位が 1 つのプログラム。モジュールはプロセス内で呼び合い、たいてい 1 つのデータベースを共有する'],
        ['マイクロサービス', '一つのビジネス能力とそのデータを所有する、小さく個別にデプロイできるサービス'],
        ['モジュラーモノリス', 'デプロイは 1 つだが内部のモジュール境界は厳格 — 最初の一歩として最適なことが多い'],
        ['サービスごとのデータベース', 'テーブルに触れるのは所有するサービスだけ。他はその API かイベントを使う']
      ],
      pitfalls: [
        'コードを分けても共有データベースを残す: 独立性は得られず、ネットワークのコストだけが増えます。',
        'チームとドメインを理解する前に分割する: 誤った境界は後から動かすのが高くつきます。',
        '新しい運用コストを忘れる: パイプライン、監視、トレーシング、オンコールがサービスごとに増えます。'
      ],
      uses: [
        '一つの大きなリリースを待たず、自分のスケジュールでリリースしたい複数のチーム。',
        '負荷が大きく違い、別々にスケールすべき部分(忙しい注文 API と静かな管理ツール)。'
      ],
      interview: [
        { q: 'マイクロサービスを選ばないのはどんなときですか?', a: 'チームが小さい、ドメインが不明確、自動デプロイや監視がない場合です。モジュラーモノリスならネットワーク呼び出しなしで明確な境界が得られ、本当に必要になったらモジュールを切り出せます。' },
        { q: 'なぜ各サービスが自分のデータベースを持つのですか?', a: 'スキーマを変えて単独でデプロイできるようにするためです。他がそのテーブルを読むと、スキーマ変更のたびにチーム横断の調整が必要になり、サービスは再び結合してしまいます。' }
      ]
    },
    'service-boundaries': {
      facts: [
        ['ビジネス能力', 'ビジネスが行うこと(売る、請求する、配送する)— サービスの安定した土台'],
        ['境界づけられたコンテキスト', 'その中では言葉(「product」など)が一つの明確な意味とモデルを持つ境界'],
        ['凝集度', '一緒に変わるものは一緒に置く'],
        ['結合度', 'あるサービスが他をどれだけ知り、待つ必要があるか。低く保つ']
      ],
      pitfalls: [
        '技術レイヤーで切る(UI サービス、ロジックサービス、データサービス): どの機能もすべてに触れることになります。',
        'テーブルごとに 1 サービス: 900 回の例のように、ほとんどの呼び出しがネットワーク呼び出しになります。',
        '測らずに推測する: トレーシングやログで、どのモジュールが本当に話しているかが分かります。'
      ],
      uses: [
        'レガシーシステムのどの部分を最初に切り出すかの計画。',
        'チームの担当を決める: 境界づけられたコンテキストごとに 1 チームなら、判断がその中で完結します。'
      ],
      interview: [
        { q: '良いサービス境界はどう見つけますか?', a: 'ビジネス能力と人々が使う言葉から始め、どの部分が一緒に変わり一緒に話すか(トレーシング、コミット履歴)を確かめ、ほとんどの呼び出しが一つのサービスの内側に収まるように境界を引きます。' },
        { q: '境界づけられたコンテキストとは何ですか?', a: '用語が一つの意味と一つのモデルを持つドメインの一部です。販売の「product」(名前、価格)と配送の「product」(重さ、サイズ)は別のモデルで、2 つのコンテキストを示唆します。' }
      ]
    },
    'calls-vs-events': {
      facts: [
        ['同期呼び出し', '呼び出し元が応答を待つ(HTTP/REST、gRPC)'],
        ['イベント', '何かが起きたという事実(OrderPlaced)。関心のある誰にでも発行される'],
        ['ブローカー', 'メッセージを保存し配信するミドルウェア(例: Kafka、RabbitMQ、クラウドのキューサービス)'],
        ['結果整合性', '他のサービスは即座ではなく、少し後に追いつく']
      ],
      pitfalls: [
        '長い呼び出しの連鎖: 可用性は掛け算で下がり、レイテンシーは足し算で増えます。',
        'ユーザーが今すぐ答えを必要とする場面(支払い結果)まで、すべてを非同期にする。',
        'イベント駆動システムにはキューとラグの監視が必要なことを忘れる。障害が隠れてしまいます。'
      ],
      uses: [
        '注文後のメール送信、検索インデックスや分析の更新を、checkout を遅くせずに行う。',
        '新しいサービス(例えばポイント)を、checkout を変えずに注文へ反応させる。'
      ],
      interview: [
        { q: '稼働率 99.5% のサービス 4 つを連鎖で呼び出します。連鎖の可用性はいくつですか?', a: '0.995⁴ ≈ 98.0%。可用性は掛け算になるので、長い同期の連鎖はどの部品よりも信頼性が低くなります。' },
        { q: '同期呼び出しが正しい選択なのはどんなときですか?', a: '呼び出し元が続行するのに答えを必要とするときです — 例えば「注文確定」を表示する前の支払い結果。他が知るだけでよい副作用はイベントの方が合います。' }
      ]
    }
  });
})();
