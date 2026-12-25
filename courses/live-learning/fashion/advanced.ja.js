/* Fashion & Apparel track: Advanced lessons (level 'adv'): risks, regulations, digital and AI use cases.
 * 1. Markdown timing and price optimisation  2. Online returns and AI size advice
 * 3. Traceability, labels and supply-chain risk.
 * Uses the stage kit window.TFASHION from core.js (paint() shows exactly the listed keys, so every step
 * paints its full end state). Notes lines are found by fixed keys with at(). Every number on stage comes from
 * the fixed data below, with checks that throw if it drifts. Every class and id starts with tfashion-.
 * People, companies and figures are fictional examples; laws are named only where the facts are settled. */
(function () {
  'use strict';
  var K = window.TFASHION;
  var yen = K.yen, ym = K.ym, n = K.n, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp, F = K.fmt;
  var S = [];
  var sideOf = function (st) {
    return function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
  };

  /* ======================= 1. Markdown timing ======================= */
  (function () {
    var st = K.stage('tfashion-a1-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('markdown-timing', [
      ['h1', '# 16週のうち10週目、コートが2,000着残っている'],
      ['px', '定価 ¥20,000 · 原価 ¥7,000（支払い済み）'],
      ['', ''],
      ['h2', '# プランA：待ってから大きく下げる'],
      ['pa', '13週目まで定価 · 14週目から50%オフ'],
      ['h3', '# プランB：早く小さく下げる'],
      ['pb', '11週目から20%オフ · 14週目から40%オフ'],
      ['left', '最後に残った分 → 1着¥2,000で在庫処分業者へ'],
      ['', ''],
      ['h4', '# 価格最適化モデル'],
      ['model', '入力：販売実績、在庫、残り週数、価格への反応'],
      ['rules', 'ルール：下限価格、ブランドのルール、セール日程'],
      ['', ''],
      ['take', '→ 早く小さな値下げは、遅く大きな値下げに勝つことが多い']
    ]);
    var at = nt.at;
    var START = 2000, TICKET = 20000, COST = 7000, JOB = 2000;
    var WK = [11, 12, 13, 14, 15, 16];
    /* weekly units sold and the price each week (model estimates for a fictional coat) */
    var PA = { u: [100, 90, 80, 400, 350, 300], p: [1, 1, 1, 0.5, 0.5, 0.5] };
    var PB = { u: [200, 190, 180, 380, 330, 290], p: [0.8, 0.8, 0.8, 0.6, 0.6, 0.6] };
    var calc = function (P) {
      var sold = sum(P.u), rev = sum(P.u.map(function (u, k) { return u * TICKET * P.p[k]; }));
      var lft = START - sold;
      return { sold: sold, left: lft, rev: rev, job: lft * JOB, total: rev + lft * JOB };
    };
    var A = calc(PA), B = calc(PB), GAIN = B.total - A.total;
    if (A.sold !== 1320 || A.left !== 680 || A.total !== 17260000 || B.sold !== 1570 || B.left !== 430 || B.total !== 21980000 ||
      GAIN !== 4720000 || START * COST !== 14000000) throw new Error('markdown-timing: data');
    var X0 = 120, DX = 62, BW = 40, SCL = 0.25;
    var rows = { a: 190, b: 340 };
    var hy = function (v) { return Math.round(v * SCL); };
    var bx = function (k) { return X0 + k * DX; };
    var row = function (t, P, R, tone) {
      return I(t + 'lab', 16, rows[t] - 60, '<b>' + (t === 'a' ? 'プランA' : 'プランB') + '</b>', { w: 96, cls: 'tfashion-blab ' + tone }) +
        I(t + 'ax', X0 - 10, rows[t], '', { w: 6 * DX, h: 2, cls: 'tfashion-axis' }) +
        P.u.map(function (u, k) {
          var off = Math.round((1 - P.p[k]) * 100);
          return I(t + 'b' + k, bx(k), rows[t] - hy(u), '<span>' + n(u) + '</span>', { w: BW, h: hy(u), cls: 'tfashion-col tfashion-vbar ' + (off ? (off >= 50 ? 'red' : 'amber') : 'green') }) +
            I(t + 'p' + k, bx(k) - 10, rows[t] + 4, off ? '−' + off + '%' : '定価', { w: BW + 20, cls: 'tfashion-tick' });
        }).join('') +
        I(t + 'res', 484, rows[t] - 92, K.tile('入金額', ym(R.total), F('販売 {0} · 残り {1}', n(R.sold), n(R.left))), { w: 108, cls: 'tfashion-tile ' + tone });
    };
    var rowKeys = function (t) { return [t + 'lab', t + 'ax'].concat(range(6).map(function (k) { return t + 'b' + k + ' ' + t + 'p' + k; })).join(' '); };
    var axis = 'wk ' + K.keys('wl', 6);
    S.push({
      level: 'adv', id: 'markdown-timing', title: '値下げのタイミングと価格最適化', pillar: '価格', file: 'markdown-timing.md',
      tag: '同じ2,000着のコートでも、遅く深くではなく早く浅く値下げを始めると<b>' + ym(GAIN) + ' 多くの現金</b>が入ります。',
      code: nt.code,
      html:
        I('wk', 16, 30, '週', { w: 96, cls: 'tfashion-cap' }) +
        WK.map(function (w, k) { return I('wl' + k, bx(k) - 10, 30, String(w), { w: BW + 20, cls: 'tfashion-mon' }); }).join('') +
        row('a', PA, A, 'blue') + row('b', PB, B, 'green') +
        I('t0', 600, 236, K.tile('残りのコート', n(START), F('売り切るまで{0}週', WK.length)), { w: 188, cls: 'tfashion-tile gray' }) +
        I('t1', 600, 310, K.tile('支払い済みの原価', ym(START * COST, 1), 'サンクコスト：判断を変えない'), { w: 188, cls: 'tfashion-tile purple' }) +
        I('gain', 600, 236, K.tile('プランBの上乗せ', '+' + ym(GAIN), F('{0} 対 {1}', ym(B.total), ym(A.total))), { w: 188, cls: 'tfashion-tile green' }) +
        I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
        /* the model */
        I('mi0', 30, 70, K.node('販売実績', 'SKU・店舗・週ごと'), { w: 150, h: 50, cls: 'tfashion-node blue' }) +
        I('mi1', 30, 132, K.node('在庫と残り週数', '売り切る必要がある量'), { w: 150, h: 50, cls: 'tfashion-node blue' }) +
        I('mi2', 30, 194, K.node('価格への反応', '価格と販売の関係'), { w: 150, h: 50, cls: 'tfashion-node blue' }) +
        I('mm', 240, 120, K.node('最適化モデル', '多くの価格の道筋を試す'), { w: 150, h: 76, cls: 'tfashion-node purple' }) +
        I('mo', 450, 120, K.node('推奨される値下げ', 'SKU・週ごと'), { w: 130, h: 76, cls: 'tfashion-node green' }) +
        I('mh', 440, 220, K.node('MDが承認', 'または修正'), { w: 150, h: 56, cls: 'tfashion-node amber' }) +
        LL.svg(st.W('w0', 'M 180 95 L 236 140') + st.W('w1', 'M 180 157 L 236 157') + st.W('w2', 'M 180 219 L 236 176') +
          st.W('w3', 'M 390 158 L 446 158') + st.W('w4', 'M 515 196 L 515 216')) +
        I('rules', 30, 282, li('<b>ガードレール：</b>下限価格、ブランドのルール（値引きしないブランドもある）、店舗のセール日程、そして追加発注中の商品は値下げしないこと。'), { w: 550, cls: 'card amber tfashion-card' }) +
        I('moral', 0, 392, '<span>早く小さな値下げは、遅く大きな値下げに勝つことが多い</span>', { w: 800, cls: 'moral tfashion-moral' }),
      steps: [
        { line: at('h1', 'px'), say: F('16週のシーズンの10週目：<b>{0}着</b>のコートが{1}でまだ在庫にあります。売り切るまで6週です。', n(START), yen(TICKET)), run: function (a) {
          side(a, '値下げの判断', ['いつ、どこまで下げるか？', '待った1週は、売れる1週を失うこと。']);
          st.paint(a, axis + ' side t0 t1');
        }, wait: 3600 },
        { line: at('px'), say: F('原価{0}はすでに支払い済みで、<b>サンクコスト</b>です。問題は、残りのコートがいくらの現金を生むかだけです。', ym(START * COST, 1)), run: function (a) {
          side(a, 'サンクコスト', ['支払った額は無視する。', 'これからの現金だけを比べる。']);
          st.paint(a, axis + ' side t0 t1');
          a.flash(st.id('t1'));
        }, wait: 3800 },
        { line: at('h2', 'pa'), say: 'プランAは待ちます。13週目まで<b>定価</b>（売上は落ち続ける）、最後の3週は<b>50%オフ</b>です。', run: function (a) {
          side(a, 'プランA', ['需要が戻るのを期待する。', '最後に大きく下げる。']);
          st.paint(a, axis + ' ' + rowKeys('a') + ' side');
        }, wait: 3800 },
        { line: at('left'), say: F('プランAは{0}着を販売し、<b>{1}着</b>が残って在庫処分業者（在庫の買取業者）に{2}で売られます。現金：<b>{3}</b>。', n(A.sold), n(A.left), yen(JOB), ym(A.total)), run: function (a) {
          side(a, 'プランAの結果', [F('売上 {0}', ym(A.rev)), F('処分 {0}', ym(A.job))]);
          st.paint(a, axis + ' ' + rowKeys('a') + ' ares side');
        }, wait: 3800 },
        { line: at('h3', 'pb'), say: 'プランBは早く下げます。需要がまだある11週目から<b>20%オフ</b>、14週目から40%オフです。', run: function (a) {
          side(a, 'プランB', ['ここでは小さな値下げで週販が倍になる。', 'よい価格で売れる週が増える。']);
          st.paint(a, axis + ' ' + rowKeys('a') + ' ares ' + rowKeys('b') + ' side');
        }, wait: 3800 },
        { line: at('left'), say: F('プランBは<b>{0}着</b>を販売し、{1}着が残り、<b>{2}</b>が入ります。', n(B.sold), n(B.left), ym(B.total)), run: function (a) {
          side(a, 'プランBの結果', [F('売上 {0}', ym(B.rev)), F('処分 {0}', ym(B.job))]);
          st.paint(a, axis + ' ' + rowKeys('a') + ' ares ' + rowKeys('b') + ' bres side');
        }, wait: 3800 },
        { line: at('pb', 'left'), say: F('プランBが<b>{0}</b>上回ります。まだコートが欲しい時期に売れ、処分業者に回る分も減りました。', ym(GAIN)), run: function (a) {
          side(a, 'Bが勝つ理由', ['シーズン終盤に需要は消える。', '遅い値下げは、縮む市場で売ることになる。']);
          st.paint(a, axis + ' ' + rowKeys('a') + ' ares ' + rowKeys('b') + ' bres side gain');
          a.flash(st.id('gain'));
        }, wait: 4000 },
        { line: at('h4', 'model'), say: '<b>価格最適化</b>ソフトは、これをすべてのSKUと店舗で行います。価格に対する売上の反応を推定し、多くの価格の道筋を試します。', run: function (a) {
          st.paint(a, 'mi0 mi1 mi2 mm mo w0 w1 w2 w3');
          a.send(st.id('mm'), st.id('mo'), '%');
        }, wait: 4200 },
        { line: at('rules'), say: '決めるのは人です。モデルが提案し、ブランドが決めたガードレールの中で<b>MDが承認</b>します。', run: function (a) {
          st.paint(a, 'mi0 mi1 mi2 mm mo mh w0 w1 w2 w3 w4 rules');
        }, wait: 4200 },
        { line: at('take'), say: 'ソフトがなくても教訓は同じです。<b>需要があるうちに</b>動くこと。奇跡を待つのが一番高くつきます。', run: function (a) {
          side(a, 'まとめ', ['サンクコストでなく、これからの現金で決める。', '早く浅く下げ、処分に回す分を減らす。']);
          st.paint(a, axis + ' ' + rowKeys('a') + ' ares ' + rowKeys('b') + ' bres side gain moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'markdown-timing': {
        facts: [['値下げ（マークダウン）', '在庫を売り切るための恒久的な値下げ。販促は一時的なもの。'],
          ['サンクコスト', 'どの判断でも取り戻せない、すでに使ったお金。判断の基準にしてはいけない。'],
          ['価格弾力性', '価格が変わったとき、販売数がどれだけ変わるか。'],
          ['在庫処分業者', '残った在庫を安い価格でまとめて買う業者。'],
          ['価格最適化', '価格への反応を推定し、最も多く稼げる値下げの道筋を勧めるソフト。']],
        pitfalls: ['シーズン終盤に定価販売が戻るのを待つ。',
          '値下げを、全体の入金額ではなく1点あたりの粗利で判断する。',
          '追加発注中の商品や、値引きしないブランドの商品をモデルに値下げさせる。'],
        uses: ['シーズン後半の週次値下げ会議。', '処分の道筋を選ぶ：値下げ、アウトレット、処分業者。',
          '価格最適化ソフトの投資対効果の検討。'],
        interview: [{ q: '残った在庫の支払い済み原価が、値下げの判断に関係ないのはなぜですか？',
          a: 'サンクコストだからです。次に何をしても同じです。正しい選択は、残りの商品から今後最も多くの現金を生む価格の道筋です。' }]
      }
    });
  })();

  /* ======================= 2. Online returns and AI size advice ======================= */
  (function () {
    var st = K.stage('tfashion-a2-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('returns-fit', [
      ['h1', '# Kaze Mode のオンラインストア（架空）、1か月'],
      ['orders', '注文10,000件 · 返品3,000件（30%）'],
      ['', ''],
      ['h2', '# 返品1件のコスト'],
      ['cost', '返送料 + 検品・再梱包 + 再販時の損失'],
      ['why', '理由：小さすぎ、大きすぎ、イメージと違う、品質、気が変わった'],
      ['brk', 'ブラケティング：MとLを注文し、片方を返す'],
      ['', ''],
      ['h3', '# AIのサイズ提案'],
      ['ai', '身長、普段のサイズ、過去に残した品と返品を使う'],
      ['eff', 'サイズ返品 −30% → 月495件の返品減'],
      ['grade', '返品はA / B / Cに素早く仕分ける'],
      ['', ''],
      ['take', '→ 返品の多くはサイズの問題：規約だけでなくサイズを直す']
    ]);
    var at = nt.at;
    var ORD = 10000, RATE = 0.3, RET = Math.round(ORD * RATE);
    var COSTS = [['返送料', 700], ['検品・再梱包', 700], ['再販時の損失（平均）', 800]];
    var PER = sum(COSTS.map(function (c) { return c[1]; })), MONTH = RET * PER;
    var WHY = [['小さすぎ', 0.30, 'red'], ['大きすぎ', 0.25, 'red'], ['イメージと違う', 0.20, 'amber'], ['品質', 0.10, 'gray'], ['気が変わった', 0.15, 'gray']];
    var FIT = WHY[0][1] + WHY[1][1], FIT_N = Math.round(RET * FIT), CUT = 0.3, SAVED = Math.round(FIT_N * CUT), SAVE_Y = SAVED * PER;
    if (RET !== 3000 || PER !== 2200 || MONTH !== 6600000 || Math.abs(sum(WHY.map(function (w) { return w[1]; })) - 1) > 1e-9 ||
      FIT_N !== 1650 || SAVED !== 495 || SAVE_Y !== 1089000) throw new Error('returns-fit: data');
    /* reason bars */
    var RX = 170, RY = 70, RH = 34, RW = 360;
    var why = range(5).map(function (k) { return 'rl' + k + ' rb' + k; }).join(' ');
    /* cost bar */
    var CX = 30, CY = 120, CW = 540;
    var cx = [];
    COSTS.reduce(function (x, c, k) { cx[k] = x; return x + c[1]; }, 0);
    var html =
      /* funnel */
      I('f0', 30, 90, K.tile('注文', n(ORD)), { w: 160, cls: 'tfashion-tile blue' }) +
      I('f1', 230, 90, K.tile('手元に残した', n(ORD - RET), pct(1 - RATE)), { w: 160, cls: 'tfashion-tile green' }) +
      I('f2', 230, 186, K.tile('返品', n(RET), pct(RATE)), { w: 160, cls: 'tfashion-tile red' }) +
      LL.svg(st.W('fw0', 'M 190 120 L 226 120') + st.W('fw1', 'M 190 130 C 210 130, 205 214, 226 214') +
        st.W('aw0', 'M 175 210 L 213 210') + st.W('aw1', 'M 362 210 L 428 210')) +
      /* cost of one return */
      I('ccap', CX, CY - 32, F('返品1件のコストは{0}', yen(PER)), { w: 400, cls: 'tfashion-cap' }) +
      COSTS.map(function (c, k) {
        return I('c' + k, CX + Math.round(cx[k] / PER * CW), CY, '<span>' + yen(c[1]) + '</span>', { w: Math.round(c[1] / PER * CW) - 2, h: 40, cls: 'tfashion-seg ' + ['blue', 'purple', 'red'][k] }) +
          I('cl' + k, CX + Math.round(cx[k] / PER * CW), CY + 46, c[0], { w: Math.round(c[1] / PER * CW) - 2, cls: 'tfashion-xl' });
      }).join('') +
      I('cm', CX, 230, K.tile('月の返品コスト', yen(MONTH), F('{0} × {1}', n(RET), yen(PER))), { w: 260, cls: 'tfashion-tile red' }) +
      /* reasons */
      I('rcap', 30, 36, F('{0}点が返品された理由', n(RET)), { w: 400, cls: 'tfashion-cap' }) +
      WHY.map(function (w, k) {
        return I('rl' + k, 16, RY + k * RH, w[0], { w: RX - 26, cls: 'tfashion-xl tfashion-rl' }) +
          I('rb' + k, RX, RY + k * RH, '<span>' + pct(w[1]) + '</span>', { w: Math.round(w[1] / 0.3 * RW * 0.9), h: RH - 8, cls: 'tfashion-bar ' + w[2] });
      }).join('') +
      I('fit', RX, RY + 5 * RH + 8, F('サイズ：返品の{0} = {1}点', pct(FIT), n(FIT_N)), { w: 300, cls: 'tfashion-tag red' }) +
      /* bracketing */
      I('bk0', 30, 90, K.node('注文', '同じジャケットのMとL'), { w: 145, h: 60, cls: 'tfashion-node blue' }) +
      I('bk1', 217, 90, K.node('家で両方試す', 'Lが合う'), { w: 145, h: 60, cls: 'tfashion-node gray' }) +
      I('bk2', 404, 90, K.node('Mを返品', '返品が1件増える'), { w: 145, h: 60, cls: 'tfashion-node red' }) +
      LL.svg(st.W('bw0', 'M 175 120 L 213 120') + st.W('bw1', 'M 362 120 L 400 120')) +
      /* AI size advice */
      I('ai0', 30, 180, K.node('身長、普段のサイズ', 'よく着るブランド'), { w: 145, h: 60, cls: 'tfashion-node blue' }) +
      I('ai1', 217, 180, K.node('サイズモデル', '残した品と返品から学ぶ'), { w: 145, h: 60, cls: 'tfashion-node purple' }) +
      I('ai2', 432, 180, K.node('「Lがおすすめです」', '似た人の多くがLを残した'), { w: 145, h: 60, cls: 'tfashion-node green' }) +
      I('save', 30, 266, K.tile('月の返品減', n(SAVED), F('サイズ返品{0}件 × {1}', n(FIT_N), pct(CUT))), { w: 200, cls: 'tfashion-tile green' }) +
      I('save2', 250, 266, K.tile('月の削減額', yen(SAVE_Y), F('{0} × {1}', n(SAVED), yen(PER))), { w: 200, cls: 'tfashion-tile green' }) +
      /* grading */
      I('g0', 30, 80, K.node('A：新品同様', '今週中に販売に戻す'), { w: 170, h: 56, cls: 'tfashion-node green' }) +
      I('g1', 215, 80, K.node('B：小さな傷', 'アウトレットか中古'), { w: 170, h: 56, cls: 'tfashion-node amber' }) +
      I('g2', 400, 80, K.node('C：破損', 'リサイクル'), { w: 170, h: 56, cls: 'tfashion-node red' }) +
      I('glev', 30, 160, li('ほかの手段：実寸とモデル着用写真、レビューの「小さめ」というメモ、返品手数料。手数料は返品を減らすが注文も減らす。'), { w: 540, cls: 'card gray tfashion-card' }) +
      I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
      I('moral', 0, 392, '<span>返品の多くはサイズの問題：規約だけでなくサイズを直す</span>', { w: 800, cls: 'moral tfashion-moral' });
    S.push({
      level: 'adv', id: 'returns-fit', title: 'オンライン返品とAIのサイズ提案', pillar: 'デジタル', file: 'returns-fit.md',
      tag: '返品は1件ごとに<b>' + yen(PER) + '</b>かかり、その半分以上は<b>サイズ</b>の問題で、データで予測できます。',
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 'orders'), say: F('あるオンラインストアは月に<b>{0}</b>件の注文を出荷し、<b>{1}</b>件が返品されます。ファッションのECでは、返品率が高いのは普通です。', n(ORD), n(RET)), run: function (a) {
          side(a, '返品無料', ['お客様は家で服を試す。', '返品の費用は店が払う。']);
          st.paint(a, 'f0 f1 f2 fw0 fw1 side');
        }, wait: 3600 },
        { line: at('h2', 'cost'), say: F('返品1件のコストは<b>{0}</b>です。返送料、検品と再梱包、そして定価で売れなくなったときの損失です。', yen(PER)), run: function (a) {
          side(a, '返品1件のコスト', ['再販時の損失：遅れて戻る品、着用された品、季節外れの品がある。']);
          st.paint(a, 'ccap ' + K.keys('c', 3) + ' ' + K.keys('cl', 3) + ' side');
        }, wait: 4000 },
        { line: at('cost'), say: F('1か月で<b>{0}</b>になります。カスタマーサービスの時間は含みません。', yen(MONTH)), run: function (a) {
          side(a, '1か月', [F('返品{0}件', n(RET)), F('× 1件{0}', yen(PER))]);
          st.paint(a, 'ccap ' + K.keys('c', 3) + ' ' + K.keys('cl', 3) + ' cm side');
          a.flash(st.id('cm'));
        }, wait: 3600 },
        { line: at('why'), say: F('なぜ返品されるのか？ <b>小さすぎ</b>と<b>大きすぎ</b>を合わせて{0}。サイズが最大の理由です。', pct(FIT)), run: function (a) {
          side(a, '返品理由', ['返品時にお客様が理由を選ぶ。', 'サイズが圧倒的に多い。']);
          st.paint(a, 'rcap ' + why + ' fit side');
        }, wait: 4000 },
        { line: at('brk'), say: 'サイズに自信がない多くのお客様は<b>ブラケティング</b>をします。2サイズを注文して1つを返すので、返品は最初から予定されています。', run: function (a) {
          side(a, 'ブラケティング', ['サイズ表が信頼されていないサイン。', 'ピッキングと配送が倍になる。']);
          st.paint(a, 'bk0 bk1 bk2 bw0 bw1 side');
        }, wait: 3800 },
        { line: at('h3', 'ai'), say: '<b>AIのサイズ提案</b>は何百万件もの注文から学びます。体格が似ていて似たブランドを着る人が、どのサイズを<b>手元に残した</b>か、です。', run: function (a) {
          side(a, 'サイズモデル', ['残した品と返品から学ぶ。', 'データが増えるほど良くなる。', 'お客様は無視してもよい。']);
          st.paint(a, 'bk0 bk1 bk2 bw0 bw1 ai0 ai1 ai2 aw0 aw1 side');
          a.send(st.id('ai1'), st.id('ai2'), 'L');
        }, wait: 4000 },
        { line: at('eff'), say: F('提案でサイズ返品が{0}減れば、毎月<b>{1}件の返品減</b>、約<b>{2}</b>の削減です。', pct(CUT), n(SAVED), yen(SAVE_Y)), run: function (a) {
          side(a, '投資対効果', ['A/Bテストで測る：', '訪問者の半分に提案を見せる。']);
          st.paint(a, 'ai0 ai1 ai2 aw0 aw1 save save2 side');
          a.flash(st.ids('save save2'));
        }, wait: 4000 },
        { line: at('grade'), say: '戻ってきた返品は<b>素早く仕分け</b>ます。今週販売に戻るA品のコートは、来月より価値があります。', run: function (a) {
          side(a, 'スピードが大事', ['季節の価値は毎週下がる。', '仕分け、再入庫、または外へ回す。']);
          st.paint(a, 'g0 g1 g2 side');
        }, wait: 3800 },
        { line: at('grade'), say: 'ほかの手段：正直な写真と実寸、「小さめ」などのレビューのメモ、返品手数料。手数料には別のコストがあります。', run: function (a) {
          side(a, 'トレードオフ', ['返品手数料は返品を減らすが、', '注文をやめるお客様もいる。']);
          st.paint(a, 'g0 g1 g2 glev side');
        }, wait: 4000 },
        { line: at('take'), say: '規約を厳しくするのは対症療法です。返品の多くは<b>サイズ</b>から始まり、より良いデータとコンテンツで防げます。', run: function (a) {
          side(a, 'まとめ', ['理由を測る。', 'まずサイズとコンテンツを直す。']);
          st.paint(a, 'rcap ' + why + ' fit side moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'returns-fit': {
        facts: [['返品率', '返品点数 ÷ 出荷点数（または返品注文 ÷ 注文）。どちらで報告するか決めておく。'],
          ['ブラケティング', '複数のサイズや色を注文し、1つを残して残りを返すこと。'],
          ['リバースロジスティクス', '返品後に起きるすべて：輸送、検品、仕分け、再入庫。'],
          ['サイズレコメンド', '体のデータ、ブランドの履歴、過去に残した品と返品からサイズを提案するモデル。'],
          ['A/Bテスト', '変更を訪問者の半分に見せ、残りの半分と結果を比べる。']],
        pitfalls: ['返品手数料の削減効果を数えて、失う注文を数えない。',
          'どのサイズが合わなかったかを示す返品を使わず、販売データだけでサイズモデルを学習させる。',
          'シーズンが終わるまで返品在庫を何週間も仕分けずに置く。'],
        uses: ['フィット技術の投資対効果の検討。', '分析に使える返品理由コードの設計。',
          '大型セール後のリバースロジスティクスの能力計画。'],
        interview: [{ q: 'サイズツールのベンダーが「返品が30%減る」と言います。どう検証しますか？',
          a: 'A/Bテストを行います。十分な週数、訪問者の半分にサイズ提案を見せ、半分には見せません。前後の全体返品率ではなく（季節や販促で歪みます）、グループ間でサイズ関連の返品とコンバージョンを比べます。' }]
      }
    });
  })();

  /* ======================= 3. Traceability, labels and supply-chain risk ======================= */
  (function () {
    var st = K.stage('tfashion-a3-');
    var I = st.I, side = sideOf(st);
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var nt = K.notes('supply-chain-risk', [
      ['h1', '# Tシャツ1枚、5つの階層'],
      ['t0', 'ブランド → 縫製工場（Tier 1）→ 生地工場（Tier 2）'],
      ['t1', '→ 紡績工場（Tier 3）→ 綿花農場と綿繰り（Tier 4）'],
      ['vis', '階層が深くなるほど見えなくなる'],
      ['', ''],
      ['h2', '# デューデリジェンスの輪'],
      ['dd', '把握 → リスク評価 → 対応 → 追跡 → 報告'],
      ['laws', '法律とガイドラインが、選択ではなく義務にしている'],
      ['', ''],
      ['h3', '# 日本の品質表示'],
      ['lbl', '繊維の組成、取扱い表示記号、責任者'],
      ['', ''],
      ['h4', '# ツール'],
      ['tools', 'サプライヤーの把握、繊維の検査、デジタル製品パスポート'],
      ['', ''],
      ['take', '→ 見えない階層のリスクは管理できない']
    ]);
    var at = nt.at;
    /* tiers: [key, title, sub, share of suppliers known (Kumo Apparel, fictional), tone] */
    var T = [['b', 'ブランド', 'Kumo Apparel', 1, 'blue'],
      ['t1', 'Tier 1', '縫製工場', 1, 'green'],
      ['t2', 'Tier 2', '生地工場', 0.7, 'green'],
      ['t3', 'Tier 3', '紡績工場', 0.3, 'amber'],
      ['t4', 'Tier 4', '綿花農場、綿繰り', 0.05, 'red']];
    var RISKS = [['r1', '火災・安全', 1], ['r2', '化学物質', 2], ['r3', '強制労働', 4]];
    if (T.length !== 5 || T[3][3] !== 0.3 || T[4][3] !== 0.05) throw new Error('supply-chain-risk: data');
    var NX = 24, DX = 156, NW = 132, NY = 70, NH = 58;
    var tx = function (k) { return NX + k * DX; };
    var VB = 262, VH = 70;
    var chain = T.map(function (t) { return 'n' + t[0]; }).join(' ') + ' ' + range(4).map(function (k) { return 'cw' + k; }).join(' ');
    var vis = range(5).map(function (k) { return 'v' + k + ' vl' + k; }).join(' ') + ' vax vcap';
    var dd = ['把握', 'リスク評価', '対応', '追跡', '報告'];
    var DC = [300, 240], DR = 105;
    var dpos = function (k) { var ang = -Math.PI / 2 + k * 2 * Math.PI / 5; return [Math.round(DC[0] + DR * Math.cos(ang)), Math.round(DC[1] + DR * Math.sin(ang))]; };
    var html =
      LL.svg(range(4).map(function (k) { return st.W('cw' + k, 'M ' + (tx(k) + NW) + ' ' + (NY + NH / 2) + ' L ' + (tx(k + 1) - 4) + ' ' + (NY + NH / 2)); }).join('') +
        st.W('ring', 'M ' + DC[0] + ' ' + (DC[1] - DR) + ' A ' + DR + ' ' + DR + ' 0 1 1 ' + (DC[0] - 1) + ' ' + (DC[1] - DR), { cls: 'dashed', marker: 'none' })) +
      T.map(function (t, k) {
        var h = Math.round(t[3] * VH);
        return I('n' + t[0], tx(k), NY, K.node(t[1], t[2]), { w: NW, h: NH, cls: 'tfashion-node ' + t[4] }) +
          I('v' + k, tx(k) + 36, VB - h, '<span>' + pct(t[3]) + '</span>', { w: 60, h: Math.max(h, 2), cls: 'tfashion-col tfashion-vbar ' + t[4] }) +
          I('vl' + k, tx(k), VB + 6, t[1], { w: NW, cls: 'tfashion-xl' });
      }).join('') +
      I('vax', NX, VB, '', { w: 5 * DX - 24, h: 2, cls: 'tfashion-axis' }) +
      I('vcap', NX, VB + 26, 'ブランドが名前を挙げられるサプライヤーの割合（架空）', { w: 520, cls: 'tfashion-cap' }) +
      RISKS.map(function (r) { return I(r[0], tx(r[2]) + 4, NY + NH + 8, '⚠ ' + r[1], { w: NW - 8, cls: 'tfashion-tag red' }); }).join('') +
      dd.map(function (d, k) { var p = dpos(k); return I('d' + k, p[0] - 60, p[1] - 18, d, { w: 120, cls: 'tfashion-tag ' + ['blue', 'amber', 'green', 'purple', 'gray'][k] }); }).join('') +
      I('dcap', 200, 228, 'デューデリジェンス', { w: 200, cls: 'tfashion-cap tfashion-c' }) +
      I('laws', 16, 60, '<table class="tfashion-tbl tfashion-law"><tr><th>地域</th><th>ルール</th><th>求めること</th></tr>' +
        '<tr><td>日本</td><td>責任あるサプライチェーン等における人権尊重のためのガイドライン（2022年）</td><td>企業がサプライヤーとともに人権リスクを特定し、対処する。</td></tr>' +
        '<tr><td>米国</td><td>ウイグル強制労働防止法（2022年）</td><td>新疆で全部または一部が作られた製品は、輸入者が反証しない限り強制労働によるものと推定される。</td></tr>' +
        '<tr><td>EU</td><td>エコデザイン規則（2024年）</td><td>大企業は売れ残った衣料品と靴を廃棄できない。製品パスポートも予定されている。</td></tr>' +
        '<tr><td>OECD</td><td>衣類・履物セクターのデューデリジェンス・ガイダンス</td><td>多くのブランドが従う段階的な輪。</td></tr></table>', { w: 568, cls: 'card gray tfashion-card' }) +
      I('lbl', 30, 70, '<div class="tfashion-label"><b>綿 60% · ポリエステル 40%</b><span class="tfashion-care">◯ ⊡ △ ▭ ◻</span><small>表示者：Kumo Apparel 株式会社 · 03-0000-0000</small></div>', { w: 260, cls: 'tfashion-lbl' }) +
      I('lbltxt', 320, 70, li(F('日本の<b>家庭用品品質表示法</b>（{0}）は、衣料品に<b>繊維の組成</b>、<b>取扱い表示記号</b>、表示者の名前と連絡先を表示するよう求めています。', '家庭用品品質表示法')) +
        li('2016年12月から、取扱い表示記号は国際規格ISO 3758にそろえた<b>JIS L 0001</b>に従っています。'), { w: 260, cls: 'card blue tfashion-card' }) +
      I('tl0', 30, 90, K.node('サプライヤーの把握', '全階層、全拠点'), { w: 170, h: 60, cls: 'tfashion-node blue' }) +
      I('tl1', 215, 90, K.node('繊維の検査', '綿の産地を確かめる'), { w: 170, h: 60, cls: 'tfashion-node purple' }) +
      I('tl2', 400, 90, K.node('デジタル製品パスポート', 'QRコードでデータを持ち運ぶ'), { w: 170, h: 60, cls: 'tfashion-node green' }) +
      I('tlnote', 30, 176, li('AIは多言語の監査報告やサプライヤーのニュースを読む助けになるが、サプライヤーへの対応を決めるのは人です。'), { w: 540, cls: 'card gray tfashion-card' }) +
      I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
      I('note', 16, 312, '', { w: 768, cls: 'card gray tfashion-card' }) +
      I('moral', 0, 392, '<span>見えない階層のリスクは管理できない</span>', { w: 800, cls: 'moral tfashion-moral' });
    S.push({
      level: 'adv', id: 'supply-chain-risk', title: 'トレーサビリティ、品質表示、サプライチェーンのリスク', pillar: 'リスク', file: 'supply-chain-risk.md',
      tag: 'ブランドは縫製工場をよく知っていますが、最大のリスクは、最も見えにくい<b>3〜4階層</b>下にあることが多いのです。',
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 't0', 't1'), say: '綿のTシャツは<b>5つの階層</b>を通ります。ブランド、縫製工場、生地工場、紡績工場、そして綿花農場です。', run: function (a) {
          note(a, '各階層は別の会社で、国が違うことも多い。');
          st.paint(a, chain + ' note');
        }, wait: 3800 },
        { line: at('vis'), say: 'ブランドは<b>Tier 1</b>の工場はすべて名前を挙げられますが、その先の紡績工場は30%、農場は5%しか分かりません。', run: function (a) {
          note(a, '<b>Tier 1：</b>直接の契約と監査。<b>より深い階層：</b>サプライヤーのサプライヤーで、多くは不明。');
          st.paint(a, chain + ' ' + vis + ' note');
        }, wait: 4000 },
        { line: at('vis'), say: 'リスクはチェーン全体にあります。工場の<b>建物の安全</b>、生地工場や染色工場の<b>化学物質</b>、繊維の<b>強制労働</b>です。', run: function (a) {
          note(a, 'ブランドが最も見えていない階層に、最悪のリスクの一部がある。');
          st.paint(a, chain + ' r1 r2 r3 ' + vis + ' note');
        }, wait: 4000 },
        { line: at('h2', 'dd'), say: '責任あるブランドは<b>デューデリジェンスの輪</b>を回します。サプライヤーを把握し、リスクを評価し、対応し、結果を追跡して報告し、また繰り返します。', run: function (a) {
          side(a, '輪', ['最も高いリスクから始める。', 'サプライヤーと問題を直す。取引をやめるのは最後の手段。']);
          st.paint(a, 'ring ' + K.keys('d', 5) + ' dcap side');
        }, wait: 4000 },
        { line: at('laws'), say: 'ルールが義務にしています。日本の2022年の<b>ガイドライン</b>、米国の<b>強制労働</b>に関する輸入法、そして<b>売れ残った服の廃棄</b>を禁じるEUのルールです。', run: function (a) {
          st.paint(a, 'laws');
        }, wait: 4800 },
        { line: at('h3', 'lbl'), say: '日本で売られるすべての衣料品には<b>品質表示</b>があります。繊維の組成、取扱い表示記号、責任者です。', run: function (a) {
          side(a, '品質表示', ['繊維の組成の誤りは法律の問題。', '表示を印刷する前に生地を検査する。']);
          st.paint(a, 'lbl lbltxt side');
        }, wait: 4200 },
        { line: at('h4', 'tools'), say: 'ツールが役立ちます。<b>サプライヤー把握</b>のプラットフォーム、綿の産地を確かめる<b>繊維の検査</b>、そして<b>デジタル製品パスポート</b>です。', run: function (a) {
          side(a, 'デジタルツール', ['全階層のデータを、商品ごとにつなぐ。']);
          st.paint(a, 'tl0 tl1 tl2 side');
        }, wait: 4000 },
        { line: at('tools'), say: 'AIは何千もの監査報告やサプライヤーのニュースを読めますが、サプライヤーへの対応を<b>決めるのは人</b>です。', run: function (a) {
          side(a, 'AIは慎重に', ['リスクを早く知らせる。', '間違うこともある：出典を確かめる。']);
          st.paint(a, 'tl0 tl1 tl2 tlnote side');
        }, wait: 4000 },
        { line: at('take'), say: '最初の一歩はいつも同じです。チェーンを<b>より深く見る</b>こと。見えない階層のリスクは管理できません。', run: function (a) {
          note(a, '階層を把握し、最大のリスクから対応し、証拠を残す。');
          st.paint(a, chain + ' r1 r2 r3 ' + vis + ' note moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'supply-chain-risk': {
        facts: [['Tier 1 / 2 / 3 / 4', '縫製工場 / 生地工場 / 紡績工場 / 原料繊維：ブランドから一歩ずつ遠くなる。'],
          ['デューデリジェンス', 'サプライチェーンの害を見つけ、防ぎ、対処するための繰り返しのプロセス。'],
          ['UFLPA', '米国ウイグル強制労働防止法（2022年）：新疆に関係する製品は強制労働によるものと推定される。'],
          ['家庭用品品質表示法', '日本の家庭用品品質表示法：衣料品の表示に繊維の組成、取扱い方法、責任者を示す必要がある。'],
          ['JIS L 0001', '2016年12月からの日本の取扱い表示記号の規格。ISO 3758にそろえている。'],
          ['デジタル製品パスポート', '商品に結びついた製品データ（素材、産地、取扱い、リサイクル）。EUのエコデザイン規則で予定されている。']],
        pitfalls: ['Tier 1の工場だけを監査し、チェーンを「確認済み」と呼ぶ。',
          '最初の問題でサプライヤーを切り、労働者の状況をかえって悪くする。できる限りまず直す。',
          '生地を検査する前に、仕様書から表示を印刷する。'],
        uses: ['素材の産地についての税関やお客様の質問に備える。', 'サプライヤーのリスクダッシュボードを作る。',
          '日本へ出荷する前に品質表示を確認する。'],
        interview: [{ q: 'アパレルのサプライチェーンで、深い階層が最もリスクが高いことが多いのはなぜですか？',
          a: 'ブランドは契約がないため、ほとんど監査せず、名前さえ分からないことが多いからです。それでも繊維や生地の工程には強制労働や化学汚染などの深刻なリスクがあり、法律はますますブランドに責任を求めています。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
