/* E-commerce track: Intermediate lessons (level 'mid'): catalogue and search, checkout and the payment flow,
 * stock, fulfilment and returns, and the systems map with the KPI tree (CVR, AOV, CAC, LTV, return rate).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note line by a fixed key
 * (notes() rows are [key, text]), so the Japanese copy stays aligned.
 * Every step paints its full end state, so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Every class and id starts with ecm2- (CSS: intermediate.css).
 * People, companies and figures are fictional examples; prices are example prices. */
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
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral ecm2-moral hidden' }); };

  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('ecommerce mid ' + name + ': note key not found: ' + arguments[k]);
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

  /* ======================= 1. Catalogue and search ======================= */
  var CS = notes('ecom-catalogue-search', [
    ['h1', '# カタログ（PIMで管理）'],
    ['p', '商品：お客様が見るもの（名前、説明、写真）'],
    ['v', 'バリエーション：その中の1つのサイズと色'],
    ['k', 'SKU：在庫の単位：3サイズ × 2色 = 6 SKU'],
    ['f', '1つのレコードがサイト、モール、広告に配信される'],
    ['', ''],
    ['h2', '# 検索のステップ'],
    ['s1', '1. 正規化：小文字にそろえ、誤字を直す'],
    ['s2', '2. 拡張：同義語（掛け布団カバー = キルトカバー）'],
    ['s3', '3. 検索インデックスと照合'],
    ['s4', '4. ランキング：関連度、売れ行き、在庫'],
    ['', ''],
    ['h3', '# 測る'],
    ['m1', 'ゼロ件ヒット率 = 結果ゼロの検索数 ÷ 検索数'],
    ['m2', '検索する人のCVRは2〜3倍になりやすい'],
    ['', ''],
    ['h4', '# まとめ'],
    ['t', 'きれいな商品データが検索とすべてのチャネルを支える']
  ]);
  var CS_SIZE = ['S', 'D', 'Q'], CS_COL = [['WH', '白'], ['SG', 'セージ']];
  var CS_STOCK = [12, 4, 30, 9, 40, 0]; /* per SKU: size-major order */
  var CS_SKU = [];
  CS_SIZE.forEach(function (s) { CS_COL.forEach(function (c) { CS_SKU.push('LDC-' + s + '-' + c[0]); }); });
  /* ranking: score = (6 × relevance + 3 × sales + 100 × in stock) ÷ 10; relevance and sales are 0–100 */
  var CS_R = [
    ['リネン掛け布団カバー · 白', 95, 70, 1],
    ['リネン掛け布団カバー · セージ', 80, 90, 1],
    ['コットン掛け布団カバー · 白', 60, 50, 1],
    ['リネン枕カバー · 白', 55, 80, 0]
  ];
  var CS_SC = CS_R.map(function (r) { return (6 * r[1] + 3 * r[2] + 100 * r[3]) / 10; });
  var CS_SEARCH = 1200, CS_ZERO = 96, CS_ZR = Math.round(1000 * CS_ZERO / CS_SEARCH) / 10;
  var CS_CVR_S = 4.8, CS_CVR_N = 1.9, CS_X = Math.round(10 * CS_CVR_S / CS_CVR_N) / 10, CS_MATCH = 14;
  if (CS_SKU.length !== 6 || sum(CS_STOCK) !== 95 || CS_SC.join() !== '88,85,61,57' || CS_ZR !== 8 || CS_X !== 2.5) throw new Error('ecom-catalogue-search: data drifted');

  var CS_K = ids('ecm2-cs-k', 6), CS_F = ids('ecm2-cs-f', 3), CS_FW = ids('ecm2-cs-fw', 3), CS_RR = ids('ecm2-cs-r', 4);
  var CS_ALL = ['ecm2-cs-prod', 'ecm2-cs-q', 'ecm2-cs-q1', 'ecm2-cs-q2', 'ecm2-cs-q3', 'ecm2-cs-zr', 'ecm2-cs-cv', 'ecm2-cs-moral'].concat(CS_K, CS_F, CS_RR);
  var CS_LEFT = 'ecm2-cs-prod ' + CS_K.join(' ') + ' ' + CS_F.join(' ');
  var csRank = function (a, ranked) {
    /* before ranking: index order, all neutral; after: sorted by score, out-of-stock dimmed */
    var order = ranked ? range(4).sort(function (x, y) { return CS_SC[y] - CS_SC[x]; }) : range(4);
    order.forEach(function (k, pos) { a.move(CS_RR[k], 412, 176 + pos * 34); });
    CS_R.forEach(function (r, k) {
      a.text(CS_RR[k] + '-s', ranked ? String(CS_SC[k]) : '');
      tone(a, CS_RR[k], ranked ? (r[3] ? (pos0(order, k) < 3 ? 'green' : 'gray') : 'red') : 'gray');
    });
    mark(a, CS_RR, ranked ? [CS_RR[3]] : [], 'ecm2-dim');
  };
  var pos0 = function (order, k) { return order.indexOf(k); };

  S.push({
    level: 'mid', id: 'ecom-catalogue-search', title: 'カタログと検索', pillar: 'カタログ', file: 'catalogue-search.md',
    tag: '1つの商品と<b>6つのSKU</b>、1つのきれいなレコード。そして検索語が整えられ、広げられ、照合され、<b>順位付け</b>されるまで。',
    code: CS.code,
    html:
      svg(CS_F.map(function (f, k) { return wire(CS_FW[k], 'M ' + (78 + k * 122) + ' 270 L ' + (78 + k * 122) + ' 300', {}); }).join('')) +
      I('ecm2-cs-prod', 20, 20, hd('PIM · リネン掛け布団カバー') +
        '<div class="ecm2-attr"><i>素材</i><b>リネン100%</b></div><div class="ecm2-attr"><i>お手入れ</i><b>40°Cで洗濯可</b></div><div class="ecm2-attr"><i>価格</i><b>' + yen(14800) + '</b></div>',
        { w: 360, cls: 'card blue ecm2-card hidden' }) +
      CS_SKU.map(function (s, k) {
        return I(CS_K[k], 20 + (k % 3) * 122, 154 + Math.floor(k / 3) * 56, '<b>' + s + '</b><small>' + CS_COL[k % 2][1] + ' · 在庫 ' + CS_STOCK[k] + '</small>',
          { w: 114, cls: 'ecm2-sku ' + (CS_STOCK[k] ? 'blue' : 'red') + ' hidden' });
      }).join('') +
      ['自社サイト', 'モール', 'ショッピング広告'].map(function (t, k) {
        return I(CS_F[k], 20 + k * 122, 304, t, { w: 114, cls: 'ecm2-tag purple hidden' });
      }).join('') +
      I('ecm2-cs-q', 412, 20, '<span class="ecm2-mono">🔍 linnen Duvet cover White</span>', { w: 368, cls: 'ecm2-query hidden' }) +
      I('ecm2-cs-q1', 412, 66, '<i>1</i> 正規化 → <b>linen duvet cover white</b>', { w: 368, cls: 'ecm2-pipe hidden' }) +
      I('ecm2-cs-q2', 412, 98, '<i>2</i> 拡張 → + <b>quilt cover</b>', { w: 368, cls: 'ecm2-pipe hidden' }) +
      I('ecm2-cs-q3', 412, 130, '<i>3</i> インデックスと照合 → <b>' + CS_MATCH + ' 件</b>', { w: 368, cls: 'ecm2-pipe hidden' }) +
      CS_R.map(function (r, k) {
        return I(CS_RR[k], 412, 176 + k * 34, '<span>' + r[0] + (r[3] ? '' : ' · 在庫切れ') + '</span><b id="' + CS_RR[k] + '-s"></b>', { w: 368, cls: 'ecm2-res gray hidden' });
      }).join('') +
      I('ecm2-cs-zr', 412, 318, hd('ゼロ件ヒット率') + '<div class="ecm2-kv">' + CS_ZERO + ' ÷ ' + num(CS_SEARCH) + ' = <b>' + CS_ZR + '%</b></div>', { w: 178, cls: 'card red ecm2-kpi hidden' }) +
      I('ecm2-cs-cv', 602, 318, hd('CVR：検索あり/なし') + '<div class="ecm2-kv">' + CS_CVR_S + '% 対 ' + CS_CVR_N + '% ≈ <b>' + CS_X + '×</b></div>', { w: 178, cls: 'card green ecm2-kpi hidden' }) +
      moral('ecm2-cs-moral', 400, 'きれいな商品データが検索とすべてのチャネルを支える'),
    steps: [
      { line: CS.at('h1', 'p'), say: '<b>商品</b>とは、お客様が見るもの（名前、説明、写真、属性）です。商品は<b>PIM</b>（商品情報管理）システムで管理します。', run: function (a) {
        paint(a, CS_ALL, 'ecm2-cs-prod'); wires(a, CS_FW, ''); a.flash('ecm2-cs-prod');
      }, wait: 3600 },
      { line: CS.at('v', 'k'), say: 'サイズと色の組み合わせごとに<b>バリエーション</b>があり、それぞれが在庫を持つ1つの<b>SKU</b>（在庫管理単位）です。3サイズ × 2色 = 6 SKUです。', run: function (a) {
        paint(a, CS_ALL, 'ecm2-cs-prod ' + CS_K.join(' ')); wires(a, CS_FW, ''); a.flash(CS_K.join(' '));
      }, wait: 3800 },
      { line: CS.at('f'), say: '1つのきれいなレコードが<b>すべてのチャネルに配信</b>されます。自社サイト、モール、ショッピング広告のフィードです。1回直せば3つとも正しくなります。', run: function (a) {
        paint(a, CS_ALL, CS_LEFT); wires(a, CS_FW, CS_FW.join(' ')); a.flash(CS_F.join(' '));
      }, wait: 3600 },
      { line: CS.at('h2', 's1'), say: 'お客様が雑な検索語を入力しました。検索はまずそれを<b>正規化</b>します。小文字にそろえ、誤字を直します（linnen → linen）。', run: function (a) {
        paint(a, CS_ALL, CS_LEFT + ' ecm2-cs-q ecm2-cs-q1'); wires(a, CS_FW, CS_FW.join(' ')); a.flash('ecm2-cs-q1');
      }, wait: 3600 },
      { line: CS.at('s2', 's3'), say: '次に同義語で検索語を<b>拡張</b>し、“quilt cover” でも掛け布団カバーが見つかるようにして、インデックスと<b>照合</b>します：' + CS_MATCH + ' 件。', run: function (a) {
        paint(a, CS_ALL, CS_LEFT + ' ecm2-cs-q ecm2-cs-q1 ecm2-cs-q2 ecm2-cs-q3 ' + CS_RR.join(' ')); wires(a, CS_FW, CS_FW.join(' ')); csRank(a, false);
      }, wait: 3800 },
      { line: CS.at('s4'), say: 'そして<b>順位付け</b>します。スコア = 関連度 + 売れ行き + 在庫ありのボーナス。在庫切れの枕カバーは一番下に下がります。', run: function (a) {
        paint(a, CS_ALL, CS_LEFT + ' ecm2-cs-q ecm2-cs-q1 ecm2-cs-q2 ecm2-cs-q3 ' + CS_RR.join(' ')); wires(a, CS_FW, CS_FW.join(' ')); csRank(a, true);
      }, wait: 4000 },
      { line: CS.at('h3', 'm1'), say: '<b>ゼロ件ヒット率</b>に注目しましょう。' + CS_ZERO + ' 件（1日の検索 ' + num(CS_SEARCH) + ' 件中）は何も見つかりませんでした（' + CS_ZR + '%）。その一つひとつが、離れていくかもしれないお客様です。', run: function (a) {
        paint(a, CS_ALL, CS_LEFT + ' ecm2-cs-q ecm2-cs-q1 ecm2-cs-q2 ecm2-cs-q3 ' + CS_RR.join(' ') + ' ecm2-cs-zr'); wires(a, CS_FW, CS_FW.join(' ')); csRank(a, true); a.flash('ecm2-cs-zr');
      }, wait: 3800 },
      { line: CS.at('m2'), say: '検索する人は欲しいものが分かっています。ここでは検索した人のCVRが ' + CS_CVR_S + '%、検索しない人は ' + CS_CVR_N + '%で、約<b>' + CS_X + '倍</b>です。検索には力を入れる価値があります。', run: function (a) {
        paint(a, CS_ALL, CS_LEFT + ' ecm2-cs-q ecm2-cs-q1 ecm2-cs-q2 ecm2-cs-q3 ' + CS_RR.join(' ') + ' ecm2-cs-zr ecm2-cs-cv'); wires(a, CS_FW, CS_FW.join(' ')); csRank(a, true); a.flash('ecm2-cs-cv');
      }, wait: 3800 },
      { line: CS.at('h4', 't'), say: '検索は、カタログがきちんと説明しているものしか見つけられません。<b>商品データの品質</b>が、検索、絞り込み、フィード、広告の土台です。', run: function (a) {
        paint(a, CS_ALL, CS_LEFT + ' ecm2-cs-q ecm2-cs-q1 ecm2-cs-q2 ecm2-cs-q3 ' + CS_RR.join(' ') + ' ecm2-cs-zr ecm2-cs-cv ecm2-cs-moral'); wires(a, CS_FW, CS_FW.join(' ')); csRank(a, true);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Checkout and the payment flow ======================= */
  var PF = notes('ecom-checkout-payments', [
    ['h1', '# 注文 #2087 の支払い（¥7,500）'],
    ['a1', '1. カード番号はPSPのホスティングフィールドに入力'],
    ['a2', '2. ショップが受け取るのはトークンだけ'],
    ['a3', '3. オーソリ：PSP → カードネットワーク → イシュア'],
    ['a4', '4. 3-Dセキュア：本人かどうかを銀行が確認'],
    ['a5', '5. 承認：¥7,500 が保留される'],
    ['a6', '6. 商品の発送時に売上確定（キャプチャ）'],
    ['a7', '7. 精算：手数料を引いて入金'],
    ['', ''],
    ['h2', '# お金の確認'],
    ['c1', '手数料 3.6% × ¥7,500 = ¥270'],
    ['c2', 'ショップへの入金 = ¥7,230'],
    ['', ''],
    ['h3', '# まとめ'],
    ['t', 'ショップはカードを保存しない：トークンを受け取り、お金を受け取る']
  ]);
  var PF_AMT = 7500, PF_FEE_PCT = 3.6, PF_FEE = Math.round(PF_AMT * PF_FEE_PCT / 100), PF_OUT = PF_AMT - PF_FEE;
  if (PF_FEE !== 270 || PF_OUT !== 7230) throw new Error('ecom-checkout-payments: data drifted');
  /* actors: [name, role, tone]; lifeline centres */
  var PF_A = [['購入者', 'スマホ', 'purple'], ['ショップ', 'Sorano Home', 'blue'], ['PSP', '決済代行会社', 'green'], ['カードネットワーク', '国際ブランド', 'gray'], ['イシュア', '購入者の銀行', 'amber']];
  var PF_CX = [80, 240, 400, 560, 720];
  /* messages: [from, to, label, dashed] */
  var PF_M = [
    [0, 2, 'カード番号（ホスティングフィールド）', 0],
    [2, 1, 'トークン tok_8f2c', 0],
    [1, 4, 'オーソリ ' + yen(PF_AMT), 0],
    [4, 0, '3-Dセキュア：ご本人ですか？', 1],
    [0, 4, 'はい（銀行アプリで）', 1],
    [4, 1, '承認 · ' + yen(PF_AMT) + ' を保留', 0],
    [1, 2, '売上確定（発送時）', 0],
    [2, 1, '入金 ' + yen(PF_OUT) + '（手数料 ' + yen(PF_FEE) + ')', 0]
  ];
  var PF_Y = function (k) { return 118 + k * 33; };
  var PF_N = ids('ecm2-pf-n', 5), PF_LL = ids('ecm2-pf-ll', 5), PF_W = ids('ecm2-pf-w', 8), PF_L = ids('ecm2-pf-l', 8);
  var PF_ALL = PF_N.concat(PF_L, ['ecm2-pf-tok', 'ecm2-pf-moral']);
  var pfPaint = function (a, n, extra) {
    paint(a, PF_ALL, PF_N.join(' ') + ' ' + first(PF_L, n) + (extra ? ' ' + extra : ''));
    wires(a, PF_LL.concat(PF_W), PF_LL.join(' ') + ' ' + first(PF_W, n));
    mark(a, PF_L, n ? [PF_L[n - 1]] : [], 'ecm2-hot');
  };

  S.push({
    level: 'mid', id: 'ecom-checkout-payments', title: '決済の流れ', pillar: '決済', file: 'payment-flow.md',
    tag: 'カード決済をシーケンス図で：<b>トークン</b>、<b>オーソリ</b>、3-Dセキュア、<b>売上確定</b>、<b>精算</b>。',
    code: PF.code,
    html:
      svg(PF_CX.map(function (x, k) { return wire(PF_LL[k], 'M ' + x + ' 92 L ' + x + ' 382', { cls: 'dashed ecm2-life', marker: 'none' }); }).join('') +
        PF_M.map(function (m, k) {
          var x1 = PF_CX[m[0]], x2 = PF_CX[m[1]], d = x2 > x1 ? 1 : -1, y = PF_Y(k) + 14;
          return wire(PF_W[k], 'M ' + (x1 + d * 4) + ' ' + y + ' L ' + (x2 - d * 6) + ' ' + y, { cls: m[3] ? 'dashed' : '' });
        }).join('')) +
      PF_A.map(function (p, k) {
        return I(PF_N[k], PF_CX[k] - 66, 34, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 132, cls: 'ecm2-actor ' + p[2] + ' hidden' });
      }).join('') +
      PF_M.map(function (m, k) {
        var mid = (PF_CX[m[0]] + PF_CX[m[1]]) / 2, w = Math.max(240, Math.abs(PF_CX[m[1]] - PF_CX[m[0]]));
        return I(PF_L[k], Math.round(mid - w / 2), PF_Y(k) - 3, m[2], { w: w, cls: 'ecm2-msg hidden' });
      }).join('') +
      I('ecm2-pf-tok', 166, 388, 'ショップが見るのはトークンだけ', { w: 148, cls: 'ecm2-tag green hidden' }) +
      moral('ecm2-pf-moral', 396, 'ショップはカードを保存しない：トークンを受け取り、お金を受け取る'),
    steps: [
      { line: PF.at('h1'), say: '1回のカード決済には5者が関わります。<b>購入者</b>、<b>ショップ</b>、その<b>PSP</b>（決済代行会社）、<b>カードネットワーク</b>、そして購入者の銀行である<b>イシュア</b>です。', run: function (a) {
        pfPaint(a, 0); a.flash(PF_N.join(' '));
      }, wait: 4000 },
      { line: PF.at('a1', 'a2'), say: 'カード番号はPSPが運営する<b>ホスティングフィールド</b>に入力されます。ショップに返ってくるのは、カードの代わりになる<b>トークン</b>だけです。', run: function (a) {
        pfPaint(a, 2);
      }, wait: 3800 },
      { line: PF.at('a3'), say: 'ショップが<b>オーソリ</b>（与信）を依頼します：' + yen(PF_AMT) + '。依頼はPSPとカードネットワークを通ってイシュアに届きます。', run: function (a) {
        pfPaint(a, 3);
      }, wait: 3400 },
      { line: PF.at('a4'), say: '<b>3-Dセキュア</b>：イシュアが購入者に確認を求めます。たとえば銀行アプリで承認します。これが強力な顧客認証です。', run: function (a) {
        pfPaint(a, 5);
      }, wait: 3800 },
      { line: PF.at('a5'), say: 'イシュアが<b>承認</b>します：' + yen(PF_AMT) + ' がカード上で保留されます。お金はまだ動いていませんが、注文は確定できます。', run: function (a) {
        pfPaint(a, 6);
      }, wait: 3600 },
      { line: PF.at('a6'), say: '商品を発送するとき、ショップは決済を<b>売上確定</b>します。発送時に確定すれば、送れない商品の代金を請求せずに済みます。', run: function (a) {
        pfPaint(a, 7);
      }, wait: 3800 },
      { line: PF.at('a7', 'h2', 'c1', 'c2'), say: '<b>精算</b>：PSPは後日、手数料を引いて入金します：' + PF_FEE_PCT + '% × ' + yen(PF_AMT) + ' = ' + yen(PF_FEE) + ' なので、ショップの受取額は ' + yen(PF_OUT) + '。', run: function (a) {
        pfPaint(a, 8);
      }, wait: 3800 },
      { line: PF.at('a2'), say: 'ショップのライフラインを見てください。扱ったのは<b>トークン</b>だけです。カード情報はPSPにとどまるので、ショップのセキュリティ対象範囲は小さく保てます。', run: function (a) {
        pfPaint(a, 8, 'ecm2-pf-tok'); mark(a, PF_L, [PF_L[1]], 'ecm2-hot'); a.flash('ecm2-pf-tok');
      }, wait: 3800 },
      { line: PF.at('h3', 't'), say: 'トークンを受け取り、お金を受け取る。ショップは売り、PSPはカードを扱い、銀行が判断します。どのステップも失敗しうるので、それぞれに明確なエラー処理が必要です。', run: function (a) {
        paint(a, PF_ALL, PF_N.join(' ') + ' ' + PF_L.join(' ') + ' ecm2-pf-moral'); wires(a, PF_LL.concat(PF_W), PF_LL.join(' ') + ' ' + PF_W.join(' ')); mark(a, PF_L, [], 'ecm2-hot');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Stock, fulfilment and returns ======================= */
  var FR = notes('ecom-fulfilment-returns', [
    ['h1', '# OMSの注文ステータス'],
    ['o1', '受注 → 入金済み → 引当済み'],
    ['o2', 'ピッキング → 梱包 → 出荷 → 配達完了'],
    ['', ''],
    ['h2', '# 1つのSKUの在庫'],
    ['i1', '実在庫 40 − 引当 12 − 安全在庫 3'],
    ['i2', '= 販売可能在庫：25'],
    ['i3', '別チャネルの古い在庫数で売り越しが起きる'],
    ['', ''],
    ['h3', '# 返品'],
    ['r1', '返品依頼 → 受領 → 検品 → 再入庫か廃棄 → 返金'],
    ['r2', '返品率 = 返品数 ÷ 出荷数 = 80 ÷ 1,000 = 8%'],
    ['r3', 'コスト：¥1,000 × 80件の処理 + ¥2,400 × 10件の廃棄'],
    ['', ''],
    ['h4', '# まとめ'],
    ['t', '本当に出荷できる在庫だけを表示する']
  ]);
  var FR_ST = ['受注', '入金済み', '引当済み', 'ピッキング', '梱包', '出荷', '配達完了'];
  var FR_ON = 40, FR_RES = 12, FR_BUF = 3, FR_ATS = FR_ON - FR_RES - FR_BUF, FR_STALE = 30, FR_OVER = FR_STALE - FR_ATS;
  var FR_SHIP = 1000, FR_RET = 80, FR_RR = Math.round(1000 * FR_RET / FR_SHIP) / 10, FR_WO = 10, FR_RS = FR_RET - FR_WO;
  var FR_HANDLE = 1000, FR_COGS = 2400, FR_COST = FR_RET * FR_HANDLE + FR_WO * FR_COGS;
  if (FR_ATS !== 25 || FR_OVER !== 5 || FR_RR !== 8 || FR_RS !== 70 || FR_COST !== 104000) throw new Error('ecom-fulfilment-returns: data drifted');
  var FR_RF = ['返品依頼', '返品受領', '検品', '', '返金'];
  var FR_S = ids('ecm2-fr-s', 7), FR_R = ['ecm2-fr-r0', 'ecm2-fr-r1', 'ecm2-fr-r2', 'ecm2-fr-r4'];
  var FR_RW = ids('ecm2-fr-rw', 5);
  var FR_ALL = FR_S.concat(FR_R, ['ecm2-fr-inv', 'ecm2-fr-over', 'ecm2-fr-ok', 'ecm2-fr-wo', 'ecm2-fr-rate', 'ecm2-fr-moral']);
  var frStates = function (a, n) {
    FR_S.forEach(function (s, k) { tone(a, s, k < n ? (k === n - 1 ? 'blue' : 'green') : 'gray'); });
    mark(a, FR_S, n ? [FR_S[n - 1]] : [], 'ecm2-hot');
  };
  var frInv = function (a, stage) {
    a.text('ecm2-fr-inv-r', stage >= 1 ? '− ' + FR_RES : '');
    a.text('ecm2-fr-inv-b', stage >= 1 ? '− ' + FR_BUF : '');
    a.text('ecm2-fr-inv-a', stage >= 1 ? String(FR_ATS) : '?');
  };
  var FR_INV = FR_S.join(' ') + ' ecm2-fr-inv';

  S.push({
    level: 'mid', id: 'ecom-fulfilment-returns', title: '在庫・出荷・返品', pillar: 'オペレーション', file: 'fulfilment.md',
    tag: 'OMSの注文ステータス、<b>販売可能在庫</b>、売り越しが起きる仕組み、そして<b>返品</b>の本当のコスト。',
    code: FR.code,
    html:
      svg([
        'M 470 132 L 470 146', 'M 470 184 L 470 198', 'M 560 217 L 588 194', 'M 560 217 L 588 244', 'M 690 266 L 690 290'
      ].map(function (d, k) { return wire(FR_RW[k], d, {}); }).join('')) +
      FR_ST.map(function (s, k) { return I(FR_S[k], 20 + k * 110, 22, s, { w: 102, cls: 'ecm2-state gray hidden' }); }).join('') +
      I('ecm2-fr-inv', 20, 96, hd('SKU LDC-Q-WH · 在庫') +
        '<div class="ecm2-row"><i>実在庫</i><b>' + FR_ON + '</b></div>' +
        '<div class="ecm2-row"><i>引当（未出荷の注文）</i><b id="ecm2-fr-inv-r"></b></div>' +
        '<div class="ecm2-row"><i>安全在庫</i><b id="ecm2-fr-inv-b"></b></div>' +
        '<div class="ecm2-row ecm2-sum"><i>販売可能在庫</i><b id="ecm2-fr-inv-a"></b></div>', { w: 300, cls: 'card blue ecm2-card hidden' }) +
      I('ecm2-fr-over', 20, 290, 'モールの表示はまだ <b>' + FR_STALE + '</b> → 最大 <b>' + FR_OVER + '</b> 件の売り越し', { w: 300, cls: 'ecm2-tag red hidden' }) +
      I('ecm2-fr-r0', 380, 96, FR_RF[0], { w: 180, cls: 'ecm2-step amber hidden' }) +
      I('ecm2-fr-r1', 380, 148, FR_RF[1], { w: 180, cls: 'ecm2-step amber hidden' }) +
      I('ecm2-fr-r2', 380, 200, FR_RF[2], { w: 180, cls: 'ecm2-step amber hidden' }) +
      I('ecm2-fr-ok', 590, 172, '再入庫：<b>' + FR_RS + '</b>', { w: 190, cls: 'ecm2-step green hidden' }) +
      I('ecm2-fr-wo', 590, 226, '廃棄：<b>' + FR_WO + '</b>', { w: 190, cls: 'ecm2-step red hidden' }) +
      I('ecm2-fr-r4', 590, 292, FR_RF[4], { w: 190, cls: 'ecm2-step amber hidden' }) +
      I('ecm2-fr-rate', 380, 292, hd('返品率') + '<div class="ecm2-kv">' + FR_RET + ' ÷ ' + num(FR_SHIP) + ' = <b>' + FR_RR + '%</b></div>' +
        '<div class="ecm2-kv">コスト <b>' + yen(FR_COST) + '</b> / 月</div>', { w: 190, cls: 'card red ecm2-kpi hidden' }) +
      moral('ecm2-fr-moral', 392, '本当に出荷できる在庫だけを表示する'),
    steps: [
      { line: FR.at('h1', 'o1'), say: '<b>OMS</b>（受注管理システム）は、すべての注文をステータスに沿って進めます。まず<b>受注</b>、次に<b>入金済み</b>です。', run: function (a) {
        paint(a, FR_ALL, FR_S.join(' ')); wires(a, FR_RW, ''); frStates(a, 2); frInv(a, 0);
      }, wait: 3400 },
      { line: FR.at('h2', 'i1', 'i2'), say: '<b>引当済み</b>：この注文のために1点を確保します。販売可能在庫 = 実在庫 − 引当 − 安全在庫 = <b>' + FR_ATS + '</b>.', run: function (a) {
        paint(a, FR_ALL, FR_INV); wires(a, FR_RW, ''); frStates(a, 3); frInv(a, 1); a.flash('ecm2-fr-inv');
      }, wait: 4000 },
      { line: FR.at('o2'), say: '倉庫で商品を棚から<b>ピッキング</b>し、<b>梱包</b>し、配送業者がスキャンして<b>出荷</b>です。', run: function (a) {
        paint(a, FR_ALL, FR_INV); wires(a, FR_RW, ''); frStates(a, 6); frInv(a, 1);
      }, wait: 3400 },
      { line: FR.at('o2'), say: '<b>配達完了</b>：配送業者が届けたことを確認します。ステータスが変わるたびにイベントが生まれ、お客様への通知やレポートが更新されます。', run: function (a) {
        paint(a, FR_ALL, FR_INV); wires(a, FR_RW, ''); frStates(a, 7); frInv(a, 1);
      }, wait: 3400 },
      { line: FR.at('i3'), say: '危険：在庫の同期が遅いモールでは、まだ <b>' + FR_STALE + '</b> と表示されています。最大 <b>' + FR_OVER + '</b> 点が二重に売れてしまうかもしれません。<b>売り越し</b>が起き、注文をキャンセルすることになります。', run: function (a) {
        paint(a, FR_ALL, FR_INV + ' ecm2-fr-over'); wires(a, FR_RW, ''); frStates(a, 7); frInv(a, 1); a.flash('ecm2-fr-over');
      }, wait: 4000 },
      { line: FR.at('h3', 'r1'), say: '返品は逆向きに流れます。お客様が返品を<b>依頼</b>し、荷物を<b>受領</b>して<b>検品</b>します。', run: function (a) {
        paint(a, FR_ALL, FR_INV + ' ecm2-fr-r0 ecm2-fr-r1 ecm2-fr-r2'); wires(a, FR_RW, FR_RW[0] + ' ' + FR_RW[1]); frStates(a, 7); frInv(a, 1);
      }, wait: 3400 },
      { line: FR.at('r1'), say: '返品 ' + FR_RET + ' 件のうち、<b>' + FR_RS + '</b> 件は棚に戻り、<b>' + FR_WO + '</b> 件は売れない状態として廃棄します。そのあとお客様に<b>返金</b>します。', run: function (a) {
        paint(a, FR_ALL, FR_INV + ' ecm2-fr-r0 ecm2-fr-r1 ecm2-fr-r2 ecm2-fr-ok ecm2-fr-wo ecm2-fr-r4'); wires(a, FR_RW, FR_RW.join(' ')); frStates(a, 7); frInv(a, 1);
      }, wait: 3800 },
      { line: FR.at('r2', 'r3'), say: '<b>返品率</b> = ' + FR_RET + ' ÷ ' + num(FR_SHIP) + ' = ' + FR_RR + '%。処理と廃棄で月に <b>' + yen(FR_COST) + '</b> かかります。返品は実際のコスト項目です。', run: function (a) {
        paint(a, FR_ALL, FR_INV + ' ecm2-fr-r0 ecm2-fr-r1 ecm2-fr-r2 ecm2-fr-ok ecm2-fr-wo ecm2-fr-r4 ecm2-fr-rate'); wires(a, FR_RW, FR_RW.join(' ')); frStates(a, 7); frInv(a, 1); a.flash('ecm2-fr-rate');
      }, wait: 4000 },
      { line: FR.at('h4', 't'), say: '在庫の正しい情報源は1つにし、チェックアウト時に引き当て、返品は例外ではなく事業の一部として計画しましょう。', run: function (a) {
        paint(a, FR_ALL, FR_INV + ' ecm2-fr-r0 ecm2-fr-r1 ecm2-fr-r2 ecm2-fr-ok ecm2-fr-wo ecm2-fr-r4 ecm2-fr-rate ecm2-fr-moral'); wires(a, FR_RW, FR_RW.join(' ')); frStates(a, 7); frInv(a, 1);
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Systems map and the KPI tree ======================= */
  var SK = notes('ecom-systems-kpis', [
    ['h1', '# ECのシステム構成の例'],
    ['a1', 'フロント：ストアフロント（Web、アプリ）とPIMの商品データ'],
    ['a2', '購入：検索、カートとチェックアウト、PSP'],
    ['a3', '出荷：OMS → WMS → 配送業者'],
    ['a4', '顧客を知る：CRM / CDP'],
    ['a5', 'データ：イベントストリーム → データウェアハウス → BIダッシュボード'],
    ['', ''],
    ['h2', '# KPIツリー'],
    ['k1', '売上 = セッション数 × CVR × AOV'],
    ['k2', 'CAC = マーケティング費 ÷ 新規顧客数'],
    ['k3', 'LTV = AOV × 粗利率 × 年間注文回数 × 年数'],
    ['k4', 'LTV : CAC は 3 : 1 以上がよくある目標'],
    ['k5', '返品率 = 返品数 ÷ 出荷した注文数'],
    ['', ''],
    ['h3', '# まとめ'],
    ['t', 'KPIはすべてイベントから生まれる：システムと一緒にデータを設計する']
  ]);
  /* boxes: [id suffix, label, sub, col, row, tone, external] */
  var SK_B = [
    ['shop', '購入者', 'Web · アプリ', 0, 0, 'purple', 0],
    ['front', 'ストアフロント', 'ページ、商品閲覧', 1, 0, 'blue', 0],
    ['srch', '検索', 'インデックス、順位', 2, 0, 'blue', 0],
    ['chk', 'カートとチェックアウト', 'カゴ、住所', 3, 0, 'blue', 0],
    ['psp', 'PSP', '外部', 4, 0, 'green', 1],
    ['pim', 'PIM', '商品データ', 1, 1, 'blue', 0],
    ['oms', 'OMS', '注文、ステータス', 3, 1, 'amber', 0],
    ['crm', 'CRM / CDP', '顧客、メール', 4, 1, 'red', 0],
    ['wms', 'WMS', '在庫、ピッキング', 3, 2, 'amber', 0],
    ['car', '配送業者', '外部', 4, 2, 'amber', 1],
    ['dwh', 'データウェアハウス', '履歴、モデル', 3, 3, 'gray', 0],
    ['bi', 'BIダッシュボード', 'KPIs', 4, 3, 'gray', 0]
  ];
  var SK_CX = function (c) { return 20 + c * 155; }, SK_RY = function (r) { return 26 + r * 88; }, SK_BW = 140, SK_BH = 58;
  var SK_ID = SK_B.map(function (b) { return 'ecm2-sk-' + b[0]; });
  /* groups shown per step */
  var SK_G = [['shop', 'front', 'pim'], ['srch', 'chk', 'psp'], ['oms', 'wms', 'car'], ['crm'], ['dwh', 'bi']];
  var SK_WD = [
    ['M 160 55 L 173 55', 0], ['M 315 55 L 328 55', 1], ['M 470 55 L 483 55', 1], ['M 625 55 L 638 55', 1],
    ['M 245 114 L 245 86', 0], ['M 315 130 L 382 86', 1],
    ['M 555 86 L 555 112', 2], ['M 555 174 L 555 200', 2], ['M 625 231 L 638 231', 2],
    ['M 625 143 L 638 143', 3],
    ['M 446 319 L 483 319', 4], ['M 625 319 L 638 319', 4], ['M 510 174 L 380 288', 4]
  ];
  var SK_W = ids('ecm2-sk-w', SK_WD.length);
  /* KPI data: the same shop as the Foundations funnel */
  var SK_SES = 20000, SK_CVR = 2.4, SK_AOV = 7500, SK_REV = Math.round(SK_SES * SK_CVR / 100 * SK_AOV);
  var SK_MKT = 2400000, SK_NEW = 600, SK_CAC = SK_MKT / SK_NEW;
  var SK_MARGIN = 40, SK_OPY = 2.5, SK_YRS = 2, SK_LTV = SK_AOV * SK_MARGIN / 100 * SK_OPY * SK_YRS;
  var SK_RATIO = Math.round(10 * SK_LTV / SK_CAC) / 10, SK_RR = 8;
  if (SK_REV !== 3600000 || SK_CAC !== 4000 || SK_LTV !== 15000 || SK_RATIO !== 3.8) throw new Error('ecom-systems-kpis: data drifted');
  var SK_T = ['ecm2-sk-root', 'ecm2-sk-c0', 'ecm2-sk-c1', 'ecm2-sk-c2'], SK_TW = ids('ecm2-sk-tw', 3);
  var SK_K = ['ecm2-sk-cac', 'ecm2-sk-ltv', 'ecm2-sk-ratio', 'ecm2-sk-ret'];
  var SK_ALL = SK_ID.concat(['ecm2-sk-ev', 'ecm2-sk-moral'], SK_T, SK_K);
  var skArch = function (a, n) {
    var on = [];
    for (var g = 0; g < n; g++) SK_G[g].forEach(function (s) { on.push('ecm2-sk-' + s); });
    if (n >= 5) on.push('ecm2-sk-ev');
    paint(a, SK_ALL, on.join(' '));
    wires(a, SK_W.concat(SK_TW), SK_WD.map(function (w, k) { return w[1] < n ? SK_W[k] : ''; }).join(' '));
    mark(a, SK_ID, n ? SK_G[n - 1].map(function (s) { return 'ecm2-sk-' + s; }) : [], 'ecm2-hot');
  };
  var skKpi = function (a, k, moralOn) {
    paint(a, SK_ALL, SK_T.join(' ') + ' ' + first(SK_K, k) + (moralOn ? ' ecm2-sk-moral' : ''));
    wires(a, SK_W.concat(SK_TW), SK_TW.join(' '));
    mark(a, SK_K, k ? [SK_K[k - 1]] : [], 'ecm2-hot');
  };

  S.push({
    level: 'mid', id: 'ecom-systems-kpis', title: 'システム構成図とKPIツリー', pillar: 'システムとKPI', file: 'systems-kpis.md',
    tag: 'ECサイトの<b>システム構成の例</b>と、同じデータから作る<b>KPIツリー</b>（CVR、AOV、CAC、LTV、返品率）。',
    code: SK.code,
    html:
      svg(SK_WD.map(function (w, k) { return wire(SK_W[k], w[0], { cls: k === 12 ? 'dashed' : '' }); }).join('') +
        ['M 400 92 L 160 138', 'M 400 92 L 400 138', 'M 400 92 L 640 138'].map(function (d, k) { return wire(SK_TW[k], d, { marker: 'none' }); }).join('')) +
      SK_B.map(function (b, k) {
        return I(SK_ID[k], SK_CX(b[3]), SK_RY(b[4]), '<b>' + b[1] + '</b><small>' + b[2] + '</small>',
          { w: SK_BW, h: SK_BH, cls: 'ecm2-sys ' + b[5] + (b[6] ? ' ecm2-ext' : '') + ' hidden' });
      }).join('') +
      I('ecm2-sk-ev', 20, SK_RY(3), '<b>イベントストリーム</b><small>閲覧、カート、注文、出荷</small>', { w: 426, h: SK_BH, cls: 'ecm2-sys gray hidden' }) +
      I('ecm2-sk-root', 290, 30, hd('売上') + '<div class="ecm2-big">' + yen(SK_REV) + '</div>', { w: 220, cls: 'card amber ecm2-node hidden' }) +
      [['セッション', num(SK_SES)], ['CVR', SK_CVR + '%'], ['AOV', yen(SK_AOV)]].map(function (c, k) {
        return I(SK_T[k + 1], 70 + k * 240, 138, hd(c[0]) + '<div class="ecm2-big">' + c[1] + '</div>', { w: 180, cls: 'card blue ecm2-node hidden' });
      }).join('') +
      I('ecm2-sk-cac', 20, 236, hd('CAC') + '<div class="ecm2-kv">' + yen(SK_MKT) + ' ÷ ' + SK_NEW + ' 人<br>= <b>' + yen(SK_CAC) + '</b></div>', { w: 178, cls: 'card red ecm2-kpi hidden' }) +
      I('ecm2-sk-ltv', 212, 236, hd('LTV') + '<div class="ecm2-kv">' + yen(SK_AOV) + ' × ' + SK_MARGIN + '% × ' + SK_OPY + ' × ' + SK_YRS + '<br>= <b>' + yen(SK_LTV) + '</b></div>', { w: 200, cls: 'card green ecm2-kpi hidden' }) +
      I('ecm2-sk-ratio', 426, 236, hd('LTV : CAC') + '<div class="ecm2-kv"><b>' + SK_RATIO + ' : 1</b><br>目標 ≥ 3 : 1</div>', { w: 160, cls: 'card purple ecm2-kpi hidden' }) +
      I('ecm2-sk-ret', 600, 236, hd('返品率') + '<div class="ecm2-kv"><b>' + SK_RR + '%</b>（出荷した<br>注文のうち）</div>', { w: 180, cls: 'card amber ecm2-kpi hidden' }) +
      moral('ecm2-sk-moral', 380, 'KPIはすべてイベントから生まれる：システムと一緒にデータを設計する'),
    steps: [
      { line: SK.at('h1', 'a1'), say: 'お客様はまず<b>ストアフロント</b>（Webとアプリ）に来ます。商品ページの中身は<b>PIM</b>から入ります。', run: function (a) {
        skArch(a, 1);
      }, wait: 3400 },
      { line: SK.at('a2'), say: '<b>検索</b>で商品を探し、<b>カートとチェックアウト</b>で住所を受け取り、支払いを外部の<b>PSP</b>に渡します。', run: function (a) {
        skArch(a, 2);
      }, wait: 3600 },
      { line: SK.at('a3'), say: 'チェックアウトは<b>OMS</b>に注文を作ります。OMSは<b>WMS</b>に出荷するものを伝え、WMSは荷物を<b>配送業者</b>に渡します。', run: function (a) {
        skArch(a, 3);
      }, wait: 3800 },
      { line: SK.at('a4'), say: '<b>CRM / CDP</b>（顧客データ基盤）は、注文、メール、問い合わせ履歴をつなげて、顧客ごとに1つのビューにします。', run: function (a) {
        skArch(a, 4);
      }, wait: 3600 },
      { line: SK.at('a5'), say: 'どのシステムも<b>イベント</b>（閲覧、カート追加、注文、出荷）を出します。イベントは<b>データウェアハウス</b>に集まり、BIダッシュボードにKPIが表示されます。', run: function (a) {
        skArch(a, 5); a.flash('ecm2-sk-ev');
      }, wait: 4000 },
      { line: SK.at('h2', 'k1'), say: '<b>KPIツリー</b>は売上から始まります：' + num(SK_SES) + ' セッション × ' + SK_CVR + '% × ' + yen(SK_AOV) + ' = ' + yen(SK_REV) + '（月間）。', run: function (a) {
        skKpi(a, 0); a.flash('ecm2-sk-root');
      }, wait: 3800 },
      { line: SK.at('k2'), say: '<b>CAC</b>（顧客獲得単価）：' + yen(SK_MKT) + ' のマーケティング費で新規顧客 ' + SK_NEW + ' 人を獲得したので、1人あたり ' + yen(SK_CAC) + '。', run: function (a) {
        skKpi(a, 1);
      }, wait: 3800 },
      { line: SK.at('k3', 'k4'), say: '<b>LTV</b>（顧客生涯価値）は、お客様が長い期間にもたらす粗利です：' + yen(SK_LTV) + '。LTV : CAC = <b>' + SK_RATIO + ' : 1</b>で、よくある目標の 3 : 1 を上回っています。', run: function (a) {
        skKpi(a, 3);
      }, wait: 4000 },
      { line: SK.at('k5'), say: '<b>返品率</b>はそのすべてを削ります：出荷した注文の ' + SK_RR + '% が戻ってきます。純売上とLTVは返品を差し引いて計算しましょう。', run: function (a) {
        skKpi(a, 4);
      }, wait: 3600 },
      { line: SK.at('h3', 't'), say: 'KPIの質は、その裏にあるイベントで決まります。システムを設計するときに、必要な<b>データ</b>も決めましょう。', run: function (a) {
        skKpi(a, 4, true); mark(a, SK_K, [], 'ecm2-hot');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ecom-catalogue-search': {
      facts: [
        ['商品 / バリエーション / SKU', '表示される商品 · そのオプション（サイズ、色） · 在庫を数える単位'],
        ['PIM', '商品ごとのマスターレコード：属性、テキスト、画像、翻訳、チャネル別の項目'],
        ['商品フィード', 'カタログデータをモールやショッピング広告に送るファイルやAPI'],
        ['同義語', '同じ商品を見つけるべき言葉（掛け布団カバー / キルトカバー）'],
        ['ゼロ件ヒット率', '結果ゼロの検索 ÷ 全検索。検索とカタログの健康状態をすばやく確認できる'],
        ['ファセット', '属性（サイズ、色、価格）から作る絞り込み。元データの質がそのまま出る']
      ],
      pitfalls: [
        '自由入力の属性（“Navy”、“navy blue”、“NVY”）で、絞り込みやフィードが壊れる。',
        'テキストの関連度だけで並べ、1ページ目が在庫切れ商品で埋まる。',
        'ゼロ件の検索語を無視する。お客様が欲しいのに見つけられないものの無料リストなのに。',
        '1つのSKUコードを別の商品に使い回し、在庫と販売履歴が混ざる。'
      ],
      uses: [
        '新しいカテゴリーを公開する前に属性モデルを作る。',
        'ゼロ件・低クリックの上位検索語を毎週見直す。',
        '新しいモールにつなぐ前に商品データを整える。'
      ],
      interview: [
        { q: '商品とSKUの違いは何ですか？', a: '商品はお客様が見る単位（1ページ）です。SKUはその商品のサイズと色などの1つの在庫単位で、独自の在庫数とコードを持ちます。' },
        { q: '検索する人は閲覧だけの人よりよく買います。検索でまず何を改善しますか？', a: 'ゼロ件や低クリックの検索語を調べ、同義語と誤字への対応を加え、欠けている属性を直し、在庫があってよく売れる商品が上に来るように順位付けします。改善の前後で検索経由のCVRを測ります。' }
      ]
    },
    'ecom-checkout-payments': {
      facts: [
        ['PSP', '決済代行会社：ホスティングフィールド、トークン、決済手段、入金'],
        ['トークン', 'カードの代わりの値。PSPの外では盗まれても使えない'],
        ['オーソリ（与信）', 'イシュアが承認し、カードの金額を保留する。まだお金は動かない'],
        ['売上確定（キャプチャ）', '保留された金額をショップが請求する。多くは発送時'],
        ['精算', 'PSPが手数料を引いて、決まった日程でショップに入金する'],
        ['3-D Secure', 'カード会員本人が支払っていることをイシュアが確認する仕組み（アプリ、コード、生体認証）']
      ],
      pitfalls: [
        'ホスティングフィールドやPSPのSDKを使わず、カード番号を自社サーバーに送る。',
        '発送できないかもしれない商品を注文時に売上確定し、あとで返金する（手数料がかかり、お客様も不満）。',
        '発送に時間がかかり、オーソリの有効期限が切れてしまう。',
        '長い入力フォームと会員登録の強制。ゲスト購入とウォレットを用意する。'
      ],
      uses: [
        '予約商品で、注文時に売上確定するか発送時にするかを決める。',
        'PSPの入金と注文を経理で突き合わせる。',
        '決済が断られた理由をサポート担当に説明する：どこが「いいえ」と言ったのか？'
      ],
      interview: [
        { q: 'オーソリと売上確定の違いは何ですか？', a: 'オーソリはカードを確認して金額を保留し、売上確定で実際にお金を請求します。ショップはチェックアウト時にオーソリし、発送時に売上確定することが多いです。' },
        { q: 'なぜPSPのホスティングフィールドを使うのですか？', a: 'カード情報が直接PSPに送られるので、ショップはトークンしか扱いません。漏えいのリスクが下がり、PCI DSSの対応範囲もずっと小さくなります。' }
      ]
    },
    'ecom-fulfilment-returns': {
      facts: [
        ['OMS', '受注管理システム：注文ステータス、引当、分割、キャンセル、返品'],
        ['販売可能在庫（ATS）', '実在庫 − 引当 − 安全在庫。表示すべき在庫'],
        ['安全在庫', '同期の遅れや数え間違いに備えて、チャネルごとに少し確保しておく数'],
        ['売り越し', '出荷できる以上に売ること。キャンセルと不満なお客様で終わる'],
        ['RMA', '返品承認：理由つきで承認された返品依頼'],
        ['返品率', '返品数 ÷ 出荷した注文数。食品よりファッションでずっと高くなりやすい']
      ],
      pitfalls: [
        'サイトに「販売可能在庫」ではなく「実在庫」を表示する。',
        '大型セール中にモールの在庫を1時間ごとにしか同期しない。',
        '検品前に返金し、壊れた返品や空の返品にも全額を払ってしまう。',
        '返品理由を記録せず、誰も原因を直せない。'
      ],
      uses: [
        'セールの前にチャネルごとの安全在庫を決める。',
        '商品ごとに返品理由を追い、サイズや品質の問題を見つける。',
        '安い商品は返品を受けるか、返品なしで返金するかを決める。'
      ],
      interview: [
        { q: 'ECショップで売り越しはどうして起きますか？', a: '在庫が同期される前に2つのチャネルが最後の在庫を売る、あるいは引当済みの実在庫をサイトが表示している場合です。在庫の情報源を1つにし、チェックアウト時に引き当て、安全在庫と素早い更新で防ぎます。' },
        { q: '返品のコストは返金以外に何がありますか？', a: '返送料、処理と検品、再梱包、売れない商品の廃棄、サポートの時間、そして最初の配送料です。' }
      ]
    },
    'ecom-systems-kpis': {
      facts: [
        ['ヘッドレスコマース', 'ストアフロントをコマースのバックエンドから切り離し、APIでやり取りする'],
        ['CDP', '顧客データ基盤：イベントとプロフィールをつなげて顧客ごとに1つのビューにする'],
        ['イベント', '何かが起きた記録（閲覧、カート追加、注文、出荷）。時刻とIDを持つ'],
        ['CAC', '顧客獲得単価 = マーケティング費 ÷ 新規顧客数'],
        ['LTV', '顧客生涯価値：お客様がショップとの付き合いの中でもたらす粗利'],
        ['LTV : CAC', '初回獲得コストが何倍になって戻るか。3 : 1 がよくある目安']
      ],
      pitfalls: [
        'LTVを粗利ではなく売上で計算し、どのチャネルも黒字に見えてしまう。',
        'CACの計算で新規顧客とリピート顧客を混ぜる。',
        'システムごとに「注文」の数え方が違い、ダッシュボードが食い違う。',
        '公開後に計測を追加し、必要な履歴がすでに失われている。'
      ],
      uses: [
        'ECプロジェクトの最初の週にシステム構成図を描く。',
        '開発者と一緒にイベント辞書（名前、項目、担当）を作る。',
        '1人の顧客獲得にマーケティングがいくら使ってよいかを決める。'
      ],
      interview: [
        { q: 'ECショップのLTVはどう計算しますか？', a: '客単価 × 粗利率 × 年間注文回数 × 顧客でいる見込み年数です。できれば実際のコホートから、返品を引いて計算し、CACと比べます。' },
        { q: '1件の注文はどのシステムを通りますか？', a: 'ストアフロントと検索、カートとチェックアウト、PSP、OMS、WMSと配送業者、連絡のためのCRM、そしてデータウェアハウスにつながるイベントストリームです。' }
      ]
    }
  });
})();
