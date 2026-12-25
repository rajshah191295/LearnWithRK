/* Operating Systems track: Real-world lessons (level 'pro'): three production incidents.
 * Stage is 800 x 450 px. Steps name their code lines by text (step.code -> step.line, see fin()).
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with tos- (CSS: core.css + realworld.css).
 * People, companies and figures are fictional examples (Hoshizora Pay, Kumo Travel, Komorebi Mart). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var WTONES = 'tos-hot tos-okw tos-badw';
  var lesson = function (p) {
    var all = [], wires = [];
    var full = function (s) { return String(s).split(' ').filter(Boolean).map(function (k) { return p + k; }); };
    return {
      id: function (k) { return p + k; },
      i: function (k, x, y, html, o) {
        o = o || {}; all.push(p + k);
        return I(p + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      w: function (k, d, o) { o = o || {}; wires.push(p + k); return wire(p + k, d, { cls: o.cls, marker: o.marker }); },
      paint: function (a, s) {
        var on = full(s);
        var off = all.filter(function (id) { return on.indexOf(id) < 0; });
        if (off.length) a.hide(off.join(' '));
        wires.forEach(function (id) { if (on.indexOf(id) >= 0) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
        var show = on.filter(function (id) { return wires.indexOf(id) < 0; });
        if (show.length) a.show(show.join(' '));
      },
      tone: function (a, s, t) { var ids = full(s).join(' '); a.rm(ids, TONES); if (t) a.add(ids, t); },
      glow: function (a, s, on) { var ids = full(s).join(' '); if (on) a.add(ids, 'tos-on'); else a.rm(ids, 'tos-on'); },
      wc: function (a, s, c) { var ids = full(s).join(' '); a.rm(ids, WTONES); if (c) a.add(ids, c); },
      put: function (a, k, html) { a.text(p + k, html); }
    };
  };
  var fin = function (s) {
    var lines = s.code.split('\n');
    s.steps.forEach(function (st) {
      if (!st.code) return;
      st.line = [].concat(st.code).map(function (t) {
        for (var k = 0; k < lines.length; k++) if (lines[k].indexOf(t) >= 0) return k;
        throw new Error(s.id + ': no code line ' + t);
      });
      delete st.code;
    });
    return s;
  };
  var moral = function (L, text) { return L.i('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var S = [];

  /* a bar chart helper: bars grow from a baseline; values -> px with a fixed scale */
  var bars = function (L, key, xs, x0, dx, w, base, scale, tone) {
    return xs.map(function (_, k) { return L.i(key + k, x0 + k * dx, base, '', { w: w, h: 0, cls: 'tos-chart-bar ' + tone }); }).join('');
  };
  var setBars = function (a, L, key, vals, base, scale, toneFn) {
    vals.forEach(function (v, k) {
      var h = Math.round(v * scale);
      a.css(L.id(key + k), 'height', h + 'px');
      a.css(L.id(key + k), 'top', (base - h) + 'px');
      if (toneFn) L.tone(a, key + k, toneFn(v, k));
    });
  };

  /* ======================= 10. Incident: OOMKilled ======================= */
  var O_LIMIT = 512, O_HOURS = ['22:00', '23:00', '00:00', '01:00', '02:00'];
  var O_BEFORE = [180, 260, 340, 430, 512], O_AFTER = [150, 190, 200, 205, 200];
  var O_ALERT = 0.8 * O_LIMIT;
  var O_FIRST = (function () { for (var k = 0; k < O_BEFORE.length; k++) if (O_BEFORE[k] >= O_ALERT) return k; return -1; })();
  if (128 + 9 !== 137 || O_FIRST !== 3 || O_BEFORE[4] !== O_LIMIT || Math.max.apply(null, O_AFTER) > 210 || O_ALERT !== 409.6) throw new Error('os-oom-incident: data drifted');
  (function () {
    var L = lesson('tos-o-');
    var BASE_Y = 250, SC = 190 / O_LIMIT, X0 = 70, DX = 74;
    var LOG = ['<i>02:10</i><span>アラート: 請求書エクスポート失敗</span>', '<i>02:14</i><span>Pod: OOMKilled、終了 137</span>',
      '<i>02:25</i><span>メモリが一晩中増加</span>', '<i>02:40</i><span>原因: 1か月分を1つのリストに</span>',
      '<i>03:40</i><span>ストリーミング修正をデプロイ</span>', '<i>04:30</i><span>再実行 OK、請求書送付</span>'];
    var html = L.i('ch', 30, 16, '<span class="region-l">invoice-export のメモリ (MiB)</span>', { w: 420, h: 268, cls: 'tos-band' });
    html += bars(L, 'b', O_BEFORE, X0, DX, 52, BASE_Y, SC, 'blue');
    O_HOURS.forEach(function (h, k) { html += L.i('h' + k, X0 + k * DX - 4, BASE_Y + 6, h, { w: 60, cls: 'tos-axis' }); });
    O_BEFORE.forEach(function (v, k) { html += L.i('v' + k, X0 + k * DX - 4, 0, '<span id="tos-o-v' + k + 't"></span>', { w: 60, cls: 'tos-axis' }); });
    html += L.i('lim', 50, BASE_Y - Math.round(O_LIMIT * SC), '<span>上限 512 MiB</span>', { w: 390, cls: 'tos-limit tos-limit-l' });
    html += L.i('alr', 50, BASE_Y - Math.round(O_ALERT * SC), '<span>80% でアラート</span>', { w: 390, cls: 'tos-limit tos-limit-l', style: 'border-top-color:var(--amber);--red:var(--amber)' });
    html += L.i('log', 470, 40, '<div class="hd">障害ログ · Hoshizora Pay</div><div class="tos-rows" id="tos-o-logv"></div>', { w: 310, cls: 'card gray' });
    html += L.i('kc', 470, 212, '<div class="hd">kubectl describe pod</div><div class="tos-rows"><div><i>Last State</i><span>Terminated</span></div>' +
      '<div><i>Reason</i><b>OOMKilled</b></div><div><i>Exit Code</i><b>137</b></div></div>', { w: 310, cls: 'card red' });
    html += L.i('nt', 30, 330, '<span id="tos-o-ntv"></span>', { w: 750, cls: 'tos-note amber' });
    html += moral(L, 'データとともに増えるメモリは、いつか上限に達する。ストリーミングし、早めにアラートを。');
    var BARS = range(5).map(function (k) { return 'b' + k + ' h' + k + ' v' + k; }).join(' ');
    /* o: log count, bars ('before' | 'after' | 0), note [text, tone] */
    var set = function (a, o) {
      L.put(a, 'logv', LOG.slice(0, o.log).map(function (r) { return '<div>' + r + '</div>'; }).join(''));
      var vals = o.bars === 'after' ? O_AFTER : O_BEFORE;
      setBars(a, L, 'b', o.bars ? vals : [0, 0, 0, 0, 0], BASE_Y, SC, function (v) { return o.bars === 'after' ? 'green' : v >= O_LIMIT ? 'red' : v >= O_ALERT ? 'amber' : 'blue'; });
      vals.forEach(function (v, k) { L.put(a, 'v' + k + 't', String(v)); a.css(L.id('v' + k), 'top', (BASE_Y - Math.round(v * SC) - 16) + 'px'); });
      L.put(a, 'ntv', o.note ? o.note[0] : '');
      L.tone(a, 'nt', o.note ? o.note[1] : 'amber');
    };
    var grow = function (a) {
      if (a.instant) return;
      setBars(a, L, 'b', [0, 0, 0, 0, 0], BASE_Y, SC);
      O_BEFORE.forEach(function (v, k) { a.hide(L.id('v' + k)); });
      O_BEFORE.forEach(function (v, k) {
        a.later(300 + 380 * k, function () {
          setBars(a, L, 'b', O_BEFORE.map(function (x, j) { return j <= k ? x : 0; }), BASE_Y, SC, function (x) { return x >= O_LIMIT ? 'red' : x >= O_ALERT ? 'amber' : 'blue'; });
          a.show(L.id('v' + k));
        });
      });
    };
    var CHART = 'ch lim ' + BARS;
    S.push(fin({
      level: 'pro', id: 'os-oom-incident', title: '障害対応: 午前2時の OOMKilled', pillar: '障害', file: 'export.py',
      tag: '月末のバッチジョブが<b>終了コード 137</b>で止まります。それを OS のシグナルとして読み、メモリのパターンを見つけ、上限ではなくコードを直します。',
      code: [
        'import signal',
        'LIMIT_MIB = 512   # container memory limit',
        'print(128 + signal.SIGKILL)  # 137',
        'def write_csv(rows): pass  # stand-in',
        '# before: the whole month in one list',
        'def export_all(rows):',
        '    data = list(rows)  # grows with data',
        '    write_csv(data)',
        '# after: stream in fixed-size chunks',
        'def export_stream(rows, chunk=10_000):',
        '    batch = []',
        '    for r in rows:',
        '        batch.append(r)',
        '        if len(batch) == chunk:',
        '            write_csv(batch); batch.clear()',
        '    if batch: write_csv(batch)',
        'export_stream(range(2_100_000))  # flat'
      ].join('\n'),
      html: html,
      steps: [
        { code: 'LIMIT_MIB', say: '02:10、架空の東京の決済会社<b>Hoshizora Pay</b>。夜間の請求書エクスポートが<b>月末</b>に失敗しました。顧客は 09:00 までに請求書を待っています。',
          run: function (a) { L.paint(a, 'log nt'); set(a, { log: 1, note: ['月末締め: 月で最大の処理で、朝の締め切りは動かせない。', 'amber'] }); }, wait: 4000 },
        { code: 'LIMIT_MIB', say: '最初の事実: Pod は終了コード<b>137</b>で<b>OOMKilled</b>されていました。コンテナが上限 512 MiB を超えるメモリを使ったのです。',
          run: function (a) { L.paint(a, 'log kc'); set(a, { log: 2 }); a.flash(L.id('kc')); }, wait: 3800 },
        { code: 'print(128 + signal.SIGKILL)', say: '137 = 128 + 9。プロセスはシグナル 9、<b>SIGKILL</b>で終了しました。コンテナの cgroup のためにカーネルの OOM キラーが送ったものです。SIGKILL は捕捉できないので、後始末も最後のログ行もありません。',
          run: function (a) { L.paint(a, 'log kc nt'); set(a, { log: 2, note: ['128 より大きい終了コードは「シグナル (コード − 128) で終了」を意味する。', 'red'] }); }, wait: 4400 },
        { code: 'def export_all', say: 'メモリのグラフが物語ります。22:00 に<b>180 MiB</b>、毎時間増え続け、02:00 に上限に達しました。急増ではなく、着実な増加です。',
          run: function (a) { L.paint(a, 'log ' + CHART); set(a, { log: 3, bars: 'before' }); grow(a); }, wait: 4200 },
        { code: 'data = list(rows)', say: '原因はコードにあります。<b>list(rows)</b>が1か月分の全行を一度に保持します。月末は行数が最も多いので、最初に線を越える夜になります。',
          run: function (a) { L.paint(a, 'log nt ' + CHART); set(a, { log: 4, bars: 'before', note: ['210万行を一度に保持。メモリ使用量はデータとともに増える。', 'red'] }); }, wait: 4000 },
        { code: 'LIMIT_MIB', say: 'すぐ思いつく対策は<b>上限を上げる</b>こと (2 GiB)。しかしクラッシュをもっと大きな月に先送りするだけで、同じノードの他の Pod から RAM を奪います。',
          run: function (a) { L.paint(a, 'log nt ' + CHART); set(a, { log: 4, bars: 'before', note: ['上限を上げるのは対症療法。来年のデータでまた越える。', 'amber'] }); }, wait: 4000 },
        { code: ['def export_stream', 'batch.clear()'], say: '本当の対策: 行を 10,000 行ずつ<b>ストリーミング</b>し、塊ごとに書き出します。月がどれだけ大きくても、メモリは約<b>200 MiB</b>のままです。',
          run: function (a) { L.paint(a, 'log ' + CHART); set(a, { log: 6, bars: 'after' }); }, wait: 4000 },
        { code: 'export_stream(range', say: '予防: 上限の<b>80%</b>のアラートがあれば、強制終了の1時間前の<b>01:00</b>に鳴っていました。月末のデータ量でのテストも行います。',
          run: function (a) { L.paint(a, 'log nt alr ' + CHART); set(a, { log: 6, bars: 'before', note: ['修正前、メモリは 01:00 に 80% の線 (409.6 MiB) を越えていた。', 'amber'] }); }, wait: 4200 },
        { code: 'export_stream(range', say: '顧客向けには、日本の障害報告書が通常、何が起きたか、影響、原因、対策、そして<b>再発防止策</b>をまとめます。',
          run: function (a) { L.paint(a, 'log nt ' + CHART); set(a, { log: 6, bars: 'after', note: ['具体的に書く:「エクスポートをストリーミング化、80% でアラート、月末の負荷テスト」は「今後注意します」に勝る。', 'green'] }); }, wait: 4200 },
        { code: 'export_stream(range', say: 'まとめ: <b>データとともに増えるメモリは、いつか上限に達する</b>。ストリーミングし、強制終了よりずっと前にアラートを出します。',
          run: function (a) { L.paint(a, 'log ' + CHART + ' moral'); set(a, { log: 6, bars: 'after' }); }, wait: 3600 }
      ]
    }));
  })();

  /* ======================= 11. Incident: CPU throttling ======================= */
  var C_PERIOD = 100, C_QUOTA = 50, C_THREADS = 4, C_WORK = 15;
  var finishTime = function (quota) {
    var t = 0, left = C_THREADS * C_WORK;
    for (;;) {
      var burst = Math.min(quota, left);
      if (burst === left) return t + burst / C_THREADS;
      left -= burst; t += C_PERIOD;
    }
  };
  var C_SLOW = finishTime(C_QUOTA), C_FAST = finishTime(200);
  var C_RUN1 = C_QUOTA / C_THREADS;
  if (C_SLOW !== 102.5 || C_FAST !== 15 || C_RUN1 !== 12.5) throw new Error('os-cpu-throttling: data drifted');
  (function () {
    var L = lesson('tos-c-');
    var X0 = 110, SC = 5.6, LY = function (k) { return 136 + k * 36; };
    var px = function (ms) { return Math.round(ms * SC); };
    var html = svg(L.w('p0', 'M ' + X0 + ' 124 L ' + X0 + ' 280', { cls: 'dashed', marker: 'none' }) +
      L.w('p1', 'M ' + (X0 + px(C_PERIOD)) + ' 124 L ' + (X0 + px(C_PERIOD)) + ' 280', { cls: 'dashed', marker: 'none' }));
    html += L.i('lat', 30, 14, '<span class="tos-lbl">リクエスト1件</span><br><span class="tos-big" id="tos-c-latv">–</span>', { w: 180, cls: 'card gray' });
    html += L.i('cpu', 225, 14, '<span class="tos-lbl">CPU、1分平均</span><br><span class="tos-big">31%</span>', { w: 180, cls: 'card gray' });
    html += L.i('cfg', 420, 14, '<span class="tos-lbl">cgroup cpu.max</span><br><b id="tos-c-cfgv">50000 100000</b> <small id="tos-c-cfgs">= 0.5 CPU</small>', { w: 260, cls: 'card purple' });
    html += L.i('pl0', X0 + 4, 104, '期間 1', { cls: 'tos-lbl' });
    html += L.i('pl1', X0 + px(C_PERIOD) + 4, 104, '期間 2', { cls: 'tos-lbl' });
    for (var k = 0; k < C_THREADS; k++) {
      html += L.i('n' + k, 20, LY(k) + 7, 'スレッド ' + (k + 1), { w: 84, cls: 'tos-lbl' });
      html += L.i('r' + k, X0, LY(k), '12.5', { w: px(C_RUN1) - 1, cls: 'tos-seg blue' });
      html += L.i('t' + k, X0 + px(C_RUN1), LY(k), 'スロットル中', { w: px(C_PERIOD - C_RUN1) - 1, cls: 'tos-seg tos-thr' });
      html += L.i('s' + k, X0 + px(C_PERIOD), LY(k), '', { w: px(C_SLOW - C_PERIOD), cls: 'tos-seg blue' });
      html += L.i('f' + k, X0, LY(k), '15 ms', { w: px(C_FAST) - 1, cls: 'tos-seg green' });
    }
    var axis = '';
    for (var t = 0; t <= 100; t += 20) axis += '<span class="tos-axis" style="position:absolute;left:' + (px(t) - 12) + 'px;top:8px;width:24px">' + t + '</span><i class="tos-tick" style="left:' + px(t) + 'px"></i>';
    html += L.i('ax', X0, 284, axis + '<span class="tos-axis" style="position:absolute;left:' + (px(110) + 6) + 'px;top:8px">ms</span>', { w: px(110), h: 24, style: 'border-top:1.5px solid var(--line-strong)' });
    html += L.i('dn', X0 + px(C_SLOW) + 6, 252, '<b>102.5 ms で完了</b>', { w: 96, cls: 'tos-lbl' });
    html += L.i('nt', 30, 330, '<span id="tos-c-ntv"></span>', { w: 750, cls: 'tos-note amber' });
    html += moral(L, 'CPU 上限は 100 ms ごとの時間予算。忙しいスレッドはすぐ使い切り、その後は全員が待つ。');
    var LANES = range(C_THREADS).map(function (k) { return 'n' + k; }).join(' ');
    var seg = function (key) { return range(C_THREADS).map(function (k) { return key + k; }).join(' '); };
    var TOP = 'lat cpu cfg';
    var AX = ' ax p0 p1 pl0 pl1 ' + LANES;
    /* o: lat ('slow' | 'fast' | 0), fix, note [text, tone] */
    var set = function (a, o) {
      L.put(a, 'latv', o.lat === 'slow' ? C_SLOW + ' ms' : o.lat === 'fast' ? C_FAST + ' ms' : '–');
      L.tone(a, 'lat', o.lat === 'slow' ? 'red' : o.lat === 'fast' ? 'green' : 'gray');
      L.put(a, 'cfgv', o.fix ? '200000 100000' : '50000 100000');
      L.put(a, 'cfgs', o.fix ? '= 2 CPU' : '= 0.5 CPU');
      L.tone(a, 'cfg', o.fix ? 'green' : 'purple');
      L.put(a, 'ntv', o.note ? o.note[0] : '');
      L.tone(a, 'nt', o.note ? o.note[1] : 'amber');
    };
    S.push(fin({
      level: 'pro', id: 'os-cpu-throttling', title: '障害対応: 遅い API、暇な CPU', pillar: 'コンテナ', file: 'throttle.py',
      tag: '遅延が 15 ms から 100 ms 超に跳ね上がったのに、CPU のグラフは穏やかです。犯人はコンテナの<b>CPU クォータ</b>で、カーネルが各期間の大半でスレッドを<b>スロットル</b>しています。',
      code: [
        'PERIOD_MS = 100  # cpu.max period (ms)',
        'QUOTA_MS = 50  # "50000 100000" = 0.5 CPU',
        'THREADS = 4  # worker threads in the pod',
        'WORK_MS = 15  # CPU ms per thread',
        'def finish_time(quota):',
        '    t, left = 0.0, THREADS * WORK_MS',
        '    while True:',
        '        burst = min(quota, left)',
        '        if burst == left:',
        '            return t + burst / THREADS',
        '        left -= burst',
        '        t += PERIOD_MS  # throttled',
        'print(finish_time(QUOTA_MS))  # 102.5 ms',
        'print(finish_time(200))       # 15.0 ms'
      ].join('\n'),
      html: html,
      steps: [
        { code: 'PERIOD_MS', say: '架空の<b>Kumo Travel</b>がゴールデンウィークのキャンペーンを実施中。15 ms だった予約リクエストが<b>102.5 ms</b>かかるのに、CPU のグラフは 31%。「CPU のせいではない」とチームは言います。',
          run: function (a) { L.paint(a, TOP); set(a, { lat: 'slow' }); }, wait: 4400 },
        { code: 'QUOTA_MS', say: 'Pod には CPU 上限があります。cgroup v2 では<b>cpu.max = "50000 100000"</b>。100 ms の期間ごとに最大 50 ms の CPU 時間で、<b>すべての</b>スレッドで分け合います。',
          run: function (a) { L.paint(a, TOP + ' nt'); set(a, { lat: 'slow', note: ['0.5 CPU の上限は「コア半分をなめらかに」ではない。期間ごとにリセットされる予算である。', 'amber'] }); a.flash(L.id('cfg')); }, wait: 4400 },
        { code: ['THREADS', 'WORK_MS'], say: '1件のリクエストが<b>4スレッド</b>に分かれ、それぞれ<b>15 ms</b>の CPU が必要です。合計 60 ms で、1期間の予算を超えます。',
          run: function (a) { L.paint(a, TOP + AX); set(a, { lat: 'slow' }); }, wait: 3800 },
        { code: ['burst = min(quota', 'if burst == left'], say: '4つが別々のコアで並列に動きます。合わせると 50 ms の予算を、実時間わずか<b>12.5 ms</b>で使い切ります。',
          run: function (a) { L.paint(a, TOP + AX + ' ' + seg('r')); set(a, { lat: 'slow' }); }, wait: 3800 },
        { code: ['left -= burst', '# throttled'], say: '予算切れ: カーネルは残りの<b>87.5 ms</b>、グループ全体を<b>スロットル</b>します。スレッドは動ける状態なのに、動くことを許されません。',
          run: function (a) { L.paint(a, TOP + AX + ' ' + seg('r') + ' ' + seg('t') + ' nt'); set(a, { lat: 'slow', note: ['cpu.stat に表れる: nr_throttled と throttled_usec が増え続ける。', 'red'] }); }, wait: 4200 },
        { code: 'return t + burst', say: '100 ms で新しい期間が始まります。残り 10 ms の仕事は4スレッドで 2.5 ms。リクエストは 15 ms ではなく<b>102.5 ms</b>で終わります。',
          run: function (a) { L.paint(a, TOP + AX + ' ' + seg('r') + ' ' + seg('t') + ' ' + seg('s') + ' dn'); set(a, { lat: 'slow' }); }, wait: 4000 },
        { code: 'print(finish_time(QUOTA_MS))', say: 'なぜグラフは穏やかだったのか? <b>1分平均</b>は 12.5 ms のバーストと 87.5 ms の停止をならして、控えめな数字にします。平均はスロットリングを隠します。',
          run: function (a) { L.paint(a, TOP + AX + ' ' + seg('r') + ' ' + seg('t') + ' ' + seg('s') + ' dn nt'); set(a, { lat: 'slow', note: ['平均 CPU % だけでなく、スロットリングのカウンターと遅延のパーセンタイルを見る。', 'amber'] }); a.flash(L.id('cpu')); }, wait: 4200 },
        { code: 'print(finish_time(200))', say: '対策: 並列の仕事に見合う上限を Pod に与えます。ここでは<b>2 CPU</b> (期間ごとに 200 ms)。リクエストは<b>15 ms</b>で終わり、一度もスロットルされません。',
          run: function (a) { L.paint(a, TOP + AX + ' ' + seg('f') + ' nt'); set(a, { lat: 'fast', fix: 1, note: ['またはワーカープールを上限に合わせる。CPU のリクエストだけ設定し、CPU 上限を外すチームもある。', 'green'] }); }, wait: 4200 },
        { code: 'print(finish_time(200))', say: 'まとめ: <b>CPU 上限は期間ごとの時間予算</b>です。忙しいスレッドが多いとすぐ使い切り、その後は全員が待ちます。',
          run: function (a) { L.paint(a, TOP + AX + ' ' + seg('f') + ' moral'); set(a, { lat: 'fast', fix: 1 }); }, wait: 3600 }
      ]
    }));
  })();

  /* ======================= 12. Incident: too many open files ======================= */
  var E_LIMIT = 1024, E_BASE = 24, E_LEAK = 125, E_HOURS = 8;
  var E_FDS = range(E_HOURS + 1).map(function (h) { return E_BASE + E_LEAK * h; });
  var E_BIG = 65536, E_DAYS = Math.floor((E_BIG - E_BASE) / E_LEAK / 24);
  var E_ALERT_MIN = Math.round(((0.8 * E_LIMIT - E_BASE) / E_LEAK) * 60);
  if (E_FDS[E_HOURS] !== E_LIMIT || E_FDS.length !== 9 || E_DAYS !== 21 || E_ALERT_MIN !== 382 || Math.floor(0.8 * E_LIMIT) !== 819) throw new Error('os-fd-leak: data drifted');
  (function () {
    var L = lesson('tos-e-');
    var BASE_Y = 250, SC = 180 / E_LIMIT, X0 = 56, DX = 44;
    var html = L.i('ch', 30, 16, '<span class="region-l">開いたファイルディスクリプタ、画像サービス</span>', { w: 430, h: 268, cls: 'tos-band' });
    html += bars(L, 'b', E_FDS, X0, DX, 34, BASE_Y, SC, 'blue');
    E_FDS.forEach(function (_, k) { html += L.i('h' + k, X0 + k * DX - 6, BASE_Y + 6, (10 + k) + ':00', { w: 46, cls: 'tos-axis' }); });
    html += L.i('lim', 46, BASE_Y - Math.round(E_LIMIT * SC), '<span>ulimit -n 1024</span>', { w: 404, cls: 'tos-limit' });
    html += L.i('fd', 480, 40, '<div class="hd">fd 表 · pid 3170</div><div class="tos-rows" id="tos-e-fdv"></div>', { w: 300, cls: 'card purple' });
    html += L.i('er', 480, 236, '<div class="hd">アプリログ 18:00</div><code>OSError: [Errno 24] Too many open files</code>', { w: 300, cls: 'card red' });
    html += L.i('nt', 30, 330, '<span id="tos-e-ntv"></span>', { w: 750, cls: 'tos-note amber' });
    html += moral(L, 'open にはすべての経路で close が必要。with か finally に任せよう。');
    var BARS = range(E_FDS.length).map(function (k) { return 'b' + k + ' h' + k; }).join(' ');
    var CHART = 'ch lim ' + BARS;
    var FD_BASE = ['<div><i>0 1 2</i><span>stdin, stdout, stderr</span></div>', '<div><i>3</i><span>ソケット :8080</span></div>', '<div><i>4–23</i><span>ログ、ライブラリ、DB</span></div>'];
    var FD_LEAK = ['<div><i>24</i><span>upload-0007.jpg</span></div>', '<div><i>25</i><span>upload-0013.jpg</span></div>', '<div><i>…</i><span>…</span></div>', '<div><i>1023</i><span>upload-9881.jpg</span></div>'];
    /* o: fds ('leak' | 'flat' | 0), table (0 | 1 leaked rows), note */
    var set = function (a, o) {
      var vals = o.fds === 'flat' ? E_FDS.map(function () { return E_BASE; }) : o.fds === 'leak' ? E_FDS : E_FDS.map(function () { return 0; });
      setBars(a, L, 'b', vals, BASE_Y, SC, function (v) { return o.fds === 'flat' ? 'green' : v >= E_LIMIT ? 'red' : v >= 0.8 * E_LIMIT ? 'amber' : 'blue'; });
      L.put(a, 'fdv', FD_BASE.concat(o.table ? FD_LEAK : []).join('') + '<div><i>使用中</i><b>' + (o.table ? E_LIMIT : E_BASE) + ' / ' + E_LIMIT + '</b></div>');
      L.put(a, 'ntv', o.note ? o.note[0] : '');
      L.tone(a, 'nt', o.note ? o.note[1] : 'amber');
    };
    var grow = function (a) {
      if (a.instant) return;
      setBars(a, L, 'b', E_FDS.map(function () { return 0; }), BASE_Y, SC);
      E_FDS.forEach(function (_, k) {
        a.later(250 + 300 * k, function () { setBars(a, L, 'b', E_FDS.map(function (x, j) { return j <= k ? x : 0; }), BASE_Y, SC, function (x) { return x >= E_LIMIT ? 'red' : x >= 0.8 * E_LIMIT ? 'amber' : 'blue'; }); });
      });
    };
    S.push(fin({
      level: 'pro', id: 'os-fd-leak', title: '障害対応: Too Many Open Files', pillar: '障害', file: 'upload.py',
      tag: '年末セール中、アップロードが<b>Errno 24</b>で失敗し始めます。ゆっくり着実に進む<b>ファイルディスクリプタのリーク</b>が、8時間後にプロセスごとの上限に達したのです。',
      code: [
        'import os, resource',
        'soft, hard = resource.getrlimit(',
        '    resource.RLIMIT_NOFILE)',
        'print("fd limit", soft)  # often 1024',
        'def check_leaky(path):',
        '    fd = os.open(path, os.O_RDONLY)  # raw',
        '    head = os.read(fd, 8)',
        '    if head[:4] != b"\\x89PNG":',
        '        # raising here skips os.close(fd)',
        '        raise ValueError("not a PNG")',
        '    os.close(fd)',
        '    return head',
        'def check_safe(path):',
        '    with open(path, "rb") as f:  # closes',
        '        head = f.read(8)',
        '    if head[:4] != b"\\x89PNG":',
        '        raise ValueError("not a PNG")',
        '    return head',
        'print(len(os.listdir("/proc/self/fd")))'
      ].join('\n'),
      html: html,
      steps: [
        { code: 'print("fd limit"', say: '18:05、架空の<b>Komorebi Mart</b>の年末セール。商品写真のアップロードが<b>[Errno 24] Too many open files</b>で失敗します。10:00 からずっと問題はありませんでした。',
          run: function (a) { L.paint(a, 'er'); set(a, {}); a.flash(L.id('er'), 'shake'); }, wait: 4400 },
        { code: 'soft, hard', say: '開いたファイル、ソケット、パイプはそれぞれ、プロセスの<b>ディスクリプタ表</b>のスロットを1つ使います。ソフト上限 (<b>ulimit -n</b>) は既定で 1024 のことが多く、コンテナでは異なる場合があります。',
          run: function (a) { L.paint(a, 'er fd'); set(a, {}); }, wait: 4000 },
        { code: 'listdir("/proc/self/fd")', say: '数えます: <b>ls /proc/&lt;pid&gt;/fd | wc -l</b>を1時間ごとに。10:00 の 24 から<b>1時間に 125</b>ずつ増え、18:00 に 1024 に達します。',
          run: function (a) { L.paint(a, 'er fd ' + CHART); set(a, { fds: 'leak' }); grow(a); }, wait: 4400 },
        { code: 'listdir("/proc/self/fd")', say: 'トラフィックは1日中上下したのに、線は<b>上がる</b>だけ。これは負荷ではなく<b>リーク</b>です。<b>lsof -p</b>を見ると、古いアップロードファイルが何百も開いたままです。',
          run: function (a) { L.paint(a, 'fd ' + CHART); set(a, { fds: 'leak', table: 1 }); a.flash(L.id('fd')); }, wait: 4200 },
        { code: ['skips os.close', 'raise ValueError', '    os.close(fd)'], say: 'バグ: アップロードが PNG でないと、コードは<b>close() の前に</b>例外を投げます。拒否されたスマホ写真ごとにディスクリプタが1つ開いたまま残り、1時間に約 125 件です。',
          run: function (a) { L.paint(a, 'fd nt ' + CHART); set(a, { fds: 'leak', table: 1, note: ['os.open の生のディスクリプタは自動では閉じられない。同じリークはどの言語でも起こる。', 'red'] }); }, wait: 4200 },
        { code: ['def check_safe', '# closes'], say: '対策: <b>with open(...)</b>は、エラーを含むすべての抜け道でファイルを閉じます (try/finally も同じ)。デプロイ後、数は<b>24</b>のまま一定です。',
          run: function (a) { L.paint(a, 'fd ' + CHART); set(a, { fds: 'flat' }); }, wait: 4000 },
        { code: 'soft, hard', say: '上限を<b>65536</b>に上げたら? 1時間に 125 件のリークでは約<b>21日</b>しか稼げず、その後また、もっと悪いタイミングで失敗します。',
          run: function (a) { L.paint(a, 'fd nt ' + CHART); set(a, { fds: 'flat', note: ['(65536 − 24) ÷ 1時間 125 ≈ 524 時間 ≈ 21日。上限は本当に必要なときに上げ、リークを隠すためには上げない。', 'amber'] }); }, wait: 4200 },
        { code: 'print(len(os.listdir', say: '予防: <b>開いたディスクリプタ</b>を上限と並べてグラフにし (多くのメトリクスライブラリが process_open_fds と process_max_fds を出力します)、80% でアラートを出し、エラー経路もテストします。',
          run: function (a) { L.paint(a, 'fd nt ' + CHART); set(a, { fds: 'flat', note: ['80% のアラート (819 個) なら 16:20 ごろに鳴り、対応する時間があった。', 'green'] }); }, wait: 4200 },
        { code: 'def check_safe', say: 'まとめ: <b>open にはすべての経路で close が必要</b>。with か finally に任せましょう。',
          run: function (a) { L.paint(a, 'fd ' + CHART + ' moral'); set(a, { fds: 'flat' }); }, wait: 3600 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'os-oom-incident': {
      facts: [['OOM キラー', 'メモリ (システム全体か cgroup) が尽きたときにプロセスを強制終了するカーネルの仕組み'],
        ['終了コード 137', '128 + 9: SIGKILL による終了。Kubernetes では理由 OOMKilled と表示されることが多い'],
        ['RSS', '常駐セットサイズ: プロセスのメモリのうち、実際に RAM にある部分'],
        ['リクエストと上限', 'Kubernetes: リクエストはスケジューリング用に容量を予約し、上限 (limits) は越えられない天井']],
      pitfalls: ['使用量が増える理由を調べずにメモリ上限を上げる。',
        'バッチジョブをピーク (月末、年末) の量ではなく、小さなサンプルでテストする。',
        '強制終了されたプロセスのログ行を期待する。SIGKILL は書く機会を与えない。'],
      uses: ['エクスポート、インポート、ETL ジョブを塊ごとにストリーミングし、メモリを一定に保つ。',
        'ノード単位だけでなくコンテナごとに、上限の 80% でメモリのアラートを出す。'],
      interview: [{ q: 'コンテナが終了コード 137 で終了しました。最初に何を確認しますか?', a: 'OOMKilled だったか (Pod の状態、カーネルやコンテナランタイムのイベント) を確認し、次にメモリのグラフを時系列で見て、リークやデータ増加か急増かを見分けます。' },
        { q: '上限を大きくするのが対策にならないのはなぜですか?', a: 'メモリが入力の大きさや時間とともに増えるなら、どんな固定の上限もいずれ越えます。ノードの容量も無駄にします。増加そのものを直します。' }]
    },
    'os-cpu-throttling': {
      facts: [['cpu.max', 'cgroup v2 の設定で、マイクロ秒単位の「クォータ 期間」。例: "50000 100000" = 0.5 CPU'],
        ['スロットリング', 'cgroup がこの期間のクォータを使い切り、次の期間まで待たされること'],
        ['cpu.stat', 'nr_periods、nr_throttled、throttled_usec などのカウンター'],
        ['CPU リクエスト', 'Kubernetes の重みとスケジューリング上の予約。上限のような越えられない天井ではない']],
      pitfalls: ['平均 CPU が低いのを「CPU は問題ない」と読み、スロットリングで遅延が悪化しているのを見逃す。',
        '小さな上限のもとで忙しいスレッドを多数動かす (あるいはホストのコア数に合わせてプールを作るランタイムを使う)。',
        'バーストのパターンを測らずに、サービス間で CPU 上限をコピーする。'],
      uses: ['p99 遅延が上がったのに CPU 平均が低いときは、まずスロットリングのカウンターを確認する。',
        'スレッドプールの大きさを、ホストのコア数ではなく CPU 上限に合わせる。'],
      interview: [{ q: '平均 CPU 30% の Pod でもスロットルされるのはなぜですか?', a: 'クォータは短い期間 (多くは 100 ms) ごとに適用されるので、長期の平均が低くても、バーストで数ミリ秒のうちに使い切ることがあるからです。' },
        { q: 'スロットリングをどう確認しますか?', a: 'コンテナの cpu.stat (nr_throttled、throttled_usec) か対応するメトリクスを読み、遅延の推移と比べます。' }]
    },
    'os-fd-leak': {
      facts: [['ファイルディスクリプタ', 'ファイル、ソケット、パイプなどを指す、プロセスごとのハンドル'],
        ['RLIMIT_NOFILE', 'プロセスごとに開けるディスクリプタの最大数。ソフト上限はハード上限まで上げられる'],
        ['EMFILE (Errno 24)', '"Too many open files": プロセスがディスクリプタの上限に達した'],
        ['/proc/<pid>/fd', '開いたディスクリプタごとに1項目を並べる Linux のディレクトリ']],
      pitfalls: ['正常な経路でしかファイルを閉じない。',
        'ファイルやソケットを閉じるのをガベージコレクションに任せる。',
        'リークが続いているのに、エラーを消すために ulimit を上げる。'],
      uses: ['長時間動くサービスの開いたディスクリプタ数をダッシュボードで監視する。',
        'lsof -p <pid> で、プロセスがどのファイルやソケットを持っているかを見る。'],
      interview: [{ q: 'ディスクリプタのリークと高負荷をどう見分けますか?', a: '開いたディスクリプタを時系列でグラフにします。負荷はトラフィックとともに上下しますが、リークは着実に増え、トラフィックが減っても下がりません。' },
        { q: 'Python でリークをどう防ぎますか?', a: 'すべての資源に with 文 (コンテキストマネージャー) か try/finally を使い、エラー経路もテストします。' }]
    }
  });
})();
