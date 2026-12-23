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
        I('bs-gb' + k, end + 8, gfY(k) + 5, GF_BEH[k] + ' 遅れ', { cls: 'dgt-p-lab hidden' }) +
        I('bs-gc' + k, end + 86, gfY(k) + 2, (g.cf ? '⚠ ' : '✓ ') + g.cf, { cls: 'dgt-p-cf ' + (g.cf ? 'red' : 'green') + ' hidden' });
    }).join('') + BS_TB.map(function (t, k) {
      return I('bs-t' + k, 40, tbY(k), '', { h: 26, style: 'width:0px;', cls: 'dgt-p-bar dgt-p-thin green hidden' }) +
        I('bs-tb' + k, 40 + bsTbW(k) + 10, tbY(k) + 5, t.n + ' · ' + t.h + ' h · ' + TB_BEH[k] + ' 遅れ' + (t.cf ? ' · ⚠ ' + t.cf : ''),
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
    level: 'pro', id: 'gt-branching-strategy', title: 'ブランチ戦略の選び方', pillar: 'ワークフロー', file: 'terminal', lang: 'git',
    tag: 'Pinecart はブランチがどれだけ古くなっているかを測り、GitFlow から、短いブランチとフィーチャーフラグを使う<b>トランクベース</b>開発に移行します。',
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
      zone('bs-za', 20, 34, 510, 172, '現在の GitFlow · 14 日ごとにリリース', 'hidden') +
      zone('bs-zb', 20, 216, 510, 168, 'トランクベースの試行 · マージでデプロイ', 'hidden') +
      bsRows() +
      I('bs-sc', 548, 34, '<div class="hd">スコアカード · 平均</div>' +
        '<div class="dgt-p-sr dgt-p-srh"><i></i><b>GitFlow</b><b>トランク</b></div>' +
        bsRow(0, 'ブランチの寿命') + bsRow(1, 'main からの遅れ') + bsRow(2, '競合') + bsRow(3, 'リードタイム'),
        { w: 232, cls: 'card blue hidden' }) +
      I('bs-flag', 548, 240, '<div class="hd">フィーチャーフラグ</div><div class="dgt-p-code">flags.cart_v2 = off</div>' +
        '<p class="dgt-p-p">作りかけのカートのコードも毎日 main にマージされますが、フラグがオンになるまでは隠れたままです。</p>',
        { w: 232, cls: 'card purple hidden' }) +
      moral('bs-moral', '短いブランチ + デプロイ可能な main + フィーチャーフラグ = 小さく、速く、安全なマージ'),
    steps: [
      { line: [0, 1], say: 'Pinecart の開発者は 8 人で、毎日約 <b>' + BS_PER_DAY + ' コミット</b>が main に入ります。採用しているのは <b>GitFlow</b>：feature ブランチを develop にマージし、リリースの間隔は ' + BS_TRAIN + ' 日。', run: R(function (b) {
        b.show('bs-za');
      }), wait: 2800 },
      { line: [2, 3, 4, 5, 6, 7, 8], say: 'ループですべての feature ブランチを測ります：<code>rev-list --left-right --count</code> は、main より何コミット<b>遅れ</b>、何コミット<b>進んで</b>いるかを表示します。最も古いブランチは作成から ' + BS_GF[0].d + ' 日経過し、遅れは ' + GF_BEH[0] + ' コミットです。', run: R(function (b) {
        bsGrow(b, 'bs-g', BS_GF.length, bsGfW);
        b.show(ids('bs-gb', BS_GF.length));
      }), wait: 3000 },
      { line: [9, 10], say: '古いブランチはマージが大変です：この 4 回のマージで <b>' + GF_CF + ' ファイル</b>が競合し、そのうち ' + BS_GF[0].cf + ' ファイルは cart-v2 だけで発生しました。', run: R(function (b) {
        b.show(ids('bs-gc', BS_GF.length));
        b.add('bs-g0', 'glow'); b.flash('bs-gc0', 'shake');
      }), wait: 2800 },
      { line: [11], say: 'さらにリリースブランチが ' + BS_FREEZE + ' 日間凍結されます。顧客に届くまでのリードタイム：ブランチ上の ' + GF_AGE + ' 日 + リリーストレイン待ちの ' + (BS_TRAIN / 2) + ' 日 + 凍結 ' + BS_FREEZE + ' = <b>' + GF_LEAD + ' 日</b>です。', run: R(function (b) {
        b.rm('bs-g0', 'glow');
        b.show('bs-sc'); bsFill(b, 'a', GF_VALS);
      }), wait: 3200 },
      { line: [12, 13, 14], say: '2 週間の<b>トランクベース</b>の試行：どのブランチも最新の main から始まり、1 日程度でマージされます。同じ縮尺だと、バーはほとんど見えなくなります。', run: R(function (b) {
        b.show('bs-zb');
        bsGrow(b, 'bs-t', BS_TB.length, bsTbW);
        b.show(ids('bs-tb', BS_TB.length));
      }), wait: 3000 },
      { line: [16, 17, 18], say: '短いブランチは main の近くにとどまります：遅れは平均 <b>' + TB_AVG_BEH + ' コミット</b>（以前は ' + GF_AVG_BEH + '）、競合したファイルは合計でわずか <b>' + TB_CF + ' つ</b>です。', run: R(function (b) {
        bsFill(b, 'b', TB_VALS.slice(0, 3));
        b.add('bs-r1 bs-r2', 'glow');
      }), wait: 3000 },
      { line: [15], say: 'CI が main へのマージを毎回デプロイするので、リードタイムは ' + GF_LEAD + ' 日から <b>' + TB_LEAD + ' 時間</b>（' + TB_LEAD_D + ' 日）に短縮されます。', run: R(function (b) {
        b.rm('bs-r1 bs-r2', 'glow');
        b.set('bs-s3b', TB_VALS[3]); b.add('bs-r3', 'glow');
      }), wait: 2800 },
      { line: [14], say: 'ただし cart-v2 は ' + BS_GF[0].d + '日かかる機能です。それでも毎日小さなステップでマージし、<b>フィーチャーフラグ</b>で未完成のカートを顧客から隠します。', run: R(function (b) {
        b.rm('bs-r3', 'glow');
        b.show('bs-flag'); b.add('bs-t0', 'glow');
      }), wait: 3000 },
      { say: 'Pinecart はトランクベース開発を選びます：ブランチの寿命は 1 日未満、main は常にデプロイ可能、未完成の作業はフラグの後ろに隠します。', run: R(function (b) {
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

  var PR_LBL = ['200 行未満', '200–499 行', '500 行以上'];
  var PR_Y = 300, prX = function (k) { return 200 + k * 130; }, PR_M = [70, PR_Y];
  var prPt = function (k) { return [prX(k), PR_Y]; };
  var prBar = function (k) {
    return '<div class="dgt-p-hb"' + pid('pr-h' + k) + '><i>' + PR_LBL[k] + '</i><span class="dgt-p-track"><b' + pid('pr-h' + k + 'b') + '></b></span>' +
      '<em' + pid('pr-h' + k + 'v') + '>–</em></div>';
  };
  var prShowSlice = function (b, k) {
    b.show('pr-c' + k + ' pr-p' + k + ' pr-n' + k); b.draw('pr-e' + k);
  };
  var prNote = function (k) { return PR_SL[k].n + ' 行 · ~' + PR_WAIT[k] + ' h'; };

  S.push({
    level: 'pro', id: 'gt-pull-requests', title: 'レビューされるプルリクエスト', pillar: 'コラボレーション', file: 'terminal', lang: 'git',
    tag: '1,240 行のプルリクエストは、レビューまで何日も待たされます。Pinecart はそれを小さな PR の<b>スタック</b>に分割し、数時間でレビューされるようにします。',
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
        '<div class="field"><i>変更ファイル数</i><b' + pid('pr-f') + '>–</b></div>' +
        '<div class="field"><i>変更行数</i><b' + pid('pr-l') + '>–</b></div>' +
        '<div class="field"><i>レビュー待ち</i><b' + pid('pr-w') + '>3 日</b></div>',
        { w: 330, cls: 'card amber hidden' }) +
      I('pr-chart', 370, 30, '<div class="hd">最初のレビューまでの時間 · 直近 12 件の PR</div>' + range(3).map(prBar).join(''),
        { w: 410, cls: 'card blue hidden' }) +
      I('pr-me', 652, 178, '↑ #418 はここ', { cls: 'dgt-p-lab dgt-p-red hidden' }) +
      C('pr-cm', PR_M, '9f02', 'blue hidden') +
      BR('pr-pm', PR_M[0], 246, 'main', 84, 'hidden') +
      PR_SL.map(function (s, k) {
        return C('pr-c' + k, prPt(k), s.h, 'purple hidden') +
          BR('pr-p' + k, prX(k), 246, s.b, 112, 'purple hidden') +
          I('pr-n' + k, prX(k) - 58, 332, s.n + ' 行', { w: 116, cls: 'dgt-p-mini purple hidden' });
      }).join('') +
      I('pr-sum', 630, 289, '= ' + num(PR_LINES) + ' 行', { w: 150, cls: 'dgt-p-lab hidden' }) +
      I('pr-ok', 144, 208, '✓ PR 1 マージ済み', { w: 112, cls: 'dgt-p-lab dgt-p-green dgt-p-c hidden' }) +
      moral('pr-moral', '小さな PR、1 つに 1 つのアイデア、スタックで → 数日ではなく数時間でレビュー'),
    steps: [
      { line: [0], say: 'PR #418 は Pinecart の新しいカートを追加します。もう <b>3 日</b>待たされていて、誰もレビューを始めたがりません。', run: R(function (b) {
        b.show('pr-card'); b.flash('pr-card', 'shake');
      }), wait: 2600 },
      { line: [1, 2, 3], say: 'マージベースに対する <code>git diff --shortstat</code> で規模を測ります：<b>' + PR_418.files + ' ファイル</b>、<b>' + num(PR_LINES) + ' 行の変更</b>。', run: R(function (b) {
        b.set('pr-f', String(PR_418.files)); b.set('pr-l', '+' + num(PR_418.ins) + ' −' + PR_418.del);
      }), wait: 2600 },
      { line: [4], say: 'チームの直近 12 件の PR に傾向が表れています。待ち時間の中央値は、200 行未満で <b>' + PR_MED[0] + ' h</b>、200–499 行で ' + PR_MED[1] + ' h、500 行以上で <b>' + PR_MED[2] + ' h</b>。', run: R(function (b) {
        b.show('pr-chart');
        range(3).forEach(function (k) {
          b.css('pr-h' + k + 'b', 'width', (PR_MED[k] / PR_MED[2] * 100).toFixed(1) + '%');
          b.set('pr-h' + k + 'v', PR_MED[k] + ' h');
        });
        tone(b, 'pr-h2', 'red'); b.show('pr-me');
      }), wait: 3000 },
      { line: [5, 6, 7, 8], say: 'アイデアごとに分割します。最初のブランチは main から始め、cart-v2 からデータモデルだけを取り込みます：<b>' + PR_SL[0].n + ' 行</b>。', run: R(function (b) {
        b.show('pr-cm pr-pm'); prShowSlice(b, 0);
      }), wait: 2800 },
      { line: [9, 10, 11], say: '2 つ目のブランチは 1 つ目の<b>上に</b>作るので、モデルを使えます。その差分には API だけが表示されます： ' + PR_SL[1].n + ' 行。', run: R(function (b) {
        prShowSlice(b, 1);
      }), wait: 2800 },
      { line: [12, 13], say: '続いて UI とテスト。 ' + PR_SL.map(function (s) { return s.n; }).join(' + ') + ' = ' + num(PR_LINES) + '。cart-v2 との差分が空なので、何も失われていないことが確認できます。', run: R(function (b) {
        prShowSlice(b, 2); prShowSlice(b, 3); b.show('pr-sum');
      }), wait: 3000 },
      { line: [14, 15, 16], say: '4 つすべてを push し、ブランチごとに PR を 1 つ開きます。それぞれの対象は 1 つ下のブランチです。チームのデータから見込まれる待ち時間： ' + PR_WAIT.map(function (w) { return w + ' h'; }).join(', ') + '.', run: R(function (b) {
        range(PR_SL.length).forEach(function (k) { b.set('pr-n' + k, prNote(k)); });
        b.hide('pr-me');
      }), wait: 3000 },
      { line: [17, 18, 19, 20], say: 'PR 1 がマージされると main が上に進み、PR 2 の対象は main に変更されます。squash マージの後は、<code>rebase --onto</code> で PR 1 のコミットの古いコピーを取り除きます。', run: R(function (b) {
        b.hide('pr-p0'); mvB(b, 'pr-pm', prX(0), 246, 84);
        tone(b, 'pr-c0', 'blue'); b.show('pr-ok');
      }), wait: 3200 },
      { say: '4 つは並行してレビューされるので、カートは約 <b>' + PR_PAR + ' 時間</b>で準備が整います（以前は ' + PR_BIG + '時間）。しかも、どのレビューも丁寧に行いやすくなります。', run: R(function (b) {
        tone(b, 'pr-card', 'green');
        b.set('pr-hd', '#418 を 4 つのスタック PR に');
        b.set('pr-w', '~' + PR_PAR + ' h、以前は ~' + PR_BIG + ' h');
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
    level: 'pro', id: 'gt-recover-lost-work', title: '誤った force-push からの復旧', pillar: 'インシデント', file: 'terminal', lang: 'git',
    tag: '古い状態からの <code>git push --force</code> で、Pinecart の main から 3 つのコミットが消えます。チームメイトのクローンにはまだ残っていて、修正に force はまったく必要ありません。',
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
      I('lw-rl', 382, 161, 'Ren のローカル main', { cls: 'dgt-p-lab' }) +
      BR('lw-om', lwT(2)[0], 41, 'origin/main', 110, '') +
      BR('lw-rs', lwT(2)[0], 128, 'rescue', 84, 'green up hidden') +
      HD('lw-hd', lwT(2)[0] - 42 - 64, 128, 'hidden') +
      I('lw-st', 556, 52, '⚠ ' + LW_LOST.length + ' コミットが origin から消失', { cls: 'badge red hidden' }) +
      I('lw-term', 20, 238, '<div class="hd">Mio のノート PC</div>' +
        '<div class="dgt-p-tl"' + pid('lw-l0') + '>$ git fetch origin</div>' +
        '<div class="dgt-p-tl"' + pid('lw-l1') + '>' + LW_FETCH + '</div>' +
        '<div class="dgt-p-tl"' + pid('lw-l2') + '>$ git log --oneline ' + LW_NEW + '..' + LW_OLD + '</div>' +
        LW_LOG.map(function (c, k) { return '<div class="dgt-p-tl amber"' + pid('lw-g' + k) + '>' + c.h + ' ' + c.m + '</div>'; }).join(''),
        { w: 430, cls: 'card gray dgt-p-term hidden' }) +
      I('lw-inc', 470, 238, '<div class="hd">インシデント · 金曜日</div>' +
        '<div class="field"><i>force-push</i><b>' + LW_T.push + '</b></div>' +
        '<div class="field"><i>復旧</i><b' + pid('lw-fx') + '>–</b></div>' +
        '<div class="field"><i>origin から消えたコミット</i><b' + pid('lw-lost') + '>' + LW_LOST.length + '</b></div>',
        { w: 310, cls: 'card red hidden' }) +
      I('lw-prev', 20, 238, '<div class="hd">next time</div>' +
        '<div class="field"><i>--force-with-lease</i><b>拒否（stale info）</b></div>' +
        '<div class="field"><i>ブランチ保護</i><b>main への force-push を禁止</b></div>' +
        '<div class="field"><i>habit</i><b>fetch before you push</b></div>',
        { w: 430, cls: 'card green hidden' }) +
      moral('lw-moral', '古い先端は別のクローンにまだある · 復旧はマージで、force-push を重ねない'),
    steps: [
      { line: [0, 1, 2], say: '金曜日 ' + LW_T.push + '。Ren のローカルの main は origin より ' + LW_BEHIND + ' コミット遅れているので、push は<b>拒否</b>されます：origin には、Ren がまだ fetch していない作業があります。', run: R(function (b) {
        b.flash('lw-ren', 'shake');
      }), wait: 2800 },
      { line: [3, 4], say: 'Ren は強制的に push します。<b>origin/main</b> は Ren のコミットを指すようになり、チームメイトの 3 つのコミットはサーバー上のどのブランチにもなくなります。', run: R(function (b) {
        b.send('lw-ren', 'lw-om', 'force', 'bad');
        b.hide('lw-rl');
        b.move('lw-om', LW_R[0] - 55, RY + CR + 7); b.add('lw-om', 'up');
        b.add('lw-c0 lw-c1 lw-c2 lw-t0 lw-t1 lw-t2', 'ghost');
        b.show('lw-st');
      }), wait: 3000 },
      { line: [5, 6, 7, 8], say: '時刻 ' + LW_T.seen + ' に CI が失敗します。Mio が fetch すると、Git は両方の先端を含む<b>強制更新（forced update）</b>を表示します：古い <b>' + LW_OLD + '</b> と新しい ' + LW_NEW + '.', run: R(function (b) {
        b.show('lw-term lw-inc'); b.add('lw-l1', 'glow');
      }), wait: 3000 },
      { line: [9, 10, 11, 12], say: '<code>git log new..old</code> は、古い先端にはあって新しい先端にはないものを一覧にします：ちょうど <b>' + LW_LOST.length + ' つの失われたコミット</b>です。', run: R(function (b) {
        b.rm('lw-l1', 'glow');
        b.add('lw-c0 lw-c1 lw-c2', 'glow');
      }), wait: 3000 },
      { line: [13], say: '古い先端はまだ Mio のディスクにあります。<code>git switch -c rescue ' + LW_OLD + '</code> でそこにブランチを作れば、ガベージコレクションで消えることはありません。', run: R(function (b) {
        b.rm('lw-c0 lw-c1 lw-c2', 'glow');
        b.rm('lw-c0 lw-c1 lw-c2 lw-t0 lw-t1 lw-t2', 'ghost');
        b.show('lw-rs lw-hd');
      }), wait: 2800 },
      { line: [14], say: 'origin/main をマージすれば <b>Ren のコミットも</b>残ります：マージコミットは両方の先端を親に持ちます。', run: R(function (b) {
        b.draw('lw-m1 lw-m2'); b.spawn('lw-mg', 'lw-c2');
        mvB(b, 'lw-rs', LW_M[0], RY + CR + 7, 84);
        b.move('lw-hd', LW_M[0] - 42 - 64, RY + CR + 7);
      }), wait: 2800 },
      { line: [15], say: '新しいコミットは origin/main を含んでいるので、push はただの <b>fast-forward</b> です。force は不要で、誰の作業も失われません。', run: R(function (b) {
        b.send('lw-mg', 'lw-om', 'push', 'ok');
        b.rm('lw-om', 'up'); mvB(b, 'lw-om', LW_M[0], RY - CR - 31, 110);
        b.text('lw-st', '✓ 復旧、損失なし'); tone(b, 'lw-st', 'green');
        b.set('lw-fx', LW_T.fixed + ' · ' + LW_DOWN + ' 分'); b.set('lw-lost', '0'); tone(b, 'lw-inc', 'green');
      }), wait: 3000 },
      { line: [16, 17, 18, 19], say: '<code>--force-with-lease</code> なら拒否されていたはずです。Ren が見ていた origin の状態は古かったからです。今ではブランチ保護で main への force-push を禁止しています。', run: R(function (b) {
        b.hide('lw-term'); b.show('lw-prev');
      }), wait: 3000 },
      { say: 'main が壊れていたのは <b>' + LW_DOWN + ' 分</b>で、失われた作業はありません：古い先端が別のクローンにまだ残っていたからです。', run: R(function (b) {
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
    b.set('hk-b' + k + 'v', min + ' 分');
  };

  S.push({
    level: 'pro', id: 'gt-hooks-monorepo', title: 'モノレポで速い Git フック', pillar: 'ツール', file: 'terminal', lang: 'git',
    tag: 'すべてのテストを実行する pre-commit フックは遅すぎて、みんな飛ばしてしまいます。Pinecart はフックを<b>共有</b>し、<b>速く</b>して、変更された部分だけに絞ります。',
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
      I('hk-tree', 20, 34, '<div class="hd">pinecart/ · テスト時間</div>' + range(HK_PK.length).map(hkRow).join('') +
        '<div class="dgt-p-pk dgt-p-tot"><b>all suites</b><span>' + HK_ALL + ' s</span></div>',
        { w: 270, cls: 'card gray hidden' }) +
      I('hk-stg', 20, 250, '<div class="hd">コミット対象（ステージ済み）</div>' +
        HK_STAGED.map(function (f, k) { return '<div class="dgt-p-fl"' + pid('hk-f' + k) + '>' + f + '</div>'; }).join(''),
        { w: 270, cls: 'card gray hidden' }) +
      I('hk-pc', 310, 34, '<div class="hd">pre-commit</div>' +
        '<div class="field"><i>実行内容</i><b' + pid('hk-cr') + '>全 ' + HK_PK.length + ' スイート</b></div>' +
        '<div class="field"><i>時間</i><b' + pid('hk-ct') + '>' + HK_ALL + ' s</b></div>',
        { w: 220, cls: 'card red hidden' }) +
      I('hk-path', 310, 158, '.githooks/ はコミット済み', { cls: 'chip green hidden' }) +
      I('hk-pp', 310, 200, '<div class="hd">pre-push</div>' +
        '<div class="field"><i>変更あり</i><b' + pid('hk-pch') + '>–</b></div>' +
        '<div class="field"><i>テスト</i><b' + pid('hk-pts') + '>–</b></div>' +
        '<div class="field"><i>時間</i><b' + pid('hk-ptm') + '>–</b></div>',
        { w: 220, cls: 'card blue hidden' }) +
      I('hk-cost', 550, 34, '<div class="hd">one team day</div>' +
        '<div class="field"><i>commits</i><b>' + HK_COMMITS + '</b></div>' +
        '<div class="field"><i>pushes</i><b>' + HK_PUSHES + '</b></div>' +
        hkBar(0, '導入前') + hkBar(1, '導入後'),
        { w: 230, cls: 'card blue hidden' }) +
      I('hk-skip', 550, 216, '⚠ みんな飛ばす：--no-verify', { cls: 'badge red hidden' }) +
      I('hk-ci', 550, 216, '<div class="hd">CI · すべてのプルリクエスト</div>' +
        '<p class="dgt-p-p">全 ' + HK_PK.length + ' スイートを実行します。フックは素早いフィードバックをくれますが、本当の関門は CI です。誰でもフックを飛ばせるからです。</p>',
        { w: 230, cls: 'card green hidden' }) +
      moral('hk-moral', 'フック：共有し、速く、変更部分に絞る · CI はすべてを実行'),
    steps: [
      { line: [0], say: 'Pinecart は 1 つのリポジトリに 4 つのパッケージを置いています。テストスイートは合計 <b>' + HK_ALL + ' s</b> かかり、apps/web は packages/ui を使っています。', run: R(function (b) {
        b.show('hk-tree');
      }), wait: 2800 },
      { line: [1], say: '以前の pre-commit フックは<b>コミットのたびに全スイート</b>を実行していました：1 日 ' + HK_COMMITS + ' コミット × ' + HK_ALL + ' s = ' + HK_BEFORE + ' 分の待ち時間です。みんなフックを飛ばすようになりました。', run: R(function (b) {
        b.show('hk-pc hk-cost hk-skip');
        hkCost(b, 0, HK_BEFORE);
        b.flash('hk-skip', 'shake');
      }), wait: 3200 },
      { line: [2], say: '<code>.git/hooks</code> のフックはコミットされません。<code>core.hooksPath</code> で Git に<b>リポジトリ内</b>のフォルダを指定すれば、全員が同じフックを使えます。', run: R(function (b) {
        b.show('hk-path');
      }), wait: 2800 },
      { line: [3, 4, 5, 6, 7, 8, 9, 10], say: '新しい pre-commit は<b>ステージ済み</b>のファイルだけを lint します。対象は ' + HK_NLINT + ' ファイル（この ' + HK_STAGED.length + ' つのうち TypeScript のもの）で、所要時間は ' + HK_PRE + ' s.', run: R(function (b) {
        b.hide('hk-skip'); b.show('hk-stg');
        HK_LINTABLE.forEach(function (ok, k) { tone(b, 'hk-f' + k, ok ? 'green' : null); });
        b.set('hk-cr', 'eslint · ' + HK_NLINT + ' ファイル'); b.set('hk-ct', HK_PRE + ' s'); tone(b, 'hk-pc', 'green');
      }), wait: 3000 },
      { line: [11, 12, 13, 14, 15], say: 'テストは <b>pre-push</b> に移します。main からの差分が触れているパッケージは 2 つ： ' + HK_CHANGED.map(hkName).join(' and ') + '.', run: R(function (b) {
        b.show('hk-pp');
        HK_CHANGED.forEach(function (k) { tone(b, 'hk-p' + k, 'amber'); });
        b.set('hk-pch', HK_CHANGED.map(hkName).join(', '));
      }), wait: 2800 },
      { line: [16, 17, 18], say: 'apps/web は packages/ui を<b>使っている</b>ので、ui の変更で壊れる可能性があります：web もテストします。apps/api はスキップします。', run: R(function (b) {
        HK_AFF.forEach(function (k) { tone(b, 'hk-p' + k, 'amber'); });
        range(HK_PK.length).forEach(function (k) { if (HK_AFF.indexOf(k) < 0) b.add('hk-p' + k, 'dim'); });
        b.set('hk-pts', HK_AFF.map(hkName).join(', ')); b.set('hk-ptm', HK_PUSH + ' s');
      }), wait: 3000 },
      { line: [19, 20, 21], say: 'つまり、コミット 1 回は ' + HK_PRE + ' s、push 1 回は ' + HK_PUSH + ' s で済みます。以前はコミットのたびに ' + HK_ALL + ' s かかっていました。', run: R(function (b) {
        b.send('hk-stg', 'hk-pc', 'commit', 'ok');
        b.later(500, function () { b.send('hk-pc', 'hk-pp', 'push', 'ok'); });
        b.add('hk-pc hk-pp', 'glow');
      }), wait: 2800 },
      { line: [19, 21], say: 'チームの 1 日： ' + HK_COMMITS + ' × ' + HK_PRE + ' s + ' + HK_PUSHES + ' × ' + HK_PUSH + ' s ≈ <b>' + HK_AFTER + ' 分</b>（以前は ' + HK_BEFORE + '分）。もう誰もフックを飛ばす必要はありません。', run: R(function (b) {
        b.rm('hk-pc hk-pp', 'glow');
        hkCost(b, 1, HK_AFTER); b.add('hk-b1', 'glow');
      }), wait: 3000 },
      { line: [22], say: 'フックは最初の素早いチェックですが、<code>--no-verify</code> で飛ばせます。<b>CI</b> はすべてのプルリクエストで全スイートを実行し、本当の関門になります。', run: R(function (b) {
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
        ['トランクベース', '全員が小さなブランチを少なくとも毎日 main にマージする。main は常にリリース可能'],
        ['GitFlow', '長く続く <code>develop</code> に加え、feature・release・hotfix ブランチを使う。定期リリースや、複数バージョンのサポートに向く'],
        ['遅れ / 進み（behind / ahead）', '<code>git rev-list --left-right --count main...branch</code> は、main だけにあるコミット数、次にブランチだけにあるコミット数を表示する'],
        ['フィーチャーフラグ', '未完成のコードを隠す実行時のスイッチ。マージとリリースを別々に決められるようになる']
      ],
      pitfalls: [
        'トランクベースと言いながら、ブランチを何週間も残しておくこと。競合も遅いリードタイムもそのままです。',
        '削除されないフィーチャーフラグ。フラグ 1 つごとにテストすべきコードパスが増えます。すべてのフラグに担当者と終了日を決めましょう。',
        '速い CI と良いテストなしにトランクベースへ移行すること。main が壊れる回数は減るどころか増えます。'
      ],
      uses: [
        '1 日に何度もデプロイする Web サービスやバックエンドサービス。',
        'モバイルアプリやインストール型ソフトウェアのように、古いバージョンをサポートしなければならない場合にだけ、リリースブランチを残す。',
        'ブランチの寿命とリードタイムをチームの指標として追跡し、最も遅いステップを改善する。'
      ],
      interview: [
        { q: '長く続くブランチはなぜマージの競合を増やすのですか？', a: 'ブランチが開いている間も main は進み続けます。遅れるコミットが多いほど、同じ行が両側で変更される可能性が高くなります。' },
        { q: '未完成の作業を安全に main にマージするには？', a: '本番ではオフのフィーチャーフラグの後ろに隠し、毎回のマージを小さく、テスト済みに保ちます。機能が完成したらフラグをオンにします。' },
        { q: 'GitFlow が今でも合うのはどんなときですか？', a: '定期的にバージョンを出荷し、複数のバージョンに同時にパッチを当てる必要があるときです。たとえば、ストア審査を待つモバイルアプリやオンプレミスのソフトウェアです。' }
      ]
    },
    'gt-pull-requests': {
      facts: [
        ['マージベース', '<code>git diff main...branch</code>（ドット 3 つ）は、main から分かれて以降のブランチ自身の変更だけを表示する'],
        ['スタック PR', '各 PR は 1 つ下のブランチを対象にするので、レビュアーは小さく焦点を絞った差分を 1 つずつ見られる'],
        ['rebase --onto', '<code>git rebase --onto new-base old-base branch</code> は、old-base より後のコミットだけを移動する'],
        ['サイズ', 'PR は小さいほど、速く丁寧にレビューされる。変更行数は数百行までが一般的な上限']
      ],
      pitfalls: [
        'アイデアではなくファイルの種類で分割すること。どの PR も単独では理解もテストもできなくなります。',
        '下の PR がマージされた後、次の PR の対象を変更し忘れること。その差分に突然、古いコミットがまた表示されます。',
        '共有ブランチにただの <code>--force</code> で force-push すること。自分のブランチには <code>--force-with-lease</code> を使いましょう。'
      ],
      uses: [
        '大きな機能：モデル、API、UI、テストを、それぞれレビューしやすい別のステップにする。',
        '改名のような機械的な変更を専用の PR に分け、本当の変更を見やすくする。',
        'PR のサイズごとに最初のレビューまでの時間を測り、チームのサイズの目安を決める。'
      ],
      interview: [
        { q: '<code>git diff main..branch</code> と <code>main...branch</code> の違いは何ですか？', a: 'ドット 2 つは 2 つの先端を直接比べます。ドット 3 つはブランチの先端をマージベースと比べます。プルリクエストが表示するのはこちらです。' },
        { q: '一番下の PR が squash マージされた後、PR のスタックを最新に保つには？', a: '<code>git rebase --onto main old-bottom next</code> で次のブランチを main 上にリベースし、そのブランチ自身のコミットだけを移動させてから、<code>--force-with-lease</code> で push します。' },
        { q: '大きなプルリクエストはなぜ危険なのですか？', a: 'レビュアーは後回しにしたうえで流し読みするので、バグが見逃されます。また、長く開いたままになるため競合も増えます。' }
      ]
    },
    'gt-recover-lost-work': {
      facts: [
        ['強制更新（forced update）', 'fetch は <code>+ old...new (forced update)</code> と表示する。古いハッシュが戻るための手がかり'],
        ['new..old', '<code>git log new..old</code> は、old からは到達できて new からは到達できないコミット、つまり失われた作業を一覧にする'],
        ['fast-forward で直す', '古い先端にあるブランチに新しい先端をマージする。結果は両方を含むので、push に force は不要'],
        ['--force-with-lease', 'リモートブランチが、リモート追跡参照の示す位置にない場合は push を拒否する']
      ],
      pitfalls: [
        'force-push を別の force-push で直そうとすること。その間に push されたコミットが消えるおそれがあります。',
        '古い先端を保存する前に、古いクローンで <code>git pull</code> を実行すること。リモート追跡参照が動き、手がかりが見えなくなります。',
        'エディタがバックグラウンドで自動 fetch しているのに <code>--force-with-lease</code> を信頼すること。lease は常に「最新」になってしまいます。'
      ],
      uses: [
        '誤った force-push や間違った履歴の書き換えの後に、共有ブランチを復元する。',
        '<code>log a..b</code> で 2 つの先端を比べ、デプロイで抜け落ちたコミットを見つける。',
        'ブランチ保護ルール：main とリリースブランチでは force-push も削除も禁止。'
      ],
      interview: [
        { q: 'チームメイトが main に force-push しました。失われたコミットをどうやって取り戻しますか？', a: '古い先端を見つけます。fetch の forced-update の行、それを持っていたクローンの reflog、またはホスティングサービスから探せます。そこにブランチを作り、現在の main をマージして、通常の fast-forward として push します。' },
        { q: '<code>--force-with-lease</code> は何を防ぎますか？', a: 'まだ見ていないコミットを上書きすることです。最後の fetch 以降にリモートブランチが動いていれば、push は失敗します。' },
        { q: 'マージによる修正では、なぜ force-push が不要なのですか？', a: 'マージコミットが現在のリモートの先端を親に持つので、リモートブランチは前に進むだけだからです。' }
      ]
    },
    'gt-hooks-monorepo': {
      facts: [
        ['クライアント側フック', 'pre-commit、commit-msg、pre-push など <code>.git/hooks</code> にあるスクリプト。0 以外で終了すると操作が止まる'],
        ['core.hooksPath', 'Git にリポジトリ内のフックフォルダを指定する。フックがバージョン管理され、共有される'],
        ['ステージ済みファイル', '<code>git diff --cached --name-only --diff-filter=ACM</code> は、追加・コピー・変更されたステージ済みファイルを一覧にする'],
        ['影響を受けるパッケージ', '変更されたパッケージと、それに依存するすべてのパッケージ。push 前にはそれだけをテストする']
      ],
      pitfalls: [
        '遅いフック：みんな <code>--no-verify</code> を覚えてしまい、チェックがまったく実行されなくなります。',
        'フックをセキュリティとして扱うこと：誰でも飛ばしたり編集したりできるので、ルールは CI で強制する必要があります。',
        'ステージ済みのファイルではなく作業ツリーを lint すること。フックがコミットされないコードをチェックしてしまいます。'
      ],
      uses: [
        'pre-commit：ステージ済みファイルのフォーマットと lint、秘密情報や巨大なファイルのブロック。',
        'commit-msg：チケット ID などのメッセージ形式をチェックする。',
        'pre-push：コードがノート PC を離れる前に、影響を受けるパッケージのテストを実行する。'
      ],
      interview: [
        { q: '<code>.git/hooks</code> のフックがチームで共有されないのはなぜですか？', a: '.git フォルダはコミット履歴に含まれないので、push もクローンもされません。コミットしたフォルダを <code>core.hooksPath</code> で指定するか、フックマネージャーを使います。' },
        { q: 'pre-commit フックでテストスイート全体を実行すべきですか？', a: '通常は実行しません。pre-commit は数秒に抑え（ステージ済みファイルの lint とフォーマット）、影響を受けるテストは pre-push で、全スイートは CI で実行します。' },
        { q: 'フックを飛ばせるなら、なぜ使うのですか？', a: '開発者のマシン上で、ほとんどのミスを数秒で見つけられるからです。強制力のある関門は、あくまで CI です。' }
      ]
    }
  });
})();
