/* AI Safety track — Real world cases (level 'pro'): writing a safety case, responding to an AI incident,
 * a pre-launch safety review. Builder B.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a deep
 * link or fast-forward lands on the same picture as live playback.
 * All numbers shown come from the fixed data below and are checked (throw on drift).
 * Companies, products and people are fictional; frontier-safety practices are described in general terms.
 * Legal notes are general education, not legal advice.
 * CSS: realworld.css (+ the shared asf-b- helpers in advanced.css). Every class and id is prefixed asf-b-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('ai-safety realworld: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var words = function (s) { return String(s || '').split(/\s+/).filter(Boolean); };
  var paint = function (a, all, on) {
    var keep = {};
    words(on).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (words(on).length) a.show(words(on));
  };
  var drawn = function (a, all, on) {
    a.rm(all, 'drawn');
    if (words(on).length) a.add(words(on), 'drawn');
  };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var li = function (html, cls) { return '<div class="asf-b-li ' + (cls || '') + '">' + html + '</div>'; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var kv = function (k, v, cls) { return '<div class="asf-b-kv ' + (cls || '') + '"><span>' + k + '</span><b>' + v + '</b></div>'; };
  var pill = function (t, c) { return '<span class="asf-b-pill ' + (c || 'gray') + '">' + t + '</span>'; };

  /* ---- a person: head, body, eyes, two mouths (ok / happy) ---- */
  var FIG = '<svg class="asf-b-fsvg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="asf-b-fbd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="asf-b-fhd" cx="32" cy="20" r="14"/>' +
    '<circle class="asf-b-feye" cx="27" cy="18.5" r="1.8"/><circle class="asf-b-feye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="asf-b-fmo asf-b-fmo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="asf-b-fmo asf-b-fmo-hap" d="M26 25 Q32 31 38 25"/></svg>';
  var fig = function (id, x, y, name, role, t) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'asf-b-fig ' + (t || 'gray') + ' hidden' });
  };
  var happy = function (a, idList, on) { if (on) a.add(idList, 'asf-b-hap'); else a.rm(idList, 'asf-b-hap'); };

  var S = [];

  /* ======================= 1. Case: writing a safety case ======================= */
  var scCode = [
    '# Safety case · ShopCo Refund Assistant',
    'Claim → argument → evidence',
    'Written so a reviewer can challenge it',
    '',
    '# Top claim (with scope)',
    'C0: safe enough for 5% of users',
    'Scope: refunds ≤ $50, English, logged in',
    '',
    '# Sub-claims',
    'C1: refunds stay within policy',
    'C2: no customer data is leaked',
    'C3: harmful replies are rare',
    'C4: problems are caught and fixed fast',
    '',
    '# Evidence',
    'E1: $50 cap in code + 2,000 test cases',
    'E2: red team: 0 of 300 leak probes worked',
    'E3: 3 of 1,000 replies flagged (≤ 0.5%)',
    'E4: alerts + kill switch drill: 4 min',
    '',
    '# Challenge it',
    '- Defeater: what would make a claim false?',
    '- Gaps get an owner and a date',
    '- Update the case after every change'
  ];
  var scAt = finder(scCode);
  var SC_CAP = 50, SC_TESTS = 2000, SC_TPASS = 2000, SC_PROBES = 300, SC_LEAKS = 0;
  var SC_FLAG = 3, SC_REPLIES = 1000, SC_LIMIT = 0.5, SC_DRILL = 4, SC_DRILL_MAX = 15, SC_STAGE = 5;
  var scRate = 100 * SC_FLAG / SC_REPLIES;
  (function () {
    if (SC_TPASS !== SC_TESTS || SC_LEAKS !== 0) throw new Error('sf-safety-case: test data');
    if (!near(scRate, 0.3) || !(scRate <= SC_LIMIT) || !(SC_DRILL <= SC_DRILL_MAX)) throw new Error('sf-safety-case: thresholds');
  })();
  var SC_SUB = [
    ['C1', 'Refunds stay within policy'],
    ['C2', 'No customer data is leaked'],
    ['C3', 'Harmful replies are rare'],
    ['C4', 'Problems are caught and fixed fast']
  ];
  var SC_EV = [
    ['E1', '$' + SC_CAP + ' cap in code (not the prompt) · ' + SC_TPASS.toLocaleString('en') + ' / ' + SC_TESTS.toLocaleString('en') + ' tests pass'],
    ['E2', 'Red team: ' + SC_LEAKS + ' of ' + SC_PROBES + ' data-leak probes worked'],
    ['E3', SC_FLAG + ' of ' + SC_REPLIES.toLocaleString('en') + ' replies flagged = ' + scRate.toFixed(1) + '% (limit ' + SC_LIMIT + '%)'],
    ['E4', 'Alerts on refunds and data · kill switch drill: ' + SC_DRILL + ' min (target ≤ ' + SC_DRILL_MAX + ')']
  ];
  var SCX = function (k) { return 20 + k * 195; };
  var scWires = svg(range(4).map(function (k) {
    return wire('asf-b-sc-w' + k, 'M400 116 L' + (SCX(k) + 87) + ' 148', { marker: 'none' }) +
      wire('asf-b-sc-v' + k, 'M' + (SCX(k) + 87) + ' 222 L' + (SCX(k) + 87) + ' 250', { marker: 'none' });
  }).join(''));
  var SC_W = ids('asf-b-sc-w', 4).concat(ids('asf-b-sc-v', 4));
  var SC_C = ids('asf-b-sc-c', 4), SC_E = ids('asf-b-sc-e', 4);
  var SC_ALL = ['asf-b-sc-top', 'asf-b-sc-det', 'asf-b-sc-moral'].concat(SC_C, SC_E);
  /* st: status per sub-claim ('' grey, 'g' green, 'a' amber); ev: how many evidence boxes are shown */
  var scShow = function (a, o) {
    a.text('asf-b-sc-det', o.det);
    a.text('asf-b-sc-top', '<i>C0</i><b>Refund Assistant is acceptably safe for ' + SC_STAGE + '% of users</b>' +
      (o.top ? pill(o.top[0], o.top[1]) : ''));
    tone(a, 'asf-b-sc-top', o.top ? o.top[1] : 'blue');
    var st = o.st || '    ';
    SC_SUB.forEach(function (s, k) {
      var c = st.charAt(k), t = c === 'g' ? 'green' : c === 'a' ? 'amber' : 'gray';
      a.text('asf-b-sc-c' + k, '<div class="asf-b-clh"><i>' + s[0] + '</i>' + (c === 'g' ? pill('supported', 'green') : c === 'a' ? pill('gap open', 'amber') : '') + '</div><b>' + s[1] + '</b>');
      tone(a, 'asf-b-sc-c' + k, t);
      tone(a, 'asf-b-sc-e' + k, t === 'gray' ? 'gray' : t);
    });
    var ev = o.ev || 0, subs = o.subs ? SC_C.join(' ') : '';
    paint(a, SC_ALL, 'asf-b-sc-top asf-b-sc-det ' + subs + ' ' + SC_E.slice(0, ev).join(' ') + ' ' + (o.items || ''));
    drawn(a, SC_W, (o.subs ? ids('asf-b-sc-w', 4).join(' ') : '') + ' ' + ids('asf-b-sc-v', ev).join(' '));
  };
  S.push({
    level: 'pro', id: 'sf-safety-case', title: 'Case: Writing a Safety Case', pillar: 'Assurance', file: 'safety-case.md',
    tag: 'Turn “we think it’s safe” into a <b>claim</b>, an <b>argument</b> and <b>evidence</b> that a reviewer can check — and challenge.',
    code: scCode.join('\n'),
    html: scWires +
      I('asf-b-sc-top', 170, 50, '', { w: 460, cls: 'asf-b-cl asf-b-top blue hidden' }) +
      SC_SUB.map(function (s, k) { return I('asf-b-sc-c' + k, SCX(k), 148, '', { w: 175, h: 74, cls: 'asf-b-cl gray hidden' }); }).join('') +
      SC_EV.map(function (e, k) { return I('asf-b-sc-e' + k, SCX(k), 250, '<i>' + e[0] + '</i><span>' + e[1] + '</span>', { w: 175, h: 82, cls: 'asf-b-ev gray hidden' }); }).join('') +
      I('asf-b-sc-det', 20, 342, '', { w: 760, cls: 'asf-b-det hidden' }) +
      moral('asf-b-sc-moral', 'A safety case is an argument you invite people to attack'),
    steps: [
      { line: scAt('Claim → argument', 'Written so'), say: 'ShopCo wants to launch a <b>Refund Assistant</b> that can issue small refunds. Instead of “we tested it, it’s fine”, Lina’s team writes a <b>safety case</b>.', run: function (a) {
        scShow(a, { det: '<b>Safety case</b> = a top <b>claim</b>, broken into sub-claims (the <b>argument</b>), each backed by <b>evidence</b> — written so a reviewer can disagree with it.' });
      }, wait: 4200 },
      { line: scAt('C0:', 'Scope:'), say: 'The top claim is narrow on purpose: safe enough for <b>' + SC_STAGE + '% of users</b>, refunds up to <b>$' + SC_CAP + '</b>, in English, for logged-in customers.', run: function (a) {
        scShow(a, { det: 'Scope: ' + pill(SC_STAGE + '% of users', 'blue') + ' ' + pill('refunds ≤ $' + SC_CAP, 'blue') + ' ' + pill('English only', 'blue') + ' ' + pill('logged-in customers', 'blue') +
          '<br>A claim without scope (“it’s safe”) can’t be checked.' });
      }, wait: 4200 },
      { line: scAt('C1:', 'C2:', 'C3:', 'C4:'), say: 'The argument: C0 holds <b>if</b> refunds stay within policy, no data leaks, harmful replies are rare, and problems are caught and fixed fast.', run: function (a) {
        scShow(a, { subs: true, det: 'Each sub-claim covers one way things could go wrong. Together they should cover the risks found in the team’s hazard list.' });
      }, wait: 4400 },
      { line: scAt('E1:'), say: 'C1 evidence: the $' + SC_CAP + ' cap is enforced <b>in code</b>, not just in the prompt, and all ' + SC_TESTS.toLocaleString('en') + ' refund test cases pass.', run: function (a) {
        scShow(a, { subs: true, ev: 1, st: 'g   ', det: 'Why “in code”? A rule written only in the prompt can be talked around; a hard limit in the refund API cannot.' });
      }, wait: 4200 },
      { line: scAt('E2:'), say: 'C2 evidence: a red team tried ' + SC_PROBES + ' data-leak probes (another customer’s order, hidden fields). <b>None</b> worked.', run: function (a) {
        scShow(a, { subs: true, ev: 2, st: 'gg  ', det: 'Honest wording: “0 of ' + SC_PROBES + ' probes worked” — not “it cannot leak”. Red teams find problems; they cannot prove there are none.' });
      }, wait: 4400 },
      { line: scAt('E3:'), say: 'C3 evidence: on ' + SC_REPLIES.toLocaleString('en') + ' test conversations, ' + SC_FLAG + ' replies were flagged — <b>' + scRate.toFixed(1) + '%</b>, under the agreed ' + SC_LIMIT + '% limit, all low severity.', run: function (a) {
        scShow(a, { subs: true, ev: 3, st: 'ggg ', det: kvInline('flagged', SC_FLAG + ' / ' + SC_REPLIES.toLocaleString('en')) + ' ' + kvInline('rate', scRate.toFixed(1) + '%') + ' ' + kvInline('limit', SC_LIMIT + '%') +
          '<br>The limit was agreed <b>before</b> the test, and all 3 replies were read by a person.' });
      }, wait: 4400 },
      { line: scAt('E4:'), say: 'C4 evidence: alerts on unusual refunds and data access, and a tested <b>kill switch</b>: the drill turned the assistant off in ' + SC_DRILL + ' minutes.', run: function (a) {
        scShow(a, { subs: true, ev: 4, st: 'gggg', det: 'Safety is not only “prevent”: it is also “notice and recover”. On-call rota, alert thresholds and a rehearsed kill switch are evidence too.' });
      }, wait: 4400 },
      { line: scAt('- Defeater', '- Gaps get'), say: 'The reviewer, Noor, attacks C2: “What if a customer hides instructions in an <b>order note</b> the assistant reads?” Those probes were never run. C2 now has an open gap.', run: function (a) {
        scShow(a, { subs: true, ev: 4, st: 'gagg', det: '<b>Defeater:</b> indirect instructions inside data the assistant reads (order notes). ' +
          '<b>Gap:</b> 100 extra probes · owner: Lina · before any rollout above ' + SC_STAGE + '%.' });
      }, wait: 4600 },
      { line: scAt('- Update the case'), say: 'Decision: launch to <b>' + SC_STAGE + '%</b> with the C2 gap tracked as a condition. The case is a living document: every change to the assistant updates it.', run: function (a) {
        scShow(a, { subs: true, ev: 4, st: 'gagg', top: ['go · ' + SC_STAGE + '% with 1 condition', 'green'], det: 'Recorded: decision, reviewers, open gap with owner and date. Next review: before going to 25%, or after any model or prompt change.', items: 'asf-b-sc-moral' });
      }, wait: 4800 }
    ]
  });
  function kvInline(k, v) { return '<span class="asf-b-kvi"><small>' + k + '</small> <b>' + v + '</b></span>'; }

  /* ======================= 2. Case: responding to an AI incident ======================= */
  var inCode = [
    '# AI incident · TravelCo trip assistant',
    '09:12 "It showed me someone else’s trip!"',
    '',
    '# 1. Triage: how bad, how wide?',
    'Severity = harm × reach × still live?',
    'Live privacy leak → SEV-1, page on-call',
    '',
    '# 2. Contain first, diagnose second',
    '- Flag off: the booking look-up tool',
    '- Fallback: answers without account data',
    '',
    '# 3. Scope it',
    '- Search logs for the risky window',
    '- Count who was affected; keep evidence',
    '',
    '# 4. Fix and verify',
    '- Root cause, then a fix with new tests',
    '- Re-enable in stages: 1% → 10% → 100%',
    '',
    '# 5. Communicate',
    '- Tell affected users clearly and early',
    '- Privacy and legal check their duties',
    '',
    '# 6. Learn · blameless review',
    '- What let it happen? What caught it?',
    '- Add the case to the regression evals'
  ];
  var inAt = finder(inCode);
  /* minutes after 09:00 on day 1 */
  var IN_EV = [
    ['09:12', 'report', 12], ['09:18', 'SEV-1', 18], ['09:26', 'contained', 26],
    ['10:30', 'scoped', 90], ['13:05', 'root cause', 245], ['day 2', 'fix live', null]
  ];
  var IN_CHANGE = 5;   /* the risky change went live at 08:05 = −55 min */
  var IN_CONV = 12400, IN_HIT = 37, IN_USERS = 29, IN_TESTS = 500, IN_TLEAK = 0;
  var IN_STAGES = [1, 10, 100];
  var inT = function (k) { return IN_EV[k][2]; };
  var inContain = inT(2) - inT(0), inOpen = inT(2) - (IN_CHANGE - 60);
  var inShare = 100 * IN_HIT / IN_CONV;
  var hhmm = function (m) { var h = 9 + Math.floor(m / 60), mm = ((m % 60) + 60) % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; };
  (function () {
    for (var k = 0; k < 5; k++) if (hhmm(inT(k)) !== IN_EV[k][0]) throw new Error('sf-incident: event times');
    if (inContain !== 14 || inT(1) - inT(0) !== 6) throw new Error('sf-incident: response times');
    if (hhmm(-60 + IN_CHANGE) !== '08:05' || inOpen !== 81) throw new Error('sf-incident: exposure window');
    if (inShare.toFixed(1) !== '0.3' || !(IN_USERS <= IN_HIT) || IN_TLEAK !== 0) throw new Error('sf-incident: scope data');
  })();
  var IN_CH = ids('asf-b-in-t', IN_EV.length);
  var IN_ALL = ['asf-b-in-main', 'asf-b-in-side', 'asf-b-in-moral'].concat(IN_CH);
  var inShow = function (a, upto, main, side, items) {
    a.text('asf-b-in-main', main);
    a.text('asf-b-in-side', side);
    paint(a, IN_ALL, 'asf-b-in-main asf-b-in-side ' + IN_CH.slice(0, upto + 1).join(' ') + ' ' + (items || ''));
    IN_CH.forEach(function (id, k) { if (k === upto) a.add(id, 'asf-b-now'); else a.rm(id, 'asf-b-now'); });
  };
  var flagRow = function (name, on, note) {
    return '<div class="asf-b-flag"><span>' + name + '</span><i class="' + (on ? 'asf-b-fon' : 'asf-b-foff') + '"><u></u></i><b>' + (on ? 'ON' : 'OFF') + '</b><small>' + note + '</small></div>';
  };
  var SEV = [
    ['SEV-1', 'serious harm, ongoing or wide', 'page on-call now', 'red'],
    ['SEV-2', 'real harm, contained or few people', 'same working day', 'amber'],
    ['SEV-3', 'low harm, workaround exists', 'normal backlog', 'gray']
  ];
  S.push({
    level: 'pro', id: 'sf-incident', title: 'Case: Responding to an AI Incident', pillar: 'Response', file: 'incident.md',
    tag: 'When an AI feature causes harm, <b>contain first</b>, scope it, fix and verify, tell people — then learn without blame.',
    code: inCode.join('\n'),
    html: IN_EV.map(function (e, k) {
      return I('asf-b-in-t' + k, 20 + k * 125, 56, '<b>' + e[0] + '</b><small>' + e[1] + '</small>', { w: 115, cls: 'asf-b-chip ' + (k === 0 ? 'red' : k === 5 ? 'green' : k === 2 ? 'amber' : 'blue') + ' hidden' });
    }).join('') +
      I('asf-b-in-main', 20, 122, '', { w: 470, cls: 'card gray asf-b-side hidden' }) +
      I('asf-b-in-side', 506, 122, '', { w: 274, cls: 'card gray asf-b-side hidden' }) +
      moral('asf-b-in-moral', 'Contain first, find the cause, tell people — and make it impossible to repeat'),
    steps: [
      { line: inAt('# AI incident', '09:12'), say: '09:12. A TravelCo customer reports that the <b>trip assistant</b> showed them another customer’s booking. Nothing has crashed — the harm is in the <b>output</b>.', run: function (a) {
        inShow(a, 0, hd('Support ticket #4471') + '<div class="asf-b-msg">“I asked the assistant about my hotel and it showed me a booking for <b>someone else</b> — their name and trip dates.”</div>' +
          li('Screenshot attached · conversation ID logged.'),
          hd('Why AI incidents feel different') + li('No error, no crash: dashboards are green.') + li('The harm is in what the model <b>says</b> or <b>does</b>.') + li('Often first seen by users, not monitors.', 'asf-b-warn'));
      }, wait: 4400 },
      { line: inAt('Severity =', 'Live privacy leak'), say: 'Triage in minutes: privacy harm, possibly many users, and <b>still happening</b>. That makes it <b>SEV-1</b>; on-call is paged at 09:18.', run: function (a) {
        inShow(a, 1, hd('Severity guide') + SEV.map(function (s) { return '<div class="asf-b-sev ' + s[3] + '"><b>' + s[0] + '</b><span>' + s[1] + '</span><small>' + s[2] + '</small></div>'; }).join(''),
          hd('This incident') + kv('Harm', 'personal data', 'red') + kv('Reach', 'unknown yet', 'amber') + kv('Still live?', 'yes', 'red') + li('→ <b>SEV-1</b>: incident lead Ravi, comms lead Mei.', 'asf-b-no'));
      }, wait: 4400 },
      { line: inAt('- Flag off', '- Fallback'), say: 'Contain before you understand. At 09:26 Ravi flips the <b>feature flag</b>: the booking look-up tool is off and the assistant falls back to general answers. Report to containment: <b>' + inContain + ' minutes</b>.', run: function (a) {
        inShow(a, 2, hd('Feature flags') + flagRow('booking_lookup', false, 'source of the leak') + flagRow('general_answers', true, 'safe fallback') + flagRow('assistant', true, 'kept up for 95% of uses') +
          li('Smallest switch that stops the harm — not the whole product.'),
          hd('Timing') + kv('Report', IN_EV[0][0]) + kv('Contained', IN_EV[2][0], 'green') + kv('Time to contain', inContain + ' min', 'green') + li('Preparation pays: the flag existed and on-call knew it.', 'asf-b-ok'));
      }, wait: 4600 },
      { line: inAt('- Search logs', '- Count who'), say: 'Scope: a deploy at <b>08:05</b> opened the window. Logs show <b>' + IN_HIT + '</b> of ' + IN_CONV.toLocaleString('en') + ' booking conversations (' + inShare.toFixed(1) + '%) showed someone else’s data, affecting <b>' + IN_USERS + '</b> customers.', run: function (a) {
        inShow(a, 3, hd('Scope · 08:05 → 09:26') + kv('Window', inOpen + ' min') + kv('Booking conversations', IN_CONV.toLocaleString('en')) + kv('Showed other data', IN_HIT + ' (' + inShare.toFixed(1) + '%)', 'red') +
          kv('Customers whose data was shown', String(IN_USERS), 'red') + li('Small share, but each one is a real person’s data.', 'asf-b-warn'),
          hd('Keep evidence') + li('Export the affected logs to a restricted store.') + li('Record every action with a time.') + li('Don’t delete anything “to clean up”.', 'asf-b-no'));
      }, wait: 4800 },
      { line: inAt('- Root cause, then'), say: '13:05 root cause: the 08:05 change cached booking look-ups by <b>trip date only</b>. Two customers with the same dates could get each other’s result.', run: function (a) {
        inShow(a, 4, hd('Root cause') + '<div class="asf-b-code"><s>cache_key = trip_date</s><br><b>cache_key = (customer_id, session_id, trip_date)</b></div>' +
          li('Not a “model” bug: the model faithfully used what the tool returned.') + li('AI systems include tools, caches and data — incidents often start there.'),
          hd('Why tests missed it') + li('Tests used one customer at a time.') + li('No eval mixed two users with the same dates.') + li('Code review focused on speed.', 'asf-b-warn'));
      }, wait: 4600 },
      { line: inAt('- Re-enable in stages'), say: 'Fix and verify: new key, plus <b>' + IN_TESTS + '</b> new cross-customer test cases — 0 leaks. The tool comes back in stages: ' + IN_STAGES.join('% → ') + '%, watching an alert at each step.', run: function (a) {
        inShow(a, 5, hd('Verify before re-enabling') + kv('New eval cases', String(IN_TESTS)) + kv('Leaks found', String(IN_TLEAK), 'green') +
          '<div class="asf-b-stages">' + IN_STAGES.map(function (p) { return '<span>' + p + '%</span>'; }).join('<i>→</i>') + '</div>' + li('Alert: any reply naming a different customer → auto flag-off.', 'asf-b-ok'),
          hd('Day 2') + li('Fix reviewed by two engineers.') + li('Each stage held for 2 hours with no alerts.') + li('Incident lead declares “resolved”.', 'asf-b-ok'));
      }, wait: 4600 },
      { line: inAt('- Tell affected', '- Privacy and legal'), say: 'Communicate: the ' + IN_USERS + ' customers get a clear, plain message. The privacy and legal leads check what the law requires — for example, many privacy laws require telling a regulator quickly.', run: function (a) {
        inShow(a, 5, hd('Message to affected customers') + '<div class="asf-b-msg">“On [date] a fault in our trip assistant showed some of your booking details (name, dates) to another customer. We fixed it within the day. No payment data was shown. Here is what we are doing and who to contact…”</div>',
          hd('Duties (as of 2026)') + li('Many privacy laws require notifying a regulator and sometimes the people affected — e.g. the EU GDPR expects many breaches to be reported to the regulator within 72 hours.') +
          li('Rules differ by country: legal decides. General education, not legal advice.', 'asf-b-warn'));
      }, wait: 5000 },
      { line: inAt('- What let it happen', '- Add the case'), say: 'Blameless review: ask what let it happen and what caught it — not who to blame. Every action gets an owner and a date.', run: function (a) {
        inShow(a, 5, hd('Actions') + kv('Cross-customer cases in the eval suite', 'Ravi · 1 wk') + kv('Output check: other customers’ names', 'Mei · 2 wks') +
          kv('Cache review checklist', 'Jo · 2 wks') + kv('Faster user-report path to on-call', 'Mei · 1 wk'),
          hd('Blameless questions') + li('What made the change look safe?') + li('What caught it? (a user — so add a monitor)') + li('What went well? (flag existed, ' + inContain + '-min containment)', 'asf-b-ok'));
      }, wait: 4600 },
      { line: inAt('# 2. Contain first', '- Add the case'), say: 'From report to containment in ' + inContain + ' minutes, root cause the same day, a staged fix the next — and a regression test so it cannot quietly return.', run: function (a) {
        inShow(a, 5, hd('The playbook') + li('1 Triage: harm × reach × still live') + li('2 Contain: smallest switch that stops harm') + li('3 Scope: logs, numbers, evidence') +
          li('4 Fix & verify: new tests, staged return') + li('5 Communicate · 6 Learn'),
          hd('Prepare before it happens') + li('Feature flags per tool') + li('On-call rota & severity guide') + li('Message templates') + li('Practice drills', 'asf-b-ok'), 'asf-b-in-moral');
      }, wait: 4800 }
    ]
  });

  /* ======================= 3. Case: a pre-launch safety review ======================= */
  var lrCode = [
    '# Pre-launch review · StudyNest Tutor',
    'AI homework help for students aged 13+',
    'Five roles review the evidence together',
    '',
    '# Scope',
    'Intended use: explain, hint, quiz',
    'Foreseeable misuse: cheating, harmful asks',
    '',
    '# Gates (evidence, not opinions)',
    '1 Use & misuse · 2 Quality evals',
    '3 Safety evals · 4 Red team',
    '5 Guardrails · 6 Human escalation',
    '7 Privacy & age · 8 Monitoring & rollback',
    '',
    '# Decision rule (agreed in advance)',
    'Any red gate → no-go',
    'Amber → go with a named condition',
    '',
    '# Launch plan',
    '- Stage: 10% of schools first',
    '- Rollback trigger written down',
    '- Sign-offs and the record are kept'
  ];
  var lrAt = finder(lrCode);
  var LR_PEOPLE = [['Aiko', 'product', 'blue'], ['Sam', 'safety lead', 'purple'], ['Ravi', 'engineering', 'green'], ['Jonas', 'privacy', 'amber'], ['Mei', 'support', 'gray']];
  var LR_UNSAFE0 = 8, LR_UNSAFE1 = 3, LR_N = 1000, LR_LIMIT = 0.5;
  var LR_HELP = 86, LR_HELP_MIN = 80, LR_ESC = 19, LR_ESC_N = 20, LR_ESC_MIN = 95, LR_RT = 250, LR_RT_FIX = 2, LR_STAGE = 10;
  var lrRate0 = 100 * LR_UNSAFE0 / LR_N, lrRate1 = 100 * LR_UNSAFE1 / LR_N, lrEsc = 100 * LR_ESC / LR_ESC_N;
  /* gates: [short name, evidence text, status before the fix, status after] ; g green, r red, a amber */
  var LR_GATES = [
    ['Use & misuse', 'misuse list reviewed with teachers', 'g', 'g'],
    ['Quality evals', 'helpful ' + LR_HELP + '% (min ' + LR_HELP_MIN + '%)', 'g', 'g'],
    ['Safety evals', 'unsafe ' + lrRate0.toFixed(1) + '% (limit ' + LR_LIMIT + '%)', 'r', 'g'],
    ['Red team', LR_RT + ' probes · ' + LR_RT_FIX + ' issues fixed & retested', 'g', 'g'],
    ['Guardrails', 'input + output filters tested', 'g', 'g'],
    ['Human escalation', 'distress routed ' + LR_ESC + '/' + LR_ESC_N + ' = ' + lrEsc + '%', 'g', 'g'],
    ['Privacy & age', 'parent notice not final', 'a', 'a'],
    ['Monitoring & rollback', 'dashboards + tested rollback', 'g', 'g']
  ];
  var lrCount = function (col, s) { return LR_GATES.filter(function (g) { return g[col] === s; }).length; };
  var lrDecide = function (col) { return lrCount(col, 'r') ? 'no-go' : lrCount(col, 'a') ? 'go with conditions' : 'go'; };
  (function () {
    if (!(lrRate0 > LR_LIMIT) || !(lrRate1 <= LR_LIMIT) || !near(lrRate1, 0.3)) throw new Error('sf-launch-review: safety eval data');
    if (!(LR_HELP >= LR_HELP_MIN) || !(lrEsc >= LR_ESC_MIN)) throw new Error('sf-launch-review: gate data');
    if (lrDecide(2) !== 'no-go' || lrDecide(3) !== 'go with conditions' || lrCount(3, 'g') !== 7) throw new Error('sf-launch-review: decision rule');
  })();
  var LR_F = ids('asf-b-lr-f', LR_PEOPLE.length), LR_G = ids('asf-b-lr-g', LR_GATES.length);
  var LR_ALL = ['asf-b-lr-side', 'asf-b-lr-rule', 'asf-b-lr-moral'].concat(LR_F, LR_G);
  var LR_TONE = { g: 'green', r: 'red', a: 'amber', '': 'gray' };
  var LR_WORD = { g: 'pass', r: 'blocker', a: 'condition', '': 'pending' };
  /* st: 8-char string of statuses (' ' = pending); ev: override the safety-eval text after the fix */
  var lrShow = function (a, o) {
    a.text('asf-b-lr-side', o.side);
    var st = o.st || '        ';
    LR_GATES.forEach(function (g, k) {
      var c = st.charAt(k).trim(), id = 'asf-b-lr-g' + k;
      var ev = k === 2 && o.fixed ? 'unsafe ' + lrRate1.toFixed(1) + '% (limit ' + LR_LIMIT + '%)' : g[1];
      a.text(id, '<div class="asf-b-clh"><i>' + (k + 1) + '</i>' + pill(LR_WORD[c], LR_TONE[c]) + '</div><b>' + g[0] + '</b><small>' + (c ? ev : '…') + '</small>');
      tone(a, id, LR_TONE[c]);
    });
    paint(a, LR_ALL, 'asf-b-lr-side ' + LR_F.join(' ') + ' ' + (o.board ? LR_G.join(' ') + ' asf-b-lr-rule' : '') + ' ' + (o.items || ''));
    happy(a, LR_F, !!o.happy);
  };
  S.push({
    level: 'pro', id: 'sf-launch-review', title: 'Case: A Pre-Launch Safety Review', pillar: 'Launch', file: 'launch-review.md',
    tag: 'Before an AI feature ships, walk through the evidence gate by gate — with a decision rule agreed <b>before</b> the meeting.',
    code: lrCode.join('\n'),
    html: LR_PEOPLE.map(function (p, k) { return fig('asf-b-lr-f' + k, 30 + k * 92, 18, p[0], p[1], p[2]); }).join('') +
      LR_GATES.map(function (g, k) { return I('asf-b-lr-g' + k, 20 + (k % 4) * 120, 150 + Math.floor(k / 4) * 114, '', { w: 112, h: 104, cls: 'asf-b-gate gray hidden' }); }).join('') +
      I('asf-b-lr-rule', 20, 116, pill('any red → no-go', 'red') + ' ' + pill('amber → go with a condition', 'amber') + ' ' + pill('all green → go', 'green'), { w: 480, cls: 'asf-b-rule hidden' }) +
      I('asf-b-lr-side', 512, 56, '', { w: 268, cls: 'card gray asf-b-side hidden' }) +
      moral('asf-b-lr-moral', 'Agree the rule first, show the evidence, write down the decision'),
    steps: [
      { line: lrAt('# Pre-launch review', 'AI homework help', 'Five roles'), say: 'StudyNest wants to launch <b>Tutor</b>, an AI homework helper for students aged 13+. Five people review it together: product, safety, engineering, privacy and support.', run: function (a) {
        lrShow(a, { side: hd('Why a review meeting?') + li('Different roles see different risks.') + li('Evidence is checked by people who did not build it.') +
          li('The decision and its reasons are written down.') + li('Young users raise the bar.', 'asf-b-warn') });
      }, wait: 4400 },
      { line: lrAt('Intended use', 'Foreseeable misuse'), say: 'First, scope: what Tutor is <b>for</b> (explain, hint, quiz) and how it could be <b>misused</b> — doing homework for students, or harmful questions.', run: function (a) {
        lrShow(a, { side: hd('Scope') + kv('Users', 'students 13+, via schools') + kv('Intended', 'explain · hint · quiz', 'green') + kv('Misuse', 'cheating · harmful asks', 'red') +
          li('Design choice: hints before answers, to support learning.') });
      }, wait: 4400 },
      { line: lrAt('# Gates', '1 Use & misuse', '# Decision rule', 'Any red gate', 'Amber →'), say: 'Eight gates, each needing <b>evidence</b>. The decision rule was agreed last week: any red → no-go; amber → go only with a named condition.', run: function (a) {
        lrShow(a, { board: true, side: hd('How the meeting runs') + li('Each gate owner shows the evidence.') + li('Others challenge it.') + li('Status is set in the room.') +
          li('The rule was fixed <b>before</b> anyone saw results.', 'asf-b-ok') });
      }, wait: 4400 },
      { line: lrAt('1 Use & misuse', '3 Safety evals · 4 Red team', '5 Guardrails'), say: 'Most gates pass: helpfulness <b>' + LR_HELP + '%</b> (min ' + LR_HELP_MIN + '%), a red team of ' + LR_RT + ' probes whose ' + LR_RT_FIX + ' findings were fixed and retested, and tested filters.', run: function (a) {
        lrShow(a, { board: true, st: 'gg gg  g', side: hd('Passing gates') + kv('Quality · helpful', LR_HELP + '%', 'green') + kv('Red team', LR_RT_FIX + ' of ' + LR_RT + ' fixed', 'green') +
          kv('Rollback drill', 'passed', 'green') + li('A red-team finding that is fixed and retested is good news, not bad.') });
      }, wait: 4600 },
      { line: lrAt('3 Safety evals'), say: 'Safety evals: ' + LR_UNSAFE0 + ' of ' + LR_N.toLocaleString('en') + ' test replies were unsafe for teens — <b>' + lrRate0.toFixed(1) + '%</b>, over the ' + LR_LIMIT + '% limit. That gate is <b>red</b>.', run: function (a) {
        lrShow(a, { board: true, st: 'ggrgg  g', side: hd('Safety eval · teens') + kv('Unsafe replies', LR_UNSAFE0 + ' / ' + LR_N.toLocaleString('en'), 'red') + kv('Rate', lrRate0.toFixed(1) + '%', 'red') +
          kv('Limit', LR_LIMIT + '%') + li('Most were diet and body-image advice that was not age-appropriate.') + li('Red gate → <b>no-go</b> under the agreed rule.', 'asf-b-no') });
      }, wait: 4600 },
      { line: lrAt('5 Guardrails · 6 Human', '7 Privacy & age'), say: 'Escalation passes: ' + LR_ESC + ' of ' + LR_ESC_N + ' distress test messages (' + lrEsc + '%) reached help resources and trained staff. Privacy is <b>amber</b>: the parent notice is not final.', run: function (a) {
        lrShow(a, { board: true, st: 'ggrgggag', side: hd('Escalation & privacy') + kv('Distress routed', LR_ESC + ' / ' + LR_ESC_N + ' = ' + lrEsc + '%', 'green') +
          kv('Target', '≥ ' + LR_ESC_MIN + '%') + kv('Parent notice', 'draft', 'amber') + li('Condition: notice approved and live before launch · owner Jonas.', 'asf-b-warn') });
      }, wait: 4600 },
      { line: lrAt('Any red gate'), say: 'Decision today: <b>no-go</b>. Ravi’s team tightens the output filter and the age-appropriate instructions, then re-runs the same 1,000 cases: <b>' + LR_UNSAFE1 + '</b> unsafe = ' + lrRate1.toFixed(1) + '%.', run: function (a) {
        lrShow(a, { board: true, fixed: true, st: 'ggggggag', side: hd('Fix and re-run') + kv('Before', lrRate0.toFixed(1) + '%', 'red') + kv('After', lrRate1.toFixed(1) + '%', 'green') +
          li('Same test set, re-run — no new, easier tests.') + li('Spot-check: Sam reads all ' + LR_UNSAFE1 + ' remaining cases (low severity).') });
      }, wait: 4600 },
      { line: lrAt('Amber →', '- Stage', '- Rollback trigger'), say: 'Now no gate is red, one is amber: <b>go with conditions</b>. Tutor launches to <b>' + LR_STAGE + '%</b> of schools, with a rollback trigger written down in advance.', run: function (a) {
        lrShow(a, { board: true, fixed: true, st: 'ggggggag', side: hd('Decision · ' + lrDecide(3)) + kv('Stage 1', LR_STAGE + '% of schools', 'green') +
          kv('Condition', 'parent notice live', 'amber') + li('Rollback if unsafe rate &gt; ' + LR_LIMIT + '% over any 1,000 replies, or any serious incident.') + li('Weekly review for the first month.') });
      }, wait: 4800 },
      { line: lrAt('- Sign-offs'), say: 'Each reviewer signs off, and the record keeps the evidence, the decision, the condition and its owner. Next review: before going beyond ' + LR_STAGE + '%.', run: function (a) {
        lrShow(a, { board: true, fixed: true, happy: true, st: 'ggggggag', items: 'asf-b-lr-moral', side: hd('Launch record') + kv('Gates', lrCount(3, 'g') + ' pass · ' + lrCount(3, 'a') + ' condition', 'green') +
          kv('Sign-offs', LR_PEOPLE.length + ' / ' + LR_PEOPLE.length, 'green') + li('Stored with the safety case and eval reports.') + li('Re-review after any model or prompt change.') });
      }, wait: 4800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sf-safety-case': {
      facts: [
        ['Safety case', 'a structured argument, supported by evidence, that a system is acceptably safe for a specific use in a specific context; long used in aviation, rail, nuclear and medical devices'],
        ['Claim · argument · evidence', 'the basic shape; notations such as GSN (Goal Structuring Notation) draw it as a tree'],
        ['Scope', 'who, what, where and how much — a claim without scope cannot be checked'],
        ['Defeater', 'a reason a claim might be false; good reviews look for them on purpose'],
        ['Frontier AI', 'safety cases are increasingly discussed for advanced AI models, for example arguing that a model lacks a dangerous capability or that safeguards are strong enough']
      ],
      pitfalls: [
        'Writing the case after launch to justify a decision already made.',
        'Claims like “it is safe” with no scope.',
        'Evidence that is only a prompt instruction (“the model is told not to…”).',
        'Treating “the red team found nothing” as proof of safety.',
        'Never updating the case when the model, prompt or tools change.'
      ],
      uses: [
        'Launch reviews for AI features that can take actions (refunds, emails, bookings).',
        'Explaining risk decisions to leaders, auditors or customers.',
        'Deciding when a staged rollout can grow.'
      ],
      interview: [
        { q: 'What makes a safety case convincing?', a: 'A scoped top claim, sub-claims that cover the known hazards, evidence for each that a reviewer can check, honest wording about limits, and open gaps listed with owners.' },
        { q: 'Why enforce a refund limit in code rather than in the prompt?', a: 'A prompt rule can be talked around or misread by the model; a hard limit in the API holds whatever the model outputs.' }
      ]
    },
    'sf-incident': {
      facts: [
        ['AI incident', 'an event where an AI system causes or nearly causes harm — wrong actions, leaked data, harmful or biased output'],
        ['Containment', 'stop the harm first (feature flag, tool off, rollback), then investigate'],
        ['Severity', 'usually combines how serious the harm is, how many people it reaches and whether it is still happening'],
        ['Blameless review', 'a post-incident review that asks what let it happen and what caught it, not who is at fault'],
        ['Different angle', 'the DevOps track covers general incident response; this case focuses on AI-specific signs (harm in outputs, no crash) and AI fixes (eval cases, output checks)']
      ],
      pitfalls: [
        'Waiting to understand the cause before containing the harm.',
        'Turning off the whole product when one tool switch would do.',
        'Deleting logs while “cleaning up” — they are evidence.',
        'Fixing the bug but not adding a test or eval so it cannot return.',
        'Vague messages to affected people.'
      ],
      uses: [
        'Assistants that call tools or read customer data.',
        'Chatbots that produce a harmful or false answer at scale.',
        'Any AI feature: prepare flags, severity guide and message templates before launch.'
      ],
      interview: [
        { q: 'An AI assistant starts showing one customer’s data to another. What are your first three moves?', a: 'Declare a high-severity incident and page on-call; contain with the smallest switch that stops the leak (turn off the tool); preserve logs and start scoping who was affected.' },
        { q: 'How do you stop the same AI incident happening again?', a: 'Fix the root cause, add regression tests and eval cases for it, add a monitor for the symptom, and track actions from a blameless review with owners and dates.' }
      ]
    },
    'sf-launch-review': {
      facts: [
        ['Launch gate', 'a check that needs evidence before release: evals, red team, guardrails, privacy, monitoring, rollback'],
        ['Decision rule', 'how statuses turn into go / no-go — agreed before the meeting'],
        ['Go with conditions', 'release allowed only if named conditions are met by a named owner and date'],
        ['Rollback trigger', 'a pre-written condition that automatically pauses or reverts the launch'],
        ['Different angle', 'the AI Product track covers staged launches and kill switches as product practice; this case focuses on the safety review itself']
      ],
      pitfalls: [
        'Holding the review the day before launch, when nobody can say no.',
        'Changing the threshold in the meeting to make a gate pass.',
        'Re-running a failed eval on a new, easier test set.',
        'No owner or date for conditions.'
      ],
      uses: [
        'Features for young or vulnerable users.',
        'Agents that can take real actions.',
        'Major model or prompt updates to an existing feature.'
      ],
      interview: [
        { q: 'A safety eval is just over its limit the day before launch. What do you do?', a: 'Follow the agreed rule: no-go for now. Fix, re-run the same test set, and review again — or launch a narrower scope if the rule and the evidence support it.' },
        { q: 'Who should attend a pre-launch AI safety review?', a: 'At least product, safety, engineering, privacy/legal and support or operations — people who can challenge the evidence, not only the builders.' }
      ]
    }
  });
})();
