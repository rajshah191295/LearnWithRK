/* Power Generation & Power Plants track: Advanced lessons (level 'adv'): maintenance and condition monitoring,
 * safety, regulation and risk, and digital twins and AI.
 * Same lesson() builder as core.js (kept in each file so the level files stay independent): steps point at note
 * lines by key, and every step paints its full end state. Every number on stage comes from the fixed data below,
 * with checks that throw if they drift. All companies, plants and figures are fictional. Prefix: tpowerplant-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpowerplant-', TONES = 'gray blue green red amber purple';
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (t) { return '<div class="tpowerplant-li">' + t + '</div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };

  /* lesson(o): o.pre (id prefix), o.notes [[key, line]], o.items [[id, x, y, w, h, cls, html]],
   * o.wires [[id, d, cls]], o.css0 { id: { prop: value } } (start values of any CSS a step changes),
   * o.steps [{ k: key | [keys], say, on: 'visible ids', w: 'drawn wires', set: { id: html },
   * tone: { id: tone }, css: { id: { prop: value } }, send: [[from, to, label]], flash: 'ids', wait }] */
  function lesson(o) {
    var pre = P + o.pre + '-';
    var keys = o.notes.map(function (n) { return n[0]; });
    var at = function (k) { var i = keys.indexOf(k); if (i < 0) throw new Error('power-plants ' + o.id + ': ノート行がありません: ' + k); return i; };
    var base = {}, tone0 = {}, all = [];
    var html = o.items.map(function (it) {
      if (base[it[0]] !== undefined) throw new Error('power-plants ' + o.id + ': 項目が重複しています: ' + it[0]);
      base[it[0]] = it[6]; all.push(pre + it[0]);
      var m = (' ' + it[5] + ' ').match(/ (gray|blue|green|red|amber|purple) /);
      tone0[it[0]] = m ? m[1] : '';
      return I(pre + it[0], it[1], it[2], it[6], { w: it[3] || undefined, h: it[4] || undefined, cls: it[5] + ' hidden' });
    }).join('');
    var wids = (o.wires || []).map(function (w) { return w[0]; });
    if (wids.length) html = svg(o.wires.map(function (w) { return wire(pre + w[0], w[1], { cls: w[2] || '' }); }).join('')) + html;
    var need = function (k, pool, what) { if (pool.indexOf(k) < 0) throw new Error('power-plants ' + o.id + ': 不明な ' + what + ' ' + k); };
    var list = function (s, pool, what) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { need(k, pool, what); return pre + k; }); };
    var names = Object.keys(base);
    /* start state of everything any step changes */
    var st = {};
    o.steps.forEach(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).html = base[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).tone = tone0[k]; });
      Object.keys(s.css || {}).forEach(function (k) {
        need(k, names, 'item'); st[k] = st[k] || {}; st[k].css = st[k].css || {};
        Object.keys(s.css[k]).forEach(function (p) {
          if (!o.css0 || !o.css0[k] || o.css0[k][p] === undefined) throw new Error('power-plants ' + o.id + ': 開始値がありません: ' + k + ' ' + p);
          st[k].css[p] = o.css0[k][p];
        });
      });
    });
    var steps = o.steps.map(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { st[k].html = s.set[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { st[k].tone = s.tone[k]; });
      Object.keys(s.css || {}).forEach(function (k) { Object.keys(s.css[k]).forEach(function (p) { st[k].css[p] = s.css[k][p]; }); });
      var snap = JSON.parse(JSON.stringify(st)), changed = s.set || {};
      var on = list(s.on, names, 'item'), won = list(s.w, wids, 'wire'), fl = list(s.flash, names, 'item');
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      (s.send || []).forEach(function (x) { need(x[0], names, 'item'); need(x[1], names, 'item'); });
      return {
        line: [].concat(s.k).map(at), say: s.say, wait: s.wait || 3800,
        run: function (a) {
          Object.keys(snap).forEach(function (k) {
            var v = snap[k], id = pre + k;
            if (v.html !== undefined) { if (changed[k] !== undefined && !a.instant) a.set(id, v.html); else a.text(id, v.html); }
            if (v.tone !== undefined) { a.rm(id, TONES); if (v.tone) a.add(id, v.tone); }
            if (v.css) Object.keys(v.css).forEach(function (p) { a.css(id, p, v.css[p]); });
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          wids.forEach(function (w) { if (won.indexOf(pre + w) >= 0) a.draw(pre + w); else a.rm(pre + w, 'drawn'); });
          if (fl.length) a.flash(fl);
          (s.send || []).forEach(function (x) { a.send(pre + x[0], pre + x[1], x[2]); });
        }
      };
    });
    return { level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.map(function (n) { return n[1]; }).join('\n'), html: html, steps: steps };
  }

  var S = [];

  /* ======================= 7. Maintenance: planned outages and condition monitoring ======================= */
  /* weekly vibration readings of boiler feed pump B (mm/s), fictional site limits */
  var VIB = [2.1, 2.2, 2.3, 2.6, 3.1, 3.9, 4.8], V_ALERT = 4.5, V_TRIP = 7.0;
  var V_LAST = VIB[VIB.length - 1], V_RATE = Math.round((V_LAST - VIB[VIB.length - 2]) * 10) / 10;
  var V_DAYS = Math.round((V_TRIP - V_LAST) / V_RATE * 7);
  var V_FIRST = VIB.findIndex(function (v) { return v > V_ALERT; });
  /* planned fix vs a failure (¥ million) */
  var FIX = 4, LOST_DAY = 30, OUT_DAYS = 2, REPAIR = 25, FAIL = LOST_DAY * OUT_DAYS + REPAIR;
  /* monthly peak demand index (fictional utility) */
  var MON = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  var DEM = [92, 88, 80, 72, 70, 82, 96, 100, 88, 74, 78, 90], LOWCUT = 80;
  var LOW = DEM.map(function (d, k) { return d < LOWCUT ? k : -1; }).filter(function (k) { return k >= 0; });
  if (V_RATE !== 0.9 || V_DAYS !== 17 || V_FIRST !== 6 || FAIL !== 85 || LOW.join() !== '3,4,9,10') throw new Error('pp-maintenance: data drifted');
  var VX = 70, VSX = 60, VB = 400, VSY = 35;
  var vx = function (w) { return VX + w * VSX; }, vy = function (v) { return Math.round(VB - v * VSY); };
  var PROJ_W = VIB.length - 1 + V_DAYS / 7;
  var VPATH = 'M ' + VIB.map(function (v, k) { return vx(k) + ' ' + vy(v); }).join(' L ');
  var VDOTS = VIB.map(function (v, k) { return ['vd' + k, vx(k) - 7, vy(v) - 7, 14, 14, 'tpowerplant-dot ' + (v > V_ALERT ? 'red' : 'blue'), '']; });
  var dots = function (n) { return VIB.slice(0, n).map(function (v, k) { return 'vd' + k; }).join(' '); };
  var CAL = MON.map(function (m, k) { return 'mb' + k + ' mt' + k; }).join(' ');
  var STRAT = 'st0 st1 st2';
  S.push(lesson({
    level: 'adv', id: 'pp-maintenance', pre: 'a1', title: '保守：計画停止と状態監視', pillar: '保守', file: 'maintenance.md',
    tag: '設備の<b>状態</b>を見て故障を早く見つけ、強制停止ではなく<b>計画</b>停止の中で直します。',
    notes: [
      ['h1', '# 三つの保守のやり方'],
      ['m1', '事後保全：壊れたら直す（安価で重要でない部品だけ）'],
      ['m2', '時間基準保全：決まった間隔や運転時間で整備'],
      ['m3', '状態基準保全：兆候を監視し、故障前に手を打つ'],
      ['b1', ''],
      ['h2', '# 状態監視'],
      ['c1', '回転機械の振動（ポンプ、ファン、タービン）'],
      ['c2', '油分析：金属粒子が摩耗を示す'],
      ['c3', 'サーモグラフィー：電気設備のホットスポット'],
      ['c4', 'トレンド + 警報値 → CMMS に作業指示'],
      ['b2', ''],
      ['h3', '# 計画停止'],
      ['p1', '大規模点検は需要の低い季節に'],
      ['p2', '日本ではボイラー、タービン、原子炉に法定の定期検査がある'],
      ['p3', '停止期間の長さはクリティカルパスで決まる'],
      ['b3', ''],
      ['h4', '# まとめ'],
      ['t1', '故障は早く見つけ、強制停止ではなく計画停止で直す']
    ],
    items: [
      ['st0', 30, 60, 236, 0, 'card gray tpowerplant-box', hd('事後保全') + li('壊れたら直す') + li('電球なら良いが、給水ポンプには不向き')],
      ['st1', 282, 60, 236, 0, 'card gray tpowerplant-box', hd('時間基準保全') + li('N 時間ごと・N か月ごとに整備') + li('簡単だが、健全な部品まで交換する')],
      ['st2', 534, 60, 236, 0, 'card gray tpowerplant-box', hd('状態基準保全') + li('振動・油・熱を測る') + li('<b>トレンド</b>が示したら動く')],
      ['vt', VX, 40, 520, 0, 'tpowerplant-cap', 'ボイラー給水ポンプ B · 振動 (mm/s) · 毎週の測定'],
      ['vax', VX, VB, 540, 2, 'tpowerplant-axis', ''],
      ['valert', VX, vy(V_ALERT), 520, 2, 'tpowerplant-hline amber', '<span>警報 ' + V_ALERT + '</span>'],
      ['vtrip', VX, vy(V_TRIP), 520, 2, 'tpowerplant-hline red', '<span>トリップ限界 ' + V_TRIP + '</span>'],
      ['vw0', vx(0) - 30, VB + 6, 60, 0, 'tpowerplant-axl', '1 週目'],
      ['vw6', vx(6) - 30, VB + 6, 60, 0, 'tpowerplant-axl', '7 週目'],
      ['vcard', 604, 60, 186, 0, 'card blue tpowerplant-box', '']
    ].concat(VDOTS).concat(MON.map(function (m, k) {
      return ['mb' + k, 70 + k * 56, 380 - DEM[k] * 2, 44, DEM[k] * 2, 'tpowerplant-col ' + (LOW.indexOf(k) >= 0 ? 'amber' : 'gray'), ''];
    })).concat(MON.map(function (m, k) { return ['mt' + k, 66 + k * 56, 386, 52, 0, 'tpowerplant-axl', m]; })).concat([
      ['ctitle', 70, 34, 660, 0, 'tpowerplant-cap', '月別ピーク需要（指数、架空の電力会社）· 黄色 = 停止の時期'],
      ['insp', 70, 60, 660, 0, 'card purple tpowerplant-box', ''],
      ['moral', 0, 412, 800, 0, 'moral tpowerplant-moral', '<span>早く見つけ、計画停止で直す</span>']
    ]),
    wires: [['vline', VPATH, 'tpowerplant-cool'], ['vproj', 'M ' + vx(VIB.length - 1) + ' ' + vy(V_LAST) + ' L ' + vx(PROJ_W).toFixed(1) + ' ' + vy(V_TRIP), 'tpowerplant-pump']],
    steps: [
      { k: ['h1', 'm1'], say: '<b>事後保全</b>：壊れるまで何もしません。電球なら安上がりですが、600 MW のユニットを止めかねないポンプでは非常に高くつきます。',
        on: STRAT, tone: { st0: 'red' } },
      { k: 'm2', say: '<b>時間基準保全</b>は、一定の時間や月数ごとに部品を整備します。簡単で安全ですが、問題のない部品まで開けて交換してしまいます。',
        on: STRAT, tone: { st0: 'gray', st1: 'amber' } },
      { k: 'm3', say: '<b>状態基準保全</b>は機械ごとの健全性を測り、<b>トレンド</b>が示したときに手を打ちます。必要なのはデータで、発電所はすでに持っています。',
        on: STRAT, tone: { st1: 'gray', st2: 'green' } },
      { k: ['h2', 'c1'], say: '給水ポンプ B：振動を毎週測ります。数週間は <b>' + VIB[0] + '–' + VIB[3] + ' mm/s</b> 付近で、健全です。',
        on: 'vt vax vw0 vw6 vcard ' + dots(4), w: 'vline',
        set: { vcard: hd('4 週目') + li('<b>' + VIB[3] + ' mm/s</b>') + li('正常、対応不要') } },
      { k: ['c2', 'c3'], say: 'その後、上昇します： ' + VIB[4] + ', ' + VIB[5] + ', <b>' + V_LAST + ' mm/s</b> となり、<b>' + V_ALERT + '</b> の警報ラインを超えました。油分析で金属粒子が見つかり、軸受が摩耗しています。',
        on: 'vt vax vw0 vw6 vcard valert ' + dots(7), w: 'vline', tone: { vcard: 'amber' },
        set: { vcard: hd('7 週目 · 警報') + li('<b>' + V_LAST + ' mm/s</b> > ' + V_ALERT) + li('油：金属粒子あり') + li('疑い：軸受の摩耗') } },
      { k: 'c4', say: 'トレンドは週に約 <b>' + V_RATE + ' mm/s 上昇</b>しています。このペースでは <b>' + V_TRIP + '</b> のトリップ限界まで約 <b>' + V_DAYS + ' 日</b>です。計画を立てる時間があります。',
        on: 'vt vax vw0 vw6 vcard valert vtrip ' + dots(7), w: 'vline vproj', tone: { vcard: 'red' },
        set: { vcard: hd('予測') + li('+' + V_RATE + ' mm/s／週') + li('(' + V_TRIP + ' − ' + V_LAST + ') ÷ ' + V_RATE + ' × 7') + '<div class="tpowerplant-big">≈ ' + V_DAYS + ' 日</div>' } },
      { k: 'c4', say: 'CMMS に<b>作業指示</b>を登録します：予備ポンプ A に切り替え、低負荷のときに軸受を交換します。費用は約 <b>¥' + FIX + 'M</b>。故障してユニットがトリップすれば約 <b>¥' + FAIL + 'M</b> かかります。',
        on: 'vt vax vw0 vw6 vcard valert vtrip ' + dots(7), w: 'vline vproj', tone: { vcard: 'green' },
        set: { vcard: hd('作業指示 WO-2291') + li('計画修理：<b>¥' + FIX + 'M</b>') + li('故障： ' + OUT_DAYS + ' 日 × ¥' + LOST_DAY + 'M + ¥' + REPAIR + 'M（修理）= <b>¥' + FAIL + 'M</b>') } },
      { k: ['h3', 'p1'], say: 'タービンを開放するような大きな作業では、ユニットを数週間止める必要があります。こうした<b>停止</b>は、夏と冬のピークを避けて春と秋に計画します。',
        on: CAL + ' ctitle' },
      { k: ['p2', 'p3', 'h4', 't1'], say: '日本ではボイラー、タービン、原子炉に<b>法定の定期検査</b>もあるため、その停止時期は暦の上で決まっています。故障は早く見つけ、自分で選んだ時期に直しましょう。',
        on: CAL + ' ctitle insp moral',
        set: { insp: li('電気事業法に基づくボイラー・タービンの<b>法定定期検査</b>（定期事業者検査）や、原子力規制に基づく原子炉の検査で、停止日程が決まります。他の修理も同じ期間にまとめて行います。') },
        wait: 4800 }
    ]
  }));

  /* ======================= 8. Safety, regulation and risk ======================= */
  var HAZ = [['蒸気と圧力', 'やけど、破裂', 'red'], ['回転機械', '巻き込まれ、打撃', 'amber'], ['高電圧', '感電、アークフラッシュ', 'purple'],
    ['燃料・ガス・水素', '火災、爆発', 'red'], ['放射線', '原子力発電所', 'blue']];
  /* risk register: [name, likelihood 1–5, consequence 1–5] */
  var RISK = [['発電機の水素漏れ', 2, 5], ['濡れた階段での転倒', 4, 2], ['蒸気配管の破裂', 1, 5], ['OT ネットワークへの侵入', 3, 4]];
  var SCORE = RISK.map(function (r) { return r[1] * r[2]; });
  var ORDER = SCORE.map(function (s, k) { return k; }).sort(function (x, y) { return SCORE[y] - SCORE[x]; });
  var LAYERS = [['防止', '設計、手順', 'green'], ['検知と制御', '警報、DCS', 'blue'], ['防護', 'トリップ、安全弁', 'amber'], ['緩和', '消火設備、緊急時計画', 'red']];
  if (SCORE.join() !== '10,8,5,12' || ORDER.join() !== '3,0,1,2' || LAYERS.length !== 4) throw new Error('pp-safety: data drifted');
  var MX = 120, MY = 90, CELL = 48;
  var cellXY = function (l, c) { return { x: MX + (l - 1) * CELL, y: MY + (5 - c) * CELL }; };
  var GRID = [];
  for (var gl = 1; gl <= 5; gl++) for (var gc = 1; gc <= 5; gc++) {
    var sc = gl * gc, xy = cellXY(gl, gc);
    GRID.push(['g' + gl + gc, xy.x, xy.y, CELL - 2, CELL - 2, 'tpowerplant-cell ' + (sc >= 12 ? 'red' : sc >= 6 ? 'amber' : 'green'), '']);
  }
  var GRIDIDS = GRID.map(function (g) { return g[0]; }).join(' ');
  var HZ = HAZ.map(function (h, k) { return 'hz' + k; }).join(' ');
  var ISO = 'pipe v1 v2 drn brk l1 l2 l3 gl';
  S.push(lesson({
    level: 'adv', id: 'pp-safety', pre: 'a2', title: '安全・規制・リスク', pillar: '安全', file: 'safety.md',
    tag: '発電所は膨大な<b>エネルギー</b>を抱えています。作業許可、<b>隔離</b>、独立した<b>障壁</b>、明確な規制が、それを人から遠ざけます。',
    notes: [
      ['h1', '# 発電所の危険源'],
      ['z1', '高圧蒸気、回転機械、高電圧'],
      ['z2', '燃料とガス：火災と爆発。多くの発電機は水素で冷却'],
      ['z3', '原子力：放射線と停止後の崩壊熱'],
      ['b1', ''],
      ['h2', '# 安全な作業'],
      ['w1', '作業許可：誰が、何を、いつ、どんな危険'],
      ['w2', '設備を開ける前に隔離し、ロックアウト／タグアウト'],
      ['w3', '作業前にエネルギーゼロを確認'],
      ['b2', ''],
      ['h3', '# 深層防護'],
      ['d1', '独立した複数の障壁。単一の故障では害に至らない'],
      ['d2', '防止 → 検知と制御 → 防護 → 緩和'],
      ['b3', ''],
      ['h4', '# 日本：規制するのは誰か'],
      ['j1', '火力・水力：電気事業法（経済産業省所管）'],
      ['j2', '原子力：原子力規制委員会（NRA）、2012年設置'],
      ['j3', '原子炉の新規制基準は2013年に施行'],
      ['b4', ''],
      ['h5', '# リスク = 起こりやすさ × 影響度'],
      ['r1', 'リスクを順位付けし、大きいものから減らす'],
      ['b5', ''],
      ['h6', '# まとめ'],
      ['t1', '作業許可、隔離、障壁で危険なエネルギーを安全な作業に変える']
    ],
    items: HAZ.map(function (h, k) {
      return ['hz' + k, 16 + k * 155, 60, 145, 76, 'tpowerplant-node ' + h[2], h[0] + '<small>' + h[1] + '</small>'];
    }).concat([
      ['permit', 30, 160, 330, 0, 'card amber tpowerplant-box', hd('作業許可 PTW-2-118') + li('<b>作業：</b>漏れている弁 V-31 の交換') + li('<b>危険：</b>熱水と蒸気') +
        li('<b>隔離：</b>V-30、V-32 を閉止・施錠、ドレン開、ポンプ遮断器を施錠') + li('<b>署名：</b>当直長 + 作業者')],
      ['pipe', 400, 250, 380, 10, 'tpowerplant-pipe', ''],
      ['v1', 410, 232, 70, 46, 'tpowerplant-node gray', 'V-30'],
      ['v2', 590, 232, 70, 46, 'tpowerplant-node gray', 'V-32'],
      ['drn', 500, 300, 70, 40, 'tpowerplant-node gray', 'ドレン'],
      ['brk', 690, 300, 90, 40, 'tpowerplant-node gray', '遮断器'],
      ['l1', 418, 200, 56, 0, 'tpowerplant-tag red', '施錠'],
      ['l2', 598, 200, 56, 0, 'tpowerplant-tag red', '施錠'],
      ['l3', 708, 350, 56, 0, 'tpowerplant-tag red', '施錠'],
      ['gl', 410, 140, 370, 0, 'tpowerplant-cap', ''],
      ['flt', 20, 120, 90, 0, 'tpowerplant-tag red', '故障'],
      ['regm', 30, 70, 360, 0, 'card blue tpowerplant-box', hd('火力・水力') + li('<b>電気事業法</b>（電気事業法）、所管は<b>経済産業省</b>') +
        li('発電所は保安規程を定め、有資格の主任技術者を選任します。例：電気主任技術者、ボイラー・タービン主任技術者')],
      ['regn', 410, 70, 360, 0, 'card purple tpowerplant-box', hd('原子力') + li('<b>原子力規制委員会</b>（原子力規制委員会）、<b>2012</b>年設置') +
        li('<b>2013</b>年から新規制基準。原子炉は再稼働前に審査に合格する必要がある')],
      ['rlist', 410, 90, 370, 0, 'card gray tpowerplant-box', ''],
      ['xlab', MX, MY + 5 * CELL + 4, 5 * CELL, 0, 'tpowerplant-axl', '起こりやすさ →'],
      ['ylab', 20, MY + 100, 92, 0, 'tpowerplant-axl', '影響度 ↑'],
      ['moral', 0, 404, 800, 0, 'moral tpowerplant-moral', '<span>許可・隔離・障壁で危険なエネルギーを安全に</span>']
    ]).concat(LAYERS.map(function (l, k) {
      return ['ly' + k, 140 + k * 160, 160, 140, 190, 'tpowerplant-node ' + l[2], (k + 1) + ' · ' + l[0] + '<small>' + l[1] + '</small>'];
    })).concat(GRID).concat(RISK.map(function (r, k) {
      var xy = cellXY(r[1], r[2]);
      return ['rk' + k, xy.x + 6, xy.y + 10, 34, 0, 'tpowerplant-tag gray', 'R' + (k + 1)];
    })),
    css0: { flt: { left: '20px' } },
    steps: [
      { k: ['h1', 'z1', 'z2', 'z3'], say: '発電所は膨大なエネルギーを蓄えています：高圧の<b>蒸気</b>、高速で<b>回転</b>する機械、<b>高電圧</b>、燃料と水素（多くの発電機の冷却用）、そして原子力発電所では<b>放射線</b>です。',
        on: HZ },
      { k: ['h2', 'w1'], say: '<b>作業許可</b>なしに設備を開ける人はいません。作業内容、危険、隔離すべきもの、誰が署名したかを書きます。',
        on: HZ + ' permit' },
      { k: 'w2', say: '次に<b>隔離</b>します：両側の弁を閉め、ドレンを開け、ポンプの遮断器を開き、それぞれに<b>個人用の錠</b>と札を付けます。',
        on: HZ + ' permit ' + ISO.replace(' gl', ''), tone: { v1: 'red', v2: 'red', drn: 'green', brk: 'red' } },
      { k: 'w3', say: '触る前に<b>エネルギーがないことを確認</b>します：圧力はゼロでなければなりません。違う弁を隔離したことによる事故は数多くあります。',
        on: HZ + ' permit ' + ISO, tone: { v1: 'red', v2: 'red', drn: 'green', brk: 'red' },
        set: { gl: '弁の間の圧力：<b>0.0 MPa</b>：開放してよい' } },
      { k: ['h3', 'd1', 'd2'], say: '<b>深層防護</b>：独立した複数の障壁です。ここでは異常が防止と制御をすり抜けましたが、<b>防護</b>層が害の出る前にユニットをトリップさせます。',
        on: 'ly0 ly1 ly2 ly3 flt', css: { flt: { left: '470px' } }, tone: { ly2: 'red' }, flash: 'ly2' },
      { k: ['h4', 'j1', 'j2', 'j3'], say: '日本では、火力・水力発電所の安全は<b>電気事業法</b>（経済産業省）が扱います。原子力発電所は2012年に設置された<b>原子力規制委員会</b>の規制を受け、2013年から新基準が適用されています。',
        on: 'regm regn' },
      { k: ['h5'], say: '何から直すかを決めるには、各リスクを<b>起こりやすさ × 影響度</b>のマスに置きます。この発電所のリスク台帳から四件です：',
        on: GRIDIDS + ' xlab ylab rk0 rk1 rk2 rk3 rlist',
        set: { rlist: hd('リスク台帳') + RISK.map(function (r, k) { return li('<b>R' + (k + 1) + '</b> ' + r[0] + ': ' + r[1] + ' × ' + r[2]); }).join('') } },
      { k: 'r1', say: 'スコア順で最大のリスクは <b>' + RISK[ORDER[0]][0] + '</b> (' + SCORE[ORDER[0]] + '）で、派手な蒸気配管の破裂（' + SCORE[2] + '）ではありません。大きいものから減らします。',
        on: GRIDIDS + ' xlab ylab rk0 rk1 rk2 rk3 rlist', tone: { rk3: 'red' },
        set: { rlist: hd('順位') + ORDER.map(function (k, n) { return li((n + 1) + '. <b>R' + (k + 1) + '</b> ' + RISK[k][0] + ': <b>' + SCORE[k] + '</b>'); }).join('') } },
      { k: ['h6', 't1'], say: '作業許可、隔離、独立した障壁、規制、リスクの順位付けは、どれも同じ役目を果たします：発電所のエネルギーを<b>人から遠ざける</b>ことです。',
        on: GRIDIDS + ' xlab ylab rk0 rk1 rk2 rk3 rlist moral', tone: { rk3: 'red' }, wait: 4600 }
    ]
  }));

  /* ======================= 9. Digital twins and AI ======================= */
  /* bearing temperature, °C, one value an hour: what a model of normal behaviour predicts vs the actual reading */
  var PRED = [62, 63, 63, 64, 64, 63, 63, 62], ACT = [62, 63, 64, 66, 69, 71, 74, 77], RES_LIM = 4, FIXED_ALARM = 80;
  var RES = ACT.map(function (v, k) { return v - PRED[k]; });
  var FLAG = RES.findIndex(function (r) { return r > RES_LIM; });
  var FUEL_BN = 30, GAIN = 0.5, SAVE_M = FUEL_BN * 1000 * GAIN / 100;
  if (RES.join() !== '0,0,1,2,5,8,11,15' || FLAG !== 4 || Math.max.apply(null, ACT) >= FIXED_ALARM || SAVE_M !== 150) throw new Error('pp-digital-ai: data drifted');
  var AX = 80, ASX = 60, AB = 370, ASY = 8, AMIN = 55;
  var ax = function (k) { return AX + k * ASX; }, ay = function (t) { return AB - (t - AMIN) * ASY; };
  var pth = function (arr, from, to) { var p = []; for (var k = from; k <= to; k++) p.push(ax(k) + ' ' + ay(arr[k])); return 'M ' + p.join(' L '); };
  var USES = [['異常検知', '異常なパターンを早期に発見', 'blue'], ['予知保全', '故障までの時間を推定', 'amber'],
    ['燃焼の最適化', 'より良い運転設定を提案', 'green'], ['予測', '需要、太陽光、価格', 'purple']];
  var CH = 'atitle aax ap ' + RES.map(function (r, k) { return 'rs' + k; }).join(' ');
  S.push(lesson({
    level: 'adv', id: 'pp-digital-ai', pre: 'a3', title: '発電所のデジタルツインと AI', pillar: 'デジタルと AI', file: 'digital-ai.md',
    tag: 'AI は<b>正常</b>な姿を学び、固定警報<b>より先に</b>ずれを知らせ、運転員に助言します。<b>制御</b>は運転員が持ち続けます。',
    notes: [
      ['h1', '# AI が役立つところ'],
      ['u1', '異常検知：センサーの普段と違うパターンを早く見つける'],
      ['u2', '予知保全：故障までの時間を推定'],
      ['u3', '燃焼・熱効率の最適化：より良い設定を提案'],
      ['u4', '予測：需要、太陽光出力、価格'],
      ['b1', ''],
      ['h2', '# 異常検知の手順'],
      ['a1', 'モデルが健全な履歴から正常な挙動を学ぶ'],
      ['a2', 'センサーが今いくつを示すべきかを予測'],
      ['a3', '残差 = 実測 − 予測。残差が大きいとフラグ'],
      ['b2', ''],
      ['h3', '# デジタルツイン'],
      ['d1', 'ライブデータで動くユニットのモデル：「もしも」を安全に試す'],
      ['b3', ''],
      ['h4', '# ガードレール'],
      ['g1', 'まず助言から：AI が提案し、運転員が決める'],
      ['g2', 'データは OT から一方向に出す。モデルは DCS に直接書き込まない'],
      ['g3', 'データ品質を確認：固着・故障したセンサーはモデルをだます'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', 'AI は問題を早く見つけ、制御を人に残すことで信頼を得る']
    ],
    items: USES.map(function (u, k) {
      return ['u' + k, 40 + (k % 2) * 370, 70 + Math.floor(k / 2) * 150, 350, 0, 'card ' + u[2] + ' tpowerplant-box', hd(u[0]) + li(u[1])];
    }).concat([
      ['atitle', AX, 40, 440, 0, 'tpowerplant-cap', 'タービン軸受温度 (°C) · 直近 8 時間'],
      ['aax', AX, AB, 7 * ASX + 20, 2, 'tpowerplant-axis', ''],
      ['ap', 20, ay(PRED[0]) - 8, 56, 0, 'tpowerplant-axl', PRED[0] + '°C'],
      ['afix', AX, ay(FIXED_ALARM), 7 * ASX + 20, 2, 'tpowerplant-hline red', '<span>固定警報 ' + FIXED_ALARM + '°C</span>'],
      ['flag', ax(FLAG) - 7, ay(ACT[FLAG]) - 7, 14, 14, 'tpowerplant-dot red', ''],
      ['acard', 560, 50, 226, 0, 'card blue tpowerplant-box', ''],
      ['plant', 40, 120, 170, 60, 'tpowerplant-node gray', '3号機<small>実際の発電所</small>'],
      ['twin', 310, 120, 170, 60, 'tpowerplant-node purple', 'デジタルツイン<small>モデル + ライブデータ</small>'],
      ['eng', 580, 120, 170, 60, 'tpowerplant-node green', 'エンジニア<small>「もしも」を問う</small>'],
      ['wi', 180, 230, 440, 0, 'card purple tpowerplant-box', hd('夜間に 30% 負荷で運転したら？') + li('ツイン：熱消費率 +6%、蒸気温度は制限内、追加の起動なし') + li('実機ではなくモデルで試験')],
      ['ai', 310, 110, 170, 60, 'tpowerplant-node blue', 'AI モデル<small>ヒストリアンのコピーを読む</small>'],
      ['op', 580, 60, 170, 60, 'tpowerplant-node green', '運転員<small>決める</small>'],
      ['dcs', 580, 200, 170, 60, 'tpowerplant-node gray', 'DCS<small>ユニットを制御</small>'],
      ['xno', 520, 214, 40, 0, 'tpowerplant-tag red', '✕'],
      ['frz', 40, 300, 720, 0, 'card amber tpowerplant-box', li('<b>データ品質：</b>6 時間同じ値に固着したセンサーは、モデルには「とても正常」に見えます。まず固着・欠損・範囲外のデータを確認しましょう。')],
      ['moral', 0, 404, 800, 0, 'moral tpowerplant-moral', '<span>AI は早く知らせ、制御は人が持つ</span>']
    ]).concat(RES.map(function (r, k) { return ['rs' + k, ax(k) - 24, AB + 8, 48, 0, 'tpowerplant-axl', (r > 0 ? '+' : '') + r]; })),
    wires: [['wp', pth(PRED, 0, 7), 'tpowerplant-cool'], ['wa1', pth(ACT, 0, 3), 'tpowerplant-pow'], ['wa2', pth(ACT, 3, 7), 'tpowerplant-pow'],
      ['wpt', 'M 210 150 L 308 150', 'tpowerplant-cool'], ['wte', 'M 480 150 L 578 150', 'tpowerplant-ok'],
      ['wao', 'M 480 130 L 578 95', 'tpowerplant-ok'], ['wad', 'M 480 150 L 578 225', 'tpowerplant-hot'], ['wsrc', 'M 210 150 L 308 140', 'tpowerplant-cool']],
    steps: [
      { k: ['h1', 'u1', 'u2', 'u3', 'u4'], say: '発電所の AI の仕事は主に四つです：<b>異常</b>の発見、<b>故障</b>の予測、より良い<b>設定</b>の提案、そして需要・太陽光出力・価格の<b>予測</b>です。',
        on: 'u0 u1 u2 u3' },
      { k: ['h2', 'a1', 'a2'], say: '異常検知はまず<b>正常</b>を学びます：何か月分もの健全な履歴から、負荷と冷却の条件に対して軸受温度が今<b>何度であるべきか</b>を予測します。',
        on: CH.replace(/ rs\d/g, '') + ' acard', w: 'wp',
        set: { acard: hd('正常のモデル') + li('入力：負荷、冷却水温度、油温') + li('出力：軸受温度の予測値') + li('青線 = 予測') } },
      { k: 'a2', say: '実測値（黄）は数時間、予測どおりに動きます…',
        on: CH.replace(/ rs\d/g, '') + ' acard', w: 'wp wa1',
        set: { acard: hd('0〜3 時間') + li('実測 ≈ 予測') + li('残差 ' + RES[0] + ' ～ ' + RES[3] + '°C：正常') } },
      { k: 'a3', say: '…その後、予測から離れていきます。<b>残差</b>（実測 − 予測）が ' + RES_LIM + '°C を超えたのは ' + FLAG + '時間目で、モデルが<b>フラグ</b>を立てます。',
        on: CH + ' acard flag', w: 'wp wa1 wa2', tone: { acard: 'red' },
        set: { acard: hd('フラグ発生 · 時刻 ' + FLAG) + li('残差 <b>+' + RES[FLAG] + '°C</b> > ' + RES_LIM) + li('現在 <b>+' + RES[7] + '°C</b> で上昇中') + li('→ 現場確認を依頼') } },
      { k: 'a3', say: '固定値 ' + FIXED_ALARM + '°C の警報は<b>まだ鳴っていません</b>：現在値は ' + ACT[7] + '°C です。モデルは数時間前にずれに気づきました。<b>この負荷での</b>あるべき値を知っているからです。',
        on: CH + ' acard flag afix', w: 'wp wa1 wa2', tone: { acard: 'red' }, flash: 'afix' },
      { k: 'u3', say: '最適化はわずかな割合でも効果があります：熱消費率が <b>' + GAIN + '%</b> 良くなると、年間燃料費 ¥' + FUEL_BN + ' bn に対して年に約 <b>¥' + SAVE_M + ' M</b> の節約になります。',
        on: 'u0 u1 u2 u3', tone: { u0: 'gray', u1: 'gray', u3: 'gray' }, flash: 'u2',
        set: { u2: hd(USES[2][0]) + li(USES[2][1]) + li('¥' + FUEL_BN + 'bn の燃料費 × ' + GAIN + '% = <b>¥' + SAVE_M + 'M／年</b>') } },
      { k: ['h3', 'd1'], say: '<b>デジタルツイン</b>は、ライブデータと同期させたユニットのモデルです。エンジニアは「もしも」の問いを実機ではなくツインで試します。',
        on: 'plant twin eng wi', w: 'wpt wte', send: [['plant', 'twin', 'リアルタイムデータ']] },
      { k: ['h4', 'g1', 'g2', 'g3'], say: 'ガードレール：モデルはデータの<b>コピー</b>を読み、運転員に<b>助言</b>します。DCS には決して書き込みません。そしてデータ品質を確認しましょう：固着したセンサーは完全に正常に見えます。',
        on: 'plant ai op dcs xno frz', w: 'wsrc wao wad', send: [['ai', 'op', '助言']] },
      { k: ['h5', 't1'], say: '発電所で AI が信頼を得るには、問題を早く見つけ、理由を説明し、<b>判断を人に残す</b>ことです。',
        on: 'plant ai op dcs xno frz moral', w: 'wsrc wao wad', wait: 4400 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pp-maintenance': {
      facts: [['CBM', '状態基準保全：測った状態に基づいて動く'], ['PdM', '予知保全：部品がいつ故障するかを予測'],
        ['計画停止', '点検・補修のための予定された停止'], ['強制停止', '故障による予定外の停止'],
        ['CMMS', '設備保全管理システム：作業指示、部品、履歴'], ['クリティカルパス', '依存する作業の最長の連鎖。停止期間の長さを決める']],
      pitfalls: ['警報値を一度決めたまま見直さないこと。', '状態データを集めても、誰もトレンドを見ず対応もしないこと。',
        '停止範囲を後から増やし、クリティカルパスが動いて復帰日が遅れること。'],
      uses: ['CMMS の作業指示を出す振動・油分析ダッシュボードを作る。', '需要カレンダーに合わせて停止時期を計画する。', '強制停止を避けた効果から、状態監視の投資効果を示す。'],
      interview: [{ q: '事後保全が正しい戦略になるのはどんなときですか？', a: '部品が安く、交換が簡単で、故障しても安全や生産に影響しないとき。例えば事務所の照明です。' },
        { q: '測定値が週 0.9 mm/s 上がり、トリップ限界まで 2.2 あります。あとどれくらいですか？', a: '約 2.2 ÷ 0.9 ≈ 2.4 週、つまりおよそ 17 日です。傾向が続くなら、修理を計画するには十分です。' }]
    },
    'pp-safety': {
      facts: [['PTW', '作業許可：特定の作業とその危険についての書面承認'], ['LOTO', 'ロックアウト／タグアウト：隔離点を個人用の錠で物理的に施錠する'],
        ['エネルギーゼロ', '作業前に圧力・電圧・蓄積エネルギーが残っていないことを確認すること'], ['深層防護', '独立した複数の防護層'],
        ['NRA', '原子力規制委員会（原子力規制委員会）。2012年からの日本の原子力規制機関'], ['電気事業法', '電気事業法。電気工作物に関する主な法律で、経済産業省が所管']],
      pitfalls: ['現場でエネルギーゼロを確認せず、画面上の弁開度を信じること。', '一つのセンサーや一つの電源を共有している障壁を独立とみなすこと。',
        '起こりやすさ × 影響度ではなく、派手さでリスクを順位付けすること。'],
      uses: ['作業許可と隔離のデジタルアプリを設計する。', '運転・保守部門とリスクワークショップを開く。', 'IT チームに、OT の変更に安全面の承認が必要な理由を説明する。'],
      interview: [{ q: '「エネルギーゼロを確認する」とはどういう意味ですか？', a: '隔離した後、誰かが設備を開ける前に、圧力計の確認や検電器の使用などで、圧力・電圧などの蓄積エネルギーが残っていないことを試験することです。' },
        { q: '日本の原子力安全を規制するのは誰ですか？', a: '原子力規制委員会です。福島第一原発事故の後、2012年に設置され、新規制基準は2013年に施行されました。' }]
    },
    'pp-digital-ai': {
      facts: [['異常検知', '学習した正常な挙動と異なるデータにフラグを立てること'], ['残差', '実測値 − 予測値'],
        ['デジタルツイン', 'ライブデータと同期させた設備のモデル'], ['助言モード', 'AI が提案し、人が判断して実行する'],
        ['データダイオード', '一方向のネットワーク機器：データは OT から出られるが、何も戻れない'], ['モデルドリフト', '発電所や運用が変わるにつれてモデルの精度が落ちること']],
      pitfalls: ['検知したい故障を含むデータで学習し、故障が正常に見えてしまうこと。', '誤報が多すぎて、運転員がモデルを信じなくなること。',
        '安全審査なしにモデルが DCS に直接設定値を書き込むこと。'],
      uses: ['ヒストリアンのデータから軸受・ポンプ・ファンを早期警告する。', '熱効率改善のための燃焼調整の助言。', '太陽光出力を予測して火力ユニットの起動停止計画を立てる。'],
      interview: [{ q: 'なぜモデルは固定警報より先に異常を捉えられるのですか？', a: '現在の条件であるべき値を知っているので、値が最悪ケース向けの固定限界に届くずっと前に、実測と予測の差に気づけるからです。' },
        { q: '発電所の AI のガードレールを二つ挙げてください。', a: '助言にとどめて運転員が判断すること、そしてデータは OT ネットワークから一方向にだけ出し、モデルが制御システムに書き込めないようにすることです。' }]
    }
  });
})();
