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
    level: 'mid', id: 'stash', title: 'Stash', pillar: 'ワークフロー', file: 'terminal', lang: 'git',
    tag: '途中の作業を<b>棚</b>に置き、クリーンな状態でブランチを切り替えてから、また取り戻します。',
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
      zone('dgt-m-st-zw', 20, 56, 260, 324, '作業ディレクトリ') +
      zone('dgt-m-st-zs', 296, 56, 220, 324, 'stash スタック') +
      zone('dgt-m-st-zr', 532, 56, 248, 324, 'リポジトリ') +
      ST_F.map(stFile).join('') +
      I('dgt-m-st-err', 40, 268, '✗ 切り替えは拒否', { cls: 'badge red hidden' }) +
      I('dgt-m-st-ok', 40, 268, '✓ クリーン：最後のコミットと一致', { cls: 'badge green hidden' }) +
      I('dgt-m-st-empty', 312, 104, '空', { w: 188, cls: 'dgt-m-slot' }) +
      I('dgt-m-st-card', 312, 104, '<div class="hd">stash@{0}</div><div class="dgt-m-sub">wip search</div><div class="row">' +
        ST_F.map(function (f) { return '<span class="chip ' + f.t + '">' + f.n + '</span>'; }).join('') + '</div>' +
        '<div class="field"><i>保存したファイル</i><b>' + ST_ALL + '</b></div>',
        { w: 188, cls: 'card purple hidden' }) +
      I('dgt-m-st-note', 312, 300, '<b>pop</b> = apply + drop。<b>apply</b> はエントリを残します。', { w: 188, cls: 'dgt-m-note purple hidden' }) +
      C('dgt-m-st-b', sb, '2e7a') + C('dgt-m-st-c1', sf, '6d41', 'purple') + C('dgt-m-st-c2', sm, 'a93f', 'blue') +
      C('dgt-m-st-c3', sx, 'c05e', 'green hidden') +
      B('dgt-m-st-feat', sf[0], 92, 'feature', 'purple') +
      B('dgt-m-st-main', sm[0], 326, 'main', 'up') +
      H('dgt-m-st-head', hx(sf[0]), 92) +
      moral('dgt-m-st-moral', 398, 'stash = 途中の作業を置く棚 · pop で元に戻す'),
    steps: [
      { line: [0, 1, 2, 3], say: '検索機能を作っている途中です：編集したファイルが <b>2</b> つ、新しいファイルが <b>1</b> つ。まだ何もコミットしていません。', run: function (a) {
        stDirty(a); a.flash(stFiles);
      }, wait: 2600 },
      { line: [4, 5], say: '<b>main</b> で緊急のバグが発生。ところが main の search.js は内容が違うので、Git はあなたの編集を上書きする切り替えを<b>拒否</b>します。', run: function (a) {
        a.show('dgt-m-st-err'); a.flash('dgt-m-st-err', 'shake');
      }, wait: 2800 },
      { line: [6, 7], say: '<code>git stash push -u</code> は、編集<b>と</b>未追跡のファイルを stash スタックに保存します。', run: function (a) {
        a.hide('dgt-m-st-err');
        stFiles.forEach(function (id) { a.send(id, 'dgt-m-st-card', 'stash', ''); });
        a.later(650, function () { a.hide('dgt-m-st-empty'); a.show('dgt-m-st-card'); stClean(a); });
      }, wait: 2800 },
      { line: 8, say: '作業ディレクトリは再び<b>クリーン</b>になりました。feature の最後のコミットと一致しています。', run: function (a) {
        a.hide('dgt-m-st-empty'); a.show('dgt-m-st-card'); stClean(a);
        a.show('dgt-m-st-ok');
      }, wait: 2400 },
      { line: [9, 10], say: '今度は切り替えられます。main でバグを直してコミットします。', run: function (a) {
        a.hide('dgt-m-st-ok');
        mvH(a, 'dgt-m-st-head', sm[0], 326);
        a.later(500, function () {
          a.spawn('dgt-m-st-c3', 'dgt-m-st-c2'); a.draw('dgt-m-st-e3');
          mvB(a, 'dgt-m-st-main', sx[0], 326); mvH(a, 'dgt-m-st-head', sx[0], 326);
        });
      }, wait: 2800 },
      { line: 11, say: '<b>feature</b> に戻ります。stash はどのブランチにも属さないので、そのまま待っています。', run: function (a) {
        mvH(a, 'dgt-m-st-head', sf[0], 92);
      }, wait: 2400 },
      { line: [12, 13], say: '<code>git stash list</code> で棚の中身が見えます。最新のエントリは常に <b>stash@{0}</b> です。', run: function (a) {
        a.add('dgt-m-st-card', 'glow');
      }, wait: 2600 },
      { line: 14, say: '<code>git stash pop</code> は <b>' + ST_ALL + '</b> 件の変更をすべて戻し、そのエントリをスタックから削除します。', run: function (a) {
        a.rm('dgt-m-st-card', 'glow');
        stFiles.forEach(function (id) { a.send('dgt-m-st-card', id, 'pop', 'ok'); });
        a.later(650, function () { a.hide('dgt-m-st-card'); a.show('dgt-m-st-empty'); stDirty(a); });
      }, wait: 2800 },
      { line: 15, say: 'スタックにコピーを残したいときは <code>pop</code> の代わりに <code>apply</code> を使います。stash は一時的な棚で、何週間も作業を置いておく場所ではありません。', run: function (a) {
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
    level: 'mid', id: 'merge-conflicts', title: 'マージの競合', pillar: 'ブランチ操作', file: 'terminal', lang: 'git',
    tag: '両方のブランチが<b>同じ行</b>を変更すると、Git は止まり、どちらにするかをあなたに尋ねます。',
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
      I('dgt-m-mc-cf', 248, 150, '⚠ 競合（CONFLICT）', { cls: 'badge red hidden' }) +
      I('dgt-m-mc-3w', 20, 266, '<div class="hd">1 行に 3 つの版</div>' +
        '<div class="field"><i>ベース</i><b>TAX = 0.08</b></div>' +
        '<div class="field blue"><i>main</i><b>TAX = 0.10</b></div>' +
        '<div class="field purple"><i>feature</i><b>TAX_RATE = 0.08</b></div>',
        { w: 350, cls: 'card gray hidden' }) +
      I('dgt-m-mc-ed', 400, 36, '<div class="hd">price.js</div>' + MC_ROWS.map(mcRow).join(''), { w: 380, cls: 'card gray hidden' }) +
      I('dgt-m-mc-ok', 414, 162, '✓ total(' + MC_PRICE + ') = ' + MC_TOTAL.toFixed(2), { cls: 'badge green hidden' }) +
      I('dgt-m-mc-st', 400, 282, '<div class="hd">git status</div>' +
        '<div class="field"><i>price.js</i><b id="dgt-m-mc-s1">UU · 両方で変更</b></div>' +
        '<div class="field"><i>残りの競合</i><b id="dgt-m-mc-s2">' + MC_HUNKS + '</b></div>',
        { w: 380, cls: 'card red hidden' }) +
      moral('dgt-m-mc-moral', 398, '競合は問いかけ：自分で決めて、git add、git commit'),
    steps: [
      { line: 0, say: '<b>main</b> と <b>feature</b> はどちらも <b>5a0e</b> から始まり、どちらも price.js の同じ行を変更しました。', run: function (a) {
        a.flash('dgt-m-mc-m dgt-m-mc-f');
      }, wait: 2600 },
      { line: [1, 2], say: '<code>git merge</code> は、それぞれの側を<b>共通のベース</b>と 1 行ずつ比べます。', run: function (a) {
        a.show('dgt-m-mc-3w dgt-m-mc-x'); a.add('dgt-m-mc-b', 'glow');
      }, wait: 2800 },
      { line: [3, 4], say: '両側がその行を別々に変えているので、Git はどちらかを選べません。マージは<b>一時停止</b>します。', run: function (a) {
        a.rm('dgt-m-mc-b', 'glow'); a.show('dgt-m-mc-cf'); a.flash('dgt-m-mc-cf', 'shake');
      }, wait: 2800 },
      { line: [5, 6], say: '<code>git status</code> はファイルに <b>UU</b> と表示します：両側で変更され、まだ解決されていない状態です。', run: function (a) {
        a.show('dgt-m-mc-st');
      }, wait: 2600 },
      { line: [7, 8, 9, 10, 11, 12], say: 'Git は<b>両方</b>の版を、競合マーカーで挟んでファイルに書き込みます。', run: function (a) {
        a.show('dgt-m-mc-ed');
      }, wait: 2800 },
      { line: [8, 9], say: '<code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code> と <code>=======</code> の間が<b>自分</b>の側です：main は税率を 0.10 に上げました。', run: function (a) {
        a.add('dgt-m-mc-r0 dgt-m-mc-r1', 'dgt-m-hot');
      }, wait: 2800 },
      { line: [10, 11, 12], say: '<code>=======</code> の下が<b>相手</b>の側です：feature は TAX を <b>TAX_RATE</b> に改名しました。', run: function (a) {
        a.rm('dgt-m-mc-r0 dgt-m-mc-r1', 'dgt-m-hot'); a.add('dgt-m-mc-r3 dgt-m-mc-r4', 'dgt-m-hot');
      }, wait: 2800 },
      { line: 13, say: '<b>両方</b>の意図を残します：新しい名前と新しい税率です。マーカーを削除し、動くことを確認します。', run: function (a) {
        a.rm(MC_CONFLICT, 'dgt-m-hot'); a.add(MC_CONFLICT, 'dgt-m-x');
        a.rm('dgt-m-mc-r5', 'dgt-m-x'); a.add('dgt-m-mc-r5', 'dgt-m-hot');
        a.later(500, function () { a.show('dgt-m-mc-ok'); });
      }, wait: 3000 },
      { line: 14, say: '<code>git add</code> で、ファイルが解決済みであることを Git に伝えます。残りの競合はありません。', run: function (a) {
        a.rm('dgt-m-mc-r5', 'dgt-m-hot');
        tone(a, 'dgt-m-mc-st', 'green');
        a.set('dgt-m-mc-s1', 'M · 解決済み'); a.set('dgt-m-mc-s2', String(MC_HUNKS - 1));
      }, wait: 2600 },
      { line: [15, 16], say: '<code>git commit</code> で<b>親が 2 つ</b>のマージコミットが作られます。行き詰まったら <code>git merge --abort</code> で元に戻れます。', run: function (a) {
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
    init: '最初のリリース',
    fix: 'バグ修正 → PATCH + 1',
    feat: '新機能 → MINOR + 1、PATCH = 0',
    break: '破壊的変更 → MAJOR + 1、ほかは 0'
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
    level: 'mid', id: 'tags-semver', title: 'タグとバージョン', pillar: 'リリース', file: 'terminal', lang: 'git',
    tag: '<b>タグ</b>は動かないラベルです。<b>MAJOR.MINOR.PATCH</b> で、何が変わったかを利用者に伝えます。',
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
      I('dgt-m-tg-or', 540, 40, '<div class="hd">origin · タグ</div><div class="row">' +
        TG_S.map(function (s, r) { return '<span class="chip amber hidden" id="dgt-m-tg-o' + r + '">' + s + '</span>'; }).join('') + '</div>',
        { w: 240, h: 100, cls: 'card gray' }) +
      TG_H.map(function (h, k) { return C('dgt-m-tg-c' + k, tgP(k), h, k ? 'blue hidden' : 'blue'); }).join('') +
      TG_REL.map(function (r, k) { return I('dgt-m-tg-t' + k, tgP(r.c)[0] - 38, 166, TG_S[k], { w: 76, cls: 'dgt-m-tag hidden' }); }).join('') +
      B('dgt-m-tg-main', tgP(0)[0], 268, 'main', 'up') + H('dgt-m-tg-head', hx(tgP(0)[0]), 268) +
      I('dgt-m-tg-note', 420, 316, '<b>ブランチ</b>はコミットのたびに動きます。<b>タグ</b>は自分のコミットにとどまります。', { w: 360, cls: 'dgt-m-note amber hidden' }) +
      I('dgt-m-tg-desc', 20, 290, '<div class="hd">git describe --tags → ' + TG_DESC + '</div>' +
        '<div class="field"><i>最も近いタグ</i><b>' + TG_S[TG_S.length - 1] + '</b></div>' +
        '<div class="field"><i>そのタグ以降のコミット</i><b>' + TG_AHEAD + '</b></div>',
        { w: 380, cls: 'card blue hidden' }) +
      I('dgt-m-tg-det', tgP(TG_DET)[0] + 40, 268, 'detached HEAD → ' + TG_S[2], { cls: 'badge purple hidden' }) +
      moral('dgt-m-tg-moral', 398, 'ブランチは動く · タグはリリースを永久に記録する'),
    steps: [
      { line: 0, say: '<code>git tag -a v1.0.0</code> で、今日のコミットに固定のラベルを付けます：最初のリリースです。', run: function (a) {
        a.show('dgt-m-tg-sv'); tgTag(a, 0);
      }, wait: 2800 },
      { line: 1, say: '新しいコミットで <b>main</b> が前に進みます。タグは自分のコミットに<b>とどまります</b>。', run: function (a) {
        tgCommit(a, 1); a.show('dgt-m-tg-note');
      }, wait: 2600 },
      { line: 2, say: '<b>バグ修正</b>だけだったので、PATCH の番号が上がります：<b>' + TG_S[1] + '</b>.', run: function (a) {
        tgTag(a, 1);
      }, wait: 2800 },
      { line: [3, 4], say: '何も壊さない<b>新機能</b>：MINOR が上がり、PATCH はリセット → <b>' + TG_S[2] + '</b>.', run: function (a) {
        tgCommit(a, 2); a.later(500, function () { tgTag(a, 2); });
      }, wait: 3000 },
      { line: [5, 6], say: '<b>破壊的</b>変更：MAJOR が上がり、残りはリセット → <b>' + TG_S[3] + '</b>。利用者はリリースノートを読むべきだと分かります。', run: function (a) {
        tgCommit(a, 3); a.later(500, function () { tgTag(a, 3); });
      }, wait: 3000 },
      { line: [7, 8, 9], say: 'もう 1 つコミット。<code>git describe</code> は最も近いタグを基準に名前を付けます：<b>' + TG_AHEAD + '</b> コミット進んだ位置、基準は ' + TG_S[3] + '.', run: function (a) {
        tgCommit(a, TG_TIP); a.hide('dgt-m-tg-note'); a.show('dgt-m-tg-desc');
      }, wait: 3000 },
      { line: 10, say: 'タグはデフォルトでは push されません。<code>--follow-tags</code> を使うと、注釈付きタグがコミットと一緒に送られます。', run: function (a) {
        TG_REL.forEach(function (r, k) { a.send('dgt-m-tg-t' + k, 'dgt-m-tg-or', TG_S[k], ''); });
        a.later(700, function () { a.show(ids('dgt-m-tg-o', TG_S.length)); });
      }, wait: 2800 },
      { line: 11, say: '古いリリースが必要？そのタグに切り替えます。HEAD は <b>detached</b> 状態になり、ここでの新しいコミットはどのブランチにも属しません。', run: function (a) {
        a.show(ids('dgt-m-tg-o', TG_S.length));
        a.hide('dgt-m-tg-desc');
        a.add('dgt-m-tg-head', 'dgt-m-up'); a.move('dgt-m-tg-head', tgP(TG_DET)[0] - 29, 268);
        a.show('dgt-m-tg-det'); a.add('dgt-m-tg-c' + TG_DET, 'glow');
      }, wait: 3000 },
      { line: [12, 13], say: 'すべてのリリースに MAJOR.MINOR.PATCH のタグを付ければ、誰でも出荷したものを正確に見つけて再ビルドできます。', run: function (a) {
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
    level: 'mid', id: 'reflog', title: 'Reflog：ほぼ何でも元に戻す', pillar: '取り消し', file: 'terminal', lang: 'git',
    tag: 'Git は <b>HEAD</b> がいた場所をすべてローカルの日誌に記録しています。失ったコミットも、たいていはまだ残っています。',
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
      I('dgt-m-rl-un', 266, 92, '到達できないだけで、削除されていない', { cls: 'ann hidden' }) +
      I('dgt-m-rl-log', 20, 232, '<div class="hd">git log --oneline</div><div class="row">' +
        RL_C.map(function (c, k) { return '<span class="chip blue" id="dgt-m-rl-l' + k + '">' + c.h + '</span>'; }).reverse().join('') + '</div>' +
        '<div class="field"><i>main から到達できるコミット</i><b id="dgt-m-rl-n">' + reach(RL_TIP) + '</b></div>',
        { w: 440, cls: 'card blue' }) +
      I('dgt-m-rl-box', 500, 36, '<div class="hd">git reflog</div>', { w: 280, h: 300, cls: 'card purple hidden' }) +
      RL_ROWS.map(function (r, k) {
        var slot = k === RL_ROWS.length - 1 ? 0 : k;
        return I('dgt-m-rl-r' + k, 512, RL_Y(slot), '<b id="dgt-m-rl-r' + k + 'n">HEAD@{' + slot + '}</b> <code>' + r.h + '</code><small>' + r.w + '</small>',
          { w: 256, cls: 'dgt-m-rl purple hidden' });
      }).join('') +
      I('dgt-m-rl-note', 20, 342, 'より安全な方法：<code>git branch rescue e5f6</code> で名前を付けておきます。reflog は<b>ローカル</b>のもので、古いエントリは期限切れになります（デフォルトは 90 日）。',
        { w: 460, cls: 'dgt-m-note purple hidden' }) +
      moral('dgt-m-rl-moral', 398, 'コミットを失った？ git reflog → 見つける → reset するかブランチを作る'),
    steps: [
      { line: [0, 1, 2, 3], say: '<b>main</b> のコミットは ' + reach(RL_TIP) + ' つ。最後の 2 つが今日の作業です。', run: function (a) {
        rlLog(a, RL_TIP); a.flash('dgt-m-rl-c2 dgt-m-rl-c3');
      }, wait: 2600 },
      { line: 4, say: '打ち間違い：<code>git reset --hard HEAD~2</code> で main が<b>コミット 2 つ分</b>戻ります。', run: function (a) {
        mvB(a, 'dgt-m-rl-main', rlP(RL_TO)[0], 92); mvH(a, 'dgt-m-rl-head', rlP(RL_TO)[0], 92);
        a.add(rlGhost, 'ghost'); a.add(rlGhost, 'dim');
      }, wait: 2800 },
      { line: [5, 6], say: '<code>git log</code> に表示されるコミットは <b>' + reach(RL_TO) + '</b> つだけになりました。今日の作業は消えたように見えます。', run: function (a) {
        rlLog(a, RL_TO); tone(a, 'dgt-m-rl-log', 'red');
      }, wait: 2800 },
      { line: 7, say: '消えてはいません。HEAD が動くたびに、Git は <b>reflog</b> に 1 行書き込みます。', run: function (a) {
        a.show('dgt-m-rl-box dgt-m-rl-un');
        a.show(ids('dgt-m-rl-r', RL_ROWS.length - 1));
      }, wait: 2800 },
      { line: 8, say: '<b>HEAD@{0}</b> が最新のエントリ：今実行した reset です。', run: function (a) {
        a.add('dgt-m-rl-r0', 'glow');
      }, wait: 2600 },
      { line: 9, say: '<b>HEAD@{1}</b> は直前に HEAD がいた場所：最後の正常なコミット <b>e5f6</b> です。', run: function (a) {
        a.rm('dgt-m-rl-r0', 'glow'); a.add('dgt-m-rl-r1 dgt-m-rl-c3', 'glow');
      }, wait: 2800 },
      { line: 12, say: '<code>git reset --hard HEAD@{1}</code> で main をそこへ戻します。この reset 自体も reflog に新しい行として記録されます。', run: function (a) {
        a.rm('dgt-m-rl-r1 dgt-m-rl-c3', 'glow'); a.hide('dgt-m-rl-un');
        a.rm(rlGhost, 'ghost dim');
        mvB(a, 'dgt-m-rl-main', rlP(RL_TIP)[0], 92); mvH(a, 'dgt-m-rl-head', rlP(RL_TIP)[0], 92);
        range(RL_ROWS.length - 1).forEach(function (k) {
          a.move('dgt-m-rl-r' + k, 512, RL_Y(k + 1)); a.set('dgt-m-rl-r' + k + 'n', 'HEAD@{' + (k + 1) + '}');
        });
        a.show('dgt-m-rl-r4'); a.add('dgt-m-rl-r4', 'glow');
      }, wait: 3000 },
      { line: [13, 14], say: '<code>git log</code> に再び <b>' + reach(RL_TIP) + '</b> つのコミットがすべて表示されます。何も失われていません。', run: function (a) {
        a.rm('dgt-m-rl-r4', 'glow');
        rlLog(a, RL_TIP); tone(a, 'dgt-m-rl-log', 'green');
      }, wait: 2600 },
      { line: 15, say: '早めに対処しましょう：reflog は自分のマシンにしかなく、到達できないコミットはしばらくすると削除されます。', run: function (a) {
        a.show('dgt-m-rl-note dgt-m-rl-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'stash': {
      facts: [
        ['<code>git stash push</code>', '追跡ファイルへのステージ済み・未ステージの変更を保存し、作業ツリーを HEAD の状態に戻します。'],
        ['<code>-u</code> / <code>-a</code>', '<code>-u</code> は未追跡ファイルも保存します。<code>-a</code> は無視されたファイルも含めます。'],
        ['スタック', '最新のエントリが <code>stash@{0}</code> です。古いものは <code>{1}</code>、<code>{2}</code>… へ下がります。'],
        ['<code>pop</code> と <code>apply</code> の違い', '<code>pop</code> は適用してエントリを削除します。<code>apply</code> はエントリを残すので、別の場所にも適用できます。']
      ],
      pitfalls: [
        'ただの <code>git stash</code> では未追跡ファイルが残ります。新しいファイルはフォルダに残ったまま、切り替え先のブランチにもついてきます。',
        '<code>pop</code> が競合することがあります。その場合エントリは<b>残る</b>ので、ファイルを直してから自分で <code>git stash drop</code> を実行します。',
        'stash にはブランチがなく、忘れられがちです。名前のない WIP のエントリが 10 個もたまったら、ブランチを作るべきだったというサインです。'
      ],
      uses: [
        '機能の途中で、緊急のバグ修正に切り替えるとき。',
        'ローカルの編集が原因で pull が拒否されたときの <code>git stash</code> → <code>git pull</code> → <code>git stash pop</code>。',
        '<code>git stash branch new-name</code> で stash を正式なブランチにする。'
      ],
      interview: [
        { q: 'stash はどこに保存されていますか？', a: '<code>refs/stash</code> が参照する特別なコミットとして保存されます（古いエントリは reflog で管理）。ローカルにあり、push されません。' },
        { q: '一部のファイルだけを stash するには？', a: '<code>git stash push -- path/to/file</code> を使うか、<code>git stash push -p</code> でハンクを対話的に選びます。' },
        { q: 'stash より WIP コミットのほうがよいのはどんなときですか？', a: '作業を数分以上置いておくときです。ブランチ上のコミットには名前があり、log に表示され、バックアップとして push もできます。' }
      ]
    },

    'merge-conflicts': {
      facts: [
        ['タイミング', 'マージベース以降に、両側が同じ行を変更したとき（または一方がファイルを編集し、もう一方が削除したとき）。'],
        ['マーカー', '<code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> 自分側（ours） · <code>=======</code> · <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> 相手側（theirs）。<code>merge.conflictStyle=zdiff3</code> を設定するとベースも表示されます。'],
        ['解決', 'ファイルを編集してすべてのマーカーを削除し、<code>git add</code> してから <code>git commit</code> します。'],
        ['中止', '<code>git merge --abort</code> で、マージを始める前の状態に戻ります。']
      ],
      pitfalls: [
        'どちらか一方を何も考えずに選ぶ（「accept ours」）と、チームメイトの変更を黙って取り消してしまうことがあります。両方を読みましょう。',
        'マーカーが残ったままのファイルをコミットしてしまう。コミット前に <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> を検索しましょう。',
        'きれいにマージされたファイルでも間違っていることがあります（例：新しいコードが改名された関数を使っている）。マージ後はテストを実行しましょう。'
      ],
      uses: [
        '長く生きた feature ブランチを main にマージする。',
        'リベース：同じマーカーが、再適用するコミットごとに現れます。解決したら <code>git rebase --continue</code>。',
        '小さく頻繁なマージと短命なブランチで、競合を少なく小さく保つ。'
      ],
      interview: [
        { q: 'マージ中の「ours」と「theirs」は何を意味しますか？', a: '「ours」は今いるブランチ（HEAD）、「theirs」はマージで取り込むブランチです。リベース中はこれが逆になり、多くの人が驚きます。' },
        { q: 'Git はなぜマージベースを必要とするのですか？', a: '誰が何を変えたかを知るためです。片側だけで変更された行は自動で取り込まれ、両側で変更された行だけが競合します。' },
        { q: 'チームでマージの競合を減らすには？', a: '短命なブランチ、main を頻繁に取り込むこと、小さく焦点を絞ったコミット、共通のフォーマットルール、そして巨大なファイルの分割です。' }
      ]
    },

    'tags-semver': {
      facts: [
        ['軽量タグ', '<code>git tag v1.0.0</code>：コミットに付けた名前にすぎません。'],
        ['注釈付きタグ', '<code>git tag -a</code>：作成者・日付・メッセージを持つ本物のオブジェクトです。<code>-s</code> で署名もできます。'],
        ['セマンティックバージョニング（semver）', 'MAJOR = 破壊的変更 · MINOR = 互換性のある新機能 · PATCH = 互換性のあるバグ修正。'],
        ['push する', 'タグはデフォルトでは push されません：<code>git push origin v1.0.0</code> か <code>--follow-tags</code> を使います。']
      ],
      pitfalls: [
        '他の人がすでに fetch したタグを移動・削除すること。相手の手元には古いタグが残ります。代わりに新しいバージョンを作りましょう。',
        '<code>git push --tags</code> は、使い捨ての軽量タグも含めてローカルのタグをすべて push します。',
        '破壊的変更を MINOR リリースとして出すこと。<code>^1.2.0</code> の更新を許可している利用者の環境が壊れます。'
      ],
      uses: [
        'すべてのリリースに印を付け、出荷したコードを正確に再ビルドできるようにする。',
        '<code>v*</code> タグが push されたときにパッケージをビルドして公開する CI パイプライン。',
        'Conventional Commits 形式のメッセージ（<code>fix:</code>、<code>feat:</code>、<code>feat!:</code>）で、次のバージョンを自動で決める。'
      ],
      interview: [
        { q: 'タグとブランチの違いは？', a: 'どちらもコミットを指しますが、ブランチは新しいコミットとともに前へ進み、タグはずっと固定のままであることを前提としています。' },
        { q: 'semver でバージョン 0.y.z は何を意味しますか？', a: '初期開発段階です。いつ何が変わってもおかしくないので、公開 API はまだ安定しているとみなすべきではありません。' },
        { q: '<code>git describe</code> は何を出力しますか？', a: '到達可能な最も近いタグ、そこからのコミット数、短いハッシュです。例：<code>v2.0.0-1-g7c3e</code>。ビルドのバージョンとして便利です。' }
      ]
    },

    'reflog': {
      facts: [
        ['記録する内容', 'HEAD と各ブランチのすべての移動：コミット、reset、チェックアウト、リベース、マージ。'],
        ['名前', '<code>HEAD@{2}</code> = 2 回前の移動時に HEAD がいた場所。<code>main@{yesterday}</code> も使えます。'],
        ['ローカルのみ', 'クローンごとに独自の reflog があり、push も fetch もされません。'],
        ['有効期限', 'デフォルトでは、エントリは 90 日、どのブランチからも到達できないコミットは 30 日残ります。その後 <code>git gc</code> が削除することがあります。']
      ],
      pitfalls: [
        '<code>reset --hard</code> で失った未コミットの変更は reflog に<b>ありません</b>。記録されるのはコミットだけです。',
        'さらに移動した後で <code>HEAD@{1}</code> を使うこと。HEAD が動くたびに番号がずれるので、先に一覧を確認しましょう。',
        '新しいクローンには、あなたの過去の移動履歴がありません。別のマシンでは reflog は役に立ちません。'
      ],
      uses: [
        '間違った <code>reset</code>、<code>rebase</code>、<code>commit --amend</code> を取り消す。',
        '<code>git branch -D</code> で削除したブランチを復元する。',
        'reset、マージ、リベースの直後に戻るための手早いショートカットとしての <code>ORIG_HEAD</code>。'
      ],
      interview: [
        { q: '誤ってブランチを強制削除しました。どうやって取り戻しますか？', a: '<code>git reflog</code> でその最後のコミットを探し（checkout や commit の行を見ます）、<code>git branch name &lt;hash&gt;</code> を実行します。' },
        { q: 'reflog と log の違いは？', a: '<code>git log</code> はコミットから親へのリンクをたどります。<code>git reflog</code> は HEAD 自体がいた場所を一覧にするので、もうどのブランチからも到達できないコミットも含まれます。' }
      ]
    }
  });
})();
