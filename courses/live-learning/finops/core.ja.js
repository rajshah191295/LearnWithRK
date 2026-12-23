/* Cloud Cost & FinOps track — Foundations (builder A): reading a cloud bill, unit economics, tagging & cost allocation.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All prices are fictional "example prices" for generic services (compute, storage, egress), not a real price list.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: core.css (every class and id prefixed fno-a-; intermediate.js reuses the shared pieces). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* money: $1,234 or $0.25 (d decimals); real minus sign for negatives */
  var usd = function (v, d) {
    var p = Math.abs(v).toFixed(d || 0).split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    var s = p.join('.');
    return (v < 0 ? '−' : '') + '$' + s;
  };
  var signed = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '±') + '$' + comma(Math.abs(v)); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var cell = function (w, html, cls, id) {
    return '<span class="fno-a-c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + html + '</span>';
  };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'fno-a-note amber hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };

  var S = [];

  /* ======================= 1. Reading a cloud bill ======================= */
  /* service, usage type, quantity, example $ per unit, unit label */
  var CB_L = [
    ['compute', 'vm-small-h', 4380, 0.05, 'h'],
    ['compute', 'vm-large-h', 1460, 0.40, 'h'],
    ['storage', 'object-gb-mo', 12000, 0.02, 'GB-mo'],
    ['storage', 'disk-gb-mo', 2500, 0.08, 'GB-mo'],
    ['database', 'db-h', 730, 0.60, 'h'],
    ['egress', 'internet-gb', 4000, 0.08, 'GB'],
    ['requests', 'api-million', 150, 0.40, 'M']
  ];
  var CB_CREDIT = -80;
  var CB_COST = CB_L.map(function (l) { return Math.round(l[2] * l[3] * 100) / 100; });
  var CB_GROSS = CB_COST.reduce(function (s, c) { return s + c; }, 0);
  var CB_NET = CB_GROSS + CB_CREDIT;
  var CB_SVC = [];
  CB_L.forEach(function (l) { if (CB_SVC.indexOf(l[0]) < 0) CB_SVC.push(l[0]); });
  var CB_BY = CB_SVC.map(function (s) {
    return CB_L.reduce(function (t, l, i) { return t + (l[0] === s ? CB_COST[i] : 0); }, 0);
  });
  var CB_ORD = range(CB_SVC.length).sort(function (i, j) { return CB_BY[j] - CB_BY[i]; });
  var CB_TOP3 = CB_ORD.slice(0, 3).reduce(function (t, i) { return t + CB_BY[i]; }, 0);
  var CB_LAST = [780, 430, 438, 200, 55];                 /* last month, same service order */
  var CB_LASTSUM = CB_LAST.reduce(function (s, c) { return s + c; }, 0);
  var CB_D = CB_BY.map(function (c, i) { return Math.round(c - CB_LAST[i]); });
  var CB_EG = 3, CB_EG_LINE = 5, CB_EG_QLAST = 2500;      /* egress: service index, line index, last month's GB */
  var CB_TONE = ['blue', 'purple', 'green', 'amber', 'gray'];
  if (Math.round(CB_GROSS) !== 2061 || Math.round(CB_NET) !== 1981 || CB_ORD.join() !== '0,1,2,3,4' ||
    (CB_TOP3 / CB_GROSS).toFixed(2) !== '0.82' || CB_D.join() !== '23,10,0,120,5' ||
    Math.round(CB_GROSS - CB_LASTSUM) !== 158 || CB_EG_QLAST * CB_L[CB_EG_LINE][3] !== CB_LAST[CB_EG] ||
    CB_L[CB_EG_LINE][0] !== CB_SVC[CB_EG]) throw new Error('cloud-bill: data');
  var CB_W = [80, 104, 86, 60, 68];
  var cbRows = ids('fno-a-cb-l', CB_L.length), cbSvc = ids('fno-a-cb-s', CB_SVC.length);
  var cbCosts = function (a) { CB_L.forEach(function (l, i) { a.text('fno-a-cb-l' + i + 'c', usd(CB_COST[i], 2)); }); };
  var cbBars = function (a) {
    CB_SVC.forEach(function (s, i) {
      a.css('fno-a-cb-s' + i + 'b', 'width', pct(CB_BY[i] / CB_BY[CB_ORD[0]]));
      a.text('fno-a-cb-s' + i + 'v', usd(CB_BY[i]));
    });
  };

  S.push({
    level: 'core', id: 'cloud-bill', title: 'クラウドの請求書を読む', pillar: '可視性', file: 'bill.py',
    tag: 'クラウドの請求書は<b>明細行</b>の一覧です：数量 × 単価に、クレジットが加わります。グループ化し、重要な数行を見つけ、各変化を<b>使用量</b>か<b>価格</b>のどちらで説明できるかを見ます。',
    code: [
      '# PaperKite · one month · example prices',
      'LINES = [  # service, usage, qty, $/unit',
      '  ("compute", "vm-small-h", 4380, 0.05),',
      '  ("compute", "vm-large-h", 1460, 0.40),',
      '  ("storage", "object-gb-mo", 12000, 0.02),',
      '  ("storage", "disk-gb-mo", 2500, 0.08),',
      '  ("database", "db-h", 730, 0.60),',
      '  ("egress", "internet-gb", 4000, 0.08),',
      '  ("requests", "api-million", 150, 0.40)]',
      'CREDIT = -80                  # promo',
      'cost = [q * p for _, _, q, p in LINES]',
      'gross = sum(cost)              # 2061',
      'print(round(gross + CREDIT))   # net 1981',
      'by_svc = {}',
      'for (s, *_), c in zip(LINES, cost):',
      '    by_svc[s] = by_svc.get(s, 0) + c',
      'top = sorted(by_svc.items(),',
      '             key=lambda kv: -kv[1])',
      'top3 = sum(c for _, c in top[:3])',
      'print(round(top3 / gross, 2))  # 0.82',
      'LAST = {"compute": 780, "storage": 430,',
      '        "database": 438, "egress": 200,',
      '        "requests": 55}',
      'for s, c in top:',
      '    print(s, round(c - LAST[s]))  # +120'
    ].join('\n'),
    html: svg() +
      I('fno-a-cb-hl', 20, 8, 'PaperKite · 11 月の請求書 · <b>例示価格</b>', { cls: 'label hidden' }) +
      I('fno-a-cb-hd', 20, 32, cell(CB_W[0], 'サービス') + cell(CB_W[1], '使用タイプ') + cell(CB_W[2], '数量', 'r') +
        cell(CB_W[3], '$ / 単位', 'r') + cell(CB_W[4], 'コスト', 'r'), { w: 450, h: 22, cls: 'fno-a-row fno-a-head hidden' }) +
      CB_L.map(function (l, i) {
        var tn = CB_TONE[CB_SVC.indexOf(l[0])];
        return I('fno-a-cb-l' + i, 20, 58 + i * 38, cell(CB_W[0], '<b class="fno-a-tag">' + l[0] + '</b>') + cell(CB_W[1], l[1], 'm') +
          cell(CB_W[2], comma(l[2]) + ' <small>' + l[4] + '</small>', 'r') + cell(CB_W[3], usd(l[3], 2), 'r m') +
          cell(CB_W[4], '–', 'r b', 'fno-a-cb-l' + i + 'c'), { w: 450, h: 32, cls: 'fno-a-row ' + tn + ' hidden' });
      }).join('') +
      I('fno-a-cb-tot', 20, 332, '<span class="fno-a-kv"><i>総額</i><b>' + usd(CB_GROSS) + '</b></span>' +
        '<span class="fno-a-kv"><i>クレジット</i><b>' + usd(CB_CREDIT) + '</b></span>' +
        '<span class="fno-a-kv fno-a-kvh"><i>支払額（ネット）</i><b>' + usd(CB_NET) + '</b></span>', { w: 450, h: 36, cls: 'fno-a-row fno-a-sum green hidden' }) +
      I('fno-a-cb-sl', 492, 32, 'サービス別 · 今月', { cls: 'label hidden' }) +
      CB_SVC.map(function (s, i) {
        return I('fno-a-cb-s' + i, 492, 58 + i * 46, '<b class="fno-a-sn">' + s + '</b><span class="fno-a-bar"><i id="fno-a-cb-s' + i + 'b"></i></span>' +
          '<b class="fno-a-sv" id="fno-a-cb-s' + i + 'v">–</b><b class="fno-a-dl" id="fno-a-cb-s' + i + 'd"></b>',
          { w: 288, h: 34, cls: 'fno-a-srow ' + CB_TONE[i] + ' hidden' });
      }).join('') +
      noteBox('fno-a-cb-n', 492, 292, 288) +
      moral('fno-a-cb-moral', 398, 'すべての行を数量 × 価格として読み、大きく動いた行を追う'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6, 7, 8], say: 'クラウドの請求書は<b>明細行</b>の長い一覧です。各行には、どのサービスか、どんな種類の使用か、<b>どれだけ</b>使ったか、そして<b>単価</b>が書かれています。', run: function (a) {
        a.show('fno-a-cb-hl fno-a-cb-hd');
        a.show(cbRows);
      }, wait: 3000 },
      { line: 10, say: '各行のコストは単純に<b>数量 × 単価</b>です：大型 VM 1,460 時間 × $0.40 = <b>$584.00</b>。', run: function (a) {
        a.show(cbRows);
        cbCosts(a);
        a.flash('fno-a-cb-l1c');
      }, wait: 3000 },
      { line: [9, 11, 12], say: '各行を合計すると<b>グロス</b>（総額）コストは ' + usd(CB_GROSS) + 'です。クレジットや割引は別のマイナス行として載るため、実際に支払う<b>ネット</b>額は ' + usd(CB_NET) + '.', run: function (a) {
        a.show('fno-a-cb-tot');
      }, wait: 3000 },
      { line: [13, 14, 15], say: '7 行なら簡単に読めますが、実際の請求書には数千行あります。まず<b>サービス別にグループ化</b>します。', run: function (a) {
        a.show('fno-a-cb-sl');
        a.show(cbSvc);
        a.later(300, function () { cbBars(a); });
      }, wait: 2800 },
      { line: [16, 17, 18, 19], say: 'コスト順に並べます。上位 3 サービスで請求額の <b>' + Math.round(100 * CB_TOP3 / CB_GROSS) + '%</b> を占めます。まずここを見ます。', run: function (a) {
        cbBars(a);
        CB_ORD.forEach(function (i, r) { if (r < 3) { a.add('fno-a-cb-s' + i, 'glow'); a.rm('fno-a-cb-s' + i, 'dim'); } else { a.add('fno-a-cb-s' + i, 'dim'); a.rm('fno-a-cb-s' + i, 'glow'); } });
        note(a, 'fno-a-cb-n', 'green', '上位 3 サービス = <b>' + usd(CB_TOP3) + '</b> / ' + usd(CB_GROSS) + ' (' + Math.round(100 * CB_TOP3 / CB_GROSS) + '%)。多くの請求書は、少数の大きな行と、安価な行が長く続く裾野でできています。');
      }, wait: 3200 },
      { line: [2, 4, 7, 8], say: '各行の<b>単位</b>を読みます：稼働時間、月あたりの<b>保存</b> GB、<b>外部へ送信</b>した GB、リクエスト数（100 万件単位）。それぞれ増える理由が異なります。', run: function (a) {
        a.rm(cbSvc, 'glow dim');
        note(a, 'fno-a-cb-n', 'blue', '<b>h</b> = マシンの稼働時間 · <b>GB-mo</b> = 1 か月保存したデータ量 · <b>GB</b> out = インターネットへ送信したデータ量 · <b>M</b> = 100 万リクエスト。');
      }, wait: 3200 },
      { line: [20, 21, 22, 23, 24], say: '次に<b>先月</b>と比べます。請求額は <b>' + signed(CB_GROSS - CB_LASTSUM) + '</b> 増えました。どのサービスが動いたのでしょうか？', run: function (a) {
        a.rm(cbSvc, 'glow dim');
        CB_D.forEach(function (d, i) { a.text('fno-a-cb-s' + i + 'd', signed(d)); });
        note(a, 'fno-a-cb-n', 'amber', '先月 ' + usd(CB_LASTSUM) + ' → 今月 ' + usd(CB_GROSS) + ': <b>' + signed(CB_GROSS - CB_LASTSUM) + '</b>。大部分は 1 つのサービスで説明できます。');
      }, wait: 3000 },
      { line: [7, 24], say: '<b>egress</b>（外向きデータ転送）の増加は ' + signed(CB_D[CB_EG]) + ': ' + comma(CB_EG_QLAST) + ' → ' + comma(CB_L[CB_EG_LINE][2]) + ' GB で、単価は<b>同じ</b> $0.08 です。変わったのは価格ではなく使用量です。誰がより多くのデータを外部へ送っているのかを確かめます。', run: function (a) {
        CB_D.forEach(function (d, i) { a.text('fno-a-cb-s' + i + 'd', signed(d)); });
        a.add('fno-a-cb-s' + CB_EG + ' fno-a-cb-l' + CB_EG_LINE, 'glow');
        tone(a, 'fno-a-cb-s' + CB_EG + ' fno-a-cb-l' + CB_EG_LINE, 'red');
        note(a, 'fno-a-cb-n', 'red', 'egress ' + signed(CB_D[CB_EG]) + ' = ' + Math.round(100 * CB_D[CB_EG] / (CB_GROSS - CB_LASTSUM)) + '%（増加分に占める割合）。数量 ' + comma(CB_EG_QLAST) + ' → ' +
          comma(CB_L[CB_EG_LINE][2]) + ' GB、単価は変わらず：<b>使用量</b>の変化です。');
      }, wait: 3400 },
      { line: [10, 24], say: '数量 × 価格、グループ化、並べ替え、比較：どんな請求書もこう読みます。', run: function (a) {
        a.show('fno-a-cb-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Unit economics ======================= */
  var UC_M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
  var UC_B = [2000, 2150, 2300, 2600, 2900, 3200, 3500];
  var UC_O = [8000, 9000, 10000, 12000, 14000, 16000, 15000];
  var UC_N = 6, UC_JUL = 6, UC_AOV = 4;                 /* six normal months, then July */
  var UC_U = UC_B.map(function (b, k) { return b / UC_O[k]; });
  var UC_VAR = (UC_B[UC_N - 1] - UC_B[0]) / (UC_O[UC_N - 1] - UC_O[0]);
  var UC_FIX = UC_B[0] - UC_VAR * UC_O[0];
  var UC_EXP = UC_FIX + UC_VAR * UC_O[UC_JUL];
  var UC_GAP = UC_B[UC_JUL] - UC_EXP;
  var UC_MAX = 3500;
  if (UC_VAR !== 0.15 || UC_FIX !== 800 || UC_EXP !== 3050 || UC_GAP !== 450 ||
    range(UC_N).some(function (k) { return Math.abs(UC_FIX + UC_VAR * UC_O[k] - UC_B[k]) > 1e-9; }) ||
    UC_U.map(function (u) { return u.toFixed(3); }).join() !== '0.250,0.239,0.230,0.217,0.207,0.200,0.233' ||
    UC_B[UC_N - 1] / UC_B[0] !== 1.6 || UC_O[UC_N - 1] / UC_O[0] !== 2 || (UC_U[UC_N - 1] / UC_AOV).toFixed(2) !== '0.05') throw new Error('unit-costs: data');
  var UC_X = function (k) { return 34 + k * 68; };
  var ucCols = ids('fno-a-uc-c', UC_M.length);
  /* columns 0..n-1 visible; part: 'b' bill only, 'o' + orders, 'u' + unit cost */
  var ucShow = function (a, n, part) {
    ucCols.forEach(function (id, k) {
      if (k >= n) { a.hide(id); return; }
      a.show(id);
      a.css(id + 'b', 'height', pct(UC_B[k] / UC_MAX));
      a.text(id + 'o', part !== 'b' ? comma(UC_O[k]) : '');
      a.text(id + 'u', part === 'u' ? '$' + UC_U[k].toFixed(3) : '');
      tone(a, id + 'u', part === 'u' ? (k === UC_JUL ? 'red' : 'green') : '');
    });
  };

  S.push({
    level: 'core', id: 'unit-costs', title: 'ユニットエコノミクス', pillar: '単価', file: 'unit_cost.py',
    tag: '請求額が増えること自体は悪い知らせではありません。<b>ビジネスの単位</b>（注文、ユーザー）で割り、<b>固定</b>部分と<b>変動</b>部分に分けて、ビジネスの効率が上がっているかを確かめます。（クラウドトラックのケースでは注文あたりのコストを 1 回だけ計算しました。ここでは時系列で追跡します。）',
    code: [
      '# PaperKite · monthly · example data',
      'BILL = [2000, 2150, 2300, 2600, 2900, 3200]',
      'ORDERS = [8000, 9000, 10000,',
      '          12000, 14000, 16000]',
      'unit = [b / o for b, o in zip(BILL, ORDERS)]',
      'print([round(u, 3) for u in unit])',
      '# 0.25 0.239 0.23 0.217 0.207 0.2',
      'print(BILL[-1] / BILL[0])      # 1.6',
      'print(unit[-1] / unit[0])      # 0.8',
      '# bill = fixed + var * orders',
      'dB = BILL[-1] - BILL[0]        # 1200',
      'dO = ORDERS[-1] - ORDERS[0]    # 8000',
      'var = dB / dO                  # $0.15',
      'fixed = BILL[0] - var * ORDERS[0]  # 800',
      '# July: 15,000 orders, bill $3,500',
      'expect = fixed + var * 15000   # 3050',
      'print(round(3500 / 15000, 3))  # 0.233',
      'print(3500 - expect)           # 450',
      'AOV = 4.00                     # $/order',
      'print(unit[-1] / AOV)          # 0.05'
    ].join('\n'),
    html: svg() +
      I('fno-a-uc-rg', 20, 8, '<span class="region-l">PaperKite · 月額請求 · 例示データ</span>', { w: 490, h: 330, cls: 'region hidden' }) +
      I('fno-a-uc-lg', 34, 306, '<span class="fno-a-lg"><i class="fno-a-sw blue"></i>請求額</span><span class="fno-a-lg">注文数</span>' +
        '<span class="fno-a-lg"><i class="fno-a-sw green"></i>注文あたりの $</span>', { w: 470, cls: 'fno-a-legend hidden' }) +
      UC_M.map(function (m, k) {
        return I('fno-a-uc-c' + k, UC_X(k), 44, '<b class="fno-a-cv">' + usd(UC_B[k]) + '</b>' +
          '<span class="fno-a-cbar"><i id="fno-a-uc-c' + k + 'b"></i></span><small class="fno-a-cm">' + m + '</small>' +
          '<span class="fno-a-co" id="fno-a-uc-c' + k + 'o"></span><b class="fno-a-cu" id="fno-a-uc-c' + k + 'u"></b>',
          { w: 60, h: 254, cls: 'fno-a-col ' + (k === UC_JUL ? 'amber' : 'blue') + ' hidden' });
      }).join('') +
      I('fno-a-uc-sum', 530, 8, '<div class="hd">1 月 → 6 月</div>' +
        '<div class="field"><i>請求額</i><b>+' + Math.round(100 * (UC_B[UC_N - 1] / UC_B[0] - 1)) + '%</b></div>' +
        '<div class="field"><i>注文数</i><b>+' + Math.round(100 * (UC_O[UC_N - 1] / UC_O[0] - 1)) + '%</b></div>' +
        '<div class="field"><i>注文あたりの $</i><b>−' + Math.round(100 * (1 - UC_U[UC_N - 1] / UC_U[0])) + '%</b></div>', { w: 250, cls: 'card green hidden' }) +
      I('fno-a-uc-jul', 530, 8, '<div class="hd">7 月のチェック</div>' +
        '<div class="field"><i>モデルの予測</i><b>' + usd(UC_EXP) + '</b></div>' +
        '<div class="field"><i>実際の請求額</i><b>' + usd(UC_B[UC_JUL]) + '</b></div>' +
        '<div class="field"><i>説明できない差額</i><b>+' + usd(UC_GAP) + '</b></div>', { w: 250, cls: 'card red hidden' }) +
      I('fno-a-uc-fit', 530, 160, '<div class="hd">請求額 = 固定 + 変動 × 注文数</div>' +
        '<div class="field"><i>固定</i><b>' + usd(UC_FIX) + '/月</b></div>' +
        '<div class="field"><i>変動</i><b>$' + UC_VAR.toFixed(2) + '/注文</b></div>' +
        '<div class="field" id="fno-a-uc-avg"><i>平均（6 月）</i><b>$' + UC_U[UC_N - 1].toFixed(2) + '/注文</b></div>', { w: 250, cls: 'card purple hidden' }) +
      noteBox('fno-a-uc-n', 20, 348, 760) +
      moral('fno-a-uc-moral', 398, '総額だけでなく、単位あたりのコストを見る'),
    steps: [
      { line: 1, say: 'PaperKite のクラウド請求額は 6 か月で <b>' + usd(UC_B[0]) + '</b> → <b>' + usd(UC_B[UC_N - 1]) + '</b> へと 60% 増えました。これは悪いことでしょうか？', run: function (a) {
        a.show('fno-a-uc-rg');
        ucShow(a, UC_N, 'b');
      }, wait: 2800 },
      { line: [2, 3], say: 'その横に<b>ビジネス</b>の数字を並べます。注文数は 2 倍になりました： ' + comma(UC_O[0]) + ' → ' + comma(UC_O[UC_N - 1]) + '.', run: function (a) {
        ucShow(a, UC_N, 'o');
      }, wait: 2600 },
      { line: [4, 5, 6], say: '割り算します：<b>注文あたりのコスト</b> = 請求額 ÷ 注文数。注文あたりのコストは下がりました：$' + UC_U[0].toFixed(3) + ' → <b>$' + UC_U[UC_N - 1].toFixed(3) + '</b>.', run: function (a) {
        a.show('fno-a-uc-lg');
        ucShow(a, UC_N, 'u');
      }, wait: 2800 },
      { line: [7, 8], say: '請求額 +60%、注文数 +100%、注文あたりのコスト −20%。ビジネスは成長し、<b>しかも</b>効率も上がりました。これは良い知らせです。', run: function (a) {
        ucShow(a, UC_N, 'u');
        a.show('fno-a-uc-sum');
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 13], say: '直線を当てはめます：<b>請求額 = ' + usd(UC_FIX) + ' の固定費 + 注文あたり $' + UC_VAR.toFixed(2) + ' の変動費</b>。固定部分は常時稼働の基盤（データベース、最小限のサーバー）です。', run: function (a) {
        a.show('fno-a-uc-fit');
      }, wait: 3200 },
      { line: [12, 13], say: '注文が 1 件増えたときのコストは <b>$' + UC_VAR.toFixed(2) + '</b>（<b>限界</b>コスト）で、平均の $' + UC_U[UC_N - 1].toFixed(2) + ' より小さくなります。注文が増えるほど、固定の $800 をより多くの注文で分け合います。', run: function (a) {
        a.show('fno-a-uc-fit');
        a.add('fno-a-uc-avg', 'fno-a-hot');
        note(a, 'fno-a-uc-n', 'purple', '平均 = $' + UC_VAR.toFixed(2) + ' + ' + usd(UC_FIX) + ' ÷ 注文数 → 注文が増えるほど <b>$' + UC_VAR.toFixed(2) + '</b> に近づきます。これが規模の経済です。');
      }, wait: 3400 },
      { line: [14, 16], say: '7 月：請求額は <b>' + usd(UC_B[UC_JUL]) + '</b> に増えたのに、注文数は<b>減少</b>しました： ' + comma(UC_O[UC_JUL]) + '。注文あたりのコストは跳ね上がって $' + UC_U[UC_JUL].toFixed(3) + '.', run: function (a) {
        a.rm('fno-a-uc-avg', 'fno-a-hot');
        ucShow(a, UC_M.length, 'u');
        a.add('fno-a-uc-c' + UC_JUL, 'glow');
        note(a, 'fno-a-uc-n', 'red', '総額だけを見ると、普通の成長に見えます。<b>単位コスト</b>を見ると、何かが変わったことが分かります。');
      }, wait: 3000 },
      { line: [15, 17], say: 'モデルの予測値は ' + usd(UC_FIX) + ' + ' + comma(UC_O[UC_JUL]) + ' × $' + UC_VAR.toFixed(2) + ' = ' + usd(UC_EXP) + '. <b>' + usd(UC_GAP) + '</b> は説明できない差額です。これが当たり前になる前に原因を見つけます。', run: function (a) {
        a.hide('fno-a-uc-sum');
        a.show('fno-a-uc-jul');
        note(a, 'fno-a-uc-n', 'red', '説明できない差額 <b>+' + usd(UC_GAP) + '</b>：忘れられたテストクラスター？新機能？単位コストを見れば、調べるべき月が分かります。');
      }, wait: 3200 },
      { line: [18, 19], say: '経営層にはこの比率が伝わります：クラウドコストは <b>' + Math.round(100 * UC_U[UC_N - 1] / UC_AOV) + '%</b>（注文単価 $' + UC_AOV.toFixed(2) + ' に対して）です。売上や利益率と並べて追跡します。', run: function (a) {
        a.rm('fno-a-uc-c' + UC_JUL, 'glow');
        note(a, 'fno-a-uc-n', 'green', '6 月：クラウドコスト $' + UC_U[UC_N - 1].toFixed(2) + ' ÷ 平均注文額 $' + UC_AOV.toFixed(2) + ' = <b>売上の' + Math.round(100 * UC_U[UC_N - 1] / UC_AOV) + '%</b>。プロダクトと財務が計画に使える数字です。');
      }, wait: 3200 },
      { line: [4, 15], say: '請求額が大きくなっても、健全なビジネスであることはあります。<b>単位あたりのコスト</b>が大きくなったときは、理由が必要です。', run: function (a) {
        a.show('fno-a-uc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Tagging & cost allocation ======================= */
  /* name, team tag ('' = untagged, 'shared'), $ this month */
  var AL_R = [
    ['shop-web', 'shop', 800], ['search-api', 'search', 400], ['data-batch', 'data', 300],
    ['tmp-vm', '', 250], ['old-disk', '', 100], ['shared-db', 'shared', 500], ['platform', 'shared', 150]
  ];
  var AL_T = ['shop', 'search', 'data'];                 /* teams; bucket 3 = unallocated */
  var AL_OWNER = { 3: 'data' };                          /* row index → owner found from created-by */
  var AL_DB = 5, AL_PLAT = 6, AL_DBUSE = [0.7, 0.3, 0];  /* query share of the shared database */
  var AL_TOT = AL_R.reduce(function (s, r) { return s + r[2]; }, 0);
  var alSum = function (f) { return AL_R.reduce(function (s, r) { return s + (f(r) ? r[2] : 0); }, 0); };
  var AL_OWNED = alSum(function (r) { return AL_T.indexOf(r[1]) >= 0; });
  var AL_SHARED = alSum(function (r) { return r[1] === 'shared'; });
  var AL_UNTAG = AL_TOT - AL_OWNED - AL_SHARED;
  /* per team: [direct, db share, platform share]; bucket 3 = unallocated */
  var AL_B = AL_T.map(function (t, k) {
    var direct = AL_R.reduce(function (s, r, i) { return s + ((AL_OWNER[i] || r[1]) === t ? r[2] : 0); }, 0);
    return [direct, AL_R[AL_DB][2] * AL_DBUSE[k], AL_R[AL_PLAT][2] / AL_T.length];
  });
  var AL_UN = AL_TOT - AL_B.reduce(function (s, b) { return s + b[0] + b[1] + b[2]; }, 0);
  AL_B.push([AL_UN, 0, 0]);
  var AL_FIN = AL_B.map(function (b) { return b[0] + b[1] + b[2]; });
  var AL_EVEN = AL_R[AL_DB][2] / AL_T.length;
  if (AL_TOT !== 2500 || AL_OWNED / AL_TOT !== 0.6 || AL_SHARED / AL_TOT !== 0.26 || AL_UNTAG / AL_TOT !== 0.14 ||
    AL_FIN.join() !== '1200,600,600,100' || Math.round(AL_EVEN) !== 167 || AL_B[2][0] !== 550) throw new Error('allocation: data');
  var AL_SC = 1250;
  var alRows = ids('fno-a-al-r', AL_R.length), alBk = ids('fno-a-al-b', 4);
  var AL_BT = ['green', 'blue', 'purple', 'red'];
  var AL_BN = ['shop', 'search', 'data', '未配分'];
  /* stage s: 0 direct only, 1 + db share, 2 + platform */
  var alFill = function (a, s) {
    a.show(alBk);
    AL_B.forEach(function (b, k) {
      a.css('fno-a-al-b' + k + 'x0', 'width', pct(b[0] / AL_SC));
      a.css('fno-a-al-b' + k + 'x1', 'width', pct(s >= 1 ? b[1] / AL_SC : 0));
      a.css('fno-a-al-b' + k + 'x2', 'width', pct(s >= 2 ? b[2] / AL_SC : 0));
      a.text('fno-a-al-b' + k + 'v', usd(b[0] + (s >= 1 ? b[1] : 0) + (s >= 2 ? b[2] : 0)));
    });
  };
  var alOwners = function (a) {
    a.text('fno-a-al-r3o', '→ data'); tone(a, 'fno-a-al-r3o', 'green');
    a.text('fno-a-al-r4o', '? 孤立'); tone(a, 'fno-a-al-r4o', 'amber');
  };
  var alTagChip = function (t) {
    return t === '' ? '<b class="fno-a-tag red">タグなし</b>' : '<b class="fno-a-tag ' + (t === 'shared' ? 'purple' : 'blue') + '">' + t + '</b>';
  };

  S.push({
    level: 'core', id: 'allocation', title: 'タグ付けとコスト配分', pillar: 'コスト配分', file: 'allocate.py',
    tag: 'すべてのドルに<b>持ち主</b>を付けます：直接コストはタグで、タグのないコストは追跡して修正し、<b>共有</b>コストは公平な配分基準で分けます。（クラウドトラックではタグカバレッジを測りました。ここでは配分を最後まで仕上げます。）',
    code: [
      '# PaperKite · one month · example data',
      'RES = [  # name, team tag, $ this month',
      '  ("shop-web", "shop", 800),',
      '  ("search-api", "search", 400),',
      '  ("data-batch", "data", 300),',
      '  ("tmp-vm", None, 250),',
      '  ("old-disk", None, 100),',
      '  ("shared-db", "shared", 500),',
      '  ("platform", "shared", 150)]',
      'total = sum(c for *_, c in RES)   # 2500',
      'owned = sum(c for _, t, c in RES',
      '            if t not in (None, "shared"))',
      'print(owned / total)              # 0.6',
      'OWNER = {"tmp-vm": "data"}  # created-by',
      'bill = {"shop": 0, "search": 0, "data": 0}',
      'for n, t, c in RES:',
      '    t = OWNER.get(n, t)',
      '    if t in bill: bill[t] += c',
      'DB_USE = {"shop": .7, "search": .3}',
      'for t, s in DB_USE.items():',
      '    bill[t] += 500 * s     # by queries',
      'for t in bill:',
      '    bill[t] += 150 / 3     # even split',
      'print(bill)    # 1200 / 600 / 600',
      'print(total - sum(bill.values()))  # 100'
    ].join('\n'),
    html: svg() +
      I('fno-a-al-hl', 20, 8, 'PaperKite のリソース · <b>' + usd(AL_TOT) + '</b>（今月）', { cls: 'label hidden' }) +
      AL_R.map(function (r, i) {
        return I('fno-a-al-r' + i, 20, 34 + i * 38, cell(112, r[0], 'm') + cell(86, alTagChip(r[1])) +
          cell(86, '', 'fno-a-own', 'fno-a-al-r' + i + 'o') + cell(70, usd(r[2]), 'r b'),
          { w: 400, h: 32, cls: 'fno-a-row ' + (r[1] === '' ? 'red' : r[1] === 'shared' ? 'purple' : 'gray') + ' hidden' });
      }).join('') +
      I('fno-a-al-cov', 20, 306, '<span class="fno-a-stack"><i class="green" style="width:' + pct(AL_OWNED / AL_TOT) + '"></i>' +
        '<i class="purple" style="width:' + pct(AL_SHARED / AL_TOT) + '"></i><i class="red" style="width:' + pct(AL_UNTAG / AL_TOT) + '"></i></span>' +
        '<span class="fno-a-legend"><span class="fno-a-lg"><i class="fno-a-sw green"></i>チーム ' + Math.round(100 * AL_OWNED / AL_TOT) + '%</span>' +
        '<span class="fno-a-lg"><i class="fno-a-sw purple"></i>共有 ' + Math.round(100 * AL_SHARED / AL_TOT) + '%</span>' +
        '<span class="fno-a-lg"><i class="fno-a-sw red"></i>タグなし ' + Math.round(100 * AL_UNTAG / AL_TOT) + '%</span></span>',
        { w: 400, h: 52, cls: 'fno-a-cov hidden' }) +
      I('fno-a-al-bl', 446, 8, '持ち主別の月額コスト（ショーバック）', { cls: 'label hidden' }) +
      AL_BN.map(function (n, k) {
        return I('fno-a-al-b' + k, 446, 34 + k * 58, '<div class="fno-a-bt"><b class="fno-a-tag">' + n + '</b><b class="fno-a-bv" id="fno-a-al-b' + k + 'v">$0</b>' +
          '<b class="fno-a-bp" id="fno-a-al-b' + k + 'p"></b></div>' +
          '<span class="fno-a-stack"><i class="green" id="fno-a-al-b' + k + 'x0"></i><i class="purple" id="fno-a-al-b' + k + 'x1"></i>' +
          '<i class="amber" id="fno-a-al-b' + k + 'x2"></i></span>', { w: 334, h: 50, cls: 'fno-a-bk ' + AL_BT[k] + ' hidden' });
      }).join('') +
      I('fno-a-al-lg', 446, 268, '<span class="fno-a-lg"><i class="fno-a-sw green"></i>直接</span><span class="fno-a-lg"><i class="fno-a-sw purple"></i>共有 DB</span>' +
        '<span class="fno-a-lg"><i class="fno-a-sw amber"></i>プラットフォーム</span>', { w: 334, cls: 'fno-a-legend hidden' }) +
      noteBox('fno-a-al-n', 446, 296, 334) +
      moral('fno-a-al-moral', 398, 'すべてのドルに持ち主を付け、共有コストには公平なルールを'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6, 7, 8], say: 'リソースは 7 つ。ほとんどに<b>チーム</b>のタグが付いていますが、2 つは<b>共有</b>、2 つは<b>タグがまったくありません</b>。', run: function (a) {
        a.show('fno-a-al-hl');
        a.show(alRows);
      }, wait: 2800 },
      { line: [9, 10, 11, 12], say: '<b>タグカバレッジ</b>：チームに属するコストは ' + Math.round(100 * AL_OWNED / AL_TOT) + '% だけです。共有が ' + Math.round(100 * AL_SHARED / AL_TOT) + '%、タグなしが ' +
        Math.round(100 * AL_UNTAG / AL_TOT) + '% です。自分のものではないコストに対して、誰も行動しません。', run: function (a) {
        a.show('fno-a-al-cov');
      }, wait: 3200 },
      { line: [13, 16], say: '抜けを追跡します。<b>tmp-vm</b> は data チームのアカウントで作成されたので、<b>data</b> に割り当てます。<b>old-disk</b> には持ち主がいません：見直して削除すべき孤立リソースです。', run: function (a) {
        alOwners(a);
        a.add('fno-a-al-r3 fno-a-al-r4', 'glow');
      }, wait: 3200 },
      { line: [14, 15, 16, 17], say: '<b>直接</b>コストを各持ち主のバケットに入れます：shop ' + usd(AL_B[0][0]) + '、search ' + usd(AL_B[1][0]) + '、data ' + usd(AL_B[2][0]) +
        '。孤立リソースは<b>未配分</b>のまま残ります。', run: function (a) {
        a.rm(alRows, 'glow');
        alOwners(a);
        a.show('fno-a-al-bl fno-a-al-lg');
        alFill(a, 0);
      }, wait: 3000 },
      { line: [18, 19, 20], say: '共有データベースは shop と search が使っています。その ' + usd(AL_R[AL_DB][2]) + ' を<b>配分基準（ドライバー）</b>、つまりクエリの比率で分けます：shop +' + usd(AL_B[0][1]) +
        '、search +' + usd(AL_B[1][1]) + '.', run: function (a) {
        a.add('fno-a-al-r' + AL_DB, 'glow');
        alFill(a, 1);
      }, wait: 3200 },
      { line: [18, 19, 20], say: '均等に分けないのはなぜでしょうか？均等だと、data チームは一度もクエリしないデータベースに <b>' + usd(AL_EVEN) + '</b> を払うことになり、数字を信用しなくなります。', run: function (a) {
        alFill(a, 1);
        a.rm('fno-a-al-r' + AL_DB, 'glow');
        a.add('fno-a-al-b2', 'glow');
        note(a, 'fno-a-al-n', 'amber', '均等割り：data が +' + usd(AL_EVEN) + ' を何の見返りもなく負担。大きな共有コストには<b>使用量ベースの配分基準</b>（クエリ、GB、CPU 時間）を使います。');
      }, wait: 3200 },
      { line: [21, 22], say: '少額のプラットフォーム料金（' + usd(AL_R[AL_PLAT][2]) + '）は<b>均等に</b>分けます：各チーム +' + usd(AL_B[0][2]) + ' ずつ。少額のコストには、完璧なルールより単純なルールが勝ります。', run: function (a) {
        a.rm('fno-a-al-b2', 'glow');
        a.add('fno-a-al-r' + AL_PLAT, 'glow');
        alFill(a, 2);
        note(a, 'fno-a-al-n', 'blue', '少額の共有コスト：均等割りや比例配分で十分です。どのチームにも見えるように、ルールを文書にします。');
      }, wait: 3000 },
      { line: [23, 24], say: '<b>ショーバック</b>：shop ' + usd(AL_FIN[0]) + '、search ' + usd(AL_FIN[1]) + '、data ' + usd(AL_FIN[2]) + '、そして ' + usd(AL_FIN[3]) +
        ' (' + Math.round(100 * AL_FIN[3] / AL_TOT) + '%) が未配分のまま残ります。すべてのドルの行き先が説明できます。', run: function (a) {
        a.rm('fno-a-al-r' + AL_PLAT, 'glow');
        alFill(a, 2);
        AL_FIN.forEach(function (v, k) { a.text('fno-a-al-b' + k + 'p', Math.round(100 * v / AL_TOT) + '%'); });
        note(a, 'fno-a-al-n', 'green', '合計 ' + usd(AL_FIN.reduce(function (s, v) { return s + v; }, 0)) + ' = 請求額 ' + usd(AL_TOT) + '。配分の合計は必ず請求額と一致しなければなりません。');
      }, wait: 3200 },
      { line: [13, 24], say: '次に原因を直します：リソースの作成時に team と env のタグを<b>必須</b>にし、毎週カバレッジを報告します。よくある目標は未配分 5% 未満です。', run: function (a) {
        AL_FIN.forEach(function (v, k) { a.text('fno-a-al-b' + k + 'p', Math.round(100 * v / AL_TOT) + '%'); });
        note(a, 'fno-a-al-n', 'purple', 'タグポリシー：作成時に <b>team</b>、<b>env</b>、<b>cost-centre</b> を必須にし、タグのないリソースは毎日検出します。');
      }, wait: 3200 },
      { line: [17, 20, 22], say: '直接コストはタグで、抜けは追跡し、共有コストは文書化したルールで分ける。', run: function (a) {
        a.show('fno-a-al-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cloud-bill': {
      facts: [
        ['明細行', '請求書の 1 行：サービス、使用タイプ、数量、単位、単価、コスト。エクスポート（CSV や請求テーブル）には何百万行も含まれる'],
        ['グロスとネット', 'グロス = 使用量 × 定価。ネット = クレジット、割引、コミットメントを適用した後の額。グラフがどちらを示しているかを把握する'],
        ['使用量と価格', 'コストの変化 = 数量の変化 × 価格 + 価格の変化 × 数量。月ごとの急増の多くは使用量によるもの'],
        ['パレート', '通常は少数のサービスが請求額の大半を占める。まずそこから始め、裾野の細かい行は後回しにする'],
        ['例示価格', 'このトラックの価格はすべて学習用の架空のもの。実際の価格はプロバイダー、リージョン、契約によって異なる']
      ],
      pitfalls: [
        '31 日の月と 30 日の月（または 2 月）を調整せずに比べること。時間課金のサービスは暦だけで 3〜10% 変わります。',
        'ネットの合計だけを見ること。来月終わるクレジットが、今日の実際の増加を隠します。',
        '単位を混同すること。保存した GB 月と転送した GB は別物で、増える要因も異なります。',
        '毎日の請求エクスポートではなく、月に 1 回の請求書だけを見ること。'
      ],
      uses: [
        '毎週の「変動上位」レポート：コストが最も変化した 5 つのサービスを、数量と価格の変化とともに示す。',
        '財務部門への請求書の説明を 1 つの表で：先月、今月、変化、理由。',
        '請求書に初めて現れた新しいサービスの発見。'
      ],
      interview: [
        { q: '今月、請求額が 20% 跳ね上がりました。どう調査しますか？', a: 'サービス別にグループ化し、変化の大きい順に並べます。変動上位のサービスについて、変化を数量と単価に分けます。次に使用タイプ、アカウント、タグまで掘り下げ、どのリソースやチームが原因かを特定し、暦の影響や終了したクレジットも確認します。' },
        { q: 'グロスコストとネットコストの違いは何ですか？', a: 'グロスは定価ベースの使用額です。ネットはクレジット、交渉した割引、コミットメントの割引を差し引いたものです。ダッシュボードではグロスを見て、財務はネットを支払うことが多いため、すべてのグラフにどちらかを明記します。' },
        { q: '請求書ではなく請求エクスポートを見るのはなぜですか？', a: '請求書は月ごとの要約です。エクスポートにはリソース ID、タグ、時間を含むすべての明細行があるため、変化を毎日把握し、持ち主に帰属させられます。' }
      ]
    },

    'unit-costs': {
      facts: [
        ['単価', 'クラウドコスト ÷ ビジネスの単位：注文あたり、アクティブユーザーあたり、処理した GB あたり、API 呼び出しあたり'],
        ['固定 + 変動', '<code>bill ≈ fixed + var × units</code>。数か月分のデータに直線を当てはめて求める'],
        ['限界コスト', '1 単位増えたときのコスト（傾き）。量が増えるほど平均コストはこれに近づく'],
        ['売上に対するコストの割合（%）', '単位コスト ÷ 単位あたりの売上。プロダクトと財務が価格設定や利益率を計画できる'],
        ['FinOps の視点', 'FinOps（クラウドの財務管理の実践）では、請求総額ではなく単位コストを重要な成果指標として扱う']
      ],
      pitfalls: [
        'チームが影響を与えられない単位や、コストを左右しない単位を選ぶこと（例：バッチシステムにページビュー）。',
        '別の期間の単位で割ること（ある月の注文数を、別の月の請求額で割る）。',
        'データにばらつきがあるのに 2 点だけで直線を当てはめること。すべての月を使い、誤差を確認します。',
        '品質や速度がひそかに悪化しているのに、単位コストの低下を喜ぶこと。'
      ],
      uses: [
        '注文数と並べて注文あたりのコストを示すダッシュボード。請求額の増加を文脈の中で判断できます。',
        '新プランの価格設定：ヘビーユーザーのコストが 1 日 $0.40 なら、プランはそれを賄う必要があります。',
        '単位コストの変動に対するアラート。成長期に総コストのアラートでは見逃す無駄を捉えます。'
      ],
      interview: [
        { q: 'クラウドの請求額が 2 倍になりました。これは問題ですか？', a: '必ずしもそうではありません。ビジネスの量と比べます。注文数が 3 倍になっていれば、注文あたりのコストは下がり、ビジネスはより効率的になっています。注文数が横ばいなら、注文あたりのコストは 2 倍になっており、説明が必要です。' },
        { q: '平均単位コストと限界単位コストの違いは何ですか？', a: '平均 = 総コスト ÷ 単位数で、固定の基盤部分を含みます。限界 = 1 単位増えたときのコストで、変動部分だけです。量が増えるほど、平均は限界に近づきます。' },
        { q: '単位指標はどう選びますか？', a: 'コストを左右し、ビジネスがすでに追跡していて、チームが影響を与えられるものを選びます：ショップなら注文数、アプリならアクティブユーザー数、データ基盤なら処理した GB。プロダクトごとに主要な指標を 1 つに絞ります。' }
      ]
    },

    'allocation': {
      facts: [
        ['タグ / ラベル', 'リソースに付けるキーと値のペア（team=shop、env=prod）。請求データにコピーされる'],
        ['タグカバレッジ', '必須タグが付いているコストの割合。よくある目標は 90〜95% 以上'],
        ['共有コスト', '配分基準（クエリ、GB、CPU 時間）で分ける、直接コストに比例して分ける、均等に分ける、または中央で持つ'],
        ['ショーバックとチャージバック', 'ショーバックは各チームにコストを見せる。チャージバックは帳簿上でお金を移す。多くはショーバックから始める'],
        ['タグ付けできないコスト', '一部の行（サポート料金、一部のネットワーク、クレジット）はタグ付けできず、常にルールが必要']
      ],
      pitfalls: [
        '後から付けたタグ：請求データには通常、タグを設定した時点以降のタグしか含まれず、過去には反映されません。',
        '自由入力のタグ値（「Shop」「shop-team」「SHOP」）で、1 つの持ち主が 3 つに分かれてしまうこと。',
        '誰も理解できない凝った配分ルール。チームはコストではなくルールについて議論し始めます。',
        '合計が請求書の総額と一致しない配分。'
      ],
      uses: [
        '毎月のショーバックレポートで、各チームが自分のコストと推移を把握する。',
        'インフラコードのポリシーチェックで、team と env のタグがないリソースを拒否する。',
        'チームごとにアカウントやプロジェクトを分ける構成。タグがなくても持ち主が分かる。'
      ],
      interview: [
        { q: '共有データベースをどう配分しますか？', a: 'コストに連動する使用量ベースの配分基準（チームごとのクエリ時間、ストレージ、接続数など）を見つけ、それで分けます。配分基準がなければ、直接コストに比例して分けるか、中央のプラットフォーム予算で持ち、ルールを文書化します。' },
        { q: 'タグカバレッジが 60% です。どうしますか？', a: '短期的には、タグのないコストをアカウント、作成者、命名から追跡し、持ち主を割り当てます。長期的には、作成時のタグを必須にし、許可する値を標準化し、チームごとのカバレッジを毎週報告します。' },
        { q: 'ショーバックとチャージバック、どちらから始めますか？', a: '通常はショーバックです。会計処理を変えずに数字への信頼を築けます。配分が正確になり、チームがルールに合意したらチャージバックへ移ります。' }
      ]
    }
  });
})();
