/* DevOps track — advanced lessons (GitOps, Kubernetes autoscaling, chaos engineering).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`, looked up by
 * marker text with at() so they stay correct if the code changes.
 * Every number on stage is computed from the data declared next to each scene, and every step
 * sets its end state directly (a.later runs immediately while fast-forwarding), so deep links
 * land on the same picture as live playback. CSS lives in advanced.css (xdv-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n, from) { return range(n).map(function (k) { return pre + (k + (from || 0)); }).join(' '); };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b>' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'xdv-box ' + (cls || 'gray') });
  };
  var kv = function (id, k, v, cls) { return '<div class="xdv-kv' + (cls ? ' ' + cls : '') + '" id="' + id + '"><i>' + k + '</i><b id="' + id + '-v">' + v + '</b></div>'; };
  var lbl = function (id, x, y, text, w) { return I(id, x, y, text, { w: w, cls: 'xdv-lbl hidden' }); };
  /* first code line containing `s` (and the following n - 1 lines) */
  var at = function (code, s, n) {
    var k = -1;
    code.forEach(function (l, j) { if (k < 0 && l.indexOf(s) !== -1) k = j; });
    return n ? range(n).map(function (j) { return k + j; }) : k;
  };

  var S = [];

  /* ======================= A1. GitOps ======================= */
  var GO = { r0: 3, r1: 5, drift: 2, v0: '1.4', v1: '1.5' };
  var COMMITS = [['a1f3', 'web 1.4 · 3 replicas'], ['5b07', 'PR #42: scale to ' + GO.r1],
    ['7d1c', 'PR #43: web ' + GO.v1], ['9e42', 'Revert “web ' + GO.v1 + '”']];
  var GO_CODE = [
    '# apps/web/deployment.yaml (in Git)',
    'apiVersion: apps/v1',
    'kind: Deployment',
    'metadata:',
    '  name: web',
    'spec:',
    '  replicas: 3      # PR #42: 3 -> 5',
    '  selector:',
    '    matchLabels: {app: web}',
    '  template:',
    '    metadata:',
    '      labels: {app: web}',
    '    spec:',
    '      containers:',
    '      - name: web',
    '        # PR #43 -> 1.5 (later reverted)',
    '        image: example/web:1.4',
    '---',
    '# Argo CD Application (in the cluster)',
    'apiVersion: argoproj.io/v1alpha1',
    'kind: Application',
    'metadata:',
    '  name: web',
    '  namespace: argocd',
    'spec:',
    '  project: default',
    '  source:',
    '    repoURL: https://git.example/ops.git',
    '    targetRevision: main',
    '    path: apps/web',
    '  destination:',
    '    server: https://kubernetes.default.svc',
    '    namespace: web',
    '  syncPolicy:',
    '    automated:     # sync on Git change',
    '      prune: true  # delete removed objs',
    '      selfHeal: true  # undo manual drift',
    '# drift:    kubectl scale deploy/web \\',
    '#             --replicas=2',
    '# rollback: git revert 7d1c && git push'
  ];
  var goPod = function (k) {
    return '<span class="xdv-pod hidden" id="go-p' + k + '"><b>pod</b><small id="go-p' + k + '-v">' + GO.v0 + '</small></span>';
  };
  var goCommit = function (c, k) {
    return '<div class="xdv-cm hidden" id="go-c' + k + '"><i>' + c[0] + '</i><span>' + c[1] + '</span></div>';
  };
  var goStatus = function (a, text, t, diff) {
    a.set('go-st', text); tone(a, 'go-st', t); a.text('go-df', 'diff: ' + diff);
  };

  S.push({
    id: 'gitops', title: 'GitOps', pillar: 'Delivery', lang: 'yaml', file: 'gitops.yaml',
    tag: 'Git is the <b>single source of truth</b>: an agent in the cluster keeps pulling the repo and makes the cluster match it.',
    code: GO_CODE.join('\n'),
    html: svg(
      wire('go-w1', 'M 252 160 L 294 160') +
      wire('go-w2', 'M 502 160 L 544 160') +
      wire('go-w3', 'M 544 206 L 504 206', { cls: 'dashed' })) +
      I('go-repo', 20, 54, '<div class="hd">Git repo · main</div><div class="xdv-sub">apps/web/deployment.yaml</div>' +
        kv('go-rr', 'replicas', String(GO.r0)) + kv('go-ri', 'image', 'web:' + GO.v0) +
        '<div class="xdv-cap">commits</div>' + COMMITS.map(goCommit).join(''), { w: 232, cls: 'card purple hidden' }) +
      I('go-agent', 298, 108, '<div class="hd">GitOps agent</div><div class="xdv-sub">compares Git ↔ cluster</div>' +
        '<div class="xdv-st gray" id="go-st">–</div><div class="xdv-diff" id="go-df">diff: –</div>', { w: 204, cls: 'card blue hidden' }) +
      I('go-cl', 546, 54, '<div class="hd">cluster · deploy/web</div>' +
        kv('go-cr', 'replicas', '–') + kv('go-ci', 'image', '–') +
        '<div class="xdv-pods">' + range(GO.r1).map(goPod).join('') + '</div>', { w: 234, cls: 'card gray hidden' }) +
      lbl('go-l1', 252, 136, 'pull', 42) + lbl('go-l2', 502, 136, 'apply', 42) + lbl('go-l3', 502, 212, 'watch', 42) +
      I('go-term', 298, 318, '<span class="xdv-prompt">$</span><span id="go-cmd"></span><em class="xdv-tag red" id="go-tag">drift</em>', { w: 482, cls: 'xdv-term hidden' }) +
      moral(398, 'Change Git, not the cluster — every change is reviewed, audited and revertible'),
    steps: [
      { line: at(GO_CODE, '# apps/web', 17), say: 'Git holds the <b>desired state</b>: a Deployment with <code>replicas: ' + GO.r0 + '</code> and image <code>web:' + GO.v0 + '</code>.', run: function (a) {
        a.show('go-repo go-c0'); a.add('go-repo', 'glow');
      }, wait: 2400 },
      { line: at(GO_CODE, '# Argo CD', 15), say: 'An <b>agent inside the cluster</b> pulls the repo and applies it — ' + GO.r0 + ' pods now run.', run: function (a) {
        a.rm('go-repo', 'glow'); a.show('go-agent go-cl go-l1 go-l2 go-l3'); a.draw('go-w1 go-w2 go-w3');
        a.send('go-repo', 'go-agent', 'desired', 'xdv-pk');
        a.later(700, function () {
          a.send('go-agent', 'go-cl', 'apply', 'xdv-pk');
          a.later(650, function () {
            a.show(ids('go-p', GO.r0)); tone(a, ids('go-p', GO.r0) + ' go-cl', 'green');
            a.set('go-cr-v', String(GO.r0)); a.set('go-ci-v', 'web:' + GO.v0);
            goStatus(a, 'Synced', 'green', 'none');
          });
        });
      }, wait: 2900 },
      { line: at(GO_CODE, 'replicas: 3'), say: 'A reviewed PR merges <code>replicas: ' + GO.r0 + ' → ' + GO.r1 + '</code>: desired ≠ actual, so the app is <b>OutOfSync</b>.', run: function (a) {
        a.show('go-c1'); a.add('go-c1', 'xdv-new'); a.set('go-rr-v', String(GO.r1));
        a.later(500, function () { goStatus(a, 'OutOfSync', 'amber', 'replicas ' + GO.r0 + ' → ' + GO.r1); a.add('go-agent', 'glow'); });
      }, wait: 2600 },
      { line: at(GO_CODE, 'automated:'), say: 'The agent <b>syncs</b>: it applies the new manifest and 2 more pods start — nobody ran <code>kubectl</code>.', run: function (a) {
        a.rm('go-c1', 'xdv-new');
        a.send('go-agent', 'go-cl', 'replicas: ' + GO.r1, 'xdv-pk');
        a.later(650, function () {
          a.show(ids('go-p', GO.r1)); tone(a, ids('go-p', GO.r1), 'green');
          a.set('go-cr-v', String(GO.r1)); goStatus(a, 'Synced', 'green', 'none'); a.rm('go-agent', 'glow');
        });
      }, wait: 2600 },
      { line: at(GO_CODE, '# drift:', 2), say: 'Someone scales the Deployment <b>by hand</b> to ' + GO.drift + ': the cluster has <b>drifted</b> from Git.', run: function (a) {
        a.show('go-term'); a.text('go-cmd', 'kubectl scale deploy/web --replicas=' + GO.drift);
        tone(a, 'go-tag', 'red'); a.text('go-tag', 'drift'); a.add('go-term', 'xdv-hot');
        a.later(500, function () {
          a.hide(ids('go-p', GO.r1 - GO.drift, GO.drift)); a.set('go-cr-v', String(GO.drift)); tone(a, 'go-cr', 'red');
          goStatus(a, 'OutOfSync', 'red', 'replicas ' + GO.r1 + ' → ' + GO.drift);
          a.add('go-agent', 'glow');
        });
      }, wait: 2700 },
      { line: at(GO_CODE, 'selfHeal'), say: 'With <code>selfHeal: true</code> the agent <b>reverts the drift</b> — Git wins, back to ' + GO.r1 + ' pods.', run: function (a) {
        a.rm('go-term', 'xdv-hot');
        a.send('go-agent', 'go-cl', 'replicas: ' + GO.r1, 'xdv-pk');
        a.later(650, function () {
          a.show(ids('go-p', GO.r1)); tone(a, 'go-cr', ''); a.set('go-cr-v', String(GO.r1));
          goStatus(a, 'Synced', 'green', 'none'); a.rm('go-agent', 'glow');
          tone(a, 'go-tag', 'green'); a.text('go-tag', 'reverted');
        });
      }, wait: 2700 },
      { line: at(GO_CODE, '# PR #43'), say: 'PR #43 ships image <code>web:' + GO.v1 + '</code>; it syncs, and the new pods start <b>failing</b>.', run: function (a) {
        a.hide('go-term');
        a.show('go-c2'); a.add('go-c2', 'xdv-new'); a.set('go-ri-v', 'web:' + GO.v1);
        a.later(450, function () {
          a.send('go-agent', 'go-cl', 'web:' + GO.v1, 'xdv-pk');
          a.later(650, function () {
            range(GO.r1).forEach(function (k) { a.text('go-p' + k + '-v', GO.v1); });
            tone(a, ids('go-p', GO.r1) + ' go-cl', 'red'); a.set('go-ci-v', 'web:' + GO.v1);
            goStatus(a, 'Synced · Degraded', 'red', 'none');
          });
        });
      }, wait: 2900 },
      { line: at(GO_CODE, '# rollback'), say: 'Rollback is just <code>git revert</code>: a new commit restores <code>web:' + GO.v0 + '</code> and the agent syncs it.', run: function (a) {
        a.rm('go-c2', 'xdv-new'); a.add('go-c2', 'xdv-old');
        a.show('go-term'); a.text('go-cmd', 'git revert ' + COMMITS[2][0] + ' && git push'); tone(a, 'go-tag', 'purple'); a.text('go-tag', 'new commit');
        a.show('go-c3'); a.add('go-c3', 'xdv-new'); a.set('go-ri-v', 'web:' + GO.v0);
        a.later(500, function () {
          a.send('go-agent', 'go-cl', 'web:' + GO.v0, 'xdv-pk');
          a.later(650, function () {
            range(GO.r1).forEach(function (k) { a.text('go-p' + k + '-v', GO.v0); });
            tone(a, ids('go-p', GO.r1) + ' go-cl', 'green'); a.set('go-ci-v', 'web:' + GO.v0);
            goStatus(a, 'Synced · Healthy', 'green', 'none');
          });
        });
      }, wait: 3000 },
      { say: 'Every change — scale, release, rollback — is a <b>commit</b>; the agent does the rest.', run: function (a) {
        a.rm('go-c3', 'xdv-new'); a.hide('go-term'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A2. Kubernetes Autoscaling ======================= */
  var TARGET = 60;
  var hpa = function (n, m) { return Math.ceil(n * m / TARGET); };
  var C0 = 50, SPIKE = 90, LOW = 30;                     /* % CPU of request, per pod */
  var R0 = 3;
  var R1 = hpa(R0, SPIKE);                               /* ceil(4.5) = 5 */
  var SPREAD = Math.round(R0 * SPIKE / R1);              /* 270 / 5 = 54 */
  var R2 = hpa(R1, LOW);                                 /* ceil(2.5) = 3 */
  var BACK = Math.round(R1 * LOW / R2);                  /* 150 / 3 = 50 */
  var WIN = 300;
  /* pod k -> [node, slot]; nodes hold 2 web pods each; pod 4 starts Pending */
  var SLOT = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0]];
  var nx = function (n) { return 20 + 256 * n; };
  var podX = function (k) { return nx(SLOT[k][0]) + 12 + 112 * SLOT[k][1]; };
  var POD_Y = 306, PEND = [382, 182];
  var AS_CODE = [
    '# hpa.yaml',
    'apiVersion: autoscaling/v2',
    'kind: HorizontalPodAutoscaler',
    'metadata:',
    '  name: web',
    'spec:',
    '  scaleTargetRef:',
    '    apiVersion: apps/v1',
    '    kind: Deployment',
    '    name: web',
    '  minReplicas: 2',
    '  maxReplicas: 10',
    '  metrics:',
    '  - type: Resource',
    '    resource:',
    '      name: cpu',
    '      target:',
    '        type: Utilization  # % of request',
    '        averageUtilization: 60',
    '  behavior:',
    '    scaleDown:',
    '      stabilizationWindowSeconds: 300',
    '# desired = ceil(current * metric/target)',
    '#   ceil(3 * 90 / 60) = ceil(4.5) = 5',
    '# pods must set resources.requests.cpu',
    '# Pending pod -> cluster autoscaler',
    '#   adds a node; idle nodes removed later',
    '# $ kubectl get hpa web --watch'
  ];
  var asPod = function (k) {
    var pend = k === 4;
    return I('as-p' + k, pend ? PEND[0] : podX(k), pend ? PEND[1] : POD_Y,
      '<b>web-' + (k + 1) + '</b><span class="xdv-track"><i id="as-p' + k + '-b" style="width:' + C0 + '%"></i></span><small id="as-p' + k + '-v">' + C0 + '%</small>',
      { w: 104, h: 56, cls: 'xdv-apod green hidden' });
  };
  var asNode = function (n) {
    return I('as-n' + n, nx(n), 268, '<div class="hd"><span id="as-n' + n + '-t">node-' + (n + 1) + '</span><small class="xdv-hs">room for 2 pods</small></div>',
      { w: 244, h: 110, cls: 'card gray hidden' });
  };
  var cpu = function (a, list, v, t) {
    list.forEach(function (k) { a.css('as-p' + k + '-b', 'width', v + '%'); a.set('as-p' + k + '-v', v + '%'); tone(a, 'as-p' + k, t); });
  };
  var eq = function (n, m) { return 'desired = ceil(' + n + ' × ' + m + ' / ' + TARGET + ') = <b>' + hpa(n, m) + '</b>'; };

  S.push({
    id: 'k8s-autoscaling', title: 'Kubernetes Autoscaling', pillar: 'Scale', lang: 'yaml', file: 'hpa.yaml',
    tag: 'The <b>HPA</b> adds pods when average CPU passes the target; the <b>cluster autoscaler</b> adds nodes when pods can’t fit.',
    code: AS_CODE.join('\n'),
    html: svg(
      wire('as-w1', 'M 494 196 C 560 196, 610 184, 640 148', { cls: 'dashed' }) +
      wire('as-w2', 'M 654 148 L 654 264')) +
      I('as-hpa', 20, 54, '<div class="hd">HPA · deploy/web</div>' +
        kv('as-tg', 'target avg CPU', TARGET + '%') + kv('as-cu', 'current avg CPU', C0 + '%') + kv('as-rp', 'replicas', String(R0)) +
        '<div class="xdv-eq hidden" id="as-eq">' + eq(R0, SPIKE) + '</div>' +
        '<div class="xdv-win hidden" id="as-win"><i>scale-down window</i><span class="xdv-track"><i id="as-wb" class="xdv-fill"></i></span><b>' + WIN + ' s</b></div>',
        { w: 330, cls: 'card blue hidden' }) +
      I('as-ca', 520, 54, '<div class="hd">cluster autoscaler</div>' + kv('as-nn', 'nodes', '2') +
        '<div class="xdv-diff" id="as-cs">all pods scheduled</div>', { w: 260, cls: 'card gray hidden' }) +
      range(3).map(asNode).join('') +
      I('as-pl', PEND[0] - 4, PEND[1] - 26, 'Pending · no room', { w: 112, cls: 'xdv-lbl amber hidden' }) +
      range(5).map(asPod).join('') +
      moral(398, 'HPA adds pods, the cluster autoscaler adds nodes — both scale down slowly on purpose'),
    steps: [
      { line: at(AS_CODE, 'scaleTargetRef', 13), say: R0 + ' <code>web</code> pods on 2 nodes; the HPA keeps average CPU near <b>' + TARGET + '%</b> of each pod’s request.', run: function (a) {
        a.show('as-hpa as-n0 as-n1 ' + ids('as-p', R0)); a.add('as-hpa', 'glow');
      }, wait: 2600 },
      { line: at(AS_CODE, 'averageUtilization'), say: 'Traffic spikes: the metrics API reports <b>' + SPIKE + '%</b> average CPU across the ' + R0 + ' pods.', run: function (a) {
        a.rm('as-hpa', 'glow');
        cpu(a, range(R0), SPIKE, 'red');
        range(R0).forEach(function (k) { a.send('as-p' + k, 'as-cu', SPIKE + '%', 'bad'); });
        a.later(700, function () { a.set('as-cu-v', SPIKE + '%'); tone(a, 'as-cu', 'red'); });
      }, wait: 2600 },
      { line: at(AS_CODE, '# desired', 2), say: 'HPA math: ceil(' + R0 + ' × ' + SPIKE + ' / ' + TARGET + ') = ceil(' + (R0 * SPIKE / TARGET) + ') = <b>' + R1 + '</b> replicas.', run: function (a) {
        a.show('as-eq'); a.add('as-hpa', 'glow');
      }, wait: 2800 },
      { line: at(AS_CODE, 'maxReplicas'), say: 'Scaled to ' + R1 + ': web-4 fits on node-2, but web-5 is <b>Pending</b> — no node has room.', run: function (a) {
        a.rm('as-hpa', 'glow'); a.set('as-rp-v', String(R1));
        a.spawn('as-p3', 'as-hpa'); a.later(450, function () { a.spawn('as-p4', 'as-hpa'); });
        cpu(a, [3, 4], 0, 'gray'); a.add('as-p4', 'xdv-pending');
        a.later(900, function () { a.show('as-pl'); });
      }, wait: 2800 },
      { line: at(AS_CODE, '# Pending', 2), say: 'The <b>cluster autoscaler</b> sees the Pending pod and provisions <b>node-3</b>.', run: function (a) {
        a.show('as-ca'); tone(a, 'as-ca', 'amber'); a.draw('as-w1');
        a.set('as-cs', '1 pod Pending → add a node');
        a.later(700, function () {
          a.draw('as-w2'); a.show('as-n2'); tone(a, 'as-n2', 'amber'); a.text('as-n2-t', 'node-3 · booting');
          a.later(900, function () { tone(a, 'as-n2', 'gray'); a.text('as-n2-t', 'node-3'); a.set('as-nn-v', '3'); });
        });
      }, wait: 3000 },
      { line: at(AS_CODE, 'averageUtilization'), say: 'web-5 lands on node-3; load spreads to ' + (R0 * SPIKE) + ' / ' + R1 + ' = <b>' + SPREAD + '%</b> — under target, stable at ' + R1 + '.', run: function (a) {
        a.hide('as-pl'); a.rm('as-p4', 'xdv-pending'); a.move('as-p4', podX(4), POD_Y);
        a.rm('as-w1 as-w2', 'drawn'); tone(a, 'as-ca', 'gray'); a.text('as-cs', 'all pods scheduled');
        a.later(600, function () {
          cpu(a, range(R1), SPREAD, 'green');
          a.set('as-cu-v', SPREAD + '%'); tone(a, 'as-cu', 'green'); a.set('as-eq', eq(R1, SPREAD));
        });
      }, wait: 2900 },
      { line: at(AS_CODE, 'stabilizationWindow'), say: 'Traffic falls to <b>' + LOW + '%</b>: desired = ' + R2 + ', but the HPA waits out a <b>' + WIN + ' s</b> stabilization window first.', run: function (a) {
        cpu(a, range(R1), LOW, 'blue');
        a.set('as-cu-v', LOW + '%'); tone(a, 'as-cu', 'blue'); a.set('as-eq', eq(R1, LOW));
        a.show('as-win'); a.later(300, function () { a.css('as-wb', 'width', '100%'); });
      }, wait: 3200 },
      { line: at(AS_CODE, '#   adds a node'), say: 'Scaled to ' + R2 + ' (each now ' + BACK + '%); node-3 sits empty, so the cluster autoscaler <b>removes</b> it.', run: function (a) {
        a.hide('as-p3 as-p4 as-win'); a.set('as-rp-v', String(R2));
        cpu(a, range(R2), BACK, 'green'); a.set('as-cu-v', BACK + '%'); tone(a, 'as-cu', 'green'); a.set('as-eq', eq(R2, BACK));
        a.later(700, function () {
          tone(a, 'as-ca', 'amber'); a.set('as-cs', 'node-3 unneeded → remove');
          a.add('as-n2', 'dim'); a.text('as-n2-t', 'node-3 · draining');
          a.later(900, function () { a.hide('as-n2'); a.set('as-nn-v', '2'); tone(a, 'as-ca', 'gray'); });
        });
      }, wait: 3200 },
      { say: 'Set CPU <b>requests</b>, a sane min/max, and let pods and nodes follow the load.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A3. Chaos Engineering ======================= */
  /* illustrative metrics for the experiment group: [success %, p95 ms] */
  var SLO = { ok: 99.9, p95: 300, abort: 99.5 };
  var BASE = ['99.95', 180], BROKEN = ['96.2', 1900], FIXED = ['99.94', 240];
  var FAULT_MS = 500, TIMEOUT_MS = 200;
  var ms = function (v) { return v >= 1000 ? (v / 1000).toFixed(1) + ' s' : v + ' ms'; };
  var CE_CODE = [
    'import requests',
    'from tenacity import (retry,',
    '    stop_after_attempt, wait_exponential)',
    'from circuitbreaker import circuit',
    '',
    '# 1) steady state = user-facing SLO',
    'SLO = {"success": 0.999, "p95_ms": 300}',
    '# 2) hypothesis: recs +500 ms ->',
    '#    checkout still meets the SLO',
    '# 3) small blast radius, auto-abort',
    'EXPERIMENT = {',
    '    "target": "web-3 -> recs",',
    '    "fault": {"latency_ms": 500},',
    '    "traffic": 0.05,      # ~5% of users',
    '    "abort_if": "success < 0.995",',
    '    "duration": "10m",',
    '}',
    '',
    '# weakness found: no timeout at all',
    '# requests.get(RECS, params=q)',
    '',
    '# 4) the fix',
    '@circuit(failure_threshold=5,',
    '         recovery_timeout=30)',
    '@retry(stop=stop_after_attempt(2),',
    '       wait=wait_exponential(',
    '           multiplier=0.05))',
    'def get_recs(q):',
    '    r = requests.get(RECS, params=q,',
    '                     timeout=0.2)',
    '    r.raise_for_status()',
    '    return r.json()',
    '',
    'def recs_or_fallback(q):',
    '    try:',
    '        return get_recs(q)',
    '    except Exception:  # open / timeout',
    '        return POPULAR_ITEMS  # degrade'
  ];
  var kpi = function (a, m, t) {
    a.set('ce-k0-v', m[0] + '%'); a.set('ce-k1-v', ms(m[1]));
    tone(a, 'ce-k0', t || (parseFloat(m[0]) >= SLO.ok ? 'green' : 'red'));
    tone(a, 'ce-k1', t || (m[1] < SLO.p95 ? 'green' : 'red'));
  };
  var verdict = function (a, text, t) { a.set('ce-vd', text); tone(a, 'ce-vd', t); };
  var traffic = function (a, n, cls) {
    range(n).forEach(function (i) { a.later(i * 280, function () { a.send('ce-u', 'ce-web', '', 'xdv-dot ' + (cls || '')); }); });
  };

  S.push({
    id: 'chaos-engineering', title: 'Chaos Engineering', pillar: 'Reliability', lang: 'python', file: 'chaos.py',
    tag: 'Break things <b>on purpose</b>, in a small blast radius, to find weaknesses before users do.',
    code: CE_CODE.join('\n'),
    html: svg(
      wire('ce-w0', 'M 130 266 L 174 266') +
      wire('ce-w1', 'M 388 233 L 578 233') +
      wire('ce-w2', 'M 388 312 L 578 312', { cls: 'xdv-ok' })) +
      I('ce-ss', 20, 54, '<div class="hd">steady state <small class="xdv-hs">experiment group · illustrative</small></div><div class="xdv-kpis">' +
        '<div class="xdv-kpi green" id="ce-k0"><i>success rate</i><b id="ce-k0-v">' + BASE[0] + '%</b><small>SLO ≥ ' + SLO.ok + '%</small></div>' +
        '<div class="xdv-kpi green" id="ce-k1"><i>p95 latency</i><b id="ce-k1-v">' + ms(BASE[1]) + '</b><small>SLO &lt; ' + SLO.p95 + ' ms</small></div>' +
        '</div>', { w: 400, cls: 'card blue hidden' }) +
      I('ce-hy', 440, 54, '<div class="hd">hypothesis</div>' +
        '<div class="xdv-note">recs +' + FAULT_MS + ' ms ⇒ checkout stays in SLO</div>' +
        '<div class="xdv-note hidden" id="ce-ab">abort if success &lt; ' + SLO.abort + '% · max 10 min</div>' +
        '<div class="xdv-st gray" id="ce-vd">untested</div>', { w: 340, cls: 'card purple hidden' }) +
      box('ce-u', 20, 236, 110, 60, 'users', 'checkout', 'gray hidden') +
      I('ce-web', 176, 206, '<div class="hd">web · checkout</div>' +
        kv('ce-r0', 'web-1', 'ok') + kv('ce-r1', 'web-2', 'ok') + kv('ce-r2', 'web-3', 'ok'), { w: 210, cls: 'card gray hidden' }) +
      I('ce-blast', 170, 292, '', { w: 222, h: 40, cls: 'xdv-blast hidden' }) +
      I('ce-bl', 20, 306, 'blast radius:<br><b>web-3 · ~5% users</b>', { w: 146, cls: 'xdv-lbl red xdv-two hidden' }) +
      box('ce-recs', 580, 206, 200, 54, 'recs', 'recommendations', 'gray hidden') +
      box('ce-fb', 580, 286, 200, 54, 'fallback', 'cached popular items', 'green hidden') +
      I('ce-fault', 434, 220, '+' + FAULT_MS + ' ms', { w: 96, cls: 'xdv-fault hidden' }) +
      I('ce-brk', 412, 258, 'breaker OPEN → fail fast', { w: 150, cls: 'xdv-lbl amber hidden' }) +
      I('ce-fix', 176, 350, '<span class="xdv-fx">fix</span>' +
        '<span class="chip blue">timeout ' + TIMEOUT_MS + ' ms</span><span class="chip blue">1 retry + backoff</span>' +
        '<span class="chip green">circuit breaker → fallback</span>', { cls: 'xdv-fixrow hidden' }) +
      moral(398, 'Break it on purpose, in small doses — and fix what breaks before users find it'),
    steps: [
      { line: at(CE_CODE, '# 1) steady', 2), say: 'Define <b>steady state</b> as what users feel: success ≥ ' + SLO.ok + '% and p95 &lt; ' + SLO.p95 + ' ms.', run: function (a) {
        a.show('ce-ss ce-u ce-web ce-recs'); a.draw('ce-w0 ce-w1'); tone(a, 'ce-r0 ce-r1 ce-r2', 'green');
        traffic(a, 4);
      }, wait: 2600 },
      { line: at(CE_CODE, '# 2) hypo', 2), say: '<b>Hypothesis</b>: if recs gets ' + FAULT_MS + ' ms slower, checkout still meets steady state.', run: function (a) {
        a.show('ce-hy'); a.add('ce-hy', 'glow');
      }, wait: 2500 },
      { line: at(CE_CODE, '# 3) small', 7), say: 'Limit the <b>blast radius</b>: only web-3 (~5% of users), with an automatic abort below ' + SLO.abort + '%.', run: function (a) {
        a.rm('ce-hy', 'glow'); a.show('ce-ab ce-blast ce-bl');
      }, wait: 2600 },
      { line: at(CE_CODE, '"fault"'), say: 'Inject the fault: <b>+' + FAULT_MS + ' ms</b> latency on web-3’s calls to recs.', run: function (a) {
        a.show('ce-fault'); a.add('ce-w1', 'xdv-bad'); verdict(a, 'running…', 'amber');
      }, wait: 2400 },
      { line: at(CE_CODE, '# weakness', 2), say: 'No timeout: web-3’s workers all wait on recs and requests pile up — p95 <b>' + ms(BROKEN[1]) + '</b>, success <b>' + BROKEN[0] + '%</b>.', run: function (a) {
        tone(a, 'ce-r2', 'red'); a.set('ce-r2-v', 'queue full'); a.add('ce-blast', 'xdv-hot');
        traffic(a, 3, 'bad');
        a.later(600, function () { kpi(a, BROKEN); tone(a, 'ce-u', 'red'); a.flash('ce-web', 'shake'); verdict(a, 'hypothesis rejected', 'red'); });
      }, wait: 3000 },
      { line: at(CE_CODE, '"abort_if"'), say: 'Success fell below ' + SLO.abort + '%, so the experiment <b>aborts</b>: the fault is removed and metrics recover.', run: function (a) {
        a.hide('ce-fault'); a.rm('ce-w1', 'xdv-bad'); a.rm('ce-blast', 'xdv-hot'); a.add('ce-ab', 'xdv-hit');
        a.later(600, function () { kpi(a, BASE); tone(a, 'ce-u', 'gray'); tone(a, 'ce-r2', 'green'); a.set('ce-r2-v', 'ok'); verdict(a, 'weakness: no timeout', 'red'); });
      }, wait: 2800 },
      { line: at(CE_CODE, '# 4) the fix', 17), say: 'Fix it: a <b>' + TIMEOUT_MS + ' ms timeout</b>, one retry with backoff, and a <b>circuit breaker</b> with a fallback.', run: function (a) {
        a.rm('ce-ab', 'xdv-hit'); a.show('ce-fix ce-fb'); a.draw('ce-w2'); verdict(a, 'fix deployed · rerun', 'blue');
      }, wait: 2800 },
      { line: at(CE_CODE, 'except Exception', 2), say: 'Rerun: after a few timeouts the breaker <b>opens</b> and calls fail fast to the fallback — p95 <b>' + ms(FIXED[1]) + '</b>, ' + FIXED[0] + '%.', run: function (a) {
        a.show('ce-fault'); a.add('ce-w1', 'xdv-bad'); verdict(a, 'running…', 'amber');
        a.later(600, function () {
          a.show('ce-brk'); a.add('ce-w1', 'xdv-cut'); a.set('ce-r2-v', 'fallback'); tone(a, 'ce-r2', 'amber');
          a.send('ce-web', 'ce-fb', 'fallback', 'ok');
          a.later(600, function () { kpi(a, FIXED); verdict(a, 'hypothesis holds ✓', 'green'); });
        });
      }, wait: 3200 },
      { say: 'Steady state held under the same fault: the system is now <b>proven</b> resilient to it.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_ADVANCED = S;
})();
