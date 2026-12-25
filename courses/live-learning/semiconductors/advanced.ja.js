/* Semiconductors & Electronics track — Advanced (level 'adv'): supply risk and the bullwhip effect, the rules a
 * chip company lives by (export controls, product content, automotive quality), and AI in the fab.
 * Uses the helpers in window.SEMI (core.js). Notes lines are found by EXACT text with SEMI.finder.
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * Every class and id starts with smc (CSS: core.css for smc-*, advanced.css for smc3-*).
 * People, companies, orders and figures are fictional examples. Rules are described as general education,
 * not legal advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var SEMI = window.SEMI;
  var tone = SEMI.tone, moral = SEMI.moral, hd = SEMI.hd, li = SEMI.li, field = SEMI.field, num = SEMI.num;
  var S = [];

  /* ======================= 1. Supply Risk and the Bullwhip ======================= */
  (function () {
    var L = [
      '# 供給リスクとブルウィップ効果',
      'Kitsune Logic は車載カメラ用チップ KL-7A を販売しています（例）',
      '',
      '# ブルウィップ効果',
      '- 自動車の購入者が注文を 10% 増やす',
      '- 各段階が安全在庫を積み増し、売れた分より多く注文する',
      '- 注文がチップメーカーに届くころには 60% 増えている',
      '',
      '# チップがすぐに増産できない理由',
      '- リードタイム：ファブ 12 週 + テストとパッケージ 4 週 + 輸送 2 週 = 18 週',
      '- 新しいファブの能力は数か月でなく数年かかる',
      '',
      '# リスク登録簿（発生可能性 × 影響度、1〜5）',
      '- チップのファウンドリが 1 社だけ：3 × 5 = 15',
      '- パッケージ基板の不足：3 × 4 = 12',
      '- ファブ近くの地震：2 × 5 = 10',
      '- 古い部品の生産終了通知：4 × 2 = 8',
      '',
      '# 対策',
      '- 2 社目のファブを認定する・バッファ在庫を持つ・長期契約を結ぶ',
      '- ファウンドリ 1 社、2 社目の認定後：2 × 3 = 6'
    ];
    var at = SEMI.finder(L, 'semi-supply-risk');
    var TIERS = [['自動車の購入者', 'gray', 10], ['自動車メーカー', 'blue', 20], ['Tier 1 サプライヤー', 'purple', 35], ['Kitsune Logic', 'red', 60]];
    var LEAD = [['ファブ', 12, 'smc-k4'], ['テスト + パッケージ', 4, 'smc-k3'], ['輸送', 2, 'smc-k2']];
    var LT = LEAD.reduce(function (s, x) { return s + x[1]; }, 0);
    var RISK = [['ファウンドリ 1 社のみ', 3, 5], ['基板の不足', 3, 4], ['ファブ近くの地震', 2, 5], ['生産終了通知', 4, 2]];
    var SC = RISK.map(function (r) { return r[1] * r[2]; });
    var AFTER = 2 * 3;
    if (LT !== 18 || SC.join(' ') !== '15 12 10 8' || AFTER !== 6 ||
        TIERS.some(function (t, k) { return k && t[2] <= TIERS[k - 1][2]; }) || TIERS[3][2] / TIERS[0][2] !== 6) throw new Error('semi-supply-risk: data drifted');
    var TX = function (k) { return 20 + k * 195; };
    var nid = function (k) { return 'smc3-sr-n' + k; };
    S.push({
      level: 'adv', id: 'semi-supply-risk', title: '供給リスクとブルウィップ効果', pillar: 'リスク', file: 'supply-risk.md',
      tag: '需要の小さな変化がチェーンをさかのぼるほど<b>大きな振れ</b>になり、チップの製造には数か月かかります。リスクには早めに備えます。',
      code: L.join('\n'),
      html:
        svg([0, 1, 2].map(function (k) { return wire('smc3-sr-w' + k, 'M' + (TX(k) + 172) + ' 50 L' + (TX(k + 1) - 2) + ' 50', {}); }).join('')) +
        TIERS.map(function (t, k) {
          return I(nid(k), TX(k), 20, '<b>' + t[0] + '</b>', { w: 170, h: 60, cls: 'card smc-node ' + t[1] + ' hidden' }) +
            I('smc3-sr-t' + k, TX(k) + 35, 92, '+' + t[2] + '%', { w: 100, cls: 'smc-tag hidden', style: '--c:var(--' + t[1] + ')' }) +
            I('smc3-sr-bar' + k, TX(k) + 60, 128, '<i class="smc3-vbar" id="smc3-sr-v' + k + '"></i>', { w: 50, h: 86, cls: 'hidden' });
        }).join('') +
        I('smc3-sr-lead', 20, 222, hd('新規注文のリードタイム') +
          '<div class="smc-stack">' + LEAD.map(function (x, k) { return '<i class="' + x[2] + '" id="smc3-sr-s' + k + '"></i>'; }).join('') + '</div>' +
          LEAD.map(function (x, k) { return '<div class="field hidden" id="smc3-sr-l' + k + '"><i><span class="smc-key ' + x[2] + '"></span>' + x[0] + '</i><b>' + x[1] + ' 週</b></div>'; }).join('') +
          '<div class="field hidden" id="smc3-sr-cap"><i>新ファブの能力</i><b>数年</b></div>',
          { w: 370, cls: 'card blue hidden' }) +
        I('smc3-sr-risk', 410, 222, hd('リスク登録簿 · スコア = 可能性 × 影響') +
          RISK.map(function (r, k) { return '<div class="hidden" id="smc3-sr-r' + k + '">' + SEMI.bar('smc3-sr-rb' + k, r[0], ['red', 'amber', 'amber', 'green'][k], 150) + '</div>'; }).join(''),
          { w: 370, cls: 'card gray hidden' }) +
        moral('smc3-sr-moral', '振れを見込み、リードタイムを知り、最大のリスクから手を打つ'),
      steps: [
        { line: at('# 供給リスクとブルウィップ効果', 'Kitsune Logic は車載カメラ用チップ KL-7A を販売しています（例）'),
          say: 'Kitsune の <b>KL-7A</b> は車載カメラに使われます。注文は、自動車の購入者、自動車メーカー、Tier 1 サプライヤー、そして Kitsune へと伝わります。',
          run: function (a) {
            TIERS.forEach(function (t, k) { a.later(150 * k, function () { a.show(nid(k)); }); });
            a.later(600, function () { a.draw('smc3-sr-w0 smc3-sr-w1 smc3-sr-w2'); });
          }, wait: 3800 },
        { line: at('# ブルウィップ効果', '- 自動車の購入者が注文を 10% 増やす'),
          say: '自動車の購入者が今四半期、注文を <b>10%</b> 増やします。需要としてはよくある小さな変化です。',
          run: function (a) { a.show('smc3-sr-t0 smc3-sr-bar0'); a.css('smc3-sr-v0', 'height', (TIERS[0][2] * 1.4) + 'px'); }, wait: 3400 },
        { line: at('- 各段階が安全在庫を積み増し、売れた分より多く注文する'),
          say: 'どの段階も品切れを恐れて<b>安全在庫</b>を積み増し、売れた分より多く注文します。+20%、さらに +35% です。',
          run: function (a) {
            [1, 2].forEach(function (k, j) {
              a.later(700 * j, function () {
                a.send(nid(k - 1), nid(k), '注文');
                a.show('smc3-sr-t' + k + ' smc3-sr-bar' + k); a.css('smc3-sr-v' + k, 'height', (TIERS[k][2] * 1.4) + 'px');
              });
            });
          }, wait: 4200 },
        { line: at('- 注文がチップメーカーに届くころには 60% 増えている'),
          say: 'Kitsune に届く注文は <b>60%</b> 増。実際の変化の 6 倍です。需要が落ち着くと振れは逆転し、過剰在庫になります。これが<b>ブルウィップ効果</b>です。',
          run: function (a) {
            a.send(nid(2), nid(3), '注文', 'bad');
            a.show('smc3-sr-t3 smc3-sr-bar3'); a.css('smc3-sr-v3', 'height', (TIERS[3][2] * 1.4) + 'px'); a.flash(nid(3));
          }, wait: 4600 },
        { line: at('# チップがすぐに増産できない理由', '- リードタイム：ファブ 12 週 + テストとパッケージ 4 週 + 輸送 2 週 = 18 週'),
          say: 'Kitsune はすぐには増産できません。新しい注文には約 <b>18 週</b>かかります。ファブで 12 週、テストとパッケージで 4 週、輸送で 2 週です。',
          run: function (a) {
            a.show('smc3-sr-lead');
            LEAD.forEach(function (x, k) { a.later(250 * k, function () { a.show('smc3-sr-l' + k); a.css('smc3-sr-s' + k, 'width', (x[1] / LT * 100) + '%'); }); });
          }, wait: 4400 },
        { line: at('- 新しいファブの能力は数か月でなく数年かかる'),
          say: 'しかもファウンドリが満杯なら、能力を増やすには新しい装置か新しいファブが必要で、数か月ではなく<b>数年</b>かかります。',
          run: function (a) { a.show('smc3-sr-cap'); a.flash('smc3-sr-cap'); }, wait: 3600 },
        { line: at('# リスク登録簿（発生可能性 × 影響度、1〜5）', '- チップのファウンドリが 1 社だけ：3 × 5 = 15', '- パッケージ基板の不足：3 × 4 = 12', '- ファブ近くの地震：2 × 5 = 10', '- 古い部品の生産終了通知：4 × 2 = 8'),
          say: '<b>リスク登録簿</b>では各リスクを発生可能性 × 影響度で採点します。最上位は、KL-7A を作れるのが<b>ファウンドリ 1 社だけ</b>という点です（3 × 5 = 15）。',
          run: function (a) {
            a.show('smc3-sr-risk');
            RISK.forEach(function (r, k) {
              a.later(250 * k, function () { a.show('smc3-sr-r' + k); a.css('smc3-sr-rb' + k + '-f', 'width', (SC[k] / 25 * 100) + '%'); a.text('smc3-sr-rb' + k + '-v', String(SC[k])); });
            });
          }, wait: 4600 },
        { line: at('# 対策', '- 2 社目のファブを認定する・バッファ在庫を持つ・長期契約を結ぶ'),
          say: '対策には先行投資が必要です。<b>2 社目のファブ</b>を認定し、<b>バッファ在庫</b>を持ち、能力確保の<b>長期契約</b>を結びます。',
          run: function (a) { a.flash('smc3-sr-r0'); }, wait: 3800 },
        { line: at('- ファウンドリ 1 社、2 社目の認定後：2 × 3 = 6'),
          say: '2 社目の供給元を認定すると、最大リスクは 15 から <b>6</b> に下がります。自動車メーカーがまさに求めることです。',
          run: function (a) {
            a.css('smc3-sr-rb0-f', 'width', (AFTER / 25 * 100) + '%'); a.text('smc3-sr-rb0-v', SC[0] + ' → ' + AFTER);
            a.rm('smc3-sr-rb0-f', SEMI.TONES); a.add('smc3-sr-rb0-f', 'green');
          }, wait: 4000 },
        { say: '<b>振れ</b>を見込み、リードタイムを知り、最大のリスクから手を打ちましょう。',
          run: function (a) { a.show('smc3-sr-moral'); }, wait: 3200 }
      ]
    });
  })();

  /* ======================= 2. Rules a Chip Company Lives By ======================= */
  (function () {
    var L = [
      '# チップ企業が守るルール',
      '一般的な学習用の説明であり、法的助言ではありません',
      '',
      '# 輸出管理：注文ごとの 4 つの問い',
      '- 1. 品目は何か？（規制上の分類）',
      '- 2. どこへ行くのか？（仕向地）',
      '- 3. 誰が受け取るのか？（取引禁止リストと照合）',
      '- 4. 何に使われるのか？（最終用途）',
      '- 日本：外国為替及び外国貿易法（外為法）',
      '- 米国の規則（EAR）は米国外で作られた一部の品目にも及ぶことがある',
      '',
      '# Kitsune への 3 件の注文',
      '- 注文 A：カメラ用チップ、審査済みの顧客 → 出荷',
      '- 注文 B：同じチップ、顧客が取引禁止リストに掲載 → 停止',
      '- 注文 C：AI アクセラレーター、規制品目 → まず許可',
      '',
      '# 製品に何が含まれるか',
      '- RoHS（EU）：鉛などの有害物質を制限',
      '- 紛争鉱物：スズ、タンタル、タングステン、金の出所を報告',
      '',
      '# 自動車向けに売る',
      '- AEC-Q100：チップを車載用に認定するストレス試験',
      '- IATF 16949：自動車サプライチェーンの品質マネジメント',
      '- ISO 26262：機能安全',
      '- 認定済みの部品を変える → まず顧客に通知（PCN）'
    ];
    var at = SEMI.finder(L, 'semi-rules');
    var GATES = [['1', '品目？'], ['2', '仕向地？'], ['3', '相手？'], ['4', '用途？']];
    var GX = function (k) { return 150 + k * 122; };
    /* orders: [label, row y, gate index where it stops (-1 = passes), result, tone] */
    var ORD = [['A · カメラ用チップ', 118, -1, '輸送', 'green'], ['B · カメラ用チップ', 164, 2, '停止', 'red'], ['C · AI アクセラレーター', 210, 0, 'まず許可', 'amber']];
    var RES_X = 650;
    if (ORD.filter(function (o) { return o[2] < 0; }).length !== 1 || GX(3) + 108 > RES_X) throw new Error('semi-rules: layout drifted');
    var gid = function (k) { return 'smc3-ru-g' + k; };
    S.push({
      level: 'adv', id: 'semi-rules', title: 'チップ企業が守るルール', pillar: '規制', file: 'rules.md',
      tag: 'すべての注文は<b>輸出審査</b>を通り、すべての製品は<b>含有物質の規則</b>を満たし、車載チップにはさらに<b>認定</b>が必要です。',
      code: L.join('\n'),
      html:
        GATES.map(function (g, k) {
          return I(gid(k), GX(k), 20, '<small>' + g[0] + '</small><b>' + g[1] + '</b>', { w: 108, h: 62, cls: 'card smc-stn gray hidden' });
        }).join('') +
        I('smc3-ru-lane', 140, 106, '', { w: 500, h: 136, cls: 'smc3-lane hidden' }) +
        ORD.map(function (o, k) {
          return I('smc3-ru-o' + k, 20, o[1], o[0], { w: 120, cls: 'smc3-tok hidden' }) +
            I('smc3-ru-r' + k, RES_X, o[1], o[3], { w: 130, cls: 'smc-tag hidden', style: '--c:var(--' + o[4] + ')' });
        }).join('') +
        I('smc3-ru-law', 20, 258, hd('どの法律？') + li('日本：<b>外国為替及び外国貿易法</b>（外為法）') + li('米国：<b>EAR</b>。米国外で作られた一部の品目にも及ぶ'),
          { w: 760, cls: 'card purple hidden' }) +
        I('smc3-ru-prod', 20, 258, hd('製品に何が含まれるか') + li('<b>RoHS</b>（EU）：鉛などの有害物質を制限') + li('<b>紛争鉱物</b>：スズ、タンタル、タングステン、金の出所'),
          { w: 370, cls: 'card green hidden' }) +
        I('smc3-ru-car', 410, 258, hd('自動車向けに売る') + li('<b>AEC-Q100</b> ストレス試験 · <b>IATF 16949</b> 品質') + li('<b>ISO 26262</b> 機能安全') +
          '<div class="hidden" id="smc3-ru-pcn">' + li('認定部品の変更 → <b>まず PCN</b>') + '</div>',
          { w: 370, cls: 'card blue hidden' }) +
        moral('smc3-ru-moral', '注文はすべて審査し、製品の中身を知り、車載部品を黙って変えない'),
      steps: [
        { line: at('# チップ企業が守るルール', '一般的な学習用の説明であり、法的助言ではありません'),
          say: 'チップは電話にも車にも兵器にも使われるため、各国政府は行き先を監視しています。このレッスンは<b>一般的な学習用</b>で、法的助言ではありません。',
          run: function (a) { GATES.forEach(function (g, k) { a.show(gid(k)); }); a.show('smc3-ru-lane'); }, wait: 3800 },
        { line: at('# 輸出管理：注文ごとの 4 つの問い', '- 1. 品目は何か？（規制上の分類）', '- 2. どこへ行くのか？（仕向地）'),
          say: '<b>輸出管理</b>では、すべての注文に 4 つの問いを立てます。1 つ目：品目は何で、規制リストに載っているか？ 2 つ目：どこへ行くのか？',
          run: function (a) { [0, 1].forEach(function (k) { tone(a, gid(k), 'blue'); }); }, wait: 4200 },
        { line: at('- 3. 誰が受け取るのか？（取引禁止リストと照合）', '- 4. 何に使われるのか？（最終用途）'),
          say: '3 つ目：<b>誰が</b>受け取るのか？ 買い手を取引禁止リストと照合します。4 つ目：<b>最終用途</b>は何か？ 軍事用途なら、簡単な部品でも許可が必要になることがあります。',
          run: function (a) { [2, 3].forEach(function (k) { tone(a, gid(k), 'blue'); }); }, wait: 4400 },
        { line: at('- 日本：外国為替及び外国貿易法（外為法）', '- 米国の規則（EAR）は米国外で作られた一部の品目にも及ぶことがある'),
          say: '日本の主な法律は<b>外国為替及び外国貿易法</b>です。米国の規則（<b>EAR</b>）も、米国外で作られた一部の品目に及ぶことがあります。',
          run: function (a) { a.show('smc3-ru-law'); }, wait: 4200 },
        { line: at('# Kitsune への 3 件の注文', '- 注文 A：カメラ用チップ、審査済みの顧客 → 出荷'),
          say: '注文 A：審査済みの顧客向けのカメラ用チップ。4 つの関門をすべて通過し、<b>出荷</b>されます。',
          run: function (a) {
            a.hide('smc3-ru-law'); a.show('smc3-ru-o0'); a.move('smc3-ru-o0', RES_X - 128, ORD[0][1]);
            a.later(1400, function () { a.show('smc3-ru-r0'); });
          }, wait: 4000 },
        { line: at('- 注文 B：同じチップ、顧客が取引禁止リストに掲載 → 停止'),
          say: '注文 B：同じチップですが、買い手が<b>取引禁止リスト</b>に載っています。関門 3 で止まり、何も出荷されません。',
          run: function (a) {
            a.show('smc3-ru-o1'); a.move('smc3-ru-o1', GX(2) - 6, ORD[1][1]); tone(a, gid(2), 'red');
            a.later(1400, function () { a.show('smc3-ru-r1'); a.add('smc3-ru-o1', 'smc3-stop'); });
          }, wait: 4000 },
        { line: at('- 注文 C：AI アクセラレーター、規制品目 → まず許可'),
          say: '注文 C：高性能な <b>AI アクセラレーター</b>で、規制品目です。出荷の前に政府の<b>許可</b>が必要です。',
          run: function (a) {
            a.show('smc3-ru-o2'); a.move('smc3-ru-o2', GX(0) - 6, ORD[2][1]); tone(a, gid(0), 'amber');
            a.later(1400, function () { a.show('smc3-ru-r2'); a.add('smc3-ru-o2', 'smc3-wait'); });
          }, wait: 4000 },
        { line: at('# 製品に何が含まれるか', '- RoHS（EU）：鉛などの有害物質を制限', '- 紛争鉱物：スズ、タンタル、タングステン、金の出所を報告'),
          say: 'ルールはチップの<b>中身</b>にも及びます。<b>RoHS</b> は鉛などの物質を制限し、買い手はスズ、タンタル、タングステン、金の出所を尋ねます。',
          run: function (a) { a.show('smc3-ru-prod'); }, wait: 4400 },
        { line: at('# 自動車向けに売る', '- AEC-Q100：チップを車載用に認定するストレス試験', '- IATF 16949：自動車サプライチェーンの品質マネジメント', '- ISO 26262：機能安全'),
          say: '車載チップにはさらに、<b>AEC-Q100</b> のストレス試験、<b>IATF 16949</b> の品質システム、<b>ISO 26262</b> の機能安全の取り組みが必要です。',
          run: function (a) { a.show('smc3-ru-car'); }, wait: 4400 },
        { line: at('- 認定済みの部品を変える → まず顧客に通知（PCN）'),
          say: '認定を受けた車載チップは固定されます。工程、拠点、材料のどれを変えるにも、まず顧客への <b>PCN</b>（製品変更通知）が必要です。',
          run: function (a) { a.show('smc3-ru-pcn'); a.flash('smc3-ru-car'); a.show('smc3-ru-moral'); }, wait: 4400 }
      ]
    });
  })();

  /* ======================= 3. AI in the Fab ======================= */
  (function () {
    var L = [
      '# ファブの AI',
      'Hoshi の Line 2：確認すべき欠陥画像が 1 日 1,000 枚（例）',
      '',
      '# 欠陥の分類',
      '- 検査装置が欠陥の疑いがある箇所をすべて撮影する',
      '- モデルが各画像を分類：キラー欠陥か、ニューサンスか',
      '- テストセット：ラベル付き画像 1,000 枚、本物のキラー欠陥は 100 件',
      '',
      '# 十分に使えるか？',
      '- モデルは 110 件を検出：本物のキラー 90、誤検出 20、見逃し 10',
      '- 適合率 = 90 ÷ 110 = 81.8% · 再現率 = 90 ÷ 100 = 90.0%',
      '- しきい値を下げる：180 件を検出し 97 件を捕捉 → 再現率 97.0%、適合率 53.9%',
      '',
      '# 人が判断に関わり続ける',
      '- エンジニアは 1,000 枚すべてでなく、検出された画像を確認する',
      '- キラーの見逃しは高くつく：再現率を重視して調整し、適合率を確かめる',
      '',
      '# バーチャルメトロロジーと保全',
      '- 装置のセンサーデータから膜厚を予測する',
      '- 全ウェーハでなく 25 枚に 1 枚だけ測定する',
      '- センサーの傾向で部品の故障前に警告する（予知保全）'
    ];
    var at = SEMI.finder(L, 'semi-ai-fab');
    var TOTAL = 1000, POS = 100;
    var cm = function (tp, flagged) { return { tp: tp, fp: flagged - tp, fn: POS - tp, tn: TOTAL - POS - (flagged - tp), flagged: flagged }; };
    var M1 = cm(90, 110), M2 = cm(97, 180);
    var prec = function (m) { return m.tp / m.flagged; }, rec = function (m) { return m.tp / POS; };
    var p1 = (prec(M1) * 100).toFixed(1), r1 = (rec(M1) * 100).toFixed(1), p2 = (prec(M2) * 100).toFixed(1), r2 = (rec(M2) * 100).toFixed(1);
    if (M1.fp !== 20 || M1.fn !== 10 || M1.tn !== 880 || M2.fp !== 83 || M2.fn !== 3 || M2.tn !== 817 ||
        M1.tp + M1.fp + M1.fn + M1.tn !== TOTAL || p1 !== '81.8' || r1 !== '90.0' || p2 !== '53.9' || r2 !== '97.0') throw new Error('semi-ai-fab: data drifted');
    var CM = 'smc3-ai-cm', MET = 'smc3-ai-met';
    var cell = function (k, label, t) { return '<div class="smc3-cell ' + t + '" id="smc3-ai-c' + k + '"><small>' + label + '</small><b id="smc3-ai-c' + k + 'v">–</b></div>'; };
    var setCm = function (a, m) {
      a.text('smc3-ai-c0v', String(m.tp)); a.text('smc3-ai-c1v', String(m.fp)); a.text('smc3-ai-c2v', String(m.fn)); a.text('smc3-ai-c3v', String(m.tn));
    };
    var setMet = function (a, m, p, r) {
      a.css('smc3-ai-pb-f', 'width', p + '%'); a.text('smc3-ai-pb-v', p + '%');
      a.css('smc3-ai-rb-f', 'width', r + '%'); a.text('smc3-ai-rb-v', r + '%');
      a.text('smc3-ai-flag', '確認対象：<b>' + m.flagged + ' / ' + num(TOTAL) + '</b>');
    };
    var nodes = [['smc3-ai-tool', 20, '検査装置', 'images', 'gray'], ['smc3-ai-model', 230, 'モデル', 'キラーか、ニューサンスか？', 'purple']];
    S.push({
      level: 'adv', id: 'semi-ai-fab', title: 'ファブの AI', pillar: 'AI', file: 'ai-in-the-fab.md',
      tag: 'AI は欠陥画像を分類し、測定値を予測します。ただし評価は<b>適合率と再現率</b>で行い、人も判断に関わり続けます。',
      code: L.join('\n'),
      html:
        svg(wire('smc3-ai-w0', 'M192 56 L228 56', {}) + wire('smc3-ai-w1', 'M402 46 L448 34', {}) + wire('smc3-ai-w2', 'M402 66 L448 96', {}) +
          wire('smc3-ai-w3', 'M600 34 L638 56', {})) +
        nodes.map(function (n) { return I(n[0], n[1], 26, '<b>' + n[2] + '</b><small>' + n[3] + '</small>', { w: 172, h: 60, cls: 'card smc-node ' + n[4] + ' hidden' }); }).join('') +
        I('smc3-ai-kill', 450, 12, '<b>キラー</b>', { w: 150, h: 44, cls: 'card smc-node red hidden' }) +
        I('smc3-ai-nui', 450, 74, '<b>ニューサンス</b>', { w: 150, h: 44, cls: 'card smc-node green hidden' }) +
        I('smc3-ai-rev', 640, 26, '<b>エンジニア</b><small>検出分を確認</small>', { w: 140, h: 60, cls: 'card smc-node blue hidden' }) +
        I(CM, 20, 140, hd('テストセット：ラベル付き画像 1,000 枚') +
          '<div class="smc3-cmh"><span></span><span>本物のキラー</span><span>ニューサンス</span></div>' +
          '<div class="smc3-cmr"><span>検出</span>' + cell(0, 'caught', 'green') + cell(1, 'false alarm', 'amber') + '</div>' +
          '<div class="smc3-cmr"><span>非検出</span>' + cell(2, 'missed', 'red') + cell(3, 'correctly ignored', 'gray') + '</div>',
          { w: 380, cls: 'card gray hidden' }) +
        I(MET, 420, 140, hd('どれだけ良いか？') + SEMI.bar('smc3-ai-pb', '適合率', 'purple', 90) + SEMI.bar('smc3-ai-rb', '再現率', 'blue', 90) +
          '<div class="smc-txt" id="smc3-ai-flag" style="margin-top:10px"></div>', { w: 360, cls: 'card purple hidden' }) +
        I('smc3-ai-vm', 420, 140, hd('バーチャルメトロロジー') + field('実測', '25 枚に 1 枚') + field('予測の元', 'sensor data') +
          field('予測誤差', '± 0.4 nm') + field('管理限界', '± 3 nm'), { w: 360, cls: 'card green hidden' }) +
        moral('smc3-ai-moral', 'モデルは適合率と再現率で測り、難しいケースは人が見る'),
      steps: [
        { line: at('# ファブの AI', 'Hoshi の Line 2：確認すべき欠陥画像が 1 日 1,000 枚（例）'),
          say: 'Hoshi の Line 2 では 1 日に約 <b>1,000</b> 枚の欠陥画像が出ます。エンジニアがすべてを細かく見ることはできません。',
          run: function (a) { a.show('smc3-ai-tool'); }, wait: 3400 },
        { line: at('# 欠陥の分類', '- 検査装置が欠陥の疑いがある箇所をすべて撮影する'),
          say: '<b>検査装置</b>がウェーハを走査し、おかしく見える箇所をすべて撮影します。そのほとんどは無害な<b>ニューサンス</b>です。',
          run: function (a) { a.show('smc3-ai-model'); a.draw('smc3-ai-w0'); a.send('smc3-ai-tool', 'smc3-ai-model', '画像'); }, wait: 3800 },
        { line: at('- モデルが各画像を分類：キラー欠陥か、ニューサンスか'),
          say: '画像モデルが各画像を分類します。チップを壊しうる<b>キラー</b>欠陥か、無視してよいニューサンスかです。',
          run: function (a) {
            a.show('smc3-ai-kill smc3-ai-nui'); a.draw('smc3-ai-w1 smc3-ai-w2');
            a.send('smc3-ai-model', 'smc3-ai-kill', 'キラー', 'bad');
            a.later(700, function () { a.send('smc3-ai-model', 'smc3-ai-nui', 'ニューサンス', 'ok'); });
          }, wait: 4000 },
        { line: at('- テストセット：ラベル付き画像 1,000 枚、本物のキラー欠陥は 100 件'),
          say: '信頼する前に、モデルが見たことのない<b>ラベル付き画像 1,000 枚</b>でテストします。専門家はそのうち <b>100</b> 件を本物のキラーと判定しています。',
          run: function (a) { a.show(CM); }, wait: 4000 },
        { line: at('# 十分に使えるか？', '- モデルは 110 件を検出：本物のキラー 90、誤検出 20、見逃し 10'),
          say: 'モデルは <b>110</b> 枚を検出します。本物のキラー 90 件と誤検出 20 件です。本物のキラーを <b>10 件見逃します</b>。',
          run: function (a) { setCm(a, M1); a.flash('smc3-ai-c0 smc3-ai-c2'); }, wait: 4200 },
        { line: at('- 適合率 = 90 ÷ 110 = 81.8% · 再現率 = 90 ÷ 100 = 90.0%'),
          say: '<b>適合率</b>：検出したもののうち本物はいくつか？ 90 ÷ 110 = 81.8%。<b>再現率</b>：本物のキラーのうち捕捉できたのはいくつか？ 90% です。',
          run: function (a) { a.show(MET); setMet(a, M1, p1, r1); }, wait: 4600 },
        { line: at('- しきい値を下げる：180 件を検出し 97 件を捕捉 → 再現率 97.0%、適合率 53.9%'),
          say: 'モデルのしきい値を下げると、キラーを <b>97</b> 件捕捉します（再現率 97%）。ただし 180 枚を検出するので、適合率は <b>53.9%</b> に下がります。トレードオフです。',
          run: function (a) { setCm(a, M2); setMet(a, M2, p2, r2); a.flash('smc3-ai-c1'); }, wait: 4600 },
        { line: at('# 人が判断に関わり続ける', '- エンジニアは 1,000 枚すべてでなく、検出された画像を確認する', '- キラーの見逃しは高くつく：再現率を重視して調整し、適合率を確かめる'),
          say: 'エンジニアは 1,000 枚ではなく、検出された <b>180</b> 枚を確認すればよくなります。キラーの見逃しは誤検出よりはるかに高くつくので、ファブは<b>再現率</b>を重視して調整します。',
          run: function (a) { a.show('smc3-ai-rev'); a.draw('smc3-ai-w3'); a.send('smc3-ai-kill', 'smc3-ai-rev', '180'); }, wait: 4400 },
        { line: at('# バーチャルメトロロジーと保全', '- 装置のセンサーデータから膜厚を予測する', '- 全ウェーハでなく 25 枚に 1 枚だけ測定する', '- センサーの傾向で部品の故障前に警告する（予知保全）'),
          say: '<b>バーチャルメトロロジー</b>は装置のセンサーデータから各ウェーハの膜厚を予測するので、ファブは 25 枚に 1 枚だけ測定します。センサーの傾向は部品の劣化も知らせます。',
          run: function (a) { a.hide(MET); a.show('smc3-ai-vm'); }, wait: 4600 },
        { say: 'モデルは<b>適合率と再現率</b>で測り、難しいケースは人が見ましょう。',
          run: function (a) { a.show('smc3-ai-moral'); }, wait: 3200 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'semi-supply-risk': {
      facts: [
        ['ブルウィップ効果', 'サプライチェーンをさかのぼるごとに注文の振れが大きくなること'],
        ['リードタイム', '注文から納品までの時間。チップではしばしば数か月'],
        ['セカンドソース', '同じ部品を供給できる、認定済みの別のファブやサプライヤー'],
        ['LTA', '長期契約（LTA）：数年にわたる数量と能力の確約'],
        ['EOL / 最終購入（ラストタイムバイ）', 'サプライヤーが部品の生産を終え、顧客が最後の注文を出すこと']
      ],
      pitfalls: [
        '品不足のときに慌てた予測で注文し、品不足が終わると過剰在庫を抱える。',
        '顧客による認定が終わる前に、セカンドソースを使えるものとして数える。',
        'リスクを年に 1 回採点したきり、更新しない。'
      ],
      uses: [
        '自動車メーカーのチップ調達のリスク登録簿を作る。',
        'リードタイムの長い部品のバッファ在庫をどれだけ持つか決める。',
        '実際の最終需要をサプライヤーと共有し、ブルウィップ効果を抑える。'
      ],
      interview: [
        { q: 'ブルウィップ効果の原因は何ですか？', a: '各段階が受け取った注文をもとに予測し、安全在庫を積み、注文をまとめ、品不足のときは過剰に注文することがあります。実需の小さな変化が、上流では大きな振れになります。' },
        { q: '買い手はチップの単一調達先リスクをどう減らせますか？', a: '2 社目のファブかピン互換の部品を認定し、バッファ在庫を持ち、長期契約を結び、予測を早めにサプライヤーと共有します。' }
      ]
    },
    'semi-rules': {
      facts: [
        ['輸出管理', '特定の貨物、ソフトウェア、技術の行き先を政府が管理すること'],
        ['取引禁止先の審査', '顧客や取引先を公式の規制リストと照合すること'],
        ['RoHS', '電気・電子機器に含まれる鉛などの有害物質を制限する EU の規則'],
        ['AEC-Q100', '車に使う集積回路のためのストレス試験による認定'],
        ['IATF 16949', '自動車サプライチェーンの品質マネジメント規格'],
        ['PCN', '変更の前に顧客へ送る製品変更通知']
      ],
      pitfalls: [
        '顧客を登録時に一度審査したきり、二度と審査しない。',
        '安い部品やよくある部品だから規制対象外だと思い込む。',
        '車載チップの材料、拠点、装置を顧客に通知せずに変える。'
      ],
      uses: [
        '受注システムに取引禁止先の自動審査を組み込む。',
        '顧客からの含有物質や紛争鉱物の調査に回答する。',
        '車に搭載されるチップの認定期間を計画する。'
      ],
      interview: [
        { q: '輸出審査の背後にある 4 つの問いを挙げてください。', a: '品目は何か（分類）、どこへ行くのか、誰が受け取るのか、何に使われるのか、です。' },
        { q: '自動車メーカーが変更通知を強く求めるのはなぜですか？', a: '認定された部品は、特定の条件のもとで実証されています。工程、材料、拠点が変われば信頼性も変わりうるので、顧客が先に評価できる必要があります。' }
      ]
    },
    'semi-ai-fab': {
      facts: [
        ['適合率', '検出したもののうち、本当に陽性だった割合'],
        ['再現率', '本当の陽性のうち、モデルが捕捉した割合'],
        ['しきい値', 'これを超えるとモデルが検出とするスコア。適合率と再現率を引き換えにする'],
        ['バーチャルメトロロジー', '全ウェーハを測る代わりに、装置のセンサーデータから測定値を予測すること'],
        ['予知保全', 'センサーの傾向を使い、部品が壊れる前に保守すること']
      ],
      pitfalls: [
        '正解率だけを報告する：画像の 90% がニューサンスなら、何も検出しないモデルでも正解率は 90%。',
        '学習に使った画像でテストする。',
        '工程が変わった後もモデルを確認せずに動かす：再学習して再テストする。'
      ],
      uses: [
        'キラー欠陥の捕捉を保ったまま、手作業の画像確認を減らす。',
        '測定するウェーハを減らし、計測の時間を節約する。',
        'センサーの傾向から保守の時間枠を計画する。'
      ],
      interview: [
        { q: '欠陥分類の評価に正解率が向かないのはなぜですか？', a: 'クラスが不均衡で、画像のほとんどはニューサンスです。まれなキラー欠陥を無視しても正解率は高く見えます。大事なことは適合率と再現率でわかります。' },
        { q: '分類器のしきい値を下げるのはどんなときですか？', a: 'キラー欠陥のように、陽性の見逃しが誤検出よりはるかに高くつくときです。再現率は上がり、適合率は下がり、人が確認する件数が増えます。' }
      ]
    }
  });
})();
