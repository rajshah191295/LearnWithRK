/* Technical Writing track: Real world lessons (level 'pro'): the blameless postmortem, breaking changes and
 * migration guides, docs for a Japanese client.
 * Stage is 800 x 450 px. NOTES panel; steps find note lines by key with `N.at('key', ...)` (throws if missing).
 * Steps build on each other; the player replays them on a jump, so deep links match playback.
 * Every class and id starts with tw- (CSS: realworld.css + the shared toolkit in core.css).
 * All people, companies, products and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;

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
  var fmt = function (t, v) { return t.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var meter = function (id, label, t) {
    return '<div class="tw-mrow"><span>' + label + '</span><div class="tw-bar"><i class="tw-fill ' + t + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
  };
  var fill = function (a, id, pct, val) { a.css(id + '-f', 'width', pct + '%'); a.set(id + '-v', val); };

  var S = [];

  /* ======================= 1. The Blameless Postmortem ======================= */
  var PM = notes('incident-postmortem', [
    ['h', '# The Blameless Postmortem'],
    ['l1', 'Learn from an incident so it does not repeat'],
    ['', ''],
    ['h2', '# Facts first'],
    ['f1', '- A timeline in one time zone, with sources'],
    ['f2', '- Impact in numbers: who, how many, how long'],
    ['', ''],
    ['h3', '# Blameless language'],
    ['b1', '- Describe systems and decisions, not people'],
    ['b2', '- Ask why the mistake was easy to make'],
    ['', ''],
    ['h4', '# Causes'],
    ['c1', '- Trigger, root cause, contributing factors'],
    ['', ''],
    ['h5', '# Action items'],
    ['a1', '- Each one has an owner and a due date'],
    ['a2', '- Fix the system; “be careful” is not a fix'],
    ['', ''],
    ['h6', '# Share it'],
    ['s1', '- Summary first, then publish to every team']
  ]);
  var mins = function (s) { var p = s.split(':'); return +p[0] * 60 + +p[1]; };
  var PM_EV = [
    { t: '13:58', what: 'config deployed', c: 'amber' },
    { t: '14:02', what: 'errors start', c: 'red' },
    { t: '14:19', what: 'tickets spike', c: 'red' },
    { t: '14:31', what: 'alert fires', c: 'amber' },
    { t: '14:44', what: 'rollback', c: 'blue' },
    { t: '14:49', what: 'back to normal', c: 'green' }
  ];
  var PM_TRY = 18800, PM_FAIL = 2256;
  var PM_DUR = mins(PM_EV[5].t) - mins(PM_EV[1].t), PM_DET = mins(PM_EV[3].t) - mins(PM_EV[1].t);
  var PM_PCT = Math.round(PM_FAIL / PM_TRY * 100);
  if (PM_DUR !== 47 || PM_DET !== 29 || PM_PCT !== 12 || PM_FAIL * 100 !== PM_PCT * PM_TRY) throw new Error('incident-postmortem: data drifted');
  var PM_X0 = mins('13:40'), pmX = function (t) { return 40 + (mins(t) - PM_X0) * 10; };
  var pmEv = PM_EV.map(function (e, k) {
    var up = k % 2 === 0, x = pmX(e.t);
    var inner = up ? '<b>' + e.t + '</b><small>' + e.what + '</small><i></i>' : '<i></i><b>' + e.t + '</b><small>' + e.what + '</small>';
    return I('tw-pm-e' + k, x - 50, up ? 42 : 71, inner, { w: 100, cls: 'tw-pm-ev ' + e.c + (up ? ' tw-up' : '') + ' hidden' });
  }).join('');
  S.push({
    level: 'pro', id: 'incident-postmortem', title: 'The Blameless Postmortem', pillar: 'Incidents', file: 'incident-postmortem.md',
    tag: 'Facts, impact in numbers, <b>blameless</b> causes and owned action items: a postmortem that stops the next outage.',
    code: PM.code,
    html:
      I('tw-pm-tl', 14, 18, '<div class="hd">timeline · JST</div>', { w: 770, h: 112, cls: 'card gray hidden' }) +
      I('tw-pm-ax', 40, 76, '', { w: 700, cls: 'tw-pm-axis hidden' }) +
      I('tw-pm-win', pmX(PM_EV[1].t), 68, '', { w: pmX(PM_EV[5].t) - pmX(PM_EV[1].t), cls: 'tw-pm-win hidden' }) +
      pmEv +
      I('tw-pm-imp', 14, 142, '<div class="hd">impact</div><div class="tw-pm-num">' + PM_DUR + ' min<small>checkout failing</small></div>' +
        '<div class="tw-pm-num">' + num(PM_FAIL) + ' · ' + PM_PCT + '%<small>failed checkouts</small></div>', { w: 250, cls: 'card red hidden' }) +
      I('tw-pm-bl', 280, 142, '<div class="hd">summary sentence</div><div class="tw-ln tw-bad" id="tw-pm-b0">Kenji pushed a bad config and broke checkout.</div>' +
        '<div class="tw-ln tw-good tw-off" id="tw-pm-b1">A config change cut the payment timeout from 3,000 ms to 300 ms. Nothing checked the value before deploy.</div>',
        { w: 504, cls: 'card gray hidden' }) +
      I('tw-pm-ca', 14, 262, '<div class="hd">causes</div><div class="tw-ln"><b>Trigger:</b> timeout set to 300 ms</div>' +
        '<div class="tw-ln"><b>Root cause:</b> config values are not validated</div>' +
        '<div class="tw-ln"><b>Contributing:</b> alerts only fire on a full outage</div>', { w: 380, cls: 'card amber tw-pm-ca hidden' }) +
      I('tw-pm-ac', 410, 262, '<div class="hd">action items</div>' +
        '<div class="tw-ln tw-strike" id="tw-pm-a0">Be more careful with config</div>' +
        '<div class="tw-ln" id="tw-pm-a1">Range check for timeouts in CI<span>Ren</span><span>2027-01-15</span></div>' +
        '<div class="tw-ln" id="tw-pm-a2">Alert at 2% errors for 5 min<span>Emi</span><span>2027-01-10</span></div>' +
        '<div class="tw-ln" id="tw-pm-a3">Canary rollout for config<span>Ken</span><span>2027-02-01</span></div>', { w: 374, cls: 'card green tw-pm-act hidden' }) +
      I('tw-pm-share', 14, 374, '<span class="chip blue">summary first</span><span class="chip blue">shared with all engineering</span>', { w: 390, cls: 'tw-chips hidden' }) +
      moral('tw-pm-moral', 'Fix the system, not the person'),
    steps: [
      { line: PM.at('h', 'l1'), say: 'At Hoshi Pay, checkout failed for part of an afternoon. The team writes a <b>postmortem</b> so it does not happen again.', run: function (a) {
        a.show('tw-pm-tl tw-pm-ax tw-pm-win');
      }, wait: 3600 },
      { line: PM.at('h2', 'f1'), say: '<b>Facts first</b>: a timeline in one time zone (JST), each line taken from the deploy log, alerts or chat.', run: function (a) {
        PM_EV.forEach(function (e, k) { a.later(250 * k, function () { a.show('tw-pm-e' + k); }); });
      }, wait: 4200 },
      { line: PM.at('f2'), say: '<b>Impact in numbers</b>: ' + PM_DUR + ' minutes, ' + num(PM_FAIL) + ' of ' + num(PM_TRY) + ' checkouts failed (' + PM_PCT + '%). The alert came ' + PM_DET + ' minutes late.', run: function (a) {
        a.show('tw-pm-imp'); a.flash('tw-pm-e3');
      }, wait: 4200 },
      { line: PM.at('h3', 'b1'), say: 'The first draft of the summary <b>blames a person</b>. People who fear blame hide details, and the real cause stays.', run: function (a) {
        a.show('tw-pm-bl'); tone(a, 'tw-pm-bl', 'red');
      }, wait: 3800 },
      { line: PM.at('b2'), say: 'Rewrite it about the <b>system</b>: what changed and why it was easy. Anyone could have typed 300; nothing stopped it.', run: function (a) {
        a.add('tw-pm-b0', 'tw-strike'); a.rm('tw-pm-b1', 'tw-off'); tone(a, 'tw-pm-bl', 'green');
      }, wait: 4000 },
      { line: PM.at('h4', 'c1'), say: 'Separate the <b>trigger</b> (the bad value), the <b>root cause</b> (no validation) and a <b>contributing factor</b> (late alerts).', run: function (a) {
        a.show('tw-pm-ca');
      }, wait: 4000 },
      { line: PM.at('h5', 'a1', 'a2'), say: 'Each <b>action item</b> has an owner and a date, and changes the system. “Be more careful” is crossed out: it is not a fix.', run: function (a) {
        a.show('tw-pm-ac'); a.flash('tw-pm-a1 tw-pm-a2 tw-pm-a3');
      }, wait: 4200 },
      { line: PM.at('h6', 's1'), say: 'Put a short <b>summary first</b>, then share it with every team. Other services may have the same gap.', run: function (a) {
        a.show('tw-pm-share');
      }, wait: 3600 },
      { say: 'Fix the <b>system</b>, not the person.', run: function (a) {
        a.show('tw-pm-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 2. Breaking Changes and Migration Guides ======================= */
  var MG = notes('migration-guide', [
    ['h', '# Breaking Changes and Migration Guides'],
    ['l1', 'Nobody should learn about it from an error'],
    ['', ''],
    ['h2', '# Find who is affected'],
    ['w1', '- Use real usage data, not guesses'],
    ['', ''],
    ['h3', '# A timeline with dates'],
    ['t1', '- Announce, deprecate, then remove'],
    ['t2', '- Give the slowest big customer enough time'],
    ['', ''],
    ['h4', '# The migration guide'],
    ['g1', '- Who must act, and by when'],
    ['g2', '- Before and after, side by side'],
    ['g3', '- Steps, then how to check it worked'],
    ['', ''],
    ['h5', '# Say it in many places'],
    ['c1', '- Email, changelog, dashboard banner'],
    ['c2', '- A Sunset header on old API responses'],
    ['c3', '- Reminders as the date gets closer']
  ]);
  var MG_KEYS = 1240, MG_V1 = 96;
  var MG_PCT = Math.round(MG_V1 / MG_KEYS * 100);
  var MG_D = [[2027, 1, 15], [2027, 2, 1], [2027, 7, 31]];
  var utc = function (d) { return Date.UTC(d[0], d[1] - 1, d[2]); };
  var MG_DAYS = (utc(MG_D[2]) - utc(MG_D[0])) / 864e5;
  var MG_SUNSET = new Date(Date.UTC(2027, 6, 31, 23, 59, 59)).toUTCString();
  var MG_LEFT = [96, 41, 9, 0];
  if (MG_PCT !== 8 || MG_DAYS !== 197 || MG_SUNSET.indexOf('31 Jul 2027') < 0) throw new Error('migration-guide: data drifted');
  var ymd = function (d) { return d[0] + '-' + ('0' + d[1]).slice(-2) + '-' + ('0' + d[2]).slice(-2); };
  var MG_MS = [['announce', 'blue'], ['deprecated · warnings', 'amber'], ['removed', 'red']];
  var mgMs = MG_MS.map(function (m, k) {
    return I('tw-mg-m' + k, 296 + k * 164, 46, '<b>' + ymd(MG_D[k]) + '</b><small>' + m[0] + '</small>', { w: 140, cls: 'tw-mg-ms ' + m[1] + ' hidden' });
  }).join('');
  S.push({
    level: 'pro', id: 'migration-guide', title: 'Breaking Changes and Migration Guides', pillar: 'Change', file: 'migration-guide.md',
    tag: 'Find who is affected, set <b>dated milestones</b>, write a before-and-after guide, and say it everywhere users look.',
    code: MG.code,
    html:
      I('tw-mg-use', 14, 18, '<div class="hd">API keys · last 30 days</div>' + meter('tw-mg-u0', 'all keys', 'blue') + meter('tw-mg-u1', 'still v1', 'red'),
        { w: 262, cls: 'card gray hidden' }) +
      I('tw-mg-tl', 286, 18, '<div class="hd">timeline · /v1/orders</div>', { w: 498, h: 108, cls: 'card gray hidden' }) +
      mgMs +
      I('tw-mg-days', 296, 98, '', { w: 478, cls: 'tw-sub hidden' }) +
      I('tw-mg-err', 60, 70, '404 at 2 a.m.', { cls: 'tw-tag red hidden' }) +
      I('tw-mg-g', 14, 140, '<div class="hd" id="tw-mg-gh">Migration guide: v1 → v2 orders</div>' +
        '<div class="tw-ln tw-off" id="tw-mg-who"><b>Who:</b> anyone calling <code>/v1/orders</code> · <b>By:</b> ' + ymd(MG_D[2]) + '</div>' +
        '<div class="tw-mg-ba tw-off" id="tw-mg-ba"><div class="tw-mg-old"><em>before (v1)</em>GET /v1/orders?page=3</div><div class="tw-mg-new"><em>after (v2)</em>GET /v2/orders?cursor=c_81f</div></div>' +
        '<div class="tw-ln tw-off" id="tw-mg-s1">1. Replace <code>page</code> with the <code>next_cursor</code> from each response.</div>' +
        '<div class="tw-ln tw-off" id="tw-mg-s2">2. Stop when <code>next_cursor</code> is empty.</div>' +
        '<div class="tw-ln tw-good tw-off" id="tw-mg-ck">Check: no <code>Sunset</code> header in your responses.</div>',
        { w: 480, cls: 'card gray tw-mg hidden' }) +
      I('tw-mg-ch', 510, 140, '<div class="hd">channels</div><div class="tw-chips"><span class="chip blue">email to key owners</span><span class="chip blue">changelog</span><span class="chip blue">dashboard banner</span></div>' +
        '<div class="tw-mg-hdr">Sunset: ' + MG_SUNSET + '</div>' +
        '<div class="tw-chips tw-off" id="tw-mg-rem" style="margin-top:6px"><span class="chip amber">90 days left</span><span class="chip amber">30</span><span class="chip red">7</span></div>',
        { w: 274, cls: 'card purple hidden' }) +
      I('tw-mg-left', 510, 304, meter('tw-mg-l', 'v1 keys', 'red'), { w: 274, cls: 'card gray hidden' }) +
      moral('tw-mg-moral', 'No one should learn about it from an error'),
    steps: [
      { line: MG.at('h', 'l1'), say: 'Kumo must retire its old <b>v1 orders API</b>. Done badly, customers find out from a 404 in the middle of the night.', run: function (a) {
        a.show('tw-mg-err'); a.flash('tw-mg-err', 'shake');
      }, wait: 3600 },
      { line: MG.at('h2', 'w1'), say: 'First, <b>who is affected?</b> Usage data says ' + MG_V1 + ' of ' + num(MG_KEYS) + ' active keys still call v1: about ' + MG_PCT + '%. Now you know whom to tell.', run: function (a) {
        a.hide('tw-mg-err'); a.show('tw-mg-use');
        fill(a, 'tw-mg-u0', 100, num(MG_KEYS)); fill(a, 'tw-mg-u1', MG_PCT, MG_V1 + ' · ' + MG_PCT + '%');
      }, wait: 4200 },
      { line: MG.at('h3', 't1'), say: 'Set a <b>timeline with real dates</b>: announce, deprecate with warnings, then remove.', run: function (a) {
        a.show('tw-mg-tl'); [0, 1, 2].forEach(function (k) { a.later(250 * k, function () { a.show('tw-mg-m' + k); }); });
      }, wait: 3800 },
      { line: MG.at('t2'), say: 'From announcement to removal is <b>' + MG_DAYS + ' days</b>: enough for a big customer that ships only once a quarter.', run: function (a) {
        a.show('tw-mg-days'); a.set('tw-mg-days', fmt('{d} days from announcement to removal · covers two quarterly releases', { d: MG_DAYS }));
      }, wait: 4000 },
      { line: MG.at('h4', 'g1'), say: 'The <b>migration guide</b> opens with who must act and by when, so readers know in one line if it is for them.', run: function (a) {
        a.show('tw-mg-g'); a.rm('tw-mg-who', 'tw-off'); tone(a, 'tw-mg-g', 'blue');
      }, wait: 3800 },
      { line: MG.at('g2'), say: 'Then <b>before and after</b>, side by side. Page numbers become a cursor.', run: function (a) {
        a.rm('tw-mg-ba', 'tw-off'); a.flash('tw-mg-ba');
      }, wait: 3400 },
      { line: MG.at('g3'), say: 'Short <b>steps</b>, then a way to <b>check</b> the move worked. Readers can be sure they are done.', run: function (a) {
        a.rm('tw-mg-s1 tw-mg-s2 tw-mg-ck', 'tw-off'); tone(a, 'tw-mg-g', 'green');
      }, wait: 3800 },
      { line: MG.at('h5', 'c1', 'c2'), say: 'Say it <b>where users look</b>: email, the changelog, a dashboard banner, and a <b>Sunset</b> header on every v1 response (RFC 8594).', run: function (a) {
        a.show('tw-mg-ch');
      }, wait: 4200 },
      { line: MG.at('c3'), say: 'Send <b>reminders</b> at 90, 30 and 7 days. The keys still on v1 drop from ' + MG_LEFT[0] + ' to ' + MG_LEFT[3] + ' by the removal date.', run: function (a) {
        a.rm('tw-mg-rem', 'tw-off'); a.show('tw-mg-left');
        MG_LEFT.forEach(function (n, k) { a.later(450 * k, function () { fill(a, 'tw-mg-l', Math.round(n / MG_LEFT[0] * 100), String(n)); }); });
      }, wait: 4200 },
      { say: 'No one should learn about it <b>from an error</b>.', run: function (a) {
        a.show('tw-mg-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 3. Docs for a Japanese Client ======================= */
  var JP = notes('docs-for-japan', [
    ['h', '# Docs for a Japanese Client'],
    ['l1', 'Formal, versioned, reviewed line by line'],
    ['', ''],
    ['h2', '# The document set'],
    ['d1', '- 要件定義書: requirements definition'],
    ['d2', '- 基本設計書: basic (external) design'],
    ['d3', '- 詳細設計書: detailed (internal) design'],
    ['', ''],
    ['h3', '# Revision history first'],
    ['r1', '- 改訂履歴: version, date, author, change'],
    ['', ''],
    ['h4', '# Review comments'],
    ['k1', '- 指摘事項: every comment gets an ID'],
    ['k2', '- Track each one until it is closed'],
    ['', ''],
    ['h5', '# English that translates well'],
    ['e1', '- Short sentences, no idioms'],
    ['e2', '- One term per concept (用語集, glossary)'],
    ['e3', '- Dates as 2027/04/05, times in JST']
  ]);
  /* 12 review comments: 9 fixed in the doc, 2 answered (no change needed), 1 waits for the client's decision */
  var JP_FIX = 9, JP_ANS = 2, JP_WAIT = 1, JP_N = 12;
  if (JP_FIX + JP_ANS + JP_WAIT !== JP_N) throw new Error('docs-for-japan: data drifted');
  var JP_DOCS = [['要件定義書', 'requirements'], ['基本設計書', 'basic design'], ['詳細設計書', 'detailed design']];
  var jpDocs = JP_DOCS.map(function (d, k) {
    return I('tw-jp-d' + k, 14, 18 + k * 47, d[0] + '<small>' + d[1] + '</small>', { w: 150, cls: 'card gray tw-jp-doc hidden' });
  }).join('');
  var JP_REV = [
    ['tw-jp-v0', '0.9', '2027/03/10', 'Arjun', 'First draft'],
    ['tw-jp-v1', '1.0', '2027/03/24', 'Arjun', 'Reflected review comments #1–#12 (except #7)'],
    ['tw-jp-v2', '1.1', '2027/04/02', 'Mei', '#7: retry rule decided by client']
  ];
  var jpIds = '';
  for (var n = 1; n <= JP_N; n++) jpIds += '<i id="tw-jp-i' + n + '">#' + n + '</i>';
  S.push({
    level: 'pro', id: 'docs-for-japan', title: 'Docs for a Japanese Client', pillar: 'Japan', file: 'docs-for-japan.md',
    tag: 'A formal document set, a <b>revision history</b>, every review comment tracked to closure, and English that <b>translates cleanly</b>.',
    code: JP.code,
    html:
      jpDocs +
      I('tw-jp-rev', 184, 18, '<div class="hd">改訂履歴 · revision history</div><table class="tw-jp-tb"><tr><th>ver</th><th>date</th><th>author</th><th>change</th></tr>' +
        JP_REV.map(function (r) { return '<tr class="tw-off" id="' + r[0] + '"><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + r[4] + '</td></tr>'; }).join('') + '</table>',
        { w: 600, cls: 'card gray hidden' }) +
      I('tw-jp-rv', 14, 162, '<div class="hd">指摘事項 · review comments</div><div class="tw-jp-ids">' + jpIds + '</div><div class="tw-sub" id="tw-jp-cnt"></div>',
        { w: 300, cls: 'card gray hidden' }) +
      I('tw-jp-tr', 330, 162, '<div class="hd">English for translation</div>' +
        '<div class="tw-ln tw-bad" id="tw-jp-t0">We’ll circle back on the retry stuff ASAP.</div>' +
        '<div class="tw-ln tw-off" id="tw-jp-mt">Machine translation: “circle back”? “stuff”? “ASAP” = when?</div>' +
        '<div class="tw-ln tw-good tw-off" id="tw-jp-t1">We will send the retry design by 2027/04/05 17:00 JST.</div>' +
        '<div class="tw-ln tw-off" id="tw-jp-gl"><b>用語集:</b> user / customer / member → <b>member (会員)</b> everywhere</div>' +
        '<div class="tw-ln tw-off" id="tw-jp-dt"><b>04/05</b> = 5 April or 4 May? → <b>2027/04/05</b></div>',
        { w: 454, cls: 'card gray tw-jp-tr hidden' }) +
      moral('tw-jp-moral', 'Version it, track every comment, write to be translated'),
    steps: [
      { line: JP.at('h', 'l1', 'h2', 'd1', 'd3'), say: 'Sora Systems builds an ordering system for <b>Midori Mart</b>, a retailer in Japan. The client expects a formal document set, step by step.', run: function (a) {
        [0, 1, 2].forEach(function (k) { a.later(200 * k, function () { a.show('tw-jp-d' + k); }); });
      }, wait: 4000 },
      { line: JP.at('d2'), say: 'This month the deliverable is the <b>基本設計書</b>, the basic design: screens, data and interfaces, as the client will see them.', run: function (a) {
        tone(a, 'tw-jp-d0', 'green'); tone(a, 'tw-jp-d1', 'blue'); a.flash('tw-jp-d1');
      }, wait: 3800 },
      { line: JP.at('h3', 'r1'), say: 'The document opens with a <b>改訂履歴</b>, a revision history: version, date, author and what changed.', run: function (a) {
        a.show('tw-jp-rev'); a.rm('tw-jp-v0', 'tw-off');
      }, wait: 3800 },
      { line: JP.at('h4', 'k1'), say: 'The client reviews it line by line and sends back <b>' + JP_N + ' 指摘事項</b>, review comments. Each one gets an ID.', run: function (a) {
        a.show('tw-jp-rv'); tone(a, 'tw-jp-rv', 'red'); a.text('tw-jp-cnt', fmt('{n} open', { n: JP_N }));
      }, wait: 3800 },
      { line: JP.at('k2'), say: 'Each comment is tracked: ' + JP_FIX + ' fixed, ' + JP_ANS + ' answered with a reason, and <b>#7 waits</b> for the client’s decision. Version 1.0 says so.', run: function (a) {
        for (var n = 1; n <= JP_N; n++) a.add('tw-jp-i' + n, n === 7 ? 'tw-wait' : n === 3 || n === 10 ? 'tw-ans' : 'tw-done');
        a.text('tw-jp-cnt', fmt('{f} fixed · {a} answered · {w} waiting', { f: JP_FIX, a: JP_ANS, w: JP_WAIT })); tone(a, 'tw-jp-rv', 'amber');
        a.rm('tw-jp-v1', 'tw-off'); a.add('tw-jp-v1', 'tw-new');
      }, wait: 4400 },
      { line: JP.at('h5', 'e1'), say: 'Many readers use <b>machine translation</b>. Idioms like “circle back” and vague words like “ASAP” come out unclear.', run: function (a) {
        a.show('tw-jp-tr'); a.rm('tw-jp-mt', 'tw-off'); a.add('tw-jp-mt', 'tw-hi');
      }, wait: 4000 },
      { line: JP.at('e1'), say: 'Rewrite it: a <b>short sentence</b> with an exact date and time. It translates cleanly, and it is a promise.', run: function (a) {
        a.add('tw-jp-t0', 'tw-strike'); a.add('tw-jp-mt', 'tw-off'); a.rm('tw-jp-t1', 'tw-off'); tone(a, 'tw-jp-tr', 'green');
      }, wait: 3800 },
      { line: JP.at('e2', 'e3'), say: 'Keep a <b>glossary</b> with one term per concept, and write dates the Japanese way, year first. “04/05” means different days in different countries.', run: function (a) {
        a.rm('tw-jp-gl tw-jp-dt', 'tw-off');
        a.add('tw-jp-i7', 'tw-done'); a.rm('tw-jp-i7', 'tw-wait'); a.rm('tw-jp-v1', 'tw-new'); a.rm('tw-jp-v2', 'tw-off'); a.add('tw-jp-v2', 'tw-new');
        tone(a, 'tw-jp-rv', 'green'); a.text('tw-jp-cnt', fmt('all {n} closed in v1.1', { n: JP_N }));
      }, wait: 4400 },
      { say: '<b>Version it</b>, track every comment, and write to be translated.', run: function (a) {
        a.show('tw-jp-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'incident-postmortem': {
      facts: [
        ['Postmortem', 'A written review after an incident: what happened, the impact, the causes and the fixes'],
        ['Blameless', 'Focusing on systems and conditions, so people share details without fear'],
        ['Trigger vs root cause', 'The event that set it off vs the weakness that let it cause harm'],
        ['Time to detect', 'How long from the start of the problem until someone knew about it']
      ],
      pitfalls: [
        'Naming a person as the cause, which teaches people to hide mistakes.',
        'Action items with no owner or date, which never get done.',
        'Waiting weeks to write it, when memories and logs have faded.'
      ],
      uses: [
        'Outages, data loss, security incidents and near misses.',
        'Sharing lessons across teams that run similar systems.',
        'Showing customers and auditors what was fixed.'
      ],
      interview: [
        { q: 'What does “blameless” mean in a postmortem?', a: 'We assume people acted reasonably with what they knew, and we ask why the system let the mistake happen and cause harm, so the fix changes the system.' },
        { q: 'What makes a good action item?', a: 'It is specific, has one owner and a due date, and changes the system, such as a check, an alert or a safer default, not “be careful”.' }
      ]
    },
    'migration-guide': {
      facts: [
        ['Breaking change', 'A change that makes existing user code or workflows stop working'],
        ['Deprecation', 'An announcement that something still works but will be removed'],
        ['Sunset header', 'An HTTP response header (RFC 8594) that gives the date a resource is expected to stop working'],
        ['Migration guide', 'A page that shows who is affected, before and after, and the steps to move']
      ],
      pitfalls: [
        'Announcing only in the changelog, which most users never read.',
        'A deadline too short for customers with slow release cycles.',
        'Removing on the date without checking who is still on the old version.'
      ],
      uses: [
        'Retiring old API versions or SDK methods.',
        'Changing a file format, a database schema or a default setting.',
        'Moving users from an old product plan to a new one.'
      ],
      interview: [
        { q: 'How do you plan the removal of an old API?', a: 'Measure who still uses it, set dated milestones, publish a migration guide with before and after, warn in many channels including response headers, and send reminders.' },
        { q: 'What goes at the top of a migration guide?', a: 'Who must act and by when, so each reader knows at once if it applies to them.' }
      ]
    },
    'docs-for-japan': {
      facts: [
        ['要件定義書', 'Requirements definition: what the system must do, agreed with the client'],
        ['基本設計書', 'Basic design: screens, data, interfaces, as seen from outside'],
        ['詳細設計書', 'Detailed design: the internal design developers build from'],
        ['改訂履歴', 'Revision history table at the front: version, date, author, change'],
        ['指摘事項', 'Review comments, usually tracked in a list with IDs until each one is closed']
      ],
      pitfalls: [
        'Silently changing a delivered document without a new version and history row.',
        'Closing a review comment without telling the reviewer how it was handled.',
        'Idioms, abbreviations and ambiguous dates that machine translation gets wrong.'
      ],
      uses: [
        'System integration (SI) projects with Japanese clients.',
        'Offshore teams delivering design documents to Japan.',
        'Bilingual specs, where English and Japanese versions must match.'
      ],
      interview: [
        { q: 'How do you handle a long list of client review comments?', a: 'Give each an ID, record the action (fixed, answered, needs a decision), reply to each one, and show the changes in the next version’s revision history.' },
        { q: 'How do you write English that will be translated into Japanese?', a: 'Short sentences, no idioms, one term per concept from a shared glossary, and unambiguous dates and times with the time zone.' }
      ]
    }
  });
})();
