/* TypeScript track: Real world lessons (level 'pro'). Uses the stage kit window.TSL from core.js.
 * Each lesson's R(a, k) paints the full picture of step k. Code on stage lives under a `code` key (kept in English).
 * Every class and id starts with tsl-. People, companies, incidents and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TSL, I = K.I, svg = K.svg, wire = K.wire;
  var S = [];

  /* ======================= 13. Migrating a JS codebase gradually ======================= */
  var FILES13 = 180;
  var WEEK13 = [0, 18, 41, 70, 104, 139, 180];
  var EXP13 = [23, 4];   /* @ts-expect-error lines: at the peak, and when the last files are done */
  WEEK13.forEach(function (v, i) { if (i && v < WEEK13[i - 1]) throw new Error('gradual-migration: not monotonic'); });
  if (WEEK13[WEEK13.length - 1] !== FILES13) throw new Error('gradual-migration: data');
  var C13 = { code: {
    rows: [['pages/', ['booking', 'account']], ['services/', ['trips', 'pay', 'user']], ['utils/', ['fmt', 'date', 'http']]],
    cfg: 'tsconfig: allowJs · checkJs: false · noEmit', check: '// @ts-check + JSDoc', ts: '.ts', js: '.js'
  } };
  var X13 = [[80, 250], [20, 160, 300], [20, 160, 300]], Y13 = [36, 128, 220];
  var node13 = function (r, i) { return 'tsl-p1-n' + r + i; };
  var R13 = function (a, k) {
    K.on(a, 'tsl-p1-cfg', true);
    C13.code.rows.forEach(function (row, r) {
      K.on(a, 'tsl-p1-l' + r, true);
      row[1].forEach(function (n, i) {
        var id = node13(r, i);
        K.on(a, id, true);
        /* state: 0 = JavaScript, 1 = checked JS, 2 = TypeScript */
        var st = 0;
        if (r === 2 && k >= 2) st = 2;
        else if (r === 2 && i === 0 && k === 1) st = 1;
        if (r === 1 && k >= 3) st = 2;
        if (r === 0 && k >= 7) st = 2;
        a.text(id + 't', K.esc(n + (st === 2 ? C13.code.ts : C13.code.js)) + (st === 1 ? '<div class="tsl-sub">' + K.esc(C13.code.check) + '</div>' : ''));
        K.tone(a, id, st === 2 ? 'green' : st === 1 ? 'purple' : 'amber');
      });
    });
    K.on(a, 'tsl-p1-ex', k >= 4);
    a.text('tsl-p1-ext', String(k >= 7 ? EXP13[1] : EXP13[0]));
    K.on(a, 'tsl-p1-ci', k >= 5);
    K.on(a, 'tsl-p1-ch', k >= 6);
    WEEK13.forEach(function (v, i) { a.css('tsl-p1-c' + i, 'height', (k >= 6 ? Math.round(130 * v / FILES13) : 0) + 'px'); });
    K.on(a, 'tsl-p1-st', k >= 7);
    K.on(a, 'tsl-p1-moral', k >= 8);
  };
  var wires13 = '';
  [[1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 0, 1], [1, 2, 0, 1], [2, 0, 1, 0], [2, 1, 1, 0], [2, 1, 1, 1], [2, 2, 1, 2], [2, 0, 1, 2]].forEach(function (e, n) {
    var x1 = X13[e[0]][e[1]] + 60, y1 = Y13[e[0]], x2 = X13[e[2]][e[3]] + 60, y2 = Y13[e[2]] + 44;
    wires13 += wire('tsl-p1-w' + n, 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2, { cls: 'drawn', marker: 'none' });
  });
  S.push({
    level: 'pro', id: 'gradual-migration', title: 'Migrating a JS Codebase Gradually', pillar: 'Migration', file: 'tsconfig.json',
    tag: 'No big rewrite: let JavaScript and TypeScript <b>live side by side</b>, convert <b>leaf modules first</b>, and never let the JS count grow.',
    code: [
      '// step 1: TypeScript accepts JavaScript',
      '{',
      '  "compilerOptions": {',
      '    "allowJs": true,   // .js and .ts together',
      '    "checkJs": false,  // old JS unchecked',
      '    "strict": false,   // tighten later',
      '    "noEmit": true     // the bundler builds',
      '  },',
      '  "include": ["src"]',
      '}',
      '',
      '// step 2: check a JS file before renaming it',
      '// @ts-check',
      '/** @param {number} yen @returns {string} */',
      'export function fmt(yen) {',
      '  return "¥" + yen.toLocaleString("ja-JP");',
      '}',
      '',
      '// step 3: rename leaf files first',
      '//   src/utils/fmt.js -> src/utils/fmt.ts',
      '',
      '// step 4: mark known gaps with a ticket',
      '// @ts-expect-error legacy string id (BK-212)',
      'bookTrip(legacyId);',
      '',
      '// step 5: CI blocks new .js files;',
      '//         strict flags one at a time'
    ].join('\n'),
    html: svg(wires13) +
      C13.code.rows.map(function (row, r) {
        return K.label('tsl-p1-l' + r, 20, Y13[r] - 18, row[0]) + row[1].map(function (n, i) {
          return I(node13(r, i), X13[r][i], Y13[r], '<div class="tsl-code" id="' + node13(r, i) + 't"></div>', { w: 124, cls: 'card amber hidden' });
        }).join('');
      }).join('') +
      K.chip('tsl-p1-cfg', 20, 312, K.esc(C13.code.cfg), 'blue') +
      K.chip('tsl-p1-ex', 20, 352, '@ts-expect-error lines: <b id="tsl-p1-ext"></b>', 'amber') +
      K.chip('tsl-p1-ci', 250, 352, 'CI: no new .js files', 'purple') +
      I('tsl-p1-ch', 470, 20, '<div class="tsl-hd">Hanami Travel · files in TypeScript</div><div style="display:flex;gap:10px;align-items:flex-end;height:140px">' +
        WEEK13.map(function (v, i) {
          return '<div style="width:30px;text-align:center"><div style="position:relative;height:130px"><i class="tsl-col" id="tsl-p1-c' + i + '"></i></div>' +
            '<div class="tsl-sub" style="margin-top:2px"><b>' + v + '</b></div></div>';
        }).join('') + '</div><div class="tsl-sub">W0 … W6 · ' + FILES13 + ' files</div>', { w: 310, cls: 'card green hidden' }) +
      K.chip('tsl-p1-st', 470, 312, 'Then: strict flags one at a time', 'green') +
      K.moral('tsl-p1-moral', 'Migrate leaf-first, keep shipping, never let the JS count grow'),
    steps: K.steps(R13, [
      [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 'Hanami Travel has <b>180 JavaScript files</b> and no time for a rewrite. Step 1: a tsconfig with <b>allowJs</b>, so JS and TS live side by side.', 4200],
      [[11, 12, 13, 14, 15, 16], 'Before renaming a file, add <b>// @ts-check</b> and JSDoc types. The checker reads them, and the file stays plain JavaScript.', 4000, 'tsl-p1-n20'],
      [[18, 19], 'Convert <b>leaf modules first</b>: utils import nothing local, so their types are complete as soon as they are converted.', 3800],
      [[18], 'Then work upward: services use the typed utils, and each step gets real types from the layer below.', 3600],
      [[21, 22, 23], 'Known problems get <b>@ts-expect-error</b> and a ticket. Unlike @ts-ignore, it fails once the error is gone, so it cannot go stale.', 4200, 'tsl-p1-ex'],
      [[25], '<b>CI blocks new .js files</b>, so the number of JavaScript files only goes one way: down.', 3400, 'tsl-p1-ci'],
      [[25], 'Weekly progress: 18, 41, 70, 104, 139, then all <b>180</b> files in six weeks, while features kept shipping.', 3800, 'tsl-p1-ch'],
      [[26], 'With every file converted, switch on strict flags <b>one at a time</b>. The @ts-expect-error lines fall from 23 to 4 as tickets close.', 4200, 'tsl-p1-st'],
      [[3], 'A migration is a series of small, safe pull requests, not a project that stops all feature work.', 3400]
    ])
  });

  /* ======================= 14. tsconfig choices ======================= */
  var HEAD14 = ['', 'Node API', 'Web app', 'Library'], OUT14 = 'JS output';
  var C14 = { code: {
    rows: [['target', 'ES2022', 'ES2022', 'ES2020'], ['module', 'NodeNext', 'ESNext', 'NodeNext'], ['moduleResolution', 'NodeNext', 'Bundler', 'NodeNext'],
      ['', 'tsc → dist', 'noEmit', 'tsc → dist'], ['declaration', 'false', 'false', 'true'], ['strict', 'true', 'true', 'true']]
  } };
  var NUIA14 = 23, CHECK14 = [48, 31];
  var SAVE14 = Math.round(100 * (CHECK14[0] - CHECK14[1]) / CHECK14[0]);
  if (SAVE14 !== 35) throw new Error('tsconfig-choices: data');
  var CW14 = [170, 126, 126, 126];
  var cell14 = function (r, j, v) { if (r === 3 && j === 0) v = OUT14; return '<span class="tsl-cell' + (j ? ' m' : '') + '" id="tsl-p2-r' + r + 'c' + j + '" style="width:' + CW14[j] + 'px">' + K.esc(v) + '</span>'; };
  /* row r is visible from step SHOW14[r]; column highlighted in step k: COL14[k] */
  var SHOW14 = [0, 1, 1, 2, 3, 4], COL14 = [-1, 1, 2, 3, -1, -1, -1, -1, -1];
  var R14 = function (a, k) {
    K.on(a, 'tsl-p2-h', true);
    C14.code.rows.forEach(function (row, r) {
      K.on(a, 'tsl-p2-r' + r, k >= SHOW14[r]);
      for (var j = 1; j < 4; j++) K.cls(a, 'tsl-p2-r' + r + 'c' + j, 'tsl-on', COL14[k] === j);
      K.tone(a, 'tsl-p2-r' + r, r === 5 && k >= 4 ? 'green' : 'gray');
    });
    for (var j = 1; j < 4; j++) K.cls(a, 'tsl-p2-hc' + j, 'tsl-on', COL14[k] === j);
    K.on(a, 'tsl-p2-m0', k >= 5);
    K.on(a, 'tsl-p2-m1', k >= 6);
    a.css('tsl-p2-t0', 'width', (k >= 6 ? 100 : 0) + '%');
    a.css('tsl-p2-t1', 'width', (k >= 6 ? (100 * CHECK14[1] / CHECK14[0]).toFixed(1) : 0) + '%');
    K.on(a, 'tsl-p2-iso', k >= 7);
    K.on(a, 'tsl-p2-moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'tsconfig-choices', title: 'tsconfig Choices', pillar: 'Config', file: 'tsconfig.json',
    tag: 'There is no single best tsconfig. Choose by <b>how the code is built and run</b>: a Node service, a bundled web app or a library.',
    code: [
      '// tsconfig.json · Node API (tsc builds it)',
      '{',
      '  "compilerOptions": {',
      '    "target": "ES2022",',
      '    "module": "NodeNext",',
      '    "moduleResolution": "NodeNext",',
      '    "outDir": "dist",',
      '    "sourceMap": true,',
      '    "strict": true,',
      '    "noUncheckedIndexedAccess": true,',
      '    "skipLibCheck": true,',
      '    "isolatedModules": true',
      '  },',
      '  "include": ["src"]',
      '}',
      '// web app + bundler (Vite, webpack):',
      '//   "module": "ESNext",',
      '//   "moduleResolution": "Bundler",',
      '//   "noEmit": true',
      '// library: also "declaration": true'
    ].join('\n'),
    html:
      I('tsl-p2-h', 20, 16, HEAD14.map(function (h, j) {
        return '<span class="tsl-cell" id="tsl-p2-hc' + j + '" style="width:' + CW14[j] + 'px">' + (j ? h : '') + '</span>';
      }).join(''), { w: 560, h: 30, cls: 'tsl-row tsl-head hidden' }) +
      C14.code.rows.map(function (row, r) {
        return I('tsl-p2-r' + r, 20, 50 + r * 40, row.map(function (v, j) { return cell14(r, j, v); }).join(''), { w: 560, h: 34, cls: 'tsl-row card gray hidden' });
      }).join('') +
      K.box('tsl-p2-m0', 600, 16, 180, '<div class="tsl-hd">noUnchecked<wbr>IndexedAccess</div><div class="tsl-sub">list[i] may be undefined</div>' +
        '<div style="font:700 22px/1.2 var(--mono)">' + NUIA14 + '</div><div class="tsl-sub">real gaps found in one audit</div>', 'amber') +
      K.box('tsl-p2-m1', 600, 186, 180, '<div class="tsl-hd">skipLibCheck</div>' +
        '<div class="tsl-sub">off · ' + CHECK14[0] + ' s</div><div class="tsl-bar red"><i id="tsl-p2-t0"></i></div>' +
        '<div class="tsl-sub">on · ' + CHECK14[1] + ' s (−' + SAVE14 + '%)</div><div class="tsl-bar green"><i id="tsl-p2-t1"></i></div>', 'blue') +
      K.note('tsl-p2-iso', 20, 300, 760, '<b>isolatedModules</b>: warns about code that per-file compilers (esbuild, SWC, Babel) cannot handle one file at a time.', 'purple') +
      K.moral('tsl-p2-moral', 'Pick the profile for how your code is built and run'),
    steps: K.steps(R14, [
      [[3], '<b>target</b> sets which JavaScript syntax is emitted. Match the oldest runtime you support; a library aims a little lower for its users.'],
      [[4, 5], '<b>module</b> and <b>moduleResolution</b> say how imports work. A Node service follows Node’s own rules: <b>NodeNext</b>.', 3800],
      [[15, 16, 17, 18], 'A web app with a bundler uses <b>Bundler</b> resolution and <b>noEmit</b>: the bundler builds, tsc only type-checks.', 3800],
      [[19], 'A library also ships types: <b>declaration: true</b> writes a .d.ts next to every .js file.', 3400],
      [[8], '<b>strict: true</b> in every profile. Starting strict is cheap; switching it on later costs weeks.', 3400],
      [[9], '<b>noUncheckedIndexedAccess</b> is not part of strict. It makes list[i] possibly undefined, and found <b>23</b> real gaps in one audit.', 4000, 'tsl-p2-m0'],
      [[10], '<b>skipLibCheck</b> skips re-checking .d.ts files in node_modules: the check fell from 48 s to 31 s. The risk: a broken library type goes unnoticed.', 4200, 'tsl-p2-m1'],
      [[11], '<b>isolatedModules</b> makes sure each file can be compiled on its own, which fast build tools rely on.', 3600, 'tsl-p2-iso'],
      [[0], 'Write down why each option is set. The next person to touch tsconfig.json will thank you.', 3400]
    ])
  });

  /* ======================= 15. A bug types would have caught ======================= */
  var HOURS15 = ['10–11', '11–12', '12–13', '13–14'];
  var BAD15 = [480, 520, 610, 530];
  var TOT15 = BAD15.reduce(function (s, v) { return s + v; }, 0);
  if (TOT15 !== 2140) throw new Error('bug-types-catch: data');
  var MAX15 = Math.max.apply(null, BAD15);
  var EV15 = ['10:00 · API v2 deployed', '13:40 · First complaint', '14:05 · Rollback'];
  var C15 = { code: {
    label: '〒undefined Shibuya', labelOk: '〒150-0002 Shibuya',
    addr: [['zip', 'string'], ['city', 'string']],
    err: "TS2339: Property 'postalCode' does not exist on type 'Address'."
  } };
  var R15 = function (a, k) {
    K.on(a, 'tsl-p3-e0 tsl-p3-ax', true);
    K.on(a, 'tsl-p3-lb', k >= 1);
    K.tone(a, 'tsl-p3-lb', k >= 2 ? 'red' : 'amber');
    a.text('tsl-p3-lbt', K.esc(k >= 7 ? C15.code.labelOk : C15.code.label));
    if (k >= 7) K.tone(a, 'tsl-p3-lb', 'green');
    BAD15.forEach(function (v, i) {
      K.on(a, 'tsl-p3-b' + i, k >= 2);
      a.css('tsl-p3-b' + i + 'i', 'height', (k >= 2 ? Math.round(56 * v / MAX15) : 0) + 'px');
    });
    K.on(a, 'tsl-p3-e1 tsl-p3-e2 tsl-p3-tot', k >= 3);
    K.on(a, 'tsl-p3-why', k === 4);
    K.on(a, 'tsl-p3-ty', k >= 5);
    K.on(a, 'tsl-p3-err', k >= 6);
    K.on(a, 'tsl-p3-act', k >= 7);
    K.on(a, 'tsl-p3-moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'bug-types-catch', title: 'A Bug Types Would Have Caught', pillar: 'Incident', file: 'shipping.ts',
    tag: 'A renamed API field silently printed <b>〒undefined</b> on 2,140 shipping labels. A shared type would have <b>failed the build</b> instead.',
    code: [
      '// Sakura Mart checkout (JavaScript, before)',
      '// API v2 renamed postalCode -> zip',
      'function shippingLabel(order) {',
      '  const a = order.address;',
      '  return `〒${a.postalCode} ${a.city}`;',
      '}',
      '// v2 data: {zip: "150-0002", city: "Shibuya"}',
      '// output: "〒undefined Shibuya" (no error!)',
      '',
      '// after: one shared type from the API schema',
      'interface Address {',
      '  zip: string;',
      '  city: string;',
      '}',
      'interface Order {id: number; address: Address}',
      '',
      'function shippingLabelTs(order: Order) {',
      '  const a = order.address;',
      '  return `〒${a.postalCode} ${a.city}`;',
      "  //  TS2339: Property 'postalCode' does not",
      "  //  exist on type 'Address'.",
      '}',
      '// the rename now fails the build everywhere'
    ].join('\n'),
    html: svg(wire('tsl-p3-ax', 'M 20 150 L 600 150', { marker: 'none' })) +
      K.chip('tsl-p3-e0', 20, 14, EV15[0], 'blue') +
      K.chip('tsl-p3-e1', 290, 14, EV15[1], 'amber') +
      K.chip('tsl-p3-e2', 560, 14, EV15[2], 'green') +
      BAD15.map(function (v, i) {
        return I('tsl-p3-b' + i, 30 + i * 140, 60, '<div style="position:relative;height:60px"><i class="tsl-col red" id="tsl-p3-b' + i + 'i"></i></div>' +
          '<div class="tsl-sub" style="text-align:center">' + HOURS15[i] + ' · <b>' + v + '</b></div>', { w: 120, cls: 'hidden' });
      }).join('') +
      K.chip('tsl-p3-tot', 620, 84, 'Wrong labels: <b>' + TOT15.toLocaleString('en-US') + '</b>', 'red') +
      I('tsl-p3-lb', 20, 176, '<div class="tsl-hd">Shipping label · order #A-1042</div><div class="tsl-code" id="tsl-p3-lbt" style="font-size:16px"></div>', { w: 330, cls: 'card amber hidden' }) +
      K.note('tsl-p3-why', 380, 176, 400, 'Why did tests pass? The test data still used the <b>old</b> field name, so the tests checked a world that no longer existed.', 'amber') +
      K.box('tsl-p3-ty', 380, 176, 190, '<div class="tsl-hd">interface Address</div>' +
        C15.code.addr.map(function (f, i) { return K.field('tsl-p3-ty' + i, f[0], f[1]); }).join('') + '<div class="tsl-sub">from the API schema</div>', 'blue') +
      K.box('tsl-p3-err', 584, 176, 196, '<div class="tsl-hd">Build fails</div><div class="tsl-code" style="font-size:11.5px">' + K.esc(C15.code.err) + '</div>', 'red') +
      K.note('tsl-p3-act', 20, 322, 760, 'Actions: <b>1</b> generate types from the API schema · <b>2</b> type-check both services in CI · <b>3</b> validate responses at the boundary', 'green') +
      K.moral('tsl-p3-moral', 'A renamed field should break the build, not the shipping labels'),
    steps: K.steps(R15, [
      [[1], 'Friday 10:00: Sakura Mart deploys API v2. One field was renamed: <b>postalCode</b> is now <b>zip</b>.'],
      [[2, 3, 4, 5], 'The checkout service is plain JavaScript and still reads <b>a.postalCode</b>. A missing property is not an error in JavaScript: it is just <b>undefined</b>.', 4200, 'tsl-p3-lb'],
      [[6, 7], 'Every shipping label now starts with <b>〒undefined</b>. Nothing crashes, so no alarm fires.', 3600],
      [[7], '13:40 the first customer complains; 14:05 the team rolls back. By then <b>2,140</b> labels were wrong.', 3800, 'tsl-p3-tot'],
      [[6], 'Why did tests pass? The test data still used the <b>old</b> field name, so the tests checked a world that no longer existed.', 4000, 'tsl-p3-why'],
      [[9, 10, 11, 12, 13, 14], 'The post-mortem fix: one <b>shared Address type</b>, generated from the API schema and used by both services.', 3800, 'tsl-p3-ty'],
      [[16, 17, 18, 19, 20, 21], 'Now the old code does not compile (TS2339). The rename breaks the build in <b>every</b> file that reads postalCode, before deploy.', 4200, 'tsl-p3-err'],
      [[22], 'Actions: generate types from the schema, type-check both services in CI, and validate responses at the boundary.', 3800, 'tsl-p3-act'],
      [[22], 'Types turn a quiet data bug into a loud build failure, at the cheapest moment to fix it.', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gradual-migration': {
      facts: [['allowJs', 'Lets .js files be part of a TypeScript project'], ['checkJs / // @ts-check', 'Type-check JavaScript files (all, or one file at a time)'],
        ['JSDoc types', 'Types written in comments that the checker understands'], ['@ts-expect-error', 'Suppresses the next line’s error, and errors itself once nothing is wrong']],
      pitfalls: ['A big-bang rewrite that freezes feature work for months.', 'Renaming files to .ts and adding any everywhere: the count looks good, the safety is zero.',
        'Using @ts-ignore, which silently stays forever, instead of @ts-expect-error with a ticket.'],
      uses: ['Older React or Node codebases moving to TypeScript while the team keeps shipping.', 'Japanese SI projects inheriting a JavaScript system from another vendor: a staged plan lowers risk.'],
      interview: [{ q: 'How would you migrate a large JavaScript codebase to TypeScript?', a: 'allowJs first, convert leaf modules upward in small pull requests, block new .js files in CI, track remaining gaps with @ts-expect-error tickets, then tighten strict flags.' },
        { q: 'Why convert leaf modules first?', a: 'They import nothing local, so their types are complete at once, and every module above them immediately gets real types.' }]
    },
    'tsconfig-choices': {
      facts: [['target', 'The JavaScript syntax level that tsc emits'], ['module / moduleResolution', 'How imports are written out and found (NodeNext, Bundler, …)'],
        ['noEmit', 'Only type-check; another tool produces JavaScript'], ['skipLibCheck', 'Do not type-check .d.ts files (mainly those in node_modules)'], ['extends', 'Share a base tsconfig across projects']],
      pitfalls: ['Copying a tsconfig from a different kind of project (a bundler config for a Node service).', 'A target newer than your oldest runtime: syntax errors in production.',
        'Assuming target also adds polyfills. It only changes syntax; missing APIs still need polyfills or a newer lib.'],
      uses: ['Monorepos with a tsconfig.base.json and small per-package files that extend it.', 'CI runs tsc --noEmit as a fast type-check step.'],
      interview: [{ q: 'What is the difference between target and lib?', a: 'target decides the syntax that is emitted; lib decides which built-in APIs the checker assumes exist.' },
        { q: 'Why use noEmit with a bundler?', a: 'The bundler (or esbuild/SWC) produces the JavaScript; tsc is used only for type checking, so nothing is built twice.' }]
    },
    'bug-types-catch': {
      facts: [['Silent failure', 'Wrong output with no error; the most expensive kind of bug'], ['Shared contract', 'One type, often generated from an OpenAPI or similar schema, used by both sides'],
        ['Stale fixtures', 'Test data that no longer matches production data'], ['Blameless post-mortem', 'Find system causes and actions, not a person to blame']],
      pitfalls: ['Only hand-writing types on the client: they drift just like the test data did.', 'Skipping the type-check in CI "because the editor shows errors".',
        'Trusting types for external data without validation at the boundary.'],
      uses: ['E-commerce, logistics and payment systems where a wrong field reaches customers.', 'Teams in Japan often present such cases in a 振り返り (retrospective) with clear 再発防止策 (prevention steps).'],
      interview: [{ q: 'Tell me about a bug that types would have caught.', a: 'Describe the field, why nothing crashed, the impact, and the fix: a shared generated type plus CI type checks and boundary validation.' },
        { q: 'Why did the tests not catch the rename?', a: 'The fixtures used the old field name. Generating fixtures and types from the same schema keeps them honest.' }]
    }
  });
})();
