/* Git track — Intermediate lessons: stash, merge conflicts, tags & semantic versions, reflog.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Reuses the commit-graph look from track.css (.cm, .br, .headmk, .wire.edge, .file, .ann).
 * Every number on stage is computed from the fixed data below (with checks that throw if it drifts),
 * and every step sets its end state explicitly, so fast-forward lands on the same picture as playback.
 * CSS: intermediate.css (every class / id prefixed dgt-m-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };

  /* ---- commit-graph helpers (same shapes as scenes.js) ---- */
  var R = 25;
  var C = function (id, p, hash, cls) {
    return I(id, p[0] - R, p[1] - R, hash, { w: 2 * R, h: 2 * R, cls: 'cm ' + (cls || '') });
  };
  var B = function (id, cx, y, name, cls) {
    return I(id, cx - 42, y, name, { w: 84, cls: 'br ' + (cls || '') });
  };
  var H = function (id, x, y, cls) {
    return I(id, x, y, 'HEAD', { w: 58, cls: 'headmk ' + (cls || '') });
  };
  var hx = function (cx) { return cx - 42 - 64; };
  var mvB = function (a, id, cx, y) { a.move(id, cx - 42, y); };
  var mvH = function (a, id, cx, y) { a.move(id, hx(cx), y); };
  var edge = function (id, p, q, cls) {
    var m = (p[0] + q[0]) / 2;
    var d = p[1] === q[1] ? 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1]
      : 'M ' + p[0] + ' ' + p[1] + ' C ' + m + ' ' + p[1] + ', ' + m + ' ' + q[1] + ', ' + q[0] + ' ' + q[1];
    return '<path id="' + id + '" class="wire edge ' + (cls || '') + '" d="' + d + '" pathLength="1"/>';
  };
  var zone = function (id, x, y, w, h, label, cls) {
    return I(id, x, y, '<span class="region-l">' + label + '</span>', { w: w, h: h, cls: 'region ' + (cls || '') });
  };

  var S = [];

  /* ======================= 1. Stash ======================= */
  /* the unfinished work on `feature`: two tracked edits and one new (untracked) file */
  var ST_F = [
    { n: 'search.js', st: 'M', t: 'amber', tracked: true },
    { n: 'search.css', st: 'M', t: 'amber', tracked: true },
    { n: 'notes.txt', st: '??', t: 'purple', tracked: false }
  ];
  var ST_TRACKED = ST_F.filter(function (f) { return f.tracked; }).length;
  var ST_ALL = ST_F.length;                       /* -u also saves untracked files */
  if (ST_TRACKED !== 2 || ST_ALL !== 3) throw new Error('stash: data');
  var stFiles = ids('dgt-m-st-f', ST_ALL);
  var ST_FY = function (k) { return 104 + k * 50; };
  var stFile = function (f, k) {
    return I('dgt-m-st-f' + k, 40, ST_FY(k), f.n + '<span class="fst" id="dgt-m-st-f' + k + 's">' + f.st + '</span>',
      { w: 200, cls: 'file ' + f.t });
  };
  /* restore / clear the working directory picture */
  var stDirty = function (a) {
    ST_F.forEach(function (f, k) {
      tone(a, 'dgt-m-st-f' + k, f.t); a.text('dgt-m-st-f' + k + 's', f.st); a.show('dgt-m-st-f' + k);
    });
  };
  var stClean = function (a) {
    ST_F.forEach(function (f, k) {
      tone(a, 'dgt-m-st-f' + k, 'gray'); a.text('dgt-m-st-f' + k + 's', '');
      if (!f.tracked) a.hide('dgt-m-st-f' + k);
    });
  };
  var sb = [575, 220], sf = [665, 150], sm = [665, 290], sx = [745, 290];
  S.push({
    level: 'mid', id: 'stash', title: 'Stash', pillar: 'Workflow', file: 'terminal', lang: 'git',
    tag: 'Put unfinished work on a <b>shelf</b>, switch branches with a clean tree, then take it back.',
    code: [
      '$ git status --short',
      ' M search.js',
      ' M search.css',
      '?? notes.txt',
      '$ git switch main',
      'error: local changes would be overwritten',
      '$ git stash push -u -m "wip search"',
      'Saved working directory and index state',
      '$ git status --short    # clean',
      '$ git switch main',
      '$ git commit -am "Fix header typo"',
      '$ git switch feature',
      '$ git stash list',
      'stash@{0}: On feature: wip search',
      '$ git stash pop         # apply + drop',
      '$ git stash list        # empty again'
    ].join('\n'),
    html: svg(edge('dgt-m-st-e1', sb, sf, 'purple drawn') + edge('dgt-m-st-e2', sb, sm, 'drawn') + edge('dgt-m-st-e3', sm, sx, 'green')) +
      zone('dgt-m-st-zw', 20, 56, 260, 324, 'Working directory') +
      zone('dgt-m-st-zs', 296, 56, 220, 324, 'Stash stack') +
      zone('dgt-m-st-zr', 532, 56, 248, 324, 'Repository') +
      ST_F.map(stFile).join('') +
      I('dgt-m-st-err', 40, 268, '✗ switch refused', { cls: 'badge red hidden' }) +
      I('dgt-m-st-ok', 40, 268, '✓ clean: matches the last commit', { cls: 'badge green hidden' }) +
      I('dgt-m-st-empty', 312, 104, 'empty', { w: 188, cls: 'dgt-m-slot' }) +
      I('dgt-m-st-card', 312, 104, '<div class="hd">stash@{0}</div><div class="dgt-m-sub">wip search</div><div class="row">' +
        ST_F.map(function (f) { return '<span class="chip ' + f.t + '">' + f.n + '</span>'; }).join('') + '</div>' +
        '<div class="field"><i>files saved</i><b>' + ST_ALL + '</b></div>',
        { w: 188, cls: 'card purple hidden' }) +
      I('dgt-m-st-note', 312, 300, '<b>pop</b> = apply + drop. <b>apply</b> keeps the entry.', { w: 188, cls: 'dgt-m-note purple hidden' }) +
      C('dgt-m-st-b', sb, '2e7a') + C('dgt-m-st-c1', sf, '6d41', 'purple') + C('dgt-m-st-c2', sm, 'a93f', 'blue') +
      C('dgt-m-st-c3', sx, 'c05e', 'green hidden') +
      B('dgt-m-st-feat', sf[0], 92, 'feature', 'purple') +
      B('dgt-m-st-main', sm[0], 326, 'main', 'up') +
      H('dgt-m-st-head', hx(sf[0]), 92) +
      moral('dgt-m-st-moral', 398, 'stash = a shelf for unfinished work · pop puts it back'),
    steps: [
      { line: [0, 1, 2, 3], say: 'You are halfway through a search feature: <b>2</b> edited files and <b>1</b> new file, nothing committed.', run: function (a) {
        stDirty(a); a.flash(stFiles);
      }, wait: 2600 },
      { line: [4, 5], say: 'An urgent bug on <b>main</b>. But main has a different search.js, so Git <b>refuses</b> to switch and overwrite your edits.', run: function (a) {
        a.show('dgt-m-st-err'); a.flash('dgt-m-st-err', 'shake');
      }, wait: 2800 },
      { line: [6, 7], say: '<code>git stash push -u</code> saves your edits <b>and</b> the untracked file onto the stash stack.', run: function (a) {
        a.hide('dgt-m-st-err');
        stFiles.forEach(function (id) { a.send(id, 'dgt-m-st-card', 'stash', ''); });
        a.later(650, function () { a.hide('dgt-m-st-empty'); a.show('dgt-m-st-card'); stClean(a); });
      }, wait: 2800 },
      { line: 8, say: 'The working directory is <b>clean</b> again: it matches the last commit on feature.', run: function (a) {
        a.hide('dgt-m-st-empty'); a.show('dgt-m-st-card'); stClean(a);
        a.show('dgt-m-st-ok');
      }, wait: 2400 },
      { line: [9, 10], say: 'Now the switch works. Fix the bug on main and commit it.', run: function (a) {
        a.hide('dgt-m-st-ok');
        mvH(a, 'dgt-m-st-head', sm[0], 326);
        a.later(500, function () {
          a.spawn('dgt-m-st-c3', 'dgt-m-st-c2'); a.draw('dgt-m-st-e3');
          mvB(a, 'dgt-m-st-main', sx[0], 326); mvH(a, 'dgt-m-st-head', sx[0], 326);
        });
      }, wait: 2800 },
      { line: 11, say: 'Back to <b>feature</b>. The stash is not on any branch, so it waits for you.', run: function (a) {
        mvH(a, 'dgt-m-st-head', sf[0], 92);
      }, wait: 2400 },
      { line: [12, 13], say: '<code>git stash list</code> shows the shelf. The newest entry is always <b>stash@{0}</b>.', run: function (a) {
        a.add('dgt-m-st-card', 'glow');
      }, wait: 2600 },
      { line: 14, say: '<code>git stash pop</code> puts all <b>' + ST_ALL + '</b> changes back and removes the entry from the stack.', run: function (a) {
        a.rm('dgt-m-st-card', 'glow');
        stFiles.forEach(function (id) { a.send('dgt-m-st-card', id, 'pop', 'ok'); });
        a.later(650, function () { a.hide('dgt-m-st-card'); a.show('dgt-m-st-empty'); stDirty(a); });
      }, wait: 2800 },
      { line: 15, say: 'Use <code>apply</code> instead of <code>pop</code> to keep a copy on the stack. Stash is a shelf, not a place to store work for weeks.', run: function (a) {
        a.rm('dgt-m-st-card', 'glow'); a.hide('dgt-m-st-card'); a.show('dgt-m-st-empty'); stDirty(a);
        a.show('dgt-m-st-note dgt-m-st-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Merge conflicts ======================= */
  /* one line of price.js: main changed the rate, feature renamed the constant */
  var MC_PRICE = 100, MC_RATE = 0.10, MC_HUNKS = 1;
  var MC_TOTAL = Math.round(MC_PRICE * (1 + MC_RATE) * 100) / 100;
  if (MC_TOTAL !== 110 || MC_HUNKS !== 1) throw new Error('merge-conflicts: data');
  var MC_ROWS = [
    { k: 'mk', t: 'red', txt: '<<<<<<< HEAD' },
    { k: 'ours', t: 'blue', txt: 'const TAX = 0.10;' },
    { k: 'mk', t: 'red', txt: '=======' },
    { k: 'theirs', t: 'purple', txt: 'const TAX_RATE = 0.08;' },
    { k: 'mk', t: 'red', txt: '>>>>>>> feature' },
    { k: 'fixed', t: 'green', txt: 'const TAX_RATE = 0.10;' },
    { k: 'code', t: 'gray', txt: 'export const total = p =>' },
    { k: 'code', t: 'gray', txt: '  p * (1 + TAX_RATE);' }
  ];
  var mcRow = function (r, k) {
    return '<div id="dgt-m-mc-r' + k + '" class="dgt-m-ln ' + r.t + (r.k === 'mk' ? ' dgt-m-mk' : '') + (r.k === 'fixed' ? ' dgt-m-x' : '') + '">' +
      r.txt.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</div>';
  };
  var MC_CONFLICT = [0, 1, 2, 3, 4].map(function (k) { return 'dgt-m-mc-r' + k; });
  var mb = [75, 145], mm = [190, 100], mf = [190, 190], mx = [300, 100];
  S.push({
    level: 'mid', id: 'merge-conflicts', title: 'Merge Conflicts', pillar: 'Branching', file: 'terminal', lang: 'git',
    tag: 'When both branches change the <b>same lines</b>, Git stops and asks you to choose.',
    code: [
      '$ git switch main',
      '$ git merge feature',
      'Auto-merging price.js',
      'CONFLICT: Merge conflict in price.js',
      'Automatic merge failed; fix, then commit',
      '$ git status --short',
      'UU price.js          # both modified',
      '$ cat price.js',
      '<<<<<<< HEAD',
      'const TAX = 0.10;',
      '=======',
      'const TAX_RATE = 0.08;',
      '>>>>>>> feature',
      '# edit: keep both intents, drop markers',
      '$ git add price.js   # mark resolved',
      '$ git commit         # merge commit',
      '# (or give up: git merge --abort)'
    ].join('\n'),
    html: svg(edge('dgt-m-mc-e1', mb, mm, 'drawn') + edge('dgt-m-mc-e2', mb, mf, 'purple drawn') +
      edge('dgt-m-mc-e3', mm, mx, 'green') + edge('dgt-m-mc-e4', mf, mx, 'green')) +
      C('dgt-m-mc-b', mb, '5a0e') + C('dgt-m-mc-m', mm, '91cd', 'blue') + C('dgt-m-mc-f', mf, 'e47b', 'purple') +
      C('dgt-m-mc-x', mx, '?', 'green ghost hidden') +
      B('dgt-m-mc-main', mm[0], 50, 'main') + H('dgt-m-mc-head', hx(mm[0]), 50) +
      B('dgt-m-mc-feat', mf[0], 226, 'feature', 'purple up') +
      I('dgt-m-mc-cf', 248, 150, '⚠ CONFLICT', { cls: 'badge red hidden' }) +
      I('dgt-m-mc-3w', 20, 266, '<div class="hd">one line, three versions</div>' +
        '<div class="field"><i>base</i><b>TAX = 0.08</b></div>' +
        '<div class="field blue"><i>main</i><b>TAX = 0.10</b></div>' +
        '<div class="field purple"><i>feature</i><b>TAX_RATE = 0.08</b></div>',
        { w: 350, cls: 'card gray hidden' }) +
      I('dgt-m-mc-ed', 400, 36, '<div class="hd">price.js</div>' + MC_ROWS.map(mcRow).join(''), { w: 380, cls: 'card gray hidden' }) +
      I('dgt-m-mc-ok', 414, 162, '✓ total(' + MC_PRICE + ') = ' + MC_TOTAL.toFixed(2), { cls: 'badge green hidden' }) +
      I('dgt-m-mc-st', 400, 282, '<div class="hd">git status</div>' +
        '<div class="field"><i>price.js</i><b id="dgt-m-mc-s1">UU · both modified</b></div>' +
        '<div class="field"><i>conflicts left</i><b id="dgt-m-mc-s2">' + MC_HUNKS + '</b></div>',
        { w: 380, cls: 'card red hidden' }) +
      moral('dgt-m-mc-moral', 398, 'A conflict is a question: you decide, git add, git commit'),
    steps: [
      { line: 0, say: '<b>main</b> and <b>feature</b> both started from <b>5a0e</b>, and both changed the same line of price.js.', run: function (a) {
        a.flash('dgt-m-mc-m dgt-m-mc-f');
      }, wait: 2600 },
      { line: [1, 2], say: '<code>git merge</code> compares each side with their <b>common base</b>, line by line.', run: function (a) {
        a.show('dgt-m-mc-3w dgt-m-mc-x'); a.add('dgt-m-mc-b', 'glow');
      }, wait: 2800 },
      { line: [3, 4], say: 'Both sides changed that line in different ways, so Git cannot pick one. The merge <b>pauses</b>.', run: function (a) {
        a.rm('dgt-m-mc-b', 'glow'); a.show('dgt-m-mc-cf'); a.flash('dgt-m-mc-cf', 'shake');
      }, wait: 2800 },
      { line: [5, 6], say: '<code>git status</code> marks the file <b>UU</b>: changed on both sides, not resolved yet.', run: function (a) {
        a.show('dgt-m-mc-st');
      }, wait: 2600 },
      { line: [7, 8, 9, 10, 11, 12], say: 'Git writes <b>both</b> versions into the file, between conflict markers.', run: function (a) {
        a.show('dgt-m-mc-ed');
      }, wait: 2800 },
      { line: [8, 9], say: 'Between <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> and <code>=======</code> is <b>your</b> side: main raised the rate to 0.10.', run: function (a) {
        a.add('dgt-m-mc-r0 dgt-m-mc-r1', 'dgt-m-hot');
      }, wait: 2800 },
      { line: [10, 11, 12], say: 'Below <code>=======</code> is <b>their</b> side: feature renamed TAX to <b>TAX_RATE</b>.', run: function (a) {
        a.rm('dgt-m-mc-r0 dgt-m-mc-r1', 'dgt-m-hot'); a.add('dgt-m-mc-r3 dgt-m-mc-r4', 'dgt-m-hot');
      }, wait: 2800 },
      { line: 13, say: 'Keep what <b>both</b> meant: the new name and the new rate. Delete the markers. Then check it works.', run: function (a) {
        a.rm(MC_CONFLICT, 'dgt-m-hot'); a.add(MC_CONFLICT, 'dgt-m-x');
        a.rm('dgt-m-mc-r5', 'dgt-m-x'); a.add('dgt-m-mc-r5', 'dgt-m-hot');
        a.later(500, function () { a.show('dgt-m-mc-ok'); });
      }, wait: 3000 },
      { line: 14, say: '<code>git add</code> tells Git the file is resolved. No conflicts are left.', run: function (a) {
        a.rm('dgt-m-mc-r5', 'dgt-m-hot');
        tone(a, 'dgt-m-mc-st', 'green');
        a.set('dgt-m-mc-s1', 'M · resolved'); a.set('dgt-m-mc-s2', String(MC_HUNKS - 1));
      }, wait: 2600 },
      { line: [15, 16], say: '<code>git commit</code> creates the merge commit with <b>two parents</b>. Stuck? <code>git merge --abort</code> goes back.', run: function (a) {
        a.hide('dgt-m-mc-cf');
        a.draw('dgt-m-mc-e3 dgt-m-mc-e4'); a.rm('dgt-m-mc-x', 'ghost'); a.text('dgt-m-mc-x', 'c2f8'); a.add('dgt-m-mc-x', 'glow');
        mvB(a, 'dgt-m-mc-main', mx[0], 50); mvH(a, 'dgt-m-mc-head', mx[0], 50);
        a.show('dgt-m-mc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Tags & semantic versions ======================= */
  var TG_H = ['4f1a', '8c2d', 'b6e0', 'd93b', '7c3e'];
  /* releases: commit index + kind of change since the last release */
  var TG_REL = [{ c: 0, kind: 'init' }, { c: 1, kind: 'fix' }, { c: 2, kind: 'feat' }, { c: 3, kind: 'break' }];
  var TG_POS = { break: 0, feat: 1, fix: 2 };   /* which number moves */
  var bump = function (v, kind) {
    if (kind === 'break') return [v[0] + 1, 0, 0];
    if (kind === 'feat') return [v[0], v[1] + 1, 0];
    if (kind === 'fix') return [v[0], v[1], v[2] + 1];
    return v.slice();
  };
  var TG_V = [];
  TG_REL.forEach(function (r, k) { TG_V.push(k ? bump(TG_V[k - 1], r.kind) : [1, 0, 0]); });
  var TG_S = TG_V.map(function (v) { return 'v' + v.join('.'); });
  var TG_LAST = TG_REL[TG_REL.length - 1].c, TG_TIP = TG_H.length - 1;
  var TG_AHEAD = TG_TIP - TG_LAST;
  var TG_DESC = TG_S[TG_S.length - 1] + '-' + TG_AHEAD + '-g' + TG_H[TG_TIP];
  if (TG_S.join() !== 'v1.0.0,v1.0.1,v1.1.0,v2.0.0' || TG_DESC !== 'v2.0.0-1-g7c3e') throw new Error('tags-semver: data');
  /* one whole sentence per kind of change (display text; chosen by key, never compared) */
  var TG_WHY = {
    init: 'first release',
    fix: 'bug fix → PATCH + 1',
    feat: 'new feature → MINOR + 1, PATCH = 0',
    break: 'breaking change → MAJOR + 1, others = 0'
  };
  var TG_Y = 232;
  var tgP = function (k) { return [100 + k * 140, TG_Y]; };
  var TG_DET = TG_REL[2].c;                      /* the release we look at in detached mode */
  var tgShow = function (a, r) {
    var v = TG_V[r], kind = TG_REL[r].kind;
    a.set('dgt-m-tg-ver', TG_S[r]);
    range(3).forEach(function (d) {
      a.set('dgt-m-tg-d' + d, String(v[d]));
      if (TG_POS[kind] === d) a.add('dgt-m-tg-b' + d, 'dgt-m-on'); else a.rm('dgt-m-tg-b' + d, 'dgt-m-on');
    });
    a.text('dgt-m-tg-why', TG_WHY[kind]);
  };
  /* make commit c and the release tag r appear */
  var tgCommit = function (a, c) {
    a.spawn('dgt-m-tg-c' + c, 'dgt-m-tg-c' + (c - 1)); a.draw('dgt-m-tg-e' + c);
    mvB(a, 'dgt-m-tg-main', tgP(c)[0], 268); mvH(a, 'dgt-m-tg-head', tgP(c)[0], 268);
  };
  var tgTag = function (a, r) { a.show('dgt-m-tg-t' + r); tgShow(a, r); };
  var digit = function (d, label) {
    return '<div class="dgt-m-d" id="dgt-m-tg-b' + d + '"><b id="dgt-m-tg-d' + d + '">' + TG_V[0][d] + '</b><small>' + label + '</small></div>';
  };
  S.push({
    level: 'mid', id: 'tags-semver', title: 'Tags & Versions', pillar: 'Releases', file: 'terminal', lang: 'git',
    tag: 'A <b>tag</b> is a label that never moves. <b>MAJOR.MINOR.PATCH</b> tells users what changed.',
    code: [
      '$ git tag -a v1.0.0 -m "First release"',
      '$ git commit -m "fix: rounding bug"',
      '$ git tag -a v1.0.1 -m "Patch release"',
      '$ git commit -m "feat: CSV export"',
      '$ git tag -a v1.1.0 -m "Minor release"',
      '$ git commit -m "feat!: new API (breaking)"',
      '$ git tag -a v2.0.0 -m "Major release"',
      '$ git commit -m "docs: update readme"',
      '$ git describe --tags',
      'v2.0.0-1-g7c3e',
      '$ git push --follow-tags',
      '$ git switch --detach v1.1.0',
      '# semver: MAJOR.MINOR.PATCH',
      '# fix: PATCH · feat: MINOR · feat!: MAJOR'
    ].join('\n'),
    html: svg(range(TG_H.length - 1).map(function (k) { return edge('dgt-m-tg-e' + (k + 1), tgP(k), tgP(k + 1)); }).join('')) +
      I('dgt-m-tg-sv', 20, 16, '<div class="hd">semver · <span id="dgt-m-tg-ver">' + TG_S[0] + '</span></div>' +
        '<div class="dgt-m-sv">' + digit(0, 'MAJOR') + digit(1, 'MINOR') + digit(2, 'PATCH') + '</div>' +
        '<div class="dgt-m-why" id="dgt-m-tg-why">' + TG_WHY.init + '</div>', { w: 360, cls: 'card amber hidden' }) +
      I('dgt-m-tg-or', 540, 40, '<div class="hd">origin · tags</div><div class="row">' +
        TG_S.map(function (s, r) { return '<span class="chip amber hidden" id="dgt-m-tg-o' + r + '">' + s + '</span>'; }).join('') + '</div>',
        { w: 240, h: 100, cls: 'card gray' }) +
      TG_H.map(function (h, k) { return C('dgt-m-tg-c' + k, tgP(k), h, k ? 'blue hidden' : 'blue'); }).join('') +
      TG_REL.map(function (r, k) { return I('dgt-m-tg-t' + k, tgP(r.c)[0] - 38, 166, TG_S[k], { w: 76, cls: 'dgt-m-tag hidden' }); }).join('') +
      B('dgt-m-tg-main', tgP(0)[0], 268, 'main', 'up') + H('dgt-m-tg-head', hx(tgP(0)[0]), 268) +
      I('dgt-m-tg-note', 420, 316, 'A <b>branch</b> moves with every commit. A <b>tag</b> stays on its commit.', { w: 360, cls: 'dgt-m-note amber hidden' }) +
      I('dgt-m-tg-desc', 20, 290, '<div class="hd">git describe --tags → ' + TG_DESC + '</div>' +
        '<div class="field"><i>nearest tag</i><b>' + TG_S[TG_S.length - 1] + '</b></div>' +
        '<div class="field"><i>commits since that tag</i><b>' + TG_AHEAD + '</b></div>',
        { w: 380, cls: 'card blue hidden' }) +
      I('dgt-m-tg-det', tgP(TG_DET)[0] + 40, 268, 'detached HEAD at ' + TG_S[2], { cls: 'badge purple hidden' }) +
      moral('dgt-m-tg-moral', 398, 'Branches move · tags mark releases for good'),
    steps: [
      { line: 0, say: '<code>git tag -a v1.0.0</code> puts a fixed label on today’s commit: the first release.', run: function (a) {
        a.show('dgt-m-tg-sv'); tgTag(a, 0);
      }, wait: 2800 },
      { line: 1, say: 'A new commit moves <b>main</b> forward. The tag <b>stays</b> on its commit.', run: function (a) {
        tgCommit(a, 1); a.show('dgt-m-tg-note');
      }, wait: 2600 },
      { line: 2, say: 'It was only a <b>bug fix</b>, so the PATCH number goes up: <b>' + TG_S[1] + '</b>.', run: function (a) {
        tgTag(a, 1);
      }, wait: 2800 },
      { line: [3, 4], say: 'A <b>new feature</b> that breaks nothing: MINOR goes up and PATCH resets → <b>' + TG_S[2] + '</b>.', run: function (a) {
        tgCommit(a, 2); a.later(500, function () { tgTag(a, 2); });
      }, wait: 3000 },
      { line: [5, 6], say: 'A <b>breaking</b> change: MAJOR goes up, the rest reset → <b>' + TG_S[3] + '</b>. Users know to read the notes.', run: function (a) {
        tgCommit(a, 3); a.later(500, function () { tgTag(a, 3); });
      }, wait: 3000 },
      { line: [7, 8, 9], say: 'One more commit. <code>git describe</code> names it from the nearest tag: <b>' + TG_AHEAD + '</b> commit after ' + TG_S[3] + '.', run: function (a) {
        tgCommit(a, TG_TIP); a.hide('dgt-m-tg-note'); a.show('dgt-m-tg-desc');
      }, wait: 3000 },
      { line: 10, say: 'Tags are not pushed by default. <code>--follow-tags</code> sends the annotated tags with the commits.', run: function (a) {
        TG_REL.forEach(function (r, k) { a.send('dgt-m-tg-t' + k, 'dgt-m-tg-or', TG_S[k], ''); });
        a.later(700, function () { a.show(ids('dgt-m-tg-o', TG_S.length)); });
      }, wait: 2800 },
      { line: 11, say: 'Need the old release? Switch to its tag. HEAD is <b>detached</b>: new commits here belong to no branch.', run: function (a) {
        a.show(ids('dgt-m-tg-o', TG_S.length));
        a.hide('dgt-m-tg-desc');
        a.add('dgt-m-tg-head', 'dgt-m-up'); a.move('dgt-m-tg-head', tgP(TG_DET)[0] - 29, 268);
        a.show('dgt-m-tg-det'); a.add('dgt-m-tg-c' + TG_DET, 'glow');
      }, wait: 3000 },
      { line: [12, 13], say: 'Tag every release with MAJOR.MINOR.PATCH, so anyone can find and rebuild exactly what shipped.', run: function (a) {
        a.rm('dgt-m-tg-c' + TG_DET, 'glow'); a.show('dgt-m-tg-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Reflog ======================= */
  var RL_C = [
    { h: '0a9c', m: 'Initial' }, { h: 'a1b2', m: 'Add table' }, { h: 'c3d4', m: 'Add filters' }, { h: 'e5f6', m: 'Add charts' }
  ];
  var RL_TIP = RL_C.length - 1, RL_BACK = 2;     /* reset --hard HEAD~2 */
  var RL_TO = RL_TIP - RL_BACK;
  var reach = function (tip) { var n = 0; for (var k = tip; k >= 0; k--) n++; return n; };   /* linear history: walk parents */
  if (RL_C[RL_TO].h !== 'a1b2' || reach(RL_TIP) !== 4 || reach(RL_TO) !== 2) throw new Error('reflog: data');
  /* reflog rows, newest first; the last one (k = 4) is written by the rescue */
  var RL_ROWS = [
    { h: RL_C[RL_TO].h, w: 'reset: moving to HEAD~' + RL_BACK },
    { h: RL_C[3].h, w: 'commit: ' + RL_C[3].m },
    { h: RL_C[2].h, w: 'commit: ' + RL_C[2].m },
    { h: RL_C[1].h, w: 'commit: ' + RL_C[1].m },
    { h: RL_C[RL_TIP].h, w: 'reset: moving to HEAD@{1}' }
  ];
  var RL_Y = function (slot) { return 76 + slot * 44; };
  var rlP = function (k) { return [70 + k * 120, 150]; };
  var rlLog = function (a, tip) {
    RL_C.forEach(function (c, k) { if (k <= tip) a.rm('dgt-m-rl-l' + k, 'dgt-m-gone'); else a.add('dgt-m-rl-l' + k, 'dgt-m-gone'); });
    a.set('dgt-m-rl-n', String(reach(tip)));
  };
  var rlGhost = ['dgt-m-rl-c2', 'dgt-m-rl-c3', 'dgt-m-rl-e2', 'dgt-m-rl-e3', 'dgt-m-rl-m2', 'dgt-m-rl-m3'];
  S.push({
    level: 'mid', id: 'reflog', title: 'Reflog: Undo Almost Anything', pillar: 'Undoing', file: 'terminal', lang: 'git',
    tag: 'Git keeps a local diary of every place <b>HEAD</b> has been. Lost commits are usually still there.',
    code: [
      '$ git log --oneline',
      'e5f6 (HEAD -> main) Add charts',
      'c3d4 Add filters',
      'a1b2 Add table',
      '$ git reset --hard HEAD~2    # oops',
      '$ git log --oneline',
      'a1b2 (HEAD -> main) Add table',
      '$ git reflog',
      'a1b2 HEAD@{0}: reset: moving to HEAD~2',
      'e5f6 HEAD@{1}: commit: Add charts',
      'c3d4 HEAD@{2}: commit: Add filters',
      'a1b2 HEAD@{3}: commit: Add table',
      '$ git reset --hard HEAD@{1}  # e5f6',
      '$ git log --oneline -1',
      'e5f6 (HEAD -> main) Add charts',
      '# or keep both: git branch rescue e5f6'
    ].join('\n'),
    html: svg(range(RL_TIP).map(function (k) { return edge('dgt-m-rl-e' + (k + 1), rlP(k), rlP(k + 1), 'drawn'); }).join('')) +
      RL_C.map(function (c, k) { return C('dgt-m-rl-c' + k, rlP(k), c.h, k === RL_TIP ? 'blue' : ''); }).join('') +
      RL_C.map(function (c, k) { return I('dgt-m-rl-m' + k, rlP(k)[0] - 50, 182, c.m, { w: 100, cls: 'dgt-m-msg' }); }).join('') +
      B('dgt-m-rl-main', rlP(RL_TIP)[0], 92, 'main') + H('dgt-m-rl-head', hx(rlP(RL_TIP)[0]), 92) +
      I('dgt-m-rl-un', 266, 92, 'unreachable, not deleted', { cls: 'ann hidden' }) +
      I('dgt-m-rl-log', 20, 232, '<div class="hd">git log --oneline</div><div class="row">' +
        RL_C.map(function (c, k) { return '<span class="chip blue" id="dgt-m-rl-l' + k + '">' + c.h + '</span>'; }).reverse().join('') + '</div>' +
        '<div class="field"><i>commits reachable from main</i><b id="dgt-m-rl-n">' + reach(RL_TIP) + '</b></div>',
        { w: 440, cls: 'card blue' }) +
      I('dgt-m-rl-box', 500, 36, '<div class="hd">git reflog</div>', { w: 280, h: 300, cls: 'card purple hidden' }) +
      RL_ROWS.map(function (r, k) {
        var slot = k === RL_ROWS.length - 1 ? 0 : k;
        return I('dgt-m-rl-r' + k, 512, RL_Y(slot), '<b id="dgt-m-rl-r' + k + 'n">HEAD@{' + slot + '}</b> <code>' + r.h + '</code><small>' + r.w + '</small>',
          { w: 256, cls: 'dgt-m-rl purple hidden' });
      }).join('') +
      I('dgt-m-rl-note', 20, 342, 'Safer: <code>git branch rescue e5f6</code> puts a name on it. The reflog is <b>local</b> and old entries expire (90 days by default).',
        { w: 460, cls: 'dgt-m-note purple hidden' }) +
      moral('dgt-m-rl-moral', 398, 'Lost a commit? git reflog → find it → reset or branch to it'),
    steps: [
      { line: [0, 1, 2, 3], say: '<b>main</b> has ' + reach(RL_TIP) + ' commits. The last two are today’s work.', run: function (a) {
        rlLog(a, RL_TIP); a.flash('dgt-m-rl-c2 dgt-m-rl-c3');
      }, wait: 2600 },
      { line: 4, say: 'A typo: <code>git reset --hard HEAD~2</code> moves main <b>back two</b> commits.', run: function (a) {
        mvB(a, 'dgt-m-rl-main', rlP(RL_TO)[0], 92); mvH(a, 'dgt-m-rl-head', rlP(RL_TO)[0], 92);
        a.add(rlGhost, 'ghost'); a.add(rlGhost, 'dim');
      }, wait: 2800 },
      { line: [5, 6], say: '<code>git log</code> now shows only <b>' + reach(RL_TO) + '</b> commits. Today’s work looks gone.', run: function (a) {
        rlLog(a, RL_TO); tone(a, 'dgt-m-rl-log', 'red');
      }, wait: 2800 },
      { line: 7, say: 'It is not. Every time HEAD moves, Git writes a line in the <b>reflog</b>.', run: function (a) {
        a.show('dgt-m-rl-box dgt-m-rl-un');
        a.show(ids('dgt-m-rl-r', RL_ROWS.length - 1));
      }, wait: 2800 },
      { line: 8, say: '<b>HEAD@{0}</b> is the newest entry: the reset you just did.', run: function (a) {
        a.add('dgt-m-rl-r0', 'glow');
      }, wait: 2600 },
      { line: 9, say: '<b>HEAD@{1}</b> is where HEAD was just before: <b>e5f6</b>, your last good commit.', run: function (a) {
        a.rm('dgt-m-rl-r0', 'glow'); a.add('dgt-m-rl-r1 dgt-m-rl-c3', 'glow');
      }, wait: 2800 },
      { line: 12, say: '<code>git reset --hard HEAD@{1}</code> moves main back there. The reset itself gets a new reflog line.', run: function (a) {
        a.rm('dgt-m-rl-r1 dgt-m-rl-c3', 'glow'); a.hide('dgt-m-rl-un');
        a.rm(rlGhost, 'ghost dim');
        mvB(a, 'dgt-m-rl-main', rlP(RL_TIP)[0], 92); mvH(a, 'dgt-m-rl-head', rlP(RL_TIP)[0], 92);
        range(RL_ROWS.length - 1).forEach(function (k) {
          a.move('dgt-m-rl-r' + k, 512, RL_Y(k + 1)); a.set('dgt-m-rl-r' + k + 'n', 'HEAD@{' + (k + 1) + '}');
        });
        a.show('dgt-m-rl-r4'); a.add('dgt-m-rl-r4', 'glow');
      }, wait: 3000 },
      { line: [13, 14], say: '<code>git log</code> shows all <b>' + reach(RL_TIP) + '</b> commits again. Nothing was lost.', run: function (a) {
        a.rm('dgt-m-rl-r4', 'glow');
        rlLog(a, RL_TIP); tone(a, 'dgt-m-rl-log', 'green');
      }, wait: 2600 },
      { line: 15, say: 'Act soon: the reflog is only on your machine, and unreachable commits are cleaned up after a while.', run: function (a) {
        a.show('dgt-m-rl-note dgt-m-rl-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'stash': {
      facts: [
        ['<code>git stash push</code>', 'Saves staged and unstaged changes to tracked files, then resets the working tree to HEAD.'],
        ['<code>-u</code> / <code>-a</code>', '<code>-u</code> also saves untracked files; <code>-a</code> adds ignored files too.'],
        ['The stack', 'Newest entry is <code>stash@{0}</code>; older ones move down to <code>{1}</code>, <code>{2}</code>…'],
        ['<code>pop</code> vs <code>apply</code>', '<code>pop</code> applies and drops the entry; <code>apply</code> keeps it, so you can apply it elsewhere too.']
      ],
      pitfalls: [
        'Plain <code>git stash</code> leaves untracked files behind — new files stay in the folder and follow you to the other branch.',
        '<code>pop</code> can hit a conflict; the entry is then <b>kept</b>, so fix the files and run <code>git stash drop</code> yourself.',
        'Stashes have no branch and are easy to forget; a stack of ten unnamed WIP entries is a sign you needed a branch.'
      ],
      uses: [
        'Switching to fix an urgent bug while a feature is half done.',
        '<code>git stash</code> → <code>git pull</code> → <code>git stash pop</code> when a pull refuses because of local edits.',
        '<code>git stash branch new-name</code> to turn a stash into a proper branch.'
      ],
      interview: [
        { q: 'Where is a stash stored?', a: 'As special commits referenced by <code>refs/stash</code> (with the reflog for older entries). It is local and is not pushed.' },
        { q: 'How do you stash only some files?', a: '<code>git stash push -- path/to/file</code>, or <code>git stash push -p</code> to pick hunks interactively.' },
        { q: 'When is a WIP commit better than a stash?', a: 'When the work will wait more than a few minutes: a commit on a branch is named, visible in log, and can be pushed as a backup.' }
      ]
    },

    'merge-conflicts': {
      facts: [
        ['When', 'Both sides changed the same lines (or one edited and the other deleted a file) since the merge base.'],
        ['Markers', '<code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> ours · <code>=======</code> · <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> theirs. With <code>merge.conflictStyle=zdiff3</code> the base is shown too.'],
        ['Resolve', 'Edit the file, remove every marker, <code>git add</code> it, then <code>git commit</code>.'],
        ['Escape', '<code>git merge --abort</code> returns to the state before the merge started.']
      ],
      pitfalls: [
        'Picking one side blindly (“accept ours”) can silently undo a teammate’s change — read both.',
        'Committing a file that still contains markers; search for <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> before you commit.',
        'A file that merges cleanly can still be wrong (e.g. a renamed function used by new code) — run the tests after a merge.'
      ],
      uses: [
        'Merging a long-lived feature branch into main.',
        'Rebasing: the same markers appear, once per replayed commit; then <code>git rebase --continue</code>.',
        'Small, frequent merges and short-lived branches to keep conflicts rare and small.'
      ],
      interview: [
        { q: 'What do “ours” and “theirs” mean during a merge?', a: '“Ours” is the branch you are on (HEAD); “theirs” is the branch being merged in. During a rebase they are swapped, which surprises many people.' },
        { q: 'Why does Git need the merge base?', a: 'To know who changed what. A line changed on only one side is taken automatically; only lines changed on both sides conflict.' },
        { q: 'How can you reduce merge conflicts on a team?', a: 'Short-lived branches, merging main into them often, small focused commits, shared formatting rules, and splitting very large files.' }
      ]
    },

    'tags-semver': {
      facts: [
        ['Lightweight tag', '<code>git tag v1.0.0</code>: just a name for a commit.'],
        ['Annotated tag', '<code>git tag -a</code>: a real object with author, date and message; can be signed with <code>-s</code>.'],
        ['Semver', 'MAJOR = breaking change · MINOR = new compatible feature · PATCH = compatible bug fix.'],
        ['Pushing', 'Tags are not pushed by default: <code>git push origin v1.0.0</code> or <code>--follow-tags</code>.']
      ],
      pitfalls: [
        'Moving or deleting a tag others already fetched — their copies keep the old one. Make a new version instead.',
        '<code>git push --tags</code> pushes every local tag, including throwaway lightweight ones.',
        'Calling a breaking change a MINOR release; users who allow <code>^1.2.0</code> updates will break.'
      ],
      uses: [
        'Marking every release so the exact shipped code can be rebuilt.',
        'CI pipelines that build and publish a package when a <code>v*</code> tag is pushed.',
        'Conventional commit messages (<code>fix:</code>, <code>feat:</code>, <code>feat!:</code>) to compute the next version automatically.'
      ],
      interview: [
        { q: 'Tag vs branch?', a: 'Both point at a commit, but a branch moves forward with new commits; a tag is meant to stay fixed forever.' },
        { q: 'What does version 0.y.z mean in semver?', a: 'Initial development: anything may change at any time, so the public API should not be considered stable yet.' },
        { q: 'What does <code>git describe</code> output?', a: 'The nearest reachable tag, the number of commits since it, and a short hash, e.g. <code>v2.0.0-1-g7c3e</code>. Useful as a build version.' }
      ]
    },

    'reflog': {
      facts: [
        ['What it records', 'Every move of HEAD and of each branch: commits, resets, checkouts, rebases, merges.'],
        ['Names', '<code>HEAD@{2}</code> = where HEAD was two moves ago; <code>main@{yesterday}</code> works too.'],
        ['Local only', 'Each clone has its own reflog; it is never pushed or fetched.'],
        ['Expiry', 'By default entries last 90 days, and 30 days for commits no branch can reach; then <code>git gc</code> may delete them.']
      ],
      pitfalls: [
        'Uncommitted changes lost by <code>reset --hard</code> are <b>not</b> in the reflog — only commits are.',
        'Using <code>HEAD@{1}</code> after more moves: the numbers shift every time HEAD moves, so check the list first.',
        'A fresh clone has no history of your old moves — the reflog cannot help on another machine.'
      ],
      uses: [
        'Undoing a bad <code>reset</code>, <code>rebase</code> or <code>commit --amend</code>.',
        'Recovering a branch deleted with <code>git branch -D</code>.',
        '<code>ORIG_HEAD</code> as a quick shortcut back after a reset, merge or rebase.'
      ],
      interview: [
        { q: 'You force-deleted a branch by mistake. How do you get it back?', a: 'Find its last commit in <code>git reflog</code> (look for the checkout or commit lines), then <code>git branch name &lt;hash&gt;</code>.' },
        { q: 'Reflog vs log?', a: '<code>git log</code> follows parent links from a commit; <code>git reflog</code> lists where HEAD itself has been, including commits no branch reaches any more.' }
      ]
    }
  });
})();
