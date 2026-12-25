/* Payments & Cards track: Advanced lessons (level 'adv'): EMV 3-D Secure and the liability shift, an AI fraud
 * score and its threshold, the chargeback lifecycle, and the regulation map (PCI DSS, AML, SCA, privacy, Japan).
 * Stage is 800 x 450 px. NOTES panel; steps find their note line by a fixed key (notes() rows are [key, text]).
 * Every step paints its full end state, so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Every class and id starts with pay- (CSS: core.css + advanced.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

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
  /* one horizontal bar row: label, bar (share of max), value */
  var hbar = function (label, v, max, tone, shown) {
    return '<div class="pay-hb"><span>' + label + '</span><i class="' + tone + '" style="width:' + Math.max(2, Math.round(100 * v / max)) + '%"></i><b>' + (shown || num(v)) + '</b></div>';
  };

  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('payments adv ' + name + ': note key not found: ' + arguments[k]);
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

  /* ======================= 1. EMV 3-D Secure and the liability shift ======================= */
  var TD = notes('pay-3ds', [
    ['h1', '# EMV 3-D セキュア：本当にカード会員本人か？'],
    ['a', 'オンラインでは、誰もカードも本人も見ていない'],
    ['b', '3DS なら、決済の途中でイシュアーが購入者を確認できる'],
    ['dt', '- ショップは端末、ブラウザ、注文のデータを送る'],
    ['', ''],
    ['h2', '# 2 つの経路'],
    ['fr', '- フリクションレス：データに問題なし、追加の手順なし'],
    ['ch', '- チャレンジ：ワンタイムコードか銀行アプリで承認'],
    ['', ''],
    ['h3', '# 責任の移転（ライアビリティシフト）'],
    ['ls', '- 認証済みで不正：通常はイシュアーが負担'],
    ['nl', '- 未認証：通常は加盟店が負担'],
    ['', ''],
    ['h4', '# Hinoki Beans：オンライン注文 10,000 件'],
    ['d1', '- 全員にチャレンジ：10,000 件の 15% が離脱'],
    ['d2', '- リスクベース：8% にチャレンジ、その 15% が離脱'],
    ['', ''],
    ['h5', '# 日本'],
    ['jp', '- クレジットカード・セキュリティガイドライン：2025 年 3 月末までに全 EC 加盟店へ EMV 3DS'],
    ['', ''],
    ['h6', '# まとめ'],
    ['t', 'リスクの高い少数だけにチャレンジし、善良な購入者はフリクションレスに']
  ]);
  var TD_ORD = 10000, TD_FR = 92, TD_AB = 15;
  var TD_CHN = TD_ORD * (100 - TD_FR) / 100, TD_ALL = TD_ORD * TD_AB / 100, TD_RB = TD_CHN * TD_AB / 100;
  if (TD_CHN !== 800 || TD_ALL !== 1500 || TD_RB !== 120) throw new Error('pay-3ds: data drifted');
  /* [id suffix, title, sub, tone] */
  var TD_N = [
    ['sh', '購入者', 'Aoi · スマホのブラウザ', 'blue'],
    ['mc', '加盟店の決済画面', 'Hinoki Beans · 3DS サーバー', 'green'],
    ['ds', 'カードネットワーク', 'ディレクトリサーバー', 'purple'],
    ['is', 'イシュアー', 'アクセスコントロールサーバー', 'blue']
  ];
  var TD_ID = TD_N.map(function (n) { return 'pay-3d-' + n[0]; });
  var TD_X = [15, 218, 421, 624];
  var TD_W = ids('pay-3d-w', 3);
  var TD_EX = ['pay-3d-data', 'pay-3d-fr', 'pay-3d-ch', 'pay-3d-l0', 'pay-3d-l1', 'pay-3d-chart', 'pay-3d-jp', 'pay-3d-moral'];
  var TD_ALLI = TD_ID.concat(TD_EX);
  var TD_FOUR = TD_ID.join(' ');
  var tdPaint = function (a, on, w, hot) {
    paint(a, TD_ALLI, on); wires(a, TD_W, w ? TD_W.join(' ') : ''); mark(a, TD_ID.concat(['pay-3d-fr', 'pay-3d-ch']), hot || [], 'pay-on');
  };

  S.push({
    level: 'adv', id: 'pay-3ds', title: '3-D セキュアと責任の移転', pillar: 'セキュリティ', file: '3ds.md',
    tag: 'オンラインではイシュアーに購入者が見えません。<b>EMV 3-D セキュア</b>はリスクの高い決済を確認し、確認した場合は<b>不正の責任</b>をイシュアーに移します。',
    code: TD.code,
    html:
      svg(TD_W.map(function (id, k) { return wire(id, 'M ' + (TD_X[k] + 172) + ' 52 L ' + (TD_X[k + 1] - 2) + ' 52'); }).join('')) +
      TD_N.map(function (n, k) { return I(TD_ID[k], TD_X[k], 20, box(n[1], n[2]), { w: 170, cls: 'pay-box ' + n[3] + ' hidden' }); }).join('') +
      I('pay-3d-data', 218, 112, hd('リクエストと一緒に送るもの') + li('端末とブラウザ、IP アドレス') + li('金額、配送先住所、アカウントの古さ') + li('イシュアーがリスクを採点する'),
        { w: 370, cls: 'card purple pay-card hidden' }) +
      I('pay-3d-fr', 15, 112, hd(f('フリクションレス · {0}%', TD_FR)) + li('リスクは低い：そのまま承認') + li('購入者には追加の手順なし'), { w: 365, cls: 'card green pay-card hidden' }) +
      I('pay-3d-ch', 420, 112, hd(f('チャレンジ · {0}%', 100 - TD_FR)) + li('ワンタイムコードか銀行アプリで承認') + li('不正者はたいてい失敗し、一部の本物の客は離脱する'), { w: 365, cls: 'card amber pay-card hidden' }) +
      I('pay-3d-l0', 15, 262, hd('認証済み、その後に不正') + li('責任は通常<b>イシュアー</b>へ移る'), { w: 365, cls: 'card green pay-card hidden' }) +
      I('pay-3d-l1', 420, 262, hd('未認証、その後に不正') + li('チャージバックは通常<b>加盟店</b>が負担'), { w: 365, cls: 'card red pay-card hidden' }) +
      I('pay-3d-chart', 15, 262, hd(f('注文 {0} 件あたりの離脱者数', num(TD_ORD))) +
        hbar('全員にチャレンジ', TD_ALL, TD_ALL, 'red') + hbar('リスクベース（8%）', TD_RB, TD_ALL, 'green'), { w: 770, cls: 'card gray pay-card hidden' }) +
      I('pay-3d-jp', 15, 262, hd('日本') + li('国のクレジットカード・セキュリティガイドラインは、すべての EC 加盟店に EMV 3-D セキュアの導入を求めている（2025 年 3 月末まで）') +
        li('加えて、属性・行動分析などの不正対策も'), { w: 770, cls: 'card purple pay-card hidden' }) +
      moral('pay-3d-moral', 396, 'リスクの高い少数だけにチャレンジし、善良な購入者はフリクションレスに'),
    steps: [
      { line: TD.at('h1', 'a'), say: '店舗では、カードは店員の前でタッチされます。<b>オンライン</b>では誰もカードも本人も見ていないため、盗んだカード番号だけで買い物ができてしまいます。', run: function (a) {
        tdPaint(a, 'pay-3d-sh pay-3d-mc', false, ['pay-3d-sh']);
      }, wait: 3600 },
      { line: TD.at('b'), say: '<b>EMV 3-D セキュア</b>（3DS）は 1 ステップを加えます。決済の途中で、ショップがカードネットワーク経由で<b>イシュアー</b>に、この購入者が本当にカード会員本人かを尋ねます。', run: function (a) {
        tdPaint(a, TD_FOUR, true, ['pay-3d-is']);
        a.send('pay-3d-mc', 'pay-3d-ds', '認証して？');
        a.later(800, function () { a.send('pay-3d-ds', 'pay-3d-is', '認証して？'); });
      }, wait: 4000 },
      { line: TD.at('dt'), say: 'ショップはリクエストに豊富なデータを付けて送ります。<b>端末、ブラウザ、IP、金額、配送先住所</b>、アカウントの古さなどです。イシュアーがリスクを採点します。', run: function (a) {
        tdPaint(a, TD_FOUR + ' pay-3d-data', true, ['pay-3d-is']); a.flash('pay-3d-data');
      }, wait: 4000 },
      { line: TD.at('h2', 'fr'), say: f('ほとんどの場合データは正常で、イシュアーは<b>フリクションレス</b>に承認します。Hinoki Beans の注文の {0}% です。Aoi には何も追加されません。', TD_FR), run: function (a) {
        tdPaint(a, TD_FOUR + ' pay-3d-fr', true, ['pay-3d-fr']);
      }, wait: 3800 },
      { line: TD.at('ch'), say: f('リスクの高い {0}% には、イシュアーが<b>チャレンジ</b>します。ワンタイムコードか銀行アプリでの承認です。不正者はたいていここで失敗しますが、一部の本物の客も離脱します。', 100 - TD_FR), run: function (a) {
        tdPaint(a, TD_FOUR + ' pay-3d-fr pay-3d-ch', true, ['pay-3d-ch']);
      }, wait: 4000 },
      { line: TD.at('h3', 'ls', 'nl'), say: '見返りは<b>責任の移転</b>です。認証済みの決済が不正だと分かった場合、通常はイシュアーが損失を負います。3DS がなければ、通常は加盟店が負担します。', run: function (a) {
        tdPaint(a, TD_FOUR + ' pay-3d-fr pay-3d-ch pay-3d-l0 pay-3d-l1', true, []);
      }, wait: 4400 },
      { line: TD.at('h4', 'd1', 'd2'), say: f('なぜ全員にチャレンジしないのでしょう？チャレンジで {0}% が離脱すると、{1} 件の注文が失われます。リスクベースの 3DS なら {2} 件だけにチャレンジするので、離脱は <b>{3}</b> 件で済みます。', TD_AB, num(TD_ALL), num(TD_CHN), num(TD_RB)), run: function (a) {
        tdPaint(a, TD_FOUR + ' pay-3d-fr pay-3d-ch pay-3d-chart', true, []);
      }, wait: 4400 },
      { line: TD.at('h5', 'jp'), say: '<b>日本</b>では、国のクレジットカード・セキュリティガイドラインが、すべての EC 加盟店に EMV 3-D セキュアの導入を求めています（2025 年 3 月末まで）。ほかの不正対策と組み合わせます。', run: function (a) {
        tdPaint(a, TD_FOUR + ' pay-3d-fr pay-3d-ch pay-3d-jp', true, []);
      }, wait: 4200 },
      { line: TD.at('h6', 't'), say: '良いデータを送ってほとんどの購入者を静かに通し、リスクの高い少数だけにチャレンジし、それでも不正が通ったときに誰が損失を負うかを知っておきましょう。', run: function (a) {
        tdPaint(a, TD_FOUR + ' pay-3d-fr pay-3d-ch pay-3d-l0 pay-3d-l1 pay-3d-moral', true, []);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. An AI fraud score and its threshold ======================= */
  var FM = notes('pay-fraud-ml', [
    ['h1', '# Hinoki Beans：注文 10,000 件、うち 50 件が不正'],
    ['m', 'モデルがすべての注文に 0〜100 のリスクスコアを付ける'],
    ['c', '不正の見逃しは ¥9,500、善良な注文のブロックは ¥2,400 の損失'],
    ['', ''],
    ['h2', '# どこで線を引く？'],
    ['r0', '- ルールなし：50 件の不正がすべて通る'],
    ['r90', '- 90 以上をブロック：不正 30 件を阻止、善良な注文 20 件をブロック'],
    ['r70', '- 70 以上をブロック：不正 42 件を阻止、善良な注文 180 件をブロック'],
    ['r50', '- 50 以上をブロック：不正 47 件を阻止、善良な注文 600 件をブロック'],
    ['', ''],
    ['h3', '# より良い方法：3 つの帯'],
    ['b', '- 70 未満は承認 · 70〜89 は 3DS チャレンジ · 90 以上はブロック'],
    ['', ''],
    ['h4', '# 運用する'],
    ['o1', '- 不正のラベルは数週間後にチャージバックとして届く'],
    ['o2', '- ドリフトを監視し、理由コードを残し、判断を記録する'],
    ['', ''],
    ['h5', '# まとめ'],
    ['t', 'しきい値は精度ではなくコストで選ぶ']
  ]);
  var FM_ORD = 10000, FM_FR = 50, FM_MISS = 8000 + 1500, FM_GOOD = 2400, FM_AB = 15;
  /* [rule label, cut, frauds stopped, good orders blocked] */
  var FM_R = [['ルールなし', null, 0, 0], ['90 以上をブロック', 90, 30, 20], ['70 以上をブロック', 70, 42, 180], ['50 以上をブロック', 50, 47, 600]];
  var fmCost = function (r) { return (FM_FR - r[2]) * FM_MISS + r[3] * FM_GOOD; };
  var FM_C = FM_R.map(fmCost);
  /* three bands: block 90+ (as row 1), challenge 70–89: frauds fail, FM_AB% of good shoppers give up */
  var FM_BAND_GOOD = FM_R[2][3] - FM_R[1][3], FM_BAND_AB = FM_BAND_GOOD * FM_AB / 100;
  var FM_BAND = (FM_FR - FM_R[2][2]) * FM_MISS + (FM_R[1][3] + FM_BAND_AB) * FM_GOOD;
  if (FM_C.join() !== '475000,238000,508000,1468500' || FM_BAND_GOOD !== 160 || FM_BAND_AB !== 24 || FM_BAND !== 181600) throw new Error('pay-fraud-ml: data drifted');
  var FM_BX = 40, FM_BW = 720;
  var fmX = function (cut) { return FM_BX + Math.round(FM_BW * cut / 100) - 2; };
  var FM_RI = ids('pay-fm-r', 4);
  var fmRow = function (r, k) {
    return '<span>' + r[0] + '</span><span>' + r[2] + ' / ' + FM_FR + '</span><span>' + num(r[3]) + '</span><span>' + yen(FM_C[k]) + '</span>';
  };
  var FM_ALLI = ['pay-fm-head', 'pay-fm-bar', 'pay-fm-s0', 'pay-fm-s1', 'pay-fm-cut', 'pay-fm-cut2', 'pay-fm-cl', 'pay-fm-cl2', 'pay-fm-feat', 'pay-fm-cost',
    'pay-fm-th', 'pay-fm-band', 'pay-fm-ops', 'pay-fm-moral'].concat(FM_RI);
  var FM_TOP = 'pay-fm-head pay-fm-bar pay-fm-s0 pay-fm-s1';
  var fmCut = function (a, cut, label) {
    if (cut === null) { a.hide('pay-fm-cut pay-fm-cl'); return; }
    a.show('pay-fm-cut pay-fm-cl'); a.move('pay-fm-cut', fmX(cut), 60); a.move('pay-fm-cl', fmX(cut) - 60, 38); a.text('pay-fm-cl', label);
  };
  var fmRows = function (a, upto, hot) {
    FM_RI.forEach(function (id, k) { if (k <= upto) a.show(id); else a.hide(id); });
    mark(a, FM_RI, hot === null ? [] : [FM_RI[hot]], 'pay-on');
  };

  S.push({
    level: 'adv', id: 'pay-fraud-ml', title: 'AI 不正スコア：しきい値の選び方', pillar: 'AI', file: 'fraud-score.md',
    tag: '機械学習モデルがすべての注文を採点します。難しいのは<b>しきい値</b>です。ミスの種類ごとに値段を付け、<b>総コストが最も低い</b>線や帯を選びます。',
    code: FM.code,
    html:
      I('pay-fm-head', 20, 6, f('Hinoki Beans · オンライン注文 {0} 件 · うち <b>{1}</b> 件が不正', num(FM_ORD), FM_FR), { w: 760, cls: 'pay-title hidden' }) +
      I('pay-fm-bar', FM_BX, 66, '', { w: FM_BW, h: 24, cls: 'pay-grad hidden' }) +
      I('pay-fm-s0', FM_BX, 96, 'スコア 0 · 安全そう', { w: 220, cls: 'pay-lab hidden', style: 'text-align:left' }) +
      I('pay-fm-s1', FM_BX + FM_BW - 240, 96, 'スコア 100 · 不正らしい', { w: 240, cls: 'pay-lab hidden', style: 'text-align:right' }) +
      I('pay-fm-cut', fmX(90), 60, '', { w: 4, h: 36, cls: 'pay-cut hidden' }) +
      I('pay-fm-cut2', fmX(70), 60, '', { w: 4, h: 36, cls: 'pay-cut pay-cut2 hidden' }) +
      I('pay-fm-cl', fmX(90) - 60, 38, '90 以上をブロック', { w: 124, cls: 'pay-lab pay-cutl hidden' }) +
      I('pay-fm-cl2', fmX(70) - 60, 38, '70 以上はチャレンジ', { w: 124, cls: 'pay-lab pay-cutl hidden' }) +
      I('pay-fm-feat', 20, 128, hd('モデルの入力（特徴量）') + li('新しい端末、または 1 台に多数のカード') + li('請求先と配送先の住所が違う') +
        li('この顧客の普段より大幅に高い注文') + li('出力：0〜100 のスコアと理由コード'), { w: 370, cls: 'card purple pay-card hidden' }) +
      I('pay-fm-cost', 410, 128, hd('ミスごとのコスト') + li(f('不正の見逃し：商品 {0} + チャージバック手数料 {1} = <b>{2}</b>', yen(8000), yen(1500), yen(FM_MISS))) +
        li(f('善良な注文のブロック：失う粗利 <b>{0}</b>', yen(FM_GOOD))), { w: 370, cls: 'card red pay-card hidden' }) +
      I('pay-fm-th', 20, 128, '<span>ルール</span><span>阻止した不正</span><span>ブロックした善良注文</span><span>総コスト</span>', { w: 760, cls: 'pay-r4 pay-r4h hidden' }) +
      FM_R.map(function (r, k) { return I(FM_RI[k], 20, 160 + k * 34, fmRow(r, k), { w: 760, cls: 'pay-r4 hidden' }); }).join('') +
      I('pay-fm-band', 20, 300, hd('1 本の線ではなく 3 つの帯') + li(f('70 未満：承認 · 70〜89：3DS チャレンジ · 90 以上：ブロック · チャレンジされた善良な客 {1} 人中 {0} 人が離脱', FM_BAND_AB, FM_BAND_GOOD)) +
        li(f('総コスト <b>{0}</b>、{1} から減少', yen(FM_BAND), yen(FM_C[1]))), { w: 760, cls: 'card green pay-card hidden' }) +
      I('pay-fm-ops', 20, 128, hd('本番でモデルを運用する') + li('ラベルは遅れて届く：チャージバックは注文から数週間後のことも') +
        li('ドリフトを監視：しきい値を毎月見直す') + li('理由コードを残し、アナリストが各判断を説明できるようにする') +
        li('境界のケースは審査キューへ送り、すべての判断を記録する'), { w: 760, cls: 'card amber pay-card hidden' }) +
      moral('pay-fm-moral', 396, 'しきい値は精度ではなくコストで選ぶ'),
    steps: [
      { line: FM.at('h1'), say: f('Hinoki Beans のオンライン注文は月 {0} 件です。そのうち約 <b>{1}</b> 件、0.5% が不正です。善良な客をブロックせずに不正を止めたいところです。', num(FM_ORD), FM_FR), run: function (a) {
        paint(a, FM_ALLI, FM_TOP); fmCut(a, null);
      }, wait: 3600 },
      { line: FM.at('m'), say: '過去の注文とチャージバックで学習した<b>機械学習モデル</b>が、各注文に 0〜100 の<b>リスクスコア</b>と理由コードを付けます。', run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-feat'); fmCut(a, null);
      }, wait: 3800 },
      { line: FM.at('c'), say: f('線を引く前に、<b>ミスに値段を付けます</b>。不正の見逃しは商品とチャージバック手数料で {0}。善良な注文のブロックは粗利 {1} の損失です。', yen(FM_MISS), yen(FM_GOOD)), run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-feat pay-fm-cost'); fmCut(a, null); a.flash('pay-fm-cost');
      }, wait: 4200 },
      { line: FM.at('h2', 'r0', 'r90'), say: f('ルールなしでは不正のコストは {0}。<b>90 以上をブロック</b>すると、不正 {1} 件を阻止し、ブロックする善良な注文は {2} 件だけ。合計 {3} です。', yen(FM_C[0]), FM_R[1][2], FM_R[1][3], yen(FM_C[1])), run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-th'); fmCut(a, 90, '90 以上をブロック'); fmRows(a, 1, 1);
      }, wait: 4400 },
      { line: FM.at('r70'), say: f('線を <b>70 以上</b>に下げると、不正 {0} 件を阻止しますが、善良な注文 {1} 件をブロックします。コストは {2} に増えます。', FM_R[2][2], FM_R[2][3], yen(FM_C[2])), run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-th'); fmCut(a, 70, '70 以上をブロック'); fmRows(a, 2, 2);
      }, wait: 4200 },
      { line: FM.at('r50'), say: f('<b>50 以上</b>では {1} 件中 {0} 件の不正を捕まえ、一見すばらしく見えますが、善良な客 {2} 人を断ることになり {3} です。1 本の線で最良なのは <b>90</b> です。', FM_R[3][2], FM_FR, FM_R[3][3], yen(FM_C[3])), run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-th'); fmCut(a, 50, '50 以上をブロック'); fmRows(a, 3, 1);
      }, wait: 4400 },
      { line: FM.at('h3', 'b'), say: f('もっと良いのは<b>3 つの帯</b>です。90 以上はブロック、70〜89 は 3DS チャレンジへ（不正者は失敗します）、残りは承認。コストは <b>{0}</b> まで下がります。', yen(FM_BAND)), run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-th pay-fm-cut2 pay-fm-cl2 pay-fm-band'); fmCut(a, 90, '90 以上をブロック'); fmRows(a, 3, 1);
      }, wait: 4400 },
      { line: FM.at('h4', 'o1', 'o2'), say: '本当の仕事はモデルの<b>運用</b>です。不正のラベルは数週間後に届き、不正者は手口を変え（ドリフト）、すべての判断に理由コードと記録が必要です。', run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-cut2 pay-fm-cl2 pay-fm-ops'); fmCut(a, 90, '90 以上をブロック'); fmRows(a, -1, null);
      }, wait: 4400 },
      { line: FM.at('h5', 't'), say: '精度の高いモデルでも、線を間違えれば損をします。両方のミスに値段を付け、線と帯を試し、不正の変化に合わせて見直しましょう。', run: function (a) {
        paint(a, FM_ALLI, FM_TOP + ' pay-fm-th pay-fm-cut2 pay-fm-cl2 pay-fm-moral'); fmCut(a, 90, '90 以上をブロック'); fmRows(a, 3, 1);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. The chargeback lifecycle ======================= */
  var DP = notes('pay-disputes', [
    ['h1', '# 注文 #2231：¥8,000 のコーヒーマシン'],
    ['s1', '1. Aoi がイシュアーに「届いていない」と伝える'],
    ['s2', '2. チャージバック：代金がショップから取り戻される'],
    ['s3', '3. リプレゼントメント：ショップが証拠を送る'],
    ['s4', '4. プレアービトレーション、その後ネットワークが裁定'],
    ['', ''],
    ['h2', '# 11 月：異議申し立て 40 件'],
    ['r', '- 不正 18 · 未着 12 · その他 10'],
    ['w', '- 証拠を出して 22 件で争い、13 件で勝つ'],
    ['ff', '- 「フレンドリー詐欺」：忘れた、または後悔した本物の購入者'],
    ['', ''],
    ['h3', '# まず防ぎ、それから争う'],
    ['p', '- 分かりやすい請求名義、追跡番号、迅速な返金、異議アラート'],
    ['', ''],
    ['h4', '# まとめ'],
    ['t', 'まず異議を防ぎ、勝てるものだけを争う']
  ]);
  var DP_AOV = 8000, DP_FEE = 1500, DP_SALES = 12000;
  var DP_RS = [['不正', 18, 'red'], ['未着', 12, 'amber'], ['説明と違う', 6, 'purple'], ['処理ミス', 4, 'gray']];
  var DP_N = sum(DP_RS.map(function (r) { return r[1]; })), DP_FOUGHT = 22, DP_WON = 13;
  var DP_LOST = (DP_N - DP_WON) * DP_AOV + DP_N * DP_FEE;
  var DP_RATIO = (100 * DP_N / DP_SALES).toFixed(2);
  if (DP_N !== 40 || DP_LOST !== 276000 || DP_RATIO !== '0.33') throw new Error('pay-disputes: data drifted');
  var DP_ST = [['異議申し立て', 'Aoi がイシュアーに電話'], ['チャージバック', '代金を取り戻す'], ['リプレゼントメント', 'ショップが証拠を送る'],
    ['プレアービトレーション', 'イシュアーが反論'], ['アービトレーション', 'ネットワークが裁定']];
  var DP_SI = ids('pay-dp-s', 5), DP_W = ids('pay-dp-w', 4);
  var DP_X = function (k) { return 8 + k * 158; };
  var DP_ALLI = DP_SI.concat(['pay-dp-case', 'pay-dp-money', 'pay-dp-why', 'pay-dp-res', 'pay-dp-ff', 'pay-dp-prev', 'pay-dp-moral']);
  var DP_CASE = [
    hd(f('注文 #2231 · {0}', yen(DP_AOV))) + li('Aoi は荷物が届いていないと言う') + li('彼女はイシュアーの Tsubame Bank に電話する'),
    hd(f('注文 #2231 · {0}', yen(DP_AOV))) + li('理由：<b>商品未着</b>') + li('イシュアーがネットワーク経由でチャージバックを申し立てる'),
    hd('送った証拠（リプレゼントメント）') + li('追跡：11 月 14 日に配達済み、玄関の写真あり') + li('Aoi の過去の注文と同じ住所') + li('ネットワークの期限前に送付'),
    hd('それでもイシュアーが納得しない場合') + li('プレアービトレーション、次にアービトレーション') + li('ネットワークが裁定し、負けた側が追加手数料を払う')
  ];
  var DP_MONEY = [
    hd('Hinoki Beans への入金') + li('まだ何も変わっていない'),
    hd('Hinoki Beans への入金') + li(f('取り戻された売上：<b>{0}</b>', yen(-DP_AOV))) + li(f('チャージバック手数料：<b>{0}</b>', yen(-DP_FEE))),
    hd('Hinoki Beans への入金') + li(f('勝訴：{0} が戻る', yen(DP_AOV))) + li(f('{0} の手数料は通常返ってこない', yen(DP_FEE)))
  ];
  var dpPaint = function (a, on, upto, hot, c, m) {
    paint(a, DP_ALLI, DP_SI.join(' ') + ' ' + on);
    wires(a, DP_W, DP_W.join(' '));
    DP_SI.forEach(function (id, k) { if (k <= upto) a.rm(id, 'pay-dim'); else a.add(id, 'pay-dim'); });
    mark(a, DP_SI, hot === null ? [] : [DP_SI[hot]], 'pay-on');
    if (c !== null) a.text('pay-dp-case', DP_CASE[c]);
    if (m !== null) a.text('pay-dp-money', DP_MONEY[m]);
  };
  var DP_WHY = hd(f('11 月の異議申し立て {0} 件（理由別）', DP_N)) + DP_RS.map(function (r) { return hbar(r[0], r[1], 18, r[2]); }).join('');

  S.push({
    level: 'adv', id: 'pay-disputes', title: 'チャージバックのライフサイクル', pillar: 'リスク', file: 'disputes.md',
    tag: 'カード会員はイシュアーに決済への異議を申し立てられます。1 件の<b>チャージバック</b>を異議から<b>リプレゼントメント</b>、アービトレーションまで追い、1 か月分の異議を読み解きます。',
    code: DP.code,
    html:
      svg(DP_W.map(function (id, k) { return wire(id, 'M ' + (DP_X(k) + 148) + ' 48 L ' + (DP_X(k + 1) - 2) + ' 48'); }).join('')) +
      DP_ST.map(function (s, k) { return I(DP_SI[k], DP_X(k), 16, box(s[0], s[1]), { w: 146, cls: 'pay-box ' + (k < 2 ? 'red' : k === 2 ? 'green' : 'purple') + ' hidden' }); }).join('') +
      I('pay-dp-case', 8, 108, DP_CASE[0], { w: 384, cls: 'card blue pay-card hidden' }) +
      I('pay-dp-money', 408, 108, DP_MONEY[0], { w: 384, cls: 'card amber pay-card hidden' }) +
      I('pay-dp-why', 8, 108, DP_WHY, { w: 784, cls: 'card gray pay-card hidden' }) +
      I('pay-dp-res', 8, 286, hd('11 月の結果') + li(f('証拠を出して {0} 件で争い {1} 件で勝訴 · 比率 {2} ÷ 売上 {3} 件 = <b>{4}%</b>', DP_FOUGHT, DP_WON, DP_N, num(DP_SALES), DP_RATIO)) +
        li(f('損失：注文 {0} 件 × {1} + 手数料 {2} 件 × {3} = <b>{4}</b>', DP_N - DP_WON, yen(DP_AOV), DP_N, yen(DP_FEE), yen(DP_LOST))), { w: 784, cls: 'card red pay-card hidden' }) +
      I('pay-dp-ff', 8, 108, hd('「フレンドリー詐欺」') + li('忘れた、後悔した、または子どもが買ってしまった本物の購入者') +
        li('分かりにくい明細の表記が状況を悪くする：「HB*ONL 2231」？') + li('HINOKIBEANS.JP のような分かりやすい請求名義を使う'), { w: 784, cls: 'card purple pay-card hidden' }) +
      I('pay-dp-prev', 8, 108, hd('まず防ぐ') + li('分かりやすい請求名義と、連絡しやすい問い合わせページ') + li('すべての注文の追跡番号と配達写真を保管') +
        li('求められたらすぐ返金：返金にはチャージバック手数料がない') + li('異議アラートで、チャージバックの前に返金できる'), { w: 784, cls: 'card green pay-card hidden' }) +
      moral('pay-dp-moral', 396, 'まず異議を防ぎ、勝てるものだけを争う'),
    steps: [
      { line: DP.at('h1', 's1'), say: f('Aoi は Hinoki Beans で {0} のコーヒーマシンを買いました。届いていないと言い、<b>イシュアー</b>に電話して決済に異議を申し立てます。', yen(DP_AOV)), run: function (a) {
        dpPaint(a, 'pay-dp-case pay-dp-money', 0, 0, 0, 0);
      }, wait: 3800 },
      { line: DP.at('s2'), say: f('イシュアーは理由コードを付けて<b>チャージバック</b>を申し立てます。ネットワークがアクワイアラーに渡し、アクワイアラーはショップへの入金から {0} と手数料 {1} を差し引きます。', yen(DP_AOV), yen(DP_FEE)), run: function (a) {
        dpPaint(a, 'pay-dp-case pay-dp-money', 1, 1, 1, 1); a.flash('pay-dp-money');
      }, wait: 4400 },
      { line: DP.at('s3'), say: 'ショップは<b>リプレゼントメント</b>で反論できます。理由コードに答える証拠を、ネットワークの期限までに送ります。今回は追跡記録と配達写真です。', run: function (a) {
        dpPaint(a, 'pay-dp-case pay-dp-money', 2, 2, 2, 2);
      }, wait: 4200 },
      { line: DP.at('s4'), say: 'それでもイシュアーが納得しなければ、<b>プレアービトレーション</b>、さらに<b>アービトレーション</b>へ進み、ネットワークが裁定します。負けた側は追加手数料を払うので、そこまで進むのは強いケースだけです。', run: function (a) {
        dpPaint(a, 'pay-dp-case pay-dp-money', 4, 4, 3, 2);
      }, wait: 4400 },
      { line: DP.at('h2', 'r'), say: f('次は 1 か月全体です：<b>{0} 件の異議</b>。最も多い理由は不正、次が商品未着です。理由ごとに必要な証拠が違います。', DP_N), run: function (a) {
        dpPaint(a, 'pay-dp-why', 4, null, null, null);
      }, wait: 4000 },
      { line: DP.at('w'), say: f('チームは証拠を出して {0} 件で争い、{1} 件で勝ちました。毎件かかる手数料を含めると 11 月のコストは <b>{2}</b>、チャージバック比率は {3}% でした。', DP_FOUGHT, DP_WON, yen(DP_LOST), DP_RATIO), run: function (a) {
        dpPaint(a, 'pay-dp-why pay-dp-res', 4, null, null, null); a.flash('pay-dp-res');
      }, wait: 4400 },
      { line: DP.at('ff'), say: '「不正」の異議の多くは<b>フレンドリー詐欺</b>です。忘れた、後悔した、または子どもがカードを使ってしまった本物の購入者です。分かりにくい明細の表記が状況を悪くします。', run: function (a) {
        dpPaint(a, 'pay-dp-ff pay-dp-res', 4, null, null, null);
      }, wait: 4200 },
      { line: DP.at('h3', 'p'), say: '争うより防ぐ方が得です。分かりやすい請求名義、追跡番号、<b>迅速な返金</b>（チャージバック手数料なし）、そしてチャージバックの前に返金できる異議アラートです。', run: function (a) {
        dpPaint(a, 'pay-dp-prev pay-dp-res', 4, null, null, null);
      }, wait: 4200 },
      { line: DP.at('h4', 't'), say: 'チャージバックは 1 件ごとに手数料がかかり、比率にも数えられます。防げるものは防ぎ、正当なものは返金し、勝てるところだけ証拠で争いましょう。', run: function (a) {
        dpPaint(a, 'pay-dp-why pay-dp-res pay-dp-moral', 4, null, null, null);
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. The regulation map ======================= */
  var RG = notes('pay-regulation', [
    ['h1', '# 決済を取り巻く 4 種類のルール'],
    ['pci', '1. PCI DSS：カードデータを守る（国際ブランドが定める）'],
    ['sc', '   ホスト型フィールド：SAQ A · 自前のカード入力フォーム：SAQ D'],
    ['aml', '2. AML / KYC：契約する加盟店を知る'],
    ['sca', '3. 強力な認証：EU の PSD2 SCA、日本の 3DS'],
    ['prv', '4. プライバシー：日本の個人情報保護法、EU の GDPR、カード番号のマスキング'],
    ['', ''],
    ['h2', '# 日本の 2 つの主な法律'],
    ['j1', '- 割賦販売法：カード情報の保護、アクワイアラーの登録'],
    ['j2', '- 資金決済法：前払式と資金移動（多くの QR ウォレット）'],
    ['', ''],
    ['h3', '# 毎年の証明'],
    ['ev', '- 自己評価または監査、そして準拠証明書（AOC）'],
    ['', ''],
    ['h4', '# まとめ'],
    ['t', '保持する必要のないデータは設計で持たない']
  ]);
  /* [id suffix, title, tone, lines] */
  var RG_C = [
    ['pci', 'PCI DSS', 'amber', ['国際ブランドが設立した協議会の基準', 'カードデータを保存・処理・送信するすべての事業者に適用', 'v4.0.1、新しい要件は 2025 年 3 月から適用']],
    ['aml', 'AML / KYC', 'red', ['加盟店の所有者と、売っているもの', '制裁リストと照合する', '隠れた販売者に注意する']],
    ['sca', '強力な認証', 'blue', ['EU の PSD2：3 要素のうち 2 つ', '少額や低リスクなどの免除', '日本：EMV 3-D セキュア']],
    ['prv', 'プライバシー', 'purple', ['日本の個人情報保護法、EU の GDPR', '必要なものだけを集める', 'ログのカード番号はマスクする']]
  ];
  var RG_ID = RG_C.map(function (c) { return 'pay-rg-' + c[0]; });
  var RG_SYS = [1, 14];
  if (RG_C.length !== 4 || RG_SYS[1] - RG_SYS[0] !== 13) throw new Error('pay-regulation: data drifted');
  var RG_ALLI = RG_ID.concat(['pay-rg-s0', 'pay-rg-s1', 'pay-rg-jp', 'pay-rg-ev', 'pay-rg-moral']);
  var RG_FOUR = RG_ID.join(' ');
  var rgPaint = function (a, on, hot) {
    paint(a, RG_ALLI, RG_FOUR + ' ' + on);
    RG_ID.forEach(function (id, k) { if (hot === null || hot.indexOf(k) >= 0) a.rm(id, 'pay-dim'); else a.add(id, 'pay-dim'); });
    mark(a, RG_ID, hot === null ? [] : hot.map(function (k) { return RG_ID[k]; }), 'pay-on');
  };

  S.push({
    level: 'adv', id: 'pay-regulation', title: '規制マップ：PCI DSS、AML、SCA と日本', pillar: '規制', file: 'regulation.md',
    tag: 'すべての決済は 4 種類のルールに形づくられます。<b>カードデータのセキュリティ</b>、<b>加盟店の確認</b>、<b>強力な認証</b>、<b>プライバシー</b>、そして日本の 2 つの決済関連法です。',
    code: RG.code,
    html:
      RG_C.map(function (c, k) {
        return I(RG_ID[k], 8 + k * 198, 12, hd(c[1]) + c[3].map(function (l) { return li(l); }).join(''), { w: 188, cls: 'card ' + c[2] + ' pay-card pay-rgc hidden' });
      }).join('') +
      I('pay-rg-s0', 8, 256, hd('ホスト型フィールド（PSP の iframe）') + li(f('カードデータはショップに触れない：対象システムは <b>{0}</b> 個', RG_SYS[0])) + li('最小の自己評価：<b>SAQ A</b>'),
        { w: 384, cls: 'card green pay-card hidden' }) +
      I('pay-rg-s1', 408, 256, hd('ショップのサーバー上の自前カード入力フォーム') + li(f('サーバー、ログ、バックアップ：対象システムは <b>{0}</b> 個', RG_SYS[1])) + li('フル版の自己評価：<b>SAQ D</b>'),
        { w: 384, cls: 'card red pay-card hidden' }) +
      I('pay-rg-jp', 8, 240, hd('日本') + li('<b>割賦販売法</b>（クレジットカード）：加盟店はカード番号を保護する義務があり、アクワイアラーと決済代行業者は登録と加盟店調査が必要') +
        li('<b>資金決済法</b>：前払式支払手段と資金移動。多くの QR コード決済が対象'), { w: 784, cls: 'card purple pay-card hidden' }) +
      I('pay-rg-ev', 8, 256, hd('毎年の証明') + li('小規模な加盟店：自己評価質問票（SAQ）') + li('大規模な加盟店と PSP：訪問審査の報告書（ROC）') +
        li('どちらも最後にアクワイアラー向けの準拠証明書（AOC）を出す'), { w: 784, cls: 'card amber pay-card hidden' }) +
      moral('pay-rg-moral', 396, '保持する必要のないデータは設計で持たない'),
    steps: [
      { line: RG.at('h1'), say: 'すべての決済のまわりには<b>4 種類のルール</b>があります。それぞれが守るものは違います。カードデータ、金融システム、購入者のアカウント、そして個人情報です。', run: function (a) {
        rgPaint(a, '', null);
      }, wait: 3800 },
      { line: RG.at('pci'), say: '<b>PCI DSS</b> は、国際ブランドが設立した協議会によるカードデータのセキュリティ基準です。法律ではなく契約上のルールで、カードデータを保存・処理・送信するすべての事業者が対象です。', run: function (a) {
        rgPaint(a, '', [0]); a.flash(RG_ID[0]);
      }, wait: 4400 },
      { line: RG.at('sc'), say: f('作業量は設計で決まります。PSP の<b>ホスト型フィールド</b>なら、カードデータはショップに触れず、対象システムは {0} 個で SAQ A。自前のカード入力フォームでは {1} 個のシステムが対象になります。', RG_SYS[0], RG_SYS[1]), run: function (a) {
        rgPaint(a, 'pay-rg-s0 pay-rg-s1', [0]);
      }, wait: 4400 },
      { line: RG.at('aml'), say: '<b>AML / KYC</b>：アクワイアラーと PSP は加盟店を知る必要があります。所有者は誰か、何を売っているか、制裁リストとの照合、そして審査済みのショップを隠れみのにする販売者への監視です。', run: function (a) {
        rgPaint(a, '', [1]); a.flash(RG_ID[1]);
      }, wait: 4400 },
      { line: RG.at('sca'), say: '<b>強力な認証</b>：EU の PSD2 は、ほとんどのオンライン決済で知識・所持・生体の 3 要素のうち 2 つを求め、免除もあります。日本は EMV 3-D セキュアを使います。', run: function (a) {
        rgPaint(a, '', [2]); a.flash(RG_ID[2]);
      }, wait: 4400 },
      { line: RG.at('prv'), say: '日本の個人情報保護法や EU の GDPR のような<b>プライバシー</b>法は、カードの向こうにいる人に適用されます。必要なものだけを集め、画面やログのカード番号はマスクしましょう。', run: function (a) {
        rgPaint(a, '', [3]); a.flash(RG_ID[3]);
      }, wait: 4200 },
      { line: RG.at('h2', 'j1', 'j2'), say: '<b>日本</b>では、割賦販売法がクレジットカードを対象とし、加盟店にはカード情報の保護、アクワイアラーには登録と加盟店調査を求めます。資金決済法は前払式と資金移動を対象とし、多くの QR 決済が含まれます。', run: function (a) {
        rgPaint(a, 'pay-rg-jp', [0, 1]);
      }, wait: 4800 },
      { line: RG.at('h3', 'ev'), say: 'コンプライアンスには毎年の<b>証明</b>が必要です。小規模な加盟店は自己評価、大規模な加盟店と PSP は監査報告書、そしてアクワイアラー向けの準拠証明書です。', run: function (a) {
        rgPaint(a, 'pay-rg-ev', [0]);
      }, wait: 4200 },
      { line: RG.at('h4', 't'), say: '最も安いコンプライアンスは<b>持たないデータ</b>です。ホスト型フィールド、トークン、マスクした番号。そうすれば各ルールで守るものが減ります。', run: function (a) {
        rgPaint(a, 'pay-rg-s0 pay-rg-s1 pay-rg-moral', null);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pay-3ds': {
      facts: [
        ['EMV 3-D セキュア（3DS）', '決済の途中でイシュアーがオンラインのカード会員を認証するプロトコル。バージョン 2 は端末や注文の豊富なデータを送る'],
        ['フリクションレスフロー', '購入者に手順を求めず、データだけでイシュアーが認証する'],
        ['チャレンジフロー', 'イシュアーが証明を求める：ワンタイムコード、銀行アプリでの承認、生体認証'],
        ['ACS', 'アクセスコントロールサーバー：判断とチャレンジを行うイシュアーのシステム'],
        ['責任の移転（ライアビリティシフト）', '認証済みの決済では、不正のチャージバックは通常、加盟店ではなくイシュアーの損失になる'],
        ['日本のガイドライン', '国のクレジットカード・セキュリティガイドラインは、2025 年 3 月末までにすべての EC 加盟店へ EMV 3DS の導入を求める']
      ],
      pitfalls: [
        'すべての決済にチャレンジする：本物の客が離脱し、不正よりも成約率の方が大きく下がる。',
        'データを少ししか送らない：イシュアーがリスクを採点できず、チャレンジが増える。',
        '責任の移転がすべての異議に効くと思い込む：対象は不正。「未着」の異議は依然として加盟店の負担。'
      ],
      uses: [
        '決済画面の調整：イシュアー別にチャレンジ率とチャレンジでの離脱を測る。',
        '不正対策：高リスクの注文はブロックせず 3DS に回す。',
        '日本での EC 立ち上げ：セキュリティガイドラインに沿って初日から EMV 3DS を計画する。'
      ],
      interview: [
        { q: '3-D セキュアの責任の移転とは？', a: '3DS で認証に成功した決済が後で不正と分かった場合、不正のチャージバックは通常、加盟店ではなくイシュアーの損失になることです。' },
        { q: 'なぜすべてのオンライン決済にチャレンジしないのですか？', a: 'チャレンジのたびに本物の客の一部が離脱します。リスクベース認証はリスクの高い決済だけにチャレンジするので、成約率をあまり損なわずに不正を減らせます。' }
      ]
    },
    'pay-fraud-ml': {
      facts: [
        ['リスクスコア', '注文が不正である可能性のモデルによる推定。ここでは 0〜100'],
        ['しきい値（線）', 'それを超えるとブロック、チャレンジ、審査などの処置が起きるスコア'],
        ['偽陽性', '不正として扱われた善良な注文：粗利を失い、客も不満'],
        ['偽陰性', '通ってしまった不正：商品の損失とチャージバック手数料'],
        ['ラベルの遅れ', '不正はチャージバックが届いて初めて確定し、数週間後のことも多い'],
        ['ドリフト', '不正のパターンが変わり、モデルとしきい値が時間とともに悪くなる'],
        ['理由コード', 'スコアの主な要因。判断の説明に使う']
      ],
      pitfalls: [
        '最も多くの不正を捕まえる線を選ぶ：ブロックした善良な客の方が高くつくことが多い。',
        '精度でモデルを評価する：不正が 0.5% なら「すべて承認」でも精度は 99.5%。',
        'ブロックした注文だけで学習する：本当に不正だったか永遠に分からない。'
      ],
      uses: [
        'オンラインショップに承認・チャレンジ・ブロックの帯を設定する。',
        '毎月のモデルレビュー：帯ごとのコストを先月と比べて再調整する。',
        '境界の注文をモデルの理由コード付きで人の審査キューへ回す。'
      ],
      interview: [
        { q: '不正スコアのしきい値はどう選びますか？', a: '不正の見逃しと善良な注文のブロックという各ミスにコストを付け、最近のラベル付きデータで候補の線ごとに総コストを計算し、最小のものを選びます。1 本の線の代わりに、3DS や審査に回す中間の帯も検討します。' },
        { q: '不正モデルの監視はなぜ難しいのですか？', a: 'ラベルはチャージバックとして遅れて届き、ブロックした注文には結果がなく、不正者は適応します。そのため性能はドリフトし、遅れた不完全なデータで確認する必要があります。' }
      ]
    },
    'pay-disputes': {
      facts: [
        ['異議申し立て', 'カード会員がイシュアーに決済の取り消しを求めること'],
        ['チャージバック', 'イシュアーがネットワーク経由で決済を取り消し、アクワイアラーが加盟店から差し引く'],
        ['理由コード', '理由を示すネットワークのコード：不正、未着、説明と違う、処理ミス'],
        ['リプレゼントメント', '証拠を添えた加盟店の回答。ネットワークの期限までに送る'],
        ['プレアービトレーション / アービトレーション', 'イシュアーがなお納得しない場合の後続ラウンド。最終判断はネットワークが下す'],
        ['フレンドリー詐欺', '実際に買った本物のカード会員、またはその家族による異議申し立て'],
        ['チャージバック比率', '1 か月のチャージバック ÷ 売上。ネットワークは比率の高い加盟店を監視する']
      ],
      pitfalls: [
        '一般的な証拠を送る：特定の理由コードに答える必要がある。',
        '期限を逃す：遅れた回答は自動的に負けになる。',
        'すべてを争う：弱いケースは勝てずに手数料と手間が増える。'
      ],
      uses: [
        '理由コード、商品、チャネル別の毎月の異議レビュー。',
        '理由コードごとの証拠パックを作る：追跡、ログイン履歴、同意した規約。',
        '「身に覚えがない」異議を減らすため、明細の請求名義を変える。'
      ],
      interview: [
        { q: '返金とチャージバックの違いは？', a: '返金は加盟店の判断でペナルティはありません。チャージバックはイシュアーが強制するもので、手数料がかかり、加盟店のチャージバック比率に数えられます。' },
        { q: 'ショップのチャージバック比率をどう下げますか？', a: '請求名義を分かりやすくし、配達の証拠を残し、求められたらすぐ返金し、異議アラートを使い、リスクの高い注文は認証し、理由別に異議を分析して根本原因を直します。' }
      ]
    },
    'pay-regulation': {
      facts: [
        ['PCI DSS', 'Payment Card Industry Data Security Standard。国際ブランドが設立した PCI Security Standards Council による基準で、現行はバージョン 4.0.1'],
        ['SAQ', '自己評価質問票。カード入力を完全に外部委託する場合は SAQ A、カードデータを自社で全面的に扱う場合は SAQ D'],
        ['AOC', '準拠証明書。毎年署名してアクワイアラーに提出する'],
        ['KYC / AML', '加盟店と決済に対する本人確認（KYC）とマネー・ローンダリング対策（AML）'],
        ['PSD2 SCA', 'EU の強力な顧客認証：知識・所持・生体のうち 2 つ。免除あり'],
        ['割賦販売法', 'クレジット取引に関する日本の法律：カード番号の保護、アクワイアラーと決済代行業者の登録、加盟店調査'],
        ['資金決済法', '前払式支払手段と資金移動業に関する日本の法律']
      ],
      pitfalls: [
        'PCI DSS を IT のチェックリストとだけ考える：プロセス、人、委託先も対象。',
        'デバッグログやサポートのチケットに、うっかりカード番号を全桁記録する。',
        '実際に何を売っているか確認せずに加盟店を受け入れる。'
      ],
      uses: [
        'PCI の対象範囲を小さく保つため、早めにホスト型フィールドやトークンを選ぶ。',
        'KYC、制裁リスト照合、ウェブサイト確認を含む加盟店審査を設計する。',
        '日本での立ち上げを割賦販売法と資金決済法に照らして整理する。'
      ],
      interview: [
        { q: '加盟店は PCI DSS の対象範囲をどう減らせますか？', a: 'カードデータを自社システムに一切触れさせないことです。PSP のホスト型フィールドやリダイレクトを使い、カード番号の代わりにトークンを保存し、画面やログの番号はマスクします。' },
        { q: '決済ビジネスで重要な日本の法律は？', a: 'クレジットカードについては割賦販売法（カード情報の保護、アクワイアラーの登録、加盟店調査）、前払式支払手段と資金移動業については資金決済法です。' }
      ]
    }
  });
})();
