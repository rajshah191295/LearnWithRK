/* Operating Systems track: Intermediate lessons (level 'mid'): CPU scheduling, virtual memory, page replacement.
 * Stage is 800 x 450 px. Steps name their code lines by text (step.code -> step.line, see fin()).
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * All numbers on stage are computed from the fixed data below; a check throws if they drift.
 * Every class and id starts with tos- (CSS: core.css + intermediate.css). Figures are fictional examples. */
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

  /* ======================= 4. CPU scheduling ======================= */
  var JOBS = [['A', 8, 'blue'], ['B', 4, 'purple'], ['C', 2, 'green']];
  var Q = 2;
  /* each schedule: list of [job index, start, end] */
  var fcfsOf = function (order) {
    var t = 0;
    return order.map(function (j) { var seg = [j, t, t + JOBS[j][1]]; t += JOBS[j][1]; return seg; });
  };
  var SCH_FCFS = fcfsOf([0, 1, 2]);
  var SCH_SJF = fcfsOf([0, 1, 2].sort(function (x, y) { return JOBS[x][1] - JOBS[y][1]; }));
  var SCH_RR = (function () {
    var left = JOBS.map(function (j) { return j[1]; }), q = [0, 1, 2], t = 0, out = [];
    while (q.length) {
      var j = q.shift(), run = Math.min(Q, left[j]);
      out.push([j, t, t + run]); t += run; left[j] -= run;
      if (left[j]) q.push(j);
    }
    return out;
  })();
  var finish = function (sch) { var f = [0, 0, 0]; sch.forEach(function (s) { f[s[0]] = Math.max(f[s[0]], s[2]); }); return f; };
  var firstRun = function (sch) { var f = [-1, -1, -1]; sch.forEach(function (s) { if (f[s[0]] < 0) f[s[0]] = s[1]; }); return f; };
  var waits = function (sch) { return finish(sch).map(function (t, j) { return t - JOBS[j][1]; }); };
  var avg = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0) / xs.length; };
  var W_F = waits(SCH_FCFS), W_S = waits(SCH_SJF), W_R = waits(SCH_RR), R_R = firstRun(SCH_RR);
  if (W_F.join() !== '0,8,12' || W_S.join() !== '6,2,0' || W_R.join() !== '6,6,4' || SCH_RR.length !== 7 ||
    avg(W_F).toFixed(2) !== '6.67' || avg(W_S).toFixed(2) !== '2.67' || avg(W_R).toFixed(2) !== '5.33' ||
    R_R.join() !== '0,2,4' || finish(SCH_RR)[0] !== 14) throw new Error('os-scheduling: data drifted');
  (function () {
    var L = lesson('tos-s-');
    var X0 = 130, SC = 34, ROWS = [['f', SCH_FCFS, W_F, 98], ['s', SCH_SJF, W_S, 168], ['r', SCH_RR, W_R, 238]];
    var segIds = function (r) { var row = ROWS[r]; return row[1].map(function (_, k) { return row[0] + k; }).join(' '); };
    var waitTxt = function (w) { return JOBS.map(function (j, k) { return j[0] + ' ' + w[k]; }).join(' · '); };
    var html = '';
    JOBS.forEach(function (j, k) {
      html += L.i('q' + k, 200 + k * 112, 22, j[0] + ' · ' + j[1] + ' ms', { w: 100, h: 34, cls: 'tos-cell ' + j[2] });
    });
    html += L.i('ql', 20, 32, '実行可能キュー、t = 0', { cls: 'tos-lbl' });
    ROWS.forEach(function (row) {
      html += L.i(row[0] + 'l', 20, row[3] + 7, row[0] === 'f' ? 'FCFS' : row[0] === 's' ? 'SJF' : 'ラウンドロビン q = 2', { w: 106, cls: 'tos-lbl' });
      row[1].forEach(function (s, k) {
        html += L.i(row[0] + k, X0 + s[1] * SC, row[3], JOBS[s[0]][0], { w: (s[2] - s[1]) * SC - 2, cls: 'tos-seg ' + JOBS[s[0]][2] });
      });
      html += L.i(row[0] + 'v', 628, row[3] - 8, '<b>平均待ち ' + avg(row[2]).toFixed(2) + ' ms</b><br><small>' + waitTxt(row[2]) + '</small>', { w: 160, cls: 'tos-note gray' });
    });
    var axis = '';
    for (var t = 0; t <= 14; t += 2) axis += '<span class="tos-axis" style="position:absolute;left:' + (t * SC - 10) + 'px;top:8px;width:20px">' + t + '</span><i class="tos-tick" style="left:' + (t * SC) + 'px"></i>';
    html += L.i('ax', X0, 280, axis + '<span class="tos-axis" style="position:absolute;left:' + (14 * SC + 16) + 'px;top:8px">ms</span>', { w: 14 * SC, h: 24, style: 'border-top:1.5px solid var(--line-strong)' });
    html += L.i('nt', 20, 330, '<span id="tos-s-ntv"></span>', { w: 760, cls: 'tos-note amber' });
    html += moral(L, '万能なスケジューラはない。SJF は待ちを最小にし、ラウンドロビンは全員の応答を保つ。');
    var BASE = 'q0 q1 q2 ql fl sl rl ax';
    var note = function (a, txt) { L.put(a, 'ntv', txt); };
    var reveal = function (a, r) {
      var ids = segIds(r).split(' ');
      if (a.instant) return;
      a.hide(ids.map(L.id).join(' '));
      ids.forEach(function (id, k) { a.later(350 * (k + 1), function () { a.show(L.id(id)); }); });
    };
    S.push(fin({
      level: 'mid', id: 'os-scheduling', title: 'CPU スケジューリング: FCFS、SJF、ラウンドロビン', pillar: 'スケジューリング', file: 'schedule.py',
      tag: '複数のプロセスが実行可能なとき、どれを動かすかは<b>スケジューラ</b>が決めます。同じ3つのジョブでも、<b>FCFS</b>、<b>SJF</b>、<b>ラウンドロビン</b>で待ち時間は大きく変わります。',
      code: [
        'JOBS = [("A", 8), ("B", 4), ("C", 2)]',
        '# CPU burst in ms; all arrive at t = 0',
        'def fcfs(jobs):',
        '    t, wait = 0, {}',
        '    for name, burst in jobs:',
        '        wait[name] = t',
        '        t += burst',
        '    return wait',
        'def sjf(jobs):',
        '    jobs = sorted(jobs, key=lambda j: j[1])',
        '    return fcfs(jobs)',
        'def rr(jobs, q=2):',
        '    left, t, done = dict(jobs), 0, {}',
        '    queue = [n for n, _ in jobs]',
        '    while queue:',
        '        n = queue.pop(0)',
        '        run = min(q, left[n])',
        '        t += run; left[n] -= run',
        '        if left[n]: queue.append(n)',
        '        else: done[n] = t',
        '    return {n: done[n]-b for n, b in jobs}',
        'for f in (fcfs, sjf, rr):',
        '    w = f(JOBS)',
        '    avg = sum(w.values()) / len(w)',
        '    print(f.__name__, w, round(avg, 2))'
      ].join('\n'),
      html: html,
      steps: [
        { code: ['JOBS =', '# CPU burst'], say: '3つのジョブが同時に実行可能になります。<b>A</b>は CPU を 8 ms、<b>B</b>は 4 ms、<b>C</b>は 2 ms 必要です。コアは1つなので、順番に使います。',
          run: function (a) { L.paint(a, BASE); }, wait: 3600 },
        { code: ['def fcfs', 'for name, burst'], say: '<b>先着順</b> (FCFS): 到着順に、各ジョブを最後まで実行します。単純で、ある意味では公平です。',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0)); reveal(a, 0); }, wait: 3400 },
        { code: 'wait[name] = t', say: '待ち時間は A 0、B 8、C 12 ms で、平均<b>6.67 ms</b>です。短い C が長い A の後ろで待たされます。<b>コンボイ効果</b>です。',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0) + ' fv nt'); note(a, 'コンボイ効果: 2 ms のジョブが 8 ms のジョブの後ろで 12 ms 待つ。'); }, wait: 3800 },
        { code: ['def sjf', 'sorted('], say: '<b>最短ジョブ優先</b> (SJF): C、B、A の順です。待ちは 0、2、6 ms で平均<b>2.67 ms</b>。全員が同時に到着した場合の最小値です。',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0) + ' fv ' + segIds(1) + ' sv'); reveal(a, 1); }, wait: 4000 },
        { code: 'sorted(', say: '落とし穴: OS はバースト長を前もって<b>知ることができません</b>。また短いジョブが次々来ると、長いジョブは永久に<b>飢餓状態</b>になり得ます。',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0) + ' fv ' + segIds(1) + ' sv nt'); note(a, '実際のスケジューラは、過去の振る舞いなどからバーストを推定するしかない。'); }, wait: 3800 },
        { code: ['def rr', 'run = min(q', 'queue.append(n)'], say: '<b>ラウンドロビン</b>は各ジョブに<b>2 ms</b>のスライスを与え、終わったらキューの最後に回します。A B C A B A A。',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0) + ' fv ' + segIds(1) + ' sv ' + segIds(2)); reveal(a, 2); }, wait: 4000 },
        { code: 'done[n]-b', say: '平均待ちは<b>5.33 ms</b>ですが、どのジョブも 4 ms 以内に始まります。初回実行は 0、2、4 ms。この速い<b>応答</b>が、デスクトップを快適に感じさせます。',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0) + ' fv ' + segIds(1) + ' sv ' + segIds(2) + ' rv nt'); note(a, '初回実行: A は 0 ms、B は 2 ms、C は 4 ms (平均 2 ms)。'); }, wait: 4200 },
        { code: 'def rr(jobs, q=2)', say: 'スライスの長さが大事です。短すぎると CPU は<b>コンテキストスイッチ</b>に時間を浪費し、長すぎるとラウンドロビンは FCFS に戻ってしまいます。',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0) + ' fv ' + segIds(1) + ' sv ' + segIds(2) + ' rv nt'); note(a, '切り替えのたびにレジスタを保存・復元し、CPU キャッシュも冷えてしまう。'); }, wait: 3800 },
        { code: ['for f in', 'print(f.__name__'], say: '実際のカーネルはこれらの考えを組み合わせます。Linux は重みに応じて CPU 時間を公平に分け (CFS、カーネル 6.6 で<b>EEVDF</b>に置き換え)、スリープしていたタスクを優遇します。',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0) + ' fv ' + segIds(1) + ' sv ' + segIds(2) + ' rv nt moral'); note(a, 'nice 値や cgroup の重みで、タスクの取り分を変えられる。'); }, wait: 4200 }
      ]
    }));
  })();

  /* ======================= 5. Virtual memory and paging ======================= */
  var PAGE = 4096;
  var VM_TABLE = [5, 9, 3, -1];          /* page -> frame of process A; -1 = not in RAM */
  var VM_FREE = 7, VM_B = 1;              /* the free frame; process B's page 0 */
  var tr = function (va, table) { var pg = Math.floor(va / PAGE), off = va % PAGE; return table[pg] < 0 ? -1 : table[pg] * PAGE + off; };
  var VA1 = 0x2A3C, VA2 = 0x3010;
  var hx = function (n, w) { var s = n.toString(16).toUpperCase(); while (s.length < (w || 0)) s = '0' + s; return '0x' + s; };
  if (Math.floor(VA1 / PAGE) !== 2 || VA1 % PAGE !== 0xA3C || tr(VA1, VM_TABLE) !== 0x3A3C || tr(VA2, VM_TABLE) !== -1 ||
    tr(VA2, [5, 9, 3, VM_FREE]) !== 0x7010 || PAGE !== Math.pow(2, 12)) throw new Error('os-virtual-memory: data drifted');
  (function () {
    var L = lesson('tos-v-');
    var vy = function (k) { return 100 + k * 56; };
    var fy = function (f) { return 92 + f * 30; };
    /* who uses frame f: [kind, label]; kind is a fixed key (never translated), label is display text */
    var owner = function (f, faulted, showB) {
      for (var k = 0; k < 4; k++) if (VM_TABLE[k] === f || (k === 3 && faulted && f === VM_FREE)) return [1, 'A · ページ ' + k];
      if (f === VM_FREE) return [0, '空き'];
      if (f === VM_B && showB) return [2, 'B · ページ 0'];
      return [3, '他'];
    };
    var html = svg(
      range(3).map(function (k) { return L.w('pw' + k, 'M 190 ' + (vy(k) + 22) + ' L 278 ' + (vy(k) + 22)); }).join('') +
      L.w('pw3', 'M 190 ' + (vy(3) + 22) + ' L 278 ' + (vy(3) + 22)) +
      range(3).map(function (k) { return L.w('fw' + k, 'M 450 ' + (vy(k) + 22) + ' L 558 ' + (fy(VM_TABLE[k]) + 13)); }).join('') +
      L.w('dw', 'M 365 ' + (vy(3) + 46) + ' L 365 344') +
      L.w('fw3', 'M 450 ' + (vy(3) + 22) + ' L 558 ' + (fy(VM_FREE) + 13)));
    html += L.i('va', 20, 10, '<span class="tos-lbl">仮想</span> <span class="tos-big" id="tos-v-vav">–</span>', { w: 200, cls: 'card blue' });
    html += L.i('pg', 232, 16, '<span id="tos-v-pgv">ページ 2</span>', { w: 96, h: 40, cls: 'tos-cell purple' });
    html += L.i('off', 336, 16, '<span id="tos-v-offv">オフセット 0xA3C</span>', { w: 124, h: 40, cls: 'tos-cell amber' });
    html += L.i('pa', 470, 10, '<span class="tos-lbl">物理</span> <span class="tos-big" id="tos-v-pav">–</span>', { w: 210, cls: 'card green' });
    html += L.i('vl', 30, 76, 'プロセス A · 仮想ページ', { cls: 'tos-lbl' });
    html += L.i('tl', 280, 76, 'ページテーブル (MMU)', { cls: 'tos-lbl' });
    html += L.i('rl', 560, 70, 'RAM · 4 KiB のフレーム', { cls: 'tos-lbl' });
    range(4).forEach(function (k) {
      html += L.i('v' + k, 30, vy(k), 'ページ ' + k + '<small>' + hx(k * PAGE, 4) + '–' + hx(k * PAGE + PAGE - 1, 4) + '</small>', { w: 160, h: 44, cls: 'tos-cell blue' });
      html += L.i('t' + k, 280, vy(k), '<span id="tos-v-t' + k + 'v"></span>', { w: 170, h: 44, cls: 'tos-cell gray' });
    });
    range(10).forEach(function (f) { html += L.i('f' + f, 560, fy(f), '<span id="tos-v-f' + f + 'v"></span>', { w: 220, h: 26, cls: 'tos-cell gray' }); });
    html += L.i('dk', 280, 346, 'ディスク (ファイルかスワップ)', { w: 170, h: 36, cls: 'tos-cell gray' });
    html += L.i('tlb', 30, 340, '<b>TLB</b> キャッシュ: ページ 2 → フレーム 3', { w: 230, cls: 'tos-note green' });
    html += L.i('pb', 30, 340, '<b>プロセス B</b>: そのページ 0 → フレーム 1', { w: 230, cls: 'tos-note purple' });
    html += moral(L, 'アドレスはすべて仮想。MMU がページをフレームに対応づけ、足りない分はカーネルが埋める。');
    var FR = range(10).map(function (f) { return 'f' + f; }).join(' ');
    var BASE = 'vl tl rl v0 v1 v2 v3 ' + FR;
    var TB = ' t0 t1 t2 t3 pw0 pw1 pw2 pw3 fw0 fw1 fw2';
    /* o: va (number), hot page, fault state 0 none / 1 fault / 2 loaded, showB */
    var set = function (a, o) {
      var faulted = o.fault === 2;
      L.put(a, 'vav', o.va ? hx(o.va, 4) : '–');
      var pg = o.va ? Math.floor(o.va / PAGE) : 0;
      L.put(a, 'pgv', 'ページ ' + pg);
      L.put(a, 'offv', 'オフセット ' + hx(o.va ? o.va % PAGE : 0, 3));
      var phys = o.va ? tr(o.va, faulted ? [5, 9, 3, VM_FREE] : VM_TABLE) : -1;
      L.put(a, 'pav', o.phys && phys >= 0 ? hx(phys, 4) : '–');
      range(4).forEach(function (k) {
        var f = k === 3 ? (faulted ? VM_FREE : -1) : VM_TABLE[k];
        L.put(a, 't' + k + 'v', f < 0 ? 'ページ 3 → ディスク上' : 'ページ ' + k + ' → フレーム ' + f);
        L.tone(a, 't' + k, o.hot === k ? (f < 0 ? 'red' : 'green') : (f < 0 ? 'amber' : 'gray'));
        L.tone(a, 'v' + k, o.hot === k ? 'green' : 'blue');
      });
      range(10).forEach(function (f) {
        var w = owner(f, faulted, o.showB);
        L.put(a, 'f' + f + 'v', 'フレーム ' + f + ' · ' + w[1]);
        L.tone(a, 'f' + f, ['gray', 'blue', 'purple', 'gray'][w[0]]);
        a.rm(L.id('f' + f), 'tos-empty'); if (w[0] === 0) a.add(L.id('f' + f), 'tos-empty');
        L.glow(a, 'f' + f, o.phys && phys >= 0 && Math.floor(phys / PAGE) === f);
      });
      L.wc(a, 'pw0 pw1 pw2 pw3 fw0 fw1 fw2 fw3', '');
      if (o.hot !== undefined) {
        L.wc(a, 'pw' + o.hot, o.hot === 3 && !faulted ? 'tos-badw' : 'tos-hot');
        if (o.hot < 3) L.wc(a, 'fw' + o.hot, 'tos-hot'); else if (faulted) L.wc(a, 'fw3', 'tos-okw');
      }
    };
    S.push(fin({
      level: 'mid', id: 'os-virtual-memory', title: '仮想メモリとページング', pillar: 'メモリ', file: 'paging.py',
      tag: '各プロセスは自分専用のアドレスを見ています。<b>MMU</b>はすべてのアドレスを<b>ページ</b>と<b>オフセット</b>に分け、ページを<b>ページテーブル</b>で引きます。',
      code: [
        'PAGE = 4096    # 4 KiB pages',
        'table = {0: 5, 1: 9, 2: 3}  # page->frame',
        'free = [7]     # one free frame',
        'def translate(vaddr):',
        '    page, off = divmod(vaddr, PAGE)',
        '    if page not in table:    # page fault!',
        '        table[page] = free.pop()  # load',
        '    return table[page] * PAGE + off',
        'print(hex(translate(0x2A3C)))  # 0x3a3c',
        'print(hex(translate(0x3010)))  # 0x7010'
      ].join('\n'),
      html: html,
      steps: [
        { code: 'PAGE = 4096', say: 'プロセス A には 4 KiB の<b>仮想ページ</b>が4つ、連続して見えます。実際のメモリは同じ大きさの<b>フレーム</b>の並びで、全員で共有しています。',
          run: function (a) { L.paint(a, BASE); set(a, {}); }, wait: 3600 },
        { code: 'table = {', say: '<b>ページテーブル</b>は各ページをフレームに対応づけます。フレームはばらばら (5、9、3) で、ページ 3 はそもそも RAM にありません。',
          run: function (a) { L.paint(a, BASE + TB); set(a, {}); }, wait: 3600 },
        { code: ['def translate', 'divmod('], say: 'プログラムがアドレス<b>0x2A3C</b>を読みます。4 KiB ページでは下位12ビットがオフセットなので、<b>ページ 2</b>、<b>オフセット 0xA3C</b>です。',
          run: function (a) { L.paint(a, BASE + TB + ' va pg off'); set(a, { va: VA1, hot: 2 }); a.flash(L.id('pg') + ' ' + L.id('off')); }, wait: 3800 },
        { code: 'return table[page]', say: 'MMU はテーブルでページ 2 を引き、<b>フレーム 3</b>を見つけます。これはメモリアクセスのたびにハードウェアで行われます。',
          run: function (a) { L.paint(a, BASE + TB + ' va pg off'); set(a, { va: VA1, hot: 2 }); a.flash(L.id('t2')); }, wait: 3400 },
        { code: ['return table[page]', '0x2A3C'], say: '物理アドレス = フレーム × 4096 + オフセット = <b>0x3A3C</b>。オフセットは変わらず、ページ番号がフレーム番号に置き換わるだけです。',
          run: function (a) { L.paint(a, BASE + TB + ' va pg off pa'); set(a, { va: VA1, hot: 2, phys: 1 }); a.flash(L.id('pa')); }, wait: 3800 },
        { code: '0x2A3C', say: '毎回テーブルをたどると遅いので、CPU は最近の変換を<b>TLB</b>にキャッシュします。次にページ 2 にアクセスするときはテーブルをたどりません。',
          run: function (a) { L.paint(a, BASE + TB + ' va pg off pa tlb'); set(a, { va: VA1, hot: 2, phys: 1 }); }, wait: 3600 },
        { code: ['0x3010', 'if page not in'], say: '次は<b>0x3010</b>。ページ 3 で、RAM にはありません。MMU は<b>ページフォールト</b>を起こし、CPU はカーネルにトラップします。',
          run: function (a) { L.paint(a, BASE + TB + ' va pg off pa dk dw'); set(a, { va: VA2, hot: 3, fault: 1 }); a.add(L.id('t3'), 'shake'); }, wait: 3800 },
        { code: 'free.pop()', say: 'カーネルはディスクからページを空いている<b>フレーム 7</b>に読み込み、テーブルを直して命令をやり直します。結果は<b>0x7010</b>。プログラムは気づきもしません。',
          run: function (a) {
            a.rm(L.id('t3'), 'shake');
            L.paint(a, BASE + TB + ' fw3 va pg off pa dk dw'); set(a, { va: VA2, hot: 3, fault: 2, phys: 1 });
            a.send(L.id('dk'), L.id('f7'), 'ページ 3');
          }, wait: 4200 },
        { code: 'table = {', say: 'プロセス B は自分のテーブルを持ち、<b>その</b>ページ 0 はフレーム 1 にあります。仮想の番号は同じでも RAM は別なので、プロセスは互いのメモリを見られません。',
          run: function (a) { a.rm(L.id('t3'), 'shake'); L.paint(a, BASE + TB + ' fw3 pb'); set(a, { fault: 2, showB: 1 }); a.flash(L.id('f1')); }, wait: 4000 },
        { code: 'print(hex(translate(0x3010', say: 'まとめ: <b>アドレスはすべて仮想</b>です。MMU がページをフレームに対応づけ、足りないページはカーネルが必要に応じて読み込みます。',
          run: function (a) { a.rm(L.id('t3'), 'shake'); L.paint(a, BASE + TB + ' fw3 pb moral'); set(a, { fault: 2, showB: 1 }); }, wait: 3600 }
      ]
    }));
  })();

  /* ======================= 6. Page replacement: FIFO vs LRU ======================= */
  var REFS = [1, 2, 3, 1, 4, 1, 2, 5, 1, 2], FRAMES = 3;
  /* returns per access: { slots: [...], hit, slot } with pages kept in fixed slots */
  var simulate = function (policy) {
    var slots = [], order = [], out = [];
    REFS.forEach(function (p) {
      var at = slots.indexOf(p), hit = at >= 0, slot = at;
      if (hit) { if (policy === 'lru') { order.splice(order.indexOf(p), 1); order.push(p); } }
      else {
        if (slots.length < FRAMES) { slot = slots.length; slots.push(p); }
        else { var victim = order.shift(); slot = slots.indexOf(victim); slots[slot] = p; }
        order.push(p);
      }
      out.push({ slots: slots.slice(), hit: hit, slot: slot });
    });
    return out;
  };
  var optFaults = function () {
    var mem = [], f = 0;
    REFS.forEach(function (p, i) {
      if (mem.indexOf(p) >= 0) return;
      f++;
      if (mem.length < FRAMES) { mem.push(p); return; }
      var next = mem.map(function (m) { var j = REFS.indexOf(m, i + 1); return j < 0 ? 1e9 : j; });
      mem.splice(next.indexOf(Math.max.apply(null, next)), 1, p);
    });
    return f;
  };
  var SIM_F = simulate('fifo'), SIM_L = simulate('lru');
  var faults = function (sim) { return sim.filter(function (x) { return !x.hit; }).length; };
  if (faults(SIM_F) !== 7 || faults(SIM_L) !== 6 || optFaults() !== 5 || SIM_F[5].hit || !SIM_L[5].hit ||
    SIM_F[4].slots.join() !== '4,2,3' || SIM_L[4].slots.join() !== '1,4,3') throw new Error('os-page-replacement: data drifted');
  (function () {
    var L = lesson('tos-r-');
    var X0 = 126, DX = 56, GF = 96, GL = 226;
    var html = L.i('al', 20, 30, 'アクセス', { w: 110, cls: 'tos-lbl' });
    REFS.forEach(function (p, c) { html += L.i('r' + c, X0 + c * DX, 22, String(p), { w: 50, h: 34, cls: 'tos-cell blue' }); });
    [['f', GF, 'FIFO'], ['l', GL, 'LRU']].forEach(function (g) {
      html += L.i(g[0] + 'lb', 20, g[1] + 10, '<b>' + g[2] + '</b><br><span id="tos-r-' + g[0] + 'cnt">フォールト: 0</span>', { w: 110, cls: 'tos-lbl' });
      REFS.forEach(function (_, c) {
        for (var r = 0; r < FRAMES; r++) html += L.i(g[0] + r + '_' + c, X0 + c * DX, g[1] + r * 30, '', { w: 50, h: 26, cls: 'tos-cell gray' });
        html += L.i(g[0] + 'm' + c, X0 + c * DX, g[1] + 92, '', { w: 50, cls: 'tos-axis' });
      });
    });
    html += L.i('nt', 20, 340, '<span id="tos-r-ntv"></span>', { w: 760, cls: 'tos-note amber' });
    html += moral(L, 'すぐ使うものを残す。最近使ったかどうかが、安くて一番よい手がかり。');
    var colIds = function (c) {
      var ids = ['r' + c];
      ['f', 'l'].forEach(function (g) { for (var r = 0; r < FRAMES; r++) ids.push(g + r + '_' + c); ids.push(g + 'm' + c); });
      return ids;
    };
    var upTo = function (n) { var ids = []; for (var c = 0; c < n; c++) ids = ids.concat(colIds(c)); return ids.join(' '); };
    var REFROW = range(REFS.length).map(function (c) { return 'r' + c; }).join(' ');
    /* fill all columns < n; mark column `hot` */
    var set = function (a, n, hot) {
      [['f', SIM_F], ['l', SIM_L]].forEach(function (g) {
        var cnt = 0;
        g[1].forEach(function (x, c) {
          if (c < n && !x.hit) cnt++;
          for (var r = 0; r < FRAMES; r++) {
            var id = g[0] + r + '_' + c, v = x.slots[r];
            L.put(a, id, v === undefined ? '' : String(v));
            L.tone(a, id, r === x.slot ? (x.hit ? 'green' : 'red') : 'gray');
            a.rm(L.id(id), 'tos-empty'); if (v === undefined) a.add(L.id(id), 'tos-empty');
          }
          L.put(a, g[0] + 'm' + c, x.hit ? 'ヒット' : 'フォールト');
          L.tone(a, g[0] + 'm' + c, x.hit ? 'green' : 'red');
        });
        L.put(a, g[0] + 'cnt', 'フォールト: ' + cnt);
      });
      range(REFS.length).forEach(function (c) { L.glow(a, 'r' + c, hot !== undefined && hot.indexOf(c) >= 0); L.tone(a, 'r' + c, c < n ? 'blue' : 'gray'); });
    };
    var note = function (a, t) { L.put(a, 'ntv', t); };
    var BASE = 'al flb llb ' + REFROW;
    S.push(fin({
      level: 'mid', id: 'os-page-replacement', title: 'ページフォールトと置き換え: FIFO と LRU', pillar: 'メモリ', file: 'replace.py',
      tag: 'RAM が満杯のときに足りないページが必要になると、カーネルはどれかを<b>追い出す</b>必要があります。どれを選ぶかで、遅い<b>ページフォールト</b>がいくつ続くかが決まります。',
      code: [
        'REFS = [1, 2, 3, 1, 4, 1, 2, 5, 1, 2]',
        'FRAMES = 3',
        'def fifo(refs):',
        '    mem, faults = [], 0',
        '    for p in refs:',
        '        if p in mem: continue',
        '        faults += 1',
        '        if len(mem) == FRAMES:',
        '            mem.pop(0)  # oldest arrival',
        '        mem.append(p)',
        '    return faults',
        'def lru(refs):',
        '    mem, faults = [], 0',
        '    for p in refs:',
        '        if p in mem: mem.remove(p)  # hit',
        '        else:',
        '            faults += 1',
        '            if len(mem) == FRAMES:',
        '                mem.pop(0)  # least recent',
        '        mem.append(p)   # now most recent',
        '    return faults',
        'print(fifo(REFS), lru(REFS))   # 7 6'
      ].join('\n'),
      html: html,
      steps: [
        { code: ['REFS =', 'FRAMES = 3'], say: 'プロセスはこの順でページに触れ、RAM には<b>3フレーム</b>しか置けません。ミスはすべてページフォールトで、遅いディスクへの往復になります。',
          run: function (a) { L.paint(a, BASE); set(a, 0); }, wait: 3600 },
        { code: ['faults += 1', 'mem.append(p)'], say: '最初の3回のアクセスは必ずミスします。RAM は空から始まるからです。これはどちらの方式でも<b>初期参照</b>のフォールトです。',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(3)); set(a, 3, [0, 1, 2]); }, wait: 3400 },
        { code: 'if p in mem', say: 'またページ 1。RAM にあるので、どちらも<b>ヒット</b>です。LRU は 1 が最も最近使われたページになったと記録します。',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(4)); set(a, 4, [3]); }, wait: 3400 },
        { code: ['oldest arrival', 'least recent'], say: 'ページ 4 で RAM は満杯。<b>FIFO</b>は最も古く来た 1 を追い出し、<b>LRU</b>は最も長く使われていない 2 を追い出します。',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(5)); set(a, 5, [4]); }, wait: 4000 },
        { code: 'if p in mem: mem.remove(p)', say: 'もう一度ページ 1。FIFO はさっき追い出したので<b>フォールト</b>、LRU は残していたので<b>ヒット</b>です。よく使うページはまた使われます。',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(6)); set(a, 6, [5]); }, wait: 3800 },
        { code: ['faults += 1', 'mem.append(p)'], say: 'ページ 2 と 5 はどちらの方式でもミスで、そのたびに何かを追い出します。',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(8)); set(a, 8, [6, 7]); }, wait: 3400 },
        { code: 'print(fifo(REFS)', say: 'ページ 1 と 2 はどちらもヒット。合計は<b>FIFO 7回</b>、<b>LRU 6回</b>のフォールトです。フォールトはディスクで数ミリ秒かかり得ますが、ヒットは数ナノ秒です。',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(10)); set(a, 10, [8, 9]); }, wait: 4000 },
        { code: 'print(fifo(REFS)', say: '理想の方式は<b>最も遠い未来</b>に使うページを追い出し、ここでは5回で済みます。未来は誰にも分からないので、目安でしかありません。',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(10) + ' nt'); set(a, 10); note(a, '最適 (Belady): 5回 · LRU: 6回 · FIFO: 7回 (このアクセス列の場合)。'); }, wait: 4000 },
        { code: 'least recent', say: '正確な LRU はアクセスごとのコストが高すぎるので、カーネルは<b>アクセスビット</b>で近似します (クロック方式)。よく使うページが収まらないと、システムは<b>スラッシング</b>を起こします。',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(10) + ' nt moral'); set(a, 10); note(a, 'スラッシング: コードの実行よりページの読み込みに時間を使う状態。直すには RAM を増やすか、同時に行う仕事を減らす。'); }, wait: 4400 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'os-scheduling': {
      facts: [['待ち時間', '実行可能だが実行されていない時間。全員が 0 に到着した場合は 終了時刻 − バースト'],
        ['応答時間', '到着してから初めて実行されるまでの時間。利用者が体感するもの'],
        ['タイムスライス (クォンタム)', 'ラウンドロビンで、切り替えるまでタスクを実行させる長さ'],
        ['Linux のスケジューラ', '重みによる公平配分: CFS、カーネル 6.6 からは EEVDF。リアルタイム用のクラスもある']],
      pitfalls: ['平均待ち時間だけでスケジューラを評価し、応答時間や飢餓を無視する。',
        '「応答性のため」にスライスを極端に短くし、コンテキストスイッチでスループットを失う。',
        'バッチジョブを、遅延に敏感なサービスと同じ優先度で動かす。nice 値や cgroup の重みを使う。'],
      uses: ['夜間レポートの優先度を下げ (nice)、Web サーバーを速いまま保つ。',
        'CPU 中心のタスクでノートPCが重く感じる理由と、スケジューラが被害をどう抑えるかを説明する。'],
      interview: [{ q: '実際の OS で SJF を使うのが難しいのはなぜですか?', a: 'バースト長は前もって分からず (推定しかできない)、短いジョブが来続けると長いジョブが飢餓状態になるからです。' },
        { q: 'ラウンドロビンは何と何を引き換えにしていますか?', a: '応答時間と公平さを良くする代わりに、コンテキストスイッチが増え、平均ターンアラウンドは通常 SJF より長くなります。' }]
    },
    'os-virtual-memory': {
      facts: [['ページ / フレーム', '仮想 / 物理メモリの固定長ブロック (多くは 4 KiB)'],
        ['MMU', 'ページテーブルを使って仮想アドレスを物理アドレスに変換するハードウェア'],
        ['TLB', 'CPU 内にある、最近の変換の小さなキャッシュ'],
        ['ページフォールト', 'ページが未マップか RAM にないときに起きるトラップ。カーネルが解決するか、不正なアクセスを止める']],
      pitfalls: ['プログラムが表示するアドレスを RAM の物理位置だと思い込む。',
        'ページフォールトを常に悪いものと読む。マイナーフォールト (ページはすでに RAM にある) は安く、普通のこと。',
        '仮想サイズ (VSZ) と実際に使っているメモリ (RSS) を混同する。'],
      uses: ['大きなファイルをメモリマップし、触れた部分だけを読み込む。',
        'データベースでヒュージページを使い、TLB ミスを減らす。'],
      interview: [{ q: '4 KiB ページではアドレスをどう分けますか?', a: '下位12ビットがページ内のオフセットで、残りの上位ビットがページ番号です。ページテーブルがそれをフレームに対応づけます。' },
        { q: '2つのプロセスが同じ仮想アドレスを安全に使えるのはなぜですか?', a: 'それぞれが自分のページテーブルを持つので、同じ仮想ページが別々の物理フレームに対応するからです。' }]
    },
    'os-page-replacement': {
      facts: [['初期参照フォールト', 'ページへの最初のアクセス。避けられない'],
        ['FIFO', '最も早く読み込んだページを追い出す。単純だが、よく使うページも追い出し得る'],
        ['LRU', '最も長く使われていないページを追い出す。よいが、正確に追跡するのは高くつく'],
        ['ワーキングセット', 'プロセスが短い期間に使うページ。収まらないとスラッシングが起きる']],
      pitfalls: ['フレームを増やせば必ずフォールトが減ると思い込む。FIFO ではフレームを増やすと悪化することがある (Belady の異常)。',
        'スワップを追加の RAM として扱う。スワップが多いとすべてが遅くなる。',
        'ページキャッシュを無視する。ファイルのデータも同じ RAM を奪い合う。'],
      uses: ['キャッシュ (Redis、CDN、データベースのバッファプール) を LRU に近い方式で設計する。',
        'メジャーフォールトの多さとディスク読み込み、そして暇な CPU からスラッシングを見抜く。'],
      interview: [{ q: 'カーネルが正確な LRU を実装しないのはなぜですか?', a: 'メモリアクセスのたびに順序付きリストを更新するのは遅すぎるからです。ハードウェアのアクセスビットとクロック方式の巡回で安く近似できます。' },
        { q: 'スラッシングとは何で、どう直しますか?', a: 'システムが時間の大半をページの出し入れに使う状態です。動いているプロセス数やメモリ使用量を減らすか、RAM を増やします。' }]
    }
  });
})();
