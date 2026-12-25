/* Operating Systems track: Foundations lessons (level 'core'): kernel & system calls, process states, threads.
 * Stage is 800 x 450 px. Steps name their code lines by text (step.code -> step.line, see fin()).
 * Every step paints its full end state (L.paint shows exactly the listed items, set() writes every value),
 * so jumping lands on the same picture as playback. Every class and id starts with tos- (CSS: core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  /* one helper per lesson: registers items (all start hidden) and paints an exact set of them */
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
      put: function (a, k, html) { a.text(p + k, html); }
    };
  };
  /* steps say which code lines they light by text: { code: ['fd = os.open'] } becomes { line: [4] } */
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
  var S = [];

  /* ======================= 1. Kernel, user mode and system calls ======================= */
  var MSG = 'hello from user mode\n';
  if (MSG.length !== 21) throw new Error('os-kernel: data drifted');
  (function () {
    var L = lesson('tos-k-');
    var BASE = 'ub kb hw bnd app mode cnt fs mm dr cpu ram dsk';
    var FD3 = ['<div><i>0</i><span>stdin</span></div>', '<div><i>1</i><span>stdout</span></div>', '<div><i>2</i><span>stderr</span></div>'];
    var set = function (a, o) {
      L.put(a, 'modev', o.kernel ? 'カーネル' : 'ユーザー'); L.tone(a, 'mode', o.kernel ? 'amber' : 'green');
      L.put(a, 'cntv', String(o.cnt || 0));
      L.put(a, 'msgv', o.msg ? MSG.length + ' バイト' : '–');
      L.put(a, 'nv', o.n ? String(o.n) : '–');
      var fd = FD3.slice();
      if (o.fd) fd.push('<div class="' + (o.fd === 'closed' ? 'tos-strike' : '') + '"><i>3</i><span>note.txt</span></div>');
      L.put(a, 'fdv', fd.join(''));
      L.put(a, 'fsv', o.fs ? 'note.txt · 0o644 ✓' : 'パス、権限');
      L.put(a, 'mmv', o.mm ? 'ページキャッシュ: 21 B' : 'ページキャッシュ');
      L.glow(a, 'fs mm dsk', false);
      if (o.glow) L.glow(a, o.glow, true);
    };
    S.push(fin({
      level: 'core', id: 'os-kernel', title: 'カーネル、ユーザーモードとシステムコール', pillar: 'カーネル', file: 'syscall.py',
      tag: 'プログラムは自分でディスクに触れることはありません。<b>システムコール</b>で<b>カーネル</b>に頼み、CPU はユーザーモードからカーネルモードに切り替わって処理します。',
      code: [
        'import os',
        '# user mode: plain Python, no privileges',
        'msg = b"hello from user mode\\n"  # 21 B',
        '# system call 1: open (checks rights)',
        'flags = os.O_WRONLY | os.O_CREAT',
        'fd = os.open("note.txt", flags, 0o644)',
        '# 2nd: write the bytes through the kernel',
        'n = os.write(fd, msg)',
        '# 3rd: give the descriptor back',
        'os.close(fd)',
        'print("pid", os.getpid(), "wrote", n)'
      ].join('\n'),
      html:
        svg(L.w('bnd', 'M 20 147 L 780 147', { cls: 'dashed', marker: 'none' })) +
        L.i('ub', 20, 12, '<span class="region-l">ユーザー空間 · ユーザーモード</span>', { w: 760, h: 126, cls: 'tos-band' }) +
        L.i('kb', 20, 156, '<span class="region-l">カーネル空間 · カーネルモード</span>', { w: 760, h: 146, cls: 'tos-band' }) +
        L.i('hw', 20, 310, '<span class="region-l">ハードウェア</span>', { w: 760, h: 76, cls: 'tos-band' }) +
        L.i('app', 40, 40, '<div class="hd">python アプリ · pid 4127</div><div class="field"><i>msg</i><b id="tos-k-msgv">–</b></div><div class="field"><i>n</i><b id="tos-k-nv">–</b></div>', { w: 250, cls: 'card blue' }) +
        L.i('cnt', 320, 52, 'これまでのシステムコール: <b id="tos-k-cntv">0</b>', { w: 210, cls: 'tos-note blue' }) +
        L.i('mode', 560, 40, '<div class="hd">CPU モード</div><span class="tos-big" id="tos-k-modev">user</span>', { w: 200, cls: 'card green' }) +
        L.i('fs', 40, 186, '<div class="hd">ファイルシステム</div><small id="tos-k-fsv">パス、権限</small>', { w: 160, cls: 'card gray' }) +
        L.i('mm', 210, 186, '<div class="hd">メモリ</div><small id="tos-k-mmv">ページキャッシュ</small>', { w: 150, cls: 'card gray' }) +
        L.i('dr', 370, 186, '<div class="hd">ドライバ</div><small>ディスク、通信</small>', { w: 150, cls: 'card gray' }) +
        L.i('fd', 560, 166, '<div class="hd">fd 表 · pid 4127</div><div class="tos-rows" id="tos-k-fdv"></div>', { w: 200, cls: 'card purple' }) +
        L.i('cost', 40, 256, '切り替えは関数呼び出しより高価。小さな書き込みはまとめます。', { w: 480, cls: 'tos-note amber' }) +
        L.i('cpu', 90, 336, 'CPU', { w: 150, h: 38, cls: 'tos-cell blue' }) +
        L.i('ram', 325, 336, 'RAM', { w: 150, h: 38, cls: 'tos-cell blue' }) +
        L.i('dsk', 560, 336, 'ディスク (SSD)', { w: 150, h: 38, cls: 'tos-cell blue' }) +
        moral(L, 'ユーザーモードは頼み、カーネルモードが実行する。ファイルもネットワークもプロセスも、すべてシステムコールを通ります。'),
      steps: [
        { code: 'import os', say: '3つの層があります。<b>ユーザー空間</b>のプログラム、<b>カーネル</b>、そして<b>ハードウェア</b>です。ハードウェアに直接触れてよいのはカーネルだけです。',
          run: function (a) { L.paint(a, BASE); set(a, {}); }, wait: 3600 },
        { code: 'msg = b"', say: 'メッセージを作るのは普通のユーザーモードの作業です。バイトはプログラム自身のメモリにあります。カーネルは不要なので速いです。',
          run: function (a) { L.paint(a, BASE); set(a, { msg: 1 }); a.flash(L.id('app')); }, wait: 3200 },
        { code: ['flags =', 'fd = os.open'], say: '<b>open()</b>はシステムコールです。CPU は<b>カーネルモード</b>にトラップし、ファイルシステムがパスと権限を確認します。',
          run: function (a) { L.paint(a, BASE); set(a, { msg: 1, cnt: 1, kernel: 1, fs: 1, glow: 'fs' }); a.send(L.id('app'), L.id('fs'), 'open()'); }, wait: 3600 },
        { code: 'fd = os.open', say: 'カーネルは<b>ファイルディスクリプタ</b>という小さな番号を返します。0、1、2 は stdin、stdout、stderr で使用済みなので、空いている最小の番号は<b>3</b>です。',
          run: function (a) { L.paint(a, BASE + ' fd'); set(a, { msg: 1, cnt: 1, fs: 1, fd: 1 }); a.send(L.id('fs'), L.id('app'), 'fd = 3'); a.flash(L.id('fd')); }, wait: 3800 },
        { code: 'n = os.write', say: '<b>write()</b>は21バイトをカーネルにコピーします。バイトは RAM の<b>ページキャッシュ</b>に入り、少し後でディスクドライバが書き出します。',
          run: function (a) {
            L.paint(a, BASE + ' fd'); set(a, { msg: 1, cnt: 2, kernel: 1, fs: 1, fd: 1, mm: 1, glow: 'mm' });
            a.send(L.id('app'), L.id('mm'), 'write(3, 21 B)');
            a.later(900, function () { a.send(L.id('mm'), L.id('dsk'), '書き出し'); });
          }, wait: 3800 },
        { code: ['n = os.write', 'print('], say: '結果を持って<b>ユーザーモード</b>に戻ります。<b>n = 21</b>バイト書き込み済み。プログラムはディスクを一度も見ていません。',
          run: function (a) { L.paint(a, BASE + ' fd'); set(a, { msg: 1, n: 21, cnt: 2, fs: 1, fd: 1, mm: 1 }); a.flash(L.id('nv')); }, wait: 3200 },
        { code: 'os.close(fd)', say: '<b>close()</b>は3つ目のシステムコールです。カーネルはスロット3を解放するので、次の open() はこの番号を再利用できます。',
          run: function (a) { L.paint(a, BASE + ' fd'); set(a, { msg: 1, n: 21, cnt: 3, fs: 1, fd: 'closed', mm: 1 }); a.send(L.id('app'), L.id('fd'), 'close(3)'); }, wait: 3400 },
        { code: 'print(', say: 'カーネルへの切り替えと復帰は、普通の関数呼び出しよりずっと高くつきます。だからライブラリは出力を<b>バッファ</b>にためて大きな塊で書きます。',
          run: function (a) { L.paint(a, BASE + ' fd cost'); set(a, { msg: 1, n: 21, cnt: 3, fs: 1, fd: 'closed', mm: 1 }); }, wait: 3800 },
        { code: 'print(', say: 'まとめ: <b>ユーザーモードは頼み、カーネルモードが実行する</b>。ファイル、ネットワーク、メモリ、プロセスはすべてシステムコールを通ります。',
          run: function (a) { L.paint(a, BASE + ' fd cost moral'); set(a, { msg: 1, n: 21, cnt: 3, fs: 1, fd: 'closed', mm: 1 }); }, wait: 3600 }
      ]
    }));
  })();

  /* ======================= 2. Process states ======================= */
  /* state key, x, y of each state box */
  var PS = { nw: [30, 66], rd: [200, 66], rn: [420, 66], wt: [310, 196], dn: [630, 66] };
  var P_PATH = ['nw', 'rd', 'rn', 'rd', 'rn', 'wt', 'rd', 'rn', 'dn'];
  if (P_PATH.length !== 9 || P_PATH.filter(function (s) { return s === 'rn'; }).length !== 3) throw new Error('os-process: data drifted');
  (function () {
    var L = lesson('tos-p-');
    var NAMES = { nw: '新規', rd: '実行可能', rn: '実行中', wt: '待機', dn: '終了' };
    var BASE = 'nw rd rn wt dn w1 w2 w3 w4 w5 w6 l1 l2 l3 l4 l5 l6 pcb cpu dsk hist';
    /* k = how far along P_PATH we are; cpu / disk text for the two resource cards */
    var set = function (a, k, cpu, dsk, extra) {
      var cur = P_PATH[k];
      Object.keys(PS).forEach(function (s) { L.tone(a, s, s === cur ? (s === 'wt' ? 'amber' : s === 'dn' ? 'gray' : 'green') : 'gray'); L.glow(a, s, s === cur); });
      L.put(a, 'stv', NAMES[cur]);
      L.put(a, 'cpuv', cpu === 412 ? 'pid 412' : cpu === 77 ? 'pid 77 · エディタ' : 'アイドル');
      L.tone(a, 'cpu', cpu === 412 ? 'green' : 'gray');
      L.put(a, 'dskv', dsk ? '412 のため読み込み中' : 'アイドル');
      L.tone(a, 'dsk', dsk ? 'amber' : 'gray');
      L.put(a, 'histv', P_PATH.slice(0, k + 1).map(function (s) { return NAMES[s]; }).join(' → '));
      L.put(a, 'exv', extra || '–');
    };
    var box = function (k, label) { return L.i(k, PS[k][0], PS[k][1], label, { w: 120, cls: 'card gray tos-st' }); };
    S.push(fin({
      level: 'core', id: 'os-process', title: 'プロセスとその状態', pillar: 'プロセス', file: 'states.py',
      tag: '<b>プロセス</b>とは、実行中のプログラムと、カーネルがそれについて管理するすべての情報です。1秒間に何度も<b>実行可能</b>、<b>実行中</b>、<b>待機</b>の間を移ります。',
      code: [
        '# five states of a process (simplified)',
        'p = {"pid": 412, "state": "new"}',
        'def move(p, to, why):',
        '    print(p["pid"], p["state"], "->", to)',
        '    p["state"] = to',
        'move(p, "ready", "admitted")',
        'move(p, "running", "dispatched")',
        'move(p, "ready", "timer interrupt")',
        'move(p, "running", "dispatched again")',
        'move(p, "waiting", "read() on disk")',
        'move(p, "ready", "disk interrupt")',
        'move(p, "running", "dispatched last")',
        'move(p, "done", "exit(0)")'
      ].join('\n'),
      html:
        svg(
          L.w('w1', 'M 150 96 L 198 96') + L.w('w2', 'M 320 104 L 418 104') +
          L.w('w3', 'M 470 64 Q 370 14 270 64') + L.w('w4', 'M 470 124 L 410 194') +
          L.w('w5', 'M 320 196 L 272 126') + L.w('w6', 'M 540 96 L 628 96')) +
        box('nw', '新規') + box('rd', '実行可能') + box('rn', '実行中') + box('wt', '待機') + box('dn', '終了') +
        L.i('l1', 152, 58, '受け入れ', { cls: 'tos-lbl' }) + L.i('l2', 332, 110, 'ディスパッチ', { cls: 'tos-lbl' }) +
        L.i('l3', 300, 18, 'タイマー割り込み', { cls: 'tos-lbl' }) + L.i('l4', 448, 160, 'I/O 要求', { cls: 'tos-lbl' }) +
        L.i('l5', 196, 160, 'I/O 完了', { cls: 'tos-lbl' }) + L.i('l6', 566, 58, '終了', { cls: 'tos-lbl' }) +
        L.i('pcb', 590, 166, '<div class="hd">PCB · pid 412</div><div class="tos-rows"><div><i>状態</i><b id="tos-p-stv">new</b></div>' +
          '<div><i>レジスタ</i><span>保存済み</span></div><div><i>メモリマップ</i><span>ページ</span></div><div><i>開いたファイル</i><span>0 1 2</span></div>' +
          '<div><i>メモ</i><span id="tos-p-exv">–</span></div></div>', { w: 190, cls: 'card purple' }) +
        L.i('cpu', 30, 270, '<div class="hd">CPU コア 0</div><b id="tos-p-cpuv">idle</b>', { w: 250, cls: 'card gray' }) +
        L.i('dsk', 300, 270, '<div class="hd">ディスク</div><b id="tos-p-dskv">アイドル</b>', { w: 250, cls: 'card gray' }) +
        L.i('hist', 30, 350, '<span class="tos-lbl" id="tos-p-histv">新規</span>', { w: 740 }) +
        moral(L, '実行可能は CPU を待ち、待機は I/O を待つ。スケジューラは実行可能なものからしか選びません。'),
      steps: [
        { code: 'p = {', say: 'カーネルはプロセスごとに<b>プロセス制御ブロック</b> (PCB) を持ちます。id、状態、保存したレジスタ、メモリマップ、開いたファイルです。pid 412 は<b>新規</b>から始まります。',
          run: function (a) { L.paint(a, BASE); set(a, 0, 0, 0); a.flash(L.id('pcb')); }, wait: 3800 },
        { code: 'admitted', say: 'メモリに読み込まれると<b>実行可能</b>になります。今すぐ動けて、空いた CPU コアを待つだけです。',
          run: function (a) { L.paint(a, BASE); set(a, 1, 77, 0); }, wait: 3200 },
        { code: '"dispatched")', say: 'スケジューラがそれを<b>ディスパッチ</b>します。保存したレジスタがコアに読み込まれ、実行されます。',
          run: function (a) { L.paint(a, BASE); set(a, 2, 412, 0); a.flash(L.id('cpu')); }, wait: 3200 },
        { code: 'timer interrupt', say: 'タイムスライスを使い切ると<b>タイマー割り込み</b>が発生します。カーネルはレジスタを保存して<b>実行可能</b>に戻し、別のプロセスがコアを使います。',
          run: function (a) { L.paint(a, BASE); set(a, 3, 77, 0); a.flash(L.id('w3')); }, wait: 3800 },
        { code: 'dispatched again', say: 'やがてまた選ばれます。この保存と復元が<b>コンテキストスイッチ</b>です。プログラムからは見えませんが、タダではありません。',
          run: function (a) { L.paint(a, BASE); set(a, 4, 412, 0); }, wait: 3400 },
        { code: 'read() on disk', say: 'ファイルに対して<b>read()</b>を呼びます。ディスクは遅いので、空回りせずに<b>待機</b>へ移り、コアは別のプロセスを動かします。',
          run: function (a) { L.paint(a, BASE); set(a, 5, 77, 1); a.send(L.id('rn'), L.id('dsk'), 'read()'); }, wait: 3800 },
        { code: 'disk interrupt', say: 'ディスクが終わると割り込みを上げます。pid 412 は実行中ではなく<b>実行可能</b>に戻ります。順番を待つ必要があるからです。',
          run: function (a) { L.paint(a, BASE); set(a, 6, 77, 0); a.send(L.id('dsk'), L.id('rd'), '完了'); }, wait: 3600 },
        { code: ['dispatched last', 'exit(0)'], say: 'もう一度動いて<b>exit(0)</b>を呼びます。親が wait() で回収するまで、終了コードだけを持つ<b>ゾンビ</b>として残ります。',
          run: function (a) { L.paint(a, BASE); set(a, 8, 0, 0, 'wait() までゾンビ'); }, wait: 4000 },
        { code: 'exit(0)', say: '<b>実行可能</b>は CPU を待ち、<b>待機</b>は I/O を待ちます。スケジューラが選ぶのは常に実行可能キューからです。',
          run: function (a) { L.paint(a, BASE + ' moral'); set(a, 8, 0, 0, 'wait() までゾンビ'); }, wait: 3600 }
      ]
    }));
  })();

  /* ======================= 3. Threads vs processes ======================= */
  var T_N = 3, T_EACH = 1000, T_TOTAL = T_N * T_EACH;
  if (T_TOTAL !== 3000) throw new Error('os-threads: data drifted');
  (function () {
    var L = lesson('tos-t-');
    var TWO = 'pa pb pac pah pas pbc pbh pbs';
    var ONE = 'one cd hp lock t0 t1 t2';
    var set = function (a, o) {
      L.put(a, 'hitsv', String(o.hits || 0));
      L.tone(a, 'hp', o.hits === T_TOTAL ? 'green' : 'blue');
      L.put(a, 'lockv', o.lock ? '保持: T' + o.lock : '空き');
      L.tone(a, 'lock', o.lock ? 'amber' : 'gray');
      for (var k = 0; k < T_N; k++) {
        L.put(a, 't' + k + 'v', String(o.local || 0));
        L.glow(a, 't' + k, o.lock === k + 1);
      }
    };
    var proc = function (k, x, name) {
      return L.i(k, x, 30, '<span class="region-l">' + name + '</span>', { w: 340, h: 230, cls: 'tos-band' }) +
        L.i(k + 'c', x + 20, 70, 'コード', { w: 300, h: 40, cls: 'tos-cell blue' }) +
        L.i(k + 'h', x + 20, 122, 'ヒープ', { w: 300, h: 40, cls: 'tos-cell blue' }) +
        L.i(k + 's', x + 20, 174, 'スタック', { w: 300, h: 40, cls: 'tos-cell purple' });
    };
    var thr = function (k, x) {
      return L.i('t' + k, x, 196, '<div class="hd">スレッド T' + (k + 1) + '</div><div class="field"><i>スタック: local</i><b id="tos-t-t' + k + 'v">0</b></div>' +
        '<div class="field"><i>固有</i><span>pc · レジスタ</span></div>', { w: 210, cls: 'card purple' });
    };
    S.push(fin({
      level: 'core', id: 'os-threads', title: 'スレッドとプロセス', pillar: 'スレッド', file: 'threads.py',
      tag: 'プロセスは<b>別々のメモリ</b>を持ち、1つのプロセス内のスレッドはそれを<b>共有</b>します。共有するのでスレッドは軽く、やり取りも速いのですが、壊れやすくもあります。',
      code: [
        'import threading',
        'hits = 0       # shared, in the heap',
        'lock = threading.Lock()',
        'def worker(n):',
        '    global hits',
        '    local = 0  # private, on this stack',
        '    for _ in range(n):',
        '        local += 1',
        '    with lock: # one thread at a time',
        '        hits += local',
        'ts = [threading.Thread(target=worker,',
        '                       args=(1000,))',
        '      for _ in range(3)]',
        'for t in ts: t.start()',
        'for t in ts: t.join()',
        'print(hits)    # 3000'
      ].join('\n'),
      html:
        svg(L.w('pipe', 'M 382 145 L 428 145', { cls: 'dashed' })) +
        proc('pa', 40, 'プロセス A · pid 501') + proc('pb', 420, 'プロセス B · pid 502') +
        L.i('pl', 250, 276, 'プロセス同士はカーネルを通してのみやり取りします。パイプ、ソケット、ファイルです。', { w: 300, cls: 'tos-note gray' }) +
        L.i('one', 30, 20, '<span class="region-l">1つのプロセス · pid 610 · 3スレッド</span>', { w: 740, h: 330, cls: 'tos-band' }) +
        L.i('cd', 50, 56, '<div class="hd">コード</div><small>worker()</small>', { w: 210, cls: 'card blue' }) +
        L.i('hp', 295, 56, '<div class="hd">ヒープ (共有)</div><div class="field"><i>hits</i><b id="tos-t-hitsv">0</b></div>', { w: 210, cls: 'card blue' }) +
        L.i('lock', 540, 56, '<div class="hd">ロック</div><b id="tos-t-lockv">空き</b>', { w: 210, cls: 'card gray' }) +
        thr(0, 50) + thr(1, 295) + thr(2, 540) +
        L.i('tbl', 60, 40, '<div class="hd">プロセスとスレッドの比較</div><div class="tos-grid3">' +
          '<i></i><b>プロセス</b><b>スレッド</b>' +
          '<i>メモリ</i><span>別々</span><span>共有</span>' +
          '<i>作成 / 切り替え</i><span>重い</span><span>軽い</span>' +
          '<i>1つが落ちると</i><span>他は動き続ける</span><span>全部止まる</span>' +
          '<i>やり取り</i><span>カーネル (パイプ)</span><span>変数 + ロック</span></div>', { w: 680, cls: 'card gray' }) +
        L.i('gil', 60, 296, '標準の CPython では<b>GIL</b>により、Python コードを実行できるのは同時に1スレッドだけです。スレッドは I/O 待ちに向き、CPU を多く使う処理にはプロセスを使います。', { w: 680, cls: 'tos-note amber' }) +
        moral(L, 'スレッドはメモリを共有し、プロセスはしない。共有は少なく、共有するものはロックを。'),
      steps: [
        { code: 'import threading', say: '2つの<b>プロセス</b>は、それぞれ自分のアドレス空間 (コード、ヒープ、スタック) を持ちます。A のバグが B のメモリを書き換えることはできません。',
          run: function (a) { L.paint(a, TWO); set(a, {}); }, wait: 3600 },
        { code: 'import threading', say: 'その安全の代償として、データを共有するにはパイプ、ソケット、ファイルを使い、<b>カーネルを通す</b>必要があります。',
          run: function (a) { L.paint(a, TWO + ' pipe pl'); set(a, {}); a.send(L.id('pas'), L.id('pbs'), 'バイト列'); }, wait: 3600 },
        { code: 'hits = 0', say: '次は<b>3スレッドを持つ1つのプロセス</b>です。同じコードと同じヒープを共有するので、<b>hits</b>は全員から見える1つの変数です。',
          run: function (a) { L.paint(a, ONE); set(a, {}); a.flash(L.id('hp')); }, wait: 3600 },
        { code: 'local = 0', say: '各スレッドは<b>自分のスタック</b>と、自分のレジスタとプログラムカウンタを持ちます。<b>local</b>はそのスタック上にあり、1つのスレッド専用です。',
          run: function (a) { L.paint(a, ONE); set(a, {}); a.flash(L.id('t0') + ' ' + L.id('t1') + ' ' + L.id('t2')); }, wait: 3600 },
        { code: ['for t in ts: t.start()', 'local += 1'], say: '開始すると、各スレッドは専用の変数で<b>1,000</b>まで数えます。他の誰にも見えないので、ロックは不要です。',
          run: function (a) { L.paint(a, ONE); set(a, { local: T_EACH }); }, wait: 3400 },
        { code: ['with lock:', 'hits += local'], say: '共有の<b>hits</b>に足すときは、各スレッドが順番に<b>ロック</b>を取ります。1,000、2,000、そして3,000。',
          run: function (a) {
            L.paint(a, ONE); set(a, { local: T_EACH, hits: T_TOTAL });
            if (a.instant) return;
            set(a, { local: T_EACH, hits: T_EACH, lock: 1 });
            a.later(1000, function () { set(a, { local: T_EACH, hits: 2 * T_EACH, lock: 2 }); });
            a.later(2000, function () { set(a, { local: T_EACH, hits: T_TOTAL, lock: 3 }); });
            a.later(3000, function () { set(a, { local: T_EACH, hits: T_TOTAL }); });
          }, wait: 4000 },
        { code: ['for t in ts: t.join()', 'print(hits)'], say: '<b>join()</b>で3つすべてを待ちます。共有データの更新をすべてロックしたので、結果は毎回ちょうど<b>3,000</b>です。',
          run: function (a) { L.paint(a, ONE); set(a, { local: T_EACH, hits: T_TOTAL }); a.flash(L.id('hitsv')); }, wait: 3400 },
        { code: 'print(hits)', say: '比べると、スレッドは軽くデータを共有しやすい一方、プロセスは分離されているので1つが落ちても他は止まりません。',
          run: function (a) { L.paint(a, 'tbl'); set(a, { local: T_EACH, hits: T_TOTAL }); }, wait: 4000 },
        { code: 'print(hits)', say: 'Python の注意点: 標準の CPython では<b>GIL</b>により、同時に Python コードを実行できるのは1スレッドだけです。スレッドは I/O 中心の処理に効き、CPU を多く使う処理にはプロセスを使います。',
          run: function (a) { L.paint(a, 'tbl gil moral'); set(a, { local: T_EACH, hits: T_TOTAL }); }, wait: 4200 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'os-kernel': {
      facts: [['カーネル', 'OS の中核。特権 CPU モードで動き、ハードウェアを管理する'],
        ['ユーザーモード / カーネルモード', 'CPU の特権レベル。ユーザーコードは特権命令を実行できず、デバイスにも触れられない'],
        ['システムコール', 'カーネルへの制御された入口 (open、read、write、fork、mmap …)'],
        ['ファイルディスクリプタ', '開いたファイル、パイプ、ソケットを示す、プロセスごとの小さな番号']],
      pitfalls: ['write() でディスクに届いたと思い込む。たいていはまずページキャッシュにある。',
        '1バイトや1行ごとにシステムコールを1回呼ぶ。バッファリングすれば何千回もの呼び出しが数回になる。',
        '0、1、2 が使用済みなのを忘れ、最初の新しいディスクリプタが 3 で驚く。'],
      uses: ['遅いプログラムを strace (Linux) で追跡し、どのシステムコールをどれだけの時間かけて呼んでいるかを見る。',
        'コンテナがホストのカーネルを共有する理由を説明する。コンテナは別のカーネルではなくプロセスである。'],
      interview: [{ q: 'プログラムが read() を呼ぶと何が起きますか?', a: 'C ライブラリがシステムコールを発行し、CPU がカーネルモードにトラップします。カーネルはディスクリプタを確認し、ページキャッシュからデータをコピーし (またはディスク I/O を始めて呼び出し元をブロックし)、バイト数を持ってユーザーモードに戻ります。' },
        { q: 'ユーザープログラムがハードウェアに直接アクセスできないのはなぜですか?', a: '分離と安全のためです。カーネルが権限を守らせ、デバイスを公平に共有します。CPU はユーザーモードでの特権命令を止めます。' }]
    },
    'os-process': {
      facts: [['PCB', 'プロセス制御ブロック: id、状態、保存したレジスタ、メモリマップ、開いたファイル、スケジューリング情報'],
        ['コンテキストスイッチ', 'あるタスクの CPU 状態を保存し、別のタスクの状態を読み込むこと'],
        ['プリエンプション', 'タイマー割り込みでカーネルが CPU を取り上げるので、どのプロセスも CPU を独占できない'],
        ['ゾンビ', '終了したが、親がまだ終了コードを回収していないプロセス']],
      pitfalls: ['待機 (I/O が必要) と実行可能 (CPU だけが必要) を混同する。',
        '親が wait() を呼ばず、ゾンビがプロセス表を埋めてしまう。',
        'ロードアベレージが高い = 「CPU が忙しい」と読む。Linux では割り込み不可の I/O 待ちのタスクも数える。'],
      uses: ['ps の STAT 列を読む (R 実行中/実行可能、S スリープ、D 割り込み不可、Z ゾンビ)。',
        '「固まった」サービスを、スレッドが動いているか I/O でブロックされているかを見て診断する。'],
      interview: [{ q: '起こされたプロセスが実行中ではなく実行可能に移るのはなぜですか?', a: 'CPU は別のタスクで忙しいかもしれません。次に誰が動くかはスケジューラが決めるので、起こされたプロセスは実行可能キューに並びます。' },
        { q: 'ゾンビプロセスとは何ですか?', a: '終了したものの、親がまだ wait() で終了ステータスを読んでいないプロセスです。小さなエントリだけが残ります。' }]
    },
    'os-threads': {
      facts: [['スレッド', '自分のスタック、レジスタ、プログラムカウンタを持つ実行の流れ'],
        ['共有するもの', '1つのプロセスのスレッドは、コード、ヒープ、グローバル変数、開いたファイルを共有する'],
        ['GIL', 'CPython のグローバルインタプリタロック: 同時に Python バイトコードを実行するのは1スレッドだけ (標準ビルド)'],
        ['multiprocessing', '処理を別々のプロセスで動かして複数コアを使う Python のモジュール']],
      pitfalls: ['ロックなしでスレッドから共有データを更新する。',
        '標準の CPython で、CPU 中心の Python スレッドがすべてのコアを使うと期待する。',
        'リクエストごとに上限なくスレッドを作る。プールを使う。'],
      uses: ['遅いネットワーククライアントを多数、スレッドプールでさばく Web サーバー。',
        'CPU を多く使う画像処理を、コアごとに1つのプロセスに分ける。'],
      interview: [{ q: 'スレッドではなくプロセスを選ぶのはどんなときですか?', a: '分離が必要なとき (1つが落ちても残りを止めない)、GIL のもとで CPU を並列に使いたいとき、権限を分けたいときです。タスクが大量のデータを共有し、主に I/O を待つならスレッドが向いています。' },
        { q: '1つのプロセスのスレッド同士で共有しないものは何ですか?', a: 'スタック、レジスタ、プログラムカウンタ (そしてスレッドローカルストレージ) です。' }]
    }
  });
})();
