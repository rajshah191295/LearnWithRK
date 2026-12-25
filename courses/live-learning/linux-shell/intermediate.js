/* Linux & Shell track: Intermediate (level 'mid'): pipes and redirection, grep/sed/awk, permissions and sudo, processes.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * People, companies, hosts and figures are fictional examples (PaperKite, users aiko, ken and mei, host web-01).
 * Terminal text sits under `code:` keys so the translator leaves it as it is.
 * Numbers on stage come from fixed data below; a check throws if they drift.
 * Every step paints its full end state, so a jump lands on the same picture as playback.
 * CSS: intermediate.css (every class and id starts with lxb-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* a terminal window: title bar + body; termShow() fills the body */
  var term = function (id, x, y, w, h) {
    return I(id, x, y, '<div class="lxb-th"><i></i><i></i><i></i><span id="' + id + 'h"></span></div><div class="lxb-tb" id="' + id + 'b"></div>', { w: w, h: h, cls: 'lxb-term hidden' });
  };
  /* lines: '$ cmd' = command, '# x' = comment, '! x' = error, else output. Shows lines[0..n), the last `rows` of them.
     hi: indexes to mark (amber), ok: indexes to mark (green). */
  var termShow = function (a, id, title, lines, n, rows, hi, ok) {
    /* keep the newest lines that fit: about 46 characters per row, at most 14 rows */
    var from = n, used = 0, out = '';
    rows = Math.min(rows, 14);
    while (from > 0) {
      var r = Math.max(1, Math.ceil(lines[from - 1].length / 46));
      if (used + r > rows) break;
      used += r; from--;
    }
    for (var k = from; k < n; k++) {
      var l = lines[k], c = 'o', t = l;
      if (l.indexOf('$ ') === 0) { c = 'c'; t = l.slice(2); } else if (l.indexOf('# ') === 0) { c = 'cm'; } else if (l.indexOf('! ') === 0) { c = 'er'; t = l.slice(2); }
      out += '<div class="lxb-' + c + ((hi || []).indexOf(k) >= 0 ? ' lxb-hl' : '') + ((ok || []).indexOf(k) >= 0 ? ' lxb-ok' : '') + '">' + (esc(t) || ' ') + '</div>';
    }
    a.show(id);
    a.text(id + 'h', esc(title));
    a.text(id + 'b', out);
  };
  var noteBox = function (id, x, y, w, h) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, h: h, cls: 'lxb-note hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  /* show exactly `shown` among `all` (both space-separated or arrays) */
  var paint = function (a, all, shown) {
    var on = [].concat(shown).join(' ').split(' ').filter(Boolean);
    var off = [].concat(all).join(' ').split(' ').filter(function (id) { return id && on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var S = [];

  /* ======================= 1. Pipes & redirection ======================= */
  var PR_TOTAL = 48213, PR_500 = 1284, PR_TOP = [412, 198, 87], PR_REST = 587, PR_REST_N = 34;
  var PR_UNIQ = PR_TOP.length + PR_REST_N;
  if (PR_TOP[0] + PR_TOP[1] + PR_TOP[2] + PR_REST !== PR_500 || PR_UNIQ !== 37 || PR_500 >= PR_TOTAL) throw new Error('pipes-redirect: data');
  var PR_TERM = { code: [
    '$ ls /etc/hosts /nope > out.txt',
    "! ls: cannot access '/nope': No such file or directory",
    '$ cat out.txt', '/etc/hosts',
    '$ date >> deploy.log', '$ date >> deploy.log', '$ date >> deploy.log',
    '$ wc -l < deploy.log', '3',
    '$ date > deploy.log', '$ wc -l < deploy.log', '1',
    '$ ls /etc/hosts /nope 2>/dev/null', '/etc/hosts',
    '$ ls /etc/hosts /nope > all.log 2>&1',
    '$ grep " 500 " access.log | wc -l', '1284',
    '$ grep " 500 " access.log | cut -d" " -f1 | sort | uniq -c | wc -l', '37',
    '$ grep " 500 " access.log | cut -d" " -f1 | sort | uniq -c | sort -rn | head -3 | tee top.txt',
    '    412 203.0.113.9', '    198 203.0.113.44', '     87 198.51.100.7'
  ] };
  if (+PR_TERM.code[16] !== PR_500 || +PR_TERM.code[18] !== PR_UNIQ || +PR_TERM.code[20].trim().split(' ')[0] !== PR_TOP[0]) throw new Error('pipes-redirect: term');
  /* pipeline stages: command, lines out */
  var PR_ST = { code: [['cat access.log', PR_TOTAL], ['grep " 500 "', PR_500], ['cut -d" " -f1', PR_500], ['sort', PR_500],
    ['uniq -c', PR_UNIQ], ['sort -rn', PR_UNIQ], ['head -3', PR_TOP.length]] };
  var PR_WIRES = { oT: 'M 640 140 C 662 140 658 58 678 58', oF: 'M 640 140 C 662 140 658 148 678 148',
    eT: 'M 640 176 C 668 176 656 70 678 70', eF: 'M 640 176 C 668 176 656 160 678 160', eN: 'M 640 176 C 662 176 658 238 678 238',
    i: 'M 470 156 L 518 156' };
  var prW = function (k) { return 'lxb-pr-w' + k; };
  var prStage = function (k) { return 'lxb-pr-s' + k; };
  var prAll = ['lxb-pr-in', 'lxb-pr-proc', 'lxb-pr-tt', 'lxb-pr-tf', 'lxb-pr-tn', 'lxb-pr-term', 'lxb-pr-note', 'lxb-pr-moral', 'lxb-pr-top']
    .concat(PR_ST.code.map(function (s, k) { return prStage(k); }));
  var PR_HTML = svg(Object.keys(PR_WIRES).map(function (k) {
    return wire(prW(k), PR_WIRES[k], { cls: k.charAt(0) === 'e' ? 'lxb-err' : '' });
  }).join('')) +
    I('lxb-pr-in', 408, 136, '<b>keyboard</b><small>stdin · 0</small>', { w: 62, cls: 'lxb-node gray hidden' }) +
    I('lxb-pr-proc', 518, 104, '<b id="lxb-pr-cmd"></b><span class="lxb-port">1 stdout →</span><span class="lxb-port lxb-port-e">2 stderr →</span>', { w: 122, h: 92, cls: 'lxb-proc hidden' }) +
    I('lxb-pr-tt', 678, 40, '<b>terminal</b><small>screen</small>', { w: 102, cls: 'lxb-node blue hidden' }) +
    I('lxb-pr-tf', 678, 130, '<b id="lxb-pr-fn"></b><small id="lxb-pr-fl"></small>', { w: 102, cls: 'lxb-node green hidden' }) +
    I('lxb-pr-tn', 678, 220, '<b>/dev/null</b><small>bin</small>', { w: 102, cls: 'lxb-node gray hidden' }) +
    PR_ST.code.map(function (s, k) {
      return I(prStage(k), 408, 14 + k * 40, '<code>' + esc(s[0]) + '</code><b id="' + prStage(k) + 'n"></b>', { w: 372, h: 32, cls: 'lxb-stage gray hidden' });
    }).join('') +
    I('lxb-pr-top', 408, 296, '<span id="lxb-pr-topt"></span>', { w: 372, cls: 'lxb-mono hidden' }) +
    term('lxb-pr-term', 20, 16, 370, 300) +
    noteBox('lxb-pr-note', 20, 328, 760, 58) +
    moral('lxb-pr-moral', 'Redirect with > and >>, hide noise with 2>/dev/null, chain tools with |');
  var prT = function (a, n, hi, ok) { termShow(a, 'lxb-pr-term', 'aiko@web-01:~/logs', PR_TERM.code, n, 15, hi, ok); };
  /* the stream picture: cmd name, which wires are drawn, file name and its line label */
  var prStreams = function (a, cmd, wires, file, lines, extra) {
    var vis = ['lxb-pr-in', 'lxb-pr-proc', 'lxb-pr-tt', 'lxb-pr-term'].concat(extra || []);
    if (file) vis.push('lxb-pr-tf');
    paint(a, prAll, vis);
    a.text('lxb-pr-cmd', esc(cmd));
    Object.keys(PR_WIRES).forEach(function (k) { if (wires.indexOf(k) >= 0) a.draw(prW(k)); else a.rm(prW(k), 'drawn'); });
    a.text('lxb-pr-fn', esc(file || ''));
    a.text('lxb-pr-fl', lines || '');
  };
  var prPipe = function (a, upto, extra) {
    paint(a, prAll, PR_ST.code.slice(0, upto).map(function (s, k) { return prStage(k); }).concat('lxb-pr-term', extra || []));
    Object.keys(PR_WIRES).forEach(function (k) { a.rm(prW(k), 'drawn'); });
    PR_ST.code.forEach(function (s, k) {
      a.text(prStage(k) + 'n', '{n} lines'.replace('{n}', comma(s[1])));
      tone(a, prStage(k), k === upto - 1 ? 'green' : 'gray');
    });
  };
  var prLines = function (n) { return '{n} lines'.replace('{n}', n); };

  S.push({
    level: 'mid', id: 'pipes-redirect', title: 'Pipes & Redirection', pillar: 'Streams', file: 'streams.sh',
    tag: 'Every program reads <b>stdin</b> and writes <b>stdout</b> and <b>stderr</b>. Redirection points those streams at files; a <b>pipe</b> joins one program\'s output to the next one\'s input.',
    code: [
      '# 0 = stdin, 1 = stdout, 2 = stderr',
      '$ ls /etc/hosts /nope > out.txt',
      '# error still on screen; out.txt has hosts',
      '$ date >> deploy.log   # append',
      '$ date > deploy.log    # overwrite',
      '$ ls /etc/hosts /nope 2>/dev/null',
      '$ cmd > all.log 2>&1   # both to file',
      '$ cmd 2>&1 > all.log   # not the same!',
      '# pipes: stdout of left -> stdin of right',
      '$ grep " 500 " access.log | wc -l',
      '# 1284',
      '$ grep " 500 " access.log |',
      '    cut -d" " -f1 | sort | uniq -c |',
      '    sort -rn | head -3 | tee top.txt',
      '#  412 203.0.113.9'
    ].join('\n'),
    html: PR_HTML,
    steps: [
      { line: [0], say: 'Every program gets three streams: <b>stdin</b> (0) to read from, <b>stdout</b> (1) for results and <b>stderr</b> (2) for errors. By default all three are the terminal.', run: function (a) {
        prStreams(a, 'ls', ['i', 'oT', 'eT']);
        prT(a, 0);
      }, wait: 3400 },
      { line: [1, 2], say: '<b>&gt;</b> sends stdout to a file. Errors travel on their own stream, so the "cannot access" message still lands on the screen.', run: function (a) {
        prStreams(a, 'ls', ['i', 'oF', 'eT'], 'out.txt', prLines(1));
        prT(a, 4, [0], [3]);
      }, wait: 3400 },
      { line: [3, 4], say: '<b>&gt;&gt;</b> appends to the end of a file; <b>&gt;</b> empties it first. Three runs of date &gt;&gt; give 3 lines; one run of date &gt; leaves just 1.', run: function (a) {
        prStreams(a, 'date', ['i', 'oF', 'eT'], 'deploy.log', prLines(1));
        prT(a, 12, [9], [8, 11]);
        if (!a.instant) { a.text('lxb-pr-fl', prLines(3)); a.later(900, function () { a.set('lxb-pr-fl', prLines(1)); }); }
      }, wait: 3600 },
      { line: [5], say: '<b>2&gt;</b> redirects stderr. <b>2&gt;/dev/null</b> throws errors away: /dev/null is a bin that swallows anything written to it.', run: function (a) {
        prStreams(a, 'ls', ['i', 'oT', 'eN'], null, null, ['lxb-pr-tn']);
        prT(a, 14, [12], [13]);
      }, wait: 3400 },
      { line: [6, 7], say: '<b>&gt; all.log 2&gt;&amp;1</b> means: stdout to the file, then stderr to wherever stdout goes now. Written the other way round, errors still reach the screen.', run: function (a) {
        prStreams(a, 'ls', ['i', 'oF', 'eF'], 'all.log', prLines(2), ['lxb-pr-note']);
        prT(a, 15, [14]);
        note(a, 'lxb-pr-note', 'amber', 'Redirections are read <b>left to right</b>. <code>2&gt;&amp;1 &gt; all.log</code> copies stderr to the terminal first, and only then moves stdout to the file.');
      }, wait: 3800 },
      { line: [8, 9, 10], say: 'A <b>pipe |</b> connects the stdout of one program to the stdin of the next. grep finds the ' + comma(PR_500) + ' lines with status 500 and wc counts them.', run: function (a) {
        prPipe(a, 2);
        prT(a, 17, [15], [16]);
      }, wait: 3400 },
      { line: [11, 12], say: 'Add tools one at a time. cut keeps the IP address, sort groups equal lines, and <b>uniq -c</b> counts each group: ' + PR_UNIQ + ' different addresses.', run: function (a) {
        prPipe(a, 5);
        prT(a, 19, [17], [18]);
      }, wait: 3600 },
      { line: [13, 14], say: 'sort -rn puts the biggest counts first and head -3 keeps the top three. One address alone sent ' + PR_TOP[0] + ' of the ' + comma(PR_500) + ' failing requests.', run: function (a) {
        prPipe(a, 7, ['lxb-pr-top']);
        a.text('lxb-pr-topt', esc(PR_TERM.code.slice(20, 23).map(function (l) { return l.trim(); }).join('  ·  ')));
        prT(a, 23, [19], [20, 21, 22]);
      }, wait: 3800 },
      { line: [13], say: '<b>tee</b> is a T-junction: it writes the stream to a file and passes it on, so you see the result and keep a copy in top.txt.', run: function (a) {
        prPipe(a, 7, ['lxb-pr-top', 'lxb-pr-note']);
        a.text('lxb-pr-topt', esc(PR_TERM.code.slice(20, 23).map(function (l) { return l.trim(); }).join('  ·  ')));
        prT(a, 23, [19], [20, 21, 22]);
        note(a, 'lxb-pr-note', 'blue', 'Each tool does one small job and runs at the same time as the others: data flows through the pipe line by line, so even huge files need little memory.');
      }, wait: 3800 },
      { line: [1, 6, 11], say: 'Point streams at files with redirection, and build answers from small tools joined with pipes.', run: function (a) {
        prPipe(a, 7, ['lxb-pr-top', 'lxb-pr-moral']);
        a.text('lxb-pr-topt', esc(PR_TERM.code.slice(20, 23).map(function (l) { return l.trim(); }).join('  ·  ')));
        prT(a, 23);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. grep, sed & awk ======================= */
  /* time, level, ms, event, detail = fields $1..$5 */
  var GS = { code: [
    ['09:00', 'INFO', '120', 'login', 'user=aiko'],
    ['09:01', 'ERROR', '5000', 'db', 'timeout'],
    ['09:02', 'INFO', '95', 'login', 'user=ken'],
    ['09:03', 'WARN', '1800', 'slow', 'query'],
    ['09:04', 'error', '40', 'cache', 'miss'],
    ['09:05', 'INFO', '12', 'logout', 'user=aiko'],
    ['09:06', 'ERROR', '5000', 'db', 'timeout'],
    ['09:07', 'INFO', '130', 'login', 'user=mei']
  ] };
  var GS_L = GS.code;
  var gsIdx = function (fn) { var r = []; GS_L.forEach(function (l, i) { if (fn(l, l.join(' '))) r.push(i); }); return r; };
  var GS_ERR = gsIdx(function (l, s) { return s.indexOf('ERROR') >= 0; });
  var GS_ERRI = gsIdx(function (l, s) { return /error/i.test(s); });
  var GS_NOTINFO = gsIdx(function (l, s) { return s.indexOf('INFO') < 0; });
  var GS_USER = gsIdx(function (l) { return l[4].indexOf('user=') === 0; });
  var GS_SLOW = gsIdx(function (l) { return +l[2] > 1000; });
  var GS_SUM = GS_L.reduce(function (s, l) { return s + +l[2]; }, 0);
  var GS_LV = {};
  GS_L.forEach(function (l) { GS_LV[l[1]] = (GS_LV[l[1]] || 0) + 1; });
  if (GS_ERR.join() !== '1,6' || GS_ERRI.join() !== '1,4,6' || GS_NOTINFO.join() !== '1,3,4,6' || GS_USER.join() !== '0,2,5,7' ||
    GS_SLOW.join() !== '1,3,6' || GS_SUM !== 12197 || GS_LV.INFO !== 4 || GS_LV.ERROR !== 2 || GS_LV.WARN !== 1 || GS_LV.error !== 1) throw new Error('grep-sed-awk: data');
  var GS_TERM = { code: [
    "$ grep ERROR app.log | wc -l", '2',
    '$ grep -ic error app.log', '3',
    '$ grep -v INFO app.log | wc -l', '4',
    "$ sed -E 's/user=[a-z]+/user=***/' app.log", '09:00 INFO 120 login user=***', '...',
    "$ sed -i.bak 's/db/postgres/' app.log",
    "$ awk '{print $2}' app.log | sort | uniq -c", '      2 ERROR', '      4 INFO', '      1 WARN', '      1 error',
    "$ awk '$3 > 1000 {print $1, $4}' app.log", '09:01 db', '09:03 slow', '09:06 db',
    "$ awk '{s += $3} END {print s}' app.log", '12197'
  ] };
  if (+GS_TERM.code[1] !== GS_ERR.length || +GS_TERM.code[3] !== GS_ERRI.length || +GS_TERM.code[5] !== GS_NOTINFO.length || +GS_TERM.code[20] !== GS_SUM) throw new Error('grep-sed-awk: term');
  var gsR = function (k) { return 'lxb-gs-r' + k; };
  var gsAll = GS_L.map(function (l, k) { return gsR(k); }).concat(['lxb-gs-hd', 'lxb-gs-term', 'lxb-gs-note', 'lxb-gs-moral', 'lxb-gs-lbl']);
  var GS_W = [52, 56, 48, 64, 92];
  var gsRow = function (l, k, masked) {
    return l.map(function (f, j) {
      var t = j === 4 && masked && f.indexOf('user=') === 0 ? 'user=***' : f;
      return '<span class="lxb-f" id="' + gsR(k) + 'f' + j + '" style="width:' + GS_W[j] + 'px">' + esc(t) + '</span>';
    }).join('');
  };
  var GS_HTML =
    I('lxb-gs-lbl', 408, 14, '<span class="lxb-lbl">app.log · 8 lines</span>', { cls: 'hidden' }) +
    I('lxb-gs-hd', 408, 36, ['$1', '$2', '$3', '$4', '$5'].map(function (h, j) { return '<span class="lxb-f" style="width:' + GS_W[j] + 'px">' + h + '</span>'; }).join(''), { w: 372, cls: 'lxb-row lxb-head hidden' }) +
    GS_L.map(function (l, k) { return I(gsR(k), 408, 62 + k * 32, gsRow(l, k), { w: 372, h: 28, cls: 'lxb-row gray hidden' }); }).join('') +
    term('lxb-gs-term', 20, 16, 370, 300) +
    noteBox('lxb-gs-note', 20, 328, 760, 58) +
    moral('lxb-gs-moral', 'grep picks lines, sed rewrites text, awk works with columns');
  var gsT = function (a, n, hi, ok) { termShow(a, 'lxb-gs-term', 'aiko@web-01:~/logs', GS_TERM.code, n, 15, hi, ok); };
  /* rows: hit = indexes in green (others dim when `filter`), masked = sed applied, head = show $n header, col = field to mark */
  var gsRows = function (a, hit, filter, masked, head, col, extra) {
    paint(a, gsAll, GS_L.map(function (l, k) { return gsR(k); }).concat('lxb-gs-lbl', 'lxb-gs-term', head ? 'lxb-gs-hd' : [], extra || []));
    GS_L.forEach(function (l, k) {
      var on = hit.indexOf(k) >= 0;
      a.text(gsR(k), gsRow(l, k, masked));
      tone(a, gsR(k), on ? 'green' : 'gray');
      if (filter && !on) a.add(gsR(k), 'dim'); else a.rm(gsR(k), 'dim');
      if (col !== undefined && col !== null) a.add(gsR(k) + 'f' + col, 'lxb-fcol');
      if (masked && GS_USER.indexOf(k) >= 0) a.add(gsR(k) + 'f4', 'lxb-fnew');
    });
  };

  S.push({
    level: 'mid', id: 'grep-sed-awk', title: 'grep, sed & awk', pillar: 'Text', file: 'text.sh',
    tag: 'Three classic text tools: <b>grep</b> keeps the lines that match, <b>sed</b> rewrites text as it flows past, and <b>awk</b> splits each line into <b>fields</b> you can test and add up.',
    code: [
      '# app.log: time level ms event detail',
      '$ grep ERROR app.log         # 2 lines',
      '$ grep -ic error app.log     # 3',
      '$ grep -v INFO app.log       # 4',
      "$ grep -E 'ERROR|WARN' app.log",
      '# sed: s/old/new/ on every line',
      "$ sed -E 's/user=[a-z]+/user=***/' \\",
      '    app.log',
      "$ sed -i.bak 's/db/postgres/' app.log",
      '# awk: $1 $2 ... are the fields',
      "$ awk '{print $2}' app.log |",
      '    sort | uniq -c',
      "$ awk '$3 > 1000 {print $1, $4}' \\",
      '    app.log',
      "$ awk '{s += $3} END {print s}' \\",
      '    app.log                   # 12197'
    ].join('\n'),
    html: GS_HTML,
    steps: [
      { line: [0], say: 'Here is a small log: ' + GS_L.length + ' lines, five space-separated fields each. Real logs have millions of lines, and these three tools handle them the same way.', run: function (a) {
        gsRows(a, [], false, false, false);
        gsT(a, 0);
      }, wait: 3200 },
      { line: [1], say: '<b>grep</b> keeps only the lines that contain a pattern. grep ERROR finds ' + GS_ERR.length + ' lines, but it is case-sensitive, so it misses the line that says "error".', run: function (a) {
        gsRows(a, GS_ERR, true, false, false);
        gsT(a, 2, [0], [1]);
      }, wait: 3400 },
      { line: [2], say: '<b>-i</b> ignores case and <b>-c</b> counts instead of printing: ' + GS_ERRI.length + ' lines. Counting first tells you how big the problem is.', run: function (a) {
        gsRows(a, GS_ERRI, true, false, false);
        gsT(a, 4, [2], [3]);
      }, wait: 3200 },
      { line: [3, 4], say: '<b>-v</b> turns the filter around: everything that is <b>not</b> INFO, ' + GS_NOTINFO.length + ' lines. <b>-E</b> allows patterns such as ERROR|WARN (either word).', run: function (a) {
        gsRows(a, GS_NOTINFO, true, false, false);
        gsT(a, 6, [4], [5]);
      }, wait: 3400 },
      { line: [5, 6, 7], say: '<b>sed</b> edits the text as it streams past. s/old/new/ replaces a match; here it hides user names before you share the log, on ' + GS_USER.length + ' lines.', run: function (a) {
        gsRows(a, GS_USER, false, true, false);
        gsT(a, 9, [6], [7]);
      }, wait: 3600 },
      { line: [8], say: 'sed prints the result and leaves the file alone. <b>-i</b> changes the file in place, so give it a suffix (-i.bak) to keep the original.', run: function (a) {
        gsRows(a, GS_USER, false, true, false, null, ['lxb-gs-note']);
        gsT(a, 10, [9]);
        note(a, 'lxb-gs-note', 'amber', 'Run sed <b>without -i</b> first and read the output. Only when it looks right, run it again with <code>-i.bak</code>.');
      }, wait: 3400 },
      { line: [9, 10, 11], say: '<b>awk</b> splits each line into fields $1, $2, $3… Printing $2 and counting gives the level mix: ' + GS_LV.INFO + ' INFO, ' + GS_LV.ERROR + ' ERROR, ' + GS_LV.WARN + ' WARN, ' + GS_LV.error + ' error.', run: function (a) {
        gsRows(a, [], false, true, true, 1);
        gsT(a, 15, [10], [11, 12, 13, 14]);
      }, wait: 3600 },
      { line: [12, 13], say: 'awk can test a field before acting: <b>$3 &gt; 1000</b> keeps the slow requests, more than a second, and prints just their time and event.', run: function (a) {
        gsRows(a, GS_SLOW, true, true, true, 2);
        gsT(a, 19, [15], [16, 17, 18]);
      }, wait: 3400 },
      { line: [14, 15], say: 'awk also does sums: add $3 on every line and print the total at the <b>END</b>: ' + comma(GS_SUM) + ' ms across ' + GS_L.length + ' requests.', run: function (a) {
        gsRows(a, GS_L.map(function (l, k) { return k; }), false, true, true, 2);
        gsT(a, 21, [19], [20]);
      }, wait: 3400 },
      { line: [1, 6, 10], say: 'Reach for grep to find lines, sed to change text, and awk when the data has columns.', run: function (a) {
        gsRows(a, [], false, true, true, null, ['lxb-gs-moral']);
        gsT(a, 21);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Permissions & ownership ======================= */
  var PM_BIT = [4, 2, 1];
  var oct = function (s) { /* 'rwxr-x---' -> '750' */
    return [0, 3, 6].map(function (o) { return s.substr(o, 3).split('').reduce(function (t, c, j) { return t + (c === '-' ? 0 : PM_BIT[j]); }, 0); }).join('');
  };
  var PM = { code: ['rwxr-x---', 'rw-r-----', 'rwxrwxrwx'] };
  /* person, in group web?, is owner? */
  var PM_WHO = { code: [['aiko', 'owner'], ['ken', 'group'], ['mei', 'other']] };
  var pmCan = function (perm, cls) { var o = cls === 'owner' ? 0 : cls === 'group' ? 3 : 6; return perm.substr(o, 3); };
  if (oct(PM.code[0]) !== '750' || oct(PM.code[1]) !== '640' || oct(PM.code[2]) !== '777' || pmCan(PM.code[0], 'group') !== 'r-x' || pmCan(PM.code[0], 'other') !== '---') throw new Error('permissions: data');
  var PM_TERM = { code: [
    '$ ls -l deploy.sh', '-rwxr-x--- 1 aiko web 812 Dec  3 10:02 deploy.sh',
    '$ chmod 640 config.env', '$ ls -l config.env', '-rw-r----- 1 aiko web 96 Dec  3 10:05 config.env',
    '$ chmod 777 deploy.sh      # never do this',
    '$ chmod 750 deploy.sh',
    '$ sudo chown ken:web deploy.sh',
    '$ id ken', 'uid=1002(ken) gid=1002(ken) groups=1002(ken),1005(web)',
    '$ sudo systemctl restart nginx', '[sudo] password for aiko:',
    '$ sudo -u www-data ls /srv/app'
  ] };
  var pmAll = ['lxb-pm-bits', 'lxb-pm-oct', 'lxb-pm-own', 'lxb-pm-who', 'lxb-pm-term', 'lxb-pm-note', 'lxb-pm-moral', 'lxb-pm-sudo'];
  var PM_GRP = ['type', 'owner (u)', 'group (g)', 'others (o)'];
  var pmBitsHtml = function () {
    var h = '<span class="lxb-bit lxb-bt" id="lxb-pm-b0">-</span>';
    for (var k = 1; k <= 9; k++) h += (k % 3 === 1 ? '<i class="lxb-gap"></i>' : '') + '<span class="lxb-bit" id="lxb-pm-b' + k + '"></span>';
    return '<div class="lxb-bits">' + h + '</div><div class="lxb-grp">' + PM_GRP.map(function (g, j) { return '<span class="lxb-g' + j + '">' + g + '</span>'; }).join('') + '</div>';
  };
  var PM_HTML =
    I('lxb-pm-bits', 408, 14, pmBitsHtml(), { w: 372, cls: 'hidden' }) +
    I('lxb-pm-oct', 408, 108, '<span class="lxb-oct"><i>octal</i><b id="lxb-pm-o0"></b><b id="lxb-pm-o1"></b><b id="lxb-pm-o2"></b></span><span class="lxb-mono">r = 4 · w = 2 · x = 1</span>', { w: 372, cls: 'hidden' }) +
    I('lxb-pm-own', 408, 152, '<span class="lxb-mono" id="lxb-pm-ownt"></span>', { w: 372, cls: 'hidden' }) +
    I('lxb-pm-who', 408, 184, PM_WHO.code.map(function (w, k) {
      return '<div class="lxb-who" id="lxb-pm-w' + k + '"><b>' + w[0] + '</b><small>' + w[1] + '</small><span id="lxb-pm-w' + k + 'c"></span></div>';
    }).join(''), { w: 372, cls: 'hidden' }) +
    I('lxb-pm-sudo', 408, 184, '<div class="lxb-sudo"><b>aiko</b><span class="lxb-arrow">→ sudo →</span><b>root</b></div><small id="lxb-pm-sudot"></small>', { w: 372, cls: 'lxb-note purple hidden' }) +
    term('lxb-pm-term', 20, 16, 370, 300) +
    noteBox('lxb-pm-note', 20, 328, 760, 58) +
    moral('lxb-pm-moral', 'Give the least access that works: owner first, then group, then nobody');
  var pmT = function (a, n, hi, ok) { termShow(a, 'lxb-pm-term', 'aiko@web-01:/srv/app', PM_TERM.code, n, 15, hi, ok); };
  var PM_TT = { r: 'read', w: 'write', x: 'run' };
  /* paint the bits for perm, the octal, the owner line, the who-can matrix */
  var pmShow = function (a, perm, own, opts) {
    opts = opts || {};
    var vis = ['lxb-pm-bits', 'lxb-pm-term'].concat(opts.oct ? 'lxb-pm-oct' : [], own ? 'lxb-pm-own' : [], opts.who ? 'lxb-pm-who' : [], opts.sudo ? 'lxb-pm-sudo' : [], opts.extra || []);
    paint(a, pmAll, vis);
    a.text('lxb-pm-b0', opts.dir ? 'd' : '-');
    for (var k = 1; k <= 9; k++) {
      var c = perm.charAt(k - 1);
      a.text('lxb-pm-b' + k, c);
      tone(a, 'lxb-pm-b' + k, c === '-' ? 'gray' : opts.bad ? 'red' : ['blue', 'green', 'amber'][Math.floor((k - 1) / 3)]);
    }
    var o = oct(perm);
    [0, 1, 2].forEach(function (j) { a.text('lxb-pm-o' + j, o.charAt(j)); });
    a.text('lxb-pm-ownt', own ? esc(own) : '');
    PM_WHO.code.forEach(function (w, k) {
      var can = pmCan(perm, w[1]);
      a.text('lxb-pm-w' + k + 'c', can.split('').map(function (c, j) { return '<i class="' + (c === '-' ? 'no' : 'yes') + '">' + (c === '-' ? '✗ ' : '✓ ') + PM_TT['rwx'.charAt(j)] + '</i>'; }).join(''));
    });
  };

  S.push({
    level: 'mid', id: 'permissions', title: 'Permissions, Users & sudo', pillar: 'Access', file: 'perms.sh',
    tag: 'Every file has an <b>owner</b>, a <b>group</b> and three sets of <b>rwx</b> rights. Read them from ls -l, set them with <b>chmod</b> and <b>chown</b>, and borrow root\'s power one command at a time with <b>sudo</b>.',
    code: [
      '$ ls -l deploy.sh',
      '# -rwxr-x--- 1 aiko web 812 deploy.sh',
      '#  u=rwx  g=r-x  o=---   -> 750',
      '$ chmod 640 config.env   # rw-r-----',
      '$ chmod g-w,o= notes.md  # symbolic',
      '$ chmod 777 deploy.sh    # never',
      '$ sudo chown ken:web deploy.sh',
      '$ id ken',
      '# uid=1002(ken) ... groups=...(web)',
      '$ sudo systemctl restart nginx',
      '$ sudo -u www-data ls /srv/app'
    ].join('\n'),
    html: PM_HTML,
    steps: [
      { line: [0, 1], say: 'The first column of ls -l holds 10 characters: the <b>type</b> (- file, d folder), then three groups of <b>r w x</b>.', run: function (a) {
        pmShow(a, PM.code[0], '');
        pmT(a, 2, [1]);
      }, wait: 3200 },
      { line: [1, 2], say: 'The three groups are for the <b>owner</b> (aiko), the file\'s <b>group</b> (web) and <b>others</b>, everyone else. r = read, w = write, x = execute.', run: function (a) {
        pmShow(a, PM.code[0], 'owner: aiko · group: web');
        pmT(a, 2, [1]);
      }, wait: 3400 },
      { line: [2], say: 'Each group is also a digit: r = 4, w = 2, x = 1, added up. rwx = 7, r-x = 5, --- = 0, so this file is <b>' + oct(PM.code[0]) + '</b>.', run: function (a) {
        pmShow(a, PM.code[0], 'owner: aiko · group: web', { oct: true });
        pmT(a, 2, [1]);
      }, wait: 3400 },
      { line: [1, 7, 8], say: 'Linux checks the <b>first</b> class that fits you. aiko is the owner: rwx. ken is in the web group: r-x. mei is neither: no access at all.', run: function (a) {
        pmShow(a, PM.code[0], 'owner: aiko · group: web', { oct: true, who: true });
        pmT(a, 2, [1]);
      }, wait: 3600 },
      { line: [3, 4], say: 'A secrets file needs less: <b>chmod 640</b> lets the owner read and write, the group read, and others nothing. Symbolic forms like g-w change one right.', run: function (a) {
        pmShow(a, PM.code[1], 'config.env · owner: aiko · group: web', { oct: true, who: true });
        pmT(a, 5, [2], [4]);
      }, wait: 3600 },
      { line: [5], say: '<b>chmod 777</b> lets every user on the machine change and run the file. It "fixes" a permission error by removing all protection, so never use it.', run: function (a) {
        pmShow(a, PM.code[2], 'deploy.sh · owner: aiko · group: web', { oct: true, who: true, bad: true });
        pmT(a, 6, [5]);
      }, wait: 3600 },
      { line: [6], say: '<b>chown</b> changes the owner and group. Giving a file away needs root, so it runs with sudo: now ken owns deploy.sh, and the web group keeps r-x.', run: function (a) {
        pmShow(a, PM.code[0], 'deploy.sh · owner: ken · group: web', { oct: true, extra: ['lxb-pm-note'] });
        pmT(a, 8, [6, 7]);
        note(a, 'lxb-pm-note', 'blue', 'On a <b>folder</b>, r lets you list names, w lets you create and delete files inside, and x lets you enter it (cd) and reach the files.');
      }, wait: 3600 },
      { line: [7, 8], say: 'Users are numbers (<b>uid</b>) with names, and can belong to several <b>groups</b>. id shows them: ken is in web, which is why he gets the group rights.', run: function (a) {
        pmShow(a, PM.code[0], 'deploy.sh · owner: ken · group: web', { oct: true });
        pmT(a, 10, [8], [9]);
      }, wait: 3400 },
      { line: [9, 10], say: '<b>root</b> may do anything. <b>sudo</b> runs one command as root, asks for your own password, and logs it. sudo -u runs it as another user.', run: function (a) {
        pmShow(a, PM.code[0], 'deploy.sh · owner: ken · group: web', { oct: true, sudo: true });
        a.text('lxb-pm-sudot', 'Allowed in /etc/sudoers (edit with visudo). Every use is logged.');
        pmT(a, 13, [10, 12], [11]);
      }, wait: 3800 },
      { line: [2, 3, 10], say: 'Start from no access and add only what each person or service needs. That is the principle of <b>least privilege</b>.', run: function (a) {
        pmShow(a, PM.code[0], 'deploy.sh · owner: ken · group: web', { oct: true, sudo: true, extra: ['lxb-pm-moral'] });
        a.text('lxb-pm-sudot', 'Allowed in /etc/sudoers (edit with visudo). Every use is logged.');
        pmT(a, 13);
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. Processes: ps, top, kill ======================= */
  /* key, label, pid, ppid, %cpu, x, y, w */
  var PS = { code: [
    ['sysd', 'systemd', 1, 0, 0.1, 540, 18, 120],
    ['sshd', 'sshd', 812, 1, 0.0, 410, 84, 116],
    ['ngx', 'nginx: master', 900, 1, 0.0, 630, 84, 150],
    ['sess', 'sshd: aiko', 4410, 812, 0.0, 410, 146, 116],
    ['w1', 'worker', 901, 900, 3.1, 592, 146, 94],
    ['w2', 'worker', 902, 900, 2.4, 692, 146, 94],
    ['bash', 'bash', 4412, 4410, 0.0, 410, 208, 116],
    ['py', 'python3 report.py', 5120, 4412, 98.7, 400, 270, 150]
  ] };
  var PS_N = PS.code;
  var PS_CORES = 2, PS_LOAD = '1.07', PS_NEW = [903, 904];
  var PS_SIG = { TERM: 15, KILL: 9, HUP: 1 };
  var psNode = function (k) { return PS_N.filter(function (n) { return n[0] === k; })[0]; };
  var PS_CPU = PS_N.reduce(function (s, n) { return s + n[4]; }, 0);
  if (Math.round(PS_CPU * 10) / 10 !== 104.3 || PS_CPU > 100 * PS_CORES || PS_N.some(function (n) { return n[3] && !PS_N.some(function (p) { return p[2] === n[3]; }); }) ||
    PS_SIG.TERM !== 15 || PS_SIG.KILL !== 9 || PS_SIG.HUP !== 1) throw new Error('processes: data');
  var PS_TERM = { code: [
    '$ ps -eo user,pid,%cpu,%mem,cmd --sort=-%cpu | head -4',
    'USER  PID  %CPU %MEM COMMAND',
    'aiko  5120 98.7  4.1 python3 report.py',
    'www   901   3.1  0.6 nginx: worker',
    'www   902   2.4  0.6 nginx: worker',
    '$ ps -o pid,ppid,cmd -p 5120',
    '  PID  PPID CMD',
    ' 5120  4412 python3 report.py',
    '$ top     # live view, q to quit',
    'load average: 1.07, 0.98, 0.71',
    '$ kill 5120          # SIGTERM (15)',
    '$ kill -9 5120       # SIGKILL',
    '$ sudo kill -HUP 900 # reload nginx',
    '$ ./backup.sh &',
    '[1] 5301',
    '$ jobs',
    '[1]+  Running   ./backup.sh &'
  ] };
  var psId = function (k) { return 'lxb-ps-n-' + k; };
  var psAll = PS_N.map(function (n) { return psId(n[0]); }).concat(['lxb-ps-term', 'lxb-ps-note', 'lxb-ps-moral', 'lxb-ps-sig', 'lxb-ps-job']);
  var PS_HTML = svg(PS_N.filter(function (n) { return n[3]; }).map(function (n) {
    var p = PS_N.filter(function (q) { return q[2] === n[3]; })[0];
    return wire('lxb-ps-w-' + n[0], 'M ' + (p[5] + p[7] / 2) + ' ' + (p[6] + 46) + ' L ' + (n[5] + n[7] / 2) + ' ' + n[6], { marker: 'none' });
  }).join('')) +
    PS_N.map(function (n) {
      return I(psId(n[0]), n[5], n[6], '<b>' + esc(n[1]) + '</b><small>PID <span id="' + psId(n[0]) + 'p">' + n[2] + '</span> · <span id="' + psId(n[0]) + 'c">' + n[4].toFixed(1) + '</span>%</small><i class="lxb-cpu" id="' + psId(n[0]) + 'b"></i>', { w: n[7], cls: 'lxb-node lxb-pnode gray hidden' });
    }).join('') +
    I('lxb-ps-sig', 560, 250, '<span id="lxb-ps-sigt"></span>', { w: 220, cls: 'lxb-note gray hidden' }) +
    I('lxb-ps-job', 560, 250, '<b>backup.sh</b><small>[1] PID 5301 · background</small>', { w: 220, cls: 'lxb-node purple hidden' }) +
    term('lxb-ps-term', 20, 16, 370, 300) +
    noteBox('lxb-ps-note', 20, 328, 760, 58) +
    moral('lxb-ps-moral', 'Find the PID, ask with SIGTERM, and use SIGKILL only as a last resort');
  var psT = function (a, n, hi, ok) { termShow(a, 'lxb-ps-term', 'aiko@web-01:~', PS_TERM.code, n, 15, hi, ok); };
  /* show the tree minus `gone`, cpu bars when `bars`, hot node `hot` */
  var psTree = function (a, gone, bars, hot, extra) {
    var keys = PS_N.map(function (n) { return n[0]; }).filter(function (k) { return (gone || []).indexOf(k) < 0; });
    paint(a, psAll, keys.map(psId).concat('lxb-ps-term', extra || []));
    PS_N.forEach(function (n) {
      if (n[3]) { if (keys.indexOf(n[0]) >= 0) a.draw('lxb-ps-w-' + n[0]); else a.rm('lxb-ps-w-' + n[0], 'drawn'); }
      a.css(psId(n[0]) + 'b', 'width', bars ? Math.min(100, n[4]) + '%' : '0%');
      tone(a, psId(n[0]), n[0] === hot ? 'red' : n[0] === 'sysd' ? 'purple' : 'gray');
      a.text(psId(n[0]) + 'p', String(n[2]));
    });
  };
  var psSig = function (a, tn, html) { tone(a, 'lxb-ps-sig', tn); a.text('lxb-ps-sigt', html); };

  S.push({
    level: 'mid', id: 'processes', title: 'Processes: ps, top, kill', pillar: 'Processes', file: 'procs.sh',
    tag: 'A <b>process</b> is a running program with a number, its <b>PID</b>. Find it with <b>ps</b> and <b>top</b>, and stop it with a <b>signal</b>: ask politely with SIGTERM before you force it with SIGKILL.',
    code: [
      '$ ps -eo user,pid,%cpu,%mem,cmd \\',
      '    --sort=-%cpu | head -4',
      '# aiko 5120 98.7 python3 report.py',
      '$ ps -o pid,ppid,cmd -p 5120',
      '# 5120 4412 python3 report.py',
      '$ top                 # q quits',
      '$ kill 5120           # SIGTERM 15',
      '$ kill -9 5120        # SIGKILL',
      '$ sudo kill -HUP 900  # reload',
      '$ ./backup.sh &       # background',
      '$ jobs; fg %1         # list, bring back',
      '$ pgrep -f report.py  # find by name'
    ].join('\n'),
    html: PS_HTML,
    steps: [
      { line: [0, 1], say: 'Every running program is a <b>process</b> with a number, its PID. They form a tree: PID 1, systemd, starts the services, and each process starts its children.', run: function (a) {
        psTree(a, [], false);
        psT(a, 0);
      }, wait: 3400 },
      { line: [0, 1, 2], say: '<b>ps</b> lists processes with their user, PID, CPU and memory. Sorted by CPU, one stands out: report.py at ' + psNode('py')[4] + '% of a core.', run: function (a) {
        psTree(a, [], true, 'py');
        psT(a, 5, [0], [2]);
      }, wait: 3400 },
      { line: [3, 4], say: 'Each process has a parent, its <b>PPID</b>. report.py was started by aiko\'s bash (4412), which hangs off her SSH session: the tree tells you who started what.', run: function (a) {
        psTree(a, [], true, 'py');
        a.add([psId('bash'), psId('sess')], 'glow');
        psT(a, 8, [5], [7]);
      }, wait: 3600 },
      { line: [5], say: '<b>top</b> shows the same live, every few seconds. The <b>load average</b> ' + PS_LOAD + ' is about one busy process; on ' + PS_CORES + ' cores that is half the machine.', run: function (a) {
        a.rm([psId('bash'), psId('sess')], 'glow');
        psTree(a, [], true, 'py', ['lxb-ps-note']);
        psT(a, 10, [8], [9]);
        note(a, 'lxb-ps-note', 'blue', '<b>Load average</b>: processes running or waiting, averaged over 1, 5 and 15 minutes. Compare it with the number of CPU cores (nproc).');
      }, wait: 3600 },
      { line: [6], say: '<b>kill</b> sends a signal. By default it is <b>SIGTERM (' + PS_SIG.TERM + ')</b>: "please stop". The program can save its work, clean up and exit.', run: function (a) {
        psTree(a, [], true, 'py', ['lxb-ps-sig']);
        psSig(a, 'amber', '<b>SIGTERM ' + PS_SIG.TERM + '</b><br>polite: can clean up first');
        a.send('lxb-ps-term', psId('py'), 'TERM');
        psT(a, 11, [10]);
      }, wait: 3400 },
      { line: [7], say: 'If it ignores SIGTERM or hangs, <b>kill -9</b> sends <b>SIGKILL</b>. The kernel ends it at once, with no clean-up: temp files and half-written data may stay behind.', run: function (a) {
        psTree(a, ['py'], false, null, ['lxb-ps-sig']);
        psSig(a, 'red', '<b>SIGKILL ' + PS_SIG.KILL + '</b><br>forced: cannot be caught');
        psT(a, 12, [11]);
      }, wait: 3600 },
      { line: [8], say: 'Signals are not only for stopping. <b>SIGHUP</b> tells nginx to reread its config: the master starts new workers and lets the old ones finish their requests.', run: function (a) {
        psTree(a, ['py'], false, null, ['lxb-ps-sig']);
        psSig(a, 'green', '<b>SIGHUP ' + PS_SIG.HUP + '</b><br>reload, no downtime');
        a.text(psId('w1') + 'p', String(PS_NEW[0]));
        a.text(psId('w2') + 'p', String(PS_NEW[1]));
        tone(a, [psId('w1'), psId('w2')], 'green');
        psT(a, 13, [12]);
      }, wait: 3600 },
      { line: [9, 10], say: 'End a command with <b>&amp;</b> to run it in the background and keep your prompt. <b>jobs</b> lists them, <b>fg</b> brings one back, and <b>Ctrl+Z</b> pauses the one in front.', run: function (a) {
        psTree(a, ['py'], false, null, ['lxb-ps-job', 'lxb-ps-note']);
        a.text(psId('w1') + 'p', String(PS_NEW[0]));
        a.text(psId('w2') + 'p', String(PS_NEW[1]));
        psT(a, 17, [13, 15], [14, 16]);
        note(a, 'lxb-ps-note', 'amber', 'Background jobs are children of your shell: when the SSH session ends they usually end too. For long work use <b>tmux</b>, <b>nohup</b> or a systemd service.');
      }, wait: 3800 },
      { line: [6, 7], say: 'Look before you kill: check the PID and the owner, send SIGTERM, wait a few seconds, and only then reach for -9.', run: function (a) {
        psTree(a, ['py'], false, null, ['lxb-ps-moral']);
        a.text(psId('w1') + 'p', String(PS_NEW[0]));
        a.text(psId('w2') + 'p', String(PS_NEW[1]));
        psT(a, 17);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pipes-redirect': {
      facts: [['> / >>', 'Write stdout to a file (empty it first) / append to it'],
        ['2> / 2>&1', 'Redirect stderr / send stderr where stdout goes now'],
        ['&>', 'Bash shortcut for "> file 2>&1"'],
        ['|', 'Pipe: stdout of the left command becomes stdin of the right one'],
        ['tee', 'Copy the stream to a file and pass it on'],
        ['< file', 'Read stdin from a file']],
      pitfalls: ['sort file > file empties the file before sort reads it. Write to a new file, then mv it.',
        'A pipe only carries stdout. Errors skip it unless you add 2>&1 before the |.',
        'By default a pipeline\'s exit status is the last command\'s, so an early failure can hide; scripts use set -o pipefail.'],
      uses: ['Finding the top clients behind a wave of 500 errors with grep | cut | sort | uniq -c | sort -rn.',
        'Running a cron job with >> job.log 2>&1 so every run is kept with its errors.'],
      interview: [{ q: 'What is the difference between > file 2>&1 and 2>&1 > file?', a: 'Redirections are applied left to right. The first sends stdout to the file and then points stderr at the same place. The second points stderr at the current stdout (the terminal) first, and only then moves stdout to the file.' },
        { q: 'Why does uniq usually follow sort?', a: 'uniq only merges equal lines that are next to each other. Sorting puts equal lines together first, so uniq -c can count them.' }]
    },
    'grep-sed-awk': {
      facts: [['grep -i -v -c -n', 'Ignore case · invert · count · show line numbers'],
        ['grep -E / -r', 'Extended regex (a|b, +, ?) / search a folder tree'],
        ['sed s/a/b/g', 'Replace every match on each line (g = global)'],
        ['sed -i.bak', 'Edit the file in place and keep a backup'],
        ['awk -F', 'Set the field separator, e.g. -F: for /etc/passwd'],
        ['$0 $1 NF NR', 'Whole line · first field · number of fields · line number']],
      pitfalls: ['grep " 500 " can also match a size or a path that contains 500; matching a field with awk \'$9 == 500\' is exact.',
        'sed -i without a backup has no undo, and sed -i behaves differently on macOS (BSD sed needs -i \'\').',
        'awk splits on runs of spaces by default; for CSV with commas you need -F, and real CSV with quoted commas needs a proper parser.'],
      uses: ['Counting errors per hour from a log during an incident.',
        'Masking e-mail addresses or tokens in a log before you attach it to a ticket.'],
      interview: [{ q: 'How would you sum the third column of a file?', a: 'awk \'{s += $3} END {print s}\' file. awk reads each line, adds field 3 to s, and prints the total after the last line.' },
        { q: 'grep ERROR finds 2 lines but you expected 3. Why might that be?', a: 'grep is case-sensitive by default, so a line with "error" in lower case is missed. Use grep -i.' }]
    },
    'permissions': {
      facts: [['r w x', 'Read 4 · write 2 · execute 1; add them per class'],
        ['u g o', 'Owner (user) · group · others; checked in that order, first match wins'],
        ['644 / 640 / 600', 'Typical file: public read / group read / owner only (keys, secrets)'],
        ['755 / 750', 'Typical folder or script: others may enter or run / not'],
        ['chown user:group', 'Change owner and group (needs root)'],
        ['sudo / visudo', 'Run one command as root / edit the sudo rules safely']],
      pitfalls: ['chmod -R 777 to "fix" an error gives every user and every hacked service write access.',
        'Running a whole interactive shell as root (sudo -i) for routine work makes every typo a root typo.',
        'Group changes only apply to new logins: after usermod -aG web ken, ken must log in again.'],
      uses: ['Making an SSH private key 600 so ssh accepts it.',
        'Letting a deploy group run a release script without giving its members full root.'],
      interview: [{ q: 'What does chmod 640 mean?', a: 'Owner rw- (4+2), group r-- (4), others --- (0): the owner can read and write, the group can read, everyone else has no access.' },
        { q: 'What does the x bit mean on a directory?', a: 'Permission to enter the directory and reach files in it by name. r lets you list the names; w lets you create, rename and delete entries.' }]
    },
    'processes': {
      facts: [['PID / PPID', 'Process id / parent process id'],
        ['SIGTERM 15', 'Default kill: asks the process to stop; it can clean up'],
        ['SIGKILL 9', 'Forced stop by the kernel; cannot be caught or ignored'],
        ['SIGHUP 1', 'Often means "reload your config"'],
        ['& · jobs · fg · bg', 'Run in background · list jobs · foreground · continue in background'],
        ['load average', 'Running + waiting processes over 1, 5, 15 min; compare with core count']],
      pitfalls: ['kill -9 first, out of habit, skips clean-up and can leave lock files or half-written data.',
        'pkill python kills every python process of yours, not just the one you meant; check with pgrep -a first.',
        'A process in state D (waiting on disk or network) ignores even SIGKILL until the I/O returns.'],
      uses: ['Finding and stopping a runaway report that eats a whole CPU core.',
        'Reloading nginx after a config change without dropping visitors.'],
      interview: [{ q: 'What is the difference between kill and kill -9?', a: 'kill sends SIGTERM, which a program can catch to finish and clean up. kill -9 sends SIGKILL, which the kernel enforces at once with no clean-up, so use it only when SIGTERM fails.' },
        { q: 'A server has load average 8 on 2 cores. What does that tell you?', a: 'On average about 8 processes want to run or are waiting, for 2 cores: work is queuing. Check top for CPU hogs, and also for processes waiting on disk (state D, high iowait).' }]
    }
  });
})();
