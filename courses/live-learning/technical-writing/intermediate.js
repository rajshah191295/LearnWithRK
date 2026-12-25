/* Technical Writing track: Intermediate lessons (level 'mid'): step-by-step instructions, scannable pages,
 * code examples that work, release notes.
 * Stage is 800 x 450 px. NOTES panel; steps find note lines by key with `N.at('key', ...)` (throws if missing).
 * Steps build on each other; the player replays them on a jump, so deep links match playback.
 * Every class and id starts with tw- (CSS: intermediate.css + the shared toolkit in core.css).
 * All people, companies, products and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = keys.indexOf(arguments[k]);
          if (hit < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var who = function (id, x, y, name, role, t) {
    return I(id, x, y, '<i class="tw-av">' + name.charAt(0) + '</i><b>' + name + '</b><small>' + role + '</small>', { w: 100, cls: 'tw-who ' + t + ' hidden' });
  };
  var mark = function (a, id, m) { a.rm(id, 'tw-ok tw-bad'); if (m) a.add(id, 'tw-' + m); };
  var fmt = function (t, v) { return t.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };
  var meter = function (id, label, t) {
    return '<div class="tw-mrow"><span>' + label + '</span><div class="tw-bar"><i class="tw-fill ' + t + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
  };
  var fill = function (a, id, pct, val) { a.css(id + '-f', 'width', pct + '%'); a.set(id + '-v', val); };

  var S = [];

  /* ======================= 1. Step-by-Step Instructions ======================= */
  var PR = notes('procedures', [
    ['h', '# Step-by-Step Instructions'],
    ['l1', 'People read steps while doing the task'],
    ['', ''],
    ['h2', '# The paragraph trap'],
    ['p1', '- Several actions hidden in one sentence'],
    ['p2', '- The prerequisite comes too late'],
    ['', ''],
    ['h3', '# Rules for steps'],
    ['r1', '- Prerequisites before step 1'],
    ['r2', '- One action per step, verb first'],
    ['r3', '- Condition before the action: “If…, …”'],
    ['r4', '- Say what the reader should see'],
    ['', ''],
    ['h4', '# Test it'],
    ['t1', '- Watch someone follow it; do not help'],
    ['t2', '- Count who finishes without asking']
  ]);
  /* fictional hallway test: 8 colleagues per version */
  var PR_N = 8, PR_DONE = [4, 7];
  var prPct = PR_DONE.map(function (d) { return Math.round(d / PR_N * 100); });
  if (prPct[0] !== 50 || prPct[1] !== 88) throw new Error('procedures: data drifted');
  var PR_X = [440, 515, 590, 665, 740];
  var prSt = PR_X.map(function (x, k) { return I('tw-pr-s' + k, x - 15, 60, String(k + 1), { cls: 'tw-pr-st' }); }).join('');
  var PR_PARA = 'Download Tsuki VPN and install it, then sign in, but you will need your access token from the IT portal first, and pick the Tokyo server unless you work overseas.';
  var PR_MARK = '<mark class="tw-wd">Download Tsuki VPN</mark> and <mark class="tw-wd">install it</mark>, then <mark class="tw-wd">sign in</mark>, but <mark class="tw-pv">you will need your access token from the IT portal first</mark>, and <mark class="tw-wd">pick the Tokyo server</mark> unless you work overseas.';
  var PR_ROWS = [
    ['tw-pr-r0', 'tw-hi', '<b>Before you start:</b> get your access token from the IT portal.'],
    ['tw-pr-r1', '', '1. Download the Tsuki VPN installer.'],
    ['tw-pr-r2', '', '2. Run the installer and follow the prompts.'],
    ['tw-pr-r3', '', '3. Open Tsuki VPN and paste your access token.'],
    ['tw-pr-x3', 'tw-res', '→ You see “Signed in”.'],
    ['tw-pr-r4', '', '4. If you work in Japan, choose <b>Tokyo</b>. Otherwise, choose the nearest region.'],
    ['tw-pr-r5', '', '5. Click <b>Connect</b>.'],
    ['tw-pr-x5', 'tw-res', '→ The shield icon turns green.']
  ];
  var prNao = function (a, k) { a.move('tw-pr-nao', PR_X[k] - 50, 100); };
  var prRow = function (a, ids) { a.rm(ids, 'tw-off'); };
  S.push({
    level: 'mid', id: 'procedures', title: 'Step-by-Step Instructions', pillar: 'Procedures', file: 'procedures.md',
    tag: 'Prerequisites first, <b>one action per step</b>, conditions before actions, and the result the reader should see.',
    code: PR.code,
    html:
      I('tw-pr-para', 14, 18, '<div class="hd">Setting up the VPN</div><div class="tw-txt" id="tw-pr-pb">' + PR_PARA + '</div>', { w: 380, cls: 'card red tw-doc hidden' }) +
      I('tw-pr-steps', 14, 18, '<div class="hd">Set up Tsuki VPN</div>' + PR_ROWS.map(function (r) {
        return '<div class="tw-ln tw-off ' + r[1] + '" id="' + r[0] + '">' + r[2] + '</div>';
      }).join(''), { w: 380, cls: 'card green tw-doc tw-pr hidden' }) +
      I('tw-pr-track', 440, 74, '', { w: 300, cls: 'tw-pr-track' }) + prSt +
      I('tw-pr-lbl', 420, 26, 'Nao’s progress, step by step', { w: 340, cls: 'tw-sub' }) +
      who('tw-pr-nao', PR_X[0] - 50, 100, 'Nao', 'new hire', 'blue') +
      I('tw-pr-bub', 420, 196, '', { w: 360, cls: 'tw-bub red hidden' }) +
      I('tw-pr-test', 420, 262, '<div class="hd">hallway test · 8 colleagues</div>' + meter('tw-pr-m0', 'paragraph', 'red') + meter('tw-pr-m1', 'steps', 'green'),
        { w: 360, cls: 'card gray hidden' }) +
      moral('tw-pr-moral', 'Prerequisites first, then one action per step'),
    steps: [
      { line: PR.at('h', 'l1'), say: 'Nao sets up the company VPN. She reads a line, does it, then looks back for the next one. Here are the instructions as <b>one paragraph</b>.', run: function (a) {
        a.show('tw-pr-para tw-pr-nao');
      }, wait: 4000 },
      { line: PR.at('h2', 'p1'), say: 'One sentence hides <b>four actions</b>. Each time Nao looks back, she has to search for where she was.', run: function (a) {
        a.text('tw-pr-pb', PR_MARK);
      }, wait: 3600 },
      { line: PR.at('p2'), say: 'Worse, the <b>prerequisite comes too late</b>. At sign-in Nao learns she needed a token first, and has to stop and go and get one.', run: function (a) {
        prNao(a, 2); tone(a, 'tw-pr-s0 tw-pr-s1', 'green'); tone(a, 'tw-pr-s2', 'red'); mark(a, 'tw-pr-nao', 'bad');
        a.later(600, function () { a.show('tw-pr-bub'); a.set('tw-pr-bub', '“A token? From where? I have to stop here.”'); });
      }, wait: 4000 },
      { line: PR.at('h3', 'r1'), say: 'Rewrite it. What the reader needs goes <b>before step 1</b>, so they can gather everything first.', run: function (a) {
        a.hide('tw-pr-para tw-pr-bub'); a.show('tw-pr-steps'); prRow(a, 'tw-pr-r0');
        prNao(a, 0); tone(a, 'tw-pr-s0 tw-pr-s1 tw-pr-s2', null); mark(a, 'tw-pr-nao', null);
      }, wait: 3600 },
      { line: PR.at('r2'), say: 'Then <b>one action per step</b>, starting with the verb: Download, Run, Open, Click.', run: function (a) {
        prRow(a, 'tw-pr-r1 tw-pr-r2 tw-pr-r3 tw-pr-r5'); a.flash('tw-pr-r1 tw-pr-r2 tw-pr-r3 tw-pr-r5');
      }, wait: 3600 },
      { line: PR.at('r3'), say: 'Put the <b>condition first</b>: “If you work in Japan, choose Tokyo.” Readers can skip what is not for them.', run: function (a) {
        prRow(a, 'tw-pr-r4'); a.add('tw-pr-r4', 'tw-hi'); a.rm('tw-pr-r0', 'tw-hi');
      }, wait: 3600 },
      { line: PR.at('r4'), say: 'After key steps, say <b>what they should see</b>. Nao can check she is on track, and walks through all five steps.', run: function (a) {
        a.rm('tw-pr-r4', 'tw-hi'); prRow(a, 'tw-pr-x3 tw-pr-x5');
        PR_X.forEach(function (x, k) { a.later(300 * k, function () { prNao(a, k); tone(a, 'tw-pr-s' + k, 'green'); }); });
        a.later(1500, function () { mark(a, 'tw-pr-nao', 'ok'); });
      }, wait: 4000 },
      { line: PR.at('h4', 't1', 't2'), say: 'In a hallway test with ' + PR_N + ' colleagues, <b>' + PR_DONE[0] + '</b> finished with the paragraph and <b>' + PR_DONE[1] + '</b> with the steps (' + prPct[0] + '% → ' + prPct[1] + '%).', run: function (a) {
        a.show('tw-pr-test');
        fill(a, 'tw-pr-m0', prPct[0], PR_DONE[0] + '/' + PR_N); fill(a, 'tw-pr-m1', prPct[1], PR_DONE[1] + '/' + PR_N);
      }, wait: 4200 },
      { say: '<b>Prerequisites first</b>, then one action per step.', run: function (a) {
        a.show('tw-pr-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 2. Scannable Pages ======================= */
  var SP = notes('scannable-pages', [
    ['h', '# Scannable Pages'],
    ['l1', 'Most readers scan before they read'],
    ['', ''],
    ['h2', '# The wall of text'],
    ['w1', '- Eyes catch the first words of lines'],
    ['w2', '- The answer hides in paragraph three'],
    ['', ''],
    ['h3', '# Make it scannable'],
    ['m1', '- Headings that say what is below'],
    ['m2', '- Key words at the start of each line'],
    ['m3', '- Lists for steps, tables for comparing'],
    ['m4', '- Short paragraphs; bold used rarely'],
    ['', ''],
    ['h4', '# Measure it'],
    ['t1', '- Ask a real question and time the search']
  ]);
  /* fictional test: seconds to find the answer */
  var SP_T = [52, 9];
  var SP_CUT = Math.round((SP_T[0] - SP_T[1]) / SP_T[0] * 100);
  if (SP_CUT !== 83) throw new Error('scannable-pages: data drifted');
  /* the wall: 3 paragraphs x 4 rows of grey bars (widths in px); the answer is paragraph 3, row 2, bar 2 */
  var SP_W = [[90, 60, 100, 60], [110, 70, 50, 80], [60, 90, 80, 70], [100, 90, 70], [130, 70]];
  var spWall = [0, 1, 2].map(function (p) {
    return '<p>' + SP_W.map(function (row, r) {
      return '<span>' + row.map(function (w, b) {
        return '<i class="tw-sp-bar' + (p === 2 && r === 1 && b === 1 ? '" id="tw-sp-ans' : '') + '" style="width:' + w + 'px"></i>';
      }).join('') + '</span>';
    }).join('') + '</p>';
  }).join('');
  /* eye path: an F-shaped skim (stage coordinates of the eye's top-left) */
  var SP_EYE = [[24, 50], [300, 50], [24, 64], [200, 64], [24, 132], [24, 210], [24, 236], [24, 290]];
  var spEye = function (a, pts, gap) { pts.forEach(function (p, k) { a.later(gap * k, function () { a.move('tw-sp-eye', p[0], p[1]); }); }); };
  S.push({
    level: 'mid', id: 'scannable-pages', title: 'Scannable Pages', pillar: 'Structure', file: 'scannable-pages.md',
    tag: 'Readers <b>scan</b> first: clear headings, key words first, lists and tables let them find the answer in seconds.',
    code: SP.code,
    html:
      I('tw-sp-wall', 14, 18, '<div class="hd">Uploading files</div>' + spWall, { w: 390, h: 320, cls: 'card gray tw-sp-wall hidden' }) +
      I('tw-sp-page', 14, 18, '<div class="hd">Uploading files</div>' +
        '<div class="tw-sp-h blue" id="tw-sp-h1">Upload limits</div>' +
        '<table class="tw-sp-tb tw-off" id="tw-sp-tb"><tr><th>plan</th><th>max file</th><th>storage</th></tr>' +
        '<tr><td>Free</td><td id="tw-sp-cell">2 GB</td><td>10 GB</td></tr><tr><td>Team</td><td>20 GB</td><td>1 TB</td></tr><tr><td>Business</td><td>50 GB</td><td>10 TB</td></tr></table>' +
        '<div class="tw-sp-h blue" id="tw-sp-h2">Supported formats</div>' +
        '<div class="tw-sp-li tw-off" id="tw-sp-l1">• <b>Images:</b> PNG, JPG, WebP</div><div class="tw-sp-li tw-off" id="tw-sp-l2">• <b>Video:</b> MP4, MOV</div>' +
        '<div class="tw-sp-h blue" id="tw-sp-h3">If an upload fails</div>' +
        '<div class="tw-sp-li tw-off" id="tw-sp-l3">• <b>Too large?</b> Check the limit for your plan.</div><div class="tw-sp-li tw-off" id="tw-sp-l4">• <b>Stuck at 99%?</b> Refresh and try again.</div>',
        { w: 390, h: 320, cls: 'card green hidden' }) +
      I('tw-sp-eye', SP_EYE[0][0], SP_EYE[0][1], '', { cls: 'tw-sp-eye hidden' }) +
      who('tw-sp-kai', 424, 18, 'Kai', 'Free plan user', 'amber') +
      I('tw-sp-q', 534, 26, '“What is the biggest file I can upload on the Free plan?”', { w: 246, cls: 'tw-bub amber hidden' }) +
      I('tw-sp-time', 424, 130, '<div class="hd">seconds to find the answer</div>' + meter('tw-sp-m0', 'wall', 'red') + meter('tw-sp-m1', 'scannable', 'green') +
        '<div class="tw-sub" id="tw-sp-cut"></div>', { w: 356, cls: 'card gray hidden' }) +
      I('tw-sp-tips', 424, 252, '<span class="chip blue">headings say what is below</span><span class="chip blue">key words first</span><span class="chip blue">table to compare</span><span class="chip blue">short paragraphs</span><span class="chip blue">bold: rarely</span>',
        { w: 356, cls: 'tw-chips hidden' }) +
      moral('tw-sp-moral', 'Help readers find it, then read it'),
    steps: [
      { line: SP.at('h', 'l1'), say: 'Kai needs one fact: the biggest file he can upload on the Free plan. The help page is a <b>wall of text</b>.', run: function (a) {
        a.show('tw-sp-wall tw-sp-kai tw-sp-q');
      }, wait: 3800 },
      { line: SP.at('h2', 'w1'), say: 'Like most readers, Kai <b>scans</b>: his eyes run along the first words of lines and down the left edge. Long paragraphs give him nothing to catch.', run: function (a) {
        a.show('tw-sp-eye'); spEye(a, SP_EYE, 300);
      }, wait: 4200 },
      { line: SP.at('w2'), say: 'The answer sits in the middle of <b>paragraph three</b>. Kai finds it after ' + SP_T[0] + ' seconds, and nearly gives up.', run: function (a) {
        a.add('tw-sp-ans', 'tw-ans'); a.move('tw-sp-eye', 170, 220); a.show('tw-sp-time'); fill(a, 'tw-sp-m0', 100, SP_T[0] + ' s'); mark(a, 'tw-sp-kai', 'bad');
      }, wait: 3800 },
      { line: SP.at('h3', 'm1'), say: 'Rewrite it with <b>headings that say what is below</b>. “Upload limits” tells Kai where to look; “Overview” would not.', run: function (a) {
        a.hide('tw-sp-wall'); a.show('tw-sp-page'); a.move('tw-sp-eye', 26, 56); mark(a, 'tw-sp-kai', null);
      }, wait: 3800 },
      { line: SP.at('m2'), say: 'Start lines with the <b>key words</b>: “Images:”, “Too large?”. A scanning eye catches them first.', run: function (a) {
        a.rm('tw-sp-l1 tw-sp-l2 tw-sp-l3 tw-sp-l4', 'tw-off'); a.flash('tw-sp-l1 tw-sp-l2 tw-sp-l3 tw-sp-l4');
      }, wait: 3600 },
      { line: SP.at('m3'), say: 'Comparing plans? Use a <b>table</b>. Kai reads one row and one column: Free, max file, <b>2 GB</b>.', run: function (a) {
        a.rm('tw-sp-tb', 'tw-off'); a.later(500, function () { a.add('tw-sp-cell', 'tw-cell'); a.move('tw-sp-eye', 126, 96); });
      }, wait: 3800 },
      { line: SP.at('m4'), say: 'Now Kai finds it in <b>' + SP_T[1] + ' seconds</b>. Keep paragraphs short and use bold rarely, or nothing stands out.', run: function (a) {
        fill(a, 'tw-sp-m1', Math.round(SP_T[1] / SP_T[0] * 100), SP_T[1] + ' s'); mark(a, 'tw-sp-kai', 'ok'); a.show('tw-sp-tips');
      }, wait: 4000 },
      { line: SP.at('h4', 't1'), say: 'To test a page, give someone a <b>real question</b> and time the search: here ' + SP_T[0] + ' s → ' + SP_T[1] + ' s, ' + SP_CUT + '% faster.', run: function (a) {
        a.set('tw-sp-cut', fmt('{a} s → {b} s · −{c}%', { a: SP_T[0], b: SP_T[1], c: SP_CUT })); tone(a, 'tw-sp-time', 'green');
      }, wait: 3800 },
      { say: 'Help readers <b>find</b> it, then read it.', run: function (a) {
        a.show('tw-sp-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 3. Code Examples That Work ======================= */
  var CE = notes('code-examples', [
    ['h', '# Code Examples That Work'],
    ['l1', 'Readers copy first and read later'],
    ['', ''],
    ['h2', '# Why samples fail'],
    ['f1', '- A missing import or setup step'],
    ['f2', '- A real secret pasted into the page'],
    ['f3', '- No sign of what success looks like'],
    ['', ''],
    ['h3', '# A good sample'],
    ['g1', '- Minimal: only what shows the idea'],
    ['g2', '- Safe: placeholders, never real keys'],
    ['g3', '- Complete: runs exactly as pasted'],
    ['g4', '- Shows the expected output'],
    ['', ''],
    ['h4', '# Keep it working'],
    ['k1', '- Test samples in CI, like code'],
    ['k2', '- Pin the version they were tested on']
  ]);
  var CE_SAMPLES = 42, CE_VER = '2.3.1';
  var CE_L = [
    ['tw-ce-i0', 'tw-off', 'import os'],
    ['tw-ce-i1', 'tw-off', 'import kumo'],
    ['tw-ce-n0', '', 'logging.basicConfig(level="DEBUG")'],
    ['tw-ce-k0', '', 'client = kumo.Client(token="kmo_live_8f3a91c2")'],
    ['tw-ce-k1', 'tw-off', 'client = kumo.Client(token=os.environ["KUMO_TOKEN"])'],
    ['tw-ce-n1', '', 'client.retries = 7; client.timeout = 93'],
    ['tw-ce-p0', '', 'result = client.push("./dist")'],
    ['tw-ce-p1', '', 'print(result.count, "files uploaded")'],
    ['tw-ce-o0', 'tw-off', '# Output: 3 files uploaded']
  ];
  var ceOut = function (a, text, cls) { a.set('tw-ce-out', text); a.rm('tw-ce-out', 'tw-err tw-pass'); if (cls) a.add('tw-ce-out', cls); };
  S.push({
    level: 'mid', id: 'code-examples', title: 'Code Examples That Work', pillar: 'Samples', file: 'code-examples.md',
    tag: 'A sample must <b>run exactly as pasted</b>: minimal, complete, safe placeholders and the output to expect.',
    code: CE.code,
    html:
      I('tw-ce-doc', 14, 18, '<div class="hd">docs › Push your first build</div>' + CE_L.map(function (l) {
        return '<div class="tw-ln ' + l[1] + '" id="' + l[0] + '">' + l[2] + '</div>';
      }).join(''), { w: 410, cls: 'card gray tw-doc tw-ce hidden' }) +
      who('tw-ce-lin', 450, 14, 'Lin', 'developer', 'purple') +
      I('tw-ce-copy', 560, 34, '⧉ copy → paste → run', { cls: 'tw-tag purple hidden' }) +
      I('tw-ce-term', 444, 112, '<div class="hd">terminal</div><div class="tw-out" id="tw-ce-out"></div>', { w: 340, cls: 'card tw-term hidden' }) +
      I('tw-ce-leak', 444, 216, '⚠ key visible to everyone → revoke it', { cls: 'tw-tag red hidden' }) +
      I('tw-ce-ci', 444, 262, '<div class="hd">CI · docs-samples</div><div class="tw-ln tw-good tw-mono">' + CE_SAMPLES + ' samples run · kumo ' + CE_VER + ' · all passed</div>',
        { w: 340, cls: 'card green hidden' }) +
      moral('tw-ce-moral', 'A sample must run exactly as pasted'),
    steps: [
      { line: CE.at('h', 'l1'), say: 'Lin copies the sample into her terminal <b>before</b> reading the text around it. Most developers do.', run: function (a) {
        a.show('tw-ce-doc tw-ce-lin tw-ce-copy tw-ce-term'); a.send('tw-ce-doc', 'tw-ce-term', '⧉');
        ceOut(a, '$ python push.py', null);
      }, wait: 3600 },
      { line: CE.at('h2', 'f1'), say: 'It fails at once: <b>no imports</b>. The writer had them at the top of their own file and never noticed.', run: function (a) {
        ceOut(a, "$ python push.py\nNameError: name 'logging' is not defined", 'tw-err'); mark(a, 'tw-ce-lin', 'bad'); tone(a, 'tw-ce-doc', 'red');
      }, wait: 3800 },
      { line: CE.at('f2'), say: 'Worse, a <b>real-looking key</b> sits in the page. Anyone can copy it, so it has to be revoked.', run: function (a) {
        a.add('tw-ce-k0', 'tw-bad'); a.show('tw-ce-leak');
      }, wait: 3600 },
      { line: CE.at('h3', 'g1'), say: 'Fix it. First make it <b>minimal</b>: the logging and tuning lines hide the idea, so they go.', run: function (a) {
        a.add('tw-ce-n0 tw-ce-n1', 'tw-strike'); a.later(700, function () { a.add('tw-ce-n0 tw-ce-n1', 'tw-off'); });
      }, wait: 3600 },
      { line: CE.at('g2'), say: 'Make it <b>safe</b>: read the token from an environment variable. Never put a real key in docs.', run: function (a) {
        a.add('tw-ce-k0', 'tw-off'); a.rm('tw-ce-k1', 'tw-off'); a.add('tw-ce-k1', 'tw-good'); a.hide('tw-ce-leak');
      }, wait: 3600 },
      { line: CE.at('g3'), say: 'Make it <b>complete</b>: add the imports. Now it runs exactly as pasted.', run: function (a) {
        a.rm('tw-ce-k1', 'tw-good'); a.rm('tw-ce-i0 tw-ce-i1', 'tw-off'); a.add('tw-ce-i0 tw-ce-i1', 'tw-good'); tone(a, 'tw-ce-doc', 'blue');
        ceOut(a, '$ python push.py\n3 files uploaded', 'tw-pass'); mark(a, 'tw-ce-lin', 'ok');
      }, wait: 3600 },
      { line: CE.at('f3', 'g4'), say: 'Show the <b>expected output</b>, so the reader knows it worked and can spot a difference.', run: function (a) {
        a.rm('tw-ce-i0 tw-ce-i1', 'tw-good'); a.rm('tw-ce-o0', 'tw-off'); a.add('tw-ce-o0', 'tw-good'); tone(a, 'tw-ce-doc', 'green');
      }, wait: 3600 },
      { line: CE.at('h4', 'k1', 'k2'), say: 'Keep it working: a CI job runs all <b>' + CE_SAMPLES + ' samples</b> against kumo ' + CE_VER + '. A breaking change fails the build, not the reader.', run: function (a) {
        a.rm('tw-ce-o0', 'tw-good'); a.show('tw-ce-ci'); a.flash('tw-ce-ci');
      }, wait: 4000 },
      { say: 'A sample must <b>run exactly as pasted</b>.', run: function (a) {
        a.show('tw-ce-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 4. Release Notes ======================= */
  var RN = notes('release-notes', [
    ['h', '# Release Notes'],
    ['l1', 'Tell users what changed for them'],
    ['', ''],
    ['h2', '# Commits are not release notes'],
    ['c1', '- Written by developers, for developers'],
    ['c2', '- Internal work means nothing to users'],
    ['', ''],
    ['h3', '# Group by type of change'],
    ['g1', '- Added · Changed · Deprecated'],
    ['g2', '- Removed · Fixed · Security'],
    ['g3', '- (the Keep a Changelog headings)'],
    ['', ''],
    ['h4', '# Write for users'],
    ['u1', '- Say the effect, not the code change'],
    ['u2', '- Breaking changes first, with what to do'],
    ['', ''],
    ['h5', '# Pick the version number'],
    ['v1', '- SemVer: MAJOR.MINOR.PATCH'],
    ['v2', '- Breaking → major, feature → minor, fix → patch']
  ]);
  /* commits since 2.4.1: kind is the change type (internal = left out) */
  var RN_C = [
    { id: 'c0', msg: 'feat: add CSV export to reports', kind: 'added' },
    { id: 'c1', msg: 'fix: null check in project loader', kind: 'fixed' },
    { id: 'c2', msg: 'refactor: split db module', kind: 'internal' },
    { id: 'c3', msg: 'feat!: remove v1 export API', kind: 'removed', breaking: true },
    { id: 'c4', msg: 'test: rename helpers', kind: 'internal' },
    { id: 'c5', msg: 'fix: escape HTML in comments', kind: 'security' },
    { id: 'c6', msg: 'feat: deprecate XML export', kind: 'deprecated' }
  ];
  var RN_FROM = [2, 4, 1];
  var bump = function (v, cs) {
    if (cs.some(function (c) { return c.breaking; })) return [v[0] + 1, 0, 0];
    if (cs.some(function (c) { return c.kind === 'added' || c.kind === 'deprecated'; })) return [v[0], v[1] + 1, 0];
    return [v[0], v[1], v[2] + 1];
  };
  var RN_TO = bump(RN_FROM, RN_C);
  var RN_KEPT = RN_C.filter(function (c) { return c.kind !== 'internal'; }).length;
  if (RN_TO.join('.') !== '3.0.0' || RN_KEPT !== 5) throw new Error('release-notes: data drifted');
  /* notes sections in display order (breaking first); each lists the commit it comes from */
  var RN_SEC = [
    { id: 'removed', from: 'c3', t: 'red', h: '⚠ Removed (breaking)', txt: 'The v1 export API is gone. Use <code>/v2/export</code>; see the migration guide.' },
    { id: 'added', from: 'c0', t: 'green', h: 'Added', txt: 'Export any report as a CSV file.' },
    { id: 'deprecated', from: 'c6', t: 'amber', h: 'Deprecated', txt: 'XML export will be removed in 4.0. Use CSV instead.' },
    { id: 'fixed', from: 'c1', t: 'blue', h: 'Fixed', txt: 'Opening an empty project no longer crashes the app.' },
    { id: 'security', from: 'c5', t: 'purple', h: 'Security', txt: 'Fixed a cross-site scripting issue in comments. Please update.' }
  ];
  var rnShow = function (a, ids) {
    ids.forEach(function (id) {
      var s = RN_SEC.filter(function (x) { return x.id === id; })[0];
      a.rm('tw-rn-' + id, 'tw-off'); a.text('tw-rn-' + id + '-t', s.txt);
      a.send('tw-rn-' + s.from, 'tw-rn-' + id, '→'); a.add('tw-rn-' + s.from, 'tw-good');
    });
  };
  var ver = function (v) { return v.join('.'); };
  S.push({
    level: 'mid', id: 'release-notes', title: 'Release Notes', pillar: 'Releases', file: 'release-notes.md',
    tag: 'Turn commits into notes <b>users care about</b>: grouped by change type, breaking changes first, the right version number.',
    code: RN.code,
    html:
      I('tw-rn-log', 14, 18, '<div class="hd">git log v' + ver(RN_FROM) + '..HEAD</div>' + RN_C.map(function (c) {
        return '<div class="tw-ln" id="tw-rn-' + c.id + '">' + c.msg + '</div>';
      }).join(''), { w: 330, cls: 'card gray tw-doc tw-rn hidden' }) +
      I('tw-rn-notes', 364, 18, '<div class="hd" id="tw-rn-head">## [?] · Kumo Reports</div>' + RN_SEC.map(function (s) {
        return '<div class="tw-ln tw-rn-sec tw-off ' + s.t + '" id="tw-rn-' + s.id + '"><b>' + s.h + '</b><span id="tw-rn-' + s.id + '-t"></span></div>';
      }).join(''), { w: 420, cls: 'card gray tw-doc hidden' }) +
      I('tw-rn-semver', 14, 268, '<div class="hd">Semantic Versioning</div><div class="tw-rn-ver" id="tw-rn-ver">' + ver(RN_FROM) + ' → ?</div>' +
        '<div class="tw-chips tw-rn-sv" style="justify-content:center;margin-top:6px"><span class="chip red">MAJOR: breaking</span><span class="chip green">MINOR: feature</span><span class="chip blue">PATCH: fix</span></div>',
        { w: 330, cls: 'card gray hidden' }) +
      moral('tw-rn-moral', 'Write what changed for the user'),
    steps: [
      { line: RN.at('h', 'l1'), say: 'Kumo Reports is ready to ship. Here are the <b>' + RN_C.length + ' commits</b> since version ' + ver(RN_FROM) + '.', run: function (a) {
        a.show('tw-rn-log tw-rn-notes');
      }, wait: 3400 },
      { line: RN.at('h2', 'c1', 'c2'), say: 'Commits are written by developers, for developers. <b>Internal work</b> like a refactor means nothing to users, so it stays out.', run: function (a) {
        RN_C.forEach(function (c) { if (c.kind === 'internal') a.add('tw-rn-' + c.id, 'tw-strike'); });
      }, wait: 3800 },
      { line: RN.at('h3', 'g1', 'g2', 'g3'), say: 'Group the rest by <b>type of change</b>. The Keep a Changelog convention uses six headings: Added, Changed, Deprecated, Removed, Fixed and Security.', run: function (a) {
        tone(a, 'tw-rn-notes', 'blue');
        RN_SEC.forEach(function (s) { a.rm('tw-rn-' + s.id, 'tw-off'); a.text('tw-rn-' + s.id + '-t', ''); });
      }, wait: 4200 },
      { line: RN.at('h4', 'u1'), say: 'Rewrite each line for users: the <b>effect they will notice</b>. “Null check in project loader” becomes “an empty project no longer crashes the app”.', run: function (a) {
        rnShow(a, ['added', 'fixed']);
      }, wait: 4200 },
      { line: RN.at('u2'), say: '<b>Breaking changes go first</b>, with exactly what to do about them. Nobody should find out from a failed build.', run: function (a) {
        rnShow(a, ['removed']); a.flash('tw-rn-removed');
      }, wait: 3800 },
      { line: RN.at('g1', 'g2'), say: 'A deprecation gives users <b>time to move</b>. A security fix tells them to update, without a recipe for attackers.', run: function (a) {
        rnShow(a, ['deprecated', 'security']);
      }, wait: 3800 },
      { line: RN.at('h5', 'v1'), say: 'Now the number. <b>Semantic Versioning</b> has three parts: MAJOR.MINOR.PATCH, and each one carries a promise.', run: function (a) {
        a.show('tw-rn-semver'); RN_C.forEach(function (c) { a.rm('tw-rn-' + c.id, 'tw-good'); });
      }, wait: 3800 },
      { line: RN.at('v2'), say: 'There is a <b>breaking change</b>, so MAJOR goes up and the others reset: ' + ver(RN_FROM) + ' becomes <b>' + ver(RN_TO) + '</b>.', run: function (a) {
        a.set('tw-rn-ver', ver(RN_FROM) + ' → <em>' + ver(RN_TO) + '</em>'); tone(a, 'tw-rn-semver', 'green');
        a.text('tw-rn-head', '## [' + ver(RN_TO) + '] · Kumo Reports'); a.add('tw-rn-c3', 'tw-bad');
      }, wait: 4000 },
      { say: 'Write <b>what changed for the user</b>, and number it honestly.', run: function (a) {
        a.show('tw-rn-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'procedures': {
      facts: [
        ['Procedure', 'Numbered steps that take the reader to one goal'],
        ['Prerequisite', 'What the reader needs before step 1: access, tools, files'],
        ['Imperative mood', 'Steps start with a verb: “Open”, “Select”, “Run”'],
        ['Step result', 'A short line saying what the reader should now see']
      ],
      pitfalls: [
        'Two or three actions packed into one step.',
        'A condition placed after the action (“Click Delete if you are sure”).',
        'Naming a button differently from what the screen shows.'
      ],
      uses: [
        'Setup and onboarding guides.',
        'Runbooks for on-call engineers at 3 a.m.',
        'Customer help pages and in-app help.'
      ],
      interview: [
        { q: 'How long should a procedure be?', a: 'Short enough to follow without losing your place: often under about ten steps. If it is longer, split it into smaller tasks with their own headings.' },
        { q: 'How do you test instructions?', a: 'Watch someone who has never done the task follow them, without helping. Every place they pause or ask is a fix.' }
      ]
    },
    'scannable-pages': {
      facts: [
        ['Scanning', 'Moving the eyes quickly over a page to find something, before reading closely'],
        ['F-pattern', 'An eye-tracking finding: on text-heavy pages, people often read the top lines, then scan down the left edge'],
        ['Front-loading', 'Putting the most important words at the start of a heading or line'],
        ['Descriptive heading', 'A heading that says what the section contains, not just a topic word']
      ],
      pitfalls: [
        'Vague headings like “Overview”, “Details” or “Misc”.',
        'Bold on half the page, so nothing stands out.',
        'Using a table for steps, or a list for data that needs comparing.'
      ],
      uses: [
        'Help center articles and FAQs.',
        'Internal wikis where people search for one fact.',
        'Pricing and plan comparison pages.'
      ],
      interview: [
        { q: 'When would you use a table instead of a list?', a: 'When readers compare items on the same attributes, like plans by price and limits. Lists suit sequences or single facts.' },
        { q: 'How would you measure if a page is easy to scan?', a: 'Give a few people real questions and time how long they take to find the answers, before and after the change.' }
      ]
    },
    'code-examples': {
      facts: [
        ['Runnable sample', 'Code that works when pasted, with nothing missing'],
        ['Placeholder', 'An obvious stand-in like YOUR_API_KEY that the reader must replace'],
        ['Expected output', 'What the reader should see when the sample works'],
        ['Doc tests', 'Tests that run the code examples from the documentation']
      ],
      pitfalls: [
        'Leaving out imports or setup because “everyone knows”.',
        'A placeholder that looks like real data, so readers do not replace it.',
        'Samples written for an old version and never re-run.'
      ],
      uses: [
        'API quick starts and SDK guides.',
        'README usage sections.',
        'Answers in support tickets and forums.'
      ],
      interview: [
        { q: 'What makes a good code sample?', a: 'It is complete enough to run as pasted, minimal enough to show one idea, uses safe placeholders and shows the expected output.' },
        { q: 'How do you keep samples from breaking?', a: 'Store them as files the build can run, test them in CI against a pinned version, and update them with the code change.' }
      ]
    },
    'release-notes': {
      facts: [
        ['Changelog', 'A file that lists notable changes for each version, newest first'],
        ['Keep a Changelog', 'A convention with the headings Added, Changed, Deprecated, Removed, Fixed and Security'],
        ['Semantic Versioning', 'MAJOR.MINOR.PATCH: breaking change, backward-compatible feature, backward-compatible fix'],
        ['Deprecation', 'Telling users a feature still works but will be removed later']
      ],
      pitfalls: [
        'Pasting the git log as release notes.',
        'Hiding a breaking change in the middle of a long list.',
        'Giving attackers exact details of an unpatched security hole.'
      ],
      uses: [
        'Library and API releases.',
        'App store “What’s new” text.',
        'Internal platform updates to other teams.'
      ],
      interview: [
        { q: 'What is the difference between a commit message and a release note?', a: 'A commit message explains a code change to developers. A release note explains the effect of a change to users, and what they need to do.' },
        { q: 'Under SemVer, what version follows 1.8.3 if you add a feature without breaking anything?', a: '1.9.0: the minor number goes up and the patch number resets to 0.' }
      ]
    }
  });
})();
