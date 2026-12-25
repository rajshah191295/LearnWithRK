/* Working in Japan as an Engineer track: Intermediate lessons (level 'mid'):
 * hō-ren-sō, nemawashi and ringi; where engineers work (SIer, in-house, foreign firms); hours, overtime and leave.
 * Stage is 800 x 450 px; NOTES panel lines are found by key with `at`. Every step paints its full end state.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Labour rules: general education as of 2026,
 * not legal advice; check the official source (MHLW). CSS: core.css (wj-) + intermediate.css (wj2-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="wj-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral wj-moral hidden' }); };
  /* notes rows are [key, text]; at('key', ...) returns their line indexes */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': missing note key ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add(k, c); else a.rm(k, c); }); };
  /* grow a bar segment to w px (from 0 during playback) */
  var grow = function (a, id, w) { a.css(id, 'width', '0px'); a.later(80, function () { a.css(id, 'width', w + 'px'); }); };

  var S = [];

  /* ======================= 4. Hō-ren-sō, nemawashi and ringi ======================= */
  var hN = notes('wij-horenso', [
    ['h1', '# 報連相 hō-ren-sō'],
    ['r1', '- 報告 hōkoku: report progress and results'],
    ['r2', '- 連絡 renraku: share facts and changes early'],
    ['r3', '- 相談 sōdan: consult before you decide'],
    ['', ''],
    ['h2', '# Bad news early'],
    ['b1', '- A delay told on day 2 is a plan change'],
    ['b2', '- A delay told on the deadline is a crisis'],
    ['', ''],
    ['h3', '# 根回し nemawashi'],
    ['n1', '- Talk to key people one by one before the meeting'],
    ['n2', '- The meeting confirms what is already agreed'],
    ['', ''],
    ['h4', '# 稟議 ringi'],
    ['g1', '- A written proposal goes up for approval stamps'],
    ['g2', '- Slow to approve, fast to carry out'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Share early, consult often, no surprises']
  ]);
  var H_KIND = [['報告', 'hōkoku · report', 'Login API: 3 of 5 endpoints done', 'blue'],
    ['連絡', 'renraku · inform', 'The client moved the demo to Thursday', 'amber'],
    ['相談', 'sōdan · consult', 'Two ways to fix the cache. Which do you prefer?', 'green']];
  var H_DAYS = 10, H_FOUND = 2, H_SLIP = 3;
  var H_LEFT_EARLY = H_DAYS - H_FOUND, H_LEFT_LATE = 0;
  var H_PEOPLE = [['Sales lead', 'wants a demo date'], ['Infra lead', 'wants a rollback plan'], ['QA lead', 'wants 2 test days'], ['Dept. manager', 'wants the cost']];
  var H_RINGI = [['担当', 'You'], ['課長', 'Section mgr'], ['部長', 'Dept. mgr'], ['本部長', 'Division head']];
  var H_RDAYS = [1, 2, 3, 2], H_RTOTAL = sum(H_RDAYS);
  if (H_LEFT_EARLY !== 8 || H_RTOTAL !== 8 || H_PEOPLE.length !== 4 || H_RINGI.length !== H_RDAYS.length) throw new Error('wij-horenso: data');
  var H_K = ids('wj2-hk', 3), H_P = ids('wj2-hp', 4), H_R = ids('wj2-hr', 4), H_ST = ids('wj2-hs', 4);
  var H_PX = [40, 230, 420, 610];                  /* stakeholder x */
  var H_RX = [40, 230, 420, 610];                  /* ringi approver x */
  var H_CELL = 56;                                 /* timeline px per day */
  var hTimeline = function (id, y, label, toldDay, cls) {
    var cells = range(H_DAYS).map(function (d) {
      var c = d + 1 <= toldDay ? 'wj-hit' : '';
      if (d + 1 === toldDay) c = cls === 'red' ? 'wj-bad' : 'wj-amb';
      return '<i class="' + c + '" style="min-width:' + (H_CELL - 4) + 'px">' + (d + 1) + '</i>';
    }).join('');
    return I(id, 40, y, '<div class="wj-cap">' + label + '</div><div class="wj-months">' + cells + '</div>', { w: 720, cls: 'hidden' });
  };
  var H_ALL = H_K.concat(H_P, H_R, ['wj2-hyou', 'wj2-hlead', 'wj2-hta', 'wj2-htb', 'wj2-hra', 'wj2-hrb', 'wj2-htable', 'wj2-hme', 'wj2-hmeet',
    'wj2-hdoc', 'wj2-hrt', 'wj2-hmoral']);
  var hKinds = function (a, on) { mark(a, H_K, on, 'glow'); H_K.forEach(function (id) { if (on.indexOf(id) >= 0 || !on.length) a.rm(id, 'dim'); else a.add(id, 'dim'); }); };
  var hPeople = function (a, n) { H_P.forEach(function (id, k) { tone(a, id, k < n ? 'green' : 'gray'); a.text(id, '<b>' + H_PEOPLE[k][0] + '</b><small>' + (k < n ? '✓ ' + H_PEOPLE[k][1] : '?') + '</small>'); }); };
  var hRingi = function (a, n) {
    H_R.forEach(function (id, k) { a.rm(id, 'wj-on wj-done'); if (k < n) a.add(id, 'wj-done'); if (k === n) a.add(id, 'wj-on'); });
    H_ST.forEach(function (id, k) { a.css(id, 'opacity', k < n ? '1' : '0'); });
    a.move('wj2-hdoc', H_RX[Math.min(n, 3)] + 40, 96);
    var d = sum(H_RDAYS.slice(0, n));
    a.text('wj2-hrt', n >= 4 ? f('Approved after <b>{0} working days</b>; work starts at once', d) : f('Day {0} · waiting for {1}', d, H_RINGI[n][1]));
  };
  S.push({
    level: 'mid', id: 'wij-horenso', title: 'Hō-ren-sō, Nemawashi and Ringi', pillar: 'Team culture', file: 'horenso.md',
    tag: 'Japanese teams run on <b>no surprises</b>: report, inform and consult early, and agree before the meeting.',
    code: hN.code,
    html:
      H_KIND.map(function (k, j) {
        return I('wj2-hk' + j, 20 + j * 260, 16, hd(k[0] + ' · ' + k[1]) + li('“' + k[2] + '”'), { w: 240, cls: 'card ' + k[3] + ' hidden' });
      }).join('') +
      I('wj2-hyou', 80, 230, '<b>Yuki</b><small>engineer</small>', { w: 150, h: 60, cls: 'wj-node hidden' }) +
      I('wj2-hlead', 570, 230, '<b>Ms. Sato</b><small>team leader</small>', { w: 150, h: 60, cls: 'wj-node hidden' }) +
      hTimeline('wj2-hta', 40, f('A: Yuki finds a {0}-day slip on day {1} and tells the team that day', H_SLIP, H_FOUND), H_FOUND, 'amber') +
      I('wj2-hra', 40, 120, f('{0} days left to react: move a feature to the next release, ask QA to start early', H_LEFT_EARLY), { w: 720, cls: 'wj-tag green hidden' }) +
      hTimeline('wj2-htb', 200, f('B: the same slip, kept quiet until the deadline, day {0}', H_DAYS), H_DAYS, 'red') +
      I('wj2-hrb', 40, 280, f('{0} days left: the client hears about it on release day', H_LEFT_LATE), { w: 720, cls: 'wj-tag red hidden' }) +
      I('wj2-htable', 300, 150, '<b>Thursday meeting</b><small>decide the new release plan</small>', { w: 200, h: 70, cls: 'wj-node hidden' }) +
      H_PEOPLE.map(function (p, k) { return I('wj2-hp' + k, H_PX[k], k % 2 ? 300 : 30, '', { w: 150, h: 58, cls: 'wj-node hidden' }); }).join('') +
      I('wj2-hme', 40, 150, '🙂 Yuki', { w: 80, cls: 'wj-tok hidden' }) +
      I('wj2-hmeet', 520, 160, '', { w: 250, cls: 'wj-tag green hidden' }) +
      H_RINGI.map(function (r, k) {
        return I('wj2-hr' + k, H_RX[k], 150, '<b>' + r[0] + '</b><small>' + r[1] + '</small><span class="wj-stamp" id="wj2-hs' + k + '" style="opacity:0">印</span>' +
          '<small>' + f('{0} day(s)', H_RDAYS[k]) + '</small>', { w: 150, h: 120, cls: 'wj-node hidden' });
      }).join('') +
      I('wj2-hdoc', H_RX[0] + 40, 96, '📄 稟議書', { w: 80, cls: 'wj-tok hidden' }) +
      I('wj2-hrt', 40, 300, '', { w: 720, cls: 'wj-tag amber hidden' }) +
      moral('wj2-hmoral', 'Share early, consult often, no surprises'),
    steps: [
      { line: hN.at('h1'), say: 'Japanese teams use the word <b>hō-ren-sō</b> (報連相): report, inform, consult. Leaders expect it often, not only when something is finished.', run: function (a) {
        paint(a, H_ALL, H_K.join(' ') + ' wj2-hyou wj2-hlead'); hKinds(a, []);
      }, wait: 3800 },
      { line: hN.at('r1'), say: '<b>報告 (report)</b>: progress and results, unasked. Yuki tells Ms. Sato where the login API stands every day.', run: function (a) {
        paint(a, H_ALL, H_K.join(' ') + ' wj2-hyou wj2-hlead'); hKinds(a, ['wj2-hk0']);
        a.send('wj2-hyou', 'wj2-hlead', '3/5 done');
      }, wait: 3600 },
      { line: hN.at('r2'), say: '<b>連絡 (inform)</b>: facts and changes, shared as soon as you know them, even small ones like a moved demo date.', run: function (a) {
        paint(a, H_ALL, H_K.join(' ') + ' wj2-hyou wj2-hlead'); hKinds(a, ['wj2-hk1']);
        a.send('wj2-hyou', 'wj2-hlead', 'demo → Thu');
      }, wait: 3600 },
      { line: hN.at('r3'), say: '<b>相談 (consult)</b>: ask before you decide something that affects others. Bring options, not just the problem.', run: function (a) {
        paint(a, H_ALL, H_K.join(' ') + ' wj2-hyou wj2-hlead'); hKinds(a, ['wj2-hk2']);
        a.send('wj2-hyou', 'wj2-hlead', 'A or B?');
        a.later(900, function () { a.send('wj2-hlead', 'wj2-hyou', 'B, thanks', 'ok'); });
      }, wait: 3800 },
      { line: hN.at('h2', 'b1'), say: f('Bad news travels best <b>early</b>. Yuki finds a {0}-day slip on day {1} and says so at once: there are {2} days left to adjust the plan.', H_SLIP, H_FOUND, H_LEFT_EARLY), run: function (a) {
        paint(a, H_ALL, 'wj2-hta wj2-hra');
      }, wait: 4200 },
      { line: hN.at('b2'), say: 'The same slip kept quiet until the deadline leaves <b>no time</b> at all. Now it is a crisis, and trust takes the damage.', run: function (a) {
        paint(a, H_ALL, 'wj2-hta wj2-hra wj2-htb wj2-hrb');
      }, wait: 4000 },
      { line: hN.at('h3', 'n1'), say: '<b>Nemawashi</b> (根回し) means preparing the ground. Before Thursday’s meeting, Yuki talks to each key person alone and folds their needs into the plan.', run: function (a) {
        paint(a, H_ALL, 'wj2-htable wj2-hme ' + H_P.join(' ')); hPeople(a, 0);
        a.move('wj2-hme', 360, 240);
        H_P.forEach(function (id, k) {
          a.later(500 + 650 * k, function () { a.move('wj2-hme', H_PX[k] + 35, k % 2 ? 260 : 96); hPeople(a, k + 1); });
        });
      }, wait: 4600 },
      { line: hN.at('n2'), say: 'In the meeting nobody is surprised: every concern is already in the plan, so it is agreed in minutes. The meeting <b>confirms</b> a decision.', run: function (a) {
        paint(a, H_ALL, 'wj2-htable wj2-hme wj2-hmeet ' + H_P.join(' ')); hPeople(a, 4); a.move('wj2-hme', 360, 240);
        a.text('wj2-hmeet', 'Agreed in 15 minutes ✓'); tone(a, 'wj2-htable', 'green'); a.add('wj2-htable', 'wj-done');
      }, wait: 4000 },
      { line: hN.at('h4', 'g1', 'g2'), say: f('Spending or a big change often needs a <b>ringi</b> (稟議): a written proposal that collects approval stamps up the line. Here it takes {0} working days.', H_RTOTAL), run: function (a) {
        a.rm('wj2-htable', 'wj-done');
        paint(a, H_ALL, H_R.join(' ') + ' wj2-hdoc wj2-hrt'); hRingi(a, 0);
        range(4).forEach(function (k) { a.later(600 + 700 * k, function () { hRingi(a, k + 1); }); });
      }, wait: 5000 },
      { line: hN.at('h5', 't1'), say: 'Slow to decide, fast to act: once everyone has agreed, nobody blocks the work. Share early, consult often and avoid surprises.', run: function (a) {
        paint(a, H_ALL, H_R.join(' ') + ' wj2-hdoc wj2-hrt wj2-hmoral'); hRingi(a, 4);
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Where engineers work ======================= */
  var cN = notes('wij-company-types', [
    ['h1', '# Three kinds of employer'],
    ['c1', '- SIer: builds systems for client companies'],
    ['c2', '- 自社開発 jisha kaihatsu: builds its own product'],
    ['c3', '- 外資系 gaishikei: Japan office of a foreign firm'],
    ['', ''],
    ['h2', '# Multi-layer subcontracting (多重下請け)'],
    ['m1', '- Client → prime SIer → 2nd tier → 3rd tier'],
    ['m2', '- Each layer keeps a margin'],
    ['m3', '- Lower tiers: less pay, less say in the design'],
    ['', ''],
    ['h3', '# SES (客先常駐)'],
    ['s1', '- Engineers placed at a client’s office'],
    ['', ''],
    ['h4', '# Daily work differs'],
    ['d1', '- SIer: specs, reviews, documents, often in Japanese'],
    ['d2', '- In-house: product teams, frequent releases'],
    ['d3', '- Foreign firm: English, often higher pay, less stability'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Ask where you sit in the chain before you join']
  ]);
  var C_TIERS = [['Client', 'Tsubame Insurance'], ['Prime SIer', 'Ginga Systems'], ['2nd tier', 'Kaze Tech'], ['3rd tier', 'Mori Soft']];
  var C_PRICE = [1200000, 950000, 800000, 700000];  /* per engineer-month, what each tier receives (example) */
  var C_KEEP = C_PRICE.slice(0, 3).map(function (p, k) { return p - C_PRICE[k + 1]; });
  var C_KEPT = sum(C_KEEP), C_PCT = Math.round(100 * C_KEPT / C_PRICE[0]);
  if (C_KEEP.join() !== '250000,150000,100000' || C_KEPT !== 500000 || C_PCT !== 42 || C_PRICE[3] + C_KEPT !== C_PRICE[0]) throw new Error('wij-company-types: data');
  var C_POS = [[20, 40], [210, 115], [400, 190], [590, 265]];
  var C_T = ids('wj2-ct', 4), C_M = ids('wj2-cm', 3), C_W = ids('wj2-cw', 3);
  /* comparison grid: rows x 3 employer types, score 1-3 (typical, varies by company) */
  var C_ROWS = [['English is enough', [1, 2, 3]], ['Release pace', [1, 3, 2]], ['Pay level', [2, 2, 3]], ['Job stability', [3, 2, 1]]];
  var dots = function (n) { return '<span class="wj2-dots">' + range(3).map(function (k) { return '<i class="' + (k < n ? 'on' : '') + '"></i>'; }).join('') + '</span>'; };
  var C_ALL = C_T.concat(C_M, ['wj2-cc0', 'wj2-cc1', 'wj2-cc2', 'wj2-cgrid', 'wj2-ckept', 'wj2-cspec', 'wj2-ceng', 'wj2-cses', 'wj2-cask', 'wj2-cmoral']);
  var cTiers = function (a, n) {
    C_T.forEach(function (id, k) { a.rm(id, 'wj-on wj-done'); if (k < n) a.add(id, 'wj-done'); if (k === n) a.add(id, 'wj-on'); });
    C_M.forEach(function (id, k) { if (k < n) a.show(id); else a.hide(id); });
    C_W.forEach(function (id, k) { if (k < n) a.draw(id); else a.rm(id, 'drawn'); });
  };
  S.push({
    level: 'mid', id: 'wij-company-types', title: 'Where Engineers Work: SIer, In-house, Foreign', pillar: 'Industry', file: 'employers.md',
    tag: 'The same job title means different daily work at an <b>SIer</b>, an in-house product company or a foreign firm.',
    code: cN.code,
    html:
      svg(C_W.map(function (id, k) {
        var p = C_POS[k], q = C_POS[k + 1];
        return wire(id, 'M ' + (p[0] + 90) + ' ' + (p[1] + 64) + ' L ' + (p[0] + 90) + ' ' + (q[1] + 30) + ' L ' + q[0] + ' ' + (q[1] + 30), {});
      }).join('')) +
      I('wj2-cc0', 20, 30, hd('SIer · system integrator') + li('Builds and runs systems for banks, insurers, factories, cities') + li('Projects, specs and long schedules'), { w: 240, cls: 'card blue hidden' }) +
      I('wj2-cc1', 280, 30, hd('自社開発 · in-house') + li('Builds its own app or service') + li('Product teams own what they ship'), { w: 240, cls: 'card green hidden' }) +
      I('wj2-cc2', 540, 30, hd('外資系 · foreign firm') + li('The Japan office of a global company') + li('English, global tools, results-based pay'), { w: 240, cls: 'card purple hidden' }) +
      C_TIERS.map(function (t, k) {
        return I('wj2-ct' + k, C_POS[k][0], C_POS[k][1], '<b>' + t[0] + '</b><small>' + t[1] + '</small><small class="wj2-amt">' + yen(C_PRICE[k]) + '</small>', { w: 180, h: 64, cls: 'wj-node hidden' });
      }).join('') +
      C_KEEP.map(function (v, k) {
        return I('wj2-cm' + k, C_POS[k][0] + 190, C_POS[k][1] + 6, f('keeps {0}', yen(v)), { w: 150, cls: 'wj-tag amber hidden' });
      }).join('') +
      I('wj2-ckept', 20, 350, f('Per engineer-month the client pays {0}; {1} ({2}%) stays in the layers above Mori Soft', yen(C_PRICE[0]), yen(C_KEPT), C_PCT), { w: 560, cls: 'wj-tag red hidden' }) +
      I('wj2-cspec', 20, 190, hd('Who decides?') + li('Requirements and design: client and prime') + li('Lower tiers build to the spec they receive'), { w: 300, cls: 'card gray hidden' }) +
      I('wj2-ceng', 630, 340, '👤 Ren', { w: 80, cls: 'wj-tok hidden' }) +
      I('wj2-cses', 20, 290, hd('SES · 客先常駐') + li('Ren is employed by Mori Soft but works every day at Tsubame’s office') + li('Ask: who manages me, and how long is the placement?'), { w: 540, cls: 'card amber hidden' }) +
      I('wj2-cgrid', 20, 16, hd('Typical picture (varies by company)') +
        '<table class="wj2-grid"><tr><th></th><th>SIer</th><th>In-house</th><th>Foreign</th></tr>' +
        C_ROWS.map(function (r, k) { return '<tr id="wj2-cg' + k + '"><td>' + r[0] + '</td>' + r[1].map(function (n) { return '<td>' + dots(n) + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</table>', { w: 760, cls: 'card gray hidden' }) +
      I('wj2-cask', 20, 270, hd('Ask before you join') + li('Who is the end client, and which tier are we?') + li('Where will I sit, and who reviews my work?'), { w: 760, cls: 'card blue hidden' }) +
      moral('wj2-cmoral', 'Ask where you sit in the chain before you join'),
    steps: [
      { line: cN.at('h1', 'c1', 'c2', 'c3'), say: 'Most engineering jobs in Japan are at one of three kinds of employer: an <b>SIer</b>, an <b>in-house</b> product company, or a <b>foreign</b> firm’s Japan office.', run: function (a) {
        paint(a, C_ALL, 'wj2-cc0 wj2-cc1 wj2-cc2'); a.rm(C_W, 'drawn');
      }, wait: 4000 },
      { line: cN.at('h2', 'm1'), say: f('Large IT projects often pass down a chain of companies. Tsubame Insurance pays the prime SIer {0} per engineer-month.', yen(C_PRICE[0])), run: function (a) {
        paint(a, C_ALL, C_T.join(' ')); cTiers(a, 0);
      }, wait: 3800 },
      { line: cN.at('m2'), say: f('<b>Each layer keeps a margin</b> and passes the rest down: the prime keeps {0}, the 2nd tier keeps {1}.', yen(C_KEEP[0]), yen(C_KEEP[1])), run: function (a) {
        paint(a, C_ALL, C_T.join(' ')); cTiers(a, 1);
        a.later(900, function () { cTiers(a, 2); });
        a.send('wj2-ct0', 'wj2-ct1', '¥'); a.later(900, function () { a.send('wj2-ct1', 'wj2-ct2', '¥'); });
      }, wait: 4200 },
      { line: cN.at('m2'), say: f('By the 3rd tier, Mori Soft, {0} is left. {1}% of what the client paid stayed above it.', yen(C_PRICE[3]), C_PCT), run: function (a) {
        paint(a, C_ALL, C_T.join(' ') + ' wj2-ckept'); cTiers(a, 3);
        a.send('wj2-ct2', 'wj2-ct3', '¥');
      }, wait: 4000 },
      { line: cN.at('m3'), say: 'Lower tiers usually earn less and have <b>less say</b>: requirements and design are fixed higher up, and they build to the spec they receive.', run: function (a) {
        paint(a, C_ALL, C_T.join(' ') + ' wj2-cspec'); cTiers(a, 3); a.add('wj2-ct3', 'wj-bad');
      }, wait: 4000 },
      { line: cN.at('h3', 's1'), say: 'In <b>SES</b> (客先常駐), the engineer works at the client’s office. Ren is a Mori Soft employee who sits at Tsubame every day.', run: function (a) {
        a.rm('wj2-ct3', 'wj-bad');
        paint(a, C_ALL, C_T.join(' ') + ' wj2-ceng wj2-cses'); cTiers(a, 3); a.hide(C_M);
        a.move('wj2-ceng', 630, 340); a.later(400, function () { a.move('wj2-ceng', 70, 116); });
      }, wait: 4200 },
      { line: cN.at('h4', 'd1', 'd2'), say: 'Daily work differs too. SIer roles mean specs, reviews and documents; in-house teams release often and own their product.', run: function (a) {
        paint(a, C_ALL, 'wj2-cgrid'); a.rm(C_W, 'drawn'); mark(a, ids('wj2-cg', 4), ['wj2-cg1'], 'wj2-row');
      }, wait: 4000 },
      { line: cN.at('d3'), say: 'Foreign firms often pay more and work in English, but they can cut teams quickly. Read the grid as <b>typical</b>, not a rule.', run: function (a) {
        paint(a, C_ALL, 'wj2-cgrid'); a.rm(C_W, 'drawn'); mark(a, ids('wj2-cg', 4), ['wj2-cg2', 'wj2-cg3'], 'wj2-row');
      }, wait: 4000 },
      { line: cN.at('h5', 't1'), say: 'Before you join, ask who the end client is, which tier you are, and where you will sit. The answers shape your pay, your skills and your days.', run: function (a) {
        paint(a, C_ALL, 'wj2-cgrid wj2-cask wj2-cmoral'); a.rm(C_W, 'drawn'); mark(a, ids('wj2-cg', 4), [], 'wj2-row');
      }, wait: 3800 }
    ]
  });

  /* ======================= 6. Working hours, overtime and paid leave ======================= */
  var wN = notes('wij-hours-leave', [
    ['h1', '# Statutory working hours'],
    ['w1', '- 8 hours a day, 40 hours a week'],
    ['w2', '- Overtime needs a labour-management agreement (36協定)'],
    ['', ''],
    ['h2', '# Overtime'],
    ['c1', '- Normal cap: 45 h a month, 360 h a year'],
    ['c2', '- At least 25% extra pay; 50% beyond 60 h a month'],
    ['', ''],
    ['h3', '# Annual paid leave (年次有給休暇)'],
    ['l1', '- 10 days after 6 months (80% attendance)'],
    ['l2', '- Grows with each year of service, up to 20 days'],
    ['l3', '- The employer must make sure you take 5 days a year'],
    ['', ''],
    ['h4', '# Japan’s calendar'],
    ['j1', '- 16 national holidays; Golden Week, Obon, New Year'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Track your hours; plan your leave early']
  ]);
  var W_DAY = 8, W_WEEK = W_DAY * 5;
  var W_OT = [8, 12, 10, 9], W_OT_SUM = sum(W_OT), W_CAP = 45, W_HIGH = 60;
  var W_HOURLY = 2400, W_PREM = 125, W_OTRATE = W_HOURLY * W_PREM / 100, W_OTPAY = W_OTRATE * W_OT_SUM;
  var W_LADDER = [['0.5', 10], ['1.5', 11], ['2.5', 12], ['3.5', 14], ['4.5', 16], ['5.5', 18], ['6.5+', 20]];
  var W_MUST = 5, W_TAKEN = 2, W_PLAN = W_MUST - W_TAKEN;
  var cumul = W_OT.map(function (v, k) { return sum(W_OT.slice(0, k + 1)); });
  if (W_WEEK !== 40 || W_OT_SUM !== 39 || W_OT_SUM > W_CAP || W_OTRATE !== 3000 || W_OTPAY !== 117000 || W_LADDER[6][1] !== 20 || W_PLAN !== 3) throw new Error('wij-hours-leave: data');
  var W_HPX = 5.6;                                 /* px per overtime hour on the month bar */
  var W_LPX = 11;                                  /* px per leave day */
  var W_D = ids('wj2-wd', 5), W_L = ids('wj2-wl', 7);
  var W_ALL = ['wj2-wweek', 'wj2-w36', 'wj2-wmon', 'wj2-wpay', 'wj2-wlad', 'wj2-wmust', 'wj2-wcal', 'wj2-wmoral'];
  var wMonth = function (a, n, animate) {
    W_OT.forEach(function (v, k) {
      var w = k < n ? Math.round(v * W_HPX) : 0;
      if (animate && k === n - 1) grow(a, 'wj2-wo' + k, w); else a.css('wj2-wo' + k, 'width', w + 'px');
    });
    a.text('wj2-wmt', f('{0} h so far', n ? cumul[n - 1] : 0));
  };
  var wLadder = function (a, n) { W_L.forEach(function (id, k) { a.css(id, 'width', (k < n ? W_LADDER[k][1] * W_LPX : 0) + 'px'); }); };
  S.push({
    level: 'mid', id: 'wij-hours-leave', title: 'Working Hours, Overtime and Paid Leave', pillar: 'Labour rules', file: 'hours.md',
    tag: 'Know the <b>numbers</b>: 40 hours a week, an overtime cap, premiums, and paid leave that grows each year.',
    code: wN.code,
    html:
      I('wj2-wweek', 20, 16, hd(f('Kenta’s week · {0} h a day, {1} h a week', W_DAY, W_WEEK)) +
        '<div class="wj2-week">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(function (d, k) {
          return '<div class="wj2-wcol"><i class="wj2-wbar" id="wj2-wd' + k + '"></i><span>' + d + '</span></div>';
        }).join('') + '</div>', { w: 360, cls: 'card blue hidden' }) +
      I('wj2-w36', 400, 16, hd('36協定 · the “Article 36 agreement”') +
        li('Signed by the company and the employees’ representative') + li('Filed with the Labour Standards Inspection Office') +
        li('Without it, no overtime at all'), { w: 380, cls: 'card amber hidden' }) +
      I('wj2-wmon', 20, 16, hd('Overtime this month, week by week') +
        '<div class="wj2-mbar"><div class="wj-stack wj2-nogap">' + W_OT.map(function (v, k) { return '<i class="wj-seg ' + ['blue', 'purple', 'blue', 'purple'][k] + '" id="wj2-wo' + k + '"><span>' + v + '</span></i>'; }).join('') + '</div>' +
        '<em class="wj2-line amber" style="left:' + Math.round(W_CAP * W_HPX) + 'px"><b>' + f('{0} h cap', W_CAP) + '</b></em>' +
        '<em class="wj2-line red" style="left:' + Math.round(W_HIGH * W_HPX) + 'px"><b>' + f('{0} h: 50%', W_HIGH) + '</b></em></div>' +
        '<div class="wj-cap" id="wj2-wmt"></div>', { w: 440, cls: 'card gray hidden' }) +
      I('wj2-wpay', 480, 16, hd('Overtime pay') +
        '<div class="field"><i>Hourly base</i><b>' + yen(W_HOURLY) + '</b></div>' +
        '<div class="field"><i>' + f('× {0}% premium', W_PREM) + '</i><b>' + yen(W_OTRATE) + '</b></div>' +
        '<div class="field"><i>' + f('× {0} h', W_OT_SUM) + '</i><b>' + yen(W_OTPAY) + '</b></div>', { w: 300, cls: 'card green hidden' }) +
      I('wj2-wlad', 20, 190, hd('Paid leave days by years of service') +
        W_LADDER.map(function (r, k) {
          return '<div class="wj2-lrow"><span>' + f('{0} yrs', r[0]) + '</span><i class="wj-seg green" id="wj2-wl' + k + '"><span>' + r[1] + '</span></i></div>';
        }).join(''), { w: 440, cls: 'card green hidden' }) +
      I('wj2-wmust', 480, 190, hd(f('The {0}-day rule', W_MUST)) +
        '<div class="wj-months">' + range(W_MUST).map(function (k) { return '<i id="wj2-wm' + k + '">' + (k + 1) + '</i>'; }).join('') + '</div>' +
        li(f('Kenta has taken {0} days by October', W_TAKEN)) + li(f('His manager plans the other <b>{0}</b> with him', W_PLAN)), { w: 300, cls: 'card amber hidden' }) +
      I('wj2-wcal', 20, 16, hd('Japan’s calendar') +
        '<div class="row"><span class="chip blue">16 national holidays</span><span class="chip green">Golden Week · late Apr–early May</span>' +
        '<span class="chip amber">Obon · mid-August</span><span class="chip purple">New Year · around 29 Dec–3 Jan</span></div>' +
        li('Many offices close over New Year; Obon and Golden Week are peak travel times, so book leave early'), { w: 760, cls: 'card gray hidden' }) +
      moral('wj2-wmoral', 'Track your hours; plan your leave early'),
    steps: [
      { line: wN.at('h1', 'w1'), say: f('The Labour Standards Act sets the base: <b>{0} hours a day, {1} a week</b>. Kenta’s contract is exactly that.', W_DAY, W_WEEK), run: function (a) {
        paint(a, W_ALL, 'wj2-wweek');
        W_D.forEach(function (id, k) { a.css(id, 'height', '0px'); a.later(80 + 120 * k, function () { a.css(id, 'height', (W_DAY * 12) + 'px'); }); });
      }, wait: 3600 },
      { line: wN.at('w2'), say: 'Any overtime at all needs a written <b>36 agreement</b> (36協定) between the company and the employees, filed with the labour office.', run: function (a) {
        paint(a, W_ALL, 'wj2-wweek wj2-w36'); W_D.forEach(function (id) { a.css(id, 'height', (W_DAY * 12) + 'px'); });
      }, wait: 4000 },
      { line: wN.at('h2', 'c1'), say: f('Since the 2019 reform the normal cap is <b>{0} hours a month</b> and 360 a year. Kenta’s month adds up week by week: {1} hours.', W_CAP, W_OT_SUM), run: function (a) {
        paint(a, W_ALL, 'wj2-wmon'); wMonth(a, 0);
        range(4).forEach(function (k) { a.later(300 + 600 * k, function () { wMonth(a, k + 1, true); }); });
      }, wait: 4800 },
      { line: wN.at('c2'), say: f('Every overtime hour earns at least <b>25% extra</b>: {0} × 1.25 = {1}. For {2} hours that is {3}. Beyond 60 hours a month the premium is 50%.', yen(W_HOURLY), yen(W_OTRATE), W_OT_SUM, yen(W_OTPAY)), run: function (a) {
        paint(a, W_ALL, 'wj2-wmon wj2-wpay'); wMonth(a, 4);
      }, wait: 4400 },
      { line: wN.at('h3', 'l1'), say: '<b>Paid leave</b> starts after 6 months: 10 days, if you worked at least 80% of the scheduled days.', run: function (a) {
        paint(a, W_ALL, 'wj2-wmon wj2-wpay wj2-wlad'); wMonth(a, 4); wLadder(a, 0);
        a.later(100, function () { wLadder(a, 1); });
      }, wait: 3800 },
      { line: wN.at('l2'), say: 'It grows with every year of service, up to <b>20 days</b> a year after six and a half years. Unused days carry over for one more year.', run: function (a) {
        paint(a, W_ALL, 'wj2-wmon wj2-wpay wj2-wlad'); wMonth(a, 4); wLadder(a, 1);
        range(6).forEach(function (k) { a.later(200 + 280 * k, function () { wLadder(a, k + 2); }); });
      }, wait: 4400 },
      { line: wN.at('l3'), say: f('Since 2019 the employer must make sure people with 10+ days take <b>at least {0}</b> a year. Kenta has taken {1}, so his manager plans {2} more with him.', W_MUST, W_TAKEN, W_PLAN), run: function (a) {
        paint(a, W_ALL, 'wj2-wmon wj2-wpay wj2-wlad wj2-wmust'); wMonth(a, 4); wLadder(a, 7);
        range(W_MUST).forEach(function (k) { a.rm('wj2-wm' + k, 'wj-hit wj-amb'); a.add('wj2-wm' + k, k < W_TAKEN ? 'wj-hit' : 'wj-amb'); });
      }, wait: 4400 },
      { line: wN.at('h4', 'j1'), say: 'Japan has <b>16 national holidays</b>, plus Golden Week, Obon and New Year, when many offices slow down or close. Plan around them.', run: function (a) {
        paint(a, W_ALL, 'wj2-wcal wj2-wlad wj2-wmust'); wLadder(a, 7);
      }, wait: 3800 },
      { line: wN.at('h5', 't1'), say: 'Keep your own record of hours and leave. If the numbers look wrong, ask HR early. Rules change, so <b>check the official source</b>.', run: function (a) {
        paint(a, W_ALL, 'wj2-wmon wj2-wpay wj2-wlad wj2-wmust wj2-wmoral'); wMonth(a, 4); wLadder(a, 7);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'wij-horenso': {
      facts: [
        ['報連相', 'Hō-ren-sō: report, inform, consult; the basic habit of sharing in Japanese teams'],
        ['根回し', 'Nemawashi: one-to-one talks before a meeting so the meeting can agree'],
        ['稟議', 'Ringi: a written proposal approved by stamps or e-approval up the hierarchy'],
        ['議事録', 'Gijiroku: meeting minutes, usually sent the same day']
      ],
      pitfalls: [
        'Waiting until a task is finished before saying anything.',
        'Raising a big objection for the first time in a meeting with senior people present.',
        'Consulting with only a problem and no options.'
      ],
      uses: [
        'A short daily report in chat: done, next, blockers.',
        'Visiting each stakeholder before a design review.'
      ],
      interview: [
        { q: 'You find on day 2 that your task will slip by 3 days. What do you do?', a: 'Tell the leader that day, with the reason, the new estimate and options such as cutting scope or getting help, so the plan can change while there is time.' },
        { q: 'What is nemawashi and why does it help?', a: 'Talking to key people one by one before a meeting. Their concerns go into the proposal, so the meeting confirms it quickly and nobody loses face.' }
      ]
    },
    'wij-company-types': {
      facts: [
        ['SIer', 'System integrator: builds and runs systems for client companies'],
        ['元請け', 'Motouke: the prime contractor that signs with the client'],
        ['多重下請け', 'Multi-layer subcontracting: work passed down several companies'],
        ['SES', 'System engineering service: engineers placed at a client, often paid per month'],
        ['外資系', 'Gaishikei: a foreign-owned company’s operation in Japan']
      ],
      pitfalls: [
        'Accepting a job without asking which tier the company is in.',
        'Assuming “in-house” always means modern tools and practices.',
        'Treating a foreign firm’s higher pay without weighing job stability.'
      ],
      uses: [
        'Asking in interviews: who is the end client, and where will I sit?',
        'Choosing a first employer that builds the skills you want next.'
      ],
      interview: [
        { q: 'Why do engineers in lower subcontracting tiers often earn less?', a: 'Each layer above keeps a margin from the client’s price, so less money reaches the lower tiers, and they rarely control the design.' }
      ]
    },
    'wij-hours-leave': {
      facts: [
        ['法定労働時間', 'Statutory hours: 8 a day and 40 a week'],
        ['36協定', 'The agreement needed before any overtime; filed with the labour office'],
        ['Overtime cap', 'Normally 45 h a month and 360 h a year; special clauses allow more within strict limits'],
        ['割増賃金', 'Overtime premium: at least 25%; 50% beyond 60 h a month'],
        ['年次有給休暇', 'Annual paid leave: 10 days after 6 months, rising to 20']
      ],
      pitfalls: [
        'Not recording your own hours.',
        'Leaving paid leave unused until it expires after two years.',
        'Booking holidays in Golden Week or Obon at the last minute.'
      ],
      uses: [
        'Checking a payslip’s overtime line against your own log.',
        'Planning leave for the year in April with your manager.'
      ],
      interview: [
        { q: 'How much paid leave does a full-time employee get after 6 months?', a: '10 days, if they worked at least 80% of the scheduled days; it rises each year up to 20 days.' }
      ]
    }
  });
})();
