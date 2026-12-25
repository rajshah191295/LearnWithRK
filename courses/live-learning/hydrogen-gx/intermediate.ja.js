/* Hydrogen & Decarbonisation track: Intermediate (level 'mid'). Carbon accounting in practice: the GHG Protocol
 * scopes, a worked Scope 1–2–3 calculation, and the MRV data systems behind it (one sample architecture).
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their lines by key (N.at('key')).
 * Every step paints its full end state (lesson() shows exactly the items whose step range covers the step).
 * Every number on stage comes from the fixed data at the top of each lesson, and a check throws if it drifts.
 * Emission factors are rounded example values, not official factors. Every class and id starts with hgx-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var fill = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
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
    var V = o.vis || {}, ids = Object.keys(V), W = o.wires || {};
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
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis; delete o.wires;
    return o;
  };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + t + ' hidden' }); };
  var box = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: (cls || '') + ' hidden' }); };
  var field = function (id, label, val) { return '<div class="field hgx-fd hidden" id="' + id + '"><i>' + label + '</i><b id="' + id + 'v">' + val + '</b></div>'; };
  var hrow = function (id, label, pct, val, tone) {
    return '<div class="hgx-row hidden" id="' + id + '"><span class="hgx-rl">' + label + '</span><span class="hgx-track"><span class="hgx-fill ' + tone +
      '" style="width:' + pct + '%"></span></span><b class="hgx-rv" id="' + id + 'v">' + val + '</b></div>';
  };
  var chip = function (id, tone, text) { return '<span class="chip ' + tone + ' hidden" id="' + id + '">' + text + '</span>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];

  /* ======================= 4. GHG Protocol: Scope 1, 2 and 3 ======================= */
  var N4 = notes('hgx-scopes', [
    ['h', '# GHG プロトコル：Scope 1・2・3'],
    ['ex', '例：Minato Chemicals、1工場'],
    ['', ''],
    ['hb', '# 基本'],
    ['gp', '- GHG プロトコル：共通の算定基準'],
    ['co2e', '- 7種類のガスを、GWP ですべて CO2e に換算'],
    ['bnd', '- まず境界：どの拠点・会社を含めるか'],
    ['', ''],
    ['hs', '# 3つのスコープ'],
    ['s1', '- Scope 1：自社が所有・管理する排出源からの直接排出'],
    ['s2', '- Scope 2：購入した電気・蒸気・熱'],
    ['lm', '- Scope 2 は2通り：ロケーション基準とマーケット基準'],
    ['s3u', '- Scope 3 上流：サプライヤー、輸送、出張'],
    ['s3d', '- Scope 3 下流：顧客、製品の使用、廃棄'],
    ['cat', '- Scope 3 は15カテゴリー：上流8、下流7'],
    ['', ''],
    ['hc', '# つながり'],
    ['dbl', '- 自社の Scope 2 は電力会社の Scope 1'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 数える前に、すべての排出源をスコープに分ける']
  ]);
  var M4 = { s1: 4, s2: 2, s3u: 4, s3d: 3, cats: 15, up: 8 };
  if (M4.s1 + M4.s2 + M4.s3u + M4.s3d !== 13 || M4.cats - M4.up !== 7) throw new Error('hgx-scopes: data drifted');
  var ex4 = function (a, html) { a.text('hgx-m1-ex', html); };
  S.push(lesson({
    level: 'mid', id: 'hgx-scopes', title: 'GHG プロトコル：Scope 1・2・3', pillar: '算定', file: 'scopes.md',
    tag: 'すべての排出源は<b>1つのスコープ</b>に属します：直接（1）、購入エネルギー（2）、バリューチェーン（3）。',
    code: N4.code,
    html:
      box('hgx-m1-l0', 10, 6, 236, '上流：サプライヤー', 'hgx-rg') +
      box('hgx-m1-l1', 262, 6, 276, 'Minato Chemicals', 'hgx-rg') +
      box('hgx-m1-l2', 554, 6, 236, '下流：顧客', 'hgx-rg') +
      card('hgx-m1-s3u', 10, 30, 236, 'purple', '<div class="hd">Scope 3 · 上流</div><div class="hgx-chips">' +
        chip('hgx-m1-u0', 'purple', '購入した原材料（カテゴリー1）') + chip('hgx-m1-u1', 'purple', '委託業者による入荷輸送（カテゴリー4）') +
        chip('hgx-m1-u2', 'purple', '出張（カテゴリー6）') + chip('hgx-m1-u3', 'purple', '従業員の通勤（カテゴリー7）') + '</div>') +
      card('hgx-m1-s1', 262, 30, 276, 'red', '<div class="hd">Scope 1 · 直接</div><div class="hgx-chips">' +
        chip('hgx-m1-a0', 'red', 'ボイラーで燃やすガス') + chip('hgx-m1-a1', 'red', '社有トラック（軽油）') +
        chip('hgx-m1-a2', 'red', '反応器からのプロセス CO2') + chip('hgx-m1-a3', 'red', '冷媒の漏えい') + '</div>') +
      card('hgx-m1-s2', 262, 192, 276, 'blue', '<div class="hd">Scope 2 · 購入エネルギー</div><div class="hgx-chips">' +
        chip('hgx-m1-b0', 'blue', '電気') + chip('hgx-m1-b1', 'blue', '蒸気と熱') +
        chip('hgx-m1-b2', 'amber', '= 電力会社の Scope 1') + '</div>') +
      card('hgx-m1-s3d', 554, 30, 236, 'purple', '<div class="hd">Scope 3 · 下流</div><div class="hgx-chips">' +
        chip('hgx-m1-d0', 'purple', '顧客への輸送（カテゴリー9）') + chip('hgx-m1-d1', 'purple', '販売した製品の使用（カテゴリー11）') +
        chip('hgx-m1-d2', 'purple', '廃棄（カテゴリー12）') + '</div>') +
      card('hgx-m1-ex', 10, 300, 780, 'green', '', 90) +
      moral('hgx-m1-moral', '数える前に、すべての排出源をスコープに分ける'),
    vis: {
      'hgx-m1-ex': [0, 7], 'hgx-m1-l1': 1, 'hgx-m1-s1': 2, 'hgx-m1-a0': 2, 'hgx-m1-a1': 2, 'hgx-m1-a2': 2, 'hgx-m1-a3': 2,
      'hgx-m1-s2': 3, 'hgx-m1-b0': 3, 'hgx-m1-b1': 3, 'hgx-m1-l0': 5, 'hgx-m1-s3u': 5, 'hgx-m1-u0': 5, 'hgx-m1-u1': 5, 'hgx-m1-u2': 5, 'hgx-m1-u3': 5,
      'hgx-m1-l2': 6, 'hgx-m1-s3d': 6, 'hgx-m1-d0': 6, 'hgx-m1-d1': 6, 'hgx-m1-d2': 6, 'hgx-m1-b2': 7, 'hgx-m1-moral': 8
    },
    steps: [
      { line: N4.at('h', 'hb', 'gp', 'co2e'), say: '<b>GHG プロトコル</b>は、ほぼすべての企業が使う算定基準です。7種類のガスを数え、それぞれを地球温暖化係数（GWP）で <b>CO2e</b> に換算します。',
        run: function (a) { ex4(a, '<div class="hd">7つのガス、1つの単位</div><div class="hgx-gases"><span class="chip gray">CO2</span><span class="chip amber">CH4</span><span class="chip amber">N2O</span><span class="chip blue">HFCs</span><span class="chip blue">PFCs</span><span class="chip purple">SF6</span><span class="chip purple">NF3</span></div><div class="hgx-xs" style="margin-top:6px">メタン1トンは何トンもの CO2e として数える：100年間の GWP。</div>'); }, wait: 4200 },
      { line: N4.at('ex', 'bnd'), say: '最初のステップは<b>境界</b>です。どの拠点と会社が「自社」か。多くの企業は<b>オペレーショナル・コントロール</b>を使います：運営しているなら数える、という考え方です。',
        run: function (a) { ex4(a, '<div class="hd">組織境界</div>オペレーショナル・コントロール、ファイナンシャル・コントロール、出資比率のいずれか1つを選び、毎年すべての拠点に使う。'); } },
      { line: N4.at('hs', 's1'), say: fill('<b>Scope 1</b> は、所有または管理する排出源からの直接排出です。Minato には {n} つあります：ボイラー、トラック、反応器、冷媒の漏えい。', { n: M4.s1 }),
        run: function (a) { ex4(a, '<div class="hd">Scope 1：直接</div>現場で燃やす燃料、社有車、化学プロセスで出る CO2、漏れるガス（漏えい排出）。'); } },
      { line: N4.at('s2'), say: '<b>Scope 2</b> は購入するエネルギーです：電気、蒸気、熱。CO2 は発電所で出ますが、原因は自社の需要です。',
        run: function (a) { ex4(a, '<div class="hd">Scope 2：購入エネルギー</div>別に数えるのは、2つの方法で減らせるから：使用量を減らすか、よりクリーンな電力を買うか。'); } },
      { line: N4.at('lm'), say: 'Scope 2 は<b>2通り</b>で報告します。<b>ロケーション基準</b>は系統の平均を、<b>マーケット基準</b>は再エネ電力など実際に契約した内容を使います。',
        run: function (a) { ex4(a, '<div class="hd">Scope 2 の2つの数値</div><b>ロケーション基準</b>：kWh × 系統平均の係数。<b>マーケット基準</b>：kWh × 契約や証書の係数。'); a.flash('hgx-m1-s2'); }, wait: 4200 },
      { line: N4.at('s3u'), say: '<b>Scope 3</b> はバリューチェーンのそれ以外すべてです。上流：購入する原材料、委託輸送、出張、通勤。',
        run: function (a) { ex4(a, '<div class="hd">Scope 3：上流</div>自社の購入が原因となる他社の排出。多くの製造業ではこれが最大の部分。'); } },
      { line: N4.at('s3d', 'cat'), say: fill('下流：顧客への輸送、<b>販売した製品の使用</b>、その廃棄。Scope 3 には <b>{c} のカテゴリー</b>があります：上流 {u}、下流 {d}。', { c: M4.cats, u: M4.up, d: M4.cats - M4.up }),
        run: function (a) { ex4(a, '<div class="hd">Scope 3：下流</div>燃料メーカーや自動車メーカーでは「販売した製品の使用」が全体の80%を超えることもある：燃料を燃やすのは顧客だから。'); }, wait: 4200 },
      { line: N4.at('hc', 'dbl'), say: 'スコープは企業同士をつなぎます。自社の <b>Scope 2</b> は電力会社の <b>Scope 1</b>、自社の Scope 3 はサプライヤーの Scope 1 と 2 です。',
        run: function (a) { ex4(a, '<div class="hd">意図的に複数回数える</div>各社は自分が影響を与えられる排出を報告する。多くの会社の Scope 3 を足すと、同じ1トンを何度も数えることになる。'); a.flash('hgx-m1-b2'); } },
      { line: N4.at('hk', 'k'), say: '計算の前に、すべての排出源を書き出し、<b>1つのスコープ</b>を、Scope 3 なら1つのカテゴリーを割り当てます。' }
    ]
  }));

  /* ======================= 5. Worked calculation ======================= */
  var N5 = notes('hgx-scope-calc', [
    ['h', '# 計算例：Scope 1・2・3'],
    ['ex', 'Minato Chemicals、1年間（例の係数）'],
    ['', ''],
    ['hf', '# 計算式'],
    ['f', '- 排出量 = 活動量 × 排出係数'],
    ['', ''],
    ['h1', '# Scope 1'],
    ['gas', '- ガス：2,000,000 m³ × 2.2 kg/m³ = 4,400 t'],
    ['dsl', '- 軽油：150,000 L × 2.6 kg/L = 390 t'],
    ['', ''],
    ['h2', '# Scope 2'],
    ['loc', '- ロケーション：20,000 MWh × 0.45 t/MWh = 9,000 t'],
    ['mkt', '- マーケット：再エネ 8,000 MWh は 0 + 12,000 × 0.48 = 5,760 t'],
    ['', ''],
    ['h3', '# Scope 3（2つのカテゴリー）'],
    ['buy', '- カテゴリー1：支出 ¥4,000M × 3.0 t/¥M = 12,000 t'],
    ['frt', '- カテゴリー4：6,000,000 t·km × 0.1 kg = 600 t'],
    ['', ''],
    ['ht', '# 合計'],
    ['tot', '- 4,790 + 9,000 + 12,600 = 26,390 t CO2e'],
    ['dq', '- Scope 3 は最大で、最も精度が低い'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 1行ずつ活動量 × 係数。どの行が粗いかを知る']
  ]);
  /* [source, activity, unit, factor, factor unit, divisor to tonnes, scope]; spend in ¥M */
  var R5 = [
    ['天然ガス、ボイラー', 2000000, 'm³', 2.2, 'kg/m³', 1000, 1],
    ['軽油、社有トラック', 150000, 'L', 2.6, 'kg/L', 1000, 1],
    ['電気、ロケーション基準', 20000, 'MWh', 0.45, 't/MWh', 1, 2],
    ['電気、マーケット基準', 12000, 'MWh', 0.48, 't/MWh', 1, 2],
    ['原材料（支出ベース）', 4000, '¥M', 3.0, 't/¥M', 1, 3],
    ['委託業者の輸送', 6000000, 't·km', 0.1, 'kg/t·km', 1000, 3]
  ];
  var T5 = R5.map(function (r) { return Math.round(r[1] * r[3] / r[5]); });
  var S5 = [T5[0] + T5[1], T5[2], T5[4] + T5[5]];
  var TOT5 = S5[0] + S5[1] + S5[2];
  var PCT5 = S5.map(function (v) { return Math.round(v / TOT5 * 100); });
  if (T5.join() !== '4400,390,9000,5760,12000,600' || TOT5 !== 26390 || PCT5.join() !== '18,34,48') throw new Error('hgx-scope-calc: data drifted');
  var tr5 = R5.map(function (r, i) {
    return '<tr id="hgx-m2-t' + i + '" class="hidden"><td>' + r[0] + '</td><td class="hgx-n">' + fmt(r[1]) + ' ' + r[2] + '</td><td class="hgx-n">× ' + r[3] + ' ' + r[4] +
      '</td><td class="hgx-n"><b>' + fmt(T5[i]) + '</b></td><td><span class="hgx-sc s' + r[6] + '">S' + r[6] + '</span></td></tr>';
  }).join('');
  var mx5 = Math.max.apply(null, S5);
  var scopeRow = function (i, tone) { return hrow('hgx-m2-s' + i, 'Scope ' + (i + 1), Math.round(S5[i] / mx5 * 1000) / 10, fmt(S5[i]) + ' t', tone); };
  var hot5 = function (a, i) { [0, 1, 2, 3, 4, 5].forEach(function (j) { if (j === i) a.add('hgx-m2-t' + j, 'hgx-hot'); else a.rm('hgx-m2-t' + j, 'hgx-hot'); }); };
  var head5 = function (a, html) { a.text('hgx-m2-toth', html); };
  S.push(lesson({
    level: 'mid', id: 'hgx-scope-calc', title: '計算例：Scope 1・2・3 を算定する', pillar: '算定', file: 'scope-calc.md',
    tag: 'どの行も<b>活動量 × 排出係数</b>です。合計を見ると、トン数と不確かさがどこにあるかがわかります。',
    code: N5.code,
    html:
      card('hgx-m2-tbl', 10, 8, 780, 'gray', '<div class="hd">Minato Chemicals · 1年間 · 例の係数</div>' +
        '<table class="hgx-tbl"><tr><th>排出源</th><th class="hgx-n">活動量</th><th class="hgx-n">排出係数</th><th class="hgx-n">t CO2e</th><th>Scope</th></tr>' + tr5 + '</table>') +
      card('hgx-m2-f', 530, 246, 260, 'blue', '<div class="hd">計算式</div><div class="hgx-ex">活動量<br>× 排出係数<br>= <b>排出量</b>（t CO2e）</div>') +
      card('hgx-m2-tot', 10, 246, 500, 'green', '<div class="hd" id="hgx-m2-toth">スコープ別の合計</div>' + scopeRow(0, 'red') + scopeRow(1, 'blue') + scopeRow(2, 'purple')) +
      card('hgx-m2-dq', 530, 246, 260, 'amber', '<div class="hd">データ品質</div>' +
        field('hgx-m2-q0', 'Scope 1：メーター、請求書', '高') +
        field('hgx-m2-q1', 'Scope 2：請求書', '高') +
        field('hgx-m2-q2', 'Scope 3：支出ベース', '低')) +
      moral('hgx-m2-moral', '1行ずつ活動量 × 係数：どの行が粗いかを知る'),
    vis: {
      'hgx-m2-tbl': 0, 'hgx-m2-f': [0, 6], 'hgx-m2-t0': 1, 'hgx-m2-t1': 2, 'hgx-m2-tot': 2, 'hgx-m2-s0': 2, 'hgx-m2-t2': 3, 'hgx-m2-s1': 3,
      'hgx-m2-t3': 4, 'hgx-m2-t4': 5, 'hgx-m2-t5': 6, 'hgx-m2-s2': 6, 'hgx-m2-dq': 7, 'hgx-m2-q0': 7, 'hgx-m2-q1': 7, 'hgx-m2-q2': 7, 'hgx-m2-moral': 8
    },
    steps: [
      { line: N5.at('h', 'ex', 'hf', 'f'), say: '炭素インベントリーのどの行も、<b>活動量 × 排出係数</b>という1つの式を使います。活動量は使った量で、係数がそれを CO2e に換えます。',
        run: function (a) { hot5(a, -1); head5(a, 'スコープ別の合計'); } },
      { line: N5.at('h1', 'gas'), say: fill('Minato のボイラーは {a} m³ のガスを燃やしました。× 1 m³ あたり {f} kg CO2e = <b>{t} t</b>。これが Scope 1 です。', { a: fmt(R5[0][1]), f: R5[0][3], t: fmt(T5[0]) }),
        run: function (a) { hot5(a, 0); head5(a, 'スコープ別の合計'); } },
      { line: N5.at('dsl'), say: fill('社有トラックは軽油 {a} L × {f} kg = <b>{t} t</b>。Scope 1 は <b>{s} t</b> です。', { a: fmt(R5[1][1]), f: R5[1][3], t: fmt(T5[1]), s: fmt(S5[0]) }),
        run: function (a) { hot5(a, 1); head5(a, 'スコープ別の合計'); } },
      { line: N5.at('h2', 'loc'), say: fill('工場は {a} MWh を購入しました。× 系統平均 1 MWh あたり {f} t = <b>{t} t</b>：Scope 2、ロケーション基準です。', { a: fmt(R5[2][1]), f: R5[2][3], t: fmt(T5[2]) }),
        run: function (a) { hot5(a, 2); head5(a, 'スコープ別の合計'); } },
      { line: N5.at('mkt'), say: fill('{r} MWh は再エネ証書つきで 0。残りの {a} MWh × サプライヤーの {f} = <b>{t} t</b>、マーケット基準です。両方を報告します。', { r: fmt(R5[2][1] - R5[3][1]), a: fmt(R5[3][1]), f: R5[3][3], t: fmt(T5[3]) }),
        run: function (a) { hot5(a, 3); head5(a, 'スコープ別の合計'); }, wait: 4400 },
      { line: N5.at('h3', 'buy'), say: fill('原材料は<b>支出額</b>しかないことがよくあります：¥{a}M × ¥M あたり {f} t = <b>{t} t</b>。支出ベースの係数は平均値なので粗い数値です。', { a: fmt(R5[4][1]), f: R5[4][3].toFixed(1), t: fmt(T5[4]) }),
        run: function (a) { hot5(a, 4); head5(a, 'スコープ別の合計'); }, wait: 4200 },
      { line: N5.at('frt'), say: fill('委託輸送：{a} トンキロ × {f} kg = <b>{t} t</b>。ここまでの Scope 3：<b>{s} t</b>。', { a: fmt(R5[5][1]), f: R5[5][3], t: fmt(T5[5]), s: fmt(S5[2]) }),
        run: function (a) { hot5(a, 5); head5(a, 'スコープ別の合計'); } },
      { line: N5.at('ht', 'tot', 'dq'), say: fill('合計：<b>{t} t CO2e</b>（ロケーション基準）。そのうち Scope 3 が {p3}% で、最も粗いデータに頼っています。', { t: fmt(TOT5), p3: PCT5[2] }),
        run: function (a) { hot5(a, -1); head5(a, fill('合計 {t} t CO2e · S1 {a}% · S2 {b}% · S3 {c}%', { t: fmt(TOT5), a: PCT5[0], b: PCT5[1], c: PCT5[2] })); }, wait: 4200 },
      { line: N5.at('hk', 'k'), say: '来年は支出ベースの行を<b>サプライヤーのデータ</b>に置き換えます。いちばん大きな数値には、いちばんよいデータを。',
        run: function (a) { hot5(a, -1); head5(a, fill('合計 {t} t CO2e · S1 {a}% · S2 {b}% · S3 {c}%', { t: fmt(TOT5), a: PCT5[0], b: PCT5[1], c: PCT5[2] })); } }
    ]
  }));

  /* ======================= 6. MRV data systems ======================= */
  var N6 = notes('hgx-mrv', [
    ['h', '# MRV：測定・報告・検証'],
    ['', ''],
    ['hm', '# 測定'],
    ['src', '- データ源：メーター、ERP の請求書、燃料カード、サプライヤー、CEMS'],
    ['ing', '- 取り込みと検証：単位、範囲、重複、欠損'],
    ['fac', '- 係数ライブラリー：各係数に出典・年・版'],
    ['calc', '- 計算エンジン：ルールに従い活動量 × 係数'],
    ['aud', '- 監査証跡：各トンを元の記録にたどれる'],
    ['', ''],
    ['hq', '# データ品質'],
    ['cmp', '- 完全性：1,200 拠点月のうち 1,104 = 92%'],
    ['est', '- 欠損：推計し、印をつけ、データが届いたら置き換え'],
    ['', ''],
    ['hr', '# 報告'],
    ['rep', '- ダッシュボード、規制当局・ETS への報告、顧客からの依頼'],
    ['', ''],
    ['hv', '# 検証'],
    ['ver', '- 第三者が記録を抜き取り、元データまでたどる'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 1トンをたどれなければ、検証できない']
  ]);
  var M6 = { sites: 100, months: 12, got: 1104 };
  var M6_ALL = M6.sites * M6.months, M6_GAP = M6_ALL - M6.got, M6_PCT = Math.round(M6.got / M6_ALL * 100);
  if (M6_ALL !== 1200 || M6_GAP !== 96 || M6_PCT !== 92) throw new Error('hgx-mrv: data drifted');
  var node = function (id, x, y, w, t, head, body) { return card(id, x, y, w, t, '<div class="hd">' + head + '</div><div class="hgx-xs">' + body + '</div>', 50).replace('class="item card', 'class="item card hgx-node'); };
  var SRC6 = [['メーターと IoT', 'kWh、m³、30分ごと'], ['ERP と請求書', '燃料・電力の請求書'], ['燃料カードと物流', 'リットル、t·km'], ['サプライヤーポータル', '製品フットプリント'], ['CEMS', '煙突のガス監視']];
  var src6 = SRC6.map(function (s, i) { return node('hgx-m3-s' + i, 10, 8 + i * 62, 170, 'gray', s[0], s[1]); }).join('');
  var wsrc = SRC6.map(function (s, i) { return wire('hgx-m3-w' + i, 'M180 ' + (33 + i * 62) + ' L212 ' + (150 + (i - 2) * 8)); }).join('');
  S.push(lesson({
    level: 'mid', id: 'hgx-mrv', title: 'MRV：測定・報告・検証', pillar: 'システム', file: 'mrv.md',
    tag: 'アーキテクチャの例：データ源 → <b>検証</b> → 係数ライブラリーとエンジン → <b>監査証跡</b> → 報告 → 検証機関。',
    code: N6.code,
    html:
      svg(wsrc + wire('hgx-m3-w5', 'M362 150 L380 150 L380 70 L398 70') +
        wire('hgx-m3-w6', 'M608 50 L622 50 L622 33 L638 33') + wire('hgx-m3-w7', 'M608 90 L622 90 L622 95 L638 95') + wire('hgx-m3-w8', 'M608 130 L622 130 L622 157 L638 157') +
        wire('hgx-m3-w9', 'M714 240 L714 280 L610 280 L610 150', { cls: 'dashed' })) +
      src6 +
      node('hgx-m3-ing', 214, 112, 148, 'blue', '取り込みと検証', '<span id="hgx-m3-ings">単位 · 範囲 · 重複 · 欠損</span>') +
      card('hgx-m3-plat', 398, 8, 210, 'green', '<div class="hd">排出量データ基盤</div>' +
        field('hgx-m3-p0', '係数ライブラリー', 'v2026.1') +
        field('hgx-m3-p1', '計算エンジン', 'ルール') +
        field('hgx-m3-p2', '監査証跡', '全行')) +
      node('hgx-m3-o0', 640, 8, 150, 'purple', 'ダッシュボード', '毎月、拠点別') +
      node('hgx-m3-o1', 640, 70, 150, 'purple', 'ETS / 規制当局', '年次報告') +
      node('hgx-m3-o2', 640, 132, 150, 'purple', '顧客', '製品データ') +
      node('hgx-m3-ver', 640, 194, 150, 'amber', '検証機関', '第三者による確認') +
      card('hgx-m3-kpi', 398, 168, 210, 'amber', '<div class="hd">データ品質</div>' +
        field('hgx-m3-k0', '届いた拠点月', fmt(M6.got) + ' / ' + fmt(M6_ALL)) +
        field('hgx-m3-k1', '完全性', M6_PCT + '%') +
        field('hgx-m3-k2', '推計・印つき', String(M6_GAP))) +
      box('hgx-m3-as', 10, 330, 780, '<span class="chip amber">限定的保証：「誤りを示すものはない」</span> <span class="chip green">合理的保証：「正しい」、より多くの検査</span>', 'hgx-chips') +
      moral('hgx-m3-moral', '1トンをたどれなければ、検証できない'),
    vis: {
      'hgx-m3-s0': 0, 'hgx-m3-s1': 0, 'hgx-m3-s2': 0, 'hgx-m3-s3': 0, 'hgx-m3-s4': 0, 'hgx-m3-ing': 1,
      'hgx-m3-plat': 2, 'hgx-m3-p0': 2, 'hgx-m3-p1': 3, 'hgx-m3-p2': 3, 'hgx-m3-kpi': 4, 'hgx-m3-k0': 4, 'hgx-m3-k1': 4, 'hgx-m3-k2': 5,
      'hgx-m3-o0': 6, 'hgx-m3-o1': 6, 'hgx-m3-o2': 6, 'hgx-m3-ver': 7, 'hgx-m3-as': 7, 'hgx-m3-moral': 8
    },
    wires: { 'hgx-m3-w0': 1, 'hgx-m3-w1': 1, 'hgx-m3-w2': 1, 'hgx-m3-w3': 1, 'hgx-m3-w4': 1, 'hgx-m3-w5': 2, 'hgx-m3-w6': 6, 'hgx-m3-w7': 6, 'hgx-m3-w8': 6, 'hgx-m3-w9': 7 },
    steps: [
      { line: N6.at('h', 'hm', 'src'), say: '<b>MRV</b> は測定（Measure）、報告（Report）、検証（Verify）です。測定はデータ源から始まります：メーター、ERP の請求書、燃料カード、サプライヤーのデータ、煙突の監視装置（<b>CEMS</b>）。' },
      { line: N6.at('ing'), say: 'データは<b>取り込まれ、検証</b>されます。単位は kWh か MWh か？値は妥当な範囲か？この請求書はもう読み込み済みか？抜けている月はないか？',
        run: function (a) { a.text('hgx-m3-ings', '単位 · 範囲 · 重複 · 欠損'); a.send('hgx-m3-s1', 'hgx-m3-ing', 'bill', 'ok'); } },
      { line: N6.at('fac'), say: '基盤は<b>係数ライブラリー</b>を持ちます。各係数に出典・年・版があるので、昨年の報告を正確に再現できます。' },
      { line: N6.at('calc', 'aud'), say: '<b>計算エンジン</b>がルールを適用し、<b>監査証跡</b>がすべてのトンを元の記録、係数の版、手作業の変更に結びつけます。' },
      { line: N6.at('hq', 'cmp'), say: fill('データ品質も測ります。{s} 拠点 × {m} か月 = {all} 拠点月。届いたのは {got}：<b>完全性 {p}%</b>。', { s: M6.sites, m: M6.months, all: fmt(M6_ALL), got: fmt(M6.got), p: M6_PCT }) },
      { line: N6.at('est'), say: fill('欠けている {g} 拠点月は<b>推計して印をつけ</b>、実データが届いたら置き換えます。欠損を黙って埋めてはいけません。', { g: M6_GAP }),
        run: function (a) { a.flash('hgx-m3-k2'); } },
      { line: N6.at('hr', 'rep'), say: '1組の数値がすべての<b>報告</b>に使われます：毎月のダッシュボード、毎年の規制当局や排出量取引の報告、顧客からの依頼。' },
      { line: N6.at('hv', 'ver'), say: '最後に<b>検証機関</b>がサンプルを選び、メーターや請求書までたどります。限定的保証は軽め、合理的保証はずっと多く検査します。',
        run: function (a) { a.send('hgx-m3-ver', 'hgx-m3-plat', 'サンプル？'); }, wait: 4200 },
      { line: N6.at('hk', 'k'), say: 'MRV はまずデータシステムです：<b>1トンをたどれなければ、検証できません</b>。' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hgx-scopes': {
      facts: [
        ['GHG プロトコル', '温室効果ガスを数える最も使われている企業向け基準。Scope 1・2・3 を定義する'],
        ['CO2e', 'CO2 換算：各ガス × 地球温暖化係数。すべてのガスを1つの単位で足せる'],
        ['オペレーショナル・コントロール', '境界の決め方の1つ：運営する拠点を100%数える'],
        ['Scope 1', '所有・管理する排出源からの直接排出：燃焼、プロセス、車両、漏えい'],
        ['Scope 2', '購入した電気・蒸気・熱・冷熱による間接排出。ロケーション基準とマーケット基準で報告'],
        ['Scope 3', 'それ以外のバリューチェーン排出。15カテゴリー（上流8、下流7）']
      ],
      pitfalls: [
        '拠点や年によって境界の決め方が混在する。',
        '社用車の燃料を Scope 3 に、委託業者のトラックを Scope 1 に入れる。',
        'マーケット基準の Scope 2 だけを報告し、ロケーション基準の数値を隠す。',
        '多くの会社の Scope 3 を、国全体の合計のように足し合わせる。'
      ],
      uses: [
        '最初のインベントリー：すべての排出源を書き出し、スコープを割り当てる。',
        '顧客のサプライヤー調査に Scope 1・2 の数値で回答する。',
        'どの Scope 3 カテゴリーが測るべき重要度かを決める。'
      ],
      interview: [
        { q: '購入した蒸気と社有トラックはどこに入りますか？', a: '購入した蒸気は Scope 2（購入エネルギー）。自社が所有・リースして運行するトラックは燃料を直接燃やすので Scope 1。委託業者のトラックは Scope 3。' },
        { q: 'なぜ Scope 2 を2通りで報告するのですか？', a: 'ロケーション基準は使っている系統を、マーケット基準は電力契約や証書の効果を示す。両方を出せば、証書の陰に隠れることも証書を無視することもできなくなる。' }
      ]
    },
    'hgx-scope-calc': {
      facts: [
        ['活動量', '測定した量：ガスの m³、軽油の L、MWh、トンキロ、支出した円'],
        ['排出係数', '活動量1単位あたりの CO2e。国の一覧、サプライヤー、データベースから'],
        ['支出ベース法', '支出額 × 1円あたりの平均係数で出す Scope 3。速いが粗い'],
        ['サプライヤー固有法', 'サプライヤー自身の製品フットプリントを使う方法。より正確'],
        ['トンキロ', '1トンを1キロメートル運ぶこと。輸送の活動量の単位'],
        ['二重報告', 'Scope 2 をロケーション基準とマーケット基準の両方で示すこと']
      ],
      pitfalls: [
        '単位の混同：kWh と MWh、kg と t。数値の横には必ず単位を書く。',
        '古い係数や海外の係数を、注記なしで使う。',
        '支出ベースの Scope 3 を正確だと考える：値上がりが排出増に見えてしまう。',
        '再エネ証書をロケーション基準の数値に入れる。'
      ],
      uses: [
        '年間インベントリーを表計算や炭素管理プラットフォームでつくる。',
        'コンサルタントの数値を1行ずつ確認する。',
        '最初に改善すべきデータを見つける：最も大きく、最も粗い行。'
      ],
      interview: [
        { q: '軽油：150,000 L、1リットルあたり 2.6 kg CO2e。何トンですか？', a: '150,000 × 2.6 = 390,000 kg = 390 t CO2e。' },
        { q: '実際には何も変わっていないのに Scope 3 が減るのはなぜですか？', a: '支出ベースの係数では、同じ材料を安く買うと結果が下がる。サプライヤー固有のデータを使えばこれを避けられる。' }
      ]
    },
    'hgx-mrv': {
      facts: [
        ['MRV', '測定・報告・検証：排出量の数値を信頼できるものにするプロセスとシステム'],
        ['CEMS', '排ガス連続監視システム：煙突でガスの流量と濃度を測る'],
        ['係数ライブラリー', '出典と有効年つきで版管理された排出係数の一覧'],
        ['監査証跡', '各結果を元データ、係数の版、ルール、手作業の変更に結びつける記録'],
        ['完全性', '期待されるデータ記録のうち、実際に届いた割合'],
        ['限定的保証 / 合理的保証', '軽めのレビュー（「問題を示すものはない」）と、監査並みの完全な意見の違い']
      ],
      pitfalls: [
        '係数を上書きする：昨年の報告を再現できなくなる。',
        '欠損を昨年の値で黙って埋める。',
        '責任者も版もない表計算ファイルをメールで回す。',
        'データを検証する前にダッシュボードをつくる。'
      ],
      uses: [
        '報告値がお金になる排出量取引制度に備える。',
        '検証済みの1組のデータで、多くの顧客の依頼に答える。',
        'Scope 1・2 の第三者保証に備える。'
      ],
      interview: [
        { q: '検証機関はシステムに何を求めますか？', a: '報告した各数値から元の記録（メーターデータ、請求書）、使った係数と版、計算ルールまでの証跡と、手作業の変更や推計のログ。' },
        { q: 'メーターデータが1か月欠けたらどうしますか？', a: '記録された方法（例：前年同月を生産量で補正）で推計し、推計値の印をつけ、実データが届いたら置き換える。' }
      ]
    }
  });
})();
