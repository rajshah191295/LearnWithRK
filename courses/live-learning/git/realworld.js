/* Git track — real-world lessons (level 'pro'): branching strategy, pull requests,
 * recovering from a bad force-push, fast hooks in a monorepo. All at the fictional online grocer Pinecart.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below, with a check that throws if it drifts.
 * Every step sets its end state explicitly, so fast-forward (a.instant) lands on the same picture as playback.
 * Reuses the commit-graph look from track.css (.cm, .br, .headmk, .wire.edge); extra visuals live in
 * realworld.css. Every element id and class added here is prefixed dgt-p-. */
(function () {
  'use strict';
  var P = 'dgt-p-';
  var X = function (s) { return (Array.isArray(s) ? s : String(s).trim().split(/\s+/)).map(function (t) { return P + t; }).join(' '); };
  var I = function (id, x, y, html, o) { return LL.item(P + id, x, y, html, o); };
  var svg = LL.svg;
  var pid = function (s) { return ' id="' + P + s + '"'; };
  var ref = function (r) { return typeof r === 'string' ? P + r : r; };
  /* the player API with every id prefixed */
  var wrap = function (a) {
    return {
      show: function (s) { a.show(X(s)); }, hide: function (s) { a.hide(X(s)); },
      add: function (s, c) { a.add(X(s), c); }, rm: function (s, c) { a.rm(X(s), c); },
      css: function (s, p, v) { a.css(X(s), p, v); }, move: function (s, x, y) { a.move(X(s), x, y); },
      text: function (s, h) { a.text(X(s), h); }, set: function (s, h) { a.set(X(s), h); },
      draw: function (s) { a.draw(X(s)); }, flash: function (s, c) { a.flash(X(s), c); },
      later: function (ms, fn) { a.later(ms, fn); },
      spawn: function (id, from) { a.spawn(P + id, ref(from)); },
      send: function (f, t, l, c) { a.send(ref(f), ref(t), l, c); }
    };
  };
  var R = function (fn) { return function (a) { fn(wrap(a)); }; };

  var TONES = 'gray blue green red amber purple';
  var tone = function (b, ids, t) { b.rm(ids, TONES); if (t) b.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var sum = function (arr, f) { return arr.reduce(function (s, x) { return s + f(x); }, 0); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var pad = function (s, n) { while (s.length < n) s += ' '; return s; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* ---- commit-graph helpers (same shapes as scenes.js) ---- */
  var CR = 25;
  var C = function (id, p, hash, cls) { return I(id, p[0] - CR, p[1] - CR, hash, { w: 2 * CR, h: 2 * CR, cls: 'cm ' + (cls || '') }); };
  var BR = function (id, cx, y, name, w, cls) { return I(id, cx - w / 2, y, name, { w: w, cls: 'br ' + (cls || '') }); };
  var mvB = function (b, id, cx, y, w) { b.move(id, cx - w / 2, y); };
  var HD = function (id, x, y, cls) { return I(id, x, y, 'HEAD', { w: 58, cls: 'headmk ' + (cls || '') }); };
  var edge = function (id, p, q, cls) {
    var m = (p[0] + q[0]) / 2;
    var d = p[1] === q[1] ? 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1]
      : 'M ' + p[0] + ' ' + p[1] + ' C ' + m + ' ' + p[1] + ', ' + m + ' ' + q[1] + ', ' + q[0] + ' ' + q[1];
    return '<path id="' + P + id + '" class="wire edge ' + (cls || '') + '" d="' + d + '" pathLength="1"/>';
  };
  var zone = function (id, x, y, w, h, label, cls) {
    return I(id, x, y, '<span class="region-l">' + label + '</span>', { w: w, h: h, cls: 'region ' + (cls || '') });
  };

  var S = [];

  /* ======================= 1. Choosing a branching strategy ======================= */
  var BS_PER_DAY = 6;                         /* commits landing on main per day */
  var BS_TRAIN = 14, BS_FREEZE = 2;           /* GitFlow: release every 14 days, 2-day release-branch freeze */
  var BS_PIPE = 1;                            /* trunk-based: hours from merge to production */
  var BS_GF = [                               /* d = branch age in days, ahead = own commits, cf = conflicting files at merge */
    { n: 'feature/cart-v2', d: 12, ahead: 9, cf: 5 },
    { n: 'feature/coupons', d: 9, ahead: 6, cf: 3 },
    { n: 'feature/search', d: 8, ahead: 4, cf: 2 },
    { n: 'feature/profile', d: 7, ahead: 3, cf: 0 }
  ];
  var BS_TB = [                               /* two-week trunk-based pilot; h = branch age in hours */
    { n: 'cart-v2/step-1', h: 8, ahead: 1, cf: 0 },
    { n: 'coupons-api', h: 16, ahead: 2, cf: 0 },
    { n: 'search-ui', h: 28, ahead: 3, cf: 1 },
    { n: 'profile-form', h: 12, ahead: 1, cf: 0 }
  ];
  var GF_BEH = BS_GF.map(function (g) { return g.d * BS_PER_DAY; });
  var TB_BEH = BS_TB.map(function (t) { return t.h / 24 * BS_PER_DAY; });
  var GF_AGE = sum(BS_GF, function (g) { return g.d; }) / BS_GF.length;
  var GF_AVG_BEH = sum(GF_BEH, Number) / GF_BEH.length;
  var GF_CF = sum(BS_GF, function (g) { return g.cf; });
  var GF_LEAD = GF_AGE + BS_TRAIN / 2 + BS_FREEZE;              /* days: on the branch + wait for the train + freeze */
  var TB_AGE = sum(BS_TB, function (t) { return t.h; }) / BS_TB.length;
  var TB_AVG_BEH = sum(TB_BEH, Number) / TB_BEH.length;
  var TB_CF = sum(BS_TB, function (t) { return t.cf; });
  var TB_LEAD = TB_AGE + BS_PIPE;                               /* hours */
  var TB_LEAD_D = Math.round(TB_LEAD / 24 * 10) / 10;
  if (GF_BEH.join() !== '72,54,48,42' || TB_BEH.join() !== '2,4,7,3' || GF_AGE !== 9 || GF_AVG_BEH !== 54 || GF_CF !== 10 ||
      GF_LEAD !== 18 || TB_AGE !== 16 || TB_AVG_BEH !== 4 || TB_CF !== 1 || TB_LEAD !== 17 || TB_LEAD_D !== 0.7) throw new Error('gt-branching-strategy: data');

  var BS_PX = 30;                             /* px per day on both timelines */
  var gfY = function (k) { return 64 + k * 34; }, tbY = function (k) { return 246 + k * 34; };
  var bsGfW = function (k) { return BS_GF[k].d * BS_PX; };
  var bsTbW = function (k) { return Math.round(BS_TB[k].h / 24 * BS_PX); };
  var bsRows = function () {
    return BS_GF.map(function (g, k) {
      var end = 40 + bsGfW(k);
      return I('bs-g' + k, 40, gfY(k), '<span>' + g.n + ' · ' + g.d + ' d</span>', { h: 26, style: 'width:0px;', cls: 'dgt-p-bar purple hidden' }) +
        I('bs-gb' + k, end + 8, gfY(k) + 5, GF_BEH[k] + ' behind', { cls: 'dgt-p-lab hidden' }) +
        I('bs-gc' + k, end + 86, gfY(k) + 2, (g.cf ? '⚠ ' : '✓ ') + g.cf, { cls: 'dgt-p-cf ' + (g.cf ? 'red' : 'green') + ' hidden' });
    }).join('') + BS_TB.map(function (t, k) {
      return I('bs-t' + k, 40, tbY(k), '', { h: 26, style: 'width:0px;', cls: 'dgt-p-bar dgt-p-thin green hidden' }) +
        I('bs-tb' + k, 40 + bsTbW(k) + 10, tbY(k) + 5, t.n + ' · ' + t.h + ' h · ' + TB_BEH[k] + ' behind' + (t.cf ? ' · ⚠ ' + t.cf : ''),
          { cls: 'dgt-p-lab hidden' });
    }).join('');
  };
  var bsRow = function (r, label) {
    return '<div class="dgt-p-sr"' + pid('bs-r' + r) + '><i>' + label + '</i><b' + pid('bs-s' + r + 'a') + '>–</b><b' + pid('bs-s' + r + 'b') + '>–</b></div>';
  };
  var bsGrow = function (b, pre, n, wf) { range(n).forEach(function (k) { b.show(pre + k); b.css(pre + k, 'width', wf(k) + 'px'); }); };
  var bsFill = function (b, col, vals) { vals.forEach(function (v, r) { b.set('bs-s' + r + col, v); }); };
  var GF_VALS = [GF_AGE + ' d', String(GF_AVG_BEH), String(GF_CF), GF_LEAD + ' d'];
  var TB_VALS = [TB_AGE + ' h', String(TB_AVG_BEH), String(TB_CF), TB_LEAD + ' h'];

  S.push({
    level: 'pro', id: 'gt-branching-strategy', title: 'Choosing a Branching Strategy', pillar: 'Workflow', file: 'terminal', lang: 'git',
    tag: 'Pinecart measures how stale its branches get, then moves from GitFlow to <b>trunk-based</b> development with short branches and feature flags.',
    code: [
      '# Pinecart: commits behind / ahead of main',
      '$ git fetch --prune',
      '$ for b in $(git branch -r | grep feature/)',
      '> do echo $b $(git rev-list --left-right \\',
      '>   --count origin/main...$b); done'
    ].concat(BS_GF.map(function (g, k) {
      return pad('origin/' + g.n, 23) + pad(String(GF_BEH[k]), 4) + g.ahead;
    })).concat([
      '# GitFlow: develop, then a release train',
      '$ git merge --no-ff feature/cart-v2',
      '$ git switch -c release/2.8   # 2-day freeze',
      '# Trunk-based: small branch, merged today',
      '$ git switch -c cart-v2/step-1 origin/main',
      '$ git commit -am "Cart v2 behind flag"',
      '$ git push -u origin HEAD   # PR, CI, merge',
      '$ git rev-list --left-right --count \\',
      '>   origin/main...HEAD',
      TB_BEH[0] + '  ' + BS_TB[0].ahead
    ]).join('\n'),
    html: svg() +
      zone('bs-za', 20, 34, 510, 172, 'GitFlow today · a release every 14 days', 'hidden') +
      zone('bs-zb', 20, 216, 510, 168, 'Trunk-based pilot · deploy on merge', 'hidden') +
      bsRows() +
      I('bs-sc', 548, 34, '<div class="hd">scorecard · averages</div>' +
        '<div class="dgt-p-sr dgt-p-srh"><i></i><b>GitFlow</b><b>trunk</b></div>' +
        bsRow(0, 'branch age') + bsRow(1, 'behind main') + bsRow(2, 'conflicts') + bsRow(3, 'lead time'),
        { w: 232, cls: 'card blue hidden' }) +
      I('bs-flag', 548, 240, '<div class="hd">feature flag</div><div class="dgt-p-code">flags.cart_v2 = off</div>' +
        '<p class="dgt-p-p">Half-built cart code merges to main every day but stays hidden until the flag is turned on.</p>',
        { w: 232, cls: 'card purple hidden' }) +
      moral('bs-moral', 'Short branches + a deployable main + feature flags = small, fast, safe merges'),
    steps: [
      { line: [0, 1], say: 'Pinecart has 8 developers, and about <b>' + BS_PER_DAY + ' commits</b> land on main every day. They use <b>GitFlow</b>: feature branches merge into develop, and a release ships every ' + BS_TRAIN + ' days.', run: R(function (b) {
        b.show('bs-za');
      }), wait: 2800 },
      { line: [2, 3, 4, 5, 6, 7, 8], say: 'A loop measures every feature branch: <code>rev-list --left-right --count</code> prints how far it is <b>behind</b> main and <b>ahead</b> of it. The oldest is ' + BS_GF[0].d + ' days old and ' + GF_BEH[0] + ' commits behind.', run: R(function (b) {
        bsGrow(b, 'bs-g', BS_GF.length, bsGfW);
        b.show(ids('bs-gb', BS_GF.length));
      }), wait: 3000 },
      { line: [9, 10], say: 'Old branches are painful to merge: <b>' + GF_CF + ' files</b> conflicted across these 4 merges, ' + BS_GF[0].cf + ' of them on cart-v2 alone.', run: R(function (b) {
        b.show(ids('bs-gc', BS_GF.length));
        b.add('bs-g0', 'glow'); b.flash('bs-gc0', 'shake');
      }), wait: 2800 },
      { line: [11], say: 'Then a release branch freezes for ' + BS_FREEZE + ' days. Lead time to customers: ' + GF_AGE + ' days on the branch + ' + (BS_TRAIN / 2) + ' days waiting for the train + ' + BS_FREEZE + ' = <b>' + GF_LEAD + ' days</b>.', run: R(function (b) {
        b.rm('bs-g0', 'glow');
        b.show('bs-sc'); bsFill(b, 'a', GF_VALS);
      }), wait: 3200 },
      { line: [12, 13, 14], say: 'A two-week <b>trunk-based</b> pilot: every branch starts from the latest main and merges within a day or so. On the same scale, the bars almost vanish.', run: R(function (b) {
        b.show('bs-zb');
        bsGrow(b, 'bs-t', BS_TB.length, bsTbW);
        b.show(ids('bs-tb', BS_TB.length));
      }), wait: 3000 },
      { line: [16, 17, 18], say: 'Short branches stay close to main: on average <b>' + TB_AVG_BEH + ' commits behind</b> instead of ' + GF_AVG_BEH + ', and only <b>' + TB_CF + ' conflicting file</b> in total.', run: R(function (b) {
        bsFill(b, 'b', TB_VALS.slice(0, 3));
        b.add('bs-r1 bs-r2', 'glow');
      }), wait: 3000 },
      { line: [15], say: 'CI deploys every merge to main, so lead time falls from ' + GF_LEAD + ' days to <b>' + TB_LEAD + ' hours</b> (' + TB_LEAD_D + ' days).', run: R(function (b) {
        b.rm('bs-r1 bs-r2', 'glow');
        b.set('bs-s3b', TB_VALS[3]); b.add('bs-r3', 'glow');
      }), wait: 2800 },
      { line: [14], say: 'But cart-v2 is a ' + BS_GF[0].d + '-day feature. It still merges in small daily steps; a <b>feature flag</b> keeps the unfinished cart hidden from customers.', run: R(function (b) {
        b.rm('bs-r3', 'glow');
        b.show('bs-flag'); b.add('bs-t0', 'glow');
      }), wait: 3000 },
      { say: 'Pinecart picks trunk-based development: branches live less than a day, main is always deployable, and unfinished work hides behind flags.', run: R(function (b) {
        b.rm('bs-t0', 'glow');
        b.show('bs-moral');
      }), wait: 3600 }
    ]
  });

  /* ======================= 2. Pull requests that get reviewed ======================= */
  var PR_PAST = [                              /* last 12 PRs: [lines changed, hours to first review] */
    [40, 2], [120, 3], [90, 4], [180, 3],
    [250, 8], [310, 9], [420, 10], [380, 9],
    [650, 26], [900, 30], [1300, 40], [760, 30]
  ];
  var PR_BK = [200, 500, Infinity];            /* bucket upper bounds (exclusive) */
  var prBucket = function (n) { for (var k = 0; k < PR_BK.length; k++) if (n < PR_BK[k]) return k; return PR_BK.length - 1; };
  var median = function (xs) { var s = xs.slice().sort(function (x, y) { return x - y; }), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  var PR_MED = PR_BK.map(function (u, k) { return median(PR_PAST.filter(function (p) { return prBucket(p[0]) === k; }).map(function (p) { return p[1]; })); });
  var PR_418 = { files: 23, ins: 1100, del: 140 };
  var PR_LINES = PR_418.ins + PR_418.del;
  var PR_SL = [
    { b: 'cart/1-model', h: 'a41c', n: 180 },
    { b: 'cart/2-api', h: '5e2b', n: 310 },
    { b: 'cart/3-ui', h: 'c90d', n: 420 },
    { b: 'cart/4-tests', h: '71fa', n: 330 }
  ];
  var PR_WAIT = PR_SL.map(function (s) { return PR_MED[prBucket(s.n)]; });
  var PR_PAR = Math.max.apply(null, PR_WAIT);
  var PR_BIG = PR_MED[prBucket(PR_LINES)];
  if (PR_MED.join() !== '3,9,30' || PR_LINES !== 1240 || sum(PR_SL, function (s) { return s.n; }) !== PR_LINES ||
      PR_WAIT.join() !== '3,9,9,9' || PR_PAR !== 9 || PR_BIG !== 30) throw new Error('gt-pull-requests: data');

  var PR_LBL = ['under 200 lines', '200–499 lines', '500+ lines'];
  var PR_Y = 300, prX = function (k) { return 200 + k * 130; }, PR_M = [70, PR_Y];
  var prPt = function (k) { return [prX(k), PR_Y]; };
  var prBar = function (k) {
    return '<div class="dgt-p-hb"' + pid('pr-h' + k) + '><i>' + PR_LBL[k] + '</i><span class="dgt-p-track"><b' + pid('pr-h' + k + 'b') + '></b></span>' +
      '<em' + pid('pr-h' + k + 'v') + '>–</em></div>';
  };
  var prShowSlice = function (b, k) {
    b.show('pr-c' + k + ' pr-p' + k + ' pr-n' + k); b.draw('pr-e' + k);
  };
  var prNote = function (k) { return PR_SL[k].n + ' lines · ~' + PR_WAIT[k] + ' h'; };

  S.push({
    level: 'pro', id: 'gt-pull-requests', title: 'Pull Requests That Get Reviewed', pillar: 'Collaboration', file: 'terminal', lang: 'git',
    tag: 'A 1,240-line pull request waits days for review. Pinecart splits it into a <b>stack</b> of small PRs that are reviewed in hours.',
    code: [
      '# PR #418 has waited 3 days for a review',
      '$ git diff --shortstat origin/main...cart-v2',
      ' ' + PR_418.files + ' files changed, ' + PR_418.ins + ' insertions(+),',
      ' ' + PR_418.del + ' deletions(-)',
      '# 500+ lines: ~' + PR_MED[2] + ' h to review; <200: ~' + PR_MED[0] + ' h',
      '# Split into stacked PRs, one idea each',
      '$ git switch -c ' + PR_SL[0].b + ' origin/main',
      '$ git checkout cart-v2 -- src/cart/model.ts',
      '$ git commit -m "Cart: model"   # ' + PR_SL[0].n + ' lines',
      '$ git switch -c ' + PR_SL[1].b + '    # on top of 1',
      '$ git checkout cart-v2 -- src/api/cart.ts',
      '$ git commit -m "Cart: API"     # ' + PR_SL[1].n + ' lines',
      '# then ' + PR_SL[2].b + ' (' + PR_SL[2].n + '), ' + PR_SL[3].b + ' (' + PR_SL[3].n + ')',
      '$ git diff cart-v2 ' + PR_SL[3].b + '   # empty',
      '$ git push -u origin ' + PR_SL[0].b + ' ' + PR_SL[1].b,
      '$ git push -u origin ' + PR_SL[2].b + ' ' + PR_SL[3].b,
      '# PR 2 targets ' + PR_SL[0].b + ', PR 3 ' + PR_SL[1].b,
      '# PR 1 squash-merged? Move PR 2 onto main:',
      '$ git rebase --onto origin/main \\',
      '>   ' + PR_SL[0].b + ' ' + PR_SL[1].b,
      '$ git push --force-with-lease'
    ].join('\n'),
    html: svg(range(PR_SL.length).map(function (k) { return edge('pr-e' + k, k ? prPt(k - 1) : PR_M, prPt(k), 'purple'); }).join('')) +
      I('pr-card', 20, 30, '<div class="hd"' + pid('pr-hd') + '>PR #418 · cart-v2 → main</div>' +
        '<div class="field"><i>files changed</i><b' + pid('pr-f') + '>–</b></div>' +
        '<div class="field"><i>lines changed</i><b' + pid('pr-l') + '>–</b></div>' +
        '<div class="field"><i>waiting for review</i><b' + pid('pr-w') + '>3 days</b></div>',
        { w: 330, cls: 'card amber hidden' }) +
      I('pr-chart', 370, 30, '<div class="hd">hours to first review · last 12 PRs</div>' + range(3).map(prBar).join(''),
        { w: 410, cls: 'card blue hidden' }) +
      I('pr-me', 652, 178, '↑ #418 is here', { cls: 'dgt-p-lab dgt-p-red hidden' }) +
      C('pr-cm', PR_M, '9f02', 'blue hidden') +
      BR('pr-pm', PR_M[0], 246, 'main', 84, 'hidden') +
      PR_SL.map(function (s, k) {
        return C('pr-c' + k, prPt(k), s.h, 'purple hidden') +
          BR('pr-p' + k, prX(k), 246, s.b, 112, 'purple hidden') +
          I('pr-n' + k, prX(k) - 58, 332, s.n + ' lines', { w: 116, cls: 'dgt-p-mini purple hidden' });
      }).join('') +
      I('pr-sum', 630, 289, '= ' + num(PR_LINES) + ' lines', { w: 150, cls: 'dgt-p-lab hidden' }) +
      I('pr-ok', 144, 208, '✓ PR 1 merged', { w: 112, cls: 'dgt-p-lab dgt-p-green dgt-p-c hidden' }) +
      moral('pr-moral', 'Small PRs, one idea each, stacked → reviewed in hours, not days'),
    steps: [
      { line: [0], say: 'PR #418 adds Pinecart’s new cart. It has waited <b>3 days</b>, and nobody wants to start reviewing it.', run: R(function (b) {
        b.show('pr-card'); b.flash('pr-card', 'shake');
      }), wait: 2600 },
      { line: [1, 2, 3], say: '<code>git diff --shortstat</code> against the merge base measures it: <b>' + PR_418.files + ' files</b> and <b>' + num(PR_LINES) + ' changed lines</b>.', run: R(function (b) {
        b.set('pr-f', String(PR_418.files)); b.set('pr-l', '+' + num(PR_418.ins) + ' −' + PR_418.del);
      }), wait: 2600 },
      { line: [4], say: 'The team’s last 12 PRs show the pattern. Median wait: <b>' + PR_MED[0] + ' h</b> under 200 lines, ' + PR_MED[1] + ' h for 200–499, <b>' + PR_MED[2] + ' h</b> for 500+.', run: R(function (b) {
        b.show('pr-chart');
        range(3).forEach(function (k) {
          b.css('pr-h' + k + 'b', 'width', (PR_MED[k] / PR_MED[2] * 100).toFixed(1) + '%');
          b.set('pr-h' + k + 'v', PR_MED[k] + ' h');
        });
        tone(b, 'pr-h2', 'red'); b.show('pr-me');
      }), wait: 3000 },
      { line: [5, 6, 7, 8], say: 'Split by idea. The first branch starts from main and takes only the data model from cart-v2: <b>' + PR_SL[0].n + ' lines</b>.', run: R(function (b) {
        b.show('pr-cm pr-pm'); prShowSlice(b, 0);
      }), wait: 2800 },
      { line: [9, 10, 11], say: 'The second branch starts <b>on top of</b> the first, so it can use the model. Its diff shows only the API: ' + PR_SL[1].n + ' lines.', run: R(function (b) {
        prShowSlice(b, 1);
      }), wait: 2800 },
      { line: [12, 13], say: 'UI and tests follow. ' + PR_SL.map(function (s) { return s.n; }).join(' + ') + ' = ' + num(PR_LINES) + ', and an empty diff against cart-v2 proves nothing was lost.', run: R(function (b) {
        prShowSlice(b, 2); prShowSlice(b, 3); b.show('pr-sum');
      }), wait: 3000 },
      { line: [14, 15, 16], say: 'Push all four and open one PR per branch, each targeting the branch below. Expected waits from the team’s data: ' + PR_WAIT.map(function (w) { return w + ' h'; }).join(', ') + '.', run: R(function (b) {
        range(PR_SL.length).forEach(function (k) { b.set('pr-n' + k, prNote(k)); });
        b.hide('pr-me');
      }), wait: 3000 },
      { line: [17, 18, 19, 20], say: 'When PR 1 merges, main moves up and PR 2 is retargeted to main. After a squash merge, <code>rebase --onto</code> drops the old copies of PR 1’s commit.', run: R(function (b) {
        b.hide('pr-p0'); mvB(b, 'pr-pm', prX(0), 246, 84);
        tone(b, 'pr-c0', 'blue'); b.show('pr-ok');
      }), wait: 3200 },
      { say: 'All four are reviewed in parallel, so the cart is ready in about <b>' + PR_PAR + ' hours</b> instead of ' + PR_BIG + ', and each review is easier to do well.', run: R(function (b) {
        tone(b, 'pr-card', 'green');
        b.set('pr-hd', '#418 as 4 stacked PRs');
        b.set('pr-w', '~' + PR_PAR + ' h, not ~' + PR_BIG + ' h');
        b.show('pr-moral');
      }), wait: 3600 }
    ]
  });

  /* ======================= 3. Recovering from a bad force-push ======================= */
  var LW_BASE = ['3b8e', '61d0', 'c3d2'];
  var LW_TEAM = [
    { h: '5f2a', m: 'Fix VAT rounding' },
    { h: '8c41', m: 'Add coupon API' },
    { h: '7d1e', m: 'Checkout tests' }
  ];
  var LW_REN = { h: '4a2c', m: 'Update footer' };
  var LW_MERGE = 'b9e0';
  var LW_T = { push: '17:40', seen: '17:52', fixed: '18:05' };
  var lwMin = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var LW_BEFORE = LW_BASE.concat(LW_TEAM.map(function (c) { return c.h; }));
  var LW_AFTER = LW_BASE.concat([LW_REN.h]);
  var LW_LOST = LW_BEFORE.filter(function (h) { return LW_AFTER.indexOf(h) < 0; });
  var LW_OLD = LW_BEFORE[LW_BEFORE.length - 1], LW_NEW = LW_AFTER[LW_AFTER.length - 1];
  var LW_DOWN = lwMin(LW_T.fixed) - lwMin(LW_T.push);
  var LW_BEHIND = LW_BEFORE.length - LW_BASE.length;
  if (LW_LOST.length !== 3 || LW_OLD !== '7d1e' || LW_NEW !== '4a2c' || LW_DOWN !== 25 || LW_BEHIND !== 3) throw new Error('gt-recover-lost-work: data');

  var LY = 96, RY = 170;
  var lwB = function (k) { return [80 + k * 90, LY]; };            /* base commits */
  var lwT = function (k) { return [350 + k * 90, LY]; };           /* teammates' commits */
  var LW_R = [350, RY], LW_M = [690, RY];
  var LW_FETCH = ' + ' + LW_OLD + '...' + LW_NEW + ' main -> origin/main (forced update)';
  var LW_LOG = LW_TEAM.slice().reverse();

  S.push({
    level: 'pro', id: 'gt-recover-lost-work', title: 'Recovering From a Bad Force-Push', pillar: 'Incident', file: 'terminal', lang: 'git',
    tag: 'A stale <code>git push --force</code> wipes 3 commits from Pinecart’s main. A teammate’s clone still has them, and the fix needs no force at all.',
    code: [
      '# ' + LW_T.push + ', Ren\'s main is ' + LW_BEHIND + ' commits stale',
      '$ git push origin main',
      ' ! [rejected]  main -> main (fetch first)',
      '$ git push --force origin main  # mistake!',
      ' + ' + LW_OLD + '...' + LW_NEW + ' main -> main (forced update)',
      '# ' + LW_T.seen + ', Mio\'s laptop: CI fails',
      '$ git fetch origin',
      ' + ' + LW_OLD + '...' + LW_NEW + ' main -> origin/main',
      '   (forced update)',
      '$ git log --oneline ' + LW_NEW + '..' + LW_OLD + '  # old only'
    ].concat(LW_LOG.map(function (c) { return c.h + ' ' + c.m; })).concat([
      '$ git switch -c rescue ' + LW_OLD + '  # old tip',
      '$ git merge origin/main      # keep Ren\'s',
      '$ git push origin rescue:main  # no force',
      '# ' + LW_T.fixed + ' restored. Next time:',
      '$ git push --force-with-lease origin main',
      ' ! [rejected]  main -> main (stale info)',
      '# + protect main: block force-pushes'
    ]).join('\n'),
    html: svg(
      edge('lw-a1', lwB(0), lwB(1), 'drawn') + edge('lw-a2', lwB(1), lwB(2), 'drawn') +
      edge('lw-t0', lwB(2), lwT(0), 'drawn') + edge('lw-t1', lwT(0), lwT(1), 'drawn') + edge('lw-t2', lwT(1), lwT(2), 'drawn') +
      edge('lw-r', lwB(2), LW_R, 'purple drawn') +
      edge('lw-m1', lwT(2), LW_M, 'green') + edge('lw-m2', LW_R, LW_M, 'green')) +
      zone('lw-z', 20, 34, 760, 196, 'commit graph') +
      LW_BASE.map(function (h, k) { return C('lw-b' + k, lwB(k), h); }).join('') +
      LW_TEAM.map(function (c, k) { return C('lw-c' + k, lwT(k), c.h, 'blue'); }).join('') +
      C('lw-ren', LW_R, LW_REN.h, 'purple') +
      C('lw-mg', LW_M, LW_MERGE, 'green hidden') +
      I('lw-rl', 382, 161, 'Ren’s local main', { cls: 'dgt-p-lab' }) +
      BR('lw-om', lwT(2)[0], 41, 'origin/main', 110, '') +
      BR('lw-rs', lwT(2)[0], 128, 'rescue', 84, 'green up hidden') +
      HD('lw-hd', lwT(2)[0] - 42 - 64, 128, 'hidden') +
      I('lw-st', 556, 52, '⚠ ' + LW_LOST.length + ' commits gone from origin', { cls: 'badge red hidden' }) +
      I('lw-term', 20, 238, '<div class="hd">Mio’s laptop</div>' +
        '<div class="dgt-p-tl"' + pid('lw-l0') + '>$ git fetch origin</div>' +
        '<div class="dgt-p-tl"' + pid('lw-l1') + '>' + LW_FETCH + '</div>' +
        '<div class="dgt-p-tl"' + pid('lw-l2') + '>$ git log --oneline ' + LW_NEW + '..' + LW_OLD + '</div>' +
        LW_LOG.map(function (c, k) { return '<div class="dgt-p-tl amber"' + pid('lw-g' + k) + '>' + c.h + ' ' + c.m + '</div>'; }).join(''),
        { w: 430, cls: 'card gray dgt-p-term hidden' }) +
      I('lw-inc', 470, 238, '<div class="hd">incident · Friday</div>' +
        '<div class="field"><i>force-push</i><b>' + LW_T.push + '</b></div>' +
        '<div class="field"><i>restored</i><b' + pid('lw-fx') + '>–</b></div>' +
        '<div class="field"><i>commits missing on origin</i><b' + pid('lw-lost') + '>' + LW_LOST.length + '</b></div>',
        { w: 310, cls: 'card red hidden' }) +
      I('lw-prev', 20, 238, '<div class="hd">next time</div>' +
        '<div class="field"><i>--force-with-lease</i><b>rejected: stale info</b></div>' +
        '<div class="field"><i>branch protection</i><b>no force-push to main</b></div>' +
        '<div class="field"><i>habit</i><b>fetch before you push</b></div>',
        { w: 430, cls: 'card green hidden' }) +
      moral('lw-moral', 'Another clone still has the old tip · restore with a merge, never another force-push'),
    steps: [
      { line: [0, 1, 2], say: 'Friday ' + LW_T.push + '. Ren’s local main is ' + LW_BEHIND + ' commits behind origin, so his push is <b>rejected</b>: origin has work he has not fetched.', run: R(function (b) {
        b.flash('lw-ren', 'shake');
      }), wait: 2800 },
      { line: [3, 4], say: 'Ren forces it. <b>origin/main</b> now points at his commit, and the 3 teammate commits are no longer on any branch on the server.', run: R(function (b) {
        b.send('lw-ren', 'lw-om', 'force', 'bad');
        b.hide('lw-rl');
        b.move('lw-om', LW_R[0] - 55, RY + CR + 7); b.add('lw-om', 'up');
        b.add('lw-c0 lw-c1 lw-c2 lw-t0 lw-t1 lw-t2', 'ghost');
        b.show('lw-st');
      }), wait: 3000 },
      { line: [5, 6, 7, 8], say: 'At ' + LW_T.seen + ' CI fails. Mio fetches, and Git prints the <b>forced update</b> with both tips: the old <b>' + LW_OLD + '</b> and the new ' + LW_NEW + '.', run: R(function (b) {
        b.show('lw-term lw-inc'); b.add('lw-l1', 'glow');
      }), wait: 3000 },
      { line: [9, 10, 11, 12], say: '<code>git log new..old</code> lists what is on the old tip but not the new one: exactly the <b>' + LW_LOST.length + ' lost commits</b>.', run: R(function (b) {
        b.rm('lw-l1', 'glow');
        b.add('lw-c0 lw-c1 lw-c2', 'glow');
      }), wait: 3000 },
      { line: [13], say: 'The old tip is still on Mio’s disk. <code>git switch -c rescue ' + LW_OLD + '</code> puts a branch on it, so nothing can be garbage-collected.', run: R(function (b) {
        b.rm('lw-c0 lw-c1 lw-c2', 'glow');
        b.rm('lw-c0 lw-c1 lw-c2 lw-t0 lw-t1 lw-t2', 'ghost');
        b.show('lw-rs lw-hd');
      }), wait: 2800 },
      { line: [14], say: 'Merging origin/main keeps <b>Ren’s commit too</b>: the merge commit has both tips as parents.', run: R(function (b) {
        b.draw('lw-m1 lw-m2'); b.spawn('lw-mg', 'lw-c2');
        mvB(b, 'lw-rs', LW_M[0], RY + CR + 7, 84);
        b.move('lw-hd', LW_M[0] - 42 - 64, RY + CR + 7);
      }), wait: 2800 },
      { line: [15], say: 'The new commit contains origin/main, so the push is a plain <b>fast-forward</b>. No force needed, and nobody else loses anything.', run: R(function (b) {
        b.send('lw-mg', 'lw-om', 'push', 'ok');
        b.rm('lw-om', 'up'); mvB(b, 'lw-om', LW_M[0], RY - CR - 31, 110);
        b.text('lw-st', '✓ restored, nothing lost'); tone(b, 'lw-st', 'green');
        b.set('lw-fx', LW_T.fixed + ' · ' + LW_DOWN + ' min'); b.set('lw-lost', '0'); tone(b, 'lw-inc', 'green');
      }), wait: 3000 },
      { line: [16, 17, 18, 19], say: '<code>--force-with-lease</code> would have refused, because Ren’s view of origin was stale. Branch protection now blocks force-pushes to main.', run: R(function (b) {
        b.hide('lw-term'); b.show('lw-prev');
      }), wait: 3000 },
      { say: 'Main was broken for <b>' + LW_DOWN + ' minutes</b> and no work was lost: the old tip still existed in another clone.', run: R(function (b) {
        b.show('lw-moral');
      }), wait: 3600 }
    ]
  });

  /* ======================= 4. Fast hooks in a monorepo ======================= */
  var HK_PK = [
    { p: 'apps/web', t: 140, uses: ['packages/ui'] },
    { p: 'apps/api', t: 150, uses: [] },
    { p: 'packages/ui', t: 60, uses: [] },
    { p: 'docs', t: 10, uses: [] }
  ];
  var HK_STAGED = ['packages/ui/Button.tsx', 'packages/ui/Button.test.tsx', 'packages/ui/theme.ts', 'docs/button.md'];
  var HK_LINT = 0.5, HK_COMMITS = 30, HK_PUSHES = 8;
  var HK_ALL = sum(HK_PK, function (k) { return k.t; });
  var hkPkg = function (f) { for (var k = 0; k < HK_PK.length; k++) if (f.indexOf(HK_PK[k].p + '/') === 0) return k; return -1; };
  var HK_LINTABLE = HK_STAGED.map(function (f) { return /\.(ts|tsx)$/.test(f); });
  var HK_NLINT = HK_LINTABLE.filter(Boolean).length;
  var HK_PRE = HK_NLINT * HK_LINT;
  var HK_CHANGED = range(HK_PK.length).filter(function (k) { return HK_STAGED.some(function (f) { return hkPkg(f) === k; }); });
  var HK_AFF = range(HK_PK.length).filter(function (k) {
    return HK_CHANGED.indexOf(k) >= 0 || HK_PK[k].uses.some(function (u) { return HK_CHANGED.some(function (c) { return HK_PK[c].p === u; }); });
  });
  var HK_PUSH = sum(HK_AFF, function (k) { return HK_PK[k].t; });
  var HK_BEFORE = HK_COMMITS * HK_ALL / 60;
  var HK_AFTER = Math.round((HK_COMMITS * HK_PRE + HK_PUSHES * HK_PUSH) / 60);
  var hkName = function (k) { return HK_PK[k].p.split('/').pop(); };
  if (HK_ALL !== 360 || HK_NLINT !== 3 || HK_PRE !== 1.5 || HK_CHANGED.join() !== '2,3' || HK_AFF.join() !== '0,2,3' ||
      HK_PUSH !== 210 || HK_BEFORE !== 180 || HK_AFTER !== 29) throw new Error('gt-hooks-monorepo: data');

  var hkRow = function (k) {
    var pk = HK_PK[k];
    return '<div class="dgt-p-pk"' + pid('hk-p' + k) + '><b>' + pk.p + '</b>' +
      (pk.uses.length ? '<small>uses ui</small>' : '') + '<span>' + pk.t + ' s</span></div>';
  };
  var hkBar = function (k, label) {
    return '<div class="dgt-p-hb dgt-p-hb2"' + pid('hk-b' + k) + '><i>' + label + '</i><span class="dgt-p-track"><b' + pid('hk-b' + k + 'b') + '></b></span>' +
      '<em' + pid('hk-b' + k + 'v') + '>–</em></div>';
  };
  var hkCost = function (b, k, min) {
    b.css('hk-b' + k + 'b', 'width', (min / HK_BEFORE * 100).toFixed(1) + '%');
    b.set('hk-b' + k + 'v', min + ' min');
  };

  S.push({
    level: 'pro', id: 'gt-hooks-monorepo', title: 'Fast Git Hooks in a Monorepo', pillar: 'Tooling', file: 'terminal', lang: 'git',
    tag: 'A pre-commit hook that runs every test is so slow that people skip it. Pinecart makes hooks <b>shared</b>, <b>fast</b> and limited to what changed.',
    code: [
      '# apps/web apps/api packages/ui docs',
      '# old pre-commit: all suites, ' + HK_ALL + ' s',
      '$ git config core.hooksPath .githooks',
      '$ cat .githooks/pre-commit',
      '#!/bin/sh',
      '# lint staged files only (~' + HK_LINT + ' s each)',
      'files=$(git diff --cached --name-only \\',
      '  --diff-filter=ACM)',
      '[ -z "$files" ] && exit 0',
      'echo "$files" | grep -E \'\\.tsx?$\' \\',
      '  | xargs -r npx eslint',
      '$ cat .githooks/pre-push',
      '#!/bin/sh',
      '# changed packages + packages using them',
      'files=$(git diff --name-only \\',
      '  origin/main...HEAD)',
      'for p in $(./scripts/affected $files); do',
      '  npm test --workspace "$p" || exit 1',
      'done',
      '$ git commit -m "Button: focus ring"',
      '# ' + HK_NLINT + ' files linted: ' + HK_PRE + ' s',
      '$ git push   # ' + HK_AFF.map(hkName).join(', ') + ': ' + HK_PUSH + ' s',
      '# CI still runs all ' + HK_PK.length + ' suites on every PR'
    ].join('\n'),
    html: svg() +
      I('hk-tree', 20, 34, '<div class="hd">pinecart/ · test time</div>' + range(HK_PK.length).map(hkRow).join('') +
        '<div class="dgt-p-pk dgt-p-tot"><b>all suites</b><span>' + HK_ALL + ' s</span></div>',
        { w: 270, cls: 'card gray hidden' }) +
      I('hk-stg', 20, 250, '<div class="hd">staged for commit</div>' +
        HK_STAGED.map(function (f, k) { return '<div class="dgt-p-fl"' + pid('hk-f' + k) + '>' + f + '</div>'; }).join(''),
        { w: 270, cls: 'card gray hidden' }) +
      I('hk-pc', 310, 34, '<div class="hd">pre-commit</div>' +
        '<div class="field"><i>runs</i><b' + pid('hk-cr') + '>all ' + HK_PK.length + ' suites</b></div>' +
        '<div class="field"><i>time</i><b' + pid('hk-ct') + '>' + HK_ALL + ' s</b></div>',
        { w: 220, cls: 'card red hidden' }) +
      I('hk-path', 310, 158, '.githooks/ is committed', { cls: 'chip green hidden' }) +
      I('hk-pp', 310, 200, '<div class="hd">pre-push</div>' +
        '<div class="field"><i>changed</i><b' + pid('hk-pch') + '>–</b></div>' +
        '<div class="field"><i>tests</i><b' + pid('hk-pts') + '>–</b></div>' +
        '<div class="field"><i>time</i><b' + pid('hk-ptm') + '>–</b></div>',
        { w: 220, cls: 'card blue hidden' }) +
      I('hk-cost', 550, 34, '<div class="hd">one team day</div>' +
        '<div class="field"><i>commits</i><b>' + HK_COMMITS + '</b></div>' +
        '<div class="field"><i>pushes</i><b>' + HK_PUSHES + '</b></div>' +
        hkBar(0, 'before') + hkBar(1, 'after'),
        { w: 230, cls: 'card blue hidden' }) +
      I('hk-skip', 550, 216, '⚠ people skip it: --no-verify', { cls: 'badge red hidden' }) +
      I('hk-ci', 550, 216, '<div class="hd">CI · every pull request</div>' +
        '<p class="dgt-p-p">Runs all ' + HK_PK.length + ' suites. Hooks give fast feedback; CI is the real gate, because anyone can skip a hook.</p>',
        { w: 230, cls: 'card green hidden' }) +
      moral('hk-moral', 'Hooks: shared, fast and scoped to what changed · CI runs everything'),
    steps: [
      { line: [0], say: 'Pinecart keeps four packages in one repo. Their test suites take <b>' + HK_ALL + ' s</b> together, and apps/web uses packages/ui.', run: R(function (b) {
        b.show('hk-tree');
      }), wait: 2800 },
      { line: [1], say: 'The old pre-commit hook ran <b>every suite on every commit</b>: ' + HK_COMMITS + ' commits a day × ' + HK_ALL + ' s = ' + HK_BEFORE + ' minutes of waiting. People started skipping it.', run: R(function (b) {
        b.show('hk-pc hk-cost hk-skip');
        hkCost(b, 0, HK_BEFORE);
        b.flash('hk-skip', 'shake');
      }), wait: 3200 },
      { line: [2], say: 'Hooks in <code>.git/hooks</code> are never committed. <code>core.hooksPath</code> points Git at a folder <b>in the repo</b>, so everyone gets the same hooks.', run: R(function (b) {
        b.show('hk-path');
      }), wait: 2800 },
      { line: [3, 4, 5, 6, 7, 8, 9, 10], say: 'The new pre-commit lints only the <b>staged</b> files. ' + HK_NLINT + ' of these ' + HK_STAGED.length + ' are TypeScript, so it takes ' + HK_PRE + ' s.', run: R(function (b) {
        b.hide('hk-skip'); b.show('hk-stg');
        HK_LINTABLE.forEach(function (ok, k) { tone(b, 'hk-f' + k, ok ? 'green' : null); });
        b.set('hk-cr', 'eslint · ' + HK_NLINT + ' files'); b.set('hk-ct', HK_PRE + ' s'); tone(b, 'hk-pc', 'green');
      }), wait: 3000 },
      { line: [11, 12, 13, 14, 15], say: 'Tests move to <b>pre-push</b>. The diff since main touches two packages: ' + HK_CHANGED.map(hkName).join(' and ') + '.', run: R(function (b) {
        b.show('hk-pp');
        HK_CHANGED.forEach(function (k) { tone(b, 'hk-p' + k, 'amber'); });
        b.set('hk-pch', HK_CHANGED.map(hkName).join(', '));
      }), wait: 2800 },
      { line: [16, 17, 18], say: 'apps/web <b>uses</b> packages/ui, so a change to ui could break it: web is tested too. apps/api is skipped.', run: R(function (b) {
        HK_AFF.forEach(function (k) { tone(b, 'hk-p' + k, 'amber'); });
        range(HK_PK.length).forEach(function (k) { if (HK_AFF.indexOf(k) < 0) b.add('hk-p' + k, 'dim'); });
        b.set('hk-pts', HK_AFF.map(hkName).join(', ')); b.set('hk-ptm', HK_PUSH + ' s');
      }), wait: 3000 },
      { line: [19, 20, 21], say: 'So a commit costs ' + HK_PRE + ' s and a push ' + HK_PUSH + ' s, instead of ' + HK_ALL + ' s on every single commit.', run: R(function (b) {
        b.send('hk-stg', 'hk-pc', 'commit', 'ok');
        b.later(500, function () { b.send('hk-pc', 'hk-pp', 'push', 'ok'); });
        b.add('hk-pc hk-pp', 'glow');
      }), wait: 2800 },
      { line: [19, 21], say: 'One team day: ' + HK_COMMITS + ' × ' + HK_PRE + ' s + ' + HK_PUSHES + ' × ' + HK_PUSH + ' s ≈ <b>' + HK_AFTER + ' minutes</b>, down from ' + HK_BEFORE + '. Nobody needs to skip the hooks now.', run: R(function (b) {
        b.rm('hk-pc hk-pp', 'glow');
        hkCost(b, 1, HK_AFTER); b.add('hk-b1', 'glow');
      }), wait: 3000 },
      { line: [22], say: 'Hooks are a fast first check, but <code>--no-verify</code> skips them. <b>CI</b> runs every suite on every pull request and is the real gate.', run: R(function (b) {
        b.rm('hk-b1', 'glow');
        b.show('hk-ci hk-moral');
      }), wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gt-branching-strategy': {
      facts: [
        ['Trunk-based', 'Everyone merges small branches into main at least daily; main is always releasable'],
        ['GitFlow', 'Long-lived <code>develop</code> plus feature, release and hotfix branches; suits scheduled releases and several supported versions'],
        ['Behind / ahead', '<code>git rev-list --left-right --count main...branch</code> prints commits only on main, then only on the branch'],
        ['Feature flag', 'A runtime switch that hides unfinished code, so merging and releasing become separate decisions']
      ],
      pitfalls: [
        'Calling it trunk-based but letting branches live for weeks: the conflicts and slow lead time stay.',
        'Feature flags that are never removed: each one is a code path to test. Give every flag an owner and an end date.',
        'Moving to trunk-based without fast CI and good tests: main breaks more often, not less.'
      ],
      uses: [
        'Web and backend services that deploy many times a day.',
        'Keeping release branches only where you must support old versions, such as mobile apps or installed software.',
        'Tracking branch age and lead time as team metrics, then fixing the slowest step.'
      ],
      interview: [
        { q: 'Why do long-lived branches cause more merge conflicts?', a: 'Main keeps moving while the branch is open. The more commits it falls behind, the more chances that the same lines changed on both sides.' },
        { q: 'How can you merge unfinished work to main safely?', a: 'Hide it behind a feature flag that is off in production, and keep each merge small and tested. Turn the flag on when the feature is complete.' },
        { q: 'When is GitFlow still a good fit?', a: 'When you ship scheduled versions and must patch several of them at once, for example mobile apps waiting for store review or on-premise software.' }
      ]
    },
    'gt-pull-requests': {
      facts: [
        ['Merge base', '<code>git diff main...branch</code> (three dots) shows only the branch’s own changes since it split from main'],
        ['Stacked PRs', 'Each PR targets the branch below it, so reviewers see one small, focused diff at a time'],
        ['rebase --onto', '<code>git rebase --onto new-base old-base branch</code> moves only the commits after old-base'],
        ['Size', 'Smaller PRs get faster and more careful reviews; a few hundred changed lines is a common upper limit']
      ],
      pitfalls: [
        'Splitting by file type instead of by idea, so no single PR can be understood or tested alone.',
        'Forgetting to retarget the next PR after the one below merges, so its diff suddenly shows the old commits again.',
        'Force-pushing a shared branch with plain <code>--force</code>; use <code>--force-with-lease</code> on your own branches.'
      ],
      uses: [
        'Large features: model, API, UI and tests as separate, reviewable steps.',
        'Mechanical changes such as renames in their own PR, so the real change is easy to see.',
        'Measuring time to first review per PR size to set a team size guideline.'
      ],
      interview: [
        { q: 'What is the difference between <code>git diff main..branch</code> and <code>main...branch</code>?', a: 'Two dots compares the two tips directly. Three dots compares the branch tip with the merge base, which is what a pull request shows.' },
        { q: 'How do you keep a stack of PRs up to date after the bottom one is squash-merged?', a: 'Rebase the next branch onto main with <code>git rebase --onto main old-bottom next</code>, so only its own commits move, then push with <code>--force-with-lease</code>.' },
        { q: 'Why are big pull requests risky?', a: 'Reviewers delay them and then skim them, so bugs slip through. They also conflict more because they stay open longer.' }
      ]
    },
    'gt-recover-lost-work': {
      facts: [
        ['Forced update', 'A fetch prints <code>+ old...new (forced update)</code>; the old hash is your way back'],
        ['new..old', '<code>git log new..old</code> lists commits reachable from old but not from new: the lost work'],
        ['Fast-forward fix', 'Merge the new tip into a branch at the old tip; the result contains both, so pushing it needs no force'],
        ['--force-with-lease', 'Refuses the push if the remote branch is not where your remote-tracking ref says it is']
      ],
      pitfalls: [
        'Fixing a force-push with another force-push: it can wipe the commits pushed in between.',
        'Running <code>git pull</code> on the old clone before saving the old tip: it moves the remote-tracking ref and the hint disappears from view.',
        'Trusting <code>--force-with-lease</code> while an editor auto-fetches in the background: the lease is then always “fresh”.'
      ],
      uses: [
        'Restoring a shared branch after a mistaken force-push or a bad history rewrite.',
        'Finding which commits a deploy dropped by comparing two tips with <code>log a..b</code>.',
        'Branch protection rules: no force-push and no deletion on main and release branches.'
      ],
      interview: [
        { q: 'A teammate force-pushed over main. How do you get the lost commits back?', a: 'Find the old tip, from the forced-update line of a fetch, the reflog of any clone that had it, or the hosting service. Put a branch on it, merge the current main in, and push that as a normal fast-forward.' },
        { q: 'What does <code>--force-with-lease</code> protect against?', a: 'Overwriting commits you have not seen. The push fails if the remote branch moved since your last fetch.' },
        { q: 'Why does the merge-based fix not need a force-push?', a: 'The merge commit has the current remote tip as a parent, so the remote branch only moves forward.' }
      ]
    },
    'gt-hooks-monorepo': {
      facts: [
        ['Client-side hooks', 'Scripts in <code>.git/hooks</code> such as pre-commit, commit-msg and pre-push; a non-zero exit stops the action'],
        ['core.hooksPath', 'Points Git at a hooks folder inside the repo, so the hooks are versioned and shared'],
        ['Staged files', '<code>git diff --cached --name-only --diff-filter=ACM</code> lists added, copied and modified staged files'],
        ['Affected packages', 'Changed packages plus every package that depends on them; test only those before pushing']
      ],
      pitfalls: [
        'Slow hooks: people learn <code>--no-verify</code> and the checks stop running at all.',
        'Treating hooks as security: anyone can skip or edit them, so CI must enforce the rules.',
        'Linting the working tree instead of the staged files, so the hook checks code that is not being committed.'
      ],
      uses: [
        'pre-commit: format and lint staged files, block secrets and very large files.',
        'commit-msg: check a message format such as a ticket id.',
        'pre-push: run the tests of affected packages before code leaves the laptop.'
      ],
      interview: [
        { q: 'Why are hooks in <code>.git/hooks</code> not shared with the team?', a: 'The .git folder is not part of the commit history, so it is never pushed or cloned. Use <code>core.hooksPath</code> with a committed folder, or a hook manager.' },
        { q: 'Should a pre-commit hook run the full test suite?', a: 'Usually not. Keep pre-commit to a few seconds (lint and format the staged files), run affected tests in pre-push, and the full suite in CI.' },
        { q: 'If hooks can be skipped, why use them?', a: 'They catch most mistakes in seconds on the developer’s machine. CI is still the enforced gate.' }
      ]
    }
  });
})();
