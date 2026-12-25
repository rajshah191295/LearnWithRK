/* Asset & Wealth Management track: Foundations lessons (level 'core').
 * Who does what in the investment value chain, how asset managers earn (AUM × fee), and how a fund's NAV is struck.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate.
 * People, companies and figures are fictional examples. General education about the industry, not investment advice.
 * CSS: core.css (shared kit classes awm-, this level's ids and classes awc-). */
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
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="awm-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral awm-moral hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="awm-jp">' + j + '</span> <span class="awm-ro">' + r + '</span>' + (e ? ' <span class="awm-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('wealth-management ' + name + ': notes key not found: ' + arguments[k]);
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
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. The investment value chain ======================= */
  /* one investor puts ¥1,000,000 into an investment trust with a 1.10% ongoing fee and a 2.2% sales charge */
  var VC_INV = 1000000;
  var VC_SPLIT = [['運用会社', 55], ['販売会社', 50], ['受託銀行', 5]];   /* basis points a year */
  var VC_BP = sum(VC_SPLIT.map(function (r) { return r[1]; }));
  var vcYen = function (bp) { return VC_INV * bp / 10000; };
  var VC_FEE = vcYen(VC_BP), VC_SALES_BP = 220, VC_SALES = vcYen(VC_SALES_BP);
  if (VC_BP !== 110 || VC_FEE !== 11000 || vcYen(55) !== 5500 || vcYen(50) !== 5000 || vcYen(5) !== 500 || VC_SALES !== 22000) throw new Error('awm-value-chain: data');
  var vc = notes('awm-value-chain', [
    ['h1', '# 投資のバリューチェーン'],
    ['inv', '投資家：家計、年金基金、保険会社'],
    ['dis', '販売会社とアドバイザー：銀行、証券会社、オンラインのプラットフォーム'],
    ['mgr', '運用会社：ファンドを設計し運用する'],
    ['mkt', '市場：株式、債券、その他の資産'],
    ['b1', ''],
    ['h2', '# ファンドを支えるサービス提供者'],
    ['cus', 'カストディアン / 受託者：資産を安全に保管する'],
    ['ta', '名義書換代理人：受益者の名簿を管理する'],
    ['fa', 'ファンド会計：毎日ファンドを評価する'],
    ['b2', ''],
    ['h3', '# 誰がいくら受け取るか（例のファンド）'],
    ['fee1', f('信託報酬は年{0}%、3者で分ける', (VC_BP / 100).toFixed(2))],
    ['fee2', f('運用会社{0}% · 販売会社{1}% · 受託会社{2}%', (VC_SPLIT[0][1] / 100).toFixed(2), (VC_SPLIT[1][1] / 100).toFixed(2), (VC_SPLIT[2][1] / 100).toFixed(2))],
    ['fee3', f('一部の販売会社は1回限りの販売手数料を加える（ここでは{0}%）', (VC_SALES_BP / 100).toFixed(1))],
    ['b3', ''],
    ['h4', '# 覚えておくこと'],
    ['r1', 'アセットマネージャー：お金を運用する'],
    ['r2', 'ウェルスマネージャー：人を見る'],
    ['b4', ''],
    ['jp', '# 委託会社 · 販売会社 · 受託会社 · 信託報酬']
  ]);
  var VC_BOX = [['投資家', '家計 · 年金', 'green'], ['販売会社', '銀行 · 証券会社 · アドバイザー', 'blue'], ['運用会社', 'ファンドを運用', 'purple'],
    ['市場', '株式 · 債券', 'gray']];
  var VC_X = function (k) { return 10 + k * 122; };
  var VC_B = ids('awc-vc-b', 4), VC_W = ids('awc-vc-w', 3), VC_S = ids('awc-vc-s', 3);
  var VC_FEES = 'awc-vc-f0 awc-vc-f1 awc-vc-f2 awc-vc-f3';
  var VC_ALL = VC_B.concat(VC_S, ['awc-vc-reg', 'awc-vc-f0', 'awc-vc-f1', 'awc-vc-f2', 'awc-vc-f3', 'awc-vc-sc', 'awc-vc-side', 'awc-vc-moral']);
  var VC_SV = [['カストディアン / 受託者', '資産を保管'], ['名義書換代理人', '受益者名簿'], ['ファンド会計', '毎日ファンドを評価']];
  S.push({
    level: 'core', id: 'awm-value-chain', title: '誰が何をするか：投資のバリューチェーン', pillar: 'ビジネス', file: 'value-chain.md',
    tag: 'お金は<b>投資家</b>から<b>販売会社</b>を通って<b>運用会社</b>へ、そして市場へと流れます。各段階が小さく安定した手数料を受け取ります。',
    code: vc.code,
    html: svg(range(3).map(function (k) { var x = VC_X(k) + 104; return wire('awc-vc-w' + k, 'M ' + x + ' 98 L ' + (x + 17) + ' 98', {}); }).join('')) +
      VC_BOX.map(function (r, k) {
        return I('awc-vc-b' + k, VC_X(k), 56, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 104, h: 84, cls: 'awm-box ' + r[2] + ' hidden' });
      }).join('') +
      I('awc-vc-f0', VC_X(0), 148, '', { w: 104, cls: 'awm-tag green awc-fee hidden' }) +
      I('awc-vc-f1', VC_X(1), 148, '', { w: 104, cls: 'awm-tag blue awc-fee hidden' }) +
      I('awc-vc-f2', VC_X(2), 148, '', { w: 104, cls: 'awm-tag purple awc-fee hidden' }) +
      I('awc-vc-sc', VC_X(1) - 20, 184, f('+ ¥{0}（1回）', num(VC_SALES)), { w: 144, cls: 'awm-tag amber awc-fee hidden' }) +
      I('awc-vc-reg', 10, 222, '<div class="awm-region-l">サービス提供者</div>', { w: 470, h: 136, cls: 'awm-region hidden' }) +
      VC_SV.map(function (r, k) {
        return I('awc-vc-s' + k, 22 + k * 152, 250, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 142, h: 66, cls: 'awm-box amber hidden' });
      }).join('') +
      I('awc-vc-f3', 22, 324, '', { w: 142, cls: 'awm-tag amber awc-fee hidden' }) +
      I('awc-vc-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awc-vc-moral', 0, 404, 800, 'アセットマネージャーはお金を運用し、ウェルスマネージャーは人を見る'),
    steps: [
      { line: vc.at('h1', 'inv'), say: '始まりは<b>投資家</b>です。将来のために貯める家族や、年金基金・保険会社などの大きな機関です。', run: function (a) {
        a.text('awc-vc-side', hd('投資家') + li('<b>個人</b>：個人や家族。一度に数十万円程度のことが多い。') +
          li('<b>機関</b>：年金基金、保険会社、大学。数十億円単位で投資し、手数料を交渉します。') +
          li('日本の家計は今も金融資産の約半分を現金・預金で持っています。'));
        paint(a, VC_ALL, 'awc-vc-b0 awc-vc-side');
        wires(a, VC_W, '');
        mark(a, VC_B, ['awc-vc-b0'], 'awm-on');
      }, wait: 3800 },
      { line: vc.at('dis'), say: '個人のお金の多くは<b>販売会社</b>を通じて入ってきます。銀行の支店、証券会社、オンラインのプラットフォーム、ファイナンシャルアドバイザーです。', run: function (a) {
        a.text('awc-vc-side', hd('販売会社') + li('<b>顧客との関係</b>を持ちます：口座開設、商品説明、注文の受付。') +
          li('日本では、銀行、証券会社、ネット証券のどれもが投資信託を販売しています。'));
        paint(a, VC_ALL, 'awc-vc-b0 awc-vc-b1 awc-vc-side');
        wires(a, VC_W, 'awc-vc-w0');
        mark(a, VC_B, ['awc-vc-b1'], 'awm-on');
        a.send('awc-vc-b0', 'awc-vc-b1', '¥');
      }, wait: 3600 },
      { line: vc.at('mgr'), say: 'お金は<b>運用会社</b>が運用する<b>ファンド</b>にまとめられます。そのポートフォリオマネージャーが何を売買するかを決めます。', run: function (a) {
        a.text('awc-vc-side', hd('運用会社') + li('ファンドを設計し、調査を行い、ポートフォリオを組み、売買します。') +
          li('ふつうは最終投資家と直接会わず、販売会社<b>を通じて</b>販売します。') +
          li('ファンド自体は、法的に運用会社自身のお金とは別の器です。'));
        paint(a, VC_ALL, 'awc-vc-b0 awc-vc-b1 awc-vc-b2 awc-vc-side');
        wires(a, VC_W, 'awc-vc-w0 awc-vc-w1');
        mark(a, VC_B, ['awc-vc-b2'], 'awm-on');
        a.send('awc-vc-b1', 'awc-vc-b2', '¥');
      }, wait: 3800 },
      { line: vc.at('mkt'), say: 'ファンドは市場で<b>株式や債券</b>などの資産を買います。投資家が持つのはファンドの受益権（口数）で、株式そのものではありません。', run: function (a) {
        a.text('awc-vc-side', hd('市場へ') + li('売買は証券会社を通じて行われます。証券の売買はキャピタルマーケットの世界です。') +
          li('利益も損失も、運用会社ではなく<b>投資家</b>のものです。'));
        paint(a, VC_ALL, VC_B.join(' ') + ' awc-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_B, ['awc-vc-b3'], 'awm-on');
        a.send('awc-vc-b2', 'awc-vc-b3', '¥');
      }, wait: 3600 },
      { line: vc.at('h2', 'cus', 'ta', 'fa'), say: 'すべてのファンドの裏には<b>サービス提供者</b>がいます。カストディアンが資産を保管し、名義書換代理人が名簿を管理し、ファンド会計がファンドを評価します。', run: function (a) {
        a.text('awc-vc-side', hd('なぜ分けるのか？') + li('運用会社は判断しますが、資産を<b>保有しません</b>。運用会社が破綻しても、ファンドの資産はカストディアンのもとで守られます。') +
          li('独立した記録があると、不正や誤りを見つけやすくなります。'));
        paint(a, VC_ALL, VC_B.join(' ') + ' awc-vc-reg ' + VC_S.join(' ') + ' awc-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_B, [], 'awm-on');
      }, wait: 4000 },
      { line: vc.at('h3', 'fee1', 'fee2'), say: f('この投資家は¥{0}を投資します。年{1}%の<b>信託報酬</b>は年¥{2}で、運用会社、販売会社、受託会社で分けます。', num(VC_INV), (VC_BP / 100).toFixed(2), num(VC_FEE)), run: function (a) {
        a.text('awc-vc-f0', f('年¥{0}を支払う', num(VC_FEE)));
        a.text('awc-vc-f1', f('¥{0}', num(vcYen(VC_SPLIT[1][1]))));
        a.text('awc-vc-f2', f('¥{0}', num(vcYen(VC_SPLIT[0][1]))));
        a.text('awc-vc-f3', f('受託会社 ¥{0}', num(vcYen(VC_SPLIT[2][1]))));
        a.text('awc-vc-side', hd(f('年¥{0}', num(VC_FEE))) + li(f('運用会社 {0}% = <b>¥{1}</b>', (VC_SPLIT[0][1] / 100).toFixed(2), num(vcYen(VC_SPLIT[0][1])))) +
          li(f('販売会社 {0}% = <b>¥{1}</b>、継続的なサービスの対価', (VC_SPLIT[1][1] / 100).toFixed(2), num(vcYen(VC_SPLIT[1][1])))) +
          li(f('受託会社 {0}% = <b>¥{1}</b>、資産保管の対価', (VC_SPLIT[2][1] / 100).toFixed(2), num(vcYen(VC_SPLIT[2][1])))) +
          li('ファンドから毎日少しずつ差し引かれるので、投資家が請求書を見ることはありません。'));
        paint(a, VC_ALL, VC_B.join(' ') + ' awc-vc-reg ' + VC_S.join(' ') + ' ' + VC_FEES + ' awc-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_B, [], 'awm-on');
        a.flash(VC_FEES);
      }, wait: 4400 },
      { line: vc.at('fee3'), say: f('一部の販売会社は1回限りの<b>販売手数料</b>も取ります。ここでは{0}%、初日に¥{1}です。販売手数料のないファンドは<b>ノーロード</b>と呼ばれます。', (VC_SALES_BP / 100).toFixed(1), num(VC_SALES)), run: function (a) {
        a.text('awc-vc-side', hd('2種類の手数料') + li('<b>継続的</b>：保有している限り、毎年、金額に対する%。') +
          li('<b>1回限り</b>：購入のたびに%。保有ではなく販売に報いるため、規制当局が注視しています。'));
        paint(a, VC_ALL, VC_B.join(' ') + ' awc-vc-reg ' + VC_S.join(' ') + ' ' + VC_FEES + ' awc-vc-sc awc-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_B, ['awc-vc-b1'], 'awm-on');
        a.flash('awc-vc-sc');
      }, wait: 4000 },
      { line: vc.at('h4', 'r1', 'r2'), say: '<b>アセットマネージャー</b>は何千人もの投資家向けに商品を運用します。<b>ウェルスマネージャー</b>は1人の顧客や1つの家族の資産全体を担当します。', run: function (a) {
        a.text('awc-vc-side', hd('アセット vs ウェルスマネージャー') + li('<b>アセットマネージャー</b>：商品中心。自社ファンドのAUM × 手数料で稼ぐ。') +
          li('<b>ウェルスマネージャー</b>：顧客中心。目標、税金、相続を計画し、多くの運用会社の商品から選ぶ。') +
          li('ウェルスマネージャーは顧客資産に対する助言料、手数料、またはその両方で稼ぎます。'));
        paint(a, VC_ALL, VC_B.join(' ') + ' awc-vc-reg ' + VC_S.join(' ') + ' ' + VC_FEES + ' awc-vc-sc awc-vc-side');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_B, ['awc-vc-b1', 'awc-vc-b2'], 'awm-on');
      }, wait: 4200 },
      { line: vc.at('jp'), say: '日本の投資信託では、同じ役割に法律上の名前があります。<b>委託会社</b>が運用し、<b>販売会社</b>が販売し、信託銀行である<b>受託会社</b>が資産を保管します。', run: function (a) {
        a.text('awc-vc-side', hd('日本語では') + li(jp('投資信託', 'toushi shintaku', 'investment trust')) + li(jp('委託会社', 'itaku gaisha', 'the manager')) +
          li(jp('販売会社', 'hanbai gaisha', 'the distributor')) + li(jp('受託会社', 'jutaku gaisha', 'the trustee')) + li(jp('信託報酬', 'shintaku houshuu', 'ongoing fee')));
        paint(a, VC_ALL, VC_B.join(' ') + ' awc-vc-reg ' + VC_S.join(' ') + ' ' + VC_FEES + ' awc-vc-sc awc-vc-side awc-vc-moral');
        wires(a, VC_W, VC_W.join(' '));
        mark(a, VC_B, [], 'awm-on');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. AUM × fee ======================= */
  /* Hoshizora Asset Management (fictional): [product, tone]; fees in bp; AUM in ¥ bn for three cases */
  var AF_P = [['アクティブ日本株', 'purple'], ['アクティブ海外債券', 'blue'], ['インデックスファンド', 'green'], ['バランスファンド', 'amber']];
  var AF_BP = [80, 40, 10, 60];
  var AF_A = [[400, 300, 800, 500], [320, 240, 640, 400], [320, 315, 1040, 525]];   /* year 1 · after a 20% fall · year 2 */
  var AF_COST = 5000;   /* ¥ million a year */
  var afRev = function (ph, k) { var v = AF_A[ph][k] * AF_BP[k]; if (v % 10) throw new Error('aum-times-fee: not whole millions'); return v / 10; };   /* ¥ m */
  var afAum = function (ph) { return sum(AF_A[ph]); };
  var afTot = function (ph) { return sum(range(4).map(function (k) { return afRev(ph, k); })); };
  var afYld = function (ph) { return (afTot(ph) * 10 / afAum(ph)).toFixed(1); };   /* bp */
  var afPro = function (ph) { return afTot(ph) - AF_COST; };
  var afMar = function (ph) { return Math.round(100 * afPro(ph) / afTot(ph)); };
  var AF_MKT = afAum(0) * 5 / 100, AF_FLOW = [-100, 0, 200, 0];
  var AF_NET = sum(AF_FLOW);
  var AF_ORG = Math.round(100 * AF_NET / afAum(0));
  var AF_PDROP = Math.round(100 * (afPro(0) - afPro(1)) / afPro(0));
  var AF_RCHG = (100 * (afTot(2) - afTot(0)) / afTot(0)).toFixed(1);
  range(4).forEach(function (k) { if (AF_A[2][k] !== AF_A[0][k] * 105 / 100 + AF_FLOW[k] || AF_A[1][k] !== AF_A[0][k] * 80 / 100) throw new Error('aum-times-fee: cases'); });
  if (afAum(0) !== 2000 || afTot(0) !== 8200 || afYld(0) !== '41.0' || afPro(0) !== 3200 || afMar(0) !== 39 ||
    afAum(1) !== 1600 || afTot(1) !== 6560 || afPro(1) !== 1560 || AF_PDROP !== 51 ||
    afAum(2) !== 2200 || afTot(2) !== 8010 || afYld(2) !== '36.4' || afMar(2) !== 38 || AF_MKT !== 100 || AF_NET !== 100 || AF_ORG !== 5 || AF_RCHG !== '-2.3') throw new Error('aum-times-fee: data');
  var af = notes('aum-times-fee', [
    ['h1', '# 収益のエンジン'],
    ['eq', '収益 = AUM × 手数料率'],
    ['aum', 'AUM：運用資産残高。ファンドの中のお金'],
    ['b1', ''],
    ['h2', '# ホシゾラ・アセットマネジメント（架空）'],
    ['mix', f('4つの商品ラインでAUM ¥{0} bn', num(afAum(0)))],
    ['fee', '手数料：アクティブ株式0.80% · 債券0.40% · インデックス0.10% · バランス0.60%'],
    ['rev', f('収益¥{0} m · コスト¥{1} m · 利益率{2}%', num(afTot(0)), num(AF_COST), afMar(0))],
    ['b2', ''],
    ['h3', '# AUMを動かす2つの要因'],
    ['mk', '市場：価格は上がり下がりする'],
    ['fl', '純資金流出入：入ってくる新しいお金から出ていくお金を引いたもの'],
    ['b3', ''],
    ['h4', '# KPI'],
    ['k1', '収益利回り = 収益 ÷ 平均AUM（bp）'],
    ['k2', 'オーガニック成長率 = 純資金流出入 ÷ 期初AUM'],
    ['k3', '営業利益率 = 利益 ÷ 収益'],
    ['b4', ''],
    ['jp', '# 運用資産残高 · 資金流出入 · 信託報酬率']
  ]);
  var AF_LX = 0, AF_BX = 160, AF_RX = 326, AF_Y = function (k) { return 64 + k * 46; };
  var AF_PXA = 0.15, AF_PXR = 0.045;
  var AF_L = ids('awc-af-l', 4), AF_AB = ids('awc-af-a', 4), AF_RB = ids('awc-af-r', 4);
  var AF_ALL = AF_L.concat(AF_AB, AF_RB, ['awc-af-ha', 'awc-af-hr', 'awc-af-tot', 'awc-af-k0', 'awc-af-k1', 'awc-af-k2', 'awc-af-fl', 'awc-af-side', 'awc-af-moral']);
  var AF_AUMS = AF_L.concat(AF_AB).join(' ') + ' awc-af-ha';
  var AF_REVS = AF_RB.join(' ') + ' awc-af-hr awc-af-tot';
  var AF_KPIS = 'awc-af-k0 awc-af-k1 awc-af-k2';
  /* set bars, totals and KPI tiles for case ph (0 = year 1, 1 = after a 20% fall, 2 = year 2) */
  var afPaint = function (a, ph, fees) {
    range(4).forEach(function (k) {
      a.text('awc-af-l' + k, '<span>' + AF_P[k][0] + '</span>' + (fees ? '<small>' + f('手数料 {0}%', (AF_BP[k] / 100).toFixed(2)) + '</small>' : ''));
      a.css('awc-af-a' + k, 'width', Math.round(AF_A[ph][k] * AF_PXA) + 'px');
      a.text('awc-af-a' + k, '<span>' + num(AF_A[ph][k]) + '</span>');
      a.css('awc-af-r' + k, 'width', Math.max(44, Math.round(afRev(ph, k) * AF_PXR)) + 'px');
      a.text('awc-af-r' + k, '<span>' + num(afRev(ph, k)) + '</span>');
    });
    a.text('awc-af-tot', f('AUM ¥{0} bn · 収益 年¥{1} m', num(afAum(ph)), num(afTot(ph))));
    a.text('awc-af-k0', '<small>収益利回り</small><b>' + f('{0} bp', afYld(ph)) + '</b><i>' + f('{0} ÷ {1}', num(afTot(ph)), num(afAum(ph))) + '</i>');
    a.text('awc-af-k1', '<small>営業利益</small><b>' + f('¥{0} m', num(afPro(ph))) + '</b><i>' + f('{0} − {1}', num(afTot(ph)), num(AF_COST)) + '</i>');
    a.text('awc-af-k2', '<small>営業利益率</small><b>' + afMar(ph) + '%</b><i>' + f('{0} ÷ {1}', num(afPro(ph)), num(afTot(ph))) + '</i>');
  };
  S.push({
    level: 'core', id: 'aum-times-fee', title: 'AUM × 手数料：運用会社の稼ぎ方', pillar: 'ビジネス', file: 'aum-fee.md',
    tag: '運用会社の収益は<b>AUM × 手数料率</b>です。新規販売と同じくらい、市場と商品構成がそれを動かします。',
    code: af.code,
    html:
      I('awc-af-ha', AF_BX, 30, 'AUM · ¥ bn', { w: 150, cls: 'awm-cap hidden' }) +
      I('awc-af-hr', AF_RX, 30, '収益 · 年¥ m', { w: 170, cls: 'awm-cap hidden' }) +
      AF_P.map(function (r, k) {
        return I('awc-af-l' + k, AF_LX, AF_Y(k), '', { w: 150, h: 38, cls: 'awm-blab awc-plab hidden' }) +
          I('awc-af-a' + k, AF_BX, AF_Y(k) + 4, '', { w: 60, h: 30, cls: 'awm-bar ' + r[1] + ' hidden' }) +
          I('awc-af-r' + k, AF_RX, AF_Y(k) + 4, '', { w: 60, h: 30, cls: 'awm-bar ' + r[1] + ' hidden' });
      }).join('') +
      I('awc-af-tot', 10, 250, '', { w: 470, cls: 'awm-tag purple hidden' }) +
      I('awc-af-fl', 10, 250, f('2年目：市場+5%（+{0}）· 純流入+{1}：インデックス+{2}、アクティブ株式{3}', AF_MKT, AF_NET, AF_FLOW[2], AF_FLOW[0]), { w: 470, cls: 'awm-tag green hidden' }) +
      I('awc-af-k0', 10, 296, '', { w: 148, cls: 'awm-kpi blue hidden' }) +
      I('awc-af-k1', 171, 296, '', { w: 148, cls: 'awm-kpi green hidden' }) +
      I('awc-af-k2', 332, 296, '', { w: 148, cls: 'awm-kpi purple hidden' }) +
      I('awc-af-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awc-af-moral', 0, 404, 800, '収益 = AUM × 手数料：規模だけでなく構成を見る'),
    steps: [
      { line: af.at('h1', 'eq', 'aum'), say: f('ホシゾラ・アセットマネジメントは4つの商品ラインで<b>¥{0} bn</b>を運用しています。この資金の山が<b>AUM</b>です。', num(afAum(0))), run: function (a) {
        afPaint(a, 0, false);
        a.text('awc-af-side', hd('AUM') + li('<b>運用資産残高</b>：運用会社のファンドや一任契約に入っているすべての時価。') +
          li('業界が運用会社を順位づける、ただ1つの数字です。'));
        paint(a, AF_ALL, AF_AUMS + ' awc-af-side');
      }, wait: 3800 },
      { line: af.at('mix', 'fee'), say: '商品ごとに<b>手数料率</b>が違います。調査やポートフォリオマネージャーにお金がかかるアクティブファンドが最も高く、インデックスファンドが最も低いです。', run: function (a) {
        afPaint(a, 0, true);
        a.text('awc-af-side', hd('手数料率') + li('資産に対する年率%、または<b>ベーシスポイント</b>で示します：1 bp = 0.01%。') +
          li('<b>アクティブ</b>：市場に勝とうとする。<b>インデックス</b>：市場を安く複製する。') +
          li('大口の機関投資家は、同じ戦略でも個人よりずっと低い手数料を払います。'));
        paint(a, AF_ALL, AF_AUMS + ' awc-af-side');
        a.flash(AF_L.join(' '));
      }, wait: 4000 },
      { line: af.at('eq', 'rev'), say: f('AUM × 手数料が収益になります。インデックスファンドは最大のラインですが、収益は¥{0} mだけです。アクティブ株式は半分の資金で¥{1} mを稼ぎます。', num(afRev(0, 2)), num(afRev(0, 0))), run: function (a) {
        afPaint(a, 0, true);
        a.text('awc-af-side', hd(f('収益 ¥{0} m', num(afTot(0)))) + li(f('アクティブ株式：{0} × 0.80% = <b>{1}</b>', AF_A[0][0], num(afRev(0, 0)))) +
          li(f('インデックス：{0} × 0.10% = <b>{1}</b>', AF_A[0][2], num(afRev(0, 2)))) + li('¥1 bn × 0.10% = ¥1 m なので、¥ bn × bp ÷ 10 = ¥ m。'));
        paint(a, AF_ALL, AF_AUMS + ' ' + AF_REVS + ' awc-af-side');
        a.flash(AF_RB.join(' '));
      }, wait: 4200 },
      { line: af.at('rev', 'k1', 'k3'), say: f('¥{1} bnで収益¥{0} mは、<b>収益利回り</b>{2} bpです。コスト¥{3} mを引くと、利益率は<b>{4}%</b>です。', num(afTot(0)), num(afAum(0)), afYld(0), num(AF_COST), afMar(0)), run: function (a) {
        afPaint(a, 0, true);
        a.text('awc-af-side', hd('コスト') + li('主に人件費（ポートフォリオマネージャー、アナリスト、営業）とシステム・データです。') +
          li('コストは市場が動いてもほとんど変わりません。大部分が<b>固定費</b>です。'));
        paint(a, AF_ALL, AF_AUMS + ' ' + AF_REVS + ' ' + AF_KPIS + ' awc-af-side');
      }, wait: 4000 },
      { line: af.at('h3', 'mk'), say: f('次に市場が<b>20%</b>下がります。AUMは¥{0} bn、収益は¥{1} mに減りますが、コストは変わらず、利益は<b>{2}%</b>減ります。', num(afAum(1)), num(afTot(1)), AF_PDROP), run: function (a) {
        afPaint(a, 1, true);
        a.text('awc-af-side', hd('営業レバレッジ') + li('収益は市場とともに下がり、コストは下がらないので、利益はAUMよりずっと大きく振れます。') +
          li('顧客が1人も離れなくても、運用会社の業績は市場に左右されます。'));
        paint(a, AF_ALL, AF_AUMS + ' ' + AF_REVS + ' ' + AF_KPIS + ' awc-af-side');
        tone(a, 'awc-af-k1', 'red');
        a.flash('awc-af-k1');
      }, wait: 4200 },
      { line: af.at('mk', 'fl'), say: f('別の2年目：市場は5%上昇し、純流入は+¥{0} bn。しかし新しいお金は<b>インデックスファンド</b>に向かい、アクティブ株式からは¥{1} bnが流出します。', AF_NET, -AF_FLOW[0]), run: function (a) {
        afPaint(a, 2, true);
        a.text('awc-af-side', hd('資金フロー') + li('<b>純資金流出入</b> = 購入 − 解約。顧客がまだ選んでくれているかを示します。') +
          li(f('<b>オーガニック成長率</b> = {0} ÷ {1} = <b>{2}%</b>。', AF_NET, num(afAum(0)), AF_ORG)));
        tone(a, 'awc-af-k1', 'green');
        paint(a, AF_ALL, AF_AUMS + ' awc-af-fl awc-af-side');
        a.flash('awc-af-a0 awc-af-a2');
      }, wait: 4200 },
      { line: af.at('rev', 'k1'), say: f('AUMは10%増えて¥{0} bnですが、収益は¥{1} mに<b>減ります</b>（{2}%）。利回りは{3}から{4} bpへ下がります。これが<b>手数料の低下圧力</b>です。', num(afAum(2)), num(afTot(2)), AF_RCHG, afYld(0), afYld(2)), run: function (a) {
        afPaint(a, 2, true);
        a.text('awc-af-side', hd('手数料の低下圧力') + li('世界でも日本でも、お金はアクティブから低コストのインデックスファンドへ移り続けています。') +
          li('運用会社は、規模、コスト削減、今もプレミアムを取れる商品で対応します。'));
        tone(a, 'awc-af-k1', 'green');
        paint(a, AF_ALL, AF_AUMS + ' ' + AF_REVS + ' ' + AF_KPIS + ' awc-af-side');
        a.flash('awc-af-k0');
      }, wait: 4400 },
      { line: af.at('h4', 'k1', 'k2', 'k3'), say: 'ウェルスマネージャーや販売会社も、<b>顧客資産</b>で同じ計算をします。助言料またはファンド手数料の取り分、そして販売手数料です。', run: function (a) {
        afPaint(a, 2, true);
        a.text('awc-af-side', hd('同じエンジン、別のプレーヤー') + li('<b>ウェルスマネージャー</b>：顧客資産 × 助言料。') +
          li('<b>販売会社</b>：販売手数料 + 信託報酬の取り分。') +
          li('<b>プラットフォーム</b>：非常に大きな金額に小さな手数料。'));
        tone(a, 'awc-af-k1', 'green');
        paint(a, AF_ALL, AF_AUMS + ' ' + AF_REVS + ' ' + AF_KPIS + ' awc-af-side');
      }, wait: 4000 },
      { line: af.at('jp'), say: '日本のレポートでは、AUMは<b>運用資産残高</b>、純資金流出入は<b>資金流出入</b>、ファンドの信託報酬の率は<b>信託報酬率</b>です。', run: function (a) {
        afPaint(a, 2, true);
        a.text('awc-af-side', hd('日本語では') + li(jp('運用資産残高', 'unyou shisan zandaka', 'AUM')) + li(jp('資金流出入', 'shikin ryuushutsunyuu', 'net flows')) +
          li(jp('信託報酬率', 'shintaku houshuu ritsu', 'fee rate')));
        tone(a, 'awc-af-k1', 'green');
        paint(a, AF_ALL, AF_AUMS + ' ' + AF_REVS + ' ' + AF_KPIS + ' awc-af-side awc-af-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Funds and NAV ======================= */
  /* Sakuragi Balanced Fund (fictional), ¥ million. [label, value, kind] kind: a = asset, l = liability */
  var NV_ROWS = [['株式', 600, 'a'], ['債券', 350, 'a'], ['現金', 52, 'a'], ['未払手数料', -1, 'l'], ['未払金', -1, 'l']];
  var NV_UNITS = 800;   /* million units */
  var NV_ASSETS = sum(NV_ROWS.filter(function (r) { return r[2] === 'a'; }).map(function (r) { return r[1]; }));
  var NV_NET = sum(NV_ROWS.map(function (r) { return r[1]; }));
  var NV_NAV = NV_NET / NV_UNITS;                          /* ¥ per unit */
  var NV_FEE_BP = 110, NV_DAY = Math.round(NV_NET * 1e6 * NV_FEE_BP / 10000 / 365);
  var NV_SUB = 1000000, NV_SUBU = NV_SUB / NV_NAV;         /* yen, units */
  var NV_NET2 = NV_NET + NV_SUB / 1e6, NV_UNITS2 = NV_UNITS + NV_SUBU / 1e6;
  var NV_UP = 2, NV_SH3 = NV_ROWS[0][1] * (100 + NV_UP) / 100, NV_NET3 = NV_NET2 + NV_SH3 - NV_ROWS[0][1];
  var NV_NAV3 = NV_NET3 / NV_UNITS2;
  var per10k = function (v) { return num(Math.round(v * 10000)); };
  if (NV_ASSETS !== 1002 || NV_NET !== 1000 || NV_NAV !== 1.25 || per10k(NV_NAV) !== '12,500' || NV_DAY !== 30137 || NV_SUBU !== 800000 ||
    NV_NET2 !== 1001 || NV_UNITS2 !== 800.8 || NV_SH3 !== 612 || NV_NET3 !== 1013 || per10k(NV_NAV3) !== '12,650' || per10k(NV_NET2 / NV_UNITS2) !== '12,500') throw new Error('fund-nav: data');
  var nv = notes('fund-nav', [
    ['h1', '# ファンドはお金のプール'],
    ['pool', '投資家は口数を買い、ファンドは資産を買う'],
    ['b1', ''],
    ['h2', '# 基準価額は1日1回'],
    ['nav', '1口あたりNAV = （資産 − 負債）÷ 口数'],
    ['as', f('資産：株式{0} + 債券{1} + 現金{2} = {3}', NV_ROWS[0][1], NV_ROWS[1][1], NV_ROWS[2][1], num(NV_ASSETS))],
    ['li', f('負債：未払手数料と未払金 = {0}', -(NV_ROWS[3][1] + NV_ROWS[4][1]))],
    ['val', f('{0} ÷ {1} m口 = 1口¥{2}', num(NV_NET), NV_UNITS, NV_NAV.toFixed(4))],
    ['b2', ''],
    ['h3', '# 手数料はファンドから差し引かれる'],
    ['fee', f('1.10% ÷ 365 × ¥{0} m = 1日¥{1}', num(NV_NET), num(NV_DAY))],
    ['b3', ''],
    ['h4', '# 口数の購入と解約'],
    ['cut', '締切時間までに注文すれば、今夜の基準価額'],
    ['fwd', 'ブラインド方式：注文時には価格が分からない'],
    ['sub', f('¥{0} ÷ ¥{1} = {2}口', num(NV_SUB), NV_NAV.toFixed(4), num(NV_SUBU))],
    ['b4', ''],
    ['jp', '# 基準価額 · 純資産総額 · 口数']
  ]);
  /* the fund's statement for a phase: 0 assets only, 1 full, 2 after the subscription, 3 next day */
  var nvTable = function (ph) {
    var rows = NV_ROWS.map(function (r) { return r.slice(); });
    if (ph >= 2) rows[2][1] = NV_ROWS[2][1] + NV_SUB / 1e6;
    if (ph >= 3) rows[0][1] = NV_SH3;
    var show = rows.filter(function (r) { return ph > 0 || r[2] === 'a'; });
    var tot = sum(show.map(function (r) { return r[1]; }));
    return '<table><tr><th>百万円</th><th class="n">金額</th></tr>' +
      show.map(function (r, k) { return '<tr><td>' + r[0] + '</td><td class="n">' + num(r[1]) + '</td></tr>'; }).join('') +
      '<tr class="awm-hl"><td>' + (ph > 0 ? '純資産' : '総資産') + '</td><td class="n">' + num(tot) + '</td></tr></table>';
  };
  var nvNav = function (a, ph) {
    var net = ph >= 3 ? NV_NET3 : ph >= 2 ? NV_NET2 : NV_NET, u = ph >= 2 ? NV_UNITS2 : NV_UNITS;
    a.text('awc-nv-tbl', hd('サクラギ・バランスファンド') + '<div class="awm-tbl">' + nvTable(ph) + '</div>');
    a.text('awc-nv-u', hd('÷ 受益権口数') + '<div class="awm-cap">' + f('{0} m口', num(u, 1)) + '</div><div class="awc-units">' + range(16).map(function () { return '<i></i>'; }).join('') + '</div>');
    a.text('awc-nv-nav', '<small>1万口あたり基準価額</small><b>' + f('¥{0}', per10k(net / u)) + '</b><i>' + f('{0} ÷ {1} = 1口¥{2}', num(net), num(u, 1), (net / u).toFixed(4)) + '</i>');
  };
  var NV_T = ids('awc-nv-t', 3), NV_TW = ids('awc-nv-tw', 2);
  var NV_ALL = NV_T.concat(['awc-nv-tbl', 'awc-nv-u', 'awc-nv-nav', 'awc-nv-fee', 'awc-nv-side', 'awc-nv-moral']);
  var NV_TL = [['14:00', '注文', 'blue'], ['15:00', '締切 · 市場の取引終了', 'amber'], ['evening', '基準価額算出 · 口数発行', 'green']];
  S.push({
    level: 'core', id: 'fund-nav', title: 'ファンドと基準価額：お金のプールに値段をつける', pillar: '商品', file: 'nav.md',
    tag: 'ファンドの価格である<b>NAV</b>（基準価額）は、資産から負債を引き、投資家が持つ口数で割ったものです。算出は<b>1日1回</b>です。',
    code: nv.code,
    html: svg(range(2).map(function (k) { var x = 160 + k * 160; return wire('awc-nv-tw' + k, 'M ' + x + ' 360 L ' + (x + 8) + ' 360', {}); }).join('')) +
      I('awc-nv-tbl', 10, 30, '', { w: 250, cls: 'card blue hidden' }) +
      I('awc-nv-u', 280, 30, '', { w: 200, cls: 'card gray hidden' }) +
      I('awc-nv-nav', 280, 160, '', { w: 200, cls: 'awm-kpi green hidden' }) +
      I('awc-nv-fee', 10, 300, f('手数料の日々計上：¥{0} m × 1.10% ÷ 365 = 1日<b>¥{1}</b>', num(NV_NET), num(NV_DAY)), { w: 470, cls: 'awm-tag amber hidden' }) +
      NV_TL.map(function (r, k) {
        return I('awc-nv-t' + k, 10 + k * 160, 326, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 150, h: 66, cls: 'awm-box ' + r[2] + ' hidden' });
      }).join('') +
      I('awc-nv-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awc-nv-moral', 0, 404, 800, 'NAV = （資産 − 負債）÷ 口数、1日1回算出'),
    steps: [
      { line: nv.at('h1', 'pool'), say: f('<b>ファンド</b>は多くの投資家のお金をまとめます。投資家はそれぞれ<b>口数</b>を持ちます。サクラギ・バランスファンドは{0}百万口です。', NV_UNITS), run: function (a) {
        nvNav(a, 0);
        a.text('awc-nv-side', hd('口数') + li('ファンドのあなたの持ち分 = あなたの口数 ÷ 全口数。') +
          li('ファンドは投資家の購入・解約と、資産の値動きで大きくなったり小さくなったりします。'));
        paint(a, NV_ALL, 'awc-nv-u awc-nv-side');
      }, wait: 3600 },
      { line: nv.at('h2', 'as'), say: f('毎晩、ファンド会計が各保有銘柄をその日の<b>終値</b>で評価します。総資産は¥{0}百万です。', num(NV_ASSETS)), run: function (a) {
        nvNav(a, 0);
        a.text('awc-nv-side', hd('評価') + li('価格はポートフォリオマネージャーではなく、独立した<b>価格フィード</b>から取ります。') +
          li('めったに取引されない債券は、評価サービスやモデルで価格をつけます。'));
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-side');
      }, wait: 3800 },
      { line: nv.at('li'), say: f('次に、ファンドが<b>負っているもの</b>を差し引きます。たまっていてまだ払っていない手数料と、買った証券の代金です。純資産は¥{0}百万です。', num(NV_NET)), run: function (a) {
        nvNav(a, 1);
        a.text('awc-nv-side', hd('負債') + li('<b>未払手数料</b>：運用会社、販売会社、受託会社に毎日少しずつ支払義務が生じます。') +
          li('<b>未払金</b>：今日約定し、数日後に決済される取引。'));
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-side');
        a.flash('awc-nv-tbl');
      }, wait: 3800 },
      { line: nv.at('nav', 'val'), say: f('口数で割ります：{0} ÷ {1} m = 1口<b>¥{2}</b>。日本のファンドは1万口あたりで示します：<b>¥{3}</b>。', num(NV_NET), NV_UNITS, NV_NAV.toFixed(4), per10k(NV_NAV)), run: function (a) {
        nvNav(a, 1);
        a.text('awc-nv-side', hd('基準価額') + li('1口あたりの<b>純資産価額</b>が、買う人にも売る人にも共通の価格です。') +
          li('日本のファンドの多くは1口¥1、つまり1万口¥10,000から始まり、そこから価格が動きます。'));
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-nav awc-nv-side');
        a.flash('awc-nv-nav');
      }, wait: 4000 },
      { line: nv.at('h3', 'fee'), say: f('1.10%の信託報酬は<b>毎日</b>計上されます。基準価額が公表される前に、1日約¥{0}がファンドから差し引かれます。', num(NV_DAY)), run: function (a) {
        nvNav(a, 1);
        a.text('awc-nv-side', hd('基準価額の中の手数料') + li('公表されるリターンはすでに<b>手数料控除後</b>です。') +
          li('だから手数料は数字では小さく見えても積み上がります。プール全体に、毎日、毎年かかるからです。'));
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-nav awc-nv-fee awc-nv-side');
        a.flash('awc-nv-fee');
      }, wait: 4000 },
      { line: nv.at('h4', 'cut', 'fwd'), say: '<b>締切時間</b>までの注文は、その晩に算出される基準価額で約定します。注文時に価格は分かりません。これが<b>ブラインド方式</b>です。', run: function (a) {
        nvNav(a, 1);
        a.text('awc-nv-side', hd('なぜブラインド方式？') + li('今日のニュースを見た後に昨日の価格で買えたら、他の受益者の負担で儲けられてしまいます。') +
          li('海外資産を持つファンドは、市場の取引時間が違うため、翌営業日の基準価額を使うことがよくあります。'));
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-nav awc-nv-side ' + NV_T.join(' '));
        wires(a, NV_TW, NV_TW.join(' '));
      }, wait: 4200 },
      { line: nv.at('sub'), say: f('新しい投資家が¥{0}買います。¥{2}で{1}口です。現金と口数が両方増えるので、基準価額は<b>¥{3}</b>のまま。誰も希薄化しません。', num(NV_SUB), num(NV_SUBU), NV_NAV.toFixed(4), per10k(NV_NET2 / NV_UNITS2)), run: function (a) {
        nvNav(a, 2);
        a.text('awc-nv-side', hd('購入') + li('新しいお金は基準価額で口数を買うので、既存の受益者は得も損もしません。') +
          li('<b>名義書換代理人</b>が新しい口数を投資家の名前で記録します。'));
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-nav awc-nv-side ' + NV_T.join(' '));
        wires(a, NV_TW, NV_TW.join(' '));
        a.flash('awc-nv-u');
      }, wait: 4200 },
      { line: nv.at('val'), say: f('翌日、株式が{0}%上がります。純資産は¥{1}百万、基準価額は1万口あたり<b>¥{2}</b>になります（1日分の手数料は省略）。', NV_UP, num(NV_NET3), per10k(NV_NAV3)), run: function (a) {
        nvNav(a, 3);
        a.text('awc-nv-side', hd('すべての受益者が得をする') + li(f('株式 {0} → {1}：ファンド全体で+{2}。', NV_ROWS[0][1], NV_SH3, NV_SH3 - NV_ROWS[0][1])) +
          li('利益は口数に応じて分けられ、昨日加わった投資家も含まれます。'));
        wires(a, NV_TW, '');
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-nav awc-nv-side');
        a.flash('awc-nv-nav');
      }, wait: 4000 },
      { line: nv.at('jp'), say: '日本では1万口あたりのNAVを<b>基準価額</b>、純資産の合計を<b>純資産総額</b>、口数を<b>口数</b>と呼びます。', run: function (a) {
        nvNav(a, 3);
        a.text('awc-nv-side', hd('日本語では') + li(jp('基準価額', 'kijun kagaku', 'NAV per 10,000 units')) + li(jp('純資産総額', 'junshisan sougaku', 'total net assets')) +
          li(jp('口数', 'kuchisuu', 'units')) + li(jp('申込締切時間', 'moushikomi shimekiri jikan', 'cut-off time')));
        wires(a, NV_TW, '');
        paint(a, NV_ALL, 'awc-nv-u awc-nv-tbl awc-nv-nav awc-nv-side awc-nv-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'awm-value-chain': {
      facts: [['運用会社', 'ファンドや一任契約を設計・運用し、AUMの%を稼ぐ'], ['ウェルスマネージャー', '1人の顧客や家族の資産全体に助言し、助言料や手数料を稼ぐ'],
        ['販売会社', 'ファンドを販売し、顧客との関係を持つ銀行、証券会社、プラットフォーム'], ['カストディアン / 受託者', 'ファンドの資産を運用会社とは別に保管する'],
        ['名義書換代理人', '誰が何口持っているかの名簿を管理する'], ['ノーロードファンド', '販売手数料なしで売られるファンド']],
      pitfalls: ['運用会社（判断する）とカストディアン（保管する）を混同する。この分離が、運用会社の破綻から投資家を守る。',
        '販売手数料だけを見る：信託報酬は毎年払うので、長い目で見るとふつうこちらのほうが高い。',
        'ウェルスマネージャーとアセットマネージャーが競合すると思い込む：一方が他方のファンドを買う、協力関係のことが多い。'],
      uses: ['ITプロジェクトの前に、顧客データを誰が持つかを整理する：運用会社ではなく販売会社であることが多い。',
        '手数料の1円1円がどこへ行くかを顧客に説明する。', '銀行と運用会社の提携を設計する。'],
      interview: [{ q: 'アセットマネージャーとウェルスマネージャーの違いは何ですか？', a: 'アセットマネージャーは多くの投資家向けに投資商品を作って運用し、AUMの一定割合を稼ぎます。ウェルスマネージャーは個々の顧客に、目標、税金、多くの運用会社の商品にわたって助言し、助言料や手数料を稼ぎます。' },
        { q: 'ファンドにカストディアンが必要なのはなぜですか？', a: '資産を運用会社とは別の独立した者が保管するためです。運用会社が破綻したり不正をしたりしても、投資家の資産は守られ、記録を独立して確認できます。' }]
    },
    'aum-times-fee': {
      facts: [['AUM', '運用資産残高：運用しているお金の時価'], ['ベーシスポイント（bp）', '0.01%。100 bp = 1%'], ['収益利回り', '収益 ÷ 平均AUM（bp）'],
        ['純資金流出入', '購入 − 解約'], ['オーガニック成長率', '純資金流出入 ÷ 期初AUM'], ['手数料の低下圧力', 'お金が安い商品に移り、平均手数料が下がること']],
      pitfalls: ['市場だけによるAUMの増加を喜ぶ：市場が下がれば元に戻る。', '構成を無視する：AUMが増えても収益が減ることがある。',
        'AUMのうち低手数料の機関投資家資金がどれだけかを確かめずに、利益率を比べる。'],
      uses: ['AUMの予測と市場シナリオから来年の収益予算を立てる。', '新商品の判断：コストを賄えるだけのbpを稼げるか？', '取締役会への業績説明：市場要因 vs 資金フロー vs 構成。'],
      interview: [{ q: 'AUMは10%増えたのに収益は減りました。なぜでしょう？', a: '商品構成が低手数料へ移ったからです。資金はインデックスファンドへ流れ、高手数料のアクティブファンドからは流出したので、平均手数料（収益利回り）がAUMの伸びより速く下がりました。' },
        { q: '運用会社の利益が市場より大きく振れるのはなぜですか？', a: '収益はAUMの%なので市場とともに動きますが、コストの大半は人とシステムの固定費です。そのため収益の減少がほぼそのまま利益を減らします。' }]
    },
    'fund-nav': {
      facts: [['基準価額', '純資産価額：（資産 − 負債）÷ 口数'], ['締切時間', '当日の基準価額で注文できる最終時刻'], ['ブラインド方式', '注文は分かっている過去の価格ではなく、次の基準価額で約定する'],
        ['日々計上', '手数料や収益を、支払い前に毎日少しずつ計上すること'], ['基準価額', '日本の投資信託の1万口あたりのNAV']],
      pitfalls: ['基準価額が低いファンドを「割安」と考える：基準価額は当初価格とこれまでの推移を表すだけで、お得さではない。',
        '分配金を払うと基準価額も下がることを忘れる。', '流動性の低い資産に古い価格を使う：取引したすべての人にとって基準価額が誤りになる。'],
      uses: ['日々のファンド会計と基準価額の公表。', 'ファンドの運用実績が手数料控除後かどうかを確認する。', '販売会社と注文の締切時間と決済スケジュールを設計する。'],
      interview: [{ q: '新しい購入があっても1口あたりの基準価額が変わらないのはなぜですか？', a: '新しいお金は基準価額で口数を買うので、現金と口数が同じ割合で増えます。既存の受益者は希薄化せず、基準価額が変わるのは資産の価値や負債が変わったときだけです。' },
        { q: 'ブラインド方式とは何で、なぜ使うのですか？', a: '締切時間の後に算出される基準価額で注文を約定させる方式です。古い価格での取引によって他の受益者が損をするのを防ぎます。' }]
    }
  });
})();
