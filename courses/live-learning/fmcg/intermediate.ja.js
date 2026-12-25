/* Consumer Goods & FMCG track: Intermediate lessons (level 'mid'): trade promotion maths, S&OP and demand
 * planning, and the maker's systems map (sample architecture) with its KPIs. Uses the kit window.TFMCG from core.js.
 * Notes lines are found by fixed keys (at('key')), so translations never break the lookup.
 * Every step paints its full end state; every number on stage comes from the fixed data below, with
 * checks that throw if it drifts. Every class and id starts with tfmcg- (CSS: core.css + intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFMCG;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];
  var sider = function (st) {
    return function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
  };

  /* ======================= 1. Trade promotion: does the deal pay? ======================= */
  (function () {
    var st = K.stage('tfmcg-m1-');
    var I = st.I, side = sider(st);
    var nt = K.notes('trade-promotion', [
      ['h1', '# 販促：その特売はもうかるか？'],
      ['base', 'ベースライン：販促がない場合に売れる量'],
      ['lift', 'アップリフト：販促週に増えたケース数'],
      ['dip', '- 販促後の落ち込み：買い物客が買いだめ済み'],
      ['cann', '- カニバリゼーション：自社ブランドから奪った売上'],
      ['', ''],
      ['h2', '# コストとリターン'],
      ['cost', 'コスト = 値引き × 販促中の全ケース + 協賛金'],
      ['gain', '利益 = 純増ケース × 1ケースあたり粗利益'],
      ['roi', 'ROI = (利益 − コスト) ÷ コスト'],
      ['', ''],
      ['h3', '# 設計し直す'],
      ['fix', '値引きを小さく + 陳列：コストは減り、伸びはほぼ同じ'],
      ['', ''],
      ['h4', '# まとめ'],
      ['take', '販促がなくても売れた分は数えない']
    ]);
    var at = nt.at;
    /* Karin Chips at Sakura Market, cases per week; promotion in week 3 */
    var BASE = 100, GP = 780;                     /* gross profit per case: net ¥1,560 − cost ¥780 */
    var A = [100, 100, 220, 80, 90, 100];          /* design A: ¥30 off a bag (¥360 a case) + ¥30,000 display fee */
    var CANN_A = 15, DISC_A = 360, FEE_A = 30000;
    var PROMO_B = 200, DIP_B = 10, CANN_B = 10, DISC_B = 180, FEE_B = 20000;   /* design B: ¥15 off + ¥20,000 fee */
    var LIFT_A = A[2] - BASE, DIP_A = (BASE - A[3]) + (BASE - A[4]);
    var INC_A = LIFT_A - DIP_A - CANN_A;
    var COST_A = A[2] * DISC_A + FEE_A, GAIN_A = INC_A * GP;
    var ROI_A = (GAIN_A - COST_A) / COST_A;
    var SUBSIDY = BASE * DISC_A;
    var INC_B = (PROMO_B - BASE) - DIP_B - CANN_B;
    var COST_B = PROMO_B * DISC_B + FEE_B, GAIN_B = INC_B * GP;
    var ROI_B = (GAIN_B - COST_B) / COST_B;
    if (LIFT_A !== 120 || DIP_A !== 30 || INC_A !== 75 || COST_A !== 109200 || GAIN_A !== 58500 || SUBSIDY !== 36000 ||
      Math.round(ROI_A * 100) !== -46 || INC_B !== 80 || COST_B !== 56000 || GAIN_B !== 62400 || Math.round(ROI_B * 100) !== 11) throw new Error('trade-promotion: data');
    var Y0 = 320, X0 = 40, DX = 84, CW = 50, SC = 1;
    var wk = range(6);
    var base = wk.map(function (k) { return 'b' + k; }).join(' ');
    var lab = wk.map(function (k) { return 'w' + k; }).join(' ');
    var frame = 'axis bl cap ' + lab;
    var tiles = 't0 t1 t2';
    var rate = function (r) { return (r < 0 ? '−' : '+') + Math.abs(Math.round(r * 100)) + '%'; };
    S.push({
      level: 'mid', id: 'trade-promotion', title: '販促：その特売はもうかるか？', pillar: '販促', file: 'trade-promotion.md',
      tag: '販促がもうかるのは、<b>増えた</b>ケースの利益が、<b>全</b>ケースへの値引きを上回るときだけです。',
      code: nt.code,
      html:
        I('cap', X0 - 10, 22, 'さくらマーケットのカリンチップス、週あたりケース数（破線：ベースライン ' + BASE + ')', { w: 520, cls: 'tfmcg-cap' }) +
        I('axis', X0 - 10, Y0, '', { w: 6 * DX + 6, h: 2, cls: 'tfmcg-axis' }) +
        wk.map(function (k) {
          var x = X0 + k * DX, h = Math.min(A[k], BASE) * SC;
          return I('b' + k, x, Y0 - h, '<span class="tfmcg-bin">' + Math.min(A[k], BASE) + '</span>', { w: CW, h: h, cls: 'tfmcg-col blue' }) +
            I('w' + k, x - 4, Y0 + 6, 'W' + (k + 1), { w: CW + 8, cls: 'tfmcg-tag gray' });
        }).join('') +
        I('up', X0 + 2 * DX, Y0 - A[2] * SC, '<span class="tfmcg-bv">+' + LIFT_A + '</span>', { w: CW, h: LIFT_A * SC, cls: 'tfmcg-col green' }) +
        I('d3', X0 + 3 * DX, Y0 - BASE * SC, '<span class="tfmcg-bv">−' + (BASE - A[3]) + '</span>', { w: CW, h: (BASE - A[3]) * SC, cls: 'tfmcg-col red tfmcg-ghost' }) +
        I('d4', X0 + 4 * DX, Y0 - BASE * SC, '<span class="tfmcg-bv">−' + (BASE - A[4]) + '</span>', { w: CW, h: (BASE - A[4]) * SC, cls: 'tfmcg-col red tfmcg-ghost' }) +
        I('bl', X0 - 10, Y0 - BASE * SC - 1, '', { w: 6 * DX + 6, h: 2, cls: 'tfmcg-grid tfmcg-bline' }) +
        I('cann', X0 + 3 * DX, 64, 'カリンライト：−' + CANN_A + ' ケース', { w: 160, cls: 'tfmcg-tag red' }) +
        I('t0', 30, 90, '', { w: 160, cls: 'tfmcg-tile amber' }) +
        I('t1', 210, 90, '', { w: 160, cls: 'tfmcg-tile green' }) +
        I('t2', 390, 90, '', { w: 160, cls: 'tfmcg-tile red' }) +
        I('cmp', 30, 210, '', { w: 520, cls: 'card gray tfmcg-card' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>販促がなくても売れたケースは数えない</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'base'), say: '販促がなければ、さくらは週に約 <b>' + BASE + ' ケース</b>のカリンチップスを売ります。これが<b>ベースライン</b>です。', run: function (a) {
          side(a, 'ベースライン', ['販促がない場合に見込まれる販売。', '特売のない最近の週から推定する。']);
          st.paint(a, frame + ' ' + base + ' side');
        }, wait: 3600 },
        { line: at('lift'), say: 'W3：1袋 ¥30 引きに加えてエンド陳列。買い物客は <b>' + A[2] + ' ケース</b>を購入：アップリフトは <b>+' + LIFT_A + '</b>。', run: function (a) {
          side(a, 'デザインA', ['1袋 ¥30 引き（1ケース ¥' + DISC_A + ' ）。', '陳列協賛金： ' + yen(FEE_A) + '。']);
          st.paint(a, frame + ' ' + base + ' up side');
          a.flash(st.id('up'));
        }, wait: 3800 },
        { line: at('dip'), say: 'W4とW5はベースラインを<b>下回り</b>ます。買い物客の家に買い置きがあるからです。落ち込みで相殺されるのは <b>' + DIP_A + ' ケース</b>です。', run: function (a) {
          side(a, '販促後の落ち込み', ['W4: ' + A[3] + ' · W5: ' + A[4] + '。', 'アップリフトの一部は、先に買われただけ。']);
          st.paint(a, frame + ' ' + base + ' up d3 d4 side');
        }, wait: 3800 },
        { line: at('cann'), say: '一部の買い物客は星野自身の<b>カリンライト</b>から乗り換えました： ' + CANN_A + ' ケース。純増はわずか <b>' + INC_A + ' ケース</b>です。', run: function (a) {
          side(a, '純増ケース', [row('アップリフト', '+' + LIFT_A) + row('落ち込み', '−' + DIP_A) + row('カニバリ', '−' + CANN_A) + row('純増', INC_A, 'tfmcg-sum')]);
          st.paint(a, frame + ' ' + base + ' up d3 d4 cann side');
        }, wait: 4000 },
        { line: at('h2', 'cost'), say: '値引きは<b>全 ' + A[2] + ' ケース</b>に払われます。そのうち ' + BASE + ' ケースは販促がなくても売れた分です。コスト：<b>' + yen(COST_A) + '</b>。', run: function (a) {
          st.text(a, 't0', K.tile('コスト', yen(COST_A), A[2] + ' × ¥' + DISC_A + ' + 協賛金'));
          side(a, 'コストの行き先', [yen(SUBSIDY) + ' はベースライン分への値引き。', 'そのお金では売上は増えない。']);
          st.paint(a, 't0 side');
        }, wait: 4000 },
        { line: at('gain'), say: '純増1ケースあたりの粗利益は <b>' + yen(GP) + '</b>。 ' + INC_A + ' × ' + yen(GP) + ' = <b>' + yen(GAIN_A) + '</b>。', run: function (a) {
          st.text(a, 't0', K.tile('コスト', yen(COST_A), A[2] + ' × ¥' + DISC_A + ' + 協賛金'));
          st.text(a, 't1', K.tile('利益', yen(GAIN_A), INC_A + ' × ' + yen(GP)));
          side(a, '1ケースあたり粗利益', ['正味価格 ¥1,560 − 原価 ¥780。', '売上金額ではなく利益を使う。']);
          st.paint(a, 't0 t1 side');
        }, wait: 3800 },
        { line: at('roi'), say: 'ROI = (' + yen(GAIN_A) + ' − ' + yen(COST_A) + ') ÷ ' + yen(COST_A) + ' = <b>' + rate(ROI_A) + '</b>。売上は好調に見えても、この特売は損でした。', run: function (a) {
          st.text(a, 't0', K.tile('コスト', yen(COST_A), A[2] + ' × ¥' + DISC_A + ' + 協賛金'));
          st.text(a, 't1', K.tile('利益', yen(GAIN_A), INC_A + ' × ' + yen(GP)));
          st.text(a, 't2', K.tile('ROI', rate(ROI_A), '損失 ' + yen(COST_A - GAIN_A)));
          side(a, 'デザインA', ['グラフでは大きな山。', '損益計算書では損失。']);
          st.paint(a, tiles + ' side');
          a.flash(st.id('t2'));
        }, wait: 4200 },
        { line: at('h3', 'fix'), say: 'デザインB：同じ陳列で<b>¥15 引き</b>。買い物客は ' + PROMO_B + ' ケースを購入、純増は ' + INC_B + '。ROI：<b>' + rate(ROI_B) + '</b>。', run: function (a) {
          st.text(a, 't0', K.tile('コスト', yen(COST_A), A[2] + ' × ¥' + DISC_A + ' + 協賛金'));
          st.text(a, 't1', K.tile('利益', yen(GAIN_A), INC_A + ' × ' + yen(GP)));
          st.text(a, 't2', K.tile('ROI', rate(ROI_A), '損失 ' + yen(COST_A - GAIN_A)));
          st.text(a, 'cmp', hd('デザインB：1袋 ¥15 引き + 陳列') + row('コスト', PROMO_B + ' × ¥' + DISC_B + ' + ' + yen(FEE_B) + ' = ' + yen(COST_B)) +
            row('利益', INC_B + ' × ' + yen(GP) + ' = ' + yen(GAIN_B)) + row('ROI', rate(ROI_B), 'tfmcg-sum'));
          side(a, 'Bが勝つ理由', ['伸びの大半は陳列が生む。', '全ケースへの値引きが半分。']);
          st.paint(a, tiles + ' cmp side');
          a.flash(st.id('cmp'));
        }, wait: 4200 },
        { line: at('h4', 'take'), say: '販促は山の大きさではなく<b>純増利益</b>で評価します。そして、もうかる特売だけを残します。', run: function (a) {
          side(a, 'まとめ', ['まずベースライン。', '落ち込みとカニバリを引く。', '値引きは全ケースにかかる。']);
          st.paint(a, frame + ' ' + base + ' up d3 d4 cann side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'trade-promotion': {
        facts: [['ベースライン', '販促がない場合に見込まれる数量。通常は販促のない週から推定する。'],
          ['アップリフト（増分数量）', '販促期間中のベースラインを超えた数量。'],
          ['販促後の落ち込み', '特売後に売上が下がること。買い物客が先に買ったため（買いだめ）。'],
          ['カニバリゼーション', '販促がメーカー自身のほかの商品から奪う売上。'],
          ['販促ROI', '（増分粗利益 − 販促コスト）÷ 販促コスト。']],
        pitfalls: ['特売を増分数量ではなく販促中の数量で評価する。',
          'ベースライン分にも値引きを払っていることを忘れる。',
          '利益の計算に粗利益ではなく売上金額を使う。',
          '小売の先買いを無視する。それは買い物客の需要ではなくセルインに表れる。'],
        uses: ['主要取引先の担当チームによる、全販促の事後分析。', 'もうかった特売から来年の販促カレンダーを作る。',
          '陳列つきの小さな値引きが双方にとって良い理由をバイヤーに説明する。'],
        interview: [{ q: 'ある販促で1週間の売上が2倍になりました。成功ですか？',
          a: 'まだわかりません。ベースラインと比べ、販促後の落ち込みと自社ブランドのカニバリを引き、純増ケースに1ケースあたり粗利益を掛け、ベースライン分の値引きや協賛金を含む総コストと比べます。' }]
      }
    });
  })();

  /* ======================= 2. S&OP and demand planning ======================= */
  (function () {
    var st = K.stage('tfmcg-m2-');
    var I = st.I, side = sider(st);
    var nt = K.notes('sop-planning', [
      ['h1', '# S&OP：需要と供給を1つの計画に'],
      ['cycle', '毎月決まったサイクル、5つのステップ'],
      ['', ''],
      ['h2', '# 需要'],
      ['stat', '1. 履歴から統計予測'],
      ['rev', '2. 需要レビュー：営業とマーケティングが販促を加える'],
      ['acc', '精度 = 1 − Σ|予測 − 実績| ÷ Σ実績'],
      ['bias', 'バイアス = (Σ予測 − Σ実績) ÷ Σ実績'],
      ['', ''],
      ['h3', '# 供給'],
      ['sup', '3. 供給レビュー：工場で作れるか？'],
      ['pre', '4. プレS&OP：ギャップごとの選択肢'],
      ['exec', '5. 経営S&OP：決定、数字は1つ'],
      ['', ''],
      ['h4', '# まとめ'],
      ['take', '部門ごとの4つの計画より、合意した1つの計画']
    ]);
    var at = nt.at;
    /* last month, cases (thousands of cases is too big for a lesson: these are cases): [SKU, statistical, promo add, actual] */
    var SKU = [['カリンチップス', 900, 100, 1120], ['カリンライト', 300, 0, 240], ['ソラ緑茶', 800, 0, 880], ['ピカ・プロテインバー', 200, 0, 160]];
    var F = SKU.map(function (s) { return s[1] + s[2]; });
    var ACT = SKU.map(function (s) { return s[3]; });
    var ERR = SKU.map(function (s, k) { return Math.abs(F[k] - ACT[k]); });
    var SF = sum(F), SA = sum(ACT), SE = sum(ERR);
    var ACC = 1 - SE / SA, BIAS = (SF - SA) / SA;
    /* next month on the snack line: demand vs capacity, and the options */
    var NEXT = 2500, CAP = 2300, GAP = NEXT - CAP, OT = 150, PRE = 100, OTCOST = 450;   /* overtime ¥450 extra a case */
    if (SF !== 2300 || SA !== 2400 || SE !== 300 || ACC !== 0.875 || Math.round(BIAS * 1000) !== -42 || GAP !== 200 || OT + PRE < GAP || OT * OTCOST !== 67500) throw new Error('sop-planning: data');
    var STEPS = [['データ', '統計予測', 'blue'], ['需要レビュー', '営業 + マーケ', 'green'], ['供給レビュー', '工場 + 調達', 'amber'], ['プレS&amp;OP', 'ギャップ + 選択肢', 'purple'], ['経営会議', '決定', 'red']];
    var nodes = range(5).map(function (k) { return 'n' + k; }).join(' ');
    var wires = '';
    range(4).forEach(function (k) { wires += st.W('a' + k, 'M ' + (20 + k * 110 + 98) + ' 73 L ' + (20 + (k + 1) * 110 - 2) + ' 73', { cls: 'tfmcg-wire' }); });
    var arr = 'a0 a1 a2 a3';
    var on = function (a, k) { st.mark(a, nodes, k === null ? '' : 'n' + k, 'tfmcg-on'); };
    var table = function (a, cols) {
      var head = '<div class="tfmcg-tr tfmcg-th"><span>SKU</span><span>予測</span>' + (cols > 1 ? '<span>実績</span><span>|誤差|</span>' : '') + '</div>';
      var body = SKU.map(function (s, k) {
        return '<div class="tfmcg-tr"><span>' + s[0] + '</span><span>' + F[k] + (s[2] ? '<em>+' + s[2] + '</em>' : '') + '</span>' + (cols > 1 ? '<span>' + ACT[k] + '</span><span>' + ERR[k] + '</span>' : '') + '</div>';
      }).join('');
      var foot = '<div class="tfmcg-tr tfmcg-tf"><span>合計</span><span>' + SF + '</span>' + (cols > 1 ? '<span>' + SA + '</span><span>' + SE + '</span>' : '') + '</div>';
      st.text(a, 'tbl', hd('先月、ケース') + head + body + foot);
    };
    var capbars = 'cd cc cdl ccl cgap';
    S.push({
      level: 'mid', id: 'sop-planning', title: 'S&OP：需要と供給を1つの計画に', pillar: '計画', file: 'sop-planning.md',
      tag: 'S&OP（<b>S&amp;OP</b>、販売・事業計画）は、部門ごとのばらばらな見込みを毎月<b>合意した1つの計画</b>にまとめます。',
      code: nt.code,
      html:
        LL.svg(wires) +
        STEPS.map(function (s, k) { return I('n' + k, 20 + k * 110, 40, K.node((k + 1) + '。' + s[0], s[1]), { w: 98, h: 66, cls: 'tfmcg-node ' + s[2] }); }).join('') +
        I('tbl', 20, 128, '', { w: 330, cls: 'card gray tfmcg-card' }) +
        I('ttl', 372, 112, '来月、スナックライン', { w: 180, cls: 'tfmcg-cap' }) +
        I('cd', 380, 330 - NEXT / 16, '<span class="tfmcg-bv">' + NEXT + '</span>', { w: 60, h: NEXT / 16, cls: 'tfmcg-col green' }) +
        I('cc', 470, 330 - CAP / 16, '<span class="tfmcg-bv">' + CAP + '</span>', { w: 60, h: CAP / 16, cls: 'tfmcg-col amber' }) +
        I('cdl', 372, 336, '需要', { w: 76, cls: 'tfmcg-xl' }) +
        I('ccl', 462, 336, '生産能力', { w: 76, cls: 'tfmcg-xl' }) +
        I('cgap', 440, 134, '不足 ' + GAP, { w: 90, cls: 'tfmcg-tag red' }) +
        I('acc', 30, 330, '', { w: 150, cls: 'tfmcg-tile green' }) +
        I('bias', 196, 330, '', { w: 150, cls: 'tfmcg-tile amber' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>部門ごとの4つの計画より、合意した1つの計画</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'cycle'), say: '星野は毎月同じ<b>5ステップのサイクル</b>を回します。各ステップに責任者、日程、会議があります。', run: function (a) {
          side(a, 'サイクルが必要な理由', ['営業は在庫がほしい、工場は長い連続生産がしたい、財務は在庫を減らしたい。', 'S&amp;OPで合意させる。']);
          on(a, null);
          st.paint(a, nodes + ' ' + arr + ' side');
        }, wait: 3800 },
        { line: at('h2', 'stat'), say: 'ステップ1：販売履歴からSKUごとに<b>統計予測</b>を作ります。純粋な計算で、意見はまだ入りません。', run: function (a) {
          side(a, '統計予測', ['過去のセルインとセルアウトからトレンドと季節性。', '中立の出発点。']);
          on(a, 0); table(a, 1);
          st.paint(a, nodes + ' ' + arr + ' tbl side');
        }, wait: 3600 },
        { line: at('rev'), say: 'ステップ2：<b>需要レビュー</b>で、営業がカリンチップスの販促分を加えます：<b>+' + SKU[0][2] + ' ケース</b>。変更には必ず理由が必要です。', run: function (a) {
          side(a, '需要レビュー', ['販促、新規導入、価格改定。', '誰が何を変えたか記録し、後で学べるようにする。']);
          on(a, 1); table(a, 1);
          st.paint(a, nodes + ' ' + arr + ' tbl side');
        }, wait: 3800 },
        { line: at('acc'), say: '1か月後に実績が届きます。誤差の合計は <b>' + SE + ' ケース</b>（販売 ' + SA + ' ケース中）。精度は <b>' + pct(ACC, 1) + '</b>。', run: function (a) {
          side(a, '予測精度', ['加重：大きなSKUほど重く数える。', '誤差 ' + SE + ' ÷ ' + SA + ' = ' + pct(SE / SA, 1) + '。']);
          on(a, null); table(a, 2);
          st.text(a, 'acc', K.tile('精度', pct(ACC, 1), '1 − ' + SE + ' ÷ ' + SA));
          st.paint(a, nodes + ' ' + arr + ' tbl acc side');
        }, wait: 4000 },
        { line: at('bias'), say: 'バイアスは <b>' + (BIAS * 100).toFixed(1).replace('-', '−') + '%</b>：合計では少なすぎます。しかし小さな新商品は<b>多すぎる</b>予測で、よくある楽観です。', run: function (a) {
          side(a, 'パターンを読む', ['カリンチップス：不足 ' + ERR[0] + '。', 'ライトとピカ：過剰 ' + (ERR[1] + ERR[3]) + '。', 'バイアスは方向、精度は大きさを示す。']);
          on(a, null); table(a, 2);
          st.text(a, 'acc', K.tile('精度', pct(ACC, 1), '1 − ' + SE + ' ÷ ' + SA));
          st.text(a, 'bias', K.tile('バイアス', (BIAS * 100).toFixed(1).replace('-', '−') + '%', '(' + SF + ' − ' + SA + ') ÷ ' + SA));
          st.paint(a, nodes + ' ' + arr + ' tbl acc bias side');
        }, wait: 4200 },
        { line: at('h3', 'sup'), say: 'ステップ3：来月のスナックラインの需要は <b>' + NEXT + ' ケース</b>ですが、ラインで作れるのは <b>' + CAP + '</b>。', run: function (a) {
          side(a, '供給レビュー', ['生産能力、原材料、人員。', '不足： ' + GAP + ' ケース。']);
          on(a, 2); table(a, 2);
          st.paint(a, nodes + ' ' + arr + ' tbl ttl ' + capbars + ' side');
          a.flash(st.id('cgap'));
        }, wait: 3800 },
        { line: at('pre'), say: 'ステップ4：プランナーがコストつきの<b>選択肢</b>を用意します。リーダーが言い争わずに選べるようにするためです。', run: function (a) {
          side(a, '不足分の対策： ' + GAP + ' ケース', ['今月の空き能力で ' + PRE + ' ケースを前倒し生産。', '残業： ' + OT + ' ケース、追加費用 ' + yen(OT * OTCOST) + ' 。', 'または販促の規模を縮める。']);
          on(a, 3); table(a, 2);
          st.paint(a, nodes + ' ' + arr + ' tbl ttl ' + capbars + ' side');
        }, wait: 4000 },
        { line: at('exec'), say: 'ステップ5：経営陣は<b>前倒し生産 + 残業</b>を選びます。これで営業、工場、財務が<b>1つの数字</b>で動きます。', run: function (a) {
          side(a, '決定', [row('前倒し生産', PRE) + row('残業', OT) + row('カバー', (PRE + OT) + ' ≥ ' + GAP, 'tfmcg-sum'), '責任者とともに記録。']);
          on(a, 4); table(a, 2);
          st.paint(a, nodes + ' ' + arr + ' tbl ttl ' + capbars + ' side');
        }, wait: 4000 },
        { line: at('h4', 'take'), say: 'S&amp;OPはソフトではなく習慣です。毎月<b>同じサイクル、同じ数字、1つの決定</b>。', run: function (a) {
          side(a, 'まとめ', ['精度とバイアスを測る。', '選択肢をコストつきで示す。', '決定は1回、トップで。']);
          on(a, null);
          st.paint(a, nodes + ' ' + arr + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'sop-planning': {
        facts: [['S&OP', '販売・事業計画：需要と供給の計画を1つに合意する毎月のプロセス。'],
          ['統計予測', '人が手を加える前に、モデルが履歴（トレンド、季節性）から作る予測。'],
          ['加重精度', '1 − Σ|予測 − 実績| ÷ Σ実績。大きなSKUほど重く数える。'],
          ['バイアス', '予測が時間を通じて高めか低めに偏っているか。ゼロ近くを保つべき。'],
          ['予測付加価値（FVA）', '人による変更のそれぞれが、モデルより予測を良くしたか悪くしたか。']],
        pitfalls: ['部門ごとに予測を持ち、工場はある数字で作り、営業は別の数字で売る。',
          '精度だけを測る：合計では正確でも、新商品はいつも多すぎることがある。',
          '選択肢とコストなしで問題を経営会議に持ち込む。'],
        uses: ['消費財メーカーの毎月の計画カレンダー。', '能力が足りないときに、残業、前倒し生産、販促の縮小を決める。',
          'どの予測変更が付加価値を生んだかを振り返る。'],
        interview: [{ q: '合計の予測精度は良いのに、新商品の在庫がたまり続けます。なぜですか？',
          a: '合計の精度は方向と構成を隠します。セグメント別にバイアスを確認しましょう。新商品は多すぎ、大きな商品は少なすぎる予測になりがちで、合計では打ち消し合います。SKUグループ別にバイアスを追い、人による変更ごとの付加価値を測ります。' }]
      }
    });
  })();

  /* ======================= 3. Systems map and maker KPIs ======================= */
  (function () {
    var st = K.stage('tfmcg-m3-');
    var I = st.I, side = sider(st);
    var nt = K.notes('maker-systems', [
      ['h1', '# メーカーのシステム地図（アーキテクチャ例）'],
      ['erp', 'ERP：注文、請求書、在庫、公式の数字'],
      ['edi', 'EDI：卸との注文と請求書をデータで'],
      ['tpm', 'TPM：販促を計画し、販促費を計上・精算'],
      ['pos', '共有POSデータ + 市場パネルデータ → データ基盤'],
      ['plan', '需要計画とBIは基盤から読む'],
      ['', ''],
      ['h2', '# メーカーが見るKPI'],
      ['dist', '配荷率：数値 = 扱っている店の割合'],
      ['wdist', '加重 = その店舗のカテゴリー売上の割合'],
      ['otif', 'OTIF = 納期どおり全量納品の注文 ÷ 全注文'],
      ['share', '市場シェア = 自社の売上 ÷ カテゴリー売上'],
      ['', ''],
      ['h3', '# まとめ'],
      ['take', '出荷データと買い物客のデータをつなぐ']
    ]);
    var at = nt.at;
    /* ten stores of a region: [category sales ¥M per month, stocks Karin Light?] */
    var STORES = [[9, 1], [8, 1], [7, 1], [6, 0], [5, 1], [4, 1], [3, 0], [3, 0], [3, 1], [2, 0]];
    var NSTOCK = STORES.filter(function (s) { return s[1]; }).length;
    var CAT = sum(STORES.map(function (s) { return s[0]; }));
    var CATIN = sum(STORES.filter(function (s) { return s[1]; }).map(function (s) { return s[0]; }));
    var ORDERS = 200, OTIF_OK = 184, LATE = 9, SHORT = 7;
    var MKT = 240, OURS = 72;    /* snack category ¥bn per year in the region panel, Hoshino share */
    if (NSTOCK !== 6 || CAT !== 50 || CATIN !== 36 || OTIF_OK + LATE + SHORT !== ORDERS || OURS * 10 !== MKT * 3) throw new Error('maker-systems: data');
    /* architecture nodes: [key, x, y, title, sub, tone] */
    var N = [['pos', 20, 52, '小売のPOS', '買い物客の販売', 'green'], ['panel', 20, 140, '市場パネル', 'カテゴリー売上', 'green'],
      ['ord', 20, 250, '卸', '注文・請求書', 'blue'], ['erp', 214, 250, 'ERP', '注文・在庫・財務', 'purple'],
      ['tpm', 214, 330, 'TPM', '販促・販促費', 'amber'], ['dp', 410, 96, 'データ基盤', '全データを1か所に', 'gray'],
      ['plan', 410, 218, '需要計画', '予測', 'blue'], ['bi', 410, 310, 'BIダッシュボード', 'KPI', 'blue']];
    var NW = 130, NH = 50;
    var mid = function (k, side2) { var n = N.filter(function (x) { return x[0] === k; })[0]; return side2 === 'r' ? [n[1] + NW, n[2] + NH / 2] : side2 === 'l' ? [n[1], n[2] + NH / 2] : side2 === 't' ? [n[1] + NW / 2, n[2]] : [n[1] + NW / 2, n[2] + NH]; };
    var path = function (p, q) { return 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1]; };
    var wires = st.W('e1', path(mid('ord', 'r'), mid('erp', 'l')), { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e2', path(mid('tpm', 't'), mid('erp', 'b')), { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e3', path(mid('pos', 'r'), [410, 112]), { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e4', path(mid('panel', 'r'), [410, 130]), { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e5', path([344, 262], [410, 136]), { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e6', path(mid('dp', 'b'), mid('plan', 't')), { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e7', 'M 540 243 L 556 243 L 556 335 L 540 335', { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e8', path([410, 250], [344, 270]), { cls: 'tfmcg-wire tfmcg-hot' });
    var nodeIds = N.map(function (n) { return n[0]; }).join(' ');
    var arch = function (nodesOn, wiresOn) { return nodesOn + ' ' + wiresOn + ' elab'; };
    var hot = function (a, ks) { st.mark(a, nodeIds, ks, 'tfmcg-on'); };
    var storeIds = range(10).map(function (k) { return 's' + k; }).join(' ');
    var kpi = 'k0 k1 k2 k3';
    S.push({
      level: 'mid', id: 'maker-systems', title: 'システム、データ、メーカーのKPI', pillar: 'システム', file: 'maker-systems.md',
      tag: 'メーカーのシステムは<b>出荷</b>はすぐ見えますが、買い物客の需要は<b>共有データや購入データ</b>を通してしか見えません。',
      code: nt.code,
      html:
        LL.svg(wires) +
        N.map(function (n) { return I(n[0], n[1], n[2], K.node(n[3], n[4]), { w: NW, h: NH, cls: 'tfmcg-node ' + n[5] }); }).join('') +
        I('elab', 158, 232, 'EDI', { w: 50, cls: 'tfmcg-tag blue' }) +
        I('scap', 20, 30, 'ある地域の10店舗でのカリンライト（カテゴリー売上 ¥M／月）', { w: 530, cls: 'tfmcg-cap' }) +
        STORES.map(function (s, k) {
          return I('s' + k, 20 + (k % 5) * 106, 64 + Math.floor(k / 5) * 84, '<b>店舗 ' + (k + 1) + '</b><small>¥' + s[0] + 'M</small>', { w: 96, h: 70, cls: 'tfmcg-node gray tfmcg-store' });
        }).join('') +
        range(4).map(function (k) { return I('k' + k, 20 + k * 134, 248, '', { w: 124, cls: 'tfmcg-tile ' + ['blue', 'green', 'purple', 'amber'][k] }); }).join('') +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>出荷したものと、買い物客が買ったものをつなぐ</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'erp'), say: '中心にあるのは<b>ERP</b>です。顧客の注文、請求書、在庫、公式の財務数値を持ちます。', run: function (a) {
          side(a, 'ERP', ['すべての出荷と請求書。', 'セルインはここですぐわかる。']);
          hot(a, 'erp');
          st.paint(a, 'erp side');
        }, wait: 3600 },
        { line: at('edi'), say: '卸は<b>EDI</b>で注文を送り、請求書を受け取ります。紙やファクスではなく、データで交わす取引文書です。', run: function (a) {
          side(a, 'EDI', ['注文が入り、納品書と請求書が出る。', '入力ミスが減り、入金が早まる。']);
          hot(a, 'erp ord');
          st.paint(a, 'ord erp e1 elab side');
          a.send(st.id('ord'), st.id('erp'), '注文', 'tfmcg-pk');
        }, wait: 3800 },
        { line: at('tpm'), say: '<b>TPM</b>（販促管理）システムは特売ごとに計画し、コストを計上し、小売の控除と突き合わせます。', run: function (a) {
          side(a, 'TPM', ['計画 → 見込みコストを計上 → 精算。', 'グロス・トゥ・ネットをERPに渡す。']);
          hot(a, 'erp tpm');
          st.paint(a, 'ord erp tpm e1 e2 elab side');
        }, wait: 3800 },
        { line: at('pos'), say: '買い物客の需要は外から来ます。小売が共有する<b>POSデータ</b>と、調査会社から買う<b>パネルデータ</b>をデータ基盤で結合します。', run: function (a) {
          side(a, '外部データ', ['POS：各店で売れたもの。', 'パネル：競合を含むカテゴリー全体。', 'どちらも自社のSKUコードに対応づける必要がある。']);
          hot(a, 'pos panel dp');
          st.paint(a, arch('pos panel ord erp tpm dp', 'e1 e2 e3 e4 e5') + ' side');
        }, wait: 4200 },
        { line: at('plan'), say: '<b>需要計画</b>と<b>BIダッシュボード</b>は基盤から読み、計画は生産のためにERPに戻ります。', run: function (a) {
          side(a, 'アーキテクチャ例', ['データ源 → 基盤 → 計画とBI。', '1つのSKUマスターでつながりを保つ。']);
          hot(a, 'dp plan bi');
          st.paint(a, arch(nodeIds, 'e1 e2 e3 e4 e5 e6 e7 e8') + ' side');
        }, wait: 4000 },
        { line: at('h2', 'dist', 'wdist'), say: 'カリンライトは10店中 <b>' + NSTOCK + ' 店</b>に配荷：数値配荷率 ' + pct(NSTOCK / 10) + '。その店舗がカテゴリー売上の <b>' + pct(CATIN / CAT) + '</b> を占めます：これが加重配荷率です。', run: function (a) {
          side(a, '流通', [row('数値', NSTOCK + ' ÷ 10 = ' + pct(NSTOCK / 10)) + row('加重', CATIN + ' ÷ ' + CAT + ' = ' + pct(CATIN / CAT), 'tfmcg-sum'), '大きな店は扱い、小さな店は扱っていない。']);
          st.mark(a, storeIds, range(10).filter(function (k) { return STORES[k][1]; }).map(function (k) { return 's' + k; }).join(' '), 'tfmcg-on');
          st.tone(a, storeIds, 'gray');
          st.tone(a, range(10).filter(function (k) { return STORES[k][1]; }).map(function (k) { return 's' + k; }).join(' '), 'green');
          st.paint(a, 'scap ' + storeIds + ' side');
        }, wait: 4400 },
        { line: at('otif'), say: '注文 ' + ORDERS + ' 件のうち <b>' + OTIF_OK + '</b> 件が納期どおり全量納品：<b>OTIF ' + pct(OTIF_OK / ORDERS) + '</b>。' + LATE + ' 件が遅延、 ' + SHORT + ' 件が数量不足。', run: function (a) {
          st.text(a, 'k0', K.tile('数値配荷率', pct(NSTOCK / 10), NSTOCK + ' / 10 店'));
          st.text(a, 'k1', K.tile('加重配荷率', pct(CATIN / CAT), '¥' + CATIN + 'M / ¥' + CAT + 'M'));
          st.text(a, 'k2', K.tile('OTIF', pct(OTIF_OK / ORDERS), OTIF_OK + ' / ' + ORDERS));
          side(a, 'OTIF', ['小売はこの指標でメーカーを評価する。', '数量不足は空の棚につながる。']);
          st.paint(a, 'scap ' + storeIds + ' k0 k1 k2 side');
        }, wait: 4200 },
        { line: at('share'), say: 'パネルデータでは、この地域のスナック市場は年 <b>¥' + MKT + 'bn</b>、星野の販売は ¥' + OURS + 'bn で、<b>市場シェアは' + pct(OURS / MKT) + ' </b> です。', run: function (a) {
          st.text(a, 'k0', K.tile('数値配荷率', pct(NSTOCK / 10), NSTOCK + ' / 10 店'));
          st.text(a, 'k1', K.tile('加重配荷率', pct(CATIN / CAT), '¥' + CATIN + 'M / ¥' + CAT + 'M'));
          st.text(a, 'k2', K.tile('OTIF', pct(OTIF_OK / ORDERS), OTIF_OK + ' / ' + ORDERS));
          st.text(a, 'k3', K.tile('市場シェア', pct(OURS / MKT), '¥' + OURS + 'bn ÷ ¥' + MKT + 'bn'));
          side(a, '市場シェア', ['外部データが必要：自社のERPには競合が見えない。', '金額と数量の両方で追う。']);
          st.paint(a, 'scap ' + storeIds + ' ' + kpi + ' side');
        }, wait: 4200 },
        { line: at('h3', 'take'), say: '出荷はERPに、<b>買い物客はPOSとパネルデータに</b>あります。良い判断には両方が必要で、1つの商品マスターでつなぎます。', run: function (a) {
          side(a, 'まとめ', ['ERP：セルイン。', 'POSとパネル：セルアウトとシェア。', 'KPIが両者をつなぐ。']);
          hot(a, '');
          st.paint(a, arch(nodeIds, 'e1 e2 e3 e4 e5 e6 e7 e8') + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'maker-systems': {
        facts: [['ERP', '統合基幹業務システム：注文、生産、在庫、会計を1つのシステムで。'],
          ['EDI', '電子データ交換：注文、納品書、請求書を構造化データで交わす。'],
          ['TPM / TPO', '販促管理（特売の計画・計上・精算）と販促最適化（どの特売がもうかるか予測）。'],
          ['パネルデータ', '調査会社から買う、店舗パネルや世帯パネルのカテゴリー売上。競合も含む。'],
          ['数値配荷率と加重配荷率', '商品を扱う店の割合と、その店舗がカテゴリー売上に占める割合。'],
          ['OTIF', '納期どおり全量：約束の日にすべての明細がそろって届いた注文の割合。']],
        pitfalls: ['販促を表計算で回し、控除が届くまで販促費がわからない。',
          'ERP、POS連携、パネルデータで商品コードがばらばらで、レポートが合わない。',
          '売上を動かすのは加重配荷率なのに、小さな店で数値配荷率を追う。'],
        uses: ['セルイン、セルアウト、パネルデータを結合するデータ基盤の設計。', '主要取引先との毎月のKPIレビュー（OTIF、配荷、シェア）。',
          '導入を勝ち取るために営業をどこへ送るか決める。'],
        interview: [{ q: '数値配荷率は60%、加重配荷率は72%です。何がわかりますか？',
          a: '商品は主に、カテゴリー売上の多い大きな店に置かれています。残りの小さな店を取っても効果は小さいので、さらに導入を追う前に、大きな店で十分な棚があり欠品していないかを確認します。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
