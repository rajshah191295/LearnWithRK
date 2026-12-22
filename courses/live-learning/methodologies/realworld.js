/* Software Development Methodologies track — Real world lessons (level 'pro'):
 * choosing a methodology, fixed-price contracts vs agile, the Japanese SI process, and a waterfall-to-agile case study.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Every number on stage is computed from fixed data below, with a check that throws if it drifts.
 * All companies and people are fictional. CSS: realworld.css (every class and id prefixed sm4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, idl, t) { a.rm(idl, TONES); if (t) a.add(idl, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('methodologies ' + name + ': note line not found: ' + arguments[k]);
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
  /* a Japanese term: kanji · reading · English */
  var jt = function (k, r, e) {
    return '<span class="sm4-jk">' + k + '</span>' + (r ? '<span class="sm4-jr">' + r + '</span>' : '') + (e ? '<span class="sm4-je">' + e + '</span>' : '');
  };
  var li = function (html, cls) { return '<div class="sm4-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var card = function (head, body) { return '<div class="hd">' + head + '</div>' + body; };

  var S = [];

  /* ======================= 1. Choosing a methodology ======================= */
  var cmCode = [
    '# Choosing a methodology',
    'No method is always best — fit it to the project',
    '',
    '# 1. List the project traits that matter',
    '- How often will requirements change?',
    '- How often must we release?',
    '- How available is the customer?',
    '- Audit, safety or document needs?',
    '- Are scope and date fixed up front?',
    '',
    '# 2. Weight each trait 1–5 for THIS project',
    '# 3. Score each method 1–5 on each trait',
    '# 4. Total = Σ weight × score, then compare',
    '',
    '# 5. Sense-check the result',
    '- Same scores, new weights → new winner',
    '- Close totals? Talk it through; consider a hybrid',
    '- Also weigh team skills, culture, contract',
    '',
    '# 6. Write the decision down',
    '- Options, scores, reasons, when to revisit'
  ];
  var cmAt = finder(cmCode, 'choosing-method');
  var CM_T = ['Requirements change often', 'Early, frequent releases', 'Customer available weekly', 'Audit & documentation', 'Scope + date fixed up front'];
  var CM_M = ['Waterfall', 'Scrum', 'Kanban', 'Hybrid'];
  /* how well each method copes with each trait (1–5) — the same for every project */
  var CM_S = [[1, 1, 2, 5, 5], [5, 4, 5, 2, 2], [4, 5, 3, 2, 1], [3, 3, 3, 4, 4]];
  /* how strongly each trait applies to the project (1–5) */
  var CM_P = [
    { name: 'ShopCo · new mobile shopping app', w: [5, 4, 4, 1, 2] },
    { name: 'Sakura Bank · regulatory reporting system', w: [1, 1, 2, 5, 5] }
  ];
  var CM_TOT = CM_P.map(function (p) { return CM_S.map(function (s) { return sum(s.map(function (v, k) { return v * p.w[k]; })); }); });
  var CM_MAX = CM_P.map(function (p) { return 5 * sum(p.w); });
  var cmRank = function (p) { return range(CM_M.length).sort(function (x, y) { return CM_TOT[p][y] - CM_TOT[p][x]; }); };
  var CM_R = [cmRank(0), cmRank(1)];
  var CM_GAP = CM_TOT[1][CM_R[1][0]] - CM_TOT[1][CM_R[1][1]];
  var CM_GAPP = Math.round(100 * CM_GAP / CM_MAX[1]);
  if (CM_TOT[0].join() !== '32,67,56,51' || CM_TOT[1].join() !== '56,39,30,52' || CM_MAX.join() !== '80,70' ||
      CM_R[0][0] !== 1 || CM_R[1][0] !== 0 || CM_R[1][1] !== 3 || CM_GAP !== 4 || CM_GAPP !== 6) throw new Error('choosing-method: data');

  var cmCol = function (m) { return ' sm4-col' + m; };
  var CM_MX = '<div class="sm4-mr sm4-mh"><span class="sm4-tn">project trait</span><span class="sm4-wt">weight</span>' +
      CM_M.map(function (n, m) { return '<span class="sm4-sc' + cmCol(m) + '">' + n + '</span>'; }).join('') + '</div>' +
    CM_T.map(function (t, k) {
      return '<div id="sm4-a-r' + k + '" class="sm4-mr sm4-off"><span class="sm4-tn">' + t + '</span><span id="sm4-a-w' + k + '" class="sm4-wt">·</span>' +
        CM_M.map(function (n, m) { return '<span id="sm4-a-c' + m + '-' + k + '" class="sm4-sc' + cmCol(m) + '">·</span>'; }).join('') + '</div>';
    }).join('') +
    '<div id="sm4-a-rt" class="sm4-mr sm4-mt sm4-off"><span class="sm4-tn">Σ weight × score</span><span class="sm4-wt"></span>' +
      CM_M.map(function (n, m) { return '<span id="sm4-a-t' + m + '" class="sm4-sc' + cmCol(m) + '">—</span>'; }).join('') + '</div>';
  var CM_BARS = '<div class="hd">weighted total</div>' + CM_M.map(function (n, m) {
    return '<div id="sm4-a-br' + m + '" class="sm4-bar"><span class="sm4-bn">' + n + '</span><span class="sm4-bt"><i id="sm4-a-b' + m + '"></i></span><b id="sm4-a-v' + m + '"></b></div>';
  }).join('');
  /* o: { p: project, rows: n traits shown, w, s, t: show weights / scores / totals, hi: [method indexes to highlight] } */
  var cmFill = function (a, o) {
    var p = o.p, w = CM_P[p].w;
    a.text('sm4-a-proj', '<span class="sm4-pk">project</span> ' + CM_P[p].name);
    range(CM_T.length).forEach(function (k) {
      if (k < o.rows) a.rm('sm4-a-r' + k, 'sm4-off'); else a.add('sm4-a-r' + k, 'sm4-off');
      a.text('sm4-a-w' + k, o.w ? String(w[k]) : '·');
      range(CM_M.length).forEach(function (m) { a.text('sm4-a-c' + m + '-' + k, o.s ? String(CM_S[m][k]) : '·'); });
    });
    if (o.t) a.rm('sm4-a-rt', 'sm4-off'); else a.add('sm4-a-rt', 'sm4-off');
    a.rm('sm4-a-mx', 'sm4-hi0 sm4-hi1 sm4-hi2 sm4-hi3');
    (o.hi || []).forEach(function (m) { a.add('sm4-a-mx', 'sm4-hi' + m); });
    range(CM_M.length).forEach(function (m) {
      var tot = CM_TOT[p][m];
      a.text('sm4-a-t' + m, o.t ? String(tot) : '—');
      a.css('sm4-a-b' + m, 'width', o.t ? (100 * tot / CM_MAX[p]).toFixed(1) + '%' : '0%');
      a.text('sm4-a-v' + m, o.t ? tot + ' / ' + CM_MAX[p] : '');
      tone(a, 'sm4-a-br' + m, (o.hi || []).indexOf(m) === 0 ? 'green' : (o.hi || []).indexOf(m) > 0 ? 'amber' : 'gray');
    });
  };
  var CM_ALL = ['sm4-a-proj', 'sm4-a-mx', 'sm4-a-side', 'sm4-a-bars', 'sm4-a-tip', 'sm4-a-chips', 'sm4-a-moral'];
  var CM_BASE = 'sm4-a-proj sm4-a-mx';
  var cmTip = function (a, html, t) { a.text('sm4-a-tip', html); tone(a, 'sm4-a-tip', t || 'gray'); };
  S.push({
    level: 'pro', id: 'choosing-method', title: 'Choosing a Methodology', pillar: 'Decision', file: 'choose-method.md',
    tag: 'Score the candidates against <b>this project’s traits</b> with a weighted matrix — then sense-check the winner.',
    code: cmCode.join('\n'),
    html: I('sm4-a-proj', 20, 14, '', { w: 500, cls: 'sm4-strip blue hidden' }) +
      I('sm4-a-mx', 20, 64, CM_MX, { w: 500, cls: 'sm4-mx hidden' }) +
      I('sm4-a-side', 540, 64, '', { w: 240, cls: 'card purple sm4-side hidden' }) +
      I('sm4-a-bars', 540, 64, CM_BARS, { w: 240, cls: 'card gray sm4-bars hidden' }) +
      I('sm4-a-chips', 540, 64, '<div class="hd">candidates</div>' + CM_M.map(function (n, m) {
        return li('<b>' + n + '</b> · ' + ['phases in order, gates', 'fixed sprints, roles, events', 'continuous flow, WIP limits', 'plan up front, build in sprints'][m]);
      }).join(''), { w: 240, cls: 'card gray sm4-side hidden' }) +
      I('sm4-a-tip', 20, 344, '', { w: 760, cls: 'sm4-tag gray hidden' }) +
      moral('sm4-a-moral', 'The matrix supports the decision — people still make it, and revisit it'),
    steps: [
      { line: cmAt('# Choosing', 'No method'), say: 'Waterfall, Scrum, Kanban, a hybrid — each fits <b>some</b> projects. The question is which fits <b>this</b> one.', run: function (a) {
        cmFill(a, { p: 0, rows: 0 });
        cmTip(a, 'No method is always best: the right choice depends on the project and the people', 'purple');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-chips sm4-a-tip');
      }, wait: 3600 },
      { line: cmAt('# 1. List', '- How often will', '- How often must', '- How available', '- Audit', '- Are scope'), say: 'First, list the project <b>traits</b> that drive the choice: change, release rhythm, customer time, audit needs, fixed scope.', run: function (a) {
        cmFill(a, { p: 0, rows: CM_T.length });
        a.text('sm4-a-side', card('ShopCo’s app', li('Market is new: features will change') + li('Wants an early version in shops') + li('Product owner can join every week') + li('Light audit needs')));
        cmTip(a, 'Pick 4–7 traits that really differ between the options — too many and the matrix becomes noise');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-side sm4-a-tip');
      }, wait: 3800 },
      { line: cmAt('# 2. Weight'), say: 'Weight each trait <b>1–5</b> for how strongly it applies to ShopCo. Changing requirements get a 5.', run: function (a) {
        cmFill(a, { p: 0, rows: CM_T.length, w: true });
        a.text('sm4-a-side', card('weights', li('<b>5</b> = this trait dominates the project') + li('<b>1</b> = it hardly matters here') + li('Agree weights <b>before</b> scoring, so no one bends them to a favourite')));
        cmTip(a, 'ShopCo: change 5 · releases 4 · customer 4 · audit 1 · fixed scope 2');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-side sm4-a-tip');
        a.flash(ids('sm4-a-w', CM_T.length));
      }, wait: 3800 },
      { line: cmAt('# 3. Score'), say: 'Score each method <b>1–5</b> on how well it copes with each trait. Waterfall copes badly with change, well with audits.', run: function (a) {
        cmFill(a, { p: 0, rows: CM_T.length, w: true, s: true });
        a.text('sm4-a-side', card('scores', li('Waterfall: change 1, audit 5') + li('Scrum: change 5, customer 5') + li('Kanban: releases 5 (continuous)') + li('Hybrid: middle on most traits')));
        cmTip(a, 'Scores describe the method; weights describe the project — keep the two apart');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-side sm4-a-tip');
      }, wait: 3800 },
      { line: cmAt('# 4. Total'), say: 'Multiply each score by its weight and add up. For ShopCo, <b>Scrum</b> leads with ' + CM_TOT[0][1] + ' of ' + CM_MAX[0] + '.', run: function (a) {
        cmFill(a, { p: 0, rows: CM_T.length, w: true, s: true, t: true, hi: [CM_R[0][0]] });
        cmTip(a, 'Scrum = 5×5 + 4×4 + 5×4 + 2×1 + 2×2 = ' + CM_TOT[0][1] + ' · next: Kanban ' + CM_TOT[0][2], 'green');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-bars sm4-a-tip');
        a.flash('sm4-a-t1');
      }, wait: 4000 },
      { line: cmAt('- Same scores'), say: 'Now a different project: Sakura Bank’s regulatory system. <b>Same scores, new weights</b> — and Waterfall comes out on top.', run: function (a) {
        cmFill(a, { p: 1, rows: CM_T.length, w: true, s: true, t: true, hi: [CM_R[1][0]] });
        cmTip(a, 'Fixed legal deadline, strict audit, stable rules → weights 1 · 1 · 2 · 5 · 5 → Waterfall ' + CM_TOT[1][0] + ' / ' + CM_MAX[1], 'blue');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-bars sm4-a-tip');
        a.flash(ids('sm4-a-w', CM_T.length));
      }, wait: 4200 },
      { line: cmAt('- Close totals'), say: 'But Hybrid is only ' + CM_GAP + ' points behind. A gap that small is a <b>close call</b>: talk it through, do not just take the top number.', run: function (a) {
        cmFill(a, { p: 1, rows: CM_T.length, w: true, s: true, t: true, hi: [CM_R[1][0], CM_R[1][1]] });
        cmTip(a, 'Gap ' + CM_TOT[1][0] + ' − ' + CM_TOT[1][3] + ' = ' + CM_GAP + ' of ' + CM_MAX[1] + ' (' + CM_GAPP + '%) → e.g. Waterfall phases + short build sprints', 'amber');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-bars sm4-a-tip');
      }, wait: 4000 },
      { line: cmAt('- Also weigh'), say: 'Numbers are not everything: the team’s skills, the company culture and the <b>contract</b> also shape what will work.', run: function (a) {
        cmFill(a, { p: 1, rows: CM_T.length, w: true, s: true, t: true, hi: [CM_R[1][0], CM_R[1][1]] });
        a.text('sm4-a-side', card('also consider', li('Has the team done Scrum before?') + li('Will managers accept changing scope?') + li('Fixed-price or time-and-materials contract?') + li('Can testing be automated?')));
        cmTip(a, 'A method the team cannot run well loses to a simpler one it can');
        paint(a, CM_ALL, CM_BASE + ' sm4-a-side sm4-a-tip');
      }, wait: 3800 },
      { line: cmAt('# 6. Write', '- Options, scores'), say: 'Write a short <b>decision record</b>: the options, the matrix, the reasons — and when you will look at it again.', run: function (a) {
        cmFill(a, { p: 1, rows: CM_T.length, w: true, s: true, t: true, hi: [CM_R[1][0], CM_R[1][1]] });
        a.text('sm4-a-side', card('decision record', li('<b>Chosen:</b> Hybrid — phased plan, 2-week build sprints') + li('<b>Why:</b> audit + fixed date, but early demos lower risk') + li('<b>Revisit:</b> after design sign-off'), ''));
        paint(a, CM_ALL, CM_BASE + ' sm4-a-side sm4-a-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Fixed-price contracts vs agile ======================= */
  var caCode = [
    '# The iron triangle: scope · time · cost',
    'Fix all three and quality pays the price',
    'Plan-driven: fix scope, estimate time + cost',
    'Agile: fix time + cost, let scope flex',
    '',
    '# Fixed price · 請負 ukeoi',
    '- Vendor promises a result for a price',
    '- Vendor carries the risk → adds a buffer',
    '- Each change → change request (変更管理)',
    '',
    '# Time & materials · 準委任 jun-inin',
    '- Client pays for effort, e.g. per sprint',
    '- Client carries the risk; needs trust',
    '',
    '# Agile-friendly middle ground',
    '- Fixed price per sprint or per release',
    '- Capped T&M: pay effort up to a limit',
    '- Swap clause: new item in, same size out',
    '',
    '# Match the contract to the uncertainty',
    '- Write down how change is handled'
  ];
  var caAt = finder(caCode, 'contracts-agile');
  /* ShopCo app: 160 story points, team velocity 20 / sprint, a 2-week sprint costs ¥4M */
  var CA = { pts: 160, vel: 20, cost: 4, buf: 25, chg: 30 };
  CA.spr = CA.pts / CA.vel; CA.base = CA.spr * CA.cost; CA.quote = CA.base * (1 + CA.buf / 100);
  CA.chgSpr = CA.chg / CA.vel; CA.chgCost = CA.chgSpr * CA.cost;
  if (CA.spr !== 8 || CA.base !== 32 || CA.quote !== 40 || CA.chgSpr !== 1.5 || CA.chgCost !== 6) throw new Error('contracts-agile: data');
  var yen = function (m) { return '¥' + m + 'M'; };
  var TRI_A = '<svg viewBox="0 0 260 220" aria-hidden="true"><polygon points="130,8 8,212 252,212"/></svg>';
  var TRI_B = '<svg viewBox="0 0 260 220" aria-hidden="true"><polygon points="8,8 252,8 130,212"/></svg>';
  var vx = function (id, x, y) { return I(id, x, y, '', { w: 110, cls: 'sm4-vx gray hidden' }); };
  var vxSet = function (a, id, name, state) {
    a.text(id, '<b>' + name + '</b><small>' + (state === 'f' ? 'fixed' : state === 'e' ? 'estimated' : state === 'x' ? 'flexes' : '') + '</small>');
    tone(a, id, state === 'f' ? 'blue' : state === 'e' ? 'amber' : state === 'x' ? 'green' : 'gray');
  };
  var CT = [
    ['Fixed price', jt('請負', 'ukeoi', 'contract for a finished result'), ['pay for: the agreed result', 'risk: vendor', 'change: change request'], 'blue'],
    ['Time & materials', jt('準委任', 'jun-inin', 'quasi-mandate: pay for work done'), ['pay for: effort (per sprint)', 'risk: client', 'change: re-prioritise'], 'amber'],
    ['Agile-friendly', '<span class="sm4-je">per-sprint price · capped T&amp;M · swap clause</span>', ['pay for: each increment', 'risk: shared', 'change: swap equal-size items'], 'green']
  ];
  var CA_TRI = 'sm4-b-ta sm4-b-qa sm4-b-v0 sm4-b-v1 sm4-b-v2 sm4-b-capa';
  var CA_TRI_B = 'sm4-b-tb sm4-b-qb sm4-b-v3 sm4-b-v4 sm4-b-v5 sm4-b-capb';
  var CA_ALL = ['sm4-b-ta', 'sm4-b-tb', 'sm4-b-qa', 'sm4-b-qb', 'sm4-b-capa', 'sm4-b-capb', 'sm4-b-side', 'sm4-b-calc', 'sm4-b-risk', 'sm4-b-moral']
    .concat(ids('sm4-b-v', 6), ids('sm4-b-k', 3));
  var CA_CARDS = ids('sm4-b-k', 3).join(' ');
  var caFocus = function (a, k) { range(3).forEach(function (j) { if (k < 0 || j === k) a.rm('sm4-b-k' + j, 'sm4-dim'); else a.add('sm4-b-k' + j, 'sm4-dim'); }); };
  var calc = function (rows) {
    return rows.map(function (r) { return '<div class="sm4-cl ' + (r[2] || '') + '"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('');
  };
  /* risk scale: who carries the risk of overrun (0 = client ... 100 = vendor) */
  var CA_RISK = [['T&M · 準委任', 8, 'amber'], ['capped T&M', 38, 'green'], ['per-sprint price', 58, 'green'], ['fixed price · 請負', 92, 'blue']];
  if (CA_RISK.some(function (r, k) { return k > 0 && r[1] <= CA_RISK[k - 1][1]; })) throw new Error('contracts-agile: risk order');
  S.push({
    level: 'pro', id: 'contracts-agile', title: 'Fixed-Price Contracts vs Agile', pillar: 'Contracts', file: 'contracts.md',
    tag: 'Fixed price locks <b>scope</b>; agile locks <b>time and cost</b>. The contract must say how change is handled.',
    code: caCode.join('\n'),
    html: I('sm4-b-ta', 20, 50, TRI_A, { w: 260, h: 220, cls: 'sm4-tri hidden' }) +
      I('sm4-b-tb', 300, 50, TRI_B, { w: 260, h: 220, cls: 'sm4-tri green hidden' }) +
      I('sm4-b-qa', 100, 190, 'quality', { w: 100, cls: 'sm4-q hidden' }) +
      I('sm4-b-qb', 380, 96, 'quality', { w: 100, cls: 'sm4-q hidden' }) +
      vx('sm4-b-v0', 95, 6) + vx('sm4-b-v1', 0, 274) + vx('sm4-b-v2', 190, 274) +
      vx('sm4-b-v3', 255, 6) + vx('sm4-b-v4', 495, 6) + vx('sm4-b-v5', 375, 274) +
      I('sm4-b-capa', 20, 330, 'Plan-driven: scope fixed → time and cost estimated', { w: 270, cls: 'sm4-cap hidden' }) +
      I('sm4-b-capb', 300, 330, 'Agile: time and cost fixed → scope flexes', { w: 260, cls: 'sm4-cap hidden' }) +
      I('sm4-b-side', 584, 60, '', { w: 196, cls: 'card purple sm4-side hidden' }) +
      CT.map(function (c, k) {
        return I('sm4-b-k' + k, 20 + k * 260, 46, '<div class="hd">' + c[0] + '</div><div class="sm4-jt">' + c[1] + '</div>' + c[2].map(function (t) { return li(t); }).join(''),
          { w: 240, h: 176, cls: 'card sm4-ct ' + c[3] + ' hidden' });
      }).join('') +
      I('sm4-b-calc', 20, 236, '', { w: 760, cls: 'card gray sm4-calc hidden' }) +
      I('sm4-b-risk', 20, 236, '<div class="hd">who carries the risk of an overrun?</div><div class="sm4-scale"><span class="sm4-sl">client</span><span class="sm4-sr">vendor</span>' +
        CA_RISK.map(function (r) { return '<span class="sm4-mk ' + r[2] + '" style="left:' + r[1] + '%"><i></i><em>' + r[0] + '</em></span>'; }).join('') +
        '</div>', { w: 760, cls: 'card gray sm4-calc hidden' }) +
      moral('sm4-b-moral', 'Match the contract to the uncertainty — and agree how change works before it happens'),
    steps: [
      { line: caAt('# The iron triangle', 'Fix all three'), say: 'Every project trades <b>scope, time and cost</b>. Fix all three and quality is what gets squeezed.', run: function (a) {
        vxSet(a, 'sm4-b-v0', 'Scope', ''); vxSet(a, 'sm4-b-v1', 'Time', ''); vxSet(a, 'sm4-b-v2', 'Cost', '');
        a.text('sm4-b-side', card('iron triangle', li('Scope: what we build') + li('Time: when it is done') + li('Cost: people × time') + li('Quality sits inside — it suffers first')));
        paint(a, CA_ALL, 'sm4-b-ta sm4-b-qa sm4-b-v0 sm4-b-v1 sm4-b-v2 sm4-b-side');
      }, wait: 3600 },
      { line: caAt('Plan-driven:'), say: '<b>Plan-driven</b> work fixes the scope first, then <b>estimates</b> how long it takes and what it costs.', run: function (a) {
        vxSet(a, 'sm4-b-v0', 'Scope', 'f'); vxSet(a, 'sm4-b-v1', 'Time', 'e'); vxSet(a, 'sm4-b-v2', 'Cost', 'e');
        a.text('sm4-b-side', card('plan-driven', li('Write the full spec') + li('Estimate effort from it') + li('Risk: the estimate is wrong, or the need changes')));
        paint(a, CA_ALL, CA_TRI + ' sm4-b-side');
      }, wait: 3600 },
      { line: caAt('Agile:'), say: '<b>Agile</b> flips it: a fixed team for a fixed time, so cost is fixed — and the <b>scope</b> flexes by priority.', run: function (a) {
        vxSet(a, 'sm4-b-v0', 'Scope', 'f'); vxSet(a, 'sm4-b-v1', 'Time', 'e'); vxSet(a, 'sm4-b-v2', 'Cost', 'e');
        vxSet(a, 'sm4-b-v3', 'Time', 'f'); vxSet(a, 'sm4-b-v4', 'Cost', 'f'); vxSet(a, 'sm4-b-v5', 'Scope', 'x');
        a.text('sm4-b-side', card('agile', li('Fixed team, fixed sprints') + li('Most valuable items first') + li('Low-priority items may not make it')));
        paint(a, CA_ALL, CA_TRI + ' ' + CA_TRI_B + ' sm4-b-side');
      }, wait: 3800 },
      { line: caAt('# Fixed price', '- Vendor promises', '- Vendor carries'), say: 'A <b>fixed-price</b> contract (請負 ukeoi): the vendor quotes for the result and adds a <b>risk buffer</b>.', run: function (a) {
        caFocus(a, 0);
        a.text('sm4-b-calc', card('ShopCo quote · fixed price', calc([
          ['estimated scope ÷ team velocity', CA.pts + ' ÷ ' + CA.vel + ' = ' + CA.spr + ' sprints'],
          ['× cost per 2-week sprint', yen(CA.cost)], ['= base cost', yen(CA.base)], ['+ ' + CA.buf + '% risk buffer → quote', yen(CA.quote), 'sm4-hl']])));
        paint(a, CA_ALL, CA_CARDS + ' sm4-b-calc');
      }, wait: 4200 },
      { line: caAt('- Each change'), say: 'Mid-project ShopCo wants a new feature: ' + CA.chg + ' points. Under fixed price that is a <b>change request</b> — new price, new date.', run: function (a) {
        caFocus(a, 0);
        a.text('sm4-b-calc', card('change request · 変更管理 henkou kanri', calc([
          ['new feature ÷ ' + CA.vel + ' points / sprint', '+' + CA.chg + ' points = +' + CA.chgSpr + ' sprints'],
          ['× ' + yen(CA.cost) + ' per sprint', '+' + yen(CA.chgCost)], ['impact analysis, approval, contract change', 'weeks', 'sm4-warn'],
          ['new total (before buffer)', yen(CA.base + CA.chgCost) + ' · ' + (CA.spr + CA.chgSpr) + ' sprints', 'sm4-hl']])));
        paint(a, CA_ALL, CA_CARDS + ' sm4-b-calc');
      }, wait: 4200 },
      { line: caAt('# Time & materials', '- Client pays', '- Client carries'), say: '<b>Time & materials</b> (準委任 jun-inin): ShopCo pays for effort, sprint by sprint, and carries the risk — so it must steer closely.', run: function (a) {
        caFocus(a, 1);
        a.text('sm4-b-calc', card('ShopCo · time & materials', calc([
          ['price per sprint (team of 6)', yen(CA.cost)], ['planned sprints', String(CA.spr)], ['planned cost — no buffer', yen(CA.base)],
          ['if work runs over', 'client pays more', 'sm4-warn'], ['needs', 'trust + a product owner every sprint', 'sm4-hl']])));
        paint(a, CA_ALL, CA_CARDS + ' sm4-b-calc');
      }, wait: 4000 },
      { line: caAt('# Agile-friendly', '- Fixed price per', '- Capped', '- Swap clause'), say: 'Middle ground: price <b>per sprint</b>, a <b>cap</b>, or a <b>swap clause</b> — the new ' + CA.chg + ' points go in, ' + CA.chg + ' low-priority points come out.', run: function (a) {
        caFocus(a, 2);
        a.text('sm4-b-calc', card('ShopCo · swap clause', calc([
          ['new feature in', '+' + CA.chg + ' points'], ['lowest-priority items out', '−' + CA.chg + ' points'],
          ['scope', CA.pts + ' points (unchanged size)'], ['time and cost', CA.spr + ' sprints · ' + yen(CA.base) + ' (unchanged)', 'sm4-hl'],
          ['also common', 'early exit after any sprint']])));
        paint(a, CA_ALL, CA_CARDS + ' sm4-b-calc');
      }, wait: 4400 },
      { line: caAt('- Vendor carries', '- Client carries'), say: 'The real question is <b>who carries the risk</b> of an overrun. More risk on the vendor means a bigger buffer; more on the client means it must steer every sprint.', run: function (a) {
        caFocus(a, -1);
        paint(a, CA_ALL, CA_CARDS + ' sm4-b-risk');
      }, wait: 4000 },
      { line: caAt('# Match', '- Write down'), say: 'Clear, stable scope? Fixed price can work. Uncertain scope? Pay per increment — and <b>write down</b> how change is handled.', run: function (a) {
        caFocus(a, -1);
        paint(a, CA_ALL, CA_CARDS + ' sm4-b-risk sm4-b-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. The Japanese SI process ======================= */
  var jsCode = [
    '# The Japanese SI process (a V-shape)',
    'Client (ユーザー企業) orders; an SIer builds',
    '',
    '要件定義 youken teigi · requirements definition',
    '基本設計 kihon sekkei · basic (external) design',
    '詳細設計 shousai sekkei · detailed (internal) design',
    '製造 seizou · build (coding)',
    '単体テスト tantai tesuto · unit test',
    '結合テスト ketsugou tesuto · integration test',
    '総合テスト sougou tesuto · system test',
    '受入テスト ukeire tesuto · acceptance test',
    '検収 kenshuu · formal acceptance → payment',
    '',
    '# Each test level checks one design phase',
    '(pairings vary: some add プログラム設計 as a 4th level)',
    '',
    '# レビュー rebyuu · a review at every gate',
    '- Peer review, then client review',
    '- Count findings per page',
    '',
    '# 品質指標 hinshitsu shihyou · quality metrics',
    '- Test density = test cases / KLOC',
    '- Bug density = bugs / KLOC',
    '- Too few bugs is a warning too'
  ];
  var jsAt = finder(jsCode, 'japanese-si');
  /* V nodes: [kanji, reading, short English, x, y] — left arm, bottom, right arm, acceptance */
  var JS_N = [
    ['要件定義', 'youken teigi', 'requirements', 20, 104],
    ['基本設計', 'kihon sekkei', 'basic design', 70, 174],
    ['詳細設計', 'shousai sekkei', 'detailed design', 120, 244],
    ['製造', 'seizou', 'build', 200, 314],
    ['単体テスト', 'tantai tesuto', 'unit test', 280, 244],
    ['結合テスト', 'ketsugou tesuto', 'integration test', 330, 174],
    ['総合テスト', 'sougou tesuto', 'system test', 380, 104],
    ['受入テスト', 'ukeire tesuto', 'acceptance test', 430, 34]
  ];
  var NW = 112, NH = 56;
  /* mirror pairs: design phase -> the test level that checks it */
  var JS_PAIRS = [[2, 4], [1, 5], [0, 6]];
  JS_PAIRS.forEach(function (p) { if (JS_N[p[0]][4] !== JS_N[p[1]][4]) throw new Error('japanese-si: V geometry'); });
  var jsFlow = range(JS_N.length - 1).map(function (k) {
    var f = JS_N[k], t = JS_N[k + 1], down = t[4] > f[4];
    var x1 = f[3] + NW / 2 + (down ? 0 : 20), y1 = down ? f[4] + NH : f[4];
    var x2 = t[3] + NW / 2 - (down ? 20 : 0), y2 = down ? t[4] : t[4] + NH;
    if (k === 2) { x1 = f[3] + NW / 2; y1 = f[4] + NH; x2 = t[3] + 8; y2 = t[4] + NH / 2; }
    if (k === 3) { x1 = f[3] + NW - 8; y1 = f[4] + NH / 2; x2 = t[3] + NW / 2; y2 = t[4] + NH; }
    return wire('sm4-c-f' + k, 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2);
  }).join('');
  var jsMirror = JS_PAIRS.map(function (p, k) {
    var f = JS_N[p[0]], t = JS_N[p[1]], y = f[4] + NH / 2;
    return wire('sm4-c-m' + k, 'M ' + (f[3] + NW + 4) + ' ' + y + ' L ' + (t[3] - 6) + ' ' + y, { cls: 'sm4-mirror' });
  }).join('') + wire('sm4-c-m3', 'M ' + (JS_N[0][3] + NW / 2) + ' ' + JS_N[0][4] + ' C ' + (JS_N[0][3] + 80) + ' 50, 330 60, ' + (JS_N[7][3] - 6) + ' ' + (JS_N[7][4] + NH / 2), { cls: 'sm4-mirror' });
  /* quality data (fictional order system, 20 KLOC): [module, KLOC, test cases, bugs found in 結合テスト] */
  var JS_Q = [['受注 juchuu · orders', 8, 480, 20], ['在庫 zaiko · stock', 7, 420, 2], ['請求 seikyuu · billing', 5, 150, 22]];
  var JS_TD = [40, 80], JS_BD = [1.5, 3.5]; /* this company's baseline ranges from past projects */
  var jsRow = function (r) { return { td: r[2] / r[1], bd: r[3] / r[1] }; };
  var JS_V = JS_Q.map(function (r) {
    var m = jsRow(r);
    var tdOk = m.td >= JS_TD[0] && m.td <= JS_TD[1], bdOk = m.bd >= JS_BD[0] && m.bd <= JS_BD[1];
    return tdOk && bdOk ? 0 : tdOk && m.bd < JS_BD[0] ? 1 : 2;
  });
  var JS_TOT = [sum(JS_Q.map(function (r) { return r[1]; })), sum(JS_Q.map(function (r) { return r[2]; })), sum(JS_Q.map(function (r) { return r[3]; }))];
  var JS_REV = { pages: 120, finds: 84 }; JS_REV.dens = JS_REV.finds / JS_REV.pages;
  if (JS_V.join() !== '0,1,2' || JS_TOT.join() !== '20,1050,44' || JS_REV.dens !== 0.7) throw new Error('japanese-si: quality data');
  var JS_VERD = [['OK', 'within baseline', 'green'], ['investigate', 'too few bugs — were the tests weak?', 'amber'], ['action', 'too few tests, too many bugs — add tests, review code', 'red']];
  var fx = function (v) { return (Math.round(v * 10) / 10).toFixed(1); };
  var JS_QT = '<div class="hd">品質分析 hinshitsu bunseki · integration-test quality analysis</div>' +
    '<div class="sm4-qr sm4-qh"><span>module</span><span>KLOC</span><span>test cases</span><span>bugs</span><span>tests/KLOC<small>' + JS_TD[0] + '–' + JS_TD[1] + '</small></span><span>bugs/KLOC<small>' + JS_BD[0] + '–' + JS_BD[1] + '</small></span><span>judgement</span></div>' +
    JS_Q.map(function (r, k) {
      var m = jsRow(r), v = JS_VERD[JS_V[k]];
      return '<div id="sm4-c-q' + k + '" class="sm4-qr ' + v[2] + '"><span>' + r[0] + '</span><span>' + r[1] + '</span><span>' + r[2] + '</span><span>' + r[3] + '</span>' +
        '<span class="' + (m.td < JS_TD[0] || m.td > JS_TD[1] ? 'sm4-bad' : '') + '">' + fx(m.td) + '</span>' +
        '<span class="' + (m.bd < JS_BD[0] || m.bd > JS_BD[1] ? 'sm4-bad' : '') + '">' + fx(m.bd) + '</span>' +
        '<span class="sm4-vd ' + v[2] + '"><b>' + v[0] + '</b><small>' + v[1] + '</small></span></div>';
    }).join('') +
    '<div class="sm4-qr sm4-qt"><span>total</span><span>' + JS_TOT[0] + '</span><span>' + JS_TOT[1] + '</span><span>' + JS_TOT[2] + '</span><span>' + fx(JS_TOT[1] / JS_TOT[0]) + '</span><span>' + fx(JS_TOT[2] / JS_TOT[0]) + '</span><span></span></div>';
  var JS_NODES = ids('sm4-c-n', JS_N.length);
  var JS_ALL = ['sm4-c-side', 'sm4-c-stamp', 'sm4-c-qt', 'sm4-c-tip', 'sm4-c-moral'].concat(JS_NODES, ids('sm4-c-r', 3));
  /* nodes 0..n-1 visible, `on` highlighted; flows drawn between visible nodes; mirrors 0..m-1 drawn */
  var jsV = function (a, n, on, mirrors) {
    a.rm(JS_NODES, 'sm4-ghost');
    range(JS_N.length).forEach(function (k) {
      a.rm('sm4-c-n' + k, 'sm4-on');
      if (on.indexOf(k) !== -1) a.add('sm4-c-n' + k, 'sm4-on');
    });
    range(JS_N.length - 1).forEach(function (k) { if (k + 1 < n) a.draw('sm4-c-f' + k); else a.rm('sm4-c-f' + k, 'drawn'); });
    range(4).forEach(function (k) { if (k < mirrors) a.draw('sm4-c-m' + k); else a.rm('sm4-c-m' + k, 'drawn'); });
    return JS_NODES.slice(0, n).join(' ');
  };
  var jsSide = function (a, head, body, t) { a.text('sm4-c-side', card(head, body)); tone(a, 'sm4-c-side', t || 'purple'); };
  S.push({
    level: 'pro', id: 'japanese-si', title: 'The Japanese SI Process', pillar: 'Japan SI', file: 'si-process.md',
    tag: 'From <b>要件定義</b> to <b>検収</b>: a V-shaped flow of documents, reviews and test levels, judged by quality metrics.',
    code: jsCode.join('\n'),
    html: svg(jsFlow + jsMirror) +
      JS_N.map(function (n, k) {
        return I('sm4-c-n' + k, n[3], n[4], '<b>' + n[0] + '</b><small>' + n[1] + '</small><em>' + n[2] + '</em>', { w: NW, h: NH, cls: 'sm4-vn ' + (k < 3 ? 'blue' : k === 3 ? 'purple' : 'green') + ' hidden' });
      }).join('') +
      range(3).map(function (k) { return I('sm4-c-r' + k, JS_N[k][3] - 6, JS_N[k][4] - 10, 'レビュー', { cls: 'sm4-rv hidden' }); }).join('') +
      I('sm4-c-stamp', JS_N[7][3] + NW + 10, JS_N[7][4] + 6, '検収', { w: 44, h: 44, cls: 'sm4-stamp hidden' }) +
      I('sm4-c-side', 556, 104, '', { w: 224, cls: 'card purple sm4-side hidden' }) +
      I('sm4-c-qt', 20, 40, JS_QT, { w: 760, cls: 'card gray sm4-qtab hidden' }) +
      I('sm4-c-tip', 20, 352, '', { w: 760, cls: 'sm4-tag gray hidden' }) +
      moral('sm4-c-moral', 'Reviews and metrics make quality visible — read the numbers, don’t just count them'),
    steps: [
      { line: jsAt('# The Japanese SI', 'Client (ユーザー企業)'), say: 'Much Japanese business software is built by an <b>SIer</b> (system integrator) for a client company, in clear phases.', run: function (a) {
        jsSide(a, 'who is who', li(jt('ユーザー企業', 'yuuzaa kigyou', 'the client company that orders')) + li(jt('SIer', 'esu-ai-yaa', 'system integrator that builds')) + li('Many SI projects follow the IPA 共通フレーム (Common Frame) phases'));
        jsV(a, 0, [], 0); a.add(JS_NODES, 'sm4-ghost');
        paint(a, JS_ALL, JS_NODES.join(' ') + ' sm4-c-side');
      }, wait: 3600 },
      { line: jsAt('要件定義 youken'), say: '<b>要件定義</b> youken teigi: client and SIer agree what the business needs. Often paid as effort (準委任 jun-inin).', run: function (a) {
        jsSide(a, '要件定義書 · requirements spec', li('Business flows, functions, data') + li('Non-functional: speed, security, uptime') + li('Signed off by the client'));
        paint(a, JS_ALL, jsV(a, 1, [0], 0) + ' sm4-c-side');
      }, wait: 3600 },
      { line: jsAt('基本設計 kihon'), say: '<b>基本設計</b> kihon sekkei (external design): screens, reports, interfaces — what users will see. The client reviews it.', run: function (a) {
        jsSide(a, '基本設計書 · basic design', li('Screen and report layouts') + li('Interfaces to other systems') + li('Last design the client approves in detail'));
        paint(a, JS_ALL, jsV(a, 2, [1], 0) + ' sm4-c-side');
      }, wait: 3600 },
      { line: jsAt('詳細設計 shousai', '製造 seizou'), say: '<b>詳細設計</b> (internal design) splits the work into programs; <b>製造</b> seizou is the coding at the bottom of the V.', run: function (a) {
        jsSide(a, 'inside the SIer', li('Program structure, tables, logic') + li('Coding standards, code review') + li('This part is often fixed price (請負 ukeoi)'));
        paint(a, JS_ALL, jsV(a, 4, [2, 3], 0) + ' sm4-c-side');
      }, wait: 3600 },
      { line: jsAt('単体テスト', '結合テスト', '総合テスト', '# Each test level', '(pairings vary'), say: 'Up the right arm, each test level <b>mirrors</b> a design phase: unit ↔ detailed, integration ↔ basic, system ↔ requirements.', run: function (a) {
        jsSide(a, 'test levels', li('<b>単体</b> each program vs 詳細設計') + li('<b>結合</b> programs together vs 基本設計') + li('<b>総合</b> whole system vs 要件定義'), 'green');
        paint(a, JS_ALL, jsV(a, 7, [4, 5, 6], 3) + ' sm4-c-side');
      }, wait: 4000 },
      { line: jsAt('受入テスト', '検収 kenshuu'), say: 'The client runs <b>受入テスト</b> (acceptance test), then gives <b>検収</b> kenshuu — formal acceptance, which triggers payment.', run: function (a) {
        jsSide(a, '検収 · acceptance', li('Client tests with real business scenarios') + li('検収書 acceptance certificate is signed') + li('Under 請負, payment follows 検収'), 'green');
        paint(a, JS_ALL, jsV(a, 8, [7], 4) + ' sm4-c-side');
        a.later(600, function () { a.show('sm4-c-stamp'); a.flash('sm4-c-stamp'); });
      }, wait: 4000 },
      { line: jsAt('# レビュー', '- Peer review', '- Count findings'), say: 'Every document passes a <b>レビュー</b> (review) before the next phase: peers first, then the client. Findings are counted.', run: function (a) {
        jsSide(a, 'review · 基本設計書', li('pages: <b>' + JS_REV.pages + '</b>') + li('findings (指摘 shiteki): <b>' + JS_REV.finds + '</b>') + li('density: <b>' + JS_REV.dens.toFixed(1) + ' per page</b>') + li('Each finding: owner, fix, re-check'), 'amber');
        paint(a, JS_ALL, jsV(a, 8, [0, 1, 2], 4) + ' sm4-c-side sm4-c-stamp sm4-c-r0 sm4-c-r1 sm4-c-r2');
      }, wait: 4000 },
      { line: jsAt('# 品質指標', '- Test density', '- Bug density'), say: 'After 結合テスト the team checks <b>品質指標</b>: test cases per KLOC and bugs per KLOC, against a baseline from past projects.', run: function (a) {
        jsV(a, 0, [], 0);
        a.rm(ids('sm4-c-q', 3), 'sm4-qon');
        a.text('sm4-c-tip', 'KLOC = 1,000 lines of code · baseline ranges come from this company’s past projects, not a national standard');
        tone(a, 'sm4-c-tip', 'gray');
        paint(a, JS_ALL, 'sm4-c-qt sm4-c-tip');
      }, wait: 4200 },
      { line: jsAt('- Too few bugs'), say: 'Read the numbers: <b>stock</b> found almost no bugs — suspicious, check the tests. <b>Billing</b> has too few tests and too many bugs.', run: function (a) {
        jsV(a, 0, [], 0);
        a.rm(ids('sm4-c-q', 3), 'sm4-qon'); a.add('sm4-c-q1 sm4-c-q2', 'sm4-qon');
        a.text('sm4-c-tip', 'A number outside the range is a question to ask, not an automatic pass or fail');
        tone(a, 'sm4-c-tip', 'amber');
        paint(a, JS_ALL, 'sm4-c-qt sm4-c-tip sm4-c-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 4. Case study: waterfall to agile ======================= */
  var wtCode = [
    '# Case: Sakura Systems order team (fictional)',
    'Before: one big release every 6 months',
    '- Bugs found late, in 総合テスト',
    '- A small change waits ~180 days',
    '',
    '# 1. Agree the problem before the method',
    '# 2. Start with one pilot team',
    '- Product Owner from the business side',
    '- Scrum Master; the manager becomes a coach',
    '- Train the whole team together',
    '',
    '# 3. The first sprints are bumpy',
    '- Velocity settles after 3–4 sprints',
    '- Old habit: all testing at the sprint end',
    '→ Definition of Done includes testing',
    '',
    '# 4. Keep what still adds value',
    '- Architecture notes, audit sign-off',
    '- Contract per sprint (準委任 jun-inin)',
    '',
    '# 5. Measure before and after',
    '- Lead time · deploys · change failure rate',
    '',
    '# 6. Spread slowly, keep improving',
    '- A retrospective every sprint'
  ];
  var wtAt = finder(wtCode, 'waterfall-to-agile');
  /* before: one 26-week waterfall release — [phase, start week, end week, tone] */
  var WT_G = [['要件定義 requirements', 0, 5, 'blue'], ['設計 design', 5, 11, 'blue'], ['製造 build', 11, 18, 'purple'], ['テスト test', 18, 25, 'green'], ['release', 25, 26, 'amber']];
  var WT_WK = 26, WT_BUG = 20;
  if (WT_G[WT_G.length - 1][2] !== WT_WK || WT_G.some(function (g, k) { return k > 0 && g[1] !== WT_G[k - 1][2]; })) throw new Error('waterfall-to-agile: gantt');
  /* velocity of the pilot's first six 2-week sprints */
  var WT_VEL = [12, 9, 15, 19, 21, 20];
  var WT_AVG3 = sum(WT_VEL.slice(3)) / 3;
  if (WT_AVG3 !== 20) throw new Error('waterfall-to-agile: velocity');
  var WT_VMAX = 25;
  /* before / after (after 6 months) */
  var WT_SPRINT_WK = 2, WT_DEP = [2, 52 / WT_SPRINT_WK];
  var WT_M = [
    ['lead time for a change', '180 days', '14 days', 180 / 14, 'faster'],
    ['releases per year', String(WT_DEP[0]), String(WT_DEP[1]), WT_DEP[1] / WT_DEP[0], 'more often'],
    ['releases needing a hotfix', '30%', '10%', 30 / 10, 'fewer']
  ];
  if (WT_DEP[1] !== 26 || Math.round(WT_M[0][3]) !== 13 || WT_M[1][3] !== 13 || WT_M[2][3] !== 3) throw new Error('waterfall-to-agile: metrics');
  /* timeline months; marker positions */
  var WT_TL = ['M0 why', 'M1 pilot', 'M2', 'M3', 'M4 review', 'M5', 'M6 spread'];
  var tlX = function (m) { return 40 + m * 98; };
  var WT_GANTT = '<div class="hd">before · one release every ' + WT_WK + ' weeks</div><div class="sm4-gw">' +
    WT_G.map(function (g) {
      return '<div class="sm4-gr"><span class="sm4-gn">' + g[0] + '</span><span class="sm4-gtk"><i class="' + g[3] + '" style="left:' + (100 * g[1] / WT_WK).toFixed(2) + '%;width:' + (100 * (g[2] - g[1]) / WT_WK).toFixed(2) + '%"></i></span></div>';
    }).join('') +
    '<div class="sm4-gr"><span class="sm4-gn"></span><span class="sm4-gtk sm4-gax">' + [0, 5, 10, 15, 20, 26].map(function (w) {
      return '<em style="left:' + (100 * w / WT_WK).toFixed(2) + '%">wk ' + w + '</em>';
    }).join('') + '<b class="sm4-bug" style="left:' + (100 * WT_BUG / WT_WK).toFixed(2) + '%">bugs found here</b></span></div></div>';
  var WT_VELH = '<div class="hd">pilot velocity · points per sprint</div><div class="sm4-vel">' +
    WT_VEL.map(function (v, k) {
      return '<div class="sm4-vc"><span class="sm4-vb"><i id="sm4-d-vb' + k + '"><b id="sm4-d-vv' + k + '"></b></i></span><em>S' + (k + 1) + '</em></div>';
    }).join('') + '<div id="sm4-d-avg" class="sm4-avg" style="bottom:' + (26 + 160 * WT_AVG3 / WT_VMAX).toFixed(1) + 'px"><span>avg of S4–S6 = ' + WT_AVG3 + '</span></div></div>';
  var wtVel = function (a, n, avg) {
    WT_VEL.forEach(function (v, k) {
      a.css('sm4-d-vb' + k, 'height', k < n ? (100 * v / WT_VMAX).toFixed(1) + '%' : '0%');
      a.text('sm4-d-vv' + k, k < n ? String(v) : '');
    });
    if (avg) a.rm('sm4-d-avg', 'sm4-off'); else a.add('sm4-d-avg', 'sm4-off');
  };
  /* board: counts of cards per column [to do, doing, test, done] at sprint end */
  var WT_COLS = ['to do', 'doing', 'test', 'done'];
  var WT_BOARD = { jam: [1, 1, 6, 2], flow: [1, 1, 1, 7] };
  if (sum(WT_BOARD.jam) !== sum(WT_BOARD.flow)) throw new Error('waterfall-to-agile: board');
  var wtBoard = function (a, key) {
    var c = WT_BOARD[key];
    a.text('sm4-d-board', '<div class="hd">sprint board · last day of sprint ' + (key === 'jam' ? 2 : 5) + '</div><div class="sm4-cols">' + WT_COLS.map(function (n, k) {
      return '<div class="sm4-col' + (key === 'jam' && k === 2 ? ' sm4-jam' : '') + '"><span>' + n + ' <b>' + c[k] + '</b></span>' + range(c[k]).map(function () { return '<i></i>'; }).join('') + '</div>';
    }).join('') + '</div>' + (key === 'jam' ? '<div class="sm4-bnote red">' + c[2] + ' stories wait for test → only ' + c[3] + ' done</div>' :
      '<div class="sm4-bnote green">Done = coded + tested + reviewed → ' + c[3] + ' done</div>'));
  };
  var WT_ALL = ['sm4-d-tl', 'sm4-d-mk', 'sm4-d-gantt', 'sm4-d-why', 'sm4-d-team', 'sm4-d-velc', 'sm4-d-board', 'sm4-d-keep', 'sm4-d-ba', 'sm4-d-spread', 'sm4-d-moral'];
  var wtMark = function (a, m) {
    if (m < 0) { a.add('sm4-d-mk', 'sm4-off'); return; }
    a.rm('sm4-d-mk', 'sm4-off'); a.move('sm4-d-mk', tlX(m) + 12, 22);
  };
  var tile = function (big, small, t) { return '<div class="sm4-tile ' + t + '"><b>' + big + '</b><small>' + small + '</small></div>'; };
  S.push({
    level: 'pro', id: 'waterfall-to-agile', title: 'Case Study: Waterfall to Agile', pillar: 'Case study', file: 'case-study.md',
    tag: 'A team moves from 6-month releases to 2-week sprints: <b>start small</b>, expect a dip, keep what works, <b>measure</b>.',
    code: wtCode.join('\n'),
    html: I('sm4-d-tl', 20, 12, '<div class="sm4-tl">' + WT_TL.map(function (t, m) { return '<span style="left:' + (tlX(m) - 20) + 'px"><i></i>' + t + '</span>'; }).join('') + '</div>', { w: 660, h: 44, cls: 'sm4-tlw hidden' }) +
      I('sm4-d-mk', tlX(0) + 12, 22, '', { w: 16, h: 16, cls: 'sm4-mkr hidden' }) +
      I('sm4-d-gantt', 20, 72, WT_GANTT, { w: 760, cls: 'card gray hidden' }) +
      I('sm4-d-why', 20, 72, '<div class="hd">workshop · what hurts today?</div><div class="sm4-tiles">' +
        tile('180 days', 'for a small change to reach users', 'red') + tile(String(WT_DEP[0]) + ' / year', 'big-bang releases', 'amber') + tile('30%', 'of releases need a hotfix', 'red') +
        '</div><div class="sm4-p">Goal agreed by business and IT: <b>small changes reach users within a month</b>. The method is chosen to serve this goal.</div>', { w: 760, cls: 'card purple hidden' }) +
      I('sm4-d-team', 20, 72, '<div class="hd">pilot team · order platform</div><div class="sm4-tiles">' +
        tile('Product Owner', 'from the sales department — owns the backlog', 'blue') + tile('Scrum Master', 'a former test lead, trained', 'purple') +
        tile('6 developers', 'incl. 2 testers, one team', 'green') + tile('Manager', 'removes blockers, coaches', 'amber') +
        '</div><div class="sm4-p">Two days of training for everyone together — the PO and the manager too. Other teams keep waterfall for now.</div>', { w: 760, cls: 'card blue hidden' }) +
      I('sm4-d-velc', 20, 72, WT_VELH, { w: 370, h: 300, cls: 'card gray hidden' }) +
      I('sm4-d-board', 410, 72, '', { w: 370, h: 300, cls: 'card gray sm4-board hidden' }) +
      I('sm4-d-keep', 20, 72, '<div class="sm4-two"><div><div class="hd">keep</div>' +
        li('Short architecture notes (a living 基本設計)', 'sm4-yes') + li('Security and audit sign-off before release', 'sm4-yes') + li('Client acceptance — now per release, not once', 'sm4-yes') +
        '</div><div><div class="hd">change</div>' +
        li('One thick spec up front → a ranked backlog', 'sm4-chg') + li('Testing at the end → testing inside every sprint', 'sm4-chg') + li('One fixed-price deal → a 準委任 contract per sprint', 'sm4-chg') +
        '</div></div>', { w: 760, cls: 'card gray hidden' }) +
      I('sm4-d-ba', 20, 72, '<div class="hd">before → after six months</div>' + WT_M.map(function (r) {
        return '<div class="sm4-bar2"><span class="sm4-bn">' + r[0] + '</span><span class="sm4-was">' + r[1] + '</span><span class="sm4-arr">→</span><b>' + r[2] + '</b><em>' + Math.round(r[3]) + '× ' + r[4] + '</em></div>';
      }).join('') + '<div class="sm4-p">Three of the DORA-style measures. Morale and customer feedback were tracked too — numbers alone do not tell the whole story.</div>', { w: 760, cls: 'card green hidden' }) +
      I('sm4-d-spread', 20, 72, '<div class="hd">month 6 · spreading carefully</div><div class="sm4-tiles">' +
        tile('Order team', 'the pilot, sprinting since month 1', 'green') + tile('Billing team', 'starts now, coached by the pilot SM', 'blue') + tile('Stock team', 'starts now', 'blue') + tile('Data team', 'stays on Kanban — its work is interrupt-driven', 'purple') +
        '</div><div class="sm4-p">Every team runs a <b>retrospective</b> each sprint and changes one thing at a time. Not every team needs Scrum.</div>', { w: 760, cls: 'card gray hidden' }) +
      moral('sm4-d-moral', 'Start small, expect a dip, keep what works, measure — and keep improving'),
    steps: [
      { line: wtAt('# Case', 'Before:', '- Bugs found late', '- A small change'), say: 'Sakura Systems’ order team ships <b>one big release every 6 months</b>. Bugs show up late, and small changes wait months.', run: function (a) {
        wtMark(a, -1);
        paint(a, WT_ALL, 'sm4-d-gantt');
      }, wait: 4000 },
      { line: wtAt('# 1. Agree'), say: 'Month 0: business and IT first <b>agree the problem</b> and a goal — not “do Scrum”, but “small changes reach users within a month”.', run: function (a) {
        wtMark(a, 0);
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-why');
      }, wait: 4000 },
      { line: wtAt('# 2. Start', '- Product Owner', '- Scrum Master', '- Train'), say: 'Month 1: <b>one pilot team</b>. A product owner from the business, a Scrum Master, and the manager moves from assigning tasks to coaching.', run: function (a) {
        wtMark(a, 1);
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-team');
      }, wait: 4200 },
      { line: wtAt('# 3. The first'), say: 'The first sprints are bumpy: velocity <b>drops</b> in sprint 2 while people learn new habits. That dip is normal.', run: function (a) {
        wtMark(a, 2); wtVel(a, 3, false); wtBoard(a, 'jam');
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-velc');
      }, wait: 4000 },
      { line: wtAt('- Old habit'), say: 'Why? The old habit survives: code all sprint, <b>test on the last day</b>. Stories pile up in the test column — a mini waterfall.', run: function (a) {
        wtMark(a, 2); wtVel(a, 3, false); wtBoard(a, 'jam');
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-velc sm4-d-board');
      }, wait: 4200 },
      { line: wtAt('- Velocity settles', '→ Definition'), say: 'The retro fixes it: the <b>Definition of Done</b> now includes testing, and testers pair with developers. Velocity settles around ' + WT_AVG3 + '.', run: function (a) {
        wtMark(a, 3); wtVel(a, WT_VEL.length, true); wtBoard(a, 'flow');
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-velc sm4-d-board');
      }, wait: 4400 },
      { line: wtAt('# 4. Keep', '- Architecture', '- Contract per'), say: 'Agile does not mean throwing everything away. The team <b>keeps</b> what still adds value and changes what blocked flow.', run: function (a) {
        wtMark(a, 4);
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-keep');
      }, wait: 4200 },
      { line: wtAt('# 5. Measure', '- Lead time'), say: 'Month 6: they compare with the numbers from month 0. Lead time from 180 to 14 days; a release every sprint.', run: function (a) {
        wtMark(a, 6);
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-ba');
      }, wait: 4200 },
      { line: wtAt('# 6. Spread', '- A retrospective'), say: 'Only now does the change <b>spread</b> — two more teams, coached by the pilot. One team stays on Kanban, because it fits their work.', run: function (a) {
        wtMark(a, 6);
        paint(a, WT_ALL, 'sm4-d-tl sm4-d-mk sm4-d-spread sm4-d-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'choosing-method': {
      facts: [
        ['Weighted decision matrix', 'list criteria, weight each one, score each option, sum weight × score; also called a Pugh-style or weighted scoring matrix'],
        ['Traits that matter most', 'how stable the requirements are, how often you must release, customer availability, regulation and audit needs, team size and location, contract type'],
        ['Rough fits', 'stable, regulated, fixed-scope work → plan-driven or V-Model; new products with changing needs → Scrum; continuous, interrupt-driven work → Kanban; mixed constraints → hybrid'],
        ['Sensitivity check', 'change one weight by ±1 and see if the winner changes; if it does, the choice is fragile and needs discussion'],
        ['Decision record', 'a short note of the options, the scores, the reason and a date to revisit — so later teams know why']
      ],
      pitfalls: [
        'Choosing the method the team already likes, then tuning the weights until it wins.',
        'Treating a 2–3 point difference as a clear answer.',
        'Ignoring the people: a method the team has never practised needs training and time.',
        'Choosing once and never revisiting when the project changes.'
      ],
      uses: [
        'Kick-off of a new project: agree the delivery approach with the client and the team.',
        'An RFP or proposal: explain why you propose phases, sprints or a hybrid.',
        'A troubled project: re-score with today’s traits to see if the approach still fits.'
      ],
      interview: [
        { q: 'How would you choose between Waterfall and Scrum for a new project?', a: 'Look at the traits: how stable the requirements are, how often we must release, how available the customer is, audit needs and contract type. Weight them for this project, score each method, and sense-check close results with the team. I would write the decision down and revisit it.' },
        { q: 'Is Agile always better than Waterfall?', a: 'No. Agile handles changing requirements and early feedback well; plan-driven work suits stable, regulated or fixed-scope projects. Many real projects use a hybrid.' }
      ]
    },

    'contracts-agile': {
      facts: [
        ['Iron triangle', 'scope, time and cost; quality is often drawn in the middle. Fixing all three usually means quality pays'],
        ['請負 ukeoi', 'a contract for a finished result under the Japanese Civil Code; the vendor must complete the work and is liable for defects (契約不適合責任 keiyaku futekigou sekinin)'],
        ['準委任 jun-inin', 'a quasi-mandate: the vendor must work with due care (善管注意義務) but does not promise a finished result; paid for effort or, since the 2020 Civil Code revision, optionally for an outcome'],
        ['Common Japanese split', 'requirements definition often under 準委任, design-to-test often under 請負 — as in the METI/IPA model contracts'],
        ['Agile-friendly models', 'price per sprint or release, capped time and materials, swap clauses (change for free if an equal-size item comes out), early exit after any sprint']
      ],
      pitfalls: [
        'Signing a fixed price on a one-page scope — the vendor’s risk buffer or later change requests make it expensive.',
        'Calling a project “agile” while the contract still fixes every feature, date and price.',
        'Time and materials without an engaged product owner: nobody steers the spending.',
        'No written change process, so every change becomes an argument.'
      ],
      uses: [
        'Proposing a new app to a client: a short 準委任 discovery phase, then a price per sprint.',
        'A fixed regulatory deadline with clear rules: fixed price with a strict change-request process.',
        'Renewing a contract: move from one big fixed price to per-release prices.'
      ],
      interview: [
        { q: 'A client wants a fixed price, a fixed date and the right to change scope. What do you say?', a: 'All three cannot be fixed at once without risking quality. I would offer to fix time and cost and manage scope by priority — for example with a swap clause — or fix the scope tightly and handle every change as a priced change request.' },
        { q: 'What is the difference between 請負 and 準委任?', a: '請負 is a contract for a finished result: the vendor must complete it and is liable for defects. 準委任 is paying for professional work done with due care, without promising the result. Agile work often fits 準委任 better.' }
      ]
    },

    'japanese-si': {
      facts: [
        ['SIer', 'system integrator; Japanese companies often outsource development to SIers instead of building in-house teams'],
        ['外部設計 / 内部設計', 'other names for 基本設計 (external, user-visible design) and 詳細設計 (internal, program design)'],
        ['V-shape', '単体テスト checks 詳細設計, 結合テスト checks 基本設計, 総合テスト checks 要件定義, and the client’s 受入テスト checks the business need'],
        ['検収 kenshuu', 'formal acceptance by the client, often with a signed 検収書; under a 請負 contract it usually triggers payment'],
        ['品質指標', 'test density (cases per KLOC) and bug density (bugs per KLOC) compared with a baseline from past projects; review findings per page for documents'],
        ['IPA', 'the Information-technology Promotion Agency publishes 共通フレーム (Common Frame) phase definitions and guides, including agile guidance']
      ],
      pitfalls: [
        'Treating a metric outside the range as pass or fail without asking why.',
        'Celebrating very few bugs — it can mean the tests were too weak.',
        'Reviewing only at the end of a phase; small, early reviews find problems cheaper.',
        'Skipping 基本設計 sign-off and then arguing about screens during 受入テスト.'
      ],
      uses: [
        'Joining a Japanese SI project: know which phase you are in and which documents it produces.',
        'Writing a 品質分析 report at the end of 結合テスト.',
        'Explaining to an overseas team why the client expects documents and review records.'
      ],
      interview: [
        { q: 'Name the phases of a typical Japanese SI project.', a: '要件定義, 基本設計, 詳細設計, 製造, 単体テスト, 結合テスト, 総合テスト, then the client’s 受入テスト and 検収.' },
        { q: 'A module has a bug density far below the baseline. Good news?', a: 'Not necessarily. I would check test density and the test cases themselves — weak or missing tests can hide bugs. It is a question to investigate.' }
      ]
    },

    'waterfall-to-agile': {
      facts: [
        ['Start with the problem', 'agree what hurts and a measurable goal first; the method serves the goal'],
        ['Pilot team', 'one willing team with a real product owner, a Scrum Master and management support'],
        ['J-curve', 'performance often dips for a few sprints while habits change, then improves'],
        ['Definition of Done', 'a shared checklist (coded, tested, reviewed, documented) that stops “done but not tested” work'],
        ['DORA four keys', 'deployment frequency, lead time for changes, change failure rate and time to restore service'],
        ['Change models', 'Kotter’s 8 steps and similar models stress urgency, a guiding team, quick wins and making change stick']
      ],
      pitfalls: [
        'A big-bang switch of every team on the same day.',
        'Copying the ceremonies (stand-ups, sprints) but keeping testing and approvals at the end.',
        'No real product owner — a proxy with no authority to decide.',
        'Managers measuring velocity as productivity and comparing teams by it.'
      ],
      uses: [
        'Planning a transformation proposal for your department.',
        'Coaching a team through its first three sprints.',
        'Reporting progress to management with before/after measures.'
      ],
      interview: [
        { q: 'How would you move a waterfall team to agile?', a: 'Agree the problem and a goal, start with one pilot team with a real product owner, train everyone together, expect a dip, fix habits in retrospectives (for example a Definition of Done that includes testing), measure before and after, then spread slowly.' },
        { q: 'The first sprints show lower velocity. Should we stop?', a: 'No — an early dip is normal while habits change. Look at the causes in the retrospective, such as testing left to the end, and judge after a few sprints using outcomes like lead time, not velocity alone.' }
      ]
    }
  });
})();
