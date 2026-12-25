/* Node.js & Express APIs track — Foundations (level 'core'): the event loop and non-blocking I/O, modules & npm,
 * a first Express server, routes.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through scene() below (shown items, tones, glows, positions, texts,
 * bar widths), so a jump or deep link lands on the same picture as playback.
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * Every class and id starts with nx-a- (CSS: core.css, which also holds the shared nx- pieces).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  var words = function (s) { return s ? String(s).split(' ').filter(Boolean) : []; };

  /* scene(prefix, items, wires, steps) -> { html, steps }
   *   items: name -> [x, y, html, { w, h, cls, tone, style }]
   *   wires: name -> [svg path, extra class]
   *   steps: { l: lines, s: caption, on: 'names shown (items and wires)', t: { name: tone }, g: 'glowing names',
   *            m: { name: [x, y] }, x: { name: html }, w: { elementSuffix: '40%' }, f: 'flash names',
   *            p: [[from, to, label, cls]], wait }
   * Anything a step does not set goes back to its default, so every step is a full picture. */
  var scene = function (pfx, items, wires, steps) {
    var names = Object.keys(items), wn = Object.keys(wires || {});
    var id = function (n) { return pfx + n; };
    var html = LL.svg(wn.map(function (n) { return LL.wire(id(n), wires[n][0], { cls: wires[n][1] || '' }); }).join('')) +
      names.map(function (n) {
        var it = items[n], o = it[3] || {};
        return LL.item(id(n), it[0], it[1], it[2], { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + (o.tone ? ' ' + o.tone : '') + ' hidden' });
      }).join('');
    var toned = {}, movers = {}, texts = {}, widths = {};
    names.forEach(function (n) { if ((items[n][3] || {}).tone) toned[n] = 1; });
    steps.forEach(function (s) {
      Object.keys(s.t || {}).forEach(function (k) { toned[k] = 1; });
      Object.keys(s.m || {}).forEach(function (k) { movers[k] = 1; });
      Object.keys(s.x || {}).forEach(function (k) { texts[k] = 1; });
      Object.keys(s.w || {}).forEach(function (k) { widths[k] = 1; });
    });
    return {
      html: html,
      steps: steps.map(function (s) {
        return {
          line: s.l, say: s.s, wait: s.wait || 3600,
          run: function (a) {
            var on = words(s.on);
            var off = names.filter(function (n) { return on.indexOf(n) < 0; });
            if (off.length) a.hide(off.map(id));
            var shown = on.filter(function (n) { return items[n]; });
            if (shown.length) a.show(shown.map(id));
            wn.forEach(function (n) { if (on.indexOf(n) >= 0) a.add(id(n), 'drawn'); else a.rm(id(n), 'drawn'); });
            Object.keys(toned).forEach(function (n) {
              a.rm(id(n), TONES);
              var tn = (s.t && s.t[n]) || (items[n][3] || {}).tone;
              if (tn) a.add(id(n), tn);
            });
            a.rm(names.map(id), 'glow');
            if (s.g) a.add(words(s.g).map(id), 'glow');
            Object.keys(movers).forEach(function (n) {
              var mv = s.m && s.m[n];
              a.move(id(n), mv ? mv[0] : items[n][0], mv ? mv[1] : items[n][1]);
            });
            Object.keys(texts).forEach(function (n) { a.text(id(n), s.x && s.x[n] !== undefined ? s.x[n] : items[n][2]); });
            Object.keys(widths).forEach(function (k) { a.css(pfx + k, 'width', (s.w && s.w[k]) || '0%'); });
            if (s.f) a.flash(words(s.f).map(id));
            (s.p || []).forEach(function (pk) { a.send(id(pk[0]), id(pk[1]), pk[2], pk[3]); });
          }
        };
      })
    };
  };
  var moral = function (text) { return [0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }]; };
  var note = function (x, y, w) { return [x, y, '', { w: w, cls: 'nx-note', tone: 'blue' }]; };
  /* shared with intermediate.js, advanced.js and realworld.js (loaded after this file) */
  window.NXL = { scene: scene, note: note, moral: moral };

  var S = [];

  /* ======================= 1. The event loop & non-blocking I/O ======================= */
  var EL_FILE = 5, EL_TIMER = 50, EL_BLOCK = 200;           /* ms: file read finishes, timer delay, blocking loop */
  var EL_SYNC = ['A', 'B'], EL_MICRO = ['B2'];
  var EL_LATER = [['C', EL_FILE], ['D', EL_TIMER]].sort(function (p, q) { return p[1] - q[1]; });
  var EL_ORDER = EL_SYNC.concat(EL_MICRO, EL_LATER.map(function (p) { return p[0]; }));
  var EL_LATE = Math.max(EL_TIMER, EL_BLOCK);                /* the timer cannot run while the loop is blocked */
  if (EL_ORDER.join() !== 'A,B,B2,C,D' || EL_LATE !== 200 || EL_LATE - EL_TIMER !== 150) throw new Error('event-loop: data');
  var EL_PX = 2;                                             /* timeline: 2 px per ms, 250 ms wide */
  var elTerm = function (n) {
    var lines = { A: 'A: start', B: 'B: end of script', B2: 'B2: microtask', C: 'C: file read', D: 'D: timer' };
    return '<div class="hd">terminal</div>$ node server.js\n' + EL_ORDER.slice(0, n).map(function (k) { return lines[k]; }).join('\n');
  };
  var el = scene('nx-a-el-', {
    stk: [20, 14, '<div class="hd">call stack</div><small>one thread runs your JS</small>', { w: 200, h: 182, cls: 'nx-box', tone: 'blue' }],
    f0: [32, 82, 'main script', { w: 176, h: 30, cls: 'nx-row', tone: 'blue' }],
    f1: [32, 118, 'fs.readFile()', { w: 176, h: 30, cls: 'nx-row', tone: 'purple' }],
    fe: [32, 82, '(empty)', { w: 176, h: 30, cls: 'nx-row', tone: 'gray' }],
    uv: [250, 14, '<div class="hd">libuv · the OS</div><small>waits on files, sockets, timers</small>', { w: 280, h: 182, cls: 'nx-box', tone: 'purple' }],
    wfs: [262, 82, 'read menu.json …', { w: 256, h: 30, cls: 'nx-row', tone: 'purple' }],
    wtm: [262, 118, 'timer 50 ms …', { w: 256, h: 30, cls: 'nx-row', tone: 'purple' }],
    term: [556, 14, elTerm(0), { w: 224, h: 182, cls: 'nx-term' }],
    mql: [20, 214, 'microtask queue <small>(promises)</small>', { w: 300, h: 30, cls: 'nx-row', tone: 'amber' }],
    mq0: [36, 250, '.then → log B2', { w: 200, h: 28, cls: 'nx-row', tone: 'amber' }],
    cql: [20, 290, 'callback queue <small>(I/O, timers)</small>', { w: 300, h: 30, cls: 'nx-row', tone: 'green' }],
    cq0: [36, 326, 'readFile cb → log C', { w: 200, h: 28, cls: 'nx-row', tone: 'green' }],
    cq1: [36, 326, 'timer cb → log D', { w: 200, h: 28, cls: 'nx-row', tone: 'green' }],
    loop: [356, 222, 'event<br>loop', { w: 120, h: 120, cls: 'nx-a-loop' }],
    tl0: [20, 226, '<div class="nx-a-tl" style="width:' + (250 * EL_PX) + 'px"><span class="nx-a-seg red" style="left:0;width:' + (EL_BLOCK * EL_PX) + 'px">while loop · ' + EL_BLOCK + ' ms</span></div>', { w: 500 }],
    tl1: [20, 268, '<div class="nx-a-tl" style="width:' + (250 * EL_PX) + 'px"><span class="nx-a-seg amber" style="left:' + (EL_TIMER * EL_PX - 4) + 'px;width:8px"></span>' +
      '<span class="nx-a-seg green" style="left:' + (EL_LATE * EL_PX) + 'px;width:' + ((250 - EL_LATE) * EL_PX) + 'px">D</span></div>', { w: 500 }],
    tlx: [20, 308, 'due at <b>' + EL_TIMER + ' ms</b> → runs at <b>' + EL_LATE + ' ms</b>', { cls: 'label' }],
    note: note(500, 222, 280),
    moral: moral('Never block the one thread: start I/O, return, and let the loop call you back')
  }, {}, [
    { l: [0, 2], s: 'Node runs your JavaScript on <b>one thread</b>. The script starts on the <b>call stack</b> and runs top to bottom.',
      on: 'stk f0 term', x: { term: elTerm(1), note: 'One thread, one call stack: only one piece of JavaScript runs at any moment.' } },
    { l: [3, 4, 5], s: '<b>fs.readFile</b> does not wait for the disk. It hands the job to <b>libuv</b>, remembers the callback, and returns at once.',
      on: 'stk f0 f1 uv wfs term note', p: [['f1', 'wfs', 'read']], x: { term: elTerm(1), note: 'libuv uses a small thread pool for files and the OS for sockets. Your code keeps going.' }, t: { note: 'purple' } },
    { l: [6, 7, 8], s: '<b>setTimeout</b> also returns at once. A timer for <b>' + EL_TIMER + ' ms</b> is now waiting in libuv too.',
      on: 'stk f0 uv wfs wtm term note', x: { term: elTerm(1), note: 'Nothing is blocked: two jobs wait outside the thread.' }, t: { note: 'purple' } },
    { l: [9, 10, 11], s: 'A resolved promise puts its <b>.then</b> callback in the <b>microtask queue</b>. It runs as soon as the current code ends.',
      on: 'stk f0 uv wfs wtm term mql mq0 note', x: { term: elTerm(1), note: 'Microtasks (promise callbacks) jump ahead of every timer and I/O callback.' }, t: { note: 'amber' } },
    { l: [12], s: 'The last line prints <b>B</b>. The script is finished and the call stack is <b>empty</b>, but the program is not done.',
      on: 'stk fe uv wfs wtm term mql mq0 cql loop note', x: { term: elTerm(2), note: 'While anything is still pending (a file, a timer, a socket), the process stays alive.' } },
    { l: [9, 10], s: 'With the stack empty, the <b>event loop</b> first drains the microtask queue: <b>B2</b> prints.',
      on: 'stk fe uv wfs wtm term mql cql loop note', g: 'loop', p: [['mq0', 'loop', 'B2']], x: { term: elTerm(3), note: 'Order so far: synchronous code, then all microtasks.' }, t: { note: 'amber' } },
    { l: [3, 4], s: 'After about <b>' + EL_FILE + ' ms</b> the file is read. Its callback joins the <b>callback queue</b>, and the loop runs it: <b>C</b>.',
      on: 'stk fe uv wfs wtm term mql cql cq0 loop note', g: 'cq0', p: [['wfs', 'cq0', 'done']], t: { wfs: 'green', note: 'green' },
      x: { wfs: 'read menu.json ✓ ' + EL_FILE + ' ms', term: elTerm(4), note: 'The loop takes one ready callback at a time and pushes it onto the empty stack.' } },
    { l: [6, 7, 8], s: 'At <b>' + EL_TIMER + ' ms</b> the timer is due, so its callback runs: <b>D</b>. Final order: ' + EL_ORDER.join(' → ') + '.',
      on: 'stk fe uv wfs wtm term mql cql cq1 loop note', g: 'cq1', t: { wfs: 'green', wtm: 'green', note: 'green' },
      x: { wfs: 'read menu.json ✓ ' + EL_FILE + ' ms', wtm: 'timer ✓ ' + EL_TIMER + ' ms', term: elTerm(5), note: 'The order comes from the queues, not from the order of the lines.' } },
    { l: [14, 15, 16], s: 'Now add a <b>' + EL_BLOCK + ' ms</b> busy loop. The timer is due at ' + EL_TIMER + ' ms but can only run at <b>' + EL_LATE + ' ms</b>: the one thread was busy.',
      on: 'stk f0 term tl0 tl1 tlx note', g: 'tl0', t: { f0: 'red', note: 'red' },
      x: { f0: 'while (…) {}  busy', term: elTerm(2), note: 'In a server, every other request waits too. ' + (EL_LATE - EL_TIMER) + ' ms late here; seconds under real load.' } },
    { l: [3, 16], s: 'Start I/O, return quickly, react to callbacks. That is how one thread serves thousands of connections.',
      on: 'stk fe uv wfs wtm term mql cql loop moral', x: { wfs: 'read menu.json ✓ ' + EL_FILE + ' ms', wtm: 'timer ✓ ' + EL_TIMER + ' ms', term: elTerm(5) },
      t: { wfs: 'green', wtm: 'green' }, wait: 4000 }
  ]);
  S.push({
    level: 'core', id: 'event-loop', title: 'The Event Loop & Non-blocking I/O', pillar: 'Runtime', file: 'loop.js',
    tag: 'Node runs JavaScript on <b>one thread</b>. Slow work (files, network, timers) is handed off, and the <b>event loop</b> runs each callback when its result is ready.',
    code: [
      "const fs = require('node:fs');",
      '',
      "console.log('A: start');",
      "fs.readFile('menu.json', 'utf8', (err, text) => {",
      "  console.log('C: file read');",
      '});',
      'setTimeout(() => {',
      "  console.log('D: timer');",
      '}, 50);',
      'Promise.resolve().then(() => {',
      "  console.log('B2: microtask');",
      '});',
      "console.log('B: end of script');",
      '',
      '// what NOT to do on the main thread:',
      'const t0 = Date.now();',
      'while (Date.now() - t0 < 200) {}  // 200 ms blocked'
    ].join('\n'),
    html: el.html,
    steps: el.steps
  });

  /* ======================= 2. Modules & npm ======================= */
  var MN_TAX = 1.1, MN_PRICE = 1200, MN_WITH = Math.round(MN_PRICE * MN_TAX);
  var MN_VERS = ['5.0.1', '5.1.0', '5.1.3', '5.2.0', '6.0.0'];
  var mnParse = function (v) { return v.split('.').map(Number); };
  var mnGte = function (v, b) { for (var k = 0; k < 3; k++) { if (v[k] !== b[k]) return v[k] > b[k]; } return true; };
  var mnCaret = function (s, base) { var v = mnParse(s), b = mnParse(base); return v[0] === b[0] && mnGte(v, b); };
  var mnTilde = function (s, base) { var v = mnParse(s), b = mnParse(base); return v[0] === b[0] && v[1] === b[1] && mnGte(v, b); };
  var MN_CARET = MN_VERS.map(function (v) { return mnCaret(v, '5.1.0'); });
  var MN_TIL = MN_VERS.map(function (v) { return mnTilde(v, '5.1.0'); });
  if (MN_WITH !== 1320 || MN_CARET.join() !== 'false,true,true,true,false' || MN_TIL.join() !== 'false,true,true,false,false') throw new Error('modules-npm: data');
  var mnTones = function (ok) { var t = {}; ok.forEach(function (y, k) { t['v' + k] = y ? 'green' : 'red'; }); return t; };
  var mnTerm = function (lines) { return '<div class="hd">terminal</div>' + lines.join('\n'); };
  var MN_T_INIT = ['$ npm init -y', '<i>Wrote to package.json</i>'];
  var MN_T_INST = MN_T_INIT.concat(['$ npm install express', '<b>added express@5.1.0</b>', '<i>+ its dependencies</i>']);
  var MN_T_RUN = MN_T_INST.concat(['$ node server.js', '<b>' + MN_WITH + '</b>']);
  var mnItems = {
    tree: [20, 14, '<div class="hd">paperkite-api/</div>', { w: 250, h: 214, cls: 'nx-box', tone: 'gray' }],
    r0: [32, 52, 'package.json', { w: 226, h: 28, cls: 'nx-row', tone: 'blue' }],
    r1: [32, 86, 'package-lock.json', { w: 226, h: 28, cls: 'nx-row', tone: 'purple' }],
    r2: [32, 120, 'node_modules/', { w: 226, h: 28, cls: 'nx-row', tone: 'purple' }],
    r3: [32, 154, 'server.js', { w: 226, h: 28, cls: 'nx-row', tone: 'gray' }],
    r4: [32, 188, 'prices.js', { w: 226, h: 28, cls: 'nx-row', tone: 'gray' }],
    reg: [296, 14, 'npm registry<small>public packages</small>', { w: 220, h: 62, cls: 'nx-box', tone: 'purple' }],
    k0: [296, 96, "'node:path' → built in", { w: 220, h: 30, cls: 'nx-row', tone: 'blue' }],
    k1: [296, 134, "'express' → node_modules", { w: 220, h: 30, cls: 'nx-row', tone: 'purple' }],
    k2: [296, 172, "'./prices' → prices.js", { w: 220, h: 30, cls: 'nx-row', tone: 'green' }],
    term: [540, 14, mnTerm(MN_T_INIT), { w: 240, h: 214, cls: 'nx-term' }],
    svl: [20, 250, 'Which versions may npm install?', { cls: 'label' }],
    v0: [20, 280, '5.0.1', { w: 92, h: 30, cls: 'nx-row', tone: 'gray' }],
    v1: [122, 280, '5.1.0', { w: 92, h: 30, cls: 'nx-row', tone: 'gray' }],
    v2: [224, 280, '5.1.3', { w: 92, h: 30, cls: 'nx-row', tone: 'gray' }],
    v3: [326, 280, '5.2.0', { w: 92, h: 30, cls: 'nx-row', tone: 'gray' }],
    v4: [428, 280, '6.0.0', { w: 92, h: 30, cls: 'nx-row', tone: 'gray' }],
    svr: [20, 322, '', { cls: 'label' }],
    note: note(540, 250, 240),
    moral: moral('package.json says what you need; the lockfile pins exactly what you got')
  };
  var MN_BASE = 'tree r0 r3 r4 term note';
  var MN_ALL = 'tree r0 r1 r2 r3 r4 ';
  var mn = scene('nx-a-mn-', mnItems, {}, [
    { l: [0, 1, 2, 3, 4, 5], s: 'Every Node project has a <b>package.json</b>: its name, its <b>scripts</b> and the packages it <b>depends</b> on.',
      on: MN_BASE, g: 'r0', x: { note: '<code>npm init -y</code> writes a starter package.json. It is plain JSON, so keep it tidy and commit it.' } },
    { l: [4], s: '<b>npm install express</b> downloads Express and everything it needs from the <b>registry</b> into <b>node_modules</b>.',
      on: MN_ALL + 'reg term note', g: 'r2', p: [['reg', 'r2', 'express']], x: { term: mnTerm(MN_T_INST), note: 'It also adds <code>"express": "^5.1.0"</code> to dependencies and writes <b>package-lock.json</b>.' }, t: { note: 'purple' } },
    { l: [7, 8, 9], s: 'Your own files are modules too. <b>prices.js</b> exports a function with <b>module.exports</b>; nothing else in the file leaks out.',
      on: MN_ALL + 'term note', g: 'r4', x: { term: mnTerm(MN_T_INST), note: 'Each file has its own scope. Only what you export can be required by others.' }, t: { r4: 'green', note: 'green' } },
    { l: [12, 13, 14], s: '<b>require</b> finds three kinds of module: <b>built-ins</b> (node:), <b>packages</b> in node_modules, and <b>your files</b> (a path starting with ./).',
      on: MN_ALL + 'k0 k1 k2 term note', g: 'k0 k1 k2', x: { term: mnTerm(MN_T_INST), note: 'Built-ins like fs, path and http need no install. The <code>node:</code> prefix makes that clear.' } },
    { l: [15, 16], s: 'Modules are <b>cached</b>: the second require returns the <b>same object</b>, and prices.js ran only once. It prints ' + MN_WITH + '.',
      on: MN_ALL + 'k2 term note', g: 'k2', f: 'k2', x: { term: mnTerm(MN_T_RUN), note: MN_PRICE + ' yen × ' + MN_TAX + ' (10% tax) = <b>' + MN_WITH + '</b>. Cached modules are how one shared config or DB pool is reused.' }, t: { note: 'green' } },
    { l: [4], s: '<b>^5.1.0</b> means “5.1.0 or newer, but still <b>major 5</b>”: new features and fixes may come in, breaking changes (6.0.0) may not.',
      on: MN_ALL + 'term svl v0 v1 v2 v3 v4 svr note', t: mnTones(MN_CARET),
      x: { term: mnTerm(MN_T_RUN), svr: '<b>^5.1.0</b> allows ' + MN_CARET.filter(Boolean).length + ' of ' + MN_VERS.length, note: 'Semantic versioning: MAJOR.MINOR.PATCH. A new major may break your code.' } },
    { l: [4], s: '<b>~5.1.0</b> is stricter: only <b>patches</b> of 5.1 (5.1.3 yes, 5.2.0 no).',
      on: MN_ALL + 'term svl v0 v1 v2 v3 v4 svr note', t: mnTones(MN_TIL),
      x: { term: mnTerm(MN_T_RUN), svr: '<b>~5.1.0</b> allows ' + MN_TIL.filter(Boolean).length + ' of ' + MN_VERS.length, note: 'Ranges decide what a fresh install may pick. That is why two laptops can end up with different versions.' } },
    { l: [4], s: 'The <b>lockfile</b> pins the exact version of every package. <b>npm ci</b> installs exactly that tree: same code on every laptop and in CI.',
      on: MN_ALL + 'term note', g: 'r1', t: { r2: 'red', note: 'purple' },
      x: { r2: 'node_modules/ <small>.gitignore</small>', term: mnTerm(['$ npm ci', '<b>installed from package-lock.json</b>']), note: 'Commit package.json and the lockfile. Never commit node_modules: it is rebuilt from them.' } },
    { l: [3], s: '<b>scripts</b> are named commands: <b>npm run dev</b> restarts on every save with node --watch, <b>npm test</b> runs the built-in test runner.',
      on: MN_ALL + 'term note', g: 'r0', x: { term: mnTerm(['$ npm run dev', '<i>> node --watch server.js</i>', '<b>' + MN_WITH + '</b>', '<u>restarting: prices.js changed</u>']), note: 'Scripts give the whole team the same short commands.' } },
    { l: [0, 4, 12, 13, 14], s: 'Manifest, lockfile, modules: that is all a Node project is made of.',
      on: MN_ALL + 'reg k0 k1 k2 term moral', x: { term: mnTerm(MN_T_RUN) }, wait: 4000 }
  ]);
  S.push({
    level: 'core', id: 'modules-npm', title: 'Modules & npm', pillar: 'Packages', file: 'server.js',
    tag: 'Each file is a <b>module</b> with its own scope. <b>npm</b> installs packages listed in <b>package.json</b>, and the <b>lockfile</b> makes every install identical.',
    code: [
      '// package.json (npm init -y, then npm install express)',
      '// { "name": "paperkite-api",',
      '//   "version": "1.0.0",',
      '//   "scripts": { "dev": "node --watch server.js", "test": "node --test" },',
      '//   "dependencies": { "express": "^5.1.0" } }',
      '',
      '// prices.js: your own module',
      'function withTax(yen) {',
      '  return Math.round(yen * 1.1);  // 10% consumption tax',
      '}',
      'module.exports = { withTax };',
      '',
      "// server.js",
      "const path = require('node:path');      // built in",
      "const express = require('express');      // node_modules",
      "const { withTax } = require('./prices'); // your file",
      "const again = require('./prices');       // cached: same object",
      'console.log(withTax(1200));               // 1320'
    ].join('\n'),
    html: mn.html,
    steps: mn.steps
  });

  /* ======================= 3. A first Express server ======================= */
  var FS_PORT = 3000, FS_NOTE = { id: 1, text: 'buy tea' };
  var FS_BODY = JSON.stringify({ text: FS_NOTE.text }), FS_OUT = JSON.stringify(FS_NOTE);
  if (FS_BODY !== '{"text":"buy tea"}' || FS_OUT !== '{"id":1,"text":"buy tea"}') throw new Error('first-server: data');
  var fsHttp = function (hd, lines) { return '<div class="hd">' + hd + '</div>' + lines.join('\n'); };
  var FS_Q_H = fsHttp('request', ['<u>GET</u> /health HTTP/1.1', 'Host: localhost:' + FS_PORT]);
  var FS_A_H = fsHttp('response', ['HTTP/1.1 <b>200 OK</b>', 'Content-Type: application/json', '', '{"ok":true}']);
  var FS_Q_P = fsHttp('request', ['<u>POST</u> /notes HTTP/1.1', 'Content-Type: application/json', '', FS_BODY]);
  var FS_A_P = fsHttp('response', ['HTTP/1.1 <b>201 Created</b>', 'Content-Type: application/json', '', FS_OUT]);
  var FS_Q_X = fsHttp('request', ['<u>GET</u> /nope HTTP/1.1']);
  var FS_A_X = fsHttp('response', ['HTTP/1.1 <em>404 Not Found</em>', '', 'Cannot GET /nope']);
  var FS_A_E = fsHttp('response', ['HTTP/1.1 <em>500 Internal Server Error</em>', '', "TypeError: Cannot read properties", "of undefined (reading 'text')"]);
  var FS_LIVE = fsHttp('terminal', ['$ npm run dev', '<b>PaperKite API on :' + FS_PORT + '</b>']);
  var fsS = scene('nx-a-fs-', {
    cli: [20, 70, 'client<small>curl or a browser</small>', { w: 150, h: 62, cls: 'nx-box', tone: 'gray' }],
    srv: [230, 14, '<div class="hd">app</div>', { w: 300, h: 230, cls: 'nx-box', tone: 'blue' }],
    port: [430, 22, ':' + FS_PORT, { cls: 'nx-tag green' }],
    mw: [244, 60, 'express.json()', { w: 272, h: 32, cls: 'nx-row', tone: 'purple' }],
    r0: [244, 104, 'GET  /health', { w: 272, h: 32, cls: 'nx-row', tone: 'blue' }],
    r1: [244, 148, 'POST /notes', { w: 272, h: 32, cls: 'nx-row', tone: 'blue' }],
    rx: [244, 192, '(no match) → 404', { w: 272, h: 32, cls: 'nx-row', tone: 'gray' }],
    term: [556, 14, fsHttp('terminal', ['$ npm run dev']), { w: 224, h: 104, cls: 'nx-term' }],
    note: note(556, 136, 224),
    req: [20, 262, FS_Q_H, { w: 372, h: 120, cls: 'nx-term' }],
    res: [408, 262, FS_A_H, { w: 372, h: 120, cls: 'nx-term' }],
    moral: moral('An Express app is a list of routes: match method + path, then send one response')
  }, {}, [
    { l: [0, 1], s: '<b>express()</b> creates an <b>app</b>: a request handler with an ordered list of routes and middleware.',
      on: 'cli srv term note', x: { note: 'Express sits on top of Node’s built-in <code>http</code> module and saves you the plumbing.' } },
    { l: [14, 15, 16], s: '<b>app.listen(' + FS_PORT + ')</b> opens a port and waits. The callback runs once the server is ready.',
      on: 'cli srv port r0 r1 mw term note', t: { srv: 'green' }, x: { term: FS_LIVE, note: 'The process now stays alive: an open server socket keeps the event loop busy.' } },
    { l: [5, 6, 7], s: 'A client sends <b>GET /health</b>. Express walks the list and the <b>method and path</b> match the first route.',
      on: 'cli srv port mw r0 r1 term req note', g: 'r0', p: [['cli', 'r0', 'GET /health']], x: { term: FS_LIVE, note: 'A request is a method, a path, headers and an optional body.' } },
    { l: [6], s: '<b>res.json()</b> sends status <b>200</b>, sets <b>Content-Type: application/json</b> and writes the body. One request, one response.',
      on: 'cli srv port mw r0 r1 term req res note', g: 'r0', t: { r0: 'green', note: 'green' }, p: [['r0', 'cli', '200']], x: { term: FS_LIVE, note: 'A health route lets load balancers check that the app is up.' } },
    { l: [9, 10], s: '<b>POST /notes</b> carries a JSON body. It passes <b>express.json()</b> first, then reaches its route.',
      on: 'cli srv port mw r0 r1 term req note', g: 'mw r1', p: [['cli', 'mw', 'POST /notes']], x: { term: FS_LIVE, req: FS_Q_P, note: 'The body arrives as raw bytes over the socket.' } },
    { l: [3, 10], s: '<b>express.json()</b> read the bytes and parsed them into <b>req.body</b> = { text: “buy tea” }.',
      on: 'cli srv port mw r0 r1 term req note', g: 'mw', t: { mw: 'green', note: 'purple' }, x: { term: FS_LIVE, req: FS_Q_P, note: 'It only parses requests whose Content-Type is <code>application/json</code>.' } },
    { l: [11], s: '<b>201 Created</b> says a new thing was made, and the reply returns it with its new id.',
      on: 'cli srv port mw r0 r1 term req res note', g: 'r1', t: { r1: 'green', mw: 'green', note: 'green' }, p: [['r1', 'cli', '201']], x: { term: FS_LIVE, req: FS_Q_P, res: FS_A_P, note: 'Pick the status code that tells the truth: 200 OK, 201 Created, 204 No Content.' } },
    { l: [5, 9], s: '<b>GET /nope</b> matches no route, so Express answers with its built-in <b>404</b>.',
      on: 'cli srv port mw r0 r1 rx term req res note', g: 'rx', t: { rx: 'red', note: 'red' }, p: [['cli', 'rx', 'GET /nope']], x: { term: FS_LIVE, req: FS_Q_X, res: FS_A_X, note: 'Routes are tried in order. Nothing matched, so the request fell off the end.' } },
    { l: [3, 10], s: 'Forget <b>express.json()</b> and <b>req.body</b> is undefined: reading .text throws, and the client gets a <b>500</b>.',
      on: 'cli srv port r0 r1 term req res note', g: 'r1', t: { r1: 'red', note: 'red' }, x: { term: fsHttp('terminal', ['$ npm run dev', '<b>PaperKite API on :' + FS_PORT + '</b>', '<em>TypeError: Cannot read …</em>']), req: FS_Q_P, res: FS_A_E, note: 'A classic first bug. The parser must be registered <b>before</b> the routes that need it.' } },
    { l: [0, 3, 5, 9, 14], s: 'Create the app, add the parser, add routes, listen. Every Express API starts like this.',
      on: 'cli srv port mw r0 r1 rx term moral', t: { srv: 'green' }, x: { term: FS_LIVE }, wait: 4000 }
  ]);
  S.push({
    level: 'core', id: 'first-server', title: 'Your First Express Server', pillar: 'Express', file: 'server.js',
    tag: 'An Express app <b>listens</b> on a port, matches each request’s <b>method and path</b> to a route, and sends exactly <b>one response</b>.',
    code: [
      "const express = require('express');",
      'const app = express();',
      '',
      'app.use(express.json());           // parse JSON bodies',
      '',
      "app.get('/health', (req, res) => {",
      '  res.json({ ok: true });',
      '});',
      '',
      "app.post('/notes', (req, res) => {",
      '  const note = { id: 1, text: req.body.text };',
      '  res.status(201).json(note);',
      '});',
      '',
      'app.listen(3000, () => {',
      "  console.log('PaperKite API on :3000');",
      '});'
    ].join('\n'),
    html: fsS.html,
    steps: fsS.steps
  });

  /* ======================= 4. Routes, params & query ======================= */
  var RT_BOOKS = [[1, 'Tea Basics', 2021], [2, 'Kyoto Walks', 2023], [3, 'Node Notes', 2024]];
  var RT_ROUTES = [['GET', '/'], ['GET', '/new'], ['GET', '/:id'], ['DELETE', '/:id']];
  var rtMatch = function (order, method, path) {
    for (var k = 0; k < order.length; k++) {
      var r = RT_ROUTES[order[k]];
      if (r[0] !== method) continue;
      if (r[1] === path || (r[1] === '/:id' && /^\/[^/]+$/.test(path))) return order[k];
    }
    return -1;
  };
  var RT_N = [0, 1, 2, 3], RT_SWAP = [0, 2, 1, 3];
  var rtFind = function (s) { var n = Number(s); return RT_BOOKS.filter(function (b) { return b[0] === n; })[0]; };
  var RT_LIMIT = RT_BOOKS.slice(0, Number('2'));
  if (rtMatch(RT_N, 'GET', '/') !== 0 || rtMatch(RT_N, 'GET', '/2') !== 2 || rtMatch(RT_N, 'GET', '/new') !== 1 || rtMatch(RT_SWAP, 'GET', '/new') !== 2 ||
    rtMatch(RT_N, 'DELETE', '/3') !== 3 || rtMatch(RT_N, 'POST', '/') !== -1 || rtFind('2')[1] !== 'Kyoto Walks' || rtFind('9') || rtFind('new') ||
    RT_LIMIT.length !== 2 || '2' === 2) throw new Error('routing: data');
  /* tones for rows: tried and skipped = red, matched = green, never reached = gray */
  var rtTones = function (order, method, path) {
    var hit = rtMatch(order, method, path), t = {}, done = false;
    order.forEach(function (k) {
      if (done) { t['r' + k] = 'gray'; return; }
      if (k === hit) { t['r' + k] = 'green'; done = true; } else t['r' + k] = 'red';
    });
    return t;
  };
  var rtX = function (o, extra) { for (var k in extra) o[k] = extra[k]; return o; };
  var RT_Y = [96, 138, 180, 222];
  var rtPos = function (order) { var m = {}; order.forEach(function (k, i) { m['r' + k] = [20, RT_Y[i]]; }); return m; };
  var rtOut = function (lines) { return '<div class="hd">handler sees · sends</div>' + lines.join('\n'); };
  var rtBook = function (b) { return '{ id: ' + b[0] + ', title: "' + b[1] + '" }'; };
  var rt = scene('nx-a-rt-', {
    reqb: [20, 14, '', { w: 340, h: 40, cls: 'nx-row', tone: 'blue', style: 'font-size:14px;font-weight:700' }],
    pre: [20, 66, 'mounted at <b>/api/books</b>', { cls: 'label' }],
    r0: [20, RT_Y[0], 'GET    /', { w: 340, h: 34, cls: 'nx-row', tone: 'gray' }],
    r1: [20, RT_Y[1], 'GET    /new', { w: 340, h: 34, cls: 'nx-row', tone: 'gray' }],
    r2: [20, RT_Y[2], 'GET    /:id', { w: 340, h: 34, cls: 'nx-row', tone: 'gray' }],
    r3: [20, RT_Y[3], 'DELETE /:id', { w: 340, h: 34, cls: 'nx-row', tone: 'gray' }],
    out: [392, 14, rtOut([]), { w: 388, h: 160, cls: 'nx-term' }],
    note: note(392, 192, 388),
    moral: moral('Routes match top to bottom on method + path; params and query arrive as strings')
  }, {}, [
    { l: [1, 19, 20], s: 'A <b>Router</b> is a mini app. <b>app.use(\'/api/books\', books)</b> mounts it, so its routes are written relative to that prefix.',
      on: 'pre r0 r1 r2 r3 note', x: { note: 'Group routes by resource: one router per thing (books, users, orders), each in its own file.' } },
    { l: [7, 8, 9], s: '<b>GET /api/books?limit=2</b>: the first route matches. The part after <b>?</b> is the <b>query</b>, so req.query.limit is “2”.',
      on: 'reqb pre r0 r1 r2 r3 out note', t: rtTones(RT_N, 'GET', '/'), g: 'r0',
      x: { reqb: 'GET /api/books?limit=2', out: rtOut(['req.query = { limit: "2" }', '', '<b>200</b> [' + RT_LIMIT.map(function (b) { return b[0]; }).join(', ') + ']  <i>' + RT_LIMIT.length + ' of ' + RT_BOOKS.length + ' books</i>']), note: 'The query is for optional things: filters, sorting, paging.' } },
    { l: [12, 13, 15], s: '<b>GET /api/books/2</b>: “/” and “/new” do not match, <b>/:id</b> does, and captures <b>req.params.id = “2”</b>.',
      on: 'reqb pre r0 r1 r2 r3 out note', t: rtTones(RT_N, 'GET', '/2'), g: 'r2',
      x: { reqb: 'GET /api/books/2', out: rtOut(['req.params = { id: "2" }', '', '<b>200</b> ' + rtBook(rtFind('2'))]), note: 'A path parameter names one thing: <code>/books/2</code> is book 2.' } },
    { l: [13], s: 'Params and query values are always <b>strings</b>. “2” === 2 is false, so convert with <b>Number()</b> before comparing.',
      on: 'reqb pre r0 r1 r2 r3 out note', t: rtX(rtTones(RT_N, 'GET', '/2'), { note: 'amber' }), g: 'r2',
      x: { reqb: 'GET /api/books/2', out: rtOut(['"2" === 2        <em>false</em>', 'Number("2") === 2 <b>true</b>']), note: 'Forget this and <code>find()</code> never matches: every book looks missing.' } },
    { l: [14], s: '<b>GET /api/books/9</b> matches the route, but no book has id 9: answer <b>404</b> with a clear error body.',
      on: 'reqb pre r0 r1 r2 r3 out note', t: rtX(rtTones(RT_N, 'GET', '/9'), { note: 'red' }), g: 'r2',
      x: { reqb: 'GET /api/books/9', out: rtOut(['req.params = { id: "9" }', '', '<em>404</em> { error: "not found" }']), note: '<code>return res.status(404)…</code>: the <b>return</b> stops the handler before it sends a second response.' } },
    { l: [11], s: '<b>GET /api/books/new</b> hits <b>/new</b> because it comes <b>before</b> /:id. Express takes the first match.',
      on: 'reqb pre r0 r1 r2 r3 out note', t: rtTones(RT_N, 'GET', '/new'), g: 'r1',
      x: { reqb: 'GET /api/books/new', out: rtOut(['<b>200</b> form']), note: 'Fixed paths first, patterns after.' } },
    { l: [11, 12], s: 'Swap the two routes and <b>/:id</b> catches “new” first. Number(“new”) is NaN, so the user gets a <b>404</b>.',
      on: 'reqb pre r0 r1 r2 r3 out note', m: rtPos(RT_SWAP), t: rtX(rtTones(RT_SWAP, 'GET', '/new'), { note: 'red' }), g: 'r2',
      x: { reqb: 'GET /api/books/new', out: rtOut(['req.params = { id: "new" }', 'Number("new") → NaN', '', '<em>404</em> { error: "not found" }']), note: 'Order bugs give no error message. They just send the request to the wrong handler.' } },
    { l: [17], s: '<b>DELETE /api/books/3</b>: the method must match too. The GET routes are skipped, and the reply is <b>204 No Content</b>.',
      on: 'reqb pre r0 r1 r2 r3 out note', t: rtTones(RT_N, 'DELETE', '/3'), g: 'r3',
      x: { reqb: 'DELETE /api/books/3', out: rtOut(['req.params = { id: "3" }', '', '<b>204</b> <i>(empty body)</i>']), note: 'Same path, different method, different route: that is the REST style.' } },
    { l: [7, 12, 17], s: '<b>POST /api/books</b> has no route at all, so it falls through to Express’s <b>404</b>. Express does not answer 405 by itself.',
      on: 'reqb pre r0 r1 r2 r3 out note', t: rtX(rtTones(RT_N, 'POST', '/'), { note: 'amber' }),
      x: { reqb: 'POST /api/books', out: rtOut(['no route for POST /', '', '<em>404</em> Cannot POST /api/books']), note: 'If you want 405 Method Not Allowed, add it yourself with <code>router.route(\'/\').all(…)</code>.' } },
    { l: [1, 11, 12, 20], s: 'Method + path, first match wins, strings in, a truthful status out.',
      on: 'pre r0 r1 r2 r3 moral', wait: 4000 }
  ]);
  S.push({
    level: 'core', id: 'routing', title: 'Routes, Params & Query', pillar: 'Express', file: 'books.js',
    tag: 'Routes match on <b>method + path</b>, top to bottom. <b>:params</b> name one thing, the <b>query</b> adds options, and both arrive as <b>strings</b>.',
    code: [
      "const express = require('express');",
      'const books = express.Router();',
      'const BOOKS = [',
      "  { id: 1, title: 'Tea Basics', year: 2021 },",
      "  { id: 2, title: 'Kyoto Walks', year: 2023 },",
      "  { id: 3, title: 'Node Notes', year: 2024 },",
      '];',
      "books.get('/', (req, res) => {",
      '  const limit = Number(req.query.limit ?? 10);',
      '  res.json(BOOKS.slice(0, limit));',
      '});',
      "books.get('/new', (req, res) => res.send('form'));",
      "books.get('/:id', (req, res) => {",
      '  const book = BOOKS.find(b => b.id === Number(req.params.id));',
      "  if (!book) return res.status(404).json({ error: 'not found' });",
      '  res.json(book);',
      '});',
      "books.delete('/:id', (req, res) => res.sendStatus(204));",
      '',
      'const app = express();',
      "app.use('/api/books', books);",
      'app.listen(3000);'
    ].join('\n'),
    html: rt.html,
    steps: rt.steps
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'event-loop': {
      facts: [
        ['Event loop', 'The loop that waits for finished work and runs its callback; it lives in libuv, the C library under Node'],
        ['Call stack', 'Where the running JavaScript lives. Only one function runs at a time'],
        ['Microtasks', 'Promise callbacks (and <code>queueMicrotask</code>). They run right after the current code, before timers and I/O'],
        ['Thread pool', 'libuv runs file system, DNS lookups, some crypto and zlib on 4 worker threads by default (<code>UV_THREADPOOL_SIZE</code>)'],
        ['Non-blocking I/O', 'Network sockets are watched by the OS (epoll, kqueue, IOCP), so one thread can hold thousands of connections']
      ],
      pitfalls: [
        'Using <code>fs.readFileSync</code> or other <code>*Sync</code> calls inside a request handler: every other request waits.',
        'Expecting <code>setTimeout(fn, 0)</code> to run before a resolved promise: microtasks always go first.',
        'Long CPU work (big JSON, hashing, loops over millions of items) on the main thread.',
        'Assuming “async” means “parallel”: your JavaScript still runs one piece at a time.'
      ],
      uses: [
        'API servers that mostly wait on databases and other services: Node’s sweet spot.',
        'Chat, notifications and streaming, where many connections sit open but idle.',
        'Spotting a blocked loop in production with event-loop-delay metrics (<code>perf_hooks.monitorEventLoopDelay</code>).'
      ],
      interview: [
        { q: 'How can a single-threaded server handle thousands of clients?', a: 'Most of the time each request is waiting on I/O. Node starts the I/O, returns, and the OS or libuv tells the event loop when it is done. The thread only runs short callbacks, so it can interleave many requests.' },
        { q: 'In what order do sync code, promise callbacks and timers run?', a: 'All synchronous code first, then the microtask queue (promise callbacks), then callbacks from the event loop phases such as timers and I/O, each followed again by any new microtasks.' },
        { q: 'What blocks the event loop?', a: 'Anything synchronous and slow: CPU-heavy loops, sync file APIs, huge JSON.parse or stringify, catastrophic regular expressions. Fix it by streaming, splitting work, or moving it to worker threads.' }
      ]
    },
    'modules-npm': {
      facts: [
        ['CommonJS', '<code>require()</code> and <code>module.exports</code>; the long-time default for .js files'],
        ['ES modules', '<code>import</code> / <code>export</code>; used for .mjs files, or for .js when package.json has <code>"type": "module"</code>'],
        ['Semver', 'MAJOR.MINOR.PATCH. <code>^5.1.0</code> = &gt;=5.1.0 &lt;6.0.0; <code>~5.1.0</code> = &gt;=5.1.0 &lt;5.2.0'],
        ['package-lock.json', 'Exact version and integrity hash of every package in the tree; <code>npm ci</code> installs exactly that'],
        ['devDependencies', 'Tools only needed to build or test (test helpers, linters); skipped with <code>npm ci --omit=dev</code>']
      ],
      pitfalls: [
        'Committing node_modules, or not committing the lockfile.',
        'Running <code>npm install</code> in CI instead of <code>npm ci</code>, so builds drift.',
        'Mixing <code>require</code> and <code>import</code> styles in one project without knowing the rules.',
        'Adding a package for a one-line job: every dependency is code you now trust and must update.'
      ],
      uses: [
        'A <code>dev</code> script with <code>node --watch</code> for fast local work.',
        '<code>npm audit</code> and automated update pull requests to keep dependencies patched.',
        'Splitting an API into route, service and data modules so each file has one job.'
      ],
      interview: [
        { q: 'What is the difference between npm install and npm ci?', a: '<code>npm install</code> resolves ranges and may update the lockfile. <code>npm ci</code> deletes node_modules and installs exactly what the lockfile says, failing if it does not match package.json. Use ci in pipelines.' },
        { q: 'Why is a module only run once even if required many times?', a: 'Node caches each module after the first load, keyed by its resolved path. Later requires return the same exports object, which is why a module is a natural place for one shared pool or config.' },
        { q: 'What does the caret in ^5.1.0 allow?', a: 'Any version from 5.1.0 up to, but not including, 6.0.0: new minor and patch releases, which semver promises are backwards compatible.' }
      ]
    },
    'first-server': {
      facts: [
        ['app', 'What <code>express()</code> returns: a request handler with an ordered stack of middleware and routes'],
        ['app.listen(port)', 'Creates a Node <code>http.Server</code> and starts listening; returns the server object'],
        ['req / res', 'Node’s request and response objects, extended with helpers such as <code>req.body</code>, <code>res.json()</code>, <code>res.status()</code>'],
        ['express.json()', 'Built-in middleware that parses JSON bodies (default size limit 100 kB) into <code>req.body</code>'],
        ['Express 5', 'The current major version (5.1 became the npm default in 2025); it needs Node 18 or newer']
      ],
      pitfalls: [
        'Registering <code>express.json()</code> after the routes that read <code>req.body</code>.',
        'Sending two responses (for example <code>res.json()</code> twice): Node throws “Cannot set headers after they are sent”.',
        'Never answering a request at all: the client hangs until it times out.',
        'Hard-coding the port instead of reading <code>process.env.PORT</code>.'
      ],
      uses: [
        'A <code>/health</code> route for load balancers and container platforms.',
        'Small internal APIs and backends for single-page apps and mobile apps.',
        'Quick mock servers for front-end development and tests.'
      ],
      interview: [
        { q: 'What does app.use(express.json()) do?', a: 'It registers middleware that, for requests with a JSON Content-Type, reads the body stream, parses it and puts the result on req.body before later routes run.' },
        { q: 'Which status code do you return after creating a resource?', a: '201 Created, usually with the new resource (and often a Location header). 200 is for a normal successful read, 204 for success with no body.' },
        { q: 'What happens to a request that matches no route?', a: 'It reaches the end of the stack and Express’s final handler answers 404 “Cannot GET /path”. Most apps add their own 404 handler after all routes to return JSON.' }
      ]
    },
    'routing': {
      facts: [
        ['Route', 'Method + path + handler, e.g. <code>router.get(\'/:id\', fn)</code>'],
        ['req.params', 'Named parts of the path (<code>/:id</code>), always strings'],
        ['req.query', 'Parsed query string (<code>?limit=2</code>), values are strings or arrays of strings'],
        ['express.Router()', 'A mini app with its own routes and middleware, mounted with <code>app.use(prefix, router)</code>'],
        ['Express 5 paths', 'Wildcards must be named (<code>/*splat</code>) and optional parts use braces (<code>/:file{.:ext}</code>)']
      ],
      pitfalls: [
        'A generic <code>/:id</code> route above a fixed path like <code>/new</code>.',
        'Comparing <code>req.params.id</code> (a string) to a number with <code>===</code>.',
        'Forgetting <code>return</code> after sending a 404, then sending a second response.',
        'Putting actions in the path (<code>/getBooks</code>) instead of using the HTTP method.'
      ],
      uses: [
        'REST resources: <code>GET /books</code>, <code>GET /books/:id</code>, <code>POST /books</code>, <code>DELETE /books/:id</code>.',
        'Paging and filtering lists with query parameters (<code>?limit=20&amp;cursor=…</code>).',
        'Versioned APIs by mounting routers under <code>/api/v1</code> and <code>/api/v2</code>.'
      ],
      interview: [
        { q: 'When do you use a path parameter and when a query parameter?', a: 'A path parameter identifies the resource (/books/2). Query parameters change how a collection is returned: filters, sort order, paging.' },
        { q: 'Why does route order matter in Express?', a: 'Express checks routes in the order they were added and runs the first match. A pattern like /:id placed before /new captures “new” as an id.' },
        { q: 'Which status codes would a books API use?', a: '200 for reads, 201 after a create, 204 after a delete with no body, 400 for invalid input, 404 when the book does not exist, and 500 for unexpected server errors.' }
      ]
    }
  });
})();
