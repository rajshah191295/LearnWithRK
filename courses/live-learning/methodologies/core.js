/* Software Development Methodologies track — Foundations lessons (level 'core'):
 * what an SDLC is, Waterfall, the V-Model, iterative & incremental development.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or fast-forward lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Companies and people are fictional. CSS: core.css (every class and id prefixed sm1-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral sm1-moral hidden' }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="sm1-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) {
    return '<span class="sm1-jp">' + j + '</span> <span class="sm1-ro">' + r + '</span>' + (e ? ' <span class="sm1-en">· ' + e + '</span>' : '');
  };

  /* step line lookup: at('text a', 'text b') -> index (or array) of the first note line containing each text */
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('methodologies core ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  /* a simple schematic person (lesson 4) */
  var FIG = '<svg class="sm1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="sm1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="sm1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="sm1-eye" cx="27" cy="18.5" r="1.8"/><circle class="sm1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="sm1-mo" d="M26 27 Q32 24 38 27"/></svg>';

  var S = [];

  /* ======================= 1. What a Software Development Life Cycle is ======================= */
  var lcCode = [
    '# SDLC · Software Development Life Cycle',
    'The stages every software product goes through',
    'A methodology decides their order and rhythm',
    '',
    '# Six core stages',
    '1. Plan: why build it? budget, team, dates',
    '2. Requirements: what must it do?',
    '3. Design: how will it work?',
    '4. Build: write and review the code',
    '5. Test: does it work as agreed?',
    '6. Deploy & maintain: release, run, improve',
    '',
    '# Each stage hands an output to the next',
    'plan → spec → design → code → test report → release',
    '',
    '# Where the effort goes',
    '- First release: build and test take the most',
    '- Over the years, maintenance often costs more',
    '',
    '# Same stages, different methods',
    'Waterfall: each stage once, in order',
    'Iterative / Agile: all stages again, in short cycles',
    '',
    '# In Japanese SI projects',
    '要件定義 youken teigi · requirements definition',
    '設計 sekkei · design · 製造 seizou · build',
    'テスト tesuto · test · 運用保守 unyou hoshu · maintenance'
  ];
  var lcAt = finder('what-is-sdlc', lcCode);
  /* [name, question, output, kanji, reading, tone, short name] */
  var LC = [
    ['Plan', 'why? budget, dates', 'project plan', '企画', 'kikaku', 'purple', 'Plan'],
    ['Requirements', 'what must it do?', 'req. spec', '要件定義', 'youken teigi', 'blue', 'Req'],
    ['Design', 'how will it work?', 'design doc', '設計', 'sekkei', 'amber', 'Design'],
    ['Build', 'write the code', 'reviewed code', '製造', 'seizou', 'green', 'Build'],
    ['Test', 'works as agreed?', 'test report', 'テスト', 'tesuto', 'red', 'Test'],
    ['Deploy & maintain', 'release, run, fix', 'live release', '運用保守', 'unyou hoshu', 'gray', 'Deploy']
  ];
  /* ShopCo first release: effort per stage in person-weeks */
  var LC_EFF = [2, 6, 8, 14, 8, 2];
  var LC_TOTAL = sum(LC_EFF);
  var LC_MAX = LC_EFF.indexOf(Math.max.apply(null, LC_EFF));
  var LC_BT = Math.round(100 * (LC_EFF[3] + LC_EFF[4]) / LC_TOTAL);
  /* lifetime: first build + yearly maintenance */
  var LC_YEARS = 5, LC_PER_YEAR = 12, LC_MAINT = LC_YEARS * LC_PER_YEAR, LC_LIFE = LC_TOTAL + LC_MAINT;
  var LC_MPCT = Math.round(100 * LC_MAINT / LC_LIFE);
  if (LC.length !== 6 || LC_TOTAL !== 40 || LC_MAX !== 3 || LC_BT !== 55 || LC_LIFE !== 100 || LC_MPCT !== 60) throw new Error('what-is-sdlc: data');

  /* ring geometry: an ellipse of 6 nodes, first at the top, clockwise */
  var LC_C = { x: 232, y: 226 }, LC_RX = 176, LC_RY = 152, LC_W = 136, LC_H = 52;
  var lcPt = function (deg) { var t = deg * Math.PI / 180; return { x: LC_C.x + LC_RX * Math.cos(t), y: LC_C.y + LC_RY * Math.sin(t) }; };
  var LC_BOX = LC.map(function (s, k) { var p = lcPt(-90 + 60 * k); return { x: Math.round(p.x - LC_W / 2), y: Math.round(p.y - LC_H / 2), w: LC_W, h: LC_H }; });
  var lcIn = function (p, b, m) { return p.x > b.x - m && p.x < b.x + b.w + m && p.y > b.y - m && p.y < b.y + b.h + m; };
  /* arrow k: along the ellipse from node k to node k+1, starting and ending just outside the boxes */
  var LC_ARC = LC.map(function (s, k) {
    var d = -90 + 60 * k, e = d + 60;
    while (lcIn(lcPt(d), LC_BOX[k], 3)) d += 0.5;
    while (lcIn(lcPt(e), LC_BOX[(k + 1) % 6], 7)) e -= 0.5;
    if (e - d < 4) throw new Error('what-is-sdlc: ring too tight');
    var p = lcPt(d), q = lcPt(e);
    return 'M ' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ' A ' + LC_RX + ' ' + LC_RY + ' 0 0 1 ' + q.x.toFixed(1) + ' ' + q.y.toFixed(1);
  });
  var LC_N = ids('sm1-a-n', 6), LC_W_ = ids('sm1-a-w', 6);
  var LC_RING = LC_N.join(' ') + ' sm1-a-mid';
  var LC_EB = ids('sm1-a-eb', 6), LC_EL = ids('sm1-a-el', 6);
  var LC_ALL = LC_N.concat(LC_EB, LC_EL, ['sm1-a-mid', 'sm1-a-side', 'sm1-a-eh', 'sm1-a-et', 'sm1-a-lh', 'sm1-a-lb', 'sm1-a-lm', 'sm1-a-lt',
    'sm1-a-cw', 'sm1-a-ci', 'sm1-a-moral']);
  /* node text: mode 'q' (question), 'out' (output) or 'jp' (Japanese SI name) */
  var lcNodes = function (a, mode, on) {
    LC.forEach(function (s, k) {
      var sub = mode === 'out' ? '→ ' + s[2] : mode === 'jp' ? jp(s[3], s[4]) : s[1];
      a.text('sm1-a-n' + k, '<b>' + (k + 1) + ' · ' + s[0] + '</b><small>' + sub + '</small>');
    });
    mark(a, LC_N, on.map(function (k) { return 'sm1-a-n' + k; }), 'sm1-on');
  };
  var lcMid = function (a, html) { a.text('sm1-a-mid', html); };
  var LC_PX = 18;
  S.push({
    level: 'core', id: 'what-is-sdlc', title: 'What a Software Development Life Cycle Is', pillar: 'SDLC', file: 'sdlc.md',
    tag: 'Every product moves through the same <b>stages</b>; a methodology decides their order and rhythm.',
    code: lcCode.join('\n'),
    html: svg(LC_ARC.map(function (d, k) { return wire('sm1-a-w' + k, d, {}); }).join('')) +
      LC.map(function (s, k) {
        var b = LC_BOX[k];
        return I('sm1-a-n' + k, b.x, b.y, '', { w: b.w, h: b.h, cls: 'sm1-node ' + s[5] + ' hidden' });
      }).join('') +
      I('sm1-a-mid', LC_C.x - 80, LC_C.y - 30, '', { w: 160, h: 60, cls: 'sm1-mid hidden' }) +
      I('sm1-a-side', 458, 56, '', { w: 322, cls: 'card gray sm1-side hidden' }) +
      /* effort chart */
      I('sm1-a-eh', 30, 60, 'ShopCo v1 · effort per stage (person-weeks)', { w: 410, cls: 'sm1-cap hidden' }) +
      LC.map(function (s, k) {
        return I('sm1-a-el' + k, 20, 96 + k * 44, s[6], { w: 92, h: 30, cls: 'sm1-blab hidden' }) +
          I('sm1-a-eb' + k, 122, 96 + k * 44, '<span>' + LC_EFF[k] + '</span>', { w: LC_EFF[k] * LC_PX, h: 30, cls: 'sm1-bar ' + s[5] + ' hidden' });
      }).join('') +
      I('sm1-a-et', 30, 368, 'total ' + LC_TOTAL + ' person-weeks · build + test = ' + LC_BT + '%', { w: 410, cls: 'sm1-tag blue hidden' }) +
      /* lifetime cost */
      I('sm1-a-lh', 30, 100, 'ShopCo · cost over ' + LC_YEARS + ' years (person-weeks)', { w: 410, cls: 'sm1-cap hidden' }) +
      I('sm1-a-lb', 30, 140, '<span>first build</span><b>' + LC_TOTAL + '</b>', { w: Math.round(LC_TOTAL * 3.9), h: 62, cls: 'sm1-seg blue hidden' }) +
      I('sm1-a-lm', 30 + Math.round(LC_TOTAL * 3.9), 140, '<span>maintenance · ' + LC_YEARS + ' yrs × ' + LC_PER_YEAR + '</span><b>' + LC_MAINT + '</b>', { w: Math.round(LC_MAINT * 3.9), h: 62, cls: 'sm1-seg amber hidden' }) +
      I('sm1-a-lt', 30, 230, LC_MPCT + '% of the lifetime cost comes after the first release', { w: 390, cls: 'sm1-tag amber hidden' }) +
      /* same stages, different methods */
      I('sm1-a-cw', 24, 60, hd('Waterfall · one pass') +
        '<div class="row">' + LC.map(function (s, k) { return '<span class="chip ' + s[5] + '">' + s[6] + '</span>' + (k < 5 ? '<i class="sm1-arr">→</i>' : ''); }).join('') + '</div>' +
        li('one release, at the end'), { w: 416, cls: 'card blue hidden' }) +
      I('sm1-a-ci', 24, 230, hd('Iterative / Agile · many short loops') +
        '<div class="row">' + range(3).map(function (n) {
          return '<span class="sm1-loop">' + LC.slice(1, 5).map(function (s) { return '<i class="' + s[5] + '">' + s[6].charAt(0) + '</i>'; }).join('') + '<b>↻ ' + (n + 1) + '</b></span>';
        }).join('') + '<span class="sm1-arr">…</span></div>' +
        li('working software after every loop'), { w: 416, cls: 'card green hidden' }) +
      moral('sm1-a-moral', 440, 392, 360, 'Same stages — the method sets the rhythm'),
    steps: [
      { line: lcAt('# SDLC', 'The stages every'), say: 'A <b>Software Development Life Cycle</b> (SDLC) is the set of stages every product passes through, from idea to retirement.', run: function (a) {
        lcNodes(a, 'q', []); lcMid(a, '<b>SDLC</b><small>ShopCo online shop</small>');
        a.text('sm1-a-side', hd('SDLC') + li('The <b>stages</b> work goes through: from an idea to running software — and back for the next version.') +
          li('Our example: <b>ShopCo</b> wants customers to order online. Let’s follow it round the cycle.'));
        paint(a, LC_ALL, LC_RING + ' sm1-a-side');
        wires(a, LC_W_, LC_W_.join(' '));
      }, wait: 3600 },
      { line: lcAt('1. Plan', '2. Requirements'), say: 'First <b>plan</b> (why build it, budget, dates), then <b>requirements</b>: what exactly must it do?', run: function (a) {
        lcNodes(a, 'q', [0, 1]); lcMid(a, '<b>SDLC</b><small>ShopCo online shop</small>');
        a.text('sm1-a-side', hd('1–2 · Plan → Requirements') +
          li('<b>Plan</b>: goal “sell online”, a team of 4, launch in spring.') +
          li('<b>Requirements</b>: customers can search products, add to cart and pay by card.'));
        paint(a, LC_ALL, LC_RING + ' sm1-a-side');
        wires(a, LC_W_, LC_W_.join(' '));
        a.send('sm1-a-n0', 'sm1-a-n1', 'goal');
      }, wait: 3600 },
      { line: lcAt('3. Design', '4. Build'), say: '<b>Design</b> decides how it will work; <b>build</b> turns the design into reviewed code.', run: function (a) {
        lcNodes(a, 'q', [2, 3]); lcMid(a, '<b>SDLC</b><small>ShopCo online shop</small>');
        a.text('sm1-a-side', hd('3–4 · Design → Build') +
          li('<b>Design</b>: screens, database tables, how the parts talk to each other.') +
          li('<b>Build</b>: developers write the code; a teammate reviews each change.'));
        paint(a, LC_ALL, LC_RING + ' sm1-a-side');
        wires(a, LC_W_, LC_W_.join(' '));
        a.send('sm1-a-n2', 'sm1-a-n3', 'design');
      }, wait: 3600 },
      { line: lcAt('5. Test', '6. Deploy'), say: '<b>Test</b> checks it works as agreed; then <b>deploy</b>, run and maintain it — and feedback starts the next cycle.', run: function (a) {
        lcNodes(a, 'q', [4, 5]); lcMid(a, '<b>v2</b><small>feedback starts the next cycle</small>');
        a.text('sm1-a-side', hd('5–6 · Test → Deploy & maintain') +
          li('<b>Test</b>: does checkout really charge the right amount?') +
          li('<b>Deploy & maintain</b>: go live, watch it, fix bugs, add features.') +
          li('User feedback feeds the <b>next plan</b> — that is why it is a cycle.'));
        paint(a, LC_ALL, LC_RING + ' sm1-a-side');
        wires(a, LC_W_, LC_W_.join(' '));
        a.send('sm1-a-n5', 'sm1-a-n0', 'feedback');
      }, wait: 3800 },
      { line: lcAt('# Each stage hands', 'plan → spec'), say: 'Each stage produces an <b>output</b> — a plan, a spec, a design, code — that the next stage works from.', run: function (a) {
        lcNodes(a, 'out', range(6)); lcMid(a, '<b>outputs</b><small>each feeds the next</small>');
        a.text('sm1-a-side', hd('Outputs (deliverables)') +
          li('A clear output lets the next stage start without guessing.') +
          li('Missing or vague outputs are where many projects go wrong.') +
          li('Methods differ in <b>how much</b> they write down — not in whether these stages happen.'));
        paint(a, LC_ALL, LC_RING + ' sm1-a-side');
        wires(a, LC_W_, LC_W_.join(' '));
        range(5).forEach(function (k) { a.later(k * 380, function () { a.send('sm1-a-n' + k, 'sm1-a-n' + (k + 1), '▪'); }); });
      }, wait: 4000 },
      { line: lcAt('# Where the effort goes', '- First release'), say: 'For ShopCo’s first release, <b>build</b> is the biggest stage (' + LC_EFF[3] + ' of ' + LC_TOTAL + ' person-weeks); build and test together take ' + LC_BT + '%.', run: function (a) {
        a.text('sm1-a-side', hd('Effort, first release') +
          li('A <b>person-week</b> = one person working for one week.') +
          li('Build ' + LC_EFF[3] + ' + test ' + LC_EFF[4] + ' = ' + (LC_EFF[3] + LC_EFF[4]) + ' of ' + LC_TOTAL + ' (' + LC_BT + '%).') +
          li('Requirements and design are small but steer everything after them.'));
        paint(a, LC_ALL, LC_EB.concat(LC_EL).join(' ') + ' sm1-a-eh sm1-a-et sm1-a-side');
        wires(a, LC_W_, '');
        a.flash('sm1-a-eb' + LC_MAX);
      }, wait: 4000 },
      { line: lcAt('- Over the years'), say: 'But software lives for years: ' + LC_YEARS + ' years of maintenance cost ShopCo ' + LC_MAINT + ' person-weeks — ' + LC_MPCT + '% of the total.', run: function (a) {
        a.text('sm1-a-side', hd('The long tail') +
          li('Bug fixes, security updates, new features, new browsers…') +
          li('Over a system’s life, maintenance is often the <b>largest</b> cost.') +
          li('So design for change: clear code, tests, documents someone can read later.'));
        paint(a, LC_ALL, 'sm1-a-lh sm1-a-lb sm1-a-lm sm1-a-lt sm1-a-side');
        wires(a, LC_W_, '');
      }, wait: 3800 },
      { line: lcAt('# Same stages', 'Waterfall:', 'Iterative / Agile'), say: 'Methods use the <b>same stages</b> in different rhythms: Waterfall does each once; iterative methods loop through them many times.', run: function (a) {
        a.text('sm1-a-side', hd('A methodology = the rhythm') +
          li('<b>Waterfall</b>: one long pass; the next lesson.') +
          li('<b>Iterative / Agile</b>: small loops; each ends with working software.') +
          li('Neither is always best — it depends on the project.'));
        paint(a, LC_ALL, 'sm1-a-cw sm1-a-ci sm1-a-side');
        wires(a, LC_W_, '');
      }, wait: 4000 },
      { line: lcAt('# In Japanese SI', '要件定義', '設計 sekkei', 'テスト tesuto'), say: 'In Japanese SI (system integration) projects you will meet the same stages under these names.', run: function (a) {
        lcNodes(a, 'jp', []); lcMid(a, '<b>開発工程</b><small>kaihatsu koutei · dev process</small>');
        a.text('sm1-a-side', hd('Japanese SI names') +
          li(jp('企画', 'kikaku', 'planning')) +
          li(jp('要件定義', 'youken teigi', 'requirements definition')) +
          li(jp('設計', 'sekkei', 'design (basic + detailed)')) +
          li(jp('製造', 'seizou', 'build / coding')) +
          li(jp('運用保守', 'unyou hoshu', 'operation & maintenance')));
        paint(a, LC_ALL, LC_RING + ' sm1-a-side sm1-a-moral');
        wires(a, LC_W_, LC_W_.join(' '));
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Waterfall ======================= */
  var wfCode = [
    '# Waterfall · one phase after another',
    'Each phase finishes before the next starts',
    'Named after the cascade diagram in Royce (1970)',
    'Royce himself warned a single pass is risky',
    '',
    '# ShopCo order system · 26-week plan',
    'Requirements → Design → Build → Test → Deploy',
    '',
    '# Gates between phases',
    '- Review and sign-off at the end of each phase',
    '- The signed document becomes the baseline',
    '- Change after sign-off → a change request',
    '',
    '# Cost of late change',
    '- A late change touches every earlier output',
    '- The later it is found, the more it costs',
    '',
    '# Strengths',
    '✓ Clear scope, budget and dates up front',
    '✓ Strong documents; easy to audit and hand over',
    '',
    '# Weaknesses',
    '✗ Users see working software only near the end',
    '✗ Feedback arrives late; change is expensive',
    '',
    '# Good fit',
    'Stable requirements, fixed contracts, regulated work'
  ];
  var wfAt = finder('waterfall', wfCode);
  /* [phase, weeks, tone, output] */
  var WF = [['Requirements', 4, 'blue', 'requirements spec'], ['Design', 5, 'purple', 'design document'], ['Build', 9, 'green', 'code'],
    ['Test', 6, 'amber', 'test report'], ['Deploy', 2, 'gray', 'release']];
  var WF_WEEKS = sum(WF.map(function (p) { return p[1]; }));
  var WF_CR = 20;                                   /* week the change request arrives */
  var WF_RW = [0.5, 1, 1.5];                        /* rework weeks on requirements, design, build */
  var WF_EXTRA = sum(WF_RW);
  var WF_SLIP = Math.round(100 * WF_EXTRA / WF_WEEKS);
  /* cost to make one change, by the phase it is found in (illustrative ratios) */
  var WF_COST = [['Requirements', 1], ['Design', 3], ['Build', 7], ['Test', 15], ['After release', 40]];
  /* start week of each phase, with `extra` weeks added to Test */
  var wfStarts = function (extra) {
    var s = [], t = 0;
    WF.forEach(function (p, k) { s.push(t); t += p[1] + (k === 3 ? extra : 0); });
    return s;
  };
  var WF_S0 = wfStarts(0);
  if (WF_WEEKS !== 26 || WF_EXTRA !== 3 || WF_SLIP !== 12 || !(WF_CR >= WF_S0[3] && WF_CR < WF_S0[3] + WF[3][1]) ||
    WF_COST[3][1] !== 15 || wfStarts(WF_EXTRA)[4] + WF[4][1] !== 29) throw new Error('waterfall: data');
  /* Gantt geometry */
  var WF_X0 = 170, WF_PX = 20, WF_Y0 = 96, WF_DY = 46, WF_BH = 30;
  var wfX = function (w) { return WF_X0 + w * WF_PX; };
  var wfY = function (k) { return WF_Y0 + k * WF_DY; };
  var WF_TICKS = [0, 4, 8, 12, 16, 20, 24, 28];
  var WF_CS = ids('sm1-b-c', 5), WF_CA = ids('sm1-b-ca', 4), WF_GL = ids('sm1-b-l', 5), WF_GB = ids('sm1-b-b', 5),
    WF_GG = ids('sm1-b-g', 5), WF_RWI = ids('sm1-b-r', 3), WF_TK = ids('sm1-b-k', WF_TICKS.length);
  var WF_GANTT = WF_GL.concat(WF_GB, WF_TK).join(' ') + ' sm1-b-wk';
  var WF_ALL = WF_CS.concat(WF_GL, WF_GB, WF_GG, WF_RWI, WF_TK, ['sm1-b-royce', 'sm1-b-wk', 'sm1-b-bot', 'sm1-b-cr', 'sm1-b-ch',
    'sm1-b-cn', 'sm1-b-cy', 'sm1-b-pro', 'sm1-b-con', 'sm1-b-fit', 'sm1-b-moral']);
  var WF_WIRES = WF_CA.concat(['sm1-b-ax', 'sm1-b-back', 'sm1-b-curve']);
  /* lay the Gantt out with `extra` weeks of rework added to Test */
  var wfPlan = function (a, extra) {
    var st = wfStarts(extra);
    WF.forEach(function (p, k) {
      var len = p[1] + (k === 3 ? extra : 0);
      a.move('sm1-b-b' + k, wfX(st[k]), wfY(k));
      a.css('sm1-b-b' + k, 'width', (len * WF_PX) + 'px');
      a.move('sm1-b-g' + k, wfX(st[k] + len) - 9, wfY(k) + 6);
    });
  };
  /* cost bars */
  var WF_CU = 6, WF_CB = 372;
  var wfCx = function (k) { return 120 + k * 124; };
  S.push({
    level: 'core', id: 'waterfall', title: 'Waterfall: Phases, Gates and the Cost of Late Change', pillar: 'Waterfall', file: 'waterfall.md',
    tag: 'Finish each phase, <b>sign it off</b>, then move on — clear and predictable, but late change is expensive.',
    code: wfCode.join('\n'),
    html: svg(
      WF.slice(0, 4).map(function (p, k) {
        var x = 30 + k * 150, y = 56 + k * 64;
        return wire('sm1-b-ca' + k, 'M ' + (x + 140) + ' ' + (y + 23) + ' L ' + (x + 182) + ' ' + (y + 23) + ' L ' + (x + 182) + ' ' + (y + 62), {});
      }).join('') +
      wire('sm1-b-ax', 'M ' + wfX(0) + ' 86 L ' + wfX(29) + ' 86', { marker: 'none' }) +
      wire('sm1-b-back', 'M ' + wfX(WF_CR) + ' ' + (wfY(3) - 2) + ' L ' + wfX(WF_CR) + ' ' + (wfY(0) + 2), { cls: 'sm1-wr' }) +
      wire('sm1-b-curve', 'M ' + WF_COST.map(function (c, k) { return (wfCx(k) + 38) + ' ' + (WF_CB - c[1] * WF_CU - 34); }).join(' L '), { cls: 'sm1-wr', marker: 'none' })) +
      /* cascade */
      WF.map(function (p, k) {
        return I('sm1-b-c' + k, 30 + k * 150, 56 + k * 64, '<b>' + p[0] + '</b><small>→ ' + p[3] + '</small>', { w: 140, h: 46, cls: 'sm1-node sm1-on ' + p[2] + ' hidden' });
      }).join('') +
      I('sm1-b-royce', 24, 300, hd('Where the name comes from') +
        li('W. W. Royce’s 1970 paper drew phases as a <b>cascade</b>. The name “waterfall” came later.') +
        li('Royce said a single pass “invites failure” and advised feedback and doing key parts twice.'), { w: 420, cls: 'card purple hidden' }) +
      /* Gantt */
      I('sm1-b-wk', 30, 70, 'week', { w: 120, cls: 'sm1-ax sm1-r hidden' }) +
      WF_TICKS.map(function (w, k) { return I('sm1-b-k' + k, wfX(w) - 15, 66, String(w), { w: 30, cls: 'sm1-ax sm1-c hidden' }); }).join('') +
      WF.map(function (p, k) {
        return I('sm1-b-l' + k, 20, wfY(k), p[0], { w: 136, h: WF_BH, cls: 'sm1-blab hidden' }) +
          I('sm1-b-b' + k, wfX(WF_S0[k]), wfY(k), '<span>' + p[1] + 'w</span>', { w: p[1] * WF_PX, h: WF_BH, cls: 'sm1-bar sm1-gbar ' + p[2] + ' hidden' }) +
          I('sm1-b-g' + k, wfX(WF_S0[k] + p[1]) - 9, wfY(k) + 6, '', { w: 18, h: 18, cls: 'sm1-gate ' + p[2] + ' hidden' });
      }).join('') +
      WF_RW.map(function (r, k) {
        return I('sm1-b-r' + k, wfX(WF_CR) + 8, wfY(k) + 3, '↺ redo ' + WF[k][3].split(' ')[0] + ' +' + r + 'w', { w: 192, cls: 'sm1-tag red hidden' });
      }).join('') +
      I('sm1-b-cr', wfX(WF_S0[3]) - 262, wfY(3) + 3, 'week ' + WF_CR + ': “add gift wrapping” →', { w: 254, cls: 'sm1-tag red hidden' }) +
      I('sm1-b-bot', 24, 336, '', { w: 752, cls: 'card gray sm1-side hidden' }) +
      /* cost of change */
      I('sm1-b-ch', 40, 52, 'Relative cost of one change, by the phase where it is found', { w: 600, cls: 'sm1-cap hidden' }) +
      I('sm1-b-cn', 120, 412, 'Illustrative ratios — real numbers vary by project, the trend holds', { w: 560, cls: 'sm1-ax sm1-c hidden' }) +
      I('sm1-b-cy', 0, 0, '<div class="sm1-cols">' + WF_COST.map(function (c, k) {
        var h = c[1] * WF_CU;
        return '<div class="sm1-col' + (k === 3 ? ' sm1-hot' : '') + '" style="left:' + wfCx(k) + 'px;top:' + (WF_CB - h) + 'px;height:' + h + 'px">' +
          '<b>' + c[1] + '×</b><small>' + c[0] + '</small></div>';
      }).join('') + '</div>', { w: 800, h: 450, cls: 'sm1-colwrap hidden' }) +
      /* strengths / weaknesses / fit */
      I('sm1-b-pro', 24, 60, hd('Strengths') + li('✓ Clear scope, budget and dates up front', 'sm1-yes') +
        li('✓ Strong documents: easy to audit and hand over', 'sm1-yes') + li('✓ Easy to see progress: which phase are we in?', 'sm1-yes'), { w: 364, cls: 'card green hidden' }) +
      I('sm1-b-con', 412, 60, hd('Weaknesses') + li('✗ Users see working software only near the end', 'sm1-no') +
        li('✗ Feedback arrives late; change is expensive', 'sm1-no') + li('✗ “90% done” for months: progress is hard to prove', 'sm1-no'), { w: 364, cls: 'card red hidden' }) +
      I('sm1-b-fit', 24, 250, hd('Waterfall often fits when…') + '<div class="row">' +
        ['requirements are stable', 'fixed-price contract', 'regulated / safety work', 'hardware or other fixed dates', 'a team that has built this before']
          .map(function (t, k) { return '<span class="chip ' + ['blue', 'purple', 'amber', 'gray', 'green'][k] + '">' + t + '</span>'; }).join('') + '</div>', { w: 752, cls: 'card blue hidden' }) +
      moral('sm1-b-moral', 0, 392, 800, 'Plan well, sign off — and know what a late change will cost'),
    steps: [
      { line: wfAt('# Waterfall', 'Each phase finishes'), say: '<b>Waterfall</b>: each phase is finished before the next one starts, like water falling down steps.', run: function (a) {
        paint(a, WF_ALL, WF_CS.join(' '));
        wires(a, WF_WIRES, WF_CA.join(' '));
      }, wait: 3400 },
      { line: wfAt('Named after', 'Royce himself'), say: 'The picture comes from a <b>1970 paper by Royce</b> — who actually warned that one single pass is risky.', run: function (a) {
        paint(a, WF_ALL, WF_CS.join(' ') + ' sm1-b-royce');
        wires(a, WF_WIRES, WF_CA.join(' '));
      }, wait: 3800 },
      { line: wfAt('# ShopCo order system', 'Requirements → Design'), say: 'ShopCo plans its new order system as a <b>' + WF_WEEKS + '-week</b> Gantt chart: one bar per phase, end to end.', run: function (a) {
        wfPlan(a, 0);
        a.text('sm1-b-bot', hd('ShopCo order system · ' + WF_WEEKS + ' weeks') + li(WF.map(function (p) { return p[0] + ' ' + p[1] + 'w'; }).join(' → ') + ' = ' + WF_WEEKS + ' weeks'));
        paint(a, WF_ALL, WF_GANTT + ' sm1-b-bot');
        wires(a, WF_WIRES, 'sm1-b-ax');
      }, wait: 3600 },
      { line: wfAt('# Gates', '- Review and sign-off', '- The signed document'), say: 'Each phase ends at a <b>gate</b>: a review and sign-off. The signed output becomes the <b>baseline</b> the next phase builds on.', run: function (a) {
        wfPlan(a, 0);
        a.text('sm1-b-bot', hd('Gates ◆ · review → sign-off → baseline') + '<div class="row">' + WF.map(function (p, k) {
          return '<span class="chip ' + p[2] + '">◆ week ' + (WF_S0[k] + p[1]) + ' · ' + p[3] + ' ✓</span>';
        }).join('') + '</div>');
        paint(a, WF_ALL, WF_GANTT + ' ' + WF_GG.join(' ') + ' sm1-b-bot');
        wires(a, WF_WIRES, 'sm1-b-ax');
        WF_GG.forEach(function (g, k) { a.later(200 + k * 260, function () { a.flash(g); }); });
      }, wait: 4000 },
      { line: wfAt('- Change after sign-off', '- A late change'), say: 'Week ' + WF_CR + ', mid-testing: “please add gift wrapping”. A <b>change request</b> reopens the spec, the design and the code.', run: function (a) {
        wfPlan(a, 0);
        a.text('sm1-b-bot', hd('Change request · CR-07') + li('Spec, design and code were all signed off — each must be reopened, re-reviewed and re-tested: +' +
          WF_RW.join('w, +') + 'w = <b>+' + WF_EXTRA + ' weeks</b>.'));
        paint(a, WF_ALL, WF_GANTT + ' ' + WF_GG.join(' ') + ' ' + WF_RWI.join(' ') + ' sm1-b-cr sm1-b-bot');
        wires(a, WF_WIRES, 'sm1-b-ax sm1-b-back');
      }, wait: 4200 },
      { line: wfAt('- The later it is found'), say: 'The later a change is found, the more it costs: in test, ShopCo’s change costs about <b>' + WF_COST[3][1] + '×</b> what it would have in requirements.', run: function (a) {
        paint(a, WF_ALL, 'sm1-b-ch sm1-b-cn sm1-b-cy');
        wires(a, WF_WIRES, 'sm1-b-curve');
      }, wait: 4200 },
      { line: wfAt('# ShopCo order system'), say: 'The plan slips from ' + WF_WEEKS + ' to <b>' + (WF_WEEKS + WF_EXTRA) + ' weeks</b> (+' + WF_SLIP + '%). Testing grows and the release moves.', run: function (a) {
        wfPlan(a, WF_EXTRA);
        a.text('sm1-b-bot', hd('New plan: ' + WF_WEEKS + ' → ' + (WF_WEEKS + WF_EXTRA) + ' weeks (+' + WF_SLIP + '%)') +
          li('Test now runs to week ' + (wfStarts(WF_EXTRA)[4]) + '; release at week ' + (WF_WEEKS + WF_EXTRA) + '. The change itself was small — finding it late made it big.'));
        paint(a, WF_ALL, WF_GANTT + ' ' + WF_GG.join(' ') + ' sm1-b-bot');
        wires(a, WF_WIRES, 'sm1-b-ax');
        a.flash('sm1-b-b3 sm1-b-b4');
      }, wait: 4000 },
      { line: wfAt('# Strengths', '✓ Clear scope', '# Weaknesses', '✗ Users see'), say: 'Strengths: <b>predictable</b> and well documented. Weaknesses: <b>late feedback</b> and costly change.', run: function (a) {
        wfPlan(a, 0);
        paint(a, WF_ALL, 'sm1-b-pro sm1-b-con');
        wires(a, WF_WIRES, '');
      }, wait: 4000 },
      { line: wfAt('# Good fit', 'Stable requirements'), say: 'Waterfall is still a good fit when requirements are <b>stable</b> and well understood — it depends on the project.', run: function (a) {
        wfPlan(a, 0);
        paint(a, WF_ALL, 'sm1-b-pro sm1-b-con sm1-b-fit sm1-b-moral');
        wires(a, WF_WIRES, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. The V-Model ======================= */
  var vmCode = [
    '# The V-Model',
    'Waterfall, bent into a V',
    'Left side, going down: define and design',
    'Bottom: write the code',
    'Right side, going up: test',
    '',
    '# Each test level mirrors a design level',
    'Requirements ↔ Acceptance test',
    'System design ↔ System test',
    'Detailed design ↔ Integration test',
    'Module design ↔ Unit test',
    '',
    '# Plan tests on the way down',
    '- Write each test plan when its design is done',
    '- Every requirement traces to its tests',
    '',
    '# Two questions',
    'Verification: did we build it right? (vs the spec)',
    'Validation: did we build the right thing? (vs real needs)',
    '',
    '# The same V in Japanese SI',
    '要件定義 youken teigi ↔ 受入テスト ukeire tesuto',
    '基本設計 kihon sekkei ↔ 総合テスト sougou tesuto',
    '詳細設計 shousai sekkei ↔ 結合テスト ketsugou tesuto',
    'プログラム設計 ↔ 単体テスト tantai tesuto',
    '製造 seizou · coding, at the bottom of the V'
  ];
  var vmAt = finder('v-model', vmCode);
  /* level: [design, kanji, reading, test, kanji, reading, tone, design example, test example] */
  var VM_TAX = 0.10, VM_PRICE = 1000, VM_GROSS = Math.round(VM_PRICE * (1 + VM_TAX));
  var VM = [
    ['Requirements', '要件定義', 'youken teigi', 'Acceptance test', '受入テスト', 'ukeire tesuto', 'blue',
      'Customers can pay by card.', 'A real user buys a mug with a test card.'],
    ['System design', '基本設計', 'kihon sekkei', 'System test', '総合テスト', 'sougou tesuto', 'purple',
      'Order page answers in under 2 s.', 'Load 200 users; every page under 2 s?'],
    ['Detailed design', '詳細設計', 'shousai sekkei', 'Integration test', '結合テスト', 'ketsugou tesuto', 'amber',
      'Cart calls the payment service.', 'Cart + payment together: order paid?'],
    ['Module design', 'プログラム設計', 'puroguramu sekkei', 'Unit test', '単体テスト', 'tantai tesuto', 'green',
      'price() adds ' + Math.round(VM_TAX * 100) + '% tax.', 'price(' + VM_PRICE + ') returns ' + VM_GROSS + '.']
  ];
  /* traceability: requirement → number of test cases */
  var VM_TR = [['REQ-1', 'pay by card', 4], ['REQ-2', 'search products', 3], ['REQ-3', 'pages under 2 s', 2], ['REQ-4', 'order e-mail', 3]];
  var VM_TC = sum(VM_TR.map(function (r) { return r[2]; }));
  var VM_COV = VM_TR.filter(function (r) { return r[2] > 0; }).length;
  if (VM.length !== 4 || VM_GROSS !== 1100 || VM_TC !== 12 || VM_COV !== 4) throw new Error('v-model: data');
  var VM_BW = 150, VM_BH = 46;
  var vmL = function (k) { return { x: 30 + k * 62, y: 56 + k * 76 }; };
  var vmR = function (k) { return { x: 620 - k * 62, y: 56 + k * 76 }; };
  var VM_BOT = { x: 325, y: 362 };
  var VM_LB = ids('sm1-c-l', 4), VM_RB = ids('sm1-c-r', 4), VM_BOX = VM_LB.concat(VM_RB, ['sm1-c-bot']);
  var VM_DW = ids('sm1-c-dw', 4), VM_UW = ids('sm1-c-uw', 4), VM_LK = ids('sm1-c-k', 4);
  var VM_ALL = VM_BOX.concat(['sm1-c-ex1', 'sm1-c-ex2', 'sm1-c-tr', 'sm1-c-val', 'sm1-c-ver', 'sm1-c-moral']);
  var VM_WIRES = VM_DW.concat(VM_UW, VM_LK);
  var VM_V = VM_BOX.join(' ');
  var vmBox = function (id, p, en, j, r, t) {
    return I(id, p.x, p.y, '<b>' + en + '</b><small>' + jp(j, r) + '</small>', { w: VM_BW, h: VM_BH, cls: 'sm1-node sm1-vbox ' + t + ' hidden' });
  };
  /* level highlight + Japanese labels + dim */
  var vmMode = function (a, on, jpOn, dim) {
    mark(a, VM_BOX, on.reduce(function (o, k) { return o.concat(k === 'b' ? ['sm1-c-bot'] : ['sm1-c-l' + k, 'sm1-c-r' + k]); }, []), 'sm1-on');
    mark(a, VM_BOX, jpOn ? VM_BOX : [], 'sm1-j');
    mark(a, VM_BOX, dim ? VM_BOX : [], 'sm1-dim');
  };
  var vmEx = function (a, t1, h1, t2, h2, c1, c2) {
    a.text('sm1-c-ex1', hd(t1) + h1); a.text('sm1-c-ex2', hd(t2) + h2);
    tone(a, 'sm1-c-ex1', c1); tone(a, 'sm1-c-ex2', c2);
  };
  var vmPair = function (k) { return li('<b>Design:</b> ' + VM[k][7]); };
  var vmTest = function (k) { return li('<b>Test:</b> ' + VM[k][8]); };
  S.push({
    level: 'core', id: 'v-model', title: 'The V-Model', pillar: 'V-Model', file: 'v-model.md',
    tag: 'Bend the waterfall into a <b>V</b>: every design level on the left gets its own test level on the right.',
    code: vmCode.join('\n'),
    html: svg(
      range(4).map(function (k) {
        var p = vmL(k), q = k < 3 ? vmL(k + 1) : null, cx = p.x + VM_BW / 2;
        var d = q ? 'M ' + (cx + 14) + ' ' + (p.y + VM_BH) + ' L ' + (q.x + VM_BW / 2 - 14) + ' ' + (q.y - 2)
          : 'M ' + (cx + 14) + ' ' + (p.y + VM_BH) + ' L ' + (VM_BOT.x + 30) + ' ' + (VM_BOT.y - 2);
        return wire('sm1-c-dw' + k, d, {});
      }).join('') +
      range(4).map(function (k) {
        var p = vmR(k), cx = p.x + VM_BW / 2, q = k < 3 ? vmR(k + 1) : null;
        var d = q ? 'M ' + (q.x + VM_BW / 2 + 14) + ' ' + q.y + ' L ' + (cx - 14) + ' ' + (p.y + VM_BH + 2)
          : 'M ' + (VM_BOT.x + VM_BW - 30) + ' ' + VM_BOT.y + ' L ' + (cx - 14) + ' ' + (p.y + VM_BH + 2);
        return wire('sm1-c-uw' + k, d, {});
      }).join('') +
      range(4).map(function (k) {
        var p = vmL(k), q = vmR(k);
        return wire('sm1-c-k' + k, 'M ' + (p.x + VM_BW + 4) + ' ' + (p.y + VM_BH / 2) + ' L ' + (q.x - 4) + ' ' + (q.y + VM_BH / 2), { cls: 'dashed sm1-wl', marker: 'none' });
      }).join('')) +
      VM.map(function (v, k) { return vmBox('sm1-c-l' + k, vmL(k), v[0], v[1], v[2], v[6]); }).join('') +
      VM.map(function (v, k) { return vmBox('sm1-c-r' + k, vmR(k), v[3], v[4], v[5], v[6]); }).join('') +
      vmBox('sm1-c-bot', VM_BOT, 'Coding', '製造', 'seizou', 'gray') +
      I('sm1-c-ex1', 12, 342, '', { w: 294, cls: 'card sm1-bc hidden' }) +
      I('sm1-c-ex2', 494, 342, '', { w: 294, cls: 'card sm1-bc hidden' }) +
      I('sm1-c-tr', 200, 92, hd('Traceability · ShopCo') + '<table class="sm1-tbl"><tr><th>req</th><th>what</th><th>tests</th></tr>' +
        VM_TR.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td><b>' + r[2] + '</b></td></tr>'; }).join('') +
        '</table>' + li(VM_COV + ' of ' + VM_TR.length + ' requirements covered · ' + VM_TC + ' test cases ✓', 'sm1-yes'), { w: 400, cls: 'card blue sm1-front hidden' }) +
      I('sm1-c-val', 230, 18, 'validation · the right thing for users?', { w: 340, cls: 'sm1-tag green hidden' }) +
      I('sm1-c-ver', 262, 174, 'verification · built to the spec?', { w: 276, cls: 'sm1-tag amber hidden' }) +
      moral('sm1-c-moral', 150, 12, 500, 'Design a level — plan its test right away'),
    steps: [
      { line: vmAt('# The V-Model', 'Waterfall, bent', 'Left side'), say: 'The <b>V-Model</b> is Waterfall bent into a V. Going down the left side, we define and design in more and more detail.', run: function (a) {
        vmMode(a, [], false, false);
        paint(a, VM_ALL, VM_LB.join(' '));
        wires(a, VM_WIRES, VM_DW.slice(0, 3).join(' '));
      }, wait: 3600 },
      { line: vmAt('Bottom:', 'Right side'), say: 'At the bottom we <b>code</b>. Then we climb the right side, <b>testing</b> bigger and bigger pieces.', run: function (a) {
        vmMode(a, [], false, false);
        paint(a, VM_ALL, VM_V);
        wires(a, VM_WIRES, VM_DW.concat(VM_UW).join(' '));
      }, wait: 3600 },
      { line: vmAt('# Each test level', 'Requirements ↔'), say: 'Each test level <b>mirrors</b> a design level. Requirements are checked by the <b>acceptance test</b>.', run: function (a) {
        vmMode(a, [0], false, false);
        vmEx(a, 'Requirements say', vmPair(0), 'Acceptance test checks', vmTest(0), 'blue', 'blue');
        paint(a, VM_ALL, VM_V + ' sm1-c-ex1 sm1-c-ex2');
        wires(a, VM_WIRES, VM_DW.concat(VM_UW).join(' ') + ' sm1-c-k0');
      }, wait: 3800 },
      { line: vmAt('System design ↔'), say: 'The <b>system design</b> (performance, screens, interfaces) is checked by the <b>system test</b>.', run: function (a) {
        vmMode(a, [1], false, false);
        vmEx(a, 'System design says', vmPair(1), 'System test checks', vmTest(1), 'purple', 'purple');
        paint(a, VM_ALL, VM_V + ' sm1-c-ex1 sm1-c-ex2');
        wires(a, VM_WIRES, VM_DW.concat(VM_UW).join(' ') + ' sm1-c-k0 sm1-c-k1');
      }, wait: 3800 },
      { line: vmAt('Detailed design ↔', 'Module design ↔'), say: 'Detailed design ↔ <b>integration test</b> (do parts work together?); module design ↔ <b>unit test</b> (does one piece work?).', run: function (a) {
        vmMode(a, [2, 3], false, false);
        vmEx(a, 'Integration', vmPair(2) + vmTest(2), 'Unit', vmPair(3) + vmTest(3), 'amber', 'green');
        paint(a, VM_ALL, VM_V + ' sm1-c-ex1 sm1-c-ex2');
        wires(a, VM_WIRES, VM_DW.concat(VM_UW, VM_LK).join(' '));
      }, wait: 4200 },
      { line: vmAt('# Plan tests', '- Write each test plan'), say: 'Key idea: write each <b>test plan</b> on the way down, as soon as its design is done — not after coding.', run: function (a) {
        vmMode(a, [], false, false);
        vmEx(a, 'On the way down', li('Requirements done → write the acceptance test plan.') + li('Design done → write the system test plan.'),
          'Why early?', li('Writing a test finds vague or missing design.') + li('Testers are ready when the code arrives.'), 'blue', 'green');
        paint(a, VM_ALL, VM_V + ' sm1-c-ex1 sm1-c-ex2');
        wires(a, VM_WIRES, VM_DW.concat(VM_UW, VM_LK).join(' '));
        range(4).forEach(function (k) { a.later(k * 420, function () { a.send('sm1-c-l' + k, 'sm1-c-r' + k, 'test plan'); }); });
      }, wait: 4400 },
      { line: vmAt('- Every requirement traces'), say: '<b>Traceability</b>: every requirement links to the tests that prove it, so nothing is forgotten.', run: function (a) {
        vmMode(a, [], false, true);
        paint(a, VM_ALL, VM_V + ' sm1-c-tr');
        wires(a, VM_WIRES, '');
      }, wait: 4000 },
      { line: vmAt('# Two questions', 'Verification:', 'Validation:'), say: '<b>Verification</b>: did we build it right (to the spec)? <b>Validation</b>: did we build the right thing for real users?', run: function (a) {
        vmMode(a, [0], false, false);
        vmEx(a, 'Verification', li('Each level against its own design.') + li('“Does price() follow the spec?”'),
          'Validation', li('The product against real needs.') + li('“Can customers actually buy a mug?”'), 'amber', 'green');
        paint(a, VM_ALL, VM_V + ' sm1-c-ex1 sm1-c-ex2 sm1-c-val sm1-c-ver');
        wires(a, VM_WIRES, VM_DW.concat(VM_UW, VM_LK).join(' '));
      }, wait: 4200 },
      { line: vmAt('# The same V in Japanese SI', '要件定義', '基本設計', '詳細設計', 'プログラム設計', '製造 seizou'), say: 'Japanese SI projects use the same V. The names appear in every plan and contract — and pairings vary a little by company.', run: function (a) {
        vmMode(a, [], true, false);
        vmEx(a, 'Japanese SI', li(jp('受入テスト', 'ukeire tesuto', 'by the client')) + li('pass → ' + jp('検収', 'kenshuu', 'sign-off')),
          'Limits of the V', li('Still one pass: users see it late.') + li('Best when requirements are stable.'), 'blue', 'red');
        paint(a, VM_ALL, VM_V + ' sm1-c-ex1 sm1-c-ex2 sm1-c-moral');
        wires(a, VM_WIRES, VM_DW.concat(VM_UW, VM_LK).join(' '));
      }, wait: 4400 }
    ]
  });

  /* ======================= 4. Iterative & incremental development ======================= */
  var itCode = [
    '# Two ideas that work together',
    'Iterative: build, get feedback, improve, repeat',
    'Incremental: deliver the system slice by slice',
    '',
    '# Two ways to grow a product',
    'Incremental: finish one slice at a time',
    'Iterative: a rough version of everything, then refine',
    'Most teams combine both',
    '',
    '# ShopCo: 4 iterations of 4 weeks',
    'Each iteration: plan → design → build → test',
    'Each ends with working software users can try',
    '',
    '# Feedback steers the next iteration',
    '- Users try it and say what is wrong or missing',
    '- The team changes the plan, not just the code',
    '',
    '# Value arrives early',
    '- One big release: no value until week 16',
    '- Increments: value from week 4',
    '',
    '# Roots',
    'Spiral model (Boehm, 1986) · Unified Process (1990s)',
    '→ Agile (2001) builds on these ideas',
    '',
    '# Trade-offs',
    '✓ Early feedback, early value, risks found sooner',
    '✗ Needs users who give time, and a design that can grow'
  ];
  var itAt = finder('iterative-incremental', itCode);
  /* features: [name, value points, tone] */
  var IT_F = [['Catalog', 30, 'blue'], ['Cart', 30, 'purple'], ['Payment', 25, 'amber'], ['Tracking', 15, 'green']];
  var IT_N = 4, IT_LEN = 4, IT_WEEKS = IT_N * IT_LEN;
  var IT_CUM = []; IT_F.reduce(function (s, f) { var v = s + f[1]; IT_CUM.push(v); return v; }, 0);
  if (sum(IT_F.map(function (f) { return f[1]; })) !== 100 || IT_WEEKS !== 16 || IT_CUM.join() !== '30,60,85,100') throw new Error('iterative-incremental: data');
  var IT_ST = ['not started', 'rough sketch', 'works, basic', 'finished'];
  var IT_TI = ids('sm1-d-a', 4), IT_TJ = ids('sm1-d-b', 4);
  /* grid state after n iterations: incremental (one slice finished per iteration) vs iterative (everything improves) */
  var itGrid = function (a, n) {
    IT_F.forEach(function (f, k) {
      var si = k < n ? 3 : 0, sj = Math.min(n, 3);
      [['sm1-d-a' + k, si], ['sm1-d-b' + k, sj]].forEach(function (p) {
        a.rm(p[0], 'sm1-s0 sm1-s1 sm1-s2 sm1-s3'); a.add(p[0], 'sm1-s' + p[1]);
        a.text(p[0], '<b>' + f[0] + '</b><small>' + IT_ST[p[1]] + '</small>');
      });
    });
    a.text('sm1-d-gn', 'after iteration ' + n + ' of ' + IT_N);
  };
  var IT_CW = 172, IT_CX = function (k) { return 30 + k * 188; };
  var IT_CARDS = ids('sm1-d-c', 4), IT_REL = ids('sm1-d-r', 4), IT_WK = ids('sm1-d-w', 5);
  /* value chart geometry */
  var IT_X0 = 120, IT_PX = 34, IT_Y0 = 362, IT_PY = 2.5;
  var itX = function (w) { return IT_X0 + w * IT_PX; };
  var itY = function (v) { return IT_Y0 - v * IT_PY; };
  var IT_INC = 'M ' + itX(0) + ' ' + itY(0) + IT_CUM.map(function (v, k) { return ' H ' + itX((k + 1) * IT_LEN) + ' V ' + itY(v); }).join('');
  var IT_BIG = 'M ' + itX(0) + ' ' + (itY(0) - 3) + ' H ' + (itX(IT_WEEKS) + 4) + ' V ' + itY(100);
  var IT_VL = ids('sm1-d-v', 4), IT_VX = ids('sm1-d-x', 5);
  var IT_ROOTS = [['1970', 'Royce', 'phases in order — plus advice to iterate', 'gray'], ['1986', 'Spiral model', 'Boehm: loop, tackle the biggest risk first', 'purple'],
    ['1990s', 'Unified Process', 'phases with iterations inside', 'blue'], ['2001', 'Agile Manifesto', 'short iterations, working software', 'green']];
  var IT_RT = ids('sm1-d-t', 4);
  var IT_ALL = IT_TI.concat(IT_TJ, IT_CARDS, IT_REL, IT_WK, IT_VL, IT_VX, IT_RT, ['sm1-d-def1', 'sm1-d-def2', 'sm1-d-gh1', 'sm1-d-gh2', 'sm1-d-gn', 'sm1-d-both',
    'sm1-d-fig', 'sm1-d-bub', 'sm1-d-fx', 'sm1-d-plan', 'sm1-d-vh', 'sm1-d-lg1', 'sm1-d-lg2', 'sm1-d-call', 'sm1-d-pro', 'sm1-d-con', 'sm1-d-rn', 'sm1-d-moral']);
  var IT_WIRES = ['sm1-d-tl', 'sm1-d-vax', 'sm1-d-vay', 'sm1-d-vinc', 'sm1-d-vbig', 'sm1-d-rl'];
  var IT_GRID = IT_TI.concat(IT_TJ).join(' ') + ' sm1-d-gh1 sm1-d-gh2 sm1-d-gn';
  var IT_TIME = IT_CARDS.concat(IT_WK).join(' ');
  var IT_CHART = IT_VL.concat(IT_VX).join(' ') + ' sm1-d-vh sm1-d-lg1 sm1-d-lg2 sm1-d-call';
  var tile = function (id, x, y, t) { return I(id, x, y, '', { w: 140, h: 84, cls: 'sm1-tile ' + t + ' hidden' }); };
  S.push({
    level: 'core', id: 'iterative-incremental', title: 'Iterative & Incremental Development', pillar: 'Iterative', file: 'iterations.md',
    tag: 'Deliver in <b>slices</b>, learn from each one, and improve as you go — the roots of Agile.',
    code: itCode.join('\n'),
    html: svg(
      wire('sm1-d-tl', 'M 30 206 L ' + (IT_CX(3) + IT_CW + 4) + ' 206', { marker: 'none' }) +
      wire('sm1-d-vax', 'M ' + itX(0) + ' ' + itY(0) + ' L ' + (itX(IT_WEEKS) + 30) + ' ' + itY(0), { marker: 'none' }) +
      wire('sm1-d-vay', 'M ' + itX(0) + ' ' + itY(0) + ' L ' + itX(0) + ' ' + (itY(100) - 20), { marker: 'none' }) +
      wire('sm1-d-vbig', IT_BIG, { cls: 'sm1-wr sm1-thick', marker: 'none' }) +
      wire('sm1-d-vinc', IT_INC, { cls: 'sm1-wg sm1-thick', marker: 'none' }) +
      wire('sm1-d-rl', 'M 40 140 L 770 140', { marker: 'none' })) +
      /* definitions */
      I('sm1-d-def1', 30, 90, hd('Iterative ↻') + li('Repeat the cycle: build → show → learn → improve.') +
        li('Each pass makes the product <b>better</b>.') + '<div class="row">' +
        ['v1 · sketch', 'v2 · basic', 'v3 · polished'].map(function (t, k) { return (k ? '<i class="sm1-arr">→</i>' : '') + '<span class="chip purple">' + t + '</span>'; }).join('') + '</div>',
        { w: 350, cls: 'card purple hidden' }) +
      I('sm1-d-def2', 420, 90, hd('Incremental ▤') + li('Split the system into slices; deliver one slice at a time.') +
        li('Each slice makes the product <b>bigger</b>.') + '<div class="row">' +
        ['▤', '▤▤', '▤▤▤'].map(function (t, k) { return (k ? '<i class="sm1-arr">→</i>' : '') + '<span class="chip blue">' + t + ' ' + (k + 1) + ' slice' + (k ? 's' : '') + '</span>'; }).join('') + '</div>',
        { w: 350, cls: 'card blue hidden' }) +
      /* the two grids */
      I('sm1-d-gh1', 60, 62, 'Incremental · one slice at a time', { w: 300, cls: 'sm1-cap sm1-c hidden' }) +
      I('sm1-d-gh2', 440, 62, 'Iterative · everything, then refine', { w: 300, cls: 'sm1-cap sm1-c hidden' }) +
      IT_F.map(function (f, k) {
        var dx = (k % 2) * 150, dy = Math.floor(k / 2) * 94;
        return tile('sm1-d-a' + k, 60 + dx, 96 + dy, f[2]) + tile('sm1-d-b' + k, 440 + dx, 96 + dy, f[2]);
      }).join('') +
      I('sm1-d-gn', 250, 296, '', { w: 300, cls: 'sm1-tag gray hidden' }) +
      I('sm1-d-both', 90, 344, 'Most teams combine both: each iteration adds a slice <b>and</b> improves earlier ones', { w: 620, cls: 'sm1-tag purple hidden' }) +
      /* iterations on a timeline */
      range(4).map(function (k) {
        return I('sm1-d-c' + k, IT_CX(k), 60, hd('Iteration ' + (k + 1)) + '<div class="sm1-mini">' +
          ['plan', 'design', 'build', 'test'].map(function (s, j) { return '<span class="chip ' + ['purple', 'amber', 'green', 'red'][j] + '">' + s + '</span>'; }).join('') +
          '<b>↻</b></div>', { w: IT_CW, h: 130, cls: 'card gray hidden' }) +
          I('sm1-d-r' + k, IT_CX(k) + 6, 234, '▲ v0.' + (k + 1) + ' · ' + IT_F[k][0], { w: IT_CW - 12, cls: 'sm1-tag green hidden' });
      }).join('') +
      range(5).map(function (k) { return I('sm1-d-w' + k, (k < 4 ? IT_CX(k) : IT_CX(3) + IT_CW) - 22, 210, 'wk ' + k * IT_LEN, { w: 44, cls: 'sm1-ax sm1-c hidden' }); }).join('') +
      I('sm1-d-fx', IT_CX(1) + 10, 158, '+ easier search', { w: IT_CW - 20, cls: 'sm1-tag amber hidden' }) +
      I('sm1-d-fig', 50, 316, FIG + '<b>Mei</b><small>customer</small>', { w: 64, cls: 'sm1-fig blue hidden' }) +
      I('sm1-d-bub', 130, 336, '“I can’t find the search box!”', { w: 260, cls: 'sm1-bub blue hidden' }) +
      I('sm1-d-plan', 420, 320, hd('Plan for iteration 2 (updated)') + li('+ easier search (from feedback)') + li('Cart as planned · Payment moves to iteration 3'), { w: 360, cls: 'card amber hidden' }) +
      /* value chart */
      I('sm1-d-vh', 120, 46, 'ShopCo · share of planned value in users’ hands', { w: 560, cls: 'sm1-cap hidden' }) +
      IT_CUM.map(function (v, k) { return I('sm1-d-v' + k, itX((k + 1) * IT_LEN) - 64, itY(v) - 13, v + '%', { w: 52, cls: 'sm1-tag green hidden' }); }).join('') +
      range(5).map(function (k) { return I('sm1-d-x' + k, itX(k * IT_LEN) - 25, IT_Y0 + 8, 'wk ' + k * IT_LEN, { w: 50, cls: 'sm1-ax sm1-c hidden' }); }).join('') +
      I('sm1-d-lg1', 150, 80, '— increments (a slice every 4 weeks)', { w: 300, cls: 'sm1-tag green hidden' }) +
      I('sm1-d-lg2', 150, 112, '— one big release at week ' + IT_WEEKS, { w: 300, cls: 'sm1-tag red hidden' }) +
      I('sm1-d-call', 480, 300, 'week 8: ' + IT_CUM[1] + '% vs 0%', { w: 190, cls: 'sm1-tag amber hidden' }) +
      /* roots */
      IT_ROOTS.map(function (r, k) {
        return I('sm1-d-t' + k, 30 + k * 188, 160, '<div class="sm1-yr">' + r[0] + '</div>' + hd(r[1]) + li(r[2]), { w: 172, cls: 'card ' + r[3] + ' sm1-root hidden' });
      }).join('') +
      I('sm1-d-rn', 130, 330, 'The same stages as Waterfall — run in short loops, with feedback between them', { w: 540, cls: 'sm1-tag purple hidden' }) +
      I('sm1-d-pro', 24, 70, hd('Strengths') + li('✓ Users give feedback early and often', 'sm1-yes') + li('✓ Value arrives from the first slice', 'sm1-yes') +
        li('✓ Risks show up early, while cheap to fix', 'sm1-yes'), { w: 364, cls: 'card green hidden' }) +
      I('sm1-d-con', 412, 70, hd('Watch out') + li('✗ Users must give time every iteration', 'sm1-no') + li('✗ The design must allow growth (or rework piles up)', 'sm1-no') +
        li('✗ Fixed scope + fixed price is harder to promise', 'sm1-no'), { w: 364, cls: 'card red hidden' }) +
      moral('sm1-d-moral', 0, 270, 800, 'Small slices, real feedback, steady improvement'),
    steps: [
      { line: itAt('# Two ideas', 'Iterative: build', 'Incremental: deliver'), say: 'Two ideas: <b>iterative</b> (repeat and improve) and <b>incremental</b> (deliver in slices). They are different — and work well together.', run: function (a) {
        paint(a, IT_ALL, 'sm1-d-def1 sm1-d-def2');
        wires(a, IT_WIRES, '');
      }, wait: 3800 },
      { line: itAt('# Two ways to grow', 'Incremental: finish', 'Iterative: a rough'), say: 'ShopCo after iteration 1: <b>incremental</b> has one finished slice; <b>iterative</b> has a rough version of everything.', run: function (a) {
        itGrid(a, 1);
        paint(a, IT_ALL, IT_GRID);
        wires(a, IT_WIRES, '');
      }, wait: 4000 },
      { line: itAt('Most teams combine'), say: 'After iteration 2: two finished slices on the left, everything “works, basic” on the right. Most teams <b>combine both</b>.', run: function (a) {
        itGrid(a, 2);
        paint(a, IT_ALL, IT_GRID + ' sm1-d-both');
        wires(a, IT_WIRES, '');
        IT_TI.concat(IT_TJ).forEach(function (t) { a.flash(t); });
      }, wait: 4200 },
      { line: itAt('# ShopCo: 4 iterations', 'Each iteration:'), say: 'ShopCo plans <b>' + IT_N + ' iterations of ' + IT_LEN + ' weeks</b>. Every iteration runs all the stages: plan, design, build, test.', run: function (a) {
        paint(a, IT_ALL, IT_TIME);
        wires(a, IT_WIRES, 'sm1-d-tl');
      }, wait: 3800 },
      { line: itAt('Each ends with working'), say: 'Each iteration ends with <b>working software</b>: v0.1 has the catalog, v0.2 adds the cart, and so on.', run: function (a) {
        paint(a, IT_ALL, IT_TIME + ' ' + IT_REL.join(' '));
        wires(a, IT_WIRES, 'sm1-d-tl');
        IT_REL.forEach(function (r, k) { a.later(k * 300, function () { a.flash(r); }); });
      }, wait: 3800 },
      { line: itAt('# Feedback steers', '- Users try it', '- The team changes'), say: 'Users try v0.1 and find search hard. The team <b>changes the plan</b>: iteration 2 now includes easier search.', run: function (a) {
        paint(a, IT_ALL, IT_TIME + ' ' + IT_REL.join(' ') + ' sm1-d-fig sm1-d-bub sm1-d-fx sm1-d-plan');
        wires(a, IT_WIRES, 'sm1-d-tl');
        a.send('sm1-d-bub', 'sm1-d-fx', 'feedback');
      }, wait: 4200 },
      { line: itAt('# Value arrives', '- One big release', '- Increments'), say: 'With increments, ' + IT_CUM[0] + '% of the value is in users’ hands by week ' + IT_LEN + ' and ' + IT_CUM[1] + '% by week 8. One big release gives nothing until week ' + IT_WEEKS + '.', run: function (a) {
        paint(a, IT_ALL, IT_CHART);
        wires(a, IT_WIRES, 'sm1-d-vax sm1-d-vay sm1-d-vinc sm1-d-vbig');
      }, wait: 4400 },
      { line: itAt('# Roots', 'Spiral model', '→ Agile'), say: 'These ideas are old: the <b>Spiral</b> model (1986) and the <b>Unified Process</b> (1990s) iterate — and Agile (2001) builds on them.', run: function (a) {
        paint(a, IT_ALL, IT_RT.join(' ') + ' sm1-d-rn');
        wires(a, IT_WIRES, 'sm1-d-rl');
      }, wait: 4000 },
      { line: itAt('# Trade-offs', '✓ Early feedback', '✗ Needs users'), say: 'Strengths: early feedback, early value. But it needs <b>users who give time</b> and a design that can grow.', run: function (a) {
        paint(a, IT_ALL, 'sm1-d-pro sm1-d-con sm1-d-moral');
        wires(a, IT_WIRES, '');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'what-is-sdlc': {
      facts: [
        ['SDLC', 'Software Development Life Cycle: the stages from idea to retirement — plan, requirements, design, build, test, deploy and maintain'],
        ['Methodology', 'a way of running those stages: their order, how long each loop is, who decides, and what is written down'],
        ['Deliverable', 'the output of a stage (plan, spec, design, code, test report) that the next stage works from'],
        ['Person-week', 'one person working one week; a common unit for effort and cost estimates'],
        ['Maintenance', 'bug fixes, updates and new features after release; over a long-lived system it is often the largest share of cost']
      ],
      pitfalls: [
        'Thinking the project ends at release — budget for running and maintaining it.',
        'Skipping requirements because “everyone knows what we need”.',
        'Treating a methodology as a religion: the stages happen in every method, only the rhythm changes.',
        'Producing documents nobody reads — each output should help the next stage.'
      ],
      uses: [
        'Explaining to a client where a project is and what comes next.',
        'Building a first estimate: effort per stage, then add risk.',
        'Spotting a gap: e.g. no one owns testing or maintenance.'
      ],
      interview: [
        { q: 'What is an SDLC?', a: 'The set of stages software goes through — plan, requirements, design, build, test, deploy and maintain. A methodology such as Waterfall or Scrum decides how those stages are ordered and repeated.' },
        { q: 'Why is maintenance important when planning?', a: 'Software lives for years. Fixes, updates and new features after release often cost more than the first build, so design, code quality and documents should make change easy.' }
      ]
    },

    'waterfall': {
      facts: [
        ['Waterfall', 'a sequential life cycle: each phase is completed and signed off before the next starts'],
        ['Royce (1970)', '“Managing the Development of Large Software Systems” drew the cascade — and recommended feedback loops and building a pilot first'],
        ['Phase gate', 'a review at the end of a phase; passing it means the output is approved'],
        ['Baseline', 'an approved version of a document; later changes go through change control'],
        ['Change request (CR)', 'a formal request to change a baselined scope, with impact on cost and schedule']
      ],
      pitfalls: [
        'Assuming requirements will not change in a long project.',
        'Reporting “90% done” for months without working software to show.',
        'Squeezing testing when earlier phases run late.',
        'Using gates as paperwork only, without a real review.'
      ],
      uses: [
        'Regulated or safety-related systems that need strong documentation.',
        'Projects with fixed, well-understood requirements and a fixed-price contract.',
        'Work tied to hardware, laws or fixed external dates.'
      ],
      interview: [
        { q: 'When would you choose Waterfall?', a: 'When requirements are stable and well understood, documentation and audit matter, and the contract fixes scope and price — for example a regulated system or a replacement with known behaviour.' },
        { q: 'Why does a late change cost more?', a: 'Because it reopens every signed-off output before it: the spec, design, code and tests must all be changed, reviewed and re-tested, and the schedule shifts.' }
      ]
    },

    'v-model': {
      facts: [
        ['V-Model', 'a sequential model where each design level on the left is paired with a test level on the right'],
        ['Levels', 'unit → integration → system → acceptance test, mirroring module design → detailed design → system design → requirements'],
        ['Verification', 'checking a product against its specification: “did we build it right?”'],
        ['Validation', 'checking it against real user needs: “did we build the right thing?”'],
        ['Traceability', 'links from each requirement to the design and test cases that cover it']
      ],
      pitfalls: [
        'Writing test plans only after coding — the V’s main benefit is lost.',
        'Requirements that cannot be tested (“fast”, “easy to use”) — make them measurable.',
        'Treating passed tests as proof users are happy; validation needs real users.',
        'Expecting the V to handle frequent changes — it is still one pass.'
      ],
      uses: [
        'Embedded, automotive, medical and other safety work where every requirement must be tested.',
        'Japanese SI projects: 要件定義 / 基本設計 / 詳細設計 paired with 受入 / 総合 / 結合 / 単体 テスト.',
        'Any project needing a clear requirement-to-test matrix for audit.'
      ],
      interview: [
        { q: 'What is the difference between verification and validation?', a: 'Verification checks we built it right, against the spec — reviews, unit and system tests. Validation checks we built the right thing, against real needs — usually acceptance testing with users.' },
        { q: 'Which test level checks the system design?', a: 'The system test: the whole system tested end to end against the system design, including non-functional needs such as performance.' }
      ]
    },

    'iterative-incremental': {
      facts: [
        ['Iterative', 'repeat the development cycle, improving the product each time based on feedback'],
        ['Incremental', 'build and deliver the system in slices of usable functionality'],
        ['Iteration', 'a fixed time-box (often 1–4 weeks) that ends with working, tested software'],
        ['Spiral model', 'Boehm (1986): repeated loops, each starting with the biggest risk'],
        ['Unified Process', 'a 1990s process with four phases, each made of iterations; a forerunner of Agile']
      ],
      pitfalls: [
        'Calling “mini-waterfalls” iterations when nobody gives feedback between them.',
        'Slicing by layer (database first, UI last) instead of usable features.',
        'Never refactoring, so each increment is harder to add.',
        'Treating the first plan as fixed — the point is to learn and adjust.'
      ],
      uses: [
        'New products where users’ needs are not yet clear.',
        'Releasing a minimum usable version early, then growing it.',
        'Reducing risk: build the riskiest part (e.g. payment integration) in an early iteration.'
      ],
      interview: [
        { q: 'What is the difference between iterative and incremental?', a: 'Incremental adds slices of functionality one at a time; iterative revisits and improves the whole product in repeated cycles. Most modern teams do both.' },
        { q: 'Why deliver in increments?', a: 'Users get value earlier, feedback arrives while change is still cheap, and risks show up early instead of at the end.' }
      ]
    }
  });
})();
