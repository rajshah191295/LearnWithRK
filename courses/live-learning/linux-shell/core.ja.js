/* Linux & Shell track: Foundations (level 'core'): the file tree and paths, copy/move/remove, viewing files and globbing.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * People, companies, hosts and figures are fictional examples (PaperKite, user aiko, host web-01).
 * Terminal text and file names sit under `code:` keys so the translator leaves them as they are.
 * Numbers on stage come from fixed data below; a check throws if they drift.
 * Every step paints its full end state, so a jump lands on the same picture as playback.
 * CSS: core.css (every class and id starts with lxa-). */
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
    return I(id, x, y, '<div class="lxa-th"><i></i><i></i><i></i><span id="' + id + 'h"></span></div><div class="lxa-tb" id="' + id + 'b"></div>', { w: w, h: h, cls: 'lxa-term hidden' });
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
      out += '<div class="lxa-' + c + ((hi || []).indexOf(k) >= 0 ? ' lxa-hl' : '') + ((ok || []).indexOf(k) >= 0 ? ' lxa-ok' : '') + '">' + (esc(t) || ' ') + '</div>';
    }
    a.show(id);
    a.text(id + 'h', esc(title));
    a.text(id + 'b', out);
  };
  var noteBox = function (id, x, y, w, h) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, h: h, cls: 'lxa-note hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  /* show exactly `shown` among `all` (both space-separated or arrays) */
  var paint = function (a, all, shown) {
    var on = [].concat(shown).join(' ').split(' ').filter(Boolean);
    var off = [].concat(all).join(' ').split(' ').filter(function (id) { return id && on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var S = [];

  /* ======================= 1. The file tree & paths ======================= */
  /* key, label, x, y, w, parent */
  var FT = { code: [
    ['root', '/', 532, 22, 54, null],
    ['bin', 'bin', 408, 86, 54, 'root'], ['etc', 'etc', 470, 86, 54, 'root'], ['home', 'home', 532, 86, 54, 'root'],
    ['tmp', 'tmp', 594, 86, 54, 'root'], ['usr', 'usr', 656, 86, 54, 'root'], ['var', 'var', 718, 86, 54, 'root'],
    ['aiko', 'aiko', 490, 150, 60, 'home'], ['ken', 'ken', 574, 150, 54, 'home'], ['log', 'log', 718, 150, 54, 'var'],
    ['projects', 'projects', 412, 214, 82, 'aiko'], ['bashrc', '.bashrc', 500, 214, 76, 'aiko'], ['ssh', '.ssh', 582, 214, 56, 'aiko'],
    ['nginx', 'nginx', 712, 214, 66, 'log']
  ] };
  var FT_N = FT.code;
  var FT_TOP = ['bin', 'etc', 'home', 'tmp', 'usr', 'var'];
  var FT_JOB = ['コマンド', '設定', 'ユーザー', '一時', 'プログラム', 'ログ、データ'];
  var FT_TERM = { code: [
    '$ ls /', 'bin  etc  home  tmp  usr  var',
    '$ pwd', '/home/aiko',
    '$ ls /var/log/nginx', 'access.log  error.log',
    '$ cd projects', '$ pwd', '/home/aiko/projects',
    '$ cd ../../ken', '$ pwd', '/home/ken',
    '$ cd ~', '$ pwd', '/home/aiko',
    '$ ls -a', '.  ..  .bashrc  .ssh  projects'
  ] };
  var FT_TITLE = { code: ['aiko@web-01:~', 'aiko@web-01:~/projects', 'aiko@web-01:/home/ken'] };
  var FT_TRAIL = { code: ['projects', '..', 'aiko', '..', 'home', 'ken'] };
  /* resolve a path the way the shell does: start at / or at cwd, then walk each part */
  var resolve = function (cwd, p) {
    var parts = (p.charAt(0) === '/' ? [] : cwd.split('/').filter(Boolean));
    p.split('/').forEach(function (s) {
      if (!s || s === '.') return;
      if (s === '..') parts.pop(); else parts.push(s);
    });
    return '/' + parts.join('/');
  };
  var ftNode = function (k) { return FT_N.filter(function (n) { return n[0] === k; })[0]; };
  if (resolve('/home/aiko/projects', '../../ken') !== '/home/ken' || resolve('/home/aiko', 'projects') !== '/home/aiko/projects' ||
    resolve('/home/ken', '/var/log/nginx') !== '/var/log/nginx' || FT_TERM.code[1].split(/\s+/).join() !== FT_TOP.join() ||
    FT_TOP.length !== FT_JOB.length || '/var/log/nginx'.split('/').length - 1 !== 3) throw new Error('file-tree: data');
  var ftId = function (k) { return 'lxa-ft-n-' + k; };
  var ftW = function (k) { return 'lxa-ft-w-' + k; };
  var FT_BASE = ['root'].concat(FT_TOP);
  var FT_L2 = ['aiko', 'ken', 'log', 'projects', 'nginx'];
  var FT_DOT = ['bashrc', 'ssh'];
  var ftAll = FT_N.map(function (n) { return ftId(n[0]); }).concat(FT_TOP.map(function (k, i) { return 'lxa-ft-j' + i; }),
    ['lxa-ft-term', 'lxa-ft-you', 'lxa-ft-trail', 'lxa-ft-note', 'lxa-ft-moral']);
  var ftWires = FT_N.filter(function (n) { return n[5]; }).map(function (n) { return ftW(n[0]); });
  /* show the nodes in `keys` and the wires into them; mark the path `on` (keys) with a class */
  var ftTree = function (a, keys, on, cls) {
    FT_N.forEach(function (n) {
      var vis = keys.indexOf(n[0]) >= 0;
      if (n[5]) { if (vis) a.draw(ftW(n[0])); else a.rm(ftW(n[0]), 'drawn'); a.rm(ftW(n[0]), 'lxa-on lxa-warm'); }
      tone(a, ftId(n[0]), FT_DOT.indexOf(n[0]) >= 0 ? 'amber' : n[0] === 'root' ? 'purple' : 'gray');
      a.rm(ftId(n[0]), 'glow');
    });
    (on || []).forEach(function (k) {
      tone(a, ftId(k), cls === 'lxa-warm' ? 'amber' : 'green');
      if (ftNode(k)[5] && on.indexOf(ftNode(k)[5]) >= 0) a.add(ftW(k), cls || 'lxa-on');
    });
  };
  var ftYou = function (a, k) {
    var n = ftNode(k);
    a.show('lxa-ft-you');
    a.move('lxa-ft-you', n[2] + n[4] - 14, n[3] - 13);
    a.add(ftId(k), 'glow');
  };
  var FT_HTML = svg(FT_N.filter(function (n) { return n[5]; }).map(function (n) {
    var p = ftNode(n[5]);
    return wire(ftW(n[0]), 'M ' + (p[2] + p[4] / 2) + ' ' + (p[3] + 28) + ' L ' + (n[2] + n[4] / 2) + ' ' + n[3], { marker: 'none' });
  }).join('')) +
    FT_N.map(function (n) { return I(ftId(n[0]), n[2], n[3], esc(n[1]), { w: n[4], cls: 'lxa-node gray hidden' }); }).join('') +
    FT_TOP.map(function (k, i) { var n = ftNode(k); return I('lxa-ft-j' + i, n[2] - 4, n[3] + 32, FT_JOB[i], { w: n[4] + 8, cls: 'lxa-job hidden' }); }).join('') +
    I('lxa-ft-you', 0, 0, '現在地', { cls: 'lxa-you hidden' }) +
    I('lxa-ft-trail', 408, 268, '<div class="lxa-chips">' + FT_TRAIL.code.map(function (t, i) {
      return '<span class="chip ' + (t === '..' ? 'amber' : 'gray') + '" id="lxa-ft-t' + i + '">' + esc(t) + '</span>';
    }).join('<span class="lxa-arrow">→</span>') + '</div>', { w: 372, cls: 'hidden' }) +
    term('lxa-ft-term', 20, 16, 370, 300) +
    noteBox('lxa-ft-note', 20, 328, 760, 58) +
    moral('lxa-ft-moral', '絶対パスは / から、相対パスは今いる場所から始まる');
  var ftT = function (a, n, t, hi) { termShow(a, 'lxa-ft-term', FT_TITLE.code[t], FT_TERM.code, n, 15, hi); };

  S.push({
    level: 'core', id: 'file-tree', title: 'ファイルツリーとパス', pillar: '移動', file: 'paths.sh',
    tag: 'Linux はすべてを <b>/</b> から始まる<b>1 本のツリー</b>にまとめています。パスはそのツリーの道順です。ルートからの<b>絶対</b>パスと、今いる場所からの<b>相対</b>パスがあります。',
    code: [
      '# Where am I, and what is around me?',
      '$ ls /',
      '# bin  etc  home  tmp  usr  var',
      '$ pwd',
      '# /home/aiko',
      '$ ls /var/log/nginx      # absolute: starts at /',
      '# access.log  error.log',
      '$ cd projects            # relative: starts here',
      '$ pwd',
      '# /home/aiko/projects',
      '$ cd ../../ken           # up, up, then down',
      '$ pwd',
      '# /home/ken',
      '$ cd ~                   # ~ is your home',
      '$ cd -                   # back to the last folder',
      '$ ls -a ~',
      '# .  ..  .bashrc  .ssh  projects'
    ].join('\n'),
    html: FT_HTML,
    steps: [
      { line: [1, 2], say: 'Linux にはフォルダーの<b>ツリーが 1 本</b>だけあります。<b>/</b> と書く<b>ルート</b>から始まり、すべてのファイルとディスクがその下のどこかにぶら下がっています。', run: function (a) {
        paint(a, ftAll, FT_BASE.map(ftId).concat('lxa-ft-term'));
        ftTree(a, FT_BASE);
        ftT(a, 2, 0);
      }, wait: 3200 },
      { line: [2], say: 'トップのフォルダーにはそれぞれ役割があります。<b>/etc</b> は設定、<b>/home</b> はユーザーごとのフォルダー、<b>/var</b> はログのように変化するものを置きます。', run: function (a) {
        paint(a, ftAll, FT_BASE.map(ftId).concat(FT_TOP.map(function (k, i) { return 'lxa-ft-j' + i; }), 'lxa-ft-term', 'lxa-ft-note'));
        ftTree(a, FT_BASE);
        ftT(a, 2, 0);
        note(a, 'lxa-ft-note', 'blue', '<code>/etc</code> 設定ファイル · <code>/home</code> ユーザー · <code>/var</code> ログ、キャッシュ、データ · <code>/usr</code> インストールされたプログラム · <code>/tmp</code> 一時領域（再起動で消えることが多い） · <code>/bin</code> 基本コマンド');
      }, wait: 3600 },
      { line: [3, 4], say: 'あなたは常にどこか 1 つのフォルダー、<b>作業ディレクトリ</b>にいます。<b>pwd</b> がそれを表示します。最初はホームフォルダー <b>/home/aiko</b> にいて、これは <b>~</b> とも書きます。', run: function (a) {
        paint(a, ftAll, FT_BASE.concat(FT_L2).map(ftId).concat('lxa-ft-term'));
        ftTree(a, FT_BASE.concat(FT_L2));
        ftYou(a, 'aiko');
        ftT(a, 4, 0, [3]);
      }, wait: 3400 },
      { line: [5, 6], say: '<b>絶対パス</b>は <b>/</b> で始まり、ルートから下へたどります：/ → var → log → nginx。どこにいても同じ場所を指します。', run: function (a) {
        paint(a, ftAll, FT_BASE.concat(FT_L2).map(ftId).concat('lxa-ft-term', 'lxa-ft-you'));
        ftTree(a, FT_BASE.concat(FT_L2), ['root', 'var', 'log', 'nginx']);
        ftYou(a, 'aiko');
        ftT(a, 6, 0, [4]);
      }, wait: 3400 },
      { line: [7, 8, 9], say: '<b>相対パス</b>は先頭にスラッシュがなく、今いる場所から始まります。~ にいれば、<b>projects</b> は /home/aiko/projects を指します。', run: function (a) {
        paint(a, ftAll, FT_BASE.concat(FT_L2).map(ftId).concat('lxa-ft-term', 'lxa-ft-you'));
        ftTree(a, FT_BASE.concat(FT_L2), ['aiko', 'projects']);
        ftYou(a, 'projects');
        ftT(a, 9, 1, [6, 8]);
      }, wait: 3400 },
      { line: [10, 11, 12], say: '<b>..</b> は「1 つ上のフォルダー」という意味です。シェルは ../../ken を 1 区切りずつ読みます：aiko へ上がり、home へ上がり、ken へ下ります。', run: function (a) {
        paint(a, ftAll, FT_BASE.concat(FT_L2).map(ftId).concat('lxa-ft-term', 'lxa-ft-you', 'lxa-ft-trail'));
        ftTree(a, FT_BASE.concat(FT_L2), ['projects', 'aiko', 'home', 'ken'], 'lxa-warm');
        ftT(a, 12, 2, [9, 11]);
        if (a.instant) { ftYou(a, 'ken'); return; }
        ftYou(a, 'projects');
        a.later(500, function () { a.move('lxa-ft-you', ftNode('aiko')[2] + ftNode('aiko')[4] - 14, ftNode('aiko')[3] - 13); });
        a.later(1100, function () { a.move('lxa-ft-you', ftNode('home')[2] + ftNode('home')[4] - 14, ftNode('home')[3] - 13); });
        a.later(1700, function () { a.rm(ftId('projects'), 'glow'); ftYou(a, 'ken'); });
      }, wait: 3800 },
      { line: [13, 14], say: '短い書き方で入力が減ります：<b>~</b> はホーム、<b>.</b> は今のフォルダー、<b>..</b> は親フォルダー、<b>cd -</b> は直前のフォルダーに戻ります。', run: function (a) {
        paint(a, ftAll, FT_BASE.concat(FT_L2).map(ftId).concat('lxa-ft-term', 'lxa-ft-you', 'lxa-ft-note'));
        ftTree(a, FT_BASE.concat(FT_L2));
        ftYou(a, 'aiko');
        ftT(a, 15, 0, [12, 14]);
        note(a, 'lxa-ft-note', 'green', '<code>~</code> = ホーム（/home/aiko） · <code>.</code> = 今のフォルダー · <code>..</code> = 1 つ上のフォルダー · <code>cd -</code> = 直前にいたフォルダー · <code>cd</code> だけ = ホームへ戻る');
      }, wait: 3600 },
      { line: [15, 16], say: 'ドットで始まる名前は<b>隠しファイル</b>です。<b>ls -a</b> で表示されます。シェルの設定（.bashrc）や SSH 鍵（.ssh）はここにあります。', run: function (a) {
        var keys = FT_BASE.concat(FT_L2, FT_DOT);
        paint(a, ftAll, keys.map(ftId).concat('lxa-ft-term', 'lxa-ft-you'));
        ftTree(a, keys);
        ftYou(a, 'aiko');
        a.add(FT_DOT.map(ftId), 'glow');
        ftT(a, 17, 0, [16]);
      }, wait: 3400 },
      { line: [5, 7, 10], say: '「ここ」が変わりうるスクリプトや設定では絶対パスを使い、手で入力するときは相対パスで手間を省きましょう。', run: function (a) {
        var keys = FT_BASE.concat(FT_L2, FT_DOT);
        paint(a, ftAll, keys.map(ftId).concat('lxa-ft-term', 'lxa-ft-you', 'lxa-ft-moral'));
        ftTree(a, keys);
        ftYou(a, 'aiko');
        ftT(a, 17, 0);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Copy, move, remove ======================= */
  /* name, kind (f = file, d = folder), size in bytes */
  var MF = { code: [['index.html', 'f', 4096], ['style.css', 'f', 1830], ['logo.png', 'f', 20480], ['notes.txt', 'f', 512],
    ['assets/', 'd', 0], ['a.tmp', 'f', 0], ['b.tmp', 'f', 0]] };
  var MF_F = MF.code;
  var MF_IN_ASSETS = 3;
  var MF_TERM = { code: [
    '$ ls -l index.html',
    '-rw-r--r-- 1 aiko aiko 4096 Dec  2 09:14 index.html',
    '$ mkdir -p backup/2026-12',
    '$ cp index.html backup/2026-12/',
    '$ cp -r assets backup/2026-12/',
    '$ mv notes.txt todo.txt',
    '$ mv todo.txt backup/2026-12/',
    '$ rm logo.png',
    '$ ls *.tmp',
    'a.tmp  b.tmp',
    '$ rm -i *.tmp',
    "rm: remove regular empty file 'a.tmp'? y",
    "rm: remove regular empty file 'b.tmp'? y"
  ] };
  var MF_COLS = { code: ['-rw-r--r--', '1', 'aiko', 'aiko', '4096', 'Dec  2 09:14', 'index.html'] };
  var MF_COLN = ['種類 + 権限', 'リンク数', '所有者', 'グループ', 'バイト', 'last changed', '名前'];
  /* replay the operations on plain lists and check where everything ends up */
  (function () {
    var site = MF_F.map(function (f) { return f[0]; }), back = [];
    back.push('index.html'); back.push('assets/');
    site[site.indexOf('notes.txt')] = 'todo.txt';
    site.splice(site.indexOf('todo.txt'), 1); back.push('todo.txt');
    site.splice(site.indexOf('logo.png'), 1);
    site = site.filter(function (n) { return !/\.tmp$/.test(n); });
    if (site.join() !== 'index.html,style.css,assets/' || back.join() !== 'index.html,assets/,todo.txt' ||
      MF_COLS.code.join(' ') !== MF_TERM.code[1] ||
      MF_COLS.code.length !== MF_COLN.length || +MF_COLS.code[4] !== MF_F[0][2]) throw new Error('move-files: data');
  })();
  var MF_SLOT = function (k) { return [420 + (k % 4) * 90, 46 + Math.floor(k / 4) * 54]; };
  var MF_BSLOT = function (k) { return [420 + k * 120, 228]; };
  var mfCard = function (k) { return 'lxa-mf-f' + k; };
  var mfAll = MF_F.map(function (f, k) { return mfCard(k); }).concat(['lxa-mf-site', 'lxa-mf-back', 'lxa-mf-c0', 'lxa-mf-c1', 'lxa-mf-term', 'lxa-mf-cols', 'lxa-mf-note', 'lxa-mf-moral']);
  var mfLabel = function (k, name) {
    var f = MF_F[k];
    return '<b>' + esc(name || f[0]) + '</b><small>' + (f[1] === 'd' ? '{n} ファイル'.replace('{n}', MF_IN_ASSETS) : comma(f[2]) + ' B') + '</small>';
  };
  var MF_HTML =
    I('lxa-mf-site', 408, 14, '<span class="lxa-lbl">~/site</span>', { w: 372, h: 160, cls: 'lxa-dir hidden' }) +
    I('lxa-mf-back', 408, 196, '<span class="lxa-lbl">~/site/backup/2026-12</span>', { w: 372, h: 112, cls: 'lxa-dir hidden' }) +
    MF_F.map(function (f, k) { var s = MF_SLOT(k); return I(mfCard(k), s[0], s[1], mfLabel(k), { w: 84, cls: 'lxa-file ' + (f[1] === 'd' ? 'blue' : 'gray') + ' hidden' }); }).join('') +
    I('lxa-mf-c0', MF_BSLOT(0)[0], MF_BSLOT(0)[1], mfLabel(0), { w: 84, cls: 'lxa-file green hidden' }) +
    I('lxa-mf-c1', MF_BSLOT(1)[0], MF_BSLOT(1)[1], mfLabel(4), { w: 84, cls: 'lxa-file green hidden' }) +
    term('lxa-mf-term', 20, 16, 370, 300) +
    I('lxa-mf-cols', 20, 326, '<div class="lxa-cols">' + MF_COLS.code.map(function (c, i) {
      return '<span><code>' + esc(c) + '</code><i>' + MF_COLN[i] + '</i></span>';
    }).join('') + '</div>', { w: 760, cls: 'lxa-note blue hidden' }) +
    noteBox('lxa-mf-note', 20, 328, 760, 58) +
    moral('lxa-mf-moral', 'cp はコピー、mv は名前変更か移動、rm は取り消せない。消す前に確認しよう');
  var mfT = function (a, n, hi, ok) { termShow(a, 'lxa-mf-term', 'aiko@web-01:~/site', MF_TERM.code, n, 15, hi, ok); };
  /* put every card where it belongs after `stage` operations (0 = start) */
  var mfCards = function (a, st) {
    var vis = ['lxa-mf-site'];
    MF_F.forEach(function (f, k) {
      var s = MF_SLOT(k), gone = (k === 2 && st >= 6) || (f[0].slice(-4) === '.tmp' && st >= 8);
      if (k === 3 && st >= 5) s = MF_BSLOT(2);
      a.move(mfCard(k), s[0], s[1]);
      a.text(mfCard(k), mfLabel(k, k === 3 && st >= 4 ? 'todo.txt' : null));
      tone(a, mfCard(k), f[1] === 'd' ? 'blue' : k === 3 && st >= 4 ? 'purple' : 'gray');
      a.rm(mfCard(k), 'glow');
      if (!gone) vis.push(mfCard(k));
    });
    if (st >= 1) vis.push('lxa-mf-back');
    if (st >= 2) vis.push('lxa-mf-c0');
    if (st >= 3) vis.push('lxa-mf-c1');
    return vis;
  };

  S.push({
    level: 'core', id: 'move-files', title: 'コピー・移動・削除', pillar: 'ファイル', file: 'files.sh',
    tag: '<b>cp</b> は 2 つ目のコピーを作り、<b>mv</b> は同じファイルの名前を変えるか移動し、<b>rm</b> は取り消しなしで削除します。何かを変える前に <b>ls</b> で確認しましょう。',
    code: [
      '# Tidy up the website folder',
      '$ ls -l index.html',
      '# -rw-r--r-- 1 aiko aiko 4096 Dec  2 09:14 index.html',
      '$ mkdir -p backup/2026-12     # -p: make parents too',
      '$ cp index.html backup/2026-12/',
      '$ cp -r assets backup/2026-12/   # -r: whole folder',
      '$ mv notes.txt todo.txt        # rename',
      '$ mv todo.txt backup/2026-12/  # move',
      '$ rm logo.png                  # gone, no bin',
      '$ ls *.tmp                     # look first',
      '# a.tmp  b.tmp',
      '$ rm -i *.tmp                  # ask each time'
    ].join('\n'),
    html: MF_HTML,
    steps: [
      { line: [1, 2], say: 'まず見ることから。<b>ls -l</b> は 1 ファイル 1 行で、種類と権限、所有者、バイト数、最終更新日時、名前を表示します。', run: function (a) {
        paint(a, mfAll, mfCards(a, 0).concat('lxa-mf-term', 'lxa-mf-cols'));
        mfT(a, 2, [1]);
        a.add(mfCard(0), 'glow');
      }, wait: 3600 },
      { line: [3], say: '<b>mkdir -p</b> はフォルダーを作り、途中の足りない親フォルダーも作ります。成功しても何も表示せず、2 回実行しても安全です。', run: function (a) {
        paint(a, mfAll, mfCards(a, 1).concat('lxa-mf-term', 'lxa-mf-note'));
        mfT(a, 3, [2]);
        note(a, 'lxa-mf-note', 'gray', 'ほとんどのコマンドは成功すると<b>何も</b>表示しません。沈黙は成功の意味で、問題があるときだけ知らせてくれます。');
      }, wait: 3200 },
      { line: [4], say: '<b>cp</b> は独立した 2 つ目のコピーを作ります。元のファイルはそのまま残り、片方を変えてももう片方は変わりません。', run: function (a) {
        paint(a, mfAll, mfCards(a, 2).concat('lxa-mf-term'));
        a.hide('lxa-mf-c0');
        a.spawn('lxa-mf-c0', mfCard(0));
        mfT(a, 4, [3]);
      }, wait: 3200 },
      { line: [5], say: 'フォルダーには <b>cp -r</b>（再帰）が必要です。フォルダーと中身をすべてコピーします。ここでは ' + MF_IN_ASSETS + ' ファイルです。-r がないと cp は拒否します。', run: function (a) {
        paint(a, mfAll, mfCards(a, 3).concat('lxa-mf-term'));
        a.hide('lxa-mf-c1');
        a.spawn('lxa-mf-c1', mfCard(4));
        mfT(a, 5, [4]);
      }, wait: 3200 },
      { line: [6], say: '<b>mv</b> は名前を変えます。同じファイル、同じ中身で、新しい名前です。Linux には 1 ファイル用の別の rename コマンドはなく、mv がその役目です。', run: function (a) {
        paint(a, mfAll, mfCards(a, 4).concat('lxa-mf-term'));
        a.add(mfCard(3), 'glow');
        mfT(a, 6, [5]);
      }, wait: 3200 },
      { line: [7], say: '<b>mv</b> でフォルダーの中へ送るとファイルが移動します。同じディスク上なら一瞬です。動くのは名前だけで、データは動かないからです。', run: function (a) {
        paint(a, mfAll, mfCards(a, 5).concat('lxa-mf-term'));
        a.add(mfCard(3), 'glow');
        mfT(a, 7, [6]);
      }, wait: 3200 },
      { line: [8], say: '<b>rm</b> はすぐに削除します。ごみ箱も「本当に削除しますか？」の確認もありません。logo.png はただ消えます。', run: function (a) {
        paint(a, mfAll, mfCards(a, 5).concat('lxa-mf-term', 'lxa-mf-note'));
        tone(a, mfCard(2), 'red');
        a.later(700, function () { a.hide(mfCard(2)); });
        mfT(a, 8, [7]);
        note(a, 'lxa-mf-note', 'red', '<b>rm -r</b> はフォルダーのツリーごと削除し、<b>-f</b> は決して確認しません。復元にはバックアップが必要なので、バックアップを取り、ゆっくり入力しましょう。');
      }, wait: 3400 },
      { line: [9, 10, 11], say: 'パターンで削除する前に<b>まず確認</b>：ls *.tmp で rm *.tmp が対象にするファイルがそのまま見えます。<b>rm -i</b> は 1 ファイルずつ確認します。', run: function (a) {
        paint(a, mfAll, mfCards(a, 7).concat('lxa-mf-term', 'lxa-mf-note'));
        a.add([mfCard(5), mfCard(6)], 'glow');
        tone(a, [mfCard(5), mfCard(6)], 'amber');
        mfT(a, 10, [8, 9]);
        a.later(1500, function () { mfT(a, 13, [11, 12]); paint(a, mfAll, mfCards(a, 8).concat('lxa-mf-term', 'lxa-mf-note')); });
        note(a, 'lxa-mf-note', 'amber', '習慣：<b>rm</b> の代わりに <b>ls</b>（または <b>echo</b>）でコマンドを実行し、一覧を読んでから ↑ キーで呼び戻して単語を差し替えます。');
      }, wait: 3800 },
      { line: [4, 6, 8], say: '2 つ欲しいならコピー、新しい場所に 1 つならば移動、削除は確認してからだけ。', run: function (a) {
        paint(a, mfAll, mfCards(a, 8).concat('lxa-mf-term', 'lxa-mf-moral'));
        mfT(a, 13);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Viewing files & globbing ======================= */
  var VG = { code: ['access.log', 'app-1.log', 'app-10.log', 'app-2.log', 'backup.tar.gz', 'error.log', 'notes.txt', 'report.csv'] };
  var VG_F = VG.code;
  var VG_LINES = 48213, VG_NEW = 3, VG_SHOW = 3;
  /* a tiny glob matcher: * = any run, ? = one character, [..] = one of a set (as the shell does, sorted names) */
  var glob = function (pat) {
    var re = new RegExp('^' + pat.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]') + '$');
    return VG_F.filter(function (f) { return re.test(f); });
  };
  var VG_PAT = { code: ['*.log', 'app-?.log', '*[0-9].log', '*.bak'] };
  var VG_M = VG_PAT.code.map(glob);
  if (VG_M.map(function (m) { return m.length; }).join() !== '5,2,3,0' || VG_M[1].join() !== 'app-1.log,app-2.log' ||
    VG_M[2].join() !== 'app-1.log,app-10.log,app-2.log' || VG_F.slice().sort().join() !== VG_F.join() || VG_LINES + VG_NEW !== 48216) throw new Error('view-glob: data');
  var VG_TERM = { code: [
    '$ cat notes.txt', 'deploy v2.3 on Friday', 'renew the TLS certificate', 'ask Ken about backups',
    '$ wc -l access.log', '48213 access.log', '$ less access.log', '# space = next page, /word = search, q = quit',
    '$ head -n 3 access.log', '00:00:02 GET /         200', '00:00:05 GET /login    200', '00:00:09 GET /pricing  200',
    '$ tail -n 3 access.log', '09:41:50 GET /api/me   200', '09:41:52 POST /cart    201', '09:41:57 GET /logo.png 304',
    '$ tail -f access.log', '09:42:03 GET /         200', '09:42:04 GET /docs     200', '09:42:08 POST /login   302',
    '$ ls *.log', 'access.log  app-1.log  app-10.log  app-2.log  error.log',
    '$ ls app-?.log', 'app-1.log  app-2.log',
    '$ ls *[0-9].log', 'app-1.log  app-10.log  app-2.log',
    '$ echo "*.log"', '*.log',
    '$ ls *.bak', "! ls: cannot access '*.bak': No such file or directory"
  ] };
  var VG_EXP = { code: ['ls *.log', 'ls access.log app-1.log app-10.log app-2.log error.log', 'ls app-?.log', 'ls app-1.log app-2.log',
    'ls *[0-9].log', 'ls app-1.log app-10.log app-2.log', 'ls *.bak', "ls '*.bak'"] };
  if (VG_EXP.code[1] !== 'ls ' + VG_M[0].join(' ') || VG_EXP.code[3] !== 'ls ' + VG_M[1].join(' ') || VG_EXP.code[5] !== 'ls ' + VG_M[2].join(' ') ||
    VG_TERM.code[21] !== VG_M[0].join('  ')) throw new Error('view-glob: expansion');
  var vgF = function (k) { return 'lxa-vg-f' + k; };
  var vgAll = VG_F.map(function (f, k) { return vgF(k); }).concat(['lxa-vg-bar', 'lxa-vg-head', 'lxa-vg-tail', 'lxa-vg-win', 'lxa-vg-new', 'lxa-vg-l1', 'lxa-vg-l2',
    'lxa-vg-exp', 'lxa-vg-term', 'lxa-vg-note', 'lxa-vg-moral', 'lxa-vg-flbl']);
  var VG_HTML =
    I('lxa-vg-flbl', 420, 16, '<span class="lxa-lbl">access.log</span>', { cls: 'hidden' }) +
    I('lxa-vg-bar', 420, 40, '', { w: 110, h: 260, cls: 'lxa-file-bar hidden' }) +
    I('lxa-vg-head', 420, 40, 'head', { w: 110, h: 34, cls: 'lxa-seg green hidden' }) +
    I('lxa-vg-win', 420, 120, 'less', { w: 110, h: 58, cls: 'lxa-seg purple hidden' }) +
    I('lxa-vg-tail', 420, 266, 'tail', { w: 110, h: 34, cls: 'lxa-seg blue hidden' }) +
    I('lxa-vg-new', 420, 304, '+' + VG_NEW, { w: 110, h: 24, cls: 'lxa-seg amber hidden' }) +
    I('lxa-vg-l1', 544, 44, '<span id="lxa-vg-l1t">' + '{n} 行目'.replace('{n}', 1) + '</span>', { w: 230, cls: 'lxa-side hidden' }) +
    I('lxa-vg-l2', 544, 270, '<span id="lxa-vg-l2t"></span>', { w: 230, cls: 'lxa-side hidden' }) +
    VG_F.map(function (f, k) { return I(vgF(k), 412 + (k % 2) * 186, 16 + Math.floor(k / 2) * 44, esc(f), { w: 176, cls: 'lxa-node gray hidden' }); }).join('') +
    I('lxa-vg-exp', 408, 200, '<div class="lxa-lbl" id="lxa-vg-exh">入力した内容 → コマンドが受け取る内容</div><div class="lxa-exp"><code id="lxa-vg-e0"></code><span class="lxa-arrow">↓ シェル</span><code id="lxa-vg-e1"></code></div>', { w: 372, cls: 'lxa-note purple hidden' }) +
    term('lxa-vg-term', 20, 16, 370, 300) +
    noteBox('lxa-vg-note', 20, 328, 760, 58) +
    moral('lxa-vg-moral', 'グロブはコマンドの実行前にシェルが展開する。echo や ls で先に確かめよう');
  var vgT = function (a, n, hi, ok) { termShow(a, 'lxa-vg-term', 'aiko@web-01:~/logs', VG_TERM.code, n, 15, hi, ok); };
  var vgBar = function (a, parts, newLines) {
    var vis = ['lxa-vg-flbl', 'lxa-vg-bar', 'lxa-vg-l1', 'lxa-vg-l2'].concat(parts);
    a.text('lxa-vg-l2t', '{n} 行目'.replace('{n}', comma(VG_LINES + (newLines || 0))));
    return vis;
  };
  var vgGrid = function (a, m) {
    VG_F.forEach(function (f, k) {
      var hit = m && m.indexOf(f) >= 0;
      tone(a, vgF(k), hit ? 'green' : 'gray');
      if (m && !hit) a.add(vgF(k), 'dim'); else a.rm(vgF(k), 'dim');
    });
    return VG_F.map(function (f, k) { return vgF(k); });
  };
  var vgExp = function (a, p) { a.text('lxa-vg-e0', esc(VG_EXP.code[2 * p])); a.text('lxa-vg-e1', esc(VG_EXP.code[2 * p + 1])); };

  S.push({
    level: 'core', id: 'view-glob', title: 'ファイルの表示とグロブ', pillar: 'ファイル', file: 'view.sh',
    tag: '小さなファイルは <b>cat</b> で、大きなファイルは <b>less</b>、<b>head</b>、<b>tail</b> で読みます。たくさんのファイルは<b>グロブ</b>でまとめて指定でき、シェルがコマンドの<b>前に</b>展開します。',
    code: [
      '$ cat notes.txt          # whole file',
      '$ wc -l access.log       # how big first?',
      '# 48213 access.log',
      '$ less access.log        # page by page',
      '$ head -n 3 access.log   # first lines',
      '$ tail -n 3 access.log   # last lines',
      '$ tail -f access.log     # follow live',
      '$ ls *.log               # * = any characters',
      '$ ls app-?.log           # ? = exactly one',
      '$ ls *[0-9].log          # [ ] = one of a set',
      '$ echo "*.log"           # quotes: no expansion',
      '# *.log',
      '$ ls *.bak               # no match',
      "# ls: cannot access '*.bak': No such file or directory"
    ].join('\n'),
    html: VG_HTML,
    steps: [
      { line: [0], say: '<b>cat</b> はファイル全体を画面に表示します。notes.txt のような短いファイルには便利ですが、大きなログには向きません。このログは ' + comma(VG_LINES) + ' 行です。', run: function (a) {
        paint(a, vgAll, ['lxa-vg-term']);
        vgT(a, 4, [1, 2, 3]);
      }, wait: 3200 },
      { line: [1, 2, 3], say: 'まず <b>wc -l</b> で大きさを確かめます。大きなファイルには <b>less</b> を使います。1 画面ずつ表示し、<b>/</b> で検索、<b>q</b> で終了します。', run: function (a) {
        paint(a, vgAll, vgBar(a, ['lxa-vg-win']).concat('lxa-vg-term'));
        a.move('lxa-vg-win', 420, 120);
        vgT(a, 8, [5]);
        a.later(600, function () { a.move('lxa-vg-win', 420, 170); });
      }, wait: 3400 },
      { line: [4, 5], say: '<b>head</b> は先頭の行を、<b>tail</b> は末尾の行を表示します。ログでは新しい出来事が<b>末尾</b>にあるので、よく使うのは tail です。', run: function (a) {
        paint(a, vgAll, vgBar(a, ['lxa-vg-head', 'lxa-vg-tail']).concat('lxa-vg-term'));
        vgT(a, 16, [8, 12], [9, 10, 11, 13, 14, 15]);
      }, wait: 3400 },
      { line: [6], say: '<b>tail -f</b> はファイルを開いたままにし、書き込まれる新しい行を次々に表示します。動いているログを見るときの方法です。止めるには <b>Ctrl+C</b> を押します。', run: function (a) {
        paint(a, vgAll, vgBar(a, ['lxa-vg-tail', 'lxa-vg-new'], VG_NEW).concat('lxa-vg-term'));
        if (a.instant) { vgT(a, 20, [16]); return; }
        vgBar(a, [], 0);
        vgT(a, 17, [16]);
        [0, 1, 2].forEach(function (k) {
          a.later(600 + k * 600, function () { vgT(a, 18 + k, [16], [17 + k]); a.text('lxa-vg-l2t', '{n} 行目'.replace('{n}', comma(VG_LINES + k + 1))); });
        });
      }, wait: 3800 },
      { line: [7], say: '<b>グロブ</b>はファイル名のパターンです。<b>*</b> は任意の文字の並びに一致するので、*.log はフォルダー内のログファイル ' + VG_M[0].length + ' 個すべてに一致します。', run: function (a) {
        paint(a, vgAll, vgGrid(a, VG_M[0]).concat('lxa-vg-term'));
        vgT(a, 22, [20], [21]);
      }, wait: 3200 },
      { line: [7], say: '大事なポイント：<b>シェル</b>はコマンドの実行<b>前に</b>パターンを展開します。ls は * を見ることはなく、 ' + VG_M[0].length + ' 個の普通のファイル名を受け取ります。', run: function (a) {
        paint(a, vgAll, vgGrid(a, VG_M[0]).concat('lxa-vg-term', 'lxa-vg-exp'));
        vgExp(a, 0);
        vgT(a, 22, [20], [21]);
        a.flash('lxa-vg-e1');
      }, wait: 3600 },
      { line: [8], say: '<b>?</b> はちょうど 1 文字に一致します。app-?.log は app-1 と app-2 に一致しますが、その位置が 2 文字の app-10 には一致しません。', run: function (a) {
        paint(a, vgAll, vgGrid(a, VG_M[1]).concat('lxa-vg-term', 'lxa-vg-exp'));
        vgExp(a, 1);
        vgT(a, 24, [22], [23]);
      }, wait: 3400 },
      { line: [9], say: '<b>[0-9]</b> は集合の中の 1 文字に一致します。*[0-9].log は「数字で終わり、その後に .log」という意味で、該当は ' + VG_M[2].length + ' 個のファイルです。', run: function (a) {
        paint(a, vgAll, vgGrid(a, VG_M[2]).concat('lxa-vg-term', 'lxa-vg-exp'));
        vgExp(a, 2);
        vgT(a, 26, [24], [25]);
      }, wait: 3400 },
      { line: [10, 11, 12, 13], say: '<b>クォート</b>すると展開されないので、echo "*.log" は * そのものを表示します。何も一致しないと、bash はパターンをそのまま渡し、ls がエラーを出します。', run: function (a) {
        paint(a, vgAll, vgGrid(a, []).concat('lxa-vg-term', 'lxa-vg-exp', 'lxa-vg-note'));
        vgExp(a, 3);
        vgT(a, 30, [26, 28], [27]);
        note(a, 'lxa-vg-note', 'amber', '危ないコマンドを試すには、先頭に <b>echo</b> を付けます。<code>echo rm *.log</code> は rm が受け取るファイル一覧をそのまま表示し、何も削除しません。');
      }, wait: 3800 },
      { line: [7, 10], say: 'グロブはシェルが展開するので、どのコマンドでも同じ機能が無料で使え、結果もいつでも事前に確認できます。', run: function (a) {
        paint(a, vgAll, vgGrid(a, VG_M[0]).concat('lxa-vg-term', 'lxa-vg-exp', 'lxa-vg-moral'));
        vgExp(a, 0);
        vgT(a, 30);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'file-tree': {
      facts: [['/', 'ルート：1 本のツリーの頂点。他のディスクはその中のフォルダーとしてマウントされる'],
        ['絶対パス', '/ で始まり、どこからでも同じ場所を指す。例：/var/log/nginx'],
        ['相対パス', '先頭に / がなく、作業ディレクトリから読む'],
        ['~ . ..', 'ホームフォルダー、今のフォルダー、親フォルダー'],
        ['隠しファイル', 'ドットで始まる名前。ls -a で表示される']],
      pitfalls: ['名前は大文字と小文字を区別します。Reports と reports は別のフォルダーです。',
        '相対パスを使うスクリプトは、別のフォルダーから起動すると壊れます。スクリプトや cron ジョブでは絶対パスを使いましょう。',
        '名前のスペースはクォートが必要です：cd "Q3 reports"。そうしないとシェルが 2 つの単語に分けます。'],
      uses: ['ログインしたどのサーバーでも、設定は /etc、ログは /var/log で見つける。',
        'どこからでも動くように、デプロイ用スクリプトを絶対パスで書く。'],
      interview: [{ q: '絶対パスと相対パスの違いは何ですか？', a: '絶対パスはルート（/）から始まり、どこからでも同じ場所を指します。相対パスは現在の作業ディレクトリから始まるので、意味は今いる場所によって変わります。' },
        { q: 'サービスの設定とログはどこを探しますか？', a: '設定はたいてい /etc の下（例：/etc/nginx）にあり、ログは /var/log の下か systemd のジャーナルにあります。' }]
    },
    'move-files': {
      facts: [['cp -r', 'フォルダーとその中身をすべてコピー'],
        ['cp -a', 'アーカイブコピー：所有者、権限、日時も保つ'],
        ['mv', '名前の変更、または別のフォルダーへの移動。同じディスクなら名前だけが変わる'],
        ['rm -r', 'フォルダーのツリーを削除。-f は決して確認しない'],
        ['mkdir -p', 'フォルダーと足りない親を作る。既にあってもエラーにならない']],
      pitfalls: ['cp と mv は既存のファイルを確認なしで上書きします。大事なときは -i（または上書きしない -n）を使いましょう。',
        '空の変数を使った rm -rf（rm -rf "$DIR/"）は違うフォルダーを狙うことがあります。先に変数を確認しましょう。',
        'プログラムがまだ開いているファイルを削除しても、そのプログラムが閉じるまでディスク容量は空きません。'],
      uses: ['設定ファイルを編集する前に日付付きのバックアップを作る：cp nginx.conf nginx.conf.2026-12-02。',
        'ls で一覧を確認したうえで、古いビルド出力をパターンで片付ける。'],
      interview: [{ q: '同じディスク上の 10 GB のファイルで mv が一瞬なのはなぜですか？', a: '同じファイルシステム内では mv はディレクトリのエントリ（名前）だけを変え、データブロックはそのままだからです。ディスクをまたぐ場合はコピーしてから削除する必要があります。' },
        { q: '間違ったファイルを消さないためにどうしますか？', a: 'ls や echo でパターンを事前に確認し、少数なら rm -i を使い、習慣で -f を付けず、スクリプトの変数を二重に確認し、バックアップを取っておきます。' }]
    },
    'view-glob': {
      facts: [['less', 'ページャー：スペースで次ページ、/word で検索、n で次の一致、q で終了'],
        ['head / tail -n N', '先頭 / 末尾の N 行'],
        ['tail -f', '大きくなるファイルを追いかける。tail -F はログのローテーションも乗り越える'],
        ['* ? [ ]', '任意の文字の並び · ちょうど 1 文字 · 集合の中の 1 文字'],
        ['展開', 'コマンドが始まる前に、シェルがパターンを一致するファイル名に置き換える']],
      pitfalls: ['* は初期設定では隠しファイル（ドットで始まる名前）に一致しません。',
        '何も一致しないと bash はパターンを普通の文字列として渡すので、*.bak という名前そのもののファイルに作用することがあります。',
        'バイナリや巨大なファイルに cat を使うと、端末があふれたり文字化けしたりします。less か head を使いましょう。'],
      uses: ['デプロイ中にアプリのログを tail -f で見守る。',
        '昨日のログを gzip app-*.log でまとめて圧縮する。'],
      interview: [{ q: '*.log を展開するのは ls ですか、シェルですか？', a: 'シェルです。ls を実行する前に、パターンを一致する名前の並べ替えた一覧に置き換えます。だからどのコマンドもグロブが使え、パターンをクォートすると展開されなくなります。' },
        { q: 'ログファイルをリアルタイムで見るには？', a: 'tail -f file（ローテーション後も追い続けるなら tail -F）、ジャーナルにログを書くサービスなら journalctl -f です。' }]
    }
  });
})();
