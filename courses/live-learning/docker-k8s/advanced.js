/* Docker & Kubernetes track: Advanced lessons (level 'adv'): Pods & Deployments, Services, ConfigMaps & Secrets,
 * Probes & Rolling Updates.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with at()).
 * Every step paints its full end state (paint() shows exactly the listed items and sets every value), so jumping
 * lands on the same picture as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with dk-a- (CSS: advanced.css).
 * People, companies and figures are fictional examples (KumoCart is a made-up Tokyo online shop). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* paint(a, shown): show exactly `shown` (array or space list) out of `all`, hide the rest */
  var painter = function (all) {
    return function (a, shown) {
      var on = [].concat(shown || []).join(' ').split(/\s+/).filter(Boolean);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
  };
  /* line index of the first code line containing s (throws if missing, so steps never drift) */
  var at = function (code, s) {
    var L = code.split('\n');
    for (var k = 0; k < L.length; k++) if (L[k].indexOf(s) >= 0) return k;
    throw new Error('docker-k8s adv: no code line ' + s);
  };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'dk-a-note gray hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  /* a pod box: name line + status line (dot, status text, optional extra) */
  var pod = function (id, x, y, w, name, extra) {
    return I(id, x, y, '<div class="dk-a-pn" id="' + id + 'n">' + name + '</div>' +
      '<div class="dk-a-ps"><i class="dk-a-dot"></i><span class="dk-a-st" id="' + id + 's">Pending</span>' + (extra || '') + '</div>',
      { w: w, cls: 'dk-a-pod gray hidden' });
  };
  var podState = function (a, id, tn, status) { tone(a, id, tn); a.text(id + 's', status); };
  var field = function (label, id, val) { return '<div class="field"><i>' + label + '</i><b id="' + id + '">' + (val || '–') + '</b></div>'; };

  var S = [];

  /* ======================= 1. Pods & Deployments ======================= */
  var PD_CODE = [
    'apiVersion: apps/v1',
    'kind: Deployment',
    'metadata:',
    '  name: web',
    'spec:',
    '  replicas: 3',
    '  selector:',
    '    matchLabels:',
    '      app: web',
    '  template:              # blueprint for every pod',
    '    metadata:',
    '      labels:',
    '        app: web',
    '    spec:',
    '      containers:',
    '      - name: web',
    '        image: registry.kumocart.example/web:1.4.0',
    '        ports:',
    '        - containerPort: 3000',
    '# kubectl apply -f web.yaml',
    '# kubectl delete pod web-7d9f4-m8q2r',
    '# kubectl scale deployment/web --replicas=5'
  ].join('\n');
  var pl = function (s) { return at(PD_CODE, s); };
  /* pod name, node index, slot on that node */
  var PD_P = [
    ['web-7d9f4-x2k4p', 0, 0],
    ['web-7d9f4-m8q2r', 1, 0],
    ['web-7d9f4-c5n7w', 0, 1],
    ['web-7d9f4-h3t6v', 1, 0],   /* replacement for m8q2r */
    ['web-7d9f4-r9b2k', 0, 2],   /* scale to 5 */
    ['web-7d9f4-z4d8s', 1, 1]    /* scale to 5 */
  ];
  var PD_NODE_X = [260, 530];
  var PD_REP1 = 3, PD_REP2 = 5;
  /* pods visible after each phase: [pod, state]  R = Running, T = Terminating */
  var PD_PH = {
    first: [[0, 'R'], [1, 'R'], [2, 'R']],
    lost: [[0, 'R'], [1, 'T'], [2, 'R']],
    healed: [[0, 'R'], [2, 'R'], [3, 'R']],
    scaled: [[0, 'R'], [2, 'R'], [3, 'R'], [4, 'R'], [5, 'R']]
  };
  var pdRun = function (ph) { return ph.filter(function (p) { return p[1] === 'R'; }).length; };
  Object.keys(PD_PH).forEach(function (k) {
    var seen = {};
    PD_PH[k].forEach(function (p) {
      var key = PD_P[p[0]][1] + ':' + PD_P[p[0]][2];
      if (seen[key]) throw new Error('pods-deployments: slot clash in ' + k);
      seen[key] = 1;
    });
  });
  if (PD_PH.first.length !== PD_REP1 || pdRun(PD_PH.lost) !== PD_REP1 - 1 || pdRun(PD_PH.healed) !== PD_REP1 ||
    pdRun(PD_PH.scaled) !== PD_REP2 || PD_REP2 - PD_REP1 !== 2) throw new Error('pods-deployments: data');
  var pdPods = ids('dk-a-pd-p', PD_P.length);
  var PD_ALL = ['dk-a-pd-dep', 'dk-a-pd-rs', 'dk-a-pd-n0', 'dk-a-pd-n1', 'dk-a-pd-note', 'dk-a-pd-moral'].concat(pdPods);
  var pdPaint = painter(PD_ALL);
  /* paint pods of a phase; rs = [desired, current, ready] */
  var pdSet = function (a, base, ph, rep, rs) {
    var on = ph.map(function (p) { return 'dk-a-pd-p' + p[0]; });
    pdPaint(a, base.concat(on));
    ph.forEach(function (p) {
      var id = 'dk-a-pd-p' + p[0];
      if (p[1] === 'R') podState(a, id, 'green', 'Running');
      else podState(a, id, 'gray', 'Terminating');
    });
    a.rm(pdPods.map(function (id) { return id + 'l'; }), 'glow');
    a.text('dk-a-pd-rep', String(rep));
    a.text('dk-a-pd-rsd', rs ? String(rs[0]) : '–');
    a.text('dk-a-pd-rsc', rs ? String(rs[1]) : '–');
    a.text('dk-a-pd-rsr', rs ? String(rs[2]) : '–');
  };
  var pdBase = 'dk-a-pd-dep dk-a-pd-rs dk-a-pd-n0 dk-a-pd-n1'.split(' ');

  S.push({
    level: 'adv', id: 'pods-deployments', title: 'Pods & Deployments', pillar: 'Workloads', file: 'web.yaml', lang: 'yaml',
    tag: 'You never babysit pods. A <b>Deployment</b> owns a <b>ReplicaSet</b>, which keeps the right number of matching pods alive: it replaces lost pods and scales on request.',
    code: PD_CODE,
    html: svg(wire('dk-a-pd-w', 'M 125 112 L 125 146')) +
      I('dk-a-pd-dep', 20, 24, '<div class="hd">Deployment web</div>' + field('replicas', 'dk-a-pd-rep', String(PD_REP1)), { w: 210, cls: 'card blue hidden' }) +
      I('dk-a-pd-rs', 20, 150, '<div class="hd">ReplicaSet web-7d9f4</div>' + field('desired', 'dk-a-pd-rsd') + field('current', 'dk-a-pd-rsc') +
        field('ready', 'dk-a-pd-rsr'), { w: 210, cls: 'card purple hidden' }) +
      PD_NODE_X.map(function (x, n) {
        return I('dk-a-pd-n' + n, x, 24, '<span class="region-l">node-' + (n + 1) + '</span>', { w: 250, h: 330, cls: 'region hidden' });
      }).join('') +
      PD_P.map(function (p, k) {
        return pod('dk-a-pd-p' + k, PD_NODE_X[p[1]] + 20, 64 + p[2] * 80, 210, p[0], '<em class="dk-a-lb" id="dk-a-pd-p' + k + 'l">app: web</em>');
      }).join('') +
      noteBox('dk-a-pd-note', 20, 312, 226) +
      moral('dk-a-pd-moral', 398, 'Declare the desired state; controllers keep reality matching it'),
    steps: [
      { line: [0, 1, 2, 3], say: 'A <b>Pod</b> is the smallest unit Kubernetes runs: one or more containers that share an IP address and storage. You rarely create pods yourself; you describe a <b>Deployment</b>.', run: function (a) {
        pdSet(a, ['dk-a-pd-dep', 'dk-a-pd-n0', 'dk-a-pd-n1'], [], PD_REP1, null);
        a.rm('dk-a-pd-w', 'drawn');
      }, wait: 3400 },
      { line: [pl('replicas: 3'), pl('selector:'), pl('matchLabels:'), pl('kubectl apply')], say: 'On <code>kubectl apply</code>, the Deployment creates a <b>ReplicaSet</b>. Its only job: keep <b>' + PD_REP1 + '</b> matching pods alive.', run: function (a) {
        pdSet(a, pdBase, [], PD_REP1, [PD_REP1, 0, 0]);
        a.draw('dk-a-pd-w');
        a.flash('dk-a-pd-rs');
      }, wait: 3200 },
      { line: range(10).map(function (k) { return pl('template:') + k; }), say: 'The ReplicaSet stamps out ' + PD_REP1 + ' pods from the <b>template</b>, and the <b>scheduler</b> spreads them over the nodes. Each goes Pending → Running.', run: function (a) {
        a.draw('dk-a-pd-w');
        pdSet(a, pdBase, PD_PH.first, PD_REP1, [PD_REP1, PD_PH.first.length, pdRun(PD_PH.first)]);
        if (!a.instant) {
          PD_PH.first.forEach(function (p) {
            var id = 'dk-a-pd-p' + p[0];
            a.hide(id); a.spawn(id, 'dk-a-pd-rs'); podState(a, id, 'amber', 'Pending');
          });
          a.text('dk-a-pd-rsr', '0');
          a.later(1300, function () {
            PD_PH.first.forEach(function (p) { podState(a, 'dk-a-pd-p' + p[0], 'green', 'Running'); });
            a.set('dk-a-pd-rsr', String(pdRun(PD_PH.first)));
          });
        }
      }, wait: 3600 },
      { line: [pl('matchLabels:'), pl('      app: web'), pl('      labels:'), pl('        app: web')], say: 'Every pod carries the label <b>app: web</b>. The ReplicaSet counts pods by this <b>selector</b>, not by name, so the selector and the template labels must match.', run: function (a) {
        a.draw('dk-a-pd-w');
        pdSet(a, pdBase, PD_PH.first, PD_REP1, [PD_REP1, PD_PH.first.length, pdRun(PD_PH.first)]);
        a.add(PD_PH.first.map(function (p) { return 'dk-a-pd-p' + p[0] + 'l'; }), 'glow');
        note(a, 'dk-a-pd-note', 'blue', 'Selector <b>app: web</b> matches ' + PD_PH.first.length + ' pods. Pod names are random; labels are what controllers look for.');
      }, wait: 3600 },
      { line: [pl('delete pod')], say: 'Someone deletes pod <b>m8q2r</b> by mistake. While it terminates, only <b>' + pdRun(PD_PH.lost) + ' of ' + PD_REP1 + '</b> pods are running.', run: function (a) {
        a.draw('dk-a-pd-w');
        pdSet(a, pdBase, PD_PH.lost, PD_REP1, [PD_REP1, pdRun(PD_PH.lost), pdRun(PD_PH.lost)]);
        tone(a, 'dk-a-pd-rs', 'red');
        a.flash('dk-a-pd-p1', 'shake');
        note(a, 'dk-a-pd-note', 'red', 'Actual <b>' + pdRun(PD_PH.lost) + '</b> ≠ desired <b>' + PD_REP1 + '</b>. The same happens when a node fails or a pod is evicted.');
      }, wait: 3400 },
      { line: [pl('replicas: 3')], say: 'The ReplicaSet sees <b>' + pdRun(PD_PH.lost) + ' ≠ ' + PD_REP1 + '</b> and creates a replacement at once. This loop (compare desired with actual, then act) is called <b>self-healing</b>.', run: function (a) {
        a.draw('dk-a-pd-w');
        tone(a, 'dk-a-pd-rs', 'purple');
        pdSet(a, pdBase, PD_PH.healed, PD_REP1, [PD_REP1, pdRun(PD_PH.healed), pdRun(PD_PH.healed)]);
        if (!a.instant) { a.hide('dk-a-pd-p3'); a.spawn('dk-a-pd-p3', 'dk-a-pd-rs'); a.flash('dk-a-pd-rsr', 'changed'); }
        note(a, 'dk-a-pd-note', 'green', 'New pod <b>h3t6v</b>: a new name and a new IP, but the same template and label.');
      }, wait: 3600 },
      { line: [pl('--replicas=5'), pl('replicas: 3')], say: 'Scaling is the same loop. Set <b>replicas: ' + PD_REP2 + '</b> and ' + (PD_REP2 - PD_REP1) + ' more pods appear; scale down and the extra pods are removed.', run: function (a) {
        a.draw('dk-a-pd-w');
        tone(a, 'dk-a-pd-rs', 'purple');
        pdSet(a, pdBase, PD_PH.scaled, PD_REP2, [PD_REP2, pdRun(PD_PH.scaled), pdRun(PD_PH.scaled)]);
        if (!a.instant) { a.hide('dk-a-pd-p4 dk-a-pd-p5'); a.spawn('dk-a-pd-p4', 'dk-a-pd-rs'); a.spawn('dk-a-pd-p5', 'dk-a-pd-rs'); a.flash('dk-a-pd-rep', 'changed'); }
        note(a, 'dk-a-pd-note', 'green', 'Desired <b>' + PD_REP2 + '</b> = running <b>' + pdRun(PD_PH.scaled) + '</b>. The scheduler balances them over both nodes.');
      }, wait: 3400 },
      { line: [pl('image:')], say: 'Who owns what: <b>Deployment → ReplicaSet → Pods</b>. You edit only the Deployment. A new <b>image</b> means a new ReplicaSet; the old one is kept at 0 for rollback.', run: function (a) {
        a.draw('dk-a-pd-w');
        tone(a, 'dk-a-pd-rs', 'purple');
        pdSet(a, pdBase, PD_PH.scaled, PD_REP2, [PD_REP2, pdRun(PD_PH.scaled), pdRun(PD_PH.scaled)]);
        a.flash('dk-a-pd-dep dk-a-pd-rs');
        note(a, 'dk-a-pd-note', 'purple', 'Edit a pod directly and the change is lost when it is replaced. Change the <b>Deployment</b>.');
      }, wait: 3600 },
      { line: [pl('replicas: 3')], say: 'You declare <b>what</b> you want; Kubernetes controllers work out <b>how</b>, again and again.', run: function (a) {
        a.draw('dk-a-pd-w');
        tone(a, 'dk-a-pd-rs', 'purple');
        pdSet(a, pdBase.concat(['dk-a-pd-moral']), PD_PH.scaled, PD_REP2, [PD_REP2, pdRun(PD_PH.scaled), pdRun(PD_PH.scaled)]);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Services ======================= */
  var SV_CODE = [
    'apiVersion: v1',
    'kind: Service',
    'metadata:',
    '  name: api',
    '  namespace: shop',
    'spec:',
    '  type: ClusterIP          # the default',
    '  selector:',
    '    app: api',
    '  ports:',
    '  - port: 80               # what clients call',
    '    targetPort: 8000       # where the app listens',
    '# from web: http://api/  (api.shop.svc.cluster.local)',
    '# kubectl get endpointslices -n shop -l kubernetes.io/service-name=api'
  ].join('\n');
  var sl = function (s) { return at(SV_CODE, s); };
  /* pod name, IP, app label */
  var SV_P = [
    ['api-5f7c-k2m9d', '10.244.1.7', 'api'],
    ['api-5f7c-p4x8n', '10.244.2.4', 'api'],
    ['api-5f7c-w6r3t', '10.244.1.9', 'api'],
    ['cache-0', '10.244.2.6', 'cache']
  ];
  var SV_NEW = ['api-5f7c-b7j5q', '10.244.2.11'];   /* pod 1 replaced */
  var SV_CIP = '10.96.40.12', SV_PORT = 80, SV_TPORT = 8000;
  var SV_REQ1 = [0, 2, 1, 1, 0, 2];                 /* backend chosen per connection, all ready */
  var SV_UNREADY = 1;
  var SV_REQ2 = [2, 0, 0, 2];                       /* pod 1 not ready */
  var svCount = function (reqs, base) {
    var c = (base || [0, 0, 0]).slice();
    reqs.forEach(function (r) { c[r]++; });
    return c;
  };
  var SV_C1 = svCount(SV_REQ1), SV_C2 = svCount(SV_REQ2, SV_C1);
  var SV_SEL = SV_P.map(function (p, k) { return p[2] === 'api' ? k : -1; }).filter(function (k) { return k >= 0; });
  if (SV_SEL.join() !== '0,1,2' || SV_C1.join() !== '2,2,2' || SV_C2.join() !== '4,2,4' ||
    SV_REQ2.indexOf(SV_UNREADY) >= 0 || SV_P[1][1] === SV_NEW[1]) throw new Error('k8s-services: data');
  var SV_Y = function (k) { return 30 + k * 84; };
  var svPods = ids('dk-a-sv-p', SV_P.length), svEp = ids('dk-a-sv-e', 3), svW = ids('dk-a-sv-w', 3);
  var SV_ALL = ['dk-a-sv-web', 'dk-a-sv-svc', 'dk-a-sv-ep', 'dk-a-sv-types', 'dk-a-sv-note', 'dk-a-sv-moral'].concat(svPods, svEp);
  var svPaint = painter(SV_ALL);
  /* o: { replaced, svc, wires, ep (list of ready pods), unready, counts, cacheDim } */
  var svSet = function (a, shown, o) {
    var on = ['dk-a-sv-web'].concat(svPods, shown);
    if (o.ep) { on.push('dk-a-sv-ep'); o.ep.forEach(function (k) { on.push('dk-a-sv-e' + k); }); }
    svPaint(a, on);
    a.text('dk-a-sv-p1n', o.replaced ? SV_NEW[0] : SV_P[1][0]);
    a.text('dk-a-sv-p1i', o.replaced ? SV_NEW[1] : SV_P[1][1]);
    a.text('dk-a-sv-e1', o.replaced ? SV_NEW[1] : SV_P[1][1]);
    SV_P.forEach(function (p, k) {
      var id = 'dk-a-sv-p' + k;
      if (k === o.unready) podState(a, id, 'amber', 'Not ready');
      else podState(a, id, p[2] === 'api' ? 'green' : 'gray', 'Ready');
    });
    if (o.cacheDim) a.add('dk-a-sv-p3', 'dim'); else a.rm('dk-a-sv-p3', 'dim');
    svW.forEach(function (w, k) {
      if (o.wires && k !== o.unready) a.add(w, 'drawn'); else a.rm(w, 'drawn');
    });
    range(3).forEach(function (k) { a.text('dk-a-sv-p' + k + 'c', o.counts ? o.counts[k] + ' req' : ''); });
  };
  var svTraffic = function (a, reqs) {
    reqs.forEach(function (r, j) {
      a.later(250 + j * 420, function () {
        a.send('dk-a-sv-web', 'dk-a-sv-svc', 'GET /', '');
        a.later(380, function () { a.send('dk-a-sv-svc', 'dk-a-sv-p' + r, ':' + SV_TPORT, 'ok'); });
      });
    });
  };

  S.push({
    level: 'adv', id: 'k8s-services', title: 'Services: Stable Addresses', pillar: 'Networking', file: 'api-service.yaml', lang: 'yaml',
    tag: 'Pods come and go and change IPs. A <b>Service</b> gives a group of pods one stable name and virtual IP, picks its pods by <b>label</b>, and sends traffic only to pods that are <b>ready</b>.',
    code: SV_CODE,
    html: svg(SV_SEL.map(function (k) {
      return wire('dk-a-sv-w' + k, 'M 444 196 C 500 196, 500 ' + (SV_Y(k) + 30) + ', 556 ' + (SV_Y(k) + 30));
    }).join('')) +
      I('dk-a-sv-web', 20, 150, '<div class="hd">web pod</div><div class="dk-a-sm">KumoCart storefront</div>', { w: 170, cls: 'card blue hidden' }) +
      I('dk-a-sv-svc', 230, 140, '<div class="hd">Service api</div>' + field('ClusterIP', 'dk-a-sv-cip', SV_CIP) +
        field('port', 'dk-a-sv-port', SV_PORT + ' → ' + SV_TPORT), { w: 214, cls: 'card purple hidden' }) +
      SV_P.map(function (p, k) {
        return pod('dk-a-sv-p' + k, 560, SV_Y(k), 220, p[0],
          '<em class="dk-a-lb">app: ' + p[2] + '</em><span class="dk-a-ip" id="dk-a-sv-p' + k + 'i">' + p[1] + '</span>' +
          '<b class="dk-a-cnt" id="dk-a-sv-p' + k + 'c"></b>');
      }).join('') +
      I('dk-a-sv-ep', 230, 300, '<div class="hd">EndpointSlice · api</div><div class="dk-a-eps">' +
        SV_SEL.map(function (k) { return '<span class="dk-a-ep hidden" id="dk-a-sv-e' + k + '">' + SV_P[k][1] + '</span>'; }).join('') + '</div>',
        { w: 310, cls: 'card green hidden' }) +
      I('dk-a-sv-types', 230, 290, '<div class="hd">Service types</div>' +
        '<div class="dk-a-tr"><b>ClusterIP</b><span>Reachable only inside the cluster</span></div>' +
        '<div class="dk-a-tr"><b>NodePort</b><span>Also a port 30000–32767 on every node</span></div>' +
        '<div class="dk-a-tr"><b>LoadBalancer</b><span>Also a cloud load balancer in front</span></div>', { w: 310, cls: 'card amber hidden' }) +
      noteBox('dk-a-sv-note', 20, 268, 190) +
      moral('dk-a-sv-moral', 404, 'Call the Service name; labels and readiness decide which pods answer'),
    steps: [
      { line: [sl('from web')], say: 'KumoCart’s <b>web</b> pods must call the <b>api</b> pods. But at which address? Every pod has its own IP, and pods come and go.', run: function (a) {
        svSet(a, [], {});
      }, wait: 3200 },
      { line: [sl('from web')], say: 'When pod p4x8n is replaced, the new pod gets a <b>new IP</b>: ' + SV_P[1][1] + ' → ' + SV_NEW[1] + '. Anything that saved the old IP now breaks.', run: function (a) {
        svSet(a, ['dk-a-sv-note'], { replaced: true });
        a.flash('dk-a-sv-p1', 'changed');
        note(a, 'dk-a-sv-note', 'red', 'Pod IPs are <b>temporary</b>. Never hard-code them.');
      }, wait: 3400 },
      { line: [0, 1, 2, 3, 4, 5, sl('type:')], say: 'A <b>Service</b> gives the group one stable virtual IP, the <b>ClusterIP</b>, and a DNS name, <b>api</b>. Both stay the same for the life of the Service.', run: function (a) {
        svSet(a, ['dk-a-sv-svc', 'dk-a-sv-note'], { replaced: true });
        a.flash('dk-a-sv-svc');
        note(a, 'dk-a-sv-note', 'purple', 'Inside namespace shop, <b>api</b> resolves to ' + SV_CIP + '.');
      }, wait: 3400 },
      { line: [sl('selector:'), sl('app: api')], say: 'The <b>selector app: api</b> picks the pods. The cache pod has a different label, so it is never chosen: labels decide, not names.', run: function (a) {
        svSet(a, ['dk-a-sv-svc', 'dk-a-sv-note'], { replaced: true, wires: true, cacheDim: true });
        note(a, 'dk-a-sv-note', 'blue', 'Selector matches <b>' + SV_SEL.length + '</b> of ' + SV_P.length + ' pods.');
      }, wait: 3400 },
      { line: [sl('endpointslices')], say: 'Kubernetes keeps an <b>EndpointSlice</b>: the IPs of the matching pods that are <b>ready</b>. It updates itself whenever pods come, go or change state.', run: function (a) {
        svSet(a, ['dk-a-sv-svc'], { replaced: true, wires: true, cacheDim: true, ep: SV_SEL });
        a.flash('dk-a-sv-ep');
      }, wait: 3400 },
      { line: [sl('port: 80'), sl('targetPort'), sl('from web')], say: 'web calls <b>http://api/</b>. DNS returns the ClusterIP, and <b>kube-proxy</b> rules on every node send each connection to one endpoint, on port <b>' + SV_TPORT + '</b>.', run: function (a) {
        svSet(a, ['dk-a-sv-svc'], { replaced: true, wires: true, cacheDim: true, ep: SV_SEL, counts: SV_C1 });
        svTraffic(a, SV_REQ1);
      }, wait: 4000 },
      { line: [sl('endpointslices')], say: 'If a pod stops being <b>ready</b>, it leaves the EndpointSlice and gets no new connections until it recovers. Its neighbours take the load.', run: function (a) {
        var ep = SV_SEL.filter(function (k) { return k !== SV_UNREADY; });
        svSet(a, ['dk-a-sv-svc'], { replaced: true, wires: true, cacheDim: true, ep: ep, unready: SV_UNREADY, counts: SV_C2 });
        svTraffic(a, SV_REQ2);
      }, wait: 4000 },
      { line: [sl('type:')], say: '<b>ClusterIP</b> is for traffic inside the cluster. <b>NodePort</b> and <b>LoadBalancer</b> build on it to let traffic in from outside.', run: function (a) {
        svSet(a, ['dk-a-sv-svc', 'dk-a-sv-types'], { replaced: true, wires: true, cacheDim: true, unready: SV_UNREADY, counts: SV_C2 });
      }, wait: 3800 },
      { line: [sl('selector:'), sl('from web')], say: 'Clients only know the <b>name</b>. Labels and readiness quietly decide who answers.', run: function (a) {
        svSet(a, ['dk-a-sv-svc', 'dk-a-sv-moral'], { replaced: true, wires: true, cacheDim: true, unready: SV_UNREADY, counts: SV_C2 });
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. ConfigMaps & Secrets ======================= */
  var CS_PW = 's3cr3t-example', CS_B64 = 'czNjcjN0LWV4YW1wbGU=';
  var CS_LOG = ['info', 'debug'];
  var CS_FEAT = '{"coupons": true}';
  var CS_POD = ['api-7c4d-q9z1m', 'api-6b2e-v5k8h'];  /* before / after rollout restart */
  var CS_CODE = [
    'apiVersion: v1',
    'kind: ConfigMap',
    'metadata: { name: api-config }',
    'data:',
    '  LOG_LEVEL: "' + CS_LOG[0] + '"',
    '  features.json: \'' + CS_FEAT + '\'',
    '---',
    'apiVersion: v1',
    'kind: Secret',
    'metadata: { name: db-cred }',
    'type: Opaque',
    'stringData:                # stored as base64 in .data',
    '  DB_PASSWORD: "' + CS_PW + '"',
    '---',
    '# api Deployment, pod template (excerpt)',
    'env:',
    '- name: LOG_LEVEL',
    '  valueFrom: { configMapKeyRef: { name: api-config, key: LOG_LEVEL } }',
    '- name: DB_PASSWORD',
    '  valueFrom: { secretKeyRef: { name: db-cred, key: DB_PASSWORD } }',
    'volumeMounts:',
    '- { name: cfg, mountPath: /etc/kumo }',
    'volumes:',
    '- { name: cfg, configMap: { name: api-config } }',
    '# kubectl rollout restart deployment/api'
  ].join('\n');
  var cl = function (s) { return at(CS_CODE, s); };
  if ((typeof btoa === 'function' && btoa(CS_PW) !== CS_B64) || CS_B64.length !== 20) throw new Error('config-secrets: data');
  var CS_ALL = ['dk-a-cs-img', 'dk-a-cs-cm', 'dk-a-cs-sec', 'dk-a-cs-dec', 'dk-a-cs-pod', 'dk-a-cs-env', 'dk-a-cs-files',
    'dk-a-cs-prot', 'dk-a-cs-note', 'dk-a-cs-moral'];
  var csPaint = painter(CS_ALL);
  /* o: { cm: log level in the ConfigMap, env: env value, file: file value, pod: pod index, stale } */
  var csSet = function (a, shown, o) {
    csPaint(a, shown);
    a.text('dk-a-cs-cml', o.cm || CS_LOG[0]);
    a.text('dk-a-cs-envl', o.env || CS_LOG[0]);
    a.text('dk-a-cs-fl', o.file || CS_LOG[0]);
    a.text('dk-a-cs-podn', CS_POD[o.pod || 0]);
    tone(a, 'dk-a-cs-envr', o.stale ? 'red' : '');
    tone(a, 'dk-a-cs-fr', o.fresh ? 'green' : '');
    tone(a, 'dk-a-cs-cmr', o.cm && o.cm !== CS_LOG[0] ? 'amber' : '');
  };
  var csBase = ['dk-a-cs-img', 'dk-a-cs-cm', 'dk-a-cs-sec'];

  S.push({
    level: 'adv', id: 'config-secrets', title: 'ConfigMaps & Secrets', pillar: 'Configuration', file: 'api-config.yaml', lang: 'yaml',
    tag: 'Keep settings out of the image: <b>ConfigMaps</b> for plain config, <b>Secrets</b> for sensitive values. Env vars are read once at start; mounted files can update. And base64 is <b>not</b> encryption.',
    code: CS_CODE,
    html: svg() +
      I('dk-a-cs-img', 20, 20, '<div class="hd">image api:2.3.0</div><div class="dk-a-sm">One image for every environment</div>' +
        '<div class="row"><span class="chip">dev</span><span class="chip">stg</span><span class="chip">prod</span></div>', { w: 240, cls: 'card blue hidden' }) +
      I('dk-a-cs-cm', 20, 140, '<div class="hd">ConfigMap api-config</div>' +
        '<div class="field" id="dk-a-cs-cmr"><i>LOG_LEVEL</i><b id="dk-a-cs-cml">' + CS_LOG[0] + '</b></div>' +
        '<div class="dk-a-kvb"><i>features.json</i><b>' + CS_FEAT + '</b></div>', { w: 240, cls: 'card green hidden' }) +
      I('dk-a-cs-sec', 20, 284, '<div class="hd">Secret db-cred</div>' +
        '<div class="dk-a-kvb"><i>data.DB_PASSWORD</i><b>' + CS_B64 + '</b></div>', { w: 240, cls: 'card amber hidden' }) +
      I('dk-a-cs-note', 282, 20, '<span id="dk-a-cs-notet">–</span>', { w: 216, cls: 'dk-a-note gray hidden' }) +
      I('dk-a-cs-prot', 282, 150, '<div class="hd">Protect Secrets</div>' +
        '<div class="dk-a-pr">Encryption at rest in etcd</div><div class="dk-a-pr">RBAC: few may read Secrets</div>' +
        '<div class="dk-a-pr">Not in Git (or encrypted)</div>', { w: 216, cls: 'card purple hidden' }) +
      I('dk-a-cs-dec', 282, 290, '<div class="dk-a-cmd">$ base64 -d</div><div class="dk-a-kvb"><i>decoded</i><b>' + CS_PW + '</b></div>',
        { w: 216, cls: 'card red hidden' }) +
      I('dk-a-cs-pod', 520, 20, '<div class="hd">Pod <span id="dk-a-cs-podn">' + CS_POD[0] + '</span></div>', { w: 260, h: 330, cls: 'card gray hidden' }) +
      I('dk-a-cs-env', 534, 62, '<div class="dk-a-sub">environment variables</div>' +
        '<div class="field" id="dk-a-cs-envr"><i>LOG_LEVEL</i><b id="dk-a-cs-envl">' + CS_LOG[0] + '</b></div>' +
        '<div class="field"><i>DB_PASSWORD</i><b>••••••</b></div>', { w: 232, cls: 'dk-a-box hidden' }) +
      I('dk-a-cs-files', 534, 210, '<div class="dk-a-sub">files in /etc/kumo</div>' +
        '<div class="field" id="dk-a-cs-fr"><i>LOG_LEVEL</i><b id="dk-a-cs-fl">' + CS_LOG[0] + '</b></div>' +
        '<div class="field"><i>features.json</i><b>coupons</b></div>', { w: 232, cls: 'dk-a-box hidden' }) +
      moral('dk-a-cs-moral', 398, 'Config lives outside the image; Secrets are encoded, not encrypted'),
    steps: [
      { line: [cl('api Deployment')], say: 'KumoCart builds <b>one image</b> for the api and runs it in dev, staging and prod. Whatever differs per environment must live <b>outside</b> the image.', run: function (a) {
        csSet(a, ['dk-a-cs-img'], {});
      }, wait: 3200 },
      { line: [0, 1, 2, 3, 4, 5], say: 'A <b>ConfigMap</b> holds plain settings as key–value pairs: a single value such as the log level, or a whole file such as features.json.', run: function (a) {
        csSet(a, ['dk-a-cs-img', 'dk-a-cs-cm'], {});
        a.flash('dk-a-cs-cm');
      }, wait: 3200 },
      { line: [7, 8, 9, 10, cl('stringData'), cl('DB_PASSWORD: "')], say: 'A <b>Secret</b> holds sensitive values. You may write them in <b>stringData</b>; Kubernetes stores them base64-encoded in <b>data</b>.', run: function (a) {
        csSet(a, csBase, {});
        a.flash('dk-a-cs-sec');
      }, wait: 3400 },
      { line: [cl('stringData')], say: 'But base64 is an <b>encoding, not encryption</b>. Anyone allowed to read the Secret can decode it with one command.', run: function (a) {
        csSet(a, csBase.concat(['dk-a-cs-dec']), {});
        a.flash('dk-a-cs-dec', 'shake');
      }, wait: 3400 },
      { line: [cl('env:'), cl('- name: LOG_LEVEL'), cl('configMapKeyRef'), cl('- name: DB_PASSWORD'), cl('secretKeyRef')], say: 'The pod can read both as <b>environment variables</b>. Their values are copied in once, when the container <b>starts</b>.', run: function (a) {
        csSet(a, csBase.concat(['dk-a-cs-pod', 'dk-a-cs-env']), {});
        a.send('dk-a-cs-cm', 'dk-a-cs-env', 'LOG_LEVEL', '');
        a.later(300, function () { a.send('dk-a-cs-sec', 'dk-a-cs-env', 'DB_PASSWORD', ''); });
      }, wait: 3400 },
      { line: [cl('volumeMounts'), cl('mountPath'), cl('volumes:'), cl('configMap: {')], say: 'Or mount the ConfigMap as a <b>volume</b>: each key becomes a file under /etc/kumo, which the app can re-read at any time.', run: function (a) {
        csSet(a, csBase.concat(['dk-a-cs-pod', 'dk-a-cs-env', 'dk-a-cs-files']), {});
        a.send('dk-a-cs-cm', 'dk-a-cs-files', 'files', '');
      }, wait: 3400 },
      { line: [cl('LOG_LEVEL: "')], say: 'Now change LOG_LEVEL to <b>' + CS_LOG[1] + '</b>. The mounted file follows after a short delay (often up to a minute). The <b>env var does not</b>: it keeps the old value.', run: function (a) {
        csSet(a, csBase.concat(['dk-a-cs-pod', 'dk-a-cs-env', 'dk-a-cs-files', 'dk-a-cs-note']), { cm: CS_LOG[1], file: CS_LOG[1], stale: true, fresh: true });
        if (!a.instant) {
          a.text('dk-a-cs-fl', CS_LOG[0]);
          a.later(1100, function () { a.set('dk-a-cs-fl', CS_LOG[1]); });
        }
        note(a, 'dk-a-cs-note', 'red', 'File: <b>' + CS_LOG[1] + '</b>. Env var: still <b>' + CS_LOG[0] + '</b>. The running process never sees the change.');
      }, wait: 3800 },
      { line: [cl('rollout restart')], say: 'To pick up env changes, <b>restart the pods</b>. <code>kubectl rollout restart</code> replaces them one by one, and each new pod reads fresh values.', run: function (a) {
        csSet(a, csBase.concat(['dk-a-cs-pod', 'dk-a-cs-env', 'dk-a-cs-files', 'dk-a-cs-note']), { cm: CS_LOG[1], env: CS_LOG[1], file: CS_LOG[1], pod: 1, fresh: true });
        tone(a, 'dk-a-cs-envr', 'green');
        a.flash('dk-a-cs-pod');
        note(a, 'dk-a-cs-note', 'green', 'New pod, env var <b>' + CS_LOG[1] + '</b>. A common trick: put a hash of the config in a pod annotation, so any change triggers a rollout.');
      }, wait: 3800 },
      { line: [cl('kind: Secret'), cl('type: Opaque')], say: 'Treat Secrets as sensitive: turn on <b>encryption at rest</b> for etcd, limit who can <b>read Secrets</b> with RBAC, and keep them out of Git.', run: function (a) {
        csSet(a, csBase.concat(['dk-a-cs-pod', 'dk-a-cs-env', 'dk-a-cs-files', 'dk-a-cs-prot', 'dk-a-cs-dec']), { cm: CS_LOG[1], env: CS_LOG[1], file: CS_LOG[1], pod: 1 });
        a.flash('dk-a-cs-prot');
      }, wait: 3800 },
      { line: [cl('stringData'), cl('volumeMounts')], say: 'Same image everywhere, settings injected at run time, Secrets guarded by access control.', run: function (a) {
        csSet(a, csBase.concat(['dk-a-cs-pod', 'dk-a-cs-env', 'dk-a-cs-files', 'dk-a-cs-prot', 'dk-a-cs-moral']), { cm: CS_LOG[1], env: CS_LOG[1], file: CS_LOG[1], pod: 1 });
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Probes & Rolling Updates ======================= */
  var PR_REP = 4, PR_SURGE = 1, PR_UNAV = 0;
  var PR_START = [2, 30], PR_LIVE = [10, 3];        /* [periodSeconds, failureThreshold] */
  var PR_VER = ['1.4.0', '1.5.0', '1.6.0'];
  var PR_CODE = [
    '# web Deployment (excerpt: selector and labels as before)',
    'spec:',
    '  replicas: ' + PR_REP,
    '  strategy:',
    '    type: RollingUpdate',
    '    rollingUpdate: { maxSurge: ' + PR_SURGE + ', maxUnavailable: ' + PR_UNAV + ' }',
    '  template:',
    '    spec:',
    '      containers:',
    '      - name: web',
    '        image: registry.kumocart.example/web:' + PR_VER[1],
    '        startupProbe:',
    '          httpGet: { path: /healthz, port: 3000 }',
    '          periodSeconds: ' + PR_START[0],
    '          failureThreshold: ' + PR_START[1] + '   # up to 60 s to boot',
    '        readinessProbe:',
    '          httpGet: { path: /ready, port: 3000 }',
    '          periodSeconds: 5',
    '        livenessProbe:',
    '          httpGet: { path: /healthz, port: 3000 }',
    '          periodSeconds: ' + PR_LIVE[0],
    '          failureThreshold: ' + PR_LIVE[1] + '    # stuck ~30 s → restart',
    '# kubectl rollout status deployment/web',
    '# kubectl rollout undo deployment/web'
  ].join('\n');
  var rl = function (s) { return at(PR_CODE, s); };
  /* pods: o0..o3 = 1.4.0, n0..n3 = 1.5.0, b0 = 1.6.0 (broken) */
  var PR_PODS = ['o0', 'o1', 'o2', 'o3', 'n0', 'n1', 'n2', 'n3', 'b0'];
  var PR_VOF = function (p) { return p[0] === 'o' ? 0 : p[0] === 'n' ? 1 : 2; };
  /* phases: list of [pod, state, restarts]; states R ready, N not ready, S starting, T terminating */
  var PR_PH = {
    steady: [['o0', 'R'], ['o1', 'R'], ['o2', 'R'], ['o3', 'R']],
    live: [['o0', 'R'], ['o1', 'R'], ['o2', 'R'], ['o3', 'R', 1]],
    ready: [['o0', 'R'], ['o1', 'R'], ['o2', 'N'], ['o3', 'R', 1]],
    surge: [['o0', 'R'], ['o1', 'R'], ['o2', 'R'], ['o3', 'R', 1], ['n0', 'S']],
    swap: [['n0', 'R'], ['o1', 'R'], ['o2', 'R'], ['o3', 'R', 1], ['n1', 'S']],
    done: [['n0', 'R'], ['n1', 'R'], ['n2', 'R'], ['n3', 'R']],
    stuck: [['n0', 'R'], ['n1', 'R'], ['n2', 'R'], ['n3', 'R'], ['b0', 'N']],
    undo: [['n0', 'R'], ['n1', 'R'], ['n2', 'R'], ['n3', 'R']]
  };
  var prReady = function (ph) { return ph.filter(function (p) { return p[1] === 'R'; }).length; };
  ['surge', 'swap', 'done', 'stuck', 'undo'].forEach(function (k) {
    if (PR_PH[k].length > PR_REP + PR_SURGE || prReady(PR_PH[k]) < PR_REP - PR_UNAV) throw new Error('probes-rollouts: rollout limits in ' + k);
  });
  if (PR_START[0] * PR_START[1] !== 60 || PR_LIVE[0] * PR_LIVE[1] !== 30 || prReady(PR_PH.ready) !== 3 ||
    PR_PH.done.some(function (p) { return PR_VOF(p[0]) !== 1; })) throw new Error('probes-rollouts: data');
  var PR_X = function (k) { return 182 + k * 122; };
  var prIds = PR_PODS.map(function (p) { return 'dk-a-pr-' + p; });
  var PR_ALL = ['dk-a-pr-svc', 'dk-a-pr-q0', 'dk-a-pr-q1', 'dk-a-pr-q2', 'dk-a-pr-cnt', 'dk-a-pr-note', 'dk-a-pr-moral'].concat(prIds);
  var prPaint = painter(PR_ALL);
  var PR_ST = { R: ['green', 'Ready'], N: ['amber', 'Not ready'], S: ['amber', 'Starting'], T: ['gray', 'Terminating'] };
  var prSet = function (a, shown, ph, counters) {
    prPaint(a, ['dk-a-pr-svc', 'dk-a-pr-q0', 'dk-a-pr-q1', 'dk-a-pr-q2'].concat(ph.map(function (p) { return 'dk-a-pr-' + p[0]; }), shown,
      counters ? ['dk-a-pr-cnt'] : []));
    ph.forEach(function (p, k) {
      var id = 'dk-a-pr-' + p[0];
      a.move(id, PR_X(k), 160);
      podState(a, id, PR_ST[p[1]][0], PR_ST[p[1]][1]);
      a.text(id + 'r', 'restarts ' + (p[2] || 0));
    });
    a.rm(['dk-a-pr-q0', 'dk-a-pr-q1', 'dk-a-pr-q2'], 'glow');
    if (counters) {
      a.text('dk-a-pr-ct', String(ph.length));
      a.text('dk-a-pr-cr', String(prReady(ph)));
    }
  };
  var prTraffic = function (a, ph) {
    var ready = ph.filter(function (p) { return p[1] === 'R'; });
    ready.forEach(function (p, j) {
      a.later(200 + j * 300, function () { a.send('dk-a-pr-svc', 'dk-a-pr-' + p[0], 'GET', 'ok'); });
    });
  };

  S.push({
    level: 'adv', id: 'probes-rollouts', title: 'Probes & Rolling Updates', pillar: 'Reliability', file: 'web-rollout.yaml', lang: 'yaml',
    tag: 'Probes tell Kubernetes whether a container has <b>started</b>, is <b>ready</b> for traffic, and is still <b>alive</b>. A rolling update uses readiness to swap versions with no downtime, and <b>undo</b> rolls back.',
    code: PR_CODE,
    html: svg() +
      I('dk-a-pr-q0', 20, 20, '<div class="hd">startupProbe</div><div class="dk-a-sm">Gives slow apps time to boot</div>', { w: 240, cls: 'card blue hidden' }) +
      I('dk-a-pr-q1', 280, 20, '<div class="hd">readinessProbe</div><div class="dk-a-sm">Fails → no traffic, no restart</div>', { w: 240, cls: 'card amber hidden' }) +
      I('dk-a-pr-q2', 540, 20, '<div class="hd">livenessProbe</div><div class="dk-a-sm">Fails ' + PR_LIVE[1] + '× → container restart</div>', { w: 240, cls: 'card red hidden' }) +
      I('dk-a-pr-svc', 20, 170, '<div class="hd">Service web</div><div class="dk-a-sm">ready pods only</div>', { w: 140, cls: 'card purple hidden' }) +
      PR_PODS.map(function (p) {
        var id = 'dk-a-pr-' + p;
        return I(id, PR_X(0), 160, '<div class="dk-a-pv">web:' + PR_VER[PR_VOF(p)] + '</div>' +
          '<div class="dk-a-ps"><i class="dk-a-dot"></i><span class="dk-a-st" id="' + id + 's">Pending</span></div>' +
          '<div class="dk-a-rs" id="' + id + 'r">restarts 0</div>', { w: 112, cls: 'dk-a-pod dk-a-podv' + PR_VOF(p) + ' gray hidden' });
      }).join('') +
      I('dk-a-pr-cnt', 182, 262, '<span class="dk-a-kv"><i>pods</i><b id="dk-a-pr-ct">–</b><i>/ max ' + (PR_REP + PR_SURGE) + '</i></span>' +
        '<span class="dk-a-kv"><i>ready</i><b id="dk-a-pr-cr">–</b><i>/ min ' + (PR_REP - PR_UNAV) + '</i></span>', { w: 598, cls: 'dk-a-cnt-bar hidden' }) +
      noteBox('dk-a-pr-note', 20, 310, 760) +
      moral('dk-a-pr-moral', 398, 'Honest probes + small surges = updates nobody notices'),
    steps: [
      { line: [rl('replicas:'), rl('startupProbe'), rl('readinessProbe'), rl('livenessProbe')], say: 'Four pods of web:' + PR_VER[0] + ' serve traffic. Three <b>probes</b> let the kubelet check each container in a different way.', run: function (a) {
        prSet(a, [], PR_PH.steady, false);
        prTraffic(a, PR_PH.steady);
      }, wait: 3600 },
      { line: [rl('livenessProbe'), rl('periodSeconds: 10'), rl('failureThreshold: 3')], say: 'One pod deadlocks: still running, but answering nothing. <b>Liveness</b> fails ' + PR_LIVE[1] + ' times in a row (about ' + PR_LIVE[0] * PR_LIVE[1] + ' s), so the kubelet <b>restarts</b> the container.', run: function (a) {
        prSet(a, ['dk-a-pr-note'], PR_PH.live, false);
        a.add('dk-a-pr-q2', 'glow');
        if (!a.instant) {
          podState(a, 'dk-a-pr-o3', 'red', 'Liveness failed'); a.text('dk-a-pr-o3r', 'restarts 0');
          a.later(1200, function () { podState(a, 'dk-a-pr-o3', 'amber', 'Restarting'); });
          a.later(2200, function () { podState(a, 'dk-a-pr-o3', 'green', 'Ready'); a.set('dk-a-pr-o3r', 'restarts 1'); });
        }
        note(a, 'dk-a-pr-note', 'red', 'Liveness answers one question: <b>is it stuck beyond repair?</b> Keep it cheap, and never let it depend on the database.');
      }, wait: 4000 },
      { line: [rl('readinessProbe'), rl('/ready')], say: 'Another pod loses its cache connection. <b>Readiness</b> fails, so the pod leaves the Service’s endpoints. It is <b>not</b> restarted, and comes back once it recovers.', run: function (a) {
        prSet(a, ['dk-a-pr-note'], PR_PH.ready, false);
        a.add('dk-a-pr-q1', 'glow');
        prTraffic(a, PR_PH.ready);
        note(a, 'dk-a-pr-note', 'amber', 'Readiness answers: <b>should I get traffic right now?</b> ' + prReady(PR_PH.ready) + ' of ' + PR_REP + ' pods share the load meanwhile.');
      }, wait: 3800 },
      { line: [rl('strategy:'), rl('type: RollingUpdate'), rl('rollingUpdate:'), rl('image:')], say: 'Now ship web:' + PR_VER[1] + '. With <b>maxSurge ' + PR_SURGE + '</b> and <b>maxUnavailable ' + PR_UNAV + '</b>, Kubernetes may run one extra pod but never drops below ' + PR_REP + ' ready ones.', run: function (a) {
        prSet(a, ['dk-a-pr-note'], PR_PH.surge, true);
        a.flash('dk-a-pr-n0');
        note(a, 'dk-a-pr-note', 'blue', 'Pods <b>' + PR_PH.surge.length + '</b> ≤ ' + (PR_REP + PR_SURGE) + ', ready <b>' + prReady(PR_PH.surge) + '</b> ≥ ' + (PR_REP - PR_UNAV) +
          '. (The defaults are 25% / 25%.)');
      }, wait: 4000 },
      { line: [rl('startupProbe'), rl('failureThreshold: 30'), rl('readinessProbe')], say: 'The new pod passes its <b>startup</b> probe (it has up to ' + PR_START[0] * PR_START[1] + ' s), then <b>readiness</b>. Only then is one old pod terminated and the next new one started.', run: function (a) {
        prSet(a, ['dk-a-pr-note'], PR_PH.swap, true);
        a.add('dk-a-pr-q0', 'glow');
        if (!a.instant) {
          prSet(a, ['dk-a-pr-note', 'dk-a-pr-o0'], PR_PH.surge, true);
          a.add('dk-a-pr-q0', 'glow');
          a.later(900, function () { podState(a, 'dk-a-pr-n0', 'green', 'Ready'); });
          a.later(1700, function () { podState(a, 'dk-a-pr-o0', 'gray', 'Terminating'); });
          a.later(2500, function () { prSet(a, ['dk-a-pr-note'], PR_PH.swap, true); a.add('dk-a-pr-q0', 'glow'); });
        }
        note(a, 'dk-a-pr-note', 'green', 'Readiness is the gate: a new pod that is not ready never replaces an old one.');
      }, wait: 4200 },
      { line: [rl('rollout status')], say: 'The same step repeats until all ' + PR_REP + ' pods run ' + PR_VER[1] + '. <code>kubectl rollout status</code> waits and reports “successfully rolled out”.', run: function (a) {
        prSet(a, ['dk-a-pr-note'], PR_PH.done, true);
        prTraffic(a, PR_PH.done);
        note(a, 'dk-a-pr-note', 'green', 'Old ReplicaSet scaled to 0 and kept as <b>revision history</b>. Users never saw an error.');
      }, wait: 3800 },
      { line: [rl('image:'), rl('rollout status')], say: 'Next, web:' + PR_VER[2] + ' has a bug: its readiness check never passes. The surge pod stays <b>Not ready</b>, so no old pod is removed. The rollout <b>stalls</b>, safely.', run: function (a) {
        prSet(a, ['dk-a-pr-note'], PR_PH.stuck, true);
        a.flash('dk-a-pr-b0', 'shake');
        note(a, 'dk-a-pr-note', 'amber', 'Still ' + prReady(PR_PH.stuck) + ' ready pods on ' + PR_VER[1] + '. After progressDeadlineSeconds (default 600 s) the Deployment reports <b>ProgressDeadlineExceeded</b>.');
      }, wait: 4200 },
      { line: [rl('rollout undo')], say: '<code>kubectl rollout undo</code> goes back to the previous revision: the broken pod is removed and the ' + PR_VER[1] + ' ReplicaSet stays in charge.', run: function (a) {
        prSet(a, ['dk-a-pr-note'], PR_PH.undo, true);
        prTraffic(a, PR_PH.undo);
        note(a, 'dk-a-pr-note', 'purple', 'Then fix the bug and ship a new version. Undo is a safety net, not a deployment plan.');
      }, wait: 3800 },
      { line: [rl('startupProbe'), rl('readinessProbe'), rl('livenessProbe'), rl('rollingUpdate:')], say: 'Startup protects slow boots, readiness guards traffic, liveness fixes hangs, and the rollout strategy uses them all.', run: function (a) {
        prSet(a, ['dk-a-pr-moral'], PR_PH.undo, true);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pods-deployments': {
      facts: [
        ['Pod', 'One or more containers scheduled together, sharing a network namespace (one IP) and volumes'],
        ['ReplicaSet', 'Keeps N pods that match its label selector running'],
        ['Deployment', 'Manages ReplicaSets so you can roll out and roll back versions'],
        ['Reconciliation loop', 'Controllers compare desired state with actual state and act on the difference'],
        ['Scheduler', 'Picks a node for each new pod, based on free resources and rules']
      ],
      pitfalls: [
        'Creating bare pods: nothing recreates them when they die or a node fails.',
        'A selector that does not match the template labels: the API rejects it, and the selector of a Deployment cannot be changed later.',
        'Editing a running pod by hand: the next replacement brings back the template.',
        'Running one replica of an important service: any restart becomes downtime.'
      ],
      uses: [
        'Stateless web and API servers, scaled by changing replicas.',
        'Self-healing after node failures or drains during maintenance.',
        'Version history for quick rollbacks (kubectl rollout history).'
      ],
      interview: [
        { q: 'What is the difference between a Pod, a ReplicaSet and a Deployment?', a: 'A Pod runs containers. A ReplicaSet keeps a number of identical pods alive by label. A Deployment manages ReplicaSets to roll versions forward and back; you normally only write the Deployment.' },
        { q: 'A pod is deleted. What happens and why?', a: 'The ReplicaSet controller sees fewer matching pods than desired and creates a new one from the template. The new pod gets a new name and IP.' }
      ]
    },
    'k8s-services': {
      facts: [
        ['ClusterIP', 'A stable virtual IP inside the cluster (the default Service type)'],
        ['Selector', 'Labels that choose which pods back the Service'],
        ['EndpointSlice', 'The list of ready pod IPs and ports behind a Service'],
        ['kube-proxy', 'Programs each node (iptables, IPVS or nftables) to forward Service traffic to endpoints'],
        ['DNS name', '<service>.<namespace>.svc.cluster.local, or just <service> in the same namespace']
      ],
      pitfalls: [
        'A typo in the selector: the Service exists but has no endpoints, so calls fail.',
        'Mixing up port (what clients call) and targetPort (where the container listens).',
        'Expecting perfect round robin: connections are spread, but long-lived ones stay on one pod.',
        'Opening a LoadBalancer per service: each one costs money; an Ingress or Gateway can share one.'
      ],
      uses: [
        'Service-to-service calls by name (web → api).',
        'Rolling updates without clients noticing, because only ready pods get traffic.',
        'Exposing an app to the internet with LoadBalancer, or with Ingress / Gateway API in front of ClusterIP services.'
      ],
      interview: [
        { q: 'Why not call pods by IP?', a: 'Pod IPs change whenever pods are replaced or rescheduled. A Service gives a stable name and IP and tracks the current ready pods for you.' },
        { q: 'A Service has no endpoints. What do you check?', a: 'That the selector matches the pod labels (kubectl get pods --show-labels), that the pods are in the same namespace, and that they are passing readiness.' }
      ]
    },
    'config-secrets': {
      facts: [
        ['ConfigMap', 'Non-secret configuration as key–value pairs or whole files'],
        ['Secret', 'Sensitive data, stored base64-encoded; access controlled by RBAC'],
        ['Env var injection', 'Values copied in at container start; changes need a restart'],
        ['Volume mount', 'Keys become files; updates reach the pod after a delay (not with subPath)'],
        ['Encryption at rest', 'API server setting that encrypts Secrets before they are written to etcd']
      ],
      pitfalls: [
        'Thinking base64 hides the value: it is trivially reversible.',
        'Committing Secret YAML to Git in plain form.',
        'Changing a ConfigMap and expecting env vars to update without a restart.',
        'Granting broad "get secrets" rights, or letting anyone exec into pods that hold them.'
      ],
      uses: [
        'Per-environment settings (log level, feature flags, endpoints) with one image.',
        'Database passwords, API keys and TLS certificates for pods.',
        'Syncing values from a cloud secret manager or Vault into Secrets with an operator.'
      ],
      interview: [
        { q: 'Is a Kubernetes Secret encrypted?', a: 'Not by default in the sense of encryption: data is base64-encoded. You protect it with encryption at rest for etcd, strict RBAC, and often an external secret manager.' },
        { q: 'You changed a ConfigMap but the app still uses the old value. Why?', a: 'It is probably read from an env var, which is set only at container start. Restart the pods (kubectl rollout restart), or mount it as a file the app re-reads.' }
      ]
    },
    'probes-rollouts': {
      facts: [
        ['startupProbe', 'Holds off the other probes until the app has started; failureThreshold × periodSeconds = time allowed'],
        ['readinessProbe', 'Failing removes the pod from Service endpoints; no restart'],
        ['livenessProbe', 'Failing failureThreshold times in a row restarts the container'],
        ['maxSurge / maxUnavailable', 'How many extra / missing pods a rolling update may use (defaults 25% / 25%)'],
        ['rollout undo', 'Returns the Deployment to the previous ReplicaSet revision']
      ],
      pitfalls: [
        'A liveness probe that checks the database: a database blip restarts every pod at once.',
        'No readiness probe: pods get traffic before the app can answer, so each rollout causes errors.',
        'Liveness with too short a delay on a slow-starting app: it is killed before it ever starts (use a startupProbe).',
        'maxUnavailable greater than 0 on a small service: capacity drops during every rollout.'
      ],
      uses: [
        'Zero-downtime deploys several times a day.',
        'Automatic recovery from deadlocks and memory leaks that hang the process.',
        'Stalled rollouts caught by kubectl rollout status in CI, then rolled back.'
      ],
      interview: [
        { q: 'Readiness vs liveness: what does each failure do?', a: 'Readiness failure takes the pod out of Service endpoints but keeps it running. Liveness failure makes the kubelet restart the container.' },
        { q: 'How does a rolling update avoid downtime?', a: 'It adds new pods within maxSurge, waits until they are ready, then removes old pods within maxUnavailable. Readiness decides when a new pod counts.' }
      ]
    }
  });
})();
