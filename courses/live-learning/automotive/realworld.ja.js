/* Automotive track — Real world (level 'pro'): an incident, a client project and the Japan market.
 * A chip shortage and the allocation decision; a warranty analytics project at a Tier 1 in Japan;
 * how the Japan market works and what a newcomer must get right.
 * Same conventions as core.js: helpers from window.AUTV (core.js loads first), notes lines found by exact
 * text, every step paints its full end state, numbers from fixed data with checks that throw.
 * CSS: shared aut-* classes in core.css; this level's classes aur*- in realworld.css.
 * People, companies and figures are fictional examples (Hoshizora Motors, Kumo Seats, Kitaura
 * Semiconductor and Nordvik are not real companies); market sizes are rounded, illustrative values. */
(function () {
  'use strict';
  var AUTV = window.AUTV;
  var yen = AUTV.yen, big = AUTV.big, num = AUTV.num, pct = AUTV.pct, tone = AUTV.tone, bar = AUTV.bar, svg = AUTV.svg;
  var S = [];

  /* ======================= 1. Incident: A Chip Shortage ======================= */
  (function () {
    var L = [
      '# インシデント：半導体不足',
      'Tier 2 の半導体メーカー Kitaura Semiconductor で火災',
      '',
      '# 影響',
      '- 1種類のマイコンが3モデルすべての ECU に入っている',
      '- 必要量は週10,000個、8週間の供給は6,000個',
      '- パイプライン上の半導体で2週間はもつ',
      '',
      '# 半導体を誰に回すか？（週あたり利益）',
      '- A：全モデルを60%に削減：11.64億円',
      '- B：利益率優先、軽自動車なし：15億円',
      '- C：利益率優先、ただし販売済みの軽自動車を週400台確保：14.44億円',
      '- 決定：C。顧客と販売店への約束を守るため',
      '',
      '# 復旧',
      '- 第2の半導体調達先を認定：10週間',
      '- ECU なしで車を作って置いておき、後で取り付ける',
      '',
      '# 教訓',
      '- 重要部品を Tier 3 までマッピングする',
      '- 単一調達の半導体は安全在庫を持つ',
      '',
      '# まとめ',
      '- 不足時は、数字と約束の両方を見ながら素早く決める'
    ];
    var at = AUTV.finder(L, 'aut-chip-shortage');
    var M = [['Sora SUV', 320000, 3000], ['Breeze', 180000, 5000], ['Mame 軽', 40000, 2000]];
    var NEED = 0; M.forEach(function (m) { NEED += m[2]; });
    var SUPPLY = 6000, WEEKS = 8;
    var OPT = [['A · 全車60%', [1800, 3000, 1200]], ['B · 利益率優先', [3000, 3000, 0]], ['C · 利益率 + 販売済み軽', [3000, 2600, 400]]];
    var PROF = OPT.map(function (o) { return o[1].reduce(function (s, n, i) { return s + n * M[i][1]; }, 0); });
    OPT.forEach(function (o) { if (o[1].reduce(function (s, n) { return s + n; }, 0) !== SUPPLY) throw new Error('aut-chip-shortage: data drifted'); });
    if (NEED !== 10000 || PROF[0] !== 1164e6 || PROF[1] !== 1500e6 || PROF[2] !== 1444e6) throw new Error('aut-chip-shortage: data drifted');
    var R = AUTV.reg();
    var html = R.card('aur1-inc', 16, 14, 372, 'インシデント：半導体供給',
      R.row('aur1-i0', '週あたり必要数', 'aur1-iv0') + R.row('aur1-i1', '週あたり供給', 'aur1-iv1', 'aut-bad') +
      R.row('aur1-i2', '不足期間', 'aur1-iv2') + R.row('aur1-i3', 'パイプライン在庫', 'aur1-iv3'), 'red');
    html += R.card('aur1-mod', 404, 14, 380, 'この半導体を使うモデル',
      '<div class="aut-row aut-key"><i>モデル</i><b>1台利益 · 台/週</b></div>' +
      M.map(function (m, k) { return R.row('aur1-m' + k, m[0], 'aur1-mv' + k); }).join(''), 'gray');
    html += R.card('aur1-opt', 16, 196, 470, '6,000個を誰に回す？週あたり利益',
      OPT.map(function (o, k) { return R.part('aur1-o' + k, bar('aur1-ob' + k, o[0], k === 2 ? 'green' : 'blue', 150, 70)); }).join('') +
      R.part('aur1-dec', '<div class="aut-cap">C：販売済みの軽を確保。B より週 ' + big(PROF[1] - PROF[2]) + ' 少ない</div>'), 'gray');
    html += R.card('aur1-rec', 502, 196, 282, '復旧と教訓',
      '<div class="aut-chips">' + R.part('aur1-r0', '第2調達先：10週間', 'chip blue') + R.part('aur1-r1', 'ECU なしで生産、後で取付', 'chip amber') +
      R.part('aur1-r2', 'Tier 3 まで部品をマッピング', 'chip green') + R.part('aur1-r3', '単一調達品の安全在庫', 'chip green') + '</div>', 'blue');
    html += R.moral('aur1-moral', '不足時は、数字と約束の両方を見ながら素早く決める');

    S.push(AUTV.lesson({
      level: 'pro', id: 'aut-chip-shortage', title: 'インシデント：半導体不足', pillar: 'インシデント', file: 'chip-incident.md',
      tag: 'Tier 2 の半導体メーカーの火災が<b>配分の決定</b>を迫ります：利益、約束、復旧を数字で考えます。',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# インシデント：半導体不足', 'Tier 2 の半導体メーカー Kitaura Semiconductor で火災'),
          say: '月曜7時：架空の Tier 2 半導体メーカー Kitaura Semiconductor で<b>火災</b>。Hoshizora は直接の契約はありませんが、その Tier 1 たちは取引しています。' },
        { at: at('# 影響', '- 1種類のマイコンが3モデルすべての ECU に入っている', '- 必要量は週10,000個、8週間の供給は6,000個'),
          say: 'その工場の<b>マイコン</b>1種類が3モデルすべての ECU に入っています。Hoshizora は週10,000個必要ですが、8週間は<b>6,000個</b>しか手に入りません。', wait: 4400 },
        { at: at('- パイプライン上の半導体で2週間はもつ'),
          say: 'Tier 1 の手元と輸送中の半導体で約<b>2週間</b>はもちます。決定はラインが止まってからではなく、今しなければなりません。' },
        { at: at('# 半導体を誰に回すか？（週あたり利益）'),
          say: 'どのモデルも1台に1個必要です。1台の利益は大きく違います：Sora SUV <b>320,000円</b>、Breeze 180,000円、軽自動車 Mame 40,000円。', wait: 4200 },
        { at: at('- A：全モデルを60%に削減：11.64億円'),
          say: '案 A：全モデルを60%に削減。単純で公平に見えます：週<b>11.64億円</b>の利益。' },
        { at: at('- B：利益率優先、軽自動車なし：15億円'),
          say: '案 B：利益率の高い順に半導体を回す。週<b>15億円</b>ですが、軽自動車はゼロ：すでに契約した顧客は2か月待つことになります。', wait: 4200 },
        { at: at('- C：利益率優先、ただし販売済みの軽自動車を週400台確保：14.44億円', '- 決定：C。顧客と販売店への約束を守るため'),
          say: '案 C は、すでに販売済みの軽自動車を週400台確保します。<b>14.44億円</b>で B よりわずか5,600万円少なく、約束も守れます。取締役会は C を選びます。', wait: 4600 },
        { at: at('# 復旧', '- 第2の半導体調達先を認定：10週間', '- ECU なしで車を作って置いておき、後で取り付ける'),
          say: '復旧：<b>第2の半導体調達先</b>を認定し（約10週間の試験）、一部の車は ECU なしで作って置いておき、半導体が届いたら取り付けます。', wait: 4400 },
        { at: at('# 教訓', '- 重要部品を Tier 3 までマッピングする', '- 単一調達の半導体は安全在庫を持つ'),
          say: '教訓：危機の前に<b>重要部品を Tier 3 までマッピング</b>し、調達先が1社しかない半導体は安全在庫を持つこと。', wait: 4000 },
        { at: at('# まとめ', '- 不足時は、数字と約束の両方を見ながら素早く決める'),
          say: 'まとめ：不足時は、数字と顧客への約束の両方を見ながら<b>素早く決める</b>こと。' }
      ],
      render: function (a, k) {
        var v = ['aur1-inc aur1-i0'];
        if (k >= 1) v.push('aur1-i1 aur1-i2');
        if (k >= 2) v.push('aur1-i3');
        if (k >= 3) v.push('aur1-mod aur1-m0 aur1-m1 aur1-m2');
        if (k >= 4) v.push('aur1-opt aur1-o0');
        if (k >= 5) v.push('aur1-o1');
        if (k >= 6) v.push('aur1-o2 aur1-dec');
        if (k >= 7) v.push('aur1-rec aur1-r0 aur1-r1');
        if (k >= 8) v.push('aur1-r2 aur1-r3');
        if (k === 9) v.push('aur1-moral');
        a.text('aur1-iv0', num(NEED)); a.text('aur1-iv1', num(SUPPLY)); a.text('aur1-iv2', WEEKS + '週間'); a.text('aur1-iv3', '2週間');
        M.forEach(function (m, i) { a.text('aur1-mv' + i, yen(m[1]) + ' · ' + num(m[2])); });
        PROF.forEach(function (p, i) {
          a.css('aur1-ob' + i + '-f', 'width', pct(p, PROF[1], 1));
          a.text('aur1-ob' + i + '-v', AUTV.ja ? big(p) : '¥' + (+(p / 1e9).toFixed(3)) + 'bn');
          tone(a, 'aur1-ob' + i + '-f', k >= 6 && i === 2 ? 'green' : k === 5 && i === 1 ? 'amber' : 'blue');
        });
        tone(a, 'aur1-inc', k >= 7 ? 'amber' : 'red');
        return v;
      }
    }));
  })();

  /* ======================= 2. Client Project: Warranty Analytics ======================= */
  (function () {
    var L = [
      '# クライアント案件：保証データ分析',
      '愛知の Tier 1、Kumo Seats。自動車メーカーがシートの保証費用を請求してくる',
      '- チャージバック：年12億円、しかも増加中',
      '',
      '# 現状',
      '- 請求は OEM のポータル、ロットは品質システム、分析は Excel',
      '- 請求パターンの原因特定に約90日かかる',
      '',
      '# 計画：24週間',
      '- 調査 4 · データ基盤 8 · 早期警戒 8 · 展開 4',
      '- 進め方：ステアリング会議の前に根回し、予算は稟議',
      '- 資料は日本語と英語',
      '',
      '# データからわかったこと',
      '- VIN とシートのシリアルで請求を生産ロットに結合',
      '- シートヒーターの不具合：70%が1社のヒーターマットから',
      '- 早期警戒：1,000台あたり請求が上限を超えたら → アラート',
      '- 原因特定の時間：90日 → 30日',
      '',
      '# 成果',
      '- チャージバック25%減：年3億円',
      '- プロジェクト費用1.5億円：6か月で回収',
      '',
      '# まとめ',
      '- データをロットに結びつけ、共有方法を合意し、早く動く'
    ];
    var at = AUTV.finder(L, 'aut-client-warranty');
    var CB = 1.2e9, SAVE = CB * 0.25, COST = 150e6, PAYBACK = COST / SAVE * 12;
    var PH = [['調査', 4, 'gray'], ['データ基盤', 8, 'blue'], ['早期警戒', 8, 'purple'], ['展開', 4, 'green']];
    var WEEKS = 0, START = []; PH.forEach(function (p) { START.push(WEEKS); WEEKS += p[1]; });
    if (SAVE !== 300e6 || PAYBACK !== 6 || WEEKS !== 24) throw new Error('aut-client-warranty: data drifted');
    var R = AUTV.reg();
    var html = R.card('aur2-cl', 16, 14, 372, 'クライアント：Kumo Seats（Tier 1）',
      '<div class="aut-row aut-bad"><i>保証チャージバック</i><b>' + big(CB) + ' ／年</b></div>' +
      R.part('aur2-as', '<div class="aut-chips"><span class="chip gray">OEM 請求ポータル</span><span class="chip gray">品質システム</span><span class="chip gray">Excel</span></div>' +
        '<div class="aut-row"><i>原因特定までの時間</i><b id="aur2-ttv"></b></div>'), 'red');
    html += R.card('aur2-plan', 404, 14, 380, '計画： ' + WEEKS + '週間',
      PH.map(function (p, k) {
        return '<div class="aur2-row"><span>' + p[0] + '</span><div class="aur2-tr"><i class="aur2-seg ' + p[2] + '" style="left:' + pct(START[k], WEEKS, 2) +
          ';width:' + pct(p[1], WEEKS, 2) + '"></i></div><b>' + p[1] + '週</b></div>';
      }).join(''), 'blue');
    html += R.card('aur2-jp', 404, 160, 380, '日本での仕事の進め方',
      '<div class="aut-chips"><span class="chip purple">根回し：会議の前に合意しておく</span><span class="chip purple">稟議：書面での承認</span><span class="chip blue">日本語 + 英語の資料</span></div>', 'purple');
    html += R.card('aur2-dt', 16, 160, 372, 'データからわかったこと',
      R.row('aur2-d0', '請求とロットを結合', 'aur2-dv0') +
      R.row('aur2-d1', '1社のマットによるヒーター不具合', 'aur2-dv1', 'aut-bad') +
      R.row('aur2-d2', '早期警戒アラート', 'aur2-dv2'), 'amber');
    html += R.card('aur2-res', 16, 290, 372, '成果',
      R.row('aur2-r0', '削減したチャージバック', 'aur2-rv0', 'aut-good') + R.row('aur2-r1', '費用 · 回収期間', 'aur2-rv1', 'aut-key'), 'green');
    html += R.moral('aur2-moral', 'データをロットに結びつけ、共有方法を合意し、早く動く');

    S.push(AUTV.lesson({
      level: 'pro', id: 'aut-client-warranty', title: 'クライアント案件：保証データ分析', pillar: 'クライアント案件', file: 'client-project.md',
      tag: 'ある Tier 1 が、請求を生産ロットに結びつけて保証の<b>チャージバック</b>を減らします。進め方は日本流です。',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# クライアント案件：保証データ分析', '愛知の Tier 1、Kumo Seats。自動車メーカーがシートの保証費用を請求してくる', '- チャージバック：年12億円、しかも増加中'),
          say: 'クライアントは架空の愛知の Tier 1、Kumo Seats。保証期間中にシートが故障すると、自動車メーカーがその費用を<b>チャージバック</b>してきます：年<b>12億円</b>、しかも増加中です。', wait: 4400 },
        { at: at('# 現状', '- 請求は OEM のポータル、ロットは品質システム、分析は Excel', '- 請求パターンの原因特定に約90日かかる'),
          say: '現在、請求は各 OEM のポータルに、ロット情報は品質システムにあり、分析は Excel です。パターンの原因を見つけるのに約<b>90日</b>かかります。', wait: 4400 },
        { at: at('# 計画：24週間', '- 調査 4 · データ基盤 8 · 早期警戒 8 · 展開 4'),
          say: '計画は4段階で<b>24週間</b>。調査、小さなデータ基盤、早期警戒モデル、そして全工場への展開です。' },
        { at: at('- 進め方：ステアリング会議の前に根回し、予算は稟議', '- 資料は日本語と英語'),
          say: '日本では決定は会議の前に準備されます：<b>根回し</b>、つまり関係者一人ひとりとの個別の話し合いです。予算は<b>稟議</b>、印鑑をもらうために回覧する書面の承認を通します。', wait: 4600 },
        { at: at('# データからわかったこと', '- VIN とシートのシリアルで請求を生産ロットに結合'),
          say: 'チームは VIN とシートのシリアル番号を使い、各請求をシートの<b>生産ロット</b>に結びつけます。' },
        { at: at('- シートヒーターの不具合：70%が1社のヒーターマットから'),
          say: 'パターンが現れます：シートヒーターの不具合の<b>70%</b>が、ある下位サプライヤーのヒーターマット、それも2か月分の生産からでした。' },
        { at: at('- 早期警戒：1,000台あたり請求が上限を超えたら → アラート', '- 原因特定の時間：90日 → 30日'),
          say: '<b>早期警戒</b>ルールは、シート1,000台あたりの請求が上限を超えるとアラートを出します。原因特定までの時間は90日から<b>30日</b>に縮みます。', wait: 4200 },
        { at: at('# 成果', '- チャージバック25%減：年3億円'),
          say: '早く直せば市場に出る不良シートが減ります：チャージバックは<b>25%</b>減、年3億円です。' },
        { at: at('- プロジェクト費用1.5億円：6か月で回収'),
          say: 'プロジェクト費用は1.5億円なので、<b>6か月</b>で回収しました。Kumo は他の製品ラインでも同じことを求めています。' },
        { at: at('# まとめ', '- データをロットに結びつけ、共有方法を合意し、早く動く'),
          say: 'まとめ：<b>データをロットに結びつけ</b>、データの共有方法を自動車メーカーと合意し、早く動くこと。' }
      ],
      render: function (a, k) {
        var v = ['aur2-cl'];
        if (k >= 1) v.push('aur2-as');
        if (k >= 2) v.push('aur2-plan');
        if (k >= 3) v.push('aur2-jp');
        if (k >= 4) v.push('aur2-dt aur2-d0');
        if (k >= 5) v.push('aur2-d1');
        if (k >= 6) v.push('aur2-d2');
        if (k >= 7) v.push('aur2-res aur2-r0');
        if (k >= 8) v.push('aur2-r1');
        if (k === 9) v.push('aur2-moral');
        a.text('aur2-ttv', k >= 6 ? '90 → 30日' : '90日');
        a.text('aur2-dv0', 'VIN + シリアル');
        a.text('aur2-dv1', '70%');
        a.text('aur2-dv2', '1,000台あたり > 上限');
        a.text('aur2-rv0', big(SAVE) + ' ／年');
        a.text('aur2-rv1', big(COST) + ' · ' + PAYBACK + 'か月');
        return v;
      }
    }));
  })();

  /* ======================= 3. The Japan Market ======================= */
  (function () {
    var L = [
      '# 日本市場',
      '欧州の EV メーカー Nordvik が日本参入を計画している',
      '',
      '# 規模と構成',
      '- 新車販売は年約450万台（概数）',
      '- 軽自動車：新車販売の3分の1超',
      '- ハイブリッドが非常に人気。BEV のシェアはまだ小さい',
      '',
      '# 軽自動車',
      '- エンジン660 cc まで。全長3.4 m、全幅1.48 m、全高2.0 m 以下',
      '- 税金が安く、黄色いナンバープレート',
      '',
      '# 車検：保安基準の検査',
      '- 新車の乗用車：初回は3年後、その後2年ごと',
      '- 13年乗る車：車検6回、そのたびに整備工場へ',
      '',
      '# 系列と販売店',
      '- 各自動車メーカーを中心とした長期的なサプライヤー関係',
      '- 販売店は通常1ブランドを扱い、高いサービスが期待される',
      '',
      '# Nordvik が押さえるべきこと',
      '- 右ハンドル。タワー式駐車場に入る車幅',
      '- CHAdeMO 急速充電、日本語の取扱説明書、サービス網',
      '',
      '# まとめ',
      '- 日本は小さく信頼できる車と、長いサービス関係に報いる'
    ];
    var at = AUTV.finder(L, 'aut-japan-market'), JA = AUTV.ja;
    var YEARS = 13, FIRST = 3, EVERY = 2, SHAKEN = [];
    for (var y = FIRST; y <= YEARS; y += EVERY) SHAKEN.push(y);
    var MARKET = 4.5e6, KEI = 1.6e6;
    if (SHAKEN.length !== 6 || SHAKEN[5] !== 13 || KEI / MARKET <= 1 / 3) throw new Error('aut-japan-market: data drifted');
    var R = AUTV.reg();
    var html = R.card('aur3-mk', 16, 14, 372, '年間新車販売（概数、例示）',
      '<div class="aut-stack"><i class="amber" id="aur3-s0"></i><i class="blue" id="aur3-s1"></i></div>' +
      '<div class="aut1-legend"><span>' + AUTV.sq('amber') + '軽自動車（3分の1超）</span><span>' + AUTV.sq('blue') + 'その他の乗用車・トラック</span></div>' +
      R.row('aur3-m0', '合計', 'aur3-mv0', 'aut-key') +
      R.part('aur3-pw', '<div class="aut-chips"><span class="chip green">ハイブリッド：非常に人気</span><span class="chip gray">BEV：シェアは小さい</span></div>'), 'gray');
    html += R.card('aur3-kei', 404, 14, 380, '軽自動車の規格',
      '<div class="aur3-dim"><span>660 cc</span><span>3.4 m</span><span>1.48 m</span><span>2.0 m</span></div>' +
      '<div class="aur3-dl"><span>排気量</span><span>全長</span><span>全幅</span><span>全高</span></div>' +
      R.part('aur3-kp', '<div class="aut-chips"><span class="chip amber">税金が安い</span><span class="chip amber">黄色ナンバー</span></div>'), 'amber');
    html += R.card('aur3-sk', 16, 196, 372, '13年間の車検',
      '<div class="aur3-yrs">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(function (n) {
        return '<span class="' + (SHAKEN.indexOf(n) >= 0 ? 'on' : '') + '">' + n + '</span>';
      }).join('') + '</div>' +
      '<div class="aut-row aut-key"><i>車検</i><b>' + SHAKEN.length + '回</b></div>', 'green');
    html += R.card('aur3-ke', 16, 300, 372, '系列と販売店',
      '<div class="aut-chips"><span class="chip purple">長期のサプライヤー関係</span><span class="chip purple">1販売店1ブランド</span><span class="chip purple">高いサービス</span></div>', 'purple');
    html += R.card('aur3-nv', 404, 166, 380, 'Nordvik の参入チェックリスト',
      '<div class="aut-chips"><span class="chip blue">右ハンドル</span><span class="chip blue">タワー駐車場に入る</span>' +
      '<span class="chip blue">CHAdeMO 充電</span><span class="chip blue">日本語の説明書</span><span class="chip blue">サービス網</span></div>', 'blue');
    html += R.moral('aur3-moral', '日本は小さく信頼できる車と、長いサービス関係に報いる');

    S.push(AUTV.lesson({
      level: 'pro', id: 'aut-japan-market', title: '日本市場', pillar: '日本', file: 'japan-market.md',
      tag: '日本には独自のルールがあります：<b>軽自動車</b>、<b>車検</b>、系列、そして忠実な販売店。',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# 日本市場', '欧州の EV メーカー Nordvik が日本参入を計画している'),
          say: '架空の欧州 EV メーカー Nordvik が、参入前に<b>日本市場</b>について説明してほしいと依頼してきました。' },
        { at: at('# 規模と構成', '- 新車販売は年約450万台（概数）'),
          say: '日本の新車販売は年約<b>450万台</b>（概数）で、大半は日本のメーカーです。' },
        { at: at('- 軽自動車：新車販売の3分の1超'),
          say: '独自の規格を持つ小さな車、<b>軽自動車</b>が新車販売の<b>3分の1超</b>を占めます。' },
        { at: at('# 軽自動車', '- エンジン660 cc まで。全長3.4 m、全幅1.48 m、全高2.0 m 以下', '- 税金が安く、黄色いナンバープレート'),
          say: '軽自動車はエンジンが<b>660 cc</b> 以下、全長3.4 m、全幅1.48 m、全高2.0 m 以下です。その代わり税金が安く、ナンバープレートは黄色です。', wait: 4600 },
        { at: at('- ハイブリッドが非常に人気。BEV のシェアはまだ小さい'),
          say: 'パワートレイン別では<b>ハイブリッド</b>が非常に人気で、BEV のシェアはまだ小さいままです。Nordvik は EV しか売らないので、ニッチから始めることになります。', wait: 4200 },
        { at: at('# 車検：保安基準の検査', '- 新車の乗用車：初回は3年後、その後2年ごと', '- 13年乗る車：車検6回、そのたびに整備工場へ'),
          say: '<b>車検</b>は保安基準の検査です：新車の乗用車は初回が3年後、その後2年ごと。13年乗る車は<b>整備工場へ6回</b>行きます。', wait: 4600 },
        { at: at('# 系列と販売店', '- 各自動車メーカーを中心とした長期的なサプライヤー関係', '- 販売店は通常1ブランドを扱い、高いサービスが期待される'),
          say: '<b>系列</b>：各メーカーを中心とした長期的なサプライヤー関係。販売店は通常1ブランドを扱い、顧客は非常に高いサービスを期待します。', wait: 4200 },
        { at: at('# Nordvik が押さえるべきこと', '- 右ハンドル。タワー式駐車場に入る車幅'),
          say: '日本は左側通行なので<b>右ハンドル</b>が必要です。都市の駐車場の多くは車幅制限の厳しい機械式タワーです。', wait: 4000 },
        { at: at('- CHAdeMO 急速充電、日本語の取扱説明書、サービス網'),
          say: '日本の急速充電器は <b>CHAdeMO</b> を使います。取扱説明書、アプリ、サポートは日本語が必要で、車検に対応できるサービス網も要ります。' },
        { at: at('# まとめ', '- 日本は小さく信頼できる車と、長いサービス関係に報いる'),
          say: 'まとめ：日本は<b>小さく信頼できる車</b>と長いサービス関係に報います。新規参入者は両方を計画しなければなりません。' }
      ],
      render: function (a, k) {
        var v = [];
        if (k >= 1) v.push('aur3-mk aur3-m0');
        if (k >= 3) v.push('aur3-kei aur3-kp');
        if (k >= 4) v.push('aur3-pw');
        if (k >= 5) v.push('aur3-sk');
        if (k >= 6) v.push('aur3-ke');
        if (k >= 7) v.push('aur3-nv');
        if (k === 9) v.push('aur3-moral');
        a.css('aur3-s0', 'width', k >= 2 ? pct(KEI, MARKET, 2) : '0%');
        a.css('aur3-s1', 'width', k >= 2 ? pct(MARKET - KEI, MARKET, 2) : '100%');
        a.text('aur3-mv0', JA ? '約450万台' : '約450万台');
        return v;
      }
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aut-chip-shortage': {
      facts: [
        ['配分', '希少な部品をどのモデル・市場に回すかを決めること'],
        ['単一調達', '認定サプライヤーが1社しかない部品'],
        ['第2調達先', 'もう1社の認定サプライヤー。認定には数週間の試験がかかる'],
        ['欠品生産（build shy）', '欠品部品なしで車を作り、後から取り付けること'],
        ['多階層マッピング', '各部品の背後にどの Tier 2・Tier 3 サプライヤーがいるかを把握すること']
      ],
      pitfalls: [
        'ラインが止まるまで決定を待つ：パイプライン在庫だけが使える時間。',
        '利益だけを最適化し、すでに契約した顧客との約束を破る。',
        '素性の知れないブローカーから半導体を買う：偽造品と品質のリスク。'
      ],
      uses: [
        '供給、配分、顧客への連絡を毎日更新する対策本部。',
        'Tier 1 より下の部品をマッピングするサプライヤーリスクツール。',
        '重要な単一調達部品の安全在庫方針。'
      ],
      interview: [
        { q: '需要10,000個に対し6,000個しか手に入りません。どう配分しますか？', a: '半導体1個あたりの利益で順位を付け、そのうえで約束を守ります：販売済み注文、重要なフリート顧客、安全。ここでは案 C が販売済みの軽を守り、純粋な利益率優先と比べて週5,600万円の差にとどまります。' },
        { q: '契約のない Tier 2 の火災が、なぜ OEM を止めたのですか？', a: 'OEM は Tier 1 から ECU を買い、その ECU が Tier 2 の半導体に依存しているからです。リスクは OEM に見える契約の下に潜んでいます。' }
      ]
    },
    'aut-client-warranty': {
      facts: [
        ['チャージバック', '自動車メーカーが保証費用を、不具合の原因となったサプライヤーに請求すること'],
        ['ロットトレーサビリティ', '各部品を生産ロット、日付、ラインに紐づけること'],
        ['早期警戒', '請求の増加を、危機になる前に知らせるルールやモデル'],
        ['根回し', '会議の前に関係者一人ひとりと話し、決定を準備しておくこと'],
        ['稟議', '承認の印鑑をもらうために回覧する書面の提案']
      ],
      pitfalls: [
        'データを結合できる前にモデルから始める：作業の大半は請求とロットの紐づけ。',
        '根回しを省く：ステアリング会議で初めて計画を聞く人が出てしまう。',
        '使い方を合意せずに OEM の請求データを使う。'
      ],
      uses: [
        '部品・ロット別に1,000台あたり請求を追うサプライヤーの品質チーム。',
        '保証パターンについての OEM とサプライヤーの共同の問題解決。',
        'プロジェクト費用と年間削減額を比べる事業計画。'
      ],
      interview: [
        { q: 'チャージバックは年12億円で25%減りました。プロジェクト費用は1.5億円。回収期間は？', a: '25%は年3億円なので、1.5億円は6か月で回収できます。' },
        { q: '日本のクライアントでのステアリング会議をどう準備しますか？', a: 'まず主要な人に一人ずつ会い（根回し）、短い日本語と英語の要約を事前に送り、会議は驚かせる場ではなく確認する場として使います。' }
      ]
    },
    'aut-japan-market': {
      facts: [
        ['軽自動車', '660 cc 以下、3.4 × 1.48 × 2.0 m 以下。税金が安く、黄色ナンバー'],
        ['車検', '保安基準の検査：新車の乗用車は3年後、その後2年ごと'],
        ['系列', '中心となるメーカーと長期的な関係で結ばれた企業グループ'],
        ['CHAdeMO', '日本で開発された DC 急速充電規格'],
        ['国土交通省（MLIT）', '車両の認証とリコールを所管する省']
      ],
      pitfalls: [
        'タワー式駐車場や狭い道には幅が広すぎる車を持ち込む。',
        'アフターサービスを甘く見る：顧客は車検、整備、素早い部品供給を期待する。',
        '取扱説明書の翻訳が遅れる：日本語の資料とサポートは初日から期待される。'
      ],
      uses: [
        '海外の自動車・EV メーカーの市場参入計画。',
        '車検サイクルを軸にした販売網とサービスの計画。',
        '軽自動車とハイブリッド分野の商品企画。'
      ],
      interview: [
        { q: '13年乗る新車は車検を何回受けますか？', a: '6回：3、5、7、9、11、13年目です。それぞれが販売店にとって顧客をつなぎとめる機会です。' },
        { q: '軽自動車の条件は何ですか？', a: 'エンジンが660 cc 以下で、全長3.4 m、全幅1.48 m、全高2.0 m 以下であること。その代わり税金が安くなります。' }
      ]
    }
  });
})();
