/* FinTech & Digital Banking track: Foundations lessons (level 'core').
 * Six business models, how a neobank earns per user, CAC / LTV / payback, and take rate along the value chain.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a deep
 * link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate.
 * People, companies and figures are fictional examples. General education, not financial or legal advice.
 * CSS: core.css (shared kit classes ftk-, this level's ids and classes ftc-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (v) { return (v < 0 ? '−' : '') + '¥' + num(Math.abs(v)); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html) { return '<div class="ftk-li">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral ftk-moral hidden' }); };
  var sideBox = function (id) { return I(id, 506, 14, '', { w: 274, cls: 'card gray ftk-side hidden' }); };
  /* side panel: a heading and bullet lines */
  var side = function (a, id, title, lines) { a.text(id, hd(title) + lines.map(li).join('')); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('fintech ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };

  var S = [];

  /* ======================= 1. Six business models ======================= */
  var bm = notes('fintech-business-models', [
    ['h1', '# フィンテックの 6 つのビジネスモデル'],
    ['q', '問い：ライセンスを持つのは誰？顧客を持つのは誰？どう稼ぐ？'],
    ['b1', ''],
    ['nb', 'ネオバンク：アプリだけの銀行。カード手数料＋預金利ざや'],
    ['bs', 'BaaS / 組込型：ブランドが自社アプリ内で金融を提供'],
    ['ln', '融資プラットフォーム：オンライン融資。金利＋手数料'],
    ['bp', 'BNPL：分割で支払い。手数料は加盟店が払う'],
    ['we', '資産運用アプリ：投資。資産に対する年間手数料'],
    ['cr', '暗号資産とステーブルコイン：取引手数料。準備資産の利息'],
    ['b2', ''],
    ['h2', '# 3 つの収益エンジン'],
    ['e1', '取引の手数料 · 残高の利息 · 引き受けた信用リスク'],
    ['b3', ''],
    ['jp', '# ネオバンク · 組込型金融 · 後払い · ステーブルコイン']
  ]);
  /* [name, how it earns, engines (f fees, i interest, c credit), main engine tone] */
  var BM = [
    ['ネオバンク', 'カードのインターチェンジ · 預金利ざや · サブスクリプション', 'fi', 'blue'],
    ['BaaS / 組込型', 'プラットフォーム手数料 · ブランドとの収益分配', 'f', 'purple'],
    ['融資プラットフォーム', '金利 · 組成手数料', 'ic', 'amber'],
    ['BNPL', '加盟店手数料 · 一部は延滞手数料', 'fc', 'amber'],
    ['資産運用アプリ', '資産への年間手数料 · スプレッド · 現金の利息', 'fi', 'purple'],
    ['暗号資産とステーブルコイン', '取引手数料 · 準備資産の利息', 'fi', 'blue']
  ];
  var BM_ENG = { f: ['ftc-e-f', '手数料'], i: ['ftc-e-i', '利息'], c: ['ftc-e-c', '与信'] };
  if (BM.length !== 6 || BM.filter(function (r) { return r[2].indexOf('c') >= 0; }).length !== 2) throw new Error('fintech-business-models: data');
  var BM_C = ids('ftc-bm-c', 6), BM_Q = ids('ftc-bm-q', 3);
  var BM_ALL = BM_C.concat(BM_Q, ['ftc-bm-leg', 'ftc-bm-side', 'ftc-bm-moral']);
  var bmCard = function (r, k) {
    var engs = r[2].split('').map(function (e) { return '<i class="ftc-e ' + BM_ENG[e][0] + '">' + BM_ENG[e][1] + '</i>'; }).join('');
    return I('ftc-bm-c' + k, 20 + (k % 3) * 158, 62 + Math.floor(k / 3) * 132, '<b>' + r[0] + '</b><small>' + r[1] + '</small><div class="ftc-engs">' + engs + '</div>',
      { w: 148, h: 122, cls: 'card gray ftc-mcard hidden' });
  };
  /* engines on/off and card tones: k cards shown so far; byEngine colours each card by its main engine */
  var bmCards = function (a, upto, byEngine) {
    BM.forEach(function (r, k) {
      tone(a, 'ftc-bm-c' + k, byEngine ? r[3] : (k === upto - 1 ? 'green' : 'gray'));
      if (byEngine) a.add('ftc-bm-c' + k, 'ftc-eon'); else a.rm('ftc-bm-c' + k, 'ftc-eon');
    });
  };
  var bmShow = function (n, extra) { return BM_Q.concat(BM_C.slice(0, n)).join(' ') + ' ftc-bm-side ' + (extra || ''); };
  S.push({
    level: 'core', id: 'fintech-business-models', title: 'フィンテックの 6 つのビジネスモデル', pillar: 'ビジネス', file: 'business-models.md',
    tag: 'どのフィンテックも 3 つの収益エンジンの組み合わせです：<b>取引の手数料</b>、<b>残高の利息</b>、そして引き受ける<b>信用リスク</b>。',
    code: bm.code,
    html:
      I('ftc-bm-q0', 20, 14, 'ライセンスを持つのは？', { w: 148, cls: 'ftk-tag blue hidden' }) +
      I('ftc-bm-q1', 178, 14, '顧客を持つのは？', { w: 148, cls: 'ftk-tag purple hidden' }) +
      I('ftc-bm-q2', 336, 14, 'どう稼ぐ？', { w: 148, cls: 'ftk-tag green hidden' }) +
      BM.map(bmCard).join('') +
      I('ftc-bm-leg', 20, 334, '取引の<b>手数料</b> · 残高の<b>利息</b> · 引き受けた<b>信用</b>リスク', { w: 464, cls: 'ftk-tag gray hidden' }) +
      sideBox('ftc-bm-side') +
      moral('ftc-bm-moral', 'どのエンジンで稼ぎ、どんなリスクが伴うかを知る'),
    steps: [
      { line: bm.at('h1', 'q'), say: '<b>フィンテック</b>とは、テクノロジー企業が金融サービスを提供したり、銀行の提供を支えたりすることです。3 つの問いでどんなモデルも整理できます。', run: function (a) {
        bmCards(a, 0, false);
        side(a, 'ftc-bm-side', '3 つの質問', ['<b>ライセンス</b>：お金を預かる・貸す・動かすことが法的に許されているのは誰？',
          '<b>顧客</b>：利用者が毎日目にするのは誰のアプリとブランド？', '<b>収益</b>：収入の 1 円 1 円はどこから来る？']);
        paint(a, BM_ALL, bmShow(0));
      }, wait: 3800 },
      { line: bm.at('nb'), say: '<b>ネオバンク</b>は支店を持たず、アプリの中にある銀行です。カード利用、預金、有料プランで稼ぎます。', run: function (a) {
        bmCards(a, 1, false);
        side(a, 'ftc-bm-side', 'ネオバンク', ['自ら銀行免許を持つか、<b>提携銀行</b>の免許の上で運営する。',
          '提供コストが低い：支店なし、スマホで素早く口座開設。', 'よく稼ぐには、給与が入る<b>メイン口座</b>を勝ち取る必要がある。']);
        paint(a, BM_ALL, bmShow(1));
        a.flash('ftc-bm-c0');
      }, wait: 3800 },
      { line: bm.at('bs'), say: '<b>組込型金融</b>では、店、アプリ、プラットフォームが自社アプリの中で口座、カード、ローンを提供します。<b>BaaS</b>（Banking as a Service）事業者がそれを免許を持つ銀行につなぎます。', run: function (a) {
        bmCards(a, 2, false);
        side(a, 'ftc-bm-side', 'BaaS / 組込型金融', ['<b>ブランド</b>が顧客と画面を持つ。',
          '<b>BaaS 事業者</b>は API、台帳、コンプライアンスの道具を売る。', '<b>免許を持つ銀行</b>が裏側でお金を預かる。']);
        paint(a, BM_ALL, bmShow(2));
        a.flash('ftc-bm-c1');
      }, wait: 4000 },
      { line: bm.at('ln'), say: '<b>融資プラットフォーム</b>は、個人や小さな会社にオンラインで融資します。金利と手数料で稼ぎ、ローンを他に渡さない限り<b>信用リスク</b>を負います。', run: function (a) {
        bmCards(a, 3, false);
        side(a, 'ftc-bm-side', '融資プラットフォーム', ['データとモデルで数分で判断する。',
          '融資の資金は自社のバランスシート、提携銀行、投資家から。', '利益は何よりも<b>損失率</b>で決まる。']);
        paint(a, BM_ALL, bmShow(3));
        a.flash('ftc-bm-c2');
      }, wait: 3800 },
      { line: bm.at('bp'), say: '<b>BNPL</b>（今買って後で払う）は購入を分割払いにします。売上が増えるので加盟店が手数料を払い、買い手が払わないリスクは提供者が負います。', run: function (a) {
        bmCards(a, 4, false);
        side(a, 'ftc-bm-side', '後払い（BNPL）', ['期日どおりに払えば、買い手は利息なしのことが多い。',
          '主な収入は<b>加盟店手数料</b>。', '少額・短期の融資：素早い判断と損失の細かい監視。']);
        paint(a, BM_ALL, bmShow(4));
        a.flash('ftc-bm-c3');
      }, wait: 4000 },
      { line: bm.at('we'), say: '<b>資産運用アプリ</b>は少額からの投資を助けます。通常は運用資産への年間手数料に加え、スプレッドや待機資金の利息で稼ぎます。', run: function (a) {
        bmCards(a, 5, false);
        side(a, 'ftc-bm-side', '資産運用アプリ', ['ロボアドバイザー：いくつかの質問への答えでモデルポートフォリオを選ぶ。',
          '収入は売買の回数ではなく<b>運用資産残高</b>とともに増える。', '証券のライセンスか、ライセンスを持つ提携先が必要。']);
        paint(a, BM_ALL, bmShow(5));
        a.flash('ftc-bm-c4');
      }, wait: 3800 },
      { line: bm.at('cr'), say: '<b>暗号資産取引所</b>は取引手数料で稼ぎます。<b>ステーブルコイン</b>の発行者は、コインの裏付けに安全な資産を持ち、その準備資産の利息で稼ぎます。', run: function (a) {
        bmCards(a, 6, false);
        side(a, 'ftc-bm-side', '暗号資産とステーブルコイン', ['ステーブルコインは ¥1 のように、通貨 1 単位の価値を保つことを目指す。',
          '信頼は<b>準備資産</b>と、額面での償還で決まる。', '日本を含む多くの市場で厳しく規制されている。']);
        paint(a, BM_ALL, bmShow(6));
        a.flash('ftc-bm-c5');
      }, wait: 4000 },
      { line: bm.at('h2', 'e1'), say: 'どのモデルも 3 つのエンジンで動きます：<b>手数料</b>は取引量とともに、<b>利息</b>は残高と金利とともに増え、<b>与信</b>はより稼げる一方で損失も出ます。', run: function (a) {
        bmCards(a, 6, true);
        side(a, 'ftc-bm-side', '色 = 主なエンジン', ['<b>紫</b>：手数料。取引量が必要。', '<b>青</b>：利息。金利とともに上下する。',
          '<b>琥珀色</b>：与信。損失の多い年は利益を吹き飛ばす。']);
        paint(a, BM_ALL, bmShow(6, 'ftc-bm-leg'));
      }, wait: 4200 },
      { line: bm.at('jp'), say: '日本ではネオバンク、組込型金融、後払いという言葉を耳にします。同じ 3 つのエンジンが当てはまります。', run: function (a) {
        bmCards(a, 6, true);
        side(a, 'ftc-bm-side', '次のレッスン', ['ネオバンクの利用者 1 人あたりの収支。', '顧客の獲得コストと、その顧客の価値。',
          '支払いの取り分は誰がどれだけ取るか。']);
        paint(a, BM_ALL, bmShow(6, 'ftc-bm-leg ftc-bm-moral'));
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. How a neobank earns ======================= */
  var nb = notes('neobank-unit-revenue', [
    ['h1', '# Tsubame Money（架空のネオバンク）'],
    ['act', '登録 100万人 · 毎月のアクティブ 40万人'],
    ['per', 'アクティブ利用者 1 人あたり、年間で数える'],
    ['b1', ''],
    ['h2', '# 収益 · アクティブ利用者 1 人あたり ¥9,000'],
    ['ic', 'カードのインターチェンジ：利用額 ¥480,000 × 0.75%'],
    ['sub', 'サブスクリプションと外貨手数料'],
    ['dm', '預金利ざや：残高 ¥300,000 × 1.2%'],
    ['b2', ''],
    ['h3', '# コスト · アクティブ利用者 1 人あたり ¥5,400'],
    ['c1', 'カード処理 · 提携銀行への手数料'],
    ['c2', 'KYC · サポート · クラウド · 不正損失'],
    ['b3', ''],
    ['h4', '# 貢献利益と規模'],
    ['cm', '1 人あたり ¥3,600 × 400,000 = ¥14.4億'],
    ['fx', '固定費 ¥18億 · 損益分岐はアクティブ 50万人'],
    ['rt', '金利が下がると、まず預金利ざやが縮む']
  ]);
  /* bottom-up stacks, ¥ per active user per year: [label, value, tone] */
  var NB_REV = [['カードのインターチェンジ', 3600, 'blue'], ['サブスクリプション', 1200, 'purple'], ['外貨など', 600, 'gray'], ['預金利ざや', 3600, 'green']];
  var NB_COST = [['カードと処理', 1500, 'gray'], ['提携銀行への手数料', 900, 'amber'], ['KYC とコンプライアンス', 600, 'purple'],
    ['カスタマーサポート', 1200, 'blue'], ['クラウドと技術', 700, 'gray'], ['不正損失', 500, 'red']];
  var NB_REG = 1000000, NB_ACT = 400000, NB_SPEND = 480000, NB_IC_BP = 75, NB_BAL = 300000, NB_DM_BP = 120, NB_DM_LOW_BP = 20;
  var NB_FIXED = 1800; /* ¥ million a year */
  var NB_RT = sum(NB_REV.map(function (r) { return r[1]; })), NB_CT = sum(NB_COST.map(function (r) { return r[1]; }));
  var NB_CM = NB_RT - NB_CT;
  var NB_DM_LOW = NB_BAL * NB_DM_LOW_BP / 10000;
  var NB_CM_LOW = NB_CM - NB_REV[3][1] + NB_DM_LOW;
  var NB_TOT = NB_CM * NB_ACT / 1e6, NB_BE = NB_FIXED * 1e6 / NB_CM, NB_BE_LOW = NB_FIXED * 1e6 / NB_CM_LOW;
  if (NB_RT !== 9000 || NB_CT !== 5400 || NB_CM !== 3600 || NB_SPEND * NB_IC_BP / 10000 !== NB_REV[0][1] || NB_BAL * NB_DM_BP / 10000 !== NB_REV[3][1] ||
    0.2 * 500 * 12 !== NB_REV[1][1] || NB_ACT * 100 / NB_REG !== 40 || NB_TOT !== 1440 || NB_BE !== 500000 || NB_DM_LOW !== 600 ||
    NB_CM_LOW !== 600 || NB_BE_LOW !== 3000000) throw new Error('neobank-unit-revenue: data');
  var NB_PX = 0.035, NB_Y0 = 384, NB_XR = 40, NB_XC = 270, NB_W = 200;
  var nbH = function (v) { return Math.round(v * NB_PX); };
  var nbStack = function (rows, x, p) {
    var y = NB_Y0;
    return rows.map(function (r, k) {
      var h = nbH(r[1]); y -= h;
      return I(p + k, x, y, '<span>' + r[0] + '</span><b>' + num(r[1]) + '</b>', { w: NB_W, h: h, cls: 'ftk-blk ' + r[2] + ' hidden' });
    }).join('');
  };
  var NB_RB = ids('ftc-nb-r', 4), NB_CB = ids('ftc-nb-c', 6);
  var NB_ALL = NB_RB.concat(NB_CB, ['ftc-nb-hr', 'ftc-nb-hc', 'ftc-nb-cm', 'ftc-nb-alert', 'ftc-nb-side', 'ftc-nb-moral']);
  var NB_TOP_R = NB_Y0 - nbH(NB_RT - NB_REV[3][1]); /* top of the first three revenue blocks */
  var NB_TOP_C = NB_Y0 - nbH(NB_CT);
  /* deposit margin block and contribution block, normal or after the rate fall */
  var nbRates = function (a, low) {
    var dm = low ? NB_DM_LOW : NB_REV[3][1], top = NB_TOP_R - nbH(dm), cm = low ? NB_CM_LOW : NB_CM;
    a.css('ftc-nb-r3', 'height', nbH(dm) + 'px'); a.move('ftc-nb-r3', NB_XR, top);
    a.text('ftc-nb-r3', '<span>' + NB_REV[3][0] + '</span><b>' + num(dm) + '</b>');
    a.css('ftc-nb-cm', 'height', (NB_TOP_C - top) + 'px'); a.move('ftc-nb-cm', NB_XC, top);
    a.text('ftc-nb-cm', '<span>' + '貢献利益' + '</span><b>' + num(cm) + '</b>');
    tone(a, 'ftc-nb-r3', low ? 'red' : 'green');
  };
  var NB_BASE = 'ftc-nb-hr ftc-nb-hc ftc-nb-side';
  S.push({
    level: 'core', id: 'neobank-unit-revenue', title: 'ネオバンクの稼ぎ方', pillar: 'ビジネス', file: 'neobank.md',
    tag: 'ネオバンクの稼ぎは利用者 1 人あたり年数千円。だから<b>アクティブ利用者</b>、<b>メイン口座</b>、低い<b>提供コスト</b>で勝負が決まります。',
    code: nb.code,
    html:
      I('ftc-nb-hr', NB_XR, 30, '収益 · アクティブ 1 人あたり年間 ¥', { w: NB_W, cls: 'ftk-cap ftk-c hidden' }) +
      I('ftc-nb-hc', NB_XC, 30, 'コスト · アクティブ 1 人あたり年間 ¥', { w: NB_W, cls: 'ftk-cap ftk-c hidden' }) +
      nbStack(NB_REV, NB_XR, 'ftc-nb-r') + nbStack(NB_COST, NB_XC, 'ftc-nb-c') +
      I('ftc-nb-cm', NB_XC, NB_TOP_C - nbH(NB_CM), '<span>貢献利益</span><b>' + num(NB_CM) + '</b>', { w: NB_W, h: nbH(NB_CM), cls: 'ftk-blk ftk-dash green hidden' }) +
      I('ftc-nb-alert', NB_XR, 92, f('預金利ざやが {0} から {1} に低下', num(NB_REV[3][1]), num(NB_DM_LOW)), { w: 200, h: 50, cls: 'ftk-alert hidden' }) +
      sideBox('ftc-nb-side') +
      moral('ftc-nb-moral', '1 人あたりは小さなお金：規模と低い提供コストがすべてを決める'),
    steps: [
      { line: nb.at('h1', 'act', 'per'), say: f('Tsubame Money の登録は {0} 人ですが、毎月の<b>アクティブ</b>利用者は {1} 人だけ。お金を生むのはアクティブ利用者だけです。', num(NB_REG), num(NB_ACT)), run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', 'Tsubame Money（架空）', [f('アクティブ率：{0} ÷ {1} = <b>{2}%</b>。', num(NB_ACT), num(NB_REG), NB_ACT * 100 / NB_REG),
          'すべて<b>アクティブ利用者 1 人あたり・年間</b>で数えるので、規模の違うモデルも比べられる。']);
        paint(a, NB_ALL, NB_BASE);
      }, wait: 3800 },
      { line: nb.at('h2', 'ic'), say: f('カード払いのたびに、加盟店側から小さな<b>インターチェンジ</b>手数料が入ります。年間利用額 {0} に {1}% の取り分で {2} です。', yen(NB_SPEND), (NB_IC_BP / 100).toFixed(2), yen(NB_REV[0][1])), run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', 'インターチェンジ', ['カードで買うたびに、金額に対する割合で支払われる。',
          'カードを発行する<b>提携銀行</b>が受け取り、ネオバンクと分け合う。', '日常の支払いがカードに集まるほど収入が増える。']);
        paint(a, NB_ALL, NB_BASE + ' ftc-nb-r0');
        a.flash('ftc-nb-r0');
      }, wait: 4000 },
      { line: nb.at('sub'), say: f('5 人に 1 人がプレミアムプランに月 ¥500 を払います。アクティブ利用者全体で平均すると {0}。外貨などの手数料が {1} 加わります。', yen(NB_REV[1][1]), yen(NB_REV[2][1])), run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', 'サブスクリプションと外貨', ['<b>プレミアムプラン</b>：メタルカード、高い限度額、旅行保険。',
          '<b>外貨</b>：海外で使うときの小さなマージン。', '金利に左右されない手数料は収入を安定させる。']);
        paint(a, NB_ALL, NB_BASE + ' ftc-nb-r0 ftc-nb-r1 ftc-nb-r2');
        a.flash('ftc-nb-r1 ftc-nb-r2');
      }, wait: 4000 },
      { line: nb.at('dm'), say: f('利用者の平均残高は {0}。その預金を利用者への支払いより {1}% 高く運用すると、<b>預金利ざや</b>は {2}。収益は <b>{3}</b> です。', yen(NB_BAL), (NB_DM_BP / 100).toFixed(1), yen(NB_REV[3][1]), yen(NB_RT)), run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', '預金利ざや', ['利用者がアプリに置いたお金の運用利息から、利用者に払う利息を引いたもの。',
          '銀行免許が必要。なければ<b>提携銀行</b>と分け合う。', '金利が高いと大きく、ゼロ近くではほぼゼロ。']);
        paint(a, NB_ALL, NB_BASE + ' ' + NB_RB.join(' '));
        a.flash('ftc-nb-r3');
      }, wait: 4200 },
      { line: nb.at('h3', 'c1'), say: f('コストはまずカードから：製造、処理、ネットワークの費用（{0}）と、提携銀行への手数料（{1}）。', yen(NB_COST[0][1]), yen(NB_COST[1][1])), run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', '利用者とともに増えるコスト', ['カード処理会社がすべての支払いを承認・記録する。',
          '提携銀行は免許、台帳の確認、コンプライアンス業務の対価を請求する。']);
        paint(a, NB_ALL, NB_BASE + ' ' + NB_RB.join(' ') + ' ftc-nb-c0 ftc-nb-c1');
        a.flash('ftc-nb-c0 ftc-nb-c1');
      }, wait: 3800 },
      { line: nb.at('c2'), say: f('本人確認、サポート、クラウド、不正損失を加えると、提供コストはアクティブ利用者 1 人あたり年 <b>{0}</b> になります。', yen(NB_CT)), run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', '提供コスト', ['<b>KYC</b>（本人確認）は口座開設時と、その後も定期的に行う。',
          '人の工夫で下げられる最大のコストは<b>サポート</b>であることが多い：よいアプリ設計は問い合わせを減らす。', '不正損失：盗まれて取り戻せなかったお金。']);
        paint(a, NB_ALL, NB_BASE + ' ' + NB_RB.concat(NB_CB).join(' '));
        a.flash(NB_CB.slice(2).join(' '));
      }, wait: 4000 },
      { line: nb.at('h4', 'cm', 'fx'), say: f('アクティブ利用者 1 人が <b>{0}</b> の貢献利益を残します。{1} 人で {2}百万円 ですが、固定費は {3}百万円。損益分岐には <b>{4}</b> 人のアクティブ利用者が必要です。', yen(NB_CM), num(NB_ACT), num(NB_TOT), num(NB_FIXED), num(NB_BE)), run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', '貢献利益と規模', [f('{0} − {1} = 1 人あたり <b>{2}</b>。', num(NB_RT), num(NB_CT), num(NB_CM)),
          f('固定費（人件費、オフィス、ブランド）：{0}百万円。', num(NB_FIXED)), f('損益分岐：{0} ÷ {1} = アクティブ <b>{2}</b> 人。', '¥' + num(NB_FIXED) + 'M', num(NB_CM), num(NB_BE))]);
        paint(a, NB_ALL, NB_BASE + ' ' + NB_RB.concat(NB_CB).join(' ') + ' ftc-nb-cm');
        a.flash('ftc-nb-cm');
      }, wait: 4600 },
      { line: nb.at('rt'), say: f('金利が下がって利ざやが {0}% になると、預金収入は {1} に縮みます。貢献利益は {2} に下がり、損益分岐はアクティブ <b>{3}</b> 人に跳ね上がります。', (NB_DM_LOW_BP / 100).toFixed(1), yen(NB_DM_LOW), yen(NB_CM_LOW), num(NB_BE_LOW)), run: function (a) {
        nbRates(a, true);
        side(a, 'ftc-nb-side', '金利リスク', ['多くのネオバンクは、金利が高い間だけ黒字に見えた。',
          '日本では2024年まで長年ゼロ金利やマイナス金利で、預金利ざやは薄かった。', '手数料収入がその備えになる。']);
        paint(a, NB_ALL, NB_BASE + ' ' + NB_RB.concat(NB_CB).join(' ') + ' ftc-nb-cm ftc-nb-alert');
        a.flash('ftc-nb-r3');
      }, wait: 4600 },
      { line: nb.at('h4', 'cm'), say: '打ち手：<b>アクティブ</b>利用者を増やす、<b>メイン口座</b>（給与受取）を増やす、カード利用を増やす、提供コストを下げる。そして 1 人あたりの獲得コストを低く抑えること。これが次のレッスンです。', run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', '打ち手', ['給与口座を勝ち取る：残高と利用がついてくる。', 'わかりやすい画面とセルフサービスで問い合わせを減らす。',
          '金利に左右されない手数料商品を加える。']);
        paint(a, NB_ALL, NB_BASE + ' ' + NB_RB.concat(NB_CB).join(' ') + ' ftc-nb-cm ftc-nb-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. CAC, LTV and payback ======================= */
  var ul = notes('cac-ltv-payback', [
    ['h1', '# ユニットエコノミクス：顧客 1 人'],
    ['cac', 'CAC = マーケティング費 ÷ 新規顧客数'],
    ['cm', '貢献利益 = 収益 − 変動費（月あたり）'],
    ['pb', '回収期間 = CAC ÷ 月の貢献利益'],
    ['b1', ''],
    ['h2', '# 顧客生涯価値'],
    ['life', '平均継続期間 = 1 ÷ 月の解約率'],
    ['ltv', 'LTV = 月の貢献利益 ÷ 月の解約率'],
    ['ratio', 'LTV : CAC が 3 以上というのがよくある目安'],
    ['b2', ''],
    ['h3', '# さらに深く'],
    ['ch', 'チャネル別に分ける：全体の CAC は悪いチャネルを隠す'],
    ['tr', '収益ではなく貢献利益を使い、実際のコホートで確かめる']
  ]);
  var UL_SPEND = 28800000, UL_NEW = 12000, UL_ARPU = 750, UL_VAR = 450, UL_CHURN_BP = 200;
  var UL_CAC = UL_SPEND / UL_NEW, UL_CM = UL_ARPU - UL_VAR, UL_PB = UL_CAC / UL_CM;
  var UL_LIFE = 10000 / UL_CHURN_BP, UL_LTV = UL_CM * UL_LIFE, UL_RATIO = UL_LTV / UL_CAC;
  /* payback with churn: first month n where the expected cumulative contribution covers CAC */
  var ulCum = function (n) { return UL_CM * (1 - Math.pow(1 - UL_CHURN_BP / 10000, n)) / (UL_CHURN_BP / 10000); };
  var UL_PB2 = 0; while (ulCum(UL_PB2) < UL_CAC) UL_PB2++;
  /* channels: [name, spend ¥, new customers, monthly churn bp] */
  var UL_CH = [['SNS 広告', 12000000, 3000, 300], ['紹介', 4800000, 4000, 150], ['提携アプリ', 12000000, 5000, 200]];
  var ulCh = UL_CH.map(function (r) { var cac = r[1] / r[2], ltv = UL_CM * 10000 / r[3]; return { cac: cac, ltv: ltv, ratio: ltv / cac }; });
  if (UL_CAC !== 2400 || UL_CM !== 300 || UL_PB !== 8 || UL_LIFE !== 50 || UL_LTV !== 15000 || UL_RATIO !== 6.25 || UL_PB2 !== 9 ||
    sum(UL_CH.map(function (r) { return r[1]; })) !== UL_SPEND || sum(UL_CH.map(function (r) { return r[2]; })) !== UL_NEW ||
    ulCh[0].cac !== 4000 || ulCh[0].ltv !== 10000 || ulCh[1].cac !== 1200 || ulCh[1].ltv !== 20000 || ulCh[2].ratio !== 6.25) throw new Error('cac-ltv-payback: data');
  /* chart: months 0..24 on x, cumulative contribution on y */
  var UL_X0 = 50, UL_XM = 17, UL_YZ = 290, UL_YK = 0.035;
  var ulX = function (m) { return UL_X0 + m * UL_XM; }, ulY = function (v) { return Math.round(UL_YZ - v * UL_YK); };
  var UL_LINE = 'M ' + ulX(0) + ' ' + ulY(-UL_CAC) + ' L ' + ulX(24) + ' ' + ulY(-UL_CAC + 24 * UL_CM);
  var UL_CURVE = 'M ' + range(25).map(function (m) { return ulX(m) + ' ' + ulY(ulCum(m) - UL_CAC); }).join(' L ');
  var UL_ALL = ['ftc-ul-k0', 'ftc-ul-k1', 'ftc-ul-k2', 'ftc-ul-ax', 'ftc-ul-ay', 'ftc-ul-zl', 'ftc-ul-xl', 'ftc-ul-yl', 'ftc-ul-dot', 'ftc-ul-pb',
    'ftc-ul-dot2', 'ftc-ul-pb2', 'ftc-ul-ratio', 'ftc-ul-chh'].concat(ids('ftc-ul-ch', 3), ['ftc-ul-side', 'ftc-ul-moral']);
  var UL_W = ['ftc-ul-line', 'ftc-ul-curve'];
  var UL_CHART = 'ftc-ul-ax ftc-ul-ay ftc-ul-zl ftc-ul-xl ftc-ul-yl';
  var ulRow = function (r, k) {
    var c = ulCh[k], ok = c.ratio >= 3;
    return I('ftc-ul-ch' + k, 20, 150 + k * 64, '<i></i><span><b>' + r[0] + '</b><br>' + f('CAC {0} · LTV {1}', yen(c.cac), yen(c.ltv)) + '</span><b>' + num(c.ratio, 1) + '×</b>',
      { w: 464, h: 54, cls: 'ftk-row ' + (ok ? 'green' : 'red') + ' hidden' });
  };
  S.push({
    level: 'core', id: 'cac-ltv-payback', title: 'CAC、LTV、回収期間', pillar: 'ユニットエコノミクス', file: 'unit-economics.md',
    tag: '顧客を獲得する価値があるのは、その<b>生涯価値</b>が獲得コストをはっきり上回り、しかもコストが早く戻るときだけです。',
    code: ul.code,
    html:
      I('ftc-ul-k0', 20, 10, '<small>CAC</small><b>' + yen(UL_CAC) + '</b><i>' + f('¥{0}M ÷ {1}', num(UL_SPEND / 1e6, 1), num(UL_NEW)) + '</i>', { w: 148, cls: 'ftk-kpi blue hidden' }) +
      I('ftc-ul-k1', 178, 10, '<small>月の貢献利益</small><b>' + yen(UL_CM) + '</b><i>' + f('{0} − {1}', num(UL_ARPU), num(UL_VAR)) + '</i>', { w: 148, cls: 'ftk-kpi purple hidden' }) +
      I('ftc-ul-k2', 336, 10, '<small>LTV</small><b>' + yen(UL_LTV) + '</b><i>' + f('{0} ÷ {1}%', num(UL_CM), UL_CHURN_BP / 100) + '</i>', { w: 148, cls: 'ftk-kpi green hidden' }) +
      I('ftc-ul-ax', UL_X0, UL_YZ, '', { w: 24 * UL_XM, h: 2, cls: 'ftk-axis hidden' }) +
      I('ftc-ul-ay', UL_X0, 112, '', { w: 2, h: 276, cls: 'ftk-axis hidden' }) +
      I('ftc-ul-zl', 4, UL_YZ - 8, '¥0', { w: 42, cls: 'ftk-lab hidden' }) +
      I('ftc-ul-yl', 4, ulY(-UL_CAC) - 8, '−' + num(UL_CAC), { w: 44, cls: 'ftk-lab hidden' }) +
      I('ftc-ul-xl', ulX(24) - 90, UL_YZ + 8, '月 →', { w: 100, cls: 'ftk-lab hidden' }) +
      svg(wire('ftc-ul-line', UL_LINE, { marker: 'none', cls: 'ftk-wire-g' }) + wire('ftc-ul-curve', UL_CURVE, { marker: 'none', cls: 'dashed ftk-wire-b' })) +
      I('ftc-ul-dot', ulX(UL_PB) - 6, UL_YZ - 6, '', { w: 12, h: 12, cls: 'ftc-dot green hidden' }) +
      I('ftc-ul-pb', ulX(UL_PB) - 92, UL_YZ - 44, f('回収：{0} か月', UL_PB), { w: 150, cls: 'ftk-tag green hidden' }) +
      I('ftc-ul-dot2', ulX(UL_PB2) - 6, ulY(ulCum(UL_PB2) - UL_CAC) - 6, '', { w: 12, h: 12, cls: 'ftc-dot blue hidden' }) +
      I('ftc-ul-pb2', ulX(UL_PB2) + 6, UL_YZ + 14, f('解約込み：{0} か月', UL_PB2), { w: 170, cls: 'ftk-tag blue hidden' }) +
      I('ftc-ul-ratio', 220, 150, f('LTV : CAC = {0} ÷ {1} = <b>{2}</b>', num(UL_LTV), num(UL_CAC), UL_RATIO), { w: 264, cls: 'ftk-tag green hidden' }) +
      I('ftc-ul-chh', 20, 116, 'チャネル別：LTV ÷ CAC', { w: 464, cls: 'ftk-cap hidden' }) +
      UL_CH.map(ulRow).join('') +
      sideBox('ftc-ul-side') +
      moral('ftc-ul-moral', '稼ぐ額より安く顧客を獲得し、早く回収する'),
    steps: [
      { line: ul.at('h1', 'cac'), say: f('Tsubame は前四半期にマーケティングへ {0} を使い、新しいアクティブ顧客を {1} 人獲得しました：<b>CAC</b>（顧客獲得コスト）は <b>{2}</b> です。', yen(UL_SPEND), num(UL_NEW), yen(UL_CAC)), run: function (a) {
        side(a, 'ftc-ul-side', '顧客獲得コスト', ['顧客獲得のための支出すべて：広告、登録特典、紹介報酬、営業人員。',
          'アプリのダウンロード数ではなく、<b>アクティブ</b>になった顧客数で割る。']);
        wires(a, UL_W, ''); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-side');
      }, wait: 4000 },
      { line: ul.at('cm'), say: f('アクティブ顧客 1 人は月 {0} をもたらし、提供に月 {1} かかるので、<b>貢献利益</b>は月 <b>{2}</b> です。', yen(UL_ARPU), yen(UL_VAR), yen(UL_CM)), run: function (a) {
        side(a, 'ftc-ul-side', '月の貢献利益', ['利用者 1 人あたり収益（<b>ARPU</b>）から、利用者ごとに増えるコストを引いたもの。',
          f('前のレッスンのネオバンクの数字を月あたりにしたもの：{0} ÷ 12 と {1} ÷ 12。', yen(NB_RT), yen(NB_CT))]);
        wires(a, UL_W, ''); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-side');
      }, wait: 4000 },
      { line: ul.at('pb'), say: f('{0} のマイナスから始めて毎月 {1} を足すと、<b>{2} か月</b>で顧客の獲得コストを回収できます。', yen(UL_CAC), yen(UL_CM), UL_PB), run: function (a) {
        side(a, 'ftc-ul-side', '投資回収期間', [f('{0} ÷ {1} = <b>{2} か月</b>。', num(UL_CAC), num(UL_CM), UL_PB),
          '回収が早いほど、成長が早く自走し、外部資金が少なくて済む。']);
        wires(a, UL_W, 'ftc-ul-line'); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-side ftc-ul-dot ftc-ul-pb ' + UL_CHART);
      }, wait: 4200 },
      { line: ul.at('h2', 'life'), say: f('でも顧客は離れます。月の<b>解約率</b>が {0}% なら平均継続は {1} か月で、回収は <b>{2} か月</b>に延びます（破線）。', UL_CHURN_BP / 100, UL_LIFE, UL_PB2), run: function (a) {
        side(a, 'ftc-ul-side', '解約率（チャーン）', ['<b>解約率（チャーン）</b>：アクティブ顧客のうち毎月やめる人の割合。', f('平均継続期間 = 1 ÷ {0}% = <b>{1} か月</b>。', UL_CHURN_BP / 100, UL_LIFE),
          '破線はまだアクティブな顧客だけを数えている。']);
        wires(a, UL_W, 'ftc-ul-line ftc-ul-curve'); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-side ftc-ul-dot ftc-ul-pb ftc-ul-dot2 ftc-ul-pb2 ' + UL_CHART);
      }, wait: 4400 },
      { line: ul.at('ltv'), say: f('<b>顧客生涯価値</b>（LTV）は、その継続期間の貢献利益の合計：{0} × {1} か月 = <b>{2}</b>。', yen(UL_CM), UL_LIFE, yen(UL_LTV)), run: function (a) {
        side(a, 'ftc-ul-side', '顧客生涯価値', [f('LTV = {0} ÷ {1}% = <b>{2}</b>。', num(UL_CM), UL_CHURN_BP / 100, yen(UL_LTV)),
          'この簡易式はお金の時間価値を無視している。財務チームは割り引くことが多い。']);
        wires(a, UL_W, 'ftc-ul-line ftc-ul-curve'); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-k2 ftc-ul-side ftc-ul-dot ftc-ul-pb ftc-ul-dot2 ftc-ul-pb2 ' + UL_CHART);
      }, wait: 4000 },
      { line: ul.at('ratio'), say: f('LTV は CAC の <b>{0} 倍</b>。投資家は 3 以上を求めることが多く、高すぎるなら成長への投資が少なすぎるのかもしれません。', UL_RATIO), run: function (a) {
        side(a, 'ftc-ul-side', 'LTV : CAC', [f('{0} ÷ {1} = <b>{2}</b>.', num(UL_LTV), num(UL_CAC), UL_RATIO), '1 未満：新規顧客ごとに価値を壊している。',
          '3 前後：多くの消費者向けアプリで健全。']);
        wires(a, UL_W, ''); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-k2 ftc-ul-side ftc-ul-ratio');
      }, wait: 4000 },
      { line: ul.at('h3', 'ch'), say: f('チャネル別に分けると様子が変わります：<b>SNS 広告</b>は 1 人 {0} かかり、その顧客は早く解約するので、比率はわずか <b>{1}×</b> です。', yen(ulCh[0].cac), num(ulCh[0].ratio, 1)), run: function (a) {
        side(a, 'ftc-ul-side', '合算は真実を隠す', [f('紹介：CAC {0}、解約は少なく、<b>{1}×</b>。', yen(ulCh[1].cac), num(ulCh[1].ratio, 1)),
          f('提携アプリ（組込型）：<b>{0}×</b>。', num(ulCh[2].ratio, 2)), '予算を赤のチャネルから緑のチャネルへ移す。']);
        wires(a, UL_W, ''); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-k2 ftc-ul-side ftc-ul-chh ftc-ul-ch0 ftc-ul-ch1 ftc-ul-ch2');
        a.flash('ftc-ul-ch0');
      }, wait: 4400 },
      { line: ul.at('tr'), say: 'よくある落とし穴：貢献利益でなく<b>収益</b>を使う、若いコホートから解約率を推測する、登録特典を CAC に入れ忘れる。', run: function (a) {
        side(a, 'ftc-ul-side', '正直に数える', ['月ごとの<b>コホート</b>を追う：3、6、12 か月後に何人がまだアクティブ？',
          '特典、紹介報酬、無料期間も CAC に含める。', '金利や価格が変わったら LTV を見直す。']);
        wires(a, UL_W, ''); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-k2 ftc-ul-side ftc-ul-chh ftc-ul-ch0 ftc-ul-ch1 ftc-ul-ch2');
      }, wait: 4200 },
      { line: ul.at('h1', 'pb', 'ltv'), say: '成長が価値を生むかは 3 つの数字でわかります：<b>CAC</b>、<b>回収期間</b>、<b>LTV</b>。それぞれチャネル別・コホート別に確かめます。', run: function (a) {
        side(a, 'ftc-ul-side', 'Tsubame をひとことで', [f('CAC {0} · 回収 {1}〜{2} か月 · LTV {3} · {4}×。', yen(UL_CAC), UL_PB, UL_PB2, yen(UL_LTV), UL_RATIO)]);
        wires(a, UL_W, 'ftc-ul-line ftc-ul-curve'); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-k2 ftc-ul-side ftc-ul-dot ftc-ul-pb ftc-ul-dot2 ftc-ul-pb2 ftc-ul-moral ' + UL_CHART);
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Take rate and the value chain ======================= */
  var tr = notes('take-rate-value-chain', [
    ['h1', '# テイクレート'],
    ['def', 'テイクレート = 自社の収益 ÷ 自社を通る取扱高'],
    ['b1', ''],
    ['h2', '# ¥10,000 のカード払い 1 回、組込型カード'],
    ['mdr', '加盟店が 3.0% の手数料を払う：¥300'],
    ['acq', 'アクワイアラーと処理会社 ¥70 · カードネットワーク ¥30'],
    ['ich', 'インターチェンジ ¥200 はカード発行側へ'],
    ['bank', '提携銀行（法的な発行者）が ¥40'],
    ['baas', 'BaaS プラットフォーム ¥50 · ブランドアプリ ¥110'],
    ['b2', ''],
    ['h3', '# 規模'],
    ['vol', '年 ¥120億 × 1.1% = ブランドに ¥1.32億'],
    ['oth', '融資マーケットプレイス 3.0% · 資産運用アプリ 年 0.9%']
  ]);
  var TR_PAY = 10000, TR_MDR_BP = 300;
  /* [who, ¥ of the fee, tone] */
  var TR_SPLIT = [['アクワイアラーと処理会社', 70, 'gray'], ['カードネットワーク', 30, 'purple'], ['提携銀行（発行者）', 40, 'amber'], ['BaaS プラットフォーム', 50, 'blue'], ['ブランドアプリ', 110, 'green']];
  var TR_FEE = TR_PAY * TR_MDR_BP / 10000, TR_ICH = TR_SPLIT[2][1] + TR_SPLIT[3][1] + TR_SPLIT[4][1];
  var TR_VOL = 12000; /* ¥ million a year through the brand's card */
  var trRev = function (k) { return TR_VOL * TR_SPLIT[k][1] / TR_PAY; };
  /* other models: [name, volume ¥ million, revenue ¥ million, note] */
  var TR_OTH = [['カードプログラム（ブランド）', TR_VOL, trRev(4), 'カード利用額に対して'], ['融資マーケットプレイス', 3000, 90, '仲介した融資額に対して'], ['資産運用アプリ', 20000, 180, '資産に対して、年間']];
  if (TR_FEE !== 300 || sum(TR_SPLIT.map(function (r) { return r[1]; })) !== TR_FEE || TR_ICH !== 200 || trRev(4) !== 132 || trRev(3) !== 60 || trRev(2) !== 48 ||
    TR_OTH[1][2] * 100 / TR_OTH[1][1] !== 3 || TR_OTH[2][2] * 100 / TR_OTH[2][1] !== 0.9) throw new Error('take-rate-value-chain: data');
  var TR_PX = 1.5, TR_BX = 20, TR_BY = 96;
  var trX = function (k) { return TR_BX + Math.round(sum(TR_SPLIT.slice(0, k).map(function (r) { return r[1]; })) * TR_PX); };
  var TR_SEG = ids('ftc-tr-s', 5), TR_ROW = ids('ftc-tr-r', 5), TR_K = ids('ftc-tr-k', 3);
  var TR_ALL = TR_SEG.concat(TR_ROW, TR_K, ['ftc-tr-pay', 'ftc-tr-fee', 'ftc-tr-ich', 'ftc-tr-side', 'ftc-tr-moral']);
  var TR_WIRES = ['ftc-tr-w0'];
  var trPct = function (v) { return (v * 100 / TR_PAY).toFixed(2) + '%'; };
  var trShow = function (n) { return TR_SEG.slice(0, n).concat(TR_ROW.slice(0, n)).join(' '); };
  var TR_BASE = 'ftc-tr-pay ftc-tr-fee ftc-tr-side';
  S.push({
    level: 'core', id: 'take-rate-value-chain', title: 'テイクレートとバリューチェーン', pillar: 'ビジネス', file: 'take-rate.md',
    tag: '支払いに関わる会社は、それぞれ取り分を取ります。<b>テイクレート</b>は、自社の取り分を取扱高に対する割合で表したものです。',
    code: tr.code,
    html:
      I('ftc-tr-pay', 20, 24, f('カード払い 1 回：<b>{0}</b>', yen(TR_PAY)), { w: 210, cls: 'ftk-tag blue hidden' }) +
      svg(wire('ftc-tr-w0', 'M 236 38 L 262 38', {})) +
      I('ftc-tr-fee', 268, 24, f('加盟店手数料：<b>{0}</b>（{1}%）', yen(TR_FEE), (TR_MDR_BP / 100).toFixed(1)), { w: 216, cls: 'ftk-tag amber hidden' }) +
      TR_SPLIT.map(function (r, k) { return I('ftc-tr-s' + k, trX(k), TR_BY, num(r[1]), { w: Math.round(r[1] * TR_PX), h: 44, cls: 'ftk-bar ' + r[2] + ' hidden' }); }).join('') +
      I('ftc-tr-ich', trX(2), TR_BY + 50, f('インターチェンジ {0}：発行側', yen(TR_ICH)), { w: Math.round(TR_ICH * TR_PX), cls: 'ftk-tag amber hidden' }) +
      TR_SPLIT.map(function (r, k) {
        return I('ftc-tr-r' + k, 20, 196 + k * 38, '<i></i><span>' + r[0] + '</span><b>' + yen(r[1]) + '</b><em>' + trPct(r[1]) + '</em>', { w: 464, h: 32, cls: 'ftk-row ' + r[2] + ' hidden' });
      }).join('') +
      TR_OTH.map(function (r, k) {
        return I('ftc-tr-k' + k, 20 + k * 158, 200, '<small>' + r[0] + '</small><b>' + num(r[2] * 100 / r[1], 1) + '%</b><i>' + r[3] + '</i><i>' +
          f('¥{1}M に対し ¥{0}M', num(r[2]), num(r[1])) + '</i>', { w: 148, cls: 'ftk-kpi ' + (k === 0 ? 'green' : 'purple') + ' hidden' });
      }).join('') +
      sideBox('ftc-tr-side') +
      moral('ftc-tr-moral', '各層は、負うリスクや仕事に対して報酬を得る'),
    steps: [
      { line: tr.at('h1', 'def', 'h2'), say: 'Mochi Market（架空のショッピングアプリ）の買い物客は、自社ブランドのカードで支払います。<b>¥10,000</b> の支払い 1 回を追い、誰が何を稼ぐか見ましょう。', run: function (a) {
        side(a, 'ftc-tr-side', 'チェーンにいるのは誰か', ['<b>Mochi Market</b>：顧客を持つブランドアプリ。', '<b>Kumo Rails</b>：BaaS プラットフォーム（架空）。',
          '<b>みなと銀行</b>：法的にカードを発行する提携銀行（架空）。']);
        wires(a, TR_WIRES, ''); paint(a, TR_ALL, 'ftc-tr-pay ftc-tr-side');
      }, wait: 4200 },
      { line: tr.at('mdr'), say: f('カードを受け付ける店は {0}% の<b>加盟店手数料</b>を払います：この支払いでは {1}。この手数料を全員で分け合います。', (TR_MDR_BP / 100).toFixed(1), yen(TR_FEE)), run: function (a) {
        side(a, 'ftc-tr-side', '分け合うパイ', ['買い物客は ¥10,000 を払い、店は ¥9,700 を受け取る。', '料率は業種、規模、国で異なる。これは一例。']);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE);
      }, wait: 3800 },
      { line: tr.at('acq'), say: f('最初に取り分を取るのは店の側：<b>アクワイアラー</b>と処理会社が {0}、<b>カードネットワーク</b>が {1} を取ります。', yen(TR_SPLIT[0][1]), yen(TR_SPLIT[1][1])), run: function (a) {
        side(a, 'ftc-tr-side', '加盟店側', ['<b>アクワイアラー</b>：店と契約し、売上を支払う。', '<b>ネットワーク</b>：カードブランドの決済網とルール。',
          'この側は「決済とカード」トラックで詳しく扱う。']);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE + ' ' + trShow(2));
      }, wait: 4000 },
      { line: tr.at('ich'), say: f('残りの <b>{0}</b> が<b>インターチェンジ</b>で、カードを発行した側に流れます。組込型金融では、その側は 3 社です。', yen(TR_ICH)), run: function (a) {
        side(a, 'ftc-tr-side', '発行側', ['インターチェンジは、カードのリスクとコストへの対価として発行者に払われる。', 'ここでは銀行、BaaS、ブランドが契約で分け合う。']);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE + ' ' + trShow(2) + ' ftc-tr-ich');
      }, wait: 4000 },
      { line: tr.at('bank'), say: f('<b>提携銀行</b>が法的な発行者です。免許、バランスシート、責任を負うコンプライアンスの対価として {0} を受け取ります。', yen(TR_SPLIT[2][1])), run: function (a) {
        side(a, 'ftc-tr-side', '提携銀行', ['顧客のお金を預かり、規制当局に責任を負う。', 'ブランドのプログラムを承認し、常に確認する。']);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE + ' ' + trShow(3) + ' ftc-tr-ich');
        a.flash('ftc-tr-s2');
      }, wait: 4000 },
      { line: tr.at('baas'), say: f('<b>BaaS プラットフォーム</b>は API、台帳、カード処理、プログラム管理の対価として {0} を取ります。', yen(TR_SPLIT[3][1])), run: function (a) {
        side(a, 'ftc-tr-side', 'BaaS プラットフォーム', ['1 回の接続で、ブランドは口座、カード、決済を使える。', '1 つの銀行で多くのブランドから稼ぐ、量のビジネス。']);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE + ' ' + trShow(4) + ' ftc-tr-ich');
        a.flash('ftc-tr-s3');
      }, wait: 3800 },
      { line: tr.at('baas', 'vol'), say: f('<b>ブランド</b>の取り分は {0}：テイクレートは <b>{1}</b>。年間カード利用額 {2} なら {3}百万円です。', yen(TR_SPLIT[4][1]), trPct(TR_SPLIT[4][1]), '¥' + num(TR_VOL / 1000) + '0億', num(trRev(4))), run: function (a) {
        side(a, 'ftc-tr-side', '年間、利用額 ¥120億のとき', [f('ブランド：{0}百万円。', num(trRev(4))), f('BaaS プラットフォーム：{0}百万円。', num(trRev(3))),
          f('提携銀行：{0}百万円。', num(trRev(2)))]);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE + ' ' + trShow(5) + ' ftc-tr-ich');
        a.flash('ftc-tr-s4');
      }, wait: 4400 },
      { line: tr.at('oth'), say: 'テイクレートはモデルで違います：融資マーケットプレイスは仲介した融資の <b>3%</b>、資産運用アプリは毎年資産の約 <b>0.9%</b>。', run: function (a) {
        side(a, 'ftc-tr-side', '同じもの同士で比べる', ['カードのテイクレートは支払い 1 回ごと。', '資産運用の手数料は同じお金に毎年かかる。',
          '取扱高が何か（利用額、融資、資産）を必ず言う。']);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE + ' ' + TR_SEG.join(' ') + ' ftc-tr-ich ' + TR_K.join(' '));
      }, wait: 4200 },
      { line: tr.at('h1', 'def'), say: '<b>顧客を持つ</b>層に価格決定力があり、<b>リスクとライセンス</b>を負う層はその対価を得ます。', run: function (a) {
        side(a, 'ftc-tr-side', 'どの取引でも問うこと', ['取扱高はいくらで、自社の取り分は？', 'その取り分のために、どのリスクを負う？',
          '誰が自社に取って代われるか、それはどれほど簡単か？']);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE + ' ' + trShow(5) + ' ftc-tr-ich ftc-tr-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fintech-business-models': {
      facts: [
        ['ネオバンク', 'アプリだけで顧客にサービスする銀行。自ら免許を持つか、提携銀行を通じて運営する'],
        ['組込型金融', '金融以外のブランドのアプリや決済画面の中で提供される金融商品'],
        ['BaaS（Banking as a Service）', '免許を持つ銀行のサービスを API にまとめて他社に提供する事業者'],
        ['BNPL', '今買って後で払う：購入を分割払いにする仕組み。主に加盟店手数料でまかなう'],
        ['ステーブルコイン', '安定した価値を保つよう設計されたデジタルトークン。通常は通貨建ての準備資産で裏付けられる']
      ],
      pitfalls: [
        'ライセンスを持つのが誰かを問わずに何でも「フィンテック」と呼ぶ。それがコスト、リスク、規制当局の相手を決める。',
        'ダウンロード数を顧客数と数える。収益を生むのはアクティブ利用者だけ。',
        '高金利の年を普通と考える：金利が下がると預金や準備資産の収入はすぐ減る。'
      ],
      uses: [
        '投資家はフィンテックをエンジン別に分ける：手数料型、残高型、与信型で評価が違う。',
        '小売やプラットフォームは、ウォレット、カード、後払いをアプリに加えるか判断する。',
        '銀行はネオバンクと競うか、その裏の提携銀行になるかを判断する。'
      ],
      interview: [
        { q: 'ネオバンクはどうやって稼ぐ？', a: '主にカード利用のインターチェンジ、預金利ざや、有料プランに、外貨などの手数料。利用者 1 人の稼ぎは小さいので、アクティブ利用者とメイン口座が必要です。' },
        { q: '融資プラットフォームと BNPL の違いは？', a: 'どちらも貸しますが、BNPL は短期・少額で購入に結びつき、主に加盟店手数料でまかないます。融資プラットフォームは借り手から金利と手数料を得ます。' }
      ]
    },
    'neobank-unit-revenue': {
      facts: [
        ['アクティブ利用者', '期間内に口座を使った顧客（例：今月 1 回以上支払った）'],
        ['メイン口座', '給与が振り込まれ、支出の大半が行われる口座'],
        ['インターチェンジ', 'カード払いのたびに、加盟店側からカード発行者へ払われる手数料'],
        ['預金利ざや', '顧客残高で得た利息から、顧客に払う利息を引いたもの'],
        ['提供コスト', '利用者ごとに増えるコスト：処理、KYC、サポート、クラウド、不正']
      ],
      pitfalls: [
        '登録者 1 人あたり（小さく見える）や有料会員 1 人あたり（大きく見えすぎる）で収益を報告する。アクティブ利用者で数え、そう明記する。',
        '固定費を無視する：1 人あたり貢献利益がプラスでも、会社が黒字とは限らない。',
        '今の金利で計画を立てる。預金利ざやが下がる場合も試算する。'
      ],
      uses: [
        '取締役会資料では、アクティブ利用者 1 人あたりの収益とコストを毎月示す。',
        'プロダクトチームは、給与受取や公共料金の支払いなど、メイン口座化を進める機能を選ぶ。',
        '提携銀行との交渉は、インターチェンジと預金利ざやの配分が中心。'
      ],
      interview: [
        { q: '1 人あたり貢献利益はプラスなのに、ネオバンクが赤字なのはなぜ？', a: '人件費、技術チーム、ブランド費用などの固定費が貢献利益の合計より大きいからです。損益分岐を超えるには、アクティブ利用者を増やすか固定費を下げます。' },
        { q: 'ネオバンクが給与振込をそれほど重視するのはなぜ？', a: '給与が入るとメイン口座になります：残高が増え、カード利用が増え、解約が減り、1 人あたり収益が上がります。' }
      ]
    },
    'cac-ltv-payback': {
      facts: [
        ['CAC', '顧客獲得コスト：顧客獲得の支出総額 ÷ 新規アクティブ顧客数'],
        ['ARPU', '利用者 1 人あたりの平均収益。通常は月あたり'],
        ['解約率（チャーン）', '期間中にアクティブでなくなった顧客の割合'],
        ['LTV', '顧客生涯価値：顧客が想定継続期間にもたらす貢献利益'],
        ['投資回収期間', '顧客の貢献利益が CAC を回収するまでの月数']
      ],
      pitfalls: [
        '貢献利益でなく収益から LTV を計算する。数倍に膨らむこともある。',
        '登録特典や紹介報酬を CAC から外す。',
        '合算の CAC を信じる：高いチャネルが安いチャネルの陰に隠れる。'
      ],
      uses: [
        'グロースチームは LTV : CAC を見て、毎月チャネル間で予算を動かす。',
        '投資家は成長に資金を出す前に、コホート表と回収期間を求める。',
        '価格チームは新しいプランが ARPU と解約率をどう変えるか試す。'
      ],
      interview: [
        { q: 'CAC ¥2,400、月の貢献利益 ¥300、解約率 2%。回収期間と LTV は？', a: '回収期間は 2,400 ÷ 300 = 8 か月（解約込みで約 9 か月）。LTV は 300 ÷ 0.02 = ¥15,000 なので、LTV : CAC は 6.25 です。' },
        { q: 'LTV : CAC が高すぎると警告になりうるのはなぜ？', a: '成長への投資が足りないか、若いコホートから LTV を高く見積もりすぎている可能性があるからです。' }
      ]
    },
    'take-rate-value-chain': {
      facts: [
        ['テイクレート', '収益 ÷ 事業を通る取扱高（支払い、融資、資産）'],
        ['加盟店手数料率（MDR）', '店がカードを受け付けるために払う手数料。支払額に対する割合'],
        ['インターチェンジ', '加盟店手数料のうち、カード発行側に渡る部分'],
        ['イシュアー / アクワイアラー', 'イシュアー：カード会員側の銀行。アクワイアラー：店側の会社'],
        ['収益分配', 'ブランド、BaaS 事業者、銀行の間で収入を分ける契約']
      ],
      pitfalls: [
        '毎年かかる資産運用手数料と、1 回限りのカード手数料を同じテイクレートとして比べる。',
        '提携銀行が条件を変えたり、プログラムを終えたりできることを忘れる。',
        'ブランドのインターチェンジの取り分より大きなカード特典を約束する。'
      ],
      uses: [
        'ブランドは BaaS 事業者と契約する前に、提携カードや口座の稼ぎを試算する。',
        'BaaS 事業者は口座ごと、カードごと、インターチェンジの分配で料金を決める。',
        'アナリストはテイクレートと取扱高の伸びでマーケットプレイスを比べる。'
      ],
      interview: [
        { q: 'テイクレートとは何で、なぜ重要？', a: '事業が収益として受け取る取扱高の割合です。取扱高と合わせれば収益がわかり、誰が取り分を上げられるかという価格決定力も示します。' },
        { q: '組込型カードのプログラムで、インターチェンジを分け合うのは誰？', a: '法的にカードを発行する提携銀行、BaaS またはプログラムマネージャー、そしてブランドで、それぞれの契約に従います。' }
      ]
    }
  });
})();
