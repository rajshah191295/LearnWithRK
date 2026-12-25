/* Docker & Kubernetes track: Intermediate lessons (level 'mid'): multi-stage builds, image size & build cache,
 * Docker Compose, networking between containers.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items and wires), so jumping lands on the
 * same picture as playback. Every class and id starts with dk-m- (CSS: intermediate.css).
 * Numbers on stage come from the fixed data below; a check throws if they drift. Image sizes and build times are
 * example figures, close to what you see in practice but not measurements.
 * People, companies and figures are fictional examples (KumoCart is a made-up Tokyo online shop). */
(function () {
  'use strict';
  var I0 = LL.item, svg = LL.svg, wire0 = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var mb = function (v) { return comma(v) + ' MB'; };

  /* a registry per lesson: every stage item and wire goes through it, so paint() can hide everything else */
  var reg = function () {
    var items = [], wires = [];
    var split = function (s) { return [].concat(s || []).join(' ').trim().split(/\s+/).filter(Boolean); };
    return {
      I: function (id, x, y, html, o) { items.push(id); return I0(id, x, y, html, o); },
      W: function (id, d, o) { wires.push(id); return wire0(id, d, o); },
      moral: function (id, text) { items.push(id); return I0(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
      paint: function (a, shown, drawn) {
        var on = split(shown), dw = split(drawn);
        var off = items.filter(function (id) { return on.indexOf(id) < 0; });
        var woff = wires.filter(function (id) { return dw.indexOf(id) < 0; });
        if (off.length) a.hide(off);
        if (on.length) a.show(on);
        if (woff.length) a.rm(woff, 'drawn');
        if (dw.length) a.draw(dw);
      }
    };
  };

  var S = [];

  /* ======================= 1. Multi-stage builds ======================= */
  /* instruction, what the layer holds, size in MB (example sizes) */
  var MS_B = [
    ['FROM node:22 AS build', 'full base: OS, compilers, npm', 1100],
    ['RUN npm ci', 'every dependency, dev tools too', 420],
    ['COPY . .', 'source code and tests', 30],
    ['RUN npm run build', 'dist/: the compiled app', 12]
  ];
  var MS_R = [
    ['FROM node:22-slim', 'small base: just Node', 220],
    ['COPY --from=build …', 'node_modules (production only)', 95],
    ['COPY --from=build …', 'dist/', 12],
    ['USER node · CMD', 'settings only, no files', 0]
  ];
  var MS_PROD = 95;                                   /* node_modules after npm prune --omit=dev */
  var MS_BT = sum(MS_B.map(function (l) { return l[2]; }));
  var MS_RT = sum(MS_R.map(function (l) { return l[2]; }));
  var MS_SAVE = Math.round(100 * (1 - MS_RT / MS_BT));
  if (MS_BT !== 1562 || MS_RT !== 327 || MS_SAVE !== 79 || MS_R[1][2] !== MS_PROD || MS_R[2][2] !== MS_B[3][2])
    throw new Error('multi-stage: data drifted');
  var MS_MAX = MS_B[0][2];
  var layer = function (R, id, x, y, l, t) {
    return R.I(id, x, y, '<b class="dk-m-ln">' + l[0] + '</b><b class="dk-m-lv">' + (l[2] ? mb(l[2]) : '0 MB') + '</b>' +
      '<span class="dk-m-ld">' + l[1] + '</span><i class="dk-m-lb" style="width:' + (100 * l[2] / MS_MAX).toFixed(1) + '%"></i>',
      { w: 360, h: 44, cls: 'dk-m-layer ' + t + ' hidden' });
  };
  (function () {
    var R = reg();
    var B = ids('dk-m-ms-b', 4), RR = ids('dk-m-ms-r', 4);
    var html = svg() +
      R.I('dk-m-ms-hb', 20, 12, 'stage 1 · <b>build</b>', { cls: 'dk-m-h hidden' }) +
      R.I('dk-m-ms-hr', 420, 12, 'stage 2 · <b>runtime</b> (the image you ship)', { cls: 'dk-m-h hidden' }) +
      MS_B.map(function (l, i) { return layer(R, B[i], 20, 36 + i * 50, l, 'blue'); }).join('') +
      MS_R.map(function (l, i) { return layer(R, RR[i], 420, 36 + i * 50, l, 'green'); }).join('') +
      R.I('dk-m-ms-pr', 150, 64, '<span class="chip amber">npm prune → ' + mb(MS_PROD) + ' left</span>', { cls: 'hidden' }) +
      R.I('dk-m-ms-tb', 20, 240, '<i>stage 1 if shipped</i><b>' + mb(MS_BT) + '</b>', { w: 360, cls: 'dk-m-total blue hidden' }) +
      R.I('dk-m-ms-tr', 420, 240, '<i>final image</i><b>' + mb(MS_RT) + '</b>', { w: 360, cls: 'dk-m-total green hidden' }) +
      R.I('dk-m-ms-st', 90, 120, '<span class="badge" style="--c:var(--red)">discarded after the build</span>', { cls: 'dk-m-stamp hidden' }) +
      R.I('dk-m-ms-c0', 20, 296, '<span>one stage (build = ship)</span><span class="dk-m-track"><i id="dk-m-ms-c0b"></i></span><b>' + mb(MS_BT) + '</b>',
        { w: 760, h: 30, cls: 'dk-m-cmp blue hidden' }) +
      R.I('dk-m-ms-c1', 20, 334, '<span>multi-stage: <b>−' + MS_SAVE + '%</b></span><span class="dk-m-track"><i id="dk-m-ms-c1b"></i></span><b>' + mb(MS_RT) + '</b>',
        { w: 760, h: 30, cls: 'dk-m-cmp green hidden' }) +
      R.moral('dk-m-ms-moral', 'Build with everything, ship only what runs');
    var bars = function (a, on) {
      a.css('dk-m-ms-c0b', 'width', on ? '100%' : '0');
      a.css('dk-m-ms-c1b', 'width', on ? (100 * MS_RT / MS_BT).toFixed(1) + '%' : '0');
    };
    var base = function (a, shown, gone) {
      R.paint(a, shown);
      if (gone) a.add(B, 'dk-m-gone'); else a.rm(B, 'dk-m-gone');
      bars(a, gone);
    };
    var head = 'dk-m-ms-hb ' + B.join(' ');
    var full = head + ' dk-m-ms-tb dk-m-ms-hr ' + RR.join(' ') + ' dk-m-ms-tr';
    S.push({
      level: 'mid', id: 'multi-stage', title: 'Multi-Stage Builds', pillar: 'Images', file: 'web/Dockerfile', lang: 'dockerfile',
      tag: 'A Dockerfile can have <b>several FROM stages</b>. Build in a big stage with every tool, then copy <b>only the output</b> into a small final stage.',
      code: [
        '# syntax=docker/dockerfile:1',
        '# Stage 1: build (compilers + dev deps)',
        'FROM node:22 AS build',
        'WORKDIR /src',
        'COPY package.json package-lock.json ./',
        'RUN npm ci',
        'COPY . .',
        'RUN npm run build',
        'RUN npm prune --omit=dev',
        '',
        '# Stage 2: runtime (only what runs)',
        'FROM node:22-slim',
        'WORKDIR /app',
        'COPY --from=build /src/node_modules ./node_modules',
        'COPY --from=build /src/dist ./dist',
        'USER node',
        'CMD ["node", "dist/server.js"]'
      ].join('\n'),
      html: html,
      steps: [
        { line: [1, 2, 3], say: 'KumoCart’s storefront is a Node app. Stage 1 starts from the full <b>node:22</b> image: ' + mb(MS_B[0][2]) + ' of OS, compilers and npm. Great for building, heavy for shipping.', run: function (a) {
          base(a, 'dk-m-ms-hb ' + B[0]);
        }, wait: 3400 },
        { line: [4, 5], say: '<b>npm ci</b> installs every dependency, including dev tools such as the TypeScript compiler and the test runner: another ' + mb(MS_B[1][2]) + '.', run: function (a) {
          base(a, 'dk-m-ms-hb ' + B.slice(0, 2).join(' '));
          a.flash(B[1]);
        }, wait: 3400 },
        { line: [6, 7], say: 'Copy the source and compile it. The part that actually runs, <b>dist/</b>, is only ' + mb(MS_B[3][2]) + '. Shipping this stage as it is would mean a <b>' + mb(MS_BT) + '</b> image.', run: function (a) {
          base(a, head + ' dk-m-ms-tb');
          a.flash('dk-m-ms-tb');
        }, wait: 3600 },
        { line: [8], say: '<b>npm prune --omit=dev</b> deletes the dev-only packages, so the node_modules folder left behind holds just ' + mb(MS_PROD) + ' of production code.', run: function (a) {
          base(a, head + ' dk-m-ms-tb dk-m-ms-pr');
          a.flash('dk-m-ms-pr');
        }, wait: 3400 },
        { line: [10, 11, 12], say: 'A second <b>FROM</b> starts a brand-new stage from <b>node:22-slim</b> (' + mb(MS_R[0][2]) + '). Nothing from stage 1 comes along unless you copy it.', run: function (a) {
          base(a, head + ' dk-m-ms-tb dk-m-ms-pr dk-m-ms-hr ' + RR[0]);
          a.flash(RR[0]);
        }, wait: 3400 },
        { line: [13, 14], say: '<b>COPY --from=build</b> picks exactly two folders out of stage 1: the production node_modules (' + mb(MS_PROD) + ') and dist/ (' + mb(MS_B[3][2]) + ') and nothing else.', run: function (a) {
          base(a, head + ' dk-m-ms-tb dk-m-ms-pr dk-m-ms-hr ' + RR.slice(0, 3).join(' '));
          a.send(B[1], RR[1], mb(MS_PROD), 'ok');
          a.later(500, function () { a.send(B[3], RR[2], mb(MS_B[3][2]), 'ok'); });
        }, wait: 3600 },
        { line: [15, 16], say: '<b>USER node</b> drops root and <b>CMD</b> says how to start. They add settings, not megabytes. The final image is <b>' + mb(MS_RT) + '</b> in total.', run: function (a) {
          base(a, full);
          a.flash('dk-m-ms-tr');
        }, wait: 3400 },
        { line: [11], say: 'Only the <b>last stage</b> becomes the image. Stage 1 stays in the local build cache, never in the registry: ' + mb(MS_BT) + ' → ' + mb(MS_RT) + ', <b>' + MS_SAVE + '% smaller</b> to push, pull and scan.', run: function (a) {
          base(a, full + ' dk-m-ms-st dk-m-ms-c0 dk-m-ms-c1', true);
        }, wait: 4000 },
        { line: [2, 11], say: 'Fewer files also means fewer packages for attackers and scanners to worry about. Name stages (<b>AS build</b>) so the copy lines stay readable.', run: function (a) {
          base(a, full + ' dk-m-ms-st dk-m-ms-c0 dk-m-ms-c1 dk-m-ms-moral', true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Image size & build cache ======================= */
  var IC_BAD = [['FROM python:3.12-slim', 0], ['WORKDIR /app', 0], ['COPY . .', 1.0], ['RUN pip install …', 64]];
  var IC_GOOD = [['FROM python:3.12-slim', 0], ['WORKDIR /app', 0], ['COPY requirements.txt .', 0.1], ['RUN pip install …', 64], ['COPY . .', 1.0]];
  var IC_EDITS = 20;                                   /* code edits (rebuilds) in a working day */
  /* states: r = runs, c = cached (one letter per row) */
  var IC_ST = {
    first: ['rrrr', 'rrrrr'],
    code: ['ccrr', 'ccccr'],
    reqs: ['ccrr', 'ccrrr']
  };
  var icTime = function (rows, st) { return Math.round(10 * sum(rows.map(function (r, i) { return st[i] === 'r' ? r[1] : 0; }))) / 10; };
  var IC_T = {};
  Object.keys(IC_ST).forEach(function (k) { IC_T[k] = [icTime(IC_BAD, IC_ST[k][0]), icTime(IC_GOOD, IC_ST[k][1])]; });
  var IC_DAY_BAD = IC_EDITS * IC_T.code[0], IC_DAY_GOOD = IC_EDITS * IC_T.code[1];
  /* image size: base, dependencies, pip download cache, code (MB) */
  var IC_SZ = [125, 130, 140, 2];
  var IC_WITH = sum(IC_SZ), IC_NOC = IC_WITH - IC_SZ[2];
  /* build context: .git, .venv, tests/fixtures, the app itself (MB) */
  var IC_CX = [310, 150, 14, 6];
  var IC_CXT = sum(IC_CX);
  if (IC_T.first.join() !== '65,65.1' || IC_T.code.join() !== '65,1' || IC_T.reqs.join() !== '65,65.1' ||
    IC_DAY_BAD !== 1300 || IC_DAY_GOOD !== 20 || (IC_DAY_BAD / 60).toFixed(1) !== '21.7' ||
    IC_WITH !== 397 || IC_NOC !== 257 || IC_CXT !== 480 || IC_CX[3] !== 6) throw new Error('image-size-cache: data drifted');
  var sec = function (t) { return t.toFixed(1) + ' s'; };
  (function () {
    var R = reg();
    var BR = ids('dk-m-ic-b', IC_BAD.length), GR = ids('dk-m-ic-g', IC_GOOD.length);
    var row = function (id, x, y, r) {
      return R.I(id, x, y, '<code>' + r[0] + '</code><span class="dk-m-st" id="' + id + 's">–</span>', { w: 370, h: 34, cls: 'dk-m-row hidden' });
    };
    var SZW = 440 / IC_WITH, CXW = 440 / IC_CXT;
    var seg = function (v, k, w, label) {
      return '<span class="dk-m-seg dk-m-s' + k + '" style="width:' + Math.max(2, Math.round(v * w)) + 'px">' + (label || '') + '</span>';
    };
    var html = svg() +
      R.I('dk-m-ic-ev', 250, 6, '<span class="chip amber" id="dk-m-ic-evt">–</span>', { w: 300, style: 'text-align:center', cls: 'hidden' }) +
      R.I('dk-m-ic-hb', 20, 46, 'bad order: code before deps', { cls: 'dk-m-h hidden' }) +
      R.I('dk-m-ic-hg', 410, 46, 'good order: deps first, code last', { cls: 'dk-m-h hidden' }) +
      IC_BAD.map(function (r, i) { return row(BR[i], 20, 70 + i * 42, r); }).join('') +
      IC_GOOD.map(function (r, i) { return row(GR[i], 410, 70 + i * 42, r); }).join('') +
      R.I('dk-m-ic-tb', 20, 292, '<i>build time</i><b id="dk-m-ic-tbv">–</b>', { w: 370, cls: 'dk-m-total gray hidden' }) +
      R.I('dk-m-ic-tg', 410, 292, '<i>build time</i><b id="dk-m-ic-tgv">–</b>', { w: 370, cls: 'dk-m-total gray hidden' }) +
      R.I('dk-m-ic-day', 20, 340, IC_EDITS + ' code edits a day: <b>' + (IC_DAY_BAD / 60).toFixed(1) + ' min</b> of waiting vs <b>' + IC_DAY_GOOD + ' s</b>',
        { w: 760, style: 'text-align:center', cls: 'dk-m-note hidden' }) +
      /* size panel */
      R.I('dk-m-ic-sh', 20, 40, 'image size', { cls: 'dk-m-h hidden' }) +
      R.I('dk-m-ic-s0', 20, 64, '<span>pip install (default)</span><span class="dk-m-stack">' +
        seg(IC_SZ[0], 0, SZW, 'base') + seg(IC_SZ[1], 1, SZW, 'deps') + seg(IC_SZ[2], 2, SZW, 'pip cache') + seg(IC_SZ[3], 3, SZW) + '</span><b>' + mb(IC_WITH) + '</b>',
        { w: 760, h: 30, cls: 'dk-m-bar hidden' }) +
      R.I('dk-m-ic-s1', 20, 104, '<span>pip install --no-cache-dir</span><span class="dk-m-stack">' +
        seg(IC_SZ[0], 0, SZW, 'base') + seg(IC_SZ[1], 1, SZW, 'deps') + seg(IC_SZ[3], 3, SZW) + '</span><b>' + mb(IC_NOC) + '</b>',
        { w: 760, h: 30, cls: 'dk-m-bar hidden' }) +
      R.I('dk-m-ic-ch', 20, 170, 'build context sent to the builder', { cls: 'dk-m-h hidden' }) +
      R.I('dk-m-ic-c0', 20, 194, '<span>no .dockerignore</span><span class="dk-m-stack">' +
        seg(IC_CX[0], 0, CXW, '.git') + seg(IC_CX[1], 1, CXW, '.venv') + seg(IC_CX[2], 4, CXW) + seg(IC_CX[3], 3, CXW) + '</span><b>' + mb(IC_CXT) + '</b>',
        { w: 760, h: 30, cls: 'dk-m-bar hidden' }) +
      R.I('dk-m-ic-c1', 20, 234, '<span>with .dockerignore</span><span class="dk-m-stack">' +
        seg(IC_CX[3], 3, CXW) + '</span><b>' + mb(IC_CX[3]) + '</b>',
        { w: 760, h: 30, cls: 'dk-m-bar hidden' }) +
      R.I('dk-m-ic-n', 20, 290, '–', { w: 760, cls: 'dk-m-note hidden' }) +
      R.moral('dk-m-ic-moral', 'Order layers from rarely changed to often changed');
    var stat = function (a, rows, idl, st) {
      rows.forEach(function (r, i) {
        var s = st ? st[i] : '';
        a.text(idl[i] + 's', s === 'r' ? 'RUN' + (r[1] ? ' ' + sec(r[1]) : '') : s === 'c' ? 'CACHED' : '–');
        tone(a, idl[i] + 's', s === 'r' ? 'amber' : s === 'c' ? 'green' : 'gray');
        tone(a, idl[i], s === 'r' ? 'amber' : s === 'c' ? 'green' : 'gray');
      });
    };
    /* k: state key or null; which: 0 bad only, 1 both */
    var cols = function (a, k, ev, extra) {
      var st = k ? IC_ST[k] : null;
      var shown = 'dk-m-ic-hb ' + BR.join(' ') + (st ? ' dk-m-ic-tb' : '') + ' dk-m-ic-hg ' + GR.join(' ') + (st ? ' dk-m-ic-tg' : '');
      R.paint(a, shown + (ev ? ' dk-m-ic-ev' : '') + ' ' + (extra || ''));
      a.text('dk-m-ic-evt', ev || '–');
      stat(a, IC_BAD, BR, st && st[0]);
      stat(a, IC_GOOD, GR, st && st[1]);
      a.text('dk-m-ic-tbv', st ? sec(IC_T[k][0]) : '–');
      a.text('dk-m-ic-tgv', st ? sec(IC_T[k][1]) : '–');
      tone(a, 'dk-m-ic-tb', st ? (IC_T[k][0] > 10 ? 'red' : 'green') : 'gray');
      tone(a, 'dk-m-ic-tg', st ? (IC_T[k][1] > 10 ? 'red' : 'green') : 'gray');
    };
    var sizes = function (a, extra, note, t) {
      R.paint(a, 'dk-m-ic-sh dk-m-ic-s0 dk-m-ic-s1 ' + (extra || ''));
      if (note) { a.text('dk-m-ic-n', note); tone(a, 'dk-m-ic-n', t); }
    };
    S.push({
      level: 'mid', id: 'image-size-cache', title: 'Image Size & Build Cache', pillar: 'Images', file: 'api/Dockerfile', lang: 'dockerfile',
      tag: 'Every instruction is a <b>cached layer</b>. When one changes, it and <b>every layer after it</b> rebuild, so put what changes least at the top.',
      code: [
        '# api: KumoCart orders API (Python)',
        '# BAD order: code before deps',
        'FROM python:3.12-slim',
        'WORKDIR /app',
        'COPY . .',
        'RUN pip install -r requirements.txt',
        '',
        '# GOOD order: deps first, code last',
        'FROM python:3.12-slim',
        'WORKDIR /app',
        'COPY requirements.txt .',
        'RUN pip install --no-cache-dir -r requirements.txt',
        'COPY . .',
        'CMD ["python", "-m", "orders"]',
        '',
        '# .dockerignore (keep out of the build context)',
        '.git',
        '.venv',
        '__pycache__',
        'tests/fixtures'
      ].join('\n'),
      html: html,
      steps: [
        { line: [2, 3, 4, 5], say: 'Each instruction makes a <b>layer</b>, and BuildKit caches it. The cache key is the instruction plus the <b>files it reads</b>: if neither changed, the old layer is reused.', run: function (a) {
          cols(a, null);
        }, wait: 3600 },
        { line: [8, 9, 10, 11, 12], say: 'The first build of either Dockerfile runs every step: about <b>' + sec(IC_T.first[0]) + '</b>, almost all of it in <b>pip install</b>.', run: function (a) {
          cols(a, 'first', 'first build');
        }, wait: 3400 },
        { line: [4, 5], say: 'Now a developer edits one line of <b>orders/app.py</b>. In the bad order, <b>COPY . .</b> sees a changed file, so its layer misses, and pip runs again: <b>' + sec(IC_T.code[0]) + '</b>.', run: function (a) {
          cols(a, 'code', 'edit: orders/app.py');
          a.flash(BR[2] + ' ' + BR[3], 'shake');
        }, wait: 3800 },
        { line: [10, 11, 12], say: 'In the good order, <b>requirements.txt</b> did not change, so the dependency layers are <b>CACHED</b>. Only the last COPY reruns: <b>' + sec(IC_T.code[1]) + '</b>.', run: function (a) {
          cols(a, 'code', 'edit: orders/app.py');
          a.flash(GR[4]);
        }, wait: 3600 },
        { line: [4, 5, 12], say: 'The rule: once a layer misses, <b>every layer after it</b> rebuilds too. Over a day the order makes a real difference.', run: function (a) {
          cols(a, 'code', 'edit: orders/app.py', 'dk-m-ic-day');
          a.flash('dk-m-ic-day');
        }, wait: 3800 },
        { line: [10, 11], say: 'When <b>requirements.txt</b> itself changes, the good order rebuilds the dependencies too (' + sec(IC_T.reqs[1]) + '). That is correct, and it is rare.', run: function (a) {
          cols(a, 'reqs', 'edit: requirements.txt');
          a.flash(GR[2]);
        }, wait: 3600 },
        { line: [11], say: 'Size matters too. pip keeps a download cache by default; <b>--no-cache-dir</b> leaves it out of the layer: ' + mb(IC_WITH) + ' → <b>' + mb(IC_NOC) + '</b>.', run: function (a) {
          sizes(a, 'dk-m-ic-n', 'A file deleted in a <b>later</b> layer still sits in the earlier one. Clean up in the <b>same RUN</b> that made it, or never write it.', 'amber');
        }, wait: 4000 },
        { line: [15, 16, 17, 18, 19], say: 'Before building, Docker sends the folder (the <b>build context</b>) to the builder. A <b>.dockerignore</b> keeps .git and .venv out: ' + mb(IC_CXT) + ' → <b>' + mb(IC_CX[3]) + '</b>.', run: function (a) {
          sizes(a, 'dk-m-ic-ch dk-m-ic-c0 dk-m-ic-c1 dk-m-ic-n', 'Smaller context, faster builds, and no secrets or local files slipping into <b>COPY . .</b>', 'green');
        }, wait: 4000 },
        { line: [10, 11, 12], say: 'Fast builds and small images come from the same habit: <b>stable things first</b>, often-changed code last, and nothing extra in the layers.', run: function (a) {
          cols(a, 'code', 'edit: orders/app.py', 'dk-m-ic-moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Docker Compose ======================= */
  var CP_SVC = ['web', 'api', 'db', 'cache'];
  var CP_FROM = ['build ./web', 'build ./api', 'postgres:16', 'redis:7'];
  /* seconds after `docker compose up`: db starts 0 / healthy, cache running, api running, web running */
  var CP_T = { dbHealthy: 6, cache: 1, api: 7, web: 9 };
  if (!(CP_T.api > CP_T.dbHealthy && CP_T.web > CP_T.api && CP_T.cache < CP_T.dbHealthy) || CP_SVC.length !== 4)
    throw new Error('compose: data drifted');
  (function () {
    var R = reg();
    var POS = [[40, 64], [300, 64], [570, 40], [570, 240]];
    var card = function (k) {
      var id = 'dk-m-cp-' + CP_SVC[k];
      return R.I(id, POS[k][0], POS[k][1], '<div class="hd">' + CP_SVC[k] + '</div>' +
        '<div class="field"><i>from</i><b id="' + id + 'f">' + CP_FROM[k] + '</b></div>' +
        '<div class="field"><b id="' + id + 's">–</b></div>', { w: 190, cls: 'card dk-m-svc gray hidden' });
    };
    var CARDS = CP_SVC.map(function (s) { return 'dk-m-cp-' + s; });
    var html = svg(
      R.W('dk-m-cp-w0', 'M 232 112 L 298 112', { cls: 'dk-m-wire-dep' }) +
      R.W('dk-m-cp-w1', 'M 492 100 L 568 84', { cls: 'dk-m-wire-dep' }) +
      R.W('dk-m-cp-w2', 'M 492 130 L 568 280', { cls: 'dk-m-wire-dep' })) +
      R.I('dk-m-cp-rg', 16, 12, '<span class="region-l">laptop · project kumocart</span>', { w: 772, h: 372, cls: 'region hidden' }) +
      CP_SVC.map(function (s, k) { return card(k); }).join('') +
      R.I('dk-m-cp-vol', 570, 172, '<span class="chip purple">volume pgdata</span> <span class="label" id="dk-m-cp-volt">–</span>', { w: 210, cls: 'hidden' }) +
      R.I('dk-m-cp-port', 40, 196, '<span class="chip purple">host 8080 → web 3000</span>', { cls: 'hidden' }) +
      R.I('dk-m-cp-br', 40, 290, '<span class="chip blue big">browser: localhost:8080</span>', { cls: 'hidden' }) +
      R.I('dk-m-cp-cmd', 300, 208, '<span class="chip big" id="dk-m-cp-cmdt">–</span>', { cls: 'hidden' }) +
      R.I('dk-m-cp-n', 300, 268, '–', { w: 230, cls: 'dk-m-note hidden' }) +
      R.moral('dk-m-cp-moral', 'One file describes the whole app: start it, stop it, share it');
    /* st: [web, api, db, cache] state text; tn: tones */
    var states = function (a, st, tn) {
      CP_SVC.forEach(function (s, k) {
        a.text('dk-m-cp-' + s + 's', st[k]);
        tone(a, 'dk-m-cp-' + s, tn[k]);
      });
    };
    var at = function (t) { return 't+' + t + ' s'; };
    var RUN = ['running · ' + at(CP_T.web), 'running · ' + at(CP_T.api), 'healthy · ' + at(CP_T.dbHealthy), 'running · ' + at(CP_T.cache)];
    var paint = function (a, shown, drawn, cmd, note, nt) {
      R.paint(a, 'dk-m-cp-rg ' + CARDS.join(' ') + ' ' + (cmd ? 'dk-m-cp-cmd ' : '') + (note ? 'dk-m-cp-n ' : '') + (shown || ''), drawn);
      a.text('dk-m-cp-cmdt', cmd || '–');
      a.text('dk-m-cp-n', note || '–');
      tone(a, 'dk-m-cp-n', nt || 'amber');
      a.text('dk-m-cp-volt', 'kept on disk');
    };
    var WIRES = 'dk-m-cp-w0 dk-m-cp-w1 dk-m-cp-w2';
    S.push({
      level: 'mid', id: 'compose', title: 'Docker Compose', pillar: 'Local stack', file: 'compose.yaml', lang: 'yaml',
      tag: 'Compose describes a <b>multi-container app in one YAML file</b>: services, ports, settings, start order and volumes, then starts it all with <b>docker compose up</b>.',
      code: [
        '# compose.yaml: KumoCart on one laptop',
        'services:',
        '  web:',
        '    build: ./web',
        '    ports:',
        '      - "8080:3000"',
        '    environment:',
        '      API_URL: http://api:8000',
        '    depends_on: [api]',
        '  api:',
        '    build: ./api',
        '    environment:',
        '      DATABASE_URL: postgres://kumo:${DB_PASSWORD}@db:5432/shop',
        '      REDIS_URL: redis://cache:6379',
        '    depends_on:',
        '      db: { condition: service_healthy }',
        '      cache: { condition: service_started }',
        '  db:',
        '    image: postgres:16',
        '    environment:',
        '      POSTGRES_USER: kumo',
        '      POSTGRES_PASSWORD: ${DB_PASSWORD}',
        '      POSTGRES_DB: shop',
        '    volumes:',
        '      - pgdata:/var/lib/postgresql/data',
        '    healthcheck:',
        '      test: ["CMD", "pg_isready", "-U", "kumo"]',
        '      interval: 2s',
        '  cache:',
        '    image: redis:7',
        'volumes:',
        '  pgdata: {}',
        '# docker compose up -d   ·   docker compose down'
      ].join('\n'),
      html: html,
      steps: [
        { line: [1, 2, 9, 17, 28], say: 'Under <b>services:</b> each key is one container: the storefront <b>web</b>, the orders <b>api</b>, a Postgres <b>db</b> and a Redis <b>cache</b>.', run: function (a) {
          paint(a, '', '');
          states(a, ['defined', 'defined', 'defined', 'defined'], ['gray', 'gray', 'gray', 'gray']);
        }, wait: 3400 },
        { line: [3, 10, 18, 29], say: '<b>build:</b> makes an image from a folder with a Dockerfile (your own code); <b>image:</b> pulls a ready-made one from a registry.', run: function (a) {
          paint(a, '', '');
          states(a, ['defined', 'defined', 'defined', 'defined'], ['blue', 'blue', 'purple', 'purple']);
        }, wait: 3400 },
        { line: [8, 14, 15, 16, 32], say: '<b>docker compose up -d</b> reads <b>depends_on</b> and starts the leaves first: db and cache. web and api wait.', run: function (a) {
          paint(a, '', WIRES, '$ docker compose up -d');
          states(a, ['waiting', 'waiting', 'starting', 'starting'], ['gray', 'gray', 'amber', 'amber']);
        }, wait: 3600 },
        { line: [25, 26, 27], say: 'A container that has started is not yet <b>ready</b>. The <b>healthcheck</b> runs pg_isready every 2 s; Postgres reports healthy at <b>' + at(CP_T.dbHealthy) + '</b>, and only then counts as ready.', run: function (a) {
          paint(a, '', WIRES, '$ docker compose up -d');
          states(a, ['waiting', 'waiting', RUN[2], RUN[3]], ['gray', 'gray', 'green', 'green']);
          a.flash('dk-m-cp-db');
        }, wait: 3800 },
        { line: [14, 15, 16], say: 'Because of <b>condition: service_healthy</b>, the api starts only now, at ' + at(CP_T.api) + ', so its first database query does not fail.', run: function (a) {
          paint(a, '', WIRES, '$ docker compose up -d');
          states(a, ['waiting', RUN[1], RUN[2], RUN[3]], ['gray', 'green', 'green', 'green']);
          a.flash('dk-m-cp-api');
        }, wait: 3600 },
        { line: [4, 5], say: 'web starts last (' + at(CP_T.web) + '). <b>ports: "8080:3000"</b> publishes it: your browser opens localhost:8080, and Docker forwards to port 3000 inside the container.', run: function (a) {
          paint(a, 'dk-m-cp-port dk-m-cp-br', WIRES, '$ docker compose up -d');
          states(a, RUN, ['green', 'green', 'green', 'green']);
          a.send('dk-m-cp-br', 'dk-m-cp-web', 'GET /', 'ok');
        }, wait: 3800 },
        { line: [7, 12, 13], say: 'Compose puts all four on one network, and every <b>service name is a hostname</b>: the api reaches <b>db:5432</b> and <b>cache:6379</b>. No IP addresses in config.', run: function (a) {
          paint(a, 'dk-m-cp-port dk-m-cp-br', WIRES, '', 'Passwords come from <b>${DB_PASSWORD}</b>, read from your shell or a .env file, not written in the YAML.', 'green');
          states(a, RUN, ['green', 'green', 'green', 'green']);
          a.send('dk-m-cp-api', 'dk-m-cp-db', 'db:5432', 'ok');
          a.later(450, function () { a.send('dk-m-cp-api', 'dk-m-cp-cache', 'cache:6379', 'ok'); });
        }, wait: 4000 },
        { line: [23, 24, 30, 31], say: '<b>docker compose down</b> removes the containers and the network, but the named volume <b>pgdata</b> keeps the orders. Next <b>up</b> finds the data still there.', run: function (a) {
          paint(a, 'dk-m-cp-vol', '', '$ docker compose down', '<b>down -v</b> also deletes volumes: only for a clean slate.', 'red');
          states(a, ['removed', 'removed', 'removed', 'removed'], ['gray', 'gray', 'gray', 'gray']);
          a.flash('dk-m-cp-vol');
        }, wait: 4000 },
        { line: [0], say: 'A new teammate clones the repo and runs one command to get the same four services, same versions, same settings. That is the point of Compose.', run: function (a) {
          paint(a, 'dk-m-cp-vol dk-m-cp-port dk-m-cp-moral', WIRES, '$ docker compose up -d');
          states(a, RUN, ['green', 'green', 'green', 'green']);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 4. Networking between containers ======================= */
  var NW_NET = '172.20.0.';
  var NW_IP = { db: 2, api: 3, web: 4 };              /* handed out in start order on shop-net */
  var NW_OLD = '172.17.0.2';                          /* default bridge */
  var NW_DNS = '127.0.0.11';
  var NW_PORT = [8080, 3000], NW_DB = 5432, NW_API = 8000;
  if (!(NW_IP.db < NW_IP.api && NW_IP.api < NW_IP.web) || NW_IP.db !== 2 || NW_PORT[0] === NW_PORT[1])
    throw new Error('container-networking: data drifted');
  var ip = function (k) { return NW_NET + NW_IP[k]; };
  (function () {
    var R = reg();
    var box = function (id, x, y, name, addr, t) {
      return R.I(id, x, y, '<div class="hd">' + name + '</div><div class="dk-m-ip">' + addr + '</div>', { w: 150, cls: 'card ' + t + ' hidden' });
    };
    var html = svg(
      R.W('dk-m-nw-w0', 'M 362 206 L 440 134', { cls: 'dk-m-wire-ok' }) +
      R.W('dk-m-nw-w1', 'M 150 134 L 226 186', { cls: 'dk-m-wire-ok' })) +
      R.I('dk-m-nw-host', 10, 8, '<span class="region-l">laptop · Docker host</span>', { w: 780, h: 382, cls: 'region hidden' }) +
      R.I('dk-m-nw-net', 26, 40, '<span class="region-l">network shop-net · 172.20.0.0/16</span>', { w: 524, h: 240, cls: 'region hidden', style: 'border-color:var(--blue)' }) +
      R.I('dk-m-nw-br', 566, 40, '<span class="region-l">default bridge</span>', { w: 210, h: 240, cls: 'region hidden' }) +
      box('dk-m-nw-web', 46, 80, 'web', ip('web'), 'green') +
      box('dk-m-nw-dns', 210, 80, 'DNS', NW_DNS, 'purple') +
      box('dk-m-nw-db', 384, 80, 'db', ip('db'), 'blue') +
      box('dk-m-nw-api', 210, 186, 'api', ip('api'), 'blue') +
      box('dk-m-nw-old', 596, 110, 'old', NW_OLD, 'gray') +
      R.I('dk-m-nw-x', 586, 200, '<span class="chip red">bad address \'db\'</span>', { cls: 'hidden' }) +
      R.I('dk-m-nw-lh', 40, 240, '<span class="chip red">localhost:8000 = web itself</span>', { cls: 'hidden' }) +
      R.I('dk-m-nw-p0', 30, 296, '<span class="chip purple">host :8080 → web :3000</span>', { cls: 'hidden' }) +
      R.I('dk-m-nw-p1', 30, 340, '<span class="chip">host :5432 → not published</span>', { cls: 'hidden' }) +
      R.I('dk-m-nw-term', 320, 292, '<div id="dk-m-nw-t0">–</div><div id="dk-m-nw-t1"></div><div id="dk-m-nw-t2"></div>', { w: 456, h: 88, cls: 'dk-m-term hidden' }) +
      R.moral('dk-m-nw-moral', 'Same network, call by name; publish only the front door');
    var term = function (a, lines) {
      [0, 1, 2].forEach(function (k) { a.text('dk-m-nw-t' + k, lines && lines[k] ? lines[k] : ''); });
    };
    var cmd = function (s) { return '<span class="dk-m-cmd">$ ' + s + '</span>'; };
    var ok = function (s) { return '<span class="dk-m-ok">' + s + '</span>'; };
    var bad = function (s) { return '<span class="dk-m-bad">' + s + '</span>'; };
    var NET = 'dk-m-nw-host dk-m-nw-net';
    var paint = function (a, shown, drawn, lines) {
      R.paint(a, NET + ' ' + shown + (lines ? ' dk-m-nw-term' : ''), drawn);
      term(a, lines);
      tone(a, 'dk-m-nw-web', 'green');
    };
    var DIG = [cmd('docker exec api getent hosts db'), ip('db') + '   db'];
    S.push({
      level: 'mid', id: 'container-networking', title: 'Networking Between Containers', pillar: 'Networking', file: 'network.sh', lang: 'shell',
      tag: 'On a <b>user-defined network</b>, containers find each other <b>by name</b> through Docker’s DNS. Only ports you <b>publish</b> are reachable from the host.',
      code: [
        '# KumoCart: three containers, one user-defined network',
        'docker network create shop-net',
        'docker run -d --name db --network shop-net \\',
        '  -e POSTGRES_PASSWORD=dev postgres:16',
        'docker run -d --name api --network shop-net \\',
        '  -e DB_HOST=db kumocart/api:1.4',
        'docker exec api getent hosts db',
        '#   172.20.0.2   db     (answered by 127.0.0.11)',
        '',
        '# default bridge: no names, only IPs',
        'docker run -d --name old busybox sleep 1d',
        'docker exec old ping -c1 db     # bad address',
        '',
        '# publish only the front door',
        'docker run -d --name web --network shop-net \\',
        '  -p 8080:3000 kumocart/web:2.1',
        'curl http://localhost:8080      # host -> web:3000',
        'curl http://localhost:5432      # refused',
        '',
        '# inside a container, localhost = that container',
        '#   API_URL=http://localhost:8000    wrong',
        '#   API_URL=http://api:8000          right'
      ].join('\n'),
      html: html,
      steps: [
        { line: [1], say: '<b>docker network create</b> makes a private virtual network on the host, with its own address range: <b>172.20.0.0/16</b>.', run: function (a) {
          paint(a, '', '');
          a.flash('dk-m-nw-net');
        }, wait: 3200 },
        { line: [2, 3, 4, 5], say: 'Containers started with <b>--network shop-net</b> join it and get an address each: db is ' + ip('db') + ', api is ' + ip('api') + '. Addresses change on restart, so never hard-code them.', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api', '');
        }, wait: 3600 },
        { line: [6, 7], say: 'The api asks for <b>db</b>. Docker’s built-in DNS server at <b>' + NW_DNS + '</b> answers with the container’s current IP.', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api dk-m-nw-dns', '', DIG);
          a.send('dk-m-nw-api', 'dk-m-nw-dns', 'db?');
          a.later(800, function () { a.send('dk-m-nw-dns', 'dk-m-nw-api', ip('db'), 'ok'); });
        }, wait: 3600 },
        { line: [5], say: 'So the api connects to <b>db:' + NW_DB + '</b>, by name. If db is recreated with a new IP, the name still works.', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api dk-m-nw-dns', 'dk-m-nw-w0', DIG);
          a.send('dk-m-nw-api', 'dk-m-nw-db', 'db:' + NW_DB, 'ok');
        }, wait: 3400 },
        { line: [9, 10, 11], say: 'A container on the <b>default bridge</b> (no --network) gets no name lookup for other containers, and is on a different network anyway. <b>ping db</b> fails.', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api dk-m-nw-dns dk-m-nw-br dk-m-nw-old dk-m-nw-x', 'dk-m-nw-w0',
            [cmd('docker exec old ping -c1 db'), bad('ping: bad address \'db\'')]);
          a.flash('dk-m-nw-x', 'shake');
        }, wait: 3800 },
        { line: [13, 14, 15], say: 'The storefront joins shop-net too. <b>-p 8080:3000</b> publishes one port: traffic to the host’s 8080 is forwarded to port 3000 in the web container.', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api dk-m-nw-dns dk-m-nw-web dk-m-nw-p0', 'dk-m-nw-w0');
          a.flash('dk-m-nw-p0');
        }, wait: 3600 },
        { line: [16, 17], say: 'From the host, <b>localhost:8080</b> reaches the shop. <b>localhost:5432</b> is refused: db was never published, so it is reachable only from inside shop-net.', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api dk-m-nw-dns dk-m-nw-web dk-m-nw-p0 dk-m-nw-p1', 'dk-m-nw-w0',
            [cmd('curl localhost:8080'), ok('200 OK  KumoCart'), cmd('curl localhost:5432') + bad('  connection refused')]);
          a.send('dk-m-nw-p0', 'dk-m-nw-web', ':3000', 'ok');
        }, wait: 3800 },
        { line: [19, 20, 21], say: 'The classic bug: inside a container, <b>localhost</b> means that container itself. web must call <b>api:' + NW_API + '</b>, not localhost:' + NW_API + ', which is web’s own port.', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api dk-m-nw-dns dk-m-nw-web dk-m-nw-p0 dk-m-nw-lh', 'dk-m-nw-w0 dk-m-nw-w1',
            [bad('API_URL=http://localhost:' + NW_API + '  → nothing listening'), ok('API_URL=http://api:' + NW_API + '        → 200 OK')]);
          a.send('dk-m-nw-web', 'dk-m-nw-api', 'api:' + NW_API, 'ok');
        }, wait: 4000 },
        { line: [1, 14, 15], say: 'Keep the database private, publish only what users hit, and let names do the wiring. Compose sets up exactly this network for you.', run: function (a) {
          paint(a, 'dk-m-nw-db dk-m-nw-api dk-m-nw-dns dk-m-nw-web dk-m-nw-p0 dk-m-nw-p1 dk-m-nw-moral', 'dk-m-nw-w0 dk-m-nw-w1');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'multi-stage': {
      facts: [
        ['Stage', 'Everything from one FROM to the next. Name it with AS so later stages can refer to it.'],
        ['COPY --from', 'Copies files out of an earlier stage (or any image) into the current one.'],
        ['Final stage', 'Only the last stage (or the one picked with --target) becomes the image.'],
        ['--target', 'docker build --target build stops at a named stage: handy for test or debug images.'],
        ['Distroless / slim', 'Minimal base images with no shell or package manager: smaller and fewer CVEs.']
      ],
      pitfalls: [
        'Copying the whole /src folder into the final stage, which drags in tests, sources and dev dependencies.',
        'Running the final stage as root because the base image defaults to it; add USER.',
        'Expecting a file deleted in a later layer to shrink the image: it still sits in the earlier layer.',
        'Building with a different libc than you run with (e.g. glibc build, Alpine runtime), so native modules crash at start.'
      ],
      uses: [
        'Go, Rust and Java services: compile in a full SDK image, ship one binary or JAR on a tiny base.',
        'Front-end apps: build with Node, serve the static files from an nginx image.',
        'One Dockerfile with a test stage that CI targets and a runtime stage that ships.'
      ],
      interview: [
        { q: 'Why use a multi-stage build?', a: 'To keep build tools and dev dependencies out of the shipped image. The image is smaller, faster to pull and has fewer packages to patch, while the Dockerfile still builds from source in one place.' },
        { q: 'How do you run only the tests stage of a multi-stage Dockerfile?', a: 'docker build --target test . BuildKit builds only the stages that target needs.' }
      ]
    },
    'image-size-cache': {
      facts: [
        ['Layer', 'The filesystem change made by one instruction (RUN, COPY, ADD). Layers are stacked and shared between images.'],
        ['Cache key', 'The instruction text plus the checksums of files it copies. Same key, same cached layer.'],
        ['Cache cascade', 'A miss on one layer rebuilds every layer after it.'],
        ['Build context', 'The files sent to the builder. .dockerignore removes paths from it.'],
        ['Cache mount', 'RUN --mount=type=cache keeps a package cache between builds without putting it in the image.']
      ],
      pitfalls: [
        'COPY . . before installing dependencies, so every code edit reinstalls everything.',
        'apt-get update in one RUN and apt-get install in another: the cached update goes stale.',
        'Deleting files in a later RUN and expecting the image to shrink.',
        'No .dockerignore, so .git, local .env files and node_modules are sent to the builder and may be copied in.'
      ],
      uses: [
        'Cutting CI build times from minutes to seconds by ordering layers well and reusing the cache from the registry.',
        'Shrinking images to speed up deploys and node start-up on busy clusters.',
        'Keeping secrets out of images by ignoring .env files in the context.'
      ],
      interview: [
        { q: 'A one-line code change makes the Docker build take five minutes. What do you check?', a: 'The layer order. Copy only the dependency manifest, install, and copy the rest of the code last, so code changes leave the dependency layer cached. Also check that CI can reuse a cache.' },
        { q: 'Does RUN rm -rf /tmp/big in a later step make the image smaller?', a: 'No. The files still exist in the layer that created them. Remove them in the same RUN, or use a multi-stage build.' }
      ]
    },
    'compose': {
      facts: [
        ['compose.yaml', 'The default Compose file name; docker-compose.yml still works. The top-level version key is obsolete.'],
        ['docker compose', 'Compose v2 is a Docker CLI plugin: docker compose up, down, logs, ps, exec.'],
        ['depends_on', 'Start order. With condition: service_healthy it waits for the healthcheck to pass.'],
        ['Named volume', 'Data that outlives containers. down keeps it; down -v deletes it.'],
        ['.env file', 'Values for ${VARIABLES} in the YAML, read from the project folder.']
      ],
      pitfalls: [
        'Plain depends_on only waits for the container to start, not for the database to accept connections.',
        'Committing passwords in compose.yaml instead of using variables or secrets.',
        'Running docker compose down -v out of habit and losing the local database.',
        'Treating a Compose file as a production platform: it runs on one host with no self-healing across machines.'
      ],
      uses: [
        'A full local stack (app, database, cache, queue) for every developer with one command.',
        'Integration tests in CI: up the stack, run tests, down.',
        'Small single-server deployments and demos.'
      ],
      interview: [
        { q: 'What is the difference between docker compose stop and down?', a: 'stop only stops the containers. down stops and removes the containers and the default network; volumes stay unless you add -v.' },
        { q: 'How does the api container find the database in Compose?', a: 'Compose creates a network for the project and registers each service name in Docker’s DNS, so the api connects to db:5432.' }
      ]
    },
    'container-networking': {
      facts: [
        ['Bridge network', 'A private virtual network on one host. Each container gets an IP on it.'],
        ['User-defined network', 'docker network create; adds DNS so containers resolve each other by name.'],
        ['Embedded DNS', 'Docker’s resolver at 127.0.0.11 inside containers on user-defined networks.'],
        ['-p host:container', 'Publishes a container port on the host. -p 127.0.0.1:8080:3000 binds only to localhost.'],
        ['EXPOSE', 'Documents a port in the image; it does not publish anything.']
      ],
      pitfalls: [
        'Using localhost inside a container to reach another container.',
        'Publishing the database port to the whole network (-p 5432:5432) on a shared or cloud machine.',
        'Hard-coding container IPs, which change when containers are recreated.',
        'Expecting EXPOSE alone to make a port reachable from the host.'
      ],
      uses: [
        'Splitting front-end and back-end networks so only the api can reach the database.',
        'Debugging with docker network inspect and a throwaway container on the same network.',
        'The same name-based model carries over to Kubernetes Services.'
      ],
      interview: [
        { q: 'Two containers cannot reach each other by name. What do you check first?', a: 'That both are on the same user-defined network (docker network inspect). The default bridge has no name lookup between containers.' },
        { q: 'What does -p 8080:3000 do?', a: 'Forwards port 8080 on the host to port 3000 inside the container. Other containers on the same network can use port 3000 directly without it.' }
      ]
    }
  });
})();
