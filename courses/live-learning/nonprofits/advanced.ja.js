/* Non-profits & NGOs track: Advanced lessons (level 'adv'): governance and the overhead myth, the risk
 * register (safeguarding, fraud, data, funding), and digital / AI use cases with guardrails.
 * Uses the stage kit window.TNONPROFITS from core.js. Every step paints its full end state; every number
 * comes from the fixed data below, with checks that throw if it drifts. Every class and id starts with
 * tnonprofits-. People, organisations and figures are fictional examples. General education, not legal advice. */
(function () {
  'use strict';
  var K = window.TNONPROFITS;
  var M = K.M, yen = K.yen, n = K.n, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, f = K.f;
  var S = [];

  /* ======================= 1. Governance and the overhead myth ======================= */
  (function () {
    var st = K.stage('tnonprofits-a1-');
    var I = st.I;
    var nt = K.notes('governance-overhead', [
      ['h1', '# ガバナンスと説明責任'],
      ['intro', 'こもれびの理事会：無報酬の理事9人と事務局長1人'],
      ['', ''],
      ['h2', '# 役割分担'],
      ['bd', '- 理事会：使命、戦略、予算、事務局長の任命'],
      ['sf', '- 職員：日々のプログラム運営'],
      ['', ''],
      ['h3', '# 理事の義務'],
      ['d1', '- 自分のためでなく、常に使命のために行動する'],
      ['d2', '- 利益相反を申告し、退席する'],
      ['', ''],
      ['h4', '# 説明責任'],
      ['rep', '- 年次報告書と決算書を所轄庁と一般に公開'],
      ['aud', '- 決算書の独立した監査またはレビュー'],
      ['', ''],
      ['h5', '# 管理費の神話'],
      ['ratio', '- 事業費比率 = 事業費 ÷ 総支出'],
      ['starve', '- 管理費を削りすぎると組織がやせ細る'],
      ['', ''],
      ['take', '→ 管理費の低さではなく、成果と誠実さで判断する']
    ]);
    /* two fictional charities with the same budget and the same number of children */
    var BUDGET = 48000000, KIDS = 400;
    var CH = [['団体A', 0.08, 0.30, 'red'], ['団体B', 0.20, 0.60, 'green']];   /* [name, core share, share of children helped, tone] */
    var CORE = CH.map(function (c) { return BUDGET * c[1]; });
    var HELPED = CH.map(function (c) { return Math.round(KIDS * c[2]); });
    var PER = HELPED.map(function (h) { return BUDGET / h; });
    var BID = [['阿部ケータリング（理事の会社）', 2400000], ['みなとフーズ', 2100000]];
    var VOTE_FOR = 8, TRUSTEES = 9;
    if (Math.round(CORE[0]) !== 3840000 || CORE[1] !== 9600000 || HELPED[0] !== 120 || HELPED[1] !== 240 ||
      PER[0] !== 400000 || PER[1] !== 200000 || VOTE_FOR !== TRUSTEES - 1 || BID[1][1] >= BID[0][1]) throw new Error('governance-overhead: data');
    var side = function (a, title, lines, tone) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); st.tone(a, 'side', tone || 'gray'); };
    var split = function (c) {
      return '<div class="tnonprofits-split"><span class="tnonprofits-sp-p" style="width:' + Math.round((1 - c[1]) * 100) + '%">' + f('事業費 {0}', pct(1 - c[1])) + '</span>' +
        '<span class="tnonprofits-sp-c" style="width:' + Math.round(c[1] * 100) + '%">' + pct(c[1]) + '</span></div>';
    };
    var org = 'board dir p0 p1 p2 wb w0 w1 w2';
    S.push(K.lesson({
      level: 'adv', id: 'governance-overhead', title: 'ガバナンスと管理費の神話', pillar: 'ガバナンス',
      tag: '理事会は<b>方向を決めてチェック</b>します。良いガバナンスは管理費の低さではなく、成果と誠実さで団体を評価します。',
      nt: nt, st: st,
      html:
        LL.svg(st.W('wb', 'M 140 116 L 140 139') + st.W('w0', 'M 140 206 L 80 233') + st.W('w1', 'M 140 206 L 210 233') + st.W('w2', 'M 140 206 L 340 233')) +
        I('board', 40, 50, K.node('理事会', f('無報酬のボランティア{0}人', TRUSTEES)), { w: 200, h: 64, cls: 'tnonprofits-node purple' }) +
        I('dir', 40, 142, K.node('事務局長', '理事会が任命'), { w: 200, h: 62, cls: 'tnonprofits-node blue' }) +
        I('p0', 20, 236, K.node('学習支援'), { w: 120, h: 50, cls: 'tnonprofits-node gray' }) +
        I('p1', 150, 236, K.node('食事'), { w: 120, h: 50, cls: 'tnonprofits-node gray' }) +
        I('p2', 280, 236, K.node('財務・総務'), { w: 120, h: 50, cls: 'tnonprofits-node gray' }) +
        I('doc', 40, 310, K.node('年次報告書と決算書', '監査人がチェック'), { w: 300, h: 58, cls: 'tnonprofits-node amber' }) +
        I('side', 430, 50, '', { w: 350, cls: 'card gray tnonprofits-side' }) +
        I('t0', 430, 262, '', { w: 170, cls: 'tnonprofits-tile amber' }) +
        I('t1', 610, 262, '', { w: 170, cls: 'tnonprofits-tile green' }) +
        I('r0', 430, 262, '所轄庁', { w: 110, cls: 'tnonprofits-tag gray' }) +
        I('r1', 550, 262, '一般の人', { w: 110, cls: 'tnonprofits-tag gray' }) +
        I('r2', 670, 262, '寄付者', { w: 110, cls: 'tnonprofits-tag gray' }) +
        CH.map(function (c, k) {
          return I('c' + k, 20 + k * 390, 50, hd(f('{0} · 予算 {1}', c[0], M(BUDGET))) + split(c) +
            '<div class="tnonprofits-sub">' + f('管理費：{0} · 子ども{1}人', M(CORE[k]), KIDS) + '</div>', { w: 370, cls: 'card tnonprofits-card ' + c[3] }) +
            I('h' + k, 20 + k * 390, 200, K.tile('支援できた子ども', f('{1}人中{0}人', HELPED[k], KIDS), pct(c[2])), { w: 175, cls: 'tnonprofits-tile ' + c[3] }) +
            I('q' + k, 215 + k * 390, 200, K.tile('支援できた子ども1人あたりの費用', yen(PER[k])), { w: 175, cls: 'tnonprofits-tile ' + c[3] });
        }).join('') +
        I('verdict', 20, 310, '', { w: 760, cls: 'tnonprofits-tag gray' }) +
        K.moral(st, '管理費の低さではなく、成果と誠実さで判断する'),
      reset: function (a) {
        st.mark(a, 'board dir p0 p1 p2', '', 'tnonprofits-on');
        st.text(a, 't0', K.tile('最安の入札', M(BID[1][1]), BID[1][0]));
        st.text(a, 't1', K.tile('理事会の採決', f('{0}–0', VOTE_FOR), '理事1人が退席'));
        st.text(a, 'verdict', '書類上は団体Aが倹約的に見えます。あなたならどちらに寄付しますか？');
        st.tone(a, 'verdict', 'gray');
      },
      steps: [
        { l: ['h1', 'intro'], on: 'board dir wb side', say: f('こもれびは無報酬の理事{0}人からなる<b>理事会</b>が率いています。理事会は有給の事務局長を1人任命します。', TRUSTEES), set: function (a) {
          side(a, '2つの層', ['<b>理事会</b>：無報酬、2か月ごとに開催。', '<b>事務局長</b>：有給、組織を運営。']);
          st.mark(a, 'board', 'board', 'tnonprofits-on');
        } },
        { l: ['h2', 'bd', 'sf'], on: org + ' side', say: '理事会は<b>何を</b>するかを決め、<b>どれだけうまく</b>できたかをチェックします（使命、戦略、予算）。職員は日々<b>どう</b>やるかを決めます。', set: function (a) {
          side(a, '舵を取り、漕がない', ['理事会：戦略、予算、リスク、事務局長の目標。', '職員：学習支援、食事、財務の運営。', '日常業務を管理する理事会では、チェックする人がいなくなります。']);
        }, wait: 4200 },
        { l: ['h3', 'd1'], on: org + ' side', say: '理事には義務があります。<b>使命のために</b>行動し、お金を慎重に扱い、組織の規則に従うことです。', set: function (a) {
          side(a, '理事の義務', ['忠実義務：自分のためでなく、使命のために行動する。', '注意義務：資料を読み、質問する。', '遵守義務：規則と法律に従う。'], 'purple');
          st.mark(a, 'board', 'board', 'tnonprofits-on');
        } },
        { l: ['d2'], on: org + ' side', say: f('食事の業者が必要です。入札の1つは理事自身の会社<b>{0}</b>からです。これは<b>利益相反</b>です。', '阿部ケータリング'), set: function (a) {
          side(a, 'ケータリング契約：2件の入札', BID.map(function (b) { return f('{0}: <b>{1}</b>', b[0], M(b[1])); }).concat(['理事の阿部健（架空）が1社目のオーナーです。']), 'red');
          st.mark(a, 'board', 'board', 'tnonprofits-on');
        }, wait: 4200 },
        { l: ['d2'], on: org + ' side t0 t1', say: f('阿部さんは<b>申告</b>して退席します。他の理事が入札を比較し、{0}対0で安い方に決めます。すべて議事録に残します。', VOTE_FOR), set: function (a) {
          side(a, '適切な対応', ['議題が始まる前に申告。', '退席：採決にも議論にも参加しない。', '議事録と利益相反の記録簿に記載。'], 'green');
        }, wait: 4400 },
        { l: ['h4', 'rep', 'aud'], on: org + ' doc r0 r1 r2 side', say: '理事会は毎年、独立した監査人がチェックした<b>報告書と決算書</b>を承認し、所轄庁、一般の人、寄付者に公開します。', set: function (a) {
          side(a, '説明責任', ['何をして、何が変わったか。', 'お金がどこから来てどこへ行ったか（基金別）。', '理事は誰か。']);
          a.send(st.id('doc'), st.id('r0'), '📄'); a.later(400, function () { a.send(st.id('doc'), st.id('r1'), '📄'); }); a.later(800, function () { a.send(st.id('doc'), st.id('r2'), '📄'); });
        }, wait: 4200 },
        { l: ['h5', 'ratio'], on: 'c0 c1 verdict', say: f('寄付者はよく「どれだけが活動に使われるの？」と聞きます。団体Aは管理費に<b>{0}</b>、団体Bは{1}。Aの方が良く見えます。', pct(CH[0][1]), pct(CH[1][1])), wait: 4200 },
        { l: ['starve'], on: 'c0 c1 h0 h1 q0 q1 verdict', say: f('でもBは研修を受けた職員とデータにお金をかけています。Bは<b>{0}人</b>の子どもを支援し、Aは{1}人だけ。Bの1人あたり費用は{2}で、Aの{3}の半分です。', HELPED[1], HELPED[0], yen(PER[1]), yen(PER[0])), set: function (a) {
          st.text(a, 'verdict', f('同じ{0}でも、「倹約的」な団体の方が子ども1人あたり2倍の費用がかかっています。', M(BUDGET))); st.tone(a, 'verdict', 'red');
        }, wait: 4600 },
        { l: ['take'], on: 'c0 c1 h0 h1 q0 q1 verdict moral', say: '管理費を削りすぎるのが<b>管理費の神話</b>です。理事会や団体には、成果、誠実な報告、適切な管理費を求めましょう。', set: function (a) {
          st.text(a, 'verdict', 'より良い質問：何が変わった？成果1件あたりいくら？どうやって分かる？'); st.tone(a, 'verdict', 'green');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'governance-overhead': {
        facts: [['理事会（理事）', '組織に法的責任を負う機関。戦略を決め、事務局長に説明責任を求める。'],
          ['利益相反', '理事の個人的な利害が判断に影響しうる状態。申告して退席する。'],
          ['議事録', '理事会の決定と採決の記録。規則が守られた証拠になる。'],
          ['事業費比率', '事業費 ÷ 総支出。計算は簡単だが、質の指標としては弱い。'],
          ['管理費の神話', '管理費が低いほど良い団体だという思い込み。低賃金の職員や弱いシステムにつながる。']],
        pitfalls: ['チェックする代わりに日常業務を管理する理事。',
          '「安いから」と自分の会社との契約に投票する理事。',
          'ランキングで低い管理費比率を出すために、財務、IT、研修を削ること。'],
        uses: ['理事会と利益相反の記録簿。', '年次報告書と監査の準備。',
          '寄付者や助成元とフルコスト・リカバリーについて話すとき。'],
        interview: [{ q: '寄付者が「管理費10%未満の団体にしか寄付しない」と言います。どう答えますか？',
          a: 'まずお礼を言い、成果を示します。成果1件あたりの費用と、人々に何が変わったかです。研修を受けた職員、データ、財務などの管理費こそがプログラムを機能させます。管理費が極端に低いことは、良い団体ではなく弱い団体を意味することもあります。' }]
      }
    });
  })();

  /* ======================= 2. The risk register ======================= */
  (function () {
    var st = K.stage('tnonprofits-a2-');
    var I = st.I;
    var nt = K.notes('risk-register', [
      ['h1', '# リスク登録簿'],
      ['rule', '名前を付け、点数を付け、担当を決め、対策する'],
      ['', ''],
      ['h2', '# 点数'],
      ['score', '- 発生可能性 1〜5 × 影響度 1〜5 = 点数（最大25）'],
      ['', ''],
      ['h3', '# こもれびの主なリスク'],
      ['sg', '- セーフガーディング：預かっている子どもへの危害'],
      ['fr', '- 不正：偽の請求書、イベントでの現金の持ち出し'],
      ['db', '- データ漏えい：寄付者やケース記録の流出'],
      ['fu', '- 資金：市の委託契約の終了'],
      ['', ''],
      ['h4', '# 対策（コントロール）'],
      ['c1', '- 10万円を超える支払いはすべて2人で承認'],
      ['c2', '- 審査、研修、懸念を報告する明確な窓口'],
      ['c3', '- 役割に応じたアクセス、暗号化したPC、新しい助成元の開拓'],
      ['', ''],
      ['h5', '# 残余リスク'],
      ['res', '- 対策後の点数：まだ高い？もう一度対策する'],
      ['', ''],
      ['take', '→ 主なリスクにはすべて担当者、対策、期日がある']
    ]);
    /* [risk, likelihood, impact, likelihood after, impact after, owner, tone] */
    var R = [
      ['セーフガーディング', 2, 5, 1, 5, 'セーフガーディング責任者'],
      ['不正', 3, 3, 1, 3, '財務マネージャー'],
      ['データ漏えい', 3, 4, 2, 4, '業務執行責任者'],
      ['資金の喪失', 3, 4, 3, 3, '事務局長']
    ];
    var SC = R.map(function (r) { return r[1] * r[2]; }), AF = R.map(function (r) { return r[3] * r[4]; });
    var INV = 380000, LIMIT = 100000;
    if (SC.join() !== '10,9,12,12' || AF.join() !== '5,3,8,9' || sum(SC) !== 43 || sum(AF) !== 25 || INV <= LIMIT) throw new Error('risk-register: data');
    var GX = 80, GY = 56, CELL = 50;
    var band = function (s) { return s >= 10 ? 'red' : (s >= 5 ? 'amber' : 'green'); };
    var OFF = [[0, 0], [0, 0], [-9, -6], [9, 6]];
    var pos = function (k, l, i) { return [GX + (l - 1) * CELL + 12 + OFF[k][0], GY + (5 - i) * CELL + 12 + OFF[k][1]]; };
    var cells = '';
    for (var i = 5; i >= 1; i--) for (var l = 1; l <= 5; l++) cells += '<span class="tnonprofits-hm-' + band(l * i) + '">' + (l * i) + '</span>';
    var reg = function (rows, after) {
      return hd(after ? 'リスク登録簿 · 対策後' : 'リスク登録簿') + '<div class="tnonprofits-grid" style="grid-template-columns: 1.3fr .8fr 1.4fr">' +
        '<span class="tnonprofits-gh">リスク</span><span class="tnonprofits-gh">点数</span><span class="tnonprofits-gh">担当</span>' +
        range(rows).map(function (k) {
          var s = after ? AF[k] : SC[k];
          return '<span class="tnonprofits-rl">' + (k + 1) + ' · ' + R[k][0] + '</span><span class="tnonprofits-' + ({ red: 'no', amber: 'mid', green: 'yes' })[band(s)] + '">' +
            (after ? SC[k] + ' → ' + s : String(s)) + '</span><span>' + R[k][5] + '</span>';
        }).join('') + '</div>';
    };
    var dots = function (k) { return range(k).map(function (j) { return 'd' + j; }).join(' '); };
    var base = 'grid ly lx reg note ';
    S.push(K.lesson({
      level: 'adv', id: 'risk-register', title: 'リスク：セーフガーディング、不正、データ', pillar: 'リスク',
      tag: '<b>リスク登録簿</b>は各リスクを発生可能性 × 影響度で点数化し、担当者を決め、対策を追跡します。',
      nt: nt, st: st,
      html:
        I('grid', GX, GY, '<div class="tnonprofits-hm">' + cells + '</div>', { w: 250, h: 250 }) +
        I('ly', 6, 160, '影響度 ↑', { w: 70, cls: 'tnonprofits-cap' }) +
        I('lx', GX, 314, '発生可能性 →', { w: 250, cls: 'tnonprofits-cap', style: 'text-align:center' }) +
        R.map(function (r, k) { var p = pos(k, r[1], r[2]); return I('d' + k, p[0], p[1], String(k + 1), { w: 26, h: 26, cls: 'tnonprofits-dot' }); }).join('') +
        I('reg', 360, 50, '', { w: 420, cls: 'card gray tnonprofits-card' }) +
        I('note', 360, 290, '', { w: 420, cls: 'tnonprofits-tag gray' }) +
        K.moral(st, '主なリスクにはすべて担当者、対策、期日がある'),
      reset: function (a) {
        R.forEach(function (r, k) { var p = pos(k, r[1], r[2]); a.move(st.id('d' + k), p[0], p[1]); });
        st.tone(a, 'reg', 'gray'); st.tone(a, 'note', 'gray');
      },
      steps: [
        { l: ['h1', 'rule'], on: base, say: 'どの組織にもリスクがあります。<b>リスク登録簿</b>に一覧にすると、理事会は最大のリスクを把握し、対処されているか確認できます。', set: function (a) {
          st.text(a, 'reg', reg(0)); st.text(a, 'note', '理事会が少なくとも年2回見直します。');
        } },
        { l: ['h2', 'score'], on: base, say: '各リスクを点数化します。<b>発生可能性</b>（1〜5）×<b>影響度</b>（1〜5）。赤いマス（10以上）はすぐに対策が必要です。', set: function (a) {
          st.text(a, 'reg', reg(0)); st.text(a, 'note', '10〜25点：すぐ対策 · 5〜9点：監視して下げる · 1〜4点：受け入れる');
        }, wait: 4200 },
        { l: ['h3', 'sg'], on: base + dots(1), say: f('<b>セーフガーディング</b>：こもれびが預かる子どもへの危害です。起こりにくいものの、影響は最悪です：{0} × {1} = {2}。', R[0][1], R[0][2], SC[0]), set: function (a) {
          st.text(a, 'reg', reg(1)); st.text(a, 'note', '影響度5：子どもへの危害と、組織全体への信頼の損失。'); st.tone(a, 'note', 'red');
        }, wait: 4200 },
        { l: ['fr'], on: base + dots(2), say: f('<b>不正</b>：知らない業者からの{0}の請求書を、同じ人が登録して支払いました。点数は{1}です。', yen(INV), SC[1]), set: function (a) {
          st.text(a, 'reg', reg(2)); st.text(a, 'note', f('1人が業者を登録し、{0}を承認：二重チェックなし。', yen(INV))); st.tone(a, 'note', 'amber');
        }, wait: 4200 },
        { l: ['db'], on: base + dots(3), say: f('<b>データ漏えい</b>：ケース記録の入ったPCをなくす、または寄付者リストが流出します。点数は{0}です。', SC[2]), set: function (a) {
          st.text(a, 'reg', reg(3)); st.text(a, 'note', 'ケース記録には子どもと家族の機微な情報が含まれます。'); st.tone(a, 'note', 'red');
        } },
        { l: ['fu'], on: base + dots(4), say: f('<b>資金の喪失</b>：収入の4分の1を占める市の委託契約が更新されないかもしれません。点数は{0}です。', SC[3]), set: function (a) {
          st.text(a, 'reg', reg(4)); st.text(a, 'note', '資金構成を思い出して：1つの支払元が収入の25%。'); st.tone(a, 'note', 'red');
        } },
        { l: ['h4', 'c1', 'c2', 'c3'], on: base + dots(4), say: f('各担当者が<b>対策</b>を加えます。{0}を超える支払いは2人で承認、審査と研修、役割に応じたアクセス、新しい助成元の開拓です。', yen(LIMIT)), set: function (a) {
          st.text(a, 'reg', reg(4)); st.text(a, 'note', '対策とは、願いではなく毎回必ず動く仕組みです。'); st.tone(a, 'note', 'blue');
        }, wait: 4600 },
        { l: ['h5', 'res'], on: base + dots(4), say: f('対策で点が動きます。合計点は{0}から{1}に下がりますが、セーフガーディングの影響度は5のまま。決してなくなりません。', sum(SC), sum(AF)), set: function (a) {
          R.forEach(function (r, k) { var p = pos(k, r[3], r[4]); a.move(st.id('d' + k), p[0], p[1]); });
          st.text(a, 'reg', reg(4, true)); st.tone(a, 'reg', 'green');
          st.text(a, 'note', '対策は影響度より発生可能性を下げやすい。'); st.tone(a, 'note', 'green');
        }, wait: 4600 },
        { l: ['take'], on: base + dots(4) + ' moral', say: '担当者のいないリスクは誰の仕事でもありません。主なリスクには<b>担当者</b>、対策、見直し日を決めましょう。', set: function (a) {
          R.forEach(function (r, k) { var p = pos(k, r[3], r[4]); a.move(st.id('d' + k), p[0], p[1]); });
          st.text(a, 'reg', reg(4, true)); st.tone(a, 'reg', 'green');
          st.text(a, 'note', '次回の見直し：次の理事会の前。'); st.tone(a, 'note', 'green');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'risk-register': {
        facts: [['リスク登録簿', 'リスクの点数、担当者、対策、見直し日をまとめ、常に更新する一覧。'],
          ['固有リスクと残余リスク', '対策前の点数と対策後の点数。'],
          ['職務の分離', '1人で支払いの登録と承認の両方をできないようにすること。'],
          ['セーフガーディング', '職員、ボランティアなどによる危害から子どもや弱い立場の大人を守ること。'],
          ['インシデント報告', '問題が起きたことの記録。原因を直し、必要なら当局に報告するために使う。']],
        pitfalls: ['助成元のために一度書いただけで、二度と開かれない登録簿。',
          '小さなチームで「互いに信頼しているから」と2人目の承認を省くこと。',
          'セーフガーディングを、研修と声を上げやすい文化ではなく、書類仕事として扱うこと。'],
        uses: ['理事会のリスクレビュー。', 'リスク管理の方法を問う助成金の申請書。',
          'インシデントの後：対策と点数の更新。'],
        interview: [{ q: '職員3人の小さな団体です。支払いの職務をどう分離できますか？',
          a: 'いる人を活用します。職員1人が請求書を入力し、事務局長か理事が銀行システムで承認し、会計担当が毎月銀行明細を確認します。銀行の二重承認設定や業者の確認も役立ちます。' }]
      }
    });
  })();

  /* ======================= 3. Digital and AI use cases ======================= */
  (function () {
    var st = K.stage('tnonprofits-a3-');
    var I = st.I;
    var nt = K.notes('ai-use-cases', [
      ['h1', '# 非営利団体のデジタルとAI'],
      ['why', '少人数で文章とデータが多い：AIで何時間も節約できる'],
      ['', ''],
      ['h2', '# 活用例'],
      ['u1', '- お礼状や助成金報告書の下書き。人が確認する'],
      ['u2', '- どの毎月寄付者がやめそうか予測する'],
      ['u3', '- 家族向けのチラシを翻訳する'],
      ['u4', '- 相談窓口の受信箱を仕分けて要約する'],
      ['', ''],
      ['h3', '# 例：寄付者の離脱予測モデル'],
      ['m1', '- 毎月寄付者2,000人。今年は約300人がやめる'],
      ['m2', '- モデルが200人を警告。うち120人が本当にやめるところだった'],
      ['m3', '- お礼の電話で120人の半分が継続'],
      ['', ''],
      ['h4', '# ガードレール'],
      ['g1', '- ケース記録を公開AIツールに入れない'],
      ['g2', '- 支援者にデータの使い方を伝える'],
      ['g3', '- 受益者に影響することは人が決める'],
      ['', ''],
      ['take', '→ AIは単純作業に、人は判断と信頼に']
    ]);
    var DONORS = 2000, CHURN = 0.15, LEAVE = DONORS * CHURN, FLAG = 200, TRUE = 120, KEPT = TRUE / 2;
    var PREC = TRUE / FLAG, REC = TRUE / LEAVE, MISSED = LEAVE - TRUE;
    var YEAR = 24000, SAVED = KEPT * YEAR, CALL = 1000, COST = FLAG * CALL;
    if (LEAVE !== 300 || PREC !== 0.6 || REC !== 0.4 || KEPT !== 60 || MISSED !== 180 || SAVED !== 1440000 || COST !== 200000) throw new Error('ai-use-cases: data');
    var UC = [['下書き', 'お礼状、報告書の初稿', 'blue'], ['予測', '寄付をやめそうな人', 'purple'],
      ['翻訳', '家族の言語でのチラシ', 'green'], ['受信箱の仕分け', '相談メールの仕分けと要約', 'amber']];
    var FB = [['毎月寄付者', DONORS, 'gray', 380], ['今年やめる人', LEAVE, 'red', 290], ['モデルが警告', FLAG, 'purple', 230],
      ['本当にやめる人', TRUE, 'amber', 180], ['電話で継続', KEPT, 'green', 130]];
    var bars = function (k) { return range(k).map(function (j) { return 'bl' + j + ' b' + j; }).join(' '); };
    var ucs = 'u0 u1 u2 u3';
    var side = function (a, html, tone) { st.text(a, 'note', html); st.tone(a, 'note', tone || 'gray'); };
    S.push(K.lesson({
      level: 'adv', id: 'ai-use-cases', title: 'デジタルとAIの活用例とガードレール', pillar: 'AI',
      tag: 'AIは<b>単純作業</b>を引き受け、パターンを見つけられます。でも判断、同意、信頼は人が守ります。',
      nt: nt, st: st,
      html:
        UC.map(function (u, k) { return I('u' + k, 20 + k * 192, 40, hd(u[0]) + '<div class="tnonprofits-sub">' + u[1] + '</div>', { w: 180, cls: 'card tnonprofits-card ' + u[2] }); }).join('') +
        I('hum', 20, 140, '✓ 送る前に人が確認', { w: 180, cls: 'tnonprofits-tag green' }) +
        I('cap', 20, 146, '寄付者の離脱予測モデル · 棒の長さは実際の比率ではありません', { w: 360, cls: 'tnonprofits-cap' }) +
        FB.map(function (b, k) {
          return I('bl' + k, 20, 172 + k * 42, b[0], { w: 160, h: 34, cls: 'tnonprofits-blab' }) +
            I('b' + k, 190, 172 + k * 42, '<span>' + n(b[1]) + '</span>', { w: b[3], h: 34, cls: 'tnonprofits-bar ' + b[2] });
        }).join('') +
        I('tp', 600, 168, K.tile('適合率（Precision）', pct(PREC), f('警告{1}件中{0}件が正解', TRUE, FLAG)), { w: 180, cls: 'tnonprofits-tile purple' }) +
        I('tr', 600, 238, K.tile('再現率（Recall）', pct(REC), f('やめる人のうち{0}人を見逃し', MISSED)), { w: 180, cls: 'tnonprofits-tile amber' }) +
        I('tv', 600, 308, K.tile('継続した寄付', M(SAVED), f('年間。電話の費用は{0}', M(COST))), { w: 180, cls: 'tnonprofits-tile green' }) +
        I('guard', 20, 160, hd('ガードレール') +
          li('✗ ケース記録や支援対象者の名前を公開AIツールに貼り付けない。') +
          li('✓ プライバシーポリシーで、支援者データの分析方法を伝える。') +
          li('✓ 受益者に影響することは人が決める。自動で断らない。') +
          li('✓ 出力の偏りを確認する。例：モデルが高齢の寄付者ばかり警告していないか。'), { w: 560, cls: 'card red tnonprofits-side' }) +
        I('note', 600, 160, '', { w: 180, cls: 'tnonprofits-tag gray' }) +
        K.moral(st, 'AIは単純作業に、人は判断と信頼に'),
      reset: function (a) { st.mark(a, ucs, '', 'tnonprofits-on'); },
      steps: [
        { l: ['h1', 'why'], on: 'u0', say: '小さなチームが毎月何百通もの手紙、報告書、メールを書いています。<b>AI</b>ツールはその負担を一部引き受けられます。', set: function (a) {
          st.mark(a, ucs, 'u0', 'tnonprofits-on');
        } },
        { l: ['h2', 'u1', 'u2', 'u3', 'u4'], on: ucs, say: 'よくある使い方は4つ。<b>下書き</b>、<b>予測</b>、<b>翻訳</b>、<b>受信箱の仕分け</b>です。どれも時間を節約し、どれも注意が必要です。', wait: 4000 },
        { l: ['u1'], on: ucs + ' hum', say: '下書きは最も手軽な成果です。助成金報告書の初稿が数分でできます。それでも送る前に、すべての<b>事実と数字</b>を人が確認します。', set: function (a) {
          st.mark(a, ucs, 'u0', 'tnonprofits-on');
        }, wait: 4000 },
        { l: ['h3', 'm1'], on: ucs + ' cap ' + bars(2), say: f('予測：こもれびには毎月寄付者が{0}人います。毎年約{1}がやめるので、およそ<b>{2}人</b>が離れます。', n(DONORS), pct(CHURN), LEAVE), set: function (a) {
          st.mark(a, ucs, 'u1', 'tnonprofits-on');
        } },
        { l: ['m2'], on: ucs + ' cap tp ' + bars(4), say: f('離脱予測モデルが<b>{0}人</b>を「やめそう」と警告します。うち{1}人は本当にやめるところでした。<b>適合率</b>は{2}です。', FLAG, TRUE, pct(PREC)), set: function (a) {
          st.mark(a, ucs, 'u1', 'tnonprofits-on');
        }, wait: 4200 },
        { l: ['m2'], on: ucs + ' cap tp tr ' + bars(4), say: f('でも、やめる{1}人のうち見つけたのは{0}人だけ。<b>再現率</b>は{2}です。{3}人は前触れなくやめるので、全員へのお礼は今も大切です。', TRUE, LEAVE, pct(REC), MISSED), set: function (a) {
          st.mark(a, ucs, 'u1', 'tnonprofits-on');
        }, wait: 4400 },
        { l: ['m3'], on: ucs + ' cap tp tr tv ' + bars(5), say: f('職員が警告された{0}人に電話します。本当にやめる人の半分が継続し、{1}人、年間約<b>{2}</b>の寄付が残ります。職員の時間は{3}分です。', FLAG, KEPT, M(SAVED), M(COST)), set: function (a) {
          st.mark(a, ucs, 'u1', 'tnonprofits-on');
        }, wait: 4400 },
        { l: ['h4', 'g1', 'g2', 'g3'], on: ucs + ' guard note', say: '次は<b>ガードレール</b>です。こもれびが支援するのは子どもたち。そのデータは公開AIツールに決して入れず、子どもに関する判断はすべて人が行います。', set: function (a) {
          side(a, 'AIポリシーを作る：使ってよいツール、入れてはいけないデータ、承認者。', 'red');
        }, wait: 4600 },
        { l: ['take'], on: ucs + ' guard note moral', say: 'AIは<b>単純作業</b>とパターン発見に使いましょう。判断、同意、信頼は人が担います。', set: function (a) {
          side(a, '小さく始める：1つの使い方を、測定しながら、担当者を決めて。', 'green');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'ai-use-cases': {
        facts: [['離脱予測モデル', '支援者ごとに寄付をやめる可能性を点数化するモデル。'],
          ['適合率（Precision）', '警告した人のうち、本当にリスクがあった人の割合。'],
          ['再現率（Recall）', '本当にリスクがある人のうち、モデルが警告した人の割合。'],
          ['ヒューマン・イン・ザ・ループ', 'AIの出力が人に影響する前に、人が確認または判断すること。'],
          ['AI利用ポリシー', '短いルール集：使ってよいツール、絶対に入れてはいけないデータ、新しい使い方の承認者。']],
        pitfalls: ['受益者のケース記録を「要約」のために公開チャットボットに貼り付けること。',
          '名前や数字の誤り、作り話を含むAIの下書きをそのまま送ること。',
          'リスクのある人の大半を見逃しているのに、適合率だけでモデルを評価すること。'],
        uses: ['ファンドレイジング：継続のための電話と、個別のお礼。', 'プログラム：家族向け資料の翻訳。',
          '業務：急ぎのケースを人が先に見られるよう、相談窓口の受信箱を仕分ける。'],
        interview: [{ q: '事務局長が、緊急支援金をどの家族に出すかAIで決めたいと言います。どう助言しますか？',
          a: '使うとしても職員の補助だけにします。申請の仕分けや書類の不備チェックなどです。判断は人が行い、明確な基準、不服を申し立てる方法、ツールが特定の層を不公平に扱っていないかの確認が必要です。家族にはデータの使い方を伝えるべきです。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
