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
    I('lxb-pr-in', 408, 136, '<b>キーボード</b><small>stdin · 0</small>', { w: 62, cls: 'lxb-node gray hidden' }) +
    I('lxb-pr-proc', 518, 104, '<b id="lxb-pr-cmd"></b><span class="lxb-port">1 stdout →</span><span class="lxb-port lxb-port-e">2 stderr →</span>', { w: 122, h: 92, cls: 'lxb-proc hidden' }) +
    I('lxb-pr-tt', 678, 40, '<b>terminal</b><small>screen</small>', { w: 102, cls: 'lxb-node blue hidden' }) +
    I('lxb-pr-tf', 678, 130, '<b id="lxb-pr-fn"></b><small id="lxb-pr-fl"></small>', { w: 102, cls: 'lxb-node green hidden' }) +
    I('lxb-pr-tn', 678, 220, '<b>/dev/null</b><small>ごみ箱</small>', { w: 102, cls: 'lxb-node gray hidden' }) +
    PR_ST.code.map(function (s, k) {
      return I(prStage(k), 408, 14 + k * 40, '<code>' + esc(s[0]) + '</code><b id="' + prStage(k) + 'n"></b>', { w: 372, h: 32, cls: 'lxb-stage gray hidden' });
    }).join('') +
    I('lxb-pr-top', 408, 296, '<span id="lxb-pr-topt"></span>', { w: 372, cls: 'lxb-mono hidden' }) +
    term('lxb-pr-term', 20, 16, 370, 300) +
    noteBox('lxb-pr-note', 20, 328, 760, 58) +
    moral('lxb-pr-moral', '> と >> でリダイレクト、2>/dev/null で雑音を消し、| でツールをつなぐ');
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
      a.text(prStage(k) + 'n', '{n} 行'.replace('{n}', comma(s[1])));
      tone(a, prStage(k), k === upto - 1 ? 'green' : 'gray');
    });
  };
  var prLines = function (n) { return '{n} 行'.replace('{n}', n); };

  S.push({
    level: 'mid', id: 'pipes-redirect', title: 'パイプとリダイレクト', pillar: 'ストリーム', file: 'streams.sh',
    tag: 'どのプログラムも <b>stdin</b> から読み、<b>stdout</b> と <b>stderr</b> に書きます。リダイレクトはそのストリームをファイルに向け、<b>パイプ</b>はあるプログラムの出力を次のプログラムの入力につなぎます。',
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
      { line: [0], say: 'どのプログラムも 3 つのストリームを持ちます。読み込み用の <b>stdin</b>（0）、結果用の <b>stdout</b>（1）、エラー用の <b>stderr</b>（2）です。初期状態では 3 つとも端末です。', run: function (a) {
        prStreams(a, 'ls', ['i', 'oT', 'eT']);
        prT(a, 0);
      }, wait: 3400 },
      { line: [1, 2], say: '<b>&gt;</b> は stdout をファイルに送ります。エラーは別のストリームを通るので、「cannot access」のメッセージは画面に出たままです。', run: function (a) {
        prStreams(a, 'ls', ['i', 'oF', 'eT'], 'out.txt', prLines(1));
        prT(a, 4, [0], [3]);
      }, wait: 3400 },
      { line: [3, 4], say: '<b>&gt;&gt;</b> はファイルの末尾に追記し、<b>&gt;</b> は先にファイルを空にします。date &gt;&gt; を 3 回実行すると 3 行、date &gt; を 1 回実行すると 1 行だけ残ります。', run: function (a) {
        prStreams(a, 'date', ['i', 'oF', 'eT'], 'deploy.log', prLines(1));
        prT(a, 12, [9], [8, 11]);
        if (!a.instant) { a.text('lxb-pr-fl', prLines(3)); a.later(900, function () { a.set('lxb-pr-fl', prLines(1)); }); }
      }, wait: 3600 },
      { line: [5], say: '<b>2&gt;</b> は stderr をリダイレクトします。<b>2&gt;/dev/null</b> はエラーを捨てます。/dev/null は書き込まれたものを何でも飲み込むごみ箱です。', run: function (a) {
        prStreams(a, 'ls', ['i', 'oT', 'eN'], null, null, ['lxb-pr-tn']);
        prT(a, 14, [12], [13]);
      }, wait: 3400 },
      { line: [6, 7], say: '<b>&gt; all.log 2&gt;&amp;1</b> は「stdout をファイルへ、次に stderr を今 stdout が向いている先へ」という意味です。逆の順番で書くと、エラーは画面に出たままです。', run: function (a) {
        prStreams(a, 'ls', ['i', 'oF', 'eF'], 'all.log', prLines(2), ['lxb-pr-note']);
        prT(a, 15, [14]);
        note(a, 'lxb-pr-note', 'amber', 'リダイレクトは<b>左から右へ</b>読まれます。<code>2&gt;&amp;1 &gt; all.log</code> は先に stderr を端末に向け、その後で stdout だけをファイルに移します。');
      }, wait: 3800 },
      { line: [8, 9, 10], say: '<b>パイプ |</b> はあるプログラムの stdout を次のプログラムの stdin につなぎます。grep がステータス 500 の行を ' + comma(PR_500) + ' 行見つけ、wc がそれを数えます。', run: function (a) {
        prPipe(a, 2);
        prT(a, 17, [15], [16]);
      }, wait: 3400 },
      { line: [11, 12], say: 'ツールを 1 つずつ足していきます。cut は IP アドレスだけを残し、sort は同じ行をまとめ、<b>uniq -c</b> がグループごとに数えます： ' + PR_UNIQ + ' 個の異なるアドレスです。', run: function (a) {
        prPipe(a, 5);
        prT(a, 19, [17], [18]);
      }, wait: 3600 },
      { line: [13, 14], say: 'sort -rn で回数の多い順に並べ、head -3 で上位 3 件を残します。1 つのアドレスだけで、失敗したリクエスト ' + PR_TOP[0] + ' 件のうち ' + comma(PR_500) + ' 件を送っていました。', run: function (a) {
        prPipe(a, 7, ['lxb-pr-top']);
        a.text('lxb-pr-topt', esc(PR_TERM.code.slice(20, 23).map(function (l) { return l.trim(); }).join('  ·  ')));
        prT(a, 23, [19], [20, 21, 22]);
      }, wait: 3800 },
      { line: [13], say: '<b>tee</b> は T 字路です。ストリームをファイルに書きつつ先へ渡すので、結果を見ながら top.txt にコピーも残せます。', run: function (a) {
        prPipe(a, 7, ['lxb-pr-top', 'lxb-pr-note']);
        a.text('lxb-pr-topt', esc(PR_TERM.code.slice(20, 23).map(function (l) { return l.trim(); }).join('  ·  ')));
        prT(a, 23, [19], [20, 21, 22]);
        note(a, 'lxb-pr-note', 'blue', '各ツールは小さな仕事を 1 つだけ担い、他のツールと同時に動きます。データはパイプを 1 行ずつ流れるので、巨大なファイルでもメモリはほとんど使いません。');
      }, wait: 3800 },
      { line: [1, 6, 11], say: 'リダイレクトでストリームをファイルに向け、小さなツールをパイプでつないで答えを組み立てましょう。', run: function (a) {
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
    I('lxb-gs-lbl', 408, 14, '<span class="lxb-lbl">app.log · 8 行</span>', { cls: 'hidden' }) +
    I('lxb-gs-hd', 408, 36, ['$1', '$2', '$3', '$4', '$5'].map(function (h, j) { return '<span class="lxb-f" style="width:' + GS_W[j] + 'px">' + h + '</span>'; }).join(''), { w: 372, cls: 'lxb-row lxb-head hidden' }) +
    GS_L.map(function (l, k) { return I(gsR(k), 408, 62 + k * 32, gsRow(l, k), { w: 372, h: 28, cls: 'lxb-row gray hidden' }); }).join('') +
    term('lxb-gs-term', 20, 16, 370, 300) +
    noteBox('lxb-gs-note', 20, 328, 760, 58) +
    moral('lxb-gs-moral', 'grep は行を選び、sed はテキストを書き換え、awk は列を扱う');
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
    level: 'mid', id: 'grep-sed-awk', title: 'grep、sed、awk', pillar: 'テキスト', file: 'text.sh',
    tag: '3 つの定番テキストツール：<b>grep</b> は一致する行を残し、<b>sed</b> は流れていくテキストを書き換え、<b>awk</b> は各行を<b>フィールド</b>に分けて条件判定や合計ができます。',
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
      { line: [0], say: '小さなログを用意しました。 ' + GS_L.length + ' 行で、各行はスペース区切りの 5 つのフィールドです。本物のログは何百万行もありますが、この 3 つのツールは同じように扱えます。', run: function (a) {
        gsRows(a, [], false, false, false);
        gsT(a, 0);
      }, wait: 3200 },
      { line: [1], say: '<b>grep</b> はパターンを含む行だけを残します。grep ERROR は ' + GS_ERR.length + ' 行見つけますが、大文字と小文字を区別するので「error」と書かれた行を見逃します。', run: function (a) {
        gsRows(a, GS_ERR, true, false, false);
        gsT(a, 2, [0], [1]);
      }, wait: 3400 },
      { line: [2], say: '<b>-i</b> は大文字と小文字を無視し、<b>-c</b> は表示せずに数えます： ' + GS_ERRI.length + ' 行です。まず数えると、問題の大きさがわかります。', run: function (a) {
        gsRows(a, GS_ERRI, true, false, false);
        gsT(a, 4, [2], [3]);
      }, wait: 3200 },
      { line: [3, 4], say: '<b>-v</b> は条件を反転します。INFO <b>ではない</b>行はすべてで ' + GS_NOTINFO.length + ' 行です。<b>-E</b> を使うと ERROR|WARN（どちらかの単語）のようなパターンが書けます。', run: function (a) {
        gsRows(a, GS_NOTINFO, true, false, false);
        gsT(a, 6, [4], [5]);
      }, wait: 3400 },
      { line: [5, 6, 7], say: '<b>sed</b> は流れていくテキストを編集します。s/old/new/ は一致部分を置き換えます。ここではログを共有する前にユーザー名を隠します。対象は ' + GS_USER.length + ' 行です。', run: function (a) {
        gsRows(a, GS_USER, false, true, false);
        gsT(a, 9, [6], [7]);
      }, wait: 3600 },
      { line: [8], say: 'sed は結果を表示するだけで、ファイルには触れません。<b>-i</b> はファイルをその場で書き換えるので、元を残すために接尾辞（-i.bak）を付けましょう。', run: function (a) {
        gsRows(a, GS_USER, false, true, false, null, ['lxb-gs-note']);
        gsT(a, 10, [9]);
        note(a, 'lxb-gs-note', 'amber', 'まず <b>-i なし</b>で sed を実行して出力を読みます。正しく見えたときだけ、<code>-i.bak</code> を付けてもう一度実行します。');
      }, wait: 3400 },
      { line: [9, 10, 11], say: '<b>awk</b> は各行をフィールド $1、$2、$3… に分けます。$2 を表示して数えると、レベルの内訳がわかります： ' + GS_LV.INFO + ' INFO、 ' + GS_LV.ERROR + ' ERROR、 ' + GS_LV.WARN + ' WARN、 ' + GS_LV.error + ' error。', run: function (a) {
        gsRows(a, [], false, true, true, 1);
        gsT(a, 15, [10], [11, 12, 13, 14]);
      }, wait: 3600 },
      { line: [12, 13], say: 'awk は処理の前にフィールドを判定できます。<b>$3 &gt; 1000</b> で 1 秒を超える遅いリクエストを残し、その時刻とイベントだけを表示します。', run: function (a) {
        gsRows(a, GS_SLOW, true, true, true, 2);
        gsT(a, 19, [15], [16, 17, 18]);
      }, wait: 3400 },
      { line: [14, 15], say: 'awk は合計も出せます。各行の $3 を足し、<b>END</b> で合計を表示します： ' + comma(GS_SUM) + ' ms across ' + GS_L.length + ' 件のリクエストの合計です。', run: function (a) {
        gsRows(a, GS_L.map(function (l, k) { return k; }), false, true, true, 2);
        gsT(a, 21, [19], [20]);
      }, wait: 3400 },
      { line: [1, 6, 10], say: '行を探すなら grep、テキストを変えるなら sed、データに列があるなら awk を使いましょう。', run: function (a) {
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
  var PM_GRP = ['区分', '所有者 (u)', 'グループ (g)', 'その他 (o)'];
  var pmBitsHtml = function () {
    var h = '<span class="lxb-bit lxb-bt" id="lxb-pm-b0">-</span>';
    for (var k = 1; k <= 9; k++) h += (k % 3 === 1 ? '<i class="lxb-gap"></i>' : '') + '<span class="lxb-bit" id="lxb-pm-b' + k + '"></span>';
    return '<div class="lxb-bits">' + h + '</div><div class="lxb-grp">' + PM_GRP.map(function (g, j) { return '<span class="lxb-g' + j + '">' + g + '</span>'; }).join('') + '</div>';
  };
  var PM_HTML =
    I('lxb-pm-bits', 408, 14, pmBitsHtml(), { w: 372, cls: 'hidden' }) +
    I('lxb-pm-oct', 408, 108, '<span class="lxb-oct"><i>8 進数</i><b id="lxb-pm-o0"></b><b id="lxb-pm-o1"></b><b id="lxb-pm-o2"></b></span><span class="lxb-mono">r = 4 · w = 2 · x = 1</span>', { w: 372, cls: 'hidden' }) +
    I('lxb-pm-own', 408, 152, '<span class="lxb-mono" id="lxb-pm-ownt"></span>', { w: 372, cls: 'hidden' }) +
    I('lxb-pm-who', 408, 184, PM_WHO.code.map(function (w, k) {
      return '<div class="lxb-who" id="lxb-pm-w' + k + '"><b>' + w[0] + '</b><small>' + w[1] + '</small><span id="lxb-pm-w' + k + 'c"></span></div>';
    }).join(''), { w: 372, cls: 'hidden' }) +
    I('lxb-pm-sudo', 408, 184, '<div class="lxb-sudo"><b>aiko</b><span class="lxb-arrow">→ sudo →</span><b>root</b></div><small id="lxb-pm-sudot"></small>', { w: 372, cls: 'lxb-note purple hidden' }) +
    term('lxb-pm-term', 20, 16, 370, 300) +
    noteBox('lxb-pm-note', 20, 328, 760, 58) +
    moral('lxb-pm-moral', '必要最小限のアクセスだけを与える：まず所有者、次にグループ、ほかの人にはなし');
  var pmT = function (a, n, hi, ok) { termShow(a, 'lxb-pm-term', 'aiko@web-01:/srv/app', PM_TERM.code, n, 15, hi, ok); };
  var PM_TT = { r: '読み取り', w: '書き込み', x: '実行' };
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
    level: 'mid', id: 'permissions', title: '権限、ユーザー、sudo', pillar: 'アクセス', file: 'perms.sh',
    tag: 'すべてのファイルには<b>所有者</b>と<b>グループ</b>、そして 3 組の <b>rwx</b> 権限があります。ls -l で読み、<b>chmod</b> と <b>chown</b> で設定し、root の力は <b>sudo</b> でコマンド 1 つずつ借ります。',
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
      { line: [0, 1], say: 'ls -l の最初の列は 10 文字です。<b>種類</b>（- はファイル、d はフォルダー）と、<b>r w x</b> の 3 つの組です。', run: function (a) {
        pmShow(a, PM.code[0], '');
        pmT(a, 2, [1]);
      }, wait: 3200 },
      { line: [1, 2], say: '3 つの組は<b>所有者</b>（aiko）、ファイルの<b>グループ</b>（web）、それ以外の全員である<b>その他</b>のためのものです。r = 読み取り、w = 書き込み、x = 実行です。', run: function (a) {
        pmShow(a, PM.code[0], '所有者: aiko · グループ: web');
        pmT(a, 2, [1]);
      }, wait: 3400 },
      { line: [2], say: '各組は数字 1 つでも表せます。r = 4、w = 2、x = 1 を足します。rwx = 7、r-x = 5、--- = 0 なので、このファイルは <b>' + oct(PM.code[0]) + '</b>.', run: function (a) {
        pmShow(a, PM.code[0], '所有者: aiko · グループ: web', { oct: true });
        pmT(a, 2, [1]);
      }, wait: 3400 },
      { line: [1, 7, 8], say: 'Linux はあなたに当てはまる<b>最初の</b>区分を使います。aiko は所有者なので rwx、ken は web グループなので r-x、mei はどちらでもないのでアクセスできません。', run: function (a) {
        pmShow(a, PM.code[0], '所有者: aiko · グループ: web', { oct: true, who: true });
        pmT(a, 2, [1]);
      }, wait: 3600 },
      { line: [3, 4], say: '秘密情報のファイルはもっと絞ります。<b>chmod 640</b> なら所有者は読み書き、グループは読み取りだけ、その他は何もできません。g-w のような記号形式は権限を 1 つだけ変えます。', run: function (a) {
        pmShow(a, PM.code[1], 'config.env · 所有者: aiko · グループ: web', { oct: true, who: true });
        pmT(a, 5, [2], [4]);
      }, wait: 3600 },
      { line: [5], say: '<b>chmod 777</b> はマシン上のすべてのユーザーにファイルの変更と実行を許します。保護をすべて外して権限エラーを「直す」だけなので、決して使わないでください。', run: function (a) {
        pmShow(a, PM.code[2], 'deploy.sh · 所有者: aiko · グループ: web', { oct: true, who: true, bad: true });
        pmT(a, 6, [5]);
      }, wait: 3600 },
      { line: [6], say: '<b>chown</b> は所有者とグループを変えます。ファイルを人に渡すには root が必要なので sudo で実行します。これで deploy.sh の所有者は ken になり、web グループは r-x のままです。', run: function (a) {
        pmShow(a, PM.code[0], 'deploy.sh · 所有者: ken · グループ: web', { oct: true, extra: ['lxb-pm-note'] });
        pmT(a, 8, [6, 7]);
        note(a, 'lxb-pm-note', 'blue', '<b>フォルダー</b>では、r は名前の一覧表示、w は中のファイルの作成と削除、x はフォルダーに入って（cd）ファイルに届くことを許します。');
      }, wait: 3600 },
      { line: [7, 8], say: 'ユーザーは名前付きの番号（<b>uid</b>）で、複数の<b>グループ</b>に属せます。id で確認できます。ken は web に属しているので、グループの権限を得ます。', run: function (a) {
        pmShow(a, PM.code[0], 'deploy.sh · 所有者: ken · グループ: web', { oct: true });
        pmT(a, 10, [8], [9]);
      }, wait: 3400 },
      { line: [9, 10], say: '<b>root</b> は何でもできます。<b>sudo</b> は 1 つのコマンドを root として実行し、自分のパスワードを尋ね、記録を残します。sudo -u なら別のユーザーとして実行します。', run: function (a) {
        pmShow(a, PM.code[0], 'deploy.sh · 所有者: ken · グループ: web', { oct: true, sudo: true });
        a.text('lxb-pm-sudot', '/etc/sudoers で許可（visudo で編集）。使うたびに記録される。');
        pmT(a, 13, [10, 12], [11]);
      }, wait: 3800 },
      { line: [2, 3, 10], say: 'アクセスなしから始めて、人やサービスごとに必要なものだけを足しましょう。これが<b>最小権限</b>の原則です。', run: function (a) {
        pmShow(a, PM.code[0], 'deploy.sh · 所有者: ken · グループ: web', { oct: true, sudo: true, extra: ['lxb-pm-moral'] });
        a.text('lxb-pm-sudot', '/etc/sudoers で許可（visudo で編集）。使うたびに記録される。');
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
    I('lxb-ps-job', 560, 250, '<b>backup.sh</b><small>[1] PID 5301 · バックグラウンド</small>', { w: 220, cls: 'lxb-node purple hidden' }) +
    term('lxb-ps-term', 20, 16, 370, 300) +
    noteBox('lxb-ps-note', 20, 328, 760, 58) +
    moral('lxb-ps-moral', 'PID を確認し、SIGTERM でお願いし、SIGKILL は最後の手段にする');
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
    level: 'mid', id: 'processes', title: 'プロセス：ps、top、kill', pillar: 'プロセス', file: 'procs.sh',
    tag: '<b>プロセス</b>は番号（<b>PID</b>）の付いた実行中のプログラムです。<b>ps</b> や <b>top</b> で見つけ、<b>シグナル</b>で止めます。SIGKILL で強制する前に、SIGTERM で丁寧にお願いしましょう。',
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
      { line: [0, 1], say: '実行中のプログラムはすべて、PID という番号を持つ<b>プロセス</b>です。プロセスはツリーをなし、PID 1 の systemd がサービスを起動し、各プロセスが子プロセスを起動します。', run: function (a) {
        psTree(a, [], false);
        psT(a, 0);
      }, wait: 3400 },
      { line: [0, 1, 2], say: '<b>ps</b> はプロセスをユーザー、PID、CPU、メモリとともに一覧表示します。CPU 順に並べると 1 つが目立ちます：report.py が 1 コアの ' + psNode('py')[4] + '% を使っています。', run: function (a) {
        psTree(a, [], true, 'py');
        psT(a, 5, [0], [2]);
      }, wait: 3400 },
      { line: [3, 4], say: '各プロセスには親、つまり <b>PPID</b> があります。report.py は aiko の bash（4412）が起動し、その bash は彼女の SSH セッションにぶら下がっています。ツリーを見れば誰が何を起動したかがわかります。', run: function (a) {
        psTree(a, [], true, 'py');
        a.add([psId('bash'), psId('sess')], 'glow');
        psT(a, 8, [5], [7]);
      }, wait: 3600 },
      { line: [5], say: '<b>top</b> は同じ情報を数秒ごとにリアルタイムで表示します。<b>ロードアベレージ</b> ' + PS_LOAD + ' はおよそ忙しいプロセス 1 つ分で、 ' + PS_CORES + ' コアならマシンの半分です。', run: function (a) {
        a.rm([psId('bash'), psId('sess')], 'glow');
        psTree(a, [], true, 'py', ['lxb-ps-note']);
        psT(a, 10, [8], [9]);
        note(a, 'lxb-ps-note', 'blue', '<b>ロードアベレージ</b>：実行中または待ち状態のプロセス数を 1、5、15 分で平均したもの。CPU コア数（nproc）と比べます。');
      }, wait: 3600 },
      { line: [6], say: '<b>kill</b> はシグナルを送ります。初期設定は <b>SIGTERM（' + PS_SIG.TERM + '）</b>で、「止まってください」という意味です。プログラムは作業を保存し、後片付けをしてから終了できます。', run: function (a) {
        psTree(a, [], true, 'py', ['lxb-ps-sig']);
        psSig(a, 'amber', '<b>SIGTERM ' + PS_SIG.TERM + '</b><br>丁寧：先に後片付けできる');
        a.send('lxb-ps-term', psId('py'), 'TERM');
        psT(a, 11, [10]);
      }, wait: 3400 },
      { line: [7], say: 'SIGTERM を無視したり固まったりした場合は、<b>kill -9</b> で <b>SIGKILL</b> を送ります。カーネルが後片付けなしで即座に終わらせるので、一時ファイルや書きかけのデータが残ることがあります。', run: function (a) {
        psTree(a, ['py'], false, null, ['lxb-ps-sig']);
        psSig(a, 'red', '<b>SIGKILL ' + PS_SIG.KILL + '</b><br>強制：捕捉できない');
        psT(a, 12, [11]);
      }, wait: 3600 },
      { line: [8], say: 'シグナルは止めるためだけのものではありません。<b>SIGHUP</b> は nginx に設定の読み直しを伝えます。マスターが新しいワーカーを起動し、古いワーカーには処理中のリクエストを終えさせます。', run: function (a) {
        psTree(a, ['py'], false, null, ['lxb-ps-sig']);
        psSig(a, 'green', '<b>SIGHUP ' + PS_SIG.HUP + '</b><br>再読み込み、停止なし');
        a.text(psId('w1') + 'p', String(PS_NEW[0]));
        a.text(psId('w2') + 'p', String(PS_NEW[1]));
        tone(a, [psId('w1'), psId('w2')], 'green');
        psT(a, 13, [12]);
      }, wait: 3600 },
      { line: [9, 10], say: 'コマンドの最後に <b>&amp;</b> を付けると、バックグラウンドで実行され、プロンプトがすぐ戻ります。<b>jobs</b> で一覧、<b>fg</b> で前面に戻し、<b>Ctrl+Z</b> で前面のジョブを一時停止します。', run: function (a) {
        psTree(a, ['py'], false, null, ['lxb-ps-job', 'lxb-ps-note']);
        a.text(psId('w1') + 'p', String(PS_NEW[0]));
        a.text(psId('w2') + 'p', String(PS_NEW[1]));
        psT(a, 17, [13, 15], [14, 16]);
        note(a, 'lxb-ps-note', 'amber', 'バックグラウンドジョブはシェルの子プロセスなので、SSH セッションが終わるとたいてい一緒に終わります。長い作業には <b>tmux</b>、<b>nohup</b>、または systemd サービスを使いましょう。');
      }, wait: 3800 },
      { line: [6, 7], say: 'kill する前に確認：PID と所有者を確かめ、SIGTERM を送り、数秒待ってから初めて -9 を使います。', run: function (a) {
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
      facts: [['> / >>', 'stdout をファイルに書く（先に空にする）/ 追記する'],
        ['2> / 2>&1', 'stderr をリダイレクト / stderr を今 stdout が向いている先へ送る'],
        ['&>', '"> file 2>&1" の bash の短縮形'],
        ['|', 'パイプ：左のコマンドの stdout が右のコマンドの stdin になる'],
        ['tee', 'ストリームをファイルにコピーしつつ先へ渡す'],
        ['< file', 'stdin をファイルから読む']],
      pitfalls: ['sort file > file は sort が読む前にファイルを空にしてしまいます。新しいファイルに書いてから mv しましょう。',
        'パイプが運ぶのは stdout だけです。| の前に 2>&1 を付けない限り、エラーはパイプを通りません。',
        '初期設定ではパイプラインの終了ステータスは最後のコマンドのものなので、途中の失敗が隠れることがあります。スクリプトでは set -o pipefail を使います。'],
      uses: ['grep | cut | sort | uniq -c | sort -rn で、大量の 500 エラーの裏にいる上位クライアントを見つける。',
        'cron ジョブを >> job.log 2>&1 付きで動かし、毎回の実行をエラーごと残す。'],
      interview: [{ q: '> file 2>&1 と 2>&1 > file の違いは何ですか？', a: 'リダイレクトは左から右へ適用されます。前者は stdout をファイルに送り、次に stderr を同じ場所に向けます。後者は先に stderr を今の stdout（端末）に向け、その後で stdout だけをファイルに移します。' },
        { q: 'なぜ uniq はたいてい sort の後に置くのですか？', a: 'uniq は隣り合った同じ行しかまとめないからです。先に並べ替えて同じ行を集めておくと、uniq -c で正しく数えられます。' }]
    },
    'grep-sed-awk': {
      facts: [['grep -i -v -c -n', '大文字小文字を無視 · 反転 · 件数 · 行番号を表示'],
        ['grep -E / -r', '拡張正規表現（a|b、+、?）/ フォルダーのツリーを検索'],
        ['sed s/a/b/g', '各行のすべての一致を置換（g = global）'],
        ['sed -i.bak', 'ファイルをその場で編集し、バックアップを残す'],
        ['awk -F', 'フィールドの区切り文字を指定。例：/etc/passwd なら -F:'],
        ['$0 $1 NF NR', '行全体 · 最初のフィールド · フィールド数 · 行番号']],
      pitfalls: ['grep " 500 " はサイズや 500 を含むパスにも一致することがあります。awk \'$9 == 500\' でフィールドを比べれば正確です。',
        'バックアップなしの sed -i は取り消せません。また macOS では sed -i の動きが違います（BSD sed は -i \'\' が必要）。',
        'awk は初期設定では連続したスペースで区切ります。カンマ区切りの CSV には -F, が必要で、クォート内にカンマがある本物の CSV には専用のパーサーが必要です。'],
      uses: ['障害対応中に、ログから 1 時間ごとのエラー数を数える。',
        'チケットに添付する前に、ログ内のメールアドレスやトークンを伏せる。'],
      interview: [{ q: 'ファイルの 3 列目を合計するには？', a: 'awk \'{s += $3} END {print s}\' file です。awk は各行を読んでフィールド 3 を s に足し、最後の行の後で合計を表示します。' },
        { q: 'grep ERROR で 2 行見つかりましたが、3 行あるはずです。なぜでしょう？', a: 'grep は初期設定で大文字と小文字を区別するので、小文字の「error」の行を見逃します。grep -i を使いましょう。' }]
    },
    'permissions': {
      facts: [['r w x', '読み取り 4 · 書き込み 2 · 実行 1。区分ごとに足す'],
        ['u g o', '所有者（user）· グループ · その他。この順に調べ、最初に当てはまったものが使われる'],
        ['644 / 640 / 600', '典型的なファイル：誰でも読める / グループが読める / 所有者のみ（鍵、秘密情報）'],
        ['755 / 750', '典型的なフォルダーやスクリプト：その他も入れる・実行できる / できない'],
        ['chown user:group', '所有者とグループを変更（root が必要）'],
        ['sudo / visudo', '1 つのコマンドを root で実行 / sudo のルールを安全に編集']],
      pitfalls: ['エラーを「直す」ための chmod -R 777 は、すべてのユーザーと乗っ取られたすべてのサービスに書き込み権限を与えます。',
        '日常作業で対話シェルごと root で動かす（sudo -i）と、すべてのタイプミスが root のタイプミスになります。',
        'グループの変更は新しいログインからしか反映されません。usermod -aG web ken の後、ken はログインし直す必要があります。'],
      uses: ['ssh に受け付けてもらうため、SSH の秘密鍵を 600 にする。',
        'デプロイ用グループに、完全な root を渡さずにリリーススクリプトを実行させる。'],
      interview: [{ q: 'chmod 640 はどういう意味ですか？', a: '所有者 rw-（4+2）、グループ r--（4）、その他 ---（0）：所有者は読み書き、グループは読み取りだけ、それ以外の人はアクセスできません。' },
        { q: 'ディレクトリでの x ビットは何を意味しますか？', a: 'ディレクトリに入り、中のファイルに名前でたどり着く権限です。r は名前の一覧表示、w はエントリの作成・名前変更・削除を許します。' }]
    },
    'processes': {
      facts: [['PID / PPID', 'プロセス ID / 親プロセス ID'],
        ['SIGTERM 15', 'kill の初期値：プロセスに停止を頼む。後片付けができる'],
        ['SIGKILL 9', 'カーネルによる強制停止。捕捉も無視もできない'],
        ['SIGHUP 1', '多くは「設定を読み直して」という意味'],
        ['& · jobs · fg · bg', 'バックグラウンドで実行 · ジョブ一覧 · 前面へ · バックグラウンドで再開'],
        ['load average', '1、5、15 分間の実行中 + 待ちプロセス数。コア数と比べる']],
      pitfalls: ['癖で最初から kill -9 を使うと後片付けが飛ばされ、ロックファイルや書きかけのデータが残ることがあります。',
        'pkill python は狙った 1 つだけでなく、自分の python プロセスをすべて止めます。先に pgrep -a で確認しましょう。',
        '状態 D（ディスクやネットワーク待ち）のプロセスは、I/O が戻るまで SIGKILL さえ無視します。'],
      uses: ['CPU コアを 1 つ丸ごと食う暴走したレポートを見つけて止める。',
        '設定変更の後、訪問者を切らずに nginx を再読み込みする。'],
      interview: [{ q: 'kill と kill -9 の違いは何ですか？', a: 'kill は SIGTERM を送り、プログラムはそれを捕捉して処理を終え、後片付けできます。kill -9 は SIGKILL を送り、カーネルが後片付けなしで即座に終わらせるので、SIGTERM が効かないときだけ使います。' },
        { q: '2 コアのサーバーでロードアベレージが 8 です。何がわかりますか？', a: '平均して約 8 個のプロセスが 2 コアに対して実行を待っているので、仕事が詰まっています。top で CPU を食うプロセスを探し、ディスク待ちのプロセス（状態 D、高い iowait）も確認します。' }]
    }
  });
})();
