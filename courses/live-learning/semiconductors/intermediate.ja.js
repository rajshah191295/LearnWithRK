/* Semiconductors & Electronics track — Intermediate (level 'mid'): the fab systems map (sample architecture),
 * fab KPIs with Little's law, and SPC charts plus wafer maps that find the cause of a yield loss.
 * Uses the helpers in window.SEMI (core.js). Notes lines are found by EXACT text with SEMI.finder, which
 * throws if a line is missing, so notes and steps stay aligned in English and Japanese.
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * Every class and id starts with smc (CSS: core.css for smc-*, intermediate.css for smc2-*).
 * People, companies and figures are fictional examples (Hoshi Foundry, Kitsune Logic are not real). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var SEMI = window.SEMI;
  var tone = SEMI.tone, moral = SEMI.moral, hd = SEMI.hd, li = SEMI.li, field = SEMI.field, num = SEMI.num;
  var S = [];

  /* ======================= 1. The Fab Systems Map (sample architecture) ======================= */
  (function () {
    var L = [
      '# ファブのシステム全体図',
      'ウェーハ 25 枚のロットが Hoshi Foundry の Line 2 に投入される',
      '',
      '# 現場を動かす',
      '- MES：すべてのロット、工程、装置を追跡し、次に何を流すか指示する',
      '- レシピ管理：各装置が使うべき正確な設定',
      '- 装置自動化（SECS/GEM）：装置が MES とやり取りする',
      '- AMHS：天井の搬送車がウェーハのポッドを装置間で運ぶ',
      '',
      '# 品質を見張る',
      '- SPC：測定値をすべてチャートにし、ずれ始めた装置を止める',
      '- YMS：歩留まり管理。テスト結果と製造履歴を結び付ける',
      '',
      '# 事業を動かす',
      '- ERP：受注、コスト、在庫、請求',
      '- 計画：どのロットを投入し、どれを先に流すか',
      '',
      '# アーキテクチャの例',
      '- ERP → 計画 → MES → 装置。すべてのデータはデータレイクへ流れる',
      '- ロット ID とウェーハ ID がすべてを結び付けるキー'
    ];
    var at = SEMI.finder(L, 'semi-fab-systems');
    /* [key, name, sub, x, y, w, tone] */
    var N = [
      ['erp', 'ERP', '受注 · コスト · 在庫', 20, 24, 200, 'gray'],
      ['pln', '計画', '投入 · 優先順位', 20, 118, 200, 'gray'],
      ['mes', 'MES', 'ロット · 工程 · 装置', 290, 70, 220, 'blue'],
      ['rcp', 'レシピ管理', 'tool settings', 580, 16, 200, 'purple'],
      ['spc', 'SPC', 'control charts', 580, 104, 200, 'amber'],
      ['yms', 'YMS', 'yield analysis', 580, 192, 200, 'amber'],
      ['eqp', '装置（SECS/GEM）', '成膜 · エッチング · 露光', 290, 196, 220, 'green'],
      ['amh', 'AMHS', 'overhead transport', 20, 212, 200, 'green'],
      ['lak', 'データレイク', '全履歴をロット単位で', 580, 280, 200, 'purple']
    ];
    var NH = 62, B = {};
    N.forEach(function (n) { B[n[0]] = { x: n[3], y: n[4], w: n[5] }; });
    var pt = function (k, side) {
      var b = B[k];
      if (side === 'r') return [b.x + b.w, b.y + NH / 2];
      if (side === 'l') return [b.x, b.y + NH / 2];
      if (side === 'b') return [b.x + b.w / 2, b.y + NH];
      return [b.x + b.w / 2, b.y];
    };
    /* [wire id, from, side, to, side] */
    var WIRES = [
      ['erp-pln', 'erp', 'b', 'pln', 't'], ['pln-mes', 'pln', 'r', 'mes', 'l'], ['mes-rcp', 'mes', 'r', 'rcp', 'l'],
      ['mes-eqp', 'mes', 'b', 'eqp', 't'], ['amh-eqp', 'amh', 'r', 'eqp', 'l'], ['eqp-spc', 'eqp', 'r', 'spc', 'l'],
      ['spc-yms', 'spc', 'b', 'yms', 't'], ['yms-lak', 'yms', 'b', 'lak', 't'], ['eqp-lak', 'eqp', 'r', 'lak', 'l']
    ];
    var wid = function (k) { return 'smc2-fs-w-' + k; };
    var nid = function (k) { return 'smc2-fs-' + k; };
    var NOTE = 'smc2-fs-note';
    var note = function (a, t, html) { tone(a, NOTE, t); a.text(NOTE, html); };
    var LOT = 'HF2-4471';
    S.push({
      level: 'mid', id: 'semi-fab-systems', title: 'ファブのシステム全体図', pillar: 'システム', file: 'fab-systems.md',
      tag: 'ファブはソフトウェアで動いています。<b>MES</b> がすべてのロットを指示し、<b>ロット ID とウェーハ ID</b> がすべてのデータを結び付けます。',
      code: L.join('\n'),
      html:
        svg(WIRES.map(function (w) {
          var p = pt(w[1], w[2]), q = pt(w[3], w[4]);
          return wire(wid(w[0]), 'M' + p[0] + ' ' + p[1] + ' L' + q[0] + ' ' + q[1], { marker: 'none' });
        }).join('')) +
        N.map(function (n) {
          return I(nid(n[0]), n[3], n[4], '<b>' + n[1] + '</b><small>' + n[2] + '</small>', { w: n[5], h: NH, cls: 'card smc-node ' + n[6] + ' hidden' });
        }).join('') +
        I(NOTE, 20, 300, '', { w: 540, cls: 'card gray hidden' }) +
        moral('smc2-fs-moral', 'MES が現場を動かし、ロット ID とウェーハ ID がすべてのデータを結ぶ'),
      steps: [
        { line: at('# ファブのシステム全体図', 'ウェーハ 25 枚のロットが Hoshi Foundry の Line 2 に投入される'),
          say: 'ウェーハは密閉されたポッドに入り、25 枚単位の<b>ロット</b>で流れます。ロット ' + LOT + ' が Hoshi Foundry の Line 2 に投入されようとしています。',
          run: function (a) {
            a.show(nid('mes') + ' ' + NOTE);
            note(a, 'gray', hd('ロット ' + LOT) + field('ウェーハ', 25) + field('ルート', '約 500 工程（例）'));
          }, wait: 3600 },
        { line: at('# 現場を動かす', '- MES：すべてのロット、工程、装置を追跡し、次に何を流すか指示する'),
          say: '<b>MES</b>（製造実行システム）は、すべてのロットがどこにあり、次の工程が何で、どの装置で処理してよいかを把握しています。',
          run: function (a) {
            a.add(nid('mes'), 'smc-on'); a.flash(nid('mes'));
            note(a, 'blue', hd('MES') + li('すべての<b>ロット、工程、装置</b>を追跡') + li('ロットが間違った装置や工程に入るのを防ぐ'));
          }, wait: 4000 },
        { line: at('- レシピ管理：各装置が使うべき正確な設定'),
          say: '<b>レシピ管理</b>は各工程の正確な設定（ガス、温度、時間）を保管します。MES は各ロットに正しいレシピを付けて送ります。',
          run: function (a) {
            a.rm(nid('mes'), 'smc-on'); a.show(nid('rcp')); a.draw(wid('mes-rcp')); a.send(nid('rcp'), nid('mes'), 'レシピ');
            note(a, 'purple', hd('レシピ管理') + li('工程と装置ごとに承認済みレシピは 1 つ') + li('変更には<b>レビューと承認</b>が必要'));
          }, wait: 4000 },
        { line: at('- 装置自動化（SECS/GEM）：装置が MES とやり取りする'),
          say: '装置は業界標準のインターフェース <b>SECS/GEM</b> で MES とやり取りします。ロットの開始、状態の報告、測定値の送信です。',
          run: function (a) {
            a.show(nid('eqp')); a.draw(wid('mes-eqp'));
            a.send(nid('mes'), nid('eqp'), '開始');
            a.later(900, function () { a.send(nid('eqp'), nid('mes'), '完了', 'ok'); });
            note(a, 'green', hd('装置自動化') + li('開始、停止、アラーム、データを手入力なしで') + li('各装置はウェーハごとに<b>センサーデータ</b>を報告'));
          }, wait: 4200 },
        { line: at('- AMHS：天井の搬送車がウェーハのポッドを装置間で運ぶ'),
          say: '<b>AMHS</b>（自動搬送システム）が天井のレールでポッドを運ぶので、人がウェーハを運ぶことはほとんどありません。',
          run: function (a) {
            a.show(nid('amh')); a.draw(wid('amh-eqp')); a.send(nid('amh'), nid('eqp'), 'ポッド');
            note(a, 'green', hd('AMHS') + li('天井の搬送車がポッドを次の装置へ届ける') + li('取り扱いミスとパーティクルが減る'));
          }, wait: 3800 },
        { line: at('# 品質を見張る', '- SPC：測定値をすべてチャートにし、ずれ始めた装置を止める'),
          say: '測定値は <b>SPC</b>（統計的工程管理）に送られます。SPC は測定値をすべてチャートにし、ずれ始めた装置を止められます。',
          run: function (a) {
            a.show(nid('spc')); a.draw(wid('eqp-spc')); a.send(nid('eqp'), nid('spc'), '膜厚');
            note(a, 'amber', hd('SPC') + li('測定項目と装置ごとにチャートが 1 つ') + li('管理外れ → <b>装置を止める</b>'));
          }, wait: 4000 },
        { line: at('- YMS：歩留まり管理。テスト結果と製造履歴を結び付ける'),
          say: '数週間後、ウェーハテストの結果が届きます。<b>YMS</b>（歩留まり管理システム）はそれを各ウェーハの製造履歴と結び付け、原因を探します。',
          run: function (a) {
            a.show(nid('yms')); a.draw(wid('spc-yms')); a.send(nid('spc'), nid('yms'), 'データ');
            note(a, 'amber', hd('YMS') + li('テスト結果 + 装置 + レシピ + SPC') + li('答える問い：<b>不良ウェーハに共通するのは何か？</b>'));
          }, wait: 4200 },
        { line: at('# 事業を動かす', '- ERP：受注、コスト、在庫、請求', '- 計画：どのロットを投入し、どれを先に流すか'),
          say: '現場の上には <b>ERP</b>（受注、コスト、請求）と、どのロットを投入しどれを先に流すかを決める<b>計画</b>があります。',
          run: function (a) {
            a.show(nid('erp') + ' ' + nid('pln')); a.draw(wid('erp-pln') + ' ' + wid('pln-mes'));
            a.send(nid('erp'), nid('pln'), '注文');
            a.later(800, function () { a.send(nid('pln'), nid('mes'), '投入'); });
            note(a, 'gray', hd('ERP と計画') + li('顧客の注文 → ウェーハ投入') + li('特急ロットは順番を飛ばし、MES は計画に従う'));
          }, wait: 4200 },
        { line: at('# アーキテクチャの例', '- ERP → 計画 → MES → 装置。すべてのデータはデータレイクへ流れる', '- ロット ID とウェーハ ID がすべてを結び付けるキー'),
          say: '各システムは履歴を<b>データレイク</b>にコピーします。<b>ロット ID</b> と<b>ウェーハ ID</b> が、そのすべてを結び付けるキーです。',
          run: function (a) {
            a.show(nid('lak')); a.draw(wid('yms-lak') + ' ' + wid('eqp-lak'));
            a.send(nid('eqp'), nid('lak'), LOT);
            note(a, 'purple', hd('すべてを結ぶキー') + SEMI.chips([['ロット ID', 'blue'], ['ウェーハ ID', 'blue'], ['装置 + チャンバー', 'green'], ['レシピ', 'purple'], ['時刻', 'gray']]));
          }, wait: 4200 },
        { say: '<b>MES</b> が現場を動かし、ロット ID とウェーハ ID がすべてのデータを結び付けます。',
          run: function (a) { a.hide(NOTE); a.show('smc2-fs-moral'); }, wait: 3200 }
      ]
    });
  })();

  /* ======================= 2. Fab KPIs: WIP, Cycle Time and Little's Law ======================= */
  (function () {
    var L = [
      '# ファブの KPI とリトルの法則',
      'Hoshi Foundry の Line 2、1 か月分のデータ（例）',
      '',
      '# どのファブも見る 3 つの数字',
      '- スループット（TH）：1 日 1,000 枚のウェーハが完成',
      '- WIP：ライン内のどこかに 60,000 枚',
      '- サイクルタイム（CT）：投入から完成までの日数',
      '',
      '# リトルの法則',
      '- CT = WIP ÷ TH = 60,000 ÷ 1,000 = 60 日',
      '- 正味の処理時間は 15 日 → X ファクター = 60 ÷ 15 = 4.0',
      '',
      '# ウェーハが待たされる理由',
      '- 待ち時間は u ÷ (1 − u) のように増える（u = 装置の稼働率）',
      '- 稼働 70% → 2.3 · 85% → 5.7 · 95% → 19.0',
      '',
      '# 装置の健全性：OEE',
      '- OEE = 可用性 × 性能 × 品質',
      '- 露光装置：90% × 95% × 99% = 84.6%',
      '',
      '# 打ち手',
      '- 同じ TH のまま WIP を 45,000 に減らす → CT 45 日、X ファクター 3.0'
    ];
    var at = SEMI.finder(L, 'semi-fab-kpis');
    var TH = 1000, WIP = 60000, RPT = 15, WIP2 = 45000, BLOCK = 5000;
    var CT = WIP / TH, XF = CT / RPT, CT2 = WIP2 / TH, XF2 = CT2 / RPT;
    var U = [0.7, 0.85, 0.95], QF = U.map(function (u) { return u / (1 - u); });
    var OEE = 0.9 * 0.95 * 0.99;
    var NB = WIP / BLOCK, NB2 = WIP2 / BLOCK;
    if (CT !== 60 || XF.toFixed(1) !== '4.0' || CT2 !== 45 || XF2.toFixed(1) !== '3.0' || NB !== 12 || NB2 !== 9 ||
        QF.map(function (q) { return q.toFixed(1); }).join(' ') !== '2.3 5.7 19.0' || (OEE * 100).toFixed(1) !== '84.6') throw new Error('semi-fab-kpis: data drifted');
    var blk = function (k) { return 'smc2-k-b' + k; };
    var blocks = '';
    for (var k = 0; k < NB; k++) blocks += '<i class="smc2-blk" id="' + blk(k) + '"></i>';
    var tile = function (id, x, label, t) {
      return I(id, x, 16, '<div class="smc-cap smc-center">' + label + '</div><div class="smc-big" id="' + id + '-v">–</div>', { w: 240, cls: 'card ' + t + ' hidden' });
    };
    var FORM = 'smc2-k-form';
    S.push({
      level: 'mid', id: 'semi-fab-kpis', title: 'ファブの KPI とリトルの法則', pillar: 'KPIs', file: 'fab-kpis.md',
      tag: '<b>サイクルタイム = WIP ÷ スループット。</b>待っている仕掛かりが減れば、同じ装置でもウェーハは速く流れます。',
      code: L.join('\n'),
      html:
        tile('smc2-k-th', 20, 'スループット（TH）', 'green') +
        tile('smc2-k-wip', 280, '仕掛かり（WIP）', 'amber') +
        tile('smc2-k-ct', 540, 'サイクルタイム（CT）', 'blue') +
        I('smc2-k-line', 20, 112, '<div class="smc2-line-h"><span>ウェーハ投入 →</span><span class="smc-cap">1 ブロック = 5,000 枚</span><span>→ 完成</span></div>' +
          '<div class="smc2-blocks">' + blocks + '</div>', { w: 760, cls: 'card gray hidden' }) +
        I(FORM, 20, 222, '', { w: 370, cls: 'card blue hidden' }) +
        I('smc2-k-q', 410, 222, hd('待ち係数 u ÷ (1 − u)') +
          U.map(function (u, k) { return '<div class="hidden" id="smc2-k-qr' + k + '">' + SEMI.bar('smc2-k-qb' + k, Math.round(u * 100) + '% 稼働', ['green', 'amber', 'red'][k], 90) + '</div>'; }).join(''),
          { w: 370, cls: 'card gray hidden' }) +
        moral('smc2-k-moral', 'WIP を減らせばサイクルタイムは短くなる：ボトルネック装置を守る'),
      steps: [
        { line: at('# ファブの KPI とリトルの法則', 'Hoshi Foundry の Line 2、1 か月分のデータ（例）'),
          say: 'Hoshi Foundry の Line 2 は装置の長い連なりです。投入から完成まで、すべてのウェーハが 1 本の列になっている様子を思い浮かべてください。',
          run: function (a) { a.show('smc2-k-line'); }, wait: 3400 },
        { line: at('# どのファブも見る 3 つの数字', '- スループット（TH）：1 日 1,000 枚のウェーハが完成'),
          say: '<b>スループット</b>はラインから出ていくウェーハの数で、1 日約 <b>1,000</b> 枚です。',
          run: function (a) { a.show('smc2-k-th'); a.text('smc2-k-th-v', num(TH) + ' / 日'); a.send('smc2-k-line', 'smc2-k-th', '完成'); }, wait: 3400 },
        { line: at('- WIP：ライン内のどこかに 60,000 枚'),
          say: '<b>WIP</b>（仕掛かり）は投入済みで未完成のウェーハ全部で、<b>60,000</b> 枚です。その大半は列に並んで待っています。',
          run: function (a) {
            a.show('smc2-k-wip'); a.text('smc2-k-wip-v', num(WIP));
            a.add('smc2-k-line', 'smc2-full');
          }, wait: 3800 },
        { line: at('- サイクルタイム（CT）：投入から完成までの日数'),
          say: '<b>サイクルタイム</b>はウェーハ 1 枚が投入から完成までにかかる時間です。顧客はそれを<b>リードタイム</b>として感じます。',
          run: function (a) { a.show('smc2-k-ct'); a.text('smc2-k-ct-v', '? 日'); }, wait: 3400 },
        { line: at('# リトルの法則', '- CT = WIP ÷ TH = 60,000 ÷ 1,000 = 60 日'),
          say: '<b>リトルの法則</b>がこれらを結びます。CT = WIP ÷ TH。60,000 ÷ 1,000 = <b>60 日</b>で、ストップウォッチは要りません。',
          run: function (a) {
            a.text('smc2-k-ct-v', CT + ' 日'); a.flash('smc2-k-ct'); a.show(FORM); tone(a, FORM, 'blue');
            a.text(FORM, hd('リトルの法則') + field('CT = WIP ÷ TH', num(WIP) + ' ÷ ' + num(TH) + ' = ' + CT + ' 日'));
          }, wait: 4200 },
        { line: at('- 正味の処理時間は 15 日 → X ファクター = 60 ÷ 15 = 4.0'),
          say: '装置が実際にウェーハを処理するのは約 15 日だけです。<b>X ファクター</b> = 60 ÷ 15 = <b>4.0</b>。ウェーハは一生の 4 分の 3 を待って過ごします。',
          run: function (a) {
            a.text(FORM, hd('リトルの法則') + field('CT = WIP ÷ TH', num(WIP) + ' ÷ ' + num(TH) + ' = ' + CT + ' 日') +
              field('正味の処理時間', RPT + ' 日') + field('X ファクター = CT ÷ RPT', XF.toFixed(1)));
          }, wait: 4200 },
        { line: at('# ウェーハが待たされる理由', '- 待ち時間は u ÷ (1 − u) のように増える（u = 装置の稼働率）', '- 稼働 70% → 2.3 · 85% → 5.7 · 95% → 19.0'),
          say: 'なぜそれほど待つのでしょう？ 装置が忙しくなるほど待ち行列は爆発的に伸びます。稼働率 85% から <b>95%</b> にすると、待ち係数は 3 倍以上になります。',
          run: function (a) {
            a.show('smc2-k-q');
            U.forEach(function (u, k) {
              a.later(300 * k, function () {
                a.show('smc2-k-qr' + k); a.css('smc2-k-qb' + k + '-f', 'width', SEMI.pct(QF[k], QF[2])); a.text('smc2-k-qb' + k + '-v', QF[k].toFixed(1));
              });
            });
          }, wait: 4400 },
        { line: at('# 装置の健全性：OEE', '- OEE = 可用性 × 性能 × 品質', '- 露光装置：90% × 95% × 99% = 84.6%'),
          say: '<b>OEE</b>（設備総合効率）で重要な装置を追います。稼働時間 90%、速度 95%、良品率 99% なら <b>84.6%</b> です。',
          run: function (a) {
            tone(a, FORM, 'purple');
            a.text(FORM, hd('OEE · 露光装置') + field('可用性', '90%') + field('性能', '95%') + field('品質', '99%') + field('OEE', (OEE * 100).toFixed(1) + '%'));
          }, wait: 4200 },
        { line: at('# 打ち手', '- 同じ TH のまま WIP を 45,000 に減らす → CT 45 日、X ファクター 3.0'),
          say: '打ち手は、WIP が <b>45,000</b> に下がるまで投入を減らすことです。完成は 1 日 1,000 枚のままで、サイクルタイムは <b>45 日</b>に縮みます。',
          run: function (a) {
            for (var k = NB2; k < NB; k++) a.add(blk(k), 'smc2-off');
            a.text('smc2-k-wip-v', num(WIP2)); a.text('smc2-k-ct-v', CT2 + ' 日'); a.flash('smc2-k-wip smc2-k-ct');
            tone(a, FORM, 'green');
            a.text(FORM, hd('改善後：WIP を削減') + field('CT = WIP ÷ TH', num(WIP2) + ' ÷ ' + num(TH) + ' = ' + CT2 + ' 日') + field('X ファクター', XF2.toFixed(1)));
          }, wait: 4400 },
        { say: 'WIP が減ればサイクルタイムは短くなります。<b>ボトルネック</b>の装置を守りましょう。満杯近くで動かすと待ち時間が爆発的に増えるからです。',
          run: function (a) { a.show('smc2-k-moral'); }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. SPC and Wafer Maps ======================= */
  (function () {
    var L = [
      '# SPC とウェーハマップ',
      'Hoshi の Line 2：成膜装置 CVD-07 の膜厚',
      '',
      '# 管理図',
      '- 目標 100 nm · σ = 1.0 nm',
      '- 管理限界：100 ± 3σ = 97〜103 nm',
      '- 限界内の点 = 通常のばらつき',
      '',
      '# ずれを捉えるルール',
      '- ルール A：限界の外に 1 点',
      '- ルール B：中心線の片側に 8 点連続',
      '- ルール B は点 18 で発報。どの点も限界を出る前',
      '',
      '# ウェーハマップが原因を示す',
      '- エッジリング → チャンバーの縁（エッチング、成膜、洗浄）',
      '- 中心スポット → チャンバーの中心、または研磨',
      '- スクラッチ線 → ウェーハの取り扱い、または研磨',
      '',
      '# 共通性：不良ロットに共通するのは何か？',
      '- 低歩留まりロット 12 のうち 11 が CVD-07 のチャンバー B を通った',
      '- 正常ロットでは 30 のうち 4 だけ → チャンバー B を止める'
    ];
    var at = SEMI.finder(L, 'semi-spc-maps');
    var TGT = 100, SIG = 1.0, UCL = TGT + 3 * SIG, LCL = TGT - 3 * SIG;
    var PTS = [100.2, 99.5, 100.8, 99.1, 100.4, 99.8, 100.6, 99.3, 100.1, 99.7, 100.5, 100.9, 101.2, 100.7, 101.5, 101.8, 102.1, 102.4, 103.4];
    /* rule B: first point that completes a run of 8 above (or below) the centre line */
    var run = 0, side = 0, ruleB = -1, ruleA = -1;
    PTS.forEach(function (v, k) {
      var s = v > TGT ? 1 : v < TGT ? -1 : 0;
      run = s && s === side ? run + 1 : 1; side = s;
      if (run >= 8 && ruleB < 0) ruleB = k;
      if ((v > UCL || v < LCL) && ruleA < 0) ruleA = k;
    });
    var BAD = [11, 12], NORM = [4, 30];
    if (UCL !== 103 || LCL !== 97 || PTS.length !== 19 || ruleB !== 17 || ruleA !== 18 ||
        PTS.slice(0, ruleB + 1).some(function (v) { return v > UCL || v < LCL; }) ||
        Math.round(BAD[0] / BAD[1] * 100) !== 92 || Math.round(NORM[0] / NORM[1] * 100) !== 13) throw new Error('semi-spc-maps: data drifted');
    /* chart geometry */
    var CW = 440, CHh = 176, X0 = 44, X1 = 428, Y0 = 8, Y1 = 166, VMIN = 96, VMAX = 104;
    var cx = function (k) { return X0 + k * (X1 - X0) / (PTS.length - 1); };
    var cy = function (v) { return Y1 - (v - VMIN) / (VMAX - VMIN) * (Y1 - Y0); };
    var hl = function (v, cls, lab, id) {
      return '<line class="' + cls + '"' + (id ? ' id="' + id + '"' : '') + ' x1="' + X0 + '" x2="' + X1 + '" y1="' + cy(v).toFixed(1) + '" y2="' + cy(v).toFixed(1) + '"/>' +
        '<text class="smc2-ax" x="' + (X0 - 6) + '" y="' + (cy(v) + 4).toFixed(1) + '" text-anchor="end">' + lab + '</text>';
    };
    var poly = PTS.map(function (v, k) { return cx(k).toFixed(1) + ',' + cy(v).toFixed(1); });
    var CHART = '<svg class="smc2-chart" viewBox="0 0 ' + CW + ' ' + CHh + '" width="' + CW + '" height="' + CHh + '" aria-hidden="true">' +
      '<rect class="smc2-band hidden" id="smc2-sp-band" x="' + (cx(10) - 8).toFixed(1) + '" y="' + Y0 + '" width="' + (cx(17) - cx(10) + 16).toFixed(1) + '" height="' + (cy(TGT) - Y0).toFixed(1) + '" rx="6"/>' +
      hl(TGT, 'smc2-cl', '100') + hl(UCL, 'smc2-lim hidden', '103', 'smc2-sp-ucl') + hl(LCL, 'smc2-lim hidden', '97', 'smc2-sp-lcl') +
      '<polyline class="smc2-pl" id="smc2-sp-pl0" points="' + poly.slice(0, 10).join(' ') + '"/>' +
      '<polyline class="smc2-pl hidden" id="smc2-sp-pl1" points="' + poly.slice(9).join(' ') + '"/>' +
      PTS.map(function (v, k) { return '<circle class="smc2-pt" id="smc2-sp-p' + k + '" cx="' + cx(k).toFixed(1) + '" cy="' + cy(v).toFixed(1) + '" r="4.5"/>'; }).join('') +
      '</svg>';
    var showPts = function (a, from, to) { for (var k = from; k < to; k++) a.add('smc2-sp-p' + k, 'smc-show'); };
    /* three wafer maps with typical patterns */
    var MAPS = [
      { t: 'エッジリング', c: 'チャンバーの縁', bad: function (nx, ny) { return nx * nx + ny * ny > 0.62; } },
      { t: '中心スポット', c: 'チャンバーの中心', bad: function (nx, ny) { return nx * nx + ny * ny < 0.1; } },
      { t: 'スクラッチ線', c: '取り扱い', bad: function (nx, ny) { return Math.abs(ny - 0.55 * nx + 0.1) < 0.12 && nx > -0.8 && nx < 0.7; } }
    ].map(function (m, k) { m.w = SEMI.wafer(150, 15, { seed: 3, bad: m.bad, clip: 'smc2-sp-clip' + k }); return m; });
    var RULE = 'smc2-sp-rule';
    S.push({
      level: 'mid', id: 'semi-spc-maps', title: 'SPC とウェーハマップ', pillar: 'データ', file: 'spc-wafer-maps.md',
      tag: '<b>管理図</b>はずれ始めた装置を早く捉え、<b>ウェーハマップ</b>と共通性分析が原因を指し示します。',
      code: L.join('\n'),
      html:
        I('smc2-sp-chart', 20, 20, hd('CVD-07 · 膜厚（nm）') + CHART, { w: 470, cls: 'card blue hidden' }) +
        I(RULE, 510, 20, '', { w: 270, cls: 'card gray smc-detail hidden' }) +
        MAPS.map(function (m, k) {
          return I('smc2-sp-m' + k, 40 + k * 250, 24, m.w.svg, { w: 150, h: 150, cls: 'smc-w-done smc-w-probe hidden' }) +
            I('smc2-sp-mc' + k, 15 + k * 250, 182, '<b>' + m.t + '</b><br>→ ' + m.c, { w: 200, cls: 'smc-txt smc-center hidden' });
        }).join('') +
        I('smc2-sp-com', 20, 250, hd('共通性：CVD-07 チャンバー B を通ったロット') +
          '<div class="hidden" id="smc2-sp-cr0">' + SEMI.bar('smc2-sp-cb0', '低歩留まりロット', 'red', 130) + '</div>' +
          '<div class="hidden" id="smc2-sp-cr1">' + SEMI.bar('smc2-sp-cb1', '正常ロット', 'green', 130) + '</div>',
          { w: 760, cls: 'card gray hidden' }) +
        moral('smc2-sp-moral', '管理図がずれを捉え、ウェーハマップと共通性が原因を見つける'),
      steps: [
        { line: at('# SPC とウェーハマップ', 'Hoshi の Line 2：成膜装置 CVD-07 の膜厚'),
          say: '成膜装置 CVD-07 は薄い膜を付けます。ロットごとにサンプルのウェーハを測り、結果を<b>プロット</b>します。',
          run: function (a) { a.show('smc2-sp-chart'); }, wait: 3400 },
        { line: at('# 管理図', '- 目標 100 nm · σ = 1.0 nm'),
          say: '目標は <b>100 nm</b> です。通常のばらつきの標準偏差 σ は 1.0 nm なので、点は中心線の周りに散らばります。',
          run: function (a) {
            showPts(a, 0, 10); a.show(RULE);
            a.text(RULE, hd('通常のばらつき') + field('目標', TGT + ' nm') + field('σ', SIG.toFixed(1) + ' nm'));
          }, wait: 3800 },
        { line: at('- 管理限界：100 ± 3σ = 97〜103 nm', '- 限界内の点 = 通常のばらつき'),
          say: '<b>管理限界</b>は ±3σ、つまり 97 nm と 103 nm です。その内側の点はふつうのノイズです。ノイズに合わせて装置を調整してはいけません。',
          run: function (a) {
            a.show('smc2-sp-ucl smc2-sp-lcl');
            a.text(RULE, hd('通常のばらつき') + field('目標', TGT + ' nm') + field('σ', SIG.toFixed(1) + ' nm') + field('限界', LCL + ' – ' + UCL + ' nm'));
          }, wait: 4000 },
        { line: at('# ずれを捉えるルール', '- ルール A：限界の外に 1 点'),
          say: '新しい点が届きますが、すべて限界の内側です。限界の外に 1 点という<b>ルール A</b> は反応しません。',
          run: function (a) {
            showPts(a, 10, ruleB + 1); a.show('smc2-sp-pl1');
            tone(a, RULE, 'gray');
            a.text(RULE, hd('ルール') + field('ルール A · 限界外', '反応なし') + field('ルール B · 8 点連続', '…'));
          }, wait: 3800 },
        { line: at('- ルール B：中心線の片側に 8 点連続', '- ルール B は点 18 で発報。どの点も限界を出る前'),
          say: 'でも見てください。中心より上に <b>8 点連続</b>しています。<b>ルール B</b> が点 18 で発報しました。どの点も限界を出る前にずれを捉えたのです。',
          run: function (a) {
            a.show('smc2-sp-band'); for (var k = 10; k <= ruleB; k++) a.add('smc2-sp-p' + k, 'smc2-run');
            tone(a, RULE, 'amber');
            a.text(RULE, hd('ルール') + field('ルール A · 限界外', '反応なし') + field('ルール B · 8 点連続', '発報：点 ' + (ruleB + 1)));
          }, wait: 4400 },
        { line: at('- ルール A：限界の外に 1 点'),
          say: '誰も対応しなければ、点 19 は限界の外の <b>103.4 nm</b> に出ます。ルール B は 1 ロット早く警告していました。',
          run: function (a) {
            a.add('smc2-sp-p' + ruleA, 'smc-show smc2-bad');
            tone(a, RULE, 'red');
            a.text(RULE, hd('ルール') + field('ルール A · 限界外', '発報：点 ' + (ruleA + 1)) + field('ルール B · 8 点連続', '発報済み：点 ' + (ruleB + 1)));
          }, wait: 4000 },
        { line: at('# ウェーハマップが原因を示す', '- エッジリング → チャンバーの縁（エッチング、成膜、洗浄）', '- 中心スポット → チャンバーの中心、または研磨', '- スクラッチ線 → ウェーハの取り扱い、または研磨'),
          say: '後日、ウェーハテストから<b>ウェーハマップ</b>が得られます。赤いダイが不良です。パターンは原因のヒントになります。<b>エッジリング</b>、中心スポット、スクラッチ線です。',
          run: function (a) {
            a.hide('smc2-sp-chart ' + RULE);
            MAPS.forEach(function (m, k) { a.later(250 * k, function () { a.show('smc2-sp-m' + k + ' smc2-sp-mc' + k); }); });
          }, wait: 4400 },
        { line: at('# 共通性：不良ロットに共通するのは何か？', '- 低歩留まりロット 12 のうち 11 が CVD-07 のチャンバー B を通った'),
          say: '今週の低歩留まりロットにはエッジリングが出ています。YMS は問います。共通点は何か？ <b>12 のうち 11</b> が CVD-07 のチャンバー B を通っていました。',
          run: function (a) {
            a.add('smc2-sp-m0', 'smc-on'); a.show('smc2-sp-com smc2-sp-cr0');
            a.css('smc2-sp-cb0-f', 'width', SEMI.pct(BAD[0], BAD[1])); a.text('smc2-sp-cb0-v', BAD[0] + ' / ' + BAD[1]);
          }, wait: 4200 },
        { line: at('- 正常ロットでは 30 のうち 4 だけ → チャンバー B を止める'),
          say: '正常ロットでそのチャンバーを使ったのは <b>30 のうち 4</b> だけです。チャンバー B は点検のため止められ、SPC の警告とも一致します。',
          run: function (a) {
            a.show('smc2-sp-cr1'); a.css('smc2-sp-cb1-f', 'width', SEMI.pct(NORM[0], NORM[1])); a.text('smc2-sp-cb1-v', NORM[0] + ' / ' + NORM[1]);
          }, wait: 4000 },
        { say: '管理図が<b>ずれ</b>を捉え、ウェーハマップと<b>共通性</b>が原因を見つけます。',
          run: function (a) { a.show('smc2-sp-moral'); }, wait: 3200 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'semi-fab-systems': {
      facts: [
        ['MES', '製造実行システム：ロット追跡、ルート、装置の状態、ホールド'],
        ['SECS/GEM', '装置がメッセージ、アラーム、データをホストソフトウェアとやり取りする方法を定めた SEMI 規格'],
        ['レシピ管理', '工程と装置ごとの承認済み設定を、版と承認つきで管理する'],
        ['AMHS', '自動搬送：ウェーハのポッドを運ぶ天井走行車とストッカー'],
        ['SPC / FDC', '測定値の管理図と、装置センサーデータの異常検知'],
        ['YMS', '歩留まり管理：テスト結果、ウェーハマップ、製造履歴を結び付ける']
      ],
      pitfalls: [
        '安定した ID ではなく、装置名やロットの説明でシステムを連携させる。',
        'エンジニアがレシピをレシピ管理システムの外で変える：何が流れたか誰も追えない。',
        'ロットとウェーハの履歴がきれいに揃う前にダッシュボードを作る。'
      ],
      uses: [
        'MES の更新や新しいファブの IT の範囲を決める：どのシステム、どのインターフェース、どのデータか。',
        'ロット、ウェーハ、装置、チャンバー、時刻をキーにした、歩留まり分析用のデータレイクを設計する。',
        '新しく入った IT 担当者に、生産中のファブでは単純に「サーバーを再起動」できない理由を説明する。'
      ],
      interview: [
        { q: 'MES にできて ERP にできないことは何ですか？', a: 'ERP は受注、コスト、在庫を金額で扱います。MES は現場を動かします。どのロットがどの工程にあり、どの装置で処理してよいか、ホールド、そして各ウェーハの全履歴です。' },
        { q: 'ファブのデータでロット ID とウェーハ ID がそれほど重要なのはなぜですか？', a: '装置データ、測定値、テスト結果、顧客への出荷を結び付けるキーだからです。これにより歩留まりの問題を装置、チャンバー、時間帯までたどれます。' }
      ]
    },
    'semi-fab-kpis': {
      facts: [
        ['リトルの法則', 'WIP = スループット × サイクルタイム。十分に長い期間、安定したラインで成り立つ'],
        ['X ファクター', 'サイクルタイム ÷ 正味の処理時間。低いほど待ちが少ない'],
        ['OEE', '1 台の装置について、可用性 × 性能 × 品質'],
        ['ボトルネック', 'ライン全体の生産量を制約している装置群'],
        ['月間ウェーハ投入数', 'ファブが投入するウェーハの数。基本的な能力の指標']
      ],
      pitfalls: [
        'すべての装置を稼働率 100% まで押し上げる：待ち行列が爆発し、サイクルタイムが跳ね上がる。',
        'ボトルネックが満杯なのに、生産を増やそうとウェーハを多く投入する：WIP が増えるだけ。',
        '平均サイクルタイムだけを報告する：顧客は遅い側の端を感じるので、ばらつきも追う。'
      ],
      uses: [
        '顧客に現実的なリードタイムを提示する。',
        '新しい装置をどこに入れれば最も生産が増えるかを判断する。',
        '特急ロットが速く流れるように WIP の上限を決める。'
      ],
      interview: [
        { q: 'ラインの WIP が 30,000 枚で、1 日 600 枚出荷します。平均サイクルタイムは何日ですか？', a: 'リトルの法則：30,000 ÷ 600 = 50 日。' },
        { q: 'ボトルネックを稼働率 99% で動かさないのはなぜですか？', a: '待ち時間はおおよそ u ÷ (1 − u) のように増えるので、100% 近くでは少しのばらつきで巨大な待ち行列と長いサイクルタイムが生まれます。少し能力の余裕を残すと流れが安定します。' }
      ]
    },
    'semi-spc-maps': {
      facts: [
        ['管理限界', 'ふつうは安定した工程の平均 ± 3σ。規格限界とは別物'],
        ['ランルール', '追加のルール（片側に 8 点連続など）で、点が限界を出る前にずれを捉える'],
        ['ウェーハマップ', 'ウェーハ上の全ダイの合否（またはビンコード）を示す図'],
        ['共通性分析', '不良ロットと良品ロットの共通点を比べる：装置、チャンバー、レシピ、時刻'],
        ['規格限界', '顧客や設計が求める範囲。管理限界は工程がふだん示す範囲']
      ],
      pitfalls: [
        '限界内の点が出るたびに装置を調整する：かえってばらつきが増える。',
        '管理限界と規格限界を取り違える。',
        '装置の履歴を確かめずに、パターンからの推測を 1 つだけ信じる。'
      ],
      uses: [
        'ルールが発報したら装置を自動で止め、被害ロットが増えるのを防ぐ。',
        'ウェーハマップと共通性の表から始める毎日の歩留まり会議。',
        'ウェーハマップのパターンを分類する画像モデルを学習させる。'
      ],
      interview: [
        { q: '管理図に「片側に 8 点連続」のようなルールを加えるのはなぜですか？', a: '小さく一定のずれを、どの点も 3σ の限界を越えるずっと前に捉えられるので、影響を受けるロットが減ります。' },
        { q: '共通性分析とは何ですか？', a: '不良ロットの履歴を良品ロットと比べ、不良ロットに共通するもの（装置、チャンバー、レシピの版、時間帯など）を見つけることです。' }
      ]
    }
  });
})();
