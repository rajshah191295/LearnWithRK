/* E-commerce track: Advanced lessons (level 'adv'): the rules a checkout must follow (payments security,
 * strong authentication, consumer and privacy rules), fraud scores and chargebacks as a cost trade-off, and
 * recommendations and other AI use cases measured with an A/B test.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note line by a fixed key
 * (notes() rows are [key, text]), so the Japanese copy stays aligned.
 * Every step paints its full end state, so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Every class and id starts with ecm3- (CSS: advanced.css).
 * People, companies and figures are fictional examples. Rules are described as of 2025, in outline only:
 * general education, not legal advice. */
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
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral ecm3-moral hidden' }); };

  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('ecommerce adv ' + name + ': note key not found: ' + arguments[k]);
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
  var first = function (arr, n) { return arr.slice(0, n).join(' '); };

  var S = [];

  /* ======================= 1. Rules: payments, consumers and data ======================= */
  var RS = notes('ecom-rules-security', [
    ['h1', '# 1つのチェックアウトを支えるルール（2025年時点）'],
    ['', ''],
    ['p', '価格：支払総額を表示（日本：税込表示）'],
    ['c', 'カード情報：PCI DSS（国際ブランドのセキュリティ基準）'],
    ['s', '強力な認証：EU PSD2のSCA、日本はEMV 3-Dセキュア'],
    ['d', '個人情報：GDPR（EU）、個人情報保護法（日本）：目的、同意'],
    ['r', '事業者情報と返品条件をサイトに表示'],
    ['f', '「注文を確定」の前の最終確認画面（日本、2022年）'],
    ['', ''],
    ['h2', '# チームでの扱い方'],
    ['t1', '- ホスティングフィールドでカード情報を自社サーバーに通さない'],
    ['t2', '- 公開前に法務がチェックアウトを確認'],
    ['t3', '- ルールは変わる：毎年見直す'],
    ['', ''],
    ['h3', '# まとめ'],
    ['t', 'コンプライアンスは後付けせず、チェックアウトの設計に組み込む']
  ]);
  var RS_NET = 7500, RS_TAX = 10, RS_TOT = RS_NET * (100 + RS_TAX) / 100, RS_RET_DAYS = 8;
  if (RS_TOT !== 8250) throw new Error('ecom-rules-security: data drifted');
  /* checkout parts: [label, tone] */
  var RS_M = [
    ['合計 <b>' + yen(RS_TOT) + '</b>（税込）', 'blue'],
    ['カード番号 🔒 ホスティングフィールド', 'green'],
    ['銀行の確認：3-Dセキュア', 'green'],
    ['☐ お得な情報を受け取る（オプトイン）', 'purple'],
    ['事業者情報 · 返品条件', 'amber'],
    ['最終確認 → <b>注文を確定</b>', 'red']
  ];
  /* rule panels: [title, lines] */
  var RS_R = [
    ['支払総額を表示する', ['手数料や送料も含め、お客様が実際に払う金額を最終ステップより前に示します。',
      '日本：消費者向けの価格は消費税込みで表示する必要があります（2021年4月から）：' + yen(RS_NET) + ' + ' + RS_TAX + '% = ' + yen(RS_TOT) + '。']],
    ['PCI DSS · カード情報', ['カード情報を保存・処理・送信するすべての事業者向けに、国際ブランドが定めたセキュリティ基準です。',
      'PSPのホスティングフィールドや決済ページを使えばカード情報は自社サーバーを通らず、適用される要件がずっと少なくなります。']],
    ['強力な顧客認証', ['EU（PSD2）：ほとんどのオンラインカード決済で、知識・所持・生体のうち2つが必要です。',
      '日本：ECショップは2025年3月末までにEMV 3-Dセキュアの導入が求められました。']],
    ['個人情報と同意', ['GDPR（EU）と個人情報保護法（日本）：利用目的を示し、必要なものだけを持ち、守り、漏えいは報告します。',
      'マーケティングには明確なオプトインが必要です。最初からチェックが入ったボックスは不可です。']],
    ['事業者情報と返品', ['販売者（名前、住所、連絡先）と返品条件を表示します。',
      '日本：通信販売にクーリング・オフはありませんが、返品条件（返品特約）を表示していない場合、購入者は商品を受け取ってから ' + RS_RET_DAYS + ' 日以内なら、送料を自己負担して返品できます。']],
    ['最終確認画面', ['日本（2022年の特定商取引法改正）：最後の画面で、商品、価格、支払い、引き渡し時期、解約・キャンセル条件をはっきり示す必要があります。',
      'お客様をだまして定期購入させてはいけません。']]
  ];
  var RS_N = RS_M.length;
  if (RS_R.length !== RS_N) throw new Error('ecom-rules-security: panels');
  var RS_MY = function (k) { return 76 + k * 46; };
  var RS_P = ids('ecm3-rs-m', RS_N), RS_PN = ids('ecm3-rs-p', RS_N), RS_W = ids('ecm3-rs-w', RS_N), RS_C = ids('ecm3-rs-c', RS_N);
  var RS_ALL = RS_P.concat(RS_PN, RS_C, ['ecm3-rs-frame', 'ecm3-rs-yr', 'ecm3-rs-moral']);
  var RS_CHK = ['価格', 'PCI DSS', '3-D Secure', '同意', '返品', '最終確認'];
  /* step k (0..5): highlight part k, show its rule panel and wire, and the checklist so far */
  var rsStep = function (a, k, extra) {
    var on = 'ecm3-rs-frame ' + RS_P.join(' ') + (k >= 0 ? ' ' + RS_PN[k] : '') + ' ' + first(RS_C, k + 1) + (extra ? ' ' + extra : '');
    paint(a, RS_ALL, on);
    wires(a, RS_W, k >= 0 ? RS_W[k] : '');
    mark(a, RS_P, k >= 0 && k < RS_N ? [RS_P[k]] : [], 'ecm3-hot');
  };

  S.push({
    level: 'adv', id: 'ecom-rules-security', title: 'ルール：決済・消費者・データ', pillar: '規制', file: 'checkout-rules.md',
    tag: 'チェックアウト画面を上から順に見て、各部分の裏にあるルールを知ります：<b>価格表示</b>、<b>PCI DSS</b>、<b>3-Dセキュア</b>、<b>同意</b>、<b>返品</b>、<b>最終確認</b>。',
    code: RS.code,
    html:
      svg(RS_M.map(function (m, k) { return wire(RS_W[k], 'M 312 ' + (RS_MY(k) + 19) + ' L 398 150', {}); }).join('')) +
      I('ecm3-rs-frame', 20, 26, hd('チェックアウト · Sorano Home'), { w: 300, h: 340, cls: 'card gray ecm3-frame hidden' }) +
      RS_M.map(function (m, k) { return I(RS_P[k], 34, RS_MY(k), m[0], { w: 272, h: 38, cls: 'ecm3-part ' + m[1] + ' hidden' }); }).join('') +
      RS_R.map(function (r, k) {
        return I(RS_PN[k], 400, 26, hd(r[0]) + r[1].map(function (l) { return '<p>' + l + '</p>'; }).join(''), { w: 380, cls: 'card ' + RS_M[k][1] + ' ecm3-rule hidden' });
      }).join('') +
      RS_CHK.map(function (c, k) {
        return I(RS_C[k], 400 + (k % 3) * 128, 286 + Math.floor(k / 3) * 38, '✓ ' + c, { w: 120, cls: 'ecm3-chk green hidden' });
      }).join('') +
      I('ecm3-rs-yr', 20, 374, '2025年時点 · ルールは国ごとに違い、変わります：法務に確認を', { w: 300, cls: 'ecm3-note hidden' }) +
      moral('ecm3-rs-moral', 396, 'コンプライアンスは後付けせず、チェックアウトの設計に組み込む'),
    steps: [
      { line: RS.at('h1'), say: 'チェックアウト画面は単純に見えますが、ほぼすべての部分が<b>ルール</b>で形づくられています。上から順に見ていきましょう。', run: function (a) {
        rsStep(a, -1); a.flash('ecm3-rs-frame');
      }, wait: 3400 },
      { line: RS.at('p'), say: '<b>価格</b>：お客様が支払う総額を表示します。日本では消費者向けの価格は消費税込みでなければなりません：' + yen(RS_NET) + ' → 税込 ' + yen(RS_TOT) + '。', run: function (a) {
        rsStep(a, 0);
      }, wait: 4000 },
      { line: RS.at('c', 't1'), say: '<b>PCI DSS</b>はカード情報を守る基準です。PSPのホスティングフィールドを使えばカード番号は自社サーバーを通らず、適用される要件がずっと少なくなります。', run: function (a) {
        rsStep(a, 1);
      }, wait: 4000 },
      { line: RS.at('s'), say: '<b>強力な顧客認証</b>：カード会員本人かを銀行が確認します。EUはPSD2で義務づけ、日本は2025年3月末までにEMV 3-Dセキュアの導入を求めました。', run: function (a) {
        rsStep(a, 2);
      }, wait: 4200 },
      { line: RS.at('d'), say: '<b>個人情報</b>：EUのGDPR、日本の個人情報保護法。必要なものだけを集め、理由を示し、お知らせを送る前に本当の<b>オプトイン</b>をもらいます。', run: function (a) {
        rsStep(a, 3);
      }, wait: 4000 },
      { line: RS.at('r'), say: '<b>販売者</b>と<b>返品条件</b>を表示します。日本の通信販売にクーリング・オフはありませんが、条件の表示がなければ購入者は受け取りから ' + RS_RET_DAYS + ' 日以内なら返品できます。', run: function (a) {
        rsStep(a, 4);
      }, wait: 4400 },
      { line: RS.at('f'), say: '日本の2022年のルールでは、わかりやすい<b>最終確認画面</b>が求められます。商品、価格、支払い、引き渡し、キャンセル条件を示し、隠れた定期購入はなしです。', run: function (a) {
        rsStep(a, 5);
      }, wait: 4200 },
      { line: RS.at('h2', 't2', 't3'), say: 'チームはこれらを<b>要件</b>として扱います。公開前に法務がチェックアウトを確認し、ルールが変わるので毎年リストを見直します。', run: function (a) {
        rsStep(a, 5, 'ecm3-rs-yr'); mark(a, RS_P, [], 'ecm3-hot'); wires(a, RS_W, '');
      }, wait: 4000 },
      { line: RS.at('h3', 't'), say: '設計に組み込んだコンプライアンスは安く済みます。公開後に足すと、作り直し、罰金、決済停止につながります。', run: function (a) {
        rsStep(a, 5, 'ecm3-rs-yr ecm3-rs-moral'); mark(a, RS_P, [], 'ecm3-hot'); wires(a, RS_W, '');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Fraud, risk scores and chargebacks ======================= */
  var FD = notes('ecom-fraud', [
    ['h1', '# 1件の注文の不正シグナル'],
    ['g1', '- 新しいアカウント、請求先 ≠ 配送先'],
    ['g2', '- 10分間に3枚のカードを試行'],
    ['g3', '- 転売しやすい商品（ゲーム機）'],
    ['', ''],
    ['h2', '# 月10,000件の注文を0〜100でスコア化'],
    ['b1', '不正：50件 · チャージバック1件 ¥9,500'],
    ['b2', '正常な注文を断ると粗利 ¥2,400 を失う'],
    ['b3', '目視審査は1件 ¥300'],
    ['', ''],
    ['h3', '# 対応方針を比べる'],
    ['p1', 'すべて許可：¥475,000'],
    ['p2', '60以上を拒否：¥695,000（正常な注文を失いすぎ）'],
    ['p3', '80以上を拒否：¥357,500'],
    ['p4', '60〜79は審査、80以上は拒否：¥279,500'],
    ['', ''],
    ['h4', '# チャージバック'],
    ['c1', 'カード会員が異議 → イシュア → PSP → ショップ'],
    ['c2', '3-Dセキュア後は、不正の責任がふつうイシュアに移る'],
    ['', ''],
    ['h5', '# まとめ'],
    ['t', '不正だけでなく、断った正常な注文も数える']
  ]);
  /* score bands: [label, good orders, fraud orders] */
  var FD_B = [['0–19', 7000, 2], ['20–39', 2000, 3], ['40–59', 700, 5], ['60–79', 200, 15], ['80–100', 50, 25]];
  var FD_CB = 9500, FD_LOST = 2400, FD_REV = 300;
  var FD_GOOD = sum(FD_B.map(function (b) { return b[1]; })), FD_FRAUD = sum(FD_B.map(function (b) { return b[2]; }));
  /* action per band: 0 allow, 1 review, 2 decline (a review catches the fraud and passes the good orders) */
  var FD_POL = [
    ['すべて許可', [0, 0, 0, 0, 0]],
    ['60以上を拒否', [0, 0, 0, 2, 2]],
    ['80以上を拒否', [0, 0, 0, 0, 2]],
    ['60〜79は審査 · 80以上は拒否', [0, 0, 0, 1, 2]]
  ];
  var fdCost = function (acts) {
    var c = 0;
    FD_B.forEach(function (b, k) {
      if (acts[k] === 0) c += b[2] * FD_CB;
      else if (acts[k] === 2) c += b[1] * FD_LOST;
      else c += (b[1] + b[2]) * FD_REV;
    });
    return c;
  };
  var FD_C = FD_POL.map(function (p) { return fdCost(p[1]); });
  if (FD_GOOD + FD_FRAUD !== 10000 || FD_FRAUD !== 50 || FD_C.join() !== '475000,695000,357500,279500') throw new Error('ecom-fraud: data drifted');
  var FD_MAXC = Math.max.apply(null, FD_C), FD_BEST = FD_C.indexOf(Math.min.apply(null, FD_C));
  var FD_ACT = [['許可', 'green'], ['審査', 'amber'], ['拒否', 'red']];
  var FD_R = ids('ecm3-fd-r', 5), FD_A = ids('ecm3-fd-a', 5), FD_P = ids('ecm3-fd-p', 4), FD_CF = ids('ecm3-fd-cf', 4), FD_CW = ids('ecm3-fd-cw', 3);
  var FD_ALL = ['ecm3-fd-sig', 'ecm3-fd-th', 'ecm3-fd-l3', 'ecm3-fd-moral'].concat(FD_R, FD_A, FD_P, FD_CF);
  var FD_TABLE = 'ecm3-fd-sig ecm3-fd-th ' + FD_R.join(' ');
  var fdPol = function (a, p) { /* show policy p's actions in the table; p < 0 hides them */
    FD_B.forEach(function (b, k) {
      if (p < 0) return;
      var act = FD_ACT[FD_POL[p][1][k]];
      a.text(FD_A[k], act[0]); tone(a, FD_A[k], act[1]);
    });
  };
  var fdShow = function (a, n, extra, hot) { /* table + first n policy bars */
    paint(a, FD_ALL, FD_TABLE + (n ? ' ' + first(FD_A, 5) + ' ' + first(FD_P, n) : '') + (extra ? ' ' + extra : ''));
    fdPol(a, n - 1);
    mark(a, FD_P, hot === undefined ? (n ? [FD_P[n - 1]] : []) : hot, 'ecm3-hot');
  };

  S.push({
    level: 'adv', id: 'ecom-fraud', title: '不正・リスクスコア・チャージバック', pillar: 'リスク', file: 'fraud.md',
    tag: 'すべての注文をスコア化し、<b>許可・審査・拒否</b>を選びます。最も安い方針は、不正と<b>失う正常な注文</b>の両方を数えます。',
    code: FD.code,
    html:
      svg(['M 475 336 L 485 336', 'M 575 336 L 585 336', 'M 665 336 L 675 336'].map(function (d, k) { return wire(FD_CW[k], d, {}); }).join('')) +
      I('ecm3-fd-sig', 20, 20, hd('注文 #5531 · リスクスコア 86') +
        '<div class="ecm3-sg">新規アカウント · 請求先 ≠ 配送先</div><div class="ecm3-sg">10分間に3枚のカードを試行</div><div class="ecm3-sg">ゲーム機：転売しやすい</div>',
        { w: 310, cls: 'card red ecm3-card hidden' }) +
      I('ecm3-fd-th', 20, 176, '<span>スコア</span><span>正常</span><span>不正</span><span>対応</span>', { w: 310, cls: 'ecm3-row ecm3-head hidden' }) +
      FD_B.map(function (b, k) {
        return I(FD_R[k], 20, 204 + k * 34, '<span>' + b[0] + '</span><span>' + num(b[1]) + '</span><span class="ecm3-fr">' + b[2] + '</span><span></span>', { w: 310, cls: 'ecm3-row hidden' }) +
          I(FD_A[k], 250, 208 + k * 34, '', { w: 76, cls: 'ecm3-act gray hidden' });
      }).join('') +
      I('ecm3-fd-l3', 350, 20, hd('方針ごとの月間コスト'), { w: 430, cls: 'ecm3-title hidden' }) +
      FD_POL.map(function (p, k) {
        var w = Math.round(250 * FD_C[k] / FD_MAXC);
        return I(FD_P[k], 350, 52 + k * 56, '<div class="ecm3-pn">' + p[0] + '</div><div class="ecm3-pb"><i style="width:' + w + 'px"></i><b>' + yen(FD_C[k]) + '</b></div>',
          { w: 430, cls: 'ecm3-pol ' + (k === FD_BEST ? 'green' : k === 1 ? 'red' : 'blue') + ' hidden' });
      }).join('') +
      ['カード会員が異議', 'イシュア', 'PSP', 'ショップ：証拠'].map(function (t, k) {
        return I(FD_CF[k], [350, 486, 586, 676][k], 316, t, { w: [124, 88, 78, 104][k], cls: 'ecm3-cf amber hidden' });
      }).join('') +
      moral('ecm3-fd-moral', 400, '不正だけでなく、断った正常な注文も数える'),
    steps: [
      { line: FD.at('h1', 'g1', 'g2', 'g3'), say: '不正チェックは<b>シグナル</b>を読みます。新しいアカウント、一致しない住所、短時間に試された複数のカード、転売しやすい商品。合わせて<b>リスクスコア</b>になります。', run: function (a) {
        paint(a, FD_ALL, 'ecm3-fd-sig'); wires(a, FD_CW, ''); a.flash('ecm3-fd-sig');
      }, wait: 4000 },
      { line: FD.at('h2', 'b1'), say: '1か月の注文 ' + num(FD_GOOD + FD_FRAUD) + ' 件をすべてスコア化します。不正はわずか ' + FD_FRAUD + ' 件で、その多くは<b>高スコア</b>ですが、高スコアの正常な注文もあります。', run: function (a) {
        fdShow(a, 0); wires(a, FD_CW, '');
      }, wait: 4000 },
      { line: FD.at('h3', 'p1'), say: '<b>すべて許可</b>：不正注文はすべてチャージバックになり、1件 ' + yen(FD_CB) + '（商品、手数料、作業）かかります。合計 ' + yen(FD_C[0]) + '（月間）。', run: function (a) {
        fdShow(a, 1, 'ecm3-fd-l3'); wires(a, FD_CW, '');
      }, wait: 4000 },
      { line: FD.at('b2', 'p2'), say: '<b>60以上を拒否</b>すると不正の大半は止まりますが、' + (FD_B[3][1] + FD_B[4][1]) + ' 件の正常な注文を断ってしまいます（1件 ' + yen(FD_LOST) + '）。合計 ' + yen(FD_C[1]) + '：何もしないより悪い結果です。', run: function (a) {
        fdShow(a, 2, 'ecm3-fd-l3'); wires(a, FD_CW, '');
      }, wait: 4400 },
      { line: FD.at('p3'), say: '<b>80以上を拒否</b>は最もリスクの高い帯だけを止めます：' + yen(FD_C[2]) + '。改善しましたが、60〜79の帯の不正注文 ' + FD_B[3][2] + ' 件は通ってしまいます。', run: function (a) {
        fdShow(a, 3, 'ecm3-fd-l3'); wires(a, FD_CW, '');
      }, wait: 4000 },
      { line: FD.at('b3', 'p4'), say: '60〜79の帯は<b>目視審査</b>に回し（1件 ' + yen(FD_REV) + '）、80以上は拒否します。コストは <b>' + yen(FD_C[3]) + '</b> まで下がり、4つの中で最も安くなります。', run: function (a) {
        fdShow(a, 4, 'ecm3-fd-l3'); wires(a, FD_CW, '');
      }, wait: 4400 },
      { line: FD.at('h4', 'c1'), say: '<b>チャージバック</b>は、カード会員が自分の銀行に支払いへの異議を申し立てることで始まります。イシュアはPSPを通じてお金を取り戻し、ショップは<b>証拠</b>を出せます。', run: function (a) {
        fdShow(a, 4, 'ecm3-fd-l3 ' + FD_CF.join(' '), []); wires(a, FD_CW, FD_CW.join(' '));
      }, wait: 4200 },
      { line: FD.at('c2'), say: '<b>3-Dセキュア</b>で認証された決済では、不正の責任はふつう<b>イシュアに移ります</b>。リスクの高い注文で使う理由がもう1つ増えます。', run: function (a) {
        fdShow(a, 4, 'ecm3-fd-l3 ' + FD_CF.join(' '), []); wires(a, FD_CW, FD_CW.join(' ')); mark(a, FD_CF, [FD_CF[1]], 'ecm3-hot');
      }, wait: 4000 },
      { line: FD.at('h5', 't'), say: '不正対策は<b>トレードオフ</b>です。止めた不正と断った正常なお客様の両方を数え、しきい値を毎月調整しましょう。', run: function (a) {
        fdShow(a, 4, 'ecm3-fd-l3 ecm3-fd-moral', [FD_P[FD_BEST]]); wires(a, FD_CW, ''); mark(a, FD_CF, [], 'ecm3-hot');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Recommendations and AI use cases ======================= */
  var RA = notes('ecom-recs-ai', [
    ['h1', '# リネン掛け布団カバーの「よく一緒に購入」'],
    ['r1', '掛け布団カバーを含む注文 1,000件：ほかに何が入っていた？'],
    ['r2', 'その注文の中での割合 = 信頼度'],
    ['r3', 'リフト値 = 信頼度 ÷ その商品がもともと買われる割合'],
    ['r4', 'リフト値が1を大きく超える商品をおすすめ'],
    ['r5', '新商品で履歴なし？ 属性を使う（コールドスタート）'],
    ['', ''],
    ['h2', '# A/Bテストで証明する'],
    ['a1', '半分のお客様はウィジェットあり、半分はなし'],
    ['a2', 'セッションあたり売上：¥180 → ¥202.5（+12.5%）'],
    ['', ''],
    ['h3', '# そのほかのAI活用'],
    ['u1', '意味を理解する検索'],
    ['u2', '商品説明の下書き（事実は人が確認）'],
    ['u3', '仕入れと在庫のための需要予測'],
    ['u4', '注文に関する問い合わせのサポートアシスタント'],
    ['', ''],
    ['h4', '# リスク'],
    ['k1', 'でっち上げの仕様、不公平な偏り、プライバシー'],
    ['', ''],
    ['h5', '# まとめ'],
    ['t', 'リフト値でおすすめし、テストで証明し、事実は人が責任を持つ']
  ]);
  /* items bought with the duvet cover: [name, orders with both (of 1,000), share of all orders that have it (%)] */
  var RA_BASE = 1000;
  var RA_I = [['枕カバー', 400, 10], ['ボックスシーツ', 250, 8], ['キャンドル', 60, 12], ['マグカップ', 20, 15]];
  var RA_CONF = RA_I.map(function (r) { return 100 * r[1] / RA_BASE; });
  var RA_LIFT = RA_I.map(function (r, k) { return Math.round(10 * RA_CONF[k] / r[2]) / 10; });
  var RA_CTL = [2.4, 7500], RA_VAR = [2.5, 8100];
  var RA_RPS0 = Math.round(RA_CTL[0] * RA_CTL[1] / 10) / 10, RA_RPS1 = Math.round(RA_VAR[0] * RA_VAR[1] / 10) / 10, RA_UP = Math.round(1000 * (RA_RPS1 / RA_RPS0 - 1)) / 10;
  if (RA_CONF.join() !== '40,25,6,2' || RA_LIFT.join() !== '4,3.1,0.5,0.1' || RA_RPS0 !== 180 || RA_RPS1 !== 202.5 || RA_UP !== 12.5) throw new Error('ecom-recs-ai: data drifted');
  var RA_RW = ids('ecm3-ra-row', 4), RA_BR = ids('ecm3-ra-br', 4), RA_U = ids('ecm3-ra-u', 4), RA_K = ids('ecm3-ra-k', 3);
  var RA_ALL = ['ecm3-ra-prod', 'ecm3-ra-wid', 'ecm3-ra-cold', 'ecm3-ra-ab0', 'ecm3-ra-ab1', 'ecm3-ra-up', 'ecm3-ra-moral'].concat(RA_RW, RA_U, RA_K);
  var RA_MAXW = 130;
  /* mode: 0 counts, 1 confidence, 2 lift */
  var raRows = function (a, mode) {
    RA_I.forEach(function (r, k) {
      var w = mode === 2 ? Math.round(RA_MAXW * RA_LIFT[k] / RA_LIFT[0]) : Math.round(RA_MAXW * r[1] / RA_I[0][1]);
      a.css(RA_BR[k], 'width', Math.max(3, w) + 'px');
      a.text(RA_RW[k] + '-v', mode === 0 ? num(r[1]) : mode === 1 ? RA_CONF[k] + '%' : 'リフト値 ' + RA_LIFT[k]);
      tone(a, RA_RW[k], mode === 2 ? (RA_LIFT[k] > 1 ? 'green' : 'red') : 'blue');
    });
  };
  var RA_LEFT = 'ecm3-ra-prod ' + RA_RW.join(' ');

  S.push({
    level: 'adv', id: 'ecom-recs-ai', title: 'レコメンドとAI活用', pillar: 'AI', file: 'recommendations.md',
    tag: '実際のカゴから<b>信頼度</b>と<b>リフト値</b>で「よく一緒に購入」を作り、<b>A/Bテスト</b>で証明し、ほかのAI活用とリスクも見ます。',
    code: RA.code,
    html:
      I('ecm3-ra-prod', 20, 22, hd('リネン掛け布団カバー') + '<div class="ecm3-sub">前四半期の ' + num(RA_BASE) + ' 件の注文で</div>', { w: 360, cls: 'card blue ecm3-card hidden' }) +
      RA_I.map(function (r, k) {
        return I(RA_RW[k], 20, 106 + k * 48, '<span class="ecm3-rn">' + r[0] + '</span><span class="ecm3-rb"><i id="' + RA_BR[k] + '"></i></span><b id="' + RA_RW[k] + '-v"></b>',
          { w: 360, cls: 'ecm3-rec blue hidden' });
      }).join('') +
      I('ecm3-ra-cold', 20, 306, '新商品で履歴なし → 属性を使う：同じコレクション、同じ色', { w: 360, cls: 'ecm3-note2 purple hidden' }) +
      I('ecm3-ra-wid', 410, 22, hd('一緒にいかがですか') + '<div class="ecm3-wi">▣ ' + RA_I[0][0] + '</div><div class="ecm3-wi">▣ ' + RA_I[1][0] + '</div>', { w: 370, cls: 'card green ecm3-card hidden' }) +
      I('ecm3-ra-ab0', 410, 160, hd('A · ウィジェットなし') + '<div class="ecm3-kv">' + RA_CTL[0] + '% × ' + yen(RA_CTL[1]) + ' = <b>' + yen(RA_RPS0) + '</b> / セッション</div>', { w: 370, cls: 'card gray ecm3-card hidden' }) +
      I('ecm3-ra-ab1', 410, 232, hd('B · ウィジェットあり') + '<div class="ecm3-kv">' + RA_VAR[0] + '% × ' + yen(RA_VAR[1]) + ' = <b>¥' + RA_RPS1 + '</b> / セッション</div>', { w: 370, cls: 'card green ecm3-card hidden' }) +
      I('ecm3-ra-up', 410, 306, 'セッションあたり売上 <b>+' + RA_UP + '%</b>', { w: 370, cls: 'ecm3-note2 green hidden' }) +
      [['意味検索', '「冬の暖かい寝具」でも見つかる'], ['商品説明の下書き', '事実はすべて人が確認'], ['需要予測', '何を、いつ仕入れるか'], ['サポートアシスタント', '「注文はどこ？」']].map(function (u, k) {
        return I(RA_U[k], 20 + (k % 2) * 390, 30 + Math.floor(k / 2) * 110, hd(u[0]) + '<div class="ecm3-sub">' + u[1] + '</div>', { w: 370, h: 92, cls: 'card blue ecm3-card hidden' });
      }).join('') +
      ['でっち上げの仕様', '不公平な偏り', 'プライバシー'].map(function (t, k) {
        return I(RA_K[k], 20 + k * 262, 266, '⚠ ' + t, { w: 250, cls: 'ecm3-note2 red hidden' });
      }).join('') +
      moral('ecm3-ra-moral', 392, 'リフト値でおすすめし、テストで証明し、事実は人が責任を持つ'),
    steps: [
      { line: RA.at('h1', 'r1'), say: '実際のカゴから始めます：掛け布団カバーを含む注文は ' + num(RA_BASE) + ' 件。ほかに何が入っていたかを数えます：枕カバーは ' + RA_I[0][1] + ' 件。', run: function (a) {
        paint(a, RA_ALL, RA_LEFT); raRows(a, 0);
      }, wait: 3800 },
      { line: RA.at('r2'), say: 'それを注文数に対する割合にしたものが<b>信頼度</b>です：' + RA_CONF[0] + '% が枕カバーも購入し、キャンドルは ' + RA_CONF[2] + '%。', run: function (a) {
        paint(a, RA_ALL, RA_LEFT); raRows(a, 1);
      }, wait: 3600 },
      { line: RA.at('r3', 'r4'), say: 'ただし、もともと多くのカゴに入る商品もあります。<b>リフト値</b>は、その商品がどれだけ一般的かで割ります：枕カバーは ' + RA_LIFT[0] + '、人気のマグカップはわずか ' + RA_LIFT[3] + '。', run: function (a) {
        paint(a, RA_ALL, RA_LEFT); raRows(a, 2);
      }, wait: 4200 },
      { line: RA.at('r4', 'r5'), say: 'リフト値の高い商品を<b>「一緒にいかがですか」</b>として表示します。新商品にはまだ履歴がないので、<b>属性</b>から始めます。これがコールドスタートへの対処です。', run: function (a) {
        paint(a, RA_ALL, RA_LEFT + ' ecm3-ra-wid ecm3-ra-cold'); raRows(a, 2); a.flash('ecm3-ra-wid');
      }, wait: 4000 },
      { line: RA.at('h2', 'a1'), say: '効果はあるでしょうか？ <b>A/Bテスト</b>をします。同じ期間に、半分のお客様にはウィジェットを見せ、半分には見せません。', run: function (a) {
        paint(a, RA_ALL, RA_LEFT + ' ecm3-ra-wid ecm3-ra-cold ecm3-ra-ab0 ecm3-ra-ab1'); raRows(a, 2);
      }, wait: 3600 },
      { line: RA.at('a2'), say: '<b>セッションあたり売上</b>を比べます。コンバージョンとカゴの大きさの両方を含む指標です：' + yen(RA_RPS0) + ' 対 ¥' + RA_RPS1 + ', <b>+' + RA_UP + '%</b>.', run: function (a) {
        paint(a, RA_ALL, RA_LEFT + ' ecm3-ra-wid ecm3-ra-cold ecm3-ra-ab0 ecm3-ra-ab1 ecm3-ra-up'); raRows(a, 2); a.flash('ecm3-ra-up');
      }, wait: 4000 },
      { line: RA.at('h3', 'u1', 'u2', 'u3', 'u4'), say: 'ショップでのそのほかのAI活用：意味を理解する検索、商品説明の下書き、需要予測、注文に関する問い合わせのサポートアシスタント。', run: function (a) {
        paint(a, RA_ALL, RA_U.join(' '));
      }, wait: 4000 },
      { line: RA.at('h4', 'k1'), say: 'どれにも<b>リスク</b>があります。モデルは仕様をでっち上げたり、人を不公平に扱ったり、個人情報を誤用したりします。事実は人が確認し、結果を測りましょう。', run: function (a) {
        paint(a, RA_ALL, RA_U.join(' ') + ' ' + RA_K.join(' ')); a.flash(RA_K.join(' '));
      }, wait: 4000 },
      { line: RA.at('h5', 't'), say: '<b>リフト値</b>でおすすめし、<b>A/Bテスト</b>で価値を証明し、ショップの発信内容には人が責任を持ちましょう。', run: function (a) {
        paint(a, RA_ALL, RA_U.join(' ') + ' ' + RA_K.join(' ') + ' ecm3-ra-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ecom-rules-security': {
      facts: [
        ['PCI DSS', '国際ブランドが定めるペイメントカード業界データセキュリティ基準。2025年時点の現行はバージョン4.0（と4.0.1）'],
        ['SCA（EU）', 'PSD2の強力な顧客認証：ほとんどのオンラインカード決済で、知識・所持・生体のうち2つ'],
        ['EMV 3-D Secure', 'オンラインカード決済中にイシュアが行う本人確認。日本ではECショップに2025年3月末までの導入が求められた'],
        ['GDPR / APPI', 'EUと日本の個人情報保護の法律：利用目的、必要な場合の同意、安全管理、漏えい報告、越境移転のルール'],
        ['特定商取引法', '日本の特定商取引法：事業者情報の表示、返品条件、そして（2022年から）最終確認画面'],
        ['総額表示', '消費者向けの価格を消費税込みで表示する日本のルール（2021年4月から）']
      ],
      pitfalls: [
        '「とりあえず」自社のフォームでカード番号を集める。',
        '最初からチェックの入ったマーケティングのボックスや、あいまいなプライバシーの説明。',
        '手数料を最後のステップまで隠す、定期購入を1回きりの購入のように見せる。',
        'コンプライアンスを1回きりのプロジェクトと考える：基準も法律も更新される。',
        '一般的な学習用の内容で、法的助言ではありません：国ごとに弁護士に詳細を確認してください。'
      ],
      uses: [
        '新しい国や新しい決済手段を始めるときのチェックリスト。',
        'セキュリティの対象範囲でPSPとの連携方式（決済ページ、ホスティングフィールド、SDK）を選ぶ。',
        'チェックアウトの改修を、公開前に法務とセキュリティで確認する。'
      ],
      interview: [
        { q: '小さなショップがPCI DSSの負担を減らすには？', a: 'カード情報を自社サーバーに一切触れさせないことです。PSPの決済ページやホスティングフィールドを使い、トークンだけを持てば、ずっと小さな自己評価で済みます。' },
        { q: '日本のECショップが消費者に示さなければならないことは？', a: '税込価格、事業者情報と返品条件（特定商取引法に基づく表記）、そして商品、価格、支払い、引き渡し、キャンセル条件を示す最終確認画面です。カード決済にはEMV 3-Dセキュアを使います。' }
      ]
    },
    'ecom-fraud': {
      facts: [
        ['リスクスコア', 'ルールと機械学習で、注文が不正である可能性を見積もる数値（多くは0〜100）'],
        ['誤拒否', '正常な注文を不正として断ること。失うのは粗利と、多くの場合お客様そのもの'],
        ['目視審査', '中リスクの注文を出荷前に人が確認する'],
        ['チャージバック', 'カード会員の異議を受けてイシュアがカード決済を取り消すこと。ショップは手数料を払い、商品も失う'],
        ['ライアビリティシフト', '3-Dセキュアで認証に成功すると、不正の損失はふつうショップからイシュアに移る'],
        ['フレンドリー詐欺', '本人が自分でした購入に異議を申し立てる。たとえば「届いていない」と主張する']
      ],
      pitfalls: [
        '不正率だけを測り、チームが正常なお客様をどんどん断ってしまう。',
        'しきい値を一度決めたまま、不正の手口が変わっても調整しない。',
        'チャージバックに反論するための証拠（追跡番号、配達記録、ログ）を残していない。',
        '審査待ちが遅く、正常な注文の出荷が遅れる。'
      ],
      uses: [
        '転売されやすい商品のセール前にしきい値を決める。',
        '月次レポート：不正損失、誤拒否、審査コスト、チャージバックの勝率。',
        'チェックアウトを快適に保つため、リスクの高い注文にだけ3-Dセキュアを求める。'
      ],
      interview: [
        { q: 'ルールを厳しくしたら不正率は下がりましたが、売上も下がりました。何が起きたのでしょう？', a: '誤拒否が増え、正常なお客様が断られました。不正率だけでなく、しきい値ごとの総コスト（不正損失 + 拒否で失った粗利 + 審査コスト）を比べます。' },
        { q: 'チャージバックとは何で、どう減らしますか？', a: '異議を受けてカード決済が取り消されることです。不正審査、リスクの高い注文での3-Dセキュア、わかりやすい請求名、素早い返金、配達の証拠の保管で減らします。' }
      ]
    },
    'ecom-recs-ai': {
      facts: [
        ['同時購入', '2つの商品が同じ注文に入る頻度'],
        ['信頼度', '商品Aを含む注文のうち、商品Bも含む割合'],
        ['リフト値', '信頼度 ÷ Bの基本の購入率。1を超えると、偶然より強くAと一緒に買われる'],
        ['協調フィルタリング', '似たお客様の行動からおすすめする'],
        ['コールドスタート', '履歴のない新商品や新規客。属性や人気商品で補う'],
        ['A/B test', '同じ期間に2つのグループ、変更は1つ、十分なデータで決めた指標を比べる']
      ],
      pitfalls: [
        'どこでも売れ筋をおすすめする：もともとカゴに入る（リフト値は1に近い）。',
        'おすすめを売上やセッションあたり粗利ではなく、クリックで評価する。',
        '数字がよく見えた時点でA/Bテストを早く終える。',
        'サイズ、素材、安全性の記載を確認せずに、AIが書いた商品説明を公開する。'
      ],
      uses: [
        '商品ページやカートページの「一緒にいかがですか」「この商品を買った人は」ウィジェット。',
        'パーソナライズしたメール：前回の購入に関連する商品。',
        'シーズン前に発注量を決める予測。'
      ],
      interview: [
        { q: '「よく一緒に購入」に、単純な件数ではなくリフト値を使うのはなぜですか？', a: '人気商品は、ほかに何を買っても多くのカゴに入ります。リフト値はその基本の割合で割るので、人気ではなく本当の相性を示します。' },
        { q: 'おすすめウィジェットの効果をどう証明しますか？', a: '同じ期間にランダムに割り当てたA/Bテストを行い、セッションあたり売上などの主指標を決め、サンプルサイズを事前に決め、返品率やページ速度などのガードレール指標も確認します。' }
      ]
    }
  });
})();
