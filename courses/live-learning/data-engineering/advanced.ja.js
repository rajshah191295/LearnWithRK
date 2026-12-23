/* Data Engineering track — advanced lessons (level 'adv'): streaming windows & watermarks,
 * data contracts at the pipeline boundary, change data capture. Stage is 800 x 450 px.
 * Step `line` numbers are 0-indexed lines of `code`. Every number on stage is computed from the
 * fixed data below and checked (throws if it drifts); every step sets its end state, so
 * fast-forward lands on the same picture as playback. Styles: advanced.css (every class den-b-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'den-b-';
  /* 'a b c' -> 'den-b-a den-b-b den-b-c' (ids are always built from fixed keys, never display text) */
  var q = function (s) { return String(s).trim().split(/\s+/).map(function (x) { return P + x; }).join(' '); };
  var must = function (ok, what) { if (!ok) throw new Error('data-engineering advanced: ' + what); };
  var sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var field = function (label, id) { return '<div class="field"><i>' + label + '</i><b id="' + P + id + '">–</b></div>'; };
  var minus = function (n) { return n < 0 ? '−' + Math.abs(n) : '' + n; };

  /* small table: title 26px, header 22px, rows 26px. ids: <id>-r<k>, <id>-r<k>-c<j>, <id>-tn */
  var tbl = function (id, x, y, name, cols, rows, o) {
    o = o || {};
    var w = sum(cols.map(function (c) { return c[1]; }));
    var h = '<div class="den-b-tn" id="' + id + '-tn">' + name + '</div>';
    h += '<div class="den-b-tr den-b-th">' + cols.map(function (c) {
      return '<span class="den-b-td" style="width:' + c[1] + 'px">' + c[0] + '</span>';
    }).join('') + '</div>';
    rows.forEach(function (r, k) {
      var rid = id + '-r' + k;
      h += '<div class="den-b-tr ' + (o.rowCls || '') + '" id="' + rid + '">' + r.map(function (v, j) {
        return '<span class="den-b-td" id="' + rid + '-c' + j + '" style="width:' + cols[j][1] + 'px">' + v + '</span>';
      }).join('') + '</div>';
    });
    return I(id, x, y, h, { w: w + 3, cls: 'den-b-tbl ' + (o.cls || '') });
  };
  var ROWST = 'den-b-scan den-b-ok den-b-bad den-b-warn den-b-gone den-b-skip';

  var S = [];

  /* ======================= 1. Streaming & windows ======================= */
  var SW_EV = [['e1', 5], ['e2', 22], ['e3', 41], ['e4', 58], ['e5', 67], ['e6', 88],
    ['e7', 95], ['e8', 130], ['e9', 52], ['e10', 150]];          /* (id, event time s) in arrival order */
  var SW_SIZE = 60, SW_LATE = 10, SW_LATE2 = 90;
  var SW_WIN = [0, 60, 120];
  var swRun = function (late) {
    var counts = {}, closed = {}, maxT = 0;
    return SW_EV.map(function (e, k) {
      var w = Math.floor(e[1] / SW_SIZE) * SW_SIZE, st = { k: k, w: w, drop: !!closed[w], emit: [] };
      if (!st.drop) {
        counts[w] = (counts[w] || 0) + 1;
        maxT = Math.max(maxT, e[1]);
        Object.keys(counts).map(Number).sort(function (x, y) { return x - y; }).forEach(function (s) {
          if (!closed[s] && s + SW_SIZE <= maxT - late) { closed[s] = true; st.emit.push([s, counts[s]]); }
        });
      }
      st.maxT = maxT; st.wm = maxT - late;
      st.counts = JSON.parse(JSON.stringify(counts)); st.closed = JSON.parse(JSON.stringify(closed));
      return st;
    });
  };
  var SW1 = swRun(SW_LATE), SW2 = swRun(SW_LATE2);
  var swEmits = function (run) {
    var r = []; run.forEach(function (st) { st.emit.forEach(function (e) { r.push([e[0], e[1], st.k]); }); }); return r;
  };
  var SW1E = swEmits(SW1), SW2E = swEmits(SW2);
  var SW1D = SW1.filter(function (st) { return st.drop; }).map(function (st) { return st.k; });
  var SW2D = SW2.filter(function (st) { return st.drop; }).map(function (st) { return st.k; });
  var SW_SL = [0, 30, 60, 90, 120].map(function (s) {
    return SW_EV.filter(function (e) { return e[1] >= s && e[1] < s + SW_SIZE; }).length;
  });
  var SW_END = SW1[SW_EV.length - 1];
  must(JSON.stringify(SW1E) === '[[0,4,5],[60,3,7]]' && SW1D.join() === '8' &&
    JSON.stringify(SW2E) === '[[0,5,9]]' && SW2D.length === 0 &&
    SW1[4].wm === 57 && SW1[5].wm === 78 && SW1[7].wm === 120 && SW_END.wm === 140 &&
    SW_END.counts[120] === 2 && SW_SL.join() === '5,5,3,2,2', 'streaming data');

  var swX = function (t) { return Math.round(60 + t * 3.8); };
  var SW_DY = [104, 140];
  var swOut = [];   /* output lines: [arrival index, html] */
  SW1E.forEach(function (e) { swOut.push([e[2], 'emit [' + e[0] + ', ' + (e[0] + SW_SIZE) + ') → <b>' + e[1] + '</b> 件']); });
  SW1D.forEach(function (k) { swOut.push([k, SW_EV[k][0] + ' (' + SW_EV[k][1] + ' s) → 遅延のため<b>破棄</b>']); });
  swOut.sort(function (x, y) { return x[0] - y[0]; });

  var swState = function (a, k) {
    var st = SW1[k];
    SW_EV.forEach(function (e, j) {
      var d = P + 'sw-d' + j;
      if (j <= k) {
        a.show(d); a.add(P + 'sw-c' + j, 'den-b-used');
        tone(a, d, SW1[j].drop ? 'red' : st.closed[SW1[j].w] ? 'green' : 'blue');
      }
    });
    SW_WIN.forEach(function (s, i) {
      a.text(P + 'sw-w' + i + 'c', '' + (st.counts[s] || 0));
      tone(a, P + 'sw-w' + i, st.closed[s] ? 'green' : 'blue');
    });
    a.move(P + 'sw-wm', swX(Math.max(0, st.wm)) - 1, 58);
    a.text(P + 'sw-wml', 'ウォーターマーク ' + minus(st.wm) + ' s');
    a.text(P + 'sw-f0', st.maxT + ' s');
    a.text(P + 'sw-f1', minus(st.wm) + ' s');
    var cl = SW_WIN.filter(function (s) { return st.closed[s]; });
    a.text(P + 'sw-f2', cl.length ? cl.map(function (s) { return '[' + s + ',' + (s + SW_SIZE) + ')'; }).join(' ') : 'なし');
    var dr = SW1D.filter(function (j) { return j <= k; });
    a.text(P + 'sw-f3', dr.length ? dr.map(function (j) { return SW_EV[j][0]; }).join(', ') : 'なし');
    swOut.forEach(function (o, i) { if (o[0] <= k) a.show(P + 'sw-o' + i); });
  };
  /* animate arrivals from..to (inclusive); the last call sets the end state */
  var swArrive = function (a, from, to, gap) {
    range(to - from + 1).forEach(function (n) {
      var k = from + n;
      a.later(n * (gap || 520), function () { a.spawn(P + 'sw-d' + k, P + 'sw-c' + k); swState(a, k); });
    });
  };

  S.push({
    level: 'adv', id: 'streaming-windows', title: 'ストリーミングとウィンドウ', pillar: 'ストリーミング', file: 'windows.py',
    tag: '終わりのないストリームを<b>イベント時刻</b>に基づく<b>時間ウィンドウ</b>で集計し、ウィンドウがいつ完了したかは<b>ウォーターマーク</b>に決めさせます。',
    code: [
      'EVENTS = [  # (id, event time in s)',
      '    ("e1", 5), ("e2", 22), ("e3", 41),',
      '    ("e4", 58), ("e5", 67), ("e6", 88),',
      '    ("e7", 95), ("e8", 130), ("e9", 52),',
      '    ("e10", 150)]   # in arrival order',
      'SIZE, LATE = 60, 10   # seconds',
      '',
      'def window(t):        # tumbling window',
      '    return t // SIZE * SIZE   # its start',
      '',
      'counts, closed, max_t = {}, set(), 0',
      'for eid, t in EVENTS:',
      '    w = window(t)',
      '    if w in closed:',
      '        print("late, dropped:", eid)',
      '        continue',
      '    counts[w] = counts.get(w, 0) + 1',
      '    max_t = max(max_t, t)',
      '    wm = max_t - LATE     # watermark',
      '    for s in sorted(set(counts) - closed):',
      '        if s + SIZE <= wm:   # all in',
      '            closed.add(s)',
      '            print("emit", s, counts[s])',
      '# emit 0 4 | emit 60 3 | late: e9',
      '# sliding: size 60, a new one every 30 s'
    ].join('\n'),
    html: svg(
      '<path id="' + P + 'sw-ax" class="wire den-b-axis" d="M' + swX(0) + ',206 L' + (swX(180) + 12) + ',206" pathLength="1" marker-end="url(#m-arrow)"/>'
    ) +
      I(P + 'sw-al', 16, 15, '到着順 →', { cls: 'label hidden' }) +
      SW_EV.map(function (e, k) {
        return I(P + 'sw-c' + k, 80 + k * 66, 8, '<b>' + e[0] + '</b> ' + e[1] + 's', { w: 60, cls: 'den-b-evc hidden' });
      }).join('') +
      SW_WIN.map(function (s, i) {
        return I(P + 'sw-w' + i, swX(s) + 2, 62, '<span class="den-b-wl">[' + s + ', ' + (s + SW_SIZE) + ')</span>' +
          '<b class="den-b-wc" id="' + P + 'sw-w' + i + 'c">0</b>', { w: swX(s + SW_SIZE) - swX(s) - 4, h: 138, cls: 'den-b-win blue hidden' });
      }).join('') +
      SW_EV.map(function (e, k) {
        return I(P + 'sw-d' + k, swX(e[1]) - 17, SW_DY[k % 2], e[0], { w: 34, h: 24, cls: 'den-b-dot blue hidden' });
      }).join('') +
      [0, 30, 60, 90, 120, 150, 180].map(function (t) {
        return I(P + 'sw-t' + t, swX(t) - 20, 211, t + ' s', { w: 40, cls: 'den-b-tick hidden' });
      }).join('') +
      I(P + 'sw-wm', swX(0) - 1, 58, '<span class="den-b-wml" id="' + P + 'sw-wml">ウォーターマーク</span>', { w: 2, h: 150, cls: 'den-b-wm hidden' }) +
      [0, 30, 60, 90, 120].map(function (s, i) {
        return I(P + 'sw-s' + i, swX(s) + 2, 232 + (i % 2) * 24, '[' + s + ', ' + (s + SW_SIZE) + ') · <b>' + SW_SL[i] + '</b>',
          { w: swX(s + SW_SIZE) - swX(s) - 4, h: 20, cls: 'den-b-slide purple hidden' });
      }).join('') +
      I(P + 'sw-st', 16, 288, '<div class="hd">ストリームの状態</div><div class="den-b-g2">' +
        field('最大イベント時刻 t', 'sw-f0') + field('ウォーターマーク', 'sw-f1') + field('クローズ済み', 'sw-f2') + field('破棄', 'sw-f3') +
        '</div>', { w: 420, cls: 'card blue hidden' }) +
      I(P + 'sw-out', 452, 288, '<div class="hd">出力された結果</div>' + swOut.map(function (o, i) {
        return '<div class="den-b-ol hidden" id="' + P + 'sw-o' + i + '">' + o[1] + '</div>';
      }).join(''), { w: 332, cls: 'card green hidden' }) +
      I(P + 'sw-cmp', 16, 288, '<div class="hd">ウィンドウ [0, 60) における LATE のトレードオフ</div>' +
        '<div class="den-b-cmp"><span>LATE = ' + SW_LATE + ' s</span><span>件数 <b>' + SW1E[0][1] + '</b></span><span>確定まで <b>' +
        (SW1E[0][2] + 1) + '</b> 件の到着</span><span>' + SW1D.length + ' 件破棄 (' + SW_EV[SW1D[0]][0] + ')</span></div>' +
        '<div class="den-b-cmp"><span>LATE = ' + SW_LATE2 + ' s</span><span>件数 <b>' + SW2E[0][1] + '</b></span><span>確定まで <b>' +
        (SW2E[0][2] + 1) + '</b> 件の到着</span><span>' + SW2D.length + ' 件破棄</span></div>',
      { w: 768, cls: 'card amber hidden' }) +
      moral('sw-moral', 410, 'イベント時刻でウィンドウを切り、ウォーターマークでウィンドウの完了を判断する'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'ShopCo のアプリはクリックイベントをストリーミングで送ります。各イベントは<b>イベント時刻</b>、つまりクリックが起きた時刻を持っています。イベントはその順番どおりには届きません。', run: function (a) {
        a.show(P + 'sw-al');
        SW_EV.forEach(function (e, k) { a.later(k * 90, function () { a.show(P + 'sw-c' + k); }); });
      }, wait: 2600 },
      { line: [5, 7, 8], say: '<b>タンブリングウィンドウ</b>は、時間を重ならない固定の区間に区切ります：[0, 60)、[60, 120)、[120, 180)。<code>t // 60 * 60</code> で区間の開始時刻が得られます。', run: function (a) {
        a.draw(P + 'sw-ax');
        a.show(q('sw-t0 sw-t30 sw-t60 sw-t90 sw-t120 sw-t150 sw-t180'));
        a.later(300, function () { a.show(q('sw-w0 sw-w1 sw-w2')); });
      }, wait: 2600 },
      { line: [10, 11, 12, 16, 17], say: 'イベントが届くたびに、そのウィンドウのカウントに 1 を加えます。e5 の後：[0, 60) は <b>' + SW1[4].counts[0] + '</b> 件、[60, 120) は <b>' + SW1[4].counts[60] + '</b>.', run: function (a) {
        a.show(q('sw-st sw-wm'));
        swArrive(a, 0, 4);
      }, wait: 3400 },
      { line: [17, 18], say: 'しかしストリームは終わらないので、[0, 60) はいつ完了するのでしょうか？ <b>ウォーターマーク</b> = 最新のイベント時刻 − 許容遅延 = ' + SW1[4].maxT + ' − ' + SW_LATE + ' = <b>' + SW1[4].wm + ' s</b>。まだ 60 を過ぎていません。', run: function (a) {
        swState(a, 4);
        a.add(P + 'sw-wm', 'den-b-hot');
        a.flash(P + 'sw-f1', 'pulse');
      }, wait: 3200 },
      { line: [19, 20, 21, 22], say: 'e6（88 s）でウォーターマークが <b>' + SW1[5].wm + ' s</b> に進み、60 を超えました。ウィンドウ [0, 60) は閉じられて<b>出力</b>されます。イベント数は ' + SW1E[0][1] + ' 件です。', run: function (a) {
        a.rm(P + 'sw-wm', 'den-b-hot');
        a.show(P + 'sw-out');
        swArrive(a, 5, 5);
        a.later(300, function () { a.add(P + 'sw-w0', 'glow'); });
      }, wait: 3200 },
      { line: [11, 16, 17, 18, 19, 20, 21, 22], say: 'e7 と e8（130 s）が届きます。ウォーターマークは <b>' + SW1[7].wm + ' s</b> に達するので、[60, 120) が閉じます。イベント数は ' + SW1E[1][1] + ' 件です。', run: function (a) {
        a.rm(P + 'sw-w0', 'glow');
        swArrive(a, 6, 7, 650);
        a.later(700, function () { a.add(P + 'sw-w1', 'glow'); });
      }, wait: 3200 },
      { line: [12, 13, 14, 15], say: 'ここで e9 が届きます。発生時刻は <b>52 s</b>（遅い電車に乗っていたスマートフォン）です。そのウィンドウはすでに閉じているので、<b>破棄</b>されます。e10 は開いているウィンドウ [120, 180) に入ります。', run: function (a) {
        a.rm(P + 'sw-w1', 'glow');
        swArrive(a, 8, 9, 900);
        a.later(200, function () { a.flash(P + 'sw-d8', 'shake'); });
      }, wait: 3600 },
      { line: 5, say: 'LATE はトレードオフです。90 s にすると e9 も数えられます（<b>' + SW2E[0][1] + '</b> になります。元のスコアは ' + SW1E[0][1] + '）。その代わり、結果は <b>' + (SW2E[0][2] + 1) + '</b> 件の到着を待つことになります（LATE = 10 s なら ' + (SW1E[0][2] + 1) + '）。速さを取るか、完全性を取るか。', run: function (a) {
        a.hide(q('sw-st sw-out'));
        a.show(P + 'sw-cmp');
      }, wait: 3800 },
      { line: 24, say: '<b>スライディングウィンドウ</b>は重なり合います。長さ 60 s で 30 s ごとに新しいウィンドウが始まるので、ほとんどのイベントは 2 つのウィンドウで数えられます。「直近 1 分間のクリック数」に向いています。', run: function (a) {
        [0, 1, 2, 3, 4].forEach(function (i) { a.later(i * 180, function () { a.show(P + 'sw-s' + i); }); });
      }, wait: 3200 },
      { line: [18, 20], say: '届いた時刻ではなく起きた時刻でグループ化し、許容できる遅延を選ぶ。', run: function (a) {
        a.show(P + 'sw-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Data contracts ======================= */
  var DC_ALLOWED = ['JPY', 'USD'], DC_MAX = 0.20;
  /* rows: [order_id, amount, currency, coupon]; a string amount is the producer's bug on day 2 */
  var DC_D1 = [['o1', 1200, 'JPY', null], ['o2', 800, 'USD', 'SPRING'], ['o3', 950, 'JPY', null],
    ['o4', 400, 'EUR', null], ['o5', 2300, 'JPY', null], ['o6', 650, 'JPY', 'VIP']];
  var DC_D2 = [['o7', '1500', 'JPY', null], ['o8', '700', 'USD', null], ['o9', '980', 'JPY', 'SPRING'],
    ['o10', '420', 'JPY', null], ['o11', '2100', 'USD', null], ['o12', '560', 'JPY', 'VIP']];
  var DC_SPEC = [['order_id', 'string', true], ['amount', 'number', true], ['currency', 'string', true], ['coupon', 'string', false]];
  /* errors as [column index, kind] with kind 0 missing, 1 type, 2 value (labels only for display) */
  var DC_KIND = ['missing', 'type', 'value'];
  var dcErr = function (r) {
    var e = [];
    DC_SPEC.forEach(function (c, j) {
      var v = r[j];
      if (v === null) { if (c[2]) e.push([j, 0]); }
      else if (typeof v !== c[1]) e.push([j, 1]);
    });
    if (DC_ALLOWED.indexOf(r[2]) < 0) e.push([2, 2]);
    return e;
  };
  var dcErrText = function (e) { return DC_SPEC[e[0]][0] + ': ' + DC_KIND[e[1]]; };
  var DC_E1 = DC_D1.map(dcErr), DC_E2 = DC_D2.map(dcErr);
  var dcBad = function (E) { return E.filter(function (e) { return e.length; }).length; };
  var DC_B1 = dcBad(DC_E1), DC_B2 = dcBad(DC_E2);
  var DC_R1 = Math.round(DC_B1 / DC_D1.length * 100), DC_R2 = Math.round(DC_B2 / DC_D2.length * 100);
  must(DC_B1 === 1 && DC_E1[3].length === 1 && DC_E1[3][0].join() === '2,2' && DC_R1 === 17 && DC_R1 <= DC_MAX * 100 &&
    DC_B2 === 6 && DC_R2 === 100 && DC_E2[0][0].join() === '1,1', 'contract data');
  var dcAmt = function (v) { return typeof v === 'string' ? '"' + v + '"' : v.toFixed(1); };
  var dcRow = function (r) { return [r[0], dcAmt(r[1]), r[2], r[3] === null ? 'None' : r[3], '']; };
  var DC_N = DC_D1.length;

  var dcShowBatch = function (a, D) {
    D.forEach(function (r, k) {
      dcRow(r).forEach(function (v, j) { a.text(P + 'dc-t-r' + k + '-c' + j, v); });
      a.rm(P + 'dc-t-r' + k, ROWST);
      a.rm(P + 'dc-t-r' + k + '-c1', 'den-b-errc');
      if (typeof r[1] === 'string') a.add(P + 'dc-t-r' + k + '-c1', 'den-b-errc');
    });
  };
  var dcCheck = function (a, E) {
    E.forEach(function (e, k) {
      a.rm(P + 'dc-t-r' + k, ROWST);
      a.add(P + 'dc-t-r' + k, e.length ? 'den-b-bad' : 'den-b-ok');
      a.text(P + 'dc-t-r' + k + '-c4', e.length ? '✕ ' + dcErrText(e[0]) : '✓ ok');
    });
  };
  var dcBins = function (a, wh, qu, bl) {
    a.text(P + 'dc-b0n', '' + wh); a.text(P + 'dc-b1n', '' + qu); a.text(P + 'dc-b2n', bl ? '停止' : '–');
    a[bl ? 'add' : 'rm'](P + 'dc-b2', 'glow');
  };
  var dcBin = function (k, x, t, cls, note) {
    return I(P + 'dc-b' + k, x, 290, '<div class="den-b-bt">' + t + '</div><b class="den-b-bn" id="' + P + 'dc-b' + k + 'n">–</b>' +
      '<small id="' + P + 'dc-b' + k + 's">' + note + '</small>', { w: 152, h: 96, cls: 'den-b-bin ' + cls + ' hidden' });
  };
  var dcLine = function (id, txt, badge, cls) {
    return '<div class="den-b-dl ' + cls + '" id="' + P + id + '"><span id="' + P + id + 't">' + txt + '</span><b id="' + P + id + 'b">' + badge + '</b></div>';
  };

  S.push({
    level: 'adv', id: 'data-contracts', title: 'データコントラクトと品質チェック', pillar: '品質', file: 'contract.py',
    tag: '<b>データコントラクト</b>は、データを作るチームが書面で交わす約束です。パイプラインの入口でそれをチェックします。少数の不正な行は<b>隔離</b>し、壊れたバッチは<b>停止</b>し、互換性を壊す変更は CI でブロックします。',
    code: [
      'CONTRACT = {             # owned by producer',
      '    "order_id": (str, True),',
      '    "amount":   (float, True),',
      '    "currency": (str, True),',
      '    "coupon":   (str, False)}',
      'ALLOWED, MAX_BAD = {"JPY", "USD"}, 0.20',
      'def errors(row):',
      '    errs = []',
      '    for col, (typ, req) in CONTRACT.items():',
      '        v = row.get(col)',
      '        if v is None and req:',
      '            errs.append(col + ": missing")',
      '        elif v is not None:',
      '            if type(v) is not typ:',
      '                errs.append(col + ": type")',
      '    if row.get("currency") not in ALLOWED:',
      '        errs.append("currency: value")',
      '    return errs',
      'def load(rows):',
      '    bad = [r for r in rows if errors(r)]',
      '    if len(bad) / len(rows) > MAX_BAD:',
      '        raise ValueError("contract broken")',
      '    quarantine(bad)        # keep, report',
      '    write([r for r in rows if r not in bad])',
      '# producer CI: breaking diff blocks deploy'
    ].join('\n'),
    html: svg(wire(P + 'dc-wire', 'M236,30 L486,30')) +
      I(P + 'dc-prod', 16, 14, '注文サービス · プロデューサー', { cls: 'chip blue hidden' }) +
      I(P + 'dc-cons', 496, 14, '分析パイプライン · コンシューマー', { cls: 'chip purple hidden' }) +
      I(P + 'dc-cl', 300, 8, 'コントラクト v1', { w: 120, cls: 'label den-b-center hidden' }) +
      I(P + 'dc-con', 16, 62, '<div class="hd">コントラクト v1 · orders</div>' +
        '<div class="field"><i>order_id</i><b>str · 必須</b></div>' +
        '<div class="field"><i>amount</i><b>float · 必須</b></div>' +
        '<div class="field"><i>currency</i><b>JPY | USD</b></div>' +
        '<div class="field"><i>coupon</i><b>str · 任意</b></div>', { w: 256, cls: 'card blue hidden' }) +
      I(P + 'dc-diff', 16, 62, '<div class="hd">プロデューサーの CI · v1 → v2</div>' +
        dcLine('dc-l0', 'amount: float → str', 'BREAKING', 'red') +
        dcLine('dc-l1', '+ channel（任意）', '安全', 'green') +
        '<div class="den-b-verdict red" id="' + P + 'dc-v">デプロイをブロック</div>', { w: 256, cls: 'card gray hidden' }) +
      I(P + 'dc-rule', 16, 246, 'MAX_BAD = バッチあたり 20%', { cls: 'chip amber hidden' }) +
      tbl(P + 'dc-t', 290, 62, 'バッチ · 1 日目', [['order_id', 70], ['amount', 84], ['currency', 72], ['coupon', 72], ['チェック', 176]],
        DC_D1.map(dcRow), { cls: 'gray hidden' }) +
      I(P + 'dc-rate', 16, 290, '<div class="hd">バッチの判定</div>' + field('不正な行', 'dc-r0') + field('判定', 'dc-r1'),
        { w: 256, cls: 'card gray hidden' }) +
      dcBin(0, 290, 'ウェアハウス', 'green', '行を書き込み') +
      dcBin(1, 452, '隔離', 'amber', 'プロデューサー向けに保持') +
      dcBin(2, 614, 'ロード', 'red', '書き込みなし') +
      moral('dc-moral', 404, '形を合意し、入口でチェックし、互換性を壊す変更は早めにブロックする'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: '注文チームは注文の行を<b>生成</b>し、分析パイプラインはそれを<b>消費</b>します。<b>データコントラクト</b>には、列、型、必須の列を書き出します。オーナーはプロデューサーです。', run: function (a) {
        a.show(q('dc-prod dc-cons dc-cl'));
        a.draw(P + 'dc-wire');
        a.later(400, function () { a.show(P + 'dc-con'); });
      }, wait: 3200 },
      { line: 5, say: '許可される値（JPY か USD）と、ロードを止める前にバッチ内で許容される不正な行の割合（<b>20%</b>）も記載します。', run: function (a) {
        a.show(P + 'dc-rule');
      }, wait: 2600 },
      { line: [18, 19], say: '1 日目：<b>' + DC_N + '</b> 件の注文のバッチがパイプラインの入口に届きます。何かを書き込む前に、すべての行をチェックします。', run: function (a) {
        a.show(P + 'dc-t');
        dcShowBatch(a, DC_D1);
      }, wait: 2600 },
      { line: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17], say: '<code>errors(row)</code> は各列をコントラクトと照合します。注文 o4 は <b>EUR</b> で、これは許可されていません。残りの 5 件は合格です。', run: function (a) {
        DC_E1.forEach(function (e, k) {
          a.later(k * 300, function () { a.add(P + 'dc-t-r' + k, 'den-b-scan'); });
        });
        a.later(DC_N * 300 + 100, function () { dcCheck(a, DC_E1); });
      }, wait: 3400 },
      { line: [19, 20, 22, 23], say: '不正な行： ' + DC_B1 + ' / ' + DC_N + ' = <b>' + DC_R1 + '%</b> で、20% 未満です。そこで正常な <b>' + (DC_N - DC_B1) + '</b> 行を書き込み、o4 はプロデューサーが修正できるよう<b>隔離</b>します。1 行の不正で全体を止めることはありません。', run: function (a) {
        a.show(q('dc-rate dc-b0 dc-b1 dc-b2'));
        a.text(P + 'dc-r0', DC_B1 + ' / ' + DC_N + ' = ' + DC_R1 + '%');
        a.text(P + 'dc-r1', 'ロード ✓'); tone(a, P + 'dc-rate', 'green');
        a.send(P + 'dc-t', P + 'dc-b0', (DC_N - DC_B1) + ' 行', 'ok');
        a.later(300, function () { a.send(P + 'dc-t-r3', P + 'dc-b1', 'o4'); });
        a.later(700, function () { dcBins(a, DC_N - DC_B1, DC_B1, false); });
      }, wait: 3600 },
      { line: [2, 12, 13, 14], say: '2 日目：注文チームが、<code>amount</code> を<b>テキスト</b>（"1500"）で送るリリースを出します。パイプラインには誰も知らせていません。これで、すべての行が型チェックに失敗します。', run: function (a) {
        a.text(P + 'dc-t-tn', 'バッチ · 2 日目');
        tone(a, P + 'dc-rate', 'gray'); a.text(P + 'dc-r0', '–'); a.text(P + 'dc-r1', '–');
        dcBins(a, 0, 0, false); a.text(P + 'dc-b0n', '–'); a.text(P + 'dc-b1n', '–');
        dcShowBatch(a, DC_D2);
        a.later(500, function () { dcCheck(a, DC_E2); });
      }, wait: 3400 },
      { line: [20, 21], say: '不正な行： ' + DC_B2 + ' / ' + DC_N + ' = <b>' + DC_R2 + '%</b>。上限を大きく超えているので、ロードは<b>停止</b>し、何も書き込まれません。ダッシュボードには前日の数値が表示されます。遅れてはいても、誤ってはいません。', run: function (a) {
        a.text(P + 'dc-r0', DC_B2 + ' / ' + DC_N + ' = ' + DC_R2 + '%');
        a.text(P + 'dc-r1', 'raise ✕'); tone(a, P + 'dc-rate', 'red');
        dcBins(a, 0, 0, true);
        a.flash(P + 'dc-b2', 'shake');
      }, wait: 3600 },
      { line: 24, say: 'さらに良いのは、デプロイの<b>前に</b>捕まえることです。プロデューサーの CI がコントラクト v1 と v2 を比較します。列の削除や型の変更は<b>互換性を壊す変更</b>で、新しい任意の列の追加は安全です。', run: function (a) {
        a.hide(P + 'dc-con'); a.show(P + 'dc-diff');
        a.text(P + 'dc-cl', 'コントラクト v2 ?');
        tone(a, P + 'dc-diff', 'red');
      }, wait: 3600 },
      { line: [2, 24], say: '安全な道筋：<code>amount</code> は float のまま残し、新しい任意のフィールドを<b>追加</b>します。コンシューマーが移行したら、古いフィールドは事前に告知したうえで後から廃止します。', run: function (a) {
        a.text(P + 'dc-l0t', 'amount: float（維持）'); a.text(P + 'dc-l0b', '安全');
        tone(a, P + 'dc-l0', 'green');
        a.text(P + 'dc-v', 'デプロイ ✓');
        tone(a, P + 'dc-v', 'green'); tone(a, P + 'dc-diff', 'green');
        a.text(P + 'dc-cl', 'コントラクト v2 ✓');
      }, wait: 3400 },
      { line: [0, 20], say: 'コントラクトは「誰かがデータを壊した」を、修正できるチームの近くで早めに失敗するチェックに変えます。', run: function (a) {
        a.show(P + 'dc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Change data capture ======================= */
  var CD_LOG = [[101, 'I', 1, ['Aiko', 'Osaka']], [102, 'I', 2, ['Ben', 'Tokyo']], [103, 'U', 1, ['Aiko', 'Kyoto']],
    [104, 'I', 3, ['Chen', 'Nagoya']], [105, 'D', 2, null], [106, 'U', 3, ['Chen', 'Tokyo']]];
  var CD_KEYS = [1, 2, 3];
  /* apply the first n log entries to an empty table (same rule as apply() in the code panel) */
  var cdApply = function (n) {
    var t = {}, ever = {};
    CD_LOG.slice(0, n).forEach(function (e) {
      if (e[1] === 'D') delete t[e[2]]; else { t[e[2]] = e[3]; ever[e[2]] = true; }
    });
    return { t: t, ever: ever };
  };
  var cdStr = function (t) { return CD_KEYS.filter(function (k) { return t[k]; }).map(function (k) { return k + ':' + t[k][1]; }).join(','); };
  var CD_FINAL = cdApply(CD_LOG.length).t;
  /* polling: last nightly copy was taken after lsn 102; tonight's query sees rows whose updated_at moved */
  var CD_COPY = cdApply(2).t, CD_POLL = {};
  CD_KEYS.forEach(function (k) { if (CD_COPY[k]) CD_POLL[k] = CD_COPY[k]; });
  var CD_CHANGED = CD_KEYS.filter(function (k) {
    return CD_LOG.slice(2).some(function (e) { return e[2] === k && e[1] !== 'D'; });
  });
  CD_CHANGED.forEach(function (k) { CD_POLL[k] = CD_FINAL[k]; });
  var CD_NF = Object.keys(CD_FINAL).length, CD_NP = Object.keys(CD_POLL).length;
  must(cdStr(CD_FINAL) === '1:Kyoto,3:Tokyo' && CD_CHANGED.join() === '1,3' &&
    cdStr(CD_POLL) === '1:Kyoto,2:Tokyo,3:Tokyo' && CD_NF === 2 && CD_NP === 3, 'cdc data');

  var cdTable = function (a, pre, n) {
    var s = cdApply(n);
    CD_KEYS.forEach(function (k, i) {
      var r = P + pre + '-r' + i;
      if (s.t[k]) {
        a.show(r); a.rm(r, 'den-b-gone');
        a.text(r + '-c1', s.t[k][0]); a.text(r + '-c2', s.t[k][1]);
      } else if (s.ever[k]) { a.show(r); a.add(r, 'den-b-gone'); }
      else a.hide(r);
    });
  };
  var cdOp = { I: 'INSERT', U: 'UPDATE', D: 'DELETE' };
  var cdLogRow = function (e) { return ['' + e[0], cdOp[e[1]], 'id ' + e[2], e[3] ? e[3].join(', ') : '—']; };
  var cdCk = function (a, v) { a.text(P + 'cd-ck', '' + v); };
  /* mark log rows: applied (green) up to index n-1, cursor on row n-1 */
  var cdMark = function (a, n, skip) {
    CD_LOG.forEach(function (e, i) {
      var r = P + 'cd-l-r' + i;
      a.rm(r, ROWST);
      if (i < n) a.add(r, skip && i < skip ? 'den-b-skip' : 'den-b-ok');
    });
  };
  var cdStep = function (a, n, skip) { cdMark(a, n, skip); cdTable(a, 'cd-r', n); cdCk(a, CD_LOG[n - 1][0]); };

  S.push({
    level: 'adv', id: 'cdc', title: 'CDC（変更データキャプチャ）', pillar: 'CDC', file: 'cdc.py',
    tag: 'テーブル全体をコピーする代わりに、データベースの<b>変更ログ</b>を順番に読んで再生します。キーで <b>upsert</b> または<b>削除</b>し、<b>チェックポイント</b>を保持します。',
    code: [
      'LOG = [   # lsn, op, key, (name, city)',
      '    (101, "I", 1, ("Aiko", "Osaka")),',
      '    (102, "I", 2, ("Ben", "Tokyo")),',
      '    (103, "U", 1, ("Aiko", "Kyoto")),',
      '    (104, "I", 3, ("Chen", "Nagoya")),',
      '    (105, "D", 2, None),',
      '    (106, "U", 3, ("Chen", "Tokyo")),',
      ']',
      'replica, done = {}, 0   # done: checkpoint',
      '',
      'def apply(log):',
      '    global done',
      '    for lsn, op, key, row in log:',
      '        if lsn <= done:',
      '            continue        # applied before',
      '        if op == "D":',
      '            replica.pop(key, None)',
      '        else:               # I or U: upsert',
      '            replica[key] = row',
      '        done = lsn   # save checkpoint',
      '',
      'apply(LOG[:4])  # ...crash after lsn 104',
      'apply(LOG)      # restart: 101-104 skipped',
      '# replica == source: {1: Kyoto, 3: Tokyo}',
      '# polling updated_at never sees a delete'
    ].join('\n'),
    html: svg() +
      tbl(P + 'cd-s', 16, 56, 'customers · アプリ DB', [['id', 32], ['name', 60], ['city', 74]],
        CD_KEYS.map(function (k) { return ['' + k, '', '']; }), { cls: 'blue hidden', rowCls: 'hidden' }) +
      tbl(P + 'cd-l', 206, 56, '変更ログ（WAL）', [['lsn', 46], ['op', 66], ['key', 44], ['values', 108]],
        CD_LOG.map(cdLogRow), { cls: 'amber hidden', rowCls: 'hidden' }) +
      tbl(P + 'cd-r', 490, 56, 'レプリカ · ウェアハウス', [['id', 32], ['name', 60], ['city', 74]],
        CD_KEYS.map(function (k) { return ['' + k, '', '']; }), { cls: 'green hidden', rowCls: 'hidden' }) +
      I(P + 'cd-ckc', 680, 56, '<div class="hd">checkpoint</div><b class="den-b-big" id="' + P + 'cd-ck">0</b><small class="den-b-sm">最後の lsn</small>',
        { w: 104, h: 112, cls: 'card purple den-b-center hidden' }) +
      I(P + 'cd-crash', 490, 200, '⚡ lsn 104 の後にクラッシュ', { cls: 'chip red hidden' }) +
      I(P + 'cd-rs', 490, 238, '↻ 再起動：lsn ≤ 104 をスキップ', { cls: 'chip amber hidden' }) +
      I(P + 'cd-eq', 16, 200, 'レプリカ = ソース ✓', { cls: 'chip green hidden' }) +
      I(P + 'cd-poll', 16, 276, '<div class="hd">従来の方法：夜間ポーリング</div>' +
        '<div class="den-b-code">SELECT * FROM customers WHERE updated_at &gt; :last_run</div>' +
        '<div class="den-b-g2">' + field('見える変更', 'cd-p0') + field('id 2 の削除', 'cd-p1') + '</div>', { w: 440, cls: 'card red hidden' }) +
      I(P + 'cd-res', 474, 276, '<div class="hd">今夜の処理後の行数</div>' + field('ソース', 'cd-q0') + field('CDC レプリカ', 'cd-q1') +
        field('ポーリングのコピー', 'cd-q2'), { w: 310, cls: 'card gray hidden' }) +
      moral('cd-moral', 410, 'ログを順番に再生し、キーで upsert か削除を行い、進むたびにチェックポイントを保存する'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6, 7], say: 'アプリは顧客をデータベースに書き込みます。すべての変更は、データベースの<b>ログ</b>（WAL や binlog）にも順番に書き込まれ、それぞれに増加する番号 <b>LSN</b> が付きます。', run: function (a) {
        a.show(q('cd-s cd-l'));
        CD_LOG.forEach(function (e, i) {
          a.later(i * 380, function () { a.show(P + 'cd-l-r' + i); cdTable(a, 'cd-s', i + 1); });
        });
      }, wait: 3600 },
      { line: 8, say: 'テーブル全体を読み直さずに同期し続ける、ウェアハウス上のコピーが欲しいとします。空の<b>レプリカ</b>とチェックポイント 0 から始めます。', run: function (a) {
        a.show(q('cd-r cd-ckc'));
        cdCk(a, 0);
      }, wait: 2600 },
      { line: [10, 12, 17, 18, 19], say: 'ログを LSN の順に読みます。101 と 102 は挿入です。キーで <b>upsert</b> し、1 件ごとにチェックポイントを保存します。', run: function (a) {
        a.later(0, function () { cdStep(a, 1); });
        a.later(600, function () { cdStep(a, 2); });
      }, wait: 3000 },
      { line: [17, 18], say: '103 は id 1 の更新です。同じ upsert が行を上書きするので、Aiko は <b>Kyoto</b> に移ります。「存在するか？」のチェックは不要です。', run: function (a) {
        cdStep(a, 3);
        a.flash(P + 'cd-r-r0', 'pulse');
      }, wait: 2800 },
      { line: 21, say: '104 で Chen が Nagoya に挿入されます。ここでジョブが<b>クラッシュ</b>します。チェックポイントには、最後に適用した変更は 104 だと記録されています。', run: function (a) {
        cdStep(a, 4);
        a.later(500, function () { a.show(P + 'cd-crash'); a.flash(P + 'cd-crash', 'shake'); });
      }, wait: 3000 },
      { line: [22, 13, 14], say: '再起動すると、ジョブはログを先頭から読みますが、チェックポイント以下の LSN はすべて<b>スキップ</b>します。二重に適用されるものはありません。', run: function (a) {
        a.show(P + 'cd-rs');
        cdMark(a, 4, 4);
      }, wait: 3000 },
      { line: [15, 16], say: '105 は id 2 の <b>DELETE</b> です。レプリカからも Ben が削除されます。行を追加するだけのコピーでは、これを知ることはできません。', run: function (a) {
        cdStep(a, 5, 4);
        a.flash(P + 'cd-r-r1', 'shake');
      }, wait: 3000 },
      { line: [17, 18, 19, 23], say: '106 で Chen が Tokyo に移ります。チェックポイントは <b>106</b>。レプリカはソースと完全に一致しました：<b>' + CD_NF + '</b> 行。', run: function (a) {
        cdStep(a, 6, 4);
        a.show(P + 'cd-eq');
      }, wait: 3000 },
      { line: 24, say: '<code>updated_at</code> による夜間の<b>ポーリング</b>と比べてみましょう。見えるのは id ' + CD_CHANGED.join(' と ') + 'ですが、削除された行は、もうクエリする行自体が残っていません。そのコピーには Ben が残ります：<b>' + CD_NP + '</b> 行。正しい行数は ' + CD_NF + '.', run: function (a) {
        a.show(q('cd-poll cd-res'));
        a.text(P + 'cd-p0', 'ids ' + CD_CHANGED.join(', '));
        a.text(P + 'cd-p1', '見逃し ✕');
        a.text(P + 'cd-q0', CD_NF + ' 行');
        a.text(P + 'cd-q1', CD_NF + ' 行 ✓');
        a.text(P + 'cd-q2', CD_NP + ' 行 ✕');
      }, wait: 3800 },
      { line: [12, 19], say: 'CDC は削除も含めてすべての変更をストリーミングし、チェックポイントによって再起動が安全になります。', run: function (a) {
        a.show(P + 'cd-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'streaming-windows': {
      facts: [
        ['イベント時刻と処理時刻', '起きた時刻と、パイプラインが受け取った時刻。正しい件数を得るにはイベント時刻でグループ化する'],
        ['タンブリングウィンドウ', '重ならない固定の区間：<code>start = t // size * size</code>。各イベントはちょうど 1 つに入る'],
        ['スライディング（ホッピング）ウィンドウ', 'サイズ 60 s、30 s ごとに新しいウィンドウ：ウィンドウが重なり、1 つのイベントは size / slide 個のウィンドウで数えられる'],
        ['ウォーターマーク', '「これより古いイベントはもう来ないはず」という目安。多くの場合、最大イベント時刻 − 許容遅延。ウォーターマークがウィンドウの終わりを過ぎるとウィンドウが閉じる'],
        ['セッションウィンドウ', 'ユーザーごとの一連の活動をまとめ、イベントのない間隔（例：30 分）が空いたら閉じる']
      ],
      pitfalls: [
        '到着（処理）時刻でウィンドウを切ること。遅れて再接続したスマートフォンが、古いクリックを現在の 1 分に加えてしまいます。',
        '許容遅延を 0 にすること。少しでも遅れたイベントはすべて破棄され、件数は常にやや少なくなります。',
        '「念のため」に巨大な遅延を許すこと。結果は長く待たされ、開いたウィンドウの状態がメモリ上で膨らみます。',
        '遅延イベントを黙って破棄すること。サイド出力に送って件数を数え、どのくらいの頻度で起きているかを見えるようにします。'
      ],
      uses: [
        'ライブダッシュボード：1 分あたりの注文数、5 分あたりのエラー数、直近 1 時間のアクティブユーザー数。',
        'ウィンドウの件数で発火するアラート（例：決済失敗がしきい値を超えたとき）。',
        '「直近 10 分間のクリック数」のような特徴量を、リアルタイムでモデルに供給する。'
      ],
      interview: [
        { q: 'ウォーターマークとは何ですか？', a: 'イベント時刻上を移動する点で、ストリームが「これより古いイベントはもう届かない」と見なす位置です。ウォーターマークがウィンドウの終わりを過ぎるとそのウィンドウが出力され、それより古いイベントがその後に届いた場合は遅延扱いになります。' },
        { q: 'タンブリングウィンドウとスライディングウィンドウの違いは？', a: 'タンブリングウィンドウは固定で重ならないので、各イベントは 1 回だけ数えられます。スライディングウィンドウは重なるので、1 つのイベントが複数のウィンドウで数えられます。「直近 N 分間」をより滑らかに見られます。' },
        { q: '許容遅延はどう決めますか？', a: 'イベントが実際にどのくらい遅れるか（例：到着時刻 − イベント時刻の 99 パーセンタイル）を測り、結果に求められる鮮度とのバランスをとります。それより遅いイベントは、サイド出力やバッチでの補正に回します。' }
      ]
    },
    'data-contracts': {
      facts: [
        ['データコントラクト', 'データセットに関する、バージョン管理されオーナーのいる合意：列、型、必須フィールド、許可される値に加え、鮮度と量の約束'],
        ['行単位のチェック', '型、必須、許可される値、範囲。行ごとに判断する：書き込むか隔離するか'],
        ['バッチ単位のチェック', '不正な行の割合、通常日と比べた行数、最新レコードの鮮度。バッチごとに判断する：ロードするか停止するか'],
        ['互換性を壊す変更', '列の削除、名前変更、型変更、または必須化。任意の列の追加は通常は安全'],
        ['チェックする場所', 'プロデューサーの CI（デプロイ前）と、パイプラインの取り込み境界（書き込み前）']
      ],
      pitfalls: [
        '誰もオーナーでないコントラクト。データを作るチームを明記し、壊れたときにはそのチームにアラートが届くようにします。',
        '取り込み時に型を黙って変換すること（<code>float("1500")</code>）。パイプラインは「動く」ものの、誰もプロデューサー側を直しません。',
        '不正な行が 1 つでもあれば全部止める方式。1 件のおかしな注文がすべてのレポートを止めてしまいます。少数なら隔離し、多数なら停止します。',
        '隔離しても後追いしないこと。不正な行がたまり、数値がひそかに少なくなります。報告して再投入します。'
      ],
      uses: [
        'プロダクトチームとデータ基盤の間で共有する、イベントとテーブルのスキーマ。',
        'ストリーミングのトピックに対する、スキーマレジストリの互換性チェック。',
        '財務レポートに供給するテーブルの手前に置く、パイプラインのゲート（ロード / 隔離 / 停止）。'
      ],
      interview: [
        { q: 'データコントラクトはデータ品質テストとどう違いますか？', a: 'テストは、コンシューマーが事後に書くチェックです。コントラクトはプロデューサーがオーナーとなってデプロイ前にテストする合意で、同じチェックが境界でも適用されます。修正の責任を、問題を起こしたチームに移すものです。' },
        { q: 'プロデューサーが列の名前を変えたいと言っています。どう進めますか？', a: 'Expand and contract（拡張と縮小）です。古い列と並べて新しい列を追加し、コンシューマーに移行してもらい、期日を告知してから、後のバージョンで古い列を削除します。' },
        { q: '隔離するのはどんなときで、停止するのはどんなときですか？', a: '失敗した行の割合が小さいとき（残りはまだ信頼できる）は隔離します。割合がしきい値を超えたら停止します。それはシステム的な破損を示しており、ロードすると誤った数値を公開してしまうからです。' }
      ]
    },
    'cdc': {
      facts: [
        ['CDC', '変更データキャプチャ（Change Data Capture）：データベースのログから挿入・更新・削除を読み取り、他のシステムへストリーミングする'],
        ['ログベースとクエリベース', 'ログベースは WAL/binlog を読む（削除も見え、負荷が低い）。クエリベースは <code>updated_at</code> をポーリングする（削除を見逃す）'],
        ['LSN / オフセット', 'ログ内で増加していく位置。キーごとに、この順序で変更を適用する'],
        ['Upsert', '主キーで挿入または上書きする。削除と組み合わせると、同じ変更を再生しても害がない'],
        ['スナップショット + ストリーム', 'まずテーブルの一貫したコピーを取り、そのコピー時点のログ位置から変更を適用する']
      ],
      pitfalls: [
        'データを書き込む前にチェックポイントを保存すること。クラッシュすると、着地しなかった変更がスキップされます。',
        '同じキーへの変更を順序どおりに適用しないこと（例：パーティションをまたぐ場合）。古い更新が新しい更新を上書きしてしまいます。',
        'upsert せずに変更行をファクトテーブルに追記すること。更新のたびに重複行ができます。',
        'コンシューマーが読む前にログを期限切れにしてしまうこと。データベースが古いログファイルを削除し、ストリームが途切れます。'
      ],
      uses: [
        'ウェアハウスや検索インデックスを、アプリのデータベースと数秒以内に同期させる。',
        '最新の値だけでなく、すべての更新から履歴（緩やかに変化するディメンション）を構築する。',
        '移行時に、ダウンタイムなしでシステム間のデータを移す。'
      ],
      interview: [
        { q: 'updated_at のポーリングだけでは不十分なのはなぜですか？', a: '物理削除が見えず、時計や列が更新されない場合は変更を見逃し、ポーリングの間では最新の値しか見えず、さらにソースにクエリの負荷をかけるからです。' },
        { q: 'CDC のコンシューマーを安全に再起動できるようにするには？', a: '変更をログの順序で処理し、キーによる upsert/削除で書き込み、チェックポイントは書き込みの後に（理想的には同じトランザクションで）保存します。そうすれば、いくつかの変更を二度再生しても害はありません。' },
        { q: '既存のテーブルで CDC を始めるには？', a: '一貫したスナップショットを取り、その時点のログ位置を記録し、スナップショットをロードしてから、その位置以降の変更を適用します。' }
      ]
    }
  });
})();
