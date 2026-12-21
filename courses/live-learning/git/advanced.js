/* Git track — advanced lessons (cherry-pick, interactive rebase / squash, bisect).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Reuses the commit-graph look from track.css (.cm, .br, .headmk, .wire.edge); extra visuals live in advanced.css (xgit-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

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
  var msg = function (id, cx, y, text, w, cls) {
    w = w || 124;
    return I(id, cx - w / 2, y, text, { w: w, cls: 'xgit-msg ' + (cls || '') });
  };

  var S = [];

  /* ======================= A1. Cherry-pick ======================= */
  var m1 = [110, 150], m2 = [220, 150], m3 = [330, 150], mN = [440, 150];
  var f1 = [330, 290], f2 = [440, 290], f3 = [550, 290];
  S.push({
    id: 'cherry-pick', title: 'Cherry-pick', pillar: 'History', file: 'terminal', lang: 'git',
    tag: 'Copy <b>one</b> commit from another branch onto yours — same change, new commit.',
    code: [
      '$ git log feature --oneline',
      'e2a9 Add search UI',
      '7e3b Fix null check',
      'd4f1 WIP search',
      '$ git switch main',
      '$ git cherry-pick 7e3b',
      '[main 5b0d] Fix null check',
      '$ git log --oneline -1',
      '5b0d (HEAD -> main) Fix null check'
    ].join('\n'),
    html: svg(edge('e1', m1, m2, 'drawn') + edge('e2', m2, m3, 'drawn') + edge('e3', m3, mN, 'green') +
      edge('e4', m2, f1, 'purple drawn') + edge('e5', f1, f2, 'purple drawn') + edge('e6', f2, f3, 'purple drawn') +
      '<path id="same" class="wire dashed xgit-link" d="M 440 178 L 440 262" pathLength="1"/>') +
      C('m1', m1, '4c2e') + C('m2', m2, '9b07') + C('m3', m3, 'a6d8', 'blue') +
      C('mN', mN, '5b0d', 'green hidden') +
      C('f1', f1, 'd4f1', 'purple') + C('f2', f2, '7e3b', 'amber') + C('f3', f3, 'e2a9', 'purple') +
      I('fixmsg', 452, 238, '🐞 Fix null check', { cls: 'xgit-msg xgit-left' }) +
      B('main', m3[0], 96, 'main') + B('feat', f3[0], 326, 'feature', 'purple up') + H('head', hx(f3[0]), 326) +
      I('patch', 590, 176, '<div class="hd">7e3b · its diff</div>' +
        '<div class="xgit-diff del">- if (user.name)</div><div class="xgit-diff add">+ if (user?.name)</div>',
        { w: 190, cls: 'card amber hidden' }) +
      I('newhash', 492, 100, '[main <b>5b0d</b>]', { cls: 'ann green hidden' }) +
      I('samel', 452, 198, 'same diff · new hash', { cls: 'xgit-note hidden' }) +
      I('kept', 600, 278, '7e3b stays on feature', { cls: 'xgit-note hidden' }) +
      moral(398, 'cherry-pick = re-apply one commit’s diff here, as a new commit'),
    steps: [
      { line: [0, 1, 2, 3], say: '<b>feature</b> has three commits; main needs only the bug fix <b>7e3b</b>.', run: function (a) {
        a.flash('f2', 'shake');
      }, wait: 2500 },
      { line: 4, say: '<code>git switch main</code> — the copy will land on the branch HEAD is on.', run: function (a) {
        mvH(a, 'head', m3[0], 96);
      }, wait: 2100 },
      { line: 5, say: 'Git takes the <b>diff</b> 7e3b introduced (vs. its parent)…', run: function (a) {
        a.add('f2', 'glow'); a.spawn('patch', 'f2');
      }, wait: 2400 },
      { line: 5, say: '…and applies it on top of HEAD as a <b>brand-new commit</b>.', run: function (a) {
        a.send('patch', mN, 'patch', 'ok');
        a.later(650, function () { a.spawn('mN', 'f2'); a.draw('e3'); });
      }, wait: 2400 },
      { line: 6, say: '<b>main</b> and HEAD advance to the copy, <b>5b0d</b>.', run: function (a) {
        a.rm('f2', 'glow'); a.hide('patch');
        mvB(a, 'main', mN[0], 96); mvH(a, 'head', mN[0], 96); a.show('newhash');
      }, wait: 2300 },
      { line: [7, 8], say: 'Same change, different parent — so a different hash. The original is untouched.', run: function (a) {
        a.draw('same'); a.show('samel kept'); a.add('mN', 'glow');
      }, wait: 2700 },
      { say: 'Cherry-pick copies a single change; it does not move or merge the branch.', run: function (a) {
        a.rm('mN', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A2. Interactive rebase / squash ======================= */
  var s0 = [90, 110], s1 = [210, 110], s2 = [330, 110], s3 = [450, 110], sN = [210, 280];
  var todoRow = function (k, verb, hash, text) {
    return '<div class="xgit-row"><span class="xgit-verb blue" id="v' + k + '">' + verb + '</span>' +
      '<span class="xgit-h">' + hash + '</span><span class="xgit-t">' + text + '</span></div>';
  };
  var verbRow = function (verb, tone, text) {
    return '<div class="xgit-row"><span class="xgit-verb ' + tone + '">' + verb + '</span><span class="xgit-t">' + text + '</span></div>';
  };
  S.push({
    id: 'squash', title: 'Interactive Rebase / Squash', pillar: 'History', file: 'terminal', lang: 'git',
    tag: 'Rewrite your last few commits: reorder, reword, or <b>squash</b> them into one.',
    code: [
      '$ git log --oneline',
      'b71c oops forgot test',
      '8d2a fix typo',
      '3f1e WIP login',
      '$ git rebase -i HEAD~3',
      'pick 3f1e WIP login',
      'squash 8d2a fix typo',
      'squash b71c oops forgot test',
      '# save & close, then edit the message:',
      'Add login form with tests',
      '$ git log --oneline -1',
      'e94d Add login form with tests'
    ].join('\n'),
    html: svg(edge('e1', s0, s1, 'drawn') + edge('e2', s1, s2, 'drawn') + edge('e3', s2, s3, 'drawn') + edge('eN', s0, sN, 'green')) +
      C('c0', s0, 'a0c3', 'blue') + C('c1', s1, '3f1e', 'amber') + C('c2', s2, '8d2a', 'amber') + C('c3', s3, 'b71c', 'amber') +
      C('cN', sN, 'e94d', 'green hidden') +
      msg('t1', s1[0], 142, 'WIP login') + msg('t2', s2[0], 142, 'fix typo') + msg('t3', s3[0], 142, 'oops forgot test') +
      B('main', s0[0], 50, 'main') + B('feat', s3[0], 50, 'feature', 'purple') + H('head', hx(s3[0]), 50) +
      I('todo', 40, 182, '<div class="hd">git-rebase-todo · oldest first</div>' +
        todoRow(1, 'pick', '3f1e', 'WIP login') + todoRow(2, 'pick', '8d2a', 'fix typo') + todoRow(3, 'pick', 'b71c', 'oops forgot test'),
        { w: 420, cls: 'card gray xgit-ed hidden' }) +
      I('verbs', 490, 182, '<div class="hd">verbs</div>' +
        verbRow('pick', 'blue', 'keep the commit') + verbRow('reword', 'purple', 'keep, edit message') +
        verbRow('squash', 'amber', 'meld into line above') + verbRow('fixup', 'amber', 'meld, drop its msg') +
        verbRow('drop', 'red', 'delete the commit'),
        { w: 290, cls: 'card gray xgit-ed hidden' }) +
      I('editor', 490, 182, '<div class="hd">commit message</div><div id="msgbody" class="xgit-body">' +
        '<div class="xgit-cmt"># combination of 3 commits</div><div>WIP login</div><div>fix typo</div><div>oops forgot test</div></div>',
        { w: 290, cls: 'card green xgit-ed hidden' }) +
      I('nmsg', 248, 271, 'Add login form with tests', { cls: 'xgit-msg xgit-left hidden' }) +
      I('gone', 520, 100, '← no branch points here now', { cls: 'xgit-note hidden' }) +
      I('three', 500, 268, '3 commits → 1', { cls: 'badge green hidden' }) +
      moral(398, 'rebase -i: pick · reword · squash → one clean commit (before you push)'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Three messy commits on <b>feature</b> — not what reviewers want to read.', run: function (a) {
        a.flash('c1 c2 c3', 'shake');
      }, wait: 2400 },
      { line: 4, say: '<code>git rebase -i HEAD~3</code> opens a todo list of the last 3 commits, <b>oldest first</b>.', run: function (a) {
        a.show('todo');
      }, wait: 2500 },
      { line: 5, say: 'Each line gets a verb that says what to do with that commit.', run: function (a) {
        a.show('verbs');
      }, wait: 2700 },
      { line: [6, 7], say: 'Mark the fix-ups <b>squash</b> — each melds into the commit above it.', run: function (a) {
        a.set('v2', 'squash'); a.rm('v2', 'blue'); a.add('v2', 'amber');
        a.later(450, function () { a.set('v3', 'squash'); a.rm('v3', 'blue'); a.add('v3', 'amber'); });
      }, wait: 2500 },
      { line: [8, 9], say: 'Save and close; Git asks for <b>one message</b> for the combined commit.', run: function (a) {
        a.hide('verbs'); a.show('editor');
        a.later(1100, function () { a.set('msgbody', '<div><b>Add login form with tests</b></div>'); });
      }, wait: 2800 },
      { line: 4, say: 'Git replays all three changes as <b>one new commit</b> on the same base.', run: function (a) {
        a.hide('todo editor');
        a.spawn('cN', 'c2'); a.draw('eN');
        a.later(400, function () { a.show('nmsg'); });
      }, wait: 2400 },
      { line: [10, 11], say: '<b>feature</b> now points at <b>e94d</b>; the old commits become unreachable.', run: function (a) {
        mvB(a, 'feat', sN[0], 220); mvH(a, 'head', sN[0], 220);
        a.add('c1 c2 c3 e1 e2 e3', 'ghost'); a.add('e1 e2 e3 t1 t2 t3', 'dim');
        a.show('gone three'); a.add('cN', 'glow');
      }, wait: 2700 },
      { say: 'New hashes mean rewritten history — squash <b>before</b> you push.', run: function (a) {
        a.rm('cN', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A3. Bisect ======================= */
  var N = 16, BY = 200, GX = 55, GAP = 46;
  var bx = function (k) { return GX + (k - 1) * GAP; };             /* centre x of commit k (1 = oldest) */
  var dots = '';
  for (var k = 1; k <= N; k++) {
    dots += I('k' + k, bx(k) - 16, BY - 16, String(k), { w: 32, h: 32, cls: 'cm xgit-sm gray' });
  }
  var paint = function (a, from, to, tone) {
    for (var j = from; j <= to; j++) { a.rm('k' + j, 'gray green red'); a.add('k' + j, tone); }
  };
  var out = function (a, from, to) {
    for (var j = from; j <= to; j++) a.add('k' + j, 'xgit-out');
  };
  var range = function (a, lo, hi, left) {
    a.move('range', bx(lo) - 22, 172);
    a.css('range', 'width', ((hi - lo) * GAP + 44) + 'px');
    a.set('nleft', String(left));
  };
  var head = function (a, k) { a.move('head', bx(k) - 29, 144); };
  var verdict = function (a, k, ok) {
    a.hide('res');
    a.later(700, function () {
      a.move('res', bx(k) - 36, 104);
      a.text('res', ok ? '✓ good' : '✗ bad');
      a.rm('res', 'green red'); a.add('res', ok ? 'green' : 'red');
      a.show('res');
    });
  };
  var halving = [15, 8, 4, 2, 1].map(function (n, j) {
    return (j ? '<span class="xgit-arrow hidden" id="ha' + j + '">→</span>' : '') +
      '<span class="chip hidden" id="h' + j + '">' + n + '</span>';
  }).join('');
  S.push({
    id: 'bisect', title: 'Bisect', pillar: 'Debugging', file: 'terminal', lang: 'git',
    tag: 'Find the commit that broke things with a <b>binary search</b> through history.',
    code: [
      '$ git bisect start',
      '$ git bisect bad            # HEAD is broken',
      '$ git bisect good v1.2      # this worked',
      '# git checks out a midpoint; you test it',
      '$ git bisect good',
      '$ git bisect bad',
      '$ git bisect good',
      '$ git bisect bad',
      '# 3f9a2c1 is the first bad commit',
      '$ git bisect reset'
    ].join('\n'),
    html: svg('<path id="line" class="wire edge drawn" d="M ' + bx(1) + ' ' + BY + ' L ' + bx(N) + ' ' + BY + '" pathLength="1"/>') +
      I('range', bx(2) - 22, 172, '', { w: (N - 2) * GAP + 44, h: 56, cls: 'xgit-range hidden' }) +
      dots +
      I('tagv', bx(1) - 30, 234, 'v1.2', { w: 60, cls: 'xgit-msg' }) +
      I('tagm', bx(N) - 30, 234, 'main', { w: 60, cls: 'xgit-msg' }) +
      H('head', bx(N) - 29, 144, 'dn') +
      I('res', bx(N) - 36, 104, '✗ bad', { w: 72, cls: 'badge red xgit-c hidden' }) +
      I('found', bx(11) - 110, 100, '🐞 first bad: <b>3f9a2c1</b>', { w: 220, cls: 'badge red xgit-c hidden' }) +
      I('stat', 40, 266, '<div class="hd">git bisect</div>' +
        '<div class="field"><i>candidates left</i><b id="nleft">?</b></div>' +
        '<div class="field"><i>tests run</i><b id="ntest">0</b></div>',
        { w: 300, cls: 'card blue' }) +
      I('halve', 370, 266, '<div class="hd">each test halves the range</div><div class="row xgit-halve">' + halving + '</div>',
        { w: 390, cls: 'card purple' }) +
      moral(398, 'bisect = binary search over commits · 16 commits → 4 tests'),
    steps: [
      { say: 'HEAD is broken, but release <b>v1.2</b> worked — 16 commits apart. Which one broke it?', run: function (a) {
        a.flash('head', 'shake');
      }, wait: 2600 },
      { line: [0, 1], say: '<code>git bisect bad</code> marks the current commit (HEAD) as broken.', run: function (a) {
        paint(a, N, N, 'red'); a.show('res');
      }, wait: 2200 },
      { line: 2, say: '<code>git bisect good v1.2</code> marks a known-good commit; the culprit lies between.', run: function (a) {
        paint(a, 1, 1, 'green'); out(a, 1, 1); a.show('range h0'); range(a, 2, N, 15);
      }, wait: 2600 },
      { line: [3, 4], say: 'Git checks out the midpoint, <b>8</b>. You test it: it works, so the bug came <b>later</b>.', run: function (a) {
        head(a, 8); verdict(a, 8, true);
        a.later(900, function () { paint(a, 2, 8, 'green'); out(a, 2, 8); range(a, 9, N, 8); a.set('ntest', '1'); a.show('ha1 h1'); });
      }, wait: 2800 },
      { line: 5, say: 'Midpoint <b>12</b> fails: the culprit is 12 or earlier. Half the range is gone again.', run: function (a) {
        head(a, 12); verdict(a, 12, false);
        a.later(900, function () { paint(a, 12, N, 'red'); out(a, 13, N); range(a, 9, 12, 4); a.set('ntest', '2'); a.show('ha2 h2'); });
      }, wait: 2800 },
      { line: 6, say: 'Commit <b>10</b> works — only 11 and 12 are left.', run: function (a) {
        head(a, 10); verdict(a, 10, true);
        a.later(900, function () { paint(a, 9, 10, 'green'); out(a, 9, 10); range(a, 11, 12, 2); a.set('ntest', '3'); a.show('ha3 h3'); });
      }, wait: 2600 },
      { line: 7, say: 'Commit <b>11</b> fails, and its parent 10 passed…', run: function (a) {
        head(a, 11); verdict(a, 11, false);
        a.later(900, function () { paint(a, 11, 11, 'red'); out(a, 12, 12); range(a, 11, 11, 1); a.set('ntest', '4'); a.show('ha4 h4'); });
      }, wait: 2600 },
      { line: 8, say: '…so <b>commit 11</b> is the first bad commit — found in 4 tests instead of 15.', run: function (a) {
        a.hide('res'); a.show('found'); a.add('k11', 'glow');
      }, wait: 2800 },
      { line: 9, say: '<code>git bisect reset</code> returns HEAD to where you started. Now go fix 11.', run: function (a) {
        head(a, N); a.show('moral');
      }, wait: 3500 }
    ]
  });

  window.LL_ADVANCED = S;
})();
