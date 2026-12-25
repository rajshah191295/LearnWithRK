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
  var FT_JOB = ['commands', 'settings', 'users', 'scratch', 'programs', 'logs, data'];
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
    I('lxa-ft-you', 0, 0, 'you', { cls: 'lxa-you hidden' }) +
    I('lxa-ft-trail', 408, 268, '<div class="lxa-chips">' + FT_TRAIL.code.map(function (t, i) {
      return '<span class="chip ' + (t === '..' ? 'amber' : 'gray') + '" id="lxa-ft-t' + i + '">' + esc(t) + '</span>';
    }).join('<span class="lxa-arrow">→</span>') + '</div>', { w: 372, cls: 'hidden' }) +
    term('lxa-ft-term', 20, 16, 370, 300) +
    noteBox('lxa-ft-note', 20, 328, 760, 58) +
    moral('lxa-ft-moral', 'Absolute paths start at /. Relative paths start where you stand.');
  var ftT = function (a, n, t, hi) { termShow(a, 'lxa-ft-term', FT_TITLE.code[t], FT_TERM.code, n, 15, hi); };

  S.push({
    level: 'core', id: 'file-tree', title: 'The File Tree & Paths', pillar: 'Navigate', file: 'paths.sh',
    tag: 'Linux keeps everything in <b>one tree</b> that starts at <b>/</b>. A path is directions through that tree: <b>absolute</b> from the root, or <b>relative</b> from where you stand.',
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
      { line: [1, 2], say: 'Linux has <b>one tree</b> of folders. It starts at the <b>root</b>, written <b>/</b>, and every file and every disk hangs somewhere below it.', run: function (a) {
        paint(a, ftAll, FT_BASE.map(ftId).concat('lxa-ft-term'));
        ftTree(a, FT_BASE);
        ftT(a, 2, 0);
      }, wait: 3200 },
      { line: [2], say: 'Each top folder has a job: <b>/etc</b> holds settings, <b>/home</b> holds one folder per user, and <b>/var</b> holds things that change, such as logs.', run: function (a) {
        paint(a, ftAll, FT_BASE.map(ftId).concat(FT_TOP.map(function (k, i) { return 'lxa-ft-j' + i; }), 'lxa-ft-term', 'lxa-ft-note'));
        ftTree(a, FT_BASE);
        ftT(a, 2, 0);
        note(a, 'lxa-ft-note', 'blue', '<code>/etc</code> config files · <code>/home</code> users · <code>/var</code> logs, caches, data · <code>/usr</code> installed programs · <code>/tmp</code> scratch space, often cleared on reboot · <code>/bin</code> basic commands');
      }, wait: 3600 },
      { line: [3, 4], say: 'You always stand in one folder, the <b>working directory</b>. <b>pwd</b> prints it. You start in your home folder, <b>/home/aiko</b>, also written <b>~</b>.', run: function (a) {
        paint(a, ftAll, FT_BASE.concat(FT_L2).map(ftId).concat('lxa-ft-term'));
        ftTree(a, FT_BASE.concat(FT_L2));
        ftYou(a, 'aiko');
        ftT(a, 4, 0, [3]);
      }, wait: 3400 },
      { line: [5, 6], say: 'An <b>absolute path</b> starts with <b>/</b> and walks down from the root: / → var → log → nginx. It means the same thing wherever you stand.', run: function (a) {
        paint(a, ftAll, FT_BASE.concat(FT_L2).map(ftId).concat('lxa-ft-term', 'lxa-ft-you'));
        ftTree(a, FT_BASE.concat(FT_L2), ['root', 'var', 'log', 'nginx']);
        ftYou(a, 'aiko');
        ftT(a, 6, 0, [4]);
      }, wait: 3400 },
      { line: [7, 8, 9], say: 'A <b>relative path</b> has no leading slash, so it starts where you stand. From ~, <b>projects</b> means /home/aiko/projects.', run: function (a) {
        paint(a, ftAll, FT_BASE.concat(FT_L2).map(ftId).concat('lxa-ft-term', 'lxa-ft-you'));
        ftTree(a, FT_BASE.concat(FT_L2), ['aiko', 'projects']);
        ftYou(a, 'projects');
        ftT(a, 9, 1, [6, 8]);
      }, wait: 3400 },
      { line: [10, 11, 12], say: '<b>..</b> means "one folder up". The shell reads ../../ken one piece at a time: up to aiko, up to home, then down into ken.', run: function (a) {
        paint(a, ftAll, FT_BASE.concat(FT_L2).map(ftId).concat('lxa-ft-term', 'lxa-ft-you', 'lxa-ft-trail'));
        ftTree(a, FT_BASE.concat(FT_L2), ['projects', 'aiko', 'home', 'ken'], 'lxa-warm');
        ftT(a, 12, 2, [9, 11]);
        if (a.instant) { ftYou(a, 'ken'); return; }
        ftYou(a, 'projects');
        a.later(500, function () { a.move('lxa-ft-you', ftNode('aiko')[2] + ftNode('aiko')[4] - 14, ftNode('aiko')[3] - 13); });
        a.later(1100, function () { a.move('lxa-ft-you', ftNode('home')[2] + ftNode('home')[4] - 14, ftNode('home')[3] - 13); });
        a.later(1700, function () { a.rm(ftId('projects'), 'glow'); ftYou(a, 'ken'); });
      }, wait: 3800 },
      { line: [13, 14], say: 'Short forms save typing: <b>~</b> is your home, <b>.</b> is this folder, <b>..</b> is the parent, and <b>cd -</b> jumps back to the previous folder.', run: function (a) {
        paint(a, ftAll, FT_BASE.concat(FT_L2).map(ftId).concat('lxa-ft-term', 'lxa-ft-you', 'lxa-ft-note'));
        ftTree(a, FT_BASE.concat(FT_L2));
        ftYou(a, 'aiko');
        ftT(a, 15, 0, [12, 14]);
        note(a, 'lxa-ft-note', 'green', '<code>~</code> = your home (/home/aiko) · <code>.</code> = this folder · <code>..</code> = one folder up · <code>cd -</code> = the folder you were in before · <code>cd</code> alone = go home');
      }, wait: 3600 },
      { line: [15, 16], say: 'Names that start with a dot are <b>hidden</b>. <b>ls -a</b> shows them: your shell settings (.bashrc) and your SSH keys (.ssh) live here.', run: function (a) {
        var keys = FT_BASE.concat(FT_L2, FT_DOT);
        paint(a, ftAll, keys.map(ftId).concat('lxa-ft-term', 'lxa-ft-you'));
        ftTree(a, keys);
        ftYou(a, 'aiko');
        a.add(FT_DOT.map(ftId), 'glow');
        ftT(a, 17, 0, [16]);
      }, wait: 3400 },
      { line: [5, 7, 10], say: 'Use absolute paths in scripts and config, where "here" can change. Use relative paths when you type, to save keystrokes.', run: function (a) {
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
  var MF_COLN = ['type + rights', 'links', 'owner', 'group', 'bytes', 'last changed', 'name'];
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
    return '<b>' + esc(name || f[0]) + '</b><small>' + (f[1] === 'd' ? '{n} files'.replace('{n}', MF_IN_ASSETS) : comma(f[2]) + ' B') + '</small>';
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
    moral('lxa-mf-moral', 'cp copies, mv renames or moves, rm is forever: look before you delete');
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
    level: 'core', id: 'move-files', title: 'Copy, Move, Remove', pillar: 'Files', file: 'files.sh',
    tag: '<b>cp</b> makes a second copy, <b>mv</b> renames or moves the same file, and <b>rm</b> deletes with no undo. Look with <b>ls</b> before you change anything.',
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
      { line: [1, 2], say: 'Start by looking. <b>ls -l</b> shows one line per file: its type and rights, owner, size in bytes, when it last changed, and its name.', run: function (a) {
        paint(a, mfAll, mfCards(a, 0).concat('lxa-mf-term', 'lxa-mf-cols'));
        mfT(a, 2, [1]);
        a.add(mfCard(0), 'glow');
      }, wait: 3600 },
      { line: [3], say: '<b>mkdir -p</b> makes a folder, and any missing parent folders on the way. It prints nothing when it works and is safe to run twice.', run: function (a) {
        paint(a, mfAll, mfCards(a, 1).concat('lxa-mf-term', 'lxa-mf-note'));
        mfT(a, 3, [2]);
        note(a, 'lxa-mf-note', 'gray', 'Most commands print <b>nothing</b> when they succeed. Silence means success; you only hear about problems.');
      }, wait: 3200 },
      { line: [4], say: '<b>cp</b> makes a second, independent copy. The original stays where it was, and changing one does not change the other.', run: function (a) {
        paint(a, mfAll, mfCards(a, 2).concat('lxa-mf-term'));
        a.hide('lxa-mf-c0');
        a.spawn('lxa-mf-c0', mfCard(0));
        mfT(a, 4, [3]);
      }, wait: 3200 },
      { line: [5], say: 'Folders need <b>cp -r</b> (recursive): it copies the folder and everything inside it, here ' + MF_IN_ASSETS + ' files. Without -r, cp refuses.', run: function (a) {
        paint(a, mfAll, mfCards(a, 3).concat('lxa-mf-term'));
        a.hide('lxa-mf-c1');
        a.spawn('lxa-mf-c1', mfCard(4));
        mfT(a, 5, [4]);
      }, wait: 3200 },
      { line: [6], say: '<b>mv</b> renames: same file, same content, new name. Linux has no separate rename command for one file; mv does it.', run: function (a) {
        paint(a, mfAll, mfCards(a, 4).concat('lxa-mf-term'));
        a.add(mfCard(3), 'glow');
        mfT(a, 6, [5]);
      }, wait: 3200 },
      { line: [7], say: '<b>mv</b> into a folder moves the file there. On the same disk this is instant, because only the name moves, not the data.', run: function (a) {
        paint(a, mfAll, mfCards(a, 5).concat('lxa-mf-term'));
        a.add(mfCard(3), 'glow');
        mfT(a, 7, [6]);
      }, wait: 3200 },
      { line: [8], say: '<b>rm</b> deletes at once. There is no recycle bin and no "are you sure?" question. logo.png is simply gone.', run: function (a) {
        paint(a, mfAll, mfCards(a, 5).concat('lxa-mf-term', 'lxa-mf-note'));
        tone(a, mfCard(2), 'red');
        a.later(700, function () { a.hide(mfCard(2)); });
        mfT(a, 8, [7]);
        note(a, 'lxa-mf-note', 'red', '<b>rm -r</b> deletes a whole folder tree and <b>-f</b> never asks. Restoring means a backup, so keep backups and type slowly.');
      }, wait: 3400 },
      { line: [9, 10, 11], say: 'Before deleting by pattern, <b>look first</b>: ls *.tmp shows exactly what rm *.tmp will hit. <b>rm -i</b> then asks about each file.', run: function (a) {
        paint(a, mfAll, mfCards(a, 7).concat('lxa-mf-term', 'lxa-mf-note'));
        a.add([mfCard(5), mfCard(6)], 'glow');
        tone(a, [mfCard(5), mfCard(6)], 'amber');
        mfT(a, 10, [8, 9]);
        a.later(1500, function () { mfT(a, 13, [11, 12]); paint(a, mfAll, mfCards(a, 8).concat('lxa-mf-term', 'lxa-mf-note')); });
        note(a, 'lxa-mf-note', 'amber', 'Habit: run the command with <b>ls</b> (or <b>echo</b>) in place of <b>rm</b>, read the list, then press ↑ and swap the word.');
      }, wait: 3800 },
      { line: [4, 6, 8], say: 'Copy when you want two, move when you want one in a new place, and remove only after you have looked.', run: function (a) {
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
    I('lxa-vg-l1', 544, 44, '<span id="lxa-vg-l1t">' + 'line {n}'.replace('{n}', 1) + '</span>', { w: 230, cls: 'lxa-side hidden' }) +
    I('lxa-vg-l2', 544, 270, '<span id="lxa-vg-l2t"></span>', { w: 230, cls: 'lxa-side hidden' }) +
    VG_F.map(function (f, k) { return I(vgF(k), 412 + (k % 2) * 186, 16 + Math.floor(k / 2) * 44, esc(f), { w: 176, cls: 'lxa-node gray hidden' }); }).join('') +
    I('lxa-vg-exp', 408, 200, '<div class="lxa-lbl" id="lxa-vg-exh">what you type → what the command gets</div><div class="lxa-exp"><code id="lxa-vg-e0"></code><span class="lxa-arrow">↓ shell</span><code id="lxa-vg-e1"></code></div>', { w: 372, cls: 'lxa-note purple hidden' }) +
    term('lxa-vg-term', 20, 16, 370, 300) +
    noteBox('lxa-vg-note', 20, 328, 760, 58) +
    moral('lxa-vg-moral', 'The shell expands globs before the command runs: preview with echo or ls');
  var vgT = function (a, n, hi, ok) { termShow(a, 'lxa-vg-term', 'aiko@web-01:~/logs', VG_TERM.code, n, 15, hi, ok); };
  var vgBar = function (a, parts, newLines) {
    var vis = ['lxa-vg-flbl', 'lxa-vg-bar', 'lxa-vg-l1', 'lxa-vg-l2'].concat(parts);
    a.text('lxa-vg-l2t', 'line {n}'.replace('{n}', comma(VG_LINES + (newLines || 0))));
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
    level: 'core', id: 'view-glob', title: 'Viewing Files & Globbing', pillar: 'Files', file: 'view.sh',
    tag: 'Read small files with <b>cat</b>, big ones with <b>less</b>, <b>head</b> and <b>tail</b>. Name many files at once with a <b>glob</b>, which the shell expands <b>before</b> the command runs.',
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
      { line: [0], say: '<b>cat</b> prints a whole file to the screen. That is fine for a short file like notes.txt, and a bad idea for a log with ' + comma(VG_LINES) + ' lines.', run: function (a) {
        paint(a, vgAll, ['lxa-vg-term']);
        vgT(a, 4, [1, 2, 3]);
      }, wait: 3200 },
      { line: [1, 2, 3], say: 'Check the size first with <b>wc -l</b>. For a big file use <b>less</b>: it shows one screen at a time, <b>/</b> searches and <b>q</b> quits.', run: function (a) {
        paint(a, vgAll, vgBar(a, ['lxa-vg-win']).concat('lxa-vg-term'));
        a.move('lxa-vg-win', 420, 120);
        vgT(a, 8, [5]);
        a.later(600, function () { a.move('lxa-vg-win', 420, 170); });
      }, wait: 3400 },
      { line: [4, 5], say: '<b>head</b> shows the first lines and <b>tail</b> the last ones. With logs, the newest events are at the <b>end</b>, so tail is the one you use most.', run: function (a) {
        paint(a, vgAll, vgBar(a, ['lxa-vg-head', 'lxa-vg-tail']).concat('lxa-vg-term'));
        vgT(a, 16, [8, 12], [9, 10, 11, 13, 14, 15]);
      }, wait: 3400 },
      { line: [6], say: '<b>tail -f</b> keeps the file open and prints each new line as it is written. It is how you watch a live log. Press <b>Ctrl+C</b> to stop.', run: function (a) {
        paint(a, vgAll, vgBar(a, ['lxa-vg-tail', 'lxa-vg-new'], VG_NEW).concat('lxa-vg-term'));
        if (a.instant) { vgT(a, 20, [16]); return; }
        vgBar(a, [], 0);
        vgT(a, 17, [16]);
        [0, 1, 2].forEach(function (k) {
          a.later(600 + k * 600, function () { vgT(a, 18 + k, [16], [17 + k]); a.text('lxa-vg-l2t', 'line {n}'.replace('{n}', comma(VG_LINES + k + 1))); });
        });
      }, wait: 3800 },
      { line: [7], say: 'A <b>glob</b> is a file-name pattern. <b>*</b> matches any run of characters, so *.log matches all ' + VG_M[0].length + ' log files in the folder.', run: function (a) {
        paint(a, vgAll, vgGrid(a, VG_M[0]).concat('lxa-vg-term'));
        vgT(a, 22, [20], [21]);
      }, wait: 3200 },
      { line: [7], say: 'The key idea: the <b>shell</b> expands the pattern <b>before</b> the command runs. ls never sees the star; it receives ' + VG_M[0].length + ' plain file names.', run: function (a) {
        paint(a, vgAll, vgGrid(a, VG_M[0]).concat('lxa-vg-term', 'lxa-vg-exp'));
        vgExp(a, 0);
        vgT(a, 22, [20], [21]);
        a.flash('lxa-vg-e1');
      }, wait: 3600 },
      { line: [8], say: '<b>?</b> matches exactly one character. app-?.log finds app-1 and app-2, but not app-10, which has two characters there.', run: function (a) {
        paint(a, vgAll, vgGrid(a, VG_M[1]).concat('lxa-vg-term', 'lxa-vg-exp'));
        vgExp(a, 1);
        vgT(a, 24, [22], [23]);
      }, wait: 3400 },
      { line: [9], say: '<b>[0-9]</b> matches one character from a set. *[0-9].log means "ends in a digit, then .log": ' + VG_M[2].length + ' files.', run: function (a) {
        paint(a, vgAll, vgGrid(a, VG_M[2]).concat('lxa-vg-term', 'lxa-vg-exp'));
        vgExp(a, 2);
        vgT(a, 26, [24], [25]);
      }, wait: 3400 },
      { line: [10, 11, 12, 13], say: '<b>Quotes</b> stop expansion, so echo "*.log" prints the star itself. When nothing matches, bash passes the pattern on unchanged and ls complains.', run: function (a) {
        paint(a, vgAll, vgGrid(a, []).concat('lxa-vg-term', 'lxa-vg-exp', 'lxa-vg-note'));
        vgExp(a, 3);
        vgT(a, 30, [26, 28], [27]);
        note(a, 'lxa-vg-note', 'amber', 'To preview a risky command, put <b>echo</b> in front: <code>echo rm *.log</code> prints the exact file list rm would get, and deletes nothing.');
      }, wait: 3800 },
      { line: [7, 10], say: 'Globs are expanded by the shell, so every command gets the same feature for free, and you can always preview the result.', run: function (a) {
        paint(a, vgAll, vgGrid(a, VG_M[0]).concat('lxa-vg-term', 'lxa-vg-exp', 'lxa-vg-moral'));
        vgExp(a, 0);
        vgT(a, 30);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'file-tree': {
      facts: [['/', 'The root: the top of the one tree. Other disks are mounted as folders inside it'],
        ['Absolute path', 'Starts with / and is the same from anywhere, e.g. /var/log/nginx'],
        ['Relative path', 'No leading /; read from the working directory'],
        ['~ . ..', 'Home folder, this folder, the parent folder'],
        ['Hidden file', 'A name starting with a dot; ls -a shows it']],
      pitfalls: ['Names are case-sensitive: Reports and reports are two different folders.',
        'A script that uses relative paths breaks when it is started from another folder. Use absolute paths in scripts and cron jobs.',
        'Spaces in names must be quoted: cd "Q3 reports", or the shell splits them into two words.'],
      uses: ['Finding config in /etc and logs in /var/log on any server you log in to.',
        'Writing deployment scripts with absolute paths so they work from anywhere.'],
      interview: [{ q: 'What is the difference between an absolute and a relative path?', a: 'An absolute path starts at the root (/) and points to the same place from anywhere. A relative path starts from the current working directory, so its meaning depends on where you are.' },
        { q: 'Where would you look for a service\'s config and its logs?', a: 'Config usually lives under /etc (for example /etc/nginx), and logs under /var/log or in the systemd journal.' }]
    },
    'move-files': {
      facts: [['cp -r', 'Copy a folder and everything inside it'],
        ['cp -a', 'Archive copy: also keeps owner, rights and times'],
        ['mv', 'Rename, or move to another folder; on one disk only the name changes'],
        ['rm -r', 'Remove a folder tree; -f never asks'],
        ['mkdir -p', 'Make a folder and missing parents; no error if it exists']],
      pitfalls: ['cp and mv overwrite an existing target without asking. Use -i (or -n, never overwrite) when it matters.',
        'rm -rf with a variable that is empty (rm -rf "$DIR/") can target the wrong folder. Check variables first.',
        'Deleting a file that a program still has open does not free its disk space until the program closes it.'],
      uses: ['Making a dated backup copy before editing a config file: cp nginx.conf nginx.conf.2026-12-02.',
        'Cleaning old build output with a pattern, after previewing the list with ls.'],
      interview: [{ q: 'Why is mv instant for a 10 GB file on the same disk?', a: 'On the same file system mv only changes the directory entry (the name); the data blocks stay where they are. Across disks it must copy and then delete.' },
        { q: 'How do you protect yourself from deleting the wrong files?', a: 'Preview the pattern with ls or echo, use rm -i for small sets, avoid -f by habit, double-check variables in scripts, and keep backups.' }]
    },
    'view-glob': {
      facts: [['less', 'Pager: space next page, /word search, n next hit, q quit'],
        ['head / tail -n N', 'First / last N lines'],
        ['tail -f', 'Follow a file as it grows; tail -F also survives log rotation'],
        ['* ? [ ]', 'Any run of characters · exactly one character · one character from a set'],
        ['Expansion', 'The shell replaces the pattern with matching names before the command starts']],
      pitfalls: ['* does not match hidden files (names that start with a dot) by default.',
        'If nothing matches, bash passes the pattern on as plain text, so a command may act on a file literally named *.bak.',
        'cat on a binary or huge file can flood or garble the terminal; use less or head.'],
      uses: ['Watching a deploy with tail -f on the app log.',
        'Compressing yesterday\'s logs at once with gzip app-*.log.'],
      interview: [{ q: 'Who expands *.log: ls or the shell?', a: 'The shell. It replaces the pattern with the sorted list of matching names before running ls, which is why every command supports globs and why quoting the pattern turns it off.' },
        { q: 'How do you watch a log file live?', a: 'tail -f file (or tail -F to keep following across rotation), or journalctl -f for services that log to the journal.' }]
    }
  });
})();
