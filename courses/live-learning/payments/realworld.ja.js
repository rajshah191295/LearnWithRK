/* Payments & Cards track: Real world lessons (level 'pro'): an acquirer outage during a sale (incident and
 * blameless review), the Japan payments market, and a client project choosing a PSP for a Japanese retailer.
 * Stage is 800 x 450 px. NOTES panel; steps find their note line by a fixed key (notes() rows are [key, text]).
 * Every step paints its full end state, so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Every class and id starts with pay- (CSS: core.css + realworld.css).
 * People, companies and figures are fictional examples. */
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
          if (!arguments[k] || i < 0) throw new Error('payments pro ' + name + ': note key not found: ' + arguments[k]);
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

  /* ======================= 1. Incident: acquirer outage in the year-end sale ======================= */
  var OI = notes('pay-outage', [
    ['h1', '# 20:00 · Sakura Mart の年末セール開始'],
    ['n', '毎分 200 件のカード決済、承認率 93%'],
    ['', ''],
    ['h2', '# タイムライン'],
    ['e1', '20:12 アクワイアラー A がタイムアウト、承認率が 61% に低下'],
    ['e2', '20:14 アクワイアラー別の承認率でアラート'],
    ['e3', '20:16 タイムアウトは「不明」：やみくもに再試行しない'],
    ['e4', '20:19 ルーターがアクワイアラー B へフェイルオーバー：90%'],
    ['e5', '21:05 A が正常化、トラフィックを段階的に戻す'],
    ['', ''],
    ['h3', '# 影響'],
    ['i1', '- 7 分 × 200 ×（93% − 61%）= 失敗 448 件'],
    ['i2', '- 180 人が再試行して支払い、268 件の注文を失う'],
    ['', ''],
    ['h4', '# ブレームレスレビュー：対策'],
    ['a1', '- 承認率で 2 分後に自動フェイルオーバー'],
    ['a2', '- 再試行には必ず冪等性キー、不明なオーソリは取り消す'],
    ['a3', '- ゲームデイ：四半期ごとに意図的にアクワイアラーを切り替える'],
    ['', ''],
    ['h5', '# まとめ'],
    ['t', 'アクワイアラー別の承認率を監視し、自動でフェイルオーバーする']
  ]);
  var OI_PM = 200, OI_OK = 93, OI_LOW = 61, OI_B = 90, OI_T0 = 12, OI_T1 = 19, OI_RET = 180, OI_AOV = 6000;
  var OI_MIN = OI_T1 - OI_T0, OI_FAIL = OI_MIN * OI_PM * (OI_OK - OI_LOW) / 100, OI_LOST = OI_FAIL - OI_RET, OI_LOSTY = OI_LOST * OI_AOV;
  if (OI_MIN !== 7 || OI_FAIL !== 448 || OI_LOST !== 268 || OI_LOSTY !== 1608000) throw new Error('pay-outage: data drifted');
  var OX = function (m) { return 70 + 10 * m; };
  var OY = function (r) { return Math.round(206 - (r - 50) * 3.2); };
  var OI_WD = [
    f('M {0} {1} L {2} {1}', OX(0), OY(OI_OK), OX(OI_T0)),
    f('M {0} {1} L {2} {3} L {4} {3}', OX(OI_T0), OY(OI_OK), OX(OI_T0 + 1), OY(OI_LOW), OX(OI_T1)),
    f('M {0} {1} L {2} {3} L {4} {3}', OX(OI_T1), OY(OI_LOW), OX(OI_T1 + 1), OY(OI_B), OX(65)),
    f('M {0} {1} L {2} {3} L {4} {3}', OX(65), OY(OI_B), OX(66), OY(OI_OK), OX(70)),
    'M 612 290 L 656 262', 'M 612 312 L 656 346'
  ];
  var OI_W = ids('pay-oi-w', OI_WD.length), OI_LW = OI_W.slice(0, 4);
  var OI_ALLI = ['pay-oi-frame', 'pay-oi-y0', 'pay-oi-y1', 'pay-oi-x0', 'pay-oi-x1', 'pay-oi-x2', 'pay-oi-rd', 'pay-oi-pin', 'pay-oi-pl',
    'pay-oi-ev', 'pay-oi-rt', 'pay-oi-qa', 'pay-oi-qb', 'pay-oi-imp', 'pay-oi-act', 'pay-oi-moral'];
  var OI_CH = 'pay-oi-frame pay-oi-y0 pay-oi-y1 pay-oi-x0 pay-oi-x1 pay-oi-x2 pay-oi-rd';
  var OI_SYS = 'pay-oi-rt pay-oi-qa pay-oi-qb';
  var OI_EV = [
    hd('20:00 · すべて正常') + li(f('毎分 {0} 件の決済、承認率 {1}%', OI_PM, OI_OK)) + li('すべてのトラフィックはアクワイアラー A へ'),
    hd('20:12 · アクワイアラー A が遅くなる') + li('リクエストが 10 秒でタイムアウト') + li('PSP はそれをショップに拒否として返す'),
    hd('20:14 · アラートが鳴る') + li('エラーは正常に見えた：タイムアウトが拒否として返っていた') + li('アクワイアラー A の承認率で気づけた'),
    hd('20:16 · 不明な結果') + li('タイムアウトでも、イシュアーでは承認されているかもしれない') + li('再試行は同じ冪等性キーでのみ、残りは取り消す'),
    hd('20:19 · フェイルオーバー') + li('当番がルーターをアクワイアラー B に切り替える') + li(f('B の承認率は {0}%：国内カードの承認は A より少ない', OI_B)),
    hd('21:05 · 通常に戻る') + li('アクワイアラー A が再び正常に') + li('トラフィックを戻す：10%、次に 50%、そして 100%')
  ];
  var OI_PIN = [null, OI_T0, 14, 16, OI_T1, 65];
  var OI_RD = [OI_OK, OI_LOW, OI_LOW, OI_LOW, OI_B, OI_OK];
  /* router traffic: [share to A, share to B, A tone] */
  var OI_RT = [[100, 0, 'green'], [100, 0, 'red'], [100, 0, 'red'], [100, 0, 'red'], [0, 100, 'red'], [100, 0, 'green']];
  var clock = function (m) { var h = 20 + Math.floor(m / 60), mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; };
  var oiPaint = function (a, on, ev, segs) {
    paint(a, OI_ALLI, OI_CH + ' ' + on);
    wires(a, OI_W, OI_LW.slice(0, segs).join(' ') + (on.indexOf('pay-oi-rt') >= 0 ? ' pay-oi-w4 pay-oi-w5' : ''));
    var p = OI_PIN[ev];
    if (p === null) a.hide('pay-oi-pin pay-oi-pl');
    else { a.show('pay-oi-pin pay-oi-pl'); a.move('pay-oi-pin', OX(p) - 1, 40); a.move('pay-oi-pl', OX(p) - 40, 18); a.text('pay-oi-pl', clock(p)); }
    a.text('pay-oi-rd', f('承認率 <b>{0}%</b>', OI_RD[ev]));
    a.text('pay-oi-ev', OI_EV[ev]);
    var rt = OI_RT[ev];
    a.text('pay-oi-qa', box('アクワイアラー A', f('国内 · トラフィックの {0}%', rt[0])));
    a.text('pay-oi-qb', box('アクワイアラー B', f('予備 · トラフィックの {0}%', rt[1])));
    tone(a, 'pay-oi-qa', rt[2]);
    mark(a, ['pay-oi-qa', 'pay-oi-qb'], rt[0] ? ['pay-oi-qa'] : ['pay-oi-qb'], 'pay-on');
  };

  S.push({
    level: 'pro', id: 'pay-outage', title: '障害対応：大型セール中のアクワイアラー障害', pillar: '障害', file: 'outage.md',
    tag: '年末セールの最中、あるアクワイアラーがタイムアウトし始めます。<b>承認率</b>を 1 分ごとに追い、<b>フェイルオーバー</b>、失った注文、そして<b>ブレームレスレビュー</b>を見ていきます。',
    code: OI.code,
    html:
      I('pay-oi-frame', OX(0), 40, '', { w: 700, h: 170, cls: 'pay-axis hidden' }) +
      I('pay-oi-y0', 8, OY(100) - 6, '100%', { w: 56, cls: 'pay-lab hidden', style: 'text-align:right' }) +
      I('pay-oi-y1', 8, OY(50) - 14, '50%', { w: 56, cls: 'pay-lab hidden', style: 'text-align:right' }) +
      I('pay-oi-x0', OX(0) - 30, 214, '20:00', { w: 60, cls: 'pay-lab hidden' }) +
      I('pay-oi-x1', OX(30) - 30, 214, '20:30', { w: 60, cls: 'pay-lab hidden' }) +
      I('pay-oi-x2', OX(60) - 30, 214, '21:00', { w: 60, cls: 'pay-lab hidden' }) +
      I('pay-oi-rd', 380, 4, '', { w: 260, cls: 'pay-read hidden', style: 'text-align:center' }) +
      I('pay-oi-pin', OX(OI_T0) - 1, 40, '', { w: 2, h: 170, cls: 'pay-pin hidden' }) +
      I('pay-oi-pl', OX(OI_T0) - 40, 18, '20:12', { w: 80, cls: 'pay-lab pay-pinl hidden' }) +
      svg(OI_WD.map(function (d, k) { return wire(OI_W[k], d, k < 4 ? { cls: 'pay-line', marker: 'none' } : {}); }).join('')) +
      I('pay-oi-ev', 20, 246, OI_EV[0], { w: 450, cls: 'card blue pay-card hidden' }) +
      I('pay-oi-rt', 492, 270, box('ルーター', 'PSP'), { w: 118, cls: 'pay-box purple hidden' }) +
      I('pay-oi-qa', 660, 236, '', { w: 132, cls: 'pay-box green hidden' }) +
      I('pay-oi-qb', 660, 320, '', { w: 132, cls: 'pay-box gray hidden' }) +
      I('pay-oi-imp', 20, 246, hd('影響') + li(f('{0} 分 × 毎分 {1} 件 ×（{2}% − {3}%）= 失敗した決済 <b>{4}</b> 件', OI_MIN, OI_PM, OI_OK, OI_LOW, OI_FAIL)) +
        li(f('{0} 人が再試行して支払い · 失った注文 <b>{1}</b> 件 × {2} = <b>{3}</b>', OI_RET, OI_LOST, yen(OI_AOV), yen(OI_LOSTY))), { w: 760, cls: 'card red pay-card hidden' }) +
      I('pay-oi-act', 20, 246, hd('ブレームレスレビュー：担当者付きの対策') + li('承認率が 2 分間下がったら自動でフェイルオーバー') +
        li('再試行には毎回同じ冪等性キー、不明なオーソリは取り消す') + li('ゲームデイ：四半期ごとに意図的にアクワイアラーを切り替える'), { w: 760, cls: 'card green pay-card hidden' }) +
      moral('pay-oi-moral', 396, 'アクワイアラー別の承認率を監視し、自動でフェイルオーバーする'),
    steps: [
      { line: OI.at('h1', 'n'), say: f('20:00、Sakura Mart の年末セールが始まります。毎分 {0} 件のカード決済、承認率 <b>{1}%</b>、すべてアクワイアラー A に送られています。', OI_PM, OI_OK), run: function (a) {
        oiPaint(a, 'pay-oi-ev ' + OI_SYS, 0, 1);
      }, wait: 3800 },
      { line: OI.at('h2', 'e1'), say: f('20:12、アクワイアラー A が<b>タイムアウト</b>し始めます。PSP は 10 秒で諦めて拒否を返します。承認率は <b>{0}%</b> に下がります。', OI_LOW), run: function (a) {
        oiPaint(a, 'pay-oi-ev ' + OI_SYS, 1, 2); a.flash('pay-oi-qa');
      }, wait: 4200 },
      { line: OI.at('e2'), say: 'タイムアウトが拒否として返っていたので、エラー率は正常に見えました。鳴ったのは<b>アクワイアラー別の承認率</b>のアラートです。2 分を失いました。', run: function (a) {
        oiPaint(a, 'pay-oi-ev ' + OI_SYS, 2, 2);
      }, wait: 4200 },
      { line: OI.at('e3'), say: 'タイムアウトは拒否ではありません。イシュアーが<b>承認</b>しているかもしれません。やみくもな再試行は二重請求になりうるので、再試行は同じ<b>冪等性キー</b>を使い、不明なものは取り消します。', run: function (a) {
        oiPaint(a, 'pay-oi-ev ' + OI_SYS, 3, 2);
      }, wait: 4400 },
      { line: OI.at('e4'), say: f('20:19、当番がルーターを<b>アクワイアラー B</b> に切り替えます。承認率は {0}% まで回復します。B は海外カード向けなので A より低めです。', OI_B), run: function (a) {
        oiPaint(a, 'pay-oi-ev ' + OI_SYS, 4, 3); a.send('pay-oi-rt', 'pay-oi-qb', '全トラフィック');
      }, wait: 4200 },
      { line: OI.at('e5'), say: '21:05、A が再び正常になりました。トラフィックは一度にではなく、10%、50%、100% と<b>段階的に</b>、各段階で承認率を見ながら戻します。', run: function (a) {
        oiPaint(a, 'pay-oi-ev ' + OI_SYS, 5, 4);
      }, wait: 4000 },
      { line: OI.at('h3', 'i1', 'i2'), say: f('影響：毎分 {1} 件で {0} 分間、承認率が {2} ポイント低かったので、失敗した決済は <b>{3}</b> 件。{4} 人が再試行し、{5} 件の注文、<b>{6}</b> が失われました。', OI_MIN, OI_PM, OI_OK - OI_LOW, OI_FAIL, OI_RET, OI_LOST, yen(OI_LOSTY)), run: function (a) {
        oiPaint(a, 'pay-oi-imp', 5, 4);
      }, wait: 4800 },
      { line: OI.at('h4', 'a1', 'a2', 'a3'), say: '<b>ブレームレスレビュー</b>は、誰がではなく、なぜシステムがそれを許したかを問います。承認率による自動フェイルオーバー、安全な再試行、四半期ごとのゲームデイです。', run: function (a) {
        oiPaint(a, 'pay-oi-act', 5, 4);
      }, wait: 4400 },
      { line: OI.at('h5', 't'), say: '決済では「動いている」だけでは不十分です。<b>アクワイアラー別の承認率</b>を測り、第 2 の経路を用意し、大型セールの前に切り替えを練習しましょう。', run: function (a) {
        oiPaint(a, 'pay-oi-imp pay-oi-moral', 5, 4);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. The Japan payments market ======================= */
  var JP = notes('pay-japan', [
    ['h1', '# 日本での支払い：多様な方法、1 つの決済画面'],
    ['c', '- クレジットカード：最大のキャッシュレス手段'],
    ['c2', '- 一括払いが基本、分割払いもある'],
    ['q', '- QR コード決済：店がコードを見せるか、客が見せる'],
    ['e', '- 交通系・電子マネーの IC カード：すばやいタッチ（FeliCa）'],
    ['k', '- オンライン：コンビニ払い、銀行振込、キャリア決済、代引き'],
    ['', ''],
    ['h2', '# 政策'],
    ['g', '- 政府目標（2018 年）：2025 年までにキャッシュレス 40%'],
    ['s', '- セキュリティガイドライン：EMV 3DS、カード番号を保存しない'],
    ['', ''],
    ['h3', '# Hinoki Online の決済手段の内訳（例）'],
    ['m', '- カード 62% · QR 14% · コンビニ 9% · 代引き 6% · その他 9%'],
    ['', ''],
    ['h4', '# 日本向けの設計'],
    ['d1', '- 購入者が期待する方法を日本語で示す'],
    ['d2', '- コンビニ払いの注文：支払いまで在庫を確保し、期限を設ける'],
    ['', ''],
    ['h5', '# まとめ'],
    ['t', '日本では、適切な支払い方法の組み合わせが商品の一部']
  ]);
  /* [id suffix, title, sub, tone] */
  var JP_T = [
    ['cc', 'クレジットカード', 'JCB、Visa、Mastercard など', 'blue'],
    ['qr', 'QR コード決済', 'スマホアプリ · 読み取るか見せる', 'red'],
    ['ic', 'IC カード', '交通系・電子マネー · タッチ', 'green'],
    ['kb', 'コンビニ払い', 'コンビニで現金で払う', 'amber'],
    ['bk', '銀行振込', 'ペイジーを含む', 'purple'],
    ['cb', 'キャリア決済 · 代引き', '携帯料金 · 代金引換', 'gray']
  ];
  var JP_ID = JP_T.map(function (t) { return 'pay-jp-' + t[0]; });
  /* example checkout mix of a fictional online shop: [label, %, tone] */
  var JP_MIX = [['カード', 62, 'blue'], ['QR', 14, 'red'], ['コンビニ', 9, 'amber'], ['代引き', 6, 'gray'], ['キャリア', 5, 'gray'], ['銀行', 4, 'purple']];
  var JP_OTHER = JP_MIX[4][1] + JP_MIX[5][1];
  if (sum(JP_MIX.map(function (m) { return m[1]; })) !== 100 || JP_OTHER !== 9) throw new Error('pay-japan: data drifted');
  var JP_DI = ['pay-jp-dcc', 'pay-jp-dqr', 'pay-jp-dic', 'pay-jp-don', 'pay-jp-pol', 'pay-jp-mix', 'pay-jp-co', 'pay-jp-des'];
  var JP_ALLI = JP_ID.concat(JP_DI, ['pay-jp-moral']);
  var jpPaint = function (a, on, hot) {
    paint(a, JP_ALLI, JP_ID.join(' ') + ' ' + on);
    JP_ID.forEach(function (id, k) { if (hot === null || hot.indexOf(k) >= 0) a.rm(id, 'pay-dim'); else a.add(id, 'pay-dim'); });
    mark(a, JP_ID, hot === null ? [] : hot.map(function (k) { return JP_ID[k]; }), 'pay-on');
  };
  var JP_MIXH = hd('Hinoki Online の決済手段の内訳（架空の例）') + '<div class="pay-stack">' + JP_MIX.map(function (m) {
    return '<span class="' + m[2] + '" style="width:' + m[1] + '%">' + (m[1] >= 9 ? m[0] + ' ' + m[1] + '%' : m[1] + '%') + '</span>';
  }).join('') + '</div>' + li(f('コンビニ払い、QR、代引きがなければ、注文の約 <b>{0}%</b> は別の支払い方法が必要になる', 100 - JP_MIX[0][1] - JP_MIX[4][1] - JP_MIX[5][1]));
  var JP_CO = hd('お支払い方法') + ['クレジットカード（一括 / 分割）', 'QR コード決済', 'コンビニ払い（3 日以内にお支払い）', '代金引換（+¥330）']
    .map(function (t, k) { return '<div class="pay-radio' + (k === 0 ? ' pay-sel' : '') + '"><i></i>' + t + '</div>'; }).join('');

  S.push({
    level: 'pro', id: 'pay-japan', title: '日本の決済市場', pillar: '日本', file: 'japan.md',
    tag: '日本の購入者は<b>クレジットカード</b>、<b>QR コード決済</b>、<b>IC カード</b>、そしてオンラインでは<b>コンビニ</b>で払います。支払い方法、政策、そして良い日本向け決済画面が何を提供するかを整理します。',
    code: JP.code,
    html:
      JP_T.map(function (t, k) {
        return I(JP_ID[k], 12 + (k % 3) * 262, 10 + Math.floor(k / 3) * 86, box(t[1], t[2]), { w: 250, cls: 'pay-box ' + t[3] + ' hidden' });
      }).join('') +
      I('pay-jp-dcc', 12, 190, hd('クレジットカード') + li('日本には独自の国際ブランド <b>JCB</b> がある') + li('一括払いが基本') +
        li('分割払い、リボ払い、ボーナス払いも提供されている'), { w: 776, cls: 'card blue pay-card hidden' }) +
      I('pay-jp-dqr', 12, 190, hd('QR コード決済') + li('<b>MPM</b>：店が印刷したコードを掲示し、客が読み取る（小さな店でも安価）') +
        li('<b>CPM</b>：客がコードを見せ、店のスキャナーが読み取る') + li('JPQR は共通のコード規格で、1 枚のステッカーで複数のウォレットに対応できる'), { w: 776, cls: 'card red pay-card hidden' }) +
      I('pay-jp-dic', 12, 190, hd('交通系・電子マネーの IC カード') + li('非接触の FeliCa チップ：改札でのとても速いタッチ') +
        li('前払いでチャージして使う。店や自動販売機でも使える') + li('スマホにも内蔵され、スマホがカードとして使える'), { w: 776, cls: 'card green pay-card hidden' }) +
      I('pay-jp-don', 12, 190, hd('オンライン専用の方法') + li('<b>コンビニ払い</b>：客が払込番号を受け取り、コンビニで現金で払う') +
        li('<b>銀行振込</b>と<b>キャリア決済</b>（携帯電話料金と合算）') + li('<b>代金引換</b>：配達員が手数料付きで代金を受け取る'), { w: 776, cls: 'card amber pay-card hidden' }) +
      I('pay-jp-pol', 12, 190, hd('政策') + li('2018 年の政府目標：2025 年までに個人消費の <b>40%</b> をキャッシュレスに') +
        li('セキュリティガイドライン：オンラインショップはカード番号を保存せず、EMV 3-D セキュアを使う') + li('カードのルールは割賦販売法、QR コード決済は資金決済法に基づく'),
        { w: 776, cls: 'card purple pay-card hidden' }) +
      I('pay-jp-mix', 12, 190, JP_MIXH, { w: 776, cls: 'card gray pay-card hidden' }) +
      I('pay-jp-co', 12, 190, JP_CO, { w: 380, cls: 'card blue pay-card hidden' }) +
      I('pay-jp-des', 408, 190, hd('設計メモ') + li('購入者が期待する方法と表記を日本語で') + li('コンビニ払い：支払いまで在庫を確保し、期限を過ぎたら取り消す') +
        li('手数料（代引き）は注文の後ではなく前に示す'), { w: 380, cls: 'card green pay-card hidden' }) +
      moral('pay-jp-moral', 396, '日本では、適切な支払い方法の組み合わせが商品の一部'),
    steps: [
      { line: JP.at('h1'), say: '日本には<b>多くの支払い方法</b>があり、購入者は決済画面にお気に入りの方法があることを期待します。6 つのグループでほとんどを網羅できます。', run: function (a) {
        jpPaint(a, '', null);
      }, wait: 3600 },
      { line: JP.at('c', 'c2'), say: '<b>クレジットカード</b>は最大のキャッシュレス手段です。日本には独自のブランド JCB があります。一括払いが基本ですが、分割払いやボーナス払いもあります。', run: function (a) {
        jpPaint(a, 'pay-jp-dcc', [0]);
      }, wait: 4400 },
      { line: JP.at('q'), say: '<b>QR コード決済</b>は急速に広がりました。<b>MPM</b> では店が印刷したコードを掲示し、<b>CPM</b> では客がコードを店のスキャナーに見せます。ステッカーなら小さな店でも安価です。', run: function (a) {
        jpPaint(a, 'pay-jp-dqr', [1]);
      }, wait: 4400 },
      { line: JP.at('e'), say: '<b>交通系・電子マネーの IC カード</b>は FeliCa チップで、改札でとても速くタッチできます。店や自動販売機でも、スマホからでも使えます。', run: function (a) {
        jpPaint(a, 'pay-jp-dic', [2]);
      }, wait: 4200 },
      { line: JP.at('k'), say: 'オンラインでは、カード番号を入力したくない購入者も多くいます。<b>コンビニ払い</b>（コンビニで現金で払う）、銀行振込、キャリア決済、代金引換です。', run: function (a) {
        jpPaint(a, 'pay-jp-don', [3, 4, 5]);
      }, wait: 4400 },
      { line: JP.at('h2', 'g', 's'), say: '政策もキャッシュレスを後押しします。2018 年の政府目標は<b>2025 年までに 40%</b>。クレジットカード・セキュリティガイドラインは、オンラインショップにカード番号を保存しないことと EMV 3DS の利用を求めています。', run: function (a) {
        jpPaint(a, 'pay-jp-pol', null);
      }, wait: 4600 },
      { line: JP.at('h3', 'm'), say: f('架空のショップ Hinoki Online では、カードが注文の {0}% ですが、QR、コンビニ払い、代引きを合わせると <b>{1}%</b> です。これらをなくせば、その購入者は離れてしまうかもしれません。', JP_MIX[0][1], 100 - JP_MIX[0][1] - JP_MIX[4][1] - JP_MIX[5][1]), run: function (a) {
        jpPaint(a, 'pay-jp-mix', null);
      }, wait: 4400 },
      { line: JP.at('h4', 'd1', 'd2'), say: '良い日本向け決済画面は、期待される方法を日本語で並べ、手数料を先に示し、コンビニ払いの注文は支払いか期限切れまで<b>在庫を確保</b>します。', run: function (a) {
        jpPaint(a, 'pay-jp-co pay-jp-des', null);
      }, wait: 4400 },
      { line: JP.at('h5', 't'), say: '日本への進出はカードだけの話ではありません。適切な<b>支払い方法の組み合わせ</b>を用意し、セキュリティガイドラインに従い、人々の実際の払い方に合わせて流れを設計しましょう。', run: function (a) {
        jpPaint(a, 'pay-jp-mix pay-jp-moral', null);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Client project: choosing a PSP ======================= */
  var PC = notes('pay-psp-choice', [
    ['h1', '# クライアント：Sakura Mart、年間 ¥10 億のカード決済試行'],
    ['r', '- 必須：カード、コンビニ払い、QR コード決済、3DS、ネットワークトークン'],
    ['', ''],
    ['h2', '# 2 つの提案'],
    ['oa', '- PSP A：ブレンド型 3.0%、承認率 92%'],
    ['ob', '- PSP B：インターチェンジ++ で約 2.5%、承認率 94%'],
    ['', ''],
    ['h3', '# 1 年分を並べて比べる'],
    ['fa', '- 各提案の承認売上と手数料'],
    ['g', '- B は手数料を ¥410 万節約し、粗利を ¥500 万増やす'],
    ['m', '- 一時的な切替費用 ¥600 万：8 か月で回収'],
    ['', ''],
    ['h4', '# リスクと計画'],
    ['k', '- トークンを保管庫間で移行し、A は予備の経路として残す'],
    ['p', '- 10% → 50% → 100% と切り替え、承認率と異議を監視'],
    ['', ''],
    ['h5', '# まとめ'],
    ['t', '表面の料率ではなく、総コストと承認率で比べる']
  ]);
  var PC_ATT = 1000000000, PC_MG = 25, PC_SW = 6000000;
  /* [name, approval %, fee rate in 0.1%] */
  var PC_O = [['PSP A', 92, 30], ['PSP B', 94, 25]];
  var PC_APP = PC_O.map(function (o) { return PC_ATT * o[1] / 100; });
  var PC_FEE = PC_O.map(function (o, k) { return PC_APP[k] * o[2] / 1000; });
  var PC_SAVE = PC_FEE[0] - PC_FEE[1], PC_EXTRA = PC_APP[1] - PC_APP[0], PC_MARG = PC_EXTRA * PC_MG / 100;
  var PC_GAIN = PC_SAVE + PC_MARG, PC_PB = Math.ceil(12 * PC_SW / PC_GAIN);
  if (PC_APP.join() !== '920000000,940000000' || PC_FEE.join() !== '27600000,23500000' || PC_SAVE !== 4100000 || PC_MARG !== 5000000 || PC_GAIN !== 9100000 || PC_PB !== 8)
    throw new Error('pay-psp-choice: data drifted');
  var PC_RI = ids('pay-pc-r', 3);
  var PC_ROWS = [
    ['承認された売上', yen(PC_APP[0]), yen(PC_APP[1]), '+' + yen(PC_EXTRA)],
    ['カード手数料', yen(PC_FEE[0]), yen(PC_FEE[1]), yen(-PC_SAVE)],
    [f('追加売上の粗利（{0}%）', PC_MG), '–', '+' + yen(PC_MARG), '+' + yen(PC_MARG)]
  ];
  var pcRow = function (r) { return r.map(function (c) { return '<span>' + c + '</span>'; }).join(''); };
  var PC_ALLI = ['pay-pc-brief', 'pay-pc-oa', 'pay-pc-ob', 'pay-pc-th', 'pay-pc-pb', 'pay-pc-risk', 'pay-pc-roll', 'pay-pc-moral'].concat(PC_RI);
  var PC_B0 = hd('クライアント概要 · Sakura Mart（架空の小売企業）') + li(f('年間のオンラインカード決済試行 <b>{0}</b> · 粗利率 {1}%', yen(PC_ATT), PC_MG)) +
    li('現在の PSP A は契約更新を望み、PSP B が提案を出した');
  var PC_B1 = hd('クライアント概要 · Sakura Mart（架空の小売企業）') + li(f('年間のオンラインカード決済試行 <b>{0}</b> · 粗利率 {1}%', yen(PC_ATT), PC_MG)) +
    li('必須：カード、コンビニ払い、QR コード決済、EMV 3DS、ネットワークトークン、日本語サポート');
  /* rollout: [label, share to B %] */
  var PC_RO = [['1〜2 週目', 10], ['3〜4 週目', 50], ['5 週目以降', 100]];
  var PC_ROLL = hd('切り替え計画：トラフィックを段階的に B へ') + PC_RO.map(function (r) {
    return '<div class="pay-hb pay-hb2"><span>' + r[0] + '</span><i class="green" style="width:' + r[1] + '%"></i><b>' + r[1] + '%</b></div>';
  }).join('') + li('承認率と異議が目標内に収まっている場合だけ次の段階へ進む');
  var pcPaint = function (a, on, brief, rows, hot) {
    paint(a, PC_ALLI, 'pay-pc-brief ' + on);
    a.text('pay-pc-brief', brief ? PC_B1 : PC_B0);
    PC_RI.forEach(function (id, k) { if (k < rows) a.show(id); else a.hide(id); });
    mark(a, ['pay-pc-oa', 'pay-pc-ob'], hot || [], 'pay-on');
  };

  S.push({
    level: 'pro', id: 'pay-psp-choice', title: 'クライアント案件：日本で PSP を選ぶ', pillar: 'クライアント案件', file: 'psp-choice.md',
    tag: '日本の小売企業が 2 つの決済提案から 1 つを選びます。<b>総コスト</b>と<b>承認率</b>を比べ、回収期間を計算し、安全な<b>切り替え</b>を計画します。',
    code: PC.code,
    html:
      I('pay-pc-brief', 12, 8, PC_B0, { w: 776, cls: 'card blue pay-card hidden' }) +
      I('pay-pc-oa', 12, 112, hd('PSP A · ブレンド型') + li(f('すべてのカードに {0}%', (PC_O[0][2] / 10).toFixed(1))) + li(f('承認率 {0}%', PC_O[0][1])),
        { w: 380, cls: 'card gray pay-card hidden' }) +
      I('pay-pc-ob', 408, 112, hd('PSP B · インターチェンジ++') + li(f('インターチェンジ + スキームフィー + 上乗せ：約 {0}%', (PC_O[1][2] / 10).toFixed(1))) +
        li(f('承認率 {0}%：国内アクワイアリングとネットワークトークン', PC_O[1][1])), { w: 380, cls: 'card green pay-card hidden' }) +
      I('pay-pc-th', 12, 222, '<span>1 年間</span><span>PSP A</span><span>PSP B</span><span>B − A</span>', { w: 776, cls: 'pay-r4 pay-r4h hidden' }) +
      PC_ROWS.map(function (r, k) { return I(PC_RI[k], 12, 252 + k * 32, pcRow(r), { w: 776, cls: 'pay-r4 hidden' }); }).join('') +
      I('pay-pc-pb', 12, 352, f('利益 年 {0} · 切替費用 {1} · 回収 <b>{2} か月</b>', yen(PC_GAIN), yen(PC_SW), PC_PB), { w: 776, cls: 'pay-tag green hidden' }) +
      I('pay-pc-risk', 12, 112, hd('リスクとその対処') + li('保存カード：PCI DSS に沿って保管庫間でトークンを移行。スプレッドシートは絶対に使わない') +
        li('最初の数か月は PSP A を予備の経路として残す') + li('立ち上げ前にコンビニ払いと QR の流れをエンドツーエンドでテスト'), { w: 776, cls: 'card amber pay-card hidden' }) +
      I('pay-pc-roll', 12, 262, PC_ROLL, { w: 776, cls: 'card green pay-card hidden' }) +
      moral('pay-pc-moral', 396, '表面の料率ではなく、総コストと承認率で比べる'),
    steps: [
      { line: PC.at('h1'), say: f('クライアント：Sakura Mart は架空の小売企業で、オンラインのカード決済試行は年間 <b>{0}</b> です。現在の PSP は更新を望み、競合が提案を出しました。', yen(PC_ATT)), run: function (a) {
        pcPaint(a, '', false, 0);
      }, wait: 3800 },
      { line: PC.at('r'), say: 'まずは<b>必須要件</b>です。コンビニ払い、QR コード決済、EMV 3DS、ネットワークトークンのどれかが欠ける提案は、どんなに安くても対象外です。', run: function (a) {
        pcPaint(a, '', true, 0); a.flash('pay-pc-brief');
      }, wait: 3800 },
      { line: PC.at('h2', 'oa'), say: f('<b>PSP A</b> はすべてのカードにブレンド型の {0}%、承認率は {1}%。分かりやすい提案です。', (PC_O[0][2] / 10).toFixed(1), PC_O[0][1]), run: function (a) {
        pcPaint(a, 'pay-pc-oa', true, 0, ['pay-pc-oa']);
      }, wait: 3800 },
      { line: PC.at('ob'), say: f('<b>PSP B</b> はインターチェンジ++ で、Sakura Mart のカード構成なら約 {0}%。国内アクワイアリングとネットワークトークンのおかげで承認率は {1}% です。', (PC_O[1][2] / 10).toFixed(1), PC_O[1][1]), run: function (a) {
        pcPaint(a, 'pay-pc-oa pay-pc-ob', true, 0, ['pay-pc-ob']);
      }, wait: 4200 },
      { line: PC.at('h3', 'fa'), say: f('1 年分を並べると、B は売上を <b>{0}</b> 多く承認し、取扱高が大きいのに手数料は {1} 低くなります。', yen(PC_EXTRA), yen(PC_SAVE)), run: function (a) {
        pcPaint(a, 'pay-pc-oa pay-pc-ob pay-pc-th', true, 2);
      }, wait: 4400 },
      { line: PC.at('g'), say: f('追加の売上の価値はその粗利です：{1} の {0}% = {2}。手数料の節約と合わせて、B の価値は年間 <b>{3}</b> です。', PC_MG, yen(PC_EXTRA), yen(PC_MARG), yen(PC_GAIN)), run: function (a) {
        pcPaint(a, 'pay-pc-oa pay-pc-ob pay-pc-th', true, 3);
      }, wait: 4400 },
      { line: PC.at('m'), say: f('切り替えには一度だけ {0} かかります。連携、テスト、トークン移行です。約 <b>{1} か月</b>で回収できます。', yen(PC_SW), PC_PB), run: function (a) {
        pcPaint(a, 'pay-pc-oa pay-pc-ob pay-pc-th pay-pc-pb', true, 3); a.flash('pay-pc-pb');
      }, wait: 4200 },
      { line: PC.at('h4', 'k'), say: '次は<b>リスク</b>です。保存カードは PCI DSS に沿って保管庫間で移し、PSP A は予備の経路として残し、コンビニ払いと QR の流れはエンドツーエンドでテストします。', run: function (a) {
        pcPaint(a, 'pay-pc-risk pay-pc-pb', true, 0);
      }, wait: 4400 },
      { line: PC.at('p'), say: 'そして<b>段階的な切り替え</b>です。トラフィックの 10% を B へ、次に 50%、そして全部。承認率と異議が目標内のときだけ先へ進みます。', run: function (a) {
        pcPaint(a, 'pay-pc-risk pay-pc-roll', true, 0);
      }, wait: 4200 },
      { line: PC.at('h5', 't'), say: '表面の安い料率がすべてではありません。総コスト、<b>承認率</b>、必須要件、そして安全な移行が勝者を決めます。', run: function (a) {
        pcPaint(a, 'pay-pc-oa pay-pc-ob pay-pc-th pay-pc-pb pay-pc-moral', true, 3);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pay-outage': {
      facts: [
        ['タイムアウト', '時間内に応答がないこと。イシュアーでの結果は不明であり、拒否ではない'],
        ['取消（リバーサル）', '売上確定前にオーソリを取り消し、確保を解放する。不明または不要な承認に使う'],
        ['フェイルオーバー', 'ある経路が不調のとき、別のアクワイアラーや経路にトラフィックを移すこと'],
        ['承認率アラート', 'アクワイアラー、イシュアー、カードの種類別の承認率に対するアラート。エラー率では見逃す障害を捉える'],
        ['冪等性キー', '決済リクエストごとの一意のキー。再試行で 2 件目の請求が作られない'],
        ['ブレームレスレビュー', '責める人を探すのではなく、システムの原因と対策を探す障害後のレビュー']
      ],
      pitfalls: [
        'HTTP エラーだけでアラートを出す：拒否やタイムアウトは通常のトラフィックに見えることがある。',
        'タイムアウトした決済を同じ冪等性キーなしで再試行する：二重請求になる。',
        '回復後、元の経路が健全だと確認する前に、トラフィックを一度に全部戻す。'
      ],
      uses: [
        '繁忙期への備え：大型セールの前にフェイルオーバーと処理能力をテストする。',
        'スマートルーティング：アクワイアラーの稼働状況、コスト、承認率でトラフィックを振り分ける。',
        '加盟店向けの障害報告：失敗した決済と推定の売上損失で影響を示す。'
      ],
      interview: [
        { q: 'タイムアウトした決済はどう扱いますか？', a: '状態は不明として扱います。状態を照会するか取消を送り、再試行は同じ冪等性キーでのみ行うので、客に二重請求することはありません。' },
        { q: 'なぜアクワイアラー別の承認率を監視するのですか？', a: '多くの障害はエラーになりません。タイムアウト、イシュアーの問題、誤ったルーティングは拒否として現れます。アクワイアラー別の承認率の低下なら早く気づけ、フェイルオーバーのきっかけにもできます。' }
      ]
    },
    'pay-japan': {
      facts: [
        ['JCB', '日本独自の国際カードブランド'],
        ['一括払い · 分割払い · リボ払い · ボーナス払い', '日本のクレジットカードの支払い方法：一括払い、分割払い、リボ払い、ボーナス払い'],
        ['MPM / CPM', '加盟店提示型（店が QR コードを見せる）/ 利用者提示型（客が見せる）'],
        ['JPQR', '日本の決済用の共通 QR コード規格'],
        ['FeliCa', '日本の交通系・電子マネー IC カードに使われる非接触チップ'],
        ['コンビニ払い', 'オンライン注文を、払込番号を使ってコンビニで現金で支払う方法'],
        ['キャッシュレス目標', '2025 年までに個人消費のキャッシュレス比率を 40% にするという 2018 年の政府目標']
      ],
      pitfalls: [
        'カードだけで立ち上げ、コンビニ払い、QR、代引きを好む購入者を失う。',
        'コンビニ払いの注文を支払い前に発送する：多くは支払われない。',
        '日本の購入者が知っている用語を使わず、決済画面を逐語訳する。'
      ],
      uses: [
        '海外の EC ブランドの市場参入計画。',
        '日本のローカル決済手段に 1 回の連携で対応する PSP を選ぶ。',
        '小さな店が QR ステッカーを置いて、低コストでウォレット決済を受け付ける。'
      ],
      interview: [
        { q: '海外のオンラインショップは、日本の決済画面で何を提供すべきですか？', a: 'EMV 3DS 付きで JCB を含むクレジットカード、加えて QR コード決済、コンビニ払い、場合によっては代金引換やキャリア決済といった人気のローカル手段を、すべて自然な日本語で提供します。' },
        { q: 'MPM と CPM の QR 決済の違いは？', a: 'MPM では加盟店がコードを見せ、客がウォレットアプリで読み取ります。CPM では客がスマホにコードを表示し、加盟店のスキャナーが読み取ります。' }
      ]
    },
    'pay-psp-choice': {
      facts: [
        ['決済受付の総コスト', 'すべての手数料に不正と異議のコストを足し、取扱高で割ったもの'],
        ['承認率の向上分', '承認率が上がって増えた承認売上。価値は売上の全額ではなく粗利'],
        ['回収期間', '一時費用 ÷ 年間の利益（月数で）'],
        ['トークン移行', '保存カードを、PCI DSS に沿ってある PSP の保管庫から別の保管庫へ安全に移すこと'],
        ['段階的な切り替え', 'トラフィックを一部ずつ移し、各段階で進むか止まるかを判断すること'],
        ['必須要件によるふるい分け', '価格を比べる前に、必要な支払い方法が欠ける提案を外すこと']
      ],
      pitfalls: [
        '表面の料率だけを比べ、承認率と固定手数料を無視する。',
        '追加で承認された売上を、粗利ではなくそのまま利益として数える。',
        '保存カードを忘れる：トークン移行がなければ、定期購入の客はカードを再入力する必要がある。'
      ],
      uses: [
        'PSP の選定と契約更新の交渉。',
        '第 2 のアクワイアラーやネットワークトークン導入の事業計画。',
        '予備の経路と段階的なトラフィック移行を含む移行計画。'
      ],
      interview: [
        { q: '2 つの PSP の提案をどう比べますか？', a: 'まず必須機能でふるい分け、次にクライアントの実際のカード構成で 1 年分の総コストと承認売上を比べます。追加の承認は粗利で評価し、一時的な切替費用を加えて回収期間を計算します。' },
        { q: 'PSP を安全に切り替えるには？', a: 'トークンを保管庫間で移行し、古い PSP は予備の経路として残し、すべての支払い方法をエンドツーエンドでテストし、進むか止まるかの基準を明確にして段階的にトラフィックを移します。' }
      ]
    }
  });
})();
