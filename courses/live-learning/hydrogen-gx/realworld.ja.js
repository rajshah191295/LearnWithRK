/* Hydrogen & Decarbonisation track: Real world (level 'pro'). A client project (a glass furnace switching
 * part of its gas to hydrogen), the Japan GX and hydrogen market, and a supplier's 30% cut planned with a
 * marginal abatement cost curve (MACC).
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their lines by key (N.at('key')).
 * Every step paints its full end state (lesson() shows exactly the items whose step range covers the step,
 * and each step's run() sets every changing value). Every number on stage comes from the fixed data at the
 * top of each lesson, and a check throws if it drifts. Japan policy facts are stated as of 2026; companies,
 * people and project figures are fictional examples. Every class and id starts with hgx- (realworld.css). */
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
    var V = o.vis || {}, ids = Object.keys(V), E = o.each;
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
          if (E) E(a, k);
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis; delete o.each;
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

  /* ======================= 10. Client case: a furnace switches to hydrogen ======================= */
  var N10 = notes('hgx-furnace-case', [
    ['h', '# クライアント事例：炉を水素に切り替える'],
    ['ex', 'クライアント：Seto Glassworks（例）、ガラス溶解炉1基'],
    ['', ''],
    ['hb', '# 依頼内容と基準排出量'],
    ['ask', '- 自動車メーカーの顧客が2030年までに CO2 −30% を要求'],
    ['base', '- ガス 200,000 GJ × 0.05 t/GJ = 年 10,000 t'],
    ['', ''],
    ['ho', '# 選択肢の絞り込み'],
    ['opt', '- 電気溶融：補助のみ。CCS：規模が小さすぎ。H2 混焼：実施'],
    ['', ''],
    ['hp', '# フェーズ1の設計'],
    ['p1', '- 熱の30%を水素で = 60,000 GJ = H2 500 t'],
    ['cut', '- CO2 削減：年 3,000 t = 求められた30%'],
    ['', ''],
    ['hc', '# 事業性'],
    ['cost', '- 追加の燃料費 年 ¥210M = 1トンあたり ¥70,000'],
    ['gap', '- 排出枠 ¥12M + 支援 ¥150M + プレミアム ¥36M'],
    ['net', '- 正味の費用 年 ¥12M = 1トンあたり ¥4,000'],
    ['', ''],
    ['hr', '# 計画とリスク'],
    ['plan', '- バーナー試験、供給契約、許可、ガラスの試験'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 技術ではなく、差額の埋め方を売る']
  ]);
  /* heat in GJ, factor t CO2/GJ ×100, gas ¥/GJ, hydrogen ¥/kg and GJ/kg ×1000, money in ¥ million */
  var M10 = { heat: 200000, f100: 5, ask: 30, share: 30, gas: 1500, h2kg: 600, gjkg1000: 120, cprice: 4000, sup: 2500, prem: 36 };
  var M10_BASE = M10.heat * M10.f100 / 100;
  var M10_GJ = M10.heat * M10.share / 100;
  var M10_KG = M10_GJ * 1000 / M10.gjkg1000;
  var M10_H2GJ = M10.h2kg * 1000 / M10.gjkg1000;
  var M10_CUT = M10_GJ * M10.f100 / 100;
  var M10_CUTP = Math.round(M10_CUT / M10_BASE * 100);
  var M10_EXTRA = (M10_H2GJ - M10.gas) * M10_GJ / 1e6;
  var M10_PERT = M10_EXTRA * 1e6 / M10_CUT;
  var M10_ALW = M10_CUT * M10.cprice / 1e6;
  var M10_SUP = M10.sup * M10_GJ / 1e6;
  var M10_NET = M10_EXTRA - M10_ALW - M10_SUP - M10.prem;
  var M10_NETT = M10_NET * 1e6 / M10_CUT;
  if (M10_BASE !== 10000 || M10_GJ !== 60000 || M10_KG !== 500000 || M10_H2GJ !== 5000 || M10_CUT !== 3000 || M10_CUTP !== 30 ||
    M10_EXTRA !== 210 || M10_PERT !== 70000 || M10_ALW !== 12 || M10_SUP !== 150 || M10_NET !== 12 || M10_NETT !== 4000) throw new Error('hgx-furnace-case: data drifted');
  /* waterfall: [label, from, to, tone] in ¥M */
  var W10 = [['追加燃料費', 0, M10_EXTRA, 'red'], ['排出枠', M10_EXTRA - M10_ALW, M10_EXTRA, 'green'], ['支援', M10_EXTRA - M10_ALW - M10_SUP, M10_EXTRA - M10_ALW, 'green'],
    ['プレミアム', M10_NET, M10_NET + M10.prem, 'green'], ['正味', 0, M10_NET, 'amber']];
  var W10_V = ['¥' + M10_EXTRA + 'M', '−¥' + M10_ALW + 'M', '−¥' + M10_SUP + 'M', '−¥' + M10.prem + 'M', '¥' + M10_NET + 'M'];
  var C10 = { x0: 18, bw: 62, gap: 24, base: 156, k: 0.62 };
  var wf10 = W10.map(function (w, i) {
    var x = C10.x0 + i * (C10.bw + C10.gap), y = C10.base - w[2] * C10.k, h = Math.max(2, (w[2] - w[1]) * C10.k);
    return '<g id="hgx-r1-w' + i + '" class="hidden"><rect class="hgx-bar hgx-b-' + w[3] + '" x="' + x + '" y="' + y + '" width="' + C10.bw + '" height="' + h + '"/>' +
      '<text class="hgx-val" x="' + (x + C10.bw / 2) + '" y="' + (y - 6) + '" text-anchor="middle">' + W10_V[i] + '</text>' +
      '<text class="hgx-lbl" x="' + (x + C10.bw / 2) + '" y="' + (C10.base + 17) + '" text-anchor="middle">' + w[0] + '</text></g>';
  }).join('');
  var ex10 = function (a, html) { a.text('hgx-r1-ex', html); };
  S.push(lesson({
    level: 'pro', id: 'hgx-furnace-case', title: 'クライアント事例：ガラス溶解炉を水素に切り替える', pillar: 'クライアント案件', file: 'furnace-case.md',
    tag: '実際のプロジェクトは<b>依頼 → 基準排出量 → 選択肢 → 設計 → 事業性</b>という流れで、難しいのはコストの差を埋めることです。',
    code: N10.code,
    html:
      card('hgx-r1-cl', 10, 10, 300, 'gray', '<div class="hd">Seto Glassworks（例）</div>' +
        field('hgx-r1-c0', '顧客の要求', fill('2030年までに CO2 −{p}%', { p: M10.ask })) +
        field('hgx-r1-c1', '炉の熱（ガス）', fmt(M10.heat) + ' GJ') +
        field('hgx-r1-c2', 'ガスの係数（例）', (M10.f100 / 100) + ' t / GJ') +
        field('hgx-r1-c3', '基準', fmt(M10_BASE) + ' t CO2')) +
      card('hgx-r1-ex', 330, 10, 460, 'blue', '', 96) +
      card('hgx-r1-opt', 330, 114, 460, 'purple', '<div class="hd">選択肢の絞り込み</div>' +
        field('hgx-r1-o0', '電気溶融', '補助のみ') +
        field('hgx-r1-o1', 'CO2 回収', '拠点が小さすぎる') +
        field('hgx-r1-o2', '水素混焼', '実施：フェーズ1')) +
      card('hgx-r1-ph', 10, 196, 300, 'green', '<div class="hd">フェーズ1の設計</div>' +
        field('hgx-r1-p0', '水素による熱', M10.share + '%') +
        field('hgx-r1-p1', 'つまり', fmt(M10_GJ) + ' GJ') +
        field('hgx-r1-p2', '必要な水素', fmt(M10_KG / 1000) + ' t／年') +
        field('hgx-r1-p3', 'CO2 削減', fmt(M10_CUT) + ' t (−' + M10_CUTP + '%)')) +
      card('hgx-r1-wf', 330, 114, 460, 'amber', '<div class="hd">事業性（年間・百万円）</div>' +
        '<svg class="hgx-svg" width="436" height="178" viewBox="0 0 436 178" aria-hidden="true">' +
        '<line class="hgx-axis" x1="8" y1="' + C10.base + '" x2="436" y2="' + C10.base + '"/>' + wf10 + '</svg>') +
      moral('hgx-r1-moral', '技術ではなく、差額の埋め方を売る'),
    vis: {
      'hgx-r1-ex': [0, 7], 'hgx-r1-cl': 0, 'hgx-r1-c0': 0, 'hgx-r1-c1': 1, 'hgx-r1-c2': 1, 'hgx-r1-c3': 1, 'hgx-r1-opt': [2, 4], 'hgx-r1-o0': 2, 'hgx-r1-o1': 2, 'hgx-r1-o2': 2,
      'hgx-r1-ph': 3, 'hgx-r1-p0': 3, 'hgx-r1-p1': 3, 'hgx-r1-p2': 3, 'hgx-r1-p3': 4,
      'hgx-r1-wf': 5, 'hgx-r1-w0': 5, 'hgx-r1-w1': 6, 'hgx-r1-w2': 6, 'hgx-r1-w3': 6, 'hgx-r1-w4': 6, 'hgx-r1-moral': 8
    },
    steps: [
      { line: N10.at('h', 'ex', 'hb', 'ask'), say: fill('あなたのクライアント <b>Seto Glassworks</b> は自動車メーカーにガラスを納めています。顧客は<b>2030年までに CO2 −{p}%</b> を求めており、できなければ取引先を替えるかもしれません。', { p: M10.ask }),
        run: function (a) { ex10(a, '<div class="hd">依頼内容</div>1週目：目標、範囲（炉1基、Scope 1）、意思決定者を合意する。明確な依頼内容がプロジェクトのぶれを防ぐ。'); } },
      { line: N10.at('base'), say: fill('まず<b>基準排出量</b>です。炉は年 {h} GJ のガスを燃やします。× 1 GJ あたり {f} t CO2 = 年 <b>{b} t</b>。', { h: fmt(M10.heat), f: M10.f100 / 100, b: fmt(M10_BASE) }),
        run: function (a) { ex10(a, '<div class="hd">基準排出量</div>ガスの請求書とメーターデータから、後で削減を証明するときと同じ方法でつくる。'); } },
      { line: N10.at('ho', 'opt'), say: '次に<b>選択肢を絞り込みます</b>。ガラスは非常に高温で溶かすので、電気は補助にしか使えず、CO2 回収は1拠点には大きすぎます。そこで<b>水素混焼</b>を進めます。',
        run: function (a) { ex10(a, '<div class="hd">選択肢</div>省エネ（排熱回収、制御の改善）は前のフェーズで済んでいるので、チームは燃料に目を向ける。'); }, wait: 4400 },
      { line: N10.at('hp', 'p1'), say: fill('フェーズ1では熱の <b>{s}%</b> を水素でまかないます：{g} GJ。1 kg あたり 0.12 GJ なので、年 <b>{t} t の水素</b>が必要です。', { s: M10.share, g: fmt(M10_GJ), t: fmt(M10_KG / 1000) }),
        run: function (a) { ex10(a, '<div class="hd">設計</div>混焼なので炉はガスも燃やし続け、水素の供給が止まってもガスに戻せる。'); } },
      { line: N10.at('cut'), say: fill('低炭素水素が {g} GJ のガスに代わり、CO2 は年 <b>{c} t</b> 減ります。顧客が求めた <b>{p}%</b> ちょうどです。', { g: fmt(M10_GJ), c: fmt(M10_CUT), p: M10_CUTP }),
        run: function (a) { ex10(a, '<div class="hd">削減量</div>ここでは水素をほぼゼロとして数える。供給契約で炭素強度の証明書により証明する必要がある。'); a.flash('hgx-r1-p3'); } },
      { line: N10.at('hc', 'cost'), say: fill('次はお金です。1 kg ¥{h} の水素は 1 GJ あたり ¥{gj}、ガスは ¥{g}。追加費用は<b>年 ¥{e}M</b>、削減1トンあたり ¥{t} です。', { h: M10.h2kg, gj: fmt(M10_H2GJ), g: fmt(M10.gas), e: M10_EXTRA, t: fmt(M10_PERT) }),
        run: function (a) { ex10(a, '<div class="hd">差額</div>' + fill('(¥{h} − ¥{g}) × {q} GJ = 年 ¥{e} 百万。これだけでは、どの取締役会も承認しない。', { h: fmt(M10_H2GJ), g: fmt(M10.gas), q: fmt(M10_GJ), e: M10_EXTRA })); }, wait: 4400 },
      { line: N10.at('gap', 'net'), say: fill('チームは差を埋めます：回避した排出枠 ¥{a}M、価格差の<b>支援</b> ¥{s}M、顧客の<b>プレミアム</b> ¥{p}M。正味 <b>¥{n}M</b>、1トンあたり ¥{t} です。', { a: M10_ALW, s: M10_SUP, p: M10.prem, n: M10_NET, t: fmt(M10_NETT) }),
        run: function (a) { ex10(a, '<div class="hd">差額を埋める</div>' + fill('¥{e}M − ¥{a}M − ¥{s}M − ¥{p}M = 年 ¥{n}M。パイロットとして承認できる小ささ。', { e: M10_EXTRA, a: M10_ALW, s: M10_SUP, p: M10.prem, n: M10_NET })); a.flash('hgx-r1-w4'); }, wait: 4600 },
      { line: N10.at('hr', 'plan'), say: '取締役会への計画：炉1基での<b>バーナー試験</b>、長期の<b>供給契約</b>、安全面の<b>許可</b>、そしてガラスの品質が変わらないことの試験です。',
        run: function (a) { ex10(a, '<div class="hd">計画とリスク</div>水素の炎は熱の伝わり方が違い、水蒸気も増えるので、本格利用の前にガラスの品質を試験する。'); } },
      { line: N10.at('hk', 'k'), say: '技術は簡単な部分でした。プロジェクトが成功したのは<b>差額の埋め方を売った</b>からです：だれが追加費用を払い、なぜ各者が合意するのか。' }
    ]
  }));

  /* ======================= 11. Japan's GX and hydrogen market ======================= */
  var N11 = notes('hgx-japan-gx', [
    ['h', '# 日本：GX と水素の市場'],
    ['', ''],
    ['hc', '# 出発点'],
    ['imp', '- 日本はエネルギーの大半を輸入'],
    ['nz', '- 2020年：2050年のネットゼロを宣言'],
    ['tg', '- FY2013 比の目標：FY2030 −46%、FY2035 −60%、FY2040 −73%'],
    ['', ''],
    ['hg', '# GX 政策'],
    ['act', '- 2023年 GX 推進法：¥20兆の移行債'],
    ['inv', '- 目標：官民で ¥150兆超の投資'],
    ['ets', '- GX-ETS：GX リーグ、FY2026 から大規模排出者に義務化'],
    ['lev', '- FY2028 から化石燃料の輸入者に賦課金'],
    ['auc', '- FY2033 から電力に有償オークション'],
    ['', ''],
    ['hh', '# 水素'],
    ['str', '- 2023年の戦略：3 Mt（2030）、12 Mt（2040）、20 Mt（2050）'],
    ['law', '- 2024年 水素社会推進法：15年間の価格差支援'],
    ['', ''],
    ['hm', '# 市場'],
    ['mk', '- 臨海の産業拠点、輸入キャリア、明確な買い手'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 政策が価格シグナルを決め、プロジェクトは支援に続く']
  ]);
  /* [year, label, step it appears] */
  var T11 = [[2020, 'ネットゼロ宣言', 0], [2023, 'GX 推進法', 2], [2024, '水素社会推進法', 6], [2026, 'GX-ETS 義務化', 3], [2028, '炭素賦課金', 4],
    [2030, '−46%', 1], [2033, '電力オークション', 4], [2035, '−60%', 1], [2040, '−73%', 1], [2050, 'ネットゼロ', 0]];
  var M11 = { cut: [[2030, 46], [2035, 60], [2040, 73]], h2: [[2030, 3], [2040, 12], [2050, 20]], bonds: 20, invest: 150, years: 15 };
  if (T11.length !== 10 || M11.cut.map(function (c) { return c[1]; }).join() !== '46,60,73' || M11.h2.map(function (c) { return c[1]; }).join() !== '3,12,20' ||
    M11.h2[2][1] / M11.h2[0][1] < 6) throw new Error('hgx-japan-gx: data drifted');
  var tl11 = T11.map(function (t, i) {
    var x = 10 + i * 78;
    return I('hgx-r2-t' + i, x, 14, '<span class="hgx-r2-dot"></span><b class="hgx-r2-yr">' + t[0] + '</b><span class="hgx-r2-lb">' + t[1] + '</span>', { w: 76, cls: 'hgx-r2-ms hidden' });
  }).join('');
  var cutRows = M11.cut.map(function (c, i) { return hrow('hgx-r2-e' + i, 'FY' + c[0], c[1], '−' + c[1] + '%', 'green'); }).join('');
  var h2Rows = M11.h2.map(function (c, i) { return hrow('hgx-r2-y' + i, String(c[0]), c[1] / M11.h2[2][1] * 100, c[1] + ' Mt', 'blue'); }).join('');
  var vis11 = { 'hgx-r2-line': 0, 'hgx-r2-cut': 1, 'hgx-r2-e0': 1, 'hgx-r2-e1': 1, 'hgx-r2-e2': 1, 'hgx-r2-money': 2, 'hgx-r2-m0': 2, 'hgx-r2-m1': 2,
    'hgx-r2-h2': 5, 'hgx-r2-y0': 5, 'hgx-r2-y1': 5, 'hgx-r2-y2': 5, 'hgx-r2-m2': 6, 'hgx-r2-mkt': 7, 'hgx-r2-moral': 8 };
  T11.forEach(function (t, i) { vis11['hgx-r2-t' + i] = t[2]; });
  var hot11 = function (a, k) { T11.forEach(function (t, i) { if (t[2] === k) a.add('hgx-r2-t' + i, 'hgx-r2-hot'); else a.rm('hgx-r2-t' + i, 'hgx-r2-hot'); }); };
  S.push(lesson({
    level: 'pro', id: 'hgx-japan-gx', title: '日本の GX と水素の市場', pillar: '日本市場', file: 'japan-gx.md',
    tag: '日本の GX 政策は<b>炭素価格を段階的に</b>つくり、<b>水素のコスト差</b>の一部を払います。そこからプロジェクトが始まります。',
    code: N11.code,
    html:
      box('hgx-r2-line', 10, 22, 780, '', 'hgx-r2-rail') + tl11 +
      card('hgx-r2-cut', 10, 124, 380, 'green', '<div class="hd">FY2013 比の削減（国の目標）</div>' + cutRows) +
      card('hgx-r2-h2', 410, 124, 380, 'blue', '<div class="hd">水素の供給目標（アンモニア含む、年間）</div>' +
        h2Rows) +
      card('hgx-r2-money', 10, 262, 380, 'amber', '<div class="hd">GX を支えるお金</div>' +
        field('hgx-r2-m0', 'GX 移行債', fill('¥{b}兆', { b: M11.bonds })) +
        field('hgx-r2-m1', '投資目標（10年）', fill('¥{v}兆超', { v: M11.invest })) +
        field('hgx-r2-m2', '水素の価格差支援', fill('{y}年間', { y: M11.years }))) +
      card('hgx-r2-mkt', 410, 262, 380, 'purple', '<div class="hd">市場はどこにあるか</div><div class="hgx-chips">' +
        '<span class="chip gray">臨海コンビナート</span><span class="chip amber">発電：アンモニア混焼</span><span class="chip blue">鉄鋼と化学</span>' +
        '<span class="chip green">輸入：アンモニア、液化水素、MCH</span></div>') +
      moral('hgx-r2-moral', '政策が価格シグナルを決め、プロジェクトは支援に続く'),
    vis: vis11,
    each: hot11,
    steps: [
      { line: N11.at('h', 'hc', 'imp', 'nz'), say: '日本は<b>エネルギーの大半を輸入</b>しており、その多くは化石燃料です。2020年には<b>2050年のネットゼロ</b>を宣言しました。GX のすべてはこの2つの事実から始まります。' },
      { line: N11.at('tg'), say: fill('FY2013 比の国の目標：FY2030 に <b>−{a}%</b>、FY2035 に <b>−{b}%</b>、FY2040 に <b>−{c}%</b>。', { a: M11.cut[0][1], b: M11.cut[1][1], c: M11.cut[2][1] }) },
      { line: N11.at('hg', 'act', 'inv'), say: fill('2023年の <b>GX 推進法</b>で約 <b>¥{b}兆</b>の GX 移行債がつくられ、10年間で官民 ¥{v}兆超の投資を呼び込むことを目指しています。', { b: M11.bonds, v: M11.invest }), wait: 4400 },
      { line: N11.at('ets'), say: 'カーボンプライシングは段階的に導入されます。<b>GX-ETS</b> は GX リーグの自主的な制度として始まり、FY2026 から大規模排出者に義務化されます。' },
      { line: N11.at('lev', 'auc'), say: '続いて FY2028 から化石燃料の輸入者への<b>炭素賦課金</b>、FY2033 から電力会社向けの有償<b>排出枠オークション</b>が始まります。価格シグナルは時間とともに強まります。', wait: 4200 },
      { line: N11.at('hh', 'str'), say: fill('2023年の水素戦略は、水素（アンモニアを含む）を2030年に年約 <b>{a} Mt</b>、2040年に {b} Mt、2050年に <b>{c} Mt</b> とすることを目指しています。', { a: M11.h2[0][1], b: M11.h2[1][1], c: M11.h2[2][1] }) },
      { line: N11.at('law'), say: fill('2024年の<b>水素社会推進法</b>は、低炭素水素と置き換える燃料との価格差の一部を <b>{y}年間</b>支払い、拠点整備も支援します。', { y: M11.years }), wait: 4200 },
      { line: N11.at('hm', 'mk'), say: '市場は<b>臨海コンビナート</b>にあります。アンモニアを混焼する発電所、鉄鋼、化学、製油所で、<b>輸入キャリア</b>が供給します。' },
      { line: N11.at('hk', 'k'), say: '日本のコンサルタントにとっては、政策を追うことが大切です。炭素価格と支援制度が、<b>どのプロジェクトがいつ採算に乗るか</b>を決めます。' }
    ]
  }));

  /* ======================= 12. A supplier's 30% cut with a MACC ======================= */
  var N12 = notes('hgx-macc', [
    ['h', '# 実務：MACC でサプライヤーが30%削減'],
    ['ex', 'Kaga Precision（例）：自動車部品、Scope 1+2 で 5,000 t'],
    ['', ''],
    ['hb', '# 要求'],
    ['ask', '- 自動車メーカーの顧客：2030年までに −30% = 1,500 t'],
    ['', ''],
    ['hm', '# MACC'],
    ['ax', '- 棒の幅 = 削減トン数、高さ = 1トンあたり費用'],
    ['led', '- LED と制御：200 t、−¥5,000/t（お金が浮く）'],
    ['air', '- エア漏れ修理：300 t、−¥2,000/t'],
    ['pv', '- 太陽光 PPA：600 t、¥1,000/t'],
    ['fur', '- 電気炉：400 t、¥8,000/t：目標達成'],
    ['h2', '- 水素バーナー：300 t、¥70,000/t：後で'],
    ['', ''],
    ['hc', '# 事業性'],
    ['sum', '- −¥1.0M − ¥0.6M + ¥0.6M + ¥3.2M = 年 ¥2.2M'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 安いトンから先に。すぐできる対策が残りを賄う']
  ]);
  /* [name, tonnes a year, ¥ per tonne, tone] */
  var R12 = [['LED と制御', 200, -5000, 'green'], ['エア漏れ修理', 300, -2000, 'green'], ['太陽光 PPA', 600, 1000, 'blue'], ['電気炉', 400, 8000, 'amber'], ['水素バーナー', 300, 70000, 'red']];
  var M12 = { base: 5000, pct: 30 };
  var M12_T = M12.base * M12.pct / 100;
  var M12_CUM = []; R12.reduce(function (s, r) { s += r[1]; M12_CUM.push(s); return s; }, 0);
  var M12_COST = R12.map(function (r) { return r[1] * r[2] / 1e6; });
  var M12_SUM = Math.round((M12_COST[0] + M12_COST[1] + M12_COST[2] + M12_COST[3]) * 10) / 10;
  if (M12_T !== 1500 || M12_CUM[3] !== 1500 || M12_CUM[4] !== 1800 || M12_COST.join() !== '-1,-0.6,0.6,3.2,21' || M12_SUM !== 2.2) throw new Error('hgx-macc: data drifted');
  var C12 = { x0: 60, sx: 0.38, axis: 170, k: 0.009, cap: 150 };
  var macc12 = '', xx = C12.x0;
  R12.forEach(function (r, i) {
    var w = r[1] * C12.sx, h = Math.min(Math.abs(r[2]) * C12.k, C12.cap), y = r[2] >= 0 ? C12.axis - h : C12.axis;
    var cx = xx + w / 2, neg = r[2] < 0, clip = Math.abs(r[2]) * C12.k > C12.cap;
    macc12 += '<g id="hgx-r3-b' + i + '" class="hidden"><rect class="hgx-bar hgx-b-' + r[3] + '" x="' + xx + '" y="' + y + '" width="' + (w - 2) + '" height="' + h + '"/>' +
      '<text class="hgx-val" x="' + cx + '" y="' + (neg ? y + h + 15 : y - 6) + '" text-anchor="middle">' + (neg ? '−¥' : '¥') + fmt(Math.abs(r[2])) + (clip ? ' ↑' : '') + '</text>' +
      '<text class="hgx-lbl" x="' + cx + '" y="' + (neg ? C12.axis - 8 : C12.axis + 16) + '" text-anchor="middle">' + r[0] + '</text></g>';
    xx += w;
  });
  var tx12 = C12.x0 + M12_T * C12.sx;
  var res12 = function (a, k) {
    var n = Math.max(0, Math.min(k - 1, 5)), cum = n ? M12_CUM[Math.min(n, 4) - 1] : 0;
    var cost = 0; for (var i = 0; i < Math.min(n, 4); i++) cost += M12_COST[i];
    cost = Math.round(cost * 10) / 10;
    var html = k === 0 ? fill('現在の Scope 1+2：{b} t。顧客の要求：2030年までに −{p}% = {t} t の削減。', { b: fmt(M12.base), p: M12.pct, t: fmt(M12_T) }) :
      k === 1 ? '各棒が1つの対策。幅が広いほど多く削減し、線より下の棒はお金が浮く。' :
      k === 6 ? fill('水素バーナー：さらに {t} t、1トン ¥{c}（年 ¥{m}M）。−{p}% には不要。', { t: R12[4][1], c: fmt(R12[4][2]), m: M12_COST[4], p: M12.pct }) :
      fill('ここまでの削減：{t} t のうち {c} t · 年間費用 ¥{m}M', { c: fmt(cum), t: fmt(M12_T), m: cost });
    a.text('hgx-r3-resv', html);
    a.rm('hgx-r3-tl', 'hgx-r3-met'); if (k >= 5) a.add('hgx-r3-tl', 'hgx-r3-met');
  };
  S.push(lesson({
    level: 'pro', id: 'hgx-macc', title: '実務：MACC でサプライヤーが30%削減する', pillar: 'トレードオフ', file: 'macc.md',
    tag: '<b>限界削減費用曲線（MACC）</b>は対策を1トンあたりの費用順に並べるので、<b>いちばん安いトンから</b>買えます。',
    code: N12.code,
    html:
      card('hgx-r3-ch', 10, 10, 780, 'gray', '<div class="hd">Kaga Precision · 1トンあたり費用順の対策（例）</div>' +
        '<svg class="hgx-svg" width="756" height="250" viewBox="0 0 756 250" aria-hidden="true">' +
        '<g id="hgx-r3-ax" class="hidden"><line class="hgx-axis" x1="' + C12.x0 + '" y1="' + C12.axis + '" x2="752" y2="' + C12.axis + '"/>' +
        '<line class="hgx-axis" x1="' + C12.x0 + '" y1="14" x2="' + C12.x0 + '" y2="236"/>' +
        '<text class="hgx-tick" x="' + (C12.x0 - 6) + '" y="24" text-anchor="end">¥/t</text>' +
        '<text class="hgx-tick" x="' + (C12.x0 - 6) + '" y="' + (C12.axis + 4) + '" text-anchor="end">0</text>' +
        '<text class="hgx-tick" x="752" y="' + (C12.axis + 66) + '" text-anchor="end">年間の CO2 削減量（t）→</text></g>' +
        macc12 +
        '<g id="hgx-r3-tl" class="hidden"><line class="hgx-line" x1="' + tx12 + '" y1="10" x2="' + tx12 + '" y2="240"/>' +
        '<text class="hgx-tick" x="' + (tx12 - 6) + '" y="16" text-anchor="end">' + fill('目標 {t} t', { t: fmt(M12_T) }) + '</text></g></svg>') +
      card('hgx-r3-res', 10, 312, 780, 'blue', '<div class="hd">Kaga Precision</div><div class="hgx-ex" id="hgx-r3-resv"></div>') +
      moral('hgx-r3-moral', '安いトンから先に。すぐできる対策が残りを賄う'),
    vis: { 'hgx-r3-ch': 0, 'hgx-r3-res': [0, 7], 'hgx-r3-ax': 1, 'hgx-r3-tl': 1, 'hgx-r3-b0': 2, 'hgx-r3-b1': 3, 'hgx-r3-b2': 4, 'hgx-r3-b3': 5, 'hgx-r3-b4': 6, 'hgx-r3-moral': 8 },
    each: res12,
    steps: [
      { line: N12.at('h', 'ex', 'hb', 'ask'), say: fill('<b>Kaga Precision</b> は自動車部品をつくり、年 {b} t（Scope 1+2）を排出しています。最大の顧客が<b>2030年までに −{p}%</b> を求めています：{t} t の削減です。', { b: fmt(M12.base), p: M12.pct, t: fmt(M12_T) }) },
      { line: N12.at('hm', 'ax'), say: 'チームは<b>MACC</b>（限界削減費用曲線）をつくります。各棒が1つの対策で、<b>幅</b>が削減トン数、<b>高さ</b>が1トンあたりの費用です。' },
      { line: N12.at('led'), say: fill('まず <b>LED 照明と制御</b>：{t} t、1トン −¥{c}。線より下は<b>お金が浮く</b>という意味です。', { t: R12[0][1], c: fmt(-R12[0][2]) }) },
      { line: N12.at('air'), say: fill('<b>圧縮空気の漏れ修理</b>：{t} t、−¥{c}。地味でも速く、利益が出ます。いつも最初に確認しましょう。', { t: R12[1][1], c: fmt(-R12[1][2]) }) },
      { line: N12.at('pv'), say: fill('<b>太陽光の電力購入契約（PPA）</b>で Scope 2 を {t} t、1トン ¥{c} で削減します。これで {g} t のうち {s} t です。', { t: R12[2][1], c: fmt(R12[2][2]), s: fmt(M12_CUM[2]), g: fmt(M12_T) }) },
      { line: N12.at('fur'), say: fill('クリーン電力で動く<b>電気式の熱処理炉</b>：{t} t、¥{c}。合計 {s} t で<b>目標達成</b>です。', { t: R12[3][1], c: fmt(R12[3][2]), s: fmt(M12_CUM[3]) }),
        run: function (a) { a.flash('hgx-r3-tl'); } },
      { line: N12.at('h2'), say: fill('<b>水素バーナー</b>ならさらに {t} t 削減できますが、1トン ¥{c} です。目標線の先にあるので、2030年以降の深い削減のためにとっておきます。', { t: R12[4][1], c: fmt(R12[4][2]) }), wait: 4200 },
      { line: N12.at('hc', 'sum'), say: fill('{t} t の費用：−¥{a}M − ¥{b}M + ¥{c}M + ¥{d}M = <b>年 ¥{s}M</b>。2つのすぐできる対策が、太陽光と炉の費用の大半を賄います。', { t: fmt(M12_T), a: -M12_COST[0], b: -M12_COST[1], c: M12_COST[2], d: M12_COST[3], s: M12_SUM }), wait: 4400 },
      { line: N12.at('hk', 'k'), say: '取締役会には1枚の絵を：<b>安いトンから先に</b>、目標線、そして次のより難しいトンにかかる費用です。' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hgx-furnace-case': {
      facts: [
        ['燃料転換', '化石燃料を、全部または混焼で、より低炭素な燃料に置き換えること'],
        ['混焼', '水素と天然ガスを一緒に燃やすこと。ガスを代替として残せる'],
        ['低位発熱量（LHV）', '1 kg あたりの使える熱。水素は 1 kg あたり約 0.12 GJ'],
        ['削減費用', '追加費用 ÷ CO2 削減トン数。まったく違う対策を比べられる'],
        ['価格差支援', '低炭素燃料と化石燃料の価格差の一部を払う公的資金'],
        ['グリーンプレミアム', '顧客が低炭素の製品に払う上乗せ価格']
      ],
      pitfalls: [
        '基準排出量と顧客の本当の要求を合意する前に、技術を売り込む。',
        '供給契約に証明書がないのに、水素をゼロカーボンとして数える。',
        '製品の品質を無視する：新しい炎で炉のガラスの加熱のされ方が変わることがある。',
        'まだだれも署名していない支援やプレミアムを前提にする。'
      ],
      uses: [
        '顧客から脱炭素を迫られている製造業へのコンサルティング提案。',
        'コスト差の各部分をだれが払うかを示す取締役会資料。',
        '全面転換の前にパイロットを計画する。'
      ],
      interview: [
        { q: '大きなコスト差があるプロジェクトをどう提示しますか？', a: '差をはっきり示し、それを埋める方法（回避した炭素コスト、支援、顧客のプレミアム）をそれぞれの確実性とともに示し、1トンあたりの正味費用を出す。本格投資の前にリスクを下げるパイロットを提案する。' },
        { q: 'なぜ 100% 水素ではなく混焼から始めるのですか？', a: '混焼なら供給が止まってもガスに戻せ、バーナーや許可の変更が小さく、さらに進む前に製品の品質を試せる。' }
      ]
    },
    'hgx-japan-gx': {
      facts: [
        ['GX（グリーントランスフォーメーション）', '産業を成長させながら排出を減らす日本の政策。2023年から具体化'],
        ['GX 推進法（2023）', 'GX 移行債とカーボンプライシングの計画をつくった法律'],
        ['GX リーグ', '目標を掲げ、最初の自主的な GX-ETS に参加した企業の集まり'],
        ['GX-ETS', '日本の排出量取引制度。FY2026 から大規模排出者に義務化'],
        ['水素社会推進法（2024）', '低炭素の水素とアンモニアを、15年間の価格差支援と拠点整備の支援で後押しする'],
        ['水素基本戦略（2023年改定）', 'アンモニアを含む水素を2030年に年約 3 Mt、2040年に 12 Mt、2050年に 20 Mt とすることを目指す']
      ],
      pitfalls: [
        '2050年の目標を遠い先と考える：カーボンプライシングの段階はこの10年で来る。',
        'どの支援制度で差額を賄うかわからないまま、水素プロジェクトを計画する。',
        '国内生産で需要をまかなえると考える：供給の多くは輸入が見込まれている。',
        '政策の詳細を記憶で引用する：経済産業省や内閣官房の最新資料を確認する。'
      ],
      uses: [
        '海外の顧客に、GX 政策が日本の工場にどう影響するかを説明する。',
        'GX-ETS と炭素賦課金に合わせて脱炭素投資の時期を決める。',
        '輸入ターミナルのある臨海コンビナートの近くに立地を選ぶ。'
      ],
      interview: [
        { q: '日本はどのように炭素に価格をつけていますか？', a: '段階的に：GX-ETS（GX リーグで自主的に始まり、FY2026 から大規模排出者に義務化）、FY2028 からの化石燃料輸入者への賦課金、FY2033 からの電力向け有償排出枠オークション。' },
        { q: '日本がアンモニアや水素キャリアに関心をもつのはなぜですか？', a: '日本はエネルギーの大半を輸入し、安い再エネに使える土地も限られる。そのため発電、鉄鋼、化学向けの低炭素水素の多くを、アンモニアなどのキャリアで輸入すると見込んでいる。' }
      ]
    },
    'hgx-macc': {
      facts: [
        ['MACC', '限界削減費用曲線：対策を1トンあたり費用順に並べ、幅を削減トン数にしたもの'],
        ['マイナスの費用', 'LED 照明のように、生涯で費用より多くのお金を節約する対策'],
        ['1トンあたり費用', '年間費用（設備費を寿命で割った額 + 運転費 − 節約額）÷ 年間の削減トン数'],
        ['PPA', '電力購入契約：プロジェクトから電力（多くは再エネ）を買う長期契約'],
        ['サプライヤーエンゲージメント', '顧客がサプライヤーに排出削減を求めること。サプライヤーの排出は顧客の Scope 3 だから'],
        ['削減目標', '基準年から、期限までに減らすトン数']
      ],
      pitfalls: [
        '重なり合う対策を単純に足す：省エネの後は、太陽光 PPA でまかなう kWh が減る。',
        'MACC を固定のものと読む：費用はエネルギー価格や炭素価格で変わる。',
        '安くて地味な対策を、面白くないからと飛ばす。',
        'だれが、いつ、どの予算で動くかを示さず、曲線だけを取締役会に見せる。'
      ],
      uses: [
        '顧客の脱炭素要求に、費用つきの計画で答える。',
        'ネットゼロのロードマップで投資の順番を決める。',
        '水素のような高い対策がなぜ後回しなのかを示す。'
      ],
      interview: [
        { q: 'MACC の限界は何ですか？', a: '対策同士の相互作用が見えず、1組の価格前提しか使わず、人手や時期などの実務上の制約を無視する。選択肢の順番づけに使い、その後まとめて確認する。' },
        { q: 'なぜマイナスの費用になる対策があるのですか？', a: '生涯のエネルギー節約額がかかる費用より大きいので、CO2 を減らしながらお金も浮く。LED 照明や圧縮空気の漏れ修理がその例。' }
      ]
    }
  });
})();
