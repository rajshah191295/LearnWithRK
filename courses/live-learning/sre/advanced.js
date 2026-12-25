/* Site Reliability Engineering track: Advanced lessons (level 'adv'):
 * incident response and roles, blameless postmortems, safe releases (canary and progressive rollout).
 * Stage is 800 x 450 px. Notes panel; step `line` values are 0-indexed note lines.
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Companies and people are fictional. Shared styles: core.css; this level: advanced.css (prefix tsre-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var fmt = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="tsre-li">' + h + '</div>'; };
  var side = function (a, id, h, lines) { a.text(id, hd(h) + lines.map(li).join('')); };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tsre-moral hidden' }); };
  var check = function (ok, name) { if (!ok) throw new Error('sre-data-' + name); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var S = [];

  /* ======================= 1. Incident response ======================= */
  /* timeline, minutes after the bad deploy at 19:00: [minute, label, tone] */
  var IT = [[0, 'deploy', 'gray'], [4, 'page', 'red'], [9, 'declared', 'amber'], [12, 'roles', 'purple'], [18, 'rollback', 'blue'], [24, 'mitigated', 'green'], [60, 'resolved', 'green']];
  var I_DET = IT[1][0] - IT[0][0], I_MIT = IT[5][0] - IT[0][0];
  check(I_DET === 4 && I_MIT === 24 && IT[6][0] === 60, 'incident-timeline');
  var tx = function (m) { return Math.round(40 + m * 7.2); };
  var clock = function (m) { var t = 19 * 60 + m; return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); };
  check(clock(60) === '20:00' && clock(4) === '19:04', 'incident-clock');
  var I_T = ids('tsre-i-t', IT.length);
  var I_ROLE = [['Incident Commander', 'coordinates, decides, does not debug', 'amber', 'Yuki'], ['Ops lead', 'hands on keyboard: fixes', 'blue', 'Ravi'],
    ['Comms lead', 'status page, support, managers', 'purple', 'Mei'], ['Scribe', 'writes the timeline', 'gray', 'Ken']];
  var I_R = ids('tsre-i-r', 4);
  var I_ALL = I_T.concat(I_R, ['tsre-i-ax', 'tsre-i-alert', 'tsre-i-sev', 'tsre-i-ch', 'tsre-i-mit', 'tsre-i-ttd', 'tsre-i-ttm', 'tsre-i-end', 'tsre-i-side', 'tsre-i-moral']);
  var I_W = ['tsre-i-w0', 'tsre-i-w1', 'tsre-i-w2', 'tsre-i-w3'];
  var tl = function (upto) { return I_T.slice(0, upto).join(' ') + ' tsre-i-ax'; };
  S.push({
    level: 'adv', id: 'incident-response', title: 'Running an Incident', pillar: 'Incidents', file: 'incident.md',
    tag: 'Declare early, give people <b>clear roles</b>, and <b>mitigate first</b>: understanding can wait until users are safe.',
    code: [
      '# Friday 19:04 · page: checkout burn rate 20×',
      'Hoshi Pay (fictional): payments failing after a deploy',
      '',
      '# Declare early',
      'Severity (example): SEV1 all down · SEV2 major feature · SEV3 minor',
      'Declaring is cheap; it can be downgraded later',
      '',
      '# Roles',
      'Incident Commander (IC): coordinates, does not debug',
      'Ops lead: makes changes to the system',
      'Comms lead: status page, support, managers',
      'Scribe: keeps the timeline',
      '',
      '# One place to talk',
      'One channel, one incident doc, regular updates',
      '',
      '# Mitigate first',
      'Roll back, fail over, turn a flag off',
      'Root cause comes later, in the postmortem',
      '',
      '# Measure the response',
      'Time to detect: 4 min · time to mitigate: 24 min',
      '',
      '# Close',
      'Resolved → monitor → postmortem within days'
    ].join('\n'),
    html: svg(I_R.map(function (r, k) { return wire('tsre-i-w' + k, 'M 260 96 L ' + [260, 95, 265, 435][k] + ' 140', { marker: 'none' }); }).join('')) +
      I('tsre-i-ax', 40, 340, '', { w: 440, h: 2, cls: 'tsre-axis hidden' }) +
      IT.map(function (t, k) {
        return I('tsre-i-t' + k, tx(t[0]) - 4, 334, '<i></i><span>' + t[1] + '<b>' + clock(t[0]) + '</b></span>', { w: 14, h: 14, cls: 'tsre-dot ' + t[2] + (k % 2 ? ' tsre-dn' : '') + ' hidden' });
      }).join('') +
      I('tsre-i-alert', 30, 30, hd('PAGE · 19:04') + '<div class="field"><i>checkout burn rate</i><b>20×</b></div><div class="field"><i>last deploy</i><b>payments v4.2 at 19:00</b></div>', { w: 250, cls: 'card red hidden' }) +
      I('tsre-i-sev', 296, 30, hd('Severity (example)') + '<div class="field"><i>SEV1</i><b>all down</b></div><div class="field tsre-hl"><i>SEV2</i><b>major feature</b></div><div class="field"><i>SEV3</i><b>minor</b></div>', { w: 204, cls: 'card amber hidden' }) +
      I_ROLE.map(function (r, k) {
        var pos = [[60, 40], [20, 140], [190, 140], [360, 140]][k];
        return I('tsre-i-r' + k, pos[0], pos[1], '<b>' + r[0] + ' · ' + r[3] + '</b><small>' + r[1] + '</small>', { w: k === 0 ? 400 : 150, h: 56, cls: 'tsre-node ' + r[2] + ' hidden' });
      }).join('') +
      I('tsre-i-ch', 30, 30, hd('#inc-0412-checkout') + '<div class="tsre-msg"><b>Yuki (IC)</b> I am IC. Ravi ops, Mei comms, Ken scribe.</div>' +
        '<div class="tsre-msg"><b>Mei</b> Status page updated. Next update 19:45.</div>' +
        '<div class="tsre-msg"><b>Ravi</b> Errors started with v4.2. Propose rollback.</div>', { w: 470, cls: 'card gray hidden' }) +
      I('tsre-i-mit', 30, 30, hd('Mitigation options') + '<div class="row"><span class="chip green">roll back v4.2 ✓</span><span class="chip gray">fail over region</span><span class="chip gray">flag off new flow</span></div>' +
        li('Yuki: “Roll back now. We find out why later.”'), { w: 470, cls: 'card green hidden' }) +
      I('tsre-i-ttd', tx(0), 262, '<span>' + fmt('detect {0} min', I_DET) + '</span>', { w: tx(4) - tx(0), cls: 'tsre-span red hidden' }) +
      I('tsre-i-ttm', tx(0), 226, '<span>' + fmt('mitigate {0} min', I_MIT) + '</span>', { w: tx(24) - tx(0), cls: 'tsre-span green hidden' }) +
      I('tsre-i-end', 30, 30, hd('Close the incident') + li('19:24 mitigated: errors back to normal') + li('20:00 resolved after watching for 36 minutes') + li('postmortem meeting booked for Tuesday'), { w: 470, cls: 'card blue hidden' }) +
      I('tsre-i-side', 530, 30, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-i-moral', 10, 396, 510, 'Mitigate first, understand later'),
    steps: [
      { line: [0, 1], say: 'Friday 19:04: Yuki is paged. Checkout is burning its budget 20 times too fast, four minutes after a payments deploy.', run: function (a) {
        side(a, 'tsre-i-side', 'The page', ['An SLO burn-rate alert, not a CPU alert.', 'The alert shows the last deploy: a strong clue.']);
        paint(a, I_ALL, 'tsre-i-alert tsre-i-side ' + tl(2)); wires(a, I_W, '');
      }, wait: 3800 },
      { line: [3, 4, 5], say: 'She <b>declares an incident</b> at SEV2 right away. Declaring is cheap; waiting while users fail is not.', run: function (a) {
        side(a, 'tsre-i-side', 'Declare early', ['Each company defines its own levels.', 'A false alarm can be downgraded or closed.']);
        paint(a, I_ALL, 'tsre-i-alert tsre-i-sev tsre-i-side ' + tl(3)); wires(a, I_W, '');
        a.flash('tsre-i-sev');
      }, wait: 3800 },
      { line: [7, 8], say: 'Yuki becomes <b>Incident Commander</b>. The IC coordinates and decides; she does not dive into logs herself.', run: function (a) {
        side(a, 'tsre-i-side', 'Incident Commander', ['Keeps the big picture.', 'If the IC debugs, nobody leads.']);
        paint(a, I_ALL, 'tsre-i-r0 tsre-i-side ' + tl(3)); wires(a, I_W, '');
      }, wait: 3600 },
      { line: [9, 10, 11], say: 'She hands out roles: Ravi fixes, Mei talks to customers and managers, Ken writes down every action with the time.', run: function (a) {
        side(a, 'tsre-i-side', 'Clear roles', ['Based on the Incident Command System used by fire services.', 'Each person knows what is theirs.']);
        paint(a, I_ALL, I_R.join(' ') + ' tsre-i-side ' + tl(4)); wires(a, I_W, 'tsre-i-w1 tsre-i-w2 tsre-i-w3');
      }, wait: 4000 },
      { line: [13, 14], say: '<b>One channel</b> and one incident doc. Mei posts updates on a schedule, so managers do not interrupt the fixers.', run: function (a) {
        side(a, 'tsre-i-side', 'One place', ['Side chats lose information.', 'Say when the next update will come.']);
        paint(a, I_ALL, 'tsre-i-ch tsre-i-side ' + tl(4)); wires(a, I_W, '');
      }, wait: 3800 },
      { line: [16, 17, 18], say: 'Ravi suspects v4.2. Yuki chooses to <b>roll back now</b> rather than search for the exact bug while payments fail.', run: function (a) {
        side(a, 'tsre-i-side', 'Mitigate first', ['Stop the pain, then understand it.', 'The safest action is usually undoing the last change.']);
        paint(a, I_ALL, 'tsre-i-mit tsre-i-side ' + tl(5)); wires(a, I_W, '');
        a.flash('tsre-i-t4');
      }, wait: 4000 },
      { line: [20, 21], say: fmt('Errors are back to normal at {0}. Time to detect: <b>{1} min</b>; time to mitigate: <b>{2} min</b>.', clock(24), I_DET, I_MIT), run: function (a) {
        side(a, 'tsre-i-side', 'Measure the response', ['Track these over many incidents, not one.', 'A canary release would have shrunk the impact.']);
        paint(a, I_ALL, 'tsre-i-mit tsre-i-ttd tsre-i-ttm tsre-i-side ' + tl(6)); wires(a, I_W, '');
      }, wait: 4000 },
      { line: [23, 24], say: 'Yuki watches for a while, closes the incident at 20:00 and books the <b>postmortem</b>.', run: function (a) {
        side(a, 'tsre-i-side', 'Close cleanly', ['Ken’s timeline becomes the postmortem draft.', 'Thank the people who helped.']);
        paint(a, I_ALL, 'tsre-i-end tsre-i-ttd tsre-i-ttm tsre-i-side ' + tl(7)); wires(a, I_W, '');
      }, wait: 3800 },
      { line: [16, 17], say: 'The whole response in one picture: early declaration, clear roles, one channel, and a rollback within minutes.', run: function (a) {
        side(a, 'tsre-i-side', 'Practise it', ['Run game days and drills.', 'Roles feel natural only after practice.']);
        paint(a, I_ALL, I_R.join(' ') + ' tsre-i-ttd tsre-i-ttm tsre-i-side tsre-i-moral ' + tl(7)); wires(a, I_W, 'tsre-i-w1 tsre-i-w2 tsre-i-w3');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Blameless postmortems ======================= */
  var J_FAIL = 6000, J_BUD = 10000, J_PCT = Math.round(100 * J_FAIL / J_BUD);
  check(J_PCT === 60, 'pm-impact');
  var J_SEC = ['Summary', 'Impact', 'Timeline', 'Contributing factors', 'What went well', 'Action items'];
  var J_FAC = [['Trigger', 'timeout set to 50 ms, not 500 ms'], ['No canary', 'v4.2 went to 100% at once'], ['Review gap', 'config files skip code review'], ['Slow page', 'alert went to an old team first']];
  /* [action, type label, chip tone, owner, priority] */
  var J_ACT = [['Canary for payments deploys', 'Prevent', 'blue', 'Ravi', 'P1'], ['Review config like code', 'Prevent', 'blue', 'Aoi', 'P1'], ['Fix alert routing', 'Detect', 'amber', 'Mei', 'P1'], ['One-click rollback in runbook', 'Mitigate', 'green', 'Ken', 'P2']];
  var J_S = ids('tsre-j-s', 6), J_F = ids('tsre-j-f', 4);
  var J_ALL = J_S.concat(J_F, ['tsre-j-blame', 'tsre-j-free', 'tsre-j-doc', 'tsre-j-imp', 'tsre-j-out', 'tsre-j-why', 'tsre-j-act', 'tsre-j-jp', 'tsre-j-side', 'tsre-j-moral']);
  var J_W = ids('tsre-j-w', 4);
  var doc = function (a, on) { J_S.forEach(function (s, k) { if (on.indexOf(k) >= 0) a.add(s, 'tsre-on'); else a.rm(s, 'tsre-on'); }); };
  var J_FPOS = [[30, 40], [30, 290], [330, 40], [330, 290]];
  S.push({
    level: 'adv', id: 'blameless-postmortems', title: 'Blameless Postmortems', pillar: 'Learning', file: 'postmortem.md',
    tag: 'Ask <b>how the system let it happen</b>, not who did it, and turn the answers into owned actions.',
    code: [
      '# Blameless',
      'People acted reasonably with what they knew',
      'Ask “how did the system allow this?”, not “who?”',
      'Blame makes people hide facts next time',
      '',
      '# The document',
      'Summary · impact · timeline',
      'Contributing factors · what went well · action items',
      '',
      '# Impact',
      '6,000 failed payments = 60% of the month’s budget',
      '',
      '# Contributing factors, not one root cause',
      'Trigger + missing safety nets',
      '“5 whys” follows one path; real incidents have several',
      '',
      '# Action items',
      'Prevent · detect · mitigate; each has an owner and a date',
      'Track them like any other work',
      '',
      '# In Japan',
      '障害報告書 (incident report) · 再発防止策 (prevention steps)',
      'Keep the internal review blameless, even when a client expects a formal report'
    ].join('\n'),
    html: svg(J_F.map(function (f, k) {
      var p = J_FPOS[k], fx0 = p[0] + 85, fy0 = p[1] + (k % 2 ? 0 : 56);
      return wire('tsre-j-w' + k, 'M ' + fx0 + ' ' + fy0 + ' L 265 ' + (k % 2 ? 225 : 175), { marker: 'none' });
    }).join('')) +
      I('tsre-j-blame', 30, 40, hd('Blame') + li('“Who changed the timeout?”') + li('“Why didn’t you test it?”') + li('→ next time, people stay quiet'), { w: 225, cls: 'card red hidden' }) +
      I('tsre-j-free', 275, 40, hd('Blameless') + li('“How did a 50 ms timeout reach production?”') + li('“What made it look safe?”') + li('→ people share what they saw'), { w: 225, cls: 'card green hidden' }) +
      I('tsre-j-doc', 30, 40, '', { w: 200, h: 290, cls: 'tsre-paper hidden' }) +
      J_SEC.map(function (s, k) { return I('tsre-j-s' + k, 46, 76 + k * 42, s, { w: 168, h: 32, cls: 'tsre-sec hidden' }); }).join('') +
      I('tsre-j-imp', 250, 80, hd('Impact') + '<div class="field"><i>duration</i><b>24 min</b></div><div class="field"><i>failed payments</i><b>' + num(J_FAIL) + '</b></div>' +
        '<div class="field tsre-hl"><i>error budget</i><b>' + J_PCT + '% of month</b></div>', { w: 250, cls: 'card red hidden' }) +
      I('tsre-j-out', 190, 170, '<b>Checkout outage</b><small>24 min · SEV2</small>', { w: 150, h: 60, cls: 'tsre-node red hidden' }) +
      J_FAC.map(function (f, k) {
        var p = J_FPOS[k];
        return I('tsre-j-f' + k, p[0], p[1], '<b>' + f[0] + '</b><small>' + f[1] + '</small>', { w: 170, h: 56, cls: 'tsre-node ' + (k === 0 ? 'amber' : 'gray') + ' hidden' });
      }).join('') +
      I('tsre-j-why', 30, 40, hd('5 whys: one path') + li('Why did payments fail? → the timeout was 50 ms') + li('Why 50 ms? → a typo in a config file') + li('Why not caught? → config skips review') +
        li('…but it misses: no canary, slow alert routing'), { w: 470, cls: 'card amber hidden' }) +
      I('tsre-j-act', 30, 40, hd('Action items') + J_ACT.map(function (r) {
        return '<div class="field"><i>' + r[0] + '</i><b><span class="chip ' + r[2] + '">' + r[1] + '</span> ' + r[3] + ' · ' + r[4] + '</b></div>';
      }).join(''), { w: 470, cls: 'card blue hidden' }) +
      I('tsre-j-jp', 30, 250, hd('For a Japanese client') + li('障害報告書: what happened, 原因 (cause), 再発防止策') + li('write it from the blameless review: systems and steps, not a person’s name'), { w: 470, cls: 'card amber hidden' }) +
      I('tsre-j-side', 530, 30, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-j-moral', 10, 396, 510, 'Fix the system, not the person'),
    steps: [
      { line: [0, 1, 2, 3], say: 'A <b>blameless</b> postmortem assumes people acted reasonably with what they knew, and asks how the system allowed the failure.', run: function (a) {
        side(a, 'tsre-j-side', 'Why blameless', ['Blame does not stop the next mistake.', 'It only stops people telling you the truth.']);
        paint(a, J_ALL, 'tsre-j-blame tsre-j-free tsre-j-side'); wires(a, J_W, '');
      }, wait: 4000 },
      { line: [5, 6, 7], say: 'The postmortem is a short document with fixed sections, written within a few days while memories are fresh.', run: function (a) {
        side(a, 'tsre-j-side', 'A fixed template', ['Same sections every time.', 'Easy to read, easy to search later.']);
        doc(a, []);
        paint(a, J_ALL, 'tsre-j-doc tsre-j-side ' + J_S.join(' ')); wires(a, J_W, '');
      }, wait: 3800 },
      { line: [9, 10], say: fmt('<b>Impact</b> in numbers: {0} failed payments, {1}% of the month’s error budget, in 24 minutes.', num(J_FAIL), J_PCT), run: function (a) {
        side(a, 'tsre-j-side', 'Impact', ['Users, money and budget, with numbers.', 'This decides how much follow-up is worth.']);
        doc(a, [0, 1]);
        paint(a, J_ALL, 'tsre-j-doc tsre-j-imp tsre-j-side ' + J_S.join(' ')); wires(a, J_W, '');
      }, wait: 3800 },
      { line: [12, 13], say: 'There is rarely one root cause. A <b>trigger</b> (a timeout typo) got through because several safety nets were missing.', run: function (a) {
        side(a, 'tsre-j-side', 'Contributing factors', ['Trigger: what changed.', 'Factors: why it reached users and lasted.']);
        paint(a, J_ALL, 'tsre-j-out tsre-j-f0 tsre-j-side'); wires(a, J_W, 'tsre-j-w0');
      }, wait: 3800 },
      { line: [13], say: 'No canary, no review for config files and a slow alert route each made the outage <b>bigger or longer</b>.', run: function (a) {
        side(a, 'tsre-j-side', 'Missing safety nets', ['Each factor is a place to add a defence.', 'Fixing several makes the next trigger harmless.']);
        paint(a, J_ALL, 'tsre-j-out tsre-j-side ' + J_F.join(' ')); wires(a, J_W, J_W.join(' '));
      }, wait: 4000 },
      { line: [14], say: '“5 whys” is a useful start, but it follows <b>one path</b> and can miss the other factors.', run: function (a) {
        side(a, 'tsre-j-side', 'Use with care', ['Ask “what else had to be true?”', 'Also ask what went well: keep doing it.']);
        paint(a, J_ALL, 'tsre-j-why tsre-j-side'); wires(a, J_W, '');
      }, wait: 3800 },
      { line: [16, 17, 18], say: 'Each factor becomes an <b>action item</b> with a type, an owner and a priority, tracked like any other work.', run: function (a) {
        side(a, 'tsre-j-side', 'Owned actions', ['Prevent, detect or mitigate.', 'An action without an owner never happens.']);
        doc(a, [5]);
        paint(a, J_ALL, 'tsre-j-act tsre-j-side'); wires(a, J_W, '');
      }, wait: 4000 },
      { line: [20, 21, 22], say: 'Japanese clients often expect a formal <b>障害報告書</b> with causes and 再発防止策. Write it from the blameless review.', run: function (a) {
        side(a, 'tsre-j-side', 'Two audiences', ['Internal: blameless, detailed.', 'Client: clear, formal, with the same facts and actions.']);
        paint(a, J_ALL, 'tsre-j-act tsre-j-jp tsre-j-side'); wires(a, J_W, '');
      }, wait: 4000 },
      { line: [0, 2], say: 'Share postmortems widely: other teams learn from your incident without having it themselves.', run: function (a) {
        side(a, 'tsre-j-side', 'Learn together', ['A monthly postmortem reading club works well.', 'Celebrate good write-ups.']);
        doc(a, [0, 1, 2, 3, 4, 5]);
        paint(a, J_ALL, 'tsre-j-doc tsre-j-imp tsre-j-side tsre-j-moral ' + J_S.join(' ')); wires(a, J_W, '');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Safe releases ======================= */
  var K_RPM = 5000, K_BAD = 0.05;
  var K_BIG_MIN = 20, K_CAN_MIN = 10, K_CAN = 0.01;
  var K_BIG = Math.round(K_RPM * K_BIG_MIN * K_BAD), K_SMALL = Math.round(K_RPM * K_CAN * K_CAN_MIN * K_BAD);
  check(K_BIG === 5000 && K_SMALL === 25, 'release-impact');
  var K_STAGES = [1, 10, 50, 100];
  var K_BASE = 0.1, K_CANERR = 5.1;
  var K_D = ids('tsre-k-d', 100);
  var K_ALL = K_D.concat(['tsre-k-stat', 'tsre-k-gc', 'tsre-k-big', 'tsre-k-cmp', 'tsre-k-rb', 'tsre-k-st', 'tsre-k-b0', 'tsre-k-b1', 'tsre-k-l0', 'tsre-k-l1', 'tsre-k-flag', 'tsre-k-mig', 'tsre-k-side', 'tsre-k-moral']);
  var grid = function (a, n, bad) {
    K_D.forEach(function (d, k) { tone(a, d, k < n ? (bad ? 'red' : 'green') : 'gray'); });
  };
  var K_GRID = K_D.join(' ') + ' tsre-k-gc';
  S.push({
    level: 'adv', id: 'safe-releases', title: 'Safe Releases: Canary and Progressive Rollout', pillar: 'Change', file: 'release.md',
    tag: 'Most outages start with a change; release to a <b>small slice first</b> and roll back automatically when it hurts.',
    code: [
      '# Change is the main risk',
      'Google’s SRE book: roughly 70% of outages come from changes',
      '',
      '# Big bang',
      'New version to 100% of traffic at once',
      'Bad release: 5,000 req/min × 20 min × 5% = 5,000 failures',
      '',
      '# Canary',
      'New version gets 1% of traffic; compare with the old version',
      'Canary 5.1% errors vs baseline 0.1% → fail → roll back',
      '1% × 10 min → 25 failures',
      '',
      '# Progressive rollout',
      '1% → 10% → 50% → 100%, with bake time at each step',
      '',
      '# Separate deploy from release',
      'Feature flags: ship code dark, turn it on later',
      'Kill switch: turn it off in seconds',
      '',
      '# Rollback must always work',
      'Database changes: expand, migrate, then contract'
    ].join('\n'),
    html: K_D.map(function (d, k) { return I(d, 40 + (k % 10) * 24, 70 + Math.floor(k / 10) * 24, '', { w: 18, h: 18, cls: 'tsre-px gray hidden' }); }).join('') +
      I('tsre-k-gc', 40, 40, '1 square = 1% of traffic', { w: 250, cls: 'tsre-cap hidden' }) +
      I('tsre-k-stat', 300, 70, '', { w: 200, cls: 'card gray hidden' }) +
      I('tsre-k-big', 300, 230, hd('Big bang') + '<div class="tsre-big">' + num(K_RPM) + ' × ' + K_BIG_MIN + ' × 5% = <b>' + num(K_BIG) + '</b></div>' + li('failed requests'), { w: 200, cls: 'card red hidden' }) +
      I('tsre-k-cmp', 300, 230, hd('Canary analysis') + '<div class="field"><i>baseline</i><b>' + K_BASE + '%</b></div><div class="field"><i>canary</i><b>' + K_CANERR + '%</b></div>', { w: 200, cls: 'card amber hidden' }) +
      I('tsre-k-rb', 300, 350, '↩ automatic rollback', { w: 200, cls: 'tsre-tag red hidden' }) +
      I('tsre-k-st', 30, 318, '<div class="tsre-stages">' + K_STAGES.map(function (s) { return '<span>' + s + '%<small>bake 30 min</small></span>'; }).join('<i>→</i>') + '</div>', { w: 470, cls: 'hidden' }) +
      I('tsre-k-l0', 30, 150, 'big bang', { w: 100, h: 40, cls: 'tsre-blab hidden' }) +
      I('tsre-k-b0', 140, 150, '<span>' + num(K_BIG) + '</span>', { w: 340, h: 40, cls: 'tsre-bar red hidden' }) +
      I('tsre-k-l1', 30, 210, 'canary', { w: 100, h: 40, cls: 'tsre-blab hidden' }) +
      I('tsre-k-b1', 140, 210, '<span>' + K_SMALL + '</span>', { w: Math.max(4, Math.round(340 * K_SMALL / K_BIG)), h: 40, cls: 'tsre-bar green hidden' }) +
      I('tsre-k-flag', 30, 40, hd('Feature flag') + '<div class="row"><span class="chip gray">deployed: v4.3 on all servers</span></div>' +
        '<div class="row"><span class="chip green">new checkout: ON for 5% of users</span></div>' + li('kill switch: OFF in seconds, no deploy needed'), { w: 470, cls: 'card blue hidden' }) +
      I('tsre-k-mig', 30, 220, hd('Database change: expand → migrate → contract') +
        '<div class="row"><span class="chip blue">1 add column</span><i class="tsre-arr">→</i><span class="chip amber">2 copy data</span><i class="tsre-arr">→</i><span class="chip green">3 drop old</span></div>' +
        li('old and new code both work at every step, so rollback stays safe'), { w: 470, cls: 'card gray hidden' }) +
      I('tsre-k-side', 530, 30, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-k-moral', 10, 396, 510, 'Small slices, fast rollback, every time'),
    steps: [
      { line: [0, 1], say: 'Google’s SRE book reports that roughly <b>70% of outages</b> come from changes to a live system. So make change safe.', run: function (a) {
        side(a, 'tsre-k-side', 'Change = risk', ['Code, config and infrastructure changes all count.', 'Stopping change is not the answer; safe change is.']);
        grid(a, 0, false); a.text('tsre-k-stat', hd('Kumo Video') + li('5,000 requests a minute') + li('new release: v4.3'));
        paint(a, K_ALL, K_GRID + ' tsre-k-stat tsre-k-side');
      }, wait: 3800 },
      { line: [3, 4, 5], say: fmt('A <b>big bang</b> release sends all traffic to v4.3. If 5% of its requests fail for 20 minutes, that is {0} failures.', num(K_BIG)), run: function (a) {
        side(a, 'tsre-k-side', 'Big bang', ['Every user meets the bug.', 'The whole error budget can go in one release.']);
        grid(a, 100, true); a.text('tsre-k-stat', hd('v4.3 → 100%') + li('every request can hit the bug'));
        paint(a, K_ALL, K_GRID + ' tsre-k-stat tsre-k-big tsre-k-side');
      }, wait: 4000 },
      { line: [7, 8], say: 'A <b>canary</b> sends only 1% of traffic to v4.3, and compares it with the old version running at the same time.', run: function (a) {
        side(a, 'tsre-k-side', 'Canary', ['Named after canaries once used to warn miners of gas.', 'Same time, same traffic: a fair comparison.']);
        grid(a, 1, false); a.text('tsre-k-stat', hd('v4.3 → 1%') + li('99% still on v4.2'));
        paint(a, K_ALL, K_GRID + ' tsre-k-stat tsre-k-side');
        a.flash('tsre-k-d0');
      }, wait: 3800 },
      { line: [9], say: fmt('Canary analysis: {0}% errors against {1}% on the baseline. The check fails and the system <b>rolls back by itself</b>.', K_CANERR, K_BASE), run: function (a) {
        side(a, 'tsre-k-side', 'Automatic judgment', ['Compare SLIs: errors, latency.', 'No human needs to be watching.']);
        grid(a, 1, true); a.text('tsre-k-stat', hd('v4.3 → 1%') + li('99% still on v4.2'));
        paint(a, K_ALL, K_GRID + ' tsre-k-stat tsre-k-cmp tsre-k-rb tsre-k-side');
      }, wait: 4000 },
      { line: [10], say: fmt('Impact: 1% of traffic for 10 minutes is only <b>{0} failures</b> instead of {1}.', K_SMALL, num(K_BIG)), run: function (a) {
        side(a, 'tsre-k-side', '200× smaller', ['Same bug, same detection.', 'Only the blast radius changed.']);
        paint(a, K_ALL, 'tsre-k-l0 tsre-k-b0 tsre-k-l1 tsre-k-b1 tsre-k-side');
      }, wait: 3800 },
      { line: [12, 13], say: 'A good release goes on in steps: 1%, 10%, 50%, 100%, waiting at each step for problems to show.', run: function (a) {
        side(a, 'tsre-k-side', 'Progressive rollout', ['Bake time catches slow problems such as memory leaks.', 'Each step can roll back on its own.']);
        grid(a, 10, false);
        paint(a, K_ALL, K_GRID + ' tsre-k-st tsre-k-side');
        a.later(900, function () { grid(a, 50, false); });
        a.later(1800, function () { grid(a, 100, false); });
      }, wait: 4200 },
      { line: [15, 16, 17], say: 'With <b>feature flags</b>, code is deployed dark and turned on later for some users. A kill switch turns it off in seconds.', run: function (a) {
        side(a, 'tsre-k-side', 'Deploy ≠ release', ['Deploy: code reaches servers.', 'Release: users get the feature.']);
        paint(a, K_ALL, 'tsre-k-flag tsre-k-side');
      }, wait: 3800 },
      { line: [19, 20], say: 'Rollback only helps if it always works. Change databases in <b>expand, migrate, contract</b> steps so old code still runs.', run: function (a) {
        side(a, 'tsre-k-side', 'Practise rollback', ['A rollback you never tested may fail when you need it.', 'Never drop a column in the same release that stops using it.']);
        paint(a, K_ALL, 'tsre-k-flag tsre-k-mig tsre-k-side tsre-k-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'incident-response': {
      facts: [
        ['Incident Commander', 'leads the response: sets priorities, assigns roles, decides; does not debug'],
        ['Ops lead', 'the person or small group making changes to the system'],
        ['Comms lead', 'updates the status page, support teams and managers on a schedule'],
        ['Mitigation', 'stopping user pain (rollback, failover, flag off) before finding the root cause'],
        ['Time to detect / mitigate', 'minutes from start to alert, and from start to users being safe']
      ],
      pitfalls: [
        'Waiting to be sure before declaring, while users keep failing.',
        'The most senior engineer acting as IC and debugging at the same time.',
        'Hunting for the root cause while a simple rollback would stop the pain.'
      ],
      uses: [
        'Writing an incident response guide for a company.',
        'Running game days to practise roles.',
        'Reviewing response times across a quarter of incidents.'
      ],
      interview: [
        { q: 'What does an Incident Commander do?', a: 'Coordinates the response: declares severity, assigns roles, keeps one channel, decides on mitigation and makes sure communication happens. They do not debug.' },
        { q: 'Why mitigate before finding the root cause?', a: 'Users are hurting now. Rolling back or failing over stops the damage in minutes; the full cause can be found calmly in the postmortem.' }
      ]
    },
    'blameless-postmortems': {
      facts: [
        ['Blameless', 'assume people acted reasonably with the information they had; look for system causes'],
        ['Trigger', 'the change or event that started the incident'],
        ['Contributing factors', 'the missing safety nets that let the trigger hurt users or last longer'],
        ['Action item', 'a fix with a type (prevent / detect / mitigate), an owner, a priority and a date'],
        ['障害報告書', 'shougai houkokusho: the formal incident report many Japanese clients expect']
      ],
      pitfalls: [
        'Ending with “human error” as the cause: it explains nothing and fixes nothing.',
        'Writing action items with no owner or date.',
        'Hiding postmortems, so other teams repeat the same incident.'
      ],
      uses: [
        'Writing the postmortem after a major outage.',
        'Turning an internal review into a client-facing report.',
        'Finding patterns across a year of postmortems.'
      ],
      interview: [
        { q: 'What makes a postmortem blameless?', a: 'It asks how the system allowed the failure, not who caused it, so people share facts freely; actions change tools and processes, not punish people.' },
        { q: 'Why can “5 whys” be misleading?', a: 'It follows one causal chain and suggests one root cause, while real incidents usually have several contributing factors.' }
      ]
    },
    'safe-releases': {
      facts: [
        ['Canary', 'send a small share of traffic to the new version and compare it with the old one'],
        ['Progressive rollout', 'increase traffic in steps with bake time, rolling back at any step'],
        ['Feature flag', 'turn a feature on or off at run time without a deploy'],
        ['Expand / contract', 'change a database in backward-compatible steps so rollback stays safe'],
        ['Blast radius', 'how many users a bad change can reach']
      ],
      pitfalls: [
        'A canary too small or too short to see real errors.',
        'Comparing the canary with yesterday instead of with the old version running now.',
        'Leaving old feature flags in the code for years.'
      ],
      uses: [
        'Setting up automatic canary analysis in a deploy pipeline.',
        'Rolling out a risky checkout change to 5% of users first.',
        'Planning a database migration that never needs downtime.'
      ],
      interview: [
        { q: 'How does a canary release reduce risk?', a: 'Only a small slice of traffic sees the new version; its SLIs are compared with the old version, and if they are worse it rolls back before most users are affected.' },
        { q: 'Why separate deploy from release?', a: 'Code can reach servers turned off; turning it on for some users, and off again in seconds, is safer than tying every change to a deploy.' }
      ]
    }
  });
})();
