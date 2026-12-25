/* Sports & Fitness Business track: Advanced lessons (level 'adv'): club licensing and financial rules,
 * a risk register for clubs and events, and digital / AI use cases with one worked example.
 * Uses the stage kit window.TSPORTSBUSI from core.js. Stage is 800 x 450 px. Notes panel: steps find
 * their lines by key with at(). Every step paints its full end state; every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tsportsbusi-.
 * People, clubs, leagues, companies and figures are fictional examples; the league rules are an example set. */
(function () {
  'use strict';
  var K = window.TSPORTSBUSI;
  var m = K.m, yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, keys = K.keys;
  var S = [];

  /* ======================= 1. Club licensing and financial rules ======================= */
  (function () {
    var st = K.stage('tsportsbusi-a1-');
    var I = st.I;
    var nt = K.notes('club-licence', [
      ['h1', '# クラブライセンスと財務ルール'],
      ['why', '毎シーズン、リーグはすべてのクラブを審査し、合格したクラブだけが試合に出られる'],
      ['', ''],
      ['h2', '# 4つの基準グループ (Hoshi League、架空)'],
      ['crit', '競技 (ユースアカデミー) · スタジアム · ガバナンス · 財務'],
      ['fin', '財務: 債務超過にしない、3期連続の赤字にしない'],
      ['', ''],
      ['h3', '# Kawasemi FC、¥M'],
      ['y1', '1年目: 利益 +160 → 純資産 660'],
      ['y2', '2年目: 昇格を狙い人件費 +460 → −300 → 360'],
      ['y3', '3年目予測: −250 → 110 (2期連続の赤字)'],
      ['', ''],
      ['h4', '# 選択肢'],
      ['opt', '増資 ¥300M · 人件費削減 ¥200M · 選手売却 ¥150M'],
      ['note', '増資で直るのは純資産で、利益ではない'],
      ['y4', '4年目計画: +50 → 純資産 460'],
      ['', ''],
      ['take', '→ ライセンスは使いすぎに期限をつける']
    ]);
    var at = nt.at;
    /* [year, revenue, wages, other costs, new shares] ¥M */
    var YR = [['1年目', 4000, 2400, 1440, 0], ['2年目', 4100, 2860, 1540, 0], ['3年目', 4150, 2860, 1540, 0], ['4年目', 4300, 2660, 1590, 300]];
    var START = 500;
    var P = YR.map(function (y) { return y[1] - y[2] - y[3]; });
    var NA = [], acc = START;
    YR.forEach(function (y, k) { acc += P[k] + y[4]; NA.push(acc); });
    var SHARES = 300, CUT = 200, SALE = 150;
    if (P.join() !== '160,-300,-250,50' || NA.join() !== '660,360,110,460' || YR[1][2] - YR[0][2] !== 460 ||
      YR[2][2] - YR[3][2] !== CUT || YR[3][1] - YR[2][1] !== SALE || YR[3][4] !== SHARES || NA[2] - 400 >= 0) throw new Error('club-licence: data');
    var CRIT = [['競技', 'ユースチーム、コーチ', 'green'], ['スタジアム', '収容人数、照明、安全', 'blue'],
      ['ガバナンス', '監査済み決算、取締役会', 'purple'], ['財務', '純資産、赤字', 'red']];
    var ZERO = 180, SC = 0.25, CX0 = 70, CDX = 124, CW = 64;
    var cx = function (k) { return CX0 + k * CDX; };
    var colTop = function (v) { return v >= 0 ? ZERO - Math.round(v * SC) : ZERO; };
    var colH = function (v) { return Math.round(Math.abs(v) * SC); };
    var cards = keys('k', 4);
    var colsUpto = function (n) {
      var r = ['zl', 'zero'];
      for (var k = 0; k <= n; k++) r.push('p' + k, 'pv' + k, 'x' + k, 'na' + k);
      return r.join(' ') + ' nal';
    };
    S.push({
      level: 'adv', id: 'club-licence', title: 'クラブライセンスと財務ルール', pillar: '規制', file: 'club-licence.md',
      tag: 'リーグは毎シーズン各クラブに<b>ライセンス</b>を与えます。財務ルールは、クラブがお金を使いすぎて破綻するのを防ぎます。',
      code: nt.code,
      html:
        I('cap', 24, 22, 'Hoshi League ライセンス · Kawasemi FC、¥M (架空)', { w: 570, cls: 'tsportsbusi-cap' }) +
        CRIT.map(function (c, k) {
          return I('k' + k, 24 + k * 142, 70, K.hd(c[0]) + K.li(c[1]), { w: 132, cls: 'card ' + c[2] + ' tsportsbusi-card' });
        }).join('') +
        I('r0', 24, 200, K.li('<b>ルール1</b>: 期末に純資産をマイナスにしない。'), { w: 270, cls: 'tsportsbusi-card' }) +
        I('r1', 306, 200, K.li('<b>ルール2</b>: 3期連続で純損失を出さない。'), { w: 270, cls: 'tsportsbusi-card' }) +
        I('zl', 4, ZERO - 9, '0', { w: 50, cls: 'tsportsbusi-ln' }) +
        LL.svg(st.W('zero', 'M 60 ' + ZERO + ' L 570 ' + ZERO, { cls: 'tsportsbusi-axis-w', marker: 'none' })) +
        YR.map(function (y, k) {
          var v = P[k];
          return I('p' + k, cx(k), colTop(v), '', { w: CW, h: colH(v), cls: 'tsportsbusi-col ' + (k === 3 ? 'purple tsportsbusi-plan' : v >= 0 ? 'green' : 'red') }) +
            I('pv' + k, cx(k) - 20, v >= 0 ? colTop(v) - 19 : ZERO + colH(v) + 3, (v > 0 ? '+' : '') + K.n(v), { w: CW + 40, cls: 'tsportsbusi-val' }) +
            I('x' + k, cx(k) - 20, 52, y[0] + (k === 3 ? ' (計画)' : ''), { w: CW + 40, cls: 'tsportsbusi-xl' }) +
            I('na' + k, cx(k) - 22, 300, m(NA[k]), { w: CW + 44, cls: 'tsportsbusi-tag ' + (k === 2 ? 'red' : 'blue') });
        }).join('') +
        I('nal', 24, 280, '期末の純資産', { w: 300, cls: 'tsportsbusi-cap' }) +
        I('warn', cx(2) - 40, 120, '2期連続の赤字', { w: 150, cls: 'tsportsbusi-tag red' }) +
        I('o0', 24, 340, K.f('<b>増資</b> +{0}', m(SHARES)), { w: 176, cls: 'tsportsbusi-tag purple' }) +
        I('o1', 212, 340, K.f('<b>人件費削減</b> −{0}', m(CUT)), { w: 176, cls: 'tsportsbusi-tag green' }) +
        I('o2', 400, 340, K.f('<b>選手売却</b> +{0}', m(SALE)), { w: 176, cls: 'tsportsbusi-tag amber' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>ライセンスは使いすぎに期限をつける</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'why'), say: '毎シーズン前に、リーグはすべてのクラブを審査します。<b>ライセンス</b>がなければ試合に出られないので、シーズン途中で日程が崩れることはありません。', run: function (a) {
          st.mark(a, cards, '', 'tsportsbusi-on');
          st.side(a, 'なぜライセンスか', ['シーズン途中でクラブが破綻すると日程表が壊れます。', 'ファン、スポンサー、放送局がみな損をします。']);
          st.paint(a, 'cap side');
        }, wait: 3800 },
        { line: at('h2', 'crit'), say: 'この例のリーグは<b>4つのグループ</b>を審査します: 競技 (ユースチーム)、スタジアム、ガバナンス、財務です。', run: function (a) {
          st.side(a, '基準', ['多くのリーグが似たグループを使います。', '各クラブは毎年書類を提出します。']);
          st.paint(a, 'cap side ' + cards);
        }, wait: 3800 },
        { line: at('fin'), say: '<b>財務ルール</b>は2つです: 純資産をマイナスにしないこと、そして3期連続で赤字を出さないことです。', run: function (a) {
          st.side(a, '財務ルール', ['純資産 = クラブが持つもの − 負っているもの。', '純資産のマイナス: 債務超過 (saimu chōka)。']);
          st.paint(a, 'cap side ' + cards + ' r0 r1');
          a.flash(st.ids('k3 r0 r1'));
        }, wait: 4200 },
        { line: at('h3', 'y1'), say: K.f('Kawasemi FC の純資産は {0} から始まります。1年目は <b>+{1}</b> の利益で、純資産は {2} に増えます。', m(START), m(P[0]), m(NA[0])), run: function (a) {
          st.side(a, '1年目', [K.f('収入 {0}、人件費 {1}。', m(YR[0][1]), m(YR[0][2])), '利益は純資産に加わります。']);
          st.paint(a, 'cap side ' + colsUpto(0));
        }, wait: 3800 },
        { line: at('y2'), say: K.f('2年目: 昇格を狙って人件費を {0} 増やします。収入はほとんど変わらず、結果は <b>{1}</b> です。', m(YR[1][2] - YR[0][2]), m(P[1])), run: function (a) {
          st.side(a, '2年目', [K.f('人件費率 {0}。', pct(YR[1][2] / YR[1][1])), K.f('純資産は {0} に減少。', m(NA[1]))]);
          st.paint(a, 'cap side ' + colsUpto(1));
        }, wait: 4000 },
        { line: at('y3'), say: K.f('3年目の予測: <b>{0}</b>。純資産は {1} で、2期連続の赤字です。あと1回赤字ならライセンスは不合格です。', m(P[2]), m(NA[2])), run: function (a) {
          st.side(a, '警告', ['ルール2: あと1期の赤字で違反。', K.f('ルール1: 来期に {0} を超える赤字でも違反。', m(NA[2]))]);
          st.paint(a, 'cap side ' + colsUpto(2) + ' warn');
          a.flash(st.ids('warn na2'));
        }, wait: 4400 },
        { line: at('h4', 'opt', 'note'), say: K.f('選択肢は3つ: オーナーからの<b>増資</b> (+{0})、<b>人件費削減</b> ({1})、<b>選手売却</b> (+{2})。', m(SHARES), m(CUT), m(SALE)), run: function (a) {
          st.side(a, '資本と利益', ['増資は純資産を増やしますが、利益にはなりません。', 'ルール2には黒字の年が必要です。']);
          st.paint(a, 'cap side ' + colsUpto(2) + ' warn o0 o1 o2');
        }, wait: 4400 },
        { line: at('y4'), say: K.f('4年目の計画は3つすべてを使います: 利益 <b>+{0}</b>、純資産は {1} に回復。両方のルールを満たします。', m(P[3]), m(NA[3])), run: function (a) {
          st.side(a, '4年目の計画', [K.f('人件費 {0}: 人件費率 {1}。', m(YR[3][2]), pct(YR[3][2] / YR[3][1])), '連続赤字が止まります。']);
          st.paint(a, 'cap side ' + colsUpto(3) + ' o0 o1 o2');
          a.flash(st.ids('p3 na3'));
        }, wait: 4200 },
        { line: at('take'), say: 'ライセンスは<b>期限</b>をつけます: クラブはリーグを脅かす前に、1〜2シーズンで使いすぎを直さなければなりません。', run: function (a) {
          st.side(a, 'まとめ', ['1年ではなく流れを見る。', 'ライセンス審査の前に対策を立てる。']);
          st.paint(a, 'cap side ' + colsUpto(3) + ' o0 o1 o2 moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'club-licence': {
        facts: [['クラブライセンス (Club licence)', 'リーグが毎年出す許可。基準は競技、スタジアム、ガバナンス、財務にわたります。'],
          ['純資産 (Net assets)', '資産から負債を引いたもの。債務超過はライセンスでよく使われる越えてはいけない線です。'],
          ['増資 (New shares)', 'オーナーや投資家が資本を入れること。純資産は回復しますが、利益ではありません。'],
          ['人件費率', '人件費 ÷ 収入。使いすぎの最初のサインになることが多い指標です。']],
        pitfalls: ['増資を赤字の解決策と考えること: 黒字の年が来るまで連続赤字は続きます。',
          '昇格前に昇格後のお金をあてにすること: 昇格できなくても増えた人件費は残ります。',
          '期末にだけルールを確認すること: 予測は四半期ごとに確かめるべきです。'],
        uses: ['クラブの財務チームが四半期ごとにライセンスの状況を予測する。', 'オーナーがどれだけ資本を出すか決める。',
          '審査中のクラブのために、アドバイザーが再建計画を作る。'],
        interview: [{ q: '2期連続赤字のクラブに、オーナーが ¥300M の増資を申し出ました。ライセンスの問題は解決しますか?',
          a: '一部だけです。増資で純資産は増えるので債務超過のルールは安全ですが、連続赤字のルールには実際の黒字が必要です。クラブは翌年、費用を減らすか収入を増やす必要もあります。' }]
      }
    });
  })();

  /* ======================= 2. Risk register: from rain to data leaks ======================= */
  (function () {
    var st = K.stage('tsportsbusi-a2-');
    var I = st.I;
    var nt = K.notes('event-risk', [
      ['h1', '# リスク: 雨からデータ漏えいまで'],
      ['score', 'リスクスコア = 発生可能性 (1–5) × 影響度 (1–5)'],
      ['', ''],
      ['h2', '# Kawasemi FC のリスク登録簿 (架空)'],
      ['rain', '台風や大雨で試合中止: 4 × 3 = 12'],
      ['leak', 'ファンデータの漏えい: 2 × 5 = 10'],
      ['tout', 'チケットが定価を大きく超えて転売される: 5 × 2 = 10'],
      ['inj', '主力選手のけが: 3 × 3 = 9'],
      ['spon', 'メインスポンサーの撤退: 2 × 4 = 8 · 観客の安全: 1 × 5 = 5'],
      ['', ''],
      ['h3', '# 上位3つに対処する'],
      ['m1', '雨: 中止保険 + 再試合条項 → 影響度 2'],
      ['m2', '漏えい: データを減らす、アクセス管理、委託先の確認 → 発生可能性 1'],
      ['m3', '転売: 公式リセールの仕組み → 発生可能性 2'],
      ['tot', '合計スコア 54 → 39'],
      ['', ''],
      ['take', '→ 登録簿は毎シーズン見直す。リスクは必ず少し残る']
    ]);
    var at = nt.at;
    /* [label, L, I, L after, I after, tone] */
    var RK = [['雨', 4, 3, 4, 2], ['データ漏えい', 2, 5, 1, 5], ['転売', 5, 2, 2, 2], ['けが', 3, 3, 3, 3], ['スポンサー', 2, 4, 2, 4], ['観客安全', 1, 5, 1, 5]];
    /* y offset in the cell before / after (two chips share the cell 1 × 5 after treatment) */
    var DY = [[13, 13], [13, 24], [13, 13], [13, 13], [13, 13], [1, 1]];
    var before = RK.map(function (r) { return r[1] * r[2]; }), after = RK.map(function (r) { return r[3] * r[4]; });
    var TB = sum(before), TA = sum(after);
    if (before.join() !== '12,10,10,9,8,5' || TB !== 54 || TA !== 39) throw new Error('event-risk: data');
    var GX = 70, GY = 48, CW = 84, CH = 48;
    var zone = function (s) { return s >= 12 ? 'red' : s >= 6 ? 'amber' : 'green'; };
    var cells = [];
    range(5).forEach(function (li) { range(5).forEach(function (ii) { cells.push([li + 1, ii + 1]); }); });
    var pos = function (L, Im, dy) { return [GX + (L - 1) * CW + 4, GY + (5 - Im) * CH + dy]; };
    var chips = keys('r', 6);
    var grid = cells.map(function (c) { return 'g' + c[0] + c[1]; }).join(' ') + ' ' + keys('lx', 5) + ' ' + keys('ly', 5) + ' axl axi';
    var place = function (a, state) {
      RK.forEach(function (r, k) {
        var p = state[k] ? pos(r[3], r[4], DY[k][1]) : pos(r[1], r[2], DY[k][0]);
        a.move(st.id('r' + k), p[0], p[1]);
      });
    };
    var NONE = [0, 0, 0, 0, 0, 0];
    S.push({
      level: 'adv', id: 'event-risk', title: 'リスク: 雨からデータ漏えいまで', pillar: 'リスク', file: 'event-risk.md',
      tag: '<b>リスク登録簿</b>は各リスクを発生可能性と影響度で採点します。クラブは本当に重要な少数のリスクに力を注げます。',
      code: nt.code,
      html:
        I('cap', 24, 22, 'Kawasemi FC · リスク登録簿 (架空)', { w: 570, cls: 'tsportsbusi-cap' }) +
        cells.map(function (c) {
          return I('g' + c[0] + c[1], GX + (c[0] - 1) * CW, GY + (5 - c[1]) * CH, '', { w: CW - 2, h: CH - 2, cls: 'tsportsbusi-cell ' + zone(c[0] * c[1]) });
        }).join('') +
        range(5).map(function (k) {
          return I('lx' + k, GX + k * CW, GY + 5 * CH + 2, String(k + 1), { w: CW, cls: 'tsportsbusi-xl' }) +
            I('ly' + k, GX - 26, GY + (4 - k) * CH + 15, String(k + 1), { w: 20, cls: 'tsportsbusi-ln' });
        }).join('') +
        I('axl', GX, GY + 5 * CH + 20, '発生可能性 →', { w: 5 * CW, cls: 'tsportsbusi-xl' }) +
        I('axi', 4, GY + 5 * CH + 20, '影響度 ↑', { w: 62, cls: 'tsportsbusi-xl' }) +
        RK.map(function (r, k) { var p = pos(r[1], r[2], DY[k][0]); return I('r' + k, p[0], p[1], r[0], { w: CW - 10, cls: 'tsportsbusi-rk' }); }).join('') +
        I('tot', 24, 330, '', { w: 260, cls: 'tsportsbusi-tile purple' }) +
        I('law', 300, 330, '', { w: 276, cls: 'tsportsbusi-tile gray' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>リスクを採点し、上位に対処し、毎シーズン見直す</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'score'), say: '各リスクに 1〜5 の<b>発生可能性</b>と<b>影響度</b>をつけます。その積がスコアで、赤いマスから先に対処します。', run: function (a) {
          place(a, NONE);
          st.side(a, 'リスクスコア', ['発生可能性 × 影響度。', '緑 ≤ 5、黄 6–11、赤 12以上。']);
          st.paint(a, 'cap side ' + grid);
        }, wait: 3800 },
        { line: at('h2', 'rain'), say: K.f('<b>雨や台風</b>で試合が中止に: 梅雨や台風の季節には起こりやすく、損失も大きい。スコア {0}。', before[0]), run: function (a) {
          place(a, NONE);
          st.side(a, '天候', ['チケットと飲食の収入を失う。', '再試合の費用: スタッフ、警備、移動。']);
          st.paint(a, 'cap side ' + grid + ' r0');
          a.flash(st.id('r0'));
        }, wait: 3800 },
        { line: at('leak'), say: K.f('<b>ファンデータの漏えい</b>はまれですが深刻です。日本の個人情報保護法では、重大な漏えいは監督機関と本人への報告が必要です。スコア {0}。', before[1]), run: function (a) {
          place(a, NONE);
          st.side(a, 'データ漏えい', ['監督機関: 個人情報保護委員会 (PPC)。', '信頼は簡単には戻りません。']);
          st.paint(a, 'cap side ' + grid + ' r0 r1');
          a.flash(st.id('r1'));
        }, wait: 4400 },
        { line: at('tout'), say: K.f('<b>定価を超える転売</b>は大きな試合のたびに起こります。2019年から、日本の法律は指定されたチケットを主催者の同意なく定価を超えて転売することを禁じています。スコア {0}。', before[2]), run: function (a) {
          place(a, NONE);
          st.side(a, 'チケット転売', ['ファンは払いすぎ、クラブには何も入らない。', '本当のファンが買えない。']);
          st.paint(a, 'cap side ' + grid + ' r0 r1 r2');
          a.flash(st.id('r2'));
        }, wait: 4600 },
        { line: at('inj', 'spon'), say: K.f('さらに3つ: <b>主力のけが</b> ({0})、<b>メインスポンサーの撤退</b> ({1})、まれでも重大な<b>観客の安全</b> ({2})。', before[3], before[4], before[5]), run: function (a) {
          place(a, NONE);
          st.text(a, 'tot', K.tile('リスクスコア合計', String(TB), '6つのリスク'));
          st.side(a, '登録簿', ['1リスク1行: 担当者、スコア、対策。', '観客の安全: まれでも、常に計画しておく。']);
          st.paint(a, 'cap side ' + grid + ' ' + chips + ' tot');
        }, wait: 4200 },
        { line: at('h3', 'm1'), say: '上位3つに対処します。<b>雨</b>: 中止保険と契約の再試合条項で、影響度を 3 から 2 に下げます。', run: function (a) {
          place(a, [1, 0, 0, 0, 0, 0]);
          st.text(a, 'tot', K.tile('リスクスコア合計', String(TB - before[0] + after[0]), K.f('以前は {0}', TB)));
          st.text(a, 'law', K.tile('保険', '影響度 3 → 2', '損失を分担する'));
          st.side(a, '影響度を下げる', ['試合はまだ中止になりえます。', 'でもクラブの損失はずっと小さくなります。']);
          st.paint(a, 'cap side ' + grid + ' ' + chips + ' tot law');
          a.flash(st.id('r0'));
        }, wait: 4200 },
        { line: at('m2'), say: '<b>データ漏えい</b>: データを減らし、見られる人を絞り、委託先を確認します。発生可能性は 2 から 1 へ。影響度は高いままです。', run: function (a) {
          place(a, [1, 1, 0, 0, 0, 0]);
          st.text(a, 'tot', K.tile('リスクスコア合計', String(TB - before[0] - before[1] + after[0] + after[1]), K.f('以前は {0}', TB)));
          st.text(a, 'law', K.tile('管理策', '発生可能性 2 → 1', '影響度は 5 のまま'));
          st.side(a, '発生可能性を下げる', ['集めていないデータは漏れません。', 'それでも対応計画は用意する。']);
          st.paint(a, 'cap side ' + grid + ' ' + chips + ' tot law');
          a.flash(st.id('r1'));
        }, wait: 4200 },
        { line: at('m3', 'tot'), say: K.f('<b>転売</b>: 定価の公式リセールで、ファンは公正にチケットを譲れます。合計スコアは {0} から <b>{1}</b> に下がります。', TB, TA), run: function (a) {
          place(a, [1, 1, 1, 0, 0, 0]);
          st.text(a, 'tot', K.tile('リスクスコア合計', String(TA), K.f('以前は {0}', TB)));
          st.text(a, 'law', K.tile('公式リセール', '発生可能性 5 → 2', 'ファンが公正に譲れる'));
          st.side(a, '残存リスク', ['対策のあとに残るもの。', 'けがとスポンサーのリスクは残る: 担当者が見守る。']);
          st.paint(a, 'cap side ' + grid + ' ' + chips + ' tot law');
          a.flash(st.ids('r2 tot'));
        }, wait: 4400 },
        { line: at('take'), say: 'リスク登録簿は<b>生きたリスト</b>です: 担当者、スコア、対策を、毎シーズンと事故のたびに見直します。', run: function (a) {
          place(a, [1, 1, 1, 0, 0, 0]);
          st.text(a, 'tot', K.tile('リスクスコア合計', String(TA), K.f('以前は {0}', TB)));
          st.side(a, 'まとめ', ['採点し、対処し、見直す。', 'すべてのリスクに担当者の名前がある。']);
          st.paint(a, 'cap side ' + grid + ' ' + chips + ' tot moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'event-risk': {
        facts: [['リスク登録簿 (Risk register)', '担当者、発生可能性、影響度、スコア、対策を並べたリスクの一覧。'],
          ['残存リスク', '対策後に残るリスク。受け入れる、見守る、または保険をかけます。'],
          ['個人情報保護法と PPC', '日本の個人情報の法律。重大な漏えいは個人情報保護委員会と本人への報告が必要です。'],
          ['チケット不正転売禁止法', '2019年施行: 指定された興行チケットを、主催者の同意なく業として定価を超えて転売することを禁じます。']],
        pitfalls: ['すべてのリスクを 3 × 3 と採点すること: 順位がつかない登録簿は役に立ちません。',
          '担当者や期限のない対策を書くこと。',
          '観客の安全のような、発生はまれでも影響の大きいリスクを忘れること: スコアが低くても計画が必要です。'],
        uses: ['スタジアム運営者や市とのシーズン計画。', '保険の更新: 管理策の証拠で保険料が下がることがあります。',
          '四半期ごとの上位5リスクの取締役会報告。'],
        interview: [{ q: '観客の安全は登録簿でスコア 5 しかありません。クラブは無視してよいですか?',
          a: 'いいえ。影響度が最大なので、発生可能性が低くても安全計画、訓練された警備スタッフ、訓練が必要です。スコアは力を注ぐ順番を決めるもので、義務をなくすものではありません。' }]
      }
    });
  })();

  /* ======================= 3. Digital and AI use cases ======================= */
  (function () {
    var st = K.stage('tsportsbusi-a3-');
    var I = st.I, W = st.W;
    var nt = K.notes('ai-use-cases', [
      ['h1', '# スポーツのデジタルとAI'],
      ['grid', '活用事例を価値と実現性で順位づけする'],
      ['', ''],
      ['h2', '# 6つの候補'],
      ['top', 'まず: 来場者数予測、ハイライト動画の自動作成'],
      ['next', '次: ファン向けの個別オファー、ジムアプリのAIコーチ'],
      ['hard', '難しい: 練習データからのけがリスク (健康データ)'],
      ['easy', '簡単だが小さい: チケットのチャットボット'],
      ['', ''],
      ['h3', '# 例題: 来場者数予測'],
      ['feat', '入力: 現時点の販売枚数、対戦相手、曜日、キックオフ時刻、天気'],
      ['err', '5試合でのバックテスト: 平均誤差 3.2%'],
      ['', ''],
      ['h4', '# 使い道: 売店スタッフ'],
      ['old', '旧ルール: 毎試合60人 (満員を想定し250人に1人)'],
      ['new', '新: 予測 + 10% の余裕 → 300ではなく260シフト'],
      ['save', '40シフト × ¥12,000 = 5試合で ¥480,000'],
      ['guard', '計画はマネージャーが承認。個人データは使わない'],
      ['', ''],
      ['take', '→ データがあり、価値がはっきりしたところから始める']
    ]);
    var at = nt.at;
    /* use cases: [label, value 1-5, feasibility 1-5, tone] */
    var UC = [['来場者数予測', 5, 5, 'green'], ['ハイライト動画', 3.4, 4.6, 'green'], ['個別オファー', 4.6, 3, 'blue'],
      ['AIジムコーチ', 3.2, 2.9, 'blue'], ['けがリスク', 4.7, 1.4, 'red'], ['チケットボット', 1.8, 4.6, 'gray']];
    var FC = [9000, 12000, 15000, 10500, 13500], AC = [9400, 11600, 15000, 10100, 14100];
    var ERR = FC.map(function (f, k) { return Math.abs(f - AC[k]) / AC[k]; });
    var MAPE = sum(ERR) / ERR.length;
    var PER = 250, BUF = 1.1, FULL = 15000 / PER, SHIFT = 12000;
    var STAFF = FC.map(function (f) { return Math.min(FULL, Math.ceil(Math.round(f * BUF) / PER)); });
    var OLD = FULL * FC.length, NEW = sum(STAFF), SAVED = OLD - NEW, SAVE_Y = SAVED * SHIFT;
    if ((MAPE * 100).toFixed(1) !== '3.2' || FULL !== 60 || STAFF.join() !== '40,53,60,47,60' || NEW !== 260 || SAVED !== 40 || SAVE_Y !== 480000) throw new Error('ai-use-cases: data');
    /* matrix: x = feasibility, y = value */
    var MX = 60, MY = 50, MW = 520, MH = 250;
    var ux = function (f) { return MX + (f - 1) / 4 * (MW - 130); }, uy = function (v) { return MY + (5 - v) / 4 * (MH - 34); };
    var uc = keys('u', 6);
    var matrix = 'q0 q1 q2 q3 ax ay ' + uc;
    /* forecast chart */
    var BASE = 280, SC = 0.012, CX0 = 70, CDX = 104, CW = 34;
    var cx = function (k) { return CX0 + k * CDX; };
    var col = function (p, k, x, v, cls) { return I(p + k, x, BASE - Math.round(v * SC), '', { w: CW, h: Math.round(v * SC), cls: 'tsportsbusi-col ' + cls }); };
    var FCK = keys('f', 5), ACK = keys('c', 5), XK = keys('x', 5), SK = keys('s', 5);
    var chart = FCK + ' ' + ACK + ' ' + XK + ' lg0 lg1';
    S.push({
      level: 'adv', id: 'ai-use-cases', title: 'デジタルとAIの活用事例', pillar: 'デジタル&AI', file: 'ai-use-cases.md',
      tag: 'AIのアイデアを<b>価値と実現性</b>で順位づけし、データがすでにあるところから始め、判断は人が持ち続けます。',
      code: nt.code,
      html:
        I('cap', 24, 22, 'Kawasemi FC · AI活用事例 (架空)', { w: 570, cls: 'tsportsbusi-cap' }) +
        I('q0', MX, MY, '', { w: MW / 2 - 2, h: MH / 2 - 2, cls: 'tsportsbusi-cell amber' }) +
        I('q1', MX + MW / 2, MY, '', { w: MW / 2 - 2, h: MH / 2 - 2, cls: 'tsportsbusi-cell green' }) +
        I('q2', MX, MY + MH / 2, '', { w: MW / 2 - 2, h: MH / 2 - 2, cls: 'tsportsbusi-cell gray' }) +
        I('q3', MX + MW / 2, MY + MH / 2, '', { w: MW / 2 - 2, h: MH / 2 - 2, cls: 'tsportsbusi-cell blue' }) +
        I('ay', 2, MY + MH + 4, '価値 ↑', { w: 56, cls: 'tsportsbusi-xl' }) +
        I('ax', MX, MY + MH + 4, '実現性 (データ、スキル、費用) →', { w: MW, cls: 'tsportsbusi-xl' }) +
        UC.map(function (u, k) { return I('u' + k, Math.round(ux(u[2])), Math.round(uy(u[1])), u[0], { w: 124, cls: 'tsportsbusi-rk ' + u[3] }); }).join('') +
        FC.map(function (f, k) {
          return col('f', k, cx(k), f, 'blue tsportsbusi-ghost') + col('c', k, cx(k) + CW + 4, AC[k], 'green') +
            I('x' + k, cx(k) - 12, BASE + 5, K.f('第{0}試合', k + 1), { w: 2 * CW + 28, cls: 'tsportsbusi-xl' }) +
            I('s' + k, cx(k) - 12, BASE - Math.round(Math.max(f, AC[k]) * SC) - 22, K.f('{0}人', STAFF[k]), { w: 2 * CW + 28, cls: 'tsportsbusi-tag ' + (STAFF[k] < FULL ? 'green' : 'gray') });
        }).join('') +
        I('lg0', 70, 306, '<i class="blue"></i>予測', { w: 160, cls: 'tsportsbusi-lg' }) +
        I('lg1', 240, 306, '<i class="green"></i>実際の来場者', { w: 200, cls: 'tsportsbusi-lg' }) +
        I('t0', 24, 330, '', { w: 176, cls: 'tsportsbusi-tile blue' }) +
        I('t1', 212, 330, '', { w: 176, cls: 'tsportsbusi-tile gray' }) +
        I('t2', 400, 330, '', { w: 176, cls: 'tsportsbusi-tile green' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>データがあり価値がはっきりしたところから始める</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'grid'), say: 'どのベンダーもAIを売り込みます。シンプルな<b>価値 × 実現性</b>の表で、どこから始めるかが分かります。', run: function (a) {
          st.side(a, '2つの問い', ['価値: 節約・増収したお金、対応できたファン。', '実現性: データ、スキル、費用、ルール。']);
          st.paint(a, 'cap side q0 q1 q2 q3 ax ay');
        }, wait: 3600 },
        { line: at('h2', 'top'), say: '右上: <b>来場者数予測</b> (クラブには長年のチケットデータがある) と、映像ベンダーによる<b>ハイライト動画の自動作成</b>。', run: function (a) {
          st.side(a, 'ここから始める', ['価値が高く、データもある。', '結果を測りやすい。']);
          st.paint(a, 'cap side q0 q1 q2 q3 ax ay u0 u1');
          a.flash(st.id('q1'));
        }, wait: 4000 },
        { line: at('next', 'easy'), say: '次は: <b>個別オファー</b> (同意済みのファンプロフィールが必要) と、ジムアプリの<b>AIコーチ</b>。チケットのチャットボットは簡単ですが効果は小さめです。', run: function (a) {
          st.side(a, '次の一手', ['個別オファーは CDP の上に作る。', 'チャットボットで問い合わせ対応が少し減る。']);
          st.paint(a, 'cap side q0 q1 q2 q3 ax ay u0 u1 u2 u3 u5');
        }, wait: 4200 },
        { line: at('hard'), say: '<b>けがリスク</b>は価値が高いが難しい: 選手1人あたりのデータが少なく、健康データは個人情報保護法の要配慮個人情報です。', run: function (a) {
          st.side(a, '慎重に扱う', ['健康データ: 要配慮個人情報。', '同意、厳しいアクセス管理、判断は医療スタッフ。']);
          st.paint(a, 'cap side ' + matrix);
          a.flash(st.id('u4'));
        }, wait: 4400 },
        { line: at('h3', 'feat'), say: '例題: モデルが現時点の販売枚数、対戦相手、曜日、キックオフ時刻、天気から<b>来場者数</b>を予測します。', run: function (a) {
          st.text(a, 't0', K.tile('平均誤差', pct(MAPE, 1), 'バックテスト、5試合'));
          st.side(a, '入力', ['現時点の販売枚数が一番強いシグナル。', '当日券のファンには天気が効く。']);
          st.paint(a, 'cap side ' + FCK + ' ' + XK + ' lg0');
        }, wait: 4000 },
        { line: at('err'), say: K.f('過去5試合で試すと、予測の差は数百人以内: 平均誤差 <b>{0}</b>。', pct(MAPE, 1)), run: function (a) {
          st.text(a, 't0', K.tile('平均誤差', pct(MAPE, 1), 'バックテスト、5試合'));
          st.side(a, 'バックテスト', ['当時わかっていたデータだけで過去の試合を予測する。', '実際の結果と比べる。']);
          st.paint(a, 'cap side ' + chart + ' t0');
          a.flash(st.id('t0'));
        }, wait: 4000 },
        { line: at('h4', 'old', 'new'), say: K.f('旧ルール: 満員を想定して毎試合 <b>{0}人の売店スタッフ</b>。新: 予測 + 10% で、{1}人に1人のスタッフ。', FULL, PER), run: function (a) {
          st.text(a, 't0', K.tile('平均誤差', pct(MAPE, 1), 'バックテスト、5試合'));
          st.text(a, 't1', K.tile('シフト: 旧ルール', K.n(OLD), K.f('{0} × {1}試合', FULL, FC.length)));
          st.text(a, 't2', K.tile('シフト: 予測', K.n(NEW), K.f('大きな試合は {0}人のまま', FULL)));
          st.side(a, '人員配置', ['静かな試合はスタッフが少なくてよい。', '大きな試合はフル体制のまま。']);
          st.paint(a, 'cap side ' + chart + ' ' + SK + ' t0 t1 t2');
        }, wait: 4400 },
        { line: at('save', 'guard'), say: K.f('<b>{0}シフト</b>の削減 × {1} = 5試合で {2}。計画は今もマネージャーが承認します。', SAVED, yen(SHIFT), yen(SAVE_Y)), run: function (a) {
          st.text(a, 't0', K.tile('削減額', yen(SAVE_Y), K.f('{0}シフト × {1}', SAVED, yen(SHIFT))));
          st.text(a, 't1', K.tile('シフト: 旧ルール', K.n(OLD), K.f('{0} × {1}試合', FULL, FC.length)));
          st.text(a, 't2', K.tile('シフト: 予測', K.n(NEW), K.f('大きな試合は {0}人のまま', FULL)));
          st.side(a, 'ガードレール', ['計画は人が承認する。', '個人データは不要。', '誤差を毎月確かめる。']);
          st.paint(a, 'cap side ' + chart + ' ' + SK + ' t0 t1 t2');
          a.flash(st.id('t0'));
        }, wait: 4400 },
        { line: at('take'), say: 'スポーツの良いAIプロジェクトは<b>小さく測れる形</b>で始め、クラブがすでに持つデータを使い、判断は人が持ちます。', run: function (a) {
          st.side(a, 'まとめ', ['価値と実現性で順位づけ。', 'バックテストで証明してから広げる。']);
          st.paint(a, 'cap side ' + matrix + ' moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'ai-use-cases': {
        facts: [['価値 × 実現性', 'アイデアを順位づける 2×2 の表: ビジネス価値と、データ・スキル・費用・ルールを比べます。'],
          ['バックテスト', '当時わかっていたデータだけで過去のケースにモデルを当て、実際の結果と比べること。'],
          ['MAPE', '平均絶対パーセント誤差: 予測誤差の大きさを実際の値に対する割合で平均したもの。'],
          ['要配慮個人情報 (Special-care personal information)', '個人情報保護法で、病歴などの特に慎重に扱う情報。取得には原則として本人の事前同意が必要です。']],
        pitfalls: ['データと明確な担当者がある案ではなく、一番派手な案から始めること。',
          '人のチェックなしにモデルに価格や人員を決めさせること。',
          'モデルを一度しか測らないこと: 需要の傾向は変わるので、誤差を追い続ける必要があります。'],
        uses: ['来場者数予測から食材の在庫とスタッフ計画を立てる。', 'SNS向けのハイライト動画を数分で自動作成する。',
          'ファンデータ基盤から、同意したファンに個別オファーを送る。'],
        interview: [{ q: 'クラブがAIプロジェクトをしたいと言っています。どこから始めますか?',
          a: '来場者数予測からです。クラブにはチケットの履歴があり、価値 (スタッフ、飲食、価格) を測りやすく、個人データも不要です。まずバックテストし、数試合は旧ルールと並べて動かし、それからマネージャーに使ってもらいます。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
