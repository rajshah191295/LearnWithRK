/* Technical Writing track: Advanced lessons (level 'adv'): design docs, architecture decision records,
 * docs as code.
 * Stage is 800 x 450 px. NOTES panel; steps find note lines by key with `N.at('key', ...)` (throws if missing).
 * Steps build on each other; the player replays them on a jump, so deep links match playback.
 * Every class and id starts with tw- (CSS: advanced.css + the shared toolkit in core.css).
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
  var rows = function (list) {
    return list.map(function (r) { return '<div class="tw-ln ' + (r[1] || '') + '" id="' + r[0] + '">' + r[2] + '</div>'; }).join('');
  };

  var S = [];

  /* ======================= 1. Design Docs ======================= */
  var DD = notes('design-docs', [
    ['h', '# Design Docs'],
    ['l1', 'Think on paper before you build'],
    ['', ''],
    ['h2', '# The sections'],
    ['s1', '- Context: the problem, and why now'],
    ['s2', '- Goals and non-goals'],
    ['s3', '- Proposal: how it will work'],
    ['s4', '- Alternatives considered'],
    ['s5', '- Risks and open questions'],
    ['', ''],
    ['h3', '# Review in writing'],
    ['r1', '- Reviewers comment on the doc itself'],
    ['r2', '- Non-goals stop scope creep'],
    ['', ''],
    ['h4', '# Decide and record'],
    ['d1', '- Compare the options with numbers'],
    ['d2', '- Write down the decision and why']
  ]);
  /* options: monthly cost (¥ thousand), build effort (weeks), p95 upload wait (tenths of a second) */
  var DD_OPT = [
    { id: 'big', name: 'A · bigger servers', cost: 480, weeks: 1, wait: 60 },
    { id: 'queue', name: 'B · queue + workers', cost: 120, weeks: 3, wait: 8 },
    { id: 'saas', name: 'C · image service', cost: 300, weeks: 2, wait: 12 }
  ];
  var DD_NOW = 90;
  var ddMin = function (k) { return DD_OPT.reduce(function (b, o) { return o[k] < b[k] ? o : b; }); };
  if (ddMin('cost').id !== 'queue' || ddMin('wait').id !== 'queue' || DD_NOW / DD_OPT[1].wait <= 10) throw new Error('design-docs: data drifted');
  var sec = function (t) { return (t / 10).toFixed(1) + ' s'; };
  var DD_ROWS = [
    ['tw-dd-ctx', 'tw-off', '<b>Context</b> Uploads wait ' + sec(DD_NOW) + ' (p95): thumbnails are made during the request.'],
    ['tw-dd-goal', 'tw-off', '<b>Goals</b> Upload answers in under 1 s. Thumbnails ready within 10 s.'],
    ['tw-dd-non', 'tw-off', '<b>Non-goals</b> Video thumbnails. New image formats.'],
    ['tw-dd-prop', 'tw-off', '<b>Proposal</b> Put a job on a queue; workers make the thumbnails.'],
    ['tw-dd-alt', 'tw-off', '<b>Alternatives</b> A, B, C compared in the table →'],
    ['tw-dd-risk', 'tw-off', '<b>Risks</b> Workers down → queue grows. Alert at 1,000 jobs; show a placeholder image.'],
    ['tw-dd-dec', 'tw-off', '<b>Decision</b> B: cheapest and fastest. 3 weeks of work.']
  ];
  var DD_FLOW = ['upload API', 'queue', 'worker', 'storage'];
  var ddFlow = DD_FLOW.map(function (n, k) {
    return I('tw-dd-f' + k, 364 + k * 108, 34, n, { w: 88, cls: 'tw-box blue hidden' });
  }).join('') + LL.svg([0, 1, 2].map(function (k) {
    var x = 364 + k * 108 + 88;
    return wire('tw-dd-w' + k, 'M ' + (x + 2) + ' 50 L ' + (x + 18) + ' 50');
  }).join(''));
  var ddTable = '<table class="tw-tb"><tr><th>option</th><th>¥k / month</th><th>weeks</th><th>p95 wait</th></tr>' + DD_OPT.map(function (o) {
    return '<tr id="tw-dd-o-' + o.id + '"><td>' + o.name + '</td><td>' + o.cost + '</td><td>' + o.weeks + '</td><td>' + sec(o.wait) + '</td></tr>';
  }).join('') + '</table>';
  var ddRow = function (a, id) { a.rm(id, 'tw-off'); a.add(id, 'tw-hi'); DD_ROWS.forEach(function (r) { if (r[0] !== id) a.rm(r[0], 'tw-hi'); }); };
  S.push({
    level: 'adv', id: 'design-docs', title: 'Design Docs', pillar: 'Design', file: 'design-docs.md',
    tag: 'A design doc sets out the problem, goals, proposal and <b>alternatives</b> so reviewers can improve the plan before anyone builds it.',
    code: DD.code,
    html:
      I('tw-dd-doc', 14, 18, '<div class="hd">Design: async thumbnails · Daichi</div>' + rows(DD_ROWS), { w: 330, cls: 'card gray tw-doc tw-dd hidden' }) +
      ddFlow +
      I('tw-dd-tbl', 364, 96, '<div class="hd">alternatives considered</div>' + ddTable, { w: 420, cls: 'card amber hidden' }) +
      I('tw-dd-c1', 364, 248, '<b>Emi · SRE:</b> What happens if the workers are down?', { w: 420, cls: 'tw-bub red hidden' }) +
      I('tw-dd-c2', 364, 302, '<b>Taku · PM:</b> Can we add video thumbnails too?', { w: 420, cls: 'tw-bub purple hidden' }) +
      moral('tw-dd-moral', 'Write it down before you build it'),
    steps: [
      { line: DD.at('h', 'l1'), say: 'At Hoshi Photos, uploads are slow. Before writing code, Daichi writes a <b>design doc</b>: cheaper to change a page than a system.', run: function (a) {
        a.show('tw-dd-doc');
      }, wait: 3600 },
      { line: DD.at('h2', 's1'), say: '<b>Context</b> first: the problem in numbers. Uploads wait ' + sec(DD_NOW) + ' because thumbnails are made during the request.', run: function (a) {
        ddRow(a, 'tw-dd-ctx');
      }, wait: 3600 },
      { line: DD.at('s2'), say: '<b>Goals</b> say what success means. <b>Non-goals</b> say what this project will not do, on purpose.', run: function (a) {
        a.rm('tw-dd-goal', 'tw-off'); ddRow(a, 'tw-dd-non'); a.add('tw-dd-goal', 'tw-hi');
      }, wait: 3800 },
      { line: DD.at('s3'), say: 'The <b>proposal</b>: the upload puts a job on a queue and answers at once; workers make the thumbnails later.', run: function (a) {
        a.rm('tw-dd-goal', 'tw-hi'); ddRow(a, 'tw-dd-prop');
        DD_FLOW.forEach(function (n, k) { a.later(220 * k, function () { a.show('tw-dd-f' + k); if (k) a.draw('tw-dd-w' + (k - 1)); }); });
      }, wait: 3800 },
      { line: DD.at('s4', 'd1'), say: '<b>Alternatives considered</b>, with numbers: cost per month, weeks of work, and the wait users would feel.', run: function (a) {
        ddRow(a, 'tw-dd-alt'); a.show('tw-dd-tbl');
      }, wait: 4000 },
      { line: DD.at('h3', 'r1', 's5'), say: 'Reviewers comment <b>on the doc</b>. Emi asks what happens if workers go down, so Daichi adds a <b>risk</b> and a plan for it.', run: function (a) {
        a.show('tw-dd-c1'); a.later(700, function () { ddRow(a, 'tw-dd-risk'); });
      }, wait: 4000 },
      { line: DD.at('r2'), say: 'Taku asks for video too. The answer is already written: video is a <b>non-goal</b>. Scope stays small.', run: function (a) {
        a.show('tw-dd-c2'); ddRow(a, 'tw-dd-non'); a.flash('tw-dd-non');
      }, wait: 3800 },
      { line: DD.at('h4', 'd2'), say: 'Decision: <b>option B</b>. It is the cheapest (¥' + DD_OPT[1].cost + 'k a month) and the fastest (' + sec(DD_OPT[1].wait) + '). The doc records why.', run: function (a) {
        ddRow(a, 'tw-dd-dec'); a.add('tw-dd-o-queue', 'tw-win'); tone(a, 'tw-dd-tbl', 'green'); tone(a, 'tw-dd-doc', 'green');
      }, wait: 4000 },
      { say: '<b>Write it down</b> before you build it.', run: function (a) {
        a.show('tw-dd-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 2. Architecture Decision Records ======================= */
  var AD = notes('adrs', [
    ['h', '# Architecture Decision Records'],
    ['l1', 'Short files that keep the “why”'],
    ['', ''],
    ['h2', '# The problem'],
    ['p1', '- A year later, nobody remembers why'],
    ['p2', '- The reasons are buried in old chats'],
    ['', ''],
    ['h3', '# One ADR, one decision'],
    ['a1', '- Title: “ADR-003: Use PostgreSQL for orders”'],
    ['a2', '- Status: proposed, accepted, superseded'],
    ['a3', '- Context: the forces at the time'],
    ['a4', '- Decision: what we will do'],
    ['a5', '- Consequences: the good and the bad'],
    ['', ''],
    ['h4', '# The log only grows'],
    ['g1', '- Do not rewrite an accepted ADR'],
    ['g2', '- A new ADR supersedes the old one']
  ]);
  var AD_LOG = [
    { n: 1, t: 'Record decisions in ADRs' },
    { n: 2, t: 'Send invoices in a nightly batch' },
    { n: 3, t: 'Use PostgreSQL for orders' },
    { n: 4, t: 'REST for the public API' },
    { n: 5, t: 'Send each invoice on its order event' }
  ];
  var AD_X = function (k) { return 14 + k * 154; };
  var adId = function (n) { return 'ADR-' + ('00' + n).slice(-3); };
  var adChips = AD_LOG.map(function (d, k) {
    return I('tw-ad-c' + d.n, AD_X(k), 46, '<b>' + adId(d.n) + '</b>' + d.t, { w: 142, cls: 'tw-adr-chip gray hidden' });
  }).join('');
  if (adId(3) !== 'ADR-003' || AD_LOG.length !== 5) throw new Error('adrs: data drifted');
  S.push({
    level: 'adv', id: 'adrs', title: 'Architecture Decision Records', pillar: 'Decisions', file: 'adrs.md',
    tag: 'An ADR is a short, numbered file per decision: <b>context, decision, consequences</b>. Old ones are superseded, never rewritten.',
    code: AD.code,
    html:
      I('tw-ad-lbl', 14, 18, 'docs/adr/ · in the repo, next to the code', { w: 500, cls: 'tw-sub hidden' }) +
      adChips +
      LL.svg(wire('tw-ad-sup', 'M ' + (AD_X(4) + 50) + ' 46 C ' + (AD_X(4) + 20) + ' 18, ' + (AD_X(1) + 110) + ' 18, ' + (AD_X(1) + 90) + ' 44', { cls: 'tw-ad-w' })) +
      I('tw-ad-card', 14, 120, '<div class="hd">ADR-003: Use PostgreSQL for orders</div>' +
        '<div class="field tw-off" id="tw-ad-st"><i>Status</i><span>Accepted · 2024-03-12</span></div>' +
        '<div class="field tw-off" id="tw-ad-cx"><i>Context</i><span>Orders change 3 tables in one step; the team knows SQL well; about 40 GB of data.</span></div>' +
        '<div class="field tw-off" id="tw-ad-de"><i>Decision</i><span>Use PostgreSQL, with transactions for every order change.</span></div>' +
        '<div class="field tw-off" id="tw-ad-co"><i>Consequences</i><span>+ safe multi-table updates, joins · − schema changes need migrations</span></div>',
        { w: 470, cls: 'card gray tw-adr hidden' }) +
      who('tw-ad-ayu', 504, 120, 'Ayumi', 'new engineer', 'blue') +
      I('tw-ad-q', 610, 126, '“Why PostgreSQL and not a document database?”', { w: 174, cls: 'tw-bub blue hidden' }) +
      I('tw-ad-chat', 504, 226, '<div class="hd">#orders-dev · search “postgres”</div>' +
        '<div class="tw-ln">312 results…</div><div class="tw-ln">“let’s just go with it for now”</div><div class="tw-ln">“see the call notes” (link broken)</div>',
        { w: 280, cls: 'card gray tw-chat hidden' }) +
      moral('tw-ad-moral', 'Record the why, next to the code'),
    steps: [
      { line: AD.at('h2', 'p1'), say: 'Ayumi joins the Kumo Orders team. She asks why orders live in PostgreSQL. The people who decided <b>left last year</b>.', run: function (a) {
        a.show('tw-ad-ayu tw-ad-q'); mark(a, 'tw-ad-ayu', 'bad');
      }, wait: 3800 },
      { line: AD.at('p2'), say: 'She searches the team chat: <b>312 results</b>, half-finished threads and a broken link. The reasons are lost.', run: function (a) {
        a.show('tw-ad-chat'); tone(a, 'tw-ad-chat', 'red');
      }, wait: 3800 },
      { line: AD.at('h', 'l1'), say: 'The fix is an <b>Architecture Decision Record</b>: one short, numbered file per decision, kept in the repo next to the code.', run: function (a) {
        a.hide('tw-ad-chat'); a.show('tw-ad-lbl');
        [1, 2, 3, 4].forEach(function (n, k) { a.later(180 * k, function () { a.show('tw-ad-c' + n); }); });
      }, wait: 3800 },
      { line: AD.at('h3', 'a1', 'a2'), say: 'Ayumi opens <b>ADR-003</b>. A clear title, and a <b>status</b>: accepted, on a date.', run: function (a) {
        tone(a, 'tw-ad-c3', 'blue'); a.show('tw-ad-card'); tone(a, 'tw-ad-card', 'blue'); a.rm('tw-ad-st', 'tw-off');
      }, wait: 3600 },
      { line: AD.at('a3'), say: 'The <b>context</b>: the forces at the time. Orders change three tables at once, and the team knew SQL.', run: function (a) {
        a.rm('tw-ad-cx', 'tw-off'); a.flash('tw-ad-cx');
      }, wait: 3600 },
      { line: AD.at('a4', 'a5'), say: 'The <b>decision</b>, and its <b>consequences</b>, good and bad. Now Ayumi knows why, and what it costs.', run: function (a) {
        a.rm('tw-ad-de tw-ad-co', 'tw-off'); mark(a, 'tw-ad-ayu', 'ok'); a.set('tw-ad-q', '“Got it: transactions across tables.”');
      }, wait: 3800 },
      { line: AD.at('h4', 'g1'), say: 'Later the team wants invoices sent on each order, not nightly. They do <b>not edit</b> ADR-002: it was right for its time.', run: function (a) {
        tone(a, 'tw-ad-c3 tw-ad-card', null); tone(a, 'tw-ad-c2', 'amber'); a.flash('tw-ad-c2');
      }, wait: 3800 },
      { line: AD.at('g2', 'a2'), say: 'They write <b>ADR-005</b>, which supersedes it. ADR-002’s status changes to “Superseded by ADR-005”, and the history stays readable.', run: function (a) {
        a.show('tw-ad-c5'); tone(a, 'tw-ad-c5', 'green'); a.draw('tw-ad-sup');
        a.text('tw-ad-c2', '<b>ADR-002</b>Superseded by ADR-005'); a.add('tw-ad-c2', 'tw-old');
      }, wait: 4000 },
      { say: 'Record the <b>why</b>, next to the code.', run: function (a) {
        a.show('tw-ad-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 3. Docs as Code ======================= */
  var DC = notes('docs-as-code', [
    ['h', '# Docs as Code'],
    ['l1', 'Same repo, same review, same pipeline as code'],
    ['', ''],
    ['h2', '# Why docs drift'],
    ['d1', '- Docs live far from the code'],
    ['d2', '- Nobody reviews them with the change'],
    ['', ''],
    ['h3', '# The pipeline'],
    ['p1', '- Markdown in the repo, next to the code'],
    ['p2', '- Code and docs in the same pull request'],
    ['p3', '- CI: style lint, link check, build'],
    ['p4', '- A preview site for reviewers'],
    ['p5', '- Merging publishes the docs'],
    ['', ''],
    ['h4', '# Watch for drift'],
    ['m1', '- A “docs updated?” box in the PR template'],
    ['m2', '- Count PRs that change behavior without docs']
  ]);
  /* share of behavior-changing PRs that also updated docs, one quarter before and after (fictional) */
  var DC_PR = [[14, 40], [36, 40]];
  var dcPct = DC_PR.map(function (p) { return Math.round(p[0] / p[1] * 100); });
  if (dcPct[0] !== 35 || dcPct[1] !== 90) throw new Error('docs-as-code: data drifted');
  var DC_ST = ['write', 'pull request', 'style lint', 'link check', 'build', 'preview'];
  var dcSt = DC_ST.map(function (n, k) {
    return I('tw-dc-s' + k, 14 + k * 130, 168, n, { w: 112, cls: 'tw-box tw-dc-st gray hidden' });
  }).join('') + LL.svg([0, 1, 2, 3, 4].map(function (k) {
    var x = 14 + k * 130 + 112;
    return wire('tw-dc-w' + k, 'M ' + (x + 2) + ' 184 L ' + (x + 16) + ' 184');
  }).join(''));
  var dcRun = function (a, k, t) { tone(a, 'tw-dc-s' + k, t); a.add('tw-dc-s' + k, 'tw-run'); DC_ST.forEach(function (n, j) { if (j !== k) a.rm('tw-dc-s' + j, 'tw-run'); }); };
  S.push({
    level: 'adv', id: 'docs-as-code', title: 'Docs as Code', pillar: 'Tooling', file: 'docs-as-code.md',
    tag: 'Keep docs in the repo and ship them with the code: <b>same pull request, same review, checked by CI</b>.',
    code: DC.code,
    html:
      I('tw-dc-wiki', 14, 18, '<div class="hd">old wiki · “CLI flags”</div><div class="tw-ln tw-bad">last edited 14 months ago</div><div class="tw-ln">--dry-run: not listed</div>',
        { w: 230, cls: 'card red hidden' }) +
      I('tw-dc-repo', 264, 18, '<div class="hd">repo: kumo-cli</div><div class="tw-dc-dir blue">src/cli.py</div><div class="tw-dc-dir green tw-off" id="tw-dc-docs">docs/usage.md · docs/setup.md</div>',
        { w: 240, cls: 'card blue hidden' }) +
      I('tw-dc-pr', 524, 18, '<div class="hd">PR #482 · add --dry-run</div><div class="tw-ln tw-mono">M src/cli.py</div><div class="tw-ln tw-mono tw-good">M docs/usage.md</div>',
        { w: 260, cls: 'card purple hidden' }) +
      dcSt +
      I('tw-dc-res', 14, 232, '<div class="hd">checks</div><div class="tw-ln tw-off" id="tw-dc-r0">usage.md:12 · style: avoid “simply”</div>' +
        '<div class="tw-ln tw-off" id="tw-dc-r1">usage.md:30 · link setup.md#tokens → no such heading</div>' +
        '<div class="tw-ln tw-off" id="tw-dc-r2">preview: pr-482.docs.example.com · approved by writer + engineer</div>',
        { w: 470, cls: 'card gray tw-dc-res hidden' }) +
      I('tw-dc-pub', 504, 232, '<div class="hd">merge</div>✓ docs live with v2.6', { w: 280, cls: 'card green hidden' }) +
      I('tw-dc-m', 504, 304, '<div class="hd">PRs that updated docs</div>' + meter('tw-dc-m0', 'before', 'red') + meter('tw-dc-m1', 'after', 'green'),
        { w: 280, cls: 'card gray hidden' }) +
      moral('tw-dc-moral', 'Docs ship with the code, or they drift'),
    steps: [
      { line: DC.at('h2', 'd1', 'd2'), say: 'The Kumo CLI docs lived in a <b>wiki</b>. The code changed every week; the page on flags was last edited 14 months ago.', run: function (a) {
        a.show('tw-dc-wiki tw-dc-repo'); a.flash('tw-dc-wiki');
      }, wait: 3800 },
      { line: DC.at('h', 'l1', 'p1'), say: 'Docs as code: the docs move into the <b>same repo</b> as Markdown files, next to the code they describe.', run: function (a) {
        a.add('tw-dc-wiki', 'dim'); a.rm('tw-dc-docs', 'tw-off'); a.flash('tw-dc-docs'); a.show('tw-dc-s0'); dcRun(a, 0, 'blue');
      }, wait: 3800 },
      { line: DC.at('p2'), say: 'Ren adds a <b>--dry-run</b> flag. The code and the docs change in the <b>same pull request</b>, so reviewers see both.', run: function (a) {
        a.show('tw-dc-pr tw-dc-s1'); a.draw('tw-dc-w0'); dcRun(a, 1, 'purple'); a.send('tw-dc-repo', 'tw-dc-pr', 'PR');
      }, wait: 3800 },
      { line: DC.at('p3'), say: 'CI runs a <b>style linter</b> with the team’s rules. It flags “simply”, a word that makes readers feel slow.', run: function (a) {
        a.show('tw-dc-s2 tw-dc-res'); a.draw('tw-dc-w1'); dcRun(a, 2, 'amber'); a.rm('tw-dc-r0', 'tw-off'); a.add('tw-dc-r0', 'tw-hi');
      }, wait: 3800 },
      { line: DC.at('p3'), say: 'The <b>link check</b> finds a link to a heading that no longer exists. Ren fixes it before any reader hits it.', run: function (a) {
        a.show('tw-dc-s3'); a.draw('tw-dc-w2'); dcRun(a, 3, 'red'); a.rm('tw-dc-r1', 'tw-off'); a.add('tw-dc-r1', 'tw-bad');
        a.later(900, function () { tone(a, 'tw-dc-s3', 'green'); a.rm('tw-dc-r1', 'tw-bad'); a.add('tw-dc-r1', 'tw-strike'); a.rm('tw-dc-r0', 'tw-hi'); a.add('tw-dc-r0', 'tw-strike'); tone(a, 'tw-dc-s2', 'green'); });
      }, wait: 4000 },
      { line: DC.at('p4'), say: 'The site <b>builds</b> and a <b>preview</b> goes up. A writer and an engineer review the real page, not raw Markdown.', run: function (a) {
        a.show('tw-dc-s4 tw-dc-s5'); a.draw('tw-dc-w3 tw-dc-w4'); tone(a, 'tw-dc-s4', 'green'); dcRun(a, 5, 'green');
        a.rm('tw-dc-r2', 'tw-off'); a.add('tw-dc-r2', 'tw-good');
      }, wait: 3800 },
      { line: DC.at('p5'), say: '<b>Merge</b>, and the new docs go live with the release. No separate “update the wiki” task to forget.', run: function (a) {
        a.show('tw-dc-pub'); a.send('tw-dc-s5', 'tw-dc-pub', '✓', 'ok'); tone(a, 'tw-dc-s0 tw-dc-s1', 'green'); a.rm('tw-dc-s5', 'tw-run');
      }, wait: 3600 },
      { line: DC.at('h4', 'm1', 'm2'), say: 'Watch for drift: behavior-changing PRs that also updated docs went from <b>' + dcPct[0] + '%</b> to <b>' + dcPct[1] + '%</b> in one quarter.', run: function (a) {
        a.show('tw-dc-m'); fill(a, 'tw-dc-m0', dcPct[0], dcPct[0] + '%'); fill(a, 'tw-dc-m1', dcPct[1], dcPct[1] + '%');
      }, wait: 4000 },
      { say: 'Docs <b>ship with the code</b>, or they drift.', run: function (a) {
        a.show('tw-dc-moral');
      }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'design-docs': {
      facts: [
        ['Design doc', 'A document that describes a planned system change and why, written before building'],
        ['Non-goal', 'Something the project deliberately will not do, written down to limit scope'],
        ['Alternatives considered', 'The other options and why they lost; shows the choice was thought through'],
        ['RFC', '“Request for comments”: many teams use the name for design docs open to review']
      ],
      pitfalls: [
        'Writing the doc after the code is done, so review cannot change anything.',
        'Listing alternatives without numbers, so the choice looks like taste.',
        'A 30-page doc for a small change. Match the length to the risk.'
      ],
      uses: [
        'New services, big migrations and changes several teams depend on.',
        'Asking for budget or headcount with a clear plan.',
        'Onboarding: old design docs explain how the system got its shape.'
      ],
      interview: [
        { q: 'Why include non-goals in a design doc?', a: 'They set the edge of the project. When someone asks for more, the answer is already agreed, which stops scope creep.' },
        { q: 'How do you make a design review efficient?', a: 'Share the doc early, ask reviewers to comment in it before the meeting, and use the meeting only for the open questions.' }
      ]
    },
    'adrs': {
      facts: [
        ['ADR', 'Architecture Decision Record: a short file that captures one important decision'],
        ['Nygard format', 'Title, Status, Context, Decision, Consequences; described by Michael Nygard in 2011'],
        ['Superseded', 'A status meaning a newer ADR replaced this one'],
        ['Decision log', 'The numbered folder of all ADRs, usually docs/adr/ in the repo']
      ],
      pitfalls: [
        'Editing an old ADR to match today, which erases the history.',
        'Writing ADRs for tiny choices, so the important ones get lost.',
        'Leaving out the bad consequences, so the record looks like a sales pitch.'
      ],
      uses: [
        'Choosing a database, framework, cloud service or API style.',
        'Explaining odd-looking code to new team members.',
        'Audits and handovers, where the reasons must be shown.'
      ],
      interview: [
        { q: 'What goes in an ADR?', a: 'A title, a status, the context and forces at the time, the decision itself, and its consequences, good and bad.' },
        { q: 'What do you do when a decision changes?', a: 'Write a new ADR that supersedes the old one, and set the old one’s status to “Superseded by” the new number. The old text stays as it was.' }
      ]
    },
    'docs-as-code': {
      facts: [
        ['Docs as code', 'Writing docs in plain-text files kept in version control and built and checked like code'],
        ['Static site generator', 'A tool that turns Markdown files into a website'],
        ['Prose linter', 'A tool that checks writing against style rules, for example Vale'],
        ['Preview deploy', 'A temporary site built from a pull request so reviewers see the real page']
      ],
      pitfalls: [
        'Moving docs into the repo but not into the review process.',
        'So many lint rules that people turn the linter off.',
        'Shutting out writers who are not comfortable with Git, without any help or training.'
      ],
      uses: [
        'Developer docs for APIs, SDKs and command-line tools.',
        'Internal runbooks kept next to the service they describe.',
        'Open-source projects where anyone can send a fix.'
      ],
      interview: [
        { q: 'What are the benefits of docs as code?', a: 'Docs change in the same pull request as the code, get reviewed, are checked automatically for style and broken links, and are versioned with each release.' },
        { q: 'How would you measure docs drift?', a: 'Track how many behavior-changing pull requests also update docs, and flag pages much older than the code they describe.' }
      ]
    }
  });
})();
