/* Aerospace & Defence Basics track: Advanced lessons (level 'adv').
 * Regulations, risks, digital and AI: certification and safety targets, quality and nonconformance with export
 * control, and predictive maintenance with its limits.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state (paint/wires/mark below), so a deep link or a jump looks like playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Rules are summarised for learning, not for compliance work.
 * CSS: core.css (shared kit classes aes-) and advanced.css (this level's ids and classes aea-). */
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

  /* ======================= 1. Certification ======================= */
  /* failure condition severity: [name, exponent of the max probability per flight hour (null = no number), software level, tone] */
  var CE_SEV = [['Catastrophic', -9, 'A', 'red'], ['Hazardous', -7, 'B', 'amber'], ['Major', -5, 'C', 'purple'], ['Minor', null, 'D', 'blue'], ['No safety effect', null, 'E', 'gray']];
  var CE_FLEET = 1000, CE_FH = 3000, CE_HRS = CE_FLEET * CE_FH;
  var CE_EXP = CE_HRS * Math.pow(10, CE_SEV[0][1]);
  var CE_YRS = Math.round(1 / CE_EXP);
  if (CE_HRS !== 3000000 || Math.abs(CE_EXP - 0.003) > 1e-12 || CE_YRS !== 333) throw new Error('aero-certification: data');
  var ce = notes('aero-certification', [
    ['h1', '# Four approvals before and after delivery'],
    ['tc', 'Type certificate: the design meets the rules'],
    ['pa', 'Production approval: the factory builds to the design'],
    ['ac', 'Airworthiness certificate: one for each aircraft'],
    ['ca', 'Continuing airworthiness: maintenance by approved firms'],
    ['b1', ''],
    ['h2', '# Who approves'],
    ['reg', 'FAA (US) · EASA (EU) · JCAB (Japan)'],
    ['val', 'Bilateral agreements: one authority validates another\'s work'],
    ['b2', ''],
    ['h3', '# How safe is safe enough'],
    ['sev', 'Worse effect → lower allowed probability'],
    ['cat', 'Catastrophic: extremely improbable, about 10⁻⁹ per flight hour'],
    ['fleet', f('{0} aircraft × {1} h = {2} h a year → {3} a year', num(CE_FLEET), num(CE_FH), num(CE_HRS), CE_EXP)],
    ['dal', 'Software level A–E follows the same scale'],
    ['b3', ''],
    ['jp', '# 型式証明 katashiki shōmei · 耐空証明 taikū shōmei']
  ]);
  var CE_GT = [['Type certificate', 'the design is approved', 'purple'], ['Production approval', 'the factory may build it', 'blue'],
    ['Airworthiness cert.', 'one for each aircraft', 'green'], ['Continuing airworthiness', 'safe for its whole life', 'amber']];
  var CE_G = ids('aea-ce-g', 4), CE_W = ids('aea-ce-w', 3), CE_R = ids('aea-ce-r', 3);
  var CE_ALL = CE_G.concat(CE_R, ['aea-ce-tbl', 'aea-ce-fleet', 'aea-ce-side', 'aea-ce-moral']);
  var ceP = function (e) { return e === null ? 'probable' : '10<sup>' + e + '</sup>'; };
  /* table with the first n rows; hl = row to highlight */
  var ceTable = function (n, hl, dal) {
    return '<table><tr><th>Effect of the failure</th><th class="n">Max per flight hour</th>' + (dal ? '<th class="n">Software</th>' : '') + '</tr>' +
      CE_SEV.slice(0, n).map(function (r, k) {
        return '<tr' + (k === hl ? ' class="aes-hl"' : '') + '><td>' + r[0] + '</td><td class="n">' + (r[1] === null && k === 4 ? '—' : ceP(r[1])) + '</td>' +
          (dal ? '<td class="n">DAL ' + r[2] + '</td>' : '') + '</tr>';
      }).join('') + '</table>';
  };
  var CE_GATES = CE_G.join(' ');
  S.push({
    level: 'adv', id: 'aero-certification', title: 'Certification and Safety Targets', pillar: 'Regulation', file: 'certification.md',
    tag: 'Nothing flies without approval of the <b>design</b>, the <b>factory</b>, each <b>aircraft</b> and its <b>maintenance</b>.',
    code: ce.code,
    html: svg(CE_W.map(function (w, k) { var x = 20 + k * 192 + 180; return wire(w, 'M ' + x + ' 57 L ' + (x + 10) + ' 57', {}); }).join('')) +
      CE_GT.map(function (r, k) { return box('aea-ce-g' + k, 20 + k * 192, 24, 180, 66, r[0], r[1], r[2]); }).join('') +
      [['FAA', 'United States'], ['EASA', 'European Union'], ['JCAB', 'Japan']].map(function (r, k) {
        return I('aea-ce-r' + k, 20 + k * 190, 104, '<b>' + r[0] + '</b> · ' + r[1], { w: 180, cls: 'aes-tag gray hidden' });
      }).join('') +
      I('aea-ce-tbl', 20, 150, '', { w: 430, cls: 'aes-tbl hidden' }) +
      I('aea-ce-fleet', 20, 330, '', { w: 430, cls: 'aes-tag purple hidden' }) +
      side('aea-ce-side', 470, 150, 310) +
      moral('aea-ce-moral', 0, 404, 800, 'The worse a failure could be, the rarer it must be, and the harder it is to prove'),
    steps: [
      { line: ce.at('h1', 'tc'), say: 'First the <b>design</b> is approved. The maker proves by analysis, tests and flight tests that it meets the airworthiness rules: the <b>type certificate</b>.', run: function (a) {
        a.text('aea-ce-side', hd('Type certificate') + li('For a new airliner this takes <b>years</b> and thousands of test reports.') +
          li('Later design changes need their own approval.'));
        paint(a, CE_ALL, 'aea-ce-g0 aea-ce-side');
        wires(a, CE_W, '');
        mark(a, CE_G, ['aea-ce-g0'], 'aes-on');
      }, wait: 4000 },
      { line: ce.at('pa'), say: 'Next the <b>factory</b> is approved to build copies that match the approved design, with a full quality system.', run: function (a) {
        a.text('aea-ce-side', hd('Production approval') + li('The authority audits the quality system, the suppliers and the records.'));
        paint(a, CE_ALL, 'aea-ce-g0 aea-ce-g1 aea-ce-side');
        wires(a, CE_W, 'aea-ce-w0');
        mark(a, CE_G, ['aea-ce-g1'], 'aes-on');
      }, wait: 3600 },
      { line: ce.at('ac'), say: 'Each finished aircraft gets its own <b>airworthiness certificate</b>: proof that this one matches the design and is safe to fly.', run: function (a) {
        a.text('aea-ce-side', hd('Airworthiness certificate') + li('It stays valid only while the aircraft is <b>maintained</b> as required.'));
        paint(a, CE_ALL, 'aea-ce-g0 aea-ce-g1 aea-ce-g2 aea-ce-side');
        wires(a, CE_W, 'aea-ce-w0 aea-ce-w1');
        mark(a, CE_G, ['aea-ce-g2'], 'aes-on');
      }, wait: 3600 },
      { line: ce.at('ca'), say: 'Then <b>continuing airworthiness</b>: approved maintenance organisations keep it safe, and every job is recorded.', run: function (a) {
        a.text('aea-ce-side', hd('Continuing airworthiness') + li('Includes mandatory fixes from the authority, called <b>airworthiness directives</b>.'));
        paint(a, CE_ALL, CE_GATES + ' aea-ce-side');
        wires(a, CE_W, CE_W.join(' '));
        mark(a, CE_G, ['aea-ce-g3'], 'aes-on');
      }, wait: 3800 },
      { line: ce.at('h2', 'reg', 'val'), say: 'Each country has an authority: the <b>FAA</b> in the US, <b>EASA</b> in Europe and <b>JCAB</b> in Japan. Bilateral agreements avoid doing all the work twice.', run: function (a) {
        a.text('aea-ce-side', hd('Authorities') + li('The authority of the designer\'s country leads; others <b>validate</b> its certificate.') +
          li('JCAB is the Civil Aviation Bureau of Japan\'s transport ministry.'));
        paint(a, CE_ALL, CE_GATES + ' ' + CE_R.join(' ') + ' aea-ce-side');
        wires(a, CE_W, CE_W.join(' '));
        mark(a, CE_G, [], 'aes-on');
      }, wait: 4200 },
      { line: ce.at('h3', 'sev'), say: 'Inside the design work, every possible failure is ranked by its <b>effect</b>. The worse the effect, the rarer it must be.', run: function (a) {
        a.text('aea-ce-tbl', ceTable(5, -1, false));
        a.text('aea-ce-side', hd('Safety assessment') + li('Engineers list failure conditions and combine part failure rates to estimate each probability.'));
        paint(a, CE_ALL, CE_GATES + ' ' + CE_R.join(' ') + ' aea-ce-tbl aea-ce-side');
        wires(a, CE_W, CE_W.join(' '));
        mark(a, CE_G, [], 'aes-on');
      }, wait: 4000 },
      { line: ce.at('cat'), say: 'For large aeroplanes, a <b>catastrophic</b> failure condition must be "extremely improbable": in the order of <b>once in a billion</b> flight hours.', run: function (a) {
        a.text('aea-ce-tbl', ceTable(5, 0, false));
        a.text('aea-ce-side', hd('Catastrophic') + li('10<sup>−9</sup> = 1 in 1,000,000,000 flight hours.') +
          li('No single failure may cause it, whatever its probability.'));
        paint(a, CE_ALL, CE_GATES + ' ' + CE_R.join(' ') + ' aea-ce-tbl aea-ce-side');
        wires(a, CE_W, CE_W.join(' '));
        mark(a, CE_G, [], 'aes-on');
      }, wait: 4200 },
      { line: ce.at('fleet'), say: f('Why so strict? A fleet of {0} aircraft flies <b>{1} hours</b> a year. At 10⁻⁹, that is {2} events a year: about <b>1 in {3} years</b>.', num(CE_FLEET), num(CE_HRS), CE_EXP, CE_YRS), run: function (a) {
        a.text('aea-ce-tbl', ceTable(5, 0, false));
        a.text('aea-ce-fleet', f('{0} aircraft × {1} h = {2} h a year × 10<sup>−9</sup> = {3} a year ≈ 1 in {4} years', num(CE_FLEET), num(CE_FH), num(CE_HRS), CE_EXP, CE_YRS));
        a.text('aea-ce-side', hd('Fleet view') + li('An aircraft has many failure conditions, so each one must be very rare for the whole to be safe.'));
        paint(a, CE_ALL, CE_GATES + ' ' + CE_R.join(' ') + ' aea-ce-tbl aea-ce-fleet aea-ce-side');
        wires(a, CE_W, CE_W.join(' '));
        mark(a, CE_G, [], 'aes-on');
      }, wait: 4400 },
      { line: ce.at('dal', 'jp'), say: 'Software follows the same scale: code whose failure could be catastrophic is <b>level A</b>, with the most demanding development and testing.', run: function (a) {
        a.text('aea-ce-tbl', ceTable(5, 0, true));
        a.text('aea-ce-fleet', f('{0} aircraft × {1} h = {2} h a year × 10<sup>−9</sup> = {3} a year ≈ 1 in {4} years', num(CE_FLEET), num(CE_FH), num(CE_HRS), CE_EXP, CE_YRS));
        a.text('aea-ce-side', hd('Software levels') + li('DAL = design assurance level, A (highest) to E.') +
          li(jp('型式証明', 'katashiki shōmei', 'type certificate')) + li(jp('耐空証明', 'taikū shōmei', 'airworthiness certificate')));
        paint(a, CE_ALL, CE_GATES + ' ' + CE_R.join(' ') + ' aea-ce-tbl aea-ce-fleet aea-ce-side aea-ce-moral');
        wires(a, CE_W, CE_W.join(' '));
        mark(a, CE_G, [], 'aes-on');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Quality, nonconformance and export control ======================= */
  var QR_INSP = 2000;
  var QR_DISP = [['Use as is', 10, 'blue'], ['Rework', 22, 'green'], ['Repair', 8, 'amber'], ['Scrap', 10, 'red']];
  var QR_NC = sum(QR_DISP.map(function (r) { return r[1]; }));
  var QR_PCT = (100 * QR_NC / QR_INSP).toFixed(1);
  var QR_SCOST = 1200, QR_SCRAP = QR_DISP[3][1] * QR_SCOST;
  if (QR_NC !== 50 || QR_PCT !== '2.5' || QR_SCRAP !== 12000) throw new Error('aero-quality-risk: data');
  var qr = notes('aero-quality-risk', [
    ['h1', '# One month at a parts plant (fictional)'],
    ['insp', f('Inspected {0} parts · {1} out of tolerance ({2}%)', num(QR_INSP), QR_NC, QR_PCT)],
    ['quar', 'Quarantine: tag and separate, never mix'],
    ['mrb', 'MRB: engineering and quality decide together'],
    ['disp', f('Use as is {0} · rework {1} · repair {2} · scrap {3}', QR_DISP[0][1], QR_DISP[1][1], QR_DISP[2][1], QR_DISP[3][1])],
    ['scr', f('Scrap: {0} × ${1} = ${2}, and the part is destroyed', QR_DISP[3][1], num(QR_SCOST), num(QR_SCRAP))],
    ['rc', 'Root cause and corrective action, so it does not return'],
    ['b1', ''],
    ['h2', '# Trust in every part'],
    ['trc', 'Release certificate with every part: EASA Form 1, FAA Form 8130-3'],
    ['sup', 'Suspected unapproved parts are reported, not used'],
    ['b2', ''],
    ['h3', '# Export control'],
    ['exp', 'ITAR and EAR (US) · Foreign Exchange and Foreign Trade Act (Japan)'],
    ['b3', ''],
    ['jp', '# 不適合 futekigō · nonconformance']
  ]);
  var QR_FL = [['Inspection', 'measure · compare', 'blue'], ['Quarantine', 'red tag · locked area', 'red'], ['MRB', 'review board', 'purple']];
  var QR_F = ids('aea-qr-f', 3), QR_D = ids('aea-qr-d', 4), QR_S = ids('aea-qr-s', 4), QR_W = ids('aea-qr-w', 6);
  var QR_ALL = QR_F.concat(QR_D, QR_S, ['aea-qr-cap', 'aea-qr-trc', 'aea-qr-exp', 'aea-qr-side', 'aea-qr-moral']);
  var QR_PX = 10;
  var qrSeg = function () {
    var x = 20;
    return QR_DISP.map(function (r, k) { var w = r[1] * QR_PX, h = I('aea-qr-s' + k, x, 312, '<b>' + r[1] + '</b>', { w: w, h: 34, cls: 'aes-seg ' + r[2] + ' hidden' }); x += w; return h; }).join('');
  };
  var QR_TOP = QR_F.join(' ');
  S.push({
    level: 'adv', id: 'aero-quality-risk', title: 'Quality, Nonconformance and Export Control', pillar: 'Risk', file: 'quality-risk.md',
    tag: 'A part that does not match its drawing is <b>stopped, reviewed and traced</b>; nothing doubtful reaches an aircraft.',
    code: qr.code,
    html: svg(wire('aea-qr-w0', 'M 180 56 L 198 56', {}) + wire('aea-qr-w1', 'M 360 56 L 378 56', {}) +
      QR_D.map(function (d, k) { return wire('aea-qr-w' + (k + 2), 'M 540 56 L 578 ' + (44 + k * 56), {}); }).join('')) +
      QR_FL.map(function (r, k) { return box('aea-qr-f' + k, 20 + k * 180, 24, 160, 64, r[0], r[1], r[2]); }).join('') +
      QR_DISP.map(function (r, k) { return box('aea-qr-d' + k, 580, 20 + k * 56, 200, 48, r[0], f('{0} parts', r[1]), r[2]); }).join('') +
      I('aea-qr-cap', 20, 290, f('{0} nonconforming parts by decision', QR_NC), { w: 500, cls: 'aes-cap hidden' }) + qrSeg() +
      I('aea-qr-trc', 20, 358, 'Release certificate: EASA Form 1 · FAA 8130-3', { w: 370, cls: 'aes-tag green hidden' }) +
      I('aea-qr-exp', 410, 358, 'Export control: ITAR · EAR · 外為法', { w: 370, cls: 'aes-tag amber hidden' }) +
      side('aea-qr-side', 20, 106, 540) +
      moral('aea-qr-moral', 0, 404, 800, 'Stop it, decide on evidence, fix the cause, and keep the paper trail'),
    steps: [
      { line: qr.at('h1', 'insp'), say: f('This month the plant inspected <b>{0} parts</b>. {1} were out of tolerance: <b>{2}%</b>.', num(QR_INSP), QR_NC, QR_PCT), run: function (a) {
        a.text('aea-qr-side', hd('Nonconformance') + li('Any difference from the drawing or specification, even a small one, is a <b>nonconformance</b>.'));
        paint(a, QR_ALL, 'aea-qr-f0 aea-qr-side');
        wires(a, QR_W, '');
        mark(a, QR_F, ['aea-qr-f0'], 'aes-on');
      }, wait: 3800 },
      { line: qr.at('quar'), say: 'Each suspect part is tagged and locked in <b>quarantine</b>, so it cannot be used by mistake.', run: function (a) {
        a.text('aea-qr-side', hd('Quarantine') + li('A red tag and a separate, locked area. Good and doubtful parts never share a shelf.'));
        paint(a, QR_ALL, 'aea-qr-f0 aea-qr-f1 aea-qr-side');
        wires(a, QR_W, 'aea-qr-w0');
        mark(a, QR_F, ['aea-qr-f1'], 'aes-on');
        a.send('aea-qr-f0', 'aea-qr-f1', 'NC');
      }, wait: 3600 },
      { line: qr.at('mrb'), say: 'The <b>MRB</b> (material review board) of engineering and quality decides what happens to each part.', run: function (a) {
        a.text('aea-qr-side', hd('Material review board') + li('Engineering judges if the part is still safe and fits; quality checks the evidence and records.'));
        paint(a, QR_ALL, QR_TOP + ' aea-qr-side');
        wires(a, QR_W, 'aea-qr-w0 aea-qr-w1');
        mark(a, QR_F, ['aea-qr-f2'], 'aes-on');
      }, wait: 3600 },
      { line: qr.at('disp'), say: 'There are four decisions: <b>use as is</b>, <b>rework</b> to the drawing, <b>repair</b> with approved data, or <b>scrap</b>.', run: function (a) {
        a.text('aea-qr-side', hd('Four dispositions') + li('Rework brings the part back to the drawing; repair makes it safe in an approved, different way.') +
          li('Use as is and repair need engineering approval.'));
        paint(a, QR_ALL, QR_TOP + ' ' + QR_D.join(' ') + ' aea-qr-cap ' + QR_S.join(' ') + ' aea-qr-side');
        wires(a, QR_W, QR_W.join(' '));
        mark(a, QR_F, [], 'aes-on');
        mark(a, QR_D, [], 'aes-on');
      }, wait: 4200 },
      { line: qr.at('scr'), say: f('Scrapped parts cost <b>${0}</b> this month, and each one is destroyed so it can never come back as a "good" part.', num(QR_SCRAP)), run: function (a) {
        a.text('aea-qr-side', hd('Scrap') + li(f('{0} × ${1} = ${2}', QR_DISP[3][1], num(QR_SCOST), num(QR_SCRAP))) +
          li('Cut or crushed (mutilated) before disposal.'));
        paint(a, QR_ALL, QR_TOP + ' ' + QR_D.join(' ') + ' aea-qr-cap ' + QR_S.join(' ') + ' aea-qr-side');
        wires(a, QR_W, QR_W.join(' '));
        mark(a, QR_F, [], 'aes-on');
        mark(a, QR_D, ['aea-qr-d3'], 'aes-on');
        mark(a, QR_S, ['aea-qr-s0', 'aea-qr-s1', 'aea-qr-s2'], 'aes-dim');
      }, wait: 4000 },
      { line: qr.at('rc'), say: 'Fixing the part is not enough. The team finds the <b>root cause</b> (a worn tool, an unclear drawing) and changes the process.', run: function (a) {
        a.text('aea-qr-side', hd('Corrective action') + li('Tools like 5 whys and 8D reports. The worst case is an <b>escape</b>: a bad part found by the customer.'));
        paint(a, QR_ALL, QR_TOP + ' ' + QR_D.join(' ') + ' aea-qr-cap ' + QR_S.join(' ') + ' aea-qr-side');
        wires(a, QR_W, QR_W.join(' '));
        mark(a, QR_F, [], 'aes-on');
        mark(a, QR_D, [], 'aes-on');
        mark(a, QR_S, [], 'aes-dim');
      }, wait: 4000 },
      { line: qr.at('h2', 'trc', 'sup'), say: 'Every part that is fitted comes with a <b>release certificate</b>. A part without a trusted history is a suspected unapproved part.', run: function (a) {
        a.text('aea-qr-side', hd('Traceability') + li('Counterfeit or undocumented parts are reported to the authority, not used.') +
          li('Records link each serial number to its maker, repairs and aircraft.'));
        paint(a, QR_ALL, QR_TOP + ' ' + QR_D.join(' ') + ' aea-qr-cap ' + QR_S.join(' ') + ' aea-qr-trc aea-qr-side');
        wires(a, QR_W, QR_W.join(' '));
        mark(a, QR_F, [], 'aes-on');
        mark(a, QR_D, [], 'aes-on');
        mark(a, QR_S, [], 'aes-dim');
      }, wait: 4000 },
      { line: qr.at('h3', 'exp'), say: 'Defence and some civil technology is <b>export controlled</b>. Even showing a drawing to a foreign colleague can need a licence.', run: function (a) {
        a.text('aea-qr-side', hd('Export control') + li('US rules (ITAR, EAR) and Japan\'s 外為法 (Foreign Exchange and Foreign Trade Act).') +
          li('IT systems must limit who can see controlled data.'));
        paint(a, QR_ALL, QR_TOP + ' ' + QR_D.join(' ') + ' aea-qr-cap ' + QR_S.join(' ') + ' aea-qr-trc aea-qr-exp aea-qr-side');
        wires(a, QR_W, QR_W.join(' '));
        mark(a, QR_F, [], 'aes-on');
        mark(a, QR_D, [], 'aes-on');
        mark(a, QR_S, [], 'aes-dim');
      }, wait: 4200 },
      { line: qr.at('jp'), say: 'The takeaway: in aerospace, quality is a <b>system</b> of stops, reviews and records, not just inspection at the end.', run: function (a) {
        a.text('aea-qr-side', hd('In Japanese') + li(jp('不適合', 'futekigō', 'nonconformance')) + li(jp('是正処置', 'zesei shochi', 'corrective action')) +
          li(jp('トレーサビリティ', 'torēsabiriti', 'traceability')));
        paint(a, QR_ALL, QR_TOP + ' ' + QR_D.join(' ') + ' aea-qr-cap ' + QR_S.join(' ') + ' aea-qr-trc aea-qr-exp aea-qr-side aea-qr-moral');
        wires(a, QR_W, QR_W.join(' '));
        mark(a, QR_F, [], 'aes-on');
        mark(a, QR_D, [], 'aes-on');
        mark(a, QR_S, [], 'aes-dim');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Predictive maintenance and AI ======================= */
  /* fictional engine: EGT margin (deg C) measured every 500 cycles */
  var PM_C = [0, 500, 1000, 1500, 2000, 2500, 3000, 3500];
  var PM_M = [60, 55.5, 51, 46.5, 42, 37.5, 33, 28.5];
  var PM_LIM = 15, PM_DAY = 5;
  var pmFit = (function () {
    var n = PM_C.length, mx = sum(PM_C) / n, my = sum(PM_M) / n, sxy = 0, sxx = 0;
    PM_C.forEach(function (c, k) { sxy += (c - mx) * (PM_M[k] - my); sxx += (c - mx) * (c - mx); });
    var b = sxy / sxx; return { b: b, a: my - b * mx };
  })();
  var PM_SLOPE = Math.round(pmFit.b * 1e4) / 1e4, PM_A = Math.round(pmFit.a * 100) / 100;
  var PM_HIT = Math.round((PM_A - PM_LIM) / -PM_SLOPE);
  var PM_NOW = PM_C[PM_C.length - 1], PM_LEFT = PM_HIT - PM_NOW, PM_DAYS = PM_LEFT / PM_DAY;
  var PM_UNPL = 2.0, PM_PLAN = 1.4, PM_SAVE = Math.round((PM_UNPL - PM_PLAN) * 10) / 10;
  if (PM_SLOPE !== -0.009 || PM_A !== 60 || PM_HIT !== 5000 || PM_LEFT !== 1500 || PM_DAYS !== 300 || PM_SAVE !== 0.6) throw new Error('aero-ai-maintenance: data');
  var pm = notes('aero-ai-maintenance', [
    ['h1', '# One engine, trend data (fictional)'],
    ['egt', f('EGT margin: {0} °C new → {1} °C at {2} cycles', PM_M[0], PM_M[PM_M.length - 1], num(PM_NOW))],
    ['lim', f('Remove the engine before the margin reaches {0} °C', PM_LIM)],
    ['fit', f('Trend: −{0} °C per 1,000 cycles → limit at {1} cycles', -PM_SLOPE * 1000, num(PM_HIT))],
    ['left', f('{0} cycles left ÷ {1} a day = {2} days', num(PM_LEFT), PM_DAY, PM_DAYS)],
    ['cost', f('Unplanned ${0}M vs planned ${1}M → ${2}M saved', PM_UNPL.toFixed(1), PM_PLAN.toFixed(1), PM_SAVE)],
    ['b1', ''],
    ['h2', '# Other AI uses'],
    ['ai', 'Borescope images · drone inspection · spares forecasts · manual search'],
    ['b2', ''],
    ['h3', '# Limits'],
    ['lm1', 'Data quality and enough failure history'],
    ['lm2', 'A certified human makes the airworthiness decision'],
    ['b3', ''],
    ['jp', '# 予知保全 yochi hozen · predictive maintenance']
  ]);
  var PM_X0 = 50, PM_XS = 0.08, PM_Y0 = 250, PM_YS = 3;
  var pmX = function (c) { return PM_X0 + c * PM_XS; }, pmY = function (m) { return PM_Y0 - m * PM_YS; };
  var PM_D = ids('aea-pm-d', PM_C.length), PM_T = ids('aea-pm-t', 6), PM_U = ids('aea-pm-u', 4);
  var PM_AI = [['Borescope images', 'spot cracks and burns', 'blue'], ['Drone inspection', 'dents · lightning marks', 'purple'],
    ['Spares forecasting', 'right part, right place', 'amber'], ['Manual search', 'find the right task fast', 'green']];
  var PM_ALL = PM_D.concat(PM_T, PM_U, ['aea-pm-cap', 'aea-pm-axis', 'aea-pm-yax', 'aea-pm-lim', 'aea-pm-liml', 'aea-pm-now', 'aea-pm-side', 'aea-pm-moral']);
  var PM_WALL = ['aea-pm-trend'];
  var PM_FRAME = 'aea-pm-cap aea-pm-axis aea-pm-yax ' + PM_T.join(' ');
  S.push({
    level: 'adv', id: 'aero-ai-maintenance', title: 'Predictive Maintenance and the Limits of AI', pillar: 'Digital & AI', file: 'ai-maintenance.md',
    tag: 'Trend data lets an airline <b>plan</b> an engine removal months ahead, but a certified person still signs it off.',
    code: pm.code,
    html: svg(wire('aea-pm-trend', 'M ' + pmX(0) + ' ' + pmY(PM_A) + ' L ' + pmX(PM_HIT) + ' ' + pmY(PM_LIM), { cls: 'dashed', marker: 'none' })) +
      I('aea-pm-cap', PM_X0 - 10, 30, 'EGT margin (°C) by engine cycles · fictional', { w: 400, cls: 'aes-cap hidden' }) +
      I('aea-pm-axis', PM_X0, PM_Y0, '', { w: 404, h: 2, cls: 'aes-axis hidden' }) +
      I('aea-pm-yax', PM_X0, pmY(60) - 4, '', { w: 2, h: 60 * PM_YS + 6, cls: 'aes-axis hidden' }) +
      range(6).map(function (k) { return I('aea-pm-t' + k, pmX(k * 1000) - 24, PM_Y0 + 6, num(k * 1000), { w: 48, cls: 'aes-tick hidden' }); }).join('') +
      PM_C.map(function (c, k) { return I('aea-pm-d' + k, pmX(c) - 6, pmY(PM_M[k]) - 6, '', { w: 12, h: 12, cls: 'aea-dot blue hidden' }); }).join('') +
      I('aea-pm-lim', PM_X0, pmY(PM_LIM), '', { w: 404, h: 2, cls: 'aea-limit hidden' }) +
      I('aea-pm-liml', PM_X0 + 4, pmY(PM_LIM) - 24, f('Limit {0} °C', PM_LIM), { w: 110, cls: 'aes-tag red hidden' }) +
      I('aea-pm-now', pmX(PM_NOW) - 30, pmY(60) - 6, 'Today', { w: 60, cls: 'aes-tag purple hidden' }) +
      PM_AI.map(function (r, k) { return box('aea-pm-u' + k, 20 + k * 192, 300, 180, 64, r[0], r[1], r[2]); }).join('') +
      side('aea-pm-side', 480, 20, 300) +
      moral('aea-pm-moral', 0, 404, 800, 'AI warns early; people decide, and the records prove it'),
    steps: [
      { line: pm.at('h1', 'egt'), say: 'An engine\'s <b>EGT margin</b> is how much hotter it could run before reaching its limit. As parts wear, the margin shrinks.', run: function (a) {
        a.text('aea-pm-side', hd('EGT margin') + li('EGT = exhaust gas temperature. A worn engine must run hotter for the same thrust.'));
        paint(a, PM_ALL, PM_FRAME + ' aea-pm-d0 aea-pm-side');
        wires(a, PM_WALL, '');
      }, wait: 3800 },
      { line: pm.at('egt'), say: f('Every flight sends data. Over {0} cycles the margin fell from {1} °C to <b>{2} °C</b>.', num(PM_NOW), PM_M[0], PM_M[PM_M.length - 1]), run: function (a) {
        a.text('aea-pm-side', hd('Trend data') + li('One cycle = one take-off and landing.') + li('Each dot is the average of many flights.'));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-side');
        wires(a, PM_WALL, '');
      }, wait: 3800 },
      { line: pm.at('lim'), say: f('Below <b>{0} °C</b> the engine must come off the wing for a shop visit.', PM_LIM), run: function (a) {
        a.text('aea-pm-side', hd('The limit') + li('If it is reached by surprise, the aircraft may be stuck away from base.'));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-lim aea-pm-liml aea-pm-side');
        wires(a, PM_WALL, '');
      }, wait: 3600 },
      { line: pm.at('fit'), say: f('A trend line through the dots falls {0} °C every 1,000 cycles, so it reaches the limit at about <b>{1} cycles</b>.', -PM_SLOPE * 1000, num(PM_HIT)), run: function (a) {
        a.text('aea-pm-side', hd('The prediction') + li(f('({0} − {1}) ÷ {2} per cycle = {3} cycles', PM_A, PM_LIM, -PM_SLOPE, num(PM_HIT))) +
          li('Real models use many more signals: vibration, oil, fuel flow.'));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-lim aea-pm-liml aea-pm-side');
        wires(a, PM_WALL, 'aea-pm-trend');
      }, wait: 4200 },
      { line: pm.at('left'), say: f('That leaves {0} cycles. At {1} flights a day, about <b>{2} days</b>: time to plan the removal at a good moment.', num(PM_LEFT), PM_DAY, PM_DAYS), run: function (a) {
        a.text('aea-pm-side', hd('Plan, not react') + li('Book the shop slot, a spare engine and the hangar at the home base.'));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-lim aea-pm-liml aea-pm-side');
        wires(a, PM_WALL, 'aea-pm-trend');
        a.flash('aea-pm-now');
      }, wait: 4000 },
      { line: pm.at('cost'), say: f('An unplanned removal costs about <b>${0}M</b> with all the disruption; a planned one <b>${1}M</b>. One good prediction saves ${2}M.', PM_UNPL.toFixed(1), PM_PLAN.toFixed(1), PM_SAVE), run: function (a) {
        a.text('aea-pm-side', hd(f('${0}M saved', PM_SAVE)) + li('Unplanned means cancelled flights, a spare engine flown in, and overtime.'));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-lim aea-pm-liml aea-pm-side');
        wires(a, PM_WALL, 'aea-pm-trend');
      }, wait: 4000 },
      { line: pm.at('h2', 'ai'), say: 'AI helps in more places: reading <b>borescope</b> images, checking drone photos of the fuselage, forecasting spare parts, and searching manuals.', run: function (a) {
        a.text('aea-pm-side', hd('Other AI uses') + li('A borescope is a small camera pushed inside the engine.') +
          li('Most AI today is in <b>ground tools</b> that support people.'));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-lim aea-pm-liml ' + PM_U.join(' ') + ' aea-pm-side');
        wires(a, PM_WALL, 'aea-pm-trend');
        mark(a, PM_U, [], 'aes-on');
      }, wait: 4200 },
      { line: pm.at('h3', 'lm1', 'lm2'), say: 'The limits: models need clean data and enough failure history, and a <b>certified person</b> still decides if the aircraft is airworthy.', run: function (a) {
        a.text('aea-pm-side', hd('Limits') + li('Engines rarely fail, so there are few examples to learn from.') +
          li('Regulators are still writing guidance for machine learning in safety-critical systems.'));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-lim aea-pm-liml ' + PM_U.join(' ') + ' aea-pm-side');
        wires(a, PM_WALL, 'aea-pm-trend');
        mark(a, PM_U, ['aea-pm-u0', 'aea-pm-u1'], 'aes-on');
      }, wait: 4200 },
      { line: pm.at('jp'), say: 'The takeaway: use data to <b>plan</b> maintenance before it becomes urgent, and keep a person accountable for the decision.', run: function (a) {
        a.text('aea-pm-side', hd('In Japanese') + li(jp('予知保全', 'yochi hozen', 'predictive maintenance')) + li(jp('取り卸し', 'torioroshi', 'removal from the aircraft')));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-lim aea-pm-liml ' + PM_U.join(' ') + ' aea-pm-side aea-pm-moral');
        wires(a, PM_WALL, 'aea-pm-trend');
        mark(a, PM_U, [], 'aes-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aero-certification': {
      facts: [['Type certificate', 'Approval of a design: it meets the airworthiness rules.'],
        ['Production approval', 'Approval for a factory to build aircraft or parts that conform to the approved design.'],
        ['Airworthiness certificate', 'Issued for each aircraft; valid while it is maintained as required.'],
        ['Airworthiness directive', 'A mandatory inspection or fix ordered by the authority.'],
        ['DAL', 'Design assurance level, A to E, set by the worst effect a failure could have.']],
      pitfalls: ['Thinking certification ends at delivery: continuing airworthiness lasts the whole life.',
        'Reading 10⁻⁹ as "safe enough per aircraft" without the fleet view.',
        'Treating software as exempt: flight software follows its own strict assurance process.'],
      uses: ['Certification plans for new aircraft and design changes.', 'Safety assessments of systems.',
        'Compliance checks when an operator imports a foreign-registered aircraft.'],
      interview: [{ q: 'Name the main approvals in an aircraft\'s life.', a: 'Type certificate for the design, production approval for the factory, an airworthiness certificate for each aircraft, then continuing airworthiness through approved maintenance.' },
        { q: 'Why must catastrophic failures be about 10⁻⁹ per flight hour?', a: 'Fleets fly millions of hours and an aircraft has many failure conditions; only very low rates keep the total risk acceptable.' }]
    },
    'aero-quality-risk': {
      facts: [['Nonconformance', 'Any difference from the drawing or specification.'],
        ['MRB', 'Material review board: engineering and quality decide the disposition.'],
        ['Disposition', 'Use as is, rework, repair or scrap.'],
        ['Escape', 'A nonconformance that left the plant and was found later, often by the customer.'],
        ['Export control', 'Rules on sharing controlled goods, software and technical data across borders.']],
      pitfalls: ['Using a part "just this once" before the MRB decides.',
        'Closing a nonconformance without a root cause.',
        'Giving all engineers access to controlled drawings, including people who need a licence.'],
      uses: ['Quality management systems (QMS) with nonconformance workflows.', 'Supplier quality audits.',
        'Access control on PLM and file shares for export-controlled data.'],
      interview: [{ q: 'What is the difference between rework and repair?', a: 'Rework brings the part back to the drawing. Repair makes it serviceable in a different, approved way, so it needs engineering approval.' },
        { q: 'Why destroy scrapped parts?', a: 'So they can never be sold or fitted later as good parts; scrap that re-enters the supply chain is a known source of unapproved parts.' }]
    },
    'aero-ai-maintenance': {
      facts: [['EGT margin', 'How far the exhaust gas temperature is below its limit; shrinks as the engine wears.'],
        ['Engine cycle', 'One take-off and landing.'],
        ['Shop visit', 'Engine removed and sent to a shop to be restored.'],
        ['Borescope', 'A thin camera pushed inside an engine to inspect it without taking it apart.'],
        ['Predictive maintenance', 'Planning work from data trends before a limit or failure is reached.']],
      pitfalls: ['Trusting a straight line when wear speeds up near the end.',
        'Training models on too few failures and calling the result accurate.',
        'Letting a tool decide airworthiness instead of a certified person.'],
      uses: ['Engine trend monitoring by engine makers and airlines.', 'Image tools that flag damage for an inspector to confirm.',
        'Spare-parts demand forecasting.'],
      interview: [{ q: 'How does predictive maintenance save money?', a: 'It turns unplanned removals, with cancellations and rushed logistics, into planned ones at a convenient time and place.' },
        { q: 'Where should AI not have the last word in aviation maintenance?', a: 'In airworthiness decisions: a certified person must review the evidence and sign the release.' }]
    }
  });
})();
