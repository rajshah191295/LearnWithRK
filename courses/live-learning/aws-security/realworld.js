/* Cloud Security on AWS track: Real world lessons (level 'pro'): a leaked-key incident, a Japanese bank's
 * compliance mapping, and triaging findings under a fixed budget. Uses window.ASEC from core.js.
 * Every class and id starts with asec-. Every step paints its full end state through render(a, step).
 * All people, companies and figures are fictional examples; prices are example prices.
 * Laws and guidelines (FISC, APPI, ISMAP) are described in general terms only: check the official sources. */
(function () {
  'use strict';
  var ASEC = window.ASEC, tone = ASEC.tone, range = ASEC.range, comma = ASEC.comma;
  var S = [];

  /* ======================= 10. Incident: a leaked access key ======================= */
  (function () {
    var K = ASEC.kit();
    var EV = [[0, 'Key pushed to a public repository', 'red'], [6, 'First use: GetCallerIdentity from 192.0.2.80', 'amber'],
      [9, 'RunInstances ×20 in sa-east-1 (crypto mining)', 'red'], [11, 'CreateUser backup-admin + CreateAccessKey', 'red'],
      [14, 'GuardDuty finding → on-call paged', 'blue'], [25, 'Key deactivated, deny-all attached, sessions revoked', 'green'],
      [39, 'Instances terminated, backup-admin deleted', 'green']];
    var T = {}; ['leak', 'use', 'mine', 'door', 'alert', 'contain', 'clean'].forEach(function (k, i) { T[k] = EV[i][0]; });
    var N_VM = 20, PRICE = 2.40;
    var MTTD = T.alert - T.leak, MTTC = T.contain - T.alert, RUN_H = (T.clean - T.mine) / 60;
    var COST = N_VM * PRICE * RUN_H, COST_45D = N_VM * PRICE * 24 * 45;
    if (MTTD !== 14 || MTTC !== 11 || RUN_H !== 0.5 || Math.abs(COST - 24) > 1e-9 || Math.abs(COST_45D - 51840) > 1e-6) throw new Error('key-leak-incident: data');
    var X = function (m) { return 40 + m * 12; };
    var html = '';
    html += K.it('asec-ki-ax', 40, 40, '', { w: 720, h: 3, cls: 'asec-seg gray' });
    [0, 15, 30, 45, 60].forEach(function (m, i) { html += K.it('asec-ki-t' + i, X(m) - 22, 50, 'T+' + m, { w: 44, cls: 'asec-lbl asec-center' }); });
    EV.forEach(function (e, i) {
      html += K.it('asec-ki-d' + i, X(e[0]) - 6, 35, '', { w: 12, h: 12, cls: 'asec-seg ' + e[2], style: 'border-radius:50%' });
      html += K.it('asec-ki-e' + i, 16, 80 + i * 31, '<span class="asec-c m" style="width:46px">T+' + e[0] + '</span><span class="asec-c g">' + e[1] + '</span>', { w: 440, h: 27, cls: 'asec-row ' + e[2] });
    });
    html += K.it('asec-ki-ph', 476, 80, '<span id="asec-ki-pht"></span>', { w: 308, cls: 'asec-res' });
    html += K.it('asec-ki-m0', 476, 130, '<span class="asec-h">time to detect</span><span class="asec-big">14 min</span>', { w: 150, cls: 'asec-box blue asec-center' });
    html += K.it('asec-ki-m1', 634, 130, '<span class="asec-h">alert → contained</span><span class="asec-big">11 min</span>', { w: 150, cls: 'asec-box green asec-center' });
    html += K.it('asec-ki-i', 476, 196, '<span id="asec-ki-it"></span>', { w: 308, cls: 'asec-box' });
    html += K.it('asec-ki-n', 16, 306, '<span id="asec-ki-nt"></span>', { w: 768, cls: 'asec-note' });
    html += K.moral('asec-ki-moral', 'Detect fast, contain first, then find and remove everything the attacker left behind');
    var PHASE = ['ATTACK', 'ATTACK', 'ATTACK', 'DETECT', 'CONTAIN', 'INVESTIGATE', 'ERADICATE', 'RECOVER', 'LEARN', 'LEARN'];
    var PTN = ['red', 'red', 'red', 'blue', 'green', 'purple', 'amber', 'green', 'blue', 'blue'];
    var INFO = {
      4: ['green', '<span class="asec-h">containment checklist</span>1. deactivate the key (do not delete yet)<br>2. attach a deny-all policy to the user<br>3. revoke active sessions'],
      5: ['purple', '<span class="asec-h">CloudTrail · accessKeyId = AKIA…7Q</span><code>GetCallerIdentity</code> ×1<br><code>RunInstances</code> ×20 (sa-east-1)<br><code>CreateUser</code> backup-admin<br><code>CreateAccessKey</code> for backup-admin'],
      6: ['amber', '<span class="asec-h">eradicate</span>terminate the 20 instances<br>delete backup-admin <b>and its key</b><br>rotate secrets the key could read'],
      7: ['green', '<span class="asec-h">cost · example price $2.40/h</span>20 × $2.40 × 0.5 h = <b>$24</b><br>if found after 45 days: <b>$51,840</b>'],
      8: ['blue', '<span class="asec-h">fixes, with owners</span>secret scanning before every push<br>CI uses a role, not a key<br>SCP: Japan regions only<br>billing anomaly alert']
    };
    var NOTES = [
      ['red', 'T+0: a developer at PaperKite pushes a <code>.env</code> file with an IAM user’s access key to a public repository.'],
      ['amber', 'T+6: automated scanners find it within minutes. The first call just asks “who am I?” to test the key.'],
      ['red', 'T+9 and T+11: twenty large servers start mining in a far-away region, and a new user <b>backup-admin</b> appears: a back door.'],
      ['blue', 'T+14: GuardDuty raises a finding and the on-call engineer is paged. <b>Time to detect: 14 minutes.</b>'],
      ['green', 'T+25: contain first. Deactivate the key, deny everything, revoke sessions. Keep the key itself: it is evidence.'],
      ['purple', 'Search CloudTrail by the <b>access key ID</b> to list everything it did. Four kinds of calls, one of them a new user.'],
      ['amber', 'Deactivating the leaked key is not enough: <b>backup-admin has its own key</b>. Remove every foothold the attacker made.'],
      ['green', 'Thirty minutes of mining cost about <b>$24</b>. Undetected for 45 days, the same servers would cost <b>$51,840</b>.'],
      ['blue', 'The blameless review asks why it was possible, and fixes the system: scanning, roles instead of keys, region guardrails, cost alerts.'],
      ['green', 'Practise this runbook before you need it. Speed comes from rehearsal, not heroics.']
    ];
    var render = function (a, s) {
      var on = ['asec-ki-ax', 'asec-ki-t0', 'asec-ki-t1', 'asec-ki-t2', 'asec-ki-t3', 'asec-ki-t4', 'asec-ki-ph', 'asec-ki-n'];
      var upto = [0, 1, 3, 4, 5, 5, 6, 6, 6, 6][s];
      for (var i = 0; i <= upto; i++) on.push('asec-ki-d' + i, 'asec-ki-e' + i);
      if (s >= 3) on.push('asec-ki-m0');
      if (s >= 4) on.push('asec-ki-m1');
      if (INFO[s]) on.push('asec-ki-i');
      if (s >= 9) on.push('asec-ki-moral');
      K.paint(a, on);
      var rows = range(EV.length).map(function (i) { return 'asec-ki-e' + i; });
      a.rm(rows, 'glow');
      if (s === 5 || s === 6) a.add('asec-ki-e3', 'glow');
      a.text('asec-ki-pht', 'phase: ' + PHASE[s]);
      tone(a, 'asec-ki-ph', PTN[s]);
      if (INFO[s]) { tone(a, 'asec-ki-i', INFO[s][0]); a.text('asec-ki-it', INFO[s][1]); }
      tone(a, 'asec-ki-n', NOTES[s][0]);
      a.text('asec-ki-nt', NOTES[s][1]);
    };
    var go = function (s, f) { return function (a) { render(a, s); if (f) f(a); }; };
    S.push({
      level: 'pro', id: 'key-leak-incident', title: 'Incident: a Leaked Access Key', pillar: 'Incident response', file: 'incident.py',
      tag: 'A key leaks to GitHub and is abused within minutes. Walk the response: <b>detect</b>, <b>contain</b>, <b>investigate</b>, <b>eradicate</b>, <b>recover</b>, <b>learn</b>.',
      code: [
        '# Incident timeline: leaked access key (fictional, PaperKite)',
        'T = {"leak": 0, "first_use": 6, "mining": 9, "backdoor": 11,',
        '     "alert": 14, "contained": 25, "cleaned": 39}     # minutes',
        'mttd = T["alert"] - T["leak"]              # 14 min to detect',
        'mttc = T["contained"] - T["alert"]         # 11 min to contain',
        'PRICE = 2.40                               # example $/h per instance',
        'run_h = (T["cleaned"] - T["mining"]) / 60  # 0.5 h',
        'print(mttd, mttc, 20 * PRICE * run_h)      # 14 11 24.0',
        'print(20 * PRICE * 24 * 45)                # 51840.0 if found on day 45',
        'CONTAIN = ["deactivate the key (do not delete yet)",',
        '           "attach a deny-all policy, revoke sessions",',
        '           "list what it did: CloudTrail by accessKeyId",',
        '           "remove persistence: users, keys, roles it made"]',
        'for n, task in enumerate(CONTAIN, 1):',
        '    print(n, task)'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'T+0: a developer pushes a config file with a long-term <b>access key</b> to a public repository.', run: go(0, function (a) { a.flash('asec-ki-e0'); }), wait: 3200 },
        { line: [1], say: 'T+6: bots that scan public code find the key and test it with a harmless “who am I?” call.', run: go(1, function (a) { a.flash('asec-ki-e1'); }), wait: 3200 },
        { line: [1], say: 'T+9: twenty mining servers start in another region. T+11: a new user, <b>backup-admin</b>, is created as a back door.', run: go(2, function (a) { a.flash('asec-ki-e3'); }), wait: 3800 },
        { line: [2, 3], say: 'T+14: <b>GuardDuty</b> raises a finding and pages on-call. Time to detect: <b>14 minutes</b>.', run: go(3, function (a) { a.flash('asec-ki-m0'); }), wait: 3400 },
        { line: [4, 9, 10], say: 'T+25: <b>contain first</b>. Deactivate the key, attach deny-all, revoke sessions. Don’t delete it yet: it is evidence.', run: go(4, function (a) { a.flash('asec-ki-m1'); }), wait: 3800 },
        { line: [11], say: 'Search CloudTrail by the key’s ID to see <b>everything</b> it did, including the new user.', run: go(5), wait: 3400 },
        { line: [12], say: 'Remove every foothold: <b>backup-admin has its own key</b>, so killing the leaked key alone leaves the door open.', run: go(6), wait: 3800 },
        { line: [5, 6, 7, 8], say: 'Fast response kept the bill near <b>$24</b>. Left for 45 days, the same servers would cost <b>$51,840</b>.', run: go(7), wait: 3600 },
        { line: [13, 14], say: 'The <b>blameless review</b> fixes the system: secret scanning, roles instead of keys, region guardrails, cost alerts.', run: go(8), wait: 3800 },
        { line: [0], say: 'Write the runbook, then rehearse it. A practised team contains in minutes, not days.', run: go(9), wait: 3600 }
      ]
    });
  })();

  /* ======================= 11. A Japanese bank: requirements to controls ======================= */
  (function () {
    var K = ASEC.kit();
    var REQ = [
      ['bank', 'Data stays in Japan', 'SCP: Tokyo + Osaka only', 'D'],
      ['fisc', 'Encrypt data; bank holds the keys', 'KMS customer managed keys', 'D'],
      ['fisc', 'Tamper-proof access logs', 'Org trail + Object Lock', 'D'],
      ['fisc', 'Control privileged access', 'Identity Center + MFA', 'D'],
      ['fisc', 'Backup site for disasters', 'Backups copied to Osaka', 'P'],
      ['appi', 'Ready to report a data leak', 'Runbook with PPC report step', 'P'],
      ['bank', 'Patch and scan for flaws', 'Inspector + patch baseline', 'G'],
      ['fisc', 'Evidence for the provider’s part', 'AWS Artifact reports', 'D']
    ];
    var SC = { D: 1, P: 0.5, G: 0 };
    var COV = REQ.reduce(function (t, r) { return t + SC[r[3]]; }, 0) / REQ.length;
    var OPEN = range(REQ.length).filter(function (i) { return REQ[i][3] !== 'D'; });
    if (COV !== 0.75 || OPEN.join() !== '4,5,6') throw new Error('jp-compliance: data');
    var ST = { D: ['Done', 'green'], P: ['In progress', 'amber'], G: ['Gap', 'red'] };
    var SRC = { bank: 'blue', fisc: 'purple', appi: 'amber' };
    var SRCL = { bank: 'Bank', fisc: 'FISC', appi: 'APPI' };
    var W = [52, 196, 214, 70];
    var cell = function (w, h, cls, id) { return '<span class="asec-c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + h + '</span>'; };
    var html = '';
    html += K.it('asec-jp-hd', 16, 30, cell(W[0], 'Source') + cell(W[1], 'Requirement') + cell(W[2], 'AWS control') + cell(W[3], 'Status'), { w: 566, h: 22, cls: 'asec-row asec-head' });
    REQ.forEach(function (r, i) {
      html += K.it('asec-jp-r' + i, 16, 56 + i * 33, cell(W[0], '<span class="asec-tag ' + SRC[r[0]] + '">' + SRCL[r[0]] + '</span>') + cell(W[1], r[1], 'g') +
        cell(W[2], '<span id="asec-jp-c' + i + '">' + r[2] + '</span>', 'g') + cell(W[3], '<span class="asec-tag ' + ST[r[3]][1] + '" id="asec-jp-s' + i + '">' + ST[r[3]][0] + '</span>'),
        { w: 566, h: 29, cls: 'asec-row' });
    });
    html += K.it('asec-jp-ctx', 596, 30, '<span class="asec-h">client</span><b>Midori Bank</b> (fictional)<br>loan app with customer data<br>Tokyo + Osaka regions', { w: 188, cls: 'asec-box blue' });
    html += K.it('asec-jp-m', 596, 150, '<span class="asec-h">coverage</span><span class="asec-big">75%</span><span class="asec-bar" style="margin-top:6px"><i id="asec-jp-mb"></i></span><small>Done = 1 · In progress = ½</small>', { w: 188, cls: 'asec-box green' });
    html += K.it('asec-jp-plan', 596, 246, '<span class="asec-h">plan</span>3 open items, each with an owner and a date', { w: 188, cls: 'asec-box amber' });
    html += K.it('asec-jp-n', 16, 330, '<span id="asec-jp-nt"></span>', { w: 768, cls: 'asec-note' });
    html += K.moral('asec-jp-moral', 'Map every requirement to a control and to evidence, then plan the gaps openly');
    var NOTES = [
      ['blue', 'Midori Bank (fictional) is moving a loan application with customer data to AWS. The security team must show how each requirement is met.'],
      ['purple', 'Requirements come from three places: <b>FISC</b> security guidelines widely used by Japanese financial institutions, the <b>APPI</b> privacy law, and the bank’s own policy.'],
      ['green', 'Map each one to a concrete AWS control: region SCP, KMS keys, an organization trail with Object Lock, Identity Center with MFA.'],
      ['green', 'The rest: backups in Osaka, a leak runbook that includes reporting to the PPC, scanning with Inspector, and AWS’s own audit reports.'],
      ['amber', 'Be honest about status. Five are done, two are in progress, one is a gap.'],
      ['green', 'Coverage = (5 × 1 + 2 × ½) ÷ 8 = <b>75%</b>. A number makes progress visible in every weekly report.'],
      ['purple', 'AWS Artifact proves <b>AWS’s</b> side (shared responsibility). The bank still needs evidence for its own controls.'],
      ['amber', 'Plan the open items with owners and dates. In Japan, approval rounds and Japanese-language documents take time, so start early.'],
      ['gray', 'Rules change: check the current FISC guidelines, APPI and PPC guidance, and ISMAP for public sector work. This lesson is general education.']
    ];
    var render = function (a, s) {
      var on = ['asec-jp-ctx', 'asec-jp-n'];
      if (s >= 1) { on.push('asec-jp-hd'); REQ.forEach(function (r, i) { on.push('asec-jp-r' + i); }); }
      if (s >= 5) on.push('asec-jp-m');
      if (s >= 7) on.push('asec-jp-plan');
      if (s >= 8) on.push('asec-jp-moral');
      K.paint(a, on);
      REQ.forEach(function (r, i) {
        var showC = s >= 3 || (s === 2 && i < 4);
        a.css('asec-jp-c' + i, 'opacity', showC ? '1' : '0');
        a.css('asec-jp-s' + i, 'opacity', s >= 4 ? '1' : '0');
        var id = 'asec-jp-r' + i;
        a.rm(id, 'glow dim'); tone(a, id, '');
        if (s === 6) { if (i === 7) { a.add(id, 'glow'); tone(a, id, 'purple'); } else a.add(id, 'dim'); }
        if (s === 7) { if (OPEN.indexOf(i) >= 0) { a.add(id, 'glow'); tone(a, id, ST[r[3]][1]); } else a.add(id, 'dim'); }
      });
      a.css('asec-jp-mb', 'width', s >= 5 ? (COV * 100) + '%' : '0');
      tone(a, 'asec-jp-n', NOTES[s][0]);
      a.text('asec-jp-nt', NOTES[s][1]);
    };
    var go = function (s) { return function (a) { render(a, s); }; };
    S.push({
      level: 'pro', id: 'jp-compliance', title: 'Security for a Japanese Bank', pillar: 'Japan market', file: 'controls_jp.py',
      tag: 'A Japanese financial client brings <b>FISC</b> guidelines, the <b>APPI</b> privacy law and its own policy. Map each requirement to an AWS control, track status, and plan the gaps.',
      code: [
        '# Mapping client requirements to AWS controls (fictional bank, simplified)',
        'REQS = [  # source, requirement, control, status',
        '    ("Bank", "Data stays in Japan", "SCP: Tokyo + Osaka only", "done"),',
        '    ("FISC", "Encrypt stored data", "KMS customer managed keys", "done"),',
        '    ("FISC", "Tamper-proof logs", "Org trail + Object Lock", "done"),',
        '    ("FISC", "Privileged access", "Identity Center + MFA", "done"),',
        '    ("FISC", "Disaster backup site", "Backups copied to Osaka", "in progress"),',
        '    ("APPI", "Leak reporting ready", "Runbook with PPC report", "in progress"),',
        '    ("Bank", "Patch and scan", "Inspector + patch baseline", "gap"),',
        '    ("FISC", "Provider evidence", "AWS Artifact reports", "done"),',
        ']',
        'SCORE = {"done": 1.0, "in progress": 0.5, "gap": 0.0}',
        'coverage = sum(SCORE[r[3]] for r in REQS) / len(REQS)',
        'print(f"{coverage:.0%}")                       # 75%',
        'open_items = [r[1] for r in REQS if r[3] != "done"]',
        'print(len(open_items), open_items)             # 3 to plan',
        '# FISC, APPI and ISMAP change over time: check the official sources.'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0], say: '<b>Midori Bank</b> (fictional) moves a loan app with customer data to AWS Tokyo. You lead the security workstream.', run: go(0), wait: 3200 },
        { line: [1, 2, 3, 4, 5, 6, 7, 8, 9], say: 'Requirements come from <b>FISC</b> guidelines, the <b>APPI</b> privacy law and the bank’s own policy.', run: go(1), wait: 3600 },
        { line: [2, 3, 4, 5], say: 'Map each to a <b>concrete control</b>: region SCP, KMS keys, a locked log archive, Identity Center with MFA.', run: go(2), wait: 3600 },
        { line: [6, 7, 8, 9], say: 'Then the rest: an Osaka backup copy, a leak runbook with the <b>PPC</b> report, Inspector scans, AWS audit reports.', run: go(3), wait: 3600 },
        { line: [2, 6, 8], say: 'Mark the status honestly: <b>5 done</b>, <b>2 in progress</b>, <b>1 gap</b>.', run: go(4), wait: 3200 },
        { line: [11, 12, 13], say: 'Coverage is <b>75%</b>: a simple number the steering meeting can follow week by week.', run: go(5), wait: 3200 },
        { line: [9], say: 'AWS Artifact covers <b>AWS’s</b> part only. The bank must still evidence its own controls.', run: go(6), wait: 3400 },
        { line: [14, 15], say: 'Plan the three open items with owners and dates. Allow time for approvals and <b>Japanese-language</b> documents.', run: go(7), wait: 3600 },
        { line: [16], say: 'Requirement → control → evidence → status. And always check the current official rules.', run: go(8), wait: 3800 }
      ]
    });
  })();

  /* ======================= 12. Triage findings with a fixed budget ======================= */
  (function () {
    var K = ASEC.kit();
    var F = [
      ['F1', 'S3 bucket logs-old is public', 'CRITICAL', true, 1],
      ['F2', 'Root user has no MFA', 'CRITICAL', true, 1],
      ['F3', 'SSH open to 0.0.0.0/0 on bastion', 'HIGH', true, 1],
      ['F4', 'IMDSv1 allowed on 40 instances', 'HIGH', false, 3],
      ['F5', 'CI access key older than 90 days', 'HIGH', false, 2],
      ['F6', 'RDS snapshot not encrypted', 'MEDIUM', false, 3],
      ['F7', 'CloudTrail not in all regions', 'HIGH', false, 1],
      ['F8', 'GuardDuty off in Osaka', 'MEDIUM', false, 1]
    ];
    var WT = { CRITICAL: 9, HIGH: 7, MEDIUM: 4, LOW: 1 }, BUDGET = 7;
    var SCORE = F.map(function (f) { return WT[f[2]] * (f[3] ? 2 : 1); });
    var TOTAL = SCORE.reduce(function (t, x) { return t + x; }, 0);
    var ORDER = range(F.length).sort(function (i, j) { return SCORE[j] - SCORE[i] || F[i][4] - F[j][4] || i - j; });
    var used = 0, PICK = [], USED_AT = [];
    ORDER.forEach(function (i) { if (used + F[i][4] <= BUDGET) { used += F[i][4]; PICK.push(i); } USED_AT.push(used); });
    var GOT = PICK.reduce(function (t, i) { return t + SCORE[i]; }, 0);
    var SKIP = ORDER.filter(function (i) { return PICK.indexOf(i) < 0; });
    if (SCORE.join() !== '18,18,14,7,7,4,7,4' || TOTAL !== 79 || ORDER.join() !== '0,1,2,6,4,3,7,5' || PICK.length !== 6 || used !== 7 ||
      GOT !== 68 || Math.round(100 * GOT / TOTAL) !== 86 || SKIP.join() !== '3,5' || USED_AT.join() !== '1,2,3,4,6,6,7,7') throw new Error('findings-triage: data');
    var SEV = { CRITICAL: 'red', HIGH: 'amber', MEDIUM: 'blue' };
    var W = [28, 226, 76, 56, 46, 40];
    var cell = function (w, h, cls, id) { return '<span class="asec-c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + h + '</span>'; };
    var html = '';
    html += K.it('asec-ft-hd', 16, 14, cell(W[0], 'ID') + cell(W[1], 'Finding') + cell(W[2], 'Severity') + cell(W[3], 'Exposed') + cell(W[4], 'Score', 'r') + cell(W[5], 'Days', 'r'), { w: 566, h: 22, cls: 'asec-row asec-head' });
    var RY = function (k) { return 40 + k * 33; };
    F.forEach(function (f, i) {
      html += K.it('asec-ft-r' + i, 16, RY(i), cell(W[0], f[0], 'm') + cell(W[1], f[1], 'g') + cell(W[2], '<span class="asec-tag ' + SEV[f[2]] + '">' + f[2] + '</span>') +
        cell(W[3], '<span id="asec-ft-x' + i + '">' + (f[3] ? 'Yes' : '–') + '</span>', 'm') + cell(W[4], '<b id="asec-ft-s' + i + '">' + SCORE[i] + '</b>', 'm r') + cell(W[5], String(f[4]), 'm r'),
        { w: 566, h: 29, cls: 'asec-row' });
    });
    html += K.it('asec-ft-b', 596, 40, '<span class="asec-h">Sprint budget</span><span class="asec-big" id="asec-ft-bt"></span><span class="asec-bar" style="margin-top:6px"><i id="asec-ft-bb"></i></span>', { w: 188, cls: 'asec-box blue' });
    html += K.it('asec-ft-res', 596, 128, '<span class="asec-h">this sprint</span>fixed <b>6 of 8</b><br>risk covered <b>86%</b> (68 of 79)', { w: 188, cls: 'asec-box green' });
    html += K.it('asec-ft-def', 596, 214, '<span class="asec-h">risk register</span>F4, F6 deferred, each with an owner, a date and a reason', { w: 188, cls: 'asec-box amber' });
    html += K.it('asec-ft-n', 16, 316, '<span id="asec-ft-nt"></span>', { w: 768, cls: 'asec-note' });
    html += K.moral('asec-ft-moral', 'Rank by real risk, fix what fits, and write down what waits and why');
    var NOTES = [
      ['gray', 'Security Hub lists eight findings for PaperKite. The team has <b>7 engineer-days</b> this sprint, not enough for all of them.'],
      ['amber', 'Severity alone misleads. Ask also: is it <b>reachable from the internet</b>? Three of these are.'],
      ['blue', 'Score = severity weight (critical 9, high 7, medium 4) × 2 if exposed. A public bucket scores <b>18</b>; a medium internal issue scores <b>4</b>.'],
      ['blue', 'Sort by score, and by effort when scores tie. The quick, dangerous fixes rise to the top.'],
      ['green', 'Fill the budget from the top: F1, F2, F3 and F7 take one day each, F5 takes two. <b>6 of 7 days</b> used.'],
      ['amber', 'F4 needs 3 days and does not fit; skip it. F8 takes 1 day and fits exactly. F6 waits too.'],
      ['green', 'Result: <b>6 of 8</b> fixed, <b>86%</b> of the total risk score removed in one sprint.'],
      ['amber', 'Deferred is not forgotten: F4 and F6 go into the <b>risk register</b> with an owner, a target date and a reason, agreed with the client.'],
      ['green', 'Report it on one page: what was fixed, what waits, and why. Clients trust a clear plan more than a promise to fix everything.']
    ];
    var render = function (a, s) {
      var on = ['asec-ft-hd', 'asec-ft-n'];
      F.forEach(function (f, i) { on.push('asec-ft-r' + i); });
      if (s >= 4) on.push('asec-ft-b');
      if (s >= 6) on.push('asec-ft-res');
      if (s >= 7) on.push('asec-ft-def');
      if (s >= 8) on.push('asec-ft-moral');
      K.paint(a, on);
      var k = s >= 5 ? F.length : s >= 4 ? 5 : 0;      /* how many ranked rows have been decided */
      F.forEach(function (f, i) {
        var id = 'asec-ft-r' + i, rank = ORDER.indexOf(i);
        a.move(id, 16, RY(s >= 3 ? rank : i));
        a.css('asec-ft-x' + i, 'opacity', s >= 1 ? '1' : '0');
        a.css('asec-ft-s' + i, 'opacity', s >= 2 ? '1' : '0');
        a.rm(id, 'glow dim'); tone(a, id, '');
        if (s === 1 && f[3]) { a.add(id, 'glow'); tone(a, id, 'amber'); }
        if (rank < k) {
          if (PICK.indexOf(i) >= 0) tone(a, id, 'green');
          else { tone(a, id, 'red'); a.add(id, 'dim'); }
        }
        if (s === 7 && SKIP.indexOf(i) >= 0) { a.rm(id, 'dim'); a.add(id, 'glow'); tone(a, id, 'amber'); }
      });
      var u = k ? USED_AT[k - 1] : 0;
      a.text('asec-ft-bt', u + ' / ' + BUDGET + ' days');
      a.css('asec-ft-bb', 'width', (100 * u / BUDGET) + '%');
      tone(a, 'asec-ft-n', NOTES[s][0]);
      a.text('asec-ft-nt', NOTES[s][1]);
    };
    var go = function (s) { return function (a) { render(a, s); }; };
    S.push({
      level: 'pro', id: 'findings-triage', title: 'Triage: Fixing Findings on a Budget', pillar: 'Risk', file: 'triage.py',
      tag: 'There are always more findings than time. Score each by <b>severity × exposure</b>, fill the sprint from the top, and record what waits in a <b>risk register</b>.',
      code: [
        '# Triage security findings with a fixed budget (fictional, PaperKite)',
        'FINDINGS = [  # id, severity, internet-exposed, effort in days',
        '    ("F1", "CRITICAL", True, 1), ("F2", "CRITICAL", True, 1),',
        '    ("F3", "HIGH", True, 1),     ("F4", "HIGH", False, 3),',
        '    ("F5", "HIGH", False, 2),    ("F6", "MEDIUM", False, 3),',
        '    ("F7", "HIGH", False, 1),    ("F8", "MEDIUM", False, 1),',
        ']',
        'WEIGHT = {"CRITICAL": 9, "HIGH": 7, "MEDIUM": 4, "LOW": 1}',
        'def score(f):',
        '    return WEIGHT[f[1]] * (2 if f[2] else 1)',
        'ranked = sorted(FINDINGS, key=lambda f: (-score(f), f[3]))',
        'BUDGET, used, fixed = 7, 0, []',
        'for f in ranked:',
        '    if used + f[3] <= BUDGET:',
        '        used += f[3]',
        '        fixed.append(f[0])',
        'total = sum(score(f) for f in FINDINGS)              # 79',
        'got = sum(score(f) for f in FINDINGS if f[0] in fixed)  # 68',
        'print(fixed, used, round(100 * got / total))         # 6 ids, 7, 86',
        'print([f[0] for f in FINDINGS if f[0] not in fixed])  # [\'F4\', \'F6\']'
      ].join('\n'),
      html: html,
      steps: [
        { line: [1, 2, 3, 4, 5, 6], say: 'Eight findings, <b>7 engineer-days</b>. You cannot fix everything this sprint, so you must choose well.', run: go(0), wait: 3200 },
        { line: [2, 3], say: 'First question beyond severity: is it <b>exposed to the internet</b>? Three findings are.', run: go(1), wait: 3200 },
        { line: [7, 8, 9], say: 'Score = severity weight × 2 when exposed. The public bucket and root without MFA score <b>18</b>.', run: go(2), wait: 3400 },
        { line: [10], say: 'Sort by score, then by effort. Quick, dangerous fixes rise to the top.', run: go(3), wait: 3000 },
        { line: [11, 12, 13, 14, 15], say: 'Fill the budget from the top: five fixes use <b>6 of 7</b> days.', run: go(4), wait: 3200 },
        { line: [12, 13], say: 'F4 needs 3 days and does not fit. F8 needs 1 and fills the sprint exactly. F6 waits.', run: go(5), wait: 3400 },
        { line: [16, 17, 18], say: '<b>6 of 8</b> fixed, and <b>86%</b> of the total risk score is gone in one sprint.', run: go(6), wait: 3200 },
        { line: [19], say: 'F4 and F6 go into the <b>risk register</b> with an owner, a date and a reason the client agrees to.', run: go(7), wait: 3400 },
        { line: [0], say: 'Rank by real risk, fix what fits, and be open about what waits.', run: go(8), wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'key-leak-incident': {
      facts: [['Contain', 'Stop further harm first: deactivate credentials, deny access, isolate resources'],
        ['Eradicate', 'Remove everything the attacker created: users, keys, roles, functions, instances'],
        ['Persistence', 'A way back in that an attacker creates, such as a new IAM user or access key'],
        ['MTTD / MTTR', 'Mean time to detect / to respond (or recover); track them after every incident'],
        ['Blameless review', 'A post-incident review that fixes systems and processes, not people']],
      pitfalls: ['Deleting the leaked key straight away and losing the trail; deactivate it and keep it for the investigation.',
        'Stopping at the leaked key and missing the back-door user or role the attacker created.',
        'Rewriting git history and thinking the secret is safe. Assume it was copied; rotate it.'],
      uses: ['A one-page runbook for “credential exposed” that on-call can follow at 3 a.m.',
        'Game days where the team practises the runbook against a sandbox account.'],
      interview: [{ q: 'An access key appears in a public repo. What are your first three actions?', a: 'Deactivate the key (keep it for evidence), attach a deny-all policy and revoke active sessions, then search CloudTrail by the access key ID to find everything it did, including any new users, keys or roles.' },
        { q: 'Why not just delete the key?', a: 'Deactivating stops its use just as well, but keeps the key ID linked to the user for the investigation and lets you reverse the step if it was the wrong key.' }]
    },
    'jp-compliance': {
      facts: [['FISC', 'Center for Financial Industry Information Systems; publishes security guidelines widely used by Japanese financial institutions'],
        ['APPI', 'Act on the Protection of Personal Information; certain data leaks must be reported to the PPC (check current rules)'],
        ['PPC', 'Personal Information Protection Commission, the Japanese privacy regulator'],
        ['ISMAP', 'Government security assessment programme for cloud services used by the public sector'],
        ['Regions in Japan', 'Tokyo (ap-northeast-1) and Osaka (ap-northeast-3)']],
      pitfalls: ['Treating “the cloud provider is certified” as proof that your own system meets the requirement.',
        'Translating requirements loosely; agree the exact wording of each control in Japanese with the client.',
        'Hiding gaps until the audit. Show them early with a plan; that builds trust.'],
      uses: ['Requirement-to-control matrices for banks, insurers and public sector clients in Japan.',
        'Weekly steering reports that show coverage, open items, owners and dates.'],
      interview: [{ q: 'A Japanese bank asks how your AWS design meets its security requirements. How do you answer?', a: 'With a matrix: each requirement, its source (FISC guidelines, APPI, internal policy), the AWS control that meets it, the evidence, and the status. AWS audit reports cover the provider’s part; we evidence our own controls.' },
        { q: 'How do you keep personal data in Japan on AWS?', a: 'Run in Tokyo and Osaka, deny other regions with an SCP, check cross-region features such as replication and backups, and document the decision for the client.' }]
    },
    'findings-triage': {
      facts: [['Security Hub', 'Collects findings from AWS services and checks against standards such as CIS and AWS Foundational Security Best Practices'],
        ['Severity', 'How bad a finding is in general; not the same as the risk in your environment'],
        ['Exposure', 'Whether an attacker can reach it, for example from the internet'],
        ['Risk register', 'A list of accepted or deferred risks, each with an owner, a date and a reason'],
        ['Quick win', 'A high-risk finding with a small fix; do these first']],
      pitfalls: ['Fixing findings in the order the tool lists them, instead of by real risk.',
        'Silently skipping findings that do not fit; deferred risks need an owner and a client decision.',
        'Chasing a perfect score by suppressing findings instead of fixing them.'],
      uses: ['Sprint planning for a security backlog with limited engineers.',
        'A first-week report for a new client: top risks, quick wins, and a 30/60/90-day plan.'],
      interview: [{ q: 'You have 200 findings and one week. Where do you start?', a: 'Rank by severity and exposure, starting with internet-facing critical issues and identity problems such as root without MFA. Fix quick wins first, and put the rest in a risk register with owners and dates.' },
        { q: 'Why multiply severity by exposure?', a: 'A critical issue no attacker can reach is less urgent than a high issue open to the internet. Exposure turns generic severity into risk for your environment.' }]
    }
  });
})();
