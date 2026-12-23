/* Git track — hands-on live labs. Engine: LL.renderLab in assets/js/player.js.
 * A small in-browser Git model (commits, parents, branches, HEAD) drives the commit-graph labs;
 * every button runs the real operation on that model, so the graph is never a canned picture. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  var LABS = window.LL_LABS;

  /* ---- tiny local drawing kit ---- */
  function kit(L) {
    var K = {};
    K.T = function (x, y, s, o) {
      o = o || {};
      var st = 'font-size:' + (o.fs || 15) + 'px;' + (o.c ? 'fill:' + o.c + ';' : '') + (o.w ? 'font-weight:' + o.w + ';' : '') + (o.mono ? 'font-family:var(--mono);' : '');
      var e = L.svg('text', { x: x, y: y, 'text-anchor': o.a || 'start', 'dominant-baseline': o.b || 'auto', style: st }, o.p || K.p);
      e.textContent = s; return e;
    };
    K.R = function (x, y, w, h, o) {
      o = o || {};
      return L.svg('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), rx: o.rx == null ? 8 : o.rx,
        style: 'fill:' + (o.f || 'var(--surface)') + ';stroke:' + (o.s || 'var(--line-strong)') + ';stroke-width:' + (o.sw == null ? 1.5 : o.sw) + ';' + (o.fo != null ? 'fill-opacity:' + o.fo + ';' : '') }, o.p || K.p);
    };
    K.Ln = function (x1, y1, x2, y2, o) {
      o = o || {};
      return L.svg('line', { x1: x1, y1: y1, x2: x2, y2: y2, style: 'stroke:' + (o.s || 'var(--line-strong)') + ';stroke-width:' + (o.sw || 2) + ';' + (o.d ? 'stroke-dasharray:' + o.d + ';' : '') + (o.op != null ? 'opacity:' + o.op : '') }, o.p || K.p);
    };
    K.C = function (cx, cy, r, o) {
      o = o || {};
      return L.svg('circle', { cx: cx, cy: cy, r: r, style: 'fill:' + (o.f || L.color('blue')) + ';stroke:' + (o.s || 'var(--surface)') + ';stroke-width:' + (o.sw == null ? 2 : o.sw) }, o.p || K.p);
    };
    K.P = function (d, o) {
      o = o || {};
      return L.svg('path', { d: d, style: 'fill:' + (o.f || 'none') + ';stroke:' + (o.s || L.color('blue')) + ';stroke-width:' + (o.sw || 2.5) + ';stroke-linejoin:round;' + (o.d ? 'stroke-dasharray:' + o.d + ';' : '') + (o.fo != null ? 'fill-opacity:' + o.fo : '') }, o.p || K.p);
    };
    K.G = function (p) { return L.svg('g', {}, p); };
    return K;
  }
  var red = '#D3261F', blue = '#3B7DD8', amber = '#E8962E', purple = '#9B5FC0', teal = '#0FA38F', green = '#2E9E4F';
  var MUTED = 'var(--muted)';
  /* a text field in the control panel (redraws on every keystroke) */
  function textIn(L, label, value) {
    var w = document.createElement('label'); w.className = 'lab-f';
    w.innerHTML = '<span class="lab-l"><span>' + label + '</span></span><input class="lb-in" spellcheck="false" autocomplete="off">';
    L.panel.appendChild(w);
    var i = w.querySelector('input'); i.value = value; i.setAttribute('aria-label', label);
    i.addEventListener('input', L.update);
    return i;
  }
  var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var sm = function (t) { return '<span class="lb-sm">' + t + '</span>'; };

  /* ---------------- a tiny Git model ---------------- */
  function Repo() {
    this.c = {}; this.order = []; this.refs = {}; this.head = 'main'; this.n = 0; this.lanes = { main: 0 };
  }
  Repo.prototype.hash = function () {
    this.n++;
    var h = (Math.imul(this.n * 2654435761, 97) >>> 0).toString(16);
    return ('0000000' + h).slice(-7);
  };
  Repo.prototype.add = function (msg, parents, lane, extra) {
    var id = this.hash();
    this.c[id] = { id: id, msg: msg, p: parents, lane: lane, i: this.order.length, ghost: false, from: extra || null };
    this.order.push(id); return id;
  };
  Repo.prototype.commit = function (msg) {
    var b = this.head, tip = this.refs[b];
    var id = this.add(msg, tip ? [tip] : [], this.lanes[b]);
    this.refs[b] = id; return id;
  };
  Repo.prototype.branch = function (name) {
    if (this.refs[name]) return false;
    this.refs[name] = this.refs[this.head];
    this.lanes[name] = Object.keys(this.lanes).length;
    this.head = name; return true;
  };
  Repo.prototype.anc = function (a, b) {        /* is a an ancestor of (or equal to) b? */
    var st = [b], seen = {};
    while (st.length) { var x = st.pop(); if (x === a) return true; if (seen[x]) continue; seen[x] = 1; (this.c[x] ? this.c[x].p : []).forEach(function (p) { st.push(p); }); }
    return false;
  };
  Repo.prototype.merge = function (other) {
    var a = this.refs[this.head], b = this.refs[other];
    if (this.anc(b, a)) return 'up-to-date';
    if (this.anc(a, b)) { this.refs[this.head] = b; return 'fast-forward'; }
    this.refs[this.head] = this.add('Merge ' + other, [a, b], this.lanes[this.head]);
    return 'merge-commit';
  };
  Repo.prototype.only = function (br, base) {   /* commits reachable from br but not from base, oldest first */
    var self = this, out = [], st = [this.refs[br]], seen = {};
    while (st.length) {
      var x = st.pop(); if (!x || seen[x] || this.anc(x, this.refs[base])) continue; seen[x] = 1;
      out.push(x); this.c[x].p.forEach(function (p) { st.push(p); });
    }
    return out.sort(function (a, b) { return self.c[a].i - self.c[b].i; });
  };
  Repo.prototype.rebase = function (onto) {
    var self = this, mine = this.only(this.head, onto);
    if (!mine.length) return 0;
    var tip = this.refs[onto];
    mine.forEach(function (id) { self.c[id].ghost = true; tip = self.add(self.c[id].msg, [tip], self.lanes[self.head], id); });
    this.refs[this.head] = tip; return mine.length;
  };
  Repo.prototype.reset = function () {
    var tip = this.refs[this.head], c = this.c[tip];
    if (!c || !c.p.length) return false;
    c.ghost = true; this.refs[this.head] = c.p[0]; return true;
  };
  Repo.prototype.revert = function () {
    var tip = this.refs[this.head], c = this.c[tip];
    if (!c || !c.p.length) return false;
    this.commit('Revert "' + c.msg + '"'); return true;
  };
  Repo.prototype.cherry = function (id) {
    var c = this.c[id];
    var nid = this.add(c.msg, [this.refs[this.head]], this.lanes[this.head], id);
    this.refs[this.head] = nid; return nid;
  };

  /* ---------------- shared graph renderer ---------------- */
  var LANE_COL = [blue, green, purple, amber];
  function drawRepo(K, L, r, o) {
    o = o || {};
    var ids = r.order.filter(function (id) { return o.showGhosts !== false || !r.c[id].ghost; });
    var sp = Math.min(84, 660 / Math.max(1, ids.length - 1)), x0 = 70;
    var X = function (id) { return x0 + ids.indexOf(id) * sp; }, Y = function (id) { return 70 + r.c[id].lane * 90; };
    ids.forEach(function (id) {
      r.c[id].p.forEach(function (p) {
        if (ids.indexOf(p) === -1) return;
        var x1 = X(p), y1 = Y(p), x2 = X(id), y2 = Y(id), ghost = r.c[id].ghost;
        var d = y1 === y2 ? 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2 : 'M ' + x1 + ' ' + y1 + ' C ' + (x1 + sp * 0.6) + ' ' + y1 + ' ' + (x2 - sp * 0.6) + ' ' + y2 + ' ' + x2 + ' ' + y2;
        K.P(d, { s: ghost ? 'var(--line-strong)' : LANE_COL[r.c[id].lane % 4], sw: 3, d: ghost ? '5 5' : '' });
      });
    });
    var tips = {}; Object.keys(r.refs).forEach(function (b) { (tips[r.refs[b]] = tips[r.refs[b]] || []).push(b); });
    ids.forEach(function (id) {
      var c = r.c[id], x = X(id), y = Y(id), col = LANE_COL[c.lane % 4], hl = o.hl && o.hl.indexOf(id) !== -1;
      K.C(x, y, hl ? 15 : 12, { f: c.ghost ? 'var(--surface)' : c.p.length > 1 ? amber : col, s: c.ghost ? 'var(--line-strong)' : hl ? red : 'var(--surface)', sw: hl ? 4 : 2.5 });
      K.T(x, y + 32, id.slice(0, 4) + (c.from ? "'" : ''), { a: 'middle', fs: 14, mono: 1, c: c.ghost ? MUTED : 'var(--text)' });
      if (tips[id]) tips[id].forEach(function (b, k) {
        var isHead = b === r.head, lbl = (isHead ? 'HEAD → ' : '') + b, w = lbl.length * 8.4 + 18;
        var ly = y - 34 - k * 28;
        K.R(x - w / 2, ly - 16, w, 24, { f: LANE_COL[r.lanes[b] % 4], fo: isHead ? 1 : 0.2, s: LANE_COL[r.lanes[b] % 4], rx: 12 });
        K.T(x, ly + 1, lbl, { a: 'middle', fs: 14, w: 800, c: isHead ? '#fff' : 'var(--text)' });
      });
    });
    return ids.length;
  }
  function logText(r) { var c = r.c[r.refs[r.head]]; return c ? c.msg : '–'; }

  /* builder for graph labs */
  function graphLab(cfg) {
    return {
      title: cfg.title, goal: cfg.goal, h: cfg.h || 330,
      build: function (L) {
        var K = kit(L), g = K.G(); K.p = g;
        var r, msg = '', hl = [], n = 0;
        function reset() { r = new Repo(); cfg.setup(r); msg = cfg.start; hl = []; n = 0; L.update(); }
        var api = {
          commit: function () { n++; hl = [r.commit((cfg.msgs || ['fix typo', 'add login', 'tests', 'refactor', 'docs'])[n % 5])]; },
          say: function (m) { msg = m; }, hl: function (h) { hl = h; }, repo: function () { return r; }
        };
        cfg.buttons.forEach(function (b) { L.button(b[0], function () { b[1](r, api); L.update(); }, { primary: b[2] }); });
        L.button('Start over', reset);
        var oH = L.out('HEAD'), oC = L.out('Commits'), oT = L.out('Tip message');
        L.on(function () {
          g.innerHTML = '';
          var shown = drawRepo(K, L, r, { hl: hl });
          K.T(24, cfg.h ? cfg.h - 16 : 314, '$ ' + (cfg.cmd ? cfg.cmd(r) : 'git log --graph --oneline --all'), { fs: 14, mono: 1, c: MUTED });
          oH.set(r.head); oC.set(sm(''+r.order.filter(function (id) { return !r.c[id].ghost; }).length + (shown > r.order.filter(function (id) { return !r.c[id].ghost; }).length ? ' (+' + (shown - r.order.filter(function (id) { return !r.c[id].ghost; }).length) + ' orphaned)' : '')));
          oT.set(sm(logText(r).slice(0, 22)));
          L.say(msg);
        });
        reset();
      }
    };
  }

  /* ======================= Branch & switch ======================= */
  LABS['branch'] = graphLab({
    title: 'Create branches and commit on them',
    goal: 'Commit, create a branch, switch between branches. A branch is just a movable label on a commit.',
    start: 'You are on <b>main</b>. Make a commit, then create a branch.',
    setup: function (r) { r.commit('initial'); r.commit('readme'); },
    buttons: [
      ['git commit', function (r, a) { a.commit(); a.say('New commit on <b>' + r.head + '</b>: the branch label moved forward to it. Other branches did not move.'); }, true],
      ['branch feature', function (r, a) { if (r.branch('feature')) a.say('<code>git switch -c feature</code>: a new label on the <b>same commit</b> — no files copied. Commit to see the paths split.'); else { r.head = 'feature'; a.say('feature already exists — switched to it.'); } }],
      ['switch main', function (r, a) { r.head = 'main'; a.say('HEAD now points at <b>main</b>. New commits go there; feature stays where it was.'); }],
      ['switch feature', function (r, a) { if (r.refs.feature) { r.head = 'feature'; a.say('HEAD → <b>feature</b>. Your working files now match its tip.'); } else a.say('Create the feature branch first.'); }]
    ]
  });

  /* ======================= Merge ======================= */
  LABS['merge'] = graphLab({
    title: 'Fast-forward vs a real merge commit',
    goal: 'Merge feature into main before and after main gets its own new commit. Compare what Git does.',
    start: 'feature has 2 commits main does not. Merge now (fast-forward), or commit on main first.',
    setup: function (r) { r.commit('initial'); r.commit('readme'); r.branch('feature'); r.commit('add login'); r.commit('login tests'); r.head = 'main'; },
    buttons: [
      ['commit on main', function (r, a) { r.head = 'main'; a.commit(); a.say('main moved on, so the histories have <b>diverged</b>. Now a merge needs a merge commit.'); }],
      ['merge feature → main', function (r, a) {
        r.head = 'main'; var how = r.merge('feature');
        a.hl([r.refs.main]);
        a.say(how === 'fast-forward' ? '<b>Fast-forward</b>: main had no new commits, so Git just slid the main label up to feature. No new commit.'
          : how === 'merge-commit' ? 'A <b>merge commit</b> (amber) with two parents joins both histories; nothing is rewritten.'
            : 'Already up to date — main already contains feature.');
      }, true],
      ['commit on feature', function (r, a) { r.head = 'feature'; a.commit(); a.say('One more commit on feature.'); }]
    ]
  });

  /* ======================= Rebase ======================= */
  LABS['rebase'] = graphLab({
    title: 'Rebase a branch and watch commits get rewritten',
    goal: 'Rebase feature onto main. The old commits are copied as new ones (new hashes, marked ′), the originals are orphaned.',
    start: 'main and feature have diverged. Rebase feature onto main for a straight line.',
    setup: function (r) { r.commit('initial'); r.commit('readme'); r.branch('feature'); r.commit('add login'); r.commit('login tests'); r.head = 'main'; r.commit('fix header'); r.commit('bump deps'); r.head = 'feature'; },
    buttons: [
      ['rebase feature onto main', function (r, a) {
        r.head = 'feature'; var k = r.rebase('main');
        a.hl(k ? [r.refs.feature] : []);
        a.say(k ? 'Replayed <b>' + k + '</b> commits on top of main as <b>new commits with new hashes</b> (′). The dashed originals are orphaned — never rebase commits others already pulled.' : 'Nothing to rebase: feature already sits on top of main.');
      }, true],
      ['then merge → main', function (r, a) { r.head = 'main'; var how = r.merge('feature'); a.say(how === 'fast-forward' ? 'After a rebase the merge is a clean <b>fast-forward</b> — linear history.' : 'Merged with a merge commit (rebase first for a straight line).'); }],
      ['commit on main', function (r, a) { r.head = 'main'; a.commit(); r.head = 'feature'; a.say('main moved again — feature is behind. Rebase again.'); }]
    ]
  });

  /* ======================= Reset vs revert ======================= */
  LABS['reset-revert'] = graphLab({
    title: 'Undo a bad commit two ways',
    goal: 'Try reset (moves the branch back, history rewritten) and revert (adds an opposite commit, history kept).',
    start: 'The last commit “add bug” broke production. Undo it.',
    setup: function (r) { r.commit('initial'); r.commit('feature A'); r.commit('feature B'); r.commit('add bug'); },
    buttons: [
      ['git reset --hard HEAD~1', function (r, a) { if (r.reset()) a.say('<b>reset</b> moved main back one commit; “' + r.c[r.order.filter(function (id) { return r.c[id].ghost; }).pop()].msg + '” is orphaned (dashed). Fine locally — but anyone who already pulled it now has a <b>different history</b>.'); else a.say('Nothing to reset.'); }],
      ['git revert HEAD', function (r, a) { var t = r.c[r.refs[r.head]].msg; if (r.revert()) { a.hl([r.refs[r.head]]); a.say('<b>revert</b> added a new commit that undoes “' + t + '”. History only grows, so it is safe on shared branches.'); } }, true],
      ['git commit', function (r, a) { a.commit(); a.say('Another commit.'); }]
    ]
  });

  /* ======================= Cherry-pick ======================= */
  LABS['cherry-pick'] = graphLab({
    title: 'Copy one fix from a branch onto main',
    goal: 'Click cherry-pick to copy the hotfix commit onto main without merging the rest of the branch.',
    start: 'feature contains an urgent “fix crash” among unfinished work. Bring only the fix to main.',
    setup: function (r) { r.commit('initial'); r.commit('readme'); r.branch('feature'); r.commit('WIP search'); r.commit('fix crash'); r.commit('WIP filters'); r.head = 'main'; r.commit('release 1.0'); },
    buttons: [
      ['cherry-pick “fix crash”', function (r, a) {
        r.head = 'main';
        var fix = r.order.filter(function (id) { return r.c[id].msg === 'fix crash' && !r.c[id].from; })[0];
        var nid = r.cherry(fix); a.hl([fix, nid]);
        a.say('The fix was <b>copied</b> onto main as a new commit (new hash ' + nid.slice(0, 4) + "′). The WIP commits stayed on feature. Later merging feature will usually see the same change and skip it.");
      }, true],
      ['commit on main', function (r, a) { r.head = 'main'; a.commit(); a.say('main moves on.'); }]
    ]
  });

  /* ======================= Add & commit (staging area) ======================= */
  LABS['add-commit'] = {
    title: 'Edit files, stage some, commit a snapshot',
    goal: 'Edit files, click a changed file to stage it (git add), then commit. Only staged changes go into the commit.',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var FILES = ['index.html', 'app.js', 'style.css', 'notes.txt'];
      var st, commits, msg;
      function reset() { st = FILES.map(function () { return 'clean'; }); commits = []; msg = 'Edit a file to change it in your working directory.'; L.update(); }
      var ADDED = '</code> — its current content is now <b>staged</b> for the next commit.';
      L.button('Edit app.js', function () { st[1] = st[1] === 'staged' ? 'stagedmod' : 'mod'; msg = '<b>app.js</b> is modified in the working directory but <b>not staged</b>.'; L.update(); });
      L.button('Edit style.css', function () { st[2] = st[2] === 'staged' ? 'stagedmod' : 'mod'; msg = '<b>style.css</b> modified.'; L.update(); });
      L.button('Edit notes.txt', function () { st[3] = 'mod'; msg = '<b>notes.txt</b> modified — maybe you don\'t want this one committed.'; L.update(); });
      /* keyboard path for "click a changed file to stage it" */
      var addPick = L.select({ label: 'File to stage', options: FILES.map(function (f, i) { return [i, f]; }), value: 1 });
      L.button('git add file', function () {
        var i = +addPick.value, f = FILES[i];
        if (st[i] === 'mod' || st[i] === 'stagedmod') { st[i] = 'staged'; msg = '<code>git add ' + f + ADDED; }
        else msg = '<b>' + f + '</b> has no unstaged changes — edit it first.';
        L.update();
      });
      L.button('git add -A', function () { st = st.map(function (s) { return s === 'clean' ? s : 'staged'; }); msg = 'Everything changed is staged — including notes.txt. Careful what you add!'; L.update(); });
      L.button('git commit', function () {
        var inc = []; st = st.map(function (s, i) { if (s === 'staged') { inc.push(FILES[i]); return 'clean'; } if (s === 'stagedmod') { inc.push(FILES[i]); return 'mod'; } return s; });
        if (!inc.length) msg = 'Nothing staged — <code>git commit</code> has nothing to record. Click a modified file to stage it.';
        else { commits.unshift(inc); msg = 'Commit saved a snapshot of <b>' + inc.join(', ') + '</b>. Unstaged changes stay in your working directory.'; }
        L.update();
      }, { primary: true });
      L.button('Start over', reset);
      var oM = L.out('Modified'), oS = L.out('Staged'), oC = L.out('Commits');
      var COLS = [[30, 'Working directory', amber], [290, 'Staging area (index)', blue], [550, 'Repository', green]];
      L.on(function () {
        g.innerHTML = '';
        COLS.forEach(function (c) { K.R(c[0], 24, 230, 270, { f: c[2], fo: 0.06, s: c[2] }); K.T(c[0] + 115, 50, c[1], { a: 'middle', fs: 15, w: 800, c: c[2] }); });
        var wi = 0, si = 0;
        FILES.forEach(function (f, i) {
          var s = st[i];
          if (s === 'mod' || s === 'stagedmod') {
            var y = 70 + wi++ * 46, r = K.R(46, y, 198, 36, { f: 'var(--surface)', s: amber, sw: 2 });
            K.T(60, y + 23, '✎ ' + f, { fs: 14, mono: 1, w: 700 });
            r.style.cursor = 'pointer';
            r.addEventListener('pointerdown', function () { st[i] = 'staged'; msg = '<code>git add ' + f + ADDED; L.update(); });
          }
          if (s === 'staged' || s === 'stagedmod') {
            var y2 = 70 + si++ * 46;
            K.R(306, y2, 198, 36, { f: blue, fo: 0.15, s: blue, sw: 2 });
            K.T(320, y2 + 23, '+ ' + f, { fs: 14, mono: 1, w: 700 });
          }
        });
        if (!wi) K.T(145, 90, 'clean', { a: 'middle', fs: 14, c: MUTED });
        if (!si) K.T(405, 90, 'nothing staged', { a: 'middle', fs: 14, c: MUTED });
        commits.slice(0, 4).forEach(function (c, k) {
          var y = 70 + k * 54;
          K.R(566, y, 198, 46, { f: green, fo: 0.13, s: green });
          K.T(580, y + 20, 'commit ' + (commits.length - k), { fs: 14, w: 800 });
          K.T(580, y + 38, c.join(', ').slice(0, 24), { fs: 14, mono: 1, c: MUTED });
        });
        if (!commits.length) K.T(665, 90, 'no commits yet', { a: 'middle', fs: 14, c: MUTED });
        K.T(260, 180, '→', { a: 'middle', fs: 22, w: 800, c: MUTED }); K.T(520, 180, '→', { a: 'middle', fs: 22, w: 800, c: MUTED });
        K.T(24, 318, 'click a ✎ file to git add it', { fs: 14, c: MUTED });
        oM.set(st.filter(function (s) { return s === 'mod' || s === 'stagedmod'; }).length);
        oS.set(st.filter(function (s) { return s.indexOf('staged') === 0; }).length); oC.set(commits.length);
        L.say(msg);
      });
      reset();
    }
  };

  /* ======================= Bisect ======================= */
  LABS['bisect'] = {
    title: 'Hunt down the commit that introduced a bug',
    goal: 'A bug hides somewhere in the history. Press Next step: Git tests the middle commit and halves the range each time.',
    h: 300,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var N = L.slider({ label: 'Commits in history', min: 8, max: 64, step: 8, value: 32 });
      var bad, lo, hi, tested, steps, done, seed = 4, lastT = -1;
      function reset() { var rnd = L.rand(seed++); bad = 1 + Math.floor(rnd() * (N.value - 1)); lo = 0; hi = N.value - 1; tested = {}; steps = 0; done = false; }
      L.button('Next step', function () {
        if (done) return;
        var mid = Math.floor((lo + hi) / 2); steps++;
        var isBad = mid >= bad; tested[mid] = isBad ? 'bad' : 'good'; lastT = mid;
        if (isBad) hi = mid; else lo = mid;
        if (hi - lo <= 1) done = true;
        L.update();
      }, { primary: true });
      L.button('New bug', function () { reset(); L.update(); });
      var oS = L.out('Steps taken'), oMax = L.out('Worst case'), oLin = L.out('Checking one by one'), oR = L.out('Range left');
      reset();
      var lastN = N.value;
      L.on(function () {
        if (N.value !== lastN) { lastN = N.value; reset(); }
        g.innerHTML = '';
        var n = N.value, sp = 720 / (n - 1), x0 = 40, y = 140;
        K.R(x0 + lo * sp - 10, y - 26, (hi - lo) * sp + 20, 52, { f: amber, fo: 0.15, s: amber, rx: 26 });
        K.Ln(x0, y, x0 + (n - 1) * sp, y, { s: 'var(--line-strong)', sw: 3 });
        for (var i = 0; i < n; i++) {
          var t = tested[i], col = i === 0 ? green : i === n - 1 ? red : t === 'good' ? green : t === 'bad' ? red : '#8A7A70';
          K.C(x0 + i * sp, y, n > 40 ? 6.5 : 9, { f: col, sw: 1.5 });
        }
        K.T(x0, y + 50, 'good (old)', { fs: 14, w: 700, c: green }); K.T(x0 + (n - 1) * sp, y + 50, 'bad (HEAD)', { a: 'end', fs: 14, w: 700, c: red });
        if (done) {
          K.C(x0 + hi * sp, y, 16, { f: 'none', s: red, sw: 4 });
          K.T(x0 + hi * sp, y - 40, 'first bad commit #' + hi, { a: 'middle', fs: 15, w: 800, c: red });
        } else K.T(400, 60, 'suspects: commits ' + (lo + 1) + '–' + hi, { a: 'middle', fs: 15, w: 700, c: amber });
        var worst = Math.ceil(Math.log2(n - 1));
        K.T(400, 250, 'Each test halves the range: ' + n + ' commits need at most ⌈log₂ ' + (n - 1) + '⌉ = ' + worst + ' tests.', { a: 'middle', fs: 14, c: MUTED });
        oS.set(steps, done ? 'good' : ''); oMax.set(worst); oLin.set('up to ' + (n - 2)); oR.set(hi - lo);
        L.say(done ? 'Found it in <b>' + steps + '</b> steps: commit #' + hi + ' introduced the bug. <code>git bisect run ./test.sh</code> automates exactly this.'
          : steps ? 'Tested #' + lastT + ' — it was <b>' + tested[lastT] + '</b>, so half the suspects are cleared.' : 'Mark the newest commit bad and an old one good; Git picks the middle commit for you to test.');
      });
    }
  };

  /* ======================= Push & pull: two copies kept in sync ======================= */
  LABS['push-pull'] = {
    title: 'Keep your laptop and origin in sync',
    goal: 'Commit locally, let a teammate push, then try push, fetch, pull and pull --rebase. Git refuses any push that would throw away someone else’s work.',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var col = { blue: L.color('blue'), amber: L.color('amber'), purple: L.color('purple'), green: L.color('green'), red: L.color('red') };
      var st, n = 0, msg = '', tone = '';
      var MSGS = ['add search', 'fix footer', 'tests', 'docs', 'refactor', 'bump deps'];
      function hash() { n++; return ('000' + (Math.imul(n * 2654435761 + 77, 97) >>> 0).toString(16)).slice(-4); }
      function mk(kind, m) { return { id: hash(), kind: kind, msg: m }; }
      function reset() {
        n = 0;
        st = { base: [mk('base', 'initial'), mk('base', 'readme'), mk('base', 'login')], lo: [], ro: [], known: true, lost: 0, last: 'start' };
        msg = 'Both copies hold the same 3 commits. Make a commit on your laptop.'; tone = ''; L.update();
      }
      function act(fn) { return function () { fn(); L.update(); }; }
      L.button('git commit', act(function () {
        if (st.lo.length >= 4) { msg = 'Plenty of local commits — push or pull first.'; return; }
        st.lo.push(mk('local', MSGS[n % MSGS.length])); st.last = 'commit';
        msg = 'New commit on your laptop only. origin does not know about it until you <b>push</b>.'; tone = '';
      }), { primary: true });
      L.button('teammate pushes', act(function () {
        if (st.ro.length >= 3) { msg = 'Your teammate is busy enough — pull their work first.'; return; }
        st.ro.push(mk('remote', 'teammate ' + (st.ro.length + 1))); st.known = false; st.last = 'mate';
        msg = 'A teammate pushed to origin. Your laptop has <b>no idea yet</b> — <code>git status</code> still says “up to date” until you fetch.'; tone = 'warn';
      }));
      L.button('git push', act(function () {
        st.last = 'push';
        if (st.ro.length) { msg = '<b>Rejected</b> (non-fast-forward): origin has commits you do not have. Pull them first, then push.'; tone = 'bad'; return; }
        if (!st.lo.length) { msg = 'Everything up-to-date — nothing to push.'; tone = ''; return; }
        var k = st.lo.length; st.base = st.base.concat(st.lo); st.lo = [];
        msg = 'Pushed <b>' + k + '</b> commit' + (k > 1 ? 's' : '') + '. origin’s main fast-forwarded to your tip.'; tone = 'good';
      }));
      L.button('git fetch', act(function () {
        st.last = 'fetch'; st.known = true;
        msg = st.ro.length ? '<b>fetch</b> downloaded ' + st.ro.length + ' commit(s) into <code>origin/main</code> (dashed). Your own main and files did not change.' : 'fetch: nothing new on origin.'; tone = '';
      }));
      L.button('git pull', act(function () {
        st.last = 'pull'; st.known = true;
        if (!st.ro.length) { msg = 'Already up to date.'; tone = ''; return; }
        var k = st.ro.length; st.base = st.base.concat(st.ro); st.ro = [];
        if (!st.lo.length) { msg = 'pull = fetch + merge. You had no new commits, so it was a <b>fast-forward</b> of ' + k + ' commit(s).'; tone = 'good'; return; }
        st.lo.push(mk('merge', 'Merge origin/main'));
        msg = 'Both sides had new work, so pull made a <b>merge commit</b> (purple) joining them. Now push.'; tone = 'good';
      }));
      L.button('pull --rebase', act(function () {
        st.last = 'rebase'; st.known = true;
        if (!st.ro.length) { msg = 'Already up to date.'; tone = ''; return; }
        st.base = st.base.concat(st.ro); st.ro = [];
        st.lo = st.lo.filter(function (c) { return c.kind !== 'merge'; }).map(function (c) { var c2 = mk('local', c.msg); c2.re = true; return c2; });
        msg = 'Your ' + st.lo.length + ' local commit(s) were <b>replayed on top</b> with new hashes (′) — straight-line history, no merge commit.'; tone = 'good';
      }));
      L.button('push --force', act(function () {
        st.last = 'force';
        var k = st.ro.length; st.lost += k; st.base = st.base.concat(st.lo); st.lo = []; st.ro = []; st.known = true;
        msg = k ? '<b>Force push overwrote origin</b>: ' + k + ' teammate commit(s) are gone from the shared branch. Prefer <code>--force-with-lease</code>.' : 'Force push with nothing to overwrite — same as a normal push this time.'; tone = k ? 'bad' : '';
      }));
      L.button('Start over', reset);
      var oA = L.out('Ahead (to push)'), oB = L.out('Behind (to pull)'), oS = L.out('origin/main view'), oL = L.out('Teammate commits lost');
      var KIND = { base: 'var(--muted)', local: col.blue, remote: col.amber, merge: col.purple };
      function row(list, y, x0, label, opt) {
        var sp = 74;
        list.forEach(function (c, i) {
          var x = x0 + i * sp;
          if (i) K.Ln(x - sp + 14, y, x - 14, y, { s: opt.ghost ? 'var(--line-strong)' : 'var(--muted)', sw: 2.5, d: opt.ghost ? '5 5' : '' });
          K.C(x, y, 13, { f: opt.ghost ? 'var(--surface)' : KIND[c.kind], s: opt.ghost ? col.amber : 'var(--surface)', sw: opt.ghost ? 2.5 : 2 });
          K.T(x, y + 30, c.kind === 'merge' ? 'M' : c.id + (c.re ? '′' : ''), { a: 'middle', fs: 14, mono: 1, c: opt.ghost ? 'var(--muted)' : 'var(--text)' });
        });
        return x0 + (list.length - 1) * sp;
      }
      function tag(x, y, text, c, solid) {
        var w = text.length * 8.4 + 18;
        K.R(x - w / 2, y - 16, w, 24, { f: c, fo: solid ? 0.9 : 0.18, s: c, rx: 12 });
        K.T(x, y + 1, text, { a: 'middle', fs: 14, w: 800, c: solid ? 'var(--surface)' : 'var(--text)' });
      }
      L.on(function () {
        g.innerHTML = '';
        K.R(14, 14, 772, 156, { f: col.blue, fo: 0.05, s: col.blue, rx: 12 });
        K.R(14, 184, 772, 118, { f: col.amber, fo: 0.05, s: col.amber, rx: 12 });
        K.T(772, 38, 'Your laptop', { a: 'end', fs: 15, w: 800, c: col.blue });
        K.T(772, 208, 'origin (shared server)', { a: 'end', fs: 15, w: 800, c: col.amber });
        var older = st.base.length - 2, bt = st.base.slice(-2), x0 = older > 0 ? 150 : 80;
        [[64, 0], [250, 1]].forEach(function (r) { if (older > 0) K.T(84, r[0] + 18, '+' + older + ' older', { a: 'middle', fs: 14, c: 'var(--muted)' }); });
        /* local row */
        var lx = row(bt.concat(st.lo), 64, x0, '', {});
        tag(lx, 36, 'main', col.blue, true);
        /* fetched-but-not-merged commits show as dashed ghosts under the local row */
        var bx = x0 + (bt.length - 1) * 74;
        if (st.known && st.ro.length) {
          var gx = bx + 74;
          K.P('M ' + (bx + 10) + ' 74 Q ' + (bx + 30) + ' 122 ' + (gx - 14) + ' 122', { s: 'var(--line-strong)', sw: 2, d: '5 5' });
          row(st.ro, 122, gx, '', { ghost: true });
          K.T(gx + (st.ro.length - 1) * 74 + 24, 127, 'origin/main', { fs: 14, w: 700, c: col.amber });
        } else {
          K.T(bx, 120, st.ro.length ? 'origin/main (stale)' : 'origin/main', { a: 'middle', fs: 14, w: 700, c: st.ro.length ? col.red : col.amber });
        }
        /* origin row */
        var ox = row(bt.concat(st.ro), 250, x0, '', {});
        tag(ox, 222, 'main', col.amber, true);
        K.T(400, 324, 'blue = your commits · amber = teammate · purple = merge · ′ = rewritten by rebase', { a: 'middle', fs: 14, c: 'var(--muted)' });
        oA.set(st.lo.length, st.lo.length ? 'warn' : 'good');
        oB.set(st.known ? st.ro.length : '0 ?', st.ro.length ? (st.known ? 'warn' : 'bad') : 'good');
        oS.set(st.ro.length && !st.known ? 'stale' : 'fresh', st.ro.length && !st.known ? 'bad' : 'good');
        oL.set(st.lost, st.lost ? 'bad' : 'good');
        L.say((tone === 'bad' ? '⚠ ' : '') + msg);
      });
      reset();
    }
  };

  /* ======================= Interactive rebase: squash, fixup, drop, reorder ======================= */
  LABS['squash'] = {
    title: 'Edit the rebase todo list and see the history you get',
    goal: 'Pick a line, then give it a verb (pick, squash, fixup, drop) or move it up. Git replays the list top to bottom — watch for conflicts and lost work.',
    h: 340,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var col = { blue: L.color('blue'), amber: L.color('amber'), purple: L.color('purple'), green: L.color('green'), red: L.color('red'), teal: L.color('teal') };
      /* oldest first, as in git-rebase-todo. dep = commit it builds on (replaying it earlier conflicts) */
      var BASE = [
        { h: '3f1e', m: 'WIP login', add: 40, del: 0, dep: null, junk: false },
        { h: '8d2a', m: 'fix typo', add: 1, del: 1, dep: '3f1e', junk: false },
        { h: '5c07', m: 'add login tests', add: 25, del: 0, dep: '3f1e', junk: false },
        { h: 'b71c', m: 'oops forgot test', add: 6, del: 0, dep: '5c07', junk: false },
        { h: 'e02b', m: 'debug print', add: 2, del: 0, dep: null, junk: true }
      ];
      var VERB = { pick: col.blue, squash: col.purple, fixup: col.teal, drop: col.red };
      var todo, sel;
      function reset() { todo = BASE.map(function (c) { return { c: c, v: 'pick' }; }); sel = 1; L.update(); }
      var line = L.select({ label: 'Todo line', options: [[0, '1'], [1, '2'], [2, '3'], [3, '4'], [4, '5']], value: 1 });
      ['pick', 'squash', 'fixup', 'drop'].forEach(function (v) {
        L.button(v, function () { todo[line.value].v = v; L.update(); }, { primary: v === 'squash' });
      });
      L.button('move up ↑', function () {
        var i = line.value; if (i < 1) return;
        var t = todo[i]; todo[i] = todo[i - 1]; todo[i - 1] = t; line.set(i - 1); L.update();
      });
      L.button('Squash all into one', function () { todo.forEach(function (t, i) { t.v = i ? 'squash' : 'pick'; }); L.update(); });
      L.button('Start over', function () { line.set(1); reset(); });
      var oB = L.out('Commits before → after'), oR = L.out('Replay'), oD = L.out('Diff kept');
      function hashOf(s) { var x = 2166136261; for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return ('000' + (x >>> 0).toString(16)).slice(-4); }
      L.on(function () {
        g.innerHTML = '';
        /* replay the todo list */
        var out = [], err = null, applied = {}, prevHash = 'a0c3';
        todo.forEach(function (t, i) {
          if (err) return;
          var c = t.c;
          if (t.v === 'drop') return;
          if (c.dep && !applied[c.dep]) { err = 'CONFLICT replaying “' + c.m + '”: it edits code from ' + c.dep + (todo.some(function (u) { return u.c.h === c.dep && u.v === 'drop'; }) ? ', which you dropped' : ', which is not applied yet'); return; }
          applied[c.h] = 1;
          if (t.v === 'pick') { out.push({ msgs: [c.m], add: c.add, del: c.del, parts: [c.h], junk: c.junk }); return; }
          if (!out.length) { err = 'error: cannot “' + t.v + '” line ' + (i + 1) + ' without a previous commit'; return; }
          var last = out[out.length - 1];
          if (t.v === 'squash') last.msgs.push(c.m);
          last.add += c.add; last.del += c.del; last.parts.push(c.h); last.junk = last.junk || c.junk;
        });
        out.forEach(function (o) { o.id = hashOf(prevHash + o.parts.join() + o.msgs.join()); prevHash = o.id; });
        /* left: the todo list */
        K.T(24, 30, 'git-rebase-todo · oldest first', { fs: 14, w: 800, c: 'var(--muted)' });
        todo.forEach(function (t, i) {
          var y = 44 + i * 50, on = i === line.value, r = K.R(20, y, 360, 40, { f: on ? col.blue : 'var(--surface)', fo: on ? 0.12 : 1, s: on ? col.blue : 'var(--line-strong)', sw: on ? 2.5 : 1.5 });
          K.T(34, y + 26, (i + 1) + '', { fs: 14, w: 800, c: 'var(--muted)' });
          K.T(56, y + 26, t.v, { fs: 15, w: 800, mono: 1, c: VERB[t.v] });
          var mt = K.T(136, y + 26, t.c.h + ' ' + t.c.m, { fs: 14, mono: 1, c: t.v === 'drop' ? 'var(--muted)' : 'var(--text)' });
          if (t.v === 'drop') mt.setAttribute('text-decoration', 'line-through');
          r.style.cursor = 'pointer';
          r.addEventListener('pointerdown', function () { line.set(i); L.update(); });
        });
        /* right: resulting history, newest on top */
        K.T(420, 30, err ? 'rebase stopped' : 'history after rebase · newest on top', { fs: 14, w: 800, c: err ? col.red : 'var(--muted)' });
        K.Ln(400, 40, 400, 300, { s: 'var(--line)', sw: 1.5 });
        if (err) {
          K.R(420, 50, 360, 112, { f: col.red, fo: 0.1, s: col.red });
          var words = err.split(' '), ln = '', lines = [];
          words.forEach(function (w) { if ((ln + ' ' + w).length > 40) { lines.push(ln); ln = w; } else ln = (ln + ' ' + w).trim(); }); lines.push(ln);
          lines.slice(0, 4).forEach(function (s, k) { K.T(436, 78 + k * 22, s, { fs: 14, w: 700, c: col.red }); });
          K.T(436, 190, 'fix it, then git rebase --continue', { fs: 14, mono: 1, c: 'var(--muted)' });
          K.T(436, 214, 'or git rebase --abort to undo it all', { fs: 14, mono: 1, c: 'var(--muted)' });
        } else {
          var shown = out.slice().reverse();
          shown.forEach(function (o, k) {
            var y = 44 + k * 47, h = 41;
            K.R(420, y, 360, h, { f: o.junk ? col.amber : col.green, fo: 0.1, s: o.junk ? col.amber : col.green });
            K.T(434, y + 18, o.id + ' ' + o.msgs[0].slice(0, 30), { fs: 14, mono: 1, w: 700 });
            K.T(434, y + 35, '+' + o.add + ' −' + o.del + (o.parts.length > 1 ? ' · ' + o.parts.length + ' commits combined' : '') + (o.msgs.length > 1 ? ' · ' + o.msgs.length + ' msgs' : ''), { fs: 14, c: 'var(--muted)' });
          });
          K.T(434, 44 + shown.length * 47 + 16, 'a0c3 main (base, unchanged)', { fs: 14, mono: 1, c: 'var(--muted)' });
        }
        var keptAdd = 0, totalAdd = 0, junk = false;
        BASE.forEach(function (c) { if (!c.junk) totalAdd += c.add; });
        out.forEach(function (o) { keptAdd += o.add; junk = junk || o.junk; });
        var lostReal = todo.filter(function (t) { return t.v === 'drop' && !t.c.junk; }).map(function (t) { return t.c.m; });
        oB.set(err ? '5 → ?' : '5 → ' + out.length, err ? 'bad' : out.length === 1 && !junk ? 'good' : '');
        oR.set(err ? 'conflict' : 'clean', err ? 'bad' : 'good');
        oD.set(err ? '–' : '+' + keptAdd + ' lines', lostReal.length ? 'bad' : junk ? 'warn' : 'good');
        K.T(20, 328, 'Every rewritten commit gets a new hash — only rebase commits you have not pushed yet.', { fs: 14, c: 'var(--muted)' });
        L.say(err ? 'Git replays the todo <b>top to bottom</b>. ' + (err.indexOf('without a previous') !== -1 ? 'The first line must be <b>pick</b> — squash melts a commit into the one above it.' : 'A commit moved above (or without) the commit it builds on cannot apply cleanly.')
          : lostReal.length ? '⚠ You dropped real work: <b>' + lostReal.join(', ') + '</b>. drop deletes the change, not just the message.'
          : out.length === 1 && !junk ? 'One clean commit. <b>squash</b> kept all messages for you to edit; <b>fixup</b> would silently keep only the first.'
          : junk ? 'The “debug print” commit is still in. <b>drop</b> it — this is exactly what interactive rebase is for.'
          : out.length + ' commits, no junk. Squash the “fix typo” and “oops” commits into the ones they fix for a tidy story.');
      });
      reset();
    }
  };
})();
