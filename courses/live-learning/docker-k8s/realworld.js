/* Docker & Kubernetes track: Real world lessons (level 'pro').
 * A CrashLoopBackOff incident, requests/limits & OOMKilled, autoscaling on a sale day, image security scanning.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state through one state function per lesson (st(a, k)), so jumping lands on
 * the same picture as playback. Every number on stage comes from the fixed data below; checks throw if it drifts.
 * Every class and id starts with dk-p- (CSS: realworld.css).
 * People, companies and figures are fictional examples (KumoCart is a made-up Tokyo online shop). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var painter = function (all) {
    return function (a, shown) {
      var off = all.filter(function (id) { return shown.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (shown.length) a.show(shown);
    };
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var field = function (k, v, id) { return '<div class="field"><i>' + k + '</i><b' + (id ? ' id="' + id + '"' : '') + '>' + v + '</b></div>'; };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };

  var S = [];

  /* ======================= 1. A CrashLoopBackOff incident ======================= */
  /* kubelet restart back-off: 10 s, doubled each crash, capped at 5 min */
  var CL_DELAY = range(7).map(function (k) { return Math.min(10 * Math.pow(2, k), 300); });
  var CL_ERR = ['38%', '0.4%'];
  var CL_OLD = ['api-7d9f-x2k4p', 'api-7d9f-m8q2z', 'api-7d9f-r5t7w'];   /* v42 ReplicaSet */
  var CL_NEW = ['api-5c8b-h3j9d', 'api-5c8b-k7w2q', 'api-5c8b-p4n6v'];   /* v41 ReplicaSet after undo */
  var CL_RESTARTS = 5;
  var CL_PM = [['02:09', 'v42 deployed'], ['02:14', 'alert: 5xx at 38%'], ['02:22', 'logs --previous: key missing'],
    ['02:31', 'rollout undo: mitigated'], ['10:40', 'v43 fix forward']];
  var mins = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var CL_TTM = mins(CL_PM[3][0]) - mins(CL_PM[1][0]);
  var CL_WAITED = CL_DELAY.slice(0, CL_RESTARTS).reduce(function (s, d) { return s + d; }, 0);
  if (CL_DELAY.join() !== '10,20,40,80,160,300,300' || CL_TTM !== 17 || CL_WAITED !== 310) throw new Error('crashloop-incident: data');
  var clLabel = function (d) { return d < 300 ? d + 's' : '5m'; };
  var CL_ALL = ['alert', 'pods', 'bo', 'desc', 'logs', 'diff', 'undo', 'fix', 'pm', 'moral'].map(function (n) { return 'dk-p-cl-' + n; });
  var clPaint = painter(CL_ALL);
  var clSt = function (a, k) {
    var on = ['alert'];
    if (k >= 1) on.push('pods');
    if (k >= 2) on.push('bo');
    if (k >= 3 && k < 8) on.push('desc');
    if (k >= 4 && k < 8) on.push('logs');
    if (k === 5) on.push('diff');
    if (k >= 6 && k < 8) on.push('undo');
    if (k === 7) on.push('fix');
    if (k >= 8) on.push('pm', 'moral');
    clPaint(a, on.map(function (n) { return 'dk-p-cl-' + n; }));
    var ok = k >= 6;
    tone(a, 'dk-p-cl-alert', ok ? 'green' : 'red');
    a.text('dk-p-cl-err', CL_ERR[ok ? 1 : 0]);
    tone(a, 'dk-p-cl-pods', ok ? 'green' : 'red');
    range(3).forEach(function (i) {
      a.text('dk-p-cl-n' + i, (ok ? CL_NEW : CL_OLD)[i]);
      a.text('dk-p-cl-s' + i, ok ? 'Running · 0' : 'CrashLoopBackOff · ' + CL_RESTARTS);
    });
    CL_DELAY.forEach(function (d, i) {
      a.css('dk-p-cl-b' + i, 'height', (k >= 2 ? Math.round(60 * d / 300) : 0) + 'px');
      tone(a, 'dk-p-cl-b' + i, i < CL_RESTARTS ? 'red' : 'amber');
    });
  };

  S.push({
    level: 'pro', id: 'crashloop-incident', title: 'A CrashLoopBackOff Incident', pillar: 'On-call', file: 'incident.sh', lang: 'shell',
    tag: 'A pod that keeps crashing is not a mystery: <b>get → describe → logs --previous</b> finds the cause, <b>rollout undo</b> stops the bleeding, and a blameless postmortem stops it coming back.',
    code: [
      '# 02:14 alert: checkout 5xx at 38% · api v42 went out 02:09',
      '$ kubectl get pods -l app=api',
      'NAME             READY  STATUS            RESTARTS',
      'api-7d9f-x2k4p   0/1    CrashLoopBackOff  5',
      '$ kubectl describe pod api-7d9f-x2k4p',
      '    Last State:  Terminated (Reason: Error)',
      '    Exit Code:   1',
      '$ kubectl logs api-7d9f-x2k4p --previous',
      "KeyError: 'PAYMENT_API_KEY'",
      '$ kubectl rollout history deploy/api',
      '$ kubectl rollout undo deploy/api',
      '$ kubectl rollout status deploy/api',
      '# v43: env restored + CI check for missing env vars',
      '# postmortem: blameless · 17 min to mitigate'
    ].join('\n'),
    html:
      I('dk-p-cl-alert', 20, 12, '<div class="hd">02:14 · checkout alert</div>' + field('5xx error rate', CL_ERR[0], 'dk-p-cl-err'), { w: 360, cls: 'card red hidden' }) +
      I('dk-p-cl-pods', 20, 98, '<div class="hd">kubectl get pods -l app=api</div>' + range(3).map(function (i) {
        return '<div class="field"><i id="dk-p-cl-n' + i + '">' + CL_OLD[i] + '</i><b id="dk-p-cl-s' + i + '">–</b></div>';
      }).join(''), { w: 360, cls: 'card red hidden' }) +
      I('dk-p-cl-bo', 20, 250, '<div class="hd">restart back-off · cap 5 min</div><div class="dk-p-bars">' + CL_DELAY.map(function (d, i) {
        return '<span class="dk-p-bc"><em>' + clLabel(d) + '</em><i id="dk-p-cl-b' + i + '" class="red"></i><small>#' + (i + 1) + '</small></span>';
      }).join('') + '</div>', { w: 360, cls: 'card amber hidden' }) +
      I('dk-p-cl-desc', 400, 12, '<div class="hd">kubectl describe pod</div>' + field('State', 'Waiting') +
        field('Last State', 'Terminated · Error') + field('Exit Code', '1 · not 137'), { w: 380, cls: 'card blue hidden' }) +
      I('dk-p-cl-logs', 400, 162, '<div class="hd">kubectl logs --previous</div><div class="dk-p-term">booting api v42 …<br>loading settings …<br>' +
        '<b>KeyError: \'PAYMENT_API_KEY\'</b></div>', { w: 380, cls: 'card purple hidden' }) +
      I('dk-p-cl-diff', 400, 278, '<div class="hd">What changed in v42?</div><div class="dk-p-term"><b>− env PAYMENT_API_KEY (from a Secret)</b><br>' +
        'A refactor dropped it from the Deployment.</div>', { w: 380, cls: 'card red hidden' }) +
      I('dk-p-cl-fix', 400, 278, '<div class="hd">Fix forward · v43</div><div class="dk-p-term"><b>+ env PAYMENT_API_KEY ← Secret</b><br>' +
        '+ CI fails if a required env var is missing</div>', { w: 380, cls: 'card green hidden' }) +
      I('dk-p-cl-undo', 400, 278, '<span class="chip">rollout undo → v41 · 3/3 Running</span>', { w: 380, cls: 'green hidden' }) +
      I('dk-p-cl-pm', 400, 12, '<div class="hd">Postmortem (blameless)</div>' + CL_PM.map(function (r) { return field(r[0], r[1]); }).join('') +
        '<div class="dk-p-cap">Time to mitigate: <b>' + CL_TTM + ' min</b> · action: env check in CI</div>', { w: 380, cls: 'card gray hidden' }) +
      moral('dk-p-cl-moral', 'Stop the bleeding first (undo), then find the cause, then fix the system'),
    steps: [
      { line: [0], say: 'It is 02:14. KumoCart checkout returns errors for <b>38%</b> of requests. The api service went out as <b>v42</b> five minutes ago.', run: function (a) {
        clSt(a, 0); a.flash('dk-p-cl-alert', 'shake');
      }, wait: 3200 },
      { line: [1, 2, 3], say: '<b>kubectl get pods</b> shows every api pod as <b>CrashLoopBackOff</b>: the container starts, crashes, and Kubernetes keeps restarting it.', run: function (a) {
        clSt(a, 1); a.flash('dk-p-cl-pods');
      }, wait: 3400 },
      { line: [3], say: 'Between crashes the kubelet waits longer each time: <b>10 s, 20 s, 40 s …</b> doubling up to a <b>5 minute cap</b>. CrashLoopBackOff is that waiting, not the cause.', run: function (a) {
        clSt(a, 2);
      }, wait: 3800 },
      { line: [4, 5, 6], say: '<b>describe</b> gives the last exit: Reason <b>Error</b>, exit code <b>1</b>. The app quit by itself; an out-of-memory kill would say OOMKilled and 137.', run: function (a) {
        clSt(a, 3); a.flash('dk-p-cl-desc');
      }, wait: 3800 },
      { line: [7, 8], say: 'The new container has no useful logs yet, so read the <b>previous</b> one: <b>--previous</b> shows the crash. A required setting is missing.', run: function (a) {
        clSt(a, 4); a.flash('dk-p-cl-logs');
      }, wait: 3600 },
      { line: [9], say: 'Compare v42 with v41: a refactor <b>dropped the env var</b> that reads the payment key from its Secret. Tests passed because they used a local default.', run: function (a) {
        clSt(a, 5); a.flash('dk-p-cl-diff');
      }, wait: 3800 },
      { line: [10, 11], say: 'Mitigate first: <b>rollout undo</b> returns to the v41 ReplicaSet. New pods run, errors fall to <b>0.4%</b>, ' + CL_TTM + ' minutes after the alert.', run: function (a) {
        clSt(a, 6); a.flash('dk-p-cl-undo'); a.flash('dk-p-cl-err', 'changed');
      }, wait: 3800 },
      { line: [12], say: 'In daylight, <b>fix forward</b>: v43 restores the env var, and CI now fails any manifest that misses a required variable.', run: function (a) {
        clSt(a, 7); a.flash('dk-p-cl-fix');
      }, wait: 3600 },
      { line: [13], say: 'The <b>blameless postmortem</b> records the timeline and fixes the system, not the person: the same mistake can no longer reach production.', run: function (a) {
        clSt(a, 8);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Requests, limits & OOMKilled ======================= */
  var RL = { nodeCpu: 2000, nodeMem: 4096, reqCpu: 250, reqMem: 256, limCpu: 500, limMem: 512,
    useCpu: 180, useMem: 430, spikeCpu: 700, spikeMem: 610 };
  RL.fitCpu = Math.floor(RL.nodeCpu / RL.reqCpu);
  RL.fitMem = Math.floor(RL.nodeMem / RL.reqMem);
  RL.fit = Math.min(RL.fitCpu, RL.fitMem);
  RL.newReqMem = 512;
  RL.newLimMem = Math.ceil(RL.spikeMem * 1.25 / 64) * 64;       /* peak + 25% headroom, rounded up to 64Mi */
  RL.newFitMem = Math.floor(RL.nodeMem / RL.newReqMem);
  RL.exit = 128 + 9;                                             /* SIGKILL is signal 9 */
  if (RL.fitCpu !== 8 || RL.fitMem !== 16 || RL.fit !== 8 || RL.newLimMem !== 768 || RL.newFitMem !== 8 || RL.exit !== 137 ||
    RL.spikeMem <= RL.limMem || RL.useMem <= RL.reqMem || RL.useMem >= RL.limMem) throw new Error('requests-limits-oom: data');
  var RL_SCALE = 1000;
  var RL_ALL = ['node', 'pend', 'mem', 'cpu', 'ev', 'qos', 'moral'].map(function (n) { return 'dk-p-rl-' + n; });
  var rlPaint = painter(RL_ALL);
  var gauge = function (p, title, unit) {
    return '<div class="hd">' + title + '</div><div class="dk-p-gauge"><u id="' + p + 'u"></u><s id="' + p + 'r"></s><s class="dk-p-lim" id="' + p + 'l"></s></div>' +
      '<div class="dk-p-gl"><span>usage <b id="' + p + 'v">–</b></span><span>request <b id="' + p + 'rv">–</b></span><span>limit <b id="' + p + 'lv">–</b></span></div>';
  };
  var rlGauge = function (a, p, unit, req, lim, use, cap, tn) {
    a.css(p + 'r', 'left', pct(req / RL_SCALE)); a.css(p + 'l', 'left', pct(lim / RL_SCALE));
    a.text(p + 'rv', req + unit); a.text(p + 'lv', lim + unit);
    a.css(p + 'u', 'width', use === null ? '0%' : pct(Math.min(use, cap ? lim : use) / RL_SCALE));
    tone(a, p + 'u', tn);
    a.text(p + 'v', use === null ? '–' : (cap && use > lim ? use + unit + ' wanted' : use + unit));
  };
  var rlSt = function (a, k) {
    var on = ['mem', 'cpu'];
    if (k >= 1) on.push('node', 'pend');
    if (k >= 5) on.push('ev');
    if (k >= 6) on.push('qos');
    if (k >= 8) on.push('moral');
    rlPaint(a, on.map(function (n) { return 'dk-p-rl-' + n; }));
    var big = k >= 7;
    var memUse = k < 2 ? null : (k >= 4 && k <= 6 ? RL.spikeMem : RL.useMem);
    var cpuUse = k < 2 ? null : (k === 3 ? RL.spikeCpu : RL.useCpu);
    rlGauge(a, 'dk-p-rl-m', 'Mi', big ? RL.newReqMem : RL.reqMem, big ? RL.newLimMem : RL.limMem, memUse, true,
      memUse === RL.spikeMem ? 'red' : 'green');
    rlGauge(a, 'dk-p-rl-c', 'm', RL.reqCpu, RL.limCpu, cpuUse, true, cpuUse === RL.spikeCpu ? 'amber' : 'green');
    a.text('dk-p-rl-mx', memUse === RL.spikeMem ? 'OOMKilled' : (big ? 'resized' : ''));
    a.text('dk-p-rl-cx', cpuUse === RL.spikeCpu ? 'throttled' : '');
    var memReq = (big ? RL.newReqMem : RL.reqMem) * RL.fit;
    a.text('dk-p-rl-nc', RL.reqCpu * RL.fit + 'm / ' + RL.nodeCpu + 'm');
    a.text('dk-p-rl-nm', memReq + 'Mi / ' + RL.nodeMem + 'Mi');
    a.css('dk-p-rl-ncb', 'width', k >= 1 ? pct(RL.reqCpu * RL.fit / RL.nodeCpu) : '0%');
    a.css('dk-p-rl-nmb', 'width', k >= 1 ? pct(memReq / RL.nodeMem) : '0%');
  };

  S.push({
    level: 'pro', id: 'requests-limits-oom', title: 'Requests, Limits & OOMKilled', pillar: 'Capacity', file: 'api-resources.yaml', lang: 'yaml',
    tag: '<b>Requests</b> decide where a pod fits; <b>limits</b> decide what happens when it wants more. Too much CPU is <b>throttled</b>; too much memory is <b>killed</b> (OOMKilled, exit 137).',
    code: [
      '# api container · resources',
      'resources:',
      '  requests:            # reserved by the scheduler',
      '    cpu: 250m',
      '    memory: 256Mi',
      '  limits:              # the hard ceiling',
      '    cpu: 500m',
      '    memory: 512Mi',
      '# node-a allocatable: cpu 2000m · memory 4096Mi',
      '# usage p95 (7 days): cpu 180m · memory 430Mi',
      '# CPU spike wants 700m → throttled at 500m',
      '# memory spike 610Mi > 512Mi → killed',
      '# Last State: OOMKilled · Exit Code: 137',
      '# QoS class: Burstable (requests < limits)',
      '# fix: size from real usage + headroom',
      '#   requests.memory: 512Mi',
      '#   limits.memory:   768Mi   # 610 × 1.25 → 768'
    ].join('\n'),
    html:
      I('dk-p-rl-node', 20, 12, '<div class="hd">node-a · allocatable</div>' +
        '<div class="dk-p-meter"><span>CPU requested <b id="dk-p-rl-nc">–</b></span><i><u id="dk-p-rl-ncb"></u></i></div>' +
        '<div class="dk-p-meter"><span>memory requested <b id="dk-p-rl-nm">–</b></span><i><u id="dk-p-rl-nmb"></u></i></div>' +
        '<div class="dk-p-slots">' + range(RL.fit).map(function () { return '<span>api</span>'; }).join('') + '</div>', { w: 360, cls: 'card blue hidden' }) +
      I('dk-p-rl-pend', 20, 174, '<span class="chip">pod 9: Pending · Insufficient cpu</span>', { w: 360, cls: 'amber hidden' }) +
      I('dk-p-rl-qos', 20, 226, '<div class="hd">QoS class</div>' + field('Guaranteed', 'requests = limits') +
        field('Burstable ← api', 'requests &lt; limits') + field('BestEffort', 'none · evicted first'), { w: 360, cls: 'card purple hidden' }) +
      I('dk-p-rl-mem', 400, 12, gauge('dk-p-rl-m', 'memory · api container') + '<em class="dk-p-tagx" id="dk-p-rl-mx"></em>', { w: 380, cls: 'card green hidden' }) +
      I('dk-p-rl-cpu', 400, 122, gauge('dk-p-rl-c', 'CPU · api container') + '<em class="dk-p-tagx" id="dk-p-rl-cx"></em>', { w: 380, cls: 'card blue hidden' }) +
      I('dk-p-rl-ev', 400, 232, '<div class="hd">kubectl describe pod</div>' + field('Last State', 'Terminated') +
        field('Reason', 'OOMKilled') + field('Exit Code', RL.exit + ' = 128 + 9 (SIGKILL)'), { w: 380, cls: 'card red hidden' }) +
      moral('dk-p-rl-moral', 'Request what you normally use; limit memory above your real peak'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6, 7], say: 'Each container states <b>requests</b> (what it is guaranteed) and <b>limits</b> (the ceiling). The markers show both for the api container.', run: function (a) {
        rlSt(a, 0);
      }, wait: 3600 },
      { line: [2, 8], say: 'The scheduler places pods by <b>requests</b>, not by real use. node-a fits <b>' + RL.fit + '</b> api pods by CPU (8 × 250m = 2000m); a ninth stays <b>Pending</b>.', run: function (a) {
        rlSt(a, 1); a.flash('dk-p-rl-pend');
      }, wait: 4000 },
      { line: [9], say: 'Normal week: CPU <b>180m</b>, memory <b>430Mi</b>. Memory is already above its request, which is allowed, but the node is promised less than it gives.', run: function (a) {
        rlSt(a, 2);
      }, wait: 3800 },
      { line: [6, 10], say: 'A CPU spike wants <b>700m</b>. The limit is 500m, so the container is <b>throttled</b>: it runs slower and latency rises, but it keeps running.', run: function (a) {
        rlSt(a, 3); a.flash('dk-p-rl-cpu');
      }, wait: 3800 },
      { line: [7, 11], say: 'A report export needs <b>610Mi</b>. Memory cannot be slowed down, so when it passes the <b>512Mi</b> limit the kernel kills the process.', run: function (a) {
        rlSt(a, 4); a.flash('dk-p-rl-mem', 'shake');
      }, wait: 3800 },
      { line: [12], say: '<b>describe</b> shows <b>OOMKilled</b> and exit code <b>137</b>: 128 + signal 9 (SIGKILL). The pod restarts, and if it keeps happening you see CrashLoopBackOff.', run: function (a) {
        rlSt(a, 5); a.flash('dk-p-rl-ev');
      }, wait: 4000 },
      { line: [13], say: 'Requests and limits also set the <b>QoS class</b>. Under node memory pressure, <b>BestEffort</b> pods are evicted first, Guaranteed ones last.', run: function (a) {
        rlSt(a, 6); a.flash('dk-p-rl-qos');
      }, wait: 3800 },
      { line: [14, 15, 16], say: 'Size from real data: request <b>512Mi</b> (near the p95), limit <b>768Mi</b> (the 610Mi peak + 25%). The node still fits <b>' + RL.newFitMem + '</b> pods by memory.', run: function (a) {
        rlSt(a, 7); a.flash('dk-p-rl-mem');
      }, wait: 4000 },
      { line: [14], say: 'Check again after a week of traffic: requests that are far too high waste nodes, and ones that are too low cause noisy neighbours and kills.', run: function (a) {
        rlSt(a, 8);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Autoscaling on a sale day ======================= */
  var AS = { target: 60, min: 3, max: 20, tol: 0.1, slots: 4, minNodes: 3 };
  var AS_T = ['11:50', '12:00', '12:02', '12:05', '12:30', '13:00', '13:05'];
  var AS_U = [40, 150, 95, 70, 58, 20, 20];          /* average CPU, % of request */
  var hpa = function (cur, u) {
    var r = u / AS.target;
    if (Math.abs(r - 1) <= AS.tol) return cur;
    return Math.max(AS.min, Math.min(AS.max, Math.ceil(cur * r)));
  };
  var AS_CUR = [], AS_REC = [], AS_APP = [];
  AS_T.forEach(function (t, i) {
    var cur = i ? AS_APP[i - 1] : 3;
    AS_CUR.push(cur);
    AS_REC.push(hpa(cur, AS_U[i]));
    /* scale-down stabilization (300 s): at 13:00 the 12:58 recommendation (16) still counts */
    AS_APP.push(i === 5 ? Math.max(AS_REC[i], AS_APP[i - 1]) : AS_REC[i]);
  });
  var AS_NODES = [3, 3, 3, 4, 4, 4, 4];               /* node-4 joins after the Pending pod (step 4) */
  if (AS_REC.join() !== '3,8,13,16,16,6,6' || AS_APP.join() !== '3,8,13,16,16,16,6' ||
    Math.ceil(13 / AS.slots) !== 4 || AS.minNodes * AS.slots !== 12 || Math.ceil(3 * 40 / 60) !== 2) throw new Error('autoscaling: data');
  var AS_H = 160;                                      /* plot height for maxReplicas */
  var asMath = function (i) {
    var raw = Math.ceil(AS_CUR[i] * AS_U[i] / AS.target);
    return 'ceil(' + AS_CUR[i] + ' × ' + AS_U[i] + ' / ' + AS.target + ') = ' + raw;
  };
  var AS_ALL = ['chart', 'f', 'cfg', 'nodes', 'pend', 'moral'].map(function (n) { return 'dk-p-as-' + n; });
  var asPaint = painter(AS_ALL);
  /* k: step index · p: last chart point shown · n: nodes · note: result line · tn: formula tone */
  var asSt = function (a, k, p, n, pods, pending, note, tn) {
    var on = ['chart', 'f', 'cfg', 'nodes'];
    if (pending) on.push('pend');
    if (k >= 8) on.push('moral');
    asPaint(a, on.map(function (x) { return 'dk-p-as-' + x; }));
    AS_T.forEach(function (t, i) {
      var vis = i <= p;
      a.css('dk-p-as-c' + i, 'opacity', vis ? '1' : '0');
      a.css('dk-p-as-b' + i, 'height', vis ? Math.round(AS_H * AS_APP[i] / AS.max) + 'px' : '0px');
      tone(a, 'dk-p-as-b' + i, i === 5 ? 'amber' : AS_U[i] > AS.target * (1 + AS.tol) ? 'red' : 'blue');
    });
    a.text('dk-p-as-ft', p >= 0 ? asMath(p) : '');
    a.text('dk-p-as-fn', note);
    tone(a, 'dk-p-as-f', tn);
    range(4).forEach(function (j) {
      a.css('dk-p-as-n' + j, 'opacity', j < n ? '1' : '0.25');
      tone(a, 'dk-p-as-n' + j, j < n ? (j === 3 ? (k >= 7 ? 'gray' : 'amber') : 'green') : 'gray');
      range(AS.slots).forEach(function (s) {
        var idx = j * AS.slots + s;
        a.rm('dk-p-as-d' + j + '-' + s, 'on');
        if (j < n && idx < pods) a.add('dk-p-as-d' + j + '-' + s, 'on');
      });
    });
    a.text('dk-p-as-n3t', k >= 7 ? 'node-4 · removing' : 'node-4');
  };

  S.push({
    level: 'pro', id: 'autoscaling', title: 'Autoscaling', pillar: 'Scale', file: 'web-hpa.yaml', lang: 'yaml',
    tag: 'The <b>HorizontalPodAutoscaler</b> sets replicas = ceil(current × usage ÷ target). When new pods do not fit, the <b>cluster autoscaler</b> adds nodes; a <b>stabilization window</b> stops it shrinking too fast.',
    code: [
      'apiVersion: autoscaling/v2',
      'kind: HorizontalPodAutoscaler',
      'metadata:',
      '  name: web',
      'spec:',
      '  scaleTargetRef:',
      '    apiVersion: apps/v1',
      '    kind: Deployment',
      '    name: web',
      '  minReplicas: 3',
      '  maxReplicas: 20',
      '  metrics:',
      '  - type: Resource',
      '    resource:',
      '      name: cpu',
      '      target:',
      '        type: Utilization',
      '        averageUtilization: 60   # % of the CPU request',
      '  behavior:',
      '    scaleDown:',
      '      stabilizationWindowSeconds: 300',
      '# desired = ceil(current × now% / 60%)',
      '# Pending pods → cluster autoscaler adds a node'
    ].join('\n'),
    html:
      I('dk-p-as-chart', 20, 12, '<div class="hd">web replicas · KumoCart sale day</div><div class="dk-p-plot">' +
        '<span class="dk-p-hl" style="bottom:' + AS_H + 'px"><small>max ' + AS.max + '</small></span>' +
        '<span class="dk-p-hl" style="bottom:' + Math.round(AS_H * AS.min / AS.max) + 'px"><small>min ' + AS.min + '</small></span>' +
        AS_T.map(function (t, i) {
          return '<span class="dk-p-col" id="dk-p-as-c' + i + '"><em>' + AS_U[i] + '%</em><i id="dk-p-as-b' + i + '" class="blue"><b>' + AS_APP[i] + '</b></i><small>' + t + '</small></span>';
        }).join('') + '</div>', { w: 500, h: 262, cls: 'card gray hidden' }) +
      I('dk-p-as-f', 540, 12, '<div class="hd">HPA decision</div><div class="dk-p-f" id="dk-p-as-ft"></div><div class="dk-p-fn" id="dk-p-as-fn"></div>', { w: 240, h: 116, cls: 'card blue hidden' }) +
      I('dk-p-as-cfg', 540, 140, '<div class="hd">web-hpa</div>' + field('target', AS.target + '% CPU') + field('replicas', AS.min + ' – ' + AS.max) +
        field('scale-down hold', '300 s'), { w: 240, cls: 'card gray hidden' }) +
      I('dk-p-as-nodes', 20, 288, range(4).map(function (j) {
        return '<div class="dk-p-node card" id="dk-p-as-n' + j + '"><div class="hd" id="dk-p-as-n' + j + 't">node-' + (j + 1) + '</div><div class="dk-p-dots">' +
          range(AS.slots).map(function (s) { return '<i id="dk-p-as-d' + j + '-' + s + '"></i>'; }).join('') + '</div></div>';
      }).join(''), { w: 660, cls: 'dk-p-nodes hidden' }) +
      I('dk-p-as-pend', 690, 300, '<span class="chip">1 Pending</span>', { w: 100, cls: 'red hidden' }) +
      moral('dk-p-as-moral', 'Autoscale on requests, set sane min/max, and pre-scale for known peaks'),
    steps: [
      { line: [9, 10, 17, 21], say: 'The HPA watches average CPU as a <b>% of the request</b>. At 11:50 it is 40%: the formula asks for 2, but <b>minReplicas</b> keeps 3.', run: function (a) {
        asSt(a, 0, 0, 3, 3, false, '→ min 3', 'blue');
      }, wait: 4000 },
      { line: [17, 21], say: '12:00, the sale starts: CPU jumps to <b>150%</b>. ceil(3 × 150 ÷ 60) = <b>8</b> replicas, and they still fit on the three nodes.', run: function (a) {
        asSt(a, 1, 1, 3, 8, false, '→ 8 replicas', 'red'); a.flash('dk-p-as-c1');
      }, wait: 3800 },
      { line: [21], say: '12:02: still 95% on 8 pods, so the HPA asks for <b>13</b>. Three nodes hold only 12 web pods: one pod stays <b>Pending</b>.', run: function (a) {
        asSt(a, 2, 2, 3, 12, true, '→ 13 · 12 fit', 'red'); a.flash('dk-p-as-pend', 'shake');
      }, wait: 3800 },
      { line: [22], say: 'The <b>cluster autoscaler</b> sees a pod that cannot be scheduled and adds <b>node-4</b>. New nodes take minutes, which is why spikes hurt at first.', run: function (a) {
        asSt(a, 3, 2, 4, 13, false, 'node-4 added', 'amber'); a.flash('dk-p-as-n3');
      }, wait: 3800 },
      { line: [21], say: '12:05: 70% on 13 pods gives <b>16</b>. The four nodes are now full.', run: function (a) {
        asSt(a, 4, 3, 4, 16, false, '→ 16 replicas', 'red');
      }, wait: 3400 },
      { line: [17], say: '12:30: 58% is within <b>10%</b> of the 60% target, so the HPA does nothing. This tolerance stops it flapping on small changes.', run: function (a) {
        asSt(a, 5, 4, 4, 16, false, 'within 10% → stay 16', 'green');
      }, wait: 3800 },
      { line: [18, 19, 20], say: '13:00, the sale ends: 20% asks for <b>6</b>. The <b>300 s stabilization window</b> holds 16 until the high recommendations are 5 minutes old.', run: function (a) {
        asSt(a, 6, 5, 4, 16, false, 'held at 16 for 5 min', 'amber');
      }, wait: 4000 },
      { line: [20], say: '13:05: the HPA scales to <b>6</b>. node-4 is now empty, so the cluster autoscaler drains and <b>removes it</b> after it has been unneeded for a while.', run: function (a) {
        asSt(a, 7, 6, 4, 6, false, '→ 6 replicas', 'blue');
      }, wait: 3800 },
      { line: [9, 10], say: 'Next sale, <b>pre-scale</b>: raise minReplicas the night before, because reacting takes minutes. Keep maxReplicas as a cost guard.', run: function (a) {
        asSt(a, 8, 6, 3, 6, false, 'next time: min 10 at 11:30', 'green');
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Image security scanning ======================= */
  var IS_SEV = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
  var IS_FULL = [3, 21, 64, 118], IS_FULL_FIX = [2, 15];      /* python:3.12 (full Debian base) — example counts */
  var IS_SLIM = [0, 2, 11, 29], IS_SLIM_FIX = [0, 1];          /* python:3.12-slim — example counts */
  var sum = function (l) { return l.reduce(function (s, v) { return s + v; }, 0); };
  var IS_TF = sum(IS_FULL), IS_TS = sum(IS_SLIM), IS_GF = sum(IS_FULL_FIX), IS_GS = sum(IS_SLIM_FIX);
  var IS_CUT = Math.round(100 * (1 - IS_TS / IS_TF));
  var IS_MAX = Math.max.apply(null, IS_FULL);
  if (IS_TF !== 206 || IS_TS !== 42 || IS_GF !== 17 || IS_GS !== 1 || IS_CUT !== 80 || IS_SLIM[1] !== 2) throw new Error('image-scanning: data');
  var IS_STG = ['build', 'scan', 'gate', 'push', 'deploy'];
  var IS_TN = ['red', 'amber', 'blue', 'gray'];
  var report = function (p, title, counts, total, gate) {
    return '<div class="hd">' + title + '</div>' + IS_SEV.map(function (s, i) {
      return '<div class="dk-p-sev ' + IS_TN[i] + '"><span>' + s + '</span><i><u style="width:' + pct(counts[i] / IS_MAX) + '"></u></i><b>' + counts[i] + '</b></div>';
    }).join('') + field('total findings', String(total)) + field('fixable CRITICAL + HIGH', String(gate), p + 'g');
  };
  var IS_ALL = ['full', 'slim', 'left', 'hard', 'ship', 'moral'].map(function (n) { return 'dk-p-is-' + n; });
  var isPaint = painter(IS_ALL);
  /* states of the five pipeline stages per step: [tone, small text] */
  var isSt = function (a, k) {
    var on = [];
    if (k >= 1) on.push('full');
    if (k >= 3) on.push('slim');
    if (k === 4 || k === 5) on.push('left');
    if (k === 6) on.push('hard');
    if (k >= 7) on.push('ship');
    if (k >= 8) on.push('moral');
    isPaint(a, on.map(function (n) { return 'dk-p-is-' + n; }));
    var pass = k >= 5;
    var st = [
      ['green', k >= 3 ? 'slim base' : 'api:v43'],
      [k >= 1 ? 'blue' : 'gray', k < 1 ? 'waiting' : (k >= 3 ? IS_TS + ' findings' : IS_TF + ' findings')],
      [k < 2 ? 'gray' : (pass ? 'green' : 'red'), k < 2 ? 'waiting' : (pass ? 'pass · 0' : 'fail · ' + (k >= 3 ? IS_GS : IS_GF))],
      [k >= 7 ? 'green' : 'gray', k >= 7 ? 'with SBOM' : 'blocked'],
      [k >= 7 ? 'green' : 'gray', k >= 7 ? 'by digest' : 'blocked']
    ];
    st.forEach(function (s, i) { tone(a, 'dk-p-is-s' + i, s[0]); a.text('dk-p-is-s' + i + 't', s[1]); });
    a.css('dk-p-is-s3', 'opacity', k >= 2 && k < 7 ? '0.45' : '1');
    a.css('dk-p-is-s4', 'opacity', k >= 2 && k < 7 ? '0.45' : '1');
    tone(a, 'dk-p-is-slim', pass ? 'green' : 'amber');
    a.text('dk-p-is-sg', String(pass ? 0 : IS_GS));
    range(4).forEach(function (i) { a.draw('dk-p-is-w' + i); });
  };

  S.push({
    level: 'pro', id: 'image-scanning', title: 'Image Security Scanning', pillar: 'Security', file: 'ci-scan.sh', lang: 'shell',
    tag: 'Scan every image in CI and <b>fail the build</b> on critical or high findings that have a fix. A smaller <b>base image</b> removes most findings; non-root, digests and an <b>SBOM</b> do the rest.',
    code: [
      '# CI job for api v43 · example scan counts',
      '$ docker build -t registry.kumocart.example/api:v43 .',
      '$ trivy image --severity CRITICAL,HIGH \\',
      '    --ignore-unfixed --exit-code 1 \\',
      '    registry.kumocart.example/api:v43',
      '# full report, base python:3.12: C 3 · H 21 · M 64 · L 118',
      '# fixable CRITICAL+HIGH: 17 → exit 1, build fails',
      '# Dockerfile: FROM python:3.12-slim',
      '# full report, slim: C 0 · H 2 · M 11 · L 29',
      '# imgparse 2.1.0 → 2.1.4 (fixed) · libimg: no fix yet',
      '$ trivy image ... → exit 0',
      '# Dockerfile: USER 10001 (non-root)',
      '# Dockerfile: FROM python:3.12-slim@sha256:… (pinned)',
      '$ trivy image --format cyclonedx -o sbom.json ...',
      '$ docker push registry.kumocart.example/api:v43',
      '# deploy: api@sha256:4f1c… (digest, not tag)',
      '# nightly: rescan every image still running'
    ].join('\n'),
    html: svg(range(4).map(function (i) {
      var x = 20 + i * 156 + 130;
      return wire('dk-p-is-w' + i, 'M ' + (x + 2) + ' 40 L ' + (x + 24) + ' 40');
    }).join('')) +
      IS_STG.map(function (s, i) {
        return I('dk-p-is-s' + i, 20 + i * 156, 14, '<b>' + s + '</b><small id="dk-p-is-s' + i + 't">–</small>', { w: 130, h: 54, cls: 'card dk-p-stg gray' });
      }).join('') +
      I('dk-p-is-full', 20, 84, report('dk-p-is-f', 'scan · python:3.12', IS_FULL, IS_TF, IS_GF), { w: 370, cls: 'card red hidden' }) +
      I('dk-p-is-slim', 410, 84, report('dk-p-is-s', 'scan · python:3.12-slim', IS_SLIM, IS_TS, IS_GS) +
        '<em class="dk-p-tagx">−' + IS_CUT + '%</em>', { w: 370, cls: 'card amber hidden' }) +
      I('dk-p-is-left', 20, 280, '<div class="hd">The 2 HIGH findings left in slim</div>' +
        field('imgparse 2.1.0 (app)', 'fixed in 2.1.4 → bump') + field('libimg (OS)', 'no fix yet → ignore, review in 30 days'), { w: 760, cls: 'card amber hidden' }) +
      I('dk-p-is-hard', 20, 280, '<div class="hd">Harden the image</div>' +
        field('USER 10001', 'not root inside the container') + field('FROM …@sha256', 'base pinned by digest, no secrets in layers'), { w: 760, cls: 'card purple hidden' }) +
      I('dk-p-is-ship', 20, 280, '<div class="hd">Ship what you scanned</div>' +
        field('sbom.json', 'list of every package (CycloneDX)') + field('deploy', 'api@sha256:4f1c… · rescan nightly'), { w: 760, cls: 'card green hidden' }) +
      moral('dk-p-is-moral', 'Small base, gate on fixable criticals, ship by digest, rescan often'),
    steps: [
      { line: [0, 1], say: 'Every merge builds a new image, <b>api:v43</b>. Before it may be pushed and deployed, it must pass a scan.', run: function (a) {
        isSt(a, 0); a.flash('dk-p-is-s0');
      }, wait: 3200 },
      { line: [5], say: 'The scanner lists every <b>OS package</b> and <b>app library</b> in the layers and matches them against a vulnerability database: <b>' + IS_TF + '</b> findings on the full python:3.12 base.', run: function (a) {
        isSt(a, 1); a.flash('dk-p-is-full');
      }, wait: 4000 },
      { line: [2, 3, 4, 6], say: 'The gate only counts <b>CRITICAL and HIGH</b> findings that <b>have a fix</b>: ' + IS_GF + ' here. Exit code 1 fails the job, so nothing is pushed.', run: function (a) {
        isSt(a, 2); a.flash('dk-p-is-s2', 'shake');
      }, wait: 4000 },
      { line: [7, 8], say: 'Most findings come from packages the app never uses. The <b>slim</b> base has <b>' + IS_TS + '</b> findings: ' + IS_CUT + '% fewer, with no code change.', run: function (a) {
        isSt(a, 3); a.flash('dk-p-is-slim');
      }, wait: 4000 },
      { line: [9], say: 'Two HIGH remain. One is in an <b>app library</b> with a fixed version: bump it. The other has <b>no fix yet</b>: record it with a review date instead of blocking forever.', run: function (a) {
        isSt(a, 4); a.flash('dk-p-is-left');
      }, wait: 4200 },
      { line: [10], say: 'Rebuild and rescan: <b>0</b> fixable CRITICAL or HIGH findings. The gate passes.', run: function (a) {
        isSt(a, 5); a.flash('dk-p-is-s2');
      }, wait: 3200 },
      { line: [11, 12], say: 'Scanning finds known bugs; <b>hardening</b> limits damage from unknown ones: run as a <b>non-root</b> user, pin the base by <b>digest</b>, keep secrets out of layers.', run: function (a) {
        isSt(a, 6); a.flash('dk-p-is-hard');
      }, wait: 4000 },
      { line: [13, 14, 15], say: 'Save an <b>SBOM</b> (the image’s package list), push, and deploy by <b>digest</b>, so production runs exactly the bytes that were scanned.', run: function (a) {
        isSt(a, 7); a.flash('dk-p-is-ship');
      }, wait: 4000 },
      { line: [16], say: 'New vulnerabilities are published every day, so an image that was clean last month may not be now. <b>Rescan running images</b> on a schedule.', run: function (a) {
        isSt(a, 8);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'crashloop-incident': {
      facts: [
        ['CrashLoopBackOff', 'A container keeps exiting and the kubelet waits before each restart (10 s, doubling, capped at 5 min)'],
        ['kubectl logs --previous', 'Logs of the last terminated container, where the crash message usually is'],
        ['Exit code 1 vs 137', '1: the app exited with an error · 137: killed by SIGKILL, often OOMKilled'],
        ['rollout undo', 'Switches the Deployment back to the previous ReplicaSet (the last revision)'],
        ['Back-off reset', 'The delay resets after the container has run fine for 10 minutes']
      ],
      pitfalls: [
        'Reading only the current container’s logs: it may have just started and shows nothing useful.',
        'Debugging the cause in production for an hour instead of rolling back first.',
        'Hiding the crash with a long sleep or "restartPolicy" tricks rather than fixing it.',
        'A postmortem that names a person instead of the missing check in the system.'
      ],
      uses: [
        'On-call runbooks start with get → describe → logs --previous → events.',
        'Deploy pipelines watch "rollout status" and undo automatically when new pods never become Ready.',
        'Config validation in CI catches missing env vars, ConfigMap keys and Secret names before deploy.'
      ],
      interview: [
        { q: 'A pod is in CrashLoopBackOff. What do you do first?', a: 'Check impact; if a recent deploy caused it, roll back. Then describe the pod (exit code, reason, events) and read logs --previous to find the crash message.' },
        { q: 'How do you tell an app crash from an out-of-memory kill?', a: 'describe shows Last State: Reason Error with the app’s exit code (often 1), versus Reason OOMKilled with exit code 137.' }
      ]
    },
    'requests-limits-oom': {
      facts: [
        ['requests', 'What the scheduler reserves on a node; used to decide where a pod fits'],
        ['limits', 'The ceiling: CPU above it is throttled, memory above it gets the process killed'],
        ['OOMKilled · 137', 'The kernel killed the process for passing its memory limit (128 + SIGKILL 9)'],
        ['QoS classes', 'Guaranteed (requests = limits for all), Burstable (some set), BestEffort (none)'],
        ['m and Mi', '1000m = 1 CPU core · Mi = mebibyte (1024 × 1024 bytes)']
      ],
      pitfalls: [
        'No requests at all: the scheduler packs pods blindly and nodes run out under load.',
        'Memory request far below real use: the node looks free but is overcommitted.',
        'Setting the memory limit exactly at the average, so every normal peak becomes a kill.',
        'Tight CPU limits on latency-sensitive services: throttling shows up as slow requests, not errors.'
      ],
      uses: [
        'Right-sizing from a week or more of p95 usage, often helped by a recommender tool.',
        'LimitRange and ResourceQuota objects set defaults and caps per namespace.',
        'Guaranteed QoS for critical pods such as databases so they are evicted last.'
      ],
      interview: [
        { q: 'What is the difference between a CPU limit and a memory limit?', a: 'CPU is compressible: a container over its CPU limit is throttled. Memory is not: over its memory limit the container is OOMKilled.' },
        { q: 'A pod is Pending with "Insufficient cpu" but the node CPU graph is at 30%. Why?', a: 'Scheduling uses requests, not usage. The node’s CPU requests are fully booked even though real usage is low; lower inflated requests or add nodes.' }
      ]
    },
    'autoscaling': {
      facts: [
        ['HPA formula', 'desired = ceil(current replicas × current metric ÷ target)'],
        ['Tolerance', 'No change while the ratio is within 10% of the target (default)'],
        ['Stabilization window', 'Scale-down uses the highest recommendation of the last 300 s (default) to avoid flapping'],
        ['Cluster autoscaler', 'Adds nodes when pods are Pending; removes nodes that stay unneeded'],
        ['Utilization target', 'A % of the container’s request, so pods need CPU requests for it to work']
      ],
      pitfalls: [
        'No CPU requests on the pods: utilization cannot be computed and the HPA does nothing.',
        'maxReplicas so low that the sale peak is capped, or so high that a bug burns the budget.',
        'Relying on reaction alone for a known spike; new nodes take minutes to join.',
        'Scaling on CPU when the bottleneck is the database or a queue.'
      ],
      uses: [
        'Scaling web and API tiers on CPU or requests per second.',
        'Scaling workers on queue length with an external or custom metric.',
        'Scheduled pre-scaling (a higher minReplicas) before campaigns and TV spots.'
      ],
      interview: [
        { q: '4 replicas run at 90% CPU with a 60% target. How many does the HPA want?', a: 'ceil(4 × 90 ÷ 60) = 6, assuming it is within min and max.' },
        { q: 'Why does the HPA scale down slowly but scale up fast?', a: 'The default scale-down stabilization window (300 s) keeps the highest recent recommendation, so short dips do not remove pods that are needed again a minute later.' }
      ]
    },
    'image-scanning': {
      facts: [
        ['CVE', 'A public ID for a known vulnerability, rated by severity (critical, high, medium, low)'],
        ['Fixable', 'A patched version of the package exists; the gate focuses on these'],
        ['SBOM', 'Software bill of materials: the list of every package in the image (CycloneDX, SPDX)'],
        ['Digest', 'sha256 hash that names exact image bytes; a tag like v43 can be moved'],
        ['Slim / distroless base', 'Fewer packages, so fewer findings and a smaller attack surface']
      ],
      pitfalls: [
        'Failing the build on every finding, including ones with no fix, so teams learn to ignore the scanner.',
        'Scanning only at build time; new CVEs appear for images already running.',
        'Running as root because the base image does by default.',
        'Deploying by a tag that someone can push again with different contents.'
      ],
      uses: [
        'A CI gate that blocks CRITICAL and HIGH findings with a fix available.',
        'Registry scanning and nightly rescans of every image in production.',
        'Admission policies that only allow signed images from the company registry.'
      ],
      interview: [
        { q: 'A scan shows 200 findings. Where do you start?', a: 'Switch to a slimmer base first, since most findings live in unused OS packages, then fix critical and high findings that have a patched version.' },
        { q: 'Why deploy by digest instead of tag?', a: 'A digest names exact bytes, so production runs the image that was scanned; a tag can be overwritten later.' }
      ]
    }
  });
})();
