/* Environment & ESG Reporting track: Intermediate (level 'mid'). The core process of a carbon inventory
 * (scopes 1, 2 and 3), the calculation itself (activity data x emission factor), a sample ESG data
 * architecture, and KPIs with base years and targets.
 * Stage is 800 x 450 px. The right panel is a NOTES panel: each note line has a fixed key, and steps find
 * their lines by key (N.at('key')), so the Japanese text never breaks the lookup.
 * Every step paints its full end state (lesson() shows exactly the items whose [from, to] step range covers
 * the step, then the step's run() sets every changing value). Every number on stage comes from the fixed
 * data at the top of each lesson, and a check throws if it drifts. Every class and id starts with sesg-
 * (CSS: core.css for shared classes, intermediate.css for this level).
 * Emission factors here are rounded, illustrative values for teaching; real work uses an official,
 * dated factor source. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var fill = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var TONES = 'gray blue green red amber purple';
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        return [].slice.call(arguments).map(function (k) {
          var j = keys.indexOf(k);
          if (j < 0) throw new Error(name + ': no note line ' + k);
          return j;
        });
      }
    };
  };
  var lesson = function (o) {
    var V = o.vis || {}, ids = Object.keys(V), W = o.wires || {}, E = o.each;
    o.steps = o.steps.map(function (s, k) {
      return {
        line: s.line, say: s.say, wait: s.wait || 3600,
        run: function (a) {
          var on = [], off = [];
          ids.forEach(function (id) {
            var r = V[id], f = r.length ? r[0] : r, t = r.length > 1 ? r[1] : 99;
            (k >= f && k <= t ? on : off).push(id);
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          Object.keys(W).forEach(function (id) { if (k >= W[id]) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
          if (E) E(a, k);
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis; delete o.wires; delete o.each;
    return o;
  };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card sesg-c ' + t + ' hidden' }); };
  var box = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: (cls || '') + ' hidden' }); };
  var row = function (id, label, val, cls) { return '<div class="sesg-row ' + (cls || '') + '" id="' + id + '"><span>' + label + '</span><b id="' + id + 'v">' + val + '</b></div>'; };
  var chip = function (t, text) { return '<span class="chip ' + t + '">' + text + '</span>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var hl = function (a, id, on, cls) { a.rm(id, 'sesg-hl sesg-ok sesg-bad'); if (on) a.add(id, cls || 'sesg-hl'); };
  var tco2 = function (n) { return fmt(n) + ' t'; };
  var S = [];

  /* ======================= 1. Scopes 1, 2 and 3 ======================= */
  var N1 = notes('esg-ghg-scopes', [
    ['h', '# スコープ1、2、3'],
    ['u', '単位：t CO2e（CO2換算トン）'],
    ['', ''],
    ['hi', '# 敷地の内側'],
    ['s1', '- スコープ1：直接、自社で燃やす燃料から'],
    ['s2', '- スコープ2：購入した電気と熱'],
    ['loc', '- ロケーション基準：電力網の平均係数'],
    ['mkt', '- マーケット基準：自社の契約に基づく係数'],
    ['', ''],
    ['ho', '# 敷地の外側：スコープ3'],
    ['up', '- 上流：買うものと、その輸送'],
    ['dn', '- 下流：売ったものがその後どうなるか'],
    ['cat', '- GHGプロトコルの15カテゴリー'],
    ['', ''],
    ['hw', '# なぜ大事か'],
    ['big', '- 通常、スコープ3が最も大きい'],
    ['rule', '- IFRS S2とSSBJは3つのスコープすべてを求める'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 3つのスコープをすべて数える。大半は敷地の外にある']
  ]);
  var S1 = [['ガス：オーブンとボイラー', 8700], ['自社の配送トラック', 1800]];
  var S2 = { loc: 18000, mkt: 13500 };
  var S3U = [['原材料と包装', 110000], ['委託輸送', 12000], ['燃料・エネルギー（上流）', 4000], ['出張と通勤', 2000]];
  var S3D = [['販売した包装の廃棄', 8000]];
  var sum = function (l) { return l.reduce(function (t, r) { return t + r[1]; }, 0); };
  var T1 = sum(S1), T3 = sum(S3U) + sum(S3D), TOT = T1 + S2.mkt + T3, P3 = T3 / TOT * 100;
  if (T1 !== 10500 || T3 !== 136000 || TOT !== 160000 || P3 !== 85) throw new Error('esg-ghg-scopes: data drifted');
  var BARW = 756;
  var segW = function (v) { return Math.round(v / TOT * BARW) + 'px'; };
  var rows = function (pre, l) { return l.map(function (r, j) { return row(pre + j, r[0], tco2(r[1])); }).join(''); };
  S.push(lesson({
    level: 'mid', id: 'esg-ghg-scopes', title: 'スコープ1、2、3：カーボンインベントリー', pillar: 'プロセス', file: 'ghg-scopes.md',
    tag: 'GHGプロトコルは会社の排出を<b>3つのスコープ</b>に分けます。その大半は自社の敷地の外にあります。',
    code: N1.code,
    html:
      card('sesg-m1-up', 10, 10, 250, 'gray', '<div class="hd">上流</div><div class="sesg-xs">農家 · 包装メーカー · 運送会社</div>') +
      card('sesg-m1-co', 275, 10, 250, 'amber', '<div class="hd">ホシゾラ：自社の事業</div><div class="sesg-xs">6工場 · トラック · 事務所</div>') +
      card('sesg-m1-dn', 540, 10, 250, 'gray', '<div class="hd">下流</div><div class="sesg-xs">店舗 · 消費者 · 廃棄</div>') +
      card('sesg-m1-s1', 275, 84, 250, 'red', '<div class="hd">スコープ1 · 直接</div>' + rows('sesg-m1-a', S1)) +
      card('sesg-m1-s2', 275, 194, 250, 'blue', '<div class="hd">スコープ2 · 購入エネルギー</div>' +
        row('sesg-m1-l', 'ロケーション基準', tco2(S2.loc)) + row('sesg-m1-m', 'マーケット基準', tco2(S2.mkt))) +
      card('sesg-m1-s3u', 10, 84, 250, 'purple', '<div class="hd">スコープ3 · 上流</div>' + rows('sesg-m1-u', S3U)) +
      card('sesg-m1-s3d', 540, 84, 250, 'purple', '<div class="hd">スコープ3 · 下流</div>' + rows('sesg-m1-d', S3D)) +
      card('sesg-m1-cat', 540, 198, 250, 'gray', '<div class="hd">GHGプロトコル</div><div class="sesg-sm">スコープ3は<b>15</b>カテゴリー：上流8、下流7。</div>' +
        '<div class="sesg-xs">IFRS S2とSSBJはスコープ1、2、3を求める。</div>') +
      card('sesg-m1-bar', 10, 314, 780, 'gray', '<div class="sesg-stk"><i id="sesg-m1-g1" class="sesg-seg red"></i><i id="sesg-m1-g2" class="sesg-seg blue"></i>' +
        '<i id="sesg-m1-g3" class="sesg-seg purple"></i></div><div class="sesg-legend"><span class="red"><i></i>スコープ1 <b>' + tco2(T1) + '</b></span>' +
        '<span class="blue"><i></i>スコープ2 <b>' + tco2(S2.mkt) + '</b></span><span class="purple"><i></i>スコープ3 <b>' + tco2(T3) + ' (' + P3 + '%)</b></span>' +
        '<span>合計 <b>' + tco2(TOT) + '</b></span></div>') +
      moral('sesg-m1-moral', '3つのスコープをすべて数える。大半は敷地の外にある'),
    vis: { 'sesg-m1-up': 0, 'sesg-m1-co': 0, 'sesg-m1-dn': 0, 'sesg-m1-s1': 1, 'sesg-m1-s2': 2, 'sesg-m1-s3u': 4, 'sesg-m1-s3d': 5,
      'sesg-m1-bar': 6, 'sesg-m1-cat': 7, 'sesg-m1-moral': 8 },
    each: function (a, k) {
      hl(a, 'sesg-m1-l', k === 3); hl(a, 'sesg-m1-m', k === 2 || k === 3, 'sesg-ok');
      hl(a, 'sesg-m1-u0', k === 4 || k === 6);
      a.css('sesg-m1-g1', 'width', k >= 6 ? segW(T1) : '0px');
      a.css('sesg-m1-g2', 'width', k >= 6 ? segW(S2.mkt) : '0px');
      a.css('sesg-m1-g3', 'width', k >= 6 ? segW(T3) : '0px');
    },
    steps: [
      { line: N1.at('h', 'u'), say: 'ホシゾラのカーボンインベントリーは<b>GHGプロトコル</b>に従います。どのガスも<b>CO2換算トン</b>（t CO2e）に直すので、足し合わせられます。' },
      { line: N1.at('hi', 's1'), say: fill('<b>スコープ1</b>は直接の排出です。オーブンやボイラーで燃やすガス、自社トラックの軽油。合計<b>{t}</b>です。', { t: tco2(T1) }) },
      { line: N1.at('s2'), say: fill('<b>スコープ2</b>は購入した電気と熱です。発電所は別の場所でも、需要を生んだのはホシゾラです：<b>{m}</b>。', { m: tco2(S2.mkt) }) },
      { line: N1.at('loc', 'mkt'), say: fill('スコープ2には2つの数字があります。<b>ロケーション基準</b>は電力網の平均を使い{l}。<b>マーケット基準</b>は再エネを含む自社の契約を使い{m}です。', { l: tco2(S2.loc), m: tco2(S2.mkt) }), wait: 4400 },
      { line: N1.at('ho', 'up'), say: fill('<b>スコープ3の上流</b>：買うものすべてです。小麦、油、ジャガイモを育て、フィルムの袋を作るだけで<b>{p}</b>になります。', { p: tco2(S3U[0][1]) }), wait: 4000 },
      { line: N1.at('dn'), say: '<b>下流</b>：販売のあとに起きることです。ここでは主に、燃やされたり埋め立てられたりする包装です。' },
      { line: N1.at('hw', 'big'), say: fill('合計すると<b>{t}</b>で、スコープ3はその<b>{p}%</b>です。これは典型的で、多くの会社ではバリューチェーンが自社拠点をはるかに上回ります。', { t: tco2(TOT), p: P3 }), wait: 4400 },
      { line: N1.at('cat', 'rule'), say: 'GHGプロトコルはスコープ3を<b>15カテゴリー</b>に分けます。IFRS S2と日本のSSBJ基準は3つのスコープすべてを求め、初年度には一部の軽減措置があります。', wait: 4200 },
      { line: N1.at('hk', 'k'), say: '<b>3つのスコープすべて</b>を数えます。スコープ3を無視した目標は、排出の大半を無視しています。' }
    ]
  }));

  /* ======================= 2. Activity data x emission factor ======================= */
  var N2 = notes('esg-carbon-calc', [
    ['h', '# 活動量 × 排出係数'],
    ['ex', '例：ホシゾラ第3工場、FY2025'],
    ['', ''],
    ['hf', '# 計算式'],
    ['f', '- 排出量 = 活動量 × 排出係数'],
    ['src', '- 活動量：請求書、メーター、給油カード'],
    ['fac', '- 係数：出所と年度を明記した資料から'],
    ['', ''],
    ['hc', '# 第3工場'],
    ['gas', '- 都市ガス：m³ × m³あたりkg CO2e'],
    ['dsl', '- 軽油：リットル × リットルあたりkg CO2e'],
    ['ele', '- 電力：kWh × kWhあたりkg CO2e'],
    ['tot', '- 合計し、生産量で割って原単位を出す'],
    ['', ''],
    ['ht', '# 落とし穴'],
    ['unit', '- 単位：kWhとMWhの取り違えは1,000倍の誤り'],
    ['trail', '- 出所、係数のバージョン、承認者を残す'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 計算式はどこでも同じ。品質を決めるのは単位と出所']
  ]);
  /* [label, activity, unit, factor kg CO2e per unit, factor unit] */
  var G = [['都市ガス', 1200000, 'm³', 2.2, 'kg/m³'], ['軽油', 300000, 'L', 2.6, 'kg/L'], ['電力', 20000000, 'kWh', 0.45, 'kg/kWh']];
  var tOf = function (g) { return Math.round(g[1] * g[3] / 1000); };
  var GT = G.map(tOf), GTOT = GT[0] + GT[1] + GT[2], OUT = 54000, INT = GTOT / OUT;
  var WRONG = Math.round(20000 * G[2][3] / 1000); /* 20,000 MWh typed into a kWh field */
  if (GT.join() !== '2640,780,9000' || GTOT !== 12420 || INT !== 0.23 || WRONG !== 9) throw new Error('esg-carbon-calc: data drifted');
  var calc = function (id, g, t) {
    return '<div class="sesg-calc" id="' + id + '"><span>' + g[0] + '</span><i>' + fmt(g[1]) + ' ' + g[2] + ' × ' + g[3] + ' ' + g[4] + '</i><b>' + tco2(t) + '</b></div>';
  };
  S.push(lesson({
    level: 'mid', id: 'esg-carbon-calc', title: '活動量 × 排出係数', pillar: 'データ', file: 'carbon-calc.md',
    tag: 'ほとんどの炭素の数字は1つのかけ算です：<b>どれだけ使ったか</b> × <b>1単位あたりどれだけCO2eを出すか</b>。',
    code: N2.code,
    html:
      box('sesg-m2-f', 10, 12, 780, '<div class="sesg-formula">' + chip('blue', '活動量') + '<span class="sesg-op">×</span>' + chip('amber', '排出係数') +
        '<span class="sesg-op">=</span>' + chip('green', '排出量（t CO2e）') + '</div>') +
      card('sesg-m2-calc', 10, 64, 480, 'green', '<div class="hd">第3工場 · FY2025</div>' +
        G.map(function (g, j) { return calc('sesg-m2-c' + j, g, GT[j]); }).join('') +
        row('sesg-m2-t', '<b>合計</b>', tco2(GTOT)) + row('sesg-m2-i', 'スナック1 tあたりの原単位（' + fmt(OUT) + ' t生産）', INT + ' t')) +
      card('sesg-m2-src', 510, 64, 280, 'blue', '<div class="hd">活動量の出所</div>' +
        row('sesg-m2-s0', '都市ガス', '請求書') + row('sesg-m2-s1', '軽油', '給油カード') + row('sesg-m2-s2', '電力', 'メーター、請求書')) +
      card('sesg-m2-fac', 510, 200, 280, 'amber', '<div class="hd">係数ライブラリー</div>' +
        row('sesg-m2-f0', '出所', '公表元を明記') + row('sesg-m2-f1', '年度／バージョン', 'FY2025 · v3')) +
      card('sesg-m2-unit', 10, 262, 480, 'red', '<div class="hd">単位の落とし穴</div>' +
        '<div class="sesg-calc sesg-bad"><span>電力</span><i>' + fmt(20000) + ' kWh × ' + G[2][3] + ' kg/kWh</i><b>' + tco2(WRONG) + '</b></div>' +
        '<div class="sesg-xs">メーターは20,000 <b>MWh</b>。kWhの欄に入力すると、結果は1,000分の1になります。</div>') +
      card('sesg-m2-trail', 510, 312, 280, 'purple', '<div class="hd">監査証跡</div><div class="sesg-sm">元ファイル · 係数のバージョン · 誰がいつ何を変えたか</div>') +
      moral('sesg-m2-moral', '計算式はどこでも同じ。品質を決めるのは単位と出所'),
    vis: { 'sesg-m2-f': 0, 'sesg-m2-src': 1, 'sesg-m2-fac': 2, 'sesg-m2-calc': 3, 'sesg-m2-c0': 3, 'sesg-m2-c1': 4, 'sesg-m2-c2': 5,
      'sesg-m2-t': 6, 'sesg-m2-i': 6, 'sesg-m2-unit': 7, 'sesg-m2-trail': 8, 'sesg-m2-moral': 9 },
    each: function (a, k) {
      hl(a, 'sesg-m2-c0', k === 3); hl(a, 'sesg-m2-c1', k === 4); hl(a, 'sesg-m2-c2', k === 5 || k === 7);
      hl(a, 'sesg-m2-i', k === 6, 'sesg-ok');
    },
    steps: [
      { line: N2.at('h', 'ex', 'hf', 'f'), say: 'ほとんどの炭素の数字は1つのかけ算です。<b>活動量</b>（どれだけ使ったか）× <b>排出係数</b>（1単位あたりのCO2e）。' },
      { line: N2.at('src'), say: '<b>活動量</b>は保証機関に見せられる証拠から取ります。ガスの請求書、給油カードの明細、電力のメーターと請求書です。' },
      { line: N2.at('fac'), say: '<b>排出係数</b>は、政府の一覧や電力会社など、出所と年度が明らかな資料から取ります。バージョン管理した1つのライブラリーにまとめます。' },
      { line: N2.at('hc', 'gas'), say: fill('第3工場は都市ガスを{a} m³燃やしました。m³あたり{f} kg CO2eなので<b>{t}</b>です。', { a: fmt(G[0][1]), f: G[0][3], t: tco2(GT[0]) }) },
      { line: N2.at('dsl'), say: fill('フォークリフトと構内トラックは軽油を{a}リットル使いました：× リットルあたり{f} kg = <b>{t}</b>。', { a: fmt(G[1][1]), f: G[1][3], t: tco2(GT[1]) }) },
      { line: N2.at('ele'), say: fill('電力：{a} kWh × kWhあたり{f} kg = <b>{t}</b>で、最も大きい項目です。キログラム ÷ 1,000でトンになります。', { a: fmt(G[2][1]), f: G[2][3], t: tco2(GT[2]) }) },
      { line: N2.at('tot'), say: fill('合計<b>{t}</b>。生産した{o} tのスナックで割ると、<b>原単位</b>は1トンあたり{i} t CO2e。年ごとに比べられる数字です。', { t: tco2(GTOT), o: fmt(OUT), i: INT }), wait: 4400 },
      { line: N2.at('ht', 'unit'), say: fill('よくある誤り：メーターは20,000 <b>MWh</b>なのに、誰かがkWhの欄に入力し、{r}が<b>{w}</b>になります。範囲チェックで見つけられます。', { r: tco2(GT[2]), w: tco2(WRONG) }), wait: 4400 },
      { line: N2.at('trail'), say: '<b>監査証跡</b>を残します。元ファイル、係数のバージョン、誰が何を変えたか。保証機関は行を選んで、まさにそれを求めます。' },
      { line: N2.at('hk', 'k'), say: '計算式はどこでも同じです。数字を信頼できるかどうかは<b>単位と出所</b>で決まります。' }
    ]
  }));

  /* ======================= 3. The ESG data platform ======================= */
  var N3 = notes('esg-data-platform', [
    ['h', '# ESGデータアーキテクチャの例'],
    ['ex', 'ホシゾラ、出所のシステムから報告書まで'],
    ['', ''],
    ['hs', '# 出所'],
    ['src', '- ERP、メーターと請求書、人事、購買、サプライヤー'],
    ['', ''],
    ['hi', '# 取り込みと検証'],
    ['in', '- APIかファイルのアップロード、出所ごとに1つのテンプレート'],
    ['dq', '- チェック：漏れなし、範囲内、正しい単位'],
    ['', ''],
    ['hp', '# 基盤'],
    ['store', '- 活動量と結果を1つのストアに'],
    ['eng', '- 計算エンジン + バージョン管理した係数ライブラリー'],
    ['ctl', '- 承認ワークフロー、監査証跡、期間ロック'],
    ['', ''],
    ['ho', '# 出力'],
    ['out', '- 有報、ESG報告書、質問票、BI'],
    ['map', '- 1つのデータセットを各フレームワークに対応づける'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- ESGデータは財務データのように統制する']
  ]);
  var SRC = ['ERP／会計', 'メーターと請求書', '人事システム', '購買／支出', 'サプライヤーポータル'];
  var OUTS = ['有価証券報告書', 'サステナビリティ報告書', '顧客の質問票', 'BIダッシュボード'];
  var DQ = { loaded: 1200, missing: 24, outliers: 6 };
  var DQ_OK = DQ.loaded - DQ.missing, DQ_PCT = DQ_OK / DQ.loaded * 100;
  if (SRC.length !== 5 || OUTS.length !== 4 || DQ_OK !== 1176 || DQ_PCT !== 98) throw new Error('esg-data-platform: data drifted');
  var srcY = function (j) { return 30 + j * 50; }, outY = function (j) { return 40 + j * 56; };
  var node = function (id, x, y, w, t, html) { return card(id, x, y, w, t, html); };
  var wires3 = SRC.map(function (s, j) { return wire('sesg-m3-ws' + j, 'M 180 ' + (srcY(j) + 20) + ' C 200 ' + (srcY(j) + 20) + ', 200 150, 218 150'); }).join('') +
    wire('sesg-m3-wi', 'M 372 150 L 398 150') + wire('sesg-m3-wc', 'M 495 166 L 495 220') +
    OUTS.map(function (s, j) { return wire('sesg-m3-wo' + j, 'M 592 150 C 610 150, 610 ' + (outY(j) + 20) + ', 628 ' + (outY(j) + 20)); }).join('');
  var wv = {}; SRC.forEach(function (s, j) { wv['sesg-m3-ws' + j] = 1; }); wv['sesg-m3-wi'] = 3; wv['sesg-m3-wc'] = 5;
  OUTS.forEach(function (s, j) { wv['sesg-m3-wo' + j] = 6; });
  var vis3 = { 'sesg-m3-cs': 0, 'sesg-m3-ci': 1, 'sesg-m3-cp': 3, 'sesg-m3-co': 6, 'sesg-m3-in': 1, 'sesg-m3-dq': [2, 2], 'sesg-m3-pl': 3,
    'sesg-m3-ctl': 5, 'sesg-m3-map': 7, 'sesg-m3-moral': 8 };
  SRC.forEach(function (s, j) { vis3['sesg-m3-s' + j] = 0; });
  OUTS.forEach(function (s, j) { vis3['sesg-m3-o' + j] = 6; });
  S.push(lesson({
    level: 'mid', id: 'esg-data-platform', title: 'ESGデータアーキテクチャの例', pillar: 'システム', file: 'data-architecture.md',
    tag: 'ESGの数字はどこにあるのか：<b>出所、チェック、統制のある基盤</b>、そして1つのデータセットから作る多くの報告書。',
    code: N3.code,
    html:
      box('sesg-m3-cs', 10, 8, 170, '出所', 'sesg-col') + box('sesg-m3-ci', 218, 8, 154, '取り込み', 'sesg-col') +
      box('sesg-m3-cp', 398, 8, 194, '基盤', 'sesg-col') + box('sesg-m3-co', 628, 8, 162, '出力', 'sesg-col') +
      SRC.map(function (s, j) { return box('sesg-m3-s' + j, 10, srcY(j), 170, s, 'card gray sesg-node'); }).join('') +
      node('sesg-m3-in', 218, 104, 154, 'blue', '<div class="hd">取り込み</div><div class="sesg-xs">APIかファイル</div><div class="sesg-xs">出所ごとのテンプレート</div>') +
      node('sesg-m3-pl', 398, 30, 194, 'green', '<div class="hd">ESGデータ基盤</div>' +
        row('sesg-m3-p0', 'データストア', '1つ') + row('sesg-m3-p1', '計算エンジン', 'ルール') + row('sesg-m3-p2', '係数ライブラリー', 'v3')) +
      node('sesg-m3-ctl', 398, 222, 194, 'purple', '<div class="hd">統制</div><div class="sesg-xs">承認ワークフロー</div><div class="sesg-xs">監査証跡</div><div class="sesg-xs">承認後の期間ロック</div>') +
      OUTS.map(function (s, j) { return box('sesg-m3-o' + j, 628, outY(j), 162, s, 'card amber sesg-node'); }).join('') +
      card('sesg-m3-dq', 10, 290, 370, 'red', '<div class="hd">今月のデータ品質</div>' +
        row('sesg-m3-d0', '読み込んだ件数', fmt(DQ.loaded)) + row('sesg-m3-d1', '欠損値', DQ.missing + ' (' + (100 - DQ_PCT) + '%)', 'sesg-bad') +
        row('sesg-m3-d2', '責任者に戻した外れ値', DQ.outliers, 'sesg-hl')) +
      box('sesg-m3-map', 10, 342, 780, chip('blue', 'ISSB / SSBJ') + chip('purple', 'ESRS') + chip('green', 'GRI') + chip('amber', 'CDP型の質問票') +
        '<span class="sesg-xs">1つの指標リスト、1つの対応表</span>', 'sesg-chips') +
      svg(wires3) +
      moral('sesg-m3-moral', 'ESGデータは財務データのように統制する'),
    vis: vis3,
    wires: wv,
    each: function (a, k) {
      hl(a, 'sesg-m3-p1', k === 4); hl(a, 'sesg-m3-p2', k === 4);
    },
    steps: [
      { line: N3.at('h', 'ex', 'hs', 'src'), say: 'ホシゾラのESGデータは<b>5種類の出所</b>から始まります。ERP、メーターと請求書、人事システム、購買の支出、サプライヤーポータルです。', wait: 4200 },
      { line: N3.at('hi', 'in'), say: '<b>取り込み</b>：データはAPIかファイルのアップロードで届きます。出所ごとに決まったテンプレートがあり、毎年新しい表を作る人はいません。' },
      { line: N3.at('dq'), say: fill('読み込むたびに<b>チェック</b>します。漏れなし、範囲内、正しい単位。今月は{l}件中{m}件が欠損で、{o}件の外れ値を責任者に戻しました。', { m: DQ.missing, l: fmt(DQ.loaded), o: DQ.outliers }), wait: 4400 },
      { line: N3.at('hp', 'store'), say: '<b>基盤</b>は活動量と結果を1つのストアに保存するので、どの報告書も同じ数字を読みます。' },
      { line: N3.at('eng'), say: '<b>計算エンジン</b>が<b>バージョン管理した係数ライブラリー</b>を使って計算します。係数を変えると、どの結果が動くかが正確にわかります。' },
      { line: N3.at('ctl'), say: '<b>統制</b>で監査可能になります。データ責任者が承認し、変更はすべて記録され、承認後は期間がロックされます。' },
      { line: N3.at('ho', 'out'), say: '同じデータが<b>出力</b>に流れます。有価証券報告書、サステナビリティ報告書、顧客の質問票、BIダッシュボードです。' },
      { line: N3.at('map'), say: '<b>1つの指標リスト</b>と、各フレームワークへの対応表を持ちます。新しい質問票は新しい対応づけであって、新しいデータ探しではありません。' },
      { line: N3.at('hk', 'k'), say: 'ESGデータを<b>財務データ</b>のように扱います。責任者がいて、確認され、記録され、ロックされる。それが保証に耐えるデータです。' }
    ]
  }));

  /* ======================= 4. KPIs, base years and targets ======================= */
  var N4 = notes('esg-kpi-targets', [
    ['h', '# KPI、基準年、目標'],
    ['ex', 'ホシゾラ、スコープ1 + 2（マーケット基準）'],
    ['', ''],
    ['hb', '# 目標を決める'],
    ['base', '- 基準年：FY2022、データのそろった通常の年'],
    ['tgt', '- 目標：FY2030までに絶対量で−42%'],
    ['path', '- その間を直線で結ぶ'],
    ['chk', '- 毎年：実績と経路を比べる'],
    ['', ''],
    ['hm', '# その他のKPI'],
    ['int', '- 原単位：生産量1トンあたり（成長を隠しうる）'],
    ['re', '- 電力に占める再エネの割合'],
    ['soc', '- 社会：休業災害の頻度'],
    ['', ''],
    ['hr', '# 公正さを保つ'],
    ['rec', '- 大きな変化のあとは基準年を再計算する'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 目標には基準、経路、毎年の確認が必要']
  ]);
  var BASE = 30000, CUT = 42, Y0 = 2022, Y1 = 2030, NOWY = 2025;
  var ACT = [[2022, 30000], [2023, 28600], [2024, 26100], [2025, 24000]];
  var TGT = BASE * (100 - CUT) / 100, STEP = (BASE - TGT) / (Y1 - Y0), PATH = BASE - STEP * (NOWY - Y0), AHEAD = PATH - ACT[3][1];
  var PROD = { base: 50000, now: 60000 }, INT0 = BASE / PROD.base, INT1 = ACT[3][1] / PROD.now;
  var MWH = { all: 40000, re: 10000 }, RE = MWH.re / MWH.all * 100;
  var LT = { inj: 3, hours: 2400000 }, LTIFR = LT.inj * 1000000 / LT.hours;
  if (TGT !== 17400 || STEP !== 1575 || PATH !== 25275 || AHEAD !== 1275 || INT0 !== 0.6 || INT1 !== 0.4 || RE !== 25 || LTIFR !== 1.25 ||
      ACT[3][1] !== 10500 + 13500) throw new Error('esg-kpi-targets: data drifted');
  var CX = function (y) { return 56 + (y - Y0) * 46; }, CY = function (v) { return 220 - v / 32000 * 196; };
  var gridY = [0, 10000, 20000, 30000].map(function (v) {
    return '<line class="sesg-grid" x1="' + CX(Y0) + '" y1="' + CY(v) + '" x2="' + CX(Y1) + '" y2="' + CY(v) + '"/>' +
      '<text class="sesg-tick" x="' + (CX(Y0) - 8) + '" y="' + (CY(v) + 4) + '" text-anchor="end">' + (v / 1000) + 'k</text>';
  }).join('');
  var ticksX = [2022, 2024, 2026, 2028, 2030].map(function (y) { return '<text class="sesg-tick" x="' + CX(y) + '" y="240" text-anchor="middle">FY' + y + '</text>'; }).join('');
  var actPts = ACT.map(function (p) { return CX(p[0]) + ',' + CY(p[1]); }).join(' ');
  S.push(lesson({
    level: 'mid', id: 'esg-kpi-targets', title: 'KPI、基準年、目標', pillar: 'KPI', file: 'kpis-targets.md',
    tag: '目標が役に立つのは<b>基準年、経路、毎年の確認</b>があり、成長を隠せないKPIがあるときだけです。',
    code: N4.code,
    html:
      card('sesg-m4-ch', 10, 10, 470, 'gray', '<div class="hd">スコープ1 + 2、t CO2e</div>' +
        '<svg class="sesg-svg" width="444" height="250" viewBox="0 0 444 250" aria-hidden="true">' + gridY + ticksX +
        '<line class="sesg-axis" x1="' + CX(Y0) + '" y1="' + CY(0) + '" x2="' + CX(Y1) + '" y2="' + CY(0) + '"/>' +
        '<line id="sesg-m4-path" class="sesg-path hidden" x1="' + CX(Y0) + '" y1="' + CY(BASE) + '" x2="' + CX(Y1) + '" y2="' + CY(TGT) + '"/>' +
        '<polyline class="sesg-act" points="' + actPts + '"/>' +
        ACT.map(function (p, j) { return '<circle id="sesg-m4-p' + j + '" class="sesg-pt" r="5" cx="' + CX(p[0]) + '" cy="' + CY(p[1]) + '"/>'; }).join('') +
        '<circle id="sesg-m4-pt" class="sesg-pt sesg-tg hidden" r="6" cx="' + CX(Y1) + '" cy="' + CY(TGT) + '"/>' +
        '<circle id="sesg-m4-pp" class="sesg-pt sesg-tg hidden" r="4" cx="' + CX(NOWY) + '" cy="' + CY(PATH) + '"/>' +
        '</svg>') +
      card('sesg-m4-tg', 500, 10, 290, 'amber', '<div class="hd">目標の確認</div>' +
        row('sesg-m4-r0', '基準 FY2022', tco2(BASE)) + row('sesg-m4-r1', '目標 FY2030（−' + CUT + '%)', tco2(TGT)) +
        row('sesg-m4-r2', 'FY2025の経路', tco2(PATH)) + row('sesg-m4-r3', '実績 FY2025', tco2(ACT[3][1]))) +
      card('sesg-m4-in', 500, 168, 290, 'blue', '<div class="hd">原単位、生産1 tあたりのt</div>' +
        row('sesg-m4-i0', 'FY2022（' + fmt(PROD.base) + ' t生産）', INT0.toFixed(2)) + row('sesg-m4-i1', 'FY2025（' + fmt(PROD.now) + ' t生産）', INT1.toFixed(2))) +
      card('sesg-m4-ko', 500, 272, 290, 'green', '<div class="hd">さらに2つのKPI</div>' +
        row('sesg-m4-k0', '再エネ電力', RE + '%') + row('sesg-m4-k1', '100万時間あたりの休業災害', LTIFR)) +
      box('sesg-m4-rec', 10, 318, 470, '<span class="sesg-xs">基準年を再計算するとき：</span> ' + chip('purple', '工場の買収・売却') +
        chip('purple', '算定方法の変更') + chip('purple', '大きな誤りの発見') + '<span class="sesg-xs">例：影響が5%を超える場合</span>', 'sesg-chips') +
      moral('sesg-m4-moral', '目標には基準、経路、毎年の確認が必要'),
    vis: { 'sesg-m4-ch': 0, 'sesg-m4-tg': 1, 'sesg-m4-r0': 1, 'sesg-m4-r1': 2, 'sesg-m4-pt': 2, 'sesg-m4-path': 3, 'sesg-m4-r2': 3, 'sesg-m4-pp': 3,
      'sesg-m4-r3': 4, 'sesg-m4-in': 5, 'sesg-m4-ko': 6, 'sesg-m4-k0': 6, 'sesg-m4-k1': 7, 'sesg-m4-rec': 8, 'sesg-m4-moral': 9 },
    each: function (a, k) {
      a.rm('sesg-m4-p0 sesg-m4-p3', 'sesg-on');
      if (k === 1) a.add('sesg-m4-p0', 'sesg-on');
      if (k === 4) a.add('sesg-m4-p3', 'sesg-on');
      hl(a, 'sesg-m4-r0', k === 1); hl(a, 'sesg-m4-r1', k === 2); hl(a, 'sesg-m4-r2', k === 3); hl(a, 'sesg-m4-r3', k >= 4, 'sesg-ok');
      a.text('sesg-m4-r3v', k >= 4 ? tco2(ACT[3][1]) + ' ✓' : tco2(ACT[3][1]));
      hl(a, 'sesg-m4-i1', k === 5, 'sesg-ok');
    },
    steps: [
      { line: N4.at('h', 'ex'), say: 'ホシゾラのスコープ1 + 2の排出、4年分です。<b>KPI</b>とは誰かが判断に使う指標なので、比べるためのゴールが必要です。' },
      { line: N4.at('hb', 'base'), say: fill('まず<b>基準年</b>：FY2022、{b}。工場が止まっていた年ではなく、データが確かな通常の年を選びます。', { b: tco2(BASE) }) },
      { line: N4.at('tgt'), say: fill('<b>目標</b>：FY2030までに絶対量で{c}%削減。つまり<b>{t}</b>です。', { c: CUT, t: tco2(TGT) }) },
      { line: N4.at('path'), say: fill('<b>直線の経路</b>を引きます：毎年{s}ずつ減らす。この経路ではFY2025は{p}以下であるべきです。', { s: fmt(STEP), p: tco2(PATH) }) },
      { line: N4.at('chk'), say: fill('FY2025の実績は<b>{a}</b>で、経路より{d}良い結果です。毎年の確認が、スローガンを管理された数字に変えます。', { a: tco2(ACT[3][1]), d: tco2(AHEAD) }), wait: 4000 },
      { line: N4.at('hm', 'int'), say: fill('<b>原単位</b>は生産1トンあたり{i0}から{i1}に下がりました。良いことですが、事業が成長すると原単位が下がっても絶対量は増えることがあります。両方を報告します。', { i0: INT0.toFixed(2), i1: INT1.toFixed(2) }), wait: 4400 },
      { line: N4.at('re'), say: fill('要因となるKPI：電力の<b>{r}%</b>が再エネです（{b} MWh中{a} MWh）。マーケット基準のスコープ2が低い理由がわかります。', { r: RE, a: fmt(MWH.re), b: fmt(MWH.all) }) },
      { line: N4.at('soc'), say: fill('ESGは炭素だけではありません。社会のKPI：労働{h}時間で休業災害{n}件 = 100万時間あたり<b>{r}</b>。', { n: LT.inj, h: fmt(LT.hours), r: LTIFR }), wait: 4000 },
      { line: N4.at('hr', 'rec'), say: '公正さを保つ：ホシゾラが工場を買収したり算定方法を変えたりしたら、書面の方針に従って<b>基準年を再計算</b>します。例えば影響が5%を超えたときです。', wait: 4200 },
      { line: N4.at('hk', 'k'), say: '目標には<b>基準、経路、毎年の確認</b>と、絶対量と原単位の両方を示すKPIが必要です。' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'esg-ghg-scopes': {
      facts: [
        ['GHGプロトコル', '温室効果ガスのインベントリーで最も広く使われる算定基準。スコープ1、2、3を定義'],
        ['t CO2e', 'CO2換算トン：他のガス（メタン、一酸化二窒素など）を温暖化への影響の強さで換算したもの'],
        ['スコープ1', '会社が所有・管理する排出源からの直接排出。例：ボイラーや自社の車両'],
        ['スコープ2', '購入した電気、蒸気、熱、冷却による間接排出'],
        ['ロケーション基準とマーケット基準', '電力網の平均係数を使うスコープ2と、自社の契約や証書の係数を使うスコープ2'],
        ['スコープ3', 'バリューチェーンのその他すべての間接排出。15カテゴリー（上流8、下流7）']
      ],
      pitfalls: [
        'スコープ1と2だけを報告し、それを会社の排出量と呼ぶ。',
        'マーケット基準のスコープ2だけを示す。GHGプロトコルは両方を求める。',
        'グループ内で同じ排出を二重に数える。例：自社トラックをスコープ1とスコープ3の輸送の両方に入れる。'
      ],
      uses: [
        '最初のカーボンインベントリーのバウンダリーとカテゴリーを決める。',
        '顧客のスコープ3に占める自社の割合についての質問に答える。',
        '削減の努力が最も効く場所を決める。多くは事務所の照明ではなく購入した物品。'
      ],
      interview: [
        { q: 'なぜスコープ2には2つの数字があるのですか？', a: 'ロケーション基準は電力を使う地域の電力網の平均排出係数を使います。マーケット基準は、再エネや証書など会社が選んだ契約の係数を使います。両方を示すと、購入の選択の効果が読み手にわかります。' },
        { q: 'ある会社のスコープ1は別の会社のスコープ3です。問題ですか？', a: 'いいえ、意図された仕組みです。スコープ3はバリューチェーン全体への影響力を示すものです。ただし1社のインベントリーの中では、同じ1トンを二重に数えてはいけません。' }
      ]
    },
    'esg-carbon-calc': {
      facts: [
        ['活動量', '活動を測った量：ガスのm³、燃料のリットル、kWh、購入したトン数、移動したkm'],
        ['排出係数', '活動1単位あたりに出るCO2e。出所と年度が明らかな資料から取る'],
        ['原単位', '排出量を生産量や売上などの量で割ったもの'],
        ['支出ベースの方法', '支出額 × 1円や1ドルあたりの係数。スコープ3には手早いが粗い'],
        ['監査証跡', '各数字を出所、係数のバージョン、承認者に結びつける記録']
      ],
      pitfalls: [
        '換算チェックなしに単位（kWhとMWh、リットルとm³）を混ぜる。',
        '排出係数を黙って更新し、昨年と今年の数字が比べられなくなる。',
        '出所の記録なしに、計算を1人のスプレッドシートに置いておく。'
      ],
      uses: [
        'ESGデータ基盤の計算ルールを作る。',
        '前年からの変化を説明する：動いたのは活動量か、係数か。',
        '限定的保証のための証拠資料を用意する。'
      ],
      interview: [
        { q: '排出量が10%減りました。どう説明しますか？', a: '変化を活動量（エネルギーを減らした、生産が減った）と係数（電力網がきれいになった、再エネを買った）に分けます。会社自身の効率と言えるのは前者だけです。' },
        { q: '単位の誤りを自動で見つけるには？', a: 'テンプレートで欄ごとに単位を固定し、各値を同じ拠点の前月や前年と比べ、範囲外のものに印をつけてデータ責任者に確認してもらいます。' }
      ]
    },
    'esg-data-platform': {
      facts: [
        ['ESGデータ基盤', '活動量を集め、係数を当て、ワークフローを回し、開示を作るソフトウェア'],
        ['データ責任者', '出所の数字に責任を持ち、使う前に承認する人'],
        ['期間ロック', '承認後、その期間のデータは記録された再オープンなしには変えられない'],
        ['対応表', '社内の各指標を、各フレームワークや質問票の開示項目に結びつけるもの'],
        ['データ品質チェック', '読み込み時に漏れ、範囲、単位、重複を自動で調べるテスト']
      ],
      pitfalls: [
        '指標リスト、責任者、バウンダリーを決める前に基盤を買う。',
        '記録なしに値を上書きできるようにする。保証では認められない。',
        '1つのデータセットと対応表ではなく、報告書ごとにパイプラインを作る。'
      ],
      uses: [
        '報告準備プロジェクトで目指すアーキテクチャを設計する。',
        'ベンダーの基盤と、会社の既存のデータウェアハウスのどちらにするかを選ぶ。',
        '保証機関がテストできる統制を整える。'
      ],
      interview: [
        { q: 'ESGデータはスプレッドシートか、基盤か？', a: '責任者、バージョン管理、レビューがあれば、初年度はスプレッドシートでも回ります。範囲、拠点、保証が増えるにつれ、ワークフロー、監査証跡、期間ロックのある基盤の価値が出てきます。' },
        { q: '保証機関はどんな統制を期待しますか？', a: '承認するデータ責任者の指名、文書化された計算方法、バージョン管理した係数、記録された変更、出所の証拠との照合、そして承認後のロックです。' }
      ]
    },
    'esg-kpi-targets': {
      facts: [
        ['基準年', '目標の比較の基準となる年。信頼でき、代表的なデータが必要'],
        ['絶対量の目標', '総トン数の削減。例：2030年までに−42%。気候が実際に反応するもの'],
        ['原単位の目標', '生産量1単位あたりの削減。総排出が増えていても達成できてしまう'],
        ['基準年の再計算', '買収、売却、算定方法の変更、誤りのあと、方針に従って基準年を修正すること'],
        ['LTIFR', '休業災害度数率：休業を伴う災害件数 × 1,000,000 ÷ 労働時間']
      ],
      pitfalls: [
        '目標を簡単に見せるため、特殊な（高い）基準年を選ぶ。',
        '絶対量が増えているのに原単位だけを報告する。',
        '基準年を再計算せずにバウンダリーを変え、見かけだけの進捗になる。'
      ],
      uses: [
        '年次報告書で気候目標を設定し、追跡する。',
        '役員報酬や融資の金利をESGのKPIに結びつける。',
        '経営向けに実績と経路を並べたKPIダッシュボードを作る。'
      ],
      interview: [
        { q: '絶対量の目標か、原単位の目標か？', a: 'どちらにも役割があります。絶対量の目標は気候に必要なことと一致し、原単位は効率を示します。多くの会社は絶対量の目標を立て、その横に原単位を報告して、成長で隠せないようにしています。' },
        { q: '期中に会社を買収しました。目標はどうなりますか？', a: '再計算の方針に従います。買収で基準年の排出がしきい値を超えて変わるなら、買収先の基準年の排出を基準に加え、修正の内容を説明します。' }
      ]
    }
  });
})();
