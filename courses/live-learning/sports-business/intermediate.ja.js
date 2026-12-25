/* Sports & Fitness Business track: Intermediate lessons (level 'mid'): ticketing and dynamic pricing,
 * the fan data platform (sample architecture) and gym churn / member lifetime value.
 * Uses the stage kit window.TSPORTSBUSI from core.js. Stage is 800 x 450 px. Notes panel: steps find
 * their lines by key with at(). Every step paints its full end state; every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tsportsbusi-.
 * People, clubs, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TSPORTSBUSI;
  var m = K.m, yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, keys = K.keys;
  var S = [];

  /* ======================= 1. Ticketing and dynamic pricing ======================= */
  (function () {
    var st = K.stage('tsportsbusi-m1-');
    var I = st.I, W = st.W;
    var nt = K.notes('ticket-pricing', [
      ['h1', '# チケット販売と変動価格制'],
      ['cap', 'Kawasemi FC: 15,000席、ホーム5試合 (架空)'],
      ['', ''],
      ['h2', '# 需要は一定ではない'],
      ['dem', 'ダービーと首位チーム: 席よりファンが多い'],
      ['low', '6月の平日夜: 空席が多い'],
      ['', ''],
      ['h3', '# 全試合同じ価格: ¥2,800'],
      ['flat', '販売 61,000 · 収入 ¥170.8M · 販売率 81%'],
      ['', ''],
      ['h4', '# 変動価格制: 価格が需要に合わせて動く'],
      ['up', '大きな試合 ¥3,300–¥3,600: それでも完売'],
      ['down', '平日 ¥2,300: ファンが 4,000人増える'],
      ['dyn', '販売 65,000 · 収入 ¥190.0M · 販売率 87%'],
      ['', ''],
      ['h5', '# KPIs'],
      ['k1', '販売率 = 販売枚数 ÷ 販売可能な席数'],
      ['k2', '1席あたり収入 = チケット収入 ÷ 販売可能な席数'],
      ['guard', 'ガードレール: 上限価格、シーズンチケット、公正な転売'],
      ['', ''],
      ['take', '→ 空席を埋め、希少な席に値段をつける']
    ]);
    var at = nt.at;
    var CAP = 15000, BASE_P = 2800, FOOD = 900;
    /* [label, demand at ¥2,800, dynamic price, sold at dynamic price] */
    var MT = [['ダービー', 18000, 3600, 15000], ['水曜夜', 9000, 2300, 11000], ['中位対決', 12000, 2800, 12000],
      ['首位戦', 16000, 3300, 15000], ['6月水曜', 10000, 2300, 12000]];
    var N = MT.length, SEATS = CAP * N;
    var FS = MT.map(function (r) { return Math.min(r[1], CAP); });
    var FLAT_SOLD = sum(FS), FLAT_REV = FLAT_SOLD * BASE_P / 1e6;
    var DYN_SOLD = sum(MT.map(function (r) { return r[3]; }));
    var DYN_REV = sum(MT.map(function (r) { return r[2] * r[3]; })) / 1e6;
    var LOST = MT[0][1] - CAP, EMPTY1 = CAP - FS[1];
    var EXTRA_FANS = DYN_SOLD - FLAT_SOLD, FOOD_M = EXTRA_FANS * FOOD / 1e6;
    var Y_FLAT = Math.round(FLAT_REV * 1e6 / SEATS), Y_DYN = Math.round(DYN_REV * 1e6 / SEATS);
    if (FLAT_SOLD !== 61000 || Math.round(FLAT_REV * 10) !== 1708 || DYN_SOLD !== 65000 || Math.round(DYN_REV * 10) !== 1900 ||
      LOST !== 3000 || EMPTY1 !== 6000 || EXTRA_FANS !== 4000 || Math.round(FOOD_M * 10) !== 36 || Y_FLAT !== 2277 || Y_DYN !== 2533 ||
      Math.round(FLAT_SOLD / SEATS * 100) !== 81 || Math.round(DYN_SOLD / SEATS * 100) !== 87) throw new Error('ticket-pricing: data');
    var BASE = 270, SC = 0.01, CX0 = 84, CDX = 100, CW = 60;
    var cx = function (k) { return CX0 + k * CDX; };
    var top = function (v) { return BASE - Math.round(v * SC); };
    var col = function (p, k, v, cls) { return I(p + k, cx(k), top(v), '', { w: CW, h: BASE - top(v), cls: 'tsportsbusi-col ' + cls }); };
    var lab = function (p, k, v, txt) { return I(p + k, cx(k) - 16, top(v) - 19, txt, { w: CW + 32, cls: 'tsportsbusi-val' }); };
    var grp = function (p) { return keys(p, N); };
    var D = grp('d'), DV = grp('dv'), F = grp('f'), FV = grp('fv'), Y = grp('y'), YV = grp('yv'), X = grp('x'), PF = grp('pf'), PD = grp('pd');
    var axis = 'cl capl ' + X;
    var tiles = 't0 t1 t2';
    var setTiles = function (a, rev, sold, yld, note) {
      st.text(a, 't0', K.tile('チケット収入', m(rev, 1), note));
      st.text(a, 't1', K.tile('販売率', pct(sold / SEATS), K.n(sold) + ' / ' + K.n(SEATS)));
      st.text(a, 't2', K.tile('1席あたり収入', yen(yld), '販売可能な1席あたり'));
    };
    S.push({
      level: 'mid', id: 'ticket-pricing', title: 'チケット販売と変動価格制', pillar: 'チケット', file: 'ticket-pricing.md',
      tag: '需要は試合ごとに変わります。だから<b>需要に合わせた価格</b>で空席を埋め、希少な席からはより多く稼ぎます。',
      code: nt.code,
      html:
        LL.svg(W('cl', 'M 20 ' + top(CAP) + ' L 566 ' + top(CAP), { cls: 'tsportsbusi-w-amber dashed', marker: 'none' })) +
        I('cap', 24, 22, 'Kawasemi FC · ホーム5試合 · 席とファン (架空)', { w: 570, cls: 'tsportsbusi-cap' }) +
        I('capl', 4, top(CAP) - 20, K.n(CAP), { w: 72, cls: 'tsportsbusi-ln amber' }) +
        MT.map(function (r, k) {
          return col('d', k, r[1], 'gray tsportsbusi-ghost') + col('f', k, FS[k], 'green') + col('y', k, r[3], 'blue') +
            lab('dv', k, r[1], K.n(r[1])) + lab('fv', k, FS[k], K.n(FS[k])) + lab('yv', k, r[3], K.n(r[3])) +
            I('x' + k, cx(k) - 20, BASE + 5, r[0], { w: CW + 40, cls: 'tsportsbusi-xl' }) +
            I('pf' + k, cx(k) - 20, BASE + 23, yen(BASE_P), { w: CW + 40, cls: 'tsportsbusi-xl' }) +
            I('pd' + k, cx(k) - 20, BASE + 23, yen(r[2]), { w: CW + 40, cls: 'tsportsbusi-xl tsportsbusi-price' + (r[2] > BASE_P ? ' tsportsbusi-up' : r[2] < BASE_P ? ' tsportsbusi-down' : '') });
        }).join('') +
        I('lost', cx(0) + CW + 6, 48, K.f('{0}人が買えず', K.n(LOST)), { w: 150, cls: 'tsportsbusi-tag red' }) +
        I('empty', cx(1) + CW + 6, top(CAP) + 12, K.f('空席 {0}', K.n(EMPTY1)), { w: 150, cls: 'tsportsbusi-tag amber' }) +
        I('t0', 24, 318, '', { w: 176, cls: 'tsportsbusi-tile green' }) +
        I('t1', 212, 318, '', { w: 176, cls: 'tsportsbusi-tile blue' }) +
        I('t2', 400, 318, '', { w: 176, cls: 'tsportsbusi-tile purple' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>希少な席に値段をつけ、空席を埋める</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'cap'), say: K.f('この例の Kawasemi FC は <b>{0}席</b>で、ホーム {1}試合を行います: 売る席は {2}席です。', K.n(CAP), N, K.n(SEATS)), run: function (a) {
          st.side(a, '売る席', [K.f('{0}試合 × {1}席。', N, K.n(CAP)), '空席は後から売れない。']);
          st.paint(a, 'cap side ' + axis);
        }, wait: 3600 },
        { line: at('h2', 'dem', 'low'), say: K.f('{0} での需要は<b>一定ではありません</b>: ダービーと首位戦は席より多くのファンを集め、平日夜はずっと少なくなります。', yen(BASE_P)), run: function (a) {
          st.side(a, '需要', ['対戦相手、曜日、キックオフ時刻、天気がすべて効く。', K.f('点線の棒: {0} なら買うファン。', yen(BASE_P))]);
          st.paint(a, 'cap side ' + axis + ' ' + D + ' ' + DV);
        }, wait: 4000 },
        { line: at('h3', 'flat'), say: K.f('全試合<b>同じ価格</b>だと、ダービーでは {0}人が買えず、水曜夜には {1}席が空いたままです。', K.n(LOST), K.n(EMPTY1)), run: function (a) {
          setTiles(a, FLAT_REV, FLAT_SOLD, Y_FLAT, '単一価格 ' + yen(BASE_P));
          st.side(a, '単一価格', ['大きな試合には安すぎる。', '静かな試合には高すぎる。']);
          st.paint(a, 'cap side ' + axis + ' ' + D + ' ' + F + ' ' + FV + ' ' + PF + ' lost empty');
        }, wait: 4200 },
        { line: at('flat', 'k1'), say: K.f('結果: {0}枚、<b>{1}</b>。<b>販売率</b> (販売 ÷ 販売可能) は {2}。', K.n(FLAT_SOLD), m(FLAT_REV, 1), pct(FLAT_SOLD / SEATS)), run: function (a) {
          setTiles(a, FLAT_REV, FLAT_SOLD, Y_FLAT, '単一価格 ' + yen(BASE_P));
          st.side(a, '販売率', ['販売枚数 ÷ 販売可能な席数。', K.n(FLAT_SOLD) + ' ÷ ' + K.n(SEATS) + ' = ' + pct(FLAT_SOLD / SEATS) + '.']);
          st.paint(a, 'cap side ' + axis + ' ' + F + ' ' + FV + ' ' + PF + ' ' + tiles);
          a.flash(st.ids('t0 t1'));
        }, wait: 4000 },
        { line: at('h4', 'up'), say: K.f('<b>変動価格制</b>: 大きな試合は {0} と {1} に上げても、まだ完売します。', yen(MT[3][2]), yen(MT[0][2])), run: function (a) {
          setTiles(a, FLAT_REV, FLAT_SOLD, Y_FLAT, '単一価格 ' + yen(BASE_P));
          st.side(a, '値上げ', ['希少な席は価値が高い。', '高値の転売に回る席が減る。']);
          st.paint(a, 'cap side ' + axis + ' y0 y3 yv0 yv3 f1 f2 f4 fv1 fv2 fv4 pd0 pd3 pf1 pf2 pf4 ' + tiles);
          a.flash(st.ids('pd0 pd3'));
        }, wait: 4000 },
        { line: at('down'), say: K.f('平日夜は {0} に下げます: {2} なら来なかった<b>ファンが {1}人増えます</b>。', yen(MT[1][2]), K.n(EXTRA_FANS), yen(BASE_P)), run: function (a) {
          setTiles(a, FLAT_REV, FLAT_SOLD, Y_FLAT, '単一価格 ' + yen(BASE_P));
          st.side(a, '値下げ', ['安い席は空席に勝る。', '新しいファンが定価で戻ってくるかもしれない。']);
          st.paint(a, 'cap side ' + axis + ' ' + Y + ' ' + YV + ' ' + PD + ' ' + tiles);
          a.flash(st.ids('pd1 pd4'));
        }, wait: 4000 },
        { line: at('dyn'), say: K.f('結果: {0}枚で <b>{1}</b>、{2} の増加、販売率は {3}。', K.n(DYN_SOLD), m(DYN_REV, 1), m(DYN_REV - FLAT_REV, 1), pct(DYN_SOLD / SEATS)), run: function (a) {
          setTiles(a, DYN_REV, DYN_SOLD, Y_DYN, K.f('単一価格比 +{0}', m(DYN_REV - FLAT_REV, 1)));
          st.side(a, '変動価格の結果', ['収入もファンも増える。', K.f('飲食で約 {0} 増: {1} × {2}。', m(FOOD_M, 1), K.n(EXTRA_FANS), yen(FOOD))]);
          st.paint(a, 'cap side ' + axis + ' ' + Y + ' ' + YV + ' ' + PD + ' ' + tiles);
          a.flash(st.ids('t0 t1'));
        }, wait: 4200 },
        { line: at('h5', 'k2', 'guard'), say: K.f('<b>1席あたり収入</b>は {0} から {1} に上がります。ガードレールで公正さを保ちます: 上限価格、シーズンチケットの保護、公式リセール。', yen(Y_FLAT), yen(Y_DYN)), run: function (a) {
          setTiles(a, DYN_REV, DYN_SOLD, Y_DYN, K.f('単一価格比 +{0}', m(DYN_REV - FLAT_REV, 1)));
          st.side(a, 'ガードレール', ['シーズンチケット保有者は価格据え置き。', '価格帯を公開する。', '転売は公式の仕組みだけで。']);
          st.paint(a, 'cap side ' + axis + ' ' + Y + ' ' + YV + ' ' + PD + ' ' + tiles);
          a.flash(st.id('t2'));
        }, wait: 4400 },
        { line: at('take'), say: 'チケット販売は<b>イールドマネジメント</b>です: 席数は決まっていて、需要は変わり、価格がそれに合わせて動きます。', run: function (a) {
          setTiles(a, DYN_REV, DYN_SOLD, Y_DYN, K.f('単一価格比 +{0}', m(DYN_REV - FLAT_REV, 1)));
          st.side(a, 'まとめ', ['試合ごとに需要を予測する。', '販売開始前に価格帯を決める。']);
          st.paint(a, 'cap side ' + axis + ' ' + Y + ' ' + YV + ' ' + PD + ' ' + tiles + ' moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'ticket-pricing': {
        facts: [['変動価格制 (Dynamic pricing)', '予想される需要に合わせて変わるチケット価格: 対戦相手、曜日、時刻、天気、現時点の販売状況。'],
          ['販売率', '販売枚数 ÷ 販売可能な席数。スタジアムがどれだけ埋まっているかを示します。'],
          ['1席あたり収入', 'チケット収入 ÷ 販売可能な席数。価格と埋まり具合を1つにまとめた数字。'],
          ['二次流通市場', 'ファン同士のチケットの再販売。公式リセールなら価格が公正に保たれ、クラブも状況を把握できます。']],
        pitfalls: ['予告なしに常連ファンの価格を上げること: 価格帯を公開し、シーズンチケットを守ります。',
          '値下げが遅すぎて、ファンが割引を待つ癖をつけること。',
          'チケット収入だけを数えること: 増えたファンは飲食やグッズも買います。'],
        uses: ['対戦相手と曜日ごとに来季の価格帯を決める。', '各試合前の週次の販売レビュー。',
          '静かな日に追加席を開けるかスタンドを閉めるか決める。'],
        interview: [{ q: 'クラブが一部の試合で値下げするのはなぜですか?',
          a: '空席は何も稼がず、クラブの費用の大半は固定費です。静かな平日に値下げすると、飲食にもお金を使い、また来るかもしれないファンが増えるので、安い価格でも1席あたり収入が上がることがあります。' }]
      }
    });
  })();

  /* ======================= 2. The fan data platform ======================= */
  (function () {
    var st = K.stage('tsportsbusi-m2-');
    var I = st.I, W = st.W;
    var nt = K.notes('fan-data', [
      ['h1', '# ファンデータ基盤'],
      ['silo', '5つのシステムが、それぞれ自分のファン名簿を持つ'],
      ['', ''],
      ['h2', '# データ元'],
      ['src', 'チケット · オンラインショップ · クラブアプリ · ファンクラブ · スタジアムPOS'],
      ['dup', '同じファンが3件: あるところはメール、別のところは電話番号'],
      ['', ''],
      ['h3', '# 顧客データ基盤 (CDP)'],
      ['match', '名寄せ: メール、電話、会員番号 → 1つのプロフィール'],
      ['res', '240,000件 → ユニークなファン 150,000人'],
      ['consent', '同意: 96,000人がマーケティングに同意'],
      ['', ''],
      ['h4', '# 使い道'],
      ['bi', 'データウェアハウス + BI: 来場者数、リピート率、ファン1人あたり支出'],
      ['crm', 'CRM: 離れた 8,000人に呼びかけ → 960人が戻る'],
      ['spons', 'スポンサー報告: 合計値のみ、個人データなし'],
      ['', ''],
      ['take', '→ 1人のファンに1つのプロフィール、同意の範囲で使う']
    ]);
    var at = nt.at;
    var SRC = [['チケット', 90000, 'green'], ['オンラインショップ', 40000, 'amber'], ['クラブアプリ', 70000, 'blue'], ['ファンクラブ', 25000, 'purple'], ['スタジアムPOS', 15000, 'gray']];
    var RECORDS = sum(SRC.map(function (s) { return s[1]; }));
    var FANS = 150000, CONSENT = 96000, LAPSED = 8000, BACK_RATE = 0.12, BACK = LAPSED * BACK_RATE;
    if (RECORDS !== 240000 || RECORDS / FANS !== 1.6 || CONSENT / FANS !== 0.64 || BACK !== 960) throw new Error('fan-data: data');
    var SX = 24, SY = 50, SDY = 52, SW = 150, SH = 42;
    var CX = 236, CY = 120, CWD = 150, CH = 80, CMY = CY + CH / 2;
    var OUT = [['CRM', 'メール、アプリ通知', 'green'], ['DWH + BI', 'ダッシュボード、KPI', 'blue'], ['スポンサー報告', '合計値のみ', 'purple']];
    var OX = 424, OY = [56, 146, 236], OH = 62, OW = 170;
    var srcs = keys('s', 5), ins = keys('wi', 5), outs = keys('o', 3), owires = keys('wo', 3);
    var html =
      LL.svg(SRC.map(function (s, k) {
        var y = SY + k * SDY + SH / 2;
        return W('wi' + k, 'M ' + (SX + SW) + ' ' + y + ' C ' + (SX + SW + 30) + ' ' + y + ' ' + (CX - 30) + ' ' + CMY + ' ' + (CX - 4) + ' ' + CMY, { marker: 'm-arrow' });
      }).join('') + OUT.map(function (o, k) {
        var y = OY[k] + OH / 2;
        return W('wo' + k, 'M ' + (CX + CWD) + ' ' + CMY + ' C ' + (CX + CWD + 20) + ' ' + CMY + ' ' + (OX - 20) + ' ' + y + ' ' + (OX - 4) + ' ' + y, { marker: 'm-arrow' });
      }).join('')) +
      I('cap', 24, 20, 'Kawasemi FC · ファンデータ (架空)', { w: 570, cls: 'tsportsbusi-cap' }) +
      SRC.map(function (s, k) { return I('s' + k, SX, SY + k * SDY, K.node(s[0], K.f('{0}件', K.n(s[1]))), { w: SW, h: SH, cls: 'tsportsbusi-node ' + s[2] }); }).join('') +
      I('cdp', CX, CY, K.node('CDP', '名寄せ + 同意管理'), { w: CWD, h: CH, cls: 'tsportsbusi-node blue' }) +
      I('gate', CX, CY + CH + 10, '同意の確認', { w: CWD, cls: 'tsportsbusi-tag amber' }) +
      OUT.map(function (o, k) { return I('o' + k, OX, OY[k], K.node(o[0], o[1]), { w: OW, h: OH, cls: 'tsportsbusi-node ' + o[2] }); }).join('') +
      I('t0', 24, 322, '', { w: 176, cls: 'tsportsbusi-tile gray' }) +
      I('t1', 212, 322, '', { w: 176, cls: 'tsportsbusi-tile blue' }) +
      I('t2', 400, 322, '', { w: 176, cls: 'tsportsbusi-tile green' }) +
      I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
      I('moral', 0, 392, '<span>1人のファンに1つのプロフィール、同意の範囲で使う</span>', { w: 800, cls: 'moral tsportsbusi-moral' });
    var tilesA = function (a) {
      st.text(a, 't0', K.tile('レコード数', K.n(RECORDS)));
      st.text(a, 't1', K.tile('ユニークなファン', K.n(FANS)));
      st.text(a, 't2', K.tile('マーケティング同意', K.n(CONSENT)));
    };
    var tilesB = function (a) {
      st.text(a, 't0', K.tile('離れたファン', K.n(LAPSED)));
      st.text(a, 't1', K.tile('戻ったファン', K.n(BACK)));
      st.text(a, 't2', K.tile('戻った割合', pct(BACK_RATE)));
    };
    var DUP = 's0 s1 s2';
    var all = 'cap side ' + srcs + ' cdp ' + ins;
    S.push({
      level: 'mid', id: 'fan-data', title: 'ファンデータ基盤', pillar: 'システム', file: 'fan-data.md',
      tag: 'チケット、ショップ、アプリ、ファンクラブはそれぞれファンの一部しか知りません。<b>顧客データ基盤</b>がそれを1つのプロフィールにまとめ、同意の範囲でだけ使います。',
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 'silo', 'h2', 'src'), say: K.f('クラブは<b>5つのシステム</b>を動かし、それぞれが自分のファン名簿を持っています: 合計 {0}件です。', K.n(RECORDS)), run: function (a) {
          st.mark(a, srcs, '', 'tsportsbusi-on');
          st.side(a, 'データのサイロ', ['どのシステムも1つの仕事のために導入された。', 'ファン全体を見ているシステムはない。']);
          st.paint(a, 'cap side ' + srcs);
        }, wait: 3800 },
        { line: at('dup'), say: '架空のファン Aoi さんは<b>3回</b>登場します: チケットとアプリではメールで、ショップでは電話番号で。', run: function (a) {
          st.mark(a, srcs, DUP, 'tsportsbusi-on');
          st.side(a, '1人のファン、3件のレコード', ['チケット: 6試合、メールで登録。', 'アプリ: 同じメール。', 'ショップ: ¥18,000 購入、電話番号で登録。']);
          st.paint(a, 'cap side ' + srcs);
        }, wait: 4000 },
        { line: at('h3', 'match'), say: '<b>顧客データ基盤 (CDP)</b> がレコードを集め、メール、電話、会員番号で突き合わせます。', run: function (a) {
          st.mark(a, srcs, DUP, 'tsportsbusi-on');
          st.side(a, '名寄せ', ['まず確実なキー: メール、電話、会員番号。', '不確かな一致は自動統合せず確認に回す。']);
          st.paint(a, all);
          a.flash(st.id('cdp'));
        }, wait: 4000 },
        { line: at('res'), say: K.f('名寄せの結果、{0}件のレコードは<b>ユニークなファン {1}人</b>になります: 1人あたり約 {2}件です。', K.n(RECORDS), K.n(FANS), (RECORDS / FANS).toFixed(1)), run: function (a) {
          st.mark(a, srcs, '', 'tsportsbusi-on');
          tilesA(a);
          st.side(a, 'Aoi さんのプロフィール', ['6試合に来場、アプリ利用者。', 'ショップで ¥18,000 購入。', '3件ではなく1つのプロフィールに。']);
          st.paint(a, all + ' t0 t1');
        }, wait: 4000 },
        { line: at('consent'), say: K.f('マーケティングを送れるのは同意したファンだけ: <b>{0}</b>、つまり {1} です。日本の個人情報保護法は利用目的をはっきり示すことを求めています。', K.n(CONSENT), pct(CONSENT / FANS)), run: function (a) {
          tilesA(a);
          st.side(a, '同意', ['データを何に使うかファンに伝える。', '同意を記録し、取り消せるようにする。']);
          st.paint(a, all + ' gate t0 t1 t2');
          a.flash(st.id('gate'));
        }, wait: 4400 },
        { line: at('h4', 'bi'), say: 'BIダッシュボードのある<b>データウェアハウス</b>で、試合ごとの来場者数、リピート率、ファン1人あたり支出が分かります。', run: function (a) {
          tilesA(a);
          st.side(a, 'DWH + BI', ['すべての試合と販売の履歴。', '取締役会が毎月見るKPI。']);
          st.paint(a, all + ' gate t0 t1 t2 o1 wo1');
        }, wait: 3800 },
        { line: at('crm'), say: K.f('<b>CRM</b> は、昨季はよく来たのに今季は来ていない、同意済みのファン {0}人を見つけます。個別のオファーで <b>{1}人</b>が戻ります。', K.n(LAPSED), K.n(BACK)), run: function (a) {
          tilesB(a);
          st.side(a, '呼び戻しキャンペーン', ['対象: 昨季3試合以上、今季0試合。', 'オファー: いつものスタンドに近い席。']);
          st.paint(a, all + ' gate t0 t1 t2 o0 o1 wo0 wo1');
          a.flash(st.id('o0'));
        }, wait: 4400 },
        { line: at('spons'), say: '<b>スポンサー報告</b>は、届いたファンの数やキャンペーン結果など合計値だけを使います。個人データは渡しません。', run: function (a) {
          tilesB(a);
          st.side(a, 'スポンサー報告', ['合計と傾向だけ、名前はなし。', '個人データを第三者に渡すには別の同意が必要。']);
          st.paint(a, all + ' gate t0 t1 t2 ' + outs + ' ' + owires);
        }, wait: 4000 },
        { line: at('take'), say: 'この基盤は、ばらばらのレコードを<b>ファン1人に1つのプロフィール</b>にまとめます。何に使えるかは同意が決めます。', run: function (a) {
          tilesA(a);
          st.side(a, 'まとめ', ['まずデータをつなぎ、それから使う。', '同意は設計の一部。']);
          st.paint(a, all + ' gate t0 t1 t2 ' + outs + ' ' + owires + ' moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'fan-data': {
        facts: [['CDP (顧客データ基盤)', '多くのデータ元から顧客レコードを集め、1人に1つのプロフィールにまとめるシステム。'],
          ['名寄せ (nayose, ID matching)', 'メール、電話、会員番号で、同じ人のレコードを見つけること。'],
          ['個人情報保護法 (APPI)', '日本の個人情報の保護に関する法律: 利用目的、安全な取り扱い、第三者提供のルール。'],
          ['来場者の識別率', 'クラブが名前で特定できる来場者の割合。デジタルチケットやアプリで上がります。']],
        pitfalls: ['名前だけでレコードを統合すること: 同じ名前のファンもいれば、1人が2通りの表記をすることもあります。',
          '目的のはっきりしないデータ収集: 法律もファンも目的を求めます。',
          '名寄せの前にダッシュボードを作ること: すべての数が多すぎる値になります。'],
        uses: ['離れたシーズンチケット保有者の呼び戻しキャンペーン。', 'スポンサーキャンペーンが何人のファンに届いたかを測る。',
          'リピートのデータから、どのスタンドを開けるか計画する。'],
        interview: [{ q: 'クラブには 240,000件のファンレコードがあります。ファンは何人ですか?',
          a: '突き合わせるまでは分かりません。メール、電話、会員番号で名寄せすると、このクラブは 150,000人です。実際に連絡できる人数なので、マーケティング同意のある人数も報告します。' }]
      }
    });
  })();

  /* ======================= 3. Churn and member lifetime value ======================= */
  (function () {
    var st = K.stage('tsportsbusi-m3-');
    var I = st.I;
    var nt = K.notes('member-churn', [
      ['h1', '# 退会率と会員の生涯価値'],
      ['gym', 'Kumo Fit (架空): 会員1,500人、1人あたり月 ¥8,500'],
      ['', ''],
      ['h2', '# 退会率'],
      ['churn', '月次退会率 = 退会した会員 ÷ 月初の会員'],
      ['ch2', '60 ÷ 1,500 = 4%: 今の規模を保つだけで毎月60人の新規が必要'],
      ['', ''],
      ['h3', '# 生涯価値 (LTV)'],
      ['life', '平均在籍期間 = 1 ÷ 退会率 = 25か月'],
      ['ltv', 'LTV = ¥8,500 × 25 = ¥212,500'],
      ['cac', '会員獲得コスト (CAC) ¥30,000 → LTV ÷ CAC ≈ 7'],
      ['', ''],
      ['h4', '# コホート: 4月に入会した100人'],
      ['coh', '6か月目: 66人が在籍。多くは早い時期にやめる'],
      ['habit', '1か月目に4回以上来館: 90%が残る · それ未満: 30%が残る'],
      ['onb', 'オンボーディング (無料コーチング2回、2週目に電話) → 72人が残る'],
      ['', ''],
      ['h5', '# 退会率 4% → 3.2%'],
      ['ltv2', 'LTV ¥212,500 → ¥265,625 (+25%)'],
      ['', ''],
      ['take', '→ 会員を引き留めるほうが、新しく探すより安い']
    ]);
    var at = nt.at;
    var MEMBERS = 1500, CONTRIB = 8500, LEFT = 60, CHURN = LEFT / MEMBERS, CAC = 30000;
    var LIFE = 1 / CHURN, LTV = CONTRIB * LIFE, RATIO = LTV / CAC;
    var CHURN2 = 0.032, LIFE2 = 1 / CHURN2, LTV2 = CONTRIB * LIFE2;
    var A = [60, 59, 58, 57, 56, 55, 54], B = [40, 29, 22, 18, 15, 13, 12];
    var A2 = [70, 69, 68, 66, 65, 64, 63], B2 = [30, 22, 16, 13, 11, 10, 9];
    var T = A.map(function (v, k) { return v + B[k]; }), T2 = A2.map(function (v, k) { return v + B2[k]; });
    if (CHURN !== 0.04 || Math.round(LIFE) !== 25 || Math.round(LTV) !== 212500 || RATIO.toFixed(1) !== '7.1' ||
      Math.round(LIFE2 * 100) !== 3125 || Math.round(LTV2) !== 265625 || Math.round((LTV2 / LTV - 1) * 100) !== 25 ||
      T.join() !== '100,88,80,75,71,68,66' || T2[6] !== 72 || A[6] / A[0] !== 0.9 || B[6] / B[0] !== 0.3 ||
      A2[6] / A2[0] !== 0.9 || B2[6] / B2[0] !== 0.3) throw new Error('member-churn: data');
    var BASE = 320, SC = 2, CX0 = 50, CDX = 78, CW = 48;
    var cx = function (k) { return CX0 + k * CDX; };
    var bar = function (p, k, y0, v, cls) { return I(p + k, cx(k), BASE - SC * (y0 + v), '', { w: CW, h: SC * v, cls: 'tsportsbusi-col ' + cls }); };
    var lab = function (p, k, v) { return I(p + k, cx(k) - 16, BASE - SC * v - 19, String(v), { w: CW + 32, cls: 'tsportsbusi-val' }); };
    var M = range(7);
    var C = keys('c', 7), V = keys('v', 7), CA = keys('a', 7), CB = keys('b', 7), CA2 = keys('e', 7), CB2 = keys('g', 7), V2 = keys('u', 7), X = keys('x', 7);
    var tilePos = [[24, 64], [212, 64], [400, 64], [24, 176], [212, 176], [400, 176], [212, 288]];
    var tileTone = ['gray', 'red', 'amber', 'blue', 'green', 'purple', 'green'];
    var setTiles = function (a, two) {
      st.text(a, 't0', K.tile('会員数', K.n(MEMBERS)));
      st.text(a, 't1', K.tile('月次退会率', pct(CHURN), K.f('今月 {0}人が退会', LEFT)));
      st.text(a, 't2', K.tile('必要な入会数', K.n(LEFT), K.f('{0}人を保つだけで', K.n(MEMBERS))));
      st.text(a, 't3', K.tile('平均在籍期間', K.f('{0}か月', two ? LIFE2.toFixed(1) : String(LIFE)), '1 ÷ ' + pct(two ? CHURN2 : CHURN, 1)));
      st.text(a, 't4', K.tile('生涯価値', yen(two ? LTV2 : LTV), K.f('{0} × 在籍期間', yen(CONTRIB))));
      st.text(a, 't5', K.tile('獲得コスト (CAC)', yen(CAC), '広告、体験、入会特典'));
      st.text(a, 't6', K.tile('LTV ÷ CAC', (two ? LTV2 / CAC : RATIO).toFixed(1) + '×', two ? 'was ' + RATIO.toFixed(1) + '×' : '3× 超なら健全'));
    };
    S.push({
      level: 'mid', id: 'member-churn', title: '退会率と会員の生涯価値', pillar: 'フィットネスKPI', file: 'member-churn.md',
      tag: '毎月、一部の会員がやめていきます。<b>退会率</b>が会員の在籍期間を決め、それが会員1人の価値を決めます。',
      code: nt.code,
      html:
        I('cap', 24, 22, 'Kumo Fit · 会員と退会 (架空)', { w: 570, cls: 'tsportsbusi-cap' }) +
        tilePos.map(function (p, k) { return I('t' + k, p[0], p[1], '', { w: 176, cls: 'tsportsbusi-tile ' + tileTone[k] }); }).join('') +
        M.map(function (k) {
          return bar('c', k, 0, T[k], 'blue') + lab('v', k, T[k]) +
            bar('a', k, 0, A[k], 'green') + bar('b', k, A[k], B[k], 'amber') +
            bar('e', k, 0, A2[k], 'green') + bar('g', k, A2[k], B2[k], 'amber') + lab('u', k, T2[k]) +
            I('x' + k, cx(k) - 10, BASE + 5, 'M' + k, { w: CW + 20, cls: 'tsportsbusi-xl' });
        }).join('') +
        I('lg0', 50, 350, '<i class="green"></i>1か月目に4回以上', { w: 250, cls: 'tsportsbusi-lg' }) +
        I('lg1', 310, 350, '<i class="amber"></i>それ未満', { w: 250, cls: 'tsportsbusi-lg' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>会員を引き留めるほうが、新しく探すより安い</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'gym', 'h2', 'churn'), say: K.f('Kumo Fit の会員は {0}人。今月は <b>{1}人が退会</b>しました: 月次退会率は {2} ÷ {3} = {4} です。', K.n(MEMBERS), LEFT, LEFT, K.n(MEMBERS), pct(CHURN)), run: function (a) {
          setTiles(a, false);
          st.side(a, '退会率', ['退会した会員 ÷ 月初の会員。', '解約率とも呼ぶ。']);
          st.paint(a, 'cap side t0 t1');
        }, wait: 3800 },
        { line: at('ch2'), say: K.f('つまりジムは、同じ規模を保つだけで<b>毎月 {0}人の新規会員</b>を獲得しなければなりません: ランニングマシンのようです。', LEFT), run: function (a) {
          setTiles(a, false);
          st.side(a, 'ランニングマシン', ['入会 − 退会 = 成長。', '退会率が高いと広告予算が消える。']);
          st.paint(a, 'cap side t0 t1 t2');
          a.flash(st.id('t2'));
        }, wait: 3800 },
        { line: at('h3', 'life', 'ltv'), say: K.f('月 {0} なら会員は約 <b>{1}か月</b>在籍するので、会員1人の価値は {2} × {3} = <b>{4}</b> です。', pct(CHURN), LIFE, yen(CONTRIB), LIFE, yen(LTV)), run: function (a) {
          setTiles(a, false);
          st.side(a, '生涯価値', ['平均在籍期間 = 1 ÷ 退会率。', 'LTV = 月あたりの貢献 × 在籍期間。']);
          st.paint(a, 'cap side t0 t1 t2 t3 t4');
        }, wait: 4200 },
        { line: at('cac'), say: K.f('会員1人の獲得には約 {0} かかります (<b>CAC</b>)。LTV ÷ CAC は {1}×: 新規会員は十分に元が取れます。', yen(CAC), RATIO.toFixed(1)), run: function (a) {
          setTiles(a, false);
          st.side(a, 'LTV ÷ CAC', ['1× 未満: 新規会員ごとに損をする。', '約3× 超: 成長に投資する余地がある。']);
          st.paint(a, 'cap side t0 t1 t2 t3 t4 t5 t6');
          a.flash(st.id('t6'));
        }, wait: 4000 },
        { line: at('h4', 'coh'), say: K.f('<b>コホート</b>では、4月に入会した100人を追います。6か月目に残っているのは <b>{0}人</b>だけで、多くは早い時期にやめます。', T[6]), run: function (a) {
          st.side(a, 'コホート', ['入会月で会員をまとめる。', 'やめる人が多いのは1〜3か月目。']);
          st.paint(a, 'cap side ' + C + ' ' + V + ' ' + X);
        }, wait: 4000 },
        { line: at('habit'), say: K.f('1か月目の来館回数で分けると: <b>4回以上</b>の人は6か月目まで {0} が残り、それ未満の人は {1} しか残りません。', pct(A[6] / A[0]), pct(B[6] / B[0])), run: function (a) {
          st.side(a, '早期警告', ['1か月目の来館回数で、残る人が分かる。', '入館ゲートのデータで毎日分かる。']);
          st.paint(a, 'cap side ' + CA + ' ' + CB + ' ' + V + ' ' + X + ' lg0 lg1');
        }, wait: 4200 },
        { line: at('onb'), say: K.f('<b>オンボーディング</b> (無料コーチング2回と2週目の電話) で、さらに10人が習慣をつけます: {1}人ではなく <b>{0}人</b>が残ります。', T2[6], T[6]), run: function (a) {
          st.side(a, 'オンボーディング', ['新しい会員が習慣をつくるのを手伝う。', '2週目に来なくなった会員に電話する。']);
          st.paint(a, 'cap side ' + CA2 + ' ' + CB2 + ' ' + V2 + ' ' + X + ' lg0 lg1');
          a.flash(st.id('u6'));
        }, wait: 4200 },
        { line: at('h5', 'ltv2'), say: K.f('月次退会率が {0} から {1} に下がると、在籍期間は {2}か月に延び、LTV は <b>{3}</b> になります: +{4}%。', pct(CHURN), pct(CHURN2, 1), LIFE2.toFixed(1), yen(LTV2), Math.round((LTV2 / LTV - 1) * 100)), run: function (a) {
          setTiles(a, true);
          st.side(a, '小さな退会率、大きな価値', ['退会率が 0.8ポイント下がる。', '会員1人の価値が25%上がる。']);
          st.paint(a, 'cap side t3 t4 t5 t6');
          a.flash(st.ids('t4 t6'));
        }, wait: 4400 },
        { line: at('take'), say: '会員制ビジネスでは<b>継続率</b>が価値を決めます: 退会率をコホートで測り、最初の数週間で手を打ちます。', run: function (a) {
          setTiles(a, true);
          st.side(a, 'まとめ', ['退会率を毎月、コホート別に追う。', '早く動く: 最初の1か月が決め手。']);
          st.paint(a, 'cap side t3 t4 t5 t6 moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'member-churn': {
        facts: [['退会率 (Churn rate)', '期間中に退会した会員 ÷ 期首の会員。'],
          ['生涯価値 (LTV)', '会員が在籍期間全体でもたらす価値: 月あたりの貢献 × 平均在籍期間。'],
          ['CAC', '顧客獲得コスト: 広告と入会特典の費用 ÷ 獲得した新規会員数。'],
          ['コホート', '同じ月に入会した会員のグループを、時間を追って見るもの。']],
        pitfalls: ['会員総数だけを報告すること: 入会が多いと、高い退会率が成長に隠れてしまいます。',
          '月ごとに退会率が大きく変わるのに 1 ÷ 退会率を使うこと: 実態はコホートで分かります。',
          '既存会員が静かに来なくなっているのに、新規会員の広告にお金を使うこと。'],
        uses: ['ジムの月次KPIレビュー: 入会、退会、退会率、純増。', '入会キャンペーンにいくら使うか決める。',
          '新規会員が来なくなったらスタッフが電話する仕組み。'],
        interview: [{ q: '月次退会率は4%で、会員1人は月 ¥8,500 をもたらします。会員1人の価値はいくらですか?',
          a: '平均在籍期間は 1 ÷ 0.04 = 25か月なので、LTV は約 ¥212,500 です。獲得コストが ¥30,000 なら約7×で健全です。一番効くレバーは、たいてい最初の3か月の退会率です。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
