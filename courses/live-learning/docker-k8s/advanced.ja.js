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
    level: 'adv', id: 'pods-deployments', title: 'Pod と Deployment', pillar: 'ワークロード', file: 'web.yaml', lang: 'yaml',
    tag: 'Pod を一つずつ見張る必要はありません。<b>Deployment</b> が <b>ReplicaSet</b> を持ち、ReplicaSet が条件に合う Pod を必要な数だけ動かし続けます。失われた Pod は作り直し、指示があれば数を増減します。',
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
      moral('dk-a-pd-moral', 398, '望む状態を宣言すれば、コントローラーが現実をそれに合わせ続ける'),
    steps: [
      { line: [0, 1, 2, 3], say: '<b>Pod</b> は Kubernetes が動かす最小単位で、IP アドレスとストレージを共有する 1 つ以上のコンテナです。Pod を直接作ることはまれで、ふつうは <b>Deployment</b> を書きます。', run: function (a) {
        pdSet(a, ['dk-a-pd-dep', 'dk-a-pd-n0', 'dk-a-pd-n1'], [], PD_REP1, null);
        a.rm('dk-a-pd-w', 'drawn');
      }, wait: 3400 },
      { line: [pl('replicas: 3'), pl('selector:'), pl('matchLabels:'), pl('kubectl apply')], say: '<code>kubectl apply</code> を実行すると、Deployment が <b>ReplicaSet</b> を作ります。その仕事はただ一つ、条件に合う Pod を <b>' + PD_REP1 + '</b> 個動かし続けることです。', run: function (a) {
        pdSet(a, pdBase, [], PD_REP1, [PD_REP1, 0, 0]);
        a.draw('dk-a-pd-w');
        a.flash('dk-a-pd-rs');
      }, wait: 3200 },
      { line: range(10).map(function (k) { return pl('template:') + k; }), say: 'ReplicaSet は Pod を ' + PD_REP1 + ' 個、<b>テンプレート</b>から作り、<b>スケジューラー</b>がノードに振り分けます。各 Pod は Pending → Running と進みます。', run: function (a) {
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
      { line: [pl('matchLabels:'), pl('      app: web'), pl('      labels:'), pl('        app: web')], say: 'どの Pod にもラベル <b>app: web</b> が付きます。ReplicaSet は名前ではなくこの<b>セレクター</b>で Pod を数えるので、セレクターとテンプレートのラベルは一致している必要があります。', run: function (a) {
        a.draw('dk-a-pd-w');
        pdSet(a, pdBase, PD_PH.first, PD_REP1, [PD_REP1, PD_PH.first.length, pdRun(PD_PH.first)]);
        a.add(PD_PH.first.map(function (p) { return 'dk-a-pd-p' + p[0] + 'l'; }), 'glow');
        note(a, 'dk-a-pd-note', 'blue', 'セレクター <b>app: web</b> に一致する Pod は ' + PD_PH.first.length + ' 個。Pod 名はランダムで、コントローラーが見るのはラベルです。');
      }, wait: 3600 },
      { line: [pl('delete pod')], say: '誰かが Pod <b>m8q2r</b> を誤って削除しました。終了処理の間、動いている Pod は <b>' + pdRun(PD_PH.lost) + ' / ' + PD_REP1 + '</b> 個だけです。', run: function (a) {
        a.draw('dk-a-pd-w');
        pdSet(a, pdBase, PD_PH.lost, PD_REP1, [PD_REP1, pdRun(PD_PH.lost), pdRun(PD_PH.lost)]);
        tone(a, 'dk-a-pd-rs', 'red');
        a.flash('dk-a-pd-p1', 'shake');
        note(a, 'dk-a-pd-note', 'red', '実際 <b>' + pdRun(PD_PH.lost) + '</b> ≠ 望む数 <b>' + PD_REP1 + '</b>。ノード障害や Pod の退避（eviction）でも同じことが起きます。');
      }, wait: 3400 },
      { line: [pl('replicas: 3')], say: 'ReplicaSet は <b>' + pdRun(PD_PH.lost) + ' ≠ ' + PD_REP1 + '</b> に気づき、すぐに代わりを作ります。望む状態と実際を比べて動く、このループを<b>セルフヒーリング</b>と呼びます。', run: function (a) {
        a.draw('dk-a-pd-w');
        tone(a, 'dk-a-pd-rs', 'purple');
        pdSet(a, pdBase, PD_PH.healed, PD_REP1, [PD_REP1, pdRun(PD_PH.healed), pdRun(PD_PH.healed)]);
        if (!a.instant) { a.hide('dk-a-pd-p3'); a.spawn('dk-a-pd-p3', 'dk-a-pd-rs'); a.flash('dk-a-pd-rsr', 'changed'); }
        note(a, 'dk-a-pd-note', 'green', '新しい Pod <b>h3t6v</b>：名前も IP も新しいですが、テンプレートとラベルは同じです。');
      }, wait: 3600 },
      { line: [pl('--replicas=5'), pl('replicas: 3')], say: 'スケールも同じループです。<b>replicas: ' + PD_REP2 + '</b> にすると、さらに ' + (PD_REP2 - PD_REP1) + ' 個の Pod が増えます。数を減らせば、余分な Pod は削除されます。', run: function (a) {
        a.draw('dk-a-pd-w');
        tone(a, 'dk-a-pd-rs', 'purple');
        pdSet(a, pdBase, PD_PH.scaled, PD_REP2, [PD_REP2, pdRun(PD_PH.scaled), pdRun(PD_PH.scaled)]);
        if (!a.instant) { a.hide('dk-a-pd-p4 dk-a-pd-p5'); a.spawn('dk-a-pd-p4', 'dk-a-pd-rs'); a.spawn('dk-a-pd-p5', 'dk-a-pd-rs'); a.flash('dk-a-pd-rep', 'changed'); }
        note(a, 'dk-a-pd-note', 'green', '望む数 <b>' + PD_REP2 + '</b> = 稼働中 <b>' + pdRun(PD_PH.scaled) + '</b>。スケジューラーが 2 つのノードに分散します。');
      }, wait: 3400 },
      { line: [pl('image:')], say: '所有関係は <b>Deployment → ReplicaSet → Pod</b> です。編集するのは Deployment だけ。<b>image</b> を変えると新しい ReplicaSet ができ、古いものはロールバック用に 0 個のまま残ります。', run: function (a) {
        a.draw('dk-a-pd-w');
        tone(a, 'dk-a-pd-rs', 'purple');
        pdSet(a, pdBase, PD_PH.scaled, PD_REP2, [PD_REP2, pdRun(PD_PH.scaled), pdRun(PD_PH.scaled)]);
        a.flash('dk-a-pd-dep dk-a-pd-rs');
        note(a, 'dk-a-pd-note', 'purple', 'Pod を直接編集しても、作り直された時点で変更は消えます。<b>Deployment</b> を変えましょう。');
      }, wait: 3600 },
      { line: [pl('replicas: 3')], say: 'あなたは<b>何を</b>望むかを宣言し、Kubernetes のコントローラーが<b>どうやって</b>実現するかを何度でも考えます。', run: function (a) {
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
    level: 'adv', id: 'k8s-services', title: 'Service：変わらないアドレス', pillar: 'ネットワーク', file: 'api-service.yaml', lang: 'yaml',
    tag: 'Pod は生まれては消え、IP も変わります。<b>Service</b> は Pod のグループに変わらない名前と仮想 IP を与え、<b>ラベル</b>で Pod を選び、<b>Ready</b> な Pod にだけ通信を送ります。',
    code: SV_CODE,
    html: svg(SV_SEL.map(function (k) {
      return wire('dk-a-sv-w' + k, 'M 444 196 C 500 196, 500 ' + (SV_Y(k) + 30) + ', 556 ' + (SV_Y(k) + 30));
    }).join('')) +
      I('dk-a-sv-web', 20, 150, '<div class="hd">web pod</div><div class="dk-a-sm">KumoCart の店舗画面</div>', { w: 170, cls: 'card blue hidden' }) +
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
      I('dk-a-sv-types', 230, 290, '<div class="hd">Service の種類</div>' +
        '<div class="dk-a-tr"><b>ClusterIP</b><span>クラスター内からのみ届く</span></div>' +
        '<div class="dk-a-tr"><b>NodePort</b><span>全ノードのポート 30000–32767 も使う</span></div>' +
        '<div class="dk-a-tr"><b>LoadBalancer</b><span>前段にクラウドの LB も置く</span></div>', { w: 310, cls: 'card amber hidden' }) +
      noteBox('dk-a-sv-note', 20, 268, 190) +
      moral('dk-a-sv-moral', 404, '呼ぶのは Service 名。どの Pod が応えるかはラベルと Ready が決める'),
    steps: [
      { line: [sl('from web')], say: 'KumoCart の <b>web</b> Pod は <b>api</b> Pod を呼び出す必要があります。でも、どのアドレスに？ Pod はそれぞれ自分の IP を持ち、生まれては消えます。', run: function (a) {
        svSet(a, [], {});
      }, wait: 3200 },
      { line: [sl('from web')], say: 'Pod p4x8n が作り直されると、新しい Pod には<b>新しい IP</b> が付きます： ' + SV_P[1][1] + ' → ' + SV_NEW[1] + '。古い IP を覚えていた所はすべて壊れます。', run: function (a) {
        svSet(a, ['dk-a-sv-note'], { replaced: true });
        a.flash('dk-a-sv-p1', 'changed');
        note(a, 'dk-a-sv-note', 'red', 'Pod の IP は<b>一時的</b>です。決してハードコードしないこと。');
      }, wait: 3400 },
      { line: [0, 1, 2, 3, 4, 5, sl('type:')], say: '<b>Service</b> はグループに、変わらない仮想 IP（<b>ClusterIP</b>）と DNS 名 <b>api</b> を与えます。どちらも Service がある限り変わりません。', run: function (a) {
        svSet(a, ['dk-a-sv-svc', 'dk-a-sv-note'], { replaced: true });
        a.flash('dk-a-sv-svc');
        note(a, 'dk-a-sv-note', 'purple', '名前空間 shop の中では、<b>api</b> は次に解決されます： ' + SV_CIP + '.');
      }, wait: 3400 },
      { line: [sl('selector:'), sl('app: api')], say: '<b>セレクター app: api</b> が Pod を選びます。cache Pod はラベルが違うので選ばれません。決めるのは名前ではなくラベルです。', run: function (a) {
        svSet(a, ['dk-a-sv-svc', 'dk-a-sv-note'], { replaced: true, wires: true, cacheDim: true });
        note(a, 'dk-a-sv-note', 'blue', 'セレクターに一致：<b>' + SV_SEL.length + '</b> / ' + SV_P.length + ' 個の Pod。');
      }, wait: 3400 },
      { line: [sl('endpointslices')], say: 'Kubernetes は <b>EndpointSlice</b> を管理します。一致し、かつ <b>Ready</b> な Pod の IP の一覧です。Pod の増減や状態の変化に合わせて自動で更新されます。', run: function (a) {
        svSet(a, ['dk-a-sv-svc'], { replaced: true, wires: true, cacheDim: true, ep: SV_SEL });
        a.flash('dk-a-sv-ep');
      }, wait: 3400 },
      { line: [sl('port: 80'), sl('targetPort'), sl('from web')], say: 'web は <b>http://api/</b> を呼びます。DNS が ClusterIP を返し、各ノードの <b>kube-proxy</b> のルールが接続ごとに 1 つのエンドポイントへ送ります。ポートは <b>' + SV_TPORT + '</b>.', run: function (a) {
        svSet(a, ['dk-a-sv-svc'], { replaced: true, wires: true, cacheDim: true, ep: SV_SEL, counts: SV_C1 });
        svTraffic(a, SV_REQ1);
      }, wait: 4000 },
      { line: [sl('endpointslices')], say: 'Pod が <b>Ready</b> でなくなると EndpointSlice から外れ、回復するまで新しい接続を受けません。負荷は他の Pod が引き受けます。', run: function (a) {
        var ep = SV_SEL.filter(function (k) { return k !== SV_UNREADY; });
        svSet(a, ['dk-a-sv-svc'], { replaced: true, wires: true, cacheDim: true, ep: ep, unready: SV_UNREADY, counts: SV_C2 });
        svTraffic(a, SV_REQ2);
      }, wait: 4000 },
      { line: [sl('type:')], say: '<b>ClusterIP</b> はクラスター内の通信用です。<b>NodePort</b> と <b>LoadBalancer</b> はその上に作られ、外からの通信を中に入れます。', run: function (a) {
        svSet(a, ['dk-a-sv-svc', 'dk-a-sv-types'], { replaced: true, wires: true, cacheDim: true, unready: SV_UNREADY, counts: SV_C2 });
      }, wait: 3800 },
      { line: [sl('selector:'), sl('from web')], say: 'クライアントが知っているのは<b>名前</b>だけ。誰が応えるかは、ラベルと Ready が裏で決めます。', run: function (a) {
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
    level: 'adv', id: 'config-secrets', title: 'ConfigMap と Secret', pillar: '設定', file: 'api-config.yaml', lang: 'yaml',
    tag: '設定はイメージの外に置きます。普通の設定は <b>ConfigMap</b>、機密の値は <b>Secret</b> へ。環境変数は起動時に一度だけ読まれ、マウントしたファイルは更新されます。そして base64 は暗号化では<b>ありません</b>。',
    code: CS_CODE,
    html: svg() +
      I('dk-a-cs-img', 20, 20, '<div class="hd">image api:2.3.0</div><div class="dk-a-sm">どの環境でも同じイメージ</div>' +
        '<div class="row"><span class="chip">dev</span><span class="chip">stg</span><span class="chip">prod</span></div>', { w: 240, cls: 'card blue hidden' }) +
      I('dk-a-cs-cm', 20, 140, '<div class="hd">ConfigMap api-config</div>' +
        '<div class="field" id="dk-a-cs-cmr"><i>LOG_LEVEL</i><b id="dk-a-cs-cml">' + CS_LOG[0] + '</b></div>' +
        '<div class="dk-a-kvb"><i>features.json</i><b>' + CS_FEAT + '</b></div>', { w: 240, cls: 'card green hidden' }) +
      I('dk-a-cs-sec', 20, 284, '<div class="hd">Secret db-cred</div>' +
        '<div class="dk-a-kvb"><i>data.DB_PASSWORD</i><b>' + CS_B64 + '</b></div>', { w: 240, cls: 'card amber hidden' }) +
      I('dk-a-cs-note', 282, 20, '<span id="dk-a-cs-notet">–</span>', { w: 216, cls: 'dk-a-note gray hidden' }) +
      I('dk-a-cs-prot', 282, 150, '<div class="hd">Secret を守る</div>' +
        '<div class="dk-a-pr">etcd の保存時暗号化</div><div class="dk-a-pr">RBAC で読める人を限定</div>' +
        '<div class="dk-a-pr">Git に平文で置かない</div>', { w: 216, cls: 'card purple hidden' }) +
      I('dk-a-cs-dec', 282, 290, '<div class="dk-a-cmd">$ base64 -d</div><div class="dk-a-kvb"><i>デコード結果</i><b>' + CS_PW + '</b></div>',
        { w: 216, cls: 'card red hidden' }) +
      I('dk-a-cs-pod', 520, 20, '<div class="hd">Pod <span id="dk-a-cs-podn">' + CS_POD[0] + '</span></div>', { w: 260, h: 330, cls: 'card gray hidden' }) +
      I('dk-a-cs-env', 534, 62, '<div class="dk-a-sub">環境変数</div>' +
        '<div class="field" id="dk-a-cs-envr"><i>LOG_LEVEL</i><b id="dk-a-cs-envl">' + CS_LOG[0] + '</b></div>' +
        '<div class="field"><i>DB_PASSWORD</i><b>••••••</b></div>', { w: 232, cls: 'dk-a-box hidden' }) +
      I('dk-a-cs-files', 534, 210, '<div class="dk-a-sub">/etc/kumo のファイル</div>' +
        '<div class="field" id="dk-a-cs-fr"><i>LOG_LEVEL</i><b id="dk-a-cs-fl">' + CS_LOG[0] + '</b></div>' +
        '<div class="field"><i>features.json</i><b>coupons</b></div>', { w: 232, cls: 'dk-a-box hidden' }) +
      moral('dk-a-cs-moral', 398, '設定はイメージの外へ。Secret は暗号化ではなくエンコードされているだけ'),
    steps: [
      { line: [cl('api Deployment')], say: 'KumoCart は api の<b>イメージを 1 つ</b>だけ作り、dev・staging・prod で動かします。環境ごとに違うものは、イメージの<b>外</b>に置く必要があります。', run: function (a) {
        csSet(a, ['dk-a-cs-img'], {});
      }, wait: 3200 },
      { line: [0, 1, 2, 3, 4, 5], say: '<b>ConfigMap</b> は普通の設定をキーと値の組で持ちます。ログレベルのような 1 つの値も、features.json のようなファイル丸ごとも入れられます。', run: function (a) {
        csSet(a, ['dk-a-cs-img', 'dk-a-cs-cm'], {});
        a.flash('dk-a-cs-cm');
      }, wait: 3200 },
      { line: [7, 8, 9, 10, cl('stringData'), cl('DB_PASSWORD: "')], say: '<b>Secret</b> は機密の値を持ちます。<b>stringData</b> に書くと、Kubernetes が base64 にエンコードして <b>data</b> に保存します。', run: function (a) {
        csSet(a, csBase, {});
        a.flash('dk-a-cs-sec');
      }, wait: 3400 },
      { line: [cl('stringData')], say: 'しかし base64 は<b>エンコードであって暗号化ではありません</b>。Secret を読める人なら、コマンド 1 つで元に戻せます。', run: function (a) {
        csSet(a, csBase.concat(['dk-a-cs-dec']), {});
        a.flash('dk-a-cs-dec', 'shake');
      }, wait: 3400 },
      { line: [cl('env:'), cl('- name: LOG_LEVEL'), cl('configMapKeyRef'), cl('- name: DB_PASSWORD'), cl('secretKeyRef')], say: 'Pod はどちらも<b>環境変数</b>として読めます。値はコンテナの<b>起動時</b>に一度だけコピーされます。', run: function (a) {
        csSet(a, csBase.concat(['dk-a-cs-pod', 'dk-a-cs-env']), {});
        a.send('dk-a-cs-cm', 'dk-a-cs-env', 'LOG_LEVEL', '');
        a.later(300, function () { a.send('dk-a-cs-sec', 'dk-a-cs-env', 'DB_PASSWORD', ''); });
      }, wait: 3400 },
      { line: [cl('volumeMounts'), cl('mountPath'), cl('volumes:'), cl('configMap: {')], say: 'または ConfigMap を<b>ボリューム</b>としてマウントします。各キーが /etc/kumo の下のファイルになり、アプリはいつでも読み直せます。', run: function (a) {
        csSet(a, csBase.concat(['dk-a-cs-pod', 'dk-a-cs-env', 'dk-a-cs-files']), {});
        a.send('dk-a-cs-cm', 'dk-a-cs-files', 'files', '');
      }, wait: 3400 },
      { line: [cl('LOG_LEVEL: "')], say: 'ここで LOG_LEVEL を <b>' + CS_LOG[1] + '</b> に変えます。マウントしたファイルは少し遅れて（多くは 1 分以内に）追従しますが、<b>環境変数は変わりません</b>。古い値のままです。', run: function (a) {
        csSet(a, csBase.concat(['dk-a-cs-pod', 'dk-a-cs-env', 'dk-a-cs-files', 'dk-a-cs-note']), { cm: CS_LOG[1], file: CS_LOG[1], stale: true, fresh: true });
        if (!a.instant) {
          a.text('dk-a-cs-fl', CS_LOG[0]);
          a.later(1100, function () { a.set('dk-a-cs-fl', CS_LOG[1]); });
        }
        note(a, 'dk-a-cs-note', 'red', 'ファイル：<b>' + CS_LOG[1] + '</b>。環境変数：まだ <b>' + CS_LOG[0] + '</b>。動いているプロセスは変更に気づきません。');
      }, wait: 3800 },
      { line: [cl('rollout restart')], say: '環境変数の変更を反映するには <b>Pod を再起動</b>します。<code>kubectl rollout restart</code> が Pod を順に入れ替え、新しい Pod は最新の値を読みます。', run: function (a) {
        csSet(a, csBase.concat(['dk-a-cs-pod', 'dk-a-cs-env', 'dk-a-cs-files', 'dk-a-cs-note']), { cm: CS_LOG[1], env: CS_LOG[1], file: CS_LOG[1], pod: 1, fresh: true });
        tone(a, 'dk-a-cs-envr', 'green');
        a.flash('dk-a-cs-pod');
        note(a, 'dk-a-cs-note', 'green', '新しい Pod では環境変数 <b>' + CS_LOG[1] + '</b>。よくある工夫：設定のハッシュを Pod のアノテーションに入れておくと、変更のたびにロールアウトが起きます。');
      }, wait: 3800 },
      { line: [cl('kind: Secret'), cl('type: Opaque')], say: 'Secret は機密として扱います。etcd の<b>保存時暗号化</b>を有効にし、RBAC で <b>Secret を読める人</b>を絞り、Git には入れないこと。', run: function (a) {
        csSet(a, csBase.concat(['dk-a-cs-pod', 'dk-a-cs-env', 'dk-a-cs-files', 'dk-a-cs-prot', 'dk-a-cs-dec']), { cm: CS_LOG[1], env: CS_LOG[1], file: CS_LOG[1], pod: 1 });
        a.flash('dk-a-cs-prot');
      }, wait: 3800 },
      { line: [cl('stringData'), cl('volumeMounts')], say: 'イメージはどこでも同じ、設定は実行時に注入、Secret はアクセス制御で守る。', run: function (a) {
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
    level: 'adv', id: 'probes-rollouts', title: 'プローブとローリングアップデート', pillar: '信頼性', file: 'web-rollout.yaml', lang: 'yaml',
    tag: 'プローブは、コンテナが<b>起動したか</b>、通信を受ける<b>準備ができたか</b>、まだ<b>生きているか</b>を Kubernetes に伝えます。ローリングアップデートは Ready を使って停止なしでバージョンを入れ替え、<b>undo</b> で元に戻せます。',
    code: PR_CODE,
    html: svg() +
      I('dk-a-pr-q0', 20, 20, '<div class="hd">startupProbe</div><div class="dk-a-sm">遅いアプリに起動時間を与える</div>', { w: 240, cls: 'card blue hidden' }) +
      I('dk-a-pr-q1', 280, 20, '<div class="hd">readinessProbe</div><div class="dk-a-sm">失敗 → 通信なし・再起動なし</div>', { w: 240, cls: 'card amber hidden' }) +
      I('dk-a-pr-q2', 540, 20, '<div class="hd">livenessProbe</div><div class="dk-a-sm">失敗 ' + PR_LIVE[1] + '× → コンテナ再起動</div>', { w: 240, cls: 'card red hidden' }) +
      I('dk-a-pr-svc', 20, 170, '<div class="hd">Service web</div><div class="dk-a-sm">Ready の Pod だけ</div>', { w: 140, cls: 'card purple hidden' }) +
      PR_PODS.map(function (p) {
        var id = 'dk-a-pr-' + p;
        return I(id, PR_X(0), 160, '<div class="dk-a-pv">web:' + PR_VER[PR_VOF(p)] + '</div>' +
          '<div class="dk-a-ps"><i class="dk-a-dot"></i><span class="dk-a-st" id="' + id + 's">Pending</span></div>' +
          '<div class="dk-a-rs" id="' + id + 'r">restarts 0</div>', { w: 112, cls: 'dk-a-pod dk-a-podv' + PR_VOF(p) + ' gray hidden' });
      }).join('') +
      I('dk-a-pr-cnt', 182, 262, '<span class="dk-a-kv"><i>Pod 数</i><b id="dk-a-pr-ct">–</b><i>/ 上限 ' + (PR_REP + PR_SURGE) + '</i></span>' +
        '<span class="dk-a-kv"><i>Ready</i><b id="dk-a-pr-cr">–</b><i>/ 下限 ' + (PR_REP - PR_UNAV) + '</i></span>', { w: 598, cls: 'dk-a-cnt-bar hidden' }) +
      noteBox('dk-a-pr-note', 20, 310, 760) +
      moral('dk-a-pr-moral', 398, '正直なプローブ + 小さなサージ = 誰も気づかない更新'),
    steps: [
      { line: [rl('replicas:'), rl('startupProbe'), rl('readinessProbe'), rl('livenessProbe')], say: 'web:' + PR_VER[0] + ' の Pod 4 つが通信を処理しています。3 種類の<b>プローブ</b>で、kubelet は各コンテナをそれぞれ違う方法で確かめます。', run: function (a) {
        prSet(a, [], PR_PH.steady, false);
        prTraffic(a, PR_PH.steady);
      }, wait: 3600 },
      { line: [rl('livenessProbe'), rl('periodSeconds: 10'), rl('failureThreshold: 3')], say: 'ある Pod がデッドロックしました。動いてはいるのに何も応答しません。<b>Liveness</b> が ' + PR_LIVE[1] + ' 回続けて失敗し（約 ' + PR_LIVE[0] * PR_LIVE[1] + ' 秒）、kubelet がコンテナを<b>再起動</b>します。', run: function (a) {
        prSet(a, ['dk-a-pr-note'], PR_PH.live, false);
        a.add('dk-a-pr-q2', 'glow');
        if (!a.instant) {
          podState(a, 'dk-a-pr-o3', 'red', 'Liveness failed'); a.text('dk-a-pr-o3r', 'restarts 0');
          a.later(1200, function () { podState(a, 'dk-a-pr-o3', 'amber', 'Restarting'); });
          a.later(2200, function () { podState(a, 'dk-a-pr-o3', 'green', 'Ready'); a.set('dk-a-pr-o3r', 'restarts 1'); });
        }
        note(a, 'dk-a-pr-note', 'red', 'Liveness が答える問いは一つ：<b>自力では戻れないほど固まっているか？</b> 軽く保ち、データベースには決して依存させないこと。');
      }, wait: 4000 },
      { line: [rl('readinessProbe'), rl('/ready')], say: '別の Pod がキャッシュへの接続を失いました。<b>Readiness</b> が失敗し、Pod は Service のエンドポイントから外れます。再起動は<b>されず</b>、回復すれば戻ります。', run: function (a) {
        prSet(a, ['dk-a-pr-note'], PR_PH.ready, false);
        a.add('dk-a-pr-q1', 'glow');
        prTraffic(a, PR_PH.ready);
        note(a, 'dk-a-pr-note', 'amber', 'Readiness が答える問い：<b>今、通信を受けてよいか？</b> ' + prReady(PR_PH.ready) + ' / ' + PR_REP + ' の Pod がその間の負荷を分け合います。');
      }, wait: 3800 },
      { line: [rl('strategy:'), rl('type: RollingUpdate'), rl('rollingUpdate:'), rl('image:')], say: '次に web:' + PR_VER[1] + 'をリリースします。<b>maxSurge ' + PR_SURGE + '</b> と <b>maxUnavailable ' + PR_UNAV + '</b> なので、Pod を 1 つ余分に動かしてもよい一方、Ready な Pod は決して ' + PR_REP + ' 個を下回りません。', run: function (a) {
        prSet(a, ['dk-a-pr-note'], PR_PH.surge, true);
        a.flash('dk-a-pr-n0');
        note(a, 'dk-a-pr-note', 'blue', 'Pod <b>' + PR_PH.surge.length + '</b> ≤ ' + (PR_REP + PR_SURGE) + '、Ready <b>' + prReady(PR_PH.surge) + '</b> ≥ ' + (PR_REP - PR_UNAV) +
          '。（既定値は 25% / 25%。）');
      }, wait: 4000 },
      { line: [rl('startupProbe'), rl('failureThreshold: 30'), rl('readinessProbe')], say: '新しい Pod は <b>startup</b> プローブに合格し（最大 ' + PR_START[0] * PR_START[1] + ' 秒の猶予）、次に <b>readiness</b> に合格します。そこで初めて古い Pod が 1 つ終了し、次の新しい Pod が起動します。', run: function (a) {
        prSet(a, ['dk-a-pr-note'], PR_PH.swap, true);
        a.add('dk-a-pr-q0', 'glow');
        if (!a.instant) {
          prSet(a, ['dk-a-pr-note', 'dk-a-pr-o0'], PR_PH.surge, true);
          a.add('dk-a-pr-q0', 'glow');
          a.later(900, function () { podState(a, 'dk-a-pr-n0', 'green', 'Ready'); });
          a.later(1700, function () { podState(a, 'dk-a-pr-o0', 'gray', 'Terminating'); });
          a.later(2500, function () { prSet(a, ['dk-a-pr-note'], PR_PH.swap, true); a.add('dk-a-pr-q0', 'glow'); });
        }
        note(a, 'dk-a-pr-note', 'green', 'Readiness が関門です。Ready でない新しい Pod が古い Pod と入れ替わることはありません。');
      }, wait: 4200 },
      { line: [rl('rollout status')], say: '同じ手順を繰り返し、全 ' + PR_REP + ' 個の Pod がすべて ' + PR_VER[1] + 'になります。<code>kubectl rollout status</code> は完了を待って「successfully rolled out」と表示します。', run: function (a) {
        prSet(a, ['dk-a-pr-note'], PR_PH.done, true);
        prTraffic(a, PR_PH.done);
        note(a, 'dk-a-pr-note', 'green', '古い ReplicaSet は 0 個にされ、<b>リビジョン履歴</b>として残ります。利用者がエラーを見ることはありませんでした。');
      }, wait: 3800 },
      { line: [rl('image:'), rl('rollout status')], say: '次の web:' + PR_VER[2] + ' にはバグがあり、readiness チェックに合格しません。サージ Pod は <b>Not ready</b> のままなので、古い Pod は削除されません。ロールアウトは安全に<b>止まります</b>。', run: function (a) {
        prSet(a, ['dk-a-pr-note'], PR_PH.stuck, true);
        a.flash('dk-a-pr-b0', 'shake');
        note(a, 'dk-a-pr-note', 'amber', '今も ' + prReady(PR_PH.stuck) + ' 個の Ready な Pod が ' + PR_VER[1] + 'で動いています。progressDeadlineSeconds（既定 600 秒）を過ぎると、Deployment は <b>ProgressDeadlineExceeded</b> を報告します。');
      }, wait: 4200 },
      { line: [rl('rollout undo')], say: '<code>kubectl rollout undo</code> で一つ前のリビジョンに戻ります。壊れた Pod は削除され、 ' + PR_VER[1] + ' の ReplicaSet が引き続き担当します。', run: function (a) {
        prSet(a, ['dk-a-pr-note'], PR_PH.undo, true);
        prTraffic(a, PR_PH.undo);
        note(a, 'dk-a-pr-note', 'purple', 'そのあとバグを直して新しいバージョンを出します。undo は安全網であって、デプロイ計画ではありません。');
      }, wait: 3800 },
      { line: [rl('startupProbe'), rl('readinessProbe'), rl('livenessProbe'), rl('rollingUpdate:')], say: 'Startup は遅い起動を守り、Readiness は通信を守り、Liveness は固まりを直し、ロールアウト戦略はそのすべてを使います。', run: function (a) {
        prSet(a, ['dk-a-pr-moral'], PR_PH.undo, true);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pods-deployments': {
      facts: [
        ['Pod', '一緒にスケジュールされる 1 つ以上のコンテナ。ネットワーク名前空間（IP 1 つ）とボリュームを共有する'],
        ['ReplicaSet', 'ラベルセレクターに一致する Pod を N 個動かし続ける'],
        ['Deployment', 'ReplicaSet を管理し、バージョンのロールアウトとロールバックを可能にする'],
        ['調整ループ（リコンシリエーション）', 'コントローラーが望む状態と実際の状態を比べ、差に応じて動く'],
        ['スケジューラー', '空きリソースとルールをもとに、新しい Pod ごとにノードを選ぶ']
      ],
      pitfalls: [
        'Pod を単体で作る：Pod が死んだりノードが落ちたりしても、誰も作り直さない。',
        'テンプレートのラベルと合わないセレクター：API に拒否される。また Deployment のセレクターは後から変更できない。',
        '動いている Pod を手で編集する：次に作り直されるとテンプレートの内容に戻る。',
        '重要なサービスをレプリカ 1 つで動かす：再起動のたびに停止が起きる。'
      ],
      uses: [
        'ステートレスな Web・API サーバー。replicas を変えてスケールする。',
        'ノード障害や保守時の drain の後のセルフヒーリング。',
        '素早いロールバックのためのバージョン履歴（kubectl rollout history）。'
      ],
      interview: [
        { q: 'Pod、ReplicaSet、Deployment の違いは何ですか？', a: 'Pod はコンテナを動かします。ReplicaSet はラベルで同じ Pod を決まった数だけ動かし続けます。Deployment は ReplicaSet を管理してバージョンを進めたり戻したりします。ふつう書くのは Deployment だけです。' },
        { q: 'Pod が削除されました。何が起き、なぜですか？', a: 'ReplicaSet コントローラーが、一致する Pod が望む数より少ないことに気づき、テンプレートから新しい Pod を作ります。新しい Pod には新しい名前と IP が付きます。' }
      ]
    },
    'k8s-services': {
      facts: [
        ['ClusterIP', 'クラスター内の変わらない仮想 IP（Service の既定の種類）'],
        ['セレクター', 'Service の背後にどの Pod を置くかを選ぶラベル'],
        ['EndpointSlice', 'Service の背後にある Ready な Pod の IP とポートの一覧'],
        ['kube-proxy', '各ノードを設定し（iptables、IPVS、nftables）、Service への通信をエンドポイントに転送する'],
        ['DNS 名', '<service>.<namespace>.svc.cluster.local。同じ名前空間なら <service> だけでよい']
      ],
      pitfalls: [
        'セレクターの打ち間違い：Service はあるのにエンドポイントがなく、呼び出しが失敗する。',
        'port（クライアントが呼ぶ番号）と targetPort（コンテナが待ち受ける番号）を取り違える。',
        '完全なラウンドロビンを期待する：接続は分散されるが、長く続く接続は 1 つの Pod に留まる。',
        'サービスごとに LoadBalancer を作る：1 つごとに費用がかかる。Ingress や Gateway なら 1 つを共有できる。'
      ],
      uses: [
        '名前によるサービス間の呼び出し（web → api）。',
        'Ready な Pod だけが通信を受けるので、クライアントに気づかれないローリングアップデート。',
        'LoadBalancer で、または ClusterIP の Service の前に Ingress / Gateway API を置いて、アプリをインターネットに公開する。'
      ],
      interview: [
        { q: 'なぜ Pod を IP で呼んではいけないのですか？', a: 'Pod の IP は、Pod が作り直されたり別のノードに移ったりするたびに変わります。Service は変わらない名前と IP を与え、今 Ready な Pod を代わりに追跡してくれます。' },
        { q: 'Service にエンドポイントがありません。何を確認しますか？', a: 'セレクターが Pod のラベルと一致しているか（kubectl get pods --show-labels）、Pod が同じ名前空間にあるか、readiness に合格しているかです。' }
      ]
    },
    'config-secrets': {
      facts: [
        ['ConfigMap', '機密でない設定。キーと値の組やファイル丸ごと'],
        ['Secret', '機密データ。base64 でエンコードして保存され、RBAC でアクセスを管理する'],
        ['環境変数での注入', 'コンテナ起動時に値がコピーされる。変更には再起動が必要'],
        ['ボリュームマウント', 'キーがファイルになる。更新は少し遅れて Pod に届く（subPath では届かない）'],
        ['保存時の暗号化', 'Secret を etcd に書き込む前に暗号化する API サーバーの設定']
      ],
      pitfalls: [
        'base64 で値が隠れると思い込む：簡単に元に戻せる。',
        'Secret の YAML を平文のまま Git にコミットする。',
        'ConfigMap を変えれば、再起動なしで環境変数も変わると期待する。',
        '「get secrets」の権限を広く与える、または Secret を持つ Pod に誰でも exec できるようにする。'
      ],
      uses: [
        '1 つのイメージで環境ごとの設定（ログレベル、機能フラグ、接続先）を切り替える。',
        'Pod 用のデータベースのパスワード、API キー、TLS 証明書。',
        'オペレーターを使い、クラウドのシークレットマネージャーや Vault の値を Secret に同期する。'
      ],
      interview: [
        { q: 'Kubernetes の Secret は暗号化されていますか？', a: '既定では暗号化という意味では守られていません。data は base64 でエンコードされているだけです。etcd の保存時暗号化、厳しい RBAC、そして多くの場合は外部のシークレットマネージャーで守ります。' },
        { q: 'ConfigMap を変えたのに、アプリが古い値を使い続けています。なぜですか？', a: 'おそらく環境変数から読んでいて、その値はコンテナ起動時にしか設定されないからです。Pod を再起動する（kubectl rollout restart）か、アプリが読み直すファイルとしてマウントします。' }
      ]
    },
    'probes-rollouts': {
      facts: [
        ['startupProbe', 'アプリが起動するまで他のプローブを止めておく。failureThreshold × periodSeconds = 許される時間'],
        ['readinessProbe', '失敗すると Pod を Service のエンドポイントから外す。再起動はしない'],
        ['livenessProbe', 'failureThreshold 回続けて失敗するとコンテナを再起動する'],
        ['maxSurge / maxUnavailable', 'ローリングアップデート中に許される余分な Pod / 欠けた Pod の数（既定 25% / 25%）'],
        ['rollout undo', 'Deployment を一つ前の ReplicaSet のリビジョンに戻す']
      ],
      pitfalls: [
        'データベースを確認する liveness プローブ：データベースが一瞬止まるだけで全 Pod が一斉に再起動する。',
        'readiness プローブがない：アプリが応答できる前に通信が届き、ロールアウトのたびにエラーが出る。',
        '起動の遅いアプリに待ち時間の短い liveness：起動しきる前に強制終了される（startupProbe を使う）。',
        '小さなサービスで maxUnavailable を 0 より大きくする：ロールアウトのたびに処理能力が下がる。'
      ],
      uses: [
        '1 日に何度も行う無停止デプロイ。',
        'プロセスを固まらせるデッドロックやメモリリークからの自動回復。',
        'CI で kubectl rollout status が止まったロールアウトを検知し、ロールバックする。'
      ],
      interview: [
        { q: 'readiness と liveness：それぞれ失敗すると何が起きますか？', a: 'readiness の失敗では Pod は Service のエンドポイントから外れますが、動き続けます。liveness の失敗では kubelet がコンテナを再起動します。' },
        { q: 'ローリングアップデートはどうやって停止を避けますか？', a: 'maxSurge の範囲で新しい Pod を足し、Ready になるのを待ってから、maxUnavailable の範囲で古い Pod を外します。新しい Pod を数に入れるかどうかは readiness が決めます。' }
      ]
    }
  });
})();
