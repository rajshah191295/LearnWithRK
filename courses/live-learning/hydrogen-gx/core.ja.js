/* Hydrogen & Decarbonisation track: Foundations (level 'core'). Decarbonisation pathways, the hydrogen colours
 * and the hydrogen value chain with its cost stack.
 * Stage is 800 x 450 px. The right panel is a NOTES panel: each note line has a fixed key, and steps find
 * their lines by key (N.at('key')), so the Japanese text never breaks the lookup.
 * Every step paints its full end state: lesson() shows exactly the items whose [from, to] step range covers
 * the step and hides the rest, then the step's own run() sets every changing value. Every number on stage
 * comes from the fixed data at the top of each lesson, and a check throws if it drifts.
 * Every class and id starts with hgx- (CSS: core.css). Emission factors and costs are rounded example values.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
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
    var V = o.vis || {}, ids = Object.keys(V);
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
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis;
    return o;
  };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + t + ' hidden' }); };
  var box = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: (cls || '') + ' hidden' }); };
  var field = function (id, label, val) { return '<div class="field hgx-fd hidden" id="' + id + '"><i>' + label + '</i><b id="' + id + 'v">' + val + '</b></div>'; };
  var hrow = function (id, label, pct, val, tone) {
    return '<div class="hgx-row hidden" id="' + id + '"><span class="hgx-rl">' + label + '</span><span class="hgx-track"><span class="hgx-fill ' + tone +
      '" style="width:' + pct + '%"></span></span><b class="hgx-rv" id="' + id + 'v">' + val + '</b></div>';
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];

  /* ======================= 1. Decarbonisation pathways ======================= */
  var N1 = notes('hgx-pathways', [
    ['h', '# 脱炭素の道筋（パスウェイ）'],
    ['ex', '例：Kinoe Chemicals、年 1,000 kt CO2e'],
    ['', ''],
    ['hl', '# 手段（レバー）を、筋の通った順番で'],
    ['eff', '- 1 省エネ：同じ生産をより少ないエネルギーで'],
    ['ele', '- 2 電化：ヒートポンプ、電気ボイラー、モーター'],
    ['pow', '- 3 クリーン電力：再生可能エネルギーの電気'],
    ['fuel', '- 4 燃料転換：高温の熱には水素やアンモニア'],
    ['ccs', '- 5 CCS：避けにくい CO2 を回収'],
    ['', ''],
    ['hn', '# ネットゼロ'],
    ['res', '- すべての手段の後にも残余排出が残る'],
    ['rem', '- 除去で同じ量を大気から取り除く'],
    ['int', '- 中間目標：途中の 2030 年マイルストーン'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- パスウェイ = 順番どおりの手段 + 残りの除去']
  ]);
  var P1 = { base: 1000, lev: [['省エネ', 150, 'amber'], ['電化', 200, 'blue'], ['クリーン電力', 250, 'green'], ['燃料転換', 200, 'purple'], ['CCS', 120, 'gray']], y2030: [0, 2] };
  var P1_CUT = P1.lev.reduce(function (s, l) { return s + l[1]; }, 0);
  var P1_RES = P1.base - P1_CUT;
  var P1_2030 = P1.y2030.reduce(function (s, i) { return s + P1.lev[i][1]; }, 0);
  var P1_2030P = Math.round(P1_2030 / P1.base * 100);
  if (P1_CUT !== 920 || P1_RES !== 80 || P1_2030 !== 400 || P1_2030P !== 40) throw new Error('hgx-pathways: data drifted');
  var C1 = { x0: 30, dx: 96, bw: 58, base: 236, k: 0.19 };
  var c1Col = function (i, lo, hi, tone, label, val, id) {
    var x = C1.x0 + i * C1.dx, y = C1.base - hi * C1.k, h = Math.max(2, (hi - lo) * C1.k);
    return '<g id="' + id + '" class="hidden"><rect class="hgx-bar hgx-b-' + tone + '" x="' + x + '" y="' + y + '" width="' + C1.bw + '" height="' + h + '"/>' +
      '<text class="hgx-val" x="' + (x + C1.bw / 2) + '" y="' + (y - 6) + '" text-anchor="middle">' + val + '</text>' +
      '<text class="hgx-lbl" x="' + (x + C1.bw / 2) + '" y="' + (C1.base + 18) + '" text-anchor="middle">' + label + '</text></g>';
  };
  var c1Svg = c1Col(0, 0, P1.base, 'red', '基準', fmt(P1.base), 'hgx-c1-k0');
  var lvl = P1.base;
  P1.lev.forEach(function (l, i) { c1Svg += c1Col(i + 1, lvl - l[1], lvl, l[2], l[0], '−' + l[1], 'hgx-c1-k' + (i + 1)); lvl -= l[1]; });
  c1Svg += c1Col(6, 0, P1_RES, 'red', '残余', P1_RES, 'hgx-c1-k6') + c1Col(7, 0, P1_RES, 'green', '除去', '−' + P1_RES, 'hgx-c1-k7');
  var V1 = { 'hgx-c1-co': 0, 'hgx-c1-f0': 0, 'hgx-c1-f1': 0, 'hgx-c1-ex': 0, 'hgx-c1-chart': 0, 'hgx-c1-k0': 0, 'hgx-c1-f2': 1, 'hgx-c1-y30': 7, 'hgx-c1-moral': 8 };
  [1, 2, 3, 4, 5, 6, 7].forEach(function (s, i) { V1['hgx-c1-k' + (i + 1)] = s; });
  var c1Left = function (a, k) { var left = P1.base; for (var i = 0; i < Math.min(k, 5); i++) left -= P1.lev[i][1]; a.text('hgx-c1-f2v', fmt(left) + ' kt'); };
  var c1Ex = function (a, html) { a.text('hgx-c1-ex', html); };
  S.push(lesson({
    level: 'core', id: 'hgx-pathways', title: '脱炭素の道筋：基準年からネットゼロへ', pillar: '戦略', file: 'pathways.md',
    tag: 'パスウェイは<b>筋の通った順番で手段</b>を使い、<b>除去</b>は残った分だけに使います。',
    code: N1.code,
    html:
      card('hgx-c1-co', 10, 10, 300, 'gray', '<div class="hd">Kinoe Chemicals（例）</div>' +
        field('hgx-c1-f0', '基準年（2025）', fmt(P1.base) + ' kt CO2e') +
        field('hgx-c1-f1', '目標', '2050年までにネットゼロ') +
        field('hgx-c1-f2', '残りの排出', fmt(P1.base) + ' kt')) +
      card('hgx-c1-ex', 330, 10, 460, 'green', '', 112) +
      box('hgx-c1-chart', 10, 136, 780,
        '<svg class="hgx-svg" width="780" height="262" viewBox="0 0 780 262" aria-hidden="true">' +
        '<line class="hgx-axis" x1="16" y1="' + C1.base + '" x2="776" y2="' + C1.base + '"/>' + c1Svg + '</svg>') +
      box('hgx-c1-y30', 596, 176, 194, '<span class="chip blue">' + fill('2030: −{p}%', { p: P1_2030P }) + '</span><span class="chip gray">' + fill('正味：{r} − {r} = 0', { r: P1_RES }) +
        '</span><span class="chip green">2050：ネットゼロ</span>', 'hgx-chips') +
      moral('hgx-c1-moral', '手段は順番に。除去は残った分だけ'),
    vis: V1,
    steps: [
      { line: N1.at('h', 'ex'), say: fill('<b>Kinoe Chemicals</b> を見てみましょう。年 <b>{b} kt CO2e</b> を排出し、2050年までのネットゼロを約束しています。パスウェイはそこへ向かう計画です。', { b: fmt(P1.base) }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">基準年</div>出発点：1年分の排出量。以後も毎年同じ方法で測る。'); } },
      { line: N1.at('hl', 'eff'), say: fill('手段1は<b>省エネ</b>です。断熱の改善、排熱回収、制御の改善で {v} kt を削減し、多くの場合お金も節約できます。', { v: P1.lev[0][1] }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">1 · 省エネ</div>最も安い1トンは、そもそも出さない1トン。最初に行えば、後の手段がすべて小さくなる。'); } },
      { line: N1.at('ele'), say: fill('手段2は<b>電化</b>です。低温・中温の熱では、ヒートポンプや電気ボイラーがガスに代わります。これで {v} kt が化石燃料から離れます。', { v: P1.lev[1][1] }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">2 · 電化</div>電気の熱はとても効率的。ただしクリーンになるのは電力がクリーンなときだけ。'); } },
      { line: N1.at('pow'), say: fill('手段3はその電力を<b>クリーン</b>にします。再エネ契約と自家消費の太陽光で、購入電力から {v} kt を削減します。', { v: P1.lev[2][1] }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">3 · クリーン電力</div>電化とクリーン電力はセット。2つ合わせると、ここでは最大の削減分になる。'); } },
      { line: N1.at('fuel'), say: fill('約 400 °C を超える熱は電気では難しいことがあります。手段4は燃料を水素やアンモニアに<b>転換</b>します：{v} kt。', { v: P1.lev[3][1] }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">4 · 燃料転換</div>水素は燃やしても CO2 を出さないので、電気が届かない炉や窯でガスの代わりになる。'); } },
      { line: N1.at('ccs'), say: fill('一部の CO2 は燃料ではなく化学反応そのものから出ます。手段5の<b>CO2 回収・貯留（CCS）</b>でそのうち {v} kt を回収します。', { v: P1.lev[4][1] }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">5 · CCS</div>煙突で CO2 を回収し、地下深くに貯める。費用が高いので後回し。'); } },
      { line: N1.at('hn', 'res'), say: fill('5つの手段をすべて使っても、<b>{r} kt</b> の残余排出が残ります。削減だけでゼロになる現実的な計画はありません。', { r: P1_RES }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">残余排出</div>' + fill('{c} kt 削減、{r} kt 残り：漏えい、小さな排出源、まだ解決策のない工程。', { c: P1_CUT, r: P1_RES })); } },
      { line: N1.at('rem', 'int'), say: fill('<b>除去</b>で同じ {r} kt を大気から取り除き、正味ゼロにします。途中では −{p}% という<b>2030年マイルストーン</b>が計画を正直に保ちます。', { r: P1_RES, p: P1_2030P }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">ネットゼロ</div>排出 − 除去 = 0。除去は残りの分のためで、手段の代わりにはならない。'); } },
      { line: N1.at('hk', 'k'), say: '脱炭素のパスウェイとは、マイルストーンつきで<b>筋の通った順番に手段</b>を使い、除去は残った分だけに使うことです。',
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">パスウェイ</div>' + fill('{b} kt → 残余 {r} kt → 2050年にネットゼロ。毎年計画と照らして確認する。', { b: fmt(P1.base), r: P1_RES })); } }
    ]
  }));

  /* ======================= 2. The hydrogen colours ======================= */
  var N2 = notes('hgx-colours', [
    ['h', '# 水素の色：グレー・ブルー・グリーン'],
    ['', ''],
    ['hw', '# なぜ重要か'],
    ['use', '- 水素を燃やすと CO2 ではなく水ができる'],
    ['make', '- CO2 はつくり方から出る'],
    ['', ''],
    ['hc', '# 色の種類'],
    ['grey', '- グレー：天然ガス改質（SMR）、CO2 を放出'],
    ['blue', '- ブルー：SMR + CO2 回収・貯留'],
    ['leak', '- ブルーはゼロではない：回収率 < 100%、メタン漏えい'],
    ['green', '- グリーン：再エネ電力による水電解'],
    ['grid', '- 化石燃料の多い系統電力での水電解：グレーより悪い'],
    ['other', '- ほかに：ターコイズ（熱分解）、ピンク（原子力）'],
    ['', ''],
    ['hm', '# 色ではなく、数値で測る'],
    ['ci', '- 炭素強度：H2 1 kg あたりの kg CO2e'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 水素は色ではなく kg あたり kg CO2e で判断']
  ]);
  /* kg CO2e per kg H2, rounded example values (well-to-gate); electrolysis 52 kWh/kg; grid 0.45 kg CO2/kWh */
  var M2 = { grey: 10, blue: 3, green: 0.5, kwh: 52, grid: 0.45, limit: 3.4, max: 24 };
  var M2_GRID = Math.round(M2.kwh * M2.grid * 10) / 10;
  var M2_BLUECUT = Math.round((1 - M2.blue / M2.grey) * 100);
  if (M2_GRID !== 23.4 || M2_BLUECUT !== 70 || !(M2.blue < M2.limit && M2.grey > M2.limit)) throw new Error('hgx-colours: data drifted');
  var pc2 = function (v) { return Math.round(v / M2.max * 1000) / 10; };
  var proc = function (id, x, tone, head, body) { return card(id, x, 10, 250, tone, '<div class="hd">' + head + '</div><div class="hgx-proc">' + body + '</div>', 96); };
  S.push(lesson({
    level: 'core', id: 'hgx-colours', title: '水素の色：グレー・ブルー・グリーン', pillar: '技術', file: 'colours.md',
    tag: '色が示すのは<b>水素のつくり方</b>です。大事な数値は <b>kg あたりの kg CO2e</b> です。',
    code: N2.code,
    html:
      proc('hgx-c2-grey', 10, 'gray', 'グレー · SMR', 'CH4 + H2O → H2 + CO2<br><span class="hgx-xs">CO2 は大気へ</span>') +
      proc('hgx-c2-blue', 275, 'blue', 'ブルー · SMR + CCS', 'CH4 + H2O → H2 + CO2<br><span class="hgx-xs">CO2 の大部分を回収・貯留</span>') +
      proc('hgx-c2-green', 540, 'green', 'グリーン · 水電解', 'H2O + 電力 → H2 + O2<br><span class="hgx-xs">' + fill('H2 1 kg あたり約 {k} kWh', { k: M2.kwh }) + '</span>') +
      card('hgx-c2-bars', 10, 124, 520, 'amber', '<div class="hd">H2 1 kg あたりの kg CO2e（例の値）</div>' +
        hrow('hgx-c2-r0', 'グレー', pc2(M2.grey), M2.grey, 'gray') +
        hrow('hgx-c2-r1', 'ブルー', pc2(M2.blue), M2.blue.toFixed(1), 'blue') +
        hrow('hgx-c2-r2', 'グリーン', pc2(M2.green), M2.green, 'green') +
        hrow('hgx-c2-r3', '系統電力で水電解', pc2(M2_GRID), M2_GRID, 'red') +
        '<div class="hgx-xs" id="hgx-c2-lim" style="margin-top:8px">' + fill('点線：「低炭素」の例としての上限 {l} kg', { l: M2.limit }) + '</div>' +
        '<span class="hgx-mark hidden" id="hgx-c2-mk" style="left:calc(188px + (100% - 272px) * ' + (M2.limit / M2.max).toFixed(4) + ');top:52px;height:140px"></span>') +
      card('hgx-c2-calc', 550, 124, 240, 'red', '<div class="hd">系統電力での水電解</div>' +
        field('hgx-c2-f0', 'kg あたりの電力', M2.kwh + ' kWh') +
        field('hgx-c2-f1', '系統の排出係数', M2.grid + ' kg/kWh') +
        field('hgx-c2-f2', 'kg あたり CO2e', M2_GRID + ' kg')) +
      box('hgx-c2-use', 550, 124, 240, '<span class="chip green big">H2 + O2 → H2O</span><div class="hgx-xs" style="margin-top:8px">使う時点では水と熱だけ。</div>') +
      box('hgx-c2-other', 550, 300, 240, '<span class="chip blue">ターコイズ：メタン熱分解、固体炭素</span> <span class="chip purple">ピンク：原子力</span>', 'hgx-chips') +
      moral('hgx-c2-moral', '水素は色ではなく kg あたり kg CO2e で判断'),
    vis: {
      'hgx-c2-use': [0, 0], 'hgx-c2-grey': 1, 'hgx-c2-bars': 1, 'hgx-c2-r0': 1, 'hgx-c2-blue': 2, 'hgx-c2-r1': 2, 'hgx-c2-green': 4, 'hgx-c2-r2': 4,
      'hgx-c2-calc': 5, 'hgx-c2-f0': 5, 'hgx-c2-f1': 5, 'hgx-c2-f2': 5, 'hgx-c2-r3': 5, 'hgx-c2-mk': 6, 'hgx-c2-lim': 6, 'hgx-c2-other': 7, 'hgx-c2-moral': 8
    },
    steps: [
      { line: N2.at('h', 'hw', 'use'), say: '水素はエネルギーの運び手です。燃やしても燃料電池で使っても、できるのは<b>水</b>だけで、使う時点で CO2 は出ません。' },
      { line: N2.at('make', 'hc', 'grey'), say: fill('つまり CO2 は<b>つくり方</b>から出ます。今の水素の大半は<b>グレー</b>で、天然ガス改質（SMR）により 1 kg あたり約 <b>{g} kg CO2e</b> です。', { g: M2.grey }) },
      { line: N2.at('blue'), say: fill('<b>ブルー</b>水素は同じ工程に<b>CO2 回収・貯留</b>を加えたものです。この例では {b} kg に下がり、約 {c}% 少なくなります。', { b: M2.blue.toFixed(1), c: M2_BLUECUT }) },
      { line: N2.at('leak'), say: 'ブルーはゼロではありません。回収設備は CO2 の大部分を回収しますが全部ではなく、ガス生産の上流での<b>メタン漏えい</b>も加わります。', run: function (a) { a.flash('hgx-c2-r1'); } },
      { line: N2.at('green'), say: fill('<b>グリーン</b>水素は再エネ電力を使い、<b>水電解装置</b>で水を分解します。1 kg あたり約 {k} kWh で、CO2e はほぼゼロです。', { k: M2.kwh }) },
      { line: N2.at('grid'), say: fill('同じ電解装置を化石燃料の多い系統で動かすと：{k} kWh × {f} kg = <b>1 kg あたり {g} kg CO2e</b>。グレーの2倍以上です。', { k: M2.kwh, f: M2.grid, g: M2_GRID }), wait: 4200 },
      { line: N2.at('hm', 'ci'), say: fill('だから今の政策は色ではなく<b>炭素強度の上限</b>を定めます。例の上限 {l} kg なら、ブルーとグリーンが合格です。', { l: M2.limit }), wait: 4000 },
      { line: N2.at('other'), say: 'ほかの色も耳にするでしょう。<b>ターコイズ</b>（メタンを水素と固体炭素に分解）と<b>ピンク</b>（原子力）です。' },
      { line: N2.at('hk', 'k'), say: '色は略称にすぎません。必ず数値を聞きましょう：サプライチェーン全体で測った<b>水素 1 kg あたりの kg CO2e</b> です。' }
    ]
  }));

  /* ======================= 3. The hydrogen value chain ======================= */
  var N3 = notes('hgx-value-chain', [
    ['h', '# 水素のバリューチェーン'],
    ['', ''],
    ['hc', '# つくる・運ぶ・ためる・使う'],
    ['make', '- 製造：水電解または改質'],
    ['conv', '- キャリアへ変換：水素はとても軽い'],
    ['car', '- キャリア：液化水素、アンモニア（NH3）、MCH'],
    ['move', '- 輸送：船、パイプライン、トラック'],
    ['store', '- 貯蔵：タンク、岩塩空洞'],
    ['back', '- 再変換：NH3 を分解、または MCH から H2 を取り出す'],
    ['use', '- 利用：精製、肥料、鉄鋼、発電、モビリティ'],
    ['', ''],
    ['hm', '# お金の流れ'],
    ['stack', '- 届いた時点のコスト = 全ステップの合計'],
    ['gap', '- グレー水素や化石燃料との価格差'],
    ['pay', '- プレミアムを払う買い手や政策支援で埋める'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 各ステップでコストが増える：最も安い kg はステップを省く']
  ]);
  /* example costs, ¥ per kg H2 delivered */
  var M3 = { steps: [['製造', 600, 'green'], ['変換', 150, 'blue'], ['海上輸送', 120, 'purple'], ['貯蔵', 40, 'gray'], ['再変換', 130, 'amber']], grey: 250 };
  var M3_TOT = M3.steps.reduce(function (s, x) { return s + x[1]; }, 0);
  var M3_GAP = M3_TOT - M3.grey;
  var M3_DIRECT = M3_TOT - M3.steps[4][1];
  if (M3_TOT !== 1040 || M3_GAP !== 790 || M3_DIRECT !== 910) throw new Error('hgx-value-chain: data drifted');
  var pc3 = function (v) { return Math.round(v / M3_TOT * 1000) / 10; };
  var chain3 = function (id, x, t, head, body) { return card(id, x, 10, 112, t, '<div class="hd">' + head + '</div><div class="hgx-xs">' + body + '</div>', 84); };
  var arr3 = function (id, x) { return box(id, x, 36, 21, '›', 'hgx-arrow'); };
  var cost3 = '';
  M3.steps.forEach(function (s, i) { cost3 += hrow('hgx-c3-r' + i, s[0], pc3(s[1]), '¥' + s[1], s[2]); });
  S.push(lesson({
    level: 'core', id: 'hgx-value-chain', title: '水素のバリューチェーン：つくる・運ぶ・ためる・使う', pillar: 'ビジネス', file: 'value-chain.md',
    tag: '水素は燃やすのは安く、届けるのが高い。<b>チェーンの各ステップでコストが増えます</b>。',
    code: N3.code,
    html:
      chain3('hgx-c3-d0', 10, 'green', '製造', '水電解または改質') + arr3('hgx-c3-a0', 122) +
      chain3('hgx-c3-d1', 143, 'blue', '変換', '高密度のキャリアへ') + arr3('hgx-c3-a1', 255) +
      chain3('hgx-c3-d2', 276, 'purple', '輸送', '船 · パイプライン · トラック') + arr3('hgx-c3-a2', 388) +
      chain3('hgx-c3-d3', 409, 'gray', '貯蔵', 'タンク · 岩塩空洞') + arr3('hgx-c3-a3', 521) +
      chain3('hgx-c3-d4', 542, 'amber', '再変換', '必要なら H2 に戻す') + arr3('hgx-c3-a4', 654) +
      chain3('hgx-c3-d5', 675, 'red', '利用', '産業 · 発電') +
      card('hgx-c3-car', 10, 112, 370, 'blue', '<div class="hd">キャリア</div>' +
        field('hgx-c3-k0', '液化水素', '−253 °C') +
        field('hgx-c3-k1', 'アンモニア NH3（H2 約18%）', '−33 °C') +
        field('hgx-c3-k2', 'MCH（H2 約6%）', '常温')) +
      card('hgx-c3-uses', 10, 262, 370, 'red', '<div class="hd">だれが使うか</div>' +
        '<div class="hgx-chips"><span class="chip gray">石油精製</span><span class="chip green">肥料</span><span class="chip blue">鉄鋼（直接還元）</span><span class="chip amber">発電の混焼</span><span class="chip purple">燃料電池トラック</span></div>') +
      card('hgx-c3-cost', 400, 112, 390, 'amber', '<div class="hd">届いた時点のコスト（H2 1 kg あたり円、例）</div>' + cost3 +
        field('hgx-c3-tot', '届いた時点', '¥' + fmt(M3_TOT)) +
        field('hgx-c3-grey', '国内のグレー水素', '¥' + M3.grey) +
        field('hgx-c3-gap', '価格差', '¥' + M3_GAP)) +
      box('hgx-c3-pay', 10, 262, 370, '<span class="chip blue">引取者：長期の購入契約を結ぶ</span> <span class="chip green">プレミアムを払う買い手：低炭素に対価</span> <span class="chip purple">政策支援：差額の一部を負担</span> <span class="chip amber">LCOH：水素の均等化製造原価</span>', 'hgx-chips') +
      moral('hgx-c3-moral', '各ステップでコストが増える：最も安い kg はステップを省く'),
    vis: {
      'hgx-c3-d0': 0, 'hgx-c3-a0': 1, 'hgx-c3-d1': 1, 'hgx-c3-car': 1, 'hgx-c3-k0': 1, 'hgx-c3-k1': 1, 'hgx-c3-k2': 1, 'hgx-c3-a1': 2, 'hgx-c3-d2': 2,
      'hgx-c3-a2': 3, 'hgx-c3-d3': 3, 'hgx-c3-a3': 4, 'hgx-c3-d4': 4, 'hgx-c3-a4': 4, 'hgx-c3-d5': 4, 'hgx-c3-uses': [4, 6],
      'hgx-c3-cost': 5, 'hgx-c3-r0': 5, 'hgx-c3-r1': 5, 'hgx-c3-r2': 5, 'hgx-c3-r3': 5, 'hgx-c3-r4': 5, 'hgx-c3-tot': 5,
      'hgx-c3-grey': 6, 'hgx-c3-gap': 6, 'hgx-c3-pay': 7, 'hgx-c3-moral': 8
    },
    steps: [
      { line: N3.at('h', 'hc', 'make'), say: 'チェーンは<b>製造</b>から始まります。電解装置や改質器が水素ガスをつくりますが、多くは需要地から遠く離れています。' },
      { line: N3.at('conv', 'car'), say: '水素は最も軽い気体なので、高密度の<b>キャリア</b>に変えます。−253 °C の液体、<b>アンモニア</b>、または常温で液体の <b>MCH</b> です。' },
      { line: N3.at('move'), say: '次に<b>輸送</b>します。国と国の間は船、地域内はパイプライン、近距離はトラックです。' },
      { line: N3.at('store'), say: '需要と供給は1時間ごとには一致しないので、<b>貯蔵</b>します。タンクや、地質が合えば大きな地下の岩塩空洞です。' },
      { line: N3.at('back', 'use'), say: '最後に水素へ<b>再変換</b>されることがあり、その後<b>利用</b>されます。製油所、肥料、鉄鋼、発電所、燃料電池トラックなどです。' },
      { line: N3.at('hm', 'stack'), say: fill('各ステップでコストが増えます。この例では製造 ¥{p} に、変換、輸送、貯蔵、再変換が加わり、届いた時点で <b>1 kg あたり ¥{t}</b> です。', { p: M3.steps[0][1], t: fmt(M3_TOT) }), wait: 4200 },
      { line: N3.at('gap'), say: fill('国内のグレー水素は約 ¥{g}。低炭素の 1 kg は <b>¥{d} 高い</b>のです。これが多くのプロジェクトを止める価格差です。', { g: M3.grey, d: M3_GAP }),
        run: function (a) { a.flash('hgx-c3-gap'); } },
      { line: N3.at('pay'), say: 'プロジェクトは、<b>引取者</b>との長期契約、プレミアムを払う買い手、差額の一部を負担する<b>政策支援</b>で価格差を埋めます。' },
      { line: N3.at('hk', 'k'), say: fill('アンモニアを分解せずそのまま使えば、ステップを1つ丸ごと省けます：¥{t} ではなく ¥{d}。<b>最も安い kg はステップを省きます。</b>', { d: M3_DIRECT, t: fmt(M3_TOT) }) }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hgx-pathways': {
      facts: [
        ['基準', '選んだ基準年の排出量。以後の年と同じ方法で測る'],
        ['削減（アベイトメント）', '排出を減らすあらゆる対策：省エネ、電化、燃料転換、回収'],
        ['残余排出', '実行可能な手段をすべて使った後に残る分。小さく、減らしにくい'],
        ['除去', '大気から取り除いて貯めた CO2：森林、土壌、貯留つき直接空気回収'],
        ['ネットゼロ', '排出から除去を引いてゼロ。多くは2050年まで'],
        ['中間目標', 'パスウェイが順調かを示すマイルストーン（多くは2030年）']
      ],
      pitfalls: [
        '削減の代わりに除去やオフセットから始める：クレジットは自社の排出を変えない。',
        '化石燃料の多い電力で電化する：効果が出るのは電力がクリーンになってから。',
        'マイルストーンのない2050年目標：この10年で何もしなくてよくなってしまう。',
        '後から基準年の算定方法を変え、進捗を実際よりよく見せる。'
      ],
      uses: [
        '年ごとのマイルストーンと手段ごとの予算をもつ、取締役会レベルのネットゼロ計画。',
        '1円あたりの削減トン数で、どの工場から脱炭素するかを選ぶ。',
        'サプライヤーに削減計画を求める大口顧客に回答する。'
      ],
      interview: [
        { q: 'なぜパスウェイではふつう省エネが最初なのですか？', a: '多くの場合いちばん安く、ときにはお金も節約でき、後の手段をすべて小さくするから。電化するエネルギー、買うクリーン電力、輸入する水素がどれも減る。' },
        { q: 'オフセットと除去の違いは何ですか？', a: 'オフセットは、ほかの場所で削減・除去された排出に対するクレジット。除去は物理的に CO2 を大気から取り除いて貯めること。ネットゼロ計画では除去を残余排出だけに使う。' }
      ]
    },
    'hgx-colours': {
      facts: [
        ['SMR', '水蒸気メタン改質：天然ガス + 水蒸気 → 水素 + CO2。現在の主な水素製造方法'],
        ['水電解装置', '電気で水を水素と酸素に分解する装置。アルカリ型、PEM 型、固体酸化物型などがある'],
        ['炭素強度', '定めた範囲（例：well-to-gate）での H2 1 kg あたりの kg CO2e'],
        ['回収率', 'プラントの CO2 のうち回収される割合。100% にはならない'],
        ['上流のメタン', 'ガスの生産・輸送中に漏れるメタン。強力な温室効果ガスで、ブルー水素は計上が必要'],
        ['ターコイズ / ピンク', 'メタン熱分解（副産物は固体炭素）/ 原子力電力での水電解']
      ],
      pitfalls: [
        '強度の数値なしに、色だけで水素を「クリーン」と呼ぶ。',
        '水電解は常にグリーンだと思い込む：系統電力ではグレーより悪くなることがある。',
        'ブルー水素で回収設備だけを数え、上流のメタンを忘れる。',
        '範囲の違う数値を比べる（well-to-gate と gate-to-gate）。'
      ],
      uses: [
        '購入契約の前に、サプライヤーの水素証明書を確認する。',
        '電解装置の立地を決める：顧客の近くだけでなく、安い再エネ電力の近くに。',
        '水素を使ってつくった製品の炭素強度を報告する。'
      ],
      interview: [
        { q: 'なぜ水電解の水素がグレーより悪くなることがあるのですか？', a: '電解装置は 1 kg に約 50～55 kWh を使う。0.45 kg CO2/kWh の系統なら 1 kg あたり 23 kg CO2 を超え、典型的なグレーの2倍以上になる。' },
        { q: '契約では色の代わりに何を使うべきですか？', a: '範囲を明確にした実測の炭素強度と、第三者が確認した証明書を、合意した上限と照らして使う。' }
      ]
    },
    'hgx-value-chain': {
      facts: [
        ['キャリア', '輸送のために水素を高密度で保つ形態：液化水素、アンモニア、MCH、圧縮ガス'],
        ['液化水素', '−253 °C に冷却。高密度だが、冷やし続けるのに費用がかかり、一部は蒸発する'],
        ['アンモニア（NH3）', '−33 °C で液体、重量で約18%が水素。そのまま燃やすことも、分解して H2 に戻すこともできる'],
        ['MCH', 'メチルシクロヘキサン：トルエンに水素を結合させたもの。常温で液体、重量で H2 約6%'],
        ['LCOH', '水素の均等化製造原価：生涯の全コスト ÷ 生産した全 kg'],
        ['引取者（オフテイカー）', '長期契約を結ぶ買い手。銀行はその契約を裏づけに融資する']
      ],
      pitfalls: [
        '製造コストだけを示し、変換、輸送、再変換を忘れる。',
        'エネルギー損失を忘れる：変換のたびに運ぶエネルギーの一部が使われる。',
        '引取契約なしに供給設備をつくる：どの銀行も融資しない。',
        '使い手がアンモニアを直接燃やせるのに、水素へ再変換する。'
      ],
      uses: [
        '輸入ルート（液化水素・アンモニア・MCH）を、届いた時点の kg あたりコストで比べる。',
        '鉄鋼や化学プラント向けの長期水素供給契約の価格を決める。',
        '水素プロジェクトの開始に政策支援が必要な理由を取締役会に説明する。'
      ],
      interview: [
        { q: 'なぜアンモニアはキャリアとして魅力的なのですか？', a: '高密度で、−33 °C という穏やかな温度で液体になり、すでに安全ルールのもとで世界中を輸送されている。発電所や肥料など一部の使い手は分解せずそのまま使える。' },
        { q: '「価格差」とは何で、どう埋めますか？', a: '低炭素水素の届いた時点のコストと、置き換える化石燃料との差。プレミアムを払う買い手、長期の引取契約、差額の一部を払う政策支援で埋める。' }
      ]
    }
  });
})();
