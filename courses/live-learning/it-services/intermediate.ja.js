/* IT Services & System Integration track: Intermediate lessons (level 'mid'):
 * waterfall phases and documents, estimating, delivery KPIs, and the systems that run an SI firm.
 * Uses the window.ITSV toolkit from core.js (notes by key, paint/wires/stepper, fixed data + checks).
 * Every step paints its full end state. People, companies and figures are fictional examples.
 * CSS: intermediate.css (every class and id starts with itsv-). */
(function () {
  'use strict';
  var K = window.ITSV;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];

  /* ======================= 1. Waterfall phases and documents ======================= */
  var N1 = K.notes('its-waterfall-docs', [
    ['h', '# 日本のSIプロジェクトのウォーターフォール'],
    ['v', '設計はVを下り、テストで上り返す'],
    ['', ''],
    ['h2', '# 工程と文書'],
    ['p1', '要件定義 · 要件 → 要件定義書'],
    ['p2', '基本設計 · 外部設計 → 基本設計書'],
    ['p3', '詳細設計 · 内部設計 → 詳細設計書'],
    ['p4', '製造 · 実装 → ソースコード'],
    ['p5', '単体テスト · ユニットテスト'],
    ['p6', '結合テスト · 統合テスト'],
    ['p7', '総合テスト · システムテスト'],
    ['p8', '受入テスト · 顧客が実施'],
    ['', ''],
    ['h3', '# 各テストは一つの設計レベルを検証'],
    ['m1', '単体 ↔ 製造 · 結合 ↔ 詳細設計'],
    ['m2', '総合 ↔ 基本設計 · 受入 ↔ 要件定義'],
    ['', ''],
    ['h4', '# 上流と下流'],
    ['u1', '上流工程 jouryuu：要件定義、基本設計'],
    ['u2', '下流工程 karyuu：詳細設計、製造、単体テスト'],
    ['', ''],
    ['h5', '# ゲート'],
    ['g1', '各文書をレビューし、承認を得る'],
    ['g2', 'その後で次の工程を始める']
  ]);
  /* [name, Japanese, document, effort %, tone] — Sakura Systems, a 30 person-month project */
  var W1 = [
    ['要件定義', '要件定義', '要件定義書', 8, 'purple'],
    ['基本設計', '基本設計', '基本設計書', 15, 'blue'],
    ['詳細設計', '詳細設計', '詳細設計書', 15, 'blue'],
    ['製造', '製造', 'ソースコード', 22, 'green'],
    ['単体テスト', '単体テスト', '単体テスト結果', 12, 'amber'],
    ['結合テスト', '結合テスト', '結合テスト報告書', 12, 'amber'],
    ['総合テスト', '総合テスト', '総合テスト報告書', 10, 'amber'],
    ['受入テスト', '受入テスト', '検収書', 6, 'red']
  ];
  var W1_PM = 30;
  var W1_UP = W1[0][3] + W1[1][3], W1_TEST = W1[4][3] + W1[5][3] + W1[6][3] + W1[7][3];
  K.check(K.sum(W1.map(function (r) { return r[3]; })) === 100 && W1_UP === 23 && W1_TEST === 40 && W1.length === 8, 'its-waterfall-docs');
  /* V layout: 0–3 down the left, 4–7 up the right */
  var W1_POS = [[16, 24], [66, 104], [116, 184], [166, 264], [484, 264], [534, 184], [584, 104], [634, 24]];
  var W1_NW = 150, W1_NH = 56;
  var W1_N = K.ids('itsv-m1-n', 8);
  var W1_FLOW = K.ids('itsv-m1-f', 7), W1_PAIR = K.ids('itsv-m1-p', 4);
  var W1_ALL = W1_N.concat(['itsv-m1-doc', 'itsv-m1-up', 'itsv-m1-dn', 'itsv-m1-g0', 'itsv-m1-g1', 'itsv-m1-g2', 'itsv-m1-moral']);
  var w1Mid = function (k) { var p = W1_POS[k]; return { x: p[0] + W1_NW / 2, y: p[1] + W1_NH / 2 }; };
  var w1Flow = K.range(7).map(function (k) {
    var p = W1_POS[k], q = W1_POS[k + 1];
    if (k < 3) return 'M ' + (p[0] + 40) + ' ' + (p[1] + W1_NH) + ' L ' + (q[0] + 40) + ' ' + (q[1] - 2);
    if (k === 3) return 'M ' + (p[0] + W1_NW) + ' ' + (p[1] + 28) + ' L ' + (q[0] - 2) + ' ' + (q[1] + 28);
    return 'M ' + (p[0] + W1_NW - 40) + ' ' + p[1] + ' L ' + (q[0] + W1_NW - 40) + ' ' + (q[1] + W1_NH + 2);
  });
  /* pair: design node d (0–3) ↔ test node 7 − d */
  var w1Pair = K.range(4).map(function (d) {
    var p = W1_POS[d], q = W1_POS[7 - d];
    return 'M ' + (p[0] + W1_NW + 4) + ' ' + (p[1] + 28) + ' L ' + (q[0] - 4) + ' ' + (q[1] + 28);
  });
  var w1Nodes = function (a, mode, hot) {
    W1.forEach(function (r, k) {
      a.text('itsv-m1-n' + k, '<b>' + r[0] + '</b><small>' + (mode === 'pct' ? fm('{0}% · {1}人月', r[3], Math.round(W1_PM * r[3]) / 100) : r[1]) + '</small>');
    });
    K.mark(a, W1_N, hot.map(function (k) { return 'itsv-m1-n' + k; }), 'itsv-on');
  };
  var w1Doc = function (a, k, who, what) {
    a.text('itsv-m1-doc', '<b>' + W1[k][2] + '</b> · ' + who + '<small>' + what + '</small>');
    K.tone(a, 'itsv-m1-doc', W1[k][4]);
  };
  var st1 = K.stepper({ all: W1_ALL, wires: W1_FLOW.concat(W1_PAIR) });
  var W1_V = W1_N.join(' ');
  S.push({
    level: 'mid', id: 'its-waterfall-docs', title: 'ウォーターフォールの工程と文書', pillar: 'デリバリープロセス', file: 'waterfall.md',
    tag: '日本のSIプロジェクトは設計文書の<b>V字</b>を下り、四段階のテストで上り返します。各テストは一つの設計レベルを検証します。',
    code: N1.code,
    html: svg(w1Flow.map(function (d, k) { return wire('itsv-m1-f' + k, d, {}); }).join('') +
        w1Pair.map(function (d, k) { return wire('itsv-m1-p' + k, d, { cls: 'dashed itsv-wa', marker: 'none' }); }).join('')) +
      W1.map(function (r, k) { return I('itsv-m1-n' + k, W1_POS[k][0], W1_POS[k][1], '', { w: W1_NW, h: W1_NH, cls: 'itsv-node ' + r[4] + ' hidden' }); }).join('') +
      I('itsv-m1-doc', 170, 342, '', { w: 460, cls: 'itsv-m1-doc card gray hidden' }) +
      I('itsv-m1-up', 226, 22, '<b>上流工程</b> · 何を作るか決める', { w: 350, cls: 'itsv-tag purple hidden' }) +
      I('itsv-m1-dn', 226, 62, '<b>下流工程</b> · 作って証明する', { w: 350, cls: 'itsv-tag green hidden' }) +
      K.range(3).map(function (k) { return I('itsv-m1-g' + k, W1_POS[k][0] + W1_NW - 10, W1_POS[k][1] + W1_NH + 2, '◆', { w: 20, cls: 'itsv-m1-gate hidden' }); }).join('') +
      K.moral('itsv-m1-moral', 0, 404, 800, '下りの文書一つひとつが、上りのテストになる'),
    steps: [
      st1({ line: N1.at('h', 'v'), say: 'ウォーターフォールのSIプロジェクトは<b>V字を下ります</b>。設計が詳細になり、製造し、四段階のテストで上り返します。',
        on: W1_V, w: W1_FLOW, run: function (a) { w1Nodes(a, 'jp', []); } }),
      st1({ line: N1.at('h2', 'p1'), say: '<b>要件定義</b>はシステムが何をすべきかを確定します。決めるのは顧客で、ベンダーは文書化を支援します。',
        on: W1_V + ' itsv-m1-doc', w: W1_FLOW, run: function (a) { w1Nodes(a, 'jp', [0]); w1Doc(a, 0, '顧客が決め、ベンダーが支援', '業務フロー、機能、データ、非機能要件（速度、セキュリティ、可用性）'); } }),
      st1({ line: N1.at('p2'), say: '<b>基本設計</b>（外部設計）はユーザーに見えるもの（画面、帳票、インターフェース）を記述します。顧客がレビューし承認します。',
        on: W1_V + ' itsv-m1-doc', w: W1_FLOW, run: function (a) { w1Nodes(a, 'jp', [1]); w1Doc(a, 1, 'ベンダーが書き、顧客が承認', '画面レイアウト、帳票形式、他システムとのインターフェース、データ項目'); } }),
      st1({ line: N1.at('p3', 'p4'), say: '<b>詳細設計</b>（内部設計）は各プログラムの動きを説明し、<b>製造</b>でコードにします。',
        on: W1_V + ' itsv-m1-doc', w: W1_FLOW, run: function (a) { w1Nodes(a, 'jp', [2, 3]); w1Doc(a, 2, 'ベンダー内部', 'プログラム構造、ロジック、テーブル。下請けやオフショアに渡すことも多い'); } }),
      st1({ line: N1.at('p5', 'p6', 'p7', 'p8'), say: '次にテストを上ります：<b>単体</b>、<b>結合</b>、<b>総合</b>、最後に顧客の<b>受入テスト</b>で、検収につながります。',
        on: W1_V + ' itsv-m1-doc', w: W1_FLOW, run: function (a) { w1Nodes(a, 'jp', [4, 5, 6, 7]); w1Doc(a, 7, '顧客がテストし承認', 'システムが要件を満たす証拠であり、請求の根拠'); } }),
      st1({ line: N1.at('h3', 'm1', 'm2'), say: '各テストは<b>一つの設計レベル</b>を検証します。総合テストは基本設計を、受入テストは要件を証明します。',
        on: W1_V, w: W1_FLOW.concat(W1_PAIR), run: function (a) { w1Nodes(a, 'jp', []); } }),
      st1({ line: N1.at('h4', 'u1', 'u2'), say: fm('<b>上流工程</b>は何を作るかを決めます。工数は{0}%だけですが、その後すべてを方向づけます。', W1_UP),
        on: W1_V + ' itsv-m1-up itsv-m1-dn', w: W1_FLOW, run: function (a) { w1Nodes(a, 'pct', [0, 1]); } }),
      st1({ line: N1.at('p5', 'p8'), say: fm('この{1}人月のプロジェクトでテストは<b>{0}%</b>を占め、製造そのものより多くなります。', W1_TEST, W1_PM),
        on: W1_V, w: W1_FLOW, run: function (a) { w1Nodes(a, 'pct', [4, 5, 6, 7]); } }),
      st1({ line: N1.at('h5', 'g1', 'g2'), say: '工程の間には<b>レビューゲート</b>があります。各文書をレビュー・承認してから次の工程を始め、その後の変更は変更管理を通します。',
        on: W1_V + ' itsv-m1-g0 itsv-m1-g1 itsv-m1-g2 itsv-m1-moral', w: W1_FLOW.concat(W1_PAIR), run: function (a) { w1Nodes(a, 'jp', [0, 1, 2]); } })
    ]
  });

  /* ======================= 2. Estimating ======================= */
  var N2 = K.notes('its-estimating', [
    ['h', '# 工数 × 単価 = 価格'],
    ['pm', '人月 ningetsu · エンジニア一人、一か月'],
    ['', ''],
    ['h2', '# ボトムアップ（WBS）'],
    ['b1', '作業項目を数える：画面、バッチ、インターフェース、帳票'],
    ['b2', '項目ごとの工数は過去プロジェクトから'],
    ['', ''],
    ['h3', '# 項目にない作業を加える'],
    ['o1', '+ プロジェクト管理と品質（ここでは20%）'],
    ['o2', '+ リスクに備えるコンティンジェンシー（ここでは10%）'],
    ['', ''],
    ['h4', '# クロスチェック'],
    ['x1', '類推：過去の類似プロジェクト'],
    ['x2', 'ファンクションポイント：コードではなく機能から規模を測る'],
    ['', ''],
    ['h5', '# 不確実性のコーン'],
    ['c1', '初期の見積は数値ではなく幅'],
    ['c2', '要件定義後と設計後に再見積する']
  ]);
  /* Midori Logistics delivery app: [item, count, person-months each, tone] */
  var E2 = [['画面', 20, 0.5, 'blue'], ['バッチ処理', 8, 0.5, 'purple'], ['インターフェース', 6, 1, 'amber'], ['帳票', 10, 0.5, 'green']];
  var E2_ITEM = E2.map(function (r) { return r[1] * r[2]; });
  var E2_BASE = K.sum(E2_ITEM), E2_PMQ = E2_BASE * 20 / 100, E2_SUB = E2_BASE + E2_PMQ;
  var E2_CONT = Math.round(E2_SUB * 10) / 100, E2_TOTAL = E2_SUB + E2_CONT, E2_RATE = 1000000;
  /* cone multipliers (low, high) after each milestone */
  var E2_CONE = [['RFP時点', 0.5, 2], ['要件定義後', 0.67, 1.5], ['基本設計後', 0.8, 1.25]];
  var E2_PAST = { name: 'Sakuraの2023年の倉庫アプリ', screens: 22, pm: 35 };
  var E2_PASTX = Math.round(10 * E2_PAST.pm * 20 / E2_PAST.screens) / 10;
  K.check(E2_BASE === 25 && E2_PMQ === 5 && E2_CONT === 3 && E2_TOTAL === 33 && E2_PASTX === 31.8, 'its-estimating');
  var E2_PX = 12;                                  /* px per person-month */
  var E2_R = K.ids('itsv-m2-r', 4), E2_SEG = ['itsv-m2-s0', 'itsv-m2-s1', 'itsv-m2-s2'];
  var E2_CN = K.ids('itsv-m2-cl', 3), E2_CB = K.ids('itsv-m2-cb', 3);
  var E2_ALL = E2_R.concat(E2_SEG, E2_CN, E2_CB, ['itsv-m2-cap', 'itsv-m2-tot', 'itsv-m2-past', 'itsv-m2-pt', 'itsv-m2-side', 'itsv-m2-moral']);
  var E2_STACK = function (n) {
    var vals = [E2_BASE, E2_PMQ, E2_CONT], x = 20;
    return function (a) {
      vals.forEach(function (v, k) {
        a.css('itsv-m2-s' + k, 'left', x + 'px'); x += v * E2_PX;
        K.width(a, 'itsv-m2-s' + k, v * E2_PX);
      });
      x = 20;
      var tot = K.sum(vals.slice(0, n));
      a.text('itsv-m2-tot', fm('合計<b>{0}人月</b> × {1} = <b>{2}</b>', tot, yen(E2_RATE), yen(tot * E2_RATE)));
      return E2_SEG.slice(0, n);
    };
  };
  var e2Rows = function (a, n) {
    E2.forEach(function (r, k) {
      a.text('itsv-m2-r' + k, '<span>' + r[0] + '</span><i>' + fm('{0} × {1}人月', r[1], r[2]) + '</i><b>' + E2_ITEM[k] + '</b>');
    });
    return E2_R.slice(0, n);
  };
  var E2_CX = 180, E2_CPX = 3.6;
  var e2Cone = function (a) {
    E2_CONE.forEach(function (c, k) {
      var lo = Math.round(E2_TOTAL * c[1] * 10) / 10, hi = Math.round(E2_TOTAL * c[2] * 10) / 10;
      a.css('itsv-m2-cb' + k, 'left', (E2_CX + lo * E2_CPX) + 'px');
      K.width(a, 'itsv-m2-cb' + k, (hi - lo) * E2_CPX);
      a.text('itsv-m2-cb' + k, '<span>' + fm('{0}–{1}', lo, hi) + '</span>');
    });
  };
  var st2 = K.stepper({ all: E2_ALL, side: 'itsv-m2-side' });
  S.push({
    level: 'mid', id: 'its-estimating', title: 'SIプロジェクトの見積', pillar: '見積', file: 'estimate.md',
    tag: '見積は作業を数え、管理とリスクを加え、<b>人月を価格に</b>変換します。範囲が明確になるまでは幅のある数字です。',
    code: N2.code,
    html:
      I('itsv-m2-cap', 20, 40, 'Midori Logistics 配送アプリ · ボトムアップ見積', { w: 450, cls: 'itsv-cap hidden' }) +
      E2.map(function (r, k) { return I('itsv-m2-r' + k, 20, 72 + k * 46, '', { w: 450, h: 38, cls: 'itsv-m2-row ' + r[3] + ' hidden' }); }).join('') +
      I('itsv-m2-s0', 20, 272, '<b>' + E2_BASE + '</b>', { w: E2_BASE * E2_PX, h: 44, cls: 'itsv-seg itsv-seg-l blue hidden' }) +
      I('itsv-m2-s1', 20, 272, '<b>+' + E2_PMQ + '</b>', { w: E2_PMQ * E2_PX, h: 44, cls: 'itsv-seg itsv-m2-mid purple hidden' }) +
      I('itsv-m2-s2', 20, 272, '<b>+' + E2_CONT + '</b>', { w: E2_CONT * E2_PX, h: 44, cls: 'itsv-seg itsv-seg-r amber hidden' }) +
      I('itsv-m2-tot', 20, 330, '', { w: 450, cls: 'itsv-tag blue hidden' }) +
      I('itsv-m2-past', 20, 40, hd('類推によるチェック') + fm('{0}：{1}画面、{2}人月', E2_PAST.name, E2_PAST.screens, E2_PAST.pm) +
        li(fm('20画面に換算：{0} × 20 ÷ {1} ≈ <b>{2}人月</b>', E2_PAST.pm, E2_PAST.screens, E2_PASTX)) +
        li(fm('ボトムアップの合計：<b>{0}</b>。十分近く、両方とも信頼できます。', E2_TOTAL)), { w: 450, cls: 'card green hidden' }) +
      I('itsv-m2-pt', 20, 40, fm('同じ{0}人月の見積の幅', E2_TOTAL), { w: 450, cls: 'itsv-cap hidden' }) +
      E2_CONE.map(function (c, k) {
        return I('itsv-m2-cl' + k, 10, 96 + k * 70, c[0], { w: 160, h: 40, cls: 'itsv-blab hidden' }) +
          I('itsv-m2-cb' + k, E2_CX, 96 + k * 70, '', { w: 100, h: 40, cls: 'itsv-bar itsv-m2-range ' + ['red', 'amber', 'green'][k] + ' hidden' });
      }).join('') +
      I('itsv-m2-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-m2-moral', 0, 404, 800, '数え、管理とリスクを加え、クロスチェックし、再見積する'),
    steps: [
      st2({ line: N2.at('h', 'pm'), say: 'SIの仕事は<b>人月</b>で価格を決めます。工数を見積もり、月単価を掛けます。',
        side: ['工数 × 単価', '1人月 = エンジニア一人が一か月働く量。', fm('ここでのSakuraの平均単価：人月あたり{0}。', yen(E2_RATE)), '難しいのは工数です。'] }),
      st2({ line: N2.at('h2', 'b1', 'b2'), say: 'ボトムアップ：要件から<b>作業項目</b>を洗い出し、過去プロジェクトの単位工数を当てます。',
        run: function (a) { a.show(e2Rows(a, 4)); }, on: 'itsv-m2-cap',
        side: ['作業分解', '各行：数量 × 項目あたりの人月。', '単位工数は推測ではなく、自社の実績から取ります。'] }),
      st2({ line: N2.at('b2'), say: fm('項目の合計は設計・製造・テストで<b>{0}人月</b>です。', E2_BASE),
        run: function (a) { var on = e2Rows(a, 4).concat(E2_STACK(1)(a), ['itsv-m2-tot']); a.show(on); }, on: 'itsv-m2-cap',
        side: ['項目合計', fm('{0} + {1} + {2} + {3} = {4}', E2_ITEM[0], E2_ITEM[1], E2_ITEM[2], E2_ITEM[3], E2_BASE), 'でも、まだ誰もプロジェクトを管理していません。'] }),
      st2({ line: N2.at('h3', 'o1'), say: fm('<b>プロジェクト管理と品質</b>の作業を加えます。ここでは20%で、+{0}人月です。', E2_PMQ),
        run: function (a) { var on = e2Rows(a, 4).concat(E2_STACK(2)(a), ['itsv-m2-tot']); a.show(on); }, on: 'itsv-m2-cap',
        side: ['PM & QA', '計画、会議、レビュー、報告、構成管理。', 'これを忘れるのが最もよくある見積ミスです。'] }),
      st2({ line: N2.at('o2'), say: fm('既知のリスクに10%の<b>コンティンジェンシー</b>を加えると、合計{0}人月、価格は{1}です。', E2_TOTAL, yen(E2_TOTAL * E2_RATE)),
        run: function (a) { var on = e2Rows(a, 4).concat(E2_STACK(3)(a), ['itsv-m2-tot']); a.show(on); a.flash('itsv-m2-tot'); }, on: 'itsv-m2-cap',
        side: ['コンティンジェンシー（予備費）', '名前を挙げられるリスク用：新しい技術、不明確なインターフェースなど。', 'おまけではありません。管理し、リスクが去れば解放します。'] }),
      st2({ line: N2.at('h4', 'x1', 'x2'), say: fm('<b>類推</b>でクロスチェック：過去の類似プロジェクトを換算すると{0}人月で、こちらの{1}に近い値です。', E2_PASTX, E2_TOTAL),
        on: 'itsv-m2-past',
        side: ['二つの方法が一致', '類推：速く、最初の幅をつかむのに向く。', 'ファンクションポイント：ユーザーに見える機能から測る規模で、言語に依存しない。', '方法間で大きな差があれば、何かが漏れています。'] }),
      st2({ line: N2.at('h5', 'c1'), say: 'RFP時点では、実際の工数は見積の<b>半分にも倍にも</b>なりえます。要件と設計が固まるにつれ、幅は狭まります。',
        on: E2_CN.concat(E2_CB, ['itsv-m2-pt']), run: function (a) { e2Cone(a); },
        side: ['不確実性のコーン', '幅は一般的な倍率で表示：×0.5–×2、×0.67–×1.5、×0.8–×1.25。', '初期の数字は、工数だけでなく範囲についての推測でもあります。'] }),
      st2({ line: N2.at('c2'), say: 'だから良いベンダーは要件定義後と設計後に<b>再見積</b>し、RFP時点ですべてを固定せずフェーズごとに価格を決めます。',
        on: E2_CN.concat(E2_CB, ['itsv-m2-pt', 'itsv-m2-moral']), run: function (a) { e2Cone(a); a.flash('itsv-m2-cb2'); },
        side: ['再見積', '要件定義は準委任、残りは固定価格。', 'これが多段階契約の考え方です。'] })
    ]
  });

  /* ======================= 3. Delivery KPIs ======================= */
  var N3 = K.notes('its-delivery-kpis', [
    ['h', '# 一チーム、一か月'],
    ['t', 'エンジニア10人 × 稼働可能160時間'],
    ['', ''],
    ['h2', '# 稼働率'],
    ['u1', '請求可能時間 ÷ 稼働可能時間'],
    ['u2', '残り：待機（ベンチ）、研修、提案、事務'],
    ['', ''],
    ['h3', '# お金'],
    ['r1', '売上 = 請求可能時間 × 単価'],
    ['r2', '粗利率 = （売上 − 原価）÷ 売上'],
    ['r3', '請求できない時間も原価は変わらない'],
    ['', ''],
    ['h4', '# デリバリー品質'],
    ['q1', '欠陥密度：KLOC（1,000行）あたりの欠陥数'],
    ['q2', '納期どおりのマイルストーン · 顧客満足度'],
    ['', ''],
    ['h5', '# バランス'],
    ['b1', '稼働率100% = 研修なし、余裕なし、燃え尽き'],
    ['b2', '多くの企業は75–85%程度を目標にする']
  ]);
  var D3 = { people: 10, hours: 160, rate: 6000, cost: 550000, util: 85, util2: 80 };
  var d3 = function (u) {
    var avail = D3.people * D3.hours, bill = avail * u / 100, rev = bill * D3.rate, cost = D3.people * D3.cost;
    return { avail: avail, bill: bill, idle: avail - bill, rev: rev, cost: cost, gp: rev - cost, gm: Math.round(1000 * (rev - cost) / rev) / 10 };
  };
  var D3_A = d3(D3.util), D3_B = d3(D3.util2);
  var D3_Q = { defects: 30, kloc: 20, ontime: 9, miles: 10, csat: 4.2 };
  var D3_DD = D3_Q.defects / D3_Q.kloc;
  K.check(D3_A.avail === 1600 && D3_A.bill === 1360 && D3_A.rev === 8160000 && D3_A.gp === 2660000 && D3_A.gm === 32.6 &&
    D3_B.bill === 1280 && D3_B.rev === 7680000 && D3_B.gm === 28.4 && D3_DD === 1.5, 'its-delivery-kpis');
  var D3_HPX = 440 / 1600;
  var D3_P = K.ids('itsv-m3-p', D3.people);
  var D3_T = K.ids('itsv-m3-t', 4);
  var D3_ALL = D3_P.concat(D3_T, ['itsv-m3-av', 'itsv-m3-bl', 'itsv-m3-id', 'itsv-m3-cap', 'itsv-m3-rv', 'itsv-m3-cs', 'itsv-m3-side', 'itsv-m3-moral']);
  /* paint the hours bar and money bars for case c; returns the ids to show */
  var d3Hours = function (a, c, money) {
    K.width(a, 'itsv-m3-bl', c.bill * D3_HPX);
    a.css('itsv-m3-id', 'left', (20 + c.bill * D3_HPX) + 'px');
    K.width(a, 'itsv-m3-id', c.idle * D3_HPX);
    a.text('itsv-m3-bl', '<span>' + fm('請求可能 {0} h', K.num(c.bill)) + '</span>');
    a.text('itsv-m3-id', '<span>' + K.num(c.idle) + '</span>');
    a.text('itsv-m3-cap', fm('稼働率<b>{0}%</b> = {1} ÷ {2}時間', Math.round(100 * c.bill / c.avail), K.num(c.bill), K.num(c.avail)));
    var MPX = 440 / 9000000;
    K.width(a, 'itsv-m3-rv', c.rev * MPX); a.text('itsv-m3-rv', '<span>' + fm('売上 {0}', yen(c.rev)) + '</span>');
    K.width(a, 'itsv-m3-cs', c.cost * MPX); a.text('itsv-m3-cs', '<span>' + fm('原価 {0} · 粗利率 {1}%', yen(c.cost), c.gm) + '</span>');
    var on = ['itsv-m3-av', 'itsv-m3-bl', 'itsv-m3-id', 'itsv-m3-cap'];
    if (money) on = on.concat(money === 2 ? ['itsv-m3-rv', 'itsv-m3-cs'] : ['itsv-m3-rv']);
    return on.concat(D3_P);
  };
  var d3Tiles = function (a, c) {
    var vals = [
      ['稼働率', Math.round(100 * c.bill / c.avail) + '%', 'green'],
      ['粗利率', c.gm + '%', c.gm < 30 ? 'amber' : 'green'],
      ['欠陥数 / KLOC', String(D3_DD), 'blue'],
      ['納期遵守 · CSAT', fm('{0}/{1} · {2}', D3_Q.ontime, D3_Q.miles, D3_Q.csat), 'purple']
    ];
    vals.forEach(function (v, k) { a.text('itsv-m3-t' + k, '<small>' + v[0] + '</small><b>' + v[1] + '</b>'); K.tone(a, 'itsv-m3-t' + k, v[2]); });
  };
  var st3 = K.stepper({ all: D3_ALL, side: 'itsv-m3-side' });
  S.push({
    level: 'mid', id: 'its-delivery-kpis', title: '稼働率・粗利率・デリバリーKPI', pillar: 'KPI', file: 'kpis.md',
    tag: '人のビジネスでは<b>稼働率</b>が粗利を左右し、品質KPIが顧客をつなぎとめます。',
    code: N3.code,
    html:
      D3_P.map(function (id, k) { return I(id, 20 + k * 44, 30, '<span>' + (k + 1) + '</span>', { w: 36, h: 36, cls: 'itsv-m3-pp hidden' }); }).join('') +
      I('itsv-m3-av', 20, 100, fm('稼働可能：{0} × {1} h = {2} h', D3.people, D3.hours, K.num(D3_A.avail)), { w: 440, cls: 'itsv-cap hidden' }) +
      I('itsv-m3-bl', 20, 128, '', { w: 300, h: 40, cls: 'itsv-seg itsv-seg-l green hidden' }) +
      I('itsv-m3-id', 320, 128, '', { w: 120, h: 40, cls: 'itsv-seg itsv-seg-r gray hidden' }) +
      I('itsv-m3-cap', 20, 178, '', { w: 440, cls: 'itsv-tag green hidden' }) +
      I('itsv-m3-rv', 20, 232, '', { w: 300, h: 38, cls: 'itsv-bar blue hidden' }) +
      I('itsv-m3-cs', 20, 280, '', { w: 300, h: 38, cls: 'itsv-bar gray hidden' }) +
      D3_T.map(function (id, k) { return I(id, 20 + (k % 2) * 228, 60 + Math.floor(k / 2) * 120, '', { w: 212, h: 100, cls: 'itsv-m3-tile card hidden' }); }).join('') +
      I('itsv-m3-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-m3-moral', 0, 404, 800, '時間を上手に売る：高く健全な稼働率と質の高い仕事'),
    steps: [
      st3({ line: N3.at('h', 't'), say: fm('Sakuraのあるチーム：<b>エンジニア{0}人</b>、今月の稼働時間は各約{1}時間です。', D3.people, D3.hours),
        on: D3_P.concat(['itsv-m3-av']),
        side: ['チーム', 'エンジニアは請求の有無にかかわらず、給与、保険、オフィス、ツールのコストがかかります。', fm('平均原価：エンジニア一人あたり月{0}。', yen(D3.cost))] }),
      st3({ line: N3.at('h2', 'u1', 'u2'), say: fm('稼働可能{0}時間のうち<b>{1}</b>時間を顧客に請求しました。稼働率は{2}%です。', K.num(D3_A.avail), K.num(D3_A.bill), D3.util),
        run: function (a) { a.show(d3Hours(a, D3_A, 0)); },
        side: ['稼働率', fm('{0} ÷ {1} = {2}%.', K.num(D3_A.bill), K.num(D3_A.avail), D3.util), fm('残りの{0}時間：案件待ち（ベンチ）、研修、提案。', D3_A.idle)] }),
      st3({ line: N3.at('h3', 'r1'), say: fm('売上は請求可能時間 × 単価です：{0} 時間 × {1} = <b>{2}</b>。', K.num(D3_A.bill), yen(D3.rate), yen(D3_A.rev)),
        run: function (a) { a.show(d3Hours(a, D3_A, 1)); },
        side: ['売上', '請求できた時間だけがお金を生みます。', fm('1人あたり売上：月 {0}。', yen(D3_A.rev / D3.people))] }),
      st3({ line: N3.at('r2'), say: fm('コストは何があっても {0} なので、粗利率は <b>{1}%</b> です。', yen(D3_A.cost), D3_A.gm),
        run: function (a) { a.show(d3Hours(a, D3_A, 2)); },
        side: ['粗利率', fm('({0} − {1}) ÷ {0} = {2}%.', yen(D3_A.rev), yen(D3_A.cost), D3_A.gm), '人件費は短期的にはほぼ固定です。'] }),
      st3({ line: N3.at('r3'), say: fm('稼働率が <b>{0}%</b> に下がると、売上は {1} に減りますがコストは変わらず、粗利率は {2}% に落ちます。', D3.util2, yen(D3_B.rev), D3_B.gm),
        run: function (a) { a.show(d3Hours(a, D3_B, 2)); a.flash('itsv-m3-cs'); },
        side: ['小さな低下、大きな影響', fm('稼働率 －{0} ポイント → 粗利率 －{1} ポイント。', D3.util - D3.util2, Math.round(10 * (D3_A.gm - D3_B.gm)) / 10), 'だからリソースマネージャーは人をプロジェクトにつなぎとめようと必死になります。'] }),
      st3({ line: N3.at('u1', 'r2'), say: fm('経営層はこれを毎月 <b>KPIダッシュボード</b> で見ます。稼働率 {0}% では粗利率のタイルが黄色になります。', D3.util2),
        on: D3_T, run: function (a) { d3Tiles(a, D3_B); a.flash('itsv-m3-t1'); },
        side: ['月次ダッシュボード', 'チーム別・プロジェクト別・顧客別の稼働率と粗利率。', '下がったタイルが問いを生みます：誰が待機中か、どの案件が遅れているか？'] }),
      st3({ line: N3.at('h4', 'q1', 'q2'), say: fm('お金は話の半分です。<b>デリバリー品質</b>：{1} KLOCで不具合 {0} 件は KLOCあたり {2} 件、マイルストーン {4} 件中 {3} 件が期限どおりでした。', D3_Q.defects, D3_Q.kloc, D3_DD, D3_Q.ontime, D3_Q.miles),
        on: D3_T, run: function (a) { d3Tiles(a, D3_A); },
        side: ['品質KPI', '不具合密度は自社の基準値と比べます。', 'テストで見つかる不具合が少なすぎるのは、コードが優秀なのではなくテストが弱いせいかもしれません。', fm('顧客満足度：{0} / 5。', D3_Q.csat)] }),
      st3({ line: N3.at('h5', 'b1', 'b2'), say: '稼働率は「高いほど良い」わけではありません。100% では誰も研修を受けられず、提案書も書けず、病欠の同僚の穴も埋められません。多くの企業は <b>おおむね 75–85%</b> を目標にしています。',
        on: D3_T.concat(['itsv-m3-moral']), run: function (a) { d3Tiles(a, D3_A); },
        side: ['バランスト・スコアカード', '稼働率と粗利率：事業は健全か？', '品質と納期遵守：顧客は残ってくれるか？', '残業と離職：チームは残ってくれるか？'] })
    ]
  });

  /* ======================= 4. The systems that run an SI firm ======================= */
  var N4 = K.notes('its-firm-systems', [
    ['h', '# サンプルアーキテクチャ：SI企業のバックオフィス'],
    ['', ''],
    ['s1', 'CRM · リード、商談、パイプライン'],
    ['s2', '人事・スキル · 誰が何を知り、誰が空いているか'],
    ['s3', 'PSA / プロジェクト管理 · プロジェクト、要員配置、工数表'],
    ['s4', 'ERP / 会計 · 請求、原価、売上'],
    ['s5', 'データウェアハウス + BI · KPIダッシュボード'],
    ['', ''],
    ['h2', '# データを追う'],
    ['f1', '受注した商談 → プロジェクトコード'],
    ['f2', 'スキル + 空き状況 → 要員計画'],
    ['f3', '工数表の時間 → 請求と原価'],
    ['f4', 'すべて → 稼働率、粗利率、パイプライン'],
    ['', ''],
    ['h3', '# 収益認識'],
    ['r1', 'プロジェクト売上をいつ計上するかは会計ルールが決めます：'],
    ['r2', '作業の進捗に応じて一定期間にわたり、または検収時に'],
    ['', ''],
    ['h4', '# ゴミを入れればゴミが出る'],
    ['g1', '遅れた・誤った工数入力はすべてのKPIを壊します']
  ]);
  /* [label, sub, x, y, tone] */
  var F4 = [['CRM', 'パイプライン', 20, 40, 'purple'], ['人事・スキル', '人材', 20, 250, 'amber'], ['PSA', 'プロジェクト · 工数表', 250, 145, 'blue'],
    ['ERP', '請求 · 原価', 520, 40, 'green'], ['データウェアハウス + BI', 'KPIダッシュボード', 520, 250, 'gray']];
  var F4_W = 200, F4_H = 70;
  var fc = function (k, side) {
    var r = F4[k];
    if (side === 'r') return [r[2] + F4_W, r[3] + F4_H / 2];
    if (side === 'l') return [r[2], r[3] + F4_H / 2];
    if (side === 'b') return [r[2] + F4_W / 2, r[3] + F4_H];
    return [r[2] + F4_W / 2, r[3]];
  };
  var line = function (p, q) { return 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1]; };
  /* wires: CRM→PSA, HR→PSA, PSA→ERP, PSA→BI, ERP→BI, CRM→BI */
  var F4_WD = [line(fc(0, 'r'), [250, 160]), line(fc(1, 'r'), [250, 200]), line([450, 160], fc(3, 'l')), line([450, 200], fc(4, 'l')),
    line(fc(3, 'b'), fc(4, 't')), 'M 120 40 C 120 4, 772 4, 772 150 C 772 236, 760 285, 722 285'];
  var F4_N = K.ids('itsv-m4-n', 5), F4_WI = K.ids('itsv-m4-w', 6);
  var F4_L = K.ids('itsv-m4-l', 6);
  /* wire labels: [text, x, y] */
  var F4_LB = [['受注', 120, 122], ['スキル、空き状況', 40, 224], ['工数、マイルストーン', 456, 120], ['稼働率', 392, 228], ['売上、粗利', 630, 170], ['パイプライン', 380, 14]];
  K.check(F4.length === 5 && F4_WD.length === 6 && F4_LB.length === 6, 'its-firm-systems');
  var F4_ALL = F4_N.concat(F4_L, ['itsv-m4-ts', 'itsv-m4-moral', 'itsv-m4-note']);
  var f4 = function (a, hot) { K.mark(a, F4_N, hot.map(function (k) { return 'itsv-m4-n' + k; }), 'itsv-on'); };
  var st4 = K.stepper({ all: F4_ALL, wires: F4_WI });
  var f4Note = function (a, title, rows) { a.text('itsv-m4-note', hd(title) + rows.map(function (r) { return li(r); }).join('')); };
  S.push({
    level: 'mid', id: 'its-firm-systems', title: 'SI企業を動かすシステム', pillar: 'システムとデータ', file: 'architecture.md',
    tag: '5つのバックオフィスシステムが <b>受注案件</b> を、要員配置されたプロジェクト、記録された工数、請求書、そして経営層が見るKPIへと変えていきます。',
    code: N4.code,
    html: svg(F4_WD.map(function (d, k) { return wire('itsv-m4-w' + k, d, { cls: k === 5 ? 'dashed' : '' }); }).join('')) +
      F4.map(function (r, k) { return I('itsv-m4-n' + k, r[2], r[3], '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: F4_W, h: F4_H, cls: 'itsv-node ' + r[4] + ' hidden' }); }).join('') +
      F4_LB.map(function (l, k) { return I('itsv-m4-l' + k, l[1], l[2], l[0], { cls: 'itsv-small itsv-m4-lb hidden' }); }).join('') +
      I('itsv-m4-ts', 250, 240, hd('工数表') + fm('Ken Ito · プロジェクト {0} · {1} 時間', 'P-1042', 8), { w: 200, cls: 'card blue hidden' }) +
      I('itsv-m4-note', 236, 296, '', { w: 276, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-m4-moral', 0, 404, 800, 'ひと続きのきれいなデータの流れ：案件 → プロジェクト → 工数 → 請求 → KPI'),
    steps: [
      st4({ line: N4.at('h', 's1', 's2', 's3', 's4', 's5'), say: 'どのSI企業の裏にも5種類のシステムがあります。これは <b>サンプルアーキテクチャ</b> で、実際の企業はさまざまな製品を使っています。',
        on: F4_N, w: F4_WI, run: function (a) { f4(a, []); } }),
      st4({ line: N4.at('s1', 'f1'), say: '営業はすべてのリードを <b>CRM</b> で追います。案件を受注すると、PSAシステムに <b>プロジェクトコード</b> が作られます。',
        on: F4_N.concat(['itsv-m4-l0']), w: F4_WI, run: function (a) { f4(a, [0, 2]); a.send('itsv-m4-n0', 'itsv-m4-n2', 'P-1042'); } }),
      st4({ line: N4.at('s2', 'f2'), say: '<b>人事・スキル</b> データベースで、誰がJavaやSAPを知っていて誰が来月空くかがわかるので、プロジェクトに人を割り当てられます。',
        on: F4_N.concat(['itsv-m4-l1']), w: F4_WI, run: function (a) { f4(a, [1, 2]); a.send('itsv-m4-n1', 'itsv-m4-n2', 'Ken Ito'); } }),
      st4({ line: N4.at('s3'), say: '<b>PSA</b>（プロフェッショナルサービス・オートメーション）は計画、要員配置、<b>工数表</b> を持ちます。すべての時間はプロジェクトコードに対して記録されます。',
        on: F4_N.concat(['itsv-m4-ts']), w: F4_WI, run: function (a) { f4(a, [2]); a.spawn('itsv-m4-ts', 'itsv-m4-n2'); } }),
      st4({ line: N4.at('s4', 'f3'), say: '工数とマイルストーンは <b>ERP</b> へ流れます。T&Mの時間は請求明細になり、すべての時間はプロジェクト原価になります。',
        on: F4_N.concat(['itsv-m4-l2', 'itsv-m4-ts']), w: F4_WI, run: function (a) { f4(a, [2, 3]); a.send('itsv-m4-ts', 'itsv-m4-n3', '8 h'); } }),
      st4({ line: N4.at('s5', 'f4'), say: '<b>データウェアハウス</b> がすべてを結合し、BIダッシュボードが稼働率、プロジェクト別粗利、営業パイプラインを表示します。',
        on: F4_N.concat(F4_L), w: F4_WI, run: function (a) { f4(a, [4]); a.send('itsv-m4-n2', 'itsv-m4-n4', '85%'); a.later(400, function () { a.send('itsv-m4-n3', 'itsv-m4-n4', '32.6%'); }); } }),
      st4({ line: N4.at('h3', 'r1', 'r2'), say: 'プロジェクト売上をいつ計上するかは <b>会計ルール</b> が決めます：作業の進捗に応じて一定期間にわたり、または検収時に。ERPは自社の方針に従う必要があります。',
        on: F4_N.concat(['itsv-m4-note']), w: F4_WI, run: function (a) { f4(a, [3]); f4Note(a, '収益認識', ['進捗に応じて計上するプロジェクトには、信頼できる進捗の測り方が必要です。多くは「発生原価 ÷ 見積総原価」です。', '見積が間違っていれば売上も間違います。']); } }),
      st4({ line: N4.at('h4', 'g1'), say: 'エンジニアが工数を <b>遅れて、または誤ったコードに</b> 入力すると、請求は遅れ、ダッシュボードのKPIはすべて誤ります。',
        on: F4_N.concat(['itsv-m4-note', 'itsv-m4-moral']), w: F4_WI, run: function (a) { f4(a, [2, 4]); f4Note(a, 'データ品質', ['工数表は月末ではなく毎週締めます。', 'コードを検証：終了したプロジェクトに工数を付けさせない。']); } })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'its-waterfall-docs': {
      facts: [
        ['要件定義書', '要件定義書：業務フロー、機能、データ、非機能要件'],
        ['基本設計書 (外部設計)', '基本設計（外部設計）：利用者や他システムから見えるもの（画面、帳票、インターフェース）'],
        ['詳細設計書 (内部設計)', '詳細設計（内部設計）：各プログラムの動き方。開発者向けに書く'],
        ['単体 · 結合 · 総合 · 受入テスト', '単体・結合・総合・受入テスト。それぞれが1つの設計レベルを検証'],
        ['上流工程 · 下流工程', '上流（要件定義、基本設計）と下流（詳細設計、製造、単体テスト）の作業']
      ],
      pitfalls: [
        '要件が承認される前に基本設計を始めること。',
        '各設計書からではなく、製造後になってからテストケースを書くこと。',
        '承認を形式だけにすること：読まれなかった文書は不具合になって戻ってきます。'
      ],
      uses: [
        'レビューゲートを設けて、固定価格プロジェクトを工程ごとに計画する。',
        '詳細設計をオフショアチームに渡し、製造と単体テストを任せる。',
        '受入テストの不具合を、それが破っている要件までさかのぼる。'
      ],
      interview: [
        { q: '基本設計と詳細設計の違いは何ですか？', a: '基本設計（外部設計）は利用者や他システムから見えるものを定め、詳細設計（内部設計）はプログラムがそれをどう実現するかを定めます。' },
        { q: '要件を検証するのはどのテストレベルですか？', a: '顧客が行う受入テストです。総合テストは基本設計を検証します。' }
      ]
    },
    'its-estimating': {
      facts: [
        ['人月（person-month）', 'エンジニア1人が1か月働く量。SIの工数と価格の基本単位'],
        ['ボトムアップ見積', '作業項目を数え、単位工数を掛け、管理工数とコンティンジェンシーを足す'],
        ['類推見積', '似た過去プロジェクトを規模換算する。速く、検算に向く'],
        ['ファンクションポイント', '利用者から見える機能（入力、出力、ファイル、照会）に基づく規模の尺度'],
        ['不確実性のコーン', '見積の誤差は最初が最も大きく、要件と設計が固まるにつれて狭まる']
      ],
      pitfalls: [
        'プロジェクト管理、レビュー、テスト支援を入れ忘れること。',
        'RFPの段階で、確実であるかのように1つの数字を出すこと。',
        '受注のために見積を削り、後で取り戻せると期待すること。'
      ],
      uses: [
        '幅と明確な前提条件をつけて提案の価格を出す。',
        '固定価格の開発契約を結ぶ前に、要件定義の後で再見積する。',
        '完了プロジェクトから全社の単位工数表を作る。'
      ],
      interview: [
        { q: '画面20、インターフェース6のプロジェクトをどう見積もりますか？', a: '項目ごとの単位工数からボトムアップで積み上げ、PM/QAとコンティンジェンシーを足し、似た過去プロジェクトとの類推で検算して幅で示します。' },
        { q: 'コンティンジェンシーと水増しはなぜ違うのですか？', a: 'コンティンジェンシーは名前のついたリスクに結びつき、追跡され、リスクが去れば解放されます。水増しは隠れていて管理されません。' }
      ]
    },
    'its-delivery-kpis': {
      facts: [
        ['稼働率（utilisation）', '請求可能時間 ÷ 稼働可能時間'],
        ['待機（ベンチ）', '請求可能な作業に割り当てられていないエンジニア'],
        ['1人あたり売上', '売上 ÷ エンジニア数'],
        ['粗利率', '（売上 − 直接原価）÷ 売上'],
        ['不具合密度', '見つかった不具合 ÷ 規模（例：KLOCあたり、ファンクションポイントあたり）を基準値と比べる']
      ],
      pitfalls: [
        '稼働率を100%に近づけ、研修や提案の時間を失うこと。',
        '見つかった不具合数だけで品質を判断すること：少ないのはテストが弱いせいかもしれません。',
        'お金だけを測り、契約を失うまで顧客満足に気づかないこと。'
      ],
      uses: [
        'デリバリー部門ごとの月次事業レビュー。',
        '採用するか、先に待機要員を埋めるかの判断。',
        '粗利が下がっているプロジェクトを赤字になる前に見つける。'
      ],
      interview: [
        { q: '稼働率が85%から80%に下がりました。なぜ粗利率は売上以上に下がるのですか？', a: '人件費は短期的に固定なので、失われた請求可能時間はコストを減らさずに売上だけを減らします。' },
        { q: '稼働率100%は良い目標ですか？', a: 'いいえ。研修、提案、代替要員の時間がなくなり、人が燃え尽きます。多くの企業はおおむね75–85%を目標にしています。' }
      ]
    },
    'its-firm-systems': {
      facts: [
        ['CRM', '顧客関係管理：リード、商談、売上見込みのパイプライン'],
        ['PSA', 'プロフェッショナルサービス・オートメーション：プロジェクト、要員計画、工数表'],
        ['ERP', '基幹業務システム：会計、請求、購買、原価'],
        ['データウェアハウス + BI', '全システムのデータを結合する保管庫と、その上に作られたダッシュボード'],
        ['プロジェクトコード', '案件、要員、工数、請求、原価を結びつけるキー']
      ],
      pitfalls: [
        'システムごとにプロジェクトコードが違い、何もつながらない。',
        '工数表を月末に締めるので、請求とKPIがいつも遅れる。',
        '古い総原価見積のまま売上を計上する。'
      ],
      uses: [
        '承認済み工数表から請求書を自動作成する。',
        '新しいプロジェクトに合うスキルの空きエンジニアを探す。',
        '稼働率とプロジェクト粗利の週次ダッシュボード。'
      ],
      interview: [
        { q: 'SI企業のシステム同士を結びつけるデータ項目はどれですか？', a: 'プロジェクト（または契約）コードです。案件、要員配置、工数表、請求、原価がすべてそれにぶら下がります。' },
        { q: '工数表の遅れはなぜそれほど重要なのですか？', a: 'T&Mの請求が遅れ、稼働率、原価、粗利のレポートが誤るからです。' }
      ]
    }
  });
})();
