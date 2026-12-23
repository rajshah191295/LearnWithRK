/* AI Governance & Regulation track — Foundations lessons (level 'core'): why AI governance, risk-based rules
 * (the EU AI Act's tiers as the main example), and turning principles into practice (OECD AI Principles,
 * NIST AI RMF).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Company, people and incidents are fictional. Laws and standards are described by structure, as of 2026.
 * General education, not legal advice.
 * CSS: core.css (every class and id prefixed agv-a-; intermediate.js reuses the shared pieces). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (n, d) { return Math.round(n / d * 1000) / 10; };
  var check = function (ok, nm) { if (!ok) throw new Error('ai-governance core ' + nm + ': data drifted'); };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('ai-governance ' + nm + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the ids in `on` (array or space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    [].concat(on).join(' ').split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    var shown = all.filter(function (k) { return keep[k]; });
    if (shown.length) a.show(shown);
  };
  /* a schematic person: head, body, eyes, mouth; name + role under it */
  var FIG = '<svg class="agv-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="agv-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="agv-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="agv-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="agv-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="agv-a-mo" d="M26.5 25.5 Q32 29.5 37.5 25.5"/></svg>';
  var fig = function (id, x, y, name, role, t) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'agv-a-fig ' + (t || 'gray') + ' hidden' });
  };
  var side = function (id, y) { return I(id, 516, y || 60, '', { w: 264, cls: 'card gray agv-a-side hidden' }); };
  var li = function (html, t) { return '<div class="agv-a-li' + (t ? ' ' + t : '') + '">' + html + '</div>'; };
  var kv = function (k, v, t) { return '<div class="agv-a-kv' + (t ? ' ' + t : '') + '"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var bar = function (lab, n, d, t) {
    return '<div class="agv-a-bar ' + (t || 'blue') + '"><span>' + lab + '</span><span class="agv-a-track"><i style="width:' +
      (n / d * 100).toFixed(1) + '%"></i></span><b>' + n + '</b></div>';
  };
  var note = function (html) { return '<div class="agv-a-note">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Why AI governance ======================= */
  var wgCode = [
    '# Why AI governance?',
    '- AI is already inside most teams’ tools',
    '- Brightwell Co. survey: “we use 3 AI tools”',
    '- A real search found 11 AI uses',
    '',
    '# What went wrong (fictional)',
    '- CV screener marked down career gaps',
    '- Chatbot promised a refund policy forbids',
    '- Staff pasted customer data into a public tool',
    '- Root cause: no owner, no review, no record',
    '',
    '# Governance = three questions',
    '- WHO decides? (owners, sign-off)',
    '- By WHICH rules? (policy, risk levels)',
    '- HOW do we know? (tests, logs, audits)',
    '',
    '# Why bother',
    '- Trust · quality · speed: clear rules',
    '  make a safe “yes” faster',
    '',
    '# The rules are arriving (as of 2026)',
    '- Binding law, e.g. the EU AI Act (risk-based)',
    '- Guidelines, e.g. Japan’s AI Guidelines',
    '  for Business',
    '- Standards: NIST AI RMF, ISO/IEC 42001',
    '',
    '# Proportionate: light for low risk,',
    '  deep for high risk',
    '# Starter kit: owner · inventory ·',
    '  risk review · policy · incident route',
    '',
    'General education, not legal advice.'
  ];
  var wgAt = finder(wgCode, 'why-governance');
  /* the 11 AI uses found: [name, known in the survey?, tier 0 high / 1 medium / 2 low, incident?] */
  var WG_USES = [
    ['CV screener', 1, 0, 1], ['Support chatbot', 1, 1, 1], ['Demand forecast', 1, 2, 0],
    ['Return-fraud flags', 0, 0, 0], ['Public chat tool', 0, 1, 1], ['Meeting transcriber', 0, 1, 0],
    ['Price suggestions', 0, 1, 0], ['Code assistant', 0, 2, 0], ['Ad copy writer', 0, 2, 0],
    ['Translation plug-in', 0, 2, 0], ['Slide maker', 0, 2, 0]
  ];
  var WG_N = WG_USES.length;
  var WG_KNOWN = WG_USES.filter(function (u) { return u[1]; }).length;
  check(WG_N === 11 && WG_KNOWN === 3, 'why-governance uses');
  var WG_TIER_N = [0, 1, 2].map(function (t) { return WG_USES.filter(function (u) { return u[2] === t; }).length; });
  check(WG_TIER_N.join() === '2,4,5', 'why-governance tiers');
  check(WG_USES.filter(function (u) { return u[3]; }).length === 3, 'why-governance incidents');
  /* how the 11 were found (a use can be found by several sources) and what existed for them */
  var WG_SRC = [['Purchase records', 5], ['Expense claims', 3], ['Browser add-on list', 4], ['Team survey', 3]];
  var WG_HAS = [['Named owner', 4], ['Any risk review', 2], ['On any list', 3]];
  check(WG_HAS[0][1] / WG_N < 0.5 && pct(WG_HAS[1][1], WG_N) === 18.2, 'why-governance gaps');
  var WG_TT = ['red', 'amber', 'green'], WG_TN = ['high', 'medium', 'low'];
  var wgX = function (k) { return 36 + (k % 2) * 232; }, wgY = function (k) { return 70 + Math.floor(k / 2) * 44; };
  var WG_CH = ids('agv-a-w-u', WG_N);
  var WG_Q = [['WHO decides?', 'owners · sign-off · escalation', 'blue'], ['By WHICH rules?', 'policy · risk levels · red lines', 'purple'], ['HOW do we know?', 'tests · logs · reviews · audits', 'green']];
  var WG_L = [['Binding law', 'e.g. the EU AI Act: duties grow with risk', 'red'], ['Guidelines (soft law)', 'e.g. Japan’s AI Guidelines for Business', 'amber'], ['Standards &amp; frameworks', 'NIST AI RMF (voluntary) · ISO/IEC 42001 (certifiable)', 'blue']];
  var WG_KIT = ['Named owner per AI use', 'AI inventory', 'Risk review before launch', 'Short AI policy', 'Incident route'];
  var WG_ALL = ['agv-a-w-reg', 'agv-a-w-side', 'agv-a-w-mina', 'agv-a-w-tiers', 'agv-a-w-moral'].concat(WG_CH, ids('agv-a-w-q', 3), ids('agv-a-w-l', 3), ids('agv-a-w-k', WG_KIT.length));
  /* chip colours: mode 'known' / 'all' / 'inc' / 'tier' */
  var wgChips = function (a, mode) {
    WG_USES.forEach(function (u, k) {
      var id = 'agv-a-w-u' + k, t = 'gray';
      if (mode === 'known') t = u[1] ? 'blue' : 'gray';
      if (mode === 'all') t = u[1] ? 'blue' : 'amber';
      if (mode === 'inc') t = u[3] ? 'red' : 'gray';
      if (mode === 'tier') t = WG_TT[u[2]];
      tone(a, id, t);
      a.text(id + 'm', mode === 'tier' ? WG_TN[u[2]] : mode === 'inc' && u[3] ? '⚠' : mode === 'all' && !u[1] ? 'new' : '');
    });
  };

  S.push({
    level: 'core', id: 'why-governance', title: 'Why AI Governance', pillar: 'Foundations', file: 'why-governance.md',
    tag: 'Governance answers three questions for every AI use: <b>who decides, by which rules, and how we know</b> it works.',
    code: wgCode.join('\n'),
    html: svg('') +
      I('agv-a-w-reg', 20, 24, '<span class="region-l">Brightwell Co. · AI in use</span>', { w: 480, h: 362, cls: 'region hidden' }) +
      WG_USES.map(function (u, k) {
        return I('agv-a-w-u' + k, wgX(k), wgY(k), '<span>' + u[0] + '</span><i id="agv-a-w-u' + k + 'm"></i>', { w: 216, h: 34, cls: 'agv-a-chip gray hidden' });
      }).join('') +
      I('agv-a-w-tiers', 36, 330, WG_TN.map(function (n, k) { return '<span class="chip ' + WG_TT[k] + '">' + n + ' · ' + WG_TIER_N[k] + '</span>'; }).join(''), { w: 450, cls: 'agv-a-row hidden' }) +
      WG_Q.map(function (q, k) {
        return I('agv-a-w-q' + k, 36 + k * 156, 70, '<b>' + q[0] + '</b><small>' + q[1] + '</small>', { w: 144, h: 120, cls: 'agv-a-pillar ' + q[2] + ' hidden' });
      }).join('') +
      fig('agv-a-w-mina', 228, 230, 'Mina', 'AI governance lead', 'purple') +
      WG_L.map(function (l, k) {
        return I('agv-a-w-l' + k, 36, 70 + k * 96, '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: 448, h: 80, cls: 'agv-a-layer ' + l[2] + ' hidden' });
      }).join('') +
      WG_KIT.map(function (t, k) {
        return I('agv-a-w-k' + k, 36, 66 + k * 60, '<i>' + (k + 1) + '</i><span>' + t + '</span>', { w: 448, h: 46, cls: 'agv-a-step green hidden' });
      }).join('') +
      side('agv-a-w-side') +
      moral('agv-a-w-moral', 'You can only say “yes” to AI safely if someone owns the answer'),
    steps: [
      { line: wgAt('# Why AI governance?', '- AI is already', '- Brightwell Co. survey'), say: 'Brightwell Co. asks its teams how they use AI. The answer: <b>' + WG_KNOWN + ' tools</b>.', run: function (a) {
        wgChips(a, 'known');
        a.text('agv-a-w-side', '<div class="hd">Team survey</div>' + kv('AI tools reported', WG_KNOWN) +
          note('Most people only count the tools they bought on purpose.'));
        tone(a, 'agv-a-w-side', 'blue');
        paint(a, WG_ALL, ['agv-a-w-reg', 'agv-a-w-side'].concat(WG_CH.filter(function (_, k) { return WG_USES[k][1]; })));
      }, wait: 3200 },
      { line: wgAt('- A real search found'), say: 'A real search finds <b>' + WG_N + '</b> AI uses — most arrived inside other tools or on expense claims.', run: function (a) {
        wgChips(a, 'all');
        a.text('agv-a-w-side', '<div class="hd">Where the ' + WG_N + ' were found</div>' +
          WG_SRC.map(function (s) { return bar(s[0], s[1], WG_N, 'amber'); }).join('') +
          note('Sources overlap: one tool can show up in several places.'));
        tone(a, 'agv-a-w-side', 'amber');
        paint(a, WG_ALL, ['agv-a-w-reg', 'agv-a-w-side'].concat(WG_CH));
        if (!a.instant) WG_CH.forEach(function (id, k) { if (!WG_USES[k][1]) a.flash(id); });
      }, wait: 3400 },
      { line: wgAt('# What went wrong', '- CV screener', '- Chatbot promised', '- Staff pasted'), say: 'Three things went wrong this year: an <b>unfair</b> screener, a chatbot <b>promise</b> the shop could not keep, and a <b>data leak</b>.', run: function (a) {
        wgChips(a, 'inc');
        a.text('agv-a-w-side', '<div class="hd">Incidents (fictional)</div>' +
          li('CV screener scored people with <b>career gaps</b> lower.', 'red') +
          li('Chatbot promised a refund that the <b>policy forbids</b>.', 'red') +
          li('Customer data pasted into a <b>public</b> chat tool.', 'red'));
        tone(a, 'agv-a-w-side', 'red');
        paint(a, WG_ALL, ['agv-a-w-reg', 'agv-a-w-side'].concat(WG_CH));
      }, wait: 3600 },
      { line: wgAt('- Root cause'), say: 'The root cause was not “bad AI”. Only <b>' + WG_HAS[0][1] + ' of ' + WG_N + '</b> uses had an owner, and only ' + WG_HAS[1][1] + ' had any review.', run: function (a) {
        wgChips(a, 'inc');
        a.text('agv-a-w-side', '<div class="hd">Of ' + WG_N + ' AI uses…</div>' +
          WG_HAS.map(function (h) { return bar(h[0], h[1], WG_N, 'red'); }).join('') +
          note('Missing decisions, not missing technology.'));
        tone(a, 'agv-a-w-side', 'red');
        paint(a, WG_ALL, ['agv-a-w-reg', 'agv-a-w-side'].concat(WG_CH));
      }, wait: 3400 },
      { line: wgAt('# Governance = three', '- WHO decides', '- By WHICH', '- HOW do we'), say: 'AI governance is how an organisation answers three questions: <b>who</b> decides, by <b>which rules</b>, and <b>how we know</b>.', run: function (a) {
        a.text('agv-a-w-side', '<div class="hd">AI governance</div>' +
          li('The <b>people</b>, <b>rules</b> and <b>checks</b> that steer how AI is chosen, built and used.') +
          li('Mina leads it — but each AI use still has its own <b>owner</b> in the business.') +
          note('It is not one team saying no. It is a shared way of saying yes safely.'));
        tone(a, 'agv-a-w-side', 'purple');
        paint(a, WG_ALL, ['agv-a-w-side', 'agv-a-w-mina'].concat(ids('agv-a-w-q', 3)));
      }, wait: 3800 },
      { line: wgAt('# Why bother', '- Trust ·', 'make a safe'), say: 'Why bother? <b>Trust</b>, <b>quality</b> — and <b>speed</b>: clear rules turn weeks of email into a quick, known path.', run: function (a) {
        a.text('agv-a-w-side', '<div class="hd">Approving a new AI tool</div>' +
          kv('Before: ad hoc email', '≈ 6 weeks', 'red') + kv('After: low-risk path', '2 days', 'green') +
          li('Customers and staff trust tools that were checked.') + li('Fewer surprises after launch.'));
        tone(a, 'agv-a-w-side', 'green');
        paint(a, WG_ALL, ['agv-a-w-side', 'agv-a-w-mina'].concat(ids('agv-a-w-q', 3)));
      }, wait: 3400 },
      { line: wgAt('# The rules are arriving', '- Binding law', '- Guidelines', '- Standards'), say: 'Outside rules come in three layers (as of 2026): <b>binding laws</b>, <b>guidelines</b>, and <b>standards</b> you can follow or certify against.', run: function (a) {
        a.text('agv-a-w-side', '<div class="hd">As of 2026</div>' +
          li('Laws differ by country and change often.') +
          li('Many share one idea: <b>more risk → more duties</b>.') +
          li('Standards give a common way to show you are in control.') +
          note('General education, not legal advice — check current rules with your legal team.'));
        tone(a, 'agv-a-w-side', 'gray');
        paint(a, WG_ALL, ['agv-a-w-side'].concat(ids('agv-a-w-l', 3)));
      }, wait: 3800 },
      { line: wgAt('# Proportionate', 'deep for high risk'), say: 'Be <b>proportionate</b>: of ' + WG_N + ' uses, only <b>' + WG_TIER_N[0] + '</b> are high risk and need a deep review. ' + WG_TIER_N[2] + ' need only light checks.', run: function (a) {
        wgChips(a, 'tier');
        a.text('agv-a-w-side', '<div class="hd">Effort follows risk</div>' +
          bar('High · deep review', WG_TIER_N[0], WG_N, 'red') + bar('Medium · standard', WG_TIER_N[1], WG_N, 'amber') + bar('Low · light check', WG_TIER_N[2], WG_N, 'green') +
          note('High: decisions about jobs, money or rights. Low: drafting slides.'));
        tone(a, 'agv-a-w-side', 'amber');
        paint(a, WG_ALL, ['agv-a-w-reg', 'agv-a-w-side', 'agv-a-w-tiers'].concat(WG_CH));
      }, wait: 3600 },
      { line: wgAt('# Starter kit', 'risk review · policy'), say: 'A <b>starter kit</b> fits on one page: an owner, an inventory, a risk review, a short policy, and a way to report incidents.', run: function (a) {
        a.text('agv-a-w-side', '<div class="hd">Next lessons</div>' +
          li('How risk levels work → <b>Risk-Based Rules</b>') + li('Principles into practice → <b>OECD, NIST</b>') +
          li('Building the inventory → <b>Intermediate</b>') + note('General education, not legal advice.'));
        tone(a, 'agv-a-w-side', 'green');
        paint(a, WG_ALL, ['agv-a-w-side', 'agv-a-w-moral'].concat(ids('agv-a-w-k', WG_KIT.length)));
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Risk-based rules ======================= */
  var rtCode = [
    '# Risk-based rules',
    '- Regulate the USE, not the technology',
    '- More possible harm → more duties',
    '- Main example: the EU AI Act (as of 2026)',
    '',
    '# Four levels',
    '1. Prohibited (unacceptable risk)',
    '   e.g. social scoring, harmful manipulation',
    '2. High risk: strict duties before launch',
    '   e.g. hiring, credit, education, services',
    '3. Limited risk: be transparent',
    '   e.g. say it is a chatbot, label AI media',
    '4. Minimal risk: no new duties',
    '   e.g. spam filters, game AI',
    '',
    '# High-risk duties (summary)',
    '- Risk management · data quality',
    '- Documentation · logs · human oversight',
    '- Accuracy & robustness · checks before launch',
    '',
    '# Same model, different use → different tier',
    '# Roles: provider (builds) vs deployer (uses)',
    '- General-purpose models: their own duties',
    '# Timing: phased in from 2024 — check',
    '  current dates; some have been debated',
    '',
    'General education, not legal advice.'
  ];
  var rtAt = finder(rtCode, 'risk-tiers');
  /* tiers: [label, short, tone, bar width] — narrow at the top, like a pyramid */
  var RT_T = [['Prohibited', 'banned', 'red', 236, 'social scoring · harmful manipulation'], ['High risk', 'strict duties before launch', 'amber', 300, 'hiring · credit · education · services'], ['Limited risk', 'transparency duties', 'blue', 390, 'chatbots · AI-made images and video'], ['Minimal risk', 'no new duties', 'green', 460, 'spam filters · game AI · forecasts']];
  var RT_Y0 = 52, RT_H = 74, RT_G = 8;
  var rtY = function (t) { return RT_Y0 + t * (RT_H + RT_G); };
  var rtX = function (t) { return 250 - RT_T[t][3] / 2; };
  /* Brightwell's uses: [name, tier] */
  var RT_U = [['CV screener', 1], ['Store-card credit check', 1], ['Support chatbot', 2], ['AI product photos', 2], ['Demand forecast', 3], ['Spam filter', 3], ['Code assistant', 3]];
  var RT_CNT = [0, 1, 2, 3].map(function (t) { return RT_U.filter(function (u) { return u[1] === t; }).length; });
  check(RT_CNT.join() === '0,2,2,3' && sum(RT_CNT) === RT_U.length, 'risk-tiers counts');
  var RT_UW = 142;
  var rtUPos = function (k, t) {
    var same = RT_U.map(function (u, j) { return [u, j]; }).filter(function (p) { return p[0][1] === t; });
    var n = same.length, j = same.map(function (p) { return p[1]; }).indexOf(k);
    var w = n * RT_UW + (n - 1) * 6, x0 = 250 - w / 2;
    return { x: x0 + j * (RT_UW + 6), y: rtY(t) + 38 };
  };
  check(rtUPos(4, 3).x >= rtX(3) && rtUPos(6, 3).x + RT_UW <= rtX(3) + RT_T[3][3], 'risk-tiers layout');
  /* "same model, different use": a chatbot model reused to rank job applicants */
  var RT_MV_HOME = { x: 155, y: rtY(2) + 38 }, RT_MV_HIGH = { x: 155, y: rtY(1) + 38 };
  var RT_BARS = ids('agv-a-r-t', 4), RT_UC = ids('agv-a-r-u', RT_U.length);
  var RT_ALL = ['agv-a-r-side', 'agv-a-r-mv', 'agv-a-r-none', 'agv-a-r-roles', 'agv-a-r-moral'].concat(RT_BARS, RT_UC);
  var rtFocus = function (a, t) {
    RT_BARS.forEach(function (id, k) { if (t < 0 || k === t) a.rm(id, 'dim'); else a.add(id, 'dim'); });
    a.rm(RT_BARS, 'glow'); if (t >= 0) a.add(RT_BARS[t], 'glow');
  };
  var rtCounts = function (a, on) {
    RT_T.forEach(function (_, t) {
      a.text('agv-a-r-t' + t + 'n', on ? RT_CNT[t] : '');
    });
    if (on) a.add(RT_BARS, 'agv-a-sorted'); else a.rm(RT_BARS, 'agv-a-sorted');
  };
  var rtMv = function (a, high) {
    var p = high ? RT_MV_HIGH : RT_MV_HOME;
    a.move('agv-a-r-mv', p.x, p.y); tone(a, 'agv-a-r-mv', high ? 'amber' : 'blue');
    a.text('agv-a-r-mv', high ? 'Same model · ranks applicants' : 'Chat model · answers FAQs');
  };

  S.push({
    level: 'core', id: 'risk-tiers', title: 'Risk-Based Rules', pillar: 'Regulation', file: 'risk-tiers.md',
    tag: 'Risk-based laws sort AI <b>uses</b> into levels: a few are banned, high-risk uses carry strict duties, most carry few or none.',
    code: rtCode.join('\n'),
    html: svg('') +
      RT_T.map(function (t, k) {
        return I('agv-a-r-t' + k, rtX(k), rtY(k), '<div class="agv-a-tierh"><b>' + t[0] + '</b><small>' + t[1] + '</small><em id="agv-a-r-t' + k + 'n"></em></div><div class="agv-a-tierx">' + t[4] + '</div>',
          { w: t[3], h: RT_H, cls: 'agv-a-tier ' + t[2] + ' hidden' });
      }).join('') +
      RT_U.map(function (u, k) {
        var p = rtUPos(k, u[1]);
        return I('agv-a-r-u' + k, p.x, p.y, u[0], { w: RT_UW, cls: 'agv-a-mini ' + RT_T[u[1]][2] + ' hidden' });
      }).join('') +
      I('agv-a-r-none', rtX(0) + 10, rtY(0) + 40, 'none at Brightwell ✓', { w: RT_T[0][3] - 20, cls: 'agv-a-mini gray hidden' }) +
      I('agv-a-r-mv', RT_MV_HOME.x, RT_MV_HOME.y, '', { w: 190, cls: 'agv-a-mini agv-a-mv blue hidden' }) +
      I('agv-a-r-roles', 20, 52, '<div class="agv-a-role blue"><b>Provider</b><small>builds the AI system or puts it on the market under its name</small><span>most duties for high-risk systems</span></div>' +
        '<div class="agv-a-arrow">→</div>' +
        '<div class="agv-a-role purple"><b>Deployer</b><small>uses the system in its own work (Brightwell)</small><span>use as instructed, human oversight, monitoring, tell people</span></div>' +
        '<div class="agv-a-role gray agv-a-wide"><b>General-purpose AI model providers</b><small>have their own duties (documentation, copyright policy; more for the largest models)</small></div>',
        { w: 470, cls: 'agv-a-roles hidden' }) +
      side('agv-a-r-side') +
      moral('agv-a-r-moral', 'The risk lives in the use: same model, different job, different rules'),
    steps: [
      { line: rtAt('# Risk-based rules', '- Regulate the USE', '- More possible harm', '- Main example'), say: 'One rule for every AI would be too heavy for a spam filter and too light for hiring. So many laws <b>scale duties with risk</b>.', run: function (a) {
        rtFocus(a, -1); rtCounts(a, null); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">The idea</div>' + li('Rules attach to <b>what the AI is used for</b>, not to a technique.') +
          li('The EU AI Act is the best-known example (in force since 2024, phased in).') + note('Described here by structure, as of 2026. General education, not legal advice.'));
        tone(a, 'agv-a-r-side', 'gray');
        paint(a, RT_ALL, ['agv-a-r-side'].concat(RT_BARS));
      }, wait: 3800 },
      { line: rtAt('1. Prohibited', 'e.g. social scoring'), say: 'At the top: a short list of <b>prohibited</b> practices — uses judged too harmful to allow at all.', run: function (a) {
        rtFocus(a, 0); rtCounts(a, null); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">Prohibited · examples</div>' +
          li('Social scoring that leads to unfair treatment.', 'red') + li('Manipulation or exploiting vulnerabilities in ways that cause harm.', 'red') +
          li('Some uses of biometrics, e.g. emotion recognition at work or in schools.', 'red') + note('Narrow exceptions exist; the exact list is in the law.'));
        tone(a, 'agv-a-r-side', 'red');
        paint(a, RT_ALL, ['agv-a-r-side'].concat(RT_BARS));
      }, wait: 3800 },
      { line: rtAt('2. High risk', 'e.g. hiring'), say: '<b>High risk</b>: AI that shapes important decisions about people — jobs, credit, education, essential services — or is part of safety-critical products.', run: function (a) {
        rtFocus(a, 1); rtCounts(a, null); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">High-risk areas · examples</div>' +
          li('Recruiting and managing workers') + li('Credit scoring, some insurance pricing') + li('Education and exams') +
          li('Access to essential public and private services') + li('Safety parts of regulated products (e.g. medical devices)'));
        tone(a, 'agv-a-r-side', 'amber');
        paint(a, RT_ALL, ['agv-a-r-side'].concat(RT_BARS));
      }, wait: 3800 },
      { line: rtAt('# High-risk duties', '- Risk management', '- Documentation', '- Accuracy'), say: 'High-risk systems need real <b>evidence</b> before launch: risk management, good data, documentation, logs, human oversight and testing.', run: function (a) {
        rtFocus(a, 1); rtCounts(a, null); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">High-risk duties · summary</div>' +
          ['Risk management system', 'Data quality &amp; governance', 'Technical documentation', 'Automatic logs', 'Human oversight', 'Accuracy, robustness, security', 'Conformity check before launch']
            .map(function (d) { return li('✓ ' + d, 'amber'); }).join(''));
        tone(a, 'agv-a-r-side', 'amber');
        paint(a, RT_ALL, ['agv-a-r-side'].concat(RT_BARS));
      }, wait: 3800 },
      { line: rtAt('3. Limited risk', 'e.g. say it is a chatbot'), say: '<b>Limited risk</b> is mainly about <b>transparency</b>: people should know they are talking to AI, and AI-made media should be labelled.', run: function (a) {
        rtFocus(a, 2); rtCounts(a, null); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">Transparency · examples</div>' +
          '<div class="agv-a-chat"><b>Helper</b> Hi! I’m Brightwell’s <u>AI assistant</u>. Type “person” any time.</div>' +
          li('Tell people they are talking to a chatbot.', 'blue') + li('Mark AI-generated images, audio and video.', 'blue'));
        tone(a, 'agv-a-r-side', 'blue');
        paint(a, RT_ALL, ['agv-a-r-side'].concat(RT_BARS));
      }, wait: 3600 },
      { line: rtAt('4. Minimal risk', 'e.g. spam filters'), say: 'Most AI is <b>minimal risk</b> — spam filters, game AI, forecasts. No new legal duties, though good practice and voluntary codes still help.', run: function (a) {
        rtFocus(a, 3); rtCounts(a, null); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">Minimal risk</div>' + li('Spam filters, game AI, stock forecasts.', 'green') +
          li('No new duties under the AI Act — but other laws (privacy, consumer, safety) still apply.', 'green') + note('Your own policy can still ask for an owner and a light check.'));
        tone(a, 'agv-a-r-side', 'green');
        paint(a, RT_ALL, ['agv-a-r-side'].concat(RT_BARS));
      }, wait: 3600 },
      { line: rtAt('# Four levels'), say: 'Sort Brightwell’s ' + RT_U.length + ' uses: <b>' + RT_CNT[0] + '</b> prohibited, <b>' + RT_CNT[1] + '</b> high, <b>' + RT_CNT[2] + '</b> limited, <b>' + RT_CNT[3] + '</b> minimal.', run: function (a) {
        rtFocus(a, -1); rtCounts(a, 'on'); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">Brightwell · sorted</div>' +
          RT_T.map(function (t, k) { return bar(t[0], RT_CNT[k], RT_U.length, t[2]); }).join('') +
          note('Effort goes to the two high-risk uses first.'));
        tone(a, 'agv-a-r-side', 'gray');
        paint(a, RT_ALL, ['agv-a-r-side', 'agv-a-r-none'].concat(RT_BARS, RT_UC));
        if (!a.instant) RT_UC.forEach(function (id, k) { a.later(k * 140, function () { a.flash(id); }); });
      }, wait: 3800 },
      { line: rtAt('# Same model, different use'), say: 'Now a team wants the chatbot’s model to <b>rank job applicants</b>. Same model — but the use moves it to <b>high risk</b>.', run: function (a) {
        rtFocus(a, -1); rtCounts(a, null); rtMv(a, false); a.add(RT_BARS, 'agv-a-sorted');
        a.text('agv-a-r-side', '<div class="hd">Re-check when the use changes</div>' +
          li('Answering FAQs → <b>limited</b> (be transparent).', 'blue') + li('Ranking applicants → <b>high</b> (full duties).', 'amber') +
          note('A new use is a new risk review, even with no new code.'));
        tone(a, 'agv-a-r-side', 'amber');
        paint(a, RT_ALL, ['agv-a-r-side', 'agv-a-r-mv'].concat(RT_BARS));
        a.later(500, function () { rtMv(a, true); });
      }, wait: 3800 },
      { line: rtAt('# Roles:', '- General-purpose'), say: 'Duties also depend on your <b>role</b>: the <b>provider</b> who builds a system carries most duties; the <b>deployer</b> who uses it has its own.', run: function (a) {
        rtFocus(a, -1); rtCounts(a, null); rtMv(a, true);
        a.text('agv-a-r-side', '<div class="hd">Brightwell’s role</div>' +
          li('Buys a CV screener → mostly a <b>deployer</b>.') + li('Builds and sells its own tool → a <b>provider</b>.') +
          note('Changing a system a lot, or putting your name on it, can make you a provider.'));
        tone(a, 'agv-a-r-side', 'purple');
        paint(a, RT_ALL, ['agv-a-r-side', 'agv-a-r-roles']);
      }, wait: 3800 },
      { line: rtAt('# Timing:', 'current dates', 'General education'), say: 'The rules arrive in <b>phases</b>, and dates have been debated. Know the structure; check the <b>current timeline</b> with your legal team.', run: function (a) {
        rtFocus(a, -1); rtCounts(a, 'on'); rtMv(a, false);
        a.text('agv-a-r-side', '<div class="hd">As of 2026</div>' +
          li('Entered into force in 2024, applied in stages.') + li('Bans and general-purpose model duties came first; most high-risk duties later.') +
          li('Changes to some high-risk dates have been proposed — check.') + note('General education, not legal advice.'));
        tone(a, 'agv-a-r-side', 'gray');
        paint(a, RT_ALL, ['agv-a-r-side', 'agv-a-r-none', 'agv-a-r-moral'].concat(RT_BARS, RT_UC));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. From principles to practice ======================= */
  var ppCode = [
    '# Principles say WHAT; practice says HOW',
    '',
    '# OECD AI Principles (2019, updated 2024)',
    '1. Inclusive growth & well-being',
    '2. Human rights, fairness & privacy',
    '3. Transparency & explainability',
    '4. Robustness, security & safety',
    '5. Accountability',
    '- Turn each into a habit you can check',
    '',
    '# NIST AI RMF 1.0 (US, 2023, voluntary)',
    '- Four functions, used as a loop:',
    '  GOVERN · MAP · MEASURE · MANAGE',
    '',
    'GOVERN: owner, policy, risk tolerance',
    'MAP: context, users, what can go wrong',
    'MEASURE: test against the tolerance',
    'MANAGE: fix, decide, monitor, respond',
    '',
    '# Example: Brightwell support chatbot',
    '- Tolerance: wrong refund promises < 2%',
    '- Test 500 chats: 40 wrong → 8.0% ✗',
    '- Fix, then retest: 6 wrong → 1.2% ✓',
    '- Then monitor live, and loop again',
    '',
    'General education, not legal advice.'
  ];
  var ppAt = finder(ppCode, 'principles-practice');
  /* OECD principle → a practice you can check */
  var PP_P = [
    ['Growth &amp; well-being', 'State who benefits — and who might not', 'green'],
    ['Rights, fairness, privacy', 'Test results by group; minimise data', 'purple'],
    ['Transparency', 'Tell people it is AI; keep a model card', 'blue'],
    ['Robustness &amp; safety', 'Test edge cases; have a fallback', 'amber'],
    ['Accountability', 'A named owner signs off; keep records', 'red']
  ];
  var PP_TOL = 2.0, PP_N = 500, PP_BAD0 = 40, PP_BAD1 = 6;
  var PP_R0 = pct(PP_BAD0, PP_N), PP_R1 = pct(PP_BAD1, PP_N);
  check(PP_R0 === 8 && PP_R1 === 1.2 && PP_R0 > PP_TOL && PP_R1 < PP_TOL, 'principles-practice rates');
  /* weekly live sample after launch */
  var PP_LIVE = [[200, 2], [200, 3], [200, 2], [200, 7]];
  var PP_LR = PP_LIVE.map(function (w) { return pct(w[1], w[0]); });
  check(PP_LR.join() === '1,1.5,1,3.5' && PP_LR[3] > PP_TOL, 'principles-practice live');
  var PP_F = { gov: [180, 166, 140, 92], map: [190, 52, 120, 56], mea: [352, 270, 128, 56], man: [28, 270, 128, 56] };
  var PP_OI = ids('agv-a-p-o', 5), PP_PR = ids('agv-a-p-r', 5), PP_WR = ids('agv-a-p-w', 5);
  var PP_FN = ['agv-a-p-gov', 'agv-a-p-map', 'agv-a-p-mea', 'agv-a-p-man'];
  var PP_ALL = ['agv-a-p-side', 'agv-a-p-hd', 'agv-a-p-loop', 'agv-a-p-moral'].concat(PP_OI, PP_PR, PP_FN);
  var ppWires = function (a, on) { if (on) a.draw(PP_WR); else a.rm(PP_WR, 'drawn'); };
  var ppLoop = function (a, on) { if (on) a.draw('agv-a-p-c0 agv-a-p-c1 agv-a-p-c2'); else a.rm('agv-a-p-c0 agv-a-p-c1 agv-a-p-c2', 'drawn'); };
  var ppFn = function (a, k) { PP_FN.forEach(function (id, j) { if (k < 0 || j === k) a.rm(id, 'dim'); else a.add(id, 'dim'); a.rm(id, 'glow'); }); if (k >= 0) a.add(PP_FN[k], 'glow'); };
  var fbox = function (id, key, name, sub, t) { var b = PP_F[key]; return I(id, b[0], b[1], '<b>' + name + '</b><small>' + sub + '</small>', { w: b[2], h: b[3], cls: 'agv-a-fn ' + t + ' hidden' }); };
  var cx = function (k) { return PP_F[k][0] + PP_F[k][2] / 2; }, cy = function (k) { return PP_F[k][1] + PP_F[k][3] / 2; };

  S.push({
    level: 'core', id: 'principles-practice', title: 'From Principles to Practice (OECD, NIST AI RMF)', pillar: 'Frameworks', file: 'principles-to-practice.md',
    tag: 'Principles say <b>what</b> good AI looks like; a framework like the NIST AI RMF says <b>how</b> to check it — with evidence.',
    code: ppCode.join('\n'),
    html: svg(PP_P.map(function (_, k) { var y = 84 + k * 62 + 22; return wire('agv-a-p-w' + k, 'M218 ' + y + ' L268 ' + y); }).join('') +
        wire('agv-a-p-c0', 'M' + (cx('map') + 64) + ' ' + cy('map') + ' Q' + (cx('mea') + 20) + ' ' + cy('map') + ' ' + cx('mea') + ' ' + (PP_F.mea[1] - 4)) +
        wire('agv-a-p-c1', 'M' + PP_F.mea[0] + ' ' + (cy('mea') + 12) + ' L' + (PP_F.man[0] + PP_F.man[2] + 4) + ' ' + (cy('man') + 12)) +
        wire('agv-a-p-c2', 'M' + cx('man') + ' ' + (PP_F.man[1] - 4) + ' Q' + (cx('man') - 20) + ' ' + cy('map') + ' ' + (cx('map') - 64) + ' ' + cy('map'))) +
      I('agv-a-p-hd', 20, 44, '', { w: 480, cls: 'agv-a-strip hidden' }) +
      PP_P.map(function (p, k) {
        return I('agv-a-p-o' + k, 20, 84 + k * 62, '<i>' + (k + 1) + '</i><span>' + p[0] + '</span>', { w: 196, h: 44, cls: 'agv-a-step ' + p[2] + ' hidden' }) +
          I('agv-a-p-r' + k, 272, 84 + k * 62, p[1], { w: 228, h: 44, cls: 'agv-a-prac ' + p[2] + ' hidden' });
      }).join('') +
      fbox('agv-a-p-gov', 'gov', 'GOVERN', 'culture · roles · policy', 'purple') +
      fbox('agv-a-p-map', 'map', 'MAP', 'context &amp; risks', 'blue') +
      fbox('agv-a-p-mea', 'mea', 'MEASURE', 'test &amp; track', 'amber') +
      fbox('agv-a-p-man', 'man', 'MANAGE', 'act &amp; respond', 'green') +
      I('agv-a-p-loop', 120, 350, 'Govern runs through all three; the loop never ends', { w: 300, cls: 'label agv-a-c hidden' }) +
      side('agv-a-p-side') +
      moral('agv-a-p-moral', 'Principles say what · frameworks say how · evidence shows it'),
    steps: [
      { line: ppAt('# Principles say WHAT', '# OECD AI Principles'), say: 'Most AI rules grow from shared <b>principles</b>. The <b>OECD AI Principles</b> are among the most widely adopted.', run: function (a) {
        a.text('agv-a-p-hd', 'OECD AI Principles · values');
        ppWires(a, false); ppLoop(a, false);
        a.text('agv-a-p-side', '<div class="hd">OECD AI Principles</div>' + kv('adopted', '2019') + kv('updated', '2024') +
          li('Agreed by OECD members and other countries; the G20 AI principles drew on them.') + note('Values, not procedures: they say what “good” means.'));
        tone(a, 'agv-a-p-side', 'blue');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-hd'].concat(PP_OI));
      }, wait: 3600 },
      { line: ppAt('1. Inclusive', '2. Human rights', '3. Transparency', '4. Robustness', '5. Accountability'), say: 'Five value principles: <b>well-being</b>, <b>rights and fairness</b>, <b>transparency</b>, <b>robustness and safety</b>, and <b>accountability</b>.', run: function (a) {
        a.text('agv-a-p-hd', 'OECD AI Principles · values');
        ppWires(a, false); ppLoop(a, false);
        a.text('agv-a-p-side', '<div class="hd">Good words — but…</div>' +
          li('“Be fair” does not tell an engineer what to test.') + li('“Be accountable” does not say who signs.') +
          note('The OECD also gives five recommendations to governments (research, skills, policy, cooperation).'));
        tone(a, 'agv-a-p-side', 'gray');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-hd'].concat(PP_OI));
        if (!a.instant) PP_OI.forEach(function (id, k) { a.later(k * 160, function () { a.flash(id); }); });
      }, wait: 3800 },
      { line: ppAt('- Turn each into a habit'), say: 'So translate each principle into a <b>habit you can check</b>: a test, a notice, a named owner.', run: function (a) {
        a.text('agv-a-p-hd', 'Principle → practice you can check');
        ppLoop(a, false);
        a.text('agv-a-p-side', '<div class="hd">The test</div>' + li('Could an auditor see <b>evidence</b> that it happened?') +
          li('“We value fairness” ✗', 'red') + li('“Results by group, every release” ✓', 'green'));
        tone(a, 'agv-a-p-side', 'green');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-hd'].concat(PP_OI, PP_PR));
        ppWires(a, false); a.later(200, function () { ppWires(a, true); });
      }, wait: 3800 },
      { line: ppAt('# NIST AI RMF', '- Four functions', 'GOVERN · MAP'), say: 'The <b>NIST AI Risk Management Framework</b> gives the “how”: four functions — <b>Govern, Map, Measure, Manage</b>.', run: function (a) {
        ppWires(a, false); ppFn(a, -1);
        a.text('agv-a-p-side', '<div class="hd">NIST AI RMF 1.0</div>' + kv('from', 'US NIST, 2023') + kv('status', 'voluntary') +
          li('Trustworthy AI: valid &amp; reliable, safe, secure &amp; resilient, accountable &amp; transparent, explainable, privacy-enhanced, fair.') +
          note('A Generative AI Profile (2024) adds risks specific to generative AI.'));
        tone(a, 'agv-a-p-side', 'purple');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-loop'].concat(PP_FN));
        ppLoop(a, false); a.later(300, function () { ppLoop(a, true); });
      }, wait: 4000 },
      { line: ppAt('GOVERN:', '# Example:', '- Tolerance'), say: '<b>Govern</b> first: Brightwell names an owner for its support chatbot and sets a <b>risk tolerance</b>: wrong refund promises under <b>' + PP_TOL + '%</b>.', run: function (a) {
        ppWires(a, false); ppLoop(a, true); ppFn(a, 0);
        a.text('agv-a-p-side', '<div class="hd">Govern · support chatbot</div>' + kv('owner', 'Ana, Head of Support') +
          kv('policy', 'AI policy v1') + kv('tolerance', 'wrong promises &lt; ' + PP_TOL + '%', 'green') + note('Decide what “good enough” means <b>before</b> testing.'));
        tone(a, 'agv-a-p-side', 'purple');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-loop'].concat(PP_FN));
      }, wait: 3800 },
      { line: ppAt('MAP:'), say: '<b>Map</b> the context: who uses it, what it can affect, and what could go wrong.', run: function (a) {
        ppWires(a, false); ppLoop(a, true); ppFn(a, 1);
        a.text('agv-a-p-side', '<div class="hd">Map · what could go wrong</div>' +
          li('Promises a refund the policy does not allow', 'red') + li('Customers share card numbers in chat', 'amber') +
          li('Weaker answers in less common languages', 'amber') + note('Users: customers. Affected: customers, support staff.'));
        tone(a, 'agv-a-p-side', 'blue');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-loop'].concat(PP_FN));
      }, wait: 3800 },
      { line: ppAt('MEASURE:', '- Test 500'), say: '<b>Measure</b>: ' + PP_N + ' test chats, <b>' + PP_BAD0 + '</b> wrong refund promises — <b>' + PP_R0.toFixed(1) + '%</b>, far above the ' + PP_TOL + '% tolerance.', run: function (a) {
        ppWires(a, false); ppLoop(a, true); ppFn(a, 2);
        a.text('agv-a-p-side', '<div class="hd">Measure · test set</div>' + kv('test chats', PP_N) + kv('wrong promises', PP_BAD0) +
          kv('rate', PP_R0.toFixed(1) + '% ✗', 'red') + kv('tolerance', '&lt; ' + PP_TOL + '%') + note('Not ready. The numbers decide, not a demo.'));
        tone(a, 'agv-a-p-side', 'red');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-loop'].concat(PP_FN));
      }, wait: 3800 },
      { line: ppAt('MANAGE:', '- Fix, then retest'), say: '<b>Manage</b>: answer refund questions only from the policy text, hand hard cases to a person, and retest: <b>' + PP_R1 + '%</b> ✓.', run: function (a) {
        ppWires(a, false); ppLoop(a, true); ppFn(a, 3);
        a.text('agv-a-p-side', '<div class="hd">Manage · fix and retest</div>' + li('Refund answers quote the policy') + li('“Talk to a person” for exceptions') +
          kv('wrong promises', PP_BAD1 + ' / ' + PP_N) + kv('rate', PP_R1 + '% ✓', 'green') + note('Owner signs off; launch with monitoring.'));
        tone(a, 'agv-a-p-side', 'green');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-loop'].concat(PP_FN));
      }, wait: 3800 },
      { line: ppAt('- Then monitor live', 'General education'), say: 'Live checks keep the loop going. In week 4 the rate jumps to <b>' + PP_LR[3] + '%</b> after a policy change — back to Map and Measure.', run: function (a) {
        ppWires(a, false); ppLoop(a, true); ppFn(a, -1);
        a.text('agv-a-p-side', '<div class="hd">Live sample · 200 chats/week</div>' +
          PP_LIVE.map(function (w, k) { return kv('week ' + (k + 1), PP_LR[k].toFixed(1) + '%' + (PP_LR[k] > PP_TOL ? ' ✗' : ''), PP_LR[k] > PP_TOL ? 'red' : ''); }).join('') +
          note('General education, not legal advice.'));
        tone(a, 'agv-a-p-side', 'amber');
        paint(a, PP_ALL, ['agv-a-p-side', 'agv-a-p-loop', 'agv-a-p-moral'].concat(PP_FN));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-governance': {
      facts: [
        ['What', 'the people, rules and checks that steer how an organisation chooses, builds and uses AI'],
        ['Three questions', 'who decides · by which rules · how do we know it works'],
        ['Outside rules (as of 2026)', 'binding laws (e.g. the EU AI Act), government guidelines (e.g. Japan’s AI Guidelines for Business), and standards (NIST AI RMF, ISO/IEC 42001)'],
        ['Proportionate', 'effort follows risk: deep reviews for decisions about jobs, money or rights; light checks for low-risk tools'],
        ['Note', 'general education, not legal advice; laws differ by country and change often']
      ],
      pitfalls: [
        'Counting only the AI you bought on purpose — AI also arrives inside office tools, plug-ins and expense claims.',
        'Making governance one team’s job: the business owner of each AI use must own its risks.',
        'A single heavy process for every tool, so people route around it.',
        'Writing principles and stopping there, with no checks or evidence.',
        'Waiting for the law to be final before doing anything.'
      ],
      uses: [
        'Starting an AI programme in a company that already uses many tools informally.',
        'Answering a customer’s or regulator’s question: “how do you control your AI?”',
        'Speeding up approval of new AI tools with a clear low-risk path.'
      ],
      interview: [
        { q: 'Your CEO asks: “Do we need AI governance if we only buy AI tools?” What do you say?', a: 'Yes. Buying a tool moves the build risk to the vendor, but <b>how you use it</b> — on customers, staff, data — is still your risk and often your legal duty as a deployer. Start small: an inventory, an owner per use, a risk review and a short policy.' },
        { q: 'How do you stop governance from slowing everything down?', a: 'Make it <b>proportionate</b>: a fast, pre-approved path for low-risk uses, a standard review for medium, and a deep review only for high-risk uses. Publish the path so teams know what to expect.' }
      ]
    },
    'risk-tiers': {
      facts: [
        ['Idea', 'rules attach to the use of AI and grow with possible harm'],
        ['EU AI Act levels', 'prohibited practices · high risk · limited risk (transparency) · minimal risk; plus separate duties for general-purpose AI models'],
        ['High-risk examples', 'hiring and worker management, credit scoring, education, access to essential services, safety parts of regulated products'],
        ['High-risk duties', 'risk management, data governance, technical documentation, logging, human oversight, accuracy/robustness/security, conformity assessment'],
        ['Roles', 'provider (builds or places on the market) vs deployer (uses it); duties differ'],
        ['Timing (as of 2026)', 'entered into force in 2024 and applies in stages; check the current dates, as some high-risk dates have been subject to proposed changes'],
        ['Note', 'general education, not legal advice; read the official text or ask counsel for specifics']
      ],
      pitfalls: [
        'Classifying the model instead of the use — the same model can be minimal risk in one job and high risk in another.',
        'Assuming a law does not apply because the company is outside the EU; it can apply when systems are used in the EU.',
        'Thinking “minimal risk” means “no rules”: privacy, consumer and equality laws still apply.',
        'Not re-checking the tier when a team finds a new use for an existing tool.',
        'Quoting exact deadlines from memory instead of checking the current official timeline.'
      ],
      uses: [
        'Triage of a company’s AI inventory into review levels.',
        'Deciding early in a project whether a feature will need high-risk evidence.',
        'Vendor talks: asking a provider for the documents a deployer needs.'
      ],
      interview: [
        { q: 'A team wants to reuse the support chatbot’s model to screen job applicants. What do you do?', a: 'Treat it as a <b>new use</b> and run a new risk review: screening applicants is a high-risk area, so it needs much stronger evidence — bias testing, documentation, human oversight, logs — before launch, plus a check of your role (provider or deployer).' },
        { q: 'What is the difference between a provider and a deployer?', a: 'The <b>provider</b> develops the system (or places it on the market under its name) and carries most high-risk duties; the <b>deployer</b> uses it in its own operations and must use it as instructed, keep human oversight, monitor it and inform affected people where required.' }
      ]
    },
    'principles-practice': {
      facts: [
        ['OECD AI Principles', 'adopted 2019, updated 2024: inclusive growth and well-being; human rights, democratic values, fairness and privacy; transparency and explainability; robustness, security and safety; accountability'],
        ['NIST AI RMF 1.0', 'US NIST, January 2023, voluntary; four functions: Govern, Map, Measure, Manage'],
        ['Trustworthy AI (NIST)', 'valid and reliable; safe; secure and resilient; accountable and transparent; explainable and interpretable; privacy-enhanced; fair with harmful bias managed'],
        ['Generative AI', 'NIST published a Generative AI Profile in 2024 that applies the RMF to generative AI risks'],
        ['Key move', 'set a risk tolerance before testing, then let measured evidence decide'],
        ['Note', 'general education, not legal advice']
      ],
      pitfalls: [
        'Copying principles into a policy without saying what anyone must do.',
        'Testing first and deciding the pass mark afterwards.',
        'Treating the four functions as a one-off checklist instead of a loop.',
        'Measuring only average quality, hiding weak groups or languages.',
        'No owner, so nobody acts when live monitoring goes red.'
      ],
      uses: [
        'Writing a company AI policy that maps each principle to a control.',
        'Structuring a launch review for an AI feature.',
        'Explaining your approach to customers and auditors in a shared language.'
      ],
      interview: [
        { q: 'How would you turn “fairness” into something engineers can do?', a: 'Define the affected groups, pick a metric (e.g. error rate or approval rate by group), set a tolerance for the gap, test every release, and name who decides when the gap is too big. That is evidence, not a slogan.' },
        { q: 'Explain the NIST AI RMF in one minute.', a: 'Four functions. <b>Govern</b>: roles, policy, risk tolerance, culture — it runs through everything. <b>Map</b>: understand the context and what could go wrong. <b>Measure</b>: test and track those risks. <b>Manage</b>: fix, decide, monitor and respond — then loop.' }
      ]
    }
  });
})();
