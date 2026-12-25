/* Payments & Cards track: Intermediate lessons (level 'mid'): the systems inside a PSP (sample architecture),
 * tokenisation, settlement files and reconciliation, and the payments KPIs.
 * Stage is 800 x 450 px. NOTES panel; steps find their note line by a fixed key (notes() rows are [key, text]).
 * Every step paints its full end state, so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Every class and id starts with pay- (CSS: core.css + intermediate.css).
 * People, companies and figures are fictional examples; fee rates are example rates. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(n); };
  var f = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="pay-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var box = function (title, sub) { return '<b>' + title + '</b><small>' + sub + '</small>'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral pay-moral hidden' }); };

  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('payments mid ' + name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Inside a PSP: the systems map ======================= */
  var PS = notes('pay-psp-stack', [
    ['h1', '# サンプルアーキテクチャ：PSP での 1 回のカード決済'],
    ['c', '1. 決済画面：ホスト型フィールドがカードを保管庫へ送る'],
    ['v', '   保管庫（PCI ゾーン）：カード番号 → トークン'],
    ['g', '2. API ゲートウェイ：認証、冪等性キー、入力検証'],
    ['r', '3. リスクエンジン：数ミリ秒で不正スコア'],
    ['o', '4. ルーター：アクワイアラーを選ぶ（コスト、承認率、稼働状況）'],
    ['l', '5. 応答：全体で約 720 ms'],
    ['', ''],
    ['h2', '# 答えが出た後'],
    ['d', '- 台帳：すべての金額を複式で記録'],
    ['w', '- Webhook：何が起きたかをショップのサーバーに伝える'],
    ['s', '- 決済と照合：アクワイアラーのファイルを読む'],
    ['p', '- 入金と異議対応、KPI のためのデータウェアハウス'],
    ['', ''],
    ['h3', '# まとめ'],
    ['t', '決済とは、メッセージの流れと台帳である']
  ]);
  /* [id suffix, x, y, w, h, tone, title, sub] */
  var PS_N = [
    ['chk', 20, 40, 130, 64, 'blue', '決済画面', 'ホスト型フィールド · SDK'],
    ['api', 180, 40, 130, 64, 'blue', 'API ゲートウェイ', '認証 · 冪等性'],
    ['risk', 340, 40, 130, 64, 'red', 'リスクエンジン', '不正スコア'],
    ['rtr', 500, 40, 130, 64, 'purple', 'ルーター', 'アクワイアラーを選ぶ'],
    ['aqa', 660, 20, 130, 52, 'green', 'アクワイアラー A', '国内カード'],
    ['aqb', 660, 84, 130, 52, 'green', 'アクワイアラー B', '予備 · 海外カード'],
    ['vlt', 180, 176, 130, 64, 'amber', 'トークン保管庫', 'カード番号 ↔ トークン'],
    ['ldg', 340, 176, 130, 64, 'purple', '台帳', '複式記録'],
    ['stl', 660, 176, 130, 64, 'green', '決済（セトルメント）', 'ファイル · 照合'],
    ['whk', 340, 290, 130, 64, 'blue', 'Webhook', 'ショップに伝える'],
    ['dsp', 500, 290, 130, 64, 'red', '異議対応', 'チャージバック · 証拠'],
    ['pay', 660, 290, 130, 64, 'green', '入金', '加盟店に支払う'],
    ['dwh', 20, 290, 290, 64, 'gray', 'データウェアハウス', 'すべてのイベント → KPI と不正モデル']
  ];
  var PS_ID = PS_N.map(function (n) { return 'pay-ps-' + n[0]; });
  var P = function (k) { return PS_ID[k]; };
  var PS_WD = [
    'M 152 72 L 176 72',            /* 0 checkout -> api */
    'M 312 72 L 336 72',            /* 1 api -> risk */
    'M 472 72 L 496 72',            /* 2 risk -> router */
    'M 632 66 L 656 48',            /* 3 router -> acquirer A */
    'M 632 80 L 656 108',           /* 4 router -> acquirer B */
    'M 85 106 L 85 208 L 176 208',  /* 5 checkout -> vault */
    'M 245 106 L 245 172',          /* 6 api -> vault (token lookup) */
    'M 560 106 L 440 172',          /* 7 router -> ledger */
    'M 405 242 L 405 286',          /* 8 ledger -> webhooks */
    'M 656 208 L 474 208',          /* 9 settlement -> ledger (match) */
    'M 725 138 L 725 172',          /* 10 acquirer files -> settlement */
    'M 725 242 L 725 286',          /* 11 settlement -> payouts */
    'M 360 242 L 300 286'           /* 12 ledger -> warehouse */
  ];
  var PS_W = ids('pay-ps-w', PS_WD.length);
  /* latency budget of one authorisation, in ms */
  var PS_LAT = [['ショップ → API', 40, 'blue'], ['risk', 15, 'red'], ['route', 5, 'purple'], ['アクワイアラー → ネットワーク → イシュアー', 620, 'green'], ['back', 40, 'blue']];
  var PS_MS = sum(PS_LAT.map(function (l) { return l[1]; }));
  if (PS_MS !== 720 || PS_N.length !== 13) throw new Error('pay-psp-stack: data drifted');
  var PS_ALL = PS_ID.concat(['pay-ps-pci', 'pay-ps-lat', 'pay-ps-moral']);
  var psLat = (function () {
    return hd(f('レイテンシの予算：{0} ms', PS_MS)) + '<div class="pay-lat">' + PS_LAT.map(function (l) {
      var w = Math.max(5, Math.round(700 * l[1] / PS_MS));
      return '<span class="' + l[2] + '" style="width:' + w + 'px">' + (l[1] >= 40 ? l[1] + ' ms' : '') + '</span>';
    }).join('') + '</div>';
  })();
  var psPaint = function (a, n, w, hot, extra) {
    paint(a, PS_ALL, n.map(P).join(' ') + (extra ? ' ' + extra : ''));
    wires(a, PS_W, w.map(function (k) { return PS_W[k]; }).join(' '));
    mark(a, PS_ID, hot.map(P), 'pay-on');
  };
  var PS_CORE = [0, 1, 2, 3, 4, 5, 6], PS_CW = [0, 1, 2, 3, 4, 5, 6];

  S.push({
    level: 'mid', id: 'pay-psp-stack', title: 'PSP の内側：システム全体図', pillar: 'システム', file: 'psp-architecture.md',
    tag: 'サンプルアーキテクチャ：1 回のカード決済を<b>決済画面、保管庫、リスク、ルーター、アクワイアラー</b>の順に追い、その裏の<b>台帳</b>、決済、入金を見ます。',
    code: PS.code,
    html:
      I('pay-ps-pci', 166, 150, '<span class="region-l">PCI ゾーン</span>', { w: 158, h: 104, cls: 'region pay-pci hidden' }) +
      svg(PS_WD.map(function (d, k) { return wire(PS_W[k], d, { cls: (k === 9 || k === 12) ? 'dashed' : '' }); }).join('')) +
      PS_N.map(function (n, k) { return I(PS_ID[k], n[1], n[2], box(n[6], n[7]), { w: n[3], h: n[4], cls: 'pay-box ' + n[5] + ' hidden' }); }).join('') +
      I('pay-ps-lat', 20, 368, psLat, { w: 760, cls: 'card gray pay-card hidden' }) +
      moral('pay-ps-moral', 396, '決済とは、メッセージの流れと台帳である'),
    steps: [
      { line: PS.at('h1', 'c', 'v'), say: '購入者は PSP が提供する<b>ホスト型フィールド</b>にカードを入力します。番号は PCI ゾーンの<b>トークン保管庫</b>へ直接送られ、ショップにはトークンが返ります。', run: function (a) {
        psPaint(a, [0, 6], [5], [6], 'pay-ps-pci'); a.flash(P(6));
      }, wait: 4200 },
      { line: PS.at('g'), say: 'ショップのサーバーは、トークン、金額、<b>冪等性キー</b>を付けて <b>API ゲートウェイ</b>を呼びます。再送されたリクエストで二重に請求されることはありません。', run: function (a) {
        psPaint(a, [0, 6, 1], [5, 0, 6], [1], 'pay-ps-pci');
      }, wait: 4000 },
      { line: PS.at('r'), say: f('<b>リスクエンジン</b>が約 {0} ms で決済を採点します。頻度、端末、金額、履歴。スコアが高ければブロックするか 3-D セキュアに回します。', PS_LAT[1][1]), run: function (a) {
        psPaint(a, [0, 6, 1, 2], [5, 0, 6, 1], [2], 'pay-ps-pci');
      }, wait: 4000 },
      { line: PS.at('o'), say: '<b>ルーター</b>がアクワイアラーを選びます。国内カードは A（安く、承認も多い）、海外カードと A の不調時の予備は B です。', run: function (a) {
        psPaint(a, [0, 6, 1, 2, 3, 4, 5], PS_CW, [3, 4], 'pay-ps-pci');
      }, wait: 4000 },
      { line: PS.at('l'), say: f('アクワイアラーはネットワーク経由でイシュアーに依頼を送り、答えが戻ります。<b>{0} ms</b> の予算のほとんどは PSP の外で使われます。', PS_MS), run: function (a) {
        psPaint(a, PS_CORE, PS_CW, [4], 'pay-ps-pci pay-ps-lat'); a.flash('pay-ps-lat');
      }, wait: 4000 },
      { line: PS.at('h2', 'd', 'w'), say: 'すべての結果は複式で<b>台帳</b>に書かれます。PSP が各ショップに払う額、手数料、返金です。次に <b>Webhook</b> がショップのサーバーに伝え、注文が更新されます。', run: function (a) {
        psPaint(a, PS_CORE.concat([7, 9]), PS_CW.concat([7, 8]), [7, 9], 'pay-ps-pci');
      }, wait: 4400 },
      { line: PS.at('s'), say: '毎晩、アクワイアラーから<b>決済ファイル</b>が届きます。照合で全行を台帳と突き合わせてから、お金を払い出します。', run: function (a) {
        psPaint(a, PS_CORE.concat([7, 9, 8, 11]), PS_CW.concat([7, 8, 9, 10, 11]), [8, 11], 'pay-ps-pci');
      }, wait: 4000 },
      { line: PS.at('p'), say: '<b>異議対応</b>はチャージバックと証拠を扱います。<b>データウェアハウス</b>はすべてのイベントを集め、承認率 KPI の元データと不正モデルの学習データになります。', run: function (a) {
        psPaint(a, range(13), PS_CW.concat([7, 8, 9, 10, 11, 12]), [10, 12], 'pay-ps-pci');
      }, wait: 4200 },
      { line: PS.at('h3', 't'), say: '2 つの半分です。1 秒未満で答えるべき速い<b>メッセージの流れ</b>と、1 円たりとも失ってはならない慎重な<b>台帳</b>です。', run: function (a) {
        psPaint(a, range(13), PS_CW.concat([7, 8, 9, 10, 11, 12]), [], 'pay-ps-pci pay-ps-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Tokenisation ======================= */
  var TK = notes('pay-tokens', [
    ['h1', '# カード番号（PAN）：盗む側が欲しいもの'],
    ['p', '- 保存すると、つながるシステムがすべて PCI の対象になる'],
    ['', ''],
    ['h2', '# PSP トークン'],
    ['t1', '- 保管庫が PAN を持ち、ショップは tok_8Kd2pQx7 を持つ'],
    ['t2', '- その PSP でしか使えない：乗り換えには移行が必要'],
    ['', ''],
    ['h3', '# ネットワークトークン'],
    ['n1', '- カードネットワークがこのショップ用のトークン PAN を発行する'],
    ['n2', '- 決済ごとにワンタイムのクリプトグラムが付く'],
    ['n3', '- カードが再発行されても？トークンは有効のまま'],
    ['', ''],
    ['h4', '# 定期購入の更新：月 10,000 件'],
    ['r1', '- 保存カード：600 件失敗（6.0%）'],
    ['r2', '- ネットワークトークン：350 件失敗（3.5%）'],
    ['w', '- スマホのウォレットはデバイストークン + 生体認証'],
    ['x', '- トークンを PAN に戻せるのは保管庫だけ'],
    ['', ''],
    ['h5', '# まとめ'],
    ['t', 'カード番号ではなくトークンを保存する']
  ]);
  var TK_REN = 10000, TK_F0 = 600, TK_F1 = 350, TK_PRICE = 2400;
  var TK_REC = TK_F0 - TK_F1, TK_GAIN = TK_REC * TK_PRICE;
  var TK_P0 = (100 * TK_F0 / TK_REN).toFixed(1), TK_P1 = (100 * TK_F1 / TK_REN).toFixed(1);
  if (TK_REC !== 250 || TK_GAIN !== 600000 || TK_P0 !== '6.0' || TK_P1 !== '3.5') throw new Error('pay-tokens: data drifted');
  var TK_PAN = '4929 1234 5678 3456', TK_PAN2 = '4929 1234 9901 7781', TK_TOK = 'tok_8Kd2pQx7', TK_NT = '4929 8812 0045 7710';
  var TK_W = ['pay-tk-w0', 'pay-tk-w1', 'pay-tk-w2'];
  var TK_ALL = ['pay-tk-pan', 'pay-tk-psp', 'pay-tk-ntk', 'pay-tk-vault', 'pay-tk-tsp', 'pay-tk-chart', 'pay-tk-wal', 'pay-tk-lock', 'pay-tk-moral'];
  var tkPan = function (k) {
    return hd('カード番号（PAN）') + '<div class="pay-tkn">' + (k ? TK_PAN2 : TK_PAN) + '</div>' +
      li(k ? 'カードを紛失して<b>再発行</b>：新しい番号に' : '<b>機密</b>：保存すると PCI の対象になる');
  };
  var tkPsp = function (bad) {
    return hd('PSP トークン') + '<div class="pay-tkn">' + TK_TOK + '</div>' +
      li(bad ? 'まだ<b>古い</b>カードを指している：更新に失敗' : 'Hinoki Beans が保持。盗んでも役に立たない');
  };
  var tkNt = function (re) {
    return hd('ネットワークトークン') + '<div class="pay-tkn">' + TK_NT + '</div>' +
      li(re ? '同じトークンが<b>新しい</b>カードにひも付く' : 'Hinoki Beans 専用 · 毎回クリプトグラム');
  };
  var tkVault = function (re) {
    return hd('PayLoom のトークン保管庫') + li(TK_TOK + ' → ' + (re ? TK_PAN2 : TK_PAN).slice(0, 4) + ' •••• ' + (re ? TK_PAN : TK_PAN).slice(-4), 'pay-mono') +
      li('<b>デトークナイズ</b>できるのは保管庫だけ');
  };
  var tkBar = function (fails, t, lab) {
    var w = Math.round(300 * fails / TK_F0);
    return '<div class="pay-tkb"><span>' + lab + '</span><i class="' + t + '" style="width:' + w + 'px"></i><b>' + num(fails) + '</b></div>';
  };
  var TK_CHART = hd(f('更新 {0} 件中の失敗件数', num(TK_REN))) + tkBar(TK_F0, 'red', '保存カード') + tkBar(TK_F1, 'green', 'ネットワークトークン') +
    li(f('{0} 件を救済 × {1} = 月 <b>{2}</b>', num(TK_REC), yen(TK_PRICE), yen(TK_GAIN)));
  var tkPaint = function (a, on, w, st) {
    paint(a, TK_ALL, on); wires(a, TK_W, w);
    a.text('pay-tk-pan', tkPan(st.re)); a.text('pay-tk-psp', tkPsp(st.re)); a.text('pay-tk-ntk', tkNt(st.re)); a.text('pay-tk-vault', tkVault(st.re));
    tone(a, 'pay-tk-psp', st.re ? 'red' : 'blue');
    mark(a, ['pay-tk-pan', 'pay-tk-psp', 'pay-tk-ntk'], st.hot || [], 'pay-on');
  };

  S.push({
    level: 'mid', id: 'pay-tokens', title: 'トークン化：PSP トークンとネットワークトークン', pillar: 'セキュリティ', file: 'tokens.md',
    tag: 'カード番号を<b>トークン</b>に置き換えます。PSP トークンは PCI の対象範囲を減らし、<b>ネットワークトークン</b>はカードが再発行されても使え、承認率も上がります。',
    code: TK.code,
    html:
      svg(wire(TK_W[0], 'M 185 112 L 185 132', {}) + wire(TK_W[1], 'M 352 60 L 380 60', {}) + wire(TK_W[2], 'M 352 300 L 380 210', { cls: 'dashed' })) +
      I('pay-tk-pan', 20, 18, '', { w: 330, cls: 'card amber pay-card hidden' }) +
      I('pay-tk-psp', 20, 138, '', { w: 330, cls: 'card blue pay-card hidden' }) +
      I('pay-tk-ntk', 20, 258, '', { w: 330, cls: 'card purple pay-card hidden' }) +
      I('pay-tk-vault', 384, 18, '', { w: 396, cls: 'card amber pay-card hidden' }) +
      I('pay-tk-lock', 384, 136, hd('1 つの PSP に縛られる') + li('別の PSP へ移るには、カードデータの安全な<b>保管庫間の移行</b>が必要'), { w: 396, cls: 'card red pay-card hidden' }) +
      I('pay-tk-tsp', 384, 136, hd('ネットワークトークンサービス') + li('トークンを発行し、<b>クリプトグラム</b>を検証する') + li('イシュアーがカードを再発行するとひも付けを更新する'), { w: 396, cls: 'card purple pay-card hidden' }) +
      I('pay-tk-wal', 384, 136, hd('スマホのウォレット') + li('スマホが<b>デバイストークン</b>を持ち、指紋や顔で解錠する') + li('ショップは本当のカード番号を一切見ない'), { w: 396, cls: 'card green pay-card hidden' }) +
      I('pay-tk-chart', 384, 262, TK_CHART, { w: 396, cls: 'card gray pay-card hidden' }) +
      moral('pay-tk-moral', 400, 'カード番号ではなくトークンを保存する'),
    steps: [
      { line: TK.at('h1', 'p'), say: '<b>PAN</b>（カード番号）こそ不正者が盗むものです。保存すると、それに触れるすべてのシステムが <b>PCI DSS</b> の対象になります。', run: function (a) {
        tkPaint(a, 'pay-tk-pan', '', { hot: ['pay-tk-pan'] });
      }, wait: 3800 },
      { line: TK.at('h2', 't1'), say: f('PSP の<b>保管庫</b>が PAN を持ち、ショップにはトークン {0} を渡します。盗まれたトークンは PSP の外では役に立ちません。', TK_TOK), run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault', 'pay-tk-w0 pay-tk-w1', { hot: ['pay-tk-psp'] });
      }, wait: 4000 },
      { line: TK.at('t2'), say: '落とし穴：PSP トークンは<b>その PSP でしか使えません</b>。乗り換えるには、カードデータを保管庫から保管庫へ安全に移行する必要があります。', run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault pay-tk-lock', 'pay-tk-w0 pay-tk-w1', { hot: ['pay-tk-psp'] }); a.flash('pay-tk-lock');
      }, wait: 4000 },
      { line: TK.at('h3', 'n1', 'n2'), say: '<b>ネットワークトークン</b>はカードネットワークが発行する、このショップ専用の別の番号です。決済ごとにワンタイムの<b>クリプトグラム</b>が付くので、コピーしたトークンは再利用できません。', run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault pay-tk-ntk pay-tk-tsp', 'pay-tk-w0 pay-tk-w1 pay-tk-w2', { hot: ['pay-tk-ntk'] });
      }, wait: 4400 },
      { line: TK.at('n3'), say: 'Aoi がカードを紛失し、イシュアーは<b>新しい番号</b>のカードを送ります。PSP トークンは古いカードを指したままですが、ネットワークトークンは自動でひも付け直されます。', run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault pay-tk-ntk pay-tk-tsp', 'pay-tk-w0 pay-tk-w1 pay-tk-w2', { re: true, hot: ['pay-tk-pan', 'pay-tk-ntk'] });
      }, wait: 4400 },
      { line: TK.at('h4', 'r1', 'r2'), say: f('Hinoki Beans は月 {0} 件のコーヒー定期便を運営しています。保存カードでは {1} 件の更新が失敗し、ネットワークトークンでは {2} 件だけ。<b>月 {3}</b> を守れました。', num(TK_REN), num(TK_F0), num(TK_F1), yen(TK_GAIN)), run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault pay-tk-ntk pay-tk-chart', 'pay-tk-w0 pay-tk-w1', { re: true, hot: ['pay-tk-ntk'] }); a.flash('pay-tk-chart');
      }, wait: 4400 },
      { line: TK.at('w'), say: 'スマホのウォレットも同じ仕組みです。スマホが<b>デバイストークン</b>を持ち、指紋や顔で解錠します。ショップが本当の番号を見ることはありません。', run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault pay-tk-ntk pay-tk-wal pay-tk-chart', 'pay-tk-w0 pay-tk-w1', { re: true });
      }, wait: 4000 },
      { line: TK.at('x'), say: '最も守るべきは<b>デトークナイズ</b>、つまりトークンを PAN に戻す操作です。これができるのは保管庫だけで、厳しいアクセス制御と記録が伴います。', run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault pay-tk-ntk pay-tk-chart', 'pay-tk-w0 pay-tk-w1', { re: true }); a.flash('pay-tk-vault');
      }, wait: 3800 },
      { line: TK.at('h5', 't'), say: '自社システムにはトークンを置き、カード番号は保管庫に任せ、何度も請求するカードには<b>ネットワークトークン</b>を選びましょう。', run: function (a) {
        tkPaint(a, 'pay-tk-pan pay-tk-psp pay-tk-vault pay-tk-ntk pay-tk-chart pay-tk-moral', 'pay-tk-w0 pay-tk-w1', { re: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Settlement files and reconciliation ======================= */
  var RC = notes('pay-recon', [
    ['h1', '# 1 日分の売上に 3 つのデータ源'],
    ['s', '- 注文（OMS）、PSP の決済ファイル、銀行'],
    ['', ''],
    ['h2', '# 決済 ID で突き合わせる'],
    ['m', '- 4 件の注文がファイルの売上行と一致'],
    ['x1', '- #106 がない：オーソリ済みだが売上確定されていない'],
    ['x2', '- 古い注文 #077 のチャージバックに記録がない'],
    ['', ''],
    ['h3', '# 総額から純額へ'],
    ['g', '¥38,000 − 手数料 ¥1,235 − ¥4,000 − ¥1,500 = ¥31,265'],
    ['b', '- 12 月 3 日に銀行に ¥31,265：一致'],
    ['', ''],
    ['h4', '# 総額で記帳し、差異を追う'],
    ['j', '- 売上と手数料を別々の仕訳行に'],
    ['k', '- 一致率 80%、解消すべき差異が 2 件'],
    ['', ''],
    ['h5', '# まとめ'],
    ['t', '総額で記帳し、純額で照合し、すべての差異を追う']
  ]);
  var RC_MDR = 3.25, RC_CB = 4000, RC_CBF = 1500;
  var RC_O = [['#101', 10000], ['#102', 6000], ['#103', 14000], ['#104', 8000], ['#106', 12000]];
  var RC_SALES = sum(RC_O.slice(0, 4).map(function (o) { return o[1]; }));
  var RC_FEE = Math.round(RC_SALES * RC_MDR / 100);
  var RC_NET = RC_SALES - RC_FEE - RC_CB - RC_CBF;
  var RC_RATE = Math.round(100 * 4 / RC_O.length);
  if (RC_SALES !== 38000 || RC_FEE !== 1235 || RC_NET !== 31265 || RC_RATE !== 80) throw new Error('pay-recon: data drifted');
  /* settlement file lines: [label, amount] */
  var RC_F = RC_O.slice(0, 4).map(function (o) { return [f('{0} 売上', o[0]), o[1]]; }).concat([
    ['#077 チャージバック', -RC_CB], ['チャージバック手数料', -RC_CBF], [f('手数料 {0}%', RC_MDR), -RC_FEE], ['入金（ペイアウト）', RC_NET]]);
  var RC_OI = ids('pay-rc-o', 5), RC_FI = ids('pay-rc-f', 8);
  var RC_ALL = ['pay-rc-ho', 'pay-rc-hf', 'pay-rc-hb', 'pay-rc-b0', 'pay-rc-sum', 'pay-rc-moral'].concat(RC_OI, RC_FI);
  var RC_BASE = 'pay-rc-ho pay-rc-hf pay-rc-hb pay-rc-b0 ' + RC_OI.join(' ') + ' ' + RC_FI.join(' ');
  var rcRow = function (l, v) { return '<span>' + l + '</span><b>' + yen(v) + '</b>'; };
  /* st: tones for the 5 order rows, 8 file rows, 1 bank row */
  var rcPaint = function (a, st, sumHtml, extra) {
    paint(a, RC_ALL, RC_BASE + (sumHtml ? ' pay-rc-sum' : '') + (extra ? ' ' + extra : ''));
    RC_OI.forEach(function (id, k) { tone(a, id, st[0][k]); });
    RC_FI.forEach(function (id, k) { tone(a, id, st[1][k]); });
    tone(a, 'pay-rc-b0', st[2]);
    if (sumHtml) a.text('pay-rc-sum', sumHtml);
  };
  var G = 'gray', GR = 'green', R = 'red', A = 'amber';
  var RC_S0 = [[G, G, G, G, G], [G, G, G, G, G, G, G, G], G];
  var RC_S1 = [[GR, GR, GR, GR, G], [GR, GR, GR, GR, G, G, G, G], G];
  var RC_S2 = [[GR, GR, GR, GR, R], [GR, GR, GR, GR, G, G, G, G], G];
  var RC_S3 = [[GR, GR, GR, GR, R], [GR, GR, GR, GR, A, A, G, G], G];
  var RC_S4 = [[GR, GR, GR, GR, R], [GR, GR, GR, GR, A, A, A, A], G];
  var RC_S5 = [[GR, GR, GR, GR, R], [GR, GR, GR, GR, A, A, A, GR], GR];
  var RC_GROSS = hd('総額から純額へ') + li(f('売上 {0} − 手数料 {1} − チャージバック {2} − 手数料 {3} = <b>{4}</b>', yen(RC_SALES), yen(RC_FEE), yen(RC_CB), yen(RC_CBF), yen(RC_NET)), 'pay-mono');
  var RC_JRN = hd('仕訳（純額ではなく総額で記帳）') + li(f('銀行 {0} · カード手数料 {1} · チャージバック {2} · 異議手数料 {3} | 売上 {4}', yen(RC_NET), yen(RC_FEE), yen(RC_CB), yen(RC_CBF), yen(RC_SALES)), 'pay-mono');
  var RC_KPI = hd('日次の照合レポート') + li(f('一致率 <b>{0}%</b>（5 件中 4 件）· 未解消の差異 <b>2</b> 件 · 最古 <b>0 日</b>', RC_RATE));

  S.push({
    level: 'mid', id: 'pay-recon', title: '決済ファイルと照合', pillar: '運用', file: 'reconciliation.md',
    tag: '注文、PSP の<b>決済ファイル</b>、銀行入金を 1 行ずつ突き合わせます。すべての<b>差異</b>が説明できて初めて、お金が正しいと言えます。',
    code: RC.code,
    html:
      I('pay-rc-ho', 20, 14, box('注文（OMS）', 'ショップが売ったと思っているもの'), { w: 230, h: 52, cls: 'pay-box blue hidden' }) +
      I('pay-rc-hf', 270, 14, box('PSP の決済ファイル', 'PayLoom が払ったと言っているもの'), { w: 270, h: 52, cls: 'pay-box purple hidden' }) +
      I('pay-rc-hb', 560, 14, box('銀行の明細', '実際の入金'), { w: 220, h: 52, cls: 'pay-box green hidden' }) +
      RC_O.map(function (o, k) { return I(RC_OI[k], 20, 76 + k * 30, rcRow(f('{0} 支払済み', o[0]), o[1]), { w: 230, cls: 'pay-rr gray hidden' }); }).join('') +
      RC_F.map(function (l, k) { return I(RC_FI[k], 270, 76 + k * 30, rcRow(l[0], l[1]), { w: 270, cls: 'pay-rr gray hidden' + (k === 7 ? ' pay-rr-tot' : '') }); }).join('') +
      I('pay-rc-b0', 560, 76, rcRow('12 月 3 日 · PayLoom', RC_NET), { w: 220, cls: 'pay-rr gray hidden' }) +
      I('pay-rc-sum', 20, 322, '', { w: 760, cls: 'card gray pay-card hidden' }) +
      moral('pay-rc-moral', 400, '総額で記帳し、純額で照合し、すべての差異を追う'),
    steps: [
      { line: RC.at('h1', 's'), say: 'Hinoki Coffee のオンラインショップが 12 月 1 日を締めます。経理には<b>3 つのデータ源</b>があります。注文システム、PayLoom の決済ファイル、銀行の明細です。', run: function (a) {
        rcPaint(a, RC_S0, '');
      }, wait: 3800 },
      { line: RC.at('h2', 'm'), say: '<b>決済 ID</b> で注文とファイルの行を突き合わせます。4 件の注文が同じ金額の売上行と一致します。', run: function (a) {
        rcPaint(a, RC_S1, '');
      }, wait: 3600 },
      { line: RC.at('x1'), say: '注文 <b>#106</b> は支払済みになっていますが、ファイルにありません。オーソリはされたものの<b>売上確定</b>されず、確保が期限切れになったため、ショップには支払われていません。', run: function (a) {
        rcPaint(a, RC_S2, hd('差異 1 · #106') + li('売上確定のジョブが失敗。ジョブを直し、客に再請求するか注文を取り消す。')); a.flash(RC_OI[4]);
      }, wait: 4200 },
      { line: RC.at('x2'), say: f('ファイルには古い注文 #077 の<b>チャージバック</b> {0} と手数料 {1} があります。注文システムはそれを何も知りません。', yen(RC_CB), yen(RC_CBF)), run: function (a) {
        rcPaint(a, RC_S3, hd('差異 2 · #077') + li('注文に取消を記録し、証拠を添えて異議対応のケースを開く。')); a.flash(RC_FI[4] + ' ' + RC_FI[5]);
      }, wait: 4200 },
      { line: RC.at('h3', 'g'), say: f('PayLoom は<b>純額</b>で払います。売上 {0} から手数料 {1}、チャージバックとその手数料を引くと、入金額は {2} です。', yen(RC_SALES), yen(RC_FEE), yen(RC_NET)), run: function (a) {
        rcPaint(a, RC_S4, RC_GROSS); a.flash(RC_FI[7]);
      }, wait: 4200 },
      { line: RC.at('b'), say: f('12 月 3 日、銀行に PayLoom から {0} の入金があります。入金行と同額なので、<b>現金は一致</b>です。', yen(RC_NET)), run: function (a) {
        rcPaint(a, RC_S5, RC_GROSS); a.flash('pay-rc-b0');
      }, wait: 3800 },
      { line: RC.at('h4', 'j'), say: '<b>総額</b>で記帳します。売上は全額で、カード手数料とチャージバックはそれぞれ別の行に。純額の入金だけを記帳すると、本当の手数料コストが見えなくなります。', run: function (a) {
        rcPaint(a, RC_S5, RC_JRN);
      }, wait: 4200 },
      { line: RC.at('k'), say: f('日次レポートは<b>一致率</b>（{0}%）と、未解消の差異とその経過日数を示します。何週間も放置した差異は、誰にも見つけられないお金になります。', RC_RATE), run: function (a) {
        rcPaint(a, RC_S5, RC_KPI);
      }, wait: 4000 },
      { line: RC.at('h5', 't'), say: '毎日、注文とファイル、ファイルと銀行を突き合わせ、すべての差異に担当者と期限を付けましょう。', run: function (a) {
        rcPaint(a, RC_S5, RC_KPI, 'pay-rc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Payments KPIs ======================= */
  var KP = notes('pay-kpis', [
    ['h1', '# 1 か月分のオンラインカード決済'],
    ['a', '- 試行 20,000 件'],
    ['p', '- 初回承認 18,400 件 = 92.0%'],
    ['d', '- 拒否：ソフト 1,200 件、ハード 400 件'],
    ['r', '- スマートリトライでソフト 300 件を回復：93.5%'],
    ['', ''],
    ['h2', '# コストとリスク'],
    ['c', '- 決済受付コスト =（手数料 + 不正 + 異議手数料）÷ 取扱高'],
    ['f', '- 不正：取扱高に対するベーシスポイント（1 bp = 0.01%）'],
    ['b', '- チャージバック比率 = チャージバック ÷ 売上'],
    ['l', '- 決済経路のレイテンシ（p95）と稼働率'],
    ['', ''],
    ['h3', '# あわせて読む'],
    ['x', '- 不正ルールを厳しくすると：不正は減り、承認も減る'],
    ['', ''],
    ['h4', '# まとめ'],
    ['t', '承認率は売上そのもの。不正とコストと一緒に読む']
  ]);
  var KP_ATT = 20000, KP_APP = 18400, KP_SOFT = 1200, KP_HARD = 400, KP_RET = 300, KP_AOV = 8000, KP_MDR = 3.25;
  var KP_FIN = KP_APP + KP_RET, KP_VOL = KP_FIN * KP_AOV, KP_FEES = Math.round(KP_VOL * KP_MDR / 100);
  var KP_FRAUD = 299200, KP_CB = 37, KP_CBF = 1500, KP_P95 = 850, KP_UP = 99.95;
  var KP_R1 = (100 * KP_APP / KP_ATT).toFixed(1), KP_R2 = (100 * KP_FIN / KP_ATT).toFixed(1);
  var KP_BPS = Math.round(10000 * KP_FRAUD / KP_VOL);
  var KP_COST = (100 * (KP_FEES + KP_FRAUD + KP_CB * KP_CBF) / KP_VOL).toFixed(2);
  var KP_CBR = (100 * KP_CB / KP_FIN).toFixed(2);
  var KP_DOWN = Math.round((100 - KP_UP) / 100 * 30 * 24 * 60 * 10) / 10;
  if (KP_APP + KP_SOFT + KP_HARD !== KP_ATT || KP_R1 !== '92.0' || KP_R2 !== '93.5' || KP_VOL !== 149600000 || KP_FEES !== 4862000 ||
    KP_BPS !== 20 || KP_COST !== '3.49' || KP_CBR !== '0.20' || KP_DOWN !== 21.6) throw new Error('pay-kpis: data drifted');
  var KP_BW = 560, KP_BX = 200;
  var kpW = function (n) { return Math.round(KP_BW * n / KP_ATT); };
  /* tiles: [name, value, formula, tone] */
  var KP_T = [
    ['承認率', KP_R2 + '%', f('{0} ÷ {1}', num(KP_FIN), num(KP_ATT)), 'green'],
    ['決済受付コスト', KP_COST + '%', '手数料 + 不正 + 異議手数料', 'amber'],
    ['不正', f('{0} bps', KP_BPS), f('{0} ÷ 取扱高', yen(KP_FRAUD)), 'red'],
    ['チャージバック比率', KP_CBR + '%', f('{0} ÷ 売上 {1} 件', KP_CB, num(KP_FIN)), 'red'],
    ['オーソリのレイテンシ p95', f('{0} ms', KP_P95), '95% はこれより速く応答', 'blue'],
    ['稼働率', KP_UP + '%', f('月に約 {0} 分の停止', KP_DOWN), 'blue']
  ];
  var KP_TI = ids('pay-kp-t', 6);
  var KP_ALL = ['pay-kp-la', 'pay-kp-ba', 'pay-kp-na', 'pay-kp-lp', 'pay-kp-bp', 'pay-kp-np', 'pay-kp-bs', 'pay-kp-bh', 'pay-kp-lr', 'pay-kp-br', 'pay-kp-nr', 'pay-kp-link', 'pay-kp-moral'].concat(KP_TI);
  var KP_FUN = 'pay-kp-la pay-kp-ba pay-kp-na pay-kp-lp pay-kp-bp pay-kp-np pay-kp-bs pay-kp-bh';
  var kpPaint = function (a, on, hot) {
    paint(a, KP_ALL, on); mark(a, KP_TI, hot || [], 'pay-on');
  };
  var kpTiles = function (n) { return KP_TI.slice(0, n).join(' '); };

  S.push({
    level: 'mid', id: 'pay-kpis', title: '決済 KPI：承認、コスト、リスク', pillar: 'KPI', file: 'kpis.md',
    tag: '1 か月分のカード決済を 6 つの数字で：<b>承認率</b>、決済受付コスト、不正、チャージバック比率、レイテンシ、稼働率。そして、なぜあわせて読むのか。',
    code: KP.code,
    html:
      I('pay-kp-la', 20, 22, '試行', { w: 170, cls: 'pay-flab hidden' }) +
      I('pay-kp-ba', KP_BX, 16, '', { w: kpW(KP_ATT), h: 30, cls: 'pay-bar gray hidden' }) +
      I('pay-kp-na', KP_BX + 8, 22, num(KP_ATT), { w: 120, cls: 'pay-fnum hidden' }) +
      I('pay-kp-lp', 20, 64, '初回承認', { w: 170, cls: 'pay-flab hidden' }) +
      I('pay-kp-bp', KP_BX, 58, '', { w: kpW(KP_APP), h: 30, cls: 'pay-bar green hidden' }) +
      I('pay-kp-np', KP_BX + 8, 64, f('{0} · {1}%', num(KP_APP), KP_R1), { w: 200, cls: 'pay-fnum hidden' }) +
      I('pay-kp-bs', KP_BX + kpW(KP_APP) - 300, 96, f('ソフト {0}', num(KP_SOFT)), { w: 150, cls: 'pay-tag amber hidden' }) +
      I('pay-kp-bh', KP_BX + kpW(KP_APP) - 140, 96, f('ハード {0}', num(KP_HARD)), { w: 140, cls: 'pay-tag red hidden' }) +
      I('pay-kp-lr', 20, 140, 'スマートリトライ後', { w: 170, cls: 'pay-flab hidden' }) +
      I('pay-kp-br', KP_BX, 134, '', { w: kpW(KP_FIN), h: 30, cls: 'pay-bar green hidden' }) +
      I('pay-kp-nr', KP_BX + 8, 140, f('{0} · {1}%', num(KP_FIN), KP_R2), { w: 200, cls: 'pay-fnum hidden' }) +
      KP_T.map(function (t, k) {
        return I(KP_TI[k], 20 + (k % 3) * 256, 182 + Math.floor(k / 3) * 104,
          '<div class="pay-kn">' + t[0] + '</div><div class="pay-kv">' + t[1] + '</div><div class="pay-kf">' + t[2] + '</div>', { w: 244, h: 92, cls: 'pay-kpi ' + t[3] + ' hidden' });
      }).join('') +
      I('pay-kp-link', 150, 230, '⟷ トレードオフ', { w: 220, cls: 'pay-tag purple hidden' }) +
      moral('pay-kp-moral', 400, '承認率は売上そのもの。不正とコストと一緒に読む'),
    steps: [
      { line: KP.at('h1', 'a'), say: f('Hinoki Coffee のオンラインショップの 1 か月：カード決済の試行は <b>{0}</b> 件です。', num(KP_ATT)), run: function (a) {
        kpPaint(a, 'pay-kp-la pay-kp-ba pay-kp-na');
      }, wait: 3200 },
      { line: KP.at('p', 'd'), say: f('{0} 件が初回で承認され、<b>承認率は {1}%</b>。拒否のうち {2} 件は<b>ソフト</b>（後で再試行可）、{3} 件は<b>ハード</b>（盗難や解約済みのカード）でした。', num(KP_APP), KP_R1, num(KP_SOFT), num(KP_HARD)), run: function (a) {
        kpPaint(a, KP_FUN);
      }, wait: 4200 },
      { line: KP.at('r'), say: f('ソフト拒否を時間や経路を変えて<b>スマートリトライ</b>すると {0} 件を回復し、{1}% になります。ハード拒否は決して再試行しないこと。ネットワークからペナルティを受けます。', num(KP_RET), KP_R2), run: function (a) {
        kpPaint(a, KP_FUN + ' pay-kp-lr pay-kp-br pay-kp-nr ' + kpTiles(1), [KP_TI[0]]);
      }, wait: 4200 },
      { line: KP.at('h2', 'c'), say: f('<b>決済受付コスト</b>は手数料、不正損失、異議手数料を足し、取扱高 {0} で割ったもので {1}% です。MDR だけより実態に近いコストです。', yen(KP_VOL), KP_COST), run: function (a) {
        kpPaint(a, KP_FUN + ' pay-kp-lr pay-kp-br pay-kp-nr ' + kpTiles(2), [KP_TI[1]]);
      }, wait: 4200 },
      { line: KP.at('f'), say: f('不正は取扱高に対する<b>ベーシスポイント</b>で数えます。損失 {0} は {1} bps（0.{1}%）です。', yen(KP_FRAUD), KP_BPS), run: function (a) {
        kpPaint(a, KP_FUN + ' pay-kp-lr pay-kp-br pay-kp-nr ' + kpTiles(3), [KP_TI[2]]);
      }, wait: 3800 },
      { line: KP.at('b'), say: f('<b>チャージバック比率</b>：売上 {1} 件に対し異議 {0} 件 = {2}%。ネットワークは比率の高い加盟店を、追加手数料のかかるモニタリングプログラムの対象にします。', KP_CB, num(KP_FIN), KP_CBR), run: function (a) {
        kpPaint(a, KP_FUN + ' pay-kp-lr pay-kp-br pay-kp-nr ' + kpTiles(4), [KP_TI[3]]);
      }, wait: 4200 },
      { line: KP.at('l'), say: f('エンジニアリングの KPI：<b>p95 レイテンシ</b> {0} ms、<b>稼働率</b> {1}%、月に約 {2} 分の停止です。遅い、または止まった決済画面は売上の損失です。', KP_P95, KP_UP, KP_DOWN), run: function (a) {
        kpPaint(a, KP_FUN + ' pay-kp-lr pay-kp-br pay-kp-nr ' + kpTiles(6), [KP_TI[4], KP_TI[5]]);
      }, wait: 4200 },
      { line: KP.at('h3', 'x'), say: 'KPI を 1 つだけで読まないこと。不正ルールを厳しくすると<b>不正の bps</b> は下がりますが、善良な客も拒否するので<b>承認率</b>が下がります。', run: function (a) {
        kpPaint(a, KP_FUN + ' pay-kp-lr pay-kp-br pay-kp-nr ' + kpTiles(6) + ' pay-kp-link', [KP_TI[0], KP_TI[2]]);
      }, wait: 4200 },
      { line: KP.at('h4', 't'), say: '承認率の 1 ポイントは売上です。カードの種類、イシュアーの国、アクワイアラー別に追い、常に不正とコストと並べて見ましょう。', run: function (a) {
        kpPaint(a, KP_FUN + ' pay-kp-lr pay-kp-br pay-kp-nr ' + kpTiles(6) + ' pay-kp-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pay-psp-stack': {
      facts: [
        ['ホスト型フィールド', 'ショップのページ内に PSP のドメインから表示されるカード入力欄。カードデータがショップのサーバーに触れない'],
        ['冪等性キー', 'リクエストに付ける一意の ID。同じキーが 2 回来ても、再請求せず最初の結果を返す'],
        ['トークン保管庫', 'トークンとカード番号を対応付ける厳重に管理された保管場所。PCI ゾーンの中心'],
        ['ルーティング', 'どのアクワイアラーに決済を送るかを、コスト、承認率、カードの種類、アクワイアラーの稼働状況で選ぶこと'],
        ['台帳', 'PSP が払うべき・受け取るべきすべての金額を、追記のみの複式で記録したもの'],
        ['Webhook', '決済イベントが起きたとき、PSP からショップのサーバーへ送られる HTTP 呼び出し']
      ],
      pitfalls: [
        'PSP の API 応答だけを唯一の真実として扱う：Webhook のイベントは必ず保存し、決済ファイルと照合する。',
        '冪等性キーなしでタイムアウトした決済を再試行し、客に二重請求してしまう。',
        '保管庫をほかのすべてと同じネットワークに置き、全システムを PCI の対象にしてしまう。'
      ],
      uses: [
        'マーケットプレイスや大手小売の決済基盤を設計する。',
        '1 つの PSP にするか、複数 PSP の上に決済オーケストレーション層を置くかを選ぶ。',
        'カードデータがどこを流れ、どこを流れないかを監査人に説明する。'
      ],
      interview: [
        { q: '決済 API になぜ冪等性キーが必要なのですか？', a: 'ネットワークは失敗し、クライアントは再試行します。キーがあれば、繰り返されたリクエストは元の結果を返すので、客への請求は 1 回だけです。' },
        { q: 'ステータス付きの決済テーブルだけでなく、なぜ台帳を持つのですか？', a: 'お金は釣り合っていなければならないからです。複式の台帳は売上、手数料、返金、入金というすべての動きを記録するので、残高を証明し照合できます。ステータスだけでは履歴が失われます。' }
      ]
    },
    'pay-tokens': {
      facts: [
        ['PAN', 'カード番号（primary account number）：カードに書かれた長い番号'],
        ['PSP トークン', 'PSP の保管庫に保存されたカードへの参照。その PSP でしか使えない'],
        ['ネットワークトークン', 'カードネットワークのトークンサービスが発行するトークン。1 つの加盟店や端末に限定される'],
        ['クリプトグラム', 'ネットワークトークンの決済ごとに作られるワンタイムの値。コピーしたトークンは再利用できない'],
        ['ライフサイクル更新', 'イシュアーがカードを再発行すると、ネットワークがトークンを新しいカードにひも付け続ける'],
        ['デトークナイズ', 'トークンを PAN に戻すこと。保管庫だけに許され、記録が残る']
      ],
      pitfalls: [
        'トークンで PCI の義務がすべてなくなると考える：カードデータを集めるシステムと保管庫は依然として対象。',
        'デバッグログにカード番号を全桁記録し、ログシステムを対象範囲に入れてしまう。',
        '出口計画なしで PSP トークンの上に構築する：カードデータを別の PSP へ移行できるかを早めに聞く。'
      ],
      uses: [
        '定期購入と保存カード：ネットワークトークンで更新の失敗が減る。',
        'アプリやウェブのワンクリック決済。',
        'デバイストークンを持つスマホのウォレットやウェアラブル。'
      ],
      interview: [
        { q: 'PSP トークンとネットワークトークンの違いは？', a: 'PSP トークンは 1 つの PSP の保管庫内の参照で、そこでしか使えません。ネットワークトークンはカードネットワークが発行し、その加盟店ならプロセッサーをまたいで使え、決済ごとにクリプトグラムが付き、カードが再発行されても有効です。' },
        { q: 'ネットワークトークンはなぜ承認率を上げられるのですか？', a: 'イシュアーはクリプトグラムを信頼でき、カードが変わるとトークンも更新されるので、期限切れや差し替えのカードによる失敗が減るからです。' }
      ]
    },
    'pay-recon': {
      facts: [
        ['決済ファイル', '1 回の入金の内訳となる、PSP やアクワイアラーの売上、返金、手数料、調整の一覧'],
        ['総額と純額', '総額 = 売上の全額、純額 = 手数料や控除を引いて支払われる額'],
        ['差異', '2 つのデータ源の間で一致しない行'],
        ['一致率', '自動で一致したレコードの割合'],
        ['売上確定の失敗', 'オーソリされたが売上確定されず、支払われない決済'],
        ['チャージバックの控除', '異議のあった金額が後の入金から差し引かれること']
      ],
      pitfalls: [
        '純額の入金を売上として記帳し、カード手数料とチャージバックを隠してしまう。',
        '金額だけで突き合わせる：同額の 2 件の注文が入れ替わる。決済 ID で突き合わせる。',
        '古い差異を月末まで溜め込み、原因を誰も覚えていない。'
      ],
      uses: [
        'オンラインでカード決済を受けるすべての事業の日次締め。',
        '売上確定の失敗や返金漏れによる失われた売上を見つける。',
        'PSP が契約どおりの手数料率で請求したかを確認する。'
      ],
      interview: [
        { q: '入金額がその日の売上と違うことがあるのはなぜですか？', a: '手数料が差し引かれ、前日以前の返金やチャージバックが相殺され、一部の売上が保留されることもあり、ある日の売上確定が別の日に決済されることもあるからです。' },
        { q: '照合ジョブをどう設計しますか？', a: '注文、決済ファイル、銀行の行を読み込み、決済 ID で突き合わせ、次に入金 ID で銀行と突き合わせます。すべての差異に理由、担当者、経過日数を付け、手数料を別行にして総額で記帳します。' }
      ]
    },
    'pay-kpis': {
      facts: [
        ['承認率（オーソリ承認率）', '承認 ÷ 決済の試行。初回と再試行後の両方を追う'],
        ['ソフト拒否とハード拒否', 'ソフト：後で成功するかもしれない（例：残高不足）· ハード：成功しない（例：盗難カード）'],
        ['決済受付コスト', '（手数料 + 不正損失 + 異議コスト）÷ 取扱高'],
        ['ベーシスポイント（bp）', '0.01%。不正は取扱高に対する bps で報告されることが多い'],
        ['チャージバック比率', '一定期間のチャージバック ÷ 売上。ネットワークが監視する'],
        ['p95 レイテンシ', 'リクエストの 95% がこの値より速い']
      ],
      pitfalls: [
        '承認率が下がっているのに、不正が少ないと喜ぶ：善良な客を拒否しているかもしれない。',
        'ハード拒否を何度も再試行し、ネットワークからペナルティを受ける。',
        '件数と金額を混同する：件数で見た不正と金額で見た不正は違う話をする。'
      ],
      uses: [
        'CFO と EC 責任者向けの毎週の決済ダッシュボード。',
        'ルーティングテストでアクワイアラーや PSP を比較する。',
        '損失と失った売上のバランスを取る、不正対策チームの目標設定。'
      ],
      interview: [
        { q: '承認率が一晩で 93% から 88% に下がりました。最初に何を確認しますか？', a: 'アクワイアラー、イシュアー、カードの種類、国、拒否コード別に分けます。特定のアクワイアラーやイシュアーに偏るなら障害の可能性が高く、新しい不正ルールなら特定の拒否理由の急増として現れます。' },
        { q: 'なぜ MDR だけでなく決済受付コストを測るのですか？', a: '不正損失、異議手数料、固定手数料がかなり加わることがあり、利益に影響するのは売上 1 円あたりの総コストだからです。' }
      ]
    }
  });
})();
