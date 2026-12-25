/* Renewable Energy track: Advanced (level 'adv'). Rules, risks, digital and AI: battery storage,
 * curtailment and grid connection, selling power under FIT, FIP and PPAs, and AI for underperformance.
 * Japan facts are stated as of 2026 and only at the level of structure (general education, not legal or
 * financial advice). Same conventions as core.js: notes looked up by key, lesson() paints the full end
 * state of every step, numbers come from fixed data with a drift check. Every class and id starts with
 * rnw- (CSS: advanced.css). People, companies, prices and figures are fictional examples. */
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
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };

  /* ======================= 8. Battery storage ======================= */
  var N8 = notes('rnw-storage', [
    ['h', '# 蓄電池：時間を売る'],
    ['', ''],
    ['hd', '# ダックカーブの一日'],
    ['mid', '- 昼：太陽光が系統にあふれ、価格が下がる'],
    ['eve', '- 夕方：需要は残り、太陽光は消え、価格が跳ね上がる'],
    ['', ''],
    ['hb', '# 蓄電池とは'],
    ['pw', '- 出力 (MW)：充放電の速さ'],
    ['en', '- 容量 (MWh)：ためられる量'],
    ['dur', '- MWh ÷ MW = 持続時間（時間）'],
    ['rte', '- 往復効率：一部のエネルギーは失われる'],
    ['', ''],
    ['hm', '# お金の流れ'],
    ['arb', '- 裁定取引：安く買い、高く売る'],
    ['stack', '- 積み上げ：調整力、容量収入、出力制御の削減'],
    ['risk', '- リスク：劣化、火災安全、値差の縮小'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 蓄電池は時間を売る']
  ]);
  var M8 = {
    price: [9, 8, 8, 8, 8, 9, 10, 9, 6, 4, 2, 2, 2, 2, 4, 7, 12, 18, 18, 18, 18, 14, 11, 10],   /* ¥/kWh by hour, example */
    mw: 20, mwh: 80, rte: 0.88, ch: [10, 11, 12, 13], dis: [17, 18, 19, 20]
  };
  var M8_DUR = M8.mwh / M8.mw;
  var M8_IN = M8.ch.length * M8.mw, M8_OUT = Math.round(M8_IN * M8.rte * 10) / 10;
  var M8_COST = sum(M8.ch.map(function (h) { return M8.mw * M8.price[h]; })) / 1000;                  /* ¥M */
  var M8_REV = Math.round(sum(M8.dis.map(function (h) { return M8_OUT / M8.dis.length * M8.price[h]; })) / 1000 * 10000) / 10000;
  var M8_SPREAD = Math.round((M8_REV - M8_COST) * 10000) / 10000;
  var M8_LO = Math.min.apply(null, M8.price), M8_HI = Math.max.apply(null, M8.price);
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  if (M8_DUR !== 4 || M8_IN !== M8.mwh || M8_OUT !== 70.4 || M8_COST !== 0.16 || M8_REV !== 1.2672 || M8_SPREAD !== 1.1072 || M8_LO !== 2 || M8_HI !== 18) throw new Error('rnw-storage: data drifted');
  var C8 = { x0: 14, dx: 20, bw: 14, base: 176, k: 7.5 };
  var p8 = M8.price.map(function (v, h) {
    var x = C8.x0 + h * C8.dx, c = M8.ch.indexOf(h) >= 0 ? ' rnw-chg' : M8.dis.indexOf(h) >= 0 ? ' rnw-dis' : '';
    return '<rect class="rnw-bar rnw-price' + c + '" x="' + x + '" y="' + (C8.base - v * C8.k) + '" width="' + C8.bw + '" height="' + v * C8.k + '"/>';
  }).join('');
  var band = function (id, hs, cls) {
    var x = C8.x0 + hs[0] * C8.dx - 3, w = hs.length * C8.dx;
    return '<rect id="' + id + '" class="rnw-band ' + cls + ' hidden" x="' + x + '" y="8" width="' + w + '" height="' + (C8.base - 8) + '" rx="6"/>';
  };
  var t8 = [0, 6, 12, 18, 23].map(function (h) { return '<text class="rnw-tick" x="' + (C8.x0 + h * C8.dx + 7) + '" y="194" text-anchor="middle">' + h + ':00</text>'; }).join('');
  var soc = function (a, pct, txt) { a.css('rnw-a1-soc', 'height', pct + '%'); a.text('rnw-a1-soct', txt); };
  S.push(lesson({
    level: 'adv', id: 'rnw-storage', title: '蓄電池：時間を売る', pillar: '蓄電', file: 'storage.md',
    tag: '太陽光で電気が安いときに充電し、<b>夕方のピーク</b>に放電します。さらに他の収益を積み上げます。',
    code: N8.code,
    html:
      card('rnw-a1-chart', 20, 14, 520, 'amber', '<div class="hd">時間別の市場価格（円/kWh、例）</div>' +
        '<svg class="rnw-svg" width="496" height="200" viewBox="0 0 496 200" aria-hidden="true">' +
        band('rnw-a1-bc', M8.ch, 'rnw-bandc') + band('rnw-a1-bd', M8.dis, 'rnw-bandd') +
        '<line class="rnw-axis" x1="8" y1="' + C8.base + '" x2="492" y2="' + C8.base + '"/>' + p8 + t8 + '</svg>') +
      card('rnw-a1-bat', 560, 14, 220, 'blue', '<div class="hd">蓄電池 20 MW / 80 MWh</div>' +
        '<div class="rnw-batt"><i class="rnw-soc" id="rnw-a1-soc"></i><span id="rnw-a1-soct">0%</span></div>' +
        field('rnw-a1-f0', '持続時間', M8_DUR + ' h') + field('rnw-a1-f1', '往復効率', Math.round(M8.rte * 100) + '%')) +
      card('rnw-a1-math', 560, 236, 220, 'green', '<div class="hd">ある一日</div>' +
        field('rnw-a1-m0', '売電 ' + M8_OUT + ' MWh', yen(r2(M8_REV))) + field('rnw-a1-m1', '買電 ' + M8_IN + ' MWh', '− ' + yen(r2(M8_COST))) +
        field('rnw-a1-m2', '値差', yen(r2(M8_SPREAD)))) +
      box('rnw-a1-stack', 20, 262, 520, '<span class="chip green">裁定取引</span> <span class="chip blue">調整力</span> <span class="chip purple">容量収入</span> <span class="chip amber">出力制御の削減</span>', 'rnw-chips') +
      box('rnw-a1-risk', 20, 316, 520, '<span class="chip red">サイクルごとの劣化</span> <span class="chip red">火災安全</span> <span class="chip gray">蓄電池が増えると値差が縮小</span>', 'rnw-chips') +
      moral('rnw-a1-moral', '蓄電池は時間を売る：昼の安い電気を買い、夕方のピークに売る'),
    vis: {
      'rnw-a1-chart': 0, 'rnw-a1-bat': 1, 'rnw-a1-f0': 1, 'rnw-a1-f1': 1, 'rnw-a1-bc': 2, 'rnw-a1-bd': 4,
      'rnw-a1-math': 5, 'rnw-a1-m0': 5, 'rnw-a1-m1': 5, 'rnw-a1-m2': 5, 'rnw-a1-stack': 6, 'rnw-a1-risk': 7, 'rnw-a1-moral': 8
    },
    steps: [
      { line: N8.at('h', 'hd', 'mid', 'eve'), say: fill('晴れた春の日、昼は太陽光が系統にあふれ、価格は<b>{lo}</b>まで下がります。日没後も需要は残り、<b>{hi}</b>に跳ね上がります。', { lo: kwh(M8_LO), hi: kwh(M8_HI) }), run: function (a) { soc(a, 0, '0%'); } },
      { line: N8.at('hb', 'pw', 'en', 'dur'), say: fill('蓄電池には2つの定格があります。<b>出力</b>（{p} MW、速さ）と<b>容量</b>（{e} MWh、量）です。{e} ÷ {p} = <b>{d}時間</b>の蓄電池です。', { p: M8.mw, e: M8.mwh, d: M8_DUR }), run: function (a) { soc(a, 0, '0%'); } },
      { line: N8.at('arb'), say: fill('電気が最も安い10:00〜14:00に充電します。{e} MWhがわずか<b>{c}</b>です。', { e: M8_IN, c: yen(r2(M8_COST)) }), run: function (a) { soc(a, 100, '100%'); } },
      { line: N8.at('rte'), say: '午後の間エネルギーを保持します。充電・保存・変換で一部が失われます。これが<b>往復効率</b>です。', run: function (a) { soc(a, 100, '100%'); } },
      { line: N8.at('eve', 'rte'), say: fill('17:00〜21:00に夕方のピークへ放電します。往復効率{r}%で、<b>{o} MWh</b>が戻ってきます。', { r: Math.round(M8.rte * 100), o: M8_OUT }), run: function (a) { soc(a, 0, '0%'); } },
      { line: N8.at('arb'), say: fill('このような日は、売上{r} − 購入{c} = <b>{s}</b>です。安く買って高く売ることを<b>裁定取引</b>と呼びます。', { r: yen(r2(M8_REV)), c: yen(r2(M8_COST)), s: yen(r2(M8_SPREAD)) }), run: function (a) { soc(a, 0, '0%'); }, wait: 4000 },
      { line: N8.at('stack'), say: 'これほど値差が大きい日は少なく、裁定取引だけで蓄電池の元を取るのは困難です。そこで所有者は、調整力、容量収入、出力制御の回避といった収益を<b>積み上げ</b>ます。', run: function (a) { soc(a, 0, '0%'); }, wait: 4000 },
      { line: N8.at('risk'), say: 'リスクにも注意します。サイクルごとの<b>劣化</b>、火災安全、そして蓄電池が市場に増えるほど縮む値差です。', run: function (a) { soc(a, 0, '0%'); } },
      { line: N8.at('hk', 'k'), say: '蓄電池は<b>時間を売ります</b>。昼の安いエネルギーを高い夕方へ移します。', run: function (a) { soc(a, 0, '0%'); } }
    ]
  }));

  /* ======================= 9. Curtailment and grid connection ======================= */
  var N9 = notes('rnw-curtailment', [
    ['h', '# 出力制御と系統連系'],
    ['', ''],
    ['hg', '# 系統連系'],
    ['conn', '- 変電所、メーター、合意した送電上限'],
    ['proc', '- 申込 → 接続検討 → 増強費用の負担 → 契約'],
    ['', ''],
    ['hc', '# 出力制御'],
    ['why', '- 低需要 + 強い日射：供給 > 需要'],
    ['cap', '- 送配電事業者が数時間、出力を制限する'],
    ['lost', '- 制御されたMWhは発電も支払いもされない'],
    ['', ''],
    ['hj', '# 日本では（2026年時点）'],
    ['order', '- 優先順位：まず火力と揚水発電、次に他エリア、バイオマス、その後に太陽光と風力'],
    ['kyu', '- 九州が2018年に初めて大規模に太陽光を出力制御。現在は複数エリアで実施'],
    ['nf', '- ノンファーム型接続：早く接続し、送電線が混雑したら出力制御を受け入れる'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 系統が受け入れられるMWhだけが価値を持つ']
  ]);
  var M9 = { start: 6, pot: [2, 8, 16, 24, 31, 36, 38, 36, 31, 24, 16, 8, 2], cap: 24, from: 9, to: 15, price: 10 };
  var M9_POT = sum(M9.pot);
  var M9_CUT = sum(M9.pot.map(function (v, i) { var h = M9.start + i; return h >= M9.from && h <= M9.to ? Math.max(0, v - M9.cap) : 0; }));
  var M9_PCT = Math.round(M9_CUT / M9_POT * 1000) / 10, M9_LOST = M9_CUT * M9.price / 1000;
  if (M9_POT !== 272 || M9_CUT !== 52 || M9_PCT !== 19.1 || M9_LOST !== 0.52) throw new Error('rnw-curtailment: data drifted');
  var C9 = { x0: 18, dx: 36, bw: 26, base: 172, k: 4 };
  var b9 = M9.pot.map(function (v, i) {
    var h = M9.start + i, x = C9.x0 + i * C9.dx, capped = h >= M9.from && h <= M9.to && v > M9.cap, ok = capped ? M9.cap : v;
    return '<rect class="rnw-bar rnw-sun" x="' + x + '" y="' + (C9.base - ok * C9.k) + '" width="' + C9.bw + '" height="' + ok * C9.k + '"/>' +
      (capped ? '<rect class="rnw-bar rnw-cut" x="' + x + '" y="' + (C9.base - v * C9.k) + '" width="' + C9.bw + '" height="' + (v - M9.cap) * C9.k + '"/>' : '');
  }).join('');
  var capX0 = C9.x0 + (M9.from - M9.start) * C9.dx - 4, capX1 = C9.x0 + (M9.to - M9.start) * C9.dx + C9.bw + 4, capY = C9.base - M9.cap * C9.k;
  var t9 = [6, 9, 12, 15, 18].map(function (h) { return '<text class="rnw-tick" x="' + (C9.x0 + (h - M9.start) * C9.dx + 13) + '" y="190" text-anchor="middle">' + h + ':00</text>'; }).join('');
  var node9 = function (id, x, t, head, body) { return card(id, x, 10, 150, t, '<div class="hd">' + head + '</div><div class="rnw-sm">' + body + '</div>', 62); };
  var row = function (n, text) { return '<div class="rnw-row"><b>' + n + '</b><span>' + text + '</span></div>'; };
  S.push(lesson({
    level: 'adv', id: 'rnw-curtailment', title: '出力制御と系統連系', pillar: '系統', file: 'curtailment.md',
    tag: '系統連系なしにプロジェクトは成り立ちません。穏やかな晴れの日には、送配電事業者が<b>出力を制限</b>することもあります。',
    code: N9.code,
    html:
      node9('rnw-a2-plant', 20, 'amber', '太陽光発電所', '40 MW') + box('rnw-a2-ar0', 172, 30, 26, '›', 'rnw-arrow') +
      node9('rnw-a2-sub', 200, 'purple', '変電所', 'メーター + 遮断器') + box('rnw-a2-ar1', 352, 30, 26, '›', 'rnw-arrow') +
      node9('rnw-a2-grid', 380, 'blue', '系統', '送電上限 40 MW') +
      card('rnw-a2-proc', 548, 10, 240, 'gray', '<div class="hd">接続までの流れ</div>' +
        row('1', '申込み') + row('2', '接続検討') + row('3', '増強費用を負担') + row('4', '契約して建設')) +
      card('rnw-a2-chart', 16, 88, 516, 'amber', '<div class="hd">5月の晴れた休日：時間ごとのMW</div>' +
        '<svg class="rnw-svg" width="492" height="196" viewBox="0 0 492 196" aria-hidden="true">' +
        '<line class="rnw-axis" x1="8" y1="' + C9.base + '" x2="492" y2="' + C9.base + '"/>' + b9 + t9 +
        '<g id="rnw-a2-cap" class="hidden"><line class="rnw-mark rnw-red" x1="' + capX0 + '" y1="' + capY + '" x2="' + capX1 + '" y2="' + capY + '"/></g></svg>' +
        '<div class="rnw-note rnw-red hidden" id="rnw-a2-capt" style="left:' + (capX1 + 18) + 'px;top:' + (capY + 22) + 'px">上限 24 MW</div>') +
      card('rnw-a2-day', 548, 88, 240, 'red', '<div class="hd">その日</div>' +
        field('rnw-a2-f0', '発電可能', M9_POT + ' MWh') + field('rnw-a2-f1', '制御量', M9_CUT + ' MWh (' + M9_PCT + '%)') +
        field('rnw-a2-f2', '逸失収入', yen(M9_LOST))) +
      card('rnw-a2-order', 548, 228, 240, 'purple', '<div class="hd">制御の順番（日本）</div>' +
        row('1', '火力抑制、揚水') + row('2', '他エリアへ送電') + row('3', 'バイオマス') + row('4', '太陽光と風力') + row('5', '原子力・水力・地熱')) +
      box('rnw-a2-jp', 16, 346, 516, '<span class="chip blue">九州：2018年に初の大規模制御</span> <span class="chip gray">主に春と秋</span>', 'rnw-chips') +
      box('rnw-a2-resp', 16, 346, 516, '<span class="chip green">蓄電池</span> <span class="chip green">昼間へ需要シフト</span> <span class="chip green">送電線の増強</span> <span class="chip purple">ノンファーム</span>', 'rnw-chips') +
      moral('rnw-a2-moral', '系統が受け入れられるMWhだけが価値を持つ'),
    vis: {
      'rnw-a2-plant': 0, 'rnw-a2-ar0': 0, 'rnw-a2-sub': 0, 'rnw-a2-ar1': 0, 'rnw-a2-grid': 0, 'rnw-a2-proc': [1, 1],
      'rnw-a2-chart': 2, 'rnw-a2-day': 2, 'rnw-a2-f0': 2, 'rnw-a2-cap': 3, 'rnw-a2-capt': 3, 'rnw-a2-f1': 4, 'rnw-a2-f2': 4,
      'rnw-a2-order': 5, 'rnw-a2-jp': [6, 6], 'rnw-a2-resp': 7, 'rnw-a2-moral': 8
    },
    steps: [
      { line: N9.at('h', 'hg', 'conn'), say: '発電所が何かを売るには、まず<b>系統連系</b>が必要です。変電所、メーター、そして合意した送電上限（ここでは40 MW）です。', run: function (a) { a.rm('rnw-a2-chart', 'rnw-cuton'); } },
      { line: N9.at('proc'), say: '連系には時間がかかります。申し込み、<b>接続検討</b>を待ち、送電線の増強費用を負担し、契約して建設します。系統へのアクセスがプロジェクトの成否を左右します。', run: function (a) { a.rm('rnw-a2-chart', 'rnw-cuton'); }, wait: 4000 },
      { line: N9.at('hc', 'why'), say: fill('5月の晴れた休日。工場は休みで需要は低く、発電所は<b>{p} MWh</b>を発電できるはずでした。', { p: M9_POT }), run: function (a) { a.rm('rnw-a2-chart', 'rnw-cuton'); } },
      { line: N9.at('cap'), say: '供給が需要を上回るため、送配電事業者は<b>出力制御</b>を指示します。09:00〜15:00は最大24 MWです。', run: function (a) { a.rm('rnw-a2-chart', 'rnw-cuton'); } },
      { line: N9.at('lost'), say: fill('<b>{c} MWh</b>（{p}%）は発電されません。{pr}で換算すると、1日で{l}の収入が失われます。', { c: M9_CUT, p: M9_PCT, pr: kwh(M9.price), l: yen(M9_LOST) }), run: function (a) { a.add('rnw-a2-chart', 'rnw-cuton'); } },
      { line: N9.at('hj', 'order'), say: '日本では<b>優先順位</b>に沿って制御されます。まず火力を絞り揚水発電で電気を吸収し、次に他エリアへ送り、その次にバイオマス、最後に太陽光と風力です。', run: function (a) { a.add('rnw-a2-chart', 'rnw-cuton'); }, wait: 4600 },
      { line: N9.at('kyu'), say: '太陽光の多い九州が、2018年に初めて大規模な出力制御を行いました。現在は複数のエリアで、主に穏やかな春と秋の日に起きています。', run: function (a) { a.add('rnw-a2-chart', 'rnw-cuton'); }, wait: 4000 },
      { line: N9.at('nf'), say: '対策は、<b>蓄電池</b>、需要の昼への移動、エリア間の送電線の増強、そして<b>ノンファーム型</b>接続です。早く接続し、送電線が混雑したら出力制御を受け入れます。', run: function (a) { a.add('rnw-a2-chart', 'rnw-cuton'); }, wait: 4200 },
      { line: N9.at('hk', 'k'), say: 'MWhは<b>系統が受け入れられて</b>初めて価値を持ちます。投資の前に接続条件と出力制御リスクを確認しましょう。', run: function (a) { a.add('rnw-a2-chart', 'rnw-cuton'); } }
    ]
  }));

  /* ======================= 10. PPA, FIT and FIP ======================= */
  var N10 = notes('rnw-ppa-fit-fip', [
    ['h', '# 電気の売り方：FIT、FIP、PPA'],
    ['', ''],
    ['hf', '# FIT（固定価格買取制度）'],
    ['fit', '- 長期間、kWhあたり固定価格'],
    ['fitj', '- 日本：2012年7月から。電気料金の再エネ賦課金で賄う'],
    ['fitw', '- いつ発電するかを気にする理由がない'],
    ['', ''],
    ['hp', '# FIP（FIP制度）'],
    ['fip', '- 日本：2022年4月から'],
    ['prem', '- プレミアム = 基準価格 − 参照価格'],
    ['time', '- 市場価格 + プレミアムで売る：タイミングが重要'],
    ['bal', '- 需給調整は発電所が担う（多くはアグリゲーター経由）'],
    ['', ''],
    ['ha', '# PPA（電力購入契約）'],
    ['ppa', '- 買い手との合意価格による長期契約'],
    ['kind', '- フィジカル（小売電気事業者経由で電気）またはバーチャル（金銭精算 + 証書）'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- FITはMWhに払い、FIPとPPAは適切なMWhに報いる']
  ]);
  var M10 = { base: 10, ref: 7, slots: [{ h: '12:00', mkt: 5 }, { h: '18:00', mkt: 9 }] };
  var M10_PREM = M10.base - M10.ref;
  M10.slots.forEach(function (s) { s.tot = s.mkt + M10_PREM; });
  if (M10_PREM !== 3 || M10.slots[0].tot !== 8 || M10.slots[1].tot !== 12 || !(M10.slots[0].tot < M10.base && M10.slots[1].tot > M10.base)) throw new Error('rnw-ppa-fit-fip: data drifted');
  var C10 = { base: 172, k: 12 };
  var y10 = function (v) { return C10.base - v * C10.k; };
  var stackBar = function (i, x) {
    var s = M10.slots[i];
    return '<g id="rnw-a3-s' + i + '" class="hidden"><rect class="rnw-bar rnw-mkt" x="' + x + '" y="' + y10(s.mkt) + '" width="70" height="' + s.mkt * C10.k + '"/>' +
      '<rect class="rnw-bar rnw-prem" x="' + x + '" y="' + y10(s.tot) + '" width="70" height="' + M10_PREM * C10.k + '"/>' +
      '<text class="rnw-lbl" x="' + (x + 35) + '" y="' + (y10(s.tot) - 6) + '" text-anchor="middle">' + kwh(s.tot) + '</text>' +
      '<text class="rnw-tick" x="' + (x + 35) + '" y="' + (C10.base + 16) + '" text-anchor="middle">' + s.h + '</text></g>';
  };
  var scheme = function (id, x, t, head, rows) { return card(id, x, 10, 244, t, '<div class="hd">' + head + '</div>' + rows); };
  var li = function (id, text) { return '<div class="rnw-li hidden" id="' + id + '">' + text + '</div>'; };
  var cell = function (t) { return '<span>' + t + '</span>'; };
  S.push(lesson({
    level: 'adv', id: 'rnw-ppa-fit-fip', title: '電気の売り方：FIT、FIP、PPA', pillar: '収益', file: 'fit-fip-ppa.md',
    tag: '固定価格、<b>市場価格 + プレミアム</b>、または買い手との長期契約。価格リスクと需給調整リスクは誰が負うのでしょうか。',
    code: N10.code,
    html:
      scheme('rnw-a3-fit', 10, 'green', 'FIT · 固定価格買取', li('rnw-a3-t0', 'kWhあたり固定価格、長期') + li('rnw-a3-t1', '日本：2012年7月から') + li('rnw-a3-t2', '再エネ賦課金で賄う')) +
      scheme('rnw-a3-fip', 278, 'blue', 'FIP · FIP制度', li('rnw-a3-p0', '市場価格 + プレミアム') + li('rnw-a3-p1', '日本：2022年4月から') + li('rnw-a3-p2', '需給調整は発電所')) +
      scheme('rnw-a3-ppa', 546, 'purple', 'PPA · 電力購入契約', li('rnw-a3-a0', '合意価格、10〜20年') + li('rnw-a3-a1', 'フィジカルかバーチャル') + li('rnw-a3-a2', '環境価値は買い手へ')) +
      card('rnw-a3-chart', 10, 136, 470, 'blue', '<div class="hd">FIP：発電所のkWhあたり収入</div>' +
        '<svg class="rnw-svg" width="446" height="194" viewBox="0 0 446 194" aria-hidden="true">' +
        '<line class="rnw-axis" x1="8" y1="' + C10.base + '" x2="440" y2="' + C10.base + '"/>' +
        '<line class="rnw-mark" x1="8" y1="' + y10(M10.base) + '" x2="300" y2="' + y10(M10.base) + '"/>' +
        '<line class="rnw-mark rnw-gray" x1="8" y1="' + y10(M10.ref) + '" x2="300" y2="' + y10(M10.ref) + '"/>' +
        '<text class="rnw-lbl" x="306" y="' + (y10(M10.base) + 4) + '">基準 ' + kwh(M10.base) + '</text>' +
        '<text class="rnw-lbl" x="306" y="' + (y10(M10.ref) + 4) + '">参照 ' + kwh(M10.ref) + '</text>' +
        stackBar(0, 60) + stackBar(1, 190) + '</svg>' +
        '<div class="rnw-legend"><span class="rnw-k rnw-km">市場</span><span class="rnw-k rnw-kp">プレミアム</span></div>') +
      card('rnw-a3-prem', 500, 136, 290, 'blue', '<div class="hd">プレミアム（例）</div>' +
        field('rnw-a3-f0', '基準価格', kwh(M10.base)) + field('rnw-a3-f1', '参照価格', kwh(M10.ref)) + field('rnw-a3-f2', 'プレミアム', kwh(M10_PREM))) +
      card('rnw-a3-tab', 10, 136, 780, 'gray', '<div class="hd">誰が何を負うか</div>' +
        '<div class="rnw-tab rnw-th">' + cell('') + cell('FIT') + cell('FIP') + cell('PPA') + '</div>' +
        '<div class="rnw-tab">' + cell('価格') + cell('固定') + cell('市場 + プレミアム') + cell('契約で合意') + '</div>' +
        '<div class="rnw-tab">' + cell('需給調整') + cell('発電所ではない') + cell('発電所（またはアグリゲーター）') + cell('契約で定める') + '</div>' +
        '<div class="rnw-tab">' + cell('発電時刻を選ぶ理由') + cell('なし') + cell('強い') + cell('条件次第') + '</div>' +
        '<div class="rnw-tab">' + cell('環境価値') + cell('発電所は売れない') + cell('発電所が売れる') + cell('買い手へ') + '</div>') +
      moral('rnw-a3-moral', 'FITはMWhに払い、FIPとPPAは適切なMWhに報いる'),
    vis: {
      'rnw-a3-fit': 0, 'rnw-a3-fip': 0, 'rnw-a3-ppa': 0, 'rnw-a3-t0': 1, 'rnw-a3-t1': 1, 'rnw-a3-t2': 2,
      'rnw-a3-p0': 3, 'rnw-a3-p1': 3, 'rnw-a3-chart': [3, 7], 'rnw-a3-prem': [4, 7], 'rnw-a3-f0': 4, 'rnw-a3-f1': 4, 'rnw-a3-f2': 4,
      'rnw-a3-s0': 5, 'rnw-a3-s1': 5, 'rnw-a3-p2': 6, 'rnw-a3-a0': 7, 'rnw-a3-a1': 7, 'rnw-a3-a2': 7, 'rnw-a3-tab': 8, 'rnw-a3-moral': 9
    },
    steps: [
      { line: N10.at('h'), say: '再エネの電気で収入を得る主な方法は3つあります。<b>固定価格買取制度</b>（FIT）、<b>FIP制度</b>（FIP）、そして買い手との<b>PPA</b>です。' },
      { line: N10.at('hf', 'fit', 'fitj'), say: '<b>FIT</b>では、発電所は長期間（住宅用以外の太陽光の多くは20年）すべてのkWhに固定価格が支払われます。日本のFITは2012年7月に始まりました。' },
      { line: N10.at('fitj', 'fitw'), say: '財源は電気利用者が料金で払う<b>再エネ賦課金</b>で、発電所は<b>いつ</b>発電するかを気にする理由がありません。' },
      { line: N10.at('hp', 'fip'), say: '日本は2022年4月に<b>FIP</b>を導入しました。発電所は市場価格で売り、その上に<b>プレミアム</b>を受け取ります。' },
      { line: N10.at('prem'), say: fill('プレミアム = プロジェクトごとに決まる<b>基準価格</b> − 市場価格から算出される<b>参照価格</b>です。ここでは{b} − {r} = <b>{p}</b>です。', { b: kwh(M10.base), r: kwh(M10.ref), p: kwh(M10_PREM) }), wait: 4000 },
      { line: N10.at('time'), say: fill('ここでタイミングが重要になります。昼の電気は{m0}で売れ、プレミアム込みで{t0}です。夕方の電気は{m1}で売れ、<b>{t1}</b>と基準価格を上回ります。', { m0: kwh(M10.slots[0].mkt), t0: kwh(M10.slots[0].tot), m1: kwh(M10.slots[1].mkt), t1: kwh(M10.slots[1].tot) }), wait: 4400 },
      { line: N10.at('bal'), say: 'その代わり、発電所は<b>需給調整</b>を担います。計画値を作り、インバランスを負担します。多くはアグリゲーター経由です。大規模な新規案件は現在FIPへ誘導され、FIT発電所も移行を申請できます。', wait: 4600 },
      { line: N10.at('ha', 'ppa', 'kind'), say: '<b>PPA</b>は、買い手（多くは企業）と合意価格で結ぶ長期契約です。<b>フィジカル</b>（小売電気事業者を通じて電気を供給）と<b>バーチャル</b>（金銭精算 + 証書）があります。', wait: 4600 },
      { line: N10.at('fitw', 'bal', 'kind'), say: '制度ごとに<b>価格リスク</b>と<b>需給調整リスク</b>の負担先が異なります。正確な条件は契約書や制度のルールを確認してください。', wait: 4200 },
      { line: N10.at('hk', 'k'), say: 'FITはどのMWhにも払いますが、<b>FIPとPPA</b>は適切な時間の適切なMWhに報います。' }
    ]
  }));

  /* ======================= 11. AI for underperformance ======================= */
  var N11 = notes('rnw-ai-anomaly', [
    ['h', '# 失われたMWhをAIで見つける'],
    ['', ''],
    ['hm', '# 2つのシグナル'],
    ['exp', '- 期待値モデル：日射強度 + 気温 → kWh'],
    ['peer', '- 比較チェック：同じ空なら同じkWh/kWp'],
    ['', ''],
    ['hr', '# 2つのルール'],
    ['lim', '- しきい値：中央値より5%超低い'],
    ['trend', '- トレンド：日々下がり続ける'],
    ['', ''],
    ['ha', '# 信頼されるアラート'],
    ['cause', '- 推定原因 + 推奨点検'],
    ['dq', '- まずデータ品質：固まった・欠損したセンサー'],
    ['fb', '- 技術者の所見がラベルになる'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- AIが失われたMWhを見つけ、人が確認して直す']
  ]);
  var M11 = { sy: [4.10, 4.12, 4.08, 4.11, 3.62, 4.09, 4.13, 3.95], lim: -5, drift: [-0.5, -1.0, -1.5, -2.0, -2.5, -3.0, -3.5] };
  var srt = M11.sy.slice().sort(function (p, q) { return p - q; });
  var M11_MED = Math.round((srt[3] + srt[4]) / 2 * 1000) / 1000;
  var dev = function (v) { return Math.round((v / M11_MED - 1) * 1000) / 10; };
  var M11_D5 = dev(M11.sy[4]), M11_D8 = dev(M11.sy[7]);
  var flagged = M11.sy.map(dev).map(function (d, i) { return d < M11.lim ? i : -1; }).filter(function (i) { return i >= 0; });
  var n11 = M11.drift.length, mx = (n11 - 1) / 2, my = sum(M11.drift) / n11;
  var M11_SLOPE = Math.round(sum(M11.drift.map(function (v, i) { return (i - mx) * (v - my); })) / sum(M11.drift.map(function (v, i) { return (i - mx) * (i - mx); })) * 100) / 100;
  if (M11_MED !== 4.095 || M11_D5 !== -11.6 || M11_D8 !== -3.5 || flagged.length !== 1 || flagged[0] !== 4 || M11_SLOPE !== -0.5 || M11.drift[n11 - 1] !== M11_D8) throw new Error('rnw-ai-anomaly: data drifted');
  var C11 = { x0: 16, dx: 56, bw: 36, base: 150, lo: 3.4, k: 180 };
  var y11 = function (v) { return C11.base - (v - C11.lo) * C11.k; };
  var b11 = M11.sy.map(function (v, i) {
    var x = C11.x0 + i * C11.dx;
    return '<rect id="rnw-a4-b' + i + '" class="rnw-bar rnw-inv hidden" x="' + x + '" y="' + y11(v) + '" width="' + C11.bw + '" height="' + (v - C11.lo) * C11.k + '"/>' +
      '<text class="rnw-tick" x="' + (x + 18) + '" y="' + (C11.base + 15) + '" text-anchor="middle">' + (i < 9 ? '0' : '') + (i + 1) + '</text>';
  }).join('');
  var limV = M11_MED * (1 + M11.lim / 100);
  var C11b = { x0: 24, dx: 50, base: 20, k: 14 };   /* drift chart: 0% at top, −6% at the bottom */
  var yd = function (v) { return C11b.base - v * C11b.k; };
  var dpath = M11.drift.map(function (v, i) { return (i ? 'L' : 'M') + (C11b.x0 + i * C11b.dx) + ' ' + yd(v); }).join(' ');
  S.push(lesson({
    level: 'adv', id: 'rnw-ai-anomaly', title: '失われたMWhをAIで見つける', pillar: 'AI', file: 'ai-anomaly.md',
    tag: '期待発電量モデル、<b>比較チェック</b>、<b>トレンドルール</b>で、人より数日早く故障機器を見つけます。',
    code: N11.code,
    html:
      card('rnw-a4-model', 10, 10, 250, 'purple', '<div class="hd">期待値モデル</div><div class="rnw-sm hidden" id="rnw-a4-mx">日射強度 + 気温<br>→ パワコンごとの<b>期待kWh</b><br>正常時の履歴で学習</div>') +
      card('rnw-a4-peer', 276, 10, 514, 'blue', '<div class="hd">今日：kWh/kWp、パワコン8台（軸は3.4から）</div>' +
        '<svg class="rnw-svg" width="490" height="170" viewBox="0 0 490 170" aria-hidden="true">' +
        '<line class="rnw-axis" x1="8" y1="' + C11.base + '" x2="470" y2="' + C11.base + '"/>' + b11 +
        '<g id="rnw-a4-med" class="hidden"><line class="rnw-mark" x1="8" y1="' + y11(M11_MED) + '" x2="458" y2="' + y11(M11_MED) + '"/></g>' +
        '<g id="rnw-a4-lim" class="hidden"><line class="rnw-mark rnw-red" x1="8" y1="' + y11(limV) + '" x2="458" y2="' + y11(limV) + '"/></g></svg>' +
        '<div class="rnw-readout" id="rnw-a4-read"></div>') +
      card('rnw-a4-drift', 10, 220, 370, 'amber', '<div class="hd">INV-08：中央値との差（%）、7日間</div>' +
        '<svg class="rnw-svg" width="346" height="108" viewBox="0 0 346 108" aria-hidden="true">' +
        '<line class="rnw-axis" x1="10" y1="' + yd(0) + '" x2="340" y2="' + yd(0) + '"/>' +
        '<line class="rnw-mark rnw-red" x1="10" y1="' + yd(M11.lim) + '" x2="340" y2="' + yd(M11.lim) + '"/>' +
        '<text class="rnw-tick" x="338" y="' + (yd(M11.lim) - 5) + '" text-anchor="end">−5%</text>' +
        '<path id="rnw-a4-dl" class="rnw-ln rnw-amberln hidden" pathLength="1" d="' + dpath + '"/></svg>') +
      card('rnw-a4-queue', 396, 220, 394, 'red', '<div class="hd">アラート一覧</div>' +
        '<div class="rnw-li hidden" id="rnw-a4-q0"><b>INV-05</b> ' + M11_D5 + '%（今日）→ ストリングヒューズを点検</div>' +
        '<div class="rnw-li hidden" id="rnw-a4-q1"><b>INV-08</b> ' + M11_SLOPE + '%/日が7日間 → 汚れを点検</div>') +
      box('rnw-a4-good', 396, 330, 394, '<span class="chip gray">まずデータ品質</span> <span class="chip blue">各アラートを説明</span> <span class="chip green">フィードバック = ラベル</span>', 'rnw-chips') +
      moral('rnw-a4-moral', 'AIが失われたMWhを見つけ、人が確認して直す'),
    vis: {
      'rnw-a4-model': 0, 'rnw-a4-mx': 1, 'rnw-a4-peer': 2, 'rnw-a4-b0': 2, 'rnw-a4-b1': 2, 'rnw-a4-b2': 2, 'rnw-a4-b3': 2, 'rnw-a4-b4': 2, 'rnw-a4-b5': 2, 'rnw-a4-b6': 2, 'rnw-a4-b7': 2,
      'rnw-a4-med': 3, 'rnw-a4-read': 3, 'rnw-a4-lim': 4, 'rnw-a4-drift': 5, 'rnw-a4-dl': 5, 'rnw-a4-queue': 7, 'rnw-a4-q0': 7, 'rnw-a4-q1': 7,
      'rnw-a4-good': 8, 'rnw-a4-moral': 9
    },
    steps: [
      { line: N11.at('h'), say: '50 MWpの発電所にはパワコンが40台、パネルのストリングが数千あります。すべての曲線を目で見ることはできないので、まずソフトウェアが確認します。', run: function (a) { a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); } },
      { line: N11.at('hm', 'exp'), say: 'まず、発電所自身の正常時の履歴で学習したモデルが、日射強度と気温から各パワコンが<b>本来</b>発電すべき量を予測します。', run: function (a) { a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); } },
      { line: N11.at('peer'), say: '次に<b>同種の機器</b>を比較します。同じ空の下のパワコンは、kWpあたりほぼ同じkWhを発電するはずです。これは今日の8台分です。', run: function (a) { a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); } },
      { line: N11.at('peer'), say: fill('中央値は<b>{m}</b> kWh/kWpです。シグナルは各パワコンの生の発電量ではなく、中央値との差です。', { m: M11_MED }), run: function (a) {
        a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); a.text('rnw-a4-read', '中央値 ' + M11_MED);
      } },
      { line: N11.at('hr', 'lim'), say: fill('<b>INV-05</b>は中央値より{d}%低く、−5%のしきい値を超えています。このような急な低下は、ストリングヒューズの溶断やストリングのトリップであることが多いです。', { d: Math.abs(M11_D5) }), run: function (a) {
        a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); a.add('rnw-a4-b4', 'rnw-flag'); a.text('rnw-a4-read', 'INV-05 ' + M11_D5 + '%');
      } },
      { line: N11.at('trend'), say: fill('INV-08は{d}%低いだけなので、しきい値には引っかかりません。しかし履歴を見ると<b>じわじわ低下</b>しています。', { d: Math.abs(M11_D8) }), run: function (a) {
        a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); a.add('rnw-a4-b4', 'rnw-flag'); a.add('rnw-a4-b7', 'rnw-warn'); a.text('rnw-a4-read', 'INV-08 ' + M11_D8 + '%');
      } },
      { line: N11.at('trend'), say: fill('<b>トレンドルール</b>がこれを捉えます。7日間、1日{s}%ずつ低下しています。ゆっくりした損失は汚れや進行する損傷を示し、しきい値より数日早く見つかります。', { s: Math.abs(M11_SLOPE) }), run: function (a) {
        a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); a.add('rnw-a4-b4 rnw-a4-b7', 'rnw-flag'); a.text('rnw-a4-read', 'INV-08 ' + M11_SLOPE + '%/日');
      } },
      { line: N11.at('ha', 'cause'), say: '各アラートは<b>推定原因</b>と推奨点検とともに一覧に入るので、技術者は正しい場所から作業を始められます。', run: function (a) {
        a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); a.add('rnw-a4-b4 rnw-a4-b7', 'rnw-flag'); a.text('rnw-a4-read', 'アラート2件');
      } },
      { line: N11.at('dq', 'fb'), say: '信頼性を高めるには、まず<b>データ品質</b>（固まった・欠損したセンサー）を確認し、すべてのアラートを説明し、技術者の所見をラベルとして戻します。', run: function (a) {
        a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); a.add('rnw-a4-b4 rnw-a4-b7', 'rnw-flag'); a.text('rnw-a4-read', 'アラート2件');
      }, wait: 4200 },
      { line: N11.at('hk', 'k'), say: 'AIが失われたMWhを<b>見つけ</b>、人が<b>確認して直し</b>ます。', run: function (a) {
        a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); a.add('rnw-a4-b4 rnw-a4-b7', 'rnw-flag'); a.text('rnw-a4-read', 'アラート2件');
      } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rnw-storage': {
      facts: [
        ['MWとMWh', '出力定格と蓄電容量の違い。20 MW / 80 MWhは4時間の蓄電池'],
        ['往復効率', '放電量 ÷ 充電量。リチウムイオンでは85〜90%程度が多い'],
        ['充電率 (SOC)', '蓄電池がどれだけ満たされているか（%）'],
        ['裁定取引', '安いときに電気を買い、高いときに売ること'],
        ['収益の積み上げ', '同じ蓄電池で複数のサービスから収益を得ること：電力量、調整力、容量']
      ],
      pitfalls: [
        '最も良い日の値差を年間すべての日に当てはめる。',
        '劣化を無視する：容量はサイクルと経年で低下します。',
        '同じMWhを同時に2つのサービスに約束する。'
      ],
      uses: [
        '昼の発電を夕方へ移す太陽光+蓄電池の発電所。',
        '調整力を販売する系統用蓄電池。',
        'ピーク時の基本料金を下げる工場。'
      ],
      interview: [
        { q: '50 MW / 100 MWhの蓄電池の持続時間は？', a: '100 ÷ 50 = 定格出力で2時間です。' },
        { q: '蓄電池の事業計画に裁定取引以外の収益が必要なのはなぜですか？', a: '大きな値差は一部の日にしか生じず、蓄電池が増えるほど縮小します。調整力や容量の収入で収益が安定します。' }
      ]
    },
    'rnw-curtailment': {
      facts: [
        ['出力制御', '送配電事業者の指示や契約により、発電所の出力を発電可能量より下げること'],
        ['出力制御', '系統側の指示による発電抑制を指す日本の用語'],
        ['優先給電ルール', '供給過剰時に日本の送配電事業者が供給を減らす順番'],
        ['接続検討', '新規接続に必要な設備と増強費用を送配電事業者が調べること'],
        ['ノンファーム型接続', '増強を待たずに接続し、送電線の混雑時は出力制御を受け入れる方式']
      ],
      pitfalls: [
        'すでに出力制御があるエリアで、出力制御ゼロとして収益を試算する。',
        '送電上限がパネル容量と同じだと思い込む。',
        '出力制御の条件を読まずに接続契約に署名する。'
      ],
      uses: [
        '系統に空き容量がある用地の選定。',
        '出力制御分を吸収する蓄電池の容量設計。',
        '発電所購入前の出力制御履歴のデューデリジェンス。'
      ],
      interview: [
        { q: '出力制御が春と秋の休日に多いのはなぜですか？', a: '日射は強いのに需要が低いからです。冷暖房の負荷がなく、工場やオフィスも休みです。供給が、系統で使える量や他へ送れる量を超えることがあります。' },
        { q: '開発事業者は出力制御リスクにどう対処できますか？', a: '系統に余裕のある用地を選び、蓄電池を併設し、リスクを分担する契約を結び、エリアの出力制御の履歴とルールを確認します。' }
      ]
    },
    'rnw-ppa-fit-fip': {
      facts: [
        ['FIT', '固定価格買取制度：一定期間、kWhあたり固定価格で買い取る。日本は2012年7月から'],
        ['FIP', 'FIP制度：市場での売電にプレミアムを上乗せ。日本は2022年4月から'],
        ['参照価格', 'FIPプレミアムの算定に使う市場ベースの価格。定期的に更新される'],
        ['アグリゲーター', '複数の発電所を束ね、発電予測・取引・需給調整をまとめて行う会社'],
        ['コーポレートPPA', '発電事業者と企業の長期契約。フィジカルまたはバーチャル'],
        ['非化石証書', '電気のゼロカーボン価値を表す日本の証書。電気とは別に取引される']
      ],
      pitfalls: [
        'FIPの収入が基準価格と同じだと思い込む：発電の時間帯と参照価格によって変わります。',
        'FITからFIPへ移行する際にインバランス費用を忘れる。',
        'FITやFIPの価格を記憶で正確に引用する：年度、規模、電源によって変わります。'
      ],
      uses: [
        '新規プロジェクトの収益方式の選択。',
        '再エネ電力の目標を達成したい企業の買い手。',
        '多数の小規模FIP発電所を束ねるアグリゲーター。'
      ],
      interview: [
        { q: 'FITからFIPへ移行すると、発電所の所有者にとって何が変わりますか？', a: '収入が市場価格 + プレミアムに依存するため、タイミングが重要になります。また所有者は発電予測と需給調整を担います（多くはアグリゲーター経由）。環境価値を販売することもできます。' },
        { q: 'フィジカルPPAとバーチャルPPAの違いは？', a: 'フィジカル：電気を買い手に供給します（通常は小売電気事業者経由）。バーチャル：電気は市場で売り、市場価格との差額を金銭で精算し、証書が買い手に移ります。' }
      ]
    },
    'rnw-ai-anomaly': {
      facts: [
        ['比発電量', 'kWh/kWp：容量の異なるパワコンを比較できる'],
        ['同種比較', '同じ天候下の機器同士を比較。予測誤差に強い'],
        ['残差', '実績 − 期待値。異常検知モデルが監視するシグナル'],
        ['トレンドルール', '一定の下降傾向を検知し、固定しきい値より前にゆっくりした損失を捉える'],
        ['赤外線サーモグラフィ', 'ドローンや手持ちの赤外線カメラでモジュールのホットスポットを発見']
      ],
      pitfalls: [
        '不良データでアラートを出す：固まったセンサーは完璧な発電所に見えます。',
        'アラートが多すぎる：技術者が読まなくなります。',
        '出力制御や停止の期間を正常として学習させる。'
      ],
      uses: [
        '失われたMWhでパワコンを順位付けする集中監視センター。',
        '増速機の故障を予測する風車の振動モデル。',
        '取引と需給調整のための機械学習による発電予測。'
      ],
      interview: [
        { q: 'パワコンを気象モデルだけでなく同種の機器と比較するのはなぜですか？', a: '同種の機器は同じ空の下にあるので、予測やセンサーの誤差が打ち消し合います。周囲より劣る機器は、それ自体に問題がある可能性が高いです。' },
        { q: '異常アラートを役立つ状態に保つには？', a: 'まずデータ品質を確認し、O&Mチームとしきい値を決め、推定原因と推奨点検を付け、どのアラートが本物だったかを記録してルールを調整します。' }
      ]
    }
  });
})();
