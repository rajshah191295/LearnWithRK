/* Food & Beverage track: Advanced lessons (level 'adv'): HACCP and food safety, allergen control, and AI
 * demand forecasting. Reuses the stage kit window.TFOODBEV from core.js. Stage is 800 x 450 px.
 * Notes panel: steps find their lines by key with at(). Every step paints its full end state with st.paint().
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * Every class and id starts with tfoodbevera- (CSS: advanced.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var K = window.TFOODBEV;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li;
  var S = [];

  /* ======================= 1. HACCP ======================= */
  (function () {
    var st = K.stage('tfoodbevera-a1-');
    var I = st.I;
    var nt = K.notes('haccp-food-safety', [
      ['h1', '# HACCP: 食品が危険になりうる工程を管理する'],
      ['haz', '1. 危害要因を挙げる: 細菌、ウイルス、アレルゲン、異物'],
      ['ccp', '2. 重要管理点（CCP）を決める'],
      ['lim', '3. 管理基準を決める: 中心温度75 °Cで1分以上'],
      ['mon', '4. モニタリング: バッチごとに測って記録する'],
      ['cor', '5. 基準を外れたときの改善措置'],
      ['ver', '6. 計画が機能しているか検証 · 7. 記録を残す'],
      ['', ''],
      ['h2', '# 日本では'],
      ['jp1', '食品衛生法: 食品等事業者にHACCPに沿った衛生管理を義務化、2021年6月から完全施行'],
      ['jp2', '小規模な飲食店は業界団体の手引書に沿った簡易な方法でよい'],
      ['', ''],
      ['take', '→ 記録がなければ証明できない: 記録も調理の一部']
    ]);
    var at = nt.at;
    /* karaage process: [key, step, hazard, tone] */
    var P = [['p0', '受入', 'ぬるい納品', 'blue'], ['p1', '保管', '冷蔵庫がぬるい', 'blue'],
      ['p2', '仕込み', '生肉の汁', 'amber'], ['p3', '揚げ', '加熱不足', 'red'], ['p4', '提供', '汚れた手', 'green']];
    var NX = function (k) { return 20 + k * 154; }, NW = 140, NY = 48, NH = 58;
    var nodes = P.map(function (p) { return p[0]; });
    var LIM = 75;
    /* frying log: [batch, time, core °C] ; batch 3 fails, then is re-checked */
    var LOG = [['1', '17:05', 82], ['2', '17:20', 78], ['3', '17:40', 71], ['3 再測定', '17:42', 79]];
    var FAIL = LOG.filter(function (r) { return r[2] < LIM; }).length;
    if (FAIL !== 1 || LOG[2][2] >= LIM || LOG[3][2] < LIM) throw new Error('haccp-food-safety: data');
    var logTable = function (n, hiFail) {
      var rows = LOG.slice(0, n).map(function (r) {
        var ok = r[2] >= LIM;
        return [r[0], r[1], r[2] + ' °C', ok ? '<span class="tfoodbevera-ok">OK</span>' : '<span class="tfoodbevera-ng">基準未満</span>', ok ? 'KS' : 'KS → 揚げ直し'];
      });
      return hd('フライヤー記録 · 中心温度') + K.table(['バッチ', '時刻', '中心', '判定', 'サイン'], rows, hiFail ? 2 : -1);
    };
    var wires = range(4).map(function (k) { return st.W('w' + k, 'M ' + (NX(k) + NW + 2) + ' ' + (NY + NH / 2) + ' L ' + (NX(k + 1) - 2) + ' ' + (NY + NH / 2), {}); }).join('');
    var FLOW = nodes.concat(['w0', 'w1', 'w2', 'w3']).join(' ');
    var HZ = 'z0 z1 z2 z3 z4';
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var log = function (a, n, f) { st.text(a, 'log', logTable(n, f)); };
    var ccp = function (a, on) { st.tone(a, 'p3', 'red'); st.mark(a, nodes, on ? 'p3' : '', 'tfoodbevera-on'); st.mark(a, 'p0 p1 p2 p4', on ? 'p0 p1 p2 p4' : '', 'tfoodbevera-dim'); };
    S.push({
      level: 'adv', id: 'haccp-food-safety', title: 'HACCPと食品安全', pillar: '規制', file: 'haccp-food-safety.md',
      tag: 'HACCPは食品が危険になりうる<b>少数の工程</b>を見つけ、それぞれに基準を決め、記録で証明します。',
      code: nt.code,
      html:
        LL.svg(wires) +
        P.map(function (p, k) { return I(p[0], NX(k), NY, K.node(p[1]), { w: NW, h: NH, cls: 'tfoodbevera-node ' + p[3] }); }).join('') +
        P.map(function (p, k) { return I('z' + k, NX(k), NY + NH + 8, p[2], { w: NW, cls: 'tfoodbevera-tag ' + p[3] }); }).join('') +
        I('cb', NX(3) + NW - 46, NY - 12, 'CCP', { w: 52, cls: 'tfoodbevera-badge' }) +
        I('lim', NX(2) + 30, 148, '基準: 中心 ≥ <b>' + LIM + ' °C</b>で ≥ 1分', { w: 270, cls: 'tfoodbevera-tag red' }) +
        I('log', 20, 184, '', { w: 430, cls: 'card gray tfoodbevera-card' }) +
        I('ver', 466, 184, hd('検証') + li('店長が毎日記録を確認') + li('温度計は毎週氷水（0 °C）で点検') + li('メニュー変更時に計画を見直す'), { w: 314, cls: 'card purple tfoodbevera-card' }) +
        I('jp', 466, 184, hd('日本 · 食品衛生法') + li('2021年6月から、食品等事業者は<b>HACCPに沿った</b>衛生管理を行っています。') +
          li('小さな店は業界団体の手引書に沿った簡易な方法を使えます。'), { w: 314, cls: 'card blue tfoodbevera-card' }) +
        I('note', 20, 340, '', { w: 760, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>記録がなければ証明できない: 記録も調理の一部</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1'), say: '居酒屋つばめの唐揚げは、納品から客席まで5つの工程を通ります。<b>HACCP</b>は「どこで危険になりうるか」を問います。', run: function (a) {
          ccp(a, false);
          note(a, 'HACCP = Hazard Analysis and Critical Control Point（危害要因分析・重要管理点）。宇宙食の安全管理から始まり、今は世界中で使われています。');
          st.paint(a, FLOW + ' note');
        }, wait: 3800 },
        { line: at('haz'), say: 'ステップ1: 各工程の<b>危害要因</b>を挙げます。ぬるい納品、冷えない冷蔵庫、まな板の生の鶏肉、加熱不足、汚れた手。', run: function (a) {
          ccp(a, false);
          note(a, '危害要因には生物的（細菌、ウイルス）、化学的（洗剤、アレルゲン）、物理的（ガラス、金属）なものがあります。');
          st.paint(a, FLOW + ' ' + HZ + ' note');
        }, wait: 4000 },
        { line: at('ccp'), say: 'ステップ2: <b>重要管理点</b>を見つけます。管理によって危害要因を取り除ける工程です。唐揚げなら<b>揚げ</b>工程です。', run: function (a) {
          ccp(a, true);
          note(a, '他の工程はCCPではなく、日常の衛生ルール（清掃、手洗い、冷蔵庫の点検）で管理します。');
          st.paint(a, FLOW + ' ' + HZ + ' cb note');
        }, wait: 4000 },
        { line: at('lim'), say: 'ステップ3: 測れる<b>管理基準</b>を決めます。つばめの計画では中心温度 ' + LIM + ' °Cで1分以上としています。', run: function (a) {
          ccp(a, true);
          note(a, '中心部75 °Cで1分以上は、日本で広く使われている加熱の目安です。');
          st.paint(a, FLOW + ' ' + HZ + ' cb lim note');
        }, wait: 4000 },
        { line: at('mon'), say: 'ステップ4: <b>モニタリング</b>。調理担当がバッチごとに一番厚い一切れを測り、記録します: ' + LOG[0][2] + ' °C, ' + LOG[1][2] + ' °C.', run: function (a) {
          ccp(a, true); log(a, 2, false);
          note(a, '色で判断せず、一番厚い一切れに温度計を刺します。');
          st.paint(a, FLOW + ' ' + HZ + ' cb lim log note');
        }, wait: 4000 },
        { line: at('cor'), say: 'バッチ3は<b>' + LOG[2][2] + ' °C</b>で基準を下回りました。ステップ5の<b>改善措置</b>: 揚げ続けて再測定すると ' + LOG[3][2] + ' °C.', run: function (a) {
          ccp(a, true); log(a, 4, true);
          note(a, '起きる前に計画で対応を決めておきます。揚げ直し、再測定し、迷えばそのバッチは廃棄。そして記録します。');
          st.paint(a, FLOW + ' ' + HZ + ' cb lim log note');
        }, wait: 4200 },
        { line: at('ver'), say: 'ステップ6と7: 計画が機能しているか<b>検証</b>し、<b>記録を残す</b>。店長が記録にサインし、温度計は毎週点検します。', run: function (a) {
          ccp(a, true); log(a, 4, true);
          note(a, '温度計が3 °C高く表示されていたら、記録の確認はすべて意味を失います。');
          st.paint(a, FLOW + ' ' + HZ + ' cb lim log ver note');
        }, wait: 4000 },
        { line: at('h2', 'jp1'), say: '日本では改正<b>食品衛生法</b>により、食品等事業者にHACCPに沿った衛生管理が求められ、2021年6月から完全施行されています。', run: function (a) {
          ccp(a, true); log(a, 4, true);
          note(a, '地域の保健所が飲食店の営業許可を出し、立入検査を行います。');
          st.paint(a, FLOW + ' ' + HZ + ' cb lim log jp note');
        }, wait: 4000 },
        { line: at('jp2'), say: '小さな飲食店に本格的なHACCPチームは不要です。業界団体が作った<b>簡易な手引書</b>に沿って、決まった確認と記録を行えます。', run: function (a) {
          ccp(a, true); log(a, 4, true);
          note(a, '考え方はどの規模でも同じです。危ない工程を知り、確認し、記録する。');
          st.paint(a, FLOW + ' ' + HZ + ' cb lim log jp note');
        }, wait: 4000 },
        { line: at('take'), say: 'お客様が体調を崩したとき、記録は何をしたかの<b>証明</b>になります。記録がなければ証明できません。', run: function (a) {
          ccp(a, true); log(a, 4, true);
          note(a, '次のレッスン: 加熱しても消えない危害要因、アレルゲン。');
          st.paint(a, FLOW + ' ' + HZ + ' cb lim log jp note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'haccp-food-safety': {
        facts: [['HACCP', 'Hazard Analysis and Critical Control Point: 食品安全の危害要因を管理する、7原則からなる仕組み。'],
          ['CCP（重要管理点）', '加熱のように、危害要因を除去・低減するために管理が欠かせない工程。'],
          ['管理基準（CL）', '中心温度のように、安全と危険を分ける測定可能な値。'],
          ['改善措置', '確認で基準を外れたときにスタッフが行うこと。事前に決めておき、記録する。'],
          ['保健所', '日本で食品事業者の営業許可と立入検査を行う地域の機関。']],
        pitfalls: ['一日の終わりに記憶で記録を埋める。',
          'すべての工程をCCPにする: 確認が多すぎて、どれもきちんと行われない。',
          '温度計を一度も点検せず、記録した数字がすべて間違っているかもしれない。'],
        uses: ['新メニューやセントラルキッチンのHACCPプランを作る。', 'センサーとアラート付きのデジタル温度記録。',
          '保健所の立入検査や取引先の監査に備える。'],
        interview: [{ q: '調理担当が鶏肉のバッチを測ると71 °C、基準は75 °Cで1分以上です。どうすべきですか？',
          a: '計画にある改善措置: 加熱を続け、基準に達するまで再測定し、両方の値を記録します。安全を確認できないバッチは廃棄します。' }]
      }
    });
  })();

  /* ======================= 2. Allergen control ======================= */
  (function () {
    var st = K.stage('tfoodbevera-a2-');
    var I = st.I;
    var nt = K.notes('allergen-control', [
      ['h1', '# アレルゲン: 一つの間違った食材がお客様を傷つける'],
      ['jp', '- 日本: 容器包装された食品では8品目の表示が義務'],
      ['list', '  えび、かに、くるみ、小麦、そば、卵、乳、落花生'],
      ['rec', '- さらに多くの品目の表示が推奨（大豆、ごま、さけ …）'],
      ['rest', '- 店内で調理して出す料理: 法的な表示義務はないが、お客様は尋ねる'],
      ['', ''],
      ['h2', '# アレルゲン表を正しく保つ'],
      ['mat', '1. レシピ × 原材料の規格書 → アレルゲン表'],
      ['chg', '2. 仕入先がソースを変更 → 規格書を確認 → 表を更新'],
      ['cross', '3. フライヤーやまな板の共用: コンタミネーションの注意'],
      ['staff', '4. スタッフは推測しない: 表を見せる'],
      ['', ''],
      ['take', '→ 表の正しさは、最後の規格変更を確認したかで決まる']
    ]);
    var at = nt.at;
    var COLS = ['小麦', '卵', '乳', 'えび', 'かに', 'そば', '落花生', 'くるみ'];
    /* dishes: [name, contains (column indexes)] */
    var D = [['唐揚げ', [0, 1]], ['天ぷらそば', [0, 1, 3, 5]], ['クリームコロッケ', [0, 1, 2]], ['ポテトサラダ', [1]], ['豆腐サラダ', []]];
    var NEWDRESS = 0;        /* the new dressing adds wheat (soy sauce) to the tofu salad */
    var CROSS = [0, 2];      /* karaage and croquette share the fryer with shrimp tempura */
    var DOTS = sum(D.map(function (d) { return d[1].length; }));
    if (COLS.length !== 8 || DOTS !== 10 || D[4][1].length !== 0) throw new Error('allergen-control: data');
    /* stage: 0 = names only, 1 = filled, 2 = + spec change, 3 = + cross-contact */
    var chart = function (lvl, hiCols) {
      var head = ['料理'].concat(COLS.map(function (c, k) { return hiCols ? '<span class="tfoodbevera-must">' + c + '</span>' : c; }));
      var rows = D.map(function (d, r) {
        return [d[0]].concat(COLS.map(function (c, k) {
          if (lvl < 1) return '';
          var has = d[1].indexOf(k) >= 0 || (lvl >= 2 && r === 4 && k === NEWDRESS);
          if (has) return '<span class="tfoodbevera-has' + (lvl >= 2 && r === 4 ? ' tfoodbevera-new' : '') + '">●</span>';
          if (lvl >= 3 && k === 3 && CROSS.indexOf(r) >= 0) return '<span class="tfoodbevera-may">△</span>';
          return '';
        }));
      });
      return hd('つばめのアレルゲン表 · 義務8品目') + K.table(head, rows, lvl === 2 ? 4 : -1);
    };
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var ch = function (a, lvl, hi) { st.text(a, 'chart', chart(lvl, hi)); };
    S.push({
      level: 'adv', id: 'allergen-control', title: 'アレルゲン管理', pillar: 'リスク', file: 'allergen-control.md',
      tag: '加熱してもアレルゲンは消えません。唯一の管理は、レシピが変わるたびに<b>すべての原材料を把握する</b>ことです。',
      code: nt.code,
      html:
        I('chart', 20, 46, '', { w: 760, cls: 'card gray tfoodbevera-card' }) +
        I('s0', 20, 244, hd('ごまドレッシング · 規格書 v1') + li('大豆油、酢、ごま、砂糖'), { w: 300, cls: 'card gray tfoodbevera-card' }) +
        I('ar', 330, 266, '→', { w: 30, cls: 'tfoodbevera-op' }) +
        I('s1', 370, 244, hd('規格書 v2 · 新しい仕入先') + li('<b>しょうゆ</b>を追加（小麦を含む）'), { w: 300, cls: 'card red tfoodbevera-card' }) +
        I('fr', 20, 244, hd('フライヤー2 · えび天と共用') + li('唐揚げ、クリームコロッケ: △ = えびを含む可能性'), { w: 420, cls: 'card amber tfoodbevera-card' }) +
        I('sf', 460, 244, hd('お客様:「これに小麦は入っていますか？」') + li('スタッフは表を見せ、推測しない'), { w: 320, cls: 'card green tfoodbevera-card' }) +
        I('note', 20, 336, '', { w: 760, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>アレルゲン表の正しさは、最後の規格変更の確認で決まる</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1'), say: '食物アレルギーのあるお客様には、間違った食材がわずかに入るだけで重い症状が出ることがあります。<b>加熱してもアレルゲンは消えません</b>。', run: function (a) {
          ch(a, 0, false);
          note(a, '食物アレルギーは飲食店が管理する最も重大なリスクの一つです。症状は急に出て、命に関わることもあります。');
          st.paint(a, 'chart note');
        }, wait: 3800 },
        { line: at('jp', 'list'), say: '日本では、容器包装された食品に<b>8品目</b>の表示が義務づけられています: えび、かに、くるみ、小麦、そば、卵、乳、落花生。', run: function (a) {
          ch(a, 0, true);
          note(a, 'くるみは2023年に義務品目になったため、古い一覧には7品目しかありません。');
          st.paint(a, 'chart note');
        }, wait: 4000 },
        { line: at('rec'), say: '大豆、ごま、さけなどを含むさらに長い一覧は、義務ではなく<b>推奨</b>です。', run: function (a) {
          ch(a, 0, true);
          note(a, '推奨品目のアレルギーを持つお客様も同じくらい尋ねるので、多くのチェーンは推奨品目も表示しています。');
          st.paint(a, 'chart note');
        }, wait: 3800 },
        { line: at('rest'), say: '表示のルールは<b>容器包装された食品</b>が対象です。店内で調理して出す料理に法的な表示義務はありませんが、お客様は尋ねるので、チェーンは表を公開しています。', run: function (a) {
          ch(a, 0, true);
          note(a, '前もって詰めた持ち帰り弁当は、包装食品のルールに当たる場合があります。始める前に確認しましょう。');
          st.paint(a, 'chart note');
        }, wait: 4000 },
        { line: at('h2', 'mat'), say: '表は<b>レシピ × 原材料の規格書</b>から作ります。ソース、衣、トッピングのすべてを、仕入先の申告どおりに。', run: function (a) {
          ch(a, 1, false);
          note(a, '唐揚げは小麦と卵を含みます（下味と衣）。天ぷらそばは8品目のうち4つを含みます。');
          st.paint(a, 'chart note');
        }, wait: 4000 },
        { line: at('chg'), say: '新しい仕入先がごまドレッシングを変えました。今は<b>しょうゆ</b>を含み、しょうゆには小麦が入っています。豆腐サラダは昨日まで「8品目不使用」でした。', run: function (a) {
          ch(a, 1, false);
          note(a, '厨房の誰もこの変更に気づきません。規格書の一行にすぎないからです。');
          st.paint(a, 'chart s0 ar s1 note');
          a.flash(st.id('s1'));
        }, wait: 4200 },
        { line: at('chg'), say: 'だから規格書の確認は<b>仕入れ</b>の一部です。表を更新するまで、新しい商品は厨房に入れません。', run: function (a) {
          ch(a, 2, false);
          note(a, '仕入先の変更、欠品時の代替品、新しいレシピ。表が間違う典型的な3つの原因です。');
          st.paint(a, 'chart s0 ar s1 note');
        }, wait: 4000 },
        { line: at('cross'), say: '唐揚げとコロッケは<b>フライヤー2</b>をえび天と共用しています。油がえびのたんぱく質を運ぶことがあるので、表に「含む可能性」と注意を書きます。', run: function (a) {
          ch(a, 3, false);
          note(a, '<b>コンタミネーション</b>: 共用の油、まな板、トング、手を通じてアレルゲンが料理に混入すること。');
          st.paint(a, 'chart fr note');
        }, wait: 4200 },
        { line: at('staff'), say: 'お客様に聞かれたら、スタッフは<b>決して推測しません</b>。表を見せ、不明なら厨房の責任者に確認します。', run: function (a) {
          ch(a, 3, false);
          note(a, 'お客様のアレルギーは注文に入れ（セルフオーダー画面で質問できます）、厨房が確認します。');
          st.paint(a, 'chart fr sf note');
        }, wait: 4000 },
        { line: at('take'), say: 'アレルゲン表は生きた文書です。その正しさは、誰かが確認した<b>最後の規格変更</b>で決まります。', run: function (a) {
          ch(a, 3, false);
          note(a, '表には担当者と版の日付を付け、「規格確認なしに新商品なし」というルールを決めましょう。');
          st.paint(a, 'chart fr sf note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'allergen-control': {
        facts: [['特定原材料（表示義務品目）', '日本で容器包装された食品に表示が義務づけられている8品目: えび、かに、くるみ、小麦、そば、卵、乳、落花生。'],
          ['推奨品目', 'できるだけ表示することが勧められている、さらに長い一覧（例: 大豆、ごま、さけ）。'],
          ['規格書', '商品の原材料とアレルゲンを記載した、仕入先の書類。'],
          ['コンタミネーション', '共用の油、器具、作業台、手を通じてアレルゲンが料理に混入すること。'],
          ['アレルゲン表', 'スタッフとお客様が読める、料理 × アレルゲンの一覧表。']],
        pitfalls: ['欠品時に別の仕入先の「同じ」商品に替え、規格書を確認しない。',
          '厨房でフライヤーやまな板を共用しているのに「アレルゲンフリー」と言う。',
          '誰も更新しないファイルに綴じた、版の日付のない表。'],
        uses: ['レシピデータベースからアレルゲン表を作る。', 'セルフオーダー画面にアレルギーの質問を加える。',
          '新商品を使う前の仕入れ手順として規格書を確認する。'],
        interview: [{ q: 'えびアレルギーのお客様が、えび天と同じ油で揚げる唐揚げを注文しました。何と伝えますか？',
          a: '共用の油を通じて唐揚げにえびが混入する可能性（コンタミネーション）があると伝えます。共用フライヤーを使わない料理か、厨房が安全にできるなら別に調理した料理を勧めます。' }]
      }
    });
  })();

  /* ======================= 3. AI demand forecasting ======================= */
  (function () {
    var st = K.stage('tfoodbevera-a3-');
    var I = st.I;
    var nt = K.notes('demand-forecast-ai', [
      ['h1', '# AI需要予測: 明日の仕込みと人員を決める'],
      ['base', 'ベースライン: 直近4週の同じ曜日の平均'],
      ['err', '誤差: MAPE = |実績 − 予測| ÷ 実績 の平均'],
      ['feat', 'モデルは天気、祝日、地域のイベント、予約を加える'],
      ['prep', '人員計画 = 予測客数 ÷ 1人時あたりの客数'],
      ['loss', '予測が良くなると: 仕込み過剰が減り、品切れも減る'],
      ['', ''],
      ['h2', '# 人が判断に加わり続ける'],
      ['human', '- 店長は予測を修正でき、理由を記録する'],
      ['drift', '- 誤差を毎週見る: 新メニューや競合店 = ドリフト'],
      ['', ''],
      ['take', '→ 良い予測とは、人が信頼して使う予測']
    ]);
    var at = nt.at;
    var DAYS = ['月', '火', '水', '木', '金', '土', '日'];
    var ACT = [180, 175, 190, 210, 320, 360, 250];
    var BASE = [190, 185, 185, 200, 280, 300, 260];
    var MODEL = [182, 178, 188, 206, 310, 345, 255];
    var mape = function (f) { return sum(ACT.map(function (y, k) { return Math.abs(y - f[k]) / y; })) / ACT.length; };
    var MB = mape(BASE), MM = mape(MODEL);
    var CPH = 15; /* covers per staff hour at the dinner peak */
    var SAT = 5, HB = BASE[SAT] / CPH, HM = MODEL[SAT] / CPH, HN = ACT[SAT] / CPH;
    var LOSS0 = 120000, LOSS1 = 78000;
    if (Math.round(MB * 1000) !== 74 || Math.round(MM * 1000) !== 22 || HB !== 20 || HM !== 23 || HN !== 24 || LOSS1 / LOSS0 !== 0.65) throw new Error('demand-forecast-ai: data');
    var X0 = 40, DX = 80, BW = 44, BASEY = 268, SC = 0.5;
    var h = function (v) { return Math.round(v * SC); };
    var html = range(7).map(function (k) {
      var x = X0 + k * DX;
      return I('b' + k, x, BASEY - h(ACT[k]), '', { w: BW, h: h(ACT[k]), cls: 'tfoodbevera-col gray' }) +
        I('v' + k, x - 10, BASEY - h(ACT[k]) - 20, String(ACT[k]), { w: BW + 20, cls: 'tfoodbevera-val' }) +
        I('x' + k, x - 10, BASEY + 6, DAYS[k], { w: BW + 20, cls: 'tfoodbevera-xl' }) +
        I('fb' + k, x - 6, BASEY - h(BASE[k]) - 2, '', { w: BW + 12, h: 4, cls: 'tfoodbevera-mk amber' }) +
        I('fm' + k, x + BW / 2 - 6, BASEY - h(MODEL[k]) - 6, '', { w: 12, h: 12, cls: 'tfoodbevera-pt blue' });
    }).join('');
    var keys = function (p) { return range(7).map(function (k) { return p + k; }).join(' '); };
    var BARS = keys('b') + ' ' + keys('v') + ' ' + keys('x') + ' ax';
    var FB = keys('fb') + ' lgb', FM = keys('fm') + ' lgm';
    var note = function (a, html2) { st.text(a, 'note', li(html2)); };
    var miss = function (a, on) { st.mark(a, keys('b'), on ? 'b4 b5' : '', 'tfoodbevera-miss'); };
    S.push({
      level: 'adv', id: 'demand-forecast-ai', title: 'AI需要予測', pillar: 'AI', file: 'demand-forecast-ai.md',
      tag: '<b>天気、祝日、イベント</b>を知っている予測は、食品ロスも人手不足の夜も減らします。',
      code: nt.code,
      html:
        I('ax', X0 - 10, BASEY, '', { w: 7 * DX - 16, h: 2, cls: 'tfoodbevera-axis' }) + html +
        I('lgb', X0 - 10, 40, '<i class="tfoodbevera-key amber"></i> 4週平均', { w: 160, cls: 'tfoodbevera-cap' }) +
        I('lgm', X0 + 152, 40, '<i class="tfoodbevera-key blue"></i> AIモデル', { w: 110, cls: 'tfoodbevera-cap' }) +
        I('ft', X0 + 266, 36, '<span class="chip">天気</span> <span class="chip">祝日</span> <span class="chip">祭り</span> <span class="chip">予約</span>', { w: 300, cls: 'tfoodbevera-chips tfoodbevera-row' }) +
        I('m0', 600, 60, K.tile('誤差 · 平均', pct(MB, 1), 'MAPE'), { w: 182, cls: 'tfoodbevera-tile amber' }) +
        I('m1', 600, 136, K.tile('誤差 · AIモデル', pct(MM, 1), 'MAPE'), { w: 182, cls: 'tfoodbevera-tile blue' }) +
        I('sp', 600, 212, hd('土曜の人時') + li('平均: ' + HB + ' h') + li('モデル: ' + HM + ' h') + li('必要: <b>' + HN + ' h</b>'), { w: 182, cls: 'card purple tfoodbevera-card' }) +
        I('ls', 600, 212, K.tile('月の食品ロス', '−' + pct(1 - LOSS1 / LOSS0), yen(LOSS0) + ' → ' + yen(LOSS1)), { w: 182, cls: 'tfoodbevera-tile green' }) +
        I('note', 20, 318, '', { w: 762, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>良い予測とは、人が信頼して使う予測</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1'), say: '先週のつばめのある店舗、毎日の夕食の客数です。毎日午後、厨房はどれだけ仕込むか、店長は何人呼ぶかを決めていました。', run: function (a) {
          miss(a, false);
          note(a, '仕込みすぎると食品は捨てられ、少なすぎると品切れになり、スタッフは走り回ることになります。');
          st.paint(a, BARS + ' note');
        }, wait: 3800 },
        { line: at('base'), say: 'これまでのやり方: <b>直近4週の同じ曜日の平均</b>。簡単で、静かな日にはよく当たります。', run: function (a) {
          miss(a, false);
          note(a, '平均は過去しか見ません。明日の雨やお祭りは分かりません。');
          st.paint(a, BARS + ' ' + FB + ' note');
        }, wait: 3800 },
        { line: at('err'), say: 'しかし金曜と土曜は大きく外れました。近くで<b>商店街の祭り</b>があったのです。土曜は平均より ' + (ACT[5] - BASE[5]) + ' 人多く来ました。平均の誤差（MAPE）は ' + pct(MB, 1) + '.', run: function (a) {
          miss(a, true);
          note(a, '<b>MAPE</b>: 日ごとに |実績 − 予測| ÷ 実績 を出し、平均します。ここでは週全体で一つの数字です。');
          st.paint(a, BARS + ' ' + FB + ' m0 note');
        }, wait: 4200 },
        { line: at('feat'), say: '機械学習モデルは<b>天気、祝日、地域のイベント、予約</b>も使います。祭りのことも知っていました。', run: function (a) {
          miss(a, true);
          note(a, 'モデルは2年分のPOS売上とこうした外部の信号から、店舗ごとに学習します。');
          st.paint(a, BARS + ' ' + FB + ' ' + FM + ' ft m0 note');
        }, wait: 4000 },
        { line: at('err'), say: 'モデルの誤差は<b>' + pct(MM, 1) + '</b>で、平均の ' + pct(MB, 1) + 'から大きく改善しました。土曜の予測は ' + MODEL[SAT] + '人、実績は' + ACT[SAT] + ' 人でした。', run: function (a) {
          miss(a, false);
          note(a, '完璧な予測はありません。問題は、仕込みとシフトを計画できるほど十分に良いかどうかです。');
          st.paint(a, BARS + ' ' + FB + ' ' + FM + ' ft m0 m1 note');
        }, wait: 4000 },
        { line: at('prep'), say: '予測は<b>人時</b>に変わります。1人時あたり ' + CPH + ' 人の客数なら、土曜に平均は ' + HB + ' 時間、モデルは ' + HM + ' 時間を示し、実際に必要だったのは ' + HN + ' h.', run: function (a) {
          miss(a, false);
          note(a, '同じ予測 × レシピで仕込み表ができます。鶏肉を何kg漬け込むか、ご飯をどれだけ炊くか。');
          st.paint(a, BARS + ' ' + FB + ' ' + FM + ' ft m0 m1 sp note');
        }, wait: 4200 },
        { line: at('loss'), say: 'モデルに合わせて3か月仕込んだ結果、この店舗の<b>食品ロス</b>は月 ' + yen(LOSS0) + 'から' + yen(LOSS1) + ' まで減り、品切れも減りました。', run: function (a) {
          miss(a, false);
          note(a, '食品ロスが減ると、コストにも、多くのチェーンが公表している食品ロス削減目標にも役立ちます。');
          st.paint(a, BARS + ' ' + FB + ' ' + FM + ' ft m0 m1 ls note');
        }, wait: 4000 },
        { line: at('h2', 'human'), say: '店長はモデルの知らないことを知っています。学校の運動会、道路の通行止め。店長は<b>修正</b>でき、その理由を記録します。', run: function (a) {
          miss(a, false);
          note(a, '記録した修正は新しいデータになります。「学校行事」が何度も出てくれば、それが新しい特徴量になります。');
          st.paint(a, BARS + ' ' + FB + ' ' + FM + ' ft m0 m1 ls note');
        }, wait: 4000 },
        { line: at('drift'), say: 'モデルは<b>ドリフト</b>します。新メニュー、隣の新しい競合店、値上げ。誤差を毎週見て、大きくなったら再学習します。', run: function (a) {
          miss(a, false);
          note(a, '例えば、店舗の週次MAPEが8%を超えたらアラートを出します。');
          st.paint(a, BARS + ' ' + FB + ' ' + FM + ' ft m0 m1 ls note');
        }, wait: 4000 },
        { line: at('take'), say: '厨房が無視すれば、最高のモデルも役に立ちません。良い予測とは、人が<b>信頼して使う</b>予測です。', run: function (a) {
          miss(a, false);
          note(a, '予測は仕事の現場に出しましょう。別のレポートではなく、仕込み表とシフト表に。');
          st.paint(a, BARS + ' ' + FB + ' ' + FM + ' ft m0 m1 ls note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'demand-forecast-ai': {
        facts: [['需要予測', '仕込み、発注、シフトに使う、日別・時間別の客数や皿数の見込み。'],
          ['MAPE', '平均絶対パーセント誤差: |実績 − 予測| ÷ 実績 の平均。'],
          ['特徴量', 'モデルが学ぶ入力: 曜日、天気、祝日、イベント、予約。'],
          ['修正（オーバーライド）', '店長による予測の変更。理由を記録する。'],
          ['ドリフト', '世の中が変わり、モデルの誤差が少しずつ大きくなること。']],
        pitfalls: ['平均的な週だけでモデルを評価する。高くつく外れは、いつもと違う日に起きる。',
          '予測を仕込み表やシフト表に載せず、レポートの中に隠す。',
          'メニュー変更の後に再学習しない。'],
        uses: ['店舗ごとの毎日の仕込み表と食材の発注。', '15分単位のシフト計画。',
          '食品ロスの目標と報告。'],
        interview: [{ q: '2日間の実績客数は200人と300人、予測は180人と330人でした。MAPEはいくつですか？',
          a: '1日目: 20 ÷ 200 = 10%。2日目: 30 ÷ 300 = 10%。MAPE = 10%。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
