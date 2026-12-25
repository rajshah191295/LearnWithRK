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
  var CL_PM = [['02:09', 'v42 をデプロイ'], ['02:14', 'アラート: 5xx が 38%'], ['02:22', 'logs --previous: キーが無い'],
    ['02:31', 'rollout undo: 影響を緩和'], ['10:40', 'v43 で修正版']];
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
    level: 'pro', id: 'crashloop-incident', title: 'CrashLoopBackOff 障害対応', pillar: 'オンコール', file: 'incident.sh', lang: 'shell',
    tag: 'クラッシュし続ける Pod は謎ではありません。<b>get → describe → logs --previous</b> で原因を見つけ、<b>rollout undo</b> で被害を止め、責めないポストモーテムで再発を防ぎます。',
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
      I('dk-p-cl-alert', 20, 12, '<div class="hd">02:14 · 決済アラート</div>' + field('5xx エラー率', CL_ERR[0], 'dk-p-cl-err'), { w: 360, cls: 'card red hidden' }) +
      I('dk-p-cl-pods', 20, 98, '<div class="hd">kubectl get pods -l app=api</div>' + range(3).map(function (i) {
        return '<div class="field"><i id="dk-p-cl-n' + i + '">' + CL_OLD[i] + '</i><b id="dk-p-cl-s' + i + '">–</b></div>';
      }).join(''), { w: 360, cls: 'card red hidden' }) +
      I('dk-p-cl-bo', 20, 250, '<div class="hd">再起動のバックオフ · 上限 5 min</div><div class="dk-p-bars">' + CL_DELAY.map(function (d, i) {
        return '<span class="dk-p-bc"><em>' + clLabel(d) + '</em><i id="dk-p-cl-b' + i + '" class="red"></i><small>#' + (i + 1) + '</small></span>';
      }).join('') + '</div>', { w: 360, cls: 'card amber hidden' }) +
      I('dk-p-cl-desc', 400, 12, '<div class="hd">kubectl describe pod</div>' + field('State', 'Waiting') +
        field('Last State', 'Terminated · Error') + field('Exit Code', '1 · 137 ではない'), { w: 380, cls: 'card blue hidden' }) +
      I('dk-p-cl-logs', 400, 162, '<div class="hd">kubectl logs --previous</div><div class="dk-p-term">booting api v42 …<br>loading settings …<br>' +
        '<b>KeyError: \'PAYMENT_API_KEY\'</b></div>', { w: 380, cls: 'card purple hidden' }) +
      I('dk-p-cl-diff', 400, 278, '<div class="hd">v42 で何が変わった?</div><div class="dk-p-term"><b>− env PAYMENT_API_KEY (Secret から)</b><br>' +
        'リファクタで Deployment から消えていました。</div>', { w: 380, cls: 'card red hidden' }) +
      I('dk-p-cl-fix', 400, 278, '<div class="hd">修正版を出す · v43</div><div class="dk-p-term"><b>+ env PAYMENT_API_KEY ← Secret</b><br>' +
        '+ 必須の環境変数が無いと CI が失敗</div>', { w: 380, cls: 'card green hidden' }) +
      I('dk-p-cl-undo', 400, 278, '<span class="chip">rollout undo → v41 · 3/3 Running</span>', { w: 380, cls: 'green hidden' }) +
      I('dk-p-cl-pm', 400, 12, '<div class="hd">ポストモーテム (責めない)</div>' + CL_PM.map(function (r) { return field(r[0], r[1]); }).join('') +
        '<div class="dk-p-cap">緩和までの時間: <b>' + CL_TTM + ' 分</b> · 対策: CI で環境変数をチェック</div>', { w: 380, cls: 'card gray hidden' }) +
      moral('dk-p-cl-moral', 'まず被害を止め (undo)、次に原因を探し、最後に仕組みを直す'),
    steps: [
      { line: [0], say: '時刻は 02:14。KumoCart の決済で、リクエストの <b>38%</b> がエラーになっています。api サービスは 5 分前に <b>v42</b> としてリリースされたばかりです。', run: function (a) {
        clSt(a, 0); a.flash('dk-p-cl-alert', 'shake');
      }, wait: 3200 },
      { line: [1, 2, 3], say: '<b>kubectl get pods</b> を見ると、api の Pod はすべて <b>CrashLoopBackOff</b> です。コンテナが起動してはクラッシュし、Kubernetes が再起動を繰り返しています。', run: function (a) {
        clSt(a, 1); a.flash('dk-p-cl-pods');
      }, wait: 3400 },
      { line: [3], say: 'クラッシュのたびに kubelet の待ち時間は <b>10 s, 20 s, 40 s …</b> と倍になり、<b>上限は 5 分</b>です。CrashLoopBackOff はこの「待ち」であり、原因ではありません。', run: function (a) {
        clSt(a, 2);
      }, wait: 3800 },
      { line: [4, 5, 6], say: '<b>describe</b> で直前の終了が分かります。Reason は <b>Error</b>、終了コードは <b>1</b>。アプリが自分で終了しています。メモリ不足で殺された場合は OOMKilled と 137 になります。', run: function (a) {
        clSt(a, 3); a.flash('dk-p-cl-desc');
      }, wait: 3800 },
      { line: [7, 8], say: '新しいコンテナにはまだ役立つログがないので、<b>前回</b>のものを読みます。<b>--previous</b> でクラッシュが見えます。必須の設定が欠けています。', run: function (a) {
        clSt(a, 4); a.flash('dk-p-cl-logs');
      }, wait: 3600 },
      { line: [9], say: 'v42 と v41 を比べると、リファクタで Secret から決済キーを読む<b>環境変数が消えていました</b>。テストはローカルの既定値を使っていたので通っていました。', run: function (a) {
        clSt(a, 5); a.flash('dk-p-cl-diff');
      }, wait: 3800 },
      { line: [10, 11], say: 'まずは緩和です。<b>rollout undo</b> で v41 の ReplicaSet に戻します。新しい Pod が動き、エラーは <b>0.4%</b> に下がりました。アラートから ' + CL_TTM + ' 分後です。', run: function (a) {
        clSt(a, 6); a.flash('dk-p-cl-undo'); a.flash('dk-p-cl-err', 'changed');
      }, wait: 3800 },
      { line: [12], say: '日中に<b>修正版を出します</b>。v43 で環境変数を戻し、必須の変数が欠けたマニフェストは CI で失敗するようにしました。', run: function (a) {
        clSt(a, 7); a.flash('dk-p-cl-fix');
      }, wait: 3600 },
      { line: [13], say: '<b>責めないポストモーテム</b>では、時系列を記録し、人ではなく仕組みを直します。同じミスはもう本番に届きません。', run: function (a) {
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
      '<div class="dk-p-gl"><span>使用量 <b id="' + p + 'v">–</b></span><span>要求 <b id="' + p + 'rv">–</b></span><span>上限 <b id="' + p + 'lv">–</b></span></div>';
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
    a.text('dk-p-rl-mx', memUse === RL.spikeMem ? 'OOMKilled' : (big ? 'サイズ変更済み' : ''));
    a.text('dk-p-rl-cx', cpuUse === RL.spikeCpu ? 'スロットリング' : '');
    var memReq = (big ? RL.newReqMem : RL.reqMem) * RL.fit;
    a.text('dk-p-rl-nc', RL.reqCpu * RL.fit + 'm / ' + RL.nodeCpu + 'm');
    a.text('dk-p-rl-nm', memReq + 'Mi / ' + RL.nodeMem + 'Mi');
    a.css('dk-p-rl-ncb', 'width', k >= 1 ? pct(RL.reqCpu * RL.fit / RL.nodeCpu) : '0%');
    a.css('dk-p-rl-nmb', 'width', k >= 1 ? pct(memReq / RL.nodeMem) : '0%');
  };

  S.push({
    level: 'pro', id: 'requests-limits-oom', title: 'Requests・Limits と OOMKilled', pillar: 'キャパシティ', file: 'api-resources.yaml', lang: 'yaml',
    tag: '<b>Requests</b> は Pod をどこに置けるかを決め、<b>limits</b> はそれ以上欲しがったときの扱いを決めます。CPU の使いすぎは<b>スロットリング</b>、メモリの使いすぎは<b>強制終了</b> (OOMKilled, exit 137) です。',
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
      I('dk-p-rl-node', 20, 12, '<div class="hd">node-a · 割り当て可能</div>' +
        '<div class="dk-p-meter"><span>CPU の要求合計 <b id="dk-p-rl-nc">–</b></span><i><u id="dk-p-rl-ncb"></u></i></div>' +
        '<div class="dk-p-meter"><span>メモリの要求合計 <b id="dk-p-rl-nm">–</b></span><i><u id="dk-p-rl-nmb"></u></i></div>' +
        '<div class="dk-p-slots">' + range(RL.fit).map(function () { return '<span>api</span>'; }).join('') + '</div>', { w: 360, cls: 'card blue hidden' }) +
      I('dk-p-rl-pend', 20, 174, '<span class="chip">9 個目の Pod: Pending · Insufficient cpu</span>', { w: 360, cls: 'amber hidden' }) +
      I('dk-p-rl-qos', 20, 226, '<div class="hd">QoS クラス</div>' + field('Guaranteed', 'requests = limits') +
        field('Burstable ← api', 'requests &lt; limits') + field('BestEffort', '設定なし · 最初に退避'), { w: 360, cls: 'card purple hidden' }) +
      I('dk-p-rl-mem', 400, 12, gauge('dk-p-rl-m', 'メモリ · api コンテナ') + '<em class="dk-p-tagx" id="dk-p-rl-mx"></em>', { w: 380, cls: 'card green hidden' }) +
      I('dk-p-rl-cpu', 400, 122, gauge('dk-p-rl-c', 'CPU · api コンテナ') + '<em class="dk-p-tagx" id="dk-p-rl-cx"></em>', { w: 380, cls: 'card blue hidden' }) +
      I('dk-p-rl-ev', 400, 232, '<div class="hd">kubectl describe pod</div>' + field('Last State', 'Terminated') +
        field('Reason', 'OOMKilled') + field('Exit Code', RL.exit + ' = 128 + 9 (SIGKILL)'), { w: 380, cls: 'card red hidden' }) +
      moral('dk-p-rl-moral', '要求は普段の使用量、メモリ上限は実際のピークより上に'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6, 7], say: '各コンテナは <b>requests</b> (保証される量) と <b>limits</b> (上限) を宣言します。マーカーは api コンテナの両方を示しています。', run: function (a) {
        rlSt(a, 0);
      }, wait: 3600 },
      { line: [2, 8], say: 'スケジューラは実際の使用量ではなく <b>requests</b> で Pod を配置します。node-a には CPU で <b>' + RL.fit + '</b> 個の api Pod が入ります (8 × 250m = 2000m)。9 個目は <b>Pending</b> のままです。', run: function (a) {
        rlSt(a, 1); a.flash('dk-p-rl-pend');
      }, wait: 4000 },
      { line: [9], say: '普段の週は CPU <b>180m</b>、メモリ <b>430Mi</b>。メモリはすでに要求を超えています。許されてはいますが、ノードは約束した以上を渡している状態です。', run: function (a) {
        rlSt(a, 2);
      }, wait: 3800 },
      { line: [6, 10], say: 'CPU のスパイクで <b>700m</b> が必要になります。上限は 500m なので、コンテナは<b>スロットリング</b>されます。遅くなり応答時間は伸びますが、動き続けます。', run: function (a) {
        rlSt(a, 3); a.flash('dk-p-rl-cpu');
      }, wait: 3800 },
      { line: [7, 11], say: 'レポート出力に <b>610Mi</b> が必要です。メモリは「遅くする」ことができないので、上限 <b>512Mi</b> を超えた時点でカーネルがプロセスを殺します。', run: function (a) {
        rlSt(a, 4); a.flash('dk-p-rl-mem', 'shake');
      }, wait: 3800 },
      { line: [12], say: '<b>describe</b> には <b>OOMKilled</b> と終了コード <b>137</b> が出ます。128 + シグナル 9 (SIGKILL) です。Pod は再起動し、繰り返せば CrashLoopBackOff になります。', run: function (a) {
        rlSt(a, 5); a.flash('dk-p-rl-ev');
      }, wait: 4000 },
      { line: [13], say: 'requests と limits は <b>QoS クラス</b>も決めます。ノードのメモリが逼迫すると、<b>BestEffort</b> の Pod が最初に、Guaranteed の Pod が最後に退避されます。', run: function (a) {
        rlSt(a, 6); a.flash('dk-p-rl-qos');
      }, wait: 3800 },
      { line: [14, 15, 16], say: '実データで決めます。要求は <b>512Mi</b> (p95 付近)、上限は <b>768Mi</b> (ピーク 610Mi + 25%)。ノードにはメモリでも <b>' + RL.newFitMem + '</b> 個の Pod が入ります。', run: function (a) {
        rlSt(a, 7); a.flash('dk-p-rl-mem');
      }, wait: 4000 },
      { line: [14], say: '1 週間分のトラフィックの後にもう一度確認します。要求が大きすぎるとノードが無駄になり、小さすぎると周りの Pod への影響や強制終了を招きます。', run: function (a) {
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
    a.text('dk-p-as-n3t', k >= 7 ? 'node-4 · 削除中' : 'node-4');
  };

  S.push({
    level: 'pro', id: 'autoscaling', title: 'オートスケーリング', pillar: 'スケール', file: 'web-hpa.yaml', lang: 'yaml',
    tag: '<b>HorizontalPodAutoscaler</b> はレプリカ数 = ceil(現在数 × 使用率 ÷ 目標) を設定します。新しい Pod が入らないときは <b>Cluster Autoscaler</b> がノードを追加し、<b>安定化ウィンドウ</b>が縮小しすぎを防ぎます。',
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
      I('dk-p-as-chart', 20, 12, '<div class="hd">web のレプリカ数 · KumoCart セール当日</div><div class="dk-p-plot">' +
        '<span class="dk-p-hl" style="bottom:' + AS_H + 'px"><small>max ' + AS.max + '</small></span>' +
        '<span class="dk-p-hl" style="bottom:' + Math.round(AS_H * AS.min / AS.max) + 'px"><small>min ' + AS.min + '</small></span>' +
        AS_T.map(function (t, i) {
          return '<span class="dk-p-col" id="dk-p-as-c' + i + '"><em>' + AS_U[i] + '%</em><i id="dk-p-as-b' + i + '" class="blue"><b>' + AS_APP[i] + '</b></i><small>' + t + '</small></span>';
        }).join('') + '</div>', { w: 500, h: 262, cls: 'card gray hidden' }) +
      I('dk-p-as-f', 540, 12, '<div class="hd">HPA の判断</div><div class="dk-p-f" id="dk-p-as-ft"></div><div class="dk-p-fn" id="dk-p-as-fn"></div>', { w: 240, h: 116, cls: 'card blue hidden' }) +
      I('dk-p-as-cfg', 540, 140, '<div class="hd">web-hpa</div>' + field('目標', AS.target + '% CPU') + field('レプリカ数', AS.min + ' – ' + AS.max) +
        field('縮小の保留', '300 s'), { w: 240, cls: 'card gray hidden' }) +
      I('dk-p-as-nodes', 20, 288, range(4).map(function (j) {
        return '<div class="dk-p-node card" id="dk-p-as-n' + j + '"><div class="hd" id="dk-p-as-n' + j + 't">node-' + (j + 1) + '</div><div class="dk-p-dots">' +
          range(AS.slots).map(function (s) { return '<i id="dk-p-as-d' + j + '-' + s + '"></i>'; }).join('') + '</div></div>';
      }).join(''), { w: 660, cls: 'dk-p-nodes hidden' }) +
      I('dk-p-as-pend', 690, 300, '<span class="chip">1 Pending</span>', { w: 100, cls: 'red hidden' }) +
      moral('dk-p-as-moral', 'requests を基準に自動スケールし、min/max を決め、分かっている山には事前に増やす'),
    steps: [
      { line: [9, 10, 17, 21], say: 'HPA は平均 CPU を<b>要求に対する %</b> で見ます。11:50 は 40% で、式は 2 を求めますが <b>minReplicas</b> により 3 のままです。', run: function (a) {
        asSt(a, 0, 0, 3, 3, false, '→ min 3', 'blue');
      }, wait: 4000 },
      { line: [17, 21], say: '12:00、セール開始。CPU は <b>150%</b> に跳ね上がります。ceil(3 × 150 ÷ 60) = <b>8</b> レプリカで、まだ 3 ノードに収まります。', run: function (a) {
        asSt(a, 1, 1, 3, 8, false, '→ 8 レプリカ', 'red'); a.flash('dk-p-as-c1');
      }, wait: 3800 },
      { line: [21], say: '12:02、8 Pod でもまだ 95% なので、HPA は <b>13</b> を求めます。3 ノードには web Pod が 12 個しか入らず、1 個が <b>Pending</b> のままです。', run: function (a) {
        asSt(a, 2, 2, 3, 12, true, '→ 13 · 入るのは 12', 'red'); a.flash('dk-p-as-pend', 'shake');
      }, wait: 3800 },
      { line: [22], say: '<b>Cluster Autoscaler</b> は配置できない Pod を見つけ、<b>node-4</b> を追加します。新しいノードには数分かかるので、スパイクの最初は苦しくなります。', run: function (a) {
        asSt(a, 3, 2, 4, 13, false, 'node-4 added', 'amber'); a.flash('dk-p-as-n3');
      }, wait: 3800 },
      { line: [21], say: '12:05、13 Pod で 70% なので <b>16</b> になります。4 ノードは満杯です。', run: function (a) {
        asSt(a, 4, 3, 4, 16, false, '→ 16 レプリカ', 'red');
      }, wait: 3400 },
      { line: [17], say: '12:30、58% は目標 60% の <b>10%</b> 以内なので、HPA は何もしません。この許容範囲が小さな変化での揺れを防ぎます。', run: function (a) {
        asSt(a, 5, 4, 4, 16, false, '10% 以内 → 16 のまま', 'green');
      }, wait: 3800 },
      { line: [18, 19, 20], say: '13:00、セール終了。20% なので <b>6</b> を求めます。<b>300 s の安定化ウィンドウ</b>により、高い推奨値が 5 分前のものになるまで 16 を保ちます。', run: function (a) {
        asSt(a, 6, 5, 4, 16, false, '5 分間 16 を維持', 'amber');
      }, wait: 4000 },
      { line: [20], say: '13:05、HPA は <b>6</b> に縮小します。node-4 は空になったので、しばらく不要な状態が続くと Cluster Autoscaler が退避させて<b>削除します</b>。', run: function (a) {
        asSt(a, 7, 6, 4, 6, false, '→ 6 レプリカ', 'blue');
      }, wait: 3800 },
      { line: [9, 10], say: '次のセールでは<b>事前にスケール</b>します。反応には数分かかるので、前夜に minReplicas を上げておきます。maxReplicas はコストの歯止めとして残します。', run: function (a) {
        asSt(a, 8, 6, 3, 6, false, '次回: 11:30 に min 10', 'green');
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
    }).join('') + field('検出の合計', String(total)) + field('修正可能な CRITICAL + HIGH', String(gate), p + 'g');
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
      ['green', k >= 3 ? 'slim ベース' : 'api:v43'],
      [k >= 1 ? 'blue' : 'gray', k < 1 ? '待機中' : (k >= 3 ? IS_TS + ' 件' : IS_TF + ' 件')],
      [k < 2 ? 'gray' : (pass ? 'green' : 'red'), k < 2 ? '待機中' : (pass ? '合格 · 0' : '不合格 · ' + (k >= 3 ? IS_GS : IS_GF))],
      [k >= 7 ? 'green' : 'gray', k >= 7 ? 'SBOM 付き' : '停止中'],
      [k >= 7 ? 'green' : 'gray', k >= 7 ? 'ダイジェスト指定' : '停止中']
    ];
    st.forEach(function (s, i) { tone(a, 'dk-p-is-s' + i, s[0]); a.text('dk-p-is-s' + i + 't', s[1]); });
    a.css('dk-p-is-s3', 'opacity', k >= 2 && k < 7 ? '0.45' : '1');
    a.css('dk-p-is-s4', 'opacity', k >= 2 && k < 7 ? '0.45' : '1');
    tone(a, 'dk-p-is-slim', pass ? 'green' : 'amber');
    a.text('dk-p-is-sg', String(pass ? 0 : IS_GS));
    range(4).forEach(function (i) { a.draw('dk-p-is-w' + i); });
  };

  S.push({
    level: 'pro', id: 'image-scanning', title: 'イメージのセキュリティスキャン', pillar: 'セキュリティ', file: 'ci-scan.sh', lang: 'shell',
    tag: 'すべてのイメージを CI でスキャンし、修正のある critical や high の検出があれば<b>ビルドを失敗</b>させます。小さな<b>ベースイメージ</b>で検出の大半が消え、非 root、ダイジェスト、<b>SBOM</b> が残りを担います。',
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
      I('dk-p-is-full', 20, 84, report('dk-p-is-f', 'スキャン · python:3.12', IS_FULL, IS_TF, IS_GF), { w: 370, cls: 'card red hidden' }) +
      I('dk-p-is-slim', 410, 84, report('dk-p-is-s', 'スキャン · python:3.12-slim', IS_SLIM, IS_TS, IS_GS) +
        '<em class="dk-p-tagx">−' + IS_CUT + '%</em>', { w: 370, cls: 'card amber hidden' }) +
      I('dk-p-is-left', 20, 280, '<div class="hd">slim に残った HIGH 2 件</div>' +
        field('imgparse 2.1.0 (アプリ)', '2.1.4 で修正 → 更新') + field('libimg (OS)', '修正なし → 除外し 30 日後に再確認'), { w: 760, cls: 'card amber hidden' }) +
      I('dk-p-is-hard', 20, 280, '<div class="hd">イメージを堅くする</div>' +
        field('USER 10001', 'コンテナ内で root にしない') + field('FROM …@sha256', 'ベースをダイジェストで固定、レイヤーに秘密情報なし'), { w: 760, cls: 'card purple hidden' }) +
      I('dk-p-is-ship', 20, 280, '<div class="hd">スキャンしたものを出荷する</div>' +
        field('sbom.json', '全パッケージの一覧 (CycloneDX)') + field('deploy', 'api@sha256:4f1c… · 毎晩再スキャン'), { w: 760, cls: 'card green hidden' }) +
      moral('dk-p-is-moral', '小さなベース、修正可能な重大脆弱性で止める、ダイジェストで出荷、こまめに再スキャン'),
    steps: [
      { line: [0, 1], say: 'マージのたびに新しいイメージ <b>api:v43</b> がビルドされます。push とデプロイの前に、スキャンに合格する必要があります。', run: function (a) {
        isSt(a, 0); a.flash('dk-p-is-s0');
      }, wait: 3200 },
      { line: [5], say: 'スキャナはレイヤー内のすべての <b>OS パッケージ</b>と<b>アプリのライブラリ</b>を列挙し、脆弱性データベースと照合します。フル版 python:3.12 ベースでは <b>' + IS_TF + '</b> 件の検出です。', run: function (a) {
        isSt(a, 1); a.flash('dk-p-is-full');
      }, wait: 4000 },
      { line: [2, 3, 4, 6], say: 'ゲートが数えるのは<b>修正がある</b> <b>CRITICAL と HIGH</b> だけで、ここでは ' + IS_GF + ' 件です。終了コード 1 でジョブが失敗し、何も push されません。', run: function (a) {
        isSt(a, 2); a.flash('dk-p-is-s2', 'shake');
      }, wait: 4000 },
      { line: [7, 8], say: '検出の大半は、アプリが使わないパッケージから来ています。<b>slim</b> ベースでは <b>' + IS_TS + '</b> 件。コードを変えずに ' + IS_CUT + '% 減りました。', run: function (a) {
        isSt(a, 3); a.flash('dk-p-is-slim');
      }, wait: 4000 },
      { line: [9], say: 'HIGH が 2 件残ります。1 件は修正版のある<b>アプリのライブラリ</b>なので更新します。もう 1 件は<b>まだ修正がない</b>ので、永遠に止めるのではなく、再確認日を付けて記録します。', run: function (a) {
        isSt(a, 4); a.flash('dk-p-is-left');
      }, wait: 4200 },
      { line: [10], say: '再ビルドして再スキャン。修正可能な CRITICAL / HIGH は <b>0</b> 件。ゲートを通過します。', run: function (a) {
        isSt(a, 5); a.flash('dk-p-is-s2');
      }, wait: 3200 },
      { line: [11, 12], say: 'スキャンは既知の不具合を見つけます。<b>ハードニング</b>は未知の不具合の被害を抑えます。<b>非 root</b> ユーザーで動かし、ベースを<b>ダイジェスト</b>で固定し、秘密情報をレイヤーに入れません。', run: function (a) {
        isSt(a, 6); a.flash('dk-p-is-hard');
      }, wait: 4000 },
      { line: [13, 14, 15], say: '<b>SBOM</b> (イメージのパッケージ一覧) を保存し、push して<b>ダイジェスト</b>でデプロイします。本番はスキャンしたものとまったく同じバイトを動かします。', run: function (a) {
        isSt(a, 7); a.flash('dk-p-is-ship');
      }, wait: 4000 },
      { line: [16], say: '新しい脆弱性は毎日公開されるので、先月きれいだったイメージが今もそうとは限りません。<b>動いているイメージを定期的に再スキャン</b>します。', run: function (a) {
        isSt(a, 8);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'crashloop-incident': {
      facts: [
        ['CrashLoopBackOff', 'コンテナが終了を繰り返し、kubelet が再起動の前に待っている状態 (10 s から倍々、上限 5 min)'],
        ['kubectl logs --previous', '直前に終了したコンテナのログ。クラッシュのメッセージはたいていここにある'],
        ['終了コード 1 と 137', '1: アプリがエラーで終了 · 137: SIGKILL で強制終了、多くは OOMKilled'],
        ['rollout undo', 'Deployment を 1 つ前の ReplicaSet (直前のリビジョン) に戻す'],
        ['バックオフのリセット', 'コンテナが 10 分間正常に動くと待ち時間はリセットされる']
      ],
      pitfalls: [
        '今のコンテナのログだけを読む。起動直後で役立つ情報が無いことが多い。',
        '先にロールバックせず、本番で 1 時間原因を調べ続ける。',
        '直さずに、長い sleep や "restartPolicy" の小細工でクラッシュを隠す。',
        '仕組みに欠けていたチェックではなく、個人を名指しするポストモーテム。'
      ],
      uses: [
        'オンコールの手順書は get → describe → logs --previous → events から始まる。',
        'デプロイのパイプラインは "rollout status" を監視し、新しい Pod が Ready にならなければ自動で undo する。',
        'CI での設定検証が、欠けた環境変数・ConfigMap のキー・Secret 名をデプロイ前に見つける。'
      ],
      interview: [
        { q: 'Pod が CrashLoopBackOff です。最初に何をしますか?', a: '影響を確認し、直前のデプロイが原因ならロールバックします。その後 Pod を describe (終了コード、理由、イベント) し、logs --previous でクラッシュのメッセージを探します。' },
        { q: 'アプリのクラッシュとメモリ不足による強制終了をどう見分けますか?', a: 'describe の Last State が、Reason Error とアプリの終了コード (多くは 1) なのか、Reason OOMKilled と終了コード 137 なのかで分かります。' }
      ]
    },
    'requests-limits-oom': {
      facts: [
        ['requests', 'スケジューラがノード上で確保する量。Pod をどこに置けるかの判断に使う'],
        ['limits', '上限。超えた CPU はスロットリング、超えたメモリはプロセスの強制終了'],
        ['OOMKilled · 137', 'メモリ上限を超えたためカーネルがプロセスを強制終了した (128 + SIGKILL 9)'],
        ['QoS クラス', 'Guaranteed (すべて requests = limits)、Burstable (一部を設定)、BestEffort (設定なし)'],
        ['m と Mi', '1000m = CPU 1 コア · Mi = メビバイト (1024 × 1024 バイト)']
      ],
      pitfalls: [
        'requests を何も設定しない。スケジューラが見当で詰め込み、負荷時にノードが足りなくなる。',
        'メモリの要求が実際の使用量よりずっと小さい。ノードは空いて見えるが、実は過剰に割り当てられている。',
        'メモリ上限を平均ちょうどにする。普段のピークのたびに強制終了になる。',
        '応答時間が重要なサービスに厳しい CPU 上限を付ける。スロットリングはエラーではなく遅いリクエストとして現れる。'
      ],
      uses: [
        '1 週間以上の p95 使用量からサイズを決める。推奨ツールを使うことも多い。',
        'LimitRange と ResourceQuota で namespace ごとの既定値と上限を決める。',
        'データベースなど重要な Pod は Guaranteed QoS にして、退避を最後にする。'
      ],
      interview: [
        { q: 'CPU の上限とメモリの上限の違いは何ですか?', a: 'CPU は圧縮できる資源で、上限を超えたコンテナはスロットリングされます。メモリはそうではなく、上限を超えたコンテナは OOMKilled になります。' },
        { q: 'Pod が "Insufficient cpu" で Pending なのに、ノードの CPU グラフは 30% です。なぜですか?', a: 'スケジューリングは使用量ではなく requests を使います。実際の使用量は低くても、ノードの CPU の requests は予約で埋まっています。膨らんだ requests を下げるか、ノードを増やします。' }
      ]
    },
    'autoscaling': {
      facts: [
        ['HPA の式', 'desired = ceil(現在のレプリカ数 × 現在の指標 ÷ 目標)'],
        ['許容範囲', '比率が目標の 10% 以内なら変えない (既定)'],
        ['安定化ウィンドウ', '縮小時は直近 300 s (既定) で最も高い推奨値を使い、揺れを防ぐ'],
        ['Cluster Autoscaler', 'Pending の Pod があればノードを追加し、不要なままのノードは削除する'],
        ['使用率の目標', 'コンテナの要求に対する %。動かすには Pod に CPU の requests が必要']
      ],
      pitfalls: [
        'Pod に CPU の requests が無い。使用率が計算できず HPA は何もしない。',
        'maxReplicas が低すぎてセールのピークを抑えてしまう、または高すぎてバグで予算を使い果たす。',
        '分かっているスパイクに反応だけで対応する。新しいノードの参加には数分かかる。',
        'ボトルネックがデータベースやキューなのに CPU でスケールする。'
      ],
      uses: [
        'web 層と API 層を CPU や毎秒リクエスト数でスケールする。',
        'ワーカーを外部指標やカスタム指標のキュー長でスケールする。',
        'キャンペーンや TV CM の前に、予定に合わせて事前スケール (minReplicas を上げる) する。'
      ],
      interview: [
        { q: '4 レプリカが CPU 90% で動き、目標は 60% です。HPA はいくつを求めますか?', a: 'ceil(4 × 90 ÷ 60) = 6 です (min と max の範囲内なら)。' },
        { q: 'HPA が拡大は速く、縮小はゆっくりなのはなぜですか?', a: '縮小の安定化ウィンドウ (既定 300 s) が直近で最も高い推奨値を保つので、一瞬の落ち込みで、1 分後にまた必要になる Pod を消さずに済みます。' }
      ]
    },
    'image-scanning': {
      facts: [
        ['CVE', '既知の脆弱性に付く公開 ID。深刻度 (critical, high, medium, low) で評価される'],
        ['修正可能', '修正済みのパッケージ版がある。ゲートはこれに注目する'],
        ['SBOM', 'ソフトウェア部品表。イメージ内の全パッケージの一覧 (CycloneDX, SPDX)'],
        ['ダイジェスト', 'イメージのバイト列そのものを示す sha256 ハッシュ。v43 のようなタグは付け替えられる'],
        ['slim / distroless ベース', 'パッケージが少なく、検出も攻撃対象も少ない']
      ],
      pitfalls: [
        '修正の無いものも含めて全検出でビルドを失敗させ、チームがスキャナを無視するようになる。',
        'ビルド時にしかスキャンしない。動いているイメージにも新しい CVE は出てくる。',
        'ベースイメージの既定のまま root で動かす。',
        '誰かが別の中身で push し直せるタグでデプロイする。'
      ],
      uses: [
        '修正のある CRITICAL と HIGH を止める CI のゲート。',
        'レジストリでのスキャンと、本番の全イメージの毎晩の再スキャン。',
        '自社レジストリの署名付きイメージだけを許可するアドミッションポリシー。'
      ],
      interview: [
        { q: 'スキャンで 200 件の検出が出ました。どこから始めますか?', a: '検出の大半は使っていない OS パッケージにあるので、まず小さいベースに切り替えます。その後、修正版のある critical と high を直します。' },
        { q: 'タグではなくダイジェストでデプロイするのはなぜですか?', a: 'ダイジェストはバイト列そのものを示すので、本番ではスキャンしたイメージが動きます。タグは後から上書きされることがあります。' }
      ]
    }
  });
})();
