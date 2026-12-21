/* Cloud Computing track — advanced lessons (CDN, IAM least privilege, disaster recovery).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so deep links land on the same picture as live playback. CSS lives in advanced.css (xcl-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var path = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '"/>'; };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b id="' + id + '-b">' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'xcl-box ' + (cls || 'gray') });
  };
  var kv = function (id, k, v) { return '<div class="xcl-kv" id="' + id + '"><i>' + k + '</i><b id="' + id + '-v">' + v + '</b></div>'; };

  var S = [];

  /* ======================= A1. CDN & Edge Caching ======================= */
  var POPS = ['Tokyo', 'London', 'São Paulo'];
  var EY = [56, 170, 284];                       /* edge card tops */
  var TTL = 3600;
  /* illustrative latencies (ms): user → nearest edge is short, edge → origin crosses oceans */
  var LAT = [['Tokyo · miss', 190, 'red'], ['Tokyo · hit', 12, 'green'], ['London · miss', 95, 'amber']];
  var LMAX = 200;
  var edge = function (k) {
    var e = 'cdn-e' + k;
    return I(e, 186, EY[k], '<div class="hd">edge · ' + POPS[k] + '<span class="xcl-st gray" id="' + e + '-st">empty</span></div>' +
      kv(e + '-c', 'cached', '—') + kv(e + '-t', 'TTL', '—'), { w: 220, cls: 'card blue hidden' });
  };
  var st = function (a, k, text, t) { a.text('cdn-e' + k + '-st', text); tone(a, 'cdn-e' + k + '-st', t); };
  var cache = function (a, k, obj, ttl, t) {
    a.set('cdn-e' + k + '-c-v', obj); a.set('cdn-e' + k + '-t-v', ttl);
    tone(a, 'cdn-e' + k + '-c', t); tone(a, 'cdn-e' + k + '-t', t);
  };
  var EO = [[107, 100], [221, 120], [335, 140]];  /* edge → origin wire y (start, end) */

  S.push({
    id: 'cdn', title: 'CDN & Edge Caching', pillar: 'Delivery', file: 'cdn.sh', lang: 'shell',
    tag: 'Copies of your content wait at <b>edge locations</b> near users: one slow trip to the origin, then fast local hits.',
    code: [
      '# origin tells caches how long to keep it',
      '$ aws s3 cp app.js s3://site/app.js \\',
      '    --cache-control max-age=3600',
      '# 1st request in Tokyo: edge MISS',
      '$ curl -sI https://cdn.example.com/app.js',
      'cache-control: max-age=3600',
      'x-cache: Miss from cloudfront',
      '# 2nd request: HIT, served by the edge',
      '$ curl -sI https://cdn.example.com/app.js',
      'x-cache: Hit from cloudfront',
      'age: 42',
      '# new deploy? purge old copies at edges',
      '$ aws cloudfront create-invalidation \\',
      '    --distribution-id E2EXAMPLE123 \\',
      '    --paths "/app.js"',
      '# better: hashed names, cached a year',
      '# app.3f9a1c.js',
      '#   Cache-Control: max-age=31536000,',
      '#                  immutable',
      '# index.html',
      '#   Cache-Control: no-cache'
    ].join('\n'),
    html: svg(
      range(3).map(function (k) { return wire('cdn-wu' + k, 'M 150 ' + (EY[k] + 51) + ' L 184 ' + (EY[k] + 51)); }).join('') +
      range(3).map(function (k) {
        return wire('cdn-wo' + k, 'M 406 ' + EO[k][0] + ' C 476 ' + EO[k][0] + ', 476 ' + EO[k][1] + ', 544 ' + EO[k][1], { marker: 'none', cls: 'xcl-long' });
      }).join('')) +
      range(3).map(function (k) { return box('cdn-u' + k, 20, EY[k] + 21, 130, 60, 'user', POPS[k], 'gray hidden'); }).join('') +
      range(3).map(edge).join('') +
      I('cdn-o', 546, 56, '<div class="hd">origin · us-east</div>' + kv('cdn-o-o', 'object', 'app.js v1') +
        '<div class="xcl-eq">Cache-Control: max-age=' + TTL + '</div>', { w: 234, cls: 'card purple hidden' }) +
      I('cdn-lat', 546, 196, '<div class="hd">latency <small class="xcl-hs">illustrative</small></div>' +
        LAT.map(function (r, k) {
          return '<div class="xcl-lat hidden" id="cdn-l' + k + '"><i>' + r[0] + '</i><span class="xcl-track"><i class="' + r[2] + '" style="width:' +
            (r[1] / LMAX * 100).toFixed(1) + '%"></i></span><b>' + r[1] + ' ms</b></div>';
        }).join(''), { w: 234, cls: 'card gray hidden' }) +
      I('cdn-ver', 546, 196, '<div class="hd">cache by file type</div>' +
        '<div class="xcl-vr green"><b>app.3f9a1c.js</b><small>max-age=31536000, immutable</small></div>' +
        '<div class="xcl-vr amber"><b>index.html</b><small>no-cache · revalidate</small></div>' +
        '<div class="xcl-note">new build → new name → no purge</div>', { w: 234, cls: 'card green hidden' }) +
      moral(398, 'Serve from the edge near the user — control freshness with Cache-Control'),
    steps: [
      { line: [0, 1, 2], say: 'The origin stores <code>app.js</code> with <code>Cache-Control: max-age=' + TTL + '</code>: caches may keep it for an hour.', run: function (a) {
        a.show(ids('cdn-u', 3) + ' ' + ids('cdn-e', 3) + ' cdn-o'); a.draw(ids('cdn-wu', 3));
        a.add('cdn-o', 'glow');
      }, wait: 2500 },
      { line: [3, 4], say: 'A user in Tokyo is routed to the <b>nearest edge</b>; its cache is empty, so it is a <b>miss</b>.', run: function (a) {
        a.rm('cdn-o', 'glow');
        a.send('cdn-u0', 'cdn-e0', 'GET app.js', 'xcl-pk');
        a.later(700, function () { st(a, 0, 'MISS', 'red'); a.add('cdn-e0', 'glow'); });
      }, wait: 2300 },
      { line: [5, 6], say: 'The edge fetches it from the distant origin, keeps a copy for <b>' + TTL + ' s</b> and returns it: ~' + LAT[0][1] + ' ms.', run: function (a) {
        a.rm('cdn-e0', 'glow'); a.draw('cdn-wo0');
        a.send('cdn-e0', 'cdn-o', 'GET', 'xcl-pk');
        a.later(800, function () {
          a.send('cdn-o', 'cdn-e0', 'app.js v1', 'ok');
          a.later(750, function () {
            cache(a, 0, 'app.js v1', TTL + ' s', 'green');
            a.send('cdn-e0', 'cdn-u0', 'app.js', 'ok');
            a.show('cdn-lat cdn-l0');
          });
        });
      }, wait: 3000 },
      { line: [7, 8, 9, 10], say: 'The next Tokyo request is a <b>hit</b>: served by the edge in ~' + LAT[1][1] + ' ms, no trip to the origin (<code>age: 42</code>).', run: function (a) {
        a.send('cdn-u0', 'cdn-e0', 'GET app.js', 'xcl-pk');
        a.later(700, function () {
          st(a, 0, 'HIT', 'green'); a.add('cdn-e0', 'glow');
          a.send('cdn-e0', 'cdn-u0', 'app.js', 'ok');
          a.set('cdn-e0-t-v', (TTL - 42) + ' s');
          a.show('cdn-l1');
        });
      }, wait: 2800 },
      { line: [3, 4, 6], say: 'Every edge has its <b>own</b> cache: London and São Paulo each miss once, then serve their users locally.', run: function (a) {
        a.rm('cdn-e0', 'glow'); a.draw('cdn-wo1 cdn-wo2');
        [1, 2].forEach(function (k) {
          a.send('cdn-u' + k, 'cdn-e' + k, 'GET', 'xcl-pk');
          a.later(700, function () {
            st(a, k, 'MISS', 'red');
            a.send('cdn-e' + k, 'cdn-o', 'GET', 'xcl-pk');
            a.later(800, function () { a.send('cdn-o', 'cdn-e' + k, 'v1', 'ok'); a.later(700, function () { cache(a, k, 'app.js v1', TTL + ' s', 'green'); }); });
          });
        });
        a.show('cdn-l2');
      }, wait: 3200 },
      { line: [11], say: 'You deploy <b>v2</b> to the origin, but every edge keeps serving <b>v1</b> until its TTL runs out.', run: function (a) {
        a.set('cdn-o-o-v', 'app.js v2'); a.add('cdn-o', 'glow');
        range(3).forEach(function (k) { st(a, k, 'STALE', 'amber'); tone(a, 'cdn-e' + k + '-c', 'amber'); });
        a.send('cdn-u2', 'cdn-e2', 'GET', 'xcl-pk');
        a.later(700, function () { a.send('cdn-e2', 'cdn-u2', 'v1 (old)', 'bad'); });
      }, wait: 2800 },
      { line: [12, 13, 14], say: 'An <b>invalidation</b> purges <code>/app.js</code> at every edge; the next request misses and pulls <b>v2</b>.', run: function (a) {
        a.rm('cdn-o', 'glow');
        range(3).forEach(function (k) {
          a.send('cdn-o', 'cdn-e' + k, 'purge', 'bad');
          a.later(750, function () { st(a, k, 'empty', 'gray'); cache(a, k, '—', '—', ''); });
        });
        a.later(1100, function () {
          a.send('cdn-u0', 'cdn-e0', 'GET', 'xcl-pk');
          a.later(700, function () {
            st(a, 0, 'MISS', 'red'); a.send('cdn-o', 'cdn-e0', 'app.js v2', 'ok');
            a.later(750, function () { cache(a, 0, 'app.js v2', TTL + ' s', 'green'); });
          });
        });
      }, wait: 3600 },
      { line: [15, 16, 17, 18, 19, 20], say: 'Better: put a content hash in file names and cache them for a year; only <code>index.html</code> is revalidated.', run: function (a) {
        a.hide('cdn-lat'); a.show('cdn-ver'); a.add('cdn-ver', 'glow');
      }, wait: 3000 },
      { say: 'Edges cut latency and origin load; <code>Cache-Control</code> and invalidation decide how fresh the copies are.', run: function (a) {
        a.rm('cdn-ver', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A2. IAM & Least Privilege ======================= */
  var GX = [248, 400, 552];                     /* evaluation gate x (w 132) */
  var GATES = [['1 · explicit Deny?', '—'], ['2 · any Allow?', '—'], ['3 · otherwise', 'implicit deny']];
  var evalIds = 'iam-req ' + ids('iam-g', 3) + ' iam-res';
  var gate = function (a, k, sub, t) { a.text('iam-g' + k + '-s', sub); tone(a, 'iam-g' + k, t); a.rm('iam-g' + k, 'glow dim'); };
  var request = function (a, act, res) {
    a.show(evalIds); a.draw(ids('iam-a', 3));
    a.set('iam-req-a', act); a.text('iam-req-r', res);
    range(3).forEach(function (k) { gate(a, k, GATES[k][1], 'gray'); });
    a.text('iam-res', '…'); tone(a, 'iam-res', 'gray');
    a.send('iam-req', 'iam-g0', act.replace('s3:', ''), 'xcl-pk');
  };
  var verdict = function (a, text, t) { a.set('iam-res', text); tone(a, 'iam-res', t); };
  var polRow = function (k, eff, act, res, cls) {
    return '<div class="xcl-pol ' + cls + '" id="iam-s' + k + '"><span id="iam-s' + k + '-e">' + eff + '</span><span id="iam-s' + k + '-a">' + act +
      '</span><span id="iam-s' + k + '-r">' + res + '</span></div>';
  };
  var scoped = function (a) {
    a.text('iam-pol-h', 'policy: ReadReports'); tone(a, 'iam-pol', 'green');
    a.text('iam-s0-a', 's3:GetObject'); a.text('iam-s0-r', 'reports/*'); a.show('iam-s1');
    a.rm('iam-b1 iam-b2 iam-o0 iam-o1', 'xcl-risk');
  };

  S.push({
    id: 'iam-least-privilege', title: 'IAM & Least Privilege', pillar: 'Security', file: 'iam.sh', lang: 'shell',
    tag: 'Grant each identity <b>only</b> the actions and resources it needs — and give machines <b>temporary</b> credentials, not keys.',
    code: [
      '# least privilege: read ONE bucket only',
      '$ cat > read.json <<\'EOF\'',
      '{',
      '  "Version": "2012-10-17",',
      '  "Statement": [{',
      '    "Effect": "Allow",',
      '    "Action": "s3:GetObject",',
      '    "Resource": "arn:aws:s3:::reports/*"',
      '  }, {',
      '    "Effect": "Deny",',
      '    "Action": "s3:GetObject",',
      '    "Resource":',
      '      "arn:aws:s3:::reports/hr/*"',
      '  }]',
      '}',
      'EOF',
      '# never: "Action": "*", "Resource": "*"',
      '$ aws iam create-policy \\',
      '    --policy-name ReadReports \\',
      '    --policy-document file://read.json',
      '# a role for the VM, not access keys',
      '$ aws iam create-role --role-name app \\',
      '    --assume-role-policy-document \\',
      '    file://trust-ec2.json',
      '$ aws iam attach-role-policy \\',
      '    --role-name app \\',
      '    --policy-arn "$READ_REPORTS_ARN"',
      '# VM gets it via an instance profile',
      '$ aws sts get-caller-identity',
      '# → assumed-role/app/i-0abc (temporary)',
      '$ aws s3 cp s3://reports/q3.csv .  # ok',
      '$ aws s3 rm s3://reports/q3.csv  # denied',
      '$ aws s3 cp s3://reports/hr/pay.csv .'
    ].join('\n'),
    html: svg(
      wire('iam-w0', 'M 200 104 L 220 104', { marker: 'none' }) +
      wire('iam-w1', 'M 552 104 L 574 104') +
      wire('iam-a0', 'M 224 290 L 246 290') +
      wire('iam-a1', 'M 380 290 L 398 290') +
      wire('iam-a2', 'M 532 290 L 550 290')) +
      I('iam-vm', 20, 56, '<div class="hd">VM · i-0abc</div>' + kv('iam-vm-r', 'role', 'app') + kv('iam-vm-c', 'creds', '—'), { w: 180, cls: 'card gray hidden' }) +
      I('iam-pol', 222, 56, '<div class="hd" id="iam-pol-h">policy: ReadReports</div>' +
        '<div class="xcl-pol xcl-th"><span>Effect</span><span>Action</span><span>Resource</span></div>' +
        polRow(0, 'Allow', 's3:GetObject', 'reports/*', 'green hidden') +
        polRow(1, 'Deny', 's3:GetObject', 'reports/hr/*', 'red hidden'), { w: 330, cls: 'card green hidden' }) +
      I('iam-bk', 576, 56, '<div class="hd">bucket: reports</div>' +
        '<div class="xcl-obj" id="iam-o0">q3.csv</div><div class="xcl-obj" id="iam-o1">hr/pay.csv</div>' +
        '<div class="xcl-other"><i>other buckets</i><span class="xcl-tag" id="iam-b1">billing</span><span class="xcl-tag" id="iam-b2">backups</span></div>',
        { w: 204, cls: 'card blue hidden' }) +
      I('iam-ev', 20, 216, '', { w: 760, h: 164, cls: 'xcl-panel hidden' }) +
      I('iam-evt', 36, 224, 'request evaluation · explicit Deny › Allow › implicit deny', { cls: 'label hidden' }) +
      I('iam-req', 36, 258, '<small>request</small><b id="iam-req-a">s3:GetObject</b><span id="iam-req-r">reports/q3.csv</span>', { w: 186, h: 64, cls: 'xcl-req hidden' }) +
      range(3).map(function (k) { return box('iam-g' + k, GX[k], 258, 132, 64, GATES[k][0], GATES[k][1], 'gray hidden'); }).join('') +
      I('iam-res', 36, 336, '…', { w: 648, cls: 'xcl-res gray hidden' }) +
      I('iam-key', 36, 248, '<div class="hd">long-lived access key</div>' + kv('iam-key-i', 'id', 'AKIA…7EXAMPLE') + kv('iam-key-x', 'expires', 'never') +
        '<div class="xcl-note">leaks via code, CI logs, laptops</div>', { w: 340, cls: 'card red hidden' }) +
      I('iam-sts', 412, 248, '<div class="hd">role credentials (STS)</div>' + kv('iam-sts-i', 'id', 'ASIA… temporary') + kv('iam-sts-x', 'expires', 'in hours · rotated') +
        '<div class="xcl-note">nothing stored in code or on disk</div>', { w: 352, cls: 'card green hidden' }) +
      moral(398, 'Least privilege: exact actions, exact resources, temporary credentials'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6, 7], say: 'A policy grants exactly one action on one bucket: <code>s3:GetObject</code> on <code>reports/*</code>.', run: function (a) {
        a.show('iam-vm iam-pol iam-bk iam-s0'); a.draw('iam-w0 iam-w1'); a.add('iam-s0', 'glow');
      }, wait: 2600 },
      { line: [8, 9, 10, 11, 12, 17, 18, 19], say: 'A second statement explicitly <b>denies</b> the <code>hr/</code> folder inside that bucket.', run: function (a) {
        a.rm('iam-s0', 'glow'); a.show('iam-s1'); a.add('iam-s1', 'glow');
      }, wait: 2400 },
      { line: [30], say: '<code>GetObject q3.csv</code>: no Deny matches, the Allow does → <b>allowed</b>.', run: function (a) {
        a.rm('iam-s1', 'glow'); a.show('iam-ev iam-evt');
        request(a, 's3:GetObject', 'reports/q3.csv');
        a.later(500, function () { gate(a, 0, 'no match', 'gray'); });
        a.later(900, function () { gate(a, 1, 'Allow matches', 'green'); a.add('iam-g1', 'glow'); a.add('iam-s0', 'glow'); });
        a.later(1300, function () { a.add('iam-g2', 'dim'); verdict(a, 'ALLOW · statement 1 grants it', 'green'); a.add('iam-o0', 'xcl-ok'); });
      }, wait: 3000 },
      { line: [31], say: '<code>DeleteObject</code>: nothing allows it, so it falls through to the default <b>implicit deny</b>.', run: function (a) {
        a.rm('iam-s0', 'glow'); a.rm('iam-o0', 'xcl-ok');
        request(a, 's3:DeleteObject', 'reports/q3.csv');
        a.later(500, function () { gate(a, 0, 'no match', 'gray'); });
        a.later(900, function () { gate(a, 1, 'no match', 'gray'); });
        a.later(1300, function () { gate(a, 2, 'implicit deny', 'red'); a.add('iam-g2', 'glow'); verdict(a, 'DENY · implicit: nothing allows it', 'red'); });
      }, wait: 3000 },
      { line: [32, 9, 10, 11, 12], say: '<code>GetObject hr/pay.csv</code> matches the Allow <b>and</b> the Deny: an <b>explicit deny always wins</b>.', run: function (a) {
        request(a, 's3:GetObject', 'reports/hr/pay.csv');
        a.later(500, function () { gate(a, 0, 'Deny matches', 'red'); a.add('iam-g0', 'glow'); a.add('iam-s1', 'glow'); });
        a.later(900, function () { gate(a, 1, 'Allow overridden', 'amber'); a.add('iam-g1 iam-g2', 'dim'); });
        a.later(1300, function () { verdict(a, 'DENY · explicit Deny beats any Allow', 'red'); a.add('iam-o1', 'xcl-no'); });
      }, wait: 3200 },
      { line: [16], say: 'An <code>"Action": "*"</code> on <code>"Resource": "*"</code> policy “just works” — and lets leaked credentials delete <b>everything</b>.', run: function (a) {
        a.rm('iam-s1', 'glow'); a.rm('iam-o1', 'xcl-no');
        a.text('iam-pol-h', 'policy: AdminLike'); tone(a, 'iam-pol', 'red');
        a.text('iam-s0-a', '*'); a.text('iam-s0-r', '*'); a.hide('iam-s1');
        request(a, 's3:DeleteObject', 'backups/db.dump');
        a.later(500, function () { gate(a, 0, 'no match', 'gray'); });
        a.later(900, function () { gate(a, 1, 'Allow * matches', 'red'); a.add('iam-g1', 'glow'); a.add('iam-g2', 'dim'); });
        a.later(1300, function () { verdict(a, 'ALLOW · blast radius = every bucket, every action', 'red'); a.add('iam-b1 iam-b2 iam-o0 iam-o1', 'xcl-risk'); });
      }, wait: 3200 },
      { line: [20], say: 'Long-lived <b>access keys</b> never expire: once leaked in code or logs they work until someone revokes them.', run: function (a) {
        scoped(a);
        a.hide(evalIds); a.rm(ids('iam-a', 3), 'drawn');
        a.text('iam-evt', 'credentials for the VM');
        a.show('iam-key'); a.add('iam-key', 'glow'); a.set('iam-vm-c-v', 'AKIA… key');
        tone(a, 'iam-vm-c', 'red');
      }, wait: 2800 },
      { line: [21, 22, 23, 24, 25, 26, 27, 28, 29], say: 'Instead the VM <b>assumes a role</b>: it receives temporary credentials that are rotated automatically.', run: function (a) {
        a.rm('iam-key', 'glow'); a.add('iam-key', 'xcl-bad');
        a.show('iam-sts');
        a.send('iam-vm', 'iam-sts', 'AssumeRole', 'xcl-pk');
        a.later(800, function () {
          a.send('iam-sts', 'iam-vm', 'temp creds', 'ok');
          a.later(700, function () { a.set('iam-vm-c-v', 'temp · hours'); tone(a, 'iam-vm-c', 'green'); a.add('iam-sts', 'glow'); });
        });
      }, wait: 3000 },
      { say: 'Start from <b>nothing</b> (implicit deny), allow only what is needed, and let roles hand out short-lived credentials.', run: function (a) {
        a.rm('iam-sts', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A3. Disaster Recovery ======================= */
  var bx = function (h) { return Math.round(80 + h * 110); };   /* hour offset from 10:00 → x */
  var clock = function (h) { var m = Math.round(h * 60); return (10 + Math.floor(m / 60)) + ':' + String(m % 60).padStart(2, '0'); };
  var BK = [0, 2], OUT = 3.5, BACK = 5.5;          /* backups 10:00 + 12:00, outage 13:30, recovered 15:30 */
  var RPO_H = OUT - BK[BK.length - 1], RTO_H = BACK - OUT;   /* 1.5 h, 2 h */
  var AY = 180;                                     /* timeline axis y */
  var STRAT = [
    ['Backup &amp; restore', 'backups only', 'hours', 'hours+', 18, '$'],
    ['Pilot light', 'data copy, servers off', 'minutes', '10s of min', 40, '$$'],
    ['Warm standby', 'small full copy running', 'seconds', 'minutes', 66, '$$$'],
    ['Active-active', 'full copy serving', '≈ 0', '≈ 0', 100, '$$$$']
  ];
  var LAG = '≈ 5 s';                                /* async replication lag (illustrative) */
  var tlIds = 'dr-tl dr-tlt ' + ids('dr-t', 7) + ' ' + ids('dr-bp', BK.length) + ' ' + ids('dr-bl', BK.length) +
    ' dr-xp dr-xl dr-rp dr-rl dr-rpo dr-rpon dr-rto dr-rton';
  var tlSvg = 'dr-ax dr-g0 dr-g1 dr-g2';

  S.push({
    id: 'disaster-recovery', title: 'Disaster Recovery', pillar: 'Resilience', file: 'failover.tf', lang: 'hcl',
    tag: 'Decide how much data (<b>RPO</b>) and time (<b>RTO</b>) you can lose — then pay for a standby that meets it.',
    code: [
      '# RPO: max data loss   (time since copy)',
      '# RTO: max downtime    (time to recover)',
      '# cheapest/slowest → priciest/fastest:',
      '# backup & restore · pilot light ·',
      '# warm standby · multi-site active-active',
      '# here: warm standby in west + DNS',
      'locals {',
      '  hc_id = aws_route53_health_check.hc.id',
      '}',
      'resource "aws_route53_health_check" "hc" {',
      '  fqdn              = "east.example.com"',
      '  type              = "HTTPS"',
      '  resource_path     = "/health"',
      '  request_interval  = 30',
      '  failure_threshold = 3',
      '}',
      'resource "aws_route53_record" "primary" {',
      '  zone_id         = var.zone_id',
      '  name            = "app.example.com"',
      '  type            = "CNAME"',
      '  ttl             = 60',
      '  records         = ["east.example.com"]',
      '  set_identifier  = "east"',
      '  health_check_id = local.hc_id',
      '  failover_routing_policy {',
      '    type = "PRIMARY"',
      '  }',
      '}',
      'resource "aws_route53_record" "standby" {',
      '  zone_id        = var.zone_id',
      '  name           = "app.example.com"',
      '  type           = "CNAME"',
      '  ttl            = 60',
      '  records        = ["west.example.com"]',
      '  set_identifier = "west"',
      '  failover_routing_policy {',
      '    type = "SECONDARY"',
      '  }',
      '}',
      '# DB: async replica in west (RPO ≈ lag)',
      '# failover: promote it, scale west up'
    ].join('\n'),
    html: svg(
      path('dr-ax', 'M 60 ' + AY + ' L 760 ' + AY, 'xcl-axis xcl-off') +
      path('dr-g0', 'M ' + bx(BK[1]) + ' ' + (AY + 6) + ' L ' + bx(BK[1]) + ' 256', 'xcl-guide xcl-off') +
      path('dr-g1', 'M ' + bx(OUT) + ' ' + (AY + 6) + ' L ' + bx(OUT) + ' 304', 'xcl-guide xcl-off') +
      path('dr-g2', 'M ' + bx(BACK) + ' ' + (AY + 6) + ' L ' + bx(BACK) + ' 304', 'xcl-guide xcl-off') +
      path('dr-rep', 'M 670 148 L 670 254', 'xcl-flow xcl-off') +
      wire('dr-wu', 'M 140 202 L 162 202') +
      wire('dr-we', 'M 332 186 C 352 186, 352 116, 374 116') +
      wire('dr-ww', 'M 332 222 C 352 222, 352 286, 374 286')) +
      /* --- timeline --- */
      I('dr-tl', 20, 56, '', { w: 760, h: 270, cls: 'xcl-panel hidden' }) +
      I('dr-tlt', 36, 66, 'one regional outage on a timeline', { cls: 'label hidden' }) +
      range(7).map(function (h) { return I('dr-t' + h, bx(h) - 24, AY + 10, clock(h), { w: 48, cls: 'xcl-tick hidden' }); }).join('') +
      BK.map(function (h, k) {
        return I('dr-bp' + k, bx(h) - 7, AY - 7, '', { w: 14, h: 14, cls: 'xcl-pt blue hidden' }) +
          I('dr-bl' + k, bx(h) - 40, AY - 40, 'backup', { w: 80, cls: 'xcl-val blue hidden' });
      }).join('') +
      I('dr-xp', bx(OUT) - 7, AY - 7, '', { w: 14, h: 14, cls: 'xcl-pt red hidden' }) +
      I('dr-xl', bx(OUT) - 45, AY - 40, 'outage', { w: 90, cls: 'xcl-val red hidden' }) +
      I('dr-rp', bx(BACK) - 7, AY - 7, '', { w: 14, h: 14, cls: 'xcl-pt green hidden' }) +
      I('dr-rl', bx(BACK) - 50, AY - 40, 'serving again', { w: 100, cls: 'xcl-val green hidden' }) +
      I('dr-rpo', bx(BK[1]), 236, 'RPO = ' + RPO_H + ' h', { w: bx(OUT) - bx(BK[1]), h: 34, cls: 'xcl-band red hidden' }) +
      I('dr-rpon', 36, 244, 'writes since the last backup are lost', { w: bx(BK[1]) - 48, cls: 'xcl-bn hidden' }) +
      I('dr-rto', bx(OUT), 284, 'RTO = ' + RTO_H + ' h', { w: bx(BACK) - bx(OUT), h: 34, cls: 'xcl-band amber hidden' }) +
      I('dr-rton', 36, 292, 'users get errors until recovery', { w: bx(OUT) - 48, cls: 'xcl-bn hidden' }) +
      /* --- strategies --- */
      I('dr-tbl', 20, 56, '<div class="hd">DR strategies <small class="xcl-hs">typical targets</small></div>' +
        '<div class="xcl-tr xcl-th"><span>strategy</span><span>DR region runs</span><span>RPO</span><span>RTO</span><span>cost</span></div>' +
        STRAT.map(function (r, k) {
          return '<div class="xcl-tr hidden" id="dr-r' + k + '"><span><b>' + r[0] + '</b></span><span>' + r[1] + '</span><span>' + r[2] + '</span><span>' + r[3] +
            '</span><span class="xcl-cost"><span class="xcl-track"><i class="amber" style="width:' + r[4] + '%"></i></span><b>' + r[5] + '</b></span></div>';
        }).join('') +
        '<div class="xcl-note hidden" id="dr-tf">more running in the DR region → higher cost, smaller RPO and RTO</div>',
        { w: 760, cls: 'card gray hidden' }) +
      /* --- architecture --- */
      box('dr-u', 20, 170, 120, 64, 'users', 'app.example.com', 'gray hidden') +
      I('dr-dns', 164, 146, '<div class="hd">DNS failover</div>' + kv('dr-dns-a', 'answer', 'east') + kv('dr-dns-t', 'TTL', '60 s'), { w: 168, cls: 'card blue hidden' }) +
      I('dr-hc', 164, 270, '<div class="hd">health check</div>' + kv('dr-hc-p', 'GET /health', '30 s') + kv('dr-hc-f', 'fails', '0 / 3'), { w: 168, cls: 'card gray hidden' }) +
      I('dr-res', 20, 262, '<div class="hd">result</div>' + kv('dr-res-p', 'RPO', LAG) + kv('dr-res-t', 'RTO', 'minutes'), { w: 128, cls: 'card green hidden' }) +
      I('dr-east', 356, 52, '<span class="region-l">region east · primary</span>', { w: 424, h: 158, cls: 'region xcl-reg hidden' }) +
      I('dr-west', 356, 222, '<span class="region-l">region west · warm standby</span>', { w: 424, h: 158, cls: 'region xcl-reg hidden' }) +
      box('dr-ea', 376, 86, 180, 60, 'app · 4 VMs', 'serving', 'green hidden') +
      box('dr-ed', 580, 86, 180, 60, 'DB primary', 'reads + writes', 'blue hidden') +
      box('dr-wa', 376, 256, 180, 60, 'app · 1 VM', 'scaled down', 'gray hidden') +
      box('dr-wd', 580, 256, 180, 60, 'DB replica', 'read-only · lag ' + LAG.replace('≈ ', ''), 'purple hidden') +
      I('dr-es', 376, 162, 'serving 100% of traffic', { cls: 'label hidden' }) +
      I('dr-ws', 376, 332, 'idle · 0% of traffic', { cls: 'label hidden' }) +
      moral(398, 'Pick RPO and RTO first — then pay for the cheapest strategy that meets them'),
    steps: [
      { line: [0], say: '<b>RPO</b>: how much data you can lose — writes since the last good copy, here ' + clock(BK[1]) + ' → ' + clock(OUT) + ' = <b>' + RPO_H + ' h</b>.', run: function (a) {
        a.show('dr-tl dr-tlt ' + ids('dr-t', 7) + ' ' + ids('dr-bp', BK.length) + ' ' + ids('dr-bl', BK.length) + ' dr-xp dr-xl');
        a.rm('dr-ax', 'xcl-off');
        a.later(700, function () { a.rm('dr-g0 dr-g1', 'xcl-off'); a.show('dr-rpo dr-rpon'); a.flash('dr-xp', 'shake'); });
      }, wait: 3000 },
      { line: [1], say: '<b>RTO</b>: how long you can be down — outage at ' + clock(OUT) + ', serving again at ' + clock(BACK) + ' = <b>' + RTO_H + ' h</b>.', run: function (a) {
        a.show('dr-rp dr-rl'); a.rm('dr-g2', 'xcl-off');
        a.later(400, function () { a.show('dr-rto dr-rton'); });
      }, wait: 2900 },
      { line: [2, 3, 4], say: 'Four strategies trade money for recovery: the more that already runs in the DR region, the smaller RPO and RTO.', run: function (a) {
        a.hide(tlIds); a.add(tlSvg, 'xcl-off');
        a.show('dr-tbl');
        STRAT.forEach(function (r, k) { a.later(250 + k * 350, function () { a.show('dr-r' + k); }); });
        a.later(1700, function () { a.show('dr-tf'); });
      }, wait: 3400 },
      { line: [5], say: '<b>Warm standby</b>: a scaled-down copy runs in another region with data replicating continuously.', run: function (a) {
        a.add('dr-r2', 'xcl-pick');
      }, wait: 2400 },
      { line: [5, 16, 21, 28, 39], say: 'Normal day: DNS answers <b>east</b>; the database replicates <b>asynchronously</b> to west, a few seconds behind.', run: function (a) {
        a.hide('dr-tbl');
        a.show('dr-u dr-dns dr-hc dr-east dr-west dr-ea dr-ed dr-wa dr-wd dr-es dr-ws');
        a.draw('dr-wu dr-we'); a.rm('dr-rep', 'xcl-off');
        a.send('dr-u', 'dr-dns', 'app?', 'xcl-pk');
        a.later(700, function () { a.send('dr-dns', 'dr-ea', 'east', 'ok'); });
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 13, 14, 15], say: 'Region east fails; the health check’s <code>/health</code> probe fails <b>3 times</b>, 30 s apart.', run: function (a) {
        a.add('dr-east', 'xcl-down'); a.flash('dr-east', 'shake');
        tone(a, 'dr-ea dr-ed', 'red'); a.text('dr-ea-s', 'unreachable'); a.text('dr-ed-s', 'unreachable');
        a.text('dr-es', 'region outage'); a.add('dr-rep', 'xcl-off');
        tone(a, 'dr-hc', 'amber');
        range(3).forEach(function (k) {
          a.later(300 + k * 550, function () {
            a.send('dr-hc', 'dr-ea', 'GET', 'bad');
            a.set('dr-hc-f-v', (k + 1) + ' / 3');
          });
        });
        a.later(300 + 3 * 550, function () { tone(a, 'dr-hc', 'red'); tone(a, 'dr-hc-f', 'red'); });
      }, wait: 3200 },
      { line: [22, 23, 24, 25, 34, 35, 36], say: 'DNS stops returning the unhealthy PRIMARY and answers the SECONDARY, <b>west</b>; clients switch within the 60 s TTL.', run: function (a) {
        a.add('dr-we', 'xcl-dead'); a.draw('dr-ww'); a.add('dr-ww', 'xcl-hot');
        a.set('dr-dns-a-v', 'west'); tone(a, 'dr-dns-a', 'green'); a.add('dr-dns', 'glow');
        a.send('dr-u', 'dr-dns', 'app?', 'xcl-pk');
        a.later(700, function () { a.send('dr-dns', 'dr-wa', 'west', 'ok'); });
      }, wait: 3000 },
      { line: [39, 40], say: 'Promote the replica and scale west up: RPO ≈ replication lag (seconds), RTO ≈ minutes.', run: function (a) {
        a.rm('dr-dns', 'glow');
        a.text('dr-wd-b', 'DB primary'); a.text('dr-wd-s', 'promoted · writes'); tone(a, 'dr-wd', 'green');
        a.text('dr-wa-b', 'app · 4 VMs'); a.text('dr-wa-s', 'serving'); tone(a, 'dr-wa', 'green');
        a.flash('dr-wa dr-wd', 'pulse');
        a.text('dr-ws', 'serving 100% of traffic'); a.add('dr-west', 'xcl-up');
        a.later(600, function () { a.show('dr-res'); a.add('dr-res', 'glow'); });
      }, wait: 3200 },
      { say: 'A standby only counts if you <b>test failover</b> regularly — targets drive the strategy, not the other way round.', run: function (a) {
        a.rm('dr-res', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_ADVANCED = S;
})();
