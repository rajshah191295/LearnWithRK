/* Renewable Energy track: Foundations (level 'core'). How a plant makes money, solar and wind basics,
 * MW versus MWh and the capacity factor.
 * Stage is 800 x 450 px. The right panel is a NOTES panel: each note line has a fixed key, and steps find
 * their lines by key (N.at('key')), so the Japanese text never breaks the lookup.
 * Every step paints its full end state: lesson() shows exactly the items whose [from, to] step range covers
 * the step and hides the rest, then the step's own run() sets every changing value. So a deep link lands on
 * the same picture as playback. Every number on stage comes from the fixed data at the top of each lesson,
 * and a check throws if it drifts. Every class and id starts with rnw- (CSS: core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var JA = !!(window.RK && RK.lang === 'ja');
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (m) { return JA ? (m >= 100 ? +(m / 100).toFixed(2) + '億円' : fmt(Math.round(m * 100)) + '万円') : '¥' + fmt(m) + 'M'; };
  var kwh = function (p) { return JA ? p + '円/kWh' : '¥' + p + '/kWh'; };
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
  var field = function (id, label, val) { return '<div class="field rnw-fd hidden" id="' + id + '"><i>' + label + '</i><b id="' + id + 'v">' + val + '</b></div>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];

  /* ======================= 1. How a plant makes money ======================= */
  var N1 = notes('rnw-money', [
    ['h', '# 再エネ発電所の稼ぎ方'],
    ['ex', '例：Hikari Solar Park、40 MW'],
    ['', ''],
    ['hv', '# バリューチェーン'],
    ['dev', '- 開発：用地、許認可、系統連系'],
    ['fin', '- 資金調達：投資家の出資 + 銀行融資'],
    ['bld', '- 建設：EPC事業者が建設'],
    ['op', '- 運転：20年以上のO&M'],
    ['sell', '- 販売：すべてのMWhを買い手へ'],
    ['', ''],
    ['hm', '# お金の流れ'],
    ['capex', '- 設備投資 (capex)：最初に大きな費用'],
    ['opex', '- 運転維持費 (opex)：毎年小さな費用'],
    ['fuel', '- 燃料は無料：太陽と風'],
    ['rev', '- 収入 = 販売MWh × 価格'],
    ['pay', '- 投資回収：累積キャッシュがプラスになる時点'],
    ['', ''],
    ['ht', '# 用語'],
    ['ipp', '- IPP：独立系発電事業者'],
    ['off', '- オフテイカー：電力の買い手'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 一度建てれば、数十年MWhごとに稼ぐ']
  ]);
  var M1 = { mw: 40, cf: 0.15, hours: 8760, price: 14, capex: 6400, opex: 160, life: 20 }; /* money in ¥M, price ¥/kWh */
  var M1_MWH = Math.round(M1.mw * M1.hours * M1.cf);
  var M1_REV = M1_MWH * M1.price / 1000;                 /* MWh × 1,000 kWh × ¥ / 1,000,000 = ¥M */
  var M1_NET = M1_REV - M1.opex;
  var M1_CUM = [];
  for (var y1 = 0; y1 <= M1.life; y1++) M1_CUM.push(-M1.capex + y1 * M1_NET);
  var M1_PAY = M1_CUM.findIndex(function (c) { return c >= 0; });
  if (M1_MWH !== 52560 || Math.round(M1_REV) !== 736 || Math.round(M1_NET) !== 576 || M1_PAY !== 12) throw new Error('rnw-money: data drifted');
  var C1 = { x0: 18, dx: 20, bw: 13, zero: 90, k: 76 / M1.capex };
  var m1Bars = M1_CUM.map(function (c, y) {
    var h = Math.max(2, Math.abs(c) * C1.k), x = C1.x0 + y * C1.dx;
    return '<rect id="rnw-c1-b' + y + '" class="rnw-bar ' + (c < 0 ? 'rnw-neg' : 'rnw-pos') + ' hidden" x="' + x + '" y="' + (c < 0 ? C1.zero : C1.zero - h) + '" width="' + C1.bw + '" height="' + h + '"/>';
  }).join('');
  var m1Ticks = [0, 5, 10, 15, 20].map(function (y) {
    return '<text class="rnw-tick" x="' + (C1.x0 + y * C1.dx + C1.bw / 2) + '" y="180" text-anchor="middle">' + y + '</text>';
  }).join('');
  var m1PayX = C1.x0 + M1_PAY * C1.dx + C1.bw / 2;
  var V1 = {
    'rnw-c1-d0': 0, 'rnw-c1-a0': 1, 'rnw-c1-d1': 1, 'rnw-c1-a1': 2, 'rnw-c1-d2': 2, 'rnw-c1-a2': 3, 'rnw-c1-d3': 3, 'rnw-c1-a3': 4, 'rnw-c1-d4': 4,
    'rnw-c1-money': 1, 'rnw-c1-f0': 1, 'rnw-c1-f1': 3, 'rnw-c1-f2': 4, 'rnw-c1-f3': 4, 'rnw-c1-f4': 4, 'rnw-c1-f5': 5,
    'rnw-c1-chart': 6, 'rnw-c1-pay': 6, 'rnw-c1-terms': 7, 'rnw-c1-moral': 8
  };
  M1_CUM.forEach(function (c, y) { V1['rnw-c1-b' + y] = 6; });
  var chain = function (id, x, t, head, body) { return card(id, x, 10, 136, t, '<div class="hd">' + head + '</div><div class="rnw-sm">' + body + '</div>', 80); };
  var arrow = function (id, x) { return box(id, x, 36, 20, '›', 'rnw-arrow'); };
  S.push(lesson({
    level: 'core', id: 'rnw-money', title: '再エネ発電所の稼ぎ方', pillar: 'ビジネス', file: 'plant-money.md',
    tag: '一度建てたら、数十年<b>すべてのMWhを売る</b>。太陽光発電所のバリューチェーンとキャッシュカーブです。',
    code: N1.code,
    html:
      chain('rnw-c1-d0', 10, 'gray', '開発', '用地 · 許認可 · 系統連系') + arrow('rnw-c1-a0', 148) +
      chain('rnw-c1-d1', 168, 'blue', '資金調達', '出資 + 銀行融資') + arrow('rnw-c1-a1', 306) +
      chain('rnw-c1-d2', 326, 'amber', '建設', 'EPC事業者、約1年') + arrow('rnw-c1-a2', 464) +
      chain('rnw-c1-d3', 484, 'purple', '運転', 'O&amp;M 20年以上') + arrow('rnw-c1-a3', 622) +
      chain('rnw-c1-d4', 642, 'green', '販売', '全MWhを買い手へ') +
      card('rnw-c1-money', 10, 104, 300, 'gray', '<div class="hd">Hikari Solar Park · 40 MW</div>' +
        field('rnw-c1-f0', '設備投資（建設）', yen(M1.capex)) +
        field('rnw-c1-f1', '年間opex', yen(M1.opex)) +
        field('rnw-c1-f2', '年間発電量', fmt(M1_MWH) + ' MWh') +
        field('rnw-c1-f3', '価格', kwh(M1.price)) +
        field('rnw-c1-f4', '年間収入', yen(Math.round(M1_REV))) +
        field('rnw-c1-f5', '年間純キャッシュ', yen(Math.round(M1_NET)))) +
      card('rnw-c1-chart', 330, 104, 460, 'green', '<div class="hd">累積キャッシュ（0〜20年目）</div>' +
        '<svg class="rnw-svg" width="432" height="184" viewBox="0 0 432 184" aria-hidden="true">' +
        '<line class="rnw-axis" x1="8" y1="' + C1.zero + '" x2="428" y2="' + C1.zero + '"/>' + m1Bars + m1Ticks +
        '<g id="rnw-c1-pay" class="hidden"><line class="rnw-mark" x1="' + m1PayX + '" y1="6" x2="' + m1PayX + '" y2="168"/></g></svg>' +
        '<div class="rnw-note" style="left:' + (m1PayX - 150) + 'px">' + fill('回収 ▸ {y}年目', { y: M1_PAY }) + '</div>') +
      box('rnw-c1-terms', 10, 350, 780, '<span class="chip blue">IPP：発電所を所有・運営</span> <span class="chip green">オフテイカー：電力を購入</span> <span class="chip amber">Capex · Opex</span>', 'rnw-chips') +
      moral('rnw-c1-moral', '一度建てれば、数十年MWhごとに稼ぐ'),
    vis: V1,
    steps: [
      { line: N1.at('h', 'ex', 'hv', 'dev'), say: '40 MWの発電所<b>Hikari Solar Park</b>を見てみましょう。どのプロジェクトも<b>開発</b>から始まります。用地、許認可、系統連系です。' },
      { line: N1.at('fin', 'capex'), say: fill('建設には最初に約<b>{c}</b>かかります（設備投資）。投資家が出資し、残りを銀行が融資します。', { c: yen(M1.capex) }) },
      { line: N1.at('bld'), say: '<b>EPC事業者</b>（設計・調達・建設）が、通常約1年で発電所を建設します。' },
      { line: N1.at('op', 'opex'), say: fill('その後、<b>O&amp;M</b>（運転・保守）が20年以上運営します。運転維持費は小さく、年間約{o}です。', { o: yen(M1.opex) }) },
      { line: N1.at('sell', 'rev'), say: fill('収入は<b>すべてのMWhの販売</b>から得ます。年間{e} MWh × {p} = <b>{r}</b>です。', { e: fmt(M1_MWH), p: kwh(M1.price), r: yen(Math.round(M1_REV)) }) },
      { line: N1.at('fuel'), say: fill('太陽と風はタダなので、運転維持費を引いて<b>年間約{n}</b>が建設費の回収に回ります。', { n: yen(Math.round(M1_NET)) }) },
      { line: N1.at('pay'), say: fill('累積キャッシュは大きな赤字から始まり、毎年増えていきます。<b>{y}年目</b>にプラスに転じます。これが投資回収の時点です。', { y: M1_PAY }), wait: 4200 },
      { line: N1.at('ht', 'ipp', 'off'), say: 'よく聞く2つの用語：<b>IPP</b>（独立系発電事業者）が発電所を所有し、<b>オフテイカー</b>がその電力を買います。' },
      { line: N1.at('hk', 'k'), say: '再エネは<b>一度払えば数十年稼げる</b>事業です。MWhあたりの価格と供給するMWhがすべてを決めます。' }
    ]
  }));

  /* ======================= 2. Solar: from sunlight to the grid ======================= */
  var N2 = notes('rnw-solar', [
    ['h', '# 太陽光発電：日光から系統へ'],
    ['', ''],
    ['hc', '# 流れ'],
    ['pv', '- 太陽電池モジュール：光 → 直流電力'],
    ['inv', '- パワコン：DC → AC、最適動作点を探す'],
    ['tx', '- 変圧器：電圧を上げる'],
    ['grid', '- メーターと系統連系'],
    ['', ''],
    ['hs', '# 設計規模'],
    ['mwp', '- モジュールはMWp (DCピーク)、パワコンはMW (AC)'],
    ['ratio', '- DC/AC比が1超：パワコンよりパネルが多い'],
    ['', ''],
    ['hd', '# 晴れた日'],
    ['bell', '- 出力は太陽に沿う：釣鐘型の曲線'],
    ['clip', '- パワコン上限を超える分はクリッピング'],
    ['worth', '- クリッピング損失は小さく、一日を通して発電量が増える'],
    ['', ''],
    ['hl', '# 出力を下げる要因'],
    ['loss', '- 熱、汚れ、影、雲'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- MWpで設計、MWhで販売、上限はパワコン']
  ]);
  var M2 = { dcmw: 50, acmw: 40, start: 5, dc: [0, 4, 12, 21, 30, 37, 43, 45, 43, 37, 30, 21, 12, 4, 0] }; /* MW each hour from 5:00 */
  var M2_DC = M2.dc.reduce(function (s, v) { return s + v; }, 0);
  var M2_CLIP = M2.dc.reduce(function (s, v) { return s + Math.max(0, v - M2.acmw); }, 0);
  var M2_AC = M2_DC - M2_CLIP;
  var M2_PCT = Math.round(M2_CLIP / M2_DC * 1000) / 10;
  var M2_RATIO = M2.dcmw / M2.acmw;
  if (M2_DC !== 339 || M2_CLIP !== 11 || M2_AC !== 328 || M2_PCT !== 3.2 || M2_RATIO !== 1.25) throw new Error('rnw-solar: data drifted');
  var C2 = { x0: 26, dx: 29, bw: 21, base: 186, k: 3.6 };
  var m2Bars = M2.dc.map(function (v, i) {
    var x = C2.x0 + i * C2.dx, ok = Math.min(v, M2.acmw), over = v - ok;
    return '<rect class="rnw-bar rnw-sun" x="' + x + '" y="' + (C2.base - ok * C2.k) + '" width="' + C2.bw + '" height="' + (ok * C2.k) + '"/>' +
      (over > 0 ? '<rect class="rnw-bar rnw-over" x="' + x + '" y="' + (C2.base - v * C2.k) + '" width="' + C2.bw + '" height="' + (over * C2.k) + '"/>' : '');
  }).join('');
  var m2Ticks = [6, 9, 12, 15, 18].map(function (h) {
    return '<text class="rnw-tick" x="' + (C2.x0 + (h - M2.start) * C2.dx + C2.bw / 2) + '" y="204" text-anchor="middle">' + h + ':00</text>';
  }).join('');
  var m2Lim = C2.base - M2.acmw * C2.k;
  S.push(lesson({
    level: 'core', id: 'rnw-solar', title: '太陽光発電：太陽光から系統へ', pillar: '技術', file: 'solar.md',
    tag: 'モジュールが<b>DC</b>をつくり、パワコンが<b>AC</b>に変え、最も明るい時間帯にはパワコンがピークを<b>クリッピング</b>します。',
    code: N2.code,
    html:
      box('rnw-c2-sun', 22, 22, 96, '<div class="rnw-sunball"></div><small>日光</small>', 'rnw-sunbox') +
      card('rnw-c2-pv', 140, 20, 140, 'amber', '<div class="hd">太陽電池モジュール</div><div class="rnw-sm">光 → <b>DC</b><br>50 MWp</div>') +
      box('rnw-c2-a1', 286, 46, 30, '›', 'rnw-arrow') +
      card('rnw-c2-inv', 316, 20, 140, 'blue', '<div class="hd">パワコン</div><div class="rnw-sm">DC → <b>AC</b><br>上限 40 MW</div>') +
      box('rnw-c2-a2', 462, 46, 30, '›', 'rnw-arrow') +
      card('rnw-c2-tx', 492, 20, 140, 'purple', '<div class="hd">変圧器</div><div class="rnw-sm">昇圧</div>') +
      box('rnw-c2-a3', 638, 46, 30, '›', 'rnw-arrow') +
      card('rnw-c2-grid', 668, 20, 112, 'green', '<div class="hd">系統</div><div class="rnw-sm">メーター経由</div>') +
      card('rnw-c2-chart', 20, 128, 500, 'amber', '<div class="hd">晴れた日：毎時のMW</div>' +
        '<svg class="rnw-svg" width="472" height="212" viewBox="0 0 472 212" aria-hidden="true">' +
        '<line class="rnw-axis" x1="14" y1="' + C2.base + '" x2="468" y2="' + C2.base + '"/>' + m2Bars + m2Ticks +
        '<g id="rnw-c2-lim" class="hidden"><line class="rnw-mark rnw-red" x1="14" y1="' + m2Lim + '" x2="468" y2="' + m2Lim + '"/></g></svg>' +
        '<div class="rnw-note rnw-red" id="rnw-c2-limt" style="right:12px;top:' + (m2Lim + 10) + 'px">パワコン上限 40 MW</div>') +
      card('rnw-c2-size', 540, 128, 240, 'blue', '<div class="hd">設計規模と発電量</div>' +
        field('rnw-c2-f0', 'DC / AC', M2.dcmw + ' MWp / ' + M2.acmw + ' MW') +
        field('rnw-c2-f1', 'DC/AC比', M2_RATIO) +
        field('rnw-c2-f2', 'クリッピング', M2_CLIP + ' MWh (' + M2_PCT + '%)') +
        field('rnw-c2-f3', '系統へ', M2_AC + ' MWh')) +
      box('rnw-c2-loss', 540, 304, 240, '<span class="chip red">高温</span> <span class="chip amber">汚れ</span> <span class="chip gray">影</span> <span class="chip blue">雲</span>', 'rnw-chips') +
      moral('rnw-c2-moral', 'MWpで設計、MWhで販売、上限はパワコン'),
    vis: {
      'rnw-c2-sun': 0, 'rnw-c2-pv': 0, 'rnw-c2-a1': 1, 'rnw-c2-inv': 1, 'rnw-c2-a2': 2, 'rnw-c2-tx': 2, 'rnw-c2-a3': 2, 'rnw-c2-grid': 2,
      'rnw-c2-size': 3, 'rnw-c2-f0': 3, 'rnw-c2-f1': 3, 'rnw-c2-chart': 4, 'rnw-c2-lim': 5, 'rnw-c2-limt': 5,
      'rnw-c2-f2': 6, 'rnw-c2-f3': 6, 'rnw-c2-loss': 7, 'rnw-c2-moral': 8
    },
    steps: [
      { line: N2.at('h', 'hc', 'pv'), say: '<b>太陽電池モジュール</b>は太陽光を<b>直流</b> (DC) に変えます。パネルに当たる光が多いほど電力も増えます。' },
      { line: N2.at('inv'), say: '系統は交流で動くため、<b>パワコン</b>がDCをACに変換します。パネルの最適な動作点も探します。' },
      { line: N2.at('tx', 'grid'), say: '<b>変圧器</b>が電圧を上げ、電力は発電所のメーターを通って系統へ流れます。' },
      { line: N2.at('hs', 'mwp', 'ratio'), say: fill('パネルは<b>MWp</b> (DCピーク)、パワコンは<b>MW</b> (AC) で表します。ここでは50 MWpを40 MWにつなぎ、DC/AC比は<b>{r}</b>です。', { r: M2_RATIO }) },
      { line: N2.at('hd', 'bell'), say: '晴れた日の出力は<b>釣鐘</b>のように上下します。夜明けはゼロ、正午ごろに最大、夕暮れに再びゼロです。', run: function (a) { a.rm('rnw-c2-chart', 'rnw-clipon'); } },
      { line: N2.at('clip'), say: 'パワコンは40 MWを超えて流せません。それを超える分は<b>クリッピング</b>され、晴天日の正午に失われます。', run: function (a) { a.add('rnw-c2-chart', 'rnw-clipon'); } },
      { line: N2.at('worth'), say: fill('クリッピングの損失は{d} MWh中{c} MWh (<b>{p}%</b>) です。それでも得です。追加パネルが毎朝夕の出力を増やします。', { c: M2_CLIP, d: M2_DC, p: M2_PCT }), run: function (a) { a.add('rnw-c2-chart', 'rnw-clipon'); }, wait: 4200 },
      { line: N2.at('hl', 'loss'), say: '実際の出力はさらに下がります。<b>熱</b>でパネル効率が落ち、汚れ・影・雲が光を遮ります。', run: function (a) { a.add('rnw-c2-chart', 'rnw-clipon'); } },
      { line: N2.at('hk', 'k'), say: '太陽光の出力は太陽に沿います。<b>MWpで設計、MWhで販売</b>、上限はパワコンです。', run: function (a) { a.add('rnw-c2-chart', 'rnw-clipon'); } }
    ]
  }));

  /* ======================= 3. Wind: the power curve ======================= */
  var N3 = notes('rnw-wind', [
    ['h', '# 風力発電：パワーカーブ'],
    ['', ''],
    ['hp', '# 風が持つ電力'],
    ['sweep', '- ロータが大きな円の空気を受ける'],
    ['cube', '- 電力は風速の3乗で増える'],
    ['betz', '- ベッツ限界：取り出せるのは最大59.3%'],
    ['', ''],
    ['hc', '# パワーカーブ (風車1基)'],
    ['cin', '- カットイン (3 m/s) 未満：出力なし'],
    ['rise', '- その後、出力は急上昇'],
    ['rated', '- 定格風速 (12 m/s)：フル出力4 MW'],
    ['cout', '- カットアウト (25 m/s) 超：安全のため停止'],
    ['', ''],
    ['hs', '# 立地が決め手'],
    ['site', '- ハブ高さ、安定した風、洋上の立地'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 風の小さな変化 = MWhの大きな変化']
  ]);
  var M3 = { cin: 3, vr: 12, cout: 25, rated: 4 };
  var pw = function (v) { return v < M3.cin || v >= M3.cout ? 0 : v >= M3.vr ? M3.rated : M3.rated * (v * v * v - 27) / (M3.vr * M3.vr * M3.vr - 27); };
  var M3_P6 = Math.round(pw(6) * 100) / 100, M3_CUBE = Math.pow(10 / 5, 3);
  if (M3_P6 !== 0.44 || M3_CUBE !== 8 || pw(12) !== 4 || pw(25) !== 0) throw new Error('rnw-wind: data drifted');
  var C3 = { x0: 40, kx: 15, base: 214, ky: 44 };
  var cx = function (v) { return C3.x0 + v * C3.kx; }, cy = function (p) { return C3.base - p * C3.ky; };
  var seg = function (id, v0, v1) {
    var d = '';
    for (var v = v0; v <= v1 + 1e-9; v += 0.25) d += (d ? ' L' : 'M') + cx(v).toFixed(1) + ' ' + cy(pw(Math.min(v, v1 - 1e-6))).toFixed(1);
    return '<path id="' + id + '" class="rnw-ln hidden" pathLength="1" d="' + d + '"/>';
  };
  var m3Ticks = [0, 3, 6, 12, 25].map(function (v) { return '<text class="rnw-tick" x="' + cx(v) + '" y="232" text-anchor="middle">' + v + '</text>'; }).join('') +
    [0, 2, 4].map(function (p) { return '<text class="rnw-tick" x="30" y="' + (cy(p) + 4) + '" text-anchor="end">' + p + '</text>'; }).join('');
  var dotAt = function (a, v) { a.css('rnw-c3-dot', 'transform', 'translate(' + cx(v) + 'px,' + cy(pw(v)) + 'px)'); };
  var spin = function (a, c) { a.rm('rnw-c3-turb', 'rnw-stop rnw-slow rnw-fast'); a.add('rnw-c3-turb', c); };
  var TURB = '<svg class="rnw-turb" viewBox="0 0 200 230" aria-hidden="true">' +
    '<path class="rnw-tower" d="M96 80 L104 80 L110 226 L90 226 Z"/>' +
    '<g class="rnw-rotor"><path class="rnw-blade" d="M100 80 L94 6 Q100 0 104 8 Z"/><path class="rnw-blade" d="M100 80 L94 6 Q100 0 104 8 Z" transform="rotate(120 100 80)"/>' +
    '<path class="rnw-blade" d="M100 80 L94 6 Q100 0 104 8 Z" transform="rotate(240 100 80)"/></g><circle class="rnw-hub" cx="100" cy="80" r="7"/>' +
    '<circle id="rnw-c3-sweep" class="rnw-sweep hidden" cx="100" cy="80" r="76"/></svg>';
  S.push(lesson({
    level: 'core', id: 'rnw-wind', title: '風力発電：パワーカーブ', pillar: '技術', file: 'wind.md',
    tag: '風車の出力は<b>パワーカーブ</b>に従います。カットイン未満はゼロ、急上昇、平らな頂上、嵐では停止です。',
    code: N3.code,
    html:
      I('rnw-c3-turb', 40, 14, TURB + '<small class="rnw-cap">4 MW風車</small>', { w: 200, cls: 'rnw-turbbox hidden' }) +
      card('rnw-c3-cube', 20, 246, 250, 'blue', '<div class="hd">電力 ∝ 風速³</div>' +
        field('rnw-c3-q0', '5 m/s', '1×') + field('rnw-c3-q1', '10 m/s', M3_CUBE + '×')) +
      box('rnw-c3-betz', 20, 358, 250, '<span class="chip purple">ベッツ限界 59.3%</span>', 'rnw-chips') +
      card('rnw-c3-chart', 296, 14, 484, 'green', '<div class="hd">パワーカーブ：MW と風速 (m/s)</div>' +
        '<svg class="rnw-svg" width="456" height="240" viewBox="0 0 456 240" aria-hidden="true">' +
        '<line class="rnw-axis" x1="' + C3.x0 + '" y1="' + C3.base + '" x2="440" y2="' + C3.base + '"/><line class="rnw-axis" x1="' + C3.x0 + '" y1="20" x2="' + C3.x0 + '" y2="' + C3.base + '"/>' +
        m3Ticks + seg('rnw-c3-s0', 0, M3.cin) + seg('rnw-c3-s1', M3.cin, M3.vr) + seg('rnw-c3-s2', M3.vr, M3.cout) +
        '<path id="rnw-c3-s3" class="rnw-ln rnw-redln hidden" pathLength="1" d="M' + cx(M3.cout) + ' ' + cy(M3.rated) + ' L' + cx(M3.cout) + ' ' + C3.base + ' L' + cx(26) + ' ' + C3.base + '"/>' +
        '<circle id="rnw-c3-dot" class="rnw-dot hidden" r="7" cx="0" cy="0"/></svg>' +
        '<div class="rnw-readout" id="rnw-c3-read"></div>') +
      box('rnw-c3-site', 296, 318, 484, '<span class="chip gray">cut-in ' + M3.cin + ' m/s</span> <span class="chip green">定格 ' + M3.vr + ' m/s</span> <span class="chip red">カットアウト ' + M3.cout + ' m/s</span> <span class="chip blue">洋上：風が安定</span>', 'rnw-chips') +
      moral('rnw-c3-moral', '風の小さな変化はMWhの大きな変化'),
    vis: {
      'rnw-c3-turb': 0, 'rnw-c3-sweep': 0, 'rnw-c3-cube': 1, 'rnw-c3-betz': 2, 'rnw-c3-chart': 3, 'rnw-c3-s0': 3, 'rnw-c3-dot': 3,
      'rnw-c3-s1': 4, 'rnw-c3-s2': 5, 'rnw-c3-s3': 6, 'rnw-c3-site': 7, 'rnw-c3-moral': 8, 'rnw-c3-q0': 1, 'rnw-c3-q1': 1
    },
    steps: [
      { line: N3.at('h', 'hp', 'sweep'), say: '風車のブレードは大きな円の空気を受けます。そこを通る風はエネルギーを運び、ロータがその一部を捉えます。', run: function (a) { spin(a, 'rnw-slow'); } },
      { line: N3.at('cube'), say: fill('風の持つ電力は風速の<b>3乗</b>で増えます。風速が2倍なら電力は<b>{x}倍</b>です。', { x: M3_CUBE }), run: function (a) { spin(a, 'rnw-fast'); } },
      { line: N3.at('betz'), say: 'すべてを捉えられるロータはありません。<b>ベッツ限界</b>は59.3%です。最高性能の実機でも約45〜50%です。', run: function (a) { spin(a, 'rnw-fast'); } },
      { line: N3.at('hc', 'cin'), say: fill('<b>パワーカーブ</b>は風速と出力の関係を示します。<b>カットイン</b>風速{c} m/s未満では発電しません。', { c: M3.cin }), run: function (a) {
        spin(a, 'rnw-stop'); dotAt(a, 2); a.text('rnw-c3-read', '2 m/s → 0 MW');
      } },
      { line: N3.at('rise'), say: fill('カットインを超えると出力は急上昇します。6 m/sでは、この{r} MW風車は<b>{p} MW</b>しか出しません。', { r: M3.rated, p: M3_P6 }), run: function (a) {
        spin(a, 'rnw-slow'); dotAt(a, 6); a.text('rnw-c3-read', '6 m/s → ' + M3_P6 + ' MW');
      } },
      { line: N3.at('rated'), say: fill('<b>定格風速</b>{v} m/sでフル出力{r} MWに達します。さらに強い風では、ブレードの角度を変えて (ピッチ制御) 余分な風を逃がします。', { v: M3.vr, r: M3.rated }), run: function (a) {
        spin(a, 'rnw-fast'); dotAt(a, 12); a.text('rnw-c3-read', '12 m/s → ' + M3.rated + ' MW');
      } },
      { line: N3.at('cout'), say: fill('嵐で<b>{c} m/s</b>を超えると、自らを守るため停止し、風から向きをそらします。', { c: M3.cout }), run: function (a) {
        spin(a, 'rnw-stop'); dotAt(a, M3.cout); a.text('rnw-c3-read', M3.cout + ' m/s → 0 MW');
      } },
      { line: N3.at('hs', 'site'), say: 'だから立地が最も重要です。ハブ高さ、安定した風、そして風がより強く滑らかな<b>洋上</b>の立地です。', run: function (a) {
        spin(a, 'rnw-fast'); dotAt(a, 12); a.text('rnw-c3-read', '12 m/s → ' + M3.rated + ' MW');
      } },
      { line: N3.at('hk', 'k'), say: '風力の出力は<b>風速の3乗</b>で振れます。風の小さな変化がMWhの大きな変化になります。', run: function (a) {
        spin(a, 'rnw-fast'); dotAt(a, 12); a.text('rnw-c3-read', '12 m/s → ' + M3.rated + ' MW');
      } }
    ]
  }));

  /* ======================= 4. MW, MWh and capacity factor ======================= */
  var N4 = notes('rnw-capacity-factor', [
    ['h', '# MW、MWhと設備利用率'],
    ['', ''],
    ['hu', '# 2つの単位'],
    ['mw', '- MW = 電力、速さのような「率」'],
    ['mwh', '- MWh = 電力量、距離のような「量」'],
    ['ex', '- 40 MWで3時間 = 120 MWh'],
    ['', ''],
    ['hy', '# 1年'],
    ['yr', '- 8,760時間'],
    ['max', '- 最大可能量 = MW × 8,760'],
    ['', ''],
    ['hc', '# 設備利用率'],
    ['cf', '- CF = 実績MWh ÷ 最大可能MWh'],
    ['typ', '- 例：太陽光15%、陸上風力25%、洋上風力35%'],
    ['why', '- 100%未満の理由：夜、無風、保守、出力制御'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 発電所はMWでなくMWhで比べる']
  ]);
  var M4 = { hours: 8760, plants: [{ mw: 40, cf: 15 }, { mw: 30, cf: 25 }, { mw: 100, cf: 35 }] };
  M4.plants.forEach(function (p) { p.max = p.mw * M4.hours; p.mwh = Math.round(p.max * p.cf / 100); });
  if (M4.plants[0].max !== 350400 || M4.plants[0].mwh !== 52560 || M4.plants[1].mwh !== 65700 || M4.plants[2].mwh !== 306600 ||
      !(M4.plants[1].mwh > M4.plants[0].mwh)) throw new Error('rnw-capacity-factor: data drifted');
  var P4 = [{ y: 100, name: '太陽光発電所', t: 'amber' }, { y: 172, name: '陸上風力', t: 'blue' }, { y: 244, name: '洋上風力', t: 'green' }];
  var row4 = function (i) {
    var p = M4.plants[i], r = P4[i], h = Math.max(30, p.mw);
    return card('rnw-c4-l' + i, 20, r.y, 168, r.t, '<div class="hd">' + r.name + '</div><div class="rnw-sm">' + p.mw + ' MW · <b>' + fmt(p.mwh) + ' MWh</b></div>') +
      I('rnw-c4-b' + i, 204, r.y + 4, '<i class="rnw-fill ' + r.t + '" id="rnw-c4-x' + i + '"></i><span class="rnw-maxl">最大 ' + fmt(p.max) + ' MWh</span>',
        { w: 470, h: h, cls: 'rnw-yearbox hidden' }) +
      box('rnw-c4-c' + i, 690, r.y + 8, 90, '<b>CF ' + p.cf + '%</b>', 'rnw-cf');
  };
  var setFill = function (a, i, on) { a.css('rnw-c4-x' + i, 'width', on ? M4.plants[i].cf + '%' : '0%'); };
  var fills = function (a, k) { setFill(a, 0, k >= 3); setFill(a, 1, k >= 4); setFill(a, 2, k >= 5); };
  S.push(lesson({
    level: 'core', id: 'rnw-capacity-factor', title: 'MW、MWhと設備利用率', pillar: '基礎', file: 'capacity-factor.md',
    tag: '<b>MW</b>は電力、<b>MWh</b>は電力量、<b>設備利用率</b>は1年を通して両者を結びます。',
    code: N4.code,
    html:
      card('rnw-c4-units', 20, 14, 370, 'purple', '<div class="hd">MWとMWh</div><div class="rnw-sm"><b>MW</b> = 電力 (率) · <b>MWh</b> = 電力量 (量)<br>40 MW × 3 h = <b>120 MWh</b></div>') +
      card('rnw-c4-year', 410, 14, 370, 'gray', '<div class="hd">1年 = 8,760時間</div><div class="rnw-sm">最大可能量 = MW × 8,760 h<br>CF = 実績 ÷ 最大可能量</div>') +
      row4(0) + row4(1) + row4(2) +
      box('rnw-c4-why', 20, 358, 760, '<span class="chip gray">夜間</span> <span class="chip blue">無風の日</span> <span class="chip amber">保守</span> <span class="chip red">出力制御</span> <span class="chip purple">値は例</span>', 'rnw-chips') +
      moral('rnw-c4-moral', '発電所はMWでなくMWhで比べる'),
    vis: {
      'rnw-c4-units': 0, 'rnw-c4-year': 1, 'rnw-c4-b0': 2, 'rnw-c4-l0': 3, 'rnw-c4-c0': 3,
      'rnw-c4-b1': 4, 'rnw-c4-l1': 4, 'rnw-c4-c1': 4, 'rnw-c4-b2': 5, 'rnw-c4-l2': 5, 'rnw-c4-c2': 5, 'rnw-c4-why': 6, 'rnw-c4-moral': 8
    },
    steps: [
      { line: N4.at('h', 'hu', 'mw', 'mwh', 'ex'), say: '混乱の多くは2つの単位から生じます。<b>MW</b>は電力で、速さのような率です。<b>MWh</b>は電力量で、距離のような量です。', run: fills },
      { line: N4.at('hy', 'yr', 'max'), say: '1年は<b>8,760時間</b>です。1年中フル出力の発電所はMW × 8,760 MWhを生みますが、ほぼ存在しません。', run: fills },
      { line: N4.at('max'), say: fill('Hikari Solar Park (40 MW) が1年に生める最大量は<b>{m} MWh</b>です。空の箱がその最大の可能性です。', { m: fmt(M4.plants[0].max) }), run: fills },
      { line: N4.at('hc', 'cf'), say: fill('実際の発電量は{e} MWhです。実績 ÷ 最大可能量が<b>設備利用率</b>で、{c}%です。', { e: fmt(M4.plants[0].mwh), c: M4.plants[0].cf }), run: fills },
      { line: N4.at('typ'), say: fill('わずか30 MWの陸上風力発電所でも、{c}%なら<b>{e} MWh</b>を生みます。より大きな太陽光発電所より多い量です。', { c: M4.plants[1].cf, e: fmt(M4.plants[1].mwh) }), run: fills },
      { line: N4.at('typ'), say: fill('洋上風力はより強く安定して吹きます。100 MWで{c}%なら<b>{e} MWh</b>です。', { c: M4.plants[2].cf, e: fmt(M4.plants[2].mwh) }), run: fills },
      { line: N4.at('why'), say: 'なぜ100%にならないのでしょうか。<b>夜</b>、無風の日、保守、そして系統が受け入れられないときの<b>出力制御</b>です。', run: fills },
      { line: N4.at('typ'), say: 'これらの設備利用率は<b>例の値</b>です。実際の値は立地、設計、その年の天候で変わります。', run: fills },
      { line: N4.at('hk', 'k'), say: '発電所は<b>MWh</b>で比べ、MWでは比べません。設備利用率が両者を換算します。', run: fills }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rnw-money': {
      facts: [
        ['IPP', '独立系発電事業者：電力会社ではなく、発電所を所有して電力を売る会社'],
        ['EPC', '設計・調達・建設：1社の事業者が発電所を設計し、調達し、建設する'],
        ['設備投資 / 運転維持費', '設備投資 (建設、一度だけ支払う) / 運転維持費 (O&M、土地、保険、毎年支払う)'],
        ['オフテイカー', '電力の買い手：電力会社、小売電気事業者、PPAを結ぶ企業、または市場'],
        ['プロジェクトファイナンス', '銀行は所有者の財務諸表ではなく、発電所の将来のキャッシュを担保に融資します']
      ],
      pitfalls: [
        'MWhではなくMWを見ること。収入は電力量 × 価格です。',
        '費用の大半が最初の1 kWhを売る前に支払われることを忘れること。',
        '「回収年」を利益とみなすこと。発電所は利息の返済、修理、廃止費用もまかなう必要があります。',
        '系統連系を無視すること。連系がなければ、その用地の価値はほとんどありません。'
      ],
      uses: [
        '投資メモ：設備投資、年間キャッシュ、投資回収を1ページに。',
        '開発パイプライン：用地から系統連系までの案件管理。',
        'プロジェクトへの融資前の銀行のデューデリジェンス。'
      ],
      interview: [
        { q: '再エネ案件はなぜ金利にこれほど敏感なのですか？', a: '費用のほぼすべてが先払いの設備投資で、借入でまかなわれる一方、燃料は無料だからです。金利が上がると資本の年間コストが増え、1 MWhあたりに必要な価格が上がります。' },
        { q: '再エネのバリューチェーンの主な段階を挙げてください。', a: '開発 (用地、許認可、系統)、資金調達、建設 (EPC)、運転 (O&M)、そしてオフテイカーへの電力販売です。' }
      ]
    },
    'rnw-solar': {
      facts: [
        ['PV', '太陽光発電：光を直接電気に変えるセル'],
        ['MWp', 'メガワットピーク：標準試験条件でのモジュールのDC出力'],
        ['パワコン', 'DCをACに変換し、MPPT (最大電力点追従) を行う'],
        ['DC/AC比', 'モジュールMWp ÷ パワコンMW。1を超えることが多く、多少のクリッピングを許容する'],
        ['日射強度', '面に当たる太陽光の強さ (W/m²)。晴れた正午で約1,000 W/m²']
      ],
      pitfalls: [
        'より小さなパワコンを通じてMWhを売る発電所をMWpで比べること。',
        'クリッピングを故障とみなすこと。多少のクリッピングは設計上の選択です。',
        '温度を忘れること。熱いパネルは発電量が減ります。'
      ],
      uses: [
        '大規模太陽光発電所と屋根置きシステム。',
        'MWhあたりのコストが最小になるようDC/AC比を決める設計ツール。',
        '銀行向けの発電量評価レポート。'
      ],
      interview: [
        { q: '設計者はなぜ40 MWのパワコンに50 MWpのパネルを載せるのですか？', a: 'パネルはパワコンや系統容量より安いからです。追加のDCで朝・夕・曇りの日の出力が増え、正午のクリッピングによる小さな損失を上回ります。' },
        { q: '太陽光発電所でパワコンは何をしますか？', a: 'モジュールからのDCを系統用のACに変え、モジュールを最大電力点で動かします。また、指令に応じた出力低減など系統ルールにも従います。' }
      ]
    },
    'rnw-wind': {
      facts: [
        ['パワーカーブ', '各風速での風車の出力 (メーカーの試験による)'],
        ['カットイン / 定格 / カットアウト', '発電開始 / フル出力 / 安全停止の風速 (例：3 / 12 / 25 m/s)'],
        ['3乗則', '風の電力 = ½ × 空気密度 × 受風面積 × 風速³'],
        ['ベッツ限界', '59.3%：ロータが風から取り出せる最大のエネルギー'],
        ['ピッチ制御', '定格風速を超えたとき、ブレードの角度を変えて風を逃がすこと']
      ],
      pitfalls: [
        '平均風速を使うこと。3乗則のため、平均だけでなく風速の分布が重要です。',
        '誤った高さで風を測ること。風速は高さとともに増えます。',
        'ウェイク損失を無視すること。他の風車の風下にある風車は受ける風が減ります。'
      ],
      uses: [
        '1年以上の現地風況観測に基づく発電量評価。',
        '風車の実際の出力をパワーカーブと比べて故障を見つけること。',
        '立地の風況クラスに合う風車機種の選定。'
      ],
      interview: [
        { q: '風速が10%上がると、風の電力はおよそどれだけ増えますか？', a: '約33%です。1.1³ ≈ 1.33だからです。定格風速未満では、出力も同様に急上昇します。' },
        { q: '風車はなぜ非常に強い風で停止するのですか？', a: 'カットアウト風速を超えると荷重で損傷するおそれがあるため、ブレードのピッチを変えて停止し、風から向きをそらします。' }
      ]
    },
    'rnw-capacity-factor': {
      facts: [
        ['MW', '電力：ある瞬間のエネルギーの流れの速さ'],
        ['MWh', '電力量：電力 × 時間。計量され、支払いの対象になる量'],
        ['設備利用率', '年間実績MWh ÷ (MW × 8,760)'],
        ['8,760', '平年の時間数 (うるう年は8,784)'],
        ['等価フル稼働時間', '年間MWh ÷ MW。例：15% × 8,760 = 1,314時間']
      ],
      pitfalls: [
        '報告でMWとMWhを混同すること。',
        '設備利用率を効率とみなすこと。変換損失ではなく、設備の使われ方を測る指標です。',
        '天候の違いを考慮せずに年ごとの設備利用率を比べること。'
      ],
      uses: [
        '異なる技術の案件の比較。',
        '定格容量からの年間発電量と収入の推定。',
        '系統計画：目標の電力量に必要な容量の算定。'
      ],
      interview: [
        { q: '10 MWの風力発電所が昨年21,900 MWhを発電しました。設備利用率はいくつですか？', a: '21,900 ÷ (10 × 8,760) = 25%.' },
        { q: '小さな風力発電所が大きな太陽光発電所より多く発電できるのはなぜですか？', a: '風は昼も夜も吹くため、設備利用率が高いことが多いからです。電力量 = MW × 時間 × CFです。' }
      ]
    }
  });
})();
