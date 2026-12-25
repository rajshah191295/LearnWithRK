/* Banking track: Real world lessons (level 'pro').
 * Japan's banking landscape, a client case (modernising a mainframe core) and a payday incident.
 * Same conventions as core.js: notes lines found by key, every step paints its full end state, numbers from
 * fixed data with checks that throw, sentences with numbers built with f('text {0}', value).
 * Japan facts are structural and as of 2026; market figures marked illustrative are invented.
 * People, companies and figures are fictional examples. General education, not legal or financial advice.
 * CSS: kit classes bnk- in core.css; this level's ids and classes bnp- in realworld.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="bnk-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral bnk-moral hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="bnk-jp">' + j + '</span> <span class="bnk-ro">' + r + '</span>' + (e ? ' <span class="bnk-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('banking ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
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


  var S = [];

  /* ======================= 1. Japan's banking landscape ======================= */
  var JL_T = [['Megabank groups', 'three national groups', 'banking, trust, securities, overseas', 'purple'],
    ['Regional banks', '地方銀行 · 第二地方銀行', 'one prefecture or region, local firms', 'blue'],
    ['Shinkin & credit co-ops', '信用金庫 · 信用組合', 'member-owned, small local businesses', 'green'],
    ['Internet banks', 'no branches', 'app-first, often part of a wider group', 'amber'],
    ['Postal bank', 'nationwide post offices', 'huge deposit base, limited lending', 'gray']];
  /* illustrative NIM path for a fictional regional bank (%), by year */
  var JL_NIM = [[2005, 1.9], [2010, 1.6], [2015, 1.3], [2020, 1.0], [2025, 1.1]];
  /* illustrative shared core: yearly running cost alone vs shared by five banks (¥ bn) */
  var JL_ALONE = 10, JL_SHARED = 15, JL_BANKS = 5, JL_EACH = JL_SHARED / JL_BANKS, JL_SAVE = Math.round(100 * (1 - JL_EACH / JL_ALONE));
  if (JL_T.length !== 5 || JL_NIM.length !== 5 || JL_EACH !== 3 || JL_SAVE !== 70) throw new Error('japan-banking-landscape: data');
  var jl = notes('japan-banking-landscape', [
    ['h1', '# Who is who (as of 2026)'],
    ['mb', 'Three megabank groups: national and global'],
    ['rb', 'Regional banks: one prefecture, local firms and people'],
    ['sk', 'Shinkin banks and credit co-ops: member-owned'],
    ['nb', 'Internet banks and a large postal bank'],
    ['b1', ''],
    ['h2', '# Rule makers and safety net'],
    ['fsa', 'FSA (金融庁): licenses and supervises banks'],
    ['boj', 'Bank of Japan: monetary policy, BOJ current accounts'],
    ['dic', 'Deposit insurance: up to ¥10 million per depositor per bank'],
    ['b2', ''],
    ['h3', '# Themes'],
    ['t1', 'Years of near-zero and negative rates squeezed NIM'],
    ['t2', 'March 2024: the BOJ ended negative rates, then raised them'],
    ['t3', 'Regions shrink and age: mergers, holding companies'],
    ['t4', 'Shared (joint-use) core systems cut IT cost'],
    ['b3', ''],
    ['h4', '# Working with Japanese banks'],
    ['w1', 'Stability first · detailed specs · long testing · consensus'],
    ['b4', ''],
    ['jp', '# メガバンク · 地銀 · 信金 · 金融庁']
  ]);
  var JL_TB = ids('bnp-jl-t', 5), JL_R = ids('bnp-jl-r', 3), JL_NB = ids('bnp-jl-n', 5), JL_NL = ids('bnp-jl-y', 5), JL_EV = ids('bnp-jl-e', 3);
  var JL_ALL = JL_TB.concat(JL_R, JL_NB, JL_NL, JL_EV, ['bnp-jl-nh', 'bnp-jl-co', 'bnp-jl-side', 'bnp-jl-moral']);
  var JL_PX = 150;
  var jlTiles = function (a, hl) { mark(a, JL_TB, hl.map(function (k) { return 'bnp-jl-t' + k; }), 'bnk-on'); };
  var JL_EVT = [['Mar 2024', 'negative rates end'], ['Jul 2024', 'policy rate 0.25%'], ['Jan 2025', 'policy rate 0.5%']];
  S.push({
    level: 'pro', id: 'japan-banking-landscape', title: 'Japan\'s Banking Landscape', pillar: 'Japan market', file: 'japan-banks.md',
    tag: 'Megabanks, regional banks and shinkin banks, a long era of near-zero rates, and a <b>turn</b> since 2024.',
    code: jl.code,
    html: JL_T.map(function (r, k) {
      return I('bnp-jl-t' + k, 20 + (k % 3) * 158, 30 + Math.floor(k / 3) * 128, '<b>' + r[0] + '</b><small>' + r[1] + '</small><small>' + r[2] + '</small>', { w: 146, h: 116, cls: 'bnk-box ' + r[3] + ' hidden' });
    }).join('') +
      [['FSA · 金融庁', 'licenses, supervises, inspects', 'blue'], ['Bank of Japan', 'policy rate, current accounts, settlement', 'purple'],
        ['Deposit insurance', 'protects depositors if a bank fails', 'green']].map(function (r, k) {
        return I('bnp-jl-r' + k, 20, 40 + k * 96, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 460, h: 84, cls: 'bnk-box ' + r[2] + ' hidden' });
      }).join('') +
      I('bnp-jl-nh', 20, 30, 'Hoshizora Bank (fictional) · NIM %, illustrative', { w: 460, cls: 'bnk-cap hidden' }) +
      JL_NIM.map(function (r, k) {
        var h = Math.round(r[1] * JL_PX);
        return I('bnp-jl-n' + k, 40 + k * 88, 330 - h, '<span>' + r[1].toFixed(1) + '</span>', { w: 60, h: h, cls: 'bnk-bar bnp-col ' + (k === 4 ? 'green' : 'blue') + ' hidden' }) +
          I('bnp-jl-y' + k, 40 + k * 88, 336, String(r[0]), { w: 60, cls: 'bnk-cap bnk-c hidden' });
      }).join('') +
      JL_EVT.map(function (r, k) { return I('bnp-jl-e' + k, 20 + k * 158, 366, '<b>' + r[0] + '</b> · ' + r[1], { w: 146, cls: 'bnk-tag green hidden' }); }).join('') +
      I('bnp-jl-co', 20, 40, '', { w: 460, cls: 'card blue hidden' }) +
      I('bnp-jl-side', 506, 30, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnp-jl-moral', 0, 404, 800, 'Thin margins, ageing regions, rising rates: change is coming'),
    steps: [
      { line: jl.at('h1', 'mb', 'rb', 'sk', 'nb'), say: 'Japan\'s banks come in five broad kinds, from three national <b>megabank groups</b> to member-owned <b>shinkin banks</b>.', run: function (a) {
        jlTiles(a, []);
        a.text('bnp-jl-side', hd('The map') + li('Very high deposits relative to the economy; savers have long kept money in banks.') +
          li('A few giants, then many regional and local lenders.'));
        paint(a, JL_ALL, JL_TB.join(' ') + ' bnp-jl-side');
      }, wait: 3800 },
      { line: jl.at('mb'), say: 'The <b>megabank groups</b> combine banking, trust, securities and card companies, and lend to large firms in Japan and abroad.', run: function (a) {
        jlTiles(a, [0]);
        a.text('bnp-jl-side', hd('Megabank groups') + li('Run as holding companies with many subsidiaries.') +
          li('Big overseas business, so they follow international Basel III standards.') + li('Huge IT budgets and long histories of system integration after mergers.'));
        paint(a, JL_ALL, JL_TB.join(' ') + ' bnp-jl-side');
      }, wait: 4000 },
      { line: jl.at('rb', 'sk'), say: '<b>Regional banks</b> and <b>shinkin banks</b> serve one area: local companies, households, and often the prefecture itself.', run: function (a) {
        jlTiles(a, [1, 2]);
        a.text('bnp-jl-side', hd('Local lenders') + li('Often the top bank in their prefecture, with deep ties to local firms.') +
          li('Shinkin banks and credit co-ops are owned by their members and lend mainly to small local businesses.'));
        paint(a, JL_ALL, JL_TB.join(' ') + ' bnp-jl-side');
      }, wait: 4000 },
      { line: jl.at('h2', 'fsa', 'boj', 'dic'), say: 'The <b>FSA</b> licenses and supervises banks; the <b>Bank of Japan</b> sets policy rates and runs settlement; deposit insurance protects savers.', run: function (a) {
        a.text('bnp-jl-side', hd('Safety net') + li('Ordinary deposits are protected up to ¥10 million principal plus interest per depositor per bank.') +
          li('Deposits used only for settlement (no interest) are protected in full.'));
        paint(a, JL_ALL, JL_R.join(' ') + ' bnp-jl-side');
      }, wait: 4200 },
      { line: jl.at('h3', 't1'), say: 'For two decades rates sat near zero, and below zero from 2016. Loan rates fell faster than deposit rates could, and <b>NIM</b> shrank.', run: function (a) {
        a.text('bnp-jl-side', hd('The squeeze') + li('Deposit rates could not go much below zero, but loan rates kept falling with competition.') +
          li('Banks answered with fee business, cost cuts and riskier securities. Figures here are illustrative.'));
        paint(a, JL_ALL, 'bnp-jl-nh ' + JL_NB.concat(JL_NL).join(' ') + ' bnp-jl-side');
      }, wait: 4200 },
      { line: jl.at('t2'), say: 'In <b>March 2024</b> the Bank of Japan ended negative rates, then raised its policy rate in July 2024 and January 2025. Margins began to recover.', run: function (a) {
        a.text('bnp-jl-side', hd('The turn') + li('Floating-rate loans reprice; deposit competition comes back after years.') +
          li('Bond portfolios bought at low yields show losses as rates rise.') + li('Rates may move further; check the latest BOJ decisions.'));
        paint(a, JL_ALL, 'bnp-jl-nh ' + JL_NB.concat(JL_NL, JL_EV).join(' ') + ' bnp-jl-side');
        a.flash('bnp-jl-n4');
      }, wait: 4400 },
      { line: jl.at('t3', 't4'), say: f('Shrinking, ageing regions push regional banks to <b>merge</b> and to <b>share core systems</b>: in this illustration each of {0} banks pays ¥{1} bn instead of ¥{2} bn, {3}% less.', JL_BANKS, JL_EACH, JL_ALONE, JL_SAVE), run: function (a) {
        a.text('bnp-jl-co', hd('Consolidation (illustrative figures)') + li('Holding companies group neighbouring banks; some merge outright.') +
          li(f('A shared core run by an IT vendor: ¥{0} bn a year split by {1} banks = ¥{2} bn each.', JL_SHARED, JL_BANKS, JL_EACH)) +
          li('Since 2020 a time-limited special law has eased competition review for regional bank mergers.'));
        a.text('bnp-jl-side', hd('Why') + li('Fewer young people and firms in many regions means less loan demand.') +
          li('IT and compliance costs do not shrink with the bank, so scale matters.'));
        paint(a, JL_ALL, 'bnp-jl-co bnp-jl-side');
      }, wait: 4600 },
      { line: jl.at('h4', 'w1'), say: 'Working with Japanese banks: <b>stability comes first</b>. Expect detailed design documents, long testing, and decisions built by consensus.', run: function (a) {
        a.text('bnp-jl-co', hd('What clients expect') + li('Zero-defect mindset for anything touching the core or payments.') +
          li('Formal approval (稟議 ringi) for changes; plans agreed months ahead.') + li('Vendors (SIers) run much of the IT; long relationships matter.'));
        a.text('bnp-jl-side', hd('Tips') + li('Bring evidence: test results, rehearsals, rollback plans.') + li('Use the Japanese system names: 勘定系, 情報系, 対外系.'));
        paint(a, JL_ALL, 'bnp-jl-co bnp-jl-side');
      }, wait: 4400 },
      { line: jl.at('jp'), say: 'Words you will hear every day: <b>メガバンク</b>, <b>地銀</b> (regional bank), <b>信金</b> (shinkin bank), <b>金融庁</b> (FSA).', run: function (a) {
        jlTiles(a, []);
        a.text('bnp-jl-side', hd('In Japanese') + li(jp('メガバンク', 'megabanku', 'megabank')) + li(jp('地銀', 'chigin', 'regional bank')) +
          li(jp('信金', 'shinkin', 'shinkin bank')) + li(jp('金融庁', 'kin\'yuuchou', 'FSA')));
        paint(a, JL_ALL, JL_TB.join(' ') + ' bnp-jl-side bnp-jl-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Case: modernising a mainframe core ======================= */
  /* options scored 1–5 on [risk, cost, time, flexibility] (5 = best); weights in % */
  var CM_W = [30, 25, 15, 30];
  var CM_O = [['Rehost', 'same COBOL on new hardware', [4, 4, 4, 1]], ['Rewrite', 'build a new core in-house', [1, 1, 1, 5]],
    ['Join a shared core', 'a vendor\'s joint-use system', [3, 4, 3, 2]], ['Hollow out', 'API layer, move products step by step', [4, 3, 3, 4]]];
  var CM_SC = CM_O.map(function (o) { return sum(o[2].map(function (s, k) { return s * CM_W[k]; })) / 5; });
  var CM_BEST = CM_SC.indexOf(Math.max.apply(null, CM_SC));
  /* data migration rehearsals: unexplained differences (accounts) */
  var CM_RH = [1240, 85, 0];
  /* cut-over weekend: [time, task] */
  var CM_CO = [['Fri 17:00', 'freeze changes, last batch on the mainframe'], ['Sat 02:00', 'extract, convert and load 1.2 million accounts'], ['Sun 09:00', 'reconcile every balance and the GL'],
    ['Sun 18:00', 'go / no-go decision'], ['Mon (holiday)', 'ATMs and app only, watch closely'], ['Tue 09:00', 'branches open on the new core']];
  if (sum(CM_W) !== 100 || CM_SC.join() !== '62,44,59,72' || CM_BEST !== 3 || CM_RH[2] !== 0 || CM_CO.length !== 6) throw new Error('core-modernisation-case: data');
  var cm = notes('core-modernisation-case', [
    ['h1', '# Hoshizora Bank (fictional regional bank)'],
    ['s1', '30-year-old COBOL core on a mainframe'],
    ['s2', 'Hardware support ends in 2029; experts retiring'],
    ['s3', 'A new product takes 9 months to launch'],
    ['b1', ''],
    ['h2', '# Options, weighted score (out of 100)'],
    ['o1', f('Rehost {0} · Rewrite {1} · Shared core {2} · Hollow out {3}', CM_SC[0], CM_SC[1], CM_SC[2], CM_SC[3])],
    ['w', f('Weights: risk {0} · cost {1} · time {2} · flexibility {3}', CM_W[0], CM_W[1], CM_W[2], CM_W[3])],
    ['b2', ''],
    ['h3', '# Roadmap: hollow out in three phases'],
    ['p', 'API layer → new products on a modern core → migrate, retire'],
    ['b3', ''],
    ['h4', '# Migration'],
    ['rh', f('Rehearsals: {0} → {1} → {2} unexplained differences', num(CM_RH[0]), CM_RH[1], CM_RH[2])],
    ['pr', 'Parallel run: same input to both, compare daily'],
    ['co', 'Cut-over on a long weekend · go / no-go · rollback ready'],
    ['b4', ''],
    ['jp', '# 勘定系更改 · 移行リハーサル · 本番切替 · 共同利用型']
  ]);
  var CM_OB = ids('bnp-cm-o', 4), CM_RB = ids('bnp-cm-r', 3), CM_RL = ids('bnp-cm-q', 3), CM_CT = ids('bnp-cm-c', 6), CM_PH = ids('bnp-cm-p', 3);
  var CM_ALL = CM_OB.concat(CM_RB, CM_RL, CM_CT, CM_PH, ['bnp-cm-sit', 'bnp-cm-mx', 'bnp-cm-rh', 'bnp-cm-par', 'bnp-cm-side', 'bnp-cm-moral']);
  var cmMatrix = function () {
    var names = ['Risk', 'Cost', 'Time', 'Flexibility'];
    return hd('Scoring matrix (1–5, 5 = best)') + '<div class="bnk-tbl"><table><tr><th>' + 'Option' + '</th>' +
      names.map(function (n, k) { return '<th class="n">' + n + ' ' + CM_W[k] + '%</th>'; }).join('') + '<th class="n">' + 'Score' + '</th></tr>' +
      CM_O.map(function (o, i) {
        return '<tr' + (i === CM_BEST ? ' class="bnk-hl"' : '') + '><td>' + o[0] + '</td>' + o[2].map(function (s) { return '<td class="n">' + s + '</td>'; }).join('') +
          '<td class="n"><b>' + CM_SC[i] + '</b></td></tr>';
      }).join('') + '</table></div>';
  };
  var CM_PHT = [['Phase 1 · year 1', 'API layer in front of the core; channels stop calling it directly', 'blue'],
    ['Phase 2 · year 2', 'new deposit and loan products live on a modern core', 'purple'], ['Phase 3 · year 3', 'migrate the remaining accounts, retire the mainframe', 'green']];
  var CM_RX = 1240 / 300;
  S.push({
    level: 'pro', id: 'core-modernisation-case', title: 'Case: Modernising a Mainframe Core', pillar: 'Client project', file: 'core-case.md',
    tag: 'A regional bank must leave its <b>mainframe core</b>. Choose the path with a scored matrix, then <b>rehearse</b> the migration until it is boring.',
    code: cm.code,
    html: I('bnp-cm-sit', 20, 30, '', { w: 460, cls: 'card red hidden' }) +
      CM_O.map(function (o, k) {
        return I('bnp-cm-o' + k, 20 + (k % 2) * 236, 40 + Math.floor(k / 2) * 106, '<b>' + o[0] + '</b><small>' + o[1] + '</small>', { w: 224, h: 94, cls: 'bnk-box gray hidden' });
      }).join('') +
      I('bnp-cm-mx', 20, 30, '', { w: 460, cls: 'card gray hidden' }) +
      CM_PHT.map(function (p, k) { return I('bnp-cm-p' + k, 20, 40 + k * 100, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 460, h: 88, cls: 'bnk-box ' + p[2] + ' hidden' }); }).join('') +
      I('bnp-cm-rh', 20, 30, 'Migration rehearsals · unexplained differences (accounts)', { w: 460, cls: 'bnk-cap hidden' }) +
      CM_RH.map(function (v, k) {
        return I('bnp-cm-q' + k, 0, 70 + k * 56, f('Rehearsal {0}', k + 1), { w: 120, h: 40, cls: 'bnk-blab hidden' }) +
          I('bnp-cm-r' + k, 130, 70 + k * 56, '<span>' + num(v) + '</span>', { w: Math.max(44, Math.round(v / CM_RX)), h: 40, cls: 'bnk-bar ' + (v ? (k ? 'amber' : 'red') : 'green') + ' hidden' });
      }).join('') +
      I('bnp-cm-par', 20, 250, '', { w: 460, cls: 'card blue hidden' }) +
      CM_CO.map(function (c, k) {
        return I('bnp-cm-c' + k, 20, 30 + k * 60, '<b>' + c[0] + '</b><span>' + c[1] + '</span>', { w: 460, h: 50, cls: 'bnp-step ' + (k === 3 ? 'amber' : 'blue') + ' hidden' });
      }).join('') +
      I('bnp-cm-side', 506, 30, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnp-cm-moral', 0, 404, 800, 'Score the options, move in steps, rehearse until boring'),
    steps: [
      { line: cm.at('h1', 's1', 's2', 's3'), say: 'Hoshizora Bank runs a <b>30-year-old COBOL core</b>. Hardware support ends in 2029, its experts are retiring, and new products take 9 months.', run: function (a) {
        a.text('bnp-cm-sit', hd('The situation') + li('1.2 million accounts, 140 branches, one mainframe core.') +
          li('Every change needs scarce COBOL skills and a full regression test.') + li('The board wants faster products and lower IT cost, with no outages.'));
        a.text('bnp-cm-side', hd('Your role') + li('Sakura Systems (fictional) is asked to propose a path and a plan.') + li('First, frame the options honestly.'));
        paint(a, CM_ALL, 'bnp-cm-sit bnp-cm-side');
      }, wait: 4200 },
      { line: cm.at('h2'), say: 'Four realistic options: <b>rehost</b>, <b>rewrite</b>, <b>join a shared core</b>, or <b>hollow out</b> the old core step by step behind an API layer.', run: function (a) {
        mark(a, CM_OB, [], 'bnk-on');
        CM_OB.forEach(function (id) { tone(a, id, 'gray'); });
        a.text('bnp-cm-side', hd('Options') + li('<b>Rehost</b>: cheap and safe, but nothing becomes easier to change.') +
          li('<b>Rewrite</b>: flexible, but big-bang rewrites of banking cores are famously risky.') + li('<b>Shared core</b>: lower cost, less control over the roadmap.'));
        paint(a, CM_ALL, CM_OB.join(' ') + ' bnp-cm-side');
      }, wait: 4400 },
      { line: cm.at('o1', 'w'), say: f('A <b>weighted scoring matrix</b> makes the choice explicit. Hollowing out scores <b>{0}</b>, ahead of rehosting at {1}.', CM_SC[3], CM_SC[0]), run: function (a) {
        a.text('bnp-cm-mx', cmMatrix());
        a.text('bnp-cm-side', hd('Why a matrix') + li('The client agrees the weights before the scores, so the result is not a surprise.') +
          li('Score = Σ (score × weight) ÷ 5.') + li('Run it again with other weights: does the winner change?'));
        paint(a, CM_ALL, 'bnp-cm-mx bnp-cm-side');
      }, wait: 4600 },
      { line: cm.at('h3', 'p'), say: 'The roadmap: first an <b>API layer</b>, then new products on a <b>modern core</b>, then migrate what is left and <b>retire</b> the mainframe.', run: function (a) {
        a.text('bnp-cm-side', hd('Hollow out ("strangler")') + li('Each phase delivers value on its own and can stop safely.') +
          li('The old and new cores run side by side for a while, so the integration layer routes each product to the right one.'));
        paint(a, CM_ALL, CM_PH.join(' ') + ' bnp-cm-side');
      }, wait: 4400 },
      { line: cm.at('h4', 'rh'), say: f('Data migration is <b>rehearsed</b> with real data. Differences fall from {0} to {1} to <b>{2}</b>: the go criterion.', num(CM_RH[0]), CM_RH[1], CM_RH[2]), run: function (a) {
        a.text('bnp-cm-side', hd('Rehearsals') + li('Each run converts every account and compares balances, rates and history.') +
          li('Each difference is explained and fixed: code values, rounding, old data quirks.') + li('Rehearsals also time the cut-over steps.'));
        paint(a, CM_ALL, 'bnp-cm-rh ' + CM_RB.concat(CM_RL).join(' ') + ' bnp-cm-side');
      }, wait: 4400 },
      { line: cm.at('pr'), say: 'Then a <b>parallel run</b>: the same day\'s transactions go into both systems and every balance is compared each night.', run: function (a) {
        a.text('bnp-cm-par', hd('Parallel run · 1 month') + li('Interest, fees and the GL must match to the yen, or each difference must be explained.'));
        a.text('bnp-cm-side', hd('Evidence') + li('Results go into the go / no-go pack for management and, for major changes, the regulator conversation.'));
        paint(a, CM_ALL, 'bnp-cm-rh ' + CM_RB.concat(CM_RL).join(' ') + ' bnp-cm-par bnp-cm-side');
      }, wait: 4200 },
      { line: cm.at('co'), say: '<b>Cut-over</b> is planned for a long holiday weekend, with a <b>go / no-go</b> decision on Sunday evening.', run: function (a) {
        a.text('bnp-cm-side', hd('Cut-over plan') + li('Every task has an owner, a start time and a checkpoint.') +
          li('Before go / no-go, the old core is kept ready so the bank can <b>roll back</b>.'));
        paint(a, CM_ALL, CM_CT.join(' ') + ' bnp-cm-side');
        a.flash('bnp-cm-c3');
      }, wait: 4400 },
      { line: cm.at('co'), say: 'Why so careful? Failures during bank system changes have led to long outages and <b>business improvement orders</b> from the FSA.', run: function (a) {
        a.text('bnp-cm-side', hd('Risk view') + li('The FSA expects strong system risk management and is told about major changes in advance.') +
          li('Plan for the worst: rollback, branch fallback procedures, a customer notice ready to publish.'));
        paint(a, CM_ALL, CM_CT.join(' ') + ' bnp-cm-side');
      }, wait: 4200 },
      { line: cm.at('jp'), say: 'In Japanese: replacing the core is <b>勘定系更改</b>, rehearsals are <b>移行リハーサル</b>, cut-over is <b>本番切替</b>, and a shared core is <b>共同利用型</b>.', run: function (a) {
        a.text('bnp-cm-mx', cmMatrix());
        a.text('bnp-cm-side', hd('In Japanese') + li(jp('勘定系更改', 'kanjoukei koukai', 'core replacement')) + li(jp('移行リハーサル', 'ikou rihaasaru', 'migration rehearsal')) +
          li(jp('本番切替', 'honban kirikae', 'cut-over')) + li(jp('共同利用型', 'kyoudou riyou gata', 'shared (joint-use)')));
        paint(a, CM_ALL, 'bnp-cm-mx bnp-cm-side bnp-cm-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Incident: payday transfers stuck ======================= */
  var PI_N = 18400, PI_AVG = 300000, PI_CO = 1150, PI_NORMAL = 6000;
  var PI_AMT = PI_N * PI_AVG;
  var hm = function (m) { var h = Math.floor(m / 60), x = m % 60; return (h < 10 ? '0' : '') + h + ':' + (x < 10 ? '0' : '') + x; };
  var PI_PLAN = 6 * 60 + 30, PI_DONE = 9 * 60 + 40, PI_LATE = PI_DONE - PI_PLAN;
  /* timeline: [minute of day, event, tone] */
  var PI_TL = [[PI_PLAN, 'batch not finished · alert', 'red'], [7 * 60, 'severity 1 declared', 'red'], [8 * 60, 'rerun in 4 parallel streams', 'amber'],
    [8 * 60 + 30, 'web notice · call-centre script', 'blue'], [PI_DONE, 'transfer files complete', 'green'], [10 * 60 + 15, 'sent to the Zengin system', 'green'],
    [11 * 60 + 30, 'all salaries credited', 'green']];
  if (PI_AMT !== 5520000000 || PI_LATE !== 190 || Math.round(PI_N / PI_NORMAL * 10) / 10 !== 3.1 || PI_TL.length !== 7) throw new Error('payday-incident: data');
  var pi = notes('payday-incident', [
    ['h1', '# The 25th: payday at Hoshizora Bank'],
    ['v', f('{0} outgoing salary transfers (normal day: {1})', num(PI_N), num(PI_NORMAL))],
    ['b1', ''],
    ['h2', '# 06:30 · the night batch has not finished'],
    ['imp', f('Impact: ¥{0} bn for staff of {1} companies', (PI_AMT / 1e9).toFixed(2), num(PI_CO))],
    ['b2', ''],
    ['h3', '# Response'],
    ['r1', 'Declare severity 1 · one incident commander'],
    ['r2', 'Workaround: rerun the job in 4 parallel streams'],
    ['r3', 'Tell customers early: web, call centre, branches, companies'],
    ['r4', 'Report the system failure to the FSA promptly'],
    ['b3', ''],
    ['h4', '# Recovery'],
    ['rec', f('Files done {0} ({1} min late) · all credited by {2}', hm(PI_DONE), PI_LATE, hm(PI_TL[6][0]))],
    ['b4', ''],
    ['h5', '# Blameless postmortem'],
    ['rc', 'Root cause: untested parameter change slowed the job'],
    ['act', 'Actions: payday-volume tests · early warning · change freeze'],
    ['b5', ''],
    ['jp', '# 障害 · 給与振込 · 再発防止策']
  ]);
  var PI_T = ids('bnp-pi-t', 7);
  var PI_K = ids('bnp-pi-k', 5);
  var PI_GANTT = 'bnp-pi-plan bnp-pi-act bnp-pi-now ' + PI_K.join(' ');
  var PI_ALL = PI_T.concat(PI_K, ['bnp-pi-now', 'bnp-pi-v0', 'bnp-pi-v1', 'bnp-pi-l0', 'bnp-pi-l1', 'bnp-pi-plan', 'bnp-pi-act', 'bnp-pi-imp', 'bnp-pi-roles', 'bnp-pi-pm',
    'bnp-pi-side', 'bnp-pi-moral']);
  /* show the first n timeline rows */
  var piTl = function (n) { return PI_T.slice(0, n).join(' '); };
  var piX = function (m) { return 20 + Math.round((m - 120) * 0.9); };   /* batch Gantt: 02:00 at x = 20, 0.9 px per minute */
  S.push({
    level: 'pro', id: 'payday-incident', title: 'Incident: Payday Transfers Stuck', pillar: 'Operations', file: 'payday-incident.md',
    tag: 'On payday a slow night batch holds <b>18,400 salary transfers</b>. Restore service, keep customers informed, report, and learn without blame.',
    code: pi.code,
    html: I('bnp-pi-l0', 0, 70, 'Normal day', { w: 110, h: 40, cls: 'bnk-blab hidden' }) +
      I('bnp-pi-v0', 120, 70, '<span>' + num(PI_NORMAL) + '</span>', { w: Math.round(PI_NORMAL / 50), h: 40, cls: 'bnk-bar gray hidden' }) +
      I('bnp-pi-l1', 0, 124, 'Payday (25th)', { w: 110, h: 40, cls: 'bnk-blab hidden' }) +
      I('bnp-pi-v1', 120, 124, '<span>' + num(PI_N) + '</span>', { w: Math.round(PI_N / 50), h: 40, cls: 'bnk-bar amber hidden' }) +
      I('bnp-pi-plan', piX(2 * 60), 210, f('planned · ends {0}', hm(PI_PLAN)), { w: piX(PI_PLAN) - piX(2 * 60), h: 36, cls: 'bnk-bar bnp-gantt blue hidden' }) +
      I('bnp-pi-act', piX(2 * 60), 256, f('actual · ends {0}', hm(PI_DONE)), { w: piX(PI_DONE) - piX(2 * 60), h: 36, cls: 'bnk-bar bnp-gantt red hidden' }) +
      [2, 4, 6, 8, 10].map(function (h, k) { return I('bnp-pi-k' + k, piX(h * 60) - 20, 186, hm(h * 60), { w: 40, cls: 'bnk-cap bnk-c hidden' }); }).join('') +
      I('bnp-pi-now', piX(PI_PLAN) - 1, 204, '', { w: 2, h: 96, cls: 'bnp-now hidden' }) +
      I('bnp-pi-imp', 20, 310, '', { w: 460, cls: 'card red hidden' }) +
      PI_TL.map(function (t, k) {
        return I('bnp-pi-t' + k, 20, 30 + k * 48, '<b>' + hm(t[0]) + '</b><span>' + t[1] + '</span>', { w: 460, h: 40, cls: 'bnp-step ' + t[2] + ' hidden' });
      }).join('') +
      I('bnp-pi-roles', 20, 130, '', { w: 460, cls: 'card amber hidden' }) +
      I('bnp-pi-pm', 20, 30, '', { w: 460, cls: 'card purple hidden' }) +
      I('bnp-pi-side', 506, 30, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnp-pi-moral', 0, 404, 800, 'Restore fast, tell people early, fix the system, not the person'),
    steps: [
      { line: pi.at('h1', 'v'), say: f('In Japan many salaries are paid on the <b>25th</b>. Hoshizora Bank must send <b>{0}</b> salary transfers to other banks, about 3 times a normal day.', num(PI_N)), run: function (a) {
        a.text('bnp-pi-side', hd('Payday') + li('Companies upload salary files days ahead; the night batch turns them into transfers.') +
          li('Employees expect the money in the morning. Late salaries make the news.'));
        paint(a, PI_ALL, 'bnp-pi-l0 bnp-pi-v0 bnp-pi-l1 bnp-pi-v1 bnp-pi-side');
      }, wait: 4000 },
      { line: pi.at('h2'), say: f('At <b>{0}</b> monitoring shows the night job still running. It will finish at {1}: <b>{2} minutes</b> late.', hm(PI_PLAN), hm(PI_DONE), PI_LATE), run: function (a) {
        a.text('bnp-pi-side', hd('Detection') + li('The batch scheduler raised an alert at the planned end time.') +
          li('Question for later: why did nobody see it coming at 04:00?'));
        paint(a, PI_ALL, PI_GANTT + ' bnp-pi-side');
        a.flash('bnp-pi-act');
      }, wait: 4000 },
      { line: pi.at('imp'), say: f('Impact: <b>¥{0} billion</b> of salaries for staff of {1} companies will not leave on time unless the team acts.', (PI_AMT / 1e9).toFixed(2), num(PI_CO)), run: function (a) {
        a.text('bnp-pi-imp', hd('Impact') + li(f('{0} transfers × ¥{1} average = ¥{2}', num(PI_N), num(PI_AVG), num(PI_AMT))) +
          li('Customers of many other banks are waiting for this money too.'));
        a.text('bnp-pi-side', hd('Size it fast') + li('Who is hit, how much, by when? These numbers drive severity, comms and the regulator report.'));
        paint(a, PI_ALL, PI_GANTT + ' bnp-pi-imp bnp-pi-side');
      }, wait: 4000 },
      { line: pi.at('h3', 'r1'), say: 'The duty manager declares <b>severity 1</b>. One <b>incident commander</b> runs the call; tech, comms and business leads each own one job.', run: function (a) {
        a.text('bnp-pi-roles', hd('Incident roles') + li('<b>Incident commander</b>: decisions, timeline, updates every 30 minutes.') +
          li('<b>Tech lead</b>: diagnosis and workaround.') + li('<b>Comms lead</b>: customers, branches, corporate clients.') +
          li('<b>Business / compliance</b>: impact, regulator report.'));
        a.text('bnp-pi-side', hd('Why roles') + li('Without them, everyone debugs and no one tells customers.'));
        paint(a, PI_ALL, 'bnp-pi-roles bnp-pi-side ' + piTl(2));
      }, wait: 4400 },
      { line: pi.at('r2'), say: 'Workaround: the tech lead splits the remaining records into <b>four parallel streams</b>, tested during an earlier drill.', run: function (a) {
        a.text('bnp-pi-side', hd('Workaround first') + li('Restore service before finding the root cause.') + li('Use a known, rehearsed procedure; do not invent risky fixes at 8 a.m.'));
        paint(a, PI_ALL, 'bnp-pi-side ' + piTl(3));
      }, wait: 4000 },
      { line: pi.at('r3', 'r4'), say: 'By 08:30 a notice is on the website, the call centre has a script and corporate clients are told. The bank also <b>reports</b> the failure to the FSA.', run: function (a) {
        a.text('bnp-pi-side', hd('Communicate early') + li('Say what happened, who is affected, and when the next update comes, even before the fix is known.') +
          li('Banks report significant system failures to the FSA promptly, then send a fuller report.'));
        paint(a, PI_ALL, 'bnp-pi-side ' + piTl(4));
      }, wait: 4400 },
      { line: pi.at('h4', 'rec'), say: f('Files complete at {0}, go to the Zengin system at {1}, and every salary is credited by <b>{2}</b>.', hm(PI_DONE), hm(PI_TL[5][0]), hm(PI_TL[6][0])), run: function (a) {
        a.text('bnp-pi-side', hd('Recovery') + li('Confirm with receiving banks and spot-check accounts before closing the incident.') +
          li('Then a final notice to customers and an apology.'));
        paint(a, PI_ALL, 'bnp-pi-side ' + piTl(7));
      }, wait: 4200 },
      { line: pi.at('h5', 'rc', 'act'), say: 'The <b>blameless postmortem</b>: an untested parameter change slowed the job on the heaviest day. Actions fix the system, each with an owner and a date.', run: function (a) {
        a.text('bnp-pi-pm', hd('Postmortem') + '<div class="bnk-tbl"><table><tr><th>' + 'Action' + '</th><th>' + 'Owner' + '</th></tr>' +
          '<tr><td>' + 'Test batch changes with payday volume' + '</td><td>' + 'Batch team' + '</td></tr>' +
          '<tr><td>' + 'Early warning at 04:00 from run-time projection' + '</td><td>' + 'Operations' + '</td></tr>' +
          '<tr><td>' + 'No batch changes in the 3 days before payday' + '</td><td>' + 'Change manager' + '</td></tr>' +
          '<tr><td>' + 'Ready-made notice templates' + '</td><td>' + 'Customer comms' + '</td></tr></table></div>' +
          li('Contributing factor: the change review never asked about payday volume.'));
        a.text('bnp-pi-side', hd('Blameless') + li('Ask how the system let a mistake through, not who made it.') +
          li('People then report problems early instead of hiding them.'));
        paint(a, PI_ALL, 'bnp-pi-pm bnp-pi-side');
      }, wait: 4600 },
      { line: pi.at('jp'), say: 'In Japanese: an incident is <b>障害</b> (shougai), a salary transfer <b>給与振込</b>, and the preventive actions <b>再発防止策</b>.', run: function (a) {
        a.text('bnp-pi-side', hd('In Japanese') + li(jp('障害', 'shougai', 'incident, failure')) + li(jp('給与振込', 'kyuuyo furikomi', 'salary transfer')) +
          li(jp('再発防止策', 'saihatsu boushi saku', 'preventive actions')) + li(jp('障害報告', 'shougai houkoku', 'incident report')));
        paint(a, PI_ALL, 'bnp-pi-side bnp-pi-moral ' + piTl(7));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-banking-landscape': {
      facts: [
        ['Megabank groups', 'Three national financial groups with banking, trust, securities and large overseas businesses'],
        ['Regional banks', 'First-tier (地方銀行) and second-tier (第二地方銀行) banks rooted in one prefecture or region'],
        ['Shinkin banks / credit co-ops', 'Member-owned co-operative lenders focused on small local businesses and households'],
        ['FSA (金融庁)', 'Licenses, supervises and inspects banks; can issue business improvement orders'],
        ['Rates', 'Negative rates from 2016 until March 2024; the BOJ then raised its policy rate (as of 2026, check the latest decisions)']
      ],
      pitfalls: [
        'Treating "Japanese banks" as one market: a megabank and a shinkin bank have very different clients, systems and budgets.',
        'Assuming the low-rate playbook still holds: deposit competition and repricing are back since 2024.',
        'Quoting market figures from memory in a proposal: check current FSA, BOJ or bank disclosures first.'
      ],
      uses: [
        'Account planning for IT vendors: which banks share a core, who is merging, who has a modernisation budget.',
        'Product ideas for regional banks: business succession support, consulting for local SMEs, digital channels.',
        'Briefing overseas colleagues before a Japanese banking project.'
      ],
      interview: [
        { q: 'Why have Japanese regional banks consolidated?', a: 'Shrinking, ageing local populations mean less loan demand, years of low rates squeezed margins, and IT and compliance costs do not shrink with the bank. Holding companies, mergers and shared core systems spread those costs.' },
        { q: 'How did the end of negative rates in 2024 affect banks?', a: 'Floating loans started to reprice upward and NIMs began to recover, while deposit competition returned and low-yield bond holdings showed losses as rates rose.' }
      ]
    },
    'core-modernisation-case': {
      facts: [
        ['Rehost', 'Move the existing code to new hardware or the cloud without changing it'],
        ['Hollow out / strangler', 'Put an API layer in front and move functions to a new platform one by one'],
        ['Shared (joint-use) core', 'A core system run by a vendor and used by several banks, common among Japanese regional banks'],
        ['Migration rehearsal', 'A full trial conversion with real data and timings, repeated until differences reach zero'],
        ['Go / no-go', 'A formal decision point with agreed criteria, after which rollback becomes much harder']
      ],
      pitfalls: [
        'Choosing an option first and building the scoring afterwards: agree weights with the client up front.',
        'Planning one big-bang cut-over with no rehearsal, no parallel run and no rollback.',
        'Underestimating old data: decades of special cases, code values and manual fixes surface only in rehearsals.'
      ],
      uses: [
        'Proposals and steering-committee papers for core banking replacement (勘定系更改).',
        'Migration plans with rehearsal schedules, reconciliation reports and cut-over runbooks.',
        'Risk discussions with the bank\'s system risk team and, for major changes, the regulator.'
      ],
      interview: [
        { q: 'How would you reduce risk in a core banking migration?', a: 'Move in phases behind an API layer, rehearse the data migration several times with real data until differences are zero, run old and new in parallel, cut over in a long window with clear go / no-go criteria, and keep a tested rollback.' },
        { q: 'Why might a bank choose to join a shared core instead of building its own?', a: 'Lower and more predictable cost, proven software, shared regulatory updates. The trade-off is less control over features and timing.' }
      ]
    },
    'payday-incident': {
      facts: [
        ['Severity 1', 'An incident with wide customer impact that needs an immediate, coordinated response'],
        ['Incident commander', 'One person who runs the response, makes decisions and keeps the timeline'],
        ['Workaround', 'A safe, known step that restores service before the root cause is fixed'],
        ['Blameless postmortem', 'A review that looks for system causes and actions, not individuals to blame'],
        ['Regulator report', 'Japanese banks report significant system failures to the FSA promptly, followed by a detailed report']
      ],
      pitfalls: [
        'Everyone debugging and nobody talking to customers or branches.',
        'Waiting for the root cause before saying anything publicly.',
        'Ending the postmortem with "be more careful" instead of concrete actions with owners and dates.'
      ],
      uses: [
        'Incident runbooks and severity definitions for core and payment systems.',
        'Capacity planning for peak days: payday, month-end and 五十日 (days ending in 5 or 0).',
        'Change management rules such as freezes before peak days.'
      ],
      interview: [
        { q: 'What do you do in the first 30 minutes of a payment incident?', a: 'Confirm the impact (who, how much, by when), declare severity and an incident commander, start a timeline, pick a safe workaround, and get the first customer and internal notices out with a time for the next update.' },
        { q: 'What makes a good postmortem action?', a: 'It fixes a system weakness, is specific and testable, and has one owner and a due date, for example "test batch changes with payday volume before release".' }
      ]
    }
  });
})();
