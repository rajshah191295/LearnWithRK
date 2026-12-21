/* Cloud Computing track — core lessons as looping, command-synced live animations.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage comes from the fixed data declared next to each scene, and every
 * step's end state is set directly (a.later runs immediately while fast-forwarding, always
 * called in time order), so a deep link lands on the same picture as live playback.
 * CSS lives in track.css (cl-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  /* a box with a bold title and a status line underneath (status text has id <id>-s) */
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b>' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'cl-box ' + (cls || 'gray') });
  };
  var status = function (a, id, t, text) { tone(a, id, t); a.set(id + '-s', text); };
  var zone = function (id, x, y, w, h, label, cls) {
    return I(id, x, y, '<span class="region-l">' + label + '</span>', { w: w, h: h, cls: 'region ' + (cls || '') });
  };
  /* n small request dots, gap ms apart; dest(i) returns the target id; optional hop in between */
  var dots = function (a, n, gap, from, dest, cls, hop) {
    range(n).forEach(function (i) {
      a.later(i * gap, function () {
        var d = dest(i);
        if (!d) return;
        if (hop) {
          a.send(from, hop, '', 'cl-dot ' + (cls || ''));
          a.later(600, function () { a.send(hop, d, '', 'cl-dot ' + (cls || '')); });
        } else a.send(from, d, '', 'cl-dot ' + (cls || ''));
      });
    });
  };

  var S = [];

  /* ======================= 1. Service Models ======================= */
  var LAY = ['Networking', 'Storage', 'Servers', 'Virtualization', 'OS', 'Runtime', 'Application', 'Data']; /* bottom → top */
  var ly = function (i) { return 62 + (7 - i) * 36; };          /* layer i top y (32 px tall, 4 px gap) */
  var by = function (k) { return 62 + (8 - k) * 36 - 3; };      /* boundary line top when the provider runs k layers */
  var MODELS = [
    { n: 'On-prem', k: 0, t: 'On-prem · your own data centre', b: 'You buy and run everything: power, hardware,<br>patching, scaling — all 8 layers.' },
    { n: 'IaaS', k: 4, t: 'IaaS · rent a virtual machine', b: 'Provider runs hardware + virtualization.<br>You run the OS and everything above it.' },
    { n: 'PaaS', k: 6, t: 'PaaS · push code to a platform', b: 'Platform runs the OS, runtime and scaling.<br>You ship only the app and its data.' },
    { n: 'SaaS', k: 8, t: 'SaaS · use finished software', b: 'Web mail, CRM, office suite: sign in and<br>configure — nothing to install or run.' }
  ];
  var smCol = function (c) {
    var m = MODELS[c];
    var cells = range(8).reverse().map(function (i) { return '<i class="' + (i < m.k ? 'cl-prov' : 'cl-you') + '"></i>'; }).join('');
    return I('mc' + c, 352 + c * 108, 50, '<div class="cl-mhd">' + m.n + '</div><div class="cl-cells">' + cells + '</div>' +
      '<div class="cl-mct">yours: ' + (8 - m.k) + '/8</div>', { w: 96, cls: 'cl-mcol hidden' });
  };
  var smSet = function (a, c) {
    var k = MODELS[c].k;
    range(8).forEach(function (i) {
      tone(a, 'sl' + i, i < k ? 'green' : 'blue');
      a.text('sl' + i + '-w', i < k ? 'provider' : 'you');
    });
    a.move('sm-bd', 24, by(k));
    a.rm('sm-bu sm-bp', 'cl-off');
    if (k === 0) a.add('sm-bp', 'cl-off');
    if (k === 8) a.add('sm-bu', 'cl-off');
    a.show('mc' + c); a.rm(ids('mc', 4), 'cl-cur'); a.add('mc' + c, 'cl-cur');
    a.show('sm-ex'); tone(a, 'sm-ex', 'blue');
    a.set('sm-exh', MODELS[c].t); a.text('sm-exb', MODELS[c].b);
  };
  S.push({
    id: 'service-models', title: 'IaaS vs PaaS vs SaaS', pillar: 'Foundations', file: 'models.sh',
    tag: 'Every cloud service splits the same stack between <b>you</b> and the <b>provider</b> — only the line moves.',
    code: [
      '# ON-PREM: you buy, rack and run it all',
      '',
      '# IaaS: rent a VM; you run the OS up',
      '$ aws ec2 run-instances \\',
      '    --image-id ami-0abc1234 \\',
      '    --instance-type t3.micro',
      '$ ssh ec2-user@203.0.113.10 \\',
      '    "sudo dnf update -y"  # your job',
      '',
      '# PaaS: push code; platform runs it',
      '$ eb init -p python-3.12 my-app',
      '$ eb create my-app-env',
      '$ eb deploy               # app only',
      '',
      '# SaaS: finished app, just sign in',
      '# e.g. web mail, CRM, office suite'
    ].join('\n'),
    html: range(8).map(function (i) {
      return I('sl' + i, 30, ly(i), '<b>' + LAY[i] + '</b><span class="cl-who" id="sl' + i + '-w">·</span>', { w: 220, h: 32, cls: 'cl-layer gray' });
    }).join('') +
      I('sm-t', 30, 34, '<b>the stack</b> <span class="cl-key blue"></span>you <span class="cl-key green"></span>provider', { cls: 'label' }) +
      I('sm-bd', 24, by(0), '<span class="cl-bu" id="sm-bu">▲ you</span><span class="cl-bp" id="sm-bp">▼ provider</span>', { w: 310, cls: 'cl-bound slow hidden' }) +
      range(4).map(smCol).join('') +
      I('sm-ex', 352, 272, '<div class="hd" id="sm-exh">·</div><div class="cl-exb" id="sm-exb">·</div>', { w: 420, cls: 'card blue hidden' }) +
      moral(398, 'The higher the line, the less of the stack you run yourself'),
    steps: [
      { line: 0, say: '<b>On-prem</b>: you run all 8 layers yourself — from the network up to your data.', run: function (a) {
        a.show('sm-bd'); smSet(a, 0);
      }, wait: 2600 },
      { line: [2, 3, 4, 5], say: '<b>IaaS</b> (e.g. EC2): the provider runs the bottom 4 layers; you get a VM from the OS up.', run: function (a) {
        smSet(a, 1);
      }, wait: 2800 },
      { line: [6, 7], say: 'With IaaS the OS is still <b>your job</b>: you patch it, secure it and install the runtime.', run: function (a) {
        a.send('sm-ex', 'sl4', 'dnf update', '');
        a.later(650, function () { a.add('sl4', 'glow'); a.flash('sl4', 'pulse'); });
      }, wait: 2400 },
      { line: [9, 10, 11], say: '<b>PaaS</b> (e.g. Elastic Beanstalk, App Engine): the provider also runs the OS and runtime.', run: function (a) {
        a.rm('sl4', 'glow'); smSet(a, 2);
      }, wait: 2800 },
      { line: 12, say: 'You just <code>eb deploy</code> your <b>app</b>; the platform handles servers, patches and scaling.', run: function (a) {
        a.send('sm-ex', 'sl6', 'app.zip', '');
        a.later(650, function () { a.add('sl6', 'glow'); a.flash('sl6', 'pulse'); });
      }, wait: 2400 },
      { line: [14, 15], say: '<b>SaaS</b> (e.g. web mail, CRM): the provider runs the whole stack — you just sign in and use it.', run: function (a) {
        a.rm('sl6', 'glow'); smSet(a, 3);
      }, wait: 2800 },
      { line: [0, 2, 9, 14], say: 'Left to right you trade <b>control</b> for <b>less to manage</b> — but your data and access stay yours.', run: function (a) {
        a.rm(ids('mc', 4), 'cl-cur'); a.show(ids('mc', 4));
        tone(a, 'sm-ex', 'purple'); a.set('sm-exh', 'the trade-off');
        a.text('sm-exb', 'More control (on-prem) ◀──▶ less to run (SaaS).<br>In every model you still own your data & access.');
      }, wait: 3000 },
      { say: 'Pick the model by how much of the stack you <b>want</b> to run.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Regions & Availability Zones ======================= */
  var AZX = [32, 152, 272];
  var azc = function (k) { return AZX[k] + 58; };             /* AZ / instance centre x */
  var LAT = [
    { city: 'New York', far: ['us-east-1', 10], near: ['us-east-1', 10] },
    { city: 'London', far: ['us-east-1', 75], near: ['eu-west-1', 10] },
    { city: 'Singapore', far: ['us-east-1', 220], near: ['ap-southeast-1', 8] }
  ];
  var MAXLAT = 220;
  var latRow = function (j) {
    return '<div class="cl-lr" id="rzl' + j + '"><span>' + LAT[j].city + '</span><span id="rzl' + j + '-r">–</span>' +
      '<span class="cl-track"><i id="rzl' + j + '-b" style="width:0%"></i></span><b id="rzl' + j + '-v">–</b></div>';
  };
  var latSet = function (a, j, which) {
    var v = LAT[j][which];
    a.set('rzl' + j + '-r', v[0]); a.set('rzl' + j + '-v', v[1] + ' ms');
    a.css('rzl' + j + '-b', 'width', Math.round(v[1] / MAXLAT * 100) + '%');
    tone(a, 'rzl' + j + '-b rzl' + j + '-v', v[1] > 150 ? 'red' : v[1] > 50 ? 'amber' : 'green');
  };
  var mini = function (id, x, code, city) {
    return zone(id, x, 48, 172, 108, code, 'hidden') +
      range(3).map(function (j) { return I(id + '-z' + j, x + 12 + j * 52, 76, 'abc'.charAt(j), { w: 44, h: 40, cls: 'cl-mz gray hidden' }); }).join('') +
      I(id + '-c', x + 12, 124, city, { w: 148, cls: 'cl-tick cl-left hidden' });
  };
  var rzSt = function (a, t, text) { a.show('rz-st'); tone(a, 'rz-st', t); a.set('rz-stv', text); };
  var rzOut = function (a, down) {
    tone(a, 'rz-a0', down ? 'red' : 'gray');
    a[down ? 'show' : 'hide']('rz-x0');
    a[down ? 'add' : 'rm']('rz-i0', 'dim');
  };
  S.push({
    id: 'regions-zones', title: 'Regions & Availability Zones', pillar: 'Foundations', file: 'regions.sh',
    tag: 'A <b>region</b> is a place on the map; its <b>Availability Zones</b> are separate data centres. Spread out to survive failures.',
    code: [
      '$ aws ec2 describe-regions \\',
      '    --query "Regions[].RegionName"',
      '$ aws ec2 describe-availability-zones \\',
      '    --region us-east-1',
      '# one AZ = one point of failure',
      '$ aws ec2 run-instances \\',
      '    --image-id ami-0abc1234 \\',
      '    --instance-type t3.micro \\',
      '    --subnet-id subnet-1a',
      '# spread across 3 AZs behind an LB',
      '$ aws autoscaling \\',
      '    create-auto-scaling-group \\',
      '    --auto-scaling-group-name web \\',
      '    --launch-template \\',
      '      LaunchTemplateName=web \\',
      '    --min-size 3 --max-size 3 \\',
      '    --vpc-zone-identifier \\',
      '      "subnet-1a,subnet-1b,subnet-1c" \\',
      '    --target-group-arns $TG_ARN',
      '# far-away users wait: deploy near them',
      '$ aws cloudformation deploy \\',
      '    --stack-name web \\',
      '    --template-file web.yml \\',
      '    --region eu-west-1',
      '# ...and again for ap-southeast-1'
    ].join('\n'),
    html: svg(
      wire('rz-wd', 'M 262 88 C 230 190, 90 170, ' + azc(0) + ' 258', { cls: 'cl-wflow' }) +
      wire('rz-w0', 'M 287 88 L 287 120', { cls: 'cl-wflow' }) +
      range(3).map(function (k) {
        return wire('rz-wl' + k, 'M 287 158 C 287 210, ' + azc(k) + ' 205, ' + azc(k) + ' 178', { cls: 'cl-wflow' });
      }).join('')) +
      zone('rz-r', 20, 100, 380, 268, 'us-east-1 · N. Virginia', 'hidden') +
      I('rz-u', 232, 46, '<b>users</b>', { w: 110, h: 42, cls: 'cl-client hidden' }) +
      I('rz-st', 40, 56, 'app: <b id="rz-stv">–</b>', { w: 170, cls: 'cl-status gray hidden' }) +
      I('rz-lb', 232, 122, 'load balancer', { w: 110, h: 36, cls: 'cl-lbs hidden' }) +
      range(3).map(function (k) {
        return I('rz-a' + k, AZX[k], 180, '<div class="cl-azh">us-east-1' + 'abc'.charAt(k) + '</div><small>own power,<br>cooling, network</small>', { w: 116, h: 176, cls: 'cl-az gray hidden' }) +
          I('rz-i' + k, AZX[k] + 14, 260, '<b>app</b><small>t3.micro</small>', { w: 88, h: 46, cls: 'cl-box blue cl-inst hidden' }) +
          I('rz-x' + k, AZX[k] + 10, 318, '✗ outage', { w: 96, cls: 'cl-x hidden' });
      }).join('') +
      mini('rz-eu', 420, 'eu-west-1', 'Ireland') +
      mini('rz-ap', 608, 'ap-southeast-1', 'Singapore') +
      I('rz-lat', 420, 176, '<div class="hd">round-trip latency (illustrative)</div>' + range(3).map(latRow).join(''), { w: 360, cls: 'card gray hidden' }) +
      moral(398, 'Multiple AZs survive outages; multiple regions put you near users'),
    steps: [
      { line: [0, 1], say: 'A <b>region</b> is a separate geographic area — here N. Virginia, Ireland and Singapore.', run: function (a) {
        a.show('rz-r rz-eu rz-ap rz-eu-c rz-ap-c');
      }, wait: 2400 },
      { line: [2, 3], say: 'Each region has several <b>Availability Zones</b>: separate data centres with their own power and network.', run: function (a) {
        a.show(ids('rz-a', 3) + ' ' + ids('rz-eu-z', 3) + ' ' + ids('rz-ap-z', 3));
        a.later(400, function () { a.flash(ids('rz-a', 3), 'pulse'); });
      }, wait: 2800 },
      { line: [4, 5, 6, 7, 8], say: 'Launch the app in <b>one AZ</b> (us-east-1a): users reach it directly.', run: function (a) {
        a.show('rz-u'); a.spawn('rz-i0', 'rz-u'); a.draw('rz-wd'); rzSt(a, 'green', 'UP · 1 AZ');
        dots(a, 6, 260, 'rz-u', function () { return 'rz-i0'; }, 'blue');
      }, wait: 2600 },
      { line: 4, say: 'A power failure takes out <b>AZ a</b> — and the only copy of the app goes down with it.', run: function (a) {
        rzOut(a, true); a.flash('rz-a0', 'shake'); rzSt(a, 'red', 'DOWN ✗');
        range(4).forEach(function (i) { a.later(i * 300, function () { a.send('rz-u', 'rz-i0', '✗', 'bad'); }); });
      }, wait: 2700 },
      { line: [9, 10, 11, 15, 16, 17, 18], say: 'Run one instance in <b>each of 3 AZs</b> behind a load balancer.', run: function (a) {
        rzOut(a, false); a.rm('rz-wd', 'drawn');
        a.show('rz-lb'); a.draw('rz-w0 rz-wl0 rz-wl1 rz-wl2');
        a.spawn('rz-i1', 'rz-lb'); a.spawn('rz-i2', 'rz-lb');
        rzSt(a, 'green', 'UP · 3 AZs');
        dots(a, 9, 230, 'rz-u', function (i) { return 'rz-i' + (i % 3); }, 'blue', 'rz-lb');
      }, wait: 3000 },
      { line: [16, 17], say: 'AZ a fails again — the load balancer routes around it and the app <b>stays up</b>.', run: function (a) {
        rzOut(a, true); a.add('rz-wl0', 'cl-wdead'); a.flash('rz-a0', 'shake');
        rzSt(a, 'green', 'UP · 2 of 3 AZs');
        dots(a, 8, 240, 'rz-u', function (i) { return 'rz-i' + (1 + i % 2); }, 'green', 'rz-lb');
      }, wait: 3000 },
      { line: 19, say: 'Distance still costs time: from Singapore, us-east-1 is about <b>220 ms</b> away.', run: function (a) {
        rzOut(a, false); a.rm('rz-wl0', 'cl-wdead'); rzSt(a, 'green', 'UP · 3 AZs');
        a.show('rz-lat'); range(3).forEach(function (j) { a.later(j * 350, function () { latSet(a, j, 'far'); }); });
      }, wait: 2900 },
      { line: [20, 21, 22, 23, 24], say: 'Deploy the same stack in <b>eu-west-1</b> and <b>ap-southeast-1</b>: every user is ~10 ms away.', run: function (a) {
        tone(a, ids('rz-eu-z', 3) + ' ' + ids('rz-ap-z', 3), 'green');
        a.text(ids('rz-eu-z', 3) + ' ' + ids('rz-ap-z', 3), 'app');
        a.add('rz-eu rz-ap', 'cl-hot');
        a.later(500, function () { latSet(a, 1, 'near'); latSet(a, 2, 'near'); });
      }, wait: 3000 },
      { say: '<b>AZs</b> protect against a data-centre failure; <b>regions</b> bring the app close to users.', run: function (a) {
        a.rm('rz-eu rz-ap', 'cl-hot'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Load Balancing & Auto Scaling ======================= */
  var CAPR = 200;                                   /* req/s one instance handles at 100% CPU */
  var TGT = 60;                                     /* target-tracking goal: average CPU % */
  var lbCpu = function (rps, n) { return Math.round(rps / n / CAPR * 100); };
  var SLY = [82, 154, 226, 298];
  var inst = function (id, slot, name, hidden) {
    return I('lb-' + id, 276, SLY[slot], '<div class="cl-ih"><b>instance ' + name + '</b><span class="cl-hc" id="lb-' + id + '-h">healthy</span></div>' +
      '<div class="cl-cpu"><i>CPU</i><span class="cl-track"><i id="lb-' + id + '-c" style="width:' + lbCpu(160, 2) + '%"></i></span><b id="lb-' + id + '-v">' + lbCpu(160, 2) + '%</b></div>',
      { w: 268, h: 62, cls: 'cl-ic green' + (hidden ? ' hidden' : '') });
  };
  var lbI = function (a, id, t, health, cpu) {
    tone(a, 'lb-' + id, t);
    if (health) a.set('lb-' + id + '-h', health);
    if (cpu !== undefined) {
      a.css('lb-' + id + '-c', 'width', cpu + '%'); a.set('lb-' + id + '-v', cpu + '%');
      tone(a, 'lb-' + id + '-c', cpu > TGT ? 'red' : 'green');
    }
  };
  var lbM = function (a, rps, n) {
    var c = lbCpu(rps, n);
    a.set('lb-cpu', c + '%'); a.css('lb-g', 'width', c + '%');
    tone(a, 'lb-met', c > TGT ? (c >= 80 ? 'red' : 'amber') : 'green');
    a.set('lb-rps', rps + ' req/s'); a.set('lb-rps2', rps + ' req/s'); a.set('lb-per', Math.round(rps / n) + ' req/s');
    return c;
  };
  S.push({
    id: 'load-balancing', title: 'Load Balancing & Auto Scaling', pillar: 'Compute', file: 'asg.sh',
    tag: 'A load balancer spreads requests over <b>healthy</b> instances; an auto scaling group adds or removes them to hold a CPU target.',
    code: [
      '# target group + health check',
      '$ aws elbv2 create-target-group \\',
      '    --name web --protocol HTTP \\',
      '    --port 80 --vpc-id vpc-0abc \\',
      '    --health-check-path /health \\',
      '    --health-check-interval-seconds 10 \\',
      '    --unhealthy-threshold-count 2',
      '# 2 to 4 instances behind it',
      '$ aws autoscaling \\',
      '    create-auto-scaling-group \\',
      '    --auto-scaling-group-name web \\',
      '    --launch-template \\',
      '      LaunchTemplateName=web \\',
      '    --min-size 2 --max-size 4 \\',
      '    --desired-capacity 2 \\',
      '    --target-group-arns $TG_ARN \\',
      '    --health-check-type ELB \\',
      '    --vpc-zone-identifier \\',
      '      "subnet-1a,subnet-1b"',
      '# keep average CPU near 60%',
      '$ aws autoscaling put-scaling-policy \\',
      '    --auto-scaling-group-name web \\',
      '    --policy-name cpu60 \\',
      '    --policy-type TargetTrackingScaling \\',
      '    --target-tracking-configuration \\',
      '      file://cpu60.json',
      '# cpu60.json',
      '# {"TargetValue": 60.0,',
      '#  "PredefinedMetricSpecification": {',
      '#   "PredefinedMetricType":',
      '#   "ASGAverageCPUUtilization"}}'
    ].join('\n'),
    html: svg(
      wire('lb-w0', 'M 112 219 L 134 219', { cls: 'drawn' }) +
      range(3).map(function (s) {
        var y = SLY[s] + 31;
        return wire('lb-ws' + s, 'M 236 219 C 256 219, 254 ' + y + ', 274 ' + y, { cls: s < 2 ? 'drawn' : '' });
      }).join('')) +
      I('lb-u', 20, 190, '<b>users</b><small id="lb-rps">160 req/s</small>', { w: 92, h: 58, cls: 'cl-client cl-users' }) +
      I('lb-lb', 136, 176, '<b>load</b><b>balancer</b><small>round-robin</small>', { w: 100, h: 86, cls: 'cl-lb' }) +
      I('lb-hcn', 124, 272, 'GET /health · 10 s', { w: 124, cls: 'cl-note hidden' }) +
      zone('lb-asg', 262, 50, 296, 322, 'auto scaling group · web') +
      I('lb-ph2', 276, SLY[2], 'free slot · max 4', { w: 268, h: 62, cls: 'cl-ph' }) +
      I('lb-ph3', 276, SLY[3], 'free slot · max 4', { w: 268, h: 62, cls: 'cl-ph' }) +
      inst('iA', 0, 'A') + inst('iB', 1, 'B') + inst('iC', 1, 'C', true) + inst('iD', 2, 'D', true) +
      I('lb-cap', 576, 50, '<div class="hd">capacity</div><div class="cl-kpis">' +
        '<div class="cl-kpi"><i>min</i><b>2</b></div><div class="cl-kpi blue"><i>desired</i><b id="lb-des">2</b></div><div class="cl-kpi"><i>max</i><b>4</b></div></div>' +
        '<div class="cl-meta">policy: target avg CPU ' + TGT + '%</div>', { w: 204, cls: 'card gray' }) +
      I('lb-met', 576, 182, '<div class="hd">avg CPU · target ' + TGT + '%</div><div class="cl-big" id="lb-cpu">' + lbCpu(160, 2) + '%</div>' +
        '<div class="cl-gauge"><i id="lb-g" style="width:' + lbCpu(160, 2) + '%"></i><em style="left:' + TGT + '%"></em></div>' +
        '<div class="field"><i>traffic</i><b id="lb-rps2">160 req/s</b></div><div class="field"><i>each</i><b id="lb-per">80 req/s</b></div>',
        { w: 204, cls: 'card green' }) +
      moral(398, 'Health checks drop bad instances; auto scaling matches capacity to load'),
    steps: [
      { line: [1, 2, 3], say: 'The load balancer sends requests <b>round-robin</b>: 1 → A, 2 → B, 3 → A, 4 → B…', run: function (a) {
        range(4).forEach(function (i) {
          a.later(i * 450, function () {
            a.send('lb-u', 'lb-lb', String(i + 1), '');
            a.later(600, function () { a.send('lb-lb', i % 2 ? 'lb-iB' : 'lb-iA', String(i + 1), ''); });
          });
        });
      }, wait: 3000 },
      { line: [4, 5], say: 'Every 10 s it calls <code>GET /health</code> on each instance; both answer <b>200 OK</b>.', run: function (a) {
        a.show('lb-hcn');
        a.send('lb-lb', 'lb-iA', '/health', ''); a.send('lb-lb', 'lb-iB', '/health', '');
        a.later(800, function () { a.send('lb-iA', 'lb-lb', '200', 'ok'); a.send('lb-iB', 'lb-lb', '200', 'ok'); a.flash('lb-iA-h lb-iB-h', 'pulse'); });
      }, wait: 2600 },
      { line: [4, 6], say: 'Instance B fails <b>2 checks in a row</b> → unhealthy; the LB stops sending it traffic (A now 80%).', run: function (a) {
        a.send('lb-lb', 'lb-iB', '/health', '');
        a.later(750, function () { a.send('lb-iB', 'lb-lb', '500', 'bad'); lbI(a, 'iB', 'red', 'unhealthy', 0); a.add('lb-ws1', 'cl-wdead'); });
        a.later(1100, function () { lbI(a, 'iA', 'green', null, lbCpu(160, 1)); lbM(a, 160, 1); });
        dots(a, 5, 220, 'lb-u', function () { return 'lb-iA'; }, 'blue', 'lb-lb');
      }, wait: 3000 },
      { line: [15, 16], say: 'The ASG sees the failed ELB check, <b>terminates B</b> and launches <b>C</b> — back to desired 2.', run: function (a) {
        a.hide('lb-iB'); a.spawn('lb-iC', 'lb-cap'); lbI(a, 'iC', 'amber', 'launching', 0);
        a.later(1100, function () {
          a.rm('lb-ws1', 'cl-wdead');
          lbI(a, 'iC', 'green', 'healthy', lbCpu(160, 2)); lbI(a, 'iA', 'green', null, lbCpu(160, 2)); lbM(a, 160, 2);
        });
      }, wait: 2800 },
      { line: [19, 20, 23, 27], say: 'Traffic jumps to <b>300 req/s</b>: average CPU climbs to <b>75%</b>, above the 60% target.', run: function (a) {
        var c = lbCpu(300, 2);
        lbI(a, 'iA', 'amber', null, c); lbI(a, 'iC', 'amber', null, c); lbM(a, 300, 2);
        a.add('lb-met', 'glow');
        dots(a, 12, 140, 'lb-u', function (i) { return i % 2 ? 'lb-iC' : 'lb-iA'; }, 'amber', 'lb-lb');
      }, wait: 3000 },
      { line: [13, 23, 27], say: 'Target tracking: 2 × 75% ÷ 60% = 2.5 → <b>desired 3</b>. Instance D joins and CPU drops to 50%.', run: function (a) {
        a.rm('lb-met', 'glow');
        a.set('lb-des', '3'); a.hide('lb-ph2'); a.spawn('lb-iD', 'lb-cap'); lbI(a, 'iD', 'amber', 'launching', 0);
        a.later(1000, function () {
          a.draw('lb-ws2');
          var c = lbCpu(300, 3);
          ['iA', 'iC', 'iD'].forEach(function (id) { lbI(a, id, 'green', 'healthy', c); });
          lbM(a, 300, 3);
        });
        dots(a, 9, 160, 'lb-u', function (i) { return ['lb-iA', 'lb-iC', 'lb-iD'][i % 3]; }, 'green', 'lb-lb');
      }, wait: 3200 },
      { line: [13, 14], say: 'Load falls to <b>100 req/s</b> (CPU 17%): the ASG <b>scales in</b> — but never below min 2 (CPU 25%).', run: function (a) {
        var c3 = lbCpu(100, 3), c2 = lbCpu(100, 2);
        ['iA', 'iC', 'iD'].forEach(function (id) { lbI(a, id, 'green', null, c3); });
        lbM(a, 100, 3);
        a.later(1000, function () { a.set('lb-des', '2'); lbI(a, 'iD', 'amber', 'draining'); a.rm('lb-ws2', 'drawn'); });
        a.later(1900, function () {
          a.hide('lb-iD'); a.show('lb-ph2');
          lbI(a, 'iA', 'green', null, c2); lbI(a, 'iC', 'green', null, c2); lbM(a, 100, 2);
        });
      }, wait: 3400 },
      { say: 'Unhealthy instances are replaced, and capacity follows load between <b>min 2</b> and <b>max 4</b>.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Object vs Block vs File Storage ======================= */
  var PX = [14, 270, 526];
  var blocks = range(18).map(function () { return '<i></i>'; }).join('');
  S.push({
    id: 'storage-types', title: 'Object vs Block vs File Storage', pillar: 'Storage', file: 'storage.sh',
    tag: '<b>Object</b> storage serves files over HTTP, <b>block</b> storage is one VM’s disk, <b>file</b> storage is a folder many VMs share.',
    code: [
      '# OBJECT: bucket + key -> object',
      '$ aws s3 mb s3://my-app-assets',
      '$ aws s3api put-bucket-versioning \\',
      '    --bucket my-app-assets \\',
      '    --versioning-configuration \\',
      '      Status=Enabled',
      '$ aws s3 cp cat.jpg \\',
      '    s3://my-app-assets/photos/cat.jpg',
      '$ aws s3 presign \\',
      '    s3://my-app-assets/photos/cat.jpg',
      '$ curl "$URL" -o cat.jpg   # HTTPS GET',
      '# BLOCK: a disk for one VM',
      '$ aws ec2 create-volume --size 100 \\',
      '    --volume-type gp3 \\',
      '    --availability-zone us-east-1a',
      '$ aws ec2 attach-volume \\',
      '    --volume-id vol-0abc \\',
      '    --instance-id i-0vm1 \\',
      '    --device /dev/xvdf',
      '$ sudo mkfs -t ext4 /dev/xvdf',
      '$ sudo mount /dev/xvdf /data',
      '# FILE: one share, many VMs (NFS)',
      '$ aws efs create-file-system \\',
      '    --creation-token shared-fs',
      '$ sudo mount -t efs fs-0abc:/ /shared'
    ].join('\n'),
    html: svg(
      wire('st-wv', 'M 393 134 L 393 168', { cls: 'cl-wflow', marker: 'none' }) +
      range(3).map(function (j) {
        var x = 573 + j * 76;
        return wire('st-wf' + j, 'M 649 178 C 649 206, ' + x + ' 206, ' + x + ' 234', { cls: 'cl-wflow', marker: 'none' });
      }).join('')) +
      zone('st-p0', PX[0], 50, 246, 328, 'Object storage') +
      zone('st-p1', PX[1], 50, 246, 328, 'Block storage') +
      zone('st-p2', PX[2], 50, 246, 328, 'File storage') +
      /* object */
      I('st-bk', 28, 80, '<div class="hd">bucket: my-app-assets</div><div class="field"><i>versioning</i><b>Enabled</b></div>', { w: 218, cls: 'card amber hidden' }) +
      I('st-ob', 28, 172, '<div class="hd">key: photos/cat.jpg</div><div class="row" id="st-ver"><span class="chip amber">v1 latest</span></div>' +
        '<div class="cl-meta">image/jpeg · 245 KB</div>', { w: 218, cls: 'card amber hidden' }) +
      I('st-http', 28, 282, '<b>HTTPS GET</b> …/photos/cat.jpg<br><span class="cl-okt">200 OK</span> · any client', { w: 218, cls: 'cl-req hidden' }) +
      /* block */
      box('st-vm', 284, 80, 218, 52, 'VM i-0vm1', 'no disk attached', 'gray hidden') +
      I('st-vol', 284, 170, '<div class="hd">vol-0abc · 100 GiB gp3</div><div class="cl-blocks" id="st-blk">' + blocks + '</div>' +
        '<div class="cl-meta" id="st-vol-s">raw blocks · /dev/xvdf</div>', { w: 218, cls: 'card blue hidden' }) +
      box('st-vm2', 284, 290, 218, 40, 'VM i-0vm2', 'attach → VolumeInUse ✗', 'red hidden') +
      /* file */
      I('st-fs', 540, 80, '<div class="hd">fs-0abc · NFS share</div><div class="cl-meta">/shared · grows as needed</div>' +
        '<div class="row"><span class="chip purple cl-off" id="st-fsf">report.csv</span></div>', { w: 218, cls: 'card purple hidden' }) +
      range(3).map(function (j) { return box('st-v' + j, 540 + j * 76, 236, 66, 50, 'VM ' + (j + 1), '/shared', 'gray hidden'); }).join('') +
      I('st-nfs', 540, 296, 'mounted by many VMs at once', { w: 218, cls: 'cl-note hidden' }) +
      /* when to use */
      I('st-u0', 28, 338, 'images · backups · data lakes', { w: 218, cls: 'cl-use amber hidden' }) +
      I('st-u1', 284, 338, 'databases · boot disks', { w: 218, cls: 'cl-use blue hidden' }) +
      I('st-u2', 540, 338, 'shared files · home dirs', { w: 218, cls: 'cl-use purple hidden' }) +
      moral(398, 'Object = keys over HTTP · Block = one VM’s disk · File = a shared folder'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5], say: 'Object storage keeps data in a <b>bucket</b>; turning on <b>versioning</b> keeps old copies.', run: function (a) {
        a.show('st-bk'); a.add('st-bk', 'glow');
      }, wait: 2400 },
      { line: [6, 7], say: 'Each file is an <b>object</b>: a key (<code>photos/cat.jpg</code>) + the bytes + metadata. No real folders.', run: function (a) {
        a.rm('st-bk', 'glow');
        a.send('st-bk', 'st-ob', 'cat.jpg', '');
        a.later(650, function () { a.show('st-ob'); });
      }, wait: 2600 },
      { line: [8, 9, 10], say: 'Objects are read and written over <b>HTTPS</b> — by browsers, apps, anything with a URL.', run: function (a) {
        a.show('st-http');
        a.send('st-ob', 'st-http', 'GET', 'ok');
      }, wait: 2400 },
      { line: [6, 7], say: 'Objects aren’t edited in place: uploading the key again stores <b>v2</b>, and versioning keeps v1.', run: function (a) {
        a.send('st-bk', 'st-ob', 'cat.jpg', '');
        a.later(650, function () {
          a.set('st-ver', '<span class="chip amber">v2 latest</span><span class="chip">v1 kept</span>');
        });
      }, wait: 2600 },
      { line: [11, 12, 13, 14, 15, 16, 17, 18], say: 'Block storage is a raw <b>volume</b> (100 GiB) attached to <b>one VM</b>, like a virtual hard disk.', run: function (a) {
        a.show('st-vm'); a.spawn('st-vol', 'st-vm');
        a.later(500, function () { a.draw('st-wv'); status(a, 'st-vm', 'blue', 'attached · /dev/xvdf'); });
      }, wait: 2600 },
      { line: [19, 20], say: 'The VM formats it with a filesystem (<b>ext4</b>) and mounts it; a second VM can’t attach this gp3 volume.', run: function (a) {
        a.add('st-blk', 'cl-fmt'); a.set('st-vol-s', 'ext4 · mounted at /data');
        status(a, 'st-vm', 'blue', '/data → ext4 disk');
        a.later(800, function () { a.show('st-vm2'); a.flash('st-vm2', 'shake'); });
      }, wait: 3000 },
      { line: [21, 22, 23, 24], say: 'File storage is a shared <b>NFS</b> file system: many VMs mount <code>/shared</code> and see the same files.', run: function (a) {
        a.show('st-fs st-v0 st-v1 st-v2 st-nfs'); a.draw('st-wf0 st-wf1 st-wf2');
        a.later(600, function () { a.send('st-v0', 'st-fs', 'write', ''); });
        a.later(1250, function () { a.rm('st-fsf', 'cl-off'); a.flash('st-fsf', 'pulse'); a.send('st-fs', 'st-v2', 'read', 'ok'); });
      }, wait: 3000 },
      { line: [0, 11, 21], say: 'Pick by access: <b>object</b> for files over HTTP at scale, <b>block</b> for one VM’s disk, <b>file</b> to share.', run: function (a) {
        a.show('st-u0'); a.later(300, function () { a.show('st-u1'); }); a.later(600, function () { a.show('st-u2'); });
      }, wait: 3000 },
      { say: 'Three shapes of storage — choose by <b>how</b> the data is accessed.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Serverless Functions ======================= */
  var INIT = 400, RUN = 120;                         /* ms */
  var COLD = INIT + RUN;
  var pct = function (v) { return (v / COLD * 100).toFixed(1) + '%'; };
  var MEM = 0.5, REQ = 3000000, P_REQ = 0.20, P_GBS = 0.0000166667;
  var GBS = REQ * RUN / 1000 * MEM;                  /* 180,000 GB-s */
  var C_REQ = REQ / 1e6 * P_REQ, C_GBS = GBS * P_GBS; /* $0.60, $3.00 */
  var money = function (v) { return '$' + v.toFixed(2); };
  var SVX = [192, 344], SVY = [80, 152, 224, 296];
  var svSlot = function (k) { return box('sv-s' + k, SVX[k % 2], SVY[Math.floor(k / 2)], 148, 64, 'instance ' + (k + 1), 'cold start', 'amber hidden'); };
  var svK = function (a, conc, inv) {
    a.set('sv-conc', String(conc));
    if (inv !== undefined) { a.set('sv-inv', String(inv)); a.set('sv-out-s', inv + (inv === 1 ? ' thumbnail' : ' thumbnails')); }
  };
  var upload = function (a) {
    a.show('sv-file');
    a.send('sv-file', 'sv-bk', 'cat.jpg', '');
    a.later(600, function () { a.hide('sv-file'); });
  };
  S.push({
    id: 'serverless', title: 'Serverless Functions', pillar: 'Compute', file: 'handler.py', lang: 'python',
    tag: 'An <b>event</b> runs your function; the platform adds instances for bursts, removes them when idle, and bills per run.',
    code: [
      'import json',
      'import boto3',
      'from thumbs import make_thumbnail',
      's3 = boto3.client("s3")  # cold start only',
      '',
      'def handler(event, context):',
      '    # runs once per event, per instance',
      '    rec = event["Records"][0]["s3"]',
      '    bucket = rec["bucket"]["name"]',
      '    key = rec["object"]["key"]',
      '    obj = s3.get_object(Bucket=bucket,',
      '                        Key=key)',
      '    data = obj["Body"].read()',
      '    thumb = make_thumbnail(data)',
      '    s3.put_object(Bucket="photos-thumbs",',
      '                  Key=key, Body=thumb)',
      '    return {"ok": True, "key": key}',
      '',
      '# trigger: upload to bucket "photos"',
      '# memory 512 MB · timeout 10 s',
      '# price (illustrative): $0.20 / 1M req',
      '#   + $0.0000166667 per GB-second'
    ].join('\n'),
    html: svg(
      wire('sv-wa', 'M 160 80 L 176 80', { cls: 'drawn cl-walt' }) +
      wire('sv-we', 'M 160 197 L 176 197', { cls: 'drawn' }) +
      wire('sv-wo', 'M 178 327 L 162 327', { cls: 'drawn' })) +
      box('sv-api', 16, 56, 144, 48, 'HTTP request', 'via API gateway', 'gray cl-alt') +
      I('sv-file', 40, 124, 'cat.jpg', { w: 96, cls: 'cl-file hidden' }) +
      box('sv-bk', 16, 170, 144, 54, 'photos', 'bucket · trigger', 'amber') +
      box('sv-out', 16, 300, 144, 54, 'photos-thumbs', '0 thumbnails', 'green') +
      zone('sv-fn', 178, 50, 328, 322, 'function · thumbnail · 512 MB') +
      I('sv-zero', 192, 204, '0 instances · nothing running', { w: 300, cls: 'cl-note' }) +
      range(8).map(svSlot).join('') +
      I('sv-lat', 524, 50, '<div class="hd">latency per request</div>' +
        '<div class="cl-tl"><span>cold</span><span class="cl-bar"><i class="amber" id="sv-ci" style="width:0%"></i><i class="green" id="sv-cr" style="width:0%"></i></span><b id="sv-cv">–</b></div>' +
        '<div class="cl-tl"><span>warm</span><span class="cl-bar"><i class="green" id="sv-wr" style="width:0%"></i></span><b id="sv-wv">–</b></div>' +
        '<div class="cl-meta"><span class="cl-key amber"></span>init ' + INIT + ' ms <span class="cl-key green"></span>handler ' + RUN + ' ms</div>', { w: 256, cls: 'card gray' }) +
      I('sv-cc', 524, 182, '<div class="hd">concurrency · instances</div><div class="cl-big" id="sv-conc">0</div><div class="cl-meta">alive right now</div>', { w: 256, cls: 'card blue' }) +
      I('sv-bill', 524, 296, '<div class="hd">billed so far</div><div class="field"><i>invocations</i><b id="sv-inv">0</b></div>', { w: 256, cls: 'card gray' }) +
      I('sv-cost', 192, 112, '<div class="hd">cost per month (illustrative)</div>' +
        '<div class="cl-cr"><span>3M requests × $0.20 / 1M</span><b>' + money(C_REQ) + '</b></div>' +
        '<div class="cl-cr"><span>3M × 0.12 s × 0.5 GB</span><b>' + GBS.toLocaleString('en-US') + ' GB-s</b></div>' +
        '<div class="cl-cr"><span>' + GBS.toLocaleString('en-US') + ' GB-s × $' + P_GBS + '</span><b>' + money(C_GBS) + '</b></div>' +
        '<div class="cl-cr cl-tot"><span>total</span><b>' + money(C_REQ + C_GBS) + '</b></div>', { w: 300, cls: 'card green hidden' }) +
      moral(398, 'Serverless: events in, instances on demand, pay only while code runs'),
    steps: [
      { line: 18, say: 'Idle: no instances exist, so nothing is running — and nothing is billed.', run: function (a) {
        a.flash('sv-zero', 'pulse');
      }, wait: 2200 },
      { line: [0, 1, 2, 3], say: 'A photo upload fires an <b>event</b>. No instance is ready, so one is created: a <b>cold start</b> (~400 ms).', run: function (a) {
        upload(a);
        a.later(700, function () {
          a.send('sv-bk', 'sv-s0', 'event', '');
          a.hide('sv-zero'); a.show('sv-s0'); status(a, 'sv-s0', 'amber', 'cold start · init'); svK(a, 1);
          a.css('sv-ci', 'width', pct(INIT));
        });
      }, wait: 2800 },
      { line: [5, 7, 8, 9, 10, 11, 12, 13, 14, 15], say: 'The handler runs for <b>120 ms</b>: read the photo, write a thumbnail. Cold total = 400 + 120 = <b>520 ms</b>.', run: function (a) {
        status(a, 'sv-s0', 'blue', 'running handler');
        a.css('sv-cr', 'width', pct(RUN)); a.set('sv-cv', COLD + ' ms');
        a.later(700, function () { a.send('sv-s0', 'sv-out', 'thumb', 'ok'); });
        a.later(1300, function () { status(a, 'sv-s0', 'green', 'idle · warm'); svK(a, 1, 1); });
      }, wait: 2900 },
      { line: [5, 6], say: 'The next upload finds a <b>warm</b> instance: no init, just the 120 ms handler.', run: function (a) {
        upload(a);
        a.later(700, function () { a.send('sv-bk', 'sv-s0', 'event', ''); status(a, 'sv-s0', 'blue', 'running handler'); a.css('sv-wr', 'width', pct(RUN)); a.set('sv-wv', RUN + ' ms'); });
        a.later(1400, function () { a.send('sv-s0', 'sv-out', 'thumb', 'ok'); status(a, 'sv-s0', 'green', 'idle · warm'); svK(a, 1, 2); });
      }, wait: 2800 },
      { line: [5, 6], say: 'A burst of <b>8 uploads</b> at once: the platform runs <b>8 instances</b> in parallel (7 new cold starts).', run: function (a) {
        upload(a);
        a.later(700, function () {
          status(a, 'sv-s0', 'blue', 'running handler');
          range(7).forEach(function (j) { var k = j + 1; a.spawn('sv-s' + k, 'sv-bk'); status(a, 'sv-s' + k, 'amber', 'cold start · init'); });
          range(8).forEach(function (k) { a.send('sv-bk', 'sv-s' + k, '', 'cl-dot amber'); });
          svK(a, 8);
        });
        a.later(1900, function () {
          range(8).forEach(function (k) { status(a, 'sv-s' + k, 'green', 'idle · warm'); a.send('sv-s' + k, 'sv-out', '', 'cl-dot green'); });
          svK(a, 8, 10);
        });
      }, wait: 3400 },
      { line: 18, say: 'With no more events, idle instances are reclaimed — concurrency scales back to <b>zero</b>.', run: function (a) {
        range(8).forEach(function (k) { status(a, 'sv-s' + k, 'gray', 'idle'); });
        a.later(900, function () { a.hide(ids('sv-s', 8)); a.show('sv-zero'); svK(a, 0); });
      }, wait: 2900 },
      { line: [19, 20, 21], say: 'You pay per <b>request</b> and per <b>GB-second</b>: 3M runs × 120 ms × 512 MB ≈ <b>' + money(C_REQ + C_GBS) + ' a month</b>.', run: function (a) {
        a.hide('sv-zero'); a.show('sv-cost'); a.add('sv-cost', 'glow');
      }, wait: 3400 },
      { say: 'No servers to size: <b>events</b> drive instances, and idle time costs nothing.', run: function (a) {
        a.rm('sv-cost', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. VPC Networking ======================= */
  S.push({
    id: 'vpc-networking', title: 'VPC Networking', pillar: 'Networking', file: 'vpc.sh',
    tag: 'A <b>VPC</b> is your own private network in the cloud: route tables decide where traffic can go, security groups decide what gets in.',
    code: [
      '$ aws ec2 create-vpc \\',
      '    --cidr-block 10.0.0.0/16',
      '$ aws ec2 create-subnet --vpc-id $VPC \\',
      '    --cidr-block 10.0.1.0/24  # public',
      '$ aws ec2 create-subnet --vpc-id $VPC \\',
      '    --cidr-block 10.0.2.0/24  # private',
      '$ aws ec2 create-internet-gateway',
      '$ aws ec2 attach-internet-gateway \\',
      '    --internet-gateway-id $IGW \\',
      '    --vpc-id $VPC',
      '$ aws ec2 create-route \\',
      '    --route-table-id $PUBLIC_RT \\',
      '    --destination-cidr-block 0.0.0.0/0 \\',
      '    --gateway-id $IGW',
      '$ aws ec2 create-nat-gateway \\',
      '    --subnet-id $PUBLIC_SUBNET \\',
      '    --allocation-id $EIP',
      '$ aws ec2 create-route \\',
      '    --route-table-id $PRIVATE_RT \\',
      '    --destination-cidr-block 0.0.0.0/0 \\',
      '    --nat-gateway-id $NAT',
      '$ aws ec2 \\',
      '    authorize-security-group-ingress \\',
      '    --group-id $LB_SG --protocol tcp \\',
      '    --port 443 --cidr 0.0.0.0/0',
      '# no rule allows port 22: SSH dropped'
    ].join('\n'),
    html: svg(
      wire('vp-w1', 'M 108 124 L 124 136', { cls: 'cl-wflow', marker: 'none' }) +
      wire('vp-w2', 'M 194 143 L 220 150', { cls: 'cl-wflow', marker: 'none' }) +
      wire('vp-w3', 'M 292 188 L 292 270', { cls: 'cl-wflow', marker: 'none' }) +
      wire('vp-w4', 'M 362 303 L 394 303', { cls: 'cl-wflow', marker: 'none' }) +
      wire('vp-w5', 'M 340 272 C 340 236, 464 236, 464 188', { cls: 'cl-wflow cl-wnat', marker: 'none' }) +
      wire('vp-w6', 'M 464 124 C 464 106, 210 106, 182 118', { cls: 'cl-wflow cl-wnat', marker: 'none' }) +
      wire('vp-w7', 'M 130 168 C 122 190, 116 208, 108 220', { cls: 'cl-wflow cl-wnat', marker: 'none' })) +
      zone('vp-net', 12, 50, 104, 328, 'Internet') +
      box('vp-user', 22, 100, 86, 46, 'user', 'browser', 'blue') +
      box('vp-repo', 22, 200, 86, 46, 'pkg repo', 'updates', 'gray') +
      box('vp-atk', 22, 300, 86, 46, 'scanner', 'probing', 'red') +
      zone('vp-vpc', 160, 50, 406, 328, 'VPC · 10.0.0.0/16', 'hidden') +
      zone('vp-pub', 206, 80, 346, 126, 'public subnet · 10.0.1.0/24', 'cl-pub hidden') +
      zone('vp-prv', 206, 226, 346, 140, 'private subnet · 10.0.2.0/24', 'cl-prv cl-lbot hidden') +
      I('vp-sg', 214, 116, '<span class="cl-sgt">sg-web</span>', { w: 156, h: 78, cls: 'cl-sgring hidden' }) +
      box('vp-lb', 222, 124, 140, 62, 'load balancer', '10.0.1.10', 'blue hidden') +
      box('vp-nat', 394, 124, 140, 62, 'NAT gateway', '10.0.1.20', 'purple hidden') +
      box('vp-app', 222, 272, 140, 62, 'app server', '10.0.2.15', 'blue hidden') +
      box('vp-db', 394, 272, 140, 62, 'database', '10.0.2.30', 'green hidden') +
      box('vp-igw', 124, 118, 70, 50, 'IGW', 'gateway', 'green hidden') +
      I('vp-nr', 124, 176, '✗ blocked', { w: 80, cls: 'cl-x hidden' }) +
      I('vp-rt1', 580, 50, '<div class="hd">public route table</div><div class="cl-rt"><span>10.0.0.0/16</span><b>local</b></div>' +
        '<div class="cl-rt"><span>0.0.0.0/0</span><b>igw</b></div>', { w: 200, cls: 'card green hidden' }) +
      I('vp-rt2', 580, 162, '<div class="hd">private route table</div><div class="cl-rt"><span>10.0.0.0/16</span><b>local</b></div>' +
        '<div class="cl-rt cl-off" id="vp-rt2b"><span>0.0.0.0/0</span><b>nat</b></div>', { w: 200, cls: 'card purple hidden' }) +
      I('vp-sgc', 580, 274, '<div class="hd">sg-web · inbound</div><div class="cl-rt cl-yes"><span>tcp 443 · 0.0.0.0/0</span><b>✓</b></div>' +
        '<div class="cl-rt cl-no" id="vp-sg22"><span>tcp 22 · no rule</span><b>✗</b></div>', { w: 200, cls: 'card amber hidden' }) +
      moral(398, 'Public subnets face the internet; private ones reach out only via NAT'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5], say: 'A <b>VPC</b> is your private network (10.0.0.0/16), split into a <b>public</b> and a <b>private</b> subnet.', run: function (a) {
        a.show('vp-vpc'); a.later(300, function () { a.show('vp-pub vp-prv'); });
        a.later(700, function () { a.show('vp-lb vp-app vp-db'); });
      }, wait: 2800 },
      { line: [6, 7, 8, 9, 10, 11, 12, 13], say: 'An <b>internet gateway</b> plus the route <code>0.0.0.0/0 → igw</code> is what makes a subnet public.', run: function (a) {
        a.show('vp-igw vp-rt1'); a.draw('vp-w1 vp-w2'); a.add('vp-rt1', 'glow');
      }, wait: 2800 },
      { line: [21, 22, 23, 24], say: 'The load balancer’s <b>security group</b> allows tcp 443, so a user’s HTTPS request gets in.', run: function (a) {
        a.rm('vp-rt1', 'glow'); a.show('vp-sg vp-sgc');
        a.send('vp-user', 'vp-igw', ':443', '');
        a.later(650, function () { a.send('vp-igw', 'vp-lb', ':443', 'ok'); });
        a.later(1300, function () { a.add('vp-lb', 'glow'); });
      }, wait: 2800 },
      { line: [4, 5], say: 'Inside the VPC the <b>local</b> route links subnets: LB → app → database, all on private IPs.', run: function (a) {
        a.rm('vp-lb', 'glow'); a.show('vp-rt2'); a.draw('vp-w3 vp-w4');
        a.send('vp-lb', 'vp-app', 'req', '');
        a.later(700, function () { a.send('vp-app', 'vp-db', 'SQL', ''); });
        a.later(1400, function () { a.send('vp-db', 'vp-app', 'rows', 'ok'); });
      }, wait: 2900 },
      { line: [14, 15, 16, 17, 18, 19, 20], say: 'The app needs updates: <code>0.0.0.0/0 → nat</code> sends it out through the <b>NAT gateway</b>.', run: function (a) {
        a.show('vp-nat'); a.rm('vp-rt2b', 'cl-off'); a.add('vp-rt2', 'glow'); a.draw('vp-w5 vp-w6 vp-w7');
        a.send('vp-app', 'vp-nat', 'GET', '');
        a.later(650, function () { a.send('vp-nat', 'vp-igw', 'GET', ''); });
        a.later(1300, function () { a.send('vp-igw', 'vp-repo', 'GET', ''); });
      }, wait: 3000 },
      { line: [17, 18, 19, 20], say: 'NAT is one-way: replies come back, but nothing outside can <b>start</b> a connection to the app.', run: function (a) {
        a.rm('vp-rt2', 'glow');
        a.send('vp-repo', 'vp-igw', 'reply', 'ok');
        a.later(650, function () { a.send('vp-igw', 'vp-nat', 'reply', 'ok'); });
        a.later(1300, function () { a.send('vp-nat', 'vp-app', 'reply', 'ok'); });
        a.later(1500, function () { a.send('vp-atk', 'vp-igw', '10.0.2.15', 'bad'); });
        a.later(2150, function () { a.show('vp-nr'); a.flash('vp-igw', 'shake'); });
      }, wait: 3400 },
      { line: 25, say: 'An SSH probe on port <b>22</b> reaches the load balancer, but no rule allows it — the security group drops it.', run: function (a) {
        a.hide('vp-nr');
        a.send('vp-atk', 'vp-igw', ':22', 'bad');
        a.later(650, function () { a.send('vp-igw', [214, 150], ':22', 'bad'); });
        a.later(1300, function () { a.flash('vp-sg', 'shake'); a.add('vp-sg', 'cl-deny'); a.add('vp-sg22', 'cl-hit'); a.send([214, 150], 'vp-igw', '✗', 'bad'); });
      }, wait: 3200 },
      { say: '<b>Routes</b> decide where traffic can go; <b>security groups</b> decide which ports get in.', run: function (a) {
        a.rm('vp-sg', 'cl-deny'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.CLOUD_SCENES = S;
})();
