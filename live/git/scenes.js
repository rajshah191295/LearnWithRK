/* Git track — every concept is a looping, command-synced live animation.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Commits are circles (short hash), branches are pills pointing at a commit, HEAD is the dark tag. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* ---- commit-graph helpers ---- */
  var R = 25;                                   /* commit radius */
  var C = function (id, p, hash, cls) {          /* commit centred on p = [x, y] */
    return I(id, p[0] - R, p[1] - R, hash, { w: 2 * R, h: 2 * R, cls: 'cm ' + (cls || '') });
  };
  var B = function (id, cx, y, name, cls) {      /* branch label centred over x = cx, top at y */
    return I(id, cx - 42, y, name, { w: 84, cls: 'br ' + (cls || '') });
  };
  var H = function (id, x, y, cls) {             /* HEAD tag, top-left at x, y */
    return I(id, x, y, 'HEAD', { w: 58, cls: 'headmk ' + (cls || '') });
  };
  var hx = function (cx) { return cx - 42 - 64; }; /* HEAD x when it sits left of a label centred on cx */
  var mvB = function (a, id, cx, y) { a.move(id, cx - 42, y); };
  var mvH = function (a, id, cx, y) { a.move(id, hx(cx), y); };
  var edge = function (id, p, q, cls) {          /* parent link p -> q (S-curve when lanes differ) */
    var m = (p[0] + q[0]) / 2;
    var d = p[1] === q[1] ? 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1]
      : 'M ' + p[0] + ' ' + p[1] + ' C ' + m + ' ' + p[1] + ', ' + m + ' ' + q[1] + ', ' + q[0] + ' ' + q[1];
    return '<path id="' + id + '" class="wire edge ' + (cls || '') + '" d="' + d + '" pathLength="1"/>';
  };
  var zone = function (id, x, y, w, h, label, cls) {
    return I(id, x, y, '<span class="region-l">' + label + '</span>', { w: w, h: h, cls: 'region ' + (cls || '') });
  };

  var S = [];

  /* ======================= 1. Add & Commit ======================= */
  var file = function (id, x, y, name, st, tone) {
    return I(id, x, y, name + '<span class="fst" id="' + id + '-st">' + st + '</span>', { w: 170, cls: 'file ' + tone + (id.charAt(0) === 's' ? ' hidden' : '') });
  };
  var k1 = [600, 210], k2 = [710, 210];
  S.push({
    id: 'add-commit', title: 'Add & Commit', pillar: 'Basics', file: 'terminal', lang: 'git',
    tag: '<b>add</b> chooses what goes in; <b>commit</b> saves it as a snapshot.',
    code: [
      '$ git status',
      '#   modified: index.html',
      '#   modified: app.js',
      '$ git add index.html',
      '$ git add app.js',
      '$ git commit -m "Add login form"',
      '$ git log --oneline',
      'a1b2c3d (HEAD -> main) Add login form',
      '9f8e7d6 Initial commit'
    ].join('\n'),
    html: svg(edge('e1', k1, k2)) +
      zone('z-wd', 20, 56, 240, 320, 'Working directory') +
      zone('z-st', 280, 56, 240, 320, 'Staging area') +
      zone('z-repo', 540, 56, 240, 320, 'Repository') +
      file('w1', 55, 110, 'index.html', 'M', 'amber') +
      file('w2', 55, 160, 'app.js', 'M', 'amber') +
      file('w3', 55, 210, 'style.css', '', 'gray') +
      file('s1', 315, 110, 'index.html', '✓', 'green') +
      file('s2', 315, 160, 'app.js', '✓', 'green') +
      C('k1', k1, '9f8e') +
      C('k2', k2, 'a1b2', 'blue hidden') +
      B('main', k1[0], 160, 'main') +
      H('head', k1[0] - 29, 126, 'dn') +
      I('snap', 552, 258, '<div class="hd">a1b2 · snapshot</div><div class="row">' +
        '<span class="chip green">index.html</span><span class="chip green">app.js</span><span class="chip">style.css</span></div>',
        { w: 216, cls: 'card blue hidden' }) +
      moral(398, 'add = pick the changes · commit = save a snapshot'),
    steps: [
      { line: [0, 1, 2], say: 'You edited two files — so far they changed only in your <b>working directory</b>.', run: function (a) { a.flash('w1 w2'); }, wait: 2400 },
      { line: 3, say: '<code>git add</code> copies the file’s current version into the <b>staging area</b>.', run: function (a) {
        a.send('w1', 's1', 'add', 'ok'); a.later(600, function () { a.spawn('s1', 'w1'); });
      }, wait: 2000 },
      { line: 4, say: 'Staging lets you pick exactly <b>what</b> goes into the next commit.', run: function (a) {
        a.send('w2', 's2', 'add', 'ok'); a.later(600, function () { a.spawn('s2', 'w2'); });
      }, wait: 2000 },
      { line: 5, say: '<code>git commit</code> saves everything staged as a new <b>commit</b>.', run: function (a) {
        a.move('s1 s2', 330, 190); a.add('s1 s2', 'hidden');
        a.later(450, function () { a.spawn('k2', 'z-st'); a.draw('e1'); });
      }, wait: 2300 },
      { line: 5, say: '<b>main</b> and <b>HEAD</b> move to the new commit; the working directory is clean again.', run: function (a) {
        mvB(a, 'main', k2[0], 160); a.move('head', k2[0] - 29, 126);
        a.rm('w1 w2', 'amber'); a.add('w1 w2', 'gray'); a.text('w1-st w2-st', '');
      }, wait: 2400 },
      { line: [6, 7, 8], say: 'Each commit is a full <b>snapshot</b>, named by a hash and linked to its parent.', run: function (a) {
        a.show('snap'); a.add('k2', 'glow');
      }, wait: 2600 },
      { say: '<code>add</code> picks the changes, <code>commit</code> records them for good.', run: function (a) { a.rm('k2', 'glow'); a.show('moral'); }, wait: 3300 }
    ]
  });

  /* ======================= 2. Branch & Switch ======================= */
  var b1 = [200, 160], b2 = [310, 160], b3 = [420, 160], d1 = [530, 260], d2 = [640, 260];
  S.push({
    id: 'branch', title: 'Branch & Switch', pillar: 'Branching', file: 'terminal', lang: 'git',
    tag: 'A branch is just a movable <b>label</b> on a commit. <b>HEAD</b> marks where you are.',
    code: [
      '$ git branch feature     # new label',
      '$ git switch feature     # move HEAD',
      '$ git commit -m "Add search"',
      '$ git commit -m "Search filters"',
      '$ git switch main'
    ].join('\n'),
    html: svg(edge('e1', b1, b2, 'drawn') + edge('e2', b2, b3, 'drawn') + edge('e3', b3, d1, 'purple') + edge('e4', d1, d2, 'purple')) +
      C('c1', b1, '1f3a') + C('c2', b2, '6b2e') + C('c3', b3, 'c07d', 'blue') +
      C('c4', d1, '3d9b', 'purple hidden') + C('c5', d2, 'f21e', 'purple hidden') +
      B('main', b3[0], 104, 'main') +
      B('feat', b3[0], 196, 'feature', 'purple up hidden') +
      H('head', hx(b3[0]), 104) +
      moral(398, 'A branch is a cheap pointer · HEAD shows which one you’re on'),
    steps: [
      { say: '<b>main</b> points at the latest commit, and <b>HEAD</b> says you are on main.', run: function (a) { a.flash('head main'); }, wait: 2300 },
      { line: 0, say: '<code>git branch feature</code> adds a new label on the <b>same</b> commit — nothing is copied.', run: function (a) {
        a.show('feat'); a.flash('feat');
      }, wait: 2400 },
      { line: 1, say: '<code>git switch feature</code> moves <b>HEAD</b> to feature.', run: function (a) { mvH(a, 'head', b3[0], 196); }, wait: 2000 },
      { line: 2, say: 'A new commit advances <b>only</b> the branch HEAD is on.', run: function (a) {
        a.spawn('c4', 'c3'); a.draw('e3'); mvB(a, 'feat', d1[0], 296); mvH(a, 'head', d1[0], 296);
      }, wait: 2300 },
      { line: 3, say: 'feature moves ahead again — <b>main</b> stays exactly where it was.', run: function (a) {
        a.spawn('c5', 'c4'); a.draw('e4'); mvB(a, 'feat', d2[0], 296); mvH(a, 'head', d2[0], 296); a.flash('main');
      }, wait: 2400 },
      { line: 4, say: '<code>git switch main</code> moves HEAD back; your files return to that snapshot.', run: function (a) {
        mvH(a, 'head', b3[0], 104); a.add('c3', 'glow');
      }, wait: 2400 },
      { say: 'Branches are cheap labels; HEAD decides where new commits go.', run: function (a) { a.rm('c3', 'glow'); a.show('moral'); }, wait: 3300 }
    ]
  });

  /* ======================= 3. Merge ======================= */
  var m1 = [110, 140], m2 = [220, 140], m3 = [330, 140], m4 = [440, 140];
  var n1 = [110, 320], n2 = [220, 320], nL = [340, 250], nM = [340, 320], nX = [470, 320];
  S.push({
    id: 'merge', title: 'Merge', pillar: 'Branching', file: 'terminal', lang: 'git',
    tag: 'Bring another branch’s work in — by sliding forward, or with a <b>merge commit</b>.',
    code: [
      '# 1) fast-forward',
      '$ git switch main',
      '$ git merge feature',
      '# 2) diverged history',
      '$ git switch -c login',
      '$ git commit -m "Login page"',
      '$ git switch main',
      '$ git commit -m "Fix header"',
      '$ git merge login'
    ].join('\n'),
    html: svg(edge('a1', m1, m2, 'drawn') + edge('a2', m2, m3, 'drawn') + edge('a3', m3, m4, 'drawn') +
      edge('b1', n1, n2) + edge('b2', n2, nL, 'purple') + edge('b3', n2, nM) +
      edge('b4', nM, nX) + edge('b5', nL, nX, 'purple')) +
      zone('zA', 20, 48, 640, 132, '1 · fast-forward') +
      zone('zB', 20, 192, 640, 192, '2 · merge commit', 'hidden') +
      C('c1', m1, '4e1b') + C('c2', m2, '9a0f', 'blue') + C('c3', m3, 'b3c8', 'purple') + C('c4', m4, 'e72d', 'purple') +
      B('mainA', m2[0], 90, 'main') + B('featA', m4[0], 90, 'feature', 'purple') + H('headA', hx(m2[0]), 90) +
      I('ff', 500, 128, '⏩ fast-forward', { cls: 'badge blue hidden' }) +
      C('d1', n1, '2c5a', 'hidden') + C('d2', n2, '71de', 'blue hidden') +
      C('dL', nL, 'a9f0', 'purple hidden') + C('dM', nM, 'f4b6', 'blue hidden') + C('dX', nX, 'd18e', 'green hidden') +
      B('mainB', n2[0], 352, 'main', 'up hidden') + B('login', nL[0], 196, 'login', 'purple hidden') + H('headB', hx(n2[0]), 352, 'hidden') +
      I('two', 520, 308, '2 parents', { cls: 'badge green hidden' }) +
      moral(398, 'Fast-forward when possible · otherwise a merge commit joins the histories'),
    steps: [
      { line: 1, say: 'On <b>main</b>; <b>feature</b> is simply further along the same line.', run: function (a) { a.flash('headA mainA'); }, wait: 2300 },
      { line: 2, say: 'Nothing to combine, so main just <b>slides forward</b> — no new commit.', run: function (a) {
        mvB(a, 'mainA', m4[0], 60); mvH(a, 'headA', m4[0], 60);
        a.later(500, function () { a.show('ff'); });
      }, wait: 2500 },
      { line: [4, 5], say: 'Now a new branch <b>login</b> gets its own commit…', run: function (a) {
        a.show('zB d1 d2 mainB'); a.draw('b1 b2'); a.later(350, function () { a.spawn('dL', 'd2'); a.show('login headB'); mvH(a, 'headB', nL[0], 196); });
      }, wait: 2500 },
      { line: [6, 7], say: '…while <b>main</b> also moves on. The history has <b>diverged</b>.', run: function (a) {
        a.spawn('dM', 'd2'); a.draw('b3'); mvB(a, 'mainB', nM[0], 352); mvH(a, 'headB', nM[0], 352);
      }, wait: 2500 },
      { line: 8, say: '<code>git merge login</code> creates a <b>merge commit</b> with <b>two parents</b>.', run: function (a) {
        a.draw('b4 b5'); a.later(300, function () { a.spawn('dX', 'dM'); a.show('two'); });
        mvB(a, 'mainB', nX[0], 352); mvH(a, 'headB', nX[0], 352); a.add('dX', 'glow');
      }, wait: 2700 },
      { say: 'Both lines of work are now part of <b>main</b>’s history.', run: function (a) { a.rm('dX', 'glow'); a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 4. Rebase ======================= */
  var r1 = [110, 170], r2 = [220, 170], r3 = [330, 170], f1 = [330, 290], f2 = [440, 290], g1 = [440, 170], g2 = [550, 170];
  S.push({
    id: 'rebase', title: 'Rebase', pillar: 'Branching', file: 'terminal', lang: 'git',
    tag: 'Replay your commits on top of the latest <b>main</b> for a straight-line history.',
    code: [
      '$ git switch feature',
      '$ git rebase main',
      '# replays each feature commit on main:',
      '#   d5f3 -> 4a7e\'   e81c -> 90bd\'',
      '$ git switch main',
      '$ git merge feature      # fast-forward'
    ].join('\n'),
    html: svg(edge('e1', r1, r2, 'drawn') + edge('e2', r2, r3, 'drawn') + edge('e3', r2, f1, 'purple drawn') + edge('e4', f1, f2, 'purple drawn') +
      edge('e5', r3, g1, 'purple') + edge('e6', g1, g2, 'purple')) +
      C('m1', r1, '3e1a') + C('m2', r2, '7c4d') + C('m3', r3, 'b902', 'blue') +
      C('f1', f1, 'd5f3', 'purple') + C('f2', f2, 'e81c', 'purple') +
      C('g1', g1, '4a7e\'', 'purple hidden') + C('g2', g2, '90bd\'', 'purple hidden') +
      B('main', r3[0], 120, 'main') + B('feat', f2[0], 326, 'feature', 'purple up') + H('head', hx(f2[0]), 326) +
      I('nb', 184, 204, '▲ old base', { cls: 'ann hidden' }) +
      I('lin', 610, 158, '✓ straight line', { cls: 'badge green hidden' }) +
      moral(398, 'Rebase = replay your commits on a new base → linear history'),
    steps: [
      { line: 0, say: '<b>feature</b> branched off earlier — main has moved on since.', run: function (a) { a.flash('m3'); a.show('nb'); }, wait: 2400 },
      { line: 1, say: '<code>git rebase main</code> lifts feature’s commits off their old base…', run: function (a) {
        a.hide('nb'); a.add('f1 f2', 'lift glow');
      }, wait: 2200 },
      { line: [2, 3], say: '…and <b>replays</b> each one on top of main as a <b>new</b> commit (new hash, marked <code>\'</code>).', run: function (a) {
        a.spawn('g1', 'f1'); a.draw('e5');
      }, wait: 2400 },
      { line: [2, 3], say: 'Same changes, different parent — so the hash changes.', run: function (a) {
        a.spawn('g2', 'f2'); a.draw('e6');
      }, wait: 2200 },
      { line: 1, say: '<b>feature</b> now points at the copies; the old commits are left behind.', run: function (a) {
        a.rm('f1 f2', 'lift glow'); a.add('f1 f2 e3 e4', 'ghost');
        mvB(a, 'feat', g2[0], 120); a.rm('feat', 'up'); mvH(a, 'head', g2[0], 120);
      }, wait: 2500 },
      { line: [4, 5], say: 'Merging into main is now a simple <b>fast-forward</b>.', run: function (a) {
        mvB(a, 'main', g2[0], 90); mvH(a, 'head', g2[0], 90); a.show('lin');
      }, wait: 2500 },
      { say: 'Rebase rewrites commits — only rebase work nobody else has yet.', run: function (a) { a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 5. Push & Pull ======================= */
  var L = function (k) { return [80 + k * 80, 200]; }, O = function (k) { return [480 + k * 80, 200]; };
  S.push({
    id: 'push-pull', title: 'Push & Pull', pillar: 'Remotes', file: 'terminal', lang: 'git',
    tag: 'Your repo and the remote (<b>origin</b>) are two copies you keep in sync.',
    code: [
      '$ git push origin main',
      '# ...a teammate pushes a commit',
      '$ git pull origin main',
      '# pull = git fetch + git merge'
    ].join('\n'),
    html: svg(edge('l1', L(0), L(1), 'drawn') + edge('l2', L(1), L(2), 'drawn') + edge('l3', L(2), L(3)) +
      edge('o1', O(0), O(1), 'drawn') + edge('o2', O(1), O(2)) + edge('o3', O(2), O(3))) +
      zone('zl', 20, 56, 360, 240, 'Local repo · your laptop') +
      zone('zo', 420, 56, 360, 240, 'origin · remote server') +
      C('lc0', L(0), '5e0a') + C('lc1', L(1), '8b17') + C('lc2', L(2), 'c4d2', 'blue') + C('lc3', L(3), '0f9e', 'amber hidden') +
      C('oc0', O(0), '5e0a') + C('oc1', O(1), '8b17') + C('oc2', O(2), 'c4d2', 'blue hidden') + C('oc3', O(3), '0f9e', 'amber hidden') +
      B('lmain', L(2)[0], 150, 'main') + H('head', hx(L(2)[0]), 150) +
      B('omain', O(1)[0], 150, 'main') +
      I('ahead', 40, 250, '↑ 1 commit to push', { cls: 'badge blue' }) +
      I('mate', 600, 318, '🧑‍💻 teammate', { cls: 'chip big amber hidden' }) +
      moral(398, 'push sends your commits up · pull brings others’ commits down'),
    steps: [
      { say: 'Your <b>local</b> repo has a commit that <b>origin</b> doesn’t have yet.', run: function (a) { a.flash('lc2 ahead'); }, wait: 2300 },
      { line: 0, say: '<code>git push</code> uploads your new commits and moves origin’s <b>main</b>.', run: function (a) {
        a.hide('ahead'); a.send('lc2', 'oc2', 'c4d2', 'ok');
        a.later(750, function () { a.show('oc2'); a.draw('o2'); mvB(a, 'omain', O(2)[0], 150); });
      }, wait: 2400 },
      { line: 1, say: 'A teammate pushes a commit — now origin is <b>ahead</b> of you.', run: function (a) {
        a.show('mate'); a.send('mate', 'oc3', '0f9e');
        a.later(750, function () { a.show('oc3'); a.draw('o3'); mvB(a, 'omain', O(3)[0], 150); });
        a.later(900, function () { a.text('ahead', '↓ origin has 1 new'); a.rm('ahead', 'blue'); a.add('ahead', 'amber'); a.show('ahead'); });
      }, wait: 2600 },
      { line: 2, say: '<code>git pull</code> downloads it and moves your local <b>main</b> forward.', run: function (a) {
        a.hide('ahead'); a.send('oc3', 'lc3', '0f9e');
        a.later(750, function () { a.show('lc3'); a.draw('l3'); mvB(a, 'lmain', L(3)[0], 150); mvH(a, 'head', L(3)[0], 150); });
      }, wait: 2400 },
      { line: 3, say: 'Pull = <b>fetch</b> (download) + <b>merge</b> (update your branch). Both sides match.', run: function (a) {
        a.text('ahead', '✓ up to date'); a.rm('ahead', 'blue amber'); a.add('ahead', 'green'); a.show('ahead'); a.flash('lc3 oc3');
      }, wait: 2600 },
      { say: 'push sends your work up; pull brings everyone else’s down.', run: function (a) { a.hide('mate'); a.show('moral'); }, wait: 3300 }
    ]
  });

  /* ======================= 6. Reset vs Revert ======================= */
  var p1 = [110, 145], p2 = [220, 145], p3 = [330, 145];
  var q1 = [110, 300], q2 = [220, 300], q3 = [330, 300], q4 = [440, 300];
  S.push({
    id: 'reset-revert', title: 'Reset vs Revert', pillar: 'Undoing', file: 'terminal', lang: 'git',
    tag: 'Two ways to undo a bad commit: <b>erase</b> it, or add a commit that <b>cancels</b> it.',
    code: [
      '# option 1: rewrite history',
      '$ git reset --hard HEAD~1',
      '# option 2: undo with a new commit',
      '$ git revert HEAD'
    ].join('\n'),
    html: svg(edge('a1', p1, p2, 'drawn') + edge('a2', p2, p3, 'drawn') +
      edge('b1', q1, q2) + edge('b2', q2, q3) + edge('b3', q3, q4) +
      '<path id="undo" class="wire undo" d="M 440 326 C 430 372, 340 372, 332 330" pathLength="1" marker-end="url(#m-arrow)"/>') +
      zone('zA', 20, 48, 640, 138, '1 · git reset --hard') +
      zone('zB', 20, 202, 640, 182, '2 · git revert', 'hidden') +
      C('a1c', p1, '2d4f') + C('a2c', p2, '8a1c') + C('a3c', p3, 'c9e1', 'red') +
      B('mainA', p3[0], 92, 'main') + H('headA', hx(p3[0]), 92) +
      I('bug', 362, 133, '🐞 bug', { cls: 'ann hidden' }) +
      I('warn', 430, 133, '⚠ history rewritten', { cls: 'badge red hidden' }) +
      C('b1c', q1, '2d4f', 'hidden') + C('b2c', q2, '8a1c', 'hidden') + C('b3c', q3, 'c9e1', 'red hidden') + C('b4c', q4, '5d0c', 'green hidden') +
      B('mainB', q3[0], 246, 'main', 'hidden') + H('headB', hx(q3[0]), 246, 'hidden') +
      I('undo-l', 470, 346, '↺ undoes <b>c9e1</b>', { cls: 'ann green hidden' }) +
      I('safe', 500, 288, '✓ history kept', { cls: 'badge green hidden' }) +
      moral(398, 'reset erases commits (local only) · revert adds an undo commit (safe to share)'),
    steps: [
      { say: 'Commit <b>c9e1</b> introduced a bug. Let’s undo it.', run: function (a) { a.show('bug'); a.flash('a3c', 'shake'); }, wait: 2300 },
      { line: 1, say: '<code>git reset --hard HEAD~1</code> moves <b>main</b> back one commit…', run: function (a) {
        mvB(a, 'mainA', p2[0], 92); mvH(a, 'headA', p2[0], 92);
      }, wait: 2300 },
      { line: 1, say: '…and the bad commit drops out of history — risky if others already have it.', run: function (a) {
        a.hide('bug'); a.add('a3c a2', 'ghost'); a.show('warn');
      }, wait: 2600 },
      { line: 3, say: '<code>git revert HEAD</code> instead adds a <b>new</b> commit that reverses the change.', run: function (a) {
        a.show('zB b1c b2c b3c mainB headB'); a.draw('b1 b2');
        a.later(500, function () { a.spawn('b4c', 'b3c'); a.draw('b3'); mvB(a, 'mainB', q4[0], 246); mvH(a, 'headB', q4[0], 246); });
      }, wait: 2600 },
      { line: 3, say: 'Nothing is erased, so it’s <b>safe on shared branches</b>.', run: function (a) {
        a.draw('undo'); a.show('undo-l safe'); a.add('b4c', 'glow');
      }, wait: 2600 },
      { say: 'Reset rewrites history; revert records the undo.', run: function (a) { a.rm('b4c', 'glow'); a.show('moral'); }, wait: 3500 }
    ]
  });

  window.GIT_SCENES = S;
})();
