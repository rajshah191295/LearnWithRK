/* Cloud Security on AWS track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every lesson draws its whole picture from one render(a, step) function, so a jump or deep link lands
 * on exactly the same picture as playback. Every class and id starts with asec- (CSS: core.css).
 * window.ASEC holds small helpers shared by the four level files (this file loads first).
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';

  var ASEC = window.ASEC = {
    TONES: TONES,
    /* a lesson kit: items made with it() start hidden; paint(a, list) shows exactly that list */
    kit: function () {
      var all = [];
      var k = {
        it: function (id, x, y, html, o) {
          var p = {}; o = o || {};
          for (var key in o) p[key] = o[key];
          p.cls = (p.cls || '') + ' hidden';
          all.push(id);
          return I(id, x, y, html, p);
        },
        wire: function (id, d, cls, marker) {
          all.push(id);
          return LL.wire(id, d, { cls: (cls || '') + ' drawn hidden', marker: marker });
        },
        moral: function (id, text) { return k.it(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); },
        paint: function (a, on) {
          var off = all.filter(function (id) { return on.indexOf(id) < 0; });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
        }
      };
      return k;
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    comma: function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); },
    range: function (n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; },
    /* glob like IAM / fnmatch: * matches anything */
    glob: function (pat, s) {
      return new RegExp('^' + pat.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$').test(s);
    }
  };
  var tone = ASEC.tone, range = ASEC.range, comma = ASEC.comma;
  var S = [];

  /* ======================= 1. Shared responsibility ======================= */
  (function () {
    var K = ASEC.kit();
    var LAYERS = ['Customer data', 'IAM users, roles, policies', 'Your code or DB setup', 'Guest OS patching',
      'Runtime / engine updates', 'Hosts and hypervisor', 'Data centres and hardware'];
    var SVC = ['EC2', 'RDS', 'Lambda'];
    var OWN = ['YYYYYAA', 'YYYASAA', 'YYYASAA'];   /* Y = you, A = AWS, S = shared; same order as LAYERS */
    var load = OWN.map(function (o) { return o.split('Y').length - 1 + 0.5 * (o.split('S').length - 1); });
    if (load.join() !== '5,3.5,3.5' || OWN.some(function (o) { return o.slice(0, 2) !== 'YY' || o.slice(5) !== 'AA' || o.length !== LAYERS.length; }))
      throw new Error('shared-resp: data');
    var WHO = { Y: ['You', 'amber'], A: ['AWS', 'blue'], S: ['Shared', 'purple'] };
    var CX = [236, 336, 436], RY = function (i) { return 44 + i * 40; };
    var cellId = function (c, r) { return 'asec-sr-c' + c + '-' + r; };
    var html = '';
    html += K.it('asec-sr-hl', 16, 14, 'layer · <b>who secures it?</b>', { cls: 'asec-lbl' });
    SVC.forEach(function (s, c) { html += K.it('asec-sr-h' + c, CX[c], 14, '<b>' + s + '</b>', { w: 90, cls: 'asec-lbl asec-center' }); });
    LAYERS.forEach(function (l, r) {
      html += K.it('asec-sr-l' + r, 16, RY(r), l, { w: 206, h: 32, cls: 'asec-row' });
      SVC.forEach(function (s, c) {
        var w = WHO[OWN[c][r]];
        html += K.it(cellId(c, r), CX[c], RY(r), w[0], { w: 90, h: 32, cls: 'asec-cell ' + w[1] });
      });
    });
    SVC.forEach(function (s, c) {
      html += K.it('asec-sr-n' + c, CX[c], 330, '<b>' + load[c] + '</b> of 7', { w: 90, h: 30, cls: 'asec-box asec-center amber' });
    });
    html += K.it('asec-sr-nl', 16, 336, 'your share of the work →', { w: 206, cls: 'asec-lbl' });
    html += K.it('asec-sr-n', 548, 44, '<span id="asec-sr-nt"></span>', { w: 236, cls: 'asec-note' });
    html += K.it('asec-sr-key', 548, 290, '<span class="asec-tag amber">You</span> <span class="asec-tag blue">AWS</span> <span class="asec-tag purple">Shared</span>', { w: 236, cls: 'asec-lbl' });
    html += K.moral('asec-sr-moral', 'AWS secures the cloud; you secure what you put in it and who can reach it');

    var col = function (c) { return range(LAYERS.length).map(function (r) { return cellId(c, r); }); };
    var NOTES = [
      ['gray', 'Every AWS service splits the security work between <b>AWS</b> and <b>you</b>. The split moves with the service.'],
      ['blue', 'The bottom layers are always <b>AWS</b>: buildings, hardware, hosts and the hypervisor. That is security <b>of</b> the cloud.'],
      ['amber', 'On <b>EC2</b> you rent a virtual machine, so you patch its operating system and everything you install on it.'],
      ['purple', 'On <b>RDS</b> AWS patches the operating system. Engine updates are <b>shared</b>: AWS applies them, you pick the window and major versions.'],
      ['purple', 'On <b>Lambda</b> you bring only code. AWS runs and patches the runtime, but you must move off a runtime when it is retired.'],
      ['amber', 'The more managed the service, the less you patch: <b>5</b> layers on EC2, <b>3.5</b> on RDS and Lambda.'],
      ['red', 'But two rows never move: your <b>data</b> and <b>who can access it</b>. Those are security <b>in</b> the cloud, always yours.'],
      ['red', 'A bucket left public, a key pushed to GitHub, an admin role for everyone: all are settings <b>you</b> control, so they are your job.'],
      ['green', 'Before using a service, ask: which rows are mine here? Then check those first.']
    ];
    var render = function (a, s) {
      var on = ['asec-sr-hl', 'asec-sr-n', 'asec-sr-key'];
      LAYERS.forEach(function (l, r) { on.push('asec-sr-l' + r); });
      if (s >= 1) SVC.forEach(function (x, c) { on.push('asec-sr-h' + c); });
      if (s >= 1) SVC.forEach(function (x, c) { on.push(cellId(c, 5), cellId(c, 6)); });
      SVC.forEach(function (x, c) { if (s >= 2 + c) on = on.concat(col(c)); });
      if (s >= 5) { on.push('asec-sr-nl'); SVC.forEach(function (x, c) { on.push('asec-sr-n' + c); }); }
      if (s >= 8) on.push('asec-sr-moral');
      K.paint(a, on);
      var top = [];
      SVC.forEach(function (x, c) { top.push(cellId(c, 0), cellId(c, 1)); });
      if (s >= 6 && s <= 7) { a.add(top, 'glow'); a.add(['asec-sr-l0', 'asec-sr-l1'], 'glow'); }
      else { a.rm(top, 'glow'); a.rm(['asec-sr-l0', 'asec-sr-l1'], 'glow'); }
      tone(a, ['asec-sr-l0', 'asec-sr-l1'], s >= 6 ? 'red' : '');
      tone(a, 'asec-sr-n', NOTES[s][0]);
      a.text('asec-sr-nt', NOTES[s][1]);
    };
    S.push({
      level: 'core', id: 'shared-resp', title: 'The Shared Responsibility Model', pillar: 'Basics', file: 'shared_responsibility.py',
      tag: 'AWS secures the cloud itself; <b>you</b> secure your data, your access settings and anything you run. The split moves with the service.',
      code: [
        '# Who secures what? (simplified shared responsibility)',
        'LAYERS = ["Customer data", "IAM users, roles, policies",',
        '          "Your code or DB setup", "Guest OS patching",',
        '          "Runtime / engine updates", "Hosts and hypervisor",',
        '          "Data centres and hardware"]',
        'OWNER = {            # Y = you, A = AWS, S = shared',
        '    "EC2":    "YYYYYAA",',
        '    "RDS":    "YYYASAA",',
        '    "Lambda": "YYYASAA",',
        '}',
        'def your_load(service):',
        '    o = OWNER[service]',
        '    return o.count("Y") + 0.5 * o.count("S")',
        'for s in OWNER:',
        '    print(s, your_load(s))   # EC2 5.0, RDS 3.5, Lambda 3.5',
        '# Always yours: data and access (rows 0 and 1)',
        'assert all(OWNER[s][:2] == "YY" for s in OWNER)'
      ].join('\n'),
      html: html,
      steps: [
        { line: [1, 2, 3, 4], say: 'Picture the layers of any cloud workload, from your <b>data</b> at the top down to the <b>data centre</b> at the bottom.', run: function (a) { render(a, 0); }, wait: 3200 },
        { line: [3, 4], say: 'AWS always owns the bottom: buildings, hardware and the hypervisor. This is <b>security of the cloud</b>.', run: function (a) { render(a, 1); }, wait: 3200 },
        { line: [6], say: 'On <b>EC2</b> you get a virtual server. You patch its OS, runtime and code: five of the seven layers are yours.', run: function (a) { render(a, 2); a.flash(col(0)); }, wait: 3400 },
        { line: [7], say: 'On <b>RDS</b> AWS patches the OS. Engine updates are <b>shared</b>: AWS applies them, you choose when.', run: function (a) { render(a, 3); a.flash(col(1)); }, wait: 3400 },
        { line: [8], say: 'On <b>Lambda</b> you only bring code. AWS runs the servers and patches the managed runtime.', run: function (a) { render(a, 4); a.flash(col(2)); }, wait: 3200 },
        { line: [10, 11, 12, 13, 14], say: 'Count your rows: <b>5</b> on EC2, <b>3.5</b> on RDS and Lambda. Managed services take work off you.', run: function (a) { render(a, 5); }, wait: 3200 },
        { line: [15, 16], say: 'Two rows never move: your <b>data</b> and <b>who can access it</b>. That is <b>security in the cloud</b>, always yours.', run: function (a) { render(a, 6); }, wait: 3600 },
        { line: [15, 16], say: 'A public bucket or a leaked access key is a setting in <b>your</b> rows, so AWS cannot fix it for you.', run: function (a) { render(a, 7); }, wait: 3400 },
        { line: [0], say: 'For each service, ask which rows are yours, and secure those first.', run: function (a) { render(a, 8); }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. How IAM decides ======================= */
  (function () {
    var K = ASEC.kit();
    var POL = [['Allow', 's3:GetObject', 'arn:aws:s3:::kite-reports/*'],
      ['Allow', 's3:*', 'arn:aws:s3:::kite-reports/*'],
      ['Deny', 's3:DeleteObject', '*']];
    var REQ = [['s3:GetObject', 'arn:aws:s3:::kite-reports/q3.csv'],
      ['s3:DeleteObject', 'arn:aws:s3:::kite-reports/q3.csv'],
      ['s3:GetObject', 'arn:aws:s3:::kite-payroll/jan.csv']];
    var hits = function (q) { return range(POL.length).filter(function (i) { return ASEC.glob(POL[i][1], q[0]) && ASEC.glob(POL[i][2], q[1]); }); };
    var decide = function (q) {
      var h = hits(q).map(function (i) { return POL[i][0]; });
      return h.indexOf('Deny') >= 0 ? 'xd' : h.indexOf('Allow') >= 0 ? 'ok' : 'id';
    };
    var RES = REQ.map(decide);
    if (RES.join() !== 'ok,xd,id' || hits(REQ[0]).join() !== '0,1' || hits(REQ[1]).join() !== '1,2' || hits(REQ[2]).length)
      throw new Error('iam-eval: data');
    var LBL = { ok: 'ALLOW', xd: 'DENY (explicit)', id: 'DENY (implicit)' };
    var TN = { ok: 'green', xd: 'red', id: 'gray' };
    var html = '';
    html += K.it('asec-ie-pl', 16, 40, 'Mika’s policies · role <b>analyst</b>', { cls: 'asec-lbl' });
    POL.forEach(function (p, i) {
      html += K.it('asec-ie-p' + i, 16, 66 + i * 50, '<span class="asec-tag ' + (p[0] === 'Deny' ? 'red' : 'green') + '">' + p[0] + '</span> <code>' + p[1] + '</code><br><code>' + p[2] + '</code>',
        { w: 360, h: 44, cls: 'asec-box' });
    });
    html += K.it('asec-ie-q', 16, 236, '<span class="asec-h">Request</span><code id="asec-ie-qa"></code><br><code id="asec-ie-qr"></code>', { w: 360, cls: 'asec-box blue' });
    var GATES = ['1 · Any explicit <b>Deny</b> matches?', '2 · Any <b>Allow</b> matches?', '3 · Nothing matched: <b>implicit deny</b>'];
    GATES.forEach(function (g, i) {
      html += K.it('asec-ie-g' + i, 420, 40 + i * 70, g + ' <b id="asec-ie-g' + i + 'v"></b>', { w: 364, h: 52, cls: 'asec-gate' });
    });
    html += K.it('asec-ie-r', 420, 252, '<span id="asec-ie-rt"></span>', { w: 364, cls: 'asec-res' });
    REQ.forEach(function (q, i) {
      html += K.it('asec-ie-s' + i, 16, 316 + i * 26, '<span class="asec-c m" style="width:190px">' + q[0] + ' · ' + q[1].split(':::')[1].split('/')[0] + '</span>' +
        '<span class="asec-tag ' + TN[RES[i]] + '">' + LBL[RES[i]] + '</span>', { w: 380, h: 22, cls: 'asec-row' });
    });
    html += K.it('asec-ie-n', 420, 316, '<span id="asec-ie-nt"></span>', { w: 364, cls: 'asec-note' });
    html += K.moral('asec-ie-moral', 'Denied by default · an explicit Deny always wins · Allow fills only the gaps');

    var pid = range(POL.length).map(function (i) { return 'asec-ie-p' + i; });
    var gid = ['asec-ie-g0', 'asec-ie-g1', 'asec-ie-g2'];
    /* which request is on stage per step, and which gate answers */
    var QS = [0, -1, 0, 1, 2, -1, -1, 1, -1];
    var NOTE = {
      0: ['amber', 'With <b>no policies</b> at all, even a simple read is denied. Nothing is allowed until a policy says so.'],
      6: ['blue', 'Real AWS adds more policy types: <b>SCPs</b>, <b>resource policies</b>, <b>permission boundaries</b>, <b>session policies</b>. An explicit Deny in <b>any</b> of them wins.'],
      7: ['purple', 'Order does not matter. IAM collects <b>every</b> matching statement first, then applies the rules.']
    };
    var render = function (a, s) {
      var on = ['asec-ie-g0', 'asec-ie-g1', 'asec-ie-g2'];
      if (s >= 1) on = on.concat(pid, ['asec-ie-pl']);
      var qi = QS[s];
      if (qi >= 0) on.push('asec-ie-q', 'asec-ie-r');
      if (s >= 5 && s !== 7) on.push('asec-ie-s0', 'asec-ie-s1', 'asec-ie-s2');
      var nn = NOTE[s];
      if (nn) on.push('asec-ie-n');
      if (s >= 8) on.push('asec-ie-moral');
      K.paint(a, on);
      a.rm(pid, 'glow dim'); tone(a, pid, '');
      tone(a, gid, ''); a.rm(gid, 'glow dim');
      gid.forEach(function (g) { a.text(g + 'v', ''); });
      /* policy order: step 7 moves the Deny to the top */
      var order = s === 7 ? [1, 2, 0] : [0, 1, 2];
      POL.forEach(function (p, i) { a.move('asec-ie-p' + i, 16, 66 + order[i] * 50); });
      if (nn) { tone(a, 'asec-ie-n', nn[0]); a.text('asec-ie-nt', nn[1]); }
      if (qi < 0) return;
      var q = REQ[qi], r = s === 0 ? 'id' : RES[qi], h = s === 0 ? [] : hits(q);
      a.text('asec-ie-qa', q[0]); a.text('asec-ie-qr', q[1]);
      if (s >= 1) pid.forEach(function (id, i) {
        if (h.indexOf(i) >= 0) { a.add(id, 'glow'); tone(a, id, POL[i][0] === 'Deny' ? 'red' : 'green'); } else a.add(id, 'dim');
      });
      var gate = r === 'xd' ? 0 : r === 'ok' ? 1 : 2;
      gid.forEach(function (g, i) {
        if (i < gate) { a.text(g + 'v', '✗'); a.add(g, 'dim'); }
        else if (i === gate) { a.text(g + 'v', i < 2 ? '✓' : ''); a.add(g, 'glow'); tone(a, g, TN[r]); }
        else a.add(g, 'dim');
      });
      a.text('asec-ie-rt', LBL[r]);
      tone(a, 'asec-ie-r', TN[r]);
    };
    S.push({
      level: 'core', id: 'iam-eval', title: 'How IAM Decides', pillar: 'Identity', file: 'iam_eval.py',
      tag: 'Every AWS request is <b>denied by default</b>. An <b>Allow</b> opens it, and an <b>explicit Deny</b> anywhere closes it again, whatever else says.',
      code: [
        '# How IAM decides (simplified: one account, identity policies)',
        'from fnmatch import fnmatchcase',
        'POLICIES = [  # effect, action, resource',
        '    ("Allow", "s3:GetObject", "arn:aws:s3:::kite-reports/*"),',
        '    ("Allow", "s3:*",         "arn:aws:s3:::kite-reports/*"),',
        '    ("Deny",  "s3:DeleteObject", "*"),',
        ']',
        'def decide(action, resource):',
        '    hits = [e for e, a, r in POLICIES',
        '            if fnmatchcase(action, a) and fnmatchcase(resource, r)]',
        '    if "Deny" in hits:',
        '        return "DENY (explicit)"',
        '    if "Allow" in hits:',
        '        return "ALLOW"',
        '    return "DENY (implicit)"',
        'print(decide("s3:GetObject", "arn:aws:s3:::kite-reports/q3.csv"))',
        'print(decide("s3:DeleteObject", "arn:aws:s3:::kite-reports/q3.csv"))',
        'print(decide("s3:GetObject", "arn:aws:s3:::kite-payroll/jan.csv"))'
      ].join('\n'),
      html: html,
      steps: [
        { line: [14], say: 'Start from zero: with no policy, IAM answers every request with <b>deny</b>. This is called <b>implicit deny</b>.', run: function (a) { render(a, 0); }, wait: 3200 },
        { line: [2, 3, 4, 5, 6], say: 'Mika’s role has three statements: two <b>Allow</b> statements for the reports bucket, and one <b>Deny</b> on deleting anything.', run: function (a) { render(a, 1); }, wait: 3400 },
        { line: [7, 8, 9, 12, 13, 15], say: 'She reads <code>q3.csv</code>. Two Allow statements match and no Deny does, so the answer is <b>ALLOW</b>.', run: function (a) { render(a, 2); }, wait: 3400 },
        { line: [10, 11, 16], say: 'She tries to delete it. <code>s3:*</code> allows it, but the <b>explicit Deny</b> also matches, and Deny always wins.', run: function (a) { render(a, 3); }, wait: 3600 },
        { line: [14, 17], say: 'She reads the payroll bucket. No statement matches at all, so the default applies: <b>implicit deny</b>.', run: function (a) { render(a, 4); }, wait: 3400 },
        { line: [15, 16, 17], say: 'Three requests, three answers. Allow only <b>fills gaps</b> in the default deny; it can never beat a Deny.', run: function (a) { render(a, 5); }, wait: 3200 },
        { line: [0], say: 'In real AWS several policy types are checked together, and an explicit <b>Deny in any of them</b> ends the request.', run: function (a) { render(a, 6); }, wait: 3600 },
        { line: [8, 9], say: 'Moving the Deny to the top changes nothing: IAM gathers <b>all</b> matching statements before it decides.', run: function (a) { render(a, 7); }, wait: 3400 },
        { line: [10, 12, 14], say: 'Three rules to remember, in this order: explicit Deny, then Allow, then the default deny.', run: function (a) { render(a, 8); }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Roles and temporary credentials ======================= */
  (function () {
    var K = ASEC.kit();
    var DAYS = 90, LEAK = 30, FOUND = 75, SESSION_S = 3600;
    var KEY_H = (FOUND - LEAK) * 24, ROLE_H = SESSION_S / 3600;
    var ZOOM_H = 6, ZLEAK = 2.4;                       /* zoom window of 6 hours; leak 2.4 h in */
    var Z_LEFT = Math.ceil(ZLEAK) - ZLEAK;            /* time left in that session */
    if (KEY_H !== 1080 || ROLE_H !== 1 || KEY_H / ROLE_H !== 1080 || Math.abs(Z_LEFT - 0.6) > 1e-9) throw new Error('temp-creds: data');
    var X0 = 120, X1 = 770, dx = function (d) { return X0 + (X1 - X0) * d / DAYS; }, zx = function (h) { return X0 + (X1 - X0) * h / ZOOM_H; };
    var html = '';
    html += K.it('asec-tc-l0', 16, 62, '<b>IAM user</b><br>access key', { w: 96, cls: 'asec-lbl' });
    html += K.it('asec-tc-l1', 16, 162, '<b>IAM role</b><br>STS session', { w: 96, cls: 'asec-lbl' });
    html += K.it('asec-tc-k', X0, 70, '', { w: X1 - X0, h: 22, cls: 'asec-seg blue' });
    html += K.it('asec-tc-kt', X0, 40, '<code>AKIA…</code> long-term key: valid until someone rotates it', { cls: 'asec-lbl' });
    html += K.it('asec-tc-r', X0, 170, '', { w: X1 - X0, h: 22, cls: 'asec-seg green', style: 'background:repeating-linear-gradient(90deg,var(--green) 0 9px,transparent 9px 12px)' });
    html += K.it('asec-tc-rt', X0, 140, '<code>ASIA…</code> + session token: expires every hour, renewed by itself', { cls: 'asec-lbl' });
    html += K.it('asec-tc-ax', X0, 214, '', { w: X1 - X0, h: 2, cls: 'asec-seg gray' });
    [[0, 'day 0'], [30, 'day 30'], [60, 'day 60'], [90, 'day 90']].forEach(function (d, i) { html += K.it('asec-tc-t' + i, dx(d[0]) - 30, 222, d[1], { w: 60, cls: 'asec-lbl asec-center' }); });
    html += K.it('asec-tc-m0', dx(LEAK), 56, '<b>Leak</b>', { h: 150, cls: 'asec-mark red' });
    html += K.it('asec-tc-m1', dx(FOUND), 56, '<b>Found</b>', { h: 150, cls: 'asec-mark amber' });
    html += K.it('asec-tc-kx', dx(LEAK), 70, '', { w: dx(FOUND) - dx(LEAK), h: 22, cls: 'asec-seg red' });
    html += K.it('asec-tc-kxt', dx(LEAK) + 6, 96, '<b>45 days = 1,080 h</b> of attacker access', { cls: 'asec-lbl' });
    html += K.it('asec-tc-rx', dx(LEAK), 166, '', { w: 4, h: 30, cls: 'asec-seg red' });
    html += K.it('asec-tc-rxt', dx(LEAK) + 8, 196, '<b>≤ 1 h</b>', { cls: 'asec-lbl' });
    /* zoom: six one-hour sessions */
    html += K.it('asec-tc-zl', 16, 282, '<b>zoom</b><br>6 hours', { w: 96, cls: 'asec-lbl' });
    var SESS = ['session 1', 'session 2', 'session 3', 'session 4', 'session 5', 'session 6'];
    range(ZOOM_H).forEach(function (h) {
      html += K.it('asec-tc-z' + h, zx(h) + 2, 286, SESS[h], { w: zx(1) - zx(0) - 4, h: 30, cls: 'asec-box green asec-center' });
    });
    html += K.it('asec-tc-zx', zx(ZLEAK), 322, '', { w: zx(Math.ceil(ZLEAK)) - zx(ZLEAK), h: 10, cls: 'asec-seg red' });
    html += K.it('asec-tc-zxt', zx(ZLEAK), 338, 'stolen at 2.4 h → dead at 3.0 h (<b>36 min</b>)', { cls: 'asec-lbl' });
    html += K.it('asec-tc-c0', 120, 282, '<span class="asec-h">long-term key</span><span class="asec-big">1,080 h</span>', { w: 200, cls: 'asec-box red asec-center' });
    html += K.it('asec-tc-c1', 340, 282, '<span class="asec-h">role session</span><span class="asec-big">≤ 1 h</span>', { w: 200, cls: 'asec-box green asec-center' });
    html += K.it('asec-tc-c2', 560, 282, '<span class="asec-h">difference</span><span class="asec-big">1,080× shorter</span>', { w: 210, cls: 'asec-box purple asec-center' });
    var CH = [['EC2', 'Instance profile via IMDSv2'], ['Lambda', 'Execution role'], ['ECS', 'Task role'], ['People', 'IAM Identity Center + MFA']];
    CH.forEach(function (c, i) {
      html += K.it('asec-tc-h' + i, 16 + i * 194, 282, '<span class="asec-h">' + c[0] + '</span>' + c[1], { w: 184, h: 58, cls: 'asec-box blue' });
    });
    html += K.moral('asec-tc-moral', 'Give code and people roles, not keys: credentials that expire limit the damage');
    var zid = range(ZOOM_H).map(function (h) { return 'asec-tc-z' + h; });
    var render = function (a, s) {
      var on = ['asec-tc-l0', 'asec-tc-l1', 'asec-tc-ax', 'asec-tc-t0', 'asec-tc-t1', 'asec-tc-t2', 'asec-tc-t3'];
      if (s >= 1) on.push('asec-tc-k', 'asec-tc-kt');
      if (s >= 2) on.push('asec-tc-r', 'asec-tc-rt');
      if (s >= 3) on.push('asec-tc-m0');
      if (s >= 4) on.push('asec-tc-m1', 'asec-tc-kx', 'asec-tc-kxt');
      if (s >= 5) on.push('asec-tc-rx', 'asec-tc-rxt');
      if (s === 5) on = on.concat(zid, ['asec-tc-zl', 'asec-tc-zx', 'asec-tc-zxt']);
      if (s === 6) on.push('asec-tc-c0', 'asec-tc-c1', 'asec-tc-c2');
      if (s >= 7) on.push('asec-tc-h0', 'asec-tc-h1', 'asec-tc-h2', 'asec-tc-h3');
      if (s >= 8) on.push('asec-tc-moral');
      K.paint(a, on);
      zid.forEach(function (id, h) { tone(a, id, h === Math.floor(ZLEAK) ? 'red' : 'green'); });
    };
    S.push({
      level: 'core', id: 'temp-creds', title: 'Roles and Temporary Credentials', pillar: 'Identity', file: 'credentials.py',
      tag: 'A long-term access key works until someone rotates it. A <b>role</b> hands out <b>temporary credentials</b> that expire on their own, so a leak does far less harm.',
      code: [
        '# How long is a stolen credential useful? (fictional incident)',
        'LEAK_DAY, FOUND_DAY = 30, 75',
        '',
        '# IAM user access key (AKIA...): valid until someone rotates it',
        'key_window_h = (FOUND_DAY - LEAK_DAY) * 24',
        '',
        '# Role session from STS AssumeRole (ASIA...): expires by itself',
        'SESSION_S = 3600            # default 1 hour (15 min to 12 h)',
        'role_window_h = SESSION_S / 3600',
        '',
        'print(key_window_h)                  # 1080',
        'print(role_window_h)                 # 1.0',
        'print(key_window_h / role_window_h)  # 1080.0',
        '',
        '# Workloads: EC2 instance profile, Lambda execution role',
        '# People: IAM Identity Center + MFA, no long-lived keys'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0], say: 'Two ways to give a program AWS access, on the same 90-day timeline: an <b>IAM user key</b> and an <b>IAM role</b>.', run: function (a) { render(a, 0); }, wait: 3000 },
        { line: [3], say: 'An IAM user’s <b>access key</b> (it starts with <code>AKIA</code>) never expires. It works until a person rotates or deletes it.', run: function (a) { render(a, 1); }, wait: 3400 },
        { line: [6, 7], say: 'A <b>role</b> is assumed through STS. It returns a key (<code>ASIA…</code>), a secret and a <b>session token</b> that expire, by default after one hour.', run: function (a) { render(a, 2); }, wait: 3600 },
        { line: [1], say: 'On day 30 a developer pushes a config file with credentials to a public repository. Bots scan for these within minutes.', run: function (a) { render(a, 3); a.flash('asec-tc-m0'); }, wait: 3400 },
        { line: [1, 4, 10], say: 'The long-term key keeps working until the leak is found on day 75: <b>45 days, 1,080 hours</b> of access.', run: function (a) { render(a, 4); }, wait: 3600 },
        { line: [7, 8, 11], say: 'A stolen session token dies when its session ends. Stolen 2.4 hours in, it is useless 36 minutes later.', run: function (a) { render(a, 5); }, wait: 3600 },
        { line: [10, 11, 12], say: 'Same leak, very different damage: the exposure window is <b>1,080 times</b> shorter with a role.', run: function (a) { render(a, 6); }, wait: 3400 },
        { line: [14, 15], say: 'Workloads get roles built in: <b>instance profiles</b>, <b>execution roles</b>, <b>task roles</b>. People sign in with <b>IAM Identity Center</b> and MFA.', run: function (a) { render(a, 7); }, wait: 3800 },
        { line: [14, 15], say: 'Rule of thumb: if you are creating an access key, first ask which role could do the job instead.', run: function (a) { render(a, 8); }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'shared-resp': {
      facts: [['Security of the cloud', 'AWS: facilities, hardware, hosts, hypervisor, the managed service itself'],
        ['Security in the cloud', 'You: data, IAM, network settings, encryption choices, your code and (on EC2) the OS'],
        ['Managed service', 'AWS runs more layers (RDS, Lambda, S3), so you patch less, but data and access stay yours'],
        ['AWS Artifact', 'Where AWS publishes its own audit reports (SOC, ISO) as evidence for its side']],
      pitfalls: ['Assuming “it is on AWS, so it is secure”: AWS cannot stop you from making a bucket public.',
        'Forgetting that the EC2 guest OS is yours to patch, just like a server in your own data centre.',
        'Using AWS audit reports as proof of your own controls; they only cover AWS’s side.'],
      uses: ['Deciding who patches what when choosing between EC2, containers and serverless.',
        'Answering a client security questionnaire: which controls come from AWS and which from your team.'],
      interview: [{ q: 'Explain the shared responsibility model in one minute.', a: 'AWS secures the infrastructure that runs the services; the customer secures what they build and store on it: data, identities, configuration, and the OS when they run their own servers. The more managed the service, the more AWS takes on, but data and access are always the customer’s.' },
        { q: 'Who patches the OS of an RDS database?', a: 'AWS does. The customer still chooses the maintenance window, upgrades major engine versions, and controls users, network access and encryption.' }]
    },
    'iam-eval': {
      facts: [['Implicit deny', 'The default answer when no statement allows the request'],
        ['Explicit deny', 'A matching Deny statement; it overrides every Allow'],
        ['Statement', 'Effect + Action + Resource (+ optional Condition)'],
        ['Policy types', 'Identity, resource, SCP, permission boundary, session policy, ACL']],
      pitfalls: ['Thinking a broad Allow such as <code>s3:*</code> can override a Deny. It never can.',
        'Expecting the order of statements to matter. IAM collects every match first.',
        'Forgetting that across accounts both sides must allow: the caller’s identity policy and the resource policy.'],
      uses: ['Adding a guard Deny (for example on deleting backups) that no team policy can undo.',
        'Reading an AccessDenied error: was it an explicit Deny, or did nothing allow it?'],
      interview: [{ q: 'A user has AdministratorAccess but cannot delete a bucket. Why?', a: 'Some policy has an explicit Deny that matches, for example an SCP, a permission boundary or the bucket policy. Explicit Deny beats any Allow.' },
        { q: 'What is the difference between implicit and explicit deny?', a: 'Implicit deny means nothing allowed the request; adding an Allow fixes it. Explicit deny means a Deny statement matched; no Allow can fix it, you must change the Deny.' }]
    },
    'temp-creds': {
      facts: [['AKIA…', 'Prefix of a long-term access key ID (IAM user or root)'],
        ['ASIA…', 'Prefix of a temporary access key ID from STS'],
        ['AssumeRole', 'STS call that returns temporary credentials; 15 minutes up to the role’s maximum (at most 12 hours)'],
        ['Instance profile', 'Gives an EC2 instance a role; the SDK fetches and refreshes credentials from the instance metadata service'],
        ['IMDSv2', 'Session-based metadata service; makes credential theft through SSRF much harder']],
      pitfalls: ['Copying an access key into an EC2 instance or container instead of attaching a role.',
        'Creating access keys for the root user. Root should have MFA and no access keys at all.',
        'Deleting a leaked key before checking what it did. Deactivate it first, then investigate.'],
      uses: ['CI pipelines that assume a deploy role through OIDC instead of storing keys as secrets.',
        'Developers signing in through IAM Identity Center and getting short sessions per account.'],
      interview: [{ q: 'Why are roles safer than access keys?', a: 'Role credentials are temporary and rotated automatically, so a stolen copy expires quickly. Long-term keys stay valid until someone rotates them, which often means weeks or months of exposure.' },
        { q: 'How does code on EC2 get credentials without a key in its config?', a: 'Attach an instance profile with a role. The SDK reads temporary credentials from the instance metadata service (use IMDSv2) and refreshes them before they expire.' }]
    }
  });
})();
