/* Renewable Energy track: Intermediate (level 'mid'). Core processes, systems, data and KPIs:
 * variability and forecasting, asset monitoring (the sample architecture: sensors → SCADA → historian →
 * analytics → alarms → work orders), and the KPIs performance ratio, availability and LCOE.
 * Same conventions as core.js: notes looked up by key, lesson() paints the full end state of every step,
 * numbers come from fixed data with a drift check. Every class and id starts with rnw- (CSS: intermediate.css).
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

  /* ======================= 5. Variability and forecasting ======================= */
  var N5 = notes('rnw-forecast', [
    ['h', '# 変動と発電予測'],
    ['', ''],
    ['hv', '# なぜ予測するのか'],
    ['bal', '- 系統は常に需給を一致させる必要がある'],
    ['var', '- 太陽と風は分刻みで変わる'],
    ['', ''],
    ['hd', '# 前日'],
    ['fc', '- 気象モデル → コマごとの予想MW'],
    ['plan', '- 予測が販売する計画値になる'],
    ['slot', '- 日本の電力市場は30分コマで取引'],
    ['', ''],
    ['ho', '# 当日'],
    ['act', '- 実績は異なる：雲、風の変化'],
    ['imb', '- コマごとの差 = インバランス (不足・余剰)'],
    ['mae', '- 誤差指標：容量比のMAE'],
    ['cost', '- 不足コマはインバランス価格で精算'],
    ['', ''],
    ['hi', '# 改善'],
    ['imp', '- 時間前の更新、衛星、全天カメラ、ML、蓄電池'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 変動は当たり前、想定外は高くつく']
  ]);
  var M5 = {
    cap: 40, start: 5, price: 20,                      /* MW, first hour, imbalance price ¥/kWh (example) */
    fc: [0, 3, 10, 18, 26, 32, 36, 38, 36, 32, 26, 18, 10, 3, 0],
    act: [0, 3, 11, 19, 27, 30, 22, 15, 24, 33, 25, 17, 9, 3, 0]
  };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var M5_F = sum(M5.fc), M5_A = sum(M5.act);
  var M5_SHORT = sum(M5.fc.map(function (f, i) { return Math.max(0, f - M5.act[i]); }));
  var M5_LONG = sum(M5.fc.map(function (f, i) { return Math.max(0, M5.act[i] - f); }));
  var M5_MAE = Math.round((M5_SHORT + M5_LONG) / M5.fc.length / M5.cap * 1000) / 10;
  var M5_COST = M5_SHORT * M5.price / 1000;            /* MWh × 1,000 × ¥ / 1,000,000 = ¥M */
  if (M5_F !== 288 || M5_A !== 238 || M5_SHORT !== 54 || M5_LONG !== 4 || M5_F - M5_A !== M5_SHORT - M5_LONG || M5_MAE !== 9.7 || M5_COST !== 1.08) throw new Error('rnw-forecast: data drifted');
  var C5 = { x0: 30, dx: 31, base: 214, k: 4.6 };
  var px5 = function (i) { return C5.x0 + i * C5.dx; }, py5 = function (v) { return C5.base - v * C5.k; };
  var line5 = function (id, xs, cls) {
    return '<path id="' + id + '" class="rnw-ln ' + cls + ' hidden" pathLength="1" d="' + xs.map(function (v, i) { return (i ? 'L' : 'M') + px5(i) + ' ' + py5(v); }).join(' ') + '"/>';
  };
  var err5 = M5.fc.map(function (f, i) {
    var a = M5.act[i]; if (a === f) return '';
    return '<rect class="rnw-err ' + (a < f ? 'rnw-short' : 'rnw-long') + '" x="' + (px5(i) - 5) + '" y="' + py5(Math.max(a, f)) + '" width="10" height="' + Math.abs(a - f) * C5.k + '"/>';
  }).join('');
  var tick5 = [6, 9, 12, 15, 18].map(function (h) { return '<text class="rnw-tick" x="' + px5(h - M5.start) + '" y="232" text-anchor="middle">' + h + ':00</text>'; }).join('');
  S.push(lesson({
    level: 'mid', id: 'rnw-forecast', title: '変動と発電予測', pillar: '運用', file: 'forecast.md',
    tag: '前日に全コマの計画を立て、予測と実際の発電の<b>差</b>を支払います。',
    code: N5.code,
    html:
      card('rnw-m1-chart', 20, 14, 520, 'blue', '<div class="hd">毎時のMW · 設備容量 40 MW</div>' +
        '<svg class="rnw-svg" width="496" height="240" viewBox="0 0 496 240" aria-hidden="true">' +
        '<line class="rnw-axis" x1="16" y1="' + C5.base + '" x2="490" y2="' + C5.base + '"/>' + tick5 +
        '<g id="rnw-m1-err" class="hidden">' + err5 + '</g>' +
        line5('rnw-m1-fc', M5.fc, 'rnw-blueln rnw-dash') + line5('rnw-m1-act', M5.act, 'rnw-amberln') + '</svg>' +
        '<div class="rnw-legend"><span class="rnw-k rnw-kb" id="rnw-m1-kf">予測</span><span class="rnw-k rnw-ka" id="rnw-m1-ka">実績</span></div>') +
      box('rnw-m1-cloud', 236, 40, 90, '<div class="rnw-cloud"></div>', 'rnw-cloudbox') +
      card('rnw-m1-plan', 560, 14, 220, 'blue', '<div class="hd">明日の計画</div>' +
        field('rnw-m1-f0', '発電予測', M5_F + ' MWh') + field('rnw-m1-f1', '前日販売', M5_F + ' MWh')) +
      card('rnw-m1-res', 560, 126, 220, 'amber', '<div class="hd">実際の結果</div>' +
        field('rnw-m1-f2', '実績', M5_A + ' MWh') + field('rnw-m1-f3', '不足', M5_SHORT + ' MWh') +
        field('rnw-m1-f4', '余剰', M5_LONG + ' MWh') + field('rnw-m1-f5', 'MAE', M5_MAE + '%')) +
      card('rnw-m1-cost', 560, 304, 220, 'red', '<div class="hd">インバランス費用</div><div class="rnw-sm">' + M5_SHORT + ' MWh × ' + kwh(M5.price) + '<br><b class="rnw-big">' + yen(M5_COST) + '</b></div>') +
      box('rnw-m1-imp', 20, 306, 520, '<span class="chip blue">時間前の更新</span> <span class="chip purple">衛星 + 全天カメラ</span> <span class="chip green">発電履歴でML</span> <span class="chip amber">蓄電池で緩衝</span>', 'rnw-chips') +
      moral('rnw-m1-moral', '変動は当たり前、想定外は高くつく'),
    vis: {
      'rnw-m1-chart': 0, 'rnw-m1-fc': 1, 'rnw-m1-kf': 1, 'rnw-m1-plan': 2, 'rnw-m1-f0': 2, 'rnw-m1-f1': 2,
      'rnw-m1-cloud': [3, 4], 'rnw-m1-act': 3, 'rnw-m1-ka': 3, 'rnw-m1-res': 3, 'rnw-m1-f2': 3, 'rnw-m1-err': 4,
      'rnw-m1-f3': 5, 'rnw-m1-f4': 5, 'rnw-m1-f5': 5, 'rnw-m1-cost': 6, 'rnw-m1-imp': 7, 'rnw-m1-moral': 8
    },
    steps: [
      { line: N5.at('h', 'hv', 'bal', 'var'), say: '太陽と風は分刻みで変わりますが、系統は常に<b>需給を一致</b>させる必要があります。だから毎MWhを事前に計画します。' },
      { line: N5.at('hd', 'fc'), say: fill('前日に、<b>発電予測</b>が気象モデルの出力をコマごとの予想MWに変えます。明日は{f} MWhです。', { f: M5_F }) },
      { line: N5.at('plan', 'slot'), say: 'その予測が<b>計画値</b>になり、前日市場で販売されます。日本の市場は30分コマで取引しますが、このグラフは1時間単位です。' },
      { line: N5.at('ho', 'act'), say: '当日、正午ごろに<b>雲</b>の帯がやってきます。実績は計画を大きく下回ります。' },
      { line: N5.at('imb'), say: '各コマの差が<b>インバランス</b>です。赤は計画に対する不足、緑は余剰です。' },
      { line: N5.at('mae'), say: fill('不足{s} MWh、余剰{l} MWh。<b>平均絶対誤差</b> (MAE) は容量の{m}%で、曇りの日として標準的な値です。', { s: M5_SHORT, l: M5_LONG, m: M5_MAE }) },
      { line: N5.at('cost'), say: fill('不足コマは<b>インバランス価格</b>で精算され、高くなることがあります。ここでは{s} MWh × {p} = 1日で<b>{c}</b>です。', { s: M5_SHORT, p: kwh(M5.price), c: yen(M5_COST) }) },
      { line: N5.at('hi', 'imp'), say: '予測を改善すれば費用は減ります。<b>時間前の更新</b>、衛星と全天カメラ、発電所自身の履歴を使った機械学習、そして蓄電池です。' },
      { line: N5.at('hk', 'k'), say: '変動は当たり前ですが、<b>想定外</b>は高くつきます。よく予測し、誤差に備えましょう。' }
    ]
  }));

  /* ======================= 6. Asset monitoring: the architecture ======================= */
  var N6 = notes('rnw-monitoring', [
    ['h', '# 設備監視：センサーから作業指示まで'],
    ['', ''],
    ['hf', '# 発電所 (OT)'],
    ['dev', '- パワコンや風車、気象計、取引用メーター'],
    ['scada', '- SCADA：数秒ごとに読み取り、設定値を送る'],
    ['gw', '- セキュアゲートウェイ：データは一方向に送出'],
    ['', ''],
    ['hc', '# クラウド (IT)'],
    ['hist', '- ヒストリアン：時系列データベース'],
    ['ana', '- 分析：期待値と実績の比較、KPI'],
    ['dash', '- ダッシュボード：制御室と所有者向けの全体表示'],
    ['alarm', '- アラーム → CMMSの作業指示 → 技術者'],
    ['', ''],
    ['hs', '# セキュリティ'],
    ['sec', '- OTとITのネットワークを分離'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- データは修理につながって初めて価値を生む']
  ]);
  var M6 = { inv: 40, tags: 25, mins: 1440, invMw: 1, down0: 10 * 60 + 42, down1: 13 * 60 + 10 };
  var M6_TAGS = M6.inv * M6.tags, M6_PTS = M6_TAGS * M6.mins;
  var M6_LOST = Math.round(M6.invMw * (M6.down1 - M6.down0) / 60 * 10) / 10;
  if (M6_TAGS !== 1000 || M6_PTS !== 1440000 || M6_LOST !== 2.5) throw new Error('rnw-monitoring: data drifted');
  var svg = LL.svg, wire = LL.wire;
  var node = function (id, x, y, w, t, head, body) { return card(id, x, y, w, t, '<div class="hd">' + head + '</div><div class="rnw-sm">' + body + '</div>', 64); };
  var setInv = function (a, t, txt) { a.rm('rnw-m2-inv', TONES); a.add('rnw-m2-inv', t); a.text('rnw-m2-invs', txt); };
  S.push(lesson({
    level: 'mid', id: 'rnw-monitoring', title: '設備監視：センサーから作業指示まで', pillar: 'システム', file: 'monitoring.md',
    tag: '構成例：発電所のセンサー → <b>SCADA</b> → ヒストリアン → 分析 → <b>アラーム</b> → 作業指示 → 修理。',
    code: N6.code,
    html:
      I('rnw-m2-ot', 10, 8, '<span class="region-l">発電所 (OT)</span>', { w: 250, h: 296, cls: 'region hidden' }) +
      I('rnw-m2-it', 452, 8, '<span class="region-l">クラウド (IT)</span>', { w: 338, h: 296, cls: 'region hidden' }) +
      svg(
        wire('rnw-m2-w0', 'M240 76 L272 138') + wire('rnw-m2-w1', 'M240 166 L272 156') + wire('rnw-m2-w2', 'M240 256 L272 174') +
        wire('rnw-m2-w3', 'M355 190 L355 222') + wire('rnw-m2-w4', 'M438 256 L452 256 L452 76 L464 76') +
        wire('rnw-m2-w5', 'M541 108 L541 132') + wire('rnw-m2-w6', 'M705 108 L705 120 L620 140') +
        wire('rnw-m2-w7', 'M541 198 L541 222') + wire('rnw-m2-w8', 'M616 166 L628 166') + wire('rnw-m2-w9', 'M705 198 L705 222') +
        wire('rnw-m2-w10', 'M705 288 L705 316')
      ) +
      node('rnw-m2-inv', 30, 44, 210, 'gray', 'パワコン ×40', '<span id="rnw-m2-invs">出力、状態、故障</span>') +
      node('rnw-m2-met', 30, 134, 210, 'gray', '気象計', '日射、気温、風') +
      node('rnw-m2-meter', 30, 224, 210, 'gray', '取引用メーター', '販売MWh、30分ごと') +
      node('rnw-m2-scada', 272, 120, 166, 'blue', '発電所SCADA', '読取 · 設定値送信') +
      node('rnw-m2-gw', 272, 224, 166, 'purple', 'セキュアゲートウェイ', '外向き一方通行') +
      node('rnw-m2-hist', 466, 44, 150, 'blue', 'ヒストリアン', '時系列データ') +
      node('rnw-m2-ana', 466, 134, 150, 'green', '分析', '期待値と実績') +
      node('rnw-m2-dash', 466, 224, 150, 'green', 'ダッシュボード', '全体を一目で') +
      node('rnw-m2-wx', 630, 44, 150, 'gray', '気象API', '予測、衛星') +
      node('rnw-m2-alarm', 630, 134, 150, 'red', 'アラーム', '<span id="rnw-m2-alt">ルール + 閾値</span>') +
      node('rnw-m2-cmms', 630, 224, 150, 'amber', 'CMMS', '作業指示') +
      card('rnw-m2-tech', 630, 316, 150, 'amber', '<div class="rnw-sm"><b>技術者</b><br><span id="rnw-m2-techs">待機中</span></div>') +
      card('rnw-m2-vol', 272, 316, 344, 'gray', '<div class="rnw-sm">' + fmt(M6_TAGS) + ' タグ × ' + fmt(M6.mins) + ' min = <b>' + fmt(M6_PTS) + '</b> 点/日</div>') +
      box('rnw-m2-sec', 10, 316, 250, '<span class="chip purple">OT ≠ ITネットワーク</span>', 'rnw-chips') +
      moral('rnw-m2-moral', 'データは修理につながって初めて価値を生む'),
    vis: {
      'rnw-m2-ot': 0, 'rnw-m2-inv': 0, 'rnw-m2-met': 0, 'rnw-m2-meter': 0, 'rnw-m2-scada': 1,
      'rnw-m2-gw': 2, 'rnw-m2-it': 2, 'rnw-m2-hist': 2, 'rnw-m2-vol': 2, 'rnw-m2-ana': 3, 'rnw-m2-wx': 3,
      'rnw-m2-dash': 4, 'rnw-m2-alarm': 5, 'rnw-m2-cmms': 6, 'rnw-m2-tech': 6, 'rnw-m2-sec': 8, 'rnw-m2-moral': 9
    },
    wires: { 'rnw-m2-w0': 1, 'rnw-m2-w1': 1, 'rnw-m2-w2': 1, 'rnw-m2-w3': 2, 'rnw-m2-w4': 2, 'rnw-m2-w5': 3, 'rnw-m2-w6': 3, 'rnw-m2-w7': 4, 'rnw-m2-w8': 5, 'rnw-m2-w9': 6, 'rnw-m2-w10': 6 },
    steps: [
      { line: N6.at('h', 'hf', 'dev'), say: '発電所はセンサーだらけです。40台のパワコン、日射と気温を測る<b>気象計</b>、販売したMWhを数える<b>取引用メーター</b>です。', run: function (a) { setInv(a, 'gray', '出力、状態、故障'); } },
      { line: N6.at('scada'), say: '<b>SCADA</b> (監視制御・データ収集) は数秒ごとにそれらを読み取り、出力上限などの設定値を送り返します。', run: function (a) { setInv(a, 'gray', '出力、状態、故障'); a.send('rnw-m2-inv', 'rnw-m2-scada', 'kW'); } },
      { line: N6.at('gw', 'hc', 'hist'), say: fill('セキュアゲートウェイがデータを時系列データベースの<b>ヒストリアン</b>に送ります。{t}タグを毎分記録すると、1日<b>{p}</b>点です。', { t: fmt(M6_TAGS), p: fmt(M6_PTS) }), run: function (a) { setInv(a, 'gray', '出力、状態、故障'); a.send('rnw-m2-gw', 'rnw-m2-hist', 'データ'); }, wait: 4000 },
      { line: N6.at('ana'), say: '<b>分析</b>は発電所のデータと気象データを組み合わせ、発電所が<b>本来</b>生むべき量とKPIを計算します。', run: function (a) { setInv(a, 'gray', '出力、状態、故障'); } },
      { line: N6.at('dash'), say: '<b>ダッシュボード</b>は全発電所を一目で示します。制御室、アセットマネージャー、所有者向けです。', run: function (a) { setInv(a, 'gray', '出力、状態、故障'); } },
      { line: N6.at('alarm'), say: '10:42、パワコン<b>INV-07</b>がトリップします。アラームルールが月末ではなく数分以内に検知します。', run: function (a) {
        setInv(a, 'red', 'INV-07 停止'); a.text('rnw-m2-alt', 'INV-07 停止'); a.send('rnw-m2-ana', 'rnw-m2-alarm', '!', 'bad');
      } },
      { line: N6.at('alarm'), say: 'アラームがCMMS (保全管理システム) で<b>作業指示</b>を起票します。技術者が適切な予備部品を持って出動します。', run: function (a) {
        setInv(a, 'red', 'INV-07 停止'); a.text('rnw-m2-alt', 'INV-07 停止'); a.text('rnw-m2-techs', '作業指示：INV-07');
      } },
      { line: N6.at('dash'), say: fill('INV-07は13:10に復旧します。失われた電力量 約<b>{l} MWh</b>が記録され、稼働率や保証請求に実数が使われます。', { l: M6_LOST }), run: function (a) {
        setInv(a, 'green', '40台すべて稼働'); a.text('rnw-m2-alt', '13:10 解除'); a.text('rnw-m2-techs', '完了：ファン交換');
      } },
      { line: N6.at('hs', 'sec'), say: 'セキュリティも重要です。発電所の制御ネットワーク (<b>OT</b>、制御技術) は事務所のITから分離し、データは警備された1つのゲートウェイから出ます。', run: function (a) {
        setInv(a, 'green', '40台すべて稼働'); a.text('rnw-m2-alt', '13:10 解除'); a.text('rnw-m2-techs', '完了：ファン交換');
      } },
      { line: N6.at('hk', 'k'), say: 'センサー、SCADA、ダッシュボードは始まりにすぎません。データは<b>修理</b>につながって初めて価値を生みます。', run: function (a) {
        setInv(a, 'green', '40台すべて稼働'); a.text('rnw-m2-alt', '13:10 解除'); a.text('rnw-m2-techs', '完了：ファン交換');
      } }
    ]
  }));

  /* ======================= 7. KPIs: PR, availability, LCOE ======================= */
  var N7 = notes('rnw-kpis', [
    ['h', '# KPI：性能比、稼働率、LCOE'],
    ['', ''],
    ['hp', '# 性能比 (PR)'],
    ['ref', '- 基準発電量 = MWp × 日射量 (kWh/m²) ÷ 1 kW/m²'],
    ['loss', '- 損失：熱、汚れ、パワコンとケーブル、停止'],
    ['pr', '- PR = 実績MWh ÷ 基準MWh'],
    ['prg', '- 天候の影響を除外：良好なら約80%以上'],
    ['', ''],
    ['ha', '# 稼働率'],
    ['av', '- 稼働可能時間 ÷ 可能時間。良好なら99%超'],
    ['', ''],
    ['hl', '# LCOE (均等化発電原価)'],
    ['lc', '- (年間資本費 + opex) ÷ 年間MWh'],
    ['lcg', '- 販売できる価格を下回る必要がある'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- PR：どれだけ良く · 稼働率：どれだけ頻繁に · LCOE：採算は']
  ]);
  var M7 = {
    mwp: 50, irr: 150, actual: 6150,
    losses: [['熱', 450], ['汚れ', 300], ['パワコン', 375], ['停止', 225]],
    invs: 40, hours: 360, lostH: 115,
    capex: 6400, rate: 0.05, life: 20, opex: 160, mwh: 52560, price: 14
  };
  var M7_REF = M7.mwp * M7.irr;
  var M7_LOSS = M7.losses.reduce(function (s, l) { return s + l[1]; }, 0);
  var M7_PR = Math.round(M7.actual / M7_REF * 100);
  var M7_ALL = M7.invs * M7.hours, M7_AV = Math.round((1 - M7.lostH / M7_ALL) * 1000) / 10;
  var M7_CRF = M7.rate * Math.pow(1 + M7.rate, M7.life) / (Math.pow(1 + M7.rate, M7.life) - 1);
  var M7_ANN = Math.round(M7.capex * M7_CRF);
  var M7_LCOE = Math.round((M7_ANN + M7.opex) / M7.mwh * 1000 * 10) / 10;   /* ¥M per MWh → ¥/kWh */
  if (M7_REF !== 7500 || M7_REF - M7_LOSS !== M7.actual || M7_PR !== 82 || M7_ALL !== 14400 || M7_AV !== 99.2 || M7_ANN !== 514 || M7_LCOE !== 12.8 || !(M7_LCOE < M7.price)) throw new Error('rnw-kpis: data drifted');
  var C7 = { x0: 14, dx: 68, bw: 50, base: 140, k: 120 / M7_REF };
  var wf = [], run7 = M7_REF;
  wf.push('<rect id="rnw-m3-b0" class="rnw-bar rnw-wfb hidden" x="' + C7.x0 + '" y="' + (C7.base - M7_REF * C7.k) + '" width="' + C7.bw + '" height="' + M7_REF * C7.k + '"/>' +
    '<text class="rnw-tick" x="' + (C7.x0 + 25) + '" y="' + (C7.base - M7_REF * C7.k - 5) + '" text-anchor="middle">' + fmt(M7_REF) + '</text>');
  M7.losses.forEach(function (l, i) {
    var x = C7.x0 + (i + 1) * C7.dx, top = C7.base - run7 * C7.k;
    wf.push('<g id="rnw-m3-b' + (i + 1) + '" class="hidden"><rect class="rnw-bar rnw-neg" x="' + x + '" y="' + top + '" width="' + C7.bw + '" height="' + l[1] * C7.k + '"/>' +
      '<text class="rnw-tick" x="' + (x + 25) + '" y="' + (top - 5) + '" text-anchor="middle">−' + l[1] + '</text></g>');
    run7 -= l[1];
  });
  wf.push('<rect id="rnw-m3-b5" class="rnw-bar rnw-pos hidden" x="' + (C7.x0 + 5 * C7.dx) + '" y="' + (C7.base - M7.actual * C7.k) + '" width="' + C7.bw + '" height="' + M7.actual * C7.k + '"/>');
  var wfl = ['基準'].concat(M7.losses.map(function (l) { return l[0]; })).concat(['実績']).map(function (t, i) {
    return '<text class="rnw-lbl" x="' + (C7.x0 + i * C7.dx + 25) + '" y="' + (C7.base + 16) + '" text-anchor="middle">' + t + '</text>';
  }).join('');
  var good7 = function (a, on) { a.rm('rnw-m3-f4 rnw-m3-av2 rnw-m3-l2', 'rnw-good'); if (on) a.add('rnw-m3-f4 rnw-m3-av2 rnw-m3-l2', 'rnw-good'); };
  S.push(lesson({
    level: 'mid', id: 'rnw-kpis', title: 'KPI：性能比、稼働率、LCOE', pillar: 'KPI', file: 'kpis.md',
    tag: '所有者が必ず求める3つの数字：<b>PR</b> (どれだけ良く)、<b>稼働率</b> (どれだけ頻繁に)、<b>LCOE</b> (採算は合うか) です。',
    code: N7.code,
    html:
      card('rnw-m3-pr', 20, 14, 300, 'amber', '<div class="hd">6月 · 50 MWp 太陽光発電所</div>' +
        field('rnw-m3-f0', '日射量', M7.irr + ' kWh/m²') + field('rnw-m3-f1', 'フル日照時間', M7.irr + ' h') +
        field('rnw-m3-f2', '基準発電量', fmt(M7_REF) + ' MWh') + field('rnw-m3-f3', '実績 (メーター)', fmt(M7.actual) + ' MWh') +
        field('rnw-m3-f4', 'PR', M7_PR + '%')) +
      card('rnw-m3-wf', 340, 14, 440, 'gray', '<div class="hd">基準から実績へ (MWh)</div>' +
        '<svg class="rnw-svg" width="416" height="164" viewBox="0 0 416 164" aria-hidden="true"><line class="rnw-axis" x1="6" y1="' + C7.base + '" x2="412" y2="' + C7.base + '"/>' +
        wf.join('') + '<g id="rnw-m3-wl" class="hidden">' + wfl + '</g></svg>') +
      card('rnw-m3-av', 20, 242, 300, 'blue', '<div class="hd">稼働率</div>' +
        field('rnw-m3-av0', '可能パワコン時間', fmt(M7_ALL)) + field('rnw-m3-av1', '損失時間', M7.lostH) + field('rnw-m3-av2', '稼働率', M7_AV + '%')) +
      card('rnw-m3-lc', 340, 242, 440, 'purple', '<div class="hd">LCOE</div>' +
        field('rnw-m3-l0', '年間費用：資本 + opex', yen(M7_ANN) + ' + ' + yen(M7.opex)) +
        field('rnw-m3-l1', '年間発電量', fmt(M7.mwh) + ' MWh') +
        field('rnw-m3-l2', 'LCOEと販売価格', kwh(M7_LCOE) + ' < ' + kwh(M7.price))) +
      moral('rnw-m3-moral', 'PR：どれだけ良く · 稼働率：どれだけ頻繁に · LCOE：採算は'),
    vis: {
      'rnw-m3-pr': 0, 'rnw-m3-f0': 0, 'rnw-m3-f1': 0, 'rnw-m3-f2': 1, 'rnw-m3-wf': 1, 'rnw-m3-b0': 1, 'rnw-m3-wl': 1,
      'rnw-m3-b1': 2, 'rnw-m3-b2': 2, 'rnw-m3-b3': 2, 'rnw-m3-b4': 2, 'rnw-m3-f3': 3, 'rnw-m3-b5': 3, 'rnw-m3-f4': 4,
      'rnw-m3-av': 5, 'rnw-m3-av0': 5, 'rnw-m3-av1': 5, 'rnw-m3-av2': 5, 'rnw-m3-lc': 6, 'rnw-m3-l0': 6, 'rnw-m3-l1': 6, 'rnw-m3-l2': 7, 'rnw-m3-moral': 9
    },
    steps: [
      { line: N7.at('h', 'hp'), say: fill('50 MWpの太陽光発電所の6月。日射量は<b>{i} kWh/m²</b>でした。1 kW/m²のフル日照に換算すると{i}「フル日照時間」です。', { i: M7.irr }), run: function (a) { good7(a, false); } },
      { line: N7.at('ref'), say: fill('損失がまったくなければ、50 MWp × {i} hで<b>{r} MWh</b>になります。これが基準発電量です。', { i: M7.irr, r: fmt(M7_REF) }), run: function (a) { good7(a, false); } },
      { line: N7.at('loss'), say: fill('実際の発電所は途中でエネルギーを失います。<b>熱</b>、汚れ、パワコンとケーブルの損失、停止で、合計{l} MWhです。', { l: fmt(M7_LOSS) }), run: function (a) { good7(a, false); } },
      { line: N7.at('pr'), say: fill('メーターは<b>{a} MWh</b>を示します。実績 ÷ 基準が<b>性能比</b> (PR) です。', { a: fmt(M7.actual) }), run: function (a) { good7(a, false); } },
      { line: N7.at('prg'), say: fill('PR = {a} ÷ {r} = <b>{p}%</b>。天候の影響が除かれるので、晴れの月と曇りの月を公平に比べられます。', { a: fmt(M7.actual), r: fmt(M7_REF), p: M7_PR }), run: function (a) { good7(a, false); } },
      { line: N7.at('ha', 'av'), say: fill('<b>稼働率</b>は設備が稼働可能だったかを問います。{h}パワコン時間のうち{l}時間が失われ、稼働率は<b>{v}%</b>です。', { l: M7.lostH, h: fmt(M7_ALL), v: M7_AV }), run: function (a) { good7(a, false); } },
      { line: N7.at('hl', 'lc'), say: '<b>LCOE</b>は発電所の寿命を通じた1 MWhあたりの真のコストを問います。年間の資本費とopexを年間発電量で割ります。', run: function (a) { good7(a, false); } },
      { line: N7.at('lc', 'lcg'), say: fill('{c}を20年・5%で分割すると年{y}です。opex {o}を加えるとLCOE ≈ <b>{l}</b>で、販売価格{p}を下回ります。', { c: yen(M7.capex), y: yen(M7_ANN), o: yen(M7.opex), l: kwh(M7_LCOE), p: kwh(M7.price) }), run: function (a) { good7(a, false); }, wait: 4400 },
      { line: N7.at('prg', 'av', 'lcg'), say: '良好の目安：最新の発電所ならPRは<b>80%以上</b>、稼働率は<b>99%</b>超、LCOEは販売できる価格を下回ること。', run: function (a) { good7(a, true); } },
      { line: N7.at('hk', 'k'), say: 'PRは<b>どれだけ良く</b>動くか、稼働率は<b>どれだけ頻繁に</b>動くか、LCOEは<b>採算</b>が合うかを示します。', run: function (a) { good7(a, true); } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rnw-forecast': {
      facts: [
        ['NWP', '数値予報：天気予報の基盤となる物理モデル'],
        ['前日市場', '翌日の電力を今日取引します。日本ではJEPXで30分コマごとに取引されます'],
        ['インバランス', 'コマごとの計画値と実績の差。インバランス価格で精算されます'],
        ['MAE / nMAE', '平均絶対誤差。発電所どうしを比べられるよう、容量で割ることが多いです'],
        ['時間前 (当日)', '当日、受け渡しの直前に行う取引と発電予測の更新']
      ],
      pitfalls: [
        '発電予測を1日の合計で評価すること。合計では誤差が打ち消し合いますが、コマごとでは打ち消されません。',
        'コストの非対称性を無視すること。不足は余剰より高くつくことがあります。',
        '出力制御や停止が残ったままのデータでモデルを学習させること。'
      ],
      uses: [
        'トレーダーやアグリゲーターによる前日市場への入札と当日の修正。',
        '送配電事業者が風の強い日や晴れの日に向けて予備力を計画すること。',
        '発電量の少ない日に保守を計画すること。'
      ],
      interview: [
        { q: 'MAEを発電所の容量で割ることが多いのはなぜですか？', a: '規模の違う発電所を比べられるようにするためです。4 MWの誤差は400 MWの発電所では小さく、10 MWの発電所では非常に大きいからです。' },
        { q: '太陽光発電所のインバランスコストを減らす方法を3つ挙げてください。', a: '発電予測の改善（衛星、全天カメラ、ML）、当日の予測更新と取引、そして蓄電池やアグリゲーターによる多数の発電所の束ねといった柔軟性の確保です。' }
      ]
    },
    'rnw-monitoring': {
      facts: [
        ['SCADA', '監視制御・データ収集システム。発電所の機器を読み取り、指令を送ります'],
        ['ヒストリアン', 'タイムスタンプ付きの値（タグ）を大量に扱うためのデータベース'],
        ['タグ', '1つの計測信号。例：INV-07のAC出力'],
        ['CMMS', '保守管理システム。作業指示、予備品、履歴を管理します'],
        ['OT / IT', '制御技術（発電所の制御）と情報技術（オフィスとクラウド）']
      ],
      pitfalls: [
        'アラームの洪水。重要度の低い数百件のアラームが、本当に重要な1件を埋もれさせます。',
        '固まった値や欠損したセンサーデータを実際の値として扱うこと。',
        '厳格なセキュリティなしに発電所の制御へのリモートアクセスを開くこと。'
      ],
      uses: [
        '数百か所の発電所を監視する遠隔運用センター。',
        '記録された停止時間をもとにした、メーカーへの保証・稼働率の請求。',
        'ヒストリアンから直接作成するオーナー向け月次報告。'
      ],
      interview: [
        { q: '監視中の発電所でパワコンがトリップしたとき、何が起きるか順に説明してください。', a: 'SCADAが故障コードを検知し、データがヒストリアンに届き、アラームルールが発報し、CMMSで作業指示が作成され、技術者が修理し、停止時間と損失電力量がKPI用に記録されます。' },
        { q: 'OTとITのネットワークを分けるのはなぜですか？', a: '発電所の制御システムは物理的な設備を動かします。管理されたゲートウェイを1つだけ置いて分離することで、攻撃者やオフィスのITトラブルが及ぶ範囲を限定できます。' }
      ]
    },
    'rnw-kpis': {
      facts: [
        ['性能比 (PR)', '実績発電量 ÷ (DC容量 × 日射量 ÷ 1 kW/m²)。目安は80%以上'],
        ['稼働率', '稼働可能な時間（または電力量）÷ 全時間。何を数えるかは契約で定めます'],
        ['LCOE', '均等化発電原価。ライフサイクル全体でのMWhあたりコスト'],
        ['CRF', '資本回収係数。一括の金額を、所定の利率で毎年同額の支払いに換算します'],
        ['比発電量', '期間内のkWpあたりkWh。太陽光発電所を手早く比較できます']
      ],
      pitfalls: [
        'PRではなく設備利用率で月ごとに比較すること。天候の影響が大きすぎます。',
        '汚れた日射計を使うこと。PRが実際より良く見えます。',
        '前提となる割引率と耐用年数を示さずにLCOEを示すこと。'
      ],
      uses: [
        'オーナーと金融機関向けの月次報告。',
        'PRや稼働率の保証付きO&M契約。',
        '投資前の技術やサイトの比較。'
      ],
      interview: [
        { q: '発電所の発電量が昨年6月より少なくなりました。性能が落ちたのでしょうか？', a: 'そうとは限りません。まずPRを確認します。日射量が少なければ、PRは変わらず発電量だけが下がります。PRが下がった場合にのみ、発電所に原因があるといえます。' },
        { q: '太陽光のLCOEを最も左右するのは何ですか？', a: '設備投資と資本コスト、次に発電量です。燃料は無料なので、資金調達の条件が大きく効きます。' }
      ]
    }
  });
})();
