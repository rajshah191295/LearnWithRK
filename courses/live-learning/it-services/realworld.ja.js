/* IT Services & System Integration track: Real world lessons (level 'pro'):
 * a bid case, a red-project rescue, and the Japan SIer market and careers.
 * Uses the window.ITSV toolkit from core.js. Every step paints its full end state.
 * People, companies and figures are fictional examples; market facts are stated qualitatively.
 * CSS: realworld.css (every class and id starts with itsv-). */
(function () {
  'use strict';
  var K = window.ITSV;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];
  var M = 1e6;

  /* ======================= 1. Case: bidding for a logistics system ======================= */
  var N1 = K.notes('its-case-bid', [
    ['h', '# 事例：Midori LogisticsのRFP'],
    ['r1', '40拠点向けの新しい配送追跡システム'],
    ['r2', '14か月後に稼働 · 予算 ¥45–60M'],
    ['', ''],
    ['h2', '# 入札するか、しないか？'],
    ['b1', '自社スキルとの適合 · 関係性 · 空いている要員'],
    ['', ''],
    ['h3', '# 工程別の見積（人月）'],
    ['e1', '要件定義 6 · 設計〜テスト 40 · コンティンジェンシー 15%'],
    ['', ''],
    ['h4', '# 多段階契約'],
    ['s1', '第1段階：要件定義 · 準委任 · ¥6M'],
    ['s2', '第2段階：設計・製造・テスト · 請負 · ¥46M'],
    ['s3', '第3段階：保守 · 準委任 · 月 ¥800,000'],
    ['', ''],
    ['h5', '# 競合'],
    ['v1', 'Kumo Tech：すべて込みで ¥44M の固定価格、要件定義の段階なし'],
    ['', ''],
    ['h6', '# 顧客が提案を採点する'],
    ['c1', '価格 40% · 提案内容 30% · 体制 20% · 保守 10%']
  ]);
  var B1 = { rate: 1, cost: 0.75, req: 6, build: 40, cont: 15, maint: 0.8, months: 36, rival: 44 };
  var B1_BUILDP = B1.build * (100 + B1.cont) / 100;
  var B1_REQP = B1.req * B1.rate, B1_MAINT = Math.round(B1.maint * B1.months * 10) / 10;
  var B1_COSTB = B1.build * B1.cost, B1_MARG = B1_BUILDP - B1_COSTB, B1_MP = Math.round(1000 * B1_MARG / B1_BUILDP) / 10;
  var B1_FIRST = B1_REQP + B1_BUILDP, B1_TCV = Math.round((B1_FIRST + B1_MAINT) * 10) / 10;
  /* evaluation: weights and 1–5 scores [price, approach, team, maintenance] */
  var B1_WT = [40, 30, 20, 10], B1_SC = { sakura: [3, 5, 4, 5], rival: [5, 2, 3, 3] };
  var b1Score = function (s) { return Math.round(K.sum(s.map(function (v, k) { return v * B1_WT[k]; }))) / 100; };
  var B1_SS = b1Score(B1_SC.sakura), B1_RS = b1Score(B1_SC.rival);
  K.check(B1_BUILDP === 46 && B1_REQP === 6 && B1_MAINT === 28.8 && B1_COSTB === 30 && B1_MARG === 16 && B1_MP === 34.8 &&
    B1_FIRST === 52 && B1_TCV === 80.8 && B1_SS === 4 && B1_RS === 3.5 && K.sum(B1_WT) === 100, 'its-case-bid');
  /* estimate bars: [label, pm, tone] */
  var B1_EST = [['要件定義', B1.req, 'purple'], ['設計〜テスト', B1.build, 'blue'], ['コンティンジェンシー 15%', B1_BUILDP - B1.build, 'amber']];
  var B1_EPX = 6.5;
  var B1_E = K.ids('itsv-p1-e', 3), B1_EL = K.ids('itsv-p1-el', 3);
  var B1_ST = K.ids('itsv-p1-s', 3), B1_SW = K.ids('itsv-p1-sw', 2);
  var B1_CR = ['価格', '提案内容', '体制', '保守'];
  var B1_MX = K.ids('itsv-p1-m', 4);
  var B1_ALL = B1_E.concat(B1_EL, B1_ST, B1_MX, ['itsv-p1-rfp', 'itsv-p1-bid', 'itsv-p1-ecap', 'itsv-p1-pr', 'itsv-p1-rv', 'itsv-p1-us', 'itsv-p1-mh', 'itsv-p1-tot', 'itsv-p1-side', 'itsv-p1-moral']);
  var b1Est = function (a) {
    B1_EST.forEach(function (e, k) { K.width(a, 'itsv-p1-e' + k, e[1] * B1_EPX); a.text('itsv-p1-e' + k, '<span>' + e[1] + '</span>'); });
    return B1_E.concat(B1_EL, ['itsv-p1-ecap']);
  };
  var st1 = K.stepper({ all: B1_ALL, wires: B1_SW, side: 'itsv-p1-side' });
  var B1_STAGES = [['第1段階 · 準委任', '要件定義', yen(B1_REQP * M), 'purple'], ['第2段階 · 請負', '設計、製造、テスト', yen(B1_BUILDP * M), 'blue'],
    ['第3段階 · 準委任', fm('保守 × {0} か月', B1.months), fm('{0} / 月', yen(B1.maint * M)), 'green']];
  S.push({
    level: 'pro', id: 'its-case-bid', title: '事例：物流システムの入札', pillar: '顧客事例', file: 'case-bid.md',
    tag: 'SakuraはRFPに <b>多段階契約</b> で応えます。価格では負けますが、顧客はリスクも重視するので提案内容で勝ちます。',
    code: N1.code,
    html: svg(wire('itsv-p1-sw0', 'M 160 140 L 172 140', {}) + wire('itsv-p1-sw1', 'M 316 140 L 328 140', {})) +
      I('itsv-p1-rfp', 20, 40, hd('RFP · Midori Logistics') + li('40拠点の配送追跡、ドライバーアプリ、ダッシュボード') + li('14か月後に稼働') + li('予算 ¥45–60M') + li('回答期限は3週間後'), { w: 450, cls: 'card blue hidden' }) +
      I('itsv-p1-bid', 20, 260, '', { w: 450, cls: 'itsv-tag green hidden' }) +
      I('itsv-p1-ecap', 20, 40, 'Sakuraの見積（人月）', { w: 450, cls: 'itsv-cap hidden' }) +
      B1_EST.map(function (e, k) {
        return I('itsv-p1-el' + k, 10, 76 + k * 52, e[0], { w: 140, h: 40, cls: 'itsv-blab hidden' }) +
          I('itsv-p1-e' + k, 160, 76 + k * 52, '', { w: 40, h: 40, cls: 'itsv-bar ' + e[2] + ' hidden' });
      }).join('') +
      B1_STAGES.map(function (s, k) {
        return I('itsv-p1-s' + k, 20 + k * 156, 96, '<b>' + s[0] + '</b><small>' + s[1] + '</small><i>' + s[2] + '</i>', { w: 140, h: 90, cls: 'itsv-node ' + s[3] + ' hidden' });
      }).join('') +
      I('itsv-p1-pr', 20, 210, '', { w: 450, cls: 'card gray itsv-side hidden' }) +
      I('itsv-p1-us', 20, 40, '', { w: 214, cls: 'card green itsv-p1-bidc hidden' }) +
      I('itsv-p1-rv', 256, 40, '', { w: 214, cls: 'card red itsv-p1-bidc hidden' }) +
      I('itsv-p1-mh', 20, 40, '<span>評価項目（重み）</span><span>Sakura</span><span>Kumo Tech</span>', { w: 450, cls: 'itsv-p1-row itsv-p1-head hidden' }) +
      B1_CR.map(function (c, k) {
        return I('itsv-p1-m' + k, 20, 76 + k * 46, '<span>' + fm('{0} ({1}%)', c, B1_WT[k]) + '</span><span>' + B1_SC.sakura[k] + '</span><span>' + B1_SC.rival[k] + '</span>', { w: 450, h: 38, cls: 'itsv-p1-row hidden' });
      }).join('') +
      I('itsv-p1-tot', 20, 272, fm('加重得点：Sakura <b>{0}</b> · Kumo Tech <b>{1}</b>', B1_SS.toFixed(1), B1_RS.toFixed(1)), { w: 450, cls: 'itsv-tag green hidden' }) +
      I('itsv-p1-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-p1-moral', 0, 404, 800, '最安値ではなく、信頼できる計画で勝つ'),
    steps: [
      st1({ line: N1.at('h', 'r1', 'r2'), say: 'Midori Logisticsが配送追跡システムの <b>RFP</b> を送ってきました。Sakura Systemsの回答期限は3週間です。',
        on: 'itsv-p1-rfp',
        side: ['RFPを読む', '何が決まっているか（稼働日、予算の幅）？', '何があいまいか（「ドライバーアプリ」「ダッシュボード」）？', 'あいまいなスコープは価格のリスクです。'] }),
      st1({ line: N1.at('h2', 'b1'), say: 'まず <b>入札するかしないか</b>。Sakuraは物流に詳しく、Midoriとの取引実績があり、来月空くチームもあります。入札します。',
        on: 'itsv-p1-rfp itsv-p1-bid', run: function (a) { a.text('itsv-p1-bid', '入札 ✓ · スキルが合う · 良好な関係 · チームが空いている'); },
        side: ['入札／辞退の判断', '勝てるか？ やり切れるか？ やる価値はあるか？', '提案にはシニアの時間が何週間もかかります。答えがノーならノーと言いましょう。'] }),
      st1({ line: N1.at('h3', 'e1'), say: fm('見積：要件定義 <b>{0}</b> 人月、設計からテストまで <b>{1}</b> 人月、さらに固定価格部分に {2}% のコンティンジェンシー。', B1.req, B1.build, B1.cont),
        run: function (a) { a.show(b1Est(a)); },
        side: ['見積', '40拠点と話す前に要件定義の規模を測るのは困難です。', fm('設計〜テスト：{0} + コンティンジェンシー {1} = {2} 人月。', B1.build, B1_BUILDP - B1.build, B1_BUILDP)] }),
      st1({ line: N1.at('h4', 's1', 's2', 's3'), say: 'Sakuraは <b>多段階契約</b> を提案します：要件定義は工数で、スコープが固まってから初めて固定価格、その後は月額の保守です。',
        on: B1_ST, w: B1_SW,
        side: ['なぜ段階に分けるのか？', '要件定義の前に公正な価格は決められません。', '第2段階の価格は第1段階の後に、同じ単価で確定します。', '顧客は第1段階の後でやめることもできます。'] }),
      st1({ line: N1.at('s2'), say: fm('第2段階でSakuraが見込む原価は {0}。計画どおりなら粗利は <b>{1}</b>（{2}%）で、最初の超過はコンティンジェンシーが吸収します。', yen(B1_COSTB * M), yen(B1_MARG * M), B1_MP),
        on: B1_ST.concat(['itsv-p1-pr']), w: B1_SW,
        run: function (a) { a.text('itsv-p1-pr', hd('数字') + li(fm('第1–2段階：{0} + {1} = <b>{2}</b>', yen(B1_REQP * M), yen(B1_BUILDP * M), yen(B1_FIRST * M))) + li(fm('3年間の保守を含めると契約総額は <b>{0}</b>', yen(B1_TCV * M)))); },
        side: ['価格と粗利', fm('単価は1人月 {0}、原価は {1}。', yen(B1.rate * M), yen(B1.cost * M)), '保守は3年間、安定した売上を加えます。'] }),
      st1({ line: N1.at('h5', 'v1'), say: fm('競合のKumo Techは、要件定義の段階なしで、すべて込み <b>{0}</b> の固定価格で入札します。Sakuraの第1–2段階より {1} 安い価格です。', yen(B1.rival * M), yen((B1_FIRST - B1.rival) * M)),
        on: 'itsv-p1-us itsv-p1-rv',
        run: function (a) {
          a.text('itsv-p1-us', hd('Sakura') + '<b class="itsv-big">' + yen(B1_FIRST * M) + '</b>' + li('段階的；要件定義の後に価格を確定') + li('物流チーム、Midoriとの実績あり'));
          a.text('itsv-p1-rv', hd('Kumo Tech') + '<b class="itsv-big">' + yen(B1.rival * M) + '</b>' + li('今すぐ一括の固定価格、スコープは推定') + li('物流は未経験'));
        },
        side: ['安いほうが安全とは限らない', '不明確なスコープへの固定価格は、たいてい後で変更要求を生みます。', 'Sakuraは競合を攻撃せずに、このことを提案書で説明します。'] }),
      st1({ line: N1.at('h6', 'c1'), say: fm('Midoriが提案を採点します。価格ではKumoが勝ちますが、提案内容と保守でSakuraが勝ちます：<b>{0}</b> 対 {1}。', B1_SS.toFixed(1), B1_RS.toFixed(1)),
        on: B1_MX.concat(['itsv-p1-mh', 'itsv-p1-tot']), run: function (a) { a.flash('itsv-p1-tot'); },
        side: ['加重評価', '得点 × 重みの合計：Sakura 3×40 + 5×30 + 4×20 + 5×10 = 400 → 4.0。', '価格は判断の40%にすぎません。'] }),
      st1({ line: N1.at('h4', 's1'), say: 'Sakuraは第1段階を受注しました。次の仕事は、<b>第2段階</b> がもめずに契約されるほど良い要件定義をすることです。',
        on: B1_ST.concat(['itsv-p1-moral']), w: B1_SW, run: function (a) { a.flash('itsv-p1-s0'); },
        side: ['教訓', 'RFPはスコープだけでなくリスクを読む。', 'わかっていることに合った契約を提案する。', '自社の価格が信頼できる理由を顧客に示す。'] })
    ]
  });

  /* ======================= 2. Case: rescuing a red project ======================= */
  var N2 = K.notes('its-case-red-project', [
    ['h', '# 事例：Aoi RetailのPOS刷新、結合テスト'],
    ['p1', '固定価格 ¥60M · 計画原価 ¥45M（粗利率25%）'],
    ['', ''],
    ['h2', '# 警告サイン'],
    ['w1', '週あたりの不具合が減らずに増え続けている'],
    ['w2', '予測原価 ¥66M → ¥6M の損失'],
    ['', ''],
    ['h3', '# 根本原因'],
    ['c1', '要件の不明確さ · 弱い詳細設計'],
    ['c2', '2次請けの単体テストが手薄だった'],
    ['', ''],
    ['h4', '# 立て直し計画'],
    ['a1', '1. トリアージ：不具合、質問、要望を分ける'],
    ['a2', '2. 範囲外の項目の変更要求：+¥5M'],
    ['a3', '3. シニアエンジニア2名 + パートナーの品質ゲート'],
    ['a4', '4. 顧客と毎日15分のスタンドアップ'],
    ['', ''],
    ['h5', '# 結果と教訓'],
    ['r1', '予測：わずかな利益、計画よりはるかに下'],
    ['r2', '教訓を次の見積と契約に活かす']
  ]);
  var R2 = { price: 60, plan: 45, fcast: 66, cr: 5, senior: 2, saved: 4 };
  var R2_PLANM = R2.price - R2.plan, R2_FM = R2.price - R2.fcast;
  var R2_NEWP = R2.price + R2.cr, R2_NEWC = R2.fcast + R2.senior - R2.saved, R2_NEWM = R2_NEWP - R2_NEWC;
  var R2_NEWPCT = Math.round(1000 * R2_NEWM / R2_NEWP) / 10;
  var R2_PLAN = [20, 25, 20, 15, 10, 6], R2_ACT = [22, 38, 52, 61, 0, 0];
  var R2_CAUSE = [['要件の不明確さ', 40, 'red'], ['弱い詳細設計', 35, 'amber'], ['下請けの単体テスト', 25, 'purple']];
  var R2_TRIAGE = { open: 120, notdef: 36 };
  K.check(R2_PLANM === 15 && R2_FM === -6 && R2_NEWP === 65 && R2_NEWC === 64 && R2_NEWM === 1 && R2_NEWPCT === 1.5 &&
    K.sum(R2_CAUSE.map(function (c) { return c[1]; })) === 100 && Math.round(100 * R2_TRIAGE.notdef / R2_TRIAGE.open) === 30, 'its-case-red-project');
  var R2_Y0 = 300, R2_DPX = 3.2;
  var R2_P = K.ids('itsv-p2-p', 6), R2_A = K.ids('itsv-p2-a', 6), R2_WK = K.ids('itsv-p2-k', 6);
  var R2_CB = K.ids('itsv-p2-c', 3), R2_CL = K.ids('itsv-p2-cl', 3);
  var R2_ACTS = K.ids('itsv-p2-x', 4);
  var R2_ALL = R2_P.concat(R2_A, R2_WK, R2_CB, R2_CL, R2_ACTS, ['itsv-p2-st', 'itsv-p2-dc', 'itsv-p2-ax', 'itsv-p2-leg', 'itsv-p2-mb', 'itsv-p2-mc', 'itsv-p2-ml', 'itsv-p2-tri', 'itsv-p2-side', 'itsv-p2-moral']);
  var r2Chart = function (a) {
    R2_PLAN.forEach(function (v, k) { K.vbar(a, 'itsv-p2-p' + k, R2_Y0, v, R2_DPX); });
    R2_ACT.forEach(function (v, k) { K.vbar(a, 'itsv-p2-a' + k, R2_Y0, v, R2_DPX); a.text('itsv-p2-a' + k, '<span>' + v + '</span>'); });
    return R2_P.concat(R2_A.slice(0, 4), R2_WK, ['itsv-p2-dc', 'itsv-p2-ax', 'itsv-p2-leg']);
  };
  /* margin bar: value in ¥M (can be negative) */
  var r2Margin = function (a, v, label) {
    var px = 12, w = Math.max(4, Math.abs(v) * px);
    K.width(a, 'itsv-p2-mb', w);
    a.css('itsv-p2-mb', 'left', (v >= 0 ? 240 : 240 - w) + 'px');
    K.tone(a, 'itsv-p2-mb', v < 0 ? 'red' : v < 10 ? 'amber' : 'green');
    a.text('itsv-p2-mb', '<span>' + (v < 0 ? '−' : '+') + yen(Math.abs(v) * M) + '</span>');
    a.text('itsv-p2-ml', label);
    return ['itsv-p2-mb', 'itsv-p2-mc', 'itsv-p2-ml'];
  };
  var r2Acts = function (a, n) { K.mark(a, R2_ACTS, R2_ACTS.slice(0, n), 'itsv-on'); return R2_ACTS; };
  var st2 = K.stepper({ all: R2_ALL, side: 'itsv-p2-side' });
  S.push({
    level: 'pro', id: 'its-case-red-project', title: '事例：赤字プロジェクトの立て直し', pillar: '顧客事例', file: 'case-rescue.md',
    tag: '固定価格のプロジェクトが結合テストで赤字化。<b>トリアージ、変更要求、シニアの支援</b> でわずかな利益まで引き戻します。',
    code: N2.code,
    html:
      I('itsv-p2-st', 20, 40, hd('状況 · 結合テスト4週目') + li('Aoi Retail：120店舗の新POS') + li(fm('固定価格 {0} · 計画原価 {1}', yen(R2.price * M), yen(R2.plan * M))) + li('状況：<b>赤</b>'), { w: 450, cls: 'card red hidden' }) +
      I('itsv-p2-dc', 20, 30, '週あたりの不具合 · 計画 vs 実績', { w: 450, cls: 'itsv-cap hidden' }) +
      I('itsv-p2-leg', 20, 54, '<span class="chip gray">計画</span> <span class="chip red">実績</span>', { w: 450, cls: 'hidden' }) +
      I('itsv-p2-ax', 20, R2_Y0, '', { w: 450, h: 2, cls: 'itsv-p2-axis hidden' }) +
      K.range(6).map(function (k) {
        var x = 30 + k * 72;
        return I('itsv-p2-p' + k, x, R2_Y0 - 20, '', { w: 26, h: 20, cls: 'itsv-vbar gray hidden' }) +
          I('itsv-p2-a' + k, x + 28, R2_Y0 - 20, '', { w: 26, h: 20, cls: 'itsv-vbar red hidden' }) +
          I('itsv-p2-k' + k, x - 6, R2_Y0 + 6, fm('W{0}', k + 1), { w: 66, cls: 'itsv-small itsv-c hidden' });
      }).join('') +
      I('itsv-p2-mc', 240, 70, '', { w: 2, h: 120, cls: 'itsv-p2-axis hidden' }) +
      I('itsv-p2-mb', 240, 110, '', { w: 100, h: 40, cls: 'itsv-bar green hidden' }) +
      I('itsv-p2-ml', 20, 40, '', { w: 450, cls: 'itsv-cap hidden' }) +
      R2_CAUSE.map(function (c, k) {
        return I('itsv-p2-cl' + k, 10, 220 + k * 50, c[0], { w: 170, h: 40, cls: 'itsv-blab hidden' }) +
          I('itsv-p2-c' + k, 190, 220 + k * 50, '<span>' + c[1] + '%</span>', { w: c[1] * 6, h: 40, cls: 'itsv-bar ' + c[2] + ' hidden' });
      }).join('') +
      ['不具合のトリアージ', '変更要求', 'シニア支援 + 品質ゲート', '顧客と毎日スタンドアップ'].map(function (t, k) {
        return I('itsv-p2-x' + k, 20 + (k % 2) * 228, 234 + Math.floor(k / 2) * 66, '<b>' + (k + 1) + '. ' + t + '</b>', { w: 216, h: 56, cls: 'itsv-node ' + ['blue', 'green', 'purple', 'amber'][k] + ' hidden' });
      }).join('') +
      I('itsv-p2-tri', 20, 210, '', { w: 450, cls: 'itsv-tag blue hidden' }) +
      I('itsv-p2-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-p2-moral', 0, 404, 800, '数字に早く向き合い、原因を直し、追加スコープは有償に'),
    steps: [
      st2({ line: N2.at('h', 'p1'), say: fm('SakuraはAoi RetailのPOSシステムを固定価格 {0} で構築しており、{1} の粗利を計画しています。結合テストは4週目です。', yen(R2.price * M), yen(R2_PLANM * M)),
        on: 'itsv-p2-st',
        side: ['状況', 'あなたはデリバリー責任者に送り込まれた新しいプロジェクトマネージャーです。', '最初の仕事：本当の数字をつかむこと。'] }),
      st2({ line: N2.at('h2', 'w1'), say: '週あたりの不具合は <b>ピークを迎えて減る</b> はずです。ここでは22、38、52、61と増え続けています。',
        run: function (a) { a.show(r2Chart(a)); a.flash('itsv-p2-a3'); },
        side: ['曲線を読む', '計画：2週目にピーク、その後は毎週減る。', '実績：4週目でもまだ増加中で、終わりが見えない。'] }),
      st2({ line: N2.at('w2'), say: fm('残作業を再予測すると原価は {0}。{1} の利益ではなく <b>{2} の損失</b> です。', yen(R2.fcast * M), yen(R2_PLANM * M), yen(-R2_FM * M)),
        run: function (a) { a.show(r2Margin(a, R2_FM, fm('予測粗利：計画 +{0} → 現在', yen(R2_PLANM * M)))); },
        side: ['予測', 'デリバリー責任者と顧客に、計画を添えて今すぐ伝える。', '損失を隠すと大きくなるだけです。'] }),
      st2({ line: N2.at('h3', 'c1', 'c2'), say: '不具合の根本原因の分析：<b>40%</b> は要件の不明確さ、35% は弱い詳細設計、25% は下請けの手薄な単体テストに起因します。',
        on: R2_CB.concat(R2_CL), run: function (a) { a.show(r2Margin(a, R2_FM, fm('予測粗利：計画 +{0} → 現在', yen(R2_PLANM * M)))); },
        side: ['根本原因', '不具合だけでなく原因を直す。', '要件が不明確だと、「不具合」の一部は実は新しい要望です。'] }),
      st2({ line: N2.at('h4', 'a1'), say: fm('対策1、<b>トリアージ</b>：未解決 {0} 件のうち {1} 件（{2}%）は不具合ではなく、質問、重複、新しい要望です。', R2_TRIAGE.open, R2_TRIAGE.notdef, 30),
        on: 'itsv-p2-tri', run: function (a) { a.show(r2Acts(a, 1)); a.show(r2Margin(a, R2_FM, fm('予測粗利：計画 +{0} → 現在', yen(R2_PLANM * M)))); a.text('itsv-p2-tri', fm('未解決 {0} → 本当の不具合 {1} · 質問・要望 {2}', R2_TRIAGE.open, R2_TRIAGE.open - R2_TRIAGE.notdef, R2_TRIAGE.notdef)); },
        side: ['トリアージ', '顧客のテストリーダーと1日1回の打ち合わせ。', '各項目：不具合、質問、重複、変更のどれか。'] }),
      st2({ line: N2.at('a2'), say: fm('対策2：新しい要望を <b>変更要求</b> にします。顧客は承認済みの設計の範囲外の6項目に {0} を払うことに合意しました。', yen(R2.cr * M)),
        run: function (a) { a.show(r2Acts(a, 2)); a.show(r2Margin(a, R2.price + R2.cr - R2.fcast, '変更要求後の予測粗利')); },
        side: ['変更要求', '承認済みの基本設計と新しい要望を並べて示す。', '契約の単価で価格をつけ、作る前に合意する。'] }),
      st2({ line: N2.at('a3', 'a4'), say: fm('対策3–4：<b>シニアエンジニア</b> 2名（{0}）とパートナーのコードへの品質ゲートで {1} の手戻りを削減。毎日のスタンドアップで顧客との距離を縮めます。', yen(R2.senior * M), yen(R2.saved * M)),
        run: function (a) { a.show(r2Acts(a, 4)); a.show(r2Margin(a, R2_NEWM, 'すべての対策後の予測粗利')); },
        side: ['補強して品質を守る', 'シニアが最も難しい不具合を直し、設計をレビューする。', '単体テスト基準を満たさないパートナーのコードはテストに入れない。'] }),
      st2({ line: N2.at('h5', 'r1', 'r2'), say: fm('新しい予測は <b>+{0}</b>（{1}%）：赤字は脱しましたが、計画よりはるかに下です。教訓は次の見積と契約に活かします。', yen(R2_NEWM * M), R2_NEWPCT),
        on: 'itsv-p2-moral', run: function (a) { a.show(r2Acts(a, 4)); a.show(r2Margin(a, R2_NEWM, fm('最終予測：価格 {0}、原価 {1}', yen(R2_NEWP * M), yen(R2_NEWC * M)))); },
        side: ['教訓', '本物の要件定義の段階に予算をつける。', 'パートナーの品質ゲートは初日から。', '変更管理は10件目の要望の後ではなく、最初の要望の前に。'] })
    ]
  });

  /* ======================= 3. The Japan SIer market and careers ======================= */
  var N3 = K.notes('its-japan-market', [
    ['h', '# 日本のSIerの種類'],
    ['k1', 'メーカー系 · コンピュータ・電機メーカーから生まれた'],
    ['k2', 'ユーザー系 · 銀行、商社、メーカーの情報システム部門から独立'],
    ['k3', '独立系 · 親会社グループを持たない'],
    ['k4', '外資系 / コンサルティング会社 · グローバル企業'],
    ['', ''],
    ['h2', '# エンジニアはどこで働くか'],
    ['e1', '日本ではITエンジニアの多くがITベンダーで働く'],
    ['e2', '米国では多くがユーザー企業で働く'],
    ['', ''],
    ['h3', '# 市場を動かす力'],
    ['f1', 'ITエンジニア不足（経済産業省は2030年に不足を予測）'],
    ['f2', 'DX、クラウド、セキュリティ、AI · 内製化支援'],
    ['', ''],
    ['h4', '# キャリアのはしご'],
    ['c1', 'PG → SE → PL → PM、またはアーキテクト／コンサルタント'],
    ['c2', 'ブリッジSE：バイリンガルのエンジニアの道'],
    ['', ''],
    ['h5', '# 稼げるスキル'],
    ['s1', '上流：要件定義、顧客とのコミュニケーション'],
    ['s2', 'クラウド、データ、AI · プロジェクト管理'],
    ['s3', '顧客と接する役割にはビジネス日本語']
  ]);
  var J3_KINDS = [['メーカー系', 'メーカー系', '大規模システム、ハードウェアの系譜', 'blue'], ['ユーザー系', 'ユーザー系', '親会社グループの仕事が優先', 'green'],
    ['独立系', '独立系', '顧客も技術も問わない', 'amber'], ['外資系 · コンサルティング', 'グローバル企業', '戦略からデリバリーまで', 'purple']];
  /* Aiko Mori (fictional): billed rate per person-month at each role (¥, illustrative) */
  var J3_LAD = [['PG', 'プログラマー', 600000], ['SE', 'システムエンジニア', 800000], ['PL', 'プロジェクトリーダー', 1000000], ['PM', 'プロジェクトマネージャー', 1300000], ['コンサルタント', '上流 / DX', 1600000]];
  var J3_X = Math.round(10 * J3_LAD[4][2] / J3_LAD[0][2]) / 10;
  K.check(J3_KINDS.length === 4 && J3_LAD.length === 5 && J3_X === 2.7, 'its-japan-market');
  var J3_K = K.ids('itsv-p3-k', 4), J3_L = K.ids('itsv-p3-l', 5), J3_B = K.ids('itsv-p3-b', 5);
  var J3_JP = K.ids('itsv-p3-j', 10), J3_US = K.ids('itsv-p3-u', 10);
  var J3_F = K.ids('itsv-p3-f', 5), J3_SK = K.ids('itsv-p3-s', 5);
  var J3_ALL = J3_K.concat(J3_L, J3_B, J3_JP, J3_US, J3_F, J3_SK, ['itsv-p3-jl', 'itsv-p3-ul', 'itsv-p3-ill', 'itsv-p3-lc', 'itsv-p3-side', 'itsv-p3-moral']);
  var J3_PX = 260 / 1600000;
  var j3Ladder = function (a, n, hot) {
    J3_LAD.forEach(function (r, k) {
      K.width(a, 'itsv-p3-b' + k, r[2] * J3_PX);
      a.text('itsv-p3-b' + k, '<span>' + yen(r[2]) + '</span>');
      K.tone(a, 'itsv-p3-b' + k, hot.indexOf(k) >= 0 ? 'green' : 'blue');
    });
    return J3_L.slice(0, n).concat(J3_B.slice(0, n), ['itsv-p3-lc']);
  };
  var st3 = K.stepper({ all: J3_ALL, side: 'itsv-p3-side' });
  /* illustrative 10-dot rows: dots coloured "vendor" up to n */
  var J3_JPV = 7, J3_USV = 3;
  S.push({
    level: 'pro', id: 'its-japan-market', title: '日本のSIer市場とあなたのキャリア', pillar: '日本市場', file: 'japan-market.md',
    tag: '日本のIT業務は <b>SIer</b> に集中しています。企業の種類、それを変える力、キャリアを上げるスキルを知りましょう。',
    code: N3.code,
    html:
      J3_KINDS.map(function (k, i) {
        return I('itsv-p3-k' + i, 20 + (i % 2) * 228, 40 + Math.floor(i / 2) * 120, '<b class="itsv-jp">' + k[0] + '</b><b>' + k[1] + '</b><small>' + k[2] + '</small>', { w: 216, h: 104, cls: 'itsv-node ' + k[3] + ' hidden' });
      }).join('') +
      I('itsv-p3-jl', 20, 50, '日本', { w: 120, h: 34, cls: 'itsv-blab hidden' }) +
      I('itsv-p3-ul', 20, 130, '米国', { w: 120, h: 34, cls: 'itsv-blab hidden' }) +
      K.range(10).map(function (k) {
        return I('itsv-p3-j' + k, 150 + k * 31, 50, '', { w: 26, h: 34, cls: 'itsv-p3-dot ' + (k < J3_JPV ? 'blue' : 'green') + ' hidden' }) +
          I('itsv-p3-u' + k, 150 + k * 31, 130, '', { w: 26, h: 34, cls: 'itsv-p3-dot ' + (k < J3_USV ? 'blue' : 'green') + ' hidden' });
      }).join('') +
      I('itsv-p3-ill', 20, 190, '<span class="chip blue">ITベンダー勤務</span> <span class="chip green">ユーザー企業勤務</span> <small>イメージ図</small>', { w: 450, cls: 'itsv-p3-leg hidden' }) +
      ['エンジニア不足', 'DXとクラウドの需要', 'セキュリティ', 'デリバリーへのAI活用', '内製化支援'].map(function (t, k) {
        return I('itsv-p3-f' + k, 20 + (k % 2) * 228, 40 + Math.floor(k / 2) * 74, '<b>' + t + '</b>', { w: 216, h: 60, cls: 'itsv-node ' + ['red', 'blue', 'amber', 'purple', 'green'][k] + ' hidden' });
      }).join('') +
      I('itsv-p3-lc', 20, 36, 'Aiko Moriのキャリア · 1人月あたりの請求単価（例示）', { w: 450, cls: 'itsv-cap hidden' }) +
      J3_LAD.map(function (r, k) {
        var y = 70 + k * 52;
        return I('itsv-p3-l' + k, 10, y, '<b>' + r[0] + '</b> <small>' + r[1] + '</small>', { w: 160, h: 42, cls: 'itsv-blab itsv-p3-lab hidden' }) +
          I('itsv-p3-b' + k, 180, y, '', { w: 60, h: 42, cls: 'itsv-bar blue hidden' });
      }).join('') +
      ['要件定義と顧客との対話', 'クラウド', 'データとAI', 'プロジェクト管理', 'ビジネス日本語'].map(function (t, k) {
        return I('itsv-p3-s' + k, 20 + (k % 2) * 228, 40 + Math.floor(k / 2) * 74, '<b>' + t + '</b>', { w: 216, h: 60, cls: 'itsv-node green hidden' });
      }).join('') +
      I('itsv-p3-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-p3-moral', 0, 404, 800, '上流へ：顧客は何を作るかを決める人に最も多く払う'),
    steps: [
      st3({ line: N3.at('h', 'k1', 'k2'), say: '日本のSIerにはいくつかの種類があります。<b>メーカー系</b> はコンピュータメーカーから生まれ、<b>ユーザー系</b> は大手ユーザー企業の情報システム部門から始まりました。',
        on: J3_K.slice(0, 2),
        side: ['SIerの種類', 'メーカー系：公共や大企業の大規模システム。', 'ユーザー系：仕事の多くは親会社グループ（金融、商社、製造）から来る。'] }),
      st3({ line: N3.at('k3', 'k4'), say: '<b>独立系</b> は親会社グループを持たず、<b>外資系</b> やコンサルティング会社はグローバルな手法を持ち込み、戦略から始めることが多いです。',
        on: J3_K,
        side: ['その他の種類', '独立系は大企業から、階層の中の小さなパートナーまでさまざま。', 'ベトナムやインドなどのオフショアベンダーも日本の顧客を支えています。'] }),
      st3({ line: N3.at('h2', 'e1', 'e2'), say: '日本では <b>ITエンジニアの多くがITベンダーで働いており</b>、システムを使う企業ではありません。米国はその逆です。',
        on: J3_JP.concat(J3_US, ['itsv-p3-jl', 'itsv-p3-ul', 'itsv-p3-ill']),
        side: ['なぜ重要か', '日本のユーザー企業はシステムの仕事の大半をSIerに頼っている。', 'だからSIerと人月モデルがこれほど大きくなった。', '政府系の調査（IPA）は長年この違いを示してきた。'] }),
      st3({ line: N3.at('h3', 'f1', 'f2'), say: '市場を変える力：経済産業省が2030年に予測する <b>エンジニア不足</b>、DXとクラウドの需要、セキュリティ、AI、そして顧客の内製化。',
        on: J3_F,
        side: ['市場を動かす力', '需要が高いので、希少なスキルの単価は上がる。', '内製化：SIerはフル開発だけでなく、コーチングや共同開発を売る。'] }),
      st3({ line: N3.at('h4', 'c1'), say: fm('典型的なはしご：<b>PG → SE → PL → PM</b>。Aiko Mori（架空）のキャリアでは、請求単価はプログラマーからコンサルタントまでで約 {0} 倍になります。', J3_X),
        run: function (a) { a.show(j3Ladder(a, 5, [])); },
        side: ['はしご', 'PGはコードを書き、SEは設計し、PLはチームを率い、PMはプロジェクトに責任を持つ。', '単価は例示で、市場調査ではありません。'] }),
      st3({ line: N3.at('c2'), say: 'バイリンガルのエンジニアにとって <b>ブリッジSE</b> は有力な道です。オフショアのPMやコンサルタントの役割につながります。',
        run: function (a) { a.show(j3Ladder(a, 5, [1, 3])); },
        side: ['ブリッジSEの道', '設計の知識 + 2つの言語 + 双方からの信頼。', 'ブリッジSEからオフショアPL、そして混成チームのPMへ。'] }),
      st3({ line: N3.at('h5', 's1', 's2'), say: '最も稼げるスキルは <b>上流</b> にあります：要件定義と顧客との対話、そしてクラウド、データ、AI、プロジェクト管理。',
        on: J3_SK.slice(0, 4),
        side: ['稼げるスキル', '顧客は何を作るかを決める人に最も多く払う。', '技術の深さとビジネスの理解を兼ね備えた人は少ない。'] }),
      st3({ line: N3.at('s3'), say: '顧客と接する役割では <b>ビジネス日本語</b> が重要です。多くはJLPT N2以上に加え、敬語と文書作成のスキルを求めます。',
        on: J3_SK.concat(['itsv-p3-moral']),
        side: ['言語', '会議、議事録、設計書はほとんど日本語。', 'このサイトのJLPTコースと日本語トラックが役立ちます。'] })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'its-case-bid': {
      facts: [
        ['RFP（提案依頼書）', '顧客の提案依頼：ニーズ、制約、予算の幅、評価方法'],
        ['入札／辞退の判断', 'そもそもRFPに応えるかどうかの判断'],
        ['多段階契約', '多段階契約：工程ごとに別の契約にし、スコープがわかった時点でそれぞれ価格をつける'],
        ['契約総額（TCV）', '保守を含むすべての段階の合計金額'],
        ['加重評価', '顧客は複数の評価項目でそれぞれ重みをつけて提案を採点する']
      ],
      pitfalls: [
        '競合に勝つため価格を下げ、実現不可能な固定価格を背負い込むこと。',
        '何が不明確かを言わずに、RFPの全項目に答えること。',
        '自社の進め方を説明せず、競合を批判すること。'
      ],
      uses: [
        '契約形態の異なる段階に分けて提案を組み立てる。',
        '段階的な価格がなぜ顧客にとって安全かを説明する。',
        '最初から保守を入札価格に織り込む。'
      ],
      interview: [
        { q: '競合が15%安く入札しています。どうしますか？', a: '自社の見積と前提を確認し、それが正しければ、不明確なスコープに固定価格をつけるリスクを説明し、価格を合わせる代わりに多段階契約を提案します。' },
        { q: 'なぜ要件定義を準委任で提案するのですか？', a: '成果がまだわからないので、丁寧な作業に対して払うのが公正です。スコープが明確になれば開発は固定価格にします。' }
      ]
    },
    'its-case-red-project': {
      facts: [
        ['不具合曲線', '週あたりに見つかった不具合。テスト工程中に増え、ピークを迎え、減るのが正常'],
        ['トリアージ', '寄せられた項目を不具合、質問、重複、変更に仕分けること'],
        ['根本原因分析', '不具合を、それを生んだ工程ややり方までさかのぼること'],
        ['品質ゲート', '次の工程に入る前に作業が満たすべき基準'],
        ['再予測', '実際の進捗にもとづく、完了までのコストの新しい見積']
      ],
      pitfalls: [
        '遅れているプロジェクトに一度に大勢を投入すること（さらに遅れることが多い）。',
        '原因を直さずに不具合だけを直すこと。',
        '顧客からの報告をすべて無償で直すべき不具合として扱うこと。'
      ],
      uses: [
        '運営委員会向けのリカバリー計画。',
        'テスト中に見つかった要望の変更要求。',
        '次の契約でのパートナーの品質ゲート。'
      ],
      interview: [
        { q: '結合テストで不具合が増え続けるプロジェクトを引き継ぎました。最初の1週間で何をしますか？', a: '本当の数字をつかみ、再予測し、未解決項目をトリアージし、根本原因を見つけ、早めに顧客とリカバリー計画を共有します。' },
        { q: '変更要求は赤字プロジェクトをどう助けますか？', a: '無償の新しいスコープを有償の作業に変え、期間とコストの判断に顧客を巻き込みます。' }
      ]
    },
    'its-japan-market': {
      facts: [
        ['メーカー系 · ユーザー系 · 独立系', 'メーカー系 · ユーザー系 · 独立系のSIer'],
        ['SIer', '顧客のためにシステムを構築・運用するシステムインテグレーターを指す日本の用語'],
        ['PG · SE · PL · PM', 'プログラマー · システムエンジニア · プロジェクトリーダー · プロジェクトマネージャー'],
        ['ブリッジSE', '日本チームとオフショアチームをつなぐブリッジSE'],
        ['内製化', '顧客が開発を社内に取り込むこと。SIerはコーチングや共同開発で支援する']
      ],
      pitfalls: [
        '上流の経験がないまま下位階層のコーディング役に留まること。',
        '顧客と接するキャリアで、ビジネス日本語と文書スキルを軽視すること。',
        '階層の中の位置ではなく、名前だけで就職先を選ぶこと。'
      ],
      uses: [
        'SEからPLやブリッジSEへのキャリアを計画する。',
        '顧客と階層の位置をもとに、入るSIerを選ぶ。',
        '海外のチームに日本のIT市場を説明する。'
      ],
      interview: [
        { q: '日本ではなぜSIerがこれほど大きいのですか？', a: 'ITエンジニアの多くがユーザー企業ではなくベンダーで働いているため、ユーザーはシステムの仕事をSIerから、多くは人月で買うからです。' },
        { q: 'エンジニアの価値を最も早く高めるスキルは？', a: '上流スキル（要件定義、顧客とのコミュニケーション）、クラウドとデータ、プロジェクト管理、そして多くの役割ではビジネスレベルの日本語です。' }
      ]
    }
  });
})();
