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
    var LOG = ['<i>02:10</i><span>alert: invoice export failed</span>', '<i>02:14</i><span>pod: OOMKilled, exit 137</span>',
      '<i>02:25</i><span>memory climbs all night</span>', '<i>02:40</i><span>cause: whole month in one list</span>',
      '<i>03:40</i><span>streaming fix deployed</span>', '<i>04:30</i><span>rerun OK, invoices sent</span>'];
    var html = L.i('ch', 30, 16, '<span class="region-l">memory of invoice-export (MiB)</span>', { w: 420, h: 268, cls: 'tos-band' });
    html += bars(L, 'b', O_BEFORE, X0, DX, 52, BASE_Y, SC, 'blue');
    O_HOURS.forEach(function (h, k) { html += L.i('h' + k, X0 + k * DX - 4, BASE_Y + 6, h, { w: 60, cls: 'tos-axis' }); });
    O_BEFORE.forEach(function (v, k) { html += L.i('v' + k, X0 + k * DX - 4, 0, '<span id="tos-o-v' + k + 't"></span>', { w: 60, cls: 'tos-axis' }); });
    html += L.i('lim', 50, BASE_Y - Math.round(O_LIMIT * SC), '<span>limit 512 MiB</span>', { w: 390, cls: 'tos-limit tos-limit-l' });
    html += L.i('alr', 50, BASE_Y - Math.round(O_ALERT * SC), '<span>alert at 80%</span>', { w: 390, cls: 'tos-limit tos-limit-l', style: 'border-top-color:var(--amber);--red:var(--amber)' });
    html += L.i('log', 470, 40, '<div class="hd">incident log · Hoshizora Pay</div><div class="tos-rows" id="tos-o-logv"></div>', { w: 310, cls: 'card gray' });
    html += L.i('kc', 470, 212, '<div class="hd">kubectl describe pod</div><div class="tos-rows"><div><i>Last State</i><span>Terminated</span></div>' +
      '<div><i>Reason</i><b>OOMKilled</b></div><div><i>Exit Code</i><b>137</b></div></div>', { w: 310, cls: 'card red' });
    html += L.i('nt', 30, 330, '<span id="tos-o-ntv"></span>', { w: 750, cls: 'tos-note amber' });
    html += moral(L, 'Memory that grows with the data will hit the limit one day: stream it, and alert early.');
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
      level: 'pro', id: 'os-oom-incident', title: 'Incident: OOMKilled at 2 a.m.', pillar: 'Incident', file: 'export.py',
      tag: 'A month-end batch job dies with <b>exit code 137</b>. Reading it as an OS signal, finding the memory pattern and fixing the code, not the limit.',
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
        { code: 'LIMIT_MIB', say: '02:10 at <b>Hoshizora Pay</b>, a fictional Tokyo payments firm. The nightly invoice export failed, on <b>month-end</b>, and clients expect invoices by 09:00.',
          run: function (a) { L.paint(a, 'log nt'); set(a, { log: 1, note: ['Month-end close: the biggest run of the month, with a hard morning deadline.', 'amber'] }); }, wait: 4000 },
        { code: 'LIMIT_MIB', say: 'First fact: the pod was <b>OOMKilled</b> with exit code <b>137</b>. The container used more memory than its 512 MiB limit.',
          run: function (a) { L.paint(a, 'log kc'); set(a, { log: 2 }); a.flash(L.id('kc')); }, wait: 3800 },
        { code: 'print(128 + signal.SIGKILL)', say: '137 = 128 + 9: the process died from signal 9, <b>SIGKILL</b>, sent by the kernel\'s OOM killer for the container\'s cgroup. SIGKILL cannot be caught, so there was no clean-up and no last log line.',
          run: function (a) { L.paint(a, 'log kc nt'); set(a, { log: 2, note: ['Exit codes above 128 mean "killed by signal (code − 128)".', 'red'] }); }, wait: 4400 },
        { code: 'def export_all', say: 'The memory graph tells the story: <b>180 MiB</b> at 22:00, climbing every hour, until it touched the limit at 02:00. Not a spike: steady growth.',
          run: function (a) { L.paint(a, 'log ' + CHART); set(a, { log: 3, bars: 'before' }); grow(a); }, wait: 4200 },
        { code: 'data = list(rows)', say: 'The cause is in the code: <b>list(rows)</b> holds every row of the month at once. Month-end has the most rows, so it is the first night to cross the line.',
          run: function (a) { L.paint(a, 'log nt ' + CHART); set(a, { log: 4, bars: 'before', note: ['2.1 million rows held at once; memory use grows with the data.', 'red'] }); }, wait: 4000 },
        { code: 'LIMIT_MIB', say: 'The tempting fix is to <b>raise the limit</b> to 2 GiB. It only moves the crash to a bigger month, and takes RAM from the other pods on the node.',
          run: function (a) { L.paint(a, 'log nt ' + CHART); set(a, { log: 4, bars: 'before', note: ['Raising the limit treats the symptom. Next year\'s data will cross it again.', 'amber'] }); }, wait: 4000 },
        { code: ['def export_stream', 'batch.clear()'], say: 'The real fix: <b>stream</b> rows in chunks of 10,000 and write each chunk out. Memory stays near <b>200 MiB</b> however big the month gets.',
          run: function (a) { L.paint(a, 'log ' + CHART); set(a, { log: 6, bars: 'after' }); }, wait: 4000 },
        { code: 'export_stream(range', say: 'Prevention: an alert at <b>80%</b> of the limit would have fired at <b>01:00</b>, an hour before the kill. Also test with month-end data volumes.',
          run: function (a) { L.paint(a, 'log nt alr ' + CHART); set(a, { log: 6, bars: 'before', note: ['Before the fix, memory passed the 80% line (409.6 MiB) at 01:00.', 'amber'] }); }, wait: 4200 },
        { code: 'export_stream(range', say: 'For the client, a Japanese incident report (障害報告書) usually covers what happened, impact, cause, the fix and <b>prevention measures</b> (再発防止策).',
          run: function (a) { L.paint(a, 'log nt ' + CHART); set(a, { log: 6, bars: 'after', note: ['Be specific: "streamed the export; alert at 80%; month-end load test" beats "we will be careful".', 'green'] }); }, wait: 4200 },
        { code: 'export_stream(range', say: 'The takeaway: <b>memory that grows with the data will hit the limit one day</b>. Stream it, and alert well before the kill.',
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
    html += L.i('lat', 30, 14, '<span class="tos-lbl">one request</span><br><span class="tos-big" id="tos-c-latv">–</span>', { w: 180, cls: 'card gray' });
    html += L.i('cpu', 225, 14, '<span class="tos-lbl">CPU, 1-min average</span><br><span class="tos-big">31%</span>', { w: 180, cls: 'card gray' });
    html += L.i('cfg', 420, 14, '<span class="tos-lbl">cgroup cpu.max</span><br><b id="tos-c-cfgv">50000 100000</b> <small id="tos-c-cfgs">= 0.5 CPU</small>', { w: 260, cls: 'card purple' });
    html += L.i('pl0', X0 + 4, 104, 'period 1', { cls: 'tos-lbl' });
    html += L.i('pl1', X0 + px(C_PERIOD) + 4, 104, 'period 2', { cls: 'tos-lbl' });
    for (var k = 0; k < C_THREADS; k++) {
      html += L.i('n' + k, 20, LY(k) + 7, 'thread ' + (k + 1), { w: 84, cls: 'tos-lbl' });
      html += L.i('r' + k, X0, LY(k), '12.5', { w: px(C_RUN1) - 1, cls: 'tos-seg blue' });
      html += L.i('t' + k, X0 + px(C_RUN1), LY(k), 'throttled', { w: px(C_PERIOD - C_RUN1) - 1, cls: 'tos-seg tos-thr' });
      html += L.i('s' + k, X0 + px(C_PERIOD), LY(k), '', { w: px(C_SLOW - C_PERIOD), cls: 'tos-seg blue' });
      html += L.i('f' + k, X0, LY(k), '15 ms', { w: px(C_FAST) - 1, cls: 'tos-seg green' });
    }
    var axis = '';
    for (var t = 0; t <= 100; t += 20) axis += '<span class="tos-axis" style="position:absolute;left:' + (px(t) - 12) + 'px;top:8px;width:24px">' + t + '</span><i class="tos-tick" style="left:' + px(t) + 'px"></i>';
    html += L.i('ax', X0, 284, axis + '<span class="tos-axis" style="position:absolute;left:' + (px(110) + 6) + 'px;top:8px">ms</span>', { w: px(110), h: 24, style: 'border-top:1.5px solid var(--line-strong)' });
    html += L.i('dn', X0 + px(C_SLOW) + 6, 252, '<b>done 102.5 ms</b>', { w: 96, cls: 'tos-lbl' });
    html += L.i('nt', 30, 330, '<span id="tos-c-ntv"></span>', { w: 750, cls: 'tos-note amber' });
    html += moral(L, 'A CPU limit is a time budget per 100 ms: busy threads spend it fast, then everyone waits.');
    var LANES = range(C_THREADS).map(function (k) { return 'n' + k; }).join(' ');
    var seg = function (key) { return range(C_THREADS).map(function (k) { return key + k; }).join(' '); };
    var TOP = 'lat cpu cfg';
    var AX = ' ax p0 p1 pl0 pl1 ' + LANES;
    /* o: lat ('slow' | 'fast' | 0), fix, note [text, tone] */
    var set = function (a, o) {
      L.put(a, 'latv', o.lat === 'slow' ? C_SLOW + ' ms' : o.lat === 'fast' ? C_FAST + ' ms' : '–');
      L.tone(a, 'lat', o.lat === 'slow' ? 'red' : o.lat === 'fast' ? 'green' : 'gray');
      L.put(a, 'cfgv', o.fix ? '200000 100000' : '50000 100000');
      L.put(a, 'cfgs', o.fix ? '= 2 CPUs' : '= 0.5 CPU');
      L.tone(a, 'cfg', o.fix ? 'green' : 'purple');
      L.put(a, 'ntv', o.note ? o.note[0] : '');
      L.tone(a, 'nt', o.note ? o.note[1] : 'amber');
    };
    S.push(fin({
      level: 'pro', id: 'os-cpu-throttling', title: 'Incident: Slow API, Idle CPU', pillar: 'Containers', file: 'throttle.py',
      tag: 'Latency jumps from 15 ms to over 100 ms, yet the CPU graph looks calm. The culprit is the container\'s <b>CPU quota</b>: the kernel <b>throttles</b> the threads for most of each period.',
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
        { code: 'PERIOD_MS', say: '<b>Kumo Travel</b> (fictional) runs a Golden Week campaign. Booking requests that took 15 ms now take <b>102.5 ms</b>, but the CPU graph says 31%. "It is not the CPU," says the team.',
          run: function (a) { L.paint(a, TOP); set(a, { lat: 'slow' }); }, wait: 4400 },
        { code: 'QUOTA_MS', say: 'The pod has a CPU limit. In cgroup v2 it is <b>cpu.max = "50000 100000"</b>: at most 50 ms of CPU time in every 100 ms period, shared by <b>all</b> its threads.',
          run: function (a) { L.paint(a, TOP + ' nt'); set(a, { lat: 'slow', note: ['A limit of 0.5 CPU is not "half a core, smoothly". It is a budget that resets every period.', 'amber'] }); a.flash(L.id('cfg')); }, wait: 4400 },
        { code: ['THREADS', 'WORK_MS'], say: 'One request fans out to <b>4 threads</b>, each needing <b>15 ms</b> of CPU: 60 ms in total, more than one period\'s budget.',
          run: function (a) { L.paint(a, TOP + AX); set(a, { lat: 'slow' }); }, wait: 3800 },
        { code: ['burst = min(quota', 'if burst == left'], say: 'All four run in parallel on different cores. Together they burn the 50 ms budget in just <b>12.5 ms</b> of wall-clock time.',
          run: function (a) { L.paint(a, TOP + AX + ' ' + seg('r')); set(a, { lat: 'slow' }); }, wait: 3800 },
        { code: ['left -= burst', '# throttled'], say: 'Budget gone: the kernel <b>throttles</b> the whole group for the remaining <b>87.5 ms</b>. The threads are ready to run, but not allowed to.',
          run: function (a) { L.paint(a, TOP + AX + ' ' + seg('r') + ' ' + seg('t') + ' nt'); set(a, { lat: 'slow', note: ['cpu.stat shows it: nr_throttled and throttled_usec keep rising.', 'red'] }); }, wait: 4200 },
        { code: 'return t + burst', say: 'A new period starts at 100 ms. The last 10 ms of work takes 2.5 ms on four threads: the request ends at <b>102.5 ms</b> instead of 15.',
          run: function (a) { L.paint(a, TOP + AX + ' ' + seg('r') + ' ' + seg('t') + ' ' + seg('s') + ' dn'); set(a, { lat: 'slow' }); }, wait: 4000 },
        { code: 'print(finish_time(QUOTA_MS))', say: 'Why did the graph look calm? A <b>1-minute average</b> smooths 12.5 ms bursts and 87.5 ms pauses into a modest number. Averages hide throttling.',
          run: function (a) { L.paint(a, TOP + AX + ' ' + seg('r') + ' ' + seg('t') + ' ' + seg('s') + ' dn nt'); set(a, { lat: 'slow', note: ['Watch throttling counters and latency percentiles, not only average CPU %.', 'amber'] }); a.flash(L.id('cpu')); }, wait: 4200 },
        { code: 'print(finish_time(200))', say: 'Fix: give the pod a limit that fits its parallel work, here <b>2 CPUs</b> (200 ms per period). The request finishes in <b>15 ms</b>, never throttled.',
          run: function (a) { L.paint(a, TOP + AX + ' ' + seg('f') + ' nt'); set(a, { lat: 'fast', fix: 1, note: ['Or size the worker pool to the limit. Some teams set CPU requests and drop CPU limits.', 'green'] }); }, wait: 4200 },
        { code: 'print(finish_time(200))', say: 'The takeaway: <b>a CPU limit is a time budget per period</b>. Many busy threads spend it fast, and then everyone waits.',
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
    var html = L.i('ch', 30, 16, '<span class="region-l">open file descriptors, image service</span>', { w: 430, h: 268, cls: 'tos-band' });
    html += bars(L, 'b', E_FDS, X0, DX, 34, BASE_Y, SC, 'blue');
    E_FDS.forEach(function (_, k) { html += L.i('h' + k, X0 + k * DX - 6, BASE_Y + 6, (10 + k) + ':00', { w: 46, cls: 'tos-axis' }); });
    html += L.i('lim', 46, BASE_Y - Math.round(E_LIMIT * SC), '<span>ulimit -n 1024</span>', { w: 404, cls: 'tos-limit' });
    html += L.i('fd', 480, 40, '<div class="hd">fd table · pid 3170</div><div class="tos-rows" id="tos-e-fdv"></div>', { w: 300, cls: 'card purple' });
    html += L.i('er', 480, 236, '<div class="hd">app log 18:00</div><code>OSError: [Errno 24] Too many open files</code>', { w: 300, cls: 'card red' });
    html += L.i('nt', 30, 330, '<span id="tos-e-ntv"></span>', { w: 750, cls: 'tos-note amber' });
    html += moral(L, 'Every open needs a close on every path: let with or finally do it for you.');
    var BARS = range(E_FDS.length).map(function (k) { return 'b' + k + ' h' + k; }).join(' ');
    var CHART = 'ch lim ' + BARS;
    var FD_BASE = ['<div><i>0 1 2</i><span>stdin, stdout, stderr</span></div>', '<div><i>3</i><span>socket :8080</span></div>', '<div><i>4–23</i><span>logs, libs, DB</span></div>'];
    var FD_LEAK = ['<div><i>24</i><span>upload-0007.jpg</span></div>', '<div><i>25</i><span>upload-0013.jpg</span></div>', '<div><i>…</i><span>…</span></div>', '<div><i>1023</i><span>upload-9881.jpg</span></div>'];
    /* o: fds ('leak' | 'flat' | 0), table (0 | 1 leaked rows), note */
    var set = function (a, o) {
      var vals = o.fds === 'flat' ? E_FDS.map(function () { return E_BASE; }) : o.fds === 'leak' ? E_FDS : E_FDS.map(function () { return 0; });
      setBars(a, L, 'b', vals, BASE_Y, SC, function (v) { return o.fds === 'flat' ? 'green' : v >= E_LIMIT ? 'red' : v >= 0.8 * E_LIMIT ? 'amber' : 'blue'; });
      L.put(a, 'fdv', FD_BASE.concat(o.table ? FD_LEAK : []).join('') + '<div><i>open</i><b>' + (o.table ? E_LIMIT : E_BASE) + ' of ' + E_LIMIT + '</b></div>');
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
      level: 'pro', id: 'os-fd-leak', title: 'Incident: Too Many Open Files', pillar: 'Incident', file: 'upload.py',
      tag: 'During a year-end sale, uploads start failing with <b>Errno 24</b>. A slow, steady <b>file descriptor leak</b> hit the per-process limit after eight hours.',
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
        { code: 'print("fd limit"', say: '18:05 at <b>Komorebi Mart</b> (fictional), on the year-end sale (年末セール). Product photo uploads fail with <b>[Errno 24] Too many open files</b>. Since 10:00 all was fine.',
          run: function (a) { L.paint(a, 'er'); set(a, {}); a.flash(L.id('er'), 'shake'); }, wait: 4400 },
        { code: 'soft, hard', say: 'Every open file, socket and pipe takes a slot in the process\'s <b>descriptor table</b>. The soft limit (<b>ulimit -n</b>) is often 1024 by default; containers may differ.',
          run: function (a) { L.paint(a, 'er fd'); set(a, {}); }, wait: 4000 },
        { code: 'listdir("/proc/self/fd")', say: 'Count them: <b>ls /proc/&lt;pid&gt;/fd | wc -l</b>, hour by hour. From 24 at 10:00 the count rises by <b>125 an hour</b> and reaches 1024 at 18:00.',
          run: function (a) { L.paint(a, 'er fd ' + CHART); set(a, { fds: 'leak' }); grow(a); }, wait: 4400 },
        { code: 'listdir("/proc/self/fd")', say: 'Traffic rose and fell all day, but the line only goes <b>up</b>: that is a <b>leak</b>, not load. <b>lsof -p</b> shows hundreds of old upload files still open.',
          run: function (a) { L.paint(a, 'fd ' + CHART); set(a, { fds: 'leak', table: 1 }); a.flash(L.id('fd')); }, wait: 4200 },
        { code: ['skips os.close', 'raise ValueError', '    os.close(fd)'], say: 'The bug: when an upload is not a PNG, the code raises <b>before close()</b>. Each rejected phone photo leaves one descriptor open, about 125 an hour.',
          run: function (a) { L.paint(a, 'fd nt ' + CHART); set(a, { fds: 'leak', table: 1, note: ['Raw descriptors from os.open are never closed for you; the same leak happens in any language.', 'red'] }); }, wait: 4200 },
        { code: ['def check_safe', '# closes'], say: 'The fix: <b>with open(...)</b> closes the file on every exit path, errors included (try/finally does the same). After the deploy, the count stays flat at <b>24</b>.',
          run: function (a) { L.paint(a, 'fd ' + CHART); set(a, { fds: 'flat' }); }, wait: 4000 },
        { code: 'soft, hard', say: 'What about raising the limit to <b>65536</b>? At 125 leaks an hour that only buys about <b>21 days</b>, and then it fails again, at a worse time.',
          run: function (a) { L.paint(a, 'fd nt ' + CHART); set(a, { fds: 'flat', note: ['(65536 − 24) ÷ 125 per hour ≈ 524 hours ≈ 21 days. Raise limits for real need, never to hide a leak.', 'amber'] }); }, wait: 4200 },
        { code: 'print(len(os.listdir', say: 'Prevention: chart <b>open descriptors</b> against the limit (many metrics libraries export process_open_fds and process_max_fds), alert at 80%, and test error paths.',
          run: function (a) { L.paint(a, 'fd nt ' + CHART); set(a, { fds: 'flat', note: ['An 80% alert (819 descriptors) would have fired around 16:20, with time to act.', 'green'] }); }, wait: 4200 },
        { code: 'def check_safe', say: 'The takeaway: <b>every open needs a close on every path</b>. Let with or finally do it for you.',
          run: function (a) { L.paint(a, 'fd ' + CHART + ' moral'); set(a, { fds: 'flat' }); }, wait: 3600 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'os-oom-incident': {
      facts: [['OOM killer', 'Kernel mechanism that kills a process when memory (system or cgroup) runs out'],
        ['Exit code 137', '128 + 9: terminated by SIGKILL; in Kubernetes often shown with reason OOMKilled'],
        ['RSS', 'Resident set size: the part of a process\'s memory actually in RAM'],
        ['Requests vs limits', 'Kubernetes: requests reserve capacity for scheduling; limits are the hard ceiling']],
      pitfalls: ['Raising the memory limit without finding why usage grows.',
        'Testing batch jobs with a small sample instead of peak (month-end, year-end) volumes.',
        'Expecting a log line from the killed process: SIGKILL gives it no chance to write one.'],
      uses: ['Streaming exports, imports and ETL jobs in chunks so memory stays flat.',
        'Alerting on memory at 80% of the limit, per container, not only per node.'],
      interview: [{ q: 'A container exits with code 137. What do you check first?', a: 'Whether it was OOMKilled (pod status, kernel or container runtime events), then its memory graph over time to tell a leak or data growth from a spike.' },
        { q: 'Why is a bigger limit not a fix?', a: 'If memory grows with input size or time, any fixed limit is crossed eventually; it also wastes node capacity. Fix the growth.' }]
    },
    'os-cpu-throttling': {
      facts: [['cpu.max', 'cgroup v2 setting "quota period" in microseconds, e.g. "50000 100000" = 0.5 CPU'],
        ['Throttling', 'The cgroup used its quota for this period and must wait for the next one'],
        ['cpu.stat', 'Counters including nr_periods, nr_throttled and throttled_usec'],
        ['CPU request', 'Kubernetes weight and scheduling reservation; not a hard ceiling like a limit']],
      pitfalls: ['Reading low average CPU as "CPU is fine" while latency suffers from throttling.',
        'Running many busy threads (or a runtime that sizes its pool to the host\'s core count) under a small limit.',
        'Copying CPU limits between services without measuring their burst pattern.'],
      uses: ['Checking throttling counters first when p99 latency rises but CPU averages look low.',
        'Sizing thread pools to the CPU limit, not to the number of host cores.'],
      interview: [{ q: 'Why can a pod at 30% average CPU still be throttled?', a: 'The quota is enforced per short period (often 100 ms); bursts can exhaust it within a few milliseconds even if the long-term average is low.' },
        { q: 'How would you confirm throttling?', a: 'Read cpu.stat for the container (nr_throttled, throttled_usec) or the matching metrics, and compare with latency over time.' }]
    },
    'os-fd-leak': {
      facts: [['File descriptor', 'Per-process handle for files, sockets, pipes and more'],
        ['RLIMIT_NOFILE', 'Max open descriptors per process; soft limit can be raised up to the hard limit'],
        ['EMFILE (Errno 24)', '"Too many open files": the process hit its descriptor limit'],
        ['/proc/<pid>/fd', 'Linux directory listing one entry per open descriptor']],
      pitfalls: ['Closing files only on the happy path.',
        'Relying on garbage collection to close files or sockets.',
        'Raising ulimit to make the error go away while the leak continues.'],
      uses: ['Watching open descriptors in dashboards for long-running services.',
        'Using lsof -p <pid> to see which files and sockets a process holds.'],
      interview: [{ q: 'How do you tell a descriptor leak from high load?', a: 'Plot open descriptors over time: load rises and falls with traffic, a leak climbs steadily and does not come down when traffic drops.' },
        { q: 'How do you prevent leaks in Python?', a: 'Use with statements (context managers) or try/finally for every resource, and test error paths.' }]
    }
  });
})();
