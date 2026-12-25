/* Automotive track — Intermediate (level 'mid'): core processes, IT systems, data and KPIs.
 * Takt time and OEE on the line, order to delivery, the systems map (the track's sample architecture
 * diagram) and a plant KPI review with a Pareto drill-down.
 * Same conventions as core.js: helpers from window.AUTV (core.js loads first), notes lines found by exact
 * text, every step paints its full end state, numbers from fixed data with checks that throw.
 * CSS: shared aut-* classes in core.css; this level's classes aum-* in intermediate.css.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var AUTV = window.AUTV;
  var yen = AUTV.yen, big = AUTV.big, num = AUTV.num, pct = AUTV.pct, tone = AUTV.tone, bar = AUTV.bar, svg = AUTV.svg;
  var S = [];

  /* ======================= 1. Takt Time, Kanban and OEE ======================= */
  (function () {
    var L = [
      '# タクトタイム、かんばん、OEE',
      'Hoshizora 田原工場、最終組立ライン2',
      '',
      '# タクトタイム：需要のリズム',
      '- 2直 × 450分 = 1日900分',
      '- 需要：1日1,080台',
      '- タクト = 54,000秒 ÷ 1,080台 = 1台50秒',
      '',
      '# ラインバランシング',
      '- どの工程もタクト内に終わらなければならない',
      '- インパネ工程は56秒：6秒分の作業をシート工程へ移す',
      '',
      '# プッシュではなくプル',
      '- かんばん：空の箱がカードを送り、補充させる',
      '- アンドン：誰でも助けを呼び、ラインを止められる',
      '',
      '# OEE：ラインは本当はどれだけ動いているか',
      '- 稼働率：900分中810分稼働 = 90%',
      '- 性能：可能な972台中918台 = 94.4%',
      '- 品質：918台中900台が良品 = 98.0%',
      '- OEE = 90% × 94.4% × 98.0% = 83.3%。180台不足',
      '',
      '# まとめ',
      '- 需要のリズムで作り、あらゆるロスを見える化する'
    ];
    var at = AUTV.finder(L, 'aut-takt-oee');
    var PLAN_MIN = 2 * 450, DEMAND = 1080, TAKT = PLAN_MIN * 60 / DEMAND;
    var RUN_MIN = 810, MAXCARS = RUN_MIN * 60 / TAKT, BUILT = 918, GOOD = 900;
    var AV = RUN_MIN / PLAN_MIN, PE = BUILT / MAXCARS, QU = GOOD / BUILT, OEE = AV * PE * QU;
    var ST = [['ドア取り外し', 46], ['配線', 49], ['インパネ', 56], ['シート', 44], ['タイヤ', 48], ['最終検査', 47]];
    var ST2 = ST.map(function (s, k) { return k === 2 || k === 3 ? 50 : s[1]; });   /* Dashboard gives 6 s to Seats */
    if (TAKT !== 50 || MAXCARS !== 972 || Math.round(OEE * 1000) !== 833 || DEMAND - GOOD !== 180 ||
      Math.round(GOOD * TAKT / (PLAN_MIN * 60) * 1000) !== 833 || ST2.some(function (s) { return s > TAKT; })) throw new Error('aut-takt-oee: data drifted');
    var R = AUTV.reg();
    var html = R.card('aum1-takt', 16, 14, 250, 'タクトタイム、ライン2',
      R.row('aum1-r0', '計画時間', 'aum1-v0') + R.row('aum1-r1', '需要', 'aum1-v1') +
      R.row('aum1-r2', 'タクト', 'aum1-v2', 'aut-key'), 'blue');
    html += R.card('aum1-st', 282, 14, 502, '工程ごとの作業（秒）',
      ST.map(function (s, k) { return bar('aum1-b' + k, s[0], 'blue', 100, 52); }).join('') +
      '<div class="aut-cap" id="aum1-cap"></div>', 'gray');
    html += R.node('aum1-k0', 16, 218, 120, '部品置場', '箱を補充', 'gray');
    html += R.node('aum1-k1', 196, 218, 120, 'ラインサイド', '箱が空', 'blue');
    html += svg(R.w('aum1-kw', 'M138 244 L194 244', { cls: 'aut-blue' }));
    html += R.I('aum1-kc', 140, 290, 'かんばん', { cls: 'aut-tag amber' });
    html += R.card('aum1-and', 16, 300, 350, 'アンドン',
      '<div class="aut-txt" id="aum1-at"></div>', 'amber');
    html += R.card('aum1-oee', 392, 218, 392, 'OEE（1日）',
      R.row('aum1-o0', '稼働率', 'aum1-ov0') + R.row('aum1-o1', '性能', 'aum1-ov1') +
      R.row('aum1-o2', '品質', 'aum1-ov2') + R.row('aum1-o3', 'OEE', 'aum1-ov3', 'aut-key') +
      R.row('aum1-o4', '需要に対する不足台数', 'aum1-ov4', 'aut-bad'), 'purple');
    html += R.moral('aum1-moral', '需要のリズムで作り、あらゆるロスを見える化する');

    S.push(AUTV.lesson({
      level: 'mid', id: 'aut-takt-oee', title: 'タクトタイム、かんばん、OEE', pillar: '生産', file: 'assembly-line.md',
      tag: '組立ラインは需要の<b>タクト</b>で動き、<b>かんばん</b>で部品を引き、<b>OEE</b> でロスを測ります。',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# タクトタイム、かんばん、OEE', 'Hoshizora 田原工場、最終組立ライン2', '# タクトタイム：需要のリズム', '- 2直 × 450分 = 1日900分', '- 需要：1日1,080台'),
          say: 'Hoshizora 田原工場のライン2は<b>450分の2直</b>、1日900分稼働します。販売店の需要は1日<b>1,080台</b>です。' },
        { at: at('- タクト = 54,000秒 ÷ 1,080台 = 1台50秒'),
          say: '<b>タクトタイム</b>は需要のリズムです：54,000秒 ÷ 1,080台 = <b>50秒に1台</b>。どの工程も持ち時間は50秒です。' },
        { at: at('# ラインバランシング', '- どの工程もタクト内に終わらなければならない'),
          say: '各工程の作業時間を測ります。5つは50秒に収まりますが、<b>インパネ工程は56秒</b>。これではライン全体が遅くなります。' },
        { at: at('- インパネ工程は56秒：6秒分の作業をシート工程へ移す'),
          say: '<b>ラインバランシング</b>：インパネ工程の6秒分の作業（コネクター1つ）を、余裕のあるシート工程へ移します。これで全工程が収まります。', wait: 4000 },
        { at: at('# プッシュではなくプル', '- かんばん：空の箱がカードを送り、補充させる'),
          say: '部品は押し込むのではなく<b>引き取り</b>ます。ラインサイドの箱が空になると、その<b>かんばん</b>が部品置場に戻り、その箱だけが補充されます。', wait: 4000 },
        { at: at('- アンドン：誰でも助けを呼び、ラインを止められる'),
          say: '作業者が問題に気づいたら<b>アンドン</b>のひもを引きます。班長がすぐに来て、時間内に直せなければラインが止まります。不良を後工程に流しません。', wait: 4400 },
        { at: at('# OEE：ラインは本当はどれだけ動いているか', '- 稼働率：900分中810分稼働 = 90%'),
          say: '<b>OEE</b>（設備総合効率）は3つのロスを掛け合わせます。故障と段取り替えでラインが90分止まりました：<b>稼働率90%</b>。', wait: 4000 },
        { at: at('- 性能：可能な972台中918台 = 94.4%'),
          say: '810分を50秒で割ると972台が可能でしたが、チョコ停で<b>918</b>台にとどまりました：<b>性能94.4%</b>。' },
        { at: at('- 品質：918台中900台が良品 = 98.0%', '- OEE = 90% × 94.4% × 98.0% = 83.3%。180台不足'),
          say: '18台が手直しを要したので<b>品質は98.0%</b>。OEE = 90% × 94.4% × 98.0% = <b>83.3%</b>、工場は需要に180台足りません。', wait: 4400 },
        { at: at('# まとめ', '- 需要のリズムで作り、あらゆるロスを見える化する'),
          say: 'まとめ：<b>需要のリズムで作り</b>、あらゆるロスを見える化して直せるようにします。' }
      ],
      render: function (a, k) {
        var v = ['aum1-takt aum1-r0 aum1-r1'];
        if (k >= 1) v.push('aum1-r2');
        if (k >= 2) v.push('aum1-st');
        if (k >= 4) v.push('aum1-k0 aum1-k1 aum1-kw');
        if (k === 4) v.push('aum1-kc');
        if (k >= 5) v.push('aum1-and');
        if (k >= 6) v.push('aum1-oee aum1-o0');
        if (k >= 7) v.push('aum1-o1');
        if (k >= 8) v.push('aum1-o2 aum1-o3 aum1-o4');
        if (k === 9) v.push('aum1-moral');
        a.text('aum1-v0', num(PLAN_MIN) + '分');
        a.text('aum1-v1', num(DEMAND) + '台');
        a.text('aum1-v2', TAKT + '秒');
        var bal = k >= 3;
        ST.forEach(function (s, i) {
          var t = bal ? ST2[i] : s[1];
          a.css('aum1-b' + i + '-f', 'width', pct(t, 60, 1));
          a.text('aum1-b' + i + '-v', t + '秒');
          tone(a, 'aum1-b' + i + '-f', t > TAKT ? 'red' : (bal && (i === 2 || i === 3)) ? 'green' : 'blue');
          if (t > TAKT) a.add('aum1-b' + i, 'aut-hot'); else a.rm('aum1-b' + i, 'aut-hot');
        });
        a.text('aum1-cap', bal ? '全工程 ≤ タクト50秒' : 'タクト = 50秒、棒は60秒まで');
        a.text('aum1-at', k === 5 ? '<b>工程3がひもを引く。</b>班長が来る。時間内に直らなければ → ライン停止。' : '誰でもラインを止められる。問題は発生した場所で直す。');
        tone(a, 'aum1-and', k === 5 ? 'red' : 'amber');
        a.text('aum1-ov0', pct(AV, 1));
        a.text('aum1-ov1', pct(PE, 1, 1));
        a.text('aum1-ov2', (QU * 100).toFixed(1) + '%');
        a.text('aum1-ov3', pct(OEE, 1, 1));
        a.text('aum1-ov4', num(DEMAND - GOOD));
        if (k === 4) a.send('aum1-k1', 'aum1-k0', 'かんばん');
        return v;
      }
    }));
  })();

  /* ======================= 2. From Order to Delivery ======================= */
  (function () {
    var L = [
      '# 受注から納車まで',
      '顧客がサンルーフ付きの赤い Breeze を注文する',
      '',
      '# ステップ（日数）',
      '- オーダーバンク：生産枠を待つ、14日',
      '- 確定順序：サプライヤーに納入指示、3日',
      '- 生産：車体、塗装、組立、1日',
      '- トラックと船で輸送、5日',
      '- 販売店での準備と納車、2日',
      '- 合計：注文から鍵の受け渡しまで25日',
      '',
      '# 受注生産か見込み生産か？',
      '- 受注生産：希望どおりの車だが、顧客は待つ',
      '- 見込み生産：すぐ納車できるが、車が待ち、価値が下がる',
      '',
      '# 在庫日数',
      '- 販売店在庫6,000台 ÷ 1日の販売200台 = 30日',
      '- 在庫は1台1日あたり約1,000円かかる',
      '- 30日 × 1,000円 = 販売1台あたり30,000円',
      '',
      '# まとめ',
      '- 注文から鍵までの1日1日が、コストか失注になる'
    ];
    var at = AUTV.finder(L, 'aut-order-to-delivery');
    var PH = [['オーダーバンク', 14, 'gray'], ['確定順序', 3, 'amber'], ['生産', 1, 'blue'], ['輸送', 5, 'purple'], ['販売店準備', 2, 'green']];
    var TOTAL = 0, START = [];
    PH.forEach(function (p) { START.push(TOTAL); TOTAL += p[1]; });
    var STOCK = 6000, SALES = 200, DAYCOST = 1000, DOS = STOCK / SALES, PERCAR = DOS * DAYCOST;
    if (TOTAL !== 25 || DOS !== 30 || PERCAR !== 30000) throw new Error('aut-order-to-delivery: data drifted');
    var R = AUTV.reg();
    var html = R.card('aum2-g', 16, 14, 768, '1件の注文、日ごとに（0 → ' + TOTAL + ')',
      PH.map(function (p, k) {
        return R.part('aum2-p' + k, '<span>' + p[0] + '</span><div class="aum2-tr"><i class="aum2-seg ' + p[2] + '" style="left:' + pct(START[k], TOTAL, 2) +
          ';width:' + pct(p[1], TOTAL, 2) + '"></i></div><b>' + p[1] + (p[1] === 1 ? '日' : '日') + '</b>', 'aum2-row');
      }).join('') +
      R.row('aum2-tot', '注文から鍵まで', 'aum2-tv', 'aut-key'), 'gray');
    html += R.card('aum2-bto', 16, 232, 372, '受注生産か見込み生産か？',
      '<div class="aut-row aut-good"><i>受注生産</i><b>希望の車、待ち ' + TOTAL + ' days</b></div>' +
      '<div class="aut-row aut-bad"><i>見込み生産</i><b>即納、車が待つ</b></div>' +
      '<div class="aut-cap">most makers mix both</div>', 'blue');
    html += R.card('aum2-dos', 404, 232, 380, '販売店の在庫日数',
      R.row('aum2-d0', '在庫 ÷ 1日の販売', 'aum2-dv0') +
      R.row('aum2-d1', '1台1日あたりのコスト', 'aum2-dv1') +
      R.row('aum2-d2', '販売1台あたりの在庫コスト', 'aum2-dv2', 'aut-key'), 'amber');
    html += R.moral('aum2-moral', '注文から鍵までの1日1日が、コストか失注になる');

    S.push(AUTV.lesson({
      level: 'mid', id: 'aut-order-to-delivery', title: '受注から納車まで', pillar: 'オペレーション', file: 'order-to-delivery.md',
      tag: '注文は<b>オーダーバンク</b>、確定順序、ライン、物流を通ります。<b>在庫日数</b>が待つことのコストを示します。',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# 受注から納車まで', '顧客がサンルーフ付きの赤い Breeze を注文する'),
          say: 'Hoshizora Minato の顧客が<b>サンルーフ付きの赤い Breeze</b> を注文しました。鍵を受け取るまでに何が起こるでしょう？' },
        { at: at('# ステップ（日数）', '- オーダーバンク：生産枠を待つ、14日'),
          say: '注文は<b>オーダーバンク</b>に入ります。生産計画が能力と部品に合う生産枠を割り当てます：ここでは<b>14日</b>先です。', wait: 4000 },
        { at: at('- 確定順序：サプライヤーに納入指示、3日'),
          say: '生産の3日前に順序が<b>確定</b>します。サプライヤーに納入指示が届き、赤いシートとサンルーフが組立順に届きます。', wait: 4000 },
        { at: at('- 生産：車体、塗装、組立、1日'),
          say: '車そのものは約<b>1日</b>でできます：車体工場、塗装工場、そして最終組立と検査。' },
        { at: at('- トラックと船で輸送、5日'),
          say: '出荷物流：トラックと内航船で販売店の地域へ、<b>5日</b>。' },
        { at: at('- 販売店での準備と納車、2日', '- 合計：注文から鍵の受け渡しまで25日'),
          say: '販売店が清掃、点検、登録を行います：2日。合計<b>25日</b>、うち生産はたった1日です。', wait: 4000 },
        { at: at('# 受注生産か見込み生産か？', '- 受注生産：希望どおりの車だが、顧客は待つ', '- 見込み生産：すぐ納車できるが、車が待ち、価値が下がる'),
          say: '<b>受注生産</b>なら希望どおりの車ですが、顧客は待ちます。<b>見込み生産</b>なら今日鍵を渡せますが、車は置き場で待ち、値引きが必要になりがちです。', wait: 4400 },
        { at: at('# 在庫日数', '- 販売店在庫6,000台 ÷ 1日の販売200台 = 30日'),
          say: '在庫は<b>在庫日数</b>で測ります：販売店の6,000台 ÷ 1日200台の販売 = <b>30日</b>。' },
        { at: at('- 在庫は1台1日あたり約1,000円かかる', '- 30日 × 1,000円 = 販売1台あたり30,000円'),
          say: '1日あたり1台約1,000円（金利、場所、劣化）かかります。30日なら販売1台あたり<b>30,000円</b>、OEM の利益180,000円の6分の1です。', wait: 4400 },
        { at: at('# まとめ', '- 注文から鍵までの1日1日が、コストか失注になる'),
          say: 'まとめ：<b>注文から鍵までの1日1日</b>は、在庫のコストか、離れていくかもしれない顧客のどちらかです。' }
      ],
      render: function (a, k) {
        var v = ['aum2-g'];
        for (var i = 0; i < 5; i++) if (k >= i + 1) v.push('aum2-p' + i);
        if (k >= 5) v.push('aum2-tot');
        if (k >= 6) v.push('aum2-bto');
        if (k >= 7) v.push('aum2-dos aum2-d0');
        if (k >= 8) v.push('aum2-d1 aum2-d2');
        if (k === 9) v.push('aum2-moral');
        a.text('aum2-tv', TOTAL + ' 日 · 生産1日');
        a.text('aum2-dv0', num(STOCK) + ' ÷ ' + SALES + ' = ' + DOS + '日');
        a.text('aum2-dv1', yen(DAYCOST));
        a.text('aum2-dv2', yen(PERCAR));
        return v;
      }
    }));
  })();

  /* ======================= 3. IT Systems and Data Flow (sample architecture) ======================= */
  (function () {
    var L = [
      '# IT システムとデータの流れ',
      '1つの変更を追う：新しいシートモーター、部品 7120-B',
      '',
      '# 設計',
      '- PLM：設計データ、部品表（BOM）、変更指示',
      '',
      '# 企業システム',
      '- ERP：受注、購買、在庫、原価、財務',
      '- サプライヤーとの EDI：内示と日々の納入指示',
      '',
      '# 工場',
      '- MES：生産順序、作業指示、品質チェック',
      '- トレーサビリティ：どの部品ロットがどの VIN に入ったか',
      '',
      '# 市場',
      '- 販売店の DMS：販売、整備オーダー、保証請求',
      '- コネクテッドカーのクラウド：無線で送られる車両データ',
      '',
      '# データ基盤',
      '- BOM、VIN、保証、車両データを1か所で結合',
      '- 37件の請求はすべてモーターロット L-0912：対象は120,000台ではなく4,800台',
      '',
      '# まとめ',
      '- VIN がすべてのシステムをつなぐキー'
    ];
    var at = AUTV.finder(L, 'aut-systems-map');
    var BUILT = 120000, CLAIMS = 37, LOT = 4800;
    if (LOT / BUILT !== 0.04 || CLAIMS > LOT) throw new Error('aut-systems-map: data drifted');
    var R = AUTV.reg();
    var N = [['PLM', 'BOM・変更', 'purple'], ['ERP', '受注・購買', 'blue'], ['MES', '工場の現場', 'green'], ['DMS', '販売店・保証', 'amber'], ['コネクテッドクラウド', '車両データ', 'blue']];
    var X = [16, 172, 328, 484, 640];
    var html = N.map(function (n, k) { return R.node('aum3-n' + k, X[k], 100, 144, n[0], n[1], n[2], 60); }).join('');
    html += R.node('aum3-t1', 238, 14, 150, 'Tier 1 サプライヤー', 'EDI 経由', 'gray', 52);
    html += R.I('aum3-chg', 430, 22, '変更：シートモーター 7120-B', { cls: 'aut-tag purple' });
    html += svg(
      R.w('aum3-w0', 'M161 130 L170 130', { cls: 'aut-blue' }) +
      R.w('aum3-w1', 'M260 99 L280 68', { cls: 'aut-amber' }) +
      R.w('aum3-w2', 'M350 68 L372 99', { cls: 'aut-amber' }) +
      R.w('aum3-w3', 'M317 130 L326 130', { cls: 'aut-blue' }) +
      R.w('aum3-w4', 'M473 130 L482 130', { cls: 'aut-blue' }) +
      R.w('aum3-w5', 'M629 130 L638 130', { cls: 'aut-blue' }) +
      X.map(function (x, k) { return R.w('aum3-f' + k, 'M' + (x + 72) + ' 162 L' + (x + 72) + ' 226', { cls: 'aut-green dashed' }); }).join(''));
    html += R.card('aum3-dp', 16, 228, 768, 'データ基盤：データを1か所で結合',
      '<div class="aut-chips"><span class="chip purple">BOM</span><span class="chip blue">VIN</span><span class="chip amber">保証請求</span><span class="chip blue">車両信号</span></div>' +
      R.row('aum3-q0', 'モーター 7120-B 搭載車', 'aum3-qv0') +
      R.row('aum3-q1', '保証請求（すべてロット L-0912）', 'aum3-qv1', 'aut-bad') +
      R.row('aum3-q2', 'そのロットの搭載車（VIN）', 'aum3-qv2', 'aut-key'), 'green');
    html += R.moral('aum3-moral', 'VIN がすべてのシステムをつなぐキー');
    var HL = ['', 'aum3-n0', 'aum3-n1', 'aum3-t1', 'aum3-n2', 'aum3-n2', 'aum3-n3', 'aum3-n4', 'aum3-dp', ''];

    S.push(AUTV.lesson({
      level: 'mid', id: 'aut-systems-map', title: 'IT システムとデータの流れ', pillar: 'システム', file: 'systems-map.md',
      tag: 'PLM、ERP、MES、DMS、コネクテッドカーのクラウドがそれぞれデータの一部を持ち、<b>VIN</b> がそれらをつなぎます。',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# IT システムとデータの流れ', '1つの変更を追う：新しいシートモーター、部品 7120-B'),
          say: 'Hoshizora のシステムを通る<b>1つの設計変更</b>を追いましょう：新しいシートモーター、部品 7120-B です。' },
        { at: at('# 設計', '- PLM：設計データ、部品表（BOM）、変更指示'),
          say: '<b>PLM</b>（製品ライフサイクル管理）は設計データと<b>部品表</b>を持ちます。変更指示により、決めた日付から BOM の旧モーターが置き換わります。', wait: 4000 },
        { at: at('# 企業システム', '- ERP：受注、購買、在庫、原価、財務'),
          say: '新部品は <b>ERP</b> に流れます：部品番号、価格、購買契約、在庫計画、そして車の新しい原価。' },
        { at: at('- サプライヤーとの EDI：内示と日々の納入指示'),
          say: 'ERP はサプライヤーと <b>EDI</b>（電子データ交換）でやり取りします：数か月先の内示と、毎日の納入指示です。' },
        { at: at('# 工場', '- MES：生産順序、作業指示、品質チェック'),
          say: '工場では <b>MES</b>（製造実行システム）が生産順序を動かし、シート工程に新しい作業指示を表示し、チェック結果を記録します。', wait: 4000 },
        { at: at('- トレーサビリティ：どの部品ロットがどの VIN に入ったか'),
          say: 'MES は<b>トレーサビリティ</b>も記録します：どのモーターロットがどの車に入ったかを、17桁の <b>VIN</b>（車台番号）で。', wait: 4000 },
        { at: at('# 市場', '- 販売店の DMS：販売、整備オーダー、保証請求'),
          say: '販売後は販売店の <b>DMS</b> が整備オーダーと<b>保証請求</b>を、それぞれ VIN 付きで記録します。' },
        { at: at('- コネクテッドカーのクラウド：無線で送られる車両データ'),
          say: 'コネクテッドカーは<b>クラウド</b>に信号を送ります：故障コード、走行距離、モーター電流。これも VIN がキーです。' },
        { at: at('# データ基盤', '- BOM、VIN、保証、車両データを1か所で結合', '- 37件の請求はすべてモーターロット L-0912：対象は120,000台ではなく4,800台'),
          say: '<b>データ基盤</b>がそれらを結合します。シートの請求37件はすべてモーターロット L-0912 にたどり着くので、対策は120,000台すべてではなく<b>4,800台</b>（4%）に絞れます。', wait: 4600 },
        { at: at('# まとめ', '- VIN がすべてのシステムをつなぐキー'),
          say: 'まとめ：各システムは話の一部を持ち、<b>VIN がそれらすべてをつなぐキー</b>です。' }
      ],
      render: function (a, k) {
        var v = ['aum3-chg'];
        var on = [[0], [0], [0, 1, 'w0'], [0, 1, 't', 'w0', 'w1'], [0, 1, 2, 't', 'w0', 'w1', 'w2', 'w3']];
        var shown = k >= 4 ? [0, 1, 2, 't', 'w0', 'w1', 'w2', 'w3'] : on[k];
        if (k >= 6) shown = shown.concat([3, 'w4']);
        if (k >= 7) shown = shown.concat([4, 'w5']);
        if (k === 0) shown = [];
        shown.forEach(function (s) {
          if (typeof s === 'number') v.push('aum3-n' + s);
          else if (s === 't') v.push('aum3-t1');
          else v.push('aum3-' + s);
        });
        if (k >= 8) v.push('aum3-dp aum3-q0 aum3-q1 aum3-q2 aum3-f0 aum3-f1 aum3-f2 aum3-f3 aum3-f4');
        if (k === 9) v.push('aum3-moral');
        N.forEach(function (n, i) { a.rm('aum3-n' + i, 'glow'); });
        a.rm('aum3-t1 aum3-dp', 'glow');
        if (HL[k]) a.add(HL[k], 'glow');
        a.text('aum3-qv0', num(BUILT));
        a.text('aum3-qv1', String(CLAIMS));
        a.text('aum3-qv2', num(LOT) + ' · ' + pct(LOT, BUILT));
        if (k === 2) a.send('aum3-n0', 'aum3-n1', 'BOM');
        if (k === 3) a.send('aum3-n1', 'aum3-t1', 'EDI');
        if (k === 5) a.send('aum3-t1', 'aum3-n2', 'L-0912');
        return v;
      }
    }));
  })();

  /* ======================= 4. Plant and Quality KPIs ======================= */
  (function () {
    var L = [
      '# 工場と品質の KPI',
      '月次レビュー、田原工場：生産20,000台',
      '',
      '# 4つの KPI（実績 対 目標）',
      '- 直行率：17,600 ÷ 20,000 = 88%（目標92%）',
      '- 1台あたり工数：430,000時間 ÷ 20,000 = 21.5（目標20）',
      '- 使用3か月時点の1,000台あたり請求件数：14（目標10）',
      '- 1台あたり保証費用：1.8億円 ÷ 20,000 = 9,000円（目標8,000円）',
      '',
      '# 掘り下げ：2,400台が手直しになった理由',
      '- 配線コネクター 960 · 塗装たれ 480 · ドアの隙間 240 · その他 720',
      '- 上位3原因：手直し全体の70%',
      '- コネクターを直せば：直行率 88% → 92.8%',
      '',
      '# 先行指標と遅行指標',
      '- 工場の KPI は今日動き、保証は数か月後に表れる',
      '',
      '# まとめ',
      '- KPI は少なく見て、原因まで掘り下げ、最大のものから直す'
    ];
    var at = AUTV.finder(L, 'aut-plant-kpis');
    var BUILT = 20000, FIRST = 17600, HOURS = 430000, CLAIMS = 280, WCOST = 180e6;
    var FPY = FIRST / BUILT, HPV = HOURS / BUILT, CPK = CLAIMS / BUILT * 1000, WPC = WCOST / BUILT;
    var CAUSE = [['配線コネクター', 960], ['塗装たれ', 480], ['ドアの隙間', 240], ['その他', 720]];
    var REWORK = 0; CAUSE.forEach(function (c) { REWORK += c[1]; });
    var TOP3 = 960 + 480 + 240, FPY2 = (FIRST + 960) / BUILT;
    if (FPY !== 0.88 || HPV !== 21.5 || CPK !== 14 || WPC !== 9000 || REWORK !== BUILT - FIRST || TOP3 / REWORK !== 0.7 || FPY2 !== 0.928)
      throw new Error('aut-plant-kpis: data drifted');
    var K = [['直行率', pct(FPY, 1), '92%'], ['1台あたり工数', String(HPV), '20'], ['1,000台あたり請求', String(CPK), '10'], ['1台あたり保証費', yen(WPC), yen(8000)]];
    var R = AUTV.reg();
    var html = K.map(function (q, k) {
      return R.card('aum4-k' + k, 16 + k * 194, 14, 182, q[0],
        '<div class="aut-big" id="aum4-kv' + k + '"></div><div class="aut-cap">目標 ' + q[2] + '</div>', 'gray');
    }).join('');
    html += R.card('aum4-par', 16, 150, 470, '2,400台が手直しになった理由（パレート）',
      CAUSE.map(function (c, k) { return bar('aum4-c' + k, c[0], k < 3 ? 'red' : 'gray', 128, 80); }).join('') +
      R.row('aum4-t3', '上位3原因', 'aum4-t3v', 'aut-key'), 'gray');
    html += R.card('aum4-fix', 502, 150, 282, 'まずコネクターを直す',
      '<div class="aut-row"><i>現在の直行率</i><b>' + pct(FPY, 1) + '</b></div>' +
      '<div class="aut-row aut-good"><i>コネクター手直しがなければ</i><b>' + pct(FPY2, 1, 1) + '</b></div>', 'green');
    html += R.card('aum4-lag', 502, 262, 282, '先行指標と遅行指標',
      '<div class="aut-chips"><span class="chip blue">直行率・工数：今日</span><span class="chip amber">保証：数か月後</span></div>', 'blue');
    html += R.moral('aum4-moral', 'KPI は少なく見て、原因まで掘り下げ、最大のものから直す');

    S.push(AUTV.lesson({
      level: 'mid', id: 'aut-plant-kpis', title: '工場と品質の KPI', pillar: 'KPIs', file: 'kpi-review.md',
      tag: '少数の <b>KPI</b> が工場の健康状態を示し、<b>パレート</b>分析でどの原因から直すべきかがわかります。',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# 工場と品質の KPI', '月次レビュー、田原工場：生産20,000台'),
          say: '田原工場の月次レビュー：生産<b>20,000台</b>。4つの KPI をボードに載せます。' },
        { at: at('# 4つの KPI（実績 対 目標）', '- 直行率：17,600 ÷ 20,000 = 88%（目標92%）'),
          say: '<b>直行率</b>（FPY）：手直しなしで全チェックに合格した車の割合。20,000台中17,600台 = <b>88%</b>、目標は92%です。', wait: 4000 },
        { at: at('- 1台あたり工数：430,000時間 ÷ 20,000 = 21.5（目標20）'),
          say: '<b>1台あたり工数</b>（HPV）：430,000労働時間 ÷ 20,000台 = <b>21.5</b>。手直しも工数を食います。' },
        { at: at('- 使用3か月時点の1,000台あたり請求件数：14（目標10）'),
          say: '使用3か月時点（3 MIS）の<b>1,000台あたり保証請求</b>：<b>14</b>件、目標は10件。顧客が不具合を見つけています。', wait: 4000 },
        { at: at('- 1台あたり保証費用：1.8億円 ÷ 20,000 = 9,000円（目標8,000円）'),
          say: '<b>1台あたり保証費用</b>：1.8億円 ÷ 20,000 = <b>9,000円</b>、目標8,000円。4つすべてが赤です。' },
        { at: at('# 掘り下げ：2,400台が手直しになった理由', '- 配線コネクター 960 · 塗装たれ 480 · ドアの隙間 240 · その他 720'),
          say: '手直しした2,400台を原因別に並べて掘り下げます：<b>パレート</b>図です。配線コネクターが<b>960</b>台で先頭です。', wait: 4000 },
        { at: at('- 上位3原因：手直し全体の70%'),
          say: '上位3原因が手直し全体の<b>70%</b>を占めます。残りは小さな原因の長いリストです。' },
        { at: at('- コネクターを直せば：直行率 88% → 92.8%'),
          say: 'コネクター（奥まで押し込まれていないクリップ）だけを直せば、直行率は88%から<b>92.8%</b>に上がり、目標を超えます。', wait: 4000 },
        { at: at('# 先行指標と遅行指標', '- 工場の KPI は今日動き、保証は数か月後に表れる'),
          say: '直行率と工数は<b>先行指標</b>で、今日動きます。保証の KPI は<b>遅行指標</b>：今日の緩んだコネクターが数か月後に請求になります。', wait: 4200 },
        { at: at('# まとめ', '- KPI は少なく見て、原因まで掘り下げ、最大のものから直す'),
          say: 'まとめ：<b>少数の KPI</b> を見て、原因まで掘り下げ、最大のものから直します。' }
      ],
      render: function (a, k) {
        var v = [];
        for (var i = 0; i < 4; i++) if (k >= i + 1) v.push('aum4-k' + i);
        var vals = [pct(FPY, 1), String(HPV), String(CPK), yen(WPC)];
        vals.forEach(function (t, i) { a.text('aum4-kv' + i, t); tone(a, 'aum4-k' + i, k >= 4 ? 'red' : 'gray'); });
        if (k >= 5) v.push('aum4-par');
        if (k >= 6) v.push('aum4-t3');
        if (k >= 7) v.push('aum4-fix');
        if (k >= 8) v.push('aum4-lag');
        if (k === 9) v.push('aum4-moral');
        CAUSE.forEach(function (c, i) {
          a.css('aum4-c' + i + '-f', 'width', pct(c[1], 960, 1));
          a.text('aum4-c' + i + '-v', num(c[1]) + ' · ' + pct(c[1], REWORK));
        });
        a.text('aum4-t3v', num(TOP3) + ' · ' + pct(TOP3, REWORK));
        return v;
      }
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aut-takt-oee': {
      facts: [
        ['タクトタイム', '稼働可能時間 ÷ 顧客需要。ラインが守るべきペース'],
        ['サイクルタイム', '工程が実際に必要とする時間。タクトを超えてはならない'],
        ['かんばん', '部品が使われたときだけ補充を引き取るカードや信号'],
        ['アンドン', '助けを呼び、ラインを止められるひもやボタン'],
        ['OEE', '稼働率 × 性能 × 品質。85%前後が世界水準とよく言われる']
      ],
      pitfalls: [
        '生産量だけを測る：OEE は3つの別々のロスに隠れ、それぞれ対策が違う。',
        'ラインバランスを一度取って忘れる：車種構成やオプションで工程時間は変わる。',
        'アンドンを引いた人を責める：報告が止まり、不良が後工程に流れる。'
      ],
      uses: [
        '前日の OEE ロスから始める毎日の生産会議。',
        '新モデルやオプション追加時のラインバランシング。',
        'サプライヤーの納入指示と連動した電子かんばん。'
      ],
      interview: [
        { q: '工場の稼働時間は900分、需要は1,080台。タクトは？', a: '54,000秒 ÷ 1,080 = 1台50秒。どの工程も50秒以内に作業を終える必要があります。' },
        { q: '各要素は良さそうなのに OEE が低いのはなぜですか？', a: '掛け算だからです：90% × 94% × 98% は約83%にしかなりません。小さな3つのロスが1つの大きなロスになります。' }
      ]
    },
    'aut-order-to-delivery': {
      facts: [
        ['オーダーバンク', '生産枠を待つすべての顧客・販売店の注文'],
        ['確定期間', '生産前の、順序をもう変えられない日数'],
        ['納入指示', 'サプライヤーへの日次または時間ごとの組立順の発注'],
        ['在庫日数', '在庫 ÷ 1日の販売：在庫が何日もつか'],
        ['受注から納車まで（OTD）', '顧客の注文から引き渡しまでの日数']
      ],
      pitfalls: [
        '確定期間内に注文を変える：サプライヤーはすでに順序どおりに作っている。',
        '工場の台数を達成するため販売店に在庫を押し込む：値引きがついてくる。',
        '生産時間だけを数える：25日の大半は待ちと輸送。'
      ],
      uses: [
        '需要、能力、部品を合わせる販売・生産計画（S&OP）。',
        '自分の車がどこにあるかを顧客に見せる注文追跡アプリ。',
        '在庫日数で示す販売店ごとの在庫目標。'
      ],
      interview: [
        { q: '在庫6,000台、販売は1日200台。在庫日数は？', a: '6,000 ÷ 200 = 30日。1台1日約1,000円なら、販売1台あたり30,000円のコストです。' },
        { q: '生産前に順序を確定するのはなぜですか？', a: 'サプライヤーはジャストインタイムで組立順に部品を届けます。作って出荷するには、数日前に確定した順序が必要です。' }
      ]
    },
    'aut-systems-map': {
      facts: [
        ['PLM', '製品ライフサイクル管理：設計データ、BOM、設計変更'],
        ['ERP', '統合基幹業務システム：受注、購買、在庫、財務'],
        ['MES', '製造実行システム：順序、作業指示、品質、トレーサビリティ'],
        ['DMS', '販売店管理システム：販売、整備、部品、保証請求'],
        ['VIN', '車台番号：17桁、車ごとに一意']
      ],
      pitfalls: [
        'PLM と ERP で部品番号が別々：BOM と発注書が一致しなくなる。',
        'バッチ単位のトレーサビリティしかない：リコールが必要以上に多くの車に及ぶ。',
        '計画も法的根拠も顧客の同意もなくコネクテッドカーのデータを集める。'
      ],
      uses: [
        'VIN リストによる対象を絞ったリコールとサービスキャンペーン。',
        'PLM、ERP、MES で切り替え日を明確にした設計変更。',
        '早期警戒：保証請求と車両信号の結合。'
      ],
      interview: [
        { q: 'ある車にどのモーターロットが入っているかを知っているシステムは？', a: 'MES のトレーサビリティです。車の組立時に部品ロットを VIN に紐づけて記録します。' },
        { q: '37件の請求が、120,000台中4,800台に使われた1つのロットにたどり着きました。なぜ重要ですか？', a: 'キャンペーンを120,000台すべてではなく4,800台（4%）に絞れるからです：コストも、迷惑をかける顧客もずっと少なくなります。' }
      ]
    },
    'aut-plant-kpis': {
      facts: [
        ['直行率（FPY）', '手直しなしで全チェックに合格した台数 ÷ 生産台数'],
        ['1台あたり工数（HPV）', '労働時間 ÷ 生産台数。生産性の指標'],
        ['1,000台あたり請求（3 MIS）', '使用3か月時点の1,000台あたり保証請求件数'],
        ['パレート', '原因を大きさ順に並べる。通常、少数の原因が問題の大半を占める'],
        ['先行 / 遅行 KPI', '先行指標は結果の前に動き、遅行指標は後から示す']
      ],
      pitfalls: [
        '1つのボードに KPI が多すぎる：どれに手を打つべきか誰にもわからない。',
        '最大の原因より先に、小さな原因の長い尻尾を追う。',
        '数か月前に作られた車を反映する保証データで今月の品質を判断する。'
      ],
      uses: [
        'KPI ごとに目標と責任者を決めた日次・月次の工場レビュー。',
        'QC サークルや問題解決レポートでのパレート図。',
        'サプライヤー評価表：100万個あたり不良数、納期遵守率。'
      ],
      interview: [
        { q: '20,000台中17,600台が手直しなしで合格。直行率は？', a: '88%。コネクターの手直し960台がなくなれば、18,560 ÷ 20,000 = 92.8% になります。' },
        { q: '保証が遅行指標なのはなぜですか？', a: '不具合が顧客に届くのは生産の数週間〜数か月後なので、請求は今日の工場ではなく、過去の工場の姿を示すからです。' }
      ]
    }
  });
})();
