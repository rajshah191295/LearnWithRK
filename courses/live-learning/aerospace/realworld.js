/* Aerospace & Defence Basics track: Real-world lessons (level 'pro').
 * A client project case (paperless task cards at an MRO), the Japan market, and an incident: an aircraft on
 * ground and the fastest, cheapest safe fix.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state (paint/wires/mark below), so a deep link or a jump looks like playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Kitakaze Aero Engineering, Hoshizora Air and every figure are fictional. Facts about the Japan market are
 * kept general and were true at the time of writing.
 * CSS: core.css (shared kit classes aes-) and realworld.css (this level's ids and classes aer-). */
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
  var li = function (html, cls) { return '<div class="aes-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral aes-moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, t) {
    return I(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'aes-box ' + (t || 'gray') + ' hidden' });
  };
  var side = function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'card gray aes-side hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="aes-jp">' + j + '</span> <span class="aes-ro">' + r + '</span>' + (e ? ' <span class="aes-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('aerospace ' + name + ': notes key not found: ' + arguments[k]);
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

  /* ======================= 1. Client case: paperless task cards ======================= */
  var EC_PH = [['Discover', 2, 'purple'], ['Pilot', 3, 'blue'], ['Roll-out', 6, 'green']];
  var EC_MON = sum(EC_PH.map(function (r) { return r[1]; }));
  /* KPI before / after: [label, before, after, unit] */
  var EC_K = [['Record errors per check', 40, 6, ''], ['C-check TAT (days)', 26, 23, ''], ['Paperwork per task (min)', 12, 5, '']];
  var ecPct = function (r) { return Math.round(100 * (r[1] - r[2]) / r[1]); };
  var EC_TASKS = 1800, EC_SAVEM = (EC_K[2][1] - EC_K[2][2]) * EC_TASKS, EC_SAVEH = EC_SAVEM / 60;
  if (EC_MON !== 11 || ecPct(EC_K[0]) !== 85 || ecPct(EC_K[1]) !== 12 || ecPct(EC_K[2]) !== 58 || EC_SAVEM !== 12600 || EC_SAVEH !== 210) throw new Error('aero-etaskcard-case: data');
  var ec = notes('aero-etaskcard-case', [
    ['h1', '# Client: Kitakaze Aero Engineering (fictional)'],
    ['cl', 'Heavy checks for airlines · paper task cards'],
    ['pb', f('Problem: {0} record errors per C-check', EC_K[0][1])],
    ['b1', ''],
    ['h2', f('# Plan: {0} months', EC_MON)],
    ['dis', f('Discover ({0}): shadow mechanics, map the process', EC_PH[0][1])],
    ['cmp', 'Compliance first: the authority accepts the new procedures'],
    ['pil', f('Pilot ({0}): one hangar line, offline tablets', EC_PH[1][1])],
    ['rol', f('Roll-out ({0}): in waves, paper as a fallback', EC_PH[2][1])],
    ['b2', ''],
    ['h3', '# Results of the pilot'],
    ['r1', f('Record errors {0} → {1} (−{2}%)', EC_K[0][1], EC_K[0][2], ecPct(EC_K[0]))],
    ['r2', f('TAT {0} → {1} days (−{2}%)', EC_K[1][1], EC_K[1][2], ecPct(EC_K[1]))],
    ['r3', f('Paperwork {0} → {1} min × {2} tasks = {3} h saved per check', EC_K[2][1], EC_K[2][2], num(EC_TASKS), EC_SAVEH)],
    ['b3', ''],
    ['jp', '# 作業指示書 sagyō shijisho · task card']
  ]);
  var EC_P = ids('aer-ec-p', 3), EC_L = ids('aer-ec-l', 3), EC_B = ids('aer-ec-b', 3), EC_A = ids('aer-ec-a', 3), EC_R = ids('aer-ec-r', 3);
  var EC_PX = 40, EC_BMAX = 260;
  var ecPhases = function () {
    var x = 20;
    return EC_PH.map(function (r, k) { var w = r[1] * EC_PX, h = I('aer-ec-p' + k, x, 28, '<span>' + r[0] + '</span><b>' + r[1] + '</b>', { w: w, h: 40, cls: 'aes-seg ' + r[2] + ' hidden' }); x += w; return h; }).join('');
  };
  var ecRows = function () {
    return EC_K.map(function (r, k) {
      var y = 112 + k * 56, wa = Math.round(EC_BMAX * r[2] / r[1]);
      return I('aer-ec-l' + k, 20, y, r[0], { w: 150, h: 44, cls: 'aes-blab hidden' }) +
        I('aer-ec-b' + k, 180, y, String(r[1]), { w: EC_BMAX, h: 20, cls: 'aes-hbar gray hidden' }) +
        I('aer-ec-a' + k, 180, y + 24, String(r[2]), { w: Math.max(wa, 30), h: 20, cls: 'aes-hbar green hidden' });
    }).join('');
  };
  var EC_RK = [['Authority', 'accepts e-signatures', 'red'], ['Hangar Wi-Fi', 'offline mode', 'amber'], ['Mechanics', 'super-users', 'blue']];
  var EC_ALL = EC_P.concat(EC_L, EC_B, EC_A, EC_R, ['aer-ec-cap', 'aer-ec-side', 'aer-ec-moral']);
  var ecRow = function (k, both) { return 'aer-ec-l' + k + ' aer-ec-b' + k + (both ? ' aer-ec-a' + k : ''); };
  S.push({
    level: 'pro', id: 'aero-etaskcard-case', title: 'Client Case: Paperless Task Cards at an MRO', pillar: 'Client project', file: 'etaskcard-case.md',
    tag: 'In a regulated hangar, digital work succeeds when <b>compliance and mechanics</b> come first and the tablets second.',
    code: ec.code,
    html: ecPhases() +
      I('aer-ec-cap', 20, 72, f('Project plan, months ({0} in total)', EC_MON), { w: 440, cls: 'aes-cap hidden' }) +
      ecRows() +
      EC_RK.map(function (r, k) { return box('aer-ec-r' + k, 20 + k * 150, 292, 140, 64, r[0], r[1], r[2]); }).join('') +
      side('aer-ec-side', 480, 24, 300) +
      moral('aer-ec-moral', 0, 404, 800, 'Get the rules and the people right, then the tablets pay off'),
    steps: [
      { line: ec.at('h1', 'cl', 'pb'), say: f('<b>Kitakaze Aero Engineering</b> does heavy checks with paper task cards. Each C-check ends with about <b>{0} record errors</b> to fix.', EC_K[0][1]), run: function (a) {
        a.text('aer-ec-side', hd('The client') + li('An MRO near Nagoya, serving several airlines.') +
          li('Errors are missing stamps, unreadable entries and wrong part numbers: each one delays the aircraft\'s release.'));
        paint(a, EC_ALL, ecRow(0, false) + ' aer-ec-side');
      }, wait: 4000 },
      { line: ec.at('h2', 'dis'), say: f('The project starts with {0} months of <b>discovery</b>: the team works beside mechanics and maps how a task card really moves.', EC_PH[0][1]), run: function (a) {
        a.text('aer-ec-side', hd('Discovery') + li(f('A C-check uses about <b>{0}</b> task cards.', num(EC_TASKS))) +
          li(f('Each card takes about {0} minutes of paperwork: finding, stamping, copying.', EC_K[2][1])));
        paint(a, EC_ALL, 'aer-ec-p0 aer-ec-cap ' + ecRow(0, false) + ' aer-ec-side');
      }, wait: 4000 },
      { line: ec.at('cmp'), say: '<b>Compliance comes first.</b> The authority must accept the new procedures for electronic signatures and records before any live use.', run: function (a) {
        a.text('aer-ec-side', hd('Compliance') + li('Who may sign what, how a signature is proven, and how records are kept and audited.') +
          li('The approved procedures manual is updated first.'));
        paint(a, EC_ALL, 'aer-ec-p0 aer-ec-cap ' + ecRow(0, false) + ' aer-ec-r0 aer-ec-side');
        mark(a, EC_R, ['aer-ec-r0'], 'aes-on');
      }, wait: 4200 },
      { line: ec.at('pil'), say: f('Then a {0}-month <b>pilot</b> on one hangar line. Tablets must work <b>offline</b>, and trusted mechanics become super-users.', EC_PH[1][1]), run: function (a) {
        a.text('aer-ec-side', hd('Pilot risks') + li('Hangars are big metal boxes: Wi-Fi drops, so cards sync when back online.') +
          li('Super-users from the floor help colleagues and feed back problems.'));
        paint(a, EC_ALL, 'aer-ec-p0 aer-ec-p1 aer-ec-cap ' + ecRow(0, false) + ' ' + EC_R.join(' ') + ' aer-ec-side');
        mark(a, EC_R, ['aer-ec-r1', 'aer-ec-r2'], 'aes-on');
      }, wait: 4200 },
      { line: ec.at('h3', 'r1'), say: f('Record errors fall from {0} to <b>{1}</b> per check: −{2}%. Required fields and checks catch them while the job is done.', EC_K[0][1], EC_K[0][2], ecPct(EC_K[0])), run: function (a) {
        a.text('aer-ec-side', hd(f('−{0}% errors', ecPct(EC_K[0]))) + li('A step cannot be signed until its required values are entered.'));
        paint(a, EC_ALL, 'aer-ec-p0 aer-ec-p1 aer-ec-cap ' + ecRow(0, true) + ' ' + EC_R.join(' ') + ' aer-ec-side');
        mark(a, EC_R, [], 'aes-on');
      }, wait: 4000 },
      { line: ec.at('r2'), say: f('The C-check takes {0} days instead of {1}: <b>−{2}%</b>, so the airline gets its aircraft back sooner.', EC_K[1][2], EC_K[1][1], ecPct(EC_K[1])), run: function (a) {
        a.text('aer-ec-side', hd(f('−{0} days', EC_K[1][1] - EC_K[1][2])) + li('Fewer errors at the end means a faster release to service.'));
        paint(a, EC_ALL, 'aer-ec-p0 aer-ec-p1 aer-ec-cap ' + ecRow(0, true) + ' ' + ecRow(1, true) + ' ' + EC_R.join(' ') + ' aer-ec-side');
        mark(a, EC_R, [], 'aes-on');
      }, wait: 4000 },
      { line: ec.at('r3'), say: f('Paperwork drops from {0} to {1} minutes per task. Over {2} tasks that is <b>{3} hours</b> saved per check.', EC_K[2][1], EC_K[2][2], num(EC_TASKS), EC_SAVEH), run: function (a) {
        a.text('aer-ec-side', hd(f('{0} h per check', EC_SAVEH)) + li(f('({0} − {1}) × {2} = {3} min = {4} h', EC_K[2][1], EC_K[2][2], num(EC_TASKS), num(EC_SAVEM), EC_SAVEH)) +
          li('Hours go back to hands-on work, not to extra profit on paper.'));
        paint(a, EC_ALL, 'aer-ec-p0 aer-ec-p1 aer-ec-cap ' + ecRow(0, true) + ' ' + ecRow(1, true) + ' ' + ecRow(2, true) + ' ' + EC_R.join(' ') + ' aer-ec-side');
        mark(a, EC_R, [], 'aes-on');
      }, wait: 4200 },
      { line: ec.at('rol'), say: f('The <b>roll-out</b> takes {0} months, line by line, with paper kept as a fallback if the system goes down.', EC_PH[2][1]), run: function (a) {
        a.text('aer-ec-side', hd('Roll-out') + li('One hangar line per wave, never during a peak season.') +
          li('Training in Japanese, on the floor, by the super-users.'));
        paint(a, EC_ALL, EC_P.join(' ') + ' aer-ec-cap ' + ecRow(0, true) + ' ' + ecRow(1, true) + ' ' + ecRow(2, true) + ' ' + EC_R.join(' ') + ' aer-ec-side');
        mark(a, EC_R, [], 'aes-on');
      }, wait: 4000 },
      { line: ec.at('jp'), say: 'The takeaway: in a regulated hangar the hard part is not the app. It is the <b>approval, the records and the people</b>.', run: function (a) {
        a.text('aer-ec-side', hd('In Japanese') + li(jp('作業指示書', 'sagyō shijisho', 'task card')) + li(jp('電子署名', 'denshi shomei', 'electronic signature')));
        paint(a, EC_ALL, EC_P.join(' ') + ' aer-ec-cap ' + ecRow(0, true) + ' ' + ecRow(1, true) + ' ' + ecRow(2, true) + ' ' + EC_R.join(' ') + ' aer-ec-side aer-ec-moral');
        mark(a, EC_R, [], 'aes-on');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. The Japan market ======================= */
  var JP_SJ = 2023;   /* year the regional jet programme was stopped */
  if (JP_SJ !== 2023) throw new Error('aero-japan-market: data');
  var jm = notes('aero-japan-market', [
    ['h1', '# Aerospace in Japan'],
    ['role', 'Mostly a partner and supplier, not a whole-aircraft maker'],
    ['str', 'Structures: large parts of Boeing wide-bodies, e.g. 787 wings'],
    ['eng', 'Engines: JAEC shares in the V2500 and PW1100G-JM'],
    ['rj', f('Regional jet: SpaceJet stopped in {0}', JP_SJ)],
    ['def', 'Defence: MOD and ATLA · GCAP fighter with the UK and Italy'],
    ['spc', 'Space: JAXA, H3 rocket · MRO: big airline engineering arms'],
    ['b1', ''],
    ['h2', '# Quality and ways of working'],
    ['q', 'JIS Q 9100 · Nadcap for special processes · 品質保証'],
    ['w', '稟議 ringi · 根回し nemawashi · 報連相 hōrensō'],
    ['b2', ''],
    ['jp', '# 航空機産業 kōkūki sangyō · aircraft industry']
  ]);
  /* segments: [id suffix, x, y, title, sub, tone] */
  var JM_BX = [['str', 20, 24, 'Structures', 'Tier 1 on wide-bodies', 'blue'], ['eng', 200, 24, 'Engines', 'shares in programmes', 'red'],
    ['def', 380, 24, 'Defence', 'MOD · ATLA · GCAP', 'green'], ['spc', 20, 112, 'Space', 'JAXA · H3 rocket', 'purple'],
    ['mro', 200, 112, 'MRO & airlines', 'in-house engineering', 'amber'], ['rj', 380, 112, 'Regional jet', f('stopped in {0}', JP_SJ), 'gray']];
  var JM_B = JM_BX.map(function (r) { return 'aer-jm-' + r[0]; });
  var JM_Q = ids('aer-jm-q', 3), JM_W = ids('aer-jm-w', 3);
  var JM_QT = ['JIS Q 9100', 'Nadcap', '品質保証 · quality assurance'];
  var JM_WT = ['稟議 · written approval', '根回し · agree before meeting', '報連相 · report often'];
  var JM_ALL = JM_B.concat(JM_Q, JM_W, ['aer-jm-qcap', 'aer-jm-wcap', 'aer-jm-side', 'aer-jm-moral']);
  var jmB = function (n) { return n.split(' ').map(function (k) { return 'aer-jm-' + k; }).join(' '); };
  var JM_SEG = JM_B.join(' ');
  S.push({
    level: 'pro', id: 'aero-japan-market', title: 'The Japan Aerospace Market', pillar: 'Japan market', file: 'japan-market.md',
    tag: 'Japan is a top-tier <b>partner and supplier</b>, with a strict quality culture and careful, consensus-based decisions.',
    code: jm.code,
    html:
      JM_BX.map(function (r) { return box('aer-jm-' + r[0], r[1], r[2], 170, 74, r[3], r[4], r[5]); }).join('') +
      I('aer-jm-qcap', 20, 200, 'Quality', { w: 200, cls: 'aes-cap hidden' }) +
      JM_QT.map(function (t, k) { return I('aer-jm-q' + k, 20 + k * 180, 222, t, { w: 170, cls: 'aes-tag green hidden' }); }).join('') +
      I('aer-jm-wcap', 20, 272, 'Ways of working', { w: 200, cls: 'aes-cap hidden' }) +
      JM_WT.map(function (t, k) { return I('aer-jm-w' + k, 20 + k * 180, 294, t, { w: 170, cls: 'aes-tag amber hidden' }); }).join('') +
      side('aer-jm-side', 570, 24, 214) +
      moral('aer-jm-moral', 0, 404, 800, 'Win trust slowly: quality first, decisions by consensus, a partner for decades'),
    steps: [
      { line: jm.at('h1', 'role'), say: 'Japan\'s aerospace industry is mainly a <b>partner and supplier</b> to the big airframers and engine makers, led by large heavy-industry groups.', run: function (a) {
        a.text('aer-jm-side', hd('Big picture') + li('Many plants are in the <b>Chubu</b> region around Nagoya, with many specialist suppliers.'));
        paint(a, JM_ALL, 'aer-jm-side');
        mark(a, JM_B, [], 'aes-on');
      }, wait: 3800 },
      { line: jm.at('str'), say: 'Japanese companies build <b>large structures</b> for Boeing wide-body jets, such as the wings of the 787, as risk-sharing partners.', run: function (a) {
        a.text('aer-jm-side', hd('Structures') + li('Carbon-fibre composites are a Japanese strength, from the material to the finished part.'));
        paint(a, JM_ALL, jmB('str') + ' aer-jm-side');
        mark(a, JM_B, ['aer-jm-str'], 'aes-on');
      }, wait: 4000 },
      { line: jm.at('eng'), say: 'In engines, the <b>Japanese Aero Engines Corporation</b> (JAEC) holds shares in the V2500 and PW1100G-JM engines for narrow-bodies.', run: function (a) {
        a.text('aer-jm-side', hd('Engines') + li('A programme share means design and production work, and a share of the long <b>aftermarket</b> income.'));
        paint(a, JM_ALL, jmB('str eng') + ' aer-jm-side');
        mark(a, JM_B, ['aer-jm-eng'], 'aes-on');
      }, wait: 4000 },
      { line: jm.at('rj'), say: f('Japan tried to build its own regional jet, but the <b>SpaceJet</b> programme was stopped in {0}, after years of certification delays.', JP_SJ), run: function (a) {
        a.text('aer-jm-side', hd('A hard lesson') + li('Building parts and getting a whole aircraft <b>type-certified</b> are very different skills.'));
        paint(a, JM_ALL, jmB('str eng rj') + ' aer-jm-side');
        mark(a, JM_B, ['aer-jm-rj'], 'aes-on');
      }, wait: 4000 },
      { line: jm.at('def'), say: 'In defence, the Ministry of Defense and its procurement agency <b>ATLA</b> buy, and Japan is developing a new fighter (GCAP) with the UK and Italy.', run: function (a) {
        a.text('aer-jm-side', hd('Defence') + li('Japan plans to raise defence spending sharply.') +
          li('Defence work brings strict security and export rules.'));
        paint(a, JM_ALL, jmB('str eng rj def') + ' aer-jm-side');
        mark(a, JM_B, ['aer-jm-def'], 'aes-on');
      }, wait: 4200 },
      { line: jm.at('spc'), say: 'Space is led by <b>JAXA</b> with the H3 rocket. In MRO, the large airline groups run big in-house engineering companies.', run: function (a) {
        a.text('aer-jm-side', hd('Space and MRO') + li('Asia\'s growing fleets make MRO a competitive regional market.'));
        paint(a, JM_ALL, JM_SEG + ' aer-jm-side');
        mark(a, JM_B, ['aer-jm-spc', 'aer-jm-mro'], 'aes-on');
      }, wait: 4000 },
      { line: jm.at('h2', 'q'), say: 'Quality comes first. Suppliers work to <b>JIS Q 9100</b> (the Japanese version of AS9100) and hold <b>Nadcap</b> approvals for special processes.', run: function (a) {
        a.text('aer-jm-side', hd('Quality') + li('Special processes: heat treatment, plating, welding, testing.') +
          li('A new supplier may need <b>years</b> of qualification.'));
        paint(a, JM_ALL, JM_SEG + ' aer-jm-qcap ' + JM_Q.join(' ') + ' aer-jm-side');
        mark(a, JM_B, [], 'aes-on');
      }, wait: 4200 },
      { line: jm.at('w'), say: 'Decisions are careful: a <b>ringi</b> document collects approvals, and <b>nemawashi</b> builds agreement before the meeting.', run: function (a) {
        a.text('aer-jm-side', hd('Working with Japanese clients') + li('Expect documents and meetings in Japanese, and long trials before a contract.') +
          li('Report often (報連相): no surprises.'));
        paint(a, JM_ALL, JM_SEG + ' aer-jm-qcap ' + JM_Q.join(' ') + ' aer-jm-wcap ' + JM_W.join(' ') + ' aer-jm-side');
        mark(a, JM_B, [], 'aes-on');
      }, wait: 4200 },
      { line: jm.at('jp'), say: 'The takeaway: in Japan, aerospace business is built on <b>long relationships</b>, proven quality and patient consensus.', run: function (a) {
        a.text('aer-jm-side', hd('In Japanese') + li(jp('航空機産業', 'kōkūki sangyō', 'aircraft industry')) + li(jp('防衛装備', 'bōei sōbi', 'defence equipment')));
        paint(a, JM_ALL, JM_SEG + ' aer-jm-qcap ' + JM_Q.join(' ') + ' aer-jm-wcap ' + JM_W.join(' ') + ' aer-jm-side aer-jm-moral');
        mark(a, JM_B, [], 'aes-on');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Incident: aircraft on ground ======================= */
  var AG_HR = 15, AG_PAX = 160;   /* cost of the aircraft standing, $k per hour; passengers on the first flight */
  /* options: [title, hours until fixed, direct cost $k, hidden cost $k, tone] */
  var AG_OPT = [['Fly part from base', 8, 8, 0, 'blue'], ['Borrow from pool', 3, 25, 0, 'green'], ['Rob from hangar aircraft', 1.5, 4, 60, 'amber']];
  var AG_TOT = AG_OPT.map(function (r) { return r[2] + r[1] * AG_HR + r[3]; });
  var AG_BEST = AG_TOT.indexOf(Math.min.apply(null, AG_TOT));
  var AG_SPARE = 30, AG_EV = 2, AG_EVC = AG_EV * AG_TOT[AG_BEST];
  if (AG_PAX !== 160 || AG_TOT.join() !== '128,70,86.5' || AG_BEST !== 1 || AG_EVC !== 140) throw new Error('aero-aog-decision: data');
  var ag = notes('aero-aog-decision', [
    ['h1', '# 06:00 · outstation · Hoshizora Air (fictional)'],
    ['fault', 'Pre-flight check: an avionics unit has failed'],
    ['mel', 'Not on the MEL → the aircraft may not fly (AOG)'],
    ['cost', f('Standing cost: ${0}k per hour', AG_HR)],
    ['b1', ''],
    ['h2', '# Options (total = part + hours × rate + hidden)'],
    ['oa', f('A {0}: {1} h → ${2}k', AG_OPT[0][0], AG_OPT[0][1], AG_TOT[0])],
    ['ob', f('B {0}: {1} h → ${2}k', AG_OPT[1][0], AG_OPT[1][1], AG_TOT[1])],
    ['oc', f('C {0}: {1} h + delay to the donor → ${2}k', AG_OPT[2][0], AG_OPT[2][1], AG_TOT[2])],
    ['b2', ''],
    ['h3', '# After the event'],
    ['sp', f('Spare at the outstation: ${0}k a year vs {1} × ${2}k = ${3}k', AG_SPARE, AG_EV, AG_TOT[AG_BEST], AG_EVC)],
    ['b3', ''],
    ['jp', '# 機材不具合 kizai fuguai · 欠航 kekkō']
  ]);
  var AG_O = ids('aer-ag-o', 3), AG_L = ids('aer-ag-l', 3), AG_B = ids('aer-ag-b', 3);
  var AG_PX = 2;
  var AG_ALL = AG_O.concat(AG_L, AG_B, ['aer-ag-st', 'aer-ag-mel', 'aer-ag-rate', 'aer-ag-cap', 'aer-ag-side', 'aer-ag-moral']);
  var agSub = function (r) { return f('{0} h · part ${1}k', r[1], r[2]) + (r[3] ? f(' · hidden ${0}k', r[3]) : ''); };
  var AG_BARS = AG_L.concat(AG_B).join(' ');
  var AG_TOP = 'aer-ag-st aer-ag-mel aer-ag-rate';
  S.push({
    level: 'pro', id: 'aero-aog-decision', title: 'Incident: An Aircraft on Ground', pillar: 'Operations', file: 'aog-decision.md',
    tag: 'When an aircraft cannot fly, the right fix is the one with the lowest <b>total</b> cost, never a shortcut on safety.',
    code: ag.code,
    html:
      I('aer-ag-st', 20, 20, f('<b>06:00</b> · first flight 07:00 · {0} passengers', AG_PAX), { w: 500, cls: 'aes-tag blue hidden' }) +
      I('aer-ag-mel', 20, 60, 'Not deferrable under the MEL: AOG', { w: 330, h: 34, cls: 'aes-alert hidden' }) +
      I('aer-ag-rate', 362, 60, f('${0}k per hour on the ground', AG_HR), { w: 160, cls: 'aes-tag red hidden' }) +
      AG_OPT.map(function (r, k) { return box('aer-ag-o' + k, 20 + k * 172, 112, 162, 96, String.fromCharCode(65 + k) + '. ' + r[0], agSub(r), r[4]); }).join('') +
      I('aer-ag-cap', 20, 226, 'Total cost, $k', { w: 300, cls: 'aes-cap hidden' }) +
      AG_OPT.map(function (r, k) {
        var y = 252 + k * 46;
        return I('aer-ag-l' + k, 20, y, String.fromCharCode(65 + k), { w: 24, h: 36, cls: 'aes-blab hidden' }) +
          I('aer-ag-b' + k, 54, y, String(AG_TOT[k]), { w: AG_TOT[k] * AG_PX, h: 36, cls: 'aes-hbar ' + r[4] + ' hidden' });
      }).join('') +
      side('aer-ag-side', 540, 20, 244) +
      moral('aer-ag-moral', 0, 404, 800, 'Count every cost, including the hidden ones, and never cut a safety step'),
    steps: [
      { line: ag.at('h1', 'fault'), say: 'It is <b>06:00</b> at an outstation. In the pre-flight check, engineers find a failed avionics unit. The first flight leaves at 07:00.', run: function (a) {
        a.text('aer-ag-side', hd('The situation') + li('An outstation is an airport away from the airline\'s main base, with few spares and staff.'));
        paint(a, AG_ALL, 'aer-ag-st aer-ag-side');
      }, wait: 3800 },
      { line: ag.at('mel'), say: 'First question: can the aircraft fly with it broken? The <b>MEL</b> says no, so the aircraft is <b>AOG</b>: aircraft on ground.', run: function (a) {
        a.text('aer-ag-side', hd('MEL') + li('The minimum equipment list says which items may be inoperative for a limited time, and under which conditions.') +
          li('This unit is not on it.'));
        paint(a, AG_ALL, 'aer-ag-st aer-ag-mel aer-ag-side');
        a.flash('aer-ag-mel');
      }, wait: 4000 },
      { line: ag.at('cost'), say: f('Every hour on the ground costs about <b>${0}k</b>: cancelled flights, rebooked passengers, crew hours and knock-on delays.', AG_HR), run: function (a) {
        a.text('aer-ag-side', hd('Standing cost') + li('It grows fast as the delay spreads to later flights in the day.'));
        paint(a, AG_ALL, AG_TOP + ' aer-ag-side');
      }, wait: 3800 },
      { line: ag.at('h2', 'oa'), say: f('Option A: send a spare from the main base on the next flight. It is cheap (${0}k), but takes <b>{1} hours</b>.', AG_OPT[0][2], AG_OPT[0][1]), run: function (a) {
        a.text('aer-ag-side', hd('A. From base') + li(f('{0} + {1} × {2} = ${3}k', AG_OPT[0][2], AG_OPT[0][1], AG_HR, AG_TOT[0])));
        paint(a, AG_ALL, AG_TOP + ' aer-ag-o0 aer-ag-side');
        mark(a, AG_O, ['aer-ag-o0'], 'aes-on');
      }, wait: 4000 },
      { line: ag.at('ob'), say: f('Option B: borrow a unit from a <b>parts pool</b> partner at this airport. The fee is ${0}k, but it is fixed in {1} hours.', AG_OPT[1][2], AG_OPT[1][1]), run: function (a) {
        a.text('aer-ag-side', hd('B. Pool loan') + li(f('{0} + {1} × {2} = ${3}k', AG_OPT[1][2], AG_OPT[1][1], AG_HR, AG_TOT[1])) +
          li('The loaned unit must come with its release certificate.'));
        paint(a, AG_ALL, AG_TOP + ' aer-ag-o0 aer-ag-o1 aer-ag-side');
        mark(a, AG_O, ['aer-ag-o1'], 'aes-on');
      }, wait: 4000 },
      { line: ag.at('oc'), say: f('Option C: take the unit from an aircraft in the hangar. Fastest ({0} h), but that aircraft is due out tomorrow: a <b>hidden ${1}k</b> delay.', AG_OPT[2][1], AG_OPT[2][3]), run: function (a) {
        a.text('aer-ag-side', hd('C. Robbing') + li(f('{0} + {1} × {2} + {3} = ${4}k', AG_OPT[2][2], AG_OPT[2][1], AG_HR, AG_OPT[2][3], AG_TOT[2])) +
          li('Two aircraft now need work and records, and the donor waits for a new part.'));
        paint(a, AG_ALL, AG_TOP + ' ' + AG_O.join(' ') + ' aer-ag-side');
        mark(a, AG_O, ['aer-ag-o2'], 'aes-on');
      }, wait: 4400 },
      { line: ag.at('ob'), say: f('Compare the totals: <b>B costs ${0}k</b>, less than C (${1}k) and A (${2}k). The team chooses the pool loan.', AG_TOT[1], AG_TOT[2], AG_TOT[0]), run: function (a) {
        a.text('aer-ag-side', hd('Decision: B') + li('The cheapest part (C) was not the cheapest choice once the hidden cost was counted.'));
        paint(a, AG_ALL, AG_TOP + ' ' + AG_O.join(' ') + ' aer-ag-cap ' + AG_BARS + ' aer-ag-side');
        mark(a, AG_O, ['aer-ag-o1'], 'aes-on');
        mark(a, AG_B, ['aer-ag-b0', 'aer-ag-b2'], 'aes-dim');
      }, wait: 4200 },
      { line: ag.at('h3', 'sp'), say: f('Afterwards: this unit fails here about {0} times a year. A spare costs ${1}k a year to hold, against <b>${2}k</b> of AOG events, so they stock one.', AG_EV, AG_SPARE, AG_EVC), run: function (a) {
        a.text('aer-ag-side', hd('Learn from it') + li('Reliability engineers also check why the unit fails so often.') +
          li('The airline reviews its spares at outstations.'));
        paint(a, AG_ALL, AG_TOP + ' ' + AG_O.join(' ') + ' aer-ag-cap ' + AG_BARS + ' aer-ag-side');
        mark(a, AG_O, [], 'aes-on');
        mark(a, AG_B, [], 'aes-dim');
      }, wait: 4400 },
      { line: ag.at('jp'), say: 'The takeaway: decide fast with <b>total cost</b> in mind, and never skip a safety step or a record to save an hour.', run: function (a) {
        a.text('aer-ag-side', hd('In Japanese') + li(jp('機材不具合', 'kizai fuguai', 'aircraft technical fault')) + li(jp('欠航', 'kekkō', 'cancelled flight')));
        paint(a, AG_ALL, AG_TOP + ' ' + AG_O.join(' ') + ' aer-ag-cap ' + AG_BARS + ' aer-ag-side aer-ag-moral');
        mark(a, AG_O, [], 'aes-on');
        mark(a, AG_B, [], 'aes-dim');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aero-etaskcard-case': {
      facts: [['Task card', 'Step-by-step instructions for one maintenance task, signed by the mechanic and inspector.'],
        ['C-check', 'A heavy maintenance check done in a hangar, taking weeks.'],
        ['Procedures manual', 'The approved document that says how a maintenance organisation works; changes need acceptance.'],
        ['Super-user', 'A trained colleague on the floor who helps others and reports problems.'],
        ['Fallback', 'A way to keep working (here, paper) when the system is down.']],
      pitfalls: ['Going live before the authority accepts the new signature and records procedures.',
        'Designing screens in an office without watching mechanics work.',
        'Rolling out during a peak season, with no fallback.'],
      uses: ['Paperless maintenance projects at MROs and airlines.', 'Any digital change in a regulated, audited workplace.'],
      interview: [{ q: 'What would you do first on a paperless MRO project?', a: 'Watch the real work, map the process, and agree with quality and the authority how electronic signatures and records will be accepted.' },
        { q: 'How do you show the project worked?', a: 'Compare before and after on the same KPIs: record errors, check TAT and paperwork time, on a pilot line first.' }]
    },
    'aero-japan-market': {
      facts: [['JCAB', 'Civil Aviation Bureau of Japan: the aviation authority.'],
        ['ATLA', 'Acquisition, Technology & Logistics Agency: Japan\'s defence procurement agency.'],
        ['JIS Q 9100', 'Japanese standard for aerospace quality management, matching AS9100 / EN 9100.'],
        ['Nadcap', 'An industry accreditation programme for special processes such as heat treatment.'],
        ['稟議 (ringi)', 'A written proposal passed around for approval by each level of management.']],
      pitfalls: ['Expecting a fast yes: decisions need consensus and a ringi.',
        'Sending proposals only in English to a Japanese plant team.',
        'Underestimating supplier qualification time.'],
      uses: ['Entering the Japanese supply chain as a foreign supplier.', 'Partnering with Japanese firms on programmes or MRO.'],
      interview: [{ q: 'What role does Japan play in commercial aerospace?', a: 'Mainly a risk-sharing partner and supplier: large structures for wide-body jets and shares in engine programmes, with a strong composites base.' },
        { q: 'What is nemawashi?', a: 'Building agreement one-to-one before a formal meeting, so the meeting confirms a decision rather than debating it.' }]
    },
    'aero-aog-decision': {
      facts: [['AOG', 'Aircraft on ground: it cannot fly until the fault is fixed.'],
        ['MEL', 'Minimum equipment list: items that may be inoperative for a limited time, under set conditions.'],
        ['Outstation', 'An airport away from the main base, with limited spares and staff.'],
        ['Parts pool', 'An agreement where airlines share access to spare parts at many airports.'],
        ['Robbing (cannibalisation)', 'Taking a part from one aircraft to fit to another.']],
      pitfalls: ['Choosing on part cost alone and ignoring hours on the ground.',
        'Forgetting the hidden cost of robbing: a second aircraft and double records.',
        'Skipping the root cause once the aircraft is flying again.'],
      uses: ['Maintenance control centres deciding AOG recovery.', 'Spares planning at outstations.'],
      interview: [{ q: 'How would you choose between AOG recovery options?', a: 'Compare total cost: part cost, hours on the ground times the hourly cost, and hidden costs such as delaying another aircraft, with safety and records fixed.' },
        { q: 'What is the MEL used for?', a: 'It lets an aircraft fly with certain items inoperative for a limited time and under conditions, so not every fault causes an AOG.' }]
    }
  });
})();
