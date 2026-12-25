/* Business Analysis & Requirements track: Real world lessons (level 'pro').
 * 10. Running a discovery workshop in Japan · 11. Requirements definition in Japanese SI projects ·
 * 12. UAT, a late change and the go/no-go call.
 * Stage is 800 x 450 px. Notes panel; steps find note lines by fixed keys. Every step paints its full end state.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * Contract and standards notes are general education, not legal advice: check the official source.
 * People, companies and figures are fictional examples. Every class and id starts with bza- (CSS: realworld.css). */
(function () {
  'use strict';
  /* ---------- helpers (the same block opens every level file) ---------- */
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var fmt = function (s) { var args = arguments; return String(s).replace(/\{(\d+)\}/g, function (m, k) { return args[+k + 1]; }); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var check = function (ok, name) { if (!ok) throw new Error('bza-data-' + name); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="bza-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('bza-note-' + name + '-' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var stage = function (pre) {
    var items = [], wl = [];
    var full = function (s) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { return pre + k; }); };
    return {
      id: function (k) { return pre + k; },
      I: function (k, x, y, html, o) { o = o || {}; var c = Object.assign({}, o); c.cls = (o.cls || '') + ' hidden'; items.push(pre + k); return I(pre + k, x, y, html, c); },
      W: function (k, d, o) { wl.push(pre + k); return wire(pre + k, d, o || {}); },
      paint: function (a, on, won) {
        var keep = {}, shown = full(on);
        shown.forEach(function (k) { keep[k] = 1; });
        var off = items.filter(function (k) { return !keep[k]; });
        if (off.length) a.hide(off);
        if (shown.length) a.show(shown);
        var wk = {};
        full(won).forEach(function (k) { wk[k] = 1; });
        wl.forEach(function (k) { if (wk[k]) a.draw(k); else a.rm(k, 'drawn'); });
      },
      tone: function (a, k, t) { var i = full(k); a.rm(i, TONES); if (t) a.add(i, t); },
      mark: function (a, all, on, c) {
        var keep = {};
        full(on).forEach(function (k) { keep[k] = 1; });
        full(all).forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
      }
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var names = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var moral = function (X, text) { return X.I('moral', 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral bza-moral' }); };

  var S = [];
  var jp = function (j, r, e) { return '<span class="bza-jp">' + j + '</span> <span class="bza-ro">' + r + '</span>' + (e ? '<small>' + e + '</small>' : ''); };

  /* ======================= 10. Running a discovery workshop in Japan ======================= */
  (function () {
    var X = stage('bza-w-');
    var N = notes('discovery-workshop', [
      ['h1', '# Hoshino Butsuryu · dispatch planning (fictional)'],
      ['n1', 'Before: 根回し nemawashi, 1:1 talks with each chief'],
      ['n2', 'Nobody should be surprised in the room'],
      ['b1', ''],
      ['h2', '# Agenda · 150 minutes, timeboxed'],
      ['a1', 'Goal 15 · as-is 40 · silent writing 20 · group 30'],
      ['a2', 'Break 10 · dot vote 15 · next steps 20'],
      ['b2', ''],
      ['h3', '# Silent writing → affinity groups'],
      ['s1', 'Everyone writes first: 36 notes from 8 people'],
      ['s2', '5 groups: 11 · 9 · 7 · 5 · 4'],
      ['b3', ''],
      ['h4', '# Dot vote · 8 people × 3 dots = 24'],
      ['v1', 'Late-truck re-planning 9 · driver hours 7'],
      ['v2', 'Top two = 16 of 24 dots (67%)'],
      ['b4', ''],
      ['h5', '# After'],
      ['f1', '議事録 gijiroku (minutes) the same day'],
      ['f2', 'Budget? Plan time for the 稟議 ringi approval'],
      ['b5', ''],
      ['h6', '# Takeaway'],
      ['m1', 'Prepare before, let everyone write, decide by data']
    ]);
    /* agenda: [block, minutes, tone] */
    var AG = [['Goal & rules', 15, 'purple'], ['As-is walk-through', 40, 'blue'], ['Silent writing', 20, 'amber'], ['Grouping', 30, 'green'],
      ['Break', 10, 'gray'], ['Dot vote', 15, 'red'], ['Next steps', 20, 'purple']];
    var TOTAL = sum(AG.map(function (g) { return g[1]; })), PXM = 5;
    /* affinity groups: [theme, notes, dots] */
    var GR = [['Re-planning when trucks are late', 11, 9, 'red'], ['Driver hours tracked on paper', 9, 7, 'amber'], ['Customers phone for arrival times', 7, 4, 'blue'],
      ['Many spreadsheet versions', 5, 3, 'green'], ['Other', 4, 1, 'gray']];
    var PEOPLE = 8, DOTS = 3, NOTES = sum(GR.map(function (g) { return g[1]; })), VOTES = sum(GR.map(function (g) { return g[2]; }));
    var TOP2 = GR[0][2] + GR[1][2], TOP_PCT = Math.round(100 * TOP2 / VOTES);
    check(TOTAL === 150 && NOTES === 36 && VOTES === PEOPLE * DOTS && TOP2 === 16 && TOP_PCT === 67, 'discovery-workshop');
    /* note positions: free grid (silent writing) and clustered (affinity) */
    var NOTE = [];
    GR.forEach(function (g, gi) { for (var i = 0; i < g[1]; i++) NOTE.push({ g: gi, i: i }); });
    var FREE = NOTE.map(function (n, k) { return { x: 70 + (k * 7 % 9) * 74, y: 130 + Math.floor(k / 9) * 46 }; });
    var CLU = NOTE.map(function (n) { return { x: 26 + n.g * 154 + (n.i % 4) * 34, y: 190 + Math.floor(n.i / 4) * 30 }; });
    var CHIEF = [['Dispatch chief', 60, 120], ['Driver chief', 580, 120], ['Warehouse chief', 60, 280], ['Sales chief', 580, 280]];
    var x0 = 20;
    var html =
      X.I('ba', 340, 190, '<i></i>Business analyst', { w: 120, cls: 'bza-who blue' }) +
      CHIEF.map(function (c, k) { return X.I('ch' + k, c[1], c[2], '<i></i>' + c[0], { w: 160, cls: 'bza-who gray' }); }).join('') +
      X.I('nem', 220, 40, jp('根回し', 'nemawashi', 'Quiet one-to-one talks before the meeting: hear concerns early, so nobody is surprised in the room.'), { w: 360, cls: 'bza-box purple' }) +
      AG.map(function (g, k) {
        var x = x0; x0 += g[1] * PXM;
        return X.I('ag' + k, x, 30, g[0] + fmt('<small>{0} min</small>', g[1]), { w: g[1] * PXM - 3, h: 58, cls: 'bza-seg ' + g[2] });
      }).join('') +
      X.I('agt', 20, 92, fmt('Agenda: <b>{0} minutes</b>, every block timeboxed', TOTAL), { w: 760, cls: 'bza-cap' }) +
      NOTE.map(function (n, k) { return X.I('nt' + k, FREE[k].x, FREE[k].y, '', { w: 28, h: 22, cls: 'bza-note ' + GR[n.g][3] }); }).join('') +
      X.I('why', 70, 330, 'Writing first lets junior staff add ideas before senior voices set the tone.', { w: 660, cls: 'bza-tag amber' }) +
      GR.map(function (g, k) { return X.I('gh' + k, 20 + k * 154, 122, g[0] + fmt('<small>{0} notes</small>', g[1]), { w: 146, h: 60, cls: 'bza-box ' + g[3] }); }).join('') +
      GR.map(function (g, k) { return X.I('dv' + k, 20 + k * 154, 290, '<span class="bza-dots">' + '●'.repeat(g[2]) + '</span> <b>' + g[2] + '</b>', { w: 146, cls: 'bza-box bza-ctr ' + g[3] }); }).join('') +
      X.I('top', 20, 350, fmt('Top two themes: <b>{0} of {1}</b> dots ({2}%). They become the project’s first scope.', TOP2, VOTES, TOP_PCT), { w: 760, cls: 'bza-tag green' }) +
      X.I('min', 20, 122, hd('Same day') + jp('議事録', 'gijiroku', 'Minutes: decisions, open questions, actions with an owner and a date.'), { w: 370, cls: 'bza-box blue' }) +
      X.I('rin', 410, 122, hd('If budget is needed') + jp('稟議', 'ringi', 'A written proposal circulated for approval up the chain. Plan time for it in the schedule.'), { w: 370, cls: 'bza-box purple' }) +
      moral(X, 'Prepare before, let everyone write, decide by data');
    var AGS = names('ag', AG.length) + ' agt', NTS = names('nt', NOTE.length), GHS = names('gh', 5), DVS = names('dv', 5);
    var notesAt = function (a, mode) { NOTE.forEach(function (n, k) { var p = mode === 'free' ? FREE[k] : CLU[k]; a.move(X.id('nt' + k), p.x, p.y); }); };
    var hot = function (a, on) { X.mark(a, AG.map(function (g, k) { return 'ag' + k; }).join(' '), on, 'bza-on'); };
    S.push({
      level: 'pro', id: 'discovery-workshop', title: 'Running a Discovery Workshop in Japan', pillar: 'Facilitation', file: 'workshop.md',
      tag: 'Prepare with <b>nemawashi</b>, timebox the agenda, let everyone write, then let the votes set the scope.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'n1', 'n2'), say: 'Hoshino Butsuryu wants to replace its dispatch planning. Before the workshop, the analyst meets each section chief <b>one to one</b>.', run: function (a) {
          X.paint(a, 'ba nem ' + names('ch', 4));
          [0, 1, 2, 3].forEach(function (k) { a.later(k * 350, function () { a.send(X.id('ba'), X.id('ch' + k), 'concerns?'); }); });
        }, wait: 4200 },
        { line: N.at('h2', 'a1', 'a2'), say: 'The agenda is <b>150 minutes</b>, every block timeboxed, and shared in advance so people can prepare.', run: function (a) {
          X.paint(a, AGS); hot(a, '');
        }, wait: 3800 },
        { line: N.at('h3', 's1'), say: 'In <b>silent writing</b>, everyone writes one idea per note: 36 notes from 8 people in 20 minutes.', run: function (a) {
          X.paint(a, AGS + ' ' + NTS + ' why'); hot(a, 'ag2'); notesAt(a, 'free');
        }, wait: 4000 },
        { line: N.at('s2'), say: 'Then the group sorts the notes into <b>affinity groups</b>: similar ideas together, named by the group.', run: function (a) {
          X.paint(a, AGS + ' ' + NTS + ' ' + GHS); hot(a, 'ag3'); notesAt(a, 'clu');
        }, wait: 4000 },
        { line: N.at('h4', 'v1'), say: 'A <b>dot vote</b>: 8 people with 3 dots each place 24 dots on the themes that hurt most.', run: function (a) {
          X.paint(a, AGS + ' ' + NTS + ' ' + GHS + ' ' + DVS); hot(a, 'ag5'); notesAt(a, 'clu');
        }, wait: 4000 },
        { line: N.at('v2'), say: 'The top two themes take <b>16 of 24</b> dots, 67%. A clear, shared choice instead of the loudest opinion.', run: function (a) {
          X.paint(a, AGS + ' ' + NTS + ' ' + GHS + ' ' + DVS + ' top'); hot(a, 'ag5'); notesAt(a, 'clu');
          X.mark(a, GHS, 'gh0 gh1', 'bza-on');
        }, wait: 4000 },
        { line: N.at('h5', 'f1'), say: 'The <b>gijiroku</b> (minutes) goes out the same day: decisions, open questions and actions with owners and dates.', run: function (a) {
          X.paint(a, AGS + ' min'); hot(a, 'ag6'); X.mark(a, GHS, '', 'bza-on');
        }, wait: 4000 },
        { line: N.at('f2'), say: 'If the next step needs money, a <b>ringi</b> approval may follow. Build that time into the plan.', run: function (a) {
          X.paint(a, AGS + ' min rin'); hot(a, 'ag6'); X.mark(a, GHS, '', 'bza-on');
        }, wait: 3800 },
        { line: N.at('h6', 'm1'), say: 'Talk to people <b>before</b>, let everyone write <b>during</b>, and decide by the votes, not by rank.', run: function (a) {
          X.paint(a, AGS + ' min rin moral'); hot(a, ''); X.mark(a, GHS, '', 'bza-on');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 11. Requirements definition in Japanese SI projects ======================= */
  (function () {
    var X = stage('bza-j-');
    var N = notes('japan-requirements', [
      ['h1', '# Midori Foods (Osaka) × Kansai Systems (fictional)'],
      ['p1', '企画 → 要件定義 → 基本設計 → 詳細設計'],
      ['p2', '  → 製造 → テスト → 受入・検収'],
      ['b1', ''],
      ['h2', '# 要件定義 youken teigi'],
      ['y1', 'The client decides; the vendor helps and writes'],
      ['y2', 'Often 準委任 (effort); build often 請負 (result)'],
      ['y3', 'General education: check the official source'],
      ['b2', ''],
      ['h3', '# 要件定義書 contents'],
      ['d1', 'Business flows 12 · functions 46 · screens 31'],
      ['d2', 'Non-functional: IPA grade, 6 groups'],
      ['b3', ''],
      ['h4', '# 課題管理表 · open issues by week'],
      ['i1', '12 → 9 → 5 → 2 → 0'],
      ['b4', ''],
      ['h5', '# Sign-off'],
      ['s1', '3 reviews → 承認 → baseline v1.0'],
      ['s2', 'After that: 変更要求 with cost and dates'],
      ['s3', 'Glossary for offshore teams: 締め日 · 検収 · 帳票'],
      ['b5', ''],
      ['h6', '# Takeaway'],
      ['m1', 'Agree in writing, freeze, then change by request']
    ]);
    /* phases: [kanji, reading, English, tone] */
    var PH = [['企画', 'kikaku', 'Planning', 'gray'], ['要件定義', 'youken teigi', 'Requirements', 'blue'], ['基本設計', 'kihon sekkei', 'Basic design', 'purple'],
      ['詳細設計', 'shousai sekkei', 'Detailed design', 'purple'], ['製造', 'seizou', 'Build', 'green'], ['テスト', 'tesuto', 'Test', 'amber'], ['受入・検収', 'ukeire, kenshu', 'Acceptance', 'red']];
    /* document contents: [kanji, reading, English, count or ''] */
    var DOC = [['業務フロー', 'gyoumu furoo', 'Business flows', 12], ['機能一覧', 'kinou ichiran', 'Function list', 46], ['画面・帳票一覧', 'gamen, chouhyou ichiran', 'Screens and reports', 31], ['非機能要件', 'hi-kinou youken', 'Non-functional', 6]];
    /* IPA non-functional requirements grade: six groups */
    var NF = [['可用性', 'Availability'], ['性能・拡張性', 'Performance, scalability'], ['運用・保守性', 'Operation, maintenance'], ['移行性', 'Migration'], ['セキュリティ', 'Security'], ['システム環境・エコロジー', 'System environment, ecology']];
    var ISS = [12, 9, 5, 2, 0];
    var GL = [['締め日', 'shimebi', 'closing date for billing'], ['検収', 'kenshu', 'acceptance after inspection'], ['帳票', 'chouhyou', 'business forms and reports']];
    check(PH.length === 7 && NF.length === DOC[3][3] && ISS[0] === 12 && ISS[ISS.length - 1] === 0 && ISS.every(function (v, k) { return !k || v < ISS[k - 1]; }), 'japan-requirements');
    var html =
      PH.map(function (p, k) { return X.I('ph' + k, 20 + k * 109, 26, '<span class="bza-jp">' + p[0] + '</span><small>' + p[2] + '</small>', { w: 103, h: 52, cls: 'bza-box bza-ctr bza-phase ' + p[3] }); }).join('') +
      X.I('own', 20, 110, hd('Who does what') + li('<b>Client</b> (Midori Foods): decides and approves every requirement') + li('<b>Vendor</b> (Kansai Systems): runs sessions, writes the document, checks feasibility'), { w: 440, cls: 'bza-box blue' }) +
      X.I('k1', 20, 110, hd('準委任 jun-inin') + 'Paid for the work done (effort). No promise of a finished product. Common for requirements definition.', { w: 370, cls: 'bza-box blue' }) +
      X.I('k2', 410, 110, hd('請負 ukeoi') + 'Paid for a finished result that meets the agreed spec. Common for build once the scope is fixed.', { w: 370, cls: 'bza-box green' }) +
      X.I('law', 20, 250, 'General education, not legal advice. Check the official source, for example the METI / IPA model contracts.', { w: 760, cls: 'bza-tag amber' }) +
      DOC.map(function (d, k) { return X.I('dc' + k, 20 + k * 192, 110, jp(d[0], d[1], d[2]) + '<div class="bza-big">' + d[3] + '</div>', { w: 184, h: 120, cls: 'bza-box ' + ['blue', 'green', 'purple', 'amber'][k] }); }).join('') +
      X.I('nfh', 20, 246, 'IPA non-functional requirements grade (非機能要求グレード): six groups', { w: 760, cls: 'bza-cap' }) +
      NF.map(function (n, k) { return X.I('nf' + k, 20 + (k % 3) * 256, 272 + Math.floor(k / 3) * 54, '<span class="bza-jp">' + n[0] + '</span><small>' + n[1] + '</small>', { w: 248, cls: 'bza-box amber' }); }).join('') +
      X.I('ih', 20, 110, hd('課題管理表 · open issues') + 'Each open question has an owner and a due date, reviewed every week.', { w: 300, cls: 'bza-box gray' }) +
      ISS.map(function (v, k) { return X.I('ib' + k, 360 + k * 84, 330 - Math.max(v * 16, 4), '<span>' + v + '</span>', { w: 60, h: Math.max(v * 16, 4), cls: 'bza-vbar ' + (v ? 'red' : 'green') }); }).join('') +
      ISS.map(function (v, k) { return X.I('il' + k, 360 + k * 84, 336, fmt('week {0}', k + 1), { w: 60, cls: 'bza-axl bza-ctrt' }); }).join('') +
      X.I('rev', 20, 110, hd('Sign-off') + li('3 review meetings, comments logged and closed') + li('<b>承認</b> shounin: the client approves; baseline <b>v1.0</b>') +
        li('After that, every change is a <b>変更要求</b> (change request) with cost and dates'), { w: 440, cls: 'bza-box green' }) +
      X.I('gl', 480, 110, hd('Glossary for the offshore team') + GL.map(function (g) { return li(jp(g[0], g[1]) + ' · ' + g[2]); }).join(''), { w: 300, cls: 'bza-box purple' }) +
      moral(X, 'Agree in writing, freeze, then change by request');
    var PHS = names('ph', 7), DCS = names('dc', 4), NFS = names('nf', 6), IBS = names('ib', 5) + ' ' + names('il', 5);
    var ph = function (a, on) { X.mark(a, PHS, on, 'bza-on'); X.mark(a, PHS, on ? PHS.split(' ').filter(function (p) { return on.split(' ').indexOf(p) < 0; }).join(' ') : '', 'bza-dim'); };
    var weeks = function (a, n) { ISS.forEach(function (v, k) { X.mark(a, 'ib' + k, k < n ? 'ib' + k : '', 'bza-on'); }); };
    S.push({
      level: 'pro', id: 'japan-requirements', title: 'Requirements Definition in Japanese SI Projects', pillar: 'Japan', file: 'youken-teigi.md',
      tag: 'In a Japanese SI project, <b>要件定義</b> (requirements definition) ends in a signed document that later phases build on.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'p1', 'p2'), say: 'Midori Foods hires Kansai Systems for an ordering system. The project follows the usual <b>phase chain</b> of Japanese system integration.', run: function (a) {
          X.paint(a, PHS); ph(a, '');
        }, wait: 4000 },
        { line: N.at('h2', 'y1'), say: '<b>要件定義</b> comes right after planning. The client owns the decisions; the vendor runs sessions and writes.', run: function (a) {
          X.paint(a, PHS + ' own'); ph(a, 'ph1');
        }, wait: 4000 },
        { line: N.at('y2', 'y3'), say: 'Contracts often differ by phase: <b>準委任</b> pays for effort, <b>請負</b> pays for a finished result. Check the details with the official source.', run: function (a) {
          X.paint(a, PHS + ' k1 k2 law'); ph(a, 'ph1 ph4');
        }, wait: 4600 },
        { line: N.at('h3', 'd1'), say: 'The <b>要件定義書</b> holds business flows, a function list, screens and reports, and non-functional requirements.', run: function (a) {
          X.paint(a, PHS + ' ' + DCS); ph(a, 'ph1');
        }, wait: 4000 },
        { line: N.at('d2'), say: 'For non-functional needs, many teams use the IPA <b>非機能要求グレード</b>, which groups them into six areas.', run: function (a) {
          X.paint(a, PHS + ' ' + DCS + ' nfh ' + NFS); ph(a, 'ph1'); X.mark(a, DCS, 'dc3', 'bza-on');
        }, wait: 4200 },
        { line: N.at('h4', 'i1'), say: 'Open questions live in the <b>課題管理表</b>. Weekly reviews take them from 12 to zero before sign-off.', run: function (a) {
          X.paint(a, PHS + ' ih ' + IBS); ph(a, 'ph1'); weeks(a, 5);
        }, wait: 4000 },
        { line: N.at('h5', 's1', 's2'), say: 'After three reviews the client gives <b>承認</b> (approval). Version 1.0 becomes the baseline; later changes need a change request.', run: function (a) {
          X.paint(a, PHS + ' rev'); ph(a, 'ph1 ph2');
        }, wait: 4200 },
        { line: N.at('s3'), say: 'With an offshore team, a shared <b>glossary</b> stops terms like 締め日 and 検収 from being translated in three different ways.', run: function (a) {
          X.paint(a, PHS + ' rev gl'); ph(a, 'ph1 ph2');
        }, wait: 4200 },
        { line: N.at('h6', 'm1'), say: 'Agree the requirements <b>in writing</b>, freeze a baseline, then manage every change by request.', run: function (a) {
          X.paint(a, PHS + ' rev gl moral'); ph(a, '');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 12. UAT, a late change and the go/no-go call ======================= */
  (function () {
    var X = stage('bza-v-');
    var N = notes('uat-go-live', [
      ['h1', '# Aozora expense app · 2 weeks to go-live'],
      ['u1', 'UAT: 50 business scenarios run by real users'],
      ['u2', 'Round 1: 44 pass · 4 fail · 2 blocked = 88%'],
      ['b1', ''],
      ['h2', '# Exit criteria (agreed before UAT)'],
      ['e1', '≥ 95% pass · 0 open sev-1 · sev-2 only with workaround'],
      ['e2', 'Defects: sev-1 1 · sev-2 2 · sev-3 3'],
      ['b2', ''],
      ['h3', '# Late change: multi-currency'],
      ['c1', 'Impact: 6 days build · 12 scenarios retest · +1 week'],
      ['c2', 'A add now · B release 1.1 · C manual workaround'],
      ['c3', 'Chosen: B + C (overseas claims are 3%)'],
      ['b3', ''],
      ['h4', '# Round 2 and the go/no-go call'],
      ['r1', 'Rerun 6 → 5 pass → 49 of 50 = 98%'],
      ['r2', 'All criteria met → GO · business owner signs'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['m1', 'Decide on criteria agreed in advance, not on mood']
    ]);
    var TOTAL = 50, R1 = { pass: 44, fail: 4, block: 2 }, RERUN = R1.fail + R1.block, FIXED = 5;
    var R2PASS = R1.pass + FIXED, P1 = Math.round(100 * R1.pass / TOTAL), P2 = Math.round(100 * R2PASS / TOTAL), TARGET = 95;
    /* defects by severity: [label, round 1, still open after fixes, tone] */
    var DEF = [['Sev-1 · wrong amount in the accounting export', 1, 0, 'red'], ['Sev-2 · approval reminder not sent', 2, 0, 'amber'], ['Sev-3 · layout and wording', 3, 1, 'blue']];
    check(R1.pass + R1.fail + R1.block === TOTAL && P1 === 88 && P2 === 98 && P2 >= TARGET && P1 < TARGET && RERUN === 6 &&
      sum(DEF.map(function (d) { return d[1]; })) === 6 && DEF[0][2] === 0, 'uat-go-live');
    var state1 = function (k) { return k < R1.pass ? 'green' : k < R1.pass + R1.fail ? 'red' : 'amber'; };
    /* round 2: of the 6 reruns, the first 5 pass and the last one still fails (a sev-3) */
    var state2 = function (k) { return k < R1.pass + FIXED ? 'green' : 'red'; };
    var SQ = 30, GX = 20, GY = 60;
    var html =
      X.I('uh', 20, 26, fmt('UAT · {0} business scenarios, run by finance staff and managers', TOTAL), { w: 420, cls: 'bza-cap' }) +
      Array.apply(null, Array(TOTAL)).map(function (z, k) { return X.I('s' + k, GX + (k % 10) * (SQ + 12), GY + Math.floor(k / 10) * (SQ + 10), '', { w: SQ, h: SQ, cls: 'bza-sq gray' }); }).join('') +
      X.I('res', 20, 266, '', { w: 410, cls: 'bza-box gray' }) +
      X.I('ex', 450, 26, '', { w: 330, cls: 'bza-box purple' }) +
      DEF.map(function (d, k) { return X.I('df' + k, 450, 200 + k * 46, '', { w: 330, cls: 'bza-box ' + d[3] }); }).join('') +
      X.I('cr', 450, 26, hd('Late request · sales director') + '“We need multi-currency claims before go-live.”' +
        li('Impact: 6 days of build, 12 scenarios to retest, go-live slips 1 week'), { w: 330, cls: 'bza-box red' }) +
      [['A · add it now', 'go-live slips 1 week; retest risk'], ['B · release 1.1', 'go live on time in yen; add 4 weeks later'], ['C · workaround', 'staff convert to yen by hand, receipt attached']].map(function (o, k) {
        return X.I('op' + k, 450, 146 + k * 58, '<b>' + o[0] + '</b><small>' + o[1] + '</small>', { w: 330, cls: 'bza-box gray' });
      }).join('') +
      X.I('pick', 450, 334, 'Chosen: B + C. Overseas claims are only 3%.', { w: 330, cls: 'bza-tag green' }) +
      X.I('go', 450, 200, '<div class="bza-big">GO<small>signed by the business owner</small></div>', { w: 330, cls: 'bza-box bza-ctr green' }) +
      moral(X, 'Decide on criteria agreed in advance, not on mood');
    var SQS = names('s', TOTAL), DFS = names('df', 3), OPS = names('op', 3);
    var squares = function (a, mode) {
      for (var k = 0; k < TOTAL; k++) X.tone(a, 's' + k, mode === 0 ? 'gray' : mode === 1 ? state1(k) : state2(k));
    };
    var res = function (a, round) {
      if (round === 1) a.text(X.id('res'), fmt('Round 1: <b>{0}</b> pass · <b>{1}</b> fail · <b>{2}</b> blocked → <b>{3}%</b>', R1.pass, R1.fail, R1.block, P1));
      else a.text(X.id('res'), fmt('Round 2: {0} reruns, {1} pass → <b>{2} of {3} = {4}%</b>', RERUN, FIXED, R2PASS, TOTAL, P2));
      X.tone(a, 'res', round === 1 ? 'red' : 'green');
    };
    var ex = function (a, round) {
      var ok = round === 2;
      a.text(X.id('ex'), hd('Exit criteria') +
        li(fmt('Pass rate ≥ {0}%: {1}%', TARGET, ok ? P2 : P1), ok ? 'bza-ok' : 'bza-bad') +
        li(fmt('Open sev-1: {0} (target 0)', ok ? 0 : DEF[0][1]), ok ? 'bza-ok' : 'bza-bad') +
        li('Sev-2 only with a workaround', ok ? 'bza-ok' : ''));
    };
    var defs = function (a, round) {
      DEF.forEach(function (d, k) {
        a.text(X.id('df' + k), fmt('{0}: <b>{1}</b> open', d[0], round === 1 ? d[1] : d[2]));
        X.tone(a, 'df' + k, round === 1 ? d[3] : d[2] ? 'blue' : 'green');
      });
    };
    S.push({
      level: 'pro', id: 'uat-go-live', title: 'UAT, a Late Change and the Go/No-Go Call', pillar: 'Delivery', file: 'uat.md',
      tag: 'Two weeks before go-live: run <b>UAT</b>, handle a late change calmly, and decide on criteria agreed in advance.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'u1'), say: '<b>User acceptance testing</b>: real users run 50 business scenarios to confirm the system supports their work.', run: function (a) {
          X.paint(a, 'uh ' + SQS); squares(a, 0);
        }, wait: 3800 },
        { line: N.at('u2'), say: 'Round 1: 44 pass, 4 fail and 2 are blocked. That is <b>88%</b>.', run: function (a) {
          X.paint(a, 'uh res ' + SQS); squares(a, 1); res(a, 1);
        }, wait: 3600 },
        { line: N.at('h2', 'e1'), say: 'The <b>exit criteria</b> were agreed before UAT started. Round 1 fails two of them.', run: function (a) {
          X.paint(a, 'uh res ex ' + SQS); squares(a, 1); res(a, 1); ex(a, 1);
        }, wait: 3800 },
        { line: N.at('e2'), say: 'Six defects by <b>severity</b>. The sev-1 sends wrong amounts to accounting, so it must be fixed before go-live.', run: function (a) {
          X.paint(a, 'uh res ex ' + SQS + ' ' + DFS); squares(a, 1); res(a, 1); ex(a, 1); defs(a, 1);
        }, wait: 4000 },
        { line: N.at('h3', 'c1'), say: 'Then a <b>late request</b>: multi-currency claims. The analyst answers with impact, not with yes or no.', run: function (a) {
          X.paint(a, 'uh res cr ' + SQS); squares(a, 1); res(a, 1);
        }, wait: 4000 },
        { line: N.at('c2', 'c3'), say: 'Three <b>options</b> go to the owner. Overseas claims are only 3%, so B plus a manual workaround keeps the date.', run: function (a) {
          X.paint(a, 'uh res cr pick ' + OPS + ' ' + SQS); squares(a, 1); res(a, 1);
          X.mark(a, OPS, 'op1 op2', 'bza-on'); X.tone(a, 'op1 op2', 'green'); X.tone(a, 'op0', 'gray');
        }, wait: 4400 },
        { line: N.at('h4', 'r1'), say: 'After the fixes, the 6 failed or blocked scenarios are rerun: 5 pass. Now <b>49 of 50</b>, 98%.', run: function (a) {
          X.paint(a, 'uh res ex ' + SQS + ' ' + DFS); squares(a, 2); res(a, 2); ex(a, 2); defs(a, 2);
        }, wait: 4000 },
        { line: N.at('r2'), say: 'Every criterion is met, with one cosmetic sev-3 accepted for later. The business owner signs: <b>GO</b>.', run: function (a) {
          X.paint(a, 'uh res ex go ' + SQS); squares(a, 2); res(a, 2); ex(a, 2);
        }, wait: 3800 },
        { line: N.at('h5', 'm1'), say: 'Criteria agreed <b>in advance</b> turn a tense meeting into a check of facts.', run: function (a) {
          X.paint(a, 'uh res ex go moral ' + SQS); squares(a, 2); res(a, 2); ex(a, 2);
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'discovery-workshop': {
      facts: [
        ['根回し nemawashi', 'Informal one-to-one groundwork before a meeting or decision'],
        ['Silent brainstorming', 'Everyone writes ideas alone first, then the group shares them'],
        ['Affinity diagram', 'Grouping notes by similarity, then naming each group'],
        ['稟議 ringi', 'A written proposal circulated for approval through the hierarchy']
      ],
      pitfalls: ['Walking into the workshop without talking to key people first.', 'Open discussion only, so senior voices decide before others speak.', 'No minutes, or minutes without owners and dates.'],
      uses: ['Project kick-off and discovery with several departments.', 'Choosing the first scope for a system replacement.', 'Retrospectives and process-improvement sessions.'],
      interview: [
        { q: 'How do you get honest input in a room with very different ranks?', a: 'Talk to people one to one beforehand, use silent writing and anonymous voting, and state the rules at the start so every idea gets the same airtime.' },
        { q: 'What should minutes contain?', a: 'Decisions, open questions, and actions with one owner and a due date each, sent the same day for correction.' }
      ]
    },
    'japan-requirements': {
      facts: [
        ['要件定義 youken teigi', 'Requirements definition; ends in the 要件定義書 document'],
        ['基本設計 / 詳細設計', 'Basic (external) design / detailed (internal) design'],
        ['準委任 / 請負', 'Contract for effort (quasi-mandate) / contract for a finished result'],
        ['非機能要求グレード', 'IPA’s framework for non-functional requirements, in six groups']
      ],
      pitfalls: ['The vendor writes the requirements alone and the client signs without reading.', 'Vague phrases such as 適宜 (as appropriate) or 等 (etc.) left in a fixed-price scope.', 'No glossary, so offshore teams translate key terms in different ways.'],
      uses: ['Fixed-price system integration projects.', 'Bids and estimates based on the function list.', 'Onboarding offshore teams with a bilingual glossary.'],
      interview: [
        { q: 'Why is requirements definition often contracted on an effort basis?', a: 'The result is not known in advance: the client must make the decisions, so the vendor commits to the work, not to a fixed product. Check the actual contract and official guidance.' },
        { q: 'What happens after the requirements are approved?', a: 'They become the baseline for design, estimates and acceptance. Any later change goes through a change request with cost and schedule impact.' }
      ]
    },
    'uat-go-live': {
      facts: [
        ['UAT', 'User acceptance testing: real users confirm the system supports their work'],
        ['Exit criteria', 'Measurable conditions to finish a test phase, agreed before it starts'],
        ['Severity vs priority', 'How bad the impact is vs how soon to fix it'],
        ['Go/no-go', 'A decision meeting that checks the criteria and records the decision and owner']
      ],
      pitfalls: ['Testers from IT instead of real users.', 'Changing exit criteria during the meeting to make the date.', 'Accepting a late change without impact analysis or an owner decision.'],
      uses: ['Release decisions for business systems.', 'Contract acceptance (検収) at the end of an SI project.', 'Handling scope pressure near a deadline.'],
      interview: [
        { q: 'A senior manager wants a new feature two weeks before go-live. What do you do?', a: 'Thank them, run an impact analysis (effort, retest, date), offer options such as a later release or a workaround, and let the owner decide through change control.' },
        { q: 'UAT ends at 93% against a 95% target. Do you go live?', a: 'Not by default. Look at what failed: if failures are low severity with workarounds, the owner can accept the risk formally; otherwise fix and rerun.' }
      ]
    }
  });
})();
