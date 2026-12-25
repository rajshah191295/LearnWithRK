/* Payments & Cards track: Foundations lessons (level 'core'): the four-party card model, interchange and
 * the merchant discount rate (a worked example), and authorisation vs clearing vs settlement.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note line by a fixed key
 * (notes() rows are [key, text]), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or jump lands on the same picture as playback. All numbers on stage come from the fixed data
 * below, with checks that throw if they drift. Every class and id starts with pay- (CSS: core.css).
 * People, companies and figures are fictional examples; fee rates are example rates. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(n); };
  var f = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="pay-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var box = function (title, sub) { return '<b>' + title + '</b><small>' + sub + '</small>'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral pay-moral hidden' }); };

  /* notes panel: rows are [key, text]; at('k1', 'k2') -> 0-indexed line numbers (throws if a key is missing) */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('payments core ' + name + ': note key not found: ' + arguments[k]);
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

  /* ======================= 1. The four-party card model ======================= */
  var FP = notes('pay-four-party', [
    ['h1', '# 1 回のカード決済に関わるのは誰か'],
    ['c', 'カード会員：Aoi がランチ代をカードで払う'],
    ['m', '加盟店：Hinoki Coffee が ¥1,200 のランチを売る'],
    ['i', 'イシュアー：Aoi のカードと与信を提供した銀行'],
    ['a', 'アクワイアラー：ショップに支払う加盟店側のカード会社'],
    ['n', 'カードネットワーク（国際ブランド）：ルール、ルーティング、ブランド'],
    ['p', 'PSP：ショップのゲートウェイ、端末、1 本の契約'],
    ['', ''],
    ['h2', '# 1 つの問いがループ全体をめぐる'],
    ['q', 'ショップ → PSP → アクワイアラー → ネットワーク → イシュアー：承認する？'],
    ['', ''],
    ['h3', '# 4 者型と 3 者型'],
    ['f4', '- 4 者型：イシュアーとアクワイアラーが別の会社'],
    ['f3', '- 3 者型：1 社が発行も加盟店契約も行う'],
    ['', ''],
    ['h4', '# まとめ'],
    ['t', 'カード決済は 1 つのネットワークで 2 つの銀行をつなぐ']
  ]);
  var FP_AMT = 1200;
  /* [id suffix, x, y, tone, title, sub] */
  var FP_N = [
    ['ch', 40, 24, 'blue', 'カード会員', 'Aoi Mori · カードで払う'],
    ['mer', 570, 24, 'green', '加盟店', 'Hinoki Coffee · カフェ'],
    ['iss', 40, 288, 'blue', 'イシュアー', 'Tsubame Bank · Aoi のカード会社'],
    ['acq', 570, 288, 'green', 'アクワイアラー', 'Kumo Acquiring · ショップに支払う'],
    ['net', 305, 156, 'purple', 'カードネットワーク', 'ルール · ルーティング · ブランド'],
    ['psp', 570, 156, 'amber', 'PSP', 'PayLoom · ゲートウェイ + 契約'],
    ['three', 305, 156, 'purple', '3 者型ネットワーク', '自ら発行し、加盟店契約も行う']
  ];
  if (FP_N.length !== 7 || FP_AMT !== 1200) throw new Error('pay-four-party: data drifted');
  var FP_ID = FP_N.map(function (n) { return 'pay-fp-' + n[0]; });
  var FP_W = ids('pay-fp-w', 9);
  var FP_WD = [
    'M 234 60 L 566 60',      /* 0 cardholder -> merchant */
    'M 135 100 L 135 284',    /* 1 cardholder - issuer */
    'M 665 100 L 665 152',    /* 2 merchant -> psp */
    'M 665 232 L 665 284',    /* 3 psp -> acquirer */
    'M 566 318 L 470 234',    /* 4 acquirer -> network */
    'M 330 234 L 234 318',    /* 5 network -> issuer */
    'M 665 100 L 665 284',    /* 6 merchant - acquirer (before the PSP) */
    'M 234 90 L 330 152',     /* 7 cardholder -> three-party */
    'M 566 90 L 470 152'      /* 8 merchant -> three-party */
  ];
  var FP_L = ['pay-fp-l0', 'pay-fp-l1', 'pay-fp-l2'];
  var FP_ALL = FP_ID.concat(FP_L, ['pay-fp-ask', 'pay-fp-ok', 'pay-fp-note', 'pay-fp-moral']);
  var FP_FOUR = 'pay-fp-ch pay-fp-mer pay-fp-iss pay-fp-acq pay-fp-net pay-fp-psp pay-fp-l0 pay-fp-l1 pay-fp-l2';
  var FP_FOURW = 'pay-fp-w0 pay-fp-w1 pay-fp-w2 pay-fp-w3 pay-fp-w4 pay-fp-w5';
  var fpPaint = function (a, on, w, hot) {
    paint(a, FP_ALL, on); wires(a, FP_W, w); mark(a, FP_ID, hot || [], 'pay-on');
  };

  S.push({
    level: 'core', id: 'pay-four-party', title: '4 者型カードモデル', pillar: 'バリューチェーン', file: 'four-party.md',
    tag: 'カードを 1 回タッチするだけで、カード会員、加盟店、イシュアー、アクワイアラーの<b>4 者</b>が<b>カードネットワーク</b>でつながります。たいていは前に <b>PSP</b> がいます。',
    code: FP.code,
    html:
      svg(FP_WD.map(function (d, k) {
        return wire(FP_W[k], d, { cls: (k === 1 || k === 6) ? 'dashed' : '', marker: (k === 1 || k === 6) ? 'none' : undefined });
      }).join('')) +
      FP_N.map(function (n, k) { return I(FP_ID[k], n[1], n[2], box(n[4], n[5]), { w: 190, h: 76, cls: 'pay-box ' + n[3] + ' hidden' }); }).join('') +
      I('pay-fp-l0', 290, 66, f('ランチ代 {0} を払う', yen(FP_AMT)), { w: 220, cls: 'pay-wl hidden' }) +
      I('pay-fp-l1', 145, 170, '口座と与信枠', { w: 150, cls: 'pay-wl hidden', style: 'text-align:left' }) +
      I('pay-fp-l2', 674, 236, '加盟店契約', { w: 90, cls: 'pay-wl hidden', style: 'text-align:left' }) +
      I('pay-fp-ask', 300, 104, f('{0} を承認？', yen(FP_AMT)), { w: 200, cls: 'pay-tag amber hidden' }) +
      I('pay-fp-ok', 300, 244, '承認 · コード 7KQ2LM', { w: 200, cls: 'pay-tag green hidden' }) +
      I('pay-fp-note', 250, 276, hd('同じ考え方、少ない会社') + li('1 社がカード会員<b>と</b>加盟店の両方と契約する。American Express が代表例。'),
        { w: 300, cls: 'card purple pay-card hidden' }) +
      moral('pay-fp-moral', 396, 'カード決済は 1 つのネットワークで 2 つの銀行をつなぐ'),
    steps: [
      { line: FP.at('h1', 'c'), say: 'まずは<b>カード会員</b>から。Aoi はカードを持っていて、ランチ代を払いたいところです。ほかのすべては、このタッチを成り立たせるために存在します。', run: function (a) {
        fpPaint(a, 'pay-fp-ch', '', ['pay-fp-ch']); a.flash('pay-fp-ch');
      }, wait: 3400 },
      { line: FP.at('m'), say: f('<b>加盟店</b>の Hinoki Coffee は {0} のランチを売ります。お金が欲しいだけで、Aoi がどの銀行を使っているかは気にしません。', yen(FP_AMT)), run: function (a) {
        fpPaint(a, 'pay-fp-ch pay-fp-mer pay-fp-l0', 'pay-fp-w0', ['pay-fp-mer']);
      }, wait: 3600 },
      { line: FP.at('i'), say: '<b>イシュアー</b>は Aoi の銀行です。Aoi にカードと与信枠を提供し、承認するかどうかを決め、後で Aoi に請求します。', run: function (a) {
        fpPaint(a, 'pay-fp-ch pay-fp-mer pay-fp-l0 pay-fp-iss pay-fp-l1', 'pay-fp-w0 pay-fp-w1', ['pay-fp-iss']);
      }, wait: 3800 },
      { line: FP.at('a'), say: '<b>アクワイアラー</b>は加盟店側のカード会社です。加盟店契約を結び、ショップのカード売上を受け付け、ショップに支払います。', run: function (a) {
        fpPaint(a, 'pay-fp-ch pay-fp-mer pay-fp-l0 pay-fp-iss pay-fp-l1 pay-fp-acq pay-fp-l2', 'pay-fp-w0 pay-fp-w1 pay-fp-w6', ['pay-fp-acq']);
      }, wait: 3800 },
      { line: FP.at('n'), say: 'イシュアーとアクワイアラーはお互いをほとんど知りません。両者をつなぐのが<b>カードネットワーク</b>（国際ブランド）で、ルールを決め、メッセージを中継し、カードに載るブランドを持っています。', run: function (a) {
        fpPaint(a, 'pay-fp-ch pay-fp-mer pay-fp-l0 pay-fp-iss pay-fp-l1 pay-fp-acq pay-fp-l2 pay-fp-net', 'pay-fp-w0 pay-fp-w1 pay-fp-w6 pay-fp-w4 pay-fp-w5', ['pay-fp-net']);
      }, wait: 4000 },
      { line: FP.at('p'), say: 'ほとんどのショップはアクワイアラーと直接やり取りしません。<b>PSP</b>（決済代行会社）が端末や決済画面、1 本の契約、そして 1 社以上のアクワイアラーへの接続を提供します。', run: function (a) {
        fpPaint(a, FP_FOUR, FP_FOURW, ['pay-fp-psp']);
      }, wait: 4000 },
      { line: FP.at('h2', 'q'), say: f('Aoi がタッチすると、1 つの問いがループをめぐります：<b>{0} を承認する？</b>答えは同じ道を通って 1〜2 秒ほどで戻ってきます。', yen(FP_AMT)), run: function (a) {
        fpPaint(a, FP_FOUR + ' pay-fp-ask pay-fp-ok', FP_FOURW, ['pay-fp-iss']);
        a.send('pay-fp-mer', 'pay-fp-psp', '承認する？');
        a.later(700, function () { a.send('pay-fp-psp', 'pay-fp-acq', '承認する？'); });
        a.later(1400, function () { a.send('pay-fp-acq', 'pay-fp-net', '承認する？'); });
        a.later(2100, function () { a.send('pay-fp-net', 'pay-fp-iss', '承認する？'); });
      }, wait: 4400 },
      { line: FP.at('h3', 'f4', 'f3'), say: '<b>3 者型</b>では、1 社がネットワーク、イシュアー、アクワイアラーを兼ねます。手数料を分け合う会社は少なくなりますが、ショップはその会社と別に契約する必要があります。', run: function (a) {
        fpPaint(a, 'pay-fp-ch pay-fp-mer pay-fp-l0 pay-fp-three pay-fp-note', 'pay-fp-w0 pay-fp-w7 pay-fp-w8', ['pay-fp-three']);
      }, wait: 4200 },
      { line: FP.at('h4', 't'), say: '4 つの角と、真ん中のネットワークを覚えておきましょう。手数料、ルール、異議、不正チェックはすべてこの図に沿って動きます。', run: function (a) {
        fpPaint(a, FP_FOUR + ' pay-fp-moral', FP_FOURW, []);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Interchange and the merchant discount rate ======================= */
  var MD = notes('pay-mdr', [
    ['h1', '# 1 件のカード売上：¥10,000'],
    ['s', 'Aoi は ¥10,000 を払うが、Hinoki Coffee が全額を受け取るわけではない'],
    ['', ''],
    ['h2', '# 加盟店手数料率（MDR）：3.25%'],
    ['m1', '- ショップは ¥325 を払い、¥9,675 を受け取る'],
    ['', ''],
    ['h3', '# ¥325 の行き先（例の料率）'],
    ['i', '- イシュアーへのインターチェンジ：2.00% = ¥200'],
    ['n', '- ネットワークへのスキームフィー：0.15% = ¥15'],
    ['a', '- アクワイアラー / PSP の取り分：残り = ¥110'],
    ['u', '- イシュアーはポイント、不正、無利息の与信をまかなう'],
    ['', ''],
    ['h4', '# 2 つの価格の付け方'],
    ['b', '- ブレンド型：すべてのカードに 1 つの料率'],
    ['ic', '- インターチェンジ++：実費のパススルー + 上乗せ'],
    ['', ''],
    ['h5', '# まとめ'],
    ['t', 'ショップは MDR を払い、その大部分はインターチェンジ']
  ]);
  var MD_SALE = 10000, MD_MDR = 3.25, MD_IC = 2.0, MD_SCH = 0.15, MD_PTS = 1.0;
  var MD_FEE = Math.round(MD_SALE * MD_MDR / 100), MD_NET = MD_SALE - MD_FEE;
  var MD_ICY = Math.round(MD_SALE * MD_IC / 100), MD_SCHY = Math.round(MD_SALE * MD_SCH / 100), MD_ACQ = MD_FEE - MD_ICY - MD_SCHY;
  var MD_PTSY = Math.round(MD_SALE * MD_PTS / 100);
  /* interchange++ on a debit card: [interchange %, scheme %, markup %] */
  var MD_DB = [0.8, 0.15, 0.6];
  var MD_DBY = MD_DB.map(function (p) { return Math.round(MD_SALE * p / 100); });
  var MD_DBT = MD_DBY[0] + MD_DBY[1] + MD_DBY[2];
  if (MD_FEE !== 325 || MD_NET !== 9675 || MD_ICY !== 200 || MD_SCHY !== 15 || MD_ACQ !== 110 || MD_PTSY !== 100 || MD_DBT !== 155) throw new Error('pay-mdr: data drifted');
  var MD_X = 40, MD_BW = 720;
  var MD_NW = Math.round(MD_BW * MD_NET / MD_SALE), MD_FW = MD_BW - MD_NW;
  var MD_ZI = Math.round(MD_BW * MD_ICY / MD_FEE), MD_ZN = Math.round(MD_BW * MD_SCHY / MD_FEE), MD_ZA = MD_BW - MD_ZI - MD_ZN;
  var MD_ZW = ['pay-md-z0', 'pay-md-z1'];
  var MD_ALL = ['pay-md-head', 'pay-md-full', 'pay-md-net', 'pay-md-fee', 'pay-md-fl', 'pay-md-frame', 'pay-md-si', 'pay-md-sn', 'pay-md-sa',
    'pay-md-li', 'pay-md-ln', 'pay-md-la', 'pay-md-ci', 'pay-md-cn', 'pay-md-ca', 'pay-md-bl', 'pay-md-ic', 'pay-md-moral'];
  var MD_TOP = 'pay-md-head pay-md-net pay-md-fee pay-md-fl pay-md-frame';
  var MD_ISS0 = hd('イシュアー · Tsubame Bank') + li(f('<b>インターチェンジ</b>を受け取る：{0}', yen(MD_ICY))) + li('ネットワークが定め、アクワイアラーが払う');
  var MD_ISS1 = hd('イシュアー · ¥200 の使い道') + li(f('Aoi へのポイント：{0}% = <b>{1}</b>', MD_PTS, yen(MD_PTSY))) +
    li('不正損失とカードの運営費') + li('Aoi が来月払うまでの与信');

  S.push({
    level: 'core', id: 'pay-mdr', title: 'インターチェンジと加盟店手数料', pillar: 'ビジネス', file: 'mdr.md',
    tag: '計算例：<b>¥10,000</b> のカード売上でショップは <b>3.25%</b> の MDR を払います。その 1 円 1 円がイシュアー、ネットワーク、アクワイアラーへ流れる先を追います。',
    code: MD.code,
    html:
      svg(wire(MD_ZW[0], 'M ' + (MD_X + MD_NW) + ' 98 L ' + MD_X + ' 150', { cls: 'dashed', marker: 'none' }) +
        wire(MD_ZW[1], 'M ' + (MD_X + MD_BW) + ' 98 L ' + (MD_X + MD_BW) + ' 150', { cls: 'dashed', marker: 'none' })) +
      I('pay-md-head', 40, 16, f('Hinoki Coffee のカード売上 1 件：<b>{0}</b>', yen(MD_SALE)), { w: 560, cls: 'pay-title hidden' }) +
      I('pay-md-full', MD_X, 60, f('Aoi は {0} を払う', yen(MD_SALE)), { w: MD_BW, h: 36, cls: 'pay-bar blue hidden' }) +
      I('pay-md-net', MD_X, 60, f('Hinoki Coffee が受け取るのは {0}', yen(MD_NET)), { w: MD_NW, h: 36, cls: 'pay-bar blue hidden' }) +
      I('pay-md-fee', MD_X + MD_NW, 60, '', { w: MD_FW, h: 36, cls: 'pay-bar red hidden' }) +
      I('pay-md-fl', 470, 18, f('MDR {0}% = <b>{1}</b>', MD_MDR, yen(MD_FEE)), { w: 290, cls: 'pay-read red hidden', style: 'text-align:right' }) +
      I('pay-md-frame', MD_X - 4, 148, '', { w: MD_BW + 8, h: 48, cls: 'pay-frame hidden' }) +
      I('pay-md-si', MD_X, 152, 'インターチェンジ', { w: MD_ZI, h: 40, cls: 'pay-bar blue hidden' }) +
      I('pay-md-sn', MD_X + MD_ZI, 152, '', { w: MD_ZN, h: 40, cls: 'pay-bar purple hidden' }) +
      I('pay-md-sa', MD_X + MD_ZI + MD_ZN, 152, 'アクワイアラー', { w: MD_ZA, h: 40, cls: 'pay-bar green hidden' }) +
      I('pay-md-li', MD_X + MD_ZI / 2 - 90, 200, f('{0}% · {1}', MD_IC.toFixed(2), yen(MD_ICY)), { w: 180, cls: 'pay-val hidden' }) +
      I('pay-md-ln', MD_X + MD_ZI + MD_ZN / 2 - 70, 200, f('{0}% · {1}', MD_SCH, yen(MD_SCHY)), { w: 140, cls: 'pay-val hidden' }) +
      I('pay-md-la', MD_X + MD_ZI + MD_ZN + MD_ZA / 2 - 80, 200, f('残り · {0}', yen(MD_ACQ)), { w: 160, cls: 'pay-val hidden' }) +
      I('pay-md-ci', 40, 234, MD_ISS0, { w: 230, cls: 'card blue pay-card hidden' }) +
      I('pay-md-cn', 285, 234, hd('カードネットワーク') + li(f('<b>スキームフィー</b>を受け取る：{0}', yen(MD_SCHY))) + li('売上ごとに両方の銀行に課金'), { w: 230, cls: 'card purple pay-card hidden' }) +
      I('pay-md-ca', 530, 234, hd('アクワイアラー / PSP') + li(f('<b>{0}</b> を受け取る', yen(MD_ACQ))) + li('端末、サポート、リスク、利益をまかなう'), { w: 230, cls: 'card green pay-card hidden' }) +
      I('pay-md-bl', 40, 234, hd('ブレンド型の料金') + li(f('すべてのカードに {0}% = <b>{1}</b>', MD_MDR, yen(MD_FEE))) + li('分かりやすいが、安いカードが高いカードを補う'),
        { w: 345, cls: 'card amber pay-card hidden' }) +
      I('pay-md-ic', 415, 234, hd('インターチェンジ++ · デビットカード') +
        li(f('{0}% + {1}% + 上乗せ {2}%', MD_DB[0], MD_DB[1], MD_DB[2]), 'pay-mono') +
        li(f('= {1} ではなく <b>{0}</b>', yen(MD_DBT), yen(MD_FEE))) + li('公正で透明だが、請求書は読みにくい'),
        { w: 345, cls: 'card green pay-card hidden' }) +
      moral('pay-md-moral', 396, 'ショップは MDR を払い、その大部分はインターチェンジ'),
    steps: [
      { line: MD.at('h1', 's'), say: f('Aoi は Hinoki Coffee で <b>{0}</b> をカードで払います。Aoi は全額を払いますが、ショップが全額を受け取るわけではありません。', yen(MD_SALE)), run: function (a) {
        paint(a, MD_ALL, 'pay-md-head pay-md-full'); wires(a, MD_ZW, '');
      }, wait: 3400 },
      { line: MD.at('h2', 'm1'), say: f('アクワイアラーはショップに<b>加盟店手数料率（MDR）</b>を課します。ここでは {0}% なので {1}。Hinoki Coffee が受け取るのは {2} です。', MD_MDR, yen(MD_FEE), yen(MD_NET)), run: function (a) {
        paint(a, MD_ALL, 'pay-md-head pay-md-net pay-md-fee pay-md-fl'); wires(a, MD_ZW, ''); a.flash('pay-md-fee');
      }, wait: 3800 },
      { line: MD.at('h3'), say: f('{0} は売上のほんの一部です。拡大すると、<b>3 つ</b>に分かれていて、ショップには合計しか見えません。', yen(MD_FEE)), run: function (a) {
        paint(a, MD_ALL, MD_TOP); wires(a, MD_ZW, MD_ZW.join(' '));
      }, wait: 3400 },
      { line: MD.at('i'), say: f('最大の部分は<b>インターチェンジ</b>で、{0}% = {1}。アクワイアラーがイシュアーに払います。料率はネットワークが決め、ショップは交渉できません。', MD_IC.toFixed(2), yen(MD_ICY)), run: function (a) {
        paint(a, MD_ALL, MD_TOP + ' pay-md-si pay-md-li pay-md-ci'); wires(a, MD_ZW, MD_ZW.join(' ')); a.text('pay-md-ci', MD_ISS0); a.flash('pay-md-si');
      }, wait: 4000 },
      { line: MD.at('n'), say: f('ネットワークは売上ごとに両方の銀行へ<b>スキームフィー</b>を課します。この売上では約 {0}。1 件では小さくても、何十億件となると大きな額です。', yen(MD_SCHY)), run: function (a) {
        paint(a, MD_ALL, MD_TOP + ' pay-md-si pay-md-li pay-md-ci pay-md-sn pay-md-ln pay-md-cn'); wires(a, MD_ZW, MD_ZW.join(' ')); a.text('pay-md-ci', MD_ISS0); a.flash('pay-md-sn');
      }, wait: 3800 },
      { line: MD.at('a'), say: f('アクワイアラー（またはその前の PSP）は残りの <b>{0}</b> を受け取ります。端末、サポート、ショップが倒産するリスク、そして利益をまかないます。', yen(MD_ACQ)), run: function (a) {
        paint(a, MD_ALL, MD_TOP + ' pay-md-si pay-md-li pay-md-ci pay-md-sn pay-md-ln pay-md-cn pay-md-sa pay-md-la pay-md-ca'); wires(a, MD_ZW, MD_ZW.join(' '));
        a.text('pay-md-ci', MD_ISS0); a.flash('pay-md-sa');
      }, wait: 3800 },
      { line: MD.at('u'), say: f('なぜイシュアーの取り分が最大なのでしょう？インターチェンジは<b>ポイント</b>（ここでは {0}）、不正損失、そして Aoi が来月払うまでの無利息の与信をまかないます。', yen(MD_PTSY)), run: function (a) {
        paint(a, MD_ALL, MD_TOP + ' pay-md-si pay-md-li pay-md-ci pay-md-sn pay-md-ln pay-md-cn pay-md-sa pay-md-la pay-md-ca'); wires(a, MD_ZW, MD_ZW.join(' '));
        a.set('pay-md-ci', MD_ISS1);
      }, wait: 4200 },
      { line: MD.at('h4', 'b', 'ic'), say: f('2 つの価格モデルです。<b>ブレンド型</b>：すべてのカードに {0}%。<b>インターチェンジ++</b>：実際のインターチェンジとスキームフィーに上乗せを加えるので、安いデビットカードなら {2} ではなく {1} です。', MD_MDR, yen(MD_DBT), yen(MD_FEE)), run: function (a) {
        paint(a, MD_ALL, MD_TOP + ' pay-md-si pay-md-li pay-md-sn pay-md-ln pay-md-sa pay-md-la pay-md-bl pay-md-ic'); wires(a, MD_ZW, MD_ZW.join(' '));
      }, wait: 4400 },
      { line: MD.at('h5', 't'), say: 'ショップに「なぜカード手数料がこんなに高いの？」と聞かれたら、答えはほぼ<b>インターチェンジ</b>です。アクワイアラーの取り分を交渉し、自社のカード構成に合う価格モデルを選びましょう。', run: function (a) {
        paint(a, MD_ALL, MD_TOP + ' pay-md-si pay-md-li pay-md-ci pay-md-sn pay-md-ln pay-md-cn pay-md-sa pay-md-la pay-md-ca pay-md-moral'); wires(a, MD_ZW, MD_ZW.join(' '));
        a.text('pay-md-ci', MD_ISS0);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Authorisation, clearing and settlement ======================= */
  var AC = notes('pay-auth-clear-settle', [
    ['h1', '# 1 回のカード決済の 3 段階'],
    ['s1', '1. オーソリ：メッセージ、数秒で'],
    ['s2', '2. 清算（クリアリング）：確定した売上を、バッチファイルで'],
    ['s3', '3. 決済（セトルメント）：お金が動く'],
    ['', ''],
    ['h2', '# Hotel Sora、Aoi のチェックイン'],
    ['a1', '- ¥30,000 をオーソリ：イシュアーが確保する'],
    ['a2', '- まだお金は動いていない'],
    ['a3', '- チェックアウト：¥28,000 を売上確定、¥2,000 を解放'],
    ['', ''],
    ['h3', '# その夜と翌日'],
    ['c1', '- 清算ファイル：アクワイアラー → ネットワーク → イシュアー'],
    ['c2', '- ネットワークが各銀行の支払額を差し引き計算する'],
    ['c3', '- イシュアーが ¥27,440 を払う（売上 − インターチェンジ）'],
    ['c4', '- ホテルは入金日に ¥27,090（売上 − MDR）を受け取る'],
    ['c5', '- Aoi は翌月イシュアーに払う'],
    ['', ''],
    ['h4', '# まとめ'],
    ['t', '承認は支払いではない：お金が動くのはセトルメント']
  ]);
  var AC_LIM = 200000, AC_AUTH = 30000, AC_FIN = 28000, AC_IC = 2.0, AC_MDR = 3.25;
  var AC_REL = AC_AUTH - AC_FIN;
  var AC_ICY = Math.round(AC_FIN * AC_IC / 100), AC_ISSPAY = AC_FIN - AC_ICY;
  var AC_FEE = Math.round(AC_FIN * AC_MDR / 100), AC_PAYOUT = AC_FIN - AC_FEE;
  if (AC_REL !== 2000 || AC_ICY !== 560 || AC_ISSPAY !== 27440 || AC_FEE !== 910 || AC_PAYOUT !== 27090) throw new Error('pay-auth-clear-settle: data drifted');
  var AC_H = ids('pay-ac-h', 3), AC_D = ids('pay-ac-d', 3);
  var AC_ALL = AC_H.concat(AC_D, ['pay-ac-cl', 'pay-ac-mo', 'pay-ac-moral']);
  var AC_HD = [['1 · オーソリ', '数秒 · メッセージ', 'blue'], ['2 · 清算', 'その夜 · バッチファイル', 'purple'], ['3 · 決済', '翌日 · 実際のお金', 'green']];
  var acLine = function (hold, used) {
    var avail = AC_LIM - hold - used, k = 346 / AC_LIM;
    return hd('Aoi の与信枠') +
      '<div class="pay-meter"><i class="pay-used" style="width:' + Math.round(used * k) + 'px"></i><i class="pay-hold" style="width:' + Math.round(hold * k) + 'px"></i></div>' +
      li(f('確保 <b>{0}</b> · 利用 <b>{1}</b> · 利用可能 <b>{2}</b>', yen(hold), yen(used), yen(avail)));
  };
  var acMoney = function (lines) { return hd('これまでに動いたお金') + lines.map(function (l) { return li(l); }).join(''); };
  var AC_D0 = [
    li('イシュアーに尋ねる：この金額にカードは使える？') + li('使えるなら、金額が<b>確保</b>される'),
    li(f('Hotel Sora が <b>{0}</b> のオーソリを依頼', yen(AC_AUTH))) + li('イシュアーがカード、限度額、不正スコアを確認') + li('承認 · コード 4F7Q2Z', 'pay-mono'),
    li(f('チェックアウト：{0} を<b>売上確定</b>', yen(AC_FIN))) + li(f('確保の残り {0} は解放される', yen(AC_REL)))
  ];
  var AC_D1 = [
    li('確定した売上の詳細を<b>バッチ</b>でイシュアーへ送る'),
    li('アクワイアラー → ネットワーク → イシュアー') + li(f('Hotel Sora · {0} · 4F7Q2Z', yen(AC_FIN)), 'pay-mono') + li('イシュアーが Aoi の明細に計上する'),
    li('アクワイアラー → ネットワーク → イシュアー') + li(f('Hotel Sora · {0} · 4F7Q2Z', yen(AC_FIN)), 'pay-mono') + li(f('差し引き：イシュアーの支払額 <b>{0}</b>', yen(AC_ISSPAY)))
  ];
  var AC_D2 = [
    li('銀行間でお金を動かし、それからショップへ'),
    li(f('イシュアー → アクワイアラー：<b>{0}</b>', yen(AC_ISSPAY))) + li(f('アクワイアラー → ホテル：入金日に <b>{0}</b>', yen(AC_PAYOUT))),
    li(f('イシュアー → アクワイアラー：<b>{0}</b>', yen(AC_ISSPAY))) + li(f('アクワイアラー → ホテル：入金日に <b>{0}</b>', yen(AC_PAYOUT))) + li('Aoi → イシュアー：翌月の請求')
  ];
  var acPaint = function (a, d, hot, cl, money, extra) {
    paint(a, AC_ALL, AC_H.join(' ') + ' ' + AC_D.join(' ') + ' pay-ac-cl pay-ac-mo' + (extra ? ' ' + extra : ''));
    a.text('pay-ac-d0', AC_D0[d[0]]); a.text('pay-ac-d1', AC_D1[d[1]]); a.text('pay-ac-d2', AC_D2[d[2]]);
    mark(a, AC_H, hot === null ? [] : [AC_H[hot]], 'pay-on');
    AC_D.forEach(function (id, k) { if (hot === null || k === hot) a.rm(id, 'pay-dim'); else a.add(id, 'pay-dim'); });
    a.text('pay-ac-cl', acLine(cl[0], cl[1]));
    a.text('pay-ac-mo', acMoney(money));
  };
  var AC_M0 = ['まだなし：<b>¥0</b>'];

  S.push({
    level: 'core', id: 'pay-auth-clear-settle', title: 'オーソリ、清算、決済', pillar: 'プロセス', file: 'auth-clear-settle.md',
    tag: '承認は<b>約束</b>にすぎません。1 回のホテル滞在を<b>オーソリ</b>、<b>清算</b>、<b>決済</b>の順に追い、お金が本当に動くのはいつかを見ます。',
    code: AC.code,
    html:
      AC_HD.map(function (h, k) { return I(AC_H[k], 20 + k * 260, 14, box(h[0], h[1]), { w: 240, h: 56, cls: 'pay-box ' + h[2] + ' hidden' }); }).join('') +
      AC_D.map(function (id, k) { return I(id, 20 + k * 260, 80, '', { w: 240, h: 192, cls: 'card ' + AC_HD[k][2] + ' pay-card hidden' }); }).join('') +
      I('pay-ac-cl', 20, 286, '', { w: 370, cls: 'card amber pay-card hidden' }) +
      I('pay-ac-mo', 410, 286, '', { w: 370, cls: 'card green pay-card hidden' }) +
      moral('pay-ac-moral', 400, '承認は支払いではない：お金が動くのはセトルメント'),
    steps: [
      { line: AC.at('h1', 's1', 's2', 's3'), say: 'すべてのカード決済には<b>3 つの段階</b>があります。オーソリで尋ね、清算で最終金額を確定し、決済でお金を動かします。', run: function (a) {
        acPaint(a, [0, 0, 0], null, [0, 0], AC_M0);
      }, wait: 3800 },
      { line: AC.at('h2', 'a1'), say: f('Aoi が Hotel Sora にチェックインします。ホテルは <b>{0} をオーソリ</b>します。イシュアーはカード、限度額、不正スコアを確認して承認し、その金額を<b>確保</b>します。', yen(AC_AUTH)), run: function (a) {
        acPaint(a, [1, 0, 0], 0, [AC_AUTH, 0], AC_M0); a.flash('pay-ac-d0');
      }, wait: 4200 },
      { line: AC.at('a2'), say: 'お金の欄を見てください：<b>何も動いていません</b>。Aoi の利用可能枠は減りましたが、ホテルが持っているのは約束だけです。使われない確保は数日で消えます。', run: function (a) {
        acPaint(a, [1, 0, 0], 0, [AC_AUTH, 0], AC_M0); a.flash('pay-ac-mo');
      }, wait: 4200 },
      { line: AC.at('a3'), say: f('チェックアウト時の請求は {0}。ホテルは {0} を<b>売上確定</b>し、確保の残り {1} は解放されます。', yen(AC_FIN), yen(AC_REL)), run: function (a) {
        acPaint(a, [2, 0, 0], 0, [0, AC_FIN], AC_M0); a.flash('pay-ac-cl');
      }, wait: 3800 },
      { line: AC.at('h3', 'c1'), say: 'その夜、アクワイアラーはその日の確定売上を<b>清算ファイル</b>で送ります。ネットワークは各レコードをイシュアーへ振り分け、イシュアーは Aoi の明細に計上します。', run: function (a) {
        acPaint(a, [2, 1, 0], 1, [0, AC_FIN], AC_M0); a.flash('pay-ac-d1');
      }, wait: 4200 },
      { line: AC.at('c2', 'c3'), say: f('ネットワークは何百万ものレコードを合計し、銀行ごとに 1 つの<b>差引額</b>を計算します。この売上でイシュアーが払うのは {0}：売上からインターチェンジ {1} を引いた額です。', yen(AC_ISSPAY), yen(AC_ICY)), run: function (a) {
        acPaint(a, [2, 2, 0], 1, [0, AC_FIN], AC_M0);
      }, wait: 4400 },
      { line: AC.at('c4'), say: f('<b>決済</b>：イシュアーはネットワークの決済銀行を通じて {0} を払います。契約上の入金日に、アクワイアラーはホテルへ売上から MDR を引いた {1} を払います。', yen(AC_ISSPAY), yen(AC_PAYOUT)), run: function (a) {
        acPaint(a, [2, 2, 1], 2, [0, AC_FIN], [f('イシュアー → アクワイアラー：<b>{0}</b>', yen(AC_ISSPAY)), f('アクワイアラー → Hotel Sora：<b>{0}</b>', yen(AC_PAYOUT))]);
        a.flash('pay-ac-d2');
      }, wait: 4400 },
      { line: AC.at('c5'), say: '最後に、Aoi は明細の支払日、多くは翌月にイシュアーへ払います。それまでは<b>イシュアー</b>がお金を貸している状態で、これがインターチェンジがある理由の 1 つです。', run: function (a) {
        acPaint(a, [2, 2, 2], 2, [0, AC_FIN], [f('イシュアー → アクワイアラー：<b>{0}</b>', yen(AC_ISSPAY)), f('アクワイアラー → Hotel Sora：<b>{0}</b>', yen(AC_PAYOUT)), f('Aoi → イシュアー：翌月に <b>{0}</b>', yen(AC_FIN))]);
      }, wait: 4000 },
      { line: AC.at('h4', 't'), say: '承認は約束、清算で金額が確定し、お金を動かすのは<b>決済</b>だけです。返金、異議、照合はどれも、今どの段階にいるかを知ることが前提です。', run: function (a) {
        acPaint(a, [2, 2, 2], null, [0, AC_FIN], [f('イシュアー → アクワイアラー：<b>{0}</b>', yen(AC_ISSPAY)), f('アクワイアラー → Hotel Sora：<b>{0}</b>', yen(AC_PAYOUT)), f('Aoi → イシュアー：翌月に <b>{0}</b>', yen(AC_FIN))], 'pay-ac-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pay-four-party': {
      facts: [
        ['カード会員', 'カードを持ち、それで支払う人'],
        ['イシュアー', 'カードを発行し、決済を承認し、カード会員に請求する銀行やカード会社'],
        ['アクワイアラー', '加盟店と契約し、そのカード売上を受け付けて支払う銀行や会社'],
        ['カードネットワーク（国際ブランド）', 'ルールを決め、アクワイアラーとイシュアーの間でメッセージを中継し、清算と決済を行う。例：Visa、Mastercard、JCB'],
        ['PSP', '決済代行会社：ショップに決済画面や端末、1 本の契約、アクワイアラーへの接続を提供する'],
        ['ペイメントファシリテーター', '自社のアクワイアラー契約の下で多数の小さなショップと契約する PSP。各ショップはすぐに始められる'],
        ['3 者型モデル', '1 社が自らカードを発行し、加盟店とも契約する。例：American Express']
      ],
      pitfalls: [
        'ネットワークがお金を貸していると考える。4 者型では、与信を提供し信用リスクを負うのはイシュアー。',
        'イシュアーとアクワイアラーを混同する：イシュアーはカード会員側、アクワイアラーはショップ側。',
        'PSP をアクワイアラーだと思い込む。免許を持つアクワイアラーの PSP もあるが、多くは接続するだけ。'
      ],
      uses: [
        '決済パートナーを選ぶ：契約上のアクワイアラーは誰か、どのネットワークに対応しているかを聞く。',
        'ショップに承認拒否を説明する：決めたのはイシュアーで、PSP や端末ではない。',
        '手数料を整理する：図の各当事者が加盟店手数料の一部を受け取る。'
      ],
      interview: [
        { q: 'カード決済を承認するかどうかは誰が決めますか？', a: 'イシュアーです。口座と信用リスクを持っているからです。PSP、アクワイアラー、ネットワークも独自のルールで決済を止められますが、承認するのはイシュアーです。' },
        { q: '4 者型と 3 者型のカードスキームの違いは？', a: '4 者型では、別々の銀行がカード発行と加盟店契約を行い、ネットワークがつなぎます。3 者型では 1 社が両方を行うので、両側の価格を自分で決められます。' }
      ]
    },
    'pay-mdr': {
      facts: [
        ['MDR', '加盟店手数料率：アクワイアラーがカード売上ごとにショップへ課す割合'],
        ['インターチェンジ', '売上ごとにアクワイアラーがイシュアーへ払う手数料。料率はカードの種類、地域、チャネル別にネットワークが定める'],
        ['スキームフィー', 'システム利用の対価としてネットワークがイシュアーとアクワイアラーに課す手数料'],
        ['アクワイアラーの取り分', 'MDR からインターチェンジとスキームフィーを引いた残り'],
        ['ブレンド型の料金', 'すべてのカードに 1 つの料率。シンプルだが、各カードの実際のコストが見えない'],
        ['インターチェンジ++（IC++）', 'インターチェンジとスキームフィーを実費のまま通し、アクワイアラーの上乗せを加える方式'],
        ['例の料率', 'このレッスンの料率は例であり、どのネットワークの実際の料率表でもない']
      ],
      pitfalls: [
        '手数料全体を PSP のせいにする：MDR の大部分は通常インターチェンジで、PSP が決めるものではない。',
        '表面の料率だけで比べる：1 件ごとの固定手数料、月額費用、チャージバック手数料で総額は変わる。',
        '特典の多いプレミアムカードは、通常のデビットカードよりインターチェンジが高いことが多いのを忘れる。'
      ],
      uses: [
        '決済契約の交渉：安いデビットカードが多いなら IC++ を求める。',
        '少額決済の価格設定：少額では 1 件ごとの固定手数料の方が料率より高くつくことがある。',
        'カード構成が変わると手数料の行がなぜ動くのかを経理に説明する。'
      ],
      interview: [
        { q: 'MDR 3.25%、インターチェンジ 2% の ¥10,000 の売上で、スキームフィー前にアクワイアラー側に残るのは？', a: 'MDR ¥325 からインターチェンジ ¥200 を引いて ¥125。スキームフィー ¥15 を引くと ¥110。' },
        { q: '加盟店がインターチェンジ++ を好むのはなぜですか？', a: '各カードの実際のコストがそのまま反映されるので、デビットのような低コストのカードは安くなり、アクワイアラーの上乗せが見えて交渉もできるからです。' }
      ]
    },
    'pay-auth-clear-settle': {
      facts: [
        ['オーソリ', 'イシュアーへのリアルタイムの依頼。承認されると金額がカードに確保される'],
        ['確保（ホールド）', 'カード会員の限度額から取り置かれる金額。売上確定されなければ期限切れになる'],
        ['売上確定（キャプチャー）', '請求する最終金額を加盟店が確定すること。発送時やチェックアウト時が多い'],
        ['清算（クリアリング）', '確定した売上レコードを、ネットワーク経由でアクワイアラーとイシュアーの間でやり取りすること。通常はバッチで行う'],
        ['決済（セトルメント）', 'イシュアー、ネットワークの決済銀行、アクワイアラーの間で実際に資金が動くこと'],
        ['入金（ペイアウト）', 'アクワイアラーや PSP が契約上の日付に、手数料を引いて加盟店に支払うこと'],
        ['取消（リバーサル）', '売上確定前にオーソリを取り消し、確保をすぐに解放すること']
      ],
      pitfalls: [
        '「承認」が出たらすぐ発送し、売上確定をしない：確保が期限切れになり、ショップには一切支払われない。',
        'オーソリより多い額を売上確定する：多くのカードでは許容幅が小さいか、まったくない。',
        '確保を取り消しただけなのに「返金しました」と客に伝える：客の明細の見え方は違う。'
      ],
      uses: [
        'ホテル、レンタカー、ガソリン：見込み額をオーソリし、最終金額を売上確定する。',
        'EC：決済時にオーソリし、発送時に売上確定する。',
        '経理：資金繰りの予測は承認時刻ではなく入金日から立てる。'
      ],
      interview: [
        { q: 'オーソリと決済の違いは？', a: 'オーソリは、資金があるというイシュアーのリアルタイムの約束で、確保を伴います。決済は、清算で最終金額が確定した後に銀行間でお金が動くことです。' },
        { q: 'イシュアーとアクワイアラーはなぜ差引額で決済するのですか？', a: '何百万件もの売上を銀行ごと・サイクルごとに 1 つの金額へまとめれば、1 件ずつ払うよりも送金回数も必要な資金もずっと少なくて済むからです。' }
      ]
    }
  });
})();
